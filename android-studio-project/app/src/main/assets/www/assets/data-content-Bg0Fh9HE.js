// src/data/mockData.ts
var THEMES = [
	{
		id: "spring_flower",
		name: "Spring Flower Land",
		emoji: "🌸",
		gradient: "from-pink-100 via-rose-50 to-emerald-100",
		headerBg: "bg-gradient-to-r from-pink-500 via-rose-400 to-emerald-400 text-white",
		cardBg: "bg-white/95 border-pink-200 shadow-pink-100/60",
		accent: "bg-pink-500 hover:bg-pink-600 text-white",
		accentLight: "bg-pink-50 text-pink-700 border-pink-200",
		textColor: "text-pink-900",
		mascot: "🐰",
		ambientEmoji: [
			"🌸",
			"🌷",
			"🦋",
			"🐝",
			"🌿"
		]
	},
	{
		id: "rainbow_valley",
		name: "Rainbow Valley",
		emoji: "🌈",
		gradient: "from-amber-100 via-sky-100 to-purple-100",
		headerBg: "bg-gradient-to-r from-rose-500 via-amber-400 via-teal-400 to-indigo-500 text-white",
		cardBg: "bg-white/95 border-sky-200 shadow-sky-100/60",
		accent: "bg-sky-500 hover:bg-sky-600 text-white",
		accentLight: "bg-sky-50 text-sky-700 border-sky-200",
		textColor: "text-indigo-950",
		mascot: "🦄",
		ambientEmoji: [
			"🌈",
			"⭐",
			"☁️",
			"🎈",
			"✨"
		]
	},
	{
		id: "enchanted_forest",
		name: "Enchanted Forest",
		emoji: "🌳",
		gradient: "from-emerald-100 via-teal-50 to-lime-100",
		headerBg: "bg-gradient-to-r from-emerald-600 to-teal-500 text-white",
		cardBg: "bg-white/95 border-emerald-200 shadow-emerald-100/60",
		accent: "bg-emerald-600 hover:bg-emerald-700 text-white",
		accentLight: "bg-emerald-50 text-emerald-800 border-emerald-200",
		textColor: "text-emerald-950",
		mascot: "🐼",
		ambientEmoji: [
			"🌳",
			"🍃",
			"🍄",
			"🦊",
			"🦋"
		]
	},
	{
		id: "sunny_park",
		name: "Sunny Park",
		emoji: "☀️",
		gradient: "from-amber-100 via-yellow-50 to-sky-100",
		headerBg: "bg-gradient-to-r from-amber-500 to-orange-400 text-white",
		cardBg: "bg-white/95 border-amber-200 shadow-amber-100/60",
		accent: "bg-amber-500 hover:bg-amber-600 text-white",
		accentLight: "bg-amber-50 text-amber-800 border-amber-200",
		textColor: "text-amber-950",
		mascot: "🐶",
		ambientEmoji: [
			"☀️",
			"🌻",
			"🪁",
			"🚗",
			"🎈"
		]
	},
	{
		id: "magical_night",
		name: "Magical Night",
		emoji: "🌙",
		gradient: "from-indigo-900 via-slate-900 to-purple-950 text-slate-100",
		headerBg: "bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 text-white",
		cardBg: "bg-slate-800/95 border-indigo-500/40 text-slate-100 shadow-indigo-950/80",
		accent: "bg-indigo-500 hover:bg-indigo-600 text-white",
		accentLight: "bg-indigo-900/60 text-indigo-200 border-indigo-700",
		textColor: "text-slate-100",
		mascot: "🦉",
		ambientEmoji: [
			"🌙",
			"⭐",
			"✨",
			"🪐",
			"🔮"
		]
	},
	{
		id: "rainy_garden",
		name: "Rainy Garden",
		emoji: "🌧️",
		gradient: "from-cyan-100 via-blue-50 to-teal-100",
		headerBg: "bg-gradient-to-r from-cyan-600 to-blue-500 text-white",
		cardBg: "bg-white/95 border-cyan-200 shadow-cyan-100/60",
		accent: "bg-cyan-600 hover:bg-cyan-700 text-white",
		accentLight: "bg-cyan-50 text-cyan-800 border-cyan-200",
		textColor: "text-cyan-950",
		mascot: "🐸",
		ambientEmoji: [
			"🌧️",
			"💧",
			"🌱",
			"☂️",
			"🌈"
		]
	},
	{
		id: "snow_village",
		name: "Snow Village",
		emoji: "❄️",
		gradient: "from-blue-100 via-indigo-50 to-slate-100",
		headerBg: "bg-gradient-to-r from-blue-500 to-indigo-400 text-white",
		cardBg: "bg-white/95 border-blue-200 shadow-blue-100/60",
		accent: "bg-blue-600 hover:bg-blue-700 text-white",
		accentLight: "bg-blue-50 text-blue-800 border-blue-200",
		textColor: "text-blue-950",
		mascot: "🐧",
		ambientEmoji: [
			"❄️",
			"⛄",
			"🏔️",
			"🔔",
			"🧤"
		]
	},
	{
		id: "happy_beach",
		name: "Happy Beach",
		emoji: "🏖️",
		gradient: "from-yellow-100 via-amber-50 to-teal-100",
		headerBg: "bg-gradient-to-r from-teal-500 to-yellow-500 text-white",
		cardBg: "bg-white/95 border-teal-200 shadow-teal-100/60",
		accent: "bg-teal-500 hover:bg-teal-600 text-white",
		accentLight: "bg-teal-50 text-teal-800 border-teal-200",
		textColor: "text-teal-950",
		mascot: "🦀",
		ambientEmoji: [
			"🏖️",
			"🌊",
			"🐚",
			"🐬",
			"☀️"
		]
	},
	{
		id: "cartoon_carnival",
		name: "Cartoon Carnival",
		emoji: "🎈",
		gradient: "from-fuchsia-100 via-rose-50 to-yellow-100",
		headerBg: "bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 text-white",
		cardBg: "bg-white/95 border-fuchsia-200 shadow-fuchsia-100/60",
		accent: "bg-rose-500 hover:bg-rose-600 text-white",
		accentLight: "bg-rose-50 text-rose-800 border-rose-200",
		textColor: "text-fuchsia-950",
		mascot: "🎠",
		ambientEmoji: [
			"🎈",
			"🎪",
			"🍿",
			"🎡",
			"🎨"
		]
	},
	{
		id: "butterfly_garden",
		name: "Butterfly Garden",
		emoji: "🦋",
		gradient: "from-violet-100 via-pink-50 to-cyan-100",
		headerBg: "bg-gradient-to-r from-purple-500 to-pink-400 text-white",
		cardBg: "bg-white/95 border-violet-200 shadow-violet-100/60",
		accent: "bg-violet-600 hover:bg-violet-700 text-white",
		accentLight: "bg-violet-50 text-violet-800 border-violet-200",
		textColor: "text-violet-950",
		mascot: "🦋",
		ambientEmoji: [
			"🦋",
			"🌸",
			"🌼",
			"🐝",
			"🌿"
		]
	},
	{
		id: "candy_world",
		name: "Cute Candy World",
		emoji: "🍭",
		gradient: "from-pink-100 via-purple-50 to-rose-100",
		headerBg: "bg-gradient-to-r from-pink-500 via-purple-400 to-rose-400 text-white",
		cardBg: "bg-white/95 border-pink-200 shadow-pink-100/60",
		accent: "bg-pink-500 hover:bg-pink-600 text-white",
		accentLight: "bg-pink-50 text-pink-700 border-pink-200",
		textColor: "text-pink-950",
		mascot: "🧁",
		ambientEmoji: [
			"🍭",
			"🍬",
			"🍩",
			"🍦",
			"🍓"
		]
	},
	{
		id: "space_adventure",
		name: "Space Adventure",
		emoji: "🚀",
		gradient: "from-slate-900 via-indigo-950 to-sky-950 text-white",
		headerBg: "bg-gradient-to-r from-violet-600 to-cyan-500 text-white",
		cardBg: "bg-slate-800/95 border-cyan-500/40 text-slate-100 shadow-cyan-950/80",
		accent: "bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold",
		accentLight: "bg-cyan-950/60 text-cyan-200 border-cyan-800",
		textColor: "text-slate-100",
		mascot: "🚀",
		ambientEmoji: [
			"🚀",
			"🛸",
			"⭐",
			"🪐",
			"🌌"
		]
	},
	{
		id: "teddy_bear",
		name: "Teddy Bear World",
		emoji: "🧸",
		gradient: "from-amber-100 via-orange-50 to-stone-100",
		headerBg: "bg-gradient-to-r from-amber-600 to-orange-500 text-white",
		cardBg: "bg-white/95 border-amber-200 shadow-amber-100/60",
		accent: "bg-amber-600 hover:bg-amber-700 text-white",
		accentLight: "bg-amber-50 text-amber-900 border-amber-200",
		textColor: "text-amber-950",
		mascot: "🧸",
		ambientEmoji: [
			"🧸",
			"🍯",
			"🍪",
			"🎈",
			"💛"
		]
	},
	{
		id: "royal_gold",
		name: "Royal Obsidian & Gold Luxury",
		emoji: "👑",
		gradient: "from-slate-950 via-amber-950 to-slate-900 text-amber-100",
		headerBg: "bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 text-slate-950 font-black shadow-lg",
		cardBg: "bg-slate-900/95 border-amber-400/40 text-amber-50 shadow-amber-950/60 shadow-xl",
		accent: "bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-500 hover:to-yellow-600 text-slate-950 font-extrabold shadow-md",
		accentLight: "bg-amber-950/70 text-amber-300 border-amber-500/40",
		textColor: "text-amber-100",
		mascot: "👑",
		ambientEmoji: [
			"👑",
			"💎",
			"✨",
			"🏆",
			"⭐"
		]
	}
];
var INITIAL_VIDEOS = [
	{
		id: "v1",
		title: "Gardening 101: How To Start A Home Organic Garden",
		category: "Cooking",
		duration: "3:15",
		points: 25,
		author: "SSLFamilyDad",
		thumbnail: "https://i.ytimg.com/vi/B0DrWAUsNSc/hqdefault.jpg",
		isOffline: true,
		fileSize: "8.4 MB",
		summary: "Beginners guide to planting fresh herbs, mint, and healthy home organic vegetables.",
		videoUrl: "https://www.youtube-nocookie.com/embed/B0DrWAUsNSc?rel=0"
	},
	{
		id: "v2",
		title: "English Alphabet Phonics & Reading for Young Learners",
		category: "Kids",
		duration: "1:45",
		points: 20,
		author: "KidsTV123",
		thumbnail: "https://i.ytimg.com/vi/BELlZKpi1Zs/hqdefault.jpg",
		isOffline: true,
		fileSize: "6.2 MB",
		summary: "Fun musical rhymes teaching alphabet phonics and vocabulary with cheerful animations.",
		videoUrl: "https://www.youtube-nocookie.com/embed/BELlZKpi1Zs?rel=0"
	},
	{
		id: "v3",
		title: "Solar System 101: Planetary Science & Space Exploration",
		category: "Science",
		duration: "3:00",
		points: 25,
		author: "National Geographic",
		thumbnail: "https://i.ytimg.com/vi/libKVRa01L8/hqdefault.jpg",
		isOffline: false,
		fileSize: "7.8 MB",
		summary: "Fascinating introduction to our solar system, inner rocky planets, and giant gas worlds.",
		videoUrl: "https://www.youtube-nocookie.com/embed/libKVRa01L8?rel=0"
	},
	{
		id: "v4",
		title: "3D Cube Stacking Origami Craft & Creative Paper Art",
		category: "Art",
		duration: "3:10",
		points: 30,
		author: "JR PAPER ART",
		thumbnail: "https://i.ytimg.com/vi/cScuMgYHKeM/hqdefault.jpg",
		isOffline: false,
		fileSize: "11.5 MB",
		summary: "Fun weekend crafting activity using safe, scrap colorful paper for family bonding.",
		videoUrl: "https://www.youtube-nocookie.com/embed/cScuMgYHKeM?rel=0"
	},
	{
		id: "v5",
		title: "Rainforests 101: Earth Ecosystems & Amazing Wildlife",
		category: "Nature",
		duration: "3:40",
		points: 25,
		author: "National Geographic",
		thumbnail: "https://i.ytimg.com/vi/3vijLre760w/hqdefault.jpg",
		isOffline: true,
		fileSize: "9.1 MB",
		summary: "Breathtaking wildlife documentary on lush rainforest biodiversity, plants, and animals.",
		videoUrl: "https://www.youtube-nocookie.com/embed/3vijLre760w?rel=0"
	},
	{
		id: "v6",
		title: "Pip | Inspiring Animated Moral Story for Kids & Family",
		category: "Stories",
		duration: "4:05",
		points: 30,
		author: "Dogs Inc",
		thumbnail: "https://i.ytimg.com/vi/07d2dXHYb94/hqdefault.jpg",
		isOffline: false,
		fileSize: "10.2 MB",
		summary: "Award-winning heartfelt animated tale of perseverance, kindness, and helping others.",
		videoUrl: "https://www.youtube-nocookie.com/embed/07d2dXHYb94?rel=0"
	},
	{
		id: "v7",
		title: "Mental Math Tricks & Rapid Arithmetic Strategies",
		category: "Math",
		duration: "3:30",
		points: 25,
		author: "Math Antics",
		thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
		isOffline: true,
		fileSize: "8.4 MB",
		summary: "Engaging visual patterns, shortcuts, and joyful number tricks for students and families.",
		videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0"
	}
];
var INITIAL_QUIZZES = [];
var INITIAL_TASKS = [
	{
		id: "t1",
		title: "Daily Platform Clean Safety Pledge",
		category: "Daily Check-in",
		points: 15,
		estTime: "30 sec",
		requirements: "Confirm your daily commitment to family-safe and honest platform usage.",
		completed: false,
		sponsorName: "JoyEarn Community"
	},
	{
		id: "t2",
		title: "Healthy Hydration & Clean Water Habit Survey",
		category: "Health & Safety",
		points: 35,
		estTime: "1 min",
		requirements: "Answer 3 quick anonymous questions on clean water storage in your home.",
		completed: false,
		sponsorName: "JoyEarn Learning"
	},
	{
		id: "t3",
		title: "Digital Literacy Tip: Protecting Your Passwords",
		category: "Educational",
		points: 30,
		estTime: "1.5 min",
		requirements: "Read the short security guideline and verify your understanding.",
		completed: false,
		sponsorName: "JoyEarn Community"
	},
	{
		id: "t4",
		title: "Community Craft Feedback: Share a positive tip",
		category: "Community",
		points: 25,
		estTime: "1 min",
		requirements: "Pick your favorite family hobby from the list to improve recommendations.",
		completed: false,
		sponsorName: "JoyEarn Arts"
	}
];
/**
* Empty initial transactions list: JoyEarn displays real user transactions only.
* When there are no transactions yet, a friendly empty state is displayed.
*/
var INITIAL_TRANSACTIONS = [];
var INITIAL_REFERRALS = [];
// src/utils/posterSvg.ts
var DEFAULT_THEMES = {
	"Pakistani Funny Videos": {
		a: "#ec0078",
		b: "#7c3aed",
		emoji: "😂"
	},
	"Desi Comedy": {
		a: "#f43f5e",
		b: "#9333ea",
		emoji: "🎭"
	},
	"Funny Memes": {
		a: "#db2777",
		b: "#4f46e5",
		emoji: "🤣"
	},
	"Comedy Acting": {
		a: "#e11d48",
		b: "#6d28d9",
		emoji: "🎬"
	},
	"Funny Animals": {
		a: "#ec4899",
		b: "#8b5cf6",
		emoji: "🐾"
	},
	"Family Fun": {
		a: "#f472b6",
		b: "#7c3aed",
		emoji: "🏡"
	},
	"Funny Dance": {
		a: "#ec0078",
		b: "#c026d3",
		emoji: "💃"
	},
	"Comedy Challenges": {
		a: "#fb7185",
		b: "#7e22ce",
		emoji: "🔥"
	},
	"Viral Short Clips": {
		a: "#ec0078",
		b: "#6366f1",
		emoji: "⚡"
	},
	"Funny Moments": {
		a: "#f43f5e",
		b: "#8b5cf6",
		emoji: "✨"
	},
	"Funny Voiceovers": {
		a: "#db2777",
		b: "#7c3aed",
		emoji: "🎙️"
	},
	"Cute & Wholesome Videos": {
		a: "#ec4899",
		b: "#a855f7",
		emoji: "💖"
	},
	"Gaming Funny Moments": {
		a: "#d946ef",
		b: "#4338ca",
		emoji: "🎮"
	},
	"Trending Challenges": {
		a: "#ec0078",
		b: "#9333ea",
		emoji: "🏆"
	},
	"Mini Vlogs": {
		a: "#f43f5e",
		b: "#7c3aed",
		emoji: "📹"
	},
	"Art and Craft": {
		a: "#ec4899",
		b: "#8b5cf6",
		emoji: "🎨"
	},
	"DIY Projects": {
		a: "#10b981",
		b: "#0ea5e9",
		emoji: "🪴"
	},
	"Drawing and Painting": {
		a: "#f59e0b",
		b: "#ec4899",
		emoji: "🖌️"
	},
	"Paper Crafts": {
		a: "#8b5cf6",
		b: "#ec4899",
		emoji: "📄"
	},
	"Science & Nature": {
		a: "#06b6d4",
		b: "#10b981",
		emoji: "🌿"
	},
	"Educational Videos": {
		a: "#6366f1",
		b: "#8b5cf6",
		emoji: "🌍"
	},
	"Creative Activities": {
		a: "#ec0078",
		b: "#7c3aed",
		emoji: "⭐"
	}
};
function escapeXml(str) {
	return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function createCategoryPosterDataUrl(theme) {
	const preset = DEFAULT_THEMES[theme.label] || {
		a: "#ec0078",
		b: "#7c3aed",
		emoji: "🎬"
	};
	const a = theme.accentA || preset.a;
	const b = theme.accentB || preset.b;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07070c"/>
      <stop offset="55%" stop-color="${a}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${b}" stop-opacity="0.45"/>
    </linearGradient>
    <radialGradient id="orb" cx="72%" cy="28%" r="45%">
      <stop offset="0%" stop-color="${a}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${a}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="360" fill="#06060b"/>
  <rect width="640" height="360" fill="url(#bg)"/>
  <circle cx="470" cy="110" r="190" fill="url(#orb)"/>
  <circle cx="130" cy="290" r="130" fill="${b}" fill-opacity="0.16"/>
  <rect x="28" y="28" width="584" height="304" rx="26" fill="none" stroke="${a}" stroke-opacity="0.35" stroke-width="2"/>
  <circle cx="320" cy="152" r="46" fill="rgba(255,255,255,0.12)" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2"/>
  <text x="320" y="167" text-anchor="middle" font-size="40" font-family="system-ui, -apple-system, sans-serif">${theme.emoji || preset.emoji}</text>
  <text x="320" y="242" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="800" font-family="system-ui, -apple-system, sans-serif">${escapeXml((theme.label || "JoyEarn Studio").slice(0, 34))}</text>
  <text x="320" y="274" text-anchor="middle" fill="#f9a8d4" font-size="14" font-weight="600" font-family="system-ui, -apple-system, sans-serif">${escapeXml((theme.sublabel || "JoyEarn Entertainment").slice(0, 36))}</text>
</svg>`;
	return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
// src/data/watchVideosData.ts
var DEFAULT_FALLBACK_VIDEO_STREAM = "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm";
var WATCH_PAGE_VIDEOS = [
	{
		id: "art_craft_1",
		title: "Easy Clay Modeling & Sculpting for Beginners",
		category: "Art and Craft",
		duration: "3:45",
		points: 25,
		author: "JoyEarn Creative Studio",
		thumbnail: createCategoryPosterDataUrl({
			label: "Art and Craft",
			sublabel: "Clay Modeling & Sculpting"
		}),
		isOffline: true,
		fileSize: "9.2 MB",
		summary: "Learn basic clay modeling techniques to create charming miniature animal figures and desk decor.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "art_craft_2",
		title: "Handmade Pop-Up Greeting Cards & Gift Decor",
		category: "Art and Craft",
		duration: "4:10",
		points: 30,
		author: "Handmade Haven",
		thumbnail: createCategoryPosterDataUrl({
			label: "Art and Craft",
			sublabel: "Handmade Pop-Up Cards"
		}),
		isOffline: false,
		fileSize: "11.0 MB",
		summary: "Step-by-step tutorial on making heartwarming pop-up flower cards using everyday supplies.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "art_craft_3",
		title: "Recycled Cardboard Jewelry & Stationery Box",
		category: "Art and Craft",
		duration: "3:30",
		points: 25,
		author: "Eco Crafts Family",
		thumbnail: createCategoryPosterDataUrl({
			label: "Art and Craft",
			sublabel: "Cardboard Organizer Craft"
		}),
		isOffline: false,
		fileSize: "8.8 MB",
		summary: "Turn spare delivery cartons into organized decorative organizers with vibrant scrap fabric.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "diy_1",
		title: "Beginner Home Herb Gardening & Planter DIY",
		category: "DIY Projects",
		duration: "3:15",
		points: 25,
		author: "SSLFamilyDad",
		thumbnail: createCategoryPosterDataUrl({
			label: "DIY Projects",
			sublabel: "Home Herb Gardening"
		}),
		isOffline: true,
		fileSize: "8.4 MB",
		summary: "Complete beginner guide to creating self-watering kitchen planters and growing fresh herbs indoors.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "diy_2",
		title: "Freezing Bubble Physics: Winter Science Experiment",
		category: "DIY Projects",
		duration: "2:40",
		points: 30,
		author: "Science Sparks",
		thumbnail: createCategoryPosterDataUrl({
			label: "DIY Projects",
			sublabel: "Freezing Bubble Physics"
		}),
		isOffline: false,
		fileSize: "9.4 MB",
		summary: "Witness beautiful crystalline frost patterns forming across soap bubble films in real-time.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/8/88/A_freezing_soap_bubble_in_McGregor%2C_Minnesota.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/8/88/A_freezing_soap_bubble_in_McGregor%2C_Minnesota.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "diy_3",
		title: "Natural Water Filtration & Clean Living Experiment",
		category: "DIY Projects",
		duration: "3:50",
		points: 25,
		author: "Eco Explorer",
		thumbnail: createCategoryPosterDataUrl({
			label: "DIY Projects",
			sublabel: "Water Filtration Experiment"
		}),
		isOffline: false,
		fileSize: "9.6 MB",
		summary: "Demonstrate natural layers of sand, gravel, and charcoal for educational clean water filtering.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "drawing_1",
		title: "Step-by-Step Nature Sketching: Birds & Wildlife",
		category: "Drawing and Painting",
		duration: "3:25",
		points: 25,
		author: "Art For Kids Hub",
		thumbnail: createCategoryPosterDataUrl({
			label: "Drawing and Painting",
			sublabel: "Nature Sketching Guide"
		}),
		isOffline: true,
		fileSize: "10.5 MB",
		summary: "Friendly guided sketching tutorial teaching simple geometric shapes into graceful birds and wildlife.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Black_swan_%28Cygnus_atratus%29.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Black_swan_%28Cygnus_atratus%29.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "drawing_2",
		title: "Watercolor Landscapes: Forest Horizons & Sunsets",
		category: "Drawing and Painting",
		duration: "4:15",
		points: 30,
		author: "Color Harmony Studio",
		thumbnail: createCategoryPosterDataUrl({
			label: "Drawing and Painting",
			sublabel: "Watercolor Landscapes"
		}),
		isOffline: false,
		fileSize: "13.1 MB",
		summary: "Master wet-on-wet watercolor blending to capture vibrant evening skies and deep silhouette trees.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "drawing_3",
		title: "Mindful Botanical Sketching & Pen Calligraphy",
		category: "Drawing and Painting",
		duration: "3:20",
		points: 20,
		author: "Doodle Master",
		thumbnail: createCategoryPosterDataUrl({
			label: "Drawing and Painting",
			sublabel: "Botanical Sketching"
		}),
		isOffline: false,
		fileSize: "8.2 MB",
		summary: "Creative mindfulness sketching techniques that enhance focus, fine motor skills, and imagination.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "paper_1",
		title: "3D Cube Stacking Origami Craft & Geometric Art",
		category: "Paper Crafts",
		duration: "3:10",
		points: 30,
		author: "JR PAPER ART",
		thumbnail: createCategoryPosterDataUrl({
			label: "Paper Crafts",
			sublabel: "3D Stacking Origami"
		}),
		isOffline: true,
		fileSize: "11.5 MB",
		summary: "Fun weekend crafting activity using safe, colorful scrap paper for 3D geometric structures.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "paper_2",
		title: "Traditional Origami Folding: Jumping Animals",
		category: "Paper Crafts",
		duration: "2:50",
		points: 20,
		author: "Paper Magic Studio",
		thumbnail: createCategoryPosterDataUrl({
			label: "Paper Crafts",
			sublabel: "Jumping Animals Origami"
		}),
		isOffline: true,
		fileSize: "7.1 MB",
		summary: "Fold authentic origami figures in under 3 minutes with standard square origami paper.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/8/83/11Fountains_-_Sloten.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "nature_1",
		title: "Honeybees & Pollination: How Ecosystems Thrive",
		category: "Science & Nature",
		duration: "3:30",
		points: 25,
		author: "National Geographic",
		thumbnail: createCategoryPosterDataUrl({
			label: "Science & Nature",
			sublabel: "Honeybees & Pollination"
		}),
		isOffline: true,
		fileSize: "10.2 MB",
		summary: "High-definition macro exploration of honeybees collecting nectar and pollinating blossoms.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/2/26/Bees_on_flowers.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "nature_2",
		title: "African Savannah Wildlife: Family Bonds in the Wild",
		category: "Science & Nature",
		duration: "3:45",
		points: 30,
		author: "Wildlife Heritage",
		thumbnail: createCategoryPosterDataUrl({
			label: "Science & Nature",
			sublabel: "Savannah Wildlife Bonds"
		}),
		isOffline: true,
		fileSize: "9.8 MB",
		summary: "Gentle, educational observation of African lion prides resting peacefully in the savannah.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Affectionate_lions.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Affectionate_lions.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "nature_3",
		title: "Incredible Wetland Life: Damselflies & Clear Streams",
		category: "Science & Nature",
		duration: "2:55",
		points: 25,
		author: "Eco Wonders",
		thumbnail: createCategoryPosterDataUrl({
			label: "Science & Nature",
			sublabel: "Wetland Damselflies"
		}),
		isOffline: false,
		fileSize: "7.5 MB",
		summary: "Macro camera footage tracking blue-tailed damselflies near calm botanical wetlands.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/2/28/Blue-tailed_Damselfly_%28Ischnura_elegans%29.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/2/28/Blue-tailed_Damselfly_%28Ischnura_elegans%29.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "nature_4",
		title: "Gentle Farm Life: Friendly Alpacas in the Meadows",
		category: "Science & Nature",
		duration: "3:10",
		points: 20,
		author: "Nature & Farms",
		thumbnail: createCategoryPosterDataUrl({
			label: "Science & Nature",
			sublabel: "Alpacas in Meadows"
		}),
		isOffline: true,
		fileSize: "8.3 MB",
		summary: "Delightful peaceful footage of friendly domestic alpacas grazing peacefully in sunlit fields.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/6/66/Alpaca_%28Vicugna_pacos%29.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/6/66/Alpaca_%28Vicugna_pacos%29.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "edu_1",
		title: "Planetary Science & The Water Cycle on Earth",
		category: "Educational Videos",
		duration: "3:40",
		points: 25,
		author: "Science Academy",
		thumbnail: createCategoryPosterDataUrl({
			label: "Educational Videos",
			sublabel: "Earth Water Cycle"
		}),
		isOffline: true,
		fileSize: "8.9 MB",
		summary: "Learn how evaporation, condensation, and precipitation sustain life across continents.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/4/46/4K_Nature_Cinematography_recorded_with_Nikon_D5300.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "edu_2",
		title: "Water Birds of the World: Grace of the Black Swan",
		category: "Educational Videos",
		duration: "3:15",
		points: 25,
		author: "Avian Science Network",
		thumbnail: createCategoryPosterDataUrl({
			label: "Educational Videos",
			sublabel: "Grace of Black Swans"
		}),
		isOffline: true,
		fileSize: "8.5 MB",
		summary: "Study the unique plumage, feeding habits, and aquatic adaptations of black swans.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Black_swan_%28Cygnus_atratus%29.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Black_swan_%28Cygnus_atratus%29.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "creative_1",
		title: "Big Buck Bunny: Classic Open-Source Animated Tale",
		category: "Creative Activities",
		duration: "4:30",
		points: 30,
		author: "Blender Creative Foundation",
		thumbnail: createCategoryPosterDataUrl({
			label: "Creative Activities",
			sublabel: "Big Buck Bunny Tale"
		}),
		isOffline: true,
		fileSize: "12.4 MB",
		summary: "The iconic open-source family animation about courage, friendship, and forest creatures.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm",
		videoType: "native",
		approved: true
	},
	{
		id: "creative_2",
		title: "Canal Ecology: Common Moorhens & Fresh Waters",
		category: "Creative Activities",
		duration: "3:05",
		points: 25,
		author: "Nature Explorers",
		thumbnail: createCategoryPosterDataUrl({
			label: "Creative Activities",
			sublabel: "Canal Moorhen Study"
		}),
		isOffline: false,
		fileSize: "8.0 MB",
		summary: "Relaxing observational documentary of common moorhens foraging in peaceful urban waterways.",
		mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/7/70/Common_Moorhen_%28Gallinula_chloropus%29_by_a_canal.webm",
		fallbackMediaUrl: DEFAULT_FALLBACK_VIDEO_STREAM,
		videoUrl: "https://upload.wikimedia.org/wikipedia/commons/7/70/Common_Moorhen_%28Gallinula_chloropus%29_by_a_canal.webm",
		videoType: "native",
		approved: true
	}
];
// src/data/entertainmentCategories.ts
var comedyStageImg = "/images/comedy_stage_neon_1796660495136.jpg";
var viralStudioImg = "/images/viral_creator_studio_1796660495974.jpg";
var funnyWorldBannerImg = "/images/funny_world_banner_1796660496999.jpg";
var ENTERTAINMENT_BANNER_IMAGE = funnyWorldBannerImg;
var FUNNY_ENTERTAINMENT_CATEGORIES = [
	"Pakistani Funny Videos",
	"Desi Comedy",
	"Funny Memes",
	"Comedy Acting",
	"Funny Animals",
	"Family Fun",
	"Funny Dance",
	"Comedy Challenges",
	"Viral Short Clips",
	"Funny Moments",
	"Funny Voiceovers",
	"Cute & Wholesome Videos",
	"Gaming Funny Moments",
	"Trending Challenges",
	"Mini Vlogs"
];
var ENTERTAINMENT_CATEGORY_CARDS = [
	{
		id: "Pakistani Funny Videos",
		shortLabel: "Pakistani Funny",
		emoji: "😂",
		tagline: "Chai-time banter & Lahore-to-Karachi laughs",
		gradient: "from-pink-600 via-rose-500 to-purple-700",
		accentHex: "#ec0078",
		posterUrl: createCategoryPosterDataUrl({
			label: "Pakistani Funny Videos",
			sublabel: "Chai-time Skits & Laughs"
		})
	},
	{
		id: "Desi Comedy",
		shortLabel: "Desi Comedy",
		emoji: "🎭",
		tagline: "Relatable rishta, school & cricket humor",
		gradient: "from-rose-600 via-fuchsia-600 to-indigo-700",
		accentHex: "#f43f5e",
		posterUrl: createCategoryPosterDataUrl({
			label: "Desi Comedy",
			sublabel: "Family & Friend Banter"
		})
	},
	{
		id: "Funny Memes",
		shortLabel: "Funny Memes",
		emoji: "🤣",
		tagline: "Quick reaction clips & relatable humor",
		gradient: "from-fuchsia-600 via-pink-600 to-violet-700",
		accentHex: "#db2777",
		posterUrl: createCategoryPosterDataUrl({
			label: "Funny Memes",
			sublabel: "Instant Reaction Loops"
		})
	},
	{
		id: "Comedy Acting",
		shortLabel: "Comedy Acting",
		emoji: "🎬",
		tagline: "Double-role sketches & expressive acting",
		gradient: "from-purple-600 via-pink-600 to-rose-600",
		accentHex: "#9333ea",
		posterUrl: comedyStageImg
	},
	{
		id: "Funny Animals",
		shortLabel: "Funny Animals",
		emoji: "🐾",
		tagline: "Goofy cats, playful pups & wildlife bloopers",
		gradient: "from-pink-500 via-purple-600 to-indigo-700",
		accentHex: "#ec4899",
		posterUrl: createCategoryPosterDataUrl({
			label: "Funny Animals",
			sublabel: "Playful Critters & Moments"
		})
	},
	{
		id: "Family Fun",
		shortLabel: "Family Fun",
		emoji: "🏡",
		tagline: "Clean all-ages dinner-table jokes & skits",
		gradient: "from-violet-600 via-fuchsia-600 to-pink-500",
		accentHex: "#7c3aed",
		posterUrl: createCategoryPosterDataUrl({
			label: "Family Fun",
			sublabel: "Wholesome Laughs Together"
		})
	},
	{
		id: "Funny Dance",
		shortLabel: "Funny Dance",
		emoji: "💃",
		tagline: "Sync fails, mehndi steps & celebratory grooves",
		gradient: "from-pink-600 via-purple-500 to-fuchsia-700",
		accentHex: "#ec0078",
		posterUrl: createCategoryPosterDataUrl({
			label: "Funny Dance",
			sublabel: "Joyful Moves & Beats"
		})
	},
	{
		id: "Comedy Challenges",
		shortLabel: "Comedy Challenges",
		emoji: "🔥",
		tagline: "Try-not-to-laugh & 10-second acting prompts",
		gradient: "from-rose-600 via-pink-600 to-purple-800",
		accentHex: "#e11d48",
		posterUrl: createCategoryPosterDataUrl({
			label: "Comedy Challenges",
			sublabel: "Creator Skits & Stunts"
		})
	},
	{
		id: "Viral Short Clips",
		shortLabel: "Viral Clips",
		emoji: "⚡",
		tagline: "Snappy vertical clips built for instant smiles",
		gradient: "from-indigo-600 via-purple-600 to-pink-600",
		accentHex: "#6366f1",
		posterUrl: viralStudioImg
	},
	{
		id: "Funny Moments",
		shortLabel: "Funny Moments",
		emoji: "✨",
		tagline: "Unscripted bloopers & surprise reactions",
		gradient: "from-pink-600 via-rose-500 to-violet-700",
		accentHex: "#f43f5e",
		posterUrl: createCategoryPosterDataUrl({
			label: "Funny Moments",
			sublabel: "Real Bloopers & Smiles"
		})
	},
	{
		id: "Funny Voiceovers",
		shortLabel: "Voiceovers",
		emoji: "🎙️",
		tagline: "Comic dubbing & witty narration clips",
		gradient: "from-purple-700 via-fuchsia-600 to-pink-600",
		accentHex: "#a855f7",
		posterUrl: createCategoryPosterDataUrl({
			label: "Funny Voiceovers",
			sublabel: "Clever Dubs & Commentary"
		})
	},
	{
		id: "Cute & Wholesome Videos",
		shortLabel: "Cute & Wholesome",
		emoji: "💖",
		tagline: "Heartwarming pets, babies & positive energy",
		gradient: "from-pink-500 via-rose-400 to-purple-600",
		accentHex: "#ec4899",
		posterUrl: createCategoryPosterDataUrl({
			label: "Cute & Wholesome Videos",
			sublabel: "Pure Joy & Warmth"
		})
	},
	{
		id: "Gaming Funny Moments",
		shortLabel: "Gaming Funny",
		emoji: "🎮",
		tagline: "Clutch fails, Block Blast comebacks & laughs",
		gradient: "from-violet-700 via-purple-600 to-pink-600",
		accentHex: "#7c3aed",
		posterUrl: createCategoryPosterDataUrl({
			label: "Gaming Funny Moments",
			sublabel: "Arcade Fails & Clutches"
		})
	},
	{
		id: "Trending Challenges",
		shortLabel: "Trending",
		emoji: "🏆",
		tagline: "Community challenges & trending sounds",
		gradient: "from-fuchsia-700 via-pink-600 to-rose-600",
		accentHex: "#ec0078",
		posterUrl: funnyWorldBannerImg
	},
	{
		id: "Mini Vlogs",
		shortLabel: "Mini Vlogs",
		emoji: "📹",
		tagline: "Fast 30-second day-in-the-life & food runs",
		gradient: "from-rose-500 via-pink-600 to-indigo-700",
		accentHex: "#f43f5e",
		posterUrl: createCategoryPosterDataUrl({
			label: "Mini Vlogs",
			sublabel: "Fast Daily Stories"
		})
	}
];
function mapEntertainmentCategoryToVlogCategory(cat) {
	const lower = String(cat || "").toLowerCase();
	if (lower.includes("family")) return "home and family";
	if (lower.includes("mini vlog")) return "travel";
	if (lower.includes("animal") || lower.includes("funny") || lower.includes("comedy") || lower.includes("meme") || lower.includes("challenge") || lower.includes("viral") || lower.includes("voice") || lower.includes("cute") || lower.includes("gaming") || lower.includes("dance")) return "funny and wholesome";
	return "other";
}
function inferEntertainmentCategory(vlog) {
	if (vlog.entertainmentCategory && FUNNY_ENTERTAINMENT_CATEGORIES.includes(vlog.entertainmentCategory)) return vlog.entertainmentCategory;
	const haystack = `${vlog.title || ""} ${vlog.description || ""} ${(vlog.hashtags || []).join(" ")}`.toLowerCase();
	for (const cat of FUNNY_ENTERTAINMENT_CATEGORIES) {
		const tokens = cat.toLowerCase().split(/\s+/).filter((t) => t.length > 3 && t !== "videos" && t !== "funny" && t !== "moments");
		if (haystack.includes(cat.toLowerCase()) || tokens.length > 0 && tokens.some((t) => haystack.includes(t))) return cat;
	}
	if (vlog.category === "funny and wholesome") return "Funny Moments";
	if (vlog.category === "home and family") return "Family Fun";
	if (vlog.category === "travel") return "Mini Vlogs";
	return null;
}
// src/data/sponsorPackages.ts
var SPONSOR_AUDIENCE_TEXT = "Adults (18+), learning and family content";
var SPONSOR_PAYMENT_TEXT = "Sponsors pay the app owner directly (joyearnlearner@gmail.com), and the ad starts only after payment is confirmed by the owner. Placement and price are fixed as listed.";
var SPONSOR_DISCLAIMER_TEXT = "Prices are in US dollars. Impressions are counted by the app and shown in your report. Clicks and results are not guaranteed.";
var SPONSOR_PACKAGES = [
	{
		id: "starter",
		name: "Starter",
		priceUsd: 5,
		impressions: 2e3,
		minDays: 7,
		placements: ["Home"],
		placementsText: "Home",
		description: "Starter sponsored card positioned on the main Home feed.",
		badge: "Starter"
	},
	{
		id: "basic",
		name: "Basic",
		priceUsd: 15,
		impressions: 8e3,
		minDays: 14,
		placements: ["Home"],
		placementsText: "Home",
		description: "Featured sponsored card positioned on the main Home screen.",
		badge: "Popular"
	},
	{
		id: "standard",
		name: "Standard",
		priceUsd: 40,
		impressions: 25e3,
		minDays: 30,
		placements: ["Home"],
		placementsText: "Home",
		description: "High-visibility sponsored card on the main Home screen.",
		badge: "Best Value"
	},
	{
		id: "premium",
		name: "Premium",
		priceUsd: 100,
		impressions: 8e4,
		minDays: 30,
		placements: ["Home"],
		placementsText: "Home",
		description: "Priority high-frequency sponsored card on the main Home screen.",
		priority: "top",
		badge: "Priority"
	},
	{
		id: "mega",
		name: "Mega",
		priceUsd: 250,
		impressions: 25e4,
		minDays: 60,
		placements: ["Home"],
		placementsText: "Home",
		description: "Maximum exposure flagship sponsored card on the main Home screen.",
		priority: "top",
		hasHomeBanner: true,
		badge: "Flagship"
	}
];
function getSponsorPackageByName(name) {
	if (!name) return void 0;
	return SPONSOR_PACKAGES.find((p) => p.name.toLowerCase() === name.toLowerCase() || p.id.toLowerCase() === name.toLowerCase());
}
// src/data/alphabetDatabase.ts
var ALPHABET_DATA = [
	{
		letter: "A",
		lower: "a",
		name: "Ay",
		phonics: "/æ/ as in apple",
		word: "Apple",
		urduWord: "سیب",
		illustration: "🍎",
		soundWord: "Apple",
		sentence: "The red apple is sweet and crunchy.",
		funFact: "There are over 7,500 varieties of apples grown around the world!",
		practiceTips: [
			"Start at the top and slide down left",
			"Slide down right",
			"Draw a bridge across the middle"
		]
	},
	{
		letter: "B",
		lower: "b",
		name: "Bee",
		phonics: "/b/ as in butterfly",
		word: "Butterfly",
		urduWord: "تتلی",
		illustration: "🦋",
		soundWord: "Butterfly",
		sentence: "A colorful butterfly flutters gently in the garden.",
		funFact: "Butterflies taste their food with tiny sensors on their feet!",
		practiceTips: [
			"Draw a straight line down",
			"Add a small loop at top",
			"Add a second loop at bottom"
		]
	},
	{
		letter: "C",
		lower: "c",
		name: "Cee",
		phonics: "/k/ as in cat",
		word: "Cat",
		urduWord: "بلی",
		illustration: "🐱",
		soundWord: "Cat",
		sentence: "The curious cat purrs happily in the sun.",
		funFact: "Cats can rotate their ears 180 degrees to hear tiny sounds.",
		practiceTips: ["Start near the top", "Curve up, around and down like an open circle"]
	},
	{
		letter: "D",
		lower: "d",
		name: "Dee",
		phonics: "/d/ as in dolphin",
		word: "Dolphin",
		urduWord: "ڈولفن",
		illustration: "🐬",
		soundWord: "Dolphin",
		sentence: "The friendly dolphin leaps high above the waves.",
		funFact: "Dolphins communicate with each other using clicks and whistles.",
		practiceTips: ["Draw a line straight down", "Make one big curved belly on the right"]
	},
	{
		letter: "E",
		lower: "e",
		name: "Ee",
		phonics: "/ɛ/ as in elephant",
		word: "Elephant",
		urduWord: "ہاتھی",
		illustration: "🐘",
		soundWord: "Elephant",
		sentence: "The gentle elephant drinks cool water with its trunk.",
		funFact: "An elephant trunk contains over 40,000 individual muscles!",
		practiceTips: ["Draw straight down", "Add top bar, middle bar, and bottom bar"]
	},
	{
		letter: "F",
		lower: "f",
		name: "Ef",
		phonics: "/f/ as in flower",
		word: "Flower",
		urduWord: "پھول",
		illustration: "🌸",
		soundWord: "Flower",
		sentence: "The pink flower blooms brightly in spring.",
		funFact: "Sunflowers follow the sun across the sky each day in a process called heliotropism.",
		practiceTips: [
			"Draw down",
			"Add a top branch",
			"Add a middle branch"
		]
	},
	{
		letter: "G",
		lower: "g",
		name: "Gee",
		phonics: "/ɡ/ as in giraffe",
		word: "Giraffe",
		urduWord: "زرافہ",
		illustration: "🦒",
		soundWord: "Giraffe",
		sentence: "The tall giraffe nibbles green leaves from high branches.",
		funFact: "A giraffe neck is about 6 feet long, but has only 7 neck bones just like humans!",
		practiceTips: ["Make a big round C curve", "Bring it up and draw a short shelf inside"]
	},
	{
		letter: "H",
		lower: "h",
		name: "Aitch",
		phonics: "/h/ as in honeybee",
		word: "Honeybee",
		urduWord: "شہد کی مکھی",
		illustration: "🐝",
		soundWord: "Honeybee",
		sentence: "The busy honeybee collects sweet nectar from blossoms.",
		funFact: "Bees do a special dance called the waggle dance to tell friends where flowers are.",
		practiceTips: ["Draw two tall poles side by side", "Connect them with a bridge in the middle"]
	},
	{
		letter: "I",
		lower: "i",
		name: "Eye",
		phonics: "/ɪ/ as in igloo",
		word: "Igloo",
		urduWord: "برف کا گھر",
		illustration: "❄️",
		soundWord: "Igloo",
		sentence: "An igloo is built from packed blocks of clean snow.",
		funFact: "Even when outside temperatures drop below freezing, igloos trap body warmth inside.",
		practiceTips: ["Draw a line straight down", "Add a small hat on top and a shoe at the bottom"]
	},
	{
		letter: "J",
		lower: "j",
		name: "Jay",
		phonics: "/dʒ/ as in jellyfish",
		word: "Jellyfish",
		urduWord: "جیلی فش",
		illustration: "🪼",
		soundWord: "Jellyfish",
		sentence: "The glowing jellyfish floats peacefully in the deep ocean.",
		funFact: "Jellyfish have drifted through Earth oceans for more than 500 million years!",
		practiceTips: ["Start at top", "Go straight down and hook gently up to the left"]
	},
	{
		letter: "K",
		lower: "k",
		name: "Kay",
		phonics: "/k/ as in kangaroo",
		word: "Kangaroo",
		urduWord: "کنگرو",
		illustration: "🦘",
		soundWord: "Kangaroo",
		sentence: "The strong kangaroo hops across the sunny meadow.",
		funFact: "Kangaroos use their large tails like a strong third leg to balance when hopping.",
		practiceTips: [
			"Draw straight down",
			"Slant in from top right to middle",
			"Kick out to bottom right"
		]
	},
	{
		letter: "L",
		lower: "l",
		name: "El",
		phonics: "/l/ as in lion",
		word: "Lion",
		urduWord: "شیر",
		illustration: "🦁",
		soundWord: "Lion",
		sentence: "The brave lion rests calmly in the shade of an acacia tree.",
		funFact: "A lion roar can be heard from as far as 5 miles (8 km) away!",
		practiceTips: ["Draw straight down", "Turn sharp right along the floor"]
	},
	{
		letter: "M",
		lower: "m",
		name: "Em",
		phonics: "/m/ as in moon",
		word: "Moon",
		urduWord: "چاند",
		illustration: "🌙",
		soundWord: "Moon",
		sentence: "The silver crescent moon glows in the peaceful night sky.",
		funFact: "The moon controls the ocean tides on Earth through gravitational pull.",
		practiceTips: [
			"Draw straight down",
			"Slant down to middle",
			"Slant back up",
			"Draw down to floor"
		]
	},
	{
		letter: "N",
		lower: "n",
		name: "En",
		phonics: "/n/ as in nest",
		word: "Nest",
		urduWord: "گھونسلا",
		illustration: "🪺",
		soundWord: "Nest",
		sentence: "The robin built a snug nest high in the leafy maple tree.",
		funFact: "Birds weave twigs, feathers, and soft moss to make safe homes for eggs.",
		practiceTips: [
			"Draw up",
			"Slide diagonal down right",
			"Shoot straight up to top"
		]
	},
	{
		letter: "O",
		lower: "o",
		name: "Oh",
		phonics: "/ɒ/ as in owl",
		word: "Owl",
		urduWord: "الو",
		illustration: "🦉",
		soundWord: "Owl",
		sentence: "The wise owl watches silently through the quiet forest.",
		funFact: "Owls have specialized feathers that allow them to fly in complete silence.",
		practiceTips: ["Start at top", "Make a big smooth round loop all the way around back to top"]
	},
	{
		letter: "P",
		lower: "p",
		name: "Pee",
		phonics: "/p/ as in panda",
		word: "Panda",
		urduWord: "پانڈا",
		illustration: "🐼",
		soundWord: "Panda",
		sentence: "The playful giant panda crunches fresh green bamboo.",
		funFact: "Pandas spend up to 12 hours a day happily eating crunchy bamboo stems.",
		practiceTips: ["Draw straight down", "Add a rounded balloon loop from top to middle"]
	},
	{
		letter: "Q",
		lower: "q",
		name: "Cue",
		phonics: "/kw/ as in quartz",
		word: "Quartz",
		urduWord: "شفاف پتھر",
		illustration: "💎",
		soundWord: "Quartz",
		sentence: "The sparkling quartz crystal shines with geometric beauty.",
		funFact: "Quartz crystals vibrate at precise frequencies and are used in clocks and watches.",
		practiceTips: ["Draw a round circle like O", "Add a small diagonal kickstand at bottom right"]
	},
	{
		letter: "R",
		lower: "r",
		name: "Ar",
		phonics: "/r/ as in rainbow",
		word: "Rainbow",
		urduWord: "قوس قزح",
		illustration: "🌈",
		soundWord: "Rainbow",
		sentence: "Seven brilliant colors arc across the fresh sky after rain.",
		funFact: "Rainbows are actually complete circles, but we usually see only the top half!",
		practiceTips: [
			"Draw straight down",
			"Add a loop to middle like P",
			"Kick out a leg to bottom right"
		]
	},
	{
		letter: "S",
		lower: "s",
		name: "Ess",
		phonics: "/s/ as in sunflower",
		word: "Sunflower",
		urduWord: "سورج مکھی",
		illustration: "🌻",
		soundWord: "Sunflower",
		sentence: "The golden sunflower reaches upward toward the warm sunshine.",
		funFact: "A single sunflower is actually made of thousands of tiny individual flowers.",
		practiceTips: ["Start top right, curve left, turn around middle, and swing right at bottom"]
	},
	{
		letter: "T",
		lower: "t",
		name: "Tee",
		phonics: "/t/ as in turtle",
		word: "Turtle",
		urduWord: "کچھوا",
		illustration: "🐢",
		soundWord: "Turtle",
		sentence: "The patient turtle swims gracefully through clean ocean waters.",
		funFact: "Some sea turtles can live over 100 years and migrate thousands of miles.",
		practiceTips: ["Draw a roof across top", "Drop an anchor straight down from the middle"]
	},
	{
		letter: "U",
		lower: "u",
		name: "You",
		phonics: "/ʌ/ as in umbrella",
		word: "Umbrella",
		urduWord: "چھتری",
		illustration: "☂️",
		soundWord: "Umbrella",
		sentence: "The colorful umbrella keeps us dry and cheerful in the rain.",
		funFact: "Umbrellas were invented over 4,000 years ago in ancient Egypt and China.",
		practiceTips: ["Go straight down, curve gently at bottom, and climb back up to top"]
	},
	{
		letter: "V",
		lower: "v",
		name: "Vee",
		phonics: "/v/ as in volcano",
		word: "Volcano",
		urduWord: "آتش فشاں",
		illustration: "🌋",
		soundWord: "Volcano",
		sentence: "The majestic volcano releases steam high into the blue sky.",
		funFact: "More than 80 percent of the Earth surface was created by volcanic activity.",
		practiceTips: ["Slant down to a point in the middle", "Climb straight back up to top right"]
	},
	{
		letter: "W",
		lower: "w",
		name: "Double-U",
		phonics: "/w/ as in whale",
		word: "Whale",
		urduWord: "وہیل",
		illustration: "🐋",
		soundWord: "Whale",
		sentence: "The gentle blue whale is the largest animal to ever live on Earth.",
		funFact: "A blue whale heart is as large as a small car and beats slowly underwater.",
		practiceTips: ["Slant down, slant up, slant down, and slant up like two Vs together"]
	},
	{
		letter: "X",
		lower: "x",
		name: "Ex",
		phonics: "/ks/ as in xylophone",
		word: "Xylophone",
		urduWord: "موسیقی کا آلہ",
		illustration: "🎵",
		soundWord: "Xylophone",
		sentence: "The wooden xylophone makes bright, musical chime notes.",
		funFact: "The word xylophone comes from ancient Greek words meaning wood and sound.",
		practiceTips: ["Slide diagonal from top-left to bottom-right", "Cross from top-right to bottom-left"]
	},
	{
		letter: "Y",
		lower: "y",
		name: "Why",
		phonics: "/j/ as in yacht",
		word: "Yacht",
		urduWord: "کشتی",
		illustration: "⛵",
		soundWord: "Yacht",
		sentence: "The white yacht glides smoothly across the calm blue bay.",
		funFact: "Sailboats use the aerodynamic force of wind against their sails to move forward.",
		practiceTips: ["Make a small V in the top half", "Draw a straight stem down from the point to the bottom"]
	},
	{
		letter: "Z",
		lower: "z",
		name: "Zed",
		phonics: "/z/ as in zebra",
		word: "Zebra",
		urduWord: "زیبرا",
		illustration: "🦓",
		soundWord: "Zebra",
		sentence: "The beautiful zebra gallops through the open savannah.",
		funFact: "Every single zebra has a unique pattern of black-and-white stripes like a fingerprint!",
		practiceTips: [
			"Line across top",
			"Slide diagonally down to bottom left",
			"Line across bottom"
		]
	}
];
// src/data/numbersDatabase.ts
var ONES_WORDS = [
	"",
	"One",
	"Two",
	"Three",
	"Four",
	"Five",
	"Six",
	"Seven",
	"Eight",
	"Nine",
	"Ten",
	"Eleven",
	"Twelve",
	"Thirteen",
	"Fourteen",
	"Fifteen",
	"Sixteen",
	"Seventeen",
	"Eighteen",
	"Nineteen"
];
var TENS_WORDS = [
	"",
	"",
	"Twenty",
	"Thirty",
	"Forty",
	"Fifty",
	"Sixty",
	"Seventy",
	"Eighty",
	"Ninety"
];
var URDU_NUMBERS = {
	1: "ایک",
	2: "دو",
	3: "تین",
	4: "چار",
	5: "پانچ",
	6: "چھ",
	7: "سات",
	8: "آٹھ",
	9: "نو",
	10: "دس",
	11: "گیارہ",
	12: "بارہ",
	13: "تیرہ",
	14: "چودہ",
	15: "پندرہ",
	16: "سولہ",
	17: "سترہ",
	18: "اٹھارہ",
	19: "انیس",
	20: "بیس",
	25: "پچیس",
	30: "تیس",
	40: "چالیس",
	50: "پچاس",
	60: "ساٹھ",
	70: "ستر",
	80: "اسی",
	90: "نوے",
	100: "سو"
};
function numberToWord(n) {
	if (n === 100) return "One Hundred";
	if (n < 20) return ONES_WORDS[n];
	const t = Math.floor(n / 10);
	const o = n % 10;
	return o === 0 ? TENS_WORDS[t] : `${TENS_WORDS[t]}-${ONES_WORDS[o]}`;
}
function toRoman(num) {
	const romanMap = [
		[100, "C"],
		[90, "XC"],
		[50, "L"],
		[40, "XL"],
		[10, "X"],
		[9, "IX"],
		[5, "V"],
		[4, "IV"],
		[1, "I"]
	];
	let result = "";
	let rem = num;
	for (const [val, sym] of romanMap) while (rem >= val) {
		result += sym;
		rem -= val;
	}
	return result;
}
var PRIMES_UNDER_100 = /* @__PURE__ */ new Set([
	2,
	3,
	5,
	7,
	11,
	13,
	17,
	19,
	23,
	29,
	31,
	37,
	41,
	43,
	47,
	53,
	59,
	61,
	67,
	71,
	73,
	79,
	83,
	89,
	97
]);
function getNumberFact(n) {
	if (n === 1) return "Number 1 is the first counting number and identity of multiplication.";
	if (n === 2) return "Number 2 is the only even prime number in mathematics!";
	if (n === 7) return "There are 7 days in a week and 7 colors in a natural rainbow.";
	if (n === 10) return "Base-10 is the universal decimal system humans use for counting.";
	if (n === 12) return "A collection of 12 items is called a dozen; there are 12 months in a year.";
	if (n === 24) return "Earth takes 24 hours to complete one full rotation on its axis.";
	if (n === 50) return "50 represents half a century or half of one hundred percent (50%).";
	if (n === 60) return "There are 60 seconds in a minute and 60 minutes in an hour.";
	if (n === 100) return "100 is 10 times 10, also known as a full century or 100 percent.";
	if (PRIMES_UNDER_100.has(n)) return `${n} is a prime number, meaning it has only two factors: 1 and itself.`;
	if (n % 10 === 0) return `${n} is a round multiple of 10, made of ${n / 10} groups of ten.`;
	if (n % 5 === 0) return `${n} ends in 5 and is an exact multiple of 5.`;
	return `${n} is made of ${Math.floor(n / 10)} tens and ${n % 10} ones.`;
}
var NUMBERS_1_TO_100 = Array.from({ length: 100 }, (_, i) => {
	const num = i + 1;
	return {
		number: num,
		word: numberToWord(num),
		urduWord: URDU_NUMBERS[num] || `${num}`,
		roman: toRoman(num),
		isEven: num % 2 === 0,
		isPrime: PRIMES_UNDER_100.has(num),
		tens: Math.floor(num / 10),
		ones: num % 10,
		fact: getNumberFact(num)
	};
});
// src/data/bioscienceDatabase.ts
var BIOSCIENCE_MOLECULES = [
	{
		id: "hemoglobin",
		name: "Hemoglobin (Hb)",
		category: "Protein",
		uniprotId: "P68871",
		pdbId: "4HHB",
		organism: "Homo sapiens (Human)",
		biologicalRole: "Transports vital oxygen molecules from lungs to tissues throughout the human body via four iron-binding heme pockets.",
		funFact: "Each red blood cell contains approximately 270 million hemoglobin molecules!",
		molecularWeight: "64.5 kDa (Tetramer: 2 Alpha + 2 Beta chains)",
		structureType: "Globular heterotetramer with 4 Heme prosthetic groups",
		colorScheme: "from-rose-500 to-red-600",
		keyResiduesOrAtoms: [
			"Fe²⁺ (Iron center)",
			"His92 (Proximal Histidine)",
			"His63 (Distal Histidine)",
			"Heme B"
		]
	},
	{
		id: "insulin",
		name: "Insulin Hormone",
		category: "Protein",
		uniprotId: "P01308",
		pdbId: "4INS",
		organism: "Homo sapiens (Human)",
		biologicalRole: "Peptide hormone secreted by pancreatic beta cells that prompts cells to absorb glucose from the bloodstream, keeping blood sugar in healthy balance.",
		funFact: "Insulin was the very first protein whose complete amino acid sequence was deciphered by Frederick Sanger in 1951.",
		molecularWeight: "5.8 kDa (51 amino acids across 2 chains)",
		structureType: "Two polypeptide chains (A & B) linked by three disulfide bonds",
		colorScheme: "from-amber-500 to-orange-600",
		keyResiduesOrAtoms: [
			"CysA6-CysA11 (Intrachain disulfide)",
			"CysA7-CysB7 (Interchain disulfide)",
			"Zinc-hexamer coordination"
		]
	},
	{
		id: "gfp",
		name: "Green Fluorescent Protein (GFP)",
		category: "Protein",
		uniprotId: "P42212",
		pdbId: "1EMA",
		organism: "Aequorea victoria (Crystal Jellyfish)",
		biologicalRole: "Revolutionary biological imaging beacon that emits brilliant green fluorescence when exposed to blue light without requiring chemical reagents.",
		funFact: "GFP discovery won the 2008 Nobel Prize in Chemistry because scientists can tag it to any living cell to watch biology happen in real-time!",
		molecularWeight: "26.9 kDa (238 amino acids)",
		structureType: "11-stranded Beta-barrel cylinder protecting an internal fluorophore",
		colorScheme: "from-emerald-400 to-teal-500",
		keyResiduesOrAtoms: [
			"Ser65-Tyr66-Gly67 (Autocatalytic chromophore tripeptide)",
			"Arg96",
			"Glu222"
		]
	},
	{
		id: "atp",
		name: "Adenosine Triphosphate (ATP)",
		category: "Metabolite",
		chemicalFormula: "C10H16N5O13P3",
		pubchemCid: 5957,
		organism: "Universal to all living Earth organisms",
		biologicalRole: "The universal chemical energy currency of the cell. Breaking its phosphoanhydride bond releases ~30.5 kJ/mol to power cellular work.",
		funFact: "An active human recycles their own body weight in ATP molecules every single day!",
		molecularWeight: "507.18 g/mol",
		structureType: "Adenine ring + Ribose sugar + 3 linked Phosphate groups (Alpha, Beta, Gamma)",
		colorScheme: "from-indigo-500 to-purple-600",
		keyResiduesOrAtoms: [
			"Adenine base",
			"Ribofuranose",
			"Gamma-phosphate (High energy bond)",
			"Mg²⁺ ion cofactor"
		]
	},
	{
		id: "dna_polymerase",
		name: "DNA Double Helix & Replication",
		category: "Nucleic Acid",
		chemicalFormula: "Polynucleotide (Deoxyribose + Phosphate + Bases)",
		organism: "All cellular life",
		biologicalRole: "Stores the hereditary genetic instruction blueprint for building and maintaining every organ, cell, and enzyme in the body.",
		funFact: "If uncoiled, the DNA inside a single human cell would measure over 2 meters long, packed tightly inside a microscopic nucleus!",
		molecularWeight: "Variable (Billions of base pairs)",
		structureType: "Right-handed B-DNA double antiparallel helix with major & minor grooves",
		colorScheme: "from-blue-500 to-cyan-500",
		keyResiduesOrAtoms: [
			"A=T (2 Hydrogen bonds)",
			"G≡C (3 Hydrogen bonds)",
			"Phosphodiester backbone",
			"Deoxyribose"
		]
	},
	{
		id: "chlorophyll",
		name: "Chlorophyll A (Photosynthesis)",
		category: "Cofactor",
		chemicalFormula: "C55H72MgN4O5",
		pubchemCid: 123831,
		organism: "Plants, Algae & Cyanobacteria",
		biologicalRole: "Primary light-harvesting pigment that absorbs red and blue sunlight photons, exciting electrons to convert solar light into chemical sugars and oxygen.",
		funFact: "Plants appear green specifically because chlorophyll absorbs red and blue wavelengths while reflecting the green wavelengths back to our eyes.",
		molecularWeight: "893.5 g/mol",
		structureType: "Porphyrin ring with coordinated Magnesium center + Phytol lipophilic tail",
		colorScheme: "from-lime-500 to-emerald-600",
		keyResiduesOrAtoms: [
			"Mg²⁺ (Magnesium core)",
			"Chlorin ring",
			"Phytol ester chain",
			"Photosystem II P680 reaction center"
		]
	}
];
var CODON_DICTIONARY = {
	AUG: {
		codon: "AUG",
		aminoAcid: "Met",
		singleLetter: "M",
		name: "Methionine (Start Codon)",
		property: "Nonpolar / Hydrophobic"
	},
	UUU: {
		codon: "UUU",
		aminoAcid: "Phe",
		singleLetter: "F",
		name: "Phenylalanine",
		property: "Aromatic"
	},
	UUC: {
		codon: "UUC",
		aminoAcid: "Phe",
		singleLetter: "F",
		name: "Phenylalanine",
		property: "Aromatic"
	},
	UUA: {
		codon: "UUA",
		aminoAcid: "Leu",
		singleLetter: "L",
		name: "Leucine",
		property: "Aliphatic Hydrophobic"
	},
	UUG: {
		codon: "UUG",
		aminoAcid: "Leu",
		singleLetter: "L",
		name: "Leucine",
		property: "Aliphatic Hydrophobic"
	},
	UCU: {
		codon: "UCU",
		aminoAcid: "Ser",
		singleLetter: "S",
		name: "Serine",
		property: "Polar Uncharged"
	},
	UCC: {
		codon: "UCC",
		aminoAcid: "Ser",
		singleLetter: "S",
		name: "Serine",
		property: "Polar Uncharged"
	},
	UAU: {
		codon: "UAU",
		aminoAcid: "Tyr",
		singleLetter: "Y",
		name: "Tyrosine",
		property: "Aromatic"
	},
	UAC: {
		codon: "UAC",
		aminoAcid: "Tyr",
		singleLetter: "Y",
		name: "Tyrosine",
		property: "Aromatic"
	},
	UAA: {
		codon: "UAA",
		aminoAcid: "Stop",
		singleLetter: "*",
		name: "Ochre (Stop Signal)",
		property: "Termination Codon"
	},
	UAG: {
		codon: "UAG",
		aminoAcid: "Stop",
		singleLetter: "*",
		name: "Amber (Stop Signal)",
		property: "Termination Codon"
	},
	UGA: {
		codon: "UGA",
		aminoAcid: "Stop",
		singleLetter: "*",
		name: "Opal (Stop Signal)",
		property: "Termination Codon"
	},
	UGU: {
		codon: "UGU",
		aminoAcid: "Cys",
		singleLetter: "C",
		name: "Cysteine",
		property: "Forms Disulfide Bonds"
	},
	UGC: {
		codon: "UGC",
		aminoAcid: "Cys",
		singleLetter: "C",
		name: "Cysteine",
		property: "Forms Disulfide Bonds"
	},
	UGG: {
		codon: "UGG",
		aminoAcid: "Trp",
		singleLetter: "W",
		name: "Tryptophan",
		property: "Aromatic"
	},
	CCU: {
		codon: "CCU",
		aminoAcid: "Pro",
		singleLetter: "P",
		name: "Proline",
		property: "Cyclic / Helix Breaker"
	},
	CAU: {
		codon: "CAU",
		aminoAcid: "His",
		singleLetter: "H",
		name: "Histidine",
		property: "Positively Charged / Catalytic"
	},
	CAA: {
		codon: "CAA",
		aminoAcid: "Gln",
		singleLetter: "Q",
		name: "Glutamine",
		property: "Polar Amide"
	},
	CGU: {
		codon: "CGU",
		aminoAcid: "Arg",
		singleLetter: "R",
		name: "Arginine",
		property: "Positively Charged Basic"
	},
	AUU: {
		codon: "AUU",
		aminoAcid: "Ile",
		singleLetter: "I",
		name: "Isoleucine",
		property: "Hydrophobic Aliphatic"
	},
	ACU: {
		codon: "ACU",
		aminoAcid: "Thr",
		singleLetter: "T",
		name: "Threonine",
		property: "Polar Hydroxyl"
	},
	AAU: {
		codon: "AAU",
		aminoAcid: "Asn",
		singleLetter: "N",
		name: "Asparagine",
		property: "Polar Amide"
	},
	AAA: {
		codon: "AAA",
		aminoAcid: "Lys",
		singleLetter: "K",
		name: "Lysine",
		property: "Positively Charged Basic"
	},
	GUU: {
		codon: "GUU",
		aminoAcid: "Val",
		singleLetter: "V",
		name: "Valine",
		property: "Hydrophobic Aliphatic"
	},
	GCU: {
		codon: "GCU",
		aminoAcid: "Ala",
		singleLetter: "A",
		name: "Alanine",
		property: "Small Hydrophobic"
	},
	GAU: {
		codon: "GAU",
		aminoAcid: "Asp",
		singleLetter: "D",
		name: "Aspartic Acid",
		property: "Negatively Charged Acidic"
	},
	GAA: {
		codon: "GAA",
		aminoAcid: "Glu",
		singleLetter: "E",
		name: "Glutamic Acid",
		property: "Negatively Charged Acidic"
	},
	GGU: {
		codon: "GGU",
		aminoAcid: "Gly",
		singleLetter: "G",
		name: "Glycine",
		property: "Smallest / Highly Flexible"
	}
};
/**
* Transcribes DNA string to complementary mRNA
*/
function transcribeDnaToRna(dnaSeq) {
	return dnaSeq.toUpperCase().replace(/\s+/g, "").split("").map((nt) => {
		if (nt === "A") return "U";
		if (nt === "T") return "A";
		if (nt === "C") return "G";
		if (nt === "G") return "C";
		return nt;
	}).join("");
}
/**
* Translates RNA codons into an array of Amino Acids
*/
function translateRnaToPeptide(rnaSeq) {
	const clean = rnaSeq.toUpperCase().replace(/\s+/g, "");
	const peptide = [];
	for (let i = 0; i + 2 < clean.length; i += 3) {
		const codon = clean.slice(i, i + 3);
		const mapped = CODON_DICTIONARY[codon] || {
			codon,
			aminoAcid: "Xaa",
			singleLetter: "X",
			name: "Unspecified Amino Acid",
			property: "Unknown"
		};
		peptide.push(mapped);
		if (mapped.aminoAcid === "Stop") break;
	}
	return peptide;
}
// src/data/tasksCatalogue150.ts
var TASK_TOPICS = [
	{
		title: "Observe and Sketch a Leaf in Your Garden",
		cat: "Drawing",
		desc: "Find a green leaf and draw its intricate veins on paper.",
		pts: 30,
		diff: "Easy"
	},
	{
		title: "Collect and Press Fallen Wildflowers",
		cat: "Craft",
		desc: "Place 2-3 fallen petals inside a heavy book to press dry.",
		pts: 35,
		diff: "Medium"
	},
	{
		title: "Water 3 Plants or Clean a Window Garden",
		cat: "Science",
		desc: "Care for home greenery by providing gentle moisture.",
		pts: 25,
		diff: "Easy"
	},
	{
		title: "Build a Self-Watering Plastic Bottle Planter",
		cat: "DIY",
		desc: "Recycle a clean bottle with cotton string for capillary action.",
		pts: 40,
		diff: "Creative"
	},
	{
		title: "Track Local Sunrise and Cloud Patterns",
		cat: "Science",
		desc: "Record the morning sky color and describe cloud types.",
		pts: 30,
		diff: "Easy"
	},
	{
		title: "Draw a Detailed Diagram of Photosynthesis",
		cat: "Science",
		desc: "Label sunlight, carbon dioxide, water, and oxygen in leaves.",
		pts: 35,
		diff: "Medium"
	},
	{
		title: "Write 5 Positive Words That Begin With S",
		cat: "Language",
		desc: "Practice vocabulary with words like Smile, Sunshine, Strong.",
		pts: 25,
		diff: "Easy"
	},
	{
		title: "Fold an Origami Jumping Frog",
		cat: "Craft",
		desc: "Use square paper to fold an authentic hopping origami frog.",
		pts: 35,
		diff: "Creative"
	},
	{
		title: "Solve 10 Mental Math Multiplication Facts",
		cat: "Math",
		desc: "Practice quick tables for 6, 7, 8, and 9 in under 3 minutes.",
		pts: 30,
		diff: "Easy"
	},
	{
		title: "Perform a Surprise Act of Kindness for Family",
		cat: "Kindness",
		desc: "Tidy up a common room or offer a warm glass of water.",
		pts: 35,
		diff: "Easy"
	},
	{
		title: "Construct a 3D Paper Cube with Tabs",
		cat: "Craft",
		desc: "Measure, cut, fold, and glue a six-sided geometric cube.",
		pts: 40,
		diff: "Creative"
	},
	{
		title: "Practice 15 Minutes of Mindful Breathing",
		cat: "Health",
		desc: "Sit straight, breathe deeply in for 4 seconds, exhale for 6.",
		pts: 25,
		diff: "Easy"
	},
	{
		title: "Read One Chapter of an Inspiring Book",
		cat: "Language",
		desc: "Read aloud to practice clear pronunciation and cadence.",
		pts: 30,
		diff: "Medium"
	},
	{
		title: "Test Floating and Sinking with Kitchen Objects",
		cat: "Science",
		desc: "Predict and verify density with an apple, grape, and coin in water.",
		pts: 35,
		diff: "Easy"
	},
	{
		title: "Sketch a Cute Cartoon Animal Using Circles",
		cat: "Drawing",
		desc: "Combine three circles to create a cheerful bear or rabbit.",
		pts: 30,
		diff: "Easy"
	},
	{
		title: "Learn the Meaning of 3 Scientific Prefixes",
		cat: "Language",
		desc: "Study Bio- (life), Geo- (earth), and Hydro- (water).",
		pts: 25,
		diff: "Easy"
	},
	{
		title: "Organize Your Bookshelf or Study Drawer",
		cat: "DIY",
		desc: "Sort study materials by size or subject for better focus.",
		pts: 30,
		diff: "Easy"
	},
	{
		title: "Calculate the Perimeter of Your Table",
		cat: "Math",
		desc: "Measure length and width in centimeters and sum all 4 sides.",
		pts: 30,
		diff: "Medium"
	},
	{
		title: "Write a Heartfelt Thank-You Note to a Teacher",
		cat: "Kindness",
		desc: "Express gratitude for knowledge and encouragement shared.",
		pts: 35,
		diff: "Easy"
	},
	{
		title: "Create a Colorful Bookmark from Scrap Paper",
		cat: "Craft",
		desc: "Decorate cardstock with geometric patterns and yarn.",
		pts: 30,
		diff: "Easy"
	},
	{
		title: "Build a Paper Airplane and Measure Flight Distance",
		cat: "Science",
		desc: "Experiment with wing fold angles to achieve smooth glide ratio.",
		pts: 35,
		diff: "Creative"
	},
	{
		title: "Do 20 Gentle Morning Stretches and Jumping Jacks",
		cat: "Health",
		desc: "Energize body circulation before beginning daily study.",
		pts: 25,
		diff: "Easy"
	},
	{
		title: "Draw the Four Chambers of the Human Heart",
		cat: "Science",
		desc: "Illustrate right/left atria and ventricles showing blood flow.",
		pts: 40,
		diff: "Medium"
	},
	{
		title: "Write a Haiku Poem About Nature",
		cat: "Language",
		desc: "Write three lines following the 5-7-5 syllable rhythm.",
		pts: 30,
		diff: "Creative"
	},
	{
		title: "Make Homemade Playdough with Flour and Salt",
		cat: "Craft",
		desc: "Mix 2 cups flour, 1 cup salt, and warm water into modeling dough.",
		pts: 45,
		diff: "Creative"
	},
	{
		title: "Practice Skip-Counting Out Loud by 7s up to 70",
		cat: "Math",
		desc: "Count 7, 14, 21, 28, 35, 42, 49, 56, 63, 70 with zero pauses.",
		pts: 25,
		diff: "Easy"
	},
	{
		title: "Identify 5 Recyclable Items in Your Household",
		cat: "DIY",
		desc: "Separate clean paper, cardboard, and aluminum from waste.",
		pts: 30,
		diff: "Easy"
	},
	{
		title: "Help Wash Family Dishes After Lunch",
		cat: "Kindness",
		desc: "Work cooperatively to clean and dry cooking utensils.",
		pts: 35,
		diff: "Easy"
	},
	{
		title: "Paint a Sunset Gradient with Watercolors",
		cat: "Drawing",
		desc: "Blend warm yellow, orange, and purple hues across wet paper.",
		pts: 40,
		diff: "Medium"
	},
	{
		title: "Learn 5 Common Sign Language Greetings",
		cat: "Language",
		desc: "Practice signing Hello, Thank You, and Nice to Meet You.",
		pts: 35,
		diff: "Medium"
	}
];
var SCHEDULED_TASKS_150 = Array.from({ length: 150 }, (_, i) => {
	const day = i + 1;
	const topic = TASK_TOPICS[(day - 1) % TASK_TOPICS.length];
	return {
		dayNumber: day,
		id: `quest_day_${day}`,
		title: `Day ${day}: ${topic.title}`,
		category: topic.cat,
		description: `${topic.desc} (Day ${day} featured family learning activity).`,
		difficulty: topic.diff,
		points: topic.pts,
		verificationCondition: "Completed and confirmed in-app once per calendar day."
	};
});
export { INITIAL_TRANSACTIONS as C, INITIAL_TASKS as S, THEMES as T, DEFAULT_FALLBACK_VIDEO_STREAM as _, NUMBERS_1_TO_100 as a, INITIAL_QUIZZES as b, SPONSOR_DISCLAIMER_TEXT as c, getSponsorPackageByName as d, ENTERTAINMENT_BANNER_IMAGE as f, mapEntertainmentCategoryToVlogCategory as g, inferEntertainmentCategory as h, translateRnaToPeptide as i, SPONSOR_PACKAGES as l, FUNNY_ENTERTAINMENT_CATEGORIES as m, BIOSCIENCE_MOLECULES as n, ALPHABET_DATA as o, ENTERTAINMENT_CATEGORY_CARDS as p, transcribeDnaToRna as r, SPONSOR_AUDIENCE_TEXT as s, SCHEDULED_TASKS_150 as t, SPONSOR_PAYMENT_TEXT as u, WATCH_PAGE_VIDEOS as v, INITIAL_VIDEOS as w, INITIAL_REFERRALS as x, createCategoryPosterDataUrl as y };

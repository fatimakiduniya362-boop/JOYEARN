import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { G as ShieldCheck, I as Sparkles, In as CircleAlert, Nn as CircleCheck, Rn as ChevronRight, S as Trophy, Yt as Grid3x3, at as Play, c as VolumeX, cr as Award, et as RotateCcw, ft as Music, it as Plus, l as Volume2, lt as Pause, r as X, rn as FileText, t as Zap, z as Smartphone, zn as ChevronLeft } from "./vendor-ui-JvhZ-o4O.js";
import { F as getLocalDateKey } from "./firestoreService-BqE8LJ33.js";
import { en as adMobManager } from "./index-jklvJBEf.js";
// src/services/blockBlastEngine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var BLOCK_SHAPES = [
	{
		id: "dot_1",
		name: "Single Gem",
		cells: [[0, 0]],
		color: "blue"
	},
	{
		id: "h_2",
		name: "Horizontal 2",
		cells: [[0, 0], [0, 1]],
		color: "yellow"
	},
	{
		id: "v_2",
		name: "Vertical 2",
		cells: [[0, 0], [1, 0]],
		color: "green"
	},
	{
		id: "h_3",
		name: "Horizontal 3",
		cells: [
			[0, 0],
			[0, 1],
			[0, 2]
		],
		color: "red"
	},
	{
		id: "v_3",
		name: "Vertical 3",
		cells: [
			[0, 0],
			[1, 0],
			[2, 0]
		],
		color: "purple"
	},
	{
		id: "l_small_1",
		name: "Mini L",
		cells: [
			[0, 0],
			[1, 0],
			[1, 1]
		],
		color: "yellow"
	},
	{
		id: "l_small_2",
		name: "Mini L Right",
		cells: [
			[0, 1],
			[1, 0],
			[1, 1]
		],
		color: "blue"
	},
	{
		id: "l_small_3",
		name: "Mini L Top",
		cells: [
			[0, 0],
			[0, 1],
			[1, 0]
		],
		color: "green"
	},
	{
		id: "l_small_4",
		name: "Mini L Flip",
		cells: [
			[0, 0],
			[0, 1],
			[1, 1]
		],
		color: "red"
	},
	{
		id: "h_4",
		name: "Horizontal 4",
		cells: [
			[0, 0],
			[0, 1],
			[0, 2],
			[0, 3]
		],
		color: "blue"
	},
	{
		id: "v_4",
		name: "Vertical 4",
		cells: [
			[0, 0],
			[1, 0],
			[2, 0],
			[3, 0]
		],
		color: "purple"
	},
	{
		id: "sq_2x2",
		name: "2x2 Square",
		cells: [
			[0, 0],
			[0, 1],
			[1, 0],
			[1, 1]
		],
		color: "yellow"
	},
	{
		id: "t_4",
		name: "T-Block",
		cells: [
			[0, 1],
			[1, 0],
			[1, 1],
			[1, 2]
		],
		color: "purple"
	},
	{
		id: "l_4",
		name: "Tall L",
		cells: [
			[0, 1],
			[1, 1],
			[2, 0],
			[2, 1]
		],
		color: "yellow"
	},
	{
		id: "l_4_left",
		name: "Tall L Left",
		cells: [
			[0, 0],
			[1, 0],
			[2, 0],
			[2, 1]
		],
		color: "red"
	},
	{
		id: "z_4",
		name: "Z-Block",
		cells: [
			[0, 1],
			[0, 2],
			[1, 0],
			[1, 1]
		],
		color: "green"
	},
	{
		id: "h_5",
		name: "Horizontal 5",
		cells: [
			[0, 0],
			[0, 1],
			[0, 2],
			[0, 3],
			[0, 4]
		],
		color: "blue"
	},
	{
		id: "v_5",
		name: "Vertical 5",
		cells: [
			[0, 0],
			[1, 0],
			[2, 0],
			[3, 0],
			[4, 0]
		],
		color: "red"
	},
	{
		id: "l_big",
		name: "Big 3x3 L",
		cells: [
			[0, 0],
			[1, 0],
			[2, 0],
			[2, 1],
			[2, 2]
		],
		color: "green"
	},
	{
		id: "sq_3x3",
		name: "3x3 Mega Square",
		cells: [
			[0, 0],
			[0, 1],
			[0, 2],
			[1, 0],
			[1, 1],
			[1, 2],
			[2, 0],
			[2, 1],
			[2, 2]
		],
		color: "purple"
	}
];
function createEmptyBoard() {
	return Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));
}
function cloneBoard(board) {
	return board.map((row) => [...row]);
}
function createTrayBlockFromDef(def, seedSuffix) {
	const maxR = Math.max(...def.cells.map(([r]) => r));
	const maxC = Math.max(...def.cells.map(([, c]) => c));
	return {
		instanceId: `${def.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}${seedSuffix || ""}`,
		shapeId: def.id,
		name: def.name,
		cells: def.cells.map(([r, c]) => [r, c]),
		color: def.color,
		rows: maxR + 1,
		cols: maxC + 1
	};
}
/**
* Checks whether a shape can be placed at (anchorRow, anchorCol) without overlapping
* existing blocks or extending outside the 8x8 board.
*/
function canPlaceShape(board, cells, anchorRow, anchorCol) {
	for (const [dr, dc] of cells) {
		const r = anchorRow + dr;
		const c = anchorCol + dc;
		if (r < 0 || r >= 8 || c < 0 || c >= 8) return false;
		if (board[r][c] !== null) return false;
	}
	return true;
}
function canShapeFitAnywhere(board, cells) {
	for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (canPlaceShape(board, cells, r, c)) return true;
	return false;
}
function hasAnyValidMove(board, tray) {
	for (const item of tray) if (item && canShapeFitAnywhere(board, item.cells)) return true;
	return false;
}
function findValidPlacementsForBlock(board, cells) {
	const valid = [];
	for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (canPlaceShape(board, cells, r, c)) valid.push({
		row: r,
		col: c
	});
	return valid;
}
function findNextPlacementCursor(board, block, current, direction = 1) {
	const valid = findValidPlacementsForBlock(board, block.cells);
	if (valid.length === 0) return null;
	if (!current) {
		const targetR = Math.max(0, Math.floor((8 - block.rows) / 2));
		const targetC = Math.max(0, Math.floor((8 - block.cols) / 2));
		let best = valid[0];
		let bestDist = Infinity;
		for (const pos of valid) {
			const d = Math.abs(pos.row - targetR) + Math.abs(pos.col - targetC);
			if (d < bestDist) {
				bestDist = d;
				best = pos;
			}
		}
		return best;
	}
	const idx = valid.findIndex((p) => p.row === current.row && p.col === current.col);
	if (idx === -1) return valid[0];
	return valid[(idx + direction + valid.length) % valid.length];
}
/**
* Places a block on the board, clears all completed rows and columns simultaneously,
* and computes score + combo bonus.
*/
function placeShapeOnBoard(board, block, anchorRow, anchorCol, currentCombo) {
	if (!canPlaceShape(board, block.cells, anchorRow, anchorCol)) return {
		valid: false,
		nextBoard: board,
		clearedRows: [],
		clearedCols: [],
		totalLinesCleared: 0,
		pointsEarned: 0,
		nextCombo: currentCombo,
		placedCells: []
	};
	const nextBoard = cloneBoard(board);
	const placedCells = [];
	for (const [dr, dc] of block.cells) {
		const r = anchorRow + dr;
		const c = anchorCol + dc;
		nextBoard[r][c] = block.color;
		placedCells.push([r, c]);
	}
	const clearedRows = [];
	const clearedCols = [];
	for (let r = 0; r < 8; r++) if (nextBoard[r].every((cell) => cell !== null)) clearedRows.push(r);
	for (let c = 0; c < 8; c++) {
		let full = true;
		for (let r = 0; r < 8; r++) if (nextBoard[r][c] === null) {
			full = false;
			break;
		}
		if (full) clearedCols.push(c);
	}
	for (const r of clearedRows) for (let c = 0; c < 8; c++) nextBoard[r][c] = null;
	for (const c of clearedCols) for (let r = 0; r < 8; r++) nextBoard[r][c] = null;
	const totalLinesCleared = clearedRows.length + clearedCols.length;
	const nextCombo = totalLinesCleared > 0 ? currentCombo + 1 : 0;
	const placementPoints = block.cells.length * 10;
	const lineClearBase = totalLinesCleared * 100;
	const multiLineBonus = totalLinesCleared >= 2 ? (totalLinesCleared - 1) * 75 : 0;
	const comboBonus = totalLinesCleared > 0 && nextCombo >= 2 ? (nextCombo - 1) * 50 : 0;
	const boardEmptyBonus = nextBoard.every((row) => row.every((cell) => cell === null)) ? 300 : 0;
	return {
		valid: true,
		nextBoard,
		clearedRows,
		clearedCols,
		totalLinesCleared,
		pointsEarned: placementPoints + lineClearBase + multiLineBonus + comboBonus + boardEmptyBonus,
		nextCombo,
		placedCells
	};
}
/**
* Generates 3 new blocks for the bottom tray.
* Ensures fair playability: if the board has space for at least one shape,
* guarantees at least 1 generated block fits on the current board.
*/
function generateBlockTray(board, ensurePlayable = true) {
	const picked = [];
	for (let i = 0; i < 3; i++) {
		const def = BLOCK_SHAPES[Math.floor(Math.random() * BLOCK_SHAPES.length)];
		picked.push(def);
	}
	if (ensurePlayable) {
		if (!picked.some((def) => canShapeFitAnywhere(board, def.cells))) {
			const fittingDefs = BLOCK_SHAPES.filter((def) => canShapeFitAnywhere(board, def.cells));
			if (fittingDefs.length > 0) picked[0] = fittingDefs[Math.floor(Math.random() * fittingDefs.length)];
		}
	}
	return picked.map((def, idx) => createTrayBlockFromDef(def, `_${idx}`));
}
/**
* Finds the 3x3 area (topRow 0..5, leftCol 0..5) with the maximum number of occupied cells.
*/
function suggestBestRescueArea(board) {
	let best = null;
	for (let r = 0; r <= 5; r++) for (let c = 0; c <= 5; c++) {
		let count = 0;
		for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) if (board[r + dr][c + dc] !== null) count++;
		if (count > 0 && (!best || count > best.occupiedCount)) best = {
			topRow: r,
			leftCol: c,
			occupiedCount: count
		};
	}
	return best;
}
/**
* Validates whether a player-selected 3x3 area is suitable for Rescue clearing.
* If the chosen area has 0 occupied blocks, returns valid=false along with a suggested valid area.
*/
function validateRescueArea(board, topRow, leftCol) {
	const clampedRow = Math.max(0, Math.min(5, topRow));
	const clampedCol = Math.max(0, Math.min(5, leftCol));
	let occupiedCount = 0;
	for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) if (board[clampedRow + dr][clampedCol + dc] !== null) occupiedCount++;
	if (occupiedCount === 0) return {
		valid: false,
		occupiedCount: 0,
		suggestedArea: suggestBestRescueArea(board),
		reason: "This 3×3 area is already empty. Tap a highlighted area with blocks to create useful space."
	};
	return {
		valid: true,
		occupiedCount
	};
}
/**
* Clears all occupied blocks inside the chosen 3x3 region and generates 3 playable blocks
* guaranteed to fit on the rescued board. Preserves score & progress.
*/
function applyRescueAreaClear(board, topRow, leftCol) {
	const r0 = Math.max(0, Math.min(5, topRow));
	const c0 = Math.max(0, Math.min(5, leftCol));
	const nextBoard = cloneBoard(board);
	const clearedCells = [];
	for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) if (nextBoard[r0 + dr][c0 + dc] !== null) {
		nextBoard[r0 + dr][c0 + dc] = null;
		clearedCells.push([r0 + dr, c0 + dc]);
	}
	return {
		nextBoard,
		clearedCells,
		newTray: generateBlockTray(nextBoard, true)
	};
}
/**
* Computes player level & milestone progress bar percentage from current score.
*/
function getLevelAndMilestone(score) {
	const safeScore = Math.max(0, Math.floor(score));
	const step = 500;
	const level = Math.floor(safeScore / step) + 1;
	const currentMilestoneStart = (level - 1) * step;
	return {
		level,
		currentMilestoneStart,
		nextMilestoneTarget: level * step,
		progressPct: Math.min(100, Math.round((safeScore - currentMilestoneStart) / step * 100))
	};
}
function getDefaultAchievements() {
	return [
		{
			id: "first_blast",
			title: "First Line Clear",
			description: "Clear your first full row or column",
			target: 1,
			progress: 0,
			unlocked: false,
			rewardCoins: 25,
			claimed: false
		},
		{
			id: "combo_master",
			title: "Combo Streak x3",
			description: "Reach a 3x line-clear combo streak",
			target: 3,
			progress: 0,
			unlocked: false,
			rewardCoins: 60,
			claimed: false
		},
		{
			id: "score_1000",
			title: "1,000 Point Club",
			description: "Score 1,000 points in a single game",
			target: 1e3,
			progress: 0,
			unlocked: false,
			rewardCoins: 75,
			claimed: false
		},
		{
			id: "score_3000",
			title: "Block Grandmaster",
			description: "Score 3,000 points in a single game",
			target: 3e3,
			progress: 0,
			unlocked: false,
			rewardCoins: 150,
			claimed: false
		},
		{
			id: "lines_25",
			title: "25 Lines Cleared",
			description: "Clear 25 total rows or columns",
			target: 25,
			progress: 0,
			unlocked: false,
			rewardCoins: 100,
			claimed: false
		}
	];
}
function getDefaultDailyChallenges() {
	return [
		{
			id: "daily_place_15",
			title: "Place 15 blocks today",
			target: 15,
			progress: 0,
			rewardCoins: 30,
			claimed: false
		},
		{
			id: "daily_clear_5",
			title: "Clear 5 lines today",
			target: 5,
			progress: 0,
			rewardCoins: 50,
			claimed: false
		},
		{
			id: "daily_score_800",
			title: "Reach 800 score in a run",
			target: 800,
			progress: 0,
			rewardCoins: 75,
			claimed: false
		}
	];
}
// src/services/blockBlastStorage.ts
/**
* ============================================================================
* BLOCK BLAST PUZZLE — AUTO-SAVE & RECOVERY PERSISTENCE SERVICE
* ============================================================================
* Persists current board, tray, score, best score, level, rescue ad usage,
* daily login rewards, achievements, daily challenges, weekly high scores,
* reward history, and user settings cleanly to localStorage.
*/
var STORAGE_KEY_PREFIX = "joyearn_block_blast_state_v1_";
var BACKUP_KEY_PREFIX = "joyearn_block_blast_backup_v1_";
function createFreshBlockBlastState() {
	const board = createEmptyBoard();
	return {
		board,
		tray: generateBlockTray(board, true),
		score: 0,
		bestScore: 0,
		comboStreak: 0,
		totalLinesCleared: 0,
		rescueAdsUsedThisGame: 0,
		refreshesRemaining: 3,
		gamesPlayed: 0,
		coins: 0,
		boosters: 0,
		dailyLoginClaimedDate: null,
		dailyLoginStreak: 0,
		dailyChallengeDate: getLocalDateKey(),
		dailyChallenges: getDefaultDailyChallenges(),
		achievements: getDefaultAchievements(),
		rewardHistory: [],
		weeklyScores: [],
		settings: {
			soundEnabled: true,
			musicEnabled: false,
			vibrationEnabled: true,
			language: "en"
		},
		savedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function loadBlockBlastState(uid) {
	const key = `${STORAGE_KEY_PREFIX}${uid || "local"}`;
	const fresh = createFreshBlockBlastState();
	if (typeof window === "undefined") return fresh;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fresh;
		const parsed = JSON.parse(raw);
		const today = getLocalDateKey();
		const sameChallengeDay = parsed.dailyChallengeDate === today;
		const board = Array.isArray(parsed.board) && parsed.board.length === 8 ? parsed.board : fresh.board;
		const tray = Array.isArray(parsed.tray) && parsed.tray.length === 3 ? parsed.tray : generateBlockTray(board, true);
		return {
			...fresh,
			...parsed,
			board,
			tray,
			score: typeof parsed.score === "number" && Number.isFinite(parsed.score) ? Math.max(0, parsed.score) : 0,
			bestScore: typeof parsed.bestScore === "number" && Number.isFinite(parsed.bestScore) ? Math.max(0, parsed.bestScore) : 0,
			comboStreak: typeof parsed.comboStreak === "number" ? Math.max(0, parsed.comboStreak) : 0,
			totalLinesCleared: typeof parsed.totalLinesCleared === "number" ? Math.max(0, parsed.totalLinesCleared) : 0,
			rescueAdsUsedThisGame: typeof parsed.rescueAdsUsedThisGame === "number" ? Math.max(0, parsed.rescueAdsUsedThisGame) : 0,
			refreshesRemaining: typeof parsed.refreshesRemaining === "number" && Number.isFinite(parsed.refreshesRemaining) ? Math.max(0, Math.min(5, parsed.refreshesRemaining)) : 3,
			gamesPlayed: typeof parsed.gamesPlayed === "number" ? Math.max(0, parsed.gamesPlayed) : 0,
			coins: typeof parsed.coins === "number" ? Math.max(0, parsed.coins) : 0,
			boosters: typeof parsed.boosters === "number" ? Math.max(0, parsed.boosters) : 0,
			dailyChallengeDate: today,
			dailyChallenges: sameChallengeDay && Array.isArray(parsed.dailyChallenges) && parsed.dailyChallenges.length > 0 ? parsed.dailyChallenges : getDefaultDailyChallenges(),
			achievements: Array.isArray(parsed.achievements) && parsed.achievements.length > 0 ? parsed.achievements : getDefaultAchievements(),
			rewardHistory: Array.isArray(parsed.rewardHistory) ? parsed.rewardHistory.slice(0, 100) : [],
			weeklyScores: Array.isArray(parsed.weeklyScores) ? parsed.weeklyScores.slice(0, 30) : [],
			settings: {
				...fresh.settings,
				...parsed.settings || {}
			},
			savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : (/* @__PURE__ */ new Date()).toISOString()
		};
	} catch {
		return fresh;
	}
}
function saveBlockBlastState(uid, state) {
	if (typeof window === "undefined") return;
	const key = `${STORAGE_KEY_PREFIX}${uid || "local"}`;
	try {
		localStorage.setItem(key, JSON.stringify({
			...state,
			savedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
	} catch {}
}
/**
* Creates a snapshot backup before displaying a rewarded ad so that if the ad fails
* or is dismissed without earning a reward, the exact game state can be restored.
*/
function savePreAdGameBackup(uid, state) {
	if (typeof window === "undefined") return;
	const key = `${BACKUP_KEY_PREFIX}${uid || "local"}`;
	try {
		localStorage.setItem(key, JSON.stringify({
			...state,
			savedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
	} catch {}
}
function restorePreAdGameBackup(uid) {
	if (typeof window === "undefined") return null;
	const key = `${BACKUP_KEY_PREFIX}${uid || "local"}`;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
function clearBlockBlastProgress(uid) {
	const fresh = createFreshBlockBlastState();
	if (typeof window !== "undefined") try {
		localStorage.removeItem(`${STORAGE_KEY_PREFIX}${uid || "local"}`);
		localStorage.removeItem(`${BACKUP_KEY_PREFIX}${uid || "local"}`);
	} catch {}
	return fresh;
}
// src/services/blockBlastAdService.ts
/**
* ============================================================================
* BLOCK BLAST — POLICY-COMPLIANT GOOGLE ADMOB INTEGRATION SERVICE
* ============================================================================
* - Delegates all ad loading, interstitials, and rewarded perks to JoyEarn's
*   centralized Smart AdMob Engine (supports Capacitor AdMob & AndroidAdMob bridge).
* - NEVER fakes advertisements or grants rewards without a confirmed Google
*   AdMob onUserEarnedReward callback.
* - Prevents duplicate rewards via persistent localStorage + Firestore nonce deduplication.
* - Never interrupts active Block Blast gameplay.
*/
var AD_SETTINGS_KEY = "joyearn_block_blast_ad_settings_v1";
var DEFAULT_BLOCK_BLAST_AD_SETTINGS = {
	rewardedEnabled: true,
	interstitialEnabled: true,
	bannerEnabled: true,
	interstitialEveryNGames: 2,
	maxRescueAdsPerGame: 2
};
function getBlockBlastAdSettings() {
	if (typeof window === "undefined") return DEFAULT_BLOCK_BLAST_AD_SETTINGS;
	try {
		const raw = localStorage.getItem(AD_SETTINGS_KEY);
		if (!raw) return DEFAULT_BLOCK_BLAST_AD_SETTINGS;
		const parsed = JSON.parse(raw);
		return {
			rewardedEnabled: typeof parsed.rewardedEnabled === "boolean" ? parsed.rewardedEnabled : DEFAULT_BLOCK_BLAST_AD_SETTINGS.rewardedEnabled,
			interstitialEnabled: typeof parsed.interstitialEnabled === "boolean" ? parsed.interstitialEnabled : DEFAULT_BLOCK_BLAST_AD_SETTINGS.interstitialEnabled,
			bannerEnabled: typeof parsed.bannerEnabled === "boolean" ? parsed.bannerEnabled : DEFAULT_BLOCK_BLAST_AD_SETTINGS.bannerEnabled,
			interstitialEveryNGames: Math.max(1, Math.min(5, Number(parsed.interstitialEveryNGames) || DEFAULT_BLOCK_BLAST_AD_SETTINGS.interstitialEveryNGames)),
			maxRescueAdsPerGame: Math.max(1, Math.min(5, Number(parsed.maxRescueAdsPerGame) || DEFAULT_BLOCK_BLAST_AD_SETTINGS.maxRescueAdsPerGame))
		};
	} catch {
		return DEFAULT_BLOCK_BLAST_AD_SETTINGS;
	}
}
function saveBlockBlastAdSettings(partial) {
	const next = {
		...getBlockBlastAdSettings(),
		...partial
	};
	if (typeof window !== "undefined") try {
		localStorage.setItem(AD_SETTINGS_KEY, JSON.stringify(next));
	} catch {}
	return next;
}
function isNativeAdMobBridgeAvailable() {
	if (typeof window === "undefined") return false;
	const w = window;
	return Boolean(w.Capacitor?.Plugins?.AdMob || w.AndroidAdMob || w.admob || w.AdMob);
}
/**
* Requests a genuine Google AdMob Rewarded Video Ad through Smart Ads Engine.
*/
async function showRealRewardedAd(params) {
	const { placement, adNonce, uid, onBeforeShow } = params;
	if (!getBlockBlastAdSettings().rewardedEnabled) return {
		status: "disabled",
		message: "Rewarded video ads are currently turned off in Settings."
	};
	onBeforeShow?.();
	const outcome = await adMobManager.showNativeRewarded(`block_blast_${placement}`, adNonce, {
		format: "rewarded",
		userUid: uid || null,
		perkType: placement
	});
	if (outcome.status === "reward_earned") {
		const finalTxId = outcome.txId || `${placement}_${adNonce}`;
		return {
			status: "reward_earned",
			rewardToken: finalTxId,
			txId: finalTxId,
			sdkVerified: Boolean(outcome.sdkVerified),
			message: "Rewarded ad completed! In-game perk unlocked (non-cash)."
		};
	}
	if (outcome.status === "duplicate_blocked") return {
		status: "duplicate_blocked",
		message: outcome.message
	};
	if (outcome.status === "dismissed_no_reward") return {
		status: "dismissed_no_reward",
		message: outcome.message
	};
	return {
		status: "unavailable",
		message: outcome.message
	};
}
/**
* Triggers a natural-break interstitial ad ONLY between games via Capacitor or AndroidAdMob bridge.
*/
async function maybeShowGameInterstitial(gamesCompleted, userEmail) {
	const settings = getBlockBlastAdSettings();
	if (!settings.interstitialEnabled) return {
		shown: false,
		reason: "interstitial_disabled"
	};
	if (adMobManager.isWorkflowBusy()) return {
		shown: false,
		reason: "workflow_busy"
	};
	if (gamesCompleted <= 0 || gamesCompleted % settings.interstitialEveryNGames !== 0) return {
		shown: false,
		reason: "frequency_cap"
	};
	if (!adMobManager.canShowInterstitial(userEmail)) return {
		shown: false,
		reason: "cooldown_or_owner"
	};
	const res = await adMobManager.showNativeInterstitial(userEmail);
	return {
		shown: res.shown,
		reason: res.shown ? "shown" : res.error || "unavailable"
	};
}
// src/components/BlockBlastGameModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var LEGACY_COLOR_MAP = {
	blue: "blue",
	yellow: "yellow",
	green: "green",
	red: "red",
	purple: "purple",
	turquoise: "blue",
	cyan: "blue",
	sky: "blue",
	aqua: "green",
	teal: "green",
	gold: "yellow"
};
var GLOSSY_BLOCK_THEMES = {
	blue: {
		face: "linear-gradient(180deg, #4bc5ff 0%, #0b81fd 48%, #004ec4 100%)",
		border: "border-t-[#b8ebff] border-l-[#6ad2ff] border-r-[#0044ad] border-b-[#003285]",
		innerBevel: "bg-gradient-to-b from-white/55 to-transparent",
		shadow: "shadow-[0_2px_6px_rgba(11,129,253,0.45)]"
	},
	yellow: {
		face: "linear-gradient(180deg, #fff05a 0%, #fec701 50%, #e07b00 100%)",
		border: "border-t-[#fffad1] border-l-[#ffe76b] border-r-[#b86200] border-b-[#8c4800]",
		innerBevel: "bg-gradient-to-b from-white/60 to-transparent",
		shadow: "shadow-[0_2px_6px_rgba(254,199,1,0.5)]"
	},
	green: {
		face: "linear-gradient(180deg, #6cff5f 0%, #0ae405 50%, #039600 100%)",
		border: "border-t-[#d4ffd0] border-l-[#7dff75] border-r-[#027d00] border-b-[#015900]",
		innerBevel: "bg-gradient-to-b from-white/55 to-transparent",
		shadow: "shadow-[0_2px_6px_rgba(10,228,5,0.45)]"
	},
	red: {
		face: "linear-gradient(180deg, #ff7073 0%, #fc2124 50%, #b3000c 100%)",
		border: "border-t-[#ffd1d2] border-l-[#ff8a8c] border-r-[#960008] border-b-[#6e0005]",
		innerBevel: "bg-gradient-to-b from-white/55 to-transparent",
		shadow: "shadow-[0_2px_6px_rgba(252,33,36,0.45)]"
	},
	purple: {
		face: "linear-gradient(180deg, #ee6bff 0%, #c010fc 50%, #7a00b8 100%)",
		border: "border-t-[#f9d6ff] border-l-[#f08cff] border-r-[#640099] border-b-[#470070]",
		innerBevel: "bg-gradient-to-b from-white/55 to-transparent",
		shadow: "shadow-[0_2px_6px_rgba(192,16,252,0.5)]"
	}
};
function createAudioEngine() {
	let ctx = null;
	let musicInterval = null;
	const ensureCtx = () => {
		if (typeof window === "undefined") return null;
		if (!ctx) {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (AudioCtx) ctx = new AudioCtx();
		}
		if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
		return ctx;
	};
	const playTone = (freq, duration, type = "sine", gainVal = .08, delay = 0) => {
		const c = ensureCtx();
		if (!c) return;
		try {
			const now = c.currentTime + delay;
			const osc = c.createOscillator();
			const gain = c.createGain();
			osc.type = type;
			osc.frequency.setValueAtTime(freq, now);
			gain.gain.setValueAtTime(.001, now);
			gain.gain.exponentialRampToValueAtTime(gainVal, now + .015);
			gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
			osc.connect(gain);
			gain.connect(c.destination);
			osc.start(now);
			osc.stop(now + duration + .02);
		} catch {}
	};
	return {
		playPlace() {
			playTone(340, .08, "triangle", .1);
			playTone(510, .07, "sine", .06, .03);
		},
		playStep() {
			playTone(420, .045, "sine", .045);
		},
		playInvalid() {
			playTone(170, .12, "sawtooth", .05);
		},
		playClear(lines, combo) {
			const base = 440 + Math.min(combo, 5) * 65;
			playTone(base, .16, "triangle", .11, 0);
			playTone(base * 1.25, .18, "sine", .11, .06);
			if (lines >= 2) {
				playTone(base * 1.5, .24, "triangle", .12, .12);
				playTone(base * 2, .28, "sine", .1, .18);
			}
		},
		playRescue() {
			playTone(523, .12, "sine", .1, 0);
			playTone(659, .14, "sine", .1, .07);
			playTone(784, .22, "triangle", .12, .14);
		},
		playGameOver() {
			playTone(340, .18, "triangle", .09, 0);
			playTone(260, .22, "triangle", .09, .14);
			playTone(190, .3, "sine", .08, .28);
		},
		startMusic() {
			if (musicInterval !== null || typeof window === "undefined") return;
			const notes = [
				261.63,
				329.63,
				392,
				523.25,
				392,
				329.63
			];
			let idx = 0;
			musicInterval = window.setInterval(() => {
				playTone(notes[idx % notes.length], .45, "sine", .022);
				idx++;
			}, 900);
		},
		stopMusic() {
			if (musicInterval !== null && typeof window !== "undefined") {
				window.clearInterval(musicInterval);
				musicInterval = null;
			}
		}
	};
}
var GlossyCell = ({ color, sizeClass = "w-full h-full", isClearing, isNew, isHighlighted, radiusClass = "rounded-[4px] sm:rounded-[5px]" }) => {
	const theme = GLOSSY_BLOCK_THEMES[LEGACY_COLOR_MAP[color] || "blue"];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${sizeClass} ${radiusClass} border-[1.5px] sm:border-[2px] relative overflow-hidden transition-transform duration-150 ${theme.border} ${theme.shadow} ${isClearing ? "animate-game-line-burst brightness-150" : ""} ${isNew && !isClearing ? "animate-game-tile-pop" : ""} ${isHighlighted ? "ring-1 ring-[#fff9c4] brightness-110" : ""}`,
		style: { background: theme.face },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `absolute top-[1.5px] left-[2px] right-[2px] h-[34%] rounded-t-[3px] ${theme.innerBevel}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-[1.5px] right-[2px] left-[2px] h-[18%] rounded-b-[3px] bg-black/15" })]
	});
};
var BlockBlastGameModal = ({ isOpen, onClose, userUid, userEmail, userPoints = 0, reducedMotion = false, defaultUrdu = false, onVerifiedRewardedAd, onGameProgressEvent }) => {
	const [gameState, setGameState] = (0, import_react.useState)(() => loadBlockBlastState(userUid));
	const [adSettings, setAdSettings] = (0, import_react.useState)(() => getBlockBlastAdSettings());
	const [displayScore, setDisplayScore] = (0, import_react.useState)(gameState.score);
	const [selectedTrayIndex, setSelectedTrayIndex] = (0, import_react.useState)(0);
	const [cursorAnchor, setCursorAnchor] = (0, import_react.useState)(null);
	const [dragState, setDragState] = (0, import_react.useState)(null);
	const [clearingCells, setClearingCells] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [recentPlacedCells, setRecentPlacedCells] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [floatingCallout, setFloatingCallout] = (0, import_react.useState)(null);
	const [isGameOver, setIsGameOver] = (0, import_react.useState)(false);
	const [isPaused, setIsPaused] = (0, import_react.useState)(false);
	const [victoryMilestone, setVictoryMilestone] = (0, import_react.useState)(null);
	const [rescueMode, setRescueMode] = (0, import_react.useState)(false);
	const [rescueTarget, setRescueTarget] = (0, import_react.useState)({
		topRow: 2,
		leftCol: 2
	});
	const [adLoading, setAdLoading] = (0, import_react.useState)(false);
	const [toastMessage, setToastMessage] = (0, import_react.useState)(null);
	const [showHowToPlay, setShowHowToPlay] = (0, import_react.useState)(false);
	const [showOptionsMenu, setShowOptionsMenu] = (0, import_react.useState)(false);
	const [showRewardInfo, setShowRewardInfo] = (0, import_react.useState)(false);
	const [legalDoc, setLegalDoc] = (0, import_react.useState)(null);
	const [confirmResetProgress, setConfirmResetProgress] = (0, import_react.useState)(false);
	const boardRef = (0, import_react.useRef)(null);
	const audioRef = (0, import_react.useRef)(null);
	const lastCelebratedLevelRef = (0, import_react.useRef)(getLevelAndMilestone(gameState.score).level);
	const isUrdu = gameState.settings.language === "ur";
	const showToast = (0, import_react.useCallback)((text, tone = "info") => {
		setToastMessage({
			text,
			tone
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (!toastMessage) return;
		const t = window.setTimeout(() => setToastMessage(null), 3200);
		return () => window.clearTimeout(t);
	}, [toastMessage]);
	(0, import_react.useEffect)(() => {
		if (!floatingCallout) return;
		const t = window.setTimeout(() => setFloatingCallout(null), 1100);
		return () => window.clearTimeout(t);
	}, [floatingCallout]);
	(0, import_react.useEffect)(() => {
		if (reducedMotion || displayScore === gameState.score) {
			setDisplayScore(gameState.score);
			return;
		}
		const diff = gameState.score - displayScore;
		if (Math.abs(diff) <= 3) {
			setDisplayScore(gameState.score);
			return;
		}
		const step = Math.ceil(Math.abs(diff) / 6) * Math.sign(diff);
		const id = window.setTimeout(() => setDisplayScore((prev) => prev + step), 22);
		return () => window.clearTimeout(id);
	}, [
		gameState.score,
		displayScore,
		reducedMotion
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		const loaded = loadBlockBlastState(userUid);
		if (defaultUrdu && loaded.settings.language === "en" && loaded.gamesPlayed === 0 && loaded.score === 0) loaded.settings.language = "ur";
		setGameState(loaded);
		setDisplayScore(loaded.score);
		setAdSettings(getBlockBlastAdSettings());
		setIsGameOver(!hasAnyValidMove(loaded.board, loaded.tray));
		setRescueMode(false);
		setIsPaused(false);
		setVictoryMilestone(null);
		lastCelebratedLevelRef.current = getLevelAndMilestone(loaded.score).level;
		const firstIdx = loaded.tray.findIndex((b) => b !== null);
		setSelectedTrayIndex(firstIdx >= 0 ? firstIdx : null);
		if (firstIdx >= 0 && loaded.tray[firstIdx]) setCursorAnchor(findNextPlacementCursor(loaded.board, loaded.tray[firstIdx], null, 1));
		else setCursorAnchor(null);
		setDragState(null);
	}, [
		isOpen,
		userUid,
		defaultUrdu
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || rescueMode || isGameOver) return;
		const block = selectedTrayIndex !== null ? gameState.tray[selectedTrayIndex] : null;
		if (!block) {
			const nextIdx = gameState.tray.findIndex((b) => b !== null);
			if (nextIdx !== -1 && nextIdx !== selectedTrayIndex) {
				setSelectedTrayIndex(nextIdx);
				setCursorAnchor(findNextPlacementCursor(gameState.board, gameState.tray[nextIdx], null, 1));
			} else setCursorAnchor(null);
			return;
		}
		setCursorAnchor((prev) => {
			if (prev && canPlaceShape(gameState.board, block.cells, prev.row, prev.col)) return prev;
			return findNextPlacementCursor(gameState.board, block, null, 1);
		});
	}, [
		isOpen,
		selectedTrayIndex,
		gameState.board,
		gameState.tray,
		rescueMode,
		isGameOver
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		saveBlockBlastState(userUid, gameState);
	}, [
		gameState,
		isOpen,
		userUid
	]);
	(0, import_react.useEffect)(() => {
		if (!audioRef.current) audioRef.current = createAudioEngine();
		if (isOpen && !isPaused && gameState.settings.musicEnabled) audioRef.current.startMusic();
		else audioRef.current.stopMusic();
		return () => {
			audioRef.current?.stopMusic();
		};
	}, [
		isOpen,
		isPaused,
		gameState.settings.musicEnabled
	]);
	const triggerHaptic = (0, import_react.useCallback)((pattern) => {
		if (!gameState.settings.vibrationEnabled) return;
		try {
			if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(pattern);
		} catch {}
	}, [gameState.settings.vibrationEnabled]);
	const rescueRemaining = Math.max(0, adSettings.maxRescueAdsPerGame - gameState.rescueAdsUsedThisGame);
	const commitPlacement = (0, import_react.useCallback)((trayIndex, anchorRow, anchorCol) => {
		if (isPaused || isGameOver || rescueMode) return false;
		const block = gameState.tray[trayIndex];
		if (!block) return false;
		const result = placeShapeOnBoard(gameState.board, block, anchorRow, anchorCol, gameState.comboStreak);
		if (!result.valid) {
			if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
			triggerHaptic(35);
			return false;
		}
		const placedSet = new Set(result.placedCells.map(([r, c]) => `${r},${c}`));
		setRecentPlacedCells(placedSet);
		window.setTimeout(() => setRecentPlacedCells(/* @__PURE__ */ new Set()), 220);
		if (result.totalLinesCleared > 0) {
			const clearSet = /* @__PURE__ */ new Set();
			for (const r of result.clearedRows) for (let c = 0; c < 8; c++) clearSet.add(`${r},${c}`);
			for (const c of result.clearedCols) for (let r = 0; r < 8; r++) clearSet.add(`${r},${c}`);
			setClearingCells(clearSet);
			window.setTimeout(() => setClearingCells(/* @__PURE__ */ new Set()), 300);
			if (gameState.settings.soundEnabled) audioRef.current?.playClear(result.totalLinesCleared, result.nextCombo);
			triggerHaptic([
				20,
				30,
				30
			]);
			setFloatingCallout({
				text: `+${result.pointsEarned}`,
				sub: result.nextCombo >= 2 ? `COMBO x${result.nextCombo}!` : result.totalLinesCleared >= 2 ? `${result.totalLinesCleared}x BLAST!` : "LINE CLEAR!",
				id: Date.now()
			});
		} else {
			if (gameState.settings.soundEnabled) audioRef.current?.playPlace();
			triggerHaptic(15);
		}
		const nextScore = gameState.score + result.pointsEarned;
		const nextBest = Math.max(gameState.bestScore, nextScore);
		const nextTotalLines = gameState.totalLinesCleared + result.totalLinesCleared;
		const currentMilestone = Math.floor(nextScore / 1e3);
		if (currentMilestone >= 1 && currentMilestone > lastCelebratedLevelRef.current) {
			lastCelebratedLevelRef.current = currentMilestone;
			setVictoryMilestone(currentMilestone * 1e3);
		}
		const nextTray = gameState.tray.map((item, idx) => idx === trayIndex ? null : item);
		const finalTray = nextTray.every((item) => item === null) ? generateBlockTray(result.nextBoard, true) : nextTray;
		const nextRefreshes = result.totalLinesCleared > 0 ? Math.min(3, gameState.refreshesRemaining + 1) : gameState.refreshesRemaining;
		const nextAchievements = gameState.achievements.map((ach) => {
			let progress = ach.progress;
			if (ach.id === "first_blast") progress = Math.max(progress, nextTotalLines);
			if (ach.id === "combo_master") progress = Math.max(progress, result.nextCombo);
			if (ach.id === "score_1000" || ach.id === "score_3000") progress = Math.max(progress, nextScore);
			if (ach.id === "lines_25") progress = Math.max(progress, nextTotalLines);
			return {
				...ach,
				progress,
				unlocked: ach.unlocked || progress >= ach.target
			};
		});
		const nextChallenges = gameState.dailyChallenges.map((ch) => {
			let progress = ch.progress;
			if (ch.id === "daily_place_15") progress += 1;
			if (ch.id === "daily_clear_5") progress += result.totalLinesCleared;
			if (ch.id === "daily_score_800") progress = Math.max(progress, nextScore);
			return {
				...ch,
				progress
			};
		});
		const noMovesLeft = !hasAnyValidMove(result.nextBoard, finalTray);
		setGameState((prev) => ({
			...prev,
			board: result.nextBoard,
			tray: finalTray,
			score: nextScore,
			bestScore: nextBest,
			comboStreak: result.nextCombo,
			totalLinesCleared: nextTotalLines,
			refreshesRemaining: nextRefreshes,
			achievements: nextAchievements,
			dailyChallenges: nextChallenges
		}));
		onGameProgressEvent?.({
			gameId: "block_blast",
			type: "move",
			linesCleared: result.totalLinesCleared,
			score: nextScore
		});
		const nextActiveIdx = finalTray.findIndex((b) => b !== null);
		setSelectedTrayIndex(nextActiveIdx >= 0 ? nextActiveIdx : null);
		if (nextActiveIdx >= 0 && finalTray[nextActiveIdx]) setCursorAnchor(findNextPlacementCursor(result.nextBoard, finalTray[nextActiveIdx], null, 1));
		else setCursorAnchor(null);
		if (noMovesLeft) {
			if (gameState.settings.soundEnabled) audioRef.current?.playGameOver();
			triggerHaptic([
				40,
				40,
				60
			]);
			setIsGameOver(true);
		}
		return true;
	}, [
		gameState,
		isPaused,
		isGameOver,
		rescueMode,
		onGameProgressEvent,
		triggerHaptic
	]);
	const computeSnappedAnchor = (0, import_react.useCallback)((clientX, clientY, block) => {
		const el = boardRef.current;
		if (!el) return {
			row: null,
			col: null,
			valid: false
		};
		const rect = el.getBoundingClientRect();
		const liftedY = clientY - 48;
		const cellW = rect.width / 8;
		const cellH = rect.height / 8;
		const relX = clientX - rect.left;
		const relY = liftedY - rect.top;
		if (relX < -cellW || relX > rect.width + cellW || relY < -cellH || relY > rect.height + cellH) return {
			row: null,
			col: null,
			valid: false
		};
		const centerCol = Math.floor(relX / cellW);
		const anchorRow = Math.floor(relY / cellH) - Math.floor(block.rows / 2);
		const anchorCol = centerCol - Math.floor(block.cols / 2);
		return {
			row: anchorRow,
			col: anchorCol,
			valid: canPlaceShape(gameState.board, block.cells, anchorRow, anchorCol)
		};
	}, [gameState.board]);
	const handleTrayPointerDown = (e, trayIndex) => {
		if (isGameOver || rescueMode || isPaused) return;
		const block = gameState.tray[trayIndex];
		if (!block) return;
		e.preventDefault();
		e.currentTarget.setPointerCapture?.(e.pointerId);
		const snapped = computeSnappedAnchor(e.clientX, e.clientY, block);
		setSelectedTrayIndex(trayIndex);
		setCursorAnchor(findNextPlacementCursor(gameState.board, block, null, 1));
		setDragState({
			trayIndex,
			block,
			pointerX: e.clientX,
			pointerY: e.clientY,
			anchorRow: snapped.row,
			anchorCol: snapped.col,
			isValid: snapped.valid
		});
	};
	(0, import_react.useEffect)(() => {
		if (!dragState) return;
		const handleMove = (e) => {
			const snapped = computeSnappedAnchor(e.clientX, e.clientY, dragState.block);
			setDragState((prev) => prev ? {
				...prev,
				pointerX: e.clientX,
				pointerY: e.clientY,
				anchorRow: snapped.row,
				anchorCol: snapped.col,
				isValid: snapped.valid
			} : null);
		};
		const handleUp = () => {
			if (dragState.anchorRow !== null && dragState.anchorCol !== null && dragState.isValid) commitPlacement(dragState.trayIndex, dragState.anchorRow, dragState.anchorCol);
			setDragState(null);
		};
		window.addEventListener("pointermove", handleMove, { passive: true });
		window.addEventListener("pointerup", handleUp);
		window.addEventListener("pointercancel", handleUp);
		return () => {
			window.removeEventListener("pointermove", handleMove);
			window.removeEventListener("pointerup", handleUp);
			window.removeEventListener("pointercancel", handleUp);
		};
	}, [
		dragState,
		computeSnappedAnchor,
		commitPlacement
	]);
	const handleBoardCellTap = (row, col) => {
		if (isPaused) return;
		if (rescueMode) {
			const topRow = Math.max(0, Math.min(5, row - 1));
			const leftCol = Math.max(0, Math.min(5, col - 1));
			const validation = validateRescueArea(gameState.board, topRow, leftCol);
			if (!validation.valid) {
				showToast(validation.reason || "Select an area containing blocks to clear space.", "warn");
				if (validation.suggestedArea) setRescueTarget({
					topRow: validation.suggestedArea.topRow,
					leftCol: validation.suggestedArea.leftCol
				});
				return;
			}
			setRescueTarget({
				topRow,
				leftCol
			});
			return;
		}
		if (isGameOver || selectedTrayIndex === null) return;
		const block = gameState.tray[selectedTrayIndex];
		if (!block) return;
		const centeredRow = row - Math.floor(block.rows / 2);
		const centeredCol = col - Math.floor(block.cols / 2);
		if (canPlaceShape(gameState.board, block.cells, centeredRow, centeredCol)) commitPlacement(selectedTrayIndex, centeredRow, centeredCol);
		else if (canPlaceShape(gameState.board, block.cells, row, col)) commitPlacement(selectedTrayIndex, row, col);
		else {
			if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
			triggerHaptic(30);
		}
	};
	const handleStepCursor = (0, import_react.useCallback)((direction) => {
		if (isPaused || isGameOver || rescueMode) return;
		let idx = selectedTrayIndex;
		if (idx === null || !gameState.tray[idx]) {
			idx = gameState.tray.findIndex((b) => b !== null);
			if (idx === -1) return;
			setSelectedTrayIndex(idx);
		}
		const block = gameState.tray[idx];
		if (!block) return;
		const nextCursor = findNextPlacementCursor(gameState.board, block, cursorAnchor, direction);
		if (nextCursor) {
			setCursorAnchor(nextCursor);
			if (gameState.settings.soundEnabled) audioRef.current?.playStep();
			triggerHaptic(8);
		} else {
			const altIdx = gameState.tray.findIndex((b, i) => i !== idx && b !== null && findNextPlacementCursor(gameState.board, b, null, 1) !== null);
			if (altIdx !== -1 && gameState.tray[altIdx]) {
				setSelectedTrayIndex(altIdx);
				setCursorAnchor(findNextPlacementCursor(gameState.board, gameState.tray[altIdx], null, 1));
				if (gameState.settings.soundEnabled) audioRef.current?.playStep();
			} else if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
		}
	}, [
		isPaused,
		isGameOver,
		rescueMode,
		selectedTrayIndex,
		gameState.tray,
		gameState.board,
		gameState.settings.soundEnabled,
		cursorAnchor,
		triggerHaptic
	]);
	const handleDropSelected = (0, import_react.useCallback)(() => {
		if (isPaused || isGameOver || rescueMode) return;
		let idx = selectedTrayIndex;
		if (idx === null || !gameState.tray[idx]) {
			idx = gameState.tray.findIndex((b) => b !== null);
			if (idx === -1) return;
		}
		const block = gameState.tray[idx];
		if (!block) return;
		const target = cursorAnchor && canPlaceShape(gameState.board, block.cells, cursorAnchor.row, cursorAnchor.col) ? cursorAnchor : findNextPlacementCursor(gameState.board, block, null, 1);
		if (target) commitPlacement(idx, target.row, target.col);
		else {
			showToast("Select another block or use Refresh to get a playable piece.", "warn");
			if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
		}
	}, [
		isPaused,
		isGameOver,
		rescueMode,
		selectedTrayIndex,
		gameState.tray,
		gameState.board,
		gameState.settings.soundEnabled,
		cursorAnchor,
		commitPlacement,
		showToast
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		const onKeyDown = (e) => {
			if (showHowToPlay || showOptionsMenu || showRewardInfo) {
				if (e.key === "Escape") {
					setShowHowToPlay(false);
					setShowOptionsMenu(false);
					setShowRewardInfo(false);
				}
				return;
			}
			if (e.key === "Escape" || e.key.toLowerCase() === "p") setIsPaused((prev) => !prev);
			else if (e.key === "ArrowLeft") {
				e.preventDefault();
				handleStepCursor(-1);
			} else if (e.key === "ArrowRight") {
				e.preventDefault();
				handleStepCursor(1);
			} else if (e.key === "ArrowDown" || e.key === " " || e.key === "Enter") {
				e.preventDefault();
				handleDropSelected();
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		isOpen,
		showHowToPlay,
		showOptionsMenu,
		showRewardInfo,
		handleStepCursor,
		handleDropSelected
	]);
	const handleRefreshTray = () => {
		if (isPaused || isGameOver || rescueMode) return;
		if (gameState.refreshesRemaining <= 0) {
			showToast("No refreshes left! Clear lines to recharge or watch an optional ad in Menu.", "warn");
			if (gameState.settings.soundEnabled) audioRef.current?.playInvalid();
			return;
		}
		const freshTray = generateBlockTray(gameState.board, true);
		setGameState((prev) => ({
			...prev,
			tray: freshTray,
			refreshesRemaining: Math.max(0, prev.refreshesRemaining - 1)
		}));
		setSelectedTrayIndex(0);
		setCursorAnchor(findNextPlacementCursor(gameState.board, freshTray[0], null, 1));
		if (gameState.settings.soundEnabled) audioRef.current?.playPlace();
		triggerHaptic(18);
		showToast(`Next Blocks refreshed! (${Math.max(0, gameState.refreshesRemaining - 1)} remaining — clears recharge +1)`, "info");
	};
	const handleWatchAdForExtraSpace = async () => {
		if (adLoading) return;
		if (rescueRemaining <= 0) {
			showToast("Maximum rescue ads used for this run. Start a new game to play again.", "warn");
			return;
		}
		setAdLoading(true);
		const outcome = await showRealRewardedAd({
			placement: "extra_space_rescue",
			adNonce: `rescue_${Date.now()}_${gameState.score}_${gameState.rescueAdsUsedThisGame}`,
			uid: userUid,
			onBeforeShow: () => {
				savePreAdGameBackup(userUid, gameState);
			}
		});
		setAdLoading(false);
		if (outcome.status === "reward_earned") {
			if (outcome.sdkVerified && outcome.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
				txId: outcome.txId,
				format: "rewarded",
				placement: "block_blast_extra_space_rescue",
				sdkVerified: true,
				adStatus: "reward_earned"
			});
			const bestArea = suggestBestRescueArea(gameState.board) || {
				topRow: 2,
				leftCol: 2,
				occupiedCount: 1
			};
			setRescueTarget({
				topRow: bestArea.topRow,
				leftCol: bestArea.leftCol
			});
			setIsGameOver(false);
			setRescueMode(true);
			if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
			showToast("3×3 Rescue unlocked! Tap any area with blocks and press Clear 3×3.", "success");
			return;
		}
		const backup = restorePreAdGameBackup(userUid);
		if (backup) setGameState(backup);
		showToast(outcome.message, "warn");
	};
	const handleConfirmRescueClear = () => {
		const validation = validateRescueArea(gameState.board, rescueTarget.topRow, rescueTarget.leftCol);
		if (!validation.valid) {
			showToast(validation.reason || "Choose a 3×3 area that contains blocks.", "warn");
			if (validation.suggestedArea) setRescueTarget({
				topRow: validation.suggestedArea.topRow,
				leftCol: validation.suggestedArea.leftCol
			});
			return;
		}
		const { nextBoard, clearedCells, newTray } = applyRescueAreaClear(gameState.board, rescueTarget.topRow, rescueTarget.leftCol);
		const flashSet = new Set(clearedCells.map(([r, c]) => `${r},${c}`));
		setClearingCells(flashSet);
		window.setTimeout(() => setClearingCells(/* @__PURE__ */ new Set()), 320);
		if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
		triggerHaptic([
			25,
			35,
			25
		]);
		setGameState((prev) => ({
			...prev,
			board: nextBoard,
			tray: newTray,
			rescueAdsUsedThisGame: prev.rescueAdsUsedThisGame + 1,
			rewardHistory: [{
				id: `rescue_${Date.now()}`,
				title: `3×3 Extra Space Rescue (${clearedCells.length} blocks cleared)`,
				amount: clearedCells.length,
				kind: "rescue",
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			}, ...prev.rewardHistory].slice(0, 100)
		}));
		setRescueMode(false);
		setIsGameOver(false);
		setSelectedTrayIndex(0);
		setCursorAnchor(findNextPlacementCursor(nextBoard, newTray[0], null, 1));
		setFloatingCallout({
			text: "3×3 CLEARED!",
			sub: "SCORE PRESERVED",
			id: Date.now()
		});
	};
	const handleWatchAdForRefreshCharge = async () => {
		if (adLoading) return;
		setAdLoading(true);
		const outcome = await showRealRewardedAd({
			placement: "bonus_coins",
			adNonce: `bonus_coins_${Date.now()}`,
			uid: userUid,
			onBeforeShow: () => savePreAdGameBackup(userUid, gameState)
		});
		setAdLoading(false);
		if (outcome.status === "reward_earned") {
			if (outcome.sdkVerified && outcome.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
				txId: outcome.txId,
				format: "rewarded",
				placement: "block_blast_bonus_coins",
				sdkVerified: true,
				adStatus: "reward_earned"
			});
			setGameState((prev) => ({
				...prev,
				refreshesRemaining: 3,
				boosters: prev.boosters + 1,
				rewardHistory: [{
					id: `ad_refresh_${Date.now()}`,
					title: "In-Game Tray Refresh Pack Recharged",
					amount: 3,
					kind: "booster",
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				}, ...prev.rewardHistory].slice(0, 100)
			}));
			if (gameState.settings.soundEnabled) audioRef.current?.playRescue();
			showToast("Tray Refreshes restored to 3/3 (in-game perk)!", "success");
		} else showToast(outcome.message, "warn");
	};
	const handleRestartGame = async (triggerInterstitial = true) => {
		const nextGamesPlayed = gameState.gamesPlayed + 1;
		if (triggerInterstitial) await maybeShowGameInterstitial(nextGamesPlayed, userEmail);
		const emptyBoard = createEmptyBoard();
		const freshTray = generateBlockTray(emptyBoard, true);
		lastCelebratedLevelRef.current = 1;
		setGameState((prev) => ({
			...prev,
			board: emptyBoard,
			tray: freshTray,
			score: 0,
			bestScore: Math.max(prev.bestScore, prev.score),
			comboStreak: 0,
			rescueAdsUsedThisGame: 0,
			refreshesRemaining: 3,
			gamesPlayed: nextGamesPlayed
		}));
		setDisplayScore(0);
		setIsGameOver(false);
		setIsPaused(false);
		setRescueMode(false);
		setVictoryMilestone(null);
		setSelectedTrayIndex(0);
		setCursorAnchor(findNextPlacementCursor(emptyBoard, freshTray[0], null, 1));
		setShowOptionsMenu(false);
	};
	const handleResetAllProgress = () => {
		const fresh = clearBlockBlastProgress(userUid);
		setGameState(fresh);
		setDisplayScore(0);
		setIsGameOver(false);
		setRescueMode(false);
		setVictoryMilestone(null);
		setConfirmResetProgress(false);
		setShowOptionsMenu(false);
		setSelectedTrayIndex(0);
		setCursorAnchor(findNextPlacementCursor(fresh.board, fresh.tray[0], null, 1));
		showToast("Block Blast progress has been reset.", "info");
	};
	const previewHighlight = (0, import_react.useMemo)(() => {
		const cells = /* @__PURE__ */ new Set();
		let valid = true;
		let color = "yellow";
		if (dragState && dragState.anchorRow !== null && dragState.anchorCol !== null) {
			valid = dragState.isValid;
			color = dragState.block.color;
			for (const [dr, dc] of dragState.block.cells) {
				const r = dragState.anchorRow + dr;
				const c = dragState.anchorCol + dc;
				if (r >= 0 && r < 8 && c >= 0 && c < 8) cells.add(`${r},${c}`);
			}
			return {
				cells,
				valid,
				color,
				isDrag: true
			};
		}
		if (!rescueMode && !isGameOver && !isPaused && selectedTrayIndex !== null && cursorAnchor) {
			const block = gameState.tray[selectedTrayIndex];
			if (block && canPlaceShape(gameState.board, block.cells, cursorAnchor.row, cursorAnchor.col)) {
				for (const [dr, dc] of block.cells) cells.add(`${cursorAnchor.row + dr},${cursorAnchor.col + dc}`);
				return {
					cells,
					valid: true,
					color: block.color,
					isDrag: false
				};
			}
		}
		return {
			cells,
			valid,
			color,
			isDrag: false
		};
	}, [
		dragState,
		rescueMode,
		isGameOver,
		isPaused,
		selectedTrayIndex,
		cursorAnchor,
		gameState.tray,
		gameState.board
	]);
	if (!isOpen) return null;
	const nativeBridgeReady = isNativeAdMobBridgeAvailable();
	const usingTestIds = adMobManager.isUsingTestAdUnits();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 flex flex-col text-white overflow-hidden select-none",
		style: {
			background: "linear-gradient(180deg, #11014d 0%, #1c0575 48%, #100245 100%)",
			touchAction: "manipulation"
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-0 overflow-hidden",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -top-24 -left-16 w-[75%] h-[130%] opacity-35",
						style: { background: "linear-gradient(125deg, rgba(168,85,247,0.38) 0%, rgba(124,58,237,0.08) 45%, transparent 72%)" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute top-1/4 -right-20 w-[65%] h-[90%] opacity-30",
						style: { background: "radial-gradient(circle, rgba(139,92,246,0.45) 0%, transparent 70%)" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute top-[36%] -left-10 w-56 h-56 opacity-60",
						style: { background: "radial-gradient(circle, rgba(192,132,252,0.55) 0%, rgba(126,34,206,0.18) 50%, transparent 75%)" }
					}),
					!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-[11%] right-[16%] w-2 h-2 rounded-full bg-white/80 shadow-[0_0_8px_#fff] animate-pulse" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute top-[37%] left-[4%] w-2.5 h-2.5 text-white/90 animate-pulse",
							style: { animationDelay: "0.5s" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 16 16",
								className: "w-full h-full fill-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" })
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute bottom-[16%] right-[4%] w-2 h-2 text-fuchsia-200 animate-pulse",
							style: { animationDelay: "1.1s" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 16 16",
								className: "w-full h-full fill-current",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" })
							})
						})
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 w-full max-w-[460px] h-full mx-auto px-2.5 sm:px-3.5 pt-2.5 pb-3 flex flex-col justify-between gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex items-center justify-between gap-2 shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								"aria-label": "Back to Games Hub",
								className: "w-10 h-10 rounded-full bg-[#18055a]/90 hover:bg-[#240a7d] active:scale-90 border-[1.5px] border-[#9d6eff] shadow-[0_0_16px_rgba(157,110,255,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)] flex items-center justify-center transition",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-5 h-5 text-white stroke-[3]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: "/assets/block-blast/header-crown.png",
									alt: "",
									className: "w-8 h-8 object-contain drop-shadow-[0_2px_8px_rgba(251,191,36,0.55)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[22px] sm:text-[24px] font-black tracking-tight leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white",
										children: "Joy"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "italic text-[#f038cc] drop-shadow-[0_0_10px_rgba(240,56,204,0.65)]",
										children: "Earn"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: "/assets/block-blast/header-coin.png",
									alt: "",
									className: "relative z-10 -mr-3 w-8 h-8 object-contain drop-shadow-[0_2px_6px_rgba(251,191,36,0.55)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center bg-[#0f0340]/95 border border-[#7c3aed]/75 rounded-full pl-4 pr-0.5 py-0.5 shadow-[0_0_14px_rgba(124,58,237,0.45)]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[12px] sm:text-[13px] font-black tabular-nums text-white px-2",
										children: userPoints.toLocaleString()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowOptionsMenu(true),
										"aria-label": "Game Menu, Audio & Pause",
										className: "w-7 h-7 rounded-full bg-gradient-to-b from-[#b537ff] via-[#7e22ce] to-[#5b21b6] border border-[#f0c7ff]/80 shadow-[0_0_10px_rgba(168,85,247,0.7)] flex items-center justify-center active:scale-90 transition",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-white stroke-[3]" })
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-[20px] px-3 py-2.5 shrink-0 border-[1.5px] border-[#8b5cf6]/85 shadow-[0_0_24px_rgba(139,92,246,0.38),inset_0_1px_2px_rgba(255,255,255,0.28)]",
						style: { background: "linear-gradient(180deg, rgba(28,8,104,0.96) 0%, rgba(16,3,70,0.96) 100%)" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: "/assets/block-blast/gamepad-icon.png",
									alt: "",
									className: "w-11 h-7 sm:w-12 sm:h-8 object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(168,85,247,0.5)]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "text-[20px] sm:text-[23px] font-black text-white leading-none tracking-tight",
										children: "Block Blast"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] sm:text-[12px] font-medium text-[#ddd6fe] truncate mt-0.5",
										children: isUrdu ? "لائنیں صاف کرنے کے لیے بلاکس رکھیں!" : "Drag & drop blocks to clear lines!"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowHowToPlay(true),
								className: "shrink-0 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-[#f0c7ff]/85 text-white font-extrabold text-[11.5px] sm:text-[12.5px] shadow-[0_0_16px_rgba(168,85,247,0.6),inset_0_1px_2px_rgba(255,255,255,0.5)] active:scale-95 transition whitespace-nowrap",
								style: { background: "linear-gradient(180deg, #b537ff 0%, #7403f8 58%, #5600c2 100%)" },
								children: "How to Play ?"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2.5 rounded-[14px] bg-[#0a0236]/85 border border-[#6d4aff]/45 px-2 py-1.5 grid grid-cols-3 divide-x divide-[#6d4aff]/35",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-center gap-1.5 px-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/assets/block-blast/trophy-icon.png",
										alt: "",
										className: "w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 leading-tight",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[9.5px] sm:text-[10.5px] text-[#c4b5fd] font-medium truncate",
											children: isUrdu ? "بہترین اسکور" : "Best Score"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[14px] sm:text-[16px] font-black tabular-nums text-white",
											children: gameState.bestScore.toLocaleString()
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-center gap-1.5 px-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/assets/block-blast/star-icon.png",
										alt: "",
										className: "w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 leading-tight",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[9.5px] sm:text-[10.5px] text-[#c4b5fd] font-medium truncate",
											children: isUrdu ? "موجودہ اسکور" : "Current Score"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[14px] sm:text-[16px] font-black tabular-nums text-white",
											children: displayScore.toLocaleString()
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowRewardInfo(true),
									className: "flex items-center justify-center gap-1.5 px-1 min-w-0 text-left hover:brightness-110 active:scale-95 transition",
									"aria-label": "View Block Blast Quest Milestones",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/assets/block-blast/gift-icon.png",
										alt: "",
										className: "w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 leading-tight",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[9.5px] sm:text-[10.5px] text-[#c4b5fd] font-medium truncate",
											children: "Reward"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[14px] sm:text-[16px] font-black tabular-nums text-[#fbbf24]",
											children: "+100 JP"
										})]
									})]
								})
							]
						})]
					}),
					rescueMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f59e0b] text-slate-950 px-3 py-2 shadow-lg flex items-center justify-between gap-2 border-2 border-white shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-4 h-4 shrink-0 text-purple-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 leading-tight",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-black uppercase tracking-wide",
									children: "Select 3×3 Rescue Area"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold text-slate-900 truncate",
									children: "Tap any area with blocks to clear space"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleConfirmRescueClear,
							className: "shrink-0 bg-[#4c0594] hover:bg-[#380270] text-white text-[11px] font-black px-3 py-1.5 rounded-xl shadow active:scale-95 transition",
							children: "Clear 3×3"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
						className: "flex-1 min-h-0 flex items-center justify-between gap-1.5 sm:gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-[22.5%] min-w-[74px] max-w-[104px] h-full max-h-[340px] flex flex-col items-center justify-between py-1 relative shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center w-full mt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/assets/block-blast/block-blast-badge.png",
										alt: "Block Blast",
										className: `w-full max-w-[96px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] ${!reducedMotion ? "animate-arcade-art-float" : ""}`
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1 text-center leading-[1.15]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[9px] sm:text-[10px] font-bold text-[#ede9fe] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]",
											children: "Play • Clear • Earn"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10.5px] sm:text-[12px] font-black text-[#fde047] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]",
											children: "JoyPoints!"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full flex items-end justify-center overflow-visible",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/assets/block-blast/cat-mascot.png",
										alt: "JoyEarn Cat Mascot",
										className: `w-[108%] max-w-[108px] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] ${!reducedMotion ? "animate-vlogs-float" : ""}`
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 min-w-0 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative w-full max-w-[min(54vw,300px)] sm:max-w-[265px] aspect-square",
									children: [floatingCallout && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pointer-events-none absolute inset-x-0 top-1/3 z-30 flex flex-col items-center animate-float-up-points",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-2xl sm:text-3xl font-black text-[#fde047] drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)]",
											children: floatingCallout.text
										}), floatingCallout.sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black tracking-widest uppercase bg-[#c010fc] text-white border border-[#f5d0fe] px-2.5 py-0.5 rounded-full shadow-md mt-0.5",
											children: floatingCallout.sub
										})]
									}, floatingCallout.id), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full h-full rounded-[16px] p-[2.5px] shadow-[0_0_24px_rgba(168,85,247,0.65),0_12px_28px_rgba(4,1,24,0.85)]",
										style: { background: "linear-gradient(180deg, #e9d5ff 0%, #a855f7 45%, #7e22ce 100%)" },
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											ref: boardRef,
											className: "w-full h-full rounded-[13.5px] p-[4px] sm:p-[5px] bg-[#141259] grid grid-cols-8 grid-rows-8 gap-[2.5px] sm:gap-[3px] shadow-[inset_0_2px_10px_rgba(0,0,0,0.7)]",
											style: { touchAction: "none" },
											children: gameState.board.map((rowArr, r) => rowArr.map((cellColor, c) => {
												const key = `${r},${c}`;
												const isPreview = previewHighlight.cells.has(key);
												const isClearing = clearingCells.has(key);
												const isNew = recentPlacedCells.has(key);
												const inRescueBox = rescueMode && r >= rescueTarget.topRow && r < rescueTarget.topRow + 3 && c >= rescueTarget.leftCol && c < rescueTarget.leftCol + 3;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => handleBoardCellTap(r, c),
													"aria-label": `Grid cell ${r + 1}, ${c + 1}`,
													className: `relative rounded-[4px] sm:rounded-[5px] transition-colors duration-100 ${inRescueBox ? "ring-2 ring-[#fde047] bg-[#fde047]/25 z-10" : "bg-[#0d0f4c] border border-[#1c206b]/70 shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]"}`,
													children: [cellColor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlossyCell, {
														color: cellColor,
														isClearing,
														isNew
													}), !cellColor && isPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: `w-full h-full rounded-[4px] sm:rounded-[5px] relative ${previewHighlight.valid ? "shadow-[0_0_12px_rgba(254,215,0,0.9),0_0_20px_rgba(245,158,11,0.55)] z-10" : "bg-rose-500/45 border-2 border-rose-300 z-10"}`,
														children: previewHighlight.valid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlossyCell, {
															color: previewHighlight.isDrag ? previewHighlight.color : "yellow",
															isHighlighted: true
														}) : null
													})]
												}, key);
											}))
										})
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-[21.5%] min-w-[72px] max-w-[100px] h-full max-h-[340px] flex flex-col justify-between gap-2 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-h-0 rounded-[16px] p-1.5 sm:p-2 border-[1.5px] border-[#9d6eff]/85 shadow-[0_0_20px_rgba(139,92,246,0.45),inset_0_1px_1px_rgba(255,255,255,0.28)] flex flex-col gap-1.5",
									style: {
										background: "linear-gradient(180deg, rgba(31,10,115,0.96) 0%, rgba(16,4,72,0.96) 100%)",
										touchAction: "none"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] sm:text-[11.5px] font-extrabold text-white text-center leading-tight pt-0.5",
										children: "Next Blocks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex-1 min-h-0 flex flex-col gap-1.5",
										children: gameState.tray.map((block, idx) => {
											const isSelected = selectedTrayIndex === idx;
											const isDraggingThis = dragState?.trayIndex === idx;
											const cellPx = block && Math.max(block.rows, block.cols) >= 4 ? 10 : 12;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												onPointerDown: (e) => block && handleTrayPointerDown(e, idx),
												onClick: () => {
													if (block && !isGameOver && !rescueMode && !isPaused) {
														setSelectedTrayIndex(idx);
														setCursorAnchor(findNextPlacementCursor(gameState.board, block, null, 1));
														if (gameState.settings.soundEnabled) audioRef.current?.playStep();
													}
												},
												className: `flex-1 min-h-[48px] rounded-[11px] flex items-center justify-center p-1 transition-all cursor-grab active:cursor-grabbing ${!block ? "bg-[#090333]/40 border border-[#4c33ad]/30 opacity-30" : isSelected ? "bg-[#120752] border-[1.5px] border-[#fde047] shadow-[0_0_12px_rgba(253,224,71,0.45)] scale-[1.02]" : "bg-[#0a0438]/95 border border-[#5b3ec9]/70 hover:border-[#a78bfa]"} ${isDraggingThis ? "opacity-25 scale-95" : ""}`,
												children: block && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "grid gap-[2px]",
													style: {
														gridTemplateRows: `repeat(${block.rows}, ${cellPx}px)`,
														gridTemplateColumns: `repeat(${block.cols}, ${cellPx}px)`
													},
													children: Array.from({ length: block.rows }).map((_, r) => Array.from({ length: block.cols }).map((__, c) => {
														const filled = block.cells.some(([cr, cc]) => cr === r && cc === c);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															style: {
																width: cellPx,
																height: cellPx
															},
															children: filled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlossyCell, {
																color: block.color,
																radiusClass: "rounded-[2.5px]"
															})
														}, `${r}_${c}`);
													}))
												})
											}, block ? block.instanceId : `empty_${idx}`);
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleRefreshTray,
									disabled: isPaused || isGameOver || rescueMode,
									className: "shrink-0 w-full py-2 px-1.5 rounded-full border-[1.5px] border-[#f5d0fe]/85 shadow-[0_0_18px_rgba(192,72,255,0.6),inset_0_1px_2px_rgba(255,255,255,0.55)] flex items-center justify-center gap-1 text-white font-extrabold text-[11px] sm:text-[12px] active:scale-95 transition disabled:opacity-50",
									style: { background: "linear-gradient(180deg, #c84bff 0%, #8b1cf6 55%, #6200c7 100%)" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5 text-white stroke-[2.75] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
						className: "shrink-0 flex items-center justify-center gap-3 px-2 pt-0.5 pb-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleStepCursor(-1),
								"aria-label": "Move block placement left",
								className: "h-10 sm:h-11 flex-1 max-w-[116px] rounded-full border-[1.5px] border-[#fff7c2] shadow-[0_4px_14px_rgba(245,158,11,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.85)] flex items-center justify-center active:scale-95 transition",
								style: { background: "linear-gradient(180deg, #ffe55c 0%, #ffb703 55%, #f48c06 100%)" },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-6 h-6 text-white stroke-[3.5] drop-shadow-[0_1px_2px_rgba(146,64,14,0.7)]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleDropSelected,
								"aria-label": "Drop selected block onto highlighted board cells",
								className: "h-11 sm:h-12 flex-[1.55] max-w-[186px] rounded-full border-[1.5px] border-[#f3d1ff] shadow-[0_0_22px_rgba(147,51,234,0.72),inset_0_1.5px_2px_rgba(255,255,255,0.65)] flex items-center justify-center gap-2 text-white font-black text-[15px] sm:text-[17px] active:scale-95 transition",
								style: { background: "linear-gradient(180deg, #ba3bff 0%, #7403f8 55%, #5500be 100%)" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
									viewBox: "0 0 24 24",
									className: "w-5 h-5 fill-white shrink-0",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 20a1.4 1.4 0 0 1-1-.42l-5.6-5.6a1.4 1.4 0 0 1 1-2.38h2.6V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v6.6h2.6a1.4 1.4 0 0 1 1 2.38l-5.6 5.6a1.4 1.4 0 0 1-1 .42Z" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Drop" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleStepCursor(1),
								"aria-label": "Move block placement right",
								className: "h-10 sm:h-11 flex-1 max-w-[116px] rounded-full border-[1.5px] border-[#fff7c2] shadow-[0_4px_14px_rgba(245,158,11,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.85)] flex items-center justify-center active:scale-95 transition",
								style: { background: "linear-gradient(180deg, #ffe55c 0%, #ffb703 55%, #f48c06 100%)" },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-6 h-6 text-white stroke-[3.5] drop-shadow-[0_1px_2px_rgba(146,64,14,0.7)]" })
							})
						]
					})
				]
			}),
			dragState && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none fixed z-50",
				style: {
					left: dragState.pointerX,
					top: dragState.pointerY - 48,
					transform: "translate(-50%, -50%)"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-[3px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]",
					style: {
						gridTemplateRows: `repeat(${dragState.block.rows}, 28px)`,
						gridTemplateColumns: `repeat(${dragState.block.cols}, 28px)`
					},
					children: Array.from({ length: dragState.block.rows }).map((_, r) => Array.from({ length: dragState.block.cols }).map((__, c) => {
						const filled = dragState.block.cells.some(([cr, cc]) => cr === r && cc === c);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-[28px] h-[28px]",
							children: filled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlossyCell, { color: dragState.block.color })
						}, `${r}_${c}`);
					}))
				})
			}),
			toastMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed top-14 inset-x-0 z-[70] flex justify-center px-4 pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `max-w-sm rounded-2xl px-4 py-2 text-xs font-bold shadow-2xl border backdrop-blur-md flex items-center gap-2 ${toastMessage.tone === "success" ? "bg-emerald-600/95 border-emerald-300 text-white" : toastMessage.tone === "warn" ? "bg-amber-500/95 border-amber-200 text-slate-950" : "bg-[#19085c]/95 border-[#a78bfa]/70 text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toastMessage.text })]
				})
			}),
			showHowToPlay && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-[24px] bg-gradient-to-b from-[#1e0a6e] to-[#0d033b] border-2 border-[#a855f7] p-5 shadow-2xl space-y-3.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-black text-white",
								children: "How to Play Block Blast"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowHowToPlay(false),
								"aria-label": "Close How to Play",
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "space-y-2 text-xs text-purple-100 leading-relaxed",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-[#fde047]",
										children: "1."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Drag any piece from ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Next Blocks" }),
										" onto the 8×8 grid, or use the gold ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "< / >" }),
										" buttons and press ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Drop" }),
										"."
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-[#fde047]",
										children: "2."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Fill a full row or column to blast blocks away, build combos, and recharge ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Refresh" }),
										"."
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-[#fde047]",
										children: "3."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "When all 3 pieces are placed, 3 new blocks appear. Beat your Best Score!" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowHowToPlay(false),
							className: "w-full py-2.5 rounded-full bg-gradient-to-b from-[#b537ff] to-[#6802d6] border border-[#f3d1ff]/70 text-white font-black text-sm active:scale-95 transition",
							children: "Got It!"
						})
					]
				})
			}),
			showRewardInfo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-[24px] bg-gradient-to-b from-[#1e0a6e] to-[#0d033b] border-2 border-[#a855f7] p-5 shadow-2xl space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-5 h-5 text-[#fde047]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-base font-black text-white",
									children: "Game Quests & Milestones"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowRewardInfo(false),
								"aria-label": "Close Quests Info",
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-purple-200 leading-relaxed",
							children: "Your real gameplay progress (lines cleared and run scores) updates eligible Block Blast Quests in the Games Hub Quests drawer, where verified rewards are claimed after validation."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 max-h-52 overflow-y-auto pr-1",
							children: gameState.achievements.map((ach) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-white/10 border border-white/15 px-3 py-2 flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-3.5 h-3.5 text-[#fde047]" }), ach.title]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-purple-200",
									children: ach.description
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `px-2 py-0.5 rounded-full text-[10px] font-black ${ach.unlocked ? "bg-emerald-500/30 text-emerald-200" : "bg-white/10 text-purple-200"}`,
									children: ach.unlocked ? "Unlocked" : `${Math.min(ach.progress, ach.target)}/${ach.target}`
								})]
							}, ach.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowRewardInfo(false),
							className: "w-full py-2.5 rounded-full bg-gradient-to-b from-[#b537ff] to-[#6802d6] border border-[#f3d1ff]/70 text-white font-black text-xs active:scale-95 transition",
							children: "Back to Game"
						})
					]
				})
			}),
			isPaused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs rounded-[24px] bg-gradient-to-b from-[#1e0a6e] to-[#0d033b] border-2 border-[#a855f7] p-5 shadow-2xl text-center space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-black text-white",
							children: "Game Paused"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-purple-200",
							children: ["Current Score: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#fde047]",
								children: gameState.score.toLocaleString()
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setIsPaused(false),
							className: "w-full py-3 rounded-full bg-gradient-to-b from-[#b537ff] to-[#6802d6] border border-[#f3d1ff]/80 text-white font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), "Resume Game"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleRestartGame(false),
							className: "w-full py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "Restart Run"]
						})
					]
				})
			}),
			victoryMilestone !== null && !isGameOver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs rounded-[26px] bg-gradient-to-b from-[#230b7a] to-[#0e0340] border-2 border-[#fde047] p-5 shadow-2xl text-center space-y-3 animate-badge-pop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 mx-auto rounded-2xl bg-[#fde047]/20 border border-[#fde047] flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-6 h-6 text-[#fde047]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-black text-white",
							children: "Milestone Victory!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-purple-200",
							children: [
								"You crossed ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#fde047]",
									children: victoryMilestone.toLocaleString()
								}),
								" points!"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setVictoryMilestone(null),
							className: "w-full py-2.5 rounded-full bg-gradient-to-b from-[#ffe55c] to-[#f48c06] text-slate-950 font-black text-sm active:scale-95 transition",
							children: "Continue Endless Run"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleRestartGame(true),
							className: "w-full py-2 rounded-full bg-white/15 text-white font-bold text-xs active:scale-95 transition",
							children: "New Game"
						})
					]
				})
			}),
			isGameOver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-[26px] bg-gradient-to-b from-[#200a73] to-[#0c023a] border-2 border-[#a855f7] p-5 shadow-2xl text-center animate-badge-pop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#b537ff] to-[#6200c7] flex items-center justify-center shadow-lg mb-3 border border-[#f0c7ff]/60",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-7 h-7 text-white" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-black tracking-tight text-white",
							children: isUrdu ? "مزید جگہ باقی نہیں!" : "NO SPACE LEFT!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-purple-200 mt-1",
							children: isUrdu ? "اپنا اسکور بچانے کے لیے 3×3 جگہ صاف کریں یا نیا گیم شروع کریں" : "Clear a 3×3 space to keep your score or start a fresh run."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2.5 my-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#0a0233] border border-[#7c3aed]/45 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase font-bold text-purple-300",
									children: "Current Score"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-black tabular-nums text-white mt-0.5",
									children: gameState.score.toLocaleString()
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#0a0233] border border-[#fde047]/45 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase font-bold text-[#fde047]",
									children: "Best Score"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-black tabular-nums text-[#fde047] mt-0.5",
									children: Math.max(gameState.bestScore, gameState.score).toLocaleString()
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleWatchAdForExtraSpace,
							disabled: adLoading || rescueRemaining <= 0,
							className: `w-full rounded-full py-3 px-4 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-95 ${rescueRemaining > 0 ? "bg-gradient-to-b from-[#ffe55c] via-[#ffb703] to-[#f48c06] text-slate-950 border border-[#fff7c2]" : "bg-white/10 text-white/45 cursor-not-allowed"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adLoading ? "Loading Rewarded Ad..." : "WATCH AD & GET EXTRA SPACE" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-purple-200/80 mt-1.5 font-semibold",
							children: [
								"3×3 Rescues remaining: ",
								rescueRemaining,
								"/",
								adSettings.maxRescueAdsPerGame
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleRestartGame(true),
							className: "w-full mt-3 rounded-full py-3 px-4 bg-gradient-to-b from-[#b537ff] to-[#6200c7] border border-[#f0c7ff]/70 text-white font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PLAY AGAIN" })]
						}),
						adSettings.bannerEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3.5 rounded-xl bg-[#08012b] border border-white/10 px-3 py-1.5 text-[10px] text-purple-200/75 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold uppercase tracking-wider",
								children: "AdMob Slot"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nativeBridgeReady ? usingTestIds ? "Test Ready" : "Live Ready" : "Android App Only" })]
						})
					]
				})
			}),
			showOptionsMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md max-h-[86vh] flex flex-col rounded-[26px] bg-gradient-to-b from-[#1e0a6e] to-[#0c0238] border-2 border-[#a855f7] shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-white/15 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-black text-base text-white",
							children: "Block Blast Menu"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setShowOptionsMenu(false);
								setLegalDoc(null);
								setConfirmResetProgress(false);
							},
							"aria-label": "Close Menu",
							className: "w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setShowOptionsMenu(false);
										setIsPaused(true);
									},
									className: "rounded-2xl py-2.5 px-3 bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-black flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4 text-[#fde047]" }), "Pause Game"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleRestartGame(false),
									className: "rounded-2xl py-2.5 px-3 bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-black flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4 text-[#c084fc]" }), "Restart Run"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setGameState((p) => ({
											...p,
											settings: {
												...p.settings,
												soundEnabled: !p.settings.soundEnabled
											}
										})),
										className: `rounded-2xl p-2.5 border flex flex-col items-center gap-1 text-[11px] font-bold ${gameState.settings.soundEnabled ? "bg-[#7c3aed]/35 border-[#a78bfa] text-white" : "bg-white/5 border-white/15 text-white/60"}`,
										children: [gameState.settings.soundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Sound ", gameState.settings.soundEnabled ? "ON" : "OFF"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setGameState((p) => ({
											...p,
											settings: {
												...p.settings,
												musicEnabled: !p.settings.musicEnabled
											}
										})),
										className: `rounded-2xl p-2.5 border flex flex-col items-center gap-1 text-[11px] font-bold ${gameState.settings.musicEnabled ? "bg-[#7c3aed]/35 border-[#a78bfa] text-white" : "bg-white/5 border-white/15 text-white/60"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Music ", gameState.settings.musicEnabled ? "ON" : "OFF"] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setGameState((p) => ({
											...p,
											settings: {
												...p.settings,
												vibrationEnabled: !p.settings.vibrationEnabled
											}
										})),
										className: `rounded-2xl p-2.5 border flex flex-col items-center gap-1 text-[11px] font-bold ${gameState.settings.vibrationEnabled ? "bg-[#7c3aed]/35 border-[#a78bfa] text-white" : "bg-white/5 border-white/15 text-white/60"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Haptic ", gameState.settings.vibrationEnabled ? "ON" : "OFF"] })]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#0b0338] border border-[#7c3aed]/50 p-3 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-black text-white flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5 text-[#fde047]" }),
										"Tray Refreshes: ",
										gameState.refreshesRemaining,
										"/3"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-purple-200 mt-0.5",
									children: "Recharge Refreshes via optional AdMob perk (in-game only)"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleWatchAdForRefreshCharge,
									disabled: adLoading,
									className: "shrink-0 px-3 py-1.5 rounded-full bg-gradient-to-b from-[#ffe55c] to-[#f48c06] text-slate-950 text-xs font-black active:scale-95 transition",
									children: adLoading ? "Loading..." : "Recharge"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#0b0338] border border-white/15 p-3 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-black text-purple-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AdMob Controls" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] px-2 py-0.5 rounded bg-white/10",
										children: nativeBridgeReady ? usingTestIds ? "Test Mode" : "Live SDK" : "Web Preview"
									})]
								}), [
									{
										key: "rewardedEnabled",
										label: "Rewarded Video Ads (3×3 Rescue)"
									},
									{
										key: "interstitialEnabled",
										label: "Interstitial Ads (Between Games)"
									},
									{
										key: "bannerEnabled",
										label: "Menu Banner Slot"
									}
								].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between text-xs text-white/90 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: adSettings[item.key],
										onChange: (e) => setAdSettings(saveBlockBlastAdSettings({ [item.key]: e.target.checked })),
										className: "w-4 h-4 accent-[#a855f7]"
									})]
								}, item.key))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											const backup = restorePreAdGameBackup(userUid);
											if (!backup) {
												showToast("No backup snapshot found yet.", "info");
												return;
											}
											setGameState(backup);
											setIsGameOver(!hasAnyValidMove(backup.board, backup.tray));
											setShowOptionsMenu(false);
											showToast("Snapshot restored!", "success");
										},
										className: "rounded-xl py-2 px-2 bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-300" }), "Restore"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setLegalDoc(legalDoc === "privacy" ? null : "privacy"),
										className: "rounded-xl py-2 px-2 bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-purple-300" }), "Privacy"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setLegalDoc(legalDoc === "terms" ? null : "terms"),
										className: "rounded-xl py-2 px-2 bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-3.5 h-3.5 text-purple-300" }), "Terms"]
									})
								]
							}),
							legalDoc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl bg-[#08012b] border border-white/15 p-3 text-[11px] text-purple-100 leading-relaxed",
								children: legalDoc === "privacy" ? "Block Blast saves your board and high scores locally on your device. Google AdMob ads are served only after required UMP consent checks on Android." : "In-game refreshes, boosters, and 3×3 board rescues are virtual puzzle gameplay perks and never mint wallet cash or unauthorized JoyPoints."
							}),
							!confirmResetProgress ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setConfirmResetProgress(true),
								className: "w-full rounded-xl py-2 px-3 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-black",
								children: "Reset Block Blast Progress"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-rose-950/80 border border-rose-400/60 p-3 space-y-2 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-bold text-rose-100",
									children: "Reset saved board & best score?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmResetProgress(false),
										className: "py-1.5 rounded-lg bg-white/15 text-xs font-bold",
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleResetAllProgress,
										className: "py-1.5 rounded-lg bg-rose-500 text-white text-xs font-black",
										children: "Confirm Reset"
									})]
								})]
							})
						]
					})]
				})
			})
		]
	});
};
export { BlockBlastGameModal };

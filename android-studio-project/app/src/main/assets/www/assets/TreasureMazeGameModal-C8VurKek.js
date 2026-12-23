import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { $t as Gamepad2, C as TriangleAlert, Ft as Lightbulb, I as Sparkles, M as Star, Mn as CirclePlay, Nn as CircleCheck, S as Trophy, an as FastForward, at as Play, c as VolumeX, fr as ArrowLeft, jt as Lock, l as Volume2, lt as Pause, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { F as getLocalDateKey } from "./firestoreService-BqE8LJ33.js";
import { t as hapticService } from "./haptics-CkedR46p.js";
import { en as adMobManager, g as commitAtomicPointsTransaction, r as AdBannerSlot } from "./index-jklvJBEf.js";
// src/services/treasureMazeEngine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var CHAPTERS = [
	{
		id: 1,
		name: "Moonlit Ruins",
		accentColor: "#a855f7",
		wallColor: "#5e4c8f",
		floorColor: "#26145d"
	},
	{
		id: 2,
		name: "Crystal Cavern",
		accentColor: "#38bdf8",
		wallColor: "#335394",
		floorColor: "#132256"
	},
	{
		id: 3,
		name: "Emerald Sanctum",
		accentColor: "#34d399",
		wallColor: "#266963",
		floorColor: "#103136"
	},
	{
		id: 4,
		name: "Royal Citadel",
		accentColor: "#fbbf24",
		wallColor: "#693496",
		floorColor: "#2b1154"
	}
];
function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function hashStringSeed(str) {
	let h = 2166136261;
	for (let i = 0; i < str.length; i++) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function getChapterForLevel(levelNumber) {
	const safe = Math.max(1, levelNumber);
	if (safe <= 30) return CHAPTERS[0];
	if (safe <= 60) return CHAPTERS[1];
	if (safe <= 90) return CHAPTERS[2];
	return CHAPTERS[3];
}
function getDimensionsForLevel(levelNumber, isDaily) {
	if (isDaily) return {
		rows: 11,
		cols: 11
	};
	if (levelNumber <= 12) return {
		rows: 7,
		cols: 7
	};
	if (levelNumber <= 36) return {
		rows: 9,
		cols: 9
	};
	if (levelNumber <= 75) return {
		rows: 11,
		cols: 11
	};
	return {
		rows: 13,
		cols: 13
	};
}
function coordKey(r, c) {
	return `${r},${c}`;
}
/**
* Generates a deterministic maze grid via randomized DFS backtracker + controlled loop braiding,
* then computes exact BFS distances from start to guarantee every key, chest, coin, gem & exit
* is genuinely reachable.
*/
function buildMazeLayout(seed, levelNumber, isDaily) {
	const rng = mulberry32(seed);
	const { rows, cols } = getDimensionsForLevel(levelNumber, isDaily);
	const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => "wall"));
	const start = {
		row: 1,
		col: 1
	};
	grid[start.row][start.col] = "floor";
	const stack = [start];
	const visited = /* @__PURE__ */ new Set([coordKey(start.row, start.col)]);
	const dirs = [
		{
			row: -2,
			col: 0
		},
		{
			row: 2,
			col: 0
		},
		{
			row: 0,
			col: -2
		},
		{
			row: 0,
			col: 2
		}
	];
	while (stack.length > 0) {
		const cur = stack[stack.length - 1];
		const neighbors = [];
		for (const d of dirs) {
			const nr = cur.row + d.row;
			const nc = cur.col + d.col;
			if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && !visited.has(coordKey(nr, nc))) neighbors.push({
				next: {
					row: nr,
					col: nc
				},
				between: {
					row: cur.row + d.row / 2,
					col: cur.col + d.col / 2
				}
			});
		}
		if (neighbors.length === 0) {
			stack.pop();
			continue;
		}
		const pick = neighbors[Math.floor(rng() * neighbors.length)];
		grid[pick.between.row][pick.between.col] = "floor";
		grid[pick.next.row][pick.next.col] = "floor";
		visited.add(coordKey(pick.next.row, pick.next.col));
		stack.push(pick.next);
	}
	for (let r = 2; r < rows - 2; r++) for (let c = 2; c < cols - 2; c++) {
		if (grid[r][c] !== "wall") continue;
		const horizontalCorridor = grid[r][c - 1] !== "wall" && grid[r][c + 1] !== "wall" && grid[r - 1][c] === "wall" && grid[r + 1][c] === "wall";
		const verticalCorridor = grid[r - 1][c] !== "wall" && grid[r + 1][c] !== "wall" && grid[r][c - 1] === "wall" && grid[r][c + 1] === "wall";
		if ((horizontalCorridor || verticalCorridor) && rng() < .18) grid[r][c] = "floor";
	}
	const distMap = /* @__PURE__ */ new Map();
	const bfsQueue = [start];
	distMap.set(coordKey(start.row, start.col), 0);
	const stepDirs = [
		{
			row: -1,
			col: 0
		},
		{
			row: 1,
			col: 0
		},
		{
			row: 0,
			col: -1
		},
		{
			row: 0,
			col: 1
		}
	];
	const reachableCells = [];
	while (bfsQueue.length > 0) {
		const cur = bfsQueue.shift();
		const curDist = distMap.get(coordKey(cur.row, cur.col)) || 0;
		if (!(cur.row === start.row && cur.col === start.col)) reachableCells.push({
			row: cur.row,
			col: cur.col,
			dist: curDist
		});
		for (const sd of stepDirs) {
			const nr = cur.row + sd.row;
			const nc = cur.col + sd.col;
			if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== "wall") {
				const k = coordKey(nr, nc);
				if (!distMap.has(k)) {
					distMap.set(k, curDist + 1);
					bfsQueue.push({
						row: nr,
						col: nc
					});
				}
			}
		}
	}
	reachableCells.sort((a, b) => b.dist - a.dist);
	const exitCell = reachableCells[0] || {
		row: 1,
		col: cols - 2,
		dist: 6
	};
	const exit = {
		row: exitCell.row,
		col: exitCell.col
	};
	grid[start.row][start.col] = "start";
	grid[exit.row][exit.col] = "exit";
	const occupied = /* @__PURE__ */ new Set([coordKey(start.row, start.col), coordKey(exit.row, exit.col)]);
	const candidates = reachableCells.filter((cell) => !occupied.has(coordKey(cell.row, cell.col)));
	const pickSpreadCell = (fractionMin, fractionMax) => {
		if (candidates.length === 0) return null;
		const lo = Math.floor(candidates.length * fractionMin);
		const hi = Math.max(lo + 1, Math.min(candidates.length, Math.ceil(candidates.length * fractionMax)));
		for (let attempt = 0; attempt < 24; attempt++) {
			const idx = lo + Math.floor(rng() * (hi - lo));
			const c = candidates[Math.min(candidates.length - 1, Math.max(0, idx))];
			if (c && !occupied.has(coordKey(c.row, c.col))) {
				occupied.add(coordKey(c.row, c.col));
				return {
					row: c.row,
					col: c.col
				};
			}
		}
		const fallback = candidates.find((c) => !occupied.has(coordKey(c.row, c.col)));
		if (fallback) {
			occupied.add(coordKey(fallback.row, fallback.col));
			return {
				row: fallback.row,
				col: fallback.col
			};
		}
		return null;
	};
	const keysCount = isDaily ? 2 : levelNumber <= 8 ? 1 : levelNumber <= 40 ? 2 : 3;
	const chestsCount = isDaily ? 1 : levelNumber <= 20 ? 1 : 2;
	const gemsCount = Math.min(5, 3 + Math.floor(levelNumber / 30));
	const coinsCount = Math.min(12, 6 + Math.floor(levelNumber / 15));
	const keys = [];
	for (let i = 0; i < keysCount; i++) {
		const pos = pickSpreadCell(.25, .8);
		if (pos) keys.push({
			id: `key_${levelNumber}_${i + 1}`,
			row: pos.row,
			col: pos.col,
			collected: false
		});
	}
	const chests = [];
	for (let i = 0; i < chestsCount; i++) {
		const pos = pickSpreadCell(.05, .45);
		if (pos) chests.push({
			id: `chest_${levelNumber}_${i + 1}`,
			row: pos.row,
			col: pos.col,
			opened: false,
			bonusCoins: 10 + levelNumber % 3 * 5,
			bonusScore: 120 + levelNumber * 4
		});
	}
	const gems = [];
	for (let i = 0; i < gemsCount; i++) {
		const pos = pickSpreadCell(.1, .92);
		if (pos) gems.push({
			id: `gem_${levelNumber}_${i + 1}`,
			row: pos.row,
			col: pos.col,
			collected: false,
			points: 50
		});
	}
	const coins = [];
	for (let i = 0; i < coinsCount; i++) {
		const pos = pickSpreadCell(.05, .98);
		if (pos) coins.push({
			id: `coin_${levelNumber}_${i + 1}`,
			row: pos.row,
			col: pos.col,
			collected: false,
			coinsValue: 2,
			points: 20
		});
	}
	const optimalLoopEstimate = Math.max(exitCell.dist + keys.length * Math.max(5, Math.floor(exitCell.dist * .5)), rows + cols + 6);
	const parMoves = Math.round(optimalLoopEstimate * 1.25);
	return {
		rows,
		cols,
		grid,
		start,
		exit,
		keys,
		chests,
		coins,
		gems,
		parMoves,
		maxMoves: Math.max(parMoves + 24, Math.round(optimalLoopEstimate * 2.5))
	};
}
/**
* Exact 9x9 Level 1 layout matching the Treasure Maze Escape master reference:
* Explorer starts top-left (1,1), Golden Key crate sits bottom-left (6,1),
* Locked Archway Exit sits top-right (1,7), Overflowing Chest sits bottom-right (7,7),
* with 9 Gold Coins & 5 Purple Crystal Gems in exact reference quadrants.
*/
function buildLevel1ReferenceLayout() {
	return {
		rows: 9,
		cols: 9,
		grid: [
			"#########",
			"#S.#...E#",
			"#..#.##.#",
			"#.......#",
			"###.##..#",
			"#...#...#",
			"#..##.#.#",
			"#.......#",
			"#########"
		].map((rowStr) => rowStr.split("").map((ch) => {
			if (ch === "#") return "wall";
			if (ch === "S") return "start";
			if (ch === "E") return "exit";
			return "floor";
		})),
		start: {
			row: 1,
			col: 1
		},
		exit: {
			row: 1,
			col: 7
		},
		keys: [{
			id: "key_1_1",
			row: 6,
			col: 1,
			collected: false
		}],
		chests: [{
			id: "chest_1_1",
			row: 7,
			col: 7,
			opened: false,
			bonusCoins: 15,
			bonusScore: 150
		}],
		coins: [
			{
				id: "coin_1_1",
				row: 2,
				col: 2,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_2",
				row: 3,
				col: 4,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_3",
				row: 3,
				col: 5,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_4",
				row: 4,
				col: 3,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_5",
				row: 5,
				col: 1,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_6",
				row: 5,
				col: 7,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_7",
				row: 6,
				col: 5,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_8",
				row: 7,
				col: 1,
				collected: false,
				coinsValue: 2,
				points: 20
			},
			{
				id: "coin_1_9",
				row: 7,
				col: 5,
				collected: false,
				coinsValue: 2,
				points: 20
			}
		],
		gems: [
			{
				id: "gem_1_1",
				row: 2,
				col: 4,
				collected: false,
				points: 50
			},
			{
				id: "gem_1_2",
				row: 3,
				col: 1,
				collected: false,
				points: 50
			},
			{
				id: "gem_1_3",
				row: 4,
				col: 7,
				collected: false,
				points: 50
			},
			{
				id: "gem_1_4",
				row: 5,
				col: 6,
				collected: false,
				points: 50
			},
			{
				id: "gem_1_5",
				row: 7,
				col: 2,
				collected: false,
				points: 50
			}
		],
		parMoves: 28,
		maxMoves: 68
	};
}
function createMazeLevelState(levelNumber, options) {
	const safeLevel = Math.max(1, Math.min(999, Math.floor(levelNumber)));
	const isDaily = Boolean(options?.isDailyChallenge);
	const dailyDateKey = options?.dailyDateKey;
	const seed = isDaily && dailyDateKey ? hashStringSeed(`treasure_maze_daily_${dailyDateKey}`) : hashStringSeed(`treasure_maze_level_${safeLevel}_v1`);
	const layout = !isDaily && safeLevel === 1 ? buildLevel1ReferenceLayout() : buildMazeLayout(seed, safeLevel, isDaily);
	return {
		levelNumber: safeLevel,
		isDailyChallenge: isDaily,
		dailyDateKey,
		chapter: getChapterForLevel(safeLevel),
		rows: layout.rows,
		cols: layout.cols,
		grid: layout.grid,
		start: layout.start,
		exit: layout.exit,
		player: { ...layout.start },
		facing: "right",
		keys: layout.keys,
		chests: layout.chests,
		coins: layout.coins,
		gems: layout.gems,
		keysRequired: layout.keys.length,
		keysCollected: 0,
		chestsOpened: 0,
		coinsCollected: 0,
		gemsCollected: 0,
		hearts: 3,
		maxHearts: 3,
		moves: 0,
		parMoves: layout.parMoves,
		maxMoves: layout.maxMoves,
		score: 0,
		coinsEarnedInRun: 0,
		status: "playing",
		lastEventMessage: null
	};
}
function calculateMazeStars(moves, parMoves) {
	if (moves <= parMoves) return 3;
	if (moves <= Math.round(parMoves * 1.45)) return 2;
	return 1;
}
function movePlayer(state, direction) {
	if (state.status !== "playing") return {
		moved: false,
		nextState: state,
		collectedKey: false,
		doorJustUnlocked: false,
		openedChest: null,
		blockedByLockedChest: false,
		collectedCoin: null,
		collectedGem: null,
		completedMaze: false,
		outOfMoves: false,
		outOfHearts: false,
		blockedByLockedExit: false
	};
	const delta = {
		up: {
			row: -1,
			col: 0
		},
		down: {
			row: 1,
			col: 0
		},
		left: {
			row: 0,
			col: -1
		},
		right: {
			row: 0,
			col: 1
		}
	};
	const nr = state.player.row + delta[direction].row;
	const nc = state.player.col + delta[direction].col;
	if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols || state.grid[nr][nc] === "wall") return {
		moved: false,
		nextState: {
			...state,
			facing: direction
		},
		collectedKey: false,
		doorJustUnlocked: false,
		openedChest: null,
		blockedByLockedChest: false,
		collectedCoin: null,
		collectedGem: null,
		completedMaze: false,
		outOfMoves: false,
		outOfHearts: false,
		blockedByLockedExit: false
	};
	const nextMoves = state.moves + 1;
	let scoreGained = 5;
	let coinsGained = 0;
	let collectedKey = false;
	let doorJustUnlocked = false;
	let openedChest = null;
	let blockedByLockedChest = false;
	let collectedCoin = null;
	let collectedGem = null;
	let eventMsg = null;
	const wasDoorLocked = state.keysCollected < state.keysRequired;
	const nextKeys = state.keys.map((k) => {
		if (!k.collected && k.row === nr && k.col === nc) {
			collectedKey = true;
			scoreGained += 160;
			eventMsg = "Golden Key Found!";
			return {
				...k,
				collected: true
			};
		}
		return k;
	});
	const nextKeysCollected = nextKeys.filter((k) => k.collected).length;
	const exitUnlocked = nextKeysCollected >= state.keysRequired;
	if (collectedKey && wasDoorLocked && exitUnlocked) {
		doorJustUnlocked = true;
		eventMsg = "Key Collected! Exit Door & Treasure Chest Unlocked!";
	}
	const nextChests = state.chests.map((c) => {
		if (!c.opened && c.row === nr && c.col === nc) {
			if (exitUnlocked) {
				openedChest = {
					...c,
					opened: true
				};
				scoreGained += c.bonusScore;
				coinsGained += c.bonusCoins;
				eventMsg = `Treasure Chest Opened! +${c.bonusCoins} Coins`;
				return {
					...c,
					opened: true
				};
			} else {
				blockedByLockedChest = true;
				eventMsg = `Chest Locked — find ${state.keysRequired - nextKeysCollected} key(s) first!`;
			}
		}
		return c;
	});
	const nextChestsOpened = nextChests.filter((c) => c.opened).length;
	const nextCoins = state.coins.map((cn) => {
		if (!cn.collected && cn.row === nr && cn.col === nc) {
			collectedCoin = {
				...cn,
				collected: true
			};
			scoreGained += cn.points;
			coinsGained += cn.coinsValue;
			if (!eventMsg) eventMsg = `+${cn.coinsValue} Gold Coins!`;
			return {
				...cn,
				collected: true
			};
		}
		return cn;
	});
	const nextCoinsCollected = nextCoins.filter((cn) => cn.collected).length;
	const nextGems = state.gems.map((g) => {
		if (!g.collected && g.row === nr && g.col === nc) {
			collectedGem = {
				...g,
				collected: true
			};
			scoreGained += g.points;
			if (!eventMsg) eventMsg = `Purple Gem +${g.points} Score!`;
			return {
				...g,
				collected: true
			};
		}
		return g;
	});
	const nextGemsCollected = nextGems.filter((g) => g.collected).length;
	const atExit = nr === state.exit.row && nc === state.exit.col;
	let nextHearts = state.hearts;
	if (atExit && !exitUnlocked) {
		nextHearts = Math.max(1, state.hearts - 1);
		eventMsg = `Door Locked! Find ${state.keysRequired - nextKeysCollected} Golden Key(s) first.`;
	}
	let nextStatus = "playing";
	let completedMaze = false;
	let outOfMoves = false;
	const outOfHearts = false;
	if (atExit && exitUnlocked) {
		nextStatus = "won";
		completedMaze = true;
		const moveBonus = Math.max(0, (state.maxMoves - nextMoves) * 15);
		const levelBonus = 240 + state.levelNumber * 12;
		scoreGained += moveBonus + levelBonus;
		coinsGained += 15 + Math.min(20, Math.floor(state.levelNumber / 6));
		eventMsg = "Maze Escaped!";
	} else if (nextMoves >= state.maxMoves) {
		nextStatus = "out_of_moves";
		outOfMoves = true;
		eventMsg = "Out of moves! Watch an Ad for +14 Moves or Restart.";
	}
	return {
		moved: true,
		nextState: {
			...state,
			player: {
				row: nr,
				col: nc
			},
			facing: direction,
			keys: nextKeys,
			chests: nextChests,
			coins: nextCoins,
			gems: nextGems,
			keysCollected: nextKeysCollected,
			chestsOpened: nextChestsOpened,
			coinsCollected: nextCoinsCollected,
			gemsCollected: nextGemsCollected,
			hearts: nextHearts,
			moves: nextMoves,
			score: state.score + scoreGained,
			coinsEarnedInRun: state.coinsEarnedInRun + coinsGained,
			status: nextStatus,
			lastEventMessage: eventMsg
		},
		collectedKey,
		doorJustUnlocked,
		openedChest,
		blockedByLockedChest,
		collectedCoin,
		collectedGem,
		completedMaze,
		outOfMoves,
		outOfHearts,
		blockedByLockedExit: atExit && !exitUnlocked
	};
}
/**
* Finds the next BFS step along a shortest valid path toward a target tile.
*/
function getStepDirectionTowardTile(state, targetRow, targetCol) {
	if (state.status !== "playing") return null;
	if (targetRow === state.player.row && targetCol === state.player.col) return null;
	if (targetRow < 0 || targetRow >= state.rows || targetCol < 0 || targetCol >= state.cols) return null;
	if (state.grid[targetRow][targetCol] === "wall") return null;
	const dr = targetRow - state.player.row;
	const dc = targetCol - state.player.col;
	if (Math.abs(dr) + Math.abs(dc) === 1) {
		if (dr === -1) return "up";
		if (dr === 1) return "down";
		if (dc === -1) return "left";
		return "right";
	}
	const visited = /* @__PURE__ */ new Set([coordKey(state.player.row, state.player.col)]);
	const queue = [];
	const options = [
		{
			dir: "up",
			dr: -1,
			dc: 0
		},
		{
			dir: "down",
			dr: 1,
			dc: 0
		},
		{
			dir: "left",
			dr: 0,
			dc: -1
		},
		{
			dir: "right",
			dr: 0,
			dc: 1
		}
	];
	for (const opt of options) {
		const nr = state.player.row + opt.dr;
		const nc = state.player.col + opt.dc;
		if (nr >= 0 && nr < state.rows && nc >= 0 && nc < state.cols && state.grid[nr][nc] !== "wall") {
			if (nr === targetRow && nc === targetCol) return opt.dir;
			visited.add(coordKey(nr, nc));
			queue.push({
				r: nr,
				c: nc,
				firstDir: opt.dir
			});
		}
	}
	while (queue.length > 0) {
		const cur = queue.shift();
		for (const opt of options) {
			const nr = cur.r + opt.dr;
			const nc = cur.c + opt.dc;
			if (nr >= 0 && nr < state.rows && nc >= 0 && nc < state.cols && state.grid[nr][nc] !== "wall") {
				const k = coordKey(nr, nc);
				if (!visited.has(k)) {
					if (nr === targetRow && nc === targetCol) return cur.firstDir;
					visited.add(k);
					queue.push({
						r: nr,
						c: nc,
						firstDir: cur.firstDir
					});
				}
			}
		}
	}
	return null;
}
/**
* Returns both the real BFS next step coordinate AND the destination objective tile
* for the Hint animation.
*/
function getMazeHintPath(state) {
	const nextKey = state.keys.find((k) => !k.collected);
	const unopenedChest = state.chests.find((c) => !c.opened);
	let targetTile = { ...state.exit };
	let targetKind = "exit";
	if (nextKey) {
		targetTile = {
			row: nextKey.row,
			col: nextKey.col
		};
		targetKind = "key";
	} else if (unopenedChest) {
		targetTile = {
			row: unopenedChest.row,
			col: unopenedChest.col
		};
		targetKind = "chest";
	}
	const nextDir = getStepDirectionTowardTile(state, targetTile.row, targetTile.col);
	if (!nextDir) return {
		nextStepTile: null,
		targetTile,
		targetKind
	};
	const delta = {
		up: {
			row: -1,
			col: 0
		},
		down: {
			row: 1,
			col: 0
		},
		left: {
			row: 0,
			col: -1
		},
		right: {
			row: 0,
			col: 1
		}
	};
	return {
		nextStepTile: {
			row: state.player.row + delta[nextDir].row,
			col: state.player.col + delta[nextDir].col
		},
		targetTile,
		targetKind
	};
}
function grantExtraMazeMoves(state, extraMoves = 14) {
	return {
		...state,
		maxMoves: state.maxMoves + Math.max(5, extraMoves),
		hearts: Math.max(1, state.hearts),
		status: "playing",
		lastEventMessage: `+${extraMoves} Extra Moves unlocked!`
	};
}
// src/services/treasureMazeStorage.ts
/**
* ============================================================================
* TREASURE MAZE ESCAPE — PERSISTENT PER-USER STORAGE (NON-CASH IN-GAME STATE)
* ============================================================================
* - Isolates saves per uid (`joyearn_treasure_maze_v1_${uid || 'local'}`).
* - Never touches or resets user JoyPoints, eligiblePoints, convertedDollarBalance,
*   or approvedBalanceUSD.
* - Free in-game coins & achievements stay strictly non-cash.
*/
var STORAGE_PREFIX = "joyearn_treasure_maze_v1_";
var ZERO_BASELINE_MIGRATION_PREFIX = "joyearn_maze_zero_baseline_v1_";
var COMMUNITY_LEADERBOARD_SEED = [
	{
		playerName: "Amina K.",
		bestScore: 8750,
		mazesWon: 44,
		stars: 118
	},
	{
		playerName: "Zainab R.",
		bestScore: 7420,
		mazesWon: 36,
		stars: 96
	},
	{
		playerName: "Hamza M.",
		bestScore: 6180,
		mazesWon: 29,
		stars: 78
	},
	{
		playerName: "Sana T.",
		bestScore: 4950,
		mazesWon: 22,
		stars: 59
	},
	{
		playerName: "Bilal A.",
		bestScore: 3420,
		mazesWon: 14,
		stars: 38
	}
];
function getDefaultMazeAchievements() {
	return [
		{
			id: "first_escape",
			title: "First Escape",
			description: "Complete your first Treasure Maze level",
			target: 1,
			progress: 0,
			unlocked: false,
			rewardCoins: 25
		},
		{
			id: "key_finder_10",
			title: "Master Key Finder",
			description: "Collect 10 Golden Keys inside mazes",
			target: 10,
			progress: 0,
			unlocked: false,
			rewardCoins: 50
		},
		{
			id: "chest_hunter_5",
			title: "Treasure Chest Hunter",
			description: "Unlock 5 hidden Treasure Chests",
			target: 5,
			progress: 0,
			unlocked: false,
			rewardCoins: 60
		},
		{
			id: "level_10_explorer",
			title: "Ruins Explorer",
			description: "Complete 10 Maze levels",
			target: 10,
			progress: 0,
			unlocked: false,
			rewardCoins: 100
		},
		{
			id: "high_score_2500",
			title: "Golden Score Runner",
			description: "Achieve a single-maze score of 2,500+",
			target: 2500,
			progress: 0,
			unlocked: false,
			rewardCoins: 120
		},
		{
			id: "three_star_master_5",
			title: "3-Star Tactician",
			description: "Earn 3 stars on 5 different Maze levels",
			target: 5,
			progress: 0,
			unlocked: false,
			rewardCoins: 150
		}
	];
}
function createDefaultTreasureMazeProfile(uid) {
	const today = getLocalDateKey();
	return {
		uid: uid || "local",
		coins: 0,
		bestScore: 0,
		lastScore: 0,
		currentLevel: 0,
		activityXpEarned: 0,
		highestUnlockedLevel: 1,
		levelStars: {},
		levelBestScores: {},
		totalMazesCompleted: 0,
		totalKeysCollected: 0,
		totalChestsUnlocked: 0,
		totalGemsCollected: 0,
		dailyRewardClaimedDate: null,
		dailyChallengeCompletedDate: null,
		bonusAdsDateKey: today,
		bonusAdsWatchedToday: 0,
		achievements: getDefaultMazeAchievements(),
		settings: {
			soundEnabled: true,
			vibrationEnabled: true,
			reducedMotionOverride: null
		},
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function syncAchievementsFromProfile(profile) {
	const threeStarCount = Object.values(profile.levelStars).filter((s) => s >= 3).length;
	let newlyUnlockedCoins = 0;
	const newlyUnlockedNames = [];
	return {
		achievements: profile.achievements.map((ach) => {
			let progress = ach.progress;
			if (ach.id === "first_escape") progress = Math.min(ach.target, profile.totalMazesCompleted);
			else if (ach.id === "key_finder_10") progress = Math.min(ach.target, profile.totalKeysCollected);
			else if (ach.id === "chest_hunter_5") progress = Math.min(ach.target, profile.totalChestsUnlocked);
			else if (ach.id === "level_10_explorer") progress = Math.min(ach.target, profile.totalMazesCompleted);
			else if (ach.id === "high_score_2500") progress = Math.min(ach.target, profile.bestScore);
			else if (ach.id === "three_star_master_5") progress = Math.min(ach.target, threeStarCount);
			const nowUnlocked = progress >= ach.target;
			if (nowUnlocked && !ach.unlocked) {
				newlyUnlockedCoins += ach.rewardCoins;
				newlyUnlockedNames.push(ach.title);
			}
			return {
				...ach,
				progress,
				unlocked: ach.unlocked || nowUnlocked
			};
		}),
		newlyUnlockedCoins,
		newlyUnlockedNames
	};
}
function loadTreasureMazeProfile(uid) {
	const safeUid = uid || "local";
	const today = getLocalDateKey();
	const fallback = createDefaultTreasureMazeProfile(safeUid);
	if (typeof window === "undefined" || typeof localStorage === "undefined") return fallback;
	try {
		const migrationKey = `${ZERO_BASELINE_MIGRATION_PREFIX}${safeUid}`;
		const alreadyMigrated = localStorage.getItem(migrationKey) === "done";
		const raw = localStorage.getItem(`${STORAGE_PREFIX}${safeUid}`);
		if (!alreadyMigrated) {
			let preservedSettings = fallback.settings;
			if (raw) try {
				const parsedOld = JSON.parse(raw);
				if (parsedOld?.settings) preservedSettings = {
					soundEnabled: typeof parsedOld.settings.soundEnabled === "boolean" ? parsedOld.settings.soundEnabled : true,
					vibrationEnabled: typeof parsedOld.settings.vibrationEnabled === "boolean" ? parsedOld.settings.vibrationEnabled : true,
					reducedMotionOverride: typeof parsedOld.settings.reducedMotionOverride === "boolean" ? parsedOld.settings.reducedMotionOverride : null
				};
			} catch {}
			const zeroed = {
				...fallback,
				settings: preservedSettings,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			localStorage.setItem(`${STORAGE_PREFIX}${safeUid}`, JSON.stringify(zeroed));
			localStorage.setItem(migrationKey, "done");
			return zeroed;
		}
		if (!raw) return fallback;
		const parsed = JSON.parse(raw);
		const defaults = getDefaultMazeAchievements();
		const savedMap = new Map((parsed.achievements || []).map((a) => [a.id, a]));
		const mergedAch = defaults.map((d) => {
			const saved = savedMap.get(d.id);
			return saved ? {
				...d,
				progress: Math.max(0, Number(saved.progress) || 0),
				unlocked: Boolean(saved.unlocked)
			} : d;
		});
		const bonusSameDay = parsed.bonusAdsDateKey === today;
		return {
			uid: safeUid,
			coins: Math.max(0, Math.floor(Number(parsed.coins) || 0)),
			bestScore: Math.max(0, Math.floor(Number(parsed.bestScore) || 0)),
			lastScore: Math.max(0, Math.floor(Number(parsed.lastScore) || 0)),
			currentLevel: Math.max(0, Math.floor(Number(parsed.currentLevel) || 0)),
			activityXpEarned: Math.max(0, Math.floor(Number(parsed.activityXpEarned) || 0)),
			highestUnlockedLevel: Math.max(1, Math.floor(Number(parsed.highestUnlockedLevel) || 1)),
			levelStars: parsed.levelStars && typeof parsed.levelStars === "object" ? parsed.levelStars : {},
			levelBestScores: parsed.levelBestScores && typeof parsed.levelBestScores === "object" ? parsed.levelBestScores : {},
			totalMazesCompleted: Math.max(0, Math.floor(Number(parsed.totalMazesCompleted) || 0)),
			totalKeysCollected: Math.max(0, Math.floor(Number(parsed.totalKeysCollected) || 0)),
			totalChestsUnlocked: Math.max(0, Math.floor(Number(parsed.totalChestsUnlocked) || 0)),
			totalGemsCollected: Math.max(0, Math.floor(Number(parsed.totalGemsCollected) || 0)),
			dailyRewardClaimedDate: typeof parsed.dailyRewardClaimedDate === "string" ? parsed.dailyRewardClaimedDate : null,
			dailyChallengeCompletedDate: typeof parsed.dailyChallengeCompletedDate === "string" ? parsed.dailyChallengeCompletedDate : null,
			bonusAdsDateKey: today,
			bonusAdsWatchedToday: bonusSameDay ? Math.max(0, Math.floor(Number(parsed.bonusAdsWatchedToday) || 0)) : 0,
			achievements: mergedAch,
			settings: {
				soundEnabled: typeof parsed.settings?.soundEnabled === "boolean" ? parsed.settings.soundEnabled : true,
				vibrationEnabled: typeof parsed.settings?.vibrationEnabled === "boolean" ? parsed.settings.vibrationEnabled : true,
				reducedMotionOverride: typeof parsed.settings?.reducedMotionOverride === "boolean" ? parsed.settings.reducedMotionOverride : null
			},
			updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : (/* @__PURE__ */ new Date()).toISOString()
		};
	} catch {
		return fallback;
	}
}
function saveTreasureMazeProfile(uid, profile) {
	if (typeof window === "undefined" || typeof localStorage === "undefined") return;
	try {
		const safeUid = uid || profile.uid || "local";
		localStorage.setItem(`${STORAGE_PREFIX}${safeUid}`, JSON.stringify({
			...profile,
			uid: safeUid,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
	} catch {}
}
function buildMazeLeaderboard(profile, playerDisplayName) {
	const totalStars = Object.values(profile.levelStars).reduce((acc, s) => acc + Math.max(0, s), 0);
	const userEntry = {
		playerName: (playerDisplayName || "You").trim() || "You",
		bestScore: profile.bestScore,
		mazesWon: profile.totalMazesCompleted,
		stars: totalStars,
		isCurrentUser: true
	};
	const combined = [...COMMUNITY_LEADERBOARD_SEED, userEntry];
	combined.sort((a, b) => {
		if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
		return b.mazesWon - a.mazesWon;
	});
	return combined;
}
function getTotalStarsEarned(profile) {
	return Object.values(profile.levelStars).reduce((sum, s) => sum + Math.max(0, Number(s) || 0), 0);
}
// src/services/treasureMazeAdService.ts
/**
* ============================================================================
* TREASURE MAZE ESCAPE — STRICT AD-GATED REWARDED & INTERSTITIAL AD SERVICE
* ============================================================================
* - Every Daily Reward / Watch Ad & Earn Bonus claim MUST invoke Google AdMob
*   rewarded ads via adMobManager.showNativeRewarded and WAIT for a verified
*   `reward_earned` callback before granting ANY coins or XP.
* - On ad failure, early dismissal, unavailability, or duplicate nonce:
*   grants 0 points/coins, does NOT mark daily reward claimed, and surfaces
*   clear error + retry messaging.
* - Strictly non-cash: uses `daily_reward` / `activity_xp` categories in
*   pointsLedgerService and NEVER increments `eligiblePoints`,
*   `totalEligiblePointsEarned`, `convertedDollarBalance`, or `approvedBalanceUSD`.
*/
async function showTreasureMazeRewardedAd(params) {
	const { placement, adNonce, uid } = params;
	const outcome = await adMobManager.showNativeRewarded(`treasure_maze_${placement}`, adNonce, {
		format: "rewarded",
		userUid: uid || null,
		perkType: placement
	});
	if (outcome.status === "reward_earned") return {
		status: "reward_earned",
		txId: outcome.txId || adNonce,
		sdkVerified: Boolean(outcome.sdkVerified),
		placement,
		message: "Rewarded ad completed!"
	};
	if (outcome.status === "duplicate_blocked") return {
		status: "duplicate_blocked",
		sdkVerified: false,
		placement,
		errorCode: outcome.errorCode || "DUPLICATE_NONCE",
		errorDomain: outcome.errorDomain,
		errorMessage: outcome.errorMessage || outcome.message,
		message: outcome.message
	};
	if (outcome.status === "dismissed_no_reward") return {
		status: "dismissed_no_reward",
		sdkVerified: false,
		placement,
		errorCode: outcome.errorCode || "DISMISSED_EARLY",
		errorDomain: outcome.errorDomain,
		errorMessage: outcome.errorMessage || outcome.message,
		message: outcome.message
	};
	return {
		status: "unavailable",
		sdkVerified: false,
		placement,
		errorCode: outcome.errorCode || "NO_FILL",
		errorDomain: outcome.errorDomain,
		errorMessage: outcome.errorMessage || outcome.message,
		message: outcome.message
	};
}
/**
* Ad-Gated Daily Reward & Watch-Ad Bonus executor:
* 1. Validates eligibility (already claimed today / daily ad cap) BEFORE invoking ad.
* 2. Invokes real AdMob Rewarded Ad & waits for `reward_earned` + `sdkVerified === true`.
* 3. If ad fails / is dismissed early / is unavailable -> grants 0 points & 0 coins,
*    and leaves dailyRewardClaimedDate untouched so player can retry cleanly.
* 4. If verified -> credits non-cash Maze Coins + non-cash `daily_reward` / `activity_xp`
*    in pointsLedgerService (0 cash / 0 eligiblePoints / 0 USD impact).
*/
async function executeAdGatedMazeBonusClaim(params) {
	const { uid, mode, adNonce, now = /* @__PURE__ */ new Date() } = params;
	const todayKey = getLocalDateKey(now);
	const currentProfile = loadTreasureMazeProfile(uid);
	if (mode === "daily_reward" && currentProfile.dailyRewardClaimedDate === todayKey) return {
		granted: false,
		adStatus: "duplicate_blocked",
		coinsGranted: 0,
		xpGranted: 0,
		updatedProfile: currentProfile,
		message: "Today’s Daily Reward has already been claimed. Come back tomorrow!"
	};
	if (mode === "watch_ad_bonus" && currentProfile.bonusAdsDateKey === todayKey && currentProfile.bonusAdsWatchedToday >= 5) return {
		granted: false,
		adStatus: "unavailable",
		coinsGranted: 0,
		xpGranted: 0,
		updatedProfile: currentProfile,
		message: `Daily bonus ad limit (5/5) reached for today.`
	};
	const adRes = await showTreasureMazeRewardedAd({
		placement: mode,
		adNonce,
		uid
	});
	if (adRes.status !== "reward_earned" || !adRes.sdkVerified || !adRes.txId) return {
		granted: false,
		adStatus: adRes.status,
		coinsGranted: 0,
		xpGranted: 0,
		updatedProfile: currentProfile,
		errorCode: adRes.errorCode,
		errorMessage: adRes.errorMessage || adRes.message,
		message: adRes.message || "Ad did not complete. No reward was granted — tap Retry to try again."
	};
	const coinsGranted = mode === "daily_reward" ? 50 : 60;
	const xpGranted = mode === "daily_reward" ? 25 : 20;
	const ledgerResult = await commitAtomicPointsTransaction({
		uid: uid || void 0,
		txId: `maze_${mode}_${todayKey}_${adRes.txId}`,
		pointsDelta: xpGranted,
		reason: mode === "daily_reward" ? `Treasure Maze Daily Reward (${coinsGranted} Maze Coins + ${xpGranted} XP)` : `Treasure Maze Bonus Video (${coinsGranted} Maze Coins + ${xpGranted} XP)`,
		activityRef: mode === "daily_reward" ? "treasure_maze_daily_reward" : "treasure_maze_bonus_xp",
		category: mode === "daily_reward" ? "daily_reward" : "activity_xp"
	});
	if (ledgerResult.status === "rejected" || ledgerResult.status === "duplicate") return {
		granted: false,
		adStatus: "duplicate_blocked",
		coinsGranted: 0,
		xpGranted: 0,
		ledgerResult,
		updatedProfile: currentProfile,
		message: ledgerResult.reason || "Reward claim already processed."
	};
	const nextProfile = {
		...currentProfile,
		coins: currentProfile.coins + coinsGranted,
		activityXpEarned: (currentProfile.activityXpEarned || 0) + xpGranted,
		dailyRewardClaimedDate: mode === "daily_reward" ? todayKey : currentProfile.dailyRewardClaimedDate,
		bonusAdsDateKey: todayKey,
		bonusAdsWatchedToday: mode === "watch_ad_bonus" ? (currentProfile.bonusAdsDateKey === todayKey ? currentProfile.bonusAdsWatchedToday : 0) + 1 : currentProfile.bonusAdsWatchedToday,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	saveTreasureMazeProfile(uid, nextProfile);
	return {
		granted: true,
		adStatus: "reward_earned",
		coinsGranted,
		xpGranted,
		ledgerResult,
		updatedProfile: nextProfile,
		message: `Unlocked +${coinsGranted} Treasure Coins & +${xpGranted} Non-Cash XP!`
	};
}
/**
* Triggers a natural-break interstitial ad ONLY between completed maze levels (every 2 levels),
* never interrupting active maze puzzle solving.
*/
async function maybeShowMazeLevelInterstitial(completedLevelsInSession, userEmail) {
	if (completedLevelsInSession < 2 || completedLevelsInSession % 2 !== 0) return {
		shown: false,
		reason: "cadence_skip"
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
// src/components/TreasureMazeAnimatedMenuScene.tsx
var import_jsx_runtime = require_jsx_runtime();
var TREASURE_MAZE_REFERENCE_ASSET = "/assets/aistudio/file_00000000dae48211a0e18da58347a68d_c765e85b.gif";
var MAZE_BACKDROP_SRC = "/assets/aistudio/maze_menu_backdrop.jpg";
var MAZE_BOY_SPRITE_SRC = "/assets/aistudio/maze_menu_boy.png";
var MAZE_CAT_SPRITE_SRC = "/assets/aistudio/maze_menu_cat.png";
var MAZE_COIN_SPRITE_SRC = "/assets/aistudio/maze_menu_coin.png";
var MAZE_DIAMOND_SPRITE_SRC = "/assets/aistudio/maze_menu_diamond.png";
var FLOATING_COINS = [
	{
		left: "0.6%",
		top: "56.4%",
		width: "8.0%",
		delay: "0s",
		showSparkles: true
	},
	{
		left: "4.1%",
		top: "41.0%",
		width: "6.5%",
		delay: "0.55s",
		showSparkles: true
	},
	{
		left: "11.2%",
		top: "50.2%",
		width: "3.6%",
		delay: "1.15s",
		showSparkles: false
	},
	{
		left: "48.6%",
		top: "20.4%",
		width: "5.5%",
		delay: "0.35s",
		showSparkles: true
	},
	{
		left: "51.0%",
		top: "43.1%",
		width: "3.6%",
		delay: "0.9s",
		showSparkles: false
	}
];
var FLOATING_DIAMONDS = [
	{
		left: "49.4%",
		top: "49.6%",
		width: "5.8%",
		delay: "0s"
	},
	{
		left: "67.4%",
		top: "50.8%",
		width: "3.5%",
		delay: "0.85s"
	},
	{
		left: "93.2%",
		top: "46.2%",
		width: "6.6%",
		delay: "0.42s"
	}
];
var MAGICAL_PARTICLES = [
	{
		top: "20%",
		left: "26%",
		size: 5,
		color: "#fef08a",
		delay: "0s"
	},
	{
		top: "28%",
		left: "46%",
		size: 6,
		color: "#ffffff",
		delay: "0.6s"
	},
	{
		top: "44%",
		left: "21%",
		size: 4,
		color: "#7dd3fc",
		delay: "1.2s"
	},
	{
		top: "54%",
		left: "43%",
		size: 5,
		color: "#fde047",
		delay: "0.4s"
	},
	{
		top: "25%",
		left: "56%",
		size: 4,
		color: "#f9a8d4",
		delay: "1.5s"
	},
	{
		top: "65%",
		left: "52%",
		size: 5,
		color: "#fef08a",
		delay: "0.9s"
	},
	{
		top: "50%",
		left: "88%",
		size: 6,
		color: "#fde047",
		delay: "1.7s"
	},
	{
		top: "59%",
		left: "95%",
		size: 4,
		color: "#ffffff",
		delay: "0.3s"
	},
	{
		top: "34%",
		left: "12%",
		size: 4,
		color: "#fef08a",
		delay: "2.0s"
	},
	{
		top: "69%",
		left: "84%",
		size: 5,
		color: "#fde047",
		delay: "1.1s"
	},
	{
		top: "56%",
		left: "91%",
		size: 5,
		color: "#f9a8d4",
		delay: "0.7s"
	}
];
/**
* Renders an exact sub-pixel-aligned interactive button cutout from the approved
* reference design so hover, press-down, and glow animations move the real
* 3D artwork button without altering any pixel of its design.
*/
var BackdropCutoutButton = ({ leftPct, topPct, widthPct, heightPct, roundedClass, label, onClick, className = "", children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
	type: "button",
	onClick,
	"aria-label": label,
	className: `group absolute overflow-hidden cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.93] active:translate-y-0.5 ${roundedClass} ${className}`,
	style: {
		left: `${leftPct}%`,
		top: `${topPct}%`,
		width: `${widthPct}%`,
		height: `${heightPct}%`
	},
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: MAZE_BACKDROP_SRC,
			alt: "",
			"aria-hidden": "true",
			draggable: false,
			className: "pointer-events-none absolute max-w-none select-none",
			style: {
				width: `${100 / widthPct * 100}%`,
				height: `${100 / heightPct * 100}%`,
				left: `${-(leftPct / widthPct) * 100}%`,
				top: `${-(topPct / heightPct) * 100}%`
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "pointer-events-none absolute inset-0 bg-white/0 group-hover:bg-white/10 group-active:bg-white/20 transition-colors duration-150",
			"aria-hidden": "true"
		}),
		children
	]
});
var TreasureMazeAnimatedMenuScene = ({ playerName, bestScore, coins, heartsLabel = "5", reducedMotion, onPlay, onOpenLevels, onOpenCoinsBonus, onOpenRules, onOpenSettings, onMoreGames, onDailyRewards, onSpinAndWin, onOpenScore, onOpenRewards }) => {
	const displayName = playerName && playerName !== "Explorer" && playerName.trim().length > 0 ? playerName.split(" ")[0] : "Player";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#2177e4] via-[#1555bd] to-[#092256] overflow-hidden px-0 sm:px-2",
		"data-reference-asset": TREASURE_MAZE_REFERENCE_ASSET,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sr-only",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Treasure Maze Escape — Find the Treasure & Win!" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Player" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Full" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "More Games" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Daily Rewards" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Spin & Win" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Score" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rewards" })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-[940px] aspect-[1264/848] max-h-full rounded-[10px] sm:rounded-[20px] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.68)] border border-sky-300/35 sm:border-2 sm:border-sky-300/35 select-none",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: MAZE_BACKDROP_SRC,
					alt: "Treasure Maze Escape Menu",
					draggable: false,
					className: "absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-none absolute inset-0 overflow-hidden",
					"aria-hidden": "true",
					children: [
						!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-[20%] left-[10%] w-[26%] h-[135%] bg-gradient-to-b from-amber-100/35 via-yellow-100/15 to-transparent blur-md animate-maze-sunbeam" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute -top-[20%] left-[44%] w-[22%] h-[135%] bg-gradient-to-b from-white/30 via-amber-100/12 to-transparent blur-md animate-maze-sunbeam",
							style: { animationDelay: "2.2s" }
						})] }),
						!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-[15.2%] left-[9.8%] w-[5.4%] h-[4.5%] origin-left animate-maze-flag-wave opacity-45 mix-blend-screen",
							style: { background: "radial-gradient(circle, rgba(254,240,138,0.55) 0%, transparent 70%)" }
						}),
						!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute left-[79%] top-[43%] w-[21%] h-[36%]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 rounded-full bg-gradient-radial from-amber-200/55 via-yellow-300/25 to-transparent blur-md animate-maze-chest-rays" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 180 180",
								className: "relative w-full h-full animate-maze-chest-rays mix-blend-screen",
								style: { transformOrigin: "55% 78%" },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
										points: "98,142 28,22 68,14",
										fill: "#fef08a",
										opacity: "0.48"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
										points: "98,142 84,8 122,12",
										fill: "#fde047",
										opacity: "0.55"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
										points: "98,142 140,26 172,56",
										fill: "#fef08a",
										opacity: "0.42"
									})
								]
							})]
						}),
						!reducedMotion && MAGICAL_PARTICLES.map((sp, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute rounded-full animate-maze-sparkle",
							style: {
								top: sp.top,
								left: sp.left,
								width: `${sp.size}px`,
								height: `${sp.size}px`,
								backgroundColor: sp.color,
								boxShadow: `0 0 10px ${sp.color}`,
								animationDelay: sp.delay
							}
						}, idx))
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-none absolute inset-0 z-10",
					"aria-hidden": "true",
					children: [FLOATING_COINS.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute",
						style: {
							left: c.left,
							top: c.top,
							width: c.width
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: MAZE_COIN_SPRITE_SRC,
							alt: "",
							draggable: false,
							className: `w-full h-auto drop-shadow-[0_4px_10px_rgba(120,53,15,0.45)] ${!reducedMotion ? "animate-maze-coin-spin" : ""}`,
							style: { animationDelay: c.delay }
						}), c.showSparkles && !reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute -top-[10%] -right-[8%] w-[36%] h-[36%] animate-maze-sparkle-twinkle",
							style: { animationDelay: c.delay },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 24 24",
								className: "w-full h-full",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z",
									fill: "#fffbeb"
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute bottom-[4%] -left-[8%] w-[26%] h-[26%] animate-maze-sparkle-twinkle",
							style: { animationDelay: "0.95s" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 24 24",
								className: "w-full h-full",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z",
									fill: "#fef08a"
								})
							})
						})] })]
					}, `coin_${idx}`)), FLOATING_DIAMONDS.map((d, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `absolute ${!reducedMotion ? "animate-maze-diamond-glow" : ""}`,
						style: {
							left: d.left,
							top: d.top,
							width: d.width,
							animationDelay: d.delay
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -inset-2 rounded-full bg-gradient-to-tr from-fuchsia-500/45 via-cyan-300/35 to-amber-300/30 blur-md" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: MAZE_DIAMOND_SPRITE_SRC,
							alt: "",
							draggable: false,
							className: "relative w-full h-auto"
						})]
					}, `diamond_${idx}`))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-none absolute inset-0 z-20",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `absolute left-[22.5%] top-[76%] w-[15%] h-[5.2%] rounded-full bg-sky-200/70 blur-[3px] border border-white/60 ${!reducedMotion ? "animate-maze-boy-shadow" : ""}` }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `absolute left-[11.5%] top-[10.5%] w-[34%] aspect-[361/512] ${!reducedMotion ? "animate-maze-boy-jump" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: MAZE_BOY_SPRITE_SRC,
									alt: "",
									draggable: false,
									className: `absolute inset-0 w-full h-full object-contain ${!reducedMotion ? "animate-maze-boy-arm-back" : ""}`,
									style: {
										clipPath: "polygon(0% 42%, 34% 42%, 34% 63%, 0% 63%)",
										transformOrigin: "33% 47%"
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: MAZE_BOY_SPRITE_SRC,
									alt: "",
									draggable: false,
									className: `absolute inset-0 w-full h-full object-contain ${!reducedMotion ? "animate-maze-boy-leg-back" : ""}`,
									style: {
										clipPath: "polygon(4% 64%, 47% 64%, 44% 92%, 4% 92%)",
										transformOrigin: "45% 68%"
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: MAZE_BOY_SPRITE_SRC,
									alt: "Adventurer Boy",
									draggable: false,
									className: "absolute inset-0 w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.35)]",
									style: { clipPath: "polygon(16% 0%, 100% 0%, 100% 42%, 71% 43%, 71% 62%, 100% 62%, 100% 66%, 30% 66%, 30% 44%, 14% 44%)" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: MAZE_BOY_SPRITE_SRC,
									alt: "",
									draggable: false,
									className: `absolute inset-0 w-full h-full object-contain ${!reducedMotion ? "animate-maze-boy-leg-front" : ""}`,
									style: {
										clipPath: "polygon(30% 64%, 82% 64%, 82% 100%, 30% 100%)",
										transformOrigin: "52% 67%"
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: MAZE_BOY_SPRITE_SRC,
									alt: "",
									draggable: false,
									className: `absolute inset-0 w-full h-full object-contain ${!reducedMotion ? "animate-maze-boy-arm-front" : ""}`,
									style: {
										clipPath: "polygon(69% 41%, 100% 41%, 100% 63%, 69% 63%)",
										transformOrigin: "72% 52%"
									}
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `absolute left-[32.6%] top-[53.2%] w-[17.8%] aspect-[457/512] ${!reducedMotion ? "animate-maze-cat-jump" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: MAZE_CAT_SPRITE_SRC,
									alt: "",
									draggable: false,
									className: `absolute inset-0 w-full h-full object-contain ${!reducedMotion ? "animate-maze-cat-tail" : ""}`,
									style: {
										clipPath: "polygon(0% 33%, 23% 33%, 21% 63%, 0% 65%)",
										transformOrigin: "21% 57%"
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: MAZE_CAT_SPRITE_SRC,
									alt: "Cute Tabby Cat",
									draggable: false,
									className: "absolute inset-0 w-full h-full object-contain drop-shadow-[0_5px_10px_rgba(15,23,42,0.35)]",
									style: { clipPath: "polygon(20% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 65%, 21% 63%, 23% 33%, 20% 31%)" }
								}),
								!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute left-[39.5%] top-[30.5%] w-[19.5%] h-[18.5%] rounded-full animate-maze-cat-blink overflow-hidden",
									style: {
										transformOrigin: "50% 10%",
										background: "linear-gradient(180deg, #f59e0b 0%, #ea580c 82%, #7c2d12 100%)",
										boxShadow: "inset 0 -2px 0 #7c2d12"
									}
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute left-[62.2%] top-[30%] w-[17.5%] h-[18%] rounded-full animate-maze-cat-blink overflow-hidden",
									style: {
										transformOrigin: "50% 10%",
										background: "linear-gradient(180deg, #f59e0b 0%, #ea580c 82%, #7c2d12 100%)",
										boxShadow: "inset 0 -2px 0 #7c2d12"
									}
								})] })
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-0 z-30",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 1.4,
							topPct: 1.6,
							widthPct: 27.2,
							heightPct: 14,
							roundedClass: "rounded-full",
							label: `Player Profile (${displayName}) — Best Score ${bestScore}`,
							onClick: onOpenLevels,
							children: (bestScore > 0 || displayName !== "Player") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pointer-events-none absolute left-[35%] right-[5%] top-[13%] bottom-[14%] rounded-full flex flex-col justify-center pl-[4%] text-left leading-none",
								style: { background: "linear-gradient(180deg, #5218bf 0%, #3d0c9b 58%, #28056d 100%)" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[clamp(9px,1.45vw,13.5px)] font-black text-white tracking-tight truncate drop-shadow",
									children: displayName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-0.5 mt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#fde047] text-[clamp(9px,1.35vw,12px)] leading-none",
										children: "★"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[clamp(9px,1.45vw,13.5px)] font-black text-[#fde047] tabular-nums drop-shadow",
										children: bestScore.toLocaleString()
									})]
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 36,
							topPct: 1.8,
							widthPct: 21.6,
							heightPct: 9.5,
							roundedClass: "rounded-full",
							label: `Coins ${coins} — Watch Ad for Bonus`,
							onClick: onOpenCoinsBonus,
							children: coins > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute left-[28%] right-[25%] top-[14%] bottom-[14%] rounded-full bg-gradient-to-b from-[#0b2e6e] to-[#081f4f] flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[clamp(9px,1.45vw,14px)] font-black text-white tabular-nums drop-shadow",
									children: coins.toLocaleString()
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 71.4,
							topPct: 1.8,
							widthPct: 18.8,
							heightPct: 9.5,
							roundedClass: "rounded-full",
							label: `Hearts ${heartsLabel} Full — Game Rules`,
							onClick: onOpenRules
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 91.2,
							topPct: 1.6,
							widthPct: 7.5,
							heightPct: 11,
							roundedClass: "rounded-full",
							label: "Game Settings",
							onClick: onOpenSettings
						}),
						!reducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pointer-events-none absolute left-[54.0%] top-[56.6%] w-[32.6%] h-[20.6%] rounded-full bg-gradient-to-r from-lime-300/65 via-emerald-300/75 to-yellow-200/65 blur-md animate-maze-play-aura",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 54.6,
							topPct: 57.6,
							widthPct: 31.4,
							heightPct: 18.6,
							roundedClass: "rounded-full",
							label: "Play Treasure Maze Escape",
							onClick: onPlay,
							className: !reducedMotion ? "animate-maze-play-pulse" : ""
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 3.5,
							topPct: 81.5,
							widthPct: 15.4,
							heightPct: 17.3,
							roundedClass: "rounded-[18px]",
							label: "More Games",
							onClick: onMoreGames
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 21.7,
							topPct: 81.5,
							widthPct: 15.5,
							heightPct: 17.3,
							roundedClass: "rounded-[18px]",
							label: "Daily Rewards",
							onClick: onDailyRewards
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 40.9,
							topPct: 81.5,
							widthPct: 15.6,
							heightPct: 17.3,
							roundedClass: "rounded-[18px]",
							label: "Spin & Win",
							onClick: onSpinAndWin
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 61.9,
							topPct: 81.5,
							widthPct: 15.5,
							heightPct: 17.3,
							roundedClass: "rounded-[18px]",
							label: "Score",
							onClick: onOpenScore
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackdropCutoutButton, {
							leftPct: 81.1,
							topPct: 81.5,
							widthPct: 15.4,
							heightPct: 17.3,
							roundedClass: "rounded-[18px]",
							label: "Rewards",
							onClick: onOpenRewards
						})
					]
				})
			]
		})]
	});
};
// src/components/TreasureMazeGameModal.tsx
var GAMEPLAY_ART_SRC = "/assets/aistudio/Treasure_Maze_Escape_Adventure_d8eb6bec.png";
function getMidnightCountdownString(now = /* @__PURE__ */ new Date()) {
	const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
	const diffSec = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1e3));
	const h = Math.floor(diffSec / 3600);
	const m = Math.floor(diffSec % 3600 / 60);
	const s = diffSec % 60;
	return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
var TreasureMazeGameModal = ({ isOpen, onClose, userUid, userEmail = null, userName = "Explorer", hasAdFree = false, reducedMotion = false, gameTasks = [], onClaimGameTask, onGameProgressEvent, onNonCashRewardGranted, onVerifiedRewardedAd }) => {
	const [profile, setProfile] = (0, import_react.useState)(() => loadTreasureMazeProfile(userUid));
	const [screen, setScreen] = (0, import_react.useState)("menu");
	const [subModal, setSubModal] = (0, import_react.useState)(null);
	const [playState, setPlayState] = (0, import_react.useState)(null);
	const [countdown, setCountdown] = (0, import_react.useState)(() => getMidnightCountdownString());
	const [toastMsg, setToastMsg] = (0, import_react.useState)(null);
	const [rewardBurst, setRewardBurst] = (0, import_react.useState)(null);
	const [adBusy, setAdBusy] = (0, import_react.useState)(false);
	const [adFeedback, setAdFeedback] = (0, import_react.useState)(null);
	const [skipAdFeedback, setSkipAdFeedback] = (0, import_react.useState)(null);
	const [hintsRemaining, setHintsRemaining] = (0, import_react.useState)(1);
	const [hintPath, setHintPath] = (0, import_react.useState)(null);
	const [stepAnimKey, setStepAnimKey] = (0, import_react.useState)(0);
	const [scoreBumpKey, setScoreBumpKey] = (0, import_react.useState)(0);
	const [coinBumpKey, setCoinBumpKey] = (0, import_react.useState)(0);
	const [doorUnlockFlash, setDoorUnlockFlash] = (0, import_react.useState)(false);
	const [chestOpenFlashId, setChestOpenFlashId] = (0, import_react.useState)(null);
	const [levelTransitioning, setLevelTransitioning] = (0, import_react.useState)(false);
	const [pickupCallout, setPickupCallout] = (0, import_react.useState)(null);
	const [spinAngle, setSpinAngle] = (0, import_react.useState)(0);
	const [spinningWheel, setSpinningWheel] = (0, import_react.useState)(false);
	const sessionWinsRef = (0, import_react.useRef)(0);
	const touchStartRef = (0, import_react.useRef)(null);
	const toastTimerRef = (0, import_react.useRef)(null);
	const audioCtxRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setProfile(loadTreasureMazeProfile(userUid));
	}, [userUid]);
	(0, import_react.useEffect)(() => {
		saveTreasureMazeProfile(userUid, profile);
	}, [profile, userUid]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		setCountdown(getMidnightCountdownString());
		const id = setInterval(() => {
			setCountdown(getMidnightCountdownString());
		}, 1e3);
		return () => clearInterval(id);
	}, [isOpen]);
	const effectiveReducedMotion = profile.settings.reducedMotionOverride !== null ? profile.settings.reducedMotionOverride : reducedMotion;
	const showToast = (0, import_react.useCallback)((msg) => {
		setToastMsg(msg);
		if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
		toastTimerRef.current = setTimeout(() => setToastMsg(null), 3200);
	}, []);
	const triggerBurst = (0, import_react.useCallback)((label) => {
		setRewardBurst({
			label,
			id: Date.now()
		});
		setTimeout(() => setRewardBurst(null), 1500);
	}, []);
	const showPickupCallout = (0, import_react.useCallback)((text) => {
		const id = Date.now();
		setPickupCallout({
			text,
			id
		});
		setTimeout(() => {
			setPickupCallout((prev) => prev?.id === id ? null : prev);
		}, 950);
	}, []);
	const playTone = (0, import_react.useCallback)((freq, duration = .08, type = "sine", gainVal = .06) => {
		if (!profile.settings.soundEnabled || typeof window === "undefined") return;
		try {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return;
			if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
			const ctx = audioCtxRef.current;
			if (ctx.state === "suspended") ctx.resume();
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = type;
			osc.frequency.setValueAtTime(freq, ctx.currentTime);
			gain.gain.setValueAtTime(gainVal, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start();
			osc.stop(ctx.currentTime + duration);
		} catch {}
	}, [profile.settings.soundEnabled]);
	const mazeTasks = (0, import_react.useMemo)(() => gameTasks.filter((t) => t.gameId === "treasure_maze"), [gameTasks]);
	const activeMenuTask = (0, import_react.useMemo)(() => {
		const primary = mazeTasks.find((t) => t.id === "maze_complete_3_daily");
		if (primary && primary.status !== "claimed") return primary;
		return mazeTasks.find((t) => t.status === "ready_to_claim") || mazeTasks.find((t) => t.status === "in_progress") || primary || {
			id: "maze_complete_3_daily",
			gameId: "treasure_maze",
			gameName: "Treasure Maze Escape",
			gameEmoji: "🗝️",
			cadence: "daily",
			isNew: true,
			title: "Complete 3 Mazes",
			instructions: "Escape 3 Treasure Mazes today.",
			currentProgress: Math.min(3, profile.totalMazesCompleted),
			targetProgress: 3,
			rewardPoints: 50,
			periodKey: getLocalDateKey(),
			deterministicTxId: `game_task_maze_complete_3_daily_${getLocalDateKey()}`,
			status: "in_progress",
			supportsBonusAd: true
		};
	}, [mazeTasks, profile.totalMazesCompleted]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		if (screen === "menu" || subModal === "levels") adMobManager.preloadAllFormats();
	}, [
		isOpen,
		screen,
		subModal
	]);
	const startMazeLevel = (0, import_react.useCallback)((levelNumber, isDailyChallenge = false) => {
		const today = getLocalDateKey();
		const state = createMazeLevelState(levelNumber, {
			isDailyChallenge,
			dailyDateKey: isDailyChallenge ? today : void 0
		});
		setLevelTransitioning(true);
		setPlayState(state);
		setHintsRemaining(1);
		setHintPath(null);
		setDoorUnlockFlash(false);
		setChestOpenFlashId(null);
		setSkipAdFeedback(null);
		setSubModal(null);
		setScreen("play");
		playTone(520, .09, "triangle", .07);
		setTimeout(() => setLevelTransitioning(false), 200);
	}, [playTone]);
	const handleMove = (0, import_react.useCallback)((dir) => {
		if (!playState || playState.status !== "playing") return;
		const outcome = movePlayer(playState, dir);
		setPlayState(outcome.nextState);
		if (!outcome.moved) {
			playTone(170, .06, "square", .03);
			return;
		}
		setHintPath(null);
		setStepAnimKey((k) => k + 1);
		if (outcome.nextState.score > playState.score) setScoreBumpKey((k) => k + 1);
		if (outcome.nextState.coinsEarnedInRun > playState.coinsEarnedInRun) setCoinBumpKey((k) => k + 1);
		if (outcome.collectedKey) {
			playTone(880, .14, "triangle", .08);
			if (profile.settings.vibrationEnabled) hapticService.selection();
			onGameProgressEvent?.({
				gameId: "treasure_maze",
				type: "key_collected",
				count: 1
			});
			if (outcome.doorJustUnlocked) {
				setDoorUnlockFlash(true);
				onGameProgressEvent?.({
					gameId: "treasure_maze",
					type: "door_unlocked",
					count: 1
				});
				showPickupCallout("🗝️ Door Unlocked!");
				showToast("🗝️ Key Found! Exit Door & Treasure Chest Unlocked!");
			} else {
				showPickupCallout("🗝️ +1 Key");
				showToast("🗝️ Golden Key Collected!");
			}
		} else if (outcome.openedChest) {
			playTone(988, .16, "triangle", .09);
			if (profile.settings.vibrationEnabled) hapticService.success();
			setChestOpenFlashId(outcome.openedChest.id);
			onGameProgressEvent?.({
				gameId: "treasure_maze",
				type: "chest_unlocked",
				count: 1
			});
			showPickupCallout(`+${outcome.openedChest.bonusCoins} Chest Coins!`);
			showToast(`🧰 Chest Opened! +${outcome.openedChest.bonusCoins} Coins`);
		} else if (outcome.blockedByLockedChest) {
			playTone(210, .12, "sawtooth", .05);
			showToast(outcome.nextState.lastEventMessage || "Collect all Keys first to open Chest!");
		} else if (outcome.collectedGem) {
			playTone(760, .09, "sine", .06);
			onGameProgressEvent?.({
				gameId: "treasure_maze",
				type: "gem_collected",
				count: 1
			});
			showPickupCallout(`💎 +${outcome.collectedGem.points}`);
			showToast(`💎 Purple Gem +${outcome.collectedGem.points} Score!`);
		} else if (outcome.collectedCoin) {
			playTone(690, .07, "sine", .05);
			showPickupCallout("+Coins");
			onGameProgressEvent?.({
				gameId: "treasure_maze",
				type: "coin_collected",
				count: 1
			});
		} else if (outcome.blockedByLockedExit) {
			playTone(220, .12, "sawtooth", .05);
			showToast(outcome.nextState.lastEventMessage || "Find all Golden Keys first!");
		} else playTone(340, .03, "sine", .025);
		if (outcome.collectedKey || outcome.openedChest || outcome.collectedGem) setProfile((prev) => ({
			...prev,
			totalKeysCollected: prev.totalKeysCollected + (outcome.collectedKey ? 1 : 0),
			totalChestsUnlocked: prev.totalChestsUnlocked + (outcome.openedChest ? 1 : 0),
			totalGemsCollected: prev.totalGemsCollected + (outcome.collectedGem ? 1 : 0)
		}));
		if (outcome.completedMaze) {
			const wonState = outcome.nextState;
			const stars = calculateMazeStars(wonState.moves, wonState.parMoves);
			const today = getLocalDateKey();
			playTone(1046, .25, "triangle", .1);
			if (profile.settings.vibrationEnabled) hapticService.heavy();
			sessionWinsRef.current += 1;
			setProfile((prev) => {
				const prevStars = prev.levelStars[wonState.levelNumber] || 0;
				const prevLvlBest = prev.levelBestScores[wonState.levelNumber] || 0;
				const draft = {
					...prev,
					coins: prev.coins + wonState.coinsEarnedInRun,
					bestScore: Math.max(prev.bestScore, wonState.score),
					lastScore: wonState.score,
					currentLevel: wonState.levelNumber,
					activityXpEarned: (prev.activityXpEarned || 0) + wonState.coinsEarnedInRun,
					highestUnlockedLevel: wonState.isDailyChallenge ? prev.highestUnlockedLevel : Math.min(120, Math.max(prev.highestUnlockedLevel, wonState.levelNumber + 1)),
					levelStars: wonState.isDailyChallenge ? prev.levelStars : {
						...prev.levelStars,
						[wonState.levelNumber]: Math.max(prevStars, stars)
					},
					levelBestScores: wonState.isDailyChallenge ? prev.levelBestScores : {
						...prev.levelBestScores,
						[wonState.levelNumber]: Math.max(prevLvlBest, wonState.score)
					},
					totalMazesCompleted: prev.totalMazesCompleted + 1,
					dailyChallengeCompletedDate: wonState.isDailyChallenge ? today : prev.dailyChallengeCompletedDate
				};
				const achSync = syncAchievementsFromProfile(draft);
				if (achSync.newlyUnlockedCoins > 0) triggerBurst(`+${achSync.newlyUnlockedCoins} Coins (${achSync.newlyUnlockedNames[0]})`);
				return {
					...draft,
					coins: draft.coins + achSync.newlyUnlockedCoins,
					achievements: achSync.achievements
				};
			});
			onGameProgressEvent?.({
				gameId: "treasure_maze",
				type: "maze_completed",
				levelNumber: wonState.levelNumber,
				score: wonState.score,
				stars,
				isDaily: wonState.isDailyChallenge
			});
			triggerBurst(`+${wonState.coinsEarnedInRun} Maze Coins`);
			maybeShowMazeLevelInterstitial(sessionWinsRef.current, userEmail);
		}
	}, [
		onGameProgressEvent,
		playState,
		playTone,
		profile.settings.vibrationEnabled,
		showToast,
		showPickupCallout,
		triggerBurst,
		userEmail
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || screen !== "play" || subModal !== null) return;
		const onKeyDown = (e) => {
			if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
				e.preventDefault();
				handleMove("up");
			} else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
				e.preventDefault();
				handleMove("down");
			} else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
				e.preventDefault();
				handleMove("left");
			} else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
				e.preventDefault();
				handleMove("right");
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		handleMove,
		isOpen,
		screen,
		subModal
	]);
	const handleAdGatedBonusClaim = async (mode) => {
		if (adBusy) return;
		setAdBusy(true);
		setAdFeedback(null);
		try {
			const nonce = `maze_${mode}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
			const res = await executeAdGatedMazeBonusClaim({
				uid: userUid,
				mode,
				adNonce: nonce
			});
			setProfile(res.updatedProfile);
			if (!res.granted) {
				setAdFeedback({
					tone: "error",
					text: res.message || "No ad is available right now. Please try again shortly."
				});
				return;
			}
			if (onVerifiedRewardedAd) onVerifiedRewardedAd({
				txId: res.ledgerResult?.txId || nonce,
				format: "rewarded",
				placement: `treasure_maze_${mode}`,
				sdkVerified: true,
				adStatus: "reward_earned"
			});
			playTone(988, .2, "triangle", .09);
			if (profile.settings.vibrationEnabled) hapticService.success();
			setAdFeedback({
				tone: "success",
				text: res.message
			});
			triggerBurst(`+${res.coinsGranted} Coins & +${res.xpGranted} XP`);
			onNonCashRewardGranted?.();
		} finally {
			setAdBusy(false);
		}
	};
	const handleWatchAdForExtraMoves = async () => {
		if (!playState || adBusy) return;
		setAdBusy(true);
		setAdFeedback(null);
		try {
			const res = await showTreasureMazeRewardedAd({
				placement: "extra_moves_rescue",
				adNonce: `maze_rescue_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
				uid: userUid
			});
			if (res.status !== "reward_earned" || !res.sdkVerified) {
				showToast(res.message || "No ad is available right now. Please try again shortly.");
				return;
			}
			if (res.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
				txId: res.txId,
				format: "rewarded",
				placement: "treasure_maze_extra_moves_rescue",
				sdkVerified: true,
				adStatus: "reward_earned"
			});
			setPlayState(grantExtraMazeMoves(playState, 14));
			showToast("+14 Extra Moves unlocked!");
		} finally {
			setAdBusy(false);
		}
	};
	const handleRevealHint = async () => {
		if (!playState || playState.status !== "playing" || adBusy) return;
		const pathHint = getMazeHintPath(playState);
		if (!pathHint.targetTile) return;
		if (hintsRemaining > 0) {
			setHintsRemaining((h) => Math.max(0, h - 1));
			setHintPath(pathHint);
			playTone(740, .1, "triangle", .07);
			const label = pathHint.targetKind === "key" ? "Golden Key path highlighted!" : pathHint.targetKind === "chest" ? "Treasure Chest path highlighted!" : "Exit Door path highlighted!";
			showToast(`💡 ${label}`);
			return;
		}
		setAdBusy(true);
		try {
			const res = await showTreasureMazeRewardedAd({
				placement: "maze_hint_reveal",
				adNonce: `maze_hint_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
				uid: userUid
			});
			if (res.status === "reward_earned" && res.sdkVerified) {
				if (res.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
					txId: res.txId,
					format: "rewarded",
					placement: "treasure_maze_hint_reveal",
					sdkVerified: true,
					adStatus: "reward_earned"
				});
				setHintPath(pathHint);
				playTone(740, .1, "triangle", .07);
				showToast("💡 Compass Hint unlocked via Rewarded Ad!");
			} else showToast(res.message || "No ad is available right now. Please try again shortly.");
		} finally {
			setAdBusy(false);
		}
	};
	const handleConfirmSkipLevelWithAd = async () => {
		if (!playState || adBusy) return;
		if (playState.levelNumber >= 120) {
			setSkipAdFeedback("You are already on the final Maze level!");
			return;
		}
		setAdBusy(true);
		setSkipAdFeedback(null);
		try {
			const res = await showTreasureMazeRewardedAd({
				placement: "skip_level",
				adNonce: `maze_skip_${playState.levelNumber}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
				uid: userUid
			});
			if (res.status !== "reward_earned" || !res.sdkVerified) {
				setSkipAdFeedback("Ad could not be completed. Level was NOT skipped.");
				return;
			}
			if (res.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
				txId: res.txId,
				format: "rewarded",
				placement: "treasure_maze_skip_level",
				sdkVerified: true,
				adStatus: "reward_earned"
			});
			const nextLvl = Math.min(120, playState.levelNumber + 1);
			setProfile((prev) => ({
				...prev,
				highestUnlockedLevel: Math.max(prev.highestUnlockedLevel, nextLvl)
			}));
			playTone(940, .18, "triangle", .08);
			if (profile.settings.vibrationEnabled) hapticService.success();
			startMazeLevel(nextLvl);
			showToast(`Skipped to Level ${nextLvl}!`);
		} finally {
			setAdBusy(false);
		}
	};
	if (!isOpen) return null;
	const todayKey = getLocalDateKey();
	const isDailyRewardClaimed = profile.dailyRewardClaimedDate === todayKey;
	const bonusAdsUsedToday = profile.bonusAdsDateKey === todayKey ? profile.bonusAdsWatchedToday : 0;
	const leaderboardEntries = buildMazeLeaderboard(profile, userName);
	const totalStars = getTotalStarsEarned(profile);
	const taskProgressPct = Math.min(100, Math.round(activeMenuTask.currentProgress / Math.max(1, activeMenuTask.targetProgress) * 100));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-[#050824] flex items-center justify-center overflow-hidden select-none",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Treasure Maze Escape",
		children: [
			toastMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed top-4 inset-x-0 z-[90] flex justify-center px-4 pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-xs bg-[#17093f]/95 text-white text-xs font-extrabold px-4 py-2.5 rounded-2xl shadow-xl border border-[#8e7aff]/70 text-center animate-fadeIn",
					children: toastMsg
				})
			}),
			rewardBurst && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed top-20 inset-x-0 z-[95] flex justify-center pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300 text-[#280b5e] font-black text-xs shadow-[0_0_24px_rgba(251,191,36,0.85)] border-2 border-white animate-badge-pop flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-[#4318a8]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: rewardBurst.label })]
				})
			}, rewardBurst.id),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: screen === "menu" ? "w-full h-full relative flex flex-col overflow-hidden" : "w-full max-w-[430px] h-full max-h-[932px] relative flex flex-col overflow-hidden bg-gradient-to-b from-[#07153f] via-[#131854] to-[#1a0f44] shadow-[0_0_50px_rgba(0,0,0,0.85)]",
				children: [
					screen === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TreasureMazeAnimatedMenuScene, {
						playerName: userName,
						bestScore: profile.bestScore,
						coins: profile.coins,
						heartsLabel: "5",
						reducedMotion: effectiveReducedMotion,
						onPlay: () => startMazeLevel(profile.highestUnlockedLevel),
						onOpenLevels: () => setSubModal("levels"),
						onOpenCoinsBonus: () => {
							setAdFeedback(null);
							setSubModal("bonus_ad");
						},
						onOpenRules: () => setSubModal("rules"),
						onOpenSettings: () => setSubModal("settings"),
						onMoreGames: onClose,
						onDailyRewards: () => {
							setAdFeedback(null);
							setSubModal("bonus_ad");
						},
						onSpinAndWin: () => {
							setAdFeedback(null);
							setSubModal("spin_win");
						},
						onOpenScore: () => setSubModal("leaderboard"),
						onOpenRewards: () => setSubModal("achievements")
					}),
					screen === "play" && playState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `relative flex-1 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#06133a] via-[#131854] to-[#1a0d47] text-white transition-opacity duration-200 ${levelTransitioning ? "opacity-65" : "opacity-100"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute inset-x-0 bottom-0 h-[6.5%] z-0 opacity-95",
								style: {
									backgroundImage: `url('${GAMEPLAY_ART_SRC}')`,
									backgroundSize: "100% auto",
									backgroundPosition: "50% 99.5%",
									backgroundRepeat: "no-repeat"
								}
							}),
							!effectiveReducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute bottom-[1.5%] left-[4%] w-16 h-16 rounded-full bg-fuchsia-400/30 blur-xl animate-maze-crystal z-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute bottom-[1.5%] right-[4%] w-16 h-16 rounded-full bg-cyan-400/30 blur-xl animate-maze-crystal z-0",
								style: { animationDelay: "1.1s" },
								"aria-hidden": "true"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-20 px-2.5 pt-2 pb-1 flex items-center justify-between gap-1.5 bg-gradient-to-b from-[#081542] to-[#0a1647]/95",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSubModal("pause"),
										"aria-label": "Pause Game",
										className: "relative w-10 h-10 rounded-full bg-gradient-to-b from-[#8b4dff] via-[#5a22d4] to-[#34108c] border-2 border-[#b794ff] shadow-[0_3px_10px_rgba(0,0,0,0.65),inset_0_2px_2px_rgba(255,255,255,0.5)] flex items-center justify-center shrink-0 active:scale-90 transition-transform duration-150",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4 text-white fill-white drop-shadow" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl bg-gradient-to-b from-[#331a88] via-[#210f61] to-[#160845] border border-[#7c6ef8] px-2.5 py-1 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.45)] min-w-[66px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[9.5px] font-bold text-white/90 leading-none",
											children: "Level"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[13px] font-black text-[#ffe047] leading-tight tabular-nums mt-0.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]",
											children: playState.isDailyChallenge ? "Daily" : `${playState.levelNumber} / ${playState.levelNumber <= 30 ? 30 : 120}`
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `rounded-xl bg-gradient-to-b from-[#331a88] via-[#210f61] to-[#160845] border border-[#7c6ef8] px-2 py-1 flex items-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.45)] min-w-[78px] ${scoreBumpKey > 0 && !effectiveReducedMotion ? "animate-maze-counter-bump" : ""}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
											viewBox: "0 0 24 24",
											className: "w-6 h-6 shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]",
											"aria-hidden": "true",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
												points: "12,1.5 15.1,8.1 22.3,9 17,14 18.4,21.2 12,17.7 5.6,21.2 7,14 1.7,9 8.9,8.1",
												fill: "#fbbf24",
												stroke: "#fef08a",
												strokeWidth: "1.2"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
												points: "12,3 14.5,8.4 12,12 9.5,8.4",
												fill: "#fef08a",
												opacity: "0.7"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "leading-tight text-center flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[9.5px] font-bold text-white/90 leading-none",
												children: "Score"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[13px] font-black text-white tabular-nums leading-tight mt-0.5",
												children: playState.score.toLocaleString()
											})]
										})]
									}, `score_${scoreBumpKey}`),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `rounded-xl bg-gradient-to-b from-[#331a88] via-[#210f61] to-[#160845] border border-[#7c6ef8] px-2 py-1 flex items-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.45)] min-w-[78px] ${coinBumpKey > 0 && !effectiveReducedMotion ? "animate-maze-counter-bump" : ""}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
											viewBox: "0 0 24 24",
											className: "w-6 h-6 shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]",
											"aria-hidden": "true",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx: "12",
													cy: "12",
													r: "10.2",
													fill: "#f59e0b",
													stroke: "#fef08a",
													strokeWidth: "1.4"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx: "12",
													cy: "12",
													r: "7.4",
													fill: "#fbbf24",
													stroke: "#d97706",
													strokeWidth: "1"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
													points: "12,6.2 13.7,10.2 18,10.7 14.7,13.6 15.6,17.8 12,15.6 8.4,17.8 9.3,13.6 6,10.7 10.3,10.2",
													fill: "#fef08a"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "leading-tight text-center flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[9.5px] font-bold text-white/90 leading-none",
												children: "Coins"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[13px] font-black text-white tabular-nums leading-tight mt-0.5",
												children: playState.coinsEarnedInRun.toLocaleString()
											})]
										})]
									}, `coins_${coinBumpKey}`),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "px-1 py-1 flex items-center gap-1.5 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
											viewBox: "0 0 24 24",
											className: "w-6 h-6 drop-shadow-[0_2px_4px_rgba(225,29,72,0.7)]",
											"aria-hidden": "true",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
												fill: "#ef4444",
												stroke: "#fda4af",
												strokeWidth: "1.2"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
												cx: "8",
												cy: "7.5",
												rx: "2",
												ry: "1.1",
												transform: "rotate(-25 8 7.5)",
												fill: "#ffe4e6",
												opacity: "0.7"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[15px] font-black text-white tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]",
											children: playState.hearts
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative w-full aspect-[941/295] shrink-0 z-10 overflow-hidden",
								style: {
									backgroundImage: `url('${GAMEPLAY_ART_SRC}')`,
									backgroundSize: "100% auto",
									backgroundPosition: "50% 9.2%",
									backgroundRepeat: "no-repeat"
								},
								children: !effectiveReducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pointer-events-none absolute top-[18%] left-[25%] w-[9%] h-[42%] rounded-full bg-amber-300/35 blur-md animate-maze-key-glow",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pointer-events-none absolute top-[32%] right-[6%] w-[16%] h-[50%] rounded-full bg-amber-300/30 blur-lg animate-maze-chest-glow",
									"aria-hidden": "true"
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-10 flex-1 flex flex-col items-center justify-center px-2.5 py-1 min-h-0",
								onTouchStart: (e) => {
									const t = e.touches[0];
									touchStartRef.current = {
										x: t.clientX,
										y: t.clientY
									};
								},
								onTouchEnd: (e) => {
									if (!touchStartRef.current) return;
									const t = e.changedTouches[0];
									const dx = t.clientX - touchStartRef.current.x;
									const dy = t.clientY - touchStartRef.current.y;
									touchStartRef.current = null;
									if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
									if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? "right" : "left");
									else handleMove(dy > 0 ? "down" : "up");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative w-full max-w-[392px] aspect-square p-2.5 rounded-[18px] bg-gradient-to-b from-[#9483c4] via-[#68559a] to-[#41306e] border-2 border-[#b4a3e2] shadow-[0_14px_34px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.38)]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pointer-events-none absolute -top-1.5 left-7 w-7 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[-6deg] z-10",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pointer-events-none absolute -top-1.5 right-7 w-7 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[6deg] z-10",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pointer-events-none absolute -bottom-1.5 left-8 w-8 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[5deg] z-10",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pointer-events-none absolute -bottom-1.5 right-8 w-8 h-2.5 rounded-full bg-emerald-500/85 border border-emerald-200/40 rotate-[-5deg] z-10",
											"aria-hidden": "true"
										}),
										pickupCallout && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `pointer-events-none absolute -top-3 inset-x-0 z-30 flex justify-center ${!effectiveReducedMotion ? "animate-float-up-points" : ""}`,
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "px-3 py-0.5 rounded-full bg-gradient-to-b from-[#ffe96e] to-[#f59e0b] text-[#3a1200] font-black text-xs border border-white shadow-lg",
												children: pickupCallout.text
											})
										}, pickupCallout.id),
										[
											"-top-2.5 -left-2.5",
											"-top-2.5 -right-2.5",
											"-bottom-2.5 -left-2.5",
											"-bottom-2.5 -right-2.5"
										].map((pos, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `pointer-events-none absolute ${pos} w-8 h-8 z-20 flex items-center justify-center ${!effectiveReducedMotion ? "animate-maze-crystal" : ""}`,
											style: { animationDelay: `${idx * .45}s` },
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
												viewBox: "0 0 32 32",
												className: "w-8 h-8 drop-shadow-[0_0_10px_rgba(232,121,249,0.95)]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
														points: "16,2 28,11 23,28 9,28 4,11",
														fill: "url(#cornerGemGrad)",
														stroke: "#fae8ff",
														strokeWidth: "1.6"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
														points: "16,2 28,11 16,15 4,11",
														fill: "#f5d0fe",
														opacity: "0.72"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
														points: "16,15 23,28 9,28",
														fill: "#9333ea",
														opacity: "0.6"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
														id: "cornerGemGrad",
														x1: "0",
														y1: "0",
														x2: "0",
														y2: "1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
																offset: "0%",
																stopColor: "#f5d0fe"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
																offset: "50%",
																stopColor: "#d946ef"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
																offset: "100%",
																stopColor: "#6b21a8"
															})
														]
													}) })
												]
											})
										}, idx)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative w-full h-full rounded-xl overflow-hidden bg-[#221156] grid gap-[1.5px] p-[1.5px] shadow-[inset_0_3px_10px_rgba(0,0,0,0.65)]",
											style: {
												gridTemplateColumns: `repeat(${playState.cols}, minmax(0, 1fr))`,
												gridTemplateRows: `repeat(${playState.rows}, minmax(0, 1fr))`
											},
											children: [playState.grid.map((rowArr, r) => rowArr.map((tile, c) => {
												const keyObj = playState.keys.find((k) => !k.collected && k.row === r && k.col === c);
												const chestObj = playState.chests.find((ch) => ch.row === r && ch.col === c);
												const coinObj = playState.coins.find((cn) => !cn.collected && cn.row === r && cn.col === c);
												const gemObj = playState.gems.find((g) => !g.collected && g.row === r && g.col === c);
												const isExit = playState.exit.row === r && playState.exit.col === c;
												const exitUnlocked = playState.keysCollected >= playState.keysRequired;
												const isHintStep = hintPath?.nextStepTile?.row === r && hintPath?.nextStepTile?.col === c;
												const isHintTarget = hintPath?.targetTile?.row === r && hintPath?.targetTile?.col === c;
												const hasMossAccent = tile === "wall" && (r === 0 || c === 0 || r === playState.rows - 1 || c === playState.cols - 1) && (r + c) % 3 === 0;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: tile === "wall" || playState.status !== "playing",
													onClick: () => {
														const dir = getStepDirectionTowardTile(playState, r, c);
														if (dir) handleMove(dir);
													},
													className: `relative rounded-[4px] flex items-center justify-center transition-colors ${tile === "wall" ? "cursor-default border-t-2 border-t-[#b8a7e5]/55 border-l border-l-white/15 border-b-2 border-b-[#2c1c54] shadow-[inset_0_-2px_4px_rgba(0,0,0,0.4)] overflow-hidden" : "cursor-pointer active:brightness-125 border border-[#43298f]/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]"} ${isHintStep || isHintTarget ? `ring-2 ring-amber-300 z-10 ${!effectiveReducedMotion ? "animate-maze-hint-pulse" : ""}` : ""}`,
													style: { background: tile === "wall" ? `linear-gradient(180deg, #8b78be 0%, ${playState.chapter.wallColor} 45%, #3d2c6b 100%)` : isExit && exitUnlocked ? "radial-gradient(circle, #fbbf24 0%, #065f46 85%)" : `linear-gradient(145deg, ${playState.chapter.floorColor} 0%, #1c0d49 100%)` },
													"aria-label": `Row ${r + 1} Column ${c + 1} ${tile}`,
													children: [
														tile === "wall" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "pointer-events-none absolute inset-x-1 top-1/2 h-[1px] bg-black/25",
																"aria-hidden": "true"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "pointer-events-none absolute top-0 bottom-1/2 left-1/2 w-[1px] bg-black/20",
																"aria-hidden": "true"
															}),
															hasMossAccent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "pointer-events-none absolute top-0 left-0 w-3 h-2 rounded-br-full bg-emerald-500/85 border-r border-b border-emerald-200/45",
																"aria-hidden": "true"
															})
														] }),
														isExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `flex items-center justify-center w-[92%] h-[92%] ${doorUnlockFlash && !effectiveReducedMotion ? "animate-maze-door-unlock" : ""}`,
															title: exitUnlocked ? "Exit Unlocked!" : "Locked Exit Door",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
																viewBox: "0 0 36 36",
																className: "w-full h-full drop-shadow-[0_2px_6px_rgba(251,191,36,0.6)]",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
																		points: "8,35 28,35 24,29 12,29",
																		fill: "#fde047",
																		opacity: exitUnlocked ? "0.85" : "0.45"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																		d: "M5 32V16a13 13 0 0126 0v16H5z",
																		fill: "#9b89c8",
																		stroke: "#e9d8fd",
																		strokeWidth: "1.3"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																		d: "M8 31V17a10 10 0 0120 0v14H8z",
																		fill: exitUnlocked ? "#fde047" : "#92400e",
																		stroke: "#78350f",
																		strokeWidth: "1.2"
																	}),
																	!exitUnlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																			d: "M14 9v22M22 9v22",
																			stroke: "#78350f",
																			strokeWidth: "1",
																			opacity: "0.65"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																			x: "13",
																			y: "17",
																			width: "10",
																			height: "8",
																			rx: "1.8",
																			fill: "#facc15",
																			stroke: "#78350f",
																			strokeWidth: "1.2"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																			d: "M15 17v-2.4a3 3 0 016 0V17",
																			fill: "none",
																			stroke: "#fef08a",
																			strokeWidth: "2"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																			cx: "18",
																			cy: "20.8",
																			r: "1.2",
																			fill: "#78350f"
																		})
																	] }),
																	exitUnlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																		cx: "18",
																		cy: "19",
																		r: "5",
																		fill: "#fffbeb",
																		opacity: "0.95"
																	})
																]
															})
														}),
														keyObj && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `w-[88%] h-[88%] flex items-center justify-center drop-shadow-[0_0_7px_rgba(253,224,71,0.85)] ${!effectiveReducedMotion ? "animate-maze-key-glow" : ""}`,
															title: "Wooden Key Crate — Collect Golden Key",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
																viewBox: "0 0 36 36",
																className: "w-full h-full",
																"aria-hidden": "true",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																		x: "4",
																		y: "6",
																		width: "28",
																		height: "24",
																		rx: "2.5",
																		fill: "#b45309",
																		stroke: "#f59e0b",
																		strokeWidth: "1.5"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																		x: "7",
																		y: "9",
																		width: "22",
																		height: "18",
																		fill: "#d97706",
																		stroke: "#92400e",
																		strokeWidth: "1.2"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																		x1: "7",
																		y1: "9",
																		x2: "29",
																		y2: "27",
																		stroke: "#92400e",
																		strokeWidth: "2.4"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																		x1: "29",
																		y1: "9",
																		x2: "7",
																		y2: "27",
																		stroke: "#b45309",
																		strokeWidth: "2.2"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																		cx: "26",
																		cy: "10",
																		r: "3",
																		fill: "#fef08a",
																		opacity: "0.9"
																	})
																]
															})
														}),
														chestObj && !keyObj && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `w-[92%] h-[92%] flex items-center justify-center ${chestOpenFlashId === chestObj.id && !effectiveReducedMotion ? "animate-maze-chest-open" : !chestObj.opened && !effectiveReducedMotion ? "animate-maze-chest-glow" : ""}`,
															title: chestObj.opened ? "Opened Treasure Chest" : exitUnlocked ? "Unlocked Treasure Chest — Step to Open!" : "Locked Chest — Collect Keys First",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
																viewBox: "0 0 38 38",
																className: "w-full h-full drop-shadow-[0_0_8px_rgba(251,191,36,0.75)]",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																		d: chestObj.opened || exitUnlocked ? "M6 15c0-6 5-10 13-10s13 4 13 10H6z" : "M6 17c0-5 5-8 13-8s13 3 13 8H6z",
																		fill: "#b45309",
																		stroke: "#fde047",
																		strokeWidth: "1.6"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
																		cx: "19",
																		cy: "17",
																		rx: "11",
																		ry: "3.8",
																		fill: "#fde047"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																		cx: "14",
																		cy: "16",
																		r: "2.2",
																		fill: "#f59e0b"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																		cx: "19",
																		cy: "15",
																		r: "2.4",
																		fill: "#fef08a"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																		cx: "24",
																		cy: "16",
																		r: "2.1",
																		fill: "#ec4899"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																		x: "5",
																		y: "17",
																		width: "28",
																		height: "15",
																		rx: "2.5",
																		fill: chestObj.opened ? "#fbbf24" : "#b91c1c",
																		stroke: "#fde047",
																		strokeWidth: "1.8"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																		d: "M12 17v15M26 17v15",
																		stroke: "#fde047",
																		strokeWidth: "1.6"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																		x: "16.5",
																		y: "16",
																		width: "5",
																		height: "6.5",
																		rx: "1",
																		fill: "#fef08a",
																		stroke: "#92400e",
																		strokeWidth: "0.9"
																	})
																]
															})
														}),
														gemObj && !keyObj && !chestObj && !isExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `w-[76%] h-[76%] flex items-center justify-center ${!effectiveReducedMotion ? "animate-maze-gem-pulse" : ""}`,
															title: "Purple Crystal Gem",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
																viewBox: "0 0 28 28",
																className: "w-full h-full drop-shadow-[0_0_8px_rgba(217,70,239,0.95)]",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
																		points: "14,1.5 25,10.5 19.5,26 8.5,26 3,10.5",
																		fill: "#d946ef",
																		stroke: "#fae8ff",
																		strokeWidth: "1.5"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
																		points: "14,1.5 25,10.5 14,14.5 3,10.5",
																		fill: "#f5d0fe",
																		opacity: "0.78"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
																		points: "14,14.5 19.5,26 8.5,26",
																		fill: "#9333ea",
																		opacity: "0.65"
																	})
																]
															})
														}),
														coinObj && !keyObj && !chestObj && !gemObj && !isExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `w-[68%] h-[68%] rounded-full bg-gradient-to-b from-[#fff28a] via-[#ffbe1a] to-[#d97706] border-2 border-[#fff7c2] shadow-[0_0_8px_rgba(250,204,21,0.85)] flex items-center justify-center ${!effectiveReducedMotion ? "animate-maze-coin-float" : ""}`,
															title: "Gold Coin",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 text-[#9a4800] fill-[#fff7c2]" })
														})
													]
												}, `${r}-${c}`);
											})), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "pointer-events-none absolute top-0 left-0 z-20 flex items-center justify-center",
												style: {
													width: `${100 / playState.cols}%`,
													height: `${100 / playState.rows}%`,
													transform: `translate3d(${playState.player.col * 100}%, ${playState.player.row * 100}%, 0)`,
													transition: effectiveReducedMotion ? "none" : "transform 140ms cubic-bezier(0.22, 1, 0.36, 1)",
													willChange: "transform"
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute w-[90%] h-[42%] bottom-[5%] rounded-full border-2 border-cyan-300 bg-cyan-400/30 shadow-[0_0_14px_rgba(34,211,238,0.95)] ${!effectiveReducedMotion ? "animate-maze-player-ring" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `relative z-10 w-[88%] h-[88%] flex items-center justify-center ${stepAnimKey > 0 && !effectiveReducedMotion ? "animate-maze-explorer-hop" : ""}`,
													style: { transform: playState.facing === "left" ? "scaleX(-1)" : "scaleX(1)" },
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
														viewBox: "0 0 36 36",
														className: "w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M10.5 14c-1.5 3-1 6.5 0.5 8h14c1.5-1.5 2-5 0.5-8z",
																fill: "#7c2d12"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
																cx: "18",
																cy: "10.2",
																rx: "11.5",
																ry: "3.2",
																fill: "#d97706",
																stroke: "#fef3c7",
																strokeWidth: "1"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M11 10.2a7 6 0 0114 0H11z",
																fill: "#f59e0b"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																x: "11.5",
																y: "8.8",
																width: "13",
																height: "2",
																fill: "#7c2d12"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "18",
																cy: "16",
																r: "5",
																fill: "#fed7aa"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "16.4",
																cy: "15.8",
																r: "0.9",
																fill: "#451a03"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																cx: "19.8",
																cy: "15.8",
																r: "0.9",
																fill: "#451a03"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M16.8 18c0.7 0.7 1.7 0.7 2.4 0",
																fill: "none",
																stroke: "#9a3412",
																strokeWidth: "0.9",
																strokeLinecap: "round"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M12.5 21.5h11l1.5 7.5h-14l1.5-7.5z",
																fill: "#fef3c7",
																stroke: "#b45309",
																strokeWidth: "1"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																d: "M13 20.5h10l-1.5 2.7h-7L13 20.5z",
																fill: "#ef4444"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																x: "13",
																y: "29",
																width: "4",
																height: "3.5",
																rx: "1",
																fill: "#78350f"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
																x: "19",
																y: "29",
																width: "4",
																height: "3.5",
																rx: "1",
																fill: "#78350f"
															})
														]
													})
												}, `hop_${stepAnimKey}`)]
											})]
										})
									]
								}), playState.status !== "playing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0 z-30 bg-[#090424]/85 backdrop-blur-xs flex items-center justify-center p-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full max-w-xs rounded-3xl border-2 border-[#8c7aff] bg-gradient-to-b from-[#4922a3] via-[#2c126a] to-[#1a0944] p-5 text-center shadow-2xl space-y-3 animate-badge-pop",
										children: playState.status === "won" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex justify-center gap-1.5",
												children: [
													1,
													2,
													3
												].map((idx) => {
													const earned = calculateMazeStars(playState.moves, playState.parMoves) >= idx;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-8 h-8 ${earned ? "text-amber-300 fill-amber-300 drop-shadow" : "text-purple-700"}` }, idx);
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xl font-black text-white",
												children: "Maze Escaped!"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-purple-200 font-semibold",
												children: [
													"Score:",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "text-amber-300",
														children: playState.score.toLocaleString()
													}),
													" ",
													"• +",
													playState.coinsEarnedInRun,
													" Maze Coins"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-emerald-200 bg-emerald-950/50 border border-emerald-400/40 rounded-xl py-1.5 px-2",
												children: "Non-Cash In-Game Progress Saved & Daily Tasks Updated"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2 pt-1",
												children: [!playState.isDailyChallenge && playState.levelNumber < 120 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => startMazeLevel(playState.levelNumber + 1),
													className: "w-full py-3 rounded-full bg-gradient-to-b from-[#ffe86b] to-[#eb8500] border-2 border-[#fff3a6] text-[#2e1065] font-black text-sm shadow-md active:scale-95 transition-transform",
													children: [
														"Next Level (",
														playState.levelNumber + 1,
														") →"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-2 gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => startMazeLevel(playState.levelNumber, playState.isDailyChallenge),
														className: "py-2.5 rounded-full bg-[#3f1d96] border border-[#8e7eff] text-white font-bold text-xs active:scale-95",
														children: "Replay"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															setScreen("menu");
															setPlayState(null);
														},
														className: "py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs active:scale-95",
														children: "Menu"
													})]
												})]
											})
										] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
													viewBox: "0 0 40 40",
													className: "w-11 h-11 drop-shadow",
													"aria-hidden": "true",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
															x: "10",
															y: "5",
															width: "20",
															height: "3.5",
															rx: "1.5",
															fill: "#fde047"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
															x: "10",
															y: "31.5",
															width: "20",
															height: "3.5",
															rx: "1.5",
															fill: "#fde047"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
															d: "M12.5 8.5h15c0 6-4.5 9.5-7.5 11.5 3 2 7.5 5.5 7.5 11.5h-15c0-6 4.5-9.5 7.5-11.5-3-2-7.5-5.5-7.5-11.5z",
															fill: "#312e81",
															stroke: "#fef08a",
															strokeWidth: "1.8"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
															d: "M15 29h10c-1-3.5-3.2-5.5-5-6.5-1.8 1-4 3-5 6.5z",
															fill: "#fbbf24"
														})
													]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-lg font-black text-white",
												children: "Out of Moves!"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-purple-200",
												children: "Watch a short Rewarded Ad for +14 Extra Moves or restart this level."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: adBusy,
												onClick: () => void handleWatchAdForExtraMoves(),
												className: "w-full py-3 rounded-full bg-gradient-to-b from-[#45c4ff] to-[#1251de] border-2 border-[#9ee6ff] text-white font-black text-xs shadow-md active:scale-95 disabled:opacity-60",
												children: adBusy ? "Waiting for AdMob..." : "Watch Ad (+14 Extra Moves)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => startMazeLevel(playState.levelNumber, playState.isDailyChallenge),
													className: "py-2.5 rounded-full bg-[#3f1d96] border border-[#8e7eff] text-white font-bold text-xs active:scale-95",
													children: "Restart"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setScreen("menu");
														setPlayState(null);
													},
													className: "py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs active:scale-95",
													children: "Menu"
												})]
											})
										] })
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-20 px-2.5 pb-4 pt-1.5 grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => startMazeLevel(playState.levelNumber, playState.isDailyChallenge),
										className: "h-[46px] rounded-full bg-gradient-to-b from-[#7a3eff] via-[#4a1cb8] to-[#2b0b73] border-2 border-[#b19cff] shadow-[0_6px_14px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.45)] flex items-center justify-center gap-1.5 px-2 active:scale-95 transition-transform duration-150",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gamepad2, { className: "w-5 h-5 text-white shrink-0 drop-shadow" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[13px] font-black text-white truncate drop-shadow",
											children: "Restart"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: adBusy || playState.status !== "playing",
										onClick: () => void handleRevealHint(),
										className: "relative h-[46px] rounded-full bg-gradient-to-b from-[#7a3eff] via-[#4a1cb8] to-[#2b0b73] border-2 border-[#b19cff] shadow-[0_6px_14px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.45)] flex items-center justify-center gap-1.5 px-2 active:scale-95 transition-transform duration-150 disabled:opacity-55",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { className: "w-5 h-5 text-amber-300 fill-amber-300 shrink-0 drop-shadow-[0_0_5px_rgba(253,224,71,0.8)]" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[13px] font-black text-white truncate drop-shadow",
												children: "Hint"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute -top-1.5 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-600 border border-white text-white font-black text-[10px] flex items-center justify-center shadow",
												children: hintsRemaining > 0 ? hintsRemaining : "AD"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: adBusy || playState.status !== "playing",
										onClick: () => {
											setSkipAdFeedback(null);
											setSubModal("skip_ad");
										},
										className: "relative h-[46px] rounded-full bg-gradient-to-b from-[#7a3eff] via-[#4a1cb8] to-[#2b0b73] border-2 border-[#b19cff] shadow-[0_6px_14px_rgba(4,2,20,0.88),inset_0_2px_2px_rgba(255,255,255,0.45)] flex items-center justify-center gap-1 px-2 active:scale-95 transition-transform duration-150 disabled:opacity-55",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FastForward, { className: "w-4 h-4 text-white fill-white shrink-0 drop-shadow" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[12px] font-black text-white truncate drop-shadow",
												children: "Skip Level"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute -top-1.5 -right-1 px-1.5 h-4 rounded-full bg-red-600 border border-white text-white font-black text-[9px] flex items-center justify-center shadow",
												children: "AD"
											})
										]
									})
								]
							})
						]
					}),
					subModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 z-[70] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full max-w-[390px] max-h-[84vh] rounded-3xl border-2 border-[#7e6eff] bg-gradient-to-b from-[#3f1d91] via-[#281062] to-[#190845] text-white flex flex-col overflow-hidden shadow-2xl animate-fadeIn",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-4 py-3 border-b border-[#6d5ae6]/50 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-base font-black text-amber-300",
									children: [
										subModal === "rules" && "Game Rules & Rewards",
										subModal === "leaderboard" && "Maze Leaderboard",
										subModal === "achievements" && "Achievements & Rewards",
										subModal === "bonus_ad" && "Daily Reward & Ad Bonus",
										subModal === "spin_win" && "Spin & Win + Daily Tasks",
										subModal === "settings" && "Game Settings",
										subModal === "levels" && `Select Level (120+ Mazes)`,
										subModal === "pause" && "Game Paused",
										subModal === "skip_ad" && "Skip Level via Rewarded Ad"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: adBusy,
									onClick: () => setSubModal(null),
									className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-50",
									"aria-label": "Close",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 overflow-y-auto p-4 space-y-3 text-xs",
								children: [
									subModal === "rules" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#1b0a47] border border-[#6852d8]/60 p-3 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-amber-300 text-sm",
												children: "How to Play Treasure Maze Escape"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-purple-100 leading-relaxed",
												children: "1. Swipe, tap tiles, or use the D-Pad / Arrow keys to guide the Explorer through ancient stone mazes."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-purple-100 leading-relaxed",
												children: [
													"2. Collect every 🗝️ ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Golden Key" }),
													" to unlock both the locked 🧰 ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Treasure Chests" }),
													" and the glowing Exit Door."
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-purple-100 leading-relaxed",
												children: "3. Gather 🪙 Gold Coins & 💎 Purple Gems along the way, then open unlocked Chests for bonus Maze Coins and higher Leaderboard scores!"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-purple-100 leading-relaxed",
												children: [
													"4. Escape within par moves to earn ⭐⭐⭐ 3 Stars across ",
													120,
													"+ chapters."
												]
											})
										]
									}) }),
									subModal === "leaderboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-[#1b0a47] border border-[#6852d8]/60 p-3 flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-purple-200 font-bold",
												children: "Your Stats"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-sm font-black text-amber-300",
												children: ["Best Score: ", profile.bestScore.toLocaleString()]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-right",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-purple-200 font-bold",
													children: "Total Stars"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-sm font-black text-white",
													children: ["⭐ ", totalStars]
												})]
											})]
										}), leaderboardEntries.map((entry, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `rounded-2xl px-3 py-2.5 border flex items-center justify-between ${entry.isCurrentUser ? "bg-gradient-to-r from-[#582ac4] to-[#3b1b8d] border-amber-300" : "bg-[#1a0a45] border-[#5f4ac7]/60"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "w-6 h-6 rounded-full bg-white/15 flex items-center justify-center font-black text-[11px] text-amber-300",
													children: ["#", idx + 1]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-black text-white",
													children: [
														entry.playerName,
														" ",
														entry.isCurrentUser ? "(You)" : ""
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-purple-200",
													children: [
														entry.mazesWon,
														" Mazes • ⭐ ",
														entry.stars
													]
												})] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-amber-300 tabular-nums text-sm",
												children: entry.bestScore.toLocaleString()
											})]
										}, `${entry.playerName}_${idx}`))]
									}),
									subModal === "achievements" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										children: profile.achievements.map((ach) => {
											const pct = Math.min(100, Math.round(ach.progress / Math.max(1, ach.target) * 100));
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `rounded-2xl p-3 border space-y-1.5 ${ach.unlocked ? "bg-emerald-950/40 border-emerald-400/70" : "bg-[#1a0a45] border-[#5e4ac7]/60"}`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "font-black text-white flex items-center gap-1.5",
															children: [ach.unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4 text-amber-300" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-purple-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ach.title })]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[11px] font-black text-amber-300",
															children: [
																"+",
																ach.rewardCoins,
																" Coins"
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-purple-200",
														children: ach.description
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-2 rounded-full bg-[#10052c] overflow-hidden",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: `h-full rounded-full ${ach.unlocked ? "bg-emerald-400" : "bg-amber-400"}`,
															style: { width: `${pct}%` }
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[10px] font-bold text-purple-200 text-right tabular-nums",
														children: [
															ach.progress,
															" / ",
															ach.target
														]
													})
												]
											}, ach.id);
										})
									}),
									subModal === "bonus_ad" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											adFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `rounded-2xl p-3 border flex items-start gap-2 ${adFeedback.tone === "success" ? "bg-emerald-950/70 border-emerald-400 text-emerald-100" : "bg-rose-950/70 border-rose-400 text-rose-100"}`,
												children: [adFeedback.tone === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-300 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-300 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "leading-snug font-semibold",
													children: adFeedback.text
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl bg-[#1c0a4a] border border-amber-300/60 p-3.5 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-black text-sm text-amber-300",
															children: "Today’s Daily Maze Reward"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-black text-white",
															children: [
																"+",
																50,
																" Coins"
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-purple-100 leading-relaxed",
														children: [
															"Watch 1 short Rewarded Video Ad completely to unlock +",
															50,
															" Treasure Coins & +",
															25,
															" Non-Cash Daily XP. If the ad is closed early or fails, 0 points are granted."
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: isDailyRewardClaimed || adBusy,
														onClick: () => void handleAdGatedBonusClaim("daily_reward"),
														className: `w-full py-2.5 rounded-full font-black text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 ${isDailyRewardClaimed ? "bg-emerald-800/70 border border-emerald-400/50 text-emerald-200 cursor-not-allowed" : "bg-gradient-to-b from-[#ffe96e] to-[#e68300] border border-[#fff4ad] text-[#280b5e] disabled:opacity-60"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adBusy ? "Waiting for AdMob Reward..." : isDailyRewardClaimed ? "Daily Reward Claimed Today" : adFeedback?.tone === "error" ? "Retry Watch Ad & Claim Daily Reward" : "Watch Ad & Claim Daily Reward" })]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl bg-[#1c0a4a] border border-sky-400/60 p-3.5 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-black text-sm text-sky-300",
															children: "Watch Ad & Earn Bonus"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-black text-white",
															children: [
																"+",
																60,
																" Coins"
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-purple-100 leading-relaxed",
														children: [
															"Opt in to watch a Google AdMob Rewarded Video for +",
															60,
															" Treasure Coins & +",
															20,
															" Non-Cash Activity XP (",
															bonusAdsUsedToday,
															"/",
															5,
															" today)."
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: adBusy || bonusAdsUsedToday >= 5,
														onClick: () => void handleAdGatedBonusClaim("watch_ad_bonus"),
														className: "w-full py-2.5 rounded-full bg-gradient-to-b from-[#55cbff] to-[#0e4ee0] border border-[#a1e6ff] text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-55",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adBusy ? "Waiting for AdMob Reward..." : bonusAdsUsedToday >= 5 ? "Daily Bonus Ad Limit Reached" : adFeedback?.tone === "error" ? "Retry Watch Ad for Bonus" : "Watch Ad & Earn Bonus" })]
													})
												]
											})
										]
									}),
									subModal === "spin_win" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											adFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `rounded-2xl p-3 border flex items-start gap-2 ${adFeedback.tone === "success" ? "bg-emerald-950/70 border-emerald-400 text-emerald-100" : "bg-rose-950/70 border-rose-400 text-rose-100"}`,
												children: [adFeedback.tone === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-300 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-300 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "leading-snug font-semibold",
													children: adFeedback.text
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl bg-[#1c0a4a] border border-pink-400/60 p-4 flex flex-col items-center gap-3 text-center",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "relative w-36 h-36 flex items-center justify-center",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-2 z-10 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[16px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
															viewBox: "0 0 120 120",
															className: "w-full h-full drop-shadow-xl",
															style: {
																transform: `rotate(${spinAngle}deg)`,
																transition: effectiveReducedMotion ? "none" : "transform 1.4s cubic-bezier(0.16, 1, 0.3, 1)"
															},
															"aria-hidden": "true",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "60",
																	cy: "60",
																	r: "56",
																	fill: "#fde047",
																	stroke: "#ffffff",
																	strokeWidth: "3"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M60 60 L60 8 A52 52 0 0 1 105 34 Z",
																	fill: "#ec4899"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M60 60 L105 34 A52 52 0 0 1 105 86 Z",
																	fill: "#38bdf8"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M60 60 L105 86 A52 52 0 0 1 60 112 Z",
																	fill: "#22c55e"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M60 60 L60 112 A52 52 0 0 1 15 86 Z",
																	fill: "#f97316"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M60 60 L15 86 A52 52 0 0 1 15 34 Z",
																	fill: "#8b5cf6"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
																	d: "M60 60 L15 34 A52 52 0 0 1 60 8 Z",
																	fill: "#eab308"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																	cx: "60",
																	cy: "60",
																	r: "14",
																	fill: "#fde047",
																	stroke: "#78350f",
																	strokeWidth: "2.5"
																})
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-purple-100 leading-relaxed",
														children: [
															"Watch a verified Rewarded Ad to spin for",
															" ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
																className: "text-amber-300",
																children: [
																	"+",
																	60,
																	" Maze Coins"
																]
															}),
															" ",
															"& ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
																className: "text-sky-300",
																children: [
																	"+",
																	20,
																	" Non-Cash XP"
																]
															}),
															" (",
															bonusAdsUsedToday,
															"/",
															5,
															" today)."
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: adBusy || spinningWheel || bonusAdsUsedToday >= 5,
														onClick: async () => {
															setSpinningWheel(true);
															setSpinAngle((prev) => prev + 720 + Math.floor(Math.random() * 240));
															await handleAdGatedBonusClaim("watch_ad_bonus");
															setSpinningWheel(false);
														},
														className: "w-full py-2.5 rounded-full bg-gradient-to-b from-[#f472b6] to-[#be185d] border border-[#fbcfe8] text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform disabled:opacity-55",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adBusy || spinningWheel ? "Verifying AdMob Spin..." : bonusAdsUsedToday >= 5 ? "Daily Spin Limit Reached" : "Watch Ad & Spin Wheel" })]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl bg-[#1b0a47] border border-[#6852d8]/70 p-3 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-black text-white text-sm",
															children: "Daily Tasks"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[11px] font-bold text-amber-300 tabular-nums",
															children: ["Reset in: ", countdown]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-bold text-purple-100",
														children: activeMenuTask.title
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "h-4 rounded-full bg-[#10052e] border border-[#654cd0] relative overflow-hidden flex items-center justify-center",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#2fe859] to-[#11b538] transition-all duration-300",
															style: { width: `${taskProgressPct}%` }
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "relative z-10 text-[10px] font-black text-white tabular-nums",
															children: [
																activeMenuTask.currentProgress,
																" / ",
																activeMenuTask.targetProgress
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex justify-end",
														children: activeMenuTask.status === "ready_to_claim" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => onClaimGameTask?.(activeMenuTask.id),
															className: "px-4 py-1.5 rounded-full bg-emerald-500 text-white font-black text-xs active:scale-95",
															children: ["Claim +", activeMenuTask.rewardPoints]
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => startMazeLevel(profile.highestUnlockedLevel),
															className: "px-4 py-1.5 rounded-full bg-sky-500 text-white font-black text-xs active:scale-95",
															children: "Play Level"
														})
													})
												]
											})
										]
									}),
									subModal === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setProfile((p) => ({
													...p,
													settings: {
														...p.settings,
														soundEnabled: !p.settings.soundEnabled
													}
												})),
												className: "w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3.5 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold text-white",
													children: "Sound Effects"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-3 py-1 rounded-full font-black text-[11px] ${profile.settings.soundEnabled ? "bg-emerald-500 text-white" : "bg-purple-900 text-purple-300"}`,
													children: profile.settings.soundEnabled ? "ON" : "OFF"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setProfile((p) => ({
													...p,
													settings: {
														...p.settings,
														vibrationEnabled: !p.settings.vibrationEnabled
													}
												})),
												className: "w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3.5 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold text-white",
													children: "Haptic Vibration"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-3 py-1 rounded-full font-black text-[11px] ${profile.settings.vibrationEnabled ? "bg-emerald-500 text-white" : "bg-purple-900 text-purple-300"}`,
													children: profile.settings.vibrationEnabled ? "ON" : "OFF"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setProfile((p) => ({
													...p,
													settings: {
														...p.settings,
														reducedMotionOverride: !effectiveReducedMotion
													}
												})),
												className: "w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3.5 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold text-white",
													children: "Reduced Motion"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-3 py-1 rounded-full font-black text-[11px] ${effectiveReducedMotion ? "bg-amber-400 text-[#280b5e]" : "bg-purple-900 text-purple-300"}`,
													children: effectiveReducedMotion ? "ON" : "OFF"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl bg-[#16083a] border border-purple-500/30 p-3 text-[11px] text-purple-200",
												children: [
													"Mazes Completed: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile.totalMazesCompleted }),
													" • Keys Found:",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile.totalKeysCollected }),
													" • Chests Unlocked:",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile.totalChestsUnlocked }),
													" • Non-Cash XP:",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: (profile.activityXpEarned ?? 0).toLocaleString() })
												]
											})
										]
									}),
									subModal === "levels" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => startMazeLevel(profile.highestUnlockedLevel, true),
												className: "w-full rounded-2xl bg-gradient-to-r from-[#582cc4] to-[#2e1473] border border-amber-300/80 p-3 flex items-center justify-between active:scale-95 transition-transform",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-left",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-black text-amber-300 text-sm",
														children: "Today’s Daily Maze Challenge"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[11px] text-purple-100",
														children: profile.dailyChallengeCompletedDate === todayKey ? "Completed today! Play again for practice" : "Special daily 11×11 puzzle — counts toward Daily Tasks!"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-3 py-1.5 rounded-full bg-amber-300 text-[#280b5e] font-black text-xs shrink-0",
													children: "Play"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-5 gap-2",
												children: Array.from({ length: 120 }, (_, idx) => idx + 1).map((lvl) => {
													const unlocked = lvl <= profile.highestUnlockedLevel;
													const stars = profile.levelStars[lvl] || 0;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: !unlocked,
														onClick: () => startMazeLevel(lvl),
														className: `rounded-xl py-2 px-1 border flex flex-col items-center justify-center transition-transform ${unlocked ? "bg-[#3d1c8d] border-[#8b7bff] text-white active:scale-90" : "bg-[#16083a] border-purple-900/60 text-purple-500 cursor-not-allowed"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-black text-xs",
															children: lvl
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-amber-300 leading-none mt-0.5",
															children: unlocked ? "★".repeat(stars) || "Play" : "🔒"
														})]
													}, lvl);
												})
											}),
											screen !== "play" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-4 pt-3 border-t border-[#6d5ae6]/50",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
													placement: "games",
													variant: "adaptive_banner",
													userEmail,
													hasAdFree
												})
											})
										]
									}),
									subModal === "pause" && playState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setSubModal(null),
												className: "w-full py-3 rounded-full bg-gradient-to-b from-[#ffe86b] to-[#eb8500] border border-[#fff4ad] text-[#280b5e] font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-[#280b5e]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Resume Level ", playState.levelNumber] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => startMazeLevel(playState.levelNumber, playState.isDailyChallenge),
												className: "w-full py-2.5 rounded-full bg-[#3d1c8d] border border-[#8b7bff] text-white font-bold text-xs active:scale-95",
												children: "Restart Level"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setProfile((p) => ({
													...p,
													settings: {
														...p.settings,
														soundEnabled: !p.settings.soundEnabled
													}
												})),
												className: "w-full rounded-2xl bg-[#1b0a48] border border-[#6a54de]/60 p-3 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-white flex items-center gap-2",
													children: [profile.settings.soundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-cyan-300" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-purple-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sound Effects" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-amber-300",
													children: profile.settings.soundEnabled ? "ON" : "OFF"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setScreen("menu");
													setPlayState(null);
													setSubModal(null);
												},
												className: "w-full py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Maze Menu" })]
											})
										]
									}),
									subModal === "skip_ad" && playState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [
											skipAdFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl p-3 border bg-rose-950/75 border-rose-400 text-rose-100 flex items-start gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-300 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "leading-snug font-semibold",
													children: skipAdFeedback
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl bg-[#1c0a4a] border border-sky-400/60 p-3.5 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-black text-sm text-amber-300",
														children: [
															"Skip Level ",
															playState.levelNumber,
															"?"
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-purple-100 leading-relaxed",
														children: [
															"Watch 1 voluntary Google AdMob Rewarded Video Ad completely to unlock and jump directly to Level",
															" ",
															Math.min(120, playState.levelNumber + 1),
															"."
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-purple-200 leading-relaxed",
														children: [
															"• AdMob Rewarded Ads never grant cash or withdrawable wallet points.",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															"• If the ad is closed early or fails to load, the level is NOT skipped."
														]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: adBusy,
												onClick: () => void handleConfirmSkipLevelWithAd(),
												className: "w-full py-3 rounded-full bg-gradient-to-b from-[#55cbff] to-[#0e4ee0] border border-[#a1e6ff] text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-55",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: adBusy ? "Loading & Verifying AdMob Ad..." : skipAdFeedback ? "Retry Watch Ad to Skip Level" : "Watch Ad & Skip Level" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: adBusy,
												onClick: () => setSubModal(null),
												className: "w-full py-2.5 rounded-full bg-[#240e5c] border border-[#6e5ae0] text-purple-100 font-bold text-xs active:scale-95",
												children: ["Keep Playing Level ", playState.levelNumber]
											})
										]
									})
								]
							})]
						})
					})
				]
			})
		]
	});
};
export { TreasureMazeGameModal };

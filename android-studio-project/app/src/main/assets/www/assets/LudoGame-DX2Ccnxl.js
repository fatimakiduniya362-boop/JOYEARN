import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { B as SlidersHorizontal, I as Sparkles, M as Star, Rn as ChevronRight, S as Trophy, T as Trash2, a as WifiOff, at as Play, c as VolumeX, et as RotateCcw, fr as ArrowLeft, l as Volume2, t as Zap } from "./vendor-ui-JvhZ-o4O.js";
import { en as adMobManager, nn as soundService, r as AdBannerSlot } from "./index-jklvJBEf.js";
// src/services/ludoEngine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var TRACK_COORDS = [
	[6, 0],
	[6, 1],
	[6, 2],
	[6, 3],
	[6, 4],
	[6, 5],
	[5, 6],
	[4, 6],
	[3, 6],
	[2, 6],
	[1, 6],
	[0, 6],
	[0, 7],
	[0, 8],
	[1, 8],
	[2, 8],
	[3, 8],
	[4, 8],
	[5, 8],
	[6, 9],
	[6, 10],
	[6, 11],
	[6, 12],
	[6, 13],
	[6, 14],
	[7, 14],
	[8, 14],
	[8, 13],
	[8, 12],
	[8, 11],
	[8, 10],
	[8, 9],
	[9, 8],
	[10, 8],
	[11, 8],
	[12, 8],
	[13, 8],
	[14, 8],
	[14, 7],
	[14, 6],
	[13, 6],
	[12, 6],
	[11, 6],
	[10, 6],
	[9, 6],
	[8, 5],
	[8, 4],
	[8, 3],
	[8, 2],
	[8, 1],
	[8, 0],
	[7, 0]
];
var SAFE_INDICES = /* @__PURE__ */ new Set([
	1,
	9,
	14,
	22,
	27,
	35,
	40,
	48
]);
var START_INDICES = {
	red: 1,
	green: 14,
	yellow: 27,
	blue: 40
};
var HOME_RUNWAYS = {
	red: [
		[7, 1],
		[7, 2],
		[7, 3],
		[7, 4],
		[7, 5]
	],
	green: [
		[1, 7],
		[2, 7],
		[3, 7],
		[4, 7],
		[5, 7]
	],
	yellow: [
		[7, 13],
		[7, 12],
		[7, 11],
		[7, 10],
		[7, 9]
	],
	blue: [
		[13, 7],
		[12, 7],
		[11, 7],
		[10, 7],
		[9, 7]
	]
};
var YARD_TOKEN_SVG_COORDS = {
	red: [
		[200, 200],
		[400, 200],
		[200, 400],
		[400, 400]
	],
	green: [
		[1100, 200],
		[1300, 200],
		[1100, 400],
		[1300, 400]
	],
	yellow: [
		[1100, 1100],
		[1300, 1100],
		[1100, 1300],
		[1300, 1300]
	],
	blue: [
		[200, 1100],
		[400, 1100],
		[200, 1300],
		[400, 1300]
	]
};
var HOME_FINISH_SLOTS = {
	red: [
		[638, 700],
		[638, 800],
		[674, 730],
		[674, 770]
	],
	green: [
		[700, 638],
		[800, 638],
		[730, 674],
		[770, 674]
	],
	yellow: [
		[862, 700],
		[862, 800],
		[826, 730],
		[826, 770]
	],
	blue: [
		[700, 862],
		[800, 862],
		[730, 826],
		[770, 826]
	]
};
var COLOR_LABELS_EN = {
	red: "Red",
	green: "Green",
	yellow: "Yellow",
	blue: "Blue"
};
var LUDO_STORAGE_KEY = "joyearn_ludo_saved_match_v2";
function createInitialLudoMatch(params) {
	const { gameMode, playerCount, targetTokensToWin, seniorMode } = params;
	return {
		version: 2,
		gameMode,
		playerCount,
		targetTokensToWin,
		players: (playerCount === 2 ? ["red", "yellow"] : [
			"red",
			"green",
			"yellow",
			"blue"
		]).map((color, idx) => {
			const isHuman = gameMode === "pass_play" || idx === 0;
			let name = "";
			let avatar = "👤";
			if (idx === 0) {
				name = seniorMode ? "آپ (Red)" : "You (Red)";
				avatar = "👑";
			} else if (isHuman) {
				name = `Player ${idx + 1} (${COLOR_LABELS_EN[color]})`;
				avatar = "👥";
			} else {
				name = [
					"Panda Bot 🐼",
					"Bunny Bot 🐰",
					"Tiger Bot 🐯"
				][idx - 1] || `Bot ${idx}`;
				avatar = idx === 1 ? "🐼" : idx === 2 ? "🐰" : "🐯";
			}
			const tokens = [
				0,
				1,
				2,
				3
			].map((id) => ({
				id,
				color,
				step: -1
			}));
			return {
				color,
				name,
				avatar,
				isBot: !isHuman,
				tokens,
				hasWon: false
			};
		}),
		currentPlayerIdx: 0,
		diceValue: null,
		turnPhase: "awaiting_roll",
		movableTokenIds: [],
		consecutiveSixes: 0,
		winnerColor: null,
		turnCount: 0,
		updatedAt: Date.now()
	};
}
function getTokenBoardGridCoords(token) {
	if (token.step === -1 || token.step === 56) return null;
	if (token.step >= 0 && token.step <= 50) return TRACK_COORDS[(START_INDICES[token.color] + token.step) % 52];
	if (token.step >= 51 && token.step <= 55) return HOME_RUNWAYS[token.color][token.step - 51];
	return null;
}
function canMoveToken(token, dice) {
	if (!Number.isInteger(dice) || dice < 1 || dice > 6) return false;
	if (token.step === 56) return false;
	if (token.step === -1) return dice === 6;
	return token.step + dice <= 56;
}
function getMovableTokens(player, dice) {
	return player.tokens.filter((t) => canMoveToken(t, dice)).map((t) => t.id);
}
/**
* Transitions from awaiting_roll -> rolling. Prevents duplicate dice rolls.
*/
function beginDiceRoll(state) {
	if (state.turnPhase !== "awaiting_roll" || state.winnerColor !== null) return {
		accepted: false,
		state
	};
	if (!state.players[state.currentPlayerIdx]) return {
		accepted: false,
		state
	};
	return {
		accepted: true,
		state: {
			...state,
			turnPhase: "rolling",
			movableTokenIds: [],
			updatedAt: Date.now()
		}
	};
}
/**
* Resolves a rolled dice value strictly from the 'rolling' phase.
*/
function applyDiceRoll(state, rolledValue) {
	if (state.turnPhase !== "rolling" || state.winnerColor !== null || !Number.isInteger(rolledValue) || rolledValue < 1 || rolledValue > 6) return {
		accepted: false,
		state,
		forfeitedByThreeSixes: false,
		noValidMoves: false,
		validMoves: []
	};
	const activePlayer = state.players[state.currentPlayerIdx];
	if (!activePlayer) return {
		accepted: false,
		state,
		forfeitedByThreeSixes: false,
		noValidMoves: false,
		validMoves: []
	};
	if (rolledValue === 6 && state.consecutiveSixes >= 2) return {
		accepted: true,
		forfeitedByThreeSixes: true,
		noValidMoves: false,
		validMoves: [],
		state: {
			...state,
			diceValue: 6,
			consecutiveSixes: 0,
			movableTokenIds: [],
			turnPhase: "transitioning",
			updatedAt: Date.now()
		}
	};
	const nextSixes = rolledValue === 6 ? state.consecutiveSixes + 1 : 0;
	const validMoves = getMovableTokens(activePlayer, rolledValue);
	if (validMoves.length === 0) return {
		accepted: true,
		forfeitedByThreeSixes: false,
		noValidMoves: true,
		validMoves: [],
		state: {
			...state,
			diceValue: rolledValue,
			consecutiveSixes: 0,
			movableTokenIds: [],
			turnPhase: "transitioning",
			updatedAt: Date.now()
		}
	};
	return {
		accepted: true,
		forfeitedByThreeSixes: false,
		noValidMoves: false,
		validMoves,
		state: {
			...state,
			diceValue: rolledValue,
			consecutiveSixes: nextSixes,
			movableTokenIds: validMoves,
			turnPhase: "awaiting_move",
			updatedAt: Date.now()
		}
	};
}
/**
* Advances to the next player's turn after a 3-six forfeit or 0-valid-moves roll.
*/
function advanceToNextTurn(state) {
	if (state.winnerColor !== null || state.players.length === 0) return state;
	const nextIdx = (state.currentPlayerIdx + 1) % state.players.length;
	return {
		...state,
		currentPlayerIdx: nextIdx,
		diceValue: null,
		movableTokenIds: [],
		consecutiveSixes: 0,
		turnPhase: "awaiting_roll",
		turnCount: state.turnCount + 1,
		updatedAt: Date.now()
	};
}
/**
* Executes a validated token move strictly from the 'awaiting_move' phase.
* Prevents duplicate moves, illegal moves, or moving another player's tokens.
*/
function applyTokenMove(state, tokenId) {
	const rejected = {
		accepted: false,
		state,
		capturedCount: 0,
		capturedColorNames: [],
		reachedHome: false,
		playerWon: false,
		bonusTurnAwarded: false
	};
	if (state.turnPhase !== "awaiting_move" || state.diceValue === null || state.winnerColor !== null) return rejected;
	const pIdx = state.currentPlayerIdx;
	const activePlayer = state.players[pIdx];
	if (!activePlayer) return rejected;
	if (!state.movableTokenIds.includes(tokenId)) return rejected;
	const targetToken = activePlayer.tokens.find((t) => t.id === tokenId);
	if (!targetToken || !canMoveToken(targetToken, state.diceValue)) return rejected;
	const rolledDice = state.diceValue;
	const updatedActiveTokens = activePlayer.tokens.map((t) => {
		if (t.id !== tokenId) return t;
		if (t.step === -1) return {
			...t,
			step: 0
		};
		return {
			...t,
			step: t.step + rolledDice
		};
	});
	const movedToken = updatedActiveTokens.find((t) => t.id === tokenId);
	const reachedHome = movedToken.step === 56;
	let capturedCount = 0;
	const capturedColorNames = [];
	let targetGlobalIdx = -1;
	let isSafeSquare = false;
	if (movedToken.step >= 0 && movedToken.step <= 50) {
		targetGlobalIdx = (START_INDICES[movedToken.color] + movedToken.step) % 52;
		isSafeSquare = SAFE_INDICES.has(targetGlobalIdx);
	}
	const updatedPlayers = state.players.map((p, idx) => {
		if (idx === pIdx) {
			const finishedCount = updatedActiveTokens.filter((t) => t.step === 56).length;
			return {
				...p,
				tokens: updatedActiveTokens,
				hasWon: finishedCount >= state.targetTokensToWin
			};
		}
		if (targetGlobalIdx !== -1 && !isSafeSquare) {
			const nextTokens = p.tokens.map((otherToken) => {
				if (otherToken.step >= 0 && otherToken.step <= 50) {
					if ((START_INDICES[otherToken.color] + otherToken.step) % 52 === targetGlobalIdx) {
						capturedCount += 1;
						const colorName = COLOR_LABELS_EN[otherToken.color];
						if (!capturedColorNames.includes(colorName)) capturedColorNames.push(colorName);
						return {
							...otherToken,
							step: -1
						};
					}
				}
				return otherToken;
			});
			return {
				...p,
				tokens: nextTokens
			};
		}
		return p;
	});
	const updatedActivePlayer = updatedPlayers[pIdx];
	if (updatedActivePlayer.hasWon) return {
		accepted: true,
		capturedCount,
		capturedColorNames,
		reachedHome,
		playerWon: true,
		bonusTurnAwarded: false,
		state: {
			...state,
			players: updatedPlayers,
			diceValue: null,
			movableTokenIds: [],
			turnPhase: "finished",
			winnerColor: updatedActivePlayer.color,
			turnCount: state.turnCount + 1,
			updatedAt: Date.now()
		}
	};
	const bonusTurnAwarded = rolledDice === 6 || capturedCount > 0 || reachedHome;
	const nextPlayerIdx = bonusTurnAwarded ? pIdx : (pIdx + 1) % updatedPlayers.length;
	return {
		accepted: true,
		capturedCount,
		capturedColorNames,
		reachedHome,
		playerWon: false,
		bonusTurnAwarded,
		state: {
			...state,
			players: updatedPlayers,
			currentPlayerIdx: nextPlayerIdx,
			diceValue: null,
			movableTokenIds: [],
			consecutiveSixes: bonusTurnAwarded ? state.consecutiveSixes : 0,
			turnPhase: "awaiting_roll",
			turnCount: state.turnCount + 1,
			updatedAt: Date.now()
		}
	};
}
/**
* Deterministic Smart Bot heuristic for selecting the best legal token to move.
*/
function chooseBestBotToken(state) {
	if (state.turnPhase !== "awaiting_move" || state.diceValue === null) return null;
	const activePlayer = state.players[state.currentPlayerIdx];
	if (!activePlayer || state.movableTokenIds.length === 0) return null;
	if (state.movableTokenIds.length === 1) return state.movableTokenIds[0];
	const rolled = state.diceValue;
	let bestTokenId = state.movableTokenIds[0];
	let bestScore = -9999;
	for (const tId of state.movableTokenIds) {
		const token = activePlayer.tokens.find((t) => t.id === tId);
		if (!token) continue;
		let score = 0;
		if (token.step >= 0 && token.step + rolled <= 50) {
			const targetGlobalIdx = (START_INDICES[token.color] + token.step + rolled) % 52;
			if (!SAFE_INDICES.has(targetGlobalIdx)) state.players.forEach((otherP, oIdx) => {
				if (oIdx === state.currentPlayerIdx) return;
				otherP.tokens.forEach((otherT) => {
					if (otherT.step >= 0 && otherT.step <= 50) {
						if ((START_INDICES[otherT.color] + otherT.step) % 52 === targetGlobalIdx) score += 1e3;
					}
				});
			});
		}
		if (token.step + rolled === 56) score += 500;
		if (token.step === -1 && rolled === 6) score += 400;
		if (token.step <= 50 && token.step + rolled >= 51 && token.step + rolled < 56) score += 300;
		if (token.step >= 0 && token.step + rolled <= 50) {
			const targetGlobal = (START_INDICES[token.color] + token.step + rolled) % 52;
			if (SAFE_INDICES.has(targetGlobal)) score += 250;
		}
		score += 100 + token.step;
		if (score > bestScore) {
			bestScore = score;
			bestTokenId = tId;
		}
	}
	return bestTokenId;
}
/**
* Validates and normalizes a persisted match state so corrupted data or interrupted
* timers (e.g. app closed mid-roll) never corrupt or stall a restored match.
*/
function validateAndNormalizeMatchState(raw) {
	if (!raw || typeof raw !== "object") return null;
	const candidate = raw;
	if (candidate.version !== 2) return null;
	if (candidate.gameMode !== "bot" && candidate.gameMode !== "pass_play") return null;
	if (candidate.playerCount !== 2 && candidate.playerCount !== 4) return null;
	if (candidate.targetTokensToWin !== 2 && candidate.targetTokensToWin !== 4) return null;
	if (!Array.isArray(candidate.players) || candidate.players.length !== candidate.playerCount) return null;
	const validColors = /* @__PURE__ */ new Set([
		"red",
		"green",
		"yellow",
		"blue"
	]);
	for (const p of candidate.players) {
		if (!p || !validColors.has(p.color) || !Array.isArray(p.tokens) || p.tokens.length !== 4) return null;
		for (const t of p.tokens) if (!t || !Number.isInteger(t.id) || t.id < 0 || t.id > 3 || t.color !== p.color || !Number.isInteger(t.step) || t.step < -1 || t.step > 56) return null;
	}
	const pIdx = typeof candidate.currentPlayerIdx === "number" && candidate.currentPlayerIdx >= 0 && candidate.currentPlayerIdx < candidate.players.length ? candidate.currentPlayerIdx : 0;
	if (candidate.winnerColor !== null && candidate.winnerColor !== void 0) return null;
	let turnPhase = candidate.turnPhase || "awaiting_roll";
	let diceValue = typeof candidate.diceValue === "number" && Number.isInteger(candidate.diceValue) && candidate.diceValue >= 1 && candidate.diceValue <= 6 ? candidate.diceValue : null;
	let movableTokenIds = [];
	if (turnPhase === "awaiting_move" && diceValue !== null) {
		movableTokenIds = getMovableTokens(candidate.players[pIdx], diceValue);
		if (movableTokenIds.length === 0) {
			turnPhase = "awaiting_roll";
			diceValue = null;
		}
	} else {
		turnPhase = "awaiting_roll";
		diceValue = null;
	}
	return {
		version: 2,
		gameMode: candidate.gameMode,
		playerCount: candidate.playerCount,
		targetTokensToWin: candidate.targetTokensToWin,
		players: candidate.players,
		currentPlayerIdx: pIdx,
		diceValue,
		turnPhase,
		movableTokenIds,
		consecutiveSixes: typeof candidate.consecutiveSixes === "number" && candidate.consecutiveSixes >= 0 && candidate.consecutiveSixes <= 2 ? candidate.consecutiveSixes : 0,
		winnerColor: null,
		turnCount: typeof candidate.turnCount === "number" && candidate.turnCount >= 0 ? candidate.turnCount : 0,
		updatedAt: typeof candidate.updatedAt === "number" ? candidate.updatedAt : Date.now()
	};
}
function saveLudoMatchState(state) {
	if (typeof localStorage === "undefined") return;
	try {
		if (state.winnerColor !== null || state.turnPhase === "finished") {
			localStorage.removeItem(LUDO_STORAGE_KEY);
			return;
		}
		localStorage.setItem(LUDO_STORAGE_KEY, JSON.stringify(state));
	} catch {}
}
function loadSavedLudoMatchState() {
	if (typeof localStorage === "undefined") return null;
	try {
		const raw = localStorage.getItem(LUDO_STORAGE_KEY);
		if (!raw) return null;
		const validated = validateAndNormalizeMatchState(JSON.parse(raw));
		if (!validated) {
			localStorage.removeItem(LUDO_STORAGE_KEY);
			return null;
		}
		return validated;
	} catch {
		return null;
	}
}
function clearSavedLudoMatchState() {
	if (typeof localStorage === "undefined") return;
	try {
		localStorage.removeItem(LUDO_STORAGE_KEY);
	} catch {}
}
// src/components/LudoGame.tsx
var import_jsx_runtime = require_jsx_runtime();
var COLOR_CONFIG = {
	red: {
		bg: "bg-rose-500",
		border: "border-rose-600",
		text: "text-rose-600",
		lightBg: "bg-rose-50",
		badge: "bg-rose-100 text-rose-700",
		hex: "#f43f5e",
		emoji: "🔴",
		nameEn: "Red",
		nameUr: "سرخ"
	},
	green: {
		bg: "bg-emerald-500",
		border: "border-emerald-600",
		text: "text-emerald-600",
		lightBg: "bg-emerald-50",
		badge: "bg-emerald-100 text-emerald-700",
		hex: "#10b981",
		emoji: "🟢",
		nameEn: "Green",
		nameUr: "سبز"
	},
	yellow: {
		bg: "bg-amber-400",
		border: "border-amber-500",
		text: "text-amber-700",
		lightBg: "bg-amber-50",
		badge: "bg-amber-100 text-amber-800",
		hex: "#f59e0b",
		emoji: "🟡",
		nameEn: "Yellow",
		nameUr: "پیلا"
	},
	blue: {
		bg: "bg-sky-500",
		border: "border-sky-600",
		text: "text-sky-600",
		lightBg: "bg-sky-50",
		badge: "bg-sky-100 text-sky-700",
		hex: "#0284c7",
		emoji: "🔵",
		nameEn: "Blue",
		nameUr: "نیلا"
	}
};
var getClusterLayout = (count, indexInCell) => {
	if (count <= 1) return {
		dx: 0,
		dy: 0,
		radius: 32
	};
	if (count === 2) {
		const [dx, dy] = [[-17, -10], [17, 10]][indexInCell % 2];
		return {
			dx,
			dy,
			radius: 24
		};
	}
	if (count === 3) {
		const [dx, dy] = [
			[-18, -15],
			[18, -15],
			[0, 17]
		][indexInCell % 3];
		return {
			dx,
			dy,
			radius: 21
		};
	}
	const offsets = [
		[-18, -18],
		[18, -18],
		[-18, 18],
		[18, 18],
		[0, 0]
	];
	const [dx, dy] = offsets[indexInCell % offsets.length];
	return {
		dx,
		dy,
		radius: 19
	};
};
var LudoGame = ({ onEarnPoints, onClose, seniorMode, onTriggerConfetti, userEmail = null, hasAdFree = false, onGameProgressEvent }) => {
	const [gameMode, setGameMode] = (0, import_react.useState)("bot");
	const [playerCount, setPlayerCount] = (0, import_react.useState)(2);
	const [targetTokensToWin, setTargetTokensToWin] = (0, import_react.useState)(2);
	const [savedMatch, setSavedMatch] = (0, import_react.useState)(() => loadSavedLudoMatchState());
	const [matchState, setMatchState] = (0, import_react.useState)(null);
	const [turnMessage, setTurnMessage] = (0, import_react.useState)("Roll the dice!");
	const [isSoundMuted, setIsSoundMuted] = (0, import_react.useState)(() => soundService.getMuted());
	const [recentCaptureText, setRecentCaptureText] = (0, import_react.useState)(null);
	const [isOffline, setIsOffline] = (0, import_react.useState)(() => typeof navigator !== "undefined" ? navigator.onLine === false : false);
	const [reconnectedNotice, setReconnectedNotice] = (0, import_react.useState)(false);
	const matchRef = (0, import_react.useRef)(null);
	const diceRollTimeoutRef = (0, import_react.useRef)(null);
	const botTurnTimeoutRef = (0, import_react.useRef)(null);
	const captureAnimTimeoutRef = (0, import_react.useRef)(null);
	const reconnectNoticeTimeoutRef = (0, import_react.useRef)(null);
	const winInterstitialTimeoutRef = (0, import_react.useRef)(null);
	const commitMatchState = (0, import_react.useCallback)((next) => {
		matchRef.current = next;
		setMatchState(next);
		if (next) {
			saveLudoMatchState(next);
			if (next.winnerColor !== null || next.turnPhase === "finished") setSavedMatch(null);
			else setSavedMatch(next);
		}
	}, []);
	const clearAllTimers = (0, import_react.useCallback)(() => {
		if (diceRollTimeoutRef.current) {
			clearTimeout(diceRollTimeoutRef.current);
			diceRollTimeoutRef.current = null;
		}
		if (botTurnTimeoutRef.current) {
			clearTimeout(botTurnTimeoutRef.current);
			botTurnTimeoutRef.current = null;
		}
		if (captureAnimTimeoutRef.current) {
			clearTimeout(captureAnimTimeoutRef.current);
			captureAnimTimeoutRef.current = null;
		}
		if (reconnectNoticeTimeoutRef.current) {
			clearTimeout(reconnectNoticeTimeoutRef.current);
			reconnectNoticeTimeoutRef.current = null;
		}
		if (winInterstitialTimeoutRef.current) {
			clearTimeout(winInterstitialTimeoutRef.current);
			winInterstitialTimeoutRef.current = null;
		}
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			clearAllTimers();
		};
	}, [clearAllTimers]);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const handleOffline = () => {
			setIsOffline(true);
			setReconnectedNotice(false);
		};
		const handleOnline = () => {
			setIsOffline(false);
			setReconnectedNotice(true);
			if (reconnectNoticeTimeoutRef.current) clearTimeout(reconnectNoticeTimeoutRef.current);
			reconnectNoticeTimeoutRef.current = setTimeout(() => {
				setReconnectedNotice(false);
			}, 3200);
		};
		window.addEventListener("offline", handleOffline);
		window.addEventListener("online", handleOnline);
		return () => {
			window.removeEventListener("offline", handleOffline);
			window.removeEventListener("online", handleOnline);
		};
	}, []);
	const triggerDiceRollRef = (0, import_react.useRef)(() => {});
	const executeTokenMove = (0, import_react.useCallback)((tokenId) => {
		const current = matchRef.current;
		if (!current) return;
		const activePlayer = current.players[current.currentPlayerIdx];
		const outcome = applyTokenMove(current, tokenId);
		if (!outcome.accepted) return;
		soundService.playPieceMove();
		if (outcome.reachedHome) soundService.playSuccess();
		commitMatchState(outcome.state);
		if (outcome.capturedCount > 0 && activePlayer) {
			soundService.playCapture();
			const bonusPoints = 15;
			const capturedLabel = outcome.capturedColorNames.join(" & ") || "Opponent";
			if (!activePlayer.isBot) {
				onEarnPoints(bonusPoints, `Ludo: Captured ${capturedLabel} Token 🎯`);
				onGameProgressEvent?.({
					gameId: "ludo",
					type: "capture"
				});
			}
			const msg = activePlayer.isBot ? seniorMode ? `🎯 ${activePlayer.name.split(" ")[0]} نے گوٹی کاٹ دی!` : `🎯 ${activePlayer.name.split(" ")[0]} captured a token!` : seniorMode ? `🎯 گوٹی کٹ گئی! زبردست! (+${bonusPoints} Pts) دوبارہ رول کریں!` : `🎯 Token Captured! (+${bonusPoints} Pts) Bonus Roll Awarded!`;
			setRecentCaptureText(msg);
			if (captureAnimTimeoutRef.current) clearTimeout(captureAnimTimeoutRef.current);
			captureAnimTimeoutRef.current = setTimeout(() => {
				setRecentCaptureText(null);
			}, 3200);
		}
		if (outcome.playerWon && activePlayer) {
			if (!activePlayer.isBot) {
				soundService.playDailyGoalCheer();
				onTriggerConfetti?.();
				onEarnPoints(outcome.state.targetTokensToWin === 2 ? 50 : 100, `JoyLudo Champion Victory (${outcome.state.targetTokensToWin} Tokens Reached Home 👑)`);
				onGameProgressEvent?.({
					gameId: "ludo",
					type: "win",
					targetTokens: outcome.state.targetTokensToWin
				});
				if (!hasAdFree) {
					if (winInterstitialTimeoutRef.current) clearTimeout(winInterstitialTimeoutRef.current);
					winInterstitialTimeoutRef.current = setTimeout(() => {
						winInterstitialTimeoutRef.current = null;
						if (!adMobManager.isWorkflowBusy()) adMobManager.showNativeInterstitial(userEmail);
					}, 1500);
				}
			}
			return;
		}
		const nextActivePlayer = outcome.state.players[outcome.state.currentPlayerIdx];
		if (!nextActivePlayer) return;
		if (outcome.bonusTurnAwarded) setTurnMessage(seniorMode ? `${COLOR_CONFIG[nextActivePlayer.color].nameUr} کو اضافی باری ملی! دوبارہ رول کریں 🎲` : `${nextActivePlayer.name} earned a bonus roll! Roll again 🎲`);
		else setTurnMessage(seniorMode ? `${COLOR_CONFIG[nextActivePlayer.color].nameUr} کی باری ہے...` : `${nextActivePlayer.name}'s turn...`);
		if (nextActivePlayer.isBot) {
			if (botTurnTimeoutRef.current) clearTimeout(botTurnTimeoutRef.current);
			botTurnTimeoutRef.current = setTimeout(() => {
				triggerDiceRollRef.current();
			}, 850);
		}
	}, [
		commitMatchState,
		hasAdFree,
		onEarnPoints,
		onGameProgressEvent,
		onTriggerConfetti,
		seniorMode,
		userEmail
	]);
	const triggerDiceRoll = (0, import_react.useCallback)(() => {
		const current = matchRef.current;
		if (!current) return;
		const started = beginDiceRoll(current);
		if (!started.accepted) return;
		commitMatchState(started.state);
		soundService.playDiceRoll();
		if (diceRollTimeoutRef.current) clearTimeout(diceRollTimeoutRef.current);
		diceRollTimeoutRef.current = setTimeout(() => {
			diceRollTimeoutRef.current = null;
			const latest = matchRef.current;
			if (!latest || latest.turnPhase !== "rolling" || latest.winnerColor !== null) return;
			const rolled = Math.floor(Math.random() * 6) + 1;
			const outcome = applyDiceRoll(latest, rolled);
			if (!outcome.accepted) return;
			commitMatchState(outcome.state);
			const latestPlayer = outcome.state.players[outcome.state.currentPlayerIdx];
			if (!latestPlayer) return;
			if (outcome.forfeitedByThreeSixes) {
				setTurnMessage(seniorMode ? "تین چھکے! باری اگلے کھلاڑی کو منتقل ہو گئی" : "3 Sixes in a row! Turn forfeited.");
				if (botTurnTimeoutRef.current) clearTimeout(botTurnTimeoutRef.current);
				botTurnTimeoutRef.current = setTimeout(() => {
					const cur = matchRef.current;
					if (!cur || cur.turnPhase !== "transitioning") return;
					const nextState = advanceToNextTurn(cur);
					commitMatchState(nextState);
					const nextPlayer = nextState.players[nextState.currentPlayerIdx];
					if (!nextPlayer) return;
					setTurnMessage(seniorMode ? `${COLOR_CONFIG[nextPlayer.color].nameUr} کی باری ہے...` : `${nextPlayer.name}'s turn...`);
					if (nextPlayer.isBot) botTurnTimeoutRef.current = setTimeout(() => {
						triggerDiceRollRef.current();
					}, 850);
				}, 950);
				return;
			}
			if (outcome.noValidMoves) {
				setTurnMessage(rolled === 6 ? seniorMode ? "کوئی گوٹی نہیں چلائی جا سکتی" : "No movable tokens" : seniorMode ? "کوئی گوٹی نہیں کھل سکی (چھکہ چاہیے)" : "No movable tokens (Needs a 6)");
				if (botTurnTimeoutRef.current) clearTimeout(botTurnTimeoutRef.current);
				botTurnTimeoutRef.current = setTimeout(() => {
					const cur = matchRef.current;
					if (!cur || cur.turnPhase !== "transitioning") return;
					const nextState = advanceToNextTurn(cur);
					commitMatchState(nextState);
					const nextPlayer = nextState.players[nextState.currentPlayerIdx];
					if (!nextPlayer) return;
					setTurnMessage(seniorMode ? `${COLOR_CONFIG[nextPlayer.color].nameUr} کی باری ہے...` : `${nextPlayer.name}'s turn...`);
					if (nextPlayer.isBot) botTurnTimeoutRef.current = setTimeout(() => {
						triggerDiceRollRef.current();
					}, 850);
				}, 1e3);
				return;
			}
			if (latestPlayer.isBot) {
				const chosenId = chooseBestBotToken(outcome.state);
				if (chosenId !== null) {
					if (botTurnTimeoutRef.current) clearTimeout(botTurnTimeoutRef.current);
					botTurnTimeoutRef.current = setTimeout(() => {
						executeTokenMove(chosenId);
					}, outcome.validMoves.length === 1 ? 650 : 800);
				}
				return;
			}
			if (outcome.validMoves.length === 1 && latestPlayer.tokens[outcome.validMoves[0]]?.step === -1) setTurnMessage(seniorMode ? "چھکہ! گوٹی کھولنے کے لیے ہائی لائٹ شدہ دائرے پر ٹیپ کریں" : "Six! Tap your highlighted token to bring it out");
			else setTurnMessage(seniorMode ? "گوٹی منتخب کریں جو آپ آگے بڑھانا چاہتے ہیں" : "Tap a highlighted token to move it");
		}, 520);
	}, [
		commitMatchState,
		executeTokenMove,
		seniorMode
	]);
	(0, import_react.useEffect)(() => {
		triggerDiceRollRef.current = triggerDiceRoll;
	}, [triggerDiceRoll]);
	const initializeMatch = (0, import_react.useCallback)(() => {
		clearAllTimers();
		clearSavedLudoMatchState();
		const fresh = createInitialLudoMatch({
			gameMode,
			playerCount,
			targetTokensToWin,
			seniorMode
		});
		commitMatchState(fresh);
		setRecentCaptureText(null);
		setTurnMessage(seniorMode ? "🔴 آپ کی باری ہے! ڈائس رول کریں" : "🔴 Your Turn! Roll the dice");
	}, [
		clearAllTimers,
		commitMatchState,
		gameMode,
		playerCount,
		seniorMode,
		targetTokensToWin
	]);
	const handleResumeSavedMatch = (0, import_react.useCallback)(() => {
		const restored = loadSavedLudoMatchState();
		if (!restored) {
			setSavedMatch(null);
			return;
		}
		clearAllTimers();
		setGameMode(restored.gameMode);
		setPlayerCount(restored.playerCount);
		setTargetTokensToWin(restored.targetTokensToWin);
		commitMatchState(restored);
		setRecentCaptureText(null);
		const active = restored.players[restored.currentPlayerIdx];
		if (!active) return;
		if (restored.turnPhase === "awaiting_move" && restored.diceValue !== null) {
			if (active.isBot) {
				setTurnMessage(seniorMode ? "روبوٹ کی باری جاری ہے..." : `${active.name} resuming move...`);
				const chosenId = chooseBestBotToken(restored);
				if (chosenId !== null) botTurnTimeoutRef.current = setTimeout(() => {
					executeTokenMove(chosenId);
				}, 700);
			} else setTurnMessage(seniorMode ? "میچ بحال ہو گیا! ہائی لائٹ شدہ گوٹی منتخب کریں" : "Match restored! Tap a highlighted token to move");
		} else if (active.isBot) {
			setTurnMessage(seniorMode ? "روبوٹ کی باری جاری ہے..." : `${active.name}'s turn...`);
			botTurnTimeoutRef.current = setTimeout(() => {
				triggerDiceRollRef.current();
			}, 750);
		} else setTurnMessage(seniorMode ? `${COLOR_CONFIG[active.color].nameUr} کی باری بحال ہو گئی! ڈائس رول کریں` : `${active.name}'s turn restored! Roll the dice`);
	}, [
		clearAllTimers,
		commitMatchState,
		executeTokenMove,
		seniorMode
	]);
	const handleDiscardSavedMatch = (0, import_react.useCallback)(() => {
		clearSavedLudoMatchState();
		setSavedMatch(null);
	}, []);
	const handleBackToSetup = (0, import_react.useCallback)(() => {
		clearAllTimers();
		matchRef.current = null;
		setMatchState(null);
		setRecentCaptureText(null);
		setSavedMatch(loadSavedLudoMatchState());
	}, [clearAllTimers]);
	const handleToggleSound = () => {
		const next = !isSoundMuted;
		setIsSoundMuted(next);
		soundService.setMuted(next);
	};
	const gameStarted = matchState !== null;
	const players = matchState?.players ?? [];
	const currentPlayerIdx = matchState?.currentPlayerIdx ?? 0;
	const diceValue = matchState?.diceValue ?? null;
	const turnPhase = matchState?.turnPhase ?? "awaiting_roll";
	const isRolling = turnPhase === "rolling";
	const movableTokenIds = matchState?.movableTokenIds ?? [];
	const activePlayer = players[currentPlayerIdx];
	const isHumanTurn = Boolean(activePlayer && !activePlayer.isBot);
	const winner = matchState?.winnerColor ? players.find((p) => p.color === matchState.winnerColor) ?? null : null;
	const effectiveTargetTokens = matchState?.targetTokensToWin ?? targetTokensToWin;
	const renderedTokens = (() => {
		const boardItems = [];
		const cellGroups = /* @__PURE__ */ new Map();
		players.forEach((p, pIdx) => {
			p.tokens.forEach((token) => {
				if (token.step === 56) return;
				const isMovable = pIdx === currentPlayerIdx && turnPhase === "awaiting_move" && movableTokenIds.includes(token.id) && diceValue !== null && winner === null;
				if (token.step === -1) {
					const [cx, cy] = YARD_TOKEN_SVG_COORDS[token.color][token.id];
					boardItems.push({
						playerIdx: pIdx,
						token,
						cx,
						cy,
						radius: 34,
						isMovable
					});
					return;
				}
				const coords = getTokenBoardGridCoords(token);
				if (!coords) return;
				const [r, c] = coords;
				const key = `${r},${c}`;
				const list = cellGroups.get(key) || [];
				list.push({
					playerIdx: pIdx,
					token,
					r,
					c
				});
				cellGroups.set(key, list);
			});
		});
		cellGroups.forEach((group) => {
			group.forEach((item, indexInCell) => {
				const { dx, dy, radius } = getClusterLayout(group.length, indexInCell);
				const isMovable = item.playerIdx === currentPlayerIdx && turnPhase === "awaiting_move" && movableTokenIds.includes(item.token.id) && diceValue !== null && winner === null;
				boardItems.push({
					playerIdx: item.playerIdx,
					token: item.token,
					cx: item.c * 100 + 50 + dx,
					cy: item.r * 100 + 50 + dy,
					radius,
					isMovable
				});
			});
		});
		boardItems.sort((a, b) => Number(a.isMovable) - Number(b.isMovable));
		return boardItems;
	})();
	const finishedTokens = players.flatMap((p) => {
		return p.tokens.filter((t) => t.step === 56).map((token, idx) => {
			const [cx, cy] = HOME_FINISH_SLOTS[token.color][idx % 4];
			return {
				token,
				cx,
				cy
			};
		});
	});
	const canHumanRoll = isHumanTurn && turnPhase === "awaiting_roll" && diceValue === null && winner === null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-2 sm:p-4 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border-2 border-pink-200 flex flex-col my-auto max-h-[96vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "bg-gradient-to-r from-rose-500 via-pink-600 to-rose-700 p-3.5 text-white flex items-center justify-between shadow-md shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white tap-bounce shrink-0",
							title: "Close Ludo",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xl",
									children: "🎲"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "font-black text-base tracking-tight flex items-center gap-1 truncate",
									children: ["JoyLudo Royal", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950 uppercase shrink-0",
										children: effectiveTargetTokens === 2 ? "Quick" : "Classic"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10.5px] text-rose-100 font-medium truncate",
								children: seniorMode ? "اصلی لودو • دوستوں یا روبوٹ کے ساتھ کھیلیں اور پوائنٹس جیتیں" : "Play vs Bot or Pass & Play • Win JoyPoints"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleToggleSound,
							className: "p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white tap-bounce text-xs",
							title: isSoundMuted ? "Unmute" : "Mute",
							children: isSoundMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4" })
						}), gameStarted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleBackToSetup,
							className: "p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white tap-bounce text-xs",
							title: "Change Mode / Setup",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "w-4 h-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: initializeMatch,
							className: "p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white tap-bounce text-xs",
							title: "Restart Match",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" })
						})] })]
					})]
				}),
				(isOffline || reconnectedNotice) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `px-3 py-1.5 text-[11px] font-bold flex items-center justify-center gap-1.5 shrink-0 ${isOffline ? "bg-amber-50 text-amber-800 border-b border-amber-200" : "bg-emerald-50 text-emerald-800 border-b border-emerald-200"}`,
					children: isOffline ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "آف لائن موڈ — میچ محفوظ ہے، انٹرنیٹ بحال ہونے پر پوائنٹس سنک ہوں گے" : "Offline — match saved locally, points sync automatically on reconnect" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "✓ انٹرنیٹ بحال ہو گیا — میچ جاری ہے" : "✓ Reconnected — match progress intact" })
				}),
				!gameStarted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 space-y-4 overflow-y-auto",
					children: [
						savedMatch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-black text-emerald-900",
									children: seniorMode ? "محفوظ شدہ میچ موجود ہے" : "Unfinished Match Saved"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10.5px] text-emerald-700 font-medium truncate",
									children: [
										savedMatch.playerCount,
										"P • ",
										savedMatch.gameMode === "bot" ? "Vs Bot" : "Pass & Play",
										" •",
										" ",
										savedMatch.targetTokensToWin === 2 ? "Quick" : "Classic"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleResumeSavedMatch,
									className: "px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs tap-bounce flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3 fill-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "جاری رکھیں" : "Resume" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleDiscardSavedMatch,
									className: "p-1.5 rounded-xl bg-white border border-emerald-200 text-slate-500 hover:text-rose-600 tap-bounce",
									title: "Discard saved match",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gradient-to-br from-pink-50 to-rose-100 border border-pink-200 rounded-3xl p-4 text-center relative overflow-hidden shadow-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-3xl bg-gradient-to-tr from-rose-500 to-amber-400 text-white flex items-center justify-center text-3xl mx-auto shadow-lg mb-2",
									children: "🎲"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-black text-slate-900 text-lg",
									children: seniorMode ? "شاندار لودو چیلنج" : "Royal Ludo Tournament"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 max-w-xs mx-auto mt-1",
									children: seniorMode ? "اصلی قوانین: گوٹی کاٹنے پر بونس باری، محفوظ ستارے اور چھکہ رول!" : "Authentic rules: Cut opponent tokens, safe star squares, bonus rolls & genuine reward points!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-center gap-2 sm:gap-3 mt-3 text-[11px] font-bold text-rose-700 flex-wrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1 bg-white/80 px-2.5 py-1 rounded-full border border-pink-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 text-amber-500 fill-amber-500" }), " Safe Stars"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1 bg-white/80 px-2.5 py-1 rounded-full border border-pink-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3 h-3 text-rose-500 fill-rose-500" }), " Auto-Saved"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1 bg-white/80 px-2.5 py-1 rounded-full border border-pink-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3 h-3 text-amber-500 fill-amber-500" }), " +50 to +100 Pts"]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-black uppercase text-slate-500 tracking-wider",
								children: seniorMode ? "کھیلنے کا طریقہ منتخب کریں" : "Choose Game Mode"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setGameMode("bot"),
									className: `p-3 rounded-2xl border-2 text-left transition-all tap-bounce ${gameMode === "bot" ? "border-rose-500 bg-rose-50/80 shadow-xs" : "border-slate-200 hover:border-slate-300 bg-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center text-lg mb-1.5",
											children: "🤖"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block font-extrabold text-xs text-slate-900",
											children: seniorMode ? "روبوٹ کے خلاف" : "Vs Smart Bot"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[10px] text-slate-500 mt-0.5",
											children: "Single player vs AI"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setGameMode("pass_play"),
									className: `p-3 rounded-2xl border-2 text-left transition-all tap-bounce ${gameMode === "pass_play" ? "border-rose-500 bg-rose-50/80 shadow-xs" : "border-slate-200 hover:border-slate-300 bg-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg mb-1.5",
											children: "👥"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block font-extrabold text-xs text-slate-900",
											children: seniorMode ? "دوستوں کے ساتھ" : "Pass & Play"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[10px] text-slate-500 mt-0.5",
											children: "Play on same device"
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-black uppercase text-slate-500 tracking-wider",
								children: seniorMode ? "کھلاڑیوں کی تعداد" : "Number of Players"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPlayerCount(2),
									className: `py-2.5 px-3 rounded-2xl border-2 font-black text-xs transition-all tap-bounce flex items-center justify-center gap-1.5 ${playerCount === 2 ? "border-rose-500 bg-rose-50 text-rose-700" : "border-slate-200 text-slate-600 bg-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🔴 vs 🟡" }), " 2 Players"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPlayerCount(4),
									className: `py-2.5 px-3 rounded-2xl border-2 font-black text-xs transition-all tap-bounce flex items-center justify-center gap-1.5 ${playerCount === 4 ? "border-rose-500 bg-rose-50 text-rose-700" : "border-slate-200 text-slate-600 bg-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🔴 🟢 🟡 🔵" }), " 4 Players"]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-black uppercase text-slate-500 tracking-wider",
								children: seniorMode ? "جیت کی شرط (ٹوکنز)" : "Target to Win"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setTargetTokensToWin(2),
									className: `p-2.5 rounded-2xl border-2 text-left transition-all tap-bounce ${targetTokensToWin === 2 ? "border-amber-500 bg-amber-50/70 text-amber-950" : "border-slate-200 bg-white text-slate-700"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-extrabold text-xs",
											children: "⚡ Quick Match"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded-full",
											children: "+50 Pts"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-slate-500 mt-0.5",
										children: "2 tokens home to win"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setTargetTokensToWin(4),
									className: `p-2.5 rounded-2xl border-2 text-left transition-all tap-bounce ${targetTokensToWin === 4 ? "border-amber-500 bg-amber-50/70 text-amber-950" : "border-slate-200 bg-white text-slate-700"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-extrabold text-xs",
											children: "👑 Classic Match"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded-full",
											children: "+100 Pts"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-slate-500 mt-0.5",
										children: "All 4 tokens home"
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: initializeMatch,
							className: "w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 text-white font-black text-sm shadow-md tap-bounce flex items-center justify-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "کھیل شروع کریں (Start Ludo)" : "Start New Ludo Match" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
							placement: "games",
							userEmail,
							hasAdFree,
							seniorMode
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-2 sm:p-3 space-y-2.5 overflow-y-auto flex-1 flex flex-col justify-between",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: players.map((p, idx) => {
								const isCurrent = idx === currentPlayerIdx && !winner;
								const homeTokensCount = p.tokens.filter((t) => t.step === 56).length;
								const sortedIndicatorTokens = [...p.tokens].sort((a, b) => b.step - a.step).slice(0, effectiveTargetTokens);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-2xl p-2 border-2 transition-all flex items-center justify-between ${isCurrent ? `${COLOR_CONFIG[p.color].border} ${COLOR_CONFIG[p.color].lightBg} ring-2 ring-pink-300 shadow-xs` : "border-slate-200 bg-white opacity-85"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `w-7 h-7 rounded-xl shrink-0 ${COLOR_CONFIG[p.color].bg} text-white flex items-center justify-center text-xs font-black shadow-xs`,
											children: p.avatar
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "leading-tight min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] font-extrabold text-slate-900 flex items-center gap-1 truncate",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate",
													children: p.name.split(" ")[0]
												}), isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[9.5px] text-slate-500",
												children: [
													homeTokensCount,
													"/",
													effectiveTargetTokens,
													" Home 🏁"
												]
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex gap-0.5 shrink-0",
										children: sortedIndicatorTokens.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `w-2.5 h-2.5 rounded-full border ${t.step === 56 ? "bg-amber-400 border-amber-600" : t.step >= 0 ? `${COLOR_CONFIG[p.color].bg} border-slate-700` : "bg-slate-200 border-slate-300"}`,
											title: `Token ${t.id + 1}: ${t.step === 56 ? "Finished" : t.step >= 0 ? "Active" : "In Yard"}`
										}, t.id))
									})]
								}, p.color);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-900 text-white rounded-2xl py-2 px-3 text-center shadow-xs flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-left min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-base shrink-0",
									children: activePlayer ? COLOR_CONFIG[activePlayer.color].emoji : "🎲"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-black tracking-tight line-clamp-1",
									children: turnMessage
								})]
							}), recentCaptureText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-black text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-400/30 animate-pulse shrink-0",
								children: "Capture!"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full aspect-square max-w-[370px] mx-auto bg-amber-50/70 p-1 rounded-3xl border-4 border-slate-800 shadow-xl relative overflow-hidden select-none",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 1500 1500",
								className: "w-full h-full rounded-2xl",
								style: { touchAction: "manipulation" },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "0",
										y: "0",
										width: "600",
										height: "600",
										fill: "#f43f5e"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "100",
										y: "100",
										width: "400",
										height: "400",
										rx: "36",
										fill: "#ffffff"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "900",
										y: "0",
										width: "600",
										height: "600",
										fill: "#10b981"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "1000",
										y: "100",
										width: "400",
										height: "400",
										rx: "36",
										fill: "#ffffff"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "0",
										y: "900",
										width: "600",
										height: "600",
										fill: "#0284c7"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "100",
										y: "1000",
										width: "400",
										height: "400",
										rx: "36",
										fill: "#ffffff"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "900",
										y: "900",
										width: "600",
										height: "600",
										fill: "#f59e0b"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "1000",
										y: "1000",
										width: "400",
										height: "400",
										rx: "36",
										fill: "#ffffff"
									}),
									[
										"red",
										"green",
										"blue",
										"yellow"
									].map((color) => {
										const circleFill = color === "red" ? "#ffe4e6" : color === "green" ? "#d1fae5" : color === "blue" ? "#e0f2fe" : "#fef3c7";
										return YARD_TOKEN_SVG_COORDS[color].map(([cx, cy], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
											cx,
											cy,
											r: "52",
											fill: circleFill,
											stroke: COLOR_CONFIG[color].hex,
											strokeWidth: "6"
										}, `yard-circle-${color}-${idx}`));
									}),
									TRACK_COORDS.map(([r, c], idx) => {
										const isRedStart = idx === 1;
										const isGreenStart = idx === 14;
										const isYellowStart = idx === 27;
										const isBlueStart = idx === 40;
										const isStartCell = isRedStart || isGreenStart || isYellowStart || isBlueStart;
										const isSafe = SAFE_INDICES.has(idx);
										let cellFill = "#ffffff";
										let starFill = "#f59e0b";
										let arrowChar = "";
										if (isRedStart) {
											cellFill = "#f43f5e";
											starFill = "#ffffff";
											arrowChar = "→";
										} else if (isGreenStart) {
											cellFill = "#10b981";
											starFill = "#ffffff";
											arrowChar = "↓";
										} else if (isYellowStart) {
											cellFill = "#f59e0b";
											starFill = "#ffffff";
											arrowChar = "←";
										} else if (isBlueStart) {
											cellFill = "#0284c7";
											starFill = "#ffffff";
											arrowChar = "↑";
										}
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
												x: c * 100,
												y: r * 100,
												width: "100",
												height: "100",
												fill: cellFill,
												stroke: "#cbd5e1",
												strokeWidth: "2"
											}),
											isSafe && !isStartCell && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
												x: c * 100 + 50,
												y: r * 100 + 66,
												textAnchor: "middle",
												fontSize: "44",
												fill: starFill,
												className: "font-bold select-none",
												children: "★"
											}),
											isStartCell && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
												x: c * 100 + 50,
												y: r * 100 + 54,
												textAnchor: "middle",
												fontSize: "36",
												fill: "#ffffff",
												fontWeight: "bold",
												className: "select-none",
												children: "★"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
												x: c * 100 + 50,
												y: r * 100 + 88,
												textAnchor: "middle",
												fontSize: "26",
												fill: "rgba(255,255,255,0.92)",
												fontWeight: "900",
												className: "select-none",
												children: arrowChar
											})] })
										] }, `track-${idx}`);
									}),
									HOME_RUNWAYS.red.map(([r, c], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: c * 100,
										y: r * 100,
										width: "100",
										height: "100",
										fill: "#f43f5e",
										stroke: "#fda4af",
										strokeWidth: "2"
									}, `red-runway-${idx}`)),
									HOME_RUNWAYS.green.map(([r, c], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: c * 100,
										y: r * 100,
										width: "100",
										height: "100",
										fill: "#10b981",
										stroke: "#6ee7b7",
										strokeWidth: "2"
									}, `green-runway-${idx}`)),
									HOME_RUNWAYS.yellow.map(([r, c], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: c * 100,
										y: r * 100,
										width: "100",
										height: "100",
										fill: "#f59e0b",
										stroke: "#fde68a",
										strokeWidth: "2"
									}, `yellow-runway-${idx}`)),
									HOME_RUNWAYS.blue.map(([r, c], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: c * 100,
										y: r * 100,
										width: "100",
										height: "100",
										fill: "#0284c7",
										stroke: "#7dd3fc",
										strokeWidth: "2"
									}, `blue-runway-${idx}`)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "600",
										y: "600",
										width: "300",
										height: "300",
										fill: "#ffffff",
										stroke: "#94a3b8",
										strokeWidth: "3"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
										points: "600,600 750,750 600,900",
										fill: "#f43f5e"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
										points: "600,600 750,750 900,600",
										fill: "#10b981"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
										points: "900,600 750,750 900,900",
										fill: "#f59e0b"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
										points: "600,900 750,750 900,900",
										fill: "#0284c7"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "750",
										cy: "750",
										r: "42",
										fill: "#ffffff",
										stroke: "#e2e8f0",
										strokeWidth: "4"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: "750",
										y: "763",
										textAnchor: "middle",
										fontSize: "34",
										fill: "#f59e0b",
										className: "select-none",
										children: "👑"
									}),
									finishedTokens.map(({ token, cx, cy }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx,
										cy,
										r: "18",
										fill: "#ffffff",
										stroke: COLOR_CONFIG[token.color].hex,
										strokeWidth: "5"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
										x: cx,
										y: cy + 6,
										textAnchor: "middle",
										fontSize: "16",
										fontWeight: "900",
										fill: COLOR_CONFIG[token.color].hex,
										className: "select-none pointer-events-none",
										children: "★"
									})] }, `finished-token-${token.color}-${token.id}`)),
									renderedTokens.map(({ token, cx, cy, radius, isMovable }) => {
										const tokenColorHex = COLOR_CONFIG[token.color].hex;
										const canTapToken = isMovable && isHumanTurn && turnPhase === "awaiting_move" && diceValue !== null;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
											onClick: () => {
												if (canTapToken) executeTokenMove(token.id);
											},
											style: { cursor: canTapToken ? "pointer" : "default" },
											children: [
												canTapToken && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx,
													cy,
													r: "54",
													fill: "transparent"
												}),
												canTapToken && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx,
													cy,
													r: radius + 11,
													fill: "none",
													stroke: "#fbbf24",
													strokeWidth: "7",
													strokeDasharray: "12 6",
													className: "animate-spin",
													style: { transformOrigin: `${cx}px ${cy}px` }
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx: cx + 2,
													cy: cy + 3,
													r: radius,
													fill: "rgba(0,0,0,0.28)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx,
													cy,
													r: radius,
													fill: tokenColorHex,
													stroke: "#ffffff",
													strokeWidth: radius >= 28 ? 5 : 4
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
													cx: cx - radius * .2,
													cy: cy - radius * .2,
													r: radius * .45,
													fill: "rgba(255,255,255,0.42)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
													x: cx,
													y: cy + Math.round(radius * .26),
													textAnchor: "middle",
													fontSize: Math.round(radius * .72),
													fontWeight: "900",
													fill: "#ffffff",
													className: "select-none pointer-events-none",
													children: token.step === -1 ? "●" : token.id + 1
												})
											]
										}, `token-${token.color}-${token.id}`);
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-50 border border-slate-200/90 rounded-2xl p-2.5 flex items-center justify-between gap-2 shadow-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `w-10 h-10 rounded-2xl shrink-0 ${activePlayer ? COLOR_CONFIG[activePlayer.color].bg : "bg-slate-300"} text-white flex items-center justify-center font-black text-sm shadow-xs`,
									children: activePlayer?.avatar || "🎲"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-extrabold text-xs text-slate-900 leading-tight truncate",
										children: activePlayer?.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-slate-500 truncate",
										children: isHumanTurn ? turnPhase === "awaiting_roll" ? seniorMode ? "ڈائس رول کریں" : "Tap dice to roll" : turnPhase === "awaiting_move" ? seniorMode ? "گوٹی منتخب کریں" : "Select highlighted token" : seniorMode ? "باری تبدیل ہو رہی ہے..." : "Updating turn..." : seniorMode ? "روبوٹ سوچ رہا ہے..." : "Bot thinking..."
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 shrink-0",
								children: [isHumanTurn && turnPhase === "awaiting_move" && diceValue !== null && movableTokenIds.length === 1 && !winner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => executeTokenMove(movableTokenIds[0]),
									className: "px-3 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs shadow-xs tap-bounce",
									children: seniorMode ? "گوٹی چلائیں" : "Move"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !canHumanRoll,
									onClick: () => triggerDiceRoll(),
									className: `w-14 h-14 rounded-2xl bg-white border-2 flex items-center justify-center transition-all tap-bounce relative select-none shadow-md ${isRolling ? "animate-ludo-dice-tumble border-pink-400" : ""} ${canHumanRoll ? "border-rose-500 ring-4 ring-rose-400/40 cursor-pointer animate-pulse" : "border-slate-300 opacity-85 cursor-not-allowed"}`,
									title: "Roll Dice",
									children: [isRolling ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-2xl animate-ludo-dice-tumble inline-block",
										children: "🎲"
									}) : diceValue !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "w-10 h-10 grid grid-cols-3 grid-rows-3 p-1",
										children: [
											diceValue % 2 === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "col-start-2 row-start-2 w-2.5 h-2.5 rounded-full bg-slate-900 mx-auto my-auto" }),
											diceValue >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "col-start-1 row-start-1 w-2.5 h-2.5 rounded-full bg-slate-900" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "col-start-3 row-start-3 w-2.5 h-2.5 rounded-full bg-slate-900 ml-auto mt-auto" })] }),
											diceValue >= 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "col-start-3 row-start-1 w-2.5 h-2.5 rounded-full bg-slate-900 ml-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "col-start-1 row-start-3 w-2.5 h-2.5 rounded-full bg-slate-900 mt-auto" })] }),
											diceValue === 6 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "col-start-1 row-start-2 w-2.5 h-2.5 rounded-full bg-slate-900 my-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "col-start-3 row-start-2 w-2.5 h-2.5 rounded-full bg-slate-900 ml-auto my-auto" })] })
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-2xl",
											children: "🎲"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[8px] font-black text-rose-600 uppercase",
											children: "ROLL"
										})]
									}), diceValue === 6 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black flex items-center justify-center border border-white shadow-xs",
										children: "★"
									})]
								})]
							})]
						})
					]
				}),
				winner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-md p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl w-full max-w-sm p-6 text-center space-y-4 shadow-2xl border-4 border-amber-300 animate-badge-pop",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-200 text-amber-900 flex items-center justify-center text-4xl mx-auto shadow-lg animate-bounce",
								children: winner.isBot ? winner.avatar : "👑"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-black px-3 py-1 rounded-full bg-amber-100 text-amber-800 uppercase tracking-wider",
									children: winner.isBot ? "Match Over" : "Victory!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-black text-2xl text-slate-900 mt-2",
									children: [winner.name, " Won!"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 mt-1",
									children: winner.isBot ? seniorMode ? "اس میچ میں روبوٹ جیت گیا۔ دوبارہ کوشش کریں!" : "The Bot reached Home first this round. Play again to win the championship reward!" : seniorMode ? `مبارک ہو! تمام ضروری ${effectiveTargetTokens} گوٹیاں کامیابی سے گھر پہنچ گئیں 🏆` : `Congratulations! First to safely bring ${effectiveTargetTokens} tokens Home!`
								})
							] }),
							!winner.isBot ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gradient-to-r from-pink-50 to-amber-50 rounded-2xl p-3 border border-pink-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-slate-500 font-bold",
										children: "JoyPoints Reward"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xl font-black text-rose-600 mt-0.5",
										children: [
											"+",
											effectiveTargetTokens === 2 ? 50 : 100,
											" JoyPoints 🪙"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10.5px] text-emerald-600 font-bold mt-0.5",
										children: "✓ Automatically added to your Redeemable Balance"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "bg-slate-50 rounded-2xl p-3 border border-slate-200",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-slate-600 font-bold",
									children: seniorMode ? "جیت پر +50 / +100 پوائنٹس ملتے ہیں" : "Win a match to earn +50 / +100 JoyPoints!"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: initializeMatch,
									className: "py-3 rounded-2xl bg-slate-900 text-white font-extrabold text-xs shadow-md tap-bounce flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Play Again" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleBackToSetup,
									className: "py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-xs shadow-xs tap-bounce",
									children: "Change Mode"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-extrabold text-xs shadow-md tap-bounce",
								children: "Return to Home"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdBannerSlot, {
								placement: "games",
								userEmail,
								hasAdFree,
								seniorMode
							})
						]
					})
				})
			]
		})
	});
};
export { LudoGame };

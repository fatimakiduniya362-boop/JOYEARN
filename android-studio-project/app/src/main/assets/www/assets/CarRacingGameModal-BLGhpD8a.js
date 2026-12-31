import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { M as Star, Nn as CircleCheck, Rn as ChevronRight, S as Trophy, at as Play, c as VolumeX, et as RotateCcw, jt as Lock, l as Volume2, r as X, tn as Flag } from "./vendor-ui-JvhZ-o4O.js";
import { p as setDoc, r as getDoc, y as doc } from "./vendor-firebase-aozOg_fo.js";
import { d as isServiceLevelFirestoreUnavailable, g as markFirestoreServiceUnavailable, l as isFirestoreServiceUnavailableBlocked, o as getFirestoreDB } from "./firestoreService-BQ9vCBX8.js";
// src/services/carRacingEngine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var CAR_RACING_LEVELS = [
	{
		level: 0,
		name: "Coastal Qualifier",
		laps: 2,
		lapLengthMeters: 780,
		targetPosition: 3,
		rivalPaceScale: .88,
		curveIntensity: 1
	},
	{
		level: 1,
		name: "Sunset Bay Sprint",
		laps: 2,
		lapLengthMeters: 860,
		targetPosition: 3,
		rivalPaceScale: .93,
		curveIntensity: 1.08
	},
	{
		level: 2,
		name: "Palm Promenade",
		laps: 2,
		lapLengthMeters: 940,
		targetPosition: 3,
		rivalPaceScale: .97,
		curveIntensity: 1.15
	},
	{
		level: 3,
		name: "Harbor Chevron Run",
		laps: 2,
		lapLengthMeters: 1020,
		targetPosition: 3,
		rivalPaceScale: 1,
		curveIntensity: 1.2
	},
	{
		level: 4,
		name: "Skyline Apex",
		laps: 2,
		lapLengthMeters: 1080,
		targetPosition: 2,
		rivalPaceScale: 1.03,
		curveIntensity: 1.25
	},
	{
		level: 5,
		name: "Ferris Glow Circuit",
		laps: 3,
		lapLengthMeters: 920,
		targetPosition: 2,
		rivalPaceScale: 1.05,
		curveIntensity: 1.3
	},
	{
		level: 6,
		name: "Neon Nitro Mile",
		laps: 3,
		lapLengthMeters: 980,
		targetPosition: 2,
		rivalPaceScale: 1.08,
		curveIntensity: 1.34
	},
	{
		level: 7,
		name: "Twin Flame Cup",
		laps: 3,
		lapLengthMeters: 1040,
		targetPosition: 2,
		rivalPaceScale: 1.11,
		curveIntensity: 1.38
	},
	{
		level: 8,
		name: "Golden Hour Clash",
		laps: 3,
		lapLengthMeters: 1100,
		targetPosition: 1,
		rivalPaceScale: 1.13,
		curveIntensity: 1.42
	},
	{
		level: 9,
		name: "JoyEarn Grand Prix",
		laps: 3,
		lapLengthMeters: 1200,
		targetPosition: 1,
		rivalPaceScale: 1.16,
		curveIntensity: 1.48
	}
];
var SEGMENT_LENGTH_METERS = 10;
/**
* Shared track & car geometry constants (single source of truth for physics & renderer).
* Normalized lateral space maps directly onto painted road width via `row.halfW * ROAD_USABLE_HALF_WIDTH_RATIO`.
* Painted dashed lane dividers sit at -0.34 and +0.34, forming 3 clean lanes.
*/
var ROAD_USABLE_HALF_WIDTH_RATIO = .85;
var CAR_LANES = [
	-.62,
	0,
	.62
];
var UNIFORM_VEHICLE_COLLISION_WIDTH_NORM = .46;
var UNIFORM_VEHICLE_LENGTH_METERS = 10.5;
var RIVAL_MAX_ABS_X = .78;
var PLAYER_MAX_ABS_X = .89;
var RIVAL_MIN_LATERAL_GAP = UNIFORM_VEHICLE_COLLISION_WIDTH_NORM;
var PLAYER_RIVAL_MIN_LATERAL_GAP = UNIFORM_VEHICLE_COLLISION_WIDTH_NORM;
var HARD_CAR_LONGITUDINAL_GAP_METERS = UNIFORM_VEHICLE_LENGTH_METERS;
var LANE_CHANGE_CLEAR_LATERAL_GAP = .5;
function getLevelConfig(level) {
	return CAR_RACING_LEVELS[Math.max(0, Math.min(CAR_RACING_LEVELS.length - 1, Math.floor(level)))];
}
function buildCoastalTrackSegments(config) {
	const count = Math.round(config.lapLengthMeters / SEGMENT_LENGTH_METERS);
	const segs = [];
	const scale = config.curveIntensity;
	for (let i = 0; i < count; i++) {
		const t = i / count;
		let curve = 0;
		let hill = 0;
		if (t < .24) {
			curve = Math.sin(t / .24 * Math.PI) * .85 * scale;
			hill = .04;
		} else if (t < .42) {
			curve = Math.sin((t - .24) / .18 * Math.PI * 2) * .45 * scale;
			hill = -.03;
		} else if (t < .68) {
			curve = -Math.sin((t - .42) / .26 * Math.PI) * 1.05 * scale;
			hill = .06;
		} else if (t < .86) {
			curve = Math.sin((t - .68) / .18 * Math.PI) * .9 * scale;
			hill = -.05;
		} else {
			curve = .18 * scale * Math.sin((t - .86) / .14 * Math.PI);
			hill = 0;
		}
		segs.push({
			index: i,
			curve,
			hill,
			hasChevrons: Math.abs(curve) > .36
		});
	}
	return segs;
}
function sampleTrackAt(segments, distanceMeters) {
	const len = segments.length;
	const totalMeters = len * SEGMENT_LENGTH_METERS;
	const exactIdx = (distanceMeters % totalMeters + totalMeters) % totalMeters / SEGMENT_LENGTH_METERS;
	const i0 = Math.floor(exactIdx) % len;
	const i1 = (i0 + 1) % len;
	const frac = exactIdx - Math.floor(exactIdx);
	const s0 = segments[i0];
	const s1 = segments[i1];
	return {
		segmentIndex: i0,
		fraction: frac,
		curve: s0.curve + (s1.curve - s0.curve) * frac,
		hill: s0.hill + (s1.hill - s0.hill) * frac,
		hasChevrons: s0.hasChevrons || s1.hasChevrons
	};
}
function buildLeaderboard(playerDist, rivals) {
	const entries = [{
		id: "you",
		name: "You",
		isPlayer: true,
		distance: playerDist
	}, ...rivals.map((r) => ({
		id: r.id,
		name: r.name,
		isPlayer: false,
		distance: r.distance
	}))];
	entries.sort((a, b) => b.distance - a.distance);
	return entries.map((e, idx) => ({
		rank: idx + 1,
		id: e.id,
		name: e.name,
		isPlayer: e.isPlayer,
		distance: e.distance
	}));
}
function createInitialCarRaceState(levelIndex) {
	const levelConfig = getLevelConfig(levelIndex);
	const segments = buildCoastalTrackSegments(levelConfig);
	const p = levelConfig.rivalPaceScale;
	const rivals = [
		{
			id: "turbomax",
			name: "TurboMax",
			color: "#2563eb",
			accentColor: "#38bdf8",
			hasSpoiler: true,
			plateLabel: "TURBO",
			x: .62,
			targetX: .62,
			distance: 112,
			speedKmh: 162 * p,
			baseSpeedKmh: 194 * p,
			laneChangeTimer: 2.1,
			wheelPhase: 0
		},
		{
			id: "speedrider",
			name: "SpeedRider",
			color: "#facc15",
			accentColor: "#111827",
			hasSpoiler: true,
			plateLabel: "SPEED",
			x: -.62,
			targetX: -.62,
			distance: 84,
			speedKmh: 158 * p,
			baseSpeedKmh: 186 * p,
			laneChangeTimer: 1.6,
			wheelPhase: .5
		},
		{
			id: "racerpro",
			name: "RacerPro",
			color: "#94a3b8",
			accentColor: "#d4a359",
			hasSpoiler: false,
			plateLabel: "RACER",
			x: -.62,
			targetX: -.62,
			distance: 32,
			speedKmh: 152 * p,
			baseSpeedKmh: 180 * p,
			laneChangeTimer: 2.5,
			wheelPhase: 1.1
		},
		{
			id: "nitroking",
			name: "NitroKing",
			color: "#10b981",
			accentColor: "#ecfdf5",
			hasSpoiler: true,
			plateLabel: "NITRO",
			x: .62,
			targetX: .62,
			distance: 18,
			speedKmh: 140 * p,
			baseSpeedKmh: 173 * p,
			laneChangeTimer: 1.9,
			wheelPhase: 1.8
		},
		{
			id: "fastlane",
			name: "FastLane",
			color: "#f97316",
			accentColor: "#fff7ed",
			hasSpoiler: false,
			plateLabel: "FAST",
			x: 0,
			targetX: 0,
			distance: 4,
			speedKmh: 136 * p,
			baseSpeedKmh: 168 * p,
			laneChangeTimer: 2.8,
			wheelPhase: 2.3
		}
	];
	const playerDist = 48;
	const leaderboard = buildLeaderboard(playerDist, rivals);
	const playerPos = leaderboard.find((l) => l.isPlayer)?.rank || 3;
	return {
		levelConfig,
		status: "racing",
		segments,
		segmentLengthMeters: SEGMENT_LENGTH_METERS,
		player: {
			x: 0,
			distance: playerDist,
			speedKmh: 142,
			steerInput: 0,
			bodyRoll: 0,
			driftAngle: 0,
			isDrifting: false,
			driftPointsTick: 0,
			nitroFuel: 68,
			isNitroActive: false,
			nitroPointsTick: 0,
			wheelPhase: 0,
			bumpShake: 0,
			collisionCooldownSec: 0
		},
		rivals,
		leaderboard,
		position: playerPos,
		currentLap: 1,
		raceTimeMs: 0,
		elapsedSec: 0,
		driftFlashSec: .9,
		nitroFlashSec: .9,
		lastDriftGain: 50,
		lastNitroGain: 20,
		particles: [],
		passedLevel: false,
		finishPosition: 6,
		finishTimeMs: 0
	};
}
function clamp(v, min, max) {
	return v < min ? min : v > max ? max : v;
}
function isLaneClear(candidateX, currentX, selfDist, others, longitudinalClearance = 22, lateralClearance = LANE_CHANGE_CLEAR_LATERAL_GAP) {
	const minSweepX = Math.min(currentX, candidateX) - .08;
	const maxSweepX = Math.max(currentX, candidateX) + .08;
	for (let i = 0; i < others.length; i++) {
		const other = others[i];
		const absDz = Math.abs(other.distance - selfDist);
		if (absDz < longitudinalClearance && Math.abs(other.x - candidateX) < lateralClearance) return false;
		if (absDz < 10.5 && other.x >= minSweepX && other.x <= maxSweepX) return false;
	}
	return true;
}
function separatePairLaterally(aX, aMin, aMax, bX, bMin, bMax, minGap, aWeight = .5) {
	const dx = bX - aX;
	const absDx = Math.abs(dx);
	if (absDx >= minGap) return [
		aX,
		bX,
		true
	];
	const need = minGap - absDx;
	const dir = dx === 0 ? aX >= 0 ? -1 : 1 : Math.sign(dx);
	let nextA = clamp(aX - dir * need * aWeight, aMin, aMax);
	let nextB = clamp(bX + dir * need * (1 - aWeight), bMin, bMax);
	const achieved = Math.abs(nextB - nextA);
	if (achieved < minGap) {
		const remain = minGap - achieved;
		nextA = clamp(nextA - dir * remain, aMin, aMax);
		nextB = clamp(nextB + dir * Math.max(0, minGap - Math.abs(nextB - nextA)), bMin, bMax);
	}
	return [
		nextA,
		nextB,
		Math.abs(nextB - nextA) >= minGap - 1e-4
	];
}
function stepCarRaceState(state, input, rawDt) {
	if (state.status !== "racing") return state;
	const dt = Math.min(.05, Math.max(.001, rawDt));
	const next = {
		...state,
		player: { ...state.player },
		rivals: state.rivals.map((r) => ({ ...r })),
		particles: state.particles.map((p) => ({ ...p }))
	};
	const pl = next.player;
	next.elapsedSec += dt;
	next.raceTimeMs += dt * 1e3;
	next.driftFlashSec = Math.max(0, next.driftFlashSec - dt);
	next.nitroFlashSec = Math.max(0, next.nitroFlashSec - dt);
	pl.bumpShake = Math.max(0, pl.bumpShake - dt * 2.6);
	pl.collisionCooldownSec = Math.max(0, pl.collisionCooldownSec - dt);
	pl.isNitroActive = input.nitro && pl.nitroFuel > 1.5;
	if (pl.isNitroActive) {
		pl.nitroFuel = Math.max(0, pl.nitroFuel - dt * 24);
		next.nitroFlashSec = Math.max(next.nitroFlashSec, .35);
		pl.nitroPointsTick += dt;
		if (pl.nitroPointsTick >= .6) {
			pl.nitroPointsTick = 0;
			next.lastNitroGain = 20;
		}
	} else if (pl.speedKmh > 120) pl.nitroFuel = Math.min(100, pl.nitroFuel + dt * 2.4);
	const topNormalKmh = 232;
	const maxAllowedKmh = pl.isNitroActive ? 308 : topNormalKmh;
	if (input.brake) pl.speedKmh = Math.max(0, pl.speedKmh - 195 * dt);
	else if (input.accelerate || pl.isNitroActive) {
		const accelRate = pl.isNitroActive ? 175 : 88;
		const speedRatio = pl.speedKmh / maxAllowedKmh;
		const effectiveAccel = accelRate * Math.max(.28, 1.15 - speedRatio * .72);
		pl.speedKmh = Math.min(maxAllowedKmh, pl.speedKmh + effectiveAccel * dt);
	} else {
		const drag = 28 + pl.speedKmh * .24;
		pl.speedKmh = Math.max(0, pl.speedKmh - drag * dt);
	}
	if (!pl.isNitroActive && pl.speedKmh > topNormalKmh) pl.speedKmh = Math.max(topNormalKmh, pl.speedKmh - 42 * dt);
	const targetSteer = clamp(input.steer, -1, 1);
	pl.steerInput += (targetSteer - pl.steerInput) * Math.min(1, dt * 11);
	const trackSample = sampleTrackAt(next.segments, pl.distance);
	const speedNorm = clamp(pl.speedKmh / 220, 0, 1.4);
	const centrifugal = -trackSample.curve * .44 * speedNorm * speedNorm;
	const steerAuthority = (.35 + speedNorm * .95) * 1.42;
	pl.x += (pl.steerInput * steerAuthority + centrifugal) * dt;
	const hardTurn = Math.abs(pl.steerInput) > .38 && pl.speedKmh > 92;
	const brakeSlide = input.brake && Math.abs(pl.steerInput) > .2 && pl.speedKmh > 65;
	pl.isDrifting = hardTurn || brakeSlide;
	if (pl.isDrifting) {
		pl.driftPointsTick += dt;
		pl.nitroFuel = Math.min(100, pl.nitroFuel + dt * 11.5);
		if (pl.driftPointsTick >= .45) {
			pl.driftPointsTick = 0;
			next.lastDriftGain = 50;
			next.driftFlashSec = .75;
		}
		if (next.particles.length < 48) {
			next.particles.push({
				x: pl.x - .14,
				y: 0,
				vx: -pl.steerInput * .35 + (Math.random() - .5) * .18,
				vy: .4 + Math.random() * .3,
				life: .45,
				maxLife: .45,
				size: 10 + Math.random() * 8,
				kind: "smoke"
			});
			next.particles.push({
				x: pl.x + .14,
				y: 0,
				vx: -pl.steerInput * .35 + (Math.random() - .5) * .18,
				vy: .4 + Math.random() * .3,
				life: .45,
				maxLife: .45,
				size: 10 + Math.random() * 8,
				kind: "smoke"
			});
		}
	} else pl.driftPointsTick = 0;
	const targetRoll = pl.steerInput * .085 * Math.min(1, speedNorm + .25);
	const targetDrift = pl.isDrifting ? pl.steerInput * .13 : pl.steerInput * .04;
	pl.bodyRoll += (targetRoll - pl.bodyRoll) * Math.min(1, dt * 10);
	pl.driftAngle += (targetDrift - pl.driftAngle) * Math.min(1, dt * 10);
	if (pl.isNitroActive && next.particles.length < 52) next.particles.push({
		x: pl.x + (Math.random() < .5 ? -.07 : .07),
		y: .06,
		vx: (Math.random() - .5) * .22,
		vy: -.25 - Math.random() * .25,
		life: .24,
		maxLife: .24,
		size: 4 + Math.random() * 4,
		kind: "nitro_spark"
	});
	const playerMs = pl.speedKmh / 3.6;
	pl.distance += playerMs * dt;
	pl.wheelPhase = (pl.wheelPhase + playerMs * dt * .38) % (Math.PI * 2);
	if (Math.abs(pl.x) > .9) {
		const sign = Math.sign(pl.x);
		pl.x = sign * .89;
		if (pl.speedKmh > 55) {
			pl.speedKmh = Math.max(38, pl.speedKmh * .82);
			pl.bumpShake = .65;
			if (next.particles.length < 56) for (let k = 0; k < 4; k++) next.particles.push({
				x: pl.x + sign * .08,
				y: .2,
				vx: -sign * (.25 + Math.random() * .35),
				vy: .5 + Math.random() * .5,
				life: .32,
				maxLife: .32,
				size: 4,
				kind: "spark"
			});
		}
	}
	const rivalOrder = next.rivals.map((_, idx) => idx);
	rivalOrder.sort((a, b) => next.rivals[b].distance - next.rivals[a].distance);
	for (let oi = 0; oi < rivalOrder.length; oi++) {
		const i = rivalOrder[oi];
		const r = next.rivals[i];
		const rSample = sampleTrackAt(next.segments, r.distance);
		const curveSlowdown = Math.max(.84, 1 - Math.abs(rSample.curve) * .11);
		const others = [{
			distance: pl.distance,
			x: pl.x,
			speedKmh: pl.speedKmh
		}];
		for (let j = 0; j < next.rivals.length; j++) {
			if (j === i) continue;
			const other = next.rivals[j];
			others.push({
				distance: other.distance,
				x: other.x,
				speedKmh: other.speedKmh
			});
		}
		const catchupBoost = clamp((pl.distance - r.distance) * .14, -14, 22);
		let desiredKmh = r.baseSpeedKmh * curveSlowdown + catchupBoost;
		let blocker = null;
		let blockerDz = Infinity;
		for (let k = 0; k < others.length; k++) {
			const o = others[k];
			const dz = o.distance - r.distance;
			if (dz <= 0 || dz > 30) continue;
			const sameCurrent = Math.abs(o.x - r.x) < RIVAL_MIN_LATERAL_GAP;
			const sameTarget = Math.abs(o.x - r.targetX) < RIVAL_MIN_LATERAL_GAP;
			if ((sameCurrent || sameTarget) && dz < blockerDz) {
				blocker = o;
				blockerDz = dz;
			}
		}
		if (Math.abs(r.targetX - r.x) > .08 && !isLaneClear(r.targetX, r.x, r.distance, others, 14.5, .46)) {
			let nearestLane = CAR_LANES[0];
			let bestDist = Infinity;
			for (const lane of CAR_LANES) {
				const d = Math.abs(lane - r.x);
				if (d < bestDist) {
					bestDist = d;
					nearestLane = lane;
				}
			}
			r.targetX = nearestLane;
		}
		const playerClosingBehind = pl.distance < r.distance && r.distance - pl.distance < 26 && Math.abs(pl.x - r.x) < .46 && pl.speedKmh > r.speedKmh + 8;
		r.laneChangeTimer -= dt;
		const needsOvertake = blocker !== null && blockerDz < 24 && (r.speedKmh > blocker.speedKmh + 3 || desiredKmh > blocker.speedKmh + 4);
		if (r.laneChangeTimer <= 0 || needsOvertake || playerClosingBehind) {
			const safeLanes = CAR_LANES.filter((lane) => Math.abs(lane - r.x) > .12 && isLaneClear(lane, r.x, r.distance, others));
			if (safeLanes.length > 0) {
				safeLanes.sort((a, b) => Math.abs(a - r.x) - Math.abs(b - r.x));
				if (needsOvertake || playerClosingBehind) {
					r.targetX = safeLanes[0];
					r.laneChangeTimer = 1.4;
				} else {
					r.targetX = safeLanes[(Math.floor(next.elapsedSec * 2) + i) % safeLanes.length];
					r.laneChangeTimer = 1.9 + (i * 7 + Math.floor(next.elapsedSec)) % 4 * .45;
				}
			} else r.laneChangeTimer = needsOvertake ? .45 : .9;
		}
		if (blocker !== null) {
			if (blockerDz <= 16) desiredKmh = Math.min(desiredKmh, Math.max(40, blocker.speedKmh - 6));
			else {
				const blend = (blockerDz - 16) / Math.max(1, 14);
				const safeCap = blocker.speedKmh + (desiredKmh - blocker.speedKmh) * clamp(blend, 0, 1);
				desiredKmh = Math.min(desiredKmh, safeCap);
			}
		}
		r.speedKmh += (desiredKmh - r.speedKmh) * Math.min(1, dt * (blocker && blockerDz < 18 ? 5.2 : 2.2));
		r.speedKmh = Math.max(35, Math.min(265, r.speedKmh));
		r.distance += r.speedKmh / 3.6 * dt;
		r.wheelPhase = (r.wheelPhase + r.speedKmh / 3.6 * dt * .38) % (Math.PI * 2);
		let safeNextX = clamp(r.x + (r.targetX - r.x) * Math.min(1, dt * 2.1), -.78, RIVAL_MAX_ABS_X);
		for (let k = 0; k < others.length; k++) {
			const o = others[k];
			if (Math.abs(o.distance - r.distance) < 10.5) {
				const minLat = k === 0 ? PLAYER_RIVAL_MIN_LATERAL_GAP : RIVAL_MIN_LATERAL_GAP;
				if (Math.abs(safeNextX - o.x) < minLat && Math.abs(r.x - o.x) >= minLat - .02) {
					safeNextX = r.x;
					break;
				}
			}
		}
		r.x = clamp(safeNextX, -.78, RIVAL_MAX_ABS_X);
	}
	let playerCollidedThisStep = false;
	let playerCollisionDz = 0;
	let playerCollisionRival = null;
	for (let iter = 0; iter < 3; iter++) {
		rivalOrder.sort((a, b) => next.rivals[b].distance - next.rivals[a].distance);
		for (let aIdx = 0; aIdx < rivalOrder.length; aIdx++) {
			const front = next.rivals[rivalOrder[aIdx]];
			for (let bIdx = aIdx + 1; bIdx < rivalOrder.length; bIdx++) {
				const back = next.rivals[rivalOrder[bIdx]];
				const dz = front.distance - back.distance;
				const absDx = Math.abs(back.x - front.x);
				if (dz < 10.5 && absDx < .46) {
					const preferLateral = dz <= 3.5 || .46 - absDx < .16;
					let resolved = false;
					if (preferLateral) {
						const [fx, bx, ok] = separatePairLaterally(front.x, -.78, RIVAL_MAX_ABS_X, back.x, -.78, RIVAL_MAX_ABS_X, RIVAL_MIN_LATERAL_GAP, .5);
						if (ok) {
							front.x = fx;
							back.x = bx;
							resolved = true;
						}
					}
					if (!resolved) {
						back.distance = front.distance - HARD_CAR_LONGITUDINAL_GAP_METERS;
						back.speedKmh = Math.min(back.speedKmh, Math.max(35, front.speedKmh - 1));
					}
				}
			}
		}
		for (let i = 0; i < next.rivals.length; i++) {
			const r = next.rivals[i];
			const dz = r.distance - pl.distance;
			const absDz = Math.abs(dz);
			const absDx = Math.abs(r.x - pl.x);
			if (absDz < 10.5 && absDx < .46) {
				if (!playerCollidedThisStep) {
					playerCollidedThisStep = true;
					playerCollisionDz = dz;
					playerCollisionRival = r;
				}
				const preferLateral = absDz <= 3.5 || absDx >= .3;
				let resolved = false;
				if (preferLateral) {
					const [px, rx, ok] = separatePairLaterally(pl.x, -.89, PLAYER_MAX_ABS_X, r.x, -.78, RIVAL_MAX_ABS_X, PLAYER_RIVAL_MIN_LATERAL_GAP, .55);
					if (ok) {
						pl.x = px;
						r.x = rx;
						resolved = true;
					}
				}
				if (!resolved) {
					if (dz >= 0) pl.distance = Math.max(0, r.distance - HARD_CAR_LONGITUDINAL_GAP_METERS);
					else {
						r.distance = pl.distance - HARD_CAR_LONGITUDINAL_GAP_METERS;
						r.speedKmh = Math.min(r.speedKmh, Math.max(35, pl.speedKmh));
					}
				}
			}
		}
	}
	pl.x = clamp(Number.isFinite(pl.x) ? pl.x : 0, -.89, PLAYER_MAX_ABS_X);
	for (let i = 0; i < next.rivals.length; i++) next.rivals[i].x = clamp(Number.isFinite(next.rivals[i].x) ? next.rivals[i].x : 0, -.78, RIVAL_MAX_ABS_X);
	const allActors = [{
		isPlayer: true,
		rivalIdx: -1
	}, ...next.rivals.map((_, idx) => ({
		isPlayer: false,
		rivalIdx: idx
	}))];
	const getDist = (a) => a.isPlayer ? pl.distance : next.rivals[a.rivalIdx].distance;
	const getX = (a) => a.isPlayer ? pl.x : next.rivals[a.rivalIdx].x;
	allActors.sort((a, b) => getDist(b) - getDist(a));
	for (let aIdx = 0; aIdx < allActors.length; aIdx++) {
		const front = allActors[aIdx];
		for (let bIdx = aIdx + 1; bIdx < allActors.length; bIdx++) {
			const back = allActors[bIdx];
			const fDist = getDist(front);
			const bDist = getDist(back);
			const minLat = front.isPlayer || back.isPlayer ? PLAYER_RIVAL_MIN_LATERAL_GAP : RIVAL_MIN_LATERAL_GAP;
			if (fDist - bDist < 10.5 && Math.abs(getX(back) - getX(front)) < minLat) {
				const targetBackDist = fDist - HARD_CAR_LONGITUDINAL_GAP_METERS;
				if (targetBackDist >= 0) {
					if (back.isPlayer) pl.distance = targetBackDist;
					else {
						const br = next.rivals[back.rivalIdx];
						br.distance = targetBackDist;
						const frontSpeed = front.isPlayer ? pl.speedKmh : next.rivals[front.rivalIdx].speedKmh;
						br.speedKmh = Math.min(br.speedKmh, Math.max(35, frontSpeed));
					}
				} else {
					const targetFrontDist = bDist + HARD_CAR_LONGITUDINAL_GAP_METERS;
					if (front.isPlayer) pl.distance = targetFrontDist;
					else next.rivals[front.rivalIdx].distance = targetFrontDist;
				}
			}
		}
	}
	if (playerCollidedThisStep && playerCollisionRival && pl.collisionCooldownSec <= 0) {
		pl.collisionCooldownSec = .45;
		pl.bumpShake = .85;
		if (playerCollisionDz > 0 && pl.speedKmh > playerCollisionRival.speedKmh) {
			pl.speedKmh = Math.max(45, Math.min(pl.speedKmh * .82, playerCollisionRival.speedKmh + 6));
			playerCollisionRival.speedKmh = Math.min(265, playerCollisionRival.speedKmh + 12);
		} else pl.speedKmh = Math.max(40, pl.speedKmh * .92);
		for (let s = 0; s < 5 && next.particles.length < 56; s++) next.particles.push({
			x: (pl.x + playerCollisionRival.x) * .5,
			y: .24,
			vx: (Math.random() - .5) * .6,
			vy: .3 + Math.random() * .6,
			life: .3,
			maxLife: .3,
			size: 4,
			kind: "spark"
		});
	}
	next.particles = next.particles.map((p) => ({
		...p,
		x: p.x + p.vx * dt,
		y: p.y + p.vy * dt,
		life: p.life - dt
	})).filter((p) => p.life > 0);
	next.leaderboard = buildLeaderboard(pl.distance, next.rivals);
	next.position = next.leaderboard.find((e) => e.isPlayer)?.rank || 6;
	const totalRaceMeters = next.levelConfig.laps * next.levelConfig.lapLengthMeters;
	next.currentLap = Math.min(next.levelConfig.laps, Math.max(1, Math.floor(pl.distance / next.levelConfig.lapLengthMeters) + 1));
	if (pl.distance >= totalRaceMeters) {
		next.status = "finished";
		next.finishPosition = next.position;
		next.finishTimeMs = Math.round(next.raceTimeMs);
		next.passedLevel = next.position <= next.levelConfig.targetPosition;
	}
	return next;
}
var STORAGE_PREFIX = "joyearn_car_racing_v1_";
function createDefaultCarRacingProgress(uid) {
	return {
		uid: uid || "local",
		currentLevel: 0,
		highestUnlockedLevel: 0,
		unlockedProgress: 0,
		completedLevels: [],
		levelBestTimesMs: {},
		levelBestPositions: {},
		levelStars: {},
		totalRacesCompleted: 0,
		totalWins: 0,
		soundEnabled: true,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function sanitizeLevelArray(raw) {
	if (!Array.isArray(raw)) return [];
	const valid = /* @__PURE__ */ new Set();
	for (const item of raw) {
		const n = Math.floor(Number(item));
		if (Number.isFinite(n) && n >= 0 && n < 10) valid.add(n);
	}
	return Array.from(valid).sort((a, b) => a - b);
}
function sanitizeNumericRecord(raw) {
	if (!raw || typeof raw !== "object") return {};
	const out = {};
	for (const [k, v] of Object.entries(raw)) {
		const lvl = Math.floor(Number(k));
		const val = Number(v);
		if (Number.isFinite(lvl) && lvl >= 0 && lvl < 10 && Number.isFinite(val) && val > 0) out[lvl] = val;
	}
	return out;
}
function normalizeProgress(uid, raw) {
	const base = createDefaultCarRacingProgress(uid);
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
	const completedLevels = sanitizeLevelArray(raw.completedLevels);
	const highestCompletedNext = completedLevels.length > 0 ? Math.min(9, Math.max(...completedLevels) + 1) : 0;
	const highestUnlockedLevel = Math.max(0, Math.min(9, Math.max(highestCompletedNext, Math.floor(Number(raw.highestUnlockedLevel) || 0))));
	const verifiedUnlocked = Math.min(highestUnlockedLevel, highestCompletedNext);
	const rawCurrent = Math.floor(Number(raw.currentLevel) || 0);
	return {
		uid,
		currentLevel: Math.max(0, Math.min(verifiedUnlocked, rawCurrent)),
		highestUnlockedLevel: verifiedUnlocked,
		unlockedProgress: verifiedUnlocked,
		completedLevels,
		levelBestTimesMs: sanitizeNumericRecord(raw.levelBestTimesMs),
		levelBestPositions: sanitizeNumericRecord(raw.levelBestPositions),
		levelStars: sanitizeNumericRecord(raw.levelStars),
		totalRacesCompleted: Math.max(0, Math.floor(Number(raw.totalRacesCompleted) || 0)),
		totalWins: Math.max(0, Math.floor(Number(raw.totalWins) || 0)),
		soundEnabled: typeof raw.soundEnabled === "boolean" ? raw.soundEnabled : true,
		updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : base.updatedAt
	};
}
function loadCarRacingProgress(uid) {
	const safeUid = uid || "local";
	const fallback = createDefaultCarRacingProgress(safeUid);
	if (typeof window === "undefined" || typeof localStorage === "undefined") return fallback;
	try {
		const raw = localStorage.getItem(`${STORAGE_PREFIX}${safeUid}`);
		if (!raw) return fallback;
		return normalizeProgress(safeUid, JSON.parse(raw));
	} catch {
		return fallback;
	}
}
function saveCarRacingProgress(uid, progress) {
	const safeUid = uid || progress.uid || "local";
	const normalized = normalizeProgress(safeUid, {
		...progress,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	});
	if (typeof window !== "undefined" && typeof localStorage !== "undefined") try {
		localStorage.setItem(`${STORAGE_PREFIX}${safeUid}`, JSON.stringify(normalized));
	} catch {}
	return normalized;
}
async function persistCarRacingProgressToCloud(uid, progress) {
	if (!uid || uid === "local" || uid === "guest" || isFirestoreServiceUnavailableBlocked()) return;
	const db = getFirestoreDB();
	if (!db) return;
	try {
		const ref = doc(db, "users", uid, "game_task_progress", "car_racing_v1");
		await setDoc(ref, {
			...progress,
			uid,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		}, { merge: true });
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "persistCarRacingProgressToCloud", {
			targetUid: uid,
			path: `users/${uid}/game_task_progress/car_racing_v1`
		});
	}
}
async function syncCarRacingProgressFromCloud(uid) {
	const local = loadCarRacingProgress(uid);
	if (!uid || uid === "local" || uid === "guest" || isFirestoreServiceUnavailableBlocked()) return local;
	const db = getFirestoreDB();
	if (!db) return local;
	try {
		const ref = doc(db, "users", uid, "game_task_progress", "car_racing_v1");
		const snap = await getDoc(ref);
		if (!snap.exists()) return local;
		const remote = normalizeProgress(uid, snap.data());
		const mergedCompleted = Array.from(/* @__PURE__ */ new Set([...local.completedLevels, ...remote.completedLevels])).sort((a, b) => a - b);
		const bestTimes = { ...local.levelBestTimesMs };
		for (const [k, v] of Object.entries(remote.levelBestTimesMs)) {
			const lvl = Number(k);
			bestTimes[lvl] = bestTimes[lvl] ? Math.min(bestTimes[lvl], v) : v;
		}
		const bestPositions = { ...local.levelBestPositions };
		for (const [k, v] of Object.entries(remote.levelBestPositions)) {
			const lvl = Number(k);
			bestPositions[lvl] = bestPositions[lvl] ? Math.min(bestPositions[lvl], v) : v;
		}
		const levelStars = { ...local.levelStars };
		for (const [k, v] of Object.entries(remote.levelStars)) {
			const lvl = Number(k);
			levelStars[lvl] = Math.max(levelStars[lvl] || 0, v);
		}
		return saveCarRacingProgress(uid, {
			uid,
			currentLevel: Math.max(local.currentLevel, remote.currentLevel),
			highestUnlockedLevel: Math.max(local.highestUnlockedLevel, remote.highestUnlockedLevel),
			unlockedProgress: Math.max(local.unlockedProgress, remote.unlockedProgress),
			completedLevels: mergedCompleted,
			levelBestTimesMs: bestTimes,
			levelBestPositions: bestPositions,
			levelStars,
			totalRacesCompleted: Math.max(local.totalRacesCompleted, remote.totalRacesCompleted),
			totalWins: Math.max(local.totalWins, remote.totalWins),
			soundEnabled: local.soundEnabled,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
	} catch {
		return local;
	}
}
function calculateRacingStars(position, maxQualifyingPosition) {
	if (position > maxQualifyingPosition) return 0;
	if (position === 1) return 3;
	if (position === 2) return 2;
	return 1;
}
function recordCarRacingFinish(uid, params) {
	const safeUid = uid || "local";
	const prev = loadCarRacingProgress(safeUid);
	const { level, position, maxQualifyingPosition, timeMs } = params;
	const passed = position >= 1 && position <= maxQualifyingPosition;
	const stars = calculateRacingStars(position, maxQualifyingPosition);
	const completedSet = new Set(prev.completedLevels);
	let unlockedNextLevel = null;
	let nextHighest = prev.highestUnlockedLevel;
	if (passed) {
		completedSet.add(level);
		if (level + 1 < 10 && level + 1 > prev.highestUnlockedLevel) {
			nextHighest = level + 1;
			unlockedNextLevel = level + 1;
		} else if (level + 1 > nextHighest && level + 1 < 10) nextHighest = level + 1;
	}
	const nextBestTimes = { ...prev.levelBestTimesMs };
	if (passed && timeMs > 0) nextBestTimes[level] = nextBestTimes[level] ? Math.min(nextBestTimes[level], timeMs) : timeMs;
	const nextBestPos = { ...prev.levelBestPositions };
	if (position >= 1 && position <= 6) nextBestPos[level] = nextBestPos[level] ? Math.min(nextBestPos[level], position) : position;
	const nextStars = { ...prev.levelStars };
	if (stars > 0) nextStars[level] = Math.max(nextStars[level] || 0, stars);
	const saved = saveCarRacingProgress(safeUid, {
		...prev,
		currentLevel: unlockedNextLevel !== null ? unlockedNextLevel : level,
		highestUnlockedLevel: nextHighest,
		unlockedProgress: nextHighest,
		completedLevels: Array.from(completedSet).sort((a, b) => a - b),
		levelBestTimesMs: nextBestTimes,
		levelBestPositions: nextBestPos,
		levelStars: nextStars,
		totalRacesCompleted: prev.totalRacesCompleted + 1,
		totalWins: prev.totalWins + (position === 1 ? 1 : 0),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	});
	if (safeUid && safeUid !== "local" && safeUid !== "guest") persistCarRacingProgressToCloud(safeUid, saved);
	return {
		progress: saved,
		passed,
		unlockedNextLevel,
		stars
	};
}
// src/racing/coastalCanvasRenderer.ts
/**
* ============================================================================
* JOYEARN CAR RACING — COASTAL SUNSET CANVAS RENDERER
* ============================================================================
* Renders the exact coastal sunset race environment, wet asphalt reflections,
* JoyEarn Car Racing checkered gantry, glowing blue chevrons, red/white curbs,
* helicopter, hot air balloon, Ferris wheel, sailboat, red JoyEarn supercar
* with twin blue nitro flames, and rival GT cars at smooth 60 FPS.
*/
function getRoadHalfWidthFraction(depthNorm, isPortrait) {
	const farHalfW = isPortrait ? .365 : .255;
	const nearHalfW = isPortrait ? .475 : .455;
	return farHalfW + Math.pow(1 - Math.max(0, Math.min(1, depthNorm)), 1.35) * (nearHalfW - farHalfW);
}
/**
* Single uniform rendering dimension standard shared by the player car and
* every opponent car regardless of road distance or screen position.
* Sized from the narrowest (farthest) painted lane so all 6 cars remain
* strictly identical AND completely inside their lanes with clean gaps.
*/
function computeUniformVehicleMetrics(viewportWidth, viewportHeight) {
	const isPortrait = viewportWidth < viewportHeight;
	const laneFittedWidth = viewportWidth * getRoadHalfWidthFraction(1, isPortrait) * .6 * .84;
	const heightLimitedScale = viewportHeight / 620 * 1.1;
	const maxDesignScale = isPortrait ? .68 : 1;
	const scale = Math.max(.36, Math.min(laneFittedWidth / 160, heightLimitedScale, maxDesignScale));
	const width = 160 * scale;
	const height = 76 * scale;
	return {
		scale,
		width,
		height,
		wheelWidth: width * .135,
		wheelHeight: height * .36
	};
}
var cachedBackdrop = null;
function createOffscreenCanvas(w, h) {
	if (typeof document === "undefined") return null;
	try {
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(w));
		canvas.height = Math.max(1, Math.round(h));
		return canvas;
	} catch {
		return null;
	}
}
function drawRoundedRect(ctx, x, y, w, h, r) {
	const rad = Math.min(r, w * .5, h * .5);
	ctx.beginPath();
	ctx.moveTo(x + rad, y);
	ctx.lineTo(x + w - rad, y);
	ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
	ctx.lineTo(x + w, y + h - rad);
	ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
	ctx.lineTo(x + rad, y + h);
	ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
	ctx.lineTo(x, y + rad);
	ctx.quadraticCurveTo(x, y, x + rad, y);
	ctx.closePath();
}
function drawPalmTree(ctx, x, baseY, height, lean, darkness = 1) {
	if (height < 6) return;
	const topX = x + lean * height * .22;
	const topY = baseY - height;
	ctx.save();
	ctx.strokeStyle = darkness > .7 ? "#261a14" : "#3a2519";
	ctx.lineWidth = Math.max(1.5, height * .055);
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(x, baseY);
	ctx.quadraticCurveTo(x + lean * height * .08, baseY - height * .52, topX, topY);
	ctx.stroke();
	const frondCount = 7;
	const frondLen = height * .42;
	for (let i = 0; i < frondCount; i++) {
		const angle = -Math.PI + i / 6 * Math.PI * 1.15 - .12;
		const fx = topX + Math.cos(angle) * frondLen;
		const fy = topY + Math.sin(angle) * frondLen * .65 + frondLen * .28;
		ctx.strokeStyle = i % 2 === 0 ? "#1b3b22" : "#2b5429";
		ctx.lineWidth = Math.max(1.2, height * .032);
		ctx.beginPath();
		ctx.moveTo(topX, topY);
		ctx.quadraticCurveTo(topX + Math.cos(angle) * frondLen * .55, topY + Math.sin(angle) * frondLen * .25, fx, fy);
		ctx.stroke();
	}
	ctx.restore();
}
function drawHelicopter(ctx, x, y, scale, elapsedSec) {
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(scale, scale);
	ctx.rotate(Math.sin(elapsedSec * 1.8) * .05);
	ctx.strokeStyle = "#1e293b";
	ctx.lineWidth = 2.2;
	ctx.beginPath();
	ctx.moveTo(-16, 13);
	ctx.lineTo(14, 13);
	ctx.moveTo(-10, 8);
	ctx.lineTo(-10, 13);
	ctx.moveTo(6, 8);
	ctx.lineTo(6, 13);
	ctx.stroke();
	ctx.fillStyle = "#f8fafc";
	ctx.beginPath();
	ctx.moveTo(-8, -2);
	ctx.lineTo(-34, -5);
	ctx.lineTo(-37, -12);
	ctx.lineTo(-32, -12);
	ctx.lineTo(-29, -4);
	ctx.lineTo(-8, 3);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#dc2626";
	ctx.fillRect(-26, -4, 15, 2.5);
	ctx.fillStyle = "#f8fafc";
	ctx.beginPath();
	ctx.ellipse(0, 1, 18, 10, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#dc2626";
	ctx.fillRect(-13, 1, 27, 3.2);
	ctx.fillStyle = "#1e3a8a";
	ctx.beginPath();
	ctx.ellipse(8, -1.5, 8, 6, .2, -Math.PI * .65, Math.PI * .4);
	ctx.fill();
	ctx.fillStyle = "#334155";
	ctx.fillRect(-2, -13, 4, 6);
	const bladeSpan = 28 + Math.sin(elapsedSec * 42) * 14;
	ctx.strokeStyle = "rgba(226, 232, 240, 0.45)";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.ellipse(0, -13, 34, 3.5, 0, 0, Math.PI * 2);
	ctx.stroke();
	ctx.strokeStyle = "#0f172a";
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(-bladeSpan, -13);
	ctx.lineTo(bladeSpan, -13);
	ctx.stroke();
	const tailSpin = Math.cos(elapsedSec * 36) * 5;
	ctx.beginPath();
	ctx.moveTo(-34, -8 - tailSpin);
	ctx.lineTo(-34, -8 + tailSpin);
	ctx.stroke();
	ctx.restore();
}
function drawHotAirBalloon(ctx, x, y, scale, elapsedSec) {
	ctx.save();
	ctx.translate(x, y + Math.sin(elapsedSec * 1.1) * 4);
	ctx.scale(scale, scale);
	const colors = [
		"#7e22ce",
		"#ec4899",
		"#f97316",
		"#facc15",
		"#38bdf8"
	];
	for (let i = 0; i < 5; i++) {
		const startA = -Math.PI * .85 + i * .34;
		ctx.fillStyle = colors[i];
		ctx.beginPath();
		ctx.moveTo(0, 22);
		ctx.ellipse(0, 0, 18 - Math.abs(i - 2) * 3.5, 22, 0, startA, startA + .5);
		ctx.closePath();
		ctx.fill();
	}
	const g = ctx.createRadialGradient(-5, -6, 3, 0, 0, 22);
	g.addColorStop(0, "rgba(255, 240, 200, 0.35)");
	g.addColorStop(1, "rgba(30, 10, 60, 0.28)");
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.ellipse(0, 0, 18, 22, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#78350f";
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.moveTo(-4, 21);
	ctx.lineTo(-3, 29);
	ctx.moveTo(4, 21);
	ctx.lineTo(3, 29);
	ctx.stroke();
	ctx.fillStyle = "#92400e";
	ctx.fillRect(-4, 29, 8, 6);
	ctx.restore();
}
function drawFerrisWheel(ctx, cx, cy, radius, elapsedSec) {
	ctx.save();
	ctx.translate(cx, cy);
	ctx.strokeStyle = "rgba(88, 28, 135, 0.72)";
	ctx.lineWidth = 2.6;
	ctx.beginPath();
	ctx.moveTo(-radius * .45, radius * 1.15);
	ctx.lineTo(0, 0);
	ctx.lineTo(radius * .45, radius * 1.15);
	ctx.stroke();
	const spin = elapsedSec * .26;
	ctx.strokeStyle = "rgba(217, 70, 239, 0.55)";
	ctx.lineWidth = 1.2;
	const spokeCount = 14;
	for (let i = 0; i < spokeCount; i++) {
		const a = spin + i / spokeCount * Math.PI * 2;
		const gx = Math.cos(a) * radius;
		const gy = Math.sin(a) * radius;
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.lineTo(gx, gy);
		ctx.stroke();
		ctx.fillStyle = i % 2 === 0 ? "#f472b6" : "#38bdf8";
		ctx.fillRect(gx - 2.5, gy - 1.5, 5, 4);
	}
	ctx.strokeStyle = "rgba(244, 114, 182, 0.85)";
	ctx.lineWidth = 2.4;
	ctx.beginPath();
	ctx.arc(0, 0, radius, 0, Math.PI * 2);
	ctx.stroke();
	ctx.strokeStyle = "rgba(168, 85, 247, 0.7)";
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.arc(0, 0, radius * .78, 0, Math.PI * 2);
	ctx.stroke();
	ctx.restore();
}
function drawUniformVehicle(ctx, cx, cy, metrics, spec) {
	const { scale, width: w, height: h, wheelWidth: tireW, wheelHeight: tireH } = metrics;
	const speedBob = spec.isPlayer ? Math.sin(spec.elapsedSec * 22) * Math.min(1.6, spec.speedKmh / 150) : 0;
	ctx.save();
	ctx.translate(cx, cy + speedBob);
	ctx.rotate(spec.tiltAngle);
	ctx.fillStyle = "rgba(5, 8, 22, 0.68)";
	ctx.beginPath();
	ctx.ellipse(0, 5 * scale, w * .54, h * .18, 0, 0, Math.PI * 2);
	ctx.fill();
	if (spec.isNitroActive) {
		const underGlow = ctx.createRadialGradient(0, 8 * scale, 4, 0, 8 * scale, w * .55);
		underGlow.addColorStop(0, "rgba(56, 189, 248, 0.55)");
		underGlow.addColorStop(1, "rgba(37, 99, 235, 0)");
		ctx.fillStyle = underGlow;
		ctx.beginPath();
		ctx.ellipse(0, 10 * scale, w * .62, h * .25, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	const treadOffset = spec.wheelPhase / (Math.PI * 2) * 12 % 6;
	for (const side of [-1, 1]) {
		ctx.save();
		const tx = side * w * .435;
		const ty = -tireH * .5 + 2 * scale;
		ctx.translate(tx, ty);
		ctx.rotate(spec.steerInput * .06);
		ctx.fillStyle = "#070a12";
		drawRoundedRect(ctx, -tireW * .5, -tireH * .5, tireW, tireH, 4 * scale);
		ctx.fill();
		ctx.strokeStyle = "rgba(148, 163, 184, 0.26)";
		ctx.lineWidth = Math.max(1, 1.4 * scale);
		for (let r = -tireH * .35 + treadOffset; r < tireH * .35; r += Math.max(3, 6 * scale)) {
			ctx.beginPath();
			ctx.moveTo(-tireW * .34, r);
			ctx.lineTo(tireW * .34, r);
			ctx.stroke();
		}
		ctx.restore();
	}
	const bodyGrad = ctx.createLinearGradient(0, -h * .9, 0, -h * .12);
	bodyGrad.addColorStop(0, spec.bodyStops[0]);
	bodyGrad.addColorStop(.28, spec.bodyStops[1]);
	bodyGrad.addColorStop(.68, spec.bodyStops[2]);
	bodyGrad.addColorStop(1, spec.bodyStops[3]);
	ctx.fillStyle = bodyGrad;
	ctx.beginPath();
	ctx.moveTo(-w * .48, -h * .18);
	ctx.quadraticCurveTo(-w * .49, -h * .54, -w * .41, -h * .68);
	ctx.lineTo(-w * .29, -h * .79);
	ctx.lineTo(w * .29, -h * .79);
	ctx.lineTo(w * .41, -h * .68);
	ctx.quadraticCurveTo(w * .49, -h * .54, w * .48, -h * .18);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "rgba(255, 224, 178, 0.28)";
	ctx.beginPath();
	ctx.ellipse(-w * .3, -h * .67, w * .085, h * .04, -.2, 0, Math.PI * 2);
	ctx.ellipse(w * .3, -h * .67, w * .085, h * .04, .2, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = spec.roofColor;
	ctx.beginPath();
	ctx.moveTo(-w * .31, -h * .77);
	ctx.quadraticCurveTo(-w * .25, -h * 1.12, 0, -h * 1.14);
	ctx.quadraticCurveTo(w * .25, -h * 1.12, w * .31, -h * .77);
	ctx.closePath();
	ctx.fill();
	const glassGrad = ctx.createLinearGradient(0, -h * 1.08, 0, -h * .72);
	glassGrad.addColorStop(0, "#0f172a");
	glassGrad.addColorStop(.5, "#1e293b");
	glassGrad.addColorStop(1, "#3b2c4e");
	ctx.fillStyle = glassGrad;
	ctx.beginPath();
	ctx.moveTo(-w * .25, -h * .77);
	ctx.quadraticCurveTo(-w * .18, -h * 1.07, 0, -h * 1.08);
	ctx.quadraticCurveTo(w * .18, -h * 1.07, w * .25, -h * .77);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = spec.glassHighlight;
	ctx.beginPath();
	ctx.ellipse(-w * .05, -h * .94, w * .14, h * .045, -.06, 0, Math.PI * 2);
	ctx.fill();
	if (spec.hasSpoiler) {
		ctx.fillStyle = "#090d16";
		ctx.fillRect(-w * .25, -h * .89, w * .032, h * .2);
		ctx.fillRect(w * .218, -h * .89, w * .032, h * .2);
		ctx.beginPath();
		ctx.moveTo(-w * .45, -h * .87);
		ctx.lineTo(-w * .47, -h * .97);
		ctx.lineTo(-w * .42, -h * .98);
		ctx.lineTo(-w * .4, -h * .87);
		ctx.closePath();
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(w * .45, -h * .87);
		ctx.lineTo(w * .47, -h * .97);
		ctx.lineTo(w * .42, -h * .98);
		ctx.lineTo(w * .4, -h * .87);
		ctx.closePath();
		ctx.fill();
		const wingGrad = ctx.createLinearGradient(0, -h * .95, 0, -h * .86);
		wingGrad.addColorStop(0, "#334155");
		wingGrad.addColorStop(1, "#020617");
		ctx.fillStyle = wingGrad;
		ctx.beginPath();
		ctx.moveTo(-w * .44, -h * .94);
		ctx.quadraticCurveTo(0, -h * .91, w * .44, -h * .94);
		ctx.lineTo(w * .43, -h * .87);
		ctx.quadraticCurveTo(0, -h * .84, -w * .43, -h * .87);
		ctx.closePath();
		ctx.fill();
	}
	ctx.fillStyle = "#090d16";
	ctx.fillRect(-w * .45, -h * .46, w * .04, h * .2);
	ctx.fillRect(w * .41, -h * .46, w * .04, h * .2);
	ctx.save();
	ctx.fillStyle = spec.braking ? "rgba(255, 30, 56, 0.36)" : "rgba(225, 29, 72, 0.24)";
	for (const side of [-1, 1]) {
		ctx.beginPath();
		ctx.moveTo(side * w * .435, -h * .635);
		ctx.lineTo(side * w * .14, -h * .578);
		ctx.lineTo(side * w * .165, -h * .47);
		ctx.lineTo(side * w * .408, -h * .502);
		ctx.closePath();
		ctx.fill();
	}
	ctx.fillStyle = spec.braking ? "#ff2a40" : "#f43f5e";
	ctx.beginPath();
	ctx.moveTo(-w * .41, -h * .61);
	ctx.lineTo(-w * .16, -h * .56);
	ctx.lineTo(-w * .18, -h * .49);
	ctx.lineTo(-w * .39, -h * .52);
	ctx.closePath();
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(w * .41, -h * .61);
	ctx.lineTo(w * .16, -h * .56);
	ctx.lineTo(w * .18, -h * .49);
	ctx.lineTo(w * .39, -h * .52);
	ctx.closePath();
	ctx.fill();
	if (spec.braking) {
		ctx.fillStyle = "#fecdd3";
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(side * w * .37, -h * .58);
			ctx.lineTo(side * w * .2, -h * .55);
			ctx.lineTo(side * w * .21, -h * .525);
			ctx.lineTo(side * w * .36, -h * .545);
			ctx.closePath();
			ctx.fill();
		}
	}
	ctx.restore();
	ctx.fillStyle = "#e2e8f0";
	ctx.beginPath();
	ctx.arc(0, -h * .53, Math.max(1.5, 2.2 * scale), 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#050814";
	ctx.beginPath();
	ctx.moveTo(-w * .4, -h * .15);
	ctx.lineTo(-w * .34, -h * .34);
	ctx.lineTo(w * .34, -h * .34);
	ctx.lineTo(w * .4, -h * .15);
	ctx.closePath();
	ctx.fill();
	ctx.strokeStyle = "#1e293b";
	ctx.lineWidth = Math.max(1, 1.5 * scale);
	for (const fx of [
		-.14,
		-.05,
		.05,
		.14
	]) {
		ctx.beginPath();
		ctx.moveTo(w * fx, -h * .25);
		ctx.lineTo(w * fx, -h * .13);
		ctx.stroke();
	}
	const pw = w * .34;
	const ph = h * .155;
	const blueW = pw * .105;
	ctx.fillStyle = "#f8fafc";
	drawRoundedRect(ctx, -pw * .5, -h * .425, pw, ph, Math.max(1.2, 2.2 * scale));
	ctx.fill();
	ctx.fillStyle = "#1d4ed8";
	drawRoundedRect(ctx, -pw * .5, -h * .425, blueW, ph, Math.max(1, 1.6 * scale));
	ctx.fill();
	ctx.fillStyle = "#0f172a";
	ctx.font = `900 ${Math.max(5.5, Math.round(7.4 * scale))}px "Plus Jakarta Sans", system-ui, sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(spec.plateLabel, blueW * .55, -h * .425 + ph * .53, pw - blueW - 3 * scale);
	for (const ex of [-w * .265, w * .265]) {
		const ey = -h * .215;
		ctx.fillStyle = spec.isNitroActive ? "#38bdf8" : "#0f172a";
		ctx.strokeStyle = "#64748b";
		ctx.lineWidth = Math.max(1, 1.2 * scale);
		ctx.beginPath();
		ctx.arc(ex, ey, Math.max(2.5, 4.8 * scale), 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		if (spec.isNitroActive) {
			const flicker = .85 + Math.sin(spec.elapsedSec * 48 + ex) * .22;
			const flameLen = 52 * scale * flicker;
			const flameW = 12 * scale;
			const outer = ctx.createLinearGradient(ex, ey, ex, ey + flameLen);
			outer.addColorStop(0, "#e0f2fe");
			outer.addColorStop(.28, "#38bdf8");
			outer.addColorStop(.68, "#2563eb");
			outer.addColorStop(1, "rgba(37, 99, 235, 0)");
			ctx.fillStyle = outer;
			ctx.beginPath();
			ctx.moveTo(ex - flameW * .55, ey);
			ctx.quadraticCurveTo(ex - flameW * .9, ey + flameLen * .45, ex, ey + flameLen);
			ctx.quadraticCurveTo(ex + flameW * .9, ey + flameLen * .45, ex + flameW * .55, ey);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			ctx.moveTo(ex - flameW * .26, ey);
			ctx.lineTo(ex, ey + flameLen * .48);
			ctx.lineTo(ex + flameW * .26, ey);
			ctx.closePath();
			ctx.fill();
		} else if (spec.isAccelerating && spec.speedKmh > 60) {
			ctx.fillStyle = "rgba(56, 189, 248, 0.32)";
			ctx.beginPath();
			ctx.arc(ex, ey + 2 * scale, Math.max(2, 3.2 * scale), 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.restore();
}
function drawRivalCar(ctx, rival, sx, sy, metrics, curveAngle, elapsedSec) {
	drawUniformVehicle(ctx, sx, sy, metrics, {
		plateLabel: rival.plateLabel,
		bodyStops: [
			rival.accentColor,
			rival.color,
			rival.color,
			"#111827"
		],
		roofColor: rival.color,
		glassHighlight: "rgba(251, 191, 36, 0.26)",
		tiltAngle: curveAngle * .08,
		steerInput: 0,
		wheelPhase: rival.wheelPhase,
		speedKmh: rival.speedKmh,
		elapsedSec,
		braking: false,
		isNitroActive: false,
		isAccelerating: rival.speedKmh > 90,
		isPlayer: false,
		hasSpoiler: true
	});
}
function drawPlayerJoyEarnCar(ctx, cx, cy, metrics, state, input) {
	const pl = state.player;
	drawUniformVehicle(ctx, cx, cy, metrics, {
		plateLabel: "JoyEarn",
		bodyStops: [
			"#ff4d57",
			"#e11d28",
			"#b91c1c",
			"#5b0c12"
		],
		roofColor: "#dc2626",
		glassHighlight: "rgba(251, 146, 60, 0.26)",
		tiltAngle: pl.bodyRoll + pl.driftAngle * .38,
		steerInput: pl.steerInput,
		wheelPhase: pl.wheelPhase,
		speedKmh: pl.speedKmh,
		elapsedSec: state.elapsedSec,
		braking: input.brake,
		isNitroActive: pl.isNitroActive,
		isAccelerating: input.accelerate,
		isPlayer: true,
		hasSpoiler: true
	});
}
function buildCoastalBackdropCache(width, height, horizonY) {
	const padX = 120;
	const skyGroundCanvas = createOffscreenCanvas(width + 32, height + 32);
	const skylineCanvas = createOffscreenCanvas(width + 240, horizonY + 40);
	const cloudCanvas = createOffscreenCanvas(250, 76);
	const sunRadius = Math.max(80, Math.round(width * .34));
	const sunGlowCanvas = createOffscreenCanvas(sunRadius * 2, sunRadius * 2);
	if (!skyGroundCanvas || !skylineCanvas || !cloudCanvas || !sunGlowCanvas) return null;
	const sgCtx = skyGroundCanvas.getContext("2d");
	if (sgCtx) {
		const skyGrad = sgCtx.createLinearGradient(0, 0, 0, horizonY + 12);
		skyGrad.addColorStop(0, "#3e3176");
		skyGrad.addColorStop(.28, "#7a4a8d");
		skyGrad.addColorStop(.58, "#cb6372");
		skyGrad.addColorStop(.84, "#f59852");
		skyGrad.addColorStop(1, "#ffe085");
		sgCtx.fillStyle = skyGrad;
		sgCtx.fillRect(0, 0, skyGroundCanvas.width, horizonY + 28);
		const groundGrad = sgCtx.createLinearGradient(0, horizonY + 16, 0, height + 32);
		groundGrad.addColorStop(0, "#2a223a");
		groundGrad.addColorStop(.45, "#1e2536");
		groundGrad.addColorStop(1, "#0f172a");
		sgCtx.fillStyle = groundGrad;
		sgCtx.fillRect(0, horizonY + 16, skyGroundCanvas.width, skyGroundCanvas.height - (horizonY + 16));
	}
	const cCtx = cloudCanvas.getContext("2d");
	if (cCtx) {
		cCtx.save();
		cCtx.translate(125, 38);
		cCtx.scale(1.27, .32);
		const cGrad = cCtx.createRadialGradient(0, 0, 4, 0, 0, 92);
		cGrad.addColorStop(0, "rgba(255, 200, 155, 0.42)");
		cGrad.addColorStop(.6, "rgba(205, 110, 150, 0.2)");
		cGrad.addColorStop(1, "rgba(120, 60, 120, 0)");
		cCtx.fillStyle = cGrad;
		cCtx.beginPath();
		cCtx.arc(0, 0, 92, 0, Math.PI * 2);
		cCtx.fill();
		cCtx.restore();
	}
	const sunCtx = sunGlowCanvas.getContext("2d");
	if (sunCtx) {
		const sunGlow = sunCtx.createRadialGradient(sunRadius, sunRadius, 8, sunRadius, sunRadius, sunRadius);
		sunGlow.addColorStop(0, "rgba(255, 244, 180, 0.92)");
		sunGlow.addColorStop(.35, "rgba(251, 165, 82, 0.42)");
		sunGlow.addColorStop(1, "rgba(251, 146, 60, 0)");
		sunCtx.fillStyle = sunGlow;
		sunCtx.fillRect(0, 0, sunRadius * 2, sunRadius * 2);
	}
	const slCtx = skylineCanvas.getContext("2d");
	if (slCtx) {
		const skylineBaseX = padX + width * .42;
		for (const t of [
			{
				x: -.06,
				w: .04,
				h: .11,
				color: "#3b4f85"
			},
			{
				x: 0,
				w: .048,
				h: .16,
				color: "#2b4782"
			},
			{
				x: .055,
				w: .036,
				h: .13,
				color: "#45598c"
			},
			{
				x: .1,
				w: .052,
				h: .22,
				color: "#254380",
				spire: true
			},
			{
				x: .16,
				w: .046,
				h: .18,
				color: "#3b4a7d",
				warm: true
			},
			{
				x: .21,
				w: .038,
				h: .145,
				color: "#475580"
			},
			{
				x: .255,
				w: .044,
				h: .125,
				color: "#56507d",
				warm: true
			}
		]) {
			const tx = skylineBaseX + t.x * width;
			const tw = t.w * width;
			const th = t.h * height;
			const ty = horizonY - th;
			const tg = slCtx.createLinearGradient(tx, ty, tx + tw, horizonY);
			tg.addColorStop(0, t.color);
			tg.addColorStop(.55, t.warm ? "#c26b4a" : "#3b5998");
			tg.addColorStop(1, "#f59e0b");
			slCtx.fillStyle = tg;
			slCtx.fillRect(tx, ty, tw, th + 4);
			if (t.spire) {
				slCtx.fillStyle = "#93c5fd";
				slCtx.fillRect(tx + tw * .46, ty - height * .04, 2, height * .04);
			}
			slCtx.fillStyle = "rgba(254, 240, 138, 0.52)";
			for (let wy = ty + 6; wy < horizonY - 8; wy += 7) for (let wx = tx + 4; wx < tx + tw - 5; wx += 6) if (Math.floor(wx + wy) % 3 !== 0) slCtx.fillRect(wx, wy, 2.5, 3.2);
		}
		const tallPalmH = Math.min(height * .29, width * .52);
		drawPalmTree(slCtx, padX + width * .72, horizonY + 8, tallPalmH, .18, .9);
		drawPalmTree(slCtx, padX + width * .77, horizonY + 4, height * .14, -.1, .8);
		drawPalmTree(slCtx, padX + width * .29, horizonY + 6, height * .12, -.14, .8);
	}
	return {
		width,
		height,
		horizonY,
		skyGroundCanvas,
		skylineCanvas,
		skylinePadX: padX,
		cloudCanvas,
		sunGlowCanvas
	};
}
function renderCoastalRaceFrame(ctx, width, height, state, input) {
	const pl = state.player;
	const horizonY = Math.round(height * .415);
	const trackSample = sampleTrackAt(state.segments, pl.distance);
	if (!cachedBackdrop || cachedBackdrop.width !== width || cachedBackdrop.height !== height || cachedBackdrop.horizonY !== horizonY) cachedBackdrop = buildCoastalBackdropCache(width, height, horizonY);
	const shakeX = pl.bumpShake > 0 ? Math.sin(state.elapsedSec * 70) * pl.bumpShake * 7 : 0;
	const shakeY = pl.bumpShake > 0 ? Math.cos(state.elapsedSec * 82) * pl.bumpShake * 5 : 0;
	ctx.save();
	ctx.translate(shakeX, shakeY);
	if (cachedBackdrop) ctx.drawImage(cachedBackdrop.skyGroundCanvas, -16, -16);
	else {
		const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
		skyGrad.addColorStop(0, "#3e3176");
		skyGrad.addColorStop(.28, "#7a4a8d");
		skyGrad.addColorStop(.58, "#cb6372");
		skyGrad.addColorStop(.84, "#f59852");
		skyGrad.addColorStop(1, "#ffe085");
		ctx.fillStyle = skyGrad;
		ctx.fillRect(-16, -16, width + 32, horizonY + 32);
		const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
		groundGrad.addColorStop(0, "#2a223a");
		groundGrad.addColorStop(.45, "#1e2536");
		groundGrad.addColorStop(1, "#0f172a");
		ctx.fillStyle = groundGrad;
		ctx.fillRect(-16, horizonY, width + 32, height - horizonY + 16);
	}
	const skyParallax = -pl.x * 36 - trackSample.curve * 48;
	for (let i = 0; i < 6; i++) {
		const cx = (width * (.12 + i * .18) + skyParallax * .35 + state.elapsedSec * (i % 2 === 0 ? 4 : -2.5)) % (width + 180) - 90;
		const cy = height * (.07 + i % 3 * .065);
		if (cachedBackdrop) ctx.drawImage(cachedBackdrop.cloudCanvas, cx - 125, cy - 38);
		else {
			ctx.fillStyle = "rgba(255, 195, 155, 0.24)";
			ctx.beginPath();
			ctx.ellipse(cx, cy, 115, 26, 0, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	const sunX = width * .6 + skyParallax * .4;
	const sunY = horizonY - height * .02;
	if (cachedBackdrop) {
		ctx.save();
		ctx.beginPath();
		ctx.rect(0, 0, width, horizonY + 12);
		ctx.clip();
		const half = cachedBackdrop.sunGlowCanvas.width * .5;
		ctx.drawImage(cachedBackdrop.sunGlowCanvas, sunX - half, sunY - half);
		ctx.restore();
	}
	const narrowPortrait = width < 520;
	drawHotAirBalloon(ctx, width * (narrowPortrait ? .58 : .4) + skyParallax * .25, height * (narrowPortrait ? .115 : .095), Math.min(width, height) / 720 + .15, state.elapsedSec);
	drawHelicopter(ctx, width * (narrowPortrait ? .48 : .19) + skyParallax * .3, height * (narrowPortrait ? .175 : .085), Math.min(width, height) / 760 + .16, state.elapsedSec);
	const oceanGrad = ctx.createLinearGradient(0, horizonY - 22, 0, horizonY + 62);
	oceanGrad.addColorStop(0, "#c89b8d");
	oceanGrad.addColorStop(.5, "#7e637f");
	oceanGrad.addColorStop(1, "#313254");
	ctx.fillStyle = oceanGrad;
	ctx.beginPath();
	ctx.moveTo(width * .62, horizonY - 12);
	ctx.lineTo(width + 20, horizonY - 16);
	ctx.lineTo(width + 20, horizonY + 54);
	ctx.lineTo(width * .57, horizonY + 34);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#182b22";
	ctx.beginPath();
	ctx.moveTo(-20, horizonY - 4);
	ctx.quadraticCurveTo(width * .34, horizonY - 10, width * .68, horizonY + 2);
	ctx.lineTo(width * .72, horizonY + 14);
	ctx.lineTo(-20, horizonY + 16);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "rgba(255, 224, 150, 0.45)";
	for (let s = 0; s < 5; s++) {
		const sx = width * (.76 + s * .04) + Math.sin(state.elapsedSec * 2 + s) * 6;
		const sy = horizonY - 8 + s * 4;
		ctx.fillRect(sx, sy, 18 - s * 2, 1.5);
	}
	const boatX = width * .855 + skyParallax * .35;
	const boatY = horizonY - 11 + Math.sin(state.elapsedSec * 1.9) * 1.2;
	ctx.fillStyle = "#f8fafc";
	ctx.beginPath();
	ctx.moveTo(boatX, boatY);
	ctx.lineTo(boatX - 2, boatY - 24);
	ctx.lineTo(boatX + 10, boatY - 2);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#334155";
	ctx.fillRect(boatX - 6, boatY, 15, 3);
	drawFerrisWheel(ctx, width * .24 + skyParallax * .45, horizonY - height * .125, Math.min(width, height) * .088, state.elapsedSec);
	if (cachedBackdrop) ctx.drawImage(cachedBackdrop.skylineCanvas, skyParallax * .48 - cachedBackdrop.skylinePadX, 0);
	else drawPalmTree(ctx, width * .72 + skyParallax * .42, horizonY + 8, height * .34, .18, .9);
	const totalSlices = 60;
	const maxViewDist = 205;
	const PLAYER_CAMERA_OFFSET_METERS = 28;
	const baseDist = pl.distance - PLAYER_CAMERA_OFFSET_METERS;
	const isPortrait = width < height;
	const rows = [];
	let curveOffset = 0;
	let curveSlope = 0;
	let hillOffset = 0;
	let prevZ = 0;
	for (let i = 1; i <= totalSlices; i++) {
		const t = i / totalSlices;
		const depthNorm = t * (.45 + .55 * t);
		const z = depthNorm * maxViewDist;
		const stepZ = z - prevZ;
		prevZ = z;
		const worldDist = baseDist + z;
		const sample = sampleTrackAt(state.segments, worldDist);
		const stepScale = stepZ / 2.5;
		curveSlope += sample.curve * .018 * stepScale;
		curveOffset += curveSlope * .16 * stepScale;
		hillOffset += sample.hill * .024 * stepScale;
		const rawY = horizonY + (height - horizonY) * Math.pow(1 - depthNorm, 1.88) - hillOffset * (1 - depthNorm) * 24;
		const sy = Math.max(horizonY, rawY);
		const roadHalfW = width * getRoadHalfWidthFraction(depthNorm, isPortrait);
		const curveShiftScale = isPortrait ? .008 : .012;
		const cx = width * .5 + curveOffset * width * curveShiftScale * depthNorm - pl.x * roadHalfW * .22;
		rows.push({
			y: sy,
			cx,
			halfW: roadHalfW,
			segIdx: Math.floor(worldDist / 6),
			dist: worldDist,
			scale: roadHalfW / (width * .44),
			hasChevron: sample.hasChevrons,
			depthNorm
		});
	}
	for (let i = rows.length - 1; i > 0; i--) {
		const far = rows[i];
		const near = rows[i - 1];
		if (near.y <= far.y) continue;
		const alt = far.segIdx % 2 === 0;
		const rightSpan = far.depthNorm > .55 ? far.cx + far.halfW * 2.2 : width + 40;
		const leftSpan = far.depthNorm > .65 ? far.cx - far.halfW * 2.5 : -40;
		ctx.fillStyle = alt ? "#233229" : "#1b2821";
		ctx.beginPath();
		ctx.moveTo(far.cx + far.halfW, far.y);
		ctx.lineTo(rightSpan, far.y);
		ctx.lineTo(near.depthNorm > .55 ? near.cx + near.halfW * 2.2 : width + 40, near.y);
		ctx.lineTo(near.cx + near.halfW, near.y);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = alt ? "#2a243a" : "#221d31";
		ctx.beginPath();
		ctx.moveTo(leftSpan, far.y);
		ctx.lineTo(far.cx - far.halfW, far.y);
		ctx.lineTo(near.cx - near.halfW, near.y);
		ctx.lineTo(near.depthNorm > .65 ? near.cx - near.halfW * 2.5 : -40, near.y);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = alt ? "#23283b" : "#292f44";
		ctx.beginPath();
		ctx.moveTo(far.cx - far.halfW, far.y);
		ctx.lineTo(far.cx + far.halfW, far.y);
		ctx.lineTo(near.cx + near.halfW, near.y);
		ctx.lineTo(near.cx - near.halfW, near.y);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = alt ? "rgba(251, 158, 72, 0.20)" : "rgba(245, 130, 62, 0.15)";
		ctx.beginPath();
		ctx.moveTo(far.cx + far.halfW * .05, far.y);
		ctx.lineTo(far.cx + far.halfW * .65, far.y);
		ctx.lineTo(near.cx + near.halfW * .65, near.y);
		ctx.lineTo(near.cx + near.halfW * .05, near.y);
		ctx.closePath();
		ctx.fill();
		const edgeW_far = far.halfW * .032;
		const edgeW_near = near.halfW * .032;
		ctx.fillStyle = "#facc15";
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(far.cx + side * far.halfW * .94 - edgeW_far * .5, far.y);
			ctx.lineTo(far.cx + side * far.halfW * .94 + edgeW_far * .5, far.y);
			ctx.lineTo(near.cx + side * near.halfW * .94 + edgeW_near * .5, near.y);
			ctx.lineTo(near.cx + side * near.halfW * .94 - edgeW_near * .5, near.y);
			ctx.closePath();
			ctx.fill();
		}
		if (far.segIdx % 3 === 0) {
			ctx.fillStyle = "rgba(241, 245, 249, 0.58)";
			for (const laneFrac of [-.3, .3]) {
				const lwF = far.halfW * .012;
				const lwN = near.halfW * .012;
				ctx.beginPath();
				ctx.moveTo(far.cx + far.halfW * laneFrac - lwF, far.y);
				ctx.lineTo(far.cx + far.halfW * laneFrac + lwF, far.y);
				ctx.lineTo(near.cx + near.halfW * laneFrac + lwN, near.y);
				ctx.lineTo(near.cx + near.halfW * laneFrac - lwN, near.y);
				ctx.closePath();
				ctx.fill();
			}
		}
		const curbH_far = Math.max(2, far.halfW * .09);
		const curbH_near = Math.max(2, near.halfW * .09);
		const curbW_far = far.halfW * .08;
		const curbW_near = near.halfW * .08;
		ctx.fillStyle = far.segIdx % 2 === 0 ? "#dc2626" : "#f1f5f9";
		for (const side of [-1, 1]) {
			const fx = far.cx + side * (far.halfW + curbW_far * .45);
			const nx = near.cx + side * (near.halfW + curbW_near * .45);
			ctx.beginPath();
			ctx.moveTo(fx - curbW_far * .5, far.y - curbH_far);
			ctx.lineTo(fx + curbW_far * .5, far.y - curbH_far);
			ctx.lineTo(nx + curbW_near * .5, near.y - curbH_near);
			ctx.lineTo(nx - curbW_near * .5, near.y - curbH_near);
			ctx.lineTo(nx - curbW_near * .5, near.y);
			ctx.lineTo(fx - curbW_far * .5, far.y);
			ctx.closePath();
			ctx.fill();
		}
		if (far.hasChevron && far.segIdx % 4 === 0 && i > 5 && i < 48) {
			const glowAlpha = Math.floor(state.elapsedSec * 9 - i * .35) % 4 === 0 ? .96 : .72;
			const chSize = Math.max(5, far.halfW * .14);
			const chX = far.cx - far.halfW * 1.05;
			const chY = far.y - chSize * .85;
			ctx.save();
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.beginPath();
			ctx.moveTo(chX - chSize * .28, chY - chSize * .36);
			ctx.lineTo(chX + chSize * .22, chY);
			ctx.lineTo(chX - chSize * .28, chY + chSize * .36);
			ctx.strokeStyle = `rgba(14, 165, 233, ${glowAlpha * .35})`;
			ctx.lineWidth = Math.max(4, chSize * .48);
			ctx.stroke();
			ctx.strokeStyle = `rgba(56, 189, 248, ${glowAlpha})`;
			ctx.lineWidth = Math.max(2, chSize * .22);
			ctx.stroke();
			ctx.strokeStyle = `rgba(224, 242, 254, ${glowAlpha * .85})`;
			ctx.lineWidth = Math.max(1, chSize * .08);
			ctx.stroke();
			ctx.restore();
		}
	}
	const lapLen = state.levelConfig.lapLengthMeters;
	const gantryPositions = [
		178,
		lapLen,
		lapLen * 2,
		lapLen * 3
	];
	const drawables = [];
	const projectRelToRow = (rel) => {
		const targetDist = baseDist + rel;
		if (rel <= rows[0].dist - baseDist) return rows[0];
		const last = rows[rows.length - 1];
		if (rel >= last.dist - baseDist) return last;
		for (let i = 0; i < rows.length - 1; i++) {
			const a = rows[i];
			const b = rows[i + 1];
			if (targetDist >= a.dist && targetDist <= b.dist) {
				const span = Math.max(1e-4, b.dist - a.dist);
				const t = (targetDist - a.dist) / span;
				return {
					y: a.y + (b.y - a.y) * t,
					cx: a.cx + (b.cx - a.cx) * t,
					halfW: a.halfW + (b.halfW - a.halfW) * t,
					segIdx: t < .5 ? a.segIdx : b.segIdx,
					dist: targetDist,
					scale: a.scale + (b.scale - a.scale) * t,
					hasChevron: a.hasChevron || b.hasChevron,
					depthNorm: a.depthNorm + (b.depthNorm - a.depthNorm) * t
				};
			}
		}
		return last;
	};
	const vehicleMetrics = computeUniformVehicleMetrics(width, height);
	const vehicleHalfW = vehicleMetrics.width * .5;
	const playerRow = projectRelToRow(PLAYER_CAMERA_OFFSET_METERS);
	const playerCarY = Math.max(height * .78, Math.min(height * .875, playerRow.y));
	const mapNormXToRoad = (row, normX) => {
		const maxOffset = Math.max(0, row.halfW * .9 - vehicleHalfW * 1.03);
		const rawX = row.cx + normX * row.halfW * (ROAD_USABLE_HALF_WIDTH_RATIO * 1.12);
		const clampedToRoad = Math.max(row.cx - maxOffset, Math.min(row.cx + maxOffset, rawX));
		return Math.max(vehicleHalfW * 1.05, Math.min(width - vehicleHalfW * 1.05, clampedToRoad));
	};
	if (pl.speedKmh > 135 || pl.isNitroActive) {
		const streakAlpha = pl.isNitroActive ? .28 : Math.min(.18, (pl.speedKmh - 135) / 620);
		ctx.save();
		ctx.strokeStyle = pl.isNitroActive ? `rgba(125, 211, 252, ${streakAlpha})` : `rgba(255, 235, 200, ${streakAlpha})`;
		ctx.lineWidth = 1.4;
		for (let s = 0; s < 12; s++) {
			const seed = (s * 97 + Math.floor(state.elapsedSec * 28)) % 100;
			const side = s % 2 === 0 ? -1 : 1;
			const edgeFrac = .04 + seed % 18 * .01;
			const y1 = horizonY + 18 + s % 6 * ((height - horizonY) * .12);
			const len = pl.isNitroActive ? 68 : 42;
			const x1 = side < 0 ? width * edgeFrac : width * (1 - edgeFrac);
			const x2 = x1 + side * len * .52;
			const y2 = y1 + len * .72;
			ctx.beginPath();
			ctx.moveTo(x1, y1);
			ctx.lineTo(x2, y2);
			ctx.stroke();
		}
		ctx.restore();
	}
	for (const p of state.particles) {
		const alpha = Math.max(0, p.life / p.maxLife);
		const px = mapNormXToRoad(playerRow, p.x);
		const py = playerCarY - p.y * 55;
		ctx.save();
		if (p.kind === "smoke") {
			ctx.fillStyle = `rgba(226, 232, 240, ${alpha * .42})`;
			ctx.beginPath();
			ctx.arc(px, py, p.size * (1.4 - alpha * .4), 0, Math.PI * 2);
			ctx.fill();
		} else if (p.kind === "nitro_spark") {
			ctx.fillStyle = `rgba(56, 189, 248, ${alpha * .85})`;
			ctx.beginPath();
			ctx.arc(px, py + 12, p.size * .65, 0, Math.PI * 2);
			ctx.fill();
		} else {
			ctx.fillStyle = `rgba(253, 224, 71, ${alpha * .9})`;
			ctx.fillRect(px, py, p.size, p.size * .5);
		}
		ctx.restore();
	}
	for (const gDist of gantryPositions) {
		const rel = gDist - baseDist;
		if (rel > 20 && rel < 195) drawables.push({
			kind: "gantry",
			relDist: rel,
			row: projectRelToRow(rel)
		});
	}
	for (const rival of state.rivals) {
		const rel = rival.distance - baseDist;
		if (rel > 2 && rel < 199) drawables.push({
			kind: "rival",
			relDist: rel,
			row: projectRelToRow(rel),
			rival
		});
	}
	drawables.push({
		kind: "player",
		relDist: PLAYER_CAMERA_OFFSET_METERS,
		row: playerRow
	});
	drawables.sort((a, b) => b.relDist - a.relDist);
	for (const item of drawables) {
		const { row } = item;
		if (item.kind === "gantry") {
			const alpha = item.relDist >= 38 ? 1 : Math.max(0, (item.relDist - 20) / 18);
			if (alpha <= .02) continue;
			const spanW = Math.min(width * .94, row.halfW * 2.06);
			const postH = Math.min(height * .3, Math.max(vehicleMetrics.height * 2.05, spanW * .28, 72));
			const gx = Math.max(spanW * .5 + 4, Math.min(width - spanW * .5 - 4, row.cx));
			const gy = row.y;
			ctx.save();
			ctx.globalAlpha = alpha;
			ctx.strokeStyle = "#64748b";
			ctx.lineWidth = Math.max(2, row.scale * 5.2);
			ctx.beginPath();
			ctx.moveTo(gx - spanW * .49, gy);
			ctx.lineTo(gx - spanW * .49, gy - postH);
			ctx.moveTo(gx + spanW * .49, gy);
			ctx.lineTo(gx + spanW * .49, gy - postH);
			ctx.stroke();
			const banW = spanW * .95;
			const banH = Math.max(30, Math.min(48, postH * .34));
			const banX = gx - banW * .5;
			const banY = gy - postH - banH * .15;
			ctx.fillStyle = "#0f172a";
			ctx.strokeStyle = "#94a3b8";
			ctx.lineWidth = 1.5;
			ctx.fillRect(banX, banY, banW, banH);
			ctx.strokeRect(banX, banY, banW, banH);
			const flagW = Math.min(banW * .14, banH * 1.15);
			const cols = 4;
			const rowsChk = 3;
			const cw = flagW / cols;
			const ch = (banH - 4) / rowsChk;
			for (const fxStart of [banX + 2, banX + banW - flagW - 2]) for (let r = 0; r < rowsChk; r++) for (let c = 0; c < cols; c++) {
				ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#090d16";
				ctx.fillRect(fxStart + c * cw, banY + 2 + r * ch, cw, ch);
			}
			const textMaxW = Math.max(40, banW - flagW * 2 - 16);
			if (textMaxW > 48) {
				const titlePx = Math.max(9, Math.min(18, Math.round(banH * .4)));
				const subPx = Math.max(7, Math.min(12, Math.round(banH * .27)));
				ctx.fillStyle = "#fbbf24";
				ctx.textAlign = "center";
				ctx.textBaseline = "middle";
				ctx.font = `900 italic ${titlePx}px "Plus Jakarta Sans", system-ui, sans-serif`;
				ctx.fillText("JoyEarn", gx, banY + banH * .34, textMaxW);
				ctx.fillStyle = "#fde047";
				ctx.font = `800 italic ${subPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
				ctx.fillText("Car Racing", gx, banY + banH * .72, textMaxW);
			}
			ctx.restore();
		} else if (item.kind === "rival") {
			const rival = item.rival;
			const rx = mapNormXToRoad(row, rival.x);
			const rSample = sampleTrackAt(state.segments, rival.distance);
			drawRivalCar(ctx, rival, rx, row.y, vehicleMetrics, rSample.curve, state.elapsedSec);
		} else drawPlayerJoyEarnCar(ctx, mapNormXToRoad(playerRow, pl.x), playerCarY, vehicleMetrics, state, input);
	}
	ctx.restore();
}
// src/components/CarRacingGameModal.tsx
/**
* ============================================================================
* JOYEARN CAR RACING — EXACT VISUAL REPLICA & PLAYABLE GAME MODAL
* ============================================================================
* Preserves 100% of the reference visual layout, cars, HUD, speedometer,
* steering wheel, brake/accelerator pedals, Nitro button, and leaderboard while
* delivering full animated 60 FPS playable gameplay & Level-0 progression.
*/
var import_jsx_runtime = require_jsx_runtime();
var REFERENCE_ART_SRC = "/assets/aistudio/JoyEarn_Coastal_Nitro_Race_dc42beef.png";
function formatRaceTime(ms) {
	const safe = Math.max(0, Math.floor(ms));
	const mins = Math.floor(safe / 6e4);
	const secs = Math.floor(safe % 6e4 / 1e3);
	const tenths = Math.floor(safe % 1e3 / 100);
	return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}
/** Multi-segment rainbow arc speedometer matching the exact reference gauge */
var ArcSpeedometer = ({ speedKmh, compact = false }) => {
	const clamped = Math.max(0, Math.min(300, speedKmh));
	const pct = clamped / 300;
	const startAngle = -132;
	const needleAngle = startAngle + pct * 264;
	const segments = [
		{
			from: -132,
			to: -88,
			color: "#06b6d4"
		},
		{
			from: -86,
			to: -34,
			color: "#4ade80"
		},
		{
			from: -32,
			to: 22,
			color: "#facc15"
		},
		{
			from: 24,
			to: 78,
			color: "#fb923c"
		},
		{
			from: 80,
			to: 132,
			color: "#ef4444"
		}
	];
	const polarToXY = (deg, r) => {
		const rad = (deg - 90) * Math.PI / 180;
		return {
			x: 70 + r * Math.cos(rad),
			y: 70 + r * Math.sin(rad)
		};
	};
	const arcPath = (a1, a2, r) => {
		const p1 = polarToXY(a1, r);
		const p2 = polarToXY(a2, r);
		const largeArc = a2 - a1 > 180 ? 1 : 0;
		return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
	};
	const ticks = Array.from({ length: 13 }, (_, idx) => {
		const a = startAngle + idx / 12 * 264;
		const outer = polarToXY(a, 51);
		const inner = polarToXY(a, idx % 3 === 0 ? 44 : 47);
		return {
			x1: inner.x,
			y1: inner.y,
			x2: outer.x,
			y2: outer.y,
			major: idx % 3 === 0
		};
	});
	const needleTip = polarToXY(needleAngle, 48);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative select-none pointer-events-none ${compact ? "w-[104px] h-[94px]" : "w-[104px] h-[94px] sm:w-[136px] sm:h-[120px]"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 140 124",
			className: "w-full h-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M 18 106 A 56 56 0 1 1 122 106 Z",
					fill: "rgba(12, 16, 36, 0.72)"
				}),
				segments.map((seg, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: arcPath(seg.from, seg.to, 57),
					fill: "none",
					stroke: seg.color,
					strokeWidth: "8.5",
					strokeLinecap: "butt"
				}, i)),
				ticks.map((t, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: t.x1,
					y1: t.y1,
					x2: t.x2,
					y2: t.y2,
					stroke: "#f8fafc",
					strokeWidth: t.major ? 1.8 : 1,
					strokeOpacity: t.major ? .92 : .65
				}, idx)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "70",
					y1: "70",
					x2: needleTip.x,
					y2: needleTip.y,
					stroke: "#ef4444",
					strokeWidth: "2.8",
					strokeLinecap: "round",
					strokeOpacity: "0.88"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: needleTip.x,
					cy: needleTip.y,
					r: "3",
					fill: "#ffffff"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute inset-0 flex flex-col items-center justify-center pt-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `font-black italic tracking-wider text-slate-200 leading-none ${compact ? "text-[9px]" : "text-[9px] sm:text-[11px]"}`,
				children: "KM/H"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `font-black italic text-white leading-none tabular-nums tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${compact ? "text-[26px]" : "text-[26px] sm:text-[36px]"}`,
				"data-testid": "speedometer-value",
				children: Math.round(clamped)
			})]
		})]
	});
};
var CarRacingGameModal = ({ isOpen, onClose, userUid = null, reducedMotion = false }) => {
	const [progress, setProgress] = (0, import_react.useState)(() => loadCarRacingProgress(userUid));
	const [activeLevel, setActiveLevel] = (0, import_react.useState)(() => loadCarRacingProgress(userUid).currentLevel);
	const [raceState, setRaceState] = (0, import_react.useState)(() => createInitialCarRaceState(loadCarRacingProgress(userUid).currentLevel));
	const [wheelVisualDeg, setWheelVisualDeg] = (0, import_react.useState)(0);
	const [showLevelSelect, setShowLevelSelect] = (0, import_react.useState)(false);
	const [pressedControls, setPressedControls] = (0, import_react.useState)({
		accelerate: false,
		brake: false,
		nitro: false
	});
	const [isCompactViewport, setIsCompactViewport] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerWidth < 640 || window.innerHeight < 500 : false);
	const [finishSummary, setFinishSummary] = (0, import_react.useState)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const raceStateRef = (0, import_react.useRef)(raceState);
	const inputRef = (0, import_react.useRef)({
		steer: 0,
		accelerate: false,
		brake: false,
		nitro: false
	});
	const keySteerRef = (0, import_react.useRef)(0);
	const wheelSteerRef = (0, import_react.useRef)(0);
	const wheelDraggingRef = (0, import_react.useRef)({
		active: false,
		centerX: 0,
		pointerId: null
	});
	const audioCtxRef = (0, import_react.useRef)(null);
	const finishHandledRef = (0, import_react.useRef)(false);
	const clearAllHeldControls = (0, import_react.useCallback)(() => {
		inputRef.current = {
			steer: 0,
			accelerate: false,
			brake: false,
			nitro: false
		};
		keySteerRef.current = 0;
		wheelSteerRef.current = 0;
		wheelDraggingRef.current = {
			active: false,
			centerX: 0,
			pointerId: null
		};
		setWheelVisualDeg(0);
		setPressedControls({
			accelerate: false,
			brake: false,
			nitro: false
		});
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			if (audioCtxRef.current) {
				audioCtxRef.current.close().catch(() => {});
				audioCtxRef.current = null;
			}
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof document === "undefined") return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prevOverflow;
		};
	}, [isOpen]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof window === "undefined") return;
		const updateViewportMode = () => {
			setIsCompactViewport(window.innerWidth < 640 || window.innerHeight < 500);
		};
		updateViewportMode();
		window.addEventListener("resize", updateViewportMode);
		window.addEventListener("orientationchange", updateViewportMode);
		return () => {
			window.removeEventListener("resize", updateViewportMode);
			window.removeEventListener("orientationchange", updateViewportMode);
		};
	}, [isOpen]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) {
			clearAllHeldControls();
			return;
		}
		const loaded = loadCarRacingProgress(userUid);
		setProgress(loaded);
		setActiveLevel(loaded.currentLevel);
		const fresh = createInitialCarRaceState(loaded.currentLevel);
		raceStateRef.current = fresh;
		setRaceState(fresh);
		setFinishSummary(null);
		finishHandledRef.current = false;
		if (userUid && userUid !== "local") syncCarRacingProgressFromCloud(userUid).then((merged) => {
			setProgress(merged);
		});
	}, [
		clearAllHeldControls,
		isOpen,
		userUid
	]);
	const playSoundTone = (0, import_react.useCallback)((freq, duration = .08, type = "triangle", gainVal = .04) => {
		if (!progress.soundEnabled || typeof window === "undefined") return;
		try {
			const Ctx = window.AudioContext || window.webkitAudioContext;
			if (!Ctx) return;
			if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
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
	}, [progress.soundEnabled]);
	const startLevelRace = (0, import_react.useCallback)((levelIdx) => {
		const safeLevel = Math.max(0, Math.min(CAR_RACING_LEVELS.length - 1, levelIdx));
		const fresh = createInitialCarRaceState(safeLevel);
		raceStateRef.current = fresh;
		inputRef.current = {
			steer: 0,
			accelerate: false,
			brake: false,
			nitro: false
		};
		keySteerRef.current = 0;
		wheelSteerRef.current = 0;
		finishHandledRef.current = false;
		setWheelVisualDeg(0);
		setPressedControls({
			accelerate: false,
			brake: false,
			nitro: false
		});
		setFinishSummary(null);
		setShowLevelSelect(false);
		setActiveLevel(safeLevel);
		setRaceState(fresh);
		setProgress((prev) => saveCarRacingProgress(userUid, {
			...prev,
			currentLevel: safeLevel
		}));
	}, [userUid]);
	const togglePause = (0, import_react.useCallback)(() => {
		setRaceState((prev) => {
			if (prev.status === "finished") return prev;
			const nextStatus = prev.status === "paused" ? "racing" : "paused";
			const updated = {
				...prev,
				status: nextStatus
			};
			raceStateRef.current = updated;
			return updated;
		});
		setShowLevelSelect(false);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		const keysDown = /* @__PURE__ */ new Set();
		const recomputeKeys = () => {
			const left = keysDown.has("ArrowLeft") || keysDown.has("KeyA");
			const right = keysDown.has("ArrowRight") || keysDown.has("KeyD");
			keySteerRef.current = left && !right ? -1 : right && !left ? 1 : 0;
			const accel = keysDown.has("ArrowUp") || keysDown.has("KeyW");
			const brk = keysDown.has("ArrowDown") || keysDown.has("KeyS");
			const nit = keysDown.has("ShiftLeft") || keysDown.has("ShiftRight") || keysDown.has("Space") || keysDown.has("KeyN");
			inputRef.current.accelerate = accel;
			inputRef.current.brake = brk;
			inputRef.current.nitro = nit;
			inputRef.current.steer = Math.abs(wheelSteerRef.current) > .02 ? wheelSteerRef.current : keySteerRef.current;
			setPressedControls({
				accelerate: accel,
				brake: brk,
				nitro: nit
			});
			setWheelVisualDeg(inputRef.current.steer * 46);
		};
		const onKeyDown = (e) => {
			if (e.code === "Escape" || e.code === "KeyP") {
				e.preventDefault();
				togglePause();
				return;
			}
			if ([
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"Space"
			].includes(e.code)) e.preventDefault();
			keysDown.add(e.code);
			recomputeKeys();
		};
		const onKeyUp = (e) => {
			keysDown.delete(e.code);
			recomputeKeys();
		};
		const onWindowBlur = () => {
			keysDown.clear();
			clearAllHeldControls();
		};
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		window.addEventListener("blur", onWindowBlur);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			window.removeEventListener("blur", onWindowBlur);
		};
	}, [
		clearAllHeldControls,
		isOpen,
		togglePause
	]);
	const drawCanvasSnapshot = (0, import_react.useCallback)((stateToDraw) => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const rect = canvas.getBoundingClientRect();
		const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);
		const cssW = rect.width || (typeof window !== "undefined" ? window.innerWidth : 1280) || 1280;
		const cssH = rect.height || (typeof window !== "undefined" ? window.innerHeight : 720) || 720;
		const targetW = Math.max(320, Math.round(cssW * dpr));
		const targetH = Math.max(240, Math.round(cssH * dpr));
		if (canvas.width !== targetW || canvas.height !== targetH) {
			canvas.width = targetW;
			canvas.height = targetH;
		}
		const ctx = canvas.getContext("2d", { alpha: false }) || canvas.getContext("2d");
		if (ctx) {
			ctx.save();
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			renderCoastalRaceFrame(ctx, cssW, cssH, stateToDraw, inputRef.current);
			ctx.restore();
		}
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		if (raceState.status !== "racing") clearAllHeldControls();
		drawCanvasSnapshot(raceStateRef.current);
		const handleViewportResize = () => {
			drawCanvasSnapshot(raceStateRef.current);
		};
		window.addEventListener("resize", handleViewportResize);
		window.addEventListener("orientationchange", handleViewportResize);
		return () => {
			window.removeEventListener("resize", handleViewportResize);
			window.removeEventListener("orientationchange", handleViewportResize);
		};
	}, [
		activeLevel,
		clearAllHeldControls,
		drawCanvasSnapshot,
		isOpen,
		raceState.status
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || raceState.status !== "racing") return;
		let rafId = 0;
		let disposed = false;
		let lastTime = typeof performance !== "undefined" ? performance.now() : Date.now();
		let lastHudSync = 0;
		const frame = (now) => {
			if (disposed || typeof document !== "undefined" && document.hidden) {
				rafId = 0;
				return;
			}
			const dt = Math.min(.05, Math.max(.001, (now - lastTime) / 1e3));
			lastTime = now;
			const activeSteer = Math.abs(wheelSteerRef.current) > .02 ? wheelSteerRef.current : keySteerRef.current;
			inputRef.current.steer = activeSteer;
			let current = raceStateRef.current;
			if (current.status === "racing") {
				current = stepCarRaceState(current, inputRef.current, reducedMotion ? dt * .85 : dt);
				raceStateRef.current = current;
			}
			drawCanvasSnapshot(current);
			if (current.status === "finished" && !finishHandledRef.current) {
				finishHandledRef.current = true;
				const result = recordCarRacingFinish(userUid, {
					level: current.levelConfig.level,
					position: current.finishPosition,
					maxQualifyingPosition: current.levelConfig.targetPosition,
					timeMs: current.finishTimeMs
				});
				setProgress(result.progress);
				setFinishSummary({
					passed: result.passed,
					position: current.finishPosition,
					timeMs: current.finishTimeMs,
					stars: result.stars,
					unlockedNextLevel: result.unlockedNextLevel
				});
				setRaceState(current);
				playSoundTone(result.passed ? 784 : 260, .28, "triangle", .06);
				rafId = 0;
				return;
			}
			if (now - lastHudSync >= 55) {
				lastHudSync = now;
				setRaceState(current);
			}
			rafId = requestAnimationFrame(frame);
		};
		const handleVisibilityChange = () => {
			if (typeof document === "undefined") return;
			if (document.hidden) {
				if (rafId) {
					cancelAnimationFrame(rafId);
					rafId = 0;
				}
				clearAllHeldControls();
			} else if (!disposed && raceStateRef.current.status === "racing" && rafId === 0) {
				lastTime = typeof performance !== "undefined" ? performance.now() : Date.now();
				rafId = requestAnimationFrame(frame);
			}
		};
		if (typeof document !== "undefined") {
			document.addEventListener("visibilitychange", handleVisibilityChange);
			if (!document.hidden) rafId = requestAnimationFrame(frame);
		} else rafId = requestAnimationFrame(frame);
		return () => {
			disposed = true;
			if (rafId) cancelAnimationFrame(rafId);
			if (typeof document !== "undefined") document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, [
		clearAllHeldControls,
		drawCanvasSnapshot,
		isOpen,
		playSoundTone,
		raceState.status,
		reducedMotion,
		userUid
	]);
	const handleWheelPointerDown = (e) => {
		e.preventDefault();
		const rect = e.currentTarget.getBoundingClientRect();
		const centerX = rect.left + rect.width / 2;
		e.currentTarget.setPointerCapture(e.pointerId);
		wheelDraggingRef.current = {
			active: true,
			centerX,
			pointerId: e.pointerId
		};
		const rel = Math.max(-1, Math.min(1, (e.clientX - centerX) / (rect.width * .42)));
		wheelSteerRef.current = rel;
		setWheelVisualDeg(rel * 48);
	};
	const handleWheelPointerMove = (e) => {
		if (!wheelDraggingRef.current.active || wheelDraggingRef.current.pointerId !== e.pointerId) return;
		const rect = e.currentTarget.getBoundingClientRect();
		const rel = Math.max(-1, Math.min(1, (e.clientX - wheelDraggingRef.current.centerX) / (rect.width * .42)));
		wheelSteerRef.current = rel;
		setWheelVisualDeg(rel * 48);
	};
	const handleWheelPointerEnd = (e) => {
		if (wheelDraggingRef.current.pointerId === e.pointerId) {
			wheelDraggingRef.current.active = false;
			wheelDraggingRef.current.pointerId = null;
			wheelSteerRef.current = 0;
			setWheelVisualDeg(keySteerRef.current * 46);
		}
	};
	const setControlHold = (control, active) => {
		inputRef.current[control] = active;
		setPressedControls((prev) => ({
			...prev,
			[control]: active
		}));
		if (active && control === "nitro" && raceStateRef.current.player.nitroFuel > 2) playSoundTone(640, .14, "sawtooth", .035);
	};
	const nitroPct = (0, import_react.useMemo)(() => Math.max(0, Math.min(100, Math.round(raceState.player.nitroFuel))), [raceState.player.nitroFuel]);
	if (!isOpen) return null;
	const modalContent = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 w-screen h-[100dvh] min-h-screen z-[9999] bg-[#0c1028] overflow-hidden select-none touch-none",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "JoyEarn Car Racing",
		"data-testid": "joyearn-car-racing-modal",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: REFERENCE_ART_SRC,
				alt: "",
				"aria-hidden": "true",
				className: "hidden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: "block w-full h-full",
				"data-testid": "car-racing-canvas"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `pointer-events-none absolute z-20 flex flex-col ${isCompactViewport ? "top-[max(env(safe-area-inset-top),8px)] left-[max(env(safe-area-inset-left),10px)] gap-1.5" : "top-[max(env(safe-area-inset-top),10px)] left-[max(env(safe-area-inset-left),10px)] sm:top-4 sm:left-4 gap-2 sm:gap-3"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex items-start ${isCompactViewport ? "gap-2" : "gap-2 sm:gap-2.5"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: togglePause,
						"aria-label": "Pause Race",
						"data-testid": "racing-pause-btn",
						className: `pointer-events-auto rounded-xl bg-[#272f49]/85 border border-white/25 shadow-[0_4px_14px_rgba(0,0,0,0.45)] flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer ${isCompactViewport ? "w-10 h-10" : "w-11 h-11 sm:w-14 sm:h-14"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `rounded-sm bg-white block ${isCompactViewport ? "w-1.5 h-4" : "w-1.5 sm:w-2 h-5 sm:h-6"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `rounded-sm bg-white block ${isCompactViewport ? "w-1.5 h-4" : "w-1.5 sm:w-2 h-5 sm:h-6"}` })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-0.5 sm:gap-1 pt-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 sm:gap-4 px-2.5 sm:px-3.5 py-0.5 sm:py-1 -skew-x-12 bg-gradient-to-r from-[#131932]/85 via-[#1b2242]/75 to-transparent rounded-sm shadow-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `skew-x-12 font-black italic text-white/95 tracking-wide ${isCompactViewport ? "text-[11px]" : "text-[11px] sm:text-sm"}`,
								children: "POS."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `skew-x-12 font-black italic leading-none tabular-nums ${isCompactViewport ? "text-base" : "text-base sm:text-xl"}`,
								"data-testid": "racing-pos-readout",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#c084fc] drop-shadow-[0_0_8px_rgba(168,85,247,0.9)]",
									children: raceState.position
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white",
									children: "/6"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 sm:gap-4 px-2.5 sm:px-3.5 py-0.5 sm:py-1 -skew-x-12 bg-gradient-to-r from-[#131932]/85 via-[#1b2242]/75 to-transparent rounded-sm shadow-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `skew-x-12 font-black italic text-white/95 tracking-wide ${isCompactViewport ? "text-[11px]" : "text-[11px] sm:text-sm"}`,
								children: "LAP"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `skew-x-12 font-black italic text-white leading-none tabular-nums ${isCompactViewport ? "text-base" : "text-base sm:text-xl"}`,
								"data-testid": "racing-lap-readout",
								children: [
									raceState.currentLap,
									"/",
									raceState.levelConfig.laps
								]
							})]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `flex flex-col gap-[2px] ${isCompactViewport ? "w-[140px] max-[360px]:w-[128px]" : "w-[152px] max-[360px]:w-[132px] sm:w-[205px]"}`,
					"data-testid": "racing-leaderboard",
					children: raceState.leaderboard.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex items-center px-2 py-[2px] -skew-x-12 transition-colors duration-150 ${isCompactViewport ? "gap-2" : "gap-2 sm:gap-3 sm:px-2.5 sm:py-[3px]"} ${entry.isPlayer ? "bg-gradient-to-r from-[#7e22ce] via-[#9333ea] to-[#a855f7]/60 shadow-[0_2px_10px_rgba(147,51,234,0.65)]" : "bg-gradient-to-r from-[#0d1224]/75 via-[#131a30]/55 to-transparent"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `skew-x-12 w-3.5 font-black italic text-white text-center tabular-nums ${isCompactViewport ? "text-[11px]" : "text-[11px] sm:text-sm"}`,
							children: entry.rank
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `skew-x-12 italic truncate ${isCompactViewport ? "text-[11px]" : "text-[11px] sm:text-[13px]"} ${entry.isPlayer ? "font-black text-white" : "font-semibold text-white/90"}`,
							children: entry.name
						})]
					}, entry.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `pointer-events-none absolute z-20 flex flex-col items-end ${isCompactViewport ? "top-[max(env(safe-area-inset-top),6px)] right-[max(env(safe-area-inset-right),10px)] gap-1.5" : "top-[max(env(safe-area-inset-top),8px)] right-[max(env(safe-area-inset-right),10px)] sm:top-3 sm:right-4 gap-3 sm:gap-5"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArcSpeedometer, {
					speedKmh: raceState.player.speedKmh,
					compact: isCompactViewport
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-end gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex items-center justify-end gap-2 px-2.5 min-[360px]:px-3 py-1 bg-gradient-to-l from-[#0b1024]/85 via-[#131a36]/75 to-transparent transition-opacity duration-200 ${isCompactViewport ? "min-w-[116px] min-[360px]:min-w-[128px]" : "min-w-[112px] min-[360px]:min-w-[136px] sm:px-4 sm:py-1.5 sm:min-w-[178px]"} ${raceState.player.isNitroActive || raceState.nitroFlashSec > 0 ? "opacity-100" : "opacity-85"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							viewBox: "0 0 24 24",
							className: `${isCompactViewport ? "w-3.5 h-3.5" : "w-4 h-4 sm:w-5 sm:h-5"} text-[#38bdf8] drop-shadow-[0_0_6px_rgba(56,189,248,0.95)]`,
							fill: "currentColor",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13 2L4 14h6l-1 8 10-12h-6l0-8z" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `font-black italic text-[#facc15] tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${isCompactViewport ? "text-xs" : "text-xs min-[360px]:text-sm sm:text-lg"}`,
							children: ["Nitro +", raceState.lastNitroGain]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex items-center justify-end gap-2 px-2.5 min-[360px]:px-3 py-1 bg-gradient-to-l from-[#0b1024]/85 via-[#131a36]/75 to-transparent transition-opacity duration-200 ${isCompactViewport ? "min-w-[116px] min-[360px]:min-w-[128px]" : "min-w-[112px] min-[360px]:min-w-[136px] sm:px-4 sm:py-1.5 sm:min-w-[178px]"} ${raceState.player.isDrifting || raceState.driftFlashSec > 0 ? "opacity-100" : "opacity-85"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 32 20",
							className: `${isCompactViewport ? "w-4 h-3" : "w-5 h-3.5 sm:w-6 sm:h-4"} text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]`,
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "1.8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M2 15 Q7 12 11 13",
									strokeLinecap: "round"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M1 18 Q8 16 13 16",
									strokeLinecap: "round"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 12 L13 7 L22 7 L27 11 L29 14 L10 14 Z" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "13.5",
									cy: "14.5",
									r: "2.2",
									fill: "currentColor"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "25",
									cy: "14.5",
									r: "2.2",
									fill: "currentColor"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `font-black italic text-white tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${isCompactViewport ? "text-xs" : "text-sm sm:text-lg"}`,
							children: ["Drift +", raceState.lastDriftGain]
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				onPointerDown: handleWheelPointerDown,
				onPointerMove: handleWheelPointerMove,
				onPointerUp: handleWheelPointerEnd,
				onPointerCancel: handleWheelPointerEnd,
				role: "slider",
				"aria-label": "Steering Wheel",
				"aria-valuemin": -100,
				"aria-valuemax": 100,
				"aria-valuenow": Math.round(wheelVisualDeg),
				"data-testid": "racing-steering-wheel",
				className: `absolute z-20 rounded-full touch-none cursor-grab active:cursor-grabbing flex items-center justify-center ${isCompactViewport ? "bottom-[max(env(safe-area-inset-bottom),10px)] left-[max(env(safe-area-inset-left),12px)] w-[88px] h-[88px]" : "bottom-[max(env(safe-area-inset-bottom),12px)] left-[max(env(safe-area-inset-left),12px)] sm:bottom-5 sm:left-5 w-[92px] h-[92px] sm:w-[138px] sm:h-[138px]"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 120 120",
					className: "w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] transition-transform duration-75",
					style: { transform: `rotate(${wheelVisualDeg}deg)` },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
							id: "wheelMetalRim",
							x1: "0",
							y1: "0",
							x2: "1",
							y2: "1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "0%",
									stopColor: "#f1f5f9"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "45%",
									stopColor: "#94a3b8"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "75%",
									stopColor: "#cbd5e1"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
									offset: "100%",
									stopColor: "#475569"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
							id: "wheelSpoke",
							x1: "0",
							y1: "0",
							x2: "0",
							y2: "1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "0%",
								stopColor: "#e2e8f0"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
								offset: "100%",
								stopColor: "#64748b"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "60",
							cy: "60",
							r: "50",
							fill: "none",
							stroke: "url(#wheelMetalRim)",
							strokeWidth: "12"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "60",
							cy: "60",
							r: "56",
							fill: "none",
							stroke: "rgba(255,255,255,0.45)",
							strokeWidth: "1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "60",
							cy: "60",
							r: "44",
							fill: "none",
							stroke: "rgba(15,23,42,0.45)",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M16 48 L48 54 L46 66 L14 62 Z",
							fill: "url(#wheelSpoke)",
							stroke: "#334155",
							strokeWidth: "1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M104 48 L72 54 L74 66 L106 62 Z",
							fill: "url(#wheelSpoke)",
							stroke: "#334155",
							strokeWidth: "1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M51 70 L69 70 L66 106 L54 106 Z",
							fill: "url(#wheelSpoke)",
							stroke: "#334155",
							strokeWidth: "1"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "60",
							cy: "60",
							r: "16",
							fill: "url(#wheelMetalRim)",
							stroke: "#334155",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "60",
							cy: "60",
							r: "9.5",
							fill: "none",
							stroke: "#475569",
							strokeWidth: "1.4"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `absolute z-20 flex flex-col items-end ${isCompactViewport ? "bottom-[max(env(safe-area-inset-bottom),10px)] right-[max(env(safe-area-inset-right),12px)] gap-1.5" : "bottom-[max(env(safe-area-inset-bottom),12px)] right-[max(env(safe-area-inset-right),12px)] sm:bottom-5 sm:right-5 gap-2 sm:gap-3"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onPointerDown: (e) => {
						e.preventDefault();
						setControlHold("nitro", true);
					},
					onPointerUp: () => setControlHold("nitro", false),
					onPointerLeave: () => setControlHold("nitro", false),
					onPointerCancel: () => setControlHold("nitro", false),
					"aria-label": "Activate Nitro",
					"data-testid": "racing-nitro-btn",
					className: `relative rounded-full flex items-center justify-center touch-none cursor-pointer transition-transform duration-100 ${isCompactViewport ? "mr-1 w-[58px] h-[58px]" : "mr-1 sm:mr-2 w-[62px] h-[62px] sm:w-[82px] sm:h-[82px]"} ${pressedControls.nitro || raceState.player.isNitroActive ? "scale-92" : "scale-100"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						viewBox: "0 0 88 88",
						className: "w-full h-full drop-shadow-[0_0_16px_rgba(56,189,248,0.72)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "44",
								cy: "44",
								r: "39",
								fill: "rgba(14, 116, 144, 0.42)",
								stroke: "rgba(56, 189, 248, 0.55)",
								strokeWidth: "2.5"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "44",
								cy: "44",
								r: "39",
								fill: "none",
								stroke: "#38bdf8",
								strokeWidth: "4",
								strokeLinecap: "round",
								strokeDasharray: `${nitroPct / 100 * 245} 245`,
								transform: "rotate(-90 44 44)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: "translate(44, 44) rotate(28)",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "-10",
										y: "-12",
										width: "20",
										height: "30",
										rx: "6",
										fill: "#e0f2fe",
										stroke: "#38bdf8",
										strokeWidth: "1.5"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "-4.5",
										y: "-19",
										width: "9",
										height: "7",
										rx: "2",
										fill: "#bae6fd"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
										x: "-6.5",
										y: "-22",
										width: "13",
										height: "3.5",
										rx: "1.5",
										fill: "#ffffff"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M1 -4 L-4 4 H1 L-1 12 L5 3 H0 Z",
										fill: "#0284c7"
									})
								]
							})
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex items-end ${isCompactViewport ? "gap-2.5" : "gap-3 sm:gap-5"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onPointerDown: (e) => {
							e.preventDefault();
							setControlHold("brake", true);
						},
						onPointerUp: () => setControlHold("brake", false),
						onPointerLeave: () => setControlHold("brake", false),
						onPointerCancel: () => setControlHold("brake", false),
						"aria-label": "Brake",
						"data-testid": "racing-brake-btn",
						className: `touch-none cursor-pointer transition-transform duration-75 ${isCompactViewport ? "w-[54px] h-[50px]" : "w-[58px] h-[54px] sm:w-[78px] sm:h-[70px]"} ${pressedControls.brake ? "scale-90 translate-y-1" : "scale-100"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 84 74",
							className: "w-full h-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.75)]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
									id: "pedalSteelBrake",
									x1: "0",
									y1: "0",
									x2: "0",
									y2: "1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
											offset: "0%",
											stopColor: "#e2e8f0"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
											offset: "55%",
											stopColor: "#94a3b8"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
											offset: "100%",
											stopColor: "#475569"
										})
									]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M8 8 Q8 4 14 4 H70 Q76 4 76 8 L69 63 Q68 69 61 69 H23 Q16 69 15 63 Z",
									fill: "url(#pedalSteelBrake)",
									stroke: "#f8fafc",
									strokeWidth: "1.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "20",
									y: "13",
									width: "44",
									height: "6",
									rx: "3",
									fill: "#1e293b"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "21",
									y: "25",
									width: "42",
									height: "6",
									rx: "3",
									fill: "#1e293b"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: "22",
									y: "37",
									width: "40",
									height: "6",
									rx: "3",
									fill: "#1e293b"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "31",
									cy: "54",
									r: "4",
									fill: "#334155",
									stroke: "#cbd5e1",
									strokeWidth: "1"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "53",
									cy: "54",
									r: "4",
									fill: "#334155",
									stroke: "#cbd5e1",
									strokeWidth: "1"
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onPointerDown: (e) => {
							e.preventDefault();
							setControlHold("accelerate", true);
						},
						onPointerUp: () => setControlHold("accelerate", false),
						onPointerLeave: () => setControlHold("accelerate", false),
						onPointerCancel: () => setControlHold("accelerate", false),
						"aria-label": "Accelerator",
						"data-testid": "racing-accel-btn",
						className: `touch-none cursor-pointer transition-transform duration-75 ${isCompactViewport ? "w-[46px] h-[80px]" : "w-[50px] h-[86px] sm:w-[68px] sm:h-[112px]"} ${pressedControls.accelerate ? "scale-92 translate-y-1" : "scale-100"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 74 120",
							className: "w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
									id: "pedalSteelGas",
									x1: "0",
									y1: "0",
									x2: "1",
									y2: "1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
											offset: "0%",
											stopColor: "#f1f5f9"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
											offset: "50%",
											stopColor: "#94a3b8"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
											offset: "100%",
											stopColor: "#475569"
										})
									]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: "M18 10 Q19 5 26 5 H61 Q68 5 67 12 L57 109 Q56 115 48 115 H14 Q7 115 8 108 Z",
									fill: "url(#pedalSteelGas)",
									stroke: "#f8fafc",
									strokeWidth: "1.5"
								}),
								[
									18,
									33,
									48,
									63,
									78,
									93
								].map((slotY, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: 22 - idx * 1.4,
									y: slotY,
									width: "34",
									height: "6",
									rx: "3",
									fill: "#1e293b"
								}, idx))
							]
						})
					})]
				})]
			}),
			raceState.status === "paused" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-30 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4",
				"data-testid": "racing-pause-overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-[#111735] border border-white/15 shadow-2xl p-5 text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold text-amber-300",
								children: [
									"Level ",
									raceState.levelConfig.level,
									" · ",
									raceState.levelConfig.name
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-black tracking-tight",
								children: "Race Paused"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: togglePause,
								"aria-label": "Close Pause Menu",
								className: "w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-slate-300 border-y border-white/10 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Completed Levels: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white tabular-nums",
									children: progress.completedLevels.length
								}),
								" / ",
								CAR_RACING_LEVELS.length
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Unlocked Level: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-cyan-300 tabular-nums",
								children: progress.highestUnlockedLevel
							})] })]
						}),
						showLevelSelect ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-5 gap-2",
								children: CAR_RACING_LEVELS.map((cfg) => {
									const unlocked = cfg.level <= progress.highestUnlockedLevel;
									const completed = progress.completedLevels.includes(cfg.level);
									const isCurrent = cfg.level === activeLevel;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !unlocked,
										onClick: () => startLevelRace(cfg.level),
										"data-testid": `racing-level-btn-${cfg.level}`,
										className: `h-12 rounded-xl border flex flex-col items-center justify-center text-xs font-black transition-transform active:scale-95 ${!unlocked ? "bg-slate-900/60 border-white/10 text-slate-500 cursor-not-allowed" : isCurrent ? "bg-purple-600 border-purple-300 text-white" : completed ? "bg-emerald-600/30 border-emerald-400/50 text-emerald-200" : "bg-white/10 border-white/20 text-white hover:bg-white/15"}`,
										children: unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: ["Lv.", cfg.level]
										}), completed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3 text-emerald-300" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" })
									}, cfg.level);
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowLevelSelect(false),
								className: "w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-bold",
								children: "Back"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: togglePause,
									"data-testid": "racing-resume-btn",
									className: "w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-black text-sm flex items-center justify-center gap-2 active:scale-98",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), "Resume Race"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => startLevelRace(activeLevel),
									"data-testid": "racing-restart-btn",
									className: "w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 font-bold text-sm flex items-center justify-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }),
										"Restart Level ",
										activeLevel
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowLevelSelect(true),
									"data-testid": "racing-levels-menu-btn",
									className: "w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 font-bold text-sm flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4 text-amber-300" }), "Levels (0 – 9)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setProgress((prev) => saveCarRacingProgress(userUid, {
											...prev,
											soundEnabled: !prev.soundEnabled
										})),
										className: "py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5",
										children: [progress.soundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4" }), progress.soundEnabled ? "Sound On" : "Muted"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onClose,
										"data-testid": "racing-exit-btn",
										className: "py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold",
										children: "Exit to Games"
									})]
								})
							]
						})
					]
				})
			}),
			raceState.status === "finished" && finishSummary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4",
				"data-testid": "racing-finish-overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-[#111735] border border-white/20 shadow-2xl p-5 text-white space-y-4 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-14 h-14 rounded-2xl flex items-center justify-center ${finishSummary.passed ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-300" : "bg-amber-500/20 border border-amber-400/50 text-amber-300"}`,
								children: finishSummary.passed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-7 h-7" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-7 h-7" })
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold text-amber-300",
								children: [
									"Level ",
									raceState.levelConfig.level,
									" · ",
									raceState.levelConfig.name
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-2xl font-black mt-0.5",
								children: finishSummary.passed ? "Level Completed!" : "Try Again"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-300 mt-1",
								children: finishSummary.unlockedNextLevel !== null ? `Level ${finishSummary.unlockedNextLevel} is now unlocked and saved.` : finishSummary.passed ? "Qualified on the coastal podium." : `Finish Top ${raceState.levelConfig.targetPosition} to unlock the next level.`
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-center gap-2",
							children: [
								1,
								2,
								3
							].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-7 h-7 ${s <= finishSummary.stars ? "text-amber-300 fill-amber-300" : "text-slate-600"}` }, s))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 text-left bg-white/5 border border-white/10 rounded-xl p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Position"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-lg font-black tabular-nums",
								children: [finishSummary.position, " / 6"]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Race Time"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-black tabular-nums",
								children: formatRaceTime(finishSummary.timeMs)
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2",
							children: [
								finishSummary.passed && activeLevel + 1 <= progress.highestUnlockedLevel && activeLevel + 1 < CAR_RACING_LEVELS.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => startLevelRace(activeLevel + 1),
									"data-testid": "racing-next-level-btn",
									className: "w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm flex items-center justify-center gap-1.5",
									children: [
										"Race Level ",
										activeLevel + 1,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => startLevelRace(activeLevel),
									"data-testid": "racing-play-again-btn",
									className: "w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-sm flex items-center justify-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }),
										"Play Level ",
										activeLevel,
										" Again"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onClose,
									className: "w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 font-bold text-sm",
									children: "Back to JoyEarn Games"
								})
							]
						})
					]
				})
			})
		]
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(modalContent, document.body) : modalContent;
};
export { CarRacingGameModal };

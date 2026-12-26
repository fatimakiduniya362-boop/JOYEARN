import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { J as Settings, M as Star, S as Trophy, U as ShoppingBag, W as Shield, Yt as Grid3x3, _n as Crosshair, at as Play, c as VolumeX, en as Flame, et as RotateCcw, fr as ArrowLeft, ft as Music, jt as Lock, l as Volume2, lt as Pause, r as X, t as Zap, wn as Coins, z as Smartphone } from "./vendor-ui-JvhZ-o4O.js";
import { t as require_matter } from "./vendor-physics-Bx5vPg8d.js";
import { en as adMobManager } from "./index-C-t0lOK-.js";
// src/services/cannonLevels.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function seededRand(seed) {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
var SKY_PALETTES = [
	{
		top: "#0F2B6B",
		bottom: "#2563EB"
	},
	{
		top: "#1E1B4B",
		bottom: "#4338CA"
	},
	{
		top: "#0C4A6E",
		bottom: "#0284C7"
	},
	{
		top: "#134E4A",
		bottom: "#0D9488"
	},
	{
		top: "#311042",
		bottom: "#7E22CE"
	},
	{
		top: "#1E293B",
		bottom: "#475569"
	}
];
var LEVEL_ARCHETYPES = [
	"Twin Tower Fort",
	"Blue Pyramid",
	"Sky Bridge",
	"Domino Pillars",
	"Armored Bastion",
	"Split Shelf Stack",
	"TNT Citadel",
	"Cascade Ramparts",
	"Glass & Stone Vault",
	"Grand Fortress"
];
function getCannonLevelDef(levelNumber, bonusStartingBalls = 0) {
	const lvl = Math.max(1, Math.min(105, Math.floor(levelNumber)));
	const rng = seededRand(lvl * 9973 + 511);
	const patternIndex = (lvl - 1) % 10;
	const palette = SKY_PALETTES[Math.floor((lvl - 1) / 4) % SKY_PALETTES.length];
	const tierFactor = Math.floor((lvl - 1) / 15);
	const blocks = [];
	const platforms = [];
	let seq = 0;
	const pushBlock = (kind, x, y, w, h) => {
		const isTarget = kind === "target_blue" || kind === "armored_blue";
		const hp = kind === "armored_blue" ? Math.min(4, 2 + Math.floor(tierFactor / 2)) : kind === "stone_pillar" || kind === "stone_beam" ? 5 + tierFactor : 1;
		blocks.push({
			id: `b_${lvl}_${seq++}`,
			kind,
			x,
			y,
			w,
			h,
			hp,
			isTarget
		});
	};
	if (patternIndex === 5 || patternIndex === 8) {
		platforms.push({
			id: "p_left",
			x: 112,
			y: 315,
			w: 144,
			h: 18
		});
		platforms.push({
			id: "p_right",
			x: 288,
			y: 270,
			w: 144,
			h: 18
		});
	} else if (patternIndex === 2) {
		platforms.push({
			id: "p_main",
			x: 200,
			y: 356,
			w: 268,
			h: 18
		});
		platforms.push({
			id: "p_top",
			x: 200,
			y: 210,
			w: 136,
			h: 16
		});
	} else platforms.push({
		id: "p_main",
		x: 200,
		y: 365,
		w: 286,
		h: 20
	});
	const pickBlueKind = (probArmored) => lvl >= 4 && rng() < probArmored ? "armored_blue" : "target_blue";
	if (patternIndex === 0) {
		[-75, 75].forEach((dx) => {
			pushBlock("stone_pillar", 200 + dx - 22, 329, 20, 52);
			pushBlock("stone_pillar", 200 + dx + 22, 329, 20, 52);
			pushBlock("stone_beam", 200 + dx, 294, 76, 18);
			pushBlock(pickBlueKind(.25), 200 + dx - 16, 268, 30, 34);
			pushBlock(pickBlueKind(.25), 200 + dx + 16, 268, 30, 34);
			pushBlock("target_blue", 200 + dx, 234, 32, 32);
		});
		pushBlock("target_blue", 200, 337, 34, 34);
		if (lvl >= 3) pushBlock("explosive_barrel", 200, 303, 28, 32);
		else pushBlock("target_blue", 200, 303, 32, 32);
	} else if (patternIndex === 1) {
		const rows = Math.min(5, 3 + Math.floor(lvl / 20));
		for (let r = 0; r < rows; r++) {
			const cols = rows - r;
			const y = 337 - r * 36;
			for (let c = 0; c < cols; c++) {
				const x = 200 + (c - (cols - 1) / 2) * 38;
				pushBlock(r === 1 && cols >= 3 && c === 1 && lvl >= 5 ? "explosive_barrel" : pickBlueKind(r === 0 ? .35 : .2), x, y, 34, 34);
			}
		}
		if (lvl >= 6) pushBlock("coin_crate", 200, 337 - rows * 36, 28, 28);
	} else if (patternIndex === 2) {
		[
			-85,
			0,
			85
		].forEach((dx, i) => {
			pushBlock("stone_pillar", 200 + dx, 321, 22, 48);
			pushBlock(pickBlueKind(.3), 200 + dx, 280, 34, 32);
			if (i === 1 && lvl >= 5) pushBlock("coin_crate", 200, 248, 28, 28);
		});
		[
			-38,
			0,
			38
		].forEach((dx, idx) => {
			pushBlock(idx === 1 ? "armored_blue" : "target_blue", 200 + dx, 184, 32, 34);
			pushBlock("target_blue", 200 + dx, 148, 30, 32);
		});
	} else if (patternIndex === 3) {
		for (let i = -3; i <= 3; i++) {
			const x = 200 + i * 36;
			pushBlock(pickBlueKind(.22), x, 329, 22, 52);
			if (Math.abs(i) % 2 === 1) pushBlock("target_blue", x, 287, 28, 30);
		}
		if (lvl >= 5) pushBlock("explosive_barrel", 200, 287, 28, 30);
	} else if (patternIndex === 4) {
		pushBlock("stone_pillar", 115, 327, 22, 56);
		pushBlock("stone_pillar", 285, 327, 22, 56);
		pushBlock("stone_beam", 200, 290, 198, 18);
		[
			-54,
			-18,
			18,
			54
		].forEach((dx) => {
			pushBlock(pickBlueKind(.4), 200 + dx, 336, 32, 34);
		});
		[
			-36,
			0,
			36
		].forEach((dx, i) => {
			pushBlock(i === 1 && lvl >= 6 ? "explosive_barrel" : "target_blue", 200 + dx, 263, 32, 34);
		});
		pushBlock("armored_blue", 200, 227, 36, 36);
	} else if (patternIndex === 5 || patternIndex === 8) [{
		cx: 112,
		cy: 306
	}, {
		cx: 288,
		cy: 261
	}].forEach((shelf, sIdx) => {
		pushBlock(pickBlueKind(.3), shelf.cx - 34, shelf.cy - 18, 30, 34);
		pushBlock(pickBlueKind(.3), shelf.cx, shelf.cy - 18, 30, 34);
		pushBlock(pickBlueKind(.3), shelf.cx + 34, shelf.cy - 18, 30, 34);
		pushBlock(sIdx === 1 && lvl >= 7 ? "explosive_barrel" : "target_blue", shelf.cx - 17, shelf.cy - 54, 30, 34);
		pushBlock("target_blue", shelf.cx + 17, shelf.cy - 54, 30, 34);
		pushBlock("target_blue", shelf.cx, shelf.cy - 89, 30, 32);
	});
	else if (patternIndex === 6) {
		[
			-70,
			0,
			70
		].forEach((dx, idx) => {
			pushBlock("target_blue", 200 + dx - 18, 337, 32, 34);
			pushBlock(idx === 1 ? "explosive_barrel" : "target_blue", 200 + dx + 18, 337, 30, 34);
			pushBlock("stone_beam", 200 + dx, 311, 68, 16);
			pushBlock(pickBlueKind(.35), 200 + dx, 285, 34, 34);
		});
		pushBlock("coin_crate", 200, 251, 30, 30);
	} else for (let col = -2; col <= 2; col++) {
		const cx = 200 + col * 46;
		const stackH = 3 - Math.abs(col) + 1;
		for (let hIdx = 0; hIdx < stackH; hIdx++) {
			const y = 337 - hIdx * 36;
			pushBlock(hIdx === 0 && Math.abs(col) === 2 ? "stone_pillar" : hIdx === 1 && col === 0 && lvl >= 5 ? "explosive_barrel" : pickBlueKind(.3), cx, y, 34, 34);
		}
	}
	return {
		levelNumber: lvl,
		title: `${LEVEL_ARCHETYPES[patternIndex]}`,
		themeColorTop: palette.top,
		themeColorBottom: palette.bottom,
		startingBalls: 20 + bonusStartingBalls,
		coinReward: 25 + Math.floor(lvl / 5) * 5,
		platforms,
		blocks
	};
}
// src/services/cannonPhysicsEngine.ts
var import_matter = /* @__PURE__ */ __toESM(require_matter(), 1);
var BASE_SHOT_SPEED = 24.5;
var FIXED_DT_MS = 1e3 / 60;
var BODY_COLORS = {
	target_blue: [
		"#38BDF8",
		"#0284C7",
		"#BAE6FD"
	],
	armored_blue: [
		"#2563EB",
		"#1E3A8A",
		"#93C5FD"
	],
	stone_pillar: [
		"#94A3B8",
		"#64748B",
		"#E2E8F0"
	],
	stone_beam: [
		"#CBD5E1",
		"#64748B",
		"#94A3B8"
	],
	explosive_barrel: [
		"#FB7185",
		"#E11D48",
		"#FDE047"
	],
	coin_crate: [
		"#FACC15",
		"#CA8A04",
		"#FEF08A"
	]
};
function spawnExplosionParticles(world, x, y, kind, count = 10) {
	const palette = BODY_COLORS[kind];
	for (let i = 0; i < count; i++) {
		const angle = Math.PI * 2 * i / count + Math.random() * .4;
		const speed = 1.6 + Math.random() * 4.5;
		world.particles.push({
			x,
			y,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed - 1.4,
			size: 4 + Math.random() * 5,
			color: palette[i % palette.length],
			life: 28 + Math.floor(Math.random() * 14),
			maxLife: 42
		});
	}
}
function destroyPhysicsBlock(world, blk, reason) {
	if (blk.destroyed) return;
	blk.destroyed = true;
	import_matter.default.Composite.remove(world.engine.world, blk.body);
	const pos = blk.body.position;
	spawnExplosionParticles(world, pos.x, Math.min(pos.y, 620), blk.kind, blk.kind === "explosive_barrel" ? 18 : 11);
	if (blk.kind === "coin_crate") {
		world.bonusCoinsCollected += 15;
		world.score += 120;
		world.callouts.push({
			x: pos.x,
			y: pos.y,
			text: "+15 Coins!",
			color: "#FACC15",
			life: 42
		});
	} else if (blk.isTarget) {
		world.score += blk.kind === "armored_blue" ? 150 : 100;
		world.callouts.push({
			x: pos.x,
			y: Math.min(pos.y, 595),
			text: reason === "fall" ? "KNOCKOUT!" : blk.kind === "armored_blue" ? "+150" : "+100",
			color: "#BAE6FD",
			life: 32
		});
	} else world.score += 40;
	world.onBlockDestroyed?.(blk.kind, blk.isTarget);
	if (blk.kind === "explosive_barrel") {
		world.callouts.push({
			x: pos.x,
			y: pos.y - 14,
			text: "BOOM!",
			color: "#FDE047",
			life: 36
		});
		const blastRadius = 115;
		for (const other of world.blocks) {
			if (other.destroyed) continue;
			const dx = other.body.position.x - pos.x;
			const dy = other.body.position.y - pos.y;
			const dist = Math.hypot(dx, dy);
			if (dist < blastRadius && dist > .01) {
				const forceMag = (1 - dist / blastRadius) * .14;
				import_matter.default.Body.applyForce(other.body, other.body.position, {
					x: dx / dist * forceMag,
					y: dy / dist * forceMag - .04
				});
				other.hp -= 2;
				other.hitFlashTicks = 8;
				if (other.hp <= 0) destroyPhysicsBlock(world, other, "blast");
			}
		}
	}
}
function createCannonWorld(levelNumber, options) {
	const levelDef = getCannonLevelDef(levelNumber, options?.bonusStartingBalls || 0);
	const engine = import_matter.default.Engine.create({
		gravity: {
			x: 0,
			y: .55,
			scale: .001
		},
		positionIterations: 8,
		velocityIterations: 6
	});
	const CAT_WALL = 1;
	const CAT_PLATFORM = 2;
	const CAT_BLOCK = 4;
	const leftWall = import_matter.default.Bodies.rectangle(-16, 320, 32, 640, {
		isStatic: true,
		restitution: .72,
		friction: .1,
		collisionFilter: { category: CAT_WALL },
		label: "wall"
	});
	const rightWall = import_matter.default.Bodies.rectangle(416, 320, 32, 640, {
		isStatic: true,
		restitution: .72,
		friction: .1,
		collisionFilter: { category: CAT_WALL },
		label: "wall"
	});
	const ceiling = import_matter.default.Bodies.rectangle(200, -18, 464, 36, {
		isStatic: true,
		restitution: .65,
		collisionFilter: { category: CAT_WALL },
		label: "wall"
	});
	const platformBodies = levelDef.platforms.map((p) => import_matter.default.Bodies.rectangle(p.x, p.y, p.w, p.h, {
		isStatic: true,
		angle: (p.angleDeg || 0) * Math.PI / 180,
		restitution: .25,
		friction: .75,
		collisionFilter: { category: CAT_PLATFORM },
		label: "platform"
	}));
	const blockEntities = levelDef.blocks.map((spec) => {
		const isStone = spec.kind === "stone_pillar" || spec.kind === "stone_beam";
		const body = import_matter.default.Bodies.rectangle(spec.x, spec.y, spec.w, spec.h, {
			density: isStone ? .0042 : .0024,
			friction: .62,
			frictionStatic: .85,
			restitution: .18,
			frictionAir: .012,
			collisionFilter: {
				category: CAT_BLOCK,
				mask: 4294967295
			},
			label: `block:${spec.id}`
		});
		return {
			id: spec.id,
			kind: spec.kind,
			w: spec.w,
			h: spec.h,
			hp: spec.hp,
			maxHp: spec.hp,
			isTarget: spec.isTarget,
			body,
			destroyed: false,
			hitFlashTicks: 0
		};
	});
	import_matter.default.Composite.add(engine.world, [
		leftWall,
		rightWall,
		ceiling,
		...platformBodies,
		...blockEntities.map((b) => b.body)
	]);
	const world = {
		engine,
		levelDef,
		platforms: platformBodies,
		blocks: blockEntities,
		balls: [],
		particles: [],
		callouts: [],
		aimAngleDeg: 0,
		powerMultiplier: options?.powerMultiplier || 1,
		ballsRemaining: levelDef.startingBalls,
		targetsTotal: blockEntities.filter((b) => b.isTarget).length,
		score: 0,
		bonusCoinsCollected: 0,
		status: "playing",
		recoilTicks: 0,
		lastShotAtMs: -1e3,
		simTimeMs: 0,
		onBlockDestroyed: options?.onBlockDestroyed,
		onBallBounce: options?.onBallBounce
	};
	import_matter.default.Events.on(engine, "collisionStart", (event) => {
		const blockByBodyId = /* @__PURE__ */ new Map();
		for (const blk of world.blocks) if (!blk.destroyed) blockByBodyId.set(blk.body.id, blk);
		for (const pair of event.pairs) {
			const isBallA = pair.bodyA.label.startsWith("cannonball:");
			const isBallB = pair.bodyB.label.startsWith("cannonball:");
			const blkA = blockByBodyId.get(pair.bodyA.id);
			const blkB = blockByBodyId.get(pair.bodyB.id);
			const relVx = pair.bodyA.velocity.x - pair.bodyB.velocity.x;
			const relVy = pair.bodyA.velocity.y - pair.bodyB.velocity.y;
			const impactSpeed = Math.hypot(relVx, relVy);
			if (isBallA || isBallB) {
				world.onBallBounce?.();
				const ballId = isBallA ? pair.bodyA.id : pair.bodyB.id;
				const ballEnt = world.balls.find((b) => b.body.id === ballId);
				if (ballEnt) ballEnt.hasHitSomething = true;
			}
			const applyImpactDamage = (blk, hitByBall) => {
				if (blk.destroyed) return;
				if (impactSpeed < (hitByBall ? 1.4 : 4.6)) return;
				const dmg = hitByBall ? Math.max(1, Math.round(impactSpeed / 5.5 * world.powerMultiplier)) : Math.max(1, Math.floor(impactSpeed / 5.5));
				blk.hp -= dmg;
				blk.hitFlashTicks = 6;
				if (blk.hp <= 0) destroyPhysicsBlock(world, blk, "impact");
			};
			if (blkA) applyImpactDamage(blkA, isBallB);
			if (blkB) applyImpactDamage(blkB, isBallA);
		}
	});
	return world;
}
function setCannonAimAngle(world, angleDeg) {
	world.aimAngleDeg = Math.max(-62, Math.min(62, angleDeg));
}
function aimCannonTowardPoint(world, arenaX, arenaY) {
	const dx = arenaX - 200;
	const dy = 562 - arenaY;
	if (dy <= 16) return;
	setCannonAimAngle(world, Math.atan2(dx, dy) * 180 / Math.PI);
}
/**
* Computes cannon barrel muzzle coordinates and initial velocity vector.
*/
function getCannonLaunchKinematics(world) {
	const angleRad = world.aimAngleDeg * Math.PI / 180;
	const barrelLength = 42;
	const dirX = Math.sin(angleRad);
	const dirY = -Math.cos(angleRad);
	const muzzleX = 200 + dirX * barrelLength;
	const muzzleY = 562 + dirY * barrelLength;
	const speed = BASE_SHOT_SPEED;
	return {
		muzzleX,
		muzzleY,
		vx: dirX * speed,
		vy: dirY * speed,
		angleRad
	};
}
/**
* Predicts dotted aiming trajectory matching Matter.js gravity step.
*/
function computeTrajectoryPreview(world, steps = 16) {
	const { muzzleX, muzzleY, vx, vy } = getCannonLaunchKinematics(world);
	const points = [];
	const gPerTick = world.engine.gravity.y * world.engine.gravity.scale * FIXED_DT_MS * FIXED_DT_MS;
	let x = muzzleX;
	let y = muzzleY;
	let curVx = vx;
	let curVy = vy;
	for (let i = 1; i <= steps * 2; i++) {
		curVx *= .996;
		curVy = curVy * .996 + gPerTick;
		x += curVx;
		y += curVy;
		if (x < 13) {
			x = 13;
			curVx = Math.abs(curVx) * .72;
		} else if (x > 387) {
			x = 387;
			curVx = -Math.abs(curVx) * .72;
		}
		if (i % 2 === 0 && y > 10 && y < 537) points.push({
			x,
			y
		});
	}
	return points;
}
/**
* Fires a real Matter.js rigid-body cannonball from the cannon muzzle!
* Prevents duplicate rapid-fire glitches with a 220ms minimum interval and enforces ballsRemaining > 0.
*/
function shootCannonBall(world) {
	if (world.status !== "playing") return false;
	if (world.ballsRemaining <= 0) return false;
	if (world.simTimeMs - world.lastShotAtMs < 220) return false;
	const { muzzleX, muzzleY, vx, vy } = getCannonLaunchKinematics(world);
	const ballBody = import_matter.default.Bodies.circle(muzzleX, muzzleY, 13, {
		density: .0085 * world.powerMultiplier,
		restitution: .62,
		friction: .25,
		frictionAir: .004,
		collisionFilter: {
			category: 8,
			mask: 13
		},
		label: `cannonball:${Date.now()}_${world.balls.length}`
	});
	import_matter.default.Body.setVelocity(ballBody, {
		x: vx,
		y: vy
	});
	import_matter.default.Composite.add(world.engine.world, ballBody);
	world.balls.push({
		id: ballBody.label,
		body: ballBody,
		spawnedAtMs: world.simTimeMs,
		hasHitSomething: false
	});
	world.ballsRemaining -= 1;
	world.recoilTicks = 10;
	world.lastShotAtMs = world.simTimeMs;
	for (let i = 0; i < 6; i++) world.particles.push({
		x: muzzleX,
		y: muzzleY,
		vx: vx * .08 + (Math.random() - .5) * 2.5,
		vy: vy * .08 + (Math.random() - .5) * 2.5,
		size: 5 + Math.random() * 5,
		color: i % 2 === 0 ? "#FEF08A" : "#E2E8F0",
		life: 16,
		maxLife: 16
	});
	return true;
}
/**
* Grants extra balls (e.g. from confirmed Google AdMob Rewarded Video) and resumes play cleanly.
*/
function grantExtraCannonBalls(world, extraCount) {
	world.ballsRemaining += Math.max(1, extraCount);
	if (world.status === "lost_out_of_balls") world.status = "playing";
}
/**
* Advances Matter.js physics & lifecycle by one fixed 16.67ms frame.
*/
function stepCannonWorld(world, dtMs = FIXED_DT_MS) {
	const clampedDt = Math.min(24, Math.max(8, dtMs));
	world.simTimeMs += clampedDt;
	if (world.recoilTicks > 0) world.recoilTicks -= 1;
	const maxMatterStepMs = 16.666;
	let remainingDt = clampedDt;
	while (remainingDt > 0) {
		const stepDt = Math.min(maxMatterStepMs, remainingDt);
		import_matter.default.Engine.update(world.engine, stepDt);
		remainingDt -= stepDt;
	}
	for (const ball of world.balls) if (ball.body.velocity.y > .6) ball.body.collisionFilter.mask = 4294967295;
	for (const blk of world.blocks) {
		if (blk.destroyed) continue;
		if (blk.hitFlashTicks > 0) blk.hitFlashTicks -= 1;
		const { x, y } = blk.body.position;
		if (y > 475 || x < -60 || x > 460) destroyPhysicsBlock(world, blk, "fall");
	}
	const keptBalls = [];
	for (const ball of world.balls) {
		const { x, y } = ball.body.position;
		const speed = import_matter.default.Vector.magnitude(ball.body.velocity);
		const ageMs = world.simTimeMs - ball.spawnedAtMs;
		if (y > 680 || x < -60 || x > 460 || ageMs > 4200 || ageMs > 1600 && speed < .35) import_matter.default.Composite.remove(world.engine.world, ball.body);
		else keptBalls.push(ball);
	}
	world.balls = keptBalls;
	world.particles = world.particles.map((p) => ({
		...p,
		x: p.x + p.vx,
		y: p.y + p.vy,
		vy: p.vy + .14,
		life: p.life - 1
	})).filter((p) => p.life > 0);
	world.callouts = world.callouts.map((c) => ({
		...c,
		y: c.y - .7,
		life: c.life - 1
	})).filter((c) => c.life > 0);
	const targetsRemaining = world.blocks.filter((b) => b.isTarget && !b.destroyed).length;
	if (world.status === "playing") {
		if (targetsRemaining === 0) world.status = "won";
		else if (world.ballsRemaining <= 0 && world.balls.length === 0) {
			if (!world.blocks.some((b) => !b.destroyed && (Math.hypot(b.body.velocity.x, b.body.velocity.y) > .5 || b.body.position.y > 395))) world.status = "lost_out_of_balls";
		}
	}
	return {
		levelNumber: world.levelDef.levelNumber,
		title: world.levelDef.title,
		ballsRemaining: world.ballsRemaining,
		activeBallsCount: world.balls.length,
		targetsTotal: world.targetsTotal,
		targetsRemaining,
		score: world.score,
		bonusCoinsCollected: world.bonusCoinsCollected,
		status: world.status,
		recoilTicks: world.recoilTicks
	};
}
// src/services/cannonStorage.ts
/**
* ============================================================================
* CANNON BLAST 3D — PERSISTENT STORAGE & STORE PROGRESSION
* ============================================================================
*/
var CANNON_STORAGE_PREFIX = "joyearn_cannon_blast_v1_";
function createFreshCannonSave() {
	return {
		highestUnlockedLevel: 1,
		currentPlayLevel: 1,
		coins: 50,
		totalScore: 0,
		levelStars: {},
		upgrades: {
			powerTier: 0,
			extraBallsTier: 0,
			unlockedSkins: ["royal_gold"],
			selectedSkin: "royal_gold"
		},
		settings: {
			soundEnabled: true,
			musicEnabled: false,
			vibrationEnabled: true
		},
		savedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function loadCannonSave(uid) {
	const fresh = createFreshCannonSave();
	if (typeof window === "undefined") return fresh;
	const key = `${CANNON_STORAGE_PREFIX}${uid || "local"}`;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fresh;
		const parsed = JSON.parse(raw);
		return {
			...fresh,
			...parsed,
			highestUnlockedLevel: Math.max(1, Math.min(105, Number(parsed.highestUnlockedLevel) || 1)),
			currentPlayLevel: Math.max(1, Math.min(105, Number(parsed.currentPlayLevel) || 1)),
			coins: typeof parsed.coins === "number" && Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : fresh.coins,
			totalScore: typeof parsed.totalScore === "number" && Number.isFinite(parsed.totalScore) ? Math.max(0, parsed.totalScore) : 0,
			levelStars: parsed.levelStars || {},
			upgrades: {
				...fresh.upgrades,
				...parsed.upgrades || {},
				unlockedSkins: Array.isArray(parsed.upgrades?.unlockedSkins) && parsed.upgrades.unlockedSkins.length > 0 ? parsed.upgrades.unlockedSkins : fresh.upgrades.unlockedSkins
			},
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
function saveCannonData(uid, data) {
	if (typeof window === "undefined") return;
	const key = `${CANNON_STORAGE_PREFIX}${uid || "local"}`;
	try {
		localStorage.setItem(key, JSON.stringify({
			...data,
			savedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
	} catch {}
}
// src/services/cannonAdService.ts
/**
* ============================================================================
* CANNON BLAST 3D — GOOGLE ADMOB INTEGRATION SERVICE
* ============================================================================
* - Connects cleanly to JoyEarn's centralized Smart AdMob Engine
*   (supports Capacitor AdMob & AndroidAdMob bridge).
* - NEVER fakes an ad completion or grants rewards before confirmed AdMob
*   onUserEarnedReward callback.
* - Never interrupts active cannon gameplay with ads.
*/
async function showCannonRewardedAd(params) {
	const { placement, adNonce, uid, saveSnapshot } = params;
	saveCannonData(uid, saveSnapshot);
	const outcome = await adMobManager.showNativeRewarded(`cannon_${placement}`, adNonce, {
		format: "rewarded",
		userUid: uid || null,
		perkType: placement
	});
	if (outcome.status === "reward_earned") return {
		status: "reward_earned",
		txId: outcome.txId || `cannon_${adNonce}`,
		sdkVerified: Boolean(outcome.sdkVerified),
		message: "Rewarded ad completed! In-game perk unlocked (non-cash)."
	};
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
async function maybeShowCannonInterstitial(completedLevel, userEmail) {
	if (completedLevel < 2 || completedLevel % 2 !== 0) return {
		shown: false,
		reason: "cadence_skip"
	};
	if (adMobManager.isWorkflowBusy()) return {
		shown: false,
		reason: "workflow_busy"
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
// src/components/CannonBlastGameModal.tsx
var import_jsx_runtime = require_jsx_runtime();
function createCannonAudio() {
	let ctx = null;
	let musicTimer = null;
	const ensureCtx = () => {
		if (typeof window === "undefined") return null;
		if (!ctx) {
			const Ctx = window.AudioContext || window.webkitAudioContext;
			if (Ctx) ctx = new Ctx();
		}
		if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
		return ctx;
	};
	const playTone = (freq, dur, type = "sine", vol = .08, delay = 0) => {
		const c = ensureCtx();
		if (!c) return;
		try {
			const t = c.currentTime + delay;
			const osc = c.createOscillator();
			const gain = c.createGain();
			osc.type = type;
			osc.frequency.setValueAtTime(freq, t);
			gain.gain.setValueAtTime(.001, t);
			gain.gain.exponentialRampToValueAtTime(vol, t + .01);
			gain.gain.exponentialRampToValueAtTime(1e-4, t + dur);
			osc.connect(gain);
			gain.connect(c.destination);
			osc.start(t);
			osc.stop(t + dur + .02);
		} catch {}
	};
	return {
		playFire: () => {
			playTone(150, .14, "sawtooth", .12);
			playTone(90, .18, "triangle", .14, .02);
		},
		playHit: () => playTone(220, .06, "triangle", .05),
		playBreak: (isBoom) => {
			if (isBoom) {
				playTone(110, .25, "sawtooth", .14);
				playTone(75, .3, "triangle", .14, .05);
			} else {
				playTone(420, .09, "triangle", .08);
				playTone(580, .11, "sine", .07, .03);
			}
		},
		playWin: () => {
			[
				523.25,
				659.25,
				783.99,
				1046.5
			].forEach((f, i) => playTone(f, .2, "triangle", .1, i * .08));
		},
		playGameOver: () => {
			playTone(300, .16, "triangle", .09, 0);
			playTone(210, .24, "sawtooth", .08, .14);
		},
		startMusic: () => {
			if (musicTimer !== null || typeof window === "undefined") return;
			const notes = [
				220,
				261.63,
				329.63,
				293.66
			];
			let i = 0;
			musicTimer = window.setInterval(() => {
				playTone(notes[i % notes.length], .5, "sine", .025);
				i++;
			}, 900);
		},
		stopMusic: () => {
			if (musicTimer !== null && typeof window !== "undefined") {
				window.clearInterval(musicTimer);
				musicTimer = null;
			}
		}
	};
}
/**
* Draws a 3D-extruded isometric block centered around (0,0) rotated cleanly to the Matter.js body angle.
*/
function draw3DExtrudedBlock(ctx, x, y, w, h, angle, kind, hp, maxHp, hitFlash) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(angle);
	const hw = w / 2;
	const hh = h / 2;
	const depthX = 5;
	const depthY = -5;
	let frontTop = "#38BDF8";
	let frontBottom = "#0284C7";
	let topFace = "#BAE6FD";
	let sideFace = "#0369A1";
	let borderCol = "#0C4A6E";
	if (kind === "armored_blue") {
		frontTop = "#3B82F6";
		frontBottom = "#1D4ED8";
		topFace = "#93C5FD";
		sideFace = "#1E3A8A";
		borderCol = "#0F172A";
	} else if (kind === "stone_pillar" || kind === "stone_beam") {
		frontTop = "#CBD5E1";
		frontBottom = "#64748B";
		topFace = "#F1F5F9";
		sideFace = "#475569";
		borderCol = "#1E293B";
	} else if (kind === "explosive_barrel") {
		frontTop = "#FB7185";
		frontBottom = "#E11D48";
		topFace = "#FDE047";
		sideFace = "#9F1239";
		borderCol = "#4C0519";
	} else if (kind === "coin_crate") {
		frontTop = "#FDE047";
		frontBottom = "#CA8A04";
		topFace = "#FEF9C3";
		sideFace = "#854D0E";
		borderCol = "#422006";
	}
	if (hitFlash > 0) {
		frontTop = "#FFFFFF";
		frontBottom = "#E2E8F0";
	}
	ctx.beginPath();
	ctx.moveTo(hw, -hh);
	ctx.lineTo(hw + depthX, -hh + depthY);
	ctx.lineTo(hw + depthX, hh + depthY);
	ctx.lineTo(hw, hh);
	ctx.closePath();
	ctx.fillStyle = sideFace;
	ctx.fill();
	ctx.strokeStyle = borderCol;
	ctx.lineWidth = 1.4;
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(-hw, -hh);
	ctx.lineTo(-hw + depthX, -hh + depthY);
	ctx.lineTo(hw + depthX, -hh + depthY);
	ctx.lineTo(hw, -hh);
	ctx.closePath();
	ctx.fillStyle = topFace;
	ctx.fill();
	ctx.strokeStyle = borderCol;
	ctx.lineWidth = 1.4;
	ctx.stroke();
	const grad = ctx.createLinearGradient(0, -hh, 0, hh);
	grad.addColorStop(0, frontTop);
	grad.addColorStop(1, frontBottom);
	ctx.fillStyle = grad;
	ctx.fillRect(-hw, -hh, w, h);
	ctx.strokeStyle = borderCol;
	ctx.lineWidth = 1.8;
	ctx.strokeRect(-hw, -hh, w, h);
	ctx.fillStyle = "rgba(255,255,255,0.28)";
	ctx.fillRect(-hw + 3, -hh + 3, Math.max(4, w - 6), Math.min(7, h * .25));
	if (kind === "explosive_barrel") {
		ctx.fillStyle = "#FFFFFF";
		ctx.font = "bold 10px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("TNT", 0, 1);
	} else if (kind === "coin_crate") {
		ctx.fillStyle = "#713F12";
		ctx.font = "bold 13px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("★", 0, 1);
	} else if (kind === "armored_blue" && hp < maxHp) {
		ctx.strokeStyle = "#FFFFFF";
		ctx.lineWidth = 1.8;
		ctx.beginPath();
		ctx.moveTo(-hw * .4, -hh * .4);
		ctx.lineTo(0, 0);
		ctx.lineTo(hw * .45, hh * .25);
		ctx.moveTo(0, 0);
		ctx.lineTo(-hw * .25, hh * .5);
		ctx.stroke();
	}
	ctx.restore();
}
function renderCannonArenaCanvas(ctx, world, skin) {
	const { levelDef } = world;
	const skyGrad = ctx.createLinearGradient(0, 0, 0, 640);
	skyGrad.addColorStop(0, levelDef.themeColorTop);
	skyGrad.addColorStop(.76, levelDef.themeColorBottom);
	skyGrad.addColorStop(1, "#070E28");
	ctx.fillStyle = skyGrad;
	ctx.fillRect(0, 0, 400, 640);
	const glow = ctx.createRadialGradient(200, 270, 20, 200, 270, 210);
	glow.addColorStop(0, "rgba(186, 230, 253, 0.22)");
	glow.addColorStop(1, "rgba(186, 230, 253, 0)");
	ctx.fillStyle = glow;
	ctx.fillRect(0, 0, 400, 640);
	ctx.fillStyle = "rgba(2, 6, 23, 0.55)";
	ctx.fillRect(0, 475, 400, 165);
	ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(0, 475);
	ctx.lineTo(400, 475);
	ctx.stroke();
	levelDef.platforms.forEach((p) => {
		const px = p.x - p.w / 2;
		const py = p.y - p.h / 2;
		ctx.fillStyle = "#334155";
		ctx.beginPath();
		ctx.moveTo(px + p.w, py);
		ctx.lineTo(px + p.w + 8, py - 6);
		ctx.lineTo(px + p.w + 8, py + p.h - 6);
		ctx.lineTo(px + p.w, py + p.h);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = "#94A3B8";
		ctx.beginPath();
		ctx.moveTo(px, py);
		ctx.lineTo(px + 8, py - 6);
		ctx.lineTo(px + p.w + 8, py - 6);
		ctx.lineTo(px + p.w, py);
		ctx.closePath();
		ctx.fill();
		const pGrad = ctx.createLinearGradient(0, py, 0, py + p.h);
		pGrad.addColorStop(0, "#64748B");
		pGrad.addColorStop(1, "#1E293B");
		ctx.fillStyle = pGrad;
		ctx.fillRect(px, py, p.w, p.h);
		ctx.strokeStyle = "#0F172A";
		ctx.lineWidth = 2;
		ctx.strokeRect(px, py, p.w, p.h);
	});
	if (world.status === "playing") computeTrajectoryPreview(world, 14).forEach((pt, idx) => {
		const alpha = Math.max(.15, .9 - idx * .055);
		const r = Math.max(2, 4.4 - idx * .16);
		ctx.beginPath();
		ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
		ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
		ctx.fill();
	});
	for (const blk of world.blocks) {
		if (blk.destroyed) continue;
		draw3DExtrudedBlock(ctx, blk.body.position.x, blk.body.position.y, blk.w, blk.h, blk.body.angle, blk.kind, blk.hp, blk.maxHp, blk.hitFlashTicks);
	}
	for (const ball of world.balls) {
		const { x, y } = ball.body.position;
		const ballGrad = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, 13);
		if (skin === "royal_gold") {
			ballGrad.addColorStop(0, "#FEF08A");
			ballGrad.addColorStop(.45, "#F59E0B");
			ballGrad.addColorStop(1, "#78350F");
		} else if (skin === "cyber_cyan") {
			ballGrad.addColorStop(0, "#CFFAFE");
			ballGrad.addColorStop(.45, "#06B6D4");
			ballGrad.addColorStop(1, "#0F172A");
		} else {
			ballGrad.addColorStop(0, "#FECDD3");
			ballGrad.addColorStop(.45, "#E11D48");
			ballGrad.addColorStop(1, "#1E1B4B");
		}
		ctx.beginPath();
		ctx.arc(x, y, 13, 0, Math.PI * 2);
		ctx.fillStyle = ballGrad;
		ctx.fill();
		ctx.strokeStyle = "#0F172A";
		ctx.lineWidth = 2;
		ctx.stroke();
	}
	const angleRad = world.aimAngleDeg * Math.PI / 180;
	const recoilOffset = world.recoilTicks * 1.1;
	ctx.save();
	ctx.translate(200, 562);
	ctx.rotate(angleRad);
	ctx.translate(0, recoilOffset);
	const barrelGrad = ctx.createLinearGradient(-16, 0, 16, 0);
	if (skin === "royal_gold") {
		barrelGrad.addColorStop(0, "#334155");
		barrelGrad.addColorStop(.35, "#94A3B8");
		barrelGrad.addColorStop(.7, "#475569");
		barrelGrad.addColorStop(1, "#0F172A");
	} else if (skin === "cyber_cyan") {
		barrelGrad.addColorStop(0, "#0E7490");
		barrelGrad.addColorStop(.4, "#67E8F9");
		barrelGrad.addColorStop(1, "#164E63");
	} else {
		barrelGrad.addColorStop(0, "#9F1239");
		barrelGrad.addColorStop(.4, "#FB7185");
		barrelGrad.addColorStop(1, "#4C0519");
	}
	ctx.beginPath();
	ctx.roundRect(-14, -44, 28, 52, 10);
	ctx.fillStyle = barrelGrad;
	ctx.fill();
	ctx.strokeStyle = "#020617";
	ctx.lineWidth = 2.5;
	ctx.stroke();
	ctx.beginPath();
	ctx.roundRect(-17, -48, 34, 10, 4);
	ctx.fillStyle = skin === "royal_gold" ? "#FACC15" : skin === "cyber_cyan" ? "#22D3EE" : "#F43F5E";
	ctx.fill();
	ctx.strokeStyle = "#020617";
	ctx.lineWidth = 2;
	ctx.stroke();
	ctx.restore();
	ctx.fillStyle = "#78350F";
	ctx.strokeStyle = "#1E293B";
	ctx.lineWidth = 2.5;
	ctx.beginPath();
	ctx.arc(180, 574, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(220, 574, 13, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.beginPath();
	ctx.roundRect(178, 556, 44, 22, 8);
	ctx.fillStyle = "#B45309";
	ctx.fill();
	ctx.stroke();
	for (const p of world.particles) {
		ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
		ctx.fillStyle = p.color;
		ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
	}
	ctx.globalAlpha = 1;
	for (const c of world.callouts) {
		ctx.globalAlpha = Math.min(1, c.life / 18);
		ctx.font = "900 13px sans-serif";
		ctx.textAlign = "center";
		ctx.strokeStyle = "#0F172A";
		ctx.lineWidth = 3;
		ctx.strokeText(c.text, c.x, c.y);
		ctx.fillStyle = c.color;
		ctx.fillText(c.text, c.x, c.y);
	}
	ctx.globalAlpha = 1;
}
var CannonBlastGameModal = ({ isOpen, onClose, userUid, userEmail, onVerifiedRewardedAd, onGameProgressEvent }) => {
	const [saveData, setSaveData] = (0, import_react.useState)(() => loadCannonSave(userUid));
	const [screen, setScreen] = (0, import_react.useState)("menu");
	const [stats, setStats] = (0, import_react.useState)(null);
	const [aimDegDisplay, setAimDegDisplay] = (0, import_react.useState)(0);
	const [isPaused, setIsPaused] = (0, import_react.useState)(false);
	const [showSettings, setShowSettings] = (0, import_react.useState)(false);
	const [showStore, setShowStore] = (0, import_react.useState)(false);
	const [adBusy, setAdBusy] = (0, import_react.useState)(false);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [confirmReset, setConfirmReset] = (0, import_react.useState)(false);
	const canvasRef = (0, import_react.useRef)(null);
	const worldRef = (0, import_react.useRef)(null);
	const audioRef = (0, import_react.useRef)(null);
	const draggingAimRef = (0, import_react.useRef)(false);
	const handledEndStateRef = (0, import_react.useRef)(null);
	const onGameProgressEventRef = (0, import_react.useRef)(onGameProgressEvent);
	onGameProgressEventRef.current = onGameProgressEvent;
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		const loaded = loadCannonSave(userUid);
		setSaveData(loaded);
		setScreen("menu");
		setIsPaused(false);
		setShowSettings(false);
		setShowStore(false);
	}, [isOpen, userUid]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		saveCannonData(userUid, saveData);
	}, [
		saveData,
		isOpen,
		userUid
	]);
	(0, import_react.useEffect)(() => {
		if (!audioRef.current) audioRef.current = createCannonAudio();
		if (isOpen && saveData.settings.musicEnabled && !isPaused) audioRef.current.startMusic();
		else audioRef.current.stopMusic();
		return () => audioRef.current?.stopMusic();
	}, [
		isOpen,
		saveData.settings.musicEnabled,
		isPaused
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof window === "undefined") return;
		window.history.pushState({ cannonGameOpen: true }, "");
		const handlePop = () => {
			if (showSettings) {
				setShowSettings(false);
				return;
			}
			if (showStore) {
				setShowStore(false);
				return;
			}
			if (screen === "playing" && !isPaused && stats?.status === "playing") {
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
		showSettings,
		showStore,
		screen,
		isPaused,
		stats?.status,
		onClose
	]);
	(0, import_react.useEffect)(() => {
		if (!toast) return;
		const t = window.setTimeout(() => setToast(null), 3200);
		return () => window.clearTimeout(t);
	}, [toast]);
	const vibrate = (0, import_react.useCallback)((pattern) => {
		if (!saveData.settings.vibrationEnabled) return;
		try {
			navigator.vibrate?.(pattern);
		} catch {}
	}, [saveData.settings.vibrationEnabled]);
	const startLevel = (0, import_react.useCallback)((levelNum) => {
		const clamped = Math.max(1, Math.min(105, levelNum));
		handledEndStateRef.current = null;
		const world = createCannonWorld(clamped, {
			bonusStartingBalls: saveData.upgrades.extraBallsTier * 2,
			powerMultiplier: 1 + saveData.upgrades.powerTier * .25,
			onBlockDestroyed: (kind) => {
				if (saveData.settings.soundEnabled) audioRef.current?.playBreak(kind === "explosive_barrel");
				if (kind === "explosive_barrel") vibrate([
					30,
					20,
					40
				]);
			},
			onBallBounce: () => {
				if (saveData.settings.soundEnabled) audioRef.current?.playHit();
			}
		});
		worldRef.current = world;
		setAimDegDisplay(0);
		setIsPaused(false);
		setSaveData((prev) => ({
			...prev,
			currentPlayLevel: clamped
		}));
		setStats({
			levelNumber: world.levelDef.levelNumber,
			title: world.levelDef.title,
			ballsRemaining: world.ballsRemaining,
			activeBallsCount: 0,
			targetsTotal: world.targetsTotal,
			targetsRemaining: world.targetsTotal,
			score: 0,
			bonusCoinsCollected: 0,
			status: "playing",
			recoilTicks: 0
		});
		setScreen("playing");
	}, [
		saveData.upgrades.extraBallsTier,
		saveData.upgrades.powerTier,
		saveData.settings.soundEnabled,
		vibrate
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || screen !== "playing") return;
		let animId = 0;
		let lastTime = performance.now();
		let accumulator = 0;
		const tick = (now) => {
			const world = worldRef.current;
			const canvas = canvasRef.current;
			if (!world || !canvas) {
				animId = requestAnimationFrame(tick);
				return;
			}
			if (!isPaused) {
				const frameDelta = Math.min(48, now - lastTime);
				accumulator += frameDelta;
				let latestStats = null;
				while (accumulator >= FIXED_DT_MS) {
					latestStats = stepCannonWorld(world, FIXED_DT_MS);
					accumulator -= FIXED_DT_MS;
				}
				if (latestStats) {
					setStats((prev) => {
						if (prev && prev.ballsRemaining === latestStats.ballsRemaining && prev.targetsRemaining === latestStats.targetsRemaining && prev.score === latestStats.score && prev.status === latestStats.status && prev.activeBallsCount === latestStats.activeBallsCount) return prev;
						return latestStats;
					});
					const stateKey = `${latestStats.levelNumber}_${latestStats.status}`;
					if (latestStats.status === "won" && handledEndStateRef.current !== stateKey) {
						handledEndStateRef.current = stateKey;
						if (saveData.settings.soundEnabled) audioRef.current?.playWin();
						vibrate([
							25,
							30,
							50
						]);
						const usedBalls = world.levelDef.startingBalls - latestStats.ballsRemaining;
						const stars = usedBalls <= 6 ? 3 : usedBalls <= 12 ? 2 : 1;
						const earnedCoins = world.levelDef.coinReward + latestStats.bonusCoinsCollected + (stars === 3 ? 15 : 0);
						setSaveData((prev) => ({
							...prev,
							highestUnlockedLevel: Math.min(105, Math.max(prev.highestUnlockedLevel, latestStats.levelNumber + 1)),
							coins: prev.coins + earnedCoins,
							totalScore: prev.totalScore + latestStats.score,
							levelStars: {
								...prev.levelStars,
								[latestStats.levelNumber]: Math.max(prev.levelStars[latestStats.levelNumber] || 0, stars)
							}
						}));
						onGameProgressEventRef.current?.({
							gameId: "cannon_blast",
							type: "level_win",
							levelNumber: latestStats.levelNumber,
							stars,
							score: latestStats.score
						});
					} else if (latestStats.status === "lost_out_of_balls" && handledEndStateRef.current !== stateKey) {
						handledEndStateRef.current = stateKey;
						if (saveData.settings.soundEnabled) audioRef.current?.playGameOver();
						vibrate([50, 40]);
					}
				}
			}
			lastTime = now;
			const ctx = canvas.getContext("2d");
			if (ctx) renderCannonArenaCanvas(ctx, world, saveData.upgrades.selectedSkin);
			animId = requestAnimationFrame(tick);
		};
		animId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(animId);
	}, [
		isOpen,
		screen,
		isPaused,
		saveData.upgrades.selectedSkin,
		saveData.settings.soundEnabled,
		vibrate
	]);
	const handleShoot = () => {
		const world = worldRef.current;
		if (!world || isPaused || world.status !== "playing") return;
		if (shootCannonBall(world)) {
			if (saveData.settings.soundEnabled) audioRef.current?.playFire();
			vibrate(22);
			setStats((prev) => prev ? {
				...prev,
				ballsRemaining: world.ballsRemaining,
				activeBallsCount: world.balls.length
			} : prev);
		}
	};
	const updateAimFromClientPoint = (clientX, clientY) => {
		const canvas = canvasRef.current;
		const world = worldRef.current;
		if (!canvas || !world || isPaused) return;
		const rect = canvas.getBoundingClientRect();
		aimCannonTowardPoint(world, (clientX - rect.left) / rect.width * 400, (clientY - rect.top) / rect.height * 640);
		setAimDegDisplay(Math.round(world.aimAngleDeg));
	};
	const handleCanvasPointerDown = (e) => {
		if (isPaused || stats?.status !== "playing") return;
		e.preventDefault();
		draggingAimRef.current = true;
		e.currentTarget.setPointerCapture?.(e.pointerId);
		updateAimFromClientPoint(e.clientX, e.clientY);
	};
	const handleCanvasPointerMove = (e) => {
		if (!draggingAimRef.current) return;
		e.preventDefault();
		updateAimFromClientPoint(e.clientX, e.clientY);
	};
	const handleCanvasPointerUp = () => {
		draggingAimRef.current = false;
	};
	const handleNextLevel = async () => {
		if (!stats) return;
		await maybeShowCannonInterstitial(stats.levelNumber, userEmail);
		const next = Math.min(105, stats.levelNumber + 1);
		startLevel(next);
	};
	const handleWatchRewardedAd = async (placement) => {
		if (adBusy) return;
		setAdBusy(true);
		const res = await showCannonRewardedAd({
			placement,
			adNonce: `cannon_${placement}_${Date.now()}`,
			uid: userUid,
			saveSnapshot: saveData
		});
		setAdBusy(false);
		if (res.status !== "reward_earned") {
			setToast(res.message);
			return;
		}
		if (res.sdkVerified && res.txId && onVerifiedRewardedAd) onVerifiedRewardedAd({
			txId: res.txId,
			format: "rewarded",
			placement: `cannon_${placement}`,
			sdkVerified: true,
			adStatus: "reward_earned"
		});
		if (placement === "extra_balls" && worldRef.current) {
			grantExtraCannonBalls(worldRef.current, 5);
			handledEndStateRef.current = null;
			setStats((prev) => prev ? {
				...prev,
				ballsRemaining: worldRef.current.ballsRemaining,
				status: "playing"
			} : prev);
			setToast("+5 Extra Cannonballs added! Keep blasting!");
		} else if (placement === "bonus_coins") {
			setSaveData((prev) => ({
				...prev,
				coins: prev.coins + 40
			}));
			setToast("+40 Coins added to your Cannon Store balance!");
		}
	};
	if (!isOpen) return null;
	const totalStars = Object.values(saveData.levelStars).reduce((a, b) => a + b, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-gradient-to-b from-[#0F172A] via-[#1E3A8A] to-[#0B1120] text-white flex flex-col overflow-hidden select-none",
		style: { touchAction: "manipulation" },
		children: [
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed top-14 inset-x-0 z-[80] flex justify-center px-4 pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-sm bg-slate-900/95 border border-sky-300/50 text-sky-100 text-xs font-bold px-4 py-2.5 rounded-2xl shadow-2xl text-center",
					children: toast
				})
			}),
			screen === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto p-4 overflow-y-auto justify-between",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: onClose,
							className: "flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-black active:scale-95 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "BACK" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 bg-amber-400/20 border border-amber-300/40 px-3 py-1.5 rounded-2xl text-xs font-black text-amber-300 tabular-nums",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saveData.coins })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowSettings(true),
								"aria-label": "SETTINGS",
								className: "w-9 h-9 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center active:scale-95",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-4 h-4" })
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "my-auto py-4 text-center space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-800 border-2 border-sky-200/70 shadow-[0_0_35px_rgba(56,189,248,0.45)] flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "w-12 h-12 text-amber-300" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold uppercase tracking-widest text-sky-300",
									children: [
										"Real Physics Destruction · ",
										105,
										" Levels"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "text-3xl font-black tracking-tight mt-1",
									children: ["CANNON BLAST ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sky-300",
										children: "3D"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-300 mt-1.5 max-w-xs mx-auto",
									children: "Aim your cannon, launch real physics cannonballs, smash blue fortresses, trigger TNT barrels & watch towers collapse!"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 text-center bg-white/10 border border-white/15 rounded-2xl p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-sky-200 uppercase font-bold",
										children: "Level"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black tabular-nums",
										children: saveData.highestUnlockedLevel
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-amber-200 uppercase font-bold",
										children: "Stars"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black tabular-nums text-amber-300",
										children: totalStars
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-emerald-200 uppercase font-bold",
										children: "Score"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black tabular-nums text-emerald-300",
										children: saveData.totalScore.toLocaleString()
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => startLevel(saveData.highestUnlockedLevel),
									className: "w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-black text-base shadow-[0_6px_25px_rgba(251,191,36,0.4)] hover:brightness-105 active:scale-95 transition flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"PLAY NOW (LEVEL ",
										saveData.highestUnlockedLevel,
										")"
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setScreen("levels"),
										className: "py-3 px-4 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-4 h-4 text-sky-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"LEVELS (1–",
											105,
											")"
										] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setShowStore(true),
										className: "py-3 px-4 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-4 h-4 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "OPEN STORE" })]
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-[11px] text-slate-300 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Physics Engine: Matter.js Rigid-Body" })
					})
				]
			}),
			screen === "levels" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 bg-slate-950/60 border-b border-white/15 flex items-center justify-between",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setScreen("menu"),
							className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "BACK" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-black text-sm",
							children: [
								"Select Level (",
								105,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-black text-amber-300",
							children: ["★ ", totalStars]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-3 grid grid-cols-4 gap-2",
					children: Array.from({ length: 105 }, (_, i) => i + 1).map((lvl) => {
						const unlocked = lvl <= saveData.highestUnlockedLevel;
						const stars = saveData.levelStars[lvl] || 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							disabled: !unlocked,
							onClick: () => startLevel(lvl),
							className: `rounded-2xl py-2.5 px-2 border text-center flex flex-col items-center justify-center transition ${!unlocked ? "bg-white/5 border-white/10 text-white/35 cursor-not-allowed" : lvl === saveData.highestUnlockedLevel ? "bg-sky-600 border-amber-300 text-white shadow-lg active:scale-95" : "bg-white/10 border-white/25 text-white hover:bg-white/20 active:scale-95"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-black tabular-nums",
								children: unlocked ? lvl : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 mx-auto" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-0.5 mt-1",
								children: [
									1,
									2,
									3
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-2.5 h-2.5 ${s <= stars ? "text-amber-300 fill-amber-300" : "text-white/20"}` }, s))
							})]
						}, lvl);
					})
				})]
			}),
			screen === "playing" && stats && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col max-w-md w-full mx-auto overflow-hidden animate-arcade-screen-in",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "px-3 py-2 bg-slate-950/70 border-b border-white/15 flex items-center justify-between gap-2 shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setIsPaused(true),
								"aria-label": "PAUSE",
								className: "px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 flex items-center gap-1 text-xs font-black active:scale-95",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PAUSE" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-sky-500/20 border border-sky-300/40 rounded-xl px-2.5 py-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[9px] text-sky-200 font-bold uppercase",
										children: "Targets"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-black tabular-nums text-white",
										children: [
											stats.targetsTotal - stats.targetsRemaining,
											"/",
											stats.targetsTotal
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-xl px-2.5 py-1 border ${stats.ballsRemaining <= 4 ? "bg-rose-500/35 border-rose-300 text-rose-100 animate-pulse-subtle" : "bg-amber-400/20 border-amber-300/40 text-amber-200"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[9px] font-bold uppercase",
										children: "Balls"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-black tabular-nums",
										children: stats.ballsRemaining
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSaveData((p) => ({
										...p,
										settings: {
											...p.settings,
											soundEnabled: !p.settings.soundEnabled
										}
									})),
									"aria-label": "SOUND ON/OFF",
									className: "w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center",
									children: saveData.settings.soundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-sky-300" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-slate-400" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => startLevel(stats.levelNumber),
									"aria-label": "RESTART",
									className: "w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4 text-amber-300" })
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-3 py-1 bg-slate-900/60 flex items-center justify-between text-[11px] font-bold text-sky-200 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Level ",
							stats.levelNumber,
							": ",
							stats.title
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-amber-300",
							children: ["Score: ", stats.score]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative flex-1 min-h-0 flex items-center justify-center bg-[#070E28] overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: canvasRef,
							width: 400,
							height: 640,
							onPointerDown: handleCanvasPointerDown,
							onPointerMove: handleCanvasPointerMove,
							onPointerUp: handleCanvasPointerUp,
							onPointerCancel: handleCanvasPointerUp,
							className: "h-full w-auto max-w-full aspect-[5/8] cursor-crosshair block",
							style: { touchAction: "none" }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
						className: "px-3 py-2.5 bg-slate-950/90 border-t border-white/15 space-y-2 shrink-0",
						style: { touchAction: "none" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-black text-sky-200 w-14 shrink-0",
								children: ["AIM ", aimDegDisplay > 0 ? `+${aimDegDisplay}°` : `${aimDegDisplay}°`]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: -62,
								max: 62,
								value: aimDegDisplay,
								onChange: (e) => {
									const v = Number(e.target.value);
									if (worldRef.current) setCannonAimAngle(worldRef.current, v);
									setAimDegDisplay(v);
								},
								"aria-label": "Aim Cannon Direction",
								className: "flex-1 accent-amber-400 h-2 cursor-pointer"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleShoot,
							disabled: stats.status !== "playing" || stats.ballsRemaining <= 0,
							className: `w-full py-3.5 rounded-2xl font-black text-base tracking-wide shadow-lg transition active:scale-95 flex items-center justify-center gap-2 ${stats.ballsRemaining > 0 && stats.status === "playing" ? "bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400 text-white hover:brightness-110" : "bg-slate-700 text-slate-400 cursor-not-allowed"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-5 h-5 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"SHOOT (",
								stats.ballsRemaining,
								" BALLS LEFT)"
							] })]
						})]
					})
				]
			}),
			screen === "playing" && stats?.status === "won" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#1E3A8A] to-[#0F172A] border-2 border-amber-300 p-5 text-center shadow-2xl space-y-3 animate-badge-pop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-12 h-12 text-amber-300 mx-auto" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-2xl font-black text-white",
							children: [
								"LEVEL ",
								stats.levelNumber,
								" CLEARED!"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-sky-200",
							children: [
								"All blue structures destroyed · Score ",
								stats.score.toLocaleString(),
								" · Balls Left: ",
								stats.ballsRemaining
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handleNextLevel,
							className: "w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition",
							children: "NEXT LEVEL →"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => startLevel(stats.levelNumber),
								className: "py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black",
								children: "RESTART"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setScreen("menu"),
								className: "py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black",
								children: "BACK"
							})]
						})
					]
				})
			}),
			screen === "playing" && stats?.status === "lost_out_of_balls" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-[28px] bg-gradient-to-b from-[#450A0A] to-[#0F172A] border-2 border-rose-400/70 p-5 text-center shadow-2xl space-y-3 animate-badge-pop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-black text-rose-200",
							children: "OUT OF BALLS!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-200",
							children: [stats.targetsRemaining, " target block(s) remaining. Watch an optional Ad for +5 Extra Balls or Restart!"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => handleWatchRewardedAd("extra_balls"),
							disabled: adBusy,
							className: "w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition",
							children: adBusy ? "Loading Ad..." : "WATCH AD (+5 BALLS)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => startLevel(stats.levelNumber),
							className: "w-full py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 font-black text-sm flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "RESTART LEVEL" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setScreen("menu"),
							className: "w-full py-2 text-xs font-bold text-slate-300 hover:text-white",
							children: "BACK TO MENU"
						})
					]
				})
			}),
			screen === "playing" && isPaused && stats?.status === "playing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs rounded-[28px] bg-[#0F172A] border-2 border-sky-400/50 p-5 text-center shadow-2xl space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xl font-black",
							children: "GAME PAUSED"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setIsPaused(false),
							className: "w-full py-3 rounded-2xl bg-amber-400 text-slate-950 font-black text-sm",
							children: "RESUME"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => startLevel(stats.levelNumber),
							className: "w-full py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-black",
							children: "RESTART"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowSettings(true),
							className: "w-full py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-black",
							children: "SETTINGS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setIsPaused(false);
								setScreen("menu");
							},
							className: "w-full py-2.5 rounded-2xl bg-white/10 text-xs font-bold text-slate-300",
							children: "BACK TO MENU"
						})
					]
				})
			}),
			showStore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm max-h-[85vh] flex flex-col rounded-[28px] bg-[#0F172A] border-2 border-amber-300/60 shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3 border-b border-white/15 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-5 h-5 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-sm",
								children: "Cannon Armory Store"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-black text-amber-300",
								children: [saveData.coins, " Coins"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShowStore(false),
								className: "w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto p-4 space-y-2.5 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								disabled: adBusy,
								onClick: () => handleWatchRewardedAd("bonus_coins"),
								className: "w-full rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 p-3 font-black flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Watch Optional Ad → +40 Coins" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white/10 border border-white/15 p-3 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4 text-sky-300" }),
										" Heavy Cannonball Power (Lv.",
										saveData.upgrades.powerTier,
										"/3)"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-300",
									children: "+25% impact force against armored blocks"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: saveData.upgrades.powerTier >= 3,
									onClick: () => {
										const cost = (saveData.upgrades.powerTier + 1) * 60;
										if (saveData.coins < cost) return setToast(`Need ${cost} Coins.`);
										setSaveData((p) => ({
											...p,
											coins: p.coins - cost,
											upgrades: {
												...p.upgrades,
												powerTier: p.upgrades.powerTier + 1
											}
										}));
										setToast("Cannonball Impact Power upgraded!");
									},
									className: "shrink-0 px-3 py-1.5 rounded-xl bg-sky-500 text-white font-black disabled:opacity-40",
									children: saveData.upgrades.powerTier >= 3 ? "MAX" : `${(saveData.upgrades.powerTier + 1) * 60}c`
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white/10 border border-white/15 p-3 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4 text-emerald-300" }),
										" Extra Ball Pouch (Lv.",
										saveData.upgrades.extraBallsTier,
										"/3)"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-300",
									children: "+2 extra starting cannonballs per level"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									disabled: saveData.upgrades.extraBallsTier >= 3,
									onClick: () => {
										const cost = (saveData.upgrades.extraBallsTier + 1) * 75;
										if (saveData.coins < cost) return setToast(`Need ${cost} Coins.`);
										setSaveData((p) => ({
											...p,
											coins: p.coins - cost,
											upgrades: {
												...p.upgrades,
												extraBallsTier: p.upgrades.extraBallsTier + 1
											}
										}));
										setToast("+2 Starting Balls unlocked!");
									},
									className: "shrink-0 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black disabled:opacity-40",
									children: saveData.upgrades.extraBallsTier >= 3 ? "MAX" : `${(saveData.upgrades.extraBallsTier + 1) * 75}c`
								})]
							}),
							[
								{
									id: "royal_gold",
									name: "Royal Gold Cannon",
									cost: 0
								},
								{
									id: "cyber_cyan",
									name: "Cyber Cyan Cannon",
									cost: 90
								},
								{
									id: "crimson_fury",
									name: "Crimson Fury Cannon",
									cost: 140
								}
							].map((sk) => {
								const owned = saveData.upgrades.unlockedSkins.includes(sk.id);
								const equipped = saveData.upgrades.selectedSkin === sk.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-white/10 border border-white/15 p-3 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black",
										children: sk.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => {
											if (owned) setSaveData((p) => ({
												...p,
												upgrades: {
													...p.upgrades,
													selectedSkin: sk.id
												}
											}));
											else if (saveData.coins >= sk.cost) setSaveData((p) => ({
												...p,
												coins: p.coins - sk.cost,
												upgrades: {
													...p.upgrades,
													unlockedSkins: [...p.upgrades.unlockedSkins, sk.id],
													selectedSkin: sk.id
												}
											}));
											else setToast(`Need ${sk.cost} Coins.`);
										},
										className: `px-3 py-1.5 rounded-xl font-black ${equipped ? "bg-amber-400 text-slate-950" : owned ? "bg-white/20 text-white" : "bg-sky-500 text-white"}`,
										children: equipped ? "Equipped" : owned ? "Equip" : `${sk.cost}c`
									})]
								}, sk.id);
							})
						]
					})]
				})
			}),
			showSettings && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs rounded-[28px] bg-[#0F172A] border-2 border-sky-400/50 p-5 space-y-2.5 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-base",
								children: "SETTINGS"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									setShowSettings(false);
									setConfirmReset(false);
								},
								className: "w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setSaveData((p) => ({
								...p,
								settings: {
									...p.settings,
									soundEnabled: !p.settings.soundEnabled
								}
							})),
							className: "w-full rounded-2xl p-3 bg-white/10 flex items-center justify-between text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [saveData.settings.soundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-sky-300" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-slate-400" }), "SOUND ON/OFF"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saveData.settings.soundEnabled ? "ON" : "OFF" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setSaveData((p) => ({
								...p,
								settings: {
									...p.settings,
									musicEnabled: !p.settings.musicEnabled
								}
							})),
							className: "w-full rounded-2xl p-3 bg-white/10 flex items-center justify-between text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-4 h-4 text-sky-300" }), "MUSIC ON/OFF"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saveData.settings.musicEnabled ? "ON" : "OFF" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setSaveData((p) => ({
								...p,
								settings: {
									...p.settings,
									vibrationEnabled: !p.settings.vibrationEnabled
								}
							})),
							className: "w-full rounded-2xl p-3 bg-white/10 flex items-center justify-between text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4 text-sky-300" }), "VIBRATION"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saveData.settings.vibrationEnabled ? "ON" : "OFF" })]
						}),
						!confirmReset ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setConfirmReset(true),
							className: "w-full py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-black",
							children: "RESET SAVED PROGRESS"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-rose-950/90 border border-rose-400 p-3 text-center space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold",
								children: "Reset all Cannon Blast levels & coins?"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 text-xs font-black",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setConfirmReset(false),
									className: "py-2 rounded-lg bg-white/15",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										const fresh = createFreshCannonSave();
										setSaveData(fresh);
										setConfirmReset(false);
										setShowSettings(false);
										setScreen("menu");
										setToast("Cannon Blast progress reset.");
									},
									className: "py-2 rounded-lg bg-rose-500 text-white",
									children: "Confirm"
								})]
							})]
						})
					]
				})
			})
		]
	});
};
export { CannonBlastGameModal };

/**
 * ============================================================================
 * CANNON BLAST 3D — REAL MATTER.JS RIGID-BODY PHYSICS ENGINE
 * ============================================================================
 * Drives genuine physics simulation:
 * - Gravity, stacking, toppling, torque rotation, and elastic collisions
 * - Cannonball firing along true ballistic vectors with recoil state
 * - Collision impact damage + void fall-off destruction
 * - Explosive barrel radial shockwaves
 * - Dotted parabolic aiming trajectory preview synced to engine gravity
 * - Debris particles + floating callouts (driven by real body destructions)
 */

import Matter from 'matter-js';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  BlockKind,
  CANNON_X,
  CANNON_Y,
  CannonLevelDef,
  getCannonLevelDef,
} from './cannonLevels';

export const MIN_AIM_ANGLE_DEG = -62;
export const MAX_AIM_ANGLE_DEG = 62;
export const BASE_SHOT_SPEED = 24.5;
export const BALL_RADIUS = 13;
export const FIXED_DT_MS = 1000 / 60;

export interface PhysicsBlockEntity {
  id: string;
  kind: BlockKind;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  isTarget: boolean;
  body: Matter.Body;
  destroyed: boolean;
  hitFlashTicks: number;
}

export interface PhysicsBallEntity {
  id: string;
  body: Matter.Body;
  spawnedAtMs: number;
  hasHitSomething: boolean;
}

export interface DebrisParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface CannonWorldStats {
  levelNumber: number;
  title: string;
  ballsRemaining: number;
  activeBallsCount: number;
  targetsTotal: number;
  targetsRemaining: number;
  score: number;
  bonusCoinsCollected: number;
  status: 'playing' | 'won' | 'lost_out_of_balls';
  recoilTicks: number;
}

export interface CannonPhysicsWorld {
  engine: Matter.Engine;
  levelDef: CannonLevelDef;
  platforms: Matter.Body[];
  blocks: PhysicsBlockEntity[];
  balls: PhysicsBallEntity[];
  particles: DebrisParticle[];
  callouts: FloatingCallout[];
  aimAngleDeg: number;
  powerMultiplier: number;
  ballsRemaining: number;
  targetsTotal: number;
  score: number;
  bonusCoinsCollected: number;
  status: 'playing' | 'won' | 'lost_out_of_balls';
  recoilTicks: number;
  lastShotAtMs: number;
  simTimeMs: number;
  onBlockDestroyed?: (kind: BlockKind, isTarget: boolean) => void;
  onBallBounce?: () => void;
}

const BODY_COLORS: Record<BlockKind, string[]> = {
  target_blue: ['#38BDF8', '#0284C7', '#BAE6FD'],
  armored_blue: ['#2563EB', '#1E3A8A', '#93C5FD'],
  stone_pillar: ['#94A3B8', '#64748B', '#E2E8F0'],
  stone_beam: ['#CBD5E1', '#64748B', '#94A3B8'],
  explosive_barrel: ['#FB7185', '#E11D48', '#FDE047'],
  coin_crate: ['#FACC15', '#CA8A04', '#FEF08A'],
};

function spawnExplosionParticles(
  world: CannonPhysicsWorld,
  x: number,
  y: number,
  kind: BlockKind,
  count = 10
): void {
  const palette = BODY_COLORS[kind];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 1.6 + Math.random() * 4.5;
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.4,
      size: 4 + Math.random() * 5,
      color: palette[i % palette.length],
      life: 28 + Math.floor(Math.random() * 14),
      maxLife: 42,
    });
  }
}

function destroyPhysicsBlock(world: CannonPhysicsWorld, blk: PhysicsBlockEntity, reason: 'impact' | 'fall' | 'blast'): void {
  if (blk.destroyed) return;
  blk.destroyed = true;
  Matter.Composite.remove(world.engine.world, blk.body);

  const pos = blk.body.position;
  spawnExplosionParticles(world, pos.x, Math.min(pos.y, ARENA_HEIGHT - 20), blk.kind, blk.kind === 'explosive_barrel' ? 18 : 11);

  if (blk.kind === 'coin_crate') {
    world.bonusCoinsCollected += 15;
    world.score += 120;
    world.callouts.push({ x: pos.x, y: pos.y, text: '+15 Coins!', color: '#FACC15', life: 42 });
  } else if (blk.isTarget) {
    world.score += blk.kind === 'armored_blue' ? 150 : 100;
    world.callouts.push({
      x: pos.x,
      y: Math.min(pos.y, ARENA_HEIGHT - 45),
      text: reason === 'fall' ? 'KNOCKOUT!' : blk.kind === 'armored_blue' ? '+150' : '+100',
      color: '#BAE6FD',
      life: 32,
    });
  } else {
    world.score += 40;
  }

  world.onBlockDestroyed?.(blk.kind, blk.isTarget);

  // Trigger real radial blast impulse if explosive barrel detonates!
  if (blk.kind === 'explosive_barrel') {
    world.callouts.push({ x: pos.x, y: pos.y - 14, text: 'BOOM!', color: '#FDE047', life: 36 });
    const blastRadius = 115;
    for (const other of world.blocks) {
      if (other.destroyed) continue;
      const dx = other.body.position.x - pos.x;
      const dy = other.body.position.y - pos.y;
      const dist = Math.hypot(dx, dy);
      if (dist < blastRadius && dist > 0.01) {
        const forceMag = (1 - dist / blastRadius) * 0.14;
        Matter.Body.applyForce(other.body, other.body.position, {
          x: (dx / dist) * forceMag,
          y: (dy / dist) * forceMag - 0.04,
        });
        other.hp -= 2;
        other.hitFlashTicks = 8;
        if (other.hp <= 0) {
          destroyPhysicsBlock(world, other, 'blast');
        }
      }
    }
  }
}

export function createCannonWorld(
  levelNumber: number,
  options?: {
    bonusStartingBalls?: number;
    powerMultiplier?: number;
    onBlockDestroyed?: (kind: BlockKind, isTarget: boolean) => void;
    onBallBounce?: () => void;
  }
): CannonPhysicsWorld {
  const levelDef = getCannonLevelDef(levelNumber, options?.bonusStartingBalls || 0);
  const engine = Matter.Engine.create({
    gravity: { x: 0, y: 0.55, scale: 0.001 },
    positionIterations: 8,
    velocityIterations: 6,
  });

  // Collision categories: 0x0001 walls, 0x0002 platforms, 0x0004 blocks, 0x0008 cannonballs
  const CAT_WALL = 0x0001;
  const CAT_PLATFORM = 0x0002;
  const CAT_BLOCK = 0x0004;
  const CAT_BALL = 0x0008;

  // Static left & right bounce walls above the abyss so trick bank shots work cleanly
  const leftWall = Matter.Bodies.rectangle(-16, ARENA_HEIGHT / 2, 32, ARENA_HEIGHT, {
    isStatic: true,
    restitution: 0.72,
    friction: 0.1,
    collisionFilter: { category: CAT_WALL },
    label: 'wall',
  });
  const rightWall = Matter.Bodies.rectangle(ARENA_WIDTH + 16, ARENA_HEIGHT / 2, 32, ARENA_HEIGHT, {
    isStatic: true,
    restitution: 0.72,
    friction: 0.1,
    collisionFilter: { category: CAT_WALL },
    label: 'wall',
  });
  const ceiling = Matter.Bodies.rectangle(ARENA_WIDTH / 2, -18, ARENA_WIDTH + 64, 36, {
    isStatic: true,
    restitution: 0.65,
    collisionFilter: { category: CAT_WALL },
    label: 'wall',
  });

  const platformBodies = levelDef.platforms.map((p) =>
    Matter.Bodies.rectangle(p.x, p.y, p.w, p.h, {
      isStatic: true,
      angle: ((p.angleDeg || 0) * Math.PI) / 180,
      restitution: 0.25,
      friction: 0.75,
      collisionFilter: { category: CAT_PLATFORM },
      label: 'platform',
    })
  );

  const blockEntities: PhysicsBlockEntity[] = levelDef.blocks.map((spec) => {
    const isStone = spec.kind === 'stone_pillar' || spec.kind === 'stone_beam';
    const body = Matter.Bodies.rectangle(spec.x, spec.y, spec.w, spec.h, {
      density: isStone ? 0.0042 : 0.0024,
      friction: 0.62,
      frictionStatic: 0.85,
      restitution: 0.18,
      frictionAir: 0.012,
      collisionFilter: { category: CAT_BLOCK, mask: 0xffffffff },
      label: `block:${spec.id}`,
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
      hitFlashTicks: 0,
    };
  });

  Matter.Composite.add(engine.world, [
    leftWall,
    rightWall,
    ceiling,
    ...platformBodies,
    ...blockEntities.map((b) => b.body),
  ]);

  const world: CannonPhysicsWorld = {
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
    status: 'playing',
    recoilTicks: 0,
    lastShotAtMs: -1000,
    simTimeMs: 0,
    onBlockDestroyed: options?.onBlockDestroyed,
    onBallBounce: options?.onBallBounce,
  };

  // Real Matter.js collision listener (keeps unused category constant clean)
  void CAT_BALL;
  Matter.Events.on(engine, 'collisionStart', (event) => {
    const blockByBodyId = new Map<number, PhysicsBlockEntity>();
    for (const blk of world.blocks) {
      if (!blk.destroyed) blockByBodyId.set(blk.body.id, blk);
    }

    for (const pair of event.pairs) {
      const isBallA = pair.bodyA.label.startsWith('cannonball:');
      const isBallB = pair.bodyB.label.startsWith('cannonball:');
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

      const applyImpactDamage = (blk: PhysicsBlockEntity, hitByBall: boolean) => {
        if (blk.destroyed) return;
        const threshold = hitByBall ? 1.4 : 4.6;
        if (impactSpeed < threshold) return;

        const dmg = hitByBall
          ? Math.max(1, Math.round((impactSpeed / 5.5) * world.powerMultiplier))
          : Math.max(1, Math.floor(impactSpeed / 5.5));

        blk.hp -= dmg;
        blk.hitFlashTicks = 6;
        if (blk.hp <= 0) {
          destroyPhysicsBlock(world, blk, 'impact');
        }
      };

      if (blkA) applyImpactDamage(blkA, isBallB);
      if (blkB) applyImpactDamage(blkB, isBallA);
    }
  });

  return world;
}

export function setCannonAimAngle(world: CannonPhysicsWorld, angleDeg: number): void {
  world.aimAngleDeg = Math.max(MIN_AIM_ANGLE_DEG, Math.min(MAX_AIM_ANGLE_DEG, angleDeg));
}

export function aimCannonTowardPoint(world: CannonPhysicsWorld, arenaX: number, arenaY: number): void {
  const dx = arenaX - CANNON_X;
  const dy = CANNON_Y - arenaY;
  if (dy <= 16) return;
  const rad = Math.atan2(dx, dy);
  const deg = (rad * 180) / Math.PI;
  setCannonAimAngle(world, deg);
}

/**
 * Computes cannon barrel muzzle coordinates and initial velocity vector.
 */
export function getCannonLaunchKinematics(world: CannonPhysicsWorld): {
  muzzleX: number;
  muzzleY: number;
  vx: number;
  vy: number;
  angleRad: number;
} {
  const angleRad = (world.aimAngleDeg * Math.PI) / 180;
  const barrelLength = 42;
  const dirX = Math.sin(angleRad);
  const dirY = -Math.cos(angleRad);
  const muzzleX = CANNON_X + dirX * barrelLength;
  const muzzleY = CANNON_Y + dirY * barrelLength;
  const speed = BASE_SHOT_SPEED;
  return {
    muzzleX,
    muzzleY,
    vx: dirX * speed,
    vy: dirY * speed,
    angleRad,
  };
}

/**
 * Predicts dotted aiming trajectory matching Matter.js gravity step.
 */
export function computeTrajectoryPreview(world: CannonPhysicsWorld, steps = 16): { x: number; y: number }[] {
  const { muzzleX, muzzleY, vx, vy } = getCannonLaunchKinematics(world);
  const points: { x: number; y: number }[] = [];
  // Matter.js gravity per 16.67ms tick scales with gravity.y * gravity.scale * dt^2
  const gPerTick =
    world.engine.gravity.y * world.engine.gravity.scale * FIXED_DT_MS * FIXED_DT_MS;

  let x = muzzleX;
  let y = muzzleY;
  let curVx = vx;
  let curVy = vy;

  for (let i = 1; i <= steps * 2; i++) {
    curVx *= 0.996;
    curVy = curVy * 0.996 + gPerTick;
    x += curVx;
    y += curVy;

    // Reflect off side walls for realistic bank-shot hint
    if (x < BALL_RADIUS) {
      x = BALL_RADIUS;
      curVx = Math.abs(curVx) * 0.72;
    } else if (x > ARENA_WIDTH - BALL_RADIUS) {
      x = ARENA_WIDTH - BALL_RADIUS;
      curVx = -Math.abs(curVx) * 0.72;
    }

    if (i % 2 === 0 && y > 10 && y < CANNON_Y - 25) {
      points.push({ x, y });
    }
  }
  return points;
}

/**
 * Fires a real Matter.js rigid-body cannonball from the cannon muzzle!
 * Prevents duplicate rapid-fire glitches with a 220ms minimum interval and enforces ballsRemaining > 0.
 */
export function shootCannonBall(world: CannonPhysicsWorld): boolean {
  if (world.status !== 'playing') return false;
  if (world.ballsRemaining <= 0) return false;
  if (world.simTimeMs - world.lastShotAtMs < 220) return false;

  const { muzzleX, muzzleY, vx, vy } = getCannonLaunchKinematics(world);

  const ballBody = Matter.Bodies.circle(muzzleX, muzzleY, BALL_RADIUS, {
    density: 0.0085 * world.powerMultiplier,
    restitution: 0.62,
    friction: 0.25,
    frictionAir: 0.004,
    collisionFilter: {
      category: 0x0008,
      mask: 0x0001 | 0x0004 | 0x0008, // Collide with walls, blocks & other balls on ascent (pass platform front rim)
    },
    label: `cannonball:${Date.now()}_${world.balls.length}`,
  });

  Matter.Body.setVelocity(ballBody, { x: vx, y: vy });
  Matter.Composite.add(world.engine.world, ballBody);

  world.balls.push({
    id: ballBody.label,
    body: ballBody,
    spawnedAtMs: world.simTimeMs,
    hasHitSomething: false,
  });

  world.ballsRemaining -= 1;
  world.recoilTicks = 10;
  world.lastShotAtMs = world.simTimeMs;

  // Muzzle smoke burst
  for (let i = 0; i < 6; i++) {
    world.particles.push({
      x: muzzleX,
      y: muzzleY,
      vx: vx * 0.08 + (Math.random() - 0.5) * 2.5,
      vy: vy * 0.08 + (Math.random() - 0.5) * 2.5,
      size: 5 + Math.random() * 5,
      color: i % 2 === 0 ? '#FEF08A' : '#E2E8F0',
      life: 16,
      maxLife: 16,
    });
  }

  return true;
}

/**
 * Grants extra balls (e.g. from confirmed Google AdMob Rewarded Video) and resumes play cleanly.
 */
export function grantExtraCannonBalls(world: CannonPhysicsWorld, extraCount: number): void {
  world.ballsRemaining += Math.max(1, extraCount);
  if (world.status === 'lost_out_of_balls') {
    world.status = 'playing';
  }
}

/**
 * Advances Matter.js physics & lifecycle by one fixed 16.67ms frame.
 */
export function stepCannonWorld(world: CannonPhysicsWorld, dtMs = FIXED_DT_MS): CannonWorldStats {
  const clampedDt = Math.min(24, Math.max(8, dtMs));
  world.simTimeMs += clampedDt;

  if (world.recoilTicks > 0) {
    world.recoilTicks -= 1;
  }

  const maxMatterStepMs = 16.666;
  let remainingDt = clampedDt;
  while (remainingDt > 0) {
    const stepDt = Math.min(maxMatterStepMs, remainingDt);
    Matter.Engine.update(world.engine, stepDt);
    remainingDt -= stepDt;
  }

  // Enable top-surface platform bounce once a cannonball starts descending
  for (const ball of world.balls) {
    if (ball.body.velocity.y > 0.6) {
      ball.body.collisionFilter.mask = 0xffffffff;
    }
  }

  // Destroy blocks that fall off platforms into the abyss (y > 475) or out of horizontal bounds
  for (const blk of world.blocks) {
    if (blk.destroyed) continue;
    if (blk.hitFlashTicks > 0) blk.hitFlashTicks -= 1;
    const { x, y } = blk.body.position;
    if (y > 475 || x < -60 || x > ARENA_WIDTH + 60) {
      destroyPhysicsBlock(world, blk, 'fall');
    }
  }

  // Clean up cannonballs that fall into the void or expire after resting cleanly
  const keptBalls: PhysicsBallEntity[] = [];
  for (const ball of world.balls) {
    const { x, y } = ball.body.position;
    const speed = Matter.Vector.magnitude(ball.body.velocity);
    const ageMs = world.simTimeMs - ball.spawnedAtMs;

    const outOfBounds = y > ARENA_HEIGHT + 40 || x < -60 || x > ARENA_WIDTH + 60;
    const settledLongEnough = ageMs > 4200 || (ageMs > 1600 && speed < 0.35);

    if (outOfBounds || settledLongEnough) {
      Matter.Composite.remove(world.engine.world, ball.body);
    } else {
      keptBalls.push(ball);
    }
  }
  world.balls = keptBalls;

  // Update visual particles & floating callouts
  world.particles = world.particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + 0.14,
      life: p.life - 1,
    }))
    .filter((p) => p.life > 0);

  world.callouts = world.callouts
    .map((c) => ({ ...c, y: c.y - 0.7, life: c.life - 1 }))
    .filter((c) => c.life > 0);

  const targetsRemaining = world.blocks.filter((b) => b.isTarget && !b.destroyed).length;

  // Check victory / out-of-balls game over cleanly
  if (world.status === 'playing') {
    if (targetsRemaining === 0) {
      world.status = 'won';
    } else if (world.ballsRemaining <= 0 && world.balls.length === 0) {
      // Wait briefly if blocks are still falling at high velocity
      const anyBlockFallingFast = world.blocks.some(
        (b) => !b.destroyed && (Math.hypot(b.body.velocity.x, b.body.velocity.y) > 0.5 || b.body.position.y > 395)
      );
      if (!anyBlockFallingFast) {
        world.status = 'lost_out_of_balls';
      }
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
    recoilTicks: world.recoilTicks,
  };
}

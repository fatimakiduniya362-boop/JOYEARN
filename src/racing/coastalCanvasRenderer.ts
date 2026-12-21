/**
 * ============================================================================
 * JOYEARN CAR RACING — COASTAL SUNSET CANVAS RENDERER
 * ============================================================================
 * Renders the exact coastal sunset race environment, wet asphalt reflections,
 * JoyEarn Car Racing checkered gantry, glowing blue chevrons, red/white curbs,
 * helicopter, hot air balloon, Ferris wheel, sailboat, red JoyEarn supercar
 * with twin blue nitro flames, and rival GT cars at smooth 60 FPS.
 */

import {
  CarRaceState,
  RIVAL_RENDER_WIDTH_NORM,
  ROAD_USABLE_HALF_WIDTH_RATIO,
  RaceControlInput,
  RivalCar,
  UNIFORM_VEHICLE_BASE_HEIGHT,
  UNIFORM_VEHICLE_BASE_WIDTH,
  sampleTrackAt,
} from '../services/carRacingEngine';

export interface UniformVehicleMetrics {
  scale: number;
  width: number;
  height: number;
  wheelWidth: number;
  wheelHeight: number;
}

export function getRoadHalfWidthFraction(depthNorm: number, isPortrait: boolean): number {
  const farHalfW = isPortrait ? 0.365 : 0.255;
  const nearHalfW = isPortrait ? 0.475 : 0.455;
  const clamped = Math.max(0, Math.min(1, depthNorm));
  return farHalfW + Math.pow(1 - clamped, 1.35) * (nearHalfW - farHalfW);
}

/**
 * Single uniform rendering dimension standard shared by the player car and
 * every opponent car regardless of road distance or screen position.
 * Sized from the narrowest (farthest) painted lane so all 6 cars remain
 * strictly identical AND completely inside their lanes with clean gaps.
 */
export function computeUniformVehicleMetrics(
  viewportWidth: number,
  viewportHeight: number
): UniformVehicleMetrics {
  const isPortrait = viewportWidth < viewportHeight;
  const farHalfW = viewportWidth * getRoadHalfWidthFraction(1, isPortrait);
  // 3 equal lanes live inside [-0.90 * halfW, +0.90 * halfW] => each lane is 0.60 * halfW wide
  const farLaneWidth = farHalfW * 0.60;
  const laneFittedWidth = farLaneWidth * 0.84;
  const heightLimitedScale = (viewportHeight / 620) * 1.1;
  const maxDesignScale = isPortrait ? 0.68 : 1.0;
  const scale = Math.max(
    0.36,
    Math.min(laneFittedWidth / UNIFORM_VEHICLE_BASE_WIDTH, heightLimitedScale, maxDesignScale)
  );
  const width = UNIFORM_VEHICLE_BASE_WIDTH * scale;
  const height = UNIFORM_VEHICLE_BASE_HEIGHT * scale;
  return {
    scale,
    width,
    height,
    wheelWidth: width * 0.135,
    wheelHeight: height * 0.36,
  };
}

interface CoastalBackdropCache {
  width: number;
  height: number;
  horizonY: number;
  skyGroundCanvas: HTMLCanvasElement;
  skylineCanvas: HTMLCanvasElement;
  skylinePadX: number;
  cloudCanvas: HTMLCanvasElement;
  sunGlowCanvas: HTMLCanvasElement;
}

let cachedBackdrop: CoastalBackdropCache | null = null;

function createOffscreenCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h));
    return canvas;
  } catch {
    return null;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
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

function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  lean: number,
  darkness = 1
) {
  if (height < 6) return;
  const topX = x + lean * height * 0.22;
  const topY = baseY - height;

  // Curved trunk
  ctx.save();
  ctx.strokeStyle = darkness > 0.7 ? '#261a14' : '#3a2519';
  ctx.lineWidth = Math.max(1.5, height * 0.055);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * height * 0.08, baseY - height * 0.52, topX, topY);
  ctx.stroke();

  // Palm fronds
  const frondCount = 7;
  const frondLen = height * 0.42;
  for (let i = 0; i < frondCount; i++) {
    const angle = -Math.PI + (i / (frondCount - 1)) * Math.PI * 1.15 - 0.12;
    const fx = topX + Math.cos(angle) * frondLen;
    const fy = topY + Math.sin(angle) * frondLen * 0.65 + frondLen * 0.28;
    ctx.strokeStyle = i % 2 === 0 ? '#1b3b22' : '#2b5429';
    ctx.lineWidth = Math.max(1.2, height * 0.032);
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * frondLen * 0.55,
      topY + Math.sin(angle) * frondLen * 0.25,
      fx,
      fy
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawHelicopter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  elapsedSec: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Hover bank
  ctx.rotate(Math.sin(elapsedSec * 1.8) * 0.05);

  // Skids
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, 13);
  ctx.lineTo(14, 13);
  ctx.moveTo(-10, 8);
  ctx.lineTo(-10, 13);
  ctx.moveTo(6, 8);
  ctx.lineTo(6, 13);
  ctx.stroke();

  // Tail boom
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(-34, -5);
  ctx.lineTo(-37, -12);
  ctx.lineTo(-32, -12);
  ctx.lineTo(-29, -4);
  ctx.lineTo(-8, 3);
  ctx.closePath();
  ctx.fill();

  // Red tail stripe
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-26, -4, 15, 2.5);

  // Cabin body
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(0, 1, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red stripe across cabin
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-13, 1, 27, 3.2);

  // Cockpit glass
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.ellipse(8, -1.5, 8, 6, 0.2, -Math.PI * 0.65, Math.PI * 0.4);
  ctx.fill();

  // Rotor mast
  ctx.fillStyle = '#334155';
  ctx.fillRect(-2, -13, 4, 6);

  // Spinning main rotor blur + blades
  const bladeSpan = 28 + Math.sin(elapsedSec * 42) * 14;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -13, 34, 3.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-bladeSpan, -13);
  ctx.lineTo(bladeSpan, -13);
  ctx.stroke();

  // Tail rotor
  const tailSpin = Math.cos(elapsedSec * 36) * 5;
  ctx.beginPath();
  ctx.moveTo(-34, -8 - tailSpin);
  ctx.lineTo(-34, -8 + tailSpin);
  ctx.stroke();

  ctx.restore();
}

function drawHotAirBalloon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  elapsedSec: number
) {
  ctx.save();
  ctx.translate(x, y + Math.sin(elapsedSec * 1.1) * 4);
  ctx.scale(scale, scale);

  // Envelope stripes
  const colors = ['#7e22ce', '#ec4899', '#f97316', '#facc15', '#38bdf8'];
  for (let i = 0; i < 5; i++) {
    const startA = -Math.PI * 0.85 + i * 0.34;
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.ellipse(0, 0, 18 - Math.abs(i - 2) * 3.5, 22, 0, startA, startA + 0.5);
    ctx.closePath();
    ctx.fill();
  }
  // Full balloon outline blend
  const g = ctx.createRadialGradient(-5, -6, 3, 0, 0, 22);
  g.addColorStop(0, 'rgba(255, 240, 200, 0.35)');
  g.addColorStop(1, 'rgba(30, 10, 60, 0.28)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ropes & basket
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4, 21);
  ctx.lineTo(-3, 29);
  ctx.moveTo(4, 21);
  ctx.lineTo(3, 29);
  ctx.stroke();

  ctx.fillStyle = '#92400e';
  ctx.fillRect(-4, 29, 8, 6);
  ctx.restore();
}

function drawFerrisWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  elapsedSec: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Support A-frame legs
  ctx.strokeStyle = 'rgba(88, 28, 135, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.45, radius * 1.15);
  ctx.lineTo(0, 0);
  ctx.lineTo(radius * 0.45, radius * 1.15);
  ctx.stroke();

  const spin = elapsedSec * 0.26;
  // Spokes
  ctx.strokeStyle = 'rgba(217, 70, 239, 0.55)';
  ctx.lineWidth = 1.2;
  const spokeCount = 14;
  for (let i = 0; i < spokeCount; i++) {
    const a = spin + (i / spokeCount) * Math.PI * 2;
    const gx = Math.cos(a) * radius;
    const gy = Math.sin(a) * radius;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(gx, gy);
    ctx.stroke();

    // Gondola cabin
    ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#38bdf8';
    ctx.fillRect(gx - 2.5, gy - 1.5, 5, 4);
  }

  // Rim rings
  ctx.strokeStyle = 'rgba(244, 114, 182, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(168, 85, 247, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

interface UniformVehicleVisualSpec {
  plateLabel: string;
  bodyStops: [string, string, string, string];
  roofColor: string;
  glassHighlight: string;
  tiltAngle: number;
  steerInput: number;
  wheelPhase: number;
  speedKmh: number;
  elapsedSec: number;
  braking: boolean;
  isNitroActive: boolean;
  isAccelerating: boolean;
  isPlayer: boolean;
  hasSpoiler: boolean;
}

function drawUniformVehicle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  metrics: UniformVehicleMetrics,
  spec: UniformVehicleVisualSpec
) {
  const { scale, width: w, height: h, wheelWidth: tireW, wheelHeight: tireH } = metrics;
  const speedBob = spec.isPlayer
    ? Math.sin(spec.elapsedSec * 22) * Math.min(1.6, spec.speedKmh / 150)
    : 0;

  ctx.save();
  ctx.translate(cx, cy + speedBob);
  ctx.rotate(spec.tiltAngle);

  // Underbody shadow (identical footprint for every vehicle)
  ctx.fillStyle = 'rgba(5, 8, 22, 0.68)';
  ctx.beginPath();
  ctx.ellipse(0, 5 * scale, w * 0.54, h * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  if (spec.isNitroActive) {
    const underGlow = ctx.createRadialGradient(0, 8 * scale, 4, 0, 8 * scale, w * 0.55);
    underGlow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    underGlow.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.fillStyle = underGlow;
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, w * 0.62, h * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rear wide tires (exact same dimensions & positions for player and every opponent)
  const treadOffset = ((spec.wheelPhase / (Math.PI * 2)) * 12) % 6;
  for (const side of [-1, 1]) {
    ctx.save();
    const tx = side * w * 0.435;
    const ty = -tireH * 0.5 + 2 * scale;
    ctx.translate(tx, ty);
    ctx.rotate(spec.steerInput * 0.06);
    ctx.fillStyle = '#070a12';
    drawRoundedRect(ctx, -tireW * 0.5, -tireH * 0.5, tireW, tireH, 4 * scale);
    ctx.fill();

    // Animated rotating tread bars
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)';
    ctx.lineWidth = Math.max(1, 1.4 * scale);
    for (let r = -tireH * 0.35 + treadOffset; r < tireH * 0.35; r += Math.max(3, 6 * scale)) {
      ctx.beginPath();
      ctx.moveTo(-tireW * 0.34, r);
      ctx.lineTo(tireW * 0.34, r);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Unified widebody GT sports shell (exact same contour & proportions for all 6 cars)
  const bodyGrad = ctx.createLinearGradient(0, -h * 0.9, 0, -h * 0.12);
  bodyGrad.addColorStop(0, spec.bodyStops[0]);
  bodyGrad.addColorStop(0.28, spec.bodyStops[1]);
  bodyGrad.addColorStop(0.68, spec.bodyStops[2]);
  bodyGrad.addColorStop(1, spec.bodyStops[3]);
  ctx.fillStyle = bodyGrad;

  ctx.beginPath();
  ctx.moveTo(-w * 0.48, -h * 0.18);
  ctx.quadraticCurveTo(-w * 0.49, -h * 0.54, -w * 0.41, -h * 0.68);
  ctx.lineTo(-w * 0.29, -h * 0.79);
  ctx.lineTo(w * 0.29, -h * 0.79);
  ctx.lineTo(w * 0.41, -h * 0.68);
  ctx.quadraticCurveTo(w * 0.49, -h * 0.54, w * 0.48, -h * 0.18);
  ctx.closePath();
  ctx.fill();

  // Rear haunches glossy sunset reflection highlights
  ctx.fillStyle = 'rgba(255, 224, 178, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-w * 0.3, -h * 0.67, w * 0.085, h * 0.04, -0.2, 0, Math.PI * 2);
  ctx.ellipse(w * 0.3, -h * 0.67, w * 0.085, h * 0.04, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Roof & cockpit rear glass (uniform height across every car)
  ctx.fillStyle = spec.roofColor;
  ctx.beginPath();
  ctx.moveTo(-w * 0.31, -h * 0.77);
  ctx.quadraticCurveTo(-w * 0.25, -h * 1.12, 0, -h * 1.14);
  ctx.quadraticCurveTo(w * 0.25, -h * 1.12, w * 0.31, -h * 0.77);
  ctx.closePath();
  ctx.fill();

  const glassGrad = ctx.createLinearGradient(0, -h * 1.08, 0, -h * 0.72);
  glassGrad.addColorStop(0, '#0f172a');
  glassGrad.addColorStop(0.5, '#1e293b');
  glassGrad.addColorStop(1, '#3b2c4e');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.25, -h * 0.77);
  ctx.quadraticCurveTo(-w * 0.18, -h * 1.07, 0, -h * 1.08);
  ctx.quadraticCurveTo(w * 0.18, -h * 1.07, w * 0.25, -h * 0.77);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = spec.glassHighlight;
  ctx.beginPath();
  ctx.ellipse(-w * 0.05, -h * 0.94, w * 0.14, h * 0.045, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Unified GT rear spoiler wing + twin pylons (same profile across all cars for exact visual uniformity)
  if (spec.hasSpoiler) {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-w * 0.25, -h * 0.89, w * 0.032, h * 0.2);
    ctx.fillRect(w * 0.218, -h * 0.89, w * 0.032, h * 0.2);

    ctx.beginPath();
    ctx.moveTo(-w * 0.45, -h * 0.87);
    ctx.lineTo(-w * 0.47, -h * 0.97);
    ctx.lineTo(-w * 0.42, -h * 0.98);
    ctx.lineTo(-w * 0.4, -h * 0.87);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w * 0.45, -h * 0.87);
    ctx.lineTo(w * 0.47, -h * 0.97);
    ctx.lineTo(w * 0.42, -h * 0.98);
    ctx.lineTo(w * 0.4, -h * 0.87);
    ctx.closePath();
    ctx.fill();

    const wingGrad = ctx.createLinearGradient(0, -h * 0.95, 0, -h * 0.86);
    wingGrad.addColorStop(0, '#334155');
    wingGrad.addColorStop(1, '#020617');
    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.44, -h * 0.94);
    ctx.quadraticCurveTo(0, -h * 0.91, w * 0.44, -h * 0.94);
    ctx.lineTo(w * 0.43, -h * 0.87);
    ctx.quadraticCurveTo(0, -h * 0.84, -w * 0.43, -h * 0.87);
    ctx.closePath();
    ctx.fill();
  }

  // Side rear intake vents
  ctx.fillStyle = '#090d16';
  ctx.fillRect(-w * 0.45, -h * 0.46, w * 0.04, h * 0.2);
  ctx.fillRect(w * 0.41, -h * 0.46, w * 0.04, h * 0.2);

  // Unified angular red LED taillights (zero shadowBlur overhead)
  ctx.save();
  ctx.fillStyle = spec.braking ? 'rgba(255, 30, 56, 0.36)' : 'rgba(225, 29, 72, 0.24)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * w * 0.435, -h * 0.635);
    ctx.lineTo(side * w * 0.14, -h * 0.578);
    ctx.lineTo(side * w * 0.165, -h * 0.47);
    ctx.lineTo(side * w * 0.408, -h * 0.502);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = spec.braking ? '#ff2a40' : '#f43f5e';
  ctx.beginPath();
  ctx.moveTo(-w * 0.41, -h * 0.61);
  ctx.lineTo(-w * 0.16, -h * 0.56);
  ctx.lineTo(-w * 0.18, -h * 0.49);
  ctx.lineTo(-w * 0.39, -h * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w * 0.41, -h * 0.61);
  ctx.lineTo(w * 0.16, -h * 0.56);
  ctx.lineTo(w * 0.18, -h * 0.49);
  ctx.lineTo(w * 0.39, -h * 0.52);
  ctx.closePath();
  ctx.fill();

  if (spec.braking) {
    ctx.fillStyle = '#fecdd3';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * w * 0.37, -h * 0.58);
      ctx.lineTo(side * w * 0.2, -h * 0.55);
      ctx.lineTo(side * w * 0.21, -h * 0.525);
      ctx.lineTo(side * w * 0.36, -h * 0.545);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // Metallic center emblem
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(0, -h * 0.53, Math.max(1.5, 2.2 * scale), 0, Math.PI * 2);
  ctx.fill();

  // Black rear diffuser + vertical fins
  ctx.fillStyle = '#050814';
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, -h * 0.15);
  ctx.lineTo(-w * 0.34, -h * 0.34);
  ctx.lineTo(w * 0.34, -h * 0.34);
  ctx.lineTo(w * 0.4, -h * 0.15);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  for (const fx of [-0.14, -0.05, 0.05, 0.14]) {
    ctx.beginPath();
    ctx.moveTo(w * fx, -h * 0.25);
    ctx.lineTo(w * fx, -h * 0.13);
    ctx.stroke();
  }

  // Exact same centered Euro-style license plate box for all cars (crisp padding for "JoyEarn")
  const pw = w * 0.34;
  const ph = h * 0.155;
  const blueW = pw * 0.105;
  ctx.fillStyle = '#f8fafc';
  drawRoundedRect(ctx, -pw * 0.5, -h * 0.425, pw, ph, Math.max(1.2, 2.2 * scale));
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  drawRoundedRect(ctx, -pw * 0.5, -h * 0.425, blueW, ph, Math.max(1, 1.6 * scale));
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 ${Math.max(5.5, Math.round(7.4 * scale))}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spec.plateLabel, blueW * 0.55, -h * 0.425 + ph * 0.53, pw - blueW - 3 * scale);

  // Twin circular exhaust ports
  for (const ex of [-w * 0.265, w * 0.265]) {
    const ey = -h * 0.215;
    ctx.fillStyle = spec.isNitroActive ? '#38bdf8' : '#0f172a';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    ctx.beginPath();
    ctx.arc(ex, ey, Math.max(2.5, 4.8 * scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (spec.isNitroActive) {
      const flicker = 0.85 + Math.sin(spec.elapsedSec * 48 + ex) * 0.22;
      const flameLen = 52 * scale * flicker;
      const flameW = 12 * scale;

      const outer = ctx.createLinearGradient(ex, ey, ex, ey + flameLen);
      outer.addColorStop(0, '#e0f2fe');
      outer.addColorStop(0.28, '#38bdf8');
      outer.addColorStop(0.68, '#2563eb');
      outer.addColorStop(1, 'rgba(37, 99, 235, 0)');

      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.moveTo(ex - flameW * 0.55, ey);
      ctx.quadraticCurveTo(ex - flameW * 0.9, ey + flameLen * 0.45, ex, ey + flameLen);
      ctx.quadraticCurveTo(ex + flameW * 0.9, ey + flameLen * 0.45, ex + flameW * 0.55, ey);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(ex - flameW * 0.26, ey);
      ctx.lineTo(ex, ey + flameLen * 0.48);
      ctx.lineTo(ex + flameW * 0.26, ey);
      ctx.closePath();
      ctx.fill();
    } else if (spec.isAccelerating && spec.speedKmh > 60) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.beginPath();
      ctx.arc(ex, ey + 2 * scale, Math.max(2, 3.2 * scale), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawRivalCar(
  ctx: CanvasRenderingContext2D,
  rival: RivalCar,
  sx: number,
  sy: number,
  metrics: UniformVehicleMetrics,
  curveAngle: number,
  elapsedSec: number
) {
  // Derive consistent glossy 4-stop shading from rival primary paint while preserving exact unified chassis
  drawUniformVehicle(ctx, sx, sy, metrics, {
    plateLabel: rival.plateLabel,
    bodyStops: [rival.accentColor, rival.color, rival.color, '#111827'],
    roofColor: rival.color,
    glassHighlight: 'rgba(251, 191, 36, 0.26)',
    tiltAngle: curveAngle * 0.08,
    steerInput: 0,
    wheelPhase: rival.wheelPhase,
    speedKmh: rival.speedKmh,
    elapsedSec,
    braking: false,
    isNitroActive: false,
    isAccelerating: rival.speedKmh > 90,
    isPlayer: false,
    hasSpoiler: true,
  });
}

function drawPlayerJoyEarnCar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  metrics: UniformVehicleMetrics,
  state: CarRaceState,
  input: RaceControlInput
) {
  const pl = state.player;
  drawUniformVehicle(ctx, cx, cy, metrics, {
    plateLabel: 'JoyEarn',
    bodyStops: ['#ff4d57', '#e11d28', '#b91c1c', '#5b0c12'],
    roofColor: '#dc2626',
    glassHighlight: 'rgba(251, 146, 60, 0.26)',
    tiltAngle: pl.bodyRoll + pl.driftAngle * 0.38,
    steerInput: pl.steerInput,
    wheelPhase: pl.wheelPhase,
    speedKmh: pl.speedKmh,
    elapsedSec: state.elapsedSec,
    braking: input.brake,
    isNitroActive: pl.isNitroActive,
    isAccelerating: input.accelerate,
    isPlayer: true,
    hasSpoiler: true,
  });
}

function buildCoastalBackdropCache(
  width: number,
  height: number,
  horizonY: number
): CoastalBackdropCache | null {
  const padX = 120;
  const skyGroundCanvas = createOffscreenCanvas(width + 32, height + 32);
  const skylineCanvas = createOffscreenCanvas(width + padX * 2, horizonY + 40);
  const cloudCanvas = createOffscreenCanvas(250, 76);
  const sunRadius = Math.max(80, Math.round(width * 0.34));
  const sunGlowCanvas = createOffscreenCanvas(sunRadius * 2, sunRadius * 2);

  if (!skyGroundCanvas || !skylineCanvas || !cloudCanvas || !sunGlowCanvas) {
    return null;
  }

  // 1. Static Sunset Sky + Horizon Ground Gradient
  const sgCtx = skyGroundCanvas.getContext('2d');
  if (sgCtx) {
    const skyGrad = sgCtx.createLinearGradient(0, 0, 0, horizonY + 12);
    skyGrad.addColorStop(0, '#3e3176');
    skyGrad.addColorStop(0.28, '#7a4a8d');
    skyGrad.addColorStop(0.58, '#cb6372');
    skyGrad.addColorStop(0.84, '#f59852');
    skyGrad.addColorStop(1, '#ffe085');
    sgCtx.fillStyle = skyGrad;
    sgCtx.fillRect(0, 0, skyGroundCanvas.width, horizonY + 28);

    const groundGrad = sgCtx.createLinearGradient(0, horizonY + 16, 0, height + 32);
    groundGrad.addColorStop(0, '#2a223a');
    groundGrad.addColorStop(0.45, '#1e2536');
    groundGrad.addColorStop(1, '#0f172a');
    sgCtx.fillStyle = groundGrad;
    sgCtx.fillRect(0, horizonY + 16, skyGroundCanvas.width, skyGroundCanvas.height - (horizonY + 16));
  }

  // 2. Reusable Soft Cloud Sprite
  const cCtx = cloudCanvas.getContext('2d');
  if (cCtx) {
    cCtx.save();
    cCtx.translate(125, 38);
    cCtx.scale(1.27, 0.32);
    const cGrad = cCtx.createRadialGradient(0, 0, 4, 0, 0, 92);
    cGrad.addColorStop(0, 'rgba(255, 200, 155, 0.42)');
    cGrad.addColorStop(0.6, 'rgba(205, 110, 150, 0.2)');
    cGrad.addColorStop(1, 'rgba(120, 60, 120, 0)');
    cCtx.fillStyle = cGrad;
    cCtx.beginPath();
    cCtx.arc(0, 0, 92, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  }

  // 3. Reusable Sunset Solar Glow Sprite
  const sunCtx = sunGlowCanvas.getContext('2d');
  if (sunCtx) {
    const sunGlow = sunCtx.createRadialGradient(
      sunRadius,
      sunRadius,
      8,
      sunRadius,
      sunRadius,
      sunRadius
    );
    sunGlow.addColorStop(0, 'rgba(255, 244, 180, 0.92)');
    sunGlow.addColorStop(0.35, 'rgba(251, 165, 82, 0.42)');
    sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    sunCtx.fillStyle = sunGlow;
    sunCtx.fillRect(0, 0, sunRadius * 2, sunRadius * 2);
  }

  // 4. Static City Skyline + Lit Sunset Windows + Palm Trees
  const slCtx = skylineCanvas.getContext('2d');
  if (slCtx) {
    const skylineBaseX = padX + width * 0.42;
    const towers = [
      { x: -0.06, w: 0.04, h: 0.11, color: '#3b4f85' },
      { x: 0.0, w: 0.048, h: 0.16, color: '#2b4782' },
      { x: 0.055, w: 0.036, h: 0.13, color: '#45598c' },
      { x: 0.1, w: 0.052, h: 0.22, color: '#254380', spire: true },
      { x: 0.16, w: 0.046, h: 0.18, color: '#3b4a7d', warm: true },
      { x: 0.21, w: 0.038, h: 0.145, color: '#475580' },
      { x: 0.255, w: 0.044, h: 0.125, color: '#56507d', warm: true },
    ];
    for (const t of towers) {
      const tx = skylineBaseX + t.x * width;
      const tw = t.w * width;
      const th = t.h * height;
      const ty = horizonY - th;

      const tg = slCtx.createLinearGradient(tx, ty, tx + tw, horizonY);
      tg.addColorStop(0, t.color);
      tg.addColorStop(0.55, t.warm ? '#c26b4a' : '#3b5998');
      tg.addColorStop(1, '#f59e0b');
      slCtx.fillStyle = tg;
      slCtx.fillRect(tx, ty, tw, th + 4);

      if (t.spire) {
        slCtx.fillStyle = '#93c5fd';
        slCtx.fillRect(tx + tw * 0.46, ty - height * 0.04, 2, height * 0.04);
      }

      slCtx.fillStyle = 'rgba(254, 240, 138, 0.52)';
      for (let wy = ty + 6; wy < horizonY - 8; wy += 7) {
        for (let wx = tx + 4; wx < tx + tw - 5; wx += 6) {
          if (Math.floor(wx + wy) % 3 !== 0) {
            slCtx.fillRect(wx, wy, 2.5, 3.2);
          }
        }
      }
    }

    const tallPalmH = Math.min(height * 0.29, width * 0.52);
    drawPalmTree(slCtx, padX + width * 0.72, horizonY + 8, tallPalmH, 0.18, 0.9);
    drawPalmTree(slCtx, padX + width * 0.77, horizonY + 4, height * 0.14, -0.1, 0.8);
    drawPalmTree(slCtx, padX + width * 0.29, horizonY + 6, height * 0.12, -0.14, 0.8);
  }

  return {
    width,
    height,
    horizonY,
    skyGroundCanvas,
    skylineCanvas,
    skylinePadX: padX,
    cloudCanvas,
    sunGlowCanvas,
  };
}

export function renderCoastalRaceFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: CarRaceState,
  input: RaceControlInput
): void {
  const pl = state.player;
  const horizonY = Math.round(height * 0.415);
  const trackSample = sampleTrackAt(state.segments, pl.distance);

  if (
    !cachedBackdrop ||
    cachedBackdrop.width !== width ||
    cachedBackdrop.height !== height ||
    cachedBackdrop.horizonY !== horizonY
  ) {
    cachedBackdrop = buildCoastalBackdropCache(width, height, horizonY);
  }

  // Camera shake on collision/curb impact
  const shakeX = pl.bumpShake > 0 ? Math.sin(state.elapsedSec * 70) * pl.bumpShake * 7 : 0;
  const shakeY = pl.bumpShake > 0 ? Math.cos(state.elapsedSec * 82) * pl.bumpShake * 5 : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // =========================================================================
  // 1. VIBRANT SUNSET COASTAL SKY & HORIZON GROUND (Cached offscreen!)
  // =========================================================================
  if (cachedBackdrop) {
    ctx.drawImage(cachedBackdrop.skyGroundCanvas, -16, -16);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    skyGrad.addColorStop(0, '#3e3176');
    skyGrad.addColorStop(0.28, '#7a4a8d');
    skyGrad.addColorStop(0.58, '#cb6372');
    skyGrad.addColorStop(0.84, '#f59852');
    skyGrad.addColorStop(1, '#ffe085');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-16, -16, width + 32, horizonY + 32);

    const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    groundGrad.addColorStop(0, '#2a223a');
    groundGrad.addColorStop(0.45, '#1e2536');
    groundGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(-16, horizonY, width + 32, height - horizonY + 16);
  }

  // Parallax clouds shifting subtly with steering and road curve
  const skyParallax = -pl.x * 36 - trackSample.curve * 48;
  for (let i = 0; i < 6; i++) {
    const cx =
      ((width * (0.12 + i * 0.18) + skyParallax * 0.35 + state.elapsedSec * (i % 2 === 0 ? 4 : -2.5)) %
        (width + 180)) -
      90;
    const cy = height * (0.07 + (i % 3) * 0.065);
    if (cachedBackdrop) {
      ctx.drawImage(cachedBackdrop.cloudCanvas, cx - 125, cy - 38);
    } else {
      ctx.fillStyle = 'rgba(255, 195, 155, 0.24)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 115, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Golden sunset glow behind center skyline
  const sunX = width * 0.6 + skyParallax * 0.4;
  const sunY = horizonY - height * 0.02;
  if (cachedBackdrop) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, horizonY + 12);
    ctx.clip();
    const half = cachedBackdrop.sunGlowCanvas.width * 0.5;
    ctx.drawImage(cachedBackdrop.sunGlowCanvas, sunX - half, sunY - half);
    ctx.restore();
  }

  // Hot Air Balloon + Helicopter
  const narrowPortrait = width < 520;
  drawHotAirBalloon(
    ctx,
    width * (narrowPortrait ? 0.58 : 0.4) + skyParallax * 0.25,
    height * (narrowPortrait ? 0.115 : 0.095),
    Math.min(width, height) / 720 + 0.15,
    state.elapsedSec
  );
  drawHelicopter(
    ctx,
    width * (narrowPortrait ? 0.48 : 0.19) + skyParallax * 0.3,
    height * (narrowPortrait ? 0.175 : 0.085),
    Math.min(width, height) / 760 + 0.16,
    state.elapsedSec
  );

  // =========================================================================
  // 2. COASTAL BAY OCEAN + WHITE SAILBOAT (RIGHT) + SKYLINE + FERRIS WHEEL
  // =========================================================================
  const oceanGrad = ctx.createLinearGradient(0, horizonY - 22, 0, horizonY + 62);
  oceanGrad.addColorStop(0, '#c89b8d');
  oceanGrad.addColorStop(0.5, '#7e637f');
  oceanGrad.addColorStop(1, '#313254');
  ctx.fillStyle = oceanGrad;
  ctx.beginPath();
  ctx.moveTo(width * 0.62, horizonY - 12);
  ctx.lineTo(width + 20, horizonY - 16);
  ctx.lineTo(width + 20, horizonY + 54);
  ctx.lineTo(width * 0.57, horizonY + 34);
  ctx.closePath();
  ctx.fill();

  // Shoreline coastal promenade & distant foliage ridge masking far horizon transition
  ctx.fillStyle = '#182b22';
  ctx.beginPath();
  ctx.moveTo(-20, horizonY - 4);
  ctx.quadraticCurveTo(width * 0.34, horizonY - 10, width * 0.68, horizonY + 2);
  ctx.lineTo(width * 0.72, horizonY + 14);
  ctx.lineTo(-20, horizonY + 16);
  ctx.closePath();
  ctx.fill();

  // Water shimmer glints
  ctx.fillStyle = 'rgba(255, 224, 150, 0.45)';
  for (let s = 0; s < 5; s++) {
    const sx = width * (0.76 + s * 0.04) + Math.sin(state.elapsedSec * 2 + s) * 6;
    const sy = horizonY - 8 + s * 4;
    ctx.fillRect(sx, sy, 18 - s * 2, 1.5);
  }

  // White Sailboat on horizon
  const boatX = width * 0.855 + skyParallax * 0.35;
  const boatY = horizonY - 11 + Math.sin(state.elapsedSec * 1.9) * 1.2;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(boatX, boatY);
  ctx.lineTo(boatX - 2, boatY - 24);
  ctx.lineTo(boatX + 10, boatY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.fillRect(boatX - 6, boatY, 15, 3);

  // Ferris wheel on left promenade
  drawFerrisWheel(
    ctx,
    width * 0.24 + skyParallax * 0.45,
    horizonY - height * 0.125,
    Math.min(width, height) * 0.088,
    state.elapsedSec
  );

  // City Skyline + Horizon Palm Trees (Blitted from offscreen cache!)
  if (cachedBackdrop) {
    ctx.drawImage(
      cachedBackdrop.skylineCanvas,
      skyParallax * 0.48 - cachedBackdrop.skylinePadX,
      0
    );
  } else {
    drawPalmTree(ctx, width * 0.72 + skyParallax * 0.42, horizonY + 8, height * 0.34, 0.18, 0.9);
  }

  // =========================================================================
  // 3. PSEUDO-3D WET COASTAL ROAD & CURVED BARRIERS
  // =========================================================================
  const totalSlices = 60;
  const maxViewDist = 205;
  // Offset the camera behind the player car so the foreground red car sits at its true road distance
  const PLAYER_CAMERA_OFFSET_METERS = 28;
  const baseDist = pl.distance - PLAYER_CAMERA_OFFSET_METERS;
  const isPortrait = width < height;

  interface ProjectedRow {
    y: number;
    cx: number;
    halfW: number;
    segIdx: number;
    dist: number;
    scale: number;
    hasChevron: boolean;
    depthNorm: number;
  }

  const rows: ProjectedRow[] = [];
  let curveOffset = 0;
  let curveSlope = 0;
  let hillOffset = 0;
  let prevZ = 0;

  for (let i = 1; i <= totalSlices; i++) {
    const t = i / totalSlices;
    const depthNorm = t * (0.45 + 0.55 * t);
    const z = depthNorm * maxViewDist;
    const stepZ = z - prevZ;
    prevZ = z;
    const worldDist = baseDist + z;
    const sample = sampleTrackAt(state.segments, worldDist);

    const stepScale = stepZ / 2.5;
    curveSlope += sample.curve * 0.018 * stepScale;
    curveOffset += curveSlope * 0.16 * stepScale;
    hillOffset += sample.hill * 0.024 * stepScale;

    const rawY =
      horizonY +
      (height - horizonY) * Math.pow(1 - depthNorm, 1.88) -
      hillOffset * (1 - depthNorm) * 24;
    const sy = Math.max(horizonY, rawY);
    const roadHalfW = width * getRoadHalfWidthFraction(depthNorm, isPortrait);
    // Keep gentle curve offset centered so the highway & cars stay cleanly inside viewport
    const curveShiftScale = isPortrait ? 0.008 : 0.012;
    const cx = width * 0.5 + curveOffset * width * curveShiftScale * depthNorm - pl.x * roadHalfW * 0.22;

    rows.push({
      y: sy,
      cx,
      halfW: roadHalfW,
      segIdx: Math.floor(worldDist / 6),
      dist: worldDist,
      scale: roadHalfW / (width * 0.44),
      hasChevron: sample.hasChevrons,
      depthNorm,
    });
  }

  // Draw road slices FAR -> NEAR
  for (let i = rows.length - 1; i > 0; i--) {
    const far = rows[i];
    const near = rows[i - 1];
    if (near.y <= far.y) continue;

    const alt = far.segIdx % 2 === 0;

    // Soft coastal shoulders (fade cleanly near horizon so ocean bay stays visible!)
    const rightSpan = far.depthNorm > 0.55 ? far.cx + far.halfW * 2.2 : width + 40;
    const leftSpan = far.depthNorm > 0.65 ? far.cx - far.halfW * 2.5 : -40;

    ctx.fillStyle = alt ? '#233229' : '#1b2821';
    ctx.beginPath();
    ctx.moveTo(far.cx + far.halfW, far.y);
    ctx.lineTo(rightSpan, far.y);
    ctx.lineTo(near.depthNorm > 0.55 ? near.cx + near.halfW * 2.2 : width + 40, near.y);
    ctx.lineTo(near.cx + near.halfW, near.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = alt ? '#2a243a' : '#221d31';
    ctx.beginPath();
    ctx.moveTo(leftSpan, far.y);
    ctx.lineTo(far.cx - far.halfW, far.y);
    ctx.lineTo(near.cx - near.halfW, near.y);
    ctx.lineTo(near.depthNorm > 0.65 ? near.cx - near.halfW * 2.5 : -40, near.y);
    ctx.closePath();
    ctx.fill();

    // Wet glossy dark asphalt road surface
    ctx.fillStyle = alt ? '#23283b' : '#292f44';
    ctx.beginPath();
    ctx.moveTo(far.cx - far.halfW, far.y);
    ctx.lineTo(far.cx + far.halfW, far.y);
    ctx.lineTo(near.cx + near.halfW, near.y);
    ctx.lineTo(near.cx - near.halfW, near.y);
    ctx.closePath();
    ctx.fill();

    // Sunset & City Lights Golden Wet Asphalt Reflection Ribbon
    ctx.fillStyle = alt ? 'rgba(251, 158, 72, 0.20)' : 'rgba(245, 130, 62, 0.15)';
    ctx.beginPath();
    ctx.moveTo(far.cx + far.halfW * 0.05, far.y);
    ctx.lineTo(far.cx + far.halfW * 0.65, far.y);
    ctx.lineTo(near.cx + near.halfW * 0.65, near.y);
    ctx.lineTo(near.cx + near.halfW * 0.05, near.y);
    ctx.closePath();
    ctx.fill();

    // Solid Golden-Yellow Road Edge Lines
    const edgeW_far = far.halfW * 0.032;
    const edgeW_near = near.halfW * 0.032;
    ctx.fillStyle = '#facc15';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(far.cx + side * far.halfW * 0.94 - edgeW_far * 0.5, far.y);
      ctx.lineTo(far.cx + side * far.halfW * 0.94 + edgeW_far * 0.5, far.y);
      ctx.lineTo(near.cx + side * near.halfW * 0.94 + edgeW_near * 0.5, near.y);
      ctx.lineTo(near.cx + side * near.halfW * 0.94 - edgeW_near * 0.5, near.y);
      ctx.closePath();
      ctx.fill();
    }

    // Dashed crisp white lane dividers (3 equal lanes inside [-0.90, +0.90]: centers at -0.60, 0, +0.60)
    if (far.segIdx % 3 === 0) {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.58)';
      for (const laneFrac of [-0.30, 0.30]) {
        const lwF = far.halfW * 0.012;
        const lwN = near.halfW * 0.012;
        ctx.beginPath();
        ctx.moveTo(far.cx + far.halfW * laneFrac - lwF, far.y);
        ctx.lineTo(far.cx + far.halfW * laneFrac + lwF, far.y);
        ctx.lineTo(near.cx + near.halfW * laneFrac + lwN, near.y);
        ctx.lineTo(near.cx + near.halfW * laneFrac - lwN, near.y);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Red & White Striped Jersey Barriers (Left & Right)
    const curbH_far = Math.max(2, far.halfW * 0.09);
    const curbH_near = Math.max(2, near.halfW * 0.09);
    const curbW_far = far.halfW * 0.08;
    const curbW_near = near.halfW * 0.08;
    ctx.fillStyle = far.segIdx % 2 === 0 ? '#dc2626' : '#f1f5f9';
    for (const side of [-1, 1]) {
      const fx = far.cx + side * (far.halfW + curbW_far * 0.45);
      const nx = near.cx + side * (near.halfW + curbW_near * 0.45);
      ctx.beginPath();
      ctx.moveTo(fx - curbW_far * 0.5, far.y - curbH_far);
      ctx.lineTo(fx + curbW_far * 0.5, far.y - curbH_far);
      ctx.lineTo(nx + curbW_near * 0.5, near.y - curbH_near);
      ctx.lineTo(nx - curbW_near * 0.5, near.y - curbH_near);
      ctx.lineTo(nx - curbW_near * 0.5, near.y);
      ctx.lineTo(fx - curbW_far * 0.5, far.y);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing Cyan-Blue Directional Chevrons (>>>) along left barrier (fast layered glow strokes)
    if (far.hasChevron && far.segIdx % 4 === 0 && i > 5 && i < 48) {
      const pulsePhase = Math.floor(state.elapsedSec * 9 - i * 0.35) % 4;
      const glowAlpha = pulsePhase === 0 ? 0.96 : 0.72;
      const chSize = Math.max(5, far.halfW * 0.14);
      const chX = far.cx - far.halfW * 1.05;
      const chY = far.y - chSize * 0.85;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(chX - chSize * 0.28, chY - chSize * 0.36);
      ctx.lineTo(chX + chSize * 0.22, chY);
      ctx.lineTo(chX - chSize * 0.28, chY + chSize * 0.36);

      ctx.strokeStyle = `rgba(14, 165, 233, ${glowAlpha * 0.35})`;
      ctx.lineWidth = Math.max(4, chSize * 0.48);
      ctx.stroke();

      ctx.strokeStyle = `rgba(56, 189, 248, ${glowAlpha})`;
      ctx.lineWidth = Math.max(2, chSize * 0.22);
      ctx.stroke();

      ctx.strokeStyle = `rgba(224, 242, 254, ${glowAlpha * 0.85})`;
      ctx.lineWidth = Math.max(1, chSize * 0.08);
      ctx.stroke();
      ctx.restore();
    }
  }

  // =========================================================================
  // 4. OVERHEAD "JoyEarn Car Racing" GANTRY + RIVAL CARS (FAR -> NEAR)
  // =========================================================================
  const lapLen = state.levelConfig.lapLengthMeters;
  // Gantry sits at 178m on Lap 1 (crisp centered horizon span matching reference!) AND at every lap finish line
  const gantryPositions = [
    178,
    lapLen,
    lapLen * 2,
    lapLen * 3,
  ];

  // Collect drawables sorted back-to-front by CONTINUOUS distance (includes player for exact depth order!)
  type DrawItem =
    | { kind: 'gantry'; relDist: number; row: ProjectedRow }
    | { kind: 'rival'; relDist: number; row: ProjectedRow; rival: RivalCar }
    | { kind: 'player'; relDist: number; row: ProjectedRow };

  const drawables: DrawItem[] = [];

  const projectRelToRow = (rel: number): ProjectedRow => {
    const targetDist = baseDist + rel;
    if (rel <= rows[0].dist - baseDist) {
      return rows[0];
    }
    const last = rows[rows.length - 1];
    if (rel >= last.dist - baseDist) {
      return last;
    }
    for (let i = 0; i < rows.length - 1; i++) {
      const a = rows[i];
      const b = rows[i + 1];
      if (targetDist >= a.dist && targetDist <= b.dist) {
        const span = Math.max(0.0001, b.dist - a.dist);
        const t = (targetDist - a.dist) / span;
        return {
          y: a.y + (b.y - a.y) * t,
          cx: a.cx + (b.cx - a.cx) * t,
          halfW: a.halfW + (b.halfW - a.halfW) * t,
          segIdx: t < 0.5 ? a.segIdx : b.segIdx,
          dist: targetDist,
          scale: a.scale + (b.scale - a.scale) * t,
          hasChevron: a.hasChevron || b.hasChevron,
          depthNorm: a.depthNorm + (b.depthNorm - a.depthNorm) * t,
        };
      }
    }
    return last;
  };

  // Single uniform vehicle metrics applied identically to player AND all 5 opponents (no distance shrinking)
  const vehicleMetrics = computeUniformVehicleMetrics(width, height);
  const vehicleHalfW = vehicleMetrics.width * 0.5;
  const playerRow = projectRelToRow(PLAYER_CAMERA_OFFSET_METERS);
  const playerCarY = Math.max(height * 0.78, Math.min(height * 0.875, playerRow.y));

  const mapNormXToRoad = (row: ProjectedRow, normX: number): number => {
    const maxOffset = Math.max(0, row.halfW * 0.90 - vehicleHalfW * 1.03);
    const rawX = row.cx + normX * row.halfW * (ROAD_USABLE_HALF_WIDTH_RATIO * 1.12);
    const clampedToRoad = Math.max(row.cx - maxOffset, Math.min(row.cx + maxOffset, rawX));
    return Math.max(vehicleHalfW * 1.05, Math.min(width - vehicleHalfW * 1.05, clampedToRoad));
  };

  // Speed motion streaks drawn BEHIND traffic so lines never slash across cars
  if (pl.speedKmh > 135 || pl.isNitroActive) {
    const streakAlpha = pl.isNitroActive ? 0.28 : Math.min(0.18, (pl.speedKmh - 135) / 620);
    ctx.save();
    ctx.strokeStyle = pl.isNitroActive
      ? `rgba(125, 211, 252, ${streakAlpha})`
      : `rgba(255, 235, 200, ${streakAlpha})`;
    ctx.lineWidth = 1.4;
    for (let s = 0; s < 12; s++) {
      const seed = (s * 97 + Math.floor(state.elapsedSec * 28)) % 100;
      const side = s % 2 === 0 ? -1 : 1;
      const edgeFrac = 0.04 + (seed % 18) * 0.01;
      const y1 = horizonY + 18 + (s % 6) * ((height - horizonY) * 0.12);
      const len = pl.isNitroActive ? 68 : 42;
      const x1 = side < 0 ? width * edgeFrac : width * (1 - edgeFrac);
      const x2 = x1 + side * len * 0.52;
      const y2 = y1 + len * 0.72;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Particles projected from the player's actual road lane & wheel height
  for (const p of state.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    const px = mapNormXToRoad(playerRow, p.x);
    const py = playerCarY - p.y * 55;
    ctx.save();
    if (p.kind === 'smoke') {
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha * 0.42})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (1.4 - alpha * 0.4), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'nitro_spark') {
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(px, py + 12, p.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha * 0.9})`;
      ctx.fillRect(px, py, p.size, p.size * 0.5);
    }
    ctx.restore();
  }

  for (const gDist of gantryPositions) {
    const rel = gDist - baseDist;
    if (rel > 20 && rel < maxViewDist - 10) {
      drawables.push({ kind: 'gantry', relDist: rel, row: projectRelToRow(rel) });
    }
  }

  for (const rival of state.rivals) {
    const rel = rival.distance - baseDist;
    if (rel > 2.0 && rel < maxViewDist - 6) {
      drawables.push({ kind: 'rival', relDist: rel, row: projectRelToRow(rel), rival });
    }
  }

  drawables.push({ kind: 'player', relDist: PLAYER_CAMERA_OFFSET_METERS, row: playerRow });
  drawables.sort((a, b) => b.relDist - a.relDist);

  for (const item of drawables) {
    const { row } = item;
    if (item.kind === 'gantry') {
      const alpha = item.relDist >= 38 ? 1 : Math.max(0, (item.relDist - 20) / 18);
      if (alpha <= 0.02) continue;

      const spanW = Math.min(width * 0.94, row.halfW * 2.06);
      // Raise banner cleanly above distant uniform car roofs so text is never blocked
      const postH = Math.min(
        height * 0.30,
        Math.max(vehicleMetrics.height * 2.05, spanW * 0.28, 72)
      );
      const gx = Math.max(spanW * 0.5 + 4, Math.min(width - spanW * 0.5 - 4, row.cx));
      const gy = row.y;

      ctx.save();
      ctx.globalAlpha = alpha;
      // Steel truss left & right legs
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = Math.max(2, row.scale * 5.2);
      ctx.beginPath();
      ctx.moveTo(gx - spanW * 0.49, gy);
      ctx.lineTo(gx - spanW * 0.49, gy - postH);
      ctx.moveTo(gx + spanW * 0.49, gy);
      ctx.lineTo(gx + spanW * 0.49, gy - postH);
      ctx.stroke();

      // Overhead dark navy banner
      const banW = spanW * 0.95;
      const banH = Math.max(30, Math.min(48, postH * 0.34));
      const banX = gx - banW * 0.5;
      const banY = gy - postH - banH * 0.15;

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(banX, banY, banW, banH);
      ctx.strokeRect(banX, banY, banW, banH);

      // Left & Right Checkered Racing Flags
      const flagW = Math.min(banW * 0.14, banH * 1.15);
      const cols = 4;
      const rowsChk = 3;
      const cw = flagW / cols;
      const ch = (banH - 4) / rowsChk;
      for (const fxStart of [banX + 2, banX + banW - flagW - 2]) {
        for (let r = 0; r < rowsChk; r++) {
          for (let c = 0; c < cols; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#090d16';
            ctx.fillRect(fxStart + c * cw, banY + 2 + r * ch, cw, ch);
          }
        }
      }

      // Golden "JoyEarn Car Racing" Text with crisp breathing room between flags
      const textMaxW = Math.max(40, banW - flagW * 2 - 16);
      if (textMaxW > 48) {
        const titlePx = Math.max(9, Math.min(18, Math.round(banH * 0.40)));
        const subPx = Math.max(7, Math.min(12, Math.round(banH * 0.27)));
        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 italic ${titlePx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillText('JoyEarn', gx, banY + banH * 0.34, textMaxW);
        ctx.fillStyle = '#fde047';
        ctx.font = `800 italic ${subPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillText('Car Racing', gx, banY + banH * 0.72, textMaxW);
      }

      ctx.restore();
    } else if (item.kind === 'rival') {
      const rival = item.rival;
      const rx = mapNormXToRoad(row, rival.x);
      const rSample = sampleTrackAt(state.segments, rival.distance);
      // Use identical constant vehicle metrics — never shrink opponents based on distance
      drawRivalCar(ctx, rival, rx, row.y, vehicleMetrics, rSample.curve, state.elapsedSec);
    } else {
      const carCenterX = mapNormXToRoad(playerRow, pl.x);
      drawPlayerJoyEarnCar(ctx, carCenterX, playerCarY, vehicleMetrics, state, input);
    }
  }

  // Keep reference to shared collision-width constant synchronized with road lanes
  void RIVAL_RENDER_WIDTH_NORM;

  ctx.restore();
}

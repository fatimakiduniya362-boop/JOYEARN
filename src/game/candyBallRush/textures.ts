import * as THREE from 'three';
import type { GateKind } from './types';

function configureColorTexture(tex: THREE.CanvasTexture, maxAniso: number): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glossy lavender-purple elevated runway surface with subtle glossy tile lines
 * matching the reference image exactly.
 */
export function createPurpleTrackTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Smooth lavender-to-periwinkle horizontal gradient (brighter glossy center)
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#a389f5');
  grad.addColorStop(0.14, '#c4b5ff');
  grad.addColorStop(0.5, '#e6e0ff');
  grad.addColorStop(0.86, '#c4b5ff');
  grad.addColorStop(1, '#a389f5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle glossy diagonal sheen
  const sheen = ctx.createLinearGradient(0, 0, 512, 512);
  sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 512);

  // Crisp subtle panel seam lines (matching reference tile runway)
  ctx.strokeStyle = 'rgba(130, 96, 224, 0.28)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.moveTo(0, 510);
  ctx.lineTo(512, 510);
  ctx.stroke();

  // Subtle side lane guide lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(118, 0);
  ctx.lineTo(118, 512);
  ctx.moveTo(394, 0);
  ctx.lineTo(394, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 20);
  return configureColorTexture(tex, maxAniso);
}

/**
 * Crisp high-contrast gate plaque texture (+1 blue, +10 green, +50 yellow/gold).
 */
export function createGatePlaqueTexture(kind: GateKind, value: number, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const palette =
    kind === 'blue_1'
      ? { top: '#35b4ff', mid: '#1288f8', bot: '#0462d4', edge: '#0042a3', glow: 'rgba(180,235,255,0.55)' }
      : kind === 'green_10'
        ? { top: '#68ff4f', mid: '#26cc1f', bot: '#129b12', edge: '#0a6d0d', glow: 'rgba(205,255,180,0.55)' }
        : { top: '#fff064', mid: '#ffc410', bot: '#ef8f00', edge: '#b55c00', glow: 'rgba(255,248,180,0.65)' };

  // Rounded glossy banner background
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, palette.top);
  bg.addColorStop(0.55, palette.mid);
  bg.addColorStop(1, palette.bot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Glossy top highlight bar
  const gloss = ctx.createLinearGradient(0, 14, 0, 118);
  gloss.addColorStop(0, 'rgba(255,255,255,0.52)');
  gloss.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gloss;
  ctx.fillRect(20, 16, 472, 102);

  // Subtle recessed inner bevel border
  ctx.strokeStyle = palette.glow;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);

  // Bottom shadow edge
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 232, 512, 24);

  // Bold white label with crisp dark outline (+1 / +10 / +50)
  const label = `+${value}`;
  ctx.font = '900 138px "Arial Black", "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 26;
  ctx.strokeText(label, 256, 134);

  ctx.fillStyle = '#0e1633';
  ctx.globalAlpha = 0.25;
  ctx.fillText(label, 256, 142);
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, 256, 130);

  const tex = new THREE.CanvasTexture(canvas);
  return configureColorTexture(tex, maxAniso);
}

/**
 * Sunny sky gradient backdrop with soft fluffy cartoon clouds matching the reference image.
 */
export function createSkyBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0f9bff');
  grad.addColorStop(0.32, '#4cc4ff');
  grad.addColorStop(0.66, '#a9e6ff');
  grad.addColorStop(1, '#dcf5ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft stylized distant cloud puffs
  const drawCloud = (cx: number, cy: number, s: number, alpha: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    const puffs: Array<[number, number, number]> = [
      [-40, 8, 22],
      [-18, -6, 30],
      [14, -10, 32],
      [42, 4, 24],
      [0, 12, 28],
    ];
    for (const [px, py, r] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawCloud(80, 175, 1.15, 0.72);
  drawCloud(430, 195, 1.25, 0.68);
  drawCloud(256, 260, 1.6, 0.55);
  drawCloud(110, 320, 1.35, 0.8);
  drawCloud(405, 340, 1.4, 0.82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Radiant golden sunbeam rays behind the finish-line treasure chest.
 */
export function createSunburstTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  // Inner golden bloom
  const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 248);
  halo.addColorStop(0, 'rgba(255, 250, 190, 0.95)');
  halo.addColorStop(0.28, 'rgba(255, 215, 64, 0.72)');
  halo.addColorStop(0.65, 'rgba(255, 198, 40, 0.18)');
  halo.addColorStop(1, 'rgba(255, 198, 40, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 512, 512);

  // Crisp alternating rays
  const rayCount = 16;
  for (let i = 0; i < rayCount; i++) {
    const a0 = (i / rayCount) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / (rayCount * 2.4);
    const rg = ctx.createRadialGradient(cx, cy, 18, cx, cy, 250);
    rg.addColorStop(0, 'rgba(255,255,220,0.85)');
    rg.addColorStop(0.55, 'rgba(255,224,80,0.35)');
    rg.addColorStop(1, 'rgba(255,224,80,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 250, a0, a1);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft contact shadow disc placed under the player and chest.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(60, 28, 130, 0.48)');
  grad.addColorStop(0.55, 'rgba(60, 28, 130, 0.22)');
  grad.addColorStop(1, 'rgba(60, 28, 130, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tiny white crown emblem texture placed on the pink cap front / chest badge.
 */
export function createCrownEmblemTexture(color = '#ffffff'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(16, 94);
  ctx.lineTo(24, 34);
  ctx.lineTo(50, 62);
  ctx.lineTo(64, 24);
  ctx.lineTo(78, 62);
  ctx.lineTo(104, 34);
  ctx.lineTo(112, 94);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(16, 96, 96, 12);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

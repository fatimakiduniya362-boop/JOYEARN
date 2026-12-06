import * as THREE from 'three';
import { RaceEnvironmentId } from './types';

export interface RacingTexturePack {
  roadMap: THREE.CanvasTexture;
  finishMap: THREE.CanvasTexture;
  curbMap: THREE.CanvasTexture;
  buildingMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createRacingTextures(
  maxAnisotropy: number,
  env: RaceEnvironmentId
): RacingTexturePack {
  const anisotropy = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. 4-Lane Asphalt + Dashed Stripes + Shoulders
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 512;
  roadCanvas.height = 512;
  const rctx = roadCanvas.getContext('2d')!;

  const roadBase =
    env === 'city'
      ? '#161b2e'
      : env === 'tunnel_bridge'
      ? '#1c2436'
      : env === 'mountain'
      ? '#252c38'
      : '#1f2634';
  rctx.fillStyle = roadBase;
  rctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    rctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    rctx.fillRect(x, y, 2, 3);
  }

  // Edge solid shoulder lines (gold/amber in city/highway, crisp white on mountain)
  rctx.fillStyle = env === 'city' ? '#38bdf8' : '#facc15';
  rctx.fillRect(14, 0, 10, 512);
  rctx.fillRect(488, 0, 10, 512);

  // 3 interior dashed lane dividers -> 4 equal lanes
  rctx.fillStyle = '#e2e8f0';
  const dividers = [128, 256, 384];
  for (const dx of dividers) {
    for (let y = 16; y < 512; y += 96) {
      rctx.fillRect(dx - 4, y, 8, 52);
    }
  }

  const roadMap = new THREE.CanvasTexture(roadCanvas);
  roadMap.wrapS = THREE.ClampToEdgeWrapping;
  roadMap.wrapT = THREE.RepeatWrapping;
  roadMap.repeat.set(1, 2);
  roadMap.colorSpace = THREE.SRGBColorSpace;
  roadMap.anisotropy = anisotropy;

  // 2. Checkered Finish Banner / Strip
  const finishCanvas = document.createElement('canvas');
  finishCanvas.width = 256;
  finishCanvas.height = 64;
  const fctx = finishCanvas.getContext('2d')!;
  const cell = 16;
  for (let y = 0; y < 64; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      fctx.fillStyle = ((x / cell + y / cell) & 1) === 0 ? '#ffffff' : '#0f172a';
      fctx.fillRect(x, y, cell, cell);
    }
  }
  const finishMap = new THREE.CanvasTexture(finishCanvas);
  finishMap.wrapS = THREE.RepeatWrapping;
  finishMap.wrapT = THREE.ClampToEdgeWrapping;
  finishMap.repeat.set(4, 1);
  finishMap.colorSpace = THREE.SRGBColorSpace;
  finishMap.anisotropy = anisotropy;

  // 3. Curb Chevron Texture
  const curbCanvas = document.createElement('canvas');
  curbCanvas.width = 64;
  curbCanvas.height = 256;
  const cctx = curbCanvas.getContext('2d')!;
  for (let y = 0; y < 256; y += 32) {
    cctx.fillStyle = (y / 32) % 2 === 0 ? '#ef4444' : '#f8fafc';
    cctx.fillRect(0, y, 64, 32);
  }
  const curbMap = new THREE.CanvasTexture(curbCanvas);
  curbMap.wrapS = THREE.ClampToEdgeWrapping;
  curbMap.wrapT = THREE.RepeatWrapping;
  curbMap.repeat.set(1, 2);
  curbMap.colorSpace = THREE.SRGBColorSpace;

  // 4. City Building Facade Windows
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 128;
  bCanvas.height = 256;
  const bctx = bCanvas.getContext('2d')!;
  bctx.fillStyle = '#0f172a';
  bctx.fillRect(0, 0, 128, 256);
  for (let row = 10; row < 246; row += 18) {
    for (let col = 10; col < 118; col += 18) {
      const lit = ((row * 7 + col * 13) % 11) > 3;
      bctx.fillStyle = lit ? ((row + col) % 3 === 0 ? '#38bdf8' : '#fde047') : '#1e293b';
      bctx.fillRect(col, row, 10, 10);
    }
  }
  const buildingMap = new THREE.CanvasTexture(bCanvas);
  buildingMap.colorSpace = THREE.SRGBColorSpace;

  return {
    roadMap,
    finishMap,
    curbMap,
    buildingMap,
    dispose() {
      roadMap.dispose();
      finishMap.dispose();
      curbMap.dispose();
      buildingMap.dispose();
    },
  };
}

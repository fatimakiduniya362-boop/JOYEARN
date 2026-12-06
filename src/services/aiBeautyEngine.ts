import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

export type BeautyPresetId =
  | 'off'
  | 'natural_skin'
  | 'soft_beauty'
  | 'smooth_skin'
  | 'hd_glow'
  | 'bright_face'
  | 'natural_radiance'
  | 'portrait_beauty'
  | 'professional_look';

export type MakeupPresetId =
  | 'none'
  | 'natural'
  | 'pink'
  | 'korean'
  | 'glamour'
  | 'bridal'
  | 'party'
  | 'soft'
  | 'professional';

export type HijabStyleId =
  | 'none'
  | 'black'
  | 'white'
  | 'pink'
  | 'colorful'
  | 'modern'
  | 'traditional'
  | 'elegant';

export type CreativeFilterId =
  | 'normal'
  | 'vintage'
  | 'cinematic'
  | 'warm_tone'
  | 'cool_tone'
  | 'golden_hour'
  | 'studio_light'
  | 'soft_focus'
  | 'dreamy'
  | 'natural_light'
  | 'hd_portrait';

export interface BeautyPresetConfig {
  id: BeautyPresetId;
  label: string;
  smoothing: number; // 0..1
  brightening: number; // 0..1
  glow: number; // 0..1
  contrast: number; // 0.9..1.2
  warmth: number; // -0.2..0.25
  eyeClarify: number; // 0..1
}

export interface MakeupSettings {
  preset: MakeupPresetId;
  lipstickOpacity: number; // 0..1
  lipstickColor: string;
  koreanGradientLip: boolean;
  eyelinerOpacity: number; // 0..1
  eyelashesOpacity: number; // 0..1
  blushOpacity: number; // 0..1
  blushColor: string;
  foundationOpacity: number; // 0..1
  eyeshadowOpacity: number; // 0..1
  eyeshadowColor: string;
}

export interface HijabStyleConfig {
  id: HijabStyleId;
  label: string;
  swatch: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  undercapColor: string;
  patternDots?: string;
}

export interface CreativeFilterConfig {
  id: CreativeFilterId;
  label: string;
  swatch: string;
  cssFilter: string;
  tintOverlay?: string;
  vignetteAlpha?: number;
}

export interface BeautyStudioState {
  beautyPreset: BeautyPresetId;
  beautyIntensity: number; // 0..100
  makeup: MakeupSettings;
  hijab: HijabStyleId;
  creativeFilter: CreativeFilterId;
  exposureBias: number; // -30..30
  zoomLevel: number; // 1..2.5
  stickerEmoji: string | null;
  stickerLabel: string | null;
}

export const BEAUTY_PRESETS: BeautyPresetConfig[] = [
  { id: 'off', label: 'Original', smoothing: 0, brightening: 0, glow: 0, contrast: 1, warmth: 0, eyeClarify: 0 },
  { id: 'natural_skin', label: 'Natural Skin', smoothing: 0.42, brightening: 0.25, glow: 0.2, contrast: 1.03, warmth: 0.04, eyeClarify: 0.25 },
  { id: 'soft_beauty', label: 'Soft Beauty', smoothing: 0.62, brightening: 0.35, glow: 0.42, contrast: 0.98, warmth: 0.05, eyeClarify: 0.35 },
  { id: 'smooth_skin', label: 'Smooth Skin', smoothing: 0.85, brightening: 0.32, glow: 0.3, contrast: 1.01, warmth: 0.02, eyeClarify: 0.3 },
  { id: 'hd_glow', label: 'HD Glow', smoothing: 0.55, brightening: 0.48, glow: 0.65, contrast: 1.08, warmth: 0.06, eyeClarify: 0.55 },
  { id: 'bright_face', label: 'Bright Face', smoothing: 0.48, brightening: 0.72, glow: 0.45, contrast: 1.04, warmth: 0.03, eyeClarify: 0.45 },
  { id: 'natural_radiance', label: 'Natural Radiance', smoothing: 0.5, brightening: 0.4, glow: 0.52, contrast: 1.04, warmth: 0.12, eyeClarify: 0.4 },
  { id: 'portrait_beauty', label: 'Portrait Beauty', smoothing: 0.68, brightening: 0.38, glow: 0.48, contrast: 1.07, warmth: 0.05, eyeClarify: 0.6 },
  { id: 'professional_look', label: 'Professional', smoothing: 0.45, brightening: 0.3, glow: 0.25, contrast: 1.1, warmth: 0.01, eyeClarify: 0.5 },
];

export const MAKEUP_PRESETS: Record<MakeupPresetId, MakeupSettings & { label: string }> = {
  none: {
    label: 'No Makeup',
    preset: 'none',
    lipstickOpacity: 0,
    lipstickColor: '#d9466f',
    koreanGradientLip: false,
    eyelinerOpacity: 0,
    eyelashesOpacity: 0,
    blushOpacity: 0,
    blushColor: '#fb7185',
    foundationOpacity: 0,
    eyeshadowOpacity: 0,
    eyeshadowColor: '#d8b4fe',
  },
  natural: {
    label: 'Natural',
    preset: 'natural',
    lipstickOpacity: 0.26,
    lipstickColor: '#d96b78',
    koreanGradientLip: false,
    eyelinerOpacity: 0.28,
    eyelashesOpacity: 0.25,
    blushOpacity: 0.22,
    blushColor: '#f48fb1',
    foundationOpacity: 0.28,
    eyeshadowOpacity: 0.16,
    eyeshadowColor: '#d6a58b',
  },
  pink: {
    label: 'Pink Bloom',
    preset: 'pink',
    lipstickOpacity: 0.48,
    lipstickColor: '#ec4899',
    koreanGradientLip: false,
    eyelinerOpacity: 0.42,
    eyelashesOpacity: 0.4,
    blushOpacity: 0.38,
    blushColor: '#f472b6',
    foundationOpacity: 0.35,
    eyeshadowOpacity: 0.32,
    eyeshadowColor: '#f9a8d4',
  },
  korean: {
    label: 'Korean Dewy',
    preset: 'korean',
    lipstickOpacity: 0.5,
    lipstickColor: '#e11d48',
    koreanGradientLip: true,
    eyelinerOpacity: 0.32,
    eyelashesOpacity: 0.3,
    blushOpacity: 0.36,
    blushColor: '#fda4af',
    foundationOpacity: 0.48,
    eyeshadowOpacity: 0.26,
    eyeshadowColor: '#fed7aa',
  },
  glamour: {
    label: 'Glamour',
    preset: 'glamour',
    lipstickOpacity: 0.62,
    lipstickColor: '#be123c',
    koreanGradientLip: false,
    eyelinerOpacity: 0.72,
    eyelashesOpacity: 0.68,
    blushOpacity: 0.35,
    blushColor: '#e11d48',
    foundationOpacity: 0.45,
    eyeshadowOpacity: 0.45,
    eyeshadowColor: '#a855f7',
  },
  bridal: {
    label: 'Bridal Glow',
    preset: 'bridal',
    lipstickOpacity: 0.58,
    lipstickColor: '#b91c1c',
    koreanGradientLip: false,
    eyelinerOpacity: 0.65,
    eyelashesOpacity: 0.62,
    blushOpacity: 0.34,
    blushColor: '#fb7185',
    foundationOpacity: 0.52,
    eyeshadowOpacity: 0.48,
    eyeshadowColor: '#f59e0b',
  },
  party: {
    label: 'Party Night',
    preset: 'party',
    lipstickOpacity: 0.56,
    lipstickColor: '#db2777',
    koreanGradientLip: false,
    eyelinerOpacity: 0.75,
    eyelashesOpacity: 0.6,
    blushOpacity: 0.32,
    blushColor: '#f43f5e',
    foundationOpacity: 0.42,
    eyeshadowOpacity: 0.5,
    eyeshadowColor: '#6366f1',
  },
  soft: {
    label: 'Soft Velvet',
    preset: 'soft',
    lipstickOpacity: 0.34,
    lipstickColor: '#e05d7c',
    koreanGradientLip: true,
    eyelinerOpacity: 0.3,
    eyelashesOpacity: 0.32,
    blushOpacity: 0.28,
    blushColor: '#fbcfe8',
    foundationOpacity: 0.4,
    eyeshadowOpacity: 0.24,
    eyeshadowColor: '#e9d5ff',
  },
  professional: {
    label: 'Studio Pro',
    preset: 'professional',
    lipstickOpacity: 0.38,
    lipstickColor: '#9f4a54',
    koreanGradientLip: false,
    eyelinerOpacity: 0.52,
    eyelashesOpacity: 0.45,
    blushOpacity: 0.24,
    blushColor: '#e58e88',
    foundationOpacity: 0.46,
    eyeshadowOpacity: 0.26,
    eyeshadowColor: '#a88977',
  },
};

export const HIJAB_STYLES: HijabStyleConfig[] = [
  { id: 'none', label: 'No Hijab', swatch: '#334155', primaryColor: '', secondaryColor: '', accentColor: '', undercapColor: '' },
  { id: 'black', label: 'Classic Black', swatch: '#0f172a', primaryColor: '#111827', secondaryColor: '#030712', accentColor: '#374151', undercapColor: '#09090b' },
  { id: 'white', label: 'Pure White', swatch: '#f8fafc', primaryColor: '#f8fafc', secondaryColor: '#e2e8f0', accentColor: '#cbd5e1', undercapColor: '#f1f5f9' },
  { id: 'pink', label: 'Rose Pink', swatch: '#ec4899', primaryColor: '#f472b6', secondaryColor: '#be185d', accentColor: '#fbcfe8', undercapColor: '#831843' },
  { id: 'colorful', label: 'Floral Garden', swatch: '#a855f7', primaryColor: '#9333ea', secondaryColor: '#db2777', accentColor: '#fbbf24', undercapColor: '#581c87', patternDots: 'rgba(253, 224, 71, 0.55)' },
  { id: 'modern', label: 'Modern Satin', swatch: '#0d9488', primaryColor: '#0f766e', secondaryColor: '#134e4a', accentColor: '#5eead4', undercapColor: '#042f2e' },
  { id: 'traditional', label: 'Traditional', swatch: '#991b1b', primaryColor: '#7f1d1d', secondaryColor: '#450a0a', accentColor: '#f59e0b', undercapColor: '#2a0808', patternDots: 'rgba(245, 158, 11, 0.5)' },
  { id: 'elegant', label: 'Elegant Silk', swatch: '#d6b48a', primaryColor: '#d6c1a3', secondaryColor: '#8c7356', accentColor: '#fef3c7', undercapColor: '#5c4b37' },
];

export const CREATIVE_FILTERS: CreativeFilterConfig[] = [
  { id: 'normal', label: 'Original', swatch: '#64748b', cssFilter: 'none' },
  { id: 'natural_light', label: 'Natural Light', swatch: '#bae6fd', cssFilter: 'brightness(1.07) contrast(1.03) saturate(1.08)' },
  { id: 'hd_portrait', label: 'HD Portrait', swatch: '#f43f5e', cssFilter: 'contrast(1.12) saturate(1.16) brightness(1.04)' },
  { id: 'golden_hour', label: 'Golden Hour', swatch: '#f59e0b', cssFilter: 'sepia(0.24) saturate(1.38) brightness(1.07)', tintOverlay: 'rgba(251, 146, 60, 0.09)' },
  { id: 'warm_tone', label: 'Warm Tone', swatch: '#fb923c', cssFilter: 'sepia(0.18) saturate(1.28) brightness(1.04)' },
  { id: 'cool_tone', label: 'Cool Tone', swatch: '#38bdf8', cssFilter: 'hue-rotate(12deg) saturate(1.08) contrast(1.05)', tintOverlay: 'rgba(56, 189, 248, 0.08)' },
  { id: 'studio_light', label: 'Studio Light', swatch: '#f1f5f9', cssFilter: 'brightness(1.12) contrast(1.1) saturate(1.06)', vignetteAlpha: 0.16 },
  { id: 'soft_focus', label: 'Soft Focus', swatch: '#fbcfe8', cssFilter: 'brightness(1.08) contrast(0.94) saturate(1.12)' },
  { id: 'dreamy', label: 'Dreamy', swatch: '#c084fc', cssFilter: 'brightness(1.08) saturate(1.22) hue-rotate(-6deg)', tintOverlay: 'rgba(216, 180, 254, 0.11)' },
  { id: 'cinematic', label: 'Cinematic', swatch: '#0284c7', cssFilter: 'contrast(1.18) saturate(1.14) brightness(0.96)', tintOverlay: 'rgba(14, 116, 144, 0.10)', vignetteAlpha: 0.3 },
  { id: 'vintage', label: 'Vintage', swatch: '#b45309', cssFilter: 'sepia(0.45) contrast(1.08) brightness(0.96)', vignetteAlpha: 0.25 },
];

export const DEFAULT_BEAUTY_STATE: BeautyStudioState = {
  beautyPreset: 'natural_skin',
  beautyIntensity: 55,
  makeup: { ...MAKEUP_PRESETS.none },
  hijab: 'none',
  creativeFilter: 'normal',
  exposureBias: 0,
  zoomLevel: 1,
  stickerEmoji: null,
  stickerLabel: null,
};

// Canonical MediaPipe FaceMesh landmark indices
const FACE_OVAL_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152,
  148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];
const LIP_OUTER_INDICES = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const LIP_INNER_INDICES = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const LEFT_EYE_UPPER_INDICES = [33, 246, 161, 160, 159, 158, 157, 173, 133];
const LEFT_EYE_LOWER_INDICES = [133, 155, 154, 153, 145, 144, 163, 7, 33];
const RIGHT_EYE_UPPER_INDICES = [362, 398, 384, 385, 386, 387, 388, 466, 263];
const RIGHT_EYE_LOWER_INDICES = [263, 249, 390, 373, 374, 380, 381, 382, 362];
const LEFT_BROW_INDICES = [70, 63, 105, 66, 107];
const RIGHT_BROW_INDICES = [336, 296, 334, 293, 300];

export interface MappedPoint {
  x: number;
  y: number;
}

export interface ComputedFaceAnchors {
  forehead: MappedPoint;
  chin: MappedPoint;
  leftTemple: MappedPoint;
  rightTemple: MappedPoint;
  leftCheek: MappedPoint;
  rightCheek: MappedPoint;
  faceCenter: MappedPoint;
  faceWidth: number;
  faceHeight: number;
  rollRad: number;
  faceOval: MappedPoint[];
  lipOuter: MappedPoint[];
  lipInner: MappedPoint[];
  leftEyeUpper: MappedPoint[];
  leftEyeLower: MappedPoint[];
  rightEyeUpper: MappedPoint[];
  rightEyeLower: MappedPoint[];
  leftBrow: MappedPoint[];
  rightBrow: MappedPoint[];
}

export function mapLandmarkPoint(
  pt: NormalizedLandmark,
  drawRect: { dx: number; dy: number; dw: number; dh: number },
  mirrored: boolean
): MappedPoint {
  const nx = mirrored ? 1 - pt.x : pt.x;
  return {
    x: drawRect.dx + nx * drawRect.dw,
    y: drawRect.dy + pt.y * drawRect.dh,
  };
}

export function computeFaceAnchors(
  landmarks: NormalizedLandmark[],
  drawRect: { dx: number; dy: number; dw: number; dh: number },
  mirrored: boolean
): ComputedFaceAnchors | null {
  if (!landmarks || landmarks.length < 468) return null;
  const mapIdx = (idx: number) => mapLandmarkPoint(landmarks[idx], drawRect, mirrored);
  const mapArr = (arr: number[]) => arr.map(mapIdx);

  const forehead = mapIdx(10);
  const chin = mapIdx(152);
  const pt234 = mapIdx(234);
  const pt454 = mapIdx(454);
  const leftTemple = pt234.x <= pt454.x ? pt234 : pt454;
  const rightTemple = pt234.x <= pt454.x ? pt454 : pt234;

  const pt205 = mapIdx(205);
  const pt425 = mapIdx(425);
  const leftCheek = pt205.x <= pt425.x ? pt205 : pt425;
  const rightCheek = pt205.x <= pt425.x ? pt425 : pt205;

  const leftEyeOuter = mapIdx(33);
  const rightEyeOuter = mapIdx(263);
  const eyeLeft = leftEyeOuter.x <= rightEyeOuter.x ? leftEyeOuter : rightEyeOuter;
  const eyeRight = leftEyeOuter.x <= rightEyeOuter.x ? rightEyeOuter : leftEyeOuter;

  const faceWidth = Math.max(24, Math.hypot(rightTemple.x - leftTemple.x, rightTemple.y - leftTemple.y));
  const faceHeight = Math.max(30, Math.hypot(chin.x - forehead.x, chin.y - forehead.y));
  const rollRad = Math.atan2(eyeRight.y - eyeLeft.y, eyeRight.x - eyeLeft.x);

  return {
    forehead,
    chin,
    leftTemple,
    rightTemple,
    leftCheek,
    rightCheek,
    faceCenter: {
      x: (leftTemple.x + rightTemple.x) * 0.5,
      y: (forehead.y + chin.y) * 0.5,
    },
    faceWidth,
    faceHeight,
    rollRad,
    faceOval: mapArr(FACE_OVAL_INDICES),
    lipOuter: mapArr(LIP_OUTER_INDICES),
    lipInner: mapArr(LIP_INNER_INDICES),
    leftEyeUpper: mapArr(LEFT_EYE_UPPER_INDICES),
    leftEyeLower: mapArr(LEFT_EYE_LOWER_INDICES),
    rightEyeUpper: mapArr(RIGHT_EYE_UPPER_INDICES),
    rightEyeLower: mapArr(RIGHT_EYE_LOWER_INDICES),
    leftBrow: mapArr(LEFT_BROW_INDICES),
    rightBrow: mapArr(RIGHT_BROW_INDICES),
  };
}

export function buildCssFilterString(state: BeautyStudioState): string {
  const parts: string[] = [];
  const creative = CREATIVE_FILTERS.find((f) => f.id === state.creativeFilter);
  if (creative && creative.cssFilter !== 'none') {
    parts.push(creative.cssFilter);
  }
  const beauty = BEAUTY_PRESETS.find((b) => b.id === state.beautyPreset);
  const scale = Math.max(0, Math.min(1, state.beautyIntensity / 100));
  if (beauty && beauty.id !== 'off' && scale > 0) {
    const bright = 1 + beauty.brightening * 0.14 * scale + state.exposureBias * 0.006;
    const contrast = 1 + (beauty.contrast - 1) * scale;
    const sat = 1 + beauty.glow * 0.12 * scale;
    parts.push(`brightness(${bright.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${sat.toFixed(3)})`);
    if (beauty.warmth > 0) {
      parts.push(`sepia(${(beauty.warmth * scale * 0.5).toFixed(3)})`);
    }
  } else if (state.exposureBias !== 0) {
    parts.push(`brightness(${(1 + state.exposureBias * 0.008).toFixed(3)})`);
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

function traceClosedPolygon(ctx: CanvasRenderingContext2D, pts: MappedPoint[]) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
}

function tracePolyline(ctx: CanvasRenderingContext2D, pts: MappedPoint[]) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
}

// Reusable offscreen buffer for soft skin smoothing pass
let smoothCanvas: HTMLCanvasElement | null = null;

/**
 * Renders a complete Beauty + Face-Tracked Makeup + Hijab + Creative Filter frame onto target canvas.
 */
export function renderBeautyFrame(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  video: HTMLVideoElement;
  mirrored: boolean;
  state: BeautyStudioState;
  landmarks: NormalizedLandmark[] | null;
}) {
  const { ctx, width, height, video, mirrored, state, landmarks } = params;
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return;

  // 1. Compute object-cover + zoom draw rectangle in canvas pixels
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const baseScale = Math.max(width / vw, height / vh) * Math.max(1, state.zoomLevel || 1);
  const dw = vw * baseScale;
  const dh = vh * baseScale;
  const dx = (width - dw) * 0.5;
  const dy = (height - dh) * 0.5;

  const creative = CREATIVE_FILTERS.find((f) => f.id === state.creativeFilter) || CREATIVE_FILTERS[0];
  const beauty = BEAUTY_PRESETS.find((b) => b.id === state.beautyPreset) || BEAUTY_PRESETS[0];
  const intensity = Math.max(0, Math.min(1, state.beautyIntensity / 100));

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // Draw base frame with color grading filter (guarded for browsers lacking ctx.filter)
  const hasFilterProp = typeof ctx.filter === 'string';
  if (hasFilterProp) {
    try {
      ctx.filter = buildCssFilterString(state);
    } catch {}
  }
  ctx.save();
  if (mirrored) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, width - dx - dw, dy, dw, dh);
  } else {
    ctx.drawImage(video, dx, dy, dw, dh);
  }
  ctx.restore();
  if (hasFilterProp) {
    try {
      ctx.filter = 'none';
    } catch {}
  }

  // Exposure fallback when browser lacks ctx.filter support
  if (!hasFilterProp && state.exposureBias !== 0) {
    ctx.save();
    ctx.fillStyle =
      state.exposureBias > 0
        ? `rgba(255,255,255,${Math.min(0.28, state.exposureBias * 0.008).toFixed(3)})`
        : `rgba(0,0,0,${Math.min(0.35, Math.abs(state.exposureBias) * 0.01).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  const anchors = landmarks ? computeFaceAnchors(landmarks, { dx, dy, dw, dh }, mirrored) : null;

  // 2. Real Face-Oval Skin Smoothing & Foundation Pass (preserves eyes & lips crisp!)
  const smoothStrength = Math.max(
    beauty.smoothing * intensity,
    state.makeup.foundationOpacity * 0.65
  );
  if (smoothStrength > 0.05) {
    if (typeof document !== 'undefined') {
      if (!smoothCanvas) smoothCanvas = document.createElement('canvas');
      if (smoothCanvas.width !== width || smoothCanvas.height !== height) {
        smoothCanvas.width = width;
        smoothCanvas.height = height;
      }
      const sctx = smoothCanvas.getContext('2d');
      if (sctx) {
        sctx.clearRect(0, 0, width, height);
        const blurPx = Math.max(1.5, Math.min(8, smoothStrength * 6.5));
        const sctxHasFilter = typeof sctx.filter === 'string';
        if (sctxHasFilter) {
          try {
            sctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${(1 + beauty.glow * 0.08 * intensity).toFixed(2)})`;
          } catch {}
        }
        sctx.save();
        if (mirrored) {
          sctx.translate(width, 0);
          sctx.scale(-1, 1);
          sctx.drawImage(video, width - dx - dw, dy, dw, dh);
        } else {
          sctx.drawImage(video, dx, dy, dw, dh);
        }
        sctx.restore();
        if (sctxHasFilter) {
          try {
            sctx.filter = 'none';
          } catch {}
        }

        ctx.save();
        if (anchors) {
          // Clip strictly to face oval while cutting out eyes and inner lips for crisp detail
          ctx.beginPath();
          const oval = anchors.faceOval;
          ctx.moveTo(oval[0].x, oval[0].y);
          for (let i = 1; i < oval.length; i++) ctx.lineTo(oval[i].x, oval[i].y);
          ctx.closePath();

          const cutoutLoop = (pts: MappedPoint[]) => {
            if (pts.length < 3) return;
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y);
            ctx.closePath();
          };
          cutoutLoop([...anchors.leftEyeUpper, ...anchors.leftEyeLower]);
          cutoutLoop([...anchors.rightEyeUpper, ...anchors.rightEyeLower]);
          cutoutLoop(anchors.lipOuter);
          ctx.clip('evenodd');
        } else {
          // Portrait-center soft radial fallback before landmarks lock
          ctx.beginPath();
          ctx.ellipse(width * 0.5, height * 0.44, width * 0.25, height * 0.28, 0, 0, Math.PI * 2);
          ctx.clip();
        }
        ctx.globalAlpha = Math.min(0.62, smoothStrength * 0.58);
        ctx.drawImage(smoothCanvas, 0, 0, width, height);

        // Soft warm/illuminated beauty veil over skin region
        if (beauty.brightening * intensity > 0.1 || state.makeup.foundationOpacity > 0.1) {
          ctx.globalCompositeOperation = 'soft-light';
          ctx.globalAlpha = Math.min(0.32, beauty.brightening * 0.22 * intensity + state.makeup.foundationOpacity * 0.14);
          ctx.fillStyle = '#fff3e8';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
      }
    }
  }

  // 3. Landmark-Anchored Makeup Layers (Eyeshadow, Eyeliner, Eyelashes, Blush, Lipstick)
  if (anchors) {
    const { makeup } = state;

    // 3a. Cheek Blush
    if (makeup.blushOpacity > 0.02) {
      const blushRadius = anchors.faceWidth * 0.19;
      [anchors.leftCheek, anchors.rightCheek].forEach((cheek) => {
        ctx.save();
        const grad = ctx.createRadialGradient(cheek.x, cheek.y, 1, cheek.x, cheek.y, blushRadius);
        grad.addColorStop(0, makeup.blushColor);
        grad.addColorStop(0.55, `${makeup.blushColor}55`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.min(0.45, makeup.blushOpacity);
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cheek.x, cheek.y, blushRadius, blushRadius * 0.72, anchors.rollRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // 3b. Eyeshadow
    if (makeup.eyeshadowOpacity > 0.02) {
      const drawShadow = (eyeUpper: MappedPoint[], brow: MappedPoint[]) => {
        if (eyeUpper.length < 4 || brow.length < 4) return;
        ctx.save();
        ctx.globalAlpha = Math.min(0.46, makeup.eyeshadowOpacity * 0.7);
        ctx.globalCompositeOperation = 'multiply';
        ctx.filter = `blur(${Math.max(2, anchors.faceWidth * 0.025).toFixed(1)}px)`;
        ctx.beginPath();
        ctx.moveTo(eyeUpper[0].x, eyeUpper[0].y);
        eyeUpper.forEach((p) => ctx.lineTo(p.x, p.y));
        for (let i = brow.length - 1; i >= 0; i--) {
          const lidMidY = eyeUpper[Math.min(eyeUpper.length - 1, i)]?.y ?? brow[i].y;
          ctx.lineTo(brow[i].x, brow[i].y * 0.42 + lidMidY * 0.58);
        }
        ctx.closePath();
        ctx.fillStyle = makeup.eyeshadowColor;
        ctx.fill();
        ctx.restore();
      };
      drawShadow(anchors.leftEyeUpper, anchors.leftBrow);
      drawShadow(anchors.rightEyeUpper, anchors.rightBrow);
    }

    // 3c. Winged Eyeliner
    if (makeup.eyelinerOpacity > 0.02) {
      const drawLiner = (eyeUpper: MappedPoint[], isRightSide: boolean) => {
        if (eyeUpper.length < 4) return;
        ctx.save();
        ctx.globalAlpha = Math.min(0.88, makeup.eyelinerOpacity);
        ctx.strokeStyle = '#111827';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(1.5, anchors.faceWidth * 0.014 * (0.6 + makeup.eyelinerOpacity));
        tracePolyline(ctx, eyeUpper);
        // Subtle outer corner wing
        const outerPt = isRightSide ? eyeUpper[eyeUpper.length - 1] : eyeUpper[0];
        const wingDir = isRightSide ? 1 : -1;
        ctx.moveTo(outerPt.x, outerPt.y);
        ctx.lineTo(
          outerPt.x + wingDir * anchors.faceWidth * 0.04,
          outerPt.y - anchors.faceHeight * 0.018
        );
        ctx.stroke();
        ctx.restore();
      };
      const leftEyeIsRight = anchors.leftEyeUpper[0].x > anchors.rightEyeUpper[0].x;
      drawLiner(anchors.leftEyeUpper, leftEyeIsRight);
      drawLiner(anchors.rightEyeUpper, !leftEyeIsRight);
    }

    // 3d. Eyelashes
    if (makeup.eyelashesOpacity > 0.02) {
      const drawLashes = (eyeUpper: MappedPoint[]) => {
        if (eyeUpper.length < 5) return;
        ctx.save();
        ctx.globalAlpha = Math.min(0.85, makeup.eyelashesOpacity);
        ctx.strokeStyle = '#09090b';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1.1, anchors.faceWidth * 0.008);
        const lashLen = anchors.faceHeight * 0.036 * (0.7 + makeup.eyelashesOpacity * 0.5);
        for (let i = 1; i < eyeUpper.length - 1; i++) {
          const p = eyeUpper[i];
          const tilt = (i / (eyeUpper.length - 1) - 0.5) * 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(
            p.x + tilt * lashLen * 0.6,
            p.y - lashLen * 0.6,
            p.x + tilt * lashLen * 1.4,
            p.y - lashLen
          );
          ctx.stroke();
        }
        ctx.restore();
      };
      drawLashes(anchors.leftEyeUpper);
      drawLashes(anchors.rightEyeUpper);
    }

    // 3e. Lipstick (Outer minus Inner lip cutout + optional Korean Gradient)
    if (makeup.lipstickOpacity > 0.02) {
      ctx.save();
      ctx.beginPath();
      anchors.lipOuter.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      for (let i = anchors.lipInner.length - 1; i >= 0; i--) {
        const p = anchors.lipInner[i];
        if (i === anchors.lipInner.length - 1) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.clip('evenodd');

      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = Math.min(0.74, makeup.lipstickOpacity);
      ctx.fillStyle = makeup.lipstickColor;
      ctx.fillRect(0, 0, width, height);

      if (makeup.koreanGradientLip) {
        // Richer tint along the inner lip seam
        ctx.globalAlpha = Math.min(0.85, makeup.lipstickOpacity + 0.18);
        traceClosedPolygon(ctx, anchors.lipInner);
        ctx.lineWidth = Math.max(4, anchors.faceWidth * 0.035);
        ctx.strokeStyle = makeup.lipstickColor;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Hijab Beauty Studio Overlay (anchored precisely to Forehead, Temples, Jawline & Roll Angle!)
    if (state.hijab !== 'none') {
      const hijabCfg = HIJAB_STYLES.find((h) => h.id === state.hijab);
      if (hijabCfg) {
        drawFaceTrackedHijab(ctx, width, height, anchors, hijabCfg);
      }
    }
  } else if (state.hijab !== 'none') {
    // Fallback portrait guide before face landmarks detect (honest, smooth framing)
    const hijabCfg = HIJAB_STYLES.find((h) => h.id === state.hijab);
    if (hijabCfg) {
      drawPortraitFallbackHijab(ctx, width, height, hijabCfg);
    }
  }

  // 5. Creative Filter Color Wash & Vignette
  if (creative.tintOverlay) {
    ctx.save();
    ctx.fillStyle = creative.tintOverlay;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
  if (creative.vignetteAlpha && creative.vignetteAlpha > 0) {
    ctx.save();
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.28,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${creative.vignetteAlpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 6. Optional Sticker / Frame Badge baked cleanly
  if (state.stickerEmoji && state.stickerLabel) {
    ctx.save();
    const padX = 14;
    const badgeH = 34;
    const labelText = `${state.stickerEmoji} ${state.stickerLabel}`;
    ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
    const textW = ctx.measureText(labelText).width;
    const badgeW = textW + padX * 2;
    const bx = 16;
    const by = height - badgeH - 18;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(bx, by, badgeW, badgeH, 17);
    } else {
      ctx.rect(bx, by, badgeW, badgeH);
    }
    ctx.fill();
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(labelText, bx + padX, by + 22);
    ctx.restore();
  }

  ctx.restore();
}

function drawFaceTrackedHijab(
  ctx: CanvasRenderingContext2D,
  _canvasW: number,
  canvasH: number,
  anchors: ComputedFaceAnchors,
  cfg: HijabStyleConfig
) {
  ctx.save();
  const fw = anchors.faceWidth;
  const fh = anchors.faceHeight;
  const cx = anchors.faceCenter.x;
  const foreheadY = anchors.forehead.y;
  const chinY = anchors.chin.y;

  // Build outer shawl/hood path minus inner face oval (evenodd cut keeps face 100% unobstructed)
  ctx.beginPath();
  // Outer crown + shoulder drape covering head crown and neck/shoulders cleanly
  const topCrownY = foreheadY - fh * 0.56;
  const sideSpan = fw * 1.18;
  const shoulderY = Math.max(canvasH, chinY + fh * 0.95);

  ctx.moveTo(cx - sideSpan * 0.95, shoulderY);
  ctx.bezierCurveTo(
    cx - sideSpan * 1.05,
    foreheadY + fh * 0.2,
    cx - fw * 0.95,
    topCrownY,
    cx,
    topCrownY - fh * 0.08
  );
  ctx.bezierCurveTo(
    cx + fw * 0.95,
    topCrownY,
    cx + sideSpan * 1.05,
    foreheadY + fh * 0.2,
    cx + sideSpan * 0.95,
    shoulderY
  );
  ctx.closePath();

  // Inner cutout: tightly hugs slightly outside forehead/temples/chin so brows & eyes remain natural
  const innerOval = anchors.faceOval.map((pt, idx) => {
    const dx = pt.x - cx;
    const dy = pt.y - (foreheadY + fh * 0.45);
    // Give slightly more room at forehead top so hijab sits naturally on hairline
    const expandX = idx === 10 || idx === 152 ? 1.04 : 1.05;
    const expandY = idx === 10 ? 1.12 : 1.03;
    return {
      x: cx + dx * expandX,
      y: foreheadY + fh * 0.45 + dy * expandY,
    };
  });

  if (innerOval.length >= 3) {
    ctx.moveTo(innerOval[0].x, innerOval[0].y);
    for (let i = innerOval.length - 1; i >= 0; i--) {
      ctx.lineTo(innerOval[i].x, innerOval[i].y);
    }
    ctx.closePath();
  }

  const grad = ctx.createLinearGradient(cx - fw, topCrownY, cx + fw, shoulderY * 0.85);
  grad.addColorStop(0, cfg.primaryColor);
  grad.addColorStop(0.55, cfg.secondaryColor);
  grad.addColorStop(1, cfg.undercapColor);
  ctx.fillStyle = grad;
  ctx.fill('evenodd');

  // Subtle inner satin trim / embroidery border along face framing edge
  if (innerOval.length >= 3) {
    traceClosedPolygon(ctx, innerOval);
    ctx.strokeStyle = cfg.accentColor;
    ctx.lineWidth = Math.max(2, fw * 0.022);
    ctx.globalAlpha = 0.72;
    ctx.stroke();
  }

  // Optional decorative pattern motifs for colorful / traditional styles
  if (cfg.patternDots) {
    ctx.clip('evenodd');
    ctx.fillStyle = cfg.patternDots;
    ctx.globalAlpha = 0.6;
    const step = Math.max(24, fw * 0.22);
    for (let px = cx - sideSpan; px < cx + sideSpan; px += step) {
      for (let py = topCrownY; py < shoulderY; py += step) {
        ctx.beginPath();
        ctx.arc(px + ((Math.round(py / step) % 2) * step) * 0.5, py, Math.max(2.5, fw * 0.018), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function drawPortraitFallbackHijab(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cfg: HijabStyleConfig
) {
  ctx.save();
  const cx = width * 0.5;
  const faceCy = height * 0.43;
  const rx = width * 0.22;
  const ry = height * 0.2;

  ctx.beginPath();
  ctx.moveTo(cx - width * 0.42, height);
  ctx.bezierCurveTo(cx - width * 0.45, faceCy, cx - rx * 1.7, faceCy - ry * 1.65, cx, faceCy - ry * 1.72);
  ctx.bezierCurveTo(cx + rx * 1.7, faceCy - ry * 1.65, cx + width * 0.45, faceCy, cx + width * 0.42, height);
  ctx.closePath();

  // Inner oval cutout
  ctx.ellipse(cx, faceCy, rx, ry * 1.15, 0, 0, Math.PI * 2, true);
  const grad = ctx.createLinearGradient(0, faceCy - ry * 1.7, 0, height);
  grad.addColorStop(0, cfg.primaryColor);
  grad.addColorStop(1, cfg.secondaryColor);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.92;
  ctx.fill('evenodd');
  ctx.restore();
}

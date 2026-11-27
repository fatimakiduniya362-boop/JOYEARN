import { FilesetResolver, FaceLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision';

export type FaceTrackerStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

export interface FaceLandmarksFrame {
  landmarks: NormalizedLandmark[];
  timestamp: number;
}

const MEDIAPIPE_WASM_ROOT = '/mediapipe/wasm';
const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let sharedLandmarker: FaceLandmarker | null = null;
let loadPromise: Promise<FaceLandmarker | null> | null = null;
let trackerStatus: FaceTrackerStatus = 'idle';
let smoothedLandmarks: NormalizedLandmark[] | null = null;
let lastVideoTime = -1;

export function getFaceTrackerStatus(): FaceTrackerStatus {
  return trackerStatus;
}

export async function initFaceLandmarker(): Promise<FaceLandmarker | null> {
  if (sharedLandmarker) {
    trackerStatus = 'ready';
    return sharedLandmarker;
  }
  if (loadPromise) {
    return loadPromise;
  }
  if (typeof window === 'undefined' || typeof WebAssembly === 'undefined') {
    trackerStatus = 'unavailable';
    return null;
  }

  trackerStatus = 'loading';
  loadPromise = (async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT);
      const createOpts = (delegate: 'GPU' | 'CPU') => ({
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate,
        },
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
        runningMode: 'VIDEO' as const,
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });

      try {
        sharedLandmarker = await FaceLandmarker.createFromOptions(vision, createOpts('GPU'));
      } catch {
        sharedLandmarker = await FaceLandmarker.createFromOptions(vision, createOpts('CPU'));
      }
      trackerStatus = 'ready';
      return sharedLandmarker;
    } catch (err) {
      console.warn('On-device FaceLandmarker unavailable, falling back cleanly:', err);
      trackerStatus = 'unavailable';
      loadPromise = null;
      return null;
    }
  })();

  return loadPromise;
}

/**
 * Runs 100% on-device face landmark detection for the current video frame
 * and applies gentle temporal EMA smoothing to eliminate jitter on makeup & hijab overlays.
 */
export function detectFaceLandmarksForVideoFrame(
  video: HTMLVideoElement,
  nowMs: number
): FaceLandmarksFrame | null {
  if (!sharedLandmarker || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return null;
  }

  // Avoid passing identical currentTime frames to MediaPipe VIDEO mode
  const currentVideoTime = video.currentTime;
  if (currentVideoTime === lastVideoTime && smoothedLandmarks) {
    return { landmarks: smoothedLandmarks, timestamp: nowMs };
  }

  try {
    const result = sharedLandmarker.detectForVideo(video, nowMs);
    lastVideoTime = currentVideoTime;
    const raw = result?.faceLandmarks?.[0];
    if (!raw || raw.length < 468) {
      smoothedLandmarks = null;
      return null;
    }

    if (!smoothedLandmarks || smoothedLandmarks.length !== raw.length) {
      smoothedLandmarks = raw.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z, visibility: pt.visibility }));
    } else {
      const alpha = 0.52;
      for (let i = 0; i < raw.length; i++) {
        smoothedLandmarks[i] = {
          x: smoothedLandmarks[i].x * (1 - alpha) + raw[i].x * alpha,
          y: smoothedLandmarks[i].y * (1 - alpha) + raw[i].y * alpha,
          z: smoothedLandmarks[i].z * (1 - alpha) + raw[i].z * alpha,
          visibility: raw[i].visibility,
        };
      }
    }

    return { landmarks: smoothedLandmarks, timestamp: nowMs };
  } catch {
    return smoothedLandmarks ? { landmarks: smoothedLandmarks, timestamp: nowMs } : null;
  }
}

export function resetFaceTrackingCache(): void {
  smoothedLandmarks = null;
  lastVideoTime = -1;
}

export function disposeFaceLandmarker(): void {
  resetFaceTrackingCache();
  if (sharedLandmarker) {
    try {
      sharedLandmarker.close();
    } catch {}
    sharedLandmarker = null;
  }
  loadPromise = null;
  trackerStatus = 'idle';
}

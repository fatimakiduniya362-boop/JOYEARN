export type CameraPermissionState =
  | 'not_requested'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'permanently_blocked'
  | 'camera_unavailable'
  | 'microphone_unavailable'
  | 'unsupported_browser'
  | 'init_failed'
  | 'camera_ready';

export interface CameraEnvironmentInfo {
  isSecureContext: boolean;
  hasGetUserMedia: boolean;
  hasMediaRecorder: boolean;
  isEmbeddedIframe: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  supportedVideoMimeTypes: string[];
  preferredVideoMimeType: string;
  supportsPauseResume: boolean;
  hasNativeAndroidBridge: boolean;
}

export interface SelectedMediaMetadata {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  mimeType: string;
  kind: 'photo' | 'video';
}

export interface MediaValidationResult {
  valid: boolean;
  error?: string;
  metadata?: SelectedMediaMetadata;
}

export const MAX_VIDEO_FILE_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_PHOTO_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

const CANDIDATE_VIDEO_MIMES = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4',
];

export function detectCameraEnvironment(): CameraEnvironmentInfo {
  const hasWindow = typeof window !== 'undefined';
  const hasNavigator = typeof navigator !== 'undefined';
  const ua = hasNavigator ? navigator.userAgent || '' : '';

  let isEmbeddedIframe = false;
  if (hasWindow) {
    try {
      isEmbeddedIframe = window.self !== window.top;
    } catch {
      isEmbeddedIframe = true;
    }
  }

  const isFileOrigin = hasWindow && window.location?.protocol === 'file:';
  const isSecureContext = hasWindow ? (window.isSecureContext !== false || isFileOrigin) : true;
  const hasGetUserMedia = Boolean(
    hasNavigator &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
  );
  const hasMediaRecorder = typeof MediaRecorder !== 'undefined';

  const supportedVideoMimeTypes: string[] = [];
  if (hasMediaRecorder && typeof MediaRecorder.isTypeSupported === 'function') {
    for (const mime of CANDIDATE_VIDEO_MIMES) {
      try {
        if (MediaRecorder.isTypeSupported(mime)) {
          supportedVideoMimeTypes.push(mime);
        }
      } catch {
        // ignore unsupported probe
      }
    }
  }

  const supportsPauseResume = Boolean(
    hasMediaRecorder &&
      typeof MediaRecorder.prototype?.pause === 'function' &&
      typeof MediaRecorder.prototype?.resume === 'function'
  );

  const hasNativeAndroidBridge = Boolean(
    hasWindow &&
      ((window as unknown as Record<string, unknown>).AndroidCameraBridge ||
        (window as unknown as Record<string, unknown>).JoyEarnNativeCamera)
  );

  return {
    isSecureContext,
    hasGetUserMedia,
    hasMediaRecorder,
    isEmbeddedIframe,
    isAndroid: /Android/i.test(ua),
    isIOS: /iPhone|iPad|iPod/i.test(ua),
    supportedVideoMimeTypes,
    preferredVideoMimeType: supportedVideoMimeTypes[0] || '',
    supportsPauseResume,
    hasNativeAndroidBridge,
  };
}

export interface HardwareCameraCapabilities {
  deviceId: string;
  label: string;
  width: number;
  height: number;
  frameRate: number;
  hasTorch: boolean;
  hasZoom: boolean;
  zoomMin: number;
  zoomMax: number;
  zoomStep: number;
  hasExposure: boolean;
  exposureMin: number;
  exposureMax: number;
  exposureStep: number;
  hasFocusMode: boolean;
  focusModes: string[];
}

export function extractHardwareCapabilities(
  track: MediaStreamTrack | null | undefined,
  devices: MediaDeviceInfo[] = []
): HardwareCameraCapabilities {
  const settings = (track?.getSettings?.() || {}) as Record<string, unknown>;
  const caps = (track?.getCapabilities?.() || {}) as Record<string, unknown>;
  const deviceId = typeof settings.deviceId === 'string' ? settings.deviceId : '';
  const matchedDevice = devices.find((d) => d.deviceId && d.deviceId === deviceId);

  const zoomCap = caps.zoom as { min?: number; max?: number; step?: number } | undefined;
  const expCap = caps.exposureCompensation as
    | { min?: number; max?: number; step?: number }
    | undefined;
  const focusModes = Array.isArray(caps.focusMode)
    ? (caps.focusMode as unknown[]).filter((m): m is string => typeof m === 'string')
    : [];

  return {
    deviceId,
    label: track?.label || matchedDevice?.label || 'Device Camera',
    width: typeof settings.width === 'number' ? settings.width : 0,
    height: typeof settings.height === 'number' ? settings.height : 0,
    frameRate: typeof settings.frameRate === 'number' ? Math.round(settings.frameRate) : 30,
    hasTorch: Boolean(caps.torch),
    hasZoom: Boolean(
      zoomCap && typeof zoomCap.min === 'number' && typeof zoomCap.max === 'number' && zoomCap.max > zoomCap.min
    ),
    zoomMin: zoomCap?.min ?? 1,
    zoomMax: zoomCap?.max ?? 3,
    zoomStep: zoomCap?.step ?? 0.1,
    hasExposure: Boolean(
      expCap && typeof expCap.min === 'number' && typeof expCap.max === 'number' && expCap.max > expCap.min
    ),
    exposureMin: expCap?.min ?? -2,
    exposureMax: expCap?.max ?? 2,
    exposureStep: expCap?.step ?? 0.25,
    hasFocusMode: focusModes.length > 0,
    focusModes,
  };
}

export function findMatchingCameraDevice(
  devices: MediaDeviceInfo[],
  facing: 'user' | 'environment',
  excludeDeviceId?: string | null
): MediaDeviceInfo | undefined {
  if (!devices || devices.length === 0) return undefined;
  const isFrontLabel = (lbl: string) => /\b(front|user|selfie|facetime|integrated)\b/i.test(lbl);
  const isBackLabel = (lbl: string) => /\b(back|rear|environment|world|main|wide)\b/i.test(lbl);

  const candidates = devices.filter((d) => {
    const lbl = d.label || '';
    return facing === 'user' ? isFrontLabel(lbl) : isBackLabel(lbl);
  });

  if (candidates.length > 0) {
    return candidates.find((d) => d.deviceId !== excludeDeviceId) || candidates[0];
  }
  return undefined;
}

export interface NativeAndroidBridge {
  openNativeCamera?: (mode: 'photo' | 'video', facing: 'user' | 'environment') => void;
  getCameraPermissionStatus?: () => string;
  getMicPermissionStatus?: () => string;
  openAppSettings?: () => boolean | void;
}

const CAMERA_PERM_FLAG_KEY = 'joyearn_camera_perm_status';
const MIC_PERM_FLAG_KEY = 'joyearn_mic_perm_status';

export function readPersistedCameraPermissionFlag():
  | 'denied'
  | 'permanently_blocked'
  | 'granted'
  | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(CAMERA_PERM_FLAG_KEY);
    if (val === 'denied' || val === 'permanently_blocked' || val === 'granted') {
      return val;
    }
  } catch {}
  return null;
}

export function writePersistedCameraPermissionFlag(
  state: 'denied' | 'permanently_blocked' | 'granted' | null
): void {
  if (typeof window === 'undefined') return;
  try {
    if (!state) {
      localStorage.removeItem(CAMERA_PERM_FLAG_KEY);
    } else {
      localStorage.setItem(CAMERA_PERM_FLAG_KEY, state);
    }
  } catch {}
}

export function readPersistedMicPermissionFlag():
  | 'denied'
  | 'permanently_blocked'
  | 'granted'
  | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(MIC_PERM_FLAG_KEY);
    if (val === 'denied' || val === 'permanently_blocked' || val === 'granted') {
      return val;
    }
  } catch {}
  return null;
}

export function writePersistedMicPermissionFlag(
  state: 'denied' | 'permanently_blocked' | 'granted' | null
): void {
  if (typeof window === 'undefined') return;
  try {
    if (!state) {
      localStorage.removeItem(MIC_PERM_FLAG_KEY);
    } else {
      localStorage.setItem(MIC_PERM_FLAG_KEY, state);
    }
  } catch {}
}

export function getNativeCameraPermissionBridgeStatus():
  | 'granted'
  | 'denied'
  | 'permanently_blocked'
  | 'not_requested'
  | 'unavailable' {
  if (typeof window === 'undefined') return 'unavailable';
  const win = window as unknown as {
    AndroidCameraBridge?: NativeAndroidBridge;
    JoyEarnNativeCamera?: NativeAndroidBridge;
  };
  const bridge = win.AndroidCameraBridge || win.JoyEarnNativeCamera;
  if (bridge && typeof bridge.getCameraPermissionStatus === 'function') {
    try {
      const status = String(bridge.getCameraPermissionStatus() || '').trim();
      if (
        status === 'granted' ||
        status === 'denied' ||
        status === 'permanently_blocked' ||
        status === 'not_requested'
      ) {
        return status;
      }
    } catch {
      return 'unavailable';
    }
  }
  return 'unavailable';
}

export function getNativeMicPermissionBridgeStatus():
  | 'granted'
  | 'denied'
  | 'permanently_blocked'
  | 'not_requested'
  | 'unavailable' {
  if (typeof window === 'undefined') return 'unavailable';
  const win = window as unknown as {
    AndroidCameraBridge?: NativeAndroidBridge;
    JoyEarnNativeCamera?: NativeAndroidBridge;
  };
  const bridge = win.AndroidCameraBridge || win.JoyEarnNativeCamera;
  if (bridge && typeof bridge.getMicPermissionStatus === 'function') {
    try {
      const status = String(bridge.getMicPermissionStatus() || '').trim();
      if (
        status === 'granted' ||
        status === 'denied' ||
        status === 'permanently_blocked' ||
        status === 'not_requested'
      ) {
        return status;
      }
    } catch {
      return 'unavailable';
    }
  }
  return 'unavailable';
}

export function openNativeAppSettings(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    AndroidCameraBridge?: NativeAndroidBridge;
    JoyEarnNativeCamera?: NativeAndroidBridge;
  };
  const bridge = win.AndroidCameraBridge || win.JoyEarnNativeCamera;
  if (bridge && typeof bridge.openAppSettings === 'function') {
    try {
      const res = bridge.openAppSettings();
      return res !== false;
    } catch {
      return false;
    }
  }
  return false;
}

export function openNativeAndroidCameraBridge(
  mode: 'photo' | 'video',
  facing: 'user' | 'environment'
): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    AndroidCameraBridge?: NativeAndroidBridge;
    JoyEarnNativeCamera?: NativeAndroidBridge;
  };
  const bridge = win.AndroidCameraBridge || win.JoyEarnNativeCamera;
  if (bridge && typeof bridge.openNativeCamera === 'function') {
    try {
      bridge.openNativeCamera(mode, facing);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function hasLiveVideoTrack(stream: MediaStream | null | undefined): boolean {
  if (!stream || typeof stream.getVideoTracks !== 'function') return false;
  return stream.getVideoTracks().some((t) => t.readyState === 'live');
}

export function stopMediaStreamTracks(stream: MediaStream | null | undefined): boolean {
  if (!stream || typeof stream.getTracks !== 'function') return false;
  let stoppedLive = false;
  stream.getTracks().forEach((track) => {
    if (track.readyState === 'live') {
      stoppedLive = true;
    }
    try {
      track.stop();
    } catch {
      // ignore already-stopped track errors
    }
  });
  return stoppedLive;
}

export function getOptimalCameraCanvasDimensions(
  videoWidth: number,
  videoHeight: number,
  resolutionPreset: '480p' | '720p' | '1080p' = '720p'
): { width: number; height: number } {
  const isLandscapeSource =
    Number.isFinite(videoWidth) &&
    Number.isFinite(videoHeight) &&
    videoWidth > 0 &&
    videoHeight > 0 &&
    videoWidth > videoHeight;

  if (resolutionPreset === '480p') {
    return isLandscapeSource ? { width: 854, height: 480 } : { width: 480, height: 854 };
  }
  if (resolutionPreset === '1080p') {
    // Cap real-time canvas compositor at 720p-class pixels for 30fps mobile thermals, 1080p on still
    return isLandscapeSource ? { width: 1280, height: 720 } : { width: 720, height: 1280 };
  }
  return isLandscapeSource ? { width: 1280, height: 720 } : { width: 720, height: 1280 };
}

export async function queryBrowserPermission(
  name: 'camera' | 'microphone'
): Promise<'granted' | 'denied' | 'prompt' | 'unknown'> {
  if (name === 'camera') {
    const nativeStatus = getNativeCameraPermissionBridgeStatus();
    if (nativeStatus === 'granted') {
      writePersistedCameraPermissionFlag('granted');
      return 'granted';
    }
    if (nativeStatus === 'permanently_blocked' || nativeStatus === 'denied') {
      writePersistedCameraPermissionFlag(nativeStatus);
      return 'denied';
    }
  } else if (name === 'microphone') {
    const nativeMicStatus = getNativeMicPermissionBridgeStatus();
    if (nativeMicStatus === 'granted') {
      writePersistedMicPermissionFlag('granted');
      return 'granted';
    }
    if (nativeMicStatus === 'permanently_blocked' || nativeMicStatus === 'denied') {
      writePersistedMicPermissionFlag(nativeMicStatus);
      return 'denied';
    }
  }

  if (
    typeof navigator === 'undefined' ||
    !navigator.permissions ||
    typeof navigator.permissions.query !== 'function'
  ) {
    return 'unknown';
  }
  try {
    const status = await navigator.permissions.query({ name: name as PermissionName });
    if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
      if (name === 'camera') {
        if (status.state === 'granted') writePersistedCameraPermissionFlag('granted');
        else if (status.state === 'denied') writePersistedCameraPermissionFlag('permanently_blocked');
      } else if (name === 'microphone') {
        if (status.state === 'granted') writePersistedMicPermissionFlag('granted');
        else if (status.state === 'denied') writePersistedMicPermissionFlag('permanently_blocked');
      }
      return status.state;
    }
    return 'unknown';
  } catch {
    // Safari & some Android WebViews throw on permissions.query({ name: 'camera' })
    return 'unknown';
  }
}

export interface ClassifiedCameraError {
  state: CameraPermissionState;
  title: string;
  message: string;
  settingsGuidance?: string;
}

export function classifyCameraError(
  err: unknown,
  opts: {
    env: CameraEnvironmentInfo;
    browserPermState: 'granted' | 'denied' | 'prompt' | 'unknown';
    policyBlocked?: boolean;
  }
): ClassifiedCameraError {
  const errObj = err as { name?: string; message?: string } | null;
  const errName = errObj?.name || '';
  const errMsg = errObj?.message || '';

  if (opts.policyBlocked || errName === 'SecurityError') {
    return {
      state: 'permanently_blocked',
      title: opts.env.isEmbeddedIframe ? 'Preview Frame Blocks Camera' : 'Camera Policy Restricted',
      message: opts.env.isEmbeddedIframe
        ? 'This embedded preview frame restricts direct live camera access. Open JoyEarn in its full HTTPS browser tab or tap "Open Device Camera (Native)" below.'
        : 'Camera access is restricted by site security policy. Ensure JoyEarn is opened over HTTPS, or use "Open Device Camera (Native)" below.',
      settingsGuidance: opts.env.isAndroid
        ? 'Android: Open JoyEarn in Chrome (HTTPS), tap the lock icon -> Permissions -> Camera -> Allow.'
        : 'Open JoyEarn in a full HTTPS browser tab and allow Camera & Microphone.',
    };
  }

  if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
    const nativeStatus = getNativeCameraPermissionBridgeStatus();
    const persisted = readPersistedCameraPermissionFlag();
    const isBlocked =
      nativeStatus === 'permanently_blocked' ||
      persisted === 'permanently_blocked' ||
      opts.browserPermState === 'denied';
    if (isBlocked) {
      return {
        state: 'permanently_blocked',
        title: 'Camera Permission Blocked',
        message: opts.env.isEmbeddedIframe
          ? 'Camera permission is blocked in this browser or preview frame. Open App/Site Settings to enable Camera, then return here.'
          : 'Camera permission is blocked. Open App Settings to allow Camera access, and the preview will resume automatically when you return.',
        settingsGuidance: opts.env.isAndroid
          ? 'Tap "Open App Settings" -> Permissions -> Camera -> Allow, then return to JoyEarn.'
          : 'Click the lock/site-settings icon in the address bar -> Camera -> Allow, then tap Retry.',
      };
    }
    return {
      state: 'denied',
      title: 'Camera Permission Needed',
      message:
        'Camera access was denied. Tap "Grant Camera Permission" to try once more, or open App Settings if prompts no longer appear.',
      settingsGuidance: opts.env.isAndroid
        ? 'You can also tap "Open App Settings" -> Permissions -> Camera -> Allow.'
        : undefined,
    };
  }

  if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
    return {
      state: 'camera_unavailable',
      title: 'Camera Unavailable',
      message:
        'No camera hardware was detected by the browser. You can open your device camera or choose an existing video/photo file below.',
    };
  }

  if (errName === 'NotReadableError' || errName === 'TrackStartError') {
    return {
      state: 'init_failed',
      title: 'Camera Busy in Another App',
      message:
        'Another app or browser tab is currently using the camera. Close other camera apps and tap Retry — or use Open Device Camera (Native) below.',
    };
  }

  if (errName === 'CameraTimeoutError') {
    return {
      state: 'init_failed',
      title: 'Camera Did Not Respond',
      message:
        'The camera permission prompt or hardware timed out. Tap "Allow & Retry Camera Access" and select Allow, or use Open Device Camera (Native).',
    };
  }

  return {
    state: 'init_failed',
    title: 'Camera Initialization Failed',
    message:
      errMsg ||
      'Unable to start live camera preview on this device. Use "Open Device Camera (Native)" or choose an existing file below.',
  };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getSafeMediaFilename(kind: 'photo' | 'video', mimeType?: string): string {
  const ts = Date.now();
  if (kind === 'photo') {
    const ext = mimeType?.includes('png') ? 'png' : 'jpg';
    return `joyearn_photo_${ts}.${ext}`;
  }
  const ext = mimeType?.includes('mp4') ? 'mp4' : 'webm';
  return `joyearn_video_${ts}.${ext}`;
}

export function validateSelectedMediaFile(
  file: File | null | undefined,
  expectedKind?: 'photo' | 'video',
  maxMb?: number
): MediaValidationResult {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected file appears to be empty or corrupted (0 bytes).' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();

  const isImage =
    mime.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|gif|heic|heif)$/i.test(lowerName);
  const isVideo =
    mime.startsWith('video/') ||
    /\.(mp4|webm|mov|m4v|3gp|mkv|ogg)$/i.test(lowerName);

  if (!isImage && !isVideo) {
    return {
      valid: false,
      error: 'Unsupported file format. Please choose a valid photo (JPG/PNG) or video (MP4/WebM/MOV).',
    };
  }

  const detectedKind: 'photo' | 'video' = isVideo ? 'video' : 'photo';

  if (expectedKind && detectedKind !== expectedKind) {
    return {
      valid: false,
      error:
        expectedKind === 'video'
          ? 'Please select a video file (MP4, WebM, or MOV).'
          : 'Please select an image file (JPG, PNG, or WebP).',
    };
  }

  const maxVideoBytes = maxMb ? maxMb * 1024 * 1024 : MAX_VIDEO_FILE_BYTES;
  if (detectedKind === 'video' && file.size > maxVideoBytes) {
    return {
      valid: false,
      error: `Video file is too large (${formatFileSize(file.size)}). Maximum allowed size is ${maxMb ?? 100} MB.`,
    };
  }

  const maxPhotoBytes = maxMb ? maxMb * 1024 * 1024 : MAX_PHOTO_FILE_BYTES;
  if (detectedKind === 'photo' && file.size > maxPhotoBytes) {
    return {
      valid: false,
      error: `Photo file is too large (${formatFileSize(file.size)}). Maximum allowed size is ${maxMb ?? 20} MB.`,
    };
  }

  // Optional playback support check in browser environments
  if (detectedKind === 'video' && mime && typeof document !== 'undefined') {
    try {
      const probe = document.createElement('video');
      if (typeof probe.canPlayType === 'function') {
        const support = probe.canPlayType(mime);
        if (support === '' && !mime.includes('mp4') && !mime.includes('webm') && !mime.includes('quicktime')) {
          return {
            valid: false,
            error: `This browser cannot play "${mime}" videos. Please select an MP4 or WebM video.`,
          };
        }
      }
    } catch {
      // ignore probe failure
    }
  }

  return {
    valid: true,
    metadata: {
      name: file.name || getSafeMediaFilename(detectedKind, mime),
      sizeBytes: file.size,
      sizeLabel: formatFileSize(file.size),
      mimeType: mime || (detectedKind === 'video' ? 'video/mp4' : 'image/jpeg'),
      kind: detectedKind,
    },
  };
}

/**
 * Identifies image/video MIME types by inspecting the first 16 bytes of a File.
 * Used as a fallback for Android Photo Picker / GET_CONTENT files that arrive
 * with an empty MIME type or an extensionless numeric filename (e.g. "1000012345").
 */
export async function sniffMediaMimeFromFile(file: File): Promise<string | null> {
  if (!file || file.size <= 0 || typeof file.slice !== 'function') return null;
  try {
    const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (header.length < 4) return null;

    // JPEG: FF D8 FF
    if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
      return 'image/jpeg';
    }
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      header.length >= 8 &&
      header[0] === 0x89 &&
      header[1] === 0x50 &&
      header[2] === 0x4e &&
      header[3] === 0x47
    ) {
      return 'image/png';
    }
    // GIF: 47 49 46 38
    if (header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x38) {
      return 'image/gif';
    }
    // WEBP: RIFF....WEBP
    if (
      header.length >= 12 &&
      header[0] === 0x52 &&
      header[1] === 0x49 &&
      header[2] === 0x46 &&
      header[3] === 0x46 &&
      header[8] === 0x57 &&
      header[9] === 0x45 &&
      header[10] === 0x42 &&
      header[11] === 0x50
    ) {
      return 'image/webp';
    }
    // EBML (WebM / MKV): 1A 45 DF A3
    if (header[0] === 0x1a && header[1] === 0x45 && header[2] === 0xdf && header[3] === 0xa3) {
      return 'video/webm';
    }
    // ISO BMFF (MP4 / MOV / 3GP / HEIC / HEIF): offset 4..7 == "ftyp"
    if (
      header.length >= 12 &&
      header[4] === 0x66 &&
      header[5] === 0x74 &&
      header[6] === 0x79 &&
      header[7] === 0x70
    ) {
      const brand = String.fromCharCode(header[8], header[9], header[10], header[11]).toLowerCase();
      if (brand === 'heic' || brand === 'heix' || brand === 'hevc' || brand === 'hevx' || brand === 'mif1' || brand === 'msf1') {
        return 'image/heic';
      }
      if (brand === 'qt  ') {
        return 'video/quicktime';
      }
      if (brand.startsWith('3g')) {
        return 'video/3gpp';
      }
      return 'video/mp4';
    }
  } catch {
    return null;
  }
  return null;
}


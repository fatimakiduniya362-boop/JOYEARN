import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Camera,
  Video,
  RotateCcw,
  Sparkles,
  Download,
  CheckCircle2,
  AlertCircle,
  Play,
  Square,
  Pause,
  User,
  Share2,
  Volume2,
  Grid,
  RefreshCw,
  Sliders,
  Smile,
  Mic,
  Headphones,
  Zap,
  ZapOff,
  Sun,
  Wand2,
  Scissors,
  Palette,
  Crown,
  Bookmark,
  Settings,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import { AppUser } from '../types';
import { CommunitySafetyModal } from './CommunitySafetyModal';
import { VideoEditorModal } from './VideoEditorModal';
import { generateVideoThumbnail } from '../services/videoStorageService';
import { adMobManager } from '../services/adMobService';
import { ensureAuthenticatedFirebaseUser, waitForAuthReady } from '../services/googleAuth';
import { ChunkedUploadController } from '../services/platformApiService';
import { checkVlogContentSafety } from '../services/vlogService';
import { deleteStudioDraft, saveStudioDraft } from '../services/vlogStudioService';
import { acceptUgcTerms, hasAcceptedUgcTerms } from '../services/taskMarketplaceService';
import {
  VoiceFilterId,
  VOICE_FILTER_PRESETS,
  VoiceFilterPipeline,
  createVoiceFilterPipeline,
} from '../services/voiceFilterService';
import {
  CameraPermissionState,
  SelectedMediaMetadata,
  HardwareCameraCapabilities,
  detectCameraEnvironment,
  queryBrowserPermission,
  classifyCameraError,
  getSafeMediaFilename,
  formatFileSize,
  extractHardwareCapabilities,
  findMatchingCameraDevice,
  openNativeAndroidCameraBridge,
  hasLiveVideoTrack,
  stopMediaStreamTracks,
  getOptimalCameraCanvasDimensions,
  readPersistedCameraPermissionFlag,
  writePersistedCameraPermissionFlag,
  readPersistedMicPermissionFlag,
  writePersistedMicPermissionFlag,
  getNativeCameraPermissionBridgeStatus,
  getNativeMicPermissionBridgeStatus,
  openNativeAppSettings,
} from '../services/cameraPermissionService';
import {
  BEAUTY_PRESETS,
  MAKEUP_PRESETS,
  HIJAB_STYLES,
  CREATIVE_FILTERS,
  DEFAULT_BEAUTY_STATE,
  BeautyStudioState,
  BeautyPresetId,
  MakeupPresetId,
  HijabStyleId,
  CreativeFilterId,
  renderBeautyFrame,
} from '../services/aiBeautyEngine';
import {
  initFaceLandmarker,
  detectFaceLandmarksForVideoFrame,
  disposeFaceLandmarker,
  resetFaceTrackingCache,
  getFaceTrackerStatus,
} from '../services/faceLandmarkService';

interface CameraStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  seniorMode?: boolean;
  onEarnPoints: (points: number, reason: string) => void;
  onSetProfilePhoto?: (photoDataUrl: string) => void;
  currentUser?: AppUser | null;
  initialMode?: 'photo' | 'video';
  onRequireAuth?: () => void;
  onPublishVlog?: (
    vlog: {
      title: string;
      description?: string;
      category: string;
      entertainmentCategory?: string;
      videoUrl: string;
      duration: string;
      thumbnailUrl?: string;
      videoBlob?: Blob;
      vlogId?: string;
      existingUploadedVideoUrl?: string;
      existingStoragePath?: string;
      commentPrivacy?: 'public' | 'private';
      visibility?: 'public' | 'private' | 'unlisted';
      hashtags?: string[];
      captionsText?: string;
      uploadController?: ChunkedUploadController;
      onUploadStatusChange?: (
        status: 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error'
      ) => void;
    },
    onProgress?: (percent: number) => void
  ) => Promise<{
    success: boolean;
    error?: string;
    authRequired?: boolean;
    vlogId?: string;
    uploadedVideoUrl?: string;
    storagePath?: string;
  }> | void;
}

export interface StickerOption {
  id: string;
  label: string;
  emoji: string;
}

const STICKERS: StickerOption[] = [
  { id: 'scholar', label: 'JoyLearner', emoji: '🎓' },
  { id: 'star', label: '100% Verified', emoji: '⭐' },
  { id: 'rocket', label: 'Future Genius', emoji: '🚀' },
  { id: 'family', label: 'JoyEarn Family', emoji: '🌸' },
  { id: 'pakistan', label: 'Pak Pride', emoji: '🇵🇰' },
  { id: 'trophy', label: 'Champion', emoji: '🏆' },
];

const LIPSTICK_SHADES = ['#d9466f', '#ec4899', '#e11d48', '#be123c', '#9f4a54', '#b91c1c'];

type StudioDrawerTab = 'beauty' | 'makeup' | 'hijab' | 'filters' | 'voice' | 'stickers';

export const CameraStudioModal: React.FC<CameraStudioModalProps> = ({
  isOpen,
  onClose,
  seniorMode = false,
  onSetProfilePhoto,
  currentUser,
  initialMode = 'video',
  onRequireAuth,
  onPublishVlog,
}) => {
  const { light, success, warning, heavy, selection } = useHaptics();

  // Mode: 'photo' or 'video'
  const [mode, setMode] = useState<'photo' | 'video'>(initialMode);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  // Camera stream & permission states
  const envInfoRef = useRef(detectCameraEnvironment());
  const envInfo = envInfoRef.current;
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permissionState, setPermissionState] = useState<CameraPermissionState>('not_requested');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraErrorTitle, setCameraErrorTitle] = useState<string | null>(null);
  const [cameraSettingsGuidance, setCameraSettingsGuidance] = useState<string | null>(null);
  const [cameraErrorKind, setCameraErrorKind] = useState<
    'permission' | 'policy' | 'hardware' | 'unsupported' | null
  >(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showStalledHelper, setShowStalledHelper] = useState(false);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [hasAudioTrack, setHasAudioTrack] = useState(false);
  const [micDeniedWarning, setMicDeniedWarning] = useState(false);
  const [selectedMediaMeta, setSelectedMediaMeta] = useState<SelectedMediaMetadata | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  // Pro Hardware Controls: Flash/Torch, Exposure, Tap-to-Focus, Capabilities, Resolution
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [flashSupported, setFlashSupported] = useState(false);
  const [frontFillFlash, setFrontFillFlash] = useState(false);
  const [showExposureSlider, setShowExposureSlider] = useState(false);
  const [focusReticle, setFocusReticle] = useState<{ x: number; y: number } | null>(null);
  const [hardwareCaps, setHardwareCaps] = useState<HardwareCameraCapabilities | null>(null);
  const [resolutionPreset, setResolutionPreset] = useState<'720p' | '1080p' | '480p'>('720p');

  // AI Beauty Studio State (Beauty + Makeup + Hijab + Creative Filters + Stickers)
  const [beautyState, setBeautyState] = useState<BeautyStudioState>(DEFAULT_BEAUTY_STATE);
  const beautyStateRef = useRef<BeautyStudioState>(DEFAULT_BEAUTY_STATE);
  const [activeStudioTab, setActiveStudioTab] = useState<StudioDrawerTab>('beauty');
  const [showStudioDrawer, setShowStudioDrawer] = useState(true);
  const [showCustomMakeupSliders, setShowCustomMakeupSliders] = useState(false);
  const [faceLocked, setFaceLocked] = useState(false);
  const [faceTrackerReady, setFaceTrackerReady] = useState(false);

  useEffect(() => {
    beautyStateRef.current = beautyState;
  }, [beautyState]);

  // Voice Effect & Grid
  const [activeVoiceFilter, setActiveVoiceFilter] = useState<VoiceFilterId>('normal');
  const [isMonitoringVoice, setIsMonitoringVoice] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);

  // Community Safety Gate State
  const [hasAcknowledgedSafety, setHasAcknowledgedSafety] = useState(() => {
    try {
      return (
        hasAcceptedUgcTerms() ||
        localStorage.getItem('joyearn_camera_safety_acknowledged') === 'true'
      );
    } catch {
      return false;
    }
  });
  const [showSafetyGate, setShowSafetyGate] = useState(false);
  const [showGuidelinesViewer, setShowGuidelinesViewer] = useState(false);

  // Photo & Video Review States
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedThumbnailUrl, setRecordedThumbnailUrl] = useState<string>('');
  const [audioMeterLevel, setAudioMeterLevel] = useState(0);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Post-Recording Review -> Continue -> Clean 2-Field Upload Form (Video Title & Description)
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [commentPrivacy, setCommentPrivacy] = useState<'public' | 'private'>('public');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUploadPaused, setIsUploadPaused] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    'idle' | 'uploading' | 'paused' | 'processing' | 'ready' | 'cancelled' | 'error'
  >('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [activeDraftId, setActiveDraftId] = useState<string | undefined>(undefined);
  const [activeDraftBlobKey, setActiveDraftBlobKey] = useState<string | undefined>(undefined);
  const uploadControllerRef = useRef<ChunkedUploadController | null>(null);
  const publishLockRef = useRef(false);
  const pendingAuthRetryRef = useRef(false);
  const retryVlogIdRef = useRef<string | undefined>(undefined);
  const uploadedMediaCacheRef = useRef<{
    vlogId: string;
    videoUrl: string;
    storagePath?: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      void waitForAuthReady();
      try {
        setHasAcknowledgedSafety(
          hasAcceptedUgcTerms() ||
            localStorage.getItem('joyearn_camera_safety_acknowledged') === 'true'
        );
      } catch {}
      setMode(initialMode);
      setShowUploadForm(false);
      setPublishError(null);
      setUploadProgress(0);
      setIsPublishing(false);
      setIsUploadPaused(false);
      setUploadStatus('idle');
      setActiveDraftId(undefined);
      setActiveDraftBlobKey(undefined);
      publishLockRef.current = false;
      uploadControllerRef.current = null;
      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
    }
  }, [isOpen, initialMode]);

  // DOM & mutable lifecycle refs
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const beautyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const renderRafRef = useRef<number | null>(null);
  const latestLandmarksRef = useRef<NormalizedLandmark[] | null>(null);
  const lastDetectMsRef = useRef<number>(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const audioAnalyserRef = useRef<AnalyserNode | null>(null);
  const audioAnimFrameRef = useRef<number | null>(null);
  const voicePipelineRef = useRef<VoiceFilterPipeline | null>(null);
  const processedAudioDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const monitorGainRef = useRef<GainNode | null>(null);
  const activeVoiceFilterRef = useRef<VoiceFilterId>('normal');
  const isMonitoringVoiceRef = useRef<boolean>(false);

  const streamRef = useRef<MediaStream | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const cameraRequestIdRef = useRef<number>(0);
  const recordedUrlRef = useRef<string | null>(null);
  const recordingSecondsRef = useRef<number>(0);
  const activeDeviceIdRef = useRef<string | null>(null);
  const facingModeRef = useRef<'user' | 'environment'>(facingMode);
  const canvasCaptureStreamRef = useRef<MediaStream | null>(null);
  const resolutionPresetRef = useRef<'720p' | '1080p' | '480p'>(resolutionPreset);

  useEffect(() => {
    facingModeRef.current = facingMode;
  }, [facingMode]);

  useEffect(() => {
    resolutionPresetRef.current = resolutionPreset;
  }, [resolutionPreset]);

  const MAX_RECORDING_SECONDS = 60;

  const cleanupAudioPipeline = useCallback(() => {
    if (audioAnimFrameRef.current !== null) {
      cancelAnimationFrame(audioAnimFrameRef.current);
      audioAnimFrameRef.current = null;
    }
    if (voicePipelineRef.current) {
      voicePipelineRef.current.dispose();
      voicePipelineRef.current = null;
    }
    if (monitorGainRef.current) {
      try {
        monitorGainRef.current.disconnect();
      } catch {}
      monitorGainRef.current = null;
    }
    if (processedAudioDestRef.current) {
      try {
        processedAudioDestRef.current.disconnect();
      } catch {}
      processedAudioDestRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    audioAnalyserRef.current = null;
    setAudioMeterLevel(0);
  }, []);

  const stopRenderLoop = useCallback(() => {
    if (renderRafRef.current !== null) {
      cancelAnimationFrame(renderRafRef.current);
      renderRafRef.current = null;
    }
  }, []);

  const stopMediaResources = useCallback((): boolean => {
    stopRenderLoop();
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;

    cleanupAudioPipeline();

    if (canvasCaptureStreamRef.current) {
      stopMediaStreamTracks(canvasCaptureStreamRef.current);
      canvasCaptureStreamRef.current = null;
    }

    const stoppedActiveTracks = stopMediaStreamTracks(streamRef.current);
    streamRef.current = null;
    if (videoPreviewRef.current) {
      videoPreviewRef.current.srcObject = null;
    }
    activeDeviceIdRef.current = null;
    setStream(null);
    setHardwareCaps(null);
    setHasAudioTrack(false);
    setFlashEnabled(false);
    setFlashSupported(false);
    setFrontFillFlash(false);
    setIsVideoReady(false);
    setShowStalledHelper(false);
    return stoppedActiveTracks;
  }, [cleanupAudioPipeline, stopRenderLoop]);

  const attachStreamToVideoElement = useCallback(
    (videoEl: HTMLVideoElement | null, mediaStream: MediaStream | null) => {
      if (!videoEl || !mediaStream) return;
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.volume = 0;
      videoEl.playsInline = true;
      videoEl.setAttribute('muted', '');
      videoEl.setAttribute('playsinline', 'true');
      videoEl.setAttribute('webkit-playsinline', 'true');

      const videoTracks = mediaStream.getVideoTracks();
      const previewStream = videoTracks.length > 0 ? new MediaStream(videoTracks) : mediaStream;
      const currentObj = videoEl.srcObject as MediaStream | null;
      const currentTrackIds = currentObj
        ? currentObj
            .getVideoTracks()
            .map((t) => t.id)
            .join(',')
        : '';
      const nextTrackIds = previewStream
        .getVideoTracks()
        .map((t) => t.id)
        .join(',');

      if (currentTrackIds !== nextTrackIds || !currentObj) {
        videoEl.srcObject = previewStream;
      }
      videoEl.play().catch(() => {});
    },
    []
  );

  const setupAudioPipeline = useCallback(
    (mediaStream: MediaStream, requestId: number) => {
      const audioTrack = mediaStream.getAudioTracks()[0];
      if (!audioTrack || typeof window === 'undefined') return;

      cleanupAudioPipeline();

      try {
        const AudioContextClass =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return;

        const audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        const source = audioCtx.createMediaStreamSource(new MediaStream([audioTrack]));

        const pipeline = createVoiceFilterPipeline(audioCtx, activeVoiceFilterRef.current);
        const processedDest = audioCtx.createMediaStreamDestination();
        const monitorGain = audioCtx.createGain();
        monitorGain.gain.value = isMonitoringVoiceRef.current ? 0.85 : 0;

        source.connect(pipeline.input);
        pipeline.output.connect(analyser);
        pipeline.output.connect(processedDest);
        pipeline.output.connect(monitorGain);
        monitorGain.connect(audioCtx.destination);

        audioContextRef.current = audioCtx;
        audioAnalyserRef.current = analyser;
        voicePipelineRef.current = pipeline;
        processedAudioDestRef.current = processedDest;
        monitorGainRef.current = monitorGain;

        const buffer = new Uint8Array(analyser.frequencyBinCount);
        const checkLevel = () => {
          if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
          if (audioAnalyserRef.current) {
            audioAnalyserRef.current.getByteFrequencyData(buffer);
            let sum = 0;
            for (let i = 0; i < buffer.length; i++) sum += buffer[i];
            const avg = sum / buffer.length;
            setAudioMeterLevel(Math.min(100, Math.round((avg / 128) * 100)));
          }
          audioAnimFrameRef.current = requestAnimationFrame(checkLevel);
        };
        checkLevel();
      } catch (e) {
        console.warn('Audio processing/metering unavailable:', e);
      }
    },
    [cleanupAudioPipeline]
  );

  const revokeRecordedUrl = useCallback(() => {
    if (playbackVideoRef.current) {
      try {
        playbackVideoRef.current.pause();
        playbackVideoRef.current.removeAttribute('src');
        playbackVideoRef.current.load();
      } catch {}
    }
    if (recordedUrlRef.current && recordedUrlRef.current.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(recordedUrlRef.current);
      } catch {}
    }
    recordedUrlRef.current = null;
  }, []);

  // Track unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cameraRequestIdRef.current += 1;
      stopMediaResources();
      disposeFaceLandmarker();
      revokeRecordedUrl();
    };
  }, [stopMediaResources, revokeRecordedUrl]);

  // Initialize on-device MediaPipe FaceLandmarker when live camera preview is active
  useEffect(() => {
    if (!isOpen || cameraError || capturedPhotoUrl || recordedVideoUrl) return;
    let cancelled = false;
    initFaceLandmarker().then((lm) => {
      if (!cancelled && isMountedRef.current) {
        setFaceTrackerReady(Boolean(lm) || getFaceTrackerStatus() === 'ready');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, cameraError, capturedPhotoUrl, recordedVideoUrl]);

  // Continuous 30-60 FPS AI Beauty Canvas Compositor Loop (Live Preview + Video Recording Source)
  useEffect(() => {
    const isLiveStage =
      isOpen && !cameraError && !capturedPhotoUrl && !recordedVideoUrl && Boolean(stream);
    if (!isLiveStage) {
      stopRenderLoop();
      return;
    }

    const renderTick = (nowMs: number) => {
      if (!isMountedRef.current) return;
      const video = videoPreviewRef.current;
      const canvas = beautyCanvasRef.current;
      if (video && canvas && video.readyState >= 2 && video.videoWidth > 0) {
        const dims = getOptimalCameraCanvasDimensions(
          video.videoWidth,
          video.videoHeight,
          resolutionPresetRef.current
        );
        if (canvas.width !== dims.width || canvas.height !== dims.height) {
          canvas.width = dims.width;
          canvas.height = dims.height;
        }

        // Throttle face landmark detection to ~20Hz to keep battery & thermal budget low
        if (nowMs - lastDetectMsRef.current >= 48) {
          lastDetectMsRef.current = nowMs;
          const frame = detectFaceLandmarksForVideoFrame(video, nowMs);
          const hasLandmarks = Boolean(frame?.landmarks && frame.landmarks.length >= 468);
          latestLandmarksRef.current = frame?.landmarks || null;
          setFaceLocked((prev) => (prev !== hasLandmarks ? hasLandmarks : prev));
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderBeautyFrame({
            ctx,
            width: dims.width,
            height: dims.height,
            video,
            mirrored: facingModeRef.current === 'user',
            state: beautyStateRef.current,
            landmarks: latestLandmarksRef.current,
          });
          setIsVideoReady((prev) => (prev ? prev : true));
          setShowStalledHelper((prev) => (prev ? false : prev));
        }
      }
      renderRafRef.current = requestAnimationFrame(renderTick);
    };

    renderRafRef.current = requestAnimationFrame(renderTick);
    return () => stopRenderLoop();
  }, [isOpen, cameraError, capturedPhotoUrl, recordedVideoUrl, stream, stopRenderLoop]);

  const getUserMediaWithTimeout = (
    constraints: MediaStreamConstraints,
    timeoutMs = 12000
  ): Promise<MediaStream> => {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          const timeoutErr: any = new Error(
            'Camera permission prompt timed out. Please allow camera access or use Device Camera.'
          );
          timeoutErr.name = 'CameraTimeoutError';
          reject(timeoutErr);
        }
      }, timeoutMs);

      navigator.mediaDevices
        .getUserMedia(constraints)
        .then((s) => {
          if (settled) {
            s.getTracks().forEach((t) => {
              try {
                t.stop();
              } catch {}
            });
            return;
          }
          settled = true;
          clearTimeout(timer);
          resolve(s);
        })
        .catch((err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(err);
        });
    });
  };

  // Start or restart real camera stream with adaptive 720p -> 480p fallback
  const startCamera = useCallback(
    async (
      facing: 'user' | 'environment',
      withAudio: boolean = false,
      preferredDeviceId?: string,
      fromUserGesture: boolean = false
    ) => {
      const requestId = ++cameraRequestIdRef.current;
      setIsInitializing(true);
      setPermissionState('requesting');
      setCameraError(null);
      setCameraErrorTitle(null);
      setCameraSettingsGuidance(null);
      setCameraErrorKind(null);
      setMicDeniedWarning(false);
      setIsVideoReady(false);
      setShowStalledHelper(false);
      resetFaceTrackingCache();

      const hadActiveTracks = stopMediaResources();

      if (hadActiveTracks) {
        await new Promise((r) => setTimeout(r, 180));
        if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
      }

      if (!envInfo.hasGetUserMedia || !envInfo.isSecureContext) {
        setIsInitializing(false);
        setPermissionState('unsupported_browser');
        setCameraErrorKind('unsupported');
        setCameraErrorTitle(
          !envInfo.isSecureContext ? 'HTTPS Required for Live Camera' : 'Unsupported Browser'
        );
        const insecureHint = !envInfo.isSecureContext
          ? 'Live camera preview requires a secure HTTPS connection.'
          : 'Live browser camera preview is not supported in this browser.';
        setCameraError(
          `${insecureHint} Use "Open Device Camera (Native)" below to record with your system camera.`
        );
        return;
      }

      let policyBlocked = false;
      try {
        const docAny = document as any;
        const policyAllowsCamera =
          docAny?.permissionsPolicy?.allowsFeature?.('camera') ??
          docAny?.featurePolicy?.allowsFeature?.('camera') ??
          true;
        if (policyAllowsCamera === false) {
          policyBlocked = true;
        }
      } catch {}

      if (policyBlocked) {
        const classified = classifyCameraError(null, {
          env: envInfo,
          browserPermState: 'denied',
          policyBlocked: true,
        });
        setIsInitializing(false);
        setPermissionState(classified.state);
        setCameraErrorKind('policy');
        setCameraErrorTitle(classified.title);
        setCameraError(classified.message);
        setCameraSettingsGuidance(classified.settingsGuidance || null);
        return;
      }

      const nativePermStatus = getNativeCameraPermissionBridgeStatus();
      const persistedPermFlag = readPersistedCameraPermissionFlag();
      const browserPermState = await queryBrowserPermission('camera');
      if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;

      const isExplicitlyGranted =
        nativePermStatus === 'granted' || browserPermState === 'granted';
      if (isExplicitlyGranted) {
        writePersistedCameraPermissionFlag('granted');
      }

      const isPermanentlyBlocked =
        !isExplicitlyGranted &&
        (nativePermStatus === 'permanently_blocked' ||
          browserPermState === 'denied' ||
          persistedPermFlag === 'permanently_blocked');

      const isPreviouslyDenied =
        !isExplicitlyGranted &&
        (isPermanentlyBlocked ||
          nativePermStatus === 'denied' ||
          persistedPermFlag === 'denied');

      // Guard against OS/browser permission prompt loops:
      // 1) Never call getUserMedia automatically when previously denied or permanently blocked.
      // 2) Even on user tap, if OS/browser marked permission permanently_blocked, guide straight to App Settings.
      if (isPermanentlyBlocked || (!fromUserGesture && isPreviouslyDenied)) {
        const classified = classifyCameraError(
          { name: 'NotAllowedError' },
          {
            env: envInfo,
            browserPermState: isPermanentlyBlocked ? 'denied' : 'prompt',
          }
        );
        setIsInitializing(false);
        setPermissionState(isPermanentlyBlocked ? 'permanently_blocked' : 'denied');
        setCameraErrorKind('permission');
        setCameraErrorTitle(classified.title);
        setCameraError(classified.message);
        setCameraSettingsGuidance(classified.settingsGuidance || null);
        return;
      }

      const targetDims =
        resolutionPresetRef.current === '1080p'
          ? { w: 1920, h: 1080 }
          : resolutionPresetRef.current === '480p'
          ? { w: 854, h: 480 }
          : { w: 1280, h: 720 };

      const baseVideoAttempts: MediaTrackConstraints[] = preferredDeviceId
        ? [
            {
              deviceId: { exact: preferredDeviceId },
              width: { ideal: targetDims.w },
              height: { ideal: targetDims.h },
              frameRate: { ideal: 30, max: 60 },
            },
            { deviceId: { exact: preferredDeviceId }, width: { ideal: 854 }, height: { ideal: 480 } },
            { deviceId: { exact: preferredDeviceId } },
            { facingMode: { ideal: facing } },
          ]
        : [
            {
              facingMode: { exact: facing },
              width: { ideal: targetDims.w },
              height: { ideal: targetDims.h },
              frameRate: { ideal: 30, max: 60 },
            },
            {
              facingMode: { ideal: facing },
              width: { ideal: targetDims.w },
              height: { ideal: targetDims.h },
              frameRate: { ideal: 30 },
            },
            { facingMode: { ideal: facing }, width: { ideal: 854 }, height: { ideal: 480 } },
            { facingMode: { ideal: facing } },
          ];

      const videoOnlyAttempts: MediaStreamConstraints[] = [
        ...baseVideoAttempts.map((v) => ({ video: v, audio: false })),
        { video: true, audio: false },
      ];

      const constraintAttempts: MediaStreamConstraints[] = withAudio
        ? [
            ...baseVideoAttempts.map((v) => ({ video: v, audio: true })),
            { video: true, audio: true },
            ...videoOnlyAttempts,
          ]
        : videoOnlyAttempts;

      const tryAcquireStream = async (): Promise<{
        stream: MediaStream;
        audioDeniedFallback: boolean;
      }> => {
        let lastError: any = null;
        let audioFailedEarlier = false;

        for (const constraints of constraintAttempts) {
          try {
            const acquired = await getUserMediaWithTimeout(constraints, 12000);
            return {
              stream: acquired,
              audioDeniedFallback: Boolean(withAudio && !constraints.audio && audioFailedEarlier),
            };
          } catch (err: any) {
            lastError = err;
            if (constraints.audio) {
              audioFailedEarlier = true;
            }
            const errName = err?.name;
            if (errName === 'CameraTimeoutError') {
              throw err;
            }
            const isPermissionDenied =
              errName === 'NotAllowedError' || errName === 'PermissionDeniedError';
            if (isPermissionDenied && !constraints.audio) {
              throw err;
            }
          }
        }

        throw lastError || new Error('Unable to access camera device.');
      };

      try {
        let result: { stream: MediaStream; audioDeniedFallback: boolean };
        try {
          result = await tryAcquireStream();
        } catch (firstErr: any) {
          if (firstErr?.name === 'NotReadableError' || firstErr?.name === 'AbortError') {
            await new Promise((r) => setTimeout(r, 380));
            if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
            result = await tryAcquireStream();
          } else {
            throw firstErr;
          }
        }

        const { stream: mediaStream, audioDeniedFallback } = result;

        if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        const primaryVideoTrack = mediaStream.getVideoTracks()[0];
        let enumeratedVideoDevices: MediaDeviceInfo[] = [];
        try {
          if (navigator.mediaDevices.enumerateDevices) {
            const devices = await navigator.mediaDevices.enumerateDevices();
            if (isMountedRef.current && requestId === cameraRequestIdRef.current) {
              enumeratedVideoDevices = devices.filter((d) => d.kind === 'videoinput');
              setVideoDevices(enumeratedVideoDevices);
            }
          }
        } catch {}

        if (primaryVideoTrack) {
          const hwCaps = extractHardwareCapabilities(primaryVideoTrack, enumeratedVideoDevices);
          activeDeviceIdRef.current = hwCaps.deviceId || null;
          setHardwareCaps(hwCaps);
          setFlashSupported(hwCaps.hasTorch);

          // Listen for hardware disconnect / OS revocation & unmute recovery cleanly
          primaryVideoTrack.addEventListener('ended', () => {
            if (!isMountedRef.current || streamRef.current !== mediaStream) return;
            setIsVideoReady(false);
            setCameraErrorKind('hardware');
            setCameraErrorTitle('Camera Hardware Disconnected');
            setCameraError('Your camera stream ended or was claimed by another app. Tap Retry to reconnect.');
          });
          primaryVideoTrack.addEventListener('unmute', () => {
            if (!isMountedRef.current || streamRef.current !== mediaStream) return;
            if (videoPreviewRef.current) {
              attachStreamToVideoElement(videoPreviewRef.current, mediaStream);
            }
          });
        }

        const liveAudio = mediaStream.getAudioTracks().some((t) => t.readyState === 'live');
        setHasAudioTrack(liveAudio);

        streamRef.current = mediaStream;
        setStream(mediaStream);
        writePersistedCameraPermissionFlag('granted');
        setPermissionState(audioDeniedFallback ? 'microphone_unavailable' : 'granted');
        attachStreamToVideoElement(videoPreviewRef.current, mediaStream);

        if (audioDeniedFallback) {
          setMicDeniedWarning(true);
          setFeedbackNotice(
            'Camera ready, but microphone permission was denied. Video will record without audio until microphone is allowed.'
          );
        } else {
          setMicDeniedWarning(false);
        }

        setupAudioPipeline(mediaStream, requestId);
      } catch (err: any) {
        if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
        console.warn('Camera error:', err);
        const refreshedPermState = await queryBrowserPermission('camera');
        if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;

        const errName = (err as { name?: string } | null)?.name || '';
        const errLower = String((err as { message?: string } | null)?.message || '').toLowerCase();
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          const priorFlag = readPersistedCameraPermissionFlag();
          const nativeAfterFail = getNativeCameraPermissionBridgeStatus();
          const shouldMarkBlocked =
            nativeAfterFail === 'permanently_blocked' ||
            refreshedPermState === 'denied' ||
            priorFlag === 'denied' ||
            priorFlag === 'permanently_blocked' ||
            errLower.includes('dismissed');
          writePersistedCameraPermissionFlag(shouldMarkBlocked ? 'permanently_blocked' : 'denied');
        }

        const classified = classifyCameraError(err, {
          env: envInfo,
          browserPermState: refreshedPermState,
        });

        setPermissionState(classified.state);
        setCameraErrorTitle(classified.title);
        setCameraError(classified.message);
        setCameraSettingsGuidance(classified.settingsGuidance || null);

        if (classified.state === 'denied' || classified.state === 'permanently_blocked') {
          setCameraErrorKind('permission');
        } else if (classified.state === 'camera_unavailable' || classified.state === 'init_failed') {
          setCameraErrorKind('hardware');
        } else {
          setCameraErrorKind('unsupported');
        }
      } finally {
        if (isMountedRef.current && requestId === cameraRequestIdRef.current) {
          setIsInitializing(false);
        }
      }
    },
    [stopMediaResources, attachStreamToVideoElement, setupAudioPipeline, envInfo]
  );

  const attachAudioToExistingStream = useCallback(
    async (allowPromptIfNeeded: boolean = true): Promise<boolean> => {
      const existingStream = streamRef.current;
      if (!existingStream) return false;
      if (existingStream.getAudioTracks().some((t) => t.readyState === 'live')) {
        return true;
      }
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return false;

      const nativeMic = getNativeMicPermissionBridgeStatus();
      const persistedMic = readPersistedMicPermissionFlag();
      const browserMic = await queryBrowserPermission('microphone');
      if (!isMountedRef.current || streamRef.current !== existingStream) return false;

      const isMicBlocked =
        nativeMic === 'permanently_blocked' ||
        browserMic === 'denied' ||
        persistedMic === 'permanently_blocked';
      const isMicDeniedEarlier =
        isMicBlocked || nativeMic === 'denied' || persistedMic === 'denied';

      if (isMicBlocked || (!allowPromptIfNeeded && isMicDeniedEarlier)) {
        setHasAudioTrack(false);
        setMicDeniedWarning(true);
        setFeedbackNotice(
          'Microphone permission is blocked in Settings — video will record without audio.'
        );
        return false;
      }

      try {
        const audioStream = await getUserMediaWithTimeout({ audio: true }, 8000);
        if (!isMountedRef.current || streamRef.current !== existingStream) {
          audioStream.getTracks().forEach((t) => t.stop());
          return false;
        }
        audioStream.getAudioTracks().forEach((track) => {
          existingStream.addTrack(track);
        });
        writePersistedMicPermissionFlag('granted');
        setHasAudioTrack(true);
        setMicDeniedWarning(false);
        setupAudioPipeline(existingStream, cameraRequestIdRef.current);
        return true;
      } catch (err: unknown) {
        const errName = (err as { name?: string } | null)?.name || '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          const priorMic = readPersistedMicPermissionFlag();
          const refreshedMic = await queryBrowserPermission('microphone');
          const shouldMarkBlocked =
            refreshedMic === 'denied' ||
            priorMic === 'denied' ||
            priorMic === 'permanently_blocked';
          writePersistedMicPermissionFlag(shouldMarkBlocked ? 'permanently_blocked' : 'denied');
        }
        setHasAudioTrack(false);
        setMicDeniedWarning(true);
        setFeedbackNotice(
          'Microphone denied — recording video without audio. Enable microphone in Settings for sound.'
        );
        return false;
      }
    },
    [setupAudioPipeline]
  );

  const handleConfirmSafetyGate = () => {
    setHasAcknowledgedSafety(true);
    setShowSafetyGate(false);
    acceptUgcTerms();
    try {
      localStorage.setItem('joyearn_camera_safety_acknowledged', 'true');
    } catch {}
    startCamera(facingMode, false);
  };

  const handleCancelSafetyGate = () => {
    setShowSafetyGate(false);
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      if (!capturedPhotoUrl && !recordedVideoUrl) {
        // Request ONLY CAMERA permission on open; Microphone is requested only when Video recording starts
        startCamera(facingMode, false, undefined, false);
      }
      setIsRecording(false);
      setIsPaused(false);
      setPlaybackError(null);
      setFeedbackNotice(null);
    } else {
      cameraRequestIdRef.current += 1;
      setShowSafetyGate(false);
      setIsEditorOpen(false);
      setShowUploadForm(false);
      isMonitoringVoiceRef.current = false;
      setIsMonitoringVoice(false);
      stopMediaResources();
      if (playbackVideoRef.current) {
        try {
          playbackVideoRef.current.pause();
        } catch {}
      }
      disposeFaceLandmarker();
      setIsRecording(false);
      setIsPaused(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Background/foreground lifecycle + Android native permission change recovery (loop-free)
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    const winRecord = window as unknown as Record<string, unknown>;
    winRecord.__joyearnOnNativePermissionChange = (
      nativeCamState: string,
      nativeMicState?: string
    ) => {
      if (!isMountedRef.current) return;
      if (
        nativeMicState === 'granted' ||
        nativeMicState === 'denied' ||
        nativeMicState === 'permanently_blocked'
      ) {
        writePersistedMicPermissionFlag(nativeMicState);
        if (nativeMicState === 'granted') {
          setMicDeniedWarning(false);
        }
      }
      if (nativeCamState === 'granted') {
        writePersistedCameraPermissionFlag('granted');
        if (
          !capturedPhotoUrl &&
          !recordedVideoUrl &&
          (!streamRef.current || !hasLiveVideoTrack(streamRef.current))
        ) {
          startCamera(facingMode, false, undefined, false);
        }
      } else if (nativeCamState === 'permanently_blocked' || nativeCamState === 'denied') {
        writePersistedCameraPermissionFlag(nativeCamState);
        setPermissionState(nativeCamState);
      }
    };

    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'hidden') {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          try {
            mediaRecorderRef.current.stop();
          } catch {}
        }
        stopMediaResources();
        return;
      }

      if (!capturedPhotoUrl && !recordedVideoUrl && !isInitializing) {
        const perm = await queryBrowserPermission('camera');
        if (!isMountedRef.current) return;
        if (
          perm === 'granted' &&
          (!streamRef.current ||
            !streamRef.current.getVideoTracks().some((t) => t.readyState === 'live'))
        ) {
          writePersistedCameraPermissionFlag('granted');
          startCamera(facingMode, false, undefined, false);
        } else if (perm === 'denied') {
          const nativeAfterFocus = getNativeCameraPermissionBridgeStatus();
          const persistedAfterFocus = readPersistedCameraPermissionFlag();
          const nextPermState =
            nativeAfterFocus === 'permanently_blocked' ||
            persistedAfterFocus === 'permanently_blocked'
              ? 'permanently_blocked'
              : 'denied';
          setPermissionState(nextPermState);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      delete winRecord.__joyearnOnNativePermissionChange;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [
    isOpen,
    capturedPhotoUrl,
    recordedVideoUrl,
    isInitializing,
    facingMode,
    stopMediaResources,
    startCamera,
  ]);

  useEffect(() => {
    if (
      isOpen &&
      !isInitializing &&
      stream &&
      !capturedPhotoUrl &&
      !recordedVideoUrl &&
      !cameraError &&
      permissionState !== 'denied' &&
      permissionState !== 'permanently_blocked' &&
      permissionState !== 'unsupported_browser'
    ) {
      const hasLiveVideo = stream.getVideoTracks().some((t) => t.readyState === 'live');
      if (!hasLiveVideo) {
        startCamera(facingMode, false, undefined, false);
        return;
      }
      if (videoPreviewRef.current) {
        attachStreamToVideoElement(videoPreviewRef.current, stream);
      }
    }
  }, [
    isOpen,
    isInitializing,
    stream,
    capturedPhotoUrl,
    recordedVideoUrl,
    cameraError,
    permissionState,
    attachStreamToVideoElement,
    startCamera,
    facingMode,
  ]);

  useEffect(() => {
    if (
      !isOpen ||
      !stream ||
      isInitializing ||
      isVideoReady ||
      cameraError ||
      capturedPhotoUrl ||
      recordedVideoUrl
    ) {
      setShowStalledHelper(false);
      return;
    }
    const timer = setTimeout(() => {
      const v = videoPreviewRef.current;
      if (!v || v.videoWidth === 0 || v.readyState < 2) {
        setShowStalledHelper(true);
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [
    isOpen,
    stream,
    isInitializing,
    isVideoReady,
    cameraError,
    capturedPhotoUrl,
    recordedVideoUrl,
  ]);

  // Hot-plug camera / microphone listener while modal is open
  useEffect(() => {
    if (!isOpen || typeof navigator === 'undefined' || !navigator.mediaDevices?.addEventListener) return;
    const refreshDevices = async () => {
      try {
        const list = await navigator.mediaDevices.enumerateDevices();
        if (isMountedRef.current) {
          setVideoDevices(list.filter((d) => d.kind === 'videoinput'));
        }
      } catch {}
    };
    navigator.mediaDevices.addEventListener('devicechange', refreshDevices);
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', refreshDevices);
    };
  }, [isOpen]);

  // Listen for Native Android CameraX bridge callback
  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as unknown as Record<string, unknown>).__joyearnOnNativeMediaCaptured = (
      dataUrl: string,
      mimeType: string
    ) => {
      if (!isMountedRef.current || !dataUrl) return;
      if (mimeType.startsWith('image/')) {
        setCameraError(null);
        setCapturedPhotoUrl(dataUrl);
        setSelectedMediaMeta({
          name: getSafeMediaFilename('photo', mimeType),
          sizeBytes: 0,
          sizeLabel: 'Native Photo',
          mimeType,
          kind: 'photo',
        });
        setFeedbackNotice('Photo captured! Review, save, or retake.');
      } else {
        fetch(dataUrl)
          .then((r) => r.blob())
          .then(async (blob) => {
            if (!isMountedRef.current) return;
            revokeRecordedUrl();
            const objUrl = URL.createObjectURL(blob);
            recordedUrlRef.current = objUrl;
            setCameraError(null);
            setShowUploadForm(false);
            setRecordedBlob(blob);
            setRecordedVideoUrl(objUrl);
            setSelectedMediaMeta({
              name: getSafeMediaFilename('video', blob.type || mimeType),
              sizeBytes: blob.size,
              sizeLabel: formatFileSize(blob.size),
              mimeType: blob.type || mimeType || 'video/mp4',
              kind: 'video',
            });
            try {
              const thumb = await generateVideoThumbnail(blob);
              if (thumb && isMountedRef.current) setRecordedThumbnailUrl(thumb);
            } catch {}
            setFeedbackNotice(`Video captured (${formatFileSize(blob.size)})! Preview or Continue.`);
          })
          .catch(() => {
            if (isMountedRef.current) {
              setFeedbackNotice('Could not read captured video from device camera.');
            }
          });
      }
    };
    return () => {
      delete (window as unknown as Record<string, unknown>).__joyearnOnNativeMediaCaptured;
    };
  }, [revokeRecordedUrl]);

  // STRICT CAMERA ONLY: Opens Native Android CameraX when bridge exists, or restarts WebRTC camera (NEVER opens Gallery)
  const triggerNativeDeviceCamera = useCallback(() => {
    soundService.playClick();
    if (openNativeAndroidCameraBridge(mode, facingMode)) {
      return;
    }
    startCamera(facingMode, false, undefined, true);
  }, [mode, facingMode, startCamera]);

  // Flip camera front/rear cleanly using matched physical device or exact facingMode
  const handleToggleCamera = () => {
    soundService.playClick();
    selection();
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);

    const matched = findMatchingCameraDevice(
      videoDevices,
      nextFacing,
      activeDeviceIdRef.current
    );
    if (matched) {
      startCamera(nextFacing, false, matched.deviceId, true);
      return;
    }

    if (
      videoDevices.length === 1 &&
      streamRef.current?.getVideoTracks().some((t) => t.readyState === 'live')
    ) {
      setFeedbackNotice('Only 1 camera hardware lens detected (mirror view toggled).');
      return;
    }

    startCamera(nextFacing, false, undefined, true);
  };

  // Cycle Hardware Resolution Preset (480p -> 720p -> 1080p)
  const handleCycleResolution = () => {
    soundService.playClick();
    selection();
    const nextPreset: '480p' | '720p' | '1080p' =
      resolutionPreset === '720p' ? '1080p' : resolutionPreset === '1080p' ? '480p' : '720p';
    setResolutionPreset(nextPreset);
    resolutionPresetRef.current = nextPreset;
    startCamera(facingMode, false, activeDeviceIdRef.current || undefined, true);
  };

  // Toggle Rear Hardware Torch Flash or Front Screen Softlight Flash
  const handleToggleFlash = async () => {
    soundService.playClick();
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && flashSupported) {
      const nextFlash = !flashEnabled;
      try {
        await track.applyConstraints({
          advanced: [{ torch: nextFlash } as MediaTrackConstraintSet],
        });
        setFlashEnabled(nextFlash);
        setFrontFillFlash(false);
        return;
      } catch {
        setFeedbackNotice('Could not toggle hardware torch on this lens.');
        return;
      }
    }

    if (facingMode === 'user') {
      const nextFront = !frontFillFlash;
      setFrontFillFlash(nextFront);
      setFlashEnabled(nextFront);
      return;
    }

    setFeedbackNotice('Hardware flash torch is not exposed on this camera lens.');
  };

  // Tap-to-Focus with visual reticle + real hardware focusMode constraint
  const handleTapToFocus = async (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
    const yPct = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / rect.height));
    setFocusReticle({ x: xPct * 100, y: yPct * 100 });
    setTimeout(() => setFocusReticle(null), 950);

    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !hardwareCaps?.hasFocusMode) return;
    const focusTargetMode = hardwareCaps.focusModes.includes('single-shot')
      ? 'single-shot'
      : hardwareCaps.focusModes.includes('continuous')
      ? 'continuous'
      : null;
    if (!focusTargetMode) return;
    try {
      await track.applyConstraints({
        advanced: [
          {
            focusMode: focusTargetMode,
            pointsOfInterest: [{ x: xPct, y: yPct }],
          } as unknown as MediaTrackConstraintSet,
        ],
      });
    } catch {
      // Camera lens manages focus autonomously
    }
  };

  // Cycle Zoom (uses hardware optical/sensor zoom when supported + seamless digital compositor)
  const handleCycleZoom = async () => {
    soundService.playClick();
    selection();
    const nextZoom = beautyState.zoomLevel < 1.3 ? 1.5 : beautyState.zoomLevel < 1.8 ? 2 : 1;
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && hardwareCaps?.hasZoom) {
      const clampedHw = Math.max(
        hardwareCaps.zoomMin,
        Math.min(hardwareCaps.zoomMax, nextZoom)
      );
      try {
        await track.applyConstraints({
          advanced: [{ zoom: clampedHw } as unknown as MediaTrackConstraintSet],
        });
        // Keep software zoom at 1 when hardware lens performs the optical zoom cleanly
        setBeautyState((prev) => ({ ...prev, zoomLevel: nextZoom }));
        return;
      } catch {
        // Fallback to compositor zoom below
      }
    }
    setBeautyState((prev) => ({ ...prev, zoomLevel: nextZoom }));
  };

  // Apply real sensor exposureCompensation when lens exposes it + software exposure bias
  const handleExposureChange = async (bias: number) => {
    setBeautyState((p) => ({ ...p, exposureBias: bias }));
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && hardwareCaps?.hasExposure) {
      const ratio = bias / 30; // -1..1
      const hwExp =
        ratio >= 0
          ? ratio * hardwareCaps.exposureMax
          : Math.abs(ratio) * hardwareCaps.exposureMin;
      try {
        await track.applyConstraints({
          advanced: [{ exposureCompensation: hwExp } as unknown as MediaTrackConstraintSet],
        });
      } catch {}
    }
  };

  // Voice filters
  const handleSelectVoiceFilter = (filterId: VoiceFilterId) => {
    soundService.playClick();
    selection();
    setActiveVoiceFilter(filterId);
    activeVoiceFilterRef.current = filterId;
    if (voicePipelineRef.current) {
      voicePipelineRef.current.setFilter(filterId);
    }
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => {});
    }
  };

  const handleToggleVoiceMonitor = () => {
    soundService.playClick();
    light();
    const hasAudio = (streamRef.current?.getAudioTracks().length ?? 0) > 0;
    if (!hasAudio) {
      warning();
      setFeedbackNotice('Microphone access is required to preview voice filters.');
      return;
    }
    const next = !isMonitoringVoiceRef.current;
    isMonitoringVoiceRef.current = next;
    setIsMonitoringVoice(next);
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => {});
    }
    if (monitorGainRef.current && audioContextRef.current) {
      monitorGainRef.current.gain.setTargetAtTime(
        next ? 0.85 : 0,
        audioContextRef.current.currentTime,
        0.02
      );
    }
  };

  // Capture Photo directly from the AI Beauty Compositor Canvas
  const handleCapturePhoto = () => {
    const video = videoPreviewRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      warning();
      setFeedbackNotice('Camera feed is still warming up. Please wait a moment and try again.');
      return;
    }

    soundService.playClick();
    heavy();
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 220);

    const outCanvas = document.createElement('canvas');
    const sourceCanvas = beautyCanvasRef.current;
    if (sourceCanvas && sourceCanvas.width > 0 && sourceCanvas.height > 0) {
      const dims = getOptimalCameraCanvasDimensions(
        video.videoWidth,
        video.videoHeight,
        resolutionPresetRef.current
      );
      outCanvas.width = dims.width;
      outCanvas.height = dims.height;
      const ctx = outCanvas.getContext('2d');
      if (!ctx) return;
      renderBeautyFrame({
        ctx,
        width: outCanvas.width,
        height: outCanvas.height,
        video,
        mirrored: facingMode === 'user',
        state: beautyState,
        landmarks: latestLandmarksRef.current,
      });
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.fillText('📸 JoyEarn Studio', Math.max(20, outCanvas.width - 195), outCanvas.height - 28);
    } else {
      outCanvas.width = video.videoWidth || 1280;
      outCanvas.height = video.videoHeight || 720;
      const ctx = outCanvas.getContext('2d');
      if (!ctx) return;
      if (facingMode === 'user') {
        ctx.translate(outCanvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, outCanvas.width, outCanvas.height);
    }

    const dataUrl = outCanvas.toDataURL('image/jpeg', 0.92);
    setCapturedPhotoUrl(dataUrl);
    setFeedbackNotice('Photo captured! Review, save, or retake.');
    soundService.playCoin();
    success();
  };

  // Stop Recording
  const handleStopRecording = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      soundService.playClick();
      try {
        recorder.stop();
      } catch (err) {
        console.warn('Error stopping MediaRecorder:', err);
      }
    }
  }, []);

  // Start Recording (requests Microphone ONLY here on record start, and records Beauty Canvas + Voice Audio!)
  const handleStartRecording = async () => {
    if (isRecording || (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive')) {
      return;
    }

    const activeStream = streamRef.current || stream;
    if (!activeStream || !activeStream.getVideoTracks().some((t) => t.readyState === 'live')) {
      warning();
      setFeedbackNotice('Camera stream is not ready yet.');
      return;
    }

    if (typeof MediaRecorder === 'undefined') {
      warning();
      setPermissionState('unsupported_browser');
      setCameraError(
        envInfo.hasNativeAndroidBridge
          ? 'Browser video recording unavailable. Tap "Open Device Camera (Native)" below.'
          : 'Video recording is not supported in this browser profile. Tap Retry or try Chrome/Safari.'
      );
      return;
    }

    // Request Microphone permission ONLY when user starts video recording with audio
    if (activeStream.getAudioTracks().length === 0) {
      await attachAudioToExistingStream(true);
      if (!isMountedRef.current) return;
    }

    soundService.playClick();
    heavy();

    recordedChunksRef.current = [];
    recordingSecondsRef.current = 0;
    setRecordingSeconds(0);
    setShowUploadForm(false);
    setIsPaused(false);
    setRecordedThumbnailUrl('');

    const mimeTypes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4',
    ];
    let selectedMimeType = '';
    for (const type of mimeTypes) {
      try {
        if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)) {
          selectedMimeType = type;
          break;
        }
      } catch {}
    }

    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      await Promise.race([
        audioContextRef.current.resume().catch(() => {}),
        new Promise((r) => setTimeout(r, 200)),
      ]);
    }

    // Build filtered video track from Beauty Canvas (falls back to raw video track if unavailable)
    let videoTracksToRecord = activeStream.getVideoTracks();
    const canvas = beautyCanvasRef.current;
    if (canvas && typeof canvas.captureStream === 'function') {
      try {
        if (canvasCaptureStreamRef.current) {
          canvasCaptureStreamRef.current.getTracks().forEach((t) => {
            try {
              t.stop();
            } catch {}
          });
        }
        const canvasStream = canvas.captureStream(30);
        const canvasVideoTracks = canvasStream.getVideoTracks();
        if (canvasVideoTracks.length > 0 && canvasVideoTracks[0].readyState === 'live') {
          canvasCaptureStreamRef.current = canvasStream;
          videoTracksToRecord = canvasVideoTracks;
        }
      } catch {
        // Fallback to raw activeStream video track cleanly
      }
    }

    const processedAudioTracks = processedAudioDestRef.current?.stream.getAudioTracks() || [];
    const rawAudioTracks = activeStream.getAudioTracks();
    const audioTracksToRecord = processedAudioTracks.some((t) => t.readyState === 'live')
      ? processedAudioTracks
      : rawAudioTracks;

    const recordingStream = new MediaStream([...videoTracksToRecord, ...audioTracksToRecord]);

    try {
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(
          recordingStream,
          selectedMimeType
            ? { mimeType: selectedMimeType, videoBitsPerSecond: 2_600_000 }
            : undefined
        );
      } catch (primaryErr) {
        if (recordingStream !== activeStream) {
          recorder = new MediaRecorder(
            activeStream,
            selectedMimeType ? { mimeType: selectedMimeType } : undefined
          );
        } else {
          throw primaryErr;
        }
      }

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
        if (canvasCaptureStreamRef.current) {
          canvasCaptureStreamRef.current.getTracks().forEach((t) => {
            try {
              t.stop();
            } catch {}
          });
          canvasCaptureStreamRef.current = null;
        }
        mediaRecorderRef.current = null;
        setIsRecording(false);
        setIsPaused(false);

        if (!isMountedRef.current) return;

        const finalBlob = new Blob(recordedChunksRef.current, {
          type: selectedMimeType || recorder.mimeType || 'video/webm',
        });

        if (finalBlob.size === 0) {
          warning();
          setFeedbackNotice('Recording was too short. Please hold Record for at least 1 second.');
          return;
        }

        revokeRecordedUrl();
        const videoUrl = URL.createObjectURL(finalBlob);
        recordedUrlRef.current = videoUrl;
        retryVlogIdRef.current = undefined;
        uploadedMediaCacheRef.current = null;
        setActiveDraftId(undefined);
        setActiveDraftBlobKey(undefined);
        setRecordedBlob(finalBlob);
        setRecordedVideoUrl(videoUrl);
        setPlaybackError(null);
        setSelectedMediaMeta({
          name: getSafeMediaFilename('video', finalBlob.type),
          sizeBytes: finalBlob.size,
          sizeLabel: formatFileSize(finalBlob.size),
          mimeType: finalBlob.type || 'video/webm',
          kind: 'video',
        });

        // Auto-extract real thumbnail for clean feed preview
        try {
          const thumb = await generateVideoThumbnail(finalBlob);
          if (thumb && isMountedRef.current) setRecordedThumbnailUrl(thumb);
        } catch {}

        setFeedbackNotice(
          hasAudioTrack
            ? 'Video recorded! Review, edit, or post to the feed.'
            : 'Video recorded without microphone audio. Ready to review or post.'
        );
        soundService.playFanfare();
        success();
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);

      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          const next = prev + 1;
          recordingSecondsRef.current = next;
          if (next >= MAX_RECORDING_SECONDS) {
            handleStopRecording();
            return MAX_RECORDING_SECONDS;
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      console.error('Failed to start MediaRecorder:', err);
      warning();
      setCameraError(
        'Recording not supported on this browser profile. Use Device Camera instead.'
      );
    }
  };

  const handleCancelRecording = () => {
    soundService.playClick();
    warning();
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      try {
        recorder.stop();
      } catch {}
    }
    if (canvasCaptureStreamRef.current) {
      canvasCaptureStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {}
      });
      canvasCaptureStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    recordedChunksRef.current = [];
    setIsRecording(false);
    setIsPaused(false);
    recordingSecondsRef.current = 0;
    setRecordingSeconds(0);
    setFeedbackNotice('Recording canceled.');
  };

  const handleTogglePause = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive' || !envInfo.supportsPauseResume) return;
    soundService.playClick();
    light();

    try {
      if (recorder.state === 'paused') {
        recorder.resume();
        setIsPaused(false);
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = setInterval(() => {
          setRecordingSeconds((prev) => {
            const next = prev + 1;
            recordingSecondsRef.current = next;
            if (next >= MAX_RECORDING_SECONDS) {
              handleStopRecording();
              return MAX_RECORDING_SECONDS;
            }
            return next;
          });
        }, 1000);
      } else if (recorder.state === 'recording') {
        recorder.pause();
        setIsPaused(true);
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
      }
    } catch {
      setFeedbackNotice('Pause/Resume is not supported on this device browser.');
    }
  };

  const handleDownloadPhoto = () => {
    if (!capturedPhotoUrl) return;
    soundService.playClick();
    success();
    const link = document.createElement('a');
    link.href = capturedPhotoUrl;
    link.download = getSafeMediaFilename('photo', 'image/jpeg');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setFeedbackNotice('Photo saved to your device storage!');
  };

  const handleDownloadVideo = () => {
    if (!recordedVideoUrl) return;
    soundService.playClick();
    success();
    const link = document.createElement('a');
    link.href = recordedVideoUrl;
    link.download = getSafeMediaFilename('video', recordedBlob?.type);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setFeedbackNotice('Video saved to your device storage!');
  };

  const handleSetProfileAvatar = () => {
    if (!capturedPhotoUrl) return;
    soundService.playClick();
    success();
    onSetProfilePhoto?.(capturedPhotoUrl);
    try {
      localStorage.setItem('joyearn_custom_avatar', capturedPhotoUrl);
      const cached = localStorage.getItem('joyearn_cached_profile');
      if (cached) {
        const parsed = JSON.parse(cached);
        parsed.photoURL = capturedPhotoUrl;
        localStorage.setItem('joyearn_cached_profile', JSON.stringify(parsed));
      }
    } catch {}
    setFeedbackNotice('Profile Avatar updated successfully! 🌟');
  };

  const handleTogglePauseUpload = () => {
    const ctrl = uploadControllerRef.current;
    if (!ctrl || !isPublishing) return;
    soundService.playClick();
    if (ctrl.isPaused()) {
      ctrl.resume();
      setIsUploadPaused(false);
      setUploadStatus('uploading');
    } else {
      ctrl.pause();
      setIsUploadPaused(true);
      setUploadStatus('paused');
    }
  };

  const handleCancelActiveUpload = async () => {
    const ctrl = uploadControllerRef.current;
    if (!ctrl) return;
    soundService.playClick();
    await ctrl.cancel();
    publishLockRef.current = false;
    setIsPublishing(false);
    setIsUploadPaused(false);
    setUploadStatus('cancelled');
    setUploadProgress(0);
    setPublishError('Upload cancelled.');
  };

  // Publish recorded/edited video cleanly with Title + Description
  const handlePublishVideoToFeed = async () => {
    if (!recordedVideoUrl || isPublishing || publishLockRef.current) return;
    const cleanTitle = videoTitle.trim() || 'My JoyEarn Video';
    const cleanDesc = videoDescription.trim() || cleanTitle;
    if (!hasAcknowledgedSafety && !hasAcceptedUgcTerms()) {
      setPublishError('Please accept the Terms of Use & Community Guidelines before uploading.');
      return;
    }
    acceptUgcTerms();
    const safety = checkVlogContentSafety(cleanTitle, cleanDesc);
    if (!safety.isSafe) {
      setPublishError(
        safety.flaggedReason || 'Video details violate Family-Safe Community Guidelines.'
      );
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setPublishError('You appear to be offline. Connect to the internet and tap Retry.');
      return;
    }

    publishLockRef.current = true;
    const ctrl = new ChunkedUploadController();
    uploadControllerRef.current = ctrl;
    setPublishError(null);
    setIsPublishing(true);
    setIsUploadPaused(false);
    setUploadStatus('uploading');
    setUploadProgress(2);
    adMobManager.setWorkflowBusy('upload', true);

    const secs = recordingSecondsRef.current || recordingSeconds;

    try {
      const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid);
      if (!authCheck.ok || !authCheck.user) {
        pendingAuthRetryRef.current = true;
        setPublishError(
          authCheck.error || 'Please sign in to your JoyEarn account before publishing your video.'
        );
        setIsPublishing(false);
        setUploadStatus('error');
        publishLockRef.current = false;
        onRequireAuth?.();
        return;
      }

      if (!retryVlogIdRef.current) {
        retryVlogIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      }
      const vlogIdForAttempt = retryVlogIdRef.current;
      const cachedUpload =
        uploadedMediaCacheRef.current?.vlogId === vlogIdForAttempt
          ? uploadedMediaCacheRef.current
          : null;

      const result = await onPublishVlog?.(
        {
          title: cleanTitle,
          description: cleanDesc,
          category: 'other',
          videoUrl: recordedVideoUrl,
          duration: secs > 0 ? `${secs}s` : 'Recorded',
          thumbnailUrl: recordedThumbnailUrl || undefined,
          videoBlob: recordedBlob || undefined,
          vlogId: vlogIdForAttempt,
          existingUploadedVideoUrl: cachedUpload?.videoUrl,
          existingStoragePath: cachedUpload?.storagePath,
          commentPrivacy,
          visibility: 'public',
          uploadController: ctrl,
          onUploadStatusChange: (st) => {
            setUploadStatus(st);
            setIsUploadPaused(st === 'paused');
          },
        },
        (pct) => setUploadProgress(pct)
      );

      if (result && !result.success) {
        if (result.uploadedVideoUrl && result.vlogId) {
          uploadedMediaCacheRef.current = {
            vlogId: result.vlogId,
            videoUrl: result.uploadedVideoUrl,
            storagePath: result.storagePath,
          };
        }
        setPublishError(
          result.error || 'Could not publish video. Please check your connection and try again.'
        );
        setIsPublishing(false);
        setUploadStatus('error');
        publishLockRef.current = false;
        if (result.authRequired) {
          onRequireAuth?.();
        }
        return;
      }

      if (activeDraftId) {
        void deleteStudioDraft(authCheck.user.uid, activeDraftId).catch(() => {});
      }

      retryVlogIdRef.current = undefined;
      uploadedMediaCacheRef.current = null;
      setActiveDraftId(undefined);
      setActiveDraftBlobKey(undefined);
      soundService.playFanfare();
      success();
      setUploadProgress(100);
      setUploadStatus('ready');
      setFeedbackNotice('Your vlog has been uploaded successfully.');
      setTimeout(() => {
        publishLockRef.current = false;
        setIsPublishing(false);
        setShowUploadForm(false);
        revokeRecordedUrl();
        setRecordedVideoUrl(null);
        setRecordedBlob(null);
        setRecordedThumbnailUrl('');
        setVideoTitle('');
        setVideoDescription('');
        setCommentPrivacy('public');
        setSelectedMediaMeta(null);
        onClose();
      }, 1400);
    } catch (err: any) {
      setPublishError(err?.message || 'Upload failed. Please try again.');
      setIsPublishing(false);
      setUploadStatus('error');
      publishLockRef.current = false;
    } finally {
      adMobManager.setWorkflowBusy('upload', false);
    }
  };

  useEffect(() => {
    if (currentUser?.uid && pendingAuthRetryRef.current && recordedVideoUrl && !isPublishing && !publishLockRef.current) {
      pendingAuthRetryRef.current = false;
      void handlePublishVideoToFeed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.uid]);

  const handleSaveRecordedDraft = async () => {
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid);
    if (!authCheck.ok || !authCheck.user) {
      setPublishError(authCheck.error || 'Continue with Google to save studio drafts.');
      onRequireAuth?.();
      return;
    }
    soundService.playClick();
    setPublishError(null);
    const saved = await saveStudioDraft({
      id: activeDraftId,
      uid: authCheck.user.uid,
      title: videoTitle.trim() || 'Recorded Camera Draft',
      description: videoDescription.trim(),
      hashtags: [],
      captionsText: '',
      category: 'other',
      visibility: 'public',
      commentPrivacy,
      thumbnailUrl: recordedThumbnailUrl || undefined,
      duration: recordingSeconds > 0 ? `${recordingSeconds}s` : undefined,
      videoBlob: recordedBlob,
      videoBlobKey: activeDraftBlobKey,
      pendingUploadVlogId: retryVlogIdRef.current,
    });
    setActiveDraftId(saved.id);
    if (saved.videoBlobKey) {
      setActiveDraftBlobKey(saved.videoBlobKey);
    }
    setFeedbackNotice(
      saved.videoBlobKey
        ? 'Draft & recorded video saved persistently to Creator Studio!'
        : 'Draft saved to Creator Studio!'
    );
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-60 flex items-center justify-center p-0 sm:p-3 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
        <div className="w-full max-w-lg h-full sm:h-[94vh] sm:max-h-[860px] bg-slate-950 text-white sm:rounded-3xl overflow-hidden flex flex-col relative shadow-2xl border border-slate-800">
          {/* Shutter Flash Effect */}
          {isFlashing && (
            <div className="absolute inset-0 z-50 bg-white pointer-events-none animate-out fade-out duration-200" />
          )}

          {/* Top Bar */}
          <div className="px-3 py-2.5 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between z-20 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#ff1b8d] to-[#ec0078] text-white flex items-center justify-center shadow-sm">
                {mode === 'photo' ? <Camera className="w-4 h-4" /> : <Video className="w-4 h-4" />}
              </div>
              <div>
                <h3 className="font-black text-xs sm:text-sm text-white leading-tight">
                  {seniorMode
                    ? mode === 'photo'
                      ? 'بیوٹی کیمرہ'
                      : 'ویڈیو ریکارڈر'
                    : 'JoyEarn Beauty Camera'}
                </h3>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      faceLocked ? 'bg-emerald-400' : faceTrackerReady ? 'bg-amber-400' : 'bg-pink-400'
                    }`}
                  />
                  <span>
                    {faceLocked
                      ? `AI Face Locked${hardwareCaps?.height ? ` · ${hardwareCaps.height}p` : ''}`
                      : faceTrackerReady
                      ? `Point face for AR${hardwareCaps?.height ? ` · ${hardwareCaps.height}p` : ''}`
                      : hardwareCaps?.height
                      ? `Live ${hardwareCaps.width}×${hardwareCaps.height}`
                      : 'HD Studio Ready'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {!capturedPhotoUrl && !recordedVideoUrl && (
                <>
                  <button
                    type="button"
                    onClick={handleToggleFlash}
                    className={`p-1.5 rounded-xl border text-xs tap-bounce ${
                      flashEnabled
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                    title="Flash / Torch"
                    aria-label="Toggle Flash"
                  >
                    {flashEnabled ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setShowExposureSlider((s) => !s);
                    }}
                    className={`p-1.5 rounded-xl border text-xs tap-bounce ${
                      showExposureSlider || beautyState.exposureBias !== 0
                        ? 'bg-pink-500/20 border-pink-400 text-pink-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                    title="Exposure"
                    aria-label="Adjust Exposure"
                  >
                    <Sun className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGrid((g) => !g)}
                    className={`p-1.5 rounded-xl border text-xs tap-bounce ${
                      showGrid
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                    title="3x3 Grid"
                    aria-label="Toggle Grid"
                  >
                    <Grid className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setShowStudioDrawer((s) => !s);
                    }}
                    className={`p-1.5 rounded-xl border text-xs tap-bounce ${
                      showStudioDrawer
                        ? 'bg-[#ec0078]/25 border-[#ec0078] text-pink-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                    title="Toggle Beauty Studio Tools"
                    aria-label="Toggle Beauty Studio Tools"
                  >
                    <Wand2 className="w-4 h-4" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Camera"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center tap-bounce"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Feedback Notice */}
          {feedbackNotice && (
            <div className="bg-emerald-600/95 text-white font-bold text-xs px-3 py-1.5 flex items-center justify-between border-b border-emerald-500 z-20 shrink-0">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedbackNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setFeedbackNotice(null)}
                className="text-white/80 hover:text-white font-bold ml-2"
              >
                ✕
              </button>
            </div>
          )}

          {/* Mode Switcher Pill (Photo vs Video) */}
          {!capturedPhotoUrl && !recordedVideoUrl && (
            <div className="py-1.5 px-3 bg-slate-950/90 border-b border-slate-800/70 flex items-center justify-between gap-2 z-10 shrink-0">
              <div className="bg-slate-900 p-0.5 rounded-xl flex gap-1 border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    selection();
                    setMode('photo');
                    isMonitoringVoiceRef.current = false;
                    setIsMonitoringVoice(false);
                    if (isRecording) handleStopRecording();
                  }}
                  className={`px-3 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 transition-all ${
                    mode === 'photo'
                      ? 'bg-[#ec0078] text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Camera className="w-3 h-3" />
                  <span>Photo</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    selection();
                    setMode('video');
                    if (!hasLiveVideoTrack(streamRef.current)) {
                      startCamera(facingMode, false, undefined, true);
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 transition-all ${
                    mode === 'video'
                      ? 'bg-[#ec0078] text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Video className="w-3 h-3" />
                  <span>Video</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCycleResolution}
                  className="px-2 py-1 rounded-full bg-slate-900 border border-slate-700 text-[10px] font-black text-emerald-300 tabular-nums tap-bounce"
                  title="Switch Camera Resolution (480p / 720p / 1080p)"
                >
                  {resolutionPreset.toUpperCase()}
                </button>
                <button
                  type="button"
                  onClick={handleCycleZoom}
                  className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-[11px] font-black text-pink-300 tabular-nums tap-bounce"
                  title="Cycle Camera Zoom"
                >
                  {beautyState.zoomLevel}x Zoom
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowGuidelinesViewer(true);
                }}
                className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300"
              >
                🛡️ Safe
              </button>
            </div>
          )}

          {/* Main Camera / Canvas / Review Viewport */}
          <div className="flex-1 min-h-0 relative bg-black flex items-center justify-center overflow-hidden">
            {/* CAMERA ERROR / PERMISSION RECOVERY (NEVER REDIRECTS TO GALLERY) */}
            {cameraError && !capturedPhotoUrl && !recordedVideoUrl && (
              <div className="p-6 text-center space-y-4 max-w-sm z-20">
                <div className="w-14 h-14 rounded-3xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center text-3xl mx-auto">
                  {cameraErrorKind === 'permission' || cameraErrorKind === 'policy' ? '🔒' : '📷'}
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-black text-sm text-white">
                    {cameraErrorTitle || 'Camera Access Needed'}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
                  {cameraSettingsGuidance && (
                    <p className="text-[11px] text-amber-300/95 bg-amber-950/50 border border-amber-500/30 rounded-xl p-2 leading-snug">
                      {cameraSettingsGuidance}
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-1">
                  {permissionState !== 'unsupported_browser' &&
                    permissionState !== 'permanently_blocked' && (
                      <button
                        type="button"
                        onClick={() => startCamera(facingMode, false, undefined, true)}
                        className="w-full py-2.5 bg-[#ec0078] hover:bg-pink-600 text-white font-black text-xs rounded-xl tap-bounce shadow"
                      >
                        {cameraErrorKind === 'permission'
                          ? 'Grant Camera Permission'
                          : 'Retry Camera'}
                      </button>
                    )}

                  {(envInfo.hasNativeAndroidBridge ||
                    permissionState === 'permanently_blocked' ||
                    permissionState === 'denied') && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        const opened = openNativeAppSettings();
                        if (!opened) {
                          setFeedbackNotice(
                            'Open your browser Site Settings -> Permissions -> Camera -> Allow, then tap Retry Camera.'
                          );
                        }
                      }}
                      className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-xs rounded-xl tap-bounce shadow flex items-center justify-center gap-2"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Open App Settings</span>
                    </button>
                  )}

                  {envInfo.hasNativeAndroidBridge && (
                    <button
                      type="button"
                      onClick={triggerNativeDeviceCamera}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl tap-bounce shadow flex items-center justify-center gap-2"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Open Native Camera (CameraX)</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* INITIALIZING SPINNER */}
            {isInitializing && !cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-30 space-y-3 p-6 text-center">
                <RefreshCw className="w-8 h-8 text-[#ec0078] animate-spin" />
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-200 block">
                    Activating Beauty Camera...
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    Tap &ldquo;Allow&rdquo; if prompted for camera access
                  </span>
                </div>
                {envInfo.hasNativeAndroidBridge && (
                  <button
                    type="button"
                    onClick={triggerNativeDeviceCamera}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold tap-bounce shadow flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Open Native Camera</span>
                  </button>
                )}
              </div>
            )}

            {/* LIVE CAMERA + REAL-TIME AI BEAUTY CANVAS */}
            {!capturedPhotoUrl && !recordedVideoUrl && !cameraError && (
              <div
                onClick={handleTapToFocus}
                className="w-full h-full relative flex items-center justify-center cursor-crosshair select-none"
              >
                {/* Keep underlying hardware <video> at full opacity behind canvas so mobile/iOS/Android decoders never throttle */}
                <video
                  ref={videoPreviewRef}
                  autoPlay
                  playsInline
                  muted
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    v.muted = true;
                    v.defaultMuted = true;
                    v.play().catch(() => {});
                    if (v.videoWidth > 0) {
                      setIsVideoReady(true);
                      setShowStalledHelper(false);
                    }
                  }}
                  onCanPlay={(e) => {
                    const v = e.currentTarget;
                    if (v.paused) {
                      v.play().catch(() => {});
                    }
                    if (v.videoWidth > 0) {
                      setIsVideoReady(true);
                      setShowStalledHelper(false);
                    }
                  }}
                  onPlaying={() => {
                    setIsVideoReady(true);
                    setShowStalledHelper(false);
                    setPermissionState((prev) =>
                      prev === 'microphone_unavailable' ? prev : 'camera_ready'
                    );
                  }}
                  className={`absolute inset-0 z-0 w-full h-full object-cover opacity-100 pointer-events-none ${
                    facingMode === 'user' ? '-scale-x-100' : ''
                  }`}
                />

                {/* Visible Real-Time AI Beauty + AR Makeup + Hijab + Filter Compositor Canvas */}
                <canvas
                  ref={beautyCanvasRef}
                  className="relative z-10 w-full h-full object-cover"
                />

                {/* Front Selfie Softlight Screen Fill Flash */}
                {frontFillFlash && (
                  <div className="absolute inset-0 z-15 pointer-events-none border-[14px] border-white/60 shadow-[inset_0_0_90px_rgba(255,255,255,0.45)]" />
                )}

                {/* Tap-to-Focus Animated Pink Reticle */}
                {focusReticle && (
                  <div
                    className="absolute z-25 w-14 h-14 -ml-7 -mt-7 rounded-2xl border-2 border-[#ec0078] shadow-[0_0_16px_rgba(236,0,120,0.65)] pointer-events-none animate-ping"
                    style={{ left: `${focusReticle.x}%`, top: `${focusReticle.y}%` }}
                  />
                )}

                {/* Quick Floating Exposure Adjustment Pill */}
                {showExposureSlider && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-3 right-3 z-30 bg-slate-950/90 border border-pink-500/40 rounded-2xl px-3 py-2 flex items-center gap-2 shadow-xl backdrop-blur-md"
                  >
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                    <input
                      type="range"
                      min={-30}
                      max={30}
                      value={beautyState.exposureBias}
                      onChange={(e) => handleExposureChange(Number(e.target.value))}
                      aria-label="Exposure Brightness"
                      className="w-24 accent-[#ec0078]"
                    />
                    <span className="text-[10px] font-mono tabular-nums text-pink-200 w-7 text-right">
                      {beautyState.exposureBias > 0
                        ? `+${beautyState.exposureBias}`
                        : beautyState.exposureBias}
                    </span>
                  </div>
                )}

                {/* Non-blocking stalled helper (Retry or Native CameraX — NEVER Gallery) */}
                {showStalledHelper && !isInitializing && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 bg-slate-900/95 border border-slate-700 rounded-2xl px-3 py-2 flex items-center gap-2 shadow-xl"
                  >
                    <span className="text-[11px] text-slate-300 font-semibold whitespace-nowrap">
                      Preview slow?
                    </span>
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode, false, undefined, true)}
                      className="px-2.5 py-1 rounded-lg bg-[#ec0078] text-white text-[11px] font-black"
                    >
                      Retry
                    </button>
                    {envInfo.hasNativeAndroidBridge && (
                      <button
                        type="button"
                        onClick={triggerNativeDeviceCamera}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-black"
                      >
                        Native Cam
                      </button>
                    )}
                  </div>
                )}

                {/* 3x3 Grid Guide */}
                {showGrid && (
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                    <div className="border-r border-b border-white/25" />
                    <div className="border-r border-b border-white/25" />
                    <div className="border-b border-white/25" />
                    <div className="border-r border-b border-white/25" />
                    <div className="border-r border-b border-white/25" />
                    <div className="border-b border-white/25" />
                    <div className="border-r border-white/25" />
                    <div className="border-r border-white/25" />
                    <div />
                  </div>
                )}

                {/* Live Video Recording HUD + Recording Progress Indicator */}
                {mode === 'video' && isRecording && (
                  <div className="absolute top-3 left-3 right-3 space-y-2 z-30 pointer-events-none">
                    <div className="flex items-center justify-between gap-2">
                      <div className="bg-red-600/90 text-white font-black text-xs px-3 py-1 rounded-full flex items-center gap-2 shadow-lg animate-pulse">
                        <span className="w-2 h-2 rounded-full bg-white" />
                        <span>
                          REC {formatTimer(recordingSeconds)} / 01:00{isPaused ? ' (PAUSED)' : ''}
                        </span>
                      </div>

                      <div className="bg-slate-900/80 px-2.5 py-1 rounded-full border border-slate-700 flex items-center gap-1.5">
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                        <div className="w-10 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 rounded-full transition-all duration-75"
                            style={{ width: `${audioMeterLevel}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Linear recording progress bar */}
                    <div className="w-full h-1.5 rounded-full bg-black/50 overflow-hidden border border-white/15">
                      <div
                        className="h-full bg-gradient-to-r from-[#ff1b8d] to-rose-400 transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.round((recordingSeconds / MAX_RECORDING_SECONDS) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CAPTURED PHOTO REVIEW */}
            {capturedPhotoUrl && (
              <div className="w-full h-full relative flex flex-col items-center justify-center bg-black">
                <img
                  src={capturedPhotoUrl}
                  alt="Captured Snapshot"
                  className="w-full h-full object-contain"
                />
                <div className="absolute top-3 left-3 bg-slate-950/85 border border-emerald-500/40 text-emerald-400 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Beauty Photo Ready</span>
                </div>
              </div>
            )}

            {/* RECORDED VIDEO REVIEW */}
            {recordedVideoUrl && (
              <div className="w-full h-full relative flex flex-col items-center justify-center bg-black">
                {playbackError ? (
                  <div className="p-6 text-center space-y-3 max-w-xs">
                    <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
                    <p className="text-xs text-slate-200 font-bold">{playbackError}</p>
                  </div>
                ) : (
                  <video
                    key={recordedVideoUrl}
                    ref={playbackVideoRef}
                    src={recordedVideoUrl}
                    controls
                    autoPlay
                    playsInline
                    onError={() =>
                      setPlaybackError('Could not play preview. You can still retake or post.')
                    }
                    className="w-full h-full object-contain"
                  />
                )}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                  <div className="bg-slate-950/85 border border-emerald-500/40 text-emerald-400 text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {recordingSeconds > 0 ? `Recorded (${recordingSeconds}s)` : 'Video Ready'}
                    </span>
                  </div>
                  {micDeniedWarning && recordingSeconds > 0 && (
                    <span className="bg-amber-950/90 border border-amber-500/50 text-amber-300 text-[10px] font-bold px-2.5 py-1 rounded-full">
                      No Audio (Mic Denied)
                    </span>
                  )}
                </div>
                {selectedMediaMeta && (
                  <div className="hidden">{selectedMediaMeta.name}</div>
                )}
              </div>
            )}
          </div>

          {/* PRO AI BEAUTY, MAKEUP, HIJAB & FILTERS STUDIO DOCK */}
          {!capturedPhotoUrl && !recordedVideoUrl && !cameraError && showStudioDrawer && (
            <div className="bg-slate-950/95 border-t border-slate-800/80 px-2.5 pt-2 pb-2 space-y-2 z-20 shrink-0">
              {/* Studio Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'beauty', label: 'Beauty', Icon: Sparkles },
                    { id: 'makeup', label: 'Makeup', Icon: Palette },
                    { id: 'hijab', label: 'Hijab Beauty', Icon: Crown },
                    { id: 'filters', label: 'Filters', Icon: Sliders },
                    ...(mode === 'video' ? [{ id: 'voice', label: 'Voice', Icon: Mic }] : []),
                    { id: 'stickers', label: 'Badges', Icon: Smile },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setActiveStudioTab(id as StudioDrawerTab);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[10.5px] font-extrabold flex items-center gap-1 shrink-0 transition-colors ${
                      activeStudioTab === id
                        ? 'bg-[#ec0078] text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Tab 1: 8 Natural AI Beauty Presets + Intensity Slider */}
              {activeStudioTab === 'beauty' && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-[10px] font-bold text-pink-300 shrink-0">
                      Intensity {beautyState.beautyIntensity}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={beautyState.beautyIntensity}
                      onChange={(e) =>
                        setBeautyState((p) => ({ ...p, beautyIntensity: Number(e.target.value) }))
                      }
                      aria-label="Beauty Intensity"
                      className="flex-1 h-1.5 accent-[#ec0078]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {BEAUTY_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setBeautyState((p) => ({
                            ...p,
                            beautyPreset: preset.id as BeautyPresetId,
                          }));
                        }}
                        className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 border ${
                          beautyState.beautyPreset === preset.id
                            ? 'bg-pink-600 border-pink-400 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-300'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: 8 Makeup Presets + Lipstick & Eye Makeup Controls */}
              {activeStudioTab === 'makeup' && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {(Object.keys(MAKEUP_PRESETS) as MakeupPresetId[]).map((key) => {
                      const preset = MAKEUP_PRESETS[key];
                      const active = beautyState.makeup.preset === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            setBeautyState((p) => ({ ...p, makeup: { ...preset } }));
                          }}
                          className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 border ${
                            active
                              ? 'bg-[#ec0078] border-pink-400 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-300'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setShowCustomMakeupSliders((s) => !s)}
                      className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black shrink-0 border ${
                        showCustomMakeupSliders
                          ? 'bg-amber-500 border-amber-300 text-slate-950'
                          : 'bg-slate-800 border-slate-700 text-pink-300'
                      }`}
                    >
                      {showCustomMakeupSliders ? 'Hide Sliders' : 'Lipstick & Eye Makeup'}
                    </button>
                  </div>

                  {showCustomMakeupSliders && (
                    <div className="bg-slate-900/95 rounded-2xl p-2.5 border border-slate-800 space-y-2 text-[10px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-pink-300 font-bold">Lip Shade</span>
                        <div className="flex items-center gap-1.5">
                          {LIPSTICK_SHADES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                setBeautyState((p) => ({
                                  ...p,
                                  makeup: { ...p.makeup, lipstickColor: hex },
                                }))
                              }
                              className={`w-4 h-4 rounded-full border ${
                                beautyState.makeup.lipstickColor === hex
                                  ? 'border-white scale-125'
                                  : 'border-slate-600'
                              }`}
                              style={{ backgroundColor: hex }}
                              aria-label={`Lip shade ${hex}`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        <label className="text-slate-300">
                          Lipstick {Math.round(beautyState.makeup.lipstickOpacity * 100)}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(beautyState.makeup.lipstickOpacity * 100)}
                            onChange={(e) =>
                              setBeautyState((p) => ({
                                ...p,
                                makeup: { ...p.makeup, lipstickOpacity: Number(e.target.value) / 100 },
                              }))
                            }
                            className="w-full accent-[#ec0078]"
                          />
                        </label>
                        <label className="text-slate-300">
                          Eyeliner {Math.round(beautyState.makeup.eyelinerOpacity * 100)}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(beautyState.makeup.eyelinerOpacity * 100)}
                            onChange={(e) =>
                              setBeautyState((p) => ({
                                ...p,
                                makeup: { ...p.makeup, eyelinerOpacity: Number(e.target.value) / 100 },
                              }))
                            }
                            className="w-full accent-[#ec0078]"
                          />
                        </label>
                        <label className="text-slate-300">
                          Eyelashes {Math.round(beautyState.makeup.eyelashesOpacity * 100)}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(beautyState.makeup.eyelashesOpacity * 100)}
                            onChange={(e) =>
                              setBeautyState((p) => ({
                                ...p,
                                makeup: { ...p.makeup, eyelashesOpacity: Number(e.target.value) / 100 },
                              }))
                            }
                            className="w-full accent-[#ec0078]"
                          />
                        </label>
                        <label className="text-slate-300">
                          Blush {Math.round(beautyState.makeup.blushOpacity * 100)}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(beautyState.makeup.blushOpacity * 100)}
                            onChange={(e) =>
                              setBeautyState((p) => ({
                                ...p,
                                makeup: { ...p.makeup, blushOpacity: Number(e.target.value) / 100 },
                              }))
                            }
                            className="w-full accent-[#ec0078]"
                          />
                        </label>
                        <label className="text-slate-300">
                          Foundation {Math.round(beautyState.makeup.foundationOpacity * 100)}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(beautyState.makeup.foundationOpacity * 100)}
                            onChange={(e) =>
                              setBeautyState((p) => ({
                                ...p,
                                makeup: { ...p.makeup, foundationOpacity: Number(e.target.value) / 100 },
                              }))
                            }
                            className="w-full accent-[#ec0078]"
                          />
                        </label>
                        <label className="text-slate-300">
                          Eyeshadow {Math.round(beautyState.makeup.eyeshadowOpacity * 100)}%
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(beautyState.makeup.eyeshadowOpacity * 100)}
                            onChange={(e) =>
                              setBeautyState((p) => ({
                                ...p,
                                makeup: { ...p.makeup, eyeshadowOpacity: Number(e.target.value) / 100 },
                              }))
                            }
                            className="w-full accent-[#ec0078]"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Hijab Beauty Studio (7 Styles + Off) */}
              {activeStudioTab === 'hijab' && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {HIJAB_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setBeautyState((p) => ({ ...p, hijab: style.id as HijabStyleId }));
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 border ${
                        beautyState.hijab === style.id
                          ? 'bg-[#ec0078] border-pink-300 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/50 shrink-0"
                        style={{ backgroundColor: style.swatch }}
                      />
                      <span>{style.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Tab 4: 10 Creative Color Filters + Original */}
              {activeStudioTab === 'filters' && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {CREATIVE_FILTERS.map((flt) => (
                    <button
                      key={flt.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setBeautyState((p) => ({
                          ...p,
                          creativeFilter: flt.id as CreativeFilterId,
                        }));
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 border ${
                        beautyState.creativeFilter === flt.id
                          ? 'bg-[#ec0078] border-pink-300 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: flt.swatch }}
                      />
                      <span>{flt.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Tab 5: Voice Effects */}
              {activeStudioTab === 'voice' && mode === 'video' && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    onClick={handleToggleVoiceMonitor}
                    className={`px-2 py-1 rounded-xl text-[10px] font-black shrink-0 flex items-center gap-1 border ${
                      isMonitoringVoice
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <Headphones className="w-3 h-3" />
                    <span>{isMonitoringVoice ? 'Live' : 'Monitor'}</span>
                  </button>
                  {VOICE_FILTER_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.id}
                      onClick={() => handleSelectVoiceFilter(preset.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold shrink-0 flex items-center gap-1 border ${
                        activeVoiceFilter === preset.id
                          ? 'bg-indigo-600 border-indigo-400 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span>{preset.emoji}</span>
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Tab 6: JoyEarn Stickers */}
              {activeStudioTab === 'stickers' && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setBeautyState((p) => ({ ...p, stickerEmoji: null, stickerLabel: null }))
                    }
                    className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold shrink-0 border ${
                      !beautyState.stickerEmoji
                        ? 'bg-[#ec0078] border-pink-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    None
                  </button>
                  {STICKERS.map((stk) => (
                    <button
                      type="button"
                      key={stk.id}
                      onClick={() => {
                        soundService.playClick();
                        setBeautyState((p) => ({
                          ...p,
                          stickerEmoji: stk.emoji,
                          stickerLabel: stk.label,
                        }));
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold shrink-0 flex items-center gap-1 border ${
                        beautyState.stickerLabel === stk.label
                          ? 'bg-amber-500 border-amber-300 text-slate-950'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span>{stk.emoji}</span>
                      <span>{stk.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BOTTOM CAPTURE / RECORD / REVIEW BAR */}
          <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex flex-col gap-2.5 z-20 shrink-0">
            {/* STATE A: LIVE SHUTTER / RECORD BAR */}
            {!capturedPhotoUrl && !recordedVideoUrl && !cameraError && (
              <div className="flex items-center justify-around">
                <button
                  type="button"
                  onClick={triggerNativeDeviceCamera}
                  className="w-12 h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex flex-col items-center justify-center text-slate-300 hover:text-white tap-bounce text-[9px] font-bold"
                  title={envInfo.hasNativeAndroidBridge ? 'Open Native CameraX' : 'Reset Live Camera'}
                >
                  <Camera className="w-4 h-4 mb-0.5 text-pink-400" />
                  <span>{envInfo.hasNativeAndroidBridge ? 'Native' : 'Reset'}</span>
                </button>

                {mode === 'photo' && (
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="w-15 h-15 rounded-full bg-white p-1 shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center justify-center border-4 border-[#ec0078]"
                    title="Snap Photo"
                    aria-label="Capture Photo"
                  >
                    <div className="w-full h-full rounded-full bg-[#ec0078] flex items-center justify-center text-white">
                      <Camera className="w-5 h-5" />
                    </div>
                  </button>
                )}

                {mode === 'video' && (
                  <div className="flex items-center gap-2.5">
                    {isRecording && (
                      <button
                        type="button"
                        onClick={handleCancelRecording}
                        className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 flex items-center justify-center tap-bounce"
                        title="Cancel Recording"
                        aria-label="Cancel Recording"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}

                    {isRecording && envInfo.supportsPauseResume && (
                      <button
                        type="button"
                        onClick={handleTogglePause}
                        className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white flex items-center justify-center tap-bounce"
                        title={isPaused ? 'Resume Recording' : 'Pause Recording'}
                        aria-label={isPaused ? 'Resume Recording' : 'Pause Recording'}
                      >
                        {isPaused ? (
                          <Play className="w-4 h-4 fill-white" />
                        ) : (
                          <Pause className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={isRecording ? handleStopRecording : handleStartRecording}
                      className={`w-15 h-15 rounded-full p-1 shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center justify-center border-4 ${
                        isRecording ? 'border-red-400 bg-white' : 'border-[#ec0078] bg-white'
                      }`}
                      title={isRecording ? 'Stop Recording' : 'Start Recording'}
                      aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
                    >
                      <div
                        className={`w-full h-full transition-all flex items-center justify-center text-white ${
                          isRecording ? 'rounded-xl bg-red-600' : 'rounded-full bg-[#ec0078]'
                        }`}
                      >
                        {isRecording ? (
                          <Square className="w-5 h-5 fill-white" />
                        ) : (
                          <div className="w-4 h-4 rounded-full bg-white" />
                        )}
                      </div>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleToggleCamera}
                  className="w-12 h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex flex-col items-center justify-center text-slate-300 hover:text-white tap-bounce text-[9px] font-bold"
                  title="Flip Front/Back Camera"
                >
                  <RefreshCw className="w-4 h-4 mb-0.5 text-sky-400" />
                  <span>Flip</span>
                </button>
              </div>
            )}

            {/* STATE B: PHOTO REVIEW ACTION BAR */}
            {capturedPhotoUrl && (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setCapturedPhotoUrl(null);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs tap-bounce flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPhoto}
                    className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-xs tap-bounce flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Save Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSetProfileAvatar}
                    className="py-2.5 px-3 rounded-xl bg-[#ec0078] hover:bg-pink-600 text-white font-black text-xs tap-bounce shadow flex items-center justify-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Avatar</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2 bg-slate-900 text-slate-400 hover:text-white rounded-xl text-xs font-bold"
                >
                  Done / Close Studio
                </button>
              </div>
            )}

            {/* STATE C: RECORDED VIDEO PREVIEW (Retake or Continue -> 2-Field Upload Form) */}
            {recordedVideoUrl && !showUploadForm && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-1 text-xs">
                  <span className="font-bold text-slate-200">
                    Preview ready — Retake or Continue to add Title &amp; Description
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsEditorOpen(true)}
                      className="px-2.5 py-1 rounded-lg bg-[#ec0078]/20 border border-[#ec0078]/50 text-pink-300 font-bold flex items-center gap-1 hover:bg-[#ec0078]/30"
                    >
                      <Scissors className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadVideo}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-emerald-300 font-bold flex items-center gap-1 hover:bg-slate-700"
                    >
                      <Download className="w-3 h-3" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      revokeRecordedUrl();
                      retryVlogIdRef.current = undefined;
                      uploadedMediaCacheRef.current = null;
                      setActiveDraftId(undefined);
                      setActiveDraftBlobKey(undefined);
                      setShowUploadForm(false);
                      setRecordedVideoUrl(null);
                      setRecordedBlob(null);
                      setRecordedThumbnailUrl('');
                      setPublishError(null);
                      recordingSecondsRef.current = 0;
                      setRecordingSeconds(0);
                    }}
                    className="py-3 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-black text-xs tap-bounce flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retake</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setShowUploadForm(true);
                    }}
                    className="py-3 px-3 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 text-white font-black text-xs tap-bounce shadow flex items-center justify-center gap-1.5"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STATE D: CLEAN 2-FIELD UPLOAD FORM (Video Title & Description ONLY) */}
            {recordedVideoUrl && showUploadForm && (
              <div className="space-y-2.5">
                <div className="space-y-2.5 bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-pink-300">Upload Vlog</span>
                    <button
                      type="button"
                      disabled={isPublishing}
                      onClick={() => setShowUploadForm(false)}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 font-bold text-[11px] flex items-center gap-1 hover:bg-slate-700 disabled:opacity-50"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Preview</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Video Title
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      disabled={isPublishing}
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      placeholder="Enter video title..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold outline-hidden focus:border-[#ec0078]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      maxLength={300}
                      disabled={isPublishing}
                      value={videoDescription}
                      onChange={(e) => setVideoDescription(e.target.value)}
                      placeholder="Write a short description..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200 font-medium outline-hidden focus:border-[#ec0078] resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[11px] font-bold text-slate-400">Comments:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isPublishing}
                        onClick={() => setCommentPrivacy('public')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                          commentPrivacy === 'public'
                            ? 'bg-[#ec0078] border-[#ec0078] text-white'
                            : 'bg-slate-950 border-slate-700 text-slate-300'
                        }`}
                      >
                        Public Comments
                      </button>
                      <button
                        type="button"
                        disabled={isPublishing}
                        onClick={() => setCommentPrivacy('private')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                          commentPrivacy === 'private'
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                            : 'bg-slate-950 border-slate-700 text-slate-300'
                        }`}
                      >
                        Private (Only Me)
                      </button>
                    </div>
                  </div>

                  <div className="pt-1 border-t border-slate-800 space-y-1">
                    <label className="flex items-start gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={hasAcknowledgedSafety}
                        disabled={isPublishing}
                        onChange={(e) => {
                          setHasAcknowledgedSafety(e.target.checked);
                          if (e.target.checked) acceptUgcTerms();
                        }}
                        className="mt-0.5 rounded w-4 h-4 accent-[#ec0078] shrink-0"
                      />
                      <span className="text-[11px] text-slate-300 leading-snug">
                        I accept the JoyEarn{' '}
                        <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-pink-400 underline font-bold">
                          Terms of Use &amp; Community Guidelines
                        </a>{' '}
                        and confirm my video is family-friendly.
                      </span>
                    </label>
                    <p className="text-[10px] text-slate-400">
                      Automated keyword filtering assists moderation and is not 100% accurate.
                    </p>
                  </div>
                </div>

                {isPublishing && (
                  <div className="space-y-2 bg-slate-900/90 border border-pink-500/40 rounded-xl p-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-pink-300">
                      <span>
                        {isUploadPaused
                          ? 'Upload paused'
                          : uploadStatus === 'processing'
                          ? 'Publishing vlog...'
                          : 'Uploading video...'}
                      </span>
                      <span className="tabular-nums">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#ec0078] to-pink-400 transition-all duration-200"
                        style={{ width: `${Math.max(4, uploadProgress)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={handleTogglePauseUpload}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1"
                      >
                        {isUploadPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                        <span>{isUploadPaused ? 'Resume' : 'Pause'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelActiveUpload}
                        className="px-2.5 py-1 rounded-lg bg-rose-950/70 border border-rose-500/40 text-[11px] font-bold text-rose-300 flex items-center gap-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                )}

                {publishError && (
                  <div className="bg-red-950/80 border border-red-500/50 rounded-xl p-2.5 text-xs text-red-200 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{publishError}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    disabled={isPublishing}
                    onClick={() => {
                      soundService.playClick();
                      revokeRecordedUrl();
                      retryVlogIdRef.current = undefined;
                      uploadedMediaCacheRef.current = null;
                      setActiveDraftId(undefined);
                      setActiveDraftBlobKey(undefined);
                      setShowUploadForm(false);
                      setRecordedVideoUrl(null);
                      setRecordedBlob(null);
                      setRecordedThumbnailUrl('');
                      setPublishError(null);
                      recordingSecondsRef.current = 0;
                      setRecordingSeconds(0);
                    }}
                    className="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-[11px] tap-bounce flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>

                  <button
                    type="button"
                    disabled={isPublishing}
                    onClick={handleSaveRecordedDraft}
                    className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-pink-300 font-bold text-[11px] tap-bounce flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Draft</span>
                  </button>

                  <button
                    type="button"
                    disabled={isPublishing}
                    onClick={handlePublishVideoToFeed}
                    className="py-2.5 px-2 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 text-white font-black text-[11px] tap-bounce shadow flex items-center justify-center gap-1 disabled:opacity-60"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>
                      {isPublishing
                        ? `${uploadProgress}%`
                        : publishError
                        ? 'Retry'
                        : 'Upload Video'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Community Safety Modals */}
          <CommunitySafetyModal
            isOpen={showSafetyGate}
            onClose={handleCancelSafetyGate}
            onConfirm={handleConfirmSafetyGate}
            isSafetyGate={true}
            seniorMode={seniorMode}
          />
          <CommunitySafetyModal
            isOpen={showGuidelinesViewer}
            onClose={() => setShowGuidelinesViewer(false)}
            isSafetyGate={false}
            seniorMode={seniorMode}
          />
        </div>
      </div>

      {/* Real Video Editor Modal */}
      <VideoEditorModal
        isOpen={isEditorOpen}
        sourceBlob={recordedBlob}
        sourceUrl={recordedVideoUrl}
        initialTitle={videoTitle}
        onClose={() => setIsEditorOpen(false)}
        onExportComplete={async (editedBlob, durLabel) => {
          setIsEditorOpen(false);
          revokeRecordedUrl();
          const nextUrl = URL.createObjectURL(editedBlob);
          recordedUrlRef.current = nextUrl;
          setRecordedBlob(editedBlob);
          setRecordedVideoUrl(nextUrl);
          setFeedbackNotice(`Edited video ready (${durLabel})!`);
          try {
            const thumb = await generateVideoThumbnail(editedBlob);
            if (thumb && isMountedRef.current) setRecordedThumbnailUrl(thumb);
          } catch {}
        }}
      />
    </>
  );
};

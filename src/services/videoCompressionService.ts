/**
 * Client-side video compression & bitrate optimization helper.
 * Compresses large or high-resolution clips (> thresholdBytes or > maxDimension)
 * via offscreen canvas + MediaRecorder while safely falling back to the original
 * blob on unsupported environments or if compression does not reduce size.
 */

export const DEFAULT_COMPRESSION_THRESHOLD_BYTES = 12 * 1024 * 1024; // 12 MB
export const DEFAULT_MAX_VIDEO_DIMENSION = 1280; // 720p max dimension
export const DEFAULT_TARGET_VIDEO_BPS = 2_200_000; // ~2.2 Mbps balanced quality

export interface VideoCompressionOptions {
  maxDimension?: number;
  targetVideoBitsPerSecond?: number;
  thresholdBytes?: number;
  onProgress?: (pct: number) => void;
}

export interface VideoCompressionResult {
  blob: Blob;
  compressed: boolean;
  originalBytes: number;
  finalBytes: number;
  reason?: string;
}

function selectSupportedRecorderMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=h264,opus',
    'video/webm',
    'video/mp4',
  ];
  return candidates.find((mime) => {
    try {
      return MediaRecorder.isTypeSupported(mime);
    } catch {
      return false;
    }
  });
}

export async function optimizeVideoForUpload(
  blob: Blob,
  options: VideoCompressionOptions = {}
): Promise<VideoCompressionResult> {
  const originalBytes = blob?.size || 0;
  if (!blob || originalBytes === 0) {
    return {
      blob,
      compressed: false,
      originalBytes: 0,
      finalBytes: 0,
      reason: 'empty_blob',
    };
  }

  const thresholdBytes = options.thresholdBytes ?? DEFAULT_COMPRESSION_THRESHOLD_BYTES;
  const maxDimension = options.maxDimension ?? DEFAULT_MAX_VIDEO_DIMENSION;
  const targetVideoBitsPerSecond = options.targetVideoBitsPerSecond ?? DEFAULT_TARGET_VIDEO_BPS;

  if (
    typeof document === 'undefined' ||
    typeof window === 'undefined' ||
    typeof MediaRecorder === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return {
      blob,
      compressed: false,
      originalBytes,
      finalBytes: originalBytes,
      reason: 'environment_unsupported',
    };
  }

  // Fast skip for already-compact clips so small TikTok-style videos post immediately
  if (originalBytes <= thresholdBytes) {
    return {
      blob,
      compressed: false,
      originalBytes,
      finalBytes: originalBytes,
      reason: 'under_threshold',
    };
  }

  const mimeType = selectSupportedRecorderMime();
  const objectUrl = URL.createObjectURL(blob);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = objectUrl;

  const cleanup = () => {
    try {
      video.pause();
      video.removeAttribute('src');
      video.load();
    } catch {}
    try {
      URL.revokeObjectURL(objectUrl);
    } catch {}
  };

  try {
    await new Promise<void>((resolve, reject) => {
      const metaTimer = setTimeout(() => reject(new Error('metadata_timeout')), 8000);
      video.onloadedmetadata = () => {
        clearTimeout(metaTimer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(metaTimer);
        reject(new Error('metadata_error'));
      };
    });

    const srcW = video.videoWidth || 0;
    const srcH = video.videoHeight || 0;
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;

    if (srcW === 0 || srcH === 0 || duration === 0) {
      cleanup();
      return {
        blob,
        compressed: false,
        originalBytes,
        finalBytes: originalBytes,
        reason: 'missing_dimensions',
      };
    }

    // Avoid unnecessary re-encoding if resolution is already compact AND bitrate is modest
    const estimatedBitrate = (originalBytes * 8) / duration;
    if (Math.max(srcW, srcH) <= maxDimension && estimatedBitrate <= targetVideoBitsPerSecond * 1.25) {
      cleanup();
      return {
        blob,
        compressed: false,
        originalBytes,
        finalBytes: originalBytes,
        reason: 'already_optimized',
      };
    }

    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
    // Ensure even pixel dimensions for codec compatibility
    const targetW = Math.max(2, Math.round((srcW * scale) / 2) * 2);
    const targetH = Math.max(2, Math.round((srcH * scale) / 2) * 2);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof canvas.captureStream !== 'function') {
      cleanup();
      return {
        blob,
        compressed: false,
        originalBytes,
        finalBytes: originalBytes,
        reason: 'canvas_capture_unsupported',
      };
    }

    const stream = canvas.captureStream(30);
    // Preserve audio tracks if captureStream on video element is available
    try {
      const capFn = (video as any).captureStream || (video as any).mozCaptureStream;
      if (typeof capFn === 'function') {
        const mediaStream: MediaStream = capFn.call(video);
        mediaStream.getAudioTracks().forEach((track) => stream.addTrack(track));
      }
    } catch {}

    const recorder = new MediaRecorder(
      stream,
      mimeType
        ? { mimeType, videoBitsPerSecond: targetVideoBitsPerSecond }
        : { videoBitsPerSecond: targetVideoBitsPerSecond }
    );
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunks.push(ev.data);
      }
    };

    const maxWaitMs = Math.max(15_000, Math.min(90_000, Math.round(duration * 1500) + 8000));
    let rafId = 0;

    const compressedBlob = await new Promise<Blob | null>((resolve) => {
      let finished = false;
      const finish = (out: Blob | null) => {
        if (finished) return;
        finished = true;
        clearTimeout(safetyTimer);
        if (rafId) cancelAnimationFrame(rafId);
        try {
          stream.getTracks().forEach((t) => t.stop());
        } catch {}
        resolve(out);
      };

      const safetyTimer = setTimeout(() => {
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch {}
        finish(null);
      }, maxWaitMs);

      recorder.onstop = () => {
        const outType = mimeType || 'video/webm';
        const outBlob = chunks.length > 0 ? new Blob(chunks, { type: outType }) : null;
        finish(outBlob);
      };
      recorder.onerror = () => finish(null);

      video.onended = () => {
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch {
          finish(null);
        }
      };

      const drawFrame = () => {
        if (finished) return;
        if (!video.paused && !video.ended) {
          ctx.drawImage(video, 0, 0, targetW, targetH);
          if (options.onProgress && duration > 0) {
            const pct = Math.min(99, Math.max(1, Math.round((video.currentTime / duration) * 100)));
            options.onProgress(pct);
          }
        }
        if (!video.ended) {
          rafId = requestAnimationFrame(drawFrame);
        }
      };

      recorder.start(250);
      void video
        .play()
        .then(() => {
          rafId = requestAnimationFrame(drawFrame);
        })
        .catch(() => {
          try {
            if (recorder.state !== 'inactive') recorder.stop();
          } catch {}
          finish(null);
        });
    });

    cleanup();

    // Keep original if compression wasn't meaningfully smaller (>= 8% savings)
    if (!compressedBlob || compressedBlob.size === 0 || compressedBlob.size >= originalBytes * 0.92) {
      return {
        blob,
        compressed: false,
        originalBytes,
        finalBytes: originalBytes,
        reason: 'no_size_reduction',
      };
    }

    options.onProgress?.(100);
    return {
      blob: compressedBlob,
      compressed: true,
      originalBytes,
      finalBytes: compressedBlob.size,
      reason: 'compressed',
    };
  } catch {
    cleanup();
    return {
      blob,
      compressed: false,
      originalBytes,
      finalBytes: originalBytes,
      reason: 'fallback_original',
    };
  }
}

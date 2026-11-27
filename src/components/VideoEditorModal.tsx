import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Scissors,
  Music2,
  Type,
  Smile,
  Sliders,
  RotateCw,
  Crop,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Save,
  CheckCircle2,
  Loader2,
  Gauge,
} from 'lucide-react';
import {
  EDITOR_MUSIC_TRACKS,
  EditorMusicTrackId,
  ProceduralMusicSession,
  startProceduralMusic,
} from '../services/editorMusicService';
import { saveVideoBlob } from '../services/videoStorageService';
import { soundService } from '../services/soundService';

export type EditorAspectPreset = 'original' | '9:16' | '1:1' | '16:9';

export interface VideoEditorColorSettings {
  brightness: number; // 70..130 (%)
  contrast: number; // 70..130 (%)
  saturation: number; // 50..160 (%)
  warmth: number; // 0..45 (sepia %)
}

export interface VideoEditorState {
  trimStartSec: number;
  trimEndSec: number;
  mutedOriginal: boolean;
  originalVolume: number; // 0..1
  musicTrackId: EditorMusicTrackId;
  musicVolume: number; // 0..1
  overlayText: string;
  overlayColor: string;
  overlayPosition: 'top' | 'center' | 'bottom';
  stickerEmoji: string | null;
  playbackSpeed: number; // 0.5 | 1 | 1.25 | 1.5 | 2
  rotationDeg: 0 | 90 | 180 | 270;
  aspectPreset: EditorAspectPreset;
  color: VideoEditorColorSettings;
}

export interface VideoDraftRecord {
  id: string;
  mediaId: string;
  title: string;
  createdAt: string;
  editorState: VideoEditorState;
}

const DRAFTS_STORAGE_KEY = 'joyearn_video_editor_drafts_v1';

export function clampTrimRange(
  startSec: number,
  endSec: number,
  totalDurationSec: number
): { start: number; end: number } {
  const safeTotal = Math.max(0.5, Number.isFinite(totalDurationSec) ? totalDurationSec : 1);
  const s = Math.max(0, Math.min(safeTotal - 0.5, Number.isFinite(startSec) ? startSec : 0));
  const e = Math.max(s + 0.5, Math.min(safeTotal, Number.isFinite(endSec) ? endSec : safeTotal));
  return { start: Number(s.toFixed(2)), end: Number(e.toFixed(2)) };
}

export function buildEditorFilterCss(color: VideoEditorColorSettings): string {
  const b = (color.brightness / 100).toFixed(2);
  const c = (color.contrast / 100).toFixed(2);
  const s = (color.saturation / 100).toFixed(2);
  const w = (color.warmth / 100).toFixed(2);
  return `brightness(${b}) contrast(${c}) saturate(${s}) sepia(${w})`;
}

export function getVideoDrafts(): VideoDraftRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveVideoDraft(
  blob: Blob,
  title: string,
  editorState: VideoEditorState
): Promise<VideoDraftRecord> {
  const id = `draft_${Date.now()}`;
  const mediaId = `media_${id}`;
  await saveVideoBlob(mediaId, blob, blob.type || 'video/mp4', `${title || 'draft'}.mp4`);
  const record: VideoDraftRecord = {
    id,
    mediaId,
    title: title || `JoyEarn Draft ${new Date().toLocaleDateString()}`,
    createdAt: new Date().toISOString(),
    editorState,
  };
  if (typeof window !== 'undefined') {
    const existing = getVideoDrafts().filter((d) => d.id !== id);
    const next = [record, ...existing].slice(0, 8);
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }
  return record;
}

const EDITOR_STICKERS = ['✨', '🌸', '🎓', '❤️', '🔥', '⭐', '🎬', '🌟'];
const TEXT_COLORS = ['#ffffff', '#f472b6', '#fde047', '#38bdf8', '#34d399', '#111827'];
const SPEED_OPTIONS = [0.5, 1, 1.25, 1.5, 2];

interface VideoEditorModalProps {
  isOpen: boolean;
  sourceBlob: Blob | null;
  sourceUrl: string | null;
  initialTitle?: string;
  onClose: () => void;
  onExportComplete: (editedBlob: Blob, durationLabel: string) => void;
}

type EditorToolTab = 'trim' | 'audio' | 'text' | 'look' | 'transform';

export const VideoEditorModal: React.FC<VideoEditorModalProps> = ({
  isOpen,
  sourceBlob,
  sourceUrl,
  initialTitle = '',
  onClose,
  onExportComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const musicAudioCtxRef = useRef<AudioContext | null>(null);
  const musicSessionRef = useRef<ProceduralMusicSession | null>(null);

  const [durationSec, setDurationSec] = useState<number>(15);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<EditorToolTab>('trim');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportError, setExportError] = useState<string | null>(null);
  const [draftSavedMsg, setDraftSavedMsg] = useState<string | null>(null);

  const [editorState, setEditorState] = useState<VideoEditorState>({
    trimStartSec: 0,
    trimEndSec: 15,
    mutedOriginal: false,
    originalVolume: 1,
    musicTrackId: 'none',
    musicVolume: 0.4,
    overlayText: '',
    overlayColor: '#ffffff',
    overlayPosition: 'bottom',
    stickerEmoji: null,
    playbackSpeed: 1,
    rotationDeg: 0,
    aspectPreset: '9:16',
    color: {
      brightness: 100,
      contrast: 100,
      saturation: 105,
      warmth: 0,
    },
  });

  // Cleanup preview audio synthesizer on unmount or close
  const stopMusicPreview = () => {
    if (musicSessionRef.current) {
      musicSessionRef.current.stop();
      musicSessionRef.current = null;
    }
    if (musicAudioCtxRef.current) {
      musicAudioCtxRef.current.close().catch(() => {});
      musicAudioCtxRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopMusicPreview();
      setIsExporting(false);
      setExportProgress(0);
      setExportError(null);
      setDraftSavedMsg(null);
    }
    return () => {
      stopMusicPreview();
    };
  }, [isOpen]);

  // Sync live video speed, volume, mute
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = editorState.mutedOriginal;
    vid.volume = Math.max(0, Math.min(1, editorState.originalVolume));
    vid.playbackRate = editorState.playbackSpeed;
  }, [editorState.mutedOriginal, editorState.originalVolume, editorState.playbackSpeed]);

  // Preview royalty-free background music track when playing
  useEffect(() => {
    stopMusicPreview();
    if (!isOpen || !isPlaying || editorState.musicTrackId === 'none' || isExporting) return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      musicAudioCtxRef.current = ctx;
      musicSessionRef.current = startProceduralMusic(
        ctx,
        ctx.destination,
        editorState.musicTrackId,
        editorState.musicVolume
      );
    } catch {}
    return () => stopMusicPreview();
  }, [isOpen, isPlaying, editorState.musicTrackId, isExporting]);

  useEffect(() => {
    if (musicSessionRef.current) {
      musicSessionRef.current.setVolume(editorState.musicVolume);
    }
  }, [editorState.musicVolume]);

  const filterCss = useMemo(() => buildEditorFilterCss(editorState.color), [editorState.color]);

  const hasDestructiveEdits = useMemo(() => {
    const trimmed =
      editorState.trimStartSec > 0.1 || editorState.trimEndSec < Math.max(0.5, durationSec - 0.15);
    const audioChanged =
      editorState.mutedOriginal ||
      editorState.originalVolume < 0.98 ||
      editorState.musicTrackId !== 'none';
    const visualChanged =
      Boolean(editorState.overlayText.trim()) ||
      Boolean(editorState.stickerEmoji) ||
      editorState.rotationDeg !== 0 ||
      editorState.aspectPreset !== 'original' ||
      editorState.playbackSpeed !== 1 ||
      editorState.color.brightness !== 100 ||
      editorState.color.contrast !== 100 ||
      editorState.color.saturation !== 105 ||
      editorState.color.warmth !== 0;
    return trimmed || audioChanged || visualChanged;
  }, [editorState, durationSec]);

  if (!isOpen || !sourceUrl) return null;

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const dur = e.currentTarget.duration;
    if (Number.isFinite(dur) && dur > 0) {
      const clamped = Number(dur.toFixed(1));
      setDurationSec(clamped);
      setEditorState((prev) => ({
        ...prev,
        trimStartSec: 0,
        trimEndSec: clamped,
      }));
    }
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const vid = e.currentTarget;
    const t = vid.currentTime;
    setCurrentTimeSec(t);
    if (t >= editorState.trimEndSec || t < editorState.trimStartSec) {
      vid.currentTime = editorState.trimStartSec;
    }
  };

  const togglePlayPause = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      if (vid.currentTime < editorState.trimStartSec || vid.currentTime >= editorState.trimEndSec) {
        vid.currentTime = editorState.trimStartSec;
      }
      vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!sourceBlob) return;
    soundService.playClick();
    try {
      await saveVideoDraft(sourceBlob, initialTitle || 'My Edited Vlog', editorState);
      setDraftSavedMsg('Draft saved locally! You can continue editing or export now.');
      setTimeout(() => setDraftSavedMsg(null), 3000);
    } catch {
      setExportError('Could not save draft locally.');
    }
  };

  // Real client-side Canvas + MediaRecorder + WebAudio mixer export
  const handleRealExport = async () => {
    if (isExporting) return;
    setExportError(null);

    const trimmedDuration = Math.max(0.5, editorState.trimEndSec - editorState.trimStartSec);
    const finalDurLabel = formatSec(Math.round(trimmedDuration / editorState.playbackSpeed));

    // Fast path: if user kept original untouched, skip re-encode overhead
    if (!hasDestructiveEdits && sourceBlob) {
      soundService.playClick();
      onExportComplete(sourceBlob, finalDurLabel);
      return;
    }

    if (typeof MediaRecorder === 'undefined') {
      if (sourceBlob) {
        onExportComplete(sourceBlob, finalDurLabel);
      } else {
        setExportError('Video export is unsupported on this browser.');
      }
      return;
    }

    setIsExporting(true);
    setExportProgress(3);
    stopMusicPreview();
    if (videoRef.current) videoRef.current.pause();
    setIsPlaying(false);

    const exportVideo = document.createElement('video');
    exportVideo.src = sourceUrl;
    exportVideo.playsInline = true;
    exportVideo.crossOrigin = 'anonymous';
    exportVideo.muted = editorState.mutedOriginal;
    exportVideo.volume = editorState.mutedOriginal ? 0 : editorState.originalVolume;
    exportVideo.playbackRate = editorState.playbackSpeed;

    let audioCtx: AudioContext | null = null;
    let musicSession: ProceduralMusicSession | null = null;
    let rafId = 0;

    try {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('Video load timed out.')), 8000);
        exportVideo.onloadedmetadata = () => {
          window.clearTimeout(timer);
          resolve();
        };
        exportVideo.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error('Could not decode video for export.'));
        };
      });

      const rawW = exportVideo.videoWidth || 720;
      const rawH = exportVideo.videoHeight || 1280;
      const rotated = editorState.rotationDeg === 90 || editorState.rotationDeg === 270;
      const effW = rotated ? rawH : rawW;
      const effH = rotated ? rawW : rawH;

      let outW = 720;
      let outH = 1280;
      if (editorState.aspectPreset === '9:16') {
        outW = 720;
        outH = 1280;
      } else if (editorState.aspectPreset === '1:1') {
        outW = 720;
        outH = 720;
      } else if (editorState.aspectPreset === '16:9') {
        outW = 1280;
        outH = 720;
      } else {
        const scale = Math.min(1, 1080 / Math.max(effW, effH));
        outW = Math.max(320, Math.round(effW * scale));
        outH = Math.max(320, Math.round(effH * scale));
      }

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D unavailable.');

      const canvasStream = canvas.captureStream(30);
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      let combinedStream: MediaStream = canvasStream;

      if (AudioCtx) {
        audioCtx = new AudioCtx();
        const dest = audioCtx.createMediaStreamDestination();

        if (!editorState.mutedOriginal && editorState.originalVolume > 0) {
          try {
            const mediaSrc = audioCtx.createMediaElementSource(exportVideo);
            const origGain = audioCtx.createGain();
            origGain.gain.value = editorState.originalVolume;
            mediaSrc.connect(origGain);
            origGain.connect(dest);
          } catch {
            // Fallback if video has no audio track
          }
        }

        if (editorState.musicTrackId !== 'none') {
          musicSession = startProceduralMusic(
            audioCtx,
            dest,
            editorState.musicTrackId,
            editorState.musicVolume
          );
        }

        const mixedAudioTracks = dest.stream.getAudioTracks();
        if (mixedAudioTracks.length > 0) {
          combinedStream = new MediaStream([...canvasStream.getVideoTracks(), ...mixedAudioTracks]);
        }
      }

      const mimeCandidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
      const chosenMime =
        mimeCandidates.find((m) => MediaRecorder.isTypeSupported?.(m)) || '';

      const recorder = new MediaRecorder(
        combinedStream,
        chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: 2_500_000 } : undefined
      );
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const exportedBlob = await new Promise<Blob>((resolve, reject) => {
        recorder.onstop = () => {
          const out = new Blob(chunks, { type: chosenMime || recorder.mimeType || 'video/webm' });
          if (out.size === 0) {
            reject(new Error('Exported video was empty.'));
          } else {
            resolve(out);
          }
        };
        recorder.onerror = () => reject(new Error('MediaRecorder export failed.'));

        exportVideo.currentTime = editorState.trimStartSec;
        exportVideo.onseeked = () => {
          exportVideo.onseeked = null;
          recorder.start(200);
          exportVideo.play().catch(reject);

          const drawStep = () => {
            const ct = exportVideo.currentTime;
            const pct = Math.max(
              5,
              Math.min(
                98,
                Math.round(((ct - editorState.trimStartSec) / Math.max(0.2, trimmedDuration)) * 95)
              )
            );
            setExportProgress(pct);

            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, outW, outH);
            ctx.save();
            ctx.filter = filterCss;
            ctx.translate(outW * 0.5, outH * 0.5);
            ctx.rotate((editorState.rotationDeg * Math.PI) / 180);

            const drawCoverScale = Math.max(outW / effW, outH / effH);
            const dw = rawW * drawCoverScale;
            const dh = rawH * drawCoverScale;
            ctx.drawImage(exportVideo, -dw * 0.5, -dh * 0.5, dw, dh);
            ctx.restore();
            ctx.filter = 'none';

            if (editorState.overlayText.trim()) {
              ctx.save();
              ctx.font = `bold ${Math.round(outW * 0.052)}px system-ui, sans-serif`;
              ctx.textAlign = 'center';
              const yPos =
                editorState.overlayPosition === 'top'
                  ? outH * 0.14
                  : editorState.overlayPosition === 'center'
                  ? outH * 0.52
                  : outH * 0.84;
              ctx.fillStyle = 'rgba(0,0,0,0.45)';
              ctx.fillText(editorState.overlayText.trim(), outW * 0.5 + 2, yPos + 2);
              ctx.fillStyle = editorState.overlayColor;
              ctx.fillText(editorState.overlayText.trim(), outW * 0.5, yPos);
              ctx.restore();
            }

            if (editorState.stickerEmoji) {
              ctx.save();
              ctx.font = `${Math.round(outW * 0.13)}px system-ui, sans-serif`;
              ctx.textAlign = 'right';
              ctx.fillText(editorState.stickerEmoji, outW - 28, outH * 0.18);
              ctx.restore();
            }

            if (ct >= editorState.trimEndSec - 0.05 || exportVideo.ended) {
              exportVideo.pause();
              if (recorder.state !== 'inactive') recorder.stop();
              return;
            }
            rafId = requestAnimationFrame(drawStep);
          };

          rafId = requestAnimationFrame(drawStep);
        };
      });

      setExportProgress(100);
      soundService.playFanfare();
      onExportComplete(exportedBlob, finalDurLabel);
    } catch (err: any) {
      setExportError(err?.message || 'Could not export edited video. You can use original or retry.');
    } finally {
      cancelAnimationFrame(rafId);
      musicSession?.stop();
      audioCtx?.close().catch(() => {});
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/95 backdrop-blur-md flex flex-col text-white">
      {/* Header */}
      <header className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          disabled={isExporting}
          onClick={onClose}
          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold flex items-center gap-1 disabled:opacity-50"
        >
          <X className="w-4 h-4" />
          <span>Back</span>
        </button>

        <h2 className="text-sm font-black tracking-tight text-white">JoyEarn Video Editor</h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isExporting || !sourceBlob}
            onClick={handleSaveDraft}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-pink-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50"
            title="Save Draft Locally"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Draft</span>
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={handleRealExport}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 text-white text-xs font-black shadow-md disabled:opacity-60"
          >
            {isExporting ? `${exportProgress}%` : 'Done'}
          </button>
        </div>
      </header>

      {/* Alerts */}
      {draftSavedMsg && (
        <div className="bg-emerald-600/90 text-white text-xs font-bold px-4 py-2 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{draftSavedMsg}</span>
        </div>
      )}
      {exportError && (
        <div className="bg-rose-950 border-b border-rose-700 text-rose-200 text-xs font-semibold px-4 py-2 flex items-center justify-between gap-2">
          <span>{exportError}</span>
          {sourceBlob && (
            <button
              type="button"
              onClick={() => onExportComplete(sourceBlob, formatSec(durationSec))}
              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold shrink-0"
            >
              Use Original
            </button>
          )}
        </div>
      )}

      {/* Preview Stage */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-3 bg-black relative overflow-hidden">
        <div
          className={`relative bg-slate-950 overflow-hidden rounded-2xl border border-slate-800 flex items-center justify-center ${
            editorState.aspectPreset === '9:16'
              ? 'aspect-[9/16] h-full max-h-full'
              : editorState.aspectPreset === '1:1'
              ? 'aspect-square h-full max-h-full'
              : editorState.aspectPreset === '16:9'
              ? 'aspect-video w-full max-w-lg'
              : 'w-full h-full max-w-lg'
          }`}
        >
          <video
            ref={videoRef}
            src={sourceUrl}
            autoPlay
            playsInline
            onClick={togglePlayPause}
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            style={{
              filter: filterCss,
              transform: `rotate(${editorState.rotationDeg}deg)`,
            }}
            className={`w-full h-full ${
              editorState.aspectPreset === 'original' ? 'object-contain' : 'object-cover'
            } transition-transform`}
          />

          {/* Live Text Overlay Preview */}
          {editorState.overlayText.trim() && (
            <div
              className={`absolute left-3 right-3 text-center pointer-events-none font-black text-lg drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
                editorState.overlayPosition === 'top'
                  ? 'top-6'
                  : editorState.overlayPosition === 'center'
                  ? 'top-1/2 -translate-y-1/2'
                  : 'bottom-10'
              }`}
              style={{ color: editorState.overlayColor }}
            >
              {editorState.overlayText}
            </div>
          )}

          {/* Live Sticker Overlay Preview */}
          {editorState.stickerEmoji && (
            <div className="absolute top-5 right-5 text-4xl pointer-events-none drop-shadow-lg">
              {editorState.stickerEmoji}
            </div>
          )}

          {/* Play/Pause Button Overlay */}
          <button
            type="button"
            onClick={togglePlayPause}
            className="absolute bottom-3 left-3 w-9 h-9 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-white"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <span className="absolute bottom-3 right-3 bg-black/70 px-2 py-1 rounded-lg text-[11px] font-mono tabular-nums text-pink-200">
            {formatSec(currentTimeSec)} / {formatSec(editorState.trimEndSec - editorState.trimStartSec)}
          </span>
        </div>

        {/* Exporting Overlay */}
        {isExporting && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 z-30 p-6">
            <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
            <p className="text-sm font-black text-white">Exporting Edited Video ({exportProgress}%)</p>
            <div className="w-56 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#ec0078] to-pink-400 transition-all"
                style={{ width: `${Math.max(5, exportProgress)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Editor Tool Controls Panel */}
      <div className="bg-slate-900 border-t border-slate-800 p-3.5 space-y-3 shrink-0 max-w-xl w-full mx-auto">
        {/* Tool Selector Strip */}
        <div className="grid grid-cols-5 gap-1.5">
          {(
            [
              { id: 'trim', label: 'Trim', Icon: Scissors },
              { id: 'audio', label: 'Sound', Icon: Music2 },
              { id: 'text', label: 'Text', Icon: Type },
              { id: 'look', label: 'Color', Icon: Sliders },
              { id: 'transform', label: 'Crop', Icon: Crop },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setActiveTab(id);
              }}
              className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
                activeTab === id
                  ? 'bg-[#ec0078] text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Active Tool Panel */}
        {activeTab === 'trim' && (
          <div className="space-y-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-300">Trim Clip Window</span>
              <span className="text-pink-400 tabular-nums">
                {formatSec(editorState.trimStartSec)} → {formatSec(editorState.trimEndSec)}
              </span>
            </div>
            <div className="space-y-2">
              <label className="block text-[11px] text-slate-400">
                Start ({formatSec(editorState.trimStartSec)})
                <input
                  type="range"
                  min={0}
                  max={Math.max(0.5, durationSec - 0.5)}
                  step={0.1}
                  value={editorState.trimStartSec}
                  onChange={(e) => {
                    const next = clampTrimRange(Number(e.target.value), editorState.trimEndSec, durationSec);
                    setEditorState((p) => ({ ...p, trimStartSec: next.start, trimEndSec: next.end }));
                  }}
                  className="w-full accent-[#ec0078] mt-1"
                />
              </label>
              <label className="block text-[11px] text-slate-400">
                End ({formatSec(editorState.trimEndSec)})
                <input
                  type="range"
                  min={0.5}
                  max={Math.max(1, durationSec)}
                  step={0.1}
                  value={editorState.trimEndSec}
                  onChange={(e) => {
                    const next = clampTrimRange(editorState.trimStartSec, Number(e.target.value), durationSec);
                    setEditorState((p) => ({ ...p, trimStartSec: next.start, trimEndSec: next.end }));
                  }}
                  className="w-full accent-[#ec0078] mt-1"
                />
              </label>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-pink-400" />
                Speed
              </span>
              <div className="flex items-center gap-1">
                {SPEED_OPTIONS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setEditorState((p) => ({ ...p, playbackSpeed: spd }))}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                      editorState.playbackSpeed === spd
                        ? 'bg-[#ec0078] text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="space-y-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setEditorState((p) => ({ ...p, mutedOriginal: !p.mutedOriginal }))
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  editorState.mutedOriginal
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-800 text-slate-200'
                }`}
              >
                {editorState.mutedOriginal ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
                <span>{editorState.mutedOriginal ? 'Video Muted' : 'Video Audio On'}</span>
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                disabled={editorState.mutedOriginal}
                value={editorState.originalVolume}
                onChange={(e) =>
                  setEditorState((p) => ({ ...p, originalVolume: Number(e.target.value) }))
                }
                className="flex-1 accent-[#ec0078] disabled:opacity-40"
                aria-label="Original video volume"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 block">
                Royalty-Free Background Music
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {EDITOR_MUSIC_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      setEditorState((p) => ({
                        ...p,
                        musicTrackId: track.id as EditorMusicTrackId,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 ${
                      editorState.musicTrackId === track.id
                        ? 'bg-[#ec0078] text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {track.label}
                  </button>
                ))}
              </div>
              {editorState.musicTrackId !== 'none' && (
                <label className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>Music Vol</span>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={editorState.musicVolume}
                    onChange={(e) =>
                      setEditorState((p) => ({ ...p, musicVolume: Number(e.target.value) }))
                    }
                    className="flex-1 accent-pink-400"
                  />
                </label>
              )}
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="space-y-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800">
            <input
              type="text"
              maxLength={60}
              value={editorState.overlayText}
              onChange={(e) => setEditorState((p) => ({ ...p, overlayText: e.target.value }))}
              placeholder="Add text caption overlay on video..."
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {TEXT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setEditorState((p) => ({ ...p, overlayColor: hex }))}
                    className={`w-6 h-6 rounded-full border-2 ${
                      editorState.overlayColor === hex ? 'border-pink-500 scale-110' : 'border-slate-600'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Text color ${hex}`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                {(['top', 'center', 'bottom'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setEditorState((p) => ({ ...p, overlayPosition: pos }))}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold capitalize ${
                      editorState.overlayPosition === pos
                        ? 'bg-[#ec0078] text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <Smile className="w-4 h-4 text-pink-400 shrink-0" />
              <button
                type="button"
                onClick={() => setEditorState((p) => ({ ...p, stickerEmoji: null }))}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                  !editorState.stickerEmoji ? 'bg-[#ec0078] text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                None
              </button>
              {EDITOR_STICKERS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setEditorState((p) => ({ ...p, stickerEmoji: emoji }))}
                  className={`px-2 py-1 rounded-lg text-sm ${
                    editorState.stickerEmoji === emoji ? 'bg-pink-600' : 'bg-slate-800'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'look' && (
          <div className="grid grid-cols-2 gap-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800 text-[11px] text-slate-300">
            <label>
              Brightness ({editorState.color.brightness}%)
              <input
                type="range"
                min={70}
                max={130}
                value={editorState.color.brightness}
                onChange={(e) =>
                  setEditorState((p) => ({
                    ...p,
                    color: { ...p.color, brightness: Number(e.target.value) },
                  }))
                }
                className="w-full accent-[#ec0078]"
              />
            </label>
            <label>
              Contrast ({editorState.color.contrast}%)
              <input
                type="range"
                min={70}
                max={130}
                value={editorState.color.contrast}
                onChange={(e) =>
                  setEditorState((p) => ({
                    ...p,
                    color: { ...p.color, contrast: Number(e.target.value) },
                  }))
                }
                className="w-full accent-[#ec0078]"
              />
            </label>
            <label>
              Saturation ({editorState.color.saturation}%)
              <input
                type="range"
                min={50}
                max={160}
                value={editorState.color.saturation}
                onChange={(e) =>
                  setEditorState((p) => ({
                    ...p,
                    color: { ...p.color, saturation: Number(e.target.value) },
                  }))
                }
                className="w-full accent-[#ec0078]"
              />
            </label>
            <label>
              Warmth ({editorState.color.warmth}%)
              <input
                type="range"
                min={0}
                max={45}
                value={editorState.color.warmth}
                onChange={(e) =>
                  setEditorState((p) => ({
                    ...p,
                    color: { ...p.color, warmth: Number(e.target.value) },
                  }))
                }
                className="w-full accent-[#ec0078]"
              />
            </label>
          </div>
        )}

        {activeTab === 'transform' && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 rounded-2xl p-3 border border-slate-800">
            <button
              type="button"
              onClick={() =>
                setEditorState((p) => ({
                  ...p,
                  rotationDeg: (((p.rotationDeg + 90) % 360) as 0 | 90 | 180 | 270),
                }))
              }
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCw className="w-3.5 h-3.5 text-pink-400" />
              <span>Rotate ({editorState.rotationDeg}°)</span>
            </button>

            <div className="flex items-center gap-1">
              {(['9:16', '1:1', '16:9', 'original'] as EditorAspectPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setEditorState((p) => ({ ...p, aspectPreset: preset }))}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold capitalize ${
                    editorState.aspectPreset === preset
                      ? 'bg-[#ec0078] text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

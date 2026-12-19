import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Mic } from 'lucide-react';

interface VoicePostPlayerProps {
  audioUrl: string;
  title: string;
  creatorName: string;
  durationLabel?: string;
  isActive?: boolean;
  isMuted?: boolean;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const VoicePostPlayer: React.FC<VoicePostPlayerProps> = ({
  audioUrl,
  title,
  creatorName,
  durationLabel,
  isActive = true,
  isMuted = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!isActive && !el.paused) {
      el.pause();
      setIsPlaying(false);
    }
  }, [isActive]);

  const togglePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    const nextTime = Number(e.target.value);
    if (el && Number.isFinite(nextTime)) {
      el.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const bars = [18, 34, 24, 46, 30, 52, 38, 22, 44, 28, 36, 20];

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center px-6 bg-gradient-to-br from-[#210726] via-[#3c0a42] to-[#12041a] text-white"
      onClick={togglePlay}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="w-full max-w-xs rounded-3xl bg-white/10 border border-pink-400/25 backdrop-blur-md p-6 shadow-2xl flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
          <Mic className="w-8 h-8 text-white" />
        </div>

        <div className="text-center space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-pink-300">
            Voice Post
          </p>
          <h3 className="text-base font-extrabold line-clamp-2">{title}</h3>
          <p className="text-xs text-white/70">@{creatorName}</p>
        </div>

        <div className="flex items-end justify-center gap-1 h-14 w-full">
          {bars.map((h, idx) => (
            <span
              key={idx}
              style={{ height: `${isPlaying ? h : Math.max(10, Math.round(h * 0.45))}px` }}
              className={`w-1.5 rounded-full transition-all duration-300 ${
                isPlaying
                  ? 'bg-gradient-to-t from-pink-500 to-purple-300 animate-pulse'
                  : 'bg-white/30'
              }`}
            />
          ))}
        </div>

        <div className="w-full flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause voice post' : 'Play voice post'}
            className="w-11 h-11 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white flex items-center justify-center shrink-0 shadow-md"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>

          <div className="flex-1 space-y-1">
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.1}
              value={Math.min(currentTime, duration > 0 ? duration : 100)}
              onChange={handleSeek}
              className="w-full accent-pink-400 cursor-pointer h-1.5"
            />
            <div className="flex justify-between text-[10px] font-semibold text-white/70 tabular-nums">
              <span>{formatSeconds(currentTime)}</span>
              <span>{duration > 0 ? formatSeconds(duration) : durationLabel || '0:00'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

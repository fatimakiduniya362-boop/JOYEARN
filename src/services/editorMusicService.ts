export type EditorMusicTrackId =
  | 'none'
  | 'sunny_joy'
  | 'pastel_lofi'
  | 'acoustic_breeze'
  | 'cinematic_glow'
  | 'vlog_pop';

export interface EditorMusicTrack {
  id: EditorMusicTrackId;
  label: string;
  bpm: number;
  mood: string;
  notesHz: number[];
  waveform: OscillatorType;
}

export const EDITOR_MUSIC_TRACKS: EditorMusicTrack[] = [
  {
    id: 'none',
    label: 'Original Sound Only',
    bpm: 0,
    mood: 'No background music',
    notesHz: [],
    waveform: 'sine',
  },
  {
    id: 'sunny_joy',
    label: 'Sunny Joy',
    bpm: 112,
    mood: 'Bright & Uplifting',
    notesHz: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25], // C major arpeggio
    waveform: 'triangle',
  },
  {
    id: 'pastel_lofi',
    label: 'Pastel Lo-Fi',
    bpm: 84,
    mood: 'Warm & Cozy',
    notesHz: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0], // Fmaj7 calm
    waveform: 'sine',
  },
  {
    id: 'acoustic_breeze',
    label: 'Acoustic Breeze',
    bpm: 98,
    mood: 'Gentle Travel',
    notesHz: [392.0, 493.88, 587.33, 739.99, 587.33, 493.88], // Gmaj7
    waveform: 'triangle',
  },
  {
    id: 'cinematic_glow',
    label: 'Golden Cinematic',
    bpm: 76,
    mood: 'Inspiring Ambient',
    notesHz: [293.66, 440.0, 523.25, 659.25, 523.25, 440.0],
    waveform: 'sine',
  },
  {
    id: 'vlog_pop',
    label: 'Happy Vlog Beat',
    bpm: 120,
    mood: 'Energetic & Fun',
    notesHz: [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99],
    waveform: 'triangle',
  },
];

export interface ProceduralMusicSession {
  stop: () => void;
  setVolume: (vol: number) => void;
}

/**
 * Generates 100% original, royalty-free Web Audio music that routes cleanly
 * into speakers for preview OR into a MediaStreamAudioDestinationNode for real video export.
 */
export function startProceduralMusic(
  ctx: AudioContext,
  destination: AudioNode,
  trackId: EditorMusicTrackId,
  initialVolume: number = 0.35
): ProceduralMusicSession | null {
  const track = EDITOR_MUSIC_TRACKS.find((t) => t.id === trackId);
  if (!track || track.id === 'none' || track.notesHz.length === 0) {
    return null;
  }

  const masterGain = ctx.createGain();
  masterGain.gain.value = Math.max(0, Math.min(1, initialVolume * 0.45));

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = track.id === 'pastel_lofi' ? 1400 : 2800;

  masterGain.connect(filter);
  filter.connect(destination);

  let stepIdx = 0;
  let stopped = false;
  const intervalMs = Math.max(180, Math.round((60 / track.bpm / 2) * 1000));

  const playNote = () => {
    if (stopped || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    const freq = track.notesHz[stepIdx % track.notesHz.length];
    stepIdx++;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = track.waveform;
    osc.frequency.setValueAtTime(freq, now);

    const dur = (intervalMs / 1000) * 1.35;
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(env);
    env.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    // Warm root bass every 4 steps
    if (stepIdx % 4 === 1) {
      const bassOsc = ctx.createOscillator();
      const bassEnv = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(track.notesHz[0] * 0.5, now);
      bassEnv.gain.setValueAtTime(0.001, now);
      bassEnv.gain.exponentialRampToValueAtTime(0.22, now + 0.05);
      bassEnv.gain.exponentialRampToValueAtTime(0.001, now + dur * 2.2);
      bassOsc.connect(bassEnv);
      bassEnv.connect(masterGain);
      bassOsc.start(now);
      bassOsc.stop(now + dur * 2.25);
    }
  };

  playNote();
  const timer = window.setInterval(playNote, intervalMs);

  return {
    stop: () => {
      stopped = true;
      window.clearInterval(timer);
      try {
        masterGain.disconnect();
        filter.disconnect();
      } catch {}
    },
    setVolume: (vol: number) => {
      try {
        masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol * 0.45)), ctx.currentTime, 0.04);
      } catch {}
    },
  };
}

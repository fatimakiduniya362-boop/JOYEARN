import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { $ as RotateCw, Nn as CircleCheck, Nt as LoaderCircle, Q as Save, Qt as Gauge, R as Smile, V as SlidersVertical, Z as Scissors, at as Play, b as Type, c as VolumeX, l as Volume2, lt as Pause, pt as Music2, r as X, vn as Crop } from "./vendor-ui-JvhZ-o4O.js";
import { a as isStaticOrWorkerOrigin, n as apiFetch } from "./platformApiService-BGTnIm-3.js";
import { Ir as getVideoBlob, Pr as deleteVideoBlob, Rr as saveVideoBlob, nn as soundService } from "./index-C-t0lOK-.js";
// src/services/editorMusicService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var EDITOR_MUSIC_TRACKS = [
	{
		id: "none",
		label: "Original Sound Only",
		bpm: 0,
		mood: "No background music",
		notesHz: [],
		waveform: "sine"
	},
	{
		id: "sunny_joy",
		label: "Sunny Joy",
		bpm: 112,
		mood: "Bright & Uplifting",
		notesHz: [
			523.25,
			659.25,
			783.99,
			1046.5,
			783.99,
			659.25
		],
		waveform: "triangle"
	},
	{
		id: "pastel_lofi",
		label: "Pastel Lo-Fi",
		bpm: 84,
		mood: "Warm & Cozy",
		notesHz: [
			349.23,
			440,
			523.25,
			659.25,
			523.25,
			440
		],
		waveform: "sine"
	},
	{
		id: "acoustic_breeze",
		label: "Acoustic Breeze",
		bpm: 98,
		mood: "Gentle Travel",
		notesHz: [
			392,
			493.88,
			587.33,
			739.99,
			587.33,
			493.88
		],
		waveform: "triangle"
	},
	{
		id: "cinematic_glow",
		label: "Golden Cinematic",
		bpm: 76,
		mood: "Inspiring Ambient",
		notesHz: [
			293.66,
			440,
			523.25,
			659.25,
			523.25,
			440
		],
		waveform: "sine"
	},
	{
		id: "vlog_pop",
		label: "Happy Vlog Beat",
		bpm: 120,
		mood: "Energetic & Fun",
		notesHz: [
			587.33,
			739.99,
			880,
			1174.66,
			880,
			739.99
		],
		waveform: "triangle"
	}
];
/**
* Generates 100% original, royalty-free Web Audio music that routes cleanly
* into speakers for preview OR into a MediaStreamAudioDestinationNode for real video export.
*/
function startProceduralMusic(ctx, destination, trackId, initialVolume = .35) {
	const track = EDITOR_MUSIC_TRACKS.find((t) => t.id === trackId);
	if (!track || track.id === "none" || track.notesHz.length === 0) return null;
	const masterGain = ctx.createGain();
	masterGain.gain.value = Math.max(0, Math.min(1, initialVolume * .45));
	const filter = ctx.createBiquadFilter();
	filter.type = "lowpass";
	filter.frequency.value = track.id === "pastel_lofi" ? 1400 : 2800;
	masterGain.connect(filter);
	filter.connect(destination);
	let stepIdx = 0;
	let stopped = false;
	const intervalMs = Math.max(180, Math.round(60 / track.bpm / 2 * 1e3));
	const playNote = () => {
		if (stopped || ctx.state === "closed") return;
		const now = ctx.currentTime;
		const freq = track.notesHz[stepIdx % track.notesHz.length];
		stepIdx++;
		const osc = ctx.createOscillator();
		const env = ctx.createGain();
		osc.type = track.waveform;
		osc.frequency.setValueAtTime(freq, now);
		const dur = intervalMs / 1e3 * 1.35;
		env.gain.setValueAtTime(.001, now);
		env.gain.exponentialRampToValueAtTime(.28, now + .03);
		env.gain.exponentialRampToValueAtTime(.001, now + dur);
		osc.connect(env);
		env.connect(masterGain);
		osc.start(now);
		osc.stop(now + dur + .02);
		if (stepIdx % 4 === 1) {
			const bassOsc = ctx.createOscillator();
			const bassEnv = ctx.createGain();
			bassOsc.type = "sine";
			bassOsc.frequency.setValueAtTime(track.notesHz[0] * .5, now);
			bassEnv.gain.setValueAtTime(.001, now);
			bassEnv.gain.exponentialRampToValueAtTime(.22, now + .05);
			bassEnv.gain.exponentialRampToValueAtTime(.001, now + dur * 2.2);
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
		setVolume: (vol) => {
			try {
				masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol * .45)), ctx.currentTime, .04);
			} catch {}
		}
	};
}
// src/components/VideoEditorModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var DRAFTS_STORAGE_KEY = "joyearn_video_editor_drafts_v1";
function clampTrimRange(startSec, endSec, totalDurationSec) {
	const safeTotal = Math.max(.5, Number.isFinite(totalDurationSec) ? totalDurationSec : 1);
	const s = Math.max(0, Math.min(safeTotal - .5, Number.isFinite(startSec) ? startSec : 0));
	const e = Math.max(s + .5, Math.min(safeTotal, Number.isFinite(endSec) ? endSec : safeTotal));
	return {
		start: Number(s.toFixed(2)),
		end: Number(e.toFixed(2))
	};
}
function buildEditorFilterCss(color) {
	return `brightness(${(color.brightness / 100).toFixed(2)}) contrast(${(color.contrast / 100).toFixed(2)}) saturate(${(color.saturation / 100).toFixed(2)}) sepia(${(color.warmth / 100).toFixed(2)})`;
}
function getVideoDrafts() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
async function saveVideoDraft(blob, title, editorState) {
	const id = `draft_${Date.now()}`;
	const mediaId = `media_${id}`;
	await saveVideoBlob(mediaId, blob, blob.type || "video/mp4", `${title || "draft"}.mp4`);
	const record = {
		id,
		mediaId,
		title: title || `JoyEarn Draft ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`,
		createdAt: (/* @__PURE__ */ new Date()).toISOString(),
		editorState
	};
	if (typeof window !== "undefined") {
		const next = [record, ...getVideoDrafts().filter((d) => d.id !== id)].slice(0, 8);
		try {
			localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
		} catch {}
	}
	return record;
}
var EDITOR_STICKERS = [
	"✨",
	"🌸",
	"🎓",
	"❤️",
	"🔥",
	"⭐",
	"🎬",
	"🌟"
];
var TEXT_COLORS = [
	"#ffffff",
	"#f472b6",
	"#fde047",
	"#38bdf8",
	"#34d399",
	"#111827"
];
var SPEED_OPTIONS = [
	.5,
	1,
	1.25,
	1.5,
	2
];
var VideoEditorModal = ({ isOpen, sourceBlob, sourceUrl, initialTitle = "", onClose, onExportComplete }) => {
	const videoRef = (0, import_react.useRef)(null);
	const musicAudioCtxRef = (0, import_react.useRef)(null);
	const musicSessionRef = (0, import_react.useRef)(null);
	const [durationSec, setDurationSec] = (0, import_react.useState)(15);
	const [currentTimeSec, setCurrentTimeSec] = (0, import_react.useState)(0);
	const [isPlaying, setIsPlaying] = (0, import_react.useState)(true);
	const [activeTab, setActiveTab] = (0, import_react.useState)("trim");
	const [isExporting, setIsExporting] = (0, import_react.useState)(false);
	const [exportProgress, setExportProgress] = (0, import_react.useState)(0);
	const [exportError, setExportError] = (0, import_react.useState)(null);
	const [draftSavedMsg, setDraftSavedMsg] = (0, import_react.useState)(null);
	const [editorState, setEditorState] = (0, import_react.useState)({
		trimStartSec: 0,
		trimEndSec: 15,
		mutedOriginal: false,
		originalVolume: 1,
		musicTrackId: "none",
		musicVolume: .4,
		overlayText: "",
		overlayColor: "#ffffff",
		overlayPosition: "bottom",
		stickerEmoji: null,
		playbackSpeed: 1,
		rotationDeg: 0,
		aspectPreset: "9:16",
		color: {
			brightness: 100,
			contrast: 100,
			saturation: 105,
			warmth: 0
		}
	});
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
	(0, import_react.useEffect)(() => {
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
	(0, import_react.useEffect)(() => {
		const vid = videoRef.current;
		if (!vid) return;
		vid.muted = editorState.mutedOriginal;
		vid.volume = Math.max(0, Math.min(1, editorState.originalVolume));
		vid.playbackRate = editorState.playbackSpeed;
	}, [
		editorState.mutedOriginal,
		editorState.originalVolume,
		editorState.playbackSpeed
	]);
	(0, import_react.useEffect)(() => {
		stopMusicPreview();
		if (!isOpen || !isPlaying || editorState.musicTrackId === "none" || isExporting) return;
		try {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return;
			const ctx = new AudioCtx();
			musicAudioCtxRef.current = ctx;
			musicSessionRef.current = startProceduralMusic(ctx, ctx.destination, editorState.musicTrackId, editorState.musicVolume);
		} catch {}
		return () => stopMusicPreview();
	}, [
		isOpen,
		isPlaying,
		editorState.musicTrackId,
		isExporting
	]);
	(0, import_react.useEffect)(() => {
		if (musicSessionRef.current) musicSessionRef.current.setVolume(editorState.musicVolume);
	}, [editorState.musicVolume]);
	const filterCss = (0, import_react.useMemo)(() => buildEditorFilterCss(editorState.color), [editorState.color]);
	const hasDestructiveEdits = (0, import_react.useMemo)(() => {
		const trimmed = editorState.trimStartSec > .1 || editorState.trimEndSec < Math.max(.5, durationSec - .15);
		const audioChanged = editorState.mutedOriginal || editorState.originalVolume < .98 || editorState.musicTrackId !== "none";
		const visualChanged = Boolean(editorState.overlayText.trim()) || Boolean(editorState.stickerEmoji) || editorState.rotationDeg !== 0 || editorState.aspectPreset !== "original" || editorState.playbackSpeed !== 1 || editorState.color.brightness !== 100 || editorState.color.contrast !== 100 || editorState.color.saturation !== 105 || editorState.color.warmth !== 0;
		return trimmed || audioChanged || visualChanged;
	}, [editorState, durationSec]);
	if (!isOpen || !sourceUrl) return null;
	const formatSec = (s) => {
		return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
	};
	const handleLoadedMetadata = (e) => {
		const dur = e.currentTarget.duration;
		if (Number.isFinite(dur) && dur > 0) {
			const clamped = Number(dur.toFixed(1));
			setDurationSec(clamped);
			setEditorState((prev) => ({
				...prev,
				trimStartSec: 0,
				trimEndSec: clamped
			}));
		}
	};
	const handleTimeUpdate = (e) => {
		const vid = e.currentTarget;
		const t = vid.currentTime;
		setCurrentTimeSec(t);
		if (t >= editorState.trimEndSec || t < editorState.trimStartSec) vid.currentTime = editorState.trimStartSec;
	};
	const togglePlayPause = () => {
		const vid = videoRef.current;
		if (!vid) return;
		if (vid.paused) {
			if (vid.currentTime < editorState.trimStartSec || vid.currentTime >= editorState.trimEndSec) vid.currentTime = editorState.trimStartSec;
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
			await saveVideoDraft(sourceBlob, initialTitle || "My Edited Vlog", editorState);
			setDraftSavedMsg("Draft saved locally! You can continue editing or export now.");
			setTimeout(() => setDraftSavedMsg(null), 3e3);
		} catch {
			setExportError("Could not save draft locally.");
		}
	};
	const handleRealExport = async () => {
		if (isExporting) return;
		setExportError(null);
		const trimmedDuration = Math.max(.5, editorState.trimEndSec - editorState.trimStartSec);
		const finalDurLabel = formatSec(Math.round(trimmedDuration / editorState.playbackSpeed));
		if (!hasDestructiveEdits && sourceBlob) {
			soundService.playClick();
			onExportComplete(sourceBlob, finalDurLabel);
			return;
		}
		if (typeof MediaRecorder === "undefined") {
			if (sourceBlob) onExportComplete(sourceBlob, finalDurLabel);
			else setExportError("Video export is unsupported on this browser.");
			return;
		}
		setIsExporting(true);
		setExportProgress(3);
		stopMusicPreview();
		if (videoRef.current) videoRef.current.pause();
		setIsPlaying(false);
		const exportVideo = document.createElement("video");
		exportVideo.src = sourceUrl;
		exportVideo.playsInline = true;
		exportVideo.crossOrigin = "anonymous";
		exportVideo.muted = editorState.mutedOriginal;
		exportVideo.volume = editorState.mutedOriginal ? 0 : editorState.originalVolume;
		exportVideo.playbackRate = editorState.playbackSpeed;
		let audioCtx = null;
		let musicSession = null;
		let rafId = 0;
		try {
			await new Promise((resolve, reject) => {
				const timer = window.setTimeout(() => reject(/* @__PURE__ */ new Error("Video load timed out.")), 8e3);
				exportVideo.onloadedmetadata = () => {
					window.clearTimeout(timer);
					resolve();
				};
				exportVideo.onerror = () => {
					window.clearTimeout(timer);
					reject(/* @__PURE__ */ new Error("Could not decode video for export."));
				};
			});
			const rawW = exportVideo.videoWidth || 720;
			const rawH = exportVideo.videoHeight || 1280;
			const rotated = editorState.rotationDeg === 90 || editorState.rotationDeg === 270;
			const effW = rotated ? rawH : rawW;
			const effH = rotated ? rawW : rawH;
			let outW = 720;
			let outH = 1280;
			if (editorState.aspectPreset === "9:16") {
				outW = 720;
				outH = 1280;
			} else if (editorState.aspectPreset === "1:1") {
				outW = 720;
				outH = 720;
			} else if (editorState.aspectPreset === "16:9") {
				outW = 1280;
				outH = 720;
			} else {
				const scale = Math.min(1, 1080 / Math.max(effW, effH));
				outW = Math.max(320, Math.round(effW * scale));
				outH = Math.max(320, Math.round(effH * scale));
			}
			const canvas = document.createElement("canvas");
			canvas.width = outW;
			canvas.height = outH;
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("Canvas 2D unavailable.");
			const canvasStream = canvas.captureStream(30);
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			let combinedStream = canvasStream;
			if (AudioCtx) {
				audioCtx = new AudioCtx();
				const dest = audioCtx.createMediaStreamDestination();
				if (!editorState.mutedOriginal && editorState.originalVolume > 0) try {
					const mediaSrc = audioCtx.createMediaElementSource(exportVideo);
					const origGain = audioCtx.createGain();
					origGain.gain.value = editorState.originalVolume;
					mediaSrc.connect(origGain);
					origGain.connect(dest);
				} catch {}
				if (editorState.musicTrackId !== "none") musicSession = startProceduralMusic(audioCtx, dest, editorState.musicTrackId, editorState.musicVolume);
				const mixedAudioTracks = dest.stream.getAudioTracks();
				if (mixedAudioTracks.length > 0) combinedStream = new MediaStream([...canvasStream.getVideoTracks(), ...mixedAudioTracks]);
			}
			const chosenMime = [
				"video/webm;codecs=vp9,opus",
				"video/webm;codecs=vp8,opus",
				"video/webm",
				"video/mp4"
			].find((m) => MediaRecorder.isTypeSupported?.(m)) || "";
			const recorder = new MediaRecorder(combinedStream, chosenMime ? {
				mimeType: chosenMime,
				videoBitsPerSecond: 25e5
			} : void 0);
			const chunks = [];
			recorder.ondataavailable = (ev) => {
				if (ev.data && ev.data.size > 0) chunks.push(ev.data);
			};
			const exportedBlob = await new Promise((resolve, reject) => {
				recorder.onstop = () => {
					const out = new Blob(chunks, { type: chosenMime || recorder.mimeType || "video/webm" });
					if (out.size === 0) reject(/* @__PURE__ */ new Error("Exported video was empty."));
					else resolve(out);
				};
				recorder.onerror = () => reject(/* @__PURE__ */ new Error("MediaRecorder export failed."));
				exportVideo.currentTime = editorState.trimStartSec;
				exportVideo.onseeked = () => {
					exportVideo.onseeked = null;
					recorder.start(200);
					exportVideo.play().catch(reject);
					const drawStep = () => {
						const ct = exportVideo.currentTime;
						const pct = Math.max(5, Math.min(98, Math.round((ct - editorState.trimStartSec) / Math.max(.2, trimmedDuration) * 95)));
						setExportProgress(pct);
						ctx.fillStyle = "#000000";
						ctx.fillRect(0, 0, outW, outH);
						ctx.save();
						ctx.filter = filterCss;
						ctx.translate(outW * .5, outH * .5);
						ctx.rotate(editorState.rotationDeg * Math.PI / 180);
						const drawCoverScale = Math.max(outW / effW, outH / effH);
						const dw = rawW * drawCoverScale;
						const dh = rawH * drawCoverScale;
						ctx.drawImage(exportVideo, -dw * .5, -dh * .5, dw, dh);
						ctx.restore();
						ctx.filter = "none";
						if (editorState.overlayText.trim()) {
							ctx.save();
							ctx.font = `bold ${Math.round(outW * .052)}px system-ui, sans-serif`;
							ctx.textAlign = "center";
							const yPos = editorState.overlayPosition === "top" ? outH * .14 : editorState.overlayPosition === "center" ? outH * .52 : outH * .84;
							ctx.fillStyle = "rgba(0,0,0,0.45)";
							ctx.fillText(editorState.overlayText.trim(), outW * .5 + 2, yPos + 2);
							ctx.fillStyle = editorState.overlayColor;
							ctx.fillText(editorState.overlayText.trim(), outW * .5, yPos);
							ctx.restore();
						}
						if (editorState.stickerEmoji) {
							ctx.save();
							ctx.font = `${Math.round(outW * .13)}px system-ui, sans-serif`;
							ctx.textAlign = "right";
							ctx.fillText(editorState.stickerEmoji, outW - 28, outH * .18);
							ctx.restore();
						}
						if (ct >= editorState.trimEndSec - .05 || exportVideo.ended) {
							exportVideo.pause();
							if (recorder.state !== "inactive") recorder.stop();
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
		} catch (err) {
			setExportError(err?.message || "Could not export edited video. You can use original or retry.");
		} finally {
			cancelAnimationFrame(rafId);
			musicSession?.stop();
			audioCtx?.close().catch(() => {});
			setIsExporting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[110] bg-slate-950/95 backdrop-blur-md flex flex-col text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: isExporting,
						onClick: onClose,
						className: "px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold flex items-center gap-1 disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-black tracking-tight text-white",
						children: "JoyEarn Video Editor"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: isExporting || !sourceBlob,
							onClick: handleSaveDraft,
							className: "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-pink-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50",
							title: "Save Draft Locally",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Draft" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: isExporting,
							onClick: handleRealExport,
							className: "px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 text-white text-xs font-black shadow-md disabled:opacity-60",
							children: isExporting ? `${exportProgress}%` : "Done"
						})]
					})
				]
			}),
			draftSavedMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-emerald-600/90 text-white text-xs font-bold px-4 py-2 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: draftSavedMsg })]
			}),
			exportError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-rose-950 border-b border-rose-700 text-rose-200 text-xs font-semibold px-4 py-2 flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: exportError }), sourceBlob && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onExportComplete(sourceBlob, formatSec(durationSec)),
					className: "px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold shrink-0",
					children: "Use Original"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-h-0 flex items-center justify-center p-3 bg-black relative overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `relative bg-slate-950 overflow-hidden rounded-2xl border border-slate-800 flex items-center justify-center ${editorState.aspectPreset === "9:16" ? "aspect-[9/16] h-full max-h-full" : editorState.aspectPreset === "1:1" ? "aspect-square h-full max-h-full" : editorState.aspectPreset === "16:9" ? "aspect-video w-full max-w-lg" : "w-full h-full max-w-lg"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							ref: videoRef,
							src: sourceUrl,
							autoPlay: true,
							playsInline: true,
							onClick: togglePlayPause,
							onLoadedMetadata: handleLoadedMetadata,
							onTimeUpdate: handleTimeUpdate,
							style: {
								filter: filterCss,
								transform: `rotate(${editorState.rotationDeg}deg)`
							},
							className: `w-full h-full ${editorState.aspectPreset === "original" ? "object-contain" : "object-cover"} transition-transform`
						}),
						editorState.overlayText.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `absolute left-3 right-3 text-center pointer-events-none font-black text-lg drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${editorState.overlayPosition === "top" ? "top-6" : editorState.overlayPosition === "center" ? "top-1/2 -translate-y-1/2" : "bottom-10"}`,
							style: { color: editorState.overlayColor },
							children: editorState.overlayText
						}),
						editorState.stickerEmoji && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-5 right-5 text-4xl pointer-events-none drop-shadow-lg",
							children: editorState.stickerEmoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: togglePlayPause,
							className: "absolute bottom-3 left-3 w-9 h-9 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-white",
							"aria-label": isPlaying ? "Pause" : "Play",
							children: isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 ml-0.5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "absolute bottom-3 right-3 bg-black/70 px-2 py-1 rounded-lg text-[11px] font-mono tabular-nums text-pink-200",
							children: [
								formatSec(currentTimeSec),
								" / ",
								formatSec(editorState.trimEndSec - editorState.trimStartSec)
							]
						})
					]
				}), isExporting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-0 bg-black/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 z-30 p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-10 h-10 text-pink-500 animate-spin" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-black text-white",
							children: [
								"Exporting Edited Video (",
								exportProgress,
								"%)"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-56 h-2 bg-slate-800 rounded-full overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full bg-gradient-to-r from-[#ec0078] to-pink-400 transition-all",
								style: { width: `${Math.max(5, exportProgress)}%` }
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-slate-900 border-t border-slate-800 p-3.5 space-y-3 shrink-0 max-w-xl w-full mx-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-5 gap-1.5",
						children: [
							{
								id: "trim",
								label: "Trim",
								Icon: Scissors
							},
							{
								id: "audio",
								label: "Sound",
								Icon: Music2
							},
							{
								id: "text",
								label: "Text",
								Icon: Type
							},
							{
								id: "look",
								label: "Color",
								Icon: SlidersVertical
							},
							{
								id: "transform",
								label: "Crop",
								Icon: Crop
							}
						].map(({ id, label, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setActiveTab(id);
							},
							className: `py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${activeTab === id ? "bg-[#ec0078] text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
						}, id))
					}),
					activeTab === "trim" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-300",
									children: "Trim Clip Window"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-pink-400 tabular-nums",
									children: [
										formatSec(editorState.trimStartSec),
										" → ",
										formatSec(editorState.trimEndSec)
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-[11px] text-slate-400",
									children: [
										"Start (",
										formatSec(editorState.trimStartSec),
										")",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 0,
											max: Math.max(.5, durationSec - .5),
											step: .1,
											value: editorState.trimStartSec,
											onChange: (e) => {
												const next = clampTrimRange(Number(e.target.value), editorState.trimEndSec, durationSec);
												setEditorState((p) => ({
													...p,
													trimStartSec: next.start,
													trimEndSec: next.end
												}));
											},
											className: "w-full accent-[#ec0078] mt-1"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-[11px] text-slate-400",
									children: [
										"End (",
										formatSec(editorState.trimEndSec),
										")",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: .5,
											max: Math.max(1, durationSec),
											step: .1,
											value: editorState.trimEndSec,
											onChange: (e) => {
												const next = clampTrimRange(editorState.trimStartSec, Number(e.target.value), durationSec);
												setEditorState((p) => ({
													...p,
													trimStartSec: next.start,
													trimEndSec: next.end
												}));
											},
											className: "w-full accent-[#ec0078] mt-1"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-bold text-slate-300 flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "w-3.5 h-3.5 text-pink-400" }), "Speed"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1",
									children: SPEED_OPTIONS.map((spd) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setEditorState((p) => ({
											...p,
											playbackSpeed: spd
										})),
										className: `px-2 py-1 rounded-lg text-[11px] font-bold ${editorState.playbackSpeed === spd ? "bg-[#ec0078] text-white" : "bg-slate-800 text-slate-300"}`,
										children: [spd, "x"]
									}, spd))
								})]
							})
						]
					}),
					activeTab === "audio" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setEditorState((p) => ({
									...p,
									mutedOriginal: !p.mutedOriginal
								})),
								className: `px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${editorState.mutedOriginal ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-200"}`,
								children: [editorState.mutedOriginal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editorState.mutedOriginal ? "Video Muted" : "Video Audio On" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 0,
								max: 1,
								step: .05,
								disabled: editorState.mutedOriginal,
								value: editorState.originalVolume,
								onChange: (e) => setEditorState((p) => ({
									...p,
									originalVolume: Number(e.target.value)
								})),
								className: "flex-1 accent-[#ec0078] disabled:opacity-40",
								"aria-label": "Original video volume"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-bold text-slate-400 block",
									children: "Royalty-Free Background Music"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1.5 overflow-x-auto pb-1",
									children: EDITOR_MUSIC_TRACKS.map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEditorState((p) => ({
											...p,
											musicTrackId: track.id
										})),
										className: `px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 ${editorState.musicTrackId === track.id ? "bg-[#ec0078] text-white" : "bg-slate-800 text-slate-300"}`,
										children: track.label
									}, track.id))
								}),
								editorState.musicTrackId !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-[11px] text-slate-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Music Vol" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: .05,
										max: 1,
										step: .05,
										value: editorState.musicVolume,
										onChange: (e) => setEditorState((p) => ({
											...p,
											musicVolume: Number(e.target.value)
										})),
										className: "flex-1 accent-pink-400"
									})]
								})
							]
						})]
					}),
					activeTab === "text" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: 60,
								value: editorState.overlayText,
								onChange: (e) => setEditorState((p) => ({
									...p,
									overlayText: e.target.value
								})),
								placeholder: "Add text caption overlay on video...",
								className: "w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1.5",
									children: TEXT_COLORS.map((hex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEditorState((p) => ({
											...p,
											overlayColor: hex
										})),
										className: `w-6 h-6 rounded-full border-2 ${editorState.overlayColor === hex ? "border-pink-500 scale-110" : "border-slate-600"}`,
										style: { backgroundColor: hex },
										"aria-label": `Text color ${hex}`
									}, hex))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1",
									children: [
										"top",
										"center",
										"bottom"
									].map((pos) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEditorState((p) => ({
											...p,
											overlayPosition: pos
										})),
										className: `px-2 py-1 rounded-lg text-[10px] font-bold capitalize ${editorState.overlayPosition === pos ? "bg-[#ec0078] text-white" : "bg-slate-800 text-slate-300"}`,
										children: pos
									}, pos))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 overflow-x-auto",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smile, { className: "w-4 h-4 text-pink-400 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEditorState((p) => ({
											...p,
											stickerEmoji: null
										})),
										className: `px-2 py-1 rounded-lg text-[11px] font-bold ${!editorState.stickerEmoji ? "bg-[#ec0078] text-white" : "bg-slate-800 text-slate-300"}`,
										children: "None"
									}),
									EDITOR_STICKERS.map((emoji) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEditorState((p) => ({
											...p,
											stickerEmoji: emoji
										})),
										className: `px-2 py-1 rounded-lg text-sm ${editorState.stickerEmoji === emoji ? "bg-pink-600" : "bg-slate-800"}`,
										children: emoji
									}, emoji))
								]
							})
						]
					}),
					activeTab === "look" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2.5 bg-slate-950 rounded-2xl p-3 border border-slate-800 text-[11px] text-slate-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
								"Brightness (",
								editorState.color.brightness,
								"%)",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 70,
									max: 130,
									value: editorState.color.brightness,
									onChange: (e) => setEditorState((p) => ({
										...p,
										color: {
											...p.color,
											brightness: Number(e.target.value)
										}
									})),
									className: "w-full accent-[#ec0078]"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
								"Contrast (",
								editorState.color.contrast,
								"%)",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 70,
									max: 130,
									value: editorState.color.contrast,
									onChange: (e) => setEditorState((p) => ({
										...p,
										color: {
											...p.color,
											contrast: Number(e.target.value)
										}
									})),
									className: "w-full accent-[#ec0078]"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
								"Saturation (",
								editorState.color.saturation,
								"%)",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 50,
									max: 160,
									value: editorState.color.saturation,
									onChange: (e) => setEditorState((p) => ({
										...p,
										color: {
											...p.color,
											saturation: Number(e.target.value)
										}
									})),
									className: "w-full accent-[#ec0078]"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
								"Warmth (",
								editorState.color.warmth,
								"%)",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 45,
									value: editorState.color.warmth,
									onChange: (e) => setEditorState((p) => ({
										...p,
										color: {
											...p.color,
											warmth: Number(e.target.value)
										}
									})),
									className: "w-full accent-[#ec0078]"
								})
							] })
						]
					}),
					activeTab === "transform" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 bg-slate-950 rounded-2xl p-3 border border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setEditorState((p) => ({
								...p,
								rotationDeg: (p.rotationDeg + 90) % 360
							})),
							className: "px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "w-3.5 h-3.5 text-pink-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Rotate (",
								editorState.rotationDeg,
								"°)"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1",
							children: [
								"9:16",
								"1:1",
								"16:9",
								"original"
							].map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setEditorState((p) => ({
									...p,
									aspectPreset: preset
								})),
								className: `px-2.5 py-1.5 rounded-xl text-xs font-bold capitalize ${editorState.aspectPreset === preset ? "bg-[#ec0078] text-white" : "bg-slate-800 text-slate-300"}`,
								children: preset
							}, preset))
						})]
					})
				]
			})
		]
	});
};
// src/services/vlogStudioService.ts
var STUDIO_DRAFTS_PREFIX = "joyearn_studio_drafts_";
function parseHashtagsInput(input) {
	if (!input) return [];
	const rawTokens = input.split(/[\s,]+/).map((t) => t.trim().replace(/^#+/, "").replace(/[^a-zA-Z0-9_]/g, "").toLowerCase()).filter((t) => t.length >= 2 && t.length <= 32);
	return Array.from(new Set(rawTokens)).slice(0, 12).map((t) => `#${t}`);
}
function extractHashtagsFromText(text) {
	if (!text) return [];
	const matches = text.match(/#([a-zA-Z0-9_]{2,32})/g) || [];
	return Array.from(new Set(matches.map((m) => m.toLowerCase()))).slice(0, 12);
}
function listLocalDrafts(uid) {
	if (typeof window === "undefined" || !uid) return [];
	try {
		const raw = localStorage.getItem(`${STUDIO_DRAFTS_PREFIX}${uid}`);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
async function listStudioDrafts(uid) {
	if (!uid || uid === "guest") return [];
	const local = listLocalDrafts(uid);
	if (isStaticOrWorkerOrigin()) {
		local.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
		return local;
	}
	const remote = await apiFetch("/api/v1/drafts", { requireAuth: true });
	if (remote.ok && Array.isArray(remote.data?.drafts)) {
		const localMap = new Map(local.map((d) => [d.id, d]));
		const seen = /* @__PURE__ */ new Set();
		const merged = [];
		for (const remoteDraft of remote.data.drafts) {
			seen.add(remoteDraft.id);
			const localMatch = localMap.get(remoteDraft.id);
			merged.push({
				...remoteDraft,
				videoBlobKey: remoteDraft.videoBlobKey || localMatch?.videoBlobKey,
				videoFileName: remoteDraft.videoFileName || localMatch?.videoFileName,
				videoMimeType: remoteDraft.videoMimeType || localMatch?.videoMimeType,
				fileSizeMb: remoteDraft.fileSizeMb ?? localMatch?.fileSizeMb
			});
		}
		for (const ld of local) if (!seen.has(ld.id)) merged.push(ld);
		merged.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
		try {
			localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${uid}`, JSON.stringify(merged));
		} catch {}
		return merged;
	}
	return local;
}
async function saveStudioDraft(draft) {
	const id = draft.id || `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
	const { videoBlob, ...metadataFields } = draft;
	let videoBlobKey = metadataFields.videoBlobKey;
	let videoFileName = metadataFields.videoFileName;
	let videoMimeType = metadataFields.videoMimeType;
	let fileSizeMb = metadataFields.fileSizeMb;
	if (videoBlob && videoBlob.size > 0) {
		videoBlobKey = videoBlobKey || `draft_media_${id}`;
		videoMimeType = videoBlob.type || videoMimeType || "video/mp4";
		videoFileName = videoFileName || (videoBlob instanceof File && videoBlob.name ? videoBlob.name : `${id}.mp4`);
		fileSizeMb = Number((videoBlob.size / 1048576).toFixed(2));
		await saveVideoBlob(videoBlobKey, videoBlob, videoMimeType, videoFileName).catch(() => {});
	}
	const full = {
		...metadataFields,
		id,
		hashtags: Array.from(new Set(draft.hashtags || [])).slice(0, 12),
		videoBlobKey,
		videoFileName,
		videoMimeType,
		fileSizeMb,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	if (typeof window !== "undefined" && draft.uid) {
		const list = listLocalDrafts(draft.uid).filter((d) => d.id !== id);
		try {
			localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${draft.uid}`, JSON.stringify([full, ...list].slice(0, 25)));
		} catch {}
	}
	if (!isStaticOrWorkerOrigin()) await apiFetch(`/api/v1/drafts/${encodeURIComponent(id)}`, {
		method: "PUT",
		requireAuth: true,
		body: JSON.stringify(full)
	}).catch(() => {});
	return full;
}
async function loadDraftVideoBlob(draft) {
	if (!draft?.videoBlobKey) return null;
	return await getVideoBlob(draft.videoBlobKey);
}
async function deleteStudioDraft(uid, draftId) {
	let blobKeyToDelete;
	if (typeof window !== "undefined" && uid) {
		const existing = listLocalDrafts(uid);
		blobKeyToDelete = existing.find((d) => d.id === draftId)?.videoBlobKey;
		const list = existing.filter((d) => d.id !== draftId);
		try {
			localStorage.setItem(`${STUDIO_DRAFTS_PREFIX}${uid}`, JSON.stringify(list));
		} catch {}
	}
	if (blobKeyToDelete) await deleteVideoBlob(blobKeyToDelete).catch(() => {});
	if (!isStaticOrWorkerOrigin()) await apiFetch(`/api/v1/drafts/${encodeURIComponent(draftId)}`, {
		method: "DELETE",
		requireAuth: true
	}).catch(() => {});
}
export { parseHashtagsInput as a, loadDraftVideoBlob as i, extractHashtagsFromText as n, saveStudioDraft as o, listStudioDrafts as r, VideoEditorModal as s, deleteStudioDraft as t };

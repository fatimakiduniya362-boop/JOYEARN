import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { I as Sparkles, In as CircleAlert, J as Settings, Jn as Camera, Kt as Headphones, N as Square, Nn as CircleCheck, R as Smile, V as SlidersVertical, Yt as Grid3x3, Z as Scissors, _t as Mic, at as Play, dr as ArrowRight, dt as Palette, er as Bookmark, et as RotateCcw, fn as Download, fr as ArrowLeft, gn as Crown, j as Sun, l as Volume2, lt as Pause, m as User, n as ZapOff, o as WandSparkles, q as Share2, r as X, t as Zap, tt as RefreshCw, u as Video } from "./vendor-ui-JvhZ-o4O.js";
import { $r as readPersistedCameraPermissionFlag, Br as classifyCameraError, Fn as checkVlogContentSafety, Fr as generateVideoThumbnail, Gr as getNativeCameraPermissionBridgeStatus, Hr as extractHardwareCapabilities, Jr as getSafeMediaFilename, Kr as getNativeMicPermissionBridgeStatus, Qr as queryBrowserPermission, S as hasAcceptedUgcTerms, Ur as findMatchingCameraDevice, Vr as detectCameraEnvironment, Wr as formatFileSize, Xr as openNativeAndroidCameraBridge, Yr as hasLiveVideoTrack, Zr as openNativeAppSettings, _ as acceptUgcTerms, ai as writePersistedMicPermissionFlag, ei as readPersistedMicPermissionFlag, en as adMobManager, ii as writePersistedCameraPermissionFlag, ni as stopMediaStreamTracks, nn as soundService, qr as getOptimalCameraCanvasDimensions, tn as useHaptics } from "./index-C-t0lOK-.js";
import { t as CommunitySafetyModal } from "./CommunitySafetyModal-Cwg-Vbn_.js";
import { o as saveStudioDraft, s as VideoEditorModal, t as deleteStudioDraft } from "./vlogStudioService-USy0i2_L.js";
import { a as ensureAuthenticatedFirebaseUser, y as waitForAuthReady } from "./googleAuth-D8hgxRPd.js";
import { t as ChunkedUploadController } from "./platformApiService-BGTnIm-3.js";
import { n as pc, t as ih } from "./vendor-vision-BYRMQmXS.js";
// src/services/voiceFilterService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var VOICE_FILTER_PRESETS = [
	{
		id: "normal",
		label: "Normal",
		emoji: "🎙️",
		description: "Natural microphone voice"
	},
	{
		id: "studio",
		label: "Studio",
		emoji: "🎧",
		description: "Warm broadcast clarity"
	},
	{
		id: "deep",
		label: "Deep",
		emoji: "🦁",
		description: "Rich bass & deep tone"
	},
	{
		id: "bright",
		label: "Helium",
		emoji: "🎈",
		description: "Bright playful high tone"
	},
	{
		id: "robot",
		label: "Robot",
		emoji: "🤖",
		description: "Metallic sci-fi vocoder"
	},
	{
		id: "megaphone",
		label: "Radio",
		emoji: "📢",
		description: "Crisp megaphone broadcast"
	},
	{
		id: "echo",
		label: "Echo",
		emoji: "🏛️",
		description: "Spacious hall reverb"
	},
	{
		id: "alien",
		label: "Alien",
		emoji: "👽",
		description: "Cosmic space wobble"
	}
];
function createSoftClipCurve(drive) {
	const samples = 1024;
	const buffer = /* @__PURE__ */ new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
	const curve = new Float32Array(buffer);
	const k = Math.max(1, drive);
	for (let i = 0; i < samples; i++) {
		const x = i * 2 / samples - 1;
		curve[i] = (3 + k) * x * 20 * (Math.PI / 180) / (Math.PI + k * Math.abs(x));
	}
	return curve;
}
/**
* Builds a dynamic, leak-free Web Audio DSP pipeline supporting live preset switching
* without interrupting an active MediaStreamAudioDestinationNode recording stream.
*/
function createVoiceFilterPipeline(audioCtx, initialFilter = "normal") {
	const input = audioCtx.createGain();
	input.gain.value = 1;
	const output = audioCtx.createGain();
	output.gain.value = 1;
	let activeNodes = [];
	let activeOscillators = [];
	const cleanupChain = () => {
		try {
			input.disconnect();
		} catch {}
		activeOscillators.forEach((osc) => {
			try {
				osc.stop();
				osc.disconnect();
			} catch {}
		});
		activeOscillators = [];
		activeNodes.forEach((node) => {
			try {
				node.disconnect();
			} catch {}
		});
		activeNodes = [];
	};
	const setFilter = (filterId) => {
		cleanupChain();
		const compressor = audioCtx.createDynamicsCompressor();
		compressor.threshold.value = -18;
		compressor.knee.value = 18;
		compressor.ratio.value = 4;
		compressor.attack.value = .005;
		compressor.release.value = .15;
		activeNodes.push(compressor);
		if (filterId === "normal") {
			input.connect(output);
			return;
		}
		if (filterId === "studio") {
			const highpass = audioCtx.createBiquadFilter();
			highpass.type = "highpass";
			highpass.frequency.value = 85;
			const warmth = audioCtx.createBiquadFilter();
			warmth.type = "lowshelf";
			warmth.frequency.value = 220;
			warmth.gain.value = 4;
			const presence = audioCtx.createBiquadFilter();
			presence.type = "highshelf";
			presence.frequency.value = 3200;
			presence.gain.value = 5;
			const makeUpGain = audioCtx.createGain();
			makeUpGain.gain.value = 1.2;
			input.connect(highpass);
			highpass.connect(warmth);
			warmth.connect(presence);
			presence.connect(compressor);
			compressor.connect(makeUpGain);
			makeUpGain.connect(output);
			activeNodes.push(highpass, warmth, presence, makeUpGain);
			return;
		}
		if (filterId === "deep") {
			const lowBoost = audioCtx.createBiquadFilter();
			lowBoost.type = "lowshelf";
			lowBoost.frequency.value = 180;
			lowBoost.gain.value = 13;
			const chestPeak = audioCtx.createBiquadFilter();
			chestPeak.type = "peaking";
			chestPeak.frequency.value = 320;
			chestPeak.Q.value = 1.2;
			chestPeak.gain.value = 6;
			const highCut = audioCtx.createBiquadFilter();
			highCut.type = "lowpass";
			highCut.frequency.value = 1900;
			const saturator = audioCtx.createWaveShaper();
			saturator.curve = createSoftClipCurve(8);
			saturator.oversample = "2x";
			const level = audioCtx.createGain();
			level.gain.value = 1.15;
			input.connect(lowBoost);
			lowBoost.connect(chestPeak);
			chestPeak.connect(highCut);
			highCut.connect(saturator);
			saturator.connect(compressor);
			compressor.connect(level);
			level.connect(output);
			activeNodes.push(lowBoost, chestPeak, highCut, saturator, level);
			return;
		}
		if (filterId === "bright") {
			const highpass = audioCtx.createBiquadFilter();
			highpass.type = "highpass";
			highpass.frequency.value = 480;
			const formant = audioCtx.createBiquadFilter();
			formant.type = "peaking";
			formant.frequency.value = 2100;
			formant.Q.value = 2.4;
			formant.gain.value = 11;
			const air = audioCtx.createBiquadFilter();
			air.type = "highshelf";
			air.frequency.value = 3800;
			air.gain.value = 8;
			const delay = audioCtx.createDelay(.1);
			delay.delayTime.value = .015;
			const lfo = audioCtx.createOscillator();
			lfo.type = "sine";
			lfo.frequency.value = 9;
			const lfoDepth = audioCtx.createGain();
			lfoDepth.gain.value = .003;
			lfo.connect(lfoDepth);
			lfoDepth.connect(delay.delayTime);
			lfo.start();
			const level = audioCtx.createGain();
			level.gain.value = 1.35;
			input.connect(highpass);
			highpass.connect(formant);
			formant.connect(air);
			air.connect(delay);
			delay.connect(compressor);
			air.connect(compressor);
			compressor.connect(level);
			level.connect(output);
			activeOscillators.push(lfo);
			activeNodes.push(highpass, formant, air, delay, lfoDepth, level);
			return;
		}
		if (filterId === "robot") {
			const bandpass = audioCtx.createBiquadFilter();
			bandpass.type = "bandpass";
			bandpass.frequency.value = 1150;
			bandpass.Q.value = 1.6;
			const carrier = audioCtx.createOscillator();
			carrier.type = "sawtooth";
			carrier.frequency.value = 52;
			const carrierDepth = audioCtx.createGain();
			carrierDepth.gain.value = .45;
			const ringGain = audioCtx.createGain();
			ringGain.gain.value = .7;
			const combDelay = audioCtx.createDelay(.1);
			combDelay.delayTime.value = .012;
			const combFeedback = audioCtx.createGain();
			combFeedback.gain.value = .45;
			const shaper = audioCtx.createWaveShaper();
			shaper.curve = createSoftClipCurve(16);
			const level = audioCtx.createGain();
			level.gain.value = 1.1;
			carrier.connect(carrierDepth);
			carrierDepth.connect(ringGain.gain);
			carrier.start();
			input.connect(bandpass);
			bandpass.connect(ringGain);
			ringGain.connect(combDelay);
			combDelay.connect(combFeedback);
			combFeedback.connect(combDelay);
			ringGain.connect(shaper);
			combDelay.connect(shaper);
			shaper.connect(compressor);
			compressor.connect(level);
			level.connect(output);
			activeOscillators.push(carrier);
			activeNodes.push(bandpass, carrierDepth, ringGain, combDelay, combFeedback, shaper, level);
			return;
		}
		if (filterId === "megaphone") {
			const highpass = audioCtx.createBiquadFilter();
			highpass.type = "highpass";
			highpass.frequency.value = 580;
			const lowpass = audioCtx.createBiquadFilter();
			lowpass.type = "lowpass";
			lowpass.frequency.value = 2600;
			const midPeak = audioCtx.createBiquadFilter();
			midPeak.type = "peaking";
			midPeak.frequency.value = 1400;
			midPeak.Q.value = 2;
			midPeak.gain.value = 8;
			const drive = audioCtx.createWaveShaper();
			drive.curve = createSoftClipCurve(24);
			drive.oversample = "2x";
			const level = audioCtx.createGain();
			level.gain.value = .9;
			input.connect(highpass);
			highpass.connect(lowpass);
			lowpass.connect(midPeak);
			midPeak.connect(drive);
			drive.connect(compressor);
			compressor.connect(level);
			level.connect(output);
			activeNodes.push(highpass, lowpass, midPeak, drive, level);
			return;
		}
		if (filterId === "echo") {
			const dryGain = audioCtx.createGain();
			dryGain.gain.value = .9;
			const delay1 = audioCtx.createDelay(1);
			delay1.delayTime.value = .19;
			const delay2 = audioCtx.createDelay(1);
			delay2.delayTime.value = .34;
			const damp = audioCtx.createBiquadFilter();
			damp.type = "lowpass";
			damp.frequency.value = 2400;
			const fbGain = audioCtx.createGain();
			fbGain.gain.value = .42;
			const wetGain = audioCtx.createGain();
			wetGain.gain.value = .6;
			input.connect(dryGain);
			dryGain.connect(compressor);
			input.connect(delay1);
			delay1.connect(damp);
			damp.connect(delay2);
			delay2.connect(fbGain);
			fbGain.connect(delay1);
			delay1.connect(wetGain);
			delay2.connect(wetGain);
			wetGain.connect(compressor);
			compressor.connect(output);
			activeNodes.push(dryGain, delay1, delay2, damp, fbGain, wetGain);
			return;
		}
		if (filterId === "alien") {
			const filter = audioCtx.createBiquadFilter();
			filter.type = "bandpass";
			filter.frequency.value = 950;
			filter.Q.value = 2.2;
			const sweepLfo = audioCtx.createOscillator();
			sweepLfo.type = "sine";
			sweepLfo.frequency.value = 4.2;
			const sweepGain = audioCtx.createGain();
			sweepGain.gain.value = 480;
			sweepLfo.connect(sweepGain);
			sweepGain.connect(filter.frequency);
			sweepLfo.start();
			const modOsc = audioCtx.createOscillator();
			modOsc.type = "triangle";
			modOsc.frequency.value = 28;
			const modGain = audioCtx.createGain();
			modGain.gain.value = .38;
			const ampMod = audioCtx.createGain();
			ampMod.gain.value = .78;
			modOsc.connect(modGain);
			modGain.connect(ampMod.gain);
			modOsc.start();
			const delay = audioCtx.createDelay(.5);
			delay.delayTime.value = .085;
			const fb = audioCtx.createGain();
			fb.gain.value = .35;
			const level = audioCtx.createGain();
			level.gain.value = 1.25;
			input.connect(filter);
			filter.connect(ampMod);
			ampMod.connect(delay);
			delay.connect(fb);
			fb.connect(delay);
			ampMod.connect(compressor);
			delay.connect(compressor);
			compressor.connect(level);
			level.connect(output);
			activeOscillators.push(sweepLfo, modOsc);
			activeNodes.push(filter, sweepGain, modGain, ampMod, delay, fb, level);
			return;
		}
		input.connect(output);
	};
	setFilter(initialFilter);
	return {
		input,
		output,
		setFilter,
		dispose: () => {
			cleanupChain();
			try {
				output.disconnect();
			} catch {}
		}
	};
}
// src/services/aiBeautyEngine.ts
var BEAUTY_PRESETS = [
	{
		id: "off",
		label: "Original",
		smoothing: 0,
		brightening: 0,
		glow: 0,
		contrast: 1,
		warmth: 0,
		eyeClarify: 0
	},
	{
		id: "natural_skin",
		label: "Natural Beauty",
		smoothing: .42,
		brightening: .25,
		glow: .2,
		contrast: 1.03,
		warmth: .04,
		eyeClarify: .25
	},
	{
		id: "soft_beauty",
		label: "Soft Glow",
		smoothing: .62,
		brightening: .35,
		glow: .48,
		contrast: .98,
		warmth: .05,
		eyeClarify: .35
	},
	{
		id: "smooth_skin",
		label: "Smooth Skin",
		smoothing: .85,
		brightening: .32,
		glow: .3,
		contrast: 1.01,
		warmth: .02,
		eyeClarify: .3
	},
	{
		id: "hd_glow",
		label: "HD Glow",
		smoothing: .55,
		brightening: .48,
		glow: .65,
		contrast: 1.08,
		warmth: .06,
		eyeClarify: .55
	},
	{
		id: "bright_face",
		label: "Bright Face",
		smoothing: .48,
		brightening: .72,
		glow: .45,
		contrast: 1.04,
		warmth: .03,
		eyeClarify: .45
	},
	{
		id: "natural_radiance",
		label: "Natural Radiance",
		smoothing: .5,
		brightening: .4,
		glow: .52,
		contrast: 1.04,
		warmth: .12,
		eyeClarify: .4
	},
	{
		id: "portrait_beauty",
		label: "Portrait Beauty",
		smoothing: .68,
		brightening: .38,
		glow: .48,
		contrast: 1.07,
		warmth: .05,
		eyeClarify: .6
	},
	{
		id: "professional_look",
		label: "Professional",
		smoothing: .45,
		brightening: .3,
		glow: .25,
		contrast: 1.1,
		warmth: .01,
		eyeClarify: .5
	}
];
var MAKEUP_PRESETS = {
	none: {
		label: "No Makeup",
		preset: "none",
		lipstickOpacity: 0,
		lipstickColor: "#d9466f",
		koreanGradientLip: false,
		eyelinerOpacity: 0,
		eyelashesOpacity: 0,
		blushOpacity: 0,
		blushColor: "#fb7185",
		foundationOpacity: 0,
		eyeshadowOpacity: 0,
		eyeshadowColor: "#d8b4fe"
	},
	natural: {
		label: "Natural",
		preset: "natural",
		lipstickOpacity: .26,
		lipstickColor: "#d96b78",
		koreanGradientLip: false,
		eyelinerOpacity: .28,
		eyelashesOpacity: .25,
		blushOpacity: .22,
		blushColor: "#f48fb1",
		foundationOpacity: .28,
		eyeshadowOpacity: .16,
		eyeshadowColor: "#d6a58b"
	},
	pink: {
		label: "Pink Bloom",
		preset: "pink",
		lipstickOpacity: .48,
		lipstickColor: "#ec4899",
		koreanGradientLip: false,
		eyelinerOpacity: .42,
		eyelashesOpacity: .4,
		blushOpacity: .38,
		blushColor: "#f472b6",
		foundationOpacity: .35,
		eyeshadowOpacity: .32,
		eyeshadowColor: "#f9a8d4"
	},
	korean: {
		label: "Korean Dewy",
		preset: "korean",
		lipstickOpacity: .5,
		lipstickColor: "#e11d48",
		koreanGradientLip: true,
		eyelinerOpacity: .32,
		eyelashesOpacity: .3,
		blushOpacity: .36,
		blushColor: "#fda4af",
		foundationOpacity: .48,
		eyeshadowOpacity: .26,
		eyeshadowColor: "#fed7aa"
	},
	glamour: {
		label: "Glamour",
		preset: "glamour",
		lipstickOpacity: .62,
		lipstickColor: "#be123c",
		koreanGradientLip: false,
		eyelinerOpacity: .72,
		eyelashesOpacity: .68,
		blushOpacity: .35,
		blushColor: "#e11d48",
		foundationOpacity: .45,
		eyeshadowOpacity: .45,
		eyeshadowColor: "#a855f7"
	},
	bridal: {
		label: "Bridal Glow",
		preset: "bridal",
		lipstickOpacity: .58,
		lipstickColor: "#b91c1c",
		koreanGradientLip: false,
		eyelinerOpacity: .65,
		eyelashesOpacity: .62,
		blushOpacity: .34,
		blushColor: "#fb7185",
		foundationOpacity: .52,
		eyeshadowOpacity: .48,
		eyeshadowColor: "#f59e0b"
	},
	party: {
		label: "Party Night",
		preset: "party",
		lipstickOpacity: .56,
		lipstickColor: "#db2777",
		koreanGradientLip: false,
		eyelinerOpacity: .75,
		eyelashesOpacity: .6,
		blushOpacity: .32,
		blushColor: "#f43f5e",
		foundationOpacity: .42,
		eyeshadowOpacity: .5,
		eyeshadowColor: "#6366f1"
	},
	soft: {
		label: "Soft Velvet",
		preset: "soft",
		lipstickOpacity: .34,
		lipstickColor: "#e05d7c",
		koreanGradientLip: true,
		eyelinerOpacity: .3,
		eyelashesOpacity: .32,
		blushOpacity: .28,
		blushColor: "#fbcfe8",
		foundationOpacity: .4,
		eyeshadowOpacity: .24,
		eyeshadowColor: "#e9d5ff"
	},
	professional: {
		label: "Studio Pro",
		preset: "professional",
		lipstickOpacity: .38,
		lipstickColor: "#9f4a54",
		koreanGradientLip: false,
		eyelinerOpacity: .52,
		eyelashesOpacity: .45,
		blushOpacity: .24,
		blushColor: "#e58e88",
		foundationOpacity: .46,
		eyeshadowOpacity: .26,
		eyeshadowColor: "#a88977"
	}
};
var HIJAB_STYLES = [
	{
		id: "none",
		label: "No Hijab",
		swatch: "#334155",
		primaryColor: "",
		secondaryColor: "",
		accentColor: "",
		undercapColor: ""
	},
	{
		id: "black",
		label: "Classic Black",
		swatch: "#0f172a",
		primaryColor: "#111827",
		secondaryColor: "#030712",
		accentColor: "#374151",
		undercapColor: "#09090b"
	},
	{
		id: "white",
		label: "Pure White",
		swatch: "#f8fafc",
		primaryColor: "#f8fafc",
		secondaryColor: "#e2e8f0",
		accentColor: "#cbd5e1",
		undercapColor: "#f1f5f9"
	},
	{
		id: "pink",
		label: "Rose Pink",
		swatch: "#ec4899",
		primaryColor: "#f472b6",
		secondaryColor: "#be185d",
		accentColor: "#fbcfe8",
		undercapColor: "#831843"
	},
	{
		id: "colorful",
		label: "Floral Garden",
		swatch: "#a855f7",
		primaryColor: "#9333ea",
		secondaryColor: "#db2777",
		accentColor: "#fbbf24",
		undercapColor: "#581c87",
		patternDots: "rgba(253, 224, 71, 0.55)"
	},
	{
		id: "modern",
		label: "Modern Satin",
		swatch: "#0d9488",
		primaryColor: "#0f766e",
		secondaryColor: "#134e4a",
		accentColor: "#5eead4",
		undercapColor: "#042f2e"
	},
	{
		id: "traditional",
		label: "Traditional",
		swatch: "#991b1b",
		primaryColor: "#7f1d1d",
		secondaryColor: "#450a0a",
		accentColor: "#f59e0b",
		undercapColor: "#2a0808",
		patternDots: "rgba(245, 158, 11, 0.5)"
	},
	{
		id: "elegant",
		label: "Elegant Silk",
		swatch: "#d6b48a",
		primaryColor: "#d6c1a3",
		secondaryColor: "#8c7356",
		accentColor: "#fef3c7",
		undercapColor: "#5c4b37"
	}
];
var CREATIVE_FILTERS = [
	{
		id: "normal",
		label: "Original",
		swatch: "#64748b",
		cssFilter: "none"
	},
	{
		id: "natural_light",
		label: "Natural Light",
		swatch: "#bae6fd",
		cssFilter: "brightness(1.07) contrast(1.03) saturate(1.08)"
	},
	{
		id: "hd_portrait",
		label: "HD Portrait",
		swatch: "#f43f5e",
		cssFilter: "contrast(1.12) saturate(1.16) brightness(1.04)"
	},
	{
		id: "golden_hour",
		label: "Golden Hour",
		swatch: "#f59e0b",
		cssFilter: "sepia(0.24) saturate(1.38) brightness(1.07)",
		tintOverlay: "rgba(251, 146, 60, 0.09)"
	},
	{
		id: "warm_tone",
		label: "Warm Tone",
		swatch: "#fb923c",
		cssFilter: "sepia(0.18) saturate(1.28) brightness(1.04)"
	},
	{
		id: "cool_tone",
		label: "Cool Tone",
		swatch: "#38bdf8",
		cssFilter: "hue-rotate(12deg) saturate(1.08) contrast(1.05)",
		tintOverlay: "rgba(56, 189, 248, 0.08)"
	},
	{
		id: "studio_light",
		label: "Studio Light",
		swatch: "#f1f5f9",
		cssFilter: "brightness(1.12) contrast(1.1) saturate(1.06)",
		vignetteAlpha: .16
	},
	{
		id: "soft_focus",
		label: "Soft Focus",
		swatch: "#fbcfe8",
		cssFilter: "brightness(1.08) contrast(0.94) saturate(1.12)"
	},
	{
		id: "dreamy",
		label: "Dreamy",
		swatch: "#c084fc",
		cssFilter: "brightness(1.08) saturate(1.22) hue-rotate(-6deg)",
		tintOverlay: "rgba(216, 180, 254, 0.11)"
	},
	{
		id: "cinematic",
		label: "Cinematic",
		swatch: "#0284c7",
		cssFilter: "contrast(1.18) saturate(1.14) brightness(0.96)",
		tintOverlay: "rgba(14, 116, 144, 0.10)",
		vignetteAlpha: .3
	},
	{
		id: "vintage",
		label: "Vintage",
		swatch: "#b45309",
		cssFilter: "sepia(0.45) contrast(1.08) brightness(0.96)",
		vignetteAlpha: .25
	}
];
var DEFAULT_BEAUTY_STATE = {
	beautyPreset: "natural_skin",
	beautyIntensity: 55,
	makeup: { ...MAKEUP_PRESETS.none },
	hijab: "none",
	creativeFilter: "normal",
	exposureBias: 0,
	zoomLevel: 1,
	stickerEmoji: null,
	stickerLabel: null
};
var FACE_OVAL_INDICES = [
	10,
	338,
	297,
	332,
	284,
	251,
	389,
	356,
	454,
	323,
	361,
	288,
	397,
	365,
	379,
	378,
	400,
	377,
	152,
	148,
	176,
	149,
	150,
	136,
	172,
	58,
	132,
	93,
	234,
	127,
	162,
	21,
	54,
	103,
	67,
	109
];
var LIP_OUTER_INDICES = [
	61,
	185,
	40,
	39,
	37,
	0,
	267,
	269,
	270,
	409,
	291,
	375,
	321,
	405,
	314,
	17,
	84,
	181,
	91,
	146
];
var LIP_INNER_INDICES = [
	78,
	191,
	80,
	81,
	82,
	13,
	312,
	311,
	310,
	415,
	308,
	324,
	318,
	402,
	317,
	14,
	87,
	178,
	88,
	95
];
var LEFT_EYE_UPPER_INDICES = [
	33,
	246,
	161,
	160,
	159,
	158,
	157,
	173,
	133
];
var LEFT_EYE_LOWER_INDICES = [
	133,
	155,
	154,
	153,
	145,
	144,
	163,
	7,
	33
];
var RIGHT_EYE_UPPER_INDICES = [
	362,
	398,
	384,
	385,
	386,
	387,
	388,
	466,
	263
];
var RIGHT_EYE_LOWER_INDICES = [
	263,
	249,
	390,
	373,
	374,
	380,
	381,
	382,
	362
];
var LEFT_BROW_INDICES = [
	70,
	63,
	105,
	66,
	107
];
var RIGHT_BROW_INDICES = [
	336,
	296,
	334,
	293,
	300
];
function mapLandmarkPoint(pt, drawRect, mirrored) {
	const nx = mirrored ? 1 - pt.x : pt.x;
	return {
		x: drawRect.dx + nx * drawRect.dw,
		y: drawRect.dy + pt.y * drawRect.dh
	};
}
function computeFaceAnchors(landmarks, drawRect, mirrored) {
	if (!landmarks || landmarks.length < 468) return null;
	const mapIdx = (idx) => mapLandmarkPoint(landmarks[idx], drawRect, mirrored);
	const mapArr = (arr) => arr.map(mapIdx);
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
			x: (leftTemple.x + rightTemple.x) * .5,
			y: (forehead.y + chin.y) * .5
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
		rightBrow: mapArr(RIGHT_BROW_INDICES)
	};
}
function buildCssFilterString(state) {
	const parts = [];
	const creative = CREATIVE_FILTERS.find((f) => f.id === state.creativeFilter);
	if (creative && creative.cssFilter !== "none") parts.push(creative.cssFilter);
	const beauty = BEAUTY_PRESETS.find((b) => b.id === state.beautyPreset);
	const scale = Math.max(0, Math.min(1, state.beautyIntensity / 100));
	if (beauty && beauty.id !== "off" && scale > 0) {
		const bright = 1 + beauty.brightening * .14 * scale + state.exposureBias * .006;
		const contrast = 1 + (beauty.contrast - 1) * scale;
		const sat = 1 + beauty.glow * .12 * scale;
		parts.push(`brightness(${bright.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${sat.toFixed(3)})`);
		if (beauty.warmth > 0) parts.push(`sepia(${(beauty.warmth * scale * .5).toFixed(3)})`);
	} else if (state.exposureBias !== 0) parts.push(`brightness(${(1 + state.exposureBias * .008).toFixed(3)})`);
	return parts.length > 0 ? parts.join(" ") : "none";
}
function traceClosedPolygon(ctx, pts) {
	if (pts.length < 3) return;
	ctx.beginPath();
	ctx.moveTo(pts[0].x, pts[0].y);
	for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
	ctx.closePath();
}
function tracePolyline(ctx, pts) {
	if (pts.length < 2) return;
	ctx.beginPath();
	ctx.moveTo(pts[0].x, pts[0].y);
	for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
}
var smoothCanvas = null;
/**
* Renders a complete Beauty + Face-Tracked Makeup + Hijab + Creative Filter frame onto target canvas.
*/
function renderBeautyFrame(params) {
	const { ctx, width, height, video, mirrored, state, landmarks } = params;
	if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return;
	const vw = video.videoWidth;
	const vh = video.videoHeight;
	const baseScale = Math.max(width / vw, height / vh) * Math.max(1, state.zoomLevel || 1);
	const dw = vw * baseScale;
	const dh = vh * baseScale;
	const dx = (width - dw) * .5;
	const dy = (height - dh) * .5;
	const creative = CREATIVE_FILTERS.find((f) => f.id === state.creativeFilter) || CREATIVE_FILTERS[0];
	const beauty = BEAUTY_PRESETS.find((b) => b.id === state.beautyPreset) || BEAUTY_PRESETS[0];
	const intensity = Math.max(0, Math.min(1, state.beautyIntensity / 100));
	ctx.save();
	ctx.clearRect(0, 0, width, height);
	const hasFilterProp = typeof ctx.filter === "string";
	if (hasFilterProp) try {
		ctx.filter = buildCssFilterString(state);
	} catch {}
	ctx.save();
	if (mirrored) {
		ctx.translate(width, 0);
		ctx.scale(-1, 1);
		ctx.drawImage(video, width - dx - dw, dy, dw, dh);
	} else ctx.drawImage(video, dx, dy, dw, dh);
	ctx.restore();
	if (hasFilterProp) try {
		ctx.filter = "none";
	} catch {}
	if (!hasFilterProp && state.exposureBias !== 0) {
		ctx.save();
		ctx.fillStyle = state.exposureBias > 0 ? `rgba(255,255,255,${Math.min(.28, state.exposureBias * .008).toFixed(3)})` : `rgba(0,0,0,${Math.min(.35, Math.abs(state.exposureBias) * .01).toFixed(3)})`;
		ctx.fillRect(0, 0, width, height);
		ctx.restore();
	}
	const anchors = landmarks ? computeFaceAnchors(landmarks, {
		dx,
		dy,
		dw,
		dh
	}, mirrored) : null;
	const smoothStrength = Math.max(beauty.smoothing * intensity, state.makeup.foundationOpacity * .65);
	if (smoothStrength > .05) {
		if (typeof document !== "undefined") {
			if (!smoothCanvas) smoothCanvas = document.createElement("canvas");
			if (smoothCanvas.width !== width || smoothCanvas.height !== height) {
				smoothCanvas.width = width;
				smoothCanvas.height = height;
			}
			const sctx = smoothCanvas.getContext("2d");
			if (sctx) {
				sctx.clearRect(0, 0, width, height);
				const blurPx = Math.max(1.5, Math.min(8, smoothStrength * 6.5));
				const sctxHasFilter = typeof sctx.filter === "string";
				if (sctxHasFilter) try {
					sctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${(1 + beauty.glow * .08 * intensity).toFixed(2)})`;
				} catch {}
				sctx.save();
				if (mirrored) {
					sctx.translate(width, 0);
					sctx.scale(-1, 1);
					sctx.drawImage(video, width - dx - dw, dy, dw, dh);
				} else sctx.drawImage(video, dx, dy, dw, dh);
				sctx.restore();
				if (sctxHasFilter) try {
					sctx.filter = "none";
				} catch {}
				ctx.save();
				if (anchors) {
					ctx.beginPath();
					const oval = anchors.faceOval;
					ctx.moveTo(oval[0].x, oval[0].y);
					for (let i = 1; i < oval.length; i++) ctx.lineTo(oval[i].x, oval[i].y);
					ctx.closePath();
					const cutoutLoop = (pts) => {
						if (pts.length < 3) return;
						ctx.moveTo(pts[0].x, pts[0].y);
						for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y);
						ctx.closePath();
					};
					cutoutLoop([...anchors.leftEyeUpper, ...anchors.leftEyeLower]);
					cutoutLoop([...anchors.rightEyeUpper, ...anchors.rightEyeLower]);
					cutoutLoop(anchors.lipOuter);
					ctx.clip("evenodd");
				} else {
					ctx.beginPath();
					ctx.ellipse(width * .5, height * .44, width * .25, height * .28, 0, 0, Math.PI * 2);
					ctx.clip();
				}
				ctx.globalAlpha = Math.min(.62, smoothStrength * .58);
				ctx.drawImage(smoothCanvas, 0, 0, width, height);
				if (beauty.brightening * intensity > .1 || state.makeup.foundationOpacity > .1) {
					ctx.globalCompositeOperation = "soft-light";
					ctx.globalAlpha = Math.min(.32, beauty.brightening * .22 * intensity + state.makeup.foundationOpacity * .14);
					ctx.fillStyle = "#fff3e8";
					ctx.fillRect(0, 0, width, height);
				}
				ctx.restore();
			}
		}
	}
	if (anchors) {
		const { makeup } = state;
		if (makeup.blushOpacity > .02) {
			const blushRadius = anchors.faceWidth * .19;
			[anchors.leftCheek, anchors.rightCheek].forEach((cheek) => {
				ctx.save();
				const grad = ctx.createRadialGradient(cheek.x, cheek.y, 1, cheek.x, cheek.y, blushRadius);
				grad.addColorStop(0, makeup.blushColor);
				grad.addColorStop(.55, `${makeup.blushColor}55`);
				grad.addColorStop(1, "rgba(255,255,255,0)");
				ctx.globalAlpha = Math.min(.45, makeup.blushOpacity);
				ctx.globalCompositeOperation = "multiply";
				ctx.fillStyle = grad;
				ctx.beginPath();
				ctx.ellipse(cheek.x, cheek.y, blushRadius, blushRadius * .72, anchors.rollRad, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			});
		}
		if (makeup.eyeshadowOpacity > .02) {
			const drawShadow = (eyeUpper, brow) => {
				if (eyeUpper.length < 4 || brow.length < 4) return;
				ctx.save();
				ctx.globalAlpha = Math.min(.46, makeup.eyeshadowOpacity * .7);
				ctx.globalCompositeOperation = "multiply";
				ctx.filter = `blur(${Math.max(2, anchors.faceWidth * .025).toFixed(1)}px)`;
				ctx.beginPath();
				ctx.moveTo(eyeUpper[0].x, eyeUpper[0].y);
				eyeUpper.forEach((p) => ctx.lineTo(p.x, p.y));
				for (let i = brow.length - 1; i >= 0; i--) {
					const lidMidY = eyeUpper[Math.min(eyeUpper.length - 1, i)]?.y ?? brow[i].y;
					ctx.lineTo(brow[i].x, brow[i].y * .42 + lidMidY * .58);
				}
				ctx.closePath();
				ctx.fillStyle = makeup.eyeshadowColor;
				ctx.fill();
				ctx.restore();
			};
			drawShadow(anchors.leftEyeUpper, anchors.leftBrow);
			drawShadow(anchors.rightEyeUpper, anchors.rightBrow);
		}
		if (makeup.eyelinerOpacity > .02) {
			const drawLiner = (eyeUpper, isRightSide) => {
				if (eyeUpper.length < 4) return;
				ctx.save();
				ctx.globalAlpha = Math.min(.88, makeup.eyelinerOpacity);
				ctx.strokeStyle = "#111827";
				ctx.lineCap = "round";
				ctx.lineJoin = "round";
				ctx.lineWidth = Math.max(1.5, anchors.faceWidth * .014 * (.6 + makeup.eyelinerOpacity));
				tracePolyline(ctx, eyeUpper);
				const outerPt = isRightSide ? eyeUpper[eyeUpper.length - 1] : eyeUpper[0];
				const wingDir = isRightSide ? 1 : -1;
				ctx.moveTo(outerPt.x, outerPt.y);
				ctx.lineTo(outerPt.x + wingDir * anchors.faceWidth * .04, outerPt.y - anchors.faceHeight * .018);
				ctx.stroke();
				ctx.restore();
			};
			const leftEyeIsRight = anchors.leftEyeUpper[0].x > anchors.rightEyeUpper[0].x;
			drawLiner(anchors.leftEyeUpper, leftEyeIsRight);
			drawLiner(anchors.rightEyeUpper, !leftEyeIsRight);
		}
		if (makeup.eyelashesOpacity > .02) {
			const drawLashes = (eyeUpper) => {
				if (eyeUpper.length < 5) return;
				ctx.save();
				ctx.globalAlpha = Math.min(.85, makeup.eyelashesOpacity);
				ctx.strokeStyle = "#09090b";
				ctx.lineCap = "round";
				ctx.lineWidth = Math.max(1.1, anchors.faceWidth * .008);
				const lashLen = anchors.faceHeight * .036 * (.7 + makeup.eyelashesOpacity * .5);
				for (let i = 1; i < eyeUpper.length - 1; i++) {
					const p = eyeUpper[i];
					const tilt = (i / (eyeUpper.length - 1) - .5) * .6;
					ctx.beginPath();
					ctx.moveTo(p.x, p.y);
					ctx.quadraticCurveTo(p.x + tilt * lashLen * .6, p.y - lashLen * .6, p.x + tilt * lashLen * 1.4, p.y - lashLen);
					ctx.stroke();
				}
				ctx.restore();
			};
			drawLashes(anchors.leftEyeUpper);
			drawLashes(anchors.rightEyeUpper);
		}
		if (makeup.lipstickOpacity > .02) {
			ctx.save();
			ctx.beginPath();
			anchors.lipOuter.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
			ctx.closePath();
			for (let i = anchors.lipInner.length - 1; i >= 0; i--) {
				const p = anchors.lipInner[i];
				if (i === anchors.lipInner.length - 1) ctx.moveTo(p.x, p.y);
				else ctx.lineTo(p.x, p.y);
			}
			ctx.closePath();
			ctx.clip("evenodd");
			ctx.globalCompositeOperation = "multiply";
			ctx.globalAlpha = Math.min(.74, makeup.lipstickOpacity);
			ctx.fillStyle = makeup.lipstickColor;
			ctx.fillRect(0, 0, width, height);
			if (makeup.koreanGradientLip) {
				ctx.globalAlpha = Math.min(.85, makeup.lipstickOpacity + .18);
				traceClosedPolygon(ctx, anchors.lipInner);
				ctx.lineWidth = Math.max(4, anchors.faceWidth * .035);
				ctx.strokeStyle = makeup.lipstickColor;
				ctx.stroke();
			}
			ctx.restore();
		}
		if (state.hijab !== "none") {
			const hijabCfg = HIJAB_STYLES.find((h) => h.id === state.hijab);
			if (hijabCfg) drawFaceTrackedHijab(ctx, width, height, anchors, hijabCfg);
		}
	} else if (state.hijab !== "none") {
		const hijabCfg = HIJAB_STYLES.find((h) => h.id === state.hijab);
		if (hijabCfg) drawPortraitFallbackHijab(ctx, width, height, hijabCfg);
	}
	if (creative.tintOverlay) {
		ctx.save();
		ctx.fillStyle = creative.tintOverlay;
		ctx.fillRect(0, 0, width, height);
		ctx.restore();
	}
	if (creative.vignetteAlpha && creative.vignetteAlpha > 0) {
		ctx.save();
		const grad = ctx.createRadialGradient(width * .5, height * .5, Math.min(width, height) * .28, width * .5, height * .5, Math.max(width, height) * .72);
		grad.addColorStop(0, "rgba(0,0,0,0)");
		grad.addColorStop(1, `rgba(0,0,0,${creative.vignetteAlpha})`);
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, width, height);
		ctx.restore();
	}
	if (state.stickerEmoji && state.stickerLabel) {
		ctx.save();
		const badgeH = 34;
		const labelText = `${state.stickerEmoji} ${state.stickerLabel}`;
		ctx.font = "bold 14px system-ui, -apple-system, sans-serif";
		const badgeW = ctx.measureText(labelText).width + 28;
		const bx = 16;
		const by = height - badgeH - 18;
		ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
		ctx.beginPath();
		if (typeof ctx.roundRect === "function") ctx.roundRect(bx, by, badgeW, badgeH, 17);
		else ctx.rect(bx, by, badgeW, badgeH);
		ctx.fill();
		ctx.strokeStyle = "#ec4899";
		ctx.lineWidth = 2;
		ctx.stroke();
		ctx.fillStyle = "#ffffff";
		ctx.fillText(labelText, 30, by + 22);
		ctx.restore();
	}
	ctx.restore();
}
function drawFaceTrackedHijab(ctx, _canvasW, canvasH, anchors, cfg) {
	ctx.save();
	const fw = anchors.faceWidth;
	const fh = anchors.faceHeight;
	const cx = anchors.faceCenter.x;
	const foreheadY = anchors.forehead.y;
	const chinY = anchors.chin.y;
	ctx.beginPath();
	const topCrownY = foreheadY - fh * .56;
	const sideSpan = fw * 1.18;
	const shoulderY = Math.max(canvasH, chinY + fh * .95);
	ctx.moveTo(cx - sideSpan * .95, shoulderY);
	ctx.bezierCurveTo(cx - sideSpan * 1.05, foreheadY + fh * .2, cx - fw * .95, topCrownY, cx, topCrownY - fh * .08);
	ctx.bezierCurveTo(cx + fw * .95, topCrownY, cx + sideSpan * 1.05, foreheadY + fh * .2, cx + sideSpan * .95, shoulderY);
	ctx.closePath();
	const innerOval = anchors.faceOval.map((pt, idx) => {
		const dx = pt.x - cx;
		const dy = pt.y - (foreheadY + fh * .45);
		const expandX = idx === 10 || idx === 152 ? 1.04 : 1.05;
		const expandY = idx === 10 ? 1.12 : 1.03;
		return {
			x: cx + dx * expandX,
			y: foreheadY + fh * .45 + dy * expandY
		};
	});
	if (innerOval.length >= 3) {
		ctx.moveTo(innerOval[0].x, innerOval[0].y);
		for (let i = innerOval.length - 1; i >= 0; i--) ctx.lineTo(innerOval[i].x, innerOval[i].y);
		ctx.closePath();
	}
	const grad = ctx.createLinearGradient(cx - fw, topCrownY, cx + fw, shoulderY * .85);
	grad.addColorStop(0, cfg.primaryColor);
	grad.addColorStop(.55, cfg.secondaryColor);
	grad.addColorStop(1, cfg.undercapColor);
	ctx.fillStyle = grad;
	ctx.fill("evenodd");
	if (innerOval.length >= 3) {
		traceClosedPolygon(ctx, innerOval);
		ctx.strokeStyle = cfg.accentColor;
		ctx.lineWidth = Math.max(2, fw * .022);
		ctx.globalAlpha = .72;
		ctx.stroke();
	}
	if (cfg.patternDots) {
		ctx.clip("evenodd");
		ctx.fillStyle = cfg.patternDots;
		ctx.globalAlpha = .6;
		const step = Math.max(24, fw * .22);
		for (let px = cx - sideSpan; px < cx + sideSpan; px += step) for (let py = topCrownY; py < shoulderY; py += step) {
			ctx.beginPath();
			ctx.arc(px + Math.round(py / step) % 2 * step * .5, py, Math.max(2.5, fw * .018), 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.restore();
}
function drawPortraitFallbackHijab(ctx, width, height, cfg) {
	ctx.save();
	const cx = width * .5;
	const faceCy = height * .43;
	const rx = width * .22;
	const ry = height * .2;
	ctx.beginPath();
	ctx.moveTo(cx - width * .42, height);
	ctx.bezierCurveTo(cx - width * .45, faceCy, cx - rx * 1.7, faceCy - ry * 1.65, cx, faceCy - ry * 1.72);
	ctx.bezierCurveTo(cx + rx * 1.7, faceCy - ry * 1.65, cx + width * .45, faceCy, cx + width * .42, height);
	ctx.closePath();
	ctx.ellipse(cx, faceCy, rx, ry * 1.15, 0, 0, Math.PI * 2, true);
	const grad = ctx.createLinearGradient(0, faceCy - ry * 1.7, 0, height);
	grad.addColorStop(0, cfg.primaryColor);
	grad.addColorStop(1, cfg.secondaryColor);
	ctx.fillStyle = grad;
	ctx.globalAlpha = .92;
	ctx.fill("evenodd");
	ctx.restore();
}
// src/services/faceLandmarkService.ts
var MEDIAPIPE_WASM_ROOT = "/mediapipe/wasm";
var FACE_LANDMARKER_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
var sharedLandmarker = null;
var loadPromise = null;
var trackerStatus = "idle";
var smoothedLandmarks = null;
var lastVideoTime = -1;
function getFaceTrackerStatus() {
	return trackerStatus;
}
async function initFaceLandmarker() {
	if (sharedLandmarker) {
		trackerStatus = "ready";
		return sharedLandmarker;
	}
	if (loadPromise) return loadPromise;
	if (typeof window === "undefined" || typeof WebAssembly === "undefined") {
		trackerStatus = "unavailable";
		return null;
	}
	trackerStatus = "loading";
	loadPromise = (async () => {
		try {
			const vision = await ih.forVisionTasks(MEDIAPIPE_WASM_ROOT);
			const createOpts = (delegate) => ({
				baseOptions: {
					modelAssetPath: FACE_LANDMARKER_MODEL_URL,
					delegate
				},
				outputFaceBlendshapes: false,
				outputFacialTransformationMatrixes: false,
				runningMode: "VIDEO",
				numFaces: 1,
				minFaceDetectionConfidence: .45,
				minFacePresenceConfidence: .45,
				minTrackingConfidence: .45
			});
			try {
				sharedLandmarker = await pc.createFromOptions(vision, createOpts("GPU"));
			} catch {
				sharedLandmarker = await pc.createFromOptions(vision, createOpts("CPU"));
			}
			trackerStatus = "ready";
			return sharedLandmarker;
		} catch (err) {
			console.warn("On-device FaceLandmarker unavailable, falling back cleanly:", err);
			trackerStatus = "unavailable";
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
function detectFaceLandmarksForVideoFrame(video, nowMs) {
	if (!sharedLandmarker || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return null;
	const currentVideoTime = video.currentTime;
	if (currentVideoTime === lastVideoTime && smoothedLandmarks) return {
		landmarks: smoothedLandmarks,
		timestamp: nowMs
	};
	try {
		const result = sharedLandmarker.detectForVideo(video, nowMs);
		lastVideoTime = currentVideoTime;
		const raw = result?.faceLandmarks?.[0];
		if (!raw || raw.length < 468) {
			smoothedLandmarks = null;
			return null;
		}
		if (!smoothedLandmarks || smoothedLandmarks.length !== raw.length) smoothedLandmarks = raw.map((pt) => ({
			x: pt.x,
			y: pt.y,
			z: pt.z,
			visibility: pt.visibility
		}));
		else {
			const alpha = .52;
			for (let i = 0; i < raw.length; i++) smoothedLandmarks[i] = {
				x: smoothedLandmarks[i].x * .48 + raw[i].x * alpha,
				y: smoothedLandmarks[i].y * .48 + raw[i].y * alpha,
				z: smoothedLandmarks[i].z * .48 + raw[i].z * alpha,
				visibility: raw[i].visibility
			};
		}
		return {
			landmarks: smoothedLandmarks,
			timestamp: nowMs
		};
	} catch {
		return smoothedLandmarks ? {
			landmarks: smoothedLandmarks,
			timestamp: nowMs
		} : null;
	}
}
function resetFaceTrackingCache() {
	smoothedLandmarks = null;
	lastVideoTime = -1;
}
function disposeFaceLandmarker() {
	resetFaceTrackingCache();
	if (sharedLandmarker) {
		try {
			sharedLandmarker.close();
		} catch {}
		sharedLandmarker = null;
	}
	loadPromise = null;
	trackerStatus = "idle";
}
// src/components/CameraStudioModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var STICKERS = [
	{
		id: "scholar",
		label: "JoyLearner",
		emoji: "🎓"
	},
	{
		id: "star",
		label: "100% Verified",
		emoji: "⭐"
	},
	{
		id: "rocket",
		label: "Future Genius",
		emoji: "🚀"
	},
	{
		id: "family",
		label: "JoyEarn Family",
		emoji: "🌸"
	},
	{
		id: "pakistan",
		label: "Pak Pride",
		emoji: "🇵🇰"
	},
	{
		id: "trophy",
		label: "Champion",
		emoji: "🏆"
	}
];
var LIPSTICK_SHADES = [
	"#d9466f",
	"#ec4899",
	"#e11d48",
	"#be123c",
	"#9f4a54",
	"#b91c1c"
];
var CameraStudioModal = ({ isOpen, onClose, seniorMode = false, onSetProfilePhoto, currentUser, initialMode = "video", onRequireAuth, onPublishVlog }) => {
	const { light, success, warning, heavy, selection } = useHaptics();
	const [mode, setMode] = (0, import_react.useState)(initialMode);
	const [facingMode, setFacingMode] = (0, import_react.useState)("user");
	const envInfo = (0, import_react.useRef)(detectCameraEnvironment()).current;
	const [stream, setStream] = (0, import_react.useState)(null);
	const [permissionState, setPermissionState] = (0, import_react.useState)("not_requested");
	const [cameraError, setCameraError] = (0, import_react.useState)(null);
	const [cameraErrorTitle, setCameraErrorTitle] = (0, import_react.useState)(null);
	const [cameraSettingsGuidance, setCameraSettingsGuidance] = (0, import_react.useState)(null);
	const [cameraErrorKind, setCameraErrorKind] = (0, import_react.useState)(null);
	const [isInitializing, setIsInitializing] = (0, import_react.useState)(false);
	const [isVideoReady, setIsVideoReady] = (0, import_react.useState)(false);
	const [showStalledHelper, setShowStalledHelper] = (0, import_react.useState)(false);
	const [videoDevices, setVideoDevices] = (0, import_react.useState)([]);
	const [hasAudioTrack, setHasAudioTrack] = (0, import_react.useState)(false);
	const [micDeniedWarning, setMicDeniedWarning] = (0, import_react.useState)(false);
	const [selectedMediaMeta, setSelectedMediaMeta] = (0, import_react.useState)(null);
	const [playbackError, setPlaybackError] = (0, import_react.useState)(null);
	const [flashEnabled, setFlashEnabled] = (0, import_react.useState)(false);
	const [flashSupported, setFlashSupported] = (0, import_react.useState)(false);
	const [frontFillFlash, setFrontFillFlash] = (0, import_react.useState)(false);
	const [showExposureSlider, setShowExposureSlider] = (0, import_react.useState)(false);
	const [focusReticle, setFocusReticle] = (0, import_react.useState)(null);
	const [hardwareCaps, setHardwareCaps] = (0, import_react.useState)(null);
	const [resolutionPreset, setResolutionPreset] = (0, import_react.useState)("720p");
	const [beautyState, setBeautyState] = (0, import_react.useState)(DEFAULT_BEAUTY_STATE);
	const beautyStateRef = (0, import_react.useRef)(DEFAULT_BEAUTY_STATE);
	const [activeStudioTab, setActiveStudioTab] = (0, import_react.useState)("beauty");
	const [showStudioDrawer, setShowStudioDrawer] = (0, import_react.useState)(true);
	const [showCustomMakeupSliders, setShowCustomMakeupSliders] = (0, import_react.useState)(false);
	const [faceLocked, setFaceLocked] = (0, import_react.useState)(false);
	const [faceTrackerReady, setFaceTrackerReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		beautyStateRef.current = beautyState;
	}, [beautyState]);
	const [activeVoiceFilter, setActiveVoiceFilter] = (0, import_react.useState)("normal");
	const [isMonitoringVoice, setIsMonitoringVoice] = (0, import_react.useState)(false);
	const [showGrid, setShowGrid] = (0, import_react.useState)(false);
	const [isFlashing, setIsFlashing] = (0, import_react.useState)(false);
	const [hasAcknowledgedSafety, setHasAcknowledgedSafety] = (0, import_react.useState)(() => {
		try {
			return hasAcceptedUgcTerms() || localStorage.getItem("joyearn_camera_safety_acknowledged") === "true";
		} catch {
			return false;
		}
	});
	const [showSafetyGate, setShowSafetyGate] = (0, import_react.useState)(false);
	const [showGuidelinesViewer, setShowGuidelinesViewer] = (0, import_react.useState)(false);
	const [capturedPhotoUrl, setCapturedPhotoUrl] = (0, import_react.useState)(null);
	const [isRecording, setIsRecording] = (0, import_react.useState)(false);
	const [isPaused, setIsPaused] = (0, import_react.useState)(false);
	const [recordingSeconds, setRecordingSeconds] = (0, import_react.useState)(0);
	const [recordedVideoUrl, setRecordedVideoUrl] = (0, import_react.useState)(null);
	const [recordedBlob, setRecordedBlob] = (0, import_react.useState)(null);
	const [recordedThumbnailUrl, setRecordedThumbnailUrl] = (0, import_react.useState)("");
	const [audioMeterLevel, setAudioMeterLevel] = (0, import_react.useState)(0);
	const [isEditorOpen, setIsEditorOpen] = (0, import_react.useState)(false);
	const [showUploadForm, setShowUploadForm] = (0, import_react.useState)(false);
	const [videoTitle, setVideoTitle] = (0, import_react.useState)("");
	const [videoDescription, setVideoDescription] = (0, import_react.useState)("");
	const [commentPrivacy, setCommentPrivacy] = (0, import_react.useState)("public");
	const [feedbackNotice, setFeedbackNotice] = (0, import_react.useState)(null);
	const [isPublishing, setIsPublishing] = (0, import_react.useState)(false);
	const [isUploadPaused, setIsUploadPaused] = (0, import_react.useState)(false);
	const [uploadStatus, setUploadStatus] = (0, import_react.useState)("idle");
	const [uploadProgress, setUploadProgress] = (0, import_react.useState)(0);
	const [publishError, setPublishError] = (0, import_react.useState)(null);
	const [activeDraftId, setActiveDraftId] = (0, import_react.useState)(void 0);
	const [activeDraftBlobKey, setActiveDraftBlobKey] = (0, import_react.useState)(void 0);
	const uploadControllerRef = (0, import_react.useRef)(null);
	const publishLockRef = (0, import_react.useRef)(false);
	const pendingAuthRetryRef = (0, import_react.useRef)(false);
	const retryVlogIdRef = (0, import_react.useRef)(void 0);
	const uploadedMediaCacheRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (isOpen) {
			waitForAuthReady();
			try {
				setHasAcknowledgedSafety(hasAcceptedUgcTerms() || localStorage.getItem("joyearn_camera_safety_acknowledged") === "true");
			} catch {}
			setMode(initialMode);
			setShowUploadForm(false);
			setPublishError(null);
			setUploadProgress(0);
			setIsPublishing(false);
			setIsUploadPaused(false);
			setUploadStatus("idle");
			setActiveDraftId(void 0);
			setActiveDraftBlobKey(void 0);
			publishLockRef.current = false;
			uploadControllerRef.current = null;
			retryVlogIdRef.current = void 0;
			uploadedMediaCacheRef.current = null;
		}
	}, [isOpen, initialMode]);
	const videoPreviewRef = (0, import_react.useRef)(null);
	const beautyCanvasRef = (0, import_react.useRef)(null);
	const playbackVideoRef = (0, import_react.useRef)(null);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const recordedChunksRef = (0, import_react.useRef)([]);
	const timerIntervalRef = (0, import_react.useRef)(null);
	const renderRafRef = (0, import_react.useRef)(null);
	const latestLandmarksRef = (0, import_react.useRef)(null);
	const lastDetectMsRef = (0, import_react.useRef)(0);
	const audioContextRef = (0, import_react.useRef)(null);
	const audioAnalyserRef = (0, import_react.useRef)(null);
	const audioAnimFrameRef = (0, import_react.useRef)(null);
	const voicePipelineRef = (0, import_react.useRef)(null);
	const processedAudioDestRef = (0, import_react.useRef)(null);
	const monitorGainRef = (0, import_react.useRef)(null);
	const activeVoiceFilterRef = (0, import_react.useRef)("normal");
	const isMonitoringVoiceRef = (0, import_react.useRef)(false);
	const streamRef = (0, import_react.useRef)(null);
	const isMountedRef = (0, import_react.useRef)(true);
	const cameraRequestIdRef = (0, import_react.useRef)(0);
	const recordedUrlRef = (0, import_react.useRef)(null);
	const recordingSecondsRef = (0, import_react.useRef)(0);
	const activeDeviceIdRef = (0, import_react.useRef)(null);
	const facingModeRef = (0, import_react.useRef)(facingMode);
	const canvasCaptureStreamRef = (0, import_react.useRef)(null);
	const resolutionPresetRef = (0, import_react.useRef)(resolutionPreset);
	(0, import_react.useEffect)(() => {
		facingModeRef.current = facingMode;
	}, [facingMode]);
	(0, import_react.useEffect)(() => {
		resolutionPresetRef.current = resolutionPreset;
	}, [resolutionPreset]);
	const MAX_RECORDING_SECONDS = 60;
	const cleanupAudioPipeline = (0, import_react.useCallback)(() => {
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
	const stopRenderLoop = (0, import_react.useCallback)(() => {
		if (renderRafRef.current !== null) {
			cancelAnimationFrame(renderRafRef.current);
			renderRafRef.current = null;
		}
	}, []);
	const stopMediaResources = (0, import_react.useCallback)(() => {
		stopRenderLoop();
		if (timerIntervalRef.current) {
			clearInterval(timerIntervalRef.current);
			timerIntervalRef.current = null;
		}
		if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") try {
			mediaRecorderRef.current.onstop = null;
			mediaRecorderRef.current.stop();
		} catch {}
		mediaRecorderRef.current = null;
		cleanupAudioPipeline();
		if (canvasCaptureStreamRef.current) {
			stopMediaStreamTracks(canvasCaptureStreamRef.current);
			canvasCaptureStreamRef.current = null;
		}
		const stoppedActiveTracks = stopMediaStreamTracks(streamRef.current);
		streamRef.current = null;
		if (videoPreviewRef.current) videoPreviewRef.current.srcObject = null;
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
	const attachStreamToVideoElement = (0, import_react.useCallback)((videoEl, mediaStream) => {
		if (!videoEl || !mediaStream) return;
		videoEl.muted = true;
		videoEl.defaultMuted = true;
		videoEl.volume = 0;
		videoEl.playsInline = true;
		videoEl.setAttribute("muted", "");
		videoEl.setAttribute("playsinline", "true");
		videoEl.setAttribute("webkit-playsinline", "true");
		const videoTracks = mediaStream.getVideoTracks();
		const previewStream = videoTracks.length > 0 ? new MediaStream(videoTracks) : mediaStream;
		const currentObj = videoEl.srcObject;
		if ((currentObj ? currentObj.getVideoTracks().map((t) => t.id).join(",") : "") !== previewStream.getVideoTracks().map((t) => t.id).join(",") || !currentObj) videoEl.srcObject = previewStream;
		videoEl.play().catch(() => {});
	}, []);
	const setupAudioPipeline = (0, import_react.useCallback)((mediaStream, requestId) => {
		const audioTrack = mediaStream.getAudioTracks()[0];
		if (!audioTrack || typeof window === "undefined") return;
		cleanupAudioPipeline();
		try {
			const AudioContextClass = window.AudioContext || window.webkitAudioContext;
			if (!AudioContextClass) return;
			const audioCtx = new AudioContextClass();
			if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
			const analyser = audioCtx.createAnalyser();
			analyser.fftSize = 64;
			const source = audioCtx.createMediaStreamSource(new MediaStream([audioTrack]));
			const pipeline = createVoiceFilterPipeline(audioCtx, activeVoiceFilterRef.current);
			const processedDest = audioCtx.createMediaStreamDestination();
			const monitorGain = audioCtx.createGain();
			monitorGain.gain.value = isMonitoringVoiceRef.current ? .85 : 0;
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
					setAudioMeterLevel(Math.min(100, Math.round(avg / 128 * 100)));
				}
				audioAnimFrameRef.current = requestAnimationFrame(checkLevel);
			};
			checkLevel();
		} catch (e) {
			console.warn("Audio processing/metering unavailable:", e);
		}
	}, [cleanupAudioPipeline]);
	const revokeRecordedUrl = (0, import_react.useCallback)(() => {
		if (playbackVideoRef.current) try {
			playbackVideoRef.current.pause();
			playbackVideoRef.current.removeAttribute("src");
			playbackVideoRef.current.load();
		} catch {}
		if (recordedUrlRef.current && recordedUrlRef.current.startsWith("blob:")) try {
			URL.revokeObjectURL(recordedUrlRef.current);
		} catch {}
		recordedUrlRef.current = null;
	}, []);
	(0, import_react.useEffect)(() => {
		isMountedRef.current = true;
		return () => {
			isMountedRef.current = false;
			cameraRequestIdRef.current += 1;
			stopMediaResources();
			disposeFaceLandmarker();
			revokeRecordedUrl();
		};
	}, [stopMediaResources, revokeRecordedUrl]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || cameraError || capturedPhotoUrl || recordedVideoUrl) return;
		let cancelled = false;
		initFaceLandmarker().then((lm) => {
			if (!cancelled && isMountedRef.current) setFaceTrackerReady(Boolean(lm) || getFaceTrackerStatus() === "ready");
		});
		return () => {
			cancelled = true;
		};
	}, [
		isOpen,
		cameraError,
		capturedPhotoUrl,
		recordedVideoUrl
	]);
	(0, import_react.useEffect)(() => {
		if (!(isOpen && !cameraError && !capturedPhotoUrl && !recordedVideoUrl && Boolean(stream))) {
			stopRenderLoop();
			return;
		}
		const renderTick = (nowMs) => {
			if (!isMountedRef.current) return;
			const video = videoPreviewRef.current;
			const canvas = beautyCanvasRef.current;
			if (video && canvas && video.readyState >= 2 && video.videoWidth > 0) {
				const dims = getOptimalCameraCanvasDimensions(video.videoWidth, video.videoHeight, resolutionPresetRef.current);
				if (canvas.width !== dims.width || canvas.height !== dims.height) {
					canvas.width = dims.width;
					canvas.height = dims.height;
				}
				if (nowMs - lastDetectMsRef.current >= 48) {
					lastDetectMsRef.current = nowMs;
					const frame = detectFaceLandmarksForVideoFrame(video, nowMs);
					const hasLandmarks = Boolean(frame?.landmarks && frame.landmarks.length >= 468);
					latestLandmarksRef.current = frame?.landmarks || null;
					setFaceLocked((prev) => prev !== hasLandmarks ? hasLandmarks : prev);
				}
				const ctx = canvas.getContext("2d");
				if (ctx) {
					renderBeautyFrame({
						ctx,
						width: dims.width,
						height: dims.height,
						video,
						mirrored: facingModeRef.current === "user",
						state: beautyStateRef.current,
						landmarks: latestLandmarksRef.current
					});
					setIsVideoReady((prev) => prev ? prev : true);
					setShowStalledHelper((prev) => prev ? false : prev);
				}
			}
			renderRafRef.current = requestAnimationFrame(renderTick);
		};
		renderRafRef.current = requestAnimationFrame(renderTick);
		return () => stopRenderLoop();
	}, [
		isOpen,
		cameraError,
		capturedPhotoUrl,
		recordedVideoUrl,
		stream,
		stopRenderLoop
	]);
	const getUserMediaWithTimeout = (constraints, timeoutMs = 12e3) => {
		return new Promise((resolve, reject) => {
			let settled = false;
			const timer = setTimeout(() => {
				if (!settled) {
					settled = true;
					const timeoutErr = /* @__PURE__ */ new Error("Camera permission prompt timed out. Please allow camera access or use Device Camera.");
					timeoutErr.name = "CameraTimeoutError";
					reject(timeoutErr);
				}
			}, timeoutMs);
			navigator.mediaDevices.getUserMedia(constraints).then((s) => {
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
			}).catch((err) => {
				if (settled) return;
				settled = true;
				clearTimeout(timer);
				reject(err);
			});
		});
	};
	const startCamera = (0, import_react.useCallback)(async (facing, withAudio = false, preferredDeviceId, fromUserGesture = false) => {
		const requestId = ++cameraRequestIdRef.current;
		setIsInitializing(true);
		setPermissionState("requesting");
		setCameraError(null);
		setCameraErrorTitle(null);
		setCameraSettingsGuidance(null);
		setCameraErrorKind(null);
		setMicDeniedWarning(false);
		setIsVideoReady(false);
		setShowStalledHelper(false);
		resetFaceTrackingCache();
		if (stopMediaResources()) {
			await new Promise((r) => setTimeout(r, 180));
			if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
		}
		if (!envInfo.hasGetUserMedia || !envInfo.isSecureContext) {
			setIsInitializing(false);
			setPermissionState("unsupported_browser");
			setCameraErrorKind("unsupported");
			setCameraErrorTitle(!envInfo.isSecureContext ? "HTTPS Required for Live Camera" : "Unsupported Browser");
			const insecureHint = !envInfo.isSecureContext ? "Live camera preview requires a secure HTTPS connection." : "Live browser camera preview is not supported in this browser.";
			setCameraError(`${insecureHint} Use "Open Device Camera (Native)" below to record with your system camera.`);
			return;
		}
		let policyBlocked = false;
		try {
			const docAny = document;
			if ((docAny?.permissionsPolicy?.allowsFeature?.("camera") ?? docAny?.featurePolicy?.allowsFeature?.("camera") ?? true) === false) policyBlocked = true;
		} catch {}
		if (policyBlocked) {
			const classified = classifyCameraError(null, {
				env: envInfo,
				browserPermState: "denied",
				policyBlocked: true
			});
			setIsInitializing(false);
			setPermissionState(classified.state);
			setCameraErrorKind("policy");
			setCameraErrorTitle(classified.title);
			setCameraError(classified.message);
			setCameraSettingsGuidance(classified.settingsGuidance || null);
			return;
		}
		const nativePermStatus = getNativeCameraPermissionBridgeStatus();
		const persistedPermFlag = readPersistedCameraPermissionFlag();
		const browserPermState = await queryBrowserPermission("camera");
		if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
		const isExplicitlyGranted = nativePermStatus === "granted" || browserPermState === "granted";
		if (isExplicitlyGranted) writePersistedCameraPermissionFlag("granted");
		const isPermanentlyBlocked = !isExplicitlyGranted && (nativePermStatus === "permanently_blocked" || browserPermState === "denied" || persistedPermFlag === "permanently_blocked");
		if (isPermanentlyBlocked || !fromUserGesture && !isExplicitlyGranted && (isPermanentlyBlocked || nativePermStatus === "denied" || persistedPermFlag === "denied")) {
			const classified = classifyCameraError({ name: "NotAllowedError" }, {
				env: envInfo,
				browserPermState: isPermanentlyBlocked ? "denied" : "prompt"
			});
			setIsInitializing(false);
			setPermissionState(isPermanentlyBlocked ? "permanently_blocked" : "denied");
			setCameraErrorKind("permission");
			setCameraErrorTitle(classified.title);
			setCameraError(classified.message);
			setCameraSettingsGuidance(classified.settingsGuidance || null);
			return;
		}
		const targetDims = resolutionPresetRef.current === "1080p" ? {
			w: 1920,
			h: 1080
		} : resolutionPresetRef.current === "480p" ? {
			w: 854,
			h: 480
		} : {
			w: 1280,
			h: 720
		};
		const baseVideoAttempts = preferredDeviceId ? [
			{
				deviceId: { exact: preferredDeviceId },
				width: { ideal: targetDims.w },
				height: { ideal: targetDims.h },
				frameRate: {
					ideal: 30,
					max: 60
				}
			},
			{
				deviceId: { exact: preferredDeviceId },
				width: { ideal: 854 },
				height: { ideal: 480 }
			},
			{ deviceId: { exact: preferredDeviceId } },
			{ facingMode: { ideal: facing } }
		] : [
			{
				facingMode: { exact: facing },
				width: { ideal: targetDims.w },
				height: { ideal: targetDims.h },
				frameRate: {
					ideal: 30,
					max: 60
				}
			},
			{
				facingMode: { ideal: facing },
				width: { ideal: targetDims.w },
				height: { ideal: targetDims.h },
				frameRate: { ideal: 30 }
			},
			{
				facingMode: { ideal: facing },
				width: { ideal: 854 },
				height: { ideal: 480 }
			},
			{ facingMode: { ideal: facing } }
		];
		const videoOnlyAttempts = [...baseVideoAttempts.map((v) => ({
			video: v,
			audio: false
		})), {
			video: true,
			audio: false
		}];
		const constraintAttempts = withAudio ? [
			...baseVideoAttempts.map((v) => ({
				video: v,
				audio: true
			})),
			{
				video: true,
				audio: true
			},
			...videoOnlyAttempts
		] : videoOnlyAttempts;
		const tryAcquireStream = async () => {
			let lastError = null;
			let audioFailedEarlier = false;
			for (const constraints of constraintAttempts) try {
				return {
					stream: await getUserMediaWithTimeout(constraints, 12e3),
					audioDeniedFallback: Boolean(withAudio && !constraints.audio && audioFailedEarlier)
				};
			} catch (err) {
				lastError = err;
				if (constraints.audio) audioFailedEarlier = true;
				const errName = err?.name;
				if (errName === "CameraTimeoutError") throw err;
				if ((errName === "NotAllowedError" || errName === "PermissionDeniedError") && !constraints.audio) throw err;
			}
			throw lastError || /* @__PURE__ */ new Error("Unable to access camera device.");
		};
		try {
			let result;
			try {
				result = await tryAcquireStream();
			} catch (firstErr) {
				if (firstErr?.name === "NotReadableError" || firstErr?.name === "AbortError") {
					await new Promise((r) => setTimeout(r, 380));
					if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
					result = await tryAcquireStream();
				} else throw firstErr;
			}
			const { stream: mediaStream, audioDeniedFallback } = result;
			if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) {
				mediaStream.getTracks().forEach((track) => track.stop());
				return;
			}
			const primaryVideoTrack = mediaStream.getVideoTracks()[0];
			let enumeratedVideoDevices = [];
			try {
				if (navigator.mediaDevices.enumerateDevices) {
					const devices = await navigator.mediaDevices.enumerateDevices();
					if (isMountedRef.current && requestId === cameraRequestIdRef.current) {
						enumeratedVideoDevices = devices.filter((d) => d.kind === "videoinput");
						setVideoDevices(enumeratedVideoDevices);
					}
				}
			} catch {}
			if (primaryVideoTrack) {
				const hwCaps = extractHardwareCapabilities(primaryVideoTrack, enumeratedVideoDevices);
				activeDeviceIdRef.current = hwCaps.deviceId || null;
				setHardwareCaps(hwCaps);
				setFlashSupported(hwCaps.hasTorch);
				primaryVideoTrack.addEventListener("ended", () => {
					if (!isMountedRef.current || streamRef.current !== mediaStream) return;
					setIsVideoReady(false);
					setCameraErrorKind("hardware");
					setCameraErrorTitle("Camera Hardware Disconnected");
					setCameraError("Your camera stream ended or was claimed by another app. Tap Retry to reconnect.");
				});
				primaryVideoTrack.addEventListener("unmute", () => {
					if (!isMountedRef.current || streamRef.current !== mediaStream) return;
					if (videoPreviewRef.current) attachStreamToVideoElement(videoPreviewRef.current, mediaStream);
				});
			}
			const liveAudio = mediaStream.getAudioTracks().some((t) => t.readyState === "live");
			setHasAudioTrack(liveAudio);
			streamRef.current = mediaStream;
			setStream(mediaStream);
			writePersistedCameraPermissionFlag("granted");
			setPermissionState(audioDeniedFallback ? "microphone_unavailable" : "granted");
			attachStreamToVideoElement(videoPreviewRef.current, mediaStream);
			if (audioDeniedFallback) {
				setMicDeniedWarning(true);
				setFeedbackNotice("Camera ready, but microphone permission was denied. Video will record without audio until microphone is allowed.");
			} else setMicDeniedWarning(false);
			setupAudioPipeline(mediaStream, requestId);
		} catch (err) {
			if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
			console.warn("Camera error:", err);
			const refreshedPermState = await queryBrowserPermission("camera");
			if (!isMountedRef.current || requestId !== cameraRequestIdRef.current) return;
			const errName = err?.name || "";
			const errLower = String(err?.message || "").toLowerCase();
			if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
				const priorFlag = readPersistedCameraPermissionFlag();
				const shouldMarkBlocked = getNativeCameraPermissionBridgeStatus() === "permanently_blocked" || refreshedPermState === "denied" || priorFlag === "denied" || priorFlag === "permanently_blocked" || errLower.includes("dismissed");
				writePersistedCameraPermissionFlag(shouldMarkBlocked ? "permanently_blocked" : "denied");
			}
			const classified = classifyCameraError(err, {
				env: envInfo,
				browserPermState: refreshedPermState
			});
			setPermissionState(classified.state);
			setCameraErrorTitle(classified.title);
			setCameraError(classified.message);
			setCameraSettingsGuidance(classified.settingsGuidance || null);
			if (classified.state === "denied" || classified.state === "permanently_blocked") setCameraErrorKind("permission");
			else if (classified.state === "camera_unavailable" || classified.state === "init_failed") setCameraErrorKind("hardware");
			else setCameraErrorKind("unsupported");
		} finally {
			if (isMountedRef.current && requestId === cameraRequestIdRef.current) setIsInitializing(false);
		}
	}, [
		stopMediaResources,
		attachStreamToVideoElement,
		setupAudioPipeline,
		envInfo
	]);
	const attachAudioToExistingStream = (0, import_react.useCallback)(async (allowPromptIfNeeded = true) => {
		const existingStream = streamRef.current;
		if (!existingStream) return false;
		if (existingStream.getAudioTracks().some((t) => t.readyState === "live")) return true;
		if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return false;
		const nativeMic = getNativeMicPermissionBridgeStatus();
		const persistedMic = readPersistedMicPermissionFlag();
		const browserMic = await queryBrowserPermission("microphone");
		if (!isMountedRef.current || streamRef.current !== existingStream) return false;
		const isMicBlocked = nativeMic === "permanently_blocked" || browserMic === "denied" || persistedMic === "permanently_blocked";
		if (isMicBlocked || !allowPromptIfNeeded && (isMicBlocked || nativeMic === "denied" || persistedMic === "denied")) {
			setHasAudioTrack(false);
			setMicDeniedWarning(true);
			setFeedbackNotice("Microphone permission is blocked in Settings — video will record without audio.");
			return false;
		}
		try {
			const audioStream = await getUserMediaWithTimeout({ audio: true }, 8e3);
			if (!isMountedRef.current || streamRef.current !== existingStream) {
				audioStream.getTracks().forEach((t) => t.stop());
				return false;
			}
			audioStream.getAudioTracks().forEach((track) => {
				existingStream.addTrack(track);
			});
			writePersistedMicPermissionFlag("granted");
			setHasAudioTrack(true);
			setMicDeniedWarning(false);
			setupAudioPipeline(existingStream, cameraRequestIdRef.current);
			return true;
		} catch (err) {
			const errName = err?.name || "";
			if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
				const priorMic = readPersistedMicPermissionFlag();
				const shouldMarkBlocked = await queryBrowserPermission("microphone") === "denied" || priorMic === "denied" || priorMic === "permanently_blocked";
				writePersistedMicPermissionFlag(shouldMarkBlocked ? "permanently_blocked" : "denied");
			}
			setHasAudioTrack(false);
			setMicDeniedWarning(true);
			setFeedbackNotice("Microphone denied — recording video without audio. Enable microphone in Settings for sound.");
			return false;
		}
	}, [setupAudioPipeline]);
	const handleConfirmSafetyGate = () => {
		setHasAcknowledgedSafety(true);
		setShowSafetyGate(false);
		acceptUgcTerms();
		try {
			localStorage.setItem("joyearn_camera_safety_acknowledged", "true");
		} catch {}
		startCamera(facingMode, false);
	};
	const handleCancelSafetyGate = () => {
		setShowSafetyGate(false);
		onClose();
	};
	(0, import_react.useEffect)(() => {
		if (isOpen) {
			if (!capturedPhotoUrl && !recordedVideoUrl) startCamera(facingMode, false, void 0, false);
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
			if (playbackVideoRef.current) try {
				playbackVideoRef.current.pause();
			} catch {}
			disposeFaceLandmarker();
			setIsRecording(false);
			setIsPaused(false);
		}
	}, [isOpen]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof document === "undefined") return;
		const winRecord = window;
		winRecord.__joyearnOnNativePermissionChange = (nativeCamState, nativeMicState) => {
			if (!isMountedRef.current) return;
			if (nativeMicState === "granted" || nativeMicState === "denied" || nativeMicState === "permanently_blocked") {
				writePersistedMicPermissionFlag(nativeMicState);
				if (nativeMicState === "granted") setMicDeniedWarning(false);
			}
			if (nativeCamState === "granted") {
				writePersistedCameraPermissionFlag("granted");
				if (!capturedPhotoUrl && !recordedVideoUrl && (!streamRef.current || !hasLiveVideoTrack(streamRef.current))) startCamera(facingMode, false, void 0, false);
			} else if (nativeCamState === "permanently_blocked" || nativeCamState === "denied") {
				writePersistedCameraPermissionFlag(nativeCamState);
				setPermissionState(nativeCamState);
			}
		};
		const handleVisibilityChange = async () => {
			if (document.visibilityState === "hidden") {
				if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") try {
					mediaRecorderRef.current.stop();
				} catch {}
				stopMediaResources();
				return;
			}
			if (!capturedPhotoUrl && !recordedVideoUrl && !isInitializing) {
				const perm = await queryBrowserPermission("camera");
				if (!isMountedRef.current) return;
				if (perm === "granted" && (!streamRef.current || !streamRef.current.getVideoTracks().some((t) => t.readyState === "live"))) {
					writePersistedCameraPermissionFlag("granted");
					startCamera(facingMode, false, void 0, false);
				} else if (perm === "denied") {
					const nativeAfterFocus = getNativeCameraPermissionBridgeStatus();
					const persistedAfterFocus = readPersistedCameraPermissionFlag();
					setPermissionState(nativeAfterFocus === "permanently_blocked" || persistedAfterFocus === "permanently_blocked" ? "permanently_blocked" : "denied");
				}
			}
		};
		document.addEventListener("visibilitychange", handleVisibilityChange);
		return () => {
			delete winRecord.__joyearnOnNativePermissionChange;
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, [
		isOpen,
		capturedPhotoUrl,
		recordedVideoUrl,
		isInitializing,
		facingMode,
		stopMediaResources,
		startCamera
	]);
	(0, import_react.useEffect)(() => {
		if (isOpen && !isInitializing && stream && !capturedPhotoUrl && !recordedVideoUrl && !cameraError && permissionState !== "denied" && permissionState !== "permanently_blocked" && permissionState !== "unsupported_browser") {
			if (!stream.getVideoTracks().some((t) => t.readyState === "live")) {
				startCamera(facingMode, false, void 0, false);
				return;
			}
			if (videoPreviewRef.current) attachStreamToVideoElement(videoPreviewRef.current, stream);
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
		facingMode
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || !stream || isInitializing || isVideoReady || cameraError || capturedPhotoUrl || recordedVideoUrl) {
			setShowStalledHelper(false);
			return;
		}
		const timer = setTimeout(() => {
			const v = videoPreviewRef.current;
			if (!v || v.videoWidth === 0 || v.readyState < 2) setShowStalledHelper(true);
		}, 3e3);
		return () => clearTimeout(timer);
	}, [
		isOpen,
		stream,
		isInitializing,
		isVideoReady,
		cameraError,
		capturedPhotoUrl,
		recordedVideoUrl
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof navigator === "undefined" || !navigator.mediaDevices?.addEventListener) return;
		const refreshDevices = async () => {
			try {
				const list = await navigator.mediaDevices.enumerateDevices();
				if (isMountedRef.current) setVideoDevices(list.filter((d) => d.kind === "videoinput"));
			} catch {}
		};
		navigator.mediaDevices.addEventListener("devicechange", refreshDevices);
		return () => {
			navigator.mediaDevices.removeEventListener("devicechange", refreshDevices);
		};
	}, [isOpen]);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		window.__joyearnOnNativeMediaCaptured = (dataUrl, mimeType) => {
			if (!isMountedRef.current || !dataUrl) return;
			if (mimeType.startsWith("image/")) {
				setCameraError(null);
				setCapturedPhotoUrl(dataUrl);
				setSelectedMediaMeta({
					name: getSafeMediaFilename("photo", mimeType),
					sizeBytes: 0,
					sizeLabel: "Native Photo",
					mimeType,
					kind: "photo"
				});
				setFeedbackNotice("Photo captured! Review, save, or retake.");
			} else fetch(dataUrl).then((r) => r.blob()).then(async (blob) => {
				if (!isMountedRef.current) return;
				revokeRecordedUrl();
				const objUrl = URL.createObjectURL(blob);
				recordedUrlRef.current = objUrl;
				setCameraError(null);
				setShowUploadForm(false);
				setRecordedBlob(blob);
				setRecordedVideoUrl(objUrl);
				setSelectedMediaMeta({
					name: getSafeMediaFilename("video", blob.type || mimeType),
					sizeBytes: blob.size,
					sizeLabel: formatFileSize(blob.size),
					mimeType: blob.type || mimeType || "video/mp4",
					kind: "video"
				});
				try {
					const thumb = await generateVideoThumbnail(blob);
					if (thumb && isMountedRef.current) setRecordedThumbnailUrl(thumb);
				} catch {}
				setFeedbackNotice(`Video captured (${formatFileSize(blob.size)})! Preview or Continue.`);
			}).catch(() => {
				if (isMountedRef.current) setFeedbackNotice("Could not read captured video from device camera.");
			});
		};
		return () => {
			delete window.__joyearnOnNativeMediaCaptured;
		};
	}, [revokeRecordedUrl]);
	const triggerNativeDeviceCamera = (0, import_react.useCallback)(() => {
		soundService.playClick();
		if (openNativeAndroidCameraBridge(mode, facingMode)) return;
		startCamera(facingMode, false, void 0, true);
	}, [
		mode,
		facingMode,
		startCamera
	]);
	const handleToggleCamera = () => {
		soundService.playClick();
		selection();
		const nextFacing = facingMode === "user" ? "environment" : "user";
		setFacingMode(nextFacing);
		const matched = findMatchingCameraDevice(videoDevices, nextFacing, activeDeviceIdRef.current);
		if (matched) {
			startCamera(nextFacing, false, matched.deviceId, true);
			return;
		}
		if (videoDevices.length === 1 && streamRef.current?.getVideoTracks().some((t) => t.readyState === "live")) {
			setFeedbackNotice("Only 1 camera hardware lens detected (mirror view toggled).");
			return;
		}
		startCamera(nextFacing, false, void 0, true);
	};
	const handleCycleResolution = () => {
		soundService.playClick();
		selection();
		const nextPreset = resolutionPreset === "720p" ? "1080p" : resolutionPreset === "1080p" ? "480p" : "720p";
		setResolutionPreset(nextPreset);
		resolutionPresetRef.current = nextPreset;
		startCamera(facingMode, false, activeDeviceIdRef.current || void 0, true);
	};
	const handleToggleFlash = async () => {
		soundService.playClick();
		const track = streamRef.current?.getVideoTracks()[0];
		if (track && flashSupported) {
			const nextFlash = !flashEnabled;
			try {
				await track.applyConstraints({ advanced: [{ torch: nextFlash }] });
				setFlashEnabled(nextFlash);
				setFrontFillFlash(false);
				return;
			} catch {
				setFeedbackNotice("Could not toggle hardware torch on this lens.");
				return;
			}
		}
		if (facingMode === "user") {
			const nextFront = !frontFillFlash;
			setFrontFillFlash(nextFront);
			setFlashEnabled(nextFront);
			return;
		}
		setFeedbackNotice("Hardware flash torch is not exposed on this camera lens.");
	};
	const handleTapToFocus = async (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const xPct = Math.max(.08, Math.min(.92, (e.clientX - rect.left) / rect.width));
		const yPct = Math.max(.08, Math.min(.92, (e.clientY - rect.top) / rect.height));
		setFocusReticle({
			x: xPct * 100,
			y: yPct * 100
		});
		setTimeout(() => setFocusReticle(null), 950);
		const track = streamRef.current?.getVideoTracks()[0];
		if (!track || !hardwareCaps?.hasFocusMode) return;
		const focusTargetMode = hardwareCaps.focusModes.includes("single-shot") ? "single-shot" : hardwareCaps.focusModes.includes("continuous") ? "continuous" : null;
		if (!focusTargetMode) return;
		try {
			await track.applyConstraints({ advanced: [{
				focusMode: focusTargetMode,
				pointsOfInterest: [{
					x: xPct,
					y: yPct
				}]
			}] });
		} catch {}
	};
	const handleCycleZoom = async () => {
		soundService.playClick();
		selection();
		const nextZoom = beautyState.zoomLevel < 1.3 ? 1.5 : beautyState.zoomLevel < 1.8 ? 2 : 1;
		const track = streamRef.current?.getVideoTracks()[0];
		if (track && hardwareCaps?.hasZoom) {
			const clampedHw = Math.max(hardwareCaps.zoomMin, Math.min(hardwareCaps.zoomMax, nextZoom));
			try {
				await track.applyConstraints({ advanced: [{ zoom: clampedHw }] });
				setBeautyState((prev) => ({
					...prev,
					zoomLevel: nextZoom
				}));
				return;
			} catch {}
		}
		setBeautyState((prev) => ({
			...prev,
			zoomLevel: nextZoom
		}));
	};
	const handleExposureChange = async (bias) => {
		setBeautyState((p) => ({
			...p,
			exposureBias: bias
		}));
		const track = streamRef.current?.getVideoTracks()[0];
		if (track && hardwareCaps?.hasExposure) {
			const ratio = bias / 30;
			const hwExp = ratio >= 0 ? ratio * hardwareCaps.exposureMax : Math.abs(ratio) * hardwareCaps.exposureMin;
			try {
				await track.applyConstraints({ advanced: [{ exposureCompensation: hwExp }] });
			} catch {}
		}
	};
	const handleSelectVoiceFilter = (filterId) => {
		soundService.playClick();
		selection();
		setActiveVoiceFilter(filterId);
		activeVoiceFilterRef.current = filterId;
		if (voicePipelineRef.current) voicePipelineRef.current.setFilter(filterId);
		if (audioContextRef.current && audioContextRef.current.state === "suspended") audioContextRef.current.resume().catch(() => {});
	};
	const handleToggleVoiceMonitor = () => {
		soundService.playClick();
		light();
		if (!((streamRef.current?.getAudioTracks().length ?? 0) > 0)) {
			warning();
			setFeedbackNotice("Microphone access is required to preview voice filters.");
			return;
		}
		const next = !isMonitoringVoiceRef.current;
		isMonitoringVoiceRef.current = next;
		setIsMonitoringVoice(next);
		if (audioContextRef.current && audioContextRef.current.state === "suspended") audioContextRef.current.resume().catch(() => {});
		if (monitorGainRef.current && audioContextRef.current) monitorGainRef.current.gain.setTargetAtTime(next ? .85 : 0, audioContextRef.current.currentTime, .02);
	};
	const handleCapturePhoto = () => {
		const video = videoPreviewRef.current;
		if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
			warning();
			setFeedbackNotice("Camera feed is still warming up. Please wait a moment and try again.");
			return;
		}
		soundService.playClick();
		heavy();
		setIsFlashing(true);
		setTimeout(() => setIsFlashing(false), 220);
		const outCanvas = document.createElement("canvas");
		const sourceCanvas = beautyCanvasRef.current;
		if (sourceCanvas && sourceCanvas.width > 0 && sourceCanvas.height > 0) {
			const dims = getOptimalCameraCanvasDimensions(video.videoWidth, video.videoHeight, resolutionPresetRef.current);
			outCanvas.width = dims.width;
			outCanvas.height = dims.height;
			const ctx = outCanvas.getContext("2d");
			if (!ctx) return;
			renderBeautyFrame({
				ctx,
				width: outCanvas.width,
				height: outCanvas.height,
				video,
				mirrored: facingMode === "user",
				state: beautyState,
				landmarks: latestLandmarksRef.current
			});
			ctx.font = "bold 20px system-ui, sans-serif";
			ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
			ctx.fillText("📸 JoyEarn Studio", Math.max(20, outCanvas.width - 195), outCanvas.height - 28);
		} else {
			outCanvas.width = video.videoWidth || 1280;
			outCanvas.height = video.videoHeight || 720;
			const ctx = outCanvas.getContext("2d");
			if (!ctx) return;
			if (facingMode === "user") {
				ctx.translate(outCanvas.width, 0);
				ctx.scale(-1, 1);
			}
			ctx.drawImage(video, 0, 0, outCanvas.width, outCanvas.height);
		}
		const dataUrl = outCanvas.toDataURL("image/jpeg", .92);
		setCapturedPhotoUrl(dataUrl);
		setFeedbackNotice("Photo captured! Review, save, or retake.");
		soundService.playCoin();
		success();
	};
	const handleStopRecording = (0, import_react.useCallback)(() => {
		if (timerIntervalRef.current) {
			clearInterval(timerIntervalRef.current);
			timerIntervalRef.current = null;
		}
		const recorder = mediaRecorderRef.current;
		if (recorder && recorder.state !== "inactive") {
			soundService.playClick();
			try {
				recorder.stop();
			} catch (err) {
				console.warn("Error stopping MediaRecorder:", err);
			}
		}
	}, []);
	const handleStartRecording = async () => {
		if (isRecording || mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") return;
		const activeStream = streamRef.current || stream;
		if (!activeStream || !activeStream.getVideoTracks().some((t) => t.readyState === "live")) {
			warning();
			setFeedbackNotice("Camera stream is not ready yet.");
			return;
		}
		if (typeof MediaRecorder === "undefined") {
			warning();
			setPermissionState("unsupported_browser");
			setCameraError(envInfo.hasNativeAndroidBridge ? "Browser video recording unavailable. Tap \"Open Device Camera (Native)\" below." : "Video recording is not supported in this browser profile. Tap Retry or try Chrome/Safari.");
			return;
		}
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
		setRecordedThumbnailUrl("");
		const mimeTypes = [
			"video/webm;codecs=vp9,opus",
			"video/webm;codecs=vp8,opus",
			"video/webm",
			"video/mp4"
		];
		let selectedMimeType = "";
		for (const type of mimeTypes) try {
			if (typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(type)) {
				selectedMimeType = type;
				break;
			}
		} catch {}
		if (audioContextRef.current && audioContextRef.current.state === "suspended") await Promise.race([audioContextRef.current.resume().catch(() => {}), new Promise((r) => setTimeout(r, 200))]);
		let videoTracksToRecord = activeStream.getVideoTracks();
		const canvas = beautyCanvasRef.current;
		if (canvas && typeof canvas.captureStream === "function") try {
			if (canvasCaptureStreamRef.current) canvasCaptureStreamRef.current.getTracks().forEach((t) => {
				try {
					t.stop();
				} catch {}
			});
			const canvasStream = canvas.captureStream(30);
			const canvasVideoTracks = canvasStream.getVideoTracks();
			if (canvasVideoTracks.length > 0 && canvasVideoTracks[0].readyState === "live") {
				canvasCaptureStreamRef.current = canvasStream;
				videoTracksToRecord = canvasVideoTracks;
			}
		} catch {}
		const processedAudioTracks = processedAudioDestRef.current?.stream.getAudioTracks() || [];
		const rawAudioTracks = activeStream.getAudioTracks();
		const audioTracksToRecord = processedAudioTracks.some((t) => t.readyState === "live") ? processedAudioTracks : rawAudioTracks;
		const recordingStream = new MediaStream([...videoTracksToRecord, ...audioTracksToRecord]);
		try {
			let recorder;
			try {
				recorder = new MediaRecorder(recordingStream, selectedMimeType ? {
					mimeType: selectedMimeType,
					videoBitsPerSecond: 26e5
				} : void 0);
			} catch (primaryErr) {
				if (recordingStream !== activeStream) recorder = new MediaRecorder(activeStream, selectedMimeType ? { mimeType: selectedMimeType } : void 0);
				else throw primaryErr;
			}
			recorder.ondataavailable = (event) => {
				if (event.data && event.data.size > 0) recordedChunksRef.current.push(event.data);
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
				const finalBlob = new Blob(recordedChunksRef.current, { type: selectedMimeType || recorder.mimeType || "video/webm" });
				if (finalBlob.size === 0) {
					warning();
					setFeedbackNotice("Recording was too short. Please hold Record for at least 1 second.");
					return;
				}
				revokeRecordedUrl();
				const videoUrl = URL.createObjectURL(finalBlob);
				recordedUrlRef.current = videoUrl;
				retryVlogIdRef.current = void 0;
				uploadedMediaCacheRef.current = null;
				setActiveDraftId(void 0);
				setActiveDraftBlobKey(void 0);
				setRecordedBlob(finalBlob);
				setRecordedVideoUrl(videoUrl);
				setPlaybackError(null);
				setSelectedMediaMeta({
					name: getSafeMediaFilename("video", finalBlob.type),
					sizeBytes: finalBlob.size,
					sizeLabel: formatFileSize(finalBlob.size),
					mimeType: finalBlob.type || "video/webm",
					kind: "video"
				});
				try {
					const thumb = await generateVideoThumbnail(finalBlob);
					if (thumb && isMountedRef.current) setRecordedThumbnailUrl(thumb);
				} catch {}
				setFeedbackNotice(hasAudioTrack ? "Video recorded! Review, edit, or post to the feed." : "Video recorded without microphone audio. Ready to review or post.");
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
			}, 1e3);
		} catch (err) {
			console.error("Failed to start MediaRecorder:", err);
			warning();
			setCameraError("Recording not supported on this browser profile. Use Device Camera instead.");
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
		if (recorder && recorder.state !== "inactive") {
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
		setFeedbackNotice("Recording canceled.");
	};
	const handleTogglePause = () => {
		const recorder = mediaRecorderRef.current;
		if (!recorder || recorder.state === "inactive" || !envInfo.supportsPauseResume) return;
		soundService.playClick();
		light();
		try {
			if (recorder.state === "paused") {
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
				}, 1e3);
			} else if (recorder.state === "recording") {
				recorder.pause();
				setIsPaused(true);
				if (timerIntervalRef.current) {
					clearInterval(timerIntervalRef.current);
					timerIntervalRef.current = null;
				}
			}
		} catch {
			setFeedbackNotice("Pause/Resume is not supported on this device browser.");
		}
	};
	const handleDownloadPhoto = () => {
		if (!capturedPhotoUrl) return;
		soundService.playClick();
		success();
		const link = document.createElement("a");
		link.href = capturedPhotoUrl;
		link.download = getSafeMediaFilename("photo", "image/jpeg");
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		setFeedbackNotice("Photo saved to your device storage!");
	};
	const handleDownloadVideo = () => {
		if (!recordedVideoUrl) return;
		soundService.playClick();
		success();
		const link = document.createElement("a");
		link.href = recordedVideoUrl;
		link.download = getSafeMediaFilename("video", recordedBlob?.type);
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		setFeedbackNotice("Video saved to your device storage!");
	};
	const handleSetProfileAvatar = () => {
		if (!capturedPhotoUrl) return;
		soundService.playClick();
		success();
		onSetProfilePhoto?.(capturedPhotoUrl);
		try {
			localStorage.setItem("joyearn_custom_avatar", capturedPhotoUrl);
			const cached = localStorage.getItem("joyearn_cached_profile");
			if (cached) {
				const parsed = JSON.parse(cached);
				parsed.photoURL = capturedPhotoUrl;
				localStorage.setItem("joyearn_cached_profile", JSON.stringify(parsed));
			}
		} catch {}
		setFeedbackNotice("Profile Avatar updated successfully! 🌟");
	};
	const handleTogglePauseUpload = () => {
		const ctrl = uploadControllerRef.current;
		if (!ctrl || !isPublishing) return;
		soundService.playClick();
		if (ctrl.isPaused()) {
			ctrl.resume();
			setIsUploadPaused(false);
			setUploadStatus("uploading");
		} else {
			ctrl.pause();
			setIsUploadPaused(true);
			setUploadStatus("paused");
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
		setUploadStatus("cancelled");
		setUploadProgress(0);
		setPublishError("Upload cancelled.");
	};
	const handlePublishVideoToFeed = async () => {
		if (!recordedVideoUrl || isPublishing || publishLockRef.current) return;
		const cleanTitle = videoTitle.trim() || "My JoyEarn Video";
		const cleanDesc = videoDescription.trim() || cleanTitle;
		if (!hasAcknowledgedSafety && !hasAcceptedUgcTerms()) {
			setPublishError("Please accept the Terms of Use & Community Guidelines before uploading.");
			return;
		}
		acceptUgcTerms();
		const safety = checkVlogContentSafety(cleanTitle, cleanDesc);
		if (!safety.isSafe) {
			setPublishError(safety.flaggedReason || "Video details violate Family-Safe Community Guidelines.");
			return;
		}
		if (typeof navigator !== "undefined" && navigator.onLine === false) {
			setPublishError("You appear to be offline. Connect to the internet and tap Retry.");
			return;
		}
		publishLockRef.current = true;
		const ctrl = new ChunkedUploadController();
		uploadControllerRef.current = ctrl;
		setPublishError(null);
		setIsPublishing(true);
		setIsUploadPaused(false);
		setUploadStatus("uploading");
		setUploadProgress(2);
		adMobManager.setWorkflowBusy("upload", true);
		const secs = recordingSecondsRef.current || recordingSeconds;
		try {
			const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid);
			if (!authCheck.ok || !authCheck.user) {
				pendingAuthRetryRef.current = true;
				setPublishError(authCheck.error || "Please sign in to your JoyEarn account before publishing your video.");
				setIsPublishing(false);
				setUploadStatus("error");
				publishLockRef.current = false;
				onRequireAuth?.();
				return;
			}
			if (!retryVlogIdRef.current) retryVlogIdRef.current = `vlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
			const vlogIdForAttempt = retryVlogIdRef.current;
			const cachedUpload = uploadedMediaCacheRef.current?.vlogId === vlogIdForAttempt ? uploadedMediaCacheRef.current : null;
			const result = await onPublishVlog?.({
				title: cleanTitle,
				description: cleanDesc,
				category: "other",
				videoUrl: recordedVideoUrl,
				duration: secs > 0 ? `${secs}s` : "Recorded",
				thumbnailUrl: recordedThumbnailUrl || void 0,
				videoBlob: recordedBlob || void 0,
				vlogId: vlogIdForAttempt,
				existingUploadedVideoUrl: cachedUpload?.videoUrl,
				existingStoragePath: cachedUpload?.storagePath,
				commentPrivacy,
				visibility: "public",
				uploadController: ctrl,
				onUploadStatusChange: (st) => {
					setUploadStatus(st);
					setIsUploadPaused(st === "paused");
				}
			}, (pct) => setUploadProgress(pct));
			if (result && !result.success) {
				if (result.uploadedVideoUrl && result.vlogId) uploadedMediaCacheRef.current = {
					vlogId: result.vlogId,
					videoUrl: result.uploadedVideoUrl,
					storagePath: result.storagePath
				};
				setPublishError(result.error || "Could not publish video. Please check your connection and try again.");
				setIsPublishing(false);
				setUploadStatus("error");
				publishLockRef.current = false;
				if (result.authRequired) onRequireAuth?.();
				return;
			}
			if (activeDraftId) deleteStudioDraft(authCheck.user.uid, activeDraftId).catch(() => {});
			retryVlogIdRef.current = void 0;
			uploadedMediaCacheRef.current = null;
			setActiveDraftId(void 0);
			setActiveDraftBlobKey(void 0);
			soundService.playFanfare();
			success();
			setUploadProgress(100);
			setUploadStatus("ready");
			setFeedbackNotice("Your vlog has been uploaded successfully.");
			setTimeout(() => {
				publishLockRef.current = false;
				setIsPublishing(false);
				setShowUploadForm(false);
				revokeRecordedUrl();
				setRecordedVideoUrl(null);
				setRecordedBlob(null);
				setRecordedThumbnailUrl("");
				setVideoTitle("");
				setVideoDescription("");
				setCommentPrivacy("public");
				setSelectedMediaMeta(null);
				onClose();
			}, 1400);
		} catch (err) {
			setPublishError(err?.message || "Upload failed. Please try again.");
			setIsPublishing(false);
			setUploadStatus("error");
			publishLockRef.current = false;
		} finally {
			adMobManager.setWorkflowBusy("upload", false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (currentUser?.uid && pendingAuthRetryRef.current && recordedVideoUrl && !isPublishing && !publishLockRef.current) {
			pendingAuthRetryRef.current = false;
			handlePublishVideoToFeed();
		}
	}, [currentUser?.uid]);
	const handleSaveRecordedDraft = async () => {
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid);
		if (!authCheck.ok || !authCheck.user) {
			setPublishError(authCheck.error || "Continue with Google to save studio drafts.");
			onRequireAuth?.();
			return;
		}
		soundService.playClick();
		setPublishError(null);
		const saved = await saveStudioDraft({
			id: activeDraftId,
			uid: authCheck.user.uid,
			title: videoTitle.trim() || "Recorded Camera Draft",
			description: videoDescription.trim(),
			hashtags: [],
			captionsText: "",
			category: "other",
			visibility: "public",
			commentPrivacy,
			thumbnailUrl: recordedThumbnailUrl || void 0,
			duration: recordingSeconds > 0 ? `${recordingSeconds}s` : void 0,
			videoBlob: recordedBlob,
			videoBlobKey: activeDraftBlobKey,
			pendingUploadVlogId: retryVlogIdRef.current
		});
		setActiveDraftId(saved.id);
		if (saved.videoBlobKey) setActiveDraftBlobKey(saved.videoBlobKey);
		setFeedbackNotice(saved.videoBlobKey ? "Draft & recorded video saved persistently to Creator Studio!" : "Draft saved to Creator Studio!");
	};
	const formatTimer = (sec) => {
		const m = Math.floor(sec / 60);
		const s = sec % 60;
		return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
	};
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-60 flex items-center justify-center p-0 sm:p-3 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-lg h-full sm:h-[94vh] sm:max-h-[860px] bg-slate-950 text-white sm:rounded-3xl overflow-hidden flex flex-col relative shadow-2xl border border-slate-800",
			children: [
				isFlashing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-50 bg-white pointer-events-none animate-out fade-out duration-200" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-3 py-2.5 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between z-20 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-8 h-8 rounded-xl bg-gradient-to-br from-[#ff1b8d] to-[#ec0078] text-white flex items-center justify-center shadow-sm",
							children: mode === "photo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-4 h-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-black text-xs sm:text-sm text-white leading-tight",
							children: seniorMode ? mode === "photo" ? "بیوٹی کیمرہ" : "ویڈیو ریکارڈر" : "JoyEarn Beauty Camera"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-[10px] text-slate-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-1.5 h-1.5 rounded-full ${faceLocked ? "bg-emerald-400" : faceTrackerReady ? "bg-amber-400" : "bg-pink-400"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: faceLocked ? `AI Face Locked${hardwareCaps?.height ? ` · ${hardwareCaps.height}p` : ""}` : faceTrackerReady ? `Point face for AR${hardwareCaps?.height ? ` · ${hardwareCaps.height}p` : ""}` : hardwareCaps?.height ? `Live ${hardwareCaps.width}×${hardwareCaps.height}` : "HD Studio Ready" })]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [!capturedPhotoUrl && !recordedVideoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleToggleFlash,
								className: `p-1.5 rounded-xl border text-xs tap-bounce ${flashEnabled ? "bg-amber-500/20 border-amber-400 text-amber-300" : "bg-slate-900 border-slate-700 text-slate-300"}`,
								title: "Flash / Torch",
								"aria-label": "Toggle Flash",
								children: flashEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZapOff, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setShowExposureSlider((s) => !s);
								},
								className: `p-1.5 rounded-xl border text-xs tap-bounce ${showExposureSlider || beautyState.exposureBias !== 0 ? "bg-pink-500/20 border-pink-400 text-pink-300" : "bg-slate-900 border-slate-700 text-slate-300"}`,
								title: "Exposure",
								"aria-label": "Adjust Exposure",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowGrid((g) => !g),
								className: `p-1.5 rounded-xl border text-xs tap-bounce ${showGrid ? "bg-rose-500/20 border-rose-500 text-rose-300" : "bg-slate-900 border-slate-700 text-slate-300"}`,
								title: "3x3 Grid",
								"aria-label": "Toggle Grid",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setShowStudioDrawer((s) => !s);
								},
								className: `p-1.5 rounded-xl border text-xs tap-bounce ${showStudioDrawer ? "bg-[#ec0078]/25 border-[#ec0078] text-pink-300" : "bg-slate-900 border-slate-700 text-slate-300"}`,
								title: "Toggle Beauty Studio Tools",
								"aria-label": "Toggle Beauty Studio Tools",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4" })
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							"aria-label": "Close Camera",
							className: "w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center tap-bounce",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})]
				}),
				feedbackNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-emerald-600/95 text-white font-bold text-xs px-3 py-1.5 flex items-center justify-between border-b border-emerald-500 z-20 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedbackNotice })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFeedbackNotice(null),
						className: "text-white/80 hover:text-white font-bold ml-2",
						children: "✕"
					})]
				}),
				!capturedPhotoUrl && !recordedVideoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-1.5 px-3 bg-slate-950/90 border-b border-slate-800/70 flex items-center justify-between gap-2 z-10 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-900 p-0.5 rounded-xl flex gap-1 border border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setMode("photo");
									isMonitoringVoiceRef.current = false;
									setIsMonitoringVoice(false);
									if (isRecording) handleStopRecording();
								},
								className: `px-3 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 transition-all ${mode === "photo" ? "bg-[#ec0078] text-white shadow-xs" : "text-slate-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Photo" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									selection();
									setMode("video");
									if (!hasLiveVideoTrack(streamRef.current)) startCamera(facingMode, false, void 0, true);
								},
								className: `px-3 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 transition-all ${mode === "video" ? "bg-[#ec0078] text-white shadow-xs" : "text-slate-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Video" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleCycleResolution,
								className: "px-2 py-1 rounded-full bg-slate-900 border border-slate-700 text-[10px] font-black text-emerald-300 tabular-nums tap-bounce",
								title: "Switch Camera Resolution (480p / 720p / 1080p)",
								children: resolutionPreset.toUpperCase()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCycleZoom,
								className: "px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-[11px] font-black text-pink-300 tabular-nums tap-bounce",
								title: "Cycle Camera Zoom",
								children: [beautyState.zoomLevel, "x Zoom"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setShowGuidelinesViewer(true);
							},
							className: "px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300",
							children: "🛡️ Safe"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-h-0 relative bg-black flex items-center justify-center overflow-hidden",
					children: [
						cameraError && !capturedPhotoUrl && !recordedVideoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-6 text-center space-y-4 max-w-sm z-20",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-14 h-14 rounded-3xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center text-3xl mx-auto",
									children: cameraErrorKind === "permission" || cameraErrorKind === "policy" ? "🔒" : "📷"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-sm text-white",
											children: cameraErrorTitle || "Camera Access Needed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-300 leading-relaxed",
											children: cameraError
										}),
										cameraSettingsGuidance && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-amber-300/95 bg-amber-950/50 border border-amber-500/30 rounded-xl p-2 leading-snug",
											children: cameraSettingsGuidance
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 pt-1",
									children: [
										permissionState !== "unsupported_browser" && permissionState !== "permanently_blocked" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => startCamera(facingMode, false, void 0, true),
											className: "w-full py-2.5 bg-[#ec0078] hover:bg-pink-600 text-white font-black text-xs rounded-xl tap-bounce shadow",
											children: cameraErrorKind === "permission" ? "Grant Camera Permission" : "Retry Camera"
										}),
										(envInfo.hasNativeAndroidBridge || permissionState === "permanently_blocked" || permissionState === "denied") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												if (!openNativeAppSettings()) setFeedbackNotice("Open your browser Site Settings -> Permissions -> Camera -> Allow, then tap Retry Camera.");
											},
											className: "w-full py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-xs rounded-xl tap-bounce shadow flex items-center justify-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open App Settings" })]
										}),
										envInfo.hasNativeAndroidBridge && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: triggerNativeDeviceCamera,
											className: "w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl tap-bounce shadow flex items-center justify-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Native Camera (CameraX)" })]
										})
									]
								})
							]
						}),
						isInitializing && !cameraError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-30 space-y-3 p-6 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-8 h-8 text-[#ec0078] animate-spin" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-slate-200 block",
										children: "Activating Beauty Camera..."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-slate-400 block",
										children: "Tap “Allow” if prompted for camera access"
									})]
								}),
								envInfo.hasNativeAndroidBridge && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: triggerNativeDeviceCamera,
									className: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold tap-bounce shadow flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Native Camera" })]
								})
							]
						}),
						!capturedPhotoUrl && !recordedVideoUrl && !cameraError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: handleTapToFocus,
							className: "w-full h-full relative flex items-center justify-center cursor-crosshair select-none",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
									ref: videoPreviewRef,
									autoPlay: true,
									playsInline: true,
									muted: true,
									onLoadedMetadata: (e) => {
										const v = e.currentTarget;
										v.muted = true;
										v.defaultMuted = true;
										v.play().catch(() => {});
										if (v.videoWidth > 0) {
											setIsVideoReady(true);
											setShowStalledHelper(false);
										}
									},
									onCanPlay: (e) => {
										const v = e.currentTarget;
										if (v.paused) v.play().catch(() => {});
										if (v.videoWidth > 0) {
											setIsVideoReady(true);
											setShowStalledHelper(false);
										}
									},
									onPlaying: () => {
										setIsVideoReady(true);
										setShowStalledHelper(false);
										setPermissionState((prev) => prev === "microphone_unavailable" ? prev : "camera_ready");
									},
									className: `absolute inset-0 z-0 w-full h-full object-cover opacity-100 pointer-events-none ${facingMode === "user" ? "-scale-x-100" : ""}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
									ref: beautyCanvasRef,
									className: "relative z-10 w-full h-full object-cover"
								}),
								frontFillFlash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-15 pointer-events-none border-[14px] border-white/60 shadow-[inset_0_0_90px_rgba(255,255,255,0.45)]" }),
								focusReticle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute z-25 w-14 h-14 -ml-7 -mt-7 rounded-2xl border-2 border-[#ec0078] shadow-[0_0_16px_rgba(236,0,120,0.65)] pointer-events-none animate-ping",
									style: {
										left: `${focusReticle.x}%`,
										top: `${focusReticle.y}%`
									}
								}),
								showExposureSlider && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									onClick: (e) => e.stopPropagation(),
									className: "absolute top-3 right-3 z-30 bg-slate-950/90 border border-pink-500/40 rounded-2xl px-3 py-2 flex items-center gap-2 shadow-xl backdrop-blur-md",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "w-3.5 h-3.5 text-amber-300" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: -30,
											max: 30,
											value: beautyState.exposureBias,
											onChange: (e) => handleExposureChange(Number(e.target.value)),
											"aria-label": "Exposure Brightness",
											className: "w-24 accent-[#ec0078]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-mono tabular-nums text-pink-200 w-7 text-right",
											children: beautyState.exposureBias > 0 ? `+${beautyState.exposureBias}` : beautyState.exposureBias
										})
									]
								}),
								showStalledHelper && !isInitializing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									onClick: (e) => e.stopPropagation(),
									className: "absolute bottom-4 left-1/2 -translate-x-1/2 z-30 bg-slate-900/95 border border-slate-700 rounded-2xl px-3 py-2 flex items-center gap-2 shadow-xl",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-slate-300 font-semibold whitespace-nowrap",
											children: "Preview slow?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => startCamera(facingMode, false, void 0, true),
											className: "px-2.5 py-1 rounded-lg bg-[#ec0078] text-white text-[11px] font-black",
											children: "Retry"
										}),
										envInfo.hasNativeAndroidBridge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: triggerNativeDeviceCamera,
											className: "px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-black",
											children: "Native Cam"
										})
									]
								}),
								showGrid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-r border-b border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-r border-b border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-b border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-r border-b border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-r border-b border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-b border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-r border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-r border-white/25" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {})
									]
								}),
								mode === "video" && isRecording && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute top-3 left-3 right-3 space-y-2 z-30 pointer-events-none",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-red-600/90 text-white font-black text-xs px-3 py-1 rounded-full flex items-center gap-2 shadow-lg animate-pulse",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"REC ",
												formatTimer(recordingSeconds),
												" / 01:00",
												isPaused ? " (PAUSED)" : ""
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-slate-900/80 px-2.5 py-1 rounded-full border border-slate-700 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-10 h-1.5 bg-slate-800 rounded-full overflow-hidden",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-full bg-emerald-400 rounded-full transition-all duration-75",
													style: { width: `${audioMeterLevel}%` }
												})
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full h-1.5 rounded-full bg-black/50 overflow-hidden border border-white/15",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full bg-gradient-to-r from-[#ff1b8d] to-rose-400 transition-all duration-300",
											style: { width: `${Math.min(100, Math.round(recordingSeconds / MAX_RECORDING_SECONDS * 100))}%` }
										})
									})]
								})
							]
						}),
						capturedPhotoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full h-full relative flex flex-col items-center justify-center bg-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: capturedPhotoUrl,
								alt: "Captured Snapshot",
								className: "w-full h-full object-contain"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute top-3 left-3 bg-slate-950/85 border border-emerald-500/40 text-emerald-400 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Beauty Photo Ready" })]
							})]
						}),
						recordedVideoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full h-full relative flex flex-col items-center justify-center bg-black",
							children: [
								playbackError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-6 text-center space-y-3 max-w-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-10 h-10 text-amber-400 mx-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-200 font-bold",
										children: playbackError
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
									ref: playbackVideoRef,
									src: recordedVideoUrl,
									controls: true,
									autoPlay: true,
									playsInline: true,
									onError: () => setPlaybackError("Could not play preview. You can still retake or post."),
									className: "w-full h-full object-contain"
								}, recordedVideoUrl),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-slate-950/85 border border-emerald-500/40 text-emerald-400 text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: recordingSeconds > 0 ? `Recorded (${recordingSeconds}s)` : "Video Ready" })]
									}), micDeniedWarning && recordingSeconds > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-amber-950/90 border border-amber-500/50 text-amber-300 text-[10px] font-bold px-2.5 py-1 rounded-full",
										children: "No Audio (Mic Denied)"
									})]
								}),
								selectedMediaMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "hidden",
									children: selectedMediaMeta.name
								})
							]
						})
					]
				}),
				!capturedPhotoUrl && !recordedVideoUrl && !cameraError && showStudioDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-950/95 border-t border-slate-800/80 px-2.5 pt-2 pb-2 space-y-2 z-20 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1 overflow-x-auto no-scrollbar",
							children: [
								{
									id: "beauty",
									label: "Beauty",
									Icon: Sparkles
								},
								{
									id: "makeup",
									label: "Makeup",
									Icon: Palette
								},
								{
									id: "hijab",
									label: "Hijab Beauty",
									Icon: Crown
								},
								{
									id: "filters",
									label: "Filters",
									Icon: SlidersVertical
								},
								...mode === "video" ? [{
									id: "voice",
									label: "Voice",
									Icon: Mic
								}] : [],
								{
									id: "stickers",
									label: "Badges",
									Icon: Smile
								}
							].map(({ id, label, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setActiveStudioTab(id);
								},
								className: `px-2.5 py-1 rounded-xl text-[10.5px] font-extrabold flex items-center gap-1 shrink-0 transition-colors ${activeStudioTab === id ? "bg-[#ec0078] text-white" : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
							}, id))
						}),
						activeStudioTab === "beauty" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-bold text-pink-300 shrink-0",
									children: [
										"Intensity ",
										beautyState.beautyIntensity,
										"%"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 100,
									value: beautyState.beautyIntensity,
									onChange: (e) => setBeautyState((p) => ({
										...p,
										beautyIntensity: Number(e.target.value)
									})),
									"aria-label": "Beauty Intensity",
									className: "flex-1 h-1.5 accent-[#ec0078]"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
								children: BEAUTY_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setBeautyState((p) => ({
											...p,
											beautyPreset: preset.id
										}));
									},
									className: `px-2.5 py-1 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 border ${beautyState.beautyPreset === preset.id ? "bg-pink-600 border-pink-400 text-white" : "bg-slate-900 border-slate-800 text-slate-300"}`,
									children: preset.label
								}, preset.id))
							})]
						}),
						activeStudioTab === "makeup" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
								children: [Object.keys(MAKEUP_PRESETS).map((key) => {
									const preset = MAKEUP_PRESETS[key];
									const active = beautyState.makeup.preset === key;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setBeautyState((p) => ({
												...p,
												makeup: { ...preset }
											}));
										},
										className: `px-2.5 py-1 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 border ${active ? "bg-[#ec0078] border-pink-400 text-white" : "bg-slate-900 border-slate-800 text-slate-300"}`,
										children: preset.label
									}, key);
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowCustomMakeupSliders((s) => !s),
									className: `px-2.5 py-1 rounded-xl text-[10.5px] font-black shrink-0 border ${showCustomMakeupSliders ? "bg-amber-500 border-amber-300 text-slate-950" : "bg-slate-800 border-slate-700 text-pink-300"}`,
									children: showCustomMakeupSliders ? "Hide Sliders" : "Lipstick & Eye Makeup"
								})]
							}), showCustomMakeupSliders && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900/95 rounded-2xl p-2.5 border border-slate-800 space-y-2 text-[10px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-pink-300 font-bold",
										children: "Lip Shade"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-1.5",
										children: LIPSTICK_SHADES.map((hex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setBeautyState((p) => ({
												...p,
												makeup: {
													...p.makeup,
													lipstickColor: hex
												}
											})),
											className: `w-4 h-4 rounded-full border ${beautyState.makeup.lipstickColor === hex ? "border-white scale-125" : "border-slate-600"}`,
											style: { backgroundColor: hex },
											"aria-label": `Lip shade ${hex}`
										}, hex))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-x-3 gap-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-slate-300",
											children: [
												"Lipstick ",
												Math.round(beautyState.makeup.lipstickOpacity * 100),
												"%",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: Math.round(beautyState.makeup.lipstickOpacity * 100),
													onChange: (e) => setBeautyState((p) => ({
														...p,
														makeup: {
															...p.makeup,
															lipstickOpacity: Number(e.target.value) / 100
														}
													})),
													className: "w-full accent-[#ec0078]"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-slate-300",
											children: [
												"Eyeliner ",
												Math.round(beautyState.makeup.eyelinerOpacity * 100),
												"%",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: Math.round(beautyState.makeup.eyelinerOpacity * 100),
													onChange: (e) => setBeautyState((p) => ({
														...p,
														makeup: {
															...p.makeup,
															eyelinerOpacity: Number(e.target.value) / 100
														}
													})),
													className: "w-full accent-[#ec0078]"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-slate-300",
											children: [
												"Eyelashes ",
												Math.round(beautyState.makeup.eyelashesOpacity * 100),
												"%",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: Math.round(beautyState.makeup.eyelashesOpacity * 100),
													onChange: (e) => setBeautyState((p) => ({
														...p,
														makeup: {
															...p.makeup,
															eyelashesOpacity: Number(e.target.value) / 100
														}
													})),
													className: "w-full accent-[#ec0078]"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-slate-300",
											children: [
												"Blush ",
												Math.round(beautyState.makeup.blushOpacity * 100),
												"%",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: Math.round(beautyState.makeup.blushOpacity * 100),
													onChange: (e) => setBeautyState((p) => ({
														...p,
														makeup: {
															...p.makeup,
															blushOpacity: Number(e.target.value) / 100
														}
													})),
													className: "w-full accent-[#ec0078]"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-slate-300",
											children: [
												"Foundation ",
												Math.round(beautyState.makeup.foundationOpacity * 100),
												"%",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: Math.round(beautyState.makeup.foundationOpacity * 100),
													onChange: (e) => setBeautyState((p) => ({
														...p,
														makeup: {
															...p.makeup,
															foundationOpacity: Number(e.target.value) / 100
														}
													})),
													className: "w-full accent-[#ec0078]"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-slate-300",
											children: [
												"Eyeshadow ",
												Math.round(beautyState.makeup.eyeshadowOpacity * 100),
												"%",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													min: 0,
													max: 100,
													value: Math.round(beautyState.makeup.eyeshadowOpacity * 100),
													onChange: (e) => setBeautyState((p) => ({
														...p,
														makeup: {
															...p.makeup,
															eyeshadowOpacity: Number(e.target.value) / 100
														}
													})),
													className: "w-full accent-[#ec0078]"
												})
											]
										})
									]
								})]
							})]
						}),
						activeStudioTab === "hijab" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
							children: HIJAB_STYLES.map((style) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setBeautyState((p) => ({
										...p,
										hijab: style.id
									}));
								},
								className: `px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 border ${beautyState.hijab === style.id ? "bg-[#ec0078] border-pink-300 text-white" : "bg-slate-900 border-slate-800 text-slate-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-3 h-3 rounded-full border border-white/50 shrink-0",
									style: { backgroundColor: style.swatch }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: style.label })]
							}, style.id))
						}),
						activeStudioTab === "filters" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
							children: CREATIVE_FILTERS.map((flt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setBeautyState((p) => ({
										...p,
										creativeFilter: flt.id
									}));
								},
								className: `px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 border ${beautyState.creativeFilter === flt.id ? "bg-[#ec0078] border-pink-300 text-white" : "bg-slate-900 border-slate-800 text-slate-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full shrink-0",
									style: { backgroundColor: flt.swatch }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: flt.label })]
							}, flt.id))
						}),
						activeStudioTab === "voice" && mode === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleToggleVoiceMonitor,
								className: `px-2 py-1 rounded-xl text-[10px] font-black shrink-0 flex items-center gap-1 border ${isMonitoringVoice ? "bg-emerald-600 border-emerald-400 text-white" : "bg-slate-900 border-slate-800 text-slate-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isMonitoringVoice ? "Live" : "Monitor" })]
							}), VOICE_FILTER_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleSelectVoiceFilter(preset.id),
								className: `px-2.5 py-1 rounded-xl text-[10.5px] font-bold shrink-0 flex items-center gap-1 border ${activeVoiceFilter === preset.id ? "bg-indigo-600 border-indigo-400 text-white" : "bg-slate-900 border-slate-800 text-slate-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: preset.emoji }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: preset.label })]
							}, preset.id))]
						}),
						activeStudioTab === "stickers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setBeautyState((p) => ({
									...p,
									stickerEmoji: null,
									stickerLabel: null
								})),
								className: `px-2.5 py-1 rounded-xl text-[10.5px] font-bold shrink-0 border ${!beautyState.stickerEmoji ? "bg-[#ec0078] border-pink-400 text-white" : "bg-slate-900 border-slate-800 text-slate-300"}`,
								children: "None"
							}), STICKERS.map((stk) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setBeautyState((p) => ({
										...p,
										stickerEmoji: stk.emoji,
										stickerLabel: stk.label
									}));
								},
								className: `px-2.5 py-1 rounded-xl text-[10.5px] font-bold shrink-0 flex items-center gap-1 border ${beautyState.stickerLabel === stk.label ? "bg-amber-500 border-amber-300 text-slate-950" : "bg-slate-900 border-slate-800 text-slate-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: stk.emoji }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: stk.label })]
							}, stk.id))]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3.5 bg-slate-950 border-t border-slate-800 flex flex-col gap-2.5 z-20 shrink-0",
					children: [
						!capturedPhotoUrl && !recordedVideoUrl && !cameraError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-around",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: triggerNativeDeviceCamera,
									className: "w-12 h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex flex-col items-center justify-center text-slate-300 hover:text-white tap-bounce text-[9px] font-bold",
									title: envInfo.hasNativeAndroidBridge ? "Open Native CameraX" : "Reset Live Camera",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 mb-0.5 text-pink-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: envInfo.hasNativeAndroidBridge ? "Native" : "Reset" })]
								}),
								mode === "photo" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleCapturePhoto,
									className: "w-15 h-15 rounded-full bg-white p-1 shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center justify-center border-4 border-[#ec0078]",
									title: "Snap Photo",
									"aria-label": "Capture Photo",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full h-full rounded-full bg-[#ec0078] flex items-center justify-center text-white",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5" })
									})
								}),
								mode === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [
										isRecording && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleCancelRecording,
											className: "w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 flex items-center justify-center tap-bounce",
											title: "Cancel Recording",
											"aria-label": "Cancel Recording",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
										}),
										isRecording && envInfo.supportsPauseResume && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleTogglePause,
											className: "w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white flex items-center justify-center tap-bounce",
											title: isPaused ? "Resume Recording" : "Pause Recording",
											"aria-label": isPaused ? "Resume Recording" : "Pause Recording",
											children: isPaused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-white" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: isRecording ? handleStopRecording : handleStartRecording,
											className: `w-15 h-15 rounded-full p-1 shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center justify-center border-4 ${isRecording ? "border-red-400 bg-white" : "border-[#ec0078] bg-white"}`,
											title: isRecording ? "Stop Recording" : "Start Recording",
											"aria-label": isRecording ? "Stop Recording" : "Start Recording",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `w-full h-full transition-all flex items-center justify-center text-white ${isRecording ? "rounded-xl bg-red-600" : "rounded-full bg-[#ec0078]"}`,
												children: isRecording ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-5 h-5 fill-white" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-4 h-4 rounded-full bg-white" })
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleToggleCamera,
									className: "w-12 h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 flex flex-col items-center justify-center text-slate-300 hover:text-white tap-bounce text-[9px] font-bold",
									title: "Flip Front/Back Camera",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 mb-0.5 text-sky-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Flip" })]
								})
							]
						}),
						capturedPhotoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setCapturedPhotoUrl(null);
										},
										className: "py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs tap-bounce flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retake" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleDownloadPhoto,
										className: "py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-xs tap-bounce flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Photo" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleSetProfileAvatar,
										className: "py-2.5 px-3 rounded-xl bg-[#ec0078] hover:bg-pink-600 text-white font-black text-xs tap-bounce shadow flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Avatar" })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "w-full py-2 bg-slate-900 text-slate-400 hover:text-white rounded-xl text-xs font-bold",
								children: "Done / Close Studio"
							})]
						}),
						recordedVideoUrl && !showUploadForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 px-1 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-slate-200",
									children: "Preview ready — Retake or Continue to add Title & Description"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setIsEditorOpen(true),
										className: "px-2.5 py-1 rounded-lg bg-[#ec0078]/20 border border-[#ec0078]/50 text-pink-300 font-bold flex items-center gap-1 hover:bg-[#ec0078]/30",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scissors, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleDownloadVideo,
										className: "px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-emerald-300 font-bold flex items-center gap-1 hover:bg-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save" })]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										revokeRecordedUrl();
										retryVlogIdRef.current = void 0;
										uploadedMediaCacheRef.current = null;
										setActiveDraftId(void 0);
										setActiveDraftBlobKey(void 0);
										setShowUploadForm(false);
										setRecordedVideoUrl(null);
										setRecordedBlob(null);
										setRecordedThumbnailUrl("");
										setPublishError(null);
										recordingSecondsRef.current = 0;
										setRecordingSeconds(0);
									},
									className: "py-3 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-black text-xs tap-bounce flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retake" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setShowUploadForm(true);
									},
									className: "py-3 px-3 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 text-white font-black text-xs tap-bounce shadow flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
								})]
							})]
						}),
						recordedVideoUrl && showUploadForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2.5 bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-black text-pink-300",
												children: "Upload Vlog"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: isPublishing,
												onClick: () => setShowUploadForm(false),
												className: "px-2 py-1 rounded-lg bg-slate-800 text-slate-300 font-bold text-[11px] flex items-center gap-1 hover:bg-slate-700 disabled:opacity-50",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Preview" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] font-bold text-slate-300 mb-1",
											children: "Video Title"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											maxLength: 120,
											disabled: isPublishing,
											value: videoTitle,
											onChange: (e) => setVideoTitle(e.target.value),
											placeholder: "Enter video title...",
											className: "w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold outline-hidden focus:border-[#ec0078]"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] font-bold text-slate-300 mb-1",
											children: "Description"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 2,
											maxLength: 300,
											disabled: isPublishing,
											value: videoDescription,
											onChange: (e) => setVideoDescription(e.target.value),
											placeholder: "Write a short description...",
											className: "w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200 font-medium outline-hidden focus:border-[#ec0078] resize-none"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 pt-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-bold text-slate-400",
												children: "Comments:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: isPublishing,
													onClick: () => setCommentPrivacy("public"),
													className: `px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${commentPrivacy === "public" ? "bg-[#ec0078] border-[#ec0078] text-white" : "bg-slate-950 border-slate-700 text-slate-300"}`,
													children: "Public Comments"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: isPublishing,
													onClick: () => setCommentPrivacy("private"),
													className: `px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${commentPrivacy === "private" ? "bg-amber-500/20 border-amber-400 text-amber-300" : "bg-slate-950 border-slate-700 text-slate-300"}`,
													children: "Private (Only Me)"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-1 border-t border-slate-800 space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-start gap-2 cursor-pointer select-none",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: hasAcknowledgedSafety,
													disabled: isPublishing,
													onChange: (e) => {
														setHasAcknowledgedSafety(e.target.checked);
														if (e.target.checked) acceptUgcTerms();
													},
													className: "mt-0.5 rounded w-4 h-4 accent-[#ec0078] shrink-0"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] text-slate-300 leading-snug",
													children: [
														"I accept the JoyEarn",
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
															href: "/terms",
															target: "_blank",
															rel: "noopener noreferrer",
															className: "text-pink-400 underline font-bold",
															children: "Terms of Use & Community Guidelines"
														}),
														" ",
														"and confirm my video is family-friendly."
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[10px] text-slate-400",
												children: "Automated keyword filtering assists moderation and is not 100% accurate."
											})]
										})
									]
								}),
								isPublishing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 bg-slate-900/90 border border-pink-500/40 rounded-xl p-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs font-bold text-pink-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUploadPaused ? "Upload paused" : uploadStatus === "processing" ? "Publishing vlog..." : "Uploading video..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [uploadProgress, "%"]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full h-2 bg-slate-800 rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full bg-gradient-to-r from-[#ec0078] to-pink-400 transition-all duration-200",
												style: { width: `${Math.max(4, uploadProgress)}%` }
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: handleTogglePauseUpload,
												className: "px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1",
												children: [isUploadPaused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUploadPaused ? "Resume" : "Pause" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: handleCancelActiveUpload,
												className: "px-2.5 py-1 rounded-lg bg-rose-950/70 border border-rose-500/40 text-[11px] font-bold text-rose-300 flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel" })]
											})]
										})
									]
								}),
								publishError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-red-950/80 border border-red-500/50 rounded-xl p-2.5 text-xs text-red-200 flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: publishError })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isPublishing,
											onClick: () => {
												soundService.playClick();
												revokeRecordedUrl();
												retryVlogIdRef.current = void 0;
												uploadedMediaCacheRef.current = null;
												setActiveDraftId(void 0);
												setActiveDraftBlobKey(void 0);
												setShowUploadForm(false);
												setRecordedVideoUrl(null);
												setRecordedBlob(null);
												setRecordedThumbnailUrl("");
												setPublishError(null);
												recordingSecondsRef.current = 0;
												setRecordingSeconds(0);
											},
											className: "py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-[11px] tap-bounce flex items-center justify-center gap-1 disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retake" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isPublishing,
											onClick: handleSaveRecordedDraft,
											className: "py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-pink-300 font-bold text-[11px] tap-bounce flex items-center justify-center gap-1 disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Draft" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isPublishing,
											onClick: handlePublishVideoToFeed,
											className: "py-2.5 px-2 rounded-xl bg-gradient-to-r from-[#ec0078] to-pink-500 text-white font-black text-[11px] tap-bounce shadow flex items-center justify-center gap-1 disabled:opacity-60",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPublishing ? `${uploadProgress}%` : publishError ? "Retry" : "Upload Video" })]
										})
									]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommunitySafetyModal, {
					isOpen: showSafetyGate,
					onClose: handleCancelSafetyGate,
					onConfirm: handleConfirmSafetyGate,
					isSafetyGate: true,
					seniorMode
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommunitySafetyModal, {
					isOpen: showGuidelinesViewer,
					onClose: () => setShowGuidelinesViewer(false),
					isSafetyGate: false,
					seniorMode
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoEditorModal, {
		isOpen: isEditorOpen,
		sourceBlob: recordedBlob,
		sourceUrl: recordedVideoUrl,
		initialTitle: videoTitle,
		onClose: () => setIsEditorOpen(false),
		onExportComplete: async (editedBlob, durLabel) => {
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
		}
	})] });
};
export { CameraStudioModal };

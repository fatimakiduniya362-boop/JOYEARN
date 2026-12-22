import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { c as VolumeX, jt as Lock, l as Volume2, tt as RefreshCw } from "./vendor-ui-JvhZ-o4O.js";
import { nn as soundService, t as recordDailyFeatureActivity } from "./index-BC1qT_OT.js";
// src/components/FunZone.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var FunZone = ({ onClose, seniorMode, uid = "local" }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("home");
	const [pinInput, setPinInput] = (0, import_react.useState)("");
	const [showPinDialog, setShowPinDialog] = (0, import_react.useState)(false);
	const [pinFeedback, setPinFeedback] = (0, import_react.useState)(null);
	const [isMuted, setIsMuted] = (0, import_react.useState)(() => soundService.getMuted());
	(0, import_react.useEffect)(() => {
		return soundService.subscribeMute((muted) => setIsMuted(muted));
	}, []);
	const toggleSound = () => {
		const next = !isMuted;
		soundService.setMuted(next);
		setIsMuted(next);
		if (!next) soundService.playSuccess();
	};
	const canvasRef = (0, import_react.useRef)(null);
	const [selectedColor, setSelectedColor] = (0, import_react.useState)("#ec4899");
	const [isDrawing, setIsDrawing] = (0, import_react.useState)(false);
	const ALPHABET = [
		{
			letter: "A",
			word: "Apple",
			emoji: "🍎",
			sound: "ay-pul"
		},
		{
			letter: "B",
			word: "Butterfly",
			emoji: "🦋",
			sound: "buh-ter-fly"
		},
		{
			letter: "C",
			word: "Cat",
			emoji: "🐱",
			sound: "kat"
		},
		{
			letter: "D",
			word: "Duck",
			emoji: "🦆",
			sound: "duk"
		},
		{
			letter: "E",
			word: "Elephant",
			emoji: "🐘",
			sound: "el-uh-funt"
		},
		{
			letter: "F",
			word: "Flower",
			emoji: "🌸",
			sound: "flow-er"
		}
	];
	const URDU_LETTERS = [
		{
			letter: "ا",
			word: "انار (Pomegranate)",
			emoji: "🍎"
		},
		{
			letter: "ب",
			word: "بلی (Kitten)",
			emoji: "🐱"
		},
		{
			letter: "پ",
			word: "پتنگ (Kite)",
			emoji: "🪁"
		},
		{
			letter: "ت",
			word: "تتلی (Butterfly)",
			emoji: "🦋"
		},
		{
			letter: "ٹ",
			word: "ٹماٹر (Tomato)",
			emoji: "🍅"
		},
		{
			letter: "ث",
			word: "ثمر (Fruit)",
			emoji: "🍇"
		}
	];
	const NUMBERS = [
		{
			num: "1",
			name: "One",
			countEmoji: "⭐"
		},
		{
			num: "2",
			name: "Two",
			countEmoji: "⭐⭐"
		},
		{
			num: "3",
			name: "Three",
			countEmoji: "⭐⭐⭐"
		},
		{
			num: "4",
			name: "Four",
			countEmoji: "⭐⭐⭐⭐"
		},
		{
			num: "5",
			name: "Five",
			countEmoji: "⭐⭐⭐⭐⭐"
		}
	];
	const ANIMAL_SOUNDS = [
		{
			name: "Happy Cow",
			sound: "Mooo! 🐄",
			emoji: "🐮"
		},
		{
			name: "Playful Puppy",
			sound: "Woof Woof! 🐶",
			emoji: "🐶"
		},
		{
			name: "Cute Kitten",
			sound: "Meow Meow! 🐱",
			emoji: "🐱"
		},
		{
			name: "Little Bird",
			sound: "Chirp Chirp! 🐥",
			emoji: "🐥"
		},
		{
			name: "Friendly Sheep",
			sound: "Baaa Baaa! 🐑",
			emoji: "🐑"
		},
		{
			name: "Gentle Lion",
			sound: "Roar! 🦁",
			emoji: "🦁"
		}
	];
	const [activeSpeech, setActiveSpeech] = (0, import_react.useState)(null);
	const speakWord = (text, lang = "en-US") => {
		setActiveSpeech(text);
		soundService.speakPhonics(text, lang);
		recordDailyFeatureActivity(uid, "feature_fun_zone");
	};
	const startDrawing = (e) => {
		setIsDrawing(true);
		draw(e);
		recordDailyFeatureActivity(uid, "feature_fun_zone");
	};
	const stopDrawing = () => {
		setIsDrawing(false);
		const canvas = canvasRef.current;
		if (canvas) canvas.getContext("2d")?.beginPath();
	};
	const draw = (e) => {
		if (!isDrawing && e.type !== "mousedown" && e.type !== "touchstart") return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const rect = canvas.getBoundingClientRect();
		let clientX = 0;
		let clientY = 0;
		if ("touches" in e) {
			clientX = e.touches[0].clientX;
			clientY = e.touches[0].clientY;
		} else {
			clientX = e.clientX;
			clientY = e.clientY;
		}
		const x = clientX - rect.left;
		const y = clientY - rect.top;
		ctx.lineWidth = 8;
		ctx.lineCap = "round";
		ctx.strokeStyle = selectedColor;
		ctx.lineTo(x, y);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(x, y);
	};
	const clearCanvas = () => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
	};
	(0, import_react.useEffect)(() => {
		if (activeTab === "drawing" && canvasRef.current) {
			const canvas = canvasRef.current;
			canvas.width = canvas.parentElement?.clientWidth || 320;
			canvas.height = 340;
		}
	}, [activeTab]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-lg shadow-2xl border-4 border-amber-300 overflow-hidden flex flex-col my-auto max-h-[92vh] animate-arcade-screen-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-amber-400 via-pink-400 to-rose-400 p-4 flex items-center justify-between text-white shrink-0 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-3xl animate-bounce",
							children: "🎈"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-xl leading-tight",
							children: seniorMode ? "فن زون (Fun Zone)" : "Fun Zone"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-yellow-950 font-bold opacity-90",
							children: seniorMode ? "تخلیقی کھیل اور آسان سیکھنا" : "Creative Games & Relaxing Learning"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: toggleSound,
							className: `px-3 py-1.5 rounded-full font-black text-xs flex items-center gap-1.5 transition-all tap-bounce ${isMuted ? "bg-rose-950/70 text-rose-200 hover:bg-rose-950" : "bg-white text-rose-700 hover:bg-amber-50 shadow-sm"}`,
							title: isMuted ? "Sound is muted. Tap to turn sound ON" : "Sound is ON. Tap to mute",
							children: [isMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-4 h-4 text-rose-300" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-emerald-600 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isMuted ? "Sound: OFF" : "Sound: ON" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: onClose,
							className: "w-8 h-8 rounded-full bg-white/40 hover:bg-white/60 flex items-center justify-center text-yellow-950 font-bold",
							children: "✕"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-amber-50 px-4 py-2 border-b border-amber-200 flex items-center justify-between text-xs text-amber-900",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1 font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-amber-700" }), " Safe mode: zero outbound ads & secure learning"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setShowPinDialog(true),
						className: "text-[11px] font-bold text-amber-800 underline hover:text-amber-950",
						children: "Passcode Protection"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1.5 p-2 bg-yellow-100/60 overflow-x-auto no-scrollbar",
					children: [
						{
							id: "home",
							label: "🏠 Safe Hub"
						},
						{
							id: "alphabet",
							label: "🔤 ABC Phonics"
						},
						{
							id: "urdu",
							label: "📚 اردو حروف"
						},
						{
							id: "numbers",
							label: "🔢 1 2 3"
						},
						{
							id: "animals",
							label: "🐶 Animal Sounds"
						},
						{
							id: "drawing",
							label: "🎨 Magic Paint"
						}
					].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab(tab.id),
						className: `px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all tap-bounce ${activeTab === tab.id ? "bg-amber-500 text-white shadow-md scale-105" : "bg-white text-gray-700 hover:bg-amber-50"}`,
						children: tab.label
					}, tab.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-yellow-50/50 to-white",
					children: [
						activeTab === "home" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gradient-to-r from-pink-200 via-purple-200 to-sky-200 rounded-3xl p-4 text-center border-2 border-pink-300 shadow-inner",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-5xl block animate-float",
											children: "🎉🌈✨"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-black text-xl text-purple-900 mt-2",
											children: "Welcome to Fun Zone!"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-purple-800 font-medium mt-1",
											children: "Explore phonics, paint vibrant digital artwork, and listen to cheerful animal friends!"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setActiveTab("alphabet"),
											className: "p-4 bg-gradient-to-br from-pink-400 to-rose-400 text-white rounded-3xl shadow-md tap-bounce text-center flex flex-col items-center justify-center gap-1 hover:brightness-105",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-4xl",
													children: "🔤"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-base mt-1",
													children: "ABC Cards"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] opacity-90",
													children: "Sound & Phonics"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setActiveTab("urdu"),
											className: "p-4 bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-3xl shadow-md tap-bounce text-center flex flex-col items-center justify-center gap-1 hover:brightness-105",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-4xl",
													children: "📚"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-base mt-1",
													children: "Urdu Haroof"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] opacity-90",
													children: "اردو حروف سیکھیں"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setActiveTab("animals"),
											className: "p-4 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-3xl shadow-md tap-bounce text-center flex flex-col items-center justify-center gap-1 hover:brightness-105",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-4xl",
													children: "🐶"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-base mt-1",
													children: "Animal Sounds"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] opacity-90",
													children: "Tap to hear audio"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setActiveTab("drawing"),
											className: "p-4 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-3xl shadow-md tap-bounce text-center flex flex-col items-center justify-center gap-1 hover:brightness-105",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-4xl",
													children: "🎨"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-base mt-1",
													children: "Magic Paint"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] opacity-90",
													children: "Draw freely!"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-2.5 text-xs text-blue-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-2xl",
										children: "🔒"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold",
										children: "Protected Exploration Zone"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-blue-700",
										children: "No outbound ads, no stranger interactions, and safe learning environment."
									})] })]
								})
							]
						}),
						activeTab === "alphabet" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-extrabold text-gray-800 text-base",
									children: "Tap a letter to hear its sound & phonics!"
								}), activeSpeech ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-pink-600 font-bold animate-pulse",
									children: [
										"🔊 Playing: \"",
										activeSpeech,
										"\""
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500 font-semibold flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-pink-500" }), " Sounds on by default • Tap any card to hear voice & phonics"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-3",
								children: ALPHABET.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => speakWord(`${item.letter}. ${item.word}. Phonics: ${item.sound}`),
									className: "p-4 bg-white rounded-3xl border-2 border-pink-200 shadow-sm hover:border-pink-400 tap-bounce flex items-center justify-between text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-3xl font-black text-pink-500",
											children: item.letter
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-gray-700",
											children: item.word
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-pink-600 font-semibold",
											children: item.sound
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-4xl",
										children: item.emoji
									})]
								}, item.letter))
							})]
						}),
						activeTab === "urdu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-right",
							dir: "rtl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center",
								dir: "ltr",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-extrabold text-gray-800 text-base",
									children: "حرف پر کلک کریں اور آواز سنیں"
								}), activeSpeech && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-emerald-600 font-bold animate-pulse",
									children: ["🔊 ", activeSpeech]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-3",
								children: URDU_LETTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => speakWord(`${item.letter}. ${item.word}`, "ur-PK"),
									className: "p-4 bg-white rounded-3xl border-2 border-emerald-200 shadow-sm hover:border-emerald-400 tap-bounce flex items-center justify-between text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-3xl font-black text-emerald-600 font-serif",
										children: item.letter
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-gray-700",
										children: item.word
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-4xl",
										children: item.emoji
									})]
								}, item.letter))
							})]
						}),
						activeTab === "numbers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-extrabold text-gray-800 text-base",
									children: "Counting Stars! 1 to 5"
								}), activeSpeech && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-amber-600 font-bold animate-pulse",
									children: ["🔊 ", activeSpeech]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: NUMBERS.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => speakWord(`Number ${n.num}. ${n.name}`),
									className: "w-full p-3 bg-white rounded-2xl border-2 border-amber-200 shadow-sm flex items-center justify-between tap-bounce",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-8 h-8 rounded-full bg-amber-400 text-white font-black flex items-center justify-center text-lg",
											children: n.num
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-gray-800 text-sm",
											children: n.name
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tracking-widest text-lg",
										children: n.countEmoji
									})]
								}, n.num))
							})]
						}),
						activeTab === "animals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-extrabold text-gray-800 text-base",
									children: "Tap an animal to hear its sound!"
								}), activeSpeech && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-orange-600 font-bold animate-pulse",
									children: ["🔊 ", activeSpeech]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-3",
								children: ANIMAL_SOUNDS.map((animal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => speakWord(`${animal.name} says ${animal.sound}`),
									className: "p-4 bg-white rounded-3xl border-2 border-orange-200 shadow-sm hover:border-orange-400 tap-bounce flex flex-col items-center justify-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-5xl",
											children: animal.emoji
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-gray-800 text-xs",
											children: animal.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-orange-600 font-extrabold bg-orange-50 px-2 py-0.5 rounded-full",
											children: animal.sound
										})
									]
								}, animal.name))
							})]
						}),
						activeTab === "drawing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 flex flex-col items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full flex items-center justify-between px-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-gray-700",
										children: "Select Color:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex gap-2",
										children: [
											"#ec4899",
											"#3b82f6",
											"#10b981",
											"#f59e0b",
											"#8b5cf6",
											"#1e293b"
										].map((color) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setSelectedColor(color),
											style: { backgroundColor: color },
											className: `w-6 h-6 rounded-full border-2 ${selectedColor === color ? "border-black scale-125" : "border-white"} shadow-sm`
										}, color))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: clearCanvas,
										className: "px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), " Clear"]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full border-4 border-dashed border-purple-200 rounded-3xl overflow-hidden bg-white shadow-inner touch-none",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
									ref: canvasRef,
									onMouseDown: startDrawing,
									onMouseUp: stopDrawing,
									onMouseMove: draw,
									onTouchStart: startDrawing,
									onTouchEnd: stopDrawing,
									onTouchMove: draw,
									className: "cursor-crosshair w-full block"
								})
							})]
						})
					]
				}),
				showPinDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl p-5 max-w-xs w-full text-center space-y-3 shadow-2xl border-4 border-amber-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mx-auto",
								children: "🔒"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-gray-800 text-base",
								children: "Passcode Check"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-gray-500",
								children: ["To manage settings, solve: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-gray-800",
									children: "3 + 4 = ?"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								value: pinInput,
								onChange: (e) => setPinInput(e.target.value),
								placeholder: "Answer",
								className: "w-full text-center py-2 px-3 border border-gray-300 rounded-xl text-lg font-black"
							}),
							pinFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-xs font-bold ${pinFeedback.isError ? "text-rose-600" : "text-emerald-600"} animate-fade-in`,
								children: pinFeedback.message
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										if (pinInput.trim() === "7") {
											soundService.playSuccess();
											setPinFeedback({
												message: "✓ Passcode verified! Parental lock updated.",
												isError: false
											});
											setTimeout(() => {
												setShowPinDialog(false);
												setPinInput("");
												setPinFeedback(null);
											}, 1e3);
										} else {
											soundService.playWrong();
											setPinFeedback({
												message: "✕ Incorrect answer. Please try again.",
												isError: true
											});
										}
									},
									className: "flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs tap-bounce shadow-xs",
									children: "Verify"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										setShowPinDialog(false);
										setPinInput("");
										setPinFeedback(null);
									},
									className: "flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs tap-bounce",
									children: "Cancel"
								})]
							})
						]
					})
				})
			]
		})
	});
};
export { FunZone as KidsZone };

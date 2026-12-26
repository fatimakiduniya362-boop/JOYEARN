import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { G as ShieldCheck, Jt as HardDrive, T as Trash2, a as WifiOff, at as Play } from "./vendor-ui-JvhZ-o4O.js";
// src/components/VideoThumbnail.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function extractYouTubeId(url) {
	if (!url) return "";
	const trimmed = url.trim();
	const match = trimmed.match(/(?:embed\/|v=|vi\/|youtu\.be\/|\/v\/|watch\?v=|[?&]v=)([a-zA-Z0-9_-]{11})/);
	if (match && match[1]) return match[1];
	if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
	return "";
}
var VideoThumbnail = ({ videoUrl, title, duration, className = "", showPlayIcon = false }) => {
	const [hasError, setHasError] = (0, import_react.useState)(false);
	const [isLoaded, setIsLoaded] = (0, import_react.useState)(false);
	const videoId = extractYouTubeId(videoUrl);
	const thumbnailUrl = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "";
	if (!thumbnailUrl || hasError) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative aspect-video w-full rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-700/80 p-2.5 flex flex-col justify-between overflow-hidden shadow-inner select-none ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1 text-indigo-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-indigo-500" }), "Educational Video"]
				}), duration && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "px-1.5 py-0.5 bg-black/60 rounded text-[9px] text-slate-200 font-mono",
					children: duration
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-extrabold text-xs text-white line-clamp-2 leading-snug drop-shadow-sm",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[9px] text-slate-400 font-medium truncate",
				children: "JoyEarn Learning Channel"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative aspect-video w-full rounded-xl bg-slate-900 overflow-hidden shadow-sm group select-none ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: thumbnailUrl,
				alt: title,
				loading: "lazy",
				onLoad: () => setIsLoaded(true),
				onError: () => setHasError(true),
				className: `w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${isLoaded ? "opacity-100" : "opacity-0"}`
			}),
			!isLoaded && !hasError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 bg-slate-800 animate-pulse flex items-center justify-center p-2 text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] text-slate-400 font-medium line-clamp-2",
					children: title
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" }),
			showPlayIcon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 flex items-center justify-center pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-9 h-9 rounded-full bg-black/60 backdrop-blur-xs border border-white/40 flex items-center justify-center text-white text-xs shadow-lg group-hover:scale-110 transition-transform",
					children: "▶"
				})
			}),
			duration && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/80 backdrop-blur-xs rounded text-[9px] text-white font-mono font-bold",
				children: duration
			})
		]
	});
};
// src/components/OfflineModal.tsx
var OfflineModal = ({ videos, onToggleOffline, onClose, seniorMode }) => {
	const offlineVideos = videos.filter((v) => v.isOffline);
	const [wifiOnly, setWifiOnly] = (0, import_react.useState)(true);
	const [dataSaver, setDataSaver] = (0, import_react.useState)(true);
	const [playingVideo, setPlayingVideo] = (0, import_react.useState)(null);
	const totalStorageMb = offlineVideos.length * 8.5;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border-4 border-cyan-300",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-cyan-600 to-blue-600 p-4 text-white flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-xl",
							children: "📥"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: `font-bold flex items-center gap-1.5 ${seniorMode ? "text-2xl" : "text-lg"}`,
							children: "Offline Video Vault"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-cyan-100",
							children: "Play anytime without internet or high mobile data costs"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold",
						children: "✕"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-cyan-50 p-3.5 border-b border-cyan-100 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs text-cyan-900 font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, { className: "w-4 h-4 text-cyan-700" }),
								" Storage Used: ~",
								totalStorageMb.toFixed(1),
								" MB"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-500 font-normal",
							children: "Max Safe Cache: 500 MB"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full h-2 bg-cyan-200/60 rounded-full overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-cyan-600 rounded-full",
							style: { width: `${Math.min(100, totalStorageMb / 500 * 100)}%` }
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex justify-between text-xs text-gray-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: wifiOnly,
							onChange: (e) => setWifiOnly(e.target.checked),
							className: "rounded text-cyan-600 focus:ring-cyan-500"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-[11px]",
							children: "Wi-Fi Only Downloads"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: dataSaver,
							onChange: (e) => setDataSaver(e.target.checked),
							className: "rounded text-cyan-600 focus:ring-cyan-500"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-[11px]",
							children: "Low-Data Mode (360p)"
						})]
					})]
				}),
				playingVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-900 text-white p-4 flex flex-col items-center relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setPlayingVideo(null),
							className: "absolute top-2 right-2 text-xs bg-white/20 px-2 py-0.5 rounded-full",
							children: "Close Player ✕"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-36 rounded-xl overflow-hidden shadow-md my-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoThumbnail, {
								videoUrl: playingVideo.videoUrl,
								title: playingVideo.title
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "font-bold text-xs text-center",
							children: playingVideo.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-[11px] text-cyan-300 mt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-3 h-3" }), " Playing Offline from Local Device Storage"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs font-bold text-gray-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Downloaded Videos (",
								offlineVideos.length,
								")"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-emerald-700",
								children: "Playable with No Internet"
							})]
						}),
						offlineVideos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center py-8 text-xs text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200",
							children: ["No offline videos downloaded yet.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-[11px] text-gray-500",
								children: "Go to the Watch hub and tap the download icon on your favorite videos."
							})]
						}) : offlineVideos.map((video) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white border border-gray-200 rounded-2xl p-3 shadow-sm flex items-center justify-between gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-20 shrink-0 rounded-xl overflow-hidden shadow-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoThumbnail, {
										videoUrl: video.videoUrl,
										title: video.title,
										duration: video.duration
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-bold text-xs text-gray-900 truncate",
											children: video.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-gray-500",
											children: [
												video.fileSize,
												" • ",
												video.duration,
												" • ",
												video.category
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-block mt-1 text-[9px] bg-cyan-100 text-cyan-800 px-1.5 py-0.2 rounded font-medium",
											children: "Verified Safe Copy"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setPlayingVideo(video),
										className: "p-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl tap-bounce",
										title: "Play Offline",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => onToggleOffline(video.id),
										className: "p-2 bg-gray-100 hover:bg-rose-100 text-gray-500 hover:text-rose-600 rounded-xl tap-bounce",
										title: "Delete Download",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								})
							]
						}, video.id)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[11px] text-amber-900 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-amber-700" }), " Fair Offline Play Policy"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "leading-relaxed",
								children: "Downloaded videos are available anytime for family education. In full offline mode, online sponsored activities and ads are paused to prevent fraudulent point farming."
							})]
						})
					]
				}),
				playingVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-60 bg-black/90 flex items-center justify-center p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-900 text-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border-2 border-cyan-400 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 bg-slate-800 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-14 h-9 rounded-lg overflow-hidden shrink-0 shadow-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoThumbnail, {
										videoUrl: playingVideo.videoUrl,
										title: playingVideo.title
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-bold text-xs truncate",
										children: playingVideo.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-cyan-300",
										children: ["Offline Vault Playback • ", playingVideo.duration]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setPlayingVideo(null),
								className: "w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-xs font-bold",
								children: "✕"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-3 pb-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-2xl overflow-hidden bg-black aspect-video relative",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
										src: playingVideo.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
										controls: true,
										autoPlay: true,
										playsInline: true,
										className: "w-full h-full object-cover"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/80 p-2.5 rounded-xl text-[11px] text-gray-300 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-white",
										children: "Summary"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] leading-relaxed text-gray-400",
										children: playingVideo.summary
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setPlayingVideo(null),
									className: "w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl text-xs tap-bounce",
									children: "Close Player"
								})
							]
						})]
					})
				})
			]
		})
	});
};
export { OfflineModal };

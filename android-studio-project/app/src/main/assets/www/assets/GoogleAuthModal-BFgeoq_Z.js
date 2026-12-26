import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { In as CircleAlert, Nn as CircleCheck, kt as LogOut, tt as RefreshCw } from "./vendor-ui-JvhZ-o4O.js";
import { f as getShortAuthErrorRef, g as logout, h as isLegacyLocalProfileUid, l as formatAuthErrorMessage, p as googleSignIn, t as auth } from "./googleAuth-D8hgxRPd.js";
import { n as safeLog } from "./safeLogger-CPiukVnO.js";
// src/components/GoogleAuthModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var GoogleAuthModal = ({ currentUser, onUserChange, onAwardWelcomeBonus, onClose, onAuthSuccess, seniorMode, currentPoints }) => {
	const authLockRef = (0, import_react.useRef)(false);
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [successNotice, setSuccessNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const onRedirectAuthError = (ev) => {
			const detail = ev?.detail;
			if (detail?.message) {
				setErrorMessage(detail.message);
				setIsLoading(false);
				authLockRef.current = false;
			}
		};
		window.addEventListener("joyearn_auth_redirect_error", onRedirectAuthError);
		return () => window.removeEventListener("joyearn_auth_redirect_error", onRedirectAuthError);
	}, []);
	const hasVerifiedFirebaseSession = Boolean(currentUser?.uid && !isLegacyLocalProfileUid(currentUser.uid) && auth.currentUser && auth.currentUser.uid === currentUser.uid);
	const finalizeSignedInUser = (firebaseUser) => {
		const appUser = {
			uid: firebaseUser.uid,
			displayName: firebaseUser.displayName,
			email: firebaseUser.email,
			photoURL: firebaseUser.photoURL,
			confirmationEmailSent: false
		};
		onUserChange(appUser);
		localStorage.setItem(`joyearn_auth_bonus_${firebaseUser.uid}`, "true");
		setSuccessNotice(seniorMode ? "خوش آمدید! آپ کا گوگل اکاؤنٹ کامیابی سے منسلک ہو گیا ہے۔" : "Signed in with Google.");
		onAuthSuccess?.(appUser);
	};
	const handleSignIn = async () => {
		if (authLockRef.current || isLoading) return;
		authLockRef.current = true;
		setIsLoading(true);
		setErrorMessage(null);
		setSuccessNotice(null);
		try {
			const result = await googleSignIn();
			if (result?.user) finalizeSignedInUser(result.user);
		} catch (err) {
			const shortCode = getShortAuthErrorRef(err);
			if (shortCode !== "popup-closed-by-user") safeLog("Auth", "error", "Google sign-in failed", { code: shortCode });
			setErrorMessage(formatAuthErrorMessage(err, seniorMode, "google"));
		} finally {
			authLockRef.current = false;
			setIsLoading(false);
		}
	};
	const handleLogout = async () => {
		try {
			await logout();
			onUserChange(null);
			setSuccessNotice(seniorMode ? "آپ کامیابی سے لاگ آؤٹ ہو چکے ہیں" : "Signed out successfully");
		} catch (err) {
			setErrorMessage(formatAuthErrorMessage(err, seniorMode, "google"));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative bg-[#090812] text-white rounded-[28px] w-full max-w-[390px] px-6 py-8 text-center shadow-[0_28px_80px_-16px_rgba(0,0,0,0.85),0_0_50px_-18px_rgba(236,72,153,0.28)] border border-white/12 space-y-6 my-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close",
					className: "absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 font-bold z-20 cursor-pointer transition-colors",
					children: "✕"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center text-center pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative mb-4 flex h-[72px] w-[72px] items-center justify-center rounded-[22px] bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-[1px] shadow-[0_14px_34px_-6px_rgba(236,72,153,0.55)]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-full w-full items-center justify-center rounded-[21px] bg-[#130f22]/90",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								className: "h-9 w-9",
								viewBox: "0 0 48 48",
								fill: "none",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
										id: "joyearn-modal-logo-grad",
										x1: "6",
										y1: "6",
										x2: "42",
										y2: "42",
										gradientUnits: "userSpaceOnUse",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "0%",
												stopColor: "#F472B6"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "52%",
												stopColor: "#EC4899"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
												offset: "100%",
												stopColor: "#A855F7"
											})
										]
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M24 6C26.2 13.6 31.4 18.8 39 21C31.4 23.2 26.2 28.4 24 36C21.8 28.4 16.6 23.2 9 21C16.6 18.8 21.8 13.6 24 6Z",
										fill: "url(#joyearn-modal-logo-grad)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M24 13.5C25.2 17.5 27.9 20.2 31.9 21.4C27.9 22.6 25.2 25.3 24 29.3C22.8 25.3 20.1 22.6 16.1 21.4C20.1 20.2 22.8 17.5 24 13.5Z",
										fill: "#FFF7FB"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "37",
										cy: "11",
										r: "2.6",
										fill: "#F9A8D4"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "11.5",
										cy: "34.5",
										r: "2",
										fill: "#C4B5FD"
									})
								]
							})
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-[26px] font-extrabold tracking-tight leading-none text-white",
						children: ["JOY ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent",
							children: "EARN"
						})]
					})]
				}),
				errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "p-3.5 bg-rose-950/55 border border-rose-500/35 rounded-2xl text-xs text-rose-100 flex items-start gap-2.5 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "leading-relaxed",
						children: errorMessage
					})]
				}),
				successNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3.5 bg-emerald-950/55 border border-emerald-500/35 rounded-2xl text-xs text-emerald-100 flex items-start gap-2.5 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successNotice })]
				}),
				hasVerifiedFirebaseSession && currentUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white/[0.06] border border-white/12 rounded-2xl p-4 text-left flex items-center gap-3",
						children: [currentUser.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: currentUser.photoURL,
							alt: currentUser.displayName || "Profile",
							className: "w-12 h-12 rounded-full border-2 border-pink-400 shadow-sm object-cover shrink-0",
							onError: (e) => {
								e.currentTarget.style.display = "none";
							}
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0",
							children: currentUser.displayName ? currentUser.displayName[0] : "U"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-extrabold text-sm text-white truncate",
									children: currentUser.displayName || "JoyEarn Member"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-300 truncate",
									children: currentUser.email
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1 text-[11px] font-bold text-pink-300",
									children: [currentPoints.toLocaleString(), " JoyPoints"]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleLogout,
						className: "w-full py-3 bg-white/10 hover:bg-white/15 text-white font-bold rounded-2xl text-xs border border-white/15 flex items-center justify-center gap-1.5 cursor-pointer transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "لاگ آؤٹ کریں" : "Sign Out" })]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleSignIn,
					disabled: isLoading,
					className: "w-full h-[54px] px-5 bg-white hover:bg-slate-100 active:scale-[0.985] text-slate-900 font-semibold rounded-2xl border border-white/80 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6)] flex items-center justify-center gap-3 text-[15px] cursor-pointer transition-all disabled:opacity-70 disabled:cursor-not-allowed",
					children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin text-purple-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with Google" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						className: "w-5 h-5 shrink-0",
						viewBox: "0 0 24 24",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#4285F4",
								d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#34A853",
								d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#FBBC05",
								d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#EA4335",
								d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "گوگل کے ساتھ جاری رکھیں" : "Continue with Google" })] })
				})
			]
		})
	});
};
export { GoogleAuthModal };

import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { In as CircleAlert, Nn as CircleCheck, fr as ArrowLeft } from "./vendor-ui-JvhZ-o4O.js";
import { F as signInWithPopup, I as signInWithRedirect, T as GoogleAuthProvider, k as getRedirectResult } from "./vendor-firebase-aozOg_fo.js";
import { f as getShortAuthErrorRef, l as formatAuthErrorMessage, s as ensurePersistenceConfigured, t as auth } from "./googleAuth-D8hgxRPd.js";
// src/components/AndroidOAuthBridgePage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var androidOAuthProvider = new GoogleAuthProvider();
androidOAuthProvider.addScope("email");
androidOAuthProvider.addScope("profile");
androidOAuthProvider.setCustomParameters({ prompt: "select_account" });
function buildJoyEarnAuthDeepLink(params) {
	return `joyearn://auth#${new URLSearchParams(params).toString()}`;
}
function buildJoyEarnIntentFallbackUrl(params) {
	return `intent://auth#${new URLSearchParams(params).toString()}#Intent;scheme=joyearn;package=com.joyearn.rewards.learning;S.browser_fallback_url=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "https://joyearn.fatimakiduniya362.workers.dev/?joyearn_oauth=android")};end`;
}
var AndroidOAuthBridgePage = () => {
	const [status, setStatus] = (0, import_react.useState)("ready");
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [errorRef, setErrorRef] = (0, import_react.useState)(null);
	const [returnDeepLink, setReturnDeepLink] = (0, import_react.useState)(null);
	const [returnIntentLink, setReturnIntentLink] = (0, import_react.useState)(null);
	const busyRef = (0, import_react.useRef)(false);
	const forwardCredentialToApp = (result) => {
		const credential = GoogleAuthProvider.credentialFromResult(result);
		const idToken = credential?.idToken || "";
		const accessToken = credential?.accessToken || "";
		if (!idToken && !accessToken) {
			setStatus("error");
			setErrorMsg("Google did not return a valid sign-in token. Please try again.");
			setErrorRef("invalid-credential");
			return;
		}
		const payload = {};
		if (idToken) payload.idToken = idToken;
		if (accessToken) payload.accessToken = accessToken;
		const deepLink = buildJoyEarnAuthDeepLink(payload);
		const intentLink = buildJoyEarnIntentFallbackUrl(payload);
		setReturnDeepLink(deepLink);
		setReturnIntentLink(intentLink);
		setStatus("redirecting");
		try {
			window.location.href = deepLink;
		} catch {
			try {
				window.location.href = intentLink;
			} catch {}
		}
	};
	(0, import_react.useEffect)(() => {
		let active = true;
		(async () => {
			try {
				await ensurePersistenceConfigured();
				const res = await getRedirectResult(auth);
				if (!active) return;
				if (res && res.user) forwardCredentialToApp(res);
			} catch (err) {
				if (!active) return;
				const code = String(err?.code || "");
				if (code && code !== "auth/no-auth-event") {
					setStatus("error");
					setErrorMsg(formatAuthErrorMessage(err));
					setErrorRef(getShortAuthErrorRef(err));
				}
			}
		})();
		return () => {
			active = false;
		};
	}, []);
	const handleStartGoogleAuth = async () => {
		if (busyRef.current) return;
		busyRef.current = true;
		setStatus("signing_in");
		setErrorMsg(null);
		setErrorRef(null);
		try {
			await ensurePersistenceConfigured();
			const result = await signInWithPopup(auth, androidOAuthProvider);
			forwardCredentialToApp(result);
		} catch (err) {
			const code = String(err?.code || "").toLowerCase();
			const lowerMsg = String(err?.message || "").toLowerCase();
			if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request" || code === "auth/operation-not-supported-in-this-environment" || code === "auth/internal-error" || lowerMsg.includes("popup-blocked") || lowerMsg.includes("blocked")) try {
				await signInWithRedirect(auth, androidOAuthProvider);
				return;
			} catch (redirectErr) {
				setStatus("error");
				setErrorMsg(formatAuthErrorMessage(redirectErr));
				setErrorRef(getShortAuthErrorRef(redirectErr));
				return;
			}
			setStatus("error");
			setErrorMsg(formatAuthErrorMessage(err));
			setErrorRef(getShortAuthErrorRef(err));
		} finally {
			busyRef.current = false;
		}
	};
	const cancelReturnHref = errorMsg && errorRef ? buildJoyEarnAuthDeepLink({
		error: errorMsg,
		errorCode: errorRef
	}) : buildJoyEarnAuthDeepLink({ cancelled: "1" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[100dvh] flex items-center justify-center bg-[#090812] text-white p-5 relative overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"aria-hidden": "true",
			className: "pointer-events-none fixed inset-0 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "animate-login-glow absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.32)_0%,transparent_72%)] blur-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "animate-login-glow-reverse absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.34)_0%,transparent_74%)] blur-2xl" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 w-full max-w-[390px] rounded-[28px] border border-white/12 bg-white/[0.04] backdrop-blur-xl px-6 py-8 shadow-[0_28px_80px_-16px_rgba(0,0,0,0.85)] text-center space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-[1px] shadow-[0_12px_30px_-6px_rgba(236,72,153,0.5)]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-full w-full items-center justify-center rounded-[19px] bg-[#130f22]/90",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
									className: "h-8 w-8",
									viewBox: "0 0 48 48",
									fill: "none",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
											id: "joyearn-bridge-logo",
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
											fill: "url(#joyearn-bridge-logo)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											d: "M24 13.5C25.2 17.5 27.9 20.2 31.9 21.4C27.9 22.6 25.2 25.3 24 29.3C22.8 25.3 20.1 22.6 16.1 21.4C20.1 20.2 22.8 17.5 24 13.5Z",
											fill: "#FFF7FB"
										})
									]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-2xl font-extrabold text-white tracking-tight",
							children: "JoyEarn Google Sign-In"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] text-slate-300/85 leading-relaxed",
							children: "Verify your Google account and return directly to JoyEarn."
						})
					]
				}),
				errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "p-3.5 bg-rose-950/55 border border-rose-500/35 rounded-2xl text-left flex items-start gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium text-rose-100 leading-relaxed",
						children: errorMsg
					})]
				}),
				status === "redirecting" && returnDeepLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 bg-emerald-950/55 border border-emerald-500/35 rounded-2xl flex items-center gap-2.5 text-left text-xs font-semibold text-emerald-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google account verified. Tap below if JoyEarn does not reopen automatically." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: returnDeepLink,
							className: "w-full h-[52px] bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-semibold rounded-2xl flex items-center justify-center text-sm shadow-lg",
							children: "Return to JoyEarn App"
						}),
						returnIntentLink && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: returnIntentLink,
							className: "w-full h-11 bg-white/10 hover:bg-white/15 text-slate-100 font-semibold rounded-xl flex items-center justify-center text-xs border border-white/10",
							children: "Open JoyEarn Directly"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleStartGoogleAuth,
					disabled: status === "signing_in",
					className: "w-full h-[54px] px-5 bg-white hover:bg-slate-100 text-slate-900 font-semibold rounded-2xl border border-white/80 shadow-lg flex items-center justify-center gap-3 cursor-pointer disabled:opacity-70",
					children: status === "signing_in" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "h-4 w-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin shrink-0"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[15px] font-semibold text-slate-900",
						children: "Continue with Google"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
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
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[15px] font-semibold text-slate-900",
						children: "Continue with Google"
					})] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: cancelReturnHref,
					className: "inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg ? "Return to JoyEarn" : "Cancel & Return to JoyEarn" })]
				})
			]
		})]
	});
};
export { AndroidOAuthBridgePage };

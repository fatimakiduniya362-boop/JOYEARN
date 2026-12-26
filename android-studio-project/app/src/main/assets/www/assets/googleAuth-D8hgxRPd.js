const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/platformApiService-BGTnIm-3.js","assets/rolldown-runtime-DQp2zzRu.js"])))=>i.map(i=>d[i]);
import { A as onAuthStateChanged, B as getApps, D as deleteUser, E as browserLocalPersistence, F as signInWithPopup, I as signInWithRedirect, L as signOut, N as setPersistence, O as getAuth, P as signInWithCredential, T as GoogleAuthProvider, V as initializeApp, j as reauthenticateWithPopup, k as getRedirectResult, z as getApp } from "./vendor-firebase-aozOg_fo.js";
import { r as sanitizeLogMeta, t as redactSensitiveText } from "./safeLogger-CPiukVnO.js";
// src/services/crashlytics.ts
/**
* JoyEarn Firebase Crashlytics Service
* Real-time Crash Monitoring & Diagnostic Logging
* 
* Works across both:
* 1. Web / PWA runtime (persists crash traces, breadcrumbs & device state)
* 2. Native Android TWA / WebView / Capacitor runtime (bridges to FirebaseCrashlytics.recordException)
*/
var FirebaseCrashlyticsService = class {
	constructor() {
		this.breadcrumbs = [];
		this.customKeys = {
			appVersion: "1.2.1",
			targetSdk: 35,
			platform: "Android-TWA/Web"
		};
		this.isInitialized = false;
		this.init();
	}
	init() {
		if (typeof window === "undefined" || this.isInitialized) return;
		this.isInitialized = true;
		window.addEventListener("error", (event) => {
			this.recordError(event.error || new Error(event.message), {
				type: "fatal",
				source: `${event.filename}:${event.lineno}:${event.colno}`
			});
		});
		window.addEventListener("unhandledrejection", (event) => {
			const reason = event.reason;
			const error = reason instanceof Error ? reason : new Error(String(reason));
			this.recordError(error, { type: "unhandled-promise" });
		});
		this.log("Firebase Crashlytics initialized");
	}
	/**
	* Set user identifier for crash attribution
	*/
	setUserId(uid) {
		this.userId = uid;
		if (window.FirebaseCrashlytics?.setUserId) window.FirebaseCrashlytics.setUserId(uid);
	}
	/**
	* Set custom key-value pairs to provide context in crash reports
	*/
	setCustomKey(key, value) {
		const cleanVal = typeof value === "string" ? redactSensitiveText(value) : value;
		this.customKeys[key] = cleanVal;
		if (window.FirebaseCrashlytics?.setCustomKey) window.FirebaseCrashlytics.setCustomKey(key, cleanVal);
	}
	/**
	* Add breadcrumb trail for reproducing sequence of user actions
	*/
	log(message) {
		const time = (/* @__PURE__ */ new Date()).toLocaleTimeString();
		const safeMessage = redactSensitiveText(message);
		const entry = `[${time}] ${safeMessage}`;
		this.breadcrumbs.push(entry);
		if (this.breadcrumbs.length > 50) this.breadcrumbs.shift();
		if (window.FirebaseCrashlytics?.log) window.FirebaseCrashlytics.log(safeMessage);
	}
	/**
	* Record a fatal or non-fatal exception
	*/
	recordError(error, context) {
		const errObj = typeof error === "string" ? new Error(error) : error;
		const sanitizedMeta = sanitizeLogMeta(context?.metadata) || {};
		const report = {
			id: `crash-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
			timestamp: (/* @__PURE__ */ new Date()).toISOString(),
			type: context?.type || "non-fatal",
			message: redactSensitiveText(errObj.message || "Unknown Error"),
			stack: errObj.stack ? redactSensitiveText(errObj.stack) : void 0,
			componentStack: context?.componentStack ? redactSensitiveText(context.componentStack) : void 0,
			breadcrumbs: [...this.breadcrumbs],
			customKeys: {
				...this.customKeys,
				...sanitizedMeta,
				source: redactSensitiveText(context?.source || "app-runtime")
			},
			userId: this.userId,
			deviceInfo: {
				userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "Unknown",
				screenResolution: typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight}` : "N/A",
				language: typeof navigator !== "undefined" ? navigator.language : "en",
				online: typeof navigator !== "undefined" ? navigator.onLine : true,
				memoryMB: performance?.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : void 0
			}
		};
		console.warn("[Firebase Crashlytics Recorded]", {
			id: report.id,
			type: report.type,
			message: report.message,
			customKeys: report.customKeys
		});
		this.persistReport(report);
		if (window.FirebaseCrashlytics?.recordException) window.FirebaseCrashlytics.recordException(errObj);
	}
	persistReport(report) {
		try {
			if (typeof window === "undefined") return;
			const key = "joyearn_crash_logs";
			const existingStr = localStorage.getItem(key);
			const existing = existingStr ? JSON.parse(existingStr) : [];
			existing.unshift(report);
			if (existing.length > 20) existing.length = 20;
			localStorage.setItem(key, JSON.stringify(existing));
		} catch {}
	}
	getCrashLogs() {
		try {
			if (typeof window === "undefined") return [];
			const data = localStorage.getItem("joyearn_crash_logs");
			return data ? JSON.parse(data) : [];
		} catch {
			return [];
		}
	}
	clearCrashLogs() {
		try {
			if (typeof window === "undefined") return;
			localStorage.removeItem("joyearn_crash_logs");
		} catch {}
	}
};
var crashlytics = new FirebaseCrashlyticsService();
var firebase_applet_config_default = {
	projectId: "gen-lang-client-0919717194",
	appId: "1:487984960453:web:f79768b2f4c4bd1c6d71ac",
	apiKey: "AIzaSyCTFPcBaXr9Cnhcq82MGB6XHtlN9HHYev4",
	authDomain: "gen-lang-client-0919717194.firebaseapp.com",
	storageBucket: "gen-lang-client-0919717194.firebasestorage.app",
	messagingSenderId: "487984960453",
	measurementId: "",
	oAuthClientId: "487984960453-b8o1tapq6kl8qbemc3rdllb9o5r4746u.apps.googleusercontent.com",
	recaptchaSiteKey: ""
};
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		seen[href] = void 0;
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				if ((isCss ? preloadedHrefs.styles : preloadedHrefs.all).has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// src/services/googleAuth.ts
var firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebase_applet_config_default);
var auth = getAuth(firebaseApp);
var cachedPersistencePromise = null;
var authReadyPromise = null;
function ensurePersistenceConfigured() {
	if (!cachedPersistencePromise) cachedPersistencePromise = setPersistence(auth, browserLocalPersistence).catch((err) => {
		console.warn("Firebase browserLocalPersistence notice:", err);
	});
	return cachedPersistencePromise;
}
ensurePersistenceConfigured();
var provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });
var cachedAccessToken = null;
var googleSignInInFlight = null;
var nativeAuthAttemptSeq = 0;
var nativeAuthMode = null;
var nativeResumeCheckTimer = null;
var nativeGoogleAuthPending = null;
/**
* Captures a Google OAuthCredential strictly in memory when Firebase raises
* `auth/account-exists-with-different-credential`. Never persists to localStorage
* and never links without verified ownership of the target account.
*/
var capturePendingLinkCredential = (err, fallbackCredential) => {
	const errObj = err && typeof err === "object" ? err : {};
	if (String(errObj.code || "").toLowerCase() !== "auth/account-exists-with-different-credential") return null;
	const email = typeof errObj.customData?.email === "string" ? errObj.customData.email.trim() : "";
	const cred = GoogleAuthProvider.credentialFromError(err) || fallbackCredential || null;
	if (!email || !email.includes("@") || !cred) return null;
	return { email };
};
function extractAuthErrorCode(err) {
	const errObj = err && typeof err === "object" ? err : {};
	const explicitCode = String(errObj.code || "").trim().toLowerCase();
	if (explicitCode) return explicitCode;
	const match = (typeof err === "string" ? err : String(errObj.message || "")).match(/(auth\/[a-z0-9-]+)/i);
	return match ? match[1].toLowerCase() : "auth/unknown";
}
function getShortAuthErrorRef(err) {
	return extractAuthErrorCode(err).replace(/^auth\//i, "");
}
function recordAuthDiagnostic(stage, err) {
	const code = extractAuthErrorCode(err);
	const rawMsg = typeof err === "string" ? err : String((err && typeof err === "object" ? err : {}).message || "");
	const origin = typeof window !== "undefined" && window.location ? `${window.location.origin}` : "non-browser";
	const record = {
		code,
		stage,
		message: rawMsg.slice(0, 240),
		origin,
		timestamp: (/* @__PURE__ */ new Date()).toISOString()
	};
	crashlytics.recordError(err instanceof Error ? err : new Error(rawMsg || code), {
		type: "non-fatal",
		source: stage,
		metadata: {
			errorCode: code,
			origin,
			projectId: firebase_applet_config_default.projectId,
			authDomain: firebase_applet_config_default.authDomain
		}
	});
	return record;
}
/**
* Formats any Firebase Auth or network error into a clear, friendly message
* with zero raw Firebase codes (`auth/...`) or developer stack details.
*/
var formatAuthErrorMessage = (err, seniorMode = false, _method) => {
	const errObj = err && typeof err === "object" ? err : {};
	const code = extractAuthErrorCode(err);
	const rawMessage = typeof err === "string" ? err : String(errObj.message || "");
	const lowerMsg = rawMessage.toLowerCase();
	if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found" || lowerMsg.includes("invalid-credential") || lowerMsg.includes("wrong-password") || lowerMsg.includes("user-not-found")) return seniorMode ? "گوگل تصدیق مکمل نہیں ہو سکی۔ براہ کرم گوگل کے ساتھ دوبارہ کوشش کریں۔" : "Google sign-in could not be verified. Please tap Continue with Google to try again.";
	if (code === "auth/email-already-in-use" || lowerMsg.includes("email-already-in-use")) return seniorMode ? "یہ گوگل اکاؤنٹ پہلے سے رجسٹرڈ ہے۔ گوگل کے ساتھ جاری رکھیں دبائیں۔" : "This Google account is already registered. Tap Continue with Google to access it.";
	if (code === "auth/too-many-requests" || lowerMsg.includes("too-many-requests")) return seniorMode ? "بہت زیادہ کوششیں ہوئیں۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔" : "Too many sign-in attempts. Please wait a few moments before trying again.";
	if (code === "auth/network-request-failed" || lowerMsg.includes("network-request-failed") || lowerMsg.includes("failed to fetch") || lowerMsg.includes("networkerror")) return seniorMode ? "انٹرنیٹ کنکشن درکار ہے۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔" : "Network error while contacting Google sign-in servers. Check your internet connection and try again.";
	if (code === "auth/no-google-account" || lowerMsg.includes("no-google-account")) return seniorMode ? "اس ڈیوائس پر کوئی گوگل اکاؤنٹ دستیاب نہیں۔ ڈیوائس کی ترتیبات میں گوگل اکاؤنٹ شامل کر کے دوبارہ کوشش کریں۔" : "No Google account is available on this device. Add a Google account in device Settings and tap Continue with Google again.";
	if (code === "auth/credential-manager-unavailable" || lowerMsg.includes("credential-manager-unavailable")) return seniorMode ? "اس ڈیوائس پر گوگل سائن ان دستیاب نہیں۔ براہ کرم Google Play Services اپ ڈیٹ کر کے دوبارہ کوشش کریں۔" : "Google Sign-In is unavailable on this device. Please update Google Play Services and try again.";
	if (code === "auth/operation-not-supported-in-this-environment" || lowerMsg.includes("operation-not-supported-in-this-environment") || lowerMsg.includes("disallowed_useragent")) return seniorMode ? "اس ایپ ویو میں گوگل سائن ان دستیاب نہیں۔ براہ کرم JoyEarn اینڈرائیڈ ایپ میں کھولیں۔" : "Google sign-in is restricted in this embedded browser view. Please open the JoyEarn Android app to continue with Google.";
	if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request" || lowerMsg.includes("popup-blocked") || lowerMsg.includes("cancelled-popup-request")) return seniorMode ? "گوگل سائن ان ونڈو بلاک ہو گئی ہے۔ براہ کرم پاپ اپ کی اجازت دے کر دوبارہ کوشش کریں۔" : "Sign-in window was blocked by the browser. Please allow popups and tap Continue with Google again.";
	if (code === "auth/popup-closed-by-user" || lowerMsg.includes("popup-closed-by-user")) return seniorMode ? "لاگ ان ونڈو بند کر دی گئی۔ دوبارہ کوشش کرنے کے لیے گوگل کے ساتھ جاری رکھیں دبائیں۔" : "Google sign-in was cancelled before finishing. Tap Continue with Google to try again.";
	if (code === "auth/account-exists-with-different-credential" || lowerMsg.includes("account-exists-with-different-credential")) return seniorMode ? "یہ گوگل اکاؤنٹ کسی دوسرے سائن ان طریقے سے جڑا ہوا ہے۔ براہ کرم اسی اصل گوگل اکاؤنٹ سے کوشش کریں۔" : "This account is linked to another sign-in method. Please contact support to preserve your account.";
	if (code === "auth/unauthorized-domain" || lowerMsg.includes("unauthorized-domain")) {
		const host = typeof window !== "undefined" && window.location?.hostname ? window.location.hostname : "this domain";
		return seniorMode ? "یہ ڈومین گوگل لاگ ان کے لیے مجاز نہیں۔" : `Google sign-in is not authorized for ${host}. Authorize this domain in Firebase Console and try again.`;
	}
	if (code === "auth/user-disabled" || lowerMsg.includes("user-disabled")) return seniorMode ? "یہ اکاؤنٹ فی الحال غیر فعال ہے۔ مدد کے لیے سپورٹ سے رابطہ کریں۔" : "This account has been disabled. Please contact support for assistance.";
	if (code === "auth/operation-not-allowed" || lowerMsg.includes("operation-not-allowed") || lowerMsg.includes("password_login_disabled")) return seniorMode ? "گوگل سائن ان فی الحال پروجیکٹ کی ترتیبات میں بند ہے۔" : "Google sign-in provider is not enabled in Firebase Authentication settings. Please enable the Google provider.";
	if (code === "auth/invalid-oauth-client-id" || code === "auth/invalid-app-credential" || lowerMsg.includes("redirect_uri_mismatch") || lowerMsg.includes("invalid_client")) return "Google OAuth configuration mismatch detected. Please verify the authorized redirect URI and OAuth Client ID.";
	if (lowerMsg.includes("access_blocked") || lowerMsg.includes("org_internal")) return "Google sign-in is blocked by the Google OAuth consent screen configuration.";
	if (code === "auth/missing-initial-state" || code === "auth/web-storage-unsupported") return "Browser storage blocked the Google sign-in session. Enable cookies and tap Continue with Google again.";
	if (code === "auth/internal-error" || lowerMsg.includes("internal-error")) return "Google sign-in could not connect cleanly. Please tap Continue with Google again.";
	if (code === "auth/user-token-expired" || code === "auth/invalid-user-token") return "Your previous sign-in session expired. Tap Continue with Google to restore your JoyEarn account.";
	if (code === "auth/requires-recent-login" || lowerMsg.includes("requires-recent-login")) return "For your security, please continue with Google again before completing this action.";
	if (rawMessage && !/firebase:|auth\/|storage\/|firestore\/|error\s*\(/i.test(rawMessage)) return rawMessage;
	return seniorMode ? "گوگل لاگ ان مکمل نہیں ہو سکا۔ کنکشن چیک کر کے دوبارہ کوشش کریں۔" : "Unable to complete Google sign-in right now. Check your connection and tap Continue with Google again.";
};
var LAST_PROFILE_KEY = "joyearn_last_profile";
var isLegacyLocalProfileUid = (uid) => !uid || uid === "guest" || uid === "local" || uid.startsWith("joy_");
var getNativeGoogleAuthBridgeMode = () => {
	if (typeof window === "undefined") return "none";
	const bridge = window.AndroidGoogleAuth;
	if (!bridge) return "none";
	if (typeof bridge.isSupported === "function") try {
		if (!bridge.isSupported()) return "none";
	} catch {
		return "none";
	}
	if (typeof bridge.getBridgeMode === "function") try {
		const mode = String(bridge.getBridgeMode() || "").trim();
		if (mode === "credential_manager" && typeof bridge.startNativeGoogleSignIn === "function") return "credential_manager";
		if (mode === "custom_tabs" && typeof bridge.startGoogleSignIn === "function") return "custom_tabs";
	} catch {}
	if (typeof bridge.startNativeGoogleSignIn === "function") return "credential_manager";
	if (typeof bridge.startGoogleSignIn === "function") return "custom_tabs";
	return "none";
};
var hasNativeGoogleAuthBridge = () => {
	if (typeof window === "undefined") return false;
	const bridge = window.AndroidGoogleAuth;
	if (!bridge) return false;
	if (!(typeof bridge.startNativeGoogleSignIn === "function" || typeof bridge.startGoogleSignIn === "function")) return false;
	if (typeof bridge.isSupported === "function") try {
		return Boolean(bridge.isSupported());
	} catch {
		return false;
	}
	return true;
};
var isEmbeddedAndroidWebView = () => {
	if (typeof window === "undefined") return false;
	const w = window;
	if (w.AndroidAdMob || w.AndroidCameraBridge || w.JoyEarnNativeCamera) return true;
	const host = (window.location?.hostname || "").toLowerCase();
	const protocol = (window.location?.protocol || "").toLowerCase();
	if (host === "appassets.androidplatform.net" || protocol === "capacitor:" || protocol === "file:") return true;
	const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
	return /;\s*wv\)/i.test(ua);
};
/**
* Awaits Firebase Auth persistence restoration (`auth.authStateReady()` with
* `onAuthStateChanged` + timeout safety) so protected operations never inspect
* `auth.currentUser` before initialization completes.
*/
var waitForAuthReady = async (timeoutMs = 5e3) => {
	await ensurePersistenceConfigured();
	if (auth.currentUser) return auth.currentUser;
	if (!authReadyPromise) authReadyPromise = (async () => {
		try {
			if (typeof auth.authStateReady === "function") await auth.authStateReady();
			else await new Promise((resolve) => {
				const unsub = onAuthStateChanged(auth, () => {
					unsub();
					resolve();
				}, () => {
					unsub();
					resolve();
				});
			});
		} catch {}
		return auth.currentUser;
	})();
	const resolvedUser = await Promise.race([authReadyPromise, new Promise((resolve) => setTimeout(() => resolve(auth.currentUser), Math.max(500, timeoutMs)))]);
	if (resolvedUser);
	return resolvedUser;
};
/**
* Retrieves a valid Firebase ID token, waiting for auth initialization first
* and optionally forcing a refresh when recovering from expired tokens / 401.
*/
var getFreshFirebaseIdToken = async (forceRefresh = false) => {
	const user = await waitForAuthReady();
	if (!user) return null;
	try {
		return await user.getIdToken(forceRefresh) || null;
	} catch (err) {
		if (!forceRefresh) try {
			return await user.getIdToken(true) || null;
		} catch {
			return null;
		}
		console.warn("Firebase getIdToken error:", err);
		return null;
	}
};
var guestSessionInFlight = null;
var serverGuestCache = null;
/**
* Automatically establishes or restores a persistent, server-verified guest identity
* using Cloudflare Workers HMAC-SHA256 signed sessions — ZERO login wall, ZERO
* Firebase Anonymous Auth dependency, and ZERO Firebase Console setup required.
*
* Resolution order:
* 1. Existing persisted Cloudflare HMAC guest session (`joyearn_cf_guest_token`).
* 2. New/renewed server-verified session from `POST /api/v1/auth/guest` (routed to
*    Cloudflare Workers on production/Android WebView or same-origin in dev).
* 3. If offline or unreachable, returns `ok: false` honestly without spoofing UIDs.
*/
var ensureGuestOrAuthenticatedSession = async () => {
	if (guestSessionInFlight) return guestSessionInFlight;
	guestSessionInFlight = (async () => {
		try {
			let syncFirebaseUser = auth.currentUser;
			if (!syncFirebaseUser) syncFirebaseUser = await waitForAuthReady(1500).catch(() => null);
			if (syncFirebaseUser && !syncFirebaseUser.isAnonymous) {
				const token = await getFreshFirebaseIdToken(false);
				if (token) return {
					ok: true,
					mode: "firebase_account",
					uid: syncFirebaseUser.uid,
					user: syncFirebaseUser,
					token,
					isAnonymous: false
				};
			}
			const { buildPlatformApiUrl, getPlatformApiSessionToken, getPlatformApiSessionUid, setPlatformApiSessionToken } = await __vitePreload(async () => {
				const { buildPlatformApiUrl, getPlatformApiSessionToken, getPlatformApiSessionUid, setPlatformApiSessionToken } = await import("./platformApiService-BGTnIm-3.js").then((n) => n.o);
				return {
					buildPlatformApiUrl,
					getPlatformApiSessionToken,
					getPlatformApiSessionUid,
					setPlatformApiSessionToken
				};
			}, __vite__mapDeps([0,1]));
			const storedToken = getPlatformApiSessionToken();
			const storedUid = getPlatformApiSessionUid();
			if (storedToken && storedUid) {
				serverGuestCache = {
					uid: storedUid,
					token: storedToken,
					displayName: serverGuestCache?.displayName || getLastSavedProfile()?.displayName || "Guest",
					photoURL: serverGuestCache?.photoURL || getLastSavedProfile()?.photoURL || ""
				};
				return {
					ok: true,
					mode: "server_guest",
					uid: storedUid,
					token: storedToken,
					isAnonymous: true
				};
			}
			if (serverGuestCache?.token && serverGuestCache?.uid) {
				setPlatformApiSessionToken(serverGuestCache.token, serverGuestCache.uid);
				return {
					ok: true,
					mode: "server_guest",
					uid: serverGuestCache.uid,
					token: serverGuestCache.token,
					isAnonymous: true
				};
			}
			let serverGuestError = null;
			if (typeof fetch === "function" && typeof window !== "undefined" && window.location) {
				const guestUrl = buildPlatformApiUrl("/api/v1/auth/guest");
				try {
					const resp = await fetch(guestUrl, {
						method: "POST",
						credentials: "include",
						headers: {
							"Content-Type": "application/json",
							"X-Requested-With": "JoyEarn"
						}
					});
					if (resp.ok) {
						const data = await resp.json();
						if (data?.token && data?.uid) {
							serverGuestCache = {
								uid: data.uid,
								token: data.token,
								displayName: data.displayName || "Guest",
								photoURL: data.photoURL || ""
							};
							setPlatformApiSessionToken(data.token, data.uid);
							crashlytics.setUserId(data.uid);
							crashlytics.log("Cloudflare HMAC guest session established");
							return {
								ok: true,
								mode: "server_guest",
								uid: data.uid,
								token: data.token,
								isAnonymous: true
							};
						}
					} else try {
						const errBody = await resp.json();
						if (errBody?.code === "d1_not_bound" || resp.status === 503) serverGuestError = "Posting is temporarily unavailable. Please try again shortly.";
						else if (errBody?.error && !/d1_not_bound|JOYEARN_DB|cloudflare|HTTP\s*\d+/i.test(errBody.error)) serverGuestError = errBody.error;
						else serverGuestError = "Unable to connect right now. Please try again shortly.";
					} catch {
						serverGuestError = "Unable to connect right now. Please try again shortly.";
					}
				} catch {}
			}
			const existing = await waitForAuthReady(800).catch(() => null);
			if (existing) {
				const token = await getFreshFirebaseIdToken(false);
				if (token) return {
					ok: true,
					mode: existing.isAnonymous ? "firebase_anonymous" : "firebase_account",
					uid: existing.uid,
					user: existing,
					token,
					isAnonymous: Boolean(existing.isAnonymous)
				};
			}
			return {
				ok: false,
				mode: "unavailable",
				reason: "network_error",
				error: serverGuestError || "Unable to connect right now. Please check your internet connection and try again."
			};
		} finally {
			guestSessionInFlight = null;
		}
	})();
	return guestSessionInFlight;
};
/**
* Legacy helper retained for backward compatibility with callers that check for an
* authenticated session. Now delegates cleanly to the Cloudflare-native guest session
* without requiring Firebase Anonymous Auth or login walls.
*/
var ensureAuthenticatedFirebaseUser = async (expectedUid, actionLabel) => {
	let activeFirebaseUser = auth.currentUser;
	if (!activeFirebaseUser) activeFirebaseUser = await waitForAuthReady(1500).catch(() => null);
	if (activeFirebaseUser && !activeFirebaseUser.isAnonymous) {
		if (expectedUid && expectedUid !== activeFirebaseUser.uid && !isLegacyLocalProfileUid(expectedUid) && !expectedUid.startsWith("guest_")) return {
			ok: false,
			reason: "uid_mismatch",
			error: "Your session changed. Please retry this action."
		};
		const token = await getFreshFirebaseIdToken(false);
		if (token) return {
			ok: true,
			user: activeFirebaseUser,
			uid: activeFirebaseUser.uid,
			token
		};
	}
	const guestAttempt = await ensureGuestOrAuthenticatedSession();
	if (guestAttempt.ok && guestAttempt.uid && guestAttempt.token) {
		if (expectedUid && expectedUid !== guestAttempt.uid && !isLegacyLocalProfileUid(expectedUid)) return {
			ok: false,
			reason: "uid_mismatch",
			error: "Your session changed. Please retry this action."
		};
		return {
			ok: true,
			user: guestAttempt.user || {
				uid: guestAttempt.uid,
				displayName: serverGuestCache?.displayName || getLastSavedProfile()?.displayName || "Guest",
				photoURL: serverGuestCache?.photoURL || getLastSavedProfile()?.photoURL || null,
				email: null,
				emailVerified: false,
				isAnonymous: true,
				getIdToken: async () => guestAttempt.token
			},
			uid: guestAttempt.uid,
			token: guestAttempt.token
		};
	}
	return {
		ok: false,
		reason: isLegacyLocalProfileUid(expectedUid) ? "legacy_local_only" : "not_signed_in",
		error: actionLabel ? `Please try again to ${actionLabel}. Check your connection or sign in with Google.` : "Please check your connection and try again."
	};
};
/**
* Saves a local snapshot of the authenticated profile to open Home immediately
* on startup and when offline.
*/
var saveLastProfile = (user) => {
	try {
		const profile = {
			uid: user.uid,
			displayName: user.displayName || "Learner",
			email: user.email || null,
			photoURL: user.photoURL || null,
			confirmationEmailSent: user.confirmationEmailSent || false
		};
		localStorage.setItem(LAST_PROFILE_KEY, JSON.stringify(profile));
		localStorage.setItem("joyearn_app_user", JSON.stringify(profile));
		localStorage.setItem("joyearn_stable_device_uid", user.uid);
		if (user.displayName) localStorage.setItem("joyearn_userName", user.displayName.split(" ")[0]);
		if (user.email) localStorage.setItem("joyearn_user_email", user.email);
	} catch (err) {
		console.warn("Could not save local profile snapshot:", err);
	}
};
/**
* Retrieves the cached profile snapshot for instant startup and offline use
*/
var getLastSavedProfile = () => {
	try {
		const raw = localStorage.getItem(LAST_PROFILE_KEY) || localStorage.getItem("joyearn_app_user");
		if (raw) return JSON.parse(raw);
	} catch {}
	return null;
};
/**
* Clears active session snapshot ONLY upon explicit user Logout or account deletion.
*/
var clearLastProfile = () => {
	try {
		localStorage.removeItem(LAST_PROFILE_KEY);
		localStorage.removeItem("joyearn_app_user");
		localStorage.removeItem("joyearn_stable_device_uid");
		localStorage.removeItem("joyearn_userName");
		localStorage.removeItem("joyearn_user_email");
	} catch {}
};
/**
* Clears expired auth session markers while preserving saved email/display name hints
* and all per-UID points/USD/wallet records so returning users can sign back in effortlessly.
*/
var clearSessionKeepEmailHint = () => {
	try {
		localStorage.removeItem(LAST_PROFILE_KEY);
		localStorage.removeItem("joyearn_app_user");
		localStorage.removeItem("joyearn_stable_device_uid");
		localStorage.removeItem("joyearn_points_owner_uid");
	} catch {}
};
function clearPendingNativeAuthTimeout() {
	if (nativeGoogleAuthPending) clearTimeout(nativeGoogleAuthPending.timeoutId);
	if (nativeResumeCheckTimer) {
		clearTimeout(nativeResumeCheckTimer);
		nativeResumeCheckTimer = null;
	}
}
var nativeCredentialExchangeInFlight = null;
async function completeNativeGoogleAuthPayload(payload) {
	if (nativeCredentialExchangeInFlight && (payload?.idToken || payload?.accessToken)) return nativeCredentialExchangeInFlight;
	const pending = nativeGoogleAuthPending;
	if (payload?.cancelled) {
		if (nativeCredentialExchangeInFlight) return nativeCredentialExchangeInFlight;
		clearPendingNativeAuthTimeout();
		nativeGoogleAuthPending = null;
		const cancelErr = /* @__PURE__ */ new Error("Google sign-in was cancelled before finishing.");
		cancelErr.code = "auth/popup-closed-by-user";
		recordAuthDiagnostic("native_oauth_cancelled", cancelErr);
		if (pending) pending.reject(cancelErr);
		return null;
	}
	if (payload?.error || payload?.errorCode) {
		clearPendingNativeAuthTimeout();
		nativeGoogleAuthPending = null;
		const rawCode = String(payload.errorCode || "").trim();
		const errObj = new Error(String(payload.error || "Google sign-in failed."));
		errObj.code = rawCode ? rawCode.startsWith("auth/") ? rawCode : `auth/${rawCode}` : "auth/internal-error";
		recordAuthDiagnostic("native_oauth_callback", errObj);
		const formatted = formatAuthErrorMessage(errObj);
		if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") window.dispatchEvent(new CustomEvent("joyearn_auth_redirect_error", { detail: {
			message: formatted,
			code: getShortAuthErrorRef(errObj)
		} }));
		if (pending) {
			pending.reject(errObj);
			return null;
		}
		throw errObj;
	}
	const idToken = typeof payload?.idToken === "string" && payload.idToken.trim() ? payload.idToken.trim() : null;
	const accessToken = typeof payload?.accessToken === "string" && payload.accessToken.trim() ? payload.accessToken.trim() : null;
	if (!idToken && !accessToken) {
		clearPendingNativeAuthTimeout();
		nativeGoogleAuthPending = null;
		const missingErr = /* @__PURE__ */ new Error("Google sign-in did not return valid credentials.");
		missingErr.code = "auth/invalid-credential";
		recordAuthDiagnostic("native_oauth_missing_token", missingErr);
		if (pending) {
			pending.reject(missingErr);
			return null;
		}
		throw missingErr;
	}
	nativeCredentialExchangeInFlight = (async () => {
		try {
			await ensurePersistenceConfigured();
			const credential = GoogleAuthProvider.credential(idToken, accessToken);
			const userCredential = await signInWithCredential(auth, credential);
			cachedAccessToken = accessToken;
			saveLastProfile(userCredential.user);
			crashlytics.setUserId(userCredential.user.uid);
			crashlytics.log(`Native Google OAuth credential exchanged for ${userCredential.user.uid}`);
			const resolved = {
				user: userCredential.user,
				accessToken: cachedAccessToken
			};
			clearPendingNativeAuthTimeout();
			nativeGoogleAuthPending = null;
			if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") window.dispatchEvent(new CustomEvent("joyearn_native_auth_completed", { detail: resolved }));
			if (pending) pending.resolve(resolved);
			return resolved;
		} catch (err) {
			clearPendingNativeAuthTimeout();
			nativeGoogleAuthPending = null;
			capturePendingLinkCredential(err, GoogleAuthProvider.credential(idToken, accessToken));
			recordAuthDiagnostic("native_sign_in_with_credential", err);
			const formatted = formatAuthErrorMessage(err);
			if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") window.dispatchEvent(new CustomEvent("joyearn_auth_redirect_error", { detail: {
				message: formatted,
				code: getShortAuthErrorRef(err)
			} }));
			if (pending) {
				pending.reject(err);
				return null;
			}
			throw err;
		} finally {
			nativeCredentialExchangeInFlight = null;
		}
	})();
	return nativeCredentialExchangeInFlight;
}
var nativeBridgeInitialized = false;
var setupNativeGoogleAuthBridge = () => {
	if (typeof window === "undefined") return;
	const w = window;
	if (!nativeBridgeInitialized) {
		nativeBridgeInitialized = true;
		w.__joyearnOnNativeGoogleAuth = (payloadJsonOrObj) => {
			try {
				if (nativeResumeCheckTimer) {
					clearTimeout(nativeResumeCheckTimer);
					nativeResumeCheckTimer = null;
				}
				completeNativeGoogleAuthPayload(typeof payloadJsonOrObj === "string" ? JSON.parse(payloadJsonOrObj) : payloadJsonOrObj);
			} catch (err) {
				recordAuthDiagnostic("native_oauth_parse", err);
			}
		};
		w.__joyearnOnNativeAuthResumed = () => {
			if (nativeAuthMode === "credential_manager") return;
			const capturedAttemptSeq = nativeGoogleAuthPending?.attemptSeq ?? nativeAuthAttemptSeq;
			if (nativeResumeCheckTimer) {
				clearTimeout(nativeResumeCheckTimer);
				nativeResumeCheckTimer = null;
			}
			const delays = [
				350,
				850,
				1100
			];
			let step = 0;
			const checkPendingOrCancel = () => {
				nativeResumeCheckTimer = null;
				try {
					const pendingRaw = w.AndroidGoogleAuth?.consumePendingAuthResult?.();
					if (pendingRaw) {
						w.__joyearnOnNativeGoogleAuth(pendingRaw);
						return;
					}
				} catch {}
				if (!nativeGoogleAuthPending || nativeGoogleAuthPending.attemptSeq !== capturedAttemptSeq || nativeCredentialExchangeInFlight) return;
				if (step < delays.length - 1) {
					step += 1;
					nativeResumeCheckTimer = setTimeout(checkPendingOrCancel, delays[step]);
				} else completeNativeGoogleAuthPayload({ cancelled: true });
			};
			nativeResumeCheckTimer = setTimeout(checkPendingOrCancel, delays[0]);
		};
		if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => {
			if (document.visibilityState === "visible") try {
				const pendingRaw = w.AndroidGoogleAuth?.consumePendingAuthResult?.();
				if (pendingRaw) w.__joyearnOnNativeGoogleAuth(pendingRaw);
			} catch {}
		});
	}
	try {
		const initialPending = w.AndroidGoogleAuth?.consumePendingAuthResult?.();
		if (initialPending) w.__joyearnOnNativeGoogleAuth(initialPending);
	} catch {}
};
/**
* Checks for any pending redirect result when the app starts
*/
var checkRedirectResult = async () => {
	try {
		await ensurePersistenceConfigured();
		const result = await getRedirectResult(auth);
		if (result && result.user) {
			cachedAccessToken = GoogleAuthProvider.credentialFromResult(result)?.accessToken || null;
			saveLastProfile(result.user);
			crashlytics.log(`Redirect sign-in resolved for ${result.user.uid}`);
			return {
				user: result.user,
				accessToken: cachedAccessToken
			};
		}
	} catch (err) {
		const code = String(err?.code || "");
		if (code && code !== "auth/no-auth-event") {
			capturePendingLinkCredential(err);
			recordAuthDiagnostic("redirect_result", err);
			const formatted = formatAuthErrorMessage(err);
			if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") window.dispatchEvent(new CustomEvent("joyearn_auth_redirect_error", { detail: {
				message: formatted,
				code: getShortAuthErrorRef(err)
			} }));
		}
		console.warn("getRedirectResult notice:", code || "notice");
	}
	return null;
};
/**
* Initialize auth state listener after Firebase persistence restoration completes.
* Prevents premature unauthenticated flashes during browserLocalPersistence / IndexedDB hydration.
*/
var initAuth = (onAuthSuccess, onAuthFailure) => {
	let disposed = false;
	let unsubInner = null;
	(async () => {
		await waitForAuthReady(4500);
		if (disposed) return;
		unsubInner = onAuthStateChanged(auth, async (user) => {
			if (disposed) return;
			if (user) {
				crashlytics.setUserId(user.uid);
				crashlytics.setCustomKey("hasEmail", Boolean(user.email));
				crashlytics.log(`User authenticated: ${user.uid}`);
				saveLastProfile(user);
				if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
			} else {
				cachedAccessToken = null;
				crashlytics.log("Auth state: no active Firebase user session");
				if (onAuthFailure) onAuthFailure();
			}
		});
	})();
	return () => {
		disposed = true;
		if (unsubInner) unsubInner();
	};
};
/**
* Sign in with Google:
* - Android APK with Credential Manager bridge: in-app native Google Sign-In returning ID token to Firebase Auth
* - Android APK with legacy Custom Tabs bridge: launches Chrome Custom Tab on Workers origin & returns via joyearn://auth
* - Embedded WebView without native bridge: reports operation-not-supported-in-this-environment honestly
* - Web Browser: uses signInWithPopup with safe signInWithRedirect fallback ONLY when popup is blocked
*/
var googleSignIn = async () => {
	if (googleSignInInFlight) return googleSignInInFlight;
	googleSignInInFlight = (async () => {
		try {
			await ensurePersistenceConfigured();
			const bridgeMode = getNativeGoogleAuthBridgeMode();
			if (bridgeMode !== "none") {
				setupNativeGoogleAuthBridge();
				nativeAuthMode = bridgeMode;
				crashlytics.log(bridgeMode === "credential_manager" ? "Initiating native Android Credential Manager Google Sign-In bridge" : "Initiating native Android Chrome Custom Tabs Google Sign-In bridge");
				return await new Promise((resolve, reject) => {
					clearPendingNativeAuthTimeout();
					const attemptSeq = ++nativeAuthAttemptSeq;
					const timeoutId = setTimeout(() => {
						if (nativeGoogleAuthPending?.attemptSeq === attemptSeq) {
							nativeGoogleAuthPending = null;
							nativeAuthMode = null;
						}
						const timeoutErr = /* @__PURE__ */ new Error("Google sign-in timed out. Please try again.");
						timeoutErr.code = "auth/network-request-failed";
						recordAuthDiagnostic("native_oauth_timeout", timeoutErr);
						reject(timeoutErr);
					}, 18e4);
					nativeGoogleAuthPending = {
						attemptSeq,
						resolve,
						reject,
						timeoutId
					};
					try {
						const bridge = window.AndroidGoogleAuth;
						if ((bridgeMode === "credential_manager" && typeof bridge.startNativeGoogleSignIn === "function" ? bridge.startNativeGoogleSignIn() : bridge.startGoogleSignIn("https://joyearn.fatimakiduniya362.workers.dev/?joyearn_oauth=android")) === false) {
							clearTimeout(timeoutId);
							nativeGoogleAuthPending = null;
							nativeAuthMode = null;
							const err = /* @__PURE__ */ new Error("Could not start native Google Sign-In.");
							err.code = "auth/internal-error";
							recordAuthDiagnostic("native_oauth_launch_failed", err);
							reject(err);
						}
					} catch (launchErr) {
						clearTimeout(timeoutId);
						nativeGoogleAuthPending = null;
						nativeAuthMode = null;
						recordAuthDiagnostic("native_oauth_launch_exception", launchErr);
						reject(launchErr);
					}
				}).finally(() => {
					nativeAuthMode = null;
				});
			}
			if (isEmbeddedAndroidWebView()) {
				const webViewErr = /* @__PURE__ */ new Error("Google sign-in is restricted in this embedded Android WebView. Please open the JoyEarn Android app to continue with Google.");
				webViewErr.code = "auth/operation-not-supported-in-this-environment";
				webViewErr.isUnsupportedWebView = true;
				recordAuthDiagnostic("webview_guard", webViewErr);
				throw webViewErr;
			}
			crashlytics.log("Initiating Google Sign-In popup flow");
			try {
				const result = await signInWithPopup(auth, provider);
				cachedAccessToken = GoogleAuthProvider.credentialFromResult(result)?.accessToken || null;
				saveLastProfile(result.user);
				crashlytics.log(`Google Sign-In successful for ${result.user.uid}`);
				crashlytics.setUserId(result.user.uid);
				return {
					user: result.user,
					accessToken: cachedAccessToken
				};
			} catch (popupError) {
				const lowerMsg = String(popupError?.message || "").toLowerCase();
				const code = String(popupError?.code || "").toLowerCase();
				capturePendingLinkCredential(popupError);
				recordAuthDiagnostic("google_popup", popupError);
				if (isEmbeddedAndroidWebView() || code === "auth/operation-not-supported-in-this-environment" || lowerMsg.includes("disallowed_useragent") || lowerMsg.includes("operation-not-supported-in-this-environment")) {
					const webViewErr = /* @__PURE__ */ new Error("Google sign-in is restricted in this embedded Android WebView. Please open the JoyEarn Android app to continue with Google.");
					webViewErr.code = "auth/operation-not-supported-in-this-environment";
					webViewErr.isUnsupportedWebView = true;
					throw webViewErr;
				}
				if (code === "auth/popup-closed-by-user" || lowerMsg.includes("popup-closed-by-user")) throw popupError;
				if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request" || lowerMsg.includes("popup-blocked") || lowerMsg.includes("blocked")) {
					console.warn("Popup blocked, falling back to signInWithRedirect");
					crashlytics.log("Falling back to signInWithRedirect");
					await signInWithRedirect(auth, provider);
					return null;
				}
				throw popupError;
			}
		} catch (error) {
			const refCode = getShortAuthErrorRef(error);
			if (refCode === "popup-closed-by-user") crashlytics.log("Google sign-in cancelled by user");
			else {
				console.error("Google Sign In error:", refCode);
				recordAuthDiagnostic("googleSignInFlow", error);
			}
			throw error;
		} finally {
			googleSignInInFlight = null;
		}
	})();
	return googleSignInInFlight;
};
/**
* Log out user and purge in-memory token and cached profile snapshot.
* ONLY called upon explicit user Logout tap.
*/
var logout = async () => {
	clearLastProfile();
	nativeAuthMode = null;
	try {
		const w = typeof window !== "undefined" ? window : null;
		if (w?.AndroidGoogleAuth && typeof w.AndroidGoogleAuth.signOutNative === "function") w.AndroidGoogleAuth.signOutNative();
	} catch {}
	await signOut(auth).catch(() => {});
	serverGuestCache = null;
	cachedAccessToken = null;
	authReadyPromise = null;
};
/**
* Reauthenticates the active Google Firebase user safely.
*/
var reauthenticateCurrentUser = async () => {
	const user = auth.currentUser;
	if (!user) return false;
	if (hasNativeGoogleAuthBridge() || isEmbeddedAndroidWebView()) {
		const err = /* @__PURE__ */ new Error("Please tap Continue with Google again before completing this security action.");
		err.code = "auth/requires-recent-login";
		throw err;
	}
	await reauthenticateWithPopup(user, provider);
	return true;
};
/**
* Permanently deletes the current Firebase Authentication user.
*/
var deleteCurrentAuthUser = async () => {
	try {
		const user = auth.currentUser;
		if (user) {
			try {
				await deleteUser(user);
			} catch (innerErr) {
				if (innerErr?.code === "auth/requires-recent-login" || innerErr?.message?.includes("requires-recent-login")) {
					console.warn("Firebase security requires recent login before account deletion.");
					try {
						await reauthenticateCurrentUser();
						await deleteUser(user);
					} catch (reauthErr) {
						console.warn("Re-authentication prompt completed or cancelled:", getShortAuthErrorRef(reauthErr));
						throw reauthErr;
					}
				} else throw innerErr;
			}
			cachedAccessToken = null;
			clearLastProfile();
			crashlytics.log(`Successfully deleted Firebase Auth user ${user.uid}`);
			return true;
		}
		return false;
	} catch (error) {
		console.warn("Firebase user deletion notice:", getShortAuthErrorRef(error));
		crashlytics.recordError(error, {
			type: "non-fatal",
			source: "deleteCurrentAuthUser"
		});
		return false;
	}
};
export { crashlytics as S, saveLastProfile as _, ensureAuthenticatedFirebaseUser as a, __vitePreload as b, firebaseApp as c, getLastSavedProfile as d, getShortAuthErrorRef as f, logout as g, isLegacyLocalProfileUid as h, deleteCurrentAuthUser as i, formatAuthErrorMessage as l, initAuth as m, checkRedirectResult as n, ensureGuestOrAuthenticatedSession as o, googleSignIn as p, clearSessionKeepEmailHint as r, ensurePersistenceConfigured as s, auth as t, getFreshFirebaseIdToken as u, setupNativeGoogleAuthBridge as v, firebase_applet_config_default as x, waitForAuthReady as y };

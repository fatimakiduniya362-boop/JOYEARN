import { r as __exportAll } from "./rolldown-runtime-DQp2zzRu.js";
import { t as auth, u as getFreshFirebaseIdToken, y as waitForAuthReady } from "./googleAuth-IoElJLRy.js";
// src/services/platformApiService.ts
var platformApiService_exports = /* @__PURE__ */ __exportAll({
	buildPlatformApiUrl: () => buildPlatformApiUrl,
	getPlatformApiSessionToken: () => getPlatformApiSessionToken,
	getPlatformApiSessionUid: () => getPlatformApiSessionUid,
	setPlatformApiSessionToken: () => setPlatformApiSessionToken
});
var CF_GUEST_TOKEN_STORAGE_KEY = "joyearn_cf_guest_token";
var CF_GUEST_UID_STORAGE_KEY = "joyearn_cf_guest_uid";
var inMemoryApiSessionToken = null;
var inMemorySessionUid = null;
function readStoredGuestSession() {
	try {
		if (typeof localStorage === "undefined") return null;
		const token = localStorage.getItem(CF_GUEST_TOKEN_STORAGE_KEY)?.trim() || "";
		const uid = localStorage.getItem(CF_GUEST_UID_STORAGE_KEY)?.trim() || "";
		if (token && uid) return {
			token,
			uid
		};
	} catch {}
	return null;
}
function setPlatformApiSessionToken(token, uid) {
	const cleanToken = token && token.trim() ? token.trim() : null;
	const cleanUid = uid && uid.trim() ? uid.trim() : null;
	inMemoryApiSessionToken = cleanToken;
	inMemorySessionUid = cleanUid;
	try {
		if (typeof localStorage !== "undefined") {
			if (cleanToken && cleanUid) {
				localStorage.setItem(CF_GUEST_TOKEN_STORAGE_KEY, cleanToken);
				localStorage.setItem(CF_GUEST_UID_STORAGE_KEY, cleanUid);
			} else {
				localStorage.removeItem(CF_GUEST_TOKEN_STORAGE_KEY);
				localStorage.removeItem(CF_GUEST_UID_STORAGE_KEY);
			}
		}
	} catch {}
}
function getPlatformApiSessionToken() {
	if (inMemoryApiSessionToken) return inMemoryApiSessionToken;
	const stored = readStoredGuestSession();
	if (stored) {
		inMemoryApiSessionToken = stored.token;
		inMemorySessionUid = stored.uid;
		return stored.token;
	}
	return null;
}
function getPlatformApiSessionUid() {
	if (inMemoryApiSessionToken && inMemorySessionUid) return inMemorySessionUid;
	const stored = readStoredGuestSession();
	if (stored) {
		inMemoryApiSessionToken = stored.token;
		inMemorySessionUid = stored.uid;
		return stored.uid;
	}
	return null;
}
/**
* Firebase Firestore remains the default wallet & withdrawal data source until
* Cloudflare D1 migration and reconciliation are verified.
* Cloudflare wallet routing is strictly opt-in via VITE_USE_CLOUDFLARE_WALLET=true.
*/
function isCloudflareWalletEnabled() {
	try {
		const raw = {}.VITE_USE_CLOUDFLARE_WALLET;
		return String(raw ?? "").trim().toLowerCase() === "true";
	} catch {
		return false;
	}
}
function shouldUseCloudflareWalletForUid(uid) {
	if (!isCloudflareWalletEnabled()) return false;
	if (!getPlatformApiSessionToken()) return false;
	const cfUid = getPlatformApiSessionUid();
	return !uid || !cfUid || cfUid === uid;
}
function isStaticOrWorkerOrigin() {
	if (typeof window === "undefined" || !window.location) return false;
	const host = (window.location.hostname || "").toLowerCase();
	const protocol = (window.location.protocol || "").toLowerCase();
	return host.endsWith(".workers.dev") || host === "appassets.androidplatform.net" || protocol === "capacitor:" || protocol === "file:";
}
var PRODUCTION_WORKER_API_ORIGIN = "https://joyearn.fatimakiduniya362.workers.dev";
function buildPlatformApiUrl(path) {
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	if (typeof window !== "undefined" && window.location) {
		const host = (window.location.hostname || "").toLowerCase();
		const protocol = (window.location.protocol || "").toLowerCase();
		if (host === "appassets.androidplatform.net" || protocol === "capacitor:" || protocol === "file:") return `${PRODUCTION_WORKER_API_ORIGIN}${normalizedPath}`;
		if (/^https?:\/\//i.test(window.location.origin || "")) return `${window.location.origin}${normalizedPath}`;
	}
	return normalizedPath;
}
/**
* Resolves the active Authorization header for Cloudflare Workers & Express APIs.
* Prefers the server-issued HMAC-SHA256 guest/user session token (zero Firebase dependency).
* Falls back to a legacy Firebase ID token ONLY if no Cloudflare session token is present
* and an existing Firebase account is already active (e.g., legacy AdMob SSV lookup).
*/
async function getAuthBearerHeader(forceRefresh = false) {
	const cfToken = getPlatformApiSessionToken();
	if (cfToken && !forceRefresh) return { Authorization: `Bearer ${cfToken}` };
	try {
		if ((auth?.currentUser ?? null) || await waitForAuthReady(250).catch(() => null)) {
			const idToken = await getFreshFirebaseIdToken(forceRefresh);
			if (idToken) return { Authorization: `Bearer ${idToken}` };
		}
	} catch {}
	if (cfToken) return { Authorization: `Bearer ${cfToken}` };
	return {};
}
var DEFAULT_API_TIMEOUT_MS = 12e3;
var inFlightGetRequests = /* @__PURE__ */ new Map();
function inferMimeFromName(fileName) {
	const match = String(fileName || "").trim().toLowerCase().match(/\.([a-z0-9]+)$/);
	if (!match) return null;
	switch (match[1]) {
		case "jpg":
		case "jpeg": return "image/jpeg";
		case "png": return "image/png";
		case "webp": return "image/webp";
		case "gif": return "image/gif";
		case "heic": return "image/heic";
		case "heif": return "image/heif";
		case "mp4": return "video/mp4";
		case "mov": return "video/quicktime";
		case "webm": return "video/webm";
		case "3gp": return "video/3gpp";
		case "m4v": return "video/x-m4v";
		case "mp3": return "audio/mpeg";
		case "m4a": return "audio/mp4";
		case "wav": return "audio/wav";
		case "ogg": return "audio/ogg";
		case "aac": return "audio/aac";
		default: return null;
	}
}
async function fetchWithTimeout(url, init, timeoutMs) {
	const controller = new AbortController();
	const externalSignal = init.signal;
	const onExternalAbort = () => controller.abort();
	if (externalSignal) {
		if (externalSignal.aborted) controller.abort();
		else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
	}
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		return await fetch(url, {
			...init,
			signal: controller.signal
		});
	} finally {
		clearTimeout(timer);
		if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
	}
}
async function apiFetch(url, options = {}) {
	if (typeof fetch !== "function" || typeof window === "undefined" || !window.location?.origin || window.location.origin === "null") return {
		ok: false,
		status: 0,
		error: "Backend server unavailable in non-browser environment."
	};
	const resolvedUrl = url.startsWith("/") ? buildPlatformApiUrl(url) : url;
	const isIdempotentGet = String(options.method || "GET").toUpperCase() === "GET" && !options.signal;
	const dedupeKey = isIdempotentGet ? `${options.requireAuth ? "auth:" : "pub:"}${resolvedUrl}` : null;
	if (dedupeKey) {
		const existing = inFlightGetRequests.get(dedupeKey);
		if (existing) return existing;
	}
	const timeoutMs = Math.max(1500, Math.min(9e4, options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS));
	const execute = async () => {
		try {
			let authHeaders = await getAuthBearerHeader(false);
			if (options.requireAuth && !authHeaders.Authorization) return {
				ok: false,
				status: 401,
				authRequired: true,
				error: "Unable to establish guest session. Please check your connection and try again."
			};
			const buildHeaders = (bearer) => ({
				...options.body && !(options.body instanceof ArrayBuffer) && !ArrayBuffer.isView(options.body) && !(options.body instanceof Blob) ? { "Content-Type": "application/json" } : {},
				...bearer,
				...options.headers
			});
			let resp = null;
			let lastNetErr = null;
			const maxAttempts = isIdempotentGet ? 2 : 1;
			for (let attempt = 0; attempt < maxAttempts; attempt += 1) try {
				resp = await fetchWithTimeout(resolvedUrl, {
					...options,
					credentials: options.credentials ?? "include",
					headers: buildHeaders(authHeaders)
				}, timeoutMs);
				if (resp.status >= 502 && resp.status <= 504 && attempt + 1 < maxAttempts) {
					await new Promise((r) => setTimeout(r, 350));
					continue;
				}
				lastNetErr = null;
				break;
			} catch (netErr) {
				lastNetErr = netErr;
				if (netErr?.name === "AbortError" && options.signal?.aborted) throw netErr;
				if (attempt + 1 < maxAttempts) await new Promise((r) => setTimeout(r, 350));
			}
			if (!resp) throw lastNetErr || /* @__PURE__ */ new Error("Request timed out.");
			if (resp.status === 401 && options.requireAuth) {
				if (getPlatformApiSessionToken() && !auth?.currentUser && !resolvedUrl.endsWith("/api/v1/auth/guest")) try {
					const renewResp = await fetchWithTimeout(buildPlatformApiUrl("/api/v1/auth/guest"), {
						method: "POST",
						credentials: "include",
						headers: {
							"Content-Type": "application/json",
							"X-Requested-With": "JoyEarn"
						}
					}, 8e3);
					if (renewResp.ok) {
						const renewData = await renewResp.json().catch(() => null);
						if (renewData?.token && renewData?.uid) {
							setPlatformApiSessionToken(renewData.token, renewData.uid);
							authHeaders = { Authorization: `Bearer ${renewData.token}` };
							resp = await fetchWithTimeout(resolvedUrl, {
								...options,
								credentials: options.credentials ?? "include",
								headers: buildHeaders(authHeaders)
							}, timeoutMs);
						}
					}
				} catch {}
				else if (!getPlatformApiSessionToken() && auth?.currentUser) {
					const refreshedHeaders = await getAuthBearerHeader(true);
					if (refreshedHeaders.Authorization) {
						authHeaders = refreshedHeaders;
						resp = await fetchWithTimeout(resolvedUrl, {
							...options,
							credentials: options.credentials ?? "include",
							headers: buildHeaders(authHeaders)
						}, timeoutMs);
					}
				}
			}
			const parsed = (resp.headers.get("content-type") || "").includes("application/json") ? await resp.json().catch(() => null) : null;
			if (!resp.ok) return {
				ok: false,
				status: resp.status,
				authRequired: resp.status === 401,
				data: parsed ?? void 0,
				error: parsed?.error || `Request failed (${resp.status})`
			};
			return {
				ok: true,
				status: resp.status,
				data: parsed
			};
		} catch (err) {
			return {
				ok: false,
				status: 0,
				error: err?.name === "AbortError" ? "The connection took too long. Please check your network and try again." : err?.message || "Unable to reach server right now."
			};
		}
	};
	const promise = execute();
	if (dedupeKey) {
		inFlightGetRequests.set(dedupeKey, promise);
		promise.finally(() => {
			if (inFlightGetRequests.get(dedupeKey) === promise) inFlightGetRequests.delete(dedupeKey);
		});
	}
	return promise;
}
function uploadDirectToCloudinaryViaXhr(params) {
	return new Promise((resolve, reject) => {
		if (typeof XMLHttpRequest === "undefined") {
			reject(/* @__PURE__ */ new Error("Direct video upload is unavailable in this environment."));
			return;
		}
		const xhr = new XMLHttpRequest();
		params.onXhrCreated?.(xhr);
		xhr.open("POST", params.uploadUrl, true);
		xhr.timeout = 6e5;
		if (xhr.upload) xhr.upload.onprogress = (evt) => {
			if (evt.lengthComputable && evt.total > 0) {
				const pct = Math.min(95, Math.max(1, Math.round(evt.loaded / evt.total * 95)));
				params.onProgress?.(pct, evt.loaded, evt.total);
			}
		};
		xhr.onload = () => {
			let parsed = {};
			try {
				parsed = JSON.parse(xhr.responseText || "{}");
			} catch {
				parsed = {};
			}
			if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
				resolve(parsed);
				return;
			}
			const errMsg = parsed.error?.message || `Cloudinary video upload failed (HTTP ${xhr.status}).`;
			reject(new Error(errMsg));
		};
		xhr.onerror = () => {
			reject(/* @__PURE__ */ new Error("Network error while uploading video to Cloudinary. Check your connection and retry."));
		};
		xhr.ontimeout = () => {
			reject(/* @__PURE__ */ new Error("Video upload timed out. Please try again on a faster connection."));
		};
		xhr.onabort = () => {
			reject(/* @__PURE__ */ new Error("Upload cancelled by user."));
		};
		xhr.send(params.formData);
	});
}
var ChunkedUploadController = class {
	constructor() {
		this.paused = false;
		this.cancelled = false;
		this.uploadId = null;
		this.resumeWaiter = null;
		this.attachedTask = null;
		this.activeXhr = null;
		this.statusCallback = null;
	}
	attachFirebaseTask(task, onStatusChange) {
		this.attachedTask = task;
		if (onStatusChange) this.statusCallback = onStatusChange;
		if (this.cancelled) try {
			task.cancel();
		} catch {}
		else if (this.paused) try {
			task.pause();
		} catch {}
	}
	detachFirebaseTask() {
		this.attachedTask = null;
	}
	pause() {
		this.paused = true;
		if (this.attachedTask) try {
			this.attachedTask.pause();
		} catch {}
		this.statusCallback?.("paused");
	}
	resume() {
		this.paused = false;
		if (this.attachedTask) try {
			this.attachedTask.resume();
		} catch {}
		this.statusCallback?.("uploading");
		if (this.resumeWaiter) {
			const fn = this.resumeWaiter;
			this.resumeWaiter = null;
			fn();
		}
	}
	async cancel() {
		this.cancelled = true;
		this.paused = false;
		if (this.attachedTask) {
			try {
				this.attachedTask.cancel();
			} catch {}
			this.attachedTask = null;
		}
		if (this.activeXhr) {
			try {
				this.activeXhr.abort();
			} catch {}
			this.activeXhr = null;
		}
		this.statusCallback?.("cancelled");
		if (this.resumeWaiter) {
			const fn = this.resumeWaiter;
			this.resumeWaiter = null;
			fn();
		}
		if (this.uploadId) await apiFetch(`/api/v1/uploads/${encodeURIComponent(this.uploadId)}`, {
			method: "DELETE",
			requireAuth: true
		}).catch(() => {});
	}
	isPaused() {
		return this.paused;
	}
	isCancelled() {
		return this.cancelled;
	}
	async waitWhilePaused() {
		while (this.paused && !this.cancelled) await new Promise((resolve) => {
			this.resumeWaiter = resolve;
		});
	}
	async uploadBlob(blob, fileName, callbacks, mimeTypeOverride) {
		this.cancelled = false;
		this.statusCallback = callbacks?.onStatusChange || null;
		const rawMime = (mimeTypeOverride || blob.type || "").split(";")[0].trim().toLowerCase();
		const normalizedMime = rawMime && rawMime !== "application/octet-stream" ? rawMime : inferMimeFromName(fileName) || "video/mp4";
		if (!blob || blob.size <= 0) throw new Error("Selected file is empty.");
		if (normalizedMime.startsWith("video/")) {
			const signRes = await apiFetch("/api/v1/uploads/cloudinary/sign", {
				method: "POST",
				requireAuth: true,
				body: JSON.stringify({
					fileName,
					mimeType: normalizedMime,
					totalBytes: blob.size
				})
			});
			if (signRes.ok && signRes.data?.signature && signRes.data?.uploadUrl && signRes.data?.uploadId) {
				const signData = signRes.data;
				const maxBytes = signData.maxBytes || 104857600;
				if (blob.size > maxBytes) {
					callbacks?.onStatusChange?.("error");
					throw new Error(`Video size exceeds the ${Math.round(maxBytes / 1048576)} MB limit for Cloudinary uploads.`);
				}
				if (this.cancelled) {
					callbacks?.onStatusChange?.("cancelled");
					throw new Error("Upload cancelled by user.");
				}
				this.uploadId = signData.uploadId;
				callbacks?.onStatusChange?.("uploading");
				callbacks?.onProgress?.(1, 0, blob.size);
				const formData = new FormData();
				formData.append("file", blob, fileName);
				formData.append("api_key", signData.apiKey);
				formData.append("timestamp", String(signData.timestamp));
				formData.append("signature", signData.signature);
				formData.append("folder", signData.folder);
				formData.append("public_id", signData.publicId);
				let cloudRes;
				try {
					cloudRes = await uploadDirectToCloudinaryViaXhr({
						uploadUrl: signData.uploadUrl,
						formData,
						totalBytes: blob.size,
						onProgress: callbacks?.onProgress,
						onXhrCreated: (xhr) => {
							this.activeXhr = xhr;
						}
					});
				} catch (err) {
					this.activeXhr = null;
					if (this.cancelled) callbacks?.onStatusChange?.("cancelled");
					else callbacks?.onStatusChange?.("error");
					throw err;
				} finally {
					this.activeXhr = null;
				}
				if (this.cancelled) {
					callbacks?.onStatusChange?.("cancelled");
					throw new Error("Upload cancelled by user.");
				}
				callbacks?.onStatusChange?.("processing");
				callbacks?.onProgress?.(97, blob.size, blob.size);
				const completeRes = await apiFetch("/api/v1/uploads/cloudinary/complete", {
					method: "POST",
					requireAuth: true,
					timeoutMs: 45e3,
					body: JSON.stringify({
						uploadId: signData.uploadId,
						secureUrl: cloudRes.secure_url,
						publicId: cloudRes.public_id,
						bytes: cloudRes.bytes,
						format: cloudRes.format,
						duration: cloudRes.duration,
						width: cloudRes.width,
						height: cloudRes.height
					})
				});
				const finalUrl = completeRes.data?.videoUrl || completeRes.data?.mediaUrl || completeRes.data?.url || "";
				if (!completeRes.ok || !completeRes.data?.mediaId || !finalUrl) {
					callbacks?.onStatusChange?.("error");
					throw new Error(completeRes.error || "Could not finalize uploaded Cloudinary video.");
				}
				callbacks?.onProgress?.(100, blob.size, blob.size);
				callbacks?.onStatusChange?.("ready");
				return {
					mediaId: completeRes.data.mediaId,
					videoUrl: finalUrl,
					mediaUrl: finalUrl,
					mimeType: completeRes.data.mimeType || normalizedMime,
					size: completeRes.data.size || blob.size
				};
			}
			if (signRes.status !== 503 && signRes.status !== 404 && signRes.status !== 0) {
				callbacks?.onStatusChange?.("error");
				throw new Error(signRes.error || "Could not prepare video upload.");
			}
		}
		const initRes = await apiFetch("/api/v1/uploads/init", {
			method: "POST",
			requireAuth: true,
			body: JSON.stringify({
				fileName,
				mimeType: normalizedMime,
				totalBytes: blob.size
			})
		});
		if (!initRes.ok || !initRes.data?.uploadId) throw new Error(initRes.error || "Could not initialize video upload session.");
		this.uploadId = initRes.data.uploadId;
		const chunkSize = Math.max(262144, Math.min(2097152, initRes.data.chunkSize || 1048576));
		let offset = 0;
		callbacks?.onStatusChange?.("uploading");
		while (offset < blob.size) {
			if (this.cancelled) {
				callbacks?.onStatusChange?.("cancelled");
				throw new Error("Upload cancelled by user.");
			}
			if (this.paused) {
				callbacks?.onStatusChange?.("paused");
				await this.waitWhilePaused();
				if (this.cancelled) {
					callbacks?.onStatusChange?.("cancelled");
					throw new Error("Upload cancelled by user.");
				}
				callbacks?.onStatusChange?.("uploading");
			}
			const end = Math.min(blob.size, offset + chunkSize);
			const buffer = await blob.slice(offset, end).arrayBuffer();
			let chunkRes = null;
			for (let attempt = 0; attempt < 2; attempt += 1) {
				chunkRes = await apiFetch(`/api/v1/uploads/${encodeURIComponent(this.uploadId)}/chunk?offset=${offset}`, {
					method: "PUT",
					requireAuth: true,
					timeoutMs: 45e3,
					headers: {
						"Content-Type": "application/octet-stream",
						"X-Upload-Offset": String(offset)
					},
					body: buffer
				});
				if (chunkRes.ok || this.cancelled || chunkRes.status === 401 || chunkRes.status === 403 || chunkRes.status === 400) break;
				await new Promise((r) => setTimeout(r, 400));
			}
			if (!chunkRes || !chunkRes.ok) {
				callbacks?.onStatusChange?.("error");
				throw new Error(chunkRes?.error || "Chunk upload failed. Tap Resume to retry.");
			}
			offset = end;
			const pct = Math.min(96, Math.round(offset / blob.size * 95));
			callbacks?.onProgress?.(pct, offset, blob.size);
		}
		callbacks?.onStatusChange?.("processing");
		const completeRes = await apiFetch(`/api/v1/uploads/${encodeURIComponent(this.uploadId)}/complete`, {
			method: "POST",
			requireAuth: true,
			timeoutMs: 45e3
		});
		const finalUrl = completeRes.data?.mediaUrl || completeRes.data?.videoUrl || completeRes.data?.url || "";
		if (!completeRes.ok || !completeRes.data?.mediaId || !finalUrl) {
			callbacks?.onStatusChange?.("error");
			throw new Error(completeRes.error || "Could not finalize uploaded media in Cloudflare R2.");
		}
		const absoluteUrl = finalUrl.startsWith("/") ? buildPlatformApiUrl(finalUrl) : finalUrl;
		callbacks?.onProgress?.(100, blob.size, blob.size);
		callbacks?.onStatusChange?.("ready");
		return {
			mediaId: completeRes.data.mediaId,
			videoUrl: absoluteUrl,
			mediaUrl: absoluteUrl,
			mimeType: completeRes.data.mimeType || normalizedMime,
			size: completeRes.data.size || blob.size
		};
	}
};
/**
* Single-shot upload helper for images, profile photos, thumbnails, and short voice clips (<= 25 MB)
* directly to private Cloudflare R2 via `PUT /api/v1/media/upload`.
*/
async function uploadSingleMediaToCloudflare(blob, fileName, mimeTypeOverride, callbacks) {
	const rawMime = (mimeTypeOverride || blob.type || "").split(";")[0].trim().toLowerCase();
	const mime = rawMime && rawMime !== "application/octet-stream" ? rawMime : inferMimeFromName(fileName) || "image/jpeg";
	if (blob.size > 20971520) {
		const res = await new ChunkedUploadController().uploadBlob(blob, fileName, callbacks, mime);
		return {
			mediaId: res.mediaId,
			mediaUrl: res.mediaUrl,
			mimeType: res.mimeType,
			size: res.size
		};
	}
	callbacks?.onStatusChange?.("uploading");
	callbacks?.onProgress?.(15, 0, blob.size);
	const buffer = await blob.arrayBuffer();
	const res = await apiFetch(`/api/v1/media/upload?fileName=${encodeURIComponent(fileName)}&mimeType=${encodeURIComponent(mime)}`, {
		method: "PUT",
		requireAuth: true,
		timeoutMs: 6e4,
		headers: { "Content-Type": mime },
		body: buffer
	});
	const finalUrl = res.data?.mediaUrl || res.data?.url || "";
	if (!res.ok || !res.data?.mediaId || !finalUrl) {
		callbacks?.onStatusChange?.("error");
		throw new Error(res.error || "Could not upload file to Cloudflare R2.");
	}
	const absoluteUrl = finalUrl.startsWith("/") ? buildPlatformApiUrl(finalUrl) : finalUrl;
	callbacks?.onProgress?.(100, blob.size, blob.size);
	callbacks?.onStatusChange?.("ready");
	return {
		mediaId: res.data.mediaId,
		mediaUrl: absoluteUrl,
		mimeType: res.data.mimeType || mime,
		size: res.data.size || blob.size
	};
}
async function uploadThumbnailToServer(dataUrl) {
	if (!dataUrl || !dataUrl.startsWith("data:image/")) return null;
	const res = await apiFetch("/api/v1/media/thumbnail", {
		method: "POST",
		requireAuth: true,
		body: JSON.stringify({ dataUrl })
	});
	if (res.ok && res.data?.thumbnailUrl) return res.data.thumbnailUrl.startsWith("/") ? buildPlatformApiUrl(res.data.thumbnailUrl) : res.data.thumbnailUrl;
	return null;
}
export { isStaticOrWorkerOrigin as a, uploadSingleMediaToCloudflare as c, getAuthBearerHeader as i, uploadThumbnailToServer as l, apiFetch as n, platformApiService_exports as o, buildPlatformApiUrl as r, shouldUseCloudflareWalletForUid as s, ChunkedUploadController as t };

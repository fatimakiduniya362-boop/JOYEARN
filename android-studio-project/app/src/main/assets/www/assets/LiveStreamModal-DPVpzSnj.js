import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Gt as Heart, I as Sparkles, In as CircleAlert, Y as Send, _r as motion, _t as Mic, a as WifiOff, d as VideoOff, fr as ArrowLeft, nt as Radio, or as Ban, p as Users, r as X, tn as Flag, tt as RefreshCw, u as Video, vt as MicOff } from "./vendor-ui-JvhZ-o4O.js";
import { Nn as blockCreator, ci as AnimatePresence, nn as soundService, tn as useHaptics } from "./index-B0zxcRw9.js";
import { d as isServiceLevelFirestoreUnavailable, g as markFirestoreServiceUnavailable, l as isFirestoreServiceUnavailableBlocked, o as getFirestoreDB, w as submitContentReport } from "./firestoreService-BzDjslh_.js";
import { a as ensureAuthenticatedFirebaseUser } from "./googleAuth-IoElJLRy.js";
import { k as FUNNY_ENTERTAINMENT_CATEGORIES } from "./data-content-Dqyc8CgP.js";
import { a as getDocs, c as orderBy, d as query, g as where, h as updateDoc, n as deleteDoc, o as limit, p as setDoc, r as getDoc, s as onSnapshot, v as collection, x as increment, y as doc } from "./vendor-firebase-aozOg_fo.js";
import { a as isStaticOrWorkerOrigin, i as getAuthBearerHeader, n as apiFetch } from "./platformApiService-BzRCuguw.js";
// src/services/liveStreamService.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function stopMediaStreamSafely(stream) {
	if (!stream || typeof stream.getTracks !== "function") return 0;
	let stopped = 0;
	for (const track of stream.getTracks()) try {
		if (typeof track?.stop === "function") {
			track.stop();
			stopped += 1;
		}
	} catch {}
	return stopped;
}
async function fetchActiveLiveRoomsFromFirestore() {
	if (isFirestoreServiceUnavailableBlocked()) return [];
	const db = getFirestoreDB();
	if (!db) return [];
	try {
		const q = query(collection(db, "live_rooms"), where("status", "==", "live"), limit(30));
		const snap = await getDocs(q);
		const rooms = [];
		snap.forEach((docSnap) => {
			const d = docSnap.data();
			rooms.push({
				id: String(d.id || docSnap.id),
				hostUid: String(d.hostUid || ""),
				hostName: String(d.hostName || "JoyEarn Creator"),
				hostPhotoURL: typeof d.hostPhotoURL === "string" ? d.hostPhotoURL : void 0,
				title: String(d.title || "Live Room"),
				category: String(d.category || "learning"),
				status: d.status === "ended" ? "ended" : "live",
				viewerCount: Number(d.viewerCount || 0),
				likeCount: Number(d.likeCount || 0),
				totalGifts: Number(d.totalGifts || 0),
				startedAt: String(d.startedAt || (/* @__PURE__ */ new Date()).toISOString()),
				transport: "firestore"
			});
		});
		rooms.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
		return rooms;
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) {
			markFirestoreServiceUnavailable(err, "fetchActiveLiveRoomsFromFirestore");
			return [];
		}
		console.warn("Firestore live rooms fetch failed:", err);
		return [];
	}
}
async function fetchActiveLiveRooms() {
	if (!isStaticOrWorkerOrigin()) {
		const res = await apiFetch("/api/v1/live/rooms");
		if (res.ok && Array.isArray(res.data?.rooms)) return res.data.rooms.map((r) => ({
			...r,
			transport: "websocket"
		}));
	}
	return fetchActiveLiveRoomsFromFirestore();
}
async function startLiveStreamRoom(title, category) {
	const authCheck = await ensureAuthenticatedFirebaseUser(void 0, "host a live room");
	if (!authCheck.ok || !authCheck.user) return {
		ok: false,
		error: authCheck.error || "Please sign in to your JoyEarn account to host a live room."
	};
	if (!isStaticOrWorkerOrigin()) {
		const res = await apiFetch("/api/v1/live/rooms", {
			method: "POST",
			requireAuth: true,
			body: JSON.stringify({
				title,
				category
			})
		});
		if (res.ok && res.data?.room) return {
			ok: true,
			room: {
				...res.data.room,
				transport: "websocket"
			}
		};
		if (res.status >= 400 && res.status !== 404 && res.status !== 405 && res.status !== 502) return {
			ok: false,
			error: res.error || "Could not start live room. Check connection and sign-in."
		};
	}
	const db = getFirestoreDB();
	if (!db || isFirestoreServiceUnavailableBlocked()) return {
		ok: false,
		error: "Live room service unavailable while offline."
	};
	try {
		const cleanTitle = title.trim().slice(0, 80);
		const cleanCategory = (category || "learning").trim().slice(0, 40) || "learning";
		const roomId = `live_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
		const startedAt = (/* @__PURE__ */ new Date()).toISOString();
		const hostName = (authCheck.user.displayName || authCheck.user.email?.split("@")[0] || "JoyEarn Creator").trim().slice(0, 80);
		const room = {
			id: roomId,
			hostUid: authCheck.user.uid,
			hostName,
			hostPhotoURL: authCheck.user.photoURL || void 0,
			title: cleanTitle,
			category: cleanCategory,
			status: "live",
			viewerCount: 1,
			likeCount: 0,
			totalGifts: 0,
			startedAt,
			transport: "firestore"
		};
		const payload = {
			id: room.id,
			hostUid: room.hostUid,
			hostName: room.hostName,
			title: room.title,
			category: room.category,
			status: "live",
			viewerCount: 1,
			likeCount: 0,
			totalGifts: 0,
			startedAt
		};
		if (room.hostPhotoURL) payload.hostPhotoURL = room.hostPhotoURL;
		await setDoc(doc(db, "live_rooms", roomId), payload);
		return {
			ok: true,
			room
		};
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "startLiveStreamRoom");
		return {
			ok: false,
			error: err?.message || "Could not start live room. Please check your connection."
		};
	}
}
async function endLiveStreamRoom(roomId) {
	if (!roomId) return false;
	let serverEnded = false;
	if (!isStaticOrWorkerOrigin()) serverEnded = (await apiFetch(`/api/v1/live/rooms/${encodeURIComponent(roomId)}`, {
		method: "DELETE",
		requireAuth: true
	})).ok;
	const db = getFirestoreDB();
	if (db && !isFirestoreServiceUnavailableBlocked()) try {
		const authCheck = await ensureAuthenticatedFirebaseUser(void 0, "end live room");
		if (authCheck.ok && authCheck.user) {
			const roomRef = doc(db, "live_rooms", roomId);
			if ((await getDoc(roomRef).catch(() => null))?.exists()) {
				await updateDoc(roomRef, {
					status: "ended",
					endedAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				return true;
			}
		}
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "endLiveStreamRoom");
		else console.warn("Firestore endLiveStreamRoom notice:", err);
	}
	return serverEnded;
}
async function connectToFirestoreLiveRoom(params) {
	const db = getFirestoreDB();
	if (!db || isFirestoreServiceUnavailableBlocked()) {
		params.onStateChange("offline_unavailable");
		return {
			sendChat: () => false,
			sendGift: () => false,
			sendLike: () => {},
			disconnect: () => {}
		};
	}
	params.onStateChange("connecting");
	const roomRef = doc(db, "live_rooms", params.roomId);
	const messagesCol = collection(db, "live_rooms", params.roomId, "messages");
	let disconnected = false;
	let initialHistorySent = false;
	let lastLikeCount = 0;
	let viewerUidRegistered = null;
	const seenMessageIds = /* @__PURE__ */ new Set();
	const latestMessages = [];
	const authCheck = await ensureAuthenticatedFirebaseUser(void 0, "join live room").catch(() => null);
	const activeUser = authCheck?.ok ? authCheck.user : void 0;
	if (activeUser?.uid) {
		viewerUidRegistered = activeUser.uid;
		setDoc(doc(db, "live_rooms", params.roomId, "viewers", activeUser.uid), {
			uid: activeUser.uid,
			name: (params.viewerName || activeUser.displayName || "Viewer").slice(0, 80),
			joinedAt: (/* @__PURE__ */ new Date()).toISOString()
		}).then(() => updateDoc(roomRef, { viewerCount: increment(1) }).catch(() => {})).catch(() => {});
	}
	let unsubRoom = null;
	let unsubMessages = null;
	unsubRoom = onSnapshot(roomRef, (snap) => {
		if (disconnected) return;
		if (!snap.exists()) {
			params.onStateChange("closed");
			return;
		}
		const data = snap.data();
		if (data.status === "ended") {
			params.onStateChange("closed");
			return;
		}
		const count = Math.max(0, Number(data.viewerCount || 0));
		params.onViewerCount(count);
		const currentLikes = Math.max(0, Number(data.likeCount || 0));
		if (currentLikes > lastLikeCount) {
			lastLikeCount = currentLikes;
			params.onLikeBurst(params.viewerName || "Viewer");
		} else lastLikeCount = currentLikes;
		if (!initialHistorySent) {
			initialHistorySent = true;
			params.onStateChange("connected");
			params.onHistory(latestMessages, count);
		}
	}, (err) => {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "liveStreamService:room");
		if (String(err?.code || "").toLowerCase() === "permission-denied" || isServiceLevelFirestoreUnavailable(err)) {
			try {
				unsubRoom?.();
			} catch {}
			try {
				unsubMessages?.();
			} catch {}
			unsubRoom = null;
			unsubMessages = null;
		}
		if (!disconnected) {
			params.onError(err?.message || "Live room sync interrupted.");
			params.onStateChange("offline_unavailable");
		}
	});
	const msgsQuery = query(messagesCol, orderBy("createdAt", "desc"), limit(50));
	unsubMessages = onSnapshot(msgsQuery, (snap) => {
		if (disconnected) return;
		const ordered = snap.docs.map((d) => {
			const data = d.data();
			return {
				id: String(data.id || d.id),
				uid: String(data.uid || ""),
				user: String(data.user || "Viewer"),
				text: String(data.text || ""),
				gift: typeof data.gift === "string" ? data.gift : void 0,
				createdAt: String(data.createdAt || (/* @__PURE__ */ new Date()).toISOString())
			};
		}).reverse();
		if (!initialHistorySent) {
			latestMessages.splice(0, latestMessages.length, ...ordered);
			ordered.forEach((m) => seenMessageIds.add(m.id));
			return;
		}
		for (const msg of ordered) if (!seenMessageIds.has(msg.id)) {
			seenMessageIds.add(msg.id);
			params.onMessage(msg);
		}
	}, (err) => {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "liveStreamService:messages");
		if (String(err?.code || "").toLowerCase() === "permission-denied" || isServiceLevelFirestoreUnavailable(err)) {
			try {
				unsubMessages?.();
			} catch {}
			unsubMessages = null;
		}
		if (!disconnected) params.onError(err?.message || "Unable to sync live chat messages.");
	});
	const sendMessageDoc = (text, giftLabel) => {
		if (disconnected) return false;
		ensureAuthenticatedFirebaseUser(void 0, "participate in live chat").then(async (check) => {
			if (!check.ok || !check.user) {
				params.onError(check.error || "Please sign in to your JoyEarn account to chat.");
				return;
			}
			const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
			const msgDoc = {
				id: msgId,
				uid: check.user.uid,
				user: (params.viewerName || check.user.displayName || "Viewer").slice(0, 80),
				text: text.trim().slice(0, 240),
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			if (giftLabel) msgDoc.gift = giftLabel.slice(0, 60);
			try {
				await setDoc(doc(messagesCol, msgId), msgDoc);
				if (giftLabel) await updateDoc(roomRef, { totalGifts: increment(1) }).catch(() => {});
			} catch (err) {
				params.onError(err?.message || "Could not deliver message.");
			}
		});
		return true;
	};
	return {
		sendChat: (text) => {
			if (!text.trim()) return false;
			return sendMessageDoc(text);
		},
		sendGift: (giftLabel) => {
			if (!giftLabel.trim()) return false;
			return sendMessageDoc(`Sent ${giftLabel}`, giftLabel);
		},
		sendLike: () => {
			if (disconnected) return;
			ensureAuthenticatedFirebaseUser(void 0, "like stream").then((check) => {
				if (check.ok && check.user) updateDoc(roomRef, { likeCount: increment(1) }).catch(() => {});
			});
		},
		disconnect: () => {
			if (disconnected) return;
			disconnected = true;
			try {
				unsubRoom?.();
			} catch {}
			try {
				unsubMessages?.();
			} catch {}
			if (viewerUidRegistered) {
				const uidToRemove = viewerUidRegistered;
				viewerUidRegistered = null;
				deleteDoc(doc(db, "live_rooms", params.roomId, "viewers", uidToRemove)).then(() => updateDoc(roomRef, { viewerCount: increment(-1) }).catch(() => {})).catch(() => {});
			}
		}
	};
}
async function connectToLiveRoomSocket(params) {
	if (isStaticOrWorkerOrigin() || typeof window === "undefined" || typeof WebSocket === "undefined" || !window.location?.host || window.location.protocol === "file:") return connectToFirestoreLiveRoom(params);
	params.onStateChange("connecting");
	const rawToken = (await getAuthBearerHeader()).Authorization?.replace(/^Bearer\s+/i, "") || "";
	const wsUrl = `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws/live?roomId=${encodeURIComponent(params.roomId)}&name=${encodeURIComponent(params.viewerName || "Viewer")}${rawToken ? `&token=${encodeURIComponent(rawToken)}` : ""}`;
	let socket = null;
	let manuallyClosed = false;
	try {
		socket = new WebSocket(wsUrl);
	} catch {
		return connectToFirestoreLiveRoom(params);
	}
	const connectTimeout = window.setTimeout(() => {
		if (socket && socket.readyState !== WebSocket.OPEN) {
			try {
				socket.close();
			} catch {}
			params.onStateChange("offline_unavailable");
		}
	}, 4500);
	socket.onopen = () => {
		window.clearTimeout(connectTimeout);
		params.onStateChange("connected");
	};
	socket.onmessage = (evt) => {
		try {
			const payload = JSON.parse(evt.data);
			if (payload.type === "room_joined") params.onHistory(Array.isArray(payload.history) ? payload.history : [], Number(payload.viewerCount || 0));
			else if (payload.type === "viewer_count") params.onViewerCount(Number(payload.viewerCount || 0));
			else if (payload.type === "chat" || payload.type === "gift") {
				if (payload.message) params.onMessage(payload.message);
			} else if (payload.type === "like_burst") params.onLikeBurst(String(payload.sender || "Viewer"));
			else if (payload.type === "error" && payload.message) params.onError(String(payload.message));
		} catch {}
	};
	socket.onerror = () => {
		window.clearTimeout(connectTimeout);
		if (!manuallyClosed) params.onStateChange("offline_unavailable");
	};
	socket.onclose = () => {
		window.clearTimeout(connectTimeout);
		if (!manuallyClosed) params.onStateChange("closed");
	};
	return {
		sendChat: (text) => {
			if (!socket || socket.readyState !== WebSocket.OPEN) return false;
			socket.send(JSON.stringify({
				type: "chat",
				text
			}));
			return true;
		},
		sendGift: (giftLabel) => {
			if (!socket || socket.readyState !== WebSocket.OPEN) return false;
			socket.send(JSON.stringify({
				type: "gift",
				gift: giftLabel
			}));
			return true;
		},
		sendLike: () => {
			if (!socket || socket.readyState !== WebSocket.OPEN) return;
			socket.send(JSON.stringify({ type: "like" }));
		},
		disconnect: () => {
			manuallyClosed = true;
			window.clearTimeout(connectTimeout);
			if (socket && socket.readyState <= WebSocket.OPEN) try {
				socket.close();
			} catch {}
		}
	};
}
// src/components/LiveStreamModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var INAPPROPRIATE_KEYWORDS = [
	"hate",
	"ugly",
	"stupid",
	"idiot",
	"kill",
	"murder",
	"shut up",
	"damn",
	"crap",
	"bastard",
	"hell",
	"fool",
	"loser",
	"scam",
	"cheat",
	"fake",
	"porn",
	"sex"
];
var LiveStreamModal = ({ isOpen, onClose, userPoints = 0, currentUser = null, onSpendPoints, onOpenAuth, seniorMode = false }) => {
	const [viewMode, setViewMode] = (0, import_react.useState)("lobby");
	const [rooms, setRooms] = (0, import_react.useState)([]);
	const [loadingRooms, setLoadingRooms] = (0, import_react.useState)(false);
	const [showGoLiveForm, setShowGoLiveForm] = (0, import_react.useState)(false);
	const [hostTitle, setHostTitle] = (0, import_react.useState)("");
	const [hostCategory, setHostCategory] = (0, import_react.useState)(FUNNY_ENTERTAINMENT_CATEGORIES[0]);
	const [startingRoom, setStartingRoom] = (0, import_react.useState)(false);
	const [activeRoom, setActiveRoom] = (0, import_react.useState)(null);
	const [isHost, setIsHost] = (0, import_react.useState)(false);
	const [wsState, setWsState] = (0, import_react.useState)("idle");
	const [viewerCount, setViewerCount] = (0, import_react.useState)(0);
	const [likes, setLikes] = (0, import_react.useState)(0);
	const [commentText, setCommentText] = (0, import_react.useState)("");
	const [comments, setComments] = (0, import_react.useState)([]);
	const [flyingHearts, setFlyingHearts] = (0, import_react.useState)([]);
	const [activeGiftBurst, setActiveGiftBurst] = (0, import_react.useState)(null);
	const [filterWarning, setFilterWarning] = (0, import_react.useState)(null);
	const [reportedId, setReportedId] = (0, import_react.useState)(null);
	const [blockedHostUids, setBlockedHostUids] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [reportedHost, setReportedHost] = (0, import_react.useState)(false);
	const [hostStream, setHostStream] = (0, import_react.useState)(null);
	const [cameraStatusMsg, setCameraStatusMsg] = (0, import_react.useState)(null);
	const [micMuted, setMicMuted] = (0, import_react.useState)(false);
	const [camOff, setCamOff] = (0, import_react.useState)(false);
	const hostStreamRef = (0, import_react.useRef)(null);
	const hostVideoRef = (0, import_react.useRef)(null);
	const isMountedRef = (0, import_react.useRef)(true);
	const isOpenRef = (0, import_react.useRef)(isOpen);
	const activeRoomIdRef = (0, import_react.useRef)(null);
	const isHostRef = (0, import_react.useRef)(false);
	const wsHandleRef = (0, import_react.useRef)(null);
	isOpenRef.current = isOpen;
	const { light, success, warning } = useHaptics();
	const stopHostMedia = () => {
		stopMediaStreamSafely(hostStreamRef.current || hostStream);
		hostStreamRef.current = null;
		if (hostVideoRef.current) try {
			hostVideoRef.current.srcObject = null;
		} catch {}
		if (isMountedRef.current) {
			setHostStream(null);
			setMicMuted(false);
			setCamOff(false);
		}
	};
	const leaveActiveRoom = async (endIfHosting) => {
		wsHandleRef.current?.disconnect();
		wsHandleRef.current = null;
		const roomIdToEnd = activeRoomIdRef.current || activeRoom?.id || null;
		const wasHosting = isHostRef.current || isHost;
		activeRoomIdRef.current = null;
		isHostRef.current = false;
		stopHostMedia();
		if (endIfHosting && wasHosting && roomIdToEnd) await endLiveStreamRoom(roomIdToEnd).catch(() => false);
		if (!isMountedRef.current) return;
		setActiveRoom(null);
		setIsHost(false);
		setWsState("idle");
		setViewerCount(0);
		setComments([]);
		setLikes(0);
		setReportedHost(false);
		setViewMode("lobby");
	};
	const loadRooms = async () => {
		if (!isMountedRef.current) return;
		setLoadingRooms(true);
		try {
			const list = await fetchActiveLiveRooms();
			if (!isMountedRef.current) return;
			setRooms(list.filter((r) => !blockedHostUids.has(r.hostUid)));
		} finally {
			if (isMountedRef.current) setLoadingRooms(false);
		}
	};
	(0, import_react.useEffect)(() => {
		isOpenRef.current = isOpen;
		if (!isOpen) {
			leaveActiveRoom(true);
			setShowGoLiveForm(false);
			setCameraStatusMsg(null);
			setFilterWarning(null);
			return;
		}
		loadRooms();
	}, [isOpen]);
	(0, import_react.useEffect)(() => {
		if (hostVideoRef.current && hostStream) {
			hostVideoRef.current.srcObject = hostStream;
			hostVideoRef.current.play().catch(() => {});
		}
	}, [hostStream, viewMode]);
	(0, import_react.useEffect)(() => {
		isMountedRef.current = true;
		return () => {
			isMountedRef.current = false;
			wsHandleRef.current?.disconnect();
			wsHandleRef.current = null;
			const roomIdToEnd = activeRoomIdRef.current;
			const wasHosting = isHostRef.current;
			activeRoomIdRef.current = null;
			isHostRef.current = false;
			stopHostMedia();
			if (wasHosting && roomIdToEnd) endLiveStreamRoom(roomIdToEnd).catch(() => false);
		};
	}, []);
	if (!isOpen) return null;
	const containsInappropriateWords = (text) => {
		const lower = text.toLowerCase();
		return INAPPROPRIATE_KEYWORDS.some((word) => {
			return new RegExp(`\\b${word}\\b`, "i").test(lower);
		});
	};
	const triggerFloatingHeart = () => {
		const id = Date.now() + Math.random();
		setFlyingHearts((prev) => [...prev, {
			id,
			left: Math.floor(Math.random() * 60) + 20
		}]);
		window.setTimeout(() => {
			setFlyingHearts((prev) => prev.filter((h) => h.id !== id));
		}, 1200);
	};
	const joinRoom = async (room, hosting) => {
		wsHandleRef.current?.disconnect();
		if (!isMountedRef.current || !isOpenRef.current) {
			stopHostMedia();
			return;
		}
		activeRoomIdRef.current = room.id;
		isHostRef.current = hosting;
		setActiveRoom(room);
		setIsHost(hosting);
		setViewMode("room");
		setComments([]);
		setLikes(0);
		setViewerCount(room.viewerCount || 0);
		setFilterWarning(null);
		const handle = await connectToLiveRoomSocket({
			roomId: room.id,
			viewerName: currentUser?.displayName || "JoyEarn Viewer",
			onStateChange: (next) => setWsState(next),
			onHistory: (history, count) => {
				setComments(history);
				setViewerCount(count);
			},
			onMessage: (msg) => {
				setComments((prev) => [...prev.slice(-60), msg]);
				if (msg.gift) {
					const giftId = Date.now();
					setActiveGiftBurst({
						id: giftId,
						icon: msg.gift.split(" ")[0] || "🎁",
						name: msg.gift,
						cost: 0,
						sender: msg.user
					});
					window.setTimeout(() => {
						setActiveGiftBurst((prev) => prev?.id === giftId ? null : prev);
					}, 2200);
				}
			},
			onViewerCount: (count) => setViewerCount(count),
			onLikeBurst: () => {
				setLikes((l) => l + 1);
				triggerFloatingHeart();
			},
			onError: (err) => {
				setFilterWarning(err);
				window.setTimeout(() => setFilterWarning(null), 3500);
			}
		});
		wsHandleRef.current = handle;
	};
	const handleStartLiveBroadcast = async (e) => {
		e.preventDefault();
		if (startingRoom) return;
		const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, "host a live room");
		if (!authCheck.ok || !authCheck.user) {
			setFilterWarning(authCheck.error || "Please sign in to your JoyEarn account to host a live room.");
			onOpenAuth?.();
			return;
		}
		const cleanTitle = hostTitle.trim();
		if (cleanTitle.length < 3) {
			setFilterWarning("Enter a short live stream title (at least 3 characters).");
			return;
		}
		if (containsInappropriateWords(cleanTitle)) {
			warning();
			setFilterWarning("Please keep live room titles family-friendly.");
			return;
		}
		setStartingRoom(true);
		setFilterWarning(null);
		setCameraStatusMsg(null);
		let joinedHostedRoom = false;
		try {
			if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) try {
				const media = await navigator.mediaDevices.getUserMedia({
					video: true,
					audio: true
				});
				if (!isMountedRef.current || !isOpenRef.current) {
					stopMediaStreamSafely(media);
					return;
				}
				hostStreamRef.current = media;
				setHostStream(media);
			} catch {
				if (!isMountedRef.current || !isOpenRef.current) return;
				setCameraStatusMsg("Camera preview unavailable — hosting audio/chat room.");
			}
			const created = await startLiveStreamRoom(cleanTitle, hostCategory);
			if (!isMountedRef.current || !isOpenRef.current) {
				stopHostMedia();
				if (created.ok && created.room?.id) endLiveStreamRoom(created.room.id).catch(() => false);
				return;
			}
			if (!created.ok || !created.room) {
				stopHostMedia();
				setFilterWarning(created.error || "Live broadcast server is unavailable on this static build.");
				return;
			}
			soundService.playFanfare();
			success();
			setShowGoLiveForm(false);
			setHostTitle("");
			joinedHostedRoom = true;
			await joinRoom(created.room, true);
		} catch {
			if (!joinedHostedRoom) stopHostMedia();
			if (isMountedRef.current) setFilterWarning("Unable to start live broadcast right now. Please try again.");
		} finally {
			if (isMountedRef.current) setStartingRoom(false);
		}
	};
	const handleToggleMic = () => {
		if (!hostStream) return;
		const nextMuted = !micMuted;
		hostStream.getAudioTracks().forEach((t) => {
			t.enabled = !nextMuted;
		});
		setMicMuted(nextMuted);
		soundService.playClick();
	};
	const handleToggleCam = () => {
		if (!hostStream) return;
		const nextOff = !camOff;
		hostStream.getVideoTracks().forEach((t) => {
			t.enabled = !nextOff;
		});
		setCamOff(nextOff);
		soundService.playClick();
	};
	const handleLike = () => {
		soundService.playClick();
		light();
		if (wsState === "connected" && wsHandleRef.current) wsHandleRef.current.sendLike();
		else {
			setLikes((l) => l + 1);
			triggerFloatingHeart();
		}
	};
	const handleSendComment = (e) => {
		if (e) e.preventDefault();
		const clean = commentText.trim();
		if (!clean) return;
		if (containsInappropriateWords(clean)) {
			warning();
			setFilterWarning("Please use polite, respectful language in live chat.");
			window.setTimeout(() => setFilterWarning(null), 3500);
			return;
		}
		ensureAuthenticatedFirebaseUser(currentUser?.uid, "chat in live rooms").then((authCheck) => {
			if (!authCheck.ok || !authCheck.user) {
				setFilterWarning(authCheck.error || "Please sign in to your JoyEarn account to chat.");
				onOpenAuth?.();
				return;
			}
			if (wsState !== "connected" || !wsHandleRef.current?.sendChat(clean)) {
				setFilterWarning("Live chat server is disconnected. Chat requires an active live session.");
				window.setTimeout(() => setFilterWarning(null), 3500);
				return;
			}
			setCommentText("");
			soundService.playClick();
		});
	};
	const handleReportComment = async (comment) => {
		warning();
		setReportedId(comment.id);
		await submitContentReport("chat_message", comment.id, comment.text, "Live stream comment safety report");
		window.setTimeout(() => setReportedId(null), 3e3);
	};
	const handleReportHost = async () => {
		if (!activeRoom) return;
		warning();
		setReportedHost(true);
		await submitContentReport("video", activeRoom.id, activeRoom.title, `Live host report for ${activeRoom.hostName}`);
	};
	const handleBlockHost = () => {
		if (!activeRoom) return;
		warning();
		blockCreator(activeRoom.hostUid);
		setBlockedHostUids((prev) => new Set(prev).add(activeRoom.hostUid));
		leaveActiveRoom(false);
		loadRooms();
	};
	const handleSendGift = (giftName, cost, icon) => {
		if (wsState !== "connected" || !wsHandleRef.current) {
			setFilterWarning("Gifts can only be sent while connected to a live room.");
			window.setTimeout(() => setFilterWarning(null), 3200);
			return;
		}
		if (userPoints < cost) {
			soundService.playWrong();
			warning();
			setFilterWarning(`You need ${cost} JoyPoints to send ${giftName}!`);
			window.setTimeout(() => setFilterWarning(null), 3500);
			return;
		}
		if (onSpendPoints) {
			if (onSpendPoints(cost) === false) return;
		}
		soundService.playCoin();
		success();
		if (wsHandleRef.current.sendGift(`${icon} ${giftName}`)) {
			const giftId = Date.now();
			setActiveGiftBurst({
				id: giftId,
				icon,
				name: giftName,
				cost,
				sender: currentUser?.displayName || "You"
			});
			window.setTimeout(() => {
				setActiveGiftBurst((prev) => prev?.id === giftId ? null : prev);
			}, 2400);
		}
	};
	const handleCloseModal = () => {
		leaveActiveRoom(true).finally(() => {
			onClose();
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-full max-w-md h-[92vh] bg-[#0a0a0e] text-white rounded-3xl overflow-hidden flex flex-col relative shadow-2xl border border-purple-500/30",
			children: viewMode === "lobby" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 bg-gradient-to-r from-pink-600/25 via-purple-700/25 to-black border-b border-white/10 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/25",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-5 h-5 text-white animate-pulse" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm tracking-tight text-white",
							children: seniorMode ? "لائیو تفریحی کمرے" : "JoyEarn Live Studio"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-purple-200/80",
							children: "Real-time Live Rooms • Zero simulated viewers"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: loadRooms,
							className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center",
							"aria-label": "Refresh live rooms",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-4 h-4 ${loadingRooms ? "animate-spin" : ""}` })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleCloseModal,
							className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center",
							"aria-label": "Close live studio",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})]
				}),
				filterWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-4 mt-3 bg-amber-500 text-slate-950 text-xs px-3 py-2 rounded-xl font-bold flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: filterWarning })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl p-4 bg-gradient-to-br from-pink-600/20 via-purple-600/20 to-slate-900 border border-pink-500/30 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-black text-white",
								children: "Host a Live Comedy or Talent Room"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-300 mt-0.5",
								children: "Go live with your camera or mic and connect with real viewers."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowGoLiveForm((v) => !v),
								className: "px-3.5 py-2 rounded-full bg-gradient-to-r from-[#ff1b8d] to-purple-600 text-white text-xs font-black shadow-lg shrink-0 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showGoLiveForm ? "Hide" : "Go Live Now" })]
							})]
						}), showGoLiveForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleStartLiveBroadcast,
							className: "space-y-2.5 pt-2 border-t border-white/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									maxLength: 80,
									value: hostTitle,
									onChange: (e) => setHostTitle(e.target.value),
									placeholder: "Stream title (e.g. Desi Standup & Q&A)...",
									className: "w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-pink-500"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: hostCategory,
									onChange: (e) => setHostCategory(e.target.value),
									className: "w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs font-bold text-white outline-none focus:border-pink-500",
									children: FUNNY_ENTERTAINMENT_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: cat,
										className: "bg-slate-900 text-white",
										children: cat
									}, cat))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: startingRoom,
									className: "w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-black flex items-center justify-center gap-2 disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: startingRoom ? "Starting Room..." : "Start Live Broadcast" })]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-xs font-black uppercase tracking-wider text-slate-300",
								children: [
									"Active Broadcasters (",
									rooms.length,
									")"
								]
							})
						}), loadingRooms ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-10 text-center text-xs text-slate-400",
							children: "Checking live broadcasters..."
						}) : rooms.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-white/10 bg-white/5 p-6 text-center space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-8 h-8 text-pink-400/70 mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-black text-white",
									children: "No Active Live Broadcasts Right Now"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-400 max-w-xs mx-auto",
									children: "Only real active broadcasts are shown here. Tap Go Live Now above to start a room!"
								})
							]
						}) : rooms.map((room) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void joinRoom(room, currentUser?.uid === room.hostUid),
							className: "w-full rounded-2xl p-3 bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between gap-3 text-left transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 p-0.5 shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full h-full rounded-[14px] bg-black flex items-center justify-center overflow-hidden",
										children: room.hostPhotoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: room.hostPhotoURL,
											alt: room.hostName,
											className: "w-full h-full object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-black text-pink-400",
											children: room.hostName.charAt(0).toUpperCase()
										})
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-black uppercase",
												children: "LIVE"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-purple-300 font-bold truncate",
												children: room.category
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-black text-white truncate mt-0.5",
											children: room.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-400 truncate",
											children: room.hostName
										})
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "shrink-0 text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 border border-white/10 text-[10px] font-bold text-pink-200 tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: room.viewerCount })]
								})
							})]
						}, room.id))]
					})]
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1 bg-gradient-to-b from-purple-950/60 via-[#0a0a0e] to-black flex flex-col justify-between p-4 overflow-hidden",
				children: [
					isHost && hostStream && !camOff && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						ref: hostVideoRef,
						autoPlay: true,
						muted: true,
						playsInline: true,
						className: "absolute inset-0 w-full h-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85 pointer-events-none" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative z-10 flex items-center justify-between gap-2 bg-black/60 backdrop-blur-md p-2 rounded-2xl border border-white/10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void leaveActiveRoom(true),
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0",
								"aria-label": "Back to live lobby",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-black flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: activeRoom?.hostName || "Host"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-1.5 py-0.2 bg-rose-600 text-white text-[9px] font-black rounded-md",
										children: "LIVE"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-300 flex items-center gap-1.5 tabular-nums",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3 h-3 text-pink-400" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [viewerCount, " watching"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate text-purple-300",
											children: activeRoom?.category
										})
									]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 shrink-0",
							children: [!isHost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleReportHost,
								title: "Report room",
								"aria-label": "Report live room",
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-rose-600/40 flex items-center justify-center text-rose-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3.5 h-3.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleBlockHost,
								title: "Block host",
								"aria-label": "Block live host",
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-rose-600/40 flex items-center justify-center text-slate-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-3.5 h-3.5" })
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleCloseModal,
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white",
								title: "Close",
								"aria-label": "Close live stream",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						})]
					}),
					wsState === "offline_unavailable" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative z-20 mt-2 bg-slate-900/95 border border-amber-500/40 text-amber-200 text-[11px] px-3 py-2 rounded-xl font-semibold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-4 h-4 shrink-0 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Real-time WebSocket stream server unavailable in static mode. Live chat & viewer sync pause safely without fake messages." })]
					}),
					cameraStatusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative z-20 mt-2 bg-purple-950/90 border border-purple-500/40 text-purple-100 text-[11px] px-3 py-1.5 rounded-xl font-semibold",
						children: cameraStatusMsg
					}),
					reportedHost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative z-20 mt-2 bg-rose-950/90 border border-rose-500/40 text-rose-100 text-[11px] px-3 py-1.5 rounded-xl font-bold",
						children: "Room reported for safety review."
					}),
					filterWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative z-20 mt-2 bg-amber-500 text-slate-950 text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: filterWarning })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative z-10 my-auto text-center space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2 px-3 py-1.5 bg-black/55 backdrop-blur-md rounded-2xl border border-white/15 text-xs font-bold text-pink-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-pink-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeRoom?.title })]
							}),
							isHost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-center gap-2",
								children: [hostStream && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleToggleMic,
									className: "px-3 py-1.5 rounded-full bg-black/60 border border-white/15 text-xs font-bold flex items-center gap-1",
									children: [micMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "w-3.5 h-3.5 text-rose-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: micMuted ? "Unmute" : "Mic On" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleToggleCam,
									className: "px-3 py-1.5 rounded-full bg-black/60 border border-white/15 text-xs font-bold flex items-center gap-1",
									children: [camOff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoOff, { className: "w-3.5 h-3.5 text-rose-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: camOff ? "Cam Off" : "Cam On" })]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void leaveActiveRoom(true),
									className: "px-3 py-1.5 rounded-full bg-rose-600/90 hover:bg-rose-600 border border-rose-400/40 text-xs font-black text-white flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "براڈکاسٹ بند کریں" : "End Live" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: activeGiftBurst && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
								initial: {
									opacity: 0,
									scale: .75,
									y: 12
								},
								animate: {
									opacity: 1,
									scale: 1,
									y: 0
								},
								exit: {
									opacity: 0,
									scale: .9,
									y: -14
								},
								transition: { duration: .25 },
								className: "mx-auto max-w-xs px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-600/90 to-purple-600/90 text-white font-black text-xs shadow-xl border border-white/30 flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xl",
									children: activeGiftBurst.icon
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									activeGiftBurst.sender,
									" sent ",
									activeGiftBurst.name,
									activeGiftBurst.cost > 0 ? ` (-${activeGiftBurst.cost} Pts)` : ""
								] })]
							}, activeGiftBurst.id) })
						]
					}),
					flyingHearts.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
						initial: {
							opacity: .95,
							y: 0,
							scale: .9
						},
						animate: {
							opacity: 0,
							y: -90,
							scale: 1.25
						},
						transition: {
							duration: 1.15,
							ease: "easeOut"
						},
						style: { left: `${h.left}%` },
						className: "absolute bottom-20 text-rose-500 text-xl pointer-events-none",
						children: "❤️"
					}, h.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative z-10 space-y-1.5 max-h-48 overflow-y-auto pr-1",
						children: comments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/45 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-center space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-200 font-bold",
								children: seniorMode ? "لائیو چیٹ میں ابھی کوئی پیغام نہیں ہے" : "No live messages yet"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-slate-400",
								children: "Say hello when viewers join this room!"
							})]
						}) : comments.slice(-8).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							initial: {
								opacity: 0,
								y: 6
							},
							animate: {
								opacity: 1,
								y: 0
							},
							transition: { duration: .16 },
							className: `text-xs p-2 rounded-xl backdrop-blur-md leading-relaxed flex items-center justify-between group ${c.gift ? "bg-gradient-to-r from-pink-600/35 to-purple-600/35 border border-pink-400/40 text-pink-100" : "bg-black/50 border border-white/10 text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 break-words",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-extrabold text-pink-400 mr-1.5",
									children: [c.user, ":"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: c.text })]
							}), c.uid !== currentUser?.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleReportComment(c),
								className: "opacity-70 sm:opacity-0 group-hover:opacity-100 text-[9px] text-rose-400 hover:text-rose-300 flex items-center gap-0.5 ml-2 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: reportedId === c.id ? "Reported" : "Report" })]
							})]
						}, c.id))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 bg-slate-950 border-t border-white/10 space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-1 overflow-x-auto pb-1 text-[11px] font-bold",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleSendGift("Rose", 20, "🌹"),
							className: "px-2.5 py-1 bg-white/10 hover:bg-white/15 rounded-xl flex items-center gap-1 border border-white/10 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🌹" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rose (20p)" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleSendGift("Star", 50, "⭐"),
							className: "px-2.5 py-1 bg-white/10 hover:bg-white/15 rounded-xl flex items-center gap-1 border border-white/10 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⭐" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Star (50p)" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleSendGift("Crown", 100, "👑"),
							className: "px-2.5 py-1 bg-white/10 hover:bg-white/15 rounded-xl flex items-center gap-1 border border-white/10 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "👑" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Crown (100p)" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSendComment,
						className: "flex-1 flex items-center bg-white/10 rounded-2xl px-3 py-1.5 border border-white/10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: commentText,
							onChange: (e) => setCommentText(e.target.value),
							placeholder: seniorMode ? "لائیو چیٹ میں لکھیں..." : "Chat live...",
							maxLength: 140,
							className: "w-full bg-transparent text-xs text-white placeholder-slate-400 outline-none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "text-pink-400 hover:text-pink-300 ml-1",
							"aria-label": "Send live chat",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleLike,
						className: "w-10 h-10 rounded-2xl bg-gradient-to-r from-[#ff1b8d] to-purple-600 active:scale-95 text-white flex items-center justify-center shadow-lg transition-transform relative",
						title: "Send heart",
						"aria-label": "Send heart",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "w-5 h-5 fill-current" }), likes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute -top-1.5 -right-1.5 bg-yellow-400 text-slate-950 text-[9px] font-black px-1.5 rounded-full shadow-xs",
							children: likes
						})]
					})]
				})]
			})] })
		})
	});
};
export { LiveStreamModal };

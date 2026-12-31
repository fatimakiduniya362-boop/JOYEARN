import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ensureAuthenticatedFirebaseUser } from './googleAuth';
import {
  getFirestoreDB,
  isFirestoreServiceUnavailableBlocked,
  isServiceLevelFirestoreUnavailable,
  markFirestoreServiceUnavailable,
} from './firestoreService';
import {
  apiFetch,
  getAuthBearerHeader,
  isStaticOrWorkerOrigin,
} from './platformApiService';

export function stopMediaStreamSafely(
  stream: { getTracks?: () => Array<{ stop?: () => void }> } | null | undefined
): number {
  if (!stream || typeof stream.getTracks !== 'function') return 0;
  let stopped = 0;
  for (const track of stream.getTracks()) {
    try {
      if (typeof track?.stop === 'function') {
        track.stop();
        stopped += 1;
      }
    } catch {
      // Ignore already-ended hardware track errors
    }
  }
  return stopped;
}

export interface LiveRoomInfo {
  id: string;
  hostUid: string;
  hostName: string;
  hostPhotoURL?: string;
  title: string;
  category: string;
  status: 'live' | 'ended';
  viewerCount: number;
  likeCount?: number;
  totalGifts: number;
  startedAt: string;
  endedAt?: string;
  transport?: 'websocket' | 'firestore';
}

export interface LiveChatMessage {
  id: string;
  uid: string;
  user: string;
  text: string;
  gift?: string;
  createdAt: string;
}

export type LiveConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'offline_unavailable'
  | 'closed';

async function fetchActiveLiveRoomsFromFirestore(): Promise<LiveRoomInfo[]> {
  if (isFirestoreServiceUnavailableBlocked()) return [];
  const db = getFirestoreDB();
  if (!db) return [];
  try {
    const q = query(
      collection(db, 'live_rooms'),
      where('status', '==', 'live'),
      limit(30)
    );
    const snap = await getDocs(q);
    const rooms: LiveRoomInfo[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, any>;
      rooms.push({
        id: String(d.id || docSnap.id),
        hostUid: String(d.hostUid || ''),
        hostName: String(d.hostName || 'JoyEarn Creator'),
        hostPhotoURL: typeof d.hostPhotoURL === 'string' ? d.hostPhotoURL : undefined,
        title: String(d.title || 'Live Room'),
        category: String(d.category || 'learning'),
        status: d.status === 'ended' ? 'ended' : 'live',
        viewerCount: Number(d.viewerCount || 0),
        likeCount: Number(d.likeCount || 0),
        totalGifts: Number(d.totalGifts || 0),
        startedAt: String(d.startedAt || new Date().toISOString()),
        transport: 'firestore',
      });
    });
    rooms.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
    return rooms;
  } catch (err) {
    if (isServiceLevelFirestoreUnavailable(err)) {
      markFirestoreServiceUnavailable(err, 'fetchActiveLiveRoomsFromFirestore');
      return [];
    }
    console.warn('Firestore live rooms fetch failed:', err);
    return [];
  }
}

export async function fetchActiveLiveRooms(): Promise<LiveRoomInfo[]> {
  if (!isStaticOrWorkerOrigin()) {
    const res = await apiFetch<{ rooms: LiveRoomInfo[] }>('/api/v1/live/rooms');
    if (res.ok && Array.isArray(res.data?.rooms)) {
      return res.data.rooms.map((r) => ({ ...r, transport: 'websocket' as const }));
    }
  }
  return fetchActiveLiveRoomsFromFirestore();
}

export async function startLiveStreamRoom(
  title: string,
  category: string
): Promise<{ ok: boolean; room?: LiveRoomInfo; error?: string }> {
  const authCheck = await ensureAuthenticatedFirebaseUser(undefined, 'host a live room');
  if (!authCheck.ok || !authCheck.user) {
    return {
      ok: false,
      error: authCheck.error || 'Please sign in to your JoyEarn account to host a live room.',
    };
  }

  if (!isStaticOrWorkerOrigin()) {
    const res = await apiFetch<{ room: LiveRoomInfo }>('/api/v1/live/rooms', {
      method: 'POST',
      requireAuth: true,
      body: JSON.stringify({ title, category }),
    });
    if (res.ok && res.data?.room) {
      return { ok: true, room: { ...res.data.room, transport: 'websocket' } };
    }
    if (res.status >= 400 && res.status !== 404 && res.status !== 405 && res.status !== 502) {
      return {
        ok: false,
        error: res.error || 'Could not start live room. Check connection and sign-in.',
      };
    }
  }

  const db = getFirestoreDB();
  if (!db || isFirestoreServiceUnavailableBlocked()) {
    return { ok: false, error: 'Live room service unavailable while offline.' };
  }

  try {
    const cleanTitle = title.trim().slice(0, 80);
    const cleanCategory = (category || 'learning').trim().slice(0, 40) || 'learning';
    const roomId = `live_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const startedAt = new Date().toISOString();
    const hostName = (
      authCheck.user.displayName ||
      authCheck.user.email?.split('@')[0] ||
      'JoyEarn Creator'
    )
      .trim()
      .slice(0, 80);

    const room: LiveRoomInfo = {
      id: roomId,
      hostUid: authCheck.user.uid,
      hostName,
      hostPhotoURL: authCheck.user.photoURL || undefined,
      title: cleanTitle,
      category: cleanCategory,
      status: 'live',
      viewerCount: 1,
      likeCount: 0,
      totalGifts: 0,
      startedAt,
      transport: 'firestore',
    };

    const payload: Record<string, any> = {
      id: room.id,
      hostUid: room.hostUid,
      hostName: room.hostName,
      title: room.title,
      category: room.category,
      status: 'live',
      viewerCount: 1,
      likeCount: 0,
      totalGifts: 0,
      startedAt,
    };
    if (room.hostPhotoURL) {
      payload.hostPhotoURL = room.hostPhotoURL;
    }

    await setDoc(doc(db, 'live_rooms', roomId), payload);
    return { ok: true, room };
  } catch (err: any) {
    if (isServiceLevelFirestoreUnavailable(err)) {
      markFirestoreServiceUnavailable(err, 'startLiveStreamRoom');
    }
    return {
      ok: false,
      error: err?.message || 'Could not start live room. Please check your connection.',
    };
  }
}

export async function endLiveStreamRoom(roomId: string): Promise<boolean> {
  if (!roomId) return false;
  let serverEnded = false;
  if (!isStaticOrWorkerOrigin()) {
    const res = await apiFetch(`/api/v1/live/rooms/${encodeURIComponent(roomId)}`, {
      method: 'DELETE',
      requireAuth: true,
    });
    serverEnded = res.ok;
  }

  const db = getFirestoreDB();
  if (db && !isFirestoreServiceUnavailableBlocked()) {
    try {
      const authCheck = await ensureAuthenticatedFirebaseUser(undefined, 'end live room');
      if (authCheck.ok && authCheck.user) {
        const roomRef = doc(db, 'live_rooms', roomId);
        const snap = await getDoc(roomRef).catch(() => null);
        if (snap?.exists()) {
          await updateDoc(roomRef, {
            status: 'ended',
            endedAt: new Date().toISOString(),
          });
          return true;
        }
      }
    } catch (err) {
      if (isServiceLevelFirestoreUnavailable(err)) {
        markFirestoreServiceUnavailable(err, 'endLiveStreamRoom');
      } else {
        console.warn('Firestore endLiveStreamRoom notice:', err);
      }
    }
  }
  return serverEnded;
}

async function connectToFirestoreLiveRoom(params: {
  roomId: string;
  viewerName: string;
  onStateChange: (state: LiveConnectionState) => void;
  onHistory: (messages: LiveChatMessage[], viewerCount: number) => void;
  onMessage: (message: LiveChatMessage) => void;
  onViewerCount: (count: number) => void;
  onLikeBurst: (sender: string) => void;
  onError: (msg: string) => void;
}): Promise<{
  sendChat: (text: string) => boolean;
  sendGift: (giftLabel: string) => boolean;
  sendLike: () => void;
  disconnect: () => void;
}> {
  const db = getFirestoreDB();
  if (!db || isFirestoreServiceUnavailableBlocked()) {
    params.onStateChange('offline_unavailable');
    return {
      sendChat: () => false,
      sendGift: () => false,
      sendLike: () => {},
      disconnect: () => {},
    };
  }

  params.onStateChange('connecting');
  const roomRef = doc(db, 'live_rooms', params.roomId);
  const messagesCol = collection(db, 'live_rooms', params.roomId, 'messages');

  let disconnected = false;
  let initialHistorySent = false;
  let lastLikeCount = 0;
  let viewerUidRegistered: string | null = null;
  const seenMessageIds = new Set<string>();
  const latestMessages: LiveChatMessage[] = [];

  const authCheck = await ensureAuthenticatedFirebaseUser(undefined, 'join live room').catch(() => null);
  const activeUser = authCheck?.ok ? authCheck.user : undefined;

  if (activeUser?.uid) {
    viewerUidRegistered = activeUser.uid;
    void setDoc(doc(db, 'live_rooms', params.roomId, 'viewers', activeUser.uid), {
      uid: activeUser.uid,
      name: (params.viewerName || activeUser.displayName || 'Viewer').slice(0, 80),
      joinedAt: new Date().toISOString(),
    })
      .then(() => updateDoc(roomRef, { viewerCount: increment(1) }).catch(() => {}))
      .catch(() => {});
  }

  let unsubRoom: (() => void) | null = null;
  let unsubMessages: (() => void) | null = null;

  unsubRoom = onSnapshot(
    roomRef,
    (snap) => {
      if (disconnected) return;
      if (!snap.exists()) {
        params.onStateChange('closed');
        return;
      }
      const data = snap.data() as Record<string, any>;
      if (data.status === 'ended') {
        params.onStateChange('closed');
        return;
      }
      const count = Math.max(0, Number(data.viewerCount || 0));
      params.onViewerCount(count);

      const currentLikes = Math.max(0, Number(data.likeCount || 0));
      if (currentLikes > lastLikeCount) {
        lastLikeCount = currentLikes;
        params.onLikeBurst(params.viewerName || 'Viewer');
      } else {
        lastLikeCount = currentLikes;
      }

      if (!initialHistorySent) {
        initialHistorySent = true;
        params.onStateChange('connected');
        params.onHistory(latestMessages, count);
      }
    },
    (err) => {
      if (isServiceLevelFirestoreUnavailable(err)) {
        markFirestoreServiceUnavailable(err, 'liveStreamService:room');
      }
      const code = String((err as any)?.code || '').toLowerCase();
      if (code === 'permission-denied' || isServiceLevelFirestoreUnavailable(err)) {
        try { unsubRoom?.(); } catch {}
        try { unsubMessages?.(); } catch {}
        unsubRoom = null;
        unsubMessages = null;
      }
      if (!disconnected) {
        params.onError(err?.message || 'Live room sync interrupted.');
        params.onStateChange('offline_unavailable');
      }
    }
  );

  const msgsQuery = query(messagesCol, orderBy('createdAt', 'desc'), limit(50));
  unsubMessages = onSnapshot(
    msgsQuery,
    (snap) => {
      if (disconnected) return;
      const ordered = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, any>;
          return {
            id: String(data.id || d.id),
            uid: String(data.uid || ''),
            user: String(data.user || 'Viewer'),
            text: String(data.text || ''),
            gift: typeof data.gift === 'string' ? data.gift : undefined,
            createdAt: String(data.createdAt || new Date().toISOString()),
          } as LiveChatMessage;
        })
        .reverse();

      if (!initialHistorySent) {
        latestMessages.splice(0, latestMessages.length, ...ordered);
        ordered.forEach((m) => seenMessageIds.add(m.id));
        return;
      }

      for (const msg of ordered) {
        if (!seenMessageIds.has(msg.id)) {
          seenMessageIds.add(msg.id);
          params.onMessage(msg);
        }
      }
    },
    (err) => {
      if (isServiceLevelFirestoreUnavailable(err)) {
        markFirestoreServiceUnavailable(err, 'liveStreamService:messages');
      }
      const code = String((err as any)?.code || '').toLowerCase();
      if (code === 'permission-denied' || isServiceLevelFirestoreUnavailable(err)) {
        try { unsubMessages?.(); } catch {}
        unsubMessages = null;
      }
      if (!disconnected) {
        params.onError(err?.message || 'Unable to sync live chat messages.');
      }
    }
  );

  const sendMessageDoc = (text: string, giftLabel?: string): boolean => {
    if (disconnected) return false;
    void ensureAuthenticatedFirebaseUser(undefined, 'participate in live chat').then(async (check) => {
      if (!check.ok || !check.user) {
        params.onError(check.error || 'Please sign in to your JoyEarn account to chat.');
        return;
      }
      const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const msgDoc: Record<string, any> = {
        id: msgId,
        uid: check.user.uid,
        user: (params.viewerName || check.user.displayName || 'Viewer').slice(0, 80),
        text: text.trim().slice(0, 240),
        createdAt: new Date().toISOString(),
      };
      if (giftLabel) {
        msgDoc.gift = giftLabel.slice(0, 60);
      }
      try {
        await setDoc(doc(messagesCol, msgId), msgDoc);
        if (giftLabel) {
          await updateDoc(roomRef, { totalGifts: increment(1) }).catch(() => {});
        }
      } catch (err: any) {
        params.onError(err?.message || 'Could not deliver message.');
      }
    });
    return true;
  };

  return {
    sendChat: (text: string) => {
      if (!text.trim()) return false;
      return sendMessageDoc(text);
    },
    sendGift: (giftLabel: string) => {
      if (!giftLabel.trim()) return false;
      return sendMessageDoc(`Sent ${giftLabel}`, giftLabel);
    },
    sendLike: () => {
      if (disconnected) return;
      void ensureAuthenticatedFirebaseUser(undefined, 'like stream').then((check) => {
        if (check.ok && check.user) {
          void updateDoc(roomRef, { likeCount: increment(1) }).catch(() => {});
        }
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
        void deleteDoc(doc(db, 'live_rooms', params.roomId, 'viewers', uidToRemove))
          .then(() => updateDoc(roomRef, { viewerCount: increment(-1) }).catch(() => {}))
          .catch(() => {});
      }
    },
  };
}

export async function connectToLiveRoomSocket(params: {
  roomId: string;
  viewerName: string;
  onStateChange: (state: LiveConnectionState) => void;
  onHistory: (messages: LiveChatMessage[], viewerCount: number) => void;
  onMessage: (message: LiveChatMessage) => void;
  onViewerCount: (count: number) => void;
  onLikeBurst: (sender: string) => void;
  onError: (msg: string) => void;
}): Promise<{
  sendChat: (text: string) => boolean;
  sendGift: (giftLabel: string) => boolean;
  sendLike: () => void;
  disconnect: () => void;
}> {
  if (
    isStaticOrWorkerOrigin() ||
    typeof window === 'undefined' ||
    typeof WebSocket === 'undefined' ||
    !window.location?.host ||
    window.location.protocol === 'file:'
  ) {
    return connectToFirestoreLiveRoom(params);
  }

  params.onStateChange('connecting');
  const authHeaders = await getAuthBearerHeader();
  const rawToken = authHeaders.Authorization?.replace(/^Bearer\s+/i, '') || '';
  const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${wsProto}//${window.location.host}/ws/live?roomId=${encodeURIComponent(
    params.roomId
  )}&name=${encodeURIComponent(params.viewerName || 'Viewer')}${
    rawToken ? `&token=${encodeURIComponent(rawToken)}` : ''
  }`;

  let socket: WebSocket | null = null;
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
      params.onStateChange('offline_unavailable');
    }
  }, 4500);

  socket.onopen = () => {
    window.clearTimeout(connectTimeout);
    params.onStateChange('connected');
  };

  socket.onmessage = (evt) => {
    try {
      const payload = JSON.parse(evt.data);
      if (payload.type === 'room_joined') {
        params.onHistory(
          Array.isArray(payload.history) ? payload.history : [],
          Number(payload.viewerCount || 0)
        );
      } else if (payload.type === 'viewer_count') {
        params.onViewerCount(Number(payload.viewerCount || 0));
      } else if (payload.type === 'chat' || payload.type === 'gift') {
        if (payload.message) {
          params.onMessage(payload.message as LiveChatMessage);
        }
      } else if (payload.type === 'like_burst') {
        params.onLikeBurst(String(payload.sender || 'Viewer'));
      } else if (payload.type === 'error' && payload.message) {
        params.onError(String(payload.message));
      }
    } catch {
      // Ignore unparseable frames
    }
  };

  socket.onerror = () => {
    window.clearTimeout(connectTimeout);
    if (!manuallyClosed) {
      params.onStateChange('offline_unavailable');
    }
  };

  socket.onclose = () => {
    window.clearTimeout(connectTimeout);
    if (!manuallyClosed) {
      params.onStateChange('closed');
    }
  };

  return {
    sendChat: (text: string) => {
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify({ type: 'chat', text }));
      return true;
    },
    sendGift: (giftLabel: string) => {
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify({ type: 'gift', gift: giftLabel }));
      return true;
    },
    sendLike: () => {
      if (!socket || socket.readyState !== WebSocket.OPEN) return;
      socket.send(JSON.stringify({ type: 'like' }));
    },
    disconnect: () => {
      manuallyClosed = true;
      window.clearTimeout(connectTimeout);
      if (socket && socket.readyState <= WebSocket.OPEN) {
        try {
          socket.close();
        } catch {}
      }
    },
  };
}

import { apiFetch, getAuthBearerHeader } from './platformApiService';

export interface LiveRoomInfo {
  id: string;
  hostUid: string;
  hostName: string;
  hostPhotoURL?: string;
  title: string;
  category: string;
  status: 'live' | 'ended';
  viewerCount: number;
  totalGifts: number;
  startedAt: string;
}

export interface LiveChatMessage {
  id: string;
  uid: string;
  user: string;
  text: string;
  gift?: string;
  createdAt: string;
}

export type LiveConnectionState = 'idle' | 'connecting' | 'connected' | 'offline_unavailable' | 'closed';

export async function fetchActiveLiveRooms(): Promise<LiveRoomInfo[]> {
  const res = await apiFetch<{ rooms: LiveRoomInfo[] }>('/api/v1/live/rooms');
  if (res.ok && Array.isArray(res.data?.rooms)) {
    return res.data.rooms;
  }
  return [];
}

export async function startLiveStreamRoom(
  title: string,
  category: string
): Promise<{ ok: boolean; room?: LiveRoomInfo; error?: string }> {
  const res = await apiFetch<{ room: LiveRoomInfo }>('/api/v1/live/rooms', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ title, category }),
  });
  if (!res.ok || !res.data?.room) {
    return { ok: false, error: res.error || 'Could not start live room. Check connection and sign-in.' };
  }
  return { ok: true, room: res.data.room };
}

export async function endLiveStreamRoom(roomId: string): Promise<boolean> {
  const res = await apiFetch(`/api/v1/live/rooms/${encodeURIComponent(roomId)}`, {
    method: 'DELETE',
    requireAuth: true,
  });
  return res.ok;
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
    typeof window === 'undefined' ||
    typeof WebSocket === 'undefined' ||
    !window.location?.host ||
    window.location.protocol === 'file:'
  ) {
    params.onStateChange('offline_unavailable');
    return {
      sendChat: () => false,
      sendGift: () => false,
      sendLike: () => {},
      disconnect: () => {},
    };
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
    params.onStateChange('offline_unavailable');
    return {
      sendChat: () => false,
      sendGift: () => false,
      sendLike: () => {},
      disconnect: () => {},
    };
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
        params.onHistory(Array.isArray(payload.history) ? payload.history : [], Number(payload.viewerCount || 0));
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

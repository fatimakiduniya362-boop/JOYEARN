import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Heart,
  Users,
  Sparkles,
  Send,
  Flag,
  AlertCircle,
  Video,
  VideoOff,
  Radio,
  Ban,
  ArrowLeft,
  RefreshCw,
  WifiOff,
  Mic,
  MicOff,
} from 'lucide-react';
import { AppUser } from '../types';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import { submitContentReport } from '../services/firestoreService';
import { ensureAuthenticatedFirebaseUser } from '../services/googleAuth';
import { blockCreator } from '../services/vlogService';
import { FUNNY_ENTERTAINMENT_CATEGORIES } from '../data/entertainmentCategories';
import {
  connectToLiveRoomSocket,
  endLiveStreamRoom,
  fetchActiveLiveRooms,
  LiveChatMessage,
  LiveConnectionState,
  LiveRoomInfo,
  startLiveStreamRoom,
  stopMediaStreamSafely,
} from '../services/liveStreamService';

interface LiveStreamModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPoints: number;
  currentUser?: AppUser | null;
  onSpendPoints?: (amount: number) => boolean | void;
  onOpenAuth?: () => void;
  seniorMode?: boolean;
}

const INAPPROPRIATE_KEYWORDS = [
  'hate', 'ugly', 'stupid', 'idiot', 'kill', 'murder', 'shut up', 'damn', 'crap',
  'bastard', 'hell', 'fool', 'loser', 'scam', 'cheat', 'fake', 'porn', 'sex',
];

export const LiveStreamModal: React.FC<LiveStreamModalProps> = ({
  isOpen,
  onClose,
  userPoints = 0,
  currentUser = null,
  onSpendPoints,
  onOpenAuth,
  seniorMode = false,
}) => {
  const [viewMode, setViewMode] = useState<'lobby' | 'room'>('lobby');
  const [rooms, setRooms] = useState<LiveRoomInfo[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  // Go Live host studio form state
  const [showGoLiveForm, setShowGoLiveForm] = useState(false);
  const [hostTitle, setHostTitle] = useState('');
  const [hostCategory, setHostCategory] = useState<string>(FUNNY_ENTERTAINMENT_CATEGORIES[0]);
  const [startingRoom, setStartingRoom] = useState(false);

  // Active room + real WebSocket state
  const [activeRoom, setActiveRoom] = useState<LiveRoomInfo | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [wsState, setWsState] = useState<LiveConnectionState>('idle');
  const [viewerCount, setViewerCount] = useState<number>(0);
  const [likes, setLikes] = useState<number>(0);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<LiveChatMessage[]>([]);
  const [flyingHearts, setFlyingHearts] = useState<{ id: number; left: number }[]>([]);
  const [activeGiftBurst, setActiveGiftBurst] = useState<{
    id: number;
    icon: string;
    name: string;
    cost: number;
    sender: string;
  } | null>(null);
  const [filterWarning, setFilterWarning] = useState<string | null>(null);
  const [reportedId, setReportedId] = useState<string | null>(null);
  const [blockedHostUids, setBlockedHostUids] = useState<Set<string>>(() => new Set());
  const [reportedHost, setReportedHost] = useState(false);

  // Local host camera/mic preview state (only active while hosting a live broadcast)
  const [hostStream, setHostStream] = useState<MediaStream | null>(null);
  const [cameraStatusMsg, setCameraStatusMsg] = useState<string | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);

  const hostStreamRef = useRef<MediaStream | null>(null);
  const hostVideoRef = useRef<HTMLVideoElement | null>(null);
  const isMountedRef = useRef(true);
  const isOpenRef = useRef(isOpen);
  const activeRoomIdRef = useRef<string | null>(null);
  const isHostRef = useRef(false);
  const wsHandleRef = useRef<{
    sendChat: (text: string) => boolean;
    sendGift: (giftLabel: string) => boolean;
    sendLike: () => void;
    disconnect: () => void;
  } | null>(null);

  isOpenRef.current = isOpen;

  const { light, success, warning } = useHaptics();

  const stopHostMedia = () => {
    const activeStream = hostStreamRef.current || hostStream;
    stopMediaStreamSafely(activeStream);
    hostStreamRef.current = null;
    if (hostVideoRef.current) {
      try {
        hostVideoRef.current.srcObject = null;
      } catch {}
    }
    if (isMountedRef.current) {
      setHostStream(null);
      setMicMuted(false);
      setCamOff(false);
    }
  };

  const leaveActiveRoom = async (endIfHosting: boolean) => {
    wsHandleRef.current?.disconnect();
    wsHandleRef.current = null;
    const roomIdToEnd = activeRoomIdRef.current || activeRoom?.id || null;
    const wasHosting = isHostRef.current || isHost;
    activeRoomIdRef.current = null;
    isHostRef.current = false;
    // Stop camera/mic hardware immediately before awaiting network calls
    stopHostMedia();
    if (endIfHosting && wasHosting && roomIdToEnd) {
      await endLiveStreamRoom(roomIdToEnd).catch(() => false);
    }
    if (!isMountedRef.current) return;
    setActiveRoom(null);
    setIsHost(false);
    setWsState('idle');
    setViewerCount(0);
    setComments([]);
    setLikes(0);
    setReportedHost(false);
    setViewMode('lobby');
  };

  const loadRooms = async () => {
    if (!isMountedRef.current) return;
    setLoadingRooms(true);
    try {
      const list = await fetchActiveLiveRooms();
      if (!isMountedRef.current) return;
      setRooms(list.filter((r) => !blockedHostUids.has(r.hostUid)));
    } finally {
      if (isMountedRef.current) {
        setLoadingRooms(false);
      }
    }
  };

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (!isOpen) {
      void leaveActiveRoom(true);
      setShowGoLiveForm(false);
      setCameraStatusMsg(null);
      setFilterWarning(null);
      return;
    }
    void loadRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (hostVideoRef.current && hostStream) {
      hostVideoRef.current.srcObject = hostStream;
      hostVideoRef.current.play().catch(() => {});
    }
  }, [hostStream, viewMode]);

  useEffect(() => {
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
      if (wasHosting && roomIdToEnd) {
        void endLiveStreamRoom(roomIdToEnd).catch(() => false);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isOpen) return null;

  const containsInappropriateWords = (text: string): boolean => {
    const lower = text.toLowerCase();
    return INAPPROPRIATE_KEYWORDS.some((word) => {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      return regex.test(lower);
    });
  };

  const triggerFloatingHeart = () => {
    const id = Date.now() + Math.random();
    setFlyingHearts((prev) => [...prev, { id, left: Math.floor(Math.random() * 60) + 20 }]);
    window.setTimeout(() => {
      setFlyingHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1200);
  };

  const joinRoom = async (room: LiveRoomInfo, hosting: boolean) => {
    wsHandleRef.current?.disconnect();
    if (!isMountedRef.current || !isOpenRef.current) {
      stopHostMedia();
      return;
    }
    activeRoomIdRef.current = room.id;
    isHostRef.current = hosting;
    setActiveRoom(room);
    setIsHost(hosting);
    setViewMode('room');
    setComments([]);
    setLikes(0);
    setViewerCount(room.viewerCount || 0);
    setFilterWarning(null);

    const handle = await connectToLiveRoomSocket({
      roomId: room.id,
      viewerName: currentUser?.displayName || 'JoyEarn Viewer',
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
            icon: msg.gift.split(' ')[0] || '🎁',
            name: msg.gift,
            cost: 0,
            sender: msg.user,
          });
          window.setTimeout(() => {
            setActiveGiftBurst((prev) => (prev?.id === giftId ? null : prev));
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
      },
    });
    wsHandleRef.current = handle;
  };

  const handleStartLiveBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (startingRoom) return;
    const authCheck = await ensureAuthenticatedFirebaseUser(currentUser?.uid, 'host a live room');
    if (!authCheck.ok || !authCheck.user) {
      setFilterWarning(authCheck.error || 'Please sign in to your JoyEarn account to host a live room.');
      onOpenAuth?.();
      return;
    }
    const cleanTitle = hostTitle.trim();
    if (cleanTitle.length < 3) {
      setFilterWarning('Enter a short live stream title (at least 3 characters).');
      return;
    }
    if (containsInappropriateWords(cleanTitle)) {
      warning();
      setFilterWarning('Please keep live room titles family-friendly.');
      return;
    }

    setStartingRoom(true);
    setFilterWarning(null);
    setCameraStatusMsg(null);
    let joinedHostedRoom = false;
    try {
      // Request local host camera/mic preview when supported; gracefully fall back to audio/studio banner if denied
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        try {
          const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          if (!isMountedRef.current || !isOpenRef.current) {
            stopMediaStreamSafely(media);
            return;
          }
          hostStreamRef.current = media;
          setHostStream(media);
        } catch {
          if (!isMountedRef.current || !isOpenRef.current) return;
          setCameraStatusMsg('Camera preview unavailable — hosting audio/chat room.');
        }
      }

      const created = await startLiveStreamRoom(cleanTitle, hostCategory);
      if (!isMountedRef.current || !isOpenRef.current) {
        stopHostMedia();
        if (created.ok && created.room?.id) {
          void endLiveStreamRoom(created.room.id).catch(() => false);
        }
        return;
      }
      if (!created.ok || !created.room) {
        stopHostMedia();
        setFilterWarning(
          created.error || 'Live broadcast server is unavailable on this static build.'
        );
        return;
      }

      soundService.playFanfare();
      success();
      setShowGoLiveForm(false);
      setHostTitle('');
      joinedHostedRoom = true;
      await joinRoom(created.room, true);
    } catch {
      if (!joinedHostedRoom) {
        stopHostMedia();
      }
      if (isMountedRef.current) {
        setFilterWarning('Unable to start live broadcast right now. Please try again.');
      }
    } finally {
      if (isMountedRef.current) {
        setStartingRoom(false);
      }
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
    if (wsState === 'connected' && wsHandleRef.current) {
      wsHandleRef.current.sendLike();
    } else {
      setLikes((l) => l + 1);
      triggerFloatingHeart();
    }
  };

  const handleSendComment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = commentText.trim();
    if (!clean) return;

    if (containsInappropriateWords(clean)) {
      warning();
      setFilterWarning('Please use polite, respectful language in live chat.');
      window.setTimeout(() => setFilterWarning(null), 3500);
      return;
    }

    void ensureAuthenticatedFirebaseUser(currentUser?.uid, 'chat in live rooms').then((authCheck) => {
      if (!authCheck.ok || !authCheck.user) {
        setFilterWarning(authCheck.error || 'Please sign in to your JoyEarn account to chat.');
        onOpenAuth?.();
        return;
      }
      if (wsState !== 'connected' || !wsHandleRef.current?.sendChat(clean)) {
        setFilterWarning('Live chat server is disconnected. Chat requires an active live session.');
        window.setTimeout(() => setFilterWarning(null), 3500);
        return;
      }
      setCommentText('');
      soundService.playClick();
    });
  };

  const handleReportComment = async (comment: LiveChatMessage) => {
    warning();
    setReportedId(comment.id);
    await submitContentReport(
      'chat_message',
      comment.id,
      comment.text,
      'Live stream comment safety report'
    );
    window.setTimeout(() => setReportedId(null), 3000);
  };

  const handleReportHost = async () => {
    if (!activeRoom) return;
    warning();
    setReportedHost(true);
    await submitContentReport(
      'video',
      activeRoom.id,
      activeRoom.title,
      `Live host report for ${activeRoom.hostName}`
    );
  };

  const handleBlockHost = () => {
    if (!activeRoom) return;
    warning();
    blockCreator(activeRoom.hostUid);
    setBlockedHostUids((prev) => new Set(prev).add(activeRoom.hostUid));
    void leaveActiveRoom(false);
    void loadRooms();
  };

  const handleSendGift = (giftName: string, cost: number, icon: string) => {
    if (wsState !== 'connected' || !wsHandleRef.current) {
      setFilterWarning('Gifts can only be sent while connected to a live room.');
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
      const spendResult = onSpendPoints(cost);
      if (spendResult === false) return;
    }
    soundService.playCoin();
    success();
    const sent = wsHandleRef.current.sendGift(`${icon} ${giftName}`);
    if (sent) {
      const giftId = Date.now();
      setActiveGiftBurst({
        id: giftId,
        icon,
        name: giftName,
        cost,
        sender: currentUser?.displayName || 'You',
      });
      window.setTimeout(() => {
        setActiveGiftBurst((prev) => (prev?.id === giftId ? null : prev));
      }, 2400);
    }
  };

  const handleCloseModal = () => {
    void leaveActiveRoom(true).finally(() => {
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md">
      <div className="w-full max-w-md h-[92vh] bg-[#0a0a0e] text-white rounded-3xl overflow-hidden flex flex-col relative shadow-2xl border border-purple-500/30">
        {viewMode === 'lobby' ? (
          <>
            {/* Lobby Header */}
            <div className="p-4 bg-gradient-to-r from-pink-600/25 via-purple-700/25 to-black border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/25">
                  <Radio className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div>
                  <h2 className="font-black text-sm tracking-tight text-white">
                    {seniorMode ? 'لائیو تفریحی کمرے' : 'JoyEarn Live Studio'}
                  </h2>
                  <p className="text-[11px] text-purple-200/80">
                    Real-time Live Rooms • Zero simulated viewers
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={loadRooms}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
                  aria-label="Refresh live rooms"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingRooms ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
                  aria-label="Close live studio"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {filterWarning && (
              <div className="mx-4 mt-3 bg-amber-500 text-slate-950 text-xs px-3 py-2 rounded-xl font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{filterWarning}</span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Go Live Action Banner */}
              <div className="rounded-2xl p-4 bg-gradient-to-br from-pink-600/20 via-purple-600/20 to-slate-900 border border-pink-500/30 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-white">Host a Live Comedy or Talent Room</h3>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Go live with your camera or mic and connect with real viewers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGoLiveForm((v) => !v)}
                    className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#ff1b8d] to-purple-600 text-white text-xs font-black shadow-lg shrink-0 flex items-center gap-1.5"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{showGoLiveForm ? 'Hide' : 'Go Live Now'}</span>
                  </button>
                </div>

                {showGoLiveForm && (
                  <form onSubmit={handleStartLiveBroadcast} className="space-y-2.5 pt-2 border-t border-white/10">
                    <input
                      type="text"
                      maxLength={80}
                      value={hostTitle}
                      onChange={(e) => setHostTitle(e.target.value)}
                      placeholder="Stream title (e.g. Desi Standup & Q&A)..."
                      className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-pink-500"
                    />
                    <select
                      value={hostCategory}
                      onChange={(e) => setHostCategory(e.target.value)}
                      className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs font-bold text-white outline-none focus:border-pink-500"
                    >
                      {FUNNY_ENTERTAINMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-slate-900 text-white">
                          {cat}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={startingRoom}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-black flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>{startingRoom ? 'Starting Room...' : 'Start Live Broadcast'}</span>
                    </button>
                  </form>
                )}
              </div>

              {/* Active Broadcasters List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                    Active Broadcasters ({rooms.length})
                  </h4>
                </div>

                {loadingRooms ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    Checking live broadcasters...
                  </div>
                ) : rooms.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center space-y-2">
                    <Radio className="w-8 h-8 text-pink-400/70 mx-auto" />
                    <p className="text-xs font-black text-white">No Active Live Broadcasts Right Now</p>
                    <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                      Only real active broadcasts are shown here. Tap Go Live Now above to start a room!
                    </p>
                  </div>
                ) : (
                  rooms.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => void joinRoom(room, currentUser?.uid === room.hostUid)}
                      className="w-full rounded-2xl p-3 bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between gap-3 text-left transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 p-0.5 shrink-0">
                          <div className="w-full h-full rounded-[14px] bg-black flex items-center justify-center overflow-hidden">
                            {room.hostPhotoURL ? (
                              <img
                                src={room.hostPhotoURL}
                                alt={room.hostName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-sm font-black text-pink-400">
                                {room.hostName.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-black uppercase">
                              LIVE
                            </span>
                            <span className="text-[10px] text-purple-300 font-bold truncate">
                              {room.category}
                            </span>
                          </div>
                          <p className="text-xs font-black text-white truncate mt-0.5">{room.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">{room.hostName}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 border border-white/10 text-[10px] font-bold text-pink-200 tabular-nums">
                          <Users className="w-3 h-3" />
                          <span>{room.viewerCount}</span>
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Active Live Stream Stage */}
            <div className="relative flex-1 bg-gradient-to-b from-purple-950/60 via-[#0a0a0e] to-black flex flex-col justify-between p-4 overflow-hidden">
              {isHost && hostStream && !camOff && (
                <video
                  ref={hostVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85 pointer-events-none" />

              {/* Top Bar */}
              <div className="relative z-10 flex items-center justify-between gap-2 bg-black/60 backdrop-blur-md p-2 rounded-2xl border border-white/10">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => void leaveActiveRoom(true)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
                    aria-label="Back to live lobby"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <div className="text-xs font-black flex items-center gap-1.5">
                      <span className="truncate">{activeRoom?.hostName || 'Host'}</span>
                      <span className="px-1.5 py-0.2 bg-rose-600 text-white text-[9px] font-black rounded-md">
                        LIVE
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-300 flex items-center gap-1.5 tabular-nums">
                      <Users className="w-3 h-3 text-pink-400" />
                      <span>{viewerCount} watching</span>
                      <span>•</span>
                      <span className="truncate text-purple-300">{activeRoom?.category}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isHost && (
                    <>
                      <button
                        type="button"
                        onClick={handleReportHost}
                        title="Report room"
                        aria-label="Report live room"
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-600/40 flex items-center justify-center text-rose-300"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleBlockHost}
                        title="Block host"
                        aria-label="Block live host"
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-600/40 flex items-center justify-center text-slate-300"
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                    title="Close"
                    aria-label="Close live stream"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Honest Connection Status Banner */}
              {wsState === 'offline_unavailable' && (
                <div className="relative z-20 mt-2 bg-slate-900/95 border border-amber-500/40 text-amber-200 text-[11px] px-3 py-2 rounded-xl font-semibold flex items-center gap-2">
                  <WifiOff className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>
                    Real-time WebSocket stream server unavailable in static mode. Live chat &amp; viewer sync pause safely without fake messages.
                  </span>
                </div>
              )}

              {cameraStatusMsg && (
                <div className="relative z-20 mt-2 bg-purple-950/90 border border-purple-500/40 text-purple-100 text-[11px] px-3 py-1.5 rounded-xl font-semibold">
                  {cameraStatusMsg}
                </div>
              )}

              {reportedHost && (
                <div className="relative z-20 mt-2 bg-rose-950/90 border border-rose-500/40 text-rose-100 text-[11px] px-3 py-1.5 rounded-xl font-bold">
                  Room reported for safety review.
                </div>
              )}

              {filterWarning && (
                <div className="relative z-20 mt-2 bg-amber-500 text-slate-950 text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-md">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{filterWarning}</span>
                </div>
              )}

              {/* Host Media Controls + Topic */}
              <div className="relative z-10 my-auto text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-black/55 backdrop-blur-md rounded-2xl border border-white/15 text-xs font-bold text-pink-200">
                  <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                  <span>{activeRoom?.title}</span>
                </div>

                {isHost && (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {hostStream && (
                      <>
                        <button
                          type="button"
                          onClick={handleToggleMic}
                          className="px-3 py-1.5 rounded-full bg-black/60 border border-white/15 text-xs font-bold flex items-center gap-1"
                        >
                          {micMuted ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5 text-emerald-400" />}
                          <span>{micMuted ? 'Unmute' : 'Mic On'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleCam}
                          className="px-3 py-1.5 rounded-full bg-black/60 border border-white/15 text-xs font-bold flex items-center gap-1"
                        >
                          {camOff ? <VideoOff className="w-3.5 h-3.5 text-rose-400" /> : <Video className="w-3.5 h-3.5 text-emerald-400" />}
                          <span>{camOff ? 'Cam Off' : 'Cam On'}</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => void leaveActiveRoom(true)}
                      className="px-3 py-1.5 rounded-full bg-rose-600/90 hover:bg-rose-600 border border-rose-400/40 text-xs font-black text-white flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{seniorMode ? 'براڈکاسٹ بند کریں' : 'End Live'}</span>
                    </button>
                  </div>
                )}

                <AnimatePresence>
                  {activeGiftBurst && (
                    <motion.div
                      key={activeGiftBurst.id}
                      initial={{ opacity: 0, scale: 0.75, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -14 }}
                      transition={{ duration: 0.25 }}
                      className="mx-auto max-w-xs px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-600/90 to-purple-600/90 text-white font-black text-xs shadow-xl border border-white/30 flex items-center justify-center gap-2"
                    >
                      <span className="text-xl">{activeGiftBurst.icon}</span>
                      <span>
                        {activeGiftBurst.sender} sent {activeGiftBurst.name}
                        {activeGiftBurst.cost > 0 ? ` (-${activeGiftBurst.cost} Pts)` : ''}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Flying Hearts */}
              {flyingHearts.map((h) => (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0.95, y: 0, scale: 0.9 }}
                  animate={{ opacity: 0, y: -90, scale: 1.25 }}
                  transition={{ duration: 1.15, ease: 'easeOut' }}
                  style={{ left: `${h.left}%` }}
                  className="absolute bottom-20 text-rose-500 text-xl pointer-events-none"
                >
                  ❤️
                </motion.div>
              ))}

              {/* Real Moderated Chat Stream */}
              <div className="relative z-10 space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <div className="bg-black/45 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-center space-y-1">
                    <p className="text-xs text-slate-200 font-bold">
                      {seniorMode ? 'لائیو چیٹ میں ابھی کوئی پیغام نہیں ہے' : 'No live messages yet'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Say hello when viewers join this room!
                    </p>
                  </div>
                ) : (
                  comments.slice(-8).map((c) => (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className={`text-xs p-2 rounded-xl backdrop-blur-md leading-relaxed flex items-center justify-between group ${
                        c.gift
                          ? 'bg-gradient-to-r from-pink-600/35 to-purple-600/35 border border-pink-400/40 text-pink-100'
                          : 'bg-black/50 border border-white/10 text-white'
                      }`}
                    >
                      <div className="min-w-0 break-words">
                        <span className="font-extrabold text-pink-400 mr-1.5">{c.user}:</span>
                        <span>{c.text}</span>
                      </div>
                      {c.uid !== currentUser?.uid && (
                        <button
                          type="button"
                          onClick={() => handleReportComment(c)}
                          className="opacity-70 sm:opacity-0 group-hover:opacity-100 text-[9px] text-rose-400 hover:text-rose-300 flex items-center gap-0.5 ml-2 shrink-0"
                        >
                          <Flag className="w-2.5 h-2.5" />
                          <span>{reportedId === c.id ? 'Reported' : 'Report'}</span>
                        </button>
                      )}
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Live Interaction Footer */}
            <div className="p-3 bg-slate-950 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => handleSendGift('Rose', 20, '🌹')}
                  className="px-2.5 py-1 bg-white/10 hover:bg-white/15 rounded-xl flex items-center gap-1 border border-white/10 shrink-0"
                >
                  <span>🌹</span>
                  <span>Rose (20p)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSendGift('Star', 50, '⭐')}
                  className="px-2.5 py-1 bg-white/10 hover:bg-white/15 rounded-xl flex items-center gap-1 border border-white/10 shrink-0"
                >
                  <span>⭐</span>
                  <span>Star (50p)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSendGift('Crown', 100, '👑')}
                  className="px-2.5 py-1 bg-white/10 hover:bg-white/15 rounded-xl flex items-center gap-1 border border-white/10 shrink-0"
                >
                  <span>👑</span>
                  <span>Crown (100p)</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <form
                  onSubmit={handleSendComment}
                  className="flex-1 flex items-center bg-white/10 rounded-2xl px-3 py-1.5 border border-white/10"
                >
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={seniorMode ? 'لائیو چیٹ میں لکھیں...' : 'Chat live...'}
                    maxLength={140}
                    className="w-full bg-transparent text-xs text-white placeholder-slate-400 outline-none"
                  />
                  <button type="submit" className="text-pink-400 hover:text-pink-300 ml-1" aria-label="Send live chat">
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                <button
                  type="button"
                  onClick={handleLike}
                  className="w-10 h-10 rounded-2xl bg-gradient-to-r from-[#ff1b8d] to-purple-600 active:scale-95 text-white flex items-center justify-center shadow-lg transition-transform relative"
                  title="Send heart"
                  aria-label="Send heart"
                >
                  <Heart className="w-5 h-5 fill-current" />
                  {likes > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-yellow-400 text-slate-950 text-[9px] font-black px-1.5 rounded-full shadow-xs">
                      {likes}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

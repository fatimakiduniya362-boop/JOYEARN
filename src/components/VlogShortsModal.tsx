import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Upload,
  Heart,
  Music,
  Plus,
  CheckCircle2,
  Flag,
  Camera,
  Video
} from 'lucide-react';
import { soundService } from '../services/soundService';
import { useHaptics } from '../hooks/useHaptics';
import { VideoThumbnail } from './VideoThumbnail';
import { submitContentReport } from '../services/firestoreService';
import { validateSelectedMediaFile } from '../services/cameraPermissionService';
import { submitVlog, VlogCategory, VlogItem } from '../services/vlogService';
import { adMobManager } from '../services/adMobService';
import { AppUser } from '../types';

interface VlogShortsModalProps {
  isOpen: boolean;
  onClose: () => void;
  seniorMode?: boolean;
  onOpenLiveCamera?: () => void;
  currentUser?: AppUser | null;
  onOpenAuth?: () => void;
  onVlogPublished?: (vlog: VlogItem) => void;
}

const CATEGORY_MAP: Record<string, VlogCategory> = {
  Science: 'learning',
  Math: 'learning',
  Geography: 'travel',
  Urdu: 'learning',
};

export const VlogShortsModal: React.FC<VlogShortsModalProps> = ({
  isOpen,
  onClose,
  seniorMode = false,
  onOpenLiveCamera,
  currentUser,
  onOpenAuth,
  onVlogPublished,
}) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'upload'>('feed');
  const [likes, setLikes] = useState<Record<string, number>>({
    vlog1: 0,
    vlog2: 0
  });
  const [isLiked, setIsLiked] = useState<Record<string, boolean>>({});
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Science');
  const [selectedVideoName, setSelectedVideoName] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const { light, success, warning } = useHaptics();

  const cleanupPreview = () => {
    if (previewVideoRef.current) {
      try {
        previewVideoRef.current.pause();
        previewVideoRef.current.removeAttribute('src');
        previewVideoRef.current.load();
      } catch {}
    }
    if (previewUrl && previewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch {}
    }
    setPreviewUrl(null);
  };

  useEffect(() => {
    if (!isOpen) {
      cleanupPreview();
      setSelectedFile(null);
      setSelectedVideoName(null);
      setIsUploading(false);
      setUploadProgress(0);
      setUploadError(null);
      setUploadSuccess(false);
    }
    return () => {
      cleanupPreview();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleReportVlog = async (id: string, title: string) => {
    warning();
    setReportedIds((prev) => ({ ...prev, [id]: true }));
    await submitContentReport('video', id, title, 'Vlog shorts safety report');
  };

  const toggleLike = (id: string) => {
    soundService.playClick();
    light();
    setIsLiked((prev) => {
      const next = !prev[id];
      setLikes((l) => ({ ...l, [id]: (l[id] || 0) + (next ? 1 : -1) }));
      return { ...prev, [id]: next };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validation = validateSelectedMediaFile(file, 'video', 50);
    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid video file.');
      setSelectedVideoName(null);
      setSelectedFile(null);
      cleanupPreview();
      return;
    }
    cleanupPreview();
    setUploadError(null);
    setSelectedFile(file);
    setSelectedVideoName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    if (!uploadTitle.trim()) {
      setUploadTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').slice(0, 80));
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) return;
    if (!uploadTitle.trim() || !selectedFile) {
      setUploadError('Please select a valid video file and enter a title.');
      return;
    }
    if (!currentUser || !currentUser.uid || currentUser.uid === 'guest') {
      setUploadError('Please sign in with Google before publishing a video.');
      onOpenAuth?.();
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(5);
    adMobManager.setWorkflowBusy('upload', true);

    try {
      const res = await submitVlog({
        uid: currentUser.uid,
        creatorName: currentUser.displayName || 'JoyEarn Creator',
        creatorPhotoURL: currentUser.photoURL || '',
        title: uploadTitle.trim(),
        description: uploadTitle.trim(),
        category: CATEGORY_MAP[uploadCategory] || 'learning',
        videoType: 'upload',
        videoBlob: selectedFile,
        isShort: true,
        fileSizeMb: Number((selectedFile.size / (1024 * 1024)).toFixed(2)),
        onUploadProgress: (pct) => setUploadProgress(pct),
      });

      if (!res.success || !res.vlog) {
        warning();
        setUploadError(res.error || 'Upload failed. Please check your connection and try again.');
        setIsUploading(false);
        return;
      }

      soundService.playFanfare();
      success();
      setUploadProgress(100);
      setUploadSuccess(true);
      onVlogPublished?.(res.vlog);
      setTimeout(() => {
        setUploadSuccess(false);
        setIsUploading(false);
        cleanupPreview();
        setSelectedFile(null);
        setSelectedVideoName(null);
        setActiveTab('feed');
        setUploadTitle('');
      }, 1500);
    } catch (err: any) {
      warning();
      setUploadError(err?.message || 'Upload failed. Please try again.');
      setIsUploading(false);
    } finally {
      adMobManager.setWorkflowBusy('upload', false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md h-[90vh] bg-slate-900 text-white rounded-3xl overflow-hidden flex flex-col relative shadow-2xl border border-slate-800">
        {/* Header */}
        <div className="p-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎬</span>
            <span className="font-black text-sm text-white">
              {seniorMode ? 'تعلیمی وی لاگز اور مائیکرو ویڈیوز' : 'Educational Vlogs & Shorts'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenLiveCamera && (
              <button
                onClick={() => {
                  soundService.playClick();
                  onOpenLiveCamera();
                }}
                className="px-2.5 py-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 text-white text-xs font-black rounded-xl flex items-center gap-1 tap-bounce shadow-xs"
                title="Record with Live Camera"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{seniorMode ? 'کیمرہ' : 'Camera'}</span>
              </button>
            )}
            <button
              onClick={() => setActiveTab(activeTab === 'feed' ? 'upload' : 'feed')}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{activeTab === 'feed' ? 'Upload' : 'Watch'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'feed' && (
            <div className="space-y-4">
              {/* Vlog Item 1 */}
              <div className="bg-slate-950 rounded-2xl border border-slate-800 p-3.5 space-y-3">
                <div className="relative rounded-xl overflow-hidden">
                  <VideoThumbnail
                    videoUrl="https://www.youtube-nocookie.com/embed/fJ9rUzIMcZQ"
                    title="Why Saturn Has Rings"
                    duration="1:00"
                    showPlayIcon
                  />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-xs pointer-events-none">
                    <span className="font-extrabold text-amber-300 drop-shadow-md">Why Saturn Has Rings (60s)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-black">
                      🔭
                    </div>
                    <div>
                      <div className="text-xs font-black">CosmoScience Hub</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Music className="w-2.5 h-2.5" />
                        <span>Ambient Study Beats</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleReportVlog('vlog1', 'Why Saturn Has Rings')}
                      className={`text-[11px] flex items-center gap-1 font-bold px-2 py-0.5 rounded-lg border transition-colors ${
                        reportedIds.vlog1
                          ? 'bg-rose-900/60 text-rose-300 border-rose-600'
                          : 'border-slate-700 text-slate-400 hover:text-rose-400'
                      }`}
                      title="Report video"
                    >
                      <Flag className="w-3 h-3" />
                      <span>{reportedIds.vlog1 ? 'Reported' : 'Report'}</span>
                    </button>
                    <button
                      onClick={() => toggleLike('vlog1')}
                      className={`flex items-center gap-1 text-xs font-bold ${
                        isLiked.vlog1 ? 'text-rose-500' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked.vlog1 ? 'fill-current' : ''}`} />
                      <span>{likes.vlog1}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Vlog Item 2 */}
              <div className="bg-slate-950 rounded-2xl border border-slate-800 p-3.5 space-y-3">
                <div className="relative rounded-xl overflow-hidden">
                  <VideoThumbnail
                    videoUrl="https://www.youtube-nocookie.com/embed/kJQP7kiw5Fk"
                    title="Mental Math Trick for 2-Digit Multiplication"
                    duration="0:45"
                    showPlayIcon
                  />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-xs pointer-events-none">
                    <span className="font-extrabold text-amber-300 drop-shadow-md">Mental Math Trick for 2-Digit Multiplication</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-black">
                      📐
                    </div>
                    <div>
                      <div className="text-xs font-black">MathGenius PK</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Music className="w-2.5 h-2.5" />
                        <span>Lo-Fi Chill Focus</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleReportVlog('vlog2', 'Mental Math Trick for 2-Digit Multiplication')}
                      className={`text-[11px] flex items-center gap-1 font-bold px-2 py-0.5 rounded-lg border transition-colors ${
                        reportedIds.vlog2
                          ? 'bg-rose-900/60 text-rose-300 border-rose-600'
                          : 'border-slate-700 text-slate-400 hover:text-rose-400'
                      }`}
                      title="Report video"
                    >
                      <Flag className="w-3 h-3" />
                      <span>{reportedIds.vlog2 ? 'Reported' : 'Report'}</span>
                    </button>
                    <button
                      onClick={() => toggleLike('vlog2')}
                      className={`flex items-center gap-1 text-xs font-bold ${
                        isLiked.vlog2 ? 'text-rose-500' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked.vlog2 ? 'fill-current' : ''}`} />
                      <span>{likes.vlog2}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              {onOpenLiveCamera && (
                <div
                  onClick={() => {
                    soundService.playClick();
                    onOpenLiveCamera();
                  }}
                  className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 rounded-2xl p-4 text-center cursor-pointer tap-bounce shadow-md hover:opacity-95 transition-all border border-pink-400/40"
                >
                  <Video className="w-8 h-8 text-white mx-auto mb-1.5 animate-pulse" />
                  <div className="text-xs font-black text-white">
                    {seniorMode ? 'کیمرہ کھولیں اور لائیو ویڈیو بنائیں' : 'Open Camera & Record Live Video'}
                  </div>
                  <div className="text-[10px] text-pink-100 mt-0.5">
                    {seniorMode ? '۶۰ سیکنڈ تک ویڈیو ریکارڈ کریں اور شیئر کریں' : 'Record up to 60s educational vlog with live camera'}
                  </div>
                </div>
              )}

              <form onSubmit={handleUpload} className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {previewUrl && (
                  <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-800">
                    <video
                      ref={previewVideoRef}
                      src={previewUrl}
                      controls
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-700 rounded-2xl p-5 text-center space-y-2 hover:border-rose-500 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-7 h-7 text-rose-500 mx-auto" />
                  <div className="text-xs font-black text-white">
                    {selectedVideoName || 'Select Existing Educational Video File'}
                  </div>
                  <div className="text-[10px] text-slate-400">MP4, WebM, MOV up to 60 seconds (Max 50MB)</div>
                </button>
                {isUploading && (
                  <div className="p-2.5 bg-slate-950 border border-pink-500/40 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-pink-300">
                      <span>Uploading video...</span>
                      <span className="tabular-nums">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-500 transition-all duration-200"
                        style={{ width: `${Math.max(4, uploadProgress)}%` }}
                      />
                    </div>
                  </div>
                )}
                {uploadError && (
                  <div className="p-2.5 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-300 font-bold">
                    {uploadError}
                  </div>
                )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Vlog Title / Topic</label>
                <input
                  type="text"
                  disabled={isUploading}
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g., Quick Mental Math or Science Fact"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Category</label>
                <select
                  disabled={isUploading}
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="Science">Science & Nature</option>
                  <option value="Math">Math & Logic</option>
                  <option value="Geography">World Geography</option>
                  <option value="Urdu">Urdu Literature & Poetry</option>
                </select>
              </div>

              {uploadSuccess ? (
                <div className="p-3 bg-emerald-500/20 border border-emerald-500 rounded-xl flex items-center justify-center gap-2 text-xs text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Your vlog has been uploaded successfully.</span>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={isUploading}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl shadow-md transition-colors disabled:opacity-50"
                >
                  {isUploading ? `Uploading ${uploadProgress}%` : uploadError ? 'Retry Upload' : 'Upload Video'}
                </button>
              )}
            </form>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

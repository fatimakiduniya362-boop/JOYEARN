import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';

interface MediaPostCarouselProps {
  photoUrls: string[];
  alt: string;
  className?: string;
}

export const MediaPostCarousel: React.FC<MediaPostCarouselProps> = ({
  photoUrls,
  alt,
  className = '',
}) => {
  const safePhotos = photoUrls.filter(Boolean);
  const [index, setIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  if (safePhotos.length === 0) return null;
  const activeIdx = Math.min(index, safePhotos.length - 1);
  const total = safePhotos.length;

  const goPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  };

  const goNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIndex((prev) => (prev + 1 < total ? prev + 1 : 0));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const activeUrl = safePhotos[activeIdx];
  const isVideoItem = (url: string) =>
    /#kind=video\b/i.test(url) ||
    /[?&]kind=video\b/i.test(url) ||
    /\.(mp4|mov|webm|3gp|mkv)(\?|#|$)/i.test(url);
  const cleanSrc = activeUrl.replace(/#kind=video$/i, '');
  const activeIsVideo = isVideoItem(activeUrl);

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-black select-none overflow-hidden ${className}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {activeIsVideo ? (
        <video
          key={cleanSrc}
          src={cleanSrc}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full object-contain bg-black"
        />
      ) : (
        <img
          src={cleanSrc}
          alt={`${alt || 'Post media'} (${activeIdx + 1} of ${total})`}
          loading="lazy"
          className="w-full h-full object-contain transition-opacity duration-200"
        />
      )}

      {total > 1 && (
        <>
          <div className="absolute top-16 right-3 z-20 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
            <Images className="w-3.5 h-3.5 text-pink-300" />
            <span>
              {activeIdx + 1} / {total}
            </span>
          </div>

          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-sm">
            {safePhotos.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                aria-label={`View photo ${dotIdx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(dotIdx);
                }}
                className={`h-1.5 rounded-full transition-all ${
                  dotIdx === activeIdx ? 'w-5 bg-pink-400' : 'w-1.5 bg-white/55'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

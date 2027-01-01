import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useI18n } from '../i18n';
import { en } from '../i18n/locales/en';

interface MarketLightboxProps {
  open: boolean;
  photos: string[];
  initialIndex: number;
  title: string;
  formattedPrice: string;
  isOwnListing: boolean;
  onClose: () => void;
  onChatSeller: () => void;
}

export const MarketLightbox: React.FC<MarketLightboxProps> = ({
  open,
  photos,
  initialIndex,
  title,
  formattedPrice,
  isOwnListing,
  onClose,
  onChatSeller,
}) => {
  const { t, fmt } = useI18n();
  const mk = { ...en.market!, ...(t.market || {}) } as Required<NonNullable<typeof t.market>>;
  const [index, setIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const touchStartXRef = useRef<number | null>(null);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(1);
  const panStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    if (!open) return;
    setIndex(Math.max(0, Math.min(initialIndex, Math.max(0, photos.length - 1))));
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [open, initialIndex, photos.length]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && photos.length > 1) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
        setIndex((prev) => (prev + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
        setIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, photos.length, onClose]);

  if (!open || photos.length === 0) return null;

  const goPrev = () => {
    if (photos.length <= 1) return;
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const goNext = () => {
    if (photos.length <= 1) return;
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setIndex((prev) => (prev + 1) % photos.length);
  };

  const toggleZoom = () => {
    if (scale > 1.05) {
      setScale(1);
      setOffset({ x: 0, y: 0 });
    } else {
      setScale(2.2);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartScaleRef.current = scale;
      touchStartXRef.current = null;
      return;
    }

    if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        toggleZoom();
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      if (scale > 1.05) {
        panStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          ox: offset.x,
          oy: offset.y,
        };
      } else {
        touchStartXRef.current = e.touches[0].clientX;
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextScale = Math.max(1, Math.min(4, (dist / pinchStartDistRef.current) * pinchStartScaleRef.current));
      setScale(nextScale);
      if (nextScale <= 1.02) {
        setOffset({ x: 0, y: 0 });
      }
      return;
    }
    if (e.touches.length === 1 && panStartRef.current && scale > 1.05) {
      const dx = e.touches[0].clientX - panStartRef.current.x;
      const dy = e.touches[0].clientY - panStartRef.current.y;
      setOffset({
        x: Math.max(-220, Math.min(220, panStartRef.current.ox + dx)),
        y: Math.max(-220, Math.min(220, panStartRef.current.oy + dy)),
      });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    pinchStartDistRef.current = null;
    panStartRef.current = null;
    if (touchStartXRef.current !== null && e.changedTouches.length === 1 && scale <= 1.05) {
      const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
      if (deltaX < -45) {
        goNext();
      } else if (deltaX > 45) {
        goPrev();
      }
    }
    touchStartXRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const next = Math.max(1, Math.min(4, scale + (e.deltaY < 0 ? 0.3 : -0.3)));
    setScale(next);
    if (next <= 1.02) setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black flex flex-col select-none"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Top Bar: X + "2 dari 3" + Zoom button */}
      <div className="shrink-0 pt-safe px-4 py-3 flex items-center justify-between gap-2 bg-transparent jivlaw-transparent-bar z-10">
        <button
          type="button"
          onClick={onClose}
          aria-label={mk.lightboxClosePhotoAria || t.common.close}
          className="min-h-[44px] min-w-[44px] rounded-full bg-white/10 text-white flex items-center justify-center active:scale-95 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <span className="text-sm font-semibold text-white tabular-nums">
          {fmt(mk.lightboxIndexOfTotal || '{current} / {total}', {
            current: index + 1,
            total: photos.length,
          })}
        </span>

        <button
          type="button"
          onClick={toggleZoom}
          aria-label={
            scale > 1.05
              ? mk.lightboxZoomOutAria
              : mk.lightboxZoomInAria
          }
          className="min-h-[44px] min-w-[44px] rounded-full bg-white/10 text-white flex items-center justify-center active:scale-95 transition"
        >
          {scale > 1.05 ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Zoomable & Swipeable Canvas */}
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden touch-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <img
          src={photos[index]}
          alt={`${title} (${index + 1})`}
          draggable={false}
          onDoubleClick={toggleZoom}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
          }}
          className="max-w-full max-h-full object-contain transition-transform duration-100 ease-out"
        />

        {photos.length > 1 && scale <= 1.05 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={t.common.back}
              className="hidden sm:flex absolute start-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 border border-white/20 text-white items-center justify-center hover:bg-black/80"
            >
              <ChevronLeft className="w-6 h-6 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={t.splash.nextBtn}
              className="hidden sm:flex absolute end-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 border border-white/20 text-white items-center justify-center hover:bg-black/80"
            >
              <ChevronRight className="w-6 h-6 rtl:rotate-180" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Bar: Product Name, Price, Chat Seller */}
      <div className="shrink-0 pb-safe px-4 py-3.5 bg-transparent jivlaw-transparent-bar border-t border-white/10 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-white truncate">{title}</p>
          <p className="text-base font-extrabold text-cyan-300 tabular-nums truncate">
            {formattedPrice}
          </p>
        </div>

        {!isOwnListing && (
          <button
            type="button"
            onClick={onChatSeller}
            className="min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center gap-1.5 shrink-0 active:scale-95 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{mk.chatSellerBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
};

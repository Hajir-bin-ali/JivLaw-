import React, { useEffect, useRef, useState } from 'react';
import {
  resolveRealAvatarUrl,
  resolveSenderInitials,
  resolveSenderNickname,
  resolveSenderUsername,
} from '../utils/giftPresentation';

interface GiftIconWithSenderIdentityProps {
  iconNode: React.ReactNode;
  giftIdentityNode?: React.ReactNode;
  senderName: string;
  senderUsername?: string;
  senderAvatar?: string;
  onSelectSender?: () => void;
  align?: 'start' | 'center';
  layout?: 'horizontal' | 'stacked';
  comboCount?: number;
  comboPulseSeq?: number;
}

/**
 * Shared Universal Gift + Sender Identity Lockup:
 * - `layout="horizontal"`: Strict TikTok LIVE notification order left-to-right:
 *   Foto Profil -> Nama -> @username -> Gambar Hadiah -> Combo (×2, ×3, ...; hidden on first send).
 * - Zero box/card/circle background behind the gift image.
 * - Preserves stacked `align="start"` / `align="center"` for top-perimeter 3D & fullscreen special gift banners.
 */
export const GiftIconWithSenderIdentity: React.FC<GiftIconWithSenderIdentityProps> = ({
  iconNode,
  giftIdentityNode,
  senderName,
  senderUsername,
  senderAvatar,
  onSelectSender,
  align = 'start',
  layout = 'stacked',
  comboCount,
  comboPulseSeq,
}) => {
  const nickname = resolveSenderNickname(senderName, senderUsername, 'Pengirim');
  const cleanHandle = resolveSenderUsername(senderUsername, nickname);
  const resolvedAvatar = resolveRealAvatarUrl(senderAvatar);
  const [imgFailed, setImgFailed] = useState(false);

  const iconWrapperRef = useRef<HTMLDivElement | null>(null);
  const comboBadgeRef = useRef<HTMLSpanElement | null>(null);
  const iconAnimRef = useRef<Animation | null>(null);
  const badgeAnimRef = useRef<Animation | null>(null);
  const prevPulseSeqRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedAvatar]);

  useEffect(() => {
    if (comboPulseSeq === undefined) {
      prevPulseSeqRef.current = undefined;
      return;
    }
    const prevSeq = prevPulseSeqRef.current;
    prevPulseSeqRef.current = comboPulseSeq;
    // Skip initial mount slide-in; animate lightly on consecutive combo taps (2+)
    if (prevSeq === undefined && comboPulseSeq <= 1) return;
    if (prevSeq === comboPulseSeq) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    try {
      if (iconWrapperRef.current?.animate) {
        iconAnimRef.current?.cancel();
        iconAnimRef.current = iconWrapperRef.current.animate(
          [
            { transform: 'scale(1)', filter: 'brightness(1)' },
            { transform: 'scale(1.13)', filter: 'brightness(1.2)' },
            { transform: 'scale(1)', filter: 'brightness(1)' },
          ],
          { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }

      if (comboBadgeRef.current?.animate) {
        badgeAnimRef.current?.cancel();
        badgeAnimRef.current = comboBadgeRef.current.animate(
          [
            { opacity: 0.45, transform: 'translate3d(0, 7px, 0) scale(0.92)' },
            { opacity: 1, transform: 'translate3d(0, -1px, 0) scale(1.14)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          { duration: 210, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    } catch {
      // Ignore Web Animations API unavailability in constrained environments
    }
  }, [comboPulseSeq]);

  useEffect(() => {
    return () => {
      try {
        iconAnimRef.current?.cancel();
        badgeAnimRef.current?.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const showPhoto = Boolean(resolvedAvatar && !imgFailed);
  const resolvedComboCount =
    typeof comboCount === 'number' && Number.isFinite(comboCount) && comboCount >= 1
      ? Math.floor(comboCount)
      : 0;
  // First send shows NO number; consecutive taps display ×2, ×3, ×4, ...
  const showCombo = resolvedComboCount >= 2;

  if (layout === 'horizontal') {
    return (
      <div
        dir="ltr"
        className="inline-flex items-center gap-2 min-w-0 max-w-full select-none bg-transparent"
      >
        <button
          type="button"
          data-no-tap
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectSender?.();
          }}
          aria-label={`Buka profil ${nickname} (@${cleanHandle})`}
          className="pointer-events-auto inline-flex items-center gap-2 min-w-0 py-0.5 bg-transparent border-0 text-left cursor-pointer active:scale-95 transition-transform touch-manipulation min-h-[36px]"
        >
          {/* 1. Foto Profil (kiri) */}
          <span
            data-testid="live-gift-sender-avatar"
            className="w-8 h-8 rounded-full overflow-hidden border border-cyan-300/75 bg-slate-900/90 shadow-[0_2px_10px_rgba(0,0,0,0.75)] flex items-center justify-center shrink-0"
          >
            {showPhoto ? (
              <img
                src={resolvedAvatar}
                alt={nickname}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-[11px] font-extrabold text-cyan-100 tracking-tight">
                {resolveSenderInitials(nickname)}
              </span>
            )}
          </span>

          {/* 2. Identitas Pengguna Tersusun Vertikal: Baris 1 Nama Panggilan, Baris 2 @username */}
          <span className="flex flex-col items-start justify-center min-w-0 gap-0.5">
            <span
              data-testid="live-gift-sender-name"
              className="text-[13px] font-bold text-white leading-tight truncate max-w-[140px] sm:max-w-[175px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.96)]"
            >
              {nickname}
            </span>
            <span
              data-testid="live-gift-sender-username"
              className="text-[11px] font-medium text-cyan-200/95 leading-tight truncate max-w-[140px] sm:max-w-[175px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.96)]"
            >
              @{cleanHandle}
            </span>
          </span>
        </button>

        {/* 4. Gambar Hadiah (transparent, zero background/box) */}
        <div
          ref={iconWrapperRef}
          data-testid="live-gift-notification-image"
          className="relative flex items-center justify-center shrink-0 will-change-transform bg-transparent"
        >
          {iconNode}
        </div>

        {/* 5. Combo Counter (only when combo >= 2: ×2, ×3, ×4...) */}
        {showCombo && (
          <span
            ref={comboBadgeRef}
            data-testid="live-gift-combo-counter"
            className="combo-counter-text inline-flex items-baseline leading-none font-display font-black italic tabular-nums shrink-0 will-change-transform select-none"
          >
            <span className="text-sm sm:text-base text-cyan-300 mr-0.5">×</span>
            <span className="text-lg sm:text-xl bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              {resolvedComboCount}
            </span>
          </span>
        )}
      </div>
    );
  }

  if (align === 'center') {
    return (
      <div className="inline-flex flex-col items-center text-center gap-1.5 select-none min-w-0">
        {/* Row 1 (Center Axis): Transparent Gift Icon */}
        <div className="relative flex items-center justify-center shrink-0 bg-transparent">
          <div
            ref={iconWrapperRef}
            className="relative flex items-center justify-center will-change-transform bg-transparent"
          >
            {iconNode}
          </div>
        </div>

        {/* Row 2 (Center Axis): Gift Name ONLY + Futuristic Aurora Combo Counter */}
        {(giftIdentityNode || showCombo) && (
          <div className="flex items-center justify-center gap-2 min-w-0 max-w-full">
            {giftIdentityNode}
            {showCombo && (
              <span
                ref={comboBadgeRef}
                data-testid="live-gift-combo-counter"
                className="combo-counter-text inline-flex items-baseline leading-none font-display font-black italic tabular-nums shrink-0 will-change-transform select-none"
              >
                <span className="text-sm sm:text-base text-cyan-300 mr-0.5">×</span>
                <span className="text-lg sm:text-xl bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                  {resolvedComboCount}
                </span>
              </span>
            )}
          </div>
        )}

        {/* Row 3 (Center Axis): Clickable Sender Avatar + Horizontal Name + @username */}
        <button
          type="button"
          data-no-tap
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectSender?.();
          }}
          aria-label={`Buka profil ${nickname} (@${cleanHandle})`}
          className="pointer-events-auto inline-flex items-center justify-center gap-2 py-0.5 px-1 bg-transparent border-0 text-center cursor-pointer active:scale-95 transition-transform touch-manipulation min-h-[40px] max-w-full"
        >
          <span className="w-8 h-8 rounded-full overflow-hidden border border-cyan-300/75 bg-slate-900/90 shadow-[0_2px_10px_rgba(0,0,0,0.75)] flex items-center justify-center shrink-0">
            {showPhoto ? (
              <img
                src={resolvedAvatar}
                alt={nickname}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-[11px] font-extrabold text-cyan-100 tracking-tight">
                {resolveSenderInitials(nickname)}
              </span>
            )}
          </span>
          <span className="flex flex-col items-start justify-center min-w-0 text-left gap-0.5">
            <span className="text-xs font-bold text-white leading-tight truncate max-w-[155px] drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
              {nickname}
            </span>
            <span className="text-[11px] font-medium text-cyan-200/90 leading-tight truncate max-w-[155px] drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
              @{cleanHandle}
            </span>
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-1.5 select-none min-w-0">
      {/* Row 1: Gift Icon + Gift Name ONLY (strictly separated from sender identity) */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="shrink-0">{iconNode}</div>
        {giftIdentityNode}
        {showCombo && (
          <span
            ref={comboBadgeRef}
            data-testid="live-gift-combo-counter"
            className="combo-counter-text inline-flex items-baseline leading-none font-display font-black italic tabular-nums shrink-0 will-change-transform select-none"
          >
            <span className="text-xs sm:text-sm text-cyan-300 mr-0.5">×</span>
            <span className="text-base sm:text-lg bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              {resolvedComboCount}
            </span>
          </span>
        )}
      </div>

      {/* Row 2: Clickable Sender Avatar + Horizontal Name + @username */}
      <button
        type="button"
        data-no-tap
        onPointerDown={(e) => {
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSender?.();
        }}
        aria-label={`Buka profil ${nickname} (@${cleanHandle})`}
        className="pointer-events-auto inline-flex items-center gap-2 py-0.5 pr-1.5 bg-transparent border-0 text-start cursor-pointer active:scale-95 transition-transform touch-manipulation min-h-[40px] max-w-full"
      >
        <span className="w-8 h-8 rounded-full overflow-hidden border border-cyan-300/75 bg-slate-900/90 shadow-[0_2px_10px_rgba(0,0,0,0.75)] flex items-center justify-center shrink-0">
          {showPhoto ? (
            <img
              src={resolvedAvatar}
              alt={nickname}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[11px] font-extrabold text-cyan-100 tracking-tight">
              {resolveSenderInitials(nickname)}
            </span>
          )}
        </span>
        <span className="flex flex-col items-start justify-center min-w-0 gap-0.5">
          <span className="text-xs font-bold text-white leading-tight truncate max-w-[165px] drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
            {nickname}
          </span>
          <span className="text-[11px] font-medium text-cyan-200/90 leading-tight truncate max-w-[165px] drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
            @{cleanHandle}
          </span>
        </span>
      </button>
    </div>
  );
};

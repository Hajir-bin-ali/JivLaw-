import React, { useEffect, useRef, useState } from 'react';
import { JIVLO_TREASURE_CHEST_IMAGE_URL } from '../data/magicLexGifts';

interface LiveTreasureChestBadgeProps {
  chestId?: string;
  isActive?: boolean;
  remainingMs?: number;
  onClick: () => void;
}

function formatSmallChestClock(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Strictly decoupled small LIVE chest button (~50% smaller, 22px closed chest icon)
 * with MM:SS countdown timer attached directly onto the chest icon.
 * Shakes strictly ONCE at second 5 as a ready cue, and remains calm from second 4 to 0.
 */
export const LiveTreasureChestBadge: React.FC<LiveTreasureChestBadgeProps> = ({
  chestId = 'default',
  isActive = true,
  remainingMs = 0,
  onClick,
}) => {
  const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const clockLabel = formatSmallChestClock(remainingMs);
  const [shakingOnce, setShakingOnce] = useState(false);
  const shakenChestIdRef = useRef<string | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive || remainingSec <= 4) {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = null;
      }
      setShakingOnce(false);
      return;
    }

    if (remainingSec === 5 && shakenChestIdRef.current !== chestId) {
      shakenChestIdRef.current = chestId;
      setShakingOnce(true);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        shakeTimerRef.current = null;
        setShakingOnce(false);
      }, 450);
    }
  }, [chestId, isActive, remainingSec]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = null;
      }
    };
  }, []);

  return (
    <button
      type="button"
      data-no-tap
      data-testid="live-treasure-chest-badge"
      data-chest-badge-state="closed"
      data-shaking-once={shakingOnce ? 'true' : 'false'}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={`Buka Peti Hadiah Jivlo (${clockLabel})`}
      className="relative inline-flex items-center justify-center w-[28px] h-[25px] p-0 bg-transparent border-0 shadow-none rounded-none select-none focus-visible:outline-none"
    >
      <img
        src={JIVLO_TREASURE_CHEST_IMAGE_URL}
        alt="Peti Hadiah Jivlo"
        draggable={false}
        decoding="async"
        className={`w-[22px] h-[22px] object-contain select-none pointer-events-none drop-shadow-[0_2px_6px_rgba(34,211,238,0.65)] ${
          shakingOnce ? 'animate-chest-shake-once' : ''
        }`}
      />
      <span
        data-testid="live-treasure-chest-badge-timer"
        className={`pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 px-1 py-[1px] rounded bg-slate-950/90 border font-mono text-[8px] font-black leading-none tabular-nums tracking-tight whitespace-nowrap shadow-[0_1px_4px_rgba(0,0,0,0.95)] ${
          remainingSec === 5
            ? 'border-pink-400/85 text-pink-200'
            : 'border-cyan-300/75 text-cyan-100'
        }`}
      >
        {clockLabel}
      </span>
    </button>
  );
};

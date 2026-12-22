import React, { useId } from 'react';
import {
  JIVLO_TREASURE_CHEST_IMAGE_URL,
  TREASURE_CHEST_DESIGN_OPTIONS,
} from '../data/magicLexGifts';
import type { TreasureChestDesignId } from '../types/jivlaw';

interface TreasureChestArtProps {
  designId?: TreasureChestDesignId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'near' | 'xl';
  shaking?: boolean;
  shakeUrgency?: 'fast' | 'final';
  isOpening?: boolean;
  isOpened?: boolean;
  className?: string;
}

const SIZE_CLASS_MAP: Record<NonNullable<TreasureChestArtProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-11 h-11',
  md: 'w-16 h-16',
  lg: 'w-32 h-32',
  near: 'w-20 h-20 sm:w-[88px] sm:h-[88px]',
  xl: 'w-40 h-40 sm:w-44 sm:h-44',
};

// Outer front lid clipped ABOVE the horizontal 48.2% seam (folds back into rear hinge on open)
const LID_CLIP_POLYGON =
  'polygon(0% 0%, 100% 0%, 100% 48.2%, 65.5% 48.2%, 59% 37%, 50% 34%, 41% 37%, 34.5% 48.2%, 0% 48.2%)';

// Stationary lower base + central 5-point Star clasp (locked in place)
const BASE_CLIP_POLYGON =
  'polygon(0% 48.2%, 34.5% 48.2%, 41% 37%, 50% 34%, 59% 37%, 65.5% 48.2%, 100% 48.2%, 100% 100%, 0% 100%)';

/**
 * Single spectacular burst of Jivlo Rainbow Aurora Crystal Stars.
 * Tight 0-130ms launch spread ensures ONE unified eruption;
 * stars arc upward, fall naturally, scatter around the chest, and fade out smoothly.
 * Zero secondary/repeating explosions.
 */
const CRYSTAL_STAR_PARTICLES: {
  id: number;
  peakX: number;
  peakY: number;
  fallX: number;
  fallY: number;
  rot: number;
  dur: string;
  delay: string;
  sizePx: number;
}[] = [
  { id: 1, peakX: -62, peakY: -134, fallX: -124, fallY: 66, rot: -205, dur: '2200ms', delay: '20ms', sizePx: 30 },
  { id: 2, peakX: -38, peakY: -156, fallX: -92, fallY: 82, rot: -165, dur: '2350ms', delay: '40ms', sizePx: 34 },
  { id: 3, peakX: -14, peakY: -168, fallX: -54, fallY: 92, rot: 190, dur: '2450ms', delay: '10ms', sizePx: 36 },
  { id: 4, peakX: 14, peakY: -170, fallX: 56, fallY: 90, rot: -180, dur: '2420ms', delay: '30ms', sizePx: 36 },
  { id: 5, peakX: 40, peakY: -154, fallX: 96, fallY: 80, rot: 210, dur: '2320ms', delay: '50ms', sizePx: 33 },
  { id: 6, peakX: 64, peakY: -132, fallX: 128, fallY: 64, rot: 235, dur: '2180ms', delay: '25ms', sizePx: 30 },
  { id: 7, peakX: -78, peakY: -110, fallX: -146, fallY: 48, rot: -240, dur: '2050ms', delay: '65ms', sizePx: 26 },
  { id: 8, peakX: 78, peakY: -108, fallX: 148, fallY: 50, rot: 225, dur: '2080ms', delay: '70ms', sizePx: 26 },
  { id: 9, peakX: -28, peakY: -140, fallX: -108, fallY: 98, rot: -150, dur: '2480ms', delay: '80ms', sizePx: 29 },
  { id: 10, peakX: 28, peakY: -142, fallX: 106, fallY: 96, rot: 175, dur: '2500ms', delay: '85ms', sizePx: 29 },
  { id: 11, peakX: -52, peakY: -120, fallX: -76, fallY: 58, rot: -190, dur: '2120ms', delay: '95ms', sizePx: 25 },
  { id: 12, peakX: 50, peakY: -122, fallX: 78, fallY: 60, rot: 185, dur: '2140ms', delay: '100ms', sizePx: 27 },
  { id: 13, peakX: -8, peakY: -148, fallX: -32, fallY: 102, rot: -135, dur: '2540ms', delay: '55ms', sizePx: 28 },
  { id: 14, peakX: 8, peakY: -146, fallX: 34, fallY: 102, rot: 150, dur: '2520ms', delay: '60ms', sizePx: 28 },
  { id: 15, peakX: -68, peakY: -96, fallX: -118, fallY: 82, rot: -215, dur: '2260ms', delay: '110ms', sizePx: 24 },
  { id: 16, peakX: 66, peakY: -98, fallX: 118, fallY: 80, rot: 220, dur: '2280ms', delay: '115ms', sizePx: 24 },
  { id: 17, peakX: -46, peakY: -86, fallX: -66, fallY: 74, rot: -160, dur: '1980ms', delay: '120ms', sizePx: 24 },
  { id: 18, peakX: 46, peakY: -88, fallX: 68, fallY: 74, rot: 165, dur: '2020ms', delay: '125ms', sizePx: 24 },
  { id: 19, peakX: -20, peakY: -116, fallX: -42, fallY: 68, rot: -145, dur: '2150ms', delay: '130ms', sizePx: 25 },
  { id: 20, peakX: 20, peakY: -118, fallX: 44, fallY: 68, rot: 155, dur: '2170ms', delay: '130ms', sizePx: 25 },
];

export const TreasureChestArt: React.FC<TreasureChestArtProps> = ({
  designId = 'aurora_crystal',
  size = 'md',
  shaking = false,
  shakeUrgency = 'fast',
  isOpening = false,
  isOpened = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const designMeta =
    TREASURE_CHEST_DESIGN_OPTIONS.find((d) => d.id === designId) ||
    TREASURE_CHEST_DESIGN_OPTIONS[0];

  const isLidOpen = Boolean(isOpening || isOpened);
  const particleScale =
    size === 'xs' || size === 'sm'
      ? 0.42
      : size === 'md'
      ? 0.62
      : size === 'near'
      ? 0.78
      : size === 'lg'
      ? 0.94
      : 1.06;

  const closedMotionClass = shaking
    ? shakeUrgency === 'final'
      ? 'animate-chest-shake-final'
      : 'animate-chest-shake-fast'
    : size === 'lg' || size === 'near' || size === 'xl'
    ? 'animate-chest-float'
    : '';

  return (
    <div
      data-chest-state={isLidOpen ? 'opened' : 'closed'}
      className={`relative inline-flex items-center justify-center select-none bg-transparent overflow-visible ${SIZE_CLASS_MAP[size]} ${className}`}
    >
      {/* Closed Chest — strictly upright front view before countdown hits 0 */}
      {!isLidOpen && (
        <img
          src={JIVLO_TREASURE_CHEST_IMAGE_URL}
          alt="Jivlo Treasure Chest"
          draggable={false}
          decoding="async"
          className={`relative z-10 w-full h-full object-contain select-none will-change-transform ${designMeta.glowClass} ${closedMotionClass}`}
        />
      )}

      {/* Real Open Chest with Permanent Rear Hinge (~110° Open Lid) + Single Aurora Crystal Star Burst */}
      {isLidOpen && (
        <div className="relative w-full h-full overflow-visible">
          {/* 1A. Outer Front Lid — cleanly folds backward into the rear hinge during opening */}
          {isOpening && (
            <img
              src={JIVLO_TREASURE_CHEST_IMAGE_URL}
              alt=""
              aria-hidden="true"
              draggable={false}
              decoding="async"
              style={{ clipPath: LID_CLIP_POLYGON }}
              className={`absolute inset-0 z-10 w-full h-full object-contain select-none will-change-transform ${designMeta.glowClass} animate-chest-lid-outer-fold`}
            />
          )}

          {/* 1B. Permanent Rear-Hinged Open Lid (~110° backward angle, permanently anchored at y=48.2%) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-[2.5%] right-[2.5%] bottom-[51.8%] h-[46%] z-[12] will-change-transform ${
              isOpening ? 'animate-chest-lid-inner-open' : 'chest-lid-inner-opened-resting'
            }`}
          >
            <svg viewBox="0 0 480 190" className={`w-full h-full overflow-visible ${designMeta.glowClass}`}>
              <defs>
                <linearGradient id={`chestLidGoldFrame_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="35%" stopColor="#f59e0b" />
                  <stop offset="70%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
                <linearGradient id={`chestLidCrystalCavity_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#be185d" stopOpacity="0.92" />
                  <stop offset="36%" stopColor="#581c87" stopOpacity="0.95" />
                  <stop offset="68%" stopColor="#1e1b4b" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#0891b2" stopOpacity="0.92" />
                </linearGradient>
                <radialGradient id={`chestLidInnerAurora_${uid}`} cx="50%" cy="85%" r="68%">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity="0.78" />
                  <stop offset="38%" stopColor="#f472b6" stopOpacity="0.45" />
                  <stop offset="72%" stopColor="#22d3ee" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Outer Beveled Gold Lid Silhouette matching jivlo_treasure_chest.webp */}
              <path
                d="M 10 188 L 10 46 L 44 10 L 436 10 L 470 46 L 470 188 Z"
                fill={`url(#chestLidGoldFrame_${uid})`}
                stroke="#fde68a"
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Recessed Open Lid Crystal Underside */}
              <path
                d="M 28 176 L 28 54 L 54 26 L 426 26 L 452 54 L 452 176 Z"
                fill={`url(#chestLidCrystalCavity_${uid})`}
                stroke="#fcd34d"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Crystal Facet Lines & Aurora Inner Glow */}
              <path
                d="M 28 176 L 28 54 L 54 26 L 426 26 L 452 54 L 452 176 Z"
                fill={`url(#chestLidInnerAurora_${uid})`}
              />
              <path
                d="M 54 26 L 82 62 L 398 62 L 426 26 M 82 62 L 82 152 L 398 152 L 398 62 M 28 54 L 82 62 M 452 54 L 398 62 M 28 176 L 82 152 M 452 176 L 398 152"
                fill="none"
                stroke="#f0abfc"
                strokeOpacity="0.35"
                strokeWidth="1.8"
              />

              {/* Central Gold Arch Accent inside lid */}
              <rect x="224" y="10" width="32" height="166" rx="6" fill={`url(#chestLidGoldFrame_${uid})`} fillOpacity="0.45" />

              {/* Permanent Metallic Brass Hinges anchoring lid to chest rear rim (y=182..190) */}
              <rect x="64" y="174" width="44" height="16" rx="4" fill={`url(#chestLidGoldFrame_${uid})`} stroke="#78350f" strokeWidth="1.5" />
              <rect x="372" y="174" width="44" height="16" rx="4" fill={`url(#chestLidGoldFrame_${uid})`} stroke="#78350f" strokeWidth="1.5" />
              <line x1="68" y1="182" x2="104" y2="182" stroke="#fef9c3" strokeWidth="1.5" />
              <line x1="376" y1="182" x2="412" y2="182" stroke="#fef9c3" strokeWidth="1.5" />
            </svg>
          </div>

          {/* 2. Illuminated Open Chest Mouth Cavity */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[7%] right-[7%] top-[39%] h-[15%] z-[14] rounded-t-[18%] rounded-b-md border-2 border-amber-200/90 bg-[radial-gradient(ellipse_at_50%_65%,#fef08a_0%,#f472b6_38%,#7e22ce_74%,#1e1b4b_100%)] shadow-[inset_0_0_16px_rgba(255,255,255,0.88),0_0_20px_rgba(34,211,238,0.68)] animate-chest-interior-glow"
          />

          {/* 3. Subtle Upward Aurora Glow Ray from chest opening */}
          {isOpening && (
            <div
              aria-hidden="true"
              style={{ clipPath: 'polygon(14% 100%, 0% 0%, 100% 0%, 86% 100%)' }}
              className="pointer-events-none absolute left-1/2 bottom-[47%] w-[108%] h-[102%] -translate-x-1/2 z-[16] overflow-visible animate-chest-aurora-beam will-change-transform bg-gradient-to-t from-amber-200/65 via-cyan-300/38 to-pink-500/0 blur-md"
            />
          )}

          {/* 4. Single Spectacular Burst of Unified Jivlo Rainbow Aurora Crystal Stars */}
          {isOpening && (
            <div
              aria-hidden="true"
              data-testid="chest-single-star-burst"
              className="pointer-events-none absolute left-1/2 top-[43%] -translate-x-1/2 flex items-center justify-center overflow-visible z-[30]"
            >
              {CRYSTAL_STAR_PARTICLES.map((star) => {
                const gradId = `chest_star_grad_${uid}_${star.id}`;
                const sheenId = `chest_star_sheen_${uid}_${star.id}`;
                return (
                  <svg
                    key={star.id}
                    viewBox="0 0 36 36"
                    width={Math.max(14, Math.round(star.sizePx * particleScale))}
                    height={Math.max(14, Math.round(star.sizePx * particleScale))}
                    style={
                      {
                        '--star-peak-x': `${Math.round(star.peakX * particleScale)}px`,
                        '--star-peak-y': `${Math.round(star.peakY * particleScale)}px`,
                        '--star-fall-x': `${Math.round(star.fallX * particleScale)}px`,
                        '--star-fall-y': `${Math.round(star.fallY * particleScale)}px`,
                        '--star-rot': `${star.rot}deg`,
                        '--star-dur': star.dur,
                        '--star-delay': star.delay,
                      } as React.CSSProperties
                    }
                    className="absolute animate-chest-star-rise will-change-transform drop-shadow-[0_0_8px_rgba(168,85,247,0.55)]"
                  >
                    <defs>
                      <linearGradient id={gradId} x1="10%" y1="6%" x2="90%" y2="94%">
                        <stop offset="0%" stopColor="#ff6ec7" />
                        <stop offset="50%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#38bdf8" />
                      </linearGradient>
                      <linearGradient id={sheenId} x1="20%" y1="0%" x2="80%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                        <stop offset="55%" stopColor="#f5d0fe" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.06" />
                      </linearGradient>
                    </defs>

                    <polygon
                      points="18,2 22.5,12.1 33.6,13.1 25.1,20.4 27.7,31.4 18,25.5 8.3,31.4 10.9,20.4 2.4,13.1 13.5,12.1"
                      fill={`url(#${gradId})`}
                      stroke="#f5f3ff"
                      strokeWidth="1.25"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="18,3.8 21.3,12.6 30.8,13.5 23.6,19.3 18,18 12.4,19.3 5.2,13.5 14.7,12.6"
                      fill={`url(#${sheenId})`}
                    />
                    <polygon
                      points="18,8.6 20.8,14.8 27.5,15.4 22.4,19.8 24,26.3 18,22.7 12,26.3 13.6,19.8 8.5,15.4 15.2,14.8"
                      fill="#ffffff"
                      fillOpacity="0.24"
                    />
                    <path
                      d="M18 2.4 L18 25.3 M2.8 13.2 L18 18 L33.2 13.2 M8.6 31 L18 18 L27.4 31"
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity="0.32"
                      strokeWidth="0.7"
                      strokeLinecap="round"
                    />
                  </svg>
                );
              })}
            </div>
          )}

          {/* 5. Stationary Lower Base + Central Star Clasp — completely locked in place */}
          <img
            src={JIVLO_TREASURE_CHEST_IMAGE_URL}
            alt="Jivlo Treasure Chest"
            draggable={false}
            decoding="async"
            style={{ clipPath: BASE_CLIP_POLYGON }}
            className={`relative z-[25] w-full h-full object-contain select-none ${designMeta.glowClass}`}
          />
        </div>
      )}
    </div>
  );
};

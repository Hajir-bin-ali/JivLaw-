import React, { useId } from 'react';
import { findMagicLexGift } from '../data/magicLexGifts';
import { renderAnimalsAndFantasyArt } from './giftArt/AnimalsAndFantasyArt';
import { renderCosmicAndLuxuryArt } from './giftArt/CosmicAndLuxuryArt';
import { renderFlowersAndFruitsArt } from './giftArt/FlowersAndFruitsArt';
import { renderFoodAndDrinkArt } from './giftArt/FoodAndDrinkArt';

interface MagicLexGiftIconProps {
  visualKey: string;
  imageUrl?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  plain?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<MagicLexGiftIconProps['size']>, string> = {
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

const FLOWER_3D_GLOW_CLASS_BY_KEY: Record<string, string> = {
  mawar_merah: 'bg-gradient-to-br from-white/35 via-rose-400/35 to-transparent',
  bunga_tulip: 'bg-gradient-to-br from-white/35 via-pink-400/35 to-transparent',
  bunga_teratai: 'bg-gradient-to-br from-white/35 via-rose-300/35 to-transparent',
  bunga_matahari: 'bg-gradient-to-br from-white/35 via-amber-300/35 to-transparent',
  bunga_anggrek: 'bg-gradient-to-br from-white/35 via-purple-400/35 to-transparent',
  bunga_melati: 'bg-gradient-to-br from-white/40 via-sky-200/35 to-transparent',
};

export const MagicLexGiftIcon: React.FC<MagicLexGiftIconProps> = ({
  visualKey,
  imageUrl,
  alt,
  size = 'md',
  className = '',
  plain = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const boxCls = SIZE_CLASSES[size];
  const staticImageUrl = imageUrl || findMagicLexGift(visualKey)?.imageUrl;
  const flowerGlowClass = FLOWER_3D_GLOW_CLASS_BY_KEY[visualKey];

  if (staticImageUrl) {
    if (flowerGlowClass && !plain) {
      return (
        <div
          className={`relative flex items-center justify-center flower-3d-stage ${boxCls} ${className}`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0.5 rounded-full blur-md flower-3d-specular ${flowerGlowClass}`}
          />
          <img
            src={staticImageUrl}
            alt={alt || 'Gift'}
            draggable={false}
            loading="lazy"
            decoding="async"
            className="relative w-full h-full object-contain select-none flower-3d-img will-change-transform"
          />
        </div>
      );
    }

    return (
      <div className={`relative flex items-center justify-center bg-transparent ${boxCls} ${className}`}>
        <img
          src={staticImageUrl}
          alt={alt || 'Gift'}
          draggable={false}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain select-none"
        />
      </div>
    );
  }

  // Concert Lightstick (distinct glowing star wand handle)
  if (visualKey === 'lightstick') {
    return (
      <div className={`relative flex items-center justify-center ${boxCls} ${className}`}>
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(34,211,238,0.88)]">
          <defs>
            <linearGradient id={`ls-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <rect x="28" y="34" width="8" height="22" rx="4" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="32" cy="22" r="14" fill={`url(#ls-${uid})`} fillOpacity="0.4" stroke="#67e8f9" strokeWidth="1.6" />
          <polygon points="32,10 35,18 44,19 37,24 39,32 32,27 25,32 27,24 20,19 29,18" fill={`url(#ls-${uid})`} stroke="#ffffff" strokeWidth="1.3" />
        </svg>
      </div>
    );
  }

  // Isometric Holographic Cube variants (Opal Prism Cube & Sapphire Tesseract)
  if (visualKey === 'opal_prism_cube' || visualKey === 'sapphire_tesseract') {
    const isSapphire = visualKey === 'sapphire_tesseract';
    return (
      <div className={`relative flex items-center justify-center ${boxCls} ${className}`}>
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(56,189,248,0.88)]">
          <polygon points="32,8 52,19 32,30 12,19" fill={isSapphire ? '#67e8f9' : '#f9a8d4'} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="12,19 32,30 32,54 12,43" fill={isSapphire ? '#0284c7' : '#a855f7'} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="52,19 32,30 32,54 52,43" fill={isSapphire ? '#4f46e5' : '#22d3ee'} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="32,20 39,30 32,40 25,30" fill="#ffffff" opacity="0.45" />
        </svg>
      </div>
    );
  }

  const art =
    renderFoodAndDrinkArt({ visualKey, uid }) ??
    renderAnimalsAndFantasyArt({ visualKey, uid }) ??
    renderFlowersAndFruitsArt({ visualKey, uid }) ??
    renderCosmicAndLuxuryArt({ visualKey, uid });

  if (art) {
    return <div className={`relative flex items-center justify-center ${boxCls} ${className}`}>{art}</div>;
  }

  // Defensive cosmic aurora crystal fallback (only used if an unknown custom DB gift key arrives)
  return (
    <div className={`relative flex items-center justify-center ${boxCls} ${className}`}>
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(56,189,248,0.85)]">
        <defs>
          <linearGradient id={`fb-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <polygon points="32,6 40,24 58,26 44,38 48,56 32,46 16,56 20,38 6,26 24,24" fill={`url(#fb-${uid})`} stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="5" fill="#fef08a" />
      </svg>
    </div>
  );
};

import React from 'react';

interface ArtProps {
  visualKey: string;
  uid: string;
}

export function renderFoodAndDrinkArt({ visualKey, uid }: ArtProps): React.ReactNode | null {
  // =========================================================================
  // FUTURISTIC FOOD (9 New + 3 Existing — True Food Silhouettes)
  // =========================================================================
  if (visualKey === 'golden_hologram_burger') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(250,204,21,0.85)]">
        <defs>
          <linearGradient id={`bgbun-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="52" rx="24" ry="5" fill="none" stroke="#22d3ee" strokeWidth="1.5" opacity="0.75" />
        <path d="M12 28 C12 14 52 14 52 28 Z" fill={`url(#bgbun-${uid})`} stroke="#fffbeb" strokeWidth="1.5" />
        <circle cx="24" cy="20" r="1.4" fill="#fffbeb" />
        <circle cx="33" cy="18" r="1.4" fill="#fffbeb" />
        <circle cx="41" cy="21" r="1.4" fill="#fffbeb" />
        <path d="M10 31 Q17 28 24 31 T38 31 T54 31" fill="none" stroke="#34d399" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="14,34 50,34 45,40 32,37 18,40" fill="#fde047" />
        <rect x="11" y="36" width="42" height="7" rx="3.5" fill="#7c2d12" stroke="#f472b6" strokeWidth="1.2" />
        <path d="M13 44 H51 C51 50 45 52 32 52 C19 52 13 50 13 44 Z" fill={`url(#bgbun-${uid})`} stroke="#fffbeb" strokeWidth="1.3" />
      </svg>
    );
  }

  if (visualKey === 'crystal_sushi') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.85)]">
        <defs>
          <linearGradient id={`sush-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="50%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <rect x="10" y="45" width="44" height="6" rx="3" fill="#1e293b" stroke="#67e8f9" strokeWidth="1.4" />
        <rect x="16" y="30" width="32" height="15" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
        <path d="M12 28 C16 17 48 17 52 28 C52 33 44 35 32 35 C20 35 12 33 12 28 Z" fill={`url(#sush-${uid})`} stroke="#ffffff" strokeWidth="1.5" />
        <line x1="21" y1="22" x2="25" y2="33" stroke="#ffffff" strokeWidth="1.5" opacity="0.55" />
        <line x1="33" y1="20" x2="37" y2="33" stroke="#ffffff" strokeWidth="1.5" opacity="0.55" />
        <rect x="28" y="21" width="8" height="24" rx="1.5" fill="#0f172a" stroke="#22d3ee" strokeWidth="1" />
      </svg>
    );
  }

  if (visualKey === 'galaxy_pizza') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.85)]">
        <defs>
          <linearGradient id={`piz-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <path d="M12 16 Q32 8 52 16 L32 56 Z" fill={`url(#piz-${uid})`} stroke="#fef08a" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M10 15 Q32 6 54 15" fill="none" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
        <circle cx="26" cy="24" r="4" fill="#f43f5e" stroke="#ffffff" strokeWidth="1" />
        <circle cx="38" cy="26" r="3.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
        <circle cx="32" cy="39" r="3.8" fill="#a855f7" stroke="#ffffff" strokeWidth="1" />
      </svg>
    );
  }

  if (visualKey === 'neon_ice_cream' || visualKey === 'ice_cream') {
    const isNeon = visualKey === 'neon_ice_cream';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(34,211,238,0.85)]">
        <polygon points="22,31 42,31 32,58" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="25" y1="36" x2="36" y2="46" stroke="#fef3c7" strokeWidth="1" opacity="0.6" />
        <line x1="39" y1="36" x2="28" y2="46" stroke="#fef3c7" strokeWidth="1" opacity="0.6" />
        <circle cx="24" cy="26" r="9" fill={isNeon ? '#22d3ee' : '#67e8f9'} stroke="#ffffff" strokeWidth="1.3" />
        <circle cx="40" cy="26" r="9" fill={isNeon ? '#f472b6' : '#c084fc'} stroke="#ffffff" strokeWidth="1.3" />
        <circle cx="32" cy="18" r="10" fill={isNeon ? '#a855f7' : '#f9a8d4'} stroke="#ffffff" strokeWidth="1.5" />
        <circle cx="32" cy="8" r="3" fill="#f43f5e" stroke="#ffffff" strokeWidth="1" />
      </svg>
    );
  }

  if (visualKey === 'cosmic_donut' || visualKey === 'donut') {
    const isCosmic = visualKey === 'cosmic_donut';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.85)]">
        <circle cx="32" cy="34" r="21" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
        <path
          d="M12 32 C14 19 23 13 32 13 C41 13 50 19 52 32 C49 36 45 34 42 36 C39 38 35 34 32 36 C28 38 24 34 20 36 C16 38 13 35 12 32 Z"
          fill={isCosmic ? '#7e22ce' : '#ec4899'}
          stroke="#fdf2f8"
          strokeWidth="1.4"
        />
        <circle cx="32" cy="34" r="7.5" fill="#0f172a" stroke="#fef08a" strokeWidth="1.5" />
        <line x1="21" y1="21" x2="25" y2="23" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="38" y1="19" x2="42" y2="22" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="29" y1="18" x2="32" y2="21" stroke="#f9a8d4" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'rainbow_crystal_cake' || visualKey === 'cake') {
    const isRainbow = visualKey === 'rainbow_crystal_cake';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(244,114,182,0.88)]">
        <rect x="11" y="38" width="42" height="16" rx="4" fill={isRainbow ? '#38bdf8' : '#a855f7'} stroke="#ffffff" strokeWidth="1.5" />
        <rect x="17" y="24" width="30" height="14" rx="4" fill="#f472b6" stroke="#ffffff" strokeWidth="1.5" />
        <path d="M17 28 Q22 33 27 28 T37 28 T47 28" fill="none" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="30" y="13" width="4" height="11" rx="1.5" fill="#67e8f9" />
        <path d="M32 6 C35 9 35 13 32 13 C29 13 29 9 32 6 Z" fill="#fde047" />
      </svg>
    );
  }

  if (visualKey === 'futuristic_ramen') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(56,189,248,0.85)]">
        <line x1="38" y1="10" x2="56" y2="22" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="35" y1="14" x2="55" y2="28" stroke="#f472b6" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M12 31 H52 C52 46 43 54 32 54 C21 54 12 46 12 31 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
        <path d="M16 31 C18 22 46 22 48 31 Z" fill="#fde047" />
        <circle cx="24" cy="27" r="4.5" fill="#fff1f2" stroke="#f472b6" strokeWidth="1.5" />
        <ellipse cx="38" cy="27" rx="4.5" ry="3.5" fill="#ffffff" />
        <circle cx="38" cy="27" r="2" fill="#f59e0b" />
        <path d="M22 14 Q25 18 22 21 M31 12 Q34 16 31 19" fill="none" stroke="#e0f2fe" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'golden_chocolate') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(250,204,21,0.85)]">
        <rect x="16" y="10" width="32" height="44" rx="4" fill="#78350f" stroke="#fde047" strokeWidth="1.8" />
        <polygon points="16,32 48,25 48,54 16,54" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.4" />
        <rect x="20" y="14" width="10" height="8" rx="1.5" fill="#92400e" stroke="#fde047" strokeWidth="1" />
        <rect x="34" y="14" width="10" height="8" rx="1.5" fill="#92400e" stroke="#fde047" strokeWidth="1" />
        <circle cx="32" cy="40" r="5" fill="#fef08a" opacity="0.85" />
      </svg>
    );
  }

  if (visualKey === 'holographic_cupcake') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.85)]">
        <polygon points="18,34 46,34 41,54 23,54" fill="#a855f7" stroke="#e0f2fe" strokeWidth="1.6" />
        <line x1="25" y1="34" x2="27" y2="54" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.6" />
        <line x1="39" y1="34" x2="37" y2="54" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.6" />
        <path d="M16 33 C16 24 23 18 32 16 C41 18 48 24 48 33 C42 36 22 36 16 33 Z" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.6" />
        <path d="M22 25 C24 19 30 15 32 14 C35 16 40 20 42 25" fill="#f472b6" opacity="0.85" />
        <circle cx="32" cy="11" r="3.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.1" />
      </svg>
    );
  }

  // =========================================================================
  // FUTURISTIC DRINKS (8 New + 1 Existing — True Beverage Vessels)
  // =========================================================================
  if (visualKey === 'galaxy_milkshake') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(192,132,252,0.88)]">
        <line x1="39" y1="6" x2="34" y2="24" stroke="#22d3ee" strokeWidth="3.2" strokeLinecap="round" />
        <polygon points="20,24 44,24 39,54 25,54" fill="#a855f7" fillOpacity="0.82" stroke="#f0f9ff" strokeWidth="1.8" />
        <path d="M18 24 C18 14 46 14 46 24 Z" fill="#fdf2f8" stroke="#67e8f9" strokeWidth="1.5" />
        <circle cx="29" cy="36" r="2.2" fill="#fde047" />
        <circle cx="36" cy="43" r="1.8" fill="#67e8f9" />
      </svg>
    );
  }

  if (visualKey === 'aurora_bubble_tea' || visualKey === 'boba') {
    const isAurora = visualKey === 'aurora_bubble_tea';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(192,132,252,0.85)]">
        <defs>
          <linearGradient id={`bob-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isAurora ? '#67e8f9' : '#f9a8d4'} />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
        </defs>
        <line x1="36" y1="6" x2="33" y2="22" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" />
        <path d="M21 22 C21 15 43 15 43 22 Z" fill="#e0f2fe" fillOpacity="0.65" stroke="#ffffff" strokeWidth="1.4" />
        <polygon points="20,22 44,22 40,54 24,54" fill={`url(#bob-${uid})`} stroke="#ffffff" strokeWidth="1.7" />
        <circle cx="27" cy="48" r="2.6" fill="#0f172a" />
        <circle cx="33" cy="49" r="2.6" fill="#0f172a" />
        <circle cx="37" cy="46" r="2.6" fill="#0f172a" />
      </svg>
    );
  }

  if (visualKey === 'neon_energy_drink') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(34,211,238,0.9)]">
        <rect x="20" y="12" width="24" height="42" rx="5" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
        <ellipse cx="32" cy="12" rx="12" ry="3.5" fill="#67e8f9" />
        <polygon points="34,20 25,34 32,34 29,46 39,31 32,31" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
      </svg>
    );
  }

  if (visualKey === 'crystal_lemonade') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(250,204,21,0.88)]">
        <circle cx="44" cy="18" r="8" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
        <line x1="25" y1="8" x2="29" y2="24" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <polygon points="19,20 45,20 41,54 23,54" fill="#fef08a" fillOpacity="0.85" stroke="#e0f2fe" strokeWidth="1.8" />
        <rect x="25" y="28" width="8" height="8" rx="1.5" fill="#ffffff" opacity="0.65" />
        <rect x="33" y="36" width="7" height="7" rx="1.5" fill="#ffffff" opacity="0.55" />
      </svg>
    );
  }

  if (visualKey === 'cosmic_coffee') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(168,85,247,0.85)]">
        <ellipse cx="30" cy="51" rx="20" ry="4.5" fill="#38bdf8" opacity="0.7" stroke="#ffffff" strokeWidth="1.2" />
        <path d="M16 26 H44 V38 C44 46 38 50 30 50 C22 50 16 46 16 38 Z" fill="#4c1d95" stroke="#e0f2fe" strokeWidth="1.8" />
        <path d="M44 29 C51 29 52 39 44 41" fill="none" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" />
        <ellipse cx="30" cy="26" rx="14" ry="3.5" fill="#f59e0b" />
        <path d="M24 14 Q27 18 24 21 M33 12 Q36 16 33 19" fill="none" stroke="#67e8f9" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'rainbow_soda') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.88)]">
        <defs>
          <linearGradient id={`soda-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <path d="M27 8 H37 V16 L43 26 V53 C43 55 41 56 39 56 H25 C23 56 21 55 21 53 V26 L27 16 Z" fill={`url(#soda-${uid})`} stroke="#ffffff" strokeWidth="1.8" />
        <rect x="26" y="7" width="12" height="4" rx="1.5" fill="#fde047" />
        <circle cx="29" cy="34" r="2" fill="#ffffff" opacity="0.85" />
        <circle cx="35" cy="42" r="2.2" fill="#ffffff" opacity="0.85" />
      </svg>
    );
  }

  if (visualKey === 'hologram_fruit_juice') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(56,189,248,0.88)]">
        <line x1="40" y1="8" x2="34" y2="22" stroke="#f472b6" strokeWidth="3" strokeLinecap="round" />
        <circle cx="22" cy="21" r="7" fill="#fb923c" stroke="#ffffff" strokeWidth="1.3" />
        <path d="M18 22 H46 L41 44 C40 49 36 53 32 53 C28 53 24 49 23 44 Z" fill="#38bdf8" fillOpacity="0.8" stroke="#ffffff" strokeWidth="1.8" />
        <rect x="24" y="53" width="16" height="3.5" rx="1.7" fill="#e0f2fe" />
      </svg>
    );
  }

  if (visualKey === 'golden_champagne_glass') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(253,224,71,0.92)]">
        <defs>
          <linearGradient id={`chm-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="55%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <path d="M23 10 H41 L39 30 C38 35 35 38 32 38 C29 38 26 35 25 30 Z" fill={`url(#chm-${uid})`} stroke="#ffffff" strokeWidth="1.7" />
        <line x1="32" y1="38" x2="32" y2="53" stroke="#fef08a" strokeWidth="2.5" />
        <ellipse cx="32" cy="54" rx="11" ry="3" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="30" cy="18" r="1.5" fill="#ffffff" />
        <circle cx="34" cy="23" r="1.5" fill="#ffffff" />
        <circle cx="32" cy="7" r="1.6" fill="#fef08a" />
      </svg>
    );
  }

  return null;
}

import React from 'react';

interface ArtProps {
  visualKey: string;
  uid: string;
}

export function renderAnimalsAndFantasyArt({ visualKey, uid }: ArtProps): React.ReactNode | null {
  // =========================================================================
  // ANIMALS (True Anatomies: Butterfly, Phoenix, Peacock, Dolphin, Dragon, Swan, Tiger, Unicorn, Lion, Eagle, Cat, Rabbit, Wolf, Whale, Shiba)
  // =========================================================================
  if (visualKey === 'crystal_butterfly' || visualKey === 'butterfly_aurora' || visualKey === 'rainbow_butterfly') {
    const isCrystal = visualKey === 'crystal_butterfly';
    const isRainbow = visualKey === 'rainbow_butterfly';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(34,211,238,0.88)]">
        <defs>
          <linearGradient id={`bf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isCrystal ? '#cffafe' : '#22d3ee'} />
            <stop offset="50%" stopColor={isRainbow ? '#fde047' : '#f472b6'} />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <path
          d="M32 28 C22 10 6 12 10 28 C12 36 22 36 30 33 C20 38 14 48 22 54 C28 56 31 46 32 38 C33 46 36 56 42 54 C50 48 44 38 34 33 C42 36 52 36 54 28 C58 12 42 10 32 28 Z"
          fill={`url(#bf-${uid})`}
          stroke="#ffffff"
          strokeWidth="1.7"
        />
        <rect x="30" y="20" width="4" height="24" rx="2" fill="#e0f2fe" />
        <path d="M31 20 Q26 12 22 13 M33 20 Q38 12 42 13" fill="none" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'golden_phoenix' || visualKey === 'phoenix') {
    const isGold = visualKey === 'golden_phoenix';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(251,146,60,0.92)]">
        <defs>
          <linearGradient id={`phx-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor={isGold ? '#f59e0b' : '#f43f5e'} />
            <stop offset="100%" stopColor="#d946ef" />
          </linearGradient>
        </defs>
        <path d="M6 20 C16 12 25 22 32 13 C39 22 48 12 58 20 C51 33 41 34 32 45 C23 34 13 33 6 20 Z" fill={`url(#phx-${uid})`} stroke="#fffbeb" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M32 38 L24 56 L32 51 L40 56 Z" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
        <polygon points="32,8 35,16 32,26 29,16" fill="#ffffff" />
      </svg>
    );
  }

  if (visualKey === 'aurora_peacock') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(34,211,238,0.9)]">
        <path d="M10 38 C8 20 20 10 32 10 C44 10 56 20 54 38 C46 34 39 36 32 42 C25 36 18 34 10 38 Z" fill="#06b6d4" fillOpacity="0.82" stroke="#67e8f9" strokeWidth="1.5" />
        <circle cx="18" cy="24" r="3" fill="#a855f7" stroke="#fde047" strokeWidth="1.2" />
        <circle cx="32" cy="18" r="3.4" fill="#ec4899" stroke="#fde047" strokeWidth="1.2" />
        <circle cx="46" cy="24" r="3" fill="#a855f7" stroke="#fde047" strokeWidth="1.2" />
        <path d="M32 28 C36 28 37 33 34 40 L37 54 H27 L30 40 C27 33 28 28 32 28 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
        <circle cx="32" cy="25" r="4" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
    );
  }

  if (visualKey === 'neon_dolphin') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(34,211,238,0.92)]">
        <path d="M10 40 Q32 46 54 40" fill="none" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M14 38 C16 20 30 14 44 20 C49 22 53 27 55 30 C49 30 46 30 43 32 C39 36 33 36 28 33 L21 44 L17 40 L10 42 Z"
          fill="#22d3ee"
          stroke="#ffffff"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <polygon points="30,17 34,9 38,17" fill="#a855f7" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="46" cy="25" r="1.6" fill="#0f172a" />
      </svg>
    );
  }

  if (visualKey === 'cosmic_dragon' || visualKey === 'dragon' || visualKey === 'dragon_aurora') {
    const isCosmic = visualKey === 'cosmic_dragon';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(99,102,241,0.92)]">
        <defs>
          <linearGradient id={`drg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isCosmic ? '#f472b6' : '#22d3ee'} />
            <stop offset="55%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#d946ef" />
          </linearGradient>
        </defs>
        <path d="M8 22 L20 12 L28 24 L32 10 L36 24 L44 12 L56 22 L46 36 L32 54 L18 36 Z" fill={`url(#drg-${uid})`} stroke="#e0f2fe" strokeWidth="1.7" strokeLinejoin="round" />
        <polygon points="32,12 37,28 32,45 27,28" fill="#fde047" opacity="0.65" />
        <circle cx="28" cy="24" r="2" fill="#ffffff" />
        <circle cx="36" cy="24" r="2" fill="#ffffff" />
      </svg>
    );
  }

  if (visualKey === 'crystal_swan') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(103,232,249,0.9)]">
        <ellipse cx="32" cy="51" rx="22" ry="4.5" fill="none" stroke="#67e8f9" strokeWidth="1.8" />
        <path
          d="M14 44 C14 34 26 34 36 36 C40 28 37 18 42 14 C46 11 50 15 48 19 C45 22 44 29 47 36 C49 42 42 48 28 48 C19 48 14 46 14 44 Z"
          fill="#e0f2fe"
          stroke="#38bdf8"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <polygon points="48,17 54,19 48,21" fill="#fde047" />
      </svg>
    );
  }

  if (visualKey === 'hologram_tiger') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(251,146,60,0.88)]">
        <polygon points="15,22 12,10 24,16" fill="#fb923c" stroke="#ffffff" strokeWidth="1.5" />
        <polygon points="49,22 52,10 40,16" fill="#fb923c" stroke="#ffffff" strokeWidth="1.5" />
        <path d="M14 26 C14 16 50 16 50 26 C52 40 44 52 32 54 C20 52 12 40 14 26 Z" fill="#f59e0b" stroke="#fffbeb" strokeWidth="1.7" />
        <path d="M18 26 L25 28 M46 26 L39 28 M32 18 V24" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="31" r="2.4" fill="#22d3ee" />
        <circle cx="40" cy="31" r="2.4" fill="#22d3ee" />
        <polygon points="29,39 35,39 32,43" fill="#f472b6" />
      </svg>
    );
  }

  if (visualKey === 'rainbow_unicorn' || visualKey === 'magic_unicorn' || visualKey === 'pegasus') {
    const isPegasus = visualKey === 'pegasus';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(232,121,249,0.9)]">
        <defs>
          <linearGradient id={`uni-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f9a8d4" />
            <stop offset="50%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        {isPegasus && <path d="M18 34 L6 18 L18 22 L12 12 L26 26 Z" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.2" />}
        <polygon points="36,20 48,6 42,24" fill="#fde047" stroke="#ffffff" strokeWidth="1.4" />
        <path d="M18 50 C18 35 23 24 33 20 C39 18 46 21 48 27 C49 31 44 35 38 35 C35 35 34 39 36 44 L40 50 Z" fill={`url(#uni-${uid})`} stroke="#fdf4ff" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="39" cy="26" r="2" fill="#0f172a" />
      </svg>
    );
  }

  if (visualKey === 'golden_lion') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(250,204,21,0.92)]">
        <polygon points="32,6 39,13 48,10 50,19 58,24 53,33 56,42 47,46 43,55 32,52 21,55 17,46 8,42 11,33 6,24 14,19 16,10 25,13" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="13" fill="#fde047" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="27" cy="30" r="2" fill="#0f172a" />
        <circle cx="37" cy="30" r="2" fill="#0f172a" />
        <polygon points="29,35 35,35 32,39" fill="#92400e" />
      </svg>
    );
  }

  if (visualKey === 'galactic_eagle') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(56,189,248,0.88)]">
        <path d="M6 20 L26 26 L32 14 L38 26 L58 20 L48 36 L36 36 L32 52 L28 36 L16 36 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.7" strokeLinejoin="round" />
        <polygon points="30,17 34,17 32,24" fill="#fde047" />
        <circle cx="32" cy="31" r="4.5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
    );
  }

  if (visualKey === 'cute_hologram_cat' || visualKey === 'kitty_paw' || visualKey === 'shiba') {
    if (visualKey === 'kitty_paw') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.85)]">
          <ellipse cx="32" cy="40" rx="13" ry="11" fill="#f472b6" stroke="#ffffff" strokeWidth="1.7" />
          <circle cx="17" cy="25" r="4.5" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="27" cy="18" r="4.5" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="37" cy="18" r="4.5" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="47" cy="25" r="4.5" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.4" />
        </svg>
      );
    }
    const isShiba = visualKey === 'shiba';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(56,189,248,0.85)]">
        <polygon points="15,26 15,11 27,20" fill={isShiba ? '#f59e0b' : '#67e8f9'} stroke="#ffffff" strokeWidth="1.5" />
        <polygon points="49,26 49,11 37,20" fill={isShiba ? '#f59e0b' : '#67e8f9'} stroke="#ffffff" strokeWidth="1.5" />
        <ellipse cx="32" cy="36" rx="18" ry="15" fill={isShiba ? '#fbbf24' : '#38bdf8'} stroke="#ffffff" strokeWidth="1.7" />
        <circle cx="25" cy="34" r="2.3" fill="#0f172a" />
        <circle cx="39" cy="34" r="2.3" fill="#0f172a" />
        <polygon points="30,39 34,39 32,42" fill="#f472b6" />
        <path d="M12 37 H20 M12 41 H20 M44 37 H52 M44 41 H52" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'crystal_rabbit' || visualKey === 'bunny') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(103,232,249,0.85)]">
        <ellipse cx="24" cy="18" rx="4.5" ry="12" transform="rotate(-8 24 18)" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.6" />
        <ellipse cx="40" cy="18" rx="4.5" ry="12" transform="rotate(8 40 18)" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.6" />
        <ellipse cx="32" cy="40" rx="16" ry="14" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.8" />
        <circle cx="26" cy="38" r="2.2" fill="#0f172a" />
        <circle cx="38" cy="38" r="2.2" fill="#0f172a" />
        <polygon points="30,43 34,43 32,46" fill="#f472b6" />
      </svg>
    );
  }

  if (visualKey === 'neon_wolf') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(56,189,248,0.9)]">
        <circle cx="36" cy="24" r="15" fill="#6366f1" fillOpacity="0.35" stroke="#67e8f9" strokeWidth="1.3" />
        <path d="M18 54 L20 34 L27 25 L26 14 L32 20 L38 14 L37 25 L48 28 L42 36 L44 54 Z" fill="#1e293b" stroke="#22d3ee" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="35" cy="28" r="2" fill="#22d3ee" />
      </svg>
    );
  }

  if (visualKey === 'fantasy_whale') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(56,189,248,0.9)]">
        <path d="M10 38 C10 22 28 18 42 26 C47 29 51 35 52 40 C40 44 24 46 14 42 L8 48 L11 40 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M24 22 Q22 14 17 14 M28 22 Q31 13 36 14" fill="none" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
        <circle cx="42" cy="34" r="1.8" fill="#0f172a" />
        <circle cx="18" cy="30" r="2" fill="#fde047" />
      </svg>
    );
  }

  // =========================================================================
  // FUTURISTIC VEHICLES
  // =========================================================================
  if (visualKey === 'neon_supercar' || visualKey === 'flying_sports_car' || visualKey === 'sportscar') {
    const isFlying = visualKey === 'flying_sports_car';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(34,211,238,0.9)]">
        <path d="M8 38 L16 26 L36 24 L48 33 L56 36 L54 44 H10 Z" fill={isFlying ? '#a855f7' : '#0284c7'} stroke="#67e8f9" strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="20,27 35,26 42,33 17,33" fill="#e0f2fe" opacity="0.75" />
        {isFlying ? (
          <>
            <ellipse cx="20" cy="46" rx="7" ry="3" fill="#22d3ee" />
            <ellipse cx="44" cy="46" rx="7" ry="3" fill="#f472b6" />
          </>
        ) : (
          <>
            <circle cx="20" cy="44" r="5.5" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
            <circle cx="45" cy="44" r="5.5" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
          </>
        )}
      </svg>
    );
  }

  if (visualKey === 'hologram_motorcycle' || visualKey === 'scooter' || visualKey === 'hoverboard') {
    const isHover = visualKey === 'hoverboard';
    if (isHover) {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(34,211,238,0.88)]">
          <rect x="8" y="28" width="48" height="10" rx="5" transform="rotate(-14 32 33)" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.8" />
          <ellipse cx="18" cy="42" rx="7" ry="3" fill="#22d3ee" opacity="0.75" />
          <ellipse cx="46" cy="34" rx="7" ry="3" fill="#f472b6" opacity="0.75" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(56,189,248,0.88)]">
        <circle cx="17" cy="42" r="9" fill="none" stroke="#22d3ee" strokeWidth="3.5" />
        <circle cx="47" cy="42" r="9" fill="none" stroke="#f472b6" strokeWidth="3.5" />
        <path d="M17 42 L28 28 L42 26 L47 42 M26 28 L22 20 H30" fill="none" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (visualKey === 'cosmic_spaceship' || visualKey === 'galaxy_ship') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(34,211,238,0.92)]">
        <ellipse cx="32" cy="34" rx="25" ry="9" fill="#6366f1" stroke="#67e8f9" strokeWidth="1.8" />
        <path d="M20 31 C22 20 42 20 44 31 Z" fill="#e0f2fe" opacity="0.88" />
        <circle cx="18" cy="35" r="2.2" fill="#fde047" />
        <circle cx="32" cy="36" r="2.5" fill="#22d3ee" />
        <circle cx="46" cy="35" r="2.2" fill="#f472b6" />
        <polygon points="26,43 32,54 38,43" fill="#38bdf8" opacity="0.75" />
      </svg>
    );
  }

  if (visualKey === 'luxury_yacht' || visualKey === 'yacht') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(56,189,248,0.88)]">
        <polygon points="8,38 56,34 48,47 14,47" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.7" />
        <polygon points="19,27 42,27 48,35 16,37" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
        <rect x="26" y="19" width="12" height="8" rx="2" fill="#a855f7" stroke="#ffffff" strokeWidth="1.2" />
        <path d="M8 52 Q20 48 32 52 T56 52" fill="none" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'galactic_rocket' || visualKey === 'space_rocket') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_18px_rgba(34,211,238,0.92)]">
        <path d="M32 6 C41 14 44 26 42 40 L22 40 C20 26 23 14 32 6 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.9" />
        <path d="M22 31 L13 42 L22 40 Z" fill="#ec4899" stroke="#ffffff" strokeWidth="1.2" />
        <path d="M42 31 L51 42 L42 40 Z" fill="#ec4899" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="32" cy="24" r="5" fill="#0f172a" stroke="#67e8f9" strokeWidth="2" />
        <path d="M26 41 L32 58 L38 41 Z" fill="#fde047" />
      </svg>
    );
  }

  // =========================================================================
  // MUSIC & ENTERTAINMENT
  // =========================================================================
  if (visualKey === 'crystal_piano') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(103,232,249,0.88)]">
        <path d="M12 32 C12 18 24 14 36 16 C48 18 52 28 52 38 H12 Z" fill="#38bdf8" fillOpacity="0.82" stroke="#ffffff" strokeWidth="1.7" />
        <rect x="12" y="38" width="40" height="10" rx="2" fill="#f8fafc" stroke="#67e8f9" strokeWidth="1.4" />
        <rect x="17" y="38" width="3" height="6" fill="#0f172a" />
        <rect x="24" y="38" width="3" height="6" fill="#0f172a" />
        <rect x="34" y="38" width="3" height="6" fill="#0f172a" />
        <rect x="41" y="38" width="3" height="6" fill="#0f172a" />
        <path d="M16 48 V56 M48 48 V56" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'golden_guitar') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(250,204,21,0.88)]">
        <path d="M14 48 C10 42 15 34 23 34 C25 34 28 31 28 29 C28 24 34 22 38 26 C42 30 40 36 35 36 C33 36 30 39 30 41 C30 49 20 54 14 48 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.7" />
        <line x1="36" y1="28" x2="52" y2="12" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
        <circle cx="52" cy="12" r="3" fill="#38bdf8" />
        <circle cx="24" cy="40" r="3.5" fill="#0f172a" stroke="#ffffff" strokeWidth="1" />
      </svg>
    );
  }

  if (visualKey === 'neon_headphones') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(34,211,238,0.9)]">
        <path d="M14 36 V30 C14 18 22 12 32 12 C42 12 50 18 50 30 V36" fill="none" stroke="#22d3ee" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="9" y="32" width="10" height="18" rx="5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.6" />
        <rect x="45" y="32" width="10" height="18" rx="5" fill="#f472b6" stroke="#ffffff" strokeWidth="1.6" />
      </svg>
    );
  }

  if (visualKey === 'cosmic_dj_stage' || visualKey === 'dj' || visualKey === 'stage') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(168,85,247,0.9)]">
        <rect x="8" y="22" width="48" height="28" rx="5" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="1.8" />
        <circle cx="21" cy="36" r="8" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.2" />
        <circle cx="43" cy="36" r="8" fill="#0f172a" stroke="#f472b6" strokeWidth="2.2" />
        <circle cx="21" cy="36" r="2.5" fill="#fde047" />
        <circle cx="43" cy="36" r="2.5" fill="#fde047" />
        <line x1="32" y1="28" x2="32" y2="44" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'hologram_microphone' || visualKey === 'mic' || visualKey === 'lightstick') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(56,189,248,0.88)]">
        <rect x="25" y="10" width="14" height="22" rx="7" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.7" />
        <path d="M19 26 C19 35 25 39 32 39 C39 39 45 35 45 26" fill="none" stroke="#f472b6" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="32" y1="39" x2="32" y2="54" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
        <line x1="22" y1="54" x2="42" y2="54" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // =========================================================================
  // FANTASY & MAGIC
  // =========================================================================
  if (visualKey === 'magic_portal') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_18px_rgba(168,85,247,0.92)]">
        <ellipse cx="32" cy="32" rx="18" ry="23" fill="#4c1d95" stroke="#67e8f9" strokeWidth="2.6" />
        <ellipse cx="32" cy="32" rx="12" ry="16" fill="none" stroke="#f472b6" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="32" cy="32" r="6" fill="#fef08a" />
      </svg>
    );
  }

  if (visualKey === 'crystal_castle' || visualKey === 'royal_castle' || visualKey === 'future_citadel_holo') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(103,232,249,0.9)]">
        <polygon points="32,6 40,22 40,54 24,54 24,22" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.6" />
        <polygon points="12,26 18,16 24,26 24,54 12,54" fill="#a855f7" stroke="#e0f2fe" strokeWidth="1.4" />
        <polygon points="40,26 46,16 52,26 52,54 40,54" fill="#f472b6" stroke="#e0f2fe" strokeWidth="1.4" />
        <path d="M28 54 V43 C28 40 36 40 36 43 V54 Z" fill="#0f172a" stroke="#fde047" strokeWidth="1.4" />
      </svg>
    );
  }

  if (visualKey === 'aurora_fairy' || visualKey === 'wand') {
    if (visualKey === 'wand') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.88)]">
          <line x1="12" y1="52" x2="38" y2="26" stroke="#e0f2fe" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="42,10 46,19 56,20 48,27 50,36 42,31 34,36 36,27 28,20 38,19" fill="#f472b6" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(244,114,182,0.9)]">
        <path d="M30 28 C16 14 8 24 18 34 C12 42 20 48 30 36 Z" fill="#67e8f9" fillOpacity="0.8" stroke="#ffffff" strokeWidth="1.3" />
        <path d="M34 28 C48 14 56 24 46 34 C52 42 44 48 34 36 Z" fill="#f472b6" fillOpacity="0.8" stroke="#ffffff" strokeWidth="1.3" />
        <circle cx="32" cy="18" r="5" fill="#fef08a" stroke="#ffffff" strokeWidth="1.3" />
        <polygon points="32,24 38,44 26,44" fill="#a855f7" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    );
  }

  if (visualKey === 'galaxy_sword') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(56,189,248,0.92)]">
        <polygon points="54,10 48,22 28,42 22,36 42,16" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.7" />
        <path d="M18 32 L32 46" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="22" y1="42" x2="12" y2="52" stroke="#a855f7" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'magic_phoenix_egg') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(251,146,60,0.92)]">
        <path d="M32 8 C44 12 48 30 46 44 C44 53 38 56 32 56 C26 56 20 53 18 44 C16 30 20 12 32 8 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.8" />
        <polyline points="20,34 28,30 33,38 40,31 45,36" fill="none" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="24" r="3.5" fill="#22d3ee" />
      </svg>
    );
  }

  if (visualKey === 'enchanted_unicorn_carriage') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(232,121,249,0.92)]">
        <ellipse cx="32" cy="30" rx="18" ry="15" fill="#c084fc" stroke="#fef08a" strokeWidth="1.8" />
        <polygon points="32,10 36,16 28,16" fill="#fde047" />
        <rect x="27" y="24" width="10" height="12" rx="4" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="19" cy="48" r="7" fill="none" stroke="#fde047" strokeWidth="2.8" />
        <circle cx="45" cy="48" r="7" fill="none" stroke="#fde047" strokeWidth="2.8" />
      </svg>
    );
  }

  if (visualKey === 'wings' || visualKey === 'future_wing_holo' || visualKey === 'legendary_cosmic' || visualKey === 'eternity') {
    const isCosmic = visualKey === 'legendary_cosmic' || visualKey === 'eternity';
    if (isCosmic) {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_18px_rgba(250,204,21,0.95)]">
          <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(-24 32 32)" fill="none" stroke="#67e8f9" strokeWidth="2.8" />
          <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(24 32 32)" fill="none" stroke="#f472b6" strokeWidth="2.2" />
          <path d="M32 10 L36 26 L52 32 L36 38 L32 54 L28 38 L12 32 L28 26 Z" fill="#fde047" stroke="#ffffff" strokeWidth="1.6" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(253,224,71,0.9)]">
        <path d="M32 34 L6 16 L14 36 L28 40 Z" fill="#fde047" stroke="#ffffff" strokeWidth="1.4" />
        <path d="M32 34 L58 16 L50 36 L36 40 Z" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
        <polygon points="32,20 37,35 32,50 27,35" fill="#f472b6" stroke="#ffffff" strokeWidth="1.3" />
      </svg>
    );
  }

  return null;
}

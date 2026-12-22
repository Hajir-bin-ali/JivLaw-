import React from 'react';

interface ArtProps {
  visualKey: string;
  uid: string;
}

export function renderFlowersAndFruitsArt({ visualKey, uid }: ArtProps): React.ReactNode | null {
  // =========================================================================
  // FUTURISTIC FLOWERS (True Botanical Silhouettes)
  // =========================================================================
  if (
    visualKey === 'quantum_bloom' ||
    visualKey === 'crystal_lily' ||
    visualKey === 'aether_lily'
  ) {
    const isLily = visualKey !== 'quantum_bloom';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(34,211,238,0.88)]">
        <defs>
          <linearGradient id={`qb-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLily ? '#e0f2fe' : '#67e8f9'} />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor={isLily ? '#c084fc' : '#f472b6'} />
          </linearGradient>
        </defs>
        <polygon points="32,7 23,25 32,33 41,25" fill={`url(#qb-${uid})`} stroke="#e0f2fe" strokeWidth="1.3" />
        <polygon points="10,24 23,25 30,36 16,39" fill={`url(#qb-${uid})`} stroke="#bae6fd" strokeWidth="1.3" />
        <polygon points="54,24 41,25 34,36 48,39" fill={`url(#qb-${uid})`} stroke="#bae6fd" strokeWidth="1.3" />
        <polygon points="18,49 27,36 32,40 27,54" fill={`url(#qb-${uid})`} stroke="#f9a8d4" strokeWidth="1.3" />
        <polygon points="46,49 37,36 32,40 37,54" fill={`url(#qb-${uid})`} stroke="#f9a8d4" strokeWidth="1.3" />
        <circle cx="32" cy="33" r="5" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
    );
  }

  if (visualKey === 'nebula_flower') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(244,114,182,0.88)]">
        <defs>
          <linearGradient id={`nf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <path d="M32 32 C22 14 38 6 48 16 C42 20 36 24 32 32 Z" fill={`url(#nf-${uid})`} stroke="#fdf2f8" strokeWidth="1.2" />
        <path d="M32 32 C50 22 58 38 48 48 C44 42 40 36 32 32 Z" fill={`url(#nf-${uid})`} stroke="#e0f2fe" strokeWidth="1.2" />
        <path d="M32 32 C42 50 26 58 16 48 C22 44 28 40 32 32 Z" fill={`url(#nf-${uid})`} stroke="#f5d0fe" strokeWidth="1.2" />
        <path d="M32 32 C14 42 6 26 16 16 C20 22 24 28 32 32 Z" fill={`url(#nf-${uid})`} stroke="#bae6fd" strokeWidth="1.2" />
        <circle cx="32" cy="32" r="5.5" fill="#fef08a" stroke="#ffffff" strokeWidth="1.3" />
      </svg>
    );
  }

  if (visualKey === 'prismatic_life_tree' || visualKey === 'aurora_seed') {
    if (visualKey === 'aurora_seed') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(244,114,182,0.92)]">
          <ellipse cx="32" cy="40" rx="22" ry="8" fill="none" stroke="#67e8f9" strokeWidth="1.6" />
          <polygon points="32,12 41,29 32,46 23,29" fill="#f472b6" stroke="#ffffff" strokeWidth="1.6" />
          <circle cx="32" cy="30" r="4.5" fill="#fef08a" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(56,189,248,0.88)]">
        <path d="M32 55 V28 M32 42 L20 30 M32 39 L44 28" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
        <polygon points="32,7 24,19 32,29 40,19" fill="#38bdf8" stroke="#f0f9ff" strokeWidth="1.3" />
        <polygon points="18,16 11,26 20,31 25,22" fill="#f472b6" stroke="#fdf2f8" strokeWidth="1.2" />
        <polygon points="46,16 53,26 44,31 39,22" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1.2" />
      </svg>
    );
  }

  // Roses (Aurora Rose, Rose Aurora, Mawar Kristal, Mawar Abadi, Hologram Blue Rose, Bouquet)
  if (
    visualKey === 'aurora_rose' ||
    visualKey === 'rose_aurora' ||
    visualKey === 'rose' ||
    visualKey === 'eternal_rose' ||
    visualKey === 'hologram_blue_rose' ||
    visualKey === 'bouquet' ||
    visualKey === 'solaris_garden_dome'
  ) {
    const isBlue = visualKey === 'hologram_blue_rose';
    const isAurora = visualKey === 'aurora_rose';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,63,94,0.85)]">
        <defs>
          <radialGradient id={`rs-${uid}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor={isBlue ? '#cffafe' : isAurora ? '#f9a8d4' : '#fecdd3'} />
            <stop offset="50%" stopColor={isBlue ? '#0ea5e9' : isAurora ? '#c084fc' : '#f43f5e'} />
            <stop offset="100%" stopColor={isBlue ? '#6366f1' : '#9333ea'} />
          </radialGradient>
        </defs>
        <path d="M32 34 V58" stroke="#34d399" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M32 46 C22 44 19 39 22 36 C27 36 31 40 32 46 Z" fill="#22d3ee" />
        <path d="M32 10 C22 10 16 17 18 26 C20 34 27 37 32 37 C37 37 44 34 46 26 C48 17 42 10 32 10 Z" fill={`url(#rs-${uid})`} stroke="#ffffff" strokeWidth="1.6" />
        <path d="M26 18 C29 14 35 14 38 18 C36 22 34 23 32 23 C30 23 28 22 26 18 Z" fill="#ffffff" opacity="0.65" />
      </svg>
    );
  }

  if (visualKey === 'crystal_lotus' || visualKey === 'bio_lotus_glow') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(34,211,238,0.88)]">
        <ellipse cx="32" cy="49" rx="22" ry="5" fill="#10b981" fillOpacity="0.6" stroke="#67e8f9" strokeWidth="1.4" />
        <path d="M32 12 C25 22 25 36 32 45 C39 36 39 22 32 12 Z" fill="#f472b6" stroke="#ffffff" strokeWidth="1.5" />
        <path d="M26 44 C14 36 12 24 18 18 C24 24 27 34 26 44 Z" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.4" />
        <path d="M38 44 C50 36 52 24 46 18 C40 24 37 34 38 44 Z" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    );
  }

  if (visualKey === 'rainbow_tulip') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.88)]">
        <defs>
          <linearGradient id={`tul-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <path d="M32 36 V58" stroke="#34d399" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M32 52 Q21 44 20 36" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
        <path d="M19 14 C19 28 22 36 32 36 C42 36 45 28 45 14 L38 22 L32 12 L26 22 Z" fill={`url(#tul-${uid})`} stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }

  if (visualKey === 'golden_sunflower' || visualKey === 'chrono_sunflower') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(250,204,21,0.9)]">
        <path d="M32 42 V58" stroke="#22c55e" strokeWidth="3.2" strokeLinecap="round" />
        <polygon points="32,8 36,18 46,12 43,23 54,24 45,32 53,40 42,40 44,50 35,44 32,54 29,44 20,50 22,40 11,40 19,32 10,24 21,23 18,12 28,18" fill="#fde047" stroke="#ffffff" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="32" cy="31" r="9.5" fill="#78350f" stroke="#f59e0b" strokeWidth="1.8" />
      </svg>
    );
  }

  if (visualKey === 'neon_orchid' || visualKey === 'photon_orchid') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(192,132,252,0.88)]">
        <ellipse cx="32" cy="18" rx="6" ry="11" fill="#c084fc" stroke="#ffffff" strokeWidth="1.4" />
        <ellipse cx="18" cy="30" rx="11" ry="7" transform="rotate(-18 18 30)" fill="#f472b6" stroke="#ffffff" strokeWidth="1.4" />
        <ellipse cx="46" cy="30" rx="11" ry="7" transform="rotate(18 46 30)" fill="#f472b6" stroke="#ffffff" strokeWidth="1.4" />
        <path d="M23 36 C21 48 27 54 32 54 C37 54 43 48 41 36 Z" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="32" cy="32" r="4.5" fill="#fde047" />
      </svg>
    );
  }

  if (visualKey === 'galaxy_sakura' || visualKey === 'cryo_sakura_branch') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(249,168,212,0.88)]">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M32 32 C26 22 27 11 32 9 C37 11 38 22 32 32 Z"
            transform={`rotate(${deg} 32 32)`}
            fill="#f9a8d4"
            stroke="#ffffff"
            strokeWidth="1.3"
          />
        ))}
        <circle cx="32" cy="32" r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
    );
  }

  if (visualKey === 'flower_petal' || visualKey === 'love_aurora') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.85)]">
        <path d="M32 54 C32 54 10 38 10 22 C10 14 17 9 24 9 C28 9 31 12 32 15 C33 12 36 9 40 9 C47 9 54 14 54 22 C54 38 32 54 32 54 Z" fill="#ec4899" stroke="#ffffff" strokeWidth="1.8" />
      </svg>
    );
  }

  // =========================================================================
  // FUTURISTIC FRUITS (Unmistakable Botanical Fruit Silhouettes)
  // =========================================================================
  if (visualKey === 'crystal_strawberry' || visualKey === 'photon_berry') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,63,94,0.88)]">
        <path d="M18 22 C16 32 23 54 32 54 C41 54 48 32 46 22 C41 18 23 18 18 22 Z" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.7" />
        <path d="M22 19 L27 12 L32 18 L37 12 L42 19 L32 24 Z" fill="#34d399" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="27" cy="30" r="1.4" fill="#fef08a" />
        <circle cx="37" cy="30" r="1.4" fill="#fef08a" />
        <circle cx="32" cy="38" r="1.4" fill="#fef08a" />
        <circle cx="28" cy="44" r="1.4" fill="#fef08a" />
        <circle cx="36" cy="44" r="1.4" fill="#fef08a" />
      </svg>
    );
  }

  if (visualKey === 'golden_apple') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(250,204,21,0.9)]">
        <path d="M32 18 C25 14 14 18 14 32 C14 46 22 55 29 53 C31 52 33 52 35 53 C42 55 50 46 50 32 C50 18 39 14 32 18 Z" fill="#fbbf24" stroke="#fffbeb" strokeWidth="1.7" />
        <path d="M32 18 V10" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
        <path d="M33 13 C38 8 44 10 43 15 C39 16 35 15 33 13 Z" fill="#34d399" stroke="#ffffff" strokeWidth="1" />
        <ellipse cx="23" cy="27" rx="3" ry="6" transform="rotate(-18 23 27)" fill="#ffffff" opacity="0.45" />
      </svg>
    );
  }

  if (visualKey === 'galaxy_watermelon' || visualKey === 'chrono_melon_core') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(236,72,153,0.88)]">
        <path d="M10 34 C14 52 50 52 54 34 Z" fill="#10b981" stroke="#67e8f9" strokeWidth="1.6" />
        <path d="M14 34 C18 47 46 47 50 34 Z" fill="#ec4899" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="25" cy="39" r="1.6" fill="#0f172a" />
        <circle cx="32" cy="42" r="1.6" fill="#0f172a" />
        <circle cx="39" cy="39" r="1.6" fill="#0f172a" />
      </svg>
    );
  }

  if (visualKey === 'neon_orange') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(251,146,60,0.9)]">
        <circle cx="32" cy="34" r="18" fill="#fb923c" stroke="#fef08a" strokeWidth="1.8" />
        <circle cx="32" cy="34" r="13" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="4 4" />
        <path d="M32 16 C36 10 42 10 41 15 C37 16 34 16 32 16 Z" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.1" />
      </svg>
    );
  }

  if (visualKey === 'rainbow_grapes' || visualKey === 'nebula_grape_pod') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(168,85,247,0.9)]">
        <path d="M32 8 V17" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
        <circle cx="24" cy="24" r="6" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="33" cy="24" r="6" fill="#a855f7" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="41" cy="24" r="6" fill="#f472b6" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="28" cy="34" r="6" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="37" cy="34" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="32" cy="44" r="6" fill="#c084fc" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
    );
  }

  if (visualKey === 'crystal_cherry' || visualKey === 'solar_cherry_twin') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,63,94,0.88)]">
        <path d="M32 11 Q24 24 22 36 M32 11 Q40 24 42 36" fill="none" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M32 11 C38 8 44 10 42 15 C37 16 34 14 32 11 Z" fill="#22d3ee" />
        <circle cx="21" cy="43" r="10" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.6" />
        <circle cx="43" cy="43" r="10" fill="#ec4899" stroke="#ffffff" strokeWidth="1.6" />
        <circle cx="18" cy="39" r="2.2" fill="#ffffff" opacity="0.65" />
        <circle cx="40" cy="39" r="2.2" fill="#ffffff" opacity="0.65" />
      </svg>
    );
  }

  if (visualKey === 'cosmic_pineapple') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(250,204,21,0.9)]">
        <path d="M26 22 L20 10 L29 17 L32 7 L35 17 L44 10 L38 22 Z" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" />
        <ellipse cx="32" cy="39" rx="14" ry="17" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.7" />
        <line x1="22" y1="29" x2="42" y2="49" stroke="#fef08a" strokeWidth="1.2" opacity="0.7" />
        <line x1="42" y1="29" x2="22" y2="49" stroke="#fef08a" strokeWidth="1.2" opacity="0.7" />
      </svg>
    );
  }

  if (visualKey === 'hologram_mango' || visualKey === 'vortex_mango_prism') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(251,191,36,0.88)]">
        <defs>
          <linearGradient id={`mng-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <path d="M36 14 C48 16 52 30 44 42 C37 52 24 55 18 48 C14 43 22 36 22 28 C22 19 28 12 36 14 Z" fill={`url(#mng-${uid})`} stroke="#ffffff" strokeWidth="1.7" />
        <path d="M36 14 C38 9 43 8 45 12" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'dimension_dragon_fruit' || visualKey === 'blue_dragon_fruit') {
    const isBlue = visualKey === 'blue_dragon_fruit';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(168,85,247,0.92)]">
        <polygon points="22,26 8,16 14,32 22,36" fill={isBlue ? '#38bdf8' : '#22d3ee'} stroke="#e0f2fe" strokeWidth="1.3" />
        <polygon points="42,26 56,16 50,32 42,36" fill={isBlue ? '#38bdf8' : '#22d3ee'} stroke="#e0f2fe" strokeWidth="1.3" />
        <ellipse cx="32" cy="34" rx="13" ry="19" fill={isBlue ? '#0ea5e9' : '#ec4899'} stroke="#ffffff" strokeWidth="1.7" />
        <ellipse cx="32" cy="35" rx="7" ry="12" fill="#f8fafc" opacity="0.82" />
        <circle cx="30" cy="33" r="1.2" fill="#0f172a" />
        <circle cx="34" cy="37" r="1.2" fill="#0f172a" />
      </svg>
    );
  }

  if (visualKey === 'aurora_peach' || visualKey === 'aether_peach' || visualKey === 'nova_lychee' || visualKey === 'quantum_fig') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(244,114,182,0.88)]">
        <path d="M32 20 C24 15 14 21 15 35 C16 46 25 53 32 54 C39 53 48 46 49 35 C50 21 40 15 32 20 Z" fill="#f472b6" stroke="#ffffff" strokeWidth="1.7" />
        <path d="M32 20 Q30 35 32 54" fill="none" stroke="#fef08a" strokeWidth="1.6" opacity="0.65" />
        <path d="M32 18 C36 10 43 10 42 15 C38 17 34 17 32 18 Z" fill="#34d399" stroke="#ffffff" strokeWidth="1.1" />
      </svg>
    );
  }

  if (visualKey === 'plasma_fruit' || visualKey === 'celestial_orb_fruit' || visualKey === 'astral_ambrosia_pod') {
    const isOrb = visualKey === 'celestial_orb_fruit';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(236,72,153,0.9)]">
        <ellipse cx="32" cy="34" rx="25" ry="9" transform="rotate(-24 32 34)" fill="none" stroke="#22d3ee" strokeWidth="2" />
        <circle cx="32" cy="34" r="15" fill={isOrb ? '#38bdf8' : '#ec4899'} fillOpacity="0.82" stroke="#ffffff" strokeWidth="1.7" />
        <circle cx="32" cy="34" r="6" fill="#fef08a" />
      </svg>
    );
  }

  return null;
}

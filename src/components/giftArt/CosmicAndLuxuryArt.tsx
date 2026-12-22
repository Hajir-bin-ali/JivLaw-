import React from 'react';

interface ArtProps {
  visualKey: string;
  uid: string;
}

export function renderCosmicAndLuxuryArt({ visualKey, uid }: ArtProps): React.ReactNode | null {
  // 1. Aurora Crystal Star & Faceted Star Variants
  if (visualKey === 'aurora_crystal_star' || visualKey === 'sovereign_aurora_star' || visualKey === 'eternal_star_sanctuary') {
    const isHalo = visualKey === 'eternal_star_sanctuary';
    const isSov = visualKey === 'sovereign_aurora_star';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(168,85,247,0.9)]">
        <defs>
          <linearGradient id={`acs-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isSov ? '#fef08a' : '#38bdf8'} />
            <stop offset="45%" stopColor="#a855f7" />
            <stop offset="80%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="32" rx="26" ry="9" transform="rotate(-22 32 32)" fill="none" stroke="#67e8f9" strokeWidth="1.4" strokeOpacity="0.65" />
        {isHalo && <circle cx="32" cy="32" r="24" fill="none" stroke="#fde047" strokeWidth="1.2" strokeDasharray="3 3" />}
        <polygon points="32,5 39,23 58,25 43,37 47,56 32,46 17,56 21,37 6,25 25,23" fill={`url(#acs-${uid})`} stroke="#f8fafc" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="32,5 39,23 32,33 25,23" fill="#ffffff" opacity="0.48" />
        <polygon points="32,33 58,25 43,37" fill="#fde047" opacity="0.34" />
        <circle cx="32" cy="32" r="4.5" fill="#ffffff" opacity="0.92" />
      </svg>
    );
  }

  // 2. Shooting Star & Meteor Shower & Nebula Comet
  if (visualKey === 'shooting_star' || visualKey === 'meteor_shower' || visualKey === 'nebula_comet_arc') {
    const isShower = visualKey === 'meteor_shower';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(56,189,248,0.85)]">
        <defs>
          <linearGradient id={`met-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.1" />
            <stop offset="55%" stopColor="#a855f7" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#fef08a" />
          </linearGradient>
        </defs>
        <path d="M8 54 Q22 40 38 26" stroke={`url(#met-${uid})`} strokeWidth="5" strokeLinecap="round" fill="none" />
        {isShower && (
          <>
            <path d="M6 34 Q18 25 28 16" stroke={`url(#met-${uid})`} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M24 58 Q36 48 48 38" stroke={`url(#met-${uid})`} strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="28" cy="16" r="3" fill="#67e8f9" />
            <circle cx="48" cy="38" r="3" fill="#f472b6" />
          </>
        )}
        <polygon points="44,8 48,18 58,20 50,27 52,37 44,31 36,37 38,27 30,20 40,18" fill="#fef08a" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }

  // 3. Galaxy Nebula
  if (visualKey === 'galaxy_nebula') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(168,85,247,0.92)]">
        <defs>
          <radialGradient id={`neb-${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#f472b6" />
            <stop offset="68%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="24" fill={`url(#neb-${uid})`} />
        <path d="M32 32 C20 14 48 10 52 28 C55 42 30 56 14 42 C4 32 16 14 32 18" fill="none" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
        <path d="M32 32 C44 50 16 54 12 36 C10 22 34 10 50 22" fill="none" stroke="#f9a8d4" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        <circle cx="32" cy="32" r="5" fill="#fef9c3" />
        <circle cx="15" cy="18" r="2" fill="#ffffff" />
        <circle cx="50" cy="46" r="2" fill="#67e8f9" />
      </svg>
    );
  }

  // 4. Cosmic Planet & Saturn Ring
  if (visualKey === 'cosmic_planet' || visualKey === 'saturn_ring') {
    const isSaturn = visualKey === 'saturn_ring';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(56,189,248,0.88)]">
        <defs>
          <radialGradient id={`pl-${uid}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={isSaturn ? '#fef08a' : '#67e8f9'} />
            <stop offset="50%" stopColor={isSaturn ? '#f59e0b' : '#6366f1'} />
            <stop offset="100%" stopColor={isSaturn ? '#9333ea' : '#ec4899'} />
          </radialGradient>
        </defs>
        <path d="M6 38 A28 9 -20 0 1 58 26" fill="none" stroke="#22d3ee" strokeWidth="3.2" opacity="0.45" />
        <circle cx="32" cy="32" r="15" fill={`url(#pl-${uid})`} stroke="#f0f9ff" strokeWidth="1.5" />
        <path d="M19 29 Q32 34 45 27" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" />
        <path d="M20 37 Q32 42 44 35" fill="none" stroke="#fef08a" strokeOpacity="0.4" strokeWidth="1.6" />
        <path d="M58 26 A28 9 -20 0 1 6 38" fill="none" stroke={isSaturn ? '#fde047' : '#67e8f9'} strokeWidth="3.6" strokeLinecap="round" />
        {!isSaturn && <circle cx="51" cy="14" r="3.5" fill="#f9a8d4" stroke="#ffffff" strokeWidth="1" />}
      </svg>
    );
  }

  // 5. Crystal Moon
  if (visualKey === 'crystal_moon') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(103,232,249,0.9)]">
        <defs>
          <linearGradient id={`mn-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <path
          d="M42 10 C26 10 14 22 14 34 C14 48 26 56 40 54 C46 53 50 50 53 46 C42 49 30 43 28 32 C26 21 33 13 42 10 Z"
          fill={`url(#mn-${uid})`}
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon points="22,26 26,34 20,42 16,33" fill="#ffffff" opacity="0.35" />
        <path d="M46 18 L48 23 L53 25 L48 27 L46 32 L44 27 L39 25 L44 23 Z" fill="#fde047" />
        <circle cx="52" cy="36" r="2.2" fill="#f9a8d4" />
      </svg>
    );
  }

  // 6. Supernova Burst & Pulsar & Quasar & Hypernova & Binary & Magic Star & Star Sparks
  if (
    visualKey === 'supernova_burst' ||
    visualKey === 'quasar_star_core' ||
    visualKey === 'hypernova_star' ||
    visualKey === 'pulsar_beacon' ||
    visualKey === 'magic_star' ||
    visualKey === 'binary_aurora_stars' ||
    visualKey === 'astral_star_cluster' ||
    visualKey === 'radiant_star_eclipse' ||
    visualKey.startsWith('star_')
  ) {
    const isBinary = visualKey === 'binary_aurora_stars' || visualKey === 'astral_star_cluster';
    const isEclipse = visualKey === 'radiant_star_eclipse';
    const isPulsar = visualKey === 'pulsar_beacon' || visualKey === 'quasar_star_core';
    const isSuper = visualKey === 'supernova_burst' || visualKey === 'hypernova_star';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(250,204,21,0.88)]">
        <defs>
          <linearGradient id={`sn-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        {isBinary ? (
          <>
            <ellipse cx="32" cy="32" rx="24" ry="12" transform="rotate(-24 32 32)" fill="none" stroke="#67e8f9" strokeWidth="1.6" strokeDasharray="3 3" />
            <polygon points="22,12 26,22 36,24 28,30 30,40 22,34 14,40 16,30 8,24 18,22" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.3" />
            <polygon points="44,24 47,32 56,34 49,39 51,48 44,43 37,48 39,39 32,34 41,32" fill="#f472b6" stroke="#ffffff" strokeWidth="1.3" />
          </>
        ) : isEclipse ? (
          <>
            <circle cx="32" cy="32" r="20" fill={`url(#sn-${uid})`} opacity="0.88" />
            <circle cx="35" cy="31" r="14" fill="#0f172a" stroke="#fde047" strokeWidth="2.2" />
            <path d="M10 32 L54 32" stroke="#67e8f9" strokeWidth="1.6" opacity="0.8" />
          </>
        ) : isPulsar ? (
          <>
            <line x1="10" y1="54" x2="54" y2="10" stroke="#67e8f9" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
            <circle cx="32" cy="32" r="11" fill={`url(#sn-${uid})`} stroke="#ffffff" strokeWidth="1.8" />
            <ellipse cx="32" cy="32" rx="22" ry="7" transform="rotate(35 32 32)" fill="none" stroke="#f9a8d4" strokeWidth="1.6" />
          </>
        ) : isSuper ? (
          <>
            <polygon points="32,4 37,24 58,14 42,32 58,50 37,40 32,60 27,40 6,50 22,32 6,14 27,24" fill={`url(#sn-${uid})`} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="32" cy="32" r="7" fill="#ffffff" />
          </>
        ) : (
          <>
            <path d="M32 6 L37 25 L56 32 L37 39 L32 58 L27 39 L8 32 L27 25 Z" fill={`url(#sn-${uid})`} stroke="#f8fafc" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="32" cy="32" r="5" fill="#ffffff" opacity="0.9" />
          </>
        )}
      </svg>
    );
  }

  // 7. Cosmic Universe / Infinite Galaxy / Starlight Portal / Wormhole / Supernova Orb
  if (
    visualKey === 'galaxy_universe' ||
    visualKey === 'cosmic_universe' ||
    visualKey === 'infinite_galaxy' ||
    visualKey === 'starlight_portal' ||
    visualKey === 'wormhole_ring' ||
    visualKey === 'supernova_nebula_orb'
  ) {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_18px_rgba(168,85,247,0.94)]">
        <defs>
          <linearGradient id={`uni-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="48%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(-24 32 32)" fill="none" stroke={`url(#uni-${uid})`} strokeWidth="3.2" />
        <ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(24 32 32)" fill="none" stroke="#e0f2fe" strokeWidth="1.8" opacity="0.82" />
        <circle cx="32" cy="32" r="10.5" fill={`url(#uni-${uid})`} stroke="#ffffff" strokeWidth="1.6" />
        <circle cx="14" cy="18" r="2.4" fill="#fde047" />
        <circle cx="50" cy="46" r="2.4" fill="#67e8f9" />
      </svg>
    );
  }

  // 8. Diamonds (Royal Diamond, Diamond Aurora, Cosmic Diamond, Crystal Heart, Geode)
  if (
    visualKey === 'royal_diamond' ||
    visualKey === 'diamond_aurora' ||
    visualKey === 'cosmic_diamond' ||
    visualKey === 'aurora_geode_heart' ||
    visualKey === 'crystal_heart'
  ) {
    const isHeart = visualKey === 'crystal_heart' || visualKey === 'aurora_geode_heart';
    const isCosmic = visualKey === 'cosmic_diamond';
    const isRoyal = visualKey === 'royal_diamond';
    if (isHeart) {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(244,114,182,0.88)]">
          <defs>
            <linearGradient id={`hrt-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="50%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <path d="M32 56 C32 56 8 40 8 23 C8 14 15 8 23 8 C28 8 31 11 32 14 C33 11 36 8 41 8 C49 8 56 14 56 23 C56 40 32 56 32 56 Z" fill={`url(#hrt-${uid})`} stroke="#fdf2f8" strokeWidth="2" />
          <polygon points="32,16 19,25 32,49 45,25" fill="#ffffff" opacity="0.3" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(56,189,248,0.92)]">
        <defs>
          <linearGradient id={`dia-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isRoyal ? '#fef08a' : isCosmic ? '#f472b6' : '#cffafe'} />
            <stop offset="50%" stopColor={isRoyal ? '#38bdf8' : isCosmic ? '#7e22ce' : '#38bdf8'} />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <polygon points="18,12 46,12 56,26 32,56 8,26" fill={`url(#dia-${uid})`} stroke="#f0f9ff" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="18,12 46,12 39,26 25,26" fill="#ffffff" opacity="0.48" />
        <polygon points="25,26 39,26 32,56" fill="#ffffff" opacity="0.22" />
        <line x1="8" y1="26" x2="56" y2="26" stroke="#ffffff" strokeWidth="1.4" opacity="0.75" />
      </svg>
    );
  }

  // 9. Crowns & Tiaras (Crystal Crown, Golden Crown, Supernova Crown, Diamond Tiara)
  if (
    visualKey === 'crystal_crown' ||
    visualKey === 'golden_crown' ||
    visualKey === 'supernova' ||
    visualKey === 'tiara'
  ) {
    const isCrystal = visualKey === 'crystal_crown' || visualKey === 'tiara';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(250,204,21,0.88)]">
        <defs>
          <linearGradient id={`crn-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isCrystal ? '#e0f2fe' : '#fef08a'} />
            <stop offset="55%" stopColor={isCrystal ? '#38bdf8' : '#f59e0b'} />
            <stop offset="100%" stopColor={isCrystal ? '#c084fc' : '#ec4899'} />
          </linearGradient>
        </defs>
        <path d="M10 46 L14 20 L25 32 L32 13 L39 32 L50 20 L54 46 Z" fill={`url(#crn-${uid})`} stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="10" y="46" width="44" height="7" rx="3" fill={isCrystal ? '#67e8f9' : '#fde047'} stroke="#ffffff" strokeWidth="1.3" />
        <circle cx="32" cy="11" r="3" fill="#67e8f9" />
        <polygon points="32,30 36,36 32,42 28,36" fill="#ffffff" opacity="0.88" />
      </svg>
    );
  }

  // 10. Necklaces (Golden Necklace, Emerald Necklace)
  if (visualKey === 'golden_necklace' || visualKey === 'necklace') {
    const isGold = visualKey === 'golden_necklace';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(250,204,21,0.85)]">
        <path d="M14 14 C16 32 23 41 32 41 C41 41 48 32 50 14" fill="none" stroke={isGold ? '#fde047' : '#67e8f9'} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M18 16 C20 30 25 37 32 37 C39 37 44 30 46 16" fill="none" stroke="#ffffff" strokeWidth="1.1" strokeDasharray="2 3" />
        <polygon points="32,37 41,47 32,57 23,47" fill={isGold ? '#f59e0b' : '#10b981'} stroke="#ffffff" strokeWidth="1.8" />
        <polygon points="32,40 37,47 32,53 27,47" fill="#ffffff" opacity="0.45" />
      </svg>
    );
  }

  // 11. Rings (Luxury Ring, Aurora Ring)
  if (visualKey === 'luxury_ring' || visualKey === 'ring') {
    const isLux = visualKey === 'luxury_ring';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(103,232,249,0.88)]">
        <circle cx="32" cy="39" r="16" fill="none" stroke={isLux ? '#fde047' : '#38bdf8'} strokeWidth="5.2" />
        <circle cx="32" cy="39" r="16" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.7" />
        <polygon points="24,18 32,9 40,18 32,26" fill={isLux ? '#f472b6' : '#67e8f9'} stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="32,9 36,18 32,23 28,18" fill="#ffffff" opacity="0.5" />
      </svg>
    );
  }

  // 12. Aurora Treasure Chest & Magic Jewel Box
  if (visualKey === 'aurora_treasure_chest' || visualKey === 'magic_jewel_box') {
    const isChest = visualKey === 'aurora_treasure_chest';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(250,204,21,0.9)]">
        <defs>
          <linearGradient id={`box-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isChest ? '#f59e0b' : '#a855f7'} />
            <stop offset="100%" stopColor={isChest ? '#7c3aed' : '#38bdf8'} />
          </linearGradient>
        </defs>
        <path d="M12 24 C16 14 48 14 52 24 Z" fill={isChest ? '#d97706' : '#c084fc'} stroke="#fef08a" strokeWidth="1.6" />
        <rect x="12" y="28" width="40" height="24" rx="4" fill={`url(#box-${uid})`} stroke="#ffffff" strokeWidth="1.6" />
        <circle cx="24" cy="26" r="4" fill="#38bdf8" />
        <circle cx="32" cy="24" r="4.8" fill="#fef08a" />
        <circle cx="40" cy="26" r="4" fill="#f472b6" />
        <rect x="28" y="34" width="8" height="9" rx="2" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
    );
  }

  // 13. Royal Scepter & Tourmaline Key
  if (visualKey === 'royal_scepter' || visualKey === 'tourmaline_key') {
    const isScepter = visualKey === 'royal_scepter';
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(253,224,71,0.9)]">
        <line x1="14" y1="54" x2="42" y2="26" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
        {isScepter ? (
          <>
            <polygon points="44,8 55,19 44,30 33,19" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="44" cy="19" r="4.5" fill="#f472b6" />
          </>
        ) : (
          <>
            <circle cx="45" cy="19" r="9" fill="none" stroke="#67e8f9" strokeWidth="3.5" />
            <path d="M14 54 L20 58 M19 49 L25 53" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </svg>
    );
  }

  // 14. Prism Glasses
  if (visualKey === 'prism_glasses' || visualKey === 'glasses') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_14px_rgba(168,85,247,0.85)]">
        <polygon points="8,24 27,24 24,40 11,40" fill="#22d3ee" fillOpacity="0.6" stroke="#ffffff" strokeWidth="2" />
        <polygon points="37,24 56,24 53,40 40,40" fill="#f472b6" fillOpacity="0.6" stroke="#ffffff" strokeWidth="2" />
        <path d="M27 27 L37 27" stroke="#fde047" strokeWidth="2.5" />
        <line x1="12" y1="28" x2="20" y2="37" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
        <line x1="41" y1="28" x2="49" y2="37" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
      </svg>
    );
  }

  // 15. Remaining Crystal Artifacts (Quartz Halo, Opal Cube, Sapphire Cube, Amethyst Spire, Prism Shield, Diamond Ark, Aurora Throne)
  if (
    visualKey === 'quartz_halo_shard' ||
    visualKey === 'opal_prism_cube' ||
    visualKey === 'sapphire_tesseract' ||
    visualKey === 'amethyst_spire' ||
    visualKey === 'prism_aegis_shield' ||
    visualKey === 'diamond_lotus_ark' ||
    visualKey === 'throne'
  ) {
    if (visualKey === 'prism_aegis_shield') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(56,189,248,0.88)]">
          <path d="M32 8 L52 16 V32 C52 44 42 53 32 57 C22 53 12 44 12 32 V16 Z" fill="#6366f1" fillOpacity="0.8" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="32,17 41,30 32,46 23,30" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.3" />
        </svg>
      );
    }
    if (visualKey === 'throne') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_16px_rgba(168,85,247,0.92)]">
          <path d="M18 14 L26 8 L32 14 L38 8 L46 14 V38 H18 Z" fill="#a855f7" stroke="#fde047" strokeWidth="1.6" />
          <rect x="14" y="38" width="36" height="9" rx="3" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
          <path d="M16 47 V56 M48 47 V56" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_15px_rgba(103,232,249,0.88)]">
        <defs>
          <linearGradient id={`crp-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <polygon points="32,6 50,24 44,52 32,58 20,52 14,24" fill={`url(#crp-${uid})`} stroke="#f8fafc" strokeWidth="1.7" strokeLinejoin="round" />
        <polygon points="32,6 42,26 32,46 22,26" fill="#ffffff" opacity="0.34" />
        <line x1="14" y1="24" x2="50" y2="24" stroke="#ffffff" strokeWidth="1.3" opacity="0.7" />
      </svg>
    );
  }

  return null;
}

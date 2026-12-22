export type GiftCategory =
  | 'Basic Gift'
  | 'Premium 3D Animated Gift'
  | 'Aurora & Cosmic'
  | 'Futuristic Food'
  | 'Futuristic Drinks'
  | 'Animals'
  | 'Futuristic Flowers'
  | 'Futuristic Fruits'
  | 'Luxury & Jewelry'
  | 'Futuristic Vehicles'
  | 'Music & Entertainment'
  | 'Fantasy & Magic';

export type GiftPriceBracket =
  | 'kecil'
  | 'reguler'
  | 'menengah'
  | 'premium'
  | 'spesial'
  | 'eksklusif'
  | 'legendary'
  | 'ultimate';

export type GiftAnimationTier =
  | 'small'
  | 'proportional3d'
  | 'premiumGlow'
  | 'exclusiveBurst'
  | 'legendaryCinema';

export interface MagicLexGiftDefinition {
  code: string;
  name: string;
  coins: number;
  category: GiftCategory;
  bracket: GiftPriceBracket;
  isMagicLexSpecial?: boolean;
  isAurora3D?: boolean;
  isFutureOrganic?: boolean;
  durationMs?: number;
  subtitle?: string;
  visualKey: string;
  imageUrl?: string;
  disableEffects?: boolean;
  effectLevel?: 1 | 2 | 3 | 4;
  accentGradient: string;
  glowColor: string;
}

export const GIFT_CATEGORIES: GiftCategory[] = [
  'Basic Gift',
  'Futuristic Flowers',
  'Futuristic Fruits',
  'Futuristic Food',
  'Futuristic Drinks',
  'Animals',
  'Fantasy & Magic',
];

export const JIVLO_TREASURE_CHEST_CODE = 'jivlo_treasure_chest';
export const JIVLO_TREASURE_CHEST_IMAGE_URL = '/assets/gifts/jivlo_treasure_chest.webp';

export const TREASURE_CHEST_DESIGN_OPTIONS: {
  id: 'aurora_crystal' | 'royal_gold' | 'nebula_violet';
  label: string;
  subtitle: string;
  glowClass: string;
  ringGradient: string;
}[] = [
  {
    id: 'aurora_crystal',
    label: 'Aurora Kristal',
    subtitle: 'Pink, Cyan & Biru Hologram',
    glowClass: 'drop-shadow-[0_0_16px_rgba(56,189,248,0.85)]',
    ringGradient: 'from-pink-400 via-cyan-300 to-purple-500',
  },
  {
    id: 'royal_gold',
    label: 'Emas Kerajaan',
    subtitle: 'Kilau Emas & Aurora Biru',
    glowClass: 'drop-shadow-[0_0_16px_rgba(251,191,36,0.88)]',
    ringGradient: 'from-amber-300 via-yellow-200 to-cyan-400',
  },
  {
    id: 'nebula_violet',
    label: 'Nebula Ungu',
    subtitle: 'Hologram Ungu & Pink Neon',
    glowClass: 'drop-shadow-[0_0_16px_rgba(192,132,252,0.88)]',
    ringGradient: 'from-fuchsia-400 via-purple-400 to-sky-400',
  },
];

export type GiftMotionArchetype =
  | 'bloom'
  | 'heartbeat'
  | 'flutter'
  | 'comet'
  | 'prism'
  | 'levitate'
  | 'leap'
  | 'dragon'
  | 'rocket'
  | 'cosmic';

export function getGiftMotionArchetype(visualKey: string): GiftMotionArchetype {
  if (
    visualKey.includes('flower') ||
    visualKey.includes('bloom') ||
    visualKey.includes('rose') ||
    visualKey.includes('lotus') ||
    visualKey.includes('tulip') ||
    visualKey.includes('sunflower') ||
    visualKey.includes('orchid') ||
    visualKey.includes('sakura') ||
    visualKey.includes('lily') ||
    visualKey.includes('flora') ||
    visualKey.includes('aurora_seed') ||
    visualKey.includes('tree') ||
    visualKey === 'bouquet' ||
    visualKey === 'solaris_garden_dome'
  ) {
    return 'bloom';
  }
  if (visualKey.includes('heart') || visualKey === 'love_aurora') {
    return 'heartbeat';
  }
  if (visualKey.includes('butterfly')) {
    return 'flutter';
  }
  if (
    visualKey.includes('star') ||
    visualKey.includes('comet') ||
    visualKey.includes('meteor') ||
    visualKey === 'pulsar_beacon' ||
    visualKey === 'quasar_star_core' ||
    visualKey === 'radiant_star_eclipse'
  ) {
    return 'comet';
  }
  if (
    visualKey.includes('diamond') ||
    visualKey.includes('crystal') ||
    visualKey.includes('prism') ||
    visualKey.includes('crown') ||
    visualKey.includes('necklace') ||
    visualKey.includes('ring') ||
    visualKey.includes('scepter') ||
    visualKey.includes('treasure') ||
    visualKey.includes('jewel') ||
    visualKey.includes('fruit') ||
    visualKey.includes('strawberry') ||
    visualKey.includes('apple') ||
    visualKey.includes('watermelon') ||
    visualKey.includes('orange') ||
    visualKey.includes('grapes') ||
    visualKey.includes('cherry') ||
    visualKey.includes('pineapple') ||
    visualKey.includes('mango') ||
    visualKey.includes('peach') ||
    visualKey.includes('lychee') ||
    visualKey.includes('fig') ||
    visualKey.includes('berry') ||
    visualKey.includes('melon') ||
    visualKey.includes('ambrosia') ||
    visualKey.includes('sapphire') ||
    visualKey.includes('opal') ||
    visualKey.includes('amethyst') ||
    visualKey.includes('quartz') ||
    visualKey.includes('tourmaline') ||
    visualKey === 'tiara' ||
    visualKey === 'glasses' ||
    visualKey === 'throne'
  ) {
    return 'prism';
  }
  if (
    visualKey.includes('unicorn') ||
    visualKey.includes('dolphin') ||
    visualKey.includes('whale') ||
    visualKey.includes('swan') ||
    visualKey.includes('lion') ||
    visualKey.includes('tiger') ||
    visualKey.includes('wolf') ||
    visualKey.includes('cat') ||
    visualKey.includes('rabbit') ||
    visualKey === 'pegasus' ||
    visualKey === 'bunny' ||
    visualKey === 'kitty_paw' ||
    visualKey === 'shiba'
  ) {
    return 'leap';
  }
  if (
    visualKey.includes('dragon') ||
    visualKey.includes('phoenix') ||
    visualKey.includes('eagle') ||
    visualKey.includes('peacock') ||
    visualKey.includes('fairy') ||
    visualKey.includes('wing')
  ) {
    return 'dragon';
  }
  if (
    visualKey.includes('rocket') ||
    visualKey.includes('ship') ||
    visualKey.includes('car') ||
    visualKey.includes('motorcycle') ||
    visualKey.includes('yacht') ||
    visualKey.includes('carriage') ||
    visualKey === 'hoverboard' ||
    visualKey === 'scooter'
  ) {
    return 'rocket';
  }
  if (
    visualKey.includes('galaxy') ||
    visualKey.includes('cosmic') ||
    visualKey.includes('nebula') ||
    visualKey.includes('planet') ||
    visualKey.includes('saturn') ||
    visualKey.includes('moon') ||
    visualKey.includes('portal') ||
    visualKey.includes('wormhole') ||
    visualKey.includes('eternity') ||
    visualKey.includes('supernova') ||
    visualKey.includes('castle') ||
    visualKey.includes('citadel') ||
    visualKey.includes('sword') ||
    visualKey === 'stage' ||
    visualKey === 'dj'
  ) {
    return 'cosmic';
  }
  return 'levitate';
}

export function getGiftTierInfo(coins: number): {
  tier: GiftAnimationTier;
  durationMs: number;
  bracket: GiftPriceBracket;
  bracketLabel: string;
} {
  if (coins >= 100000) {
    return { tier: 'legendaryCinema', durationMs: 4350, bracket: 'ultimate', bracketLabel: 'Cosmic Ultimate' };
  }
  if (coins >= 50000) {
    return { tier: 'legendaryCinema', durationMs: 4200, bracket: 'ultimate', bracketLabel: 'Galaxy Ultimate' };
  }
  if (coins >= 10000) {
    return { tier: 'legendaryCinema', durationMs: 4050, bracket: 'ultimate', bracketLabel: 'Sinematik Ultimate' };
  }
  if (coins >= 5000) {
    return { tier: 'exclusiveBurst', durationMs: 3650, bracket: 'legendary', bracketLabel: 'Legendary Spektakuler' };
  }
  if (coins >= 1000) {
    return { tier: 'exclusiveBurst', durationMs: 3450, bracket: 'eksklusif', bracketLabel: 'Eksklusif Spektakuler' };
  }
  if (coins >= 500) {
    return { tier: 'premiumGlow', durationMs: 3100, bracket: 'spesial', bracketLabel: 'Aurora 3D Spesial' };
  }
  if (coins >= 100) {
    return { tier: 'proportional3d', durationMs: 2850, bracket: 'premium', bracketLabel: 'Aurora 3D' };
  }
  if (coins >= 51) {
    return { tier: 'small', durationMs: 2550, bracket: 'menengah', bracketLabel: 'Menengah' };
  }
  if (coins >= 10) {
    return { tier: 'small', durationMs: 2450, bracket: 'reguler', bracketLabel: 'Reguler' };
  }
  return { tier: 'small', durationMs: 2400, bracket: 'kecil', bracketLabel: 'Kecil' };
}

function deriveBracket(coins: number): GiftPriceBracket {
  if (coins >= 10000) return 'ultimate';
  if (coins >= 5000) return 'legendary';
  if (coins >= 1000) return 'eksklusif';
  if (coins >= 500) return 'spesial';
  if (coins >= 100) return 'premium';
  if (coins >= 51) return 'menengah';
  if (coins >= 10) return 'reguler';
  return 'kecil';
}

const GRADIENT_BY_CATEGORY: Record<GiftCategory, string[]> = {
  'Basic Gift': [
    'from-sky-400/90 via-indigo-400/90 to-pink-400/90',
    'from-cyan-400/90 via-purple-400/90 to-fuchsia-400/90',
  ],
  'Premium 3D Animated Gift': [
    'from-amber-400/90 via-yellow-500/85 to-amber-600/90',
    'from-amber-300/95 via-orange-400/90 to-yellow-500/90',
    'from-yellow-400/90 via-amber-500/90 to-orange-500/90',
  ],
  'Aurora & Cosmic': [
    'from-sky-400/90 via-purple-500/90 to-pink-400/90',
    'from-cyan-400/90 via-indigo-500/90 to-amber-300/90',
    'from-amber-300/90 via-cyan-400/90 to-fuchsia-500/90',
  ],
  'Futuristic Food': [
    'from-amber-400/90 via-pink-500/90 to-cyan-400/90',
    'from-rose-400/90 via-amber-400/90 to-purple-500/90',
    'from-cyan-400/90 via-fuchsia-500/90 to-amber-300/90',
  ],
  'Futuristic Drinks': [
    'from-cyan-400/90 via-purple-500/90 to-pink-400/90',
    'from-sky-400/90 via-emerald-400/90 to-purple-500/90',
    'from-amber-300/90 via-cyan-400/90 to-pink-500/90',
  ],
  Animals: [
    'from-cyan-400/90 via-indigo-500/90 to-fuchsia-500/90',
    'from-amber-400/95 via-rose-500/90 to-purple-600/90',
    'from-sky-400/90 via-cyan-300/90 to-pink-400/90',
  ],
  'Futuristic Flowers': [
    'from-cyan-400/90 via-blue-500/85 to-pink-400/90',
    'from-pink-500/90 via-purple-500/90 to-cyan-400/90',
    'from-emerald-300/90 via-cyan-400/90 to-fuchsia-400/90',
  ],
  'Futuristic Fruits': [
    'from-blue-500/90 via-pink-500/90 to-cyan-300/90',
    'from-amber-300/95 via-cyan-400/90 to-purple-600/90',
    'from-pink-500/95 via-violet-600/95 to-cyan-400/95',
  ],
  'Luxury & Jewelry': [
    'from-cyan-300/90 via-sky-400/90 to-purple-500/90',
    'from-amber-300/95 via-yellow-400/90 to-pink-500/90',
    'from-cyan-400/95 via-emerald-400/90 to-purple-500/95',
  ],
  'Futuristic Vehicles': [
    'from-cyan-400/95 via-blue-500/95 to-purple-600/95',
    'from-sky-400/95 via-indigo-500/95 to-pink-500/95',
    'from-cyan-300/95 via-sky-500/95 to-amber-300/95',
  ],
  'Music & Entertainment': [
    'from-purple-500/95 via-cyan-400/95 to-pink-500/95',
    'from-sky-400/90 via-fuchsia-500/90 to-amber-300/90',
    'from-cyan-400/95 via-purple-600/95 to-pink-500/95',
  ],
  'Fantasy & Magic': [
    'from-amber-300/95 via-fuchsia-500/95 to-cyan-400/95',
    'from-purple-500/95 via-pink-500/95 to-cyan-400/95',
    'from-cyan-300/95 via-purple-600/95 to-amber-300/95',
  ],
};

const GLOW_BY_CATEGORY: Record<GiftCategory, string> = {
  'Basic Gift': 'rgba(129,140,248,0.88)',
  'Premium 3D Animated Gift': 'rgba(251,191,36,0.92)',
  'Aurora & Cosmic': 'rgba(56,189,248,0.9)',
  'Futuristic Food': 'rgba(251,191,36,0.88)',
  'Futuristic Drinks': 'rgba(34,211,238,0.88)',
  Animals: 'rgba(168,85,247,0.9)',
  'Futuristic Flowers': 'rgba(244,114,182,0.86)',
  'Futuristic Fruits': 'rgba(236,72,153,0.88)',
  'Luxury & Jewelry': 'rgba(250,204,21,0.9)',
  'Futuristic Vehicles': 'rgba(56,189,248,0.92)',
  'Music & Entertainment': 'rgba(192,132,252,0.9)',
  'Fantasy & Magic': 'rgba(232,121,249,0.94)',
};

export const MAGIC_LEX_GIFTS: MagicLexGiftDefinition[] = [
  {
    code: 'crystal_strawberry_live',
    name: 'Crystal Strawberry 🍓',
    coins: 10,
    category: 'Futuristic Fruits',
    bracket: 'reguler',
    durationMs: 2800,
    visualKey: 'crystal_strawberry_live',
    imageUrl: '/assets/aistudio/Screenshot_20261208-220856_bbe663d5.png',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-slate-900/80 via-slate-900/80 to-slate-900/80',
    glowColor: 'transparent',
  },
  {
    code: 'crystal_star',
    name: 'Crystal Star',
    coins: 1,
    category: 'Basic Gift',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'crystal_star',
    imageUrl: '/assets/crystal-star.png',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-slate-900/80 via-slate-900/80 to-slate-900/80',
    glowColor: 'transparent',
  },
  {
    code: 'mawar_merah',
    name: 'Mawar Merah',
    coins: 1,
    category: 'Futuristic Flowers',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: '3D Flower Gift',
    visualKey: 'mawar_merah',
    imageUrl: '/assets/gifts/mawar_merah.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-rose-500/75 via-red-500/70 to-amber-300/60',
    glowColor: 'rgba(244,63,94,0.65)',
  },
  {
    code: 'bunga_tulip',
    name: 'Bunga Tulip',
    coins: 1,
    category: 'Futuristic Flowers',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: '3D Flower Gift',
    visualKey: 'bunga_tulip',
    imageUrl: '/assets/gifts/bunga_tulip.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-pink-400/75 via-rose-400/70 to-emerald-300/60',
    glowColor: 'rgba(244,114,182,0.62)',
  },
  {
    code: 'bunga_teratai',
    name: 'Bunga Teratai',
    coins: 1,
    category: 'Futuristic Flowers',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: '3D Flower Gift',
    visualKey: 'bunga_teratai',
    imageUrl: '/assets/gifts/bunga_teratai.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-rose-300/75 via-pink-400/70 to-amber-300/65',
    glowColor: 'rgba(251,113,133,0.62)',
  },
  {
    code: 'bunga_matahari',
    name: 'Bunga Matahari',
    coins: 1,
    category: 'Futuristic Flowers',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: '3D Flower Gift',
    visualKey: 'bunga_matahari',
    imageUrl: '/assets/gifts/bunga_matahari.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-amber-400/80 via-yellow-400/75 to-orange-400/65',
    glowColor: 'rgba(250,204,21,0.68)',
  },
  {
    code: 'bunga_anggrek',
    name: 'Bunga Anggrek',
    coins: 1,
    category: 'Futuristic Flowers',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: '3D Flower Gift',
    visualKey: 'bunga_anggrek',
    imageUrl: '/assets/gifts/bunga_anggrek.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-purple-400/75 via-fuchsia-400/70 to-white/60',
    glowColor: 'rgba(192,132,252,0.65)',
  },
  {
    code: 'bunga_melati',
    name: 'Bunga Melati',
    coins: 1,
    category: 'Futuristic Flowers',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: '3D Flower Gift',
    visualKey: 'bunga_melati',
    imageUrl: '/assets/gifts/bunga_melati.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-sky-200/75 via-white/75 to-emerald-200/65',
    glowColor: 'rgba(226,232,240,0.65)',
  },
  {
    code: 'pisang',
    name: 'Pisang',
    coins: 5,
    category: 'Futuristic Fruits',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'pisang',
    imageUrl: '/assets/gifts/pisang.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'mangga',
    name: 'Mangga',
    coins: 5,
    category: 'Futuristic Fruits',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'mangga',
    imageUrl: '/assets/gifts/mangga.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'anggur',
    name: 'Anggur',
    coins: 5,
    category: 'Futuristic Fruits',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'anggur',
    imageUrl: '/assets/gifts/anggur.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'ceri',
    name: 'Ceri',
    coins: 5,
    category: 'Futuristic Fruits',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'ceri',
    imageUrl: '/assets/gifts/ceri.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'semangka',
    name: 'Semangka',
    coins: 5,
    category: 'Futuristic Fruits',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'semangka',
    imageUrl: '/assets/gifts/semangka.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'alpukat',
    name: 'Alpukat',
    coins: 5,
    category: 'Futuristic Fruits',
    bracket: 'kecil',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'alpukat',
    imageUrl: '/assets/gifts/alpukat.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'pink_dragon',
    name: 'Pink Dragon',
    coins: 10,
    category: 'Futuristic Fruits',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'pink_dragon',
    imageUrl: '/assets/gifts/pink_dragon.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'crystal_love',
    name: 'Crystal Love',
    coins: 10,
    category: 'Basic Gift',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'crystal_love',
    imageUrl: '/assets/gifts/crystal_love.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'golden_orange',
    name: 'Golden Orange',
    coins: 10,
    category: 'Futuristic Fruits',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'golden_orange',
    imageUrl: '/assets/gifts/golden_orange.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'royal_apple',
    name: 'Royal Apple',
    coins: 10,
    category: 'Futuristic Fruits',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'royal_apple',
    imageUrl: '/assets/gifts/royal_apple.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'pizza_love',
    name: 'Pizza Love',
    coins: 10,
    category: 'Futuristic Food',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'pizza_love',
    imageUrl: '/assets/gifts/pizza_love.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'pink_butterfly',
    name: 'Pink Butterfly',
    coins: 10,
    category: 'Animals',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'pink_butterfly',
    imageUrl: '/assets/gifts/pink_butterfly.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'strawberry_ice',
    name: 'Strawberry Ice',
    coins: 10,
    category: 'Futuristic Food',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'strawberry_ice',
    imageUrl: '/assets/gifts/strawberry_ice.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'royal_coffee',
    name: 'Royal Coffee',
    coins: 10,
    category: 'Futuristic Drinks',
    bracket: 'reguler',
    durationMs: 2800,
    subtitle: 'Animated Sticker Gift',
    visualKey: 'royal_coffee',
    imageUrl: '/assets/gifts/royal_coffee.webp',
    disableEffects: true,
    effectLevel: 1,
    accentGradient: 'from-transparent via-transparent to-transparent',
    glowColor: 'transparent',
  },
  {
    code: 'crystal_palace',
    name: 'Istana Kristal',
    coins: 25000,
    category: 'Fantasy & Magic',
    bracket: 'ultimate',
    isMagicLexSpecial: true,
    isAurora3D: true,
    durationMs: 5000,
    subtitle: 'Full-Screen 5s 3D Drone Orbit Gift',
    visualKey: 'crystal_palace',
    imageUrl: '/assets/aistudio/Screenshot_20261212-192237_5a00d71f.png',
    disableEffects: false,
    effectLevel: 4,
    accentGradient: 'from-amber-300/95 via-fuchsia-500/95 to-cyan-400/95',
    glowColor: 'rgba(251,191,36,0.92)',
  },
  {
    code: JIVLO_TREASURE_CHEST_CODE,
    name: 'Jivlo Treasure Chest',
    coins: 100,
    category: 'Fantasy & Magic',
    bracket: 'premium',
    isMagicLexSpecial: true,
    isAurora3D: true,
    durationMs: 3600,
    subtitle: 'Peti Hadiah STAR Acak untuk Penonton',
    visualKey: JIVLO_TREASURE_CHEST_CODE,
    imageUrl: JIVLO_TREASURE_CHEST_IMAGE_URL,
    disableEffects: false,
    effectLevel: 3,
    accentGradient: 'from-pink-400/90 via-purple-500/90 to-cyan-400/90',
    glowColor: 'rgba(56,189,248,0.88)',
  },
];

export function findMagicLexGift(giftCode: string): MagicLexGiftDefinition | undefined {
  const normalized = giftCode.trim();
  if (!normalized) return undefined;
  return MAGIC_LEX_GIFTS.find(
    (g) => g.code === normalized || g.name.trim().toLowerCase() === normalized.toLowerCase()
  );
}

export function findMagicLexGiftInText(text: string): MagicLexGiftDefinition | undefined {
  if (!text) return undefined;
  const giftPortion = text.split('→')[0] || text;
  const lower = giftPortion.toLowerCase();
  return MAGIC_LEX_GIFTS.find(
    (g) =>
      giftPortion.includes(g.name) ||
      lower.includes(g.name.toLowerCase()) ||
      lower.includes(g.code.toLowerCase())
  );
}

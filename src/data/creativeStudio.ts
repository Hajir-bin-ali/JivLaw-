import type {
  BackDecorationType,
  BeautyFilterId,
  CreativeTemplateId,
  FaceEffectConfig,
  FaceTrackingEffectStyle,
  FrontDecorationType,
  TemplateCategoryId,
  TemplateTransitionType,
} from '../types/jivlaw';

export type CameraBeautyThumbnailMotif =
  | 'natural'
  | 'soft-glow'
  | 'smooth-skin'
  | 'bright-face'
  | 'pink-blush'
  | 'rose-lips'
  | 'korean-style'
  | 'glamour'
  | 'doll-face'
  | 'freckles'
  | 'sparkle-eyes'
  | 'sun-kissed'
  | 'aurora'
  | 'fantasy'
  | 'artistic';

export interface BeautyFilterDefinition {
  id: BeautyFilterId;
  label: string;
  category: 'beauty' | 'tone' | 'aurora' | 'classic';
  swatchGradient: string;
  thumbnailMotif?: CameraBeautyThumbnailMotif;
  thumbnailUrl?: string;
  /** Values at 100% intensity (interpolated linearly against neutral 1 / 0 at 0%) */
  brightness: number; // neutral = 1
  contrast: number;   // neutral = 1
  saturate: number;   // neutral = 1
  sepia: number;      // neutral = 0
  hueRotate: number;  // neutral = 0 deg
  warmTintAlpha?: number;
  roseTintAlpha?: number;
  auroraGlowAlpha?: number;
  vignetteAlpha?: number;
  fantasyAlpha?: number;
  artisticAlpha?: number;
}

/**
 * Exact 15 Real-Time Camera Beauty Effects & Face Filters for JivLaw Camera
 */
export const CAMERA_BEAUTY_PRESETS: BeautyFilterDefinition[] = [
  {
    id: 'natural',
    label: 'Natural',
    category: 'beauty',
    swatchGradient: 'linear-gradient(145deg, #fde68a 0%, #fbcfe8 52%, #a5f3fc 100%)',
    thumbnailMotif: 'natural',
    thumbnailUrl: '/assets/beauty-thumbs/natural.jpg',
    brightness: 1.05,
    contrast: 0.99,
    saturate: 1.08,
    sepia: 0.03,
    hueRotate: -2,
    warmTintAlpha: 0.04,
  },
  {
    id: 'soft-glow',
    label: 'Soft Glow',
    category: 'beauty',
    swatchGradient: 'linear-gradient(145deg, #fef3c7 0%, #e0f2fe 50%, #fbcfe8 100%)',
    thumbnailMotif: 'soft-glow',
    thumbnailUrl: '/assets/beauty-thumbs/soft-glow.jpg',
    brightness: 1.09,
    contrast: 0.94,
    saturate: 1.09,
    sepia: 0.04,
    hueRotate: 0,
    auroraGlowAlpha: 0.14,
  },
  {
    id: 'smooth-skin',
    label: 'Smooth Skin',
    category: 'beauty',
    swatchGradient: 'linear-gradient(145deg, #fed7aa 0%, #fbcfe8 55%, #f5d0fe 100%)',
    thumbnailMotif: 'smooth-skin',
    thumbnailUrl: '/assets/beauty-thumbs/smooth-skin.jpg',
    brightness: 1.06,
    contrast: 0.92,
    saturate: 1.05,
    sepia: 0.05,
    hueRotate: -1,
    warmTintAlpha: 0.06,
  },
  {
    id: 'bright-face',
    label: 'Bright Face',
    category: 'beauty',
    swatchGradient: 'linear-gradient(145deg, #ffffff 0%, #bae6fd 55%, #c4b5fd 100%)',
    thumbnailMotif: 'bright-face',
    thumbnailUrl: '/assets/beauty-thumbs/bright-face.jpg',
    brightness: 1.15,
    contrast: 1.03,
    saturate: 1.07,
    sepia: 0,
    hueRotate: 0,
  },
  {
    id: 'pink-blush',
    label: 'Pink Blush',
    category: 'beauty',
    swatchGradient: 'linear-gradient(145deg, #fda4af 0%, #f472b6 55%, #f9a8d4 100%)',
    thumbnailMotif: 'pink-blush',
    thumbnailUrl: '/assets/beauty-thumbs/pink-blush.jpg',
    brightness: 1.06,
    contrast: 0.98,
    saturate: 1.13,
    sepia: 0.03,
    hueRotate: -4,
    roseTintAlpha: 0.11,
  },
  {
    id: 'rose-lips',
    label: 'Rose Lips',
    category: 'beauty',
    swatchGradient: 'linear-gradient(145deg, #fb7185 0%, #e11d48 52%, #a855f7 100%)',
    thumbnailMotif: 'rose-lips',
    thumbnailUrl: '/assets/beauty-thumbs/rose-lips.jpg',
    brightness: 1.04,
    contrast: 1.05,
    saturate: 1.16,
    sepia: 0.02,
    hueRotate: -3,
    roseTintAlpha: 0.08,
  },
  {
    id: 'korean-style',
    label: 'Korean Style',
    category: 'tone',
    swatchGradient: 'linear-gradient(145deg, #fff1f2 0%, #fecdd3 45%, #bae6fd 100%)',
    thumbnailMotif: 'korean-style',
    thumbnailUrl: '/assets/beauty-thumbs/korean-style.jpg',
    brightness: 1.1,
    contrast: 0.95,
    saturate: 1.09,
    sepia: 0.02,
    hueRotate: -3,
    roseTintAlpha: 0.06,
  },
  {
    id: 'glamour',
    label: 'Glamour',
    category: 'tone',
    swatchGradient: 'linear-gradient(145deg, #f59e0b 0%, #ec4899 52%, #6366f1 100%)',
    thumbnailMotif: 'glamour',
    thumbnailUrl: '/assets/beauty-thumbs/glamour.jpg',
    brightness: 1.03,
    contrast: 1.14,
    saturate: 1.18,
    sepia: 0.08,
    hueRotate: -4,
    vignetteAlpha: 0.22,
  },
  {
    id: 'doll-face',
    label: 'Doll Face',
    category: 'beauty',
    swatchGradient: 'linear-gradient(145deg, #fce7f3 0%, #f9a8d4 50%, #93c5fd 100%)',
    thumbnailMotif: 'doll-face',
    thumbnailUrl: '/assets/beauty-thumbs/doll-face.jpg',
    brightness: 1.1,
    contrast: 0.94,
    saturate: 1.12,
    sepia: 0.02,
    hueRotate: -5,
    roseTintAlpha: 0.09,
  },
  {
    id: 'freckles',
    label: 'Freckles',
    category: 'tone',
    swatchGradient: 'linear-gradient(145deg, #fde68a 0%, #fb923c 55%, #f472b6 100%)',
    thumbnailMotif: 'freckles',
    thumbnailUrl: '/assets/beauty-thumbs/freckles.jpg',
    brightness: 1.05,
    contrast: 1.02,
    saturate: 1.14,
    sepia: 0.09,
    hueRotate: -2,
    warmTintAlpha: 0.08,
  },
  {
    id: 'sparkle-eyes',
    label: 'Sparkle Eyes',
    category: 'aurora',
    swatchGradient: 'linear-gradient(145deg, #67e8f9 0%, #818cf8 50%, #f472b6 100%)',
    thumbnailMotif: 'sparkle-eyes',
    thumbnailUrl: '/assets/beauty-thumbs/sparkle-eyes.jpg',
    brightness: 1.07,
    contrast: 1.08,
    saturate: 1.15,
    sepia: 0,
    hueRotate: -3,
    auroraGlowAlpha: 0.09,
  },
  {
    id: 'sun-kissed',
    label: 'Sun Kissed',
    category: 'tone',
    swatchGradient: 'linear-gradient(145deg, #fcd34d 0%, #f97316 55%, #fb7185 100%)',
    thumbnailMotif: 'sun-kissed',
    thumbnailUrl: '/assets/beauty-thumbs/sun-kissed.jpg',
    brightness: 1.07,
    contrast: 1.04,
    saturate: 1.22,
    sepia: 0.18,
    hueRotate: -4,
    warmTintAlpha: 0.14,
  },
  {
    id: 'aurora',
    label: 'Aurora',
    category: 'aurora',
    swatchGradient: 'linear-gradient(145deg, #22d3ee 0%, #a855f7 50%, #f472b6 100%)',
    thumbnailMotif: 'aurora',
    thumbnailUrl: '/assets/beauty-thumbs/aurora.jpg',
    brightness: 1.06,
    contrast: 1.08,
    saturate: 1.24,
    sepia: 0,
    hueRotate: -6,
    auroraGlowAlpha: 0.22,
  },
  {
    id: 'fantasy',
    label: 'Fantasy',
    category: 'aurora',
    swatchGradient: 'linear-gradient(145deg, #c084fc 0%, #f472b6 50%, #38bdf8 100%)',
    thumbnailMotif: 'fantasy',
    thumbnailUrl: '/assets/beauty-thumbs/fantasy.jpg',
    brightness: 1.07,
    contrast: 1.03,
    saturate: 1.25,
    sepia: 0,
    hueRotate: 8,
    fantasyAlpha: 0.18,
  },
  {
    id: 'artistic',
    label: 'Artistic',
    category: 'aurora',
    swatchGradient: 'linear-gradient(145deg, #06b6d4 0%, #6366f1 48%, #ec4899 100%)',
    thumbnailMotif: 'artistic',
    thumbnailUrl: '/assets/beauty-thumbs/artistic.jpg',
    brightness: 1.05,
    contrast: 1.18,
    saturate: 1.32,
    sepia: 0,
    hueRotate: -12,
    artisticAlpha: 0.18,
    vignetteAlpha: 0.18,
  },
];

export const BEAUTY_FILTERS: BeautyFilterDefinition[] = [
  {
    id: 'none',
    label: 'Normal',
    category: 'beauty',
    swatchGradient: 'linear-gradient(135deg, #64748b 0%, #334155 100%)',
    brightness: 1,
    contrast: 1,
    saturate: 1,
    sepia: 0,
    hueRotate: 0,
  },
  {
    id: 'natural-beauty',
    label: 'Natural Beauty',
    category: 'beauty',
    swatchGradient: 'linear-gradient(135deg, #fde68a 0%, #f9a8d4 55%, #67e8f9 100%)',
    brightness: 1.05,
    contrast: 0.98,
    saturate: 1.09,
    sepia: 0.04,
    hueRotate: -2,
    warmTintAlpha: 0.05,
  },
  {
    id: 'smooth-skin',
    label: 'Smooth Skin',
    category: 'beauty',
    swatchGradient: 'linear-gradient(135deg, #fed7aa 0%, #fbcfe8 100%)',
    brightness: 1.06,
    contrast: 0.93,
    saturate: 1.06,
    sepia: 0.05,
    hueRotate: -1,
    warmTintAlpha: 0.07,
  },
  {
    id: 'soft-glow',
    label: 'Soft Glow',
    category: 'beauty',
    swatchGradient: 'linear-gradient(135deg, #fef3c7 0%, #bae6fd 100%)',
    brightness: 1.08,
    contrast: 0.96,
    saturate: 1.1,
    sepia: 0.03,
    hueRotate: 0,
    auroraGlowAlpha: 0.14,
  },
  {
    id: 'bright-face',
    label: 'Bright Face',
    category: 'beauty',
    swatchGradient: 'linear-gradient(135deg, #ffffff 0%, #bae6fd 100%)',
    brightness: 1.12,
    contrast: 1.04,
    saturate: 1.07,
    sepia: 0,
    hueRotate: 0,
  },
  {
    id: 'fresh-look',
    label: 'Fresh Look',
    category: 'tone',
    swatchGradient: 'linear-gradient(135deg, #67e8f9 0%, #a7f3d0 100%)',
    brightness: 1.06,
    contrast: 1.07,
    saturate: 1.16,
    sepia: 0,
    hueRotate: -4,
  },
  {
    id: 'warm-tone',
    label: 'Warm Tone',
    category: 'tone',
    swatchGradient: 'linear-gradient(135deg, #fbbf24 0%, #fb7185 100%)',
    brightness: 1.05,
    contrast: 1.03,
    saturate: 1.16,
    sepia: 0.16,
    hueRotate: -3,
    warmTintAlpha: 0.09,
  },
  {
    id: 'cool-tone',
    label: 'Cool Tone',
    category: 'tone',
    swatchGradient: 'linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)',
    brightness: 1.04,
    contrast: 1.06,
    saturate: 1.1,
    sepia: 0,
    hueRotate: -10,
  },
  {
    id: 'aurora-glow',
    label: 'Aurora Glow',
    category: 'aurora',
    swatchGradient: 'linear-gradient(135deg, #22d3ee 0%, #a855f7 52%, #f472b6 100%)',
    brightness: 1.05,
    contrast: 1.06,
    saturate: 1.22,
    sepia: 0,
    hueRotate: -7,
    auroraGlowAlpha: 0.18,
  },
  {
    id: 'pink-beauty',
    label: 'Pink Beauty',
    category: 'aurora',
    swatchGradient: 'linear-gradient(135deg, #f9a8d4 0%, #f472b6 55%, #c084fc 100%)',
    brightness: 1.06,
    contrast: 0.99,
    saturate: 1.15,
    sepia: 0.06,
    hueRotate: -11,
    roseTintAlpha: 0.11,
  },
  {
    id: 'cinematic-beauty',
    label: 'Cinematic Beauty',
    category: 'aurora',
    swatchGradient: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 50%, #ec4899 100%)',
    brightness: 1.02,
    contrast: 1.12,
    saturate: 1.12,
    sepia: 0.08,
    hueRotate: -4,
    vignetteAlpha: 0.22,
  },
];

const LEGACY_FILTER_MAP: Record<string, BeautyFilterDefinition> = {
  crystal: {
    id: 'crystal',
    label: 'Crystal',
    category: 'classic',
    swatchGradient: 'linear-gradient(135deg, #7dd3fc, #e0f2fe)',
    brightness: 1.08,
    contrast: 1.1,
    saturate: 1.15,
    sepia: 0,
    hueRotate: 0,
  },
  prism: {
    id: 'prism',
    label: 'Prism',
    category: 'classic',
    swatchGradient: 'linear-gradient(135deg, #38bdf8, #f472b6)',
    brightness: 1,
    contrast: 1,
    saturate: 1.3,
    sepia: 0,
    hueRotate: 14,
  },
  warm: {
    id: 'warm',
    label: 'Pearl',
    category: 'classic',
    swatchGradient: 'linear-gradient(135deg, #fde68a, #f9a8d4)',
    brightness: 1.06,
    contrast: 1,
    saturate: 1.12,
    sepia: 0.16,
    hueRotate: 0,
  },
  pearl: {
    id: 'pearl',
    label: 'Pearl',
    category: 'classic',
    swatchGradient: 'linear-gradient(135deg, #f8fafc, #fbcfe8)',
    brightness: 1.06,
    contrast: 1.04,
    saturate: 0.96,
    sepia: 0.04,
    hueRotate: 0,
  },
};

export interface ParsedFilterPreset {
  id: BeautyFilterId;
  intensity: number; // 0..100
}

export function clampIntensity(val: number | undefined | null, fallback = 75): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function parseFilterPreset(raw?: string | null): ParsedFilterPreset {
  const clean = String(raw || 'none').trim();
  if (!clean || clean === 'none') {
    return { id: 'none', intensity: 0 };
  }
  const [rawId, rawInt] = clean.split(':');
  const id = (rawId || 'none') as BeautyFilterId;
  const def = findBeautyFilter(id);
  if (!def || def.id === 'none') {
    return { id: 'none', intensity: 0 };
  }
  const parsedInt = rawInt !== undefined ? Number(rawInt) : 80;
  return {
    id: def.id,
    intensity: clampIntensity(Number.isFinite(parsedInt) ? parsedInt : 80, 80),
  };
}

export function encodeFilterPreset(id: BeautyFilterId, intensity: number): string {
  if (!id || id === 'none' || intensity <= 0) return 'none';
  const clamped = clampIntensity(intensity, 80);
  if (clamped === 80 && id in LEGACY_FILTER_MAP) {
    return id;
  }
  return `${id}:${clamped}`;
}

export function findBeautyFilter(id?: string | null): BeautyFilterDefinition {
  const clean = String(id || 'none').split(':')[0];
  return (
    CAMERA_BEAUTY_PRESETS.find((f) => f.id === clean) ||
    BEAUTY_FILTERS.find((f) => f.id === clean) ||
    LEGACY_FILTER_MAP[clean] ||
    BEAUTY_FILTERS[0]
  );
}

export function getBeautyFilterCss(
  rawPreset?: string | null,
  overrideIntensity?: number
): string {
  const parsed = parseFilterPreset(rawPreset);
  const id = parsed.id;
  if (id === 'none') return '';
  const intensity = clampIntensity(
    typeof overrideIntensity === 'number' ? overrideIntensity : parsed.intensity,
    parsed.intensity
  );
  if (intensity <= 0) return '';

  const def = findBeautyFilter(id);
  const ratio = intensity / 100;
  const lerp = (neutral: number, target: number) => neutral + (target - neutral) * ratio;

  const b = lerp(1, def.brightness);
  const c = lerp(1, def.contrast);
  const s = lerp(1, def.saturate);
  const sep = lerp(0, def.sepia);
  const hue = lerp(0, def.hueRotate);

  const parts: string[] = [];
  if (Math.abs(b - 1) > 0.004) parts.push(`brightness(${b.toFixed(3)})`);
  if (Math.abs(c - 1) > 0.004) parts.push(`contrast(${c.toFixed(3)})`);
  if (Math.abs(s - 1) > 0.004) parts.push(`saturate(${s.toFixed(3)})`);
  if (sep > 0.004) parts.push(`sepia(${sep.toFixed(3)})`);
  if (Math.abs(hue) > 0.2) parts.push(`hue-rotate(${hue.toFixed(1)}deg)`);

  return parts.join(' ');
}

export function getBeautyOverlayTintCss(rawPreset?: string | null): {
  background?: string;
  boxShadow?: string;
} | null {
  const parsed = parseFilterPreset(rawPreset);
  if (parsed.id === 'none' || parsed.intensity <= 0) return null;
  const def = findBeautyFilter(parsed.id);
  const ratio = parsed.intensity / 100;

  if (def.artisticAlpha) {
    const a1 = (def.artisticAlpha * ratio).toFixed(3);
    const a2 = (def.artisticAlpha * 0.9 * ratio).toFixed(3);
    const av = ((def.vignetteAlpha || 0.16) * ratio).toFixed(3);
    return {
      background: `linear-gradient(125deg, rgba(6,182,212,${a1}) 0%, transparent 45%, rgba(236,72,153,${a2}) 100%), radial-gradient(circle at 50% 50%, transparent 56%, rgba(11,22,46,${av}) 100%)`,
    };
  }
  if (def.fantasyAlpha) {
    const a1 = (def.fantasyAlpha * ratio).toFixed(3);
    const a2 = (def.fantasyAlpha * 0.85 * ratio).toFixed(3);
    return {
      background: `radial-gradient(circle at 24% 22%, rgba(192,132,252,${a1}), transparent 54%), radial-gradient(circle at 78% 76%, rgba(244,114,182,${a2}), transparent 56%)`,
    };
  }
  if (def.auroraGlowAlpha) {
    const a1 = (def.auroraGlowAlpha * ratio).toFixed(3);
    const a2 = (def.auroraGlowAlpha * 0.85 * ratio).toFixed(3);
    return {
      background: `radial-gradient(circle at 22% 18%, rgba(34,211,238,${a1}), transparent 52%), radial-gradient(circle at 80% 82%, rgba(244,114,182,${a2}), transparent 55%)`,
    };
  }
  if (def.roseTintAlpha) {
    const a = (def.roseTintAlpha * ratio).toFixed(3);
    return {
      background: `radial-gradient(circle at 50% 42%, rgba(244,114,182,${a}), transparent 65%)`,
    };
  }
  if (def.warmTintAlpha) {
    const a = (def.warmTintAlpha * ratio).toFixed(3);
    return {
      background: `radial-gradient(circle at 50% 40%, rgba(251,191,36,${a}), transparent 66%)`,
    };
  }
  if (def.vignetteAlpha) {
    const a = (def.vignetteAlpha * ratio).toFixed(3);
    return {
      background: `radial-gradient(circle at 50% 50%, transparent 56%, rgba(11,22,46,${a}) 100%)`,
    };
  }
  return null;
}

export const DEFAULT_FACE_EFFECTS: FaceEffectConfig = {
  softLighting: false,
  faceGlow: false,
  skinSmoothing: false,
  naturalMakeup: false,
  faceTracking: 'none',
};

export function hasActiveFaceEffects(cfg?: FaceEffectConfig | null): boolean {
  if (!cfg) return false;
  return Boolean(
    cfg.softLighting ||
      cfg.faceGlow ||
      cfg.skinSmoothing ||
      cfg.naturalMakeup ||
      (cfg.faceTracking && cfg.faceTracking !== 'none')
  );
}

export const FACE_TRACKING_STYLES: {
  id: FaceTrackingEffectStyle;
  label: string;
  desc: string;
}[] = [
  { id: 'none', label: 'Nonaktif', desc: 'Tanpa efek pelacakan AR' },
  {
    id: 'funny-clown',
    label: 'Funny Clown',
    desc: 'Riasan badut fotorealistis & hidung merah mengikuti ekspresi wajah',
  },
  { id: 'aurora-crown', label: 'Mahkota Aurora', desc: 'Mahkota kristal aurora mengikuti kepala' },
  { id: 'cyber-glasses', label: 'Kacamata Aurora', desc: 'Kacamata futuristik menempel di mata' },
  { id: 'cat-ears', label: 'Telinga Kucing', desc: 'Telinga & kumis lucu mengikuti posisi kepala' },
  { id: 'starlight-eyes', label: 'Starlight Eyes', desc: 'Kilau bintang lembut di mata' },
  { id: 'prism-halo', label: 'Prism Halo', desc: 'Cincin prisma futuristik di atas kepala' },
];

export const TEMPLATE_CATEGORIES: { id: TemplateCategoryId; label: string }[] = [
  { id: 'all', label: 'Semua' },
];

export type MotionProfileId =
  | 'love-romance'
  | 'butterfly-dream'
  | 'hexagon-frame'
  | 'chain-style'
  | 'circle-motion'
  | 'horizontal-film'
  | 'diamond-frame'
  | 'aurora-dream'
  | 'star-fantasy'
  | 'magic-flower'
  | 'crystal-glass'
  | 'galaxy-star';

export interface CreativeTemplateDefinition {
  id: CreativeTemplateId;
  categoryId: Exclude<TemplateCategoryId, 'all'>;
  motionProfile: MotionProfileId;
  collageLayerCount: number;
  backDecoration: BackDecorationType;
  frontDecoration: FrontDecorationType;
  name: string;
  description: string;
  badgeText: string;
  defaultFilterId: BeautyFilterId;
  defaultFilterIntensity: number;
  defaultFaceEffects: FaceEffectConfig;
  defaultTransition: TemplateTransitionType;
  defaultPlaybackRate: 0.5 | 0.75 | 1;
  beatIntervalSec: number;
  beatSyncDefault: boolean;
  defaultDurationSec: number;
  defaultClipDurationSec: number;
  minClips: number;
  maxClips: number;
  prefersPhotos: boolean;
  defaultOverlayTitle: string;
  defaultOverlaySubtitle: string;
  recommendedSoundIndex: number;
  previewImageUrl: string;
  accentGradient: string;
}

export const CREATIVE_TEMPLATES: CreativeTemplateDefinition[] = [
  {
    id: 'love-romance',
    categoryId: 'romantic-love',
    motionProfile: 'love-romance',
    collageLayerCount: 6,
    backDecoration: 'rainbow-glow',
    frontDecoration: 'roses',
    name: 'Love Romance',
    description: 'Bingkai hati neon merah muda-ungu bercahaya, mawar mekar, dan kelopak cinta melayang 3D.',
    badgeText: 'Love · Heart',
    defaultFilterId: 'pink-blush',
    defaultFilterIntensity: 78,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: true,
      faceTracking: 'none',
    },
    defaultTransition: 'dissolve',
    defaultPlaybackRate: 1,
    beatIntervalSec: 0,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 3,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: true,
    defaultOverlayTitle: 'Love Romance',
    defaultOverlaySubtitle: 'Eternal Glow',
    recommendedSoundIndex: 0,
    previewImageUrl: '/assets/beauty-thumbs/rose-lips.jpg',
    accentGradient: 'from-pink-500 via-fuchsia-500 to-purple-500',
  },
  {
    id: 'butterfly-dream',
    categoryId: 'butterfly-fantasy',
    motionProfile: 'butterfly-dream',
    collageLayerCount: 5,
    backDecoration: 'aurora',
    frontDecoration: 'butterflies',
    name: 'Butterfly Dream',
    description: 'Kolase bingkai foto miring bergaya futuristik biru-cyan dengan kupu-kupu cahaya mengepak.',
    badgeText: 'Kupu · 3D',
    defaultFilterId: 'bright-face',
    defaultFilterIntensity: 76,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: false,
      faceTracking: 'none',
    },
    defaultTransition: 'fade',
    defaultPlaybackRate: 1,
    beatIntervalSec: 0,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 3,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: false,
    defaultOverlayTitle: 'Butterfly Dream',
    defaultOverlaySubtitle: 'Luminous Wings',
    recommendedSoundIndex: 1,
    previewImageUrl: '/assets/beauty-thumbs/korean-style.jpg',
    accentGradient: 'from-cyan-400 via-sky-500 to-indigo-500',
  },
  {
    id: 'hexagon-frame',
    categoryId: '3d-photo-motion',
    motionProfile: 'hexagon-frame',
    collageLayerCount: 5,
    backDecoration: 'glow-particles',
    frontDecoration: 'butterflies',
    name: 'Hexagon Frame',
    description: 'Portal heksagonal neon biru-ungu mewah dengan bingkai satelit geometris dan efek kedalaman.',
    badgeText: 'Hexa · Neon',
    defaultFilterId: 'bright-face',
    defaultFilterIntensity: 74,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: false,
      naturalMakeup: false,
      faceTracking: 'none',
    },
    defaultTransition: 'flash',
    defaultPlaybackRate: 1,
    beatIntervalSec: 1.4,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 2.8,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: true,
    defaultOverlayTitle: 'Hexagon Frame',
    defaultOverlaySubtitle: 'Cyber Geometry',
    recommendedSoundIndex: 1,
    previewImageUrl: '/assets/beauty-thumbs/bright-face.jpg',
    accentGradient: 'from-cyan-400 via-blue-500 to-violet-600',
  },
  {
    id: 'chain-style',
    categoryId: 'multi-photo-collage',
    motionProfile: 'chain-style',
    collageLayerCount: 6,
    backDecoration: 'galaxy',
    frontDecoration: 'chains',
    name: 'Chain Style',
    description: 'Tumpukan kartu foto miring berenergi tinggi dengan rantai perak metalik 3D menyilang dinamis.',
    badgeText: 'Chain · 3D',
    defaultFilterId: 'glamour',
    defaultFilterIntensity: 80,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: false,
      skinSmoothing: true,
      naturalMakeup: false,
      faceTracking: 'none',
    },
    defaultTransition: 'swipe',
    defaultPlaybackRate: 1,
    beatIntervalSec: 1.2,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 2.6,
    minClips: 1,
    maxClips: 15,
    prefersPhotos: false,
    defaultOverlayTitle: 'Chain Style',
    defaultOverlaySubtitle: 'Chrome Luxury',
    recommendedSoundIndex: 1,
    previewImageUrl: '/assets/beauty-thumbs/glamour.jpg',
    accentGradient: 'from-violet-500 via-purple-600 to-cyan-400',
  },
  {
    id: 'circle-motion',
    categoryId: 'dynamic-music-beat',
    motionProfile: 'circle-motion',
    collageLayerCount: 5,
    backDecoration: 'bokeh',
    frontDecoration: 'bubbles',
    name: 'Circle Motion',
    description: 'Bingkai lingkaran neon cyan bercahaya bergerak melingkar dengan gelembung kaca transparan.',
    badgeText: 'Circle · Orb',
    defaultFilterId: 'fresh-look',
    defaultFilterIntensity: 75,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: false,
      faceTracking: 'none',
    },
    defaultTransition: 'spin',
    defaultPlaybackRate: 1,
    beatIntervalSec: 1.2,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 2.8,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: false,
    defaultOverlayTitle: 'Circle Motion',
    defaultOverlaySubtitle: 'Bubble Orbit',
    recommendedSoundIndex: 2,
    previewImageUrl: '/assets/beauty-thumbs/doll-face.jpg',
    accentGradient: 'from-sky-400 via-cyan-400 to-fuchsia-500',
  },
  {
    id: 'horizontal-film',
    categoryId: 'cinematic-portrait',
    motionProfile: 'horizontal-film',
    collageLayerCount: 6,
    backDecoration: 'bokeh',
    frontDecoration: 'roses',
    name: 'Horizontal Film',
    description: 'Pita film sinema 3D miring meluncur mulus penuh bingkai klasik berpadu kelopak mawar neon.',
    badgeText: 'Film · Strip',
    defaultFilterId: 'cinematic-beauty',
    defaultFilterIntensity: 82,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: false,
      skinSmoothing: true,
      naturalMakeup: false,
      faceTracking: 'none',
    },
    defaultTransition: 'swipe',
    defaultPlaybackRate: 1,
    beatIntervalSec: 0,
    beatSyncDefault: false,
    defaultDurationSec: 15,
    defaultClipDurationSec: 3,
    minClips: 1,
    maxClips: 15,
    prefersPhotos: false,
    defaultOverlayTitle: 'Horizontal Film',
    defaultOverlaySubtitle: 'Cinema Reel',
    recommendedSoundIndex: 0,
    previewImageUrl: '/assets/beauty-thumbs/soft-glow.jpg',
    accentGradient: 'from-indigo-500 via-fuchsia-500 to-pink-500',
  },
  {
    id: 'diamond-frame',
    categoryId: 'luxury-diamond',
    motionProfile: 'diamond-frame',
    collageLayerCount: 5,
    backDecoration: 'aurora',
    frontDecoration: 'crystal',
    name: 'Diamond Frame',
    description: 'Bingkai berlian kristal faset 3D berkilau dengan pantulan prisma es dan permata melayang.',
    badgeText: 'Diamond · 3D',
    defaultFilterId: 'sparkle-eyes',
    defaultFilterIntensity: 78,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: true,
      faceTracking: 'prism-halo',
    },
    defaultTransition: 'flash',
    defaultPlaybackRate: 1,
    beatIntervalSec: 1.4,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 3,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: true,
    defaultOverlayTitle: 'Diamond Frame',
    defaultOverlaySubtitle: 'Crystal Prism',
    recommendedSoundIndex: 1,
    previewImageUrl: '/assets/beauty-thumbs/sparkle-eyes.jpg',
    accentGradient: 'from-cyan-300 via-blue-400 to-purple-500',
  },
  {
    id: 'aurora-dream',
    categoryId: 'aurora-dream',
    motionProfile: 'aurora-dream',
    collageLayerCount: 5,
    backDecoration: 'aurora',
    frontDecoration: 'butterflies',
    name: 'Aurora Dream',
    description: 'Gelombang langit aurora cyan-magenta berpadu rangkaian bingkai belah ketupat bercahaya.',
    badgeText: 'Aurora · Sky',
    defaultFilterId: 'aurora',
    defaultFilterIntensity: 80,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: false,
      faceTracking: 'aurora-crown',
    },
    defaultTransition: 'dissolve',
    defaultPlaybackRate: 1,
    beatIntervalSec: 0,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 3,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: false,
    defaultOverlayTitle: 'Aurora Dream',
    defaultOverlaySubtitle: 'Northern Lights',
    recommendedSoundIndex: 0,
    previewImageUrl: '/assets/beauty-thumbs/aurora.jpg',
    accentGradient: 'from-emerald-300 via-cyan-400 to-fuchsia-500',
  },
  {
    id: 'star-fantasy',
    categoryId: 'floating-photo-frames',
    motionProfile: 'star-fantasy',
    collageLayerCount: 4,
    backDecoration: 'galaxy',
    frontDecoration: 'clouds',
    name: 'Star Fantasy',
    description: 'Portal bintang lima sudut neon raksasa, bintang emas menggantung, dan awan mimpi lembut.',
    badgeText: 'Star · Cloud',
    defaultFilterId: 'fantasy',
    defaultFilterIntensity: 78,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: true,
      faceTracking: 'starlight-eyes',
    },
    defaultTransition: 'fade',
    defaultPlaybackRate: 1,
    beatIntervalSec: 0,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 3.2,
    minClips: 1,
    maxClips: 10,
    prefersPhotos: true,
    defaultOverlayTitle: 'Star Fantasy',
    defaultOverlaySubtitle: 'Dreamy Night',
    recommendedSoundIndex: 2,
    previewImageUrl: '/assets/beauty-thumbs/fantasy.jpg',
    accentGradient: 'from-amber-300 via-fuchsia-400 to-indigo-500',
  },
  {
    id: 'magic-flower',
    categoryId: 'magic-flower',
    motionProfile: 'magic-flower',
    collageLayerCount: 5,
    backDecoration: 'rainbow-glow',
    frontDecoration: 'flowers',
    name: 'Magic Flower',
    description: 'Tumpukan bingkai foto bercahaya dikelilingi kelopak bunga ajaib ungu-merah muda yang mekar.',
    badgeText: 'Flower · Glow',
    defaultFilterId: 'pink-blush',
    defaultFilterIntensity: 76,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: true,
      faceTracking: 'none',
    },
    defaultTransition: 'dissolve',
    defaultPlaybackRate: 0.75,
    beatIntervalSec: 0,
    beatSyncDefault: false,
    defaultDurationSec: 12,
    defaultClipDurationSec: 3.2,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: true,
    defaultOverlayTitle: 'Magic Flower',
    defaultOverlaySubtitle: 'Enchanted Bloom',
    recommendedSoundIndex: 2,
    previewImageUrl: '/assets/beauty-thumbs/pink-blush.jpg',
    accentGradient: 'from-fuchsia-400 via-pink-500 to-violet-500',
  },
  {
    id: 'crystal-glass',
    categoryId: 'luxury-diamond',
    motionProfile: 'crystal-glass',
    collageLayerCount: 5,
    backDecoration: 'glow-particles',
    frontDecoration: 'crystal',
    name: 'Crystal Glass',
    description: 'Kubus kaca transparan 3D berputar dengan pembiasan cahaya mewah dan pantulan kristal.',
    badgeText: 'Glass · Cube',
    defaultFilterId: 'smooth-skin',
    defaultFilterIntensity: 74,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: true,
      naturalMakeup: false,
      faceTracking: 'none',
    },
    defaultTransition: 'spin',
    defaultPlaybackRate: 1,
    beatIntervalSec: 1.5,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 3,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: true,
    defaultOverlayTitle: 'Crystal Glass',
    defaultOverlaySubtitle: '3D Refractive Cube',
    recommendedSoundIndex: 1,
    previewImageUrl: '/assets/beauty-thumbs/smooth-skin.jpg',
    accentGradient: 'from-sky-300 via-indigo-400 to-cyan-400',
  },
  {
    id: 'galaxy-star',
    categoryId: 'galaxy-star',
    motionProfile: 'galaxy-star',
    collageLayerCount: 6,
    backDecoration: 'galaxy',
    frontDecoration: 'stars',
    name: 'Galaxy Star',
    description: 'Pusaran cincin galaksi kosmik 3D dengan foto mengorbit di tengah bintang dan nebula.',
    badgeText: 'Galaxy · Orbit',
    defaultFilterId: 'artistic',
    defaultFilterIntensity: 76,
    defaultFaceEffects: {
      softLighting: true,
      faceGlow: true,
      skinSmoothing: false,
      naturalMakeup: false,
      faceTracking: 'aurora-crown',
    },
    defaultTransition: 'spin',
    defaultPlaybackRate: 1,
    beatIntervalSec: 1.3,
    beatSyncDefault: true,
    defaultDurationSec: 12,
    defaultClipDurationSec: 2.8,
    minClips: 1,
    maxClips: 12,
    prefersPhotos: false,
    defaultOverlayTitle: 'Galaxy Star',
    defaultOverlaySubtitle: 'Cosmic Vortex',
    recommendedSoundIndex: 2,
    previewImageUrl: '/assets/beauty-thumbs/artistic.jpg',
    accentGradient: 'from-purple-500 via-indigo-500 to-cyan-400',
  },
];

export const JIVLAW_CREATIVE_LICENSE_INFO = {
  templatesLicense: '100% Original JivLaw Motion Studio Assets (Internal Copyright-Safe)',
  audioLicense: 'Audio bawaan berlisensi JivLaw Original atau audio pribadi milik pengguna',
  faceEngineLicense:
    'Browser Shape Detection FaceDetector API + JivLaw Pure-TS YCbCr Tracker (MIT-Compatible Zero-Download)',
};

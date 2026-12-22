import { MAGIC_LEX_GIFTS, type MagicLexGiftDefinition } from '../data/magicLexGifts';
import { GiftEffectLevel, type GiftEffectConfig } from './types';

/**
 * Explicit Per-Gift Effect Configuration Registry.
 * IMPORTANT: Star coin price NEVER determines animation tier automatically;
 * every gift declares or resolves an explicit GiftEffectConfig while keeping
 * all existing gift animations & buckets intact.
 */
const EXPLICIT_GIFT_CONFIGS: Record<string, GiftEffectConfig> = {
  crystal_star: {
    giftCode: 'crystal_star',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'crystal_star',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — maintains existing Crystal Star horizontal slide + Fast Tap Combo.',
  },
  crystal_strawberry_live: {
    giftCode: 'crystal_strawberry_live',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'crystal_strawberry_live',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — maintains existing Crystal Strawberry horizontal slide + Fast Tap Combo.',
  },
  mawar_merah: {
    giftCode: 'mawar_merah',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'mawar_merah',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Mawar Merah 3D Flower with smooth horizontal slide + Fast Tap Combo.',
  },
  bunga_tulip: {
    giftCode: 'bunga_tulip',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'bunga_tulip',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Bunga Tulip 3D Flower with smooth horizontal slide + Fast Tap Combo.',
  },
  bunga_teratai: {
    giftCode: 'bunga_teratai',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'bunga_teratai',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Bunga Teratai 3D Flower with smooth horizontal slide + Fast Tap Combo.',
  },
  bunga_matahari: {
    giftCode: 'bunga_matahari',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'bunga_matahari',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Bunga Matahari 3D Flower with smooth horizontal slide + Fast Tap Combo.',
  },
  bunga_anggrek: {
    giftCode: 'bunga_anggrek',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'bunga_anggrek',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Bunga Anggrek 3D Flower with smooth horizontal slide + Fast Tap Combo.',
  },
  bunga_melati: {
    giftCode: 'bunga_melati',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'bunga_melati',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Bunga Melati 3D Flower with smooth horizontal slide + Fast Tap Combo.',
  },
  pisang: {
    giftCode: 'pisang',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'pisang',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Pisang smooth horizontal slide matching standard Jivlo slide gifts.',
  },
  mangga: {
    giftCode: 'mangga',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'mangga',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Mangga smooth horizontal slide matching standard Jivlo slide gifts.',
  },
  anggur: {
    giftCode: 'anggur',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'anggur',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Anggur smooth horizontal slide matching standard Jivlo slide gifts.',
  },
  ceri: {
    giftCode: 'ceri',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'ceri',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Ceri smooth horizontal slide matching standard Jivlo slide gifts.',
  },
  semangka: {
    giftCode: 'semangka',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'semangka',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Semangka smooth horizontal slide matching standard Jivlo slide gifts.',
  },
  alpukat: {
    giftCode: 'alpukat',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'alpukat',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Alpukat smooth horizontal slide matching standard Jivlo slide gifts.',
  },
  pink_dragon: {
    giftCode: 'pink_dragon',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'pink_dragon',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Pink Dragon smooth Amount Slide + Fast Tap Combo.',
  },
  crystal_love: {
    giftCode: 'crystal_love',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'crystal_love',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Crystal Love smooth Amount Slide + Fast Tap Combo.',
  },
  golden_orange: {
    giftCode: 'golden_orange',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'golden_orange',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Golden Orange smooth Amount Slide + Fast Tap Combo.',
  },
  royal_apple: {
    giftCode: 'royal_apple',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'royal_apple',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Royal Apple smooth Amount Slide + Fast Tap Combo.',
  },
  pizza_love: {
    giftCode: 'pizza_love',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'pizza_love',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Pizza Love smooth Amount Slide + Fast Tap Combo.',
  },
  pink_butterfly: {
    giftCode: 'pink_butterfly',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'pink_butterfly',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Pink Butterfly smooth Amount Slide + Fast Tap Combo.',
  },
  strawberry_ice: {
    giftCode: 'strawberry_ice',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'strawberry_ice',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Strawberry Ice smooth Amount Slide + Fast Tap Combo.',
  },
  royal_coffee: {
    giftCode: 'royal_coffee',
    level: GiftEffectLevel.SIMPLE_SLIDE,
    preserveLegacyAnimation: true,
    visualKey: 'royal_coffee',
    durationMs: 2800,
    usesAudio: false,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 1 Simple Slide — Royal Coffee smooth Amount Slide + Fast Tap Combo.',
  },
  crystal_palace: {
    giftCode: 'crystal_palace',
    level: GiftEffectLevel.LEGENDARY_CINEMATIC,
    preserveLegacyAnimation: false,
    visualKey: 'crystal_palace',
    durationMs: 5000,
    usesAudio: true,
    uses3D: false,
    usesShaders: false,
    notes: 'Level 4 Legendary Cinematic — Full-screen 9:16 5s Crystal Palace with synchronized orchestral audio.',
  },
  legendary_lion_demo: {
    giftCode: 'legendary_lion_demo',
    level: GiftEffectLevel.LEGENDARY_CINEMATIC,
    preserveLegacyAnimation: false,
    visualKey: 'legendary_lion_demo',
    durationMs: 6200,
    usesAudio: true,
    uses3D: true,
    usesShaders: true,
    notes: 'Level 4 Legendary Cinematic — Jivlo Visual Engine 1.0 Hero Showcase with Royal Sonic Energy Wave.',
  },
};

const LEVEL_META: Record<
  GiftEffectLevel,
  {
    code: string;
    title: string;
    shortDesc: string;
    accentBadgeClass: string;
  }
> = {
  [GiftEffectLevel.SIMPLE_SLIDE]: {
    code: 'LEVEL 1',
    title: 'Simple Slide',
    shortDesc: 'Gerakan slide ringan, fade in/out, hemat baterai tanpa 3D berat.',
    accentBadgeClass: 'text-sky-200 border-sky-400/40 bg-sky-500/15',
  },
  [GiftEffectLevel.MOTION_EFFECT]: {
    code: 'LEVEL 2',
    title: 'Motion Effect',
    shortDesc: 'Gerakan dinamis, kilauan aurora, jejak cahaya, dan partikel ringan.',
    accentBadgeClass: 'text-purple-200 border-purple-400/40 bg-purple-500/15',
  },
  [GiftEffectLevel.PREMIUM_3D]: {
    code: 'LEVEL 3',
    title: 'Premium 3D',
    shortDesc: 'Model 3D PBR, rotasi halus, pantulan studio, partikel, dan shader.',
    accentBadgeClass: 'text-cyan-200 border-cyan-400/40 bg-cyan-500/15',
  },
  [GiftEffectLevel.LEGENDARY_CINEMATIC]: {
    code: 'LEVEL 4',
    title: 'Legendary Cinematic',
    shortDesc: 'Karakter 3D animasi penuh, arena hutan futuristik, Royal Sonic Wave, dan audio sinkron.',
    accentBadgeClass: 'text-amber-200 border-amber-400/45 bg-amber-500/20',
  },
};

/**
 * GiftEffectManager
 * Bridges Jivlo Gift Lab catalogs and custom gifts with JIVLO VISUAL ENGINE 1.0,
 * enforcing explicit gift-level configuration rather than Star-price heuristics.
 */
export class GiftEffectManager {
  private registry = new Map<string, GiftEffectConfig>();

  constructor() {
    for (const cfg of Object.values(EXPLICIT_GIFT_CONFIGS)) {
      this.registry.set(cfg.giftCode.toLowerCase(), cfg);
    }
  }

  public registerConfig(config: GiftEffectConfig): void {
    this.registry.set(config.giftCode.trim().toLowerCase(), config);
  }

  public getLevelMetadata(level: GiftEffectLevel) {
    return LEVEL_META[level];
  }

  public listAllLevels() {
    return [
      GiftEffectLevel.SIMPLE_SLIDE,
      GiftEffectLevel.MOTION_EFFECT,
      GiftEffectLevel.PREMIUM_3D,
      GiftEffectLevel.LEGENDARY_CINEMATIC,
    ].map((level) => ({
      level,
      ...LEVEL_META[level],
    }));
  }

  /**
   * Resolves explicit animation configuration for any gift.
   * Note: Price (`coins`) is NEVER used to auto-promote or downgrade a gift's level;
   * unknown/bucket gifts resolve strictly by category / gift attributes.
   */
  public resolveGiftConfig(
    giftOrCode: string | MagicLexGiftDefinition,
    fallbackCategory?: string
  ): GiftEffectConfig {
    const rawCode =
      typeof giftOrCode === 'string' ? giftOrCode.trim().toLowerCase() : giftOrCode.code.toLowerCase();

    const explicit = this.registry.get(rawCode);
    if (explicit) return explicit;

    const catalogItem =
      typeof giftOrCode === 'string'
        ? MAGIC_LEX_GIFTS.find(
            (g) => g.code.toLowerCase() === rawCode || g.name.toLowerCase() === rawCode
          )
        : giftOrCode;

    if (catalogItem) {
      if (catalogItem.disableEffects) {
        return {
          giftCode: catalogItem.code,
          level: GiftEffectLevel.SIMPLE_SLIDE,
          preserveLegacyAnimation: true,
          visualKey: catalogItem.visualKey,
          durationMs: catalogItem.durationMs || 2800,
          usesAudio: false,
          uses3D: false,
          usesShaders: false,
        };
      }
      if (catalogItem.isAurora3D) {
        return {
          giftCode: catalogItem.code,
          level: GiftEffectLevel.PREMIUM_3D,
          preserveLegacyAnimation: true,
          visualKey: catalogItem.visualKey,
          durationMs: catalogItem.durationMs || 3200,
          usesAudio: true,
          uses3D: true,
          usesShaders: true,
        };
      }
      return {
        giftCode: catalogItem.code,
        level: GiftEffectLevel.MOTION_EFFECT,
        preserveLegacyAnimation: true,
        visualKey: catalogItem.visualKey,
        durationMs: catalogItem.durationMs || 2800,
        usesAudio: false,
        uses3D: false,
        usesShaders: false,
      };
    }

    const lower = `${rawCode} ${fallbackCategory || ''}`.toLowerCase();
    if (lower.includes('dragon') || lower.includes('phoenix') || lower.includes('legendary_lion')) {
      return {
        giftCode: rawCode || 'legendary_custom',
        level: GiftEffectLevel.LEGENDARY_CINEMATIC,
        preserveLegacyAnimation: true,
        visualKey: rawCode || 'legendary_lion_demo',
        durationMs: 6000,
        usesAudio: true,
        uses3D: true,
        usesShaders: true,
      };
    }

    if (
      lower.includes('coin') ||
      lower.includes('donut') ||
      lower.includes('drink') ||
      lower.includes('strawberry') ||
      lower.includes('basic gift')
    ) {
      return {
        giftCode: rawCode || 'basic_slide',
        level: GiftEffectLevel.SIMPLE_SLIDE,
        preserveLegacyAnimation: true,
        visualKey: rawCode || 'crystal_star',
        durationMs: 2600,
        usesAudio: false,
        uses3D: false,
        usesShaders: false,
      };
    }

    return {
      giftCode: rawCode || 'custom_gift',
      level: GiftEffectLevel.PREMIUM_3D,
      preserveLegacyAnimation: true,
      visualKey: rawCode || 'crystal_star',
      durationMs: 3100,
      usesAudio: true,
      uses3D: true,
      usesShaders: true,
    };
  }
}

export const sharedGiftEffectManager = new GiftEffectManager();

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en } from './locales/en';
import { id } from './locales/id';
import {
  translateCategory,
  translateError,
  translateFilterLabel,
  translateGiftBracket,
  translateGiftCategory,
  translateGiftName,
  translateNotification,
  translateShopCategory,
  translateShopProduct,
  translateTransactionDescription,
} from './translators';
import type { AppLanguage, TranslationDictionary } from './types';

export type { AppLanguage, TranslationDictionary };

export const JIVLAW_LANGUAGE_STORAGE_KEY = 'jivlaw_language';
export const JIVLAW_PENDING_LANG_STORAGE_KEY = 'jivlaw_pending_language';

const DICTIONARIES: Partial<Record<AppLanguage, TranslationDictionary>> = {
  id,
  en,
};

const LOCALE_LOADERS: Record<
  Exclude<AppLanguage, 'id' | 'en'>,
  () => Promise<TranslationDictionary>
> = {
  ar: () => import('./locales/ar').then((m) => m.ar),
  'zh-CN': () => import('./locales/zhCN').then((m) => m.zhCN),
  hi: () => import('./locales/hi').then((m) => m.hi),
  es: () => import('./locales/es').then((m) => m.es),
  fr: () => import('./locales/fr').then((m) => m.fr),
  it: () => import('./locales/it').then((m) => m.it),
  pt: () => import('./locales/pt').then((m) => m.pt),
  'pt-BR': () => import('./locales/pt').then((m) => m.ptBR),
  'pt-PT': () => import('./locales/pt').then((m) => m.ptPT),
  th: () => import('./locales/th').then((m) => m.th),
  ru: () => import('./locales/ru').then((m) => m.ru),
  ko: () => import('./locales/ko').then((m) => m.ko),
  tr: () => import('./locales/tr').then((m) => m.tr),
  ja: () => import('./locales/ja').then((m) => m.ja),
  vi: () => import('./locales/vi').then((m) => m.vi),
  bn: () => import('./locales/bn').then((m) => m.bn),
  ms: () => import('./locales/ms').then((m) => m.ms),
  ta: () => import('./locales/ta').then((m) => m.ta),
  sw: () => import('./locales/sw').then((m) => m.sw),
  de: () => import('./locales/de').then((m) => m.de),
  nl: () => import('./locales/nl').then((m) => m.nl),
  pl: () => import('./locales/pl').then((m) => m.pl),
  fil: () => import('./locales/fil').then((m) => m.fil),
  my: () => import('./locales/my').then((m) => m.my),
  km: () => import('./locales/km').then((m) => m.km),
  lo: () => import('./locales/lo').then((m) => m.lo),
  ne: () => import('./locales/ne').then((m) => m.ne),
  ur: () => import('./locales/ur').then((m) => m.ur),
  pa: () => import('./locales/pa').then((m) => m.pa),
  ps: () => import('./locales/ps').then((m) => m.ps),
  fa: () => import('./locales/fa').then((m) => m.fa),
  si: () => import('./locales/si').then((m) => m.si),
  yo: () => import('./locales/yo').then((m) => m.yo),
  el: () => import('./locales/el').then((m) => m.el),
  sq: () => import('./locales/sq').then((m) => m.sq),
  da: () => import('./locales/da').then((m) => m.da),
  sv: () => import('./locales/sv').then((m) => m.sv),
  nb: () => import('./locales/nb').then((m) => m.nb),
};

const pendingLocaleLoads = new Map<AppLanguage, Promise<TranslationDictionary>>();

export async function loadDictionary(lang: AppLanguage): Promise<TranslationDictionary> {
  const normalized = normalizeLanguage(lang);
  const cached = DICTIONARIES[normalized];
  if (cached) return cached;
  const inFlight = pendingLocaleLoads.get(normalized);
  if (inFlight) return inFlight;

  const loader = LOCALE_LOADERS[normalized as Exclude<AppLanguage, 'id' | 'en'>];
  if (!loader) return id;

  const promise = loader()
    .then((dict) => {
      DICTIONARIES[normalized] = dict;
      return dict;
    })
    .catch(() => id)
    .finally(() => {
      pendingLocaleLoads.delete(normalized);
    });
  pendingLocaleLoads.set(normalized, promise);
  return promise;
}

export function isSupportedLanguage(lang: unknown): lang is AppLanguage {
  return (
    lang === 'id' ||
    lang === 'en' ||
    lang === 'ar' ||
    lang === 'zh-CN' ||
    lang === 'hi' ||
    lang === 'es' ||
    lang === 'fr' ||
    lang === 'it' ||
    lang === 'pt' ||
    lang === 'pt-BR' ||
    lang === 'pt-PT' ||
    lang === 'th' ||
    lang === 'ru' ||
    lang === 'ko' ||
    lang === 'tr' ||
    lang === 'ja' ||
    lang === 'vi' ||
    lang === 'bn' ||
    lang === 'ms' ||
    lang === 'ta' ||
    lang === 'sw' ||
    lang === 'de' ||
    lang === 'nl' ||
    lang === 'pl' ||
    lang === 'fil' ||
    lang === 'my' ||
    lang === 'km' ||
    lang === 'lo' ||
    lang === 'ne' ||
    lang === 'ur' ||
    lang === 'pa' ||
    lang === 'ps' ||
    lang === 'fa' ||
    lang === 'si' ||
    lang === 'yo' ||
    lang === 'el' ||
    lang === 'sq' ||
    lang === 'da' ||
    lang === 'sv' ||
    lang === 'nb'
  );
}

export function isPortugueseLanguage(lang: string | null | undefined): boolean {
  const clean = (lang || '').trim().toLowerCase();
  return clean === 'pt' || clean === 'pt-br' || clean === 'pt_br' || clean === 'pt-pt' || clean === 'pt_pt';
}

function normalizeLanguage(lang: string | null | undefined): AppLanguage {
  const raw = (lang || '').trim();
  const lower = raw.toLowerCase();
  if (lower === 'en') return 'en';
  if (lower === 'ar') return 'ar';
  if (raw === 'zh-CN' || lower === 'zh-cn' || lower === 'zh_cn') return 'zh-CN';
  if (lower === 'hi') return 'hi';
  if (lower === 'es') return 'es';
  if (lower === 'fr') return 'fr';
  if (lower === 'it' || lower === 'it-it' || lower === 'it_it' || lower === 'it-ch' || lower === 'it_ch') return 'it';
  if (lower === 'pt-br' || lower === 'pt_br') return 'pt-BR';
  if (lower === 'pt-pt' || lower === 'pt_pt') return 'pt-PT';
  if (lower === 'pt') return 'pt';
  if (lower === 'th' || lower === 'th-th' || lower === 'th_th') return 'th';
  if (lower === 'ru' || lower === 'ru-ru' || lower === 'ru_ru') return 'ru';
  if (lower === 'ko' || lower === 'ko-kr' || lower === 'ko_kr') return 'ko';
  if (lower === 'tr' || lower === 'tr-tr' || lower === 'tr_tr') return 'tr';
  if (lower === 'ja' || lower === 'ja-jp' || lower === 'ja_jp' || lower === 'jp') return 'ja';
  if (lower === 'vi' || lower === 'vi-vn' || lower === 'vi_vn') return 'vi';
  if (lower === 'bn' || lower === 'bn-bd' || lower === 'bn_bd' || lower === 'bn-in' || lower === 'bn_in') return 'bn';
  if (
    lower === 'ms' ||
    lower === 'ms-my' ||
    lower === 'ms_my' ||
    lower === 'ms-bn' ||
    lower === 'ms_bn' ||
    lower === 'ms-sg' ||
    lower === 'ms_sg' ||
    lower === 'ms-th' ||
    lower === 'ms_th'
  ) {
    return 'ms';
  }
  if (
    lower === 'ta' ||
    lower === 'ta-in' ||
    lower === 'ta_in' ||
    lower === 'ta-sg' ||
    lower === 'ta_sg' ||
    lower === 'ta-lk' ||
    lower === 'ta_lk' ||
    lower === 'ta-my' ||
    lower === 'ta_my'
  ) {
    return 'ta';
  }
  if (
    lower === 'sw' ||
    lower === 'sw-ke' ||
    lower === 'sw_ke' ||
    lower === 'sw-tz' ||
    lower === 'sw_tz' ||
    lower === 'sw-ug' ||
    lower === 'sw_ug' ||
    lower === 'sw-cd' ||
    lower === 'sw_cd' ||
    lower === 'sw-rw' ||
    lower === 'sw_rw'
  ) {
    return 'sw';
  }
  if (lower === 'de' || lower.startsWith('de-') || lower.startsWith('de_')) {
    return 'de';
  }
  if (lower === 'nl' || lower.startsWith('nl-') || lower.startsWith('nl_')) {
    return 'nl';
  }
  if (lower === 'pl' || lower.startsWith('pl-') || lower.startsWith('pl_')) {
    return 'pl';
  }
  if (
    lower === 'fil' ||
    lower === 'tl' ||
    lower.startsWith('fil-') ||
    lower.startsWith('fil_') ||
    lower.startsWith('tl-') ||
    lower.startsWith('tl_')
  ) {
    return 'fil';
  }
  if (lower === 'my' || lower.startsWith('my-') || lower.startsWith('my_')) {
    return 'my';
  }
  if (lower === 'km' || lower.startsWith('km-') || lower.startsWith('km_')) {
    return 'km';
  }
  if (lower === 'lo' || lower.startsWith('lo-') || lower.startsWith('lo_')) {
    return 'lo';
  }
  if (lower === 'ne' || lower.startsWith('ne-') || lower.startsWith('ne_')) {
    return 'ne';
  }
  if (lower === 'ur' || lower.startsWith('ur-') || lower.startsWith('ur_')) {
    return 'ur';
  }
  if (lower === 'pa' || lower.startsWith('pa-') || lower.startsWith('pa_')) {
    return 'pa';
  }
  if (lower === 'ps' || lower.startsWith('ps-') || lower.startsWith('ps_') || lower === 'pus') {
    return 'ps';
  }
  if (
    lower === 'fa' ||
    lower.startsWith('fa-') ||
    lower.startsWith('fa_') ||
    lower === 'prs' ||
    lower === 'per' ||
    lower === 'fas'
  ) {
    return 'fa';
  }
  if (lower === 'si' || lower.startsWith('si-') || lower.startsWith('si_')) {
    return 'si';
  }
  if (lower === 'yo' || lower.startsWith('yo-') || lower.startsWith('yo_') || lower === 'yor') {
    return 'yo';
  }
  if (lower === 'el' || lower.startsWith('el-') || lower.startsWith('el_') || lower === 'ell' || lower === 'gre') {
    return 'el';
  }
  if (lower === 'sq' || lower.startsWith('sq-') || lower.startsWith('sq_') || lower === 'sqi' || lower === 'alb') {
    return 'sq';
  }
  if (lower === 'da' || lower.startsWith('da-') || lower.startsWith('da_') || lower === 'dan') {
    return 'da';
  }
  if (lower === 'sv' || lower.startsWith('sv-') || lower.startsWith('sv_') || lower === 'swe') {
    return 'sv';
  }
  if (
    lower === 'nb' ||
    lower.startsWith('nb-') ||
    lower.startsWith('nb_') ||
    lower === 'nob' ||
    lower === 'no' ||
    lower.startsWith('no-') ||
    lower.startsWith('no_')
  ) {
    return 'nb';
  }
  return 'id';
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function mergeWithFallback<T>(target: T, fallback: T): T {
  if (!isPlainRecord(target) || !isPlainRecord(fallback)) {
    return target;
  }
  const merged: Record<string, unknown> = { ...fallback };
  for (const key of Object.keys(target)) {
    const tVal = target[key];
    const fVal = fallback[key];
    if (tVal === undefined) {
      merged[key] = fVal;
    } else if (isPlainRecord(tVal) && isPlainRecord(fVal)) {
      merged[key] = mergeWithFallback(tVal, fVal);
    } else {
      merged[key] = tVal;
    }
  }
  return merged as T;
}

const MERGED_DICTIONARIES: Partial<Record<AppLanguage, TranslationDictionary>> = {};

export function getDictionary(lang: AppLanguage): TranslationDictionary {
  const normalized = normalizeLanguage(lang);
  const raw = DICTIONARIES[normalized];
  if (!raw) return normalized === 'id' ? id : en;
  if (normalized === 'id' || normalized === 'en') return raw;
  const cached = MERGED_DICTIONARIES[normalized];
  if (cached) return cached;
  const merged = mergeWithFallback(raw, en);
  MERGED_DICTIONARIES[normalized] = merged;
  return merged;
}

export function getStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'id';
  try {
    const saved = window.localStorage.getItem(JIVLAW_LANGUAGE_STORAGE_KEY);
    if (saved && saved.trim()) {
      return normalizeLanguage(saved);
    }
    const deviceLang =
      typeof navigator !== 'undefined'
        ? (Array.isArray(navigator.languages) && navigator.languages[0]) || navigator.language
        : '';
    return deviceLang ? normalizeLanguage(deviceLang) : 'id';
  } catch {
    return 'id';
  }
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    const val = vars[key];
    return val !== undefined && val !== null ? String(val) : match;
  });
}

interface I18nContextValue {
  language: AppLanguage;
  isRtl: boolean;
  locale: 'id-ID' | 'en-US' | 'ar-AE' | 'zh-CN' | 'hi-IN' | 'es-ES' | 'fr-FR' | 'it-IT' | 'pt-PT' | 'pt-BR' | 'th-TH' | 'ru-RU' | 'ko-KR' | 'tr-TR' | 'ja-JP' | 'vi-VN' | 'bn-BD' | 'ms-MY' | 'ta-IN' | 'sw-KE' | 'de-DE' | 'nl-NL' | 'pl-PL' | 'fil-PH' | 'my-MM' | 'km-KH' | 'lo-LA' | 'ne-NP' | 'ur-PK' | 'pa-IN' | 'ps-AF' | 'fa-IR' | 'si-LK' | 'yo-NG' | 'el-GR' | 'sq-AL' | 'da-DK' | 'sv-SE' | 'nb-NO';
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationDictionary;
  fmt: (template: string, vars?: Record<string, string | number>) => string;
  formatNumber: (num: number) => string;
  formatDate: (iso: string | number | Date, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (iso: string | number | Date, options?: Intl.DateTimeFormatOptions) => string;
  formatCurrencyIdr: (amount: number) => string;
  translateError: (raw: string) => string;
  translateCategory: (cat: string) => string;
  translateShopCategory: (cat: string) => string;
  translateGiftCategory: (cat: string) => string;
  translateGiftName: (codeOrName: string, fallbackName: string) => string;
  translateGiftBracket: (bracketLabel: string) => string;
  translateFilterLabel: (label: string) => string;
  translateNotification: (title: string, body: string) => { title: string; body: string };
  translateTransaction: (description: string) => string;
  translateShopProduct: (title: string, description: string) => { title: string; description: string };
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => getStoredLanguage());
  const [dictVersion, setDictVersion] = useState(0);

  useEffect(() => {
    let active = true;
    if (!DICTIONARIES[language]) {
      void loadDictionary(language).then(() => {
        if (active) setDictVersion((v) => v + 1);
      });
    }
    try {
      window.localStorage.setItem(JIVLAW_LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage quota errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang =
        language === 'th' ? 'th-TH' : language === 'ru' ? 'ru-RU' : language === 'ko' ? 'ko-KR' : language === 'tr' ? 'tr-TR' : language === 'ja' ? 'ja-JP' : language === 'vi' ? 'vi-VN' : language === 'bn' ? 'bn-BD' : language === 'ta' ? 'ta-IN' : language === 'it' ? 'it-IT' : language === 'sw' ? 'sw-KE' : language === 'de' ? 'de-DE' : language === 'nl' ? 'nl-NL' : language === 'pl' ? 'pl-PL' : language === 'fil' ? 'fil-PH' : language === 'my' ? 'my-MM' : language === 'km' ? 'km-KH' : language === 'lo' ? 'lo-LA' : language === 'ne' ? 'ne-NP' : language === 'ur' ? 'ur-PK' : language === 'pa' ? 'pa-IN' : language === 'ps' ? 'ps-AF' : language === 'fa' ? 'fa-IR' : language === 'si' ? 'si-LK' : language === 'yo' ? 'yo-NG' : language === 'el' ? 'el-GR' : language === 'sq' ? 'sq-AL' : language === 'da' ? 'da-DK' : language === 'sv' ? 'sv-SE' : language === 'nb' ? 'nb-NO' : language;
      document.documentElement.dir =
        language === 'ar' || language === 'ur' || language === 'ps' || language === 'fa'
          ? 'rtl'
          : 'ltr';
    }
    return () => {
      active = false;
    };
  }, [language]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    const normalized = normalizeLanguage(lang);
    if (!DICTIONARIES[normalized]) {
      void loadDictionary(normalized).then(() => setDictVersion((v) => v + 1));
    }
    setLanguageState(normalized);
  }, []);

  const isRtl =
    language === 'ar' || language === 'ur' || language === 'ps' || language === 'fa';
  const locale:
    | 'id-ID'
    | 'en-US'
    | 'ar-AE'
    | 'zh-CN'
    | 'hi-IN'
    | 'es-ES'
    | 'fr-FR'
    | 'it-IT'
    | 'pt-PT'
    | 'pt-BR'
    | 'th-TH'
    | 'ru-RU'
    | 'ko-KR'
    | 'tr-TR'
    | 'ja-JP'
    | 'vi-VN'
    | 'bn-BD'
    | 'ms-MY'
    | 'ta-IN'
    | 'sw-KE'
    | 'de-DE'
    | 'nl-NL'
    | 'pl-PL'
    | 'fil-PH'
    | 'my-MM'
    | 'km-KH'
    | 'lo-LA'
    | 'ne-NP'
    | 'ur-PK'
    | 'pa-IN'
    | 'ps-AF'
    | 'fa-IR'
    | 'si-LK'
    | 'yo-NG'
    | 'el-GR'
    | 'sq-AL'
    | 'da-DK'
    | 'sv-SE'
    | 'nb-NO' =
    language === 'en'
      ? 'en-US'
      : language === 'ar'
      ? 'ar-AE'
      : language === 'zh-CN'
      ? 'zh-CN'
      : language === 'hi'
      ? 'hi-IN'
      : language === 'es'
      ? 'es-ES'
      : language === 'fr'
      ? 'fr-FR'
      : language === 'it'
      ? 'it-IT'
      : language === 'pt-BR'
      ? 'pt-BR'
      : language === 'pt' || language === 'pt-PT'
      ? 'pt-PT'
      : language === 'th'
      ? 'th-TH'
      : language === 'ru'
      ? 'ru-RU'
      : language === 'ko'
      ? 'ko-KR'
      : language === 'tr'
      ? 'tr-TR'
      : language === 'ja'
      ? 'ja-JP'
      : language === 'vi'
      ? 'vi-VN'
      : language === 'bn'
      ? 'bn-BD'
      : language === 'ms'
      ? 'ms-MY'
      : language === 'ta'
      ? 'ta-IN'
      : language === 'sw'
      ? 'sw-KE'
      : language === 'de'
      ? 'de-DE'
      : language === 'nl'
      ? 'nl-NL'
      : language === 'pl'
      ? 'pl-PL'
      : language === 'fil'
      ? 'fil-PH'
      : language === 'my'
      ? 'my-MM'
      : language === 'km'
      ? 'km-KH'
      : language === 'lo'
      ? 'lo-LA'
      : language === 'ne'
      ? 'ne-NP'
      : language === 'ur'
      ? 'ur-PK'
      : language === 'pa'
      ? 'pa-IN'
      : language === 'ps'
      ? 'ps-AF'
      : language === 'fa'
      ? 'fa-IR'
      : language === 'si'
      ? 'si-LK'
      : language === 'yo'
      ? 'yo-NG'
      : language === 'el'
      ? 'el-GR'
      : language === 'sq'
      ? 'sq-AL'
      : language === 'da'
      ? 'da-DK'
      : language === 'sv'
      ? 'sv-SE'
      : language === 'nb'
      ? 'nb-NO'
      : 'id-ID';

  const value = useMemo<I18nContextValue>(() => {
    const dict = getDictionary(language);
    return {
      language,
      isRtl,
      locale,
      setLanguage,
      t: dict,
      fmt: interpolate,
      formatNumber: (num: number) => num.toLocaleString(locale),
      formatDate: (iso, options) => new Date(iso).toLocaleDateString(locale, options),
      formatTime: (iso, options) => new Date(iso).toLocaleTimeString(locale, options),
      formatCurrencyIdr: (amount: number) =>
        language === 'ar'
          ? `${amount.toLocaleString(locale)} روبية`
          : language === 'ur'
          ? `${amount.toLocaleString(locale)} روپیہ`
          : language === 'pa'
          ? `${amount.toLocaleString(locale)} ਇੰਡੋਨੇਸ਼ੀਆਈ ਰੁਪਿਆ`
          : language === 'ps'
          ? `${amount.toLocaleString(locale)} انډونیزیایي روپیه`
          : language === 'fa'
          ? `${amount.toLocaleString(locale)} روپیه اندونزی`
          : language === 'si'
          ? `${amount.toLocaleString(locale)} ඉන්දුනීසියානු රුපියා`
          : language === 'zh-CN'
          ? `${amount.toLocaleString(locale)} 印尼盾`
          : language === 'hi'
          ? `${amount.toLocaleString(locale)} इंडोनेशियाई रुपिया`
          : language === 'th'
          ? `${amount.toLocaleString(locale)} รูเปียห์`
          : language === 'ru'
          ? `${amount.toLocaleString(locale)} рупий`
          : language === 'ko'
          ? `${amount.toLocaleString(locale)} 루피아`
          : language === 'ja'
          ? `${amount.toLocaleString(locale)} ルピア`
          : language === 'bn'
          ? `${amount.toLocaleString(locale)} রুপিয়াহ`
          : language === 'ta'
          ? `${amount.toLocaleString(locale)} ருபியா`
          : language === 'my'
          ? `${amount.toLocaleString(locale)} ရူပီးယား`
          : language === 'km'
          ? `${amount.toLocaleString(locale)} រូពីយ៉ា`
          : language === 'lo'
          ? `${amount.toLocaleString(locale)} ຣູເປຍ`
          : language === 'ne'
          ? `${amount.toLocaleString(locale)} इन्डोनेसियाली रुपिया`
          : language === 'es' || language === 'fr' || language === 'it' || language === 'tr' || language === 'vi' || language === 'sw' || language === 'de' || language === 'nl' || language === 'pl' || language === 'fil' || language === 'yo' || language === 'el' || language === 'sq' || language === 'da' || language === 'sv' || language === 'nb' || isPortugueseLanguage(language)
          ? `${amount.toLocaleString(locale)} IDR`
          : `Rp ${amount.toLocaleString(locale)}`,
      translateError: (raw: string) => translateError(raw, language),
      translateCategory: (cat: string) => translateCategory(cat, language),
      translateShopCategory: (cat: string) => translateShopCategory(cat, language),
      translateGiftCategory: (cat: string) => translateGiftCategory(cat, language),
      translateGiftName: (codeOrName: string, fallbackName: string) =>
        translateGiftName(codeOrName, fallbackName, language),
      translateGiftBracket: (bracketLabel: string) => translateGiftBracket(bracketLabel, language),
      translateFilterLabel: (label: string) => translateFilterLabel(label, language),
      translateNotification: (title: string, body: string) => translateNotification(title, body, language),
      translateTransaction: (description: string) => translateTransactionDescription(description, language),
      translateShopProduct: (title: string, description: string) => translateShopProduct(title, description, language),
    };
  }, [language, dictVersion, isRtl, locale, setLanguage]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}

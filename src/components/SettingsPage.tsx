import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  HelpCircle,
  History,
  Image as ImageIcon,
  Info,
  Languages,
  Lock,
  LogOut,
  Shield,
  Sparkles,
  Trash2,
  UserX,
  Volume2,
} from 'lucide-react';
import {
  JIVLAW_PENDING_LANG_STORAGE_KEY,
  loadDictionary,
  useI18n,
  type AppLanguage,
} from '../i18n';
import { apiFetch } from '../lib/api';
import type { UserProfile, UserSettings, VideoPost } from '../types/jivlaw';
import { getDefaultWhatsAppCountryForLanguage, JIVLAW_WHATSAPP_COUNTRY_STORAGE_KEY } from './AuthModal';
import { CommunityGuidelinesView } from './CommunityGuidelinesView';
import { PWAInstallButton } from './PWAInstallButton';
import { WallpaperSettingsView } from './WallpaperSettingsView';
import type { WallpaperConfig } from '../lib/wallpaper';

const LazyVisualEngineLabModal = React.lazy(() =>
  import('./VisualEngineLabModal').then((m) => ({ default: m.VisualEngineLabModal }))
);

export type SettingsSubView = 'main' | 'language' | 'community_guidelines' | 'wallpaper';

interface SettingsPageProps {
  currentUser: UserProfile | null;
  settings: UserSettings;
  wallpaperConfig?: WallpaperConfig | null;
  customWallpaperUrl?: string | null;
  effectiveTheme?: 'aurora-dark' | 'pearl-light';
  onApplyWallpaper?: (config: WallpaperConfig, customUrl?: string | null) => void;
  onResetWallpaper?: () => void;
  initialSubView?: SettingsSubView;
  returnDirectlyOnInitialSubView?: boolean;
  onUpdateSettings: (next: UserSettings) => void;
  onLogout: () => void;
  onRequireAuth: () => void;
  onOpenDemo3D?: () => void;
  onBack: () => void;
}

const stripLeadingFlags = (text: string) =>
  text.replace(/^[\u{1F1E6}-\u{1F1FF}\s]+/gu, '').trim();

export const SettingsPage: React.FC<SettingsPageProps> = ({
  currentUser,
  settings,
  wallpaperConfig = null,
  customWallpaperUrl = null,
  effectiveTheme = 'aurora-dark',
  onApplyWallpaper,
  onResetWallpaper,
  initialSubView = 'main',
  returnDirectlyOnInitialSubView = false,
  onUpdateSettings,
  onLogout,
  onRequireAuth,
  onOpenDemo3D,
  onBack,
}) => {
  const { t, language, setLanguage, fmt, translateError } = useI18n();
  const [subView, setSubView] = useState<SettingsSubView>(initialSubView);
  const [blockedProfiles, setBlockedProfiles] = useState<UserProfile[]>([]);
  const [watchHistory, setWatchHistory] = useState<{ watchedAt: string; post: VideoPost }[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [activeDoc, setActiveDoc] = useState<'help' | 'about' | 'privacy' | 'terms' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showVisualEngineLab, setShowVisualEngineLab] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSubView(initialSubView);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [initialSubView]);

  const loadSettingsData = useCallback(async () => {
    if (!currentUser) return;
    try {
      const res = await apiFetch<{
        settings: UserSettings;
        blockedProfiles: UserProfile[];
        watchHistory: { watchedAt: string; post: VideoPost }[];
        searchHistory: string[];
      }>('/api/settings');
      onUpdateSettings(res.settings);
      setBlockedProfiles(res.blockedProfiles);
      setWatchHistory(res.watchHistory);
      setSearchHistory(res.searchHistory);
    } catch {
      // Ignore
    }
  }, [currentUser, onUpdateSettings]);

  useEffect(() => {
    loadSettingsData();
  }, [loadSettingsData]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 2000);
  };

  const patchSetting = async (partial: Partial<UserSettings>) => {
    const merged = { ...settings, ...partial };
    onUpdateSettings(merged);
    if (partial.language) {
      setLanguage(partial.language);
    }
    const targetDict = await loadDictionary(partial.language ?? language);
    const targetSavedNotice = targetDict.settings.savedNotice;
    if (!currentUser) {
      if (partial.language) {
        try {
          window.localStorage.setItem(JIVLAW_PENDING_LANG_STORAGE_KEY, partial.language);
        } catch {
          // Ignore storage errors
        }
        showNotice(targetSavedNotice);
      }
      return;
    }
    try {
      const res = await apiFetch<{ settings: UserSettings }>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify(partial),
      });
      if (partial.language) {
        try {
          window.localStorage.removeItem(JIVLAW_PENDING_LANG_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
      }
      onUpdateSettings(res.settings);
      showNotice(targetSavedNotice);
    } catch (err) {
      showNotice(translateError((err as Error).message));
    }
  };

  const handleSelectLanguage = (lang: AppLanguage) => {
    // Immediately update centralized i18n context & persist across sessions
    setLanguage(lang);
    try {
      window.localStorage.setItem(
        JIVLAW_WHATSAPP_COUNTRY_STORAGE_KEY,
        getDefaultWhatsAppCountryForLanguage(lang)
      );
    } catch {
      // Ignore storage errors
    }
    void patchSetting({ language: lang });
  };

  const handleUnblock = async (userId: string) => {
    await apiFetch(`/api/profiles/${userId}/block`, { method: 'POST' });
    setBlockedProfiles((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleClearWatchHistory = async () => {
    await apiFetch('/api/history/watch', { method: 'DELETE' });
    setWatchHistory([]);
    showNotice(t.settings.watchHistoryCleared);
  };

  const handleClearSearchHistory = async () => {
    await apiFetch('/api/discover/history', { method: 'DELETE' });
    setSearchHistory([]);
    showNotice(t.settings.searchHistoryCleared);
  };

  const activeLang = language || settings.language;

  const languageOptions = useMemo(() => {
    const rawLanguageOptions: { code: AppLanguage; label: string; desc: string }[] = [
      { code: 'id', label: t.settings.langIdLabel, desc: t.settings.langIdDesc },
      { code: 'en', label: t.settings.langEnLabel, desc: t.settings.langEnDesc },
      { code: 'ar', label: t.settings.langArLabel, desc: t.settings.langArDesc },
      { code: 'zh-CN', label: t.settings.langZhCnLabel, desc: t.settings.langZhCnDesc },
      { code: 'hi', label: t.settings.langHiLabel, desc: t.settings.langHiDesc },
      { code: 'es', label: t.settings.langEsLabel, desc: t.settings.langEsDesc },
      { code: 'fr', label: t.settings.langFrLabel, desc: t.settings.langFrDesc },
      { code: 'it', label: t.settings.langItLabel || '🇮🇹 Italiano', desc: t.settings.langItDesc || '' },
      { code: 'de', label: t.settings.langDeLabel || '🇩🇪 Deutsch', desc: t.settings.langDeDesc || '' },
      { code: 'nl', label: t.settings.langNlLabel || '🇳🇱 Nederlands', desc: t.settings.langNlDesc || '' },
      { code: 'pl', label: t.settings.langPlLabel || '🇵🇱 Polski', desc: t.settings.langPlDesc || '' },
      { code: 'pt', label: t.settings.langPtLabel, desc: t.settings.langPtDesc },
      { code: 'pt-BR', label: t.settings.langPtBrLabel, desc: t.settings.langPtBrDesc },
      { code: 'pt-PT', label: t.settings.langPtPtLabel, desc: t.settings.langPtPtDesc },
      { code: 'th', label: t.settings.langThLabel, desc: t.settings.langThDesc },
      { code: 'ru', label: t.settings.langRuLabel, desc: t.settings.langRuDesc },
      { code: 'ko', label: t.settings.langKoLabel, desc: t.settings.langKoDesc },
      { code: 'tr', label: t.settings.langTrLabel, desc: t.settings.langTrDesc },
      { code: 'ja', label: t.settings.langJaLabel, desc: t.settings.langJaDesc },
      { code: 'vi', label: t.settings.langViLabel, desc: t.settings.langViDesc },
      { code: 'bn', label: t.settings.langBnLabel, desc: t.settings.langBnDesc },
      { code: 'ms', label: t.settings.langMsLabel, desc: t.settings.langMsDesc },
      { code: 'sw', label: t.settings.langSwLabel || '🇰🇪 Kiswahili', desc: t.settings.langSwDesc || '' },
      { code: 'fil', label: t.settings.langFilLabel || '🇵🇭 Filipino (Tagalog)', desc: t.settings.langFilDesc || '' },
      { code: 'my', label: t.settings.langMyLabel || '🇲🇲 မြန်မာဘာသာ (Burmese)', desc: t.settings.langMyDesc || '' },
      { code: 'km', label: t.settings.langKmLabel || '🇰🇭 ភាសាខ្មែរ (Khmer)', desc: t.settings.langKmDesc || '' },
      { code: 'lo', label: t.settings.langLoLabel || '🇱🇦 ພາສາລາວ (Lao)', desc: t.settings.langLoDesc || '' },
      { code: 'ne', label: t.settings.langNeLabel || '🇳🇵 नेपाली (Nepali)', desc: t.settings.langNeDesc || '' },
      { code: 'ur', label: t.settings.langUrLabel || '🇵🇰 اردو (Urdu)', desc: t.settings.langUrDesc || '' },
      { code: 'pa', label: t.settings.langPaLabel || '🇮🇳 ਪੰਜਾਬੀ (Punjabi)', desc: t.settings.langPaDesc || '' },
      { code: 'ps', label: t.settings.langPsLabel || '🇦🇫 پښتو (Pashto)', desc: t.settings.langPsDesc || '' },
      { code: 'fa', label: t.settings.langFaLabel || '🇮🇷 فارسی (Persian)', desc: t.settings.langFaDesc || '' },
      { code: 'si', label: t.settings.langSiLabel || '🇱🇰 සිංහල (Sinhala)', desc: t.settings.langSiDesc || '' },
      { code: 'yo', label: t.settings.langYoLabel || '🇳🇬 Yorùbá (Nigeria)', desc: t.settings.langYoDesc || '' },
      { code: 'el', label: t.settings.langElLabel || '🇬🇷 Ελληνικά', desc: t.settings.langElDesc || '' },
      { code: 'sq', label: t.settings.langSqLabel || '🇦🇱 Shqip', desc: t.settings.langSqDesc || '' },
      { code: 'da', label: t.settings.langDaLabel || '🇩🇰 Dansk', desc: t.settings.langDaDesc || '' },
      { code: 'sv', label: t.settings.langSvLabel || '🇸🇪 Svenska', desc: t.settings.langSvDesc || '' },
      { code: 'nb', label: t.settings.langNbLabel || '🇳🇴 Norsk bokmål', desc: t.settings.langNbDesc || '' },
      { code: 'ta', label: t.settings.langTaLabel || 'தமிழ் (Tamil)', desc: t.settings.langTaDesc || '' },
    ];
    return rawLanguageOptions.sort((a, b) =>
      stripLeadingFlags(a.label).localeCompare(stripLeadingFlags(b.label), 'en', {
        sensitivity: 'base',
      })
    );
  }, [t.settings]);

  const activeLanguageOption = useMemo(
    () => languageOptions.find((opt) => opt.code === activeLang) ?? languageOptions[0],
    [activeLang, languageOptions]
  );

  const navigateSubView = (next: SettingsSubView) => {
    setSubView(next);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleHeaderBack = () => {
    if (subView === 'community_guidelines' && returnDirectlyOnInitialSubView && initialSubView === 'community_guidelines') {
      onBack();
      return;
    }
    if (subView !== 'main') {
      navigateSubView('main');
      return;
    }
    onBack();
  };

  return (
    <div
      className={`relative jivlaw-viewport-shell w-full flex flex-col overflow-hidden ${
        effectiveTheme === 'pearl-light' ? 'aurora-canvas-light light-surface' : 'aurora-canvas-dark'
      }`}
    >
      {/* Ambient Aurora 3D Lighting Layers (Blue, Purple, Cyan, Pink) */}
      <div className="jivlaw-settings-ambient-orbs pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute top-12 -right-20 w-80 h-80 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-10 -right-12 w-64 h-64 rounded-full bg-pink-500/20 blur-3xl" />
      </div>

      {/* Header tetap terlihat rapi di atas tanpa menutupi konten */}
      <header className="relative z-10 shrink-0 w-full pt-safe bg-transparent border-b border-white/15 jivlaw-transparent-bar">
        <div className="max-w-2xl mx-auto w-full px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleHeaderBack}
            aria-label={t.settings.backAria}
            className="min-h-[44px] px-3.5 rounded-xl holo-glass holo-border text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap hover:bg-white/15 transition"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180 text-cyan-300" />
            <span>{t.common.back}</span>
          </button>
          <h2 className="font-display text-base sm:text-lg font-bold text-white truncate min-w-0 text-center">
            {subView === 'language'
              ? t.settings.switchLanguageBtn
              : subView === 'wallpaper'
                ? 'Background / Wallpaper'
                : subView === 'community_guidelines'
                  ? t.settings.communityGuidelinesTitle || t.communityGuidelines.heroTitle
                  : t.settings.headerTitle}
          </h2>
          <div className="w-20 shrink-0" />
        </div>
      </header>

      {/* Area Scroll Vertikal Penuh dari atas sampai paling bawah */}
      <div
        ref={scrollContainerRef}
        className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y"
      >
        <div className="max-w-2xl mx-auto w-full px-0 pt-0 pb-20 pb-safe space-y-0 jivlaw-unified-list">
          {notice && (
            <div className="mx-3 my-2 rounded-2xl bg-cyan-500/25 border border-cyan-300/45 px-4 py-2.5 text-xs font-medium text-cyan-50 shadow-[0_8px_24px_-8px_rgba(34,211,238,0.4)] backdrop-blur-xl">
              {notice}
            </div>
          )}

          {subView === 'main' ? (
            <>
              {/* Menu Khusus: Alih Bahasa */}
              <button
                type="button"
                onClick={() => navigateSubView('language')}
                data-testid="settings-switch-language-btn"
                className="w-full rounded-3xl holo-glass holo-border p-4 sm:p-5 text-start flex items-center justify-between gap-3 transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_18px_38px_-14px_rgba(34,211,238,0.28)] group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400/30 via-blue-500/25 to-pink-500/30 border border-cyan-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_20px_rgba(34,211,238,0.22)] flex items-center justify-center shrink-0">
                    <Languages className="w-5 h-5 text-cyan-200" />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 text-xs leading-none drop-shadow"
                    >
                      🌐
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-[15px] font-bold text-white truncate">
                      {t.settings.switchLanguageBtn}
                    </p>
                    <p className="text-xs text-slate-300 truncate mt-0.5">
                      {t.settings.switchLanguageDesc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="max-w-[125px] truncate rounded-xl bg-white/10 border border-cyan-300/35 px-2.5 py-1 text-[11px] font-semibold text-cyan-200">
                    {activeLanguageOption?.label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-cyan-300 rtl:rotate-180 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>

              {/* Menu Khusus: Panduan Komunitas JivLaw */}
              <button
                type="button"
                onClick={() => navigateSubView('community_guidelines')}
                data-testid="settings-community-guidelines-btn"
                className="w-full rounded-3xl holo-glass holo-border p-4 sm:p-5 text-start flex items-center justify-between gap-3 transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_18px_38px_-14px_rgba(168,85,247,0.28)] group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/30 via-sky-500/25 to-cyan-400/30 border border-purple-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_20px_rgba(168,85,247,0.22)] flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-cyan-200" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-[15px] font-bold text-white truncate">
                      {t.settings.communityGuidelinesTitle || t.communityGuidelines.heroTitle}
                    </p>
                    <p className="text-xs text-slate-300 truncate mt-0.5">
                      {t.settings.communityGuidelinesDesc || t.communityGuidelines.menuDesc}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-cyan-300 rtl:rotate-180 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>

              {/* Demo 3D: JIVLO VISUAL ENGINE 1.0 */}
              <button
                type="button"
                onClick={() => {
                  if (onOpenDemo3D) {
                    onOpenDemo3D();
                  } else {
                    setShowVisualEngineLab(true);
                  }
                }}
                data-testid="settings-visual-engine-lab-btn"
                className="w-full rounded-3xl holo-glass holo-border p-4 sm:p-5 text-start flex items-center justify-between gap-3 transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_18px_38px_-14px_rgba(251,191,36,0.28)] group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/35 via-cyan-500/25 to-purple-500/30 border border-amber-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_20px_rgba(251,191,36,0.22)] flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-amber-200" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="text-sm sm:text-[15px] font-bold text-white truncate">
                        Demo 3D · Jivlo Visual Engine 1.0
                      </p>
                      <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/45 text-[10px] font-extrabold text-amber-200 shrink-0">
                        Demo 3D
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 truncate mt-0.5">
                      Demo Singa 3D (Royal Sonic Wave) &amp; 4 Kelas Animasi · Lokal Mandiri
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-300 rtl:rotate-180 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>

              {/* PWA Install Card */}
              <div className="rounded-3xl holo-glass holo-border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_36px_-16px_rgba(168,85,247,0.28)]">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">{t.settings.pwaCardTitle}</p>
                  <p className="text-xs text-slate-300 mt-0.5">{t.settings.pwaCardDesc}</p>
                </div>
                <PWAInstallButton />
              </div>

              {/* Menu Baru: Background / Wallpaper */}
              <button
                type="button"
                onClick={() => navigateSubView('wallpaper')}
                data-testid="settings-wallpaper-btn"
                className="w-full rounded-3xl holo-glass holo-border p-4 sm:p-5 text-start flex items-center justify-between gap-3 transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_18px_38px_-14px_rgba(168,85,247,0.28)] group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500/35 via-purple-500/30 to-cyan-400/30 border border-fuchsia-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_20px_rgba(192,38,211,0.24)] flex items-center justify-center shrink-0">
                    <ImageIcon className="w-5 h-5 text-fuchsia-200" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-[15px] font-bold text-white truncate">
                      Background / Wallpaper
                    </p>
                    <p className="text-xs text-slate-300 truncate mt-0.5">
                      {wallpaperConfig
                        ? wallpaperConfig.scope === 'all'
                          ? 'Aktif di seluruh halaman'
                          : 'Aktif di Halaman Profil'
                        : 'Pilih wallpaper bawaan atau dari galeri HP'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-fuchsia-300 rtl:rotate-180 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>

              {/* Video, Audio, Download, Privacy & Notifications */}
              <div className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_36px_-16px_rgba(244,114,182,0.24)]">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-fuchsia-300" />
                  {t.settings.sectionMediaPrivacy}
                </h3>

                {[
                  {
                    label: t.settings.autoplayFeedLabel,
                    icon: Shield,
                    val: settings.autoplayFeed,
                    key: 'autoplayFeed' as const,
                  },
                  {
                    label: t.settings.defaultMutedLabel,
                    icon: Volume2,
                    val: settings.defaultMuted,
                    key: 'defaultMuted' as const,
                  },
                  {
                    label: t.settings.pushNotifLabel,
                    icon: Bell,
                    val: settings.pushNotifications,
                    key: 'pushNotifications' as const,
                  },
                  {
                    label: t.settings.privateAcctLabel,
                    icon: Lock,
                    val: settings.privateAccount,
                    key: 'privateAccount' as const,
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer rounded-xl px-2 -mx-2 hover:bg-white/5 transition"
                  >
                    <span className="text-xs text-slate-200 min-w-0 leading-snug">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.val}
                      onChange={(e) => void patchSetting({ [item.key]: e.target.checked })}
                      className="w-5 h-5 accent-cyan-400 shrink-0"
                    />
                  </label>
                ))}
              </div>

              {/* Security, Blocked List & History */}
              {currentUser && (
                <div className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_36px_-16px_rgba(34,211,238,0.2)]">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <History className="w-4 h-4 text-cyan-300" />
                    {t.settings.sectionSecurityHistory}
                  </h3>

                  <div className="text-xs text-slate-300 break-words">
                    {t.settings.emailStatusLabel}{' '}
                    {currentUser.emailVerified ? t.settings.verifiedLabel : t.settings.unverifiedLabel} ·{' '}
                    {fmt(t.settings.accountPrefix, { username: currentUser.username })}
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-200">
                        {fmt(t.settings.watchHistoryCount, { count: watchHistory.length })}
                      </span>
                      <button
                        type="button"
                        onClick={handleClearWatchHistory}
                        className="min-h-[36px] text-xs text-rose-300 hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> {t.settings.clearHistoryBtn}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-200">
                        {fmt(t.settings.searchHistoryCount, { count: searchHistory.length })}
                      </span>
                      <button
                        type="button"
                        onClick={handleClearSearchHistory}
                        className="min-h-[36px] text-xs text-rose-300 hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> {t.settings.clearSearchBtn}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/10">
                    <p className="text-xs font-medium text-slate-200 mb-2 flex items-center gap-1.5">
                      <UserX className="w-4 h-4 text-rose-300" />
                      {fmt(t.settings.blockedListTitle, { count: blockedProfiles.length })}
                    </p>
                    {blockedProfiles.length === 0 ? (
                      <p className="text-xs text-slate-400">{t.settings.blockedEmpty}</p>
                    ) : (
                      blockedProfiles.map((bp) => (
                        <div key={bp.id} className="flex items-center justify-between py-1.5 text-xs">
                          <span className="text-white">@{bp.username}</span>
                          <button
                            type="button"
                            onClick={() => void handleUnblock(bp.id)}
                            className="text-cyan-300 hover:underline"
                          >
                            {t.settings.unblockBtn}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Help, About, Privacy Policy, Terms */}
              <div className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_36px_-16px_rgba(168,85,247,0.2)]">
                {[
                  { id: 'help' as const, label: t.settings.helpCenterBtn, icon: HelpCircle },
                  { id: 'about' as const, label: t.settings.aboutBtn, icon: Info },
                  { id: 'privacy' as const, label: t.settings.privacyPolicyBtn, icon: Shield },
                  { id: 'terms' as const, label: t.settings.termsBtn, icon: Lock },
                ].map((doc) => {
                  const Icon = doc.icon;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setActiveDoc(activeDoc === doc.id ? null : doc.id)}
                      className="w-full min-h-[44px] px-3 rounded-xl hover:bg-white/10 flex items-center justify-between text-xs text-slate-100 transition"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className="w-4 h-4 text-cyan-300" />
                        {doc.label}
                      </span>
                      <span className="text-slate-400">
                        {activeDoc === doc.id ? t.settings.docClose : t.settings.docOpen}
                      </span>
                    </button>
                  );
                })}

                {activeDoc && (
                  <div className="mt-2 rounded-2xl bg-white/10 border border-white/10 p-4 text-xs text-slate-200 leading-relaxed">
                    {activeDoc === 'help' && t.settings.helpBody}
                    {activeDoc === 'about' && t.settings.aboutBody}
                    {activeDoc === 'privacy' && t.settings.privacyBody}
                    {activeDoc === 'terms' && t.settings.termsBody}
                  </div>
                )}
              </div>

              {/* Logout / Login */}
              <div className="px-3 py-3">
                {currentUser ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full min-h-[48px] rounded-2xl border border-rose-400/40 bg-rose-500/20 hover:bg-rose-500/30 text-sm font-bold text-rose-100 flex items-center justify-center gap-2 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    {t.settings.logoutBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="w-full min-h-[48px] rounded-2xl crystal-btn text-sm font-bold text-slate-950"
                  >
                    {t.settings.loginOrSignupBtn}
                  </button>
                )}
              </div>
            </>
          ) : subView === 'wallpaper' ? (
            <div className="px-3 py-3">
              <WallpaperSettingsView
                theme={effectiveTheme}
                activeConfig={wallpaperConfig}
                customImageUrl={customWallpaperUrl}
                onApply={(cfg, customUrl) => {
                  onApplyWallpaper?.(cfg, customUrl);
                }}
                onReset={() => {
                  onResetWallpaper?.();
                }}
                onNotify={showNotice}
                onBack={() => navigateSubView('main')}
              />
            </div>
          ) : subView === 'community_guidelines' ? (
            /* Sub-Halaman Khusus: Panduan Komunitas JivLaw */
            <CommunityGuidelinesView
              onBack={handleHeaderBack}
              backLabel={
                returnDirectlyOnInitialSubView && initialSubView === 'community_guidelines'
                  ? t.settings.backToProfileBtn || t.communityGuidelines.backToProfileBtn
                  : t.settings.backToSettingsBtn || t.communityGuidelines.backToSettingsBtn
              }
            />
          ) : (
            /* Sub-Halaman Pilihan Bahasa */
            <div className="space-y-0 jivlaw-unified-list">
              <div className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_18px_40px_-14px_rgba(34,211,238,0.28)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Languages className="w-4 h-4 text-cyan-300" />
                      {t.settings.sectionLanguage}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {t.settings.languageSubtitle}
                    </p>
                  </div>
                </div>

                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1"
                  role="radiogroup"
                  aria-label={t.settings.languageTitle}
                >
                  {languageOptions.map((opt) => {
                    const isSelected = activeLang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectLanguage(opt.code)}
                        className={`min-h-[54px] rounded-2xl px-3.5 py-2.5 text-start border transition flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-gradient-to-r from-cyan-400/25 via-purple-500/25 to-pink-500/25 border-cyan-300/80 shadow-[0_0_16px_rgba(34,211,238,0.25)]'
                            : 'bg-white/5 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{opt.label}</p>
                          <p className="text-[10px] text-slate-300 truncate">{opt.desc}</p>
                        </div>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full crystal-btn text-slate-950 flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigateSubView('main')}
                className="w-full min-h-[48px] rounded-2xl holo-glass holo-border text-sm font-semibold text-white hover:bg-white/15 inline-flex items-center justify-center gap-2 transition"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180 text-cyan-300" />
                <span>{t.common.back}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {showVisualEngineLab && (
        <React.Suspense fallback={null}>
          <LazyVisualEngineLabModal
            open={showVisualEngineLab}
            onClose={() => setShowVisualEngineLab(false)}
            initialTab="lion_demo"
          />
        </React.Suspense>
      )}
    </div>
  );
};


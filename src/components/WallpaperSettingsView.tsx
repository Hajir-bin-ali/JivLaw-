import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ImagePlus, Palette, RotateCcw } from 'lucide-react';
import {
  clearCustomGalleryWallpaper,
  getOverlayStyleForWallpaper,
  getWallpaperEffectiveTheme,
  getWallpaperPreset,
  measureImageTone,
  saveCustomGalleryWallpaper,
  WALLPAPER_PRESETS,
  type WallpaperConfig,
  type WallpaperPreset,
  type WallpaperScope,
} from '../lib/wallpaper';

interface WallpaperSettingsViewProps {
  theme: 'aurora-dark' | 'pearl-light';
  activeConfig: WallpaperConfig | null;
  customImageUrl: string | null;
  onApply: (config: WallpaperConfig, customUrl?: string | null) => void;
  onReset: () => void;
  onNotify: (msg: string) => void;
  onBack: () => void;
}

export const WallpaperSettingsView: React.FC<WallpaperSettingsViewProps> = ({
  theme,
  activeConfig,
  customImageUrl,
  onApply,
  onReset,
  onNotify,
  onBack,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [sourceTab, setSourceTab] = useState<'bawaan' | 'galeri'>(
    activeConfig?.source === 'gallery' ? 'galeri' : 'bawaan'
  );

  // Currently highlighted selection waiting to be applied
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(
    activeConfig?.source === 'preset' ? activeConfig.presetId ?? null : null
  );
  const [pendingGalleryUrl, setPendingGalleryUrl] = useState<string | null>(
    activeConfig?.source === 'gallery' ? customImageUrl : null
  );
  const [pendingSource, setPendingSource] = useState<'preset' | 'gallery' | null>(
    activeConfig ? activeConfig.source : null
  );
  const [pendingGalleryTone, setPendingGalleryTone] = useState<'light' | 'dark'>(
    activeConfig?.tone ?? (theme === 'pearl-light' ? 'light' : 'dark')
  );
  const [galleryBusy, setGalleryBusy] = useState(false);

  useEffect(() => {
    if (activeConfig?.source === 'gallery' && customImageUrl && !pendingGalleryUrl) {
      setPendingGalleryUrl(customImageUrl);
    }
  }, [activeConfig?.source, customImageUrl, pendingGalleryUrl]);

  useEffect(() => {
    if (pendingSource !== 'gallery' || !pendingGalleryUrl) return;
    let active = true;
    void measureImageTone(pendingGalleryUrl).then((tone) => {
      if (active) setPendingGalleryTone(tone);
    });
    return () => {
      active = false;
    };
  }, [pendingSource, pendingGalleryUrl]);

  const selectedPreset: WallpaperPreset | null =
    pendingSource === 'preset' ? getWallpaperPreset(selectedPresetId) : null;

  const previewUrl =
    pendingSource === 'gallery'
      ? pendingGalleryUrl
      : selectedPreset?.fullUrl ?? null;

  const previewTheme = getWallpaperEffectiveTheme(
    pendingSource === 'preset' ? selectedPreset : null,
    pendingSource === 'gallery' ? pendingGalleryTone : null
  );

  const previewOverlay = getOverlayStyleForWallpaper(
    pendingSource === 'preset' ? selectedPreset : null,
    previewTheme
  );

  const isSelectionAppliedForScope = (scope: WallpaperScope) => {
    if (!activeConfig || activeConfig.scope !== scope) return false;
    if (pendingSource === 'preset') {
      return activeConfig.source === 'preset' && activeConfig.presetId === selectedPresetId;
    }
    if (pendingSource === 'gallery') {
      return activeConfig.source === 'gallery' && pendingGalleryUrl === customImageUrl;
    }
    return false;
  };

  const handleSelectPreset = (preset: WallpaperPreset) => {
    setSelectedPresetId(preset.id);
    setPendingSource('preset');
    setSourceTab('bawaan');
  };

  const handleOpenGallery = () => {
    fileInputRef.current?.click();
  };

  const handleGalleryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Pilih file gambar dari galeri.');
      return;
    }
    setGalleryBusy(true);
    try {
      const compressedDataUrl = await saveCustomGalleryWallpaper(file);
      const detectedTone = await measureImageTone(compressedDataUrl);
      setPendingGalleryUrl(compressedDataUrl);
      setPendingGalleryTone(detectedTone);
      setPendingSource('gallery');
      setSourceTab('galeri');
      onNotify('Gambar siap diterapkan');
    } catch (err) {
      onNotify((err as Error).message || 'Gagal memuat gambar dari galeri.');
    } finally {
      setGalleryBusy(false);
    }
  };

  const handleApplyScope = (scope: WallpaperScope) => {
    if (pendingSource === 'preset' && selectedPresetId) {
      const cfg: WallpaperConfig = {
        source: 'preset',
        presetId: selectedPresetId,
        scope,
        updatedAt: Date.now(),
      };
      onApply(cfg, customImageUrl);
      onNotify(
        scope === 'all'
          ? 'Wallpaper diterapkan di seluruh halaman'
          : 'Wallpaper diterapkan di Halaman Profil'
      );
      return;
    }
    if (pendingSource === 'gallery' && pendingGalleryUrl) {
      const cfg: WallpaperConfig = {
        source: 'gallery',
        scope,
        tone: pendingGalleryTone,
        updatedAt: Date.now(),
      };
      onApply(cfg, pendingGalleryUrl);
      onNotify(
        scope === 'all'
          ? 'Wallpaper galeri diterapkan di seluruh halaman'
          : 'Wallpaper galeri diterapkan di Halaman Profil'
      );
    }
  };

  const handleResetWallpaper = async () => {
    await clearCustomGalleryWallpaper();
    setSelectedPresetId(null);
    setPendingGalleryUrl(null);
    setPendingSource(null);
    onReset();
    onNotify('Wallpaper dikembalikan ke bawaan');
  };

  const isLightTheme = previewTheme === 'pearl-light';

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleGalleryFileChange(e)}
        className="hidden"
        aria-label="Pilih gambar dari galeri"
      />

      {/* 2 Pilihan Utama: Wallpaper Bawaan & Pilih dari Galeri */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSourceTab('bawaan')}
          className={`min-h-[52px] px-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition active:scale-[0.98] ${
            sourceTab === 'bawaan'
              ? 'bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 border-white/40 text-white shadow-lg'
              : 'holo-glass border-white/20 text-white/90 hover:bg-white/10'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span className="truncate">Wallpaper Bawaan</span>
        </button>

        <button
          type="button"
          disabled={galleryBusy}
          onClick={handleOpenGallery}
          className={`min-h-[52px] px-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition active:scale-[0.98] disabled:opacity-60 ${
            sourceTab === 'galeri' && pendingSource === 'gallery'
              ? 'bg-gradient-to-r from-fuchsia-600 via-pink-600 to-rose-600 border-white/40 text-white shadow-lg'
              : 'holo-glass border-white/20 text-white/90 hover:bg-white/10'
          }`}
        >
          <ImagePlus className="w-4 h-4" />
          <span className="truncate">
            {galleryBusy ? 'Memproses...' : 'Pilih dari Galeri'}
          </span>
        </button>
      </div>

      {/* Preview Portrait 9:16 + 2 Tombol Pill Terapkan (Full-size WebP hanya dimuat untuk yang dipilih) */}
      {previewUrl && (
        <div className="rounded-3xl holo-glass holo-border p-4 space-y-3.5">
          <div className="flex flex-col items-center gap-3">
            <div
              className="relative w-44 aspect-[9/16] rounded-2xl overflow-hidden border border-white/30 shadow-2xl"
              style={{
                backgroundImage: `url("${previewUrl}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
              }}
            >
              {/* Soft readability overlay matching active theme */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ backgroundColor: previewOverlay }}
              />
              {/* Sample text preview to verify readability */}
              <div className="relative z-10 h-full w-full p-3 flex flex-col justify-between pointer-events-none">
                <div className="flex items-center justify-end">
                  <span className="px-1.5 py-0.5 rounded-full bg-black/55 text-[9px] font-semibold text-white">
                    Pratinjau
                  </span>
                </div>
                <div className="space-y-0.5">
                  <p
                    className={`text-xs font-bold leading-tight ${
                      isLightTheme ? 'text-slate-900' : 'text-white'
                    }`}
                    style={{
                      textShadow: isLightTheme
                        ? '0 1px 4px rgba(255,255,255,0.95)'
                        : '0 1px 6px rgba(0,0,0,0.85)',
                    }}
                  >
                    Teks Jelas Terbaca
                  </p>
                  <p
                    className={`text-[10px] leading-snug ${
                      isLightTheme ? 'text-slate-800' : 'text-slate-100'
                    }`}
                    style={{
                      textShadow: isLightTheme
                        ? '0 1px 3px rgba(255,255,255,0.9)'
                        : '0 1px 5px rgba(0,0,0,0.85)',
                    }}
                  >
                    Overlay lembut menjaga kontras layar.
                  </p>
                </div>
              </div>
            </div>

            {/* 2 Tombol Pill Gradasi Solid Tulisan Putih Tebal */}
            <div className="w-full flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleApplyScope('all')}
                className="w-full min-h-[48px] px-5 rounded-full bg-gradient-to-r from-[#0284C7] via-[#4F46E5] to-[#7C3AED] hover:brightness-110 active:scale-[0.98] text-white text-sm font-extrabold tracking-wide shadow-[0_10px_24px_-6px_rgba(79,70,229,0.75)] inline-flex items-center justify-center gap-2 transition"
              >
                {isSelectionAppliedForScope('all') && <Check className="w-4 h-4 shrink-0" strokeWidth={3} />}
                <span>Terapkan di Seluruh Halaman</span>
              </button>

              <button
                type="button"
                onClick={() => handleApplyScope('dashboard')}
                className="w-full min-h-[48px] px-5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#E11D48] hover:brightness-110 active:scale-[0.98] text-white text-sm font-extrabold tracking-wide shadow-[0_10px_24px_-6px_rgba(192,38,211,0.75)] inline-flex items-center justify-center gap-2 transition"
              >
                {isSelectionAppliedForScope('dashboard') && <Check className="w-4 h-4 shrink-0" strokeWidth={3} />}
                <span>Terapkan di Halaman Profil</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Galeri Thumbnail Portrait 9:16 Wallpaper Bawaan (Satu daftar gabungan tanpa label/nomor) */}
      {sourceTab === 'bawaan' && (
        <div className="rounded-3xl holo-glass holo-border p-4">
          {/* Portrait 9:16 Thumbnail Grid (Vertical only, no horizontal scroll) */}
          <div className="grid grid-cols-3 gap-2.5">
            {WALLPAPER_PRESETS.map((wp) => {
              const isSelected = pendingSource === 'preset' && selectedPresetId === wp.id;
              const isActive =
                activeConfig?.source === 'preset' && activeConfig.presetId === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => handleSelectPreset(wp)}
                  aria-label="Pilih wallpaper"
                  className={`relative aspect-[9/16] w-full rounded-2xl overflow-hidden border-2 transition active:scale-[0.97] ${
                    isSelected
                      ? 'border-cyan-300 ring-2 ring-cyan-400/70 shadow-[0_0_20px_rgba(34,211,238,0.45)]'
                      : isActive
                        ? 'border-emerald-300/90'
                        : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <img
                    src={wp.thumbUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                  {(isSelected || isActive) && (
                    <span
                      className={`absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow ${
                        isSelected
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-emerald-400 text-slate-950'
                      }`}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Reset button (only if an active wallpaper is set) */}
      {activeConfig && (
        <button
          type="button"
          onClick={() => void handleResetWallpaper()}
          className="w-full min-h-[44px] rounded-2xl holo-glass border border-white/20 text-xs font-semibold text-slate-100 hover:bg-white/10 inline-flex items-center justify-center gap-2 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Kembali ke Background Bawaan</span>
        </button>
      )}

      <button
        type="button"
        onClick={onBack}
        className="w-full min-h-[48px] rounded-2xl holo-glass holo-border text-sm font-semibold text-white hover:bg-white/15 inline-flex items-center justify-center gap-2 transition"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180 text-cyan-300" />
        <span>Kembali</span>
      </button>
    </div>
  );
};

import type { AppPage } from '../types/jivlaw';

export type WallpaperGroup = 'terang' | 'gelap';
export type WallpaperScope = 'all' | 'dashboard';
export type WallpaperSource = 'preset' | 'gallery';

export interface WallpaperPreset {
  id: string;
  label: string;
  group: WallpaperGroup;
  thumbUrl: string;
  fullUrl: string;
  /** Overlay darkness when app theme is aurora-dark (0..1) */
  darkOverlayOpacity: number;
  /** Overlay brightness when app theme is pearl-light (0..1) */
  lightOverlayOpacity: number;
}

export interface WallpaperConfig {
  source: WallpaperSource;
  presetId?: string;
  scope: WallpaperScope;
  /** Auto-detected brightness for custom gallery images ('light' | 'dark') */
  tone?: 'light' | 'dark';
  updatedAt: number;
}

export const WALLPAPER_STORAGE_KEY = 'jivlaw_wallpaper_config_v1';
const WALLPAPER_FALLBACK_DATA_KEY = 'jivlaw_wallpaper_gallery_data_v1';
const IDB_NAME = 'jivlaw_wallpaper_db';
const IDB_STORE = 'wallpapers';
const IDB_KEY = 'custom_gallery_wallpaper';

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  // 7 TERANG LAMA (restored)
  {
    id: 'wallpaper-terang-1',
    label: 'Terang 1',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-1.webp',
    fullUrl: '/wallpapers/wallpaper-terang-1.webp',
    darkOverlayOpacity: 0.56,
    lightOverlayOpacity: 0.52,
  },
  {
    id: 'wallpaper-terang-2',
    label: 'Terang 2',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-2.webp',
    fullUrl: '/wallpapers/wallpaper-terang-2.webp',
    darkOverlayOpacity: 0.55,
    lightOverlayOpacity: 0.52,
  },
  {
    id: 'wallpaper-terang-3',
    label: 'Terang 3',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-3.webp',
    fullUrl: '/wallpapers/wallpaper-terang-3.webp',
    darkOverlayOpacity: 0.58,
    lightOverlayOpacity: 0.5,
  },
  {
    id: 'wallpaper-terang-4',
    label: 'Terang 4',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-4.webp',
    fullUrl: '/wallpapers/wallpaper-terang-4.webp',
    darkOverlayOpacity: 0.55,
    lightOverlayOpacity: 0.52,
  },
  {
    id: 'wallpaper-terang-5',
    label: 'Terang 5',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-5.webp',
    fullUrl: '/wallpapers/wallpaper-terang-5.webp',
    darkOverlayOpacity: 0.56,
    lightOverlayOpacity: 0.52,
  },
  {
    id: 'wallpaper-terang-6',
    label: 'Terang 6',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-6.webp',
    fullUrl: '/wallpapers/wallpaper-terang-6.webp',
    darkOverlayOpacity: 0.58,
    lightOverlayOpacity: 0.5,
  },
  {
    id: 'wallpaper-terang-7',
    label: 'Terang 7',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-7.webp',
    fullUrl: '/wallpapers/wallpaper-terang-7.webp',
    darkOverlayOpacity: 0.55,
    lightOverlayOpacity: 0.52,
  },

  // 7 TERANG BARU (appended)
  {
    id: 'wallpaper-terang-8',
    label: 'Terang 8',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-8.webp',
    fullUrl: '/wallpapers/wallpaper-terang-8.webp',
    darkOverlayOpacity: 0.58,
    lightOverlayOpacity: 0.48,
  },
  {
    id: 'wallpaper-terang-9',
    label: 'Terang 9',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-9.webp',
    fullUrl: '/wallpapers/wallpaper-terang-9.webp',
    darkOverlayOpacity: 0.56,
    lightOverlayOpacity: 0.5,
  },
  {
    id: 'wallpaper-terang-10',
    label: 'Terang 10',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-10.webp',
    fullUrl: '/wallpapers/wallpaper-terang-10.webp',
    darkOverlayOpacity: 0.55,
    lightOverlayOpacity: 0.52,
  },
  {
    id: 'wallpaper-terang-11',
    label: 'Terang 11',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-11.webp',
    fullUrl: '/wallpapers/wallpaper-terang-11.webp',
    darkOverlayOpacity: 0.55,
    lightOverlayOpacity: 0.52,
  },
  {
    id: 'wallpaper-terang-12',
    label: 'Terang 12',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-12.webp',
    fullUrl: '/wallpapers/wallpaper-terang-12.webp',
    darkOverlayOpacity: 0.52,
    lightOverlayOpacity: 0.58,
  },
  {
    id: 'wallpaper-terang-13',
    label: 'Terang 13',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-13.webp',
    fullUrl: '/wallpapers/wallpaper-terang-13.webp',
    darkOverlayOpacity: 0.52,
    lightOverlayOpacity: 0.58,
  },
  {
    id: 'wallpaper-terang-14',
    label: 'Terang 14',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-terang-14.webp',
    fullUrl: '/wallpapers/wallpaper-terang-14.webp',
    darkOverlayOpacity: 0.5,
    lightOverlayOpacity: 0.6,
  },

  // 7 GELAP LAMA (restored)
  {
    id: 'wallpaper-gelap-1',
    label: 'Gelap 1',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-1.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-1.webp',
    darkOverlayOpacity: 0.5,
    lightOverlayOpacity: 0.6,
  },
  {
    id: 'wallpaper-gelap-2',
    label: 'Gelap 2',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-2.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-2.webp',
    darkOverlayOpacity: 0.54,
    lightOverlayOpacity: 0.58,
  },
  {
    id: 'wallpaper-gelap-3',
    label: 'Gelap 3',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-3.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-3.webp',
    darkOverlayOpacity: 0.42,
    lightOverlayOpacity: 0.68,
  },
  {
    id: 'wallpaper-gelap-4',
    label: 'Gelap 4',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-4.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-4.webp',
    darkOverlayOpacity: 0.42,
    lightOverlayOpacity: 0.68,
  },
  {
    id: 'wallpaper-gelap-5',
    label: 'Gelap 5',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-5.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-5.webp',
    darkOverlayOpacity: 0.4,
    lightOverlayOpacity: 0.68,
  },
  {
    id: 'wallpaper-gelap-6',
    label: 'Gelap 6',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-6.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-6.webp',
    darkOverlayOpacity: 0.4,
    lightOverlayOpacity: 0.7,
  },
  {
    id: 'wallpaper-gelap-7',
    label: 'Gelap 7',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-7.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-7.webp',
    darkOverlayOpacity: 0.4,
    lightOverlayOpacity: 0.68,
  },

  // 12 GELAP BARU (appended; Screenshot_20270101-033913.png deleted)
  {
    id: 'wallpaper-gelap-8',
    label: 'Gelap 8',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-8.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-8.webp',
    darkOverlayOpacity: 0.4,
    lightOverlayOpacity: 0.7,
  },
  {
    id: 'wallpaper-gelap-9',
    label: 'Gelap 9',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-9.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-9.webp',
    darkOverlayOpacity: 0.46,
    lightOverlayOpacity: 0.64,
  },
  {
    id: 'wallpaper-gelap-10',
    label: 'Gelap 10',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-10.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-10.webp',
    darkOverlayOpacity: 0.48,
    lightOverlayOpacity: 0.62,
  },
  {
    id: 'wallpaper-gelap-11',
    label: 'Gelap 11',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-11.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-11.webp',
    darkOverlayOpacity: 0.48,
    lightOverlayOpacity: 0.62,
  },
  {
    id: 'wallpaper-gelap-12',
    label: 'Gelap 12',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-12.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-12.webp',
    darkOverlayOpacity: 0.48,
    lightOverlayOpacity: 0.6,
  },
  {
    id: 'wallpaper-gelap-13',
    label: 'Gelap 13',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-13.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-13.webp',
    darkOverlayOpacity: 0.5,
    lightOverlayOpacity: 0.6,
  },
  {
    id: 'wallpaper-gelap-14',
    label: 'Gelap 14',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-14.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-14.webp',
    darkOverlayOpacity: 0.5,
    lightOverlayOpacity: 0.58,
  },
  {
    id: 'wallpaper-gelap-15',
    label: 'Gelap 15',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-15.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-15.webp',
    darkOverlayOpacity: 0.5,
    lightOverlayOpacity: 0.58,
  },
  {
    id: 'wallpaper-gelap-16',
    label: 'Gelap 16',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-16.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-16.webp',
    darkOverlayOpacity: 0.5,
    lightOverlayOpacity: 0.58,
  },
  {
    id: 'wallpaper-gelap-17',
    label: 'Gelap 17',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-gelap-17.webp',
    fullUrl: '/wallpapers/wallpaper-gelap-17.webp',
    darkOverlayOpacity: 0.52,
    lightOverlayOpacity: 0.58,
  },
  {
    id: 'wallpaper-extra-1',
    label: 'Ekstra 1',
    group: 'terang',
    thumbUrl: '/wallpapers/thumbs/wallpaper-extra-1.webp',
    fullUrl: '/wallpapers/wallpaper-extra-1.webp',
    darkOverlayOpacity: 0.6,
    lightOverlayOpacity: 0.24,
  },
  {
    id: 'wallpaper-extra-2',
    label: 'Ekstra 2',
    group: 'gelap',
    thumbUrl: '/wallpapers/thumbs/wallpaper-extra-2.webp',
    fullUrl: '/wallpapers/wallpaper-extra-2.webp',
    darkOverlayOpacity: 0.2,
    lightOverlayOpacity: 0.72,
  },
];

export const TERANG_WALLPAPERS = WALLPAPER_PRESETS.filter((w) => w.group === 'terang');
export const GELAP_WALLPAPERS = WALLPAPER_PRESETS.filter((w) => w.group === 'gelap');

export function getWallpaperPreset(presetId?: string | null): WallpaperPreset | null {
  if (!presetId) return null;
  return WALLPAPER_PRESETS.find((w) => w.id === presetId) ?? null;
}

export function getOverlayStyleForWallpaper(
  preset: WallpaperPreset | null,
  theme: 'aurora-dark' | 'pearl-light'
): string {
  if (theme === 'pearl-light') {
    const baseAlpha = preset ? preset.lightOverlayOpacity : 0.56;
    const alpha = Math.min(0.76, Number((baseAlpha + 0.08).toFixed(2)));
    return `rgba(248, 251, 255, ${alpha})`;
  }
  const baseAlpha = preset ? preset.darkOverlayOpacity : 0.5;
  const alpha = Math.min(0.72, Number((baseAlpha + 0.1).toFixed(2)));
  return `rgba(5, 10, 24, ${alpha})`;
}

export function loadWallpaperConfig(): WallpaperConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(WALLPAPER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WallpaperConfig> | null;
    if (!parsed || (parsed.source !== 'preset' && parsed.source !== 'gallery')) {
      return null;
    }
    const scope: WallpaperScope = parsed.scope === 'dashboard' ? 'dashboard' : 'all';
    if (parsed.source === 'preset') {
      if (
        parsed.presetId === 'wallpaper-gelap-18' ||
        parsed.presetId === 'wallpaper-gelap-19'
      ) {
        const fallback: WallpaperConfig = {
          source: 'preset',
          presetId: WALLPAPER_PRESETS[0].id,
          scope,
          updatedAt: Date.now(),
        };
        saveWallpaperConfig(fallback);
        return fallback;
      }
      if (!parsed.presetId || !getWallpaperPreset(parsed.presetId)) return null;
      return {
        source: 'preset',
        presetId: parsed.presetId,
        scope,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    }
    return {
      source: 'gallery',
      scope,
      tone: parsed.tone === 'light' || parsed.tone === 'dark' ? parsed.tone : undefined,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveWallpaperConfig(config: WallpaperConfig | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!config) {
      window.localStorage.removeItem(WALLPAPER_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(WALLPAPER_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

function openWallpaperDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
  });
}

async function saveBlobToIdb(blob: Blob): Promise<void> {
  const db = await openWallpaperDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(blob, IDB_KEY);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('IndexedDB write error'));
    };
  });
}

async function readBlobFromIdb(): Promise<Blob | null> {
  const db = await openWallpaperDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
    req.onsuccess = () => {
      db.close();
      resolve(req.result instanceof Blob ? req.result : null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error || new Error('IndexedDB read error'));
    };
  });
}

async function deleteBlobFromIdb(): Promise<void> {
  try {
    const db = await openWallpaperDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore cleanup errors
  }
}

export async function compressImageFileToWebpDataUrl(file: File): Promise<{
  blob: Blob;
  dataUrl: string;
}> {
  const bitmapOrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca gambar dari galeri.'));
    };
    img.src = objectUrl;
  });

  const maxWidth = 1080;
  const origW = bitmapOrImg.naturalWidth || bitmapOrImg.width || 1080;
  const origH = bitmapOrImg.naturalHeight || bitmapOrImg.height || 1920;
  const scale = origW > maxWidth ? maxWidth / origW : 1;
  const targetW = Math.max(1, Math.round(origW * scale));
  const targetH = Math.max(1, Math.round(origH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Perangkat tidak mendukung pemrosesan gambar.');
  }
  ctx.drawImage(bitmapOrImg, 0, 0, targetW, targetH);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else {
          canvas.toBlob(
            (fb) => (fb ? resolve(fb) : reject(new Error('Gagal mengompres gambar.'))),
            'image/jpeg',
            0.84
          );
        }
      },
      'image/webp',
      0.84
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Gagal memproses gambar.'));
    reader.onerror = () => reject(new Error('Gagal memproses gambar.'));
    reader.readAsDataURL(blob);
  });

  return { blob, dataUrl };
}

export async function saveCustomGalleryWallpaper(file: File): Promise<string> {
  const { blob, dataUrl } = await compressImageFileToWebpDataUrl(file);
  try {
    await saveBlobToIdb(blob);
    try {
      window.localStorage.removeItem(WALLPAPER_FALLBACK_DATA_KEY);
    } catch {
      // Ignore cleanup errors
    }
  } catch {
    // Fallback to localStorage if IndexedDB is blocked
    try {
      window.localStorage.setItem(WALLPAPER_FALLBACK_DATA_KEY, dataUrl);
    } catch {
      throw new Error('Ukuran gambar terlalu besar untuk disimpan di perangkat.');
    }
  }
  return dataUrl;
}

export async function loadCustomGalleryWallpaperUrl(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  try {
    const blob = await readBlobFromIdb();
    if (blob) {
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // Try localStorage fallback
  }
  try {
    const raw = window.localStorage.getItem(WALLPAPER_FALLBACK_DATA_KEY);
    return raw && raw.startsWith('data:image/') ? raw : null;
  } catch {
    return null;
  }
}

export async function clearCustomGalleryWallpaper(): Promise<void> {
  await deleteBlobFromIdb();
  try {
    window.localStorage.removeItem(WALLPAPER_FALLBACK_DATA_KEY);
  } catch {
    // Ignore cleanup errors
  }
}

const VIDEO_PAGES: ReadonlySet<AppPage> = new Set([
  'feed',
  'live',
  'create',
  'editor',
  'merge',
]);

const DASHBOARD_PAGES: ReadonlySet<AppPage> = new Set(['profile']);

export function getWallpaperEffectiveTheme(
  preset: WallpaperPreset | null,
  galleryTone?: 'light' | 'dark' | null
): 'aurora-dark' | 'pearl-light' {
  if (preset) {
    return preset.group === 'terang' ? 'pearl-light' : 'aurora-dark';
  }
  return galleryTone === 'light' ? 'pearl-light' : 'aurora-dark';
}

export async function measureImageTone(imageUrl: string): Promise<'light' | 'dark'> {
  if (typeof window === 'undefined') return 'dark';
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('load failed'));
      el.src = imageUrl;
    });
    const size = 48;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'dark';
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    let sum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 16) continue;
      // Perceived luminance normalized 0..1
      sum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
      count += 1;
    }
    if (count === 0) return 'dark';
    return sum / count >= 0.5 ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function shouldShowWallpaperOnPage(
  config: WallpaperConfig | null,
  page: AppPage,
  isVideoOverlayOpen: boolean
): boolean {
  if (!config) return false;
  if (isVideoOverlayOpen) return false;
  if (VIDEO_PAGES.has(page)) return false;
  if (config.scope === 'dashboard') {
    return DASHBOARD_PAGES.has(page);
  }
  return true;
}

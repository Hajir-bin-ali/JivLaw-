import { supabase } from './supabase';
import type {
  MarketCategory,
  MarketCondition,
  MarketCurrency,
  MarketListing,
  MarketLocationPrivacy,
} from '../types/jivlaw';

export type RadiusFilterValue = 'all' | number;

export interface GeoCoords {
  lat: number;
  lng: number;
}

export const DEFAULT_JAKARTA_COORDS: GeoCoords = {
  lat: -6.225,
  lng: 106.9004,
};

export interface MarketListingWithDistance extends MarketListing {
  latitude: number;
  longitude: number;
  distanceKm: number;
}

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Menghitung jarak antara dua koordinat GPS menggunakan rumus Haversine (kilometer).
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Format jarak ke lokasi user sesuai bahasa aktif (contoh: "2,3 km dari kamu" / "2,3 km").
 */
export function formatDistanceFromUser(
  distanceKm: number,
  locale = 'id-ID',
  template = '{dist} km dari kamu'
): string {
  const safe = Number.isFinite(distanceKm) && distanceKm >= 0 ? distanceKm : 0;
  const formatted = safe.toLocaleString(locale, {
    minimumFractionDigits: safe < 10 ? 1 : 0,
    maximumFractionDigits: safe < 10 ? 1 : 0,
  });
  return template.replace('{dist}', formatted);
}

export function hasValidCoordinates(item: {
  latitude?: number | null;
  longitude?: number | null;
}): item is { latitude: number; longitude: number } {
  return (
    typeof item.latitude === 'number' &&
    typeof item.longitude === 'number' &&
    Number.isFinite(item.latitude) &&
    Number.isFinite(item.longitude) &&
    item.latitude >= -90 &&
    item.latitude <= 90 &&
    item.longitude >= -180 &&
    item.longitude <= 180
  );
}

export function filterAndSortListingsByDistance(
  listings: MarketListing[],
  userLat: number,
  userLng: number,
  radiusFilter: RadiusFilterValue
): MarketListingWithDistance[] {
  const withDistance: MarketListingWithDistance[] = [];
  for (const item of listings) {
    if (!hasValidCoordinates(item)) continue;
    const distanceKm = haversineDistanceKm(
      userLat,
      userLng,
      item.latitude,
      item.longitude
    );
    if (radiusFilter !== 'all' && distanceKm > radiusFilter) {
      continue;
    }
    withDistance.push({
      ...item,
      latitude: item.latitude,
      longitude: item.longitude,
      distanceKm,
    });
  }
  withDistance.sort((a, b) => a.distanceKm - b.distanceKm);
  return withDistance;
}

const COUNTRY_TO_CURRENCY: Record<string, MarketCurrency> = {
  ID: 'IDR',
  SA: 'SAR',
  AE: 'AED',
  MY: 'MYR',
  SG: 'SGD',
  TH: 'THB',
  JP: 'JPY',
  KR: 'KRW',
  CN: 'CNY',
  GB: 'GBP',
  AU: 'AUD',
  PH: 'PHP',
  VN: 'VND',
  IN: 'INR',
  LA: 'LAK',
  KH: 'KHR',
  MM: 'MMK',
  NP: 'NPR',
  PL: 'PLN',
  CH: 'CHF',
  CA: 'CAD',
  HK: 'HKD',
  TW: 'TWD',
  TR: 'TRY',
  RU: 'RUB',
  BR: 'BRL',
  US: 'USD',
  DE: 'EUR',
  FR: 'EUR',
  NL: 'EUR',
  IT: 'EUR',
  ES: 'EUR',
  PT: 'EUR',
  BE: 'EUR',
  AT: 'EUR',
  IE: 'EUR',
  FI: 'EUR',
  GR: 'EUR',
};

export function inferCurrencyFromCountryCode(countryCode?: string | null): MarketCurrency {
  const cc = String(countryCode || '').trim().toUpperCase();
  if (cc && COUNTRY_TO_CURRENCY[cc]) {
    return COUNTRY_TO_CURRENCY[cc];
  }
  return 'IDR';
}

export function getCurrencySymbol(currency: MarketCurrency): string {
  switch (currency) {
    case 'IDR':
      return 'Rp';
    case 'MYR':
      return 'RM';
    case 'SGD':
      return 'S$';
    case 'AUD':
      return 'A$';
    case 'CAD':
      return 'C$';
    case 'HKD':
      return 'HK$';
    case 'TWD':
      return 'NT$';
    case 'JPY':
    case 'CNY':
      return '¥';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    case 'SAR':
      return 'SAR';
    case 'AED':
      return 'AED';
    case 'THB':
      return '฿';
    case 'KRW':
      return '₩';
    case 'PHP':
      return '₱';
    case 'VND':
      return '₫';
    case 'INR':
      return '₹';
    case 'LAK':
      return '₭';
    case 'KHR':
      return '៛';
    case 'MMK':
      return 'Ks';
    case 'NPR':
      return 'Rs';
    case 'PLN':
      return 'zł';
    case 'CHF':
      return 'CHF';
    case 'TRY':
      return '₺';
    case 'RUB':
      return '₽';
    case 'BRL':
      return 'R$';
    default:
      return '$';
  }
}

/**
 * Menebak kondisi barang secara otomatis dari teks deskripsi penjual (hanya untuk tampilan Detail 1 baris).
 * Jika penjual tidak menyebut kondisi sama sekali, kembalikan "-".
 */
export function inferDetailedConditionFromDescription(description?: string | null): string {
  const text = String(description || '').toLowerCase();
  if (!text.trim()) return '-';

  if (/(seperti baru|like new|mint condition|99%|mulus banget|kondisi 9[5-9]%|kayak baru)/i.test(text)) {
    return 'Bekas - Seperti Baru';
  }
  if (/(brand new|bnib|bnob|masih segel|segel pabrik|\bbaru\b|\bnew\b|gress|unused)/i.test(text)) {
    return 'Baru';
  }
  if (/(bekas baik|kondisi baik|kondisi bagus|masih bagus|mulus|good condition|normal jaya|lancar jaya|terawat)/i.test(text)) {
    return 'Bekas - Baik';
  }
  if (/(bekas cukup|lumayan|minus|lecet|retak|dent|apa adanya|fair condition)/i.test(text)) {
    return 'Bekas - Cukup';
  }
  if (/(\bbekas\b|\bsecond\b|\bseken\b|preloved|\bused\b|pemakaian)/i.test(text)) {
    return 'Bekas';
  }
  return '-';
}

export function inferBinaryConditionFromDescription(
  description?: string | null
): MarketCondition {
  const detailed = inferDetailedConditionFromDescription(description);
  if (detailed === 'Baru') return 'Baru';
  return 'Bekas';
}

/**
 * Menggeser titik tengah lingkaran peta perkiraan ~450-850m secara deterministik per iklan
 * agar alamat/posisi rumah penjual tidak pernah terlihat akurat di pusat lingkaran.
 */
export function getApproximateCircleCenter(
  lat: number,
  lng: number,
  listingId: string
): GeoCoords {
  let hash = 0;
  for (let i = 0; i < listingId.length; i++) {
    hash = (hash * 31 + listingId.charCodeAt(i)) | 0;
  }
  const angle = ((Math.abs(hash) % 360) * Math.PI) / 180;
  const distDeg = 0.0042 + ((Math.abs(hash >> 4) % 35) / 10000);
  const coarseLat = Math.round((lat + Math.sin(angle) * distDeg) * 1000) / 1000;
  const coarseLng = Math.round((lng + Math.cos(angle) * distDeg) * 1000) / 1000;
  return {
    lat: Math.max(-85, Math.min(85, coarseLat)),
    lng: Math.max(-180, Math.min(180, coarseLng)),
  };
}

const KNOWN_CITY_COORDS: Record<string, GeoCoords> = {
  'jakarta timur': { lat: -6.225, lng: 106.9004 },
  'jakarta selatan': { lat: -6.2615, lng: 106.8106 },
  'jakarta barat': { lat: -6.1674, lng: 106.7637 },
  'jakarta pusat': { lat: -6.1865, lng: 106.8341 },
  'jakarta utara': { lat: -6.1384, lng: 106.8639 },
  jakarta: { lat: -6.2088, lng: 106.8456 },
  bekasi: { lat: -6.2383, lng: 106.9756 },
  'bekasi kota': { lat: -6.2383, lng: 106.9756 },
  depok: { lat: -6.4025, lng: 106.7942 },
  tangerang: { lat: -6.1702, lng: 106.6403 },
  bogor: { lat: -6.5971, lng: 106.806 },
  bandung: { lat: -6.9175, lng: 107.6191 },
  surabaya: { lat: -7.2575, lng: 112.7521 },
  medan: { lat: 3.5952, lng: 98.6722 },
  semarang: { lat: -6.9667, lng: 110.4167 },
  yogyakarta: { lat: -7.7956, lng: 110.3695 },
  makassar: { lat: -5.1477, lng: 119.4327 },
  bali: { lat: -8.4095, lng: 115.1889 },
  denpasar: { lat: -8.6705, lng: 115.2126 },
  indonesia: { lat: -6.2088, lng: 106.8456 },
  riyadh: { lat: 24.7136, lng: 46.6753 },
  jeddah: { lat: 21.4858, lng: 39.1925 },
  mecca: { lat: 21.3891, lng: 39.8579 },
  mekkah: { lat: 21.3891, lng: 39.8579 },
  makkah: { lat: 21.3891, lng: 39.8579 },
  medina: { lat: 24.5247, lng: 39.5692 },
  madinah: { lat: 24.5247, lng: 39.5692 },
  'saudi arabia': { lat: 24.7136, lng: 46.6753 },
  'arab saudi': { lat: 24.7136, lng: 46.6753 },
  dubai: { lat: 25.2048, lng: 55.2708 },
  'abu dhabi': { lat: 24.4539, lng: 54.3773 },
  'kuala lumpur': { lat: 3.139, lng: 101.6869 },
  malaysia: { lat: 3.139, lng: 101.6869 },
  singapore: { lat: 1.3521, lng: 103.8198 },
  singapura: { lat: 1.3521, lng: 103.8198 },
  tokyo: { lat: 35.6762, lng: 139.6503 },
  london: { lat: 51.5072, lng: -0.1276 },
  berlin: { lat: 52.52, lng: 13.405 },
  amsterdam: { lat: 52.3676, lng: 4.9041 },
  warsaw: { lat: 52.2297, lng: 21.0122 },
  manila: { lat: 14.5995, lng: 120.9842 },
  bangkok: { lat: 13.7563, lng: 100.5018 },
};

export function lookupFallbackCoordsByText(text?: string | null): GeoCoords | null {
  const clean = String(text || '').toLowerCase().trim();
  if (!clean) return null;
  if (KNOWN_CITY_COORDS[clean]) return KNOWN_CITY_COORDS[clean];
  const segments = clean.split(',').map((s) => s.trim()).filter(Boolean);
  for (const seg of segments) {
    if (KNOWN_CITY_COORDS[seg]) return KNOWN_CITY_COORDS[seg];
    for (const [k, coords] of Object.entries(KNOWN_CITY_COORDS)) {
      if (seg.includes(k) || k.includes(seg)) {
        return coords;
      }
    }
  }
  return null;
}

export async function reverseGeocodeMarketCoords(
  lat: number,
  lng: number
): Promise<{
  city: string;
  region: string;
  countryName: string;
  countryCode: string;
} | null> {
  try {
    const res = await fetch(
      `/api/market/reverse-geocode?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(
        String(lng)
      )}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      city?: string;
      region?: string;
      countryName?: string;
      countryCode?: string;
    };
    if (!data?.ok) return null;
    return {
      city: data.city || '',
      region: data.region || '',
      countryName: data.countryName || '',
      countryCode: data.countryCode || '',
    };
  } catch {
    return null;
  }
}

export async function geocodeMarketLocationText(query: string): Promise<GeoCoords | null> {
  const clean = query.trim();
  if (clean.length < 2) return null;
  try {
    const res = await fetch(`/api/market/geocode?q=${encodeURIComponent(clean)}`);
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean; lat?: number; lng?: number };
      if (data?.ok && typeof data.lat === 'number' && typeof data.lng === 'number') {
        return { lat: data.lat, lng: data.lng };
      }
    }
  } catch {
    // Fallback below
  }
  return lookupFallbackCoordsByText(clean);
}

interface SupabaseMarketRow {
  id: string;
  seller_id: string;
  title: string;
  category: string;
  price: number | string;
  currency: string;
  condition: string;
  description?: string | null;
  specifications?: string | null;
  location_text: string;
  location_privacy?: string | null;
  location_display?: string | null;
  country_id?: number | string | null;
  admin1_id?: number | string | null;
  admin2_id?: number | string | null;
  country_code?: string | null;
  country_name?: string | null;
  admin1_name?: string | null;
  admin2_name?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  image_url?: string | null;
  photos?: string[] | null;
  video_url?: string | null;
  video_cover_url?: string | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface SupabaseProfileLite {
  id: string;
  username?: string | null;
  display_name?: string | null;
  avatar_url?: string | null;
}

function formatGeneralLocationText(raw: string): string {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const segments = clean
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return segments.length > 3 ? segments.slice(-3).join(', ') : segments.join(', ');
}

/**
 * Mengambil seluruh data barang jualan aktif dari Supabase yang memiliki latitude & longitude,
 * lalu menggabungkannya dengan data API lokal (dedup berdasarkan ID).
 */
export async function fetchSupabaseMarketListingsWithCoords(
  fallbackListings: MarketListing[] = []
): Promise<{ listings: MarketListing[]; source: 'supabase' | 'local'; warning?: string }> {
  const merged = new Map<string, MarketListing>();

  for (const item of fallbackListings) {
    if (item.status !== 'sold' && item.status !== 'archived' && hasValidCoordinates(item)) {
      merged.set(item.id, item);
    }
  }

  if (!supabase) {
    return { listings: Array.from(merged.values()), source: 'local' };
  }

  try {
    const { data, error } = await supabase
      .from('market_listings')
      .select('*')
      .not('latitude', 'is', null)
      .not('longitude', 'is', null)
      .order('created_at', { ascending: false })
      .limit(300);

    if (error) {
      return {
        listings: Array.from(merged.values()),
        source: 'local',
        warning: error.message,
      };
    }

    const rows = (Array.isArray(data) ? data : []) as SupabaseMarketRow[];
    const sellerIds = Array.from(
      new Set(rows.map((r) => r.seller_id).filter(Boolean))
    );

    const profileMap = new Map<string, SupabaseProfileLite>();
    if (sellerIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id,username,display_name,avatar_url')
        .in('id', sellerIds);
      if (Array.isArray(profilesData)) {
        for (const prof of profilesData as SupabaseProfileLite[]) {
          profileMap.set(prof.id, prof);
        }
      }
    }

    for (const row of rows) {
      const lat = row.latitude === null || row.latitude === undefined ? NaN : Number(row.latitude);
      const lng = row.longitude === null || row.longitude === undefined ? NaN : Number(row.longitude);
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        continue;
      }

      const sellerProf = profileMap.get(row.seller_id);
      const existingFallback = merged.get(row.id);
      const privacy: MarketLocationPrivacy = 'general';
      const structuredLoc = [row.admin2_name, row.admin1_name, row.country_name]
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .join(', ');
      const generalArea =
        structuredLoc ||
        (typeof row.location_display === 'string' && row.location_display.trim()) ||
        formatGeneralLocationText(row.location_text || '');

      const rowPhotos = Array.isArray(row.photos)
        ? row.photos.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
        : [];
      const rowImageUrl =
        typeof row.image_url === 'string' && row.image_url.trim()
          ? row.image_url.trim()
          : rowPhotos[0] || '';
      const finalPhotos =
        rowImageUrl && !rowPhotos.includes(rowImageUrl) ? [rowImageUrl, ...rowPhotos] : rowPhotos;

      const parsedCountryId =
        row.country_id !== null && row.country_id !== undefined ? Number(row.country_id) : null;
      const parsedAdmin1Id =
        row.admin1_id !== null && row.admin1_id !== undefined ? Number(row.admin1_id) : null;
      const parsedAdmin2Id =
        row.admin2_id !== null && row.admin2_id !== undefined ? Number(row.admin2_id) : null;

      const mapped: MarketListing = {
        id: row.id,
        sellerId: row.seller_id,
        seller: sellerProf
          ? {
              id: sellerProf.id,
              username: sellerProf.username || 'penjual',
              displayName: sellerProf.display_name || sellerProf.username || 'Penjual JivLaw',
              avatarUrl: sellerProf.avatar_url || '/icon.svg',
            }
          : existingFallback?.seller || {
              id: row.seller_id,
              username: 'penjual',
              displayName: 'Penjual JivLaw',
              avatarUrl: '/icon.svg',
            },
        title: row.title,
        category: (row.category || 'Kategori lainnya') as MarketCategory,
        price: Number(row.price) || 0,
        currency: (row.currency || 'IDR') as MarketCurrency,
        condition: (row.condition === 'Bekas' ? 'Bekas' : 'Baru') as MarketCondition,
        description: row.description || '',
        specifications: row.specifications || '',
        locationText: generalArea || existingFallback?.locationText || '',
        locationDisplay: generalArea || existingFallback?.locationDisplay || '',
        locationPrivacy: privacy,
        countryId: Number.isFinite(parsedCountryId as number)
          ? parsedCountryId
          : existingFallback?.countryId ?? null,
        admin1Id: Number.isFinite(parsedAdmin1Id as number)
          ? parsedAdmin1Id
          : existingFallback?.admin1Id ?? null,
        admin2Id: Number.isFinite(parsedAdmin2Id as number)
          ? parsedAdmin2Id
          : existingFallback?.admin2Id ?? null,
        countryCode: row.country_code || existingFallback?.countryCode || null,
        countryName: row.country_name || existingFallback?.countryName || null,
        admin1Name: row.admin1_name || existingFallback?.admin1Name || null,
        admin2Name: row.admin2_name || existingFallback?.admin2Name || null,
        latitude: lat,
        longitude: lng,
        imageUrl: rowImageUrl || undefined,
        image_url: rowImageUrl || undefined,
        photos: finalPhotos,
        videoUrl: row.video_url || undefined,
        videoCoverUrl: row.video_cover_url || undefined,
        status: (row.status === 'sold' || row.status === 'archived' ? row.status : 'active'),
        createdAt: row.created_at || new Date().toISOString(),
        updatedAt: row.updated_at || row.created_at || new Date().toISOString(),
      };

      merged.set(row.id, mapped);
    }

    return {
      listings: Array.from(merged.values()),
      source: 'supabase',
    };
  } catch (err) {
    return {
      listings: Array.from(merged.values()),
      source: 'local',
      warning: err instanceof Error ? err.message : undefined,
    };
  }
}

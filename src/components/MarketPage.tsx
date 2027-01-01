import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Film,
  Loader2,
  MapPin,
  MessageCircle,
  Play,
  Search,
  Send,
  Share2,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { en } from '../i18n/locales/en';
import { apiFetch, authFetch } from '../lib/api';
import { supabase } from '../lib/supabase';
import type {
  MarketCategory,
  MarketCondition,
  MarketCurrency,
  MarketListing,
  UserProfile,
} from '../types/jivlaw';
import { JivloMarketIcon } from './JivloMarketIcon';
import {
  enrichMarketListingsLocations,
  formatMarketListingLocation,
  getLiveMarketListingsColumns,
  resolveListingLocationSelection,
  type MarketLocationSelection,
} from '../lib/marketLocations';
import {
  DEFAULT_JAKARTA_COORDS,
  formatDistanceFromUser,
  getCurrencySymbol,
  hasValidCoordinates,
  haversineDistanceKm,
  inferBinaryConditionFromDescription,
  inferCurrencyFromCountryCode,
  inferDetailedConditionFromDescription,
  lookupFallbackCoordsByText,
  reverseGeocodeMarketCoords,
  type GeoCoords,
} from '../lib/marketMap';
import {
  ApproximateAreaMap,
  MarketLocationModal,
  type MarketChosenLocation,
} from './MarketLocationModal';
import { MarketLightbox } from './MarketLightbox';

const DEFAULT_RADIUS_KM = 72;
const SAVED_MARKET_STORAGE_KEY = 'jivlaw_market_saved_ids_v1';

export function formatMarketPrice(amount: number, currency: MarketCurrency): string {
  const value = Number.isFinite(amount) ? amount : 0;
  try {
    const locale =
      currency === 'IDR'
        ? 'id-ID'
        : currency === 'MYR'
          ? 'ms-MY'
          : currency === 'JPY'
            ? 'ja-JP'
            : currency === 'SGD'
              ? 'en-SG'
              : currency === 'GBP'
                ? 'en-GB'
                : currency === 'EUR'
                  ? 'de-DE'
                  : 'en-US';
    const hasFraction = Math.abs(value - Math.round(value)) > 0.001;
    const zeroFraction = new Set(['IDR', 'JPY', 'KRW', 'VND', 'LAK', 'KHR', 'MMK']);
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: zeroFraction.has(currency) ? 0 : 2,
    }).format(value);
  } catch {
    return `${getCurrencySymbol(currency)} ${value}`;
  }
}

function formatGeneralArea(raw: string): string {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const parts = clean
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 3 ? parts.slice(-3).join(', ') : parts.join(', ');
}

function formatShortAreaLabel(listing: MarketListing): string {
  const parts = [listing.admin2Name, listing.admin1Name]
    .filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
  if (parts.length > 0) return parts.join(', ');
  const full = formatMarketListingLocation(listing);
  const segs = full
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (segs.length >= 2) return `${segs[0]}, ${segs[1]}`;
  return full;
}

const MarketPhotoPreview: React.FC<{
  src?: string | null;
  alt: string;
  className?: string;
  placeholderSize?: string;
  loading?: 'lazy' | 'eager';
}> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  placeholderSize = 'w-16 h-16',
  loading,
}) => {
  const [errored, setErrored] = useState(false);
  useEffect(() => {
    setErrored(false);
  }, [src]);

  if (!src || !src.trim() || errored) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900/90">
        <JivloMarketIcon className={placeholderSize} active />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setErrored(true)}
      className={className}
    />
  );
};

function mapSupabaseMarketRow(row: Record<string, unknown>): MarketListing {
  const photosRaw = row.photos;
  let photos: string[] = [];
  if (Array.isArray(photosRaw)) {
    photos = photosRaw.filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
  } else if (typeof photosRaw === 'string' && photosRaw.trim()) {
    const trimmed = photosRaw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          photos = parsed.filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
        }
      } catch {
        photos = [];
      }
    } else {
      photos = [trimmed];
    }
  }
  const rawImageUrl = row.image_url ?? row.imageUrl ?? row.photo_url ?? row.foto;
  const resolvedImageUrl =
    typeof rawImageUrl === 'string' && rawImageUrl.trim() ? rawImageUrl.trim() : '';
  if (resolvedImageUrl && !photos.includes(resolvedImageUrl)) {
    photos = [resolvedImageUrl, ...photos];
  }

  const parsedCountryId =
    row.country_id !== null && row.country_id !== undefined ? Number(row.country_id) : null;
  const parsedAdmin1Id =
    row.admin1_id !== null && row.admin1_id !== undefined ? Number(row.admin1_id) : null;
  const parsedAdmin2Id =
    row.admin2_id !== null && row.admin2_id !== undefined ? Number(row.admin2_id) : null;
  const countryCode =
    typeof row.country_code === 'string' && row.country_code.trim()
      ? row.country_code.trim().toUpperCase()
      : null;
  const countryName =
    typeof row.country_name === 'string' && row.country_name.trim()
      ? row.country_name.trim()
      : null;
  const admin1Name =
    typeof row.admin1_name === 'string' && row.admin1_name.trim()
      ? row.admin1_name.trim()
      : null;
  const admin2Name =
    typeof row.admin2_name === 'string' && row.admin2_name.trim()
      ? row.admin2_name.trim()
      : null;
  const structuredLoc = [admin2Name, admin1Name, countryName].filter(Boolean).join(', ');

  const locationText =
    structuredLoc || String(row.location_text ?? row.location ?? row.lokasi ?? '').trim();
  const locationDisplay =
    structuredLoc ||
    (typeof row.location_display === 'string' && row.location_display.trim()
      ? row.location_display.trim()
      : formatGeneralArea(locationText) || locationText);

  const sellerId = String(row.seller_id ?? row.user_id ?? '');
  const latVal =
    row.latitude !== null && row.latitude !== undefined ? Number(row.latitude) : null;
  const lngVal =
    row.longitude !== null && row.longitude !== undefined ? Number(row.longitude) : null;
  const rawCondition = String(row.condition ?? row.kondisi ?? 'Bekas');
  const condition: MarketCondition = rawCondition === 'Baru' ? 'Baru' : 'Bekas';
  const finalImageUrl = resolvedImageUrl || photos[0] || undefined;

  return {
    id: String(row.id ?? ''),
    sellerId,
    seller: {
      id: sellerId,
      username: String(row.seller_username ?? 'penjual'),
      displayName: String(row.seller_name ?? row.seller_display_name ?? 'Penjual JivLaw'),
      avatarUrl: String(row.seller_avatar ?? '/icon.svg'),
    },
    title: String(row.title ?? row.name ?? row.nama_barang ?? 'Barang Market'),
    category: (String(row.category ?? row.kategori ?? 'Kategori lainnya').trim() ||
      'Kategori lainnya') as MarketCategory,
    price: Number(row.price ?? row.harga ?? 0) || 0,
    currency: String(row.currency ?? 'IDR').toUpperCase() as MarketCurrency,
    condition,
    description: String(row.description ?? row.deskripsi ?? ''),
    specifications: String(row.specifications ?? row.spesifikasi ?? ''),
    locationText,
    locationDisplay,
    locationPrivacy: 'general',
    countryId: Number.isFinite(parsedCountryId as number) ? parsedCountryId : null,
    admin1Id: Number.isFinite(parsedAdmin1Id as number) ? parsedAdmin1Id : null,
    admin2Id: Number.isFinite(parsedAdmin2Id as number) ? parsedAdmin2Id : null,
    countryCode,
    countryName,
    admin1Name,
    admin2Name,
    latitude: latVal !== null && Number.isFinite(latVal) ? latVal : null,
    longitude: lngVal !== null && Number.isFinite(lngVal) ? lngVal : null,
    imageUrl: finalImageUrl,
    image_url: finalImageUrl,
    photos,
    videoUrl: typeof row.video_url === 'string' && row.video_url ? row.video_url : undefined,
    videoCoverUrl:
      typeof row.video_cover_url === 'string' && row.video_cover_url
        ? row.video_cover_url
        : undefined,
    isSponsored: Boolean(row.is_sponsored),
    status:
      row.status === 'sold' || row.status === 'archived'
        ? (row.status as 'sold' | 'archived')
        : 'active',
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? row.created_at ?? new Date().toISOString()),
  };
}

function getPhotosForListing(item: MarketListing): string[] {
  const base = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
  const primary = item.image_url || item.imageUrl;
  if (primary && !base.includes(primary)) {
    return [primary, ...base];
  }
  return base;
}

interface MarketPageProps {
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onOpenProfile: (username: string) => void;
  onChatSeller: (listing: MarketListing) => Promise<void> | void;
  onBack?: () => void;
}

interface SimpleListingFormState {
  title: string;
  priceInput: string;
  currency: MarketCurrency;
  description: string;
  locationLabel: string;
  locationSelection: MarketLocationSelection | null;
  latitude: number | null;
  longitude: number | null;
  photos: string[];
  videoUrl: string;
  videoCoverUrl: string;
  internalCategory: MarketCategory;
}

export const MarketPage: React.FC<MarketPageProps> = ({
  currentUser,
  onRequireAuth,
  onOpenProfile,
  onChatSeller,
  onBack,
}) => {
  const { t, fmt, locale, translateError } = useI18n();
  const mk = useMemo(
    () => ({ ...en.market!, ...(t.market || {}) }) as Required<NonNullable<typeof t.market>>,
    [t.market]
  );

  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // GPS & active feed location (Facebook-style)
  const [feedLocation, setFeedLocation] = useState<MarketChosenLocation>({
    label: 'Jakarta Timur',
    selection: {
      countryId: null,
      admin1Id: null,
      admin2Id: null,
      countryCode: 'ID',
      countryName: 'Indonesia',
      admin1Name: 'DKI Jakarta',
      admin2Name: 'Jakarta Timur',
      formattedAddress: 'Jakarta Timur, DKI Jakarta, Indonesia',
    },
    coords: DEFAULT_JAKARTA_COORDS,
    radiusKm: DEFAULT_RADIUS_KM,
    currency: 'IDR',
  });
  const [customLocationApplied, setCustomLocationApplied] = useState(false);
  const [gpsSpinning, setGpsSpinning] = useState(false);

  // Location Picker Modal ('feed' or 'form')
  const [locationModalMode, setLocationModalMode] = useState<'feed' | 'form' | null>(null);

  // Detail & Lightbox states
  const [detailListing, setDetailListing] = useState<MarketListing | null>(null);
  const [detailPhotoIdx, setDetailPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quickChatText, setQuickChatText] = useState(mk.detailQuickChatDefault);
  const [sendingQuickChat, setSendingQuickChat] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [similarExpanded, setSimilarExpanded] = useState(false);

  // Seller profile state inside Detail page (join year + follow toggle)
  const [sellerMeta, setSellerMeta] = useState<{
    id: string;
    joinYear: number;
    isFollowing: boolean;
  } | null>(null);
  const [togglingFollow, setTogglingFollow] = useState(false);

  // Saved / Bookmark persistence
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_MARKET_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  // Action sheets: Offer & Report
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [offerAmountInput, setOfferAmountInput] = useState('');
  const [sendingOffer, setSendingOffer] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReasonKey, setReportReasonKey] = useState<
    'suspicious' | 'spam' | 'prohibited' | 'mismatch'
  >('suspicious');
  const [sendingReport, setSendingReport] = useState(false);

  // Delete / Video / Chat / Toast
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [chatStartingId, setChatStartingId] = useState<string | null>(null);
  const [videoModalListing, setVideoModalListing] = useState<MarketListing | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Create / Edit Form (EXACTLY 5 fields)
  const [formOpen, setFormOpen] = useState(false);
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<SimpleListingFormState>({
    title: '',
    priceInput: '',
    currency: 'IDR',
    description: '',
    locationLabel: 'Jakarta Timur, DKI Jakarta, Indonesia',
    locationSelection: null,
    latitude: DEFAULT_JAKARTA_COORDS.lat,
    longitude: DEFAULT_JAKARTA_COORDS.lng,
    photos: [],
    videoUrl: '',
    videoCoverUrl: '',
    internalCategory: 'Kategori lainnya',
  });
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const pendingPhotoFilesRef = useRef<Map<string, File>>(new Map());
  const detailTouchStartXRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const tmr = window.setTimeout(() => setToastMsg(null), 2800);
    return () => window.clearTimeout(tmr);
  }, [toastMsg]);

  const clearPendingPhotoFiles = useCallback(() => {
    for (const previewUrl of pendingPhotoFilesRef.current.keys()) {
      if (previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    }
    pendingPhotoFilesRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      clearPendingPhotoFiles();
    };
  }, [clearPendingPhotoFiles]);

  // Auto-detect GPS on mount (silent fallback to Jakarta Timur)
  const detectUserGps = useCallback(
    async (userTriggered = false) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        if (userTriggered) {
          showToast(mk.gpsUnsupportedFallbackToast);
        }
        return;
      }
      setGpsSpinning(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords: GeoCoords = {
            lat: Math.round(pos.coords.latitude * 1000) / 1000,
            lng: Math.round(pos.coords.longitude * 1000) / 1000,
          };
          const rev = await reverseGeocodeMarketCoords(coords.lat, coords.lng);
          const countryCode = rev?.countryCode || 'ID';
          const currency = inferCurrencyFromCountryCode(countryCode);
          const cityLabel =
            rev?.city || rev?.region || rev?.countryName || 'Jakarta Timur';
          const fullFormatted = [rev?.city, rev?.region, rev?.countryName]
            .filter(Boolean)
            .join(', ') || cityLabel;

          setFeedLocation((prev) => ({
            ...prev,
            label: cityLabel,
            coords,
            currency,
            selection: {
              countryId: null,
              admin1Id: null,
              admin2Id: null,
              countryCode,
              countryName: rev?.countryName || 'Indonesia',
              admin1Name: rev?.region || null,
              admin2Name: rev?.city || cityLabel,
              formattedAddress: fullFormatted,
            },
          }));
          setCustomLocationApplied(false);
          setGpsSpinning(false);
          if (userTriggered) {
            showToast(fmt(mk.gpsUpdatedToast, { city: cityLabel }));
          }
        },
        () => {
          setGpsSpinning(false);
          if (userTriggered) {
            showToast(mk.gpsPermissionHintToast);
          }
        },
        { enableHighAccuracy: true, timeout: 6500, maximumAge: 60000 }
      );
    },
    [fmt, mk.gpsPermissionHintToast, mk.gpsUnsupportedFallbackToast, mk.gpsUpdatedToast, showToast]
  );

  useEffect(() => {
    void detectUserGps(false);
    void loadMarket();
  }, []);

  async function loadMarket() {
    setLoading(true);
    setErrorMsg(null);
    if (!supabase) {
      setListings([]);
      setLoading(false);
      return;
    }

    const [{ data, error }, serverRes] = await Promise.all([
      supabase
        .from('market_listings')
        .select('*')
        .order('created_at', { ascending: false }),
      apiFetch<{ listings?: MarketListing[] }>('/api/market/listings').catch(() => ({
        listings: [] as MarketListing[],
      })),
    ]);

    if (!error && data) {
      const mapped = (data as Record<string, unknown>[]).map(mapSupabaseMarketRow);
      const serverListings = Array.isArray(serverRes?.listings) ? serverRes.listings : [];
      const enriched = await enrichMarketListingsLocations(mapped, serverListings);
      setListings(enriched);

      const sellerIds = Array.from(new Set(enriched.map((m) => m.sellerId).filter(Boolean)));
      if (sellerIds.length > 0) {
        void supabase
          .from('profiles')
          .select('id,username,display_name,avatar_url,created_at')
          .in('id', sellerIds)
          .then(({ data: profilesData }) => {
            if (!Array.isArray(profilesData) || profilesData.length === 0) return;
            const profileMap = new Map<
              string,
              {
                id: string;
                username?: string | null;
                display_name?: string | null;
                avatar_url?: string | null;
                created_at?: string | null;
              }
            >();
            for (const prof of profilesData as {
              id: string;
              username?: string | null;
              display_name?: string | null;
              avatar_url?: string | null;
              created_at?: string | null;
            }[]) {
              profileMap.set(prof.id, prof);
            }
            setListings((prev) =>
              prev.map((item) => {
                const prof = profileMap.get(item.sellerId);
                if (!prof) return item;
                return {
                  ...item,
                  seller: {
                    ...item.seller,
                    id: prof.id,
                    username: prof.username || item.seller.username,
                    displayName: prof.display_name || prof.username || item.seller.displayName,
                    avatarUrl: prof.avatar_url || item.seller.avatarUrl,
                    createdAt: prof.created_at || item.seller.createdAt,
                  },
                };
              })
            );
          });
      }
    } else if (error) {
      setErrorMsg(
        translateError(error.message || mk?.loadFailedFallback || 'Gagal memuat Jivlo Market.')
      );
    }
    setLoading(false);
  }

  // Hydrate seller join year & follow state when detail opens
  useEffect(() => {
    if (!detailListing) {
      setSellerMeta(null);
      return;
    }
    setQuickChatText(mk.detailQuickChatDefault);
    setDescExpanded(false);
    setSimilarExpanded(false);
    setConfirmDeleteId(null);

    const fallbackYear = (() => {
      const d = detailListing.seller.createdAt ? new Date(detailListing.seller.createdAt) : null;
      return d && Number.isFinite(d.getFullYear()) ? d.getFullYear() : 2026;
    })();
    setSellerMeta({
      id: detailListing.seller.id,
      joinYear: fallbackYear,
      isFollowing: Boolean(detailListing.seller.isFollowing),
    });

    const targetHandle = detailListing.seller.username || detailListing.sellerId;
    if (!targetHandle) return;
    let cancelled = false;
    void apiFetch<{
      profile?: { id: string; createdAt?: string; isFollowing?: boolean };
    }>(`/api/profiles/${encodeURIComponent(targetHandle)}`)
      .then((res) => {
        if (cancelled || !res?.profile) return;
        const parsed = res.profile.createdAt ? new Date(res.profile.createdAt) : null;
        const yr = parsed && Number.isFinite(parsed.getFullYear()) ? parsed.getFullYear() : fallbackYear;
        setSellerMeta({
          id: res.profile.id || detailListing.seller.id,
          joinYear: yr,
          isFollowing: Boolean(res.profile.isFollowing),
        });
      })
      .catch(() => {
        // Keep fallback metadata
      });

    return () => {
      cancelled = true;
    };
  }, [detailListing?.id]);

  // Compute distance & apply search + custom location filter
  const feedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const mapped = listings
      .filter((item) => {
        if (q) {
          const hay =
            `${item.title} ${item.description} ${item.locationText} ${item.locationDisplay} ${item.countryName || ''} ${item.admin1Name || ''} ${item.admin2Name || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((item) => {
        const coords = hasValidCoordinates(item)
          ? { lat: item.latitude, lng: item.longitude }
          : lookupFallbackCoordsByText(formatMarketListingLocation(item));
        const distanceKm = coords
          ? haversineDistanceKm(feedLocation.coords.lat, feedLocation.coords.lng, coords.lat, coords.lng)
          : null;
        return { item, distanceKm };
      });

    const filteredByLocation = customLocationApplied
      ? mapped.filter(({ item, distanceKm }) => {
          if (distanceKm !== null) {
            return distanceKm <= feedLocation.radiusKm;
          }
          const sel = feedLocation.selection;
          if (!sel) return true;
          const hay = `${item.countryCode || ''} ${item.countryName || ''} ${item.admin1Name || ''} ${item.admin2Name || ''} ${item.locationDisplay} ${item.locationText}`.toLowerCase();
          if (sel.admin2Name && hay.includes(sel.admin2Name.toLowerCase())) return true;
          if (sel.admin1Name && hay.includes(sel.admin1Name.toLowerCase())) return true;
          if (sel.countryCode && (item.countryCode || '').toUpperCase() === sel.countryCode.toUpperCase()) return true;
          return false;
        })
      : mapped;

    return filteredByLocation.sort((a, b) => {
      if (a.distanceKm !== null && b.distanceKm !== null) {
        return a.distanceKm - b.distanceKm;
      }
      if (a.distanceKm !== null) return -1;
      if (b.distanceKm !== null) return 1;
      return new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime();
    });
  }, [listings, searchQuery, feedLocation, customLocationApplied]);

  const similarListings = useMemo(() => {
    if (!detailListing) return [];
    const others = listings.filter((it) => it.id !== detailListing.id);
    const limit = similarExpanded ? 12 : 4;
    return others.slice(0, limit);
  }, [listings, detailListing, similarExpanded]);

  const openCreateForm = () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    clearPendingPhotoFiles();
    setEditingListingId(null);
    setFormError(null);
    setFormState({
      title: '',
      priceInput: '',
      currency: feedLocation.currency || 'IDR',
      description: '',
      locationLabel:
        feedLocation.selection?.formattedAddress ||
        feedLocation.label ||
        'Jakarta Timur, DKI Jakarta, Indonesia',
      locationSelection: feedLocation.selection,
      latitude: Math.round(feedLocation.coords.lat * 100) / 100,
      longitude: Math.round(feedLocation.coords.lng * 100) / 100,
      photos: [],
      videoUrl: '',
      videoCoverUrl: '',
      internalCategory: 'Kategori lainnya',
    });
    setFormOpen(true);
  };

  const openEditForm = (item: MarketListing) => {
    if (!currentUser || currentUser.id !== item.sellerId) return;
    clearPendingPhotoFiles();
    setDetailListing(null);
    setEditingListingId(item.id);
    setFormError(null);
    const mergedPhotos = getPhotosForListing(item);
    const formattedLoc = formatMarketListingLocation(item);
    const initialSelection: MarketLocationSelection | null =
      item.countryName || item.admin1Name || item.admin2Name
        ? {
            countryId: item.countryId ?? null,
            admin1Id: item.admin1Id ?? null,
            admin2Id: item.admin2Id ?? null,
            countryCode: item.countryCode ?? null,
            countryName: item.countryName ?? null,
            admin1Name: item.admin1Name ?? null,
            admin2Name: item.admin2Name ?? null,
            formattedAddress: formattedLoc,
          }
        : null;

    setFormState({
      title: item.title,
      priceInput: String(item.price),
      currency: item.currency,
      description: item.description || '',
      locationLabel: formattedLoc,
      locationSelection: initialSelection,
      latitude: typeof item.latitude === 'number' ? item.latitude : null,
      longitude: typeof item.longitude === 'number' ? item.longitude : null,
      photos: mergedPhotos,
      videoUrl: item.videoUrl || '',
      videoCoverUrl: item.videoCoverUrl || '',
      internalCategory: item.category || 'Kategori lainnya',
    });
    setFormOpen(true);

    if (!initialSelection && (item.locationText || item.locationDisplay)) {
      void resolveListingLocationSelection(item).then((resolved) => {
        if (!resolved) return;
        setFormState((prev) =>
          prev.locationSelection
            ? prev
            : {
                ...prev,
                locationSelection: resolved,
                locationLabel: resolved.formattedAddress,
              }
        );
      });
    }
  };

  const handlePhotoFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    const remainingSlots = Math.max(0, 5 - formState.photos.length);
    if (remainingSlots === 0) {
      setFormError(mk.photoHelper);
      return;
    }
    const queue = files.slice(0, remainingSlots);
    setFormError(null);
    const previewUrls: string[] = [];
    for (const file of queue) {
      const previewUrl = URL.createObjectURL(file);
      pendingPhotoFilesRef.current.set(previewUrl, file);
      previewUrls.push(previewUrl);
    }
    setFormState((prev) => ({
      ...prev,
      photos: [...prev.photos, ...previewUrls].slice(0, 5),
    }));
  };

  const handleVideoFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingVideo(true);
    setFormError(null);
    try {
      const res = await authFetch('/api/upload-raw', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'video/mp4',
          'X-File-Name': encodeURIComponent(file.name || 'market-video.mp4'),
        },
        body: file,
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        coverUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        throw new Error(data.error || mk.saveFailedFallback);
      }
      setFormState((prev) => ({
        ...prev,
        videoUrl: data.url!,
        videoCoverUrl: data.coverUrl || '',
      }));
    } catch (err) {
      setFormError(
        translateError(err instanceof Error ? err.message : mk.saveFailedFallback)
      );
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setFormError(null);
    const cleanTitle = formState.title.trim();
    const numericPrice = Number(formState.priceInput.replace(/,/g, '.').trim());
    const locSel = formState.locationSelection;
    const cleanLocation =
      locSel?.formattedAddress?.trim() || formState.locationLabel.trim();

    if (cleanTitle.length < 2) {
      setFormError(mk.titleMinError);
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0 || formState.priceInput.trim() === '') {
      setFormError(mk.priceInvalidError);
      return;
    }
    if (!cleanLocation) {
      setFormError(mk.locRequiredError);
      return;
    }

    setSubmitting(true);
    try {
      const firstEntry = formState.photos[0];
      const fotoFile = firstEntry ? pendingPhotoFilesRef.current.get(firstEntry) || null : null;

      let image_url = '';
      const uploadedPhotos: string[] = [];

      if (fotoFile || formState.photos.some((p) => pendingPhotoFilesRef.current.has(p))) {
        setUploadingPhotos(true);
      }

      try {
        if (fotoFile && supabase) {
          const fileName = `${Date.now()}-${fotoFile.name}`;
          const { error: uploadError } = await supabase.storage
            .from('market-photos')
            .upload(fileName, fotoFile);

          if (!uploadError) {
            const { data: urlData } = supabase.storage
              .from('market-photos')
              .getPublicUrl(fileName);
            image_url = urlData.publicUrl;
          }
        } else if (firstEntry && !firstEntry.startsWith('blob:')) {
          image_url = firstEntry;
        }

        if (image_url) {
          uploadedPhotos.push(image_url);
        }

        for (const entry of formState.photos.slice(1)) {
          const extraFile = pendingPhotoFilesRef.current.get(entry);
          if (extraFile && supabase) {
            const extraFileName = `${Date.now()}-${extraFile.name}`;
            const { error: extraUploadError } = await supabase.storage
              .from('market-photos')
              .upload(extraFileName, extraFile);

            if (!extraUploadError) {
              const { data: extraUrlData } = supabase.storage
                .from('market-photos')
                .getPublicUrl(extraFileName);
              if (extraUrlData.publicUrl) {
                uploadedPhotos.push(extraUrlData.publicUrl);
              }
            }
          } else if (entry && !entry.startsWith('blob:')) {
            uploadedPhotos.push(entry);
          }
        }
      } finally {
        setUploadingPhotos(false);
      }

      const derivedCondition = inferBinaryConditionFromDescription(formState.description);

      const payload = {
        title: cleanTitle,
        category: formState.internalCategory || 'Kategori lainnya',
        price: numericPrice,
        currency: formState.currency,
        condition: derivedCondition,
        specifications: '',
        description: formState.description.trim(),
        locationText: cleanLocation,
        locationDisplay: cleanLocation,
        locationPrivacy: 'general' as const,
        countryId: locSel?.countryId ?? null,
        admin1Id: locSel?.admin1Id ?? null,
        admin2Id: locSel?.admin2Id ?? null,
        countryCode: locSel?.countryCode ?? null,
        countryName: locSel?.countryName ?? null,
        admin1Name: locSel?.admin1Name ?? null,
        admin2Name: locSel?.admin2Name ?? null,
        latitude: formState.latitude,
        longitude: formState.longitude,
        image_url,
        photos: uploadedPhotos,
        videoUrl: formState.videoUrl || '',
        videoCoverUrl: formState.videoCoverUrl || '',
      };

      let savedListing: MarketListing;
      let supabaseSynced = false;

      if (editingListingId) {
        const res = await apiFetch<{ listing: MarketListing; supabaseSynced?: boolean }>(
          `/api/market/listings/${encodeURIComponent(editingListingId)}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          }
        );
        savedListing = {
          ...res.listing,
          locationDisplay: cleanLocation,
          locationText: cleanLocation,
          imageUrl: image_url || res.listing.imageUrl,
          image_url: image_url || res.listing.image_url,
        };
        supabaseSynced = Boolean(res.supabaseSynced);
        setListings((prev) => prev.map((it) => (it.id === editingListingId ? savedListing : it)));
        setDetailListing(savedListing);
      } else {
        const res = await apiFetch<{ listing: MarketListing; supabaseSynced?: boolean }>(
          '/api/market/listings',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );
        savedListing = {
          ...res.listing,
          locationDisplay: cleanLocation,
          locationText: cleanLocation,
          imageUrl: image_url || res.listing.imageUrl,
          image_url: image_url || res.listing.image_url,
        };
        supabaseSynced = Boolean(res.supabaseSynced);
        setListings((prev) => [savedListing, ...prev]);
        setDetailListing(savedListing);
      }

      if (!supabaseSynced && supabase) {
        try {
          const liveCols = await getLiveMarketListingsColumns();
          const candidateRow: Record<string, unknown> = {
            id: savedListing.id,
            seller_id: currentUser.supabaseUserId || currentUser.id,
            title: cleanTitle,
            category: payload.category,
            price: numericPrice,
            currency: formState.currency,
            condition: derivedCondition,
            specifications: '',
            description: formState.description.trim(),
            location_text: cleanLocation,
            location_display: cleanLocation,
            location_privacy: 'general',
            country_id: locSel?.countryId ?? null,
            admin1_id: locSel?.admin1Id ?? null,
            admin2_id: locSel?.admin2Id ?? null,
            country_code: locSel?.countryCode ?? null,
            country_name: locSel?.countryName ?? null,
            admin1_name: locSel?.admin1Name ?? null,
            admin2_name: locSel?.admin2Name ?? null,
            latitude: formState.latitude,
            longitude: formState.longitude,
            image_url,
            photos: uploadedPhotos,
            video_url: formState.videoUrl || null,
            video_cover_url: formState.videoCoverUrl || null,
            status: 'active',
            is_active: true,
            updated_at: new Date().toISOString(),
          };
          const filteredRow: Record<string, unknown> = {};
          for (const [col, val] of Object.entries(candidateRow)) {
            if (liveCols.has(col) && !(editingListingId && col === 'id')) {
              filteredRow[col] = val;
            }
          }

          if (editingListingId) {
            await supabase
              .from('market_listings')
              .update(filteredRow)
              .eq('id', editingListingId);
          } else {
            await supabase.from('market_listings').insert(filteredRow);
          }
        } catch (supaErr) {
          console.error('MARKET DIRECT SUPABASE SAVE ERROR:', supaErr);
        }
      }

      clearPendingPhotoFiles();
      setDetailPhotoIdx(0);
      setFormOpen(false);
      setEditingListingId(null);
      showToast(editingListingId ? mk.itemUpdatedToast : mk.itemPublishedToast);
    } catch (err) {
      setFormError(
        translateError(err instanceof Error ? err.message : mk.saveFailedFallback)
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    setDeleting(true);
    setErrorMsg(null);
    try {
      await apiFetch(`/api/market/listings/${encodeURIComponent(listingId)}`, {
        method: 'DELETE',
      });
      setListings((prev) => prev.filter((item) => item.id !== listingId));
      setDetailListing(null);
      setConfirmDeleteId(null);
      showToast(mk.itemDeletedToast);
    } catch (err) {
      setErrorMsg(
        translateError(err instanceof Error ? err.message : mk.deleteFailedFallback)
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleChatSellerClick = async (item: MarketListing) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (currentUser.id === item.sellerId) return;
    setChatStartingId(item.id);
    try {
      await onChatSeller(item);
    } finally {
      setChatStartingId(null);
    }
  };

  const handleSendQuickMessage = async (listing: MarketListing, textToSend: string) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (currentUser.id === listing.sellerId) return;
    const clean = textToSend.trim();
    if (!clean) return;
    setSendingQuickChat(true);
    try {
      const conv = await apiFetch<{ conversationId: string }>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ recipientId: listing.sellerId }),
      });
      await apiFetch(`/api/conversations/${encodeURIComponent(conv.conversationId)}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          content: `${clean}\n— ${listing.title} (${formatMarketPrice(listing.price, listing.currency)})`,
          messageType: 'text',
        }),
      });
      showToast(mk.quickChatSentToast);
    } catch (err) {
      showToast(translateError(err instanceof Error ? err.message : mk.quickChatFailedToast));
    } finally {
      setSendingQuickChat(false);
    }
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailListing) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const val = Number(offerAmountInput.replace(/,/g, '.').trim());
    if (!Number.isFinite(val) || val <= 0) {
      showToast(mk.offerInvalidToast);
      return;
    }
    setSendingOffer(true);
    try {
      const formattedOffer = formatMarketPrice(val, detailListing.currency);
      const conv = await apiFetch<{ conversationId: string }>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ recipientId: detailListing.sellerId }),
      });
      await apiFetch(`/api/conversations/${encodeURIComponent(conv.conversationId)}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          content: fmt(mk.offerMessageTemplate, {
            price: formattedOffer,
            title: detailListing.title,
          }),
          messageType: 'text',
        }),
      });
      setOfferModalOpen(false);
      setOfferAmountInput('');
      showToast(fmt(mk.offerSentToast, { price: formattedOffer }));
    } catch (err) {
      showToast(translateError(err instanceof Error ? err.message : mk.offerSendFailedToast));
    } finally {
      setSendingOffer(false);
    }
  };

  const reportReasons = useMemo(
    () => [
      { key: 'suspicious' as const, label: mk.reportReasonSuspicious },
      { key: 'spam' as const, label: mk.reportReasonSpamPrice },
      { key: 'prohibited' as const, label: mk.reportReasonProhibited },
      { key: 'mismatch' as const, label: mk.reportReasonMismatchPhoto },
    ],
    [mk]
  );

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailListing) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setSendingReport(true);
    try {
      const selectedReason =
        reportReasons.find((r) => r.key === reportReasonKey)?.label || mk.reportReasonSuspicious;
      await apiFetch(`/api/market/listings/${encodeURIComponent(detailListing.id)}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: selectedReason }),
      });
      setReportModalOpen(false);
      showToast(mk.reportSentToast);
    } catch (err) {
      showToast(translateError(err instanceof Error ? err.message : mk.reportSendFailedToast));
    } finally {
      setSendingReport(false);
    }
  };

  const handleToggleFollowSeller = async () => {
    if (!detailListing || !sellerMeta) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (currentUser.id === detailListing.sellerId) return;
    setTogglingFollow(true);
    try {
      const res = await apiFetch<{ isFollowing: boolean }>(
        `/api/profiles/${encodeURIComponent(sellerMeta.id)}/follow`,
        { method: 'POST' }
      );
      setSellerMeta((prev) => (prev ? { ...prev, isFollowing: res.isFollowing } : prev));
      setListings((prev) =>
        prev.map((it) =>
          it.sellerId === detailListing.sellerId
            ? { ...it, seller: { ...it.seller, isFollowing: res.isFollowing } }
            : it
        )
      );
      showToast(res.isFollowing ? mk.followSellerToast : mk.unfollowSellerToast);
    } catch (err) {
      showToast(translateError(err instanceof Error ? err.message : mk.followFailedToast));
    } finally {
      setTogglingFollow(false);
    }
  };

  const handleToggleSaveListing = (listingId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(listingId);
      const next = exists ? prev.filter((id) => id !== listingId) : [listingId, ...prev];
      try {
        window.localStorage.setItem(SAVED_MARKET_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota error
      }
      showToast(exists ? mk.unsavedListingToast : mk.savedListingToast);
      return next;
    });
  };

  const handleShareListing = async (listing: MarketListing) => {
    const shareText = fmt(mk.shareMessageTemplate, {
      title: listing.title,
      price: formatMarketPrice(listing.price, listing.currency),
    });
    const shareUrl = window.location.href;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: listing.title, text: shareText, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} (${shareUrl})`);
      showToast(mk.shareCopiedToast);
    } catch {
      showToast(mk.shareReadyToast);
    }
  };

  return (
    <div className="jivlaw-viewport-shell w-full m-0 p-0 flex flex-col overflow-hidden pb-safe">
      {/* 1. HEADER ATAS: 1 baris (< Kembali - Profil - Jual - Cari di Jivlo Market... - GPS pin lokasi) */}
      <header className="shrink-0 w-full pt-safe px-2.5 sm:px-3.5 pt-2.5 pb-2 border-b border-slate-200/70 dark:border-white/10 bg-transparent jivlaw-transparent-bar z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Back to Home / Video Feed */}
            <button
              type="button"
              onClick={() => onBack?.()}
              aria-label={mk.headerBackAria}
              title={mk.headerBackAria}
              className="min-h-[42px] min-w-[36px] px-1 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 active:scale-95 transition shrink-0"
            >
              <ChevronLeft className="w-6 h-6 rtl:rotate-180" />
            </button>

            {/* Profile - small circular avatar */}
            <button
              type="button"
              onClick={() => {
                if (currentUser) {
                  onOpenProfile(currentUser.username);
                } else {
                  onRequireAuth();
                }
              }}
              aria-label={mk.headerMyProfileAria}
              title={currentUser ? currentUser.displayName : mk.headerSignInProfileTitle}
              className="w-9 h-9 rounded-full overflow-hidden border border-cyan-400/50 bg-slate-100 dark:bg-slate-900 flex items-center justify-center shrink-0 active:scale-95 transition"
            >
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-slate-600 dark:text-slate-200" />
              )}
            </button>

            {/* Sell - compact Sell button */}
            <button
              type="button"
              onClick={openCreateForm}
              className="min-h-[38px] px-3 rounded-full crystal-btn text-xs font-extrabold text-slate-950 active:scale-95 transition shrink-0"
            >
              {mk.headerSellShortBtn}
            </button>

            {/* Search bar */}
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-cyan-500 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={mk.headerSearchPlaceholder}
                aria-label={mk.headerSearchAria}
                className="w-full min-h-[40px] ps-8 pe-7 rounded-full bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={mk.headerClearSearchAria}
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* GPS - location pin */}
            <button
              type="button"
              onClick={() => setLocationModalMode('feed')}
              aria-label={mk.headerPickLocationAria}
              title={fmt(mk.headerLocationTitlePrefix, { label: feedLocation.label })}
              className="min-h-[40px] min-w-[40px] rounded-full bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 flex items-center justify-center text-cyan-600 dark:text-cyan-300 active:scale-95 transition shrink-0"
            >
              {gpsSpinning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MapPin className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Small Clickable Location Summary */}
          <div className="mt-1.5 flex items-center justify-between gap-2 ps-1">
            <button
              type="button"
              onClick={() => setLocationModalMode('feed')}
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:underline text-start truncate"
            >
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {fmt(mk.headerYourLocationLine, { label: feedLocation.label })}
                {customLocationApplied ? ` (${feedLocation.radiusKm} km)` : ''}
              </span>
            </button>

            {customLocationApplied && (
              <button
                type="button"
                onClick={() => setCustomLocationApplied(false)}
                className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-cyan-400 shrink-0"
              >
                {mk.locResetShortBtn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Feed Scrollable Area */}
      <main className="flex-1 overflow-y-auto px-3 sm:px-3.5 py-3">
        <div className="max-w-6xl mx-auto space-y-3 pb-6">
          {errorMsg && (
            <div className="rounded-2xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => void loadMarket()}
                className="underline font-semibold shrink-0"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-white/15 holo-glass px-5 py-12 text-center text-sm font-semibold text-cyan-600 dark:text-cyan-200 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{mk.loadingItems}</span>
            </div>
          ) : feedItems.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 dark:border-white/15 holo-glass px-5 py-12 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-900/80 border border-cyan-400/30 flex items-center justify-center">
                <JivloMarketIcon className="w-9 h-9" active />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {searchQuery || customLocationApplied
                  ? mk.feedEmptySearchTitle
                  : mk.feedEmptyAllTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-300 max-w-xs">
                {mk.feedEmptyDesc}
              </p>
              {(searchQuery || customLocationApplied) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCustomLocationApplied(false);
                  }}
                  className="mt-4 min-h-[42px] px-4 rounded-xl border border-cyan-400/40 text-xs font-bold text-cyan-600 dark:text-cyan-300"
                >
                  {mk.feedShowAllItemsBtn}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              {feedItems.map(({ item, distanceKm }) => {
                const cardImageUrl = item.image_url || item.imageUrl || item.photos[0] || '';
                const shortArea = formatShortAreaLabel(item);
                const distLabel =
                  distanceKm !== null
                    ? formatDistanceFromUser(distanceKm, locale, '{dist} km')
                    : null;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDetailListing(item);
                      setDetailPhotoIdx(0);
                    }}
                    className="rounded-2xl border border-slate-200 dark:border-white/12 bg-white/90 dark:bg-slate-900/85 overflow-hidden shadow-sm hover:border-cyan-400/50 active:scale-[0.99] transition flex flex-col text-start w-full"
                  >
                    {/* Square Photo (first photo only) */}
                    <div className="relative w-full aspect-square bg-slate-950 overflow-hidden">
                      <MarketPhotoPreview
                        src={cardImageUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                        placeholderSize="w-14 h-14"
                      />
                      {item.videoUrl && (
                        <span
                          aria-label={mk.detailProductVideoBtn}
                          className="absolute top-2 end-2 w-7 h-7 rounded-full bg-slate-950/75 border border-cyan-300/40 flex items-center justify-center text-cyan-200"
                        >
                          <Play className="w-3.5 h-3.5 fill-current ms-0.5" />
                        </span>
                      )}
                    </div>

                    {/* Bawah foto: Nama Barang, Harga tebal, Lokasi + Jarak */}
                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5 w-full">
                      <div className="space-y-1">
                        <h2 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-sm sm:text-base font-extrabold text-cyan-600 dark:text-cyan-300 tabular-nums truncate">
                          {formatMarketPrice(item.price, item.currency)}
                        </p>
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-slate-300 truncate flex items-center gap-1 pt-0.5">
                        <MapPin className="w-3 h-3 text-cyan-500 shrink-0" />
                        <span className="truncate tabular-nums">
                          {shortArea}
                          {distLabel ? ` · ${distLabel}` : ''}
                        </span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* 6 & 7. HALAMAN DETAIL BARANG (Fullscreen Sheet) */}
      {detailListing && (() => {
        const detailPhotos = getPhotosForListing(detailListing);
        const isOwnListing = Boolean(currentUser && currentUser.id === detailListing.sellerId);
        const isSaved = savedIds.includes(detailListing.id);
        const parsedConditionRaw = inferDetailedConditionFromDescription(detailListing.description);
        const parsedCondition =
          parsedConditionRaw === 'Bekas - Seperti Baru'
            ? mk.detailConditionLikeNew
            : parsedConditionRaw === 'Baru'
              ? mk.detailConditionNew
              : parsedConditionRaw === 'Bekas - Baik'
                ? mk.detailConditionGood
                : parsedConditionRaw === 'Bekas - Cukup'
                  ? mk.detailConditionFair
                  : mk.detailConditionUsed;
        const approxLocationLabel =
          [detailListing.admin2Name, detailListing.admin1Name]
            .filter(Boolean)
            .join(', ') || formatShortAreaLabel(detailListing);

        return (
          <div
            className="fixed inset-0 z-50 bg-white dark:bg-slate-950 flex flex-col overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label={detailListing.title}
          >
            {/* Compact Top Nav */}
            <div className="shrink-0 pt-safe px-3 py-2 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2 bg-transparent jivlaw-transparent-bar z-10">
              <button
                type="button"
                onClick={() => setDetailListing(null)}
                aria-label={t.common.back}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
              </button>
              <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {detailListing.title}
              </span>
              <button
                type="button"
                onClick={() => void handleShareListing(detailListing)}
                aria-label={mk.detailShareAria}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Detail Content */}
            <div className="flex-1 overflow-y-auto pb-safe">
              <div className="max-w-2xl mx-auto">
                {/* 1. Foto Besar (Tap opens Pure Black Lightbox, Swipeable) */}
                <div
                  className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-slate-950 overflow-hidden"
                  onTouchStart={(e) => {
                    if (e.touches.length === 1) {
                      detailTouchStartXRef.current = e.touches[0].clientX;
                    }
                  }}
                  onTouchEnd={(e) => {
                    if (detailTouchStartXRef.current !== null && e.changedTouches.length === 1 && detailPhotos.length > 1) {
                      const delta = e.changedTouches[0].clientX - detailTouchStartXRef.current;
                      if (delta < -40) {
                        setDetailPhotoIdx((idx) => (idx + 1) % detailPhotos.length);
                      } else if (delta > 40) {
                        setDetailPhotoIdx((idx) => (idx === 0 ? detailPhotos.length - 1 : idx - 1));
                      }
                    }
                    detailTouchStartXRef.current = null;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (detailPhotos.length > 0) setLightboxOpen(true);
                    }}
                    aria-label={mk.detailViewFullscreenAria}
                    className="w-full h-full block"
                  >
                    <MarketPhotoPreview
                      src={detailPhotos[detailPhotoIdx] || detailPhotos[0] || ''}
                      alt={detailListing.title}
                      className="w-full h-full object-cover"
                      placeholderSize="w-20 h-20"
                    />
                  </button>

                  {detailPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailPhotoIdx((idx) =>
                            idx === 0 ? detailPhotos.length - 1 : idx - 1
                          )
                        }
                        aria-label={t.common.back}
                        className="hidden sm:flex absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white items-center justify-center"
                      >
                        <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailPhotoIdx((idx) => (idx + 1) % detailPhotos.length)
                        }
                        aria-label={t.splash.nextBtn}
                        className="hidden sm:flex absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white items-center justify-center"
                      >
                        <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                      </button>
                      <div className="absolute bottom-3 end-3 px-2.5 py-1 rounded-full bg-black/70 text-xs font-semibold text-white tabular-nums pointer-events-none">
                        {detailPhotoIdx + 1} / {detailPhotos.length}
                      </div>
                    </>
                  )}

                  {detailListing.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setVideoModalListing(detailListing)}
                      className="absolute bottom-3 start-3 min-h-[36px] px-3 rounded-full bg-black/75 border border-cyan-300/50 text-xs font-bold text-cyan-200 flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{mk.detailProductVideoBtn}</span>
                    </button>
                  )}
                </div>

                {/* Main Info Stack */}
                <div className="px-4 py-4 space-y-5">
                  {/* 2. Nama barang besar tebal, bawahnya Harga besar tebal */}
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                      {detailListing.title}
                    </h1>
                    <p className="mt-1 text-2xl font-black text-cyan-600 dark:text-cyan-300 tabular-nums">
                      {formatMarketPrice(detailListing.price, detailListing.currency)}
                    </p>
                  </div>

                  {/* 3. Kotak "Kirim pesan ke penjual" (Pre-filled "Apa ini masih ada?" + Kirim) */}
                  {isOwnListing ? (
                    <div className="rounded-2xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-slate-900/70 p-3.5 flex items-center gap-2.5">
                      {confirmDeleteId === detailListing.id ? (
                        <>
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => void handleDeleteListing(detailListing.id)}
                            className="flex-1 min-h-[44px] rounded-xl bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-60"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>{deleting ? mk.deletingBtn : mk.detailConfirmDeleteBtn}</span>
                          </button>
                          <button
                            type="button"
                            disabled={deleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-white/20 text-xs font-semibold text-slate-700 dark:text-slate-200"
                          >
                            {mk.cancelBtn}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditForm(detailListing)}
                            className="flex-1 min-h-[44px] rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center justify-center gap-1.5"
                          >
                            <Edit3 className="w-4 h-4" />
                            <span>{mk.detailEditItemBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(detailListing.id)}
                            className="min-h-[44px] px-4 rounded-xl border border-rose-400/40 bg-rose-500/15 text-rose-500 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>{mk.detailDeleteShortBtn}</span>
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-900/75 p-3.5 space-y-2.5">
                      <label
                        htmlFor="market-quick-chat-input"
                        className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-4 h-4 text-cyan-500" />
                        <span>{mk.detailSendSellerLabel}</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="market-quick-chat-input"
                          type="text"
                          value={quickChatText}
                          onChange={(e) => setQuickChatText(e.target.value)}
                          placeholder={mk.detailQuickChatDefault}
                          className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          disabled={sendingQuickChat}
                          onClick={() => void handleSendQuickMessage(detailListing, quickChatText)}
                          className="min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center gap-1.5 shrink-0 active:scale-95 transition disabled:opacity-60"
                        >
                          {sendingQuickChat ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          <span>{mk.detailSendShortBtn}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 4. Circular quick action buttons */}
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          onRequireAuth();
                          return;
                        }
                        setReportModalOpen(true);
                      }}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 group-hover:border-cyan-400 transition">
                        <AlertTriangle className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight">
                        {mk.detailActionAlert}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          onRequireAuth();
                          return;
                        }
                        if (isOwnListing) {
                          showToast(mk.detailOwnItemToast);
                          return;
                        }
                        setOfferAmountInput(String(Math.round(detailListing.price * 0.9) || detailListing.price));
                        setOfferModalOpen(true);
                      }}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 group-hover:border-cyan-400 transition">
                        <Tag className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight">
                        {mk.detailActionSendOffer}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleShareListing(detailListing)}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 group-hover:border-cyan-400 transition">
                        <Share2 className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight">
                        {mk.detailActionShare}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleSaveListing(detailListing.id)}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span
                        className={`w-12 h-12 rounded-full border flex items-center justify-center transition ${
                          isSaved
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-600 dark:text-cyan-300'
                            : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 group-hover:border-cyan-400'
                        }`}
                      >
                        <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                      </span>
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight">
                        {mk.detailActionSave}
                      </span>
                    </button>
                  </div>

                  {/* 5. Notes / Description */}
                  <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {mk.detailNotesHeading}
                    </h2>
                    <p
                      className={`mt-1.5 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed ${
                        descExpanded ? '' : 'line-clamp-3'
                      }`}
                    >
                      {detailListing.description || '-'}
                    </p>
                    {(detailListing.description || '').length > 110 && (
                      <button
                        type="button"
                        onClick={() => setDescExpanded((v) => !v)}
                        className="mt-1 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:underline"
                      >
                        {descExpanded ? mk.detailShowLessBtn : mk.detailShowMoreBtn}
                      </button>
                    )}
                  </div>

                  {/* Seller Info */}
                  <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        const uname = detailListing.seller.username;
                        setDetailListing(null);
                        onOpenProfile(uname);
                      }}
                      className="w-full flex items-center justify-between text-start group"
                    >
                      <span className="text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 transition">
                        {mk.detailSellerHeading}
                      </span>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-cyan-500 rtl:rotate-180" />
                    </button>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const uname = detailListing.seller.username;
                          setDetailListing(null);
                          onOpenProfile(uname);
                        }}
                        className="flex items-center gap-3 min-w-0 text-start"
                      >
                        <img
                          src={detailListing.seller.avatarUrl || '/icon.svg'}
                          alt={
                            detailListing.seller.displayName === 'Penjual JivLaw'
                              ? mk.sellerFallback
                              : detailListing.seller.displayName
                          }
                          className="w-12 h-12 rounded-full object-cover border border-cyan-400/40 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {detailListing.seller.displayName === 'Penjual JivLaw'
                              ? mk.sellerFallback
                              : detailListing.seller.displayName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {fmt(mk.detailJoinedJivloYear, { year: sellerMeta?.joinYear || 2026 })}
                          </p>
                        </div>
                      </button>

                      {!isOwnListing && (
                        <button
                          type="button"
                          disabled={togglingFollow}
                          onClick={() => void handleToggleFollowSeller()}
                          className={`min-h-[38px] px-4 rounded-xl text-xs font-bold shrink-0 transition ${
                            sellerMeta?.isFollowing
                              ? 'border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200'
                              : 'bg-cyan-500/15 border border-cyan-400/50 text-cyan-700 dark:text-cyan-200'
                          }`}
                        >
                          {sellerMeta?.isFollowing ? mk.detailFollowingBtn : mk.detailFollowBtn}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Detail */}
                  <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {mk.detailDetailHeading}
                    </h2>
                    <div className="flex items-center justify-between gap-3 text-sm py-1">
                      <span className="text-slate-500 dark:text-slate-400">{mk.detailConditionLabel}</span>
                      <span className="font-semibold text-slate-900 dark:text-white text-end">
                        {parsedCondition}
                      </span>
                    </div>
                  </div>

                  {/* Location Map */}
                  <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2.5">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {mk.detailLocationHeading}
                    </h2>
                    <ApproximateAreaMap
                      listingId={detailListing.id}
                      latitude={detailListing.latitude}
                      longitude={detailListing.longitude}
                      locationLabel={approxLocationLabel}
                    />
                  </div>

                  {/* Inspired Listings */}
                  {similarListings.length > 0 && (
                    <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3 pb-6">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                          {mk.detailInspiredHeading}
                        </h2>
                        {listings.length > 5 && (
                          <button
                            type="button"
                            onClick={() => setSimilarExpanded((v) => !v)}
                            className="text-xs font-bold text-cyan-600 dark:text-cyan-300 shrink-0"
                          >
                            {similarExpanded ? mk.detailShowLessBtn : mk.detailShowMoreBtn}
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {similarListings.map((sim) => {
                          const simImg = sim.image_url || sim.imageUrl || sim.photos[0] || '';
                          return (
                            <button
                              key={sim.id}
                              type="button"
                              onClick={() => {
                                setDetailListing(sim);
                                setDetailPhotoIdx(0);
                              }}
                              className="rounded-2xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-slate-900/75 overflow-hidden text-start flex flex-col"
                            >
                              <div className="w-full aspect-square bg-slate-950 overflow-hidden">
                                <MarketPhotoPreview
                                  src={simImg}
                                  alt={sim.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                  placeholderSize="w-12 h-12"
                                />
                              </div>
                              <div className="p-2.5 space-y-0.5">
                                <p className="text-sm font-extrabold text-cyan-600 dark:text-cyan-300 tabular-nums truncate">
                                  {formatMarketPrice(sim.price, sim.currency)}
                                </p>
                                <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                                  {sim.title}
                                </p>
                                {sim.isSponsored && (
                                  <p className="text-[10px] font-medium text-slate-400">
                                    {mk.detailSponsoredBadge}
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 5. FOTO FULLSCREEN (Pure Black Lightbox) */}
      {detailListing && (
        <MarketLightbox
          open={lightboxOpen}
          photos={getPhotosForListing(detailListing)}
          initialIndex={detailPhotoIdx}
          title={detailListing.title}
          formattedPrice={formatMarketPrice(detailListing.price, detailListing.currency)}
          isOwnListing={Boolean(currentUser && currentUser.id === detailListing.sellerId)}
          onClose={() => setLightboxOpen(false)}
          onChatSeller={() => {
            setLightboxOpen(false);
            void handleChatSellerClick(detailListing);
          }}
        />
      )}

      {/* Offer Modal */}
      {offerModalOpen && detailListing && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={mk.offerModalAria}
        >
          <form
            onSubmit={handleSubmitOffer}
            className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 rounded-t-3xl sm:rounded-3xl p-4 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {mk.offerModalTitle}
              </h3>
              <button
                type="button"
                aria-label={mk.closeAria}
                onClick={() => setOfferModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              {fmt(mk.offerListedPriceLine, {
                price: formatMarketPrice(detailListing.price, detailListing.currency),
              })}
            </p>
            <div className="relative flex items-center" dir="ltr">
              <span className="absolute left-3.5 text-sm font-bold text-cyan-600 dark:text-cyan-300">
                {getCurrencySymbol(detailListing.currency)}
              </span>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={offerAmountInput}
                onChange={(e) => setOfferAmountInput(e.target.value)}
                className="w-full min-h-[48px] pl-12 pr-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 text-base font-bold text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="submit"
              disabled={sendingOffer}
              className="w-full min-h-[46px] rounded-xl crystal-btn text-sm font-bold text-slate-950 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {sendingOffer ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{mk.offerSendBtn}</span>
            </button>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportModalOpen && detailListing && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={mk.reportModalAria}
        >
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 rounded-t-3xl sm:rounded-3xl p-4 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {mk.reportModalTitle}
              </h3>
              <button
                type="button"
                aria-label={mk.closeAria}
                onClick={() => setReportModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {reportReasons.map((reasonOpt) => (
                <button
                  key={reasonOpt.key}
                  type="button"
                  onClick={() => setReportReasonKey(reasonOpt.key)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl border text-start text-xs font-semibold flex items-center justify-between ${
                    reportReasonKey === reasonOpt.key
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-700 dark:text-cyan-200'
                      : 'border-slate-200 dark:border-white/12 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{reasonOpt.label}</span>
                  {reportReasonKey === reasonOpt.key && <Check className="w-4 h-4 text-cyan-500" />}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={sendingReport}
              className="w-full min-h-[46px] rounded-xl bg-rose-500 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {sendingReport && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{mk.reportSubmitBtn}</span>
            </button>
          </form>
        </div>
      )}

      {/* Optional Video Playback Modal */}
      {videoModalListing && videoModalListing.videoUrl && (
        <div
          className="fixed inset-0 z-[75] bg-black/95 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`${mk.detailProductVideoBtn}: ${videoModalListing.title}`}
        >
          <div className="shrink-0 pt-safe px-4 py-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/80 to-transparent">
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">{videoModalListing.title}</p>
              <p className="text-xs font-semibold text-cyan-300 truncate">
                {formatMarketPrice(videoModalListing.price, videoModalListing.currency)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVideoModalListing(null)}
              aria-label={mk.formCloseVideoAria}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center p-2">
            <video
              key={videoModalListing.videoUrl}
              src={videoModalListing.videoUrl}
              poster={
                videoModalListing.videoCoverUrl ||
                videoModalListing.image_url ||
                videoModalListing.imageUrl ||
                videoModalListing.photos[0]
              }
              controls
              playsInline
              preload="metadata"
              className="max-h-full max-w-full rounded-2xl"
            />
          </div>
        </div>
      )}

      {/* 3. Sell / Edit Form */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={editingListingId ? mk.formEditShortTitle : mk.formSellShortTitle}
        >
          <form
            onSubmit={handleSubmitForm}
            className="w-full max-w-lg max-h-[94dvh] bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="shrink-0 px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <JivloMarketIcon className="w-5 h-5" active />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {editingListingId ? mk.formEditShortTitle : mk.formSellShortTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearPendingPhotoFiles();
                  setFormOpen(false);
                }}
                aria-label={mk.closeAria}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-200">
                  {formError}
                </div>
              )}

              {/* Field 1: Upload Photos / optional promo video */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100">
                  {mk.formField1PhotosLabel}
                </label>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={handlePhotoFilesSelected}
                  className="hidden"
                />
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileSelected}
                  className="hidden"
                />

                <div className="flex flex-wrap gap-2">
                  {formState.photos.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative w-20 h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-white/20 bg-slate-900"
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          if (pendingPhotoFilesRef.current.has(url)) {
                            pendingPhotoFilesRef.current.delete(url);
                            if (url.startsWith('blob:')) URL.revokeObjectURL(url);
                          }
                          setFormState((prev) => ({
                            ...prev,
                            photos: prev.photos.filter((_, i) => i !== idx),
                          }));
                        }}
                        aria-label={mk.formDeletePhotoAria}
                        className="absolute top-1 end-1 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {formState.photos.length < 5 && (
                    <button
                      type="button"
                      disabled={uploadingPhotos}
                      onClick={() => photoInputRef.current?.click()}
                      className="w-20 h-24 rounded-xl border-2 border-dashed border-cyan-400/50 bg-cyan-500/10 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-200 disabled:opacity-50"
                    >
                      <Camera className="w-5 h-5" />
                      <span>{uploadingPhotos ? mk.formUploadingShort : mk.formAddPhotoShort}</span>
                    </button>
                  )}
                </div>

                {formState.videoUrl ? (
                  <div className="rounded-xl border border-cyan-400/30 bg-slate-100 dark:bg-slate-900/70 px-3 py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Film className="w-4 h-4 text-fuchsia-500 shrink-0" />
                      <span className="text-xs font-semibold text-slate-800 dark:text-cyan-200 truncate">
                        {mk.formPromoVideoReady}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({ ...prev, videoUrl: '', videoCoverUrl: '' }))
                      }
                      className="text-xs font-semibold text-rose-500"
                    >
                      {mk.formRemoveShortBtn}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploadingVideo}
                    onClick={() => videoInputRef.current?.click()}
                    className="w-full min-h-[42px] rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-slate-900/40 text-xs font-semibold text-slate-600 dark:text-slate-200 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Film className="w-4 h-4 text-fuchsia-500" />
                    <span>
                      {uploadingVideo ? mk.formUploadingVideoMsg : mk.formAddPromoVideoBtn}
                    </span>
                  </button>
                )}
              </div>

              {/* Field 2: Item Name */}
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  {mk.formField2TitleLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={formState.title}
                  onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder={mk.formField2TitlePlaceholder}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Field 3: Price */}
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  {mk.formField3PriceLabel}
                </label>
                <div className="relative flex items-center" dir="ltr">
                  <span className="absolute left-3.5 text-sm font-bold text-cyan-600 dark:text-cyan-300 pointer-events-none">
                    {getCurrencySymbol(formState.currency)}
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    required
                    value={formState.priceInput}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, priceInput: e.target.value }))
                    }
                    placeholder={mk.formField3PricePlaceholder}
                    className="w-full min-h-[44px] pl-12 pr-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400 tabular-nums"
                  />
                </div>
              </div>

              {/* Field 4: Location */}
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  {mk.formField4LocationLabel}
                </label>
                <div className="w-full min-h-[48px] ps-3.5 pe-2 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setLocationModalMode('form')}
                    className="flex items-center gap-2 min-w-0 flex-1 text-start py-1"
                  >
                    <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {formState.locationLabel}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationModalMode('form')}
                    className="min-h-[36px] px-3.5 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-xs font-bold text-cyan-700 dark:text-cyan-200 hover:bg-cyan-500/25 active:scale-95 transition shrink-0"
                  >
                    {mk.formChangeLocationBtn}
                  </button>
                </div>
              </div>

              {/* Field 5: Description */}
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
                  {mk.formField5DescLabel}
                </label>
                <textarea
                  rows={5}
                  maxLength={4000}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder={mk.formField5DescPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="shrink-0 p-4 border-t border-slate-200 dark:border-white/10 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  clearPendingPhotoFiles();
                  setFormOpen(false);
                }}
                className="min-h-[46px] px-5 rounded-xl border border-slate-300 dark:border-white/20 text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                {mk.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submitting || uploadingPhotos || uploadingVideo}
                className="flex-1 min-h-[46px] rounded-xl crystal-btn text-sm font-bold text-slate-950 flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {submitting
                    ? mk.savingBtn
                    : editingListingId
                      ? mk.saveChangesBtn
                      : mk.publishNowBtn}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. LOKASI ALA FACEBOOK ("Tambahkan Lokasi") */}
      <MarketLocationModal
        open={locationModalMode !== null}
        mode={locationModalMode || 'feed'}
        initialLocation={
          locationModalMode === 'form'
            ? {
                label: formState.locationLabel || feedLocation.label,
                selection: formState.locationSelection || feedLocation.selection,
                coords:
                  formState.latitude !== null && formState.longitude !== null
                    ? { lat: formState.latitude, lng: formState.longitude }
                    : feedLocation.coords,
                radiusKm: feedLocation.radiusKm,
                currency: formState.currency,
              }
            : feedLocation
        }
        onClose={() => setLocationModalMode(null)}
        onApply={(next) => {
          if (locationModalMode === 'form') {
            setFormState((prev) => ({
              ...prev,
              locationLabel: next.selection?.formattedAddress || next.label,
              locationSelection: next.selection,
              latitude: Math.round(next.coords.lat * 100) / 100,
              longitude: Math.round(next.coords.lng * 100) / 100,
              currency: next.currency,
            }));
          } else {
            const shortLabel =
              next.selection?.admin2Name ||
              next.selection?.admin1Name ||
              next.selection?.countryName ||
              next.label;
            setFeedLocation({
              ...next,
              label: shortLabel,
            });
            setCustomLocationApplied(true);
          }
          setLocationModalMode(null);
        }}
      />

      {/* Lightweight Toast */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[90] px-4 py-2.5 rounded-full bg-slate-900/95 border border-cyan-400/40 text-xs font-semibold text-white shadow-xl backdrop-blur-md">
          {toastMsg}
        </div>
      )}
    </div>
  );
};

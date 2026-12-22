import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  Loader2,
  LocateFixed,
  MapPin,
  MessageCircle,
  Navigation,
  RefreshCw,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { MarketCurrency, MarketListing } from '../types/jivlaw';
import { JivloMarketIcon } from './JivloMarketIcon';
import {
  DEFAULT_JAKARTA_COORDS,
  fetchSupabaseMarketListingsWithCoords,
  filterAndSortListingsByDistance,
  formatDistanceFromUser,
  type GeoCoords,
  type MarketListingWithDistance,
  type RadiusFilterValue,
} from '../lib/marketMap';
import {
  formatMarketListingLocation,
  matchesMarketLocationFilter,
  type MarketLocationFilterState,
} from '../lib/marketLocations';

function formatPriceLabel(amount: number, currency: MarketCurrency): string {
  const value = Number.isFinite(amount) ? amount : 0;
  try {
    const locale =
      currency === 'IDR'
        ? 'id-ID'
        : currency === 'MYR'
          ? 'ms-MY'
          : currency === 'JPY'
            ? 'ja-JP'
            : 'en-US';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: currency === 'IDR' || currency === 'JPY' ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value}`;
  }
}

function formatCompactPinPrice(amount: number, currency: MarketCurrency): string {
  if (currency === 'IDR') {
    if (amount >= 1_000_000_000) return `Rp${(amount / 1_000_000_000).toFixed(1).replace('.0', '')}M`;
    if (amount >= 1_000_000) return `Rp${(amount / 1_000_000).toFixed(1).replace('.0', '')}jt`;
    if (amount >= 1_000) return `Rp${Math.round(amount / 1_000)}rb`;
    return `Rp${Math.round(amount)}`;
  }
  return formatPriceLabel(amount, currency);
}

const MapCardThumbnail: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [errored, setErrored] = useState(false);
  useEffect(() => {
    setErrored(false);
  }, [src]);

  if (!src || !src.trim() || errored) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900/90">
        <JivloMarketIcon className="w-12 h-12" active />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className="w-full h-full object-cover"
    />
  );
};

interface MarketMapViewProps {
  fallbackListings: MarketListing[];
  selectedCategory: string;
  searchQuery: string;
  locationFilter?: MarketLocationFilterState;
  currentUserId?: string | null;
  onSelectListing: (item: MarketListing) => void;
  onChatSeller: (item: MarketListing) => void;
}

export const MarketMapView: React.FC<MarketMapViewProps> = ({
  fallbackListings,
  selectedCategory,
  searchQuery,
  locationFilter,
  currentUserId,
  onSelectListing,
  onChatSeller,
}) => {
  const { t, fmt, locale } = useI18n();
  const mk = t.market;

  const radiusChips = useMemo<{ value: RadiusFilterValue; label: string }[]>(
    () => [
      { value: 'all', label: mk?.radiusAll || 'Semua' },
      { value: 5, label: '5 km' },
      { value: 10, label: '10 km' },
      { value: 20, label: '20 km' },
    ],
    [mk?.radiusAll]
  );

  // Default filter = 10 km
  const [radiusFilter, setRadiusFilter] = useState<RadiusFilterValue>(10);
  const [userCoords, setUserCoords] = useState<GeoCoords>(DEFAULT_JAKARTA_COORDS);
  const [usingDefaultJakarta, setUsingDefaultJakarta] = useState(false);
  const [geoLoading, setGeoLoading] = useState(true);
  const [geoStatusKey, setGeoStatusKey] = useState<
    'requesting' | 'unsupported' | 'searching' | 'active' | 'denied'
  >('requesting');

  const geoStatusMessage =
    geoStatusKey === 'unsupported'
      ? mk?.gpsUnsupported ||
        'Perangkat tidak mendukung GPS · Menampilkan lokasi default Jakarta'
      : geoStatusKey === 'searching'
        ? mk?.gpsSearching || 'Mencari lokasi GPS kamu...'
        : geoStatusKey === 'active'
          ? mk?.gpsActive || 'Lokasi GPS aktif'
          : geoStatusKey === 'denied'
            ? mk?.gpsDeniedJakarta || 'Lokasi ditolak · Memakai area default Jakarta'
            : mk?.gpsRequesting || 'Meminta izin lokasi...';

  const [rawGeoListings, setRawGeoListings] = useState<MarketListing[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectListingRef = useRef(onSelectListing);
  onSelectListingRef.current = onSelectListing;

  const loadGeoListings = useCallback(async () => {
    setLoadingListings(true);
    try {
      const res = await fetchSupabaseMarketListingsWithCoords(fallbackListings);
      setRawGeoListings(res.listings);
    } finally {
      setLoadingListings(false);
    }
  }, [fallbackListings]);

  const requestUserGeolocation = useCallback(
    (options?: { resetToNearbyRadius?: boolean; focusMap?: boolean }) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setUserCoords(DEFAULT_JAKARTA_COORDS);
        setUsingDefaultJakarta(true);
        setGeoLoading(false);
        setGeoStatusKey('unsupported');
        return;
      }

      setGeoLoading(true);
      setGeoStatusKey('searching');

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextCoords: GeoCoords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          setUserCoords(nextCoords);
          setUsingDefaultJakarta(false);
          setGeoLoading(false);
          setGeoStatusKey('active');
          if (options?.resetToNearbyRadius) {
            setRadiusFilter((cur) => (cur === 'all' ? 10 : cur));
          }
          if (options?.focusMap && mapInstanceRef.current) {
            mapInstanceRef.current.flyTo([nextCoords.lat, nextCoords.lng], 13, {
              duration: 0.7,
            });
          }
        },
        () => {
          // User denied or geolocation failed -> fallback cleanly to Jakarta
          setUserCoords(DEFAULT_JAKARTA_COORDS);
          setUsingDefaultJakarta(true);
          setGeoLoading(false);
          setGeoStatusKey('denied');
          if (options?.focusMap && mapInstanceRef.current) {
            mapInstanceRef.current.flyTo(
              [DEFAULT_JAKARTA_COORDS.lat, DEFAULT_JAKARTA_COORDS.lng],
              12,
              { duration: 0.7 }
            );
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 60000,
        }
      );
    },
    []
  );

  // Request geolocation immediately on opening Map page & load Supabase listings with lat/lng
  useEffect(() => {
    requestUserGeolocation({ focusMap: false });
    void loadGeoListings();
  }, [requestUserGeolocation, loadGeoListings]);

  // Apply category, location filter, search query, then Haversine distance filter + closest-first sort
  const filteredListings: MarketListingWithDistance[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const categoryAndSearchFiltered = rawGeoListings.filter((item) => {
      if (selectedCategory && selectedCategory !== 'Semua' && item.category !== selectedCategory) {
        return false;
      }
      if (locationFilter && !matchesMarketLocationFilter(item, { ...locationFilter, radiusKm: 'all' })) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.description} ${item.specifications} ${item.category} ${item.locationText} ${item.locationDisplay || ''} ${item.admin2Name || ''} ${item.admin1Name || ''} ${item.countryName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return filterAndSortListingsByDistance(
      categoryAndSearchFiltered,
      userCoords.lat,
      userCoords.lng,
      radiusFilter
    );
  }, [rawGeoListings, selectedCategory, locationFilter, searchQuery, userCoords.lat, userCoords.lng, radiusFilter]);

  // Initialize Leaflet + OpenStreetMap once
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapInstanceRef.current) return;

    const map = L.map(el, {
      center: [userCoords.lat, userCoords.lng],
      zoom: 12,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    userLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      userLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Render blue dot user marker, radius circle, and filtered product pins
  useEffect(() => {
    const map = mapInstanceRef.current;
    const userLayer = userLayerRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !userLayer || !markersLayer) return;

    userLayer.clearLayers();
    markersLayer.clearLayers();

    // Blue dot for user's location (Leaflet divIcon)
    const userBlueDotIcon = L.divIcon({
      className: 'jivlo-user-dot-icon',
      html: `<div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(59,130,246,0.28);"></span>
        <span style="width:14px;height:14px;border-radius:9999px;background:#2563eb;border:2.5px solid #ffffff;box-shadow:0 2px 8px rgba(37,99,235,0.75);"></span>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const userPopup = document.createElement('div');
    const userPopupTitle = document.createElement('p');
    userPopupTitle.className = 'font-bold text-slate-900 text-xs';
    userPopupTitle.textContent = usingDefaultJakarta
      ? mk?.userDefaultJakartaPopup || 'Lokasi Default: Jakarta'
      : mk?.userCurrentLocationPopup || 'Lokasi Kamu Saat Ini';
    userPopup.appendChild(userPopupTitle);

    L.marker([userCoords.lat, userCoords.lng], {
      icon: userBlueDotIcon,
      zIndexOffset: 1000,
    })
      .bindPopup(userPopup)
      .addTo(userLayer);

    if (radiusFilter !== 'all') {
      L.circle([userCoords.lat, userCoords.lng], {
        radius: radiusFilter * 1000,
        color: '#22d3ee',
        weight: 1.5,
        opacity: 0.7,
        fillColor: '#38bdf8',
        fillOpacity: 0.09,
      }).addTo(userLayer);
    }

    const bounds = L.latLngBounds([[userCoords.lat, userCoords.lng]]);

    for (const item of filteredListings) {
      const priceShort = formatCompactPinPrice(item.price, item.currency);
      const isSelected = selectedPinId === item.id;
      const pinEl = document.createElement('div');
      pinEl.className = 'inline-flex items-center justify-center';
      const badge = document.createElement('span');
      badge.textContent = priceShort;
      badge.style.cssText = [
        'display:inline-flex',
        'align-items:center',
        'justify-content:center',
        'padding:4px 8px',
        'border-radius:9999px',
        'font-size:11px',
        'font-weight:700',
        'white-space:nowrap',
        isSelected
          ? 'background:#06b6d4;color:#020617;border:2px solid #ffffff;box-shadow:0 4px 14px rgba(6,182,212,0.55);'
          : 'background:#0f172a;color:#67e8f9;border:1.5px solid #22d3ee;box-shadow:0 3px 10px rgba(15,23,42,0.45);',
      ].join(';');
      pinEl.appendChild(badge);

      const pinIcon = L.divIcon({
        className: 'jivlo-market-pin',
        html: pinEl.outerHTML,
        iconSize: [84, 28],
        iconAnchor: [42, 14],
      });

      const popupRoot = document.createElement('div');
      popupRoot.style.minWidth = '185px';
      popupRoot.className = 'space-y-1.5 text-slate-900';

      const pTitle = document.createElement('p');
      pTitle.className = 'text-xs font-bold leading-snug';
      pTitle.textContent = item.title;
      popupRoot.appendChild(pTitle);

      const pPrice = document.createElement('p');
      pPrice.className = 'text-xs font-extrabold text-cyan-700';
      pPrice.textContent = formatPriceLabel(item.price, item.currency);
      popupRoot.appendChild(pPrice);

      const pDist = document.createElement('p');
      pDist.className = 'text-[11px] font-medium text-slate-600';
      pDist.textContent = formatDistanceFromUser(
        item.distanceKm,
        locale,
        mk?.distanceFromYou || '{dist} km dari kamu'
      );
      popupRoot.appendChild(pDist);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = mk?.viewDetailBtn || 'Lihat Detail';
      btn.className =
        'w-full mt-1 py-1.5 px-3 rounded-lg bg-cyan-600 text-white text-xs font-bold cursor-pointer';
      btn.addEventListener('click', () => {
        onSelectListingRef.current(item);
      });
      popupRoot.appendChild(btn);

      const marker = L.marker([item.latitude, item.longitude], { icon: pinIcon })
        .bindPopup(popupRoot)
        .addTo(markersLayer);

      marker.on('click', () => {
        setSelectedPinId(item.id);
      });

      bounds.extend([item.latitude, item.longitude]);
    }

    if (filteredListings.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else {
      const targetZoom =
        radiusFilter === 5 ? 12 : radiusFilter === 10 ? 11 : radiusFilter === 20 ? 10 : 5;
      map.setView([userCoords.lat, userCoords.lng], targetZoom);
    }
  }, [
    filteredListings,
    locale,
    mk?.distanceFromYou,
    mk?.userCurrentLocationPopup,
    mk?.userDefaultJakartaPopup,
    mk?.viewDetailBtn,
    radiusFilter,
    selectedPinId,
    userCoords.lat,
    userCoords.lng,
    usingDefaultJakarta,
  ]);

  const handleFindNearMe = () => {
    requestUserGeolocation({ resetToNearbyRadius: true, focusMap: true });
    void loadGeoListings();
  };

  const emptyMessage =
    radiusFilter === 5
      ? mk?.emptyRadius5 || 'Belum ada barang dalam radius 5 km, coba ubah ke 10 km atau 20 km'
      : radiusFilter === 10
        ? mk?.emptyRadius10 || 'Belum ada barang dalam radius 10 km, coba ubah ke 20 km atau Semua'
        : radiusFilter === 20
          ? mk?.emptyRadius20 || 'Belum ada barang dalam radius 20 km, coba tampilkan semua barang'
          : mk?.emptyRadiusArea || 'Belum ada barang dengan titik lokasi peta di area ini';

  return (
    <div className="space-y-3 pb-6">
      {/* Mobile-first GPS Action + Distance Filter Bar ABOVE the Map */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/12 bg-white/85 dark:bg-slate-900/80 p-3 space-y-2.5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleFindNearMe}
            disabled={geoLoading}
            className="w-full sm:w-auto min-h-[48px] px-4 rounded-xl crystal-btn text-xs sm:text-sm font-extrabold text-slate-950 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 transition"
          >
            {geoLoading ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <LocateFixed className="w-4 h-4 shrink-0" />
            )}
            <span>{mk?.findNearMeBtn || 'Cari di sekitar saya'}</span>
          </button>

          <div className="flex items-center justify-between sm:justify-end gap-2 text-[11px] text-slate-600 dark:text-slate-300 px-1">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-blue-400/50 shrink-0" />
              <span className="truncate">{geoStatusMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => void loadGeoListings()}
              aria-label={mk?.reloadMapAria || 'Muat ulang data peta'}
              className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/10 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingListings ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Distance Filter Chips: Semua | 5 km | 10 km | 20 km (Default: 10 km) */}
        <div
          className="grid grid-cols-4 gap-2"
          role="group"
          aria-label={mk?.radiusFilterAria || 'Filter jarak barang di peta'}
        >
          {radiusChips.map((chip) => {
            const active = radiusFilter === chip.value;
            return (
              <button
                key={String(chip.value)}
                type="button"
                aria-pressed={active}
                onClick={() => setRadiusFilter(chip.value)}
                className={`min-h-[46px] px-2 rounded-xl text-xs sm:text-sm font-bold border transition active:scale-[0.97] ${
                  active
                    ? 'bg-gradient-to-r from-cyan-400/25 via-sky-400/25 to-fuchsia-400/25 border-cyan-400 text-cyan-700 dark:text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                    : 'bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Leaflet + OpenStreetMap Container */}
      <div className="relative w-full h-[320px] sm:h-[380px] rounded-2xl overflow-hidden border border-slate-200 dark:border-white/15 shadow-lg bg-slate-900">
        <div ref={mapContainerRef} className="w-full h-full z-0" />
        <div className="pointer-events-none absolute top-2.5 right-2.5 z-[400] rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1.5 text-[11px] font-bold text-cyan-200 shadow">
          {fmt(mk?.itemsFoundCount || '{count} barang ditemukan', {
            count: filteredListings.length,
          })}
          {radiusFilter !== 'all' ? ` · ≤ ${radiusFilter} km` : ''}
        </div>
      </div>

      {/* Product Cards Sorted Nearest First Below Map */}
      {loadingListings ? (
        <div className="rounded-2xl border border-slate-200 dark:border-white/12 bg-white/80 dark:bg-slate-900/75 p-6 text-center text-xs text-slate-500 dark:text-slate-300 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
          <span>{mk?.loadingNearbyItems || 'Memuat barang jualan terdekat...'}</span>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-white/15 holo-glass p-5 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center mx-auto text-cyan-400">
            <Compass className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed max-w-md mx-auto">
            {emptyMessage}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {radiusFilter !== 20 && (
              <button
                type="button"
                onClick={() => setRadiusFilter(20)}
                className="min-h-[48px] px-5 rounded-xl crystal-btn text-sm font-extrabold text-slate-950 active:scale-[0.98] transition"
              >
                {mk?.changeTo20KmBtn || 'Ubah ke 20 km'}
              </button>
            )}
            {radiusFilter === 20 && (
              <button
                type="button"
                onClick={() => setRadiusFilter('all')}
                className="min-h-[48px] px-5 rounded-xl crystal-btn text-sm font-extrabold text-slate-950 active:scale-[0.98] transition"
              >
                {mk?.showAllItemsBtn || 'Tampilkan Semua'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-cyan-200">
              {mk?.nearestOrderTitle || 'Urutan Paling Dekat'}
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {fmt(mk?.itemsUnitCount || '{count} barang', {
                count: filteredListings.length,
              })}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredListings.map((item) => {
              const distanceLabel = formatDistanceFromUser(
                item.distanceKm,
                locale,
                mk?.distanceFromYou || '{dist} km dari kamu'
              );
              const isOwn = Boolean(currentUserId && currentUserId === item.sellerId);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border bg-white/85 dark:bg-slate-900/80 overflow-hidden shadow-sm transition ${
                    selectedPinId === item.id
                      ? 'border-cyan-400 ring-1 ring-cyan-400/50'
                      : 'border-slate-200 dark:border-white/12'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPinId(item.id);
                      onSelectListing(item);
                    }}
                    className="w-full p-3 flex items-stretch gap-3 text-left active:scale-[0.99] transition"
                  >
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-950 shrink-0">
                      <MapCardThumbnail
                        src={item.image_url || item.imageUrl || item.photos[0] || ''}
                        alt={item.title}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-base font-extrabold text-cyan-600 dark:text-cyan-300">
                          {formatPriceLabel(item.price, item.currency)}
                        </p>
                      </div>
                      <div className="mt-1.5 space-y-0.5">
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-300 inline-flex items-center gap-1">
                          <Navigation className="w-3.5 h-3.5 shrink-0" />
                          <span>{distanceLabel}</span>
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {formatMarketListingLocation(item)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </button>

                  {!isOwn && (
                    <div className="px-3 pb-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectListing(item)}
                        className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-cyan-400/50"
                      >
                        {mk?.viewDetailBtn || 'Lihat Detail'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onChatSeller(item)}
                        className="flex-1 min-h-[44px] rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{mk?.chatSellerBtn || 'Chat Penjual'}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

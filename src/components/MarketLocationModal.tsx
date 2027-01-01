import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  fetchMarketAdmin1ByCountry,
  fetchMarketAdmin2Page,
  fetchMarketCountries,
  MARKET_COUNTRY_ALIAS_LABELS,
  searchMarketLocationsAutocomplete,
  type MarketLocationAutocompleteItem,
  type MarketLocationSelection,
  type SupabaseAdmin1,
  type SupabaseAdmin2,
  type SupabaseCountry,
} from '../lib/marketLocations';
import {
  INDONESIA_PROVINCES,
  type IndonesiaCityEntry,
  type IndonesiaProvinceEntry,
} from '../lib/indonesiaLocations';
import {
  DEFAULT_JAKARTA_COORDS,
  geocodeMarketLocationText,
  getApproximateCircleCenter,
  inferCurrencyFromCountryCode,
  lookupFallbackCoordsByText,
  reverseGeocodeMarketCoords,
  type GeoCoords,
} from '../lib/marketMap';
import type { MarketCurrency } from '../types/jivlaw';
import { useI18n } from '../i18n';
import { en } from '../i18n/locales/en';

export interface MarketChosenLocation {
  label: string;
  selection: MarketLocationSelection | null;
  coords: GeoCoords;
  radiusKm: number;
  currency: MarketCurrency;
}

interface MarketLocationModalProps {
  open: boolean;
  mode: 'feed' | 'form';
  initialLocation: MarketChosenLocation;
  onClose: () => void;
  onApply: (next: MarketChosenLocation) => void;
}

function normalizeGeoName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function findMatchingLocalProvince(name: string): IndonesiaProvinceEntry | undefined {
  const norm = normalizeGeoName(name);
  return INDONESIA_PROVINCES.find(
    (prov) =>
      normalizeGeoName(prov.name) === norm ||
      (prov.aliases || []).some((a) => normalizeGeoName(a) === norm)
  );
}

export const MarketLocationModal: React.FC<MarketLocationModalProps> = ({
  open,
  mode,
  initialLocation,
  onClose,
  onApply,
}) => {
  const { t, fmt } = useI18n();
  const mk = { ...en.market!, ...(t.market || {}) } as Required<NonNullable<typeof t.market>>;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MarketLocationAutocompleteItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchedOnce, setSearchedOnce] = useState(false);

  // Form-mode scrollable Province -> City state
  const [selectedProvince, setSelectedProvince] = useState<IndonesiaProvinceEntry | null>(null);
  const [extraProvinces, setExtraProvinces] = useState<IndonesiaProvinceEntry[]>([]);
  const [remoteAdmin1List, setRemoteAdmin1List] = useState<SupabaseAdmin1[]>([]);
  const [extraCitiesByProvince, setExtraCitiesByProvince] = useState<
    Record<string, IndonesiaCityEntry[]>
  >({});
  const [loadingCities, setLoadingCities] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [draftLabel, setDraftLabel] = useState(initialLocation.label);
  const [draftSelection, setDraftSelection] = useState<MarketLocationSelection | null>(
    initialLocation.selection
  );
  const [draftCoords, setDraftCoords] = useState<GeoCoords>(initialLocation.coords);
  const [draftRadiusKm, setDraftRadiusKm] = useState<number>(initialLocation.radiusKm || 72);
  const [draftCurrency, setDraftCurrency] = useState<MarketCurrency>(initialLocation.currency);
  const [locatingGps, setLocatingGps] = useState(false);
  const [geocodingChoice, setGeocodingChoice] = useState(false);

  // Global A-Z browser state for feed mode ("Tambahkan Lokasi")
  const [searchHasMore, setSearchHasMore] = useState(false);
  const [loadingMoreSearch, setLoadingMoreSearch] = useState(false);
  const [allCountries, setAllCountries] = useState<SupabaseCountry[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [browseCountry, setBrowseCountry] = useState<SupabaseCountry | null>(null);
  const [browseAdmin1List, setBrowseAdmin1List] = useState<SupabaseAdmin1[]>([]);
  const [loadingBrowseAdmin1, setLoadingBrowseAdmin1] = useState(false);
  const [browseAdmin1, setBrowseAdmin1] = useState<SupabaseAdmin1 | null>(null);
  const [browseAdmin2List, setBrowseAdmin2List] = useState<SupabaseAdmin2[]>([]);
  const [browseAdmin2HasMore, setBrowseAdmin2HasMore] = useState(false);
  const [loadingBrowseAdmin2, setLoadingBrowseAdmin2] = useState(false);

  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const dotRef = useRef<L.CircleMarker | null>(null);
  const reqIdRef = useRef(0);
  const browseReqIdRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setResults([]);
    setSearchHasMore(false);
    setSearchedOnce(false);
    setSelectedProvince(null);
    setBrowseCountry(null);
    setBrowseAdmin1List([]);
    setBrowseAdmin1(null);
    setBrowseAdmin2List([]);
    setBrowseAdmin2HasMore(false);
    setGpsError(null);
    setDraftLabel(initialLocation.label);
    setDraftSelection(initialLocation.selection);
    setDraftCoords(initialLocation.coords);
    setDraftRadiusKm(initialLocation.radiusKm || 72);
    setDraftCurrency(initialLocation.currency);
  }, [open, initialLocation]);

  // Load ALL imported countries (A-Z) when "Tambahkan Lokasi" opens
  useEffect(() => {
    if (!open || mode !== 'feed') return;
    let cancelled = false;
    setLoadingCountries(true);
    void fetchMarketCountries()
      .then((rows) => {
        if (!cancelled) setAllCountries(rows);
      })
      .finally(() => {
        if (!cancelled) setLoadingCountries(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, mode]);

  // Hydrate optional extra provinces from Supabase admin1('ID') in form mode
  useEffect(() => {
    if (!open || mode !== 'form') return;
    let cancelled = false;
    void fetchMarketAdmin1ByCountry('ID').then((rows) => {
      if (cancelled || rows.length === 0) return;
      setRemoteAdmin1List(rows);
      const extras: IndonesiaProvinceEntry[] = [];
      for (const row of rows) {
        const matched = findMatchingLocalProvince(row.admin1_name);
        if (!matched) {
          extras.push({ name: row.admin1_name, cities: [] });
        }
      }
      setExtraProvinces(extras);
    });
    return () => {
      cancelled = true;
    };
  }, [open, mode]);

  // Hydrate extra cities from Supabase admin2 when a province is selected in form mode
  useEffect(() => {
    if (!open || mode !== 'form' || !selectedProvince) return;
    const provKey = selectedProvince.name;
    if (extraCitiesByProvince[provKey]) return;

    const matchingAdmin1 = remoteAdmin1List.find((row) => {
      const n = normalizeGeoName(row.admin1_name);
      return (
        n === normalizeGeoName(selectedProvince.name) ||
        (selectedProvince.aliases || []).some((a) => normalizeGeoName(a) === n)
      );
    });
    if (!matchingAdmin1) return;

    let cancelled = false;
    setLoadingCities(true);
    void fetchMarketAdmin2Page({
      countryCode: 'ID',
      admin1: matchingAdmin1,
      limit: 60,
    })
      .then(({ items }) => {
        if (cancelled) return;
        const existingNorms = new Set(
          selectedProvince.cities.map((c) => normalizeGeoName(c.name))
        );
        const added: IndonesiaCityEntry[] = [];
        for (const item of items) {
          const clean = item.admin2_name.trim();
          const norm = normalizeGeoName(clean);
          if (!clean || existingNorms.has(norm)) continue;
          existingNorms.add(norm);
          added.push({
            name: clean,
            coords: lookupFallbackCoordsByText(clean) || undefined,
          });
        }
        setExtraCitiesByProvince((prev) => ({ ...prev, [provKey]: added }));
      })
      .finally(() => {
        if (!cancelled) setLoadingCities(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, mode, selectedProvince, remoteAdmin1List, extraCitiesByProvince]);

  // Debounced search against Supabase countries/admin1/admin2 (with Indonesian aliases)
  useEffect(() => {
    if (!open) return;
    const clean = query.trim();
    if (clean.length < 2) {
      setResults([]);
      setSearchHasMore(false);
      setSearchedOnce(false);
      setSearching(false);
      return;
    }
    const id = ++reqIdRef.current;
    const timer = window.setTimeout(() => {
      setSearching(true);
      void searchMarketLocationsAutocomplete(clean, { limit: 25, offset: 0 })
        .then((res) => {
          if (id !== reqIdRef.current) return;
          setResults(res.items);
          setSearchHasMore(res.hasMore);
          setSearchedOnce(true);
        })
        .finally(() => {
          if (id === reqIdRef.current) setSearching(false);
        });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [open, query]);

  // Initialize / destroy small interactive Leaflet radius map (feed mode)
  useEffect(() => {
    if (!open || mode !== 'feed') {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        circleRef.current = null;
        dotRef.current = null;
      }
      return;
    }

    const container = mapElRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [draftCoords.lat, draftCoords.lng],
      zoom: 9,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    const radiusMeters = Math.max(1000, draftRadiusKm * 1000);
    const circle = L.circle([draftCoords.lat, draftCoords.lng], {
      radius: radiusMeters,
      color: '#22d3ee',
      weight: 2,
      fillColor: '#38bdf8',
      fillOpacity: 0.18,
    }).addTo(map);

    const dot = L.circleMarker([draftCoords.lat, draftCoords.lng], {
      radius: 6,
      color: '#ffffff',
      weight: 2,
      fillColor: '#06b6d4',
      fillOpacity: 1,
    }).addTo(map);

    mapRef.current = map;
    circleRef.current = circle;
    dotRef.current = dot;

    window.setTimeout(() => {
      if (!mapRef.current || !circleRef.current) return;
      mapRef.current.invalidateSize();
      mapRef.current.fitBounds(circleRef.current.getBounds(), { padding: [18, 18], animate: false });
    }, 80);

    return () => {
      map.remove();
      mapRef.current = null;
      circleRef.current = null;
      dotRef.current = null;
    };
  }, [open, mode]);

  // Sync map circle whenever coords or radius slider updates (feed mode)
  useEffect(() => {
    const map = mapRef.current;
    const circle = circleRef.current;
    const dot = dotRef.current;
    if (!open || mode !== 'feed' || !map || !circle || !dot) return;
    const radiusMeters = Math.max(1000, draftRadiusKm * 1000);
    circle.setLatLng([draftCoords.lat, draftCoords.lng]);
    circle.setRadius(radiusMeters);
    dot.setLatLng([draftCoords.lat, draftCoords.lng]);
    map.fitBounds(circle.getBounds(), { padding: [18, 18], animate: true });
  }, [open, mode, draftCoords.lat, draftCoords.lng, draftRadiusKm]);

  const allProvinces = useMemo(() => {
    const seen = new Set(INDONESIA_PROVINCES.map((p) => normalizeGeoName(p.name)));
    const merged = [...INDONESIA_PROVINCES];
    for (const extra of extraProvinces) {
      const norm = normalizeGeoName(extra.name);
      if (!seen.has(norm)) {
        seen.add(norm);
        merged.push(extra);
      }
    }
    return merged;
  }, [extraProvinces]);

  const activeCities = useMemo(() => {
    if (!selectedProvince) return [];
    const extras = extraCitiesByProvince[selectedProvince.name] || [];
    return [...selectedProvince.cities, ...extras];
  }, [selectedProvince, extraCitiesByProvince]);

  const localSearchMatches = useMemo(() => {
    const q = normalizeGeoName(query);
    if (!q || mode !== 'form') {
      return { provinces: [] as IndonesiaProvinceEntry[], cities: [] as { province: IndonesiaProvinceEntry; city: IndonesiaCityEntry }[] };
    }
    const matchingProvinces = allProvinces.filter(
      (p) =>
        normalizeGeoName(p.name).includes(q) ||
        (p.aliases || []).some((a) => normalizeGeoName(a).includes(q))
    );
    const matchingCities: { province: IndonesiaProvinceEntry; city: IndonesiaCityEntry }[] = [];
    for (const prov of allProvinces) {
      const cities = [...prov.cities, ...(extraCitiesByProvince[prov.name] || [])];
      for (const city of cities) {
        if (
          normalizeGeoName(city.name).includes(q) ||
          normalizeGeoName(`${city.name}, ${prov.name}`).includes(q)
        ) {
          matchingCities.push({ province: prov, city });
        }
      }
    }
    return {
      provinces: matchingProvinces,
      cities: matchingCities.slice(0, 30),
    };
  }, [query, mode, allProvinces, extraCitiesByProvince]);

  if (!open) return null;

  const handleSelectCityImmediate = (provinceName: string, city: IndonesiaCityEntry) => {
    const formattedAddress = `${city.name}, ${provinceName}, Indonesia`;
    const resolvedCoords =
      city.coords ||
      lookupFallbackCoordsByText(city.name) ||
      lookupFallbackCoordsByText(provinceName) ||
      DEFAULT_JAKARTA_COORDS;

    onApply({
      label: formattedAddress,
      selection: {
        countryId: null,
        admin1Id: null,
        admin2Id: null,
        countryCode: 'ID',
        countryName: 'Indonesia',
        admin1Name: provinceName,
        admin2Name: city.name,
        formattedAddress,
      },
      coords: resolvedCoords,
      radiusKm: initialLocation.radiusKm,
      currency: 'IDR',
    });
  };

  const updateDraftGeoPreview = async (
    nextLabel: string,
    nextSelection: MarketLocationSelection,
    nextCurrency: MarketCurrency
  ) => {
    setDraftLabel(nextLabel);
    setDraftSelection(nextSelection);
    setDraftCurrency(nextCurrency);

    const instantFallback =
      lookupFallbackCoordsByText(nextSelection.admin2Name || '') ||
      lookupFallbackCoordsByText(nextSelection.admin1Name || '') ||
      lookupFallbackCoordsByText(nextSelection.countryName || '') ||
      lookupFallbackCoordsByText(nextLabel);

    if (instantFallback) {
      setDraftCoords(instantFallback);
    }

    setGeocodingChoice(true);
    try {
      const geo = await geocodeMarketLocationText(nextLabel);
      if (geo) {
        setDraftCoords(geo);
      }
    } finally {
      setGeocodingChoice(false);
    }
  };

  const handleLoadMoreSearchResults = async () => {
    const clean = query.trim();
    if (clean.length < 2 || loadingMoreSearch || !searchHasMore) return;
    const reqId = reqIdRef.current;
    setLoadingMoreSearch(true);
    try {
      const res = await searchMarketLocationsAutocomplete(clean, {
        limit: 25,
        offset: results.length,
      });
      if (reqId !== reqIdRef.current) return;
      setResults((prev) => {
        const seen = new Set(prev.map((item) => item.key));
        const next = [...prev];
        for (const item of res.items) {
          if (!seen.has(item.key)) {
            seen.add(item.key);
            next.push(item);
          }
        }
        return next;
      });
      setSearchHasMore(res.hasMore);
    } finally {
      setLoadingMoreSearch(false);
    }
  };

  const handleSelectBrowseCountry = async (country: SupabaseCountry) => {
    const reqId = ++browseReqIdRef.current;
    setBrowseCountry(country);
    setBrowseAdmin1(null);
    setBrowseAdmin1List([]);
    setBrowseAdmin2List([]);
    setBrowseAdmin2HasMore(false);
    setLoadingBrowseAdmin1(true);
    setLoadingBrowseAdmin2(false);

    const cc = String(country.country_code || '').toUpperCase();
    const selection: MarketLocationSelection = {
      countryId: Number(country.geoname_id) || null,
      admin1Id: null,
      admin2Id: null,
      countryCode: cc || null,
      countryName: country.country_name,
      admin1Name: null,
      admin2Name: null,
      formattedAddress: country.country_name,
    };
    void updateDraftGeoPreview(
      country.country_name,
      selection,
      inferCurrencyFromCountryCode(cc)
    );

    try {
      const admin1Rows = await fetchMarketAdmin1ByCountry(cc);
      if (reqId !== browseReqIdRef.current) return;
      setBrowseAdmin1List(admin1Rows);
      setLoadingBrowseAdmin1(false);

      // Some countries (e.g. Oman) store cities in admin2 without admin1 rows — load them directly
      if (admin1Rows.length === 0) {
        setLoadingBrowseAdmin2(true);
        const page = await fetchMarketAdmin2Page({
          countryCode: cc,
          offset: 0,
          limit: 500,
        });
        if (reqId !== browseReqIdRef.current) return;
        setBrowseAdmin2List(page.items);
        setBrowseAdmin2HasMore(page.hasMore);
        setLoadingBrowseAdmin2(false);
      }
    } catch {
      if (reqId === browseReqIdRef.current) {
        setLoadingBrowseAdmin1(false);
        setLoadingBrowseAdmin2(false);
      }
    }
  };

  const handleSelectBrowseAdmin1 = async (prov: SupabaseAdmin1) => {
    if (!browseCountry) return;
    const reqId = ++browseReqIdRef.current;
    const cc = String(browseCountry.country_code || prov.country_code || '').toUpperCase();
    const formattedAddress = `${prov.admin1_name}, ${browseCountry.country_name}`;

    setBrowseAdmin1(prov);
    setBrowseAdmin2List([]);
    setBrowseAdmin2HasMore(false);
    setLoadingBrowseAdmin2(true);

    const selection: MarketLocationSelection = {
      countryId: Number(browseCountry.geoname_id) || null,
      admin1Id: Number(prov.geoname_id) || null,
      admin2Id: null,
      countryCode: cc || null,
      countryName: browseCountry.country_name,
      admin1Name: prov.admin1_name,
      admin2Name: null,
      formattedAddress,
    };
    void updateDraftGeoPreview(
      formattedAddress,
      selection,
      inferCurrencyFromCountryCode(cc)
    );

    try {
      const page = await fetchMarketAdmin2Page({
        countryCode: cc,
        admin1: prov,
        offset: 0,
        limit: 500,
      });
      if (reqId !== browseReqIdRef.current) return;
      setBrowseAdmin2List(page.items);
      setBrowseAdmin2HasMore(page.hasMore);
    } finally {
      if (reqId === browseReqIdRef.current) {
        setLoadingBrowseAdmin2(false);
      }
    }
  };

  const handleLoadMoreBrowseCities = async () => {
    if (!browseCountry || loadingBrowseAdmin2 || !browseAdmin2HasMore) return;
    const reqId = browseReqIdRef.current;
    setLoadingBrowseAdmin2(true);
    try {
      const page = await fetchMarketAdmin2Page({
        countryCode: browseCountry.country_code,
        admin1: browseAdmin1 || undefined,
        offset: browseAdmin2List.length,
        limit: 500,
      });
      if (reqId !== browseReqIdRef.current) return;
      setBrowseAdmin2List((prev) => {
        const seen = new Set(prev.map((item) => item.geoname_id));
        const next = [...prev];
        for (const item of page.items) {
          if (!seen.has(item.geoname_id)) {
            seen.add(item.geoname_id);
            next.push(item);
          }
        }
        return next;
      });
      setBrowseAdmin2HasMore(page.hasMore);
    } finally {
      if (reqId === browseReqIdRef.current) {
        setLoadingBrowseAdmin2(false);
      }
    }
  };

  const handleSelectBrowseCity = (city: SupabaseAdmin2) => {
    if (!browseCountry) return;
    const cc = String(browseCountry.country_code || city.country_code || '').toUpperCase();
    const formattedAddress = [
      city.admin2_name,
      browseAdmin1?.admin1_name || null,
      browseCountry.country_name,
    ]
      .filter(Boolean)
      .join(', ');

    const selection: MarketLocationSelection = {
      countryId: Number(browseCountry.geoname_id) || null,
      admin1Id: browseAdmin1 ? Number(browseAdmin1.geoname_id) || null : null,
      admin2Id: Number(city.geoname_id) || null,
      countryCode: cc || null,
      countryName: browseCountry.country_name,
      admin1Name: browseAdmin1?.admin1_name || null,
      admin2Name: city.admin2_name,
      formattedAddress,
    };
    void updateDraftGeoPreview(
      formattedAddress,
      selection,
      inferCurrencyFromCountryCode(cc)
    );
  };

  const handleSelectAutocomplete = async (item: MarketLocationAutocompleteItem) => {
    const label = item.selection.admin2Name || item.selection.admin1Name || item.primaryLabel;
    const fullLabel = item.formattedAddress || label;
    const currency = inferCurrencyFromCountryCode(item.selection.countryCode);

    const instantFallback =
      lookupFallbackCoordsByText(item.primaryLabel) ||
      lookupFallbackCoordsByText(fullLabel);

    if (mode === 'form') {
      if (item.level === 'admin1') {
        const localProv = findMatchingLocalProvince(item.primaryLabel);
        if (localProv) {
          setSelectedProvince(localProv);
          setQuery('');
          return;
        }
      }
      const coords = instantFallback || (await geocodeMarketLocationText(fullLabel)) || draftCoords;
      onApply({
        label: fullLabel,
        selection: item.selection,
        coords,
        radiusKm: initialLocation.radiusKm,
        currency,
      });
      return;
    }

    setQuery('');
    setResults([]);
    setSearchHasMore(false);
    setSearchedOnce(false);

    // If user clicked a country from search, also open its provinces/cities in the A-Z browser
    if (item.level === 'country' && item.selection.countryCode) {
      const matched =
        allCountries.find(
          (c) => c.country_code === item.selection.countryCode!.toUpperCase()
        ) ||
        ({
          geoname_id: Number(item.selection.countryId) || 0,
          country_code: item.selection.countryCode.toUpperCase(),
          country_name: item.selection.countryName || item.primaryLabel,
        } satisfies SupabaseCountry);
      void handleSelectBrowseCountry(matched);
      return;
    }

    void updateDraftGeoPreview(fullLabel, item.selection, currency);
  };

  const handleUseCurrentGps = () => {
    setGpsError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      if (mode === 'form') {
        setGpsError(mk.locModalGpsUnsupportedFormError || 'GPS unavailable.');
      } else {
        setDraftCoords(DEFAULT_JAKARTA_COORDS);
        setDraftLabel('Jakarta Timur');
        setDraftCurrency('IDR');
      }
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          lat: Math.round(pos.coords.latitude * 1000) / 1000,
          lng: Math.round(pos.coords.longitude * 1000) / 1000,
        };
        const rev = await reverseGeocodeMarketCoords(coords.lat, coords.lng);
        const countryCode = rev?.countryCode || 'ID';
        const countryName = rev?.countryName || 'Indonesia';
        const region = rev?.region || null;
        const city = rev?.city || null;
        const formattedAddress =
          [city, region, countryName].filter(Boolean).join(', ') ||
          'Jakarta Timur, DKI Jakarta, Indonesia';
        const currency = inferCurrencyFromCountryCode(countryCode);
        const selection: MarketLocationSelection = {
          countryId: null,
          admin1Id: null,
          admin2Id: null,
          countryCode,
          countryName,
          admin1Name: region,
          admin2Name: city,
          formattedAddress,
        };

        setLocatingGps(false);

        if (mode === 'form') {
          onApply({
            label: formattedAddress,
            selection,
            coords,
            radiusKm: initialLocation.radiusKm,
            currency,
          });
          return;
        }

        const areaLabel =
          [city, region].filter(Boolean).join(', ') ||
          countryName ||
          mk.locModalAroundMeLabel ||
          'Around Me';
        setDraftCoords(coords);
        setDraftLabel(areaLabel);
        setDraftCurrency(currency);
        setDraftSelection(selection);
      },
      () => {
        setLocatingGps(false);
        if (mode === 'form') {
          setGpsError(mk.locModalGpsDeniedFormError || 'GPS permission inactive.');
        } else {
          setDraftCoords(DEFAULT_JAKARTA_COORDS);
          setDraftLabel('Jakarta Timur');
          setDraftCurrency('IDR');
        }
      },
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 }
    );
  };

  if (mode === 'form') {
    const trimmedQuery = query.trim();
    const currentFormatted = (initialLocation.selection?.formattedAddress || initialLocation.label || '').toLowerCase();

    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center"
        role="dialog"
        aria-modal="true"
        aria-label={mk.locModalPickTitle || mk.locationLabel}
      >
        <div className="w-full max-w-lg h-[92dvh] sm:h-[85dvh] bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl">
          {/* Header: Pilih Lokasi */}
          <div className="shrink-0 px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (selectedProvince && !trimmedQuery) {
                  setSelectedProvince(null);
                } else {
                  onClose();
                }
              }}
              aria-label={t.common.back}
              className="min-h-[44px] min-w-[44px] -ms-2 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
            </button>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
              {mk.locModalPickTitle || mk.locationLabel}
            </h2>
          </div>

          {/* Search Bar + GPS Current Location Button */}
          <div className="shrink-0 px-4 pt-3.5 pb-3 border-b border-slate-200/80 dark:border-white/10 space-y-2.5 bg-white dark:bg-slate-950">
            <div className="relative">
              <Search className="w-4 h-4 text-cyan-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={mk.locModalSearchProvCityPlaceholder || mk.locSearchPlaceholder}
                aria-label={mk.locModalSearchProvCityAria || mk.locSearchAria}
                autoComplete="off"
                className="w-full min-h-[44px] ps-10 pe-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
              {searching ? (
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400 absolute end-3.5 top-1/2 -translate-y-1/2" />
              ) : query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setResults([]);
                    setSearchedOnce(false);
                  }}
                  aria-label={mk.headerClearSearchAria || mk.locClearSearchAria}
                  className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white absolute end-1.5 top-1/2 -translate-y-1/2"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>

            <button
              type="button"
              disabled={locatingGps}
              onClick={handleUseCurrentGps}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 text-xs sm:text-sm font-bold text-cyan-700 dark:text-cyan-200 flex items-center justify-center gap-2 hover:bg-cyan-500/15 active:scale-[0.99] transition disabled:opacity-60"
            >
              {locatingGps ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LocateFixed className="w-4 h-4" />
              )}
              <span>
                {locatingGps
                  ? mk.locModalDetectingGps || mk.locGettingGps
                  : mk.locModalUseCurrentGps || mk.locGettingGps}
              </span>
            </button>

            {gpsError && (
              <p className="text-xs text-amber-600 dark:text-amber-300 px-1">{gpsError}</p>
            )}
          </div>

          {/* Scrollable List: Search Results OR City List OR Province List */}
          <div className="flex-1 overflow-y-auto">
            {trimmedQuery ? (
              <div className="divide-y divide-slate-200/70 dark:divide-white/10">
                {localSearchMatches.provinces.map((prov) => (
                  <button
                    key={`local-prov-${prov.name}`}
                    type="button"
                    onClick={() => {
                      setSelectedProvince(prov);
                      setQuery('');
                    }}
                    className="w-full min-h-[50px] px-4 py-3 text-start flex items-center justify-between gap-3 hover:bg-cyan-500/10 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {prov.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {mk.locModalProvIndonesiaMeta || 'Indonesia'}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                  </button>
                ))}

                {localSearchMatches.cities.map(({ province, city }) => {
                  const full = `${city.name}, ${province.name}, Indonesia`;
                  const isCurrent = currentFormatted === full.toLowerCase();
                  return (
                    <button
                      key={`local-city-${province.name}-${city.name}`}
                      type="button"
                      onClick={() => handleSelectCityImmediate(province.name, city)}
                      className="w-full min-h-[50px] px-4 py-3 text-start flex items-center justify-between gap-3 hover:bg-cyan-500/10 transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {city.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {province.name}, Indonesia
                          </p>
                        </div>
                      </div>
                      {isCurrent && <Check className="w-4 h-4 text-cyan-500 shrink-0" />}
                    </button>
                  );
                })}

                {results
                  .filter(
                    (item) =>
                      !localSearchMatches.cities.some(
                        (m) =>
                          normalizeGeoName(m.city.name) === normalizeGeoName(item.primaryLabel)
                      ) &&
                      !localSearchMatches.provinces.some(
                        (p) => normalizeGeoName(p.name) === normalizeGeoName(item.primaryLabel)
                      )
                  )
                  .map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => void handleSelectAutocomplete(item)}
                      className="w-full min-h-[50px] px-4 py-3 text-start flex items-center justify-between gap-3 hover:bg-cyan-500/10 transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {item.primaryLabel}
                          </p>
                          {item.secondaryLabel && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {item.secondaryLabel}
                            </p>
                          )}
                        </div>
                      </div>
                      {item.level === 'admin1' && (
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                      )}
                    </button>
                  ))}

                {localSearchMatches.provinces.length === 0 &&
                  localSearchMatches.cities.length === 0 &&
                  results.length === 0 &&
                  !searching &&
                  (searchedOnce || trimmedQuery.length >= 1) && (
                    <p className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                      {fmt(mk.locModalQueryNotFound || mk.locQuickNotFound, {
                        query: trimmedQuery,
                      })}
                    </p>
                  )}
              </div>
            ) : selectedProvince ? (
              <div>
                <div className="sticky top-0 z-10 px-4 py-2.5 bg-transparent jivlaw-transparent-bar border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProvince(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                    <span>{mk.locModalProvListBack || mk.locLevelAdmin1}</span>
                  </button>
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {selectedProvince.name}
                  </span>
                </div>

                {loadingCities && activeCities.length === 0 ? (
                  <div className="p-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-500" />
                    <span>{mk.locModalLoadingCities || mk.locLoadingAdmin2}</span>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200/70 dark:divide-white/10">
                    {activeCities.map((city) => {
                      const full = `${city.name}, ${selectedProvince.name}, Indonesia`;
                      const isCurrent = currentFormatted === full.toLowerCase();
                      return (
                        <button
                          key={`${selectedProvince.name}-${city.name}`}
                          type="button"
                          onClick={() => handleSelectCityImmediate(selectedProvince.name, city)}
                          className="w-full min-h-[48px] px-4 py-3 text-start flex items-center justify-between gap-3 hover:bg-cyan-500/10 active:bg-cyan-500/15 transition"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                            <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {city.name}
                            </span>
                          </div>
                          {isCurrent && <Check className="w-4 h-4 text-cyan-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="sticky top-0 z-10 px-4 py-2 bg-transparent jivlaw-transparent-bar border-b border-slate-200 dark:border-white/10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {mk.locModalPickProvinceHeader || mk.locSelectAdmin1Opt}
                  </p>
                </div>
                <div className="divide-y divide-slate-200/70 dark:divide-white/10">
                  {allProvinces.map((province) => (
                    <button
                      key={province.name}
                      type="button"
                      onClick={() => setSelectedProvince(province)}
                      className="w-full min-h-[48px] px-4 py-3 text-start flex items-center justify-between gap-3 hover:bg-cyan-500/10 active:bg-cyan-500/15 transition"
                    >
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {province.name}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={mk.locModalAddTitle || mk.locationHeading}
    >
      <div className="w-full max-w-lg max-h-[92dvh] bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="shrink-0 px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label={mk.closeAria || t.common.close}
              className="min-h-[44px] min-w-[44px] -ms-2 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
            </button>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
              {mk.locModalAddTitle || mk.locationHeading}
            </h2>
          </div>

          <button
            type="button"
            disabled={locatingGps}
            onClick={handleUseCurrentGps}
            className="min-h-[40px] px-3 rounded-xl border border-cyan-400/40 bg-cyan-500/10 text-xs font-semibold text-cyan-700 dark:text-cyan-200 flex items-center gap-1.5 shrink-0 disabled:opacity-60"
          >
            {locatingGps ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5" />
            )}
            <span>GPS</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Single Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-cyan-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={mk.locModalSearchGlobalPlaceholder || mk.locSearchPlaceholder}
              aria-label={mk.locModalSearchGlobalAria || mk.locSearchAria}
              autoComplete="off"
              className="w-full min-h-[44px] ps-10 pe-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/15 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
            {searching ? (
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400 absolute end-3.5 top-1/2 -translate-y-1/2" />
            ) : query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setSearchHasMore(false);
                  setSearchedOnce(false);
                }}
                aria-label={mk.headerClearSearchAria || mk.locClearSearchAria}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white absolute end-1.5 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          {/* Search Suggestions List */}
          {query.trim().length >= 2 && (
            <div className="max-h-60 overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-900/80 divide-y divide-slate-200/70 dark:divide-white/10">
              {searching && results.length === 0 ? (
                <div className="p-3 text-xs text-slate-500 dark:text-slate-300 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  <span>{mk.locModalSearchingGlobal || mk.locSearchingDb}</span>
                </div>
              ) : results.length === 0 && searchedOnce ? (
                <p className="p-3 text-xs text-slate-500 dark:text-slate-300">
                  {fmt(mk.locModalNotFoundGlobal || mk.locQuickNotFound, {
                    query: query.trim(),
                  })}
                </p>
              ) : (
                <>
                  {results.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => void handleSelectAutocomplete(item)}
                      className="w-full min-h-[46px] px-3.5 py-2 text-start flex items-center justify-between gap-2 hover:bg-cyan-500/10 transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {item.primaryLabel}
                          </p>
                          {item.secondaryLabel && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {item.secondaryLabel}
                            </p>
                          )}
                        </div>
                      </div>
                      {item.level === 'country' ? (
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                      ) : draftLabel === item.formattedAddress ? (
                        <Check className="w-4 h-4 text-cyan-500 shrink-0" />
                      ) : null}
                    </button>
                  ))}
                  {searchHasMore && (
                    <button
                      type="button"
                      disabled={loadingMoreSearch}
                      onClick={() => void handleLoadMoreSearchResults()}
                      className="w-full min-h-[44px] px-3.5 py-2 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/10 flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {loadingMoreSearch && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{mk.locModalLoadMoreBtn || mk.locLoadMoreResultsBtn}</span>
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* Selected Area Summary */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
              <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {draftLabel}
              </span>
            </div>
            {geocodingChoice && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400 shrink-0" />
            )}
          </div>

          {/* Global A-Z Country -> Province/State -> City Browser (All Imported DB Data) */}
          {query.trim().length < 2 && (
            <div className="rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50/70 dark:bg-slate-900/70 overflow-hidden">
              {/* Browser Header / Breadcrumb */}
              <div className="px-3.5 py-2.5 bg-slate-100/90 dark:bg-slate-900 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                {browseCountry === null ? (
                  <>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {mk.locModalBrowseCountryHeader || mk.locStep1Label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      {allCountries.length > 0
                        ? fmt(mk.locModalCountryCountLabel || '{count}', {
                            count: allCountries.length,
                          })
                        : ''}
                    </span>
                  </>
                ) : browseAdmin1 === null ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        browseReqIdRef.current++;
                        setBrowseCountry(null);
                        setBrowseAdmin1List([]);
                        setBrowseAdmin2List([]);
                        setBrowseAdmin2HasMore(false);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:underline min-h-[32px]"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                      <span>{mk.locModalAllCountriesBtn || mk.locAllCountriesOpt}</span>
                    </button>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {browseCountry.country_name}
                    </span>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        browseReqIdRef.current++;
                        setBrowseAdmin1(null);
                        setBrowseAdmin2List([]);
                        setBrowseAdmin2HasMore(false);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:underline min-h-[32px] truncate max-w-[55%]"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                      <span className="truncate">{browseCountry.country_name}</span>
                    </button>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[42%]">
                      {browseAdmin1.admin1_name}
                    </span>
                  </>
                )}
              </div>

              {/* Scrollable A-Z List */}
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-200/70 dark:divide-white/10">
                {browseCountry === null ? (
                  loadingCountries && allCountries.length === 0 ? (
                    <div className="p-4 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-500" />
                      <span>{mk.locModalLoadingAllCountries || mk.locLoadingCountries}</span>
                    </div>
                  ) : allCountries.length === 0 ? (
                    <p className="p-4 text-xs text-center text-slate-500 dark:text-slate-400">
                      {mk.locModalNoCountriesData || mk.locNotFoundOpt}
                    </p>
                  ) : (
                    allCountries.map((country) => {
                      const aliasName = MARKET_COUNTRY_ALIAS_LABELS[country.country_code];
                      const showAlias =
                        aliasName &&
                        aliasName.toLowerCase() !== country.country_name.toLowerCase();
                      const isSelected =
                        draftSelection?.countryCode === country.country_code &&
                        !draftSelection?.admin1Name &&
                        !draftSelection?.admin2Name;
                      return (
                        <button
                          key={country.country_code}
                          type="button"
                          onClick={() => void handleSelectBrowseCountry(country)}
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-start flex items-center justify-between gap-2 hover:bg-cyan-500/10 active:bg-cyan-500/15 transition"
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {country.country_name}
                            </span>
                            {showAlias && (
                              <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                ({aliasName})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isSelected && <Check className="w-4 h-4 text-cyan-500" />}
                            <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
                          </div>
                        </button>
                      );
                    })
                  )
                ) : browseAdmin1 === null ? (
                  loadingBrowseAdmin1 ? (
                    <div className="p-4 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-500" />
                      <span>{mk.locModalLoadingProvinces || mk.locLoadingAdmin1}</span>
                    </div>
                  ) : browseAdmin1List.length > 0 ? (
                    browseAdmin1List.map((prov) => {
                      const isSelected =
                        draftSelection?.countryCode === browseCountry.country_code &&
                        draftSelection?.admin1Name === prov.admin1_name &&
                        !draftSelection?.admin2Name;
                      return (
                        <button
                          key={`${prov.full_code}-${prov.geoname_id}`}
                          type="button"
                          onClick={() => void handleSelectBrowseAdmin1(prov)}
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-start flex items-center justify-between gap-2 hover:bg-cyan-500/10 active:bg-cyan-500/15 transition"
                        >
                          <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {prov.admin1_name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isSelected && <Check className="w-4 h-4 text-cyan-500" />}
                            <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
                          </div>
                        </button>
                      );
                    })
                  ) : loadingBrowseAdmin2 && browseAdmin2List.length === 0 ? (
                    <div className="p-4 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-500" />
                      <span>{mk.locModalLoadingCitiesRegion || mk.locLoadingAdmin2}</span>
                    </div>
                  ) : browseAdmin2List.length > 0 ? (
                    <>
                      {browseAdmin2List.map((city) => {
                        const isSelected =
                          draftSelection?.admin2Id === city.geoname_id ||
                          (draftSelection?.countryCode === browseCountry.country_code &&
                            draftSelection?.admin2Name === city.admin2_name);
                        return (
                          <button
                            key={city.geoname_id}
                            type="button"
                            onClick={() => handleSelectBrowseCity(city)}
                            className="w-full min-h-[46px] px-3.5 py-2.5 text-start flex items-center justify-between gap-2 hover:bg-cyan-500/10 active:bg-cyan-500/15 transition"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <MapPin className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                              <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                {city.admin2_name}
                              </span>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-cyan-500 shrink-0" />}
                          </button>
                        );
                      })}
                      {browseAdmin2HasMore && (
                        <button
                          type="button"
                          disabled={loadingBrowseAdmin2}
                          onClick={() => void handleLoadMoreBrowseCities()}
                          className="w-full min-h-[44px] px-3.5 py-2 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/10 flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                          {loadingBrowseAdmin2 && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>{mk.locModalLoadNextCitiesBtn || mk.locLoadMoreBtn}</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <p className="p-4 text-xs text-center text-slate-500 dark:text-slate-400">
                      {fmt(mk.locModalCountrySelectedHint || '{country}', {
                        country: browseCountry.country_name,
                      })}
                    </p>
                  )
                ) : loadingBrowseAdmin2 && browseAdmin2List.length === 0 ? (
                  <div className="p-4 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-500" />
                    <span>{mk.locModalLoadingCitiesDistrict || mk.locLoadingAdmin2}</span>
                  </div>
                ) : browseAdmin2List.length > 0 ? (
                  <>
                    {browseAdmin2List.map((city) => {
                      const isSelected =
                        draftSelection?.admin2Id === city.geoname_id ||
                        (draftSelection?.admin1Name === browseAdmin1.admin1_name &&
                          draftSelection?.admin2Name === city.admin2_name);
                      return (
                        <button
                          key={city.geoname_id}
                          type="button"
                          onClick={() => handleSelectBrowseCity(city)}
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-start flex items-center justify-between gap-2 hover:bg-cyan-500/10 active:bg-cyan-500/15 transition"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                            <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {city.admin2_name}
                            </span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-cyan-500 shrink-0" />}
                        </button>
                      );
                    })}
                    {browseAdmin2HasMore && (
                      <button
                        type="button"
                        disabled={loadingBrowseAdmin2}
                        onClick={() => void handleLoadMoreBrowseCities()}
                        className="w-full min-h-[44px] px-3.5 py-2 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/10 flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {loadingBrowseAdmin2 && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>{mk.locModalLoadNextCitiesBtn || mk.locLoadMoreBtn}</span>
                      </button>
                    )}
                  </>
                ) : (
                  <p className="p-4 text-xs text-center text-slate-500 dark:text-slate-400">
                    {fmt(mk.locModalRegionSelectedHint || '{region}', {
                      region: browseAdmin1.admin1_name,
                    })}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Small Interactive Leaflet Map */}
          <div className="relative w-full h-40 sm:h-48 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/15 bg-slate-900">
            <div ref={mapElRef} className="w-full h-full z-0" />
          </div>

          {/* Radius Slider (Default 72 km in feed mode) */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {mk.locModalCustomRadiusLabel || mk.locDistanceFilterLabel}
              </span>
              <span className="font-bold tabular-nums text-cyan-600 dark:text-cyan-300">
                {draftRadiusKm} km
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={250}
              step={1}
              value={draftRadiusKm}
              onChange={(e) => setDraftRadiusKm(Number(e.target.value))}
              aria-label={mk.locModalRadiusAria || mk.locDistanceFilterLabel}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>5 km</span>
              <span>72 km</span>
              <span>250 km</span>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="shrink-0 p-4 border-t border-slate-200 dark:border-white/10 bg-transparent jivlaw-transparent-bar">
          <button
            type="button"
            onClick={() =>
              onApply({
                label: draftLabel,
                selection: draftSelection,
                coords: draftCoords,
                radiusKm: draftRadiusKm,
                currency: draftCurrency,
              })
            }
            className="w-full min-h-[48px] rounded-2xl crystal-btn text-sm font-bold text-slate-950 active:scale-[0.99] transition"
          >
            {mk.locModalApplyBtn || t.common.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ApproximateAreaMapProps {
  listingId: string;
  latitude?: number | null;
  longitude?: number | null;
  locationLabel: string;
}

export const ApproximateAreaMap: React.FC<ApproximateAreaMapProps> = ({
  listingId,
  latitude,
  longitude,
  locationLabel,
}) => {
  const { t, fmt } = useI18n();
  const mk = { ...en.market!, ...(t.market || {}) } as Required<NonNullable<typeof t.market>>;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [resolvedCenter, setResolvedCenter] = useState<GeoCoords>(() => {
    if (typeof latitude === 'number' && typeof longitude === 'number' && Number.isFinite(latitude) && Number.isFinite(longitude)) {
      return getApproximateCircleCenter(latitude, longitude, listingId);
    }
    const textCoords = lookupFallbackCoordsByText(locationLabel) || DEFAULT_JAKARTA_COORDS;
    return getApproximateCircleCenter(textCoords.lat, textCoords.lng, listingId);
  });

  useEffect(() => {
    if (typeof latitude === 'number' && typeof longitude === 'number' && Number.isFinite(latitude) && Number.isFinite(longitude)) {
      setResolvedCenter(getApproximateCircleCenter(latitude, longitude, listingId));
      return;
    }
    const fallback = lookupFallbackCoordsByText(locationLabel);
    if (fallback) {
      setResolvedCenter(getApproximateCircleCenter(fallback.lat, fallback.lng, listingId));
      return;
    }
    let cancelled = false;
    void geocodeMarketLocationText(locationLabel).then((geo) => {
      if (cancelled || !geo) return;
      setResolvedCenter(getApproximateCircleCenter(geo.lat, geo.lng, listingId));
    });
    return () => {
      cancelled = true;
    };
  }, [listingId, latitude, longitude, locationLabel]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(el, {
      center: [resolvedCenter.lat, resolvedCenter.lng],
      zoom: 12,
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 15,
    }).addTo(map);

    // Only approximate circle area — never a pin on seller's house
    L.circle([resolvedCenter.lat, resolvedCenter.lng], {
      radius: 2300,
      color: '#22d3ee',
      weight: 2,
      fillColor: '#38bdf8',
      fillOpacity: 0.24,
    }).addTo(map);

    mapRef.current = map;
    window.setTimeout(() => {
      map.invalidateSize();
    }, 60);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [resolvedCenter.lat, resolvedCenter.lng]);

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/12 bg-slate-100 dark:bg-slate-900">
      <div
        ref={containerRef}
        className="w-full h-40 pointer-events-none select-none z-0"
        aria-label={fmt(mk.detailApproxLocationMapAria || '{label}', { label: locationLabel })}
      />
      <div className="px-3.5 py-2.5 bg-white dark:bg-slate-900/90 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
          {locationLabel}
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          {mk.detailApproxLocationTag || mk.locationHeading}
        </span>
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Globe,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  EMPTY_MARKET_LOCATION_FILTER,
  fetchMarketAdmin1ByCountry,
  fetchMarketAdmin2Page,
  fetchMarketCountries,
  searchMarketLocationsAutocomplete,
  type MarketLocationAutocompleteItem,
  type MarketLocationFilterState,
  type MarketLocationSelection,
  type SupabaseAdmin1,
  type SupabaseAdmin2,
  type SupabaseCountry,
} from '../lib/marketLocations';
import { DEFAULT_JAKARTA_COORDS, type RadiusFilterValue } from '../lib/marketMap';
import { useI18n } from '../i18n';

interface MarketFormLocationPickerProps {
  value: MarketLocationSelection | null;
  onChange: (next: MarketLocationSelection | null) => void;
  required?: boolean;
}

export const MarketFormLocationPicker: React.FC<MarketFormLocationPickerProps> = ({
  value,
  onChange,
  required = true,
}) => {
  const { t, fmt } = useI18n();
  const mk = t.market;
  const [countries, setCountries] = useState<SupabaseCountry[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(
    value?.countryCode || ''
  );

  const [admin1List, setAdmin1List] = useState<SupabaseAdmin1[]>([]);
  const [loadingAdmin1, setLoadingAdmin1] = useState(false);
  const [selectedAdmin1Id, setSelectedAdmin1Id] = useState<number | null>(
    value?.admin1Id ?? null
  );

  const [admin2List, setAdmin2List] = useState<SupabaseAdmin2[]>([]);
  const [admin2HasMore, setAdmin2HasMore] = useState(false);
  const [loadingAdmin2, setLoadingAdmin2] = useState(false);
  const [admin2Search, setAdmin2Search] = useState('');
  const [selectedAdmin2Id, setSelectedAdmin2Id] = useState<number | null>(
    value?.admin2Id ?? null
  );

  // Direct Autocomplete search
  const [autoQuery, setAutoQuery] = useState('');
  const [autoResults, setAutoResults] = useState<MarketLocationAutocompleteItem[]>([]);
  const [autoHasMore, setAutoHasMore] = useState(false);
  const [autoLoading, setAutoLoading] = useState(false);
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoSearched, setAutoSearched] = useState(false);

  const autoReqIdRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Load countries from Supabase on mount
  useEffect(() => {
    let cancelled = false;
    setLoadingCountries(true);
    void fetchMarketCountries().then((rows) => {
      if (cancelled) return;
      setCountries(rows);
      setLoadingCountries(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync external value changes (e.g., opening Edit modal)
  useEffect(() => {
    setSelectedCountryCode(value?.countryCode || '');
    setSelectedAdmin1Id(value?.admin1Id ?? null);
    setSelectedAdmin2Id(value?.admin2Id ?? null);
  }, [value?.countryCode, value?.admin1Id, value?.admin2Id]);

  // Load Admin 1 whenever selectedCountryCode changes
  useEffect(() => {
    if (!selectedCountryCode) {
      setAdmin1List([]);
      return;
    }
    let cancelled = false;
    setLoadingAdmin1(true);
    void fetchMarketAdmin1ByCountry(selectedCountryCode).then((rows) => {
      if (cancelled) return;
      setAdmin1List(rows);
      setLoadingAdmin1(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedCountryCode]);

  const activeAdmin1 =
    admin1List.find((a) => Number(a.geoname_id) === selectedAdmin1Id) || null;

  // Load Admin 2 whenever country, admin1, or admin2Search changes
  useEffect(() => {
    if (!selectedCountryCode || (admin1List.length > 0 && !activeAdmin1)) {
      setAdmin2List([]);
      setAdmin2HasMore(false);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoadingAdmin2(true);
      void fetchMarketAdmin2Page({
        countryCode: selectedCountryCode,
        admin1: activeAdmin1,
        search: admin2Search,
        offset: 0,
        limit: 40,
      }).then((res) => {
        if (cancelled) return;
        setAdmin2List(res.items);
        setAdmin2HasMore(res.hasMore);
        setLoadingAdmin2(false);
      });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selectedCountryCode, admin1List.length, activeAdmin1, admin2Search]);

  const handleLoadMoreAdmin2 = () => {
    if (!selectedCountryCode || loadingAdmin2 || !admin2HasMore) return;
    setLoadingAdmin2(true);
    void fetchMarketAdmin2Page({
      countryCode: selectedCountryCode,
      admin1: activeAdmin1,
      search: admin2Search,
      offset: admin2List.length,
      limit: 40,
    }).then((res) => {
      setAdmin2List((prev) => [...prev, ...res.items]);
      setAdmin2HasMore(res.hasMore);
      setLoadingAdmin2(false);
    });
  };

  // Debounced direct autocomplete query against Supabase
  const runAutocompleteSearch = useCallback(async (q: string, offset = 0) => {
    const clean = q.trim();
    if (clean.length < 2) {
      setAutoResults([]);
      setAutoHasMore(false);
      setAutoSearched(false);
      setAutoLoading(false);
      return;
    }
    const reqId = ++autoReqIdRef.current;
    setAutoLoading(true);
    try {
      const res = await searchMarketLocationsAutocomplete(clean, {
        offset,
        limit: 15,
      });
      if (reqId !== autoReqIdRef.current) return;
      if (offset === 0) {
        setAutoResults(res.items);
      } else {
        setAutoResults((prev) => [...prev, ...res.items]);
      }
      setAutoHasMore(res.hasMore);
      setAutoSearched(true);
      setAutoOpen(true);
    } finally {
      if (reqId === autoReqIdRef.current) {
        setAutoLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const clean = autoQuery.trim();
    if (clean.length < 2) {
      setAutoResults([]);
      setAutoHasMore(false);
      setAutoSearched(false);
      return;
    }
    const timer = window.setTimeout(() => {
      void runAutocompleteSearch(clean, 0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [autoQuery, runAutocompleteSearch]);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const onPointerDown = (ev: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setAutoOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const handleSelectCountry = (cc: string) => {
    setSelectedCountryCode(cc);
    setSelectedAdmin1Id(null);
    setSelectedAdmin2Id(null);
    setAdmin2Search('');
    if (!cc) {
      onChange(null);
      return;
    }
    const country = countries.find((c) => c.country_code === cc);
    if (!country) return;
    onChange({
      countryId: Number(country.geoname_id),
      admin1Id: null,
      admin2Id: null,
      countryCode: country.country_code,
      countryName: country.country_name,
      admin1Name: null,
      admin2Name: null,
      formattedAddress: country.country_name,
    });
  };

  const handleSelectAdmin1 = (idStr: string) => {
    const country = countries.find((c) => c.country_code === selectedCountryCode) || null;
    if (!idStr) {
      setSelectedAdmin1Id(null);
      setSelectedAdmin2Id(null);
      if (country) {
        onChange({
          countryId: Number(country.geoname_id),
          admin1Id: null,
          admin2Id: null,
          countryCode: country.country_code,
          countryName: country.country_name,
          admin1Name: null,
          admin2Name: null,
          formattedAddress: country.country_name,
        });
      }
      return;
    }
    const numId = Number(idStr);
    const a1 = admin1List.find((a) => Number(a.geoname_id) === numId);
    if (!a1) return;
    setSelectedAdmin1Id(numId);
    setSelectedAdmin2Id(null);
    setAdmin2Search('');
    const parts = [a1.admin1_name, country?.country_name].filter(Boolean).join(', ');
    onChange({
      countryId: country ? Number(country.geoname_id) : value?.countryId ?? null,
      admin1Id: Number(a1.geoname_id),
      admin2Id: null,
      countryCode: a1.country_code,
      countryName: country?.country_name || value?.countryName || null,
      admin1Name: a1.admin1_name,
      admin2Name: null,
      formattedAddress: parts,
    });
  };

  const handleSelectAdmin2 = (idStr: string) => {
    const country = countries.find((c) => c.country_code === selectedCountryCode) || null;
    const a1 = activeAdmin1;
    if (!idStr) {
      setSelectedAdmin2Id(null);
      const parts = [a1?.admin1_name, country?.country_name].filter(Boolean).join(', ');
      if (parts) {
        onChange({
          countryId: country ? Number(country.geoname_id) : null,
          admin1Id: a1 ? Number(a1.geoname_id) : null,
          admin2Id: null,
          countryCode: selectedCountryCode || null,
          countryName: country?.country_name || null,
          admin1Name: a1?.admin1_name || null,
          admin2Name: null,
          formattedAddress: parts,
        });
      }
      return;
    }
    const numId = Number(idStr);
    const a2 = admin2List.find((item) => Number(item.geoname_id) === numId);
    if (!a2) return;
    setSelectedAdmin2Id(numId);
    const parts = [a2.admin2_name, a1?.admin1_name, country?.country_name]
      .filter(Boolean)
      .join(', ');
    onChange({
      countryId: country ? Number(country.geoname_id) : value?.countryId ?? null,
      admin1Id: a1 ? Number(a1.geoname_id) : value?.admin1Id ?? null,
      admin2Id: Number(a2.geoname_id),
      countryCode: a2.country_code,
      countryName: country?.country_name || value?.countryName || null,
      admin1Name: a1?.admin1_name || value?.admin1Name || null,
      admin2Name: a2.admin2_name,
      formattedAddress: parts,
    });
  };

  const handlePickAutocomplete = (item: MarketLocationAutocompleteItem) => {
    setSelectedCountryCode(item.selection.countryCode || '');
    setSelectedAdmin1Id(item.selection.admin1Id ?? null);
    setSelectedAdmin2Id(item.selection.admin2Id ?? null);
    setAutoQuery(item.formattedAddress);
    setAutoOpen(false);
    onChange(item.selection);
  };

  const levelBadgeLabel = (level: MarketLocationAutocompleteItem['level']) => {
    if (level === 'country') return mk?.locLevelCountry || 'Negara';
    if (level === 'admin1') return mk?.locLevelAdmin1 || 'Provinsi/Wilayah';
    return mk?.locLevelAdmin2 || 'Kabupaten/Kota';
  };

  return (
    <div
      ref={containerRef}
      className="rounded-2xl border border-cyan-400/25 bg-slate-50 dark:bg-slate-900/50 p-3.5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
          <span>{mk?.locHeading || 'Lokasi Barang (Database Lokasi)'}{required ? ' *' : ''}</span>
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              setSelectedCountryCode('');
              setSelectedAdmin1Id(null);
              setSelectedAdmin2Id(null);
              setAdmin2Search('');
              setAutoQuery('');
              setAutoResults([]);
              setAutoOpen(false);
              onChange(null);
            }}
            className="text-[11px] font-semibold text-rose-500 dark:text-rose-300 hover:underline"
          >
            {mk?.locResetBtn || 'Reset lokasi'}
          </button>
        )}
      </div>

      {/* Quick Direct Autocomplete Search */}
      <div className="relative">
        <div className="relative">
          <Search className="w-4 h-4 text-cyan-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={autoQuery}
            onFocus={() => {
              if (autoQuery.trim().length >= 2) setAutoOpen(true);
            }}
            onChange={(e) => {
              setAutoQuery(e.target.value);
              setAutoOpen(true);
            }}
            placeholder={
              mk?.locSearchPlaceholder ||
              'Ketik nama kota/kabupaten/provinsi (misal: Jakarta Timur, Bandung, Abu Dhabi)...'
            }
            aria-label={mk?.locSearchAria || 'Cari lokasi otomatis'}
            autoComplete="off"
            className="w-full min-h-[44px] pl-9 pr-9 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
          />
          {autoLoading ? (
            <Loader2 className="w-4 h-4 text-cyan-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
          ) : autoQuery ? (
            <button
              type="button"
              onClick={() => {
                setAutoQuery('');
                setAutoResults([]);
                setAutoSearched(false);
                setAutoOpen(false);
              }}
              aria-label={mk?.locClearSearchAria || 'Hapus pencarian lokasi'}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        {/* Autocomplete Results Dropdown */}
        {autoOpen && autoQuery.trim().length >= 2 && (
          <div
            role="listbox"
            aria-label={mk?.locResultsAria || 'Hasil pencarian lokasi'}
            className="mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl border border-cyan-400/35 bg-white dark:bg-slate-950 shadow-xl divide-y divide-slate-100 dark:divide-white/10 z-30"
          >
            {autoLoading && autoResults.length === 0 ? (
              <div className="p-3 text-xs text-slate-500 dark:text-slate-300 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                <span>{mk?.locSearchingDb || 'Mencari lokasi di database...'}</span>
              </div>
            ) : autoResults.length === 0 && autoSearched ? (
              <div className="p-3 text-xs text-amber-600 dark:text-amber-300">
                {fmt(
                  mk?.locNotFoundDb ||
                    'Lokasi "{query}" tidak ditemukan di database lokasi Supabase. Coba kata kunci lain atau pilih manual dari daftar Negara/Provinsi.',
                  { query: autoQuery.trim() }
                )}
              </div>
            ) : (
              <>
                {autoResults.map((item) => {
                  const isPicked =
                    value &&
                    ((item.selection.admin2Id && value.admin2Id === item.selection.admin2Id) ||
                      (!item.selection.admin2Id &&
                        item.selection.admin1Id &&
                        value.admin1Id === item.selection.admin1Id &&
                        !value.admin2Id) ||
                      (!item.selection.admin1Id &&
                        item.selection.countryId &&
                        value.countryId === item.selection.countryId &&
                        !value.admin1Id));
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handlePickAutocomplete(item)}
                      className="w-full px-3 py-2.5 text-left hover:bg-cyan-500/10 flex items-start justify-between gap-2 transition"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.primaryLabel}
                        </p>
                        {item.secondaryLabel && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-300 truncate">
                            {item.secondaryLabel}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-[10px] font-semibold text-cyan-600 dark:text-cyan-300">
                        {isPicked && <Check className="w-3 h-3" />}
                        {levelBadgeLabel(item.level)}
                      </span>
                    </button>
                  );
                })}
                {autoHasMore && (
                  <button
                    type="button"
                    disabled={autoLoading}
                    onClick={() => void runAutocompleteSearch(autoQuery.trim(), autoResults.length)}
                    className="w-full py-2.5 text-center text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/10 disabled:opacity-50"
                  >
                    {autoLoading
                      ? mk?.locLoadingShort || 'Memuat...'
                      : mk?.locLoadMoreResultsBtn || 'Muat hasil lokasi lainnya'}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Cascading Order: 1. Country -> 2. Admin 1 -> 3. Admin 2 */}
      <div className="grid grid-cols-1 gap-2.5">
        {/* 1. Negara (Country) */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {mk?.locStep1Label || '1. Negara (Country)'}
          </label>
          <select
            aria-label={mk?.locStep1Aria || 'Pilih Negara'}
            value={selectedCountryCode}
            disabled={loadingCountries}
            onChange={(e) => handleSelectCountry(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 disabled:opacity-60"
          >
            <option value="">
              {loadingCountries
                ? mk?.locLoadingCountries || 'Memuat daftar negara...'
                : mk?.locSelectCountryOpt || '-- Pilih Negara --'}
            </option>
            {selectedCountryCode &&
              !countries.some((c) => c.country_code === selectedCountryCode) &&
              value?.countryName && (
                <option value={selectedCountryCode}>
                  {value.countryName} ({selectedCountryCode})
                </option>
              )}
            {countries.map((c) => (
              <option key={c.geoname_id} value={c.country_code}>
                {c.country_name} ({c.country_code})
              </option>
            ))}
          </select>
        </div>

        {/* 2. Provinsi / Wilayah (Admin 1) */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            {mk?.locStep2Label || '2. Provinsi / Wilayah (Admin 1)'}
          </label>
          <select
            aria-label={mk?.locStep2Aria || 'Pilih Provinsi atau Wilayah'}
            value={selectedAdmin1Id !== null ? String(selectedAdmin1Id) : ''}
            disabled={!selectedCountryCode || loadingAdmin1 || admin1List.length === 0}
            onChange={(e) => handleSelectAdmin1(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 disabled:opacity-60"
          >
            <option value="">
              {loadingAdmin1
                ? mk?.locLoadingAdmin1 || 'Memuat provinsi/wilayah...'
                : !selectedCountryCode
                  ? mk?.locSelectCountryFirstOpt || '-- Pilih Negara lebih dulu --'
                  : admin1List.length === 0
                    ? mk?.locNoAdmin1Opt || '-- Tidak ada daftar Admin 1 untuk negara ini --'
                    : mk?.locSelectAdmin1Opt || '-- Pilih Provinsi / Wilayah --'}
            </option>
            {admin1List.map((a1) => (
              <option key={a1.geoname_id} value={String(a1.geoname_id)}>
                {a1.admin1_name}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Kabupaten / Kota (Admin 2) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {mk?.locStep3Label || '3. Kabupaten / Kota (Admin 2)'}
            </label>
            {loadingAdmin2 && (
              <span className="text-[10px] text-cyan-400 inline-flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                {mk?.locLoadingShort || 'Memuat...'}
              </span>
            )}
          </div>
          {selectedCountryCode && (activeAdmin1 || admin1List.length === 0) && (
            <input
              type="text"
              value={admin2Search}
              onChange={(e) => setAdmin2Search(e.target.value)}
              placeholder={mk?.locFilterAdmin2Placeholder || 'Saring kabupaten/kota...'}
              aria-label={mk?.locFilterAdmin2Aria || 'Saring Kabupaten atau Kota'}
              className="w-full min-h-[36px] px-3 mb-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-[11px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
          )}
          <div className="flex items-center gap-2">
            <select
              aria-label={mk?.locSelectAdmin2Aria || 'Pilih Kabupaten atau Kota'}
              value={selectedAdmin2Id !== null ? String(selectedAdmin2Id) : ''}
              disabled={
                !selectedCountryCode ||
                (admin1List.length > 0 && !activeAdmin1) ||
                loadingAdmin2
              }
              onChange={(e) => handleSelectAdmin2(e.target.value)}
              className="flex-1 min-h-[42px] px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 disabled:opacity-60"
            >
              <option value="">
                {!selectedCountryCode
                  ? mk?.locSelectCountryFirstOpt || '-- Pilih Negara lebih dulu --'
                  : admin1List.length > 0 && !activeAdmin1
                    ? mk?.locSelectAdmin1FirstOpt || '-- Pilih Provinsi/Wilayah lebih dulu --'
                    : loadingAdmin2
                      ? mk?.locLoadingAdmin2 || 'Memuat kabupaten/kota...'
                      : admin2List.length === 0
                        ? mk?.locNotFoundOpt || '-- Tidak ditemukan --'
                        : mk?.locSelectAdmin2Opt || '-- Pilih Kabupaten / Kota --'}
              </option>
              {selectedAdmin2Id !== null &&
                !admin2List.some((a2) => Number(a2.geoname_id) === selectedAdmin2Id) &&
                value?.admin2Name && (
                  <option value={String(selectedAdmin2Id)}>{value.admin2Name}</option>
                )}
              {admin2List.map((a2) => (
                <option key={a2.geoname_id} value={String(a2.geoname_id)}>
                  {a2.admin2_name}
                </option>
              ))}
            </select>
            {admin2HasMore && (
              <button
                type="button"
                disabled={loadingAdmin2}
                onClick={handleLoadMoreAdmin2}
                className="min-h-[42px] px-3 rounded-xl border border-cyan-400/40 bg-cyan-500/10 text-[11px] font-bold text-cyan-600 dark:text-cyan-300 shrink-0 disabled:opacity-50"
              >
                {mk?.locLoadMoreBtn || '+ Muat lagi'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Selected Location Preview & Privacy Notice */}
      {value?.formattedAddress ? (
        <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-2.5 space-y-1">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-200">
                {mk?.locSelectedTitle || 'Lokasi terpilih untuk iklan:'}
              </p>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {value.formattedAddress}
              </p>
            </div>
          </div>
          <p className="text-[10px] text-slate-600 dark:text-slate-300 flex items-center gap-1">
            <Shield className="w-3 h-3 text-cyan-400 shrink-0" />
            <span>
              {mk?.locPrivacyNote ||
                'Privasi terjaga: hanya area kota/wilayah & negara yang tampil ke pembeli, tanpa alamat rumah atau titik GPS persis.'}
            </span>
          </p>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>
            {mk?.locGuideHint ||
              'Pilih lokasi dari pencarian otomatis atau urutan Negara → Provinsi → Kabupaten/Kota.'}
          </span>
        </p>
      )}
    </div>
  );
};

interface MarketLocationFilterBarProps {
  value: MarketLocationFilterState;
  onChange: (next: MarketLocationFilterState) => void;
  showDistanceFilter?: boolean;
}

export const MarketLocationFilterBar: React.FC<MarketLocationFilterBarProps> = ({
  value,
  onChange,
  showDistanceFilter = true,
}) => {
  const { t, fmt } = useI18n();
  const mk = t.market;
  const [expanded, setExpanded] = useState(false);
  const [countries, setCountries] = useState<SupabaseCountry[]>([]);
  const [admin1List, setAdmin1List] = useState<SupabaseAdmin1[]>([]);
  const [admin2List, setAdmin2List] = useState<SupabaseAdmin2[]>([]);
  const [loadingAdmin1, setLoadingAdmin1] = useState(false);
  const [loadingAdmin2, setLoadingAdmin2] = useState(false);

  const [quickQuery, setQuickQuery] = useState('');
  const [quickResults, setQuickResults] = useState<MarketLocationAutocompleteItem[]>([]);
  const [quickLoading, setQuickLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const reqIdRef = useRef(0);

  useEffect(() => {
    void fetchMarketCountries().then(setCountries);
  }, []);

  useEffect(() => {
    if (!value.countryCode) {
      setAdmin1List([]);
      return;
    }
    let cancelled = false;
    setLoadingAdmin1(true);
    void fetchMarketAdmin1ByCountry(value.countryCode).then((rows) => {
      if (cancelled) return;
      setAdmin1List(rows);
      setLoadingAdmin1(false);
    });
    return () => {
      cancelled = true;
    };
  }, [value.countryCode]);

  const activeAdmin1 =
    admin1List.find((a) => Number(a.geoname_id) === value.admin1Id) || null;

  useEffect(() => {
    if (!value.countryCode || !activeAdmin1) {
      setAdmin2List([]);
      return;
    }
    let cancelled = false;
    setLoadingAdmin2(true);
    void fetchMarketAdmin2Page({
      countryCode: value.countryCode,
      admin1: activeAdmin1,
      offset: 0,
      limit: 100,
    }).then((res) => {
      if (cancelled) return;
      setAdmin2List(res.items);
      setLoadingAdmin2(false);
    });
    return () => {
      cancelled = true;
    };
  }, [value.countryCode, activeAdmin1]);

  useEffect(() => {
    const clean = quickQuery.trim();
    if (clean.length < 2) {
      setQuickResults([]);
      return;
    }
    const id = ++reqIdRef.current;
    const timer = window.setTimeout(() => {
      setQuickLoading(true);
      void searchMarketLocationsAutocomplete(clean, { limit: 10 }).then((res) => {
        if (id !== reqIdRef.current) return;
        setQuickResults(res.items);
        setQuickLoading(false);
      });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [quickQuery]);

  const hasActiveFilter =
    Boolean(value.countryCode || value.countryId || value.admin1Id || value.admin2Id) ||
    value.radiusKm !== 'all';

  const activeSummary = [
    value.admin2Name,
    value.admin1Name,
    value.countryName,
    value.radiusKm !== 'all' ? `≤ ${value.radiusKm} km` : null,
  ]
    .filter(Boolean)
    .join(', ');

  const handleRadiusSelect = (radiusKm: RadiusFilterValue) => {
    if (radiusKm === 'all') {
      onChange({ ...value, radiusKm: 'all' });
      return;
    }
    if (value.referenceCoords) {
      onChange({ ...value, radiusKm });
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setGpsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsLoading(false);
          onChange({
            ...value,
            radiusKm,
            referenceCoords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          });
        },
        () => {
          setGpsLoading(false);
          onChange({
            ...value,
            radiusKm,
            referenceCoords: DEFAULT_JAKARTA_COORDS,
          });
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
      );
    } else {
      onChange({
        ...value,
        radiusKm,
        referenceCoords: DEFAULT_JAKARTA_COORDS,
      });
    }
  };

  return (
    <div className="mt-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className={`flex-1 min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition ${
            hasActiveFilter
              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-700 dark:text-cyan-200'
              : 'border-slate-200 dark:border-white/12 bg-slate-100/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span className="truncate">
              {activeSummary
                ? `${mk?.locFilterActivePrefix || 'Lokasi:'} ${activeSummary}`
                : mk?.locFilterAllLabel || 'Filter Lokasi (Semua Wilayah)'}
            </span>
          </span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => {
              setQuickQuery('');
              setQuickResults([]);
              onChange(EMPTY_MARKET_LOCATION_FILTER);
            }}
            className="min-h-[38px] px-3 rounded-xl border border-rose-400/35 bg-rose-500/10 text-xs font-bold text-rose-500 dark:text-rose-300 shrink-0"
          >
            {mk?.locResetShortBtn || 'Reset'}
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-2 rounded-2xl border border-slate-200 dark:border-white/15 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2.5 shadow-lg">
          {/* Quick Autocomplete Filter */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-cyan-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={
                mk?.locQuickSearchPlaceholder ||
                'Cari lokasi cepat (misal: Jakarta Timur, Bandung, Abu Dhabi)...'
              }
              aria-label={mk?.locQuickSearchAria || 'Filter lokasi otomatis'}
              className="w-full min-h-[38px] pl-8 pr-8 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
            {quickLoading && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400 absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          {quickQuery.trim().length >= 2 && (
            <div className="max-h-40 overflow-y-auto rounded-xl border border-cyan-400/25 bg-slate-50 dark:bg-slate-950 divide-y divide-slate-200 dark:divide-white/10">
              {quickResults.length === 0 && !quickLoading ? (
                <p className="p-2.5 text-[11px] text-amber-600 dark:text-amber-300">
                  {fmt(mk?.locQuickNotFound || 'Lokasi "{query}" tidak ditemukan.', {
                    query: quickQuery.trim(),
                  })}
                </p>
              ) : (
                quickResults.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setQuickQuery('');
                      setQuickResults([]);
                      onChange({
                        ...value,
                        countryId: item.selection.countryId,
                        countryCode: item.selection.countryCode,
                        countryName: item.selection.countryName,
                        admin1Id: item.selection.admin1Id,
                        admin1FullCode: null,
                        admin1Name: item.selection.admin1Name,
                        admin2Id: item.selection.admin2Id,
                        admin2Name: item.selection.admin2Name,
                      });
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-cyan-500/10 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.primaryLabel}
                      </p>
                      {item.secondaryLabel && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {item.secondaryLabel}
                        </p>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Cascading Filter Dropdowns: Country -> Admin 1 -> Admin 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                {mk?.locFilterCountryLabel || 'Negara'}
              </label>
              <select
                aria-label={mk?.locFilterCountryAria || 'Filter Negara'}
                value={value.countryCode || ''}
                onChange={(e) => {
                  const cc = e.target.value;
                  if (!cc) {
                    onChange({
                      ...value,
                      countryId: null,
                      countryCode: null,
                      countryName: null,
                      admin1Id: null,
                      admin1FullCode: null,
                      admin1Name: null,
                      admin2Id: null,
                      admin2Name: null,
                    });
                    return;
                  }
                  const c = countries.find((x) => x.country_code === cc);
                  onChange({
                    ...value,
                    countryId: c ? Number(c.geoname_id) : null,
                    countryCode: cc,
                    countryName: c?.country_name || cc,
                    admin1Id: null,
                    admin1FullCode: null,
                    admin1Name: null,
                    admin2Id: null,
                    admin2Name: null,
                  });
                }}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              >
                <option value="">{mk?.locAllCountriesOpt || 'Semua Negara'}</option>
                {value.countryCode &&
                  !countries.some((c) => c.country_code === value.countryCode) &&
                  value.countryName && (
                    <option value={value.countryCode}>{value.countryName}</option>
                  )}
                {countries.map((c) => (
                  <option key={c.geoname_id} value={c.country_code}>
                    {c.country_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                {mk?.locFilterAdmin1Label || 'Provinsi / Wilayah'}
              </label>
              <select
                aria-label={mk?.locFilterAdmin1Aria || 'Filter Provinsi atau Wilayah'}
                value={value.admin1Id !== null ? String(value.admin1Id) : ''}
                disabled={!value.countryCode || loadingAdmin1}
                onChange={(e) => {
                  const idStr = e.target.value;
                  if (!idStr) {
                    onChange({
                      ...value,
                      admin1Id: null,
                      admin1FullCode: null,
                      admin1Name: null,
                      admin2Id: null,
                      admin2Name: null,
                    });
                    return;
                  }
                  const a1 = admin1List.find((x) => String(x.geoname_id) === idStr);
                  onChange({
                    ...value,
                    admin1Id: a1 ? Number(a1.geoname_id) : Number(idStr),
                    admin1FullCode: a1?.full_code || null,
                    admin1Name: a1?.admin1_name || null,
                    admin2Id: null,
                    admin2Name: null,
                  });
                }}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white disabled:opacity-55"
              >
                <option value="">
                  {loadingAdmin1
                    ? mk?.locLoadingShort || 'Memuat...'
                    : mk?.locAllAdmin1Opt || 'Semua Provinsi/Wilayah'}
                </option>
                {admin1List.map((a1) => (
                  <option key={a1.geoname_id} value={String(a1.geoname_id)}>
                    {a1.admin1_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                {mk?.locFilterAdmin2Label || 'Kabupaten / Kota'}
              </label>
              <select
                aria-label={mk?.locFilterBarAdmin2Aria || 'Filter Kabupaten atau Kota'}
                value={value.admin2Id !== null ? String(value.admin2Id) : ''}
                disabled={!value.admin1Id || loadingAdmin2}
                onChange={(e) => {
                  const idStr = e.target.value;
                  if (!idStr) {
                    onChange({
                      ...value,
                      admin2Id: null,
                      admin2Name: null,
                    });
                    return;
                  }
                  const a2 = admin2List.find((x) => String(x.geoname_id) === idStr);
                  onChange({
                    ...value,
                    admin2Id: a2 ? Number(a2.geoname_id) : Number(idStr),
                    admin2Name: a2?.admin2_name || null,
                  });
                }}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white disabled:opacity-55"
              >
                <option value="">
                  {loadingAdmin2
                    ? mk?.locLoadingShort || 'Memuat...'
                    : mk?.locAllAdmin2Opt || 'Semua Kabupaten/Kota'}
                </option>
                {value.admin2Id !== null &&
                  !admin2List.some((a2) => Number(a2.geoname_id) === value.admin2Id) &&
                  value.admin2Name && (
                    <option value={String(value.admin2Id)}>{value.admin2Name}</option>
                  )}
                {admin2List.map((a2) => (
                  <option key={a2.geoname_id} value={String(a2.geoname_id)}>
                    {a2.admin2_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Distance Filter (Semua | 5 km | 10 km | 20 km) */}
          {showDistanceFilter && (
            <div className="pt-1 border-t border-slate-200 dark:border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                <span className="font-semibold flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-cyan-500" />
                  {mk?.locDistanceFilterLabel || 'Jarak (bila koordinat tersedia)'}
                </span>
                {gpsLoading && (
                  <span className="text-[10px] text-cyan-400 inline-flex items-center gap-1">
                    <LocateFixed className="w-3 h-3 animate-pulse" />
                    {mk?.locGettingGps || 'Mengambil GPS...'}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['all', 5, 10, 20] as RadiusFilterValue[]).map((rad) => {
                  const active = value.radiusKm === rad;
                  return (
                    <button
                      key={String(rad)}
                      type="button"
                      onClick={() => handleRadiusSelect(rad)}
                      className={`min-h-[36px] rounded-xl text-xs font-bold border transition ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200'
                          : 'border-slate-200 dark:border-white/12 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {rad === 'all' ? mk?.locRadiusAllOpt || 'Semua' : `${rad} km`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import { supabase } from './supabase';
import {
  DEFAULT_JAKARTA_COORDS,
  hasValidCoordinates,
  haversineDistanceKm,
  type GeoCoords,
  type RadiusFilterValue,
} from './marketMap';
import type { MarketListing } from '../types/jivlaw';

export interface SupabaseCountry {
  geoname_id: number;
  country_code: string;
  country_name: string;
  ascii_name?: string | null;
  population?: number | null;
}

export interface SupabaseAdmin1 {
  geoname_id: number;
  full_code: string;
  country_code: string;
  admin1_code: string;
  admin1_name: string;
  ascii_name?: string | null;
}

export interface SupabaseAdmin2 {
  geoname_id: number;
  full_code: string;
  country_code: string;
  admin1_code: string;
  admin2_code: string;
  admin2_name: string;
  ascii_name?: string | null;
  admin1_geoname_id?: number | null;
}

export interface MarketLocationSelection {
  countryId: number | null;
  admin1Id: number | null;
  admin2Id: number | null;
  countryCode: string | null;
  countryName: string | null;
  admin1Name: string | null;
  admin2Name: string | null;
  formattedAddress: string;
}

export interface MarketLocationAutocompleteItem {
  key: string;
  level: 'country' | 'admin1' | 'admin2';
  primaryLabel: string;
  secondaryLabel: string;
  formattedAddress: string;
  selection: MarketLocationSelection;
}

export interface MarketLocationFilterState {
  countryId: number | null;
  countryCode: string | null;
  countryName: string | null;
  admin1Id: number | null;
  admin1FullCode: string | null;
  admin1Name: string | null;
  admin2Id: number | null;
  admin2Name: string | null;
  radiusKm: RadiusFilterValue;
  referenceCoords: GeoCoords | null;
}

export const EMPTY_MARKET_LOCATION_FILTER: MarketLocationFilterState = {
  countryId: null,
  countryCode: null,
  countryName: null,
  admin1Id: null,
  admin1FullCode: null,
  admin1Name: null,
  admin2Id: null,
  admin2Name: null,
  radiusKm: 'all',
  referenceCoords: null,
};

/**
 * Sanitizes free-text user input before embedding inside PostgREST `.or` / `.ilike` filter expressions
 * so commas, parentheses, wildcards, or operator characters cannot alter query structure.
 */
export function sanitizePostgrestQueryTerm(raw: string): string {
  return String(raw || '')
    .replace(/[%_(),.*"\\;]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

const REGION_DISPLAY_EN =
  typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

export function resolveCountryDisplayName(
  countryCode?: string | null,
  countriesMap?: Map<string, SupabaseCountry>
): string {
  const cc = String(countryCode || '').trim().toUpperCase();
  if (!cc) return '';
  const fromTable = countriesMap?.get(cc);
  if (fromTable?.country_name) return fromTable.country_name;
  try {
    const intlName = REGION_DISPLAY_EN?.of(cc);
    if (intlName && intlName !== cc) return intlName;
  } catch {
    // Ignore invalid region code
  }
  return cc;
}

let cachedCountries: SupabaseCountry[] | null = null;
let cachedCountriesPromise: Promise<SupabaseCountry[]> | null = null;
const cachedAdmin1ByCountry = new Map<string, SupabaseAdmin1[]>();
const cachedMarketColumnsPromise: { current: Promise<Set<string> | null> | null } = {
  current: null,
};

const KNOWN_SAFE_CORE_MARKET_COLS = new Set([
  'id',
  'title',
  'description',
  'price',
  'latitude',
  'longitude',
  'is_active',
  'created_at',
  'image_url',
  'condition',
  'location_text',
]);

/**
 * Inspects OpenAPI schema from Supabase REST (same origin/url used by client) once to learn
 * exact columns present on `market_listings` so insert/update payloads include structured
 * location columns when migrated and never trigger HTTP 400 on unmigrated columns.
 */
export async function getLiveMarketListingsColumns(): Promise<Set<string>> {
  if (cachedMarketColumnsPromise.current) {
    const resolved = await cachedMarketColumnsPromise.current;
    if (resolved) return resolved;
  }

  const probe = async (): Promise<Set<string> | null> => {
    const baseUrl = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
    const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;
    if (!baseUrl || !anonKey) return null;

    try {
      const cleanBase = baseUrl.replace(/\/+$/, '');
      const res = await fetch(`${cleanBase}/rest/v1/`, {
        headers: {
          apikey: anonKey,
          Accept: 'application/openapi+json',
        },
      });
      if (!res.ok) return null;
      const doc = (await res.json()) as {
        definitions?: Record<string, { properties?: Record<string, unknown> }>;
      };
      const props = doc?.definitions?.market_listings?.properties;
      if (props && typeof props === 'object') {
        const cols = new Set(Object.keys(props));
        if (cols.size > 0) return cols;
      }
    } catch {
      // Fall through to row key inspection
    }

    if (supabase) {
      try {
        const { data } = await supabase.from('market_listings').select('*').limit(1);
        if (Array.isArray(data) && data.length > 0 && data[0] && typeof data[0] === 'object') {
          return new Set(Object.keys(data[0] as Record<string, unknown>));
        }
      } catch {
        // Ignore
      }
    }
    return null;
  };

  cachedMarketColumnsPromise.current = probe();
  const result = await cachedMarketColumnsPromise.current;
  return result || new Set(KNOWN_SAFE_CORE_MARKET_COLS);
}

export const MARKET_COUNTRY_ALIAS_LABELS: Record<string, string> = {
  AE: 'Uni Emirat Arab',
  SA: 'Arab Saudi',
  ID: 'Indonesia',
  SG: 'Singapura',
  JP: 'Jepang',
  KR: 'Korea Selatan',
  CN: 'Tiongkok',
  US: 'Amerika Serikat',
  GB: 'Inggris',
  DE: 'Jerman',
  NL: 'Belanda',
  FR: 'Prancis',
  IT: 'Italia',
  PL: 'Polandia',
  TR: 'Turki',
  EG: 'Mesir',
  PH: 'Filipina',
  KH: 'Kamboja',
};

export async function fetchMarketCountries(): Promise<SupabaseCountry[]> {
  if (cachedCountries) return cachedCountries;
  if (cachedCountriesPromise) return cachedCountriesPromise;

  cachedCountriesPromise = (async () => {
    try {
      // 1. Prefer backend proxy reading full country_info (251 countries) + countries
      try {
        const res = await fetch('/api/market/locations/countries');
        if (res.ok) {
          const payload = (await res.json()) as { countries?: SupabaseCountry[] };
          if (Array.isArray(payload.countries) && payload.countries.length > 0) {
            const rows = payload.countries.map((c) => ({
              ...c,
              geoname_id: Number(c.geoname_id) || 0,
              country_code: String(c.country_code || '').toUpperCase(),
            }));
            cachedCountries = rows;
            return rows;
          }
        }
      } catch {
        // Fall through to direct Supabase query
      }

      if (!supabase) return [];

      const [ciRes, cRes] = await Promise.all([
        supabase
          .from('country_info')
          .select('iso,country,geonameid,population')
          .order('country', { ascending: true })
          .limit(500),
        supabase
          .from('countries')
          .select('geoname_id,country_code,country_name,ascii_name,population')
          .order('country_name', { ascending: true })
          .limit(500),
      ]);

      const byCode = new Map<string, SupabaseCountry>();
      if (Array.isArray(ciRes.data)) {
        for (const r of ciRes.data as { iso: string; country: string; geonameid: number; population?: number | null }[]) {
          const cc = String(r.iso || '').trim().toUpperCase();
          const name = String(r.country || '').trim();
          if (!cc || !name) continue;
          byCode.set(cc, {
            geoname_id: Number(r.geonameid) || 0,
            country_code: cc,
            country_name: name,
            ascii_name: name,
            population: r.population ?? null,
          });
        }
      }
      if (Array.isArray(cRes.data)) {
        for (const c of cRes.data as SupabaseCountry[]) {
          const cc = String(c.country_code || '').trim().toUpperCase();
          if (!cc) continue;
          if (!byCode.has(cc)) {
            byCode.set(cc, {
              ...c,
              geoname_id: Number(c.geoname_id) || 0,
              country_code: cc,
            });
          }
        }
      }

      const rows = Array.from(byCode.values()).sort((a, b) =>
        a.country_name.localeCompare(b.country_name, 'en', { sensitivity: 'base' })
      );
      if (rows.length > 0) {
        cachedCountries = rows;
      }
      return rows;
    } finally {
      cachedCountriesPromise = null;
    }
  })();

  return cachedCountriesPromise;
}

export async function fetchMarketAdmin1ByCountry(countryCode: string): Promise<SupabaseAdmin1[]> {
  const cc = String(countryCode || '').trim().toUpperCase();
  if (!cc) return [];
  const cached = cachedAdmin1ByCountry.get(cc);
  if (cached) return cached;

  // 1. Backend proxy merges admin1 + admin1_provinces (while keeping 'ID' strictly on admin1)
  try {
    const res = await fetch(`/api/market/locations/admin1?countryCode=${encodeURIComponent(cc)}`);
    if (res.ok) {
      const payload = (await res.json()) as { items?: SupabaseAdmin1[] };
      if (Array.isArray(payload.items)) {
        const rows = payload.items.map((a) => ({
          ...a,
          geoname_id: Number(a.geoname_id) || 0,
          country_code: String(a.country_code || cc).toUpperCase(),
        }));
        cachedAdmin1ByCountry.set(cc, rows);
        return rows;
      }
    }
  } catch {
    // Fall through to direct Supabase query
  }

  if (!supabase) return [];

  const { data, error } = await supabase
    .from('admin1')
    .select('geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name')
    .eq('country_code', cc)
    .order('admin1_name', { ascending: true })
    .limit(500);

  if (error || !Array.isArray(data)) return [];
  const rows = (data as SupabaseAdmin1[]).map((a) => ({
    ...a,
    geoname_id: Number(a.geoname_id),
    country_code: String(a.country_code || '').toUpperCase(),
  }));
  cachedAdmin1ByCountry.set(cc, rows);
  return rows;
}

function buildAdmin1MatchFilter(admin1: SupabaseAdmin1): string {
  const cc = sanitizePostgrestQueryTerm(admin1.country_code).toUpperCase();
  const fullCode = sanitizePostgrestQueryTerm(admin1.full_code);
  const rawCode = sanitizePostgrestQueryTerm(admin1.admin1_code);
  const unpaddedCode = rawCode.replace(/^0+/, '') || rawCode;
  const parts: string[] = [`admin1_geoname_id.eq.${Number(admin1.geoname_id)}`];
  if (fullCode) {
    parts.push(`full_code.like.${fullCode}.*`);
  }
  if (cc && rawCode) {
    const codeVariants = Array.from(new Set([rawCode, unpaddedCode].filter(Boolean)));
    parts.push(`and(country_code.eq.${cc},admin1_code.in.(${codeVariants.join(',')}))`);
  }
  return parts.join(',');
}

export async function fetchMarketAdmin2Page(options: {
  countryCode?: string | null;
  admin1?: SupabaseAdmin1 | null;
  search?: string;
  offset?: number;
  limit?: number;
}): Promise<{ items: SupabaseAdmin2[]; hasMore: boolean }> {
  const limit = Math.max(1, Math.min(1000, options.limit ?? 200));
  const offset = Math.max(0, options.offset ?? 0);
  const cc = options.countryCode ? String(options.countryCode).trim().toUpperCase() : '';
  const term = sanitizePostgrestQueryTerm(options.search || '');

  // 1. Try backend proxy first
  try {
    const params = new URLSearchParams();
    if (cc) params.set('countryCode', cc);
    if (options.admin1) {
      if (options.admin1.geoname_id) params.set('admin1GeonameId', String(options.admin1.geoname_id));
      if (options.admin1.full_code) params.set('fullCode', options.admin1.full_code);
      if (options.admin1.admin1_code) params.set('admin1Code', options.admin1.admin1_code);
    }
    if (term) params.set('search', term);
    params.set('offset', String(offset));
    params.set('limit', String(limit));

    const res = await fetch(`/api/market/locations/admin2?${params.toString()}`);
    if (res.ok) {
      const payload = (await res.json()) as { items?: SupabaseAdmin2[]; hasMore?: boolean };
      if (Array.isArray(payload.items)) {
        return {
          items: payload.items.map((item) => ({
            ...item,
            geoname_id: Number(item.geoname_id),
            admin1_geoname_id:
              item.admin1_geoname_id !== null && item.admin1_geoname_id !== undefined
                ? Number(item.admin1_geoname_id)
                : null,
            country_code: String(item.country_code || '').toUpperCase(),
          })),
          hasMore: Boolean(payload.hasMore),
        };
      }
    }
  } catch {
    // Fall through to direct Supabase query
  }

  if (!supabase) return { items: [], hasMore: false };

  let query = supabase
    .from('admin2')
    .select(
      'geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,ascii_name,admin1_geoname_id'
    );

  if (options.admin1) {
    query = query.or(buildAdmin1MatchFilter(options.admin1));
  } else if (cc) {
    query = query.eq('country_code', cc);
  }

  if (term) {
    query = query.or(`admin2_name.ilike.*${term}*,ascii_name.ilike.*${term}*`);
  }

  const { data, error } = await query
    .order('admin2_name', { ascending: true })
    .range(offset, offset + limit);

  if (error || !Array.isArray(data)) {
    return { items: [], hasMore: false };
  }

  const rows = (data as SupabaseAdmin2[]).map((item) => ({
    ...item,
    geoname_id: Number(item.geoname_id),
    admin1_geoname_id:
      item.admin1_geoname_id !== null && item.admin1_geoname_id !== undefined
        ? Number(item.admin1_geoname_id)
        : null,
    country_code: String(item.country_code || '').toUpperCase(),
  }));

  const hasMore = rows.length > limit;
  return {
    items: hasMore ? rows.slice(0, limit) : rows,
    hasMore,
  };
}

function deriveAdmin1FullCode(row: SupabaseAdmin2): string {
  const parts = String(row.full_code || '').split('.');
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return `${parts[0].toUpperCase()}.${parts[1]}`;
  }
  const cc = String(row.country_code || '').toUpperCase();
  const code = String(row.admin1_code || '').trim();
  const padded = /^\d+$/.test(code) ? code.padStart(2, '0') : code;
  return cc && padded ? `${cc}.${padded}` : '';
}

function formatAddressParts(parts: (string | null | undefined)[]): string {
  return parts
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean)
    .join(', ');
}

function scoreLocationMatch(text: string, query: string): number {
  const lower = text.toLowerCase();
  const q = query.toLowerCase();
  if (lower === q) return 0;
  if (lower.startsWith(q)) return 1;
  if (lower.includes(` ${q}`)) return 2;
  return 3;
}

interface LocationAliasRule {
  countryCode?: string;
  countryDisplay?: string;
  searchTerms: string[];
  featuredCities?: string[];
}

const LOCATION_ALIAS_RULES: { keys: string[]; rule: LocationAliasRule }[] = [
  {
    keys: ['arab saudi', 'saudi', 'ksa'],
    rule: {
      countryCode: 'SA',
      countryDisplay: 'Arab Saudi',
      searchTerms: ['Saudi Arabia', 'Riyadh', 'Jeddah', 'Mecca', 'Medina'],
      featuredCities: ['Riyadh', 'Jeddah', 'Mecca', 'Medina'],
    },
  },
  {
    keys: ['mekkah', 'mekah', 'makkah'],
    rule: { countryCode: 'SA', searchTerms: ['Mecca', 'Makkah'] },
  },
  {
    keys: ['madinah', 'medinah'],
    rule: { countryCode: 'SA', searchTerms: ['Medina', 'Al Madinah'] },
  },
  {
    keys: ['uni emirat arab', 'emirat arab', 'uea'],
    rule: {
      countryCode: 'AE',
      countryDisplay: 'Uni Emirat Arab',
      searchTerms: ['United Arab Emirates', 'Dubai', 'Abu Dhabi'],
      featuredCities: ['Dubai', 'Abu Dhabi', 'Sharjah'],
    },
  },
  {
    keys: ['inggris', 'britania'],
    rule: {
      countryCode: 'GB',
      countryDisplay: 'Inggris',
      searchTerms: ['United Kingdom', 'London', 'Manchester'],
      featuredCities: ['London', 'Manchester', 'Birmingham'],
    },
  },
  {
    keys: ['amerika', 'amerika serikat', 'usa'],
    rule: {
      countryCode: 'US',
      countryDisplay: 'Amerika Serikat',
      searchTerms: ['United States', 'New York', 'Los Angeles'],
      featuredCities: ['New York', 'Los Angeles', 'Chicago'],
    },
  },
  {
    keys: ['jepang'],
    rule: {
      countryCode: 'JP',
      countryDisplay: 'Jepang',
      searchTerms: ['Japan', 'Tokyo', 'Osaka'],
      featuredCities: ['Tokyo', 'Osaka', 'Kyoto'],
    },
  },
  {
    keys: ['korea selatan', 'korsel'],
    rule: {
      countryCode: 'KR',
      countryDisplay: 'Korea Selatan',
      searchTerms: ['South Korea', 'Seoul', 'Busan'],
      featuredCities: ['Seoul', 'Busan', 'Incheon'],
    },
  },
  {
    keys: ['tiongkok', 'cina', 'china'],
    rule: {
      countryCode: 'CN',
      countryDisplay: 'Tiongkok',
      searchTerms: ['China', 'Beijing', 'Shanghai'],
      featuredCities: ['Beijing', 'Shanghai', 'Guangzhou'],
    },
  },
  {
    keys: ['belanda'],
    rule: {
      countryCode: 'NL',
      countryDisplay: 'Belanda',
      searchTerms: ['Netherlands', 'Amsterdam', 'Rotterdam'],
      featuredCities: ['Amsterdam', 'Rotterdam', 'Utrecht'],
    },
  },
  {
    keys: ['jerman'],
    rule: {
      countryCode: 'DE',
      countryDisplay: 'Jerman',
      searchTerms: ['Germany', 'Berlin', 'Munich'],
      featuredCities: ['Berlin', 'Munich', 'Hamburg'],
    },
  },
  {
    keys: ['polandia'],
    rule: {
      countryCode: 'PL',
      countryDisplay: 'Polandia',
      searchTerms: ['Poland', 'Warsaw', 'Krakow'],
      featuredCities: ['Warsaw', 'Krakow'],
    },
  },
  {
    keys: ['perancis', 'prancis'],
    rule: {
      countryCode: 'FR',
      countryDisplay: 'Prancis',
      searchTerms: ['France', 'Paris', 'Lyon'],
      featuredCities: ['Paris', 'Lyon', 'Marseille'],
    },
  },
  {
    keys: ['italia'],
    rule: {
      countryCode: 'IT',
      countryDisplay: 'Italia',
      searchTerms: ['Italy', 'Rome', 'Milan'],
      featuredCities: ['Rome', 'Milan', 'Naples'],
    },
  },
  {
    keys: ['singapura'],
    rule: {
      countryCode: 'SG',
      countryDisplay: 'Singapura',
      searchTerms: ['Singapore'],
      featuredCities: ['Singapore'],
    },
  },
  {
    keys: ['filipina'],
    rule: {
      countryCode: 'PH',
      countryDisplay: 'Filipina',
      searchTerms: ['Philippines', 'Manila', 'Cebu'],
      featuredCities: ['Manila', 'Quezon City', 'Cebu'],
    },
  },
  {
    keys: ['kamboja'],
    rule: {
      countryCode: 'KH',
      countryDisplay: 'Kamboja',
      searchTerms: ['Cambodia', 'Phnom Penh'],
      featuredCities: ['Phnom Penh', 'Siem Reap'],
    },
  },
  {
    keys: ['turki'],
    rule: {
      countryCode: 'TR',
      countryDisplay: 'Turki',
      searchTerms: ['Turkey', 'Istanbul', 'Ankara'],
      featuredCities: ['Istanbul', 'Ankara', 'Izmir'],
    },
  },
  {
    keys: ['mesir'],
    rule: {
      countryCode: 'EG',
      countryDisplay: 'Mesir',
      searchTerms: ['Egypt', 'Cairo', 'Alexandria'],
      featuredCities: ['Cairo', 'Alexandria'],
    },
  },
  {
    keys: ['indonesia'],
    rule: {
      countryCode: 'ID',
      countryDisplay: 'Indonesia',
      searchTerms: ['Indonesia', 'Jakarta', 'Bandung', 'Surabaya'],
      featuredCities: ['Jakarta Timur', 'Jakarta Selatan', 'Bandung', 'Surabaya'],
    },
  },
];

function matchLocationAlias(rawQuery: string): LocationAliasRule | null {
  const lower = rawQuery.trim().toLowerCase();
  if (lower.length < 2) return null;
  for (const entry of LOCATION_ALIAS_RULES) {
    if (entry.keys.some((k) => k === lower || k.startsWith(lower) || lower.includes(k))) {
      return entry.rule;
    }
  }
  return null;
}

const CITY_INDONESIAN_DISPLAY_MAP: Record<string, string> = {
  Mecca: 'Mekkah',
  Makkah: 'Mekkah',
  Medina: 'Madinah',
  'Saudi Arabia': 'Arab Saudi',
};

function localizeCityOrCountryLabel(name: string): string {
  return CITY_INDONESIAN_DISPLAY_MAP[name] || name;
}

export async function searchMarketLocationsAutocomplete(
  rawQuery: string,
  options?: {
    countryCode?: string | null;
    admin1?: SupabaseAdmin1 | null;
    offset?: number;
    limit?: number;
  }
): Promise<{ items: MarketLocationAutocompleteItem[]; hasMore: boolean }> {
  const term = sanitizePostgrestQueryTerm(rawQuery);
  if (term.length < 2) {
    return { items: [], hasMore: false };
  }

  const limit = Math.max(5, Math.min(60, options?.limit ?? 25));
  const offset = Math.max(0, options?.offset ?? 0);

  // 1. Try unified backend search across country_info + countries + admin1_provinces + admin1 + admin2
  if (!options?.admin1) {
    try {
      const params = new URLSearchParams();
      params.set('q', term);
      params.set('limit', String(limit));
      params.set('offset', String(offset));
      if (options?.countryCode) {
        params.set('countryCode', String(options.countryCode).trim().toUpperCase());
      }
      const res = await fetch(`/api/market/locations/search?${params.toString()}`);
      if (res.ok) {
        const payload = (await res.json()) as {
          items?: MarketLocationAutocompleteItem[];
          hasMore?: boolean;
        };
        if (Array.isArray(payload.items)) {
          return {
            items: payload.items,
            hasMore: Boolean(payload.hasMore),
          };
        }
      }
    } catch {
      // Fall through to direct Supabase query
    }
  }

  if (!supabase) {
    return { items: [], hasMore: false };
  }

  const alias = offset === 0 && !options?.countryCode && !options?.admin1 ? matchLocationAlias(term) : null;
  const ccFilter =
    options?.countryCode
      ? String(options.countryCode).trim().toUpperCase()
      : '';

  const countries = await fetchMarketCountries();
  const countryMap = new Map<string, SupabaseCountry>();
  for (const c of countries) {
    countryMap.set(c.country_code.toUpperCase(), c);
  }

  const queryTerms = alias
    ? Array.from(new Set([term, ...alias.searchTerms]))
    : [term];
  const admin2OrFilter = queryTerms
    .map((t) => `admin2_name.ilike.*${sanitizePostgrestQueryTerm(t)}*,ascii_name.ilike.*${sanitizePostgrestQueryTerm(t)}*`)
    .join(',');
  const admin1OrFilter = queryTerms
    .map((t) => `admin1_name.ilike.*${sanitizePostgrestQueryTerm(t)}*,ascii_name.ilike.*${sanitizePostgrestQueryTerm(t)}*`)
    .join(',');
  const countryOrFilter = queryTerms
    .map((t) => `country_name.ilike.*${sanitizePostgrestQueryTerm(t)}*,ascii_name.ilike.*${sanitizePostgrestQueryTerm(t)}*`)
    .join(',');

  // 1. Query admin2 (cities / regencies / municipalities)
  let admin2Query = supabase
    .from('admin2')
    .select(
      'geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,ascii_name,admin1_geoname_id'
    )
    .or(admin2OrFilter);

  if (options?.admin1) {
    admin2Query = admin2Query.or(buildAdmin1MatchFilter(options.admin1));
  } else if (ccFilter) {
    admin2Query = admin2Query.eq('country_code', ccFilter);
  } else if (alias?.countryCode) {
    admin2Query = admin2Query.eq('country_code', alias.countryCode);
  }

  // 2. Also query admin1 & countries on first page when not narrowed to an admin1
  const admin1Promise =
    offset === 0 && !options?.admin1
      ? (() => {
          let q = supabase
            .from('admin1')
            .select('geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name')
            .or(admin1OrFilter);
          if (ccFilter) q = q.eq('country_code', ccFilter);
          else if (alias?.countryCode) q = q.eq('country_code', alias.countryCode);
          return q.order('admin1_name', { ascending: true }).limit(10);
        })()
      : Promise.resolve({ data: [] as SupabaseAdmin1[], error: null });

  const countryPromise =
    offset === 0 && !ccFilter && !options?.admin1
      ? supabase
          .from('countries')
          .select('geoname_id,country_code,country_name,ascii_name,population')
          .or(countryOrFilter)
          .order('country_name', { ascending: true })
          .limit(5)
      : Promise.resolve({ data: [] as SupabaseCountry[], error: null });

  const [admin2Res, admin1Res, countryRes] = await Promise.all([
    admin2Query.order('admin2_name', { ascending: true }).range(offset, offset + limit),
    admin1Promise,
    countryPromise,
  ]);

  const rawAdmin2 = Array.isArray(admin2Res.data) ? (admin2Res.data as SupabaseAdmin2[]) : [];
  const hasMore = rawAdmin2.length > limit;
  let admin2Rows = hasMore ? rawAdmin2.slice(0, limit) : rawAdmin2;

  // When a user searches a country (e.g., "Arab Saudi"), also fetch its major admin1/admin2 cities
  const matchedCountryRow =
    alias?.countryCode
      ? countryMap.get(alias.countryCode) || (Array.isArray(countryRes.data) ? (countryRes.data[0] as SupabaseCountry | undefined) : undefined)
      : Array.isArray(countryRes.data)
        ? (countryRes.data[0] as SupabaseCountry | undefined)
        : undefined;

  let extraCountryAdmin1: SupabaseAdmin1[] = [];
  if (offset === 0 && !options?.admin1 && matchedCountryRow && admin2Rows.length < 4) {
    const [extraA1, extraA2] = await Promise.all([
      supabase
        .from('admin1')
        .select('geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name')
        .eq('country_code', matchedCountryRow.country_code)
        .order('admin1_name', { ascending: true })
        .limit(8),
      supabase
        .from('admin2')
        .select(
          'geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,ascii_name,admin1_geoname_id'
        )
        .eq('country_code', matchedCountryRow.country_code)
        .order('admin2_name', { ascending: true })
        .limit(8),
    ]);
    if (Array.isArray(extraA1.data)) {
      extraCountryAdmin1 = extraA1.data as SupabaseAdmin1[];
    }
    if (Array.isArray(extraA2.data)) {
      const seenA2 = new Set(admin2Rows.map((r) => Number(r.geoname_id)));
      for (const r of extraA2.data as SupabaseAdmin2[]) {
        if (!seenA2.has(Number(r.geoname_id))) {
          admin2Rows = [...admin2Rows, r];
        }
      }
    }
  }

  // Hydrate missing admin1 parents for matched admin2 rows (handling null admin1_geoname_id)
  const admin1ById = new Map<number, SupabaseAdmin1>();
  const admin1ByFullCode = new Map<string, SupabaseAdmin1>();
  if (options?.admin1) {
    admin1ById.set(Number(options.admin1.geoname_id), options.admin1);
    admin1ByFullCode.set(options.admin1.full_code.toUpperCase(), options.admin1);
  }

  const neededFullCodes = Array.from(
    new Set(admin2Rows.map(deriveAdmin1FullCode).filter(Boolean))
  ).filter((fc) => !admin1ByFullCode.has(fc.toUpperCase()));
  const neededAdmin1Ids = Array.from(
    new Set(
      admin2Rows
        .map((r) => (r.admin1_geoname_id ? Number(r.admin1_geoname_id) : null))
        .filter((id): id is number => id !== null && !admin1ById.has(id))
    )
  );

  const parentFetches: PromiseLike<void>[] = [];
  if (neededFullCodes.length > 0) {
    parentFetches.push(
      supabase
        .from('admin1')
        .select('geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name')
        .in('full_code', neededFullCodes)
        .then(({ data }) => {
          if (!Array.isArray(data)) return;
          for (const a1 of data as SupabaseAdmin1[]) {
            const norm = { ...a1, geoname_id: Number(a1.geoname_id) };
            admin1ById.set(norm.geoname_id, norm);
            admin1ByFullCode.set(String(norm.full_code || '').toUpperCase(), norm);
          }
        })
    );
  }
  if (neededAdmin1Ids.length > 0) {
    parentFetches.push(
      supabase
        .from('admin1')
        .select('geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name')
        .in('geoname_id', neededAdmin1Ids)
        .then(({ data }) => {
          if (!Array.isArray(data)) return;
          for (const a1 of data as SupabaseAdmin1[]) {
            const norm = { ...a1, geoname_id: Number(a1.geoname_id) };
            admin1ById.set(norm.geoname_id, norm);
            admin1ByFullCode.set(String(norm.full_code || '').toUpperCase(), norm);
          }
        })
    );
  }
  if (parentFetches.length > 0) {
    await Promise.all(parentFetches);
  }

  const results: MarketLocationAutocompleteItem[] = [];
  const seenKeys = new Set<string>();

  if (Array.isArray(countryRes.data)) {
    for (const c of countryRes.data as SupabaseCountry[]) {
      const cc = String(c.country_code || '').toUpperCase();
      const displayCountry =
        alias?.countryCode === cc && alias.countryDisplay
          ? alias.countryDisplay
          : localizeCityOrCountryLabel(c.country_name);
      const key = `country:${c.geoname_id}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      results.push({
        key,
        level: 'country',
        primaryLabel: displayCountry,
        secondaryLabel: c.country_name !== displayCountry ? c.country_name : cc,
        formattedAddress: displayCountry,
        selection: {
          countryId: Number(c.geoname_id),
          admin1Id: null,
          admin2Id: null,
          countryCode: cc || null,
          countryName: displayCountry,
          admin1Name: null,
          admin2Name: null,
          formattedAddress: displayCountry,
        },
      });
    }
  }

  // Ensure major country cities (e.g. Riyadh, Jeddah, Mekkah when searching "Arab Saudi") appear cleanly
  if (alias?.featuredCities && alias.countryCode) {
    const country = countryMap.get(alias.countryCode) || null;
    const countryDisplay = alias.countryDisplay || country?.country_name || alias.countryCode;
    for (const cityName of alias.featuredCities) {
      const localizedCity = localizeCityOrCountryLabel(cityName);
      const alreadyMatched = admin2Rows.some(
        (r) => r.admin2_name.toLowerCase() === cityName.toLowerCase()
      );
      if (!alreadyMatched) {
        const key = `featured:${alias.countryCode}:${cityName.toLowerCase()}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          const formattedAddress = formatAddressParts([localizedCity, countryDisplay]);
          results.push({
            key,
            level: 'admin2',
            primaryLabel: localizedCity,
            secondaryLabel: countryDisplay,
            formattedAddress,
            selection: {
              countryId: country ? Number(country.geoname_id) : null,
              admin1Id: null,
              admin2Id: null,
              countryCode: alias.countryCode,
              countryName: countryDisplay,
              admin1Name: null,
              admin2Name: localizedCity,
              formattedAddress,
            },
          });
        }
      }
    }
  }

  for (const row of admin2Rows) {
    const cc = String(row.country_code || '').toUpperCase();
    const country = countryMap.get(cc) || null;
    const derivedCode = deriveAdmin1FullCode(row).toUpperCase();
    const parentAdmin1 =
      (row.admin1_geoname_id ? admin1ById.get(Number(row.admin1_geoname_id)) : undefined) ||
      (derivedCode ? admin1ByFullCode.get(derivedCode) : undefined) ||
      null;

    const countryName = localizeCityOrCountryLabel(resolveCountryDisplayName(cc, countryMap));
    const admin1Name = parentAdmin1?.admin1_name ? localizeCityOrCountryLabel(parentAdmin1.admin1_name) : null;
    const admin2Name = localizeCityOrCountryLabel(row.admin2_name);
    const formattedAddress = formatAddressParts([admin2Name, admin1Name, countryName]);
    const secondaryLabel = formatAddressParts([admin1Name, countryName]);
    const key = `admin2:${row.geoname_id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    results.push({
      key,
      level: 'admin2',
      primaryLabel: admin2Name,
      secondaryLabel,
      formattedAddress,
      selection: {
        countryId: country ? Number(country.geoname_id) : null,
        admin1Id: parentAdmin1 ? Number(parentAdmin1.geoname_id) : null,
        admin2Id: Number(row.geoname_id),
        countryCode: cc || null,
        countryName: countryName || null,
        admin1Name,
        admin2Name,
        formattedAddress,
      },
    });
  }

  const combinedAdmin1 = [
    ...(Array.isArray(admin1Res.data) ? (admin1Res.data as SupabaseAdmin1[]) : []),
    ...extraCountryAdmin1,
  ];
  for (const a1 of combinedAdmin1) {
    const cc = String(a1.country_code || '').toUpperCase();
    const country = countryMap.get(cc) || null;
    const countryName = localizeCityOrCountryLabel(resolveCountryDisplayName(cc, countryMap));
    const admin1Display = localizeCityOrCountryLabel(a1.admin1_name);
    const formattedAddress = formatAddressParts([admin1Display, countryName]);
    const key = `admin1:${a1.geoname_id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    results.push({
      key,
      level: 'admin1',
      primaryLabel: admin1Display,
      secondaryLabel: countryName,
      formattedAddress,
      selection: {
        countryId: country ? Number(country.geoname_id) : null,
        admin1Id: Number(a1.geoname_id),
        admin2Id: null,
        countryCode: cc || null,
        countryName: countryName || null,
        admin1Name: admin1Display,
        admin2Name: null,
        formattedAddress,
      },
    });
  }

  results.sort((a, b) => {
    if (alias?.countryCode) {
      const aCountry = a.level === 'country' && a.selection.countryCode === alias.countryCode ? 0 : 1;
      const bCountry = b.level === 'country' && b.selection.countryCode === alias.countryCode ? 0 : 1;
      if (aCountry !== bCountry) return aCountry - bCountry;
    }
    const scoreDiff =
      scoreLocationMatch(a.primaryLabel, term) - scoreLocationMatch(b.primaryLabel, term);
    if (scoreDiff !== 0) return scoreDiff;
    const rank = { admin2: 0, admin1: 1, country: 2 } as const;
    if (rank[a.level] !== rank[b.level]) return rank[a.level] - rank[b.level];
    return a.primaryLabel.localeCompare(b.primaryLabel);
  });

  return { items: results.slice(0, limit), hasMore };
}

/**
 * Formats a public location label (`Kota/Kabupaten, Provinsi/Wilayah, Negara`) from a listing
 * without ever exposing private home street details.
 */
export function formatMarketListingLocation(listing: Partial<MarketListing>): string {
  const structured = formatAddressParts([
    listing.admin2Name,
    listing.admin1Name,
    listing.countryName,
  ]);
  if (structured) return structured;
  const display = typeof listing.locationDisplay === 'string' ? listing.locationDisplay.trim() : '';
  if (display) return display;
  const text = typeof listing.locationText === 'string' ? listing.locationText.trim() : '';
  return text || 'Lokasi belum ditentukan';
}

/**
 * Resolves a single Location selection from an existing listing (used when opening Edit form
 * or resolving listings with legacy `location_text` like "jakarta timur").
 */
export async function resolveListingLocationSelection(
  listing: Partial<MarketListing>
): Promise<MarketLocationSelection | null> {
  if (listing.admin2Name || listing.admin1Name || listing.countryName) {
    const formattedAddress = formatAddressParts([
      listing.admin2Name,
      listing.admin1Name,
      listing.countryName,
    ]);
    return {
      countryId: listing.countryId ?? null,
      admin1Id: listing.admin1Id ?? null,
      admin2Id: listing.admin2Id ?? null,
      countryCode: listing.countryCode ?? null,
      countryName: listing.countryName ?? null,
      admin1Name: listing.admin1Name ?? null,
      admin2Name: listing.admin2Name ?? null,
      formattedAddress,
    };
  }

  const rawText = String(listing.locationDisplay || listing.locationText || '').trim();
  if (!rawText || !supabase) return null;
  const firstSegment = rawText.split(',')[0]?.trim() || rawText;
  const res = await searchMarketLocationsAutocomplete(firstSegment, { limit: 5 });
  return res.items[0]?.selection || null;
}

/**
 * Enriches loaded Market listings with structured Supabase location fields from `/api/market/listings`
 * (matching ID) and/or Supabase `countries`/`admin1`/`admin2` lookup when legacy rows only have `location_text`.
 */
export async function enrichMarketListingsLocations(
  listings: MarketListing[],
  serverListings?: MarketListing[]
): Promise<MarketListing[]> {
  if (listings.length === 0) return listings;

  const serverMap = new Map<string, MarketListing>();
  if (Array.isArray(serverListings)) {
    for (const srv of serverListings) {
      serverMap.set(srv.id, srv);
    }
  }

  let next = listings.map((item) => {
    const srv = serverMap.get(item.id);
    if (!srv) return item;
    const admin2Name = item.admin2Name || srv.admin2Name || null;
    const admin1Name = item.admin1Name || srv.admin1Name || null;
    const countryName = item.countryName || srv.countryName || null;
    const structured = formatAddressParts([admin2Name, admin1Name, countryName]);
    return {
      ...item,
      countryId: item.countryId ?? srv.countryId ?? null,
      admin1Id: item.admin1Id ?? srv.admin1Id ?? null,
      admin2Id: item.admin2Id ?? srv.admin2Id ?? null,
      countryCode: item.countryCode || srv.countryCode || null,
      countryName,
      admin1Name,
      admin2Name,
      locationDisplay: structured || item.locationDisplay || srv.locationDisplay || item.locationText,
      locationText: structured || item.locationText || srv.locationText,
    };
  });

  if (!supabase) return next;

  // Hydrate rows that have admin2Id / admin1Id / countryId without names
  const missingCountryIds = new Set<number>();
  const missingAdmin1Ids = new Set<number>();
  const missingAdmin2Ids = new Set<number>();
  const textCandidates = new Set<string>();

  for (const item of next) {
    if (item.admin2Id && !item.admin2Name) missingAdmin2Ids.add(item.admin2Id);
    if (item.admin1Id && !item.admin1Name) missingAdmin1Ids.add(item.admin1Id);
    if (item.countryId && !item.countryName) missingCountryIds.add(item.countryId);
    if (!item.admin2Id && !item.admin1Id && !item.countryId && !item.admin2Name) {
      const candidate = sanitizePostgrestQueryTerm(
        String(item.locationDisplay || item.locationText || '').split(',')[0] || ''
      );
      if (candidate.length >= 3) textCandidates.add(candidate);
    }
  }

  const countries = await fetchMarketCountries();
  const countryByCode = new Map<string, SupabaseCountry>();
  const countryById = new Map<number, SupabaseCountry>();
  for (const c of countries) {
    countryByCode.set(c.country_code.toUpperCase(), c);
    countryById.set(Number(c.geoname_id), c);
  }

  const admin2ById = new Map<number, SupabaseAdmin2>();
  const admin1ById = new Map<number, SupabaseAdmin1>();
  const textResolutionMap = new Map<string, MarketLocationSelection>();

  const queries: PromiseLike<void>[] = [];

  if (missingAdmin2Ids.size > 0) {
    queries.push(
      supabase
        .from('admin2')
        .select('geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,admin1_geoname_id')
        .in('geoname_id', Array.from(missingAdmin2Ids))
        .then(({ data }) => {
          if (!Array.isArray(data)) return;
          for (const row of data as SupabaseAdmin2[]) {
            admin2ById.set(Number(row.geoname_id), {
              ...row,
              geoname_id: Number(row.geoname_id),
            });
          }
        })
    );
  }

  if (missingAdmin1Ids.size > 0) {
    queries.push(
      supabase
        .from('admin1')
        .select('geoname_id,full_code,country_code,admin1_code,admin1_name')
        .in('geoname_id', Array.from(missingAdmin1Ids))
        .then(({ data }) => {
          if (!Array.isArray(data)) return;
          for (const row of data as SupabaseAdmin1[]) {
            admin1ById.set(Number(row.geoname_id), {
              ...row,
              geoname_id: Number(row.geoname_id),
            });
          }
        })
    );
  }

  for (const candidate of Array.from(textCandidates).slice(0, 12)) {
    queries.push(
      searchMarketLocationsAutocomplete(candidate, { limit: 3 }).then((res) => {
        if (res.items.length > 0) {
          textResolutionMap.set(candidate.toLowerCase(), res.items[0].selection);
        }
      })
    );
  }

  if (queries.length > 0) {
    await Promise.all(queries);
  }

  next = next.map((item) => {
    let countryId = item.countryId ?? null;
    let admin1Id = item.admin1Id ?? null;
    let admin2Id = item.admin2Id ?? null;
    let countryCode = item.countryCode || null;
    let countryName = item.countryName || null;
    let admin1Name = item.admin1Name || null;
    let admin2Name = item.admin2Name || null;

    if (admin2Id && admin2ById.has(admin2Id)) {
      const a2 = admin2ById.get(admin2Id)!;
      admin2Name = admin2Name || a2.admin2_name;
      countryCode = countryCode || a2.country_code;
      if (!admin1Id && a2.admin1_geoname_id) {
        admin1Id = Number(a2.admin1_geoname_id);
      }
    }
    if (admin1Id && admin1ById.has(admin1Id)) {
      const a1 = admin1ById.get(admin1Id)!;
      admin1Name = admin1Name || a1.admin1_name;
      countryCode = countryCode || a1.country_code;
    }
    if (countryId && countryById.has(countryId)) {
      const c = countryById.get(countryId)!;
      countryName = countryName || c.country_name;
      countryCode = countryCode || c.country_code;
    } else if (countryCode && !countryName) {
      const c = countryByCode.get(countryCode.toUpperCase());
      if (c) {
        countryId = countryId ?? Number(c.geoname_id);
        countryName = c.country_name;
      } else {
        countryName = resolveCountryDisplayName(countryCode, countryByCode);
      }
    }

    if (!admin2Id && !admin1Id && !countryId) {
      const candidate = sanitizePostgrestQueryTerm(
        String(item.locationDisplay || item.locationText || '').split(',')[0] || ''
      ).toLowerCase();
      const resolved = candidate ? textResolutionMap.get(candidate) : undefined;
      if (resolved) {
        countryId = resolved.countryId;
        admin1Id = resolved.admin1Id;
        admin2Id = resolved.admin2Id;
        countryCode = resolved.countryCode;
        countryName = resolved.countryName;
        admin1Name = resolved.admin1Name;
        admin2Name = resolved.admin2Name;
      }
    }

    const structured = formatAddressParts([admin2Name, admin1Name, countryName]);
    if (!structured) return item;

    return {
      ...item,
      countryId,
      admin1Id,
      admin2Id,
      countryCode,
      countryName,
      admin1Name,
      admin2Name,
      locationDisplay: structured,
      locationText: structured,
    };
  });

  return next;
}

export function matchesMarketLocationFilter(
  listing: MarketListing,
  filter: MarketLocationFilterState
): boolean {
  if (filter.countryId !== null || filter.countryCode || filter.countryName) {
    const idMatch =
      filter.countryId !== null && listing.countryId === filter.countryId;
    const codeMatch =
      Boolean(filter.countryCode) &&
      Boolean(listing.countryCode) &&
      listing.countryCode!.toUpperCase() === filter.countryCode!.toUpperCase();
    const nameMatch =
      Boolean(filter.countryName) &&
      `${listing.countryName || ''} ${listing.locationDisplay || ''} ${listing.locationText || ''}`
        .toLowerCase()
        .includes(filter.countryName!.toLowerCase());
    if (!idMatch && !codeMatch && !nameMatch) return false;
  }

  if (filter.admin1Id !== null || filter.admin1Name) {
    const idMatch =
      filter.admin1Id !== null && listing.admin1Id === filter.admin1Id;
    const nameMatch =
      Boolean(filter.admin1Name) &&
      `${listing.admin1Name || ''} ${listing.locationDisplay || ''} ${listing.locationText || ''}`
        .toLowerCase()
        .includes(filter.admin1Name!.toLowerCase());
    if (!idMatch && !nameMatch) return false;
  }

  if (filter.admin2Id !== null || filter.admin2Name) {
    const idMatch =
      filter.admin2Id !== null && listing.admin2Id === filter.admin2Id;
    const nameMatch =
      Boolean(filter.admin2Name) &&
      `${listing.admin2Name || ''} ${listing.locationDisplay || ''} ${listing.locationText || ''}`
        .toLowerCase()
        .includes(filter.admin2Name!.toLowerCase());
    if (!idMatch && !nameMatch) return false;
  }

  if (filter.radiusKm !== 'all') {
    if (!hasValidCoordinates(listing)) return false;
    const ref = filter.referenceCoords || DEFAULT_JAKARTA_COORDS;
    const dist = haversineDistanceKm(ref.lat, ref.lng, listing.latitude, listing.longitude);
    if (dist > filter.radiusKm) return false;
  }

  return true;
}

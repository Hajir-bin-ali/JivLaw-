import crypto from 'crypto';
import type { DbUser } from './store.ts';
import { store } from './store.ts';
import {
  ensureSupabaseProfileRow,
  getServerSupabaseConfig,
  type ServerSupabaseConfig,
} from './supabaseMedia.ts';

export type SupportedPaymentMethod =
  | 'Lemon Squeezy'
  | 'PayPal'
  | 'Midtrans'
  | 'QRIS'
  | 'Virtual Account'
  | 'DANA'
  | 'OVO';

export interface TopUpPackageDef {
  id: string;
  kind: 'coin_topup';
  coins: number;
  amountUsd: number;
  label: string;
  priceLabel: string;
  badge?: string;
}

export interface AdPackageDef {
  id: string;
  kind: 'ad_campaign';
  durationDays: 7 | 30;
  coins: 0;
  amountUsd: number;
  label: string;
  priceLabel: string;
  description: string;
}

export const TOPUP_PACKAGES: TopUpPackageDef[] = [
  {
    id: 'coin_100',
    kind: 'coin_topup',
    coins: 100,
    amountUsd: 1,
    label: '100 Coin',
    priceLabel: '$1',
  },
  {
    id: 'coin_500',
    kind: 'coin_topup',
    coins: 500,
    amountUsd: 4.5,
    label: '500 Coin',
    priceLabel: '$4.50',
    badge: 'Populer',
  },
  {
    id: 'coin_1000',
    kind: 'coin_topup',
    coins: 1000,
    amountUsd: 8,
    label: '1.000 Coin',
    priceLabel: '$8',
    badge: 'Hemat',
  },
  {
    id: 'coin_5000',
    kind: 'coin_topup',
    coins: 5000,
    amountUsd: 35,
    label: '5.000 Coin',
    priceLabel: '$35',
    badge: 'Terbaik',
  },
];

export const AD_PACKAGES: AdPackageDef[] = [
  {
    id: 'ad_7d',
    kind: 'ad_campaign',
    durationDays: 7,
    coins: 0,
    amountUsd: 10,
    label: 'Iklan 7 Hari',
    priceLabel: '$10',
    description: 'Tayangkan promosi konten JivLaw Anda selama 7 hari penuh.',
  },
  {
    id: 'ad_30d',
    kind: 'ad_campaign',
    durationDays: 30,
    coins: 0,
    amountUsd: 25,
    label: 'Iklan 30 Hari',
    priceLabel: '$25',
    description: 'Kampanye promosi prioritas JivLaw aktif selama 30 hari penuh.',
  },
];

export interface PaymentMethodDef {
  id: SupportedPaymentMethod;
  region: 'international' | 'indonesia';
  gateway: 'lemonsqueezy' | 'paypal' | 'midtrans';
  label: string;
  subtitle: string;
}

export const PAYMENT_METHODS: PaymentMethodDef[] = [
  {
    id: 'Lemon Squeezy',
    region: 'international',
    gateway: 'lemonsqueezy',
    label: 'Lemon Squeezy',
    subtitle: 'Kartu Kredit / Debit & Global Checkout',
  },
  {
    id: 'PayPal',
    region: 'international',
    gateway: 'paypal',
    label: 'PayPal',
    subtitle: 'Saldo PayPal & Kartu Internasional (USD)',
  },
  {
    id: 'Midtrans',
    region: 'indonesia',
    gateway: 'midtrans',
    label: 'Midtrans',
    subtitle: 'Semua channel pembayaran Indonesia (Snap)',
  },
  {
    id: 'QRIS',
    region: 'indonesia',
    gateway: 'midtrans',
    label: 'QRIS',
    subtitle: 'Scan QR dari semua e-wallet & mobile banking',
  },
  {
    id: 'Virtual Account',
    region: 'indonesia',
    gateway: 'midtrans',
    label: 'Virtual Account',
    subtitle: 'Transfer Bank BCA, BNI, BRI, Mandiri, Permata',
  },
  {
    id: 'DANA',
    region: 'indonesia',
    gateway: 'midtrans',
    label: 'DANA',
    subtitle: 'Dompet digital DANA via Midtrans',
  },
  {
    id: 'OVO',
    region: 'indonesia',
    gateway: 'midtrans',
    label: 'OVO',
    subtitle: 'Dompet digital OVO via Midtrans',
  },
];

export interface StarWalletRow {
  id: string;
  user_id: string;
  balance: number;
  bonus_balance?: number;
  created_at?: string;
  updated_at?: string;
}

export interface StarGiftRow {
  id: string;
  nama: string;
  harga_coin: number;
  icon: string;
  description?: string;
}

export interface TopupOrderRow {
  id: string;
  user_id: string;
  jumlah_koin: number;
  harga_rp: number;
  metode: string;
  status: string;
  created_at?: string;
  // Normalized fields for client convenience
  amount: number;
  coins: number;
  payment_method: string;
  kind: 'coin_topup' | 'ad_campaign';
  durationDays?: 7 | 30;
}

export interface TransaksiKoinRow {
  id: string;
  user_id: string;
  tipe: string;
  jenis: string;
  jumlah: number;
  keterangan: string;
  referensi_id?: string | null;
  created_at?: string;
}

export interface SupabasePaymentSchemaInfo {
  tables: Record<string, string[]>;
  tableFormats: Record<string, Record<string, { type?: string; format?: string }>>;
  rpcs: string[];
  rpcDefs: Record<string, unknown>;
  hasStarWallets: boolean;
  hasTopupOrders: boolean;
  hasTransaksiKoin: boolean;
  hasStarGifts: boolean;
  hasStarTransactions: boolean;
  hasStarTransfers: boolean;
  fetchedAt: number;
}

let cachedPaymentSchema: SupabasePaymentSchemaInfo | null = null;
let schemaFetchPromise: Promise<SupabasePaymentSchemaInfo> | null = null;

// In-process locks to enforce atomic order fulfillment & wallet mutations per order/user
const orderFulfillLocks = new Map<string, Promise<unknown>>();
const walletMutationLocks = new Map<string, Promise<unknown>>();

async function withLock<T>(
  map: Map<string, Promise<unknown>>,
  key: string,
  fn: () => Promise<T>
): Promise<T> {
  const prev = map.get(key) || Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((res) => {
    release = res;
  });
  const chained = prev.catch(() => undefined).then(() => gate);
  map.set(key, chained);
  await prev.catch(() => undefined);
  try {
    return await fn();
  } finally {
    release();
    if (map.get(key) === chained) {
      map.delete(key);
    }
  }
}

export function invalidatePaymentSchemaCache() {
  cachedPaymentSchema = null;
}

export async function inspectSupabasePaymentSchema(
  forceRefresh = false
): Promise<SupabasePaymentSchemaInfo> {
  const now = Date.now();
  if (!forceRefresh && cachedPaymentSchema && now - cachedPaymentSchema.fetchedAt < 60_000) {
    return cachedPaymentSchema;
  }
  if (schemaFetchPromise) {
    return schemaFetchPromise;
  }

  schemaFetchPromise = (async (): Promise<SupabasePaymentSchemaInfo> => {
    const cfg = getServerSupabaseConfig();
    const readKey = cfg.serviceKey || cfg.anonKey;
    const empty: SupabasePaymentSchemaInfo = {
      tables: {},
      tableFormats: {},
      rpcs: [],
      rpcDefs: {},
      hasStarWallets: false,
      hasTopupOrders: false,
      hasTransaksiKoin: false,
      hasStarGifts: false,
      hasStarTransactions: false,
      hasStarTransfers: false,
      fetchedAt: Date.now(),
    };
    if (!cfg.configured || !readKey) {
      return empty;
    }

    try {
      const res = await fetch(`${cfg.url}/rest/v1/`, {
        method: 'GET',
        headers: {
          apikey: readKey,
          Authorization: `Bearer ${readKey}`,
          Accept: 'application/openapi+json',
        },
      });
      if (!res.ok) {
        return cachedPaymentSchema || empty;
      }
      const spec = (await res.json().catch(() => null)) as {
        definitions?: Record<string, { properties?: Record<string, { type?: string; format?: string }> }>;
        paths?: Record<string, unknown>;
      } | null;
      const defs = spec?.definitions || {};
      const tables: Record<string, string[]> = {};
      const tableFormats: Record<string, Record<string, { type?: string; format?: string }>> = {};
      const focusTables = new Set([
        'star_wallets',
        'topup_orders',
        'transaksi_koin',
        'star_gifts',
        'star_transactions',
        'star_transfers',
        'platform_wallets',
        'platform_revenue',
        'platform_wallet_transactions',
        'platform_bank_accounts',
        'platform_payouts',
        'live_gift_revenue',
        'marketplace_revenue',
        'mobility_revenue',
        'advertising_revenue',
        'wallets',
        'wallet_transactions',
        'admin_users',
        'admin_activity_logs',
        'admin_settings',
      ]);
      for (const [tableName, def] of Object.entries(defs)) {
        const props = def?.properties || {};
        tables[tableName] = Object.keys(props);
        if (focusTables.has(tableName)) {
          tableFormats[tableName] = props;
        }
      }
      const rpcDefs: Record<string, unknown> = {};
      const rpcs: string[] = [];
      for (const [pKey, pVal] of Object.entries(spec?.paths || {})) {
        if (pKey.startsWith('/rpc/')) {
          const rpcName = pKey.slice('/rpc/'.length);
          rpcs.push(rpcName);
          rpcDefs[rpcName] = pVal;
        }
      }

      const info: SupabasePaymentSchemaInfo = {
        tables,
        tableFormats,
        rpcs,
        rpcDefs,
        hasStarWallets: Boolean(tables.star_wallets),
        hasTopupOrders: Boolean(tables.topup_orders),
        hasTransaksiKoin: Boolean(tables.transaksi_koin),
        hasStarGifts: Boolean(tables.star_gifts),
        hasStarTransactions: Boolean(tables.star_transactions),
        hasStarTransfers: Boolean(tables.star_transfers),
        fetchedAt: Date.now(),
      };
      cachedPaymentSchema = info;
      return info;
    } catch {
      return cachedPaymentSchema || empty;
    } finally {
      schemaFetchPromise = null;
    }
  })();

  return schemaFetchPromise;
}

function getEnvSetting(name: string): string {
  const overrides = store.getEnvVars();
  return (process.env[name] || overrides[name] || '').trim();
}

export function getPaymentGatewayEnvStatus() {
  const midtransServerKey = getEnvSetting('MIDTRANS_SERVER_KEY');
  const midtransClientKey = getEnvSetting('MIDTRANS_CLIENT_KEY');
  const lemonApiKey = getEnvSetting('LEMON_SQUEEZY_API_KEY');
  const lemonWebhookSecret = getEnvSetting('LEMON_SQUEEZY_WEBHOOK_SECRET');
  const paypalClientId = getEnvSetting('PAYPAL_CLIENT_ID');
  const paypalClientSecret = getEnvSetting('PAYPAL_CLIENT_SECRET');
  const paypalWebhookId = getEnvSetting('PAYPAL_WEBHOOK_ID');

  const midtransConfigured = Boolean(midtransServerKey);
  const lemonConfigured = Boolean(lemonApiKey);
  const paypalConfigured = Boolean(paypalClientId && paypalClientSecret);

  const missingCredentials: string[] = [];
  if (!midtransServerKey) missingCredentials.push('MIDTRANS_SERVER_KEY');
  if (!midtransClientKey) missingCredentials.push('MIDTRANS_CLIENT_KEY');
  if (!lemonApiKey) missingCredentials.push('LEMON_SQUEEZY_API_KEY');
  if (!lemonWebhookSecret) missingCredentials.push('LEMON_SQUEEZY_WEBHOOK_SECRET');
  if (!paypalClientId) missingCredentials.push('PAYPAL_CLIENT_ID');
  if (!paypalClientSecret) missingCredentials.push('PAYPAL_CLIENT_SECRET');
  if (!paypalWebhookId) missingCredentials.push('PAYPAL_WEBHOOK_ID');

  return {
    midtrans: {
      configured: midtransConfigured,
      hasServerKey: Boolean(midtransServerKey),
      hasClientKey: Boolean(midtransClientKey),
      isSandbox: midtransServerKey.startsWith('SB-') || getEnvSetting('MIDTRANS_IS_PRODUCTION') !== 'true',
      clientKey: midtransClientKey || undefined,
    },
    lemonsqueezy: {
      configured: lemonConfigured,
      hasApiKey: Boolean(lemonApiKey),
      hasWebhookSecret: Boolean(lemonWebhookSecret),
    },
    paypal: {
      configured: paypalConfigured,
      hasClientId: Boolean(paypalClientId),
      hasClientSecret: Boolean(paypalClientSecret),
      hasWebhookId: Boolean(paypalWebhookId),
      isSandbox: getEnvSetting('PAYPAL_ENV') !== 'live',
    },
    missingCredentials,
  };
}

function getServiceHeaders(cfg: ServerSupabaseConfig, extra?: Record<string, string>) {
  return {
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

function requireServiceSupabase(): ServerSupabaseConfig {
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured || !cfg.hasServiceRole) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.');
  }
  return cfg;
}

export async function resolveSupabaseUserIdForDbUser(user: DbUser): Promise<string> {
  const cfg = requireServiceSupabase();
  if (user.supabaseUserId && /^[0-9a-f-]{36}$/i.test(user.supabaseUserId)) {
    return user.supabaseUserId;
  }
  const provisioned = await ensureSupabaseProfileRow(cfg, user);
  if (provisioned && /^[0-9a-f-]{36}$/i.test(provisioned)) {
    return provisioned;
  }
  if (/^[0-9a-f-]{36}$/i.test(user.id)) {
    return user.id;
  }
  throw new Error('Akun pengguna belum terhubung ke Supabase Auth UUID.');
}

// ============================================================================
// STAR WALLETS (Live columns: user_id, balance, bonus_balance, created_at, updated_at)
// ============================================================================
export async function getOrEnsureStarWalletBySupabaseId(
  supabaseUserId: string
): Promise<StarWalletRow> {
  const cfg = requireServiceSupabase();
  const res = await fetch(
    `${cfg.url}/rest/v1/star_wallets?user_id=eq.${encodeURIComponent(supabaseUserId)}&select=user_id,balance,bonus_balance,created_at,updated_at&limit=1`,
    {
      method: 'GET',
      headers: getServiceHeaders(cfg),
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Gagal membaca star_wallets: ${errText}`);
  }
  const rows = (await res.json().catch(() => [])) as Record<string, unknown>[];
  if (Array.isArray(rows) && rows.length > 0 && rows[0]) {
    const row = rows[0];
    return {
      id: String(row.user_id || supabaseUserId),
      user_id: String(row.user_id || supabaseUserId),
      balance: Math.max(0, Number(row.balance || 0)),
      bonus_balance: Math.max(0, Number(row.bonus_balance || 0)),
      created_at: row.created_at ? String(row.created_at) : undefined,
      updated_at: row.updated_at ? String(row.updated_at) : undefined,
    };
  }

  // Provision wallet with 0 initial balance
  const insertRes = await fetch(`${cfg.url}/rest/v1/star_wallets`, {
    method: 'POST',
    headers: getServiceHeaders(cfg, {
      Prefer: 'return=representation,resolution=merge-duplicates',
    }),
    body: JSON.stringify({
      user_id: supabaseUserId,
      balance: 0,
    }),
  });
  if (!insertRes.ok) {
    const retryRes = await fetch(
      `${cfg.url}/rest/v1/star_wallets?user_id=eq.${encodeURIComponent(supabaseUserId)}&select=user_id,balance,bonus_balance&limit=1`,
      {
        method: 'GET',
        headers: getServiceHeaders(cfg),
      }
    );
    if (retryRes.ok) {
      const retryRows = (await retryRes.json().catch(() => [])) as Record<string, unknown>[];
      if (retryRows[0]) {
        return {
          id: String(retryRows[0].user_id || supabaseUserId),
          user_id: String(retryRows[0].user_id || supabaseUserId),
          balance: Math.max(0, Number(retryRows[0].balance || 0)),
          bonus_balance: Math.max(0, Number(retryRows[0].bonus_balance || 0)),
        };
      }
    }
    const errText = await insertRes.text().catch(() => insertRes.statusText);
    throw new Error(`Gagal membuat dompet star_wallets: ${errText}`);
  }
  const createdRows = (await insertRes.json().catch(() => [])) as Record<string, unknown>[];
  const created = createdRows[0] || {};
  return {
    id: String(created.user_id || supabaseUserId),
    user_id: String(created.user_id || supabaseUserId),
    balance: Math.max(0, Number(created.balance || 0)),
    bonus_balance: Math.max(0, Number(created.bonus_balance || 0)),
  };
}

export async function adjustStarWalletBalanceAtomically(
  supabaseUserId: string,
  deltaCoins: number
): Promise<{ ok: true; wallet: StarWalletRow } | { ok: false; balance: number; error: string }> {
  return withLock(walletMutationLocks, supabaseUserId, async () => {
    const cfg = requireServiceSupabase();
    for (let attempt = 0; attempt < 5; attempt++) {
      const current = await getOrEnsureStarWalletBySupabaseId(supabaseUserId);
      const nextBalance = current.balance + deltaCoins;
      if (nextBalance < 0) {
        return {
          ok: false,
          balance: current.balance,
          error: 'Saldo tidak cukup, Top Up dulu',
        };
      }

      // Compare-And-Swap conditional update on exact user_id + previous balance prevents race-condition double spend / lost update
      const patchRes = await fetch(
        `${cfg.url}/rest/v1/star_wallets?user_id=eq.${encodeURIComponent(
          supabaseUserId
        )}&balance=eq.${encodeURIComponent(String(current.balance))}`,
        {
          method: 'PATCH',
          headers: getServiceHeaders(cfg, { Prefer: 'return=representation' }),
          body: JSON.stringify({
            balance: nextBalance,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!patchRes.ok) {
        const errText = await patchRes.text().catch(() => patchRes.statusText);
        throw new Error(`Gagal memperbarui saldo star_wallets: ${errText}`);
      }
      const updated = (await patchRes.json().catch(() => [])) as Record<string, unknown>[];
      if (Array.isArray(updated) && updated.length > 0 && updated[0]) {
        const row = updated[0];
        return {
          ok: true,
          wallet: {
            id: String(row.user_id || supabaseUserId),
            user_id: String(row.user_id || supabaseUserId),
            balance: Math.max(0, Number(row.balance || 0)),
            bonus_balance: Math.max(0, Number(row.bonus_balance || 0)),
          },
        };
      }
    }
    throw new Error('Konflik pembaruan saldo dompet, silakan coba lagi.');
  });
}

// ============================================================================
// TRANSAKSI KOIN (Live columns: id, user_id, tipe, jumlah, keterangan, referensi_id, created_at)
// ============================================================================
export async function insertTransaksiKoin(payload: {
  user_id: string;
  jenis: string;
  jumlah: number;
  keterangan: string;
  referensi_id?: string | null;
}): Promise<void> {
  const cfg = requireServiceSupabase();
  const res = await fetch(`${cfg.url}/rest/v1/transaksi_koin`, {
    method: 'POST',
    headers: getServiceHeaders(cfg, { Prefer: 'return=minimal' }),
    body: JSON.stringify({
      user_id: payload.user_id,
      tipe: payload.jenis,
      jumlah: Math.round(payload.jumlah),
      keterangan: payload.keterangan,
      ...(payload.referensi_id ? { referensi_id: payload.referensi_id } : {}),
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Gagal mencatat transaksi_koin: ${errText}`);
  }
}

export async function fetchTransaksiKoin(
  supabaseUserId: string,
  limit = 50
): Promise<TransaksiKoinRow[]> {
  const cfg = requireServiceSupabase();
  const res = await fetch(
    `${cfg.url}/rest/v1/transaksi_koin?user_id=eq.${encodeURIComponent(
      supabaseUserId
    )}&select=id,user_id,tipe,jumlah,keterangan,referensi_id,created_at&order=created_at.desc&limit=${limit}`,
    {
      method: 'GET',
      headers: getServiceHeaders(cfg),
    }
  );
  if (!res.ok) return [];
  const rows = (await res.json().catch(() => [])) as Record<string, unknown>[];
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    id: String(r.id),
    user_id: String(r.user_id),
    tipe: String(r.tipe || 'TOPUP'),
    jenis: String(r.tipe || 'TOPUP'),
    jumlah: Number(r.jumlah || 0),
    keterangan: String(r.keterangan || ''),
    referensi_id: r.referensi_id ? String(r.referensi_id) : null,
    created_at: r.created_at ? String(r.created_at) : undefined,
  }));
}

export interface StarTransactionRow {
  id: string;
  user_id: string;
  transaction_type: string;
  amount: number;
  description: string;
  reference_id?: string | null;
  created_at?: string;
}

export async function fetchStarTransactions(
  supabaseUserId: string,
  limit = 50
): Promise<StarTransactionRow[]> {
  const cfg = requireServiceSupabase();
  const res = await fetch(
    `${cfg.url}/rest/v1/star_transactions?user_id=eq.${encodeURIComponent(
      supabaseUserId
    )}&select=id,user_id,transaction_type,amount,description,reference_id,created_at&order=created_at.desc&limit=${limit}`,
    {
      method: 'GET',
      headers: getServiceHeaders(cfg),
    }
  );
  if (!res.ok) return [];
  const rows = (await res.json().catch(() => [])) as Record<string, unknown>[];
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    id: String(r.id),
    user_id: String(r.user_id),
    transaction_type: String(r.transaction_type || ''),
    amount: Number(r.amount || 0),
    description: String(r.description || ''),
    reference_id: r.reference_id ? String(r.reference_id) : null,
    created_at: r.created_at ? String(r.created_at) : undefined,
  }));
}

// ============================================================================
// TOPUP ORDERS & PASANG IKLAN (Live columns: id, user_id, jumlah_koin, harga_rp, metode, status, created_at)
// Note: We compute IDR using MIDTRANS_USD_IDR_RATE (default 16000) for integer harga_rp storage,
// and match package amounts deterministically for both Coin Top Up and Ads (7d = $10, 30d = $25).
// ============================================================================
export function getMidtransAmountIdr(amountUsd: number): number {
  const rateRaw = Number(getEnvSetting('MIDTRANS_USD_IDR_RATE') || 16000);
  const rate = Number.isFinite(rateRaw) && rateRaw > 1000 ? rateRaw : 16000;
  return Math.max(1000, Math.round(amountUsd * rate));
}

function inferUsdFromOrderRow(jumlahKoin: number, hargaRp: number): number {
  if (jumlahKoin > 0) {
    const matchedCoinPkg = TOPUP_PACKAGES.find((p) => p.coins === jumlahKoin);
    if (matchedCoinPkg) return matchedCoinPkg.amountUsd;
  } else {
    const matchedAd30 = getMidtransAmountIdr(25);
    const matchedAd7 = getMidtransAmountIdr(10);
    if (Math.abs(hargaRp - matchedAd30) <= 500 || hargaRp === 25 || hargaRp === 2500) return 25;
    if (Math.abs(hargaRp - matchedAd7) <= 500 || hargaRp === 10 || hargaRp === 1000) return 10;
  }
  const rateRaw = Number(getEnvSetting('MIDTRANS_USD_IDR_RATE') || 16000);
  const rate = Number.isFinite(rateRaw) && rateRaw > 1000 ? rateRaw : 16000;
  if (hargaRp >= 1000) {
    return Number((hargaRp / rate).toFixed(2));
  }
  return Number(hargaRp);
}

function normalizeTopupOrderRow(raw: Record<string, unknown>): TopupOrderRow {
  const jumlahKoin = Math.max(0, Number(raw.jumlah_koin ?? raw.coins ?? 0));
  const hargaRp = Math.max(0, Number(raw.harga_rp ?? raw.amount ?? 0));
  const metode = String(raw.metode ?? raw.payment_method ?? 'Midtrans');
  const amountUsd = inferUsdFromOrderRow(jumlahKoin, hargaRp);
  const kind: 'coin_topup' | 'ad_campaign' = jumlahKoin === 0 ? 'ad_campaign' : 'coin_topup';
  const durationDays: 7 | 30 | undefined =
    kind === 'ad_campaign' ? (amountUsd >= 25 ? 30 : 7) : undefined;

  return {
    id: String(raw.id),
    user_id: String(raw.user_id),
    jumlah_koin: jumlahKoin,
    harga_rp: hargaRp,
    metode,
    status: String(raw.status || 'PENDING'),
    created_at: raw.created_at ? String(raw.created_at) : undefined,
    amount: amountUsd,
    coins: jumlahKoin,
    payment_method: metode,
    kind,
    durationDays,
  };
}

export async function fetchUserTopupOrders(
  supabaseUserId: string,
  limit = 40
): Promise<TopupOrderRow[]> {
  const cfg = requireServiceSupabase();
  const res = await fetch(
    `${cfg.url}/rest/v1/topup_orders?user_id=eq.${encodeURIComponent(
      supabaseUserId
    )}&select=id,user_id,jumlah_koin,harga_rp,metode,status,created_at&order=created_at.desc&limit=${limit}`,
    {
      method: 'GET',
      headers: getServiceHeaders(cfg),
    }
  );
  if (!res.ok) return [];
  const rows = (await res.json().catch(() => [])) as Record<string, unknown>[];
  return (Array.isArray(rows) ? rows : []).map(normalizeTopupOrderRow);
}

export function computeActiveAdCampaigns(orders: TopupOrderRow[]) {
  const now = Date.now();
  return orders
    .filter((o) => Number(o.coins) === 0 && String(o.status).toUpperCase() === 'PAID')
    .map((o) => {
      const amountUsd = Number(o.amount || 0);
      const durationDays: 7 | 30 = o.durationDays || (amountUsd >= 25 ? 30 : 7);
      const startedAt = o.created_at || new Date().toISOString();
      const startMs = Date.parse(startedAt);
      const expiresAt = Number.isFinite(startMs)
        ? new Date(startMs + durationDays * 24 * 60 * 60 * 1000).toISOString()
        : new Date(now + durationDays * 24 * 60 * 60 * 1000).toISOString();
      const expMs = Date.parse(expiresAt);
      const isActive = Number.isFinite(expMs) && expMs > now;
      const remainingDays = isActive ? Math.max(1, Math.ceil((expMs - now) / (24 * 60 * 60 * 1000))) : 0;
      return {
        orderId: o.id,
        durationDays,
        amountUsd,
        paymentMethod: o.payment_method,
        status: o.status,
        startedAt,
        expiresAt,
        isActive,
        remainingDays,
      };
    });
}

// ============================================================================
// STAR GIFTS & ATOMIC TRANSFER (star_gifts + star_transactions + star_transfers + transaksi_koin)
// ============================================================================
export async function fetchStarGiftsCatalog(): Promise<StarGiftRow[]> {
  const cfg = getServerSupabaseConfig();
  const readKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !readKey) {
    throw new Error('Konfigurasi Supabase belum aktif di server.');
  }
  const res = await fetch(`${cfg.url}/rest/v1/star_gifts?select=*`, {
    method: 'GET',
    headers: {
      apikey: readKey,
      Authorization: `Bearer ${readKey}`,
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Gagal memuat katalog hadiah dari Supabase star_gifts: ${errText}`);
  }
  const rows = (await res.json().catch(() => [])) as Record<string, unknown>[];
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r.is_active !== false)
    .map((r) => ({
      id: String(r.id),
      nama: String(r.nama ?? r.name ?? 'Hadiah'),
      harga_coin: Math.max(1, Number(r.harga_coin ?? r.star_price ?? 1)),
      icon: String(r.icon ?? r.image_url ?? '🎁'),
      description: r.description ? String(r.description) : undefined,
    }))
    .sort((a, b) => a.harga_coin - b.harga_coin);
}

export async function sendStarGiftAtomically(params: {
  senderUser: DbUser;
  receiverUser?: DbUser | null;
  receiverSupabaseId?: string | null;
  giftId: string;
  quantity?: number;
}): Promise<
  | {
      ok: true;
      gift: StarGiftRow;
      quantity: number;
      totalCoins: number;
      senderBalance: number;
      receiverSupabaseId: string;
      usedStarTransfers: boolean;
    }
  | {
      ok: false;
      code: 'INSUFFICIENT_BALANCE' | 'GIFT_NOT_FOUND' | 'INVALID_RECEIVER' | 'ERROR';
      status: number;
      error: string;
      balance?: number;
      required?: number;
    }
> {
  const cfg = requireServiceSupabase();
  const senderSupaId = await resolveSupabaseUserIdForDbUser(params.senderUser);

  let receiverSupaId = (params.receiverSupabaseId || '').trim();
  if (!receiverSupaId && params.receiverUser) {
    receiverSupaId = await resolveSupabaseUserIdForDbUser(params.receiverUser);
  }
  if (!receiverSupaId) {
    return {
      ok: false,
      code: 'INVALID_RECEIVER',
      status: 400,
      error: 'Penerima hadiah tidak ditemukan.',
    };
  }
  if (receiverSupaId === senderSupaId) {
    return {
      ok: false,
      code: 'INVALID_RECEIVER',
      status: 400,
      error: 'Tidak dapat mengirim hadiah ke akun Anda sendiri.',
    };
  }

  const gifts = await fetchStarGiftsCatalog();
  const gift = gifts.find((g) => String(g.id) === String(params.giftId));
  if (!gift) {
    return {
      ok: false,
      code: 'GIFT_NOT_FOUND',
      status: 404,
      error: 'Hadiah tidak ditemukan di tabel star_gifts.',
    };
  }

  const qty = Math.max(1, Math.min(99, Math.floor(Number(params.quantity || 1) || 1)));
  const totalCoins = gift.harga_coin * qty;

  // 1. Atomic check & deduction on sender's star_wallets
  const deductResult = await adjustStarWalletBalanceAtomically(senderSupaId, -totalCoins);
  if (!deductResult.ok) {
    return {
      ok: false,
      code: 'INSUFFICIENT_BALANCE',
      status: 402,
      error: 'Saldo tidak cukup, Top Up dulu',
      balance: deductResult.balance,
      required: totalCoins,
    };
  }

  try {
    // 2. Credit receiver's star_wallets
    await adjustStarWalletBalanceAtomically(receiverSupaId, totalCoins);

    // 3. Record transfer in star_transfers (sender_id, receiver_id, gift_id, amount, status)
    let transferId: string | undefined;
    let usedStarTransfers = false;
    const transferRes = await fetch(`${cfg.url}/rest/v1/star_transfers`, {
      method: 'POST',
      headers: getServiceHeaders(cfg, { Prefer: 'return=representation' }),
      body: JSON.stringify({
        sender_id: senderSupaId,
        receiver_id: receiverSupaId,
        gift_id: gift.id,
        amount: totalCoins,
        status: 'completed',
      }),
    }).catch(() => null);
    if (transferRes?.ok) {
      usedStarTransfers = true;
      const trRows = (await transferRes.json().catch(() => [])) as { id?: string }[];
      transferId = trRows?.[0]?.id;
    }

    // 4. Record in star_transactions (live schema: user_id, transaction_type, amount, description, reference_id)
    const keterangan =
      qty > 1 ? `Kirim hadiah ${gift.nama} (x${qty})` : `Kirim hadiah ${gift.nama}`;

    await fetch(`${cfg.url}/rest/v1/star_transactions`, {
      method: 'POST',
      headers: getServiceHeaders(cfg, { Prefer: 'return=minimal' }),
      body: JSON.stringify([
        {
          user_id: senderSupaId,
          transaction_type: 'gift_sent',
          amount: -totalCoins,
          description: keterangan,
          ...(transferId ? { reference_id: transferId } : {}),
        },
        {
          user_id: receiverSupaId,
          transaction_type: 'gift_received',
          amount: totalCoins,
          description: `Terima hadiah ${gift.nama}${qty > 1 ? ` (x${qty})` : ''}`,
          ...(transferId ? { reference_id: transferId } : {}),
        },
      ]),
    }).catch(() => undefined);

    // 5. Log to transaksi_koin (tipe = 'GIFT', jumlah = totalCoins, keterangan = 'Kirim hadiah [nama hadiah]')
    await insertTransaksiKoin({
      user_id: senderSupaId,
      jenis: 'GIFT',
      jumlah: totalCoins,
      keterangan,
      referensi_id: transferId || null,
    });

    return {
      ok: true,
      gift,
      quantity: qty,
      totalCoins,
      senderBalance: deductResult.wallet.balance,
      receiverSupabaseId: receiverSupaId,
      usedStarTransfers,
    };
  } catch (err) {
    // Compensating rollback for sender & receiver if downstream DB persistence fails
    await adjustStarWalletBalanceAtomically(senderSupaId, totalCoins).catch(() => undefined);
    await adjustStarWalletBalanceAtomically(receiverSupaId, -totalCoins).catch(() => undefined);
    return {
      ok: false,
      code: 'ERROR',
      status: 500,
      error: (err as Error).message || 'Gagal memproses pengiriman hadiah.',
    };
  }
}

export async function sendCatalogGiftAtomically(params: {
  senderUser: DbUser;
  receiverUser?: DbUser | null;
  receiverSupabaseId?: string | null;
  giftCode: string;
  giftName: string;
  unitCoins: number;
  quantity?: number;
}): Promise<
  | {
      ok: true;
      quantity: number;
      totalCoins: number;
      senderBalance: number;
      receiverSupabaseId: string;
    }
  | {
      ok: false;
      code: 'INSUFFICIENT_BALANCE' | 'INVALID_RECEIVER' | 'ERROR';
      status: number;
      error: string;
      balance?: number;
      required?: number;
    }
> {
  const cfg = requireServiceSupabase();
  const senderSupaId = await resolveSupabaseUserIdForDbUser(params.senderUser);

  let receiverSupaId = (params.receiverSupabaseId || '').trim();
  if (!receiverSupaId && params.receiverUser) {
    receiverSupaId = await resolveSupabaseUserIdForDbUser(params.receiverUser);
  }
  if (!receiverSupaId) {
    return {
      ok: false,
      code: 'INVALID_RECEIVER',
      status: 400,
      error: 'Penerima hadiah tidak ditemukan.',
    };
  }
  if (receiverSupaId === senderSupaId) {
    return {
      ok: false,
      code: 'INVALID_RECEIVER',
      status: 400,
      error: 'Tidak dapat mengirim hadiah ke akun Anda sendiri.',
    };
  }

  const qty = Math.max(1, Math.min(99, Math.floor(Number(params.quantity || 1) || 1)));
  const unitCoins = Math.max(1, Math.floor(Number(params.unitCoins || 1) || 1));
  const totalCoins = unitCoins * qty;

  const deductResult = await adjustStarWalletBalanceAtomically(senderSupaId, -totalCoins);
  if (!deductResult.ok) {
    return {
      ok: false,
      code: 'INSUFFICIENT_BALANCE',
      status: 402,
      error: 'Saldo tidak cukup, Top Up dulu',
      balance: deductResult.balance,
      required: totalCoins,
    };
  }

  try {
    await adjustStarWalletBalanceAtomically(receiverSupaId, totalCoins);

    const keterangan =
      qty > 1 ? `Kirim hadiah ${params.giftName} (x${qty})` : `Kirim hadiah ${params.giftName}`;

    await fetch(`${cfg.url}/rest/v1/star_transactions`, {
      method: 'POST',
      headers: getServiceHeaders(cfg, { Prefer: 'return=minimal' }),
      body: JSON.stringify([
        {
          user_id: senderSupaId,
          transaction_type: 'gift_sent',
          amount: -totalCoins,
          description: keterangan,
        },
        {
          user_id: receiverSupaId,
          transaction_type: 'gift_received',
          amount: totalCoins,
          description: `Terima hadiah ${params.giftName}${qty > 1 ? ` (x${qty})` : ''}`,
        },
      ]),
    }).catch(() => undefined);

    await insertTransaksiKoin({
      user_id: senderSupaId,
      jenis: 'GIFT',
      jumlah: totalCoins,
      keterangan,
      referensi_id: null,
    });

    return {
      ok: true,
      quantity: qty,
      totalCoins,
      senderBalance: deductResult.wallet.balance,
      receiverSupabaseId: receiverSupaId,
    };
  } catch (err) {
    await adjustStarWalletBalanceAtomically(senderSupaId, totalCoins).catch(() => undefined);
    await adjustStarWalletBalanceAtomically(receiverSupaId, -totalCoins).catch(() => undefined);
    return {
      ok: false,
      code: 'ERROR',
      status: 500,
      error: (err as Error).message || 'Gagal memproses pengiriman hadiah.',
    };
  }
}

export function findServerPackage(packageId: string): TopUpPackageDef | AdPackageDef | null {
  return (
    TOPUP_PACKAGES.find((p) => p.id === packageId) ||
    AD_PACKAGES.find((p) => p.id === packageId) ||
    null
  );
}

export function findPaymentMethodDef(method: string): PaymentMethodDef | null {
  return PAYMENT_METHODS.find((m) => m.id === method) || null;
}

function getMidtransEnabledPayments(method: SupportedPaymentMethod): string[] | undefined {
  switch (method) {
    case 'QRIS':
      return ['other_qris', 'gopay', 'shopeepay'];
    case 'Virtual Account':
      return ['bca_va', 'bni_va', 'bri_va', 'permata_va', 'cimb_va', 'echannel', 'other_va'];
    case 'DANA':
      return ['dana'];
    case 'OVO':
      return ['ovo'];
    case 'Midtrans':
    default:
      return undefined;
  }
}

async function createMidtransSnapOrder(params: {
  orderId: string;
  pkg: TopUpPackageDef | AdPackageDef;
  method: SupportedPaymentMethod;
  user: DbUser;
  appBaseUrl: string;
}): Promise<
  | { ok: true; token: string; redirectUrl: string; clientKey?: string; isSandbox: boolean; grossAmountIdr: number }
  | { ok: false; status: number; code: string; error: string; missingEnv: string[] }
> {
  const serverKey = getEnvSetting('MIDTRANS_SERVER_KEY');
  const clientKey = getEnvSetting('MIDTRANS_CLIENT_KEY');
  if (!serverKey) {
    return {
      ok: false,
      status: 503,
      code: 'MIDTRANS_NOT_CONFIGURED',
      error:
        'Midtrans belum dikonfigurasi di server (MIDTRANS_SERVER_KEY kosong). Pesanan disimpan sebagai PENDING dan saldo tidak ditambahkan.',
      missingEnv: ['MIDTRANS_SERVER_KEY', ...(clientKey ? [] : ['MIDTRANS_CLIENT_KEY'])],
    };
  }

  const isSandbox =
    serverKey.startsWith('SB-') || getEnvSetting('MIDTRANS_IS_PRODUCTION') !== 'true';
  const snapEndpoint = isSandbox
    ? 'https://app.sandbox.midtrans.com/snap/v1/transactions'
    : 'https://app.midtrans.com/snap/v1/transactions';

  const grossAmountIdr = getMidtransAmountIdr(params.pkg.amountUsd);
  const enabledPayments = getMidtransEnabledPayments(params.method);
  const basicAuth = Buffer.from(`${serverKey}:`).toString('base64');

  const body: Record<string, unknown> = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: grossAmountIdr,
    },
    item_details: [
      {
        id: params.pkg.id,
        price: grossAmountIdr,
        quantity: 1,
        name: `JivLaw ${params.pkg.label}`,
      },
    ],
    customer_details: {
      first_name: params.user.displayName || params.user.username,
      email: params.user.email,
    },
    callbacks: {
      finish: `${params.appBaseUrl}/?payment_gateway=midtrans&order_id=${encodeURIComponent(
        params.orderId
      )}`,
    },
    custom_field1: params.pkg.id,
    custom_field2: params.method,
  };
  if (enabledPayments) {
    body.enabled_payments = enabledPayments;
  }

  const res = await fetch(snapEndpoint, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Basic ${basicAuth}`,
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  };

  if (!res.ok || !data?.redirect_url) {
    const detail = Array.isArray(data?.error_messages)
      ? data.error_messages.join(', ')
      : `Midtrans HTTP ${res.status}`;
    return {
      ok: false,
      status: 502,
      code: 'MIDTRANS_GATEWAY_ERROR',
      error: `Gagal membuat transaksi Midtrans (${params.method}): ${detail}`,
      missingEnv: [],
    };
  }

  return {
    ok: true,
    token: String(data.token || ''),
    redirectUrl: String(data.redirect_url),
    clientKey: clientKey || undefined,
    isSandbox,
    grossAmountIdr,
  };
}

async function getPayPalAccessToken(): Promise<{ token: string; baseUrl: string } | null> {
  const clientId = getEnvSetting('PAYPAL_CLIENT_ID');
  const clientSecret = getEnvSetting('PAYPAL_CLIENT_SECRET');
  if (!clientId || !clientSecret) return null;

  const isLive = getEnvSetting('PAYPAL_ENV') === 'live';
  const baseUrl = isLive ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as { access_token?: string };
  if (!data?.access_token) return null;
  return { token: data.access_token, baseUrl };
}

async function createPayPalCheckoutOrder(params: {
  orderId: string;
  pkg: TopUpPackageDef | AdPackageDef;
  appBaseUrl: string;
}): Promise<
  | { ok: true; paypalOrderId: string; approveUrl: string }
  | { ok: false; status: number; code: string; error: string; missingEnv: string[] }
> {
  const clientId = getEnvSetting('PAYPAL_CLIENT_ID');
  const clientSecret = getEnvSetting('PAYPAL_CLIENT_SECRET');
  const missing: string[] = [];
  if (!clientId) missing.push('PAYPAL_CLIENT_ID');
  if (!clientSecret) missing.push('PAYPAL_CLIENT_SECRET');
  if (missing.length > 0) {
    return {
      ok: false,
      status: 503,
      code: 'PAYPAL_NOT_CONFIGURED',
      error:
        'PayPal belum dikonfigurasi di server (PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET kosong). Pesanan disimpan sebagai PENDING.',
      missingEnv: missing,
    };
  }

  const authInfo = await getPayPalAccessToken();
  if (!authInfo) {
    return {
      ok: false,
      status: 502,
      code: 'PAYPAL_AUTH_ERROR',
      error: 'Gagal melakukan autentikasi ke API PayPal.',
      missingEnv: [],
    };
  }

  const returnUrl = `${params.appBaseUrl}/?payment_gateway=paypal&order_id=${encodeURIComponent(
    params.orderId
  )}`;
  const cancelUrl = `${params.appBaseUrl}/?payment_gateway=paypal&cancelled=1&order_id=${encodeURIComponent(
    params.orderId
  )}`;

  const res = await fetch(`${authInfo.baseUrl}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authInfo.token}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': params.orderId,
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: params.orderId,
          custom_id: params.orderId,
          description: `JivLaw ${params.pkg.label}`,
          amount: {
            currency_code: 'USD',
            value: params.pkg.amountUsd.toFixed(2),
          },
        },
      ],
      application_context: {
        brand_name: 'JivLaw',
        user_action: 'PAY_NOW',
        return_url: returnUrl,
        cancel_url: cancelUrl,
      },
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    links?: { rel?: string; href?: string }[];
    message?: string;
  };
  const approveUrl = data?.links?.find((l) => l.rel === 'approve')?.href;
  if (!res.ok || !data?.id || !approveUrl) {
    return {
      ok: false,
      status: 502,
      code: 'PAYPAL_ORDER_ERROR',
      error: `Gagal membuat pesanan PayPal: ${data?.message || `HTTP ${res.status}`}`,
      missingEnv: [],
    };
  }

  return {
    ok: true,
    paypalOrderId: data.id,
    approveUrl,
  };
}

async function createLemonSqueezyCheckout(params: {
  orderId: string;
  supabaseUserId: string;
  pkg: TopUpPackageDef | AdPackageDef;
  user: DbUser;
  appBaseUrl: string;
}): Promise<
  | { ok: true; checkoutUrl: string }
  | { ok: false; status: number; code: string; error: string; missingEnv: string[] }
> {
  const apiKey = getEnvSetting('LEMON_SQUEEZY_API_KEY');
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: 'LEMON_SQUEEZY_NOT_CONFIGURED',
      error:
        'Lemon Squeezy belum dikonfigurasi di server (LEMON_SQUEEZY_API_KEY kosong). Pesanan disimpan sebagai PENDING.',
      missingEnv: ['LEMON_SQUEEZY_API_KEY', 'LEMON_SQUEEZY_WEBHOOK_SECRET'],
    };
  }

  const headers = {
    Accept: 'application/vnd.api+json',
    'Content-Type': 'application/vnd.api+json',
    Authorization: `Bearer ${apiKey}`,
  };

  let storeId = getEnvSetting('LEMON_SQUEEZY_STORE_ID');
  if (!storeId) {
    const storesRes = await fetch('https://api.lemonsqueezy.com/v1/stores', { headers });
    if (storesRes.ok) {
      const storesJson = (await storesRes.json().catch(() => ({}))) as {
        data?: { id?: string }[];
      };
      storeId = String(storesJson?.data?.[0]?.id || '');
    }
  }

  let variantId = getEnvSetting('LEMON_SQUEEZY_VARIANT_ID');
  if (!variantId && storeId) {
    const varRes = await fetch('https://api.lemonsqueezy.com/v1/variants?page[size]=20', {
      headers,
    });
    if (varRes.ok) {
      const varJson = (await varRes.json().catch(() => ({}))) as {
        data?: { id?: string }[];
      };
      variantId = String(varJson?.data?.[0]?.id || '');
    }
  }

  if (!storeId || !variantId) {
    return {
      ok: false,
      status: 503,
      code: 'LEMON_SQUEEZY_STORE_OR_VARIANT_MISSING',
      error:
        'Store atau Variant Lemon Squeezy belum tersedia di akun Lemon Squeezy Anda (LEMON_SQUEEZY_STORE_ID / LEMON_SQUEEZY_VARIANT_ID).',
      missingEnv: [
        ...(!storeId ? ['LEMON_SQUEEZY_STORE_ID'] : []),
        ...(!variantId ? ['LEMON_SQUEEZY_VARIANT_ID'] : []),
      ],
    };
  }

  const customPriceCents = Math.round(params.pkg.amountUsd * 100);
  const res = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      data: {
        type: 'checkouts',
        attributes: {
          custom_price: customPriceCents,
          product_options: {
            name: `JivLaw ${params.pkg.label}`,
            description:
              params.pkg.kind === 'coin_topup'
                ? `Top Up ${params.pkg.coins} Coin JivLaw`
                : `Paket Pasang Iklan ${params.pkg.durationDays} Hari`,
            redirect_url: `${params.appBaseUrl}/?payment_gateway=lemonsqueezy&order_id=${encodeURIComponent(
              params.orderId
            )}`,
          },
          checkout_data: {
            email: params.user.email,
            name: params.user.displayName || params.user.username,
            custom: {
              order_id: params.orderId,
              user_id: params.supabaseUserId,
              package_id: params.pkg.id,
              coins: String(params.pkg.coins),
              amount_usd: String(params.pkg.amountUsd),
            },
          },
        },
        relationships: {
          store: { data: { type: 'stores', id: storeId } },
          variant: { data: { type: 'variants', id: variantId } },
        },
      },
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    data?: { attributes?: { url?: string } };
    errors?: { detail?: string }[];
  };
  const checkoutUrl = data?.data?.attributes?.url;
  if (!res.ok || !checkoutUrl) {
    const errMsg = data?.errors?.map((e) => e.detail).filter(Boolean).join(', ') || `HTTP ${res.status}`;
    return {
      ok: false,
      status: 502,
      code: 'LEMON_SQUEEZY_CHECKOUT_ERROR',
      error: `Gagal membuat checkout Lemon Squeezy: ${errMsg}`,
      missingEnv: [],
    };
  }

  return { ok: true, checkoutUrl };
}

export async function createPaymentOrderAndInitiateGateway(params: {
  user: DbUser;
  packageId: string;
  paymentMethod: SupportedPaymentMethod;
  appBaseUrl: string;
}) {
  const pkg = findServerPackage(params.packageId);
  if (!pkg) {
    return { ok: false as const, status: 400, code: 'INVALID_PACKAGE', error: 'Paket tidak ditemukan.' };
  }
  const methodDef = findPaymentMethodDef(params.paymentMethod);
  if (!methodDef) {
    return {
      ok: false as const,
      status: 400,
      code: 'INVALID_PAYMENT_METHOD',
      error: 'Metode pembayaran tidak valid.',
    };
  }

  const cfg = requireServiceSupabase();
  const supabaseUserId = await resolveSupabaseUserIdForDbUser(params.user);
  const hargaRp = getMidtransAmountIdr(pkg.amountUsd);

  // 1. Insert PENDING record into topup_orders (live columns: user_id, jumlah_koin, harga_rp, metode, status)
  const insertRes = await fetch(`${cfg.url}/rest/v1/topup_orders`, {
    method: 'POST',
    headers: getServiceHeaders(cfg, { Prefer: 'return=representation' }),
    body: JSON.stringify({
      user_id: supabaseUserId,
      jumlah_koin: pkg.coins,
      harga_rp: hargaRp,
      metode: methodDef.id,
      status: 'PENDING',
    }),
  });
  if (!insertRes.ok) {
    const errText = await insertRes.text().catch(() => insertRes.statusText);
    return {
      ok: false as const,
      status: 500,
      code: 'SUPABASE_ORDER_INSERT_FAILED',
      error: `Gagal membuat pesanan di topup_orders: ${errText}`,
    };
  }
  const insertedRows = (await insertRes.json().catch(() => [])) as Record<string, unknown>[];
  const rawOrder = insertedRows[0];
  if (!rawOrder?.id) {
    return {
      ok: false as const,
      status: 500,
      code: 'SUPABASE_ORDER_MISSING',
      error: 'Pesanan topup_orders tidak mengembalikan ID.',
    };
  }
  const order = normalizeTopupOrderRow(rawOrder);

  // 2. Initiate gateway checkout using server-only secrets
  if (methodDef.gateway === 'midtrans') {
    const snap = await createMidtransSnapOrder({
      orderId: String(order.id),
      pkg,
      method: methodDef.id,
      user: params.user,
      appBaseUrl: params.appBaseUrl,
    });
    if (!snap.ok) {
      return {
        ok: false as const,
        status: snap.status,
        code: snap.code,
        error: snap.error,
        missingEnv: snap.missingEnv,
        order,
      };
    }
    return {
      ok: true as const,
      order,
      package: pkg,
      gateway: 'midtrans' as const,
      checkoutUrl: snap.redirectUrl,
      snapToken: snap.token,
      clientKey: snap.clientKey,
      isSandbox: snap.isSandbox,
      grossAmountIdr: snap.grossAmountIdr,
    };
  }

  if (methodDef.gateway === 'paypal') {
    const pp = await createPayPalCheckoutOrder({
      orderId: String(order.id),
      pkg,
      appBaseUrl: params.appBaseUrl,
    });
    if (!pp.ok) {
      return {
        ok: false as const,
        status: pp.status,
        code: pp.code,
        error: pp.error,
        missingEnv: pp.missingEnv,
        order,
      };
    }
    return {
      ok: true as const,
      order,
      package: pkg,
      gateway: 'paypal' as const,
      checkoutUrl: pp.approveUrl,
      paypalOrderId: pp.paypalOrderId,
    };
  }

  const ls = await createLemonSqueezyCheckout({
    orderId: String(order.id),
    supabaseUserId,
    pkg,
    user: params.user,
    appBaseUrl: params.appBaseUrl,
  });
  if (!ls.ok) {
    return {
      ok: false as const,
      status: ls.status,
      code: ls.code,
      error: ls.error,
      missingEnv: ls.missingEnv,
      order,
    };
  }
  return {
    ok: true as const,
    order,
    package: pkg,
    gateway: 'lemonsqueezy' as const,
    checkoutUrl: ls.checkoutUrl,
  };
}

export async function getOrderById(orderId: string): Promise<TopupOrderRow | null> {
  const cfg = requireServiceSupabase();
  const res = await fetch(
    `${cfg.url}/rest/v1/topup_orders?id=eq.${encodeURIComponent(
      orderId
    )}&select=id,user_id,jumlah_koin,harga_rp,metode,status,created_at&limit=1`,
    {
      method: 'GET',
      headers: getServiceHeaders(cfg),
    }
  );
  if (!res.ok) return null;
  const rows = (await res.json().catch(() => [])) as Record<string, unknown>[];
  return rows[0] ? normalizeTopupOrderRow(rows[0]) : null;
}

export async function markOrderFailedIfPending(orderId: string): Promise<TopupOrderRow | null> {
  return withLock(orderFulfillLocks, orderId, async () => {
    const cfg = requireServiceSupabase();
    const res = await fetch(
      `${cfg.url}/rest/v1/topup_orders?id=eq.${encodeURIComponent(orderId)}&status=eq.PENDING`,
      {
        method: 'PATCH',
        headers: getServiceHeaders(cfg, { Prefer: 'return=representation' }),
        body: JSON.stringify({ status: 'FAILED' }),
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json().catch(() => [])) as Record<string, unknown>[];
    return rows[0] ? normalizeTopupOrderRow(rows[0]) : null;
  });
}

/**
 * Atomically transitions topup_orders PENDING -> PAID and fulfills either:
 * - Coin Top Up (jumlah_koin > 0): adds coins to star_wallets.balance & records transaksi_koin (tipe='TOPUP')
 * - Ad Campaign (jumlah_koin === 0): NEVER adds coins to wallet; keeps PAID ad order active for 7/30 days
 */
export async function fulfillPaidOrderAtomically(
  orderId: string
): Promise<{
  ok: boolean;
  alreadyPaid: boolean;
  order?: TopupOrderRow;
  newBalance?: number;
  error?: string;
}> {
  return withLock(orderFulfillLocks, orderId, async () => {
    const cfg = requireServiceSupabase();
    const existing = await getOrderById(orderId);
    if (!existing) {
      return { ok: false, alreadyPaid: false, error: 'Pesanan tidak ditemukan.' };
    }
    if (String(existing.status).toUpperCase() === 'PAID') {
      const w = await getOrEnsureStarWalletBySupabaseId(existing.user_id);
      return { ok: true, alreadyPaid: true, order: existing, newBalance: w.balance };
    }
    if (String(existing.status).toUpperCase() !== 'PENDING') {
      return { ok: false, alreadyPaid: false, error: `Status pesanan saat ini ${existing.status}.` };
    }

    const claimRes = await fetch(
      `${cfg.url}/rest/v1/topup_orders?id=eq.${encodeURIComponent(orderId)}&status=eq.PENDING`,
      {
        method: 'PATCH',
        headers: getServiceHeaders(cfg, { Prefer: 'return=representation' }),
        body: JSON.stringify({ status: 'PAID' }),
      }
    );
    if (!claimRes.ok) {
      const errText = await claimRes.text().catch(() => claimRes.statusText);
      return { ok: false, alreadyPaid: false, error: `Gagal mengklaim topup_orders: ${errText}` };
    }
    const claimedRows = (await claimRes.json().catch(() => [])) as Record<string, unknown>[];
    const rawClaimed = claimedRows[0];
    if (!rawClaimed) {
      const reloaded = await getOrderById(orderId);
      const w = reloaded ? await getOrEnsureStarWalletBySupabaseId(reloaded.user_id) : undefined;
      return {
        ok: Boolean(reloaded && String(reloaded.status).toUpperCase() === 'PAID'),
        alreadyPaid: true,
        order: reloaded || existing,
        newBalance: w?.balance,
      };
    }

    const claimed = normalizeTopupOrderRow(rawClaimed);
    const coinsToCredit = Math.max(0, Math.round(Number(claimed.jumlah_koin || 0)));

    if (coinsToCredit > 0) {
      const walletResult = await adjustStarWalletBalanceAtomically(claimed.user_id, coinsToCredit);
      if (!walletResult.ok) {
        await fetch(
          `${cfg.url}/rest/v1/topup_orders?id=eq.${encodeURIComponent(orderId)}&status=eq.PAID`,
          {
            method: 'PATCH',
            headers: getServiceHeaders(cfg, { Prefer: 'return=minimal' }),
            body: JSON.stringify({ status: 'PENDING' }),
          }
        ).catch(() => undefined);
        return { ok: false, alreadyPaid: false, error: walletResult.error };
      }

      await insertTransaksiKoin({
        user_id: claimed.user_id,
        jenis: 'TOPUP',
        jumlah: coinsToCredit,
        keterangan: `Topup via ${claimed.metode}`,
        referensi_id: claimed.id,
      });

      return {
        ok: true,
        alreadyPaid: false,
        order: claimed,
        newBalance: walletResult.wallet.balance,
      };
    }

    // Ad Package (jumlah_koin === 0): NEVER adds coins to wallet
    const w = await getOrEnsureStarWalletBySupabaseId(claimed.user_id);
    return {
      ok: true,
      alreadyPaid: false,
      order: claimed,
      newBalance: w.balance,
    };
  });
}

export async function handleMidtransWebhookNotification(payload: Record<string, unknown>) {
  const serverKey = getEnvSetting('MIDTRANS_SERVER_KEY');
  if (!serverKey) {
    return { ok: false, status: 503, error: 'MIDTRANS_SERVER_KEY belum dikonfigurasi.' };
  }

  const orderId = String(payload.order_id || '').trim();
  const statusCode = String(payload.status_code || '').trim();
  const grossAmount = String(payload.gross_amount || '').trim();
  const signatureKey = String(payload.signature_key || '').trim();
  const txStatus = String(payload.transaction_status || '').trim().toLowerCase();
  const fraudStatus = String(payload.fraud_status || '').trim().toLowerCase();

  if (!orderId || !statusCode || !grossAmount || !signatureKey) {
    return { ok: false, status: 400, error: 'Payload webhook Midtrans tidak lengkap.' };
  }

  const expectedSig = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');

  const sigBuf = Buffer.from(signatureKey.toLowerCase(), 'utf8');
  const expBuf = Buffer.from(expectedSig.toLowerCase(), 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, status: 401, error: 'Signature Midtrans tidak valid.' };
  }

  const order = await getOrderById(orderId);
  if (!order) {
    return { ok: false, status: 404, error: 'Pesanan tidak ditemukan.' };
  }

  const expectedIdr = Number(order.harga_rp || getMidtransAmountIdr(Number(order.amount || 0)));
  const receivedIdr = Math.round(Number(grossAmount));
  if (!Number.isFinite(receivedIdr) || Math.abs(receivedIdr - expectedIdr) > 100) {
    return { ok: false, status: 400, error: 'Nominal gross_amount Midtrans tidak sesuai pesanan.' };
  }

  if (txStatus === 'settlement' || (txStatus === 'capture' && (fraudStatus === 'accept' || !fraudStatus))) {
    const fulfilled = await fulfillPaidOrderAtomically(orderId);
    return {
      ok: fulfilled.ok,
      status: fulfilled.ok ? 200 : 500,
      action: 'PAID',
      alreadyPaid: fulfilled.alreadyPaid,
      error: fulfilled.error,
    };
  }

  if (txStatus === 'deny' || txStatus === 'cancel' || txStatus === 'expire' || txStatus === 'failure') {
    await markOrderFailedIfPending(orderId);
    return { ok: true, status: 200, action: 'FAILED' };
  }

  return { ok: true, status: 200, action: 'PENDING' };
}

export async function handleLemonSqueezyWebhookNotification(params: {
  rawBody: Buffer | string;
  signatureHeader: string;
  parsedBody: Record<string, unknown>;
}) {
  const secret = getEnvSetting('LEMON_SQUEEZY_WEBHOOK_SECRET');
  if (!secret) {
    return { ok: false, status: 503, error: 'LEMON_SQUEEZY_WEBHOOK_SECRET belum dikonfigurasi.' };
  }

  const sigHex = String(params.signatureHeader || '').trim();
  if (!sigHex) {
    return { ok: false, status: 401, error: 'Header X-Signature Lemon Squeezy kosong.' };
  }

  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(params.rawBody)
    .digest('hex');

  const a = Buffer.from(sigHex, 'utf8');
  const b = Buffer.from(expectedHex, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: 'Signature Lemon Squeezy tidak valid.' };
  }

  const meta = (params.parsedBody.meta || {}) as Record<string, unknown>;
  const eventName = String(meta.event_name || '').toLowerCase();
  const customData = (meta.custom_data || {}) as Record<string, unknown>;
  const dataObj = (params.parsedBody.data || {}) as Record<string, unknown>;
  const attrs = (dataObj.attributes || {}) as Record<string, unknown>;

  const orderId = String(customData.order_id || '').trim();
  if (!orderId) {
    return { ok: false, status: 400, error: 'custom_data.order_id tidak ditemukan di webhook.' };
  }

  const order = await getOrderById(orderId);
  if (!order) {
    return { ok: false, status: 404, error: 'Pesanan tidak ditemukan.' };
  }

  const statusAttr = String(attrs.status || '').toLowerCase();
  if (eventName === 'order_created' && statusAttr === 'paid') {
    const paidTotalCents = Number(attrs.total_usd ?? attrs.total ?? 0);
    const expectedCents = Math.round(Number(order.amount || 0) * 100);
    if (Number.isFinite(paidTotalCents) && paidTotalCents > 0 && paidTotalCents + 5 < expectedCents) {
      return { ok: false, status: 400, error: 'Nominal pembayaran Lemon Squeezy kurang dari harga pesanan.' };
    }
    const fulfilled = await fulfillPaidOrderAtomically(orderId);
    return {
      ok: fulfilled.ok,
      status: fulfilled.ok ? 200 : 500,
      action: 'PAID',
      alreadyPaid: fulfilled.alreadyPaid,
      error: fulfilled.error,
    };
  }

  if (eventName === 'order_refunded' || statusAttr === 'failed' || statusAttr === 'refunded') {
    await markOrderFailedIfPending(orderId);
    return { ok: true, status: 200, action: 'FAILED' };
  }

  return { ok: true, status: 200, action: 'IGNORED' };
}

export async function captureAndVerifyPayPalOrder(params: {
  paypalOrderId: string;
  orderId: string;
  expectedUserSupabaseId: string;
}) {
  const existing = await getOrderById(params.orderId);
  if (!existing || existing.user_id !== params.expectedUserSupabaseId) {
    return { ok: false, status: 404, error: 'Pesanan tidak ditemukan.' };
  }
  if (String(existing.status).toUpperCase() === 'PAID') {
    const w = await getOrEnsureStarWalletBySupabaseId(existing.user_id);
    return { ok: true, status: 200, order: existing, newBalance: w.balance, alreadyPaid: true };
  }

  const authInfo = await getPayPalAccessToken();
  if (!authInfo) {
    return { ok: false, status: 503, error: 'PayPal belum dikonfigurasi di server.' };
  }

  const capRes = await fetch(
    `${authInfo.baseUrl}/v2/checkout/orders/${encodeURIComponent(params.paypalOrderId)}/capture`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authInfo.token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  const capJson = (await capRes.json().catch(() => ({}))) as {
    status?: string;
    purchase_units?: {
      custom_id?: string;
      payments?: {
        captures?: { status?: string; amount?: { value?: string; currency_code?: string } }[];
      };
    }[];
    message?: string;
  };

  if (!capRes.ok || String(capJson.status).toUpperCase() !== 'COMPLETED') {
    return {
      ok: false,
      status: 402,
      error: `Pembayaran PayPal belum selesai (${capJson?.status || capJson?.message || capRes.status}).`,
    };
  }

  const unit = capJson.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  const capturedVal = Number(capture?.amount?.value || 0);
  if (unit?.custom_id && unit.custom_id !== params.orderId) {
    return { ok: false, status: 400, error: 'Order ID PayPal tidak cocok.' };
  }
  if (
    capture?.status?.toUpperCase() !== 'COMPLETED' ||
    Math.abs(capturedVal - Number(existing.amount || 0)) > 0.05
  ) {
    return { ok: false, status: 400, error: 'Nominal capture PayPal tidak valid.' };
  }

  const fulfilled = await fulfillPaidOrderAtomically(params.orderId);
  return {
    ok: fulfilled.ok,
    status: fulfilled.ok ? 200 : 500,
    order: fulfilled.order,
    newBalance: fulfilled.newBalance,
    alreadyPaid: fulfilled.alreadyPaid,
    error: fulfilled.error,
  };
}

export async function handlePayPalWebhookNotification(params: {
  headers: Record<string, string | string[] | undefined>;
  body: Record<string, unknown>;
}) {
  const webhookId = getEnvSetting('PAYPAL_WEBHOOK_ID');
  if (!webhookId) {
    return { ok: false, status: 503, error: 'PAYPAL_WEBHOOK_ID belum dikonfigurasi.' };
  }
  const authInfo = await getPayPalAccessToken();
  if (!authInfo) {
    return { ok: false, status: 503, error: 'PayPal credentials belum dikonfigurasi.' };
  }

  const headerVal = (name: string) => {
    const v = params.headers[name.toLowerCase()];
    return Array.isArray(v) ? v[0] || '' : v || '';
  };

  const verifyRes = await fetch(`${authInfo.baseUrl}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authInfo.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      auth_algo: headerVal('paypal-auth-algo'),
      cert_url: headerVal('paypal-cert-url'),
      transmission_id: headerVal('paypal-transmission-id'),
      transmission_sig: headerVal('paypal-transmission-sig'),
      transmission_time: headerVal('paypal-transmission-time'),
      webhook_id: webhookId,
      webhook_event: params.body,
    }),
  });
  const verifyJson = (await verifyRes.json().catch(() => ({}))) as {
    verification_status?: string;
  };
  if (!verifyRes.ok || verifyJson.verification_status !== 'SUCCESS') {
    return { ok: false, status: 401, error: 'Verifikasi signature webhook PayPal gagal.' };
  }

  const eventType = String(params.body.event_type || '').toUpperCase();
  const resource = (params.body.resource || {}) as Record<string, unknown>;
  const purchaseUnits = (resource.purchase_units as Record<string, unknown>[] | undefined) || [];
  const orderId = String(
    resource.custom_id ||
      purchaseUnits[0]?.custom_id ||
      purchaseUnits[0]?.reference_id ||
      ''
  ).trim();

  if (!orderId) {
    return { ok: true, status: 200, action: 'IGNORED_NO_ORDER_ID' };
  }

  if (eventType === 'PAYMENT.CAPTURE.COMPLETED') {
    const order = await getOrderById(orderId);
    if (!order) return { ok: false, status: 404, error: 'Pesanan tidak ditemukan.' };
    const amt = (resource.amount || {}) as { value?: string };
    const paidVal = Number(amt.value || order.amount);
    if (Math.abs(paidVal - Number(order.amount || 0)) > 0.05) {
      return { ok: false, status: 400, error: 'Nominal webhook PayPal tidak sesuai.' };
    }
    const fulfilled = await fulfillPaidOrderAtomically(orderId);
    return { ok: fulfilled.ok, status: fulfilled.ok ? 200 : 500, action: 'PAID' };
  }

  if (eventType === 'PAYMENT.CAPTURE.DENIED' || eventType === 'PAYMENT.CAPTURE.DECLINED') {
    await markOrderFailedIfPending(orderId);
    return { ok: true, status: 200, action: 'FAILED' };
  }

  return { ok: true, status: 200, action: 'IGNORED' };
}

export async function verifyMidtransOrderStatusWithGateway(params: {
  orderId: string;
  expectedUserSupabaseId: string;
}) {
  const existing = await getOrderById(params.orderId);
  if (!existing || existing.user_id !== params.expectedUserSupabaseId) {
    return { ok: false, status: 404, error: 'Pesanan tidak ditemukan.' };
  }
  if (String(existing.status).toUpperCase() === 'PAID') {
    const w = await getOrEnsureStarWalletBySupabaseId(existing.user_id);
    return { ok: true, status: 200, order: existing, newBalance: w.balance };
  }

  const serverKey = getEnvSetting('MIDTRANS_SERVER_KEY');
  if (!serverKey) {
    const w = await getOrEnsureStarWalletBySupabaseId(existing.user_id);
    return { ok: true, status: 200, order: existing, newBalance: w.balance };
  }

  const isSandbox =
    serverKey.startsWith('SB-') || getEnvSetting('MIDTRANS_IS_PRODUCTION') !== 'true';
  const apiUrl = isSandbox
    ? `https://api.sandbox.midtrans.com/v2/${encodeURIComponent(params.orderId)}/status`
    : `https://api.midtrans.com/v2/${encodeURIComponent(params.orderId)}/status`;
  const basicAuth = Buffer.from(`${serverKey}:`).toString('base64');

  const res = await fetch(apiUrl, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Basic ${basicAuth}`,
    },
  });
  if (!res.ok) {
    const w = await getOrEnsureStarWalletBySupabaseId(existing.user_id);
    return { ok: true, status: 200, order: existing, newBalance: w.balance };
  }
  const statusJson = (await res.json().catch(() => ({}))) as {
    transaction_status?: string;
    fraud_status?: string;
    gross_amount?: string;
  };
  const txStatus = String(statusJson.transaction_status || '').toLowerCase();
  const fraudStatus = String(statusJson.fraud_status || '').toLowerCase();
  if (txStatus === 'settlement' || (txStatus === 'capture' && (fraudStatus === 'accept' || !fraudStatus))) {
    const fulfilled = await fulfillPaidOrderAtomically(params.orderId);
    return {
      ok: fulfilled.ok,
      status: fulfilled.ok ? 200 : 500,
      order: fulfilled.order,
      newBalance: fulfilled.newBalance,
    };
  }
  if (txStatus === 'deny' || txStatus === 'cancel' || txStatus === 'expire' || txStatus === 'failure') {
    const failed = await markOrderFailedIfPending(params.orderId);
    const w = await getOrEnsureStarWalletBySupabaseId(existing.user_id);
    return { ok: true, status: 200, order: failed || existing, newBalance: w.balance };
  }
  const w = await getOrEnsureStarWalletBySupabaseId(existing.user_id);
  return { ok: true, status: 200, order: existing, newBalance: w.balance };
}

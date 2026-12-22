import crypto from 'crypto';
import type { DbUser } from './store.ts';
import { getUserSecurityRole, store } from './store.ts';
import {
  getServerSupabaseConfig,
  type ServerSupabaseConfig,
} from './supabaseMedia.ts';
import {
  inspectSupabasePaymentSchema,
  invalidatePaymentSchemaCache,
  resolveSupabaseUserIdForDbUser,
} from './supabasePayments.ts';
import { recordSecurityAudit } from './securityEngine.ts';

export const SMART_WALLET_14_TABLES = [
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
] as const;

export type SmartWalletTableName = (typeof SMART_WALLET_14_TABLES)[number];

const smartWalletLocks = new Map<string, Promise<unknown>>();

async function withSmartWalletLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = smartWalletLocks.get(key) || Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((res) => {
    release = res;
  });
  const chained = prev.catch(() => undefined).then(() => gate);
  smartWalletLocks.set(key, chained);
  await prev.catch(() => undefined);
  try {
    return await fn();
  } finally {
    release();
    if (smartWalletLocks.get(key) === chained) {
      smartWalletLocks.delete(key);
    }
  }
}

function getHeaders(cfg: ServerSupabaseConfig, extra?: Record<string, string>) {
  return {
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

function requireServiceCfg(): ServerSupabaseConfig {
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured || !cfg.hasServiceRole) {
    throw new Error('Koneksi database keuangan Supabase (Service Role) belum aktif.');
  }
  return cfg;
}

function isUuid(v?: string | null): boolean {
  if (!v) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    v.trim()
  );
}

async function sbGet<T = Record<string, unknown>>(
  cfg: ServerSupabaseConfig,
  path: string
): Promise<T[]> {
  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    method: 'GET',
    headers: getHeaders(cfg),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Supabase GET ${path.split('?')[0]} gagal: ${errText}`);
  }
  const data = (await res.json().catch(() => [])) as T[];
  return Array.isArray(data) ? data : [];
}

async function sbCount(cfg: ServerSupabaseConfig, table: string): Promise<number> {
  const res = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(table)}?select=id&limit=1`, {
    method: 'HEAD',
    headers: getHeaders(cfg, { Prefer: 'count=exact' }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  if (!res || !res.ok) {
    // Fallback for tables whose PK is user_id (e.g. star_wallets)
    const fallbackRes = await fetch(
      `${cfg.url}/rest/v1/${encodeURIComponent(table)}?select=*&limit=1`,
      {
        method: 'GET',
        headers: getHeaders(cfg, { Prefer: 'count=exact' }),
        signal: AbortSignal.timeout(5000),
      }
    ).catch(() => null);
    if (!fallbackRes || !fallbackRes.ok) return 0;
    const range = fallbackRes.headers.get('content-range') || '';
    const total = Number(range.split('/')[1]);
    return Number.isFinite(total) ? total : 0;
  }
  const range = res.headers.get('content-range') || '';
  const total = Number(range.split('/')[1]);
  return Number.isFinite(total) ? total : 0;
}

async function sbPost<T = Record<string, unknown>>(
  cfg: ServerSupabaseConfig,
  table: string,
  body: unknown,
  prefer = 'return=representation'
): Promise<T[]> {
  const res = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(table)}`, {
    method: 'POST',
    headers: getHeaders(cfg, { Prefer: prefer }),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Supabase INSERT ${table} gagal: ${errText}`);
  }
  if (prefer.includes('return=minimal')) return [];
  const data = (await res.json().catch(() => [])) as T[];
  return Array.isArray(data) ? data : [];
}

async function sbPatch<T = Record<string, unknown>>(
  cfg: ServerSupabaseConfig,
  path: string,
  body: unknown,
  prefer = 'return=representation'
): Promise<T[]> {
  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    method: 'PATCH',
    headers: getHeaders(cfg, { Prefer: prefer }),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Supabase PATCH ${path.split('?')[0]} gagal: ${errText}`);
  }
  if (prefer.includes('return=minimal')) return [];
  const data = (await res.json().catch(() => [])) as T[];
  return Array.isArray(data) ? data : [];
}

async function sbDelete(cfg: ServerSupabaseConfig, path: string): Promise<void> {
  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    method: 'DELETE',
    headers: getHeaders(cfg),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Supabase DELETE ${path.split('?')[0]} gagal: ${errText}`);
  }
}

export interface PlatformWalletRow {
  id: string;
  wallet_name: string;
  currency: string;
  balance: number;
  total_revenue: number;
  total_withdrawn: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface AdminUserRecord {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  role: string;
  permissions: Record<string, unknown>;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface SmartWalletConfig {
  liveHostSharePercent: number;
  livePlatformSharePercent: number;
  minPayoutAmount: number;
  autoSettlementEnabled: boolean;
  currency: string;
}

const DEFAULT_WALLET_CONFIG: SmartWalletConfig = {
  liveHostSharePercent: 70,
  livePlatformSharePercent: 30,
  minPayoutAmount: 50_000,
  autoSettlementEnabled: true,
  currency: 'IDR',
};

// ============================================================================
// ADMIN RBAC & ACTIVITY LOGGING (admin_users + admin_activity_logs)
// ============================================================================
export async function findAdminUserRow(
  cfg: ServerSupabaseConfig,
  user: DbUser
): Promise<AdminUserRecord | null> {
  const email = (user.email || '').trim().toLowerCase();
  const supaId = isUuid(user.supabaseUserId) ? user.supabaseUserId! : isUuid(user.id) ? user.id : null;

  if (supaId) {
    const bySupa = await sbGet<AdminUserRecord>(
      cfg,
      `admin_users?user_id=eq.${encodeURIComponent(supaId)}&select=*&limit=1`
    ).catch(() => []);
    if (bySupa[0]) return bySupa[0];
  }
  if (email) {
    const byEmail = await sbGet<AdminUserRecord>(
      cfg,
      `admin_users?email=ilike.${encodeURIComponent(email)}&select=*&limit=1`
    ).catch(() => []);
    if (byEmail[0]) return byEmail[0];
  }
  return null;
}

export async function verifySmartWalletAdminAccess(user: DbUser): Promise<{
  allowed: boolean;
  role: string;
  adminRecord: AdminUserRecord | null;
  reason?: string;
}> {
  const localSecRole = getUserSecurityRole(user);
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured || !cfg.hasServiceRole) {
    return {
      allowed: localSecRole === 'super_admin',
      role: localSecRole,
      adminRecord: null,
      reason:
        localSecRole === 'super_admin'
          ? undefined
          : 'Smart Wallet hanya dapat diakses oleh Admin berizin.',
    };
  }

  const adminRecord = await findAdminUserRow(cfg, user);
  if (adminRecord) {
    if (String(adminRecord.status || '').toLowerCase() !== 'active') {
      return {
        allowed: false,
        role: adminRecord.role || 'inactive',
        adminRecord,
        reason: 'Akun Admin pada tabel admin_users berstatus nonaktif.',
      };
    }
    const roleLower = String(adminRecord.role || '').toLowerCase();
    const perms =
      adminRecord.permissions && typeof adminRecord.permissions === 'object'
        ? adminRecord.permissions
        : {};
    const hasWalletAccess =
      roleLower === 'super_admin' ||
      roleLower === 'admin' ||
      roleLower === 'finance_admin' ||
      roleLower === 'owner' ||
      perms.canAccessSmartWallet === true ||
      perms.smart_wallet === true ||
      perms.finance === true;

    if (hasWalletAccess) {
      return { allowed: true, role: adminRecord.role || localSecRole, adminRecord };
    }
  }

  if (localSecRole === 'super_admin') {
    const ensured = await ensureAdminUserRow(cfg, user);
    return { allowed: true, role: 'super_admin', adminRecord: ensured };
  }

  return {
    allowed: false,
    role: localSecRole,
    adminRecord,
    reason: 'Akses ditolak: Smart Wallet hanya tersedia untuk Admin Jivlo yang memiliki izin keuangan.',
  };
}

export async function ensureAdminUserRow(
  cfg: ServerSupabaseConfig,
  user: DbUser
): Promise<AdminUserRecord | null> {
  const existing = await findAdminUserRow(cfg, user);
  const supaId = await resolveSupabaseUserIdForDbUser(user).catch(() =>
    isUuid(user.supabaseUserId) ? user.supabaseUserId! : isUuid(user.id) ? user.id : null
  );
  if (existing) {
    // Repair user_id link if missing
    if (!existing.user_id && supaId) {
      const patched = await sbPatch<AdminUserRecord>(
        cfg,
        `admin_users?id=eq.${encodeURIComponent(existing.id)}`,
        { user_id: supaId, updated_at: new Date().toISOString() }
      ).catch(() => []);
      if (patched[0]) return patched[0];
    }
    return existing;
  }

  const email = (user.email || '').trim().toLowerCase();
  const role = getUserSecurityRole(user) === 'super_admin' ? 'super_admin' : 'admin';
  const rows = await sbPost<AdminUserRecord>(cfg, 'admin_users', {
    ...(supaId ? { user_id: supaId } : {}),
    full_name: user.displayName || user.username || 'Admin Jivlo',
    email: email || `${user.username}@jivlaw.app`,
    role,
    permissions: {
      canAccessSmartWallet: true,
      canViewRevenue: true,
      canManagePayouts: role === 'super_admin',
      canManageBanks: role === 'super_admin',
      canSettleRevenue: role === 'super_admin',
    },
    status: 'active',
  }).catch(() => []);
  return rows[0] || null;
}

export async function logAdminActivity(params: {
  actor: DbUser;
  action: string;
  targetTable: SmartWalletTableName | string;
  targetId?: string;
  description: string;
  ipAddress?: string;
  status?: 'success' | 'denied';
}): Promise<void> {
  recordSecurityAudit({
    actor: params.actor,
    layer: getUserSecurityRole(params.actor) === 'super_admin' ? 'super_admin' : 'moderator',
    action: params.action,
    targetType: params.targetTable,
    targetId: params.targetId || '',
    details: params.description,
    ipAddress: params.ipAddress,
    status: params.status || 'success',
  });

  const cfg = getServerSupabaseConfig();
  if (!cfg.configured || !cfg.hasServiceRole) return;
  try {
    const adminRow = await ensureAdminUserRow(cfg, params.actor);
    if (!adminRow?.id) return;
    await sbPost(
      cfg,
      'admin_activity_logs',
      {
        admin_user_id: adminRow.id,
        action: params.action,
        target_table: params.targetTable,
        target_id: params.targetId || '',
        description: params.description,
      },
      'return=minimal'
    );
  } catch {
    // Non-blocking audit log fallback already recorded to security audit
  }
}

// ============================================================================
// MAIN PLATFORM WALLET & SETTINGS HELPERS
// ============================================================================
export async function getOrEnsureMainPlatformWallet(
  cfg: ServerSupabaseConfig
): Promise<PlatformWalletRow> {
  const rows = await sbGet<Record<string, unknown>>(
    cfg,
    'platform_wallets?select=*&order=created_at.asc&limit=5'
  );
  const preferred =
    rows.find((r) => String(r.status || '').toLowerCase() === 'active') || rows[0];
  if (preferred) {
    return {
      id: String(preferred.id),
      wallet_name: String(preferred.wallet_name || 'Jivlo Official'),
      currency: String(preferred.currency || 'IDR'),
      balance: Number(preferred.balance || 0),
      total_revenue: Number(preferred.total_revenue || 0),
      total_withdrawn: Number(preferred.total_withdrawn || 0),
      status: String(preferred.status || 'active'),
      created_at: String(preferred.created_at || new Date().toISOString()),
      updated_at: String(preferred.updated_at || new Date().toISOString()),
    };
  }

  const created = await sbPost<Record<string, unknown>>(cfg, 'platform_wallets', {
    wallet_name: 'Jivlo Official',
    currency: 'IDR',
    balance: 0,
    total_revenue: 0,
    total_withdrawn: 0,
    status: 'active',
  });
  const w = created[0] || {};
  return {
    id: String(w.id),
    wallet_name: String(w.wallet_name || 'Jivlo Official'),
    currency: String(w.currency || 'IDR'),
    balance: Number(w.balance || 0),
    total_revenue: Number(w.total_revenue || 0),
    total_withdrawn: Number(w.total_withdrawn || 0),
    status: String(w.status || 'active'),
    created_at: String(w.created_at || new Date().toISOString()),
    updated_at: String(w.updated_at || new Date().toISOString()),
  };
}

export async function getSmartWalletSettings(cfg: ServerSupabaseConfig): Promise<SmartWalletConfig> {
  const rows = await sbGet<Record<string, unknown>>(
    cfg,
    'admin_settings?setting_key=eq.smart_wallet_config&select=*&limit=1'
  ).catch(() => []);
  const val = rows[0]?.setting_value;
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const hostPct = Math.min(90, Math.max(50, Number(obj.liveHostSharePercent ?? 70)));
    return {
      liveHostSharePercent: Number.isFinite(hostPct) ? hostPct : 70,
      livePlatformSharePercent: 100 - (Number.isFinite(hostPct) ? hostPct : 70),
      minPayoutAmount: Math.max(1000, Number(obj.minPayoutAmount ?? 50_000)),
      autoSettlementEnabled: obj.autoSettlementEnabled !== false,
      currency: typeof obj.currency === 'string' && obj.currency ? obj.currency : 'IDR',
    };
  }
  return { ...DEFAULT_WALLET_CONFIG };
}

export async function updateSmartWalletSettings(
  actor: DbUser,
  patch: Partial<SmartWalletConfig>,
  ipAddress?: string
): Promise<SmartWalletConfig> {
  const cfg = requireServiceCfg();
  const adminRow = await ensureAdminUserRow(cfg, actor);
  const current = await getSmartWalletSettings(cfg);
  // Enforce fixed 70% Host / 30% Jivlo split rule unless explicitly adjusted within safe bounds, keeping sum = 100%
  const nextHostPct =
    typeof patch.liveHostSharePercent === 'number' && Number.isFinite(patch.liveHostSharePercent)
      ? Math.max(50, Math.min(90, Math.round(patch.liveHostSharePercent)))
      : current.liveHostSharePercent;
  const next: SmartWalletConfig = {
    liveHostSharePercent: nextHostPct,
    livePlatformSharePercent: 100 - nextHostPct,
    minPayoutAmount:
      typeof patch.minPayoutAmount === 'number' && Number.isFinite(patch.minPayoutAmount)
        ? Math.max(1, Math.floor(patch.minPayoutAmount))
        : current.minPayoutAmount,
    autoSettlementEnabled:
      typeof patch.autoSettlementEnabled === 'boolean'
        ? patch.autoSettlementEnabled
        : current.autoSettlementEnabled,
    currency:
      typeof patch.currency === 'string' && patch.currency.trim()
        ? patch.currency.trim().toUpperCase().slice(0, 8)
        : current.currency,
  };

  const existing = await sbGet<Record<string, unknown>>(
    cfg,
    'admin_settings?setting_key=eq.smart_wallet_config&select=id&limit=1'
  ).catch(() => []);

  if (existing[0]?.id) {
    await sbPatch(
      cfg,
      `admin_settings?id=eq.${encodeURIComponent(String(existing[0].id))}`,
      {
        setting_value: next,
        ...(adminRow?.id ? { updated_by: adminRow.id } : {}),
        updated_at: new Date().toISOString(),
      },
      'return=minimal'
    );
  } else {
    await sbPost(
      cfg,
      'admin_settings',
      {
        setting_key: 'smart_wallet_config',
        setting_value: next,
        ...(adminRow?.id ? { updated_by: adminRow.id } : {}),
      },
      'return=minimal'
    );
  }

  await logAdminActivity({
    actor,
    action: 'update_smart_wallet_settings',
    targetTable: 'admin_settings',
    targetId: 'smart_wallet_config',
    description: `Pengaturan Smart Wallet diperbarui (Split LIVE ${next.liveHostSharePercent}/${next.livePlatformSharePercent}, Min Tarik ${next.minPayoutAmount}).`,
    ipAddress,
  });

  return next;
}

// ============================================================================
// CREATOR EARNINGS WALLET (wallets + wallet_transactions) — ISOLATED FROM ADMIN
// ============================================================================
async function getOrEnsureCreatorWallet(
  cfg: ServerSupabaseConfig,
  userSupabaseId: string
): Promise<{ id: string; user_id: string; balance: number; total_earning: number; total_withdrawn: number }> {
  const existing = await sbGet<Record<string, unknown>>(
    cfg,
    `wallets?user_id=eq.${encodeURIComponent(userSupabaseId)}&select=*&limit=1`
  );
  if (existing[0]) {
    return {
      id: String(existing[0].id),
      user_id: String(existing[0].user_id),
      balance: Number(existing[0].balance || 0),
      total_earning: Number(existing[0].total_earning || 0),
      total_withdrawn: Number(existing[0].total_withdrawn || 0),
    };
  }
  const created = await sbPost<Record<string, unknown>>(cfg, 'wallets', {
    user_id: userSupabaseId,
    balance: 0,
    total_earning: 0,
    total_withdrawn: 0,
  });
  const row = created[0] || {};
  return {
    id: String(row.id),
    user_id: String(row.user_id || userSupabaseId),
    balance: Number(row.balance || 0),
    total_earning: Number(row.total_earning || 0),
    total_withdrawn: Number(row.total_withdrawn || 0),
  };
}

async function creditCreatorEarningsWallet(params: {
  cfg: ServerSupabaseConfig;
  hostSupabaseId: string;
  amount: number;
  description: string;
}): Promise<void> {
  if (params.amount <= 0) return;
  await withSmartWalletLock(`creator_wallet:${params.hostSupabaseId}`, async () => {
    const wallet = await getOrEnsureCreatorWallet(params.cfg, params.hostSupabaseId);
    const nextBalance = wallet.balance + params.amount;
    const nextTotalEarning = wallet.total_earning + params.amount;
    await sbPatch(
      params.cfg,
      `wallets?id=eq.${encodeURIComponent(wallet.id)}`,
      {
        balance: nextBalance,
        total_earning: nextTotalEarning,
        updated_at: new Date().toISOString(),
      },
      'return=minimal'
    );
    await sbPost(
      params.cfg,
      'wallet_transactions',
      {
        wallet_id: wallet.id,
        user_id: params.hostSupabaseId,
        type: 'live_gift_creator_share',
        amount: params.amount,
        description: params.description,
        status: 'completed',
      },
      'return=minimal'
    );
  });
}

// ============================================================================
// AUTOMATIC 70% CREATOR / 30% JIVLO LIVE GIFT REVENUE SPLIT
// ============================================================================
export async function recordLiveGiftRevenueSplit(params: {
  sourceId: string;
  liveSessionId: string;
  senderUser: DbUser;
  hostUser: DbUser | null;
  hostSupabaseId?: string | null;
  giftId: string;
  giftName: string;
  starQuantity: number;
  grossAmount: number;
  providerFee?: number;
}): Promise<{ ok: boolean; deduplicated?: boolean; revenueId?: string; hostShare: number; platformShare: number }> {
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured || !cfg.hasServiceRole) {
    return { ok: false, hostShare: 0, platformShare: 0 };
  }

  const normalizedSourceId = params.sourceId.trim();
  if (!normalizedSourceId || params.grossAmount <= 0) {
    return { ok: false, hostShare: 0, platformShare: 0 };
  }

  return withSmartWalletLock(`live_gift_rev:${normalizedSourceId}`, async () => {
    // 1. Idempotency check in platform_revenue
    const existingRev = await sbGet<Record<string, unknown>>(
      cfg,
      `platform_revenue?source_type=eq.live_gift&source_id=eq.${encodeURIComponent(normalizedSourceId)}&select=id,host_share,platform_share&limit=1`
    ).catch(() => []);
    if (existingRev[0]?.id) {
      return {
        ok: true,
        deduplicated: true,
        revenueId: String(existingRev[0].id),
        hostShare: Number(existingRev[0].host_share || 0),
        platformShare: Number(existingRev[0].platform_share || 0),
      };
    }

    const senderSupaId = await resolveSupabaseUserIdForDbUser(params.senderUser).catch(() => null);
    let hostSupaId =
      params.hostSupabaseId && isUuid(params.hostSupabaseId) ? params.hostSupabaseId : null;
    if (!hostSupaId && params.hostUser) {
      hostSupaId = await resolveSupabaseUserIdForDbUser(params.hostUser).catch(() => null);
    }

    const gross = Math.max(0, Math.round(params.grossAmount));
    const providerFee = Math.max(0, Math.round(params.providerFee || 0));
    const distributable = Math.max(0, gross - providerFee);
    // Strict 70% Creator / 30% Jivlo Platform split
    const hostShare = Math.round(distributable * 0.7);
    const platformShare = Math.max(0, distributable - hostShare);
    const description = `Bagi hasil LIVE Gift ${params.giftName} (${params.starQuantity} Star) — Creator 70% / Jivlo 30%`;

    // 2. Credit Creator Earnings Wallet (wallets + wallet_transactions) ONLY with 70% share
    if (hostSupaId && hostShare > 0) {
      await creditCreatorEarningsWallet({
        cfg,
        hostSupabaseId: hostSupaId,
        amount: hostShare,
        description: `Pendapatan 70% LIVE Gift ${params.giftName} (${params.starQuantity} Star)`,
      }).catch(() => undefined);
    }

    // 3. Record 30% Jivlo Revenue in platform_revenue + platform_wallets + platform_wallet_transactions
    const wallet = await withSmartWalletLock('main_platform_wallet', async () => {
      return getOrEnsureMainPlatformWallet(cfg);
    });

    let revenueId: string | undefined;
    // Try Supabase RPC record_platform_revenue first if available
    const rpcRes = await fetch(`${cfg.url}/rest/v1/rpc/record_platform_revenue`, {
      method: 'POST',
      headers: getHeaders(cfg),
      body: JSON.stringify({
        p_source_type: 'live_gift',
        p_source_id: normalizedSourceId,
        p_gross_amount: gross,
        p_host_share: hostShare,
        p_provider_fee: providerFee,
        p_platform_share: platformShare,
        p_description: description,
      }),
      signal: AbortSignal.timeout(7000),
    }).catch(() => null);

    if (rpcRes?.ok) {
      const rpcBody = await rpcRes.json().catch(() => null);
      if (typeof rpcBody === 'string' && isUuid(rpcBody)) {
        revenueId = rpcBody;
      } else if (rpcBody && typeof rpcBody === 'object') {
        const obj = rpcBody as Record<string, unknown>;
        if (typeof obj.id === 'string') revenueId = obj.id;
        else if (typeof obj.revenue_id === 'string') revenueId = obj.revenue_id;
      }
      if (!revenueId) {
        const lookup = await sbGet<Record<string, unknown>>(
          cfg,
          `platform_revenue?source_type=eq.live_gift&source_id=eq.${encodeURIComponent(normalizedSourceId)}&select=id&limit=1`
        ).catch(() => []);
        if (lookup[0]?.id) revenueId = String(lookup[0].id);
      }
    }

    if (!revenueId) {
      // Atomic serialized fallback directly across platform_revenue -> platform_wallets -> platform_wallet_transactions
      const revRows = await withSmartWalletLock(`platform_wallet:${wallet.id}`, async () => {
        const freshWallet = await getOrEnsureMainPlatformWallet(cfg);
        const revInsert = await sbPost<Record<string, unknown>>(cfg, 'platform_revenue', {
          wallet_id: freshWallet.id,
          source_type: 'live_gift',
          source_id: normalizedSourceId,
          gross_amount: gross,
          host_share: hostShare,
          provider_fee: providerFee,
          platform_share: platformShare,
          credited_amount: platformShare,
          status: 'success',
          description,
        });
        const newRevId = String(revInsert[0]?.id || '');
        const balBefore = freshWallet.balance;
        const balAfter = balBefore + platformShare;
        await sbPatch(
          cfg,
          `platform_wallets?id=eq.${encodeURIComponent(freshWallet.id)}`,
          {
            balance: balAfter,
            total_revenue: freshWallet.total_revenue + platformShare,
            updated_at: new Date().toISOString(),
          },
          'return=minimal'
        );
        await sbPost(
          cfg,
          'platform_wallet_transactions',
          {
            wallet_id: freshWallet.id,
            revenue_id: newRevId || null,
            transaction_type: 'live_gift_commission',
            direction: 'in',
            amount: platformShare,
            balance_before: balBefore,
            balance_after: balAfter,
            reference_code: `LIVE-${normalizedSourceId.slice(0, 18)}`,
            description,
          },
          'return=minimal'
        );
        return newRevId;
      });
      revenueId = revRows;
    }

    // 4. Insert linked row into live_gift_revenue (FK -> platform_revenue.id)
    if (revenueId) {
      await sbPost(
        cfg,
        'live_gift_revenue',
        {
          revenue_id: revenueId,
          live_session_id: params.liveSessionId,
          ...(senderSupaId ? { sender_user_id: senderSupaId } : {}),
          ...(hostSupaId ? { host_user_id: hostSupaId } : {}),
          gift_id: params.giftId,
          star_quantity: Math.max(1, Math.round(params.starQuantity)),
          gross_amount: gross,
          host_share: hostShare,
          platform_share: platformShare,
          provider_fee: providerFee,
        },
        'return=minimal'
      ).catch(() => undefined);
    }

    return { ok: true, revenueId, hostShare, platformShare };
  });
}

// ============================================================================
// RECORD & SETTLE PLATFORM REVENUE (Marketplace, Mobility, Advertising, Commission)
// ============================================================================
export async function recordPlatformServiceRevenue(params: {
  actor: DbUser;
  sourceType: 'marketplace' | 'mobility' | 'advertising' | 'platform_commission' | 'live_gift';
  sourceId: string;
  grossAmount: number;
  hostShare?: number;
  providerFee?: number;
  platformShare?: number;
  status?: 'success' | 'pending';
  description: string;
  metadata?: {
    orderId?: string;
    sellerId?: string;
    buyerId?: string;
    driverId?: string;
    customerId?: string;
    advertisingProvider?: string;
    campaignId?: string;
    impressions?: number;
    clicks?: number;
    reportDate?: string;
  };
  ipAddress?: string;
}): Promise<{ revenue: Record<string, unknown>; deduplicated?: boolean }> {
  const cfg = requireServiceCfg();
  const sourceId = params.sourceId.trim();
  if (!sourceId) throw new Error('ID sumber transaksi wajib diisi.');
  const gross = Math.max(0, Math.round(params.grossAmount));
  if (!Number.isFinite(gross) || gross <= 0) {
    throw new Error('Nominal bruto harus lebih besar dari 0.');
  }

  return withSmartWalletLock(`rev:${params.sourceType}:${sourceId}`, async () => {
    const existing = await sbGet<Record<string, unknown>>(
      cfg,
      `platform_revenue?source_type=eq.${encodeURIComponent(params.sourceType)}&source_id=eq.${encodeURIComponent(sourceId)}&select=*&limit=1`
    );
    if (existing[0]) {
      return { revenue: existing[0], deduplicated: true };
    }

    const wallet = await getOrEnsureMainPlatformWallet(cfg);
    const providerFee = Math.max(0, Math.round(params.providerFee || 0));
    let hostShare = Math.max(0, Math.round(params.hostShare || 0));
    let platformShare =
      params.platformShare !== undefined
        ? Math.max(0, Math.round(params.platformShare))
        : Math.max(0, gross - providerFee - hostShare);

    if (params.sourceType === 'live_gift' && params.hostShare === undefined && params.platformShare === undefined) {
      const distributable = Math.max(0, gross - providerFee);
      hostShare = Math.round(distributable * 0.7);
      platformShare = Math.max(0, distributable - hostShare);
    }

    const status = params.status === 'pending' ? 'pending' : 'success';
    const creditedAmount = status === 'success' ? platformShare : 0;

    const insertedRev = await withSmartWalletLock(`platform_wallet:${wallet.id}`, async () => {
      const freshWallet = await getOrEnsureMainPlatformWallet(cfg);
      const revRows = await sbPost<Record<string, unknown>>(cfg, 'platform_revenue', {
        wallet_id: freshWallet.id,
        source_type: params.sourceType,
        source_id: sourceId,
        gross_amount: gross,
        host_share: hostShare,
        provider_fee: providerFee,
        platform_share: platformShare,
        credited_amount: creditedAmount,
        status,
        description: params.description.trim() || `Pendapatan ${params.sourceType} (${sourceId})`,
      });
      const rev = revRows[0];
      const revId = String(rev?.id || '');

      if (status === 'success' && platformShare > 0) {
        const balBefore = freshWallet.balance;
        const balAfter = balBefore + platformShare;
        await sbPatch(
          cfg,
          `platform_wallets?id=eq.${encodeURIComponent(freshWallet.id)}`,
          {
            balance: balAfter,
            total_revenue: freshWallet.total_revenue + platformShare,
            updated_at: new Date().toISOString(),
          },
          'return=minimal'
        );
        await sbPost(
          cfg,
          'platform_wallet_transactions',
          {
            wallet_id: freshWallet.id,
            revenue_id: revId || null,
            transaction_type: `${params.sourceType}_revenue`,
            direction: 'in',
            amount: platformShare,
            balance_before: balBefore,
            balance_after: balAfter,
            reference_code: `${params.sourceType.toUpperCase()}-${sourceId.slice(0, 18)}`,
            description: params.description.trim(),
          },
          'return=minimal'
        );
      }

      return rev;
    });

    const revId = String(insertedRev?.id || '');
    const meta = params.metadata || {};

    if (revId && params.sourceType === 'marketplace') {
      await sbPost(
        cfg,
        'marketplace_revenue',
        {
          revenue_id: revId,
          order_id: meta.orderId || sourceId,
          ...(isUuid(meta.sellerId) ? { seller_id: meta.sellerId } : {}),
          ...(isUuid(meta.buyerId) ? { buyer_id: meta.buyerId } : {}),
          order_amount: gross,
          platform_fee: platformShare,
          provider_fee: providerFee,
          net_amount: platformShare,
        },
        'return=minimal'
      ).catch(() => undefined);
    } else if (revId && params.sourceType === 'mobility') {
      await sbPost(
        cfg,
        'mobility_revenue',
        {
          revenue_id: revId,
          order_id: meta.orderId || sourceId,
          ...(isUuid(meta.driverId) ? { driver_id: meta.driverId } : {}),
          ...(isUuid(meta.customerId) ? { customer_id: meta.customerId } : {}),
          order_amount: gross,
          platform_fee: platformShare,
          provider_fee: providerFee,
          net_amount: platformShare,
        },
        'return=minimal'
      ).catch(() => undefined);
    } else if (revId && params.sourceType === 'advertising') {
      await sbPost(
        cfg,
        'advertising_revenue',
        {
          revenue_id: revId,
          advertising_provider: meta.advertisingProvider || 'Jivlo Ads Direct',
          campaign_id: meta.campaignId || sourceId,
          impressions: Math.max(0, Math.round(meta.impressions || 0)),
          clicks: Math.max(0, Math.round(meta.clicks || 0)),
          gross_amount: gross,
          provider_fee: providerFee,
          net_amount: platformShare,
          report_date: meta.reportDate || new Date().toISOString().slice(0, 10),
        },
        'return=minimal'
      ).catch(() => undefined);
    }

    await logAdminActivity({
      actor: params.actor,
      action: 'record_platform_revenue',
      targetTable: 'platform_revenue',
      targetId: revId || sourceId,
      description: `Mencatat pendapatan ${params.sourceType} (${status}): bruto ${gross}, bagian Jivlo ${platformShare}.`,
      ipAddress: params.ipAddress,
    });

    return { revenue: insertedRev };
  });
}

export async function settlePendingPlatformRevenue(
  actor: DbUser,
  revenueId: string,
  ipAddress?: string
): Promise<{ revenue: Record<string, unknown>; wallet: PlatformWalletRow }> {
  const cfg = requireServiceCfg();
  if (!isUuid(revenueId)) throw new Error('ID revenue tidak valid.');

  return withSmartWalletLock(`settle:${revenueId}`, async () => {
    const rows = await sbGet<Record<string, unknown>>(
      cfg,
      `platform_revenue?id=eq.${encodeURIComponent(revenueId)}&select=*&limit=1`
    );
    const rev = rows[0];
    if (!rev) throw new Error('Data pendapatan tidak ditemukan.');
    const curStatus = String(rev.status || '').toLowerCase();
    if (curStatus === 'success' || curStatus === 'settled' || curStatus === 'completed') {
      const wallet = await getOrEnsureMainPlatformWallet(cfg);
      return { revenue: rev, wallet };
    }

    const creditAmount = Math.max(0, Number(rev.platform_share || 0));
    const result = await withSmartWalletLock(`platform_wallet:${rev.wallet_id || 'main'}`, async () => {
      const wallet = await getOrEnsureMainPlatformWallet(cfg);
      const existingTx = await sbGet<Record<string, unknown>>(
        cfg,
        `platform_wallet_transactions?revenue_id=eq.${encodeURIComponent(revenueId)}&direction=eq.in&select=id&limit=1`
      ).catch(() => []);

      const updatedRevRows = await sbPatch<Record<string, unknown>>(
        cfg,
        `platform_revenue?id=eq.${encodeURIComponent(revenueId)}`,
        {
          wallet_id: wallet.id,
          credited_amount: creditAmount,
          status: 'success',
        }
      );

      let nextWallet = wallet;
      if (!existingTx[0] && creditAmount > 0) {
        const balBefore = wallet.balance;
        const balAfter = balBefore + creditAmount;
        await sbPatch(
          cfg,
          `platform_wallets?id=eq.${encodeURIComponent(wallet.id)}`,
          {
            balance: balAfter,
            total_revenue: wallet.total_revenue + creditAmount,
            updated_at: new Date().toISOString(),
          },
          'return=minimal'
        );
        await sbPost(
          cfg,
          'platform_wallet_transactions',
          {
            wallet_id: wallet.id,
            revenue_id: revenueId,
            transaction_type: `${String(rev.source_type || 'platform')}_settlement`,
            direction: 'in',
            amount: creditAmount,
            balance_before: balBefore,
            balance_after: balAfter,
            reference_code: `SET-${revenueId.slice(0, 12).toUpperCase()}`,
            description: `Settlement: ${String(rev.description || rev.source_type || revenueId)}`,
          },
          'return=minimal'
        );
        nextWallet = {
          ...wallet,
          balance: balAfter,
          total_revenue: wallet.total_revenue + creditAmount,
        };
      }
      return { revenue: updatedRevRows[0] || rev, wallet: nextWallet };
    });

    await logAdminActivity({
      actor,
      action: 'settle_platform_revenue',
      targetTable: 'platform_revenue',
      targetId: revenueId,
      description: `Settlement pendapatan ${String(rev.source_type || '')} sebesar ${creditAmount.toLocaleString('id-ID')} selesai masuk saldo tersedia.`,
      ipAddress,
    });

    return result;
  });
}

// ============================================================================
// OWNER BANK ACCOUNTS (platform_bank_accounts) & ADMIN PAYOUTS (platform_payouts)
// ============================================================================
export async function createBankAccount(
  actor: DbUser,
  input: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    isDefault?: boolean;
    isVerified?: boolean;
  },
  ipAddress?: string
): Promise<Record<string, unknown>> {
  const cfg = requireServiceCfg();
  const bankName = input.bankName.trim();
  const accountNumber = input.accountNumber.replace(/\s+/g, '');
  const accountHolder = input.accountHolder.trim();

  if (!bankName || bankName.length < 2) throw new Error('Nama bank wajib diisi.');
  if (!/^\d{6,24}$/.test(accountNumber)) {
    throw new Error('Nomor rekening harus berupa 6–24 digit angka.');
  }
  if (!accountHolder || accountHolder.length < 3) {
    throw new Error('Nama pemilik rekening wajib diisi.');
  }

  const existingAll = await sbGet<Record<string, unknown>>(
    cfg,
    'platform_bank_accounts?select=id,account_number,bank_name'
  );
  if (
    existingAll.some(
      (b) =>
        String(b.account_number) === accountNumber &&
        String(b.bank_name || '').toLowerCase() === bankName.toLowerCase()
    )
  ) {
    throw new Error('Rekening bank dengan nomor tersebut sudah terdaftar.');
  }

  const shouldDefault = Boolean(input.isDefault) || existingAll.length === 0;
  if (shouldDefault && existingAll.length > 0) {
    await sbPatch(
      cfg,
      'platform_bank_accounts?is_default=eq.true',
      { is_default: false },
      'return=minimal'
    ).catch(() => undefined);
  }

  const inserted = await sbPost<Record<string, unknown>>(cfg, 'platform_bank_accounts', {
    bank_name: bankName,
    account_number: accountNumber,
    account_holder: accountHolder,
    is_verified: input.isVerified !== false,
    is_default: shouldDefault,
    status: 'active',
  });

  const created = inserted[0];
  await logAdminActivity({
    actor,
    action: 'create_bank_account',
    targetTable: 'platform_bank_accounts',
    targetId: String(created?.id || ''),
    description: `Menambahkan rekening pemilik ${bankName} (${accountNumber} a.n. ${accountHolder}).`,
    ipAddress,
  });

  return created;
}

export async function updateBankAccount(
  actor: DbUser,
  bankId: string,
  patch: { isDefault?: boolean; isVerified?: boolean; status?: 'active' | 'inactive' },
  ipAddress?: string
): Promise<Record<string, unknown>> {
  const cfg = requireServiceCfg();
  if (!isUuid(bankId)) throw new Error('ID rekening tidak valid.');

  if (patch.isDefault) {
    await sbPatch(
      cfg,
      'platform_bank_accounts?is_default=eq.true',
      { is_default: false },
      'return=minimal'
    ).catch(() => undefined);
  }

  const updateBody: Record<string, unknown> = {};
  if (typeof patch.isDefault === 'boolean') updateBody.is_default = patch.isDefault;
  if (typeof patch.isVerified === 'boolean') updateBody.is_verified = patch.isVerified;
  if (patch.status === 'active' || patch.status === 'inactive') updateBody.status = patch.status;

  const updated = await sbPatch<Record<string, unknown>>(
    cfg,
    `platform_bank_accounts?id=eq.${encodeURIComponent(bankId)}`,
    updateBody
  );
  if (!updated[0]) throw new Error('Rekening bank tidak ditemukan.');

  await logAdminActivity({
    actor,
    action: 'update_bank_account',
    targetTable: 'platform_bank_accounts',
    targetId: bankId,
    description: `Memperbarui rekening bank (${JSON.stringify(updateBody)}).`,
    ipAddress,
  });

  return updated[0];
}

export async function deleteBankAccount(
  actor: DbUser,
  bankId: string,
  ipAddress?: string
): Promise<void> {
  const cfg = requireServiceCfg();
  if (!isUuid(bankId)) throw new Error('ID rekening tidak valid.');

  const linkedPayouts = await sbGet<Record<string, unknown>>(
    cfg,
    `platform_payouts?bank_account_id=eq.${encodeURIComponent(bankId)}&select=id&limit=1`
  );
  if (linkedPayouts[0]) {
    // Non-destructive deactivation to preserve payout ledger integrity
    await sbPatch(
      cfg,
      `platform_bank_accounts?id=eq.${encodeURIComponent(bankId)}`,
      { status: 'inactive', is_default: false },
      'return=minimal'
    );
    await logAdminActivity({
      actor,
      action: 'deactivate_bank_account',
      targetTable: 'platform_bank_accounts',
      targetId: bankId,
      description: 'Menonaktifkan rekening bank karena memiliki riwayat pencairan dana.',
      ipAddress,
    });
    return;
  }

  await sbDelete(cfg, `platform_bank_accounts?id=eq.${encodeURIComponent(bankId)}`);
  await logAdminActivity({
    actor,
    action: 'delete_bank_account',
    targetTable: 'platform_bank_accounts',
    targetId: bankId,
    description: 'Menghapus rekening bank yang belum memiliki riwayat pencairan.',
    ipAddress,
  });
}

export async function requestAdminPayout(
  actor: DbUser,
  input: {
    bankAccountId: string;
    amount: number;
    notes?: string;
    requestId?: string;
  },
  ipAddress?: string
): Promise<{ payout: Record<string, unknown>; availableAfterReserve: number }> {
  const cfg = requireServiceCfg();
  if (!isUuid(input.bankAccountId)) throw new Error('Pilih rekening bank tujuan yang valid.');

  const amount = Math.floor(Number(input.amount || 0));
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Nominal penarikan harus lebih besar dari 0.');
  }

  const reqRef =
    input.requestId && input.requestId.trim()
      ? `REQ-${input.requestId.trim().slice(0, 48)}`
      : `PO-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  return withSmartWalletLock('admin_payout_mutex', async () => {
    // Idempotency check if client retries same requestId
    if (input.requestId?.trim()) {
      const dup = await sbGet<Record<string, unknown>>(
        cfg,
        `platform_payouts?payment_reference=eq.${encodeURIComponent(reqRef)}&select=*&limit=1`
      ).catch(() => []);
      if (dup[0]) {
        const wallet = await getOrEnsureMainPlatformWallet(cfg);
        return { payout: dup[0], availableAfterReserve: wallet.balance };
      }
    }

    const bankRows = await sbGet<Record<string, unknown>>(
      cfg,
      `platform_bank_accounts?id=eq.${encodeURIComponent(input.bankAccountId)}&select=*&limit=1`
    );
    const bank = bankRows[0];
    if (!bank) throw new Error('Rekening tujuan tidak ditemukan.');
    if (String(bank.status || '').toLowerCase() !== 'active') {
      throw new Error('Rekening tujuan berstatus nonaktif.');
    }

    const wallet = await getOrEnsureMainPlatformWallet(cfg);
    const pendingRows = await sbGet<Record<string, unknown>>(
      cfg,
      `platform_payouts?wallet_id=eq.${encodeURIComponent(wallet.id)}&status=in.(pending,processing)&select=amount`
    );
    const reserved = pendingRows.reduce((acc, r) => acc + Math.max(0, Number(r.amount || 0)), 0);
    const available = Math.max(0, wallet.balance - reserved);

    if (amount > available) {
      throw new Error(
        `Saldo tersedia (${available.toLocaleString('id-ID')}) tidak mencukupi untuk penarikan ${amount.toLocaleString('id-ID')}.`
      );
    }

    // Create payout strictly in 'pending' state — NEVER mark success before payment system confirmation!
    const created = await sbPost<Record<string, unknown>>(cfg, 'platform_payouts', {
      wallet_id: wallet.id,
      bank_account_id: input.bankAccountId,
      amount,
      status: 'pending',
      payment_reference: reqRef,
      notes: (input.notes || '').trim(),
    });

    const payout = created[0];
    await logAdminActivity({
      actor,
      action: 'request_admin_payout',
      targetTable: 'platform_payouts',
      targetId: String(payout?.id || ''),
      description: `Mengajukan pencairan dana ${amount.toLocaleString('id-ID')} ke ${String(bank.bank_name)} (${String(bank.account_number)}) — status PENDING menunggu konfirmasi pembayaran.`,
      ipAddress,
    });

    return {
      payout,
      availableAfterReserve: Math.max(0, available - amount),
    };
  });
}

export async function updateAdminPayoutStatus(
  actor: DbUser,
  payoutId: string,
  input: {
    status: 'processing' | 'success' | 'failed';
    paymentReference?: string;
    notes?: string;
  },
  ipAddress?: string
): Promise<{ payout: Record<string, unknown>; wallet: PlatformWalletRow }> {
  const cfg = requireServiceCfg();
  if (!isUuid(payoutId)) throw new Error('ID pencairan tidak valid.');
  if (!['processing', 'success', 'failed'].includes(input.status)) {
    throw new Error('Status pencairan tidak valid.');
  }

  return withSmartWalletLock(`payout:${payoutId}`, async () => {
    const rows = await sbGet<Record<string, unknown>>(
      cfg,
      `platform_payouts?id=eq.${encodeURIComponent(payoutId)}&select=*&limit=1`
    );
    const payout = rows[0];
    if (!payout) throw new Error('Data pencairan tidak ditemukan.');

    const currentStatus = String(payout.status || '').toLowerCase();
    if (currentStatus === 'success') {
      throw new Error('Pencairan ini sudah berstatus SUCCESS dan saldo telah dipotong.');
    }
    if (currentStatus === 'failed') {
      throw new Error('Pencairan berstatus FAILED tidak dapat diubah lagi.');
    }

    const nextRef = (input.paymentReference || String(payout.payment_reference || '')).trim();
    if (input.status === 'success' && (!nextRef || nextRef.length < 4)) {
      throw new Error(
        'Konfirmasi pencairan berhasil wajib menyertakan Nomor Referensi / Bukti Transfer dari sistem pembayaran.'
      );
    }

    const nextNotes =
      input.notes !== undefined ? input.notes.trim() : String(payout.notes || '');

    if (input.status === 'processing') {
      const updated = await sbPatch<Record<string, unknown>>(
        cfg,
        `platform_payouts?id=eq.${encodeURIComponent(payoutId)}`,
        {
          status: 'processing',
          ...(nextRef ? { payment_reference: nextRef } : {}),
          notes: nextNotes,
        }
      );
      const wallet = await getOrEnsureMainPlatformWallet(cfg);
      await logAdminActivity({
        actor,
        action: 'payout_processing',
        targetTable: 'platform_payouts',
        targetId: payoutId,
        description: `Pencairan ${Number(payout.amount || 0).toLocaleString('id-ID')} masuk tahap PROCESSING.`,
        ipAddress,
      });
      return { payout: updated[0] || payout, wallet };
    }

    if (input.status === 'failed') {
      const updated = await sbPatch<Record<string, unknown>>(
        cfg,
        `platform_payouts?id=eq.${encodeURIComponent(payoutId)}`,
        {
          status: 'failed',
          ...(nextRef ? { payment_reference: nextRef } : {}),
          notes: nextNotes || 'Pencairan dibatalkan / gagal di sistem pembayaran.',
          processed_at: new Date().toISOString(),
        }
      );
      const wallet = await getOrEnsureMainPlatformWallet(cfg);
      await logAdminActivity({
        actor,
        action: 'payout_failed',
        targetTable: 'platform_payouts',
        targetId: payoutId,
        description: `Pencairan ${Number(payout.amount || 0).toLocaleString('id-ID')} ditandai FAILED. Saldo tidak dipotong.`,
        ipAddress,
      });
      return { payout: updated[0] || payout, wallet };
    }

    // Confirming 'success': atomically verify wallet balance, deduct once, increment total_withdrawn, write ledger out tx
    const amount = Math.max(0, Number(payout.amount || 0));
    const txRefCode = `PAYOUT-${payoutId.slice(0, 12).toUpperCase()}`;

    return withSmartWalletLock(`platform_wallet:${payout.wallet_id || 'main'}`, async () => {
      const wallet = await getOrEnsureMainPlatformWallet(cfg);
      if (wallet.balance < amount) {
        throw new Error(
          `Saldo wallet (${wallet.balance.toLocaleString('id-ID')}) kurang dari nominal pencairan (${amount.toLocaleString('id-ID')}).`
        );
      }

      // Idempotency guard against double-deduction
      const dupTx = await sbGet<Record<string, unknown>>(
        cfg,
        `platform_wallet_transactions?reference_code=eq.${encodeURIComponent(txRefCode)}&select=id&limit=1`
      ).catch(() => []);

      const nowIso = new Date().toISOString();
      const updatedPayoutRows = await sbPatch<Record<string, unknown>>(
        cfg,
        `platform_payouts?id=eq.${encodeURIComponent(payoutId)}`,
        {
          status: 'success',
          payment_reference: nextRef,
          notes: nextNotes,
          processed_at: nowIso,
        }
      );

      let nextWallet = wallet;
      if (!dupTx[0]) {
        const balBefore = wallet.balance;
        const balAfter = balBefore - amount;
        await sbPatch(
          cfg,
          `platform_wallets?id=eq.${encodeURIComponent(wallet.id)}`,
          {
            balance: balAfter,
            total_withdrawn: wallet.total_withdrawn + amount,
            updated_at: nowIso,
          },
          'return=minimal'
        );

        await sbPost(
          cfg,
          'platform_wallet_transactions',
          {
            wallet_id: wallet.id,
            revenue_id: null,
            transaction_type: 'admin_payout',
            direction: 'out',
            amount,
            balance_before: balBefore,
            balance_after: balAfter,
            reference_code: txRefCode,
            description: `Pencairan Dana Admin berhasil (${nextRef})`,
          },
          'return=minimal'
        );

        nextWallet = {
          ...wallet,
          balance: balAfter,
          total_withdrawn: wallet.total_withdrawn + amount,
        };
      }

      await logAdminActivity({
        actor,
        action: 'payout_confirmed_success',
        targetTable: 'platform_payouts',
        targetId: payoutId,
        description: `Konfirmasi pencairan SUCCESS sebesar ${amount.toLocaleString('id-ID')} (Ref: ${nextRef}). Saldo Jivlo diperbarui.`,
        ipAddress,
      });

      return { payout: updatedPayoutRows[0] || payout, wallet: nextWallet };
    });
  });
}

// ============================================================================
// RECONCILE & REPAIR ALL 14 DATABASE TABLE RELATIONS (NON-DESTRUCTIVE)
// ============================================================================
export async function reconcileSmartWalletRelations(
  actor: DbUser,
  ipAddress?: string
): Promise<{
  walletId: string;
  repairedCount: number;
  details: string[];
}> {
  const cfg = requireServiceCfg();
  const details: string[] = [];
  let repairedCount = 0;

  const wallet = await getOrEnsureMainPlatformWallet(cfg);
  const adminRow = await ensureAdminUserRow(cfg, actor);
  if (adminRow) details.push(`Admin RBAC terhubung (@${adminRow.email})`);

  // 1. Link platform_revenue rows missing wallet_id
  const orphanRevs = await sbGet<Record<string, unknown>>(
    cfg,
    'platform_revenue?wallet_id=is.null&select=id'
  ).catch(() => []);
  if (orphanRevs.length > 0) {
    await sbPatch(
      cfg,
      'platform_revenue?wallet_id=is.null',
      { wallet_id: wallet.id },
      'return=minimal'
    );
    repairedCount += orphanRevs.length;
    details.push(`${orphanRevs.length} baris platform_revenue dihubungkan ke platform_wallets.`);
  }

  // 2. Link platform_wallet_transactions rows missing wallet_id
  const orphanTxs = await sbGet<Record<string, unknown>>(
    cfg,
    'platform_wallet_transactions?wallet_id=is.null&select=id'
  ).catch(() => []);
  if (orphanTxs.length > 0) {
    await sbPatch(
      cfg,
      'platform_wallet_transactions?wallet_id=is.null',
      { wallet_id: wallet.id },
      'return=minimal'
    );
    repairedCount += orphanTxs.length;
    details.push(`${orphanTxs.length} baris platform_wallet_transactions dihubungkan ke platform_wallets.`);
  }

  // 3. Link platform_payouts rows missing wallet_id
  const orphanPayouts = await sbGet<Record<string, unknown>>(
    cfg,
    'platform_payouts?wallet_id=is.null&select=id'
  ).catch(() => []);
  if (orphanPayouts.length > 0) {
    await sbPatch(
      cfg,
      'platform_payouts?wallet_id=is.null',
      { wallet_id: wallet.id },
      'return=minimal'
    );
    repairedCount += orphanPayouts.length;
    details.push(`${orphanPayouts.length} baris platform_payouts dihubungkan ke platform_wallets.`);
  }

  // 4. Repair orphan service revenue rows lacking revenue_id
  const serviceChecks: Array<{
    table: 'live_gift_revenue' | 'marketplace_revenue' | 'mobility_revenue' | 'advertising_revenue';
    sourceType: string;
    getSourceId: (r: Record<string, unknown>) => string;
    getGross: (r: Record<string, unknown>) => number;
    getHostShare: (r: Record<string, unknown>) => number;
    getPlatformShare: (r: Record<string, unknown>) => number;
    getProviderFee: (r: Record<string, unknown>) => number;
    getDesc: (r: Record<string, unknown>) => string;
  }> = [
    {
      table: 'live_gift_revenue',
      sourceType: 'live_gift',
      getSourceId: (r) => String(r.live_session_id || r.id),
      getGross: (r) => Number(r.gross_amount || 0),
      getHostShare: (r) => Number(r.host_share || 0),
      getPlatformShare: (r) => Number(r.platform_share || 0),
      getProviderFee: (r) => Number(r.provider_fee || 0),
      getDesc: (r) => `Sinkronisasi relasi LIVE Gift (${String(r.gift_id || r.id)})`,
    },
    {
      table: 'marketplace_revenue',
      sourceType: 'marketplace',
      getSourceId: (r) => String(r.order_id || r.id),
      getGross: (r) => Number(r.order_amount || 0),
      getHostShare: () => 0,
      getPlatformShare: (r) => Number(r.net_amount || r.platform_fee || 0),
      getProviderFee: (r) => Number(r.provider_fee || 0),
      getDesc: (r) => `Sinkronisasi relasi Marketplace (${String(r.order_id || r.id)})`,
    },
    {
      table: 'mobility_revenue',
      sourceType: 'mobility',
      getSourceId: (r) => String(r.order_id || r.id),
      getGross: (r) => Number(r.order_amount || 0),
      getHostShare: () => 0,
      getPlatformShare: (r) => Number(r.net_amount || r.platform_fee || 0),
      getProviderFee: (r) => Number(r.provider_fee || 0),
      getDesc: (r) => `Sinkronisasi relasi Mobility (${String(r.order_id || r.id)})`,
    },
    {
      table: 'advertising_revenue',
      sourceType: 'advertising',
      getSourceId: (r) => String(r.campaign_id || r.id),
      getGross: (r) => Number(r.gross_amount || 0),
      getHostShare: () => 0,
      getPlatformShare: (r) => Number(r.net_amount || 0),
      getProviderFee: (r) => Number(r.provider_fee || 0),
      getDesc: (r) => `Sinkronisasi relasi Iklan (${String(r.campaign_id || r.id)})`,
    },
  ];

  for (const svc of serviceChecks) {
    const orphans = await sbGet<Record<string, unknown>>(
      cfg,
      `${svc.table}?revenue_id=is.null&select=*&limit=100`
    ).catch(() => []);
    for (const row of orphans) {
      const srcId = svc.getSourceId(row);
      const matched = await sbGet<Record<string, unknown>>(
        cfg,
        `platform_revenue?source_type=eq.${encodeURIComponent(svc.sourceType)}&source_id=eq.${encodeURIComponent(srcId)}&select=id&limit=1`
      ).catch(() => []);
      let revId = matched[0]?.id ? String(matched[0].id) : '';
      if (!revId) {
        const platShare = svc.getPlatformShare(row);
        const created = await sbPost<Record<string, unknown>>(cfg, 'platform_revenue', {
          wallet_id: wallet.id,
          source_type: svc.sourceType,
          source_id: srcId,
          gross_amount: svc.getGross(row),
          host_share: svc.getHostShare(row),
          provider_fee: svc.getProviderFee(row),
          platform_share: platShare,
          credited_amount: platShare,
          status: 'success',
          description: svc.getDesc(row),
        }).catch(() => []);
        if (created[0]?.id) revId = String(created[0].id);
      }
      if (revId) {
        await sbPatch(
          cfg,
          `${svc.table}?id=eq.${encodeURIComponent(String(row.id))}`,
          { revenue_id: revId },
          'return=minimal'
        ).catch(() => undefined);
        repairedCount += 1;
        details.push(`Relasi ${svc.table} #${String(row.id).slice(0, 8)} ditautkan ke platform_revenue.`);
      }
    }
  }

  // 5. Ensure wallet_transactions have valid user_id from parent wallets
  const orphanWalletTxs = await sbGet<Record<string, unknown>>(
    cfg,
    'wallet_transactions?user_id=is.null&select=id,wallet_id&limit=100'
  ).catch(() => []);
  for (const wtx of orphanWalletTxs) {
    if (!wtx.wallet_id) continue;
    const parentW = await sbGet<Record<string, unknown>>(
      cfg,
      `wallets?id=eq.${encodeURIComponent(String(wtx.wallet_id))}&select=user_id&limit=1`
    ).catch(() => []);
    if (parentW[0]?.user_id) {
      await sbPatch(
        cfg,
        `wallet_transactions?id=eq.${encodeURIComponent(String(wtx.id))}`,
        { user_id: parentW[0].user_id },
        'return=minimal'
      ).catch(() => undefined);
      repairedCount += 1;
      details.push(`wallet_transactions #${String(wtx.id).slice(0, 8)} dihubungkan ke user_id.`);
    }
  }

  if (details.length === 0 || repairedCount === 0) {
    details.push('Seluruh relasi 14 tabel Smart Wallet dalam kondisi konsisten dan terhubung penuh.');
  }

  invalidatePaymentSchemaCache();
  await logAdminActivity({
    actor,
    action: 'reconcile_smart_wallet_relations',
    targetTable: 'platform_wallets',
    targetId: wallet.id,
    description: `Sinkronisasi & perbaikan relasi 14 tabel Smart Wallet selesai (${repairedCount} relasi diperbaiki).`,
    ipAddress,
  });

  return { walletId: wallet.id, repairedCount, details };
}

// ============================================================================
// FULL SMART WALLET DASHBOARD AGGREGATION (ALL 14 TABLES, ZERO MOCK DATA)
// ============================================================================
function normalizeSourceCategory(
  sourceType: string
): 'live_gift' | 'marketplace' | 'mobility' | 'advertising' | 'platform_commission' {
  const s = sourceType.toLowerCase();
  if (s.includes('live') || s.includes('gift')) return 'live_gift';
  if (s.includes('market') || s.includes('shop') || s.includes('order')) return 'marketplace';
  if (s.includes('mobil') || s.includes('ride') || s.includes('driver')) return 'mobility';
  if (s.includes('ad') || s.includes('iklan') || s.includes('promo')) return 'advertising';
  return 'platform_commission';
}

function isSettledStatus(status: string): boolean {
  const s = status.toLowerCase();
  return s === 'success' || s === 'settled' || s === 'completed';
}

function isPendingStatus(status: string): boolean {
  const s = status.toLowerCase();
  return s === 'pending' || s === 'processing' || s === 'settling';
}

export async function getSmartWalletOverview(actor: DbUser) {
  const cfg = requireServiceCfg();
  const [schema, wallet, settings] = await Promise.all([
    inspectSupabasePaymentSchema(true),
    getOrEnsureMainPlatformWallet(cfg),
    getSmartWalletSettings(cfg),
  ]);

  const [
    platformRevenues,
    platformWalletTxs,
    bankAccounts,
    payouts,
    liveGiftRevenues,
    marketplaceRevenues,
    mobilityRevenues,
    advertisingRevenues,
    creatorWallets,
    creatorWalletTxs,
    adminUsers,
    adminActivityLogs,
    adminSettings,
    starWallets,
    profiles,
    tableCounts,
  ] = await Promise.all([
    sbGet<Record<string, unknown>>(cfg, 'platform_revenue?select=*&order=created_at.desc&limit=500').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'platform_wallet_transactions?select=*&order=created_at.desc&limit=500').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'platform_bank_accounts?select=*&order=is_default.desc,created_at.desc').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'platform_payouts?select=*&order=requested_at.desc&limit=250').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'live_gift_revenue?select=*&order=created_at.desc&limit=250').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'marketplace_revenue?select=*&order=created_at.desc&limit=250').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'mobility_revenue?select=*&order=created_at.desc&limit=250').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'advertising_revenue?select=*&order=created_at.desc&limit=250').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'wallets?select=*&order=updated_at.desc&limit=250').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'wallet_transactions?select=*&order=created_at.desc&limit=250').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'admin_users?select=*&order=created_at.asc').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'admin_activity_logs?select=*&order=created_at.desc&limit=150').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'admin_settings?select=*&order=updated_at.desc').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'star_wallets?select=user_id,balance,bonus_balance&limit=500').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'profiles?select=id,username,full_name,avatar_url&limit=500').catch(() => []),
    Promise.all(
      SMART_WALLET_14_TABLES.map(async (table) => ({
        table,
        exists: Boolean(schema.tables[table]),
        columns: schema.tables[table] || [],
        rowCount: await sbCount(cfg, table),
      }))
    ),
  ]);

  const profileById = new Map<string, { username: string; fullName: string }>();
  for (const p of profiles) {
    profileById.set(String(p.id), {
      username: String(p.username || ''),
      fullName: String(p.full_name || p.username || ''),
    });
  }

  const bankById = new Map<string, Record<string, unknown>>();
  for (const b of bankAccounts) {
    bankById.set(String(b.id), b);
  }

  const adminById = new Map<string, Record<string, unknown>>();
  for (const a of adminUsers) {
    adminById.set(String(a.id), a);
  }

  // Compute true revenue breakdown strictly from database tables
  const serviceTotals = {
    live_gift: 0,
    marketplace: 0,
    mobility: 0,
    advertising: 0,
    platform_commission: 0,
  };
  let settledRevenueSum = 0;
  let pendingSettlementSum = 0;
  let totalGrossProcessed = 0;
  let totalHostShareFromLive = 0;
  let totalProviderFees = 0;

  const revenueById = new Map<string, Record<string, unknown>>();
  for (const rev of platformRevenues) {
    revenueById.set(String(rev.id), rev);
    const cat = normalizeSourceCategory(String(rev.source_type || 'platform_commission'));
    const platShare = Math.max(0, Number(rev.platform_share || 0));
    const credited = Math.max(0, Number(rev.credited_amount ?? platShare));
    const status = String(rev.status || 'success');

    totalGrossProcessed += Math.max(0, Number(rev.gross_amount || 0));
    totalHostShareFromLive += Math.max(0, Number(rev.host_share || 0));
    totalProviderFees += Math.max(0, Number(rev.provider_fee || 0));

    if (isPendingStatus(status)) {
      pendingSettlementSum += platShare;
    } else if (isSettledStatus(status)) {
      settledRevenueSum += credited;
      serviceTotals[cat] += credited;
    }
  }

  // Include any unlinked direct rows from child service tables so nothing is missed
  const linkedRevIds = new Set(platformRevenues.map((r) => String(r.id)));
  for (const lg of liveGiftRevenues) {
    if (!lg.revenue_id || !linkedRevIds.has(String(lg.revenue_id))) {
      const share = Math.max(0, Number(lg.platform_share || 0));
      serviceTotals.live_gift += share;
      settledRevenueSum += share;
      totalHostShareFromLive += Math.max(0, Number(lg.host_share || 0));
    }
  }
  for (const mk of marketplaceRevenues) {
    if (!mk.revenue_id || !linkedRevIds.has(String(mk.revenue_id))) {
      const net = Math.max(0, Number(mk.net_amount || mk.platform_fee || 0));
      serviceTotals.marketplace += net;
      settledRevenueSum += net;
    }
  }
  for (const mb of mobilityRevenues) {
    if (!mb.revenue_id || !linkedRevIds.has(String(mb.revenue_id))) {
      const net = Math.max(0, Number(mb.net_amount || mb.platform_fee || 0));
      serviceTotals.mobility += net;
      settledRevenueSum += net;
    }
  }
  for (const ad of advertisingRevenues) {
    if (!ad.revenue_id || !linkedRevIds.has(String(ad.revenue_id))) {
      const net = Math.max(0, Number(ad.net_amount || 0));
      serviceTotals.advertising += net;
      settledRevenueSum += net;
    }
  }

  const reservedPayoutAmount = payouts
    .filter((p) => {
      const s = String(p.status || '').toLowerCase();
      return s === 'pending' || s === 'processing';
    })
    .reduce((sum, p) => sum + Math.max(0, Number(p.amount || 0)), 0);

  const confirmedPayoutTotal = payouts
    .filter((p) => String(p.status || '').toLowerCase() === 'success')
    .reduce((sum, p) => sum + Math.max(0, Number(p.amount || 0)), 0);

  const totalPlatformBalance = Math.max(0, wallet.balance);
  const availableToWithdraw = Math.max(0, totalPlatformBalance - reservedPayoutAmount);
  const totalWithdrawn = Math.max(wallet.total_withdrawn, confirmedPayoutTotal);
  const totalRevenueAllTime = Math.max(wallet.total_revenue, settledRevenueSum);

  // Isolated Creator Wallet Summary (70% Creator Share) & User Star Wallet Summary
  const creatorWalletSummary = {
    walletsCount: creatorWallets.length,
    totalBalance: creatorWallets.reduce((s, w) => s + Math.max(0, Number(w.balance || 0)), 0),
    totalEarning: creatorWallets.reduce((s, w) => s + Math.max(0, Number(w.total_earning || 0)), 0),
    totalWithdrawn: creatorWallets.reduce((s, w) => s + Math.max(0, Number(w.total_withdrawn || 0)), 0),
    live70ShareTotal:
      totalHostShareFromLive ||
      liveGiftRevenues.reduce((s, r) => s + Math.max(0, Number(r.host_share || 0)), 0),
    transactionsCount: creatorWalletTxs.length,
  };

  const userStarWalletSummary = {
    walletsCount: starWallets.length,
    totalStars: starWallets.reduce((s, w) => s + Math.max(0, Number(w.balance || 0)), 0),
    totalBonusStars: starWallets.reduce((s, w) => s + Math.max(0, Number(w.bonus_balance || 0)), 0),
  };

  // Build Unified Ledger Transactions (platform_wallet_transactions + pending revenues + payouts)
  const unifiedLedger: Array<{
    id: string;
    recordOrigin: 'wallet_tx' | 'revenue_pending' | 'payout' | 'creator_wallet_tx';
    createdAt: string;
    source: string;
    sourceLabel: string;
    description: string;
    amountIn: number;
    amountOut: number;
    status: string;
    paymentReference: string;
    balanceBefore: number | null;
    balanceAfter: number | null;
    relatedRevenue: Record<string, unknown> | null;
    relatedServiceRecord: Record<string, unknown> | null;
  }> = [];

  const liveByRevId = new Map(liveGiftRevenues.map((r) => [String(r.revenue_id || ''), r]));
  const marketByRevId = new Map(marketplaceRevenues.map((r) => [String(r.revenue_id || ''), r]));
  const mobilityByRevId = new Map(mobilityRevenues.map((r) => [String(r.revenue_id || ''), r]));
  const adsByRevId = new Map(advertisingRevenues.map((r) => [String(r.revenue_id || ''), r]));

  for (const tx of platformWalletTxs) {
    const dir = String(tx.direction || '').toLowerCase();
    const isOut = dir === 'out' || dir === 'debit' || dir === 'withdraw';
    const amt = Math.max(0, Number(tx.amount || 0));
    const revId = tx.revenue_id ? String(tx.revenue_id) : '';
    const rev = revId ? revenueById.get(revId) || null : null;
    const txType = String(tx.transaction_type || (rev ? rev.source_type : 'platform') || 'platform');
    const sourceCat = isOut ? 'payout' : normalizeSourceCategory(txType);
    const serviceRec = revId
      ? liveByRevId.get(revId) ||
        marketByRevId.get(revId) ||
        mobilityByRevId.get(revId) ||
        adsByRevId.get(revId) ||
        null
      : null;

    unifiedLedger.push({
      id: String(tx.id),
      recordOrigin: 'wallet_tx',
      createdAt: String(tx.created_at || new Date().toISOString()),
      source: sourceCat,
      sourceLabel: isOut
        ? 'Pencairan Dana'
        : sourceCat === 'live_gift'
        ? 'LIVE Gift (30% Jivlo)'
        : sourceCat === 'marketplace'
        ? 'Marketplace'
        : sourceCat === 'mobility'
        ? 'Mobility'
        : sourceCat === 'advertising'
        ? 'Iklan'
        : 'Komisi Platform',
      description: String(tx.description || rev?.description || txType),
      amountIn: isOut ? 0 : amt,
      amountOut: isOut ? amt : 0,
      status: 'success',
      paymentReference: String(tx.reference_code || rev?.source_id || '—'),
      balanceBefore: tx.balance_before !== null && tx.balance_before !== undefined ? Number(tx.balance_before) : null,
      balanceAfter: tx.balance_after !== null && tx.balance_after !== undefined ? Number(tx.balance_after) : null,
      relatedRevenue: rev,
      relatedServiceRecord: serviceRec,
    });
  }

  // Also include revenues that are pending settlement or settled directly without a wallet_tx row yet
  const txRevenueIds = new Set(
    platformWalletTxs.map((t) => (t.revenue_id ? String(t.revenue_id) : '')).filter(Boolean)
  );
  for (const rev of platformRevenues) {
    const revId = String(rev.id);
    if (txRevenueIds.has(revId)) continue;
    const cat = normalizeSourceCategory(String(rev.source_type || 'platform_commission'));
    const amt = Math.max(0, Number(rev.credited_amount ?? rev.platform_share ?? 0));
    const serviceRec =
      liveByRevId.get(revId) ||
      marketByRevId.get(revId) ||
      mobilityByRevId.get(revId) ||
      adsByRevId.get(revId) ||
      null;
    unifiedLedger.push({
      id: revId,
      recordOrigin: 'revenue_pending',
      createdAt: String(rev.created_at || new Date().toISOString()),
      source: cat,
      sourceLabel:
        cat === 'live_gift'
          ? 'LIVE Gift (30% Jivlo)'
          : cat === 'marketplace'
          ? 'Marketplace'
          : cat === 'mobility'
          ? 'Mobility'
          : cat === 'advertising'
          ? 'Iklan'
          : 'Komisi Platform',
      description: String(rev.description || rev.source_type || ''),
      amountIn: Math.max(0, Number(rev.platform_share || amt)),
      amountOut: 0,
      status: String(rev.status || 'pending'),
      paymentReference: String(rev.source_id || '—'),
      balanceBefore: null,
      balanceAfter: null,
      relatedRevenue: rev,
      relatedServiceRecord: serviceRec,
    });
  }

  // Also include pending / processing / failed payouts (success payouts already logged in platform_wallet_transactions)
  const payoutRefSet = new Set(
    platformWalletTxs.map((t) => String(t.reference_code || '')).filter(Boolean)
  );
  for (const p of payouts) {
    const pid = String(p.id);
    const txCode = `PAYOUT-${pid.slice(0, 12).toUpperCase()}`;
    if (String(p.status || '').toLowerCase() === 'success' && payoutRefSet.has(txCode)) {
      continue;
    }
    const bank = bankById.get(String(p.bank_account_id || ''));
    unifiedLedger.push({
      id: pid,
      recordOrigin: 'payout',
      createdAt: String(p.processed_at || p.requested_at || new Date().toISOString()),
      source: 'payout',
      sourceLabel: 'Pencairan Dana Admin',
      description: bank
        ? `Penarikan ke ${String(bank.bank_name)} (${String(bank.account_number)})`
        : String(p.notes || 'Penarikan Dana Admin'),
      amountIn: 0,
      amountOut: Math.max(0, Number(p.amount || 0)),
      status: String(p.status || 'pending'),
      paymentReference: String(p.payment_reference || txCode),
      balanceBefore: null,
      balanceAfter: null,
      relatedRevenue: null,
      relatedServiceRecord: p,
    });
  }

  unifiedLedger.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  // Build Chart Time Series (Daily 14d, Weekly 8w, Monthly 12m, Yearly 5y) from real revenues & payouts
  const chartSeries = buildRevenueChartSeries(platformRevenues, payouts);

  // Enrich child table records with profile usernames for crisp display
  const enrichedLiveGifts = liveGiftRevenues.slice(0, 100).map((lg) => ({
    ...lg,
    senderUsername: profileById.get(String(lg.sender_user_id || ''))?.username || '—',
    hostUsername: profileById.get(String(lg.host_user_id || ''))?.username || '—',
  }));

  const enrichedCreatorWallets = creatorWallets.slice(0, 100).map((cw) => ({
    ...cw,
    username: profileById.get(String(cw.user_id || ''))?.username || String(cw.user_id || '').slice(0, 8),
    fullName: profileById.get(String(cw.user_id || ''))?.fullName || 'Creator Jivlo',
  }));

  const enrichedPayouts = payouts.map((p) => {
    const bank = bankById.get(String(p.bank_account_id || ''));
    return {
      ...p,
      bankName: bank ? String(bank.bank_name) : '—',
      accountNumber: bank ? String(bank.account_number) : '—',
      accountHolder: bank ? String(bank.account_holder) : '—',
    };
  });

  const enrichedActivityLogs = adminActivityLogs.map((log) => {
    const adm = adminById.get(String(log.admin_user_id || ''));
    return {
      ...log,
      adminEmail: adm ? String(adm.email || '') : 'admin',
      adminName: adm ? String(adm.full_name || adm.email || '') : 'Admin',
      adminRole: adm ? String(adm.role || 'admin') : 'admin',
    };
  });

  const relationIssues = countRelationIssues({
    platformRevenues,
    platformWalletTxs,
    payouts,
    liveGiftRevenues,
    marketplaceRevenues,
    mobilityRevenues,
    advertisingRevenues,
  });

  const hasIsPlatformAdminRpc = schema.rpcs.includes('is_platform_admin');
  const hasRecordPlatformRevenueRpc = schema.rpcs.includes('record_platform_revenue');

  const totalPayoutOutflow = confirmedPayoutTotal;
  const totalWalletTxOutflow = platformWalletTxs.reduce((sum, tx) => {
    const dir = String(tx.direction || '').toLowerCase();
    const isOut = dir === 'out' || dir === 'debit' || dir === 'withdraw';
    return isOut ? sum + Math.max(0, Number(tx.amount || 0)) : sum;
  }, 0);
  const totalOutflowPayouts = Math.max(totalWithdrawn, totalWalletTxOutflow, totalPayoutOutflow);
  const totalExpenses = totalOutflowPayouts + totalProviderFees;
  const totalInflowSettled = Math.max(
    settledRevenueSum,
    platformWalletTxs.reduce((sum, tx) => {
      const dir = String(tx.direction || '').toLowerCase();
      const isOut = dir === 'out' || dir === 'debit' || dir === 'withdraw';
      return isOut ? sum : sum + Math.max(0, Number(tx.amount || 0));
    }, 0)
  );
  const netCashFlow = totalInflowSettled - totalOutflowPayouts;
  const operatingMarginPercent =
    totalGrossProcessed > 0
      ? Number(((settledRevenueSum / totalGrossProcessed) * 100).toFixed(2))
      : 0;

  return {
    ok: true,
    checkedBy: actor.email,
    wallet,
    settings,
    summary: {
      totalPlatformBalance,
      availableToWithdraw,
      reservedPayoutAmount,
      settledBalance: settledRevenueSum,
      pendingSettlementBalance: pendingSettlementSum,
      totalRevenueAllTime,
      totalWithdrawn,
      totalGrossProcessed,
      totalProviderFees,
      totalHostShareOutflow: totalHostShareFromLive,
      totalOutflowPayouts,
      totalExpenses,
      totalInflowSettled,
      netCashFlow,
      operatingMarginPercent,
      livePlatformRevenue: serviceTotals.live_gift,
      marketplaceRevenue: serviceTotals.marketplace,
      mobilityRevenue: serviceTotals.mobility,
      advertisingRevenue: serviceTotals.advertising,
      platformCommissionRevenue: serviceTotals.platform_commission,
    },
    creatorWalletSummary,
    userStarWalletSummary,
    chartSeries,
    tablesHealth: tableCounts,
    relationIssuesCount: relationIssues,
    rpcs: {
      is_platform_admin: hasIsPlatformAdminRpc,
      record_platform_revenue: hasRecordPlatformRevenueRpc,
    },
    platformRevenues: platformRevenues.slice(0, 200),
    liveGiftRevenues: enrichedLiveGifts,
    marketplaceRevenues: marketplaceRevenues.slice(0, 100),
    mobilityRevenues: mobilityRevenues.slice(0, 100),
    advertisingRevenues: advertisingRevenues.slice(0, 100),
    creatorWallets: enrichedCreatorWallets,
    creatorWalletTransactions: creatorWalletTxs.slice(0, 100),
    bankAccounts,
    payouts: enrichedPayouts,
    transactions: unifiedLedger,
    adminUsers,
    adminActivityLogs: enrichedActivityLogs,
    adminSettings,
  };
}

function countRelationIssues(data: {
  platformRevenues: Record<string, unknown>[];
  platformWalletTxs: Record<string, unknown>[];
  payouts: Record<string, unknown>[];
  liveGiftRevenues: Record<string, unknown>[];
  marketplaceRevenues: Record<string, unknown>[];
  mobilityRevenues: Record<string, unknown>[];
  advertisingRevenues: Record<string, unknown>[];
}): number {
  let issues = 0;
  for (const r of data.platformRevenues) if (!r.wallet_id) issues += 1;
  for (const t of data.platformWalletTxs) if (!t.wallet_id) issues += 1;
  for (const p of data.payouts) if (!p.wallet_id) issues += 1;
  for (const g of data.liveGiftRevenues) if (!g.revenue_id) issues += 1;
  for (const m of data.marketplaceRevenues) if (!m.revenue_id) issues += 1;
  for (const mb of data.mobilityRevenues) if (!mb.revenue_id) issues += 1;
  for (const ad of data.advertisingRevenues) if (!ad.revenue_id) issues += 1;
  return issues;
}

export interface ChartBucketPoint {
  label: string;
  key: string;
  live: number;
  marketplace: number;
  mobility: number;
  advertising: number;
  commission: number;
  payout: number;
  total: number;
}

function buildRevenueChartSeries(
  revenues: Record<string, unknown>[],
  payouts: Record<string, unknown>[]
): {
  daily: ChartBucketPoint[];
  weekly: ChartBucketPoint[];
  monthly: ChartBucketPoint[];
  yearly: ChartBucketPoint[];
} {
  const now = new Date();

  const createBuckets = (
    count: number,
    makeKeyAndLabel: (offsetIdx: number) => { key: string; label: string }
  ): Map<string, ChartBucketPoint> => {
    const map = new Map<string, ChartBucketPoint>();
    for (let i = count - 1; i >= 0; i--) {
      const { key, label } = makeKeyAndLabel(i);
      map.set(key, {
        key,
        label,
        live: 0,
        marketplace: 0,
        mobility: 0,
        advertising: 0,
        commission: 0,
        payout: 0,
        total: 0,
      });
    }
    return map;
  };

  const dailyMap = createBuckets(14, (i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    return { key, label };
  });

  const getWeekStartKey = (date: Date) => {
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() - (day - 1));
    return d.toISOString().slice(0, 10);
  };

  const weeklyMap = createBuckets(8, (i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - i * 7);
    const key = getWeekStartKey(d);
    const wd = new Date(`${key}T00:00:00Z`);
    const label = wd.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    return { key, label: `Mgg ${label}` };
  });

  const monthlyMap = createBuckets(12, (i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
    return { key, label };
  });

  const yearlyMap = createBuckets(5, (i) => {
    const yr = now.getUTCFullYear() - i;
    return { key: String(yr), label: String(yr) };
  });

  const accumulate = (
    map: Map<string, ChartBucketPoint>,
    key: string,
    cat: 'live' | 'marketplace' | 'mobility' | 'advertising' | 'commission' | 'payout',
    amount: number
  ) => {
    const bucket = map.get(key);
    if (!bucket || amount <= 0) return;
    bucket[cat] += amount;
    if (cat !== 'payout') {
      bucket.total += amount;
    }
  };

  for (const r of revenues) {
    const dt = new Date(String(r.created_at || ''));
    if (Number.isNaN(dt.getTime())) continue;
    const status = String(r.status || 'success');
    if (isPendingStatus(status)) continue;
    const amt = Math.max(0, Number(r.credited_amount ?? r.platform_share ?? 0));
    const norm = normalizeSourceCategory(String(r.source_type || 'platform_commission'));
    const chartCat =
      norm === 'live_gift'
        ? 'live'
        : norm === 'platform_commission'
        ? 'commission'
        : norm;

    const dayKey = dt.toISOString().slice(0, 10);
    const weekKey = getWeekStartKey(dt);
    const monthKey = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
    const yearKey = String(dt.getUTCFullYear());

    accumulate(dailyMap, dayKey, chartCat, amt);
    accumulate(weeklyMap, weekKey, chartCat, amt);
    accumulate(monthlyMap, monthKey, chartCat, amt);
    accumulate(yearlyMap, yearKey, chartCat, amt);
  }

  for (const p of payouts) {
    if (String(p.status || '').toLowerCase() !== 'success') continue;
    const dt = new Date(String(p.processed_at || p.requested_at || ''));
    if (Number.isNaN(dt.getTime())) continue;
    const amt = Math.max(0, Number(p.amount || 0));
    accumulate(dailyMap, dt.toISOString().slice(0, 10), 'payout', amt);
    accumulate(weeklyMap, getWeekStartKey(dt), 'payout', amt);
    accumulate(
      monthlyMap,
      `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`,
      'payout',
      amt
    );
    accumulate(yearlyMap, String(dt.getUTCFullYear()), 'payout', amt);
  }

  return {
    daily: Array.from(dailyMap.values()),
    weekly: Array.from(weeklyMap.values()),
    monthly: Array.from(monthlyMap.values()),
    yearly: Array.from(yearlyMap.values()),
  };
}

// ============================================================================
// ALLOW-LISTED READ-ONLY INSPECTOR FOR ALL 14 SUPABASE FINANCE TABLES
// ============================================================================
const SENSITIVE_FIELD_RE = /(password|secret|token|passcode|private_key|service_role)/i;

function maskSensitiveRowFields(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (SENSITIVE_FIELD_RE.test(k)) {
      out[k] = v ? '••••••••' : null;
    } else {
      out[k] = v;
    }
  }
  return out;
}

export async function getSmartWalletTableRecords(
  actor: DbUser,
  tableName: string,
  opts?: { limit?: number; offset?: number }
) {
  if (!SMART_WALLET_14_TABLES.includes(tableName as SmartWalletTableName)) {
    throw new Error('Nama tabel tidak termasuk dalam 14 tabel Smart Wallet yang diizinkan.');
  }
  const cfg = requireServiceCfg();
  const schema = await inspectSupabasePaymentSchema(false);
  const cols = schema.tables[tableName] || [];
  if (!cols.length) {
    return {
      ok: true,
      table: tableName,
      exists: false,
      columns: [] as string[],
      rows: [] as Record<string, unknown>[],
      totalCount: 0,
      limit: 50,
      offset: 0,
      checkedBy: actor.email,
    };
  }

  const limit = Math.max(1, Math.min(200, Math.floor(Number(opts?.limit || 50))));
  const offset = Math.max(0, Math.floor(Number(opts?.offset || 0)));
  const orderCol = cols.includes('created_at')
    ? 'created_at'
    : cols.includes('requested_at')
    ? 'requested_at'
    : cols.includes('updated_at')
    ? 'updated_at'
    : '';
  const orderQuery = orderCol ? `&order=${encodeURIComponent(orderCol)}.desc` : '';
  const encodedTable = encodeURIComponent(tableName);

  const res = await fetch(
    `${cfg.url}/rest/v1/${encodedTable}?select=*${orderQuery}&limit=${limit}&offset=${offset}`,
    {
      method: 'GET',
      headers: getHeaders(cfg, { Prefer: 'count=exact' }),
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Gagal membaca tabel ${tableName}: ${errText}`);
  }
  const contentRange = res.headers.get('content-range') || '';
  const parsedTotal = Number(contentRange.split('/')[1]);
  const rawRows = (await res.json().catch(() => [])) as Record<string, unknown>[];
  const rows = (Array.isArray(rawRows) ? rawRows : []).map(maskSensitiveRowFields);

  return {
    ok: true,
    table: tableName,
    exists: true,
    columns: cols,
    rows,
    totalCount: Number.isFinite(parsedTotal) ? parsedTotal : rows.length,
    limit,
    offset,
    checkedBy: actor.email,
  };
}

// ============================================================================
// FINANCIAL STATEMENT & PERIOD RECAP (DAILY / WEEKLY / MONTHLY / YEARLY)
// ============================================================================
export type ReportPeriodKey = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface FinancialReportBucketRow {
  periodKey: string;
  label: string;
  txCount: number;
  grossVolume: number;
  platformRevenue: number;
  livePlatformRevenue: number;
  marketplaceRevenue: number;
  mobilityRevenue: number;
  advertisingRevenue: number;
  platformCommissionRevenue: number;
  hostShare70: number;
  providerFees: number;
  payoutConfirmed: number;
  totalInflow: number;
  totalOutflow: number;
  totalExpenses: number;
  netCashFlow: number;
}

function isValidIsoDate(v?: string): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

function getBucketInfo(dt: Date, period: ReportPeriodKey): { key: string; label: string } {
  const isoDay = dt.toISOString().slice(0, 10);
  if (period === 'daily') {
    return {
      key: isoDay,
      label: dt.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
  }
  if (period === 'weekly') {
    const d = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() - (day - 1));
    const weekStart = d.toISOString().slice(0, 10);
    return {
      key: weekStart,
      label: `Mgg ${d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}`,
    };
  }
  if (period === 'monthly') {
    const mKey = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
    const mDate = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), 1));
    return {
      key: mKey,
      label: mDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
    };
  }
  const yr = String(dt.getUTCFullYear());
  return { key: yr, label: yr };
}

export async function buildSmartWalletPeriodReport(
  actor: DbUser,
  params?: {
    period?: string;
    dateStart?: string;
    dateEnd?: string;
  }
) {
  const cfg = requireServiceCfg();
  const periodRaw = String(params?.period || 'daily').toLowerCase();
  const period: ReportPeriodKey =
    periodRaw === 'weekly' || periodRaw === 'monthly' || periodRaw === 'yearly'
      ? periodRaw
      : 'daily';
  const dateStart = isValidIsoDate(params?.dateStart) ? params!.dateStart : '';
  const dateEnd = isValidIsoDate(params?.dateEnd) ? params!.dateEnd : '';

  const inRange = (iso?: string | null): boolean => {
    if (!iso) return false;
    const day = String(iso).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    if (dateStart && day < dateStart) return false;
    if (dateEnd && day > dateEnd) return false;
    return true;
  };

  const [
    wallet,
    platformRevenues,
    platformWalletTxs,
    payouts,
    liveGiftRevenues,
    marketplaceRevenues,
    mobilityRevenues,
    advertisingRevenues,
  ] = await Promise.all([
    getOrEnsureMainPlatformWallet(cfg),
    sbGet<Record<string, unknown>>(cfg, 'platform_revenue?select=*&order=created_at.desc&limit=1000').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'platform_wallet_transactions?select=*&order=created_at.desc&limit=1000').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'platform_payouts?select=*&order=requested_at.desc&limit=500').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'live_gift_revenue?select=*&order=created_at.desc&limit=500').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'marketplace_revenue?select=*&order=created_at.desc&limit=500').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'mobility_revenue?select=*&order=created_at.desc&limit=500').catch(() => []),
    sbGet<Record<string, unknown>>(cfg, 'advertising_revenue?select=*&order=created_at.desc&limit=500').catch(() => []),
  ]);

  const bucketMap = new Map<string, FinancialReportBucketRow>();
  const ensureBucket = (iso: string): FinancialReportBucketRow | null => {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return null;
    const { key, label } = getBucketInfo(dt, period);
    let b = bucketMap.get(key);
    if (!b) {
      b = {
        periodKey: key,
        label,
        txCount: 0,
        grossVolume: 0,
        platformRevenue: 0,
        livePlatformRevenue: 0,
        marketplaceRevenue: 0,
        mobilityRevenue: 0,
        advertisingRevenue: 0,
        platformCommissionRevenue: 0,
        hostShare70: 0,
        providerFees: 0,
        payoutConfirmed: 0,
        totalInflow: 0,
        totalOutflow: 0,
        totalExpenses: 0,
        netCashFlow: 0,
      };
      bucketMap.set(key, b);
    }
    return b;
  };

  const totals = {
    grossVolume: 0,
    platformRevenue: 0,
    pendingRevenue: 0,
    livePlatformRevenue: 0,
    marketplaceRevenue: 0,
    mobilityRevenue: 0,
    advertisingRevenue: 0,
    platformCommissionRevenue: 0,
    hostShare70: 0,
    providerFees: 0,
    payoutsConfirmed: 0,
    payoutsPending: 0,
    totalInflow: 0,
    totalOutflow: 0,
    totalExpenses: 0,
    netCashFlow: 0,
    transactionCount: 0,
  };

  const linkedRevIds = new Set(platformRevenues.map((r) => String(r.id)));

  for (const rev of platformRevenues) {
    const createdAt = String(rev.created_at || '');
    if (!inRange(createdAt)) continue;
    const b = ensureBucket(createdAt);
    if (!b) continue;
    const status = String(rev.status || 'success');
    const gross = Math.max(0, Number(rev.gross_amount || 0));
    const hostShare = Math.max(0, Number(rev.host_share || 0));
    const providerFee = Math.max(0, Number(rev.provider_fee || 0));
    const platShare = Math.max(0, Number(rev.platform_share || 0));
    const credited = Math.max(0, Number(rev.credited_amount ?? platShare));
    const cat = normalizeSourceCategory(String(rev.source_type || 'platform_commission'));

    b.txCount += 1;
    b.grossVolume += gross;
    b.hostShare70 += hostShare;
    b.providerFees += providerFee;
    totals.transactionCount += 1;
    totals.grossVolume += gross;
    totals.hostShare70 += hostShare;
    totals.providerFees += providerFee;

    if (isPendingStatus(status)) {
      totals.pendingRevenue += platShare;
    } else if (isSettledStatus(status)) {
      b.platformRevenue += credited;
      b.totalInflow += credited;
      totals.platformRevenue += credited;
      totals.totalInflow += credited;
      if (cat === 'live_gift') {
        b.livePlatformRevenue += credited;
        totals.livePlatformRevenue += credited;
      } else if (cat === 'marketplace') {
        b.marketplaceRevenue += credited;
        totals.marketplaceRevenue += credited;
      } else if (cat === 'mobility') {
        b.mobilityRevenue += credited;
        totals.mobilityRevenue += credited;
      } else if (cat === 'advertising') {
        b.advertisingRevenue += credited;
        totals.advertisingRevenue += credited;
      } else {
        b.platformCommissionRevenue += credited;
        totals.platformCommissionRevenue += credited;
      }
    }
  }

  // Include unlinked child service records inside date range so zero rows are missed
  for (const lg of liveGiftRevenues) {
    if (lg.revenue_id && linkedRevIds.has(String(lg.revenue_id))) continue;
    const createdAt = String(lg.created_at || '');
    if (!inRange(createdAt)) continue;
    const b = ensureBucket(createdAt);
    if (!b) continue;
    const share = Math.max(0, Number(lg.platform_share || 0));
    const hostShare = Math.max(0, Number(lg.host_share || 0));
    const gross = Math.max(0, Number(lg.gross_amount || 0));
    b.txCount += 1;
    b.grossVolume += gross;
    b.livePlatformRevenue += share;
    b.platformRevenue += share;
    b.totalInflow += share;
    b.hostShare70 += hostShare;
    totals.transactionCount += 1;
    totals.grossVolume += gross;
    totals.livePlatformRevenue += share;
    totals.platformRevenue += share;
    totals.totalInflow += share;
    totals.hostShare70 += hostShare;
  }

  for (const [rows, cat] of [
    [marketplaceRevenues, 'marketplace'],
    [mobilityRevenues, 'mobility'],
    [advertisingRevenues, 'advertising'],
  ] as const) {
    for (const r of rows) {
      if (r.revenue_id && linkedRevIds.has(String(r.revenue_id))) continue;
      const createdAt = String(r.created_at || '');
      if (!inRange(createdAt)) continue;
      const b = ensureBucket(createdAt);
      if (!b) continue;
      const net = Math.max(0, Number(r.net_amount || r.platform_fee || 0));
      const gross = Math.max(0, Number(r.order_amount || r.gross_amount || net));
      const fee = Math.max(0, Number(r.provider_fee || 0));
      b.txCount += 1;
      b.grossVolume += gross;
      b.providerFees += fee;
      b.platformRevenue += net;
      b.totalInflow += net;
      totals.transactionCount += 1;
      totals.grossVolume += gross;
      totals.providerFees += fee;
      totals.platformRevenue += net;
      totals.totalInflow += net;
      if (cat === 'marketplace') {
        b.marketplaceRevenue += net;
        totals.marketplaceRevenue += net;
      } else if (cat === 'mobility') {
        b.mobilityRevenue += net;
        totals.mobilityRevenue += net;
      } else {
        b.advertisingRevenue += net;
        totals.advertisingRevenue += net;
      }
    }
  }

  for (const p of payouts) {
    const dtStr = String(p.processed_at || p.requested_at || '');
    if (!inRange(dtStr)) continue;
    const st = String(p.status || 'pending').toLowerCase();
    const amt = Math.max(0, Number(p.amount || 0));
    if (st === 'success') {
      const b = ensureBucket(dtStr);
      if (!b) continue;
      b.txCount += 1;
      b.payoutConfirmed += amt;
      b.totalOutflow += amt;
      totals.transactionCount += 1;
      totals.payoutsConfirmed += amt;
      totals.totalOutflow += amt;
    } else if (st === 'pending' || st === 'processing') {
      totals.payoutsPending += amt;
    }
  }

  // Account for any standalone outgoing platform_wallet_transactions without matching payout code
  const payoutRefCodes = new Set(payouts.map((p) => `PAYOUT-${String(p.id).slice(0, 12).toUpperCase()}`));
  for (const tx of platformWalletTxs) {
    const dir = String(tx.direction || '').toLowerCase();
    const isOut = dir === 'out' || dir === 'debit' || dir === 'withdraw';
    if (!isOut) continue;
    const refCode = String(tx.reference_code || '');
    if (refCode && payoutRefCodes.has(refCode)) continue;
    const createdAt = String(tx.created_at || '');
    if (!inRange(createdAt)) continue;
    const b = ensureBucket(createdAt);
    if (!b) continue;
    const amt = Math.max(0, Number(tx.amount || 0));
    b.txCount += 1;
    b.totalOutflow += amt;
    b.payoutConfirmed += amt;
    totals.transactionCount += 1;
    totals.totalOutflow += amt;
    totals.payoutsConfirmed += amt;
  }

  const rows = Array.from(bucketMap.values())
    .map((b) => {
      const totalExpenses = b.totalOutflow + b.providerFees;
      return {
        ...b,
        totalExpenses,
        netCashFlow: b.totalInflow - b.totalOutflow,
      };
    })
    .sort((a, b) => b.periodKey.localeCompare(a.periodKey));

  totals.totalExpenses = totals.totalOutflow + totals.providerFees;
  totals.netCashFlow = totals.totalInflow - totals.totalOutflow;

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    checkedBy: actor.email,
    currency: wallet.currency || 'IDR',
    period,
    dateStart: dateStart || null,
    dateEnd: dateEnd || null,
    totals,
    rows,
  };
}

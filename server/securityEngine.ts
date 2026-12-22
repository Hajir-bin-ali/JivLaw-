import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type {
  AdminSecurityRole,
  DbAdminAuditLog,
  DbSecurityFlag,
  DbSecurityPolicy,
  DbUser,
  ModeratorPermissions,
} from './store.ts';
import {
  createDefaultSecurityPolicy,
  getUserModeratorPermissions,
  getUserSecurityRole,
  store,
} from './store.ts';
import {
  deleteSupabaseStorageObjects,
  deleteSupabaseTableRowDetailed,
  extractSupabaseBucketAndPath,
  getServerSupabaseConfig,
  type ServerSupabaseConfig,
} from './supabaseMedia.ts';

interface SecuritySchemaCache {
  tables: Set<string>;
  profileCols: Set<string>;
  postCols: Set<string>;
  commentCols: Set<string>;
  fetchedAt: number;
}

let cachedSecSchema: SecuritySchemaCache | null = null;
let secSchemaInFlight: Promise<SecuritySchemaCache> | null = null;

export async function inspectSupabaseSecuritySchema(
  cfg: ServerSupabaseConfig,
  forceRefresh = false
): Promise<SecuritySchemaCache> {
  const now = Date.now();
  if (!forceRefresh && cachedSecSchema && now - cachedSecSchema.fetchedAt < 60_000) {
    return cachedSecSchema;
  }
  if (secSchemaInFlight) return secSchemaInFlight;

  const empty: SecuritySchemaCache = {
    tables: new Set(),
    profileCols: new Set(),
    postCols: new Set(),
    commentCols: new Set(),
    fetchedAt: now,
  };
  const key = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !key) return empty;

  secSchemaInFlight = (async (): Promise<SecuritySchemaCache> => {
    try {
      const res = await fetch(`${cfg.url}/rest/v1/`, {
        method: 'GET',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          Accept: 'application/openapi+json',
        },
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) return cachedSecSchema || empty;
      const spec = (await res.json().catch(() => null)) as {
        definitions?: Record<string, { properties?: Record<string, unknown> }>;
      } | null;
      const defs = spec?.definitions || {};
      const next: SecuritySchemaCache = {
        tables: new Set(Object.keys(defs)),
        profileCols: new Set(Object.keys(defs.profiles?.properties || {})),
        postCols: new Set(Object.keys(defs.posts?.properties || {})),
        commentCols: new Set(Object.keys(defs.comments?.properties || {})),
        fetchedAt: Date.now(),
      };
      cachedSecSchema = next;
      return next;
    } catch {
      return cachedSecSchema || empty;
    } finally {
      secSchemaInFlight = null;
    }
  })();

  return secSchemaInFlight;
}

function getEffectivePolicy(): DbSecurityPolicy {
  const state = store.getState();
  if (!state.securityPolicy) {
    state.securityPolicy = createDefaultSecurityPolicy();
  }
  return state.securityPolicy;
}

function isValidUuid(value?: string | null): boolean {
  if (!value) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim()
  );
}

async function syncAuditLogToSupabase(entry: DbAdminAuditLog): Promise<void> {
  const cfg = getServerSupabaseConfig();
  if (!cfg.hasServiceRole) return;
  try {
    const schema = await inspectSupabaseSecuritySchema(cfg);
    if (!schema.tables.has('admin_audit_logs')) return;
    await fetch(`${cfg.url}/rest/v1/admin_audit_logs`, {
      method: 'POST',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        id: isValidUuid(entry.id) ? entry.id : store.uuid(),
        actor_id: entry.actorId,
        actor_email: entry.actorEmail || '',
        actor_username: entry.actorUsername || '',
        actor_role: entry.actorRole,
        layer: entry.layer,
        action: entry.action,
        target_type: entry.targetType,
        target_id: entry.targetId,
        details: entry.details,
        ip_address: entry.ipAddress || '',
        status: entry.status,
        created_at: entry.createdAt,
      }),
    }).catch(() => undefined);
  } catch {
    // Non-blocking sync
  }
}

async function syncSecurityFlagToSupabase(flag: DbSecurityFlag): Promise<void> {
  const cfg = getServerSupabaseConfig();
  if (!cfg.hasServiceRole) return;
  try {
    const schema = await inspectSupabaseSecuritySchema(cfg);
    if (!schema.tables.has('security_flags')) return;
    const targetUser = flag.targetUserId ? store.findUserByAnyId(flag.targetUserId) : undefined;
    const supabaseTargetUserId =
      targetUser?.supabaseUserId && isValidUuid(targetUser.supabaseUserId)
        ? targetUser.supabaseUserId
        : isValidUuid(flag.targetUserId)
        ? flag.targetUserId
        : null;

    await fetch(`${cfg.url}/rest/v1/security_flags?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: isValidUuid(flag.id) ? flag.id : store.uuid(),
        source_layer: flag.sourceLayer,
        target_type: flag.targetType,
        target_id: flag.targetId,
        target_user_id: supabaseTargetUserId,
        category: flag.category,
        severity: flag.severity,
        risk_score: flag.riskScore,
        reasons: flag.reasons,
        snippet: flag.snippet,
        ai_verdict: flag.aiVerdict || '',
        status: flag.status,
        assigned_moderator_id: isValidUuid(flag.assignedModeratorId) ? flag.assignedModeratorId : null,
        escalated_by: isValidUuid(flag.escalatedBy) ? flag.escalatedBy : null,
        escalated_reason: flag.escalatedReason || '',
        resolved_by: isValidUuid(flag.resolvedBy) ? flag.resolvedBy : null,
        resolution_note: flag.resolutionNote || '',
        created_at: flag.createdAt,
        updated_at: flag.updatedAt,
      }),
    }).catch(() => undefined);
  } catch {
    // Non-blocking sync
  }
}

async function syncPolicyToSupabase(policy: DbSecurityPolicy): Promise<void> {
  const cfg = getServerSupabaseConfig();
  if (!cfg.hasServiceRole) return;
  try {
    const schema = await inspectSupabaseSecuritySchema(cfg);
    if (!schema.tables.has('admin_security_policies')) return;
    await fetch(`${cfg.url}/rest/v1/admin_security_policies?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: 'global',
        ai_enabled: policy.aiEnabled,
        ai_sensitivity: policy.aiSensitivity,
        auto_warn_threshold: policy.autoWarnThreshold,
        auto_flag_threshold: policy.autoFlagThreshold,
        max_warnings_before_escalation: policy.maxWarningsBeforeEscalation,
        spam_window_seconds: policy.spamWindowSeconds,
        spam_max_actions: policy.spamMaxActions,
        blocked_keywords: policy.blockedKeywords,
        require_super_admin_2fa: policy.requireSuperAdmin2fa,
        updated_by: policy.updatedBy,
        updated_at: policy.updatedAt,
      }),
    }).catch(() => undefined);
  } catch {
    // Non-blocking sync
  }
}

async function syncUserSecurityRoleToSupabase(
  user: DbUser,
  assignedByUserId?: string
): Promise<void> {
  const cfg = getServerSupabaseConfig();
  if (!cfg.hasServiceRole) return;
  const supaId = user.supabaseUserId || (isValidUuid(user.id) ? user.id : null);
  if (!supaId) return;
  try {
    const schema = await inspectSupabaseSecuritySchema(cfg);
    const role = getUserSecurityRole(user);
    const perms = getUserModeratorPermissions(user);

    if (schema.profileCols.has('admin_role')) {
      const profilePatch: Record<string, unknown> = {
        admin_role: role,
        moderation_status: user.moderationStatus || 'active',
        warnings_count: user.warningsCount || 0,
        admin_permissions: perms,
      };
      await fetch(`${cfg.url}/rest/v1/profiles?id=eq.${encodeURIComponent(supaId)}`, {
        method: 'PATCH',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(profilePatch),
      }).catch(() => undefined);
    }

    if (schema.tables.has('admin_moderators')) {
      if (role === 'user') {
        await fetch(
          `${cfg.url}/rest/v1/admin_moderators?user_id=eq.${encodeURIComponent(supaId)}`,
          {
            method: 'DELETE',
            headers: {
              apikey: cfg.serviceKey,
              Authorization: `Bearer ${cfg.serviceKey}`,
            },
          }
        ).catch(() => undefined);
      } else {
        await fetch(`${cfg.url}/rest/v1/admin_moderators?on_conflict=user_id`, {
          method: 'POST',
          headers: {
            apikey: cfg.serviceKey,
            Authorization: `Bearer ${cfg.serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify({
            user_id: supaId,
            email: user.email,
            username: user.username,
            role,
            permissions: perms,
            is_active: user.moderatorActive !== false,
            assigned_by: isValidUuid(assignedByUserId) ? assignedByUserId : null,
            updated_at: new Date().toISOString(),
          }),
        }).catch(() => undefined);
      }
    }
  } catch {
    // Non-blocking sync
  }
}

async function syncContentModerationStatusToSupabase(
  targetType: 'post' | 'comment',
  targetId: string,
  moderationStatus: 'clear' | 'flagged_ai' | 'hidden_temp' | 'deleted_perm'
): Promise<void> {
  const cfg = getServerSupabaseConfig();
  if (!cfg.hasServiceRole) return;
  try {
    const schema = await inspectSupabaseSecuritySchema(cfg);
    if (targetType === 'post' && schema.postCols.has('moderation_status')) {
      await fetch(`${cfg.url}/rest/v1/posts?id=eq.${encodeURIComponent(targetId)}`, {
        method: 'PATCH',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ moderation_status: moderationStatus }),
      }).catch(() => undefined);
    }
    if (targetType === 'comment' && schema.commentCols.has('moderation_status')) {
      await fetch(`${cfg.url}/rest/v1/comments?id=eq.${encodeURIComponent(targetId)}`, {
        method: 'PATCH',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ moderation_status: moderationStatus }),
      }).catch(() => undefined);
    }
  } catch {
    // Non-blocking sync
  }
}

// =========================================================================
// AUDIT LOGGING
// =========================================================================
export function recordSecurityAudit(input: {
  actor?: DbUser | null;
  actorId?: string;
  actorEmail?: string;
  actorUsername?: string;
  actorRole?: AdminSecurityRole | 'ai_admin' | 'system';
  layer: 'ai_admin' | 'moderator' | 'super_admin' | 'system';
  action: string;
  targetType?: string;
  targetId?: string;
  details: string;
  ipAddress?: string;
  status?: 'success' | 'denied';
}): DbAdminAuditLog {
  const state = store.getState();
  state.adminAuditLogs = state.adminAuditLogs || [];
  const derivedRole: AdminSecurityRole | 'ai_admin' | 'system' =
    input.actorRole || (input.actor ? getUserSecurityRole(input.actor) : 'system');

  const entry: DbAdminAuditLog = {
    id: store.uuid(),
    actorId: input.actor?.id || input.actorId || 'system',
    actorEmail: input.actor?.email || input.actorEmail || '',
    actorUsername: input.actor?.username || input.actorUsername || '',
    actorRole: derivedRole,
    layer: input.layer,
    action: input.action,
    targetType: input.targetType || 'system',
    targetId: input.targetId || '',
    details: String(input.details || '').slice(0, 600),
    ipAddress: input.ipAddress ? String(input.ipAddress).slice(0, 64) : '',
    status: input.status || 'success',
    createdAt: new Date().toISOString(),
  };

  state.adminAuditLogs.unshift(entry);
  if (state.adminAuditLogs.length > 2500) {
    state.adminAuditLogs.length = 2500;
  }
  store.persist();
  void syncAuditLogToSupabase(entry);
  return entry;
}

// =========================================================================
// SUPER ADMIN SECONDARY AUTH (SERVER-SIDE ONLY)
// =========================================================================
const superAdminTokens = new Map<string, { userId: string; expiresAt: number }>();
const superAdminFailures = new Map<string, { count: number; resetAt: number }>();
const SUPER_ADMIN_TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

export function getSuperAdminPasscodeState(): {
  managedByEnv: boolean;
  hasClaimedHash: boolean;
  needsPasscodeClaim: boolean;
} {
  const envVars = store.getEnvVars();
  const envPass = (process.env.SUPER_ADMIN_PASSCODE || envVars.SUPER_ADMIN_PASSCODE || '').trim();
  const hash = store.getState().superAdminPasscodeHash;
  return {
    managedByEnv: Boolean(envPass),
    hasClaimedHash: Boolean(hash),
    needsPasscodeClaim: !envPass && !hash,
  };
}

export function setupInitialSuperAdminPasscode(
  user: DbUser,
  passcode: string,
  ipAddress?: string
): { ok: true; token: string; expiresAt: string } | { ok: false; status: number; error: string } {
  if (getUserSecurityRole(user) !== 'super_admin') {
    recordSecurityAudit({
      actor: user,
      layer: 'super_admin',
      action: 'super_admin_claim_denied',
      targetType: 'user',
      targetId: user.id,
      details: 'Percobaan klaim passcode Super Admin oleh akun non-Super Admin.',
      ipAddress,
      status: 'denied',
    });
    return { ok: false, status: 403, error: 'Hanya akun Super Admin yang berhak menetapkan passcode.' };
  }

  const passcodeState = getSuperAdminPasscodeState();
  if (!passcodeState.needsPasscodeClaim) {
    return {
      ok: false,
      status: 409,
      error: 'Passcode Super Admin sudah aktif. Gunakan verifikasi passcode yang berlaku.',
    };
  }

  const clean = String(passcode || '').trim();
  if (clean.length < 6 || clean.length > 64) {
    return { ok: false, status: 400, error: 'Passcode keamanan harus 6–64 karakter.' };
  }

  const state = store.getState();
  state.superAdminPasscodeHash = bcrypt.hashSync(clean, 12);
  store.persist();

  const issued = issueSuperAdminElevationToken(user.id);
  recordSecurityAudit({
    actor: user,
    layer: 'super_admin',
    action: 'super_admin_passcode_claimed',
    targetType: 'security_policy',
    targetId: 'global',
    details: `Super Admin @${user.username} menetapkan passcode keamanan pertama.`,
    ipAddress,
    status: 'success',
  });

  return { ok: true, token: issued.token, expiresAt: issued.expiresAt };
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifySuperAdminPasscode(
  user: DbUser,
  passcode: string,
  ipAddress?: string
): { ok: true; token: string; expiresAt: string } | { ok: false; status: number; error: string } {
  if (getUserSecurityRole(user) !== 'super_admin') {
    recordSecurityAudit({
      actor: user,
      layer: 'super_admin',
      action: 'super_admin_2fa_privilege_escalation',
      targetType: 'user',
      targetId: user.id,
      details: 'Percobaan verifikasi Super Admin oleh akun tanpa hak Super Admin.',
      ipAddress,
      status: 'denied',
    });
    return { ok: false, status: 403, error: 'Akses ditolak: akun bukan Super Admin.' };
  }

  const limitKey = `${user.id}:${ipAddress || 'unknown'}`;
  const now = Date.now();
  const failBucket = superAdminFailures.get(limitKey);
  if (failBucket && failBucket.resetAt > now && failBucket.count >= 5) {
    recordSecurityAudit({
      actor: user,
      layer: 'super_admin',
      action: 'super_admin_2fa_locked',
      targetType: 'user',
      targetId: user.id,
      details: 'Terlalu banyak percobaan passcode Super Admin gagal (rate-limit aktif).',
      ipAddress,
      status: 'denied',
    });
    return {
      ok: false,
      status: 429,
      error: 'Terlalu banyak percobaan gagal. Tunggu 10 menit sebelum mencoba lagi.',
    };
  }

  const clean = String(passcode || '').trim();
  const envVars = store.getEnvVars();
  const envPass = (process.env.SUPER_ADMIN_PASSCODE || envVars.SUPER_ADMIN_PASSCODE || '').trim();
  const claimedHash = store.getState().superAdminPasscodeHash;

  let matched = false;
  if (envPass) {
    matched = Boolean(clean && timingSafeStringMatch(clean, envPass));
  } else if (claimedHash) {
    matched = Boolean(clean && bcrypt.compareSync(clean, claimedHash));
  } else {
    return {
      ok: false,
      status: 412,
      error: 'Passcode Super Admin belum diatur. Tetapkan passcode keamanan terlebih dahulu.',
    };
  }

  if (!matched) {
    const nextCount = failBucket && failBucket.resetAt > now ? failBucket.count + 1 : 1;
    superAdminFailures.set(limitKey, { count: nextCount, resetAt: now + 10 * 60 * 1000 });
    recordSecurityAudit({
      actor: user,
      layer: 'super_admin',
      action: 'super_admin_2fa_failed',
      targetType: 'user',
      targetId: user.id,
      details: `Verifikasi passcode Super Admin gagal (percobaan ke-${nextCount}).`,
      ipAddress,
      status: 'denied',
    });
    return { ok: false, status: 401, error: 'Passcode verifikasi Super Admin tidak valid.' };
  }

  superAdminFailures.delete(limitKey);
  const issued = issueSuperAdminElevationToken(user.id);
  recordSecurityAudit({
    actor: user,
    layer: 'super_admin',
    action: 'super_admin_2fa_verified',
    targetType: 'user',
    targetId: user.id,
    details: `Super Admin @${user.username} berhasil melewati verifikasi keamanan ganda.`,
    ipAddress,
    status: 'success',
  });
  return { ok: true, token: issued.token, expiresAt: issued.expiresAt };
}

function issueSuperAdminElevationToken(userId: string): { token: string; expiresAt: string } {
  const token = `sa_${crypto.randomBytes(32).toString('hex')}`;
  const expiresMs = Date.now() + SUPER_ADMIN_TOKEN_TTL_MS;
  superAdminTokens.set(token, { userId, expiresAt: expiresMs });
  // Prune expired tokens cleanly
  const now = Date.now();
  for (const [k, v] of superAdminTokens.entries()) {
    if (v.expiresAt <= now) superAdminTokens.delete(k);
  }
  return { token, expiresAt: new Date(expiresMs).toISOString() };
}

export function isSuperAdminElevationValid(userId: string, token?: string | null): boolean {
  const policy = getEffectivePolicy();
  if (!policy.requireSuperAdmin2fa) return true;
  if (!token) return false;
  const entry = superAdminTokens.get(token.trim());
  if (!entry) return false;
  if (entry.userId !== userId || entry.expiresAt <= Date.now()) {
    if (entry.expiresAt <= Date.now()) superAdminTokens.delete(token.trim());
    return false;
  }
  return true;
}

export function revokeSuperAdminElevationToken(token?: string | null) {
  if (token) superAdminTokens.delete(token.trim());
}

// =========================================================================
// LAYER 1: AI ADMIN – AUTOMATIC SECURITY (DETECTION & FLAGGING ONLY)
// =========================================================================
const recentActivityTimestamps = new Map<string, number[]>();
const recentUserTextCache = new Map<string, string[]>();

const SCAM_PATTERNS: { regex: RegExp; reason: string; score: number }[] = [
  {
    regex: /\b(slot\s*gacor|maxwin|judi\s*online|togel|kasino|sbobet|taruhan\s*bola|betting)\b/i,
    reason: 'Terindikasi promosi perjudian daring / taruhan ilegal',
    score: 52,
  },
  {
    regex: /\b(saldo\s*gratis|dana\s*kaget\s*resmi|hadiah\s*resmi\s*jivlaw|klaim\s*hadiah\s*sekarang|kirim\s*otp|minta\s*kode\s*otp|pin\s*atm|transfer\s*dulu)\b/i,
    reason: 'Pola penipuan / phishing OTP atau iming-iming hadiah palsu',
    score: 58,
  },
  {
    regex: /\b(pinjol|pinjaman\s*tanpa\s*syarat|investasi\s*profit\s*\d+%|crypto\s*doubler|forex\s*auto\s*profit)\b/i,
    reason: 'Promosi skema keuangan berisiko / indikasi penipuan investasi',
    score: 46,
  },
  {
    regex: /(bit\.ly|tinyurl\.com|s\.id|linktr\.ee|t\.me\/|wa\.me\/)\S*/i,
    reason: 'Memuat tautan eksternal / pemendek URL yang berpotensi mengarahkan ke phishing',
    score: 26,
  },
];

const HARMFUL_PATTERNS: { regex: RegExp; reason: string; score: number }[] = [
  {
    regex: /\b(bunuh\s*diri|sakiti\s*diri|bom\s*rakitan|ancaman\s*pembunuhan|sebar\s*foto\s*bugil|bokep|pornografi|narkoba\s*siap\s*kirim)\b/i,
    reason: 'Konten berbahaya, kekerasan, eksploitasi, atau barang terlarang',
    score: 68,
  },
  {
    regex: /\b(anjing\s*bangsat|tolol\s*goblok|dasar\s*sampah|babi\s*haram|mampus\s*lo)\b/i,
    reason: 'Ujaran pelecehan / perundungan verbal berat',
    score: 38,
  },
];

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
]);

const IMPERSONATION_REGEX =
  /\b(admin[_\-.]?jivlaw|jivlaw[_\-.]?(official|cs|support|admin|gift|mod)|official[_\-.]?moderator|cs[_\-.]?resmi)\b/i;

function computeSeverity(score: number): DbSecurityFlag['severity'] {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
}

function upsertSecurityFlag(payload: {
  sourceLayer: DbSecurityFlag['sourceLayer'];
  targetType: DbSecurityFlag['targetType'];
  targetId: string;
  targetUserId?: string | null;
  category: DbSecurityFlag['category'];
  riskScore: number;
  reasons: string[];
  snippet: string;
  aiVerdict?: string;
}): { flag: DbSecurityFlag; created: boolean } {
  const state = store.getState();
  state.securityFlags = state.securityFlags || [];
  const now = new Date().toISOString();

  const existing = state.securityFlags.find(
    (f) =>
      f.targetType === payload.targetType &&
      f.targetId === payload.targetId &&
      f.status !== 'dismissed' &&
      f.status !== 'resolved'
  );

  if (existing) {
    existing.riskScore = Math.max(existing.riskScore, Math.min(100, Math.round(payload.riskScore)));
    existing.severity = computeSeverity(existing.riskScore);
    const mergedReasons = Array.from(new Set([...existing.reasons, ...payload.reasons])).slice(0, 8);
    existing.reasons = mergedReasons;
    if (payload.snippet) existing.snippet = payload.snippet.slice(0, 260);
    if (payload.aiVerdict) existing.aiVerdict = payload.aiVerdict;
    existing.updatedAt = now;
    store.persist();
    void syncSecurityFlagToSupabase(existing);
    return { flag: existing, created: false };
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(payload.riskScore)));
  const flag: DbSecurityFlag = {
    id: store.uuid(),
    sourceLayer: payload.sourceLayer,
    targetType: payload.targetType,
    targetId: payload.targetId,
    targetUserId: payload.targetUserId || null,
    category: payload.category,
    severity: computeSeverity(clampedScore),
    riskScore: clampedScore,
    reasons: Array.from(new Set(payload.reasons)).slice(0, 8),
    snippet: payload.snippet.slice(0, 260),
    aiVerdict: payload.aiVerdict || '',
    status: 'open',
    createdAt: now,
    updatedAt: now,
  };
  state.securityFlags.unshift(flag);
  if (state.securityFlags.length > 1500) {
    state.securityFlags.length = 1500;
  }
  store.persist();
  void syncSecurityFlagToSupabase(flag);
  return { flag, created: true };
}

function issueAiWarningNotification(userId: string, reasonText: string, flagId: string) {
  const state = store.getState();
  const user = store.findUserByAnyId(userId);
  if (!user) return;
  const now = new Date().toISOString();
  user.warningsCount = (user.warningsCount || 0) + 1;
  user.lastWarningAt = now;
  if (!user.moderationStatus || user.moderationStatus === 'active') {
    user.moderationStatus = 'warned';
  }
  state.notifications.unshift({
    id: store.uuid(),
    userId: user.id,
    type: 'message',
    title: 'Peringatan Keamanan Otomatis (AI Admin)',
    body: `Sistem keamanan mendeteksi aktivitas/konten yang perlu diperhatikan: ${reasonText}. Mohon patuhi pedoman komunitas JivLaw.`,
    referenceId: flagId,
    isRead: false,
    createdAt: now,
  });
  store.persist();
  void syncUserSecurityRoleToSupabase(user);
}

async function maybeRefineWithGemini(
  text: string,
  targetType: string
): Promise<{ category?: DbSecurityFlag['category']; riskDelta: number; verdict?: string } | null> {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(3500),
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Evaluate this JivLaw ${targetType} snippet strictly for safety risks (spam, scam_fraud, harmful_content, fake_account, community_violation). Reply ONLY in minified JSON: {"flagged":boolean,"category":"spam|scam_fraud|harmful_content|fake_account|community_violation","risk":0-100,"note":"short Indonesian reason"}.\nText: ${text.slice(0, 400)}`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.1, maxOutputTokens: 120 },
        }),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json().catch(() => null)) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    } | null;
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const match = rawText.match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]) as {
      flagged?: boolean;
      category?: DbSecurityFlag['category'];
      risk?: number;
      note?: string;
    };
    if (!parsed.flagged) return { riskDelta: 0 };
    return {
      category: parsed.category,
      riskDelta: Math.min(35, Math.max(10, Math.round(Number(parsed.risk || 20) * 0.35))),
      verdict: parsed.note ? `AI Review: ${String(parsed.note).slice(0, 140)}` : undefined,
    };
  } catch {
    return null;
  }
}

export async function evaluateContentRisk(params: {
  targetType: 'post' | 'comment' | 'message' | 'market_listing';
  targetId: string;
  author: DbUser;
  text: string;
  skipRateCheck?: boolean;
}): Promise<{ flagged: boolean; flag?: DbSecurityFlag }> {
  const policy = getEffectivePolicy();
  if (!policy.aiEnabled) return { flagged: false };

  const cleanText = String(params.text || '').trim();
  const reasons: string[] = [];
  let score = 0;
  let category: DbSecurityFlag['category'] = 'community_violation';

  // 1. Burst spam & duplicate check
  if (!params.skipRateCheck) {
    const nowMs = Date.now();
    const windowMs = Math.max(10, policy.spamWindowSeconds) * 1000;
    const prevTimes = (recentActivityTimestamps.get(params.author.id) || []).filter(
      (ts) => nowMs - ts <= windowMs
    );
    prevTimes.push(nowMs);
    recentActivityTimestamps.set(params.author.id, prevTimes.slice(-40));

    if (prevTimes.length >= policy.spamMaxActions) {
      score += 42;
      category = 'spam';
      reasons.push(
        `Aktivitas beruntun sangat cepat (${prevTimes.length} aksi dalam ${policy.spamWindowSeconds} dtk)`
      );
    }

    if (cleanText.length >= 8) {
      const normalized = cleanText.toLowerCase().replace(/\s+/g, ' ');
      const prevTexts = recentUserTextCache.get(params.author.id) || [];
      const dupCount = prevTexts.filter((t) => t === normalized).length;
      recentUserTextCache.set(params.author.id, [...prevTexts.slice(-8), normalized]);
      if (dupCount >= 2) {
        score += 38;
        category = 'spam';
        reasons.push('Konten duplikat berulang (indikasi bot/spam)');
      }
    }
  }

  // 2. Excess mentions / hashtags / character flood
  const mentionCount = (cleanText.match(/@[a-zA-Z0-9._]+/g) || []).length;
  const hashtagCount = (cleanText.match(/#[a-zA-Z0-9_]+/g) || []).length;
  if (mentionCount >= 6 || hashtagCount >= 14) {
    score += 24;
    if (reasons.length === 0) category = 'spam';
    reasons.push('Terlalu banyak mention atau tagar massal');
  }
  if (/(.)\1{9,}/.test(cleanText)) {
    score += 22;
    if (reasons.length === 0) category = 'spam';
    reasons.push('Pengulangan karakter berlebihan');
  }

  // 3. Scam / phishing patterns
  for (const p of SCAM_PATTERNS) {
    if (p.regex.test(cleanText)) {
      score += p.score;
      category = 'scam_fraud';
      reasons.push(p.reason);
    }
  }

  // 4. Harmful / abusive patterns
  for (const p of HARMFUL_PATTERNS) {
    if (p.regex.test(cleanText)) {
      score += p.score;
      category = 'harmful_content';
      reasons.push(p.reason);
    }
  }

  // 5. Super Admin custom blocked keywords
  if (Array.isArray(policy.blockedKeywords) && policy.blockedKeywords.length > 0) {
    const lower = cleanText.toLowerCase();
    for (const kw of policy.blockedKeywords) {
      const cleanKw = kw.trim().toLowerCase();
      if (cleanKw && lower.includes(cleanKw)) {
        score += 45;
        category = 'community_violation';
        reasons.push(`Memuat kata terlarang kebijakan keamanan: "${cleanKw}"`);
      }
    }
  }

  // Sensitivity adjustment
  if (policy.aiSensitivity === 'strict') score = score > 0 ? score + 15 : 0;
  if (policy.aiSensitivity === 'low') score = Math.max(0, score - 15);

  let aiVerdict = '';
  if (score >= 22 && score < 70 && cleanText.length > 10) {
    const gem = await maybeRefineWithGemini(cleanText, params.targetType);
    if (gem && gem.riskDelta > 0) {
      score += gem.riskDelta;
      if (gem.category) category = gem.category;
      if (gem.verdict) aiVerdict = gem.verdict;
    }
  }

  if (score < policy.autoFlagThreshold || reasons.length === 0) {
    return { flagged: false };
  }

  const { flag, created } = upsertSecurityFlag({
    sourceLayer: 'ai_admin',
    targetType: params.targetType,
    targetId: params.targetId,
    targetUserId: params.author.id,
    category,
    riskScore: score,
    reasons,
    snippet: cleanText || `[${params.targetType}]`,
    aiVerdict: aiVerdict || `Deteksi otomatis AI Admin (skor risiko ${Math.min(100, Math.round(score))}/100)`,
  });

  // Mark post/comment as flagged_ai cleanly without removing from user feed
  const state = store.getState();
  if (params.targetType === 'post') {
    const p = state.posts.find((item) => item.id === params.targetId);
    if (p && (!p.moderationStatus || p.moderationStatus === 'clear')) {
      p.moderationStatus = 'flagged_ai';
      void syncContentModerationStatusToSupabase('post', p.id, 'flagged_ai');
    }
  } else if (params.targetType === 'comment') {
    const c = state.comments.find((item) => item.id === params.targetId);
    if (c && (!c.moderationStatus || c.moderationStatus === 'clear')) {
      c.moderationStatus = 'flagged_ai';
      void syncContentModerationStatusToSupabase('comment', c.id, 'flagged_ai');
    }
  } else if (params.targetType === 'market_listing') {
    const m = (state.marketListings || []).find((item) => item.id === params.targetId);
    if (m && (!m.moderationStatus || m.moderationStatus === 'clear')) {
      m.moderationStatus = 'flagged_ai';
    }
  }

  if (created) {
    recordSecurityAudit({
      actorId: 'ai-admin',
      actorUsername: 'ai.admin',
      actorRole: 'ai_admin',
      layer: 'ai_admin',
      action: 'ai_flag_detected',
      targetType: params.targetType,
      targetId: params.targetId,
      details: `AI Admin menandai ${params.targetType} milik @${params.author.username} (${category}, skor ${flag.riskScore}): ${reasons[0]}`,
      status: 'success',
    });

    if (flag.riskScore >= policy.autoWarnThreshold) {
      issueAiWarningNotification(params.author.id, reasons[0], flag.id);
      recordSecurityAudit({
        actorId: 'ai-admin',
        actorUsername: 'ai.admin',
        actorRole: 'ai_admin',
        layer: 'ai_admin',
        action: 'ai_auto_warning_sent',
        targetType: 'user',
        targetId: params.author.id,
        details: `AI Admin mengirim peringatan non-destruktif ke @${params.author.username} (tanpa blokir permanen).`,
        status: 'success',
      });
    }
  }

  store.persist();
  return { flagged: true, flag };
}

export function evaluateAccountRisk(user: DbUser, context: 'register' | 'profile_update' | 'sweep'): {
  flagged: boolean;
  flag?: DbSecurityFlag;
} {
  const policy = getEffectivePolicy();
  if (!policy.aiEnabled) return { flagged: false };
  // Never falsely flag real staff
  if (getUserSecurityRole(user) !== 'user') return { flagged: false };

  const reasons: string[] = [];
  let score = 0;
  let category: DbSecurityFlag['category'] = 'fake_account';

  const handleConcat = `${user.username} ${user.displayName}`;
  if (IMPERSONATION_REGEX.test(handleConcat)) {
    score += 74;
    reasons.push('Username atau nama tampilan menyerupai akun resmi / admin JivLaw (indikasi impersonasi)');
  }

  const emailDomain = (user.email.split('@')[1] || '').toLowerCase();
  if (emailDomain && DISPOSABLE_EMAIL_DOMAINS.has(emailDomain)) {
    score += 48;
    reasons.push(`Menggunakan domain email sementara/disposable (${emailDomain})`);
  }

  if (user.bio) {
    for (const p of SCAM_PATTERNS) {
      if (p.regex.test(user.bio)) {
        score += p.score;
        category = 'scam_fraud';
        reasons.push(`Bio profil: ${p.reason}`);
      }
    }
  }

  if (score < policy.autoFlagThreshold || reasons.length === 0) {
    return { flagged: false };
  }

  const { flag, created } = upsertSecurityFlag({
    sourceLayer: 'ai_admin',
    targetType: 'user',
    targetId: user.id,
    targetUserId: user.id,
    category,
    riskScore: score,
    reasons,
    snippet: `@${user.username} (${user.displayName}) — ${user.bio || user.email}`,
    aiVerdict: `Deteksi akun mencurigakan (${context}) skor ${Math.min(100, Math.round(score))}/100`,
  });

  if (created) {
    recordSecurityAudit({
      actorId: 'ai-admin',
      actorUsername: 'ai.admin',
      actorRole: 'ai_admin',
      layer: 'ai_admin',
      action: 'ai_account_flagged',
      targetType: 'user',
      targetId: user.id,
      details: `AI Admin menandai akun @${user.username}: ${reasons[0]}`,
      status: 'success',
    });
  }

  return { flagged: true, flag };
}

export function registerUserReportIntoSecurityQueue(input: {
  reporterId: string;
  targetType: 'post' | 'comment' | 'user' | 'market_listing';
  targetId: string;
  reason: string;
  details?: string;
}) {
  const state = store.getState();
  let targetUserId: string | null = null;
  let snippet = `${input.reason}${input.details ? ` — ${input.details}` : ''}`;

  if (input.targetType === 'post') {
    const p = state.posts.find((item) => item.id === input.targetId);
    targetUserId = p?.authorId || null;
    if (p) snippet = `${p.caption || '(Tanpa caption)'} | Alasan: ${input.reason}`;
  } else if (input.targetType === 'comment') {
    const c = state.comments.find((item) => item.id === input.targetId);
    targetUserId = c?.authorId || null;
    if (c) snippet = `${c.content} | Alasan: ${input.reason}`;
  } else if (input.targetType === 'user') {
    const u = store.findUserByAnyId(input.targetId);
    targetUserId = u?.id || input.targetId;
    if (u) snippet = `@${u.username} (${u.displayName}) | Alasan: ${input.reason}`;
  } else if (input.targetType === 'market_listing') {
    const m = (state.marketListings || []).find((item) => item.id === input.targetId);
    targetUserId = m?.sellerId || null;
    if (m) snippet = `${m.title} | Alasan: ${input.reason}`;
  }

  const lowerReason = `${input.reason} ${input.details || ''}`.toLowerCase();
  let category: DbSecurityFlag['category'] = 'community_violation';
  if (/spam|bot/i.test(lowerReason)) category = 'spam';
  else if (/tipu|scam|phish|palsu/i.test(lowerReason)) category = 'scam_fraud';
  else if (/bahaya|kasar|ancam|kekerasan|porno/i.test(lowerReason)) category = 'harmful_content';

  const { flag } = upsertSecurityFlag({
    sourceLayer: 'user_report',
    targetType: input.targetType,
    targetId: input.targetId,
    targetUserId,
    category,
    riskScore: 55,
    reasons: [`Laporan pengguna: ${input.reason}`],
    snippet,
    aiVerdict: 'Menunggu pemeriksaan Moderator Admin',
  });

  return flag;
}

export async function runAiAdminSweep(triggeredBy: DbUser, ipAddress?: string): Promise<{
  scannedPosts: number;
  scannedComments: number;
  scannedUsers: number;
  scannedListings: number;
  newFlagsCount: number;
}> {
  const state = store.getState();
  const beforeCount = (state.securityFlags || []).length;

  for (const post of state.posts) {
    if (post.moderationStatus === 'deleted_perm') continue;
    const author = store.findUserByAnyId(post.authorId);
    if (!author) continue;
    await evaluateContentRisk({
      targetType: 'post',
      targetId: post.id,
      author,
      text: `${post.caption} ${(post.hashtags || []).join(' ')} ${post.soundTitle || ''}`,
      skipRateCheck: true,
    });
  }

  for (const comment of state.comments) {
    if (comment.moderationStatus === 'deleted_perm') continue;
    const author = store.findUserByAnyId(comment.authorId);
    if (!author) continue;
    await evaluateContentRisk({
      targetType: 'comment',
      targetId: comment.id,
      author,
      text: comment.content,
      skipRateCheck: true,
    });
  }

  for (const listing of state.marketListings || []) {
    if (listing.moderationStatus === 'deleted_perm') continue;
    const seller = store.findUserByAnyId(listing.sellerId);
    if (!seller) continue;
    await evaluateContentRisk({
      targetType: 'market_listing',
      targetId: listing.id,
      author: seller,
      text: `${listing.title} ${listing.description} ${listing.specifications}`,
      skipRateCheck: true,
    });
  }

  for (const u of state.users) {
    evaluateAccountRisk(u, 'sweep');
  }

  const afterCount = (state.securityFlags || []).length;
  const newFlagsCount = Math.max(0, afterCount - beforeCount);

  recordSecurityAudit({
    actor: triggeredBy,
    layer: 'ai_admin',
    action: 'ai_sweep_executed',
    targetType: 'system',
    targetId: 'global',
    details: `Pemindaian keamanan AI menyeluruh dijalankan oleh @${triggeredBy.username}: ${newFlagsCount} temuan baru.`,
    ipAddress,
    status: 'success',
  });

  return {
    scannedPosts: state.posts.length,
    scannedComments: state.comments.length,
    scannedUsers: state.users.length,
    scannedListings: (state.marketListings || []).length,
    newFlagsCount,
  };
}

// =========================================================================
// LAYER 2 & LAYER 3 EXECUTION (STRICT AUTHORITY BOUNDARIES)
// =========================================================================
export async function executeModeratorAction(params: {
  actor: DbUser;
  flagId: string;
  action: 'warn_user' | 'hide_content' | 'unhide_content' | 'dismiss_flag' | 'escalate_to_super_admin';
  note?: string;
  ipAddress?: string;
}): Promise<{ ok: true; flag: DbSecurityFlag } | { ok: false; status: number; error: string }> {
  const role = getUserSecurityRole(params.actor);
  const perms = getUserModeratorPermissions(params.actor);
  if (role === 'user') {
    recordSecurityAudit({
      actor: params.actor,
      layer: 'moderator',
      action: 'moderator_action_denied',
      targetType: 'security_flag',
      targetId: params.flagId,
      details: 'Pengguna biasa mencoba menjalankan aksi moderasi.',
      ipAddress: params.ipAddress,
      status: 'denied',
    });
    return { ok: false, status: 403, error: 'Akses ditolak.' };
  }

  if (params.action === 'warn_user' && !perms.canWarnUsers) {
    return { ok: false, status: 403, error: 'Hak akses Moderator Anda tidak mengizinkan pengiriman peringatan.' };
  }
  if (
    (params.action === 'hide_content' || params.action === 'unhide_content') &&
    !perms.canHideContent
  ) {
    return { ok: false, status: 403, error: 'Hak akses Moderator Anda tidak mengizinkan penyembunyian konten.' };
  }
  if (params.action === 'escalate_to_super_admin' && !perms.canEscalate) {
    return { ok: false, status: 403, error: 'Hak akses Moderator Anda tidak mengizinkan eskalasi kasus.' };
  }

  const state = store.getState();
  const flag = (state.securityFlags || []).find((f) => f.id === params.flagId);
  if (!flag) {
    return { ok: false, status: 404, error: 'Laporan / tanda keamanan tidak ditemukan.' };
  }

  const cleanNote = String(params.note || '').trim().slice(0, 300);
  const now = new Date().toISOString();
  const layer = role === 'super_admin' ? 'super_admin' : 'moderator';

  if (params.action === 'warn_user') {
    const targetUser = flag.targetUserId ? store.findUserByAnyId(flag.targetUserId) : undefined;
    if (targetUser) {
      targetUser.warningsCount = (targetUser.warningsCount || 0) + 1;
      targetUser.lastWarningAt = now;
      if (!targetUser.moderationStatus || targetUser.moderationStatus === 'active') {
        targetUser.moderationStatus = 'warned';
      }
      state.notifications.unshift({
        id: store.uuid(),
        userId: targetUser.id,
        actorId: params.actor.id,
        type: 'message',
        title: 'Peringatan Moderator JivLaw',
        body:
          cleanNote ||
          'Konten atau aktivitas Anda melanggar pedoman komunitas JivLaw. Mohon perbaiki sebelum tindakan lanjutan diambil.',
        referenceId: flag.id,
        isRead: false,
        createdAt: now,
      });
      void syncUserSecurityRoleToSupabase(targetUser);
    }
    flag.status = 'warned';
    flag.assignedModeratorId = params.actor.id;
    flag.resolutionNote = cleanNote || 'Peringatan resmi dikirim ke pengguna.';
    flag.updatedAt = now;
  } else if (params.action === 'hide_content') {
    if (flag.targetType === 'post') {
      const p = state.posts.find((item) => item.id === flag.targetId);
      if (p) {
        p.moderationStatus = 'hidden_temp';
        p.moderationNote = cleanNote || 'Disembunyikan sementara oleh Moderator.';
        void syncContentModerationStatusToSupabase('post', p.id, 'hidden_temp');
      }
    } else if (flag.targetType === 'comment') {
      const c = state.comments.find((item) => item.id === flag.targetId);
      if (c) {
        c.moderationStatus = 'hidden_temp';
        c.moderationNote = cleanNote || 'Disembunyikan sementara oleh Moderator.';
        void syncContentModerationStatusToSupabase('comment', c.id, 'hidden_temp');
      }
    } else if (flag.targetType === 'market_listing') {
      const m = (state.marketListings || []).find((item) => item.id === flag.targetId);
      if (m) {
        m.moderationStatus = 'hidden_temp';
        m.moderationNote = cleanNote || 'Disembunyikan sementara oleh Moderator.';
      }
    }
    flag.status = 'hidden_temp';
    flag.assignedModeratorId = params.actor.id;
    flag.resolutionNote = cleanNote || 'Konten disembunyikan sementara untuk peninjauan.';
    flag.updatedAt = now;
  } else if (params.action === 'unhide_content') {
    if (flag.targetType === 'post') {
      const p = state.posts.find((item) => item.id === flag.targetId);
      if (p && p.moderationStatus !== 'deleted_perm') {
        p.moderationStatus = 'clear';
        p.moderationNote = cleanNote || undefined;
        void syncContentModerationStatusToSupabase('post', p.id, 'clear');
      }
    } else if (flag.targetType === 'comment') {
      const c = state.comments.find((item) => item.id === flag.targetId);
      if (c && c.moderationStatus !== 'deleted_perm') {
        c.moderationStatus = 'clear';
        c.moderationNote = cleanNote || undefined;
        void syncContentModerationStatusToSupabase('comment', c.id, 'clear');
      }
    } else if (flag.targetType === 'market_listing') {
      const m = (state.marketListings || []).find((item) => item.id === flag.targetId);
      if (m && m.moderationStatus !== 'deleted_perm') {
        m.moderationStatus = 'clear';
        m.moderationNote = cleanNote || undefined;
      }
    }
    flag.status = 'resolved';
    flag.resolvedBy = params.actor.id;
    flag.resolutionNote = cleanNote || 'Konten dipulihkan dan dinyatakan aman.';
    flag.updatedAt = now;
  } else if (params.action === 'dismiss_flag') {
    if (flag.targetType === 'post') {
      const p = state.posts.find((item) => item.id === flag.targetId);
      if (p && p.moderationStatus === 'flagged_ai') {
        p.moderationStatus = 'clear';
        void syncContentModerationStatusToSupabase('post', p.id, 'clear');
      }
    } else if (flag.targetType === 'comment') {
      const c = state.comments.find((item) => item.id === flag.targetId);
      if (c && c.moderationStatus === 'flagged_ai') {
        c.moderationStatus = 'clear';
        void syncContentModerationStatusToSupabase('comment', c.id, 'clear');
      }
    } else if (flag.targetType === 'market_listing') {
      const m = (state.marketListings || []).find((item) => item.id === flag.targetId);
      if (m && m.moderationStatus === 'flagged_ai') {
        m.moderationStatus = 'clear';
      }
    }
    flag.status = 'dismissed';
    flag.resolvedBy = params.actor.id;
    flag.resolutionNote = cleanNote || 'Ditandai aman (false positive).';
    flag.updatedAt = now;
  } else if (params.action === 'escalate_to_super_admin') {
    flag.status = 'escalated';
    flag.escalatedBy = params.actor.id;
    flag.escalatedReason = cleanNote || 'Memerlukan keputusan akhir Super Admin.';
    flag.updatedAt = now;
  }

  store.persist();
  void syncSecurityFlagToSupabase(flag);

  recordSecurityAudit({
    actor: params.actor,
    layer,
    action: `moderator_${params.action}`,
    targetType: flag.targetType,
    targetId: flag.targetId,
    details: `${params.action} pada ${flag.targetType}:${flag.targetId}${cleanNote ? ` — "${cleanNote}"` : ''}`,
    ipAddress: params.ipAddress,
    status: 'success',
  });

  return { ok: true, flag };
}

export async function executeSuperAdminDecision(params: {
  actor: DbUser;
  flagId?: string;
  targetType?: DbSecurityFlag['targetType'];
  targetId?: string;
  decision:
    | 'permanent_ban'
    | 'permanent_delete_content'
    | 'recover_user'
    | 'restore_content'
    | 'clear_warnings'
    | 'dismiss_escalation';
  note?: string;
  ipAddress?: string;
}): Promise<{ ok: true; message: string } | { ok: false; status: number; error: string }> {
  if (getUserSecurityRole(params.actor) !== 'super_admin') {
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'super_admin_decision_denied',
      targetType: params.targetType || 'security_flag',
      targetId: params.targetId || params.flagId || '',
      details: `Percobaan eksekusi keputusan Super Admin (${params.decision}) tanpa otorisasi.`,
      ipAddress: params.ipAddress,
      status: 'denied',
    });
    return { ok: false, status: 403, error: 'Akses ditolak: hanya Super Admin terverifikasi.' };
  }

  const state = store.getState();
  const flag = params.flagId
    ? (state.securityFlags || []).find((f) => f.id === params.flagId)
    : undefined;
  const resolvedTargetType = flag?.targetType || params.targetType;
  const resolvedTargetId = flag?.targetId || params.targetId;
  const resolvedTargetUserId =
    flag?.targetUserId || (resolvedTargetType === 'user' ? resolvedTargetId : undefined);
  const cleanNote = String(params.note || '').trim().slice(0, 400);
  const now = new Date().toISOString();

  if (params.decision === 'permanent_ban') {
    const targetUser = store.findUserByAnyId(resolvedTargetUserId || resolvedTargetId);
    if (!targetUser) {
      return { ok: false, status: 404, error: 'Akun target tidak ditemukan.' };
    }
    if (getUserSecurityRole(targetUser) === 'super_admin') {
      return { ok: false, status: 400, error: 'Akun Super Admin tidak dapat diblokir permanen.' };
    }
    targetUser.moderationStatus = 'banned';
    targetUser.banReason = cleanNote || 'Pelanggaran berat kebijakan keamanan JivLaw.';
    targetUser.bannedAt = now;
    // Revoke active sessions immediately for banned account
    for (const [tok, uid] of Object.entries(state.sessions || {})) {
      if (uid === targetUser.id) delete state.sessions[tok];
    }
    for (const [rt, meta] of Object.entries(state.refreshTokens || {})) {
      if (meta.userId === targetUser.id) delete state.refreshTokens![rt];
    }
    void syncUserSecurityRoleToSupabase(targetUser);
    if (flag) {
      flag.status = 'permanent_banned';
      flag.resolvedBy = params.actor.id;
      flag.resolutionNote = targetUser.banReason;
      flag.updatedAt = now;
      void syncSecurityFlagToSupabase(flag);
    }
    store.persist();
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'super_admin_permanent_ban',
      targetType: 'user',
      targetId: targetUser.id,
      details: `Akun @${targetUser.username} diblokir permanen oleh Super Admin${cleanNote ? `: ${cleanNote}` : ''}`,
      ipAddress: params.ipAddress,
      status: 'success',
    });
    return { ok: true, message: `Akun @${targetUser.username} telah diblokir permanen dan sesinya dicabut.` };
  }

  if (params.decision === 'permanent_delete_content') {
    if (!resolvedTargetType || !resolvedTargetId) {
      return { ok: false, status: 400, error: 'Target konten tidak valid.' };
    }
    if (resolvedTargetType === 'post') {
      const idx = state.posts.findIndex((p) => p.id === resolvedTargetId);
      if (idx !== -1) {
        const post = state.posts[idx];
        // Clean Supabase Storage & DB safely if applicable
        const sbCfg = getServerSupabaseConfig();
        if (sbCfg.hasServiceRole) {
          const parsedVid = extractSupabaseBucketAndPath(post.videoUrl);
          const parsedCov = extractSupabaseBucketAndPath(post.coverUrl);
          if (parsedVid) await deleteSupabaseStorageObjects(sbCfg, [parsedVid.objectPath], parsedVid.bucketName);
          if (parsedCov) await deleteSupabaseStorageObjects(sbCfg, [parsedCov.objectPath], parsedCov.bucketName);
          await deleteSupabaseTableRowDetailed(sbCfg, 'videos', post.id);
          await deleteSupabaseTableRowDetailed(sbCfg, 'posts', post.id);
        }
        state.posts.splice(idx, 1);
        state.comments = state.comments.filter((c) => c.postId !== post.id);
      }
    } else if (resolvedTargetType === 'comment') {
      state.comments = state.comments.filter(
        (c) => c.id !== resolvedTargetId && c.parentId !== resolvedTargetId
      );
    } else if (resolvedTargetType === 'market_listing') {
      state.marketListings = (state.marketListings || []).filter((m) => m.id !== resolvedTargetId);
    }
    if (flag) {
      flag.status = 'resolved';
      flag.resolvedBy = params.actor.id;
      flag.resolutionNote = cleanNote || 'Konten dihapus permanen oleh Super Admin.';
      flag.updatedAt = now;
      void syncSecurityFlagToSupabase(flag);
    }
    store.persist();
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'super_admin_permanent_delete',
      targetType: resolvedTargetType,
      targetId: resolvedTargetId,
      details: `Konten ${resolvedTargetType}:${resolvedTargetId} dihapus permanen oleh Super Admin${cleanNote ? `: ${cleanNote}` : ''}`,
      ipAddress: params.ipAddress,
      status: 'success',
    });
    return { ok: true, message: 'Konten telah dihapus permanen.' };
  }

  if (params.decision === 'recover_user') {
    const targetUser = store.findUserByAnyId(resolvedTargetUserId || resolvedTargetId);
    if (!targetUser) {
      return { ok: false, status: 404, error: 'Akun target tidak ditemukan.' };
    }
    targetUser.moderationStatus = 'active';
    targetUser.banReason = undefined;
    targetUser.bannedAt = undefined;
    targetUser.warningsCount = 0;
    state.notifications.unshift({
      id: store.uuid(),
      userId: targetUser.id,
      actorId: params.actor.id,
      type: 'message',
      title: 'Pemulihan Akun JivLaw',
      body:
        cleanNote ||
        'Akun Anda telah ditinjau ulang dan dipulihkan sepenuhnya oleh tim Keamanan JivLaw.',
      isRead: false,
      createdAt: now,
    });
    void syncUserSecurityRoleToSupabase(targetUser);
    if (flag) {
      flag.status = 'resolved';
      flag.resolvedBy = params.actor.id;
      flag.resolutionNote = cleanNote || 'Akun dipulihkan oleh Super Admin.';
      flag.updatedAt = now;
      void syncSecurityFlagToSupabase(flag);
    }
    store.persist();
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'super_admin_recover_user',
      targetType: 'user',
      targetId: targetUser.id,
      details: `Akun @${targetUser.username} dipulihkan (status aktif & strike direset) oleh Super Admin.`,
      ipAddress: params.ipAddress,
      status: 'success',
    });
    return { ok: true, message: `Akun @${targetUser.username} berhasil dipulihkan.` };
  }

  if (params.decision === 'restore_content') {
    if (resolvedTargetType === 'post') {
      const p = state.posts.find((item) => item.id === resolvedTargetId);
      if (p) {
        p.moderationStatus = 'clear';
        p.moderationNote = undefined;
        void syncContentModerationStatusToSupabase('post', p.id, 'clear');
      }
    } else if (resolvedTargetType === 'comment') {
      const c = state.comments.find((item) => item.id === resolvedTargetId);
      if (c) {
        c.moderationStatus = 'clear';
        c.moderationNote = undefined;
        void syncContentModerationStatusToSupabase('comment', c.id, 'clear');
      }
    } else if (resolvedTargetType === 'market_listing') {
      const m = (state.marketListings || []).find((item) => item.id === resolvedTargetId);
      if (m) {
        m.moderationStatus = 'clear';
        m.moderationNote = undefined;
      }
    }
    if (flag) {
      flag.status = 'resolved';
      flag.resolvedBy = params.actor.id;
      flag.resolutionNote = cleanNote || 'Konten dipulihkan dari kesalahan moderasi.';
      flag.updatedAt = now;
      void syncSecurityFlagToSupabase(flag);
    }
    store.persist();
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'super_admin_restore_content',
      targetType: resolvedTargetType || 'content',
      targetId: resolvedTargetId || '',
      details: `Konten ${resolvedTargetType}:${resolvedTargetId} dipulihkan oleh Super Admin.`,
      ipAddress: params.ipAddress,
      status: 'success',
    });
    return { ok: true, message: 'Konten berhasil dipulihkan ke tampilan publik.' };
  }

  if (params.decision === 'clear_warnings') {
    const targetUser = store.findUserByAnyId(resolvedTargetUserId || resolvedTargetId);
    if (targetUser) {
      targetUser.warningsCount = 0;
      if (targetUser.moderationStatus === 'warned') {
        targetUser.moderationStatus = 'active';
      }
      void syncUserSecurityRoleToSupabase(targetUser);
    }
    if (flag) {
      flag.status = 'resolved';
      flag.resolvedBy = params.actor.id;
      flag.resolutionNote = cleanNote || 'Catatan peringatan dibersihkan oleh Super Admin.';
      flag.updatedAt = now;
      void syncSecurityFlagToSupabase(flag);
    }
    store.persist();
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'super_admin_clear_warnings',
      targetType: 'user',
      targetId: targetUser?.id || resolvedTargetId || '',
      details: 'Peringatan pengguna direset oleh Super Admin.',
      ipAddress: params.ipAddress,
      status: 'success',
    });
    return { ok: true, message: 'Peringatan akun telah dibersihkan.' };
  }

  if (flag) {
    flag.status = 'dismissed';
    flag.resolvedBy = params.actor.id;
    flag.resolutionNote = cleanNote || 'Eskalasi ditutup oleh Super Admin.';
    flag.updatedAt = now;
    void syncSecurityFlagToSupabase(flag);
    store.persist();
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'super_admin_dismiss_escalation',
      targetType: flag.targetType,
      targetId: flag.targetId,
      details: `Eskalasi kasus ${flag.id} ditutup oleh Super Admin.`,
      ipAddress: params.ipAddress,
      status: 'success',
    });
  }
  return { ok: true, message: 'Kasus selesai ditinjau.' };
}

export function updateSecurityPolicy(
  actor: DbUser,
  patch: Partial<DbSecurityPolicy>,
  ipAddress?: string
): DbSecurityPolicy {
  const curr = getEffectivePolicy();
  const next: DbSecurityPolicy = {
    aiEnabled: typeof patch.aiEnabled === 'boolean' ? patch.aiEnabled : curr.aiEnabled,
    aiSensitivity:
      patch.aiSensitivity === 'low' || patch.aiSensitivity === 'balanced' || patch.aiSensitivity === 'strict'
        ? patch.aiSensitivity
        : curr.aiSensitivity,
    autoWarnThreshold:
      typeof patch.autoWarnThreshold === 'number'
        ? Math.max(30, Math.min(100, Math.round(patch.autoWarnThreshold)))
        : curr.autoWarnThreshold,
    autoFlagThreshold:
      typeof patch.autoFlagThreshold === 'number'
        ? Math.max(10, Math.min(90, Math.round(patch.autoFlagThreshold)))
        : curr.autoFlagThreshold,
    maxWarningsBeforeEscalation:
      typeof patch.maxWarningsBeforeEscalation === 'number'
        ? Math.max(1, Math.min(10, Math.round(patch.maxWarningsBeforeEscalation)))
        : curr.maxWarningsBeforeEscalation,
    spamWindowSeconds:
      typeof patch.spamWindowSeconds === 'number'
        ? Math.max(10, Math.min(600, Math.round(patch.spamWindowSeconds)))
        : curr.spamWindowSeconds,
    spamMaxActions:
      typeof patch.spamMaxActions === 'number'
        ? Math.max(3, Math.min(50, Math.round(patch.spamMaxActions)))
        : curr.spamMaxActions,
    blockedKeywords: Array.isArray(patch.blockedKeywords)
      ? patch.blockedKeywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean).slice(0, 80)
      : curr.blockedKeywords,
    requireSuperAdmin2fa:
      typeof patch.requireSuperAdmin2fa === 'boolean'
        ? patch.requireSuperAdmin2fa
        : curr.requireSuperAdmin2fa,
    updatedBy: actor.username || actor.email || actor.id,
    updatedAt: new Date().toISOString(),
  };

  store.getState().securityPolicy = next;
  store.persist();
  void syncPolicyToSupabase(next);

  recordSecurityAudit({
    actor,
    layer: 'super_admin',
    action: 'super_admin_policy_updated',
    targetType: 'security_policy',
    targetId: 'global',
    details: `Kebijakan keamanan diperbarui: sensitivitas=${next.aiSensitivity}, autoWarn=${next.autoWarnThreshold}, keywords=${next.blockedKeywords.length}`,
    ipAddress,
    status: 'success',
  });

  return next;
}

export function assignModeratorAccount(params: {
  actor: DbUser;
  targetUserId: string;
  nextRole: 'user' | 'moderator';
  isActive?: boolean;
  permissions?: Partial<ModeratorPermissions>;
  ipAddress?: string;
}): { ok: true; user: DbUser } | { ok: false; status: number; error: string } {
  if (getUserSecurityRole(params.actor) !== 'super_admin') {
    recordSecurityAudit({
      actor: params.actor,
      layer: 'super_admin',
      action: 'moderator_assignment_denied',
      targetType: 'user',
      targetId: params.targetUserId,
      details: 'Percobaan mengubah hak akses moderator tanpa hak Super Admin.',
      ipAddress: params.ipAddress,
      status: 'denied',
    });
    return { ok: false, status: 403, error: 'Akses ditolak: hanya Super Admin.' };
  }

  const target = store.findUserByAnyId(params.targetUserId);
  if (!target) {
    return { ok: false, status: 404, error: 'Akun pengguna tidak ditemukan.' };
  }
  if (getUserSecurityRole(target) === 'super_admin') {
    return {
      ok: false,
      status: 400,
      error: 'Peran Super Admin utama tidak dapat diturunkan menjadi moderator lewat panel ini.',
    };
  }

  target.adminRole = params.nextRole;
  target.role = params.nextRole;
  target.moderatorActive = params.nextRole === 'moderator' ? params.isActive !== false : false;
  if (params.nextRole === 'moderator') {
    target.adminPermissions = {
      canViewReports: params.permissions?.canViewReports !== false,
      canWarnUsers: params.permissions?.canWarnUsers !== false,
      canHideContent: params.permissions?.canHideContent !== false,
      canEscalate: params.permissions?.canEscalate !== false,
    };
  } else {
    target.adminPermissions = undefined;
  }

  store.persist();
  void syncUserSecurityRoleToSupabase(target, params.actor.id);

  recordSecurityAudit({
    actor: params.actor,
    layer: 'super_admin',
    action: params.nextRole === 'moderator' ? 'moderator_role_assigned' : 'moderator_role_revoked',
    targetType: 'user',
    targetId: target.id,
    details:
      params.nextRole === 'moderator'
        ? `@${target.username} ditugaskan sebagai Moderator Admin (aktif=${target.moderatorActive})`
        : `Hak Moderator @${target.username} dicabut kembali menjadi pengguna biasa`,
    ipAddress: params.ipAddress,
    status: 'success',
  });

  return { ok: true, user: target };
}

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  FileBarChart2,
  FileWarning,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  LogOut,
  Menu,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
  Unlock,
  UserCheck,
  UserCog,
  UserX,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  getAuthToken,
  setAuthToken,
  setCachedUser,
  setRefreshToken,
} from '../lib/api';
import AdminSmartWallet, { type AdminSmartWalletSection } from './AdminSmartWallet';

type SecurityRole = 'user' | 'moderator' | 'super_admin';
type TabId =
  | 'overview'
  | 'ai_admin'
  | 'moderator'
  | 'audit'
  | 'super_admin'
  | AdminSmartWalletSection;
type SuperSubTab = 'escalations' | 'recovery' | 'moderators' | 'policy';

interface ModeratorPermissions {
  canViewReports: boolean;
  canWarnUsers: boolean;
  canHideContent: boolean;
  canEscalate: boolean;
}

interface SecurityUserSummary {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  securityRole: SecurityRole;
  moderatorActive: boolean;
  permissions: ModeratorPermissions;
  moderationStatus: 'active' | 'warned' | 'suspended' | 'banned';
  warningsCount: number;
  lastWarningAt: string | null;
  banReason: string | null;
  bannedAt: string | null;
  createdAt: string;
}

interface PasscodeState {
  managedByEnv: boolean;
  hasClaimedHash: boolean;
  needsPasscodeClaim: boolean;
}

interface SecurityFlagItem {
  id: string;
  sourceLayer: 'ai_admin' | 'user_report' | 'moderator' | 'super_admin';
  targetType: 'post' | 'comment' | 'message' | 'market_listing' | 'user';
  targetId: string;
  targetUserId?: string | null;
  category:
    | 'spam'
    | 'scam_fraud'
    | 'harmful_content'
    | 'fake_account'
    | 'community_violation'
    | 'privilege_abuse';
  severity: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  reasons: string[];
  snippet: string;
  aiVerdict?: string;
  status:
    | 'open'
    | 'warned'
    | 'hidden_temp'
    | 'escalated'
    | 'resolved'
    | 'dismissed'
    | 'permanent_banned';
  assignedModeratorId?: string | null;
  assignedModeratorUsername?: string | null;
  escalatedBy?: string | null;
  escalatedByUsername?: string | null;
  escalatedReason?: string;
  resolvedBy?: string | null;
  resolutionNote?: string;
  targetPreviewStatus?: string;
  targetUser?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    moderationStatus: string;
    warningsCount: number;
    securityRole: SecurityRole;
  } | null;
  createdAt: string;
  updatedAt: string;
}

interface AuditLogItem {
  id: string;
  actorId: string;
  actorEmail?: string;
  actorUsername?: string;
  actorRole: SecurityRole | 'ai_admin' | 'system';
  layer: 'ai_admin' | 'moderator' | 'super_admin' | 'system';
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  ipAddress?: string;
  status: 'success' | 'denied';
  createdAt: string;
}

interface SecurityPolicy {
  aiEnabled: boolean;
  aiSensitivity: 'low' | 'balanced' | 'strict';
  autoWarnThreshold: number;
  autoFlagThreshold: number;
  maxWarningsBeforeEscalation: number;
  spamWindowSeconds: number;
  spamMaxActions: number;
  blockedKeywords: string[];
  requireSuperAdmin2fa: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

interface OverviewResponse {
  ok: boolean;
  securityRole: SecurityRole;
  permissions: ModeratorPermissions;
  superAdminVerified: boolean;
  passcodeState: PasscodeState | null;
  supabaseConnected: boolean;
  stats: {
    totalFlags: number;
    aiFlagsOpen: number;
    userReportsOpen: number;
    escalatedCount: number;
    hiddenContentCount: number;
    warnedUsersCount: number;
    bannedUsersCount: number;
    moderatorsActiveCount: number;
    auditLogsCount: number;
    blockedAttemptsCount: number;
  };
  policy: SecurityPolicy;
  recentFlags: SecurityFlagItem[];
}

interface HiddenContentItem {
  targetType: 'post' | 'comment' | 'market_listing';
  targetId: string;
  snippet: string;
  note: string;
  authorUsername: string;
  updatedAt: string;
}

const CATEGORY_LABELS: Record<SecurityFlagItem['category'], string> = {
  spam: 'Spam / Bot',
  scam_fraud: 'Penipuan / Phishing',
  harmful_content: 'Konten Berbahaya',
  fake_account: 'Akun Palsu / Impersonasi',
  community_violation: 'Pelanggaran Komunitas',
  privilege_abuse: 'Penyalahgunaan Akses',
};

const STATUS_LABELS: Record<SecurityFlagItem['status'], string> = {
  open: 'Menunggu Tinjauan',
  warned: 'Diberi Peringatan',
  hidden_temp: 'Disembunyikan Sementara',
  escalated: 'Dieskalasi ke Super Admin',
  resolved: 'Diselesaikan',
  dismissed: 'Dinyatakan Aman',
  permanent_banned: 'Diblokir Permanen',
};

function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SeverityText({ severity, score }: { severity: SecurityFlagItem['severity']; score: number }) {
  const color =
    severity === 'critical'
      ? 'text-rose-400'
      : severity === 'high'
        ? 'text-amber-400'
        : severity === 'medium'
          ? 'text-sky-400'
          : 'text-slate-400';
  return (
    <span className={`font-mono text-xs font-semibold tabular-nums uppercase ${color}`}>
      {severity} · {score}
    </span>
  );
}

export default function AdminSecurityDashboard() {
  // Authentication & RBAC session state
  const [authChecking, setAuthChecking] = useState(true);
  const [sessionState, setSessionState] = useState<'unauthenticated' | 'forbidden' | 'authorized'>('unauthenticated');
  const [authUser, setAuthUser] = useState<SecurityUserSummary | null>(null);
  const [securityRole, setSecurityRole] = useState<SecurityRole>('user');
  const [canAccessSmartWallet, setCanAccessSmartWallet] = useState(false);
  const [financeMenuOpen, setFinanceMenuOpen] = useState(true);
  const [permissions, setPermissions] = useState<ModeratorPermissions>({
    canViewReports: false,
    canWarnUsers: false,
    canHideContent: false,
    canEscalate: false,
  });
  const [passcodeState, setPasscodeState] = useState<PasscodeState | null>(null);

  // CRITICAL SECURITY: Super Admin elevation token is strictly held in React memory state only (never localStorage/sessionStorage)
  const [superAdminToken, setSuperAdminToken] = useState<string>('');
  const [superAdminVerified, setSuperAdminVerified] = useState(false);

  // Login & 2FA forms
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeConfirm, setPasscodeConfirm] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  // Navigation & Filters
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [superSubTab, setSuperSubTab] = useState<SuperSubTab>('escalations');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [auditLayerFilter, setAuditLayerFilter] = useState<string>('all');

  // Data state
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [flags, setFlags] = useState<SecurityFlagItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [escalations, setEscalations] = useState<SecurityFlagItem[]>([]);
  const [hiddenItems, setHiddenItems] = useState<HiddenContentItem[]>([]);
  const [recoverableUsers, setRecoverableUsers] = useState<SecurityUserSummary[]>([]);
  const [moderators, setModerators] = useState<SecurityUserSummary[]>([]);
  const [allUsers, setAllUsers] = useState<SecurityUserSummary[]>([]);
  const [policyDraft, setPolicyDraft] = useState<SecurityPolicy | null>(null);
  const [keywordInput, setKeywordInput] = useState('');

  // Action feedback & modal states
  const [loadingData, setLoadingData] = useState(false);
  const [walletRefreshTick, setWalletRefreshTick] = useState(0);
  const [sweepBusy, setSweepBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [modModal, setModModal] = useState<{
    flag: SecurityFlagItem;
    action: 'warn_user' | 'hide_content' | 'unhide_content' | 'dismiss_flag' | 'escalate_to_super_admin';
    note: string;
  } | null>(null);

  const [superDecisionModal, setSuperDecisionModal] = useState<{
    decision:
      | 'permanent_ban'
      | 'permanent_delete_content'
      | 'recover_user'
      | 'restore_content'
      | 'clear_warnings'
      | 'dismiss_escalation';
    flag?: SecurityFlagItem;
    targetType?: 'post' | 'comment' | 'market_listing' | 'user';
    targetId?: string;
    label: string;
    note: string;
  } | null>(null);

  const [assignUserId, setAssignUserId] = useState('');
  const [assignPerms, setAssignPerms] = useState<ModeratorPermissions>({
    canViewReports: true,
    canWarnUsers: true,
    canHideContent: true,
    canEscalate: true,
  });

  const adminFetch = useCallback(
    async <T,>(url: string, init: RequestInit = {}, overrideSuperToken?: string): Promise<T> => {
      const token = getAuthToken();
      const headers = new Headers(init.headers || {});
      if (token) headers.set('Authorization', `Bearer ${token}`);
      const effSuperToken = overrideSuperToken !== undefined ? overrideSuperToken : superAdminToken;
      if (effSuperToken) headers.set('X-Super-Admin-Token', effSuperToken);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      const res = await fetch(url, { ...init, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data?.error || `HTTP ${res.status}`) as Error & {
          status?: number;
          code?: string;
        };
        err.status = res.status;
        err.code = data?.code;
        throw err;
      }
      return data as T;
    },
    [superAdminToken]
  );

  const loadSession = useCallback(async (overrideSuperToken?: string) => {
    const token = getAuthToken();
    if (!token) {
      setSessionState('unauthenticated');
      setAuthChecking(false);
      return;
    }
    try {
      const res = await adminFetch<{
        ok: boolean;
        authorized: boolean;
        securityRole: SecurityRole;
        canAccessSmartWallet?: boolean;
        permissions: ModeratorPermissions;
        superAdminVerified: boolean;
        passcodeState: PasscodeState | null;
        user: SecurityUserSummary;
      }>('/api/security-admin/session', {}, overrideSuperToken);

      const walletAllowed = Boolean(res.canAccessSmartWallet || res.securityRole === 'super_admin');
      setAuthUser(res.user);
      setSecurityRole(res.securityRole);
      setCanAccessSmartWallet(walletAllowed);
      setPermissions(res.permissions);
      setSuperAdminVerified(res.superAdminVerified);
      setPasscodeState(res.passcodeState);
      if (res.securityRole === 'user' && walletAllowed) {
        setActiveTab('wallet_overview');
      }
      setSessionState('authorized');
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 403) {
        setSessionState('forbidden');
      } else {
        setSessionState('unauthenticated');
      }
    } finally {
      setAuthChecking(false);
    }
  }, [adminFetch]);

  const loadDashboardData = useCallback(async (overrideSuperToken?: string) => {
    if (sessionState !== 'authorized' || securityRole === 'user') return;
    setLoadingData(true);
    try {
      const [ov, fl, aud] = await Promise.all([
        adminFetch<OverviewResponse>('/api/security-admin/overview', {}, overrideSuperToken),
        adminFetch<{ ok: boolean; flags: SecurityFlagItem[] }>(
          '/api/security-admin/ai-flags?limit=150',
          {},
          overrideSuperToken
        ),
        adminFetch<{ ok: boolean; logs: AuditLogItem[] }>(
          '/api/security-admin/audit-logs?limit=160',
          {},
          overrideSuperToken
        ),
      ]);
      setOverview(ov);
      setFlags(fl.flags || []);
      setAuditLogs(aud.logs || []);
      setSuperAdminVerified(ov.superAdminVerified);
      if (ov.passcodeState) setPasscodeState(ov.passcodeState);

      if (ov.securityRole === 'super_admin' && ov.superAdminVerified) {
        const [escRes, modRes, polRes] = await Promise.all([
          adminFetch<{
            ok: boolean;
            escalatedFlags: SecurityFlagItem[];
            hiddenItems: HiddenContentItem[];
            recoverableUsers: SecurityUserSummary[];
          }>('/api/security-admin/super/escalations', {}, overrideSuperToken),
          adminFetch<{
            ok: boolean;
            moderators: SecurityUserSummary[];
            users: SecurityUserSummary[];
          }>('/api/security-admin/super/moderators', {}, overrideSuperToken),
          adminFetch<{ ok: boolean; policy: SecurityPolicy }>(
            '/api/security-admin/super/policy',
            {},
            overrideSuperToken
          ),
        ]);
        setEscalations(escRes.escalatedFlags || []);
        setHiddenItems(escRes.hiddenItems || []);
        setRecoverableUsers(escRes.recoverableUsers || []);
        setModerators(modRes.moderators || []);
        setAllUsers(modRes.users || []);
        setPolicyDraft(polRes.policy);
      }
    } catch (err) {
      setBanner({ type: 'error', text: (err as Error).message });
    } finally {
      setLoadingData(false);
    }
  }, [adminFetch, sessionState, securityRole]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (sessionState === 'authorized') {
      void loadDashboardData();
    }
  }, [sessionState, loadDashboardData]);

  const handlePortalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginError(data?.error || 'Gagal masuk.');
        return;
      }
      setAuthToken(data.token);
      if (data.refreshToken) setRefreshToken(data.refreshToken);
      if (data.user) setCachedUser(data.user);
      setLoginPassword('');
      await loadSession();
    } catch {
      setLoginError('Koneksi ke server JivLaw gagal.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handlePortalLogout = async () => {
    try {
      if (superAdminToken) {
        await adminFetch('/api/security-admin/super/lock', { method: 'POST' });
      }
      await adminFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error
    }
    setSuperAdminToken('');
    setSuperAdminVerified(false);
    setAuthToken(null);
    setRefreshToken(null);
    setCachedUser(null);
    setAuthUser(null);
    setSessionState('unauthenticated');
  };

  const handleSetupOrVerifyPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError('');
    const needsClaim = Boolean(passcodeState?.needsPasscodeClaim);
    if (needsClaim && passcodeInput !== passcodeConfirm) {
      setVerifyError('Konfirmasi passcode tidak cocok.');
      return;
    }
    setVerifyBusy(true);
    try {
      const endpoint = needsClaim
        ? '/api/security-admin/super/setup-passcode'
        : '/api/security-admin/super/verify';
      const data = await adminFetch<{ ok: boolean; superAdminToken: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      setSuperAdminToken(data.superAdminToken);
      setSuperAdminVerified(true);
      setPasscodeInput('');
      setPasscodeConfirm('');
      setBanner({
        type: 'success',
        text: 'Verifikasi ganda Super Admin aktif. Kendali Master dibuka untuk sesi ini.',
      });
      await loadDashboardData(data.superAdminToken);
    } catch (err) {
      setVerifyError((err as Error).message || 'Verifikasi passcode gagal.');
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleLockSuperAdmin = async () => {
    try {
      await adminFetch('/api/security-admin/super/lock', { method: 'POST' });
    } catch {
      // ignore
    }
    setSuperAdminToken('');
    setSuperAdminVerified(false);
    setEscalations([]);
    setHiddenItems([]);
    setBanner({ type: 'success', text: 'Sesi kendali Super Admin telah dikunci kembali.' });
  };

  const handleRunAiSweep = async () => {
    setSweepBusy(true);
    setBanner(null);
    try {
      const res = await adminFetch<{
        scannedPosts: number;
        scannedComments: number;
        scannedUsers: number;
        scannedListings: number;
        newFlagsCount: number;
      }>('/api/security-admin/ai-sweep', { method: 'POST' });
      setBanner({
        type: 'success',
        text: `Pemindaian AI Admin selesai (${res.scannedPosts} video, ${res.scannedComments} komentar, ${res.scannedUsers} akun): ${res.newFlagsCount} temuan baru ditandai.`,
      });
      await loadDashboardData();
    } catch (err) {
      setBanner({ type: 'error', text: (err as Error).message });
    } finally {
      setSweepBusy(false);
    }
  };

  const submitModeratorAction = async () => {
    if (!modModal) return;
    try {
      await adminFetch('/api/security-admin/moderate', {
        method: 'POST',
        body: JSON.stringify({
          flagId: modModal.flag.id,
          action: modModal.action,
          note: modModal.note,
        }),
      });
      setModModal(null);
      setBanner({ type: 'success', text: 'Tindakan moderasi berhasil dieksekusi dan dicatat di Audit Log.' });
      await loadDashboardData();
    } catch (err) {
      setBanner({ type: 'error', text: (err as Error).message });
    }
  };

  const submitSuperDecision = async () => {
    if (!superDecisionModal) return;
    try {
      const res = await adminFetch<{ message: string }>('/api/security-admin/super/decide', {
        method: 'POST',
        body: JSON.stringify({
          decision: superDecisionModal.decision,
          flagId: superDecisionModal.flag?.id,
          targetType: superDecisionModal.targetType,
          targetId: superDecisionModal.targetId,
          note: superDecisionModal.note,
        }),
      });
      setSuperDecisionModal(null);
      setBanner({ type: 'success', text: res.message || 'Keputusan Super Admin berhasil diterapkan.' });
      await loadDashboardData();
    } catch (err) {
      setBanner({ type: 'error', text: (err as Error).message });
    }
  };

  const handleAssignModerator = async (
    targetUserId: string,
    nextRole: 'moderator' | 'user',
    customPerms?: ModeratorPermissions
  ) => {
    try {
      await adminFetch('/api/security-admin/super/moderators', {
        method: 'POST',
        body: JSON.stringify({
          targetUserId,
          nextRole,
          isActive: nextRole === 'moderator',
          permissions: customPerms || assignPerms,
        }),
      });
      setAssignUserId('');
      setBanner({
        type: 'success',
        text:
          nextRole === 'moderator'
            ? 'Akun Moderator berhasil ditetapkan / diperbarui.'
            : 'Hak akses Moderator dicabut kembali.',
      });
      await loadDashboardData();
    } catch (err) {
      setBanner({ type: 'error', text: (err as Error).message });
    }
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyDraft) return;
    try {
      const res = await adminFetch<{ policy: SecurityPolicy }>('/api/security-admin/super/policy', {
        method: 'PATCH',
        body: JSON.stringify(policyDraft),
      });
      setPolicyDraft(res.policy);
      setBanner({ type: 'success', text: 'Kebijakan keamanan JivLaw berhasil disimpan.' });
      await loadDashboardData();
    } catch (err) {
      setBanner({ type: 'error', text: (err as Error).message });
    }
  };

  const filteredFlags = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return flags.filter((f) => {
      if (activeTab === 'ai_admin' && f.sourceLayer !== 'ai_admin') return false;
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
      if (q) {
        const hay = `${f.id} ${f.snippet} ${f.targetId} ${f.targetUser?.username || ''} ${f.reasons.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [flags, activeTab, statusFilter, categoryFilter, searchQuery]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (auditLayerFilter !== 'all' && l.layer !== auditLayerFilter) return false;
      if (q) {
        const hay = `${l.action} ${l.details} ${l.actorUsername || ''} ${l.targetId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [auditLogs, auditLayerFilter, searchQuery]);

  const candidateRegularUsers = useMemo(
    () => allUsers.filter((u) => u.securityRole === 'user'),
    [allUsers]
  );

  // Loading Screen
  if (authChecking) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0B1120] text-slate-200">
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#111827] px-6 py-4 text-sm">
          <RefreshCw className="h-4 w-4 animate-spin text-sky-400" />
          <span>Memverifikasi otorisasi Pusat Keamanan JivLaw...</span>
        </div>
      </div>
    );
  }

  // Gate 1: Unauthenticated Staff Login Screen (Desktop/Laptop Browser)
  if (sessionState === 'unauthenticated') {
    return (
      <div className="fixed inset-0 overflow-y-auto bg-[#0B1120] text-slate-100">
        <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-6 py-12">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-8 shadow-2xl">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white">
                  JivLaw Security Console
                </h1>
                <p className="text-xs text-slate-400">
                  Portal Administrasi 3 Lapis (Terpisah dari Aplikasi Pengguna)
                </p>
              </div>
            </div>

            {loginError && (
              <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                {loginError}
              </div>
            )}

            <form onSubmit={handlePortalLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Email atau Username Admin / Moderator
                </label>
                <input
                  type="text"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@jivlaw.app"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-sky-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan kata sandi akun staff"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-sky-500"
                />
              </div>

              <button
                type="submit"
                disabled={loginBusy}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
              >
                {loginBusy ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                <span>Masuk ke Security Console</span>
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
              <span>Login via Google/Supabase? Masuk di aplikasi utama lalu buka /admin.</span>
              <a href="/" className="font-medium text-sky-400 hover:text-sky-300">
                Ke JivLaw
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Gate 2: Authenticated Normal User Blocked (RBAC Isolation)
  if (sessionState === 'forbidden') {
    return (
      <div className="fixed inset-0 overflow-y-auto bg-[#0B1120] text-slate-100">
        <div className="mx-auto flex min-h-full max-w-lg flex-col justify-center px-6 py-12">
          <div className="rounded-2xl border border-rose-500/30 bg-[#111827] p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-white">Akses Portal Keamanan Ditolak</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Akun yang sedang aktif terdaftar sebagai pengguna biasa. Panel Moderator dan Super Admin
              terisolasi secara RBAC dan setiap percobaan akses tidak sah dicatat dalam audit keamanan.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700"
              >
                Kembali ke Aplikasi JivLaw
              </a>
              <button
                type="button"
                onClick={handlePortalLogout}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4" />
                Ganti Akun Staff
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: TabId; label: string; sub: string; icon: React.ReactNode; visible: boolean }[] = [
    {
      id: 'overview',
      label: 'Ringkasan Keamanan',
      sub: 'Status 3 Lapis',
      icon: <Activity className="h-4 w-4" />,
      visible: true,
    },
    {
      id: 'ai_admin',
      label: 'Layer 1 · AI Admin',
      sub: 'Deteksi Otomatis',
      icon: <Bot className="h-4 w-4" />,
      visible: true,
    },
    {
      id: 'moderator',
      label: 'Layer 2 · Moderator',
      sub: 'Antrean Tinjauan',
      icon: <UserCheck className="h-4 w-4" />,
      visible: true,
    },
    {
      id: 'audit',
      label: 'Audit Log',
      sub: 'Riwayat Tercatat',
      icon: <FileWarning className="h-4 w-4" />,
      visible: true,
    },
    {
      id: 'super_admin',
      label: 'Layer 3 · Super Admin',
      sub: 'Master Control',
      icon: <ShieldCheck className="h-4 w-4" />,
      visible: securityRole === 'super_admin',
    },
  ];

  const walletNavItems: {
    id: AdminSmartWalletSection;
    label: string;
    sub: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'wallet_overview',
      label: 'Smart Wallet Utama',
      sub: 'Saldo, Pengeluaran & Grafik',
      icon: <Wallet className="h-4 w-4" />,
    },
    {
      id: 'wallet_revenue',
      label: 'Pendapatan Platform',
      sub: 'LIVE 70/30, Komisi & Iklan',
      icon: <TrendingUp className="h-4 w-4" />,
    },
    {
      id: 'wallet_reports',
      label: 'Laporan & Rekap Periode',
      sub: 'Keuangan Harian–Tahunan',
      icon: <FileBarChart2 className="h-4 w-4" />,
    },
    {
      id: 'wallet_payouts',
      label: 'Penarikan & Pencairan',
      sub: 'Rekening Bank & Payout',
      icon: <Landmark className="h-4 w-4" />,
    },
    {
      id: 'wallet_transactions',
      label: 'Riwayat Transaksi',
      sub: 'Buku Besar & Filter',
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: 'wallet_security',
      label: 'Audit, Pengaturan & Tabel',
      sub: '14 Tabel Supabase & Log',
      icon: <ShieldCheck className="h-4 w-4" />,
    },
  ];

  const isSmartWalletTab = activeTab.startsWith('wallet_');
  const showFinanceMenu = securityRole === 'super_admin' || canAccessSmartWallet;

  return (
    <div className="fixed inset-0 flex bg-[#0B1120] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed 256px Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-[#0F172A] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">JivLaw Security</div>
              <div className="text-[11px] text-slate-400">3-Layer Command</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {securityRole !== 'user' && (
            <>
              <div className="px-2.5 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Arsitektur Keamanan
              </div>
              {navItems
                .filter((n) => n.visible)
                .map((item) => {
                  const active = activeTab === item.id;
                  const isSuper = item.id === 'super_admin';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                        active
                          ? isSuper
                            ? 'border border-violet-500/40 bg-violet-500/10 text-white'
                            : 'border border-sky-500/30 bg-sky-500/10 text-white'
                          : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
                      }`}
                    >
                      <span className={active ? (isSuper ? 'text-violet-400' : 'text-sky-400') : 'text-slate-400'}>
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold">{item.label}</div>
                        <div className="truncate text-[11px] text-slate-400">{item.sub}</div>
                      </div>
                      {item.id === 'super_admin' && (overview?.stats.escalatedCount || 0) > 0 && (
                        <span className="font-mono text-xs font-bold tabular-nums text-violet-300">
                          {overview?.stats.escalatedCount}
                        </span>
                      )}
                    </button>
                  );
                })}
            </>
          )}

          {showFinanceMenu && (
            <div className={securityRole !== 'user' ? 'mt-4 border-t border-slate-800/80 pt-3' : 'pt-1'}>
              <button
                type="button"
                onClick={() => {
                  setFinanceMenuOpen((prev) => !prev);
                  if (!isSmartWalletTab) {
                    setActiveTab('wallet_overview');
                    setSidebarOpen(false);
                  }
                }}
                aria-expanded={financeMenuOpen}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition ${
                  isSmartWalletTab
                    ? 'border border-cyan-400/50 bg-gradient-to-r from-cyan-500/20 via-violet-500/15 to-transparent text-white shadow-sm'
                    : 'border border-cyan-500/25 bg-cyan-500/5 text-cyan-200 hover:bg-cyan-500/10'
                }`}
              >
                <Wallet className="h-4 w-4 shrink-0 text-cyan-300" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-bold uppercase tracking-wider">
                    FINANCE / SMART WALLET
                  </div>
                  <div className="truncate text-[10px] text-cyan-300/80">
                    14 Tabel Keuangan Supabase
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-cyan-300 transition-transform ${
                    financeMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {financeMenuOpen && (
                <div className="mt-1.5 space-y-1 pl-2">
                  {walletNavItems.map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                          active
                            ? 'border border-cyan-400/40 bg-gradient-to-r from-cyan-500/15 via-violet-500/10 to-transparent text-white'
                            : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
                        }`}
                      >
                        <span className={active ? 'text-cyan-300' : 'text-slate-400'}>
                          {item.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold">{item.label}</div>
                          <div className="truncate text-[10px] text-slate-400">{item.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Active Staff Footer */}
        <div className="border-t border-slate-800 p-3">
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {authUser?.displayName || authUser?.username}
                </div>
                <div className="truncate text-[11px] text-slate-400">@{authUser?.username}</div>
              </div>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  securityRole === 'super_admin'
                    ? 'bg-violet-500/15 text-violet-300'
                    : canAccessSmartWallet
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'bg-sky-500/15 text-sky-300'
                }`}
              >
                {securityRole === 'super_admin' ? 'SUPER' : securityRole === 'user' ? 'FIN' : 'MOD'}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800 pt-2.5 text-xs">
              <a href="/" className="text-slate-400 hover:text-slate-200">
                Aplikasi Utama
              </a>
              <button
                type="button"
                onClick={handlePortalLogout}
                className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* 3-Zone Top Utility Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-transparent jivlaw-transparent-bar px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-sm font-semibold text-white">
                {navItems.find((n) => n.id === activeTab)?.label ||
                  walletNavItems.find((w) => w.id === activeTab)?.label}
              </h2>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                Supabase Sync: {overview?.supabaseConnected ? 'Terhubung' : 'Mode Lokal'} · RBAC Aktif
              </p>
            </div>
          </div>

          <div className="hidden max-w-md flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari @username, ID laporan, atau kata kunci konten..."
                className="w-full rounded-lg border border-slate-700 bg-[#0B1120] py-1.5 pl-9 pr-3 text-xs text-slate-100 outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {securityRole === 'super_admin' && superAdminVerified && (
              <button
                type="button"
                onClick={handleLockSuperAdmin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 px-2.5 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/20"
              >
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Kunci Super Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                void loadDashboardData();
                if (isSmartWalletTab) setWalletRefreshTick((v) => v + 1);
              }}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {banner && (
            <div
              className={`mb-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs ${
                banner.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
              }`}
            >
              <span>{banner.text}</span>
              <button type="button" onClick={() => setBanner(null)} className="text-current opacity-70 hover:opacity-100">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* SMART WALLET / E-WALLET ADMIN WORKSPACE */}
          {isSmartWalletTab && showFinanceMenu && (
            <AdminSmartWallet
              activeSection={activeTab as AdminSmartWalletSection}
              onSectionChange={(sec) => setActiveTab(sec)}
              adminFetch={adminFetch}
              superAdminVerified={superAdminVerified}
              onOpenSuperAdminVerify={() => setActiveTab('super_admin')}
              refreshTick={walletRefreshTick}
            />
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Deteksi AI Terbuka</span>
                    <Bot className="h-4 w-4 text-sky-400" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                    {overview?.stats.aiFlagsOpen ?? 0}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Total {overview?.stats.totalFlags ?? 0} tanda keamanan tercatat
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Konten Disembunyikan</span>
                    <EyeOff className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                    {overview?.stats.hiddenContentCount ?? 0}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Laporan pengguna aktif: {overview?.stats.userReportsOpen ?? 0}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Eskalasi Super Admin</span>
                    <ArrowUpRight className="h-4 w-4 text-violet-400" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                    {overview?.stats.escalatedCount ?? 0}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Akun diblokir permanen: {overview?.stats.bannedUsersCount ?? 0}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Audit & Blokir Akses</span>
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                    {overview?.stats.auditLogsCount ?? 0}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Percobaan akses ditolak: {overview?.stats.blockedAttemptsCount ?? 0}
                  </p>
                </div>
              </div>

              {/* Three-Layer Architecture Authority Matrix */}
              <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Batas Kewenangan Tiga Lapisan Keamanan JivLaw
                    </h3>
                    <p className="text-xs text-slate-400">
                      Pemisahan tugas ketat untuk mencegah salah blokir otomatis maupun penyalahgunaan hak akses.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunAiSweep}
                    disabled={sweepBusy}
                    className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
                  >
                    <Bot className={`h-3.5 w-3.5 ${sweepBusy ? 'animate-spin' : ''}`} />
                    <span>{sweepBusy ? 'Memindai...' : 'Jalankan Pemindaian AI Admin'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                    <div className="text-xs font-semibold text-sky-400">LAYER 1 · AI ADMIN</div>
                    <div className="mt-1 text-sm font-semibold text-white">Keamanan Otomatis</div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                      <li>• Deteksi spam, phishing/scam, konten berbahaya, akun palsu.</li>
                      <li>• Memberi peringatan otomatis non-destruktif & menandai kasus.</li>
                      <li className="text-rose-300">• Dilarang menghapus permanen atau memblokir permanen.</li>
                    </ul>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                    <div className="text-xs font-semibold text-amber-400">LAYER 2 · MODERATOR</div>
                    <div className="mt-1 text-sm font-semibold text-white">Moderasi Manusia</div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                      <li>• Memeriksa laporan pengguna & temuan AI Admin.</li>
                      <li>• Mengirim peringatan, menyembunyikan sementara, & eskalasi kasus.</li>
                      <li className="text-slate-400">• Setiap aksi Moderator tercatat otomatis di Audit Log.</li>
                    </ul>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                    <div className="text-xs font-semibold text-violet-400">LAYER 3 · SUPER ADMIN</div>
                    <div className="mt-1 text-sm font-semibold text-white">Kendali Master</div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                      <li>• Dilindungi verifikasi keamanan ganda (2FA Passcode).</li>
                      <li>• Kelola Moderator, kebijakan AI, keputusan akhir & pemulihan akun.</li>
                      <li className="text-slate-400">• Terisolasi penuh dari akun pengguna biasa & Moderator.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Recent Security Activity Table */}
              <div className="rounded-xl border border-slate-800 bg-[#111827]">
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                  <h3 className="text-sm font-semibold text-white">Temuan Keamanan Terbaru</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('moderator')}
                    className="text-xs font-medium text-sky-400 hover:text-sky-300"
                  >
                    Buka Antrean Moderator →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="px-5 py-3 font-medium">Sumber</th>
                        <th className="px-5 py-3 font-medium">Target / Ringkasan</th>
                        <th className="px-5 py-3 font-medium">Kategori</th>
                        <th className="px-5 py-3 font-medium">Risiko</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {(overview?.recentFlags || []).length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                            Belum ada temuan keamanan aktif. Semua konten dan akun terpantau aman.
                          </td>
                        </tr>
                      ) : (
                        (overview?.recentFlags || []).map((f) => (
                          <tr key={f.id} className="hover:bg-slate-800/40">
                            <td className="px-5 py-3 font-mono text-[11px] uppercase text-slate-300">
                              {f.sourceLayer}
                            </td>
                            <td className="max-w-xs px-5 py-3">
                              <div className="truncate font-medium text-slate-100">{f.snippet}</div>
                              <div className="truncate text-[11px] text-slate-400">
                                {f.targetType} · @{f.targetUser?.username || f.targetId}
                              </div>
                            </td>
                            <td className="px-5 py-3 text-slate-300">{CATEGORY_LABELS[f.category]}</td>
                            <td className="px-5 py-3">
                              <SeverityText severity={f.severity} score={f.riskScore} />
                            </td>
                            <td className="px-5 py-3 text-slate-300">{STATUS_LABELS[f.status]}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2 & 3: AI ADMIN MONITOR & MODERATOR WORKSPACE */}
          {(activeTab === 'ai_admin' || activeTab === 'moderator') && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-sky-500"
                  >
                    <option value="all">Semua Status</option>
                    <option value="open">Menunggu Tinjauan</option>
                    <option value="warned">Diberi Peringatan</option>
                    <option value="hidden_temp">Disembunyikan Sementara</option>
                    <option value="escalated">Dieskalasi</option>
                    <option value="resolved">Diselesaikan</option>
                    <option value="dismissed">Dinyatakan Aman</option>
                  </select>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-sky-500"
                  >
                    <option value="all">Semua Kategori</option>
                    {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunAiSweep}
                    disabled={sweepBusy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
                  >
                    <Bot className={`h-3.5 w-3.5 ${sweepBusy ? 'animate-spin' : ''}`} />
                    <span>Pindai Otomatis Sekarang</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#111827]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="px-4 py-3 font-medium">Waktu & Sumber</th>
                        <th className="px-4 py-3 font-medium">Konten / Akun Terkait</th>
                        <th className="px-4 py-3 font-medium">Alasan Deteksi</th>
                        <th className="px-4 py-3 font-medium">Skor & Status</th>
                        <th className="px-4 py-3 text-right font-medium">Aksi Moderator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredFlags.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                            Tidak ada tanda keamanan yang cocok dengan filter saat ini.
                          </td>
                        </tr>
                      ) : (
                        filteredFlags.map((flag) => (
                          <tr key={flag.id} className="align-top hover:bg-slate-800/35">
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <div className="font-mono text-[11px] uppercase text-sky-400">
                                {flag.sourceLayer === 'ai_admin' ? 'AI ADMIN' : 'LAPORAN USER'}
                              </div>
                              <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                                {formatDateTime(flag.createdAt)}
                              </div>
                            </td>

                            <td className="max-w-xs px-4 py-3.5">
                              <div className="font-medium text-slate-100">{flag.snippet}</div>
                              <div className="mt-1 text-[11px] text-slate-400">
                                Tipe: <span className="text-slate-300">{flag.targetType}</span>
                                {flag.targetUser && (
                                  <>
                                    {' · '}Akun:{' '}
                                    <span className="text-slate-200">@{flag.targetUser.username}</span>{' '}
                                    (Peringatan: {flag.targetUser.warningsCount})
                                  </>
                                )}
                              </div>
                            </td>

                            <td className="max-w-xs px-4 py-3.5 text-slate-300">
                              <div className="font-medium text-slate-200">
                                {CATEGORY_LABELS[flag.category]}
                              </div>
                              <ul className="mt-1 space-y-0.5 text-[11px] text-slate-400">
                                {flag.reasons.slice(0, 3).map((r, i) => (
                                  <li key={i}>• {r}</li>
                                ))}
                              </ul>
                              {flag.aiVerdict && (
                                <div className="mt-1 text-[11px] text-sky-300/90">{flag.aiVerdict}</div>
                              )}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5">
                              <div>
                                <SeverityText severity={flag.severity} score={flag.riskScore} />
                              </div>
                              <div className="mt-1 text-[11px] text-slate-300">
                                {STATUS_LABELS[flag.status]}
                              </div>
                              {flag.resolutionNote && (
                                <div className="mt-0.5 max-w-[180px] truncate text-[11px] text-slate-400">
                                  {flag.resolutionNote}
                                </div>
                              )}
                            </td>

                            <td className="px-4 py-3.5 text-right">
                              <div className="flex flex-wrap justify-end gap-1.5">
                                {permissions.canWarnUsers && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setModModal({ flag, action: 'warn_user', note: '' })
                                    }
                                    className="rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20"
                                  >
                                    Peringatkan
                                  </button>
                                )}
                                {permissions.canHideContent &&
                                  flag.targetType !== 'user' &&
                                  flag.targetPreviewStatus !== 'hidden_temp' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setModModal({ flag, action: 'hide_content', note: '' })
                                      }
                                      className="rounded border border-slate-600 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
                                    >
                                      Sembunyikan
                                    </button>
                                  )}
                                {permissions.canHideContent &&
                                  flag.targetPreviewStatus === 'hidden_temp' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setModModal({ flag, action: 'unhide_content', note: '' })
                                      }
                                      className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20"
                                    >
                                      Tampilkan Lagi
                                    </button>
                                  )}
                                {permissions.canEscalate && flag.status !== 'escalated' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setModModal({
                                        flag,
                                        action: 'escalate_to_super_admin',
                                        note: '',
                                      })
                                    }
                                    className="rounded border border-violet-500/40 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-200 hover:bg-violet-500/20"
                                  >
                                    Eskalasi
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setModModal({ flag, action: 'dismiss_flag', note: '' })
                                  }
                                  className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                                >
                                  Aman
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4">
                <div className="flex items-center gap-2.5">
                  <select
                    value={auditLayerFilter}
                    onChange={(e) => setAuditLayerFilter(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-sky-500"
                  >
                    <option value="all">Semua Lapisan</option>
                    <option value="ai_admin">AI Admin</option>
                    <option value="moderator">Moderator</option>
                    {securityRole === 'super_admin' && superAdminVerified && (
                      <>
                        <option value="super_admin">Super Admin</option>
                        <option value="system">System & Access</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="text-xs text-slate-400">
                  Menampilkan {filteredLogs.length} catatan audit
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#111827]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="px-4 py-3 font-medium">Waktu</th>
                        <th className="px-4 py-3 font-medium">Lapisan & Aktor</th>
                        <th className="px-4 py-3 font-medium">Aksi</th>
                        <th className="px-4 py-3 font-medium">Detail</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredLogs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                            Belum ada log aktivitas yang tercatat.
                          </td>
                        </tr>
                      ) : (
                        filteredLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-800/35">
                            <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] tabular-nums text-slate-400">
                              {formatDateTime(log.createdAt)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <div className="font-mono text-[11px] uppercase text-sky-400">
                                {log.layer}
                              </div>
                              <div className="text-slate-200">
                                @{log.actorUsername || log.actorId}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-200">
                              {log.action}
                            </td>
                            <td className="max-w-md px-4 py-3 text-slate-300">{log.details}</td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span
                                className={`font-mono text-[11px] font-semibold uppercase ${
                                  log.status === 'denied' ? 'text-rose-400' : 'text-emerald-400'
                                }`}
                              >
                                {log.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SUPER ADMIN MASTER CONTROL (STRICTLY VISIBLE TO SUPER ADMIN ONLY) */}
          {activeTab === 'super_admin' && securityRole === 'super_admin' && (
            <div className="space-y-6">
              {!superAdminVerified ? (
                <div className="mx-auto max-w-md rounded-xl border border-violet-500/30 bg-[#111827] p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-300">
                      <KeyRound className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {passcodeState?.needsPasscodeClaim
                          ? 'Tetapkan Passcode Super Admin Pertama'
                          : 'Verifikasi Keamanan Ganda Super Admin'}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {passcodeState?.needsPasscodeClaim
                          ? 'Belum ada passcode aktif. Buat passcode keamanan master untuk melindungi Layer 3.'
                          : 'Masukkan passcode verifikasi Super Admin untuk membuka kendali penuh.'}
                      </p>
                    </div>
                  </div>

                  {verifyError && (
                    <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
                      {verifyError}
                    </div>
                  )}

                  <form onSubmit={handleSetupOrVerifyPasscode} className="space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Passcode Keamanan Master
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={passcodeInput}
                        onChange={(e) => setPasscodeInput(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-sm text-white outline-none focus:border-violet-500"
                      />
                    </div>

                    {passcodeState?.needsPasscodeClaim && (
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-300">
                          Ulangi Passcode Keamanan
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={passcodeConfirm}
                          onChange={(e) => setPasscodeConfirm(e.target.value)}
                          placeholder="Ketik ulang passcode"
                          className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-sm text-white outline-none focus:border-violet-500"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={verifyBusy}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-400 disabled:opacity-60"
                    >
                      <Unlock className="h-4 w-4" />
                      <span>
                        {passcodeState?.needsPasscodeClaim
                          ? 'Aktifkan Passcode & Buka Layer 3'
                          : 'Verifikasi & Buka Kendali Master'}
                      </span>
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  {/* Layer 3 Sub-navigation */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
                    {(
                      [
                        { id: 'escalations', label: `Eskalasi Kasus (${escalations.length})`, icon: <AlertTriangle className="h-3.5 w-3.5" /> },
                        { id: 'recovery', label: `Pemulihan Akun & Konten (${hiddenItems.length + recoverableUsers.length})`, icon: <RotateCcw className="h-3.5 w-3.5" /> },
                        { id: 'moderators', label: `Kelola Moderator (${moderators.length})`, icon: <Users className="h-3.5 w-3.5" /> },
                        { id: 'policy', label: 'Kebijakan & Keamanan', icon: <SlidersHorizontal className="h-3.5 w-3.5" /> },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSuperSubTab(st.id)}
                        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                          superSubTab === st.id
                            ? 'border border-violet-500/40 bg-violet-500/15 text-violet-200'
                            : 'border border-slate-800 bg-[#111827] text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {st.icon}
                        <span>{st.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* SUBTAB A: ESCALATIONS */}
                  {superSubTab === 'escalations' && (
                    <div className="rounded-xl border border-slate-800 bg-[#111827]">
                      <div className="border-b border-slate-800 px-5 py-3.5">
                        <h3 className="text-sm font-semibold text-white">
                          Kasus Eskalasi dari Moderator
                        </h3>
                        <p className="text-xs text-slate-400">
                          Hanya Super Admin yang berwenang memblokir akun permanen atau menghapus konten permanen.
                        </p>
                      </div>
                      <div className="divide-y divide-slate-800">
                        {escalations.length === 0 ? (
                          <div className="px-5 py-10 text-center text-xs text-slate-400">
                            Tidak ada kasus eskalasi yang menunggu keputusan akhir.
                          </div>
                        ) : (
                          escalations.map((flag) => (
                            <div
                              key={flag.id}
                              className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                  <SeverityText severity={flag.severity} score={flag.riskScore} />
                                  <span className="text-slate-400">·</span>
                                  <span className="font-medium text-violet-300">
                                    Dieskalasi oleh @{flag.escalatedByUsername || 'moderator'}
                                  </span>
                                </div>
                                <div className="text-sm font-medium text-white">{flag.snippet}</div>
                                <div className="text-xs text-slate-400">
                                  Alasan eskalasi: {flag.escalatedReason || 'Perlu keputusan Super Admin'}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {flag.targetType !== 'user' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSuperDecisionModal({
                                        decision: 'permanent_delete_content',
                                        flag,
                                        targetType: flag.targetType as 'post' | 'comment' | 'market_listing',
                                        targetId: flag.targetId,
                                        label: `Hapus Permanen ${flag.targetType}`,
                                        note: '',
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Hapus Permanen Konten
                                  </button>
                                )}

                                {flag.targetUser && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSuperDecisionModal({
                                        decision: 'permanent_ban',
                                        flag,
                                        targetType: 'user',
                                        targetId: flag.targetUser!.id,
                                        label: `Blokir Permanen @${flag.targetUser!.username}`,
                                        note: '',
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25"
                                  >
                                    <UserX className="h-3.5 w-3.5" />
                                    Blokir Permanen Akun
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    setSuperDecisionModal({
                                      decision: 'restore_content',
                                      flag,
                                      targetType: flag.targetType as 'post' | 'comment' | 'market_listing' | 'user',
                                      targetId: flag.targetId,
                                      label: 'Pulihkan Konten & Tutup Kasus',
                                      note: '',
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Pulihkan
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setSuperDecisionModal({
                                      decision: 'dismiss_escalation',
                                      flag,
                                      label: 'Tutup Eskalasi',
                                      note: '',
                                    })
                                  }
                                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                                >
                                  Tutup Kasus
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* SUBTAB B: ACCOUNT & CONTENT RECOVERY CENTER */}
                  {superSubTab === 'recovery' && (
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                      <div className="rounded-xl border border-slate-800 bg-[#111827]">
                        <div className="border-b border-slate-800 px-5 py-3.5">
                          <h3 className="text-sm font-semibold text-white">
                            Konten Disembunyikan Sementara ({hiddenItems.length})
                          </h3>
                          <p className="text-xs text-slate-400">
                            Pulihkan konten jika terjadi kesalahan moderasi atau hapus permanen jika terbukti melanggar.
                          </p>
                        </div>
                        <div className="divide-y divide-slate-800">
                          {hiddenItems.length === 0 ? (
                            <div className="px-5 py-8 text-center text-xs text-slate-400">
                              Tidak ada konten yang sedang disembunyikan.
                            </div>
                          ) : (
                            hiddenItems.map((item) => (
                              <div key={`${item.targetType}:${item.targetId}`} className="flex items-center justify-between gap-3 p-4">
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-semibold text-white">{item.snippet}</div>
                                  <div className="text-[11px] text-slate-400">
                                    {item.targetType} · @{item.authorUsername} · {item.note}
                                  </div>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSuperDecisionModal({
                                        decision: 'restore_content',
                                        targetType: item.targetType,
                                        targetId: item.targetId,
                                        label: `Pulihkan ${item.targetType}`,
                                        note: '',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20"
                                  >
                                    <Eye className="h-3 w-3" />
                                    Pulihkan
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSuperDecisionModal({
                                        decision: 'permanent_delete_content',
                                        targetType: item.targetType,
                                        targetId: item.targetId,
                                        label: `Hapus Permanen ${item.targetType}`,
                                        note: '',
                                      })
                                    }
                                    className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-500/20"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#111827]">
                        <div className="border-b border-slate-800 px-5 py-3.5">
                          <h3 className="text-sm font-semibold text-white">
                            Pemulihan Akun & Reset Peringatan ({recoverableUsers.length})
                          </h3>
                          <p className="text-xs text-slate-400">
                            Cabut sanksi akun yang diblokir atau bersihkan catatan peringatan pengguna.
                          </p>
                        </div>
                        <div className="divide-y divide-slate-800">
                          {recoverableUsers.length === 0 ? (
                            <div className="px-5 py-8 text-center text-xs text-slate-400">
                              Tidak ada akun dalam status peringatan atau blokir.
                            </div>
                          ) : (
                            recoverableUsers.map((u) => (
                              <div key={u.id} className="flex items-center justify-between gap-3 p-4">
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-semibold text-white">
                                    @{u.username} · {u.displayName}
                                  </div>
                                  <div className="text-[11px] text-slate-400">
                                    Status: <span className="text-slate-200">{u.moderationStatus}</span> ·
                                    Peringatan: {u.warningsCount}
                                  </div>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSuperDecisionModal({
                                        decision: u.moderationStatus === 'banned' ? 'recover_user' : 'clear_warnings',
                                        targetType: 'user',
                                        targetId: u.id,
                                        label:
                                          u.moderationStatus === 'banned'
                                            ? `Pulihkan Akun @${u.username}`
                                            : `Bersihkan Peringatan @${u.username}`,
                                        note: '',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20"
                                  >
                                    <RotateCcw className="h-3 w-3" />
                                    {u.moderationStatus === 'banned' ? 'Pulihkan Akun' : 'Reset Peringatan'}
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB C: MODERATOR RBAC MANAGER */}
                  {superSubTab === 'moderators' && (
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
                        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                          <UserCog className="h-4 w-4 text-violet-400" />
                          <span>Angkat Moderator Baru</span>
                        </div>
                        <p className="mb-4 text-xs text-slate-400">
                          Tentukan akun dan hak akses granular Moderator (Lapisan 2). Moderator tidak pernah bisa mengakses kendali Super Admin.
                        </p>

                        <div className="space-y-3">
                          <div>
                            <label className="mb-1 block text-xs text-slate-300">Pilih Akun Pengguna</label>
                            <select
                              value={assignUserId}
                              onChange={(e) => setAssignUserId(e.target.value)}
                              className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-violet-500"
                            >
                              <option value="">-- Pilih pengguna --</option>
                              {candidateRegularUsers.map((u) => (
                                <option key={u.id} value={u.id}>
                                  @{u.username} ({u.email})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B1120] p-3 text-xs">
                            {(
                              [
                                ['canViewReports', 'Lihat laporan & tanda AI'],
                                ['canWarnUsers', 'Beri peringatan pengguna'],
                                ['canHideContent', 'Sembunyikan konten sementara'],
                                ['canEscalate', 'Eskalasi kasus ke Super Admin'],
                              ] as const
                            ).map(([permKey, permLabel]) => (
                              <label key={permKey} className="flex items-center justify-between gap-2 text-slate-200">
                                <span>{permLabel}</span>
                                <input
                                  type="checkbox"
                                  checked={assignPerms[permKey]}
                                  onChange={(e) =>
                                    setAssignPerms((prev) => ({ ...prev, [permKey]: e.target.checked }))
                                  }
                                  className="h-4 w-4 accent-violet-500"
                                />
                              </label>
                            ))}
                          </div>

                          <button
                            type="button"
                            disabled={!assignUserId}
                            onClick={() => handleAssignModerator(assignUserId, 'moderator')}
                            className="w-full rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-50"
                          >
                            Tetapkan Sebagai Moderator
                          </button>
                        </div>
                      </div>

                      <div className="xl:col-span-2 rounded-xl border border-slate-800 bg-[#111827]">
                        <div className="border-b border-slate-800 px-5 py-3.5">
                          <h3 className="text-sm font-semibold text-white">Daftar Staff Keamanan Aktif</h3>
                        </div>
                        <div className="divide-y divide-slate-800">
                          {moderators.map((m) => (
                            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-white">@{m.username}</span>
                                  <span className="font-mono text-[10px] uppercase text-violet-300">
                                    {m.securityRole}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400">{m.email}</div>
                              </div>

                              {m.securityRole === 'moderator' ? (
                                <button
                                  type="button"
                                  onClick={() => handleAssignModerator(m.id, 'user')}
                                  className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
                                >
                                  Cabut Hak Moderator
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">Super Admin Utama</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB D: SECURITY POLICY */}
                  {superSubTab === 'policy' && policyDraft && (
                    <form
                      onSubmit={handleSavePolicy}
                      className="rounded-xl border border-slate-800 bg-[#111827] p-6"
                    >
                      <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
                        <div className="flex items-center gap-2.5">
                          <Settings2 className="h-4 w-4 text-violet-400" />
                          <div>
                            <h3 className="text-sm font-semibold text-white">
                              Konfigurasi Kebijakan AI Admin & Keamanan
                            </h3>
                            <p className="text-xs text-slate-400">
                              Diperbarui terakhir oleh {policyDraft.updatedBy || 'system'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-400"
                        >
                          Simpan Kebijakan
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                        <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1120] p-4 text-xs">
                          <span className="font-medium text-slate-200">Aktifkan AI Admin Otomatis</span>
                          <input
                            type="checkbox"
                            checked={policyDraft.aiEnabled}
                            onChange={(e) =>
                              setPolicyDraft({ ...policyDraft, aiEnabled: e.target.checked })
                            }
                            className="h-4 w-4 accent-violet-500"
                          />
                        </label>

                        <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                          <label className="mb-1.5 block text-xs font-medium text-slate-300">
                            Sensitivitas Deteksi AI
                          </label>
                          <select
                            value={policyDraft.aiSensitivity}
                            onChange={(e) =>
                              setPolicyDraft({
                                ...policyDraft,
                                aiSensitivity: e.target.value as SecurityPolicy['aiSensitivity'],
                              })
                            }
                            className="w-full rounded border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs text-white"
                          >
                            <option value="low">Low (Minimal False-Positive)</option>
                            <option value="balanced">Balanced (Direkomendasikan)</option>
                            <option value="strict">Strict (Ketat)</option>
                          </select>
                        </div>

                        <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1120] p-4 text-xs">
                          <span className="font-medium text-slate-200">Wajibkan 2FA Super Admin</span>
                          <input
                            type="checkbox"
                            checked={policyDraft.requireSuperAdmin2fa}
                            onChange={(e) =>
                              setPolicyDraft({
                                ...policyDraft,
                                requireSuperAdmin2fa: e.target.checked,
                              })
                            }
                            className="h-4 w-4 accent-violet-500"
                          />
                        </label>

                        <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                          <label className="mb-1 block text-xs text-slate-300">
                            Ambang Skor Flag AI (10–90)
                          </label>
                          <input
                            type="number"
                            min={10}
                            max={90}
                            value={policyDraft.autoFlagThreshold}
                            onChange={(e) =>
                              setPolicyDraft({
                                ...policyDraft,
                                autoFlagThreshold: Number(e.target.value),
                              })
                            }
                            className="w-full rounded border border-slate-700 bg-[#111827] px-3 py-1.5 font-mono text-xs text-white"
                          />
                        </div>

                        <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                          <label className="mb-1 block text-xs text-slate-300">
                            Ambang Peringatan Otomatis (30–100)
                          </label>
                          <input
                            type="number"
                            min={30}
                            max={100}
                            value={policyDraft.autoWarnThreshold}
                            onChange={(e) =>
                              setPolicyDraft({
                                ...policyDraft,
                                autoWarnThreshold: Number(e.target.value),
                              })
                            }
                            className="w-full rounded border border-slate-700 bg-[#111827] px-3 py-1.5 font-mono text-xs text-white"
                          />
                        </div>

                        <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                          <label className="mb-1 block text-xs text-slate-300">
                            Batas Spam Aksi / {policyDraft.spamWindowSeconds} dtk
                          </label>
                          <input
                            type="number"
                            min={3}
                            max={50}
                            value={policyDraft.spamMaxActions}
                            onChange={(e) =>
                              setPolicyDraft({
                                ...policyDraft,
                                spamMaxActions: Number(e.target.value),
                              })
                            }
                            className="w-full rounded border border-slate-700 bg-[#111827] px-3 py-1.5 font-mono text-xs text-white"
                          />
                        </div>
                      </div>

                      {/* Blocked Keywords Editor */}
                      <div className="mt-5 rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                        <div className="mb-2 text-xs font-medium text-slate-200">
                          Daftar Kata Terlarang Kebijakan ({policyDraft.blockedKeywords.length})
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={keywordInput}
                            onChange={(e) => setKeywordInput(e.target.value)}
                            placeholder="Tambah kata kunci terlarang..."
                            className="flex-1 rounded border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs text-white outline-none focus:border-violet-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const kw = keywordInput.trim().toLowerCase();
                              if (!kw || policyDraft.blockedKeywords.includes(kw)) return;
                              setPolicyDraft({
                                ...policyDraft,
                                blockedKeywords: [...policyDraft.blockedKeywords, kw],
                              });
                              setKeywordInput('');
                            }}
                            className="rounded bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                          >
                            Tambah
                          </button>
                        </div>
                        {policyDraft.blockedKeywords.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {policyDraft.blockedKeywords.map((kw) => (
                              <span
                                key={kw}
                                className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-[#111827] px-2.5 py-1 text-xs text-slate-200"
                              >
                                <span>{kw}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPolicyDraft({
                                      ...policyDraft,
                                      blockedKeywords: policyDraft.blockedKeywords.filter((k) => k !== kw),
                                    })
                                  }
                                  className="text-slate-400 hover:text-rose-400"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* MODERATOR ACTION CONFIRMATION MODAL */}
      {modModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">Konfirmasi Tindakan Moderator</h3>
            <p className="mt-1 text-xs text-slate-400">
              Aksi: <span className="font-semibold text-sky-300">{modModal.action}</span> · Semua tindakan
              Moderator otomatis dicatat ke Audit Log.
            </p>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Catatan / Alasan Moderasi (opsional)
              </label>
              <textarea
                rows={3}
                value={modModal.note}
                onChange={(e) => setModModal({ ...modModal, note: e.target.value })}
                placeholder="Tuliskan alasan atau catatan peninjauan..."
                className="w-full rounded-lg border border-slate-700 bg-[#0B1120] p-3 text-xs text-white outline-none focus:border-sky-500"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModModal(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={submitModeratorAction}
                className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
              >
                Terapkan Tindakan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUPER ADMIN DECISION MODAL */}
      {superDecisionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-violet-500/40 bg-[#111827] p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">{superDecisionModal.label}</h3>
            <p className="mt-1 text-xs text-slate-400">
              {superDecisionModal.decision === 'permanent_ban' ||
              superDecisionModal.decision === 'permanent_delete_content'
                ? 'Perhatian: Keputusan Super Admin ini bersifat permanen dan tercatat di Audit Log.'
                : 'Keputusan pemulihan ini akan langsung mengembalikan status ke kondisi aman.'}
            </p>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Alasan Keputusan Master
              </label>
              <textarea
                rows={3}
                value={superDecisionModal.note}
                onChange={(e) =>
                  setSuperDecisionModal({ ...superDecisionModal, note: e.target.value })
                }
                placeholder="Dokumentasikan dasar keputusan Super Admin..."
                className="w-full rounded-lg border border-slate-700 bg-[#0B1120] p-3 text-xs text-white outline-none focus:border-violet-500"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSuperDecisionModal(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={submitSuperDecision}
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white ${
                  superDecisionModal.decision === 'permanent_ban' ||
                  superDecisionModal.decision === 'permanent_delete_content'
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-violet-500 hover:bg-violet-400'
                }`}
              >
                Konfirmasi Keputusan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

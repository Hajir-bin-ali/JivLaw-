import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Database,
  Download,
  Eye,
  FileBarChart2,
  Filter,
  Landmark,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';

export type AdminSmartWalletSection =
  | 'wallet_overview'
  | 'wallet_revenue'
  | 'wallet_reports'
  | 'wallet_payouts'
  | 'wallet_transactions'
  | 'wallet_security';

type TimeframeKey = 'daily' | 'weekly' | 'monthly' | 'yearly';
type RevenueServiceTab =
  | 'all'
  | 'live_gift'
  | 'marketplace'
  | 'mobility'
  | 'advertising'
  | 'platform_commission'
  | 'creator_wallets';

interface ChartBucketPoint {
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

interface TableHealthItem {
  table: string;
  exists: boolean;
  columns: string[];
  rowCount: number;
}

interface PlatformWalletRow {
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

interface SmartWalletConfig {
  liveHostSharePercent: number;
  livePlatformSharePercent: number;
  minPayoutAmount: number;
  autoSettlementEnabled: boolean;
  currency: string;
}

interface BankAccountRow {
  id: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
  is_verified: boolean;
  is_default: boolean;
  status: string;
  created_at: string;
}

interface PayoutRow {
  id: string;
  wallet_id: string;
  bank_account_id: string;
  amount: number;
  status: string;
  payment_reference: string | null;
  notes: string | null;
  requested_at: string;
  processed_at: string | null;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

interface UnifiedLedgerItem {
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
}

interface SmartWalletOverviewPayload {
  ok: boolean;
  checkedBy: string;
  wallet: PlatformWalletRow;
  settings: SmartWalletConfig;
  summary: {
    totalPlatformBalance: number;
    availableToWithdraw: number;
    reservedPayoutAmount: number;
    settledBalance: number;
    pendingSettlementBalance: number;
    totalRevenueAllTime: number;
    totalWithdrawn: number;
    totalGrossProcessed: number;
    totalProviderFees: number;
    totalHostShareOutflow?: number;
    totalOutflowPayouts?: number;
    totalExpenses?: number;
    totalInflowSettled?: number;
    netCashFlow?: number;
    operatingMarginPercent?: number;
    livePlatformRevenue: number;
    marketplaceRevenue: number;
    mobilityRevenue: number;
    advertisingRevenue: number;
    platformCommissionRevenue: number;
  };
  creatorWalletSummary: {
    walletsCount: number;
    totalBalance: number;
    totalEarning: number;
    totalWithdrawn: number;
    live70ShareTotal: number;
    transactionsCount: number;
  };
  userStarWalletSummary: {
    walletsCount: number;
    totalStars: number;
    totalBonusStars: number;
  };
  chartSeries: {
    daily: ChartBucketPoint[];
    weekly: ChartBucketPoint[];
    monthly: ChartBucketPoint[];
    yearly: ChartBucketPoint[];
  };
  tablesHealth: TableHealthItem[];
  relationIssuesCount: number;
  rpcs: {
    is_platform_admin: boolean;
    record_platform_revenue: boolean;
  };
  platformRevenues: Record<string, unknown>[];
  liveGiftRevenues: Record<string, unknown>[];
  marketplaceRevenues: Record<string, unknown>[];
  mobilityRevenues: Record<string, unknown>[];
  advertisingRevenues: Record<string, unknown>[];
  creatorWallets: Record<string, unknown>[];
  creatorWalletTransactions: Record<string, unknown>[];
  bankAccounts: BankAccountRow[];
  payouts: PayoutRow[];
  transactions: UnifiedLedgerItem[];
  adminUsers: Record<string, unknown>[];
  adminActivityLogs: Record<string, unknown>[];
  adminSettings: Record<string, unknown>[];
}

interface AdminSmartWalletProps {
  activeSection: AdminSmartWalletSection;
  onSectionChange: (section: AdminSmartWalletSection) => void;
  adminFetch: <T>(url: string, init?: RequestInit) => Promise<T>;
  superAdminVerified: boolean;
  onOpenSuperAdminVerify: () => void;
  refreshTick?: number;
}

function formatAmount(value: number | string | null | undefined, currency = 'IDR'): string {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return currency === 'IDR' ? 'Rp 0' : '0';
  const formatted = Math.round(num).toLocaleString('id-ID');
  return currency === 'IDR' ? `Rp ${formatted}` : `${formatted} ${currency}`;
}

function formatCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}Jt`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(0)}Rb`;
  return String(Math.round(value));
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return String(iso);
  return dt.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function StatusLabel({ status }: { status: string }) {
  const s = String(status || '').toLowerCase();
  if (s === 'success' || s === 'settled' || s === 'completed' || s === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span className="uppercase">{s === 'success' ? 'Berhasil' : s}</span>
      </span>
    );
  }
  if (s === 'pending' || s === 'processing' || s === 'settling') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-amber-300">
        <Clock className="h-3.5 w-3.5 shrink-0" />
        <span className="uppercase">{s === 'processing' ? 'Diproses' : 'Pending'}</span>
      </span>
    );
  }
  if (s === 'failed' || s === 'inactive' || s === 'denied') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-rose-400">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        <span className="uppercase">{s === 'failed' ? 'Gagal' : s}</span>
      </span>
    );
  }
  return <span className="font-mono text-xs uppercase text-slate-300">{status || '—'}</span>;
}

interface FinancialReportBucketRow {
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

interface FinancialReportPayload {
  ok: boolean;
  generatedAt: string;
  currency: string;
  period: TimeframeKey;
  dateStart: string | null;
  dateEnd: string | null;
  totals: {
    grossVolume: number;
    platformRevenue: number;
    pendingRevenue: number;
    livePlatformRevenue: number;
    marketplaceRevenue: number;
    mobilityRevenue: number;
    advertisingRevenue: number;
    platformCommissionRevenue: number;
    hostShare70: number;
    providerFees: number;
    payoutsConfirmed: number;
    payoutsPending: number;
    totalInflow: number;
    totalOutflow: number;
    totalExpenses: number;
    netCashFlow: number;
    transactionCount: number;
  };
  rows: FinancialReportBucketRow[];
}

interface TableInspectorPayload {
  ok: boolean;
  table: string;
  exists: boolean;
  columns: string[];
  rows: Record<string, unknown>[];
  totalCount: number;
  limit: number;
  offset: number;
}

function csvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function formatCellPreview(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object') {
    const s = JSON.stringify(value);
    return s.length > 64 ? `${s.slice(0, 64)}…` : s;
  }
  const s = String(value);
  return s.length > 64 ? `${s.slice(0, 64)}…` : s;
}

export default function AdminSmartWallet({
  activeSection,
  onSectionChange,
  adminFetch,
  superAdminVerified,
  onOpenSuperAdminVerify,
  refreshTick = 0,
}: AdminSmartWalletProps) {
  const [data, setData] = useState<SmartWalletOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Chart state
  const [timeframe, setTimeframe] = useState<TimeframeKey>('daily');
  const [hoveredBucketIdx, setHoveredBucketIdx] = useState<number | null>(null);

  // Revenue submenu state
  const [revServiceTab, setRevServiceTab] = useState<RevenueServiceTab>('all');
  const [showAddRevenueModal, setShowAddRevenueModal] = useState(false);
  const [revForm, setRevForm] = useState({
    sourceType: 'marketplace' as 'marketplace' | 'mobility' | 'advertising' | 'platform_commission' | 'live_gift',
    sourceId: '',
    grossAmount: '',
    providerFee: '0',
    platformShare: '',
    status: 'success' as 'success' | 'pending',
    description: '',
    orderId: '',
    advertisingProvider: 'Jivlo Ads Direct',
    campaignId: '',
  });

  // Payouts & Banks state
  const [showAddBank, setShowAddBank] = useState(false);
  const [bankForm, setBankForm] = useState({
    bankName: 'BCA',
    accountNumber: '',
    accountHolder: '',
    isDefault: true,
  });
  const [payoutForm, setPayoutForm] = useState({
    bankAccountId: '',
    amount: '',
    notes: '',
  });
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<string>('all');
  const [payoutConfirmModal, setPayoutConfirmModal] = useState<{
    payout: PayoutRow;
    mode: 'success' | 'failed';
    paymentReference: string;
    notes: string;
  } | null>(null);

  // Transactions filter & detail state
  const [txSearch, setTxSearch] = useState('');
  const [txSourceFilter, setTxSourceFilter] = useState('all');
  const [txStatusFilter, setTxStatusFilter] = useState('all');
  const [txDateStart, setTxDateStart] = useState('');
  const [txDateEnd, setTxDateEnd] = useState('');
  const [selectedTx, setSelectedTx] = useState<UnifiedLedgerItem | null>(null);

  // Security settings draft
  const [settingsDraft, setSettingsDraft] = useState<SmartWalletConfig | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);

  // Financial Reports & Period Recap state
  const [reportPeriod, setReportPeriod] = useState<TimeframeKey>('daily');
  const [reportStart, setReportStart] = useState('');
  const [reportEnd, setReportEnd] = useState('');
  const [reportData, setReportData] = useState<FinancialReportPayload | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  // Live 14-table Supabase inspector modal state
  const [inspectorTable, setInspectorTable] = useState<string | null>(null);
  const [inspectorOffset, setInspectorOffset] = useState(0);
  const [inspectorData, setInspectorData] = useState<TableInspectorPayload | null>(null);
  const [inspectorLoading, setInspectorLoading] = useState(false);
  const [inspectorError, setInspectorError] = useState<string | null>(null);

  const loadSmartWallet = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<SmartWalletOverviewPayload>('/api/admin/smart-wallet/overview');
      setData(res);
      setConfigError(null);
      setSettingsDraft(res.settings);
      setPayoutForm((prev) => {
        if (prev.bankAccountId) return prev;
        const defaultBank =
          res.bankAccounts.find((b) => b.is_default && b.status === 'active') ||
          res.bankAccounts.find((b) => b.status === 'active');
        return defaultBank ? { ...prev, bankAccountId: defaultBank.id } : prev;
      });
    } catch (err) {
      const msg = (err as Error).message || 'Gagal memuat Smart Wallet.';
      const status = (err as { status?: number })?.status;
      if (status === 503) {
        setConfigError(msg);
      }
      setFeedback({ type: 'error', text: msg });
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  const loadFinancialReport = useCallback(
    async (opts?: { period?: TimeframeKey; start?: string; end?: string }) => {
      const p = opts?.period ?? reportPeriod;
      const s = opts?.start ?? reportStart;
      const e = opts?.end ?? reportEnd;
      setReportLoading(true);
      try {
        const qs = new URLSearchParams({ period: p });
        if (s) qs.set('start', s);
        if (e) qs.set('end', e);
        const res = await adminFetch<FinancialReportPayload>(
          `/api/admin/smart-wallet/report?${qs.toString()}`
        );
        setReportData(res);
      } catch (err) {
        setFeedback({
          type: 'error',
          text: (err as Error).message || 'Gagal memuat laporan keuangan periode.',
        });
      } finally {
        setReportLoading(false);
      }
    },
    [adminFetch, reportPeriod, reportStart, reportEnd]
  );

  const openTableInspector = useCallback(
    async (tableName: string, offset = 0) => {
      setInspectorTable(tableName);
      setInspectorOffset(offset);
      setInspectorLoading(true);
      setInspectorError(null);
      try {
        const res = await adminFetch<TableInspectorPayload>(
          `/api/admin/smart-wallet/tables/${encodeURIComponent(tableName)}?limit=25&offset=${offset}`
        );
        setInspectorData(res);
      } catch (err) {
        setInspectorError((err as Error).message || 'Gagal membaca tabel Supabase.');
        setInspectorData(null);
      } finally {
        setInspectorLoading(false);
      }
    },
    [adminFetch]
  );

  useEffect(() => {
    void loadSmartWallet();
  }, [loadSmartWallet, refreshTick]);

  useEffect(() => {
    if (activeSection === 'wallet_reports' && !configError) {
      void loadFinancialReport();
    }
  }, [activeSection, configError, loadFinancialReport]);

  const currency = data?.wallet?.currency || data?.settings?.currency || 'IDR';

  const ensure2faOrWarn = (): boolean => {
    if (superAdminVerified) return true;
    setFeedback({
      type: 'error',
      text: 'Aksi finansial dilindungi Verifikasi Ganda (2FA) Super Admin. Klik "Aktifkan 2FA" untuk melanjutkan.',
    });
    return false;
  };

  const handleReconcile = async () => {
    if (!ensure2faOrWarn()) return;
    setBusyAction('reconcile');
    setFeedback(null);
    try {
      const res = await adminFetch<{
        ok: boolean;
        reconciliation: { repairedCount: number; details: string[] };
        overview: SmartWalletOverviewPayload;
      }>('/api/admin/smart-wallet/reconcile', { method: 'POST' });
      setData(res.overview);
      setFeedback({
        type: 'success',
        text: res.reconciliation.details[0] || `Sinkronisasi selesai (${res.reconciliation.repairedCount} relasi diperbaiki).`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRecordRevenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensure2faOrWarn()) return;
    const gross = Number(revForm.grossAmount || 0);
    if (!Number.isFinite(gross) || gross <= 0) {
      setFeedback({ type: 'error', text: 'Nominal bruto harus lebih besar dari 0.' });
      return;
    }
    setBusyAction('record_revenue');
    setFeedback(null);
    try {
      const fee = Math.max(0, Number(revForm.providerFee || 0));
      const platShare =
        revForm.sourceType === 'live_gift'
          ? undefined
          : revForm.platformShare.trim()
          ? Math.max(0, Number(revForm.platformShare))
          : Math.max(0, gross - fee);

      await adminFetch('/api/admin/smart-wallet/revenue', {
        method: 'POST',
        body: JSON.stringify({
          sourceType: revForm.sourceType,
          sourceId:
            revForm.sourceId.trim() ||
            `${revForm.sourceType.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
          grossAmount: gross,
          providerFee: fee,
          ...(platShare !== undefined ? { platformShare: platShare } : {}),
          status: revForm.status,
          description:
            revForm.description.trim() ||
            `Pendapatan ${revForm.sourceType} (Bruto ${gross.toLocaleString('id-ID')})`,
          metadata: {
            orderId: revForm.orderId.trim() || undefined,
            advertisingProvider: revForm.advertisingProvider.trim() || undefined,
            campaignId: revForm.campaignId.trim() || undefined,
          },
        }),
      });
      setShowAddRevenueModal(false);
      setRevForm({
        sourceType: 'marketplace',
        sourceId: '',
        grossAmount: '',
        providerFee: '0',
        platformShare: '',
        status: 'success',
        description: '',
        orderId: '',
        advertisingProvider: 'Jivlo Ads Direct',
        campaignId: '',
      });
      setFeedback({ type: 'success', text: 'Pendapatan layanan berhasil dicatat ke database Smart Wallet.' });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSettleRevenue = async (revenueId: string) => {
    if (!ensure2faOrWarn()) return;
    setBusyAction(`settle:${revenueId}`);
    setFeedback(null);
    try {
      await adminFetch(`/api/admin/smart-wallet/revenue/${encodeURIComponent(revenueId)}/settle`, {
        method: 'POST',
      });
      setFeedback({ type: 'success', text: 'Settlement pendapatan selesai dan masuk saldo dapat ditarik.' });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensure2faOrWarn()) return;
    setBusyAction('create_bank');
    setFeedback(null);
    try {
      const res = await adminFetch<{ ok: boolean; bankAccount: BankAccountRow }>(
        '/api/admin/smart-wallet/bank-accounts',
        {
          method: 'POST',
          body: JSON.stringify(bankForm),
        }
      );
      setShowAddBank(false);
      setBankForm({ bankName: 'BCA', accountNumber: '', accountHolder: '', isDefault: false });
      if (res.bankAccount?.id) {
        setPayoutForm((prev) => ({ ...prev, bankAccountId: res.bankAccount.id }));
      }
      setFeedback({ type: 'success', text: 'Rekening pemilik Jivlo berhasil ditambahkan.' });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePatchBank = async (
    bankId: string,
    patch: { isDefault?: boolean; isVerified?: boolean; status?: 'active' | 'inactive' }
  ) => {
    if (!ensure2faOrWarn()) return;
    setBusyAction(`bank:${bankId}`);
    setFeedback(null);
    try {
      await adminFetch(`/api/admin/smart-wallet/bank-accounts/${encodeURIComponent(bankId)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setFeedback({ type: 'success', text: 'Status rekening bank berhasil diperbarui.' });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteBank = async (bankId: string) => {
    if (!ensure2faOrWarn()) return;
    setBusyAction(`del_bank:${bankId}`);
    setFeedback(null);
    try {
      await adminFetch(`/api/admin/smart-wallet/bank-accounts/${encodeURIComponent(bankId)}`, {
        method: 'DELETE',
      });
      setFeedback({ type: 'success', text: 'Rekening bank dihapus atau dinonaktifkan dengan aman.' });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensure2faOrWarn()) return;
    const amt = Math.floor(Number(payoutForm.amount || 0));
    const available = data?.summary?.availableToWithdraw ?? 0;
    if (!payoutForm.bankAccountId) {
      setFeedback({ type: 'error', text: 'Pilih rekening bank tujuan terlebih dahulu.' });
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setFeedback({ type: 'error', text: 'Masukkan nominal penarikan yang valid.' });
      return;
    }
    if (amt > available) {
      setFeedback({
        type: 'error',
        text: `Nominal melebihi saldo tersedia (${formatAmount(available, currency)}).`,
      });
      return;
    }

    setBusyAction('request_payout');
    setFeedback(null);
    try {
      const reqId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      await adminFetch('/api/admin/smart-wallet/payouts', {
        method: 'POST',
        body: JSON.stringify({
          bankAccountId: payoutForm.bankAccountId,
          amount: amt,
          notes: payoutForm.notes.trim(),
          requestId: reqId,
        }),
      });
      setPayoutForm((prev) => ({ ...prev, amount: '', notes: '' }));
      setFeedback({
        type: 'success',
        text: 'Pengajuan pencairan dibuat (PENDING). Saldo baru dipotong setelah konfirmasi sistem pembayaran.',
      });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAdvancePayout = async (
    payoutId: string,
    status: 'processing' | 'success' | 'failed',
    paymentReference?: string,
    notes?: string
  ) => {
    if (!ensure2faOrWarn()) return;
    setBusyAction(`payout:${payoutId}`);
    setFeedback(null);
    try {
      await adminFetch(`/api/admin/smart-wallet/payouts/${encodeURIComponent(payoutId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, paymentReference, notes }),
      });
      setPayoutConfirmModal(null);
      setFeedback({
        type: 'success',
        text:
          status === 'success'
            ? 'Pencairan dikonfirmasi BERHASIL dan saldo wallet telah disesuaikan.'
            : status === 'processing'
            ? 'Status pencairan diperbarui menjadi DIPROSES.'
            : 'Pencairan ditandai GAGAL tanpa memotong saldo wallet.',
      });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft || !ensure2faOrWarn()) return;
    setBusyAction('save_settings');
    setFeedback(null);
    try {
      await adminFetch('/api/admin/smart-wallet/settings', {
        method: 'PATCH',
        body: JSON.stringify(settingsDraft),
      });
      setFeedback({ type: 'success', text: 'Pengaturan Smart Wallet disimpan ke admin_settings.' });
      await loadSmartWallet();
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    } finally {
      setBusyAction(null);
    }
  };

  const filteredTransactions = useMemo(() => {
    const txs = data?.transactions || [];
    const q = txSearch.trim().toLowerCase();
    return txs.filter((tx) => {
      if (txSourceFilter !== 'all' && tx.source !== txSourceFilter) return false;
      if (txStatusFilter !== 'all') {
        const s = tx.status.toLowerCase();
        if (txStatusFilter === 'success' && s !== 'success' && s !== 'settled' && s !== 'completed') {
          return false;
        }
        if (txStatusFilter !== 'success' && s !== txStatusFilter) return false;
      }
      if (txDateStart) {
        const day = tx.createdAt.slice(0, 10);
        if (day < txDateStart) return false;
      }
      if (txDateEnd) {
        const day = tx.createdAt.slice(0, 10);
        if (day > txDateEnd) return false;
      }
      if (q) {
        const hay = `${tx.id} ${tx.description} ${tx.paymentReference} ${tx.sourceLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data?.transactions, txSearch, txSourceFilter, txStatusFilter, txDateStart, txDateEnd]);

  const handleExportCsv = () => {
    const headers = [
      'ID Transaksi',
      'Tanggal & Waktu',
      'Sumber Pendapatan',
      'Keterangan',
      'Nominal Masuk',
      'Nominal Keluar',
      'Status Transaksi',
      'Referensi Pembayaran',
    ];
    const rows = filteredTransactions.map((t) => [
      csvCell(t.id),
      csvCell(t.createdAt),
      csvCell(t.sourceLabel),
      csvCell(t.description || ''),
      String(t.amountIn),
      String(t.amountOut),
      csvCell(t.status),
      csvCell(t.paymentReference || ''),
    ]);
    const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jivlo-smart-wallet-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReportCsv = () => {
    if (!reportData) return;
    const headers = [
      'Periode',
      'Jumlah Transaksi',
      'Volume Bruto',
      'Pendapatan Platform',
      'LIVE 30%',
      'Marketplace',
      'Mobility',
      'Iklan',
      'Komisi Platform',
      'Bagi Hasil Host 70%',
      'Biaya Provider',
      'Pencairan Keluar',
      'Total Pengeluaran',
      'Arus Kas Bersih',
    ];
    const rows = reportData.rows.map((r) => [
      csvCell(r.label),
      String(r.txCount),
      String(r.grossVolume),
      String(r.platformRevenue),
      String(r.livePlatformRevenue),
      String(r.marketplaceRevenue),
      String(r.mobilityRevenue),
      String(r.advertisingRevenue),
      String(r.platformCommissionRevenue),
      String(r.hostShare70),
      String(r.providerFees),
      String(r.payoutConfirmed),
      String(r.totalExpenses),
      String(r.netCashFlow),
    ]);
    const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jivlo-laporan-keuangan-${reportData.period}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeChartBuckets = useMemo(() => {
    return data?.chartSeries?.[timeframe] || [];
  }, [data?.chartSeries, timeframe]);

  const chartMaxVal = useMemo(() => {
    let maxV = 0;
    for (const b of activeChartBuckets) {
      maxV = Math.max(maxV, b.total, b.payout);
    }
    return maxV > 0 ? maxV : 1;
  }, [activeChartBuckets]);

  const filteredPayouts = useMemo(() => {
    const list = data?.payouts || [];
    if (payoutStatusFilter === 'all') return list;
    return list.filter((p) => String(p.status || '').toLowerCase() === payoutStatusFilter);
  }, [data?.payouts, payoutStatusFilter]);

  const submenuItems: { id: AdminSmartWalletSection; label: string; icon: React.ReactNode }[] = [
    { id: 'wallet_overview', label: 'Smart Wallet Utama', icon: <Wallet className="h-3.5 w-3.5" /> },
    { id: 'wallet_revenue', label: 'Pendapatan Platform', icon: <TrendingUp className="h-3.5 w-3.5" /> },
    { id: 'wallet_reports', label: 'Laporan & Rekap', icon: <FileBarChart2 className="h-3.5 w-3.5" /> },
    { id: 'wallet_payouts', label: 'Penarikan & Pencairan', icon: <Landmark className="h-3.5 w-3.5" /> },
    { id: 'wallet_transactions', label: 'Riwayat Transaksi', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'wallet_security', label: 'Audit & 14 Tabel', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-2xl border border-slate-800/80 bg-[#0F172A]/80" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-800/80 bg-[#0F172A]/70" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-slate-800/80 bg-[#0F172A]/70" />
      </div>
    );
  }

  const summary = data?.summary;
  const wallet = data?.wallet;
  const hoveredBucket =
    hoveredBucketIdx !== null ? activeChartBuckets[hoveredBucketIdx] || null : null;

  return (
    <div className="space-y-6">
      {/* Aurora Holographic Admin Header Strip */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#0B162E]/95 via-[#111938]/95 to-[#0D1A33]/95 p-4 backdrop-blur-xl sm:p-5">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-25 blur-3xl"
          style={{ background: 'linear-gradient(135deg, #22d3ee, #a855f7, #f472b6)' }}
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>JIVLO ADMIN SMART WALLET</span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-slate-300">
                {data?.tablesHealth.filter((t) => t.exists).length || 0}/14 TABEL AKTIF
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-white">
              {submenuItems.find((s) => s.id === activeSection)?.label}
            </h2>
            <p className="text-xs text-slate-300/85">
              Pusat kendali kas resmi Jivlo (terisolasi dari saldo Creator 70% & Star Pengguna) dengan pemisahan bagi hasil otomatis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!superAdminVerified ? (
              <button
                type="button"
                onClick={onOpenSuperAdminVerify}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Aktifkan 2FA Super Admin</span>
              </button>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-xs font-medium text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>2FA FINANSIAL AKTIF</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleReconcile}
              disabled={busyAction === 'reconcile'}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-50"
            >
              <Wrench className={`h-3.5 w-3.5 ${busyAction === 'reconcile' ? 'animate-spin' : ''}`} />
              <span>Sinkronkan 14 Tabel</span>
            </button>
            <button
              type="button"
              onClick={() => void loadSmartWallet()}
              disabled={loading}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Submenu Navigation Strip */}
        <div className="relative mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
          {submenuItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSectionChange(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border border-cyan-400/50 bg-gradient-to-r from-cyan-500/20 via-violet-500/20 to-fuchsia-500/15 text-white shadow-sm'
                    : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className={active ? 'text-cyan-300' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            feedback.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/50 text-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="opacity-75 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {configError && !data && (
        <div className="rounded-2xl border border-amber-500/35 bg-[#0F172A]/95 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <Database className="h-4 w-4" />
                <span>Koneksi Database Supabase Belum Aktif</span>
              </div>
              <p className="max-w-2xl text-xs leading-relaxed text-slate-300">
                {configError} Modul <strong>FINANCE / SMART WALLET</strong> tidak menampilkan data contoh atau dummy. Aktifkan koneksi server Supabase dengan mengisi <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-cyan-300">VITE_SUPABASE_URL</code> dan <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-cyan-300">SUPABASE_SERVICE_ROLE_KEY</code> pada pengaturan server/Secrets agar seluruh 14 tabel keuangan asli dapat terbaca dan dikelola.
              </p>
              <div className="pt-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  14 Tabel Keuangan yang Akan Dihubungkan:
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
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
                  ].map((tbl) => (
                    <span
                      key={tbl}
                      className="rounded border border-slate-700/80 bg-[#0B1120] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {tbl}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadSmartWallet()}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Coba Hubungkan Ulang</span>
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBMENU 1: SMART WALLET UTAMA (wallet_overview)                       */}
      {/* ===================================================================== */}
      {activeSection === 'wallet_overview' && (
        <div className="space-y-6">
          {/* Primary Holographic Balance Hero + Quick Actions */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-[#0F1E3D] via-[#171A3E] to-[#11243E] p-6 xl:col-span-2">
              <div
                className="pointer-events-none absolute right-0 top-0 h-56 w-56 opacity-20 blur-3xl"
                style={{ background: 'radial-gradient(circle, #22d3ee 0%, #a855f7 60%, transparent 100%)' }}
              />
              <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
                    <Wallet className="h-4 w-4" />
                    <span>{wallet?.wallet_name || 'Jivlo Official'}</span>
                    <span className="text-slate-500">·</span>
                    <StatusLabel status={wallet?.status || 'active'} />
                  </div>
                  <div className="mt-2 text-xs text-slate-300">Total Saldo Pendapatan Jivlo</div>
                  <div className="mt-1 font-mono text-3xl font-bold tracking-tight tabular-nums text-white sm:text-4xl">
                    {formatAmount(summary?.totalPlatformBalance, currency)}
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
                    <div>
                      <div className="text-[11px] text-slate-400">Saldo Tersedia untuk Ditarik</div>
                      <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-300">
                        {formatAmount(summary?.availableToWithdraw, currency)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Tertahan / Pending Settlement</div>
                      <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-amber-300">
                        {formatAmount(
                          (summary?.pendingSettlementBalance || 0) + (summary?.reservedPayoutAmount || 0),
                          currency
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Total Penarikan Selesai</div>
                      <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-sky-300">
                        {formatAmount(summary?.totalWithdrawn, currency)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                  <button
                    type="button"
                    onClick={() => onSectionChange('wallet_payouts')}
                    className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                  >
                    <Landmark className="h-3.5 w-3.5" />
                    <span>Tarik Dana Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddRevenueModal(true)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Catat Pendapatan</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Wallet Isolation Guard Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Pemisahan Dana Ketat
                </span>
                <ShieldCheck className="h-4 w-4 text-violet-400" />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Saldo Jivlo terpisah penuh dari dompet Creator (70% LIVE) dan saldo Star pengguna.
              </p>

              <div className="mt-4 space-y-3 border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300">Dompet Creator (70% LIVE)</span>
                  <span className="font-mono font-semibold tabular-nums text-violet-300">
                    {formatAmount(data?.creatorWalletSummary.totalBalance, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400">Total Akun Creator</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {data?.creatorWalletSummary.walletsCount ?? 0} wallet
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
                  <span className="text-slate-300">Star Wallet Pengguna</span>
                  <span className="font-mono font-semibold tabular-nums text-cyan-300">
                    {(data?.userStarWalletSummary.totalStars ?? 0).toLocaleString('id-ID')} Star
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400">Split LIVE Gift Aktif</span>
                  <span className="font-mono tabular-nums text-emerald-300">
                    {data?.settings.liveHostSharePercent ?? 70}% Host / {data?.settings.livePlatformSharePercent ?? 30}% Jivlo
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cash Flow & Expense Overview Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-emerald-500/25 bg-[#0F172A]/90 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Dana Masuk (Settled)</span>
                <ArrowDownLeft className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 font-mono text-xl font-bold tabular-nums text-emerald-300">
                {formatAmount(summary?.totalInflowSettled ?? summary?.settledBalance ?? 0, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                Pending: {formatAmount(summary?.pendingSettlementBalance ?? 0, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-amber-500/25 bg-[#0F172A]/90 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Dana Keluar (Pencairan)</span>
                <ArrowUpRight className="h-4 w-4 text-amber-300" />
              </div>
              <div className="mt-2 font-mono text-xl font-bold tabular-nums text-amber-300">
                {formatAmount(summary?.totalOutflowPayouts ?? summary?.totalWithdrawn ?? 0, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                Direservasi: {formatAmount(summary?.reservedPayoutAmount ?? 0, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-rose-500/25 bg-[#0F172A]/90 p-4">
              <div className="text-xs text-slate-400">Total Pengeluaran Platform</div>
              <div className="mt-2 font-mono text-xl font-bold tabular-nums text-rose-300">
                {formatAmount(
                  summary?.totalExpenses ??
                    (summary?.totalWithdrawn ?? 0) + (summary?.totalProviderFees ?? 0),
                  currency
                )}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                Biaya provider: {formatAmount(summary?.totalProviderFees ?? 0, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/25 bg-[#0F172A]/90 p-4">
              <div className="text-xs text-slate-400">Arus Kas Bersih Platform</div>
              <div
                className={`mt-2 font-mono text-xl font-bold tabular-nums ${
                  (summary?.netCashFlow ?? 0) >= 0 ? 'text-cyan-300' : 'text-rose-300'
                }`}
              >
                {formatAmount(
                  summary?.netCashFlow ??
                    (summary?.settledBalance ?? 0) - (summary?.totalWithdrawn ?? 0),
                  currency
                )}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                Margin bersih: {(summary?.operatingMarginPercent ?? 0).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* 5 Revenue Stream Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {[
              {
                label: 'Pendapatan LIVE (30%)',
                val: summary?.livePlatformRevenue ?? 0,
                sub: `70% Creator: ${formatCompact(data?.creatorWalletSummary.live70ShareTotal ?? 0)}`,
                accent: 'text-cyan-300',
              },
              {
                label: 'Pendapatan Marketplace',
                val: summary?.marketplaceRevenue ?? 0,
                sub: `${data?.marketplaceRevenues.length ?? 0} transaksi order`,
                accent: 'text-violet-300',
              },
              {
                label: 'Pendapatan Mobility',
                val: summary?.mobilityRevenue ?? 0,
                sub: `${data?.mobilityRevenues.length ?? 0} transaksi perjalanan`,
                accent: 'text-sky-300',
              },
              {
                label: 'Pendapatan Iklan',
                val: summary?.advertisingRevenue ?? 0,
                sub: `${data?.advertisingRevenues.length ?? 0} kampanye iklan`,
                accent: 'text-fuchsia-300',
              },
              {
                label: 'Komisi Platform',
                val: summary?.platformCommissionRevenue ?? 0,
                sub: `Bruto total: ${formatCompact(summary?.totalGrossProcessed ?? 0)}`,
                accent: 'text-emerald-300',
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-slate-800/90 bg-[#0F172A]/85 p-4 backdrop-blur"
              >
                <div className="text-xs text-slate-400">{card.label}</div>
                <div className={`mt-2 font-mono text-xl font-bold tabular-nums ${card.accent}`}>
                  {formatAmount(card.val, currency)}
                </div>
                <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                  {card.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Revenue Chart (Harian / Mingguan / Bulanan / Tahunan) */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/90 p-5">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Grafik Pendapatan & Pencairan Jivlo
                </h3>
                <p className="text-xs text-slate-400">
                  Perbandingan pendapatan bersih platform dan pencairan dana aktual per periode.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['daily', 'Harian'],
                    ['weekly', 'Mingguan'],
                    ['monthly', 'Bulanan'],
                    ['yearly', 'Tahunan'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setTimeframe(key);
                      setHoveredBucketIdx(null);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      timeframe === key
                        ? 'border border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                        : 'border border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chart Legend + Interactive Inspection Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-cyan-400" /> LIVE 30%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-violet-400" /> Marketplace
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-sky-400" /> Mobility
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-fuchsia-400" /> Iklan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-400" /> Komisi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" /> Pencairan
                </span>
              </div>

              <div className="font-mono text-[11px] tabular-nums text-slate-300">
                {hoveredBucket ? (
                  <span>
                    {hoveredBucket.label}: Masuk{' '}
                    <strong className="text-cyan-300">
                      {formatAmount(hoveredBucket.total, currency)}
                    </strong>{' '}
                    · Keluar{' '}
                    <strong className="text-amber-300">
                      {formatAmount(hoveredBucket.payout, currency)}
                    </strong>
                  </span>
                ) : (
                  <span>Arahkan kursor ke batang grafik untuk rincian periode</span>
                )}
              </div>
            </div>

            {/* Responsive Bar Chart */}
            <div className="mt-5 overflow-x-auto pb-2">
              <div className="flex h-52 min-w-[540px] items-end gap-2 border-b border-slate-800 px-2 pb-2">
                {activeChartBuckets.map((b, idx) => {
                  const totalH = Math.max(2, Math.round((b.total / chartMaxVal) * 165));
                  const payoutH = b.payout > 0 ? Math.max(4, Math.round((b.payout / chartMaxVal) * 165)) : 0;
                  const segments = [
                    { v: b.live, cls: 'bg-cyan-400' },
                    { v: b.marketplace, cls: 'bg-violet-400' },
                    { v: b.mobility, cls: 'bg-sky-400' },
                    { v: b.advertising, cls: 'bg-fuchsia-400' },
                    { v: b.commission, cls: 'bg-emerald-400' },
                  ];
                  return (
                    <div
                      key={b.key}
                      onMouseEnter={() => setHoveredBucketIdx(idx)}
                      onMouseLeave={() => setHoveredBucketIdx(null)}
                      className="group flex flex-1 cursor-pointer flex-col items-center gap-1.5"
                    >
                      <div className="flex h-44 w-full items-end justify-center gap-1">
                        {/* Revenue Stacked Bar */}
                        <div
                          className="flex w-4 flex-col-reverse overflow-hidden rounded-t bg-slate-800/70 transition-all group-hover:brightness-125 sm:w-5"
                          style={{ height: `${b.total > 0 ? totalH : 4}px` }}
                          title={`${b.label}: ${formatAmount(b.total, currency)}`}
                        >
                          {b.total > 0 &&
                            segments.map((seg, si) =>
                              seg.v > 0 ? (
                                <div
                                  key={si}
                                  className={seg.cls}
                                  style={{ height: `${Math.max(4, Math.round((seg.v / b.total) * 100))}%` }}
                                />
                              ) : null
                            )}
                        </div>

                        {/* Payout Bar (only visible height when payouts occurred) */}
                        {payoutH > 0 && (
                          <div
                            className="w-2.5 rounded-t bg-amber-400/90 transition-all group-hover:bg-amber-300"
                            style={{ height: `${payoutH}px` }}
                            title={`Pencairan ${b.label}: ${formatAmount(b.payout, currency)}`}
                          />
                        )}
                      </div>
                      <div className="truncate font-mono text-[10px] tabular-nums text-slate-400 group-hover:text-white">
                        {b.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 14 Database Tables Live Relation Monitor & Recent Transactions */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* 14 Tables Matrix */}
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/90">
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Koneksi 14 Tabel Wallet & Keuangan
                  </h3>
                </div>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    (data?.relationIssuesCount ?? 0) === 0 ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {(data?.relationIssuesCount ?? 0) === 0
                    ? 'RELASI SINKRON'
                    : `${data?.relationIssuesCount} RELASI PERLU PERBAIKAN`}
                </span>
              </div>
              <div className="divide-y divide-slate-800/70">
                {(data?.tablesHealth || []).map((t) => (
                  <button
                    key={t.table}
                    type="button"
                    onClick={() => void openTableInspector(t.table, 0)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left text-xs transition hover:bg-slate-800/50"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          t.exists ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      <span className="truncate font-mono text-slate-100">{t.table}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] tabular-nums text-slate-400">
                      <span>{t.columns.length} kolom</span>
                      <span className="w-20 text-right text-cyan-300">
                        {t.rowCount.toLocaleString('id-ID')} baris
                      </span>
                      <Eye className="h-3.5 w-3.5 text-slate-500" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Ledger Preview */}
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/90">
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                <h3 className="text-sm font-semibold text-white">Aktivitas Transaksi Terbaru</h3>
                <button
                  type="button"
                  onClick={() => onSectionChange('wallet_transactions')}
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  Lihat Semua →
                </button>
              </div>
              <div className="divide-y divide-slate-800/70">
                {(data?.transactions || []).length === 0 ? (
                  <div className="px-5 py-12 text-center text-xs text-slate-400">
                    Belum ada mutasi transaksi di database platform_wallet_transactions.
                  </div>
                ) : (
                  (data?.transactions || []).slice(0, 8).map((tx) => (
                    <button
                      key={`${tx.recordOrigin}-${tx.id}`}
                      type="button"
                      onClick={() => setSelectedTx(tx)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-xs transition hover:bg-slate-800/40"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {tx.amountOut > 0 ? (
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                          ) : (
                            <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )}
                          <span className="truncate font-semibold text-slate-100">
                            {tx.sourceLabel}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          {tx.description}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div
                          className={`font-mono text-xs font-bold tabular-nums ${
                            tx.amountOut > 0 ? 'text-amber-300' : 'text-emerald-400'
                          }`}
                        >
                          {tx.amountOut > 0
                            ? `- ${formatAmount(tx.amountOut, currency)}`
                            : `+ ${formatAmount(tx.amountIn, currency)}`}
                        </div>
                        <div className="font-mono text-[10px] tabular-nums text-slate-400">
                          {formatDateTime(tx.createdAt)}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBMENU 2: JIVLO REVENUE WALLET (wallet_revenue)                      */}
      {/* ===================================================================== */}
      {activeSection === 'wallet_revenue' && (
        <div className="space-y-6">
          {/* 4 KPI Revenue Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Total Pendapatan Jivlo</div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                {formatAmount(summary?.totalRevenueAllTime, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                Bruto diproses: {formatAmount(summary?.totalGrossProcessed, currency)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Saldo Sudah Diterima (Settled)</div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-300">
                {formatAmount(summary?.settledBalance, currency)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Terkredit resmi ke platform_wallets
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Masih Proses Settlement (Pending)</div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-300">
                {formatAmount(summary?.pendingSettlementBalance, currency)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Menunggu konfirmasi settlement gateway
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Saldo Dapat Ditarik Admin</div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-cyan-300">
                {formatAmount(summary?.availableToWithdraw, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-400">
                Direservasi payout: {formatAmount(summary?.reservedPayoutAmount, currency)}
              </div>
            </div>
          </div>

          {/* Service Sub-Tabs + Record Action */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/90">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-800 p-4 lg:flex-row lg:items-center">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Semua Pendapatan'],
                    ['live_gift', 'LIVE Gift (70/30)'],
                    ['marketplace', 'Marketplace'],
                    ['mobility', 'Mobility'],
                    ['advertising', 'Iklan'],
                    ['platform_commission', 'Komisi Platform'],
                    ['creator_wallets', 'Wallet Creator (70%)'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRevServiceTab(k)}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      revServiceTab === k
                        ? 'border border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                        : 'border border-slate-800 bg-[#0B1120] text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowAddRevenueModal(true)}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Catat Pendapatan / Settlement</span>
              </button>
            </div>

            {/* Table view per selected service tab */}
            {revServiceTab === 'live_gift' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="px-4 py-3 font-medium">Waktu</th>
                      <th className="px-4 py-3 font-medium">Sesi LIVE / Gift</th>
                      <th className="px-4 py-3 font-medium">Pengirim → Host</th>
                      <th className="px-4 py-3 text-right font-medium">Bruto</th>
                      <th className="px-4 py-3 text-right font-medium">Creator (70%)</th>
                      <th className="px-4 py-3 text-right font-medium">Jivlo (30%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {(data?.liveGiftRevenues || []).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                          Belum ada rekaman bagi hasil LIVE Gift di tabel live_gift_revenue.
                        </td>
                      </tr>
                    ) : (
                      (data?.liveGiftRevenues || []).map((lg) => (
                        <tr key={String(lg.id)} className="hover:bg-slate-800/35">
                          <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-400">
                            {formatDateTime(String(lg.created_at || ''))}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-white">
                              Gift #{String(lg.gift_id || '—')} ({Number(lg.star_quantity || 0)} Star)
                            </div>
                            <div className="font-mono text-[11px] text-slate-400">
                              LIVE: {String(lg.live_session_id || '—').slice(0, 14)}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-300">
                            @{String(lg.senderUsername || '—')} → @{String(lg.hostUsername || '—')}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200">
                            {Number(lg.gross_amount || 0).toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-violet-300">
                            {Number(lg.host_share || 0).toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-cyan-300">
                            {Number(lg.platform_share || 0).toLocaleString('id-ID')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : revServiceTab === 'creator_wallets' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="px-4 py-3 font-medium">Creator / Host</th>
                      <th className="px-4 py-3 text-right font-medium">Saldo Aktif (70%)</th>
                      <th className="px-4 py-3 text-right font-medium">Total Pendapatan</th>
                      <th className="px-4 py-3 text-right font-medium">Total Ditarik</th>
                      <th className="px-4 py-3 font-medium">Pembaruan Terakhir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {(data?.creatorWallets || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                          Belum ada dompet penghasilan Creator pada tabel wallets.
                        </td>
                      </tr>
                    ) : (
                      (data?.creatorWallets || []).map((cw) => (
                        <tr key={String(cw.id)} className="hover:bg-slate-800/35">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">@{String(cw.username)}</div>
                            <div className="text-[11px] text-slate-400">{String(cw.fullName)}</div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-violet-300">
                            {formatAmount(Number(cw.balance || 0), currency)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-300">
                            {formatAmount(Number(cw.total_earning || 0), currency)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-300">
                            {formatAmount(Number(cw.total_withdrawn || 0), currency)}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-400">
                            {formatDateTime(String(cw.updated_at || ''))}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="px-4 py-3 font-medium">Tanggal</th>
                      <th className="px-4 py-3 font-medium">Sumber / Keterangan</th>
                      <th className="px-4 py-3 text-right font-medium">Bruto</th>
                      <th className="px-4 py-3 text-right font-medium">Bagian Host</th>
                      <th className="px-4 py-3 text-right font-medium">Biaya Provider</th>
                      <th className="px-4 py-3 text-right font-medium">Bagian Jivlo</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {(data?.platformRevenues || [])
                      .filter((r) => revServiceTab === 'all' || String(r.source_type) === revServiceTab)
                      .map((rev) => {
                        const revId = String(rev.id);
                        const status = String(rev.status || 'success').toLowerCase();
                        const isPending = status === 'pending' || status === 'processing';
                        return (
                          <tr key={revId} className="hover:bg-slate-800/35">
                            <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-400">
                              {formatDateTime(String(rev.created_at || ''))}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold uppercase text-cyan-300">
                                {String(rev.source_type || 'platform')}
                              </div>
                              <div className="max-w-xs truncate text-slate-200">
                                {String(rev.description || rev.source_id || '—')}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200">
                              {formatAmount(Number(rev.gross_amount || 0), currency)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-violet-300">
                              {formatAmount(Number(rev.host_share || 0), currency)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-400">
                              {formatAmount(Number(rev.provider_fee || 0), currency)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-emerald-300">
                              {formatAmount(Number(rev.platform_share || 0), currency)}
                            </td>
                            <td className="px-4 py-3">
                              <StatusLabel status={status} />
                            </td>
                            <td className="px-4 py-3 text-right">
                              {isPending ? (
                                <button
                                  type="button"
                                  disabled={busyAction === `settle:${revId}`}
                                  onClick={() => void handleSettleRevenue(revId)}
                                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>Settlement</span>
                                </button>
                              ) : (
                                <span className="font-mono text-[11px] text-slate-500">Selesai</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    {(data?.platformRevenues || []).filter(
                      (r) => revServiceTab === 'all' || String(r.source_type) === revServiceTab
                    ).length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                          Belum ada data pendapatan platform pada kategori ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBMENU: LAPORAN KEUANGAN & REKAP PERIODE (wallet_reports)            */}
      {/* ===================================================================== */}
      {activeSection === 'wallet_reports' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95 p-4">
            <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['daily', 'Harian'],
                    ['weekly', 'Mingguan'],
                    ['monthly', 'Bulanan'],
                    ['yearly', 'Tahunan'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setReportPeriod(key);
                      void loadFinancialReport({ period: key });
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      reportPeriod === key
                        ? 'border border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                        : 'border border-slate-800 bg-[#0B1120] text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={reportStart}
                  onChange={(e) => setReportStart(e.target.value)}
                  aria-label="Tanggal mulai laporan"
                  className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-cyan-400"
                />
                <span className="text-xs text-slate-500">s/d</span>
                <input
                  type="date"
                  value={reportEnd}
                  onChange={(e) => setReportEnd(e.target.value)}
                  aria-label="Tanggal akhir laporan"
                  className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  disabled={reportLoading}
                  onClick={() => void loadFinancialReport()}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${reportLoading ? 'animate-spin' : ''}`} />
                  <span>Terapkan</span>
                </button>
                <button
                  type="button"
                  disabled={!reportData || reportData.rows.length === 0}
                  onClick={handleExportReportCsv}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Ekspor CSV</span>
                </button>
              </div>
            </div>
          </div>

          {/* Financial Statement Totals */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Volume Transaksi Bruto</div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                {formatAmount(reportData?.totals.grossVolume ?? 0, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-400">
                {(reportData?.totals.transactionCount ?? 0).toLocaleString('id-ID')} transaksi tercatat
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Pendapatan Bersih (Dana Masuk)</div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-300">
                {formatAmount(reportData?.totals.totalInflow ?? 0, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-400">
                Pending settlement: {formatAmount(reportData?.totals.pendingRevenue ?? 0, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Total Pengeluaran & Biaya</div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-rose-300">
                {formatAmount(reportData?.totals.totalExpenses ?? 0, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-400">
                Pencairan: {formatAmount(reportData?.totals.payoutsConfirmed ?? 0, currency)} · Fee: {formatAmount(reportData?.totals.providerFees ?? 0, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/30 bg-[#0F172A]/90 p-5">
              <div className="text-xs text-slate-400">Arus Kas Bersih Periode</div>
              <div
                className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                  (reportData?.totals.netCashFlow ?? 0) >= 0 ? 'text-cyan-300' : 'text-rose-300'
                }`}
              >
                {formatAmount(reportData?.totals.netCashFlow ?? 0, currency)}
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-400">
                Bagi hasil Host 70%: {formatAmount(reportData?.totals.hostShare70 ?? 0, currency)}
              </div>
            </div>
          </div>

          {/* Statement Breakdown Strip */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95 p-5">
            <h3 className="text-sm font-semibold text-white">Rincian Sumber Pendapatan Periode</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                ['LIVE Gift (30%)', reportData?.totals.livePlatformRevenue ?? 0, 'text-cyan-300'],
                ['Marketplace', reportData?.totals.marketplaceRevenue ?? 0, 'text-violet-300'],
                ['Mobility', reportData?.totals.mobilityRevenue ?? 0, 'text-sky-300'],
                ['Iklan', reportData?.totals.advertisingRevenue ?? 0, 'text-fuchsia-300'],
                ['Komisi Platform', reportData?.totals.platformCommissionRevenue ?? 0, 'text-emerald-300'],
              ].map(([lbl, val, cls]) => (
                <div key={String(lbl)} className="rounded-xl border border-slate-800 bg-[#0B1120] p-3">
                  <div className="text-[11px] text-slate-400">{String(lbl)}</div>
                  <div className={`mt-1 font-mono text-sm font-bold tabular-nums ${String(cls)}`}>
                    {formatAmount(Number(val), currency)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Period Recap Table */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-white">
                <FileBarChart2 className="h-4 w-4 text-cyan-400" />
                <span>Rekap Transaksi per Periode ({reportData?.rows.length ?? 0})</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {reportData?.dateStart || 'Awal'} — {reportData?.dateEnd || 'Sekarang'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="px-4 py-3 font-medium">Periode</th>
                    <th className="px-4 py-3 text-right font-medium">Transaksi</th>
                    <th className="px-4 py-3 text-right font-medium">Volume Bruto</th>
                    <th className="px-4 py-3 text-right font-medium">Dana Masuk</th>
                    <th className="px-4 py-3 text-right font-medium">Pencairan Keluar</th>
                    <th className="px-4 py-3 text-right font-medium">Biaya Provider</th>
                    <th className="px-4 py-3 text-right font-medium">Bagi Hasil Host</th>
                    <th className="px-4 py-3 text-right font-medium">Arus Kas Bersih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {reportLoading && !reportData ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                        Menyusun laporan keuangan dari database Supabase...
                      </td>
                    </tr>
                  ) : (reportData?.rows || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                        Belum ada data transaksi keuangan pada rentang tanggal ini.
                      </td>
                    </tr>
                  ) : (
                    (reportData?.rows || []).map((row) => (
                      <tr key={row.periodKey} className="hover:bg-slate-800/35">
                        <td className="px-4 py-3 font-semibold text-white">{row.label}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-300">
                          {row.txCount.toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200">
                          {formatAmount(row.grossVolume, currency)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-emerald-400">
                          + {formatAmount(row.totalInflow, currency)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-amber-300">
                          {row.totalOutflow > 0 ? `- ${formatAmount(row.totalOutflow, currency)}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-400">
                          {formatAmount(row.providerFees, currency)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-violet-300">
                          {formatAmount(row.hostShare70, currency)}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-mono font-bold tabular-nums ${
                            row.netCashFlow >= 0 ? 'text-cyan-300' : 'text-rose-300'
                          }`}
                        >
                          {formatAmount(row.netCashFlow, currency)}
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

      {/* ===================================================================== */}
      {/* SUBMENU 3: PENCAIRAN DANA ADMIN (wallet_payouts)                      */}
      {/* ===================================================================== */}
      {activeSection === 'wallet_payouts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Request Withdrawal Form */}
            <form
              onSubmit={handleRequestPayout}
              className="rounded-2xl border border-cyan-500/30 bg-[#0F172A]/95 p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-white">Ajukan Pencairan Dana</h3>
                </div>
                <span className="font-mono text-xs text-emerald-300">
                  Max: {formatAmount(summary?.availableToWithdraw, currency)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Pengajuan selalu masuk status PENDING dan saldo dipotong hanya setelah konfirmasi bukti transfer dari sistem pembayaran.
              </p>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Rekening Bank Tujuan (Milik Jivlo)
                  </label>
                  <select
                    value={payoutForm.bankAccountId}
                    onChange={(e) => setPayoutForm({ ...payoutForm, bankAccountId: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                  >
                    <option value="">-- Pilih rekening tujuan --</option>
                    {(data?.bankAccounts || [])
                      .filter((b) => b.status === 'active')
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.bank_name} · {b.account_number} ({b.account_holder})
                          {b.is_default ? ' [Utama]' : ''}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">Nominal Penarikan</label>
                    <div className="flex gap-1.5">
                      {[0.25, 0.5, 1].map((ratio) => {
                        const avail = summary?.availableToWithdraw ?? 0;
                        const val = Math.floor(avail * ratio);
                        return (
                          <button
                            key={ratio}
                            type="button"
                            disabled={avail <= 0}
                            onClick={() => setPayoutForm({ ...payoutForm, amount: String(val) })}
                            className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-cyan-300 hover:bg-slate-700 disabled:opacity-40"
                          >
                            {ratio === 1 ? '100%' : `${ratio * 100}%`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={summary?.availableToWithdraw || undefined}
                    value={payoutForm.amount}
                    onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                    placeholder="Contoh: 500000"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs tabular-nums text-white outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Catatan Pencairan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={payoutForm.notes}
                    onChange={(e) => setPayoutForm({ ...payoutForm, notes: e.target.value })}
                    placeholder="Contoh: Settlement operasional mingguan"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busyAction === 'request_payout' || (summary?.availableToWithdraw ?? 0) <= 0}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
                >
                  <Landmark className="h-3.5 w-3.5" />
                  <span>
                    {busyAction === 'request_payout' ? 'Memproses...' : 'Ajukan Penarikan (Pending)'}
                  </span>
                </button>
              </div>
            </form>

            {/* Owner Bank Accounts Panel */}
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95 p-5 xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-violet-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Rekening Bank Pemilik Jivlo ({data?.bankAccounts.length || 0})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Kelola rekening bank resmi tujuan pencairan dana Admin.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddBank((v) => !v)}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{showAddBank ? 'Tutup Form' : 'Tambah Rekening'}</span>
                </button>
              </div>

              {showAddBank && (
                <form
                  onSubmit={handleCreateBank}
                  className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-700/80 bg-[#0B1120] p-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-300">Nama Bank</label>
                    <input
                      type="text"
                      required
                      value={bankForm.bankName}
                      onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                      placeholder="BCA / Mandiri / BNI"
                      className="w-full rounded border border-slate-700 bg-[#111827] px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-300">Nomor Rekening</label>
                    <input
                      type="text"
                      required
                      value={bankForm.accountNumber}
                      onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                      placeholder="6-24 digit angka"
                      className="w-full rounded border border-slate-700 bg-[#111827] px-2.5 py-1.5 font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-300">Nama Pemilik</label>
                    <input
                      type="text"
                      required
                      value={bankForm.accountHolder}
                      onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                      placeholder="PT Jivlo Digital Indonesia"
                      className="w-full rounded border border-slate-700 bg-[#111827] px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="flex flex-col justify-end gap-2">
                    <label className="flex items-center gap-2 text-[11px] text-slate-300">
                      <input
                        type="checkbox"
                        checked={bankForm.isDefault}
                        onChange={(e) => setBankForm({ ...bankForm, isDefault: e.target.checked })}
                        className="accent-cyan-400"
                      />
                      Jadikan rekening utama
                    </label>
                    <button
                      type="submit"
                      disabled={busyAction === 'create_bank'}
                      className="rounded bg-violet-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-50"
                    >
                      Simpan Rekening
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-4 divide-y divide-slate-800/80">
                {(data?.bankAccounts || []).length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    Belum ada rekening bank terdaftar di tabel platform_bank_accounts. Tambahkan rekening tujuan pencairan.
                  </div>
                ) : (
                  (data?.bankAccounts || []).map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <CreditCard className="h-3.5 w-3.5 text-cyan-400" />
                          <span className="font-bold text-white">{b.bank_name}</span>
                          <span className="font-mono text-slate-200">{b.account_number}</span>
                          {b.is_default && (
                            <span className="font-mono text-[10px] font-semibold uppercase text-cyan-300">
                              [REKENING UTAMA]
                            </span>
                          )}
                          <StatusLabel status={b.status} />
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          a.n. {b.account_holder} · {b.is_verified ? 'Terverifikasi' : 'Belum terverifikasi'}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!b.is_default && b.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => void handlePatchBank(b.id, { isDefault: true })}
                            className="rounded border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                          >
                            Set Utama
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void handlePatchBank(b.id, {
                              status: b.status === 'active' ? 'inactive' : 'active',
                            })
                          }
                          className="rounded border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                        >
                          {b.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteBank(b.id)}
                          className="inline-flex items-center gap-1 rounded border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-200 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3 w-3" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Payout Queue & Status Management */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-semibold text-white">Daftar Pencairan Dana Admin</h3>
                <p className="text-xs text-slate-400">
                  Lacak status pencairan: pending → processing → success (wajib bukti transfer) atau failed.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'pending', 'processing', 'success', 'failed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPayoutStatusFilter(st)}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] uppercase transition ${
                      payoutStatusFilter === st
                        ? 'border border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                        : 'border border-slate-800 bg-[#0B1120] text-slate-400 hover:text-white'
                    }`}
                  >
                    {st === 'all' ? 'Semua' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="px-4 py-3 font-medium">ID / Tanggal Ajuan</th>
                    <th className="px-4 py-3 font-medium">Rekening Tujuan</th>
                    <th className="px-4 py-3 text-right font-medium">Nominal</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Referensi Pembayaran</th>
                    <th className="px-4 py-3 text-right font-medium">Kontrol Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredPayouts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                        Belum ada pengajuan pencairan dana pada filter ini.
                      </td>
                    </tr>
                  ) : (
                    filteredPayouts.map((p) => {
                      const st = String(p.status || 'pending').toLowerCase();
                      const actionable = st === 'pending' || st === 'processing';
                      return (
                        <tr key={p.id} className="hover:bg-slate-800/35">
                          <td className="px-4 py-3">
                            <div className="font-mono text-[11px] text-slate-200">
                              {p.id.slice(0, 8).toUpperCase()}
                            </div>
                            <div className="font-mono text-[10px] tabular-nums text-slate-400">
                              {formatDateTime(p.requested_at)}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">
                              {p.bankName} · {p.accountNumber}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              a.n. {p.accountHolder} {p.notes ? `· ${p.notes}` : ''}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-amber-300">
                            {formatAmount(p.amount, currency)}
                          </td>
                          <td className="px-4 py-3">
                            <StatusLabel status={st} />
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                            {p.payment_reference || '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {actionable ? (
                              <div className="flex flex-wrap justify-end gap-1.5">
                                {st === 'pending' && (
                                  <button
                                    type="button"
                                    disabled={busyAction === `payout:${p.id}`}
                                    onClick={() => void handleAdvancePayout(p.id, 'processing')}
                                    className="rounded border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25"
                                  >
                                    Proses
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPayoutConfirmModal({
                                      payout: p,
                                      mode: 'success',
                                      paymentReference: '',
                                      notes: p.notes || '',
                                    })
                                  }
                                  className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                                >
                                  Konfirmasi Berhasil
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPayoutConfirmModal({
                                      payout: p,
                                      mode: 'failed',
                                      paymentReference: p.payment_reference || '',
                                      notes: '',
                                    })
                                  }
                                  className="rounded border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-500/25"
                                >
                                  Tandai Gagal
                                </button>
                              </div>
                            ) : (
                              <span className="font-mono text-[11px] text-slate-500">
                                {p.processed_at ? formatDateTime(p.processed_at) : 'Selesai'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBMENU 4: RIWAYAT TRANSAKSI (wallet_transactions)                    */}
      {/* ===================================================================== */}
      {activeSection === 'wallet_transactions' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95 p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
              <div className="relative xl:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                  placeholder="Cari ID transaksi, keterangan, atau referensi..."
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-cyan-400"
                />
              </div>

              <select
                value={txSourceFilter}
                onChange={(e) => setTxSourceFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400"
              >
                <option value="all">Semua Sumber</option>
                <option value="live_gift">LIVE Gift (30% Jivlo)</option>
                <option value="marketplace">Marketplace</option>
                <option value="mobility">Mobility</option>
                <option value="advertising">Iklan</option>
                <option value="platform_commission">Komisi Platform</option>
                <option value="payout">Pencairan Dana</option>
              </select>

              <select
                value={txStatusFilter}
                onChange={(e) => setTxStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400"
              >
                <option value="all">Semua Status</option>
                <option value="success">Berhasil (Settled)</option>
                <option value="pending">Pending</option>
                <option value="processing">Diproses</option>
                <option value="failed">Gagal</option>
              </select>

              <input
                type="date"
                value={txDateStart}
                onChange={(e) => setTxDateStart(e.target.value)}
                aria-label="Tanggal mulai"
                className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-cyan-400"
              />

              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={txDateEnd}
                  onChange={(e) => setTxDateEnd(e.target.value)}
                  aria-label="Tanggal akhir"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
          </div>

          {/* Complete Ledger Table */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Filter className="h-3.5 w-3.5 text-cyan-400" />
                <span>Buku Besar Transaksi Smart Wallet ({filteredTransactions.length})</span>
              </div>
              <span className="text-slate-400">Klik baris untuk detail transaksi & saldo sebelum-sesudah</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="px-4 py-3 font-medium">ID Transaksi</th>
                    <th className="px-4 py-3 font-medium">Tanggal & Waktu</th>
                    <th className="px-4 py-3 font-medium">Sumber Pendapatan</th>
                    <th className="px-4 py-3 font-medium">Keterangan</th>
                    <th className="px-4 py-3 text-right font-medium">Nominal Masuk</th>
                    <th className="px-4 py-3 text-right font-medium">Nominal Keluar</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Referensi Pembayaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                        Tidak ada transaksi yang sesuai dengan filter pencarian saat ini.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => (
                      <tr
                        key={`${tx.recordOrigin}-${tx.id}`}
                        onClick={() => setSelectedTx(tx)}
                        className="cursor-pointer transition hover:bg-slate-800/45"
                      >
                        <td className="px-4 py-3 font-mono text-[11px] text-cyan-300">
                          {tx.id.slice(0, 10).toUpperCase()}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-300">
                          {formatDateTime(tx.createdAt)}
                        </td>
                        <td className="px-4 py-3 font-semibold text-white">{tx.sourceLabel}</td>
                        <td className="max-w-xs truncate px-4 py-3 text-slate-300">
                          {tx.description}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-emerald-400">
                          {tx.amountIn > 0 ? `+ ${formatAmount(tx.amountIn, currency)}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-amber-300">
                          {tx.amountOut > 0 ? `- ${formatAmount(tx.amountOut, currency)}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <StatusLabel status={tx.status} />
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                          {tx.paymentReference}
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

      {/* ===================================================================== */}
      {/* SUBMENU 5: KEAMANAN, PENGATURAN & LOG AKTIVITAS (wallet_security)     */}
      {/* ===================================================================== */}
      {activeSection === 'wallet_security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Smart Wallet Settings (admin_settings) */}
            {settingsDraft && (
              <form
                onSubmit={handleSaveSettings}
                className="rounded-2xl border border-slate-800 bg-[#0F172A]/95 p-5"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                  <div className="flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-cyan-400" />
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Pengaturan Keuangan (admin_settings)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Kebijakan bagi hasil LIVE Gift & batas minimal pencairan Admin.
                      </p>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busyAction === 'save_settings'}
                    className="rounded-lg bg-cyan-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
                  >
                    Simpan Pengaturan
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-3.5">
                    <label className="mb-1 block text-xs text-slate-300">
                      Persentase Creator LIVE (%)
                    </label>
                    <input
                      type="number"
                      min={50}
                      max={90}
                      value={settingsDraft.liveHostSharePercent}
                      onChange={(e) => {
                        const v = Math.max(50, Math.min(90, Number(e.target.value || 70)));
                        setSettingsDraft({
                          ...settingsDraft,
                          liveHostSharePercent: v,
                          livePlatformSharePercent: 100 - v,
                        });
                      }}
                      className="w-full rounded border border-slate-700 bg-[#111827] px-3 py-1.5 font-mono text-xs text-white"
                    />
                    <div className="mt-1 font-mono text-[11px] text-cyan-300">
                      Bagian Jivlo otomatis: {100 - settingsDraft.liveHostSharePercent}%
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-3.5">
                    <label className="mb-1 block text-xs text-slate-300">
                      Minimal Pencairan Admin ({settingsDraft.currency})
                    </label>
                    <input
                      type="number"
                      min={1000}
                      value={settingsDraft.minPayoutAmount}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          minPayoutAmount: Number(e.target.value || 50000),
                        })
                      }
                      className="w-full rounded border border-slate-700 bg-[#111827] px-3 py-1.5 font-mono text-xs text-white"
                    />
                  </div>

                  <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1120] p-3.5 text-xs text-slate-200 sm:col-span-2">
                    <span>Aktifkan Settlement Otomatis Transaksi Terverifikasi</span>
                    <input
                      type="checkbox"
                      checked={settingsDraft.autoSettlementEnabled}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          autoSettlementEnabled: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-cyan-400"
                    />
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 font-mono text-[11px] text-slate-400">
                  <span>RPC is_platform_admin: {data?.rpcs.is_platform_admin ? 'AKTIF' : 'BELUM'}</span>
                  <span>
                    RPC record_platform_revenue: {data?.rpcs.record_platform_revenue ? 'AKTIF' : 'FALLBACK ATOMIK'}
                  </span>
                </div>
              </form>
            )}

            {/* Admin Users RBAC List (admin_users) */}
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95">
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-violet-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Otoritas Admin Smart Wallet (admin_users)
                  </h3>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {data?.adminUsers.length || 0} akun
                </span>
              </div>
              <div className="divide-y divide-slate-800/70">
                {(data?.adminUsers || []).length === 0 ? (
                  <div className="px-5 py-8 text-center text-xs text-slate-400">
                    Belum ada data di tabel admin_users.
                  </div>
                ) : (
                  (data?.adminUsers || []).map((a) => (
                    <div key={String(a.id)} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">
                          {String(a.full_name || a.email || 'Admin')}
                        </div>
                        <div className="truncate font-mono text-[11px] text-slate-400">
                          {String(a.email || '—')}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-mono text-[11px] uppercase text-violet-300">
                          {String(a.role || 'admin')}
                        </span>
                        <StatusLabel status={String(a.status || 'active')} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Admin Activity Logs (admin_activity_logs) */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  Log Audit Aktivitas Finansial (admin_activity_logs)
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {data?.adminActivityLogs.length || 0} entri terbaru
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="px-4 py-3 font-medium">Waktu</th>
                    <th className="px-4 py-3 font-medium">Admin</th>
                    <th className="px-4 py-3 font-medium">Aksi</th>
                    <th className="px-4 py-3 font-medium">Tabel Target</th>
                    <th className="px-4 py-3 font-medium">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {(data?.adminActivityLogs || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                        Belum ada aktivitas admin yang tercatat di admin_activity_logs.
                      </td>
                    </tr>
                  ) : (
                    (data?.adminActivityLogs || []).map((log) => (
                      <tr key={String(log.id)} className="hover:bg-slate-800/35">
                        <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-400">
                          {formatDateTime(String(log.created_at || ''))}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-white">{String(log.adminName || 'Admin')}</div>
                          <div className="font-mono text-[10px] text-slate-400">
                            {String(log.adminEmail || '')}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-cyan-300">
                          {String(log.action || '—')}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                          {String(log.target_table || '—')}
                        </td>
                        <td className="px-4 py-3 text-slate-200">{String(log.description || '—')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {/* 14-Table Direct Live Supabase Inspector Launcher */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/95 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Penjelajah Langsung 14 Tabel Supabase
                  </h3>
                  <p className="text-xs text-slate-400">
                    Klik salah satu tabel untuk membaca baris data asli secara langsung (read-only).
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs text-cyan-300">
                {data?.tablesHealth.filter((t) => t.exists).length || 0}/14 aktif
              </span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {(data?.tablesHealth || []).map((t) => (
                <button
                  key={t.table}
                  type="button"
                  onClick={() => void openTableInspector(t.table, 0)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 text-left text-xs transition hover:border-cyan-400/40 hover:bg-slate-800/50"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        t.exists ? 'bg-emerald-400' : 'bg-rose-400'
                      }`}
                    />
                    <span className="truncate font-mono text-[11px] text-slate-100">{t.table}</span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-cyan-300">
                    {t.rowCount.toLocaleString('id-ID')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: CATAT PENDAPATAN LAYANAN BARU                                  */}
      {/* ===================================================================== */}
      {showAddRevenueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleRecordRevenue}
            className="w-full max-w-lg rounded-2xl border border-cyan-500/35 bg-[#0F172A] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Catat Pendapatan Layanan Jivlo</h3>
              <button
                type="button"
                onClick={() => setShowAddRevenueModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Sumber Pendapatan</label>
                <select
                  value={revForm.sourceType}
                  onChange={(e) =>
                    setRevForm({
                      ...revForm,
                      sourceType: e.target.value as typeof revForm.sourceType,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white"
                >
                  <option value="marketplace">Marketplace</option>
                  <option value="mobility">Mobility</option>
                  <option value="advertising">Iklan (Advertising)</option>
                  <option value="platform_commission">Komisi Platform</option>
                  <option value="live_gift">LIVE Gift (Otomatis 70% Host / 30% Jivlo)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Status Settlement</label>
                <select
                  value={revForm.status}
                  onChange={(e) =>
                    setRevForm({ ...revForm, status: e.target.value as 'success' | 'pending' })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white"
                >
                  <option value="success">Settled (Langsung masuk saldo)</option>
                  <option value="pending">Pending Settlement</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Nominal Bruto</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={revForm.grossAmount}
                  onChange={(e) => setRevForm({ ...revForm, grossAmount: e.target.value })}
                  placeholder="Contoh: 250000"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Biaya Provider Pembayaran</label>
                <input
                  type="number"
                  min={0}
                  value={revForm.providerFee}
                  onChange={(e) => setRevForm({ ...revForm, providerFee: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-white"
                />
              </div>

              {revForm.sourceType !== 'live_gift' && (
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Bagian Bersih Jivlo (Kosong = Bruto - Fee)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={revForm.platformShare}
                    onChange={(e) => setRevForm({ ...revForm, platformShare: e.target.value })}
                    placeholder="Otomatis dihitung"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  ID Referensi / Order / Kampanye
                </label>
                <input
                  type="text"
                  value={revForm.sourceId}
                  onChange={(e) => setRevForm({ ...revForm, sourceId: e.target.value })}
                  placeholder="Otomatis jika dikosongkan"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-300">Keterangan Transaksi</label>
                <input
                  type="text"
                  required
                  value={revForm.description}
                  onChange={(e) => setRevForm({ ...revForm, description: e.target.value })}
                  placeholder="Contoh: Komisi Marketplace Order #ORD-991"
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddRevenueModal(false)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busyAction === 'record_revenue'}
                className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
              >
                {busyAction === 'record_revenue' ? 'Menyimpan...' : 'Simpan ke Database'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: KONFIRMASI STATUS PENCAIRAN DANA (SUCCESS/FAILED)              */}
      {/* ===================================================================== */}
      {payoutConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-cyan-500/35 bg-[#0F172A] p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              {payoutConfirmModal.mode === 'success'
                ? 'Konfirmasi Pencairan Dana Berhasil'
                : 'Tandai Pencairan Dana Gagal'}
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              Tujuan: {payoutConfirmModal.payout.bankName} ·{' '}
              {payoutConfirmModal.payout.accountNumber} sebesar{' '}
              <strong className="font-mono text-amber-300">
                {formatAmount(payoutConfirmModal.payout.amount, currency)}
              </strong>
              .
            </p>

            <div className="mt-4 space-y-3">
              {payoutConfirmModal.mode === 'success' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-200">
                    Nomor Referensi / Bukti Transfer Bank (Wajib)
                  </label>
                  <input
                    type="text"
                    required
                    value={payoutConfirmModal.paymentReference}
                    onChange={(e) =>
                      setPayoutConfirmModal({
                        ...payoutConfirmModal,
                        paymentReference: e.target.value,
                      })
                    }
                    placeholder="Contoh: TRF-BCA-20261217-8841"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 font-mono text-xs text-white outline-none focus:border-emerald-400"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Catatan Audit Pencairan
                </label>
                <textarea
                  rows={2}
                  value={payoutConfirmModal.notes}
                  onChange={(e) =>
                    setPayoutConfirmModal({ ...payoutConfirmModal, notes: e.target.value })
                  }
                  placeholder={
                    payoutConfirmModal.mode === 'success'
                      ? 'Transfer terkonfirmasi oleh sistem pembayaran...'
                      : 'Alasan kegagalan transfer / pembatalan...'
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B1120] p-2.5 text-xs text-white outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPayoutConfirmModal(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={
                  busyAction === `payout:${payoutConfirmModal.payout.id}` ||
                  (payoutConfirmModal.mode === 'success' &&
                    payoutConfirmModal.paymentReference.trim().length < 4)
                }
                onClick={() =>
                  void handleAdvancePayout(
                    payoutConfirmModal.payout.id,
                    payoutConfirmModal.mode,
                    payoutConfirmModal.paymentReference.trim(),
                    payoutConfirmModal.notes.trim()
                  )
                }
                className={`rounded-lg px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-50 ${
                  payoutConfirmModal.mode === 'success'
                    ? 'bg-emerald-400 hover:bg-emerald-300'
                    : 'bg-rose-400 hover:bg-rose-300'
                }`}
              >
                {payoutConfirmModal.mode === 'success'
                  ? 'Potong Saldo & Konfirmasi'
                  : 'Tandai Gagal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: DETAIL TRANSAKSI BUKU BESAR                                    */}
      {/* ===================================================================== */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-cyan-500/35 bg-[#0F172A] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-cyan-400" />
                <h3 className="text-base font-bold text-white">Detail Transaksi Smart Wallet</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">ID Transaksi</span>
                <span className="font-mono text-cyan-300">{selectedTx.id}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Tanggal & Waktu</span>
                <span className="font-mono tabular-nums text-white">
                  {formatDateTime(selectedTx.createdAt)}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Sumber Pendapatan</span>
                <span className="font-semibold text-white">{selectedTx.sourceLabel}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Nominal Masuk / Keluar</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    selectedTx.amountOut > 0 ? 'text-amber-300' : 'text-emerald-400'
                  }`}
                >
                  {selectedTx.amountOut > 0
                    ? `- ${formatAmount(selectedTx.amountOut, currency)}`
                    : `+ ${formatAmount(selectedTx.amountIn, currency)}`}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Status</span>
                <StatusLabel status={selectedTx.status} />
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Referensi Pembayaran</span>
                <span className="font-mono text-slate-200">{selectedTx.paymentReference}</span>
              </div>
              {selectedTx.balanceBefore !== null && selectedTx.balanceAfter !== null && (
                <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-2">
                  <span className="text-slate-400">Saldo Sebelum → Sesudah</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {formatAmount(selectedTx.balanceBefore, currency)} →{' '}
                    <strong className="text-cyan-300">
                      {formatAmount(selectedTx.balanceAfter, currency)}
                    </strong>
                  </span>
                </div>
              )}
              <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-3">
                <div className="text-[11px] text-slate-400">Keterangan</div>
                <div className="mt-1 text-slate-100">{selectedTx.description}</div>
              </div>
              {selectedTx.relatedRevenue && (
                <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-3 font-mono text-[11px] text-slate-300">
                  <div>
                    Bruto: {formatAmount(Number(selectedTx.relatedRevenue.gross_amount || 0), currency)} ·
                    Host: {formatAmount(Number(selectedTx.relatedRevenue.host_share || 0), currency)} ·
                    Jivlo: {formatAmount(Number(selectedTx.relatedRevenue.platform_share || 0), currency)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: INSPEKTOR DATA ASLI 14 TABEL SUPABASE (READ-ONLY)              */}
      {/* ===================================================================== */}
      {inspectorTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#0F172A] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-cyan-400" />
                <div>
                  <h3 className="font-mono text-sm font-bold text-white">{inspectorTable}</h3>
                  <p className="text-[11px] text-slate-400">
                    Data asli Supabase (read-only) · Total{' '}
                    {(inspectorData?.totalCount ?? 0).toLocaleString('id-ID')} baris
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectorTable(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {inspectorLoading ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Membaca baris data dari tabel {inspectorTable}...
                </div>
              ) : inspectorError ? (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs text-rose-200">
                  {inspectorError}
                </div>
              ) : !inspectorData || !inspectorData.exists ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Tabel {inspectorTable} belum ditemukan pada skema database Supabase aktif.
                </div>
              ) : inspectorData.rows.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Tabel {inspectorTable} aktif ({inspectorData.columns.length} kolom), namun belum memiliki baris data.
                </div>
              ) : (
                <table className="w-full text-left font-mono text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      {inspectorData.columns.slice(0, 12).map((col) => (
                        <th key={col} className="whitespace-nowrap px-3 py-2 font-medium">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {inspectorData.rows.map((row, idx) => (
                      <tr key={String(row.id ?? idx)} className="hover:bg-slate-800/40">
                        {inspectorData.columns.slice(0, 12).map((col) => (
                          <td
                            key={col}
                            className="max-w-[240px] truncate whitespace-nowrap px-3 py-2 text-slate-200"
                            title={String(row[col] ?? '')}
                          >
                            {formatCellPreview(row[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {inspectorData && inspectorData.totalCount > 25 && (
              <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3 text-xs text-slate-300">
                <span>
                  Menampilkan {inspectorOffset + 1}–
                  {Math.min(inspectorOffset + inspectorData.rows.length, inspectorData.totalCount)}{' '}
                  dari {inspectorData.totalCount.toLocaleString('id-ID')}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={inspectorOffset === 0 || inspectorLoading}
                    onClick={() => void openTableInspector(inspectorTable, Math.max(0, inspectorOffset - 25))}
                    className="rounded border border-slate-700 px-3 py-1 hover:bg-slate-800 disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={inspectorOffset + 25 >= inspectorData.totalCount || inspectorLoading}
                    onClick={() => void openTableInspector(inspectorTable, inspectorOffset + 25)}
                    className="rounded border border-slate-700 px-3 py-1 hover:bg-slate-800 disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

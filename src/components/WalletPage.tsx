import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  ExternalLink,
  Gift,
  Globe,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { findMagicLexGift, findMagicLexGiftInText } from '../data/magicLexGifts';
import { useI18n } from '../i18n';
import { apiFetch, authFetch } from '../lib/api';
import type {
  ActiveAdCampaign,
  AdPackage,
  PaymentConfigResponse,
  PaymentMethodInfo,
  SupportedPaymentMethod,
  TopUpPackage,
  TopupOrderItem,
  UserProfile,
  WalletInfo,
} from '../types/jivlaw';
import { HeaderCoinBalance } from './HeaderCoinBalance';
import { MagicLexGiftIcon } from './MagicLexGiftIcon';

interface WalletPageProps {
  currentUser: UserProfile | null;
  walletBalance?: number | null;
  initialTab?: 'topup' | 'ads' | 'history';
  onWalletBalanceUpdated?: (newBalance: number) => void;
  onRequireAuth: () => void;
  onBack: () => void;
}

const DEFAULT_TOPUP_PACKAGES: TopUpPackage[] = [
  { id: 'coin_100', kind: 'coin_topup', coins: 100, amountUsd: 1, label: '100 Coin', priceLabel: '$1' },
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

const DEFAULT_AD_PACKAGES: AdPackage[] = [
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

const DEFAULT_PAYMENT_METHODS: PaymentMethodInfo[] = [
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

function getSafeCheckoutUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const WalletPage: React.FC<WalletPageProps> = ({
  currentUser,
  walletBalance = null,
  initialTab = 'topup',
  onWalletBalanceUpdated,
  onRequireAuth,
  onBack,
}) => {
  const { t, fmt, formatNumber, formatDate, translateTransaction, translateError } = useI18n();
  const wv2 = t.walletV2;
  const [activeTab, setActiveTab] = useState<'topup' | 'ads' | 'history'>(initialTab);
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [config, setConfig] = useState<PaymentConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedTopupId, setSelectedTopupId] = useState<string>('coin_500');
  const [selectedAdId, setSelectedAdId] = useState<string>('ad_7d');
  const [selectedMethod, setSelectedMethod] = useState<SupportedPaymentMethod>('QRIS');

  const [submitting, setSubmitting] = useState(false);
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<{
    message: string;
    missingEnv?: string[];
  } | null>(null);
  const [checkoutSession, setCheckoutSession] = useState<{
    orderId: string;
    packageLabel: string;
    method: SupportedPaymentMethod;
    gateway: 'midtrans' | 'paypal' | 'lemonsqueezy';
    checkoutUrl: string;
  } | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadWalletAndConfig = useCallback(async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [walletRes, configRes] = await Promise.all([
        apiFetch<WalletInfo>('/api/wallet'),
        apiFetch<PaymentConfigResponse>('/api/payments/config').catch(() => null),
      ]);
      setWallet(walletRes);
      onWalletBalanceUpdated?.(walletRes.coinsBalance);
      if (configRes) setConfig(configRes);
    } catch (err) {
      setErrorBanner({
        message:
          translateError((err as Error).message) ||
          wv2?.walletLoadError ||
          'Gagal memuat dompet Supabase.',
      });
    } finally {
      setLoading(false);
    }
  }, [currentUser, onWalletBalanceUpdated, translateError, wv2?.walletLoadError]);

  useEffect(() => {
    void loadWalletAndConfig();
  }, [loadWalletAndConfig]);

  // Sinkronkan perubahan saldo real-time ke tampilan dompet
  useEffect(() => {
    if (walletBalance === null || !wallet) return;
    if (wallet.coinsBalance !== walletBalance) {
      setWallet((prev) => (prev ? { ...prev, coinsBalance: walletBalance } : prev));
    }
  }, [walletBalance, wallet]);

  const topupPackages = config?.topupPackages || DEFAULT_TOPUP_PACKAGES;
  const adPackages = config?.adPackages || DEFAULT_AD_PACKAGES;
  const paymentMethods = config?.paymentMethods || DEFAULT_PAYMENT_METHODS;
  const internationalMethods = useMemo(
    () => paymentMethods.filter((m) => m.region === 'international'),
    [paymentMethods]
  );
  const indonesiaMethods = useMemo(
    () => paymentMethods.filter((m) => m.region === 'indonesia'),
    [paymentMethods]
  );

  if (!currentUser) {
    return (
      <div className="jivlaw-viewport-shell w-full m-0 p-0 pt-safe pb-safe flex items-stretch sm:items-center justify-center">
        <div className="w-full min-h-full sm:min-h-0 sm:max-w-sm rounded-none sm:rounded-3xl holo-glass sm:holo-border p-6 text-center text-slate-100 flex flex-col items-center justify-center">
          <Coins className="w-10 h-10 text-amber-300 mx-auto" />
          <h2 className="mt-3 font-display text-xl font-bold text-white">{t.wallet.guestTitle}</h2>
          <p className="mt-2 text-xs text-slate-300">{t.wallet.guestSubtitle}</p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="mt-4 w-full min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950"
          >
            {t.wallet.guestBtn}
          </button>
        </div>
      </div>
    );
  }

  const displayedBalance = walletBalance ?? wallet?.coinsBalance ?? 0;

  const localizeBadge = (badge?: string) => {
    if (!badge) return badge;
    if (badge === 'Populer') return wv2?.badgePopular || badge;
    if (badge === 'Hemat') return wv2?.badgeValue || badge;
    if (badge === 'Terbaik') return wv2?.badgeBest || badge;
    return badge;
  };

  const localizePackageLabel = (pkg: { coins: number; label: string; durationDays?: number }) => {
    if (pkg.durationDays) {
      return fmt(wv2?.adDurationDays || 'Iklan {days} Hari', { days: pkg.durationDays });
    }
    if (pkg.coins > 0) {
      return `${formatNumber(pkg.coins)} ${wv2?.coinUnit || t.common.coinUnit || 'Coin'}`;
    }
    return pkg.label;
  };

  const localizeAdDescription = (pkg: AdPackage) => {
    if (pkg.durationDays === 7) {
      return wv2?.ad7dDesc || pkg.description;
    }
    if (pkg.durationDays === 30) {
      return wv2?.ad30dDesc || pkg.description;
    }
    return pkg.description;
  };

  const handleCreateOrder = async (packageId: string, packageLabel: string) => {
    if (submitting) return;
    setSubmitting(true);
    setErrorBanner(null);
    setStatusNotice(null);
    setCheckoutSession(null);

    try {
      const res = await authFetch('/api/payments/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId,
          paymentMethod: selectedMethod,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        missingEnv?: string[];
        checkoutUrl?: string;
        gateway?: 'midtrans' | 'paypal' | 'lemonsqueezy';
        order?: TopupOrderItem;
      };

      // Selalu muat ulang daftar pesanan agar status PENDING terbaru langsung tampak
      void loadWalletAndConfig();

      if (!res.ok || !data.ok) {
        setErrorBanner({
          message:
            (data.error ? translateError(data.error) : '') ||
            fmt(wv2?.orderProcessFailed || 'Gagal memproses transaksi ({status}).', {
              status: res.status,
            }),
          missingEnv: Array.isArray(data.missingEnv) ? data.missingEnv : undefined,
        });
        return;
      }

      const safeUrl = getSafeCheckoutUrl(data.checkoutUrl);
      if (safeUrl && data.order) {
        setCheckoutSession({
          orderId: data.order.id,
          packageLabel,
          method: selectedMethod,
          gateway: data.gateway || 'midtrans',
          checkoutUrl: safeUrl,
        });
        setStatusNotice(
          fmt(
            wv2?.orderPendingGatewayNotice ||
              'Pesanan {label} disimpan sebagai PENDING. Selesaikan pembayaran di gateway untuk verifikasi otomatis.',
            { label: packageLabel }
          )
        );
      } else {
        setStatusNotice(
          fmt(
            wv2?.orderSavedWaitingNotice ||
              'Pesanan {label} ({status}) tersimpan. Menunggu verifikasi pembayaran gateway.',
            { label: packageLabel, status: data.order?.status || 'PENDING' }
          )
        );
      }
    } catch (err) {
      setErrorBanner({
        message:
          translateError((err as Error).message) ||
          wv2?.networkOrderError ||
          'Terjadi gangguan jaringan saat membuat pesanan.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOrderStatus = async (orderId: string) => {
    if (checkingOrderId) return;
    setCheckingOrderId(orderId);
    setErrorBanner(null);
    try {
      const res = await apiFetch<{
        ok: boolean;
        order?: TopupOrderItem;
        newBalance?: number;
      }>(`/api/payments/orders/${encodeURIComponent(orderId)}/status`);
      if (typeof res.newBalance === 'number') {
        onWalletBalanceUpdated?.(res.newBalance);
      }
      await loadWalletAndConfig();
      const st = String(res.order?.status || 'PENDING').toUpperCase();
      setStatusNotice(
        st === 'PAID'
          ? wv2?.orderPaidVerifiedNotice ||
              'Pembayaran terverifikasi (PAID)! Saldo/layanan Anda telah diperbarui.'
          : st === 'FAILED'
            ? wv2?.orderFailedNotice || 'Transaksi pembayaran gagal atau kedaluwarsa (FAILED).'
            : wv2?.orderStillPendingNotice ||
              'Status pesanan masih PENDING di gateway pembayaran.'
      );
    } catch (err) {
      setErrorBanner({
        message:
          translateError((err as Error).message) ||
          wv2?.statusCheckFailed ||
          'Gagal memeriksa status pesanan.',
      });
    } finally {
      setCheckingOrderId(null);
    }
  };

  const selectedTopupPkg =
    topupPackages.find((p) => p.id === selectedTopupId) || topupPackages[0];
  const selectedAdPkg = adPackages.find((p) => p.id === selectedAdId) || adPackages[0];
  const activeAds: ActiveAdCampaign[] = (wallet?.activeAds || []).filter((a) => a.isActive);
  const orders: TopupOrderItem[] = wallet?.orders || [];

  return (
    <div className="jivlaw-viewport-shell w-full m-0 p-0 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="shrink-0 pt-safe px-3 py-2.5 border-b border-white/10 bg-transparent jivlaw-transparent-bar flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.wallet.backAria}
          className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white inline-flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.common.back}</span>
        </button>

        <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
          {wv2?.headerCoinAdsTitle || 'Top Up Coin & Iklan'}
        </h1>

        <HeaderCoinBalance
          balance={displayedBalance}
          isAuthenticated={Boolean(currentUser)}
          onClick={() => setActiveTab('topup')}
          variant="surface"
        />
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-12 pb-safe">
        <div className="max-w-3xl mx-auto px-0 pt-0 space-y-0 jivlaw-unified-list">
          {/* Saldo Card */}
          <section className="rounded-3xl holo-glass holo-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-cyan-200 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{wv2?.supabaseBalanceLabel || 'Saldo Coin Supabase Real-Time'}</span>
              </div>
              <p className="mt-1 font-display text-4xl font-bold text-white tabular-nums">
                {loading && wallet === null ? '...' : formatNumber(displayedBalance)}{' '}
                <span className="text-lg font-semibold text-amber-300">
                  {wv2?.coinUnit || t.common.coinUnit || 'Coin'}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-300">
                {wv2?.supabaseBalanceNote ||
                  'Saldo hanya bertambah setelah pembayaran terverifikasi resmi oleh gateway & server.'}
              </p>
              {wallet && wallet.liveEarningsCoins > 0 && (
                <p className="mt-1.5 text-xs font-semibold text-emerald-300 tabular-nums">
                  Penerimaan Kreator (LIVE Gift): +{formatNumber(wallet.liveEarningsCoins)}{' '}
                  {wv2?.coinUnit || t.common.coinUnit || 'Coin'}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => void loadWalletAndConfig()}
              disabled={loading}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{wv2?.refreshBalanceBtn || 'Segarkan Saldo'}</span>
            </button>
          </section>

          {/* Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl holo-glass border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('topup')}
              className={`min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                activeTab === 'topup' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>{wv2?.tabTopUpCoin || 'Top Up Coin'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ads')}
              className={`min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                activeTab === 'ads' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Megaphone className="w-4 h-4" />
              <span>{wv2?.tabPlaceAd || 'Pasang Iklan'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                activeTab === 'history' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{wv2?.tabHistory || 'Riwayat'}</span>
            </button>
          </div>

          {/* Alerts / Checkout Action Card */}
          {errorBanner && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/15 p-4 text-xs text-amber-100 space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">{errorBanner.message}</p>
                  {errorBanner.missingEnv && errorBanner.missingEnv.length > 0 && (
                    <p className="text-[11px] text-amber-200/90 font-mono">
                      {fmt(
                        wv2?.requiredServerEnv || 'Kredensial server yang diperlukan: {env}',
                        { env: errorBanner.missingEnv.join(', ') }
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {statusNotice && !errorBanner && (
            <div className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 p-4 text-xs text-cyan-100 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
              <p>{statusNotice}</p>
            </div>
          )}

          {checkoutSession && (
            <div className="rounded-3xl holo-glass holo-border p-4 space-y-3 border border-cyan-300/50">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-cyan-200">
                    {wv2?.checkoutReadyTitle || 'Checkout Siap Diproses'}
                  </p>
                  <p className="text-sm font-bold text-white">
                    {checkoutSession.packageLabel} · {checkoutSession.method}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-amber-300">PENDING</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={checkoutSession.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2"
                >
                  <span>
                    {fmt(wv2?.continuePaymentBtn || 'Lanjutkan Pembayaran ({method})', {
                      method: checkoutSession.method,
                    })}
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                {checkoutSession.gateway === 'midtrans' && (
                  <button
                    type="button"
                    disabled={checkingOrderId === checkoutSession.orderId}
                    onClick={() => void handleCheckOrderStatus(checkoutSession.orderId)}
                    className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center justify-center gap-2"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${
                        checkingOrderId === checkoutSession.orderId ? 'animate-spin' : ''
                      }`}
                    />
                    <span>{wv2?.checkPaymentStatusBtn || 'Cek Status Pembayaran'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 1: TOP UP COIN */}
          {activeTab === 'topup' && (
            <div className="space-y-4">
              <section className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">
                    {wv2?.step1ChooseCoinPkg || '1. Pilih Paket Coin'}
                  </h2>
                  <span className="text-xs text-cyan-200">
                    {wv2?.usdIdrGatewayLabel || 'USD / IDR via Gateway'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {topupPackages.map((pkg) => {
                    const selected = selectedTopupPkg.id === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedTopupId(pkg.id)}
                        className={`min-h-[96px] rounded-2xl p-3.5 text-start border transition flex flex-col justify-between ${
                          selected
                            ? 'bg-gradient-to-br from-cyan-400/25 via-purple-500/20 to-pink-500/25 border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)]'
                            : 'bg-white/5 hover:bg-white/10 border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white tabular-nums">
                            <Coins className="w-4 h-4 text-amber-300 shrink-0" />
                            {localizePackageLabel(pkg)}
                          </span>
                          {pkg.badge && (
                            <span className="text-[10px] font-bold text-cyan-200">
                              {localizeBadge(pkg.badge)}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex items-baseline justify-between">
                          <span className="font-display text-xl font-bold text-cyan-200 tabular-nums">
                            {pkg.priceLabel}
                          </span>
                          <span className="text-[11px] text-slate-300 tabular-nums">
                            ~Rp {formatNumber(pkg.amountUsd * 16000)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <PaymentMethodSelector
                internationalMethods={internationalMethods}
                indonesiaMethods={indonesiaMethods}
                selectedMethod={selectedMethod}
                onSelect={setSelectedMethod}
              />

              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  void handleCreateOrder(selectedTopupPkg.id, localizePackageLabel(selectedTopupPkg))
                }
                className="w-full min-h-[50px] rounded-2xl crystal-btn text-sm font-extrabold text-slate-950 inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <CreditCard className="w-4 h-4" />
                <span>
                  {submitting
                    ? wv2?.processingOrderBtn || 'Memproses Pesanan...'
                    : fmt(wv2?.buyPackageBtn || 'Beli {label} ({price}) via {method}', {
                        label: localizePackageLabel(selectedTopupPkg),
                        price: selectedTopupPkg.priceLabel,
                        method: selectedMethod,
                      })}
                </span>
              </button>
            </div>
          )}

          {/* TAB 2: PASANG IKLAN */}
          {activeTab === 'ads' && (
            <div className="space-y-4">
              {activeAds.length > 0 && (
                <section className="rounded-3xl holo-glass border border-emerald-400/35 bg-emerald-500/10 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
                    <Sparkles className="w-4 h-4" />
                    <span>{wv2?.activeAdCampaignsTitle || 'Kampanye Iklan Aktif Anda'}</span>
                  </div>
                  {activeAds.map((ad) => (
                    <div
                      key={ad.orderId}
                      className="rounded-2xl bg-slate-950/45 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">
                          {fmt(wv2?.adDurationDays || 'Iklan {days} Hari', {
                            days: ad.durationDays,
                          })}
                        </p>
                        <p className="text-[11px] text-slate-300">
                          {fmt(wv2?.validUntilDate || 'Berlaku hingga {date} · {method}', {
                            date: formatDate(ad.expiresAt),
                            method: ad.paymentMethod,
                          })}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-emerald-300 tabular-nums shrink-0">
                        {fmt(wv2?.remainingDaysLabel || 'Sisa {days} hari', {
                          days: ad.remainingDays,
                        })}
                      </span>
                    </div>
                  ))}
                </section>
              )}

              <section className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    {wv2?.step1ChooseAdPkg || '1. Pilih Paket Pasang Iklan'}
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {wv2?.adDurationOnlyNote ||
                      'Pembayaran iklan mengaktifkan durasi promosi dan tidak menambahkan Coin ke saldo dompet.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {adPackages.map((pkg) => {
                    const selected = selectedAdPkg.id === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedAdId(pkg.id)}
                        className={`min-h-[112px] rounded-2xl p-4 text-start border transition flex flex-col justify-between ${
                          selected
                            ? 'bg-gradient-to-br from-cyan-400/25 via-purple-500/20 to-pink-500/25 border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)]'
                            : 'bg-white/5 hover:bg-white/10 border-white/10'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white">
                              {localizePackageLabel(pkg)}
                            </span>
                            <span className="font-display text-lg font-bold text-cyan-200 tabular-nums">
                              {pkg.priceLabel}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                            {localizeAdDescription(pkg)}
                          </p>
                        </div>
                        <p className="mt-2 text-[11px] text-cyan-200/90 tabular-nums">
                          {fmt(wv2?.activeDurationDays || 'Durasi aktif {days} hari', {
                            days: pkg.durationDays,
                          })}{' '}
                          · ~Rp {formatNumber(pkg.amountUsd * 16000)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              <PaymentMethodSelector
                internationalMethods={internationalMethods}
                indonesiaMethods={indonesiaMethods}
                selectedMethod={selectedMethod}
                onSelect={setSelectedMethod}
              />

              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  void handleCreateOrder(selectedAdPkg.id, localizePackageLabel(selectedAdPkg))
                }
                className="w-full min-h-[50px] rounded-2xl crystal-btn text-sm font-extrabold text-slate-950 inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Megaphone className="w-4 h-4" />
                <span>
                  {submitting
                    ? wv2?.processingAdOrderBtn || 'Memproses Pesanan Iklan...'
                    : fmt(wv2?.placeAdBtn || 'Pasang {label} ({price}) via {method}', {
                        label: localizePackageLabel(selectedAdPkg),
                        price: selectedAdPkg.priceLabel,
                        method: selectedMethod,
                      })}
                </span>
              </button>
            </div>
          )}

          {/* TAB 3: RIWAYAT TRANSAKSI & PESANAN */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              {/* Orders (topup_orders) */}
              <section className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">
                  {wv2?.paymentOrderStatusTitle || 'Status Pesanan Pembayaran'}
                </h2>
                {orders.length === 0 ? (
                  <p className="text-xs text-slate-300 py-4 text-center">
                    {wv2?.noTopupOrAdOrders ||
                      'Belum ada pesanan Top Up atau Iklan di topup_orders.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {orders.map((o) => {
                      const statusUpper = String(o.status || 'PENDING').toUpperCase();
                      const isPending = statusUpper === 'PENDING';
                      const isPaid = statusUpper === 'PAID';
                      const isMidtrans = ['Midtrans', 'QRIS', 'Virtual Account', 'DANA', 'OVO'].includes(
                        o.payment_method
                      );
                      return (
                        <div
                          key={o.id}
                          className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">
                              {o.coins > 0
                                ? fmt(wv2?.topUpCoinsTitle || 'Top Up {coins} Coin', {
                                    coins: formatNumber(o.coins),
                                  })
                                : fmt(wv2?.placeAdDaysTitle || 'Pasang Iklan ({days} Hari)', {
                                    days: o.durationDays || 7,
                                  })}{' '}
                              · ${o.amount}
                            </p>
                            <p className="text-[11px] text-slate-300 mt-0.5">
                              {o.payment_method}
                              {o.created_at ? ` · ${formatDate(o.created_at)}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isPending && isMidtrans && (
                              <button
                                type="button"
                                disabled={checkingOrderId === o.id}
                                onClick={() => void handleCheckOrderStatus(o.id)}
                                className="min-h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-cyan-200"
                              >
                                {checkingOrderId === o.id
                                  ? wv2?.checkingShortBtn || '...'
                                  : wv2?.checkPaymentStatusBtn || 'Cek Status'}
                              </button>
                            )}
                            <span
                              className={`text-xs font-mono font-bold ${
                                isPaid
                                  ? 'text-emerald-300'
                                  : isPending
                                    ? 'text-amber-300'
                                    : 'text-rose-300'
                              }`}
                            >
                              {statusUpper}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Coin Ledger (transaksi_koin) */}
              <section className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">
                  {wv2?.coinLedgerTitle || 'Riwayat Mutasi Coin'}
                </h2>
                {!wallet || wallet.transactions.length === 0 ? (
                  <p className="text-xs text-slate-300 py-4 text-center">{t.wallet.historyEmpty}</p>
                ) : (
                  <div className="space-y-2.5">
                    {wallet.transactions.map((tx) => {
                      const catalogTxGift =
                        (tx.giftCode ? findMagicLexGift(tx.giftCode) : undefined) ||
                        findMagicLexGiftInText(tx.description);
                      const isCreatorReceipt =
                        tx.type === 'GIFT_RECEIVED' || tx.type === 'gift_received';
                      return (
                        <div
                          key={tx.id}
                          className="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {catalogTxGift ? (
                              <MagicLexGiftIcon
                                visualKey={catalogTxGift.visualKey}
                                imageUrl={catalogTxGift.imageUrl}
                                alt={catalogTxGift.name}
                                size="sm"
                                className="shrink-0"
                              />
                            ) : (
                              <Gift className="w-4 h-4 text-cyan-300 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-white truncate">
                                {translateTransaction(tx.description)}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {isCreatorReceipt ? 'Penerimaan Kreator' : tx.type} ·{' '}
                                {formatDate(tx.createdAt)}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                              tx.amountCoins >= 0 ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {tx.amountCoins >= 0
                              ? `+${formatNumber(tx.amountCoins)}`
                              : formatNumber(tx.amountCoins)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface PaymentMethodSelectorProps {
  internationalMethods: PaymentMethodInfo[];
  indonesiaMethods: PaymentMethodInfo[];
  selectedMethod: SupportedPaymentMethod;
  onSelect: (method: SupportedPaymentMethod) => void;
}

const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  internationalMethods,
  indonesiaMethods,
  selectedMethod,
  onSelect,
}) => {
  const { t } = useI18n();
  const wv2 = t.walletV2;

  const localizeMethodSubtitle = (m: PaymentMethodInfo) => {
    if (m.id === 'Lemon Squeezy') return wv2?.methodSubLemonSqueezy || m.subtitle;
    if (m.id === 'PayPal') return wv2?.methodSubPayPal || m.subtitle;
    if (m.id === 'Midtrans') return wv2?.methodSubMidtrans || m.subtitle;
    if (m.id === 'QRIS') return wv2?.methodSubQris || m.subtitle;
    if (m.id === 'Virtual Account') return wv2?.methodSubVaShort || wv2?.methodSubVa || m.subtitle;
    if (m.id === 'DANA') return wv2?.methodSubDana || m.subtitle;
    if (m.id === 'OVO') return wv2?.methodSubOvo || m.subtitle;
    return m.subtitle;
  };

  return (
    <section className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-4">
      <h2 className="text-sm font-bold text-white">
        {wv2?.step2PaymentTitle || '2. Pilih Metode Pembayaran'}
      </h2>

      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
          <Globe className="w-3.5 h-3.5" />
          <span>{wv2?.internationalLabel || 'Internasional'}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {internationalMethods.map((m) => {
            const active = selectedMethod === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelect(m.id)}
                className={`min-h-[54px] rounded-2xl p-3 text-start border transition ${
                  active
                    ? 'bg-cyan-400/20 border-cyan-300 text-white'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                }`}
              >
                <p className="text-xs font-bold text-white">{m.label}</p>
                <p className="text-[11px] text-slate-300 mt-0.5">{localizeMethodSubtitle(m)}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-fuchsia-200">
          <CreditCard className="w-3.5 h-3.5" />
          <span>{wv2?.indonesiaLabel || 'Indonesia'}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {indonesiaMethods.map((m) => {
            const active = selectedMethod === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelect(m.id)}
                className={`min-h-[54px] rounded-2xl p-3 text-start border transition ${
                  active
                    ? 'bg-cyan-400/20 border-cyan-300 text-white'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                }`}
              >
                <p className="text-xs font-bold text-white">{m.label}</p>
                <p className="text-[11px] text-slate-300 mt-0.5">{localizeMethodSubtitle(m)}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

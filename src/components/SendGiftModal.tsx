import React, { useEffect, useState } from 'react';
import { AlertCircle, Coins, Gift, Minus, Plus, Send, X } from 'lucide-react';
import { findMagicLexGift } from '../data/magicLexGifts';
import { useI18n } from '../i18n';
import { ApiError, apiFetch } from '../lib/api';
import { fetchStarGiftsDirect } from '../lib/supabase';
import type { StarGiftItem, UserProfile } from '../types/jivlaw';
import { unlockGiftAudio } from '../utils/giftSoundEngine';
import { inferGiftVisualAndCategory } from './LiveGiftStageOverlay';
import { MagicLexGiftIcon } from './MagicLexGiftIcon';

interface SendGiftModalProps {
  isOpen: boolean;
  currentUser: UserProfile | null;
  walletBalance: number | null;
  receiver: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
  };
  onClose: () => void;
  onRequireAuth: () => void;
  onOpenTopUp: () => void;
  onWalletBalanceUpdated: (newBalance: number) => void;
  onGiftSent?: (payload: { gift: StarGiftItem; quantity: number; totalCoins: number }) => void;
}

export const SendGiftModal: React.FC<SendGiftModalProps> = ({
  isOpen,
  currentUser,
  walletBalance,
  receiver,
  onClose,
  onRequireAuth,
  onOpenTopUp,
  onWalletBalanceUpdated,
  onGiftSent,
}) => {
  const { t, fmt, formatNumber, translateGiftName, translateError } = useI18n();
  const [gifts, setGifts] = useState<StarGiftItem[]>([]);
  const [loadingGifts, setLoadingGifts] = useState(true);
  const [selectedGiftId, setSelectedGiftId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [sending, setSending] = useState(false);
  const [showSendConfirm, setShowSendConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showInsufficientPopup, setShowInsufficientPopup] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setShowSendConfirm(false);
      return;
    }
    let active = true;
    setLoadingGifts(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowSendConfirm(false);
    setShowInsufficientPopup(false);

    const filterValidCatalogGifts = (rawList: StarGiftItem[]): StarGiftItem[] =>
      rawList
        .map((sg) => {
          const matched = findMagicLexGift(sg.nama);
          if (!matched || !matched.imageUrl || Number(sg.harga_coin) !== matched.coins) {
            return null;
          }
          return {
            ...sg,
            icon: matched.imageUrl,
          };
        })
        .filter((item): item is StarGiftItem => Boolean(item));

    apiFetch<{ ok: boolean; gifts: StarGiftItem[] }>('/api/gifts')
      .then(async (res) => {
        if (!active) return;
        const rawList =
          Array.isArray(res.gifts) && res.gifts.length > 0
            ? res.gifts
            : await fetchStarGiftsDirect();
        if (!active) return;
        const list = filterValidCatalogGifts(rawList);
        setGifts(list);
        if (list.length > 0) {
          setSelectedGiftId((prev) => (list.some((g) => g.id === prev) ? prev : list[0].id));
        }
      })
      .catch(async () => {
        const direct = await fetchStarGiftsDirect();
        if (!active) return;
        const list = filterValidCatalogGifts(direct);
        setGifts(list);
        if (list.length > 0) {
          setSelectedGiftId(list[0].id);
        }
      })
      .finally(() => {
        if (active) setLoadingGifts(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedGift = gifts.find((g) => g.id === selectedGiftId) || gifts[0] || null;
  const totalCost = selectedGift ? selectedGift.harga_coin * quantity : 0;

  const handleRequestSend = () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!selectedGift || sending) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    if (walletBalance !== null && walletBalance < totalCost) {
      setShowInsufficientPopup(true);
      return;
    }

    setShowSendConfirm(true);
  };

  const handleConfirmSend = async () => {
    if (!currentUser || !selectedGift || sending) return;
    unlockGiftAudio();
    setShowSendConfirm(false);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (walletBalance !== null && walletBalance < totalCost) {
      setShowInsufficientPopup(true);
      return;
    }

    setSending(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        gift: StarGiftItem;
        quantity: number;
        totalCoins: number;
        balance: number;
      }>('/api/gifts/send', {
        method: 'POST',
        body: JSON.stringify({
          giftId: selectedGift.id,
          receiverId: receiver.id,
          receiverUsername: receiver.username,
          quantity,
        }),
      });
      onWalletBalanceUpdated(res.balance);
      onGiftSent?.({
        gift: res.gift,
        quantity: res.quantity,
        totalCoins: res.totalCoins,
      });
      setSuccessMsg(
        fmt(
          t.sendGift?.sentSuccessNotice ||
            'Berhasil mengirim {qty}× {name} ke @{username}',
          {
            qty: res.quantity,
            name: translateGiftName(res.gift.nama, res.gift.nama),
            username: receiver.username,
          }
        )
      );
      window.setTimeout(() => {
        onClose();
      }, 1100);
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.status === 402 || err.code === 'INSUFFICIENT_BALANCE')
      ) {
        setShowInsufficientPopup(true);
      } else {
        setErrorMsg(
          translateError(
            (err as Error).message || t.sendGift?.sendFailedFallback || 'Gagal mengirim hadiah.'
          )
        );
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl holo-glass holo-border bg-slate-950/90 text-white p-5 pb-safe space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-cyan-400/15 border border-cyan-300/35 flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-white truncate">
                {t.sendGift?.title || 'Kirim Hadiah'}
              </h3>
              <p className="text-xs text-cyan-200 truncate">
                {fmt(t.sendGift?.toRecipientLine || 'Untuk {name} · @{username}', {
                  name: receiver.displayName,
                  username: receiver.username,
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.sendGift?.closeAria || 'Tutup modal hadiah'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-xs text-slate-300">
              {t.sendGift?.balanceLabel || 'Saldo Anda'}
            </span>
            <span className="text-sm font-bold text-white tabular-nums">
              {currentUser
                ? walletBalance === null
                  ? '...'
                  : `${formatNumber(walletBalance)} ${t.common.coinUnit || 'Coin'}`
                : t.sendGift?.notSignedInLabel || 'Belum masuk'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTopUp();
            }}
            className="min-h-[36px] px-3 rounded-xl bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-300/40 text-xs font-semibold text-cyan-200 whitespace-nowrap"
          >
            {t.common.topUpCoinJivLaw || 'Top Up Coin'}
          </button>
        </div>

        {loadingGifts ? (
          <div className="py-10 text-center text-xs text-slate-300">
            {t.live.loadingGiftCatalog ||
              t.sendGift?.loadingGifts ||
              'Memuat katalog hadiah dari Supabase...'}
          </div>
        ) : gifts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-300">
            {t.sendGift?.emptyCatalog || 'Belum ada item hadiah aktif di tabel star_gifts.'}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-x-2 gap-y-3 max-h-56 overflow-y-auto pr-0.5 bg-transparent">
            {gifts.map((gift) => {
              const selected = selectedGift?.id === gift.id;
              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => setSelectedGiftId(gift.id)}
                  className="min-h-[96px] p-1 flex flex-col items-center justify-start text-center bg-transparent border-0 shadow-none rounded-none transition active:scale-95"
                >
                  <MagicLexGiftIcon
                    visualKey={inferGiftVisualAndCategory(gift.nama, gift.nama).visualKey}
                    imageUrl={gift.icon || undefined}
                    alt={translateGiftName(gift.nama, gift.nama)}
                    size="md"
                    plain
                    className={selected ? 'scale-110 transition-transform' : ''}
                  />
                  <span
                    className={`mt-1.5 text-[11px] font-medium line-clamp-1 ${
                      selected
                        ? 'text-cyan-300 font-bold underline decoration-cyan-300 underline-offset-4'
                        : 'text-white/95'
                    }`}
                  >
                    {translateGiftName(gift.nama, gift.nama)}
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-amber-300 tabular-nums">
                    {formatNumber(gift.harga_coin)} ★
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-3.5 py-2.5 text-xs text-rose-100">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3.5 py-2.5 text-xs text-emerald-100">
            {successMsg}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 border border-white/15 p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label={t.sendGift?.decreaseQtyAria || 'Kurangi jumlah'}
              className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-white/10 flex items-center justify-center text-white"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-bold tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              aria-label={t.sendGift?.increaseQtyAria || 'Tambah jumlah'}
              className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-white/10 flex items-center justify-center text-white"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={!selectedGift || sending}
            onClick={handleRequestSend}
            className="flex-1 min-h-[46px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span className="tabular-nums">
              {sending
                ? t.sendGift?.sendingBtn || 'Mengirim...'
                : selectedGift
                  ? fmt(t.sendGift?.sendGiftCoinsBtn || 'Kirim Hadiah · {coins} Coin', {
                      coins: formatNumber(totalCost),
                    })
                  : t.sendGift?.selectGiftBtn || 'Pilih Hadiah'}
            </span>
          </button>
        </div>
      </div>

      {showSendConfirm && selectedGift && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setShowSendConfirm(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl holo-glass holo-border bg-slate-900/95 p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-20 h-20 flex items-center justify-center bg-transparent">
              <MagicLexGiftIcon
                visualKey={inferGiftVisualAndCategory(selectedGift.nama, selectedGift.nama).visualKey}
                imageUrl={selectedGift.icon || undefined}
                alt={translateGiftName(selectedGift.nama, selectedGift.nama)}
                size="lg"
                plain
              />
            </div>
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-white">
                Konfirmasi Pengiriman Hadiah
              </h4>
              <p className="text-xs font-semibold text-amber-200">
                {quantity}× {translateGiftName(selectedGift.nama, selectedGift.nama)} → @{receiver.username}
              </p>
              <p className="text-xs text-slate-300 tabular-nums">
                Saldo sebesar{' '}
                <span className="font-bold text-amber-300">{formatNumber(totalCost)} Star Coin</span>{' '}
                akan dipotong setelah Anda mengonfirmasi.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowSendConfirm(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() => void handleConfirmSend()}
                className="flex-1 min-h-[44px] rounded-xl crystal-btn text-xs font-bold text-slate-950 disabled:opacity-50"
              >
                Konfirmasi & Kirim
              </button>
            </div>
          </div>
        </div>
      )}

      {showInsufficientPopup && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setShowInsufficientPopup(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl holo-glass holo-border bg-slate-900/95 p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6 text-amber-300" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-display text-base font-bold text-white">
                {t.sendGift?.insufficientTitle ||
                  t.live.insufficientCoinsPopupTitle ||
                  'Saldo tidak cukup, Top Up dulu'}
              </h4>
              <p className="text-xs text-slate-300 tabular-nums">
                {fmt(
                  t.sendGift?.insufficientDesc ||
                    t.live.insufficientCoinsPopupDesc ||
                    'Diperlukan {required} Coin, saldo Anda saat ini {balance} Coin.',
                  {
                    required: formatNumber(totalCost),
                    balance: formatNumber(walletBalance ?? 0),
                  }
                )}
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowInsufficientPopup(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
              >
                {t.common.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInsufficientPopup(false);
                  onClose();
                  onOpenTopUp();
                }}
                className="flex-1 min-h-[44px] rounded-xl crystal-btn text-xs font-bold text-slate-950"
              >
                {t.live.topUpCoinBtn || t.common.topUpCoinJivLaw || 'Top Up Coin'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

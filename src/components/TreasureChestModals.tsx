import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Crown,
  Gift,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { TREASURE_CHEST_DESIGN_OPTIONS } from '../data/magicLexGifts';
import type {
  TreasureChestAuditEntry,
  TreasureChestDesignId,
  TreasureChestRecord,
} from '../types/jivlaw';
import { JivloAuroraStarIcon } from './JivloAuroraStarIcon';
import { TreasureChestArt } from './TreasureChestArt';

function formatCountdownMs(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatStars(value: number): string {
  return Math.max(0, Math.floor(value)).toLocaleString('id-ID');
}

interface TreasureChestStageModalProps {
  open: boolean;
  chest: TreasureChestRecord | null;
  remainingMs: number;
  isOpeningBurst: boolean;
  currentUserId?: string | null;
  isHost: boolean;
  isSimulation?: boolean;
  myTapCount?: number;
  historyChests?: TreasureChestRecord[];
  joining?: boolean;
  unlocking?: boolean;
  claimingRemaining?: boolean;
  cancelling?: boolean;
  onJoin: (chestId: string) => void;
  onUnlockChest?: (chestId: string) => void;
  onClaimRemaining?: (chestId: string) => void;
  onTapTimer?: (chestId: string) => void;
  onCancel: (chestId: string) => void;
  onFastForwardSimulation?: (chestId: string) => void;
  onClose: () => void;
}

export const TreasureChestStageModal: React.FC<TreasureChestStageModalProps> = ({
  open,
  chest,
  remainingMs,
  isOpeningBurst,
  currentUserId,
  isHost,
  isSimulation = false,
  myTapCount,
  joining = false,
  unlocking = false,
  claimingRemaining = false,
  cancelling = false,
  onJoin,
  onUnlockChest,
  onClaimRemaining,
  onTapTimer,
  onCancel,
  onFastForwardSimulation,
  onClose,
}) => {
  const [tapAnimKey, setTapAnimKey] = useState(0);
  const [tapWaves, setTapWaves] = useState<{ id: number }[]>([]);
  const tapWaveSeqRef = useRef(0);
  const waveTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const tid of waveTimersRef.current) {
        window.clearTimeout(tid);
      }
      waveTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setTapWaves([]);
    }
  }, [open]);

  // Sort winners neutrally by userId so display order never exposes secret tap-count rankings
  const neutralWinners = useMemo(() => {
    if (!chest) return [];
    return [...(chest.winners || [])]
      .filter((w) => w.starsWon > 0)
      .sort((a, b) => a.userId.localeCompare(b.userId));
  }, [chest]);

  if (!open || !chest) return null;

  const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const isFinalShake = false;
  const isCreator = Boolean(currentUserId && chest.creatorId === currentUserId);
  const canTapTimer = Boolean(chest.status === 'active' && remainingMs > 0);
  const canUnlockWithTimer = Boolean(
    chest.status === 'active' && remainingMs <= 0 && !unlocking
  );
  const isTimerInteractive = canTapTimer || canUnlockWithTimer;
  const canCancel = Boolean(
    chest.status === 'active' && remainingSec > 0 && (isCreator || isHost)
  );
  const myWin =
    chest.myWin ||
    (currentUserId ? neutralWinners.find((w) => w.userId === currentUserId) || null : null);

  const remainingChestStars =
    chest.status === 'cancelled'
      ? 0
      : typeof chest.remainingStars === 'number'
      ? Math.max(0, Math.floor(chest.remainingStars))
      : Math.max(0, Math.floor(chest.budgetStars) - Math.floor(chest.totalDistributedStars || 0));
  const canClaimRemaining = Boolean(
    chest.status === 'opened' &&
      remainingChestStars > 0 &&
      !myWin &&
      !(isCreator && !isSimulation) &&
      onClaimRemaining
  );

  const stageTimerLabel =
    chest.status === 'opened'
      ? 'Dibuka!'
      : chest.status === 'drawing'
      ? 'Mengundi...'
      : chest.status === 'cancelled'
      ? 'Batal'
      : formatCountdownMs(remainingMs);

  const handleTimerTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!isTimerInteractive) return;

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(14);
      } catch {
        // Haptic not permitted or unsupported
      }
    }

    setTapAnimKey((prev) => prev + 1);
    const waveId = ++tapWaveSeqRef.current;
    setTapWaves((prev) => [...prev.slice(-3), { id: waveId }]);
    const tid = window.setTimeout(() => {
      setTapWaves((prev) => prev.filter((w) => w.id !== waveId));
      waveTimersRef.current = waveTimersRef.current.filter((id) => id !== tid);
    }, 430);
    waveTimersRef.current.push(tid);

    if (canUnlockWithTimer) {
      onUnlockChest?.(chest.id);
      return;
    }

    onTapTimer?.(chest.id);
  };

  return (
    <>
      {/* Tap outside transparently over LIVE video to dismiss */}
      <div
        data-no-tap
        aria-hidden="true"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="fixed inset-0 z-40 bg-transparent"
      />

      {/* Bottom-Center Transparent Floating Stage slightly above bottom LIVE controls */}
      <div
        data-no-tap
        data-testid="treasure-chest-stage-modal"
        role="dialog"
        aria-label="Peti Hadiah Jivlo"
        onClick={(e) => e.stopPropagation()}
        className="fixed left-1/2 -translate-x-1/2 bottom-20 sm:bottom-24 z-50 w-[min(86vw,270px)] flex flex-col items-center text-center text-white bg-transparent border-0 shadow-none pointer-events-auto"
      >
        {/* 50%-Compact Front-View Chest + Clean Outside Close Button */}
        <div className="relative inline-flex items-center justify-center overflow-visible">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Peti Hadiah"
            className="absolute -top-3 -right-7 z-40 min-h-[34px] min-w-[34px] flex items-center justify-center bg-transparent border-0 text-white/85 hover:text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
          >
            <X className="w-4 h-4" />
          </button>

          <TreasureChestArt
            designId={chest.designId}
            size="near"
            shaking={isFinalShake}
            shakeUrgency={remainingSec <= 2 ? 'final' : 'fast'}
            isOpening={isOpeningBurst}
            isOpened={chest.status === 'opened'}
          />
        </div>

        {/* Interactive Countdown Timer cleanly BELOW the box with clear vertical spacing */}
        <button
          type="button"
          data-testid="treasure-chest-stage-timer"
          data-unlock-ready={canUnlockWithTimer ? 'true' : 'false'}
          disabled={!isTimerInteractive}
          onClick={handleTimerTap}
          aria-label={
            canUnlockWithTimer
              ? `Buka kunci peti hadiah (${stageTimerLabel})`
              : canTapTimer
              ? `Countdown ${stageTimerLabel}`
              : `Status peti ${stageTimerLabel}`
          }
          className={`relative z-20 mt-3.5 min-h-[36px] min-w-[90px] px-3 py-1 bg-transparent border-0 inline-flex items-center justify-center overflow-visible select-none focus-visible:outline-none ${
            isTimerInteractive ? 'cursor-pointer active:scale-95' : 'cursor-default'
          }`}
        >
          {/* Aurora ripple wave + micro flash per tap */}
          {tapWaves.map((wave) => (
            <React.Fragment key={wave.id}>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 w-14 h-14 rounded-full border-2 border-cyan-200/90 shadow-[0_0_16px_rgba(244,114,182,0.85)] animate-chest-tap-wave"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 w-12 h-8 rounded-full bg-[radial-gradient(circle,rgba(254,240,138,0.85)_0%,rgba(34,211,238,0.45)_52%,rgba(236,72,153,0)_100%)] blur-[3px] animate-chest-tap-flash"
              />
            </React.Fragment>
          ))}

          {/* Soft transparent radial contrast halo (no pill or box border) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 inset-y-1 bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,0.72)_0%,rgba(2,6,23,0)_76%)]"
          />

          <span
            key={tapAnimKey}
            className={`relative z-10 inline-block font-mono text-sm sm:text-base font-black tabular-nums leading-none whitespace-nowrap [text-shadow:0_2px_8px_rgba(0,0,0,0.98),0_0_3px_rgba(0,0,0,1)] ${
              tapAnimKey > 0 ? 'animate-chest-timer-tap-pop' : ''
            } ${
              chest.status === 'opened'
                ? 'text-cyan-300'
                : canUnlockWithTimer
                ? 'text-cyan-200'
                : 'text-white'
            }`}
          >
            {stageTimerLabel}
          </span>
        </button>

        {/* Prize label & action space below the timer (zero tap counts, zero tapper leaderboard) */}
        <div className="mt-2 w-full space-y-1.5">
          <p
            data-testid="treasure-chest-stage-prize"
            className="inline-flex items-center justify-center gap-1.5 text-base font-black text-amber-300 tabular-nums leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
          >
            <span>{formatStars(chest.budgetStars)}</span>
            <JivloAuroraStarIcon className="w-8 h-8" />
          </p>

          <p className="text-[11px] font-semibold text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.95)] tabular-nums">
            @{chest.creatorUsername} · {chest.participantsCount} Peserta · Maks {chest.maxRecipients}
          </p>

          {/* Personal Winner Celebration Notice */}
          {chest.status === 'opened' && myWin && (
            <p
              data-testid="treasure-chest-personal-win"
              className="inline-flex items-center justify-center gap-1 text-xs font-extrabold text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)]"
            >
              <span>Selamat! Anda meraih +{formatStars(myWin.starsWon)}</span>
              <JivloAuroraStarIcon className="w-8 h-8" />
            </p>
          )}

          {/* Claim remaining STAR when opened chest still holds unclaimed balance */}
          {canClaimRemaining && (
            <div className="flex flex-col items-center gap-1 pt-0.5">
              <button
                type="button"
                data-testid="treasure-chest-claim-remaining-btn"
                disabled={claimingRemaining}
                onClick={() => onClaimRemaining?.(chest.id)}
                className="min-h-[44px] px-6 rounded-full crystal-btn text-xs font-extrabold text-slate-950 inline-flex items-center justify-center gap-1.5 shadow-[0_6px_22px_rgba(34,211,238,0.45)] active:scale-95 transition-transform disabled:opacity-60"
              >
                <Gift className="w-4 h-4" />
                <span>
                  {claimingRemaining
                    ? 'Mengambil...'
                    : `Ambil Sisa (${formatStars(remainingChestStars)})`}
                </span>
                <JivloAuroraStarIcon className="w-8 h-8" />
              </button>
            </div>
          )}

          {/* Active Actions */}
          {chest.status === 'active' && (
            <div className="flex flex-col items-center gap-1.5 pt-0.5">
              {isCreator && !isSimulation ? (
                <p className="text-[11px] font-medium text-cyan-100 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                  Menunggu timer selesai untuk pembukaan peti.
                </p>
              ) : chest.hasJoined ? (
                <p
                  data-testid="treasure-chest-joined-label"
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                >
                  <Check className="w-4 h-4" />
                  <span>Terdaftar ({chest.participantsCount} Peserta)</span>
                </p>
              ) : (
                <button
                  type="button"
                  data-testid="treasure-chest-join-btn"
                  disabled={joining}
                  onClick={() => onJoin(chest.id)}
                  className="min-h-[42px] px-5 rounded-full crystal-btn text-xs font-extrabold text-slate-950 inline-flex items-center justify-center gap-1.5 shadow-[0_6px_22px_rgba(34,211,238,0.45)] active:scale-95 transition-transform disabled:opacity-60"
                >
                  <Gift className="w-4 h-4" />
                  <span>{joining ? 'Mendaftar...' : 'Ikut Peti Hadiah'}</span>
                </button>
              )}

              <div className="flex items-center justify-center gap-4">
                {isSimulation && onFastForwardSimulation && (
                  <button
                    type="button"
                    data-testid="treasure-chest-sim-open-btn"
                    onClick={() => onFastForwardSimulation(chest.id)}
                    className="min-h-[36px] text-[11px] font-bold text-amber-200 hover:text-amber-100 underline underline-offset-4 bg-transparent border-0 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]"
                  >
                    Simulasi 5 Detik Terakhir &amp; Buka
                  </button>
                )}
                {canCancel && (
                  <button
                    type="button"
                    data-testid="treasure-chest-cancel-btn"
                    disabled={cancelling}
                    onClick={() => onCancel(chest.id)}
                    className="min-h-[36px] text-[11px] font-bold text-rose-300 hover:text-rose-200 underline underline-offset-4 bg-transparent border-0 disabled:opacity-50 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]"
                  >
                    {cancelling ? 'Membatalkan...' : 'Batalkan & Kembalikan STAR'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Opened Chest Summary (winner list moved to standalone right-side StarRecipientsHistoryPopup) */}
          {chest.status === 'opened' && (
            <div className="w-full pt-1 space-y-1.5">
              <p className="inline-flex items-center justify-center gap-1 text-[11px] text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                {neutralWinners.length === 0 ? (
                  remainingChestStars > 0 ? (
                    <>
                      <span>Masih tersisa {formatStars(remainingChestStars)}</span>
                      <JivloAuroraStarIcon className="w-7 h-7" />
                      <span>di dalam peti</span>
                    </>
                  ) : (
                    <span>Semua hadiah di dalam peti telah habis diambil.</span>
                  )
                ) : (
                  <>
                    <span>Terbagi {formatStars(chest.totalDistributedStars)}</span>
                    <JivloAuroraStarIcon className="w-7 h-7" />
                    {remainingChestStars > 0 && (
                      <span className="text-cyan-200 inline-flex items-center gap-1">
                        · Sisa {formatStars(remainingChestStars)}
                        <JivloAuroraStarIcon className="w-6 h-6" />
                      </span>
                    )}
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

interface StarRecipientsHistoryPopupProps {
  open: boolean;
  chest: TreasureChestRecord | null;
  onClose: () => void;
}

/**
 * Standalone Jivlo Star Recipients Pop-up:
 * - 100% solid opaque white (#FFFFFF) with soft cool pastel aurora accents
 * - Anchored snug on the right edge, vertically centered between top & bottom
 * - Fixed 10-row visible list height (240px) even with <= 5 recipients, scrollable for > 10
 * - Compact single-line entries: "<Name> <Amount> ⭐"
 */
export const StarRecipientsHistoryPopup: React.FC<StarRecipientsHistoryPopupProps> = ({
  open,
  chest,
  onClose,
}) => {
  const recipients = useMemo(() => {
    if (!chest) return [];
    return [...(chest.winners || [])]
      .filter((w) => w.starsWon > 0)
      .sort((a, b) => a.userId.localeCompare(b.userId));
  }, [chest]);

  if (!open || !chest || chest.status !== 'opened') return null;

  return (
    <aside
      data-no-tap
      data-testid="star-recipients-history-popup"
      role="dialog"
      aria-label="Riwayat Penerima Star LIVE"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className="fixed right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2 z-[55] w-[162px] sm:w-[184px] rounded-2xl bg-white border border-[#d6e9fb] shadow-[0_12px_30px_rgba(15,23,42,0.18)] overflow-hidden pointer-events-auto select-none"
    >
      {/* Cool pastel aurora top crystal ribbon */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#93e6f7] via-[#c7b8ff] to-[#f8b4d9]"
      />

      {/* Solid light pastel aurora header */}
      <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-[#f3faff] via-[#f6f2ff] to-[#fff5fa] border-b border-[#e5eef9]">
        <div className="min-w-0 flex items-center gap-1.5">
          <h3 className="text-[11px] font-bold text-slate-800 truncate leading-tight">
            Penerima Star
          </h3>
          <span className="text-[10px] font-semibold text-sky-700 tabular-nums shrink-0">
            {recipients.length}
          </span>
        </div>
        <button
          type="button"
          data-testid="star-recipients-popup-close"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Tutup daftar penerima Star"
          className="w-6 h-6 -mr-1 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 active:scale-95 transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 100% solid white 10-row scrollable list (260px = 10 x 26px rows) */}
      <div
        data-testid="star-recipients-history-list"
        className="h-[260px] min-h-[260px] max-h-[260px] overflow-y-auto overscroll-contain touch-pan-y bg-white px-2.5 divide-y divide-slate-100"
      >
        {recipients.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center px-1">
            <p className="text-[11px] font-medium text-slate-400 leading-snug">
              Belum ada penerima Star
            </p>
          </div>
        ) : (
          recipients.map((w, idx) => (
            <div
              key={`${w.userId}-${idx}`}
              data-testid="star-recipient-row"
              className="h-[26px] flex items-center justify-between gap-1.5 text-[11px] leading-none"
            >
              <span className="font-semibold text-slate-800 truncate min-w-0">
                {w.displayName}
              </span>
              <span className="font-bold text-slate-900 tabular-nums whitespace-nowrap shrink-0 inline-flex items-center gap-0.5">
                <span>{formatStars(w.starsWon)}</span>
                <JivloAuroraStarIcon className="w-[22px] h-[22px]" />
              </span>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};

interface TreasureChestConfigModalProps {
  open: boolean;
  mode: 'host' | 'viewer_gift';
  hostName: string;
  availableStars: number | null;
  isSimulation: boolean;
  activeChest: TreasureChestRecord | null;
  historyChests: TreasureChestRecord[];
  auditLogs: TreasureChestAuditEntry[];
  submitting: boolean;
  cancelling: boolean;
  onCreateChest: (payload: {
    designId: TreasureChestDesignId;
    budgetStars: number;
    maxRecipients: number;
    durationMinutes: 1 | 2 | 3 | 4 | 5;
  }) => Promise<boolean>;
  onCancelActiveChest: (chestId: string) => void;
  onInspectActiveChest: () => void;
  onOpenTopUp?: () => void;
  onClose: () => void;
}

export const TreasureChestConfigModal: React.FC<TreasureChestConfigModalProps> = ({
  open,
  mode,
  hostName,
  availableStars,
  isSimulation,
  activeChest,
  historyChests,
  auditLogs,
  submitting,
  cancelling,
  onCreateChest,
  onCancelActiveChest,
  onInspectActiveChest,
  onOpenTopUp,
  onClose,
}) => {
  const [viewTab, setViewTab] = useState<'create' | 'history'>('create');
  const [designId, setDesignId] = useState<TreasureChestDesignId>('aurora_crystal');
  const [budgetStars, setBudgetStars] = useState<number>(100);
  const [maxRecipients, setMaxRecipients] = useState<number>(5);
  const [durationMinutes, setDurationMinutes] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [confirmStep, setConfirmStep] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!open) return null;

  const safeBudget = Math.max(10, Math.floor(Number(budgetStars) || 0));
  const safeMax = Math.max(1, Math.min(100, Math.floor(Number(maxRecipients) || 1)));
  const insufficientStars = availableStars !== null && availableStars < safeBudget;

  const handleProceedConfirm = () => {
    setLocalError(null);
    if (safeBudget < 10 || safeBudget > 500000) {
      setLocalError('Jumlah STAR harus antara 10 hingga 500.000 STAR.');
      return;
    }
    if (safeMax < 1 || safeMax > 100) {
      setLocalError('Maksimal penerima harus antara 1 hingga 100 penonton.');
      return;
    }
    if (insufficientStars) {
      setLocalError('Saldo STAR Anda tidak mencukupi.');
      return;
    }
    setConfirmStep(true);
  };

  const handleConfirmSend = async () => {
    setLocalError(null);
    const ok = await onCreateChest({
      designId,
      budgetStars: safeBudget,
      maxRecipients: safeMax,
      durationMinutes,
    });
    if (ok) {
      setConfirmStep(false);
    }
  };

  return (
    <div
      data-no-tap
      data-testid="treasure-chest-config-modal"
      role="dialog"
      aria-label="Pengaturan Peti Hadiah Jivlo"
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-x-3 bottom-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-[420px] z-[60] rounded-3xl bg-slate-950/95 holo-border p-4 shadow-[0_20px_60px_rgba(6,12,34,0.92)] text-white max-h-[82dvh] flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Crown className="w-4 h-4 text-amber-300 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xs font-extrabold text-white truncate">
              {mode === 'host' ? 'Peti Hadiah Host LIVE' : 'Kirim Jivlo Treasure Chest'}
            </h3>
            <p className="text-[10px] text-cyan-200/80 truncate">
              {mode === 'host'
                ? 'Bagikan STAR acak ke penonton aktif'
                : `Kirim ke ruang LIVE ${hostName}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setConfirmStep(false);
              setViewTab('create');
            }}
            className={`min-h-[28px] px-2.5 rounded-lg text-[10px] font-bold transition ${
              viewTab === 'create' ? 'crystal-btn text-slate-950' : 'bg-white/10 text-white/75'
            }`}
          >
            Buat Peti
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmStep(false);
              setViewTab('history');
            }}
            className={`min-h-[28px] px-2.5 rounded-lg text-[10px] font-bold transition ${
              viewTab === 'history' ? 'crystal-btn text-slate-950' : 'bg-white/10 text-white/75'
            }`}
          >
            Riwayat & Audit
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="min-h-[28px] min-w-[28px] rounded-full bg-white/10 text-white/75 hover:text-white flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {viewTab === 'history' ? (
        <div className="mt-3 overflow-y-auto no-scrollbar space-y-2.5 flex-1">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-cyan-200">Riwayat Distribusi STAR</p>
            {historyChests.length === 0 ? (
              <p className="rounded-xl bg-white/8 p-3 text-center text-xs text-white/60">
                Belum ada riwayat Peti Hadiah.
              </p>
            ) : (
              historyChests.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-white/8 border border-white/10 p-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-amber-300">
                      {formatStars(item.budgetStars)} STAR ({item.durationMinutes}m)
                    </span>
                    <span className="text-cyan-200 font-semibold">
                      {item.status === 'opened'
                        ? `Terbagi ${formatStars(item.totalDistributedStars)} STAR`
                        : item.status === 'cancelled'
                        ? 'Dibatalkan'
                        : 'Aktif'}
                    </span>
                  </div>
                  {item.winners.length > 0 && (
                    <p className="text-[10px] text-white/75">
                      {item.winners.length} pemenang menerima pembagian STAR
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {auditLogs.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <p className="text-[11px] font-bold text-white flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>Log Audit Transaksi STAR</span>
              </p>
              {auditLogs.slice(0, 20).map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl bg-white/6 px-2.5 py-1.5 text-[10px] text-white/80 flex items-center justify-between gap-2"
                >
                  <span className="truncate">{log.details}</span>
                  {typeof log.amountStars === 'number' && (
                    <span className="font-mono font-bold text-amber-300 shrink-0 inline-flex items-center gap-1">
                      <span>{formatStars(log.amountStars)}</span>
                      <JivloAuroraStarIcon className="w-5 h-5" />
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeChest && activeChest.status === 'active' ? (
        <div className="mt-3 space-y-3">
          <div className="rounded-2xl bg-cyan-400/12 border border-cyan-300/40 p-3 flex items-center gap-3">
            <TreasureChestArt designId={activeChest.designId} size="md" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-xs font-extrabold text-white">Peti Hadiah Sedang Aktif</p>
              <p className="text-[11px] text-amber-300 font-bold">
                {formatStars(activeChest.budgetStars)} STAR • {activeChest.participantsCount} peserta
              </p>
              <p className="text-[10px] text-white/70">
                Maks {activeChest.maxRecipients} pemenang • Selesai dalam {activeChest.durationMinutes} menit
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onInspectActiveChest}
              className="flex-1 min-h-[40px] rounded-xl crystal-btn text-xs font-extrabold text-slate-950"
            >
              Lihat Peti di LIVE
            </button>
            <button
              type="button"
              disabled={cancelling}
              onClick={() => onCancelActiveChest(activeChest.id)}
              className="flex-1 min-h-[40px] rounded-xl bg-rose-500/20 border border-rose-400/45 text-xs font-bold text-rose-200 disabled:opacity-50"
            >
              {cancelling ? 'Membatalkan...' : 'Batalkan & Refund'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-3 overflow-y-auto no-scrollbar flex-1 pr-0.5">
          {/* Live Chest Preview + Available STAR */}
          <div className="rounded-2xl bg-white/6 border border-white/10 p-3 flex items-center gap-3">
            <TreasureChestArt designId={designId} size="md" className="shrink-0" />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-extrabold text-white">Jivlo Treasure Chest</p>
              <p className="text-[10px] text-white/70">
                Pembagian STAR acak (tidak sama rata) diundi server saat countdown 00:00.
              </p>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-bold text-amber-300 tabular-nums">
                  Saldo: {availableStars !== null ? `${formatStars(availableStars)} STAR` : '...'}
                  {isSimulation ? ' (Simulasi)' : ''}
                </span>
                {!isSimulation && onOpenTopUp && (
                  <button
                    type="button"
                    onClick={onOpenTopUp}
                    className="text-[10px] font-bold text-cyan-300 underline"
                  >
                    Top Up STAR
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 1. Design Picker */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-white/90 block">Desain Peti</label>
            <div className="grid grid-cols-3 gap-1.5">
              {TREASURE_CHEST_DESIGN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDesignId(opt.id);
                    setConfirmStep(false);
                  }}
                  className={`rounded-xl p-2 text-center border transition ${
                    designId === opt.id
                      ? 'bg-cyan-400/20 border-cyan-300 text-white'
                      : 'bg-white/8 border-white/10 text-white/75'
                  }`}
                >
                  <p className="text-[10px] font-bold truncate">{opt.label}</p>
                  <p className="text-[9px] text-white/60 truncate">{opt.subtitle}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 2. STAR Budget */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-white/90 flex items-center justify-between">
              <span>Jumlah STAR Peti</span>
              <span className="text-[10px] text-amber-300 font-bold tabular-nums">
                {formatStars(safeBudget)} STAR
              </span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[50, 100, 500, 1000, 5000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setBudgetStars(preset);
                    setConfirmStep(false);
                  }}
                  className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold tabular-nums transition ${
                    budgetStars === preset
                      ? 'crystal-btn text-slate-950'
                      : 'bg-white/10 text-white/85'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    <span>{formatStars(preset)}</span>
                    <JivloAuroraStarIcon className="w-5 h-5" />
                  </span>
                </button>
              ))}
            </div>
            <input
              type="number"
              min={10}
              max={500000}
              value={budgetStars}
              onChange={(e) => {
                setBudgetStars(Number(e.target.value));
                setConfirmStep(false);
              }}
              placeholder="Masukkan jumlah STAR (min. 10)"
              className="w-full min-h-[38px] rounded-xl bg-white/10 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-cyan-300"
            />
          </div>

          {/* 3. Max Recipients + Countdown 1-5 Menit */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-white/90 flex items-center gap-1">
                <Users className="w-3 h-3 text-cyan-300" />
                <span>Maks. Penerima</span>
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={maxRecipients}
                onChange={(e) => {
                  setMaxRecipients(Number(e.target.value));
                  setConfirmStep(false);
                }}
                className="w-full min-h-[38px] rounded-xl bg-white/10 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-cyan-300"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-white/90 flex items-center gap-1">
                <Clock className="w-3 h-3 text-pink-300" />
                <span>Countdown</span>
              </label>
              <div className="grid grid-cols-5 gap-1">
                {([1, 2, 3, 4, 5] as const).map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setDurationMinutes(mins);
                      setConfirmStep(false);
                    }}
                    className={`min-h-[38px] rounded-xl text-[11px] font-bold transition ${
                      durationMinutes === mins
                        ? 'crystal-btn text-slate-950'
                        : 'bg-white/10 text-white/80'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {localError && (
            <p className="text-[11px] font-semibold text-rose-300 text-center">{localError}</p>
          )}

          {/* 4. Explicit STAR Deduction Confirmation */}
          {confirmStep ? (
            <div className="rounded-2xl bg-amber-400/15 border border-amber-300/60 p-3 space-y-2">
              <p className="text-[11px] font-bold text-amber-100 text-center">
                Saldo Anda akan dikurangi <span className="text-amber-300">{formatStars(safeBudget)} STAR</span> sekarang untuk Peti Hadiah ({durationMinutes} menit, maks {safeMax} pemenang).
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setConfirmStep(false)}
                  className="flex-1 min-h-[40px] rounded-xl bg-white/12 text-xs font-bold text-white"
                >
                  Ubah
                </button>
                <button
                  type="button"
                  data-testid="treasure-chest-confirm-send-btn"
                  disabled={submitting}
                  onClick={() => void handleConfirmSend()}
                  className="flex-1 min-h-[40px] rounded-xl crystal-btn text-xs font-extrabold text-slate-950 disabled:opacity-55"
                >
                  {submitting ? 'Mengirim...' : `Konfirmasi ${formatStars(safeBudget)} STAR`}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              data-testid="treasure-chest-submit-btn"
              disabled={submitting || insufficientStars}
              onClick={handleProceedConfirm}
              className="w-full min-h-[44px] rounded-2xl crystal-btn text-xs font-extrabold text-slate-950 disabled:opacity-50"
            >
              {insufficientStars
                ? 'Saldo STAR Tidak Cukup'
                : `Kirim Peti Hadiah (${formatStars(safeBudget)} STAR)`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

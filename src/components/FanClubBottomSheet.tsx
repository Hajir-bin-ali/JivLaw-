import React, { useEffect, useState } from 'react';
import { Check, Crown, Loader2, Sparkles, TrendingUp, Wallet, X } from 'lucide-react';
import type { FanClubLevel, FanClubMembershipRecord } from '../types/jivlaw';
import { FAN_CLUB_TIERS, FanClubLevelBadge, getFanClubTier } from './FanClubLevelBadge';
import { FanClubHeartVIcon } from './FanClubHeartVIcon';
import { JivloAuroraStarIcon } from './JivloAuroraStarIcon';

interface FanClubBottomSheetProps {
  open: boolean;
  isHost: boolean;
  hostName: string;
  hostAvatar: string;
  membersCount: number;
  membership: FanClubMembershipRecord | null;
  walletBalance: number | null;
  submitting: boolean;
  errorMessage: string | null;
  insufficientRequiredStars: number | null;
  onJoinLevel: (level: FanClubLevel) => void;
  onUpgradeLevel: (level: FanClubLevel) => void;
  onOpenTopUp: () => void;
  onClose: () => void;
}

function formatJoinDate(isoDate?: string): string {
  if (!isoDate) return '-';
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return '-';
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const FanClubBottomSheet: React.FC<FanClubBottomSheetProps> = ({
  open,
  isHost,
  hostName,
  hostAvatar,
  membersCount,
  membership,
  walletBalance,
  submitting,
  errorMessage,
  insufficientRequiredStars,
  onJoinLevel,
  onUpgradeLevel,
  onOpenTopUp,
  onClose,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<FanClubLevel>(1);

  useEffect(() => {
    if (!open) return;
    if (membership) {
      const nextUpgrade = FAN_CLUB_TIERS.find((t) => t.level > membership.level);
      setSelectedLevel(nextUpgrade ? nextUpgrade.level : membership.level);
    } else {
      setSelectedLevel(1);
    }
  }, [open, membership?.level]);

  if (!open) return null;

  const selectedTier = getFanClubTier(selectedLevel);
  const effectiveBalance = typeof walletBalance === 'number' ? walletBalance : null;
  const isLocallyInsufficient =
    effectiveBalance !== null && effectiveBalance < selectedTier.priceStars;
  const needsTopUp =
    !isHost &&
    ((membership ? membership.level < 3 && isLocallyInsufficient : isLocallyInsufficient) ||
      insufficientRequiredStars !== null);

  const upgradeOptions = membership
    ? FAN_CLUB_TIERS.filter((t) => t.level > membership.level)
    : [];

  return (
    <div
      data-no-tap
      data-testid="fan-club-bottom-sheet-backdrop"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (!submitting) onClose();
      }}
      className="fixed inset-0 z-[72] flex items-end justify-center bg-slate-950/35"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={membership ? 'Status Anggota Fan Club' : 'Gabung Fan Club'}
        data-no-tap
        data-testid="fan-club-bottom-sheet"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl bg-slate-950/95 border-t border-x border-pink-400/35 shadow-[0_-18px_50px_rgba(15,23,42,0.92)] px-4 pt-2 pb-safe animate-fan-club-sheet-up"
      >
        {/* Drag Handle */}
        <div className="w-10 h-1.5 rounded-full bg-white/25 mx-auto mb-3" />

        {/* Sheet Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <img
                src={hostAvatar}
                alt={hostName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-pink-300/75"
              />
              <span className="absolute -bottom-1 -right-1">
                <FanClubHeartVIcon isMember={isHost || Boolean(membership)} className="w-5 h-5" />
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold tracking-wide text-white truncate">
                {isHost
                  ? 'KLUB HOST ANDA'
                  : membership
                    ? 'STATUS ANGGOTA FAN CLUB'
                    : 'GABUNG FAN CLUB'}
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                {hostName} · {membersCount.toLocaleString('id-ID')} anggota
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Tutup"
            className="min-h-[40px] min-w-[40px] rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-3 space-y-3 max-h-[62dvh] overflow-y-auto no-scrollbar">
          {/* Existing Star Wallet Balance Row */}
          {!isHost && (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.04] border border-white/10 px-3 py-2">
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <Wallet className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <span>Saldo Star Anda:</span>
                <span
                  data-testid="fan-club-wallet-balance"
                  className="inline-flex items-center gap-1 font-extrabold text-amber-200 tabular-nums"
                >
                  <JivloAuroraStarIcon className="w-4 h-4" />
                  <span>{effectiveBalance !== null ? effectiveBalance.toLocaleString('id-ID') : '...'}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenTopUp}
                className="min-h-[30px] px-2.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/40 text-[11px] font-bold text-cyan-100 whitespace-nowrap shrink-0"
              >
                Isi Ulang Star
              </button>
            </div>
          )}

          {/* Error / Insufficient Star Notice */}
          {errorMessage && (
            <div
              data-testid="fan-club-error-box"
              className="rounded-2xl bg-rose-500/15 border border-rose-400/45 px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <p className="text-xs text-rose-100 leading-snug">{errorMessage}</p>
              {needsTopUp && (
                <button
                  type="button"
                  data-testid="fan-club-topup-btn"
                  onClick={onOpenTopUp}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 text-[11px] font-extrabold text-slate-950 whitespace-nowrap shrink-0"
                >
                  Isi Ulang Star
                </button>
              )}
            </div>
          )}

          {isHost ? (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 text-center space-y-2">
              <div className="w-11 h-11 mx-auto rounded-full bg-gradient-to-br from-pink-500/25 via-purple-500/25 to-cyan-500/25 border border-pink-300/45 flex items-center justify-center">
                <Crown className="w-5 h-5 text-amber-300" />
              </div>
              <p className="text-sm font-bold text-white">Klub Penggemar Resmi Anda</p>
              <p className="text-xs text-slate-300">
                Saat ini terdapat <span className="font-bold text-cyan-200 tabular-nums">{membersCount.toLocaleString('id-ID')}</span> anggota aktif yang mendukung siaran LIVE Anda.
              </p>
            </div>
          ) : membership ? (
            /* ALREADY A MEMBER: Member Status + Progress + Upgrade (NEVER charges entry fee again) */
            <div data-testid="fan-club-member-status" className="space-y-3">
              <div className="rounded-2xl bg-gradient-to-br from-pink-500/15 via-purple-500/15 to-cyan-500/15 border border-pink-300/45 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FanClubLevelBadge level={membership.level} size="md" showTitle />
                  </div>
                  <span
                    data-testid="fan-club-member-number"
                    className="text-xs font-extrabold text-amber-200 tabular-nums"
                  >
                    Anggota ke-{membership.memberNumber.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-xl bg-slate-950/55 border border-white/10 px-2.5 py-2">
                    <p className="text-slate-400">Tanggal Bergabung</p>
                    <p className="font-bold text-white mt-0.5">{formatJoinDate(membership.joinedAt)}</p>
                  </div>
                  <div className="rounded-xl bg-slate-950/55 border border-white/10 px-2.5 py-2">
                    <p className="text-slate-400">Total Dukungan</p>
                    <p className="font-bold text-cyan-200 mt-0.5 tabular-nums">
                      {membership.totalStarsPaid.toLocaleString('id-ID')} Star
                    </p>
                  </div>
                </div>

                {/* Member Level Progress */}
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300 font-semibold">Progres Level Anggota</span>
                    <span className="font-bold text-pink-200 tabular-nums">
                      Level {membership.level} / 3
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950/70 border border-white/10 overflow-hidden">
                    <div
                      style={{ width: `${(membership.level / 3) * 100}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-amber-300 transition-all duration-300"
                    />
                  </div>
                </div>
              </div>

              {/* Upgrade Section */}
              {upgradeOptions.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-200">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Upgrade Level Keanggotaan</span>
                  </div>
                  <div className="space-y-2">
                    {upgradeOptions.map((tier) => {
                      const isSelected = selectedLevel === tier.level;
                      return (
                        <button
                          key={tier.level}
                          type="button"
                          disabled={submitting}
                          data-testid={`fan-club-upgrade-option-${tier.level}`}
                          onClick={() => setSelectedLevel(tier.level)}
                          className={`w-full text-start rounded-2xl border p-3 transition flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-gradient-to-r from-pink-500/25 via-purple-500/20 to-cyan-500/20 border-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.25)]'
                              : 'bg-white/[0.04] border-white/15 hover:border-white/30'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <FanClubLevelBadge level={tier.level} size="sm" />
                              <span className="text-xs font-extrabold text-white">{tier.name}</span>
                            </div>
                            <p className="text-[11px] text-slate-300 leading-snug">{tier.description}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-200 tabular-nums">
                              <JivloAuroraStarIcon className="w-4 h-4" />
                              <span>{tier.priceStars} Star</span>
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {isLocallyInsufficient && (
                    <div
                      data-testid="fan-club-insufficient-notice"
                      className="rounded-2xl bg-amber-500/15 border border-amber-300/45 px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <p className="text-[11px] text-amber-100 leading-snug">
                        Saldo Star tidak cukup untuk upgrade ke {selectedTier.name} (butuh {selectedTier.priceStars} Star).
                      </p>
                      <button
                        type="button"
                        data-testid="fan-club-insufficient-topup-btn"
                        onClick={onOpenTopUp}
                        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 text-[11px] font-extrabold text-slate-950 whitespace-nowrap shrink-0"
                      >
                        Isi Ulang Star
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={submitting}
                    data-testid="fan-club-upgrade-submit-btn"
                    onClick={() => onUpgradeLevel(selectedLevel)}
                    className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-500 text-xs font-extrabold text-white shadow-[0_10px_28px_rgba(236,72,153,0.45)] flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>MEMPROSES UPGRADE...</span>
                      </>
                    ) : (
                      <span>
                        KIRIM {selectedTier.priceStars} STAR UNTUK UPGRADE KE {selectedTier.name}
                      </span>
                    )}
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-amber-400/10 border border-amber-300/40 px-3.5 py-3 flex items-center gap-2.5 text-xs text-amber-100">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Anda telah mencapai Level 3 (VIP Tertinggi) di Klub Host ini.</span>
                </div>
              )}
            </div>
          ) : (
            /* NOT YET A MEMBER: Select Level 1 / 2 / 3 freely */
            <div data-testid="fan-club-join-options" className="space-y-2.5">
              {FAN_CLUB_TIERS.map((tier) => {
                const isSelected = selectedLevel === tier.level;
                return (
                  <button
                    key={tier.level}
                    type="button"
                    disabled={submitting}
                    data-testid={`fan-club-level-option-${tier.level}`}
                    onClick={() => setSelectedLevel(tier.level)}
                    className={`w-full text-start rounded-2xl border p-3 transition flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-gradient-to-r from-pink-500/25 via-purple-500/20 to-cyan-500/20 border-pink-300 shadow-[0_0_20px_rgba(236,72,153,0.3)]'
                        : 'bg-white/[0.04] border-white/15 hover:border-white/30'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <FanClubLevelBadge level={tier.level} size="sm" />
                        <span className="text-xs font-extrabold text-white">{tier.name}</span>
                        <span className="text-[11px] font-semibold text-cyan-200">{tier.badgeTitle}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug">{tier.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-200 tabular-nums">
                        <JivloAuroraStarIcon className="w-4 h-4" />
                        <span>{tier.priceStars} Star</span>
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          isSelected
                            ? 'bg-pink-500 border-pink-200 text-white'
                            : 'border-white/25 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </span>
                    </div>
                  </button>
                );
              })}

              <div className="pt-1 space-y-2">
                {isLocallyInsufficient && (
                  <div
                    data-testid="fan-club-insufficient-notice"
                    className="rounded-2xl bg-amber-500/15 border border-amber-300/45 px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <p className="text-[11px] text-amber-100 leading-snug">
                      Saldo Star tidak cukup untuk {selectedTier.name} ({selectedTier.priceStars} Star). Isi ulang Star terlebih dahulu.
                    </p>
                    <button
                      type="button"
                      data-testid="fan-club-insufficient-topup-btn"
                      onClick={onOpenTopUp}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 text-[11px] font-extrabold text-slate-950 whitespace-nowrap shrink-0"
                    >
                      Isi Ulang Star
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  data-testid="fan-club-join-submit-btn"
                  onClick={() => onJoinLevel(selectedLevel)}
                  className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 text-xs font-extrabold tracking-wide text-white shadow-[0_10px_28px_rgba(236,72,153,0.48)] flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>MEMPROSES TRANSAKSI...</span>
                    </>
                  ) : (
                    <span>KIRIM {selectedTier.priceStars} STAR UNTUK BERGABUNG</span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import { randomInt } from 'node:crypto';
import type {
  TreasureChestAuditEntry,
  TreasureChestDesignId,
  TreasureChestParticipant,
  TreasureChestRecord,
  TreasureChestWinner,
} from '../src/types/jivlaw';
import { distributeStarsByValidTaps } from '../src/utils/treasureChestCompetition.ts';
import type { DbUser } from './store';
import { getServerSupabaseConfig } from './supabaseMedia';
import {
  adjustStarWalletBalanceAtomically,
  getOrEnsureStarWalletBySupabaseId,
  insertTransaksiKoin,
  resolveSupabaseUserIdForDbUser,
} from './supabasePayments';

export const TREASURE_CHEST_DURATIONS = [1, 2, 3, 4, 5] as const;
export type TreasureChestDurationMinutes = (typeof TREASURE_CHEST_DURATIONS)[number];

export const TREASURE_CHEST_DESIGNS: readonly TreasureChestDesignId[] = [
  'aurora_crystal',
  'royal_gold',
  'nebula_violet',
];

export const MIN_TREASURE_CHEST_BUDGET_STARS = 10;
export const MAX_TREASURE_CHEST_BUDGET_STARS = 500_000;
export const MIN_TREASURE_CHEST_RECIPIENTS = 1;
export const MAX_TREASURE_CHEST_RECIPIENTS = 100;

export function normalizeTreasureChestDesignId(raw: unknown): TreasureChestDesignId {
  if (raw === 'royal_gold' || raw === 'nebula_violet' || raw === 'aurora_crystal') {
    return raw;
  }
  return 'aurora_crystal';
}

export function normalizeTreasureChestDuration(raw: unknown): TreasureChestDurationMinutes | null {
  const num = Number(raw);
  if (num === 1 || num === 2 || num === 3 || num === 4 || num === 5) {
    return num;
  }
  return null;
}

/**
 * Competitive integer STAR allocator using server-validated tap counts
 * with CSPRNG tie-breaking and uneven fallback when zero taps occurred.
 */
export function distributeStarsUnevenly(params: {
  participants: TreasureChestParticipant[];
  budgetStars: number;
  maxRecipients: number;
  baseTimestampMs?: number;
}): {
  winners: TreasureChestWinner[];
  totalDistributedStars: number;
} {
  return distributeStarsByValidTaps({
    participants: params.participants,
    budgetStars: params.budgetStars,
    maxRecipients: params.maxRecipients,
    baseTimestampMs: params.baseTimestampMs,
    randInt: (min, maxExclusive) => (maxExclusive <= min ? min : randomInt(min, maxExclusive)),
  });
}

export async function recordSupabaseStarTransaction(params: {
  supabaseUserId: string;
  transactionType: string;
  amount: number;
  description: string;
  referenceId?: string | null;
  transaksiKoinType?: string;
}): Promise<void> {
  const cfg = getServerSupabaseConfig();
  if (!cfg.configured || !cfg.hasServiceRole) return;

  await fetch(`${cfg.url}/rest/v1/star_transactions`, {
    method: 'POST',
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      user_id: params.supabaseUserId,
      transaction_type: params.transactionType,
      amount: Math.round(params.amount),
      description: params.description,
      ...(params.referenceId ? { reference_id: params.referenceId } : {}),
    }),
  }).catch(() => undefined);

  if (params.transaksiKoinType) {
    await insertTransaksiKoin({
      user_id: params.supabaseUserId,
      jenis: params.transaksiKoinType,
      jumlah: Math.abs(Math.round(params.amount)),
      keterangan: params.description,
      referensi_id: params.referenceId || null,
    }).catch(() => undefined);
  }
}

export async function getUserStarBalanceAuthoritative(
  user: DbUser,
  getLocalBalance: (userId: string) => number
): Promise<{ balance: number; usesSupabase: boolean; supabaseUserId?: string }> {
  const cfg = getServerSupabaseConfig();
  if (cfg.hasServiceRole) {
    const supaId = await resolveSupabaseUserIdForDbUser(user);
    const wallet = await getOrEnsureStarWalletBySupabaseId(supaId);
    return { balance: wallet.balance, usesSupabase: true, supabaseUserId: supaId };
  }
  return { balance: getLocalBalance(user.id), usesSupabase: false };
}

export async function mutateUserStarBalanceAuthoritative(params: {
  user: DbUser;
  deltaStars: number;
  txType: string;
  description: string;
  referenceId?: string;
  transaksiKoinType?: string;
  mutateLocalWallet: (
    userId: string,
    deltaStars: number,
    txType: string,
    description: string
  ) => { ok: true; balance: number } | { ok: false; balance: number; error: string };
}): Promise<
  | { ok: true; balance: number; usesSupabase: boolean }
  | { ok: false; balance: number; error: string }
> {
  const cfg = getServerSupabaseConfig();
  if (cfg.hasServiceRole) {
    const supaId = await resolveSupabaseUserIdForDbUser(params.user);
    const adjusted = await adjustStarWalletBalanceAtomically(supaId, params.deltaStars);
    if (!adjusted.ok) {
      return {
        ok: false,
        balance: adjusted.balance,
        error: adjusted.error,
      };
    }
    await recordSupabaseStarTransaction({
      supabaseUserId: supaId,
      transactionType: params.txType,
      amount: params.deltaStars,
      description: params.description,
      referenceId: params.referenceId || null,
      transaksiKoinType: params.transaksiKoinType,
    });
    return {
      ok: true,
      balance: adjusted.wallet.balance,
      usesSupabase: true,
    };
  }

  const localRes = params.mutateLocalWallet(
    params.user.id,
    params.deltaStars,
    params.txType,
    params.description
  );
  if (!localRes.ok) {
    return localRes;
  }
  return { ok: true, balance: localRes.balance, usesSupabase: false };
}

export function sanitizeTreasureChestForViewer(
  chest: Omit<TreasureChestRecord, 'participantsCount'> & {
    participantsCount?: number;
    participants?: TreasureChestParticipant[];
  },
  viewerId?: string | null
): TreasureChestRecord {
  const rawWinners = [...(chest.winners || [])].filter((w) => w.starsWon > 0);
  // Strip private tap counts & sort neutrally so public payloads never expose tap rankings or top tappers
  const winners = rawWinners
    .map((w) => ({
      userId: w.userId,
      username: w.username,
      displayName: w.displayName,
      avatarUrl: w.avatarUrl,
      starsWon: w.starsWon,
      awardedAt: w.awardedAt,
    }))
    .sort((a, b) => a.userId.localeCompare(b.userId));

  const participantIds = Array.isArray(chest.participantIds) ? chest.participantIds : [];
  const participants = [...(Array.isArray(chest.participants) ? chest.participants : [])]
    .map((p) => ({
      userId: p.userId,
      username: p.username,
      displayName: p.displayName,
      avatarUrl: p.avatarUrl,
      joinedAt: p.joinedAt,
    }))
    .sort((a, b) => a.userId.localeCompare(b.userId));

  const rawMyWin = viewerId ? rawWinners.find((w) => w.userId === viewerId) || null : null;
  const myWin = rawMyWin
    ? {
        userId: rawMyWin.userId,
        username: rawMyWin.username,
        displayName: rawMyWin.displayName,
        avatarUrl: rawMyWin.avatarUrl,
        starsWon: rawMyWin.starsWon,
        awardedAt: rawMyWin.awardedAt,
      }
    : null;
  const remainingStars =
    chest.status === 'cancelled' || (chest as { remainingStarsRefunded?: boolean }).remainingStarsRefunded
      ? 0
      : Math.max(0, Math.floor(chest.budgetStars) - Math.floor(chest.totalDistributedStars || 0));
  return {
    id: chest.id,
    streamId: chest.streamId,
    creatorId: chest.creatorId,
    creatorName: chest.creatorName,
    creatorUsername: chest.creatorUsername,
    creatorAvatar: chest.creatorAvatar,
    source: chest.source,
    designId: chest.designId,
    budgetStars: chest.budgetStars,
    totalDistributedStars: chest.totalDistributedStars,
    remainingStars,
    maxRecipients: chest.maxRecipients,
    durationMinutes: chest.durationMinutes,
    status: chest.status,
    startsAt: chest.startsAt,
    endsAt: chest.endsAt,
    openedAt: chest.openedAt,
    cancelledAt: chest.cancelledAt,
    participantsCount: participantIds.length,
    participantIds,
    participants: participants.slice(0, 60),
    hasJoined: viewerId ? participantIds.includes(viewerId) : false,
    winners,
    myWin,
  };
}

export function buildTreasureChestAuditEntry(params: {
  id: string;
  chestId: string;
  streamId: string;
  action: TreasureChestAuditEntry['action'];
  actorId: string;
  amountStars?: number;
  details: string;
  createdAt?: string;
}): TreasureChestAuditEntry {
  return {
    id: params.id,
    chestId: params.chestId,
    streamId: params.streamId,
    action: params.action,
    actorId: params.actorId,
    ...(typeof params.amountStars === 'number' ? { amountStars: params.amountStars } : {}),
    details: params.details,
    createdAt: params.createdAt || new Date().toISOString(),
  };
}

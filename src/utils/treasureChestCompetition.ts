import type { TreasureChestParticipant, TreasureChestWinner } from '../types/jivlaw';

export type RandomIntFn = (min: number, maxExclusive: number) => number;

/**
 * Competitive integer STAR allocator driven by server-validated tap counts.
 * Guarantees:
 * 1. Whole integer STAR only.
 * 2. Active tappers (tapCount > 0) always outrank 0-tap participants; falls back to
 *    all joined participants only when total valid taps == 0.
 * 3. Top tap-ranked participants (up to maxRecipients & budgetStars) win.
 * 4. Higher-ranked tappers always receive >= STAR than lower-ranked tappers.
 * 5. Sum(winners.starsWon) <= budgetStars and every listed winner has starsWon >= 1.
 */
export function distributeStarsByValidTaps(params: {
  participants: TreasureChestParticipant[];
  budgetStars: number;
  maxRecipients: number;
  baseTimestampMs?: number;
  randInt: RandomIntFn;
}): {
  winners: TreasureChestWinner[];
  totalDistributedStars: number;
} {
  const safeBudget = Math.max(0, Math.floor(Number(params.budgetStars) || 0));
  const safeMaxRecipients = Math.max(1, Math.floor(Number(params.maxRecipients) || 1));

  const unique: TreasureChestParticipant[] = [];
  const seen = new Set<string>();
  for (const p of params.participants) {
    if (!p?.userId || seen.has(p.userId)) continue;
    seen.add(p.userId);
    unique.push({
      ...p,
      tapCount: Math.max(0, Math.floor(Number(p.tapCount) || 0)),
    });
  }

  if (safeBudget <= 0 || unique.length === 0) {
    return { winners: [], totalDistributedStars: 0 };
  }

  const activeTappers = unique.filter((p) => (p.tapCount || 0) > 0);
  const pool = activeTappers.length > 0 ? [...activeTappers] : [...unique];

  // Assign random tie-breaker upfront so identical timestamps stay fair & unpredictable
  const tieTokens = new Map<string, number>();
  for (const p of pool) {
    tieTokens.set(p.userId, params.randInt(0, 1_000_000));
  }

  pool.sort((a, b) => {
    const aTaps = a.tapCount || 0;
    const bTaps = b.tapCount || 0;
    if (bTaps !== aTaps) return bTaps - aTaps;

    const aTapAt = a.lastTapAt ? Date.parse(a.lastTapAt) : Number.MAX_SAFE_INTEGER;
    const bTapAt = b.lastTapAt ? Date.parse(b.lastTapAt) : Number.MAX_SAFE_INTEGER;
    if (aTapAt !== bTapAt) return aTapAt - bTapAt;

    const aJoined = Date.parse(a.joinedAt);
    const bJoined = Date.parse(b.joinedAt);
    if (Number.isFinite(aJoined) && Number.isFinite(bJoined) && aJoined !== bJoined) {
      return aJoined - bJoined;
    }
    return (tieTokens.get(a.userId) || 0) - (tieTokens.get(b.userId) || 0);
  });

  const winnerCount = Math.min(safeMaxRecipients, pool.length, safeBudget);
  const chosen = pool.slice(0, winnerCount);
  const amounts = new Array<number>(chosen.length).fill(1);
  const remaining = safeBudget - chosen.length;

  if (remaining > 0 && chosen.length === 1) {
    amounts[0] += remaining;
  } else if (remaining > 0 && chosen.length >= 2) {
    const hasTaps = activeTappers.length > 0;
    const weights = chosen.map((p, idx) => {
      if (hasTaps) {
        const taps = Math.max(1, p.tapCount || 0);
        const rankBonus = Math.max(1, chosen.length - idx) * 2;
        return taps * 10 + rankBonus;
      }
      const r = params.randInt(8, 95);
      return r * r;
    });

    if (!hasTaps) {
      weights[0] = Math.max(...weights) + params.randInt(150, 600);
    }

    const totalWeight = weights.reduce((acc, w) => acc + w, 0);
    let distributed = 0;
    for (let i = 0; i < chosen.length; i++) {
      const share = Math.floor((remaining * weights[i]) / totalWeight);
      amounts[i] += share;
      distributed += share;
    }

    let leftover = remaining - distributed;
    let cursor = 0;
    while (leftover > 0) {
      amounts[cursor % chosen.length] += 1;
      leftover -= 1;
      cursor += 1;
    }

    // Guarantee monotone descending payouts matching competition ranking (#1 >= #2 >= #3 ...)
    amounts.sort((a, b) => b - a);

    // Ensure rank #1 edges out ties when budget allows variance
    const allEqual = amounts.every((amt) => amt === amounts[0]);
    if (allEqual && safeBudget >= chosen.length + 1 && amounts[amounts.length - 1] >= 2) {
      amounts[amounts.length - 1] -= 1;
      amounts[0] += 1;
    }
  }

  const baseMs = params.baseTimestampMs ?? Date.now();
  const winners: TreasureChestWinner[] = [];
  for (let i = 0; i < chosen.length; i++) {
    const starsWon = Math.floor(amounts[i]);
    if (starsWon <= 0) continue;
    const p = chosen[i];
    winners.push({
      userId: p.userId,
      username: p.username,
      displayName: p.displayName,
      avatarUrl: p.avatarUrl,
      starsWon,
      tapCount: p.tapCount || 0,
      awardedAt: new Date(baseMs + i).toISOString(),
    });
  }

  return {
    winners,
    totalDistributedStars: winners.reduce((sum, w) => sum + w.starsWon, 0),
  };
}

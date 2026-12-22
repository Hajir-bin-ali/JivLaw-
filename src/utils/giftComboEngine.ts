import type { LiveGiftEvent } from '../types/jivlaw';

/**
 * Reusable registry of gifts that support real-time Fast Tap Combo
 * (in-place hold + rapid pulse + incremental ×1, ×2, ... counter).
 * Future gifts can be opted in simply by adding their catalog giftCode here.
 */
export const COMBO_TAP_GIFT_CODES = new Set<string>([
  'crystal_star',
  'crystal_strawberry_live',
  'mawar_merah',
  'bunga_tulip',
  'bunga_teratai',
  'bunga_matahari',
  'bunga_anggrek',
  'bunga_melati',
  'pisang',
  'mangga',
  'anggur',
  'ceri',
  'semangka',
  'alpukat',
  'pink_dragon',
  'crystal_love',
  'golden_orange',
  'royal_apple',
  'pizza_love',
  'pink_butterfly',
  'strawberry_ice',
  'royal_coffee',
]);

/** Idle hold duration after the LAST tap before fading out cleanly (1.5s). */
export const COMBO_HOLD_DURATION_MS = 1500;

/** Smooth fade-out duration after hold expires (ms). */
export const COMBO_EXIT_DURATION_MS = 300;

/** Maximum simultaneous non-overlapping horizontal gift rows shown above LIVE comments. */
export const MAX_VISIBLE_SLIDE_GIFT_ROWS = 2;

export function normalizeComboGiftCode(giftCode?: string | null): string {
  return typeof giftCode === 'string' ? giftCode.trim().toLowerCase() : '';
}

export function isComboTapGiftCode(giftCode?: string | null): boolean {
  const code = normalizeComboGiftCode(giftCode);
  return Boolean(code && COMBO_TAP_GIFT_CODES.has(code));
}

export function buildGiftComboKey(
  senderId?: string | null,
  giftCode?: string | null
): string {
  const sender = typeof senderId === 'string' && senderId.trim() ? senderId.trim() : 'anon';
  const code = normalizeComboGiftCode(giftCode) || 'gift';
  return `${sender}::${code}`;
}

export function computeReservedComboCost(
  queuedUnits: number,
  inFlightUnits: number,
  unitCoins: number,
  nextQty = 1
): number {
  const safeQueued = Math.max(0, Math.floor(queuedUnits));
  const safeInFlight = Math.max(0, Math.floor(inFlightUnits));
  const safeUnit = Math.max(1, Math.floor(unitCoins));
  const safeNext = Math.max(1, Math.floor(nextQty));
  return (safeQueued + safeInFlight + safeNext) * safeUnit;
}

export function canDispatchComboTap(
  availableBalance: number | null,
  queuedUnits: number,
  inFlightUnits: number,
  unitCoins: number,
  nextQty = 1
): boolean {
  if (availableBalance === null) return true;
  const required = computeReservedComboCost(queuedUnits, inFlightUnits, unitCoins, nextQty);
  return availableBalance >= required;
}

export function createInitialComboGiftEvent(incomingGift: LiveGiftEvent): LiveGiftEvent {
  const comboKey =
    incomingGift.comboKey || buildGiftComboKey(incomingGift.senderId, incomingGift.giftCode);
  const initialCount = Math.max(
    1,
    Math.floor(incomingGift.comboCount ?? incomingGift.giftCount ?? 1)
  );
  return {
    ...incomingGift,
    comboKey,
    comboCount: initialCount,
    comboPulseSeq: Math.max(1, Math.floor(incomingGift.comboPulseSeq ?? 1)),
    isComboExiting: false,
  };
}

export function mergeIncomingGiftIntoCombo(
  currentBanner: LiveGiftEvent | null,
  incomingGift: LiveGiftEvent
): { mode: 'merge' | 'start'; gift: LiveGiftEvent } {
  const incomingCode = normalizeComboGiftCode(incomingGift.giftCode);
  if (!incomingCode || incomingCode === 'crystal_palace') {
    return { mode: 'start', gift: incomingGift };
  }

  const incomingComboKey =
    incomingGift.comboKey || buildGiftComboKey(incomingGift.senderId, incomingGift.giftCode);

  if (
    currentBanner &&
    !currentBanner.isComboExiting &&
    normalizeComboGiftCode(currentBanner.giftCode) === incomingCode
  ) {
    const currentComboKey =
      currentBanner.comboKey || buildGiftComboKey(currentBanner.senderId, currentBanner.giftCode);

    if (currentComboKey === incomingComboKey) {
      const prevCount = Math.max(
        1,
        Math.floor(currentBanner.comboCount ?? currentBanner.giftCount ?? 1)
      );
      const incrementBy = Math.max(
        1,
        Math.floor(incomingGift.comboCount ?? incomingGift.giftCount ?? 1)
      );
      const nextCount = prevCount + incrementBy;
      const nextPulse = Math.max(1, Math.floor(currentBanner.comboPulseSeq ?? 1)) + 1;

      return {
        mode: 'merge',
        gift: {
          ...currentBanner,
          id: incomingGift.id || currentBanner.id,
          senderName: incomingGift.senderName || currentBanner.senderName,
          senderUsername: incomingGift.senderUsername || currentBanner.senderUsername,
          senderAvatar: incomingGift.senderAvatar || currentBanner.senderAvatar,
          giftImageUrl: incomingGift.giftImageUrl || currentBanner.giftImageUrl,
          coinValue: currentBanner.coinValue + incomingGift.coinValue,
          giftCount: nextCount,
          comboKey: currentComboKey,
          comboInstanceId: currentBanner.comboInstanceId,
          comboCount: nextCount,
          comboPulseSeq: nextPulse,
          isComboExiting: false,
          createdAt: incomingGift.createdAt || currentBanner.createdAt,
        },
      };
    }
  }

  return {
    mode: 'start',
    gift: createInitialComboGiftEvent({
      ...incomingGift,
      comboKey: incomingComboKey,
    }),
  };
}

/**
 * Pure multi-sender slide notification updater:
 * - Same sender + same gift while NOT exiting -> merges in-place (×2, ×3, ×4...) on that row.
 * - Different sender, different gift, or after 1.5s combo break -> adds a separate non-colliding row.
 */
export function upsertSlideGiftNotification(
  currentList: LiveGiftEvent[],
  incomingGift: LiveGiftEvent,
  createInstanceId: () => string,
  maxVisibleRows = MAX_VISIBLE_SLIDE_GIFT_ROWS
): {
  nextList: LiveGiftEvent[];
  targetItem: LiveGiftEvent;
  mode: 'merge' | 'start';
  evictedInstanceIds: string[];
} {
  const incomingComboKey =
    incomingGift.comboKey || buildGiftComboKey(incomingGift.senderId, incomingGift.giftCode);

  const matchIdx = currentList.findIndex(
    (item) =>
      !item.isComboExiting &&
      (item.comboKey || buildGiftComboKey(item.senderId, item.giftCode)) === incomingComboKey
  );

  if (matchIdx >= 0) {
    const existing = currentList[matchIdx];
    const merged = mergeIncomingGiftIntoCombo(existing, incomingGift);
    if (merged.mode === 'merge') {
      const updatedItem: LiveGiftEvent = {
        ...merged.gift,
        comboInstanceId: existing.comboInstanceId || merged.gift.comboInstanceId || createInstanceId(),
      };
      const nextList = [...currentList];
      nextList[matchIdx] = updatedItem;
      return {
        nextList,
        targetItem: updatedItem,
        mode: 'merge',
        evictedInstanceIds: [],
      };
    }
  }

  const newInstanceId = createInstanceId();
  const initialItem = createInitialComboGiftEvent({
    ...incomingGift,
    comboKey: incomingComboKey,
    comboInstanceId: newInstanceId,
  });

  const nextList = [...currentList, initialItem];
  const evictedInstanceIds: string[] = [];

  while (nextList.length > maxVisibleRows) {
    const exitingIdx = nextList.findIndex(
      (item) => item.isComboExiting && item.comboInstanceId !== newInstanceId
    );
    const evictIdx = exitingIdx >= 0 ? exitingIdx : 0;
    const [removed] = nextList.splice(evictIdx, 1);
    if (removed?.comboInstanceId) {
      evictedInstanceIds.push(removed.comboInstanceId);
    }
  }

  return {
    nextList,
    targetItem: initialItem,
    mode: 'start',
    evictedInstanceIds,
  };
}

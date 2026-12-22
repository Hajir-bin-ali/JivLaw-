import type { MagicLexGiftDefinition } from '../data/magicLexGifts';
import type { LiveCommentItem, LiveStreamRoom, UserProfile } from '../types/jivlaw';

export type UniversalGiftPresentationMode =
  | 'slide_sticker'
  | 'stage_3d';

/**
 * Resolve a clean display nickname for the sender with NO leading `@` symbol.
 */
export function resolveSenderNickname(
  displayName?: string | null,
  username?: string | null,
  fallback = 'Pengirim'
): string {
  const cleanDisplay = typeof displayName === 'string'
    ? displayName.replace(/^@+/, '').trim()
    : '';
  if (cleanDisplay) return cleanDisplay;

  const cleanUsername = typeof username === 'string'
    ? username.replace(/^@+/, '').trim()
    : '';
  if (cleanUsername) return cleanUsername;

  return fallback;
}

/**
 * Resolve a clean username handle (without leading `@`) for @username display.
 */
export function resolveSenderUsername(
  username?: string | null,
  fallbackName?: string | null
): string {
  const cleanUsername = typeof username === 'string'
    ? username.replace(/^@+/, '').trim()
    : '';
  if (cleanUsername) return cleanUsername;

  const cleanFallback = typeof fallbackName === 'string'
    ? fallbackName
        .replace(/^@+/, '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '.')
        .replace(/[^a-z0-9._-]/g, '')
    : '';
  return cleanFallback || 'pengirim';
}

/**
 * Resolve a usable profile avatar URL if present.
 */
export function resolveRealAvatarUrl(avatarUrl?: string | null): string | undefined {
  if (typeof avatarUrl !== 'string') return undefined;
  const trimmed = avatarUrl.trim();
  if (!trimmed) return undefined;
  return trimmed;
}

/**
 * Fallback 1-2 character initials when a profile photo fails to load or is absent.
 */
export function resolveSenderInitials(nickname: string): string {
  const clean = nickname.replace(/^@+/, '').trim();
  if (!clean) return 'J';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

/**
 * Clean gift name for comment feed: preserves gift name cleanly without Star prices or emoji/icon noise.
 */
export function cleanGiftCommentLabel(giftName: string): string {
  const raw = (giftName || '').trim();
  if (!raw) return 'Hadiah';
  // Strip any accidental coin/star price suffix while preserving genuine gift name
  const withoutPrice = raw
    .replace(/\(\s*[\d.,]+\s*(?:★|⭐|star|stars|koin|coin|coins)\s*\)/gi, '')
    .replace(/·\s*[\d.,]+\s*(?:★|⭐|star|stars|koin|coin|coins)\b/gi, '')
    .replace(/\b[\d.,]+\s*(?:★|⭐)\b/g, '')
    .trim();
  // Strip all emoji/star/pictograph icons so no Star, fruit, flower, or gift icons appear
  const withoutIcons = withoutPrice
    .replace(/[\uFE0F\u200D★☆⭐\p{Extended_Pictographic}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return withoutIcons || 'Hadiah';
}

/**
 * Standard LIVE comment feed format for regular sent gifts:
 * "<DisplayName> memberi <qty> <GiftName>." (no icons, no Star prices).
 */
export function formatGiftActivityComment(
  senderName: string,
  giftName: string,
  quantity = 1,
  _totalStars?: number
): string {
  const nickname = resolveSenderNickname(senderName, undefined, 'Penonton');
  const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));
  const cleanGift = cleanGiftCommentLabel(giftName);
  return `${nickname} memberi ${safeQty.toLocaleString('id-ID')} ${cleanGift}.`;
}

/**
 * Determines which universal stage presentation matches a gift's native animation type,
 * keeping existing gift positions and motion paths 100% intact.
 */
export function resolveUniversalGiftPresentationMode(
  catalogGift?: MagicLexGiftDefinition
): UniversalGiftPresentationMode {
  if (catalogGift?.disableEffects) {
    return 'slide_sticker';
  }
  return 'stage_3d';
}

export function isNavigableLiveUserId(userId?: string | null): boolean {
  const clean = typeof userId === 'string' ? userId.trim() : '';
  if (!clean) return false;
  if (clean === 'sim-tester' || clean === 'guest' || clean.startsWith('sim-')) {
    return false;
  }
  return true;
}

/**
 * Resolves exact author identity for a LIVE comment strictly by `comment.userId`.
 * Never falls back to the LIVE host or active viewer when resolving a different commenter's profile.
 */
export function resolveLiveCommentAuthor(
  comment: Pick<LiveCommentItem, 'userId' | 'username' | 'displayName' | 'avatarUrl'>,
  stream?: LiveStreamRoom | null,
  currentUser?: UserProfile | null
): {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  isNavigable: boolean;
} {
  const userId = (comment.userId || '').trim();
  const matchedHost = stream && stream.hostId === userId ? stream.host : undefined;
  const matchedViewer = stream?.viewers?.find((v) => v.id === userId);
  const matchedGuest = stream?.guests?.find((g) => g.id === userId);
  const matchedSelf = currentUser && currentUser.id === userId ? currentUser : undefined;

  const displayName = resolveSenderNickname(
    comment.displayName ||
      matchedSelf?.displayName ||
      matchedHost?.displayName ||
      matchedViewer?.displayName ||
      matchedGuest?.displayName,
    matchedSelf?.username ||
      matchedHost?.username ||
      matchedViewer?.username ||
      matchedGuest?.username ||
      comment.username,
    'Penonton'
  );

  const avatarUrl =
    resolveRealAvatarUrl(matchedSelf?.avatarUrl) ||
    resolveRealAvatarUrl(matchedHost?.avatarUrl) ||
    resolveRealAvatarUrl(matchedViewer?.avatarUrl) ||
    resolveRealAvatarUrl(matchedGuest?.avatarUrl) ||
    resolveRealAvatarUrl(comment.avatarUrl);

  return {
    userId,
    displayName,
    avatarUrl,
    isNavigable: isNavigableLiveUserId(userId),
  };
}

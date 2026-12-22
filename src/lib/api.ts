import type {
  LiveCommentItem,
  LiveGiftEvent,
  LiveGuestInvite,
  LiveGuestRequest,
  LiveMultiGuestConfig,
  LivePkState,
  LiveRtcSignalPayload,
  LiveStreamRoom,
  TreasureChestRecord,
  UserProfile,
} from '../types/jivlaw';
import { getOrRefreshSupabaseSession, isSupabaseConfigured } from './supabase';

const TOKEN_KEY = 'jivlaw_session_token';
const REFRESH_TOKEN_KEY = 'jivlaw_refresh_token';
const CACHED_USER_KEY = 'jivlaw_cached_user';
const ONBOARDING_DONE_KEY = 'jivlaw_onboarding_done';

export class ApiError extends Error {
  status: number;
  code?: string;
  coinsBalance?: number;
  required?: number;

  constructor(
    message: string,
    status: number,
    code?: string,
    extra?: { coinsBalance?: number; required?: number }
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.coinsBalance = extra?.coinsBalance;
    this.required = extra?.required;
  }
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in private browsing
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setRefreshToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in private browsing
  }
}

export function getCachedUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(CACHED_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    return parsed && typeof parsed.id === 'string' && typeof parsed.username === 'string'
      ? parsed
      : null;
  } catch {
    return null;
  }
}

export function setCachedUser(user: UserProfile | null) {
  try {
    if (user) {
      localStorage.setItem(CACHED_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CACHED_USER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function hasSeenOnboarding(): boolean {
  try {
    return (
      localStorage.getItem(ONBOARDING_DONE_KEY) === '1' ||
      sessionStorage.getItem('jivlaw_splash_done') === '1'
    );
  } catch {
    return false;
  }
}

export function markOnboardingSeen() {
  try {
    localStorage.setItem(ONBOARDING_DONE_KEY, '1');
    sessionStorage.setItem('jivlaw_splash_done', '1');
  } catch {
    // Ignore storage errors
  }
}

export function saveAuthSession(payload: {
  token: string;
  refreshToken?: string | null;
  user?: UserProfile | null;
}) {
  setAuthToken(payload.token);
  if (typeof payload.refreshToken === 'string' && payload.refreshToken.trim()) {
    setRefreshToken(payload.refreshToken.trim());
  }
  if (payload.user) {
    setCachedUser(payload.user);
  }
  markOnboardingSeen();
}

export function clearAuthSession() {
  setAuthToken(null);
  setRefreshToken(null);
  setCachedUser(null);
}

type SessionInvalidatedListener = () => void;
const sessionInvalidatedListeners = new Set<SessionInvalidatedListener>();

export function onSessionInvalidated(listener: SessionInvalidatedListener): () => void {
  sessionInvalidatedListeners.add(listener);
  return () => {
    sessionInvalidatedListeners.delete(listener);
  };
}

function notifySessionInvalidated() {
  sessionInvalidatedListeners.forEach((cb) => cb());
}

export interface SessionRefreshResult {
  ok: boolean;
  invalidated: boolean;
  user?: UserProfile;
}

let refreshInFlight: Promise<SessionRefreshResult> | null = null;

export async function refreshAccessSession(): Promise<SessionRefreshResult> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async (): Promise<SessionRefreshResult> => {
    const storedRefresh = getRefreshToken();
    let sawDefinitiveRejection = false;

    if (storedRefresh) {
      try {
        const res = await fetch('/api/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: storedRefresh }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          token?: string;
          refreshToken?: string;
          user?: UserProfile;
        };
        if (res.ok && data.token) {
          saveAuthSession({
            token: data.token,
            refreshToken: data.refreshToken || storedRefresh,
            user: data.user,
          });
          jivlawSocket.authenticate();
          return { ok: true, invalidated: false, user: data.user };
        }
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          sawDefinitiveRejection = true;
        } else {
          // Transient 5xx/server error: preserve existing tokens
          return { ok: false, invalidated: false };
        }
      } catch {
        // Offline / network failure: never wipe existing tokens
        return { ok: false, invalidated: false };
      }
    }

    if (isSupabaseConfigured) {
      const supaSession = await getOrRefreshSupabaseSession();
      if (supaSession?.access_token) {
        try {
          const res = await fetch('/api/auth/supabase-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken: supaSession.access_token }),
          });
          const data = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            token?: string;
            refreshToken?: string;
            user?: UserProfile;
          };
          if (res.ok && data.token) {
            saveAuthSession({
              token: data.token,
              refreshToken: data.refreshToken,
              user: data.user,
            });
            jivlawSocket.authenticate();
            return { ok: true, invalidated: false, user: data.user };
          }
          if (res.status === 401 || res.status === 403) {
            sawDefinitiveRejection = true;
          } else {
            return { ok: false, invalidated: false };
          }
        } catch {
          return { ok: false, invalidated: false };
        }
      }
    }

    if (!storedRefresh && !isSupabaseConfigured) {
      return { ok: false, invalidated: true };
    }
    return { ok: false, invalidated: sawDefinitiveRejection };
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

const supabaseExchangeInFlight = new Map<
  string,
  Promise<{ token: string; refreshToken?: string; user: UserProfile } | null>
>();

export async function exchangeSupabaseAccessToken(
  accessToken: string
): Promise<{ token: string; refreshToken?: string; user: UserProfile } | null> {
  const cleanToken = String(accessToken || '').trim();
  if (!cleanToken) return null;

  const existingPromise = supabaseExchangeInFlight.get(cleanToken);
  if (existingPromise) {
    return existingPromise;
  }

  const reqPromise = (async () => {
    const res = await fetch('/api/auth/supabase-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessToken: cleanToken }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      refreshToken?: string;
      user?: UserProfile;
      error?: string;
      code?: string;
    };
    if (!res.ok) {
      throw new ApiError(
        data.error || `Gagal sinkronisasi sesi Supabase (${res.status})`,
        res.status,
        data.code
      );
    }
    if (!data.token || !data.user) return null;
    saveAuthSession({
      token: data.token,
      refreshToken: data.refreshToken,
      user: data.user,
    });
    jivlawSocket.authenticate();
    return { token: data.token, refreshToken: data.refreshToken, user: data.user };
  })().finally(() => {
    supabaseExchangeInFlight.delete(cleanToken);
  });

  supabaseExchangeInFlight.set(cleanToken, reqPromise);
  return reqPromise;
}

export async function exchangeGoogleGisAuth(payload: {
  idToken?: string;
  accessToken?: string;
}): Promise<{
  token: string;
  refreshToken?: string;
  user: UserProfile;
  googleProfile?: { name: string; email: string; picture: string };
} | null> {
  const res = await fetch('/api/auth/google-gis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    refreshToken?: string;
    user?: UserProfile;
    googleProfile?: { name: string; email: string; picture: string };
    error?: string;
    code?: string;
  };
  if (!res.ok) {
    throw new ApiError(
      data.error || `Gagal memverifikasi login Google (${res.status})`,
      res.status,
      data.code
    );
  }
  if (!data.token || !data.user) return null;
  saveAuthSession({
    token: data.token,
    refreshToken: data.refreshToken,
    user: data.user,
  });
  jivlawSocket.authenticate();
  return {
    token: data.token,
    refreshToken: data.refreshToken,
    user: data.user,
    googleProfile: data.googleProfile,
  };
}

function shouldSkipAutoRefresh(path: string): boolean {
  return (
    path.startsWith('/api/auth/login') ||
    path.startsWith('/api/auth/register') ||
    path.startsWith('/api/auth/refresh') ||
    path.startsWith('/api/auth/logout') ||
    path.startsWith('/api/auth/supabase-session') ||
    path.startsWith('/api/auth/google-gis') ||
    path.startsWith('/api/auth/facebook/') ||
    path.startsWith('/api/auth/whatsapp/') ||
    path.startsWith('/api/auth/forgot-password') ||
    path.startsWith('/api/auth/reset-password')
  );
}

/**
 * Memastikan token akses tersedia sebelum permintaan terautentikasi dikirim,
 * sehingga tidak mengirim permintaan sebagai pengguna anonim ketika sesi persisten/Supabase ada.
 */
export async function ensureValidAuthToken(): Promise<string | null> {
  const existing = getAuthToken();
  if (existing) return existing;

  const hasRefresh = Boolean(getRefreshToken());
  if (!hasRefresh && !isSupabaseConfigured) {
    return null;
  }

  const refreshResult = await refreshAccessSession();
  if (refreshResult.ok) {
    return getAuthToken();
  }
  if (refreshResult.invalidated) {
    clearAuthSession();
    notifySessionInvalidated();
  }
  return getAuthToken();
}

async function parseResponseErrorBody(res: Response): Promise<{ error?: string; code?: string }> {
  const rawText = await res.text().catch(() => '');
  if (!rawText) return {};
  try {
    const parsed = JSON.parse(rawText) as { error?: string; message?: string; code?: string };
    return {
      error: parsed.error || parsed.message,
      code: parsed.code,
    };
  } catch {
    const cleanText = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (cleanText) {
      return { error: cleanText.slice(0, 240) };
    }
    return {};
  }
}

export async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const execute = async (bearerToken: string | null) => {
    const headers = new Headers(options.headers || {});
    if (bearerToken && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${bearerToken}`);
    } else if (bearerToken) {
      headers.set('Authorization', `Bearer ${bearerToken}`);
    }
    return fetch(path, {
      ...options,
      headers,
    });
  };

  let token = shouldSkipAutoRefresh(path) ? getAuthToken() : await ensureValidAuthToken();
  let res = await execute(token);

  if (
    res.status === 401 &&
    !shouldSkipAutoRefresh(path) &&
    (token || getRefreshToken() || isSupabaseConfigured)
  ) {
    const refreshResult = await refreshAccessSession();
    if (refreshResult.ok) {
      token = getAuthToken();
      res = await execute(token);
    } else if (refreshResult.invalidated) {
      clearAuthSession();
      notifySessionInvalidated();
    }
  }

  return res;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const executeRequest = async (bearerToken: string | null) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (bearerToken) {
      headers.Authorization = `Bearer ${bearerToken}`;
    }
    return fetch(path, {
      ...options,
      headers,
    });
  };

  let token = shouldSkipAutoRefresh(path) ? getAuthToken() : await ensureValidAuthToken();
  let res = await executeRequest(token);

  if (
    res.status === 401 &&
    !shouldSkipAutoRefresh(path) &&
    (token || getRefreshToken() || isSupabaseConfigured)
  ) {
    const refreshResult = await refreshAccessSession();
    if (refreshResult.ok) {
      token = getAuthToken();
      res = await executeRequest(token);
    } else if (refreshResult.invalidated) {
      clearAuthSession();
      notifySessionInvalidated();
    }
  }

  const rawText = await res.text().catch(() => '');
  let data: unknown = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = { rawText };
    }
  }

  if (!res.ok) {
    const errBody = data as {
      error?: string;
      message?: string;
      code?: string;
      rawText?: string;
      coinsBalance?: number;
      required?: number;
    };
    const fallbackText =
      typeof errBody.rawText === 'string' && errBody.rawText.trim()
        ? errBody.rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240)
        : '';
    throw new ApiError(
      errBody.error || errBody.message || fallbackText || `Permintaan gagal (${res.status})`,
      res.status,
      errBody.code,
      {
        coinsBalance: typeof errBody.coinsBalance === 'number' ? errBody.coinsBalance : undefined,
        required: typeof errBody.required === 'number' ? errBody.required : undefined,
      }
    );
  }
  return data as T;
}

export { parseResponseErrorBody };

// ============================================================================
// REAL-TIME LIVE STREAMING DATA SCHEMA (JivlawSocket)
// ============================================================================

export interface LiveViewerSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
}

export interface LiveViewerCountPayload {
  streamId: string;
  viewerCount: number;
  viewerPeak?: number;
  updatedAt?: string;
}

export interface LiveViewerJoinedPayload {
  streamId: string;
  user: LiveViewerSummary;
  viewerCount: number;
}

export interface LiveViewerLeftPayload {
  streamId: string;
  userId: string;
  viewerCount: number;
}

export type LiveCommentPayload = LiveCommentItem;

export interface LiveGiftBroadcastPayload extends LiveGiftEvent {
  totalGiftsCoins?: number;
  giftsCount?: number;
  guestStarsCount?: number;
  pkState?: LivePkState | null;
}

export interface LiveLikePayload {
  streamId: string;
  totalLikes: number;
  pkState: LivePkState | null;
}

export interface LiveGuestsPayload {
  streamId: string;
  guests: LiveStreamRoom['guests'];
  guestRequests: LiveGuestRequest[];
  guestInvites?: LiveGuestInvite[];
  multiGuest?: LiveMultiGuestConfig;
  allowGuests?: boolean;
  hostMicMuted?: boolean;
  hostCamOff?: boolean;
}

export interface LiveGuestInvitePayload {
  streamId: string;
  invite: LiveGuestInvite;
  serverNow: string;
}

export interface LiveGuestInviteResolvedPayload {
  streamId: string;
  inviteId: string;
  targetUserId: string;
  targetUsername?: string;
  targetDisplayName?: string;
  status: 'accepted' | 'declined' | 'expired' | 'cancelled';
}

export interface LiveGuestFollowedPayload {
  streamId: string;
  followerId: string;
  targetUserId: string;
  followersCount: number;
  followPoints: number;
  pointsAdded: number;
}

export interface LivePkPayload {
  streamId: string;
  pkState: LivePkState | null;
  hostPkWins?: number;
}

export interface LiveSettingsPayload {
  streamId: string;
  filterPreset?: string;
  effectPreset?: string;
  virtualBg?: string;
  beautyEnabled?: boolean;
  allowComments?: boolean;
  allowGuests?: boolean;
  privacy?: 'public' | 'followers' | 'private';
}

export interface LiveModerationPayload {
  streamId: string;
  blockedUserIds: string[];
  guests: LiveStreamRoom['guests'];
  viewerCount: number;
}

export interface LiveEndedPayload {
  streamId: string;
}

export interface LiveTreasureChestEventPayload {
  streamId: string;
  chest: TreasureChestRecord;
  serverNow: string;
}

export interface LiveRealtimeEventMap {
  'live:started': LiveStreamRoom;
  'live:viewer_count': LiveViewerCountPayload;
  'live:viewer_joined': LiveViewerJoinedPayload;
  'live:viewer_left': LiveViewerLeftPayload;
  'live:comment': LiveCommentPayload;
  'live:gift': LiveGiftBroadcastPayload;
  'live:like': LiveLikePayload;
  'live:guests': LiveGuestsPayload;
  'live:guest_invite': LiveGuestInvitePayload;
  'live:guest_invite_resolved': LiveGuestInviteResolvedPayload;
  'live:guest_followed': LiveGuestFollowedPayload;
  'live:rtc_signal': LiveRtcSignalPayload;
  'live:pk': LivePkPayload;
  'live:settings': LiveSettingsPayload;
  'live:moderation': LiveModerationPayload;
  'live:ended': LiveEndedPayload;
  'live:chest_created': LiveTreasureChestEventPayload;
  'live:chest_updated': LiveTreasureChestEventPayload;
  'live:chest_opened': LiveTreasureChestEventPayload;
  'live:chest_cancelled': LiveTreasureChestEventPayload;
}

export type LiveRealtimeEventName = keyof LiveRealtimeEventMap;

export type LiveRealtimeServerPacket = {
  [K in LiveRealtimeEventName]: {
    event: K;
    payload: LiveRealtimeEventMap[K];
  };
}[LiveRealtimeEventName];

export type JivlawSocketClientMessage =
  | { type: 'auth'; token: string }
  | { type: 'deauth' }
  | { type: 'live:join'; streamId: string }
  | { type: 'live:leave'; streamId: string }
  | { type: 'live:sync'; streamId: string }
  | ({ type: 'rtc:signal' } & Omit<LiveRtcSignalPayload, 'fromUserId'>);

export interface LiveRoomRealtimeHandlers {
  onViewerCount?: (payload: LiveViewerCountPayload) => void;
  onViewerJoined?: (payload: LiveViewerJoinedPayload) => void;
  onViewerLeft?: (payload: LiveViewerLeftPayload) => void;
  onComment?: (payload: LiveCommentPayload) => void;
  onGift?: (payload: LiveGiftBroadcastPayload) => void;
  onLike?: (payload: LiveLikePayload) => void;
  onGuests?: (payload: LiveGuestsPayload) => void;
  onGuestInvite?: (payload: LiveGuestInvitePayload) => void;
  onGuestInviteResolved?: (payload: LiveGuestInviteResolvedPayload) => void;
  onGuestFollowed?: (payload: LiveGuestFollowedPayload) => void;
  onRtcSignal?: (payload: LiveRtcSignalPayload) => void;
  onPk?: (payload: LivePkPayload) => void;
  onSettings?: (payload: LiveSettingsPayload) => void;
  onModeration?: (payload: LiveModerationPayload) => void;
  onEnded?: (payload: LiveEndedPayload) => void;
  onChestCreated?: (payload: LiveTreasureChestEventPayload) => void;
  onChestUpdated?: (payload: LiveTreasureChestEventPayload) => void;
  onChestOpened?: (payload: LiveTreasureChestEventPayload) => void;
  onChestCancelled?: (payload: LiveTreasureChestEventPayload) => void;
  onConnectionChange?: (connected: boolean) => void;
  onReconnected?: () => void;
  onAnyEvent?: (event: LiveRealtimeEventName) => void;
}

const LIVE_EVENT_NAMES: ReadonlySet<string> = new Set<LiveRealtimeEventName>([
  'live:started',
  'live:viewer_count',
  'live:viewer_joined',
  'live:viewer_left',
  'live:comment',
  'live:gift',
  'live:like',
  'live:guests',
  'live:guest_invite',
  'live:guest_invite_resolved',
  'live:guest_followed',
  'live:rtc_signal',
  'live:pk',
  'live:settings',
  'live:moderation',
  'live:ended',
  'live:chest_created',
  'live:chest_updated',
  'live:chest_opened',
  'live:chest_cancelled',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isLiveRealtimeEvent(event: string): event is LiveRealtimeEventName {
  return LIVE_EVENT_NAMES.has(event);
}

export function parseLiveViewerCountPayload(payload: unknown): LiveViewerCountPayload | null {
  if (!isRecord(payload) || typeof payload.streamId !== 'string') return null;
  const viewerCount = Number(payload.viewerCount);
  if (!Number.isFinite(viewerCount)) return null;
  return {
    streamId: payload.streamId,
    viewerCount: Math.max(0, Math.floor(viewerCount)),
    viewerPeak:
      typeof payload.viewerPeak === 'number' && Number.isFinite(payload.viewerPeak)
        ? Math.max(0, Math.floor(payload.viewerPeak))
        : undefined,
    updatedAt: typeof payload.updatedAt === 'string' ? payload.updatedAt : undefined,
  };
}

export function parseLiveViewerJoinedPayload(payload: unknown): LiveViewerJoinedPayload | null {
  if (!isRecord(payload) || typeof payload.streamId !== 'string' || !isRecord(payload.user)) {
    return null;
  }
  const { user } = payload;
  if (typeof user.id !== 'string' || typeof user.username !== 'string') return null;
  const viewerCount = Number(payload.viewerCount ?? 1);
  return {
    streamId: payload.streamId,
    user: {
      id: user.id,
      username: user.username,
      displayName: typeof user.displayName === 'string' ? user.displayName : user.username,
      avatarUrl: typeof user.avatarUrl === 'string' ? user.avatarUrl : '/favicon.png',
    },
    viewerCount: Number.isFinite(viewerCount) ? Math.max(1, Math.floor(viewerCount)) : 1,
  };
}

export function parseLiveCommentPayload(payload: unknown): LiveCommentPayload | null {
  if (!isRecord(payload)) return null;
  if (
    typeof payload.id !== 'string' ||
    typeof payload.streamId !== 'string' ||
    typeof payload.userId !== 'string' ||
    typeof payload.username !== 'string' ||
    typeof payload.content !== 'string'
  ) {
    return null;
  }
  return {
    id: payload.id,
    streamId: payload.streamId,
    userId: payload.userId,
    username: payload.username,
    displayName:
      typeof payload.displayName === 'string' && payload.displayName.trim()
        ? payload.displayName.trim()
        : undefined,
    avatarUrl: typeof payload.avatarUrl === 'string' ? payload.avatarUrl : '',
    replyToUsername:
      typeof payload.replyToUsername === 'string' ? payload.replyToUsername : null,
    commentType: payload.commentType === 'gift' ? 'gift' : undefined,
    content: payload.content,
    createdAt:
      typeof payload.createdAt === 'string' ? payload.createdAt : new Date().toISOString(),
  };
}

export function parseLiveGiftBroadcastPayload(payload: unknown): LiveGiftBroadcastPayload | null {
  if (!isRecord(payload)) return null;
  if (
    typeof payload.id !== 'string' ||
    typeof payload.streamId !== 'string' ||
    typeof payload.senderId !== 'string' ||
    typeof payload.giftCode !== 'string' ||
    typeof payload.giftName !== 'string'
  ) {
    return null;
  }
  const coinValue = Number(payload.coinValue);
  if (!Number.isFinite(coinValue) || coinValue < 0) return null;
  return {
    id: payload.id,
    streamId: payload.streamId,
    senderId: payload.senderId,
    senderName: typeof payload.senderName === 'string' ? payload.senderName : 'Penonton',
    senderAvatar: typeof payload.senderAvatar === 'string' ? payload.senderAvatar : undefined,
    recipientId: typeof payload.recipientId === 'string' ? payload.recipientId : undefined,
    recipientName: typeof payload.recipientName === 'string' ? payload.recipientName : undefined,
    giftCode: payload.giftCode,
    giftName: payload.giftName,
    giftImageUrl: typeof payload.giftImageUrl === 'string' ? payload.giftImageUrl : undefined,
    unitCoins:
      typeof payload.unitCoins === 'number' && Number.isFinite(payload.unitCoins)
        ? payload.unitCoins
        : undefined,
    coinValue,
    giftCount:
      typeof payload.giftCount === 'number' && Number.isFinite(payload.giftCount)
        ? Math.max(1, Math.floor(payload.giftCount))
        : 1,
    category: typeof payload.category === 'string' ? payload.category : undefined,
    tier: typeof payload.tier === 'string' ? payload.tier : undefined,
    isMagicLexSpecial: Boolean(payload.isMagicLexSpecial),
    createdAt:
      typeof payload.createdAt === 'string' ? payload.createdAt : new Date().toISOString(),
    totalGiftsCoins:
      typeof payload.totalGiftsCoins === 'number' && Number.isFinite(payload.totalGiftsCoins)
        ? payload.totalGiftsCoins
        : undefined,
    giftsCount:
      typeof payload.giftsCount === 'number' && Number.isFinite(payload.giftsCount)
        ? payload.giftsCount
        : undefined,
    pkState: (payload.pkState as LivePkState | null | undefined) ?? undefined,
  };
}

type WsListener = (event: string, payload: unknown) => void;
type ConnectionListener = (connected: boolean) => void;

export class JivLawSocket {
  private ws: WebSocket | null = null;
  private listeners = new Set<WsListener>();
  private connectionListeners = new Set<ConnectionListener>();
  private reconnectTimer: number | null = null;
  private currentLiveRoomId: string | null = null;
  private hasConnectedOnce = false;

  private sendPacket(message: JivlawSocketClientMessage): boolean {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
      return true;
    }
    return false;
  }

  private notifyConnection(connected: boolean) {
    this.connectionListeners.forEach((cb) => cb(connected));
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  connect() {
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      const wasReconnect = this.hasConnectedOnce;
      this.hasConnectedOnce = true;

      const token = getAuthToken();
      if (token) {
        this.sendPacket({ type: 'auth', token });
      }
      if (this.currentLiveRoomId) {
        this.sendPacket({ type: 'live:join', streamId: this.currentLiveRoomId });
      }
      this.notifyConnection(true);
      if (wasReconnect) {
        this.listeners.forEach((cb) => cb('socket:reconnected', { streamId: this.currentLiveRoomId }));
      }
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg?.event) {
          this.listeners.forEach((cb) => cb(msg.event, msg.payload));
        }
      } catch {
        // Ignore malformed packets
      }
    };

    ws.onerror = () => {
      // Handled gracefully by onclose reconnect loop
    };

    ws.onclose = () => {
      this.ws = null;
      this.notifyConnection(false);
      if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = window.setTimeout(() => this.connect(), 2500);
    };
  }

  authenticate() {
    const token = getAuthToken();
    if (token && this.sendPacket({ type: 'auth', token }) && this.currentLiveRoomId) {
      // Re-register room membership as the newly authenticated user so viewer count & notifications sync
      this.sendPacket({ type: 'live:join', streamId: this.currentLiveRoomId });
    }
  }

  deauthenticate() {
    this.sendPacket({ type: 'deauth' });
  }

  joinLiveRoom(streamId: string) {
    this.currentLiveRoomId = streamId;
    this.connect();
    this.sendPacket({ type: 'live:join', streamId });
  }

  leaveLiveRoom(streamId: string) {
    if (this.currentLiveRoomId === streamId) {
      this.currentLiveRoomId = null;
    }
    this.sendPacket({ type: 'live:leave', streamId });
  }

  syncLiveRoom(streamId: string) {
    this.sendPacket({ type: 'live:sync', streamId });
  }

  sendRtcSignal(payload: Omit<LiveRtcSignalPayload, 'fromUserId'>): boolean {
    return this.sendPacket({ type: 'rtc:signal', ...payload });
  }

  onConnectionChange(listener: ConnectionListener): () => void {
    this.connectionListeners.add(listener);
    listener(this.isConnected());
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  subscribe(listener: WsListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  onLive<K extends LiveRealtimeEventName>(
    eventName: K,
    handler: (payload: LiveRealtimeEventMap[K]) => void
  ): () => void {
    return this.subscribe((event, payload) => {
      if (event === eventName) {
        handler(payload as LiveRealtimeEventMap[K]);
      }
    });
  }

  subscribeLive(streamId: string, handlers: LiveRoomRealtimeHandlers): () => void {
    const unsubConn = this.onConnectionChange((connected) => {
      handlers.onConnectionChange?.(connected);
    });

    const unsubEvents = this.subscribe((event, payload) => {
      if (event === 'socket:reconnected') {
        const meta = isRecord(payload) ? payload : null;
        if (!meta?.streamId || meta.streamId === streamId) {
          this.syncLiveRoom(streamId);
          handlers.onReconnected?.();
        }
        return;
      }

      if (!isLiveRealtimeEvent(event) || !isRecord(payload)) return;
      const payloadStreamId = event === 'live:started' ? payload.id : payload.streamId;
      if (payloadStreamId !== streamId) return;

      handlers.onAnyEvent?.(event);

      switch (event) {
        case 'live:viewer_count': {
          const parsed = parseLiveViewerCountPayload(payload);
          if (parsed) handlers.onViewerCount?.(parsed);
          break;
        }
        case 'live:viewer_joined': {
          const parsed = parseLiveViewerJoinedPayload(payload);
          if (parsed) handlers.onViewerJoined?.(parsed);
          break;
        }
        case 'live:viewer_left': {
          handlers.onViewerLeft?.(payload as unknown as LiveViewerLeftPayload);
          break;
        }
        case 'live:comment': {
          const parsed = parseLiveCommentPayload(payload);
          if (parsed) handlers.onComment?.(parsed);
          break;
        }
        case 'live:gift': {
          const parsed = parseLiveGiftBroadcastPayload(payload);
          if (parsed) handlers.onGift?.(parsed);
          break;
        }
        case 'live:like': {
          handlers.onLike?.(payload as unknown as LiveLikePayload);
          break;
        }
        case 'live:guests': {
          handlers.onGuests?.(payload as unknown as LiveGuestsPayload);
          break;
        }
        case 'live:guest_invite': {
          handlers.onGuestInvite?.(payload as unknown as LiveGuestInvitePayload);
          break;
        }
        case 'live:guest_invite_resolved': {
          handlers.onGuestInviteResolved?.(payload as unknown as LiveGuestInviteResolvedPayload);
          break;
        }
        case 'live:guest_followed': {
          handlers.onGuestFollowed?.(payload as unknown as LiveGuestFollowedPayload);
          break;
        }
        case 'live:rtc_signal': {
          handlers.onRtcSignal?.(payload as unknown as LiveRtcSignalPayload);
          break;
        }
        case 'live:pk': {
          handlers.onPk?.(payload as unknown as LivePkPayload);
          break;
        }
        case 'live:settings': {
          handlers.onSettings?.(payload as unknown as LiveSettingsPayload);
          break;
        }
        case 'live:moderation': {
          handlers.onModeration?.(payload as unknown as LiveModerationPayload);
          break;
        }
        case 'live:ended': {
          handlers.onEnded?.(payload as unknown as LiveEndedPayload);
          break;
        }
        case 'live:chest_created': {
          handlers.onChestCreated?.(payload as unknown as LiveTreasureChestEventPayload);
          break;
        }
        case 'live:chest_updated': {
          handlers.onChestUpdated?.(payload as unknown as LiveTreasureChestEventPayload);
          break;
        }
        case 'live:chest_opened': {
          handlers.onChestOpened?.(payload as unknown as LiveTreasureChestEventPayload);
          break;
        }
        case 'live:chest_cancelled': {
          handlers.onChestCancelled?.(payload as unknown as LiveTreasureChestEventPayload);
          break;
        }
      }
    });

    return () => {
      unsubConn();
      unsubEvents();
    };
  }
}

export { JivLawSocket as JivlawSocket };
export const jivlawSocket = new JivLawSocket();

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

import {
  createClient,
  type AuthChangeEvent,
  type Session,
  type SupabaseClient,
  type User,
} from '@supabase/supabase-js';
import type { LivePkState, UserProfile } from '../types/jivlaw';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;

export const SUPABASE_AUTH_STORAGE_KEY = 'jivlaw_supabase_auth';
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const INITIAL_OAUTH_SEARCH =
  typeof window !== 'undefined' ? window.location.search || '' : '';
export const INITIAL_OAUTH_HASH =
  typeof window !== 'undefined' ? window.location.hash || '' : '';

export const IS_OAUTH_POPUP_WINDOW =
  typeof window !== 'undefined' &&
  (window.name === 'jivlaw_google_oauth' ||
    window.name === 'jivlaw_facebook_oauth' ||
    (Boolean(window.opener && !window.opener.closed) &&
      !/[?&](fb_ticket|fb_auth_error)=/.test(INITIAL_OAUTH_SEARCH) &&
      (/[?&](code|error)=/.test(INITIAL_OAUTH_SEARCH) ||
        /(^|[#&])(access_token|refresh_token|error)=/.test(INITIAL_OAUTH_HASH))));

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          storageKey: SUPABASE_AUTH_STORAGE_KEY,
          storage: typeof window !== 'undefined' ? window.localStorage : undefined,
        },
      })
    : null;

export function hasPendingSupabaseCallback(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const search = window.location.search || INITIAL_OAUTH_SEARCH || '';
    const hash = window.location.hash || INITIAL_OAUTH_HASH || '';
    if (
      /[?&](fb_ticket|fb_auth_error|error)=/.test(search) ||
      /(^|[#&])(access_token|refresh_token|error)=/.test(hash)
    ) {
      return true;
    }
    if (!isSupabaseConfigured) return false;
    if (/[?&]code=/.test(search)) {
      return true;
    }
    const rawStored = window.localStorage.getItem(SUPABASE_AUTH_STORAGE_KEY);
    if (!rawStored) return false;
    try {
      const parsed = JSON.parse(rawStored) as {
        access_token?: string;
        refresh_token?: string;
        currentSession?: { access_token?: string; refresh_token?: string };
      } | null;
      return Boolean(
        parsed?.access_token ||
          parsed?.refresh_token ||
          parsed?.currentSession?.access_token ||
          parsed?.currentSession?.refresh_token
      );
    } catch {
      return false;
    }
  } catch {
    return false;
  }
}

export async function getOrRefreshSupabaseSession(): Promise<Session | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    const session = data?.session ?? null;
    if (!session) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    const expiresAt = session.expires_at ?? 0;
    // Proactively refresh if expired or expiring within 90 seconds
    if (expiresAt > 0 && expiresAt - nowSec < 90) {
      const refreshed = await supabase.auth.refreshSession();
      if (!refreshed.error && refreshed.data?.session) {
        return refreshed.data.session;
      }
    }
    return session;
  } catch {
    return null;
  }
}

const codeExchangePromises = new Map<string, Promise<{ session: Session | null; error: Error | null }>>();
const consumedOAuthCodes = new Set<string>();

export async function exchangeSupabaseCodeOnce(
  code: string
): Promise<{ session: Session | null; error: Error | null }> {
  const cleanCode = code.trim();
  if (!supabase || !cleanCode) {
    return {
      session: null,
      error: new Error('Konfigurasi Supabase OAuth belum aktif pada environment.'),
    };
  }
  if (consumedOAuthCodes.has(cleanCode)) {
    const { data } = await supabase.auth.getSession();
    return { session: data?.session ?? null, error: null };
  }
  const existing = codeExchangePromises.get(cleanCode);
  if (existing) {
    return existing;
  }
  const promise = supabase.auth
    .exchangeCodeForSession(cleanCode)
    .then(({ data, error }) => {
      if (!error) {
        consumedOAuthCodes.add(cleanCode);
      }
      return {
        session: data?.session ?? null,
        error: error ? new Error(error.message || 'OAuth code exchange failed') : null,
      };
    })
    .finally(() => {
      codeExchangePromises.delete(cleanCode);
    });
  codeExchangePromises.set(cleanCode, promise);
  return promise;
}

export function mapSupabaseUserToProfile(supaUser: User): UserProfile {
  const metadata = (supaUser.user_metadata || {}) as Record<string, unknown>;
  const rawEmail = typeof supaUser.email === 'string' ? supaUser.email.trim().toLowerCase() : '';
  const rawName =
    (typeof metadata.full_name === 'string' && metadata.full_name.trim()) ||
    (typeof metadata.name === 'string' && metadata.name.trim()) ||
    '';
  const rawHandle =
    (typeof metadata.preferred_username === 'string' && metadata.preferred_username.trim()) ||
    (typeof metadata.username === 'string' && metadata.username.trim()) ||
    rawName ||
    (rawEmail ? rawEmail.split('@')[0] : '') ||
    `creator_${supaUser.id.slice(0, 6)}`;
  const cleanUsername =
    rawHandle
      .toLowerCase()
      .replace(/[^a-z0-9._]/g, '')
      .slice(0, 24) || `creator_${supaUser.id.slice(0, 6)}`;
  const avatarUrl =
    (typeof metadata.avatar_url === 'string' && metadata.avatar_url.trim()) ||
    (typeof metadata.picture === 'string' && metadata.picture.trim()) ||
    '/icon.svg';

  return {
    id: supaUser.id,
    email: rawEmail || undefined,
    username: cleanUsername.length >= 3 ? cleanUsername : `${cleanUsername}_jl`,
    displayName: rawName || cleanUsername,
    bio: '',
    avatarUrl,
    isPrivate: false,
    emailVerified: Boolean(supaUser.email_confirmed_at || rawEmail),
    supabaseUserId: supaUser.id,
    followersCount: 0,
    followingCount: 0,
    starsCount: 0,
    createdAt: supaUser.created_at || new Date().toISOString(),
  };
}

export function subscribeSupabaseAuthChanges(
  handler: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  if (!supabase) return () => undefined;
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    handler(event, session);
  });
  return () => {
    subscription.unsubscribe();
  };
}

export async function signOutSupabase(): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // Ignore storage/network errors during sign-out cleanup
  }
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SUPABASE_AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage cleanup errors
  }
}

export async function establishSupabaseBrowserSession(
  accessToken: string,
  refreshToken: string
): Promise<boolean> {
  if (!supabase || !accessToken || !refreshToken) return false;
  try {
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    return !error && Boolean(data?.session?.access_token);
  } catch {
    return false;
  }
}

function isLocalhostUrl(urlStr?: string | null): boolean {
  if (!urlStr) return false;
  try {
    const parsed = new URL(urlStr);
    return /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(parsed.hostname);
  } catch {
    return /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(urlStr);
  }
}

export async function signInWithGoogleOAuth(options?: {
  skipBrowserRedirect?: boolean;
  promptSelectAccount?: boolean;
  redirectTo?: string;
}): Promise<string | null> {
  if (!supabase) {
    throw new Error('Konfigurasi Supabase OAuth belum aktif pada environment.');
  }
  const browserCallback =
    typeof window !== 'undefined' && !isLocalhostUrl(window.location.origin)
      ? `${window.location.origin}/api/auth/supabase-callback`
      : undefined;
  const optionCallback =
    options?.redirectTo && !isLocalhostUrl(options.redirectTo) ? options.redirectTo : undefined;
  const effectiveRedirectTo =
    optionCallback ||
    browserCallback ||
    options?.redirectTo ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/api/auth/supabase-callback`
      : undefined);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: effectiveRedirectTo,
      skipBrowserRedirect: options?.skipBrowserRedirect ?? true,
      queryParams: {
        prompt: options?.promptSelectAccount === false ? 'consent' : 'select_account',
        access_type: 'offline',
      },
    },
  });
  if (error) throw error;
  if (!data?.url) return null;

  if (effectiveRedirectTo && !isLocalhostUrl(effectiveRedirectTo)) {
    try {
      const parsedAuthUrl = new URL(data.url);
      const currentRedirectTo = parsedAuthUrl.searchParams.get('redirect_to');
      if (!currentRedirectTo || isLocalhostUrl(currentRedirectTo)) {
        parsedAuthUrl.searchParams.set('redirect_to', effectiveRedirectTo);
        return parsedAuthUrl.toString();
      }
    } catch {
      // Return data.url as-is if URL parsing fails
    }
  }
  return data.url;
}

export async function signInWithSupabaseGoogleIdToken(idToken: string): Promise<string | null> {
  if (!supabase || !idToken) return null;
  try {
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
    });
    if (error || !data?.session?.access_token) return null;
    return data.session.access_token;
  } catch {
    return null;
  }
}

export async function resolveSupabaseGoogleCallback(
  search: string,
  hash: string
): Promise<string> {
  if (!supabase) {
    throw new Error('Konfigurasi Supabase OAuth belum aktif pada environment.');
  }
  const searchParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);

  const oauthError = searchParams.get('error') || hashParams.get('error');
  const oauthErrorCode = searchParams.get('error_code') || hashParams.get('error_code');
  const oauthErrorDesc =
    searchParams.get('error_description') || hashParams.get('error_description') || '';

  if (oauthError) {
    if (
      oauthError === 'access_denied' ||
      /access_denied|user_denied|cancel/i.test(`${oauthError} ${oauthErrorCode} ${oauthErrorDesc}`)
    ) {
      throw new Error('GOOGLE_LOGIN_CANCELLED');
    }
    throw new Error(oauthErrorDesc || 'GOOGLE_LOGIN_FAILED');
  }

  const code = searchParams.get('code');
  if (code) {
    const { session, error } = await exchangeSupabaseCodeOnce(code);
    if (!error && session?.access_token) {
      return session.access_token;
    }
    const fallbackSession = await getOrRefreshSupabaseSession();
    if (fallbackSession?.access_token) {
      return fallbackSession.access_token;
    }
    throw new Error(error?.message || 'GOOGLE_LOGIN_FAILED');
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token') || '';
  if (accessToken) {
    if (refreshToken) {
      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
    }
    return accessToken;
  }

  const existing = await getOrRefreshSupabaseSession();
  if (existing?.access_token) {
    return existing.access_token;
  }

  throw new Error('GOOGLE_LOGIN_FAILED');
}

export async function signInWithFacebookOAuth(redirectTo?: string): Promise<string | null> {
  if (!supabase) {
    throw new Error('Konfigurasi Supabase OAuth belum aktif pada environment.');
  }
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'facebook',
    options: {
      redirectTo: redirectTo || `${window.location.origin}/api/auth/facebook/supabase-callback`,
      scopes: 'public_profile',
      skipBrowserRedirect: true,
    },
  });
  if (error) throw error;
  return data?.url || null;
}

export async function resolveSupabaseFacebookCallback(
  search: string,
  hash: string
): Promise<string> {
  if (!supabase) {
    throw new Error('Konfigurasi Supabase OAuth belum aktif pada environment.');
  }
  const searchParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);

  const oauthError = searchParams.get('error') || hashParams.get('error');
  const oauthErrorCode = searchParams.get('error_code') || hashParams.get('error_code');
  const oauthErrorDesc =
    searchParams.get('error_description') || hashParams.get('error_description') || '';

  if (oauthError) {
    if (
      oauthError === 'access_denied' ||
      /access_denied|user_denied|cancel/i.test(`${oauthError} ${oauthErrorCode} ${oauthErrorDesc}`)
    ) {
      throw new Error('FACEBOOK_LOGIN_CANCELLED');
    }
    throw new Error(oauthErrorDesc || 'FACEBOOK_LOGIN_FAILED');
  }

  const code = searchParams.get('code');
  if (code) {
    const { session, error } = await exchangeSupabaseCodeOnce(code);
    if (!error && session?.access_token) {
      return session.access_token;
    }
    const fallbackSession = await getOrRefreshSupabaseSession();
    if (fallbackSession?.access_token) {
      return fallbackSession.access_token;
    }
    throw new Error(error?.message || 'FACEBOOK_LOGIN_FAILED');
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token') || '';
  if (accessToken) {
    if (refreshToken) {
      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
    }
    return accessToken;
  }

  const existing = await getOrRefreshSupabaseSession();
  if (existing?.access_token) {
    return existing.access_token;
  }

  throw new Error('FACEBOOK_LOGIN_FAILED');
}

export async function syncLiveRoomToSupabase(payload: {
  id: string;
  host_id: string;
  title: string;
  category?: string;
  cover_url?: string;
  privacy?: string;
  allow_comments?: boolean;
  allow_guests?: boolean;
  filter_preset?: string;
  effect_preset?: string;
  virtual_bg?: string;
  beauty_enabled?: boolean;
  status?: 'active' | 'ended';
  viewer_count?: number;
  viewer_peak?: number;
  total_likes?: number;
  total_gifts_coins?: number;
  gifts_count?: number;
  ended_at?: string;
}) {
  if (!supabase) return;
  try {
    await supabase.from('live_streams').upsert(payload, { onConflict: 'id' });
  } catch {
    // Non-blocking sync when external RLS/network differs
  }
}

export async function syncLiveCommentToSupabase(payload: {
  id: string;
  stream_id: string;
  user_id: string;
  reply_to_username?: string | null;
  content: string;
}) {
  if (!supabase) return;
  try {
    await supabase.from('live_comments').insert(payload);
  } catch {
    // Ignore when local session user is not mapped in Supabase Auth
  }
}

export async function syncLiveGiftToSupabase(payload: {
  id: string;
  request_id?: string;
  stream_id: string;
  sender_id: string;
  recipient_id?: string;
  gift_code: string;
  gift_name: string;
  unit_coins?: number;
  coin_value: number;
  gift_count?: number;
  category?: string;
  tier?: string;
}) {
  if (!supabase) return;
  try {
    await supabase.from('live_gifts').upsert(payload, { onConflict: 'id' });
  } catch {
    // Ignore when external session not active
  }
}

export async function syncWalletTransactionToSupabase(payload: {
  id: string;
  wallet_id: string;
  type: 'gift_received' | 'gift_sent' | 'creator_reward' | 'ad_revenue' | 'live_income' | 'withdraw_demo';
  amount_coins: number;
  description: string;
  status?: 'demo_completed' | 'pending_gateway';
}) {
  if (!supabase) return;
  try {
    await supabase.from('wallet_transactions').upsert(payload, { onConflict: 'id' });
  } catch {
    // Ignore when RLS restricts direct client wallet_transactions writes
  }
}

export function subscribeSupabaseLiveRoom(
  streamId: string,
  onStatsUpdate: (stats: { viewerCount?: number; totalLikes?: number; totalGiftsCoins?: number }) => void
): () => void {
  if (!supabase) return () => undefined;
  try {
    const channel = supabase
      .channel(`jivlaw-live-${streamId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'live_streams', filter: `id=eq.${streamId}` },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          onStatsUpdate({
            viewerCount: typeof row.viewer_count === 'number' ? row.viewer_count : undefined,
            totalLikes: typeof row.total_likes === 'number' ? row.total_likes : undefined,
            totalGiftsCoins: typeof row.total_gifts_coins === 'number' ? row.total_gifts_coins : undefined,
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  } catch {
    return () => undefined;
  }
}

export function subscribeSupabasePkWinStreak(
  canonicalHostKey: string,
  onWinsChange: (wins: number) => void
): () => void {
  if (!supabase || !canonicalHostKey) return () => undefined;
  try {
    const settingKey = `pk_wins:${canonicalHostKey}`;
    const channel = supabase
      .channel(`jivlaw-pk-wins-${canonicalHostKey}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'admin_settings',
          filter: `setting_key=eq.${settingKey}`,
        },
        (payload) => {
          const row = (payload.new || {}) as { setting_value?: string | null };
          const parsed = Number(row.setting_value);
          if (Number.isFinite(parsed) && parsed >= 0) {
            onWinsChange(Math.floor(parsed));
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  } catch {
    return () => undefined;
  }
}

export function subscribeSupabasePkStreamState(
  streamId: string,
  onPkStreamUpdate: (payload: {
    pkState: LivePkState | null;
    hostPkWins?: number;
    updatedSeq?: number;
  }) => void
): () => void {
  if (!supabase || !streamId) return () => undefined;
  try {
    const settingKey = `pk_stream_state:${streamId}`;
    const channel = supabase
      .channel(`jivlaw-pk-stream-${streamId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'admin_settings',
          filter: `setting_key=eq.${settingKey}`,
        },
        (payload) => {
          const row = (payload.new || {}) as { setting_value?: string | null };
          if (!row.setting_value) return;
          try {
            const parsed = JSON.parse(row.setting_value) as {
              pkState?: LivePkState | null;
              hostPkWins?: number;
              updatedSeq?: number;
            };
            if (parsed && 'pkState' in parsed) {
              onPkStreamUpdate({
                pkState: parsed.pkState ?? null,
                hostPkWins:
                  typeof parsed.hostPkWins === 'number' ? parsed.hostPkWins : undefined,
                updatedSeq:
                  typeof parsed.updatedSeq === 'number' ? parsed.updatedSeq : undefined,
              });
            }
          } catch {
            // ignore malformed JSON
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  } catch {
    return () => undefined;
  }
}

export interface SupabaseBucketStatus {
  configured: boolean;
  bucketExists: boolean;
  bucketName: string;
  error?: string;
}

export async function checkSupabaseVideoBucket(bucketName = 'videos'): Promise<SupabaseBucketStatus> {
  if (!supabase) {
    return { configured: false, bucketExists: false, bucketName };
  }
  try {
    const { data, error } = await supabase.storage.listBuckets();
    if (error) {
      const msg = error.message || '';
      if (/row-level security|permission|unauthorized|forbidden/i.test(msg)) {
        // Anon role may not list buckets even when public/RLS uploads work; verify via list('')
        const listProbe = await supabase.storage.from(bucketName).list('', { limit: 1 });
        if (!listProbe.error) {
          return { configured: true, bucketExists: true, bucketName };
        }
      }
      return { configured: true, bucketExists: false, bucketName, error: msg };
    }
    const found = (data || []).some((b) => b.name === bucketName || b.id === bucketName);
    if (!found) {
      return {
        configured: true,
        bucketExists: false,
        bucketName,
        error: `Bucket Supabase "${bucketName}" belum ditemukan. Pastikan bucket "${bucketName}" tersedia di Supabase Storage.`,
      };
    }
    return { configured: true, bucketExists: true, bucketName };
  } catch (err) {
    return {
      configured: true,
      bucketExists: false,
      bucketName,
      error: (err as Error).message,
    };
  }
}

function formatSupabaseStorageError(rawMessage: string, bucketName = 'videos'): string {
  const lower = rawMessage.toLowerCase();
  if (
    lower.includes('row-level security') ||
    lower.includes('rls') ||
    lower.includes('403') ||
    lower.includes('unauthorized') ||
    lower.includes('not allowed')
  ) {
    return `Akses unggah ke Supabase Storage (${bucketName}) ditolak oleh kebijakan RLS. Pastikan pengguna sudah masuk atau kebijakan RLS bucket "${bucketName}" mengizinkan unggahan.`;
  }
  if (lower.includes('bucket not found') || lower.includes('404')) {
    return `Bucket penyimpanan Supabase "${bucketName}" tidak ditemukan.`;
  }
  if (lower.includes('payload too large') || lower.includes('413')) {
    return 'Ukuran video melebihi batas bucket Supabase Storage.';
  }
  return `Gagal mengunggah video ke Supabase Storage: ${rawMessage}`;
}

async function uploadViaTusResumable(
  file: Blob,
  objectPath: string,
  contentType: string,
  bucketName: string,
  accessToken: string,
  onProgress?: (percent: number) => void
): Promise<boolean> {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/upload/resumable`;
  const metadataPairs = [
    `bucketName ${btoa(bucketName)}`,
    `objectName ${btoa(objectPath)}`,
    `contentType ${btoa(contentType)}`,
    `cacheControl ${btoa('3600')}`,
  ].join(',');

  const createRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
      'Tus-Resumable': '1.0.0',
      'Upload-Length': String(file.size),
      'Upload-Metadata': metadataPairs,
      'x-upsert': 'false',
    },
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => createRes.statusText);
    throw new Error(formatSupabaseStorageError(`${createRes.status} ${errText}`, bucketName));
  }

  const uploadLocation = createRes.headers.get('location') || '';
  const patchUrl = uploadLocation.startsWith('http')
    ? uploadLocation
    : `${supabaseUrl.replace(/\/+$/, '')}${uploadLocation.startsWith('/') ? '' : '/'}${uploadLocation}`;

  const chunkSize = 5 * 1024 * 1024;
  let offset = 0;

  while (offset < file.size) {
    const end = Math.min(file.size, offset + chunkSize);
    const slice = file.slice(offset, end);

    const patchRes = await fetch(patchUrl, {
      method: 'PATCH',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken}`,
        'Tus-Resumable': '1.0.0',
        'Upload-Offset': String(offset),
        'Content-Type': 'application/offset+octet-stream',
      },
      body: slice,
    });

    if (!patchRes.ok) {
      const errText = await patchRes.text().catch(() => patchRes.statusText);
      throw new Error(formatSupabaseStorageError(`${patchRes.status} ${errText}`, bucketName));
    }

    const nextOffsetHeader = patchRes.headers.get('upload-offset');
    offset = nextOffsetHeader ? Number(nextOffsetHeader) : end;
    onProgress?.(Math.min(99, Math.round((offset / file.size) * 100)));
  }

  onProgress?.(100);
  return true;
}

export async function uploadMediaToSupabaseStorage(
  blob: Blob,
  authorId: string,
  fileExt = 'mp4',
  options?: {
    fileName?: string;
    bucketName?: string;
    prefix?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<{ publicUrl: string; storagePath: string } | null> {
  if (!supabase || !supabaseUrl || !supabaseAnonKey) return null;
  const session = await getOrRefreshSupabaseSession();
  const accessToken = session?.access_token;
  if (!accessToken || !session?.user?.id) {
    // Tanpa sesi Supabase terautentikasi di browser, unggahan Supabase Storage ditangani oleh backend.
    return null;
  }

  const bucketName = options?.bucketName || 'videos';
  const cleanExt = fileExt.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'mp4';
  const safeBaseName =
    (options?.fileName || 'video')
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 48) || 'video';
  // Gunakan auth.uid() (session.user.id) pada folder awal agar lolos RLS storage.foldername(name)[1] = auth.uid()
  const folderOwner = session.user.id || authorId;
  const prefix = options?.prefix ? `${options.prefix.replace(/[^a-zA-Z0-9_-]/g, '')}-` : '';
  const objectPath = `${folderOwner}/${prefix}${Date.now()}-${safeBaseName}-${Math.random().toString(36).slice(2, 8)}.${cleanExt}`;
  const contentType = blob.type || (cleanExt === 'jpg' || cleanExt === 'jpeg' ? 'image/jpeg' : 'video/mp4');

  // Gunakan TUS resumable untuk file besar (> 5 MB) agar tahan koneksi lambat/terputus
  if (blob.size > 5 * 1024 * 1024) {
    await uploadViaTusResumable(
      blob,
      objectPath,
      contentType,
      bucketName,
      accessToken,
      options?.onProgress
    );
  } else {
    options?.onProgress?.(25);
    const { error } = await supabase.storage.from(bucketName).upload(objectPath, blob, {
      contentType,
      upsert: false,
    });
    if (error) {
      throw new Error(formatSupabaseStorageError(error.message || 'Upload error', bucketName));
    }
    options?.onProgress?.(100);
  }

  const { data } = supabase.storage.from(bucketName).getPublicUrl(objectPath);
  if (!data?.publicUrl) {
    throw new Error('Gagal mendapatkan URL publik video dari Supabase Storage.');
  }
  return { publicUrl: data.publicUrl, storagePath: objectPath };
}

export async function uploadVideoToSupabaseStorage(
  videoBlob: Blob,
  authorId: string,
  fileExt = 'mp4',
  options?: {
    fileName?: string;
    bucketName?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<string | null> {
  const uploaded = await uploadMediaToSupabaseStorage(videoBlob, authorId, fileExt, options);
  return uploaded?.publicUrl || null;
}

export async function deleteSupabaseStorageObjectsClient(
  paths: (string | null | undefined)[],
  bucketName = 'videos'
): Promise<void> {
  if (!supabase) return;
  const cleanPaths = Array.from(
    new Set(
      paths
        .map((p) => (typeof p === 'string' ? p.replace(/^\/+/, '').trim() : ''))
        .filter(Boolean)
    )
  );
  if (cleanPaths.length === 0) return;
  try {
    await supabase.storage.from(bucketName).remove(cleanPaths);
  } catch {
    // Non-blocking cleanup
  }
}

async function ensureClientSupabaseProfileRow(
  session: Session
): Promise<boolean> {
  if (!supabase || !session?.user?.id) return false;
  try {
    const existing = await supabase
      .from('profiles')
      .select('id')
      .eq('id', session.user.id)
      .maybeSingle();
    if (!existing.error && existing.data?.id) {
      return true;
    }

    const emailBase = (session.user.email || '').split('@')[0] || 'creator';
    const cleanUsername =
      emailBase.toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 20) ||
      `creator_${session.user.id.slice(0, 6)}`;
    const fullName =
      (session.user.user_metadata?.full_name as string | undefined) ||
      (session.user.user_metadata?.name as string | undefined) ||
      cleanUsername;
    const avatarUrl =
      (session.user.user_metadata?.avatar_url as string | undefined) ||
      (session.user.user_metadata?.picture as string | undefined) ||
      '';

    const up = await supabase.from('profiles').upsert(
      {
        id: session.user.id,
        username: `${cleanUsername}_${session.user.id.slice(0, 4)}`,
        full_name: fullName,
        avatar_url: avatarUrl,
      },
      { onConflict: 'id' }
    );
    if (!up.error) return true;

    const fallbackUp = await supabase.from('profiles').upsert(
      {
        id: session.user.id,
        username: `${cleanUsername}_${session.user.id.slice(0, 4)}`,
        display_name: fullName,
        avatar_url: avatarUrl,
      },
      { onConflict: 'id' }
    );
    return !fallbackUp.error;
  } catch {
    return false;
  }
}

export async function syncPostToSupabase(payload: {
  id: string;
  author_id: string;
  video_url: string;
  storage_path?: string;
  cover_url?: string;
  caption: string;
  hashtags?: string[];
  category?: string;
  sound_id?: string | null;
  sound_title?: string;
  audio_mix?: unknown;
  audience?: 'public' | 'private';
  status?: 'published' | 'draft';
  allow_comments?: boolean;
  allow_duet?: boolean;
  allow_stitch?: boolean;
  allow_download?: boolean;
  allow_sound_reuse?: boolean;
  allow_ad_attribution?: boolean;
  filter_preset?: string;
  text_overlay?: unknown;
  trim_start?: number;
  trim_end?: number;
  video_file_name?: string;
  video_size_bytes?: number;
  video_duration_seconds?: number;
  video_mime_type?: string;
  client_upload_id?: string;
  created_at?: string;
}): Promise<{ ok: boolean; error?: string; skippedNoSession?: boolean }> {
  if (!supabase) return { ok: false, skippedNoSession: true };
  try {
    const session = await getOrRefreshSupabaseSession();
    if (!session?.access_token || !session.user?.id) {
      return { ok: false, skippedNoSession: true };
    }

    const hasProfile = await ensureClientSupabaseProfileRow(session);

    // 1. Simpan ke tabel kanonis `public.videos` sesuai skema live Supabase
    const durationInt = Math.max(
      0,
      Math.round(Number(payload.video_duration_seconds || payload.trim_end || 0))
    );
    const fileSizeMb =
      payload.video_size_bytes && payload.video_size_bytes > 0
        ? Number((payload.video_size_bytes / (1024 * 1024)).toFixed(2))
        : 0;

    const videosPayload = {
      id: payload.id,
      user_id: hasProfile ? session.user.id : null,
      video_url: payload.video_url,
      thumbnail_url: payload.cover_url || null,
      caption: payload.caption || '',
      duration_seconds: durationInt,
      file_size_mb: fileSizeMb,
      created_at: payload.created_at || new Date().toISOString(),
    };

    const videoRes = await supabase
      .from('videos')
      .upsert(videosPayload, { onConflict: 'id' });

    if (!videoRes.error) {
      return { ok: true };
    }

    // 2. Fallback hanya bila tabel `videos` tidak ada dan proyek memakai skema `posts` penuh
    if (/relation .*videos.* does not exist|could not find the table/i.test(videoRes.error.message || '')) {
      const effectivePayload = {
        ...payload,
        author_id: session.user.id,
      };
      const postRes = await supabase.from('posts').upsert(effectivePayload, { onConflict: 'id' });
      if (postRes.error) {
        return { ok: false, error: postRes.error.message };
      }
      return { ok: true };
    }

    return { ok: false, error: videoRes.error.message };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

export function extractSupabaseStorageObjectPath(videoUrl: string, bucket = 'videos'): string | null {
  if (!videoUrl) return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = videoUrl.indexOf(marker);
  if (idx !== -1) {
    return decodeURIComponent(videoUrl.slice(idx + marker.length).split('?')[0]);
  }
  const signedMarker = `/storage/v1/object/sign/${bucket}/`;
  const sIdx = videoUrl.indexOf(signedMarker);
  if (sIdx !== -1) {
    return decodeURIComponent(videoUrl.slice(sIdx + signedMarker.length).split('?')[0]);
  }
  return null;
}

export async function deletePostFromSupabase(
  postId: string,
  videoUrl?: string,
  storagePath?: string
): Promise<void> {
  if (!supabase) return;
  try {
    const session = await getOrRefreshSupabaseSession();
    if (!session?.access_token || !session.user?.id) return;
    await supabase.from('videos').delete().eq('id', postId).eq('user_id', session.user.id);
    await supabase.from('posts').delete().eq('id', postId).eq('user_id', session.user.id);
    const resolvedPath = storagePath || (videoUrl ? extractSupabaseStorageObjectPath(videoUrl, 'videos') : null);
    if (resolvedPath) {
      await supabase.storage.from('videos').remove([resolvedPath]);
    }
  } catch {
    // Non-blocking when external Supabase session/RLS differs
  }
}

export async function syncSavedPostToSupabase(
  postId: string,
  userId: string,
  isSaved: boolean
): Promise<void> {
  if (!supabase) return;
  try {
    if (isSaved) {
      await supabase.from('saved_posts').upsert({ post_id: postId, user_id: userId }, { onConflict: 'post_id,user_id' });
    } else {
      await supabase.from('saved_posts').delete().eq('post_id', postId).eq('user_id', userId);
    }
  } catch {
    // Non-blocking when external Supabase session/RLS differs
  }
}

export async function syncCollectionToSupabase(payload: {
  id: string;
  user_id: string;
  name: string;
}): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('collections').upsert(payload, { onConflict: 'id' });
  } catch {
    // Ignore if optional table not migrated yet
  }
}

export async function syncCollectionItemToSupabase(
  collectionId: string,
  postId: string,
  added: boolean
): Promise<void> {
  if (!supabase) return;
  try {
    if (added) {
      await supabase
        .from('collection_items')
        .upsert({ collection_id: collectionId, post_id: postId }, { onConflict: 'collection_id,post_id' });
    } else {
      await supabase
        .from('collection_items')
        .delete()
        .eq('collection_id', collectionId)
        .eq('post_id', postId);
    }
  } catch {
    // Ignore if optional table not migrated yet
  }
}

export async function syncPostReportToSupabase(payload: {
  id: string;
  post_id: string;
  reporter_id?: string | null;
  reason: string;
  details?: string;
}): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('post_reports').insert(payload);
  } catch {
    // Ignore if optional table not migrated yet
  }
}

export async function fetchStarWalletBalanceDirect(
  supabaseUserId: string
): Promise<number | null> {
  if (!supabase || !supabaseUserId) return null;
  try {
    const { data, error } = await supabase
      .from('star_wallets')
      .select('user_id, balance')
      .eq('user_id', supabaseUserId)
      .maybeSingle();
    if (error || !data) return null;
    return Math.max(0, Number((data as { balance?: number }).balance || 0));
  } catch {
    return null;
  }
}

export function subscribeStarWalletRealtime(
  supabaseUserId: string | null | undefined,
  onBalanceChange: (newBalance: number) => void
): () => void {
  if (!supabase || !supabaseUserId) return () => undefined;
  try {
    const channel = supabase
      .channel(`jivlaw-star-wallet-${supabaseUserId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'star_wallets',
          filter: `user_id=eq.${supabaseUserId}`,
        },
        (payload) => {
          const row = (payload.new || {}) as { balance?: number | string };
          if (row.balance !== undefined && row.balance !== null) {
            const parsed = Number(row.balance);
            if (Number.isFinite(parsed)) {
              onBalanceChange(Math.max(0, parsed));
            }
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  } catch {
    return () => undefined;
  }
}

export async function fetchStarGiftsDirect() {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase.from('star_gifts').select('*');
    if (error || !Array.isArray(data)) return [];
    return data
      .filter((r: Record<string, unknown>) => r.is_active !== false)
      .map((r: Record<string, unknown>) => ({
        id: String(r.id),
        nama: String(r.nama ?? r.name ?? 'Hadiah'),
        harga_coin: Math.max(1, Number(r.harga_coin ?? r.star_price ?? 1)),
        icon: String(r.icon ?? r.image_url ?? '🎁'),
        description: r.description ? String(r.description) : undefined,
      }))
      .sort((a, b) => a.harga_coin - b.harga_coin);
  } catch {
    return [];
  }
}

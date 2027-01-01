import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Home, MessageSquare, User } from 'lucide-react';
import {
  ApiError,
  apiFetch,
  clearAuthSession,
  exchangeSupabaseAccessToken,
  getAuthToken,
  getCachedUser,
  getRefreshToken,
  jivlawSocket,
  markOnboardingSeen,
  onSessionInvalidated,
  refreshAccessSession,
  saveAuthSession,
  setCachedUser,
} from './lib/api';
import {
  exchangeSupabaseCodeOnce,
  getOrRefreshSupabaseSession,
  hasPendingSupabaseCallback,
  INITIAL_OAUTH_HASH,
  INITIAL_OAUTH_SEARCH,
  IS_OAUTH_POPUP_WINDOW,
  isSupabaseConfigured,
  mapSupabaseUserToProfile,
  signOutSupabase,
  subscribeStarWalletRealtime,
  subscribeSupabaseAuthChanges,
  supabase,
} from './lib/supabase';
import { getStoredLanguage, isSupportedLanguage, JIVLAW_PENDING_LANG_STORAGE_KEY, useI18n } from './i18n';
import { enterImmersiveFullscreen, initGlobalImmersiveFullscreen } from './utils/camera';
import { useOnlineStatus } from './hooks/usePWAInstall';
import type {
  AppPage,
  AudioOwnerSummary,
  DraftVideoPayload,
  MarketListing,
  SoundTrack,
  StudioCollabContext,
  UserProfile,
  UserSettings,
  VideoPost,
  WalletInfo,
} from './types/jivlaw';
import {
  audioOwnerHasRealProfile,
  getAudioOwnerProfileTarget,
} from './utils/audioSourceCopy';
import type { AudioSourceContext } from './components/AudioSourceModal';
import { AuthModal, type AuthMethod } from './components/AuthModal';
import type { SettingsSubView } from './components/SettingsPage';
import { HomeFeed } from './components/HomeFeed';
import { JivloMarketIcon } from './components/JivloMarketIcon';
import {
  getOverlayStyleForWallpaper,
  getWallpaperEffectiveTheme,
  getWallpaperPreset,
  loadCustomGalleryWallpaperUrl,
  loadWallpaperConfig,
  measureImageTone,
  saveWallpaperConfig,
  shouldShowWallpaperOnPage,
  type WallpaperConfig,
} from './lib/wallpaper';

const AudioSourceModal = React.lazy(() =>
  import('./components/AudioSourceModal').then((m) => ({ default: m.AudioSourceModal }))
);
const DiscoverPage = React.lazy(() =>
  import('./components/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const MarketPage = React.lazy(() =>
  import('./components/MarketPage').then((m) => ({ default: m.MarketPage }))
);
const CreateStudio = React.lazy(() =>
  import('./components/CreateStudio').then((m) => ({ default: m.CreateStudio }))
);
const MultiVideoMergeStudio = React.lazy(() =>
  import('./components/MultiVideoMergeStudio').then((m) => ({
    default: m.MultiVideoMergeStudio,
  }))
);
const VideoEditor = React.lazy(() =>
  import('./components/VideoEditor').then((m) => ({ default: m.VideoEditor }))
);
const PublishPage = React.lazy(() =>
  import('./components/PublishPage').then((m) => ({ default: m.PublishPage }))
);
const LivePage = React.lazy(() =>
  import('./components/LivePage').then((m) => ({ default: m.LivePage }))
);
const InboxPage = React.lazy(() =>
  import('./components/InboxPage').then((m) => ({ default: m.InboxPage }))
);
const ProfilePage = React.lazy(() =>
  import('./components/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const WalletPage = React.lazy(() =>
  import('./components/WalletPage').then((m) => ({ default: m.WalletPage }))
);
const SettingsPage = React.lazy(() =>
  import('./components/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const ShopPage = React.lazy(() =>
  import('./components/ShopPage').then((m) => ({ default: m.ShopPage }))
);
const CreativeTemplatesStudio = React.lazy(() =>
  import('./components/CreativeTemplatesStudio').then((m) => ({
    default: m.CreativeTemplatesStudio,
  }))
);
const LazyVisualEngineLabModal = React.lazy(() =>
  import('./components/VisualEngineLabModal').then((m) => ({
    default: m.VisualEngineLabModal,
  }))
);

const DEFAULT_SETTINGS: UserSettings = {
  language: getStoredLanguage(),
  theme: 'aurora-dark',
  autoplayFeed: true,
  defaultMuted: false,
  allowWatermarkDownload: true,
  pushNotifications: true,
  privateAccount: false,
  blockedUserIds: [],
};

export default function App() {
  const { t, fmt, setLanguage } = useI18n();
  const tRef = useRef(t);
  tRef.current = t;
  const fmtRef = useRef(fmt);
  fmtRef.current = fmt;
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (typeof window === 'undefined') return null;
    if (getAuthToken() || getRefreshToken()) {
      return getCachedUser();
    }
    return null;
  });
  const [page, setPage] = useState<AppPage>('feed');
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(() => {
    if (typeof window === 'undefined') return null;
    if (getAuthToken() || getRefreshToken() || hasPendingSupabaseCallback()) {
      return null;
    }
    return 'login';
  });
  const [authModalInitialMethod, setAuthModalInitialMethod] = useState<AuthMethod>('chooser');
  const [authModalInitialError, setAuthModalInitialError] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [wallpaperConfig, setWallpaperConfig] = useState<WallpaperConfig | null>(() =>
    loadWallpaperConfig()
  );
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string | null>(null);
  const [galleryWallpaperTone, setGalleryWallpaperTone] = useState<'light' | 'dark'>(
    () => wallpaperConfig?.tone ?? 'dark'
  );
  const [settingsInitialSubView, setSettingsInitialSubView] = useState<SettingsSubView>('main');
  const [settingsReturnDirect, setSettingsReturnDirect] = useState(false);
  const [sounds, setSounds] = useState<SoundTrack[]>([]);
  const [selectedProfileUsername, setSelectedProfileUsername] = useState<string | null>(null);
  const [audioOwnerOverlay, setAudioOwnerOverlay] = useState<{
    targetHandle: string;
    ownerSnapshot: AudioOwnerSummary;
  } | null>(null);
  const [audioSourceOverlay, setAudioSourceOverlay] = useState<AudioSourceContext | null>(null);
  const [nestedOverlayVideoOpen, setNestedOverlayVideoOpen] = useState(false);
  const [discoverInitialQuery, setDiscoverInitialQuery] = useState<string>('');
  const [selectedSoundForCreate, setSelectedSoundForCreate] = useState<SoundTrack | null>(null);
  const [mergeInitialFiles, setMergeInitialFiles] = useState<File[]>([]);
  const [studioCollab, setStudioCollab] = useState<StudioCollabContext | null>(null);
  const [editingPost, setEditingPost] = useState<VideoPost | null>(null);
  const [draftVideo, setDraftVideo] = useState<DraftVideoPayload | null>(null);
  const [feedRefreshSignal, setFeedRefreshSignal] = useState(0);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [walletSupabaseUserId, setWalletSupabaseUserId] = useState<string | null>(null);
  const [walletInitialTab, setWalletInitialTab] = useState<'topup' | 'ads' | 'history'>('topup');
  const [inboxInitialConvId, setInboxInitialConvId] = useState<string | null>(null);
  const [inboxInitialDraft, setInboxInitialDraft] = useState<string | null>(null);
  const [showDemo3D, setShowDemo3D] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const qs = new URLSearchParams(window.location.search);
    const demoParam = (qs.get('demo') || qs.get('demo3d') || '').trim().toLowerCase();
    const hash = window.location.hash.trim().toLowerCase();
    return (
      demoParam === '3d' ||
      demoParam === '1' ||
      demoParam === 'true' ||
      hash === '#demo-3d' ||
      hash === '#demo3d'
    );
  });

  const openDemo3D = useCallback(() => {
    setShowDemo3D(true);
  }, []);

  const isOnline = useOnlineStatus();

  const openTopUpPage = useCallback((tab: 'topup' | 'ads' | 'history' = 'topup') => {
    setWalletInitialTab(tab);
    setPage('wallet');
  }, []);

  const refreshWallet = useCallback(async () => {
    if (!currentUser) {
      setWalletBalance(null);
      setWalletSupabaseUserId(null);
      return;
    }
    try {
      const w = await apiFetch<WalletInfo>('/api/wallet');
      setWalletBalance(w.coinsBalance);
      if (w.supabaseUserId) {
        setWalletSupabaseUserId(w.supabaseUserId);
      }
    } catch {
      // Preserve current state on transient network errors
    }
  }, [currentUser]);

  const handleOpenAudioOwner = useCallback(
    (
      owner: AudioOwnerSummary,
      context?: { soundTitle?: string; coverUrl?: string }
    ) => {
      // Strictly resolve from audio owner identity (NEVER fall back to currentUser)
      if (audioOwnerHasRealProfile(owner)) {
        const target = getAudioOwnerProfileTarget(owner);
        if (target) {
          setAudioSourceOverlay(null);
          setAudioOwnerOverlay({ targetHandle: target, ownerSnapshot: owner });
          return;
        }
      }
      // Official/external/no-profile audio source: show source info without fabricating a fake profile
      setAudioOwnerOverlay(null);
      setAudioSourceOverlay({
        owner,
        soundTitle: context?.soundTitle,
        coverUrl: context?.coverUrl,
      });
    },
    []
  );

  const handleChatMarketSeller = useCallback(
    async (listing: MarketListing) => {
      if (!currentUser) {
        setAuthModalMode('login');
        return;
      }
      if (listing.sellerId === currentUser.id) return;
      try {
        const [{ formatMarketPrice }, res] = await Promise.all([
          import('./components/MarketPage'),
          apiFetch<{ conversationId: string }>('/api/conversations', {
            method: 'POST',
            body: JSON.stringify({ recipientId: listing.sellerId }),
          }),
        ]);
        setInboxInitialConvId(res.conversationId);
        setInboxInitialDraft(
          fmtRef.current(
            tRef.current.market?.chatGreetTemplate ||
              'Halo, apakah "{title}" ({price}) masih tersedia?',
            {
              title: listing.title,
              price: formatMarketPrice(listing.price, listing.currency),
            }
          )
        );
        setPage('inbox');
      } catch {
        setPage('inbox');
      }
    },
    [currentUser]
  );

  // Engage global immersive fullscreen from app startup and on first user interaction
  useEffect(() => {
    return initGlobalImmersiveFullscreen();
  }, []);

  // Keep --jivlaw-vvh synced to actual visible viewport height (fixes iOS/Android soft-keyboard scroll)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    const syncViewportHeight = () => {
      const vvHeight = window.visualViewport?.height;
      const height =
        typeof vvHeight === 'number' && Number.isFinite(vvHeight) && vvHeight > 120
          ? Math.round(vvHeight)
          : window.innerHeight;
      if (height > 120) {
        root.style.setProperty('--jivlaw-vvh', `${height}px`);
      }
    };
    syncViewportHeight();
    window.addEventListener('resize', syncViewportHeight);
    window.addEventListener('orientationchange', syncViewportHeight);
    window.visualViewport?.addEventListener('resize', syncViewportHeight);
    return () => {
      window.removeEventListener('resize', syncViewportHeight);
      window.removeEventListener('orientationchange', syncViewportHeight);
      window.visualViewport?.removeEventListener('resize', syncViewportHeight);
    };
  }, []);

  const lastSyncedSupaTokenRef = useRef<string | null>(null);

  const loadAuthenticatedSettings = useCallback(async () => {
    let pendingGuestLanguage: string | null = null;
    try {
      pendingGuestLanguage = window.localStorage.getItem(JIVLAW_PENDING_LANG_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    try {
      const sRes = await apiFetch<{ settings: UserSettings }>('/api/settings');
      if (sRes?.settings) {
        if (pendingGuestLanguage && isSupportedLanguage(pendingGuestLanguage)) {
          try {
            window.localStorage.removeItem(JIVLAW_PENDING_LANG_STORAGE_KEY);
          } catch {
            // Ignore storage errors
          }
          if (sRes.settings.language !== pendingGuestLanguage) {
            setLanguage(pendingGuestLanguage);
            try {
              const patched = await apiFetch<{ settings: UserSettings }>('/api/settings', {
                method: 'PATCH',
                body: JSON.stringify({ language: pendingGuestLanguage }),
              });
              if (patched?.settings) {
                setSettings(patched.settings);
                return;
              }
            } catch {
              setSettings({ ...sRes.settings, language: pendingGuestLanguage });
              return;
            }
          }
        }
        setSettings(sRes.settings);
        if (isSupportedLanguage(sRes.settings.language)) {
          setLanguage(sRes.settings.language);
        }
      }
    } catch {
      // Preserve current settings if offline or temporary failure
    }
  }, [setLanguage]);

  const applyAuthenticatedUser = useCallback(
    (
      user: UserProfile,
      token?: string | null,
      refreshToken?: string | null,
      options?: { redirectToFeed?: boolean }
    ) => {
      if (token) {
        saveAuthSession({ token, refreshToken, user });
      } else {
        setCachedUser(user);
        markOnboardingSeen();
      }
      setCurrentUser(user);
      setAuthModalMode(null);
      setAuthModalInitialMethod('chooser');
      setAuthModalInitialError(null);
      if (options?.redirectToFeed) {
        setPage('feed');
      }
      jivlawSocket.authenticate();
      void loadAuthenticatedSettings();
    },
    [loadAuthenticatedSettings]
  );

  const initialSessionCheckDoneRef = useRef(false);
  const initialOAuthConsumedRef = useRef(false);

  // Hydrate persistent session & initial sound catalog (never discard session on transient errors)
  useEffect(() => {
    let active = true;
    jivlawSocket.connect();

    const restoreSession = async () => {
      let hadOAuthRedirectParams = false;
      let isFacebookOAuthContext = false;
      let codeExchangeErrorMsg: string | null = null;

      if (typeof window !== 'undefined') {
        const useInitialSnapshot = !initialOAuthConsumedRef.current;
        initialOAuthConsumedRef.current = true;

        const searchRaw =
          window.location.search || (useInitialSnapshot ? INITIAL_OAUTH_SEARCH : '') || '';
        const hashRaw =
          window.location.hash || (useInitialSnapshot ? INITIAL_OAUTH_HASH : '') || '';
        const searchParams = new URLSearchParams(searchRaw);
        const hashParams = new URLSearchParams(hashRaw.startsWith('#') ? hashRaw.slice(1) : hashRaw);

        const fbTicket = searchParams.get('fb_ticket');
        const fbAuthError = searchParams.get('fb_auth_error');
        const code = searchParams.get('code');
        const oauthAccessToken = hashParams.get('access_token');
        const oauthRefreshToken = hashParams.get('refresh_token') || '';
        const urlOAuthError = searchParams.get('error') || hashParams.get('error');
        const urlOAuthErrorDesc =
          searchParams.get('error_description') || hashParams.get('error_description') || '';

        hadOAuthRedirectParams = Boolean(
          fbTicket || fbAuthError || code || oauthAccessToken || urlOAuthError
        );

        const cleanOAuthParamsFromUrl = () => {
          const cleanSearch = new URLSearchParams(searchParams);
          cleanSearch.delete('fb_ticket');
          cleanSearch.delete('fb_auth_error');
          cleanSearch.delete('code');
          cleanSearch.delete('state');
          cleanSearch.delete('error');
          cleanSearch.delete('error_code');
          cleanSearch.delete('error_description');
          const qs = cleanSearch.toString();
          const cleanUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
          window.history.replaceState({}, document.title, cleanUrl);
        };

        // Handle OAuth popup callback inside iframe environments by forwarding code/hash to opener
        // where PKCE code_verifier lives in partitioned storage
        const isFacebookPopup = window.name === 'jivlaw_facebook_oauth';
        isFacebookOAuthContext = isFacebookPopup;
        const isOAuthPopupWithOpener =
          IS_OAUTH_POPUP_WINDOW &&
          Boolean(window.opener && !window.opener.closed) &&
          !fbTicket &&
          !fbAuthError;

        if (isOAuthPopupWithOpener) {
          const channelName = isFacebookPopup ? 'jivlaw_fb_auth' : 'jivlaw_google_auth';
          const notifyOpener = (payload: Record<string, unknown>) => {
            try {
              if (window.opener && !window.opener.closed) {
                window.opener.postMessage(payload, '*');
              }
            } catch {
              // Cross-window postMessage fallback handled via BroadcastChannel below
            }
            try {
              if (typeof BroadcastChannel !== 'undefined') {
                const bc = new BroadcastChannel(channelName);
                bc.postMessage(payload);
                window.setTimeout(() => {
                  try {
                    bc.close();
                  } catch {
                    // Ignore close error
                  }
                }, 150);
              }
            } catch {
              // Ignore BroadcastChannel errors
            }
          };

          if (urlOAuthError) {
            const isCancelled =
              urlOAuthError === 'access_denied' ||
              /access_denied|user_denied|cancel/i.test(`${urlOAuthError} ${urlOAuthErrorDesc}`);
            cleanOAuthParamsFromUrl();
            notifyOpener(
              isFacebookPopup
                ? {
                    type: 'JIVLAW_FB_AUTH_ERROR',
                    code: isCancelled ? 'FACEBOOK_LOGIN_CANCELLED' : 'FACEBOOK_LOGIN_FAILED',
                  }
                : {
                    type: 'JIVLAW_GOOGLE_AUTH_ERROR',
                    code: isCancelled ? 'GOOGLE_LOGIN_CANCELLED' : 'GOOGLE_LOGIN_FAILED',
                  }
            );
            window.close();
            return;
          }

          if (code || oauthAccessToken) {
            cleanOAuthParamsFromUrl();
            notifyOpener(
              isFacebookPopup
                ? {
                    type: 'JIVLAW_FB_SUPABASE_CALLBACK',
                    search: searchRaw,
                    hash: hashRaw,
                  }
                : {
                    type: 'JIVLAW_GOOGLE_SUPABASE_CALLBACK',
                    search: searchRaw,
                    hash: hashRaw,
                  }
            );
            window.close();
            return;
          }
        }

        if (fbTicket || fbAuthError || urlOAuthError) {
          cleanOAuthParamsFromUrl();
        }

        if (fbTicket) {
          try {
            const exchanged = await apiFetch<{
              token: string;
              refreshToken?: string;
              user: UserProfile;
            }>('/api/auth/facebook/exchange', {
              method: 'POST',
              body: JSON.stringify({ ticket: fbTicket }),
            });
            if (!active) return;
            initialSessionCheckDoneRef.current = true;
            applyAuthenticatedUser(exchanged.user, exchanged.token, exchanged.refreshToken, {
              redirectToFeed: true,
            });
            return;
          } catch {
            if (!active) return;
            const existingToken = getAuthToken();
            if (existingToken) {
              try {
                const me = await apiFetch<{ user: UserProfile; refreshToken?: string }>('/api/auth/me');
                if (!active) return;
                initialSessionCheckDoneRef.current = true;
                applyAuthenticatedUser(me.user, getAuthToken(), me.refreshToken || getRefreshToken(), {
                  redirectToFeed: true,
                });
                return;
              } catch {
                // Fall through to login error state if session is not valid
              }
            }
            initialSessionCheckDoneRef.current = true;
            setAuthModalInitialError(tRef.current.auth.facebookFailedError);
            setAuthModalInitialMethod('facebook');
            setAuthModalMode('login');
            return;
          }
        }

        if (fbAuthError) {
          if (!active) return;
          const mappedError =
            fbAuthError === 'FACEBOOK_LOGIN_CANCELLED'
              ? tRef.current.auth.facebookCancelledError
              : fbAuthError === 'FACEBOOK_OAUTH_NOT_CONFIGURED'
                ? tRef.current.auth.facebookNotConfiguredError
                : tRef.current.auth.facebookFailedError;
          initialSessionCheckDoneRef.current = true;
          setAuthModalInitialError(mappedError);
          setAuthModalInitialMethod('facebook');
          setAuthModalMode('login');
          return;
        }

        if (urlOAuthError) {
          if (!active) return;
          const isCancelled =
            urlOAuthError === 'access_denied' ||
            /access_denied|user_denied|cancel/i.test(`${urlOAuthError} ${urlOAuthErrorDesc}`);
          initialSessionCheckDoneRef.current = true;
          setAuthModalInitialError(
            isCancelled
              ? tRef.current.auth.googleCancelledError || tRef.current.auth.facebookCancelledError
              : tRef.current.auth.googleFailedError || tRef.current.auth.facebookFailedError
          );
          setAuthModalInitialMethod(isFacebookPopup ? 'facebook' : 'chooser');
          setAuthModalMode('login');
          return;
        }

        // Handle Supabase PKCE ?code= callback on top-level redirect
        if (code && supabase) {
          const { error } = await exchangeSupabaseCodeOnce(code);
          if (!error) {
            window.history.replaceState({}, '', window.location.pathname);
          } else {
            codeExchangeErrorMsg = error.message || 'OAuth code exchange failed';
            cleanOAuthParamsFromUrl();
          }
          if (!active) return;
        } else if (oauthAccessToken && supabase) {
          try {
            const { error } = await supabase.auth.setSession({
              access_token: oauthAccessToken,
              refresh_token: oauthRefreshToken,
            });
            if (!error) {
              window.history.replaceState({}, '', window.location.pathname);
            } else {
              cleanOAuthParamsFromUrl();
            }
          } catch {
            cleanOAuthParamsFromUrl();
          }
          if (!active) return;
        }
      }

      const token = getAuthToken();
      const refreshToken = getRefreshToken();

      if (token && !hadOAuthRedirectParams) {
        try {
          const res = await apiFetch<{ user: UserProfile; refreshToken?: string }>('/api/auth/me');
          if (!active) return;
          initialSessionCheckDoneRef.current = true;
          applyAuthenticatedUser(res.user, getAuthToken(), res.refreshToken || refreshToken);
          return;
        } catch (err) {
          if (!active) return;
          // Only drop session if definitively rejected (401/403 after auto-refresh also failed)
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            clearAuthSession();
            setCurrentUser(null);
          } else {
            // Network/offline/5xx: keep cached user & tokens intact
            const cached = getCachedUser();
            if (cached) {
              initialSessionCheckDoneRef.current = true;
              setCurrentUser(cached);
            }
            return;
          }
        }
      } else if (refreshToken && !hadOAuthRedirectParams) {
        const refreshed = await refreshAccessSession();
        if (!active) return;
        if (refreshed.ok && refreshed.user) {
          initialSessionCheckDoneRef.current = true;
          applyAuthenticatedUser(refreshed.user, getAuthToken(), getRefreshToken());
          return;
        }
        if (refreshed.invalidated) {
          clearAuthSession();
          setCurrentUser(null);
        } else {
          const cached = getCachedUser();
          if (cached) {
            initialSessionCheckDoneRef.current = true;
            setCurrentUser(cached);
          }
          return;
        }
      }

      // Check persistent Supabase Auth session (after PKCE exchange or on normal app load)
      if (supabase && isSupabaseConfigured) {
        try {
          const { data } = await supabase.auth.getSession();
          if (!active) return;
          let activeSession = data.session;
          if (activeSession?.access_token) {
            const nowSec = Math.floor(Date.now() / 1000);
            if ((activeSession.expires_at ?? 0) > 0 && (activeSession.expires_at ?? 0) - nowSec < 90) {
              activeSession = (await getOrRefreshSupabaseSession()) || activeSession;
              if (!active) return;
            }
            const isGoogleSession =
              activeSession.user?.app_metadata?.provider === 'google' ||
              Boolean(
                Array.isArray(activeSession.user?.identities) &&
                  activeSession.user.identities.some((id) => id?.provider === 'google')
              );
            if (isGoogleSession && activeSession.user) {
              lastSyncedSupaTokenRef.current = activeSession.access_token;
              initialSessionCheckDoneRef.current = true;
              applyAuthenticatedUser(
                mapSupabaseUserToProfile(activeSession.user),
                null,
                null,
                { redirectToFeed: hadOAuthRedirectParams }
              );
              return;
            }
            try {
              lastSyncedSupaTokenRef.current = activeSession.access_token;
              const exchanged = await exchangeSupabaseAccessToken(activeSession.access_token);
              if (!active) return;
              if (exchanged?.user) {
                initialSessionCheckDoneRef.current = true;
                applyAuthenticatedUser(exchanged.user, exchanged.token, exchanged.refreshToken, {
                  redirectToFeed: hadOAuthRedirectParams,
                });
                return;
              }
            } catch (err) {
              if (!active) return;
              if (err instanceof ApiError && err.status === 403) {
                await signOutSupabase();
                clearAuthSession();
                initialSessionCheckDoneRef.current = true;
                setAuthModalInitialError(err.message);
                setAuthModalInitialMethod(isFacebookOAuthContext ? 'facebook' : 'google');
                setAuthModalMode('login');
                return;
              }
              if (err instanceof ApiError && err.status === 401) {
                await signOutSupabase();
              } else if (activeSession.user) {
                initialSessionCheckDoneRef.current = true;
                applyAuthenticatedUser(
                  mapSupabaseUserToProfile(activeSession.user),
                  null,
                  null,
                  { redirectToFeed: hadOAuthRedirectParams }
                );
                return;
              }
            }
          }
        } catch {
          // Non-fatal: fall through to login chooser if no session exists
        }
      }

      if (codeExchangeErrorMsg && active) {
        initialSessionCheckDoneRef.current = true;
        setAuthModalInitialError(
          isFacebookOAuthContext
            ? tRef.current.auth.facebookFailedError
            : tRef.current.auth.googleFailedError || tRef.current.auth.facebookFailedError
        );
        setAuthModalInitialMethod(isFacebookOAuthContext ? 'facebook' : 'google');
        setAuthModalMode('login');
        return;
      }

      if (active && !initialSessionCheckDoneRef.current) {
        initialSessionCheckDoneRef.current = true;
        if (!getAuthToken()) {
          setAuthModalInitialMethod('chooser');
          setAuthModalMode((prev) => prev ?? 'login');
        }
      }
    };

    void restoreSession();

    const unsubInvalidated = onSessionInvalidated(() => {
      if (active) {
        setCurrentUser(null);
      }
    });

    const unsubSupabase = subscribeSupabaseAuthChanges(async (event, session) => {
      if (!active) return;
      if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') &&
        session?.access_token
      ) {
        const hadToken = Boolean(getAuthToken());
        if (
          lastSyncedSupaTokenRef.current === session.access_token &&
          (hadToken || initialSessionCheckDoneRef.current)
        ) {
          return;
        }
        lastSyncedSupaTokenRef.current = session.access_token;
        const isGoogleSession =
          session.user?.app_metadata?.provider === 'google' ||
          Boolean(
            Array.isArray(session.user?.identities) &&
              session.user.identities.some((id) => id?.provider === 'google')
          );
        if (isGoogleSession && session.user) {
          initialSessionCheckDoneRef.current = true;
          applyAuthenticatedUser(
            mapSupabaseUserToProfile(session.user),
            null,
            null,
            { redirectToFeed: event === 'SIGNED_IN' }
          );
          return;
        }
        try {
          const exchanged = await exchangeSupabaseAccessToken(session.access_token);
          if (!active) return;
          if (exchanged?.user) {
            initialSessionCheckDoneRef.current = true;
            applyAuthenticatedUser(exchanged.user, exchanged.token, exchanged.refreshToken, {
              redirectToFeed: event === 'SIGNED_IN' && !hadToken,
            });
          }
        } catch {
          // Non-fatal: keep existing state
        }
      }
    });

    const handleResumeOrOnline = () => {
      if (document.visibilityState === 'hidden') return;
      if (getAuthToken() || getRefreshToken() || isSupabaseConfigured) {
        jivlawSocket.connect();
        void restoreSession();
      }
    };

    window.addEventListener('online', handleResumeOrOnline);
    document.addEventListener('visibilitychange', handleResumeOrOnline);

    apiFetch<{ sounds: SoundTrack[] }>('/api/posts?page=1&limit=1')
      .then((res) => {
        if (active) setSounds(res.sounds || []);
      })
      .catch(() => undefined);

    return () => {
      active = false;
      unsubInvalidated();
      unsubSupabase();
      window.removeEventListener('online', handleResumeOrOnline);
      document.removeEventListener('visibilitychange', handleResumeOrOnline);
    };
  }, [applyAuthenticatedUser]);

  // Hydrate persisted custom gallery wallpaper from IndexedDB on startup & auto-detect brightness tone
  useEffect(() => {
    if (wallpaperConfig?.source !== 'gallery') return;
    let active = true;
    void loadCustomGalleryWallpaperUrl().then(async (url) => {
      if (!active || !url) return;
      setCustomWallpaperUrl(url);
      if (wallpaperConfig.tone === 'light' || wallpaperConfig.tone === 'dark') {
        setGalleryWallpaperTone(wallpaperConfig.tone);
        return;
      }
      const tone = await measureImageTone(url);
      if (active) setGalleryWallpaperTone(tone);
    });
    return () => {
      active = false;
    };
  }, [wallpaperConfig?.source, wallpaperConfig?.tone, wallpaperConfig?.updatedAt]);

  const activeWallpaperPreset =
    wallpaperConfig?.source === 'preset' ? getWallpaperPreset(wallpaperConfig.presetId) : null;
  const activeWallpaperUrl =
    wallpaperConfig?.source === 'gallery'
      ? customWallpaperUrl
      : activeWallpaperPreset?.fullUrl ?? null;
  const isWallpaperVisible = Boolean(
    activeWallpaperUrl &&
      shouldShowWallpaperOnPage(wallpaperConfig, page, nestedOverlayVideoOpen || showDemo3D)
  );
  // Single Wallpaper Mode: appearance automatically follows the selected wallpaper brightness
  const effectiveTheme = getWallpaperEffectiveTheme(
    activeWallpaperPreset,
    wallpaperConfig?.source === 'gallery' ? wallpaperConfig.tone ?? galleryWallpaperTone : null
  );
  const activeWallpaperOverlay = getOverlayStyleForWallpaper(
    activeWallpaperPreset,
    effectiveTheme
  );

  // Sync dark/light rendering strictly from the active wallpaper tone
  useEffect(() => {
    const html = document.documentElement;
    if (effectiveTheme === 'pearl-light') {
      html.classList.remove('dark');
    } else {
      html.classList.add('dark');
    }
  }, [effectiveTheme]);

  // Toggle wallpaper readability classes strictly when wallpaper is visible
  useEffect(() => {
    const html = document.documentElement;
    if (isWallpaperVisible) {
      html.classList.add('jivlaw-has-wallpaper');
      if (effectiveTheme === 'pearl-light') {
        html.classList.add('jivlaw-wallpaper-light');
        html.classList.remove('jivlaw-wallpaper-dark');
      } else {
        html.classList.add('jivlaw-wallpaper-dark');
        html.classList.remove('jivlaw-wallpaper-light');
      }
    } else {
      html.classList.remove(
        'jivlaw-has-wallpaper',
        'jivlaw-wallpaper-light',
        'jivlaw-wallpaper-dark'
      );
    }
    return () => {
      html.classList.remove(
        'jivlaw-has-wallpaper',
        'jivlaw-wallpaper-light',
        'jivlaw-wallpaper-dark'
      );
    };
  }, [isWallpaperVisible, effectiveTheme]);

  const handleApplyWallpaper = useCallback(
    (nextConfig: WallpaperConfig, nextCustomUrl?: string | null) => {
      saveWallpaperConfig(nextConfig);
      setWallpaperConfig(nextConfig);
      if (nextConfig.source === 'gallery') {
        if (nextCustomUrl) setCustomWallpaperUrl(nextCustomUrl);
        if (nextConfig.tone) setGalleryWallpaperTone(nextConfig.tone);
      }
    },
    []
  );

  const handleResetWallpaper = useCallback(() => {
    saveWallpaperConfig(null);
    setWallpaperConfig(null);
    setCustomWallpaperUrl(null);
  }, []);

  useEffect(() => {
    if (isSupportedLanguage(settings.language)) {
      setLanguage(settings.language);
    }
  }, [settings.language, setLanguage]);

  // Hydrate Supabase wallet balance, subscribe Realtime + WebSocket, and handle gateway return callbacks
  useEffect(() => {
    if (!currentUser) {
      setWalletBalance(null);
      setWalletSupabaseUserId(null);
      return;
    }
    void refreshWallet();
  }, [currentUser?.id, refreshWallet]);

  useEffect(() => {
    if (!walletSupabaseUserId) return;
    return subscribeStarWalletRealtime(walletSupabaseUserId, (newBal) => {
      setWalletBalance(newBal);
    });
  }, [walletSupabaseUserId]);

  useEffect(() => {
    if (!currentUser) return;
    return jivlawSocket.subscribe((event, payload) => {
      if (event === 'wallet:updated') {
        const meta = payload as { userId?: string; balance?: number } | null;
        if (!meta?.userId || meta.userId === currentUser.id) {
          if (typeof meta?.balance === 'number') {
            setWalletBalance(meta.balance);
          } else {
            void refreshWallet();
          }
        }
      }
    });
  }, [currentUser, refreshWallet]);

  useEffect(() => {
    if (!currentUser || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search || '');
    const gateway = params.get('payment_gateway');
    const orderId = params.get('order_id');
    const paypalToken = params.get('token');
    if (!gateway) return;

    const clean = new URLSearchParams(params);
    clean.delete('payment_gateway');
    clean.delete('order_id');
    clean.delete('token');
    clean.delete('PayerID');
    clean.delete('transaction_status');
    clean.delete('status_code');
    const qs = clean.toString();
    window.history.replaceState({}, document.title, `${window.location.pathname}${qs ? `?${qs}` : ''}`);

    const finalizeGatewayReturn = async () => {
      if (gateway === 'paypal' && orderId && paypalToken) {
        try {
          const cap = await apiFetch<{ ok: boolean; newBalance?: number }>(
            '/api/payments/paypal/capture',
            {
              method: 'POST',
              body: JSON.stringify({ paypalOrderId: paypalToken, orderId }),
            }
          );
          if (typeof cap.newBalance === 'number') {
            setWalletBalance(cap.newBalance);
          }
        } catch {
          // Handled inside WalletPage status check
        }
      } else if (gateway === 'midtrans' && orderId) {
        try {
          const st = await apiFetch<{ ok: boolean; newBalance?: number }>(
            `/api/payments/orders/${encodeURIComponent(orderId)}/status`
          );
          if (typeof st.newBalance === 'number') {
            setWalletBalance(st.newBalance);
          }
        } catch {
          // Ignore transient status poll error
        }
      } else {
        await refreshWallet();
      }
      openTopUpPage('history');
    };

    void finalizeGatewayReturn();
  }, [currentUser, refreshWallet, openTopUpPage]);

  const handleLogout = async () => {
    const refreshToken = getRefreshToken();
    await apiFetch('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }).catch(() => undefined);
    await signOutSupabase();
    lastSyncedSupaTokenRef.current = null;
    clearAuthSession();
    jivlawSocket.deauthenticate();
    setCurrentUser(null);
    setWalletBalance(null);
    setWalletSupabaseUserId(null);
    setSelectedProfileUsername(null);
    setAudioOwnerOverlay(null);
    setAudioSourceOverlay(null);
    setNestedOverlayVideoOpen(false);
    setEditingPost(null);
    setDraftVideo(null);
    setStudioCollab(null);
    setInboxInitialConvId(null);
    setInboxInitialDraft(null);
    setPage('feed');
    setAuthModalInitialError(null);
    setAuthModalInitialMethod('chooser');
    setAuthModalMode('login');
  };

  const showBottomNav =
    page === 'feed' ||
    page === 'discover' ||
    page === 'inbox' ||
    page === 'profile';

  return (
    <div
      className={`isolate jivlaw-viewport-shell fixed inset-0 w-[100vw] h-[100dvh] min-h-[100dvh] flex flex-col m-0 p-0 overflow-hidden transition-colors duration-300 ${
        effectiveTheme === 'pearl-light'
          ? 'aurora-canvas-light light-surface text-slate-900'
          : 'aurora-canvas-dark text-slate-50'
      }`}
    >
      {/* Full-Screen Portrait Wallpaper Layer (automatically hidden during video playback) */}
      {isWallpaperVisible && activeWallpaperUrl && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 w-full h-full -z-20 pointer-events-none"
            style={{
              backgroundImage: `url("${activeWallpaperUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
          <div
            aria-hidden="true"
            className="fixed inset-0 w-full h-full -z-10 pointer-events-none transition-colors duration-200"
            style={{ backgroundColor: activeWallpaperOverlay }}
          />
        </>
      )}
      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-lg">
          {t.common.offlineBanner}
        </div>
      )}

      {/* Pages */}
      {page === 'feed' && (
        <HomeFeed
          currentUser={currentUser}
          defaultMuted={settings.defaultMuted}
          allowWatermarkDownload={settings.allowWatermarkDownload}
          externalPause={nestedOverlayVideoOpen || Boolean(authModalMode) || showDemo3D}
          onRequireAuth={() => setAuthModalMode('login')}
          onOpenProfile={(uname) => {
            setSelectedProfileUsername(uname);
            setPage('profile');
          }}
          onOpenAudioOwner={handleOpenAudioOwner}
          onOpenDiscoverTag={(tag) => {
            setDiscoverInitialQuery(tag);
            setPage('discover');
          }}
          onOpenLive={() => setPage('live')}
          onOpenDemo3D={openDemo3D}
          onStartDuet={(post) => {
            setEditingPost(null);
            setStudioCollab({ mode: 'duet', sourcePost: post });
            void enterImmersiveFullscreen();
            setPage('create');
          }}
          onStartStitch={(post, stitchStart, stitchEnd) => {
            setEditingPost(null);
            setStudioCollab({ mode: 'stitch', sourcePost: post, stitchStart, stitchEnd });
            void enterImmersiveFullscreen();
            setPage('create');
          }}
          onEditPost={(post) => {
            setStudioCollab(null);
            setEditingPost(post);
            setDraftVideo({
              videoUrl: post.videoUrl,
              sourceVideoUrl: post.sourceVideoUrl || post.videoUrl,
              coverUrl: post.coverUrl,
              durationSeconds: Math.max(3, post.trimEnd || 15),
              filterPreset: post.filterPreset || 'none',
              trimStart: post.trimStart || 0,
              trimEnd: post.trimEnd || 15,
              textOverlay: post.textOverlay || null,
              soundId: post.soundId,
              soundOwnerId: post.soundOwnerId,
              soundTitle: post.soundTitle || `${t.common.originalAudio} JivLaw`,
              soundUrl: post.audioMix?.soundUrl,
              personalAudioId: post.audioMix?.personalAudioId,
              personalAudioName: post.audioMix?.personalAudioName,
              personalAudioFormat: post.audioMix?.personalAudioFormat,
              personalAudioDuration: post.audioMix?.personalAudioDuration,
              isPersonalAudio: post.audioMix?.isPersonalAudio,
              audioTrimStart: post.audioMix?.audioTrimStart ?? 0,
              audioTrimEnd: post.audioMix?.audioTrimEnd ?? 0,
              audioOffsetSeconds: post.audioMix?.audioOffsetSeconds ?? 0,
              volumeMusic: post.audioMix?.volumeMusic ?? 70,
              volumeOriginal: post.audioMix?.volumeOriginal ?? 100,
            });
              setPage('editor');
            }}
            onUseSound={(sound) => {
              setStudioCollab(null);
              setEditingPost(null);
              setSelectedSoundForCreate(sound);
              void enterImmersiveFullscreen();
              setPage('create');
            }}
            refreshSignal={feedRefreshSignal}
          />
        )}

      {/* Secondary Lazy-Loaded Pages */}
      <React.Suspense
        fallback={
          <div className="jivlaw-viewport-shell w-full h-full flex items-center justify-center">
            <div className="w-10 h-10 rounded-2xl holo-glass animate-pulse" />
          </div>
        }
      >
        {page === 'discover' && (
        <DiscoverPage
          initialQuery={discoverInitialQuery}
          currentUser={currentUser}
          externalPause={nestedOverlayVideoOpen}
          walletBalance={walletBalance}
          onOpenWallet={() => openTopUpPage('topup')}
          onOpenProfile={(uname) => {
            setSelectedProfileUsername(uname);
            setPage('profile');
          }}
          onOpenAudioOwner={handleOpenAudioOwner}
          onRequireAuth={() => setAuthModalMode('login')}
          onUseSound={(sound) => {
            setStudioCollab(null);
            setEditingPost(null);
            setSelectedSoundForCreate(sound);
            setPage('create');
          }}
          refreshSignal={feedRefreshSignal}
        />
      )}

      {page === 'market' && (
        <MarketPage
          currentUser={currentUser}
          onRequireAuth={() => setAuthModalMode('login')}
          onOpenProfile={(uname) => {
            setSelectedProfileUsername(uname);
            setPage('profile');
          }}
          onChatSeller={handleChatMarketSeller}
          onBack={() => setPage('feed')}
        />
      )}

      {page === 'create' && (
        <CreateStudio
          sounds={sounds}
          initialSound={selectedSoundForCreate}
          collab={studioCollab}
          currentUser={currentUser}
          onRequireAuth={() => setAuthModalMode('login')}
          onProceedToEditor={(draft) => {
            setDraftVideo(draft);
            setPage('editor');
          }}
          onOpenMultiMerge={(files) => {
            setStudioCollab(null);
            setMergeInitialFiles(files);
            setPage('merge');
          }}
          onOpenTemplates={() => {
            setStudioCollab(null);
            setPage('templates');
          }}
          onOpenLive={() => {
            setStudioCollab(null);
            setPage('live');
          }}
          onCancel={() => {
            setStudioCollab(null);
            setPage('feed');
          }}
        />
      )}

      {page === 'templates' && (
        <React.Suspense
          fallback={
            <div className="jivlaw-viewport-shell w-full h-full flex items-center justify-center text-xs font-medium text-cyan-200">
              {t.common.loadingCreativeStudio || 'Memuat JivLaw Creative Studio...'}
            </div>
          }
        >
          <CreativeTemplatesStudio
            sounds={sounds}
            currentUser={currentUser}
            onRequireAuth={() => setAuthModalMode('login')}
            onBack={() => setPage('create')}
            onProceedToEditor={(draft) => {
              setDraftVideo(draft);
              setPage('editor');
            }}
            onProceedToPublish={(draft) => {
              setDraftVideo(draft);
              setPage('publish');
            }}
          />
        </React.Suspense>
      )}

      {page === 'merge' && (
        <MultiVideoMergeStudio
          initialFiles={mergeInitialFiles}
          currentUser={currentUser}
          onRequireAuth={() => setAuthModalMode('login')}
          onBack={() => {
            setMergeInitialFiles([]);
            setPage('create');
          }}
          onProceedToEditor={(draft) => {
            setDraftVideo(draft);
            setPage('editor');
          }}
          onProceedToPublish={(draft) => {
            setDraftVideo(draft);
            setPage('publish');
          }}
        />
      )}

      {page === 'editor' && draftVideo && (
        <VideoEditor
          draft={draftVideo}
          sounds={sounds}
          currentUser={currentUser}
          backLabel={editingPost ? t.common.back : t.common.backToCamera}
          onBack={() => {
            if (editingPost) {
              setEditingPost(null);
              setDraftVideo(null);
              setPage('feed');
            } else {
              setPage('create');
            }
          }}
          onSaveAndContinue={(updated) => {
            setDraftVideo(updated);
            setPage('publish');
          }}
          onOpenTemplates={() => setPage('templates')}
          onOpenMultiMerge={() => {
            setMergeInitialFiles([]);
            setPage('merge');
          }}
        />
      )}

      {page === 'publish' && draftVideo && (
        <PublishPage
          draft={draftVideo}
          editingPost={editingPost}
          currentUser={currentUser}
          onRequireAuth={() => setAuthModalMode('login')}
          onBack={() => setPage('editor')}
          onPublished={() => {
            setDraftVideo(null);
            setEditingPost(null);
            setStudioCollab(null);
            setFeedRefreshSignal((s) => s + 1);
            setPage('feed');
          }}
        />
      )}

      {page === 'live' && (
        <LivePage
          currentUser={currentUser}
          walletBalance={walletBalance}
          onOpenTopUp={() => openTopUpPage('topup')}
          onWalletBalanceUpdated={setWalletBalance}
          onRequireAuth={() => setAuthModalMode('login')}
          onBack={() => setPage('feed')}
        />
      )}

      {page === 'inbox' && (
        <InboxPage
          currentUser={currentUser}
          walletBalance={walletBalance}
          onOpenWallet={() => openTopUpPage('topup')}
          onRequireAuth={() => setAuthModalMode('login')}
          initialConversationId={inboxInitialConvId}
          initialDraftText={inboxInitialDraft}
          onInitialConversationHandled={() => {
            setInboxInitialConvId(null);
            setInboxInitialDraft(null);
          }}
        />
      )}

      {page === 'profile' && (
        <ProfilePage
          username={selectedProfileUsername}
          allowCurrentUserFallback={!selectedProfileUsername}
          externalPause={nestedOverlayVideoOpen}
          currentUser={currentUser}
          walletBalance={walletBalance}
          allowWatermarkDownload={settings.allowWatermarkDownload}
          onRequireAuth={() => setAuthModalMode('login')}
          onUserUpdated={(u) => {
            setCurrentUser(u);
            setCachedUser(u);
            setSounds((prev) =>
              prev.map((s) =>
                s.ownerId === u.id || s.owner?.id === u.id
                  ? {
                      ...s,
                      owner: s.owner
                        ? {
                            ...s.owner,
                            avatarUrl: u.avatarUrl,
                            displayName: u.displayName,
                            username: u.username,
                          }
                        : s.owner,
                    }
                  : s
              )
            );
            setFeedRefreshSignal((s) => s + 1);
          }}
          onOpenWallet={() => openTopUpPage('topup')}
          onOpenShop={() => setPage('shop')}
          onOpenSettings={() => {
            setSettingsInitialSubView('main');
            setSettingsReturnDirect(false);
            setPage('settings');
          }}
          onOpenCommunityGuidelines={() => {
            setSettingsInitialSubView('community_guidelines');
            setSettingsReturnDirect(true);
            setPage('settings');
          }}
          onOpenProfile={(uname) => {
            setSelectedProfileUsername(uname);
            setPage('profile');
          }}
          onOpenAudioOwner={handleOpenAudioOwner}
          onUseSound={(sound) => {
            setStudioCollab(null);
            setEditingPost(null);
            setSelectedSoundForCreate(sound);
            void enterImmersiveFullscreen();
            setPage('create');
          }}
          onStartDuet={(post) => {
            setEditingPost(null);
            setStudioCollab({ mode: 'duet', sourcePost: post });
            void enterImmersiveFullscreen();
            setPage('create');
          }}
          onStartStitch={(post, stitchStart, stitchEnd) => {
            setEditingPost(null);
            setStudioCollab({ mode: 'stitch', sourcePost: post, stitchStart, stitchEnd });
            void enterImmersiveFullscreen();
            setPage('create');
          }}
          onEditPost={(post) => {
            setStudioCollab(null);
            setEditingPost(post);
            setDraftVideo({
              videoUrl: post.videoUrl,
              sourceVideoUrl: post.sourceVideoUrl || post.videoUrl,
              coverUrl: post.coverUrl,
              durationSeconds: Math.max(3, post.trimEnd || 15),
              filterPreset: post.filterPreset || 'none',
              trimStart: post.trimStart || 0,
              trimEnd: post.trimEnd || 15,
              textOverlay: post.textOverlay || null,
              soundId: post.soundId,
              soundOwnerId: post.soundOwnerId,
              soundTitle: post.soundTitle || `${t.common.originalAudio} JivLaw`,
              soundUrl: post.audioMix?.soundUrl,
              personalAudioId: post.audioMix?.personalAudioId,
              personalAudioName: post.audioMix?.personalAudioName,
              personalAudioFormat: post.audioMix?.personalAudioFormat,
              personalAudioDuration: post.audioMix?.personalAudioDuration,
              isPersonalAudio: post.audioMix?.isPersonalAudio,
              audioTrimStart: post.audioMix?.audioTrimStart ?? 0,
              audioTrimEnd: post.audioMix?.audioTrimEnd ?? 0,
              audioOffsetSeconds: post.audioMix?.audioOffsetSeconds ?? 0,
              volumeMusic: post.audioMix?.volumeMusic ?? 70,
              volumeOriginal: post.audioMix?.volumeOriginal ?? 100,
            });
            setPage('editor');
          }}
          onFeedShouldRefresh={() => setFeedRefreshSignal((s) => s + 1)}
        />
      )}

      {page === 'wallet' && (
        <WalletPage
          currentUser={currentUser}
          walletBalance={walletBalance}
          initialTab={walletInitialTab}
          onWalletBalanceUpdated={setWalletBalance}
          onRequireAuth={() => setAuthModalMode('login')}
          onBack={() => setPage('profile')}
        />
      )}

      {page === 'shop' && (
        <ShopPage
          currentUser={currentUser}
          onRequireAuth={() => setAuthModalMode('login')}
          onOpenSeller={(uname) => {
            setSelectedProfileUsername(uname);
            setPage('profile');
          }}
          onBack={() => setPage('profile')}
        />
      )}

      {page === 'settings' && (
        <SettingsPage
          currentUser={currentUser}
          settings={settings}
          wallpaperConfig={wallpaperConfig}
          customWallpaperUrl={customWallpaperUrl}
          effectiveTheme={effectiveTheme}
          onApplyWallpaper={handleApplyWallpaper}
          onResetWallpaper={handleResetWallpaper}
          initialSubView={settingsInitialSubView}
          returnDirectlyOnInitialSubView={settingsReturnDirect}
          onUpdateSettings={setSettings}
          onLogout={handleLogout}
          onRequireAuth={() => setAuthModalMode('login')}
          onOpenDemo3D={openDemo3D}
          onBack={() => {
            setSettingsInitialSubView('main');
            setSettingsReturnDirect(false);
            setPage('profile');
          }}
        />
      )}
      </React.Suspense>

      {/* Mobile-First Bottom Navigation (transparan tanpa background, touch targets >= 44px) */}
      {showBottomNav && (
        <nav
          aria-label={t.nav.navLabel}
          className="fixed bottom-0 left-0 right-0 z-30 pb-safe bg-transparent border-0 shadow-none backdrop-blur-none jivlaw-transparent-bar"
        >
          <div className="w-full grid grid-cols-5 items-center h-14 px-1">
            <button
              type="button"
              onClick={() => setPage('feed')}
              aria-label={t.nav.homeAria}
              className={`min-h-[44px] flex flex-col items-center justify-center text-[11px] font-medium transition drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                page === 'feed'
                  ? 'text-cyan-300'
                  : 'text-slate-700 dark:text-slate-200 hover:text-cyan-400'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="mt-0.5 truncate max-w-full px-0.5">{t.nav.home}</span>
            </button>

            <button
              type="button"
              onClick={() => setPage('market')}
              aria-label={t.nav.marketAria || 'Jivlo Market'}
              className={`min-h-[44px] flex flex-col items-center justify-center text-[11px] font-medium transition drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                page === 'feed'
                  ? 'text-white/85 hover:text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:text-cyan-400'
              }`}
            >
              <JivloMarketIcon className="w-5 h-5" />
              <span className="mt-0.5 truncate max-w-full px-0.5">{t.nav.market || 'Market'}</span>
            </button>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setStudioCollab(null);
                  setEditingPost(null);
                  setSelectedSoundForCreate(null);
                  void enterImmersiveFullscreen();
                  setPage('create');
                }}
                aria-label={t.nav.createAria}
                className={`min-h-[44px] min-w-[44px] flex items-center justify-center bg-transparent active:scale-95 transition drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] ${
                  page === 'feed'
                    ? 'text-white hover:text-cyan-300'
                    : 'text-slate-900 dark:text-white hover:text-cyan-400'
                }`}
              >
                <svg
                  viewBox="0 0 36 36"
                  fill="none"
                  className="w-9 h-9"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="jivlaw-lens-ring" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#67E8F9" />
                      <stop offset="50%" stopColor="#A855F7" />
                      <stop offset="100%" stopColor="#F472B6" />
                    </linearGradient>
                  </defs>
                  {/* Outer optical lens barrel */}
                  <circle cx="18" cy="18" r="14.5" stroke="url(#jivlaw-lens-ring)" strokeWidth="2.2" />
                  {/* Inner focusing ring */}
                  <circle cx="18" cy="18" r="10.2" stroke="currentColor" strokeOpacity="0.8" strokeWidth="1.4" />
                  {/* Aperture iris blades */}
                  <path
                    d="M18 9.2L21.5 14.5M25.6 13.6L20.5 17.6M25.6 22.4L19.4 20.6M18 26.8L14.5 21.5M10.4 22.4L15.5 18.4M10.4 13.6L16.6 15.4"
                    stroke="currentColor"
                    strokeOpacity="0.85"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                  />
                  {/* Central optical glass */}
                  <circle cx="18" cy="18" r="4" stroke="url(#jivlaw-lens-ring)" strokeWidth="1.8" />
                  {/* Lens coating glint */}
                  <circle cx="16.2" cy="16.2" r="1.1" fill="#E0F2FE" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPage('inbox')}
              aria-label={t.nav.inboxAria}
              className={`min-h-[44px] flex flex-col items-center justify-center text-[11px] font-medium transition drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                page === 'inbox'
                  ? 'text-cyan-500 dark:text-cyan-300'
                  : page === 'feed'
                  ? 'text-white/85 hover:text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:text-cyan-400'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span className="mt-0.5 truncate max-w-full px-0.5">{t.nav.inbox}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedProfileUsername(null);
                setPage('profile');
              }}
              aria-label={t.nav.profileAria}
              className={`min-h-[44px] flex flex-col items-center justify-center text-[11px] font-medium transition drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                page === 'profile'
                  ? 'text-cyan-500 dark:text-cyan-300'
                  : page === 'feed'
                  ? 'text-white/85 hover:text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:text-cyan-400'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="mt-0.5 truncate max-w-full px-0.5">{t.nav.profile}</span>
            </button>
          </div>
        </nav>
      )}

      {/* Non-interruptive Audio Owner Profile Overlay (video/audio behind stays playing) */}
      <React.Suspense fallback={null}>
        {audioOwnerOverlay && (
          <ProfilePage
            username={audioOwnerOverlay.targetHandle}
            allowCurrentUserFallback={false}
            isOverlay
            ownerSnapshot={audioOwnerOverlay.ownerSnapshot}
            currentUser={currentUser}
            walletBalance={walletBalance}
            allowWatermarkDownload={settings.allowWatermarkDownload}
            onRequireAuth={() => setAuthModalMode('login')}
            onUserUpdated={(u) => {
              setCurrentUser(u);
              setCachedUser(u);
              setFeedRefreshSignal((s) => s + 1);
            }}
            onBack={() => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
            }}
            onNestedPreviewChange={setNestedOverlayVideoOpen}
            onOpenWallet={() => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              openTopUpPage('topup');
            }}
            onOpenShop={() => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              setPage('shop');
            }}
            onOpenSettings={() => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              setSettingsInitialSubView('main');
              setSettingsReturnDirect(false);
              setPage('settings');
            }}
            onOpenCommunityGuidelines={() => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              setSettingsInitialSubView('community_guidelines');
              setSettingsReturnDirect(true);
              setPage('settings');
            }}
            onOpenProfile={(uname) => {
              setAudioOwnerOverlay((prev) =>
                prev ? { ...prev, targetHandle: uname } : { targetHandle: uname, ownerSnapshot: { id: uname, username: uname, displayName: uname, avatarUrl: '' } }
              );
            }}
            onOpenAudioOwner={handleOpenAudioOwner}
            onUseSound={(sound) => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              setStudioCollab(null);
              setEditingPost(null);
              setSelectedSoundForCreate(sound);
              void enterImmersiveFullscreen();
              setPage('create');
            }}
            onStartDuet={(post) => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              setEditingPost(null);
              setStudioCollab({ mode: 'duet', sourcePost: post });
              void enterImmersiveFullscreen();
              setPage('create');
            }}
            onStartStitch={(post, stitchStart, stitchEnd) => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              setEditingPost(null);
              setStudioCollab({ mode: 'stitch', sourcePost: post, stitchStart, stitchEnd });
              void enterImmersiveFullscreen();
              setPage('create');
            }}
            onEditPost={(post) => {
              setNestedOverlayVideoOpen(false);
              setAudioOwnerOverlay(null);
              setStudioCollab(null);
              setEditingPost(post);
              setDraftVideo({
                videoUrl: post.videoUrl,
                sourceVideoUrl: post.sourceVideoUrl || post.videoUrl,
                coverUrl: post.coverUrl,
                durationSeconds: Math.max(3, post.trimEnd || 15),
                filterPreset: post.filterPreset || 'none',
                trimStart: post.trimStart || 0,
                trimEnd: post.trimEnd || 15,
                textOverlay: post.textOverlay || null,
                soundId: post.soundId,
                soundOwnerId: post.soundOwnerId,
                soundTitle: post.soundTitle || `${t.common.originalAudio} JivLaw`,
                soundUrl: post.audioMix?.soundUrl,
                personalAudioId: post.audioMix?.personalAudioId,
                personalAudioName: post.audioMix?.personalAudioName,
                personalAudioFormat: post.audioMix?.personalAudioFormat,
                personalAudioDuration: post.audioMix?.personalAudioDuration,
                isPersonalAudio: post.audioMix?.isPersonalAudio,
                audioTrimStart: post.audioMix?.audioTrimStart ?? 0,
                audioTrimEnd: post.audioMix?.audioTrimEnd ?? 0,
                audioOffsetSeconds: post.audioMix?.audioOffsetSeconds ?? 0,
                volumeMusic: post.audioMix?.volumeMusic ?? 70,
                volumeOriginal: post.audioMix?.volumeOriginal ?? 100,
              });
              setPage('editor');
            }}
            onFeedShouldRefresh={() => setFeedRefreshSignal((s) => s + 1)}
          />
        )}

        {/* Audio Source Info Modal (official/external sources without user profile — never fabricates a fake profile) */}
        {audioSourceOverlay && (
          <AudioSourceModal
            source={audioSourceOverlay}
            onClose={() => setAudioSourceOverlay(null)}
          />
        )}
      </React.Suspense>

      {/* Auth Modal */}
      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          initialMethod={authModalInitialMethod}
          initialError={authModalInitialError}
          onClose={() => {
            setAuthModalMode(null);
            setAuthModalInitialMethod('chooser');
            setAuthModalInitialError(null);
          }}
          onOpenDemo3D={openDemo3D}
          onSuccess={(user) => {
            applyAuthenticatedUser(user, getAuthToken(), getRefreshToken(), {
              redirectToFeed: true,
            });
          }}
        />
      )}

      {/* Standalone Local Demo 3D Showcase (Zero API Key / Env Var / Auth Gate) */}
      {showDemo3D && (
        <React.Suspense fallback={null}>
          <LazyVisualEngineLabModal
            open={showDemo3D}
            onClose={() => setShowDemo3D(false)}
            initialTab="lion_demo"
          />
        </React.Suspense>
      )}
    </div>
  );
}

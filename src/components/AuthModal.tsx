import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  Phone,
  Search,
  Shield,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { isPortugueseLanguage, useI18n } from '../i18n';
import {
  ApiError,
  apiFetch,
  clearAuthSession,
  exchangeGoogleGisAuth,
  exchangeSupabaseAccessToken,
  jivlawSocket,
  saveAuthSession,
} from '../lib/api';
import {
  completeWhatsAppRegisterViaServer,
  sendWhatsAppOtpViaServer,
  verifyWhatsAppOtpViaServer,
} from '../lib/integrations';
import {
  ensureGoogleGisLoaded,
  GOOGLE_GIS_CLIENT_ID,
  isGoogleGisReady,
  registerGoogleCallbacks,
  renderOfficialGoogleButton,
  revokeGoogleGisSession,
  startGoogleOAuthPopup,
  type GoogleGisUserProfile,
} from '../lib/googleGis';
import {
  establishSupabaseBrowserSession,
  getOrRefreshSupabaseSession,
  isSupabaseConfigured,
  resolveSupabaseFacebookCallback,
  signInWithFacebookOAuth,
  signInWithSupabaseGoogleIdToken,
} from '../lib/supabase';
import {
  formatPhoneInputOnCountrySelect,
  getCountryDisplayName,
  getWhatsAppCountry,
  normalizePhoneInputWhileTyping,
  sanitizeAndValidateWhatsAppPhone,
  searchWhatsAppCountries,
  type WhatsAppCountryCode,
} from '../lib/whatsappPhone';
import type { UserProfile } from '../types/jivlaw';
import { JivLawLogo } from './JivLawLogo';

export const JIVLAW_WHATSAPP_COUNTRY_STORAGE_KEY = 'jivlaw_whatsapp_country';

export function getDefaultWhatsAppCountryForLanguage(language: string): WhatsAppCountryCode {
  if (language === 'pt-BR') return 'BR';
  if (isPortugueseLanguage(language)) return 'PT';
  if (language === 'fr') return 'FR';
  if (language === 'it') return 'IT';
  if (language === 'de') return 'DE';
  if (language === 'nl') return 'NL';
  if (language === 'pl') return 'PL';
  if (language === 'es') return 'ES';
  if (language === 'th') return 'TH';
  if (language === 'ru') return 'RU';
  if (language === 'ko') return 'KR';
  if (language === 'tr') return 'TR';
  if (language === 'ja') return 'JP';
  if (language === 'vi') return 'VN';
  if (language === 'bn') return 'BD';
  if (language === 'ms') return 'MY';
  if (language === 'sw') return 'KE';
  if (language === 'fil') return 'PH';
  if (language === 'my') return 'MM';
  if (language === 'km') return 'KH';
  if (language === 'lo') return 'LA';
  if (language === 'ne') return 'NP';
  if (language === 'ur') return 'PK';
  if (language === 'pa') return 'IN';
  if (language === 'ps') return 'AF';
  if (language === 'fa') return 'IR';
  if (language === 'si') return 'LK';
  if (language === 'yo') return 'NG';
  if (language === 'el') return 'GR';
  if (language === 'sq') return 'AL';
  if (language === 'da') return 'DK';
  if (language === 'sv') return 'SE';
  if (language === 'nb') return 'NO';
  return 'ID';
}

function getInitialWhatsAppCountry(language: string): WhatsAppCountryCode {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(JIVLAW_WHATSAPP_COUNTRY_STORAGE_KEY);
      if (saved && getWhatsAppCountry(saved).code === saved.trim().toUpperCase()) {
        return saved.trim().toUpperCase();
      }
    } catch {
      // Ignore storage read errors
    }
  }
  return getDefaultWhatsAppCountryForLanguage(language);
}

export type AuthMethod =
  | 'chooser'
  | 'google'
  | 'whatsapp'
  | 'facebook'
  | 'email_login'
  | 'email_register';
type AuthTab = 'login' | 'register';

const GoogleGlyph: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M21.805 12.23c0-.72-.065-1.41-.185-2.07H12v3.92h5.49a4.69 4.69 0 0 1-2.035 3.08v2.56h3.295c1.925-1.775 3.055-4.39 3.055-7.49Z"
      fill="#4285F4"
    />
    <path
      d="M12 22c2.755 0 5.065-.91 6.75-2.465l-3.295-2.56c-.915.615-2.085.98-3.455.98-2.655 0-4.905-1.795-5.71-4.205H2.89v2.64C4.565 19.72 8.015 22 12 22Z"
      fill="#34A853"
    />
    <path
      d="M6.29 13.75A5.98 5.98 0 0 1 5.975 12c0-.605.105-1.195.315-1.75V7.61H2.89A9.99 9.99 0 0 0 2 12c0 1.61.385 3.135 1.09 4.39l3.2-2.64Z"
      fill="#FBBC05"
    />
    <path
      d="M12 6.045c1.5 0 2.845.515 3.905 1.525l2.93-2.93C17.06 2.985 14.75 2 12 2 8.015 2 4.565 4.28 2.89 7.61l3.4 2.64c.805-2.41 3.055-4.205 5.71-4.205Z"
      fill="#EA4335"
    />
  </svg>
);

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75 0 1.785.48 3.457 1.318 4.896L2.4 21.6l4.84-1.13A9.708 9.708 0 0 0 12 21.75c5.385 0 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Z"
      fill="#25D366"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M9.45 7.95c-.22-.49-.45-.5-.66-.51h-.56c-.2 0-.51.07-.78.37-.27.29-1.03 1.01-1.03 2.46s1.06 2.86 1.2 3.05c.15.2 2.04 3.26 5.04 4.44 2.49.98 3 .79 3.54.74.54-.05 1.75-.71 2-1.4.25-.69.25-1.28.17-1.4-.07-.12-.27-.2-.56-.34-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.66.15-.2.3-.76.96-.93 1.15-.17.2-.34.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.04-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.65-1.6-.9-2.18Z"
      fill="#FFFFFF"
    />
  </svg>
);

const FacebookGlyph: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <clipPath id="jivlaw-fb-circle-clip">
        <circle cx="12" cy="12" r="10.5" />
      </clipPath>
    </defs>
    <circle cx="12" cy="12" r="10.5" fill="#1877F2" />
    <path
      clipPath="url(#jivlaw-fb-circle-clip)"
      d="M15.4 15.1L15.92 12H12.95V9.98C12.95 9.13 13.37 8.3 14.7 8.3H16.05V5.66C16.05 5.66 14.82 5.45 13.65 5.45C11.2 5.45 9.6 6.94 9.6 9.63V12H6.88V15.1H9.6V23H12.95V15.1H15.4Z"
      fill="#FFFFFF"
    />
  </svg>
);

interface AuthModalProps {
  initialMode?: 'login' | 'register';
  initialMethod?: AuthMethod;
  initialError?: string | null;
  onClose: () => void;
  onOpenDemo3D?: () => void;
  onSuccess: (
    user: UserProfile,
    meta?: { provider?: 'google' | 'whatsapp' | 'facebook' | 'supabase' }
  ) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode = 'login',
  initialMethod = 'chooser',
  initialError = null,
  onClose,
  onOpenDemo3D,
  onSuccess,
}) => {
  const { t, fmt, language, translateError } = useI18n();
  const [method, setMethod] = useState<AuthMethod>(initialMethod);
  const [authTab, setAuthTab] = useState<AuthTab>(initialMode);
  const [waFlow, setWaFlow] = useState<AuthTab>(initialMode);
  const [waStep, setWaStep] = useState<'phone' | 'otp' | 'profile'>('phone');
  const [legalView, setLegalView] = useState<'terms' | 'privacy' | null>(null);

  const [waCountry, setWaCountry] = useState<WhatsAppCountryCode>(() => getInitialWhatsAppCountry(language));
  const [waPhone, setWaPhone] = useState(() => `${getWhatsAppCountry(getInitialWhatsAppCountry(language)).prefix} `);
  const [waOtpDigits, setWaOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [waTimer, setWaTimer] = useState(0);
  const [waVerificationTicket, setWaVerificationTicket] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');

  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googlePopupBlocked, setGooglePopupBlocked] = useState(false);
  const [googleAuthSuccess, setGoogleAuthSuccess] = useState<{
    profile: GoogleGisUserProfile;
    user: UserProfile;
  } | null>(null);
  const [facebookLoading, setFacebookLoading] = useState(false);
  const [fbFallbackUrl, setFbFallbackUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(initialError);
  const [info, setInfo] = useState<string | null>(null);

  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const otpBoxRefs = useRef<(HTMLInputElement | null)[]>([]);
  const countryPickerRef = useRef<HTMLDivElement | null>(null);
  const countrySearchInputRef = useRef<HTMLInputElement | null>(null);
  const waPhoneInputRef = useRef<HTMLInputElement | null>(null);
  const googleFallbackBtnRef = useRef<HTMLDivElement | null>(null);
  const prevLanguageRef = useRef(language);

  const fbPopupRef = useRef<Window | null>(null);
  const fbPollTimerRef = useRef<number | null>(null);
  const fbCompletedRef = useRef(false);
  const facebookModeRef = useRef<'supabase_oauth' | 'meta_server' | 'none' | null>(null);
  const fbSupabaseRedirectRef = useRef<string | undefined>(undefined);
  const fbProcessedTicketRef = useRef<string | null>(null);

  const googleCompletedRef = useRef(false);
  const isMountedRef = useRef(true);

  const waOtp = waOtpDigits.join('');
  const activeWaCountry = getWhatsAppCountry(waCountry);

  const filteredCountries = useMemo(
    () => searchWhatsAppCountries(countrySearch, language),
    [countrySearch, language]
  );

  useEffect(() => {
    setMethod(initialMethod);
  }, [initialMethod]);

  useEffect(() => {
    setAuthTab(initialMode);
    setWaFlow(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setError(initialError || null);
  }, [initialError]);

  useEffect(() => {
    if (prevLanguageRef.current === language) return;
    prevLanguageRef.current = language;
    const nextDefault = getDefaultWhatsAppCountryForLanguage(language);
    const nextCountry = getWhatsAppCountry(nextDefault);
    setWaCountry(nextDefault);
    setWaPhone(`${nextCountry.prefix} `);
    try {
      window.localStorage.setItem(JIVLAW_WHATSAPP_COUNTRY_STORAGE_KEY, nextDefault);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    if (!countryPickerOpen) return;
    const timer = window.setTimeout(() => {
      countrySearchInputRef.current?.focus();
    }, 20);
    const handlePointerDown = (e: MouseEvent) => {
      if (countryPickerRef.current && !countryPickerRef.current.contains(e.target as Node)) {
        setCountryPickerOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCountryPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [countryPickerOpen]);

  useEffect(() => {
    if (method !== 'whatsapp' || waStep !== 'otp' || waTimer <= 0) return;
    const id = window.setInterval(() => {
      setWaTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [method, waStep, waTimer]);

  useEffect(() => {
    isMountedRef.current = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            facebookOAuthConfigured?: boolean;
            facebookMode?: 'supabase_oauth' | 'meta_server' | 'none';
            supabaseFacebookEnabled?: boolean;
          } | null
        ) => {
          if (!isMountedRef.current || !data) return;
          if (data.facebookMode === 'supabase_oauth' || data.supabaseFacebookEnabled) {
            facebookModeRef.current = 'supabase_oauth';
          } else if (data.facebookMode === 'meta_server') {
            facebookModeRef.current = 'meta_server';
          } else if (data.facebookMode === 'none') {
            facebookModeRef.current = 'none';
          } else if (typeof data.facebookOAuthConfigured === 'boolean') {
            facebookModeRef.current = data.facebookOAuthConfigured ? 'meta_server' : 'none';
          }
        }
      )
      .catch(() => undefined);

    void ensureGoogleGisLoaded();

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const clearFbPolling = useCallback(() => {
    if (fbPollTimerRef.current) {
      window.clearInterval(fbPollTimerRef.current);
      fbPollTimerRef.current = null;
    }
  }, []);

  const completeGoogleGisLogin = useCallback(
    async (payload: {
      idToken?: string;
      accessToken?: string;
      decodedProfile?: GoogleGisUserProfile | null;
    }) => {
      if (googleCompletedRef.current) return;
      googleCompletedRef.current = true;
      setGoogleLoading(true);
      setError(null);
      try {
        // Optional Supabase ID token sync when an ID token is available (no redirect_uri)
        if (payload.idToken && isSupabaseConfigured) {
          void signInWithSupabaseGoogleIdToken(payload.idToken);
        }

        const exchanged = await exchangeGoogleGisAuth({
          idToken: payload.idToken,
          accessToken: payload.accessToken,
        });

        if (!exchanged?.user) {
          throw new Error('GOOGLE_LOGIN_FAILED');
        }

        const resolvedProfile: GoogleGisUserProfile = {
          name:
            exchanged.googleProfile?.name ||
            payload.decodedProfile?.name ||
            exchanged.user.displayName ||
            'Google User',
          email:
            exchanged.googleProfile?.email ||
            payload.decodedProfile?.email ||
            exchanged.user.email ||
            '',
          picture:
            exchanged.googleProfile?.picture ||
            payload.decodedProfile?.picture ||
            exchanged.user.avatarUrl ||
            '',
          accessToken: payload.accessToken,
          idToken: payload.idToken,
        };

        if (isMountedRef.current) {
          setGooglePopupBlocked(false);
          setGoogleAuthSuccess({
            profile: resolvedProfile,
            user: exchanged.user,
          });
        }
      } catch (err) {
        googleCompletedRef.current = false;
        const msg = (err as Error).message || '';
        setError(translateError(msg) || t.auth.googleFailedError || 'Gagal masuk dengan Google.');
      } finally {
        if (isMountedRef.current) {
          setGoogleLoading(false);
        }
      }
    },
    [t.auth.googleFailedError, translateError]
  );

  useEffect(() => {
    let active = true;
    const wireCallbacks = () => {
      if (!active || !isGoogleGisReady()) return;
      registerGoogleCallbacks({
        onCredential: (credential, decoded) => {
          void completeGoogleGisLogin({ idToken: credential, decodedProfile: decoded });
        },
        onAccessToken: (accessToken) => {
          void completeGoogleGisLogin({ accessToken });
        },
        onError: (code, message) => {
          if (!isMountedRef.current) return;
          setGoogleLoading(false);
          if (code === 'GOOGLE_LOGIN_CANCELLED') {
            setError(t.auth.googleCancelledError || 'Pemilihan akun Google dibatalkan.');
          } else if (code === 'GOOGLE_POPUP_BLOCKED') {
            setGooglePopupBlocked(true);
            setError(
              t.auth.googlePopupBlockedError ||
                message ||
                'Popup login Google diblokir oleh browser. Gunakan tombol Google resmi di bawah atau izinkan popup.'
            );
          } else {
            setError(message || t.auth.googleFailedError || 'Gagal masuk dengan Google.');
          }
        },
      });
    };

    if (isGoogleGisReady()) {
      wireCallbacks();
    } else {
      void ensureGoogleGisLoaded().then((ready) => {
        if (ready) wireCallbacks();
      });
    }

    return () => {
      active = false;
    };
  }, [completeGoogleGisLogin, t.auth.googleCancelledError, t.auth.googleFailedError, t.auth.googlePopupBlockedError]);

  useEffect(() => {
    if (!googlePopupBlocked || !googleFallbackBtnRef.current) return;
    if (isGoogleGisReady()) {
      renderOfficialGoogleButton(googleFallbackBtnRef.current, 300);
    }
  }, [googlePopupBlocked, method]);

  useEffect(() => {
    const isAllowedOAuthOrigin = (origin: string) =>
      origin === window.location.origin ||
      origin.endsWith('.run.app') ||
      /^https?:\/\/localhost(:\d+)?$/i.test(origin);

    const processOAuthPayload = async (
      data:
        | {
            type?: string;
            ticket?: string;
            code?: string;
            search?: string;
            hash?: string;
            accessToken?: string;
          }
        | undefined
    ) => {
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'JIVLAW_FB_AUTH_TICKET' && data.ticket) {
        if (fbProcessedTicketRef.current === data.ticket) return;
        fbProcessedTicketRef.current = data.ticket;
        fbCompletedRef.current = true;
        clearFbPolling();
        setFbFallbackUrl(null);
        setFacebookLoading(true);
        setError(null);
        try {
          const res = await apiFetch<{
            token: string;
            refreshToken?: string;
            user: UserProfile;
            supabaseSession?: { access_token?: string; refresh_token?: string } | null;
          }>('/api/auth/facebook/exchange', {
            method: 'POST',
            body: JSON.stringify({ ticket: data.ticket }),
          });
          if (res.supabaseSession?.access_token && res.supabaseSession?.refresh_token) {
            await establishSupabaseBrowserSession(
              res.supabaseSession.access_token,
              res.supabaseSession.refresh_token
            );
          }
          saveAuthSession({
            token: res.token,
            refreshToken: res.refreshToken,
            user: res.user,
          });
          jivlawSocket.authenticate();
          onSuccess(res.user, { provider: 'facebook' });
        } catch (err) {
          if (err instanceof ApiError && err.code === 'FACEBOOK_TICKET_EXPIRED') {
            setError(t.auth.facebookFailedError);
          } else {
            setError(translateError((err as Error).message) || t.auth.facebookFailedError);
          }
        } finally {
          if (isMountedRef.current) setFacebookLoading(false);
        }
        return;
      }

      if (data.type === 'JIVLAW_FB_AUTH_ERROR') {
        fbCompletedRef.current = true;
        clearFbPolling();
        setFbFallbackUrl(null);
        setFacebookLoading(false);
        if (data.code === 'FACEBOOK_LOGIN_CANCELLED') {
          setError(t.auth.facebookCancelledError);
        } else if (data.code === 'FACEBOOK_OAUTH_NOT_CONFIGURED') {
          setError(t.auth.facebookNotConfiguredError);
        } else {
          setError(t.auth.facebookFailedError);
        }
        return;
      }

      if (data.type === 'JIVLAW_FB_SUPABASE_CALLBACK') {
        if (fbCompletedRef.current) return;
        fbCompletedRef.current = true;
        clearFbPolling();
        setFbFallbackUrl(null);
        setFacebookLoading(true);
        setError(null);
        try {
          const supaAccessToken = await resolveSupabaseFacebookCallback(
            data.search || '',
            data.hash || ''
          );
          const exchanged = await exchangeSupabaseAccessToken(supaAccessToken);
          if (!exchanged?.user) {
            throw new Error('FACEBOOK_LOGIN_FAILED');
          }
          saveAuthSession({
            token: exchanged.token,
            refreshToken: exchanged.refreshToken,
            user: exchanged.user,
          });
          jivlawSocket.authenticate();
          onSuccess(exchanged.user, { provider: 'facebook' });
        } catch (err) {
          const msg = (err as Error).message || '';
          if (msg === 'FACEBOOK_LOGIN_CANCELLED') {
            setError(t.auth.facebookCancelledError);
          } else {
            setError(t.auth.facebookFailedError);
          }
        } finally {
          if (isMountedRef.current) setFacebookLoading(false);
        }
      }
    };

    const handleOAuthMessage = (event: MessageEvent) => {
      if (!isAllowedOAuthOrigin(event.origin)) return;
      void processOAuthPayload(event.data);
    };

    window.addEventListener('message', handleOAuthMessage);
    let fbBc: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        fbBc = new BroadcastChannel('jivlaw_fb_auth');
        fbBc.onmessage = (event) => {
          void processOAuthPayload(event.data);
        };
      }
    } catch {
      // Ignore BroadcastChannel errors
    }
    return () => {
      window.removeEventListener('message', handleOAuthMessage);
      try {
        fbBc?.close();
      } catch {
        // Ignore close errors
      }
      clearFbPolling();
    };
  }, [clearFbPolling, onSuccess, t, translateError]);

  const handleGoogleGisSignIn = () => {
    setError(null);
    setInfo(null);
    setGooglePopupBlocked(false);
    googleCompletedRef.current = false;

    if (!isGoogleGisReady()) {
      setGoogleLoading(true);
      void ensureGoogleGisLoaded().then((ready) => {
        if (!isMountedRef.current) return;
        setGoogleLoading(false);
        if (!ready) {
          setError(
            t.auth.googleGisNotReadyError ||
              'Library Google Identity Services (accounts.google.com/gsi/client) gagal dimuat. Periksa koneksi lalu coba lagi.'
          );
          return;
        }
        setInfo(
          t.auth.googleGisReadyInfo ||
            'Layanan Google sudah siap. Silakan klik tombol "Sign in with Google" sekali lagi.'
        );
      });
      return;
    }

    // Call synchronously inside user click stack (zero await before window.open)
    setGoogleLoading(true);
    startGoogleOAuthPopup({
      onCredential: (credential, decoded) => {
        void completeGoogleGisLogin({ idToken: credential, decodedProfile: decoded });
      },
      onAccessToken: (accessToken) => {
        void completeGoogleGisLogin({ accessToken });
      },
      onError: (code, message) => {
        if (!isMountedRef.current) return;
        setGoogleLoading(false);
        if (code === 'GOOGLE_LOGIN_CANCELLED') {
          setError(t.auth.googleCancelledError || 'Pemilihan akun Google dibatalkan.');
        } else if (code === 'GOOGLE_POPUP_BLOCKED') {
          setGooglePopupBlocked(true);
          setError(
            t.auth.googlePopupBlockedError ||
              message ||
              'Popup login Google diblokir oleh browser. Gunakan tombol Google resmi di bawah atau izinkan popup.'
          );
        } else {
          setError(message || t.auth.googleFailedError || 'Gagal masuk dengan Google.');
        }
      },
    });
  };

  const handleGoogleGisSignOut = () => {
    const emailOrToken =
      googleAuthSuccess?.profile.accessToken || googleAuthSuccess?.profile.email;
    revokeGoogleGisSession(emailOrToken);
    clearAuthSession();
    setGoogleAuthSuccess(null);
    setGooglePopupBlocked(false);
    googleCompletedRef.current = false;
    setError(null);
    setInfo(null);
  };

  const openFacebookOAuthWindow = (targetUrl: string) => {
    const width = Math.min(560, window.screen?.availWidth ? window.screen.availWidth - 32 : 560);
    const height = Math.min(680, window.screen?.availHeight ? window.screen.availHeight - 48 : 680);
    const left = Math.max(0, Math.round((window.screen.width - width) / 2));
    const top = Math.max(0, Math.round((window.screen.height - height) / 2));

    const popup = window.open(
      targetUrl,
      'jivlaw_facebook_oauth',
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
    );

    if (!popup) {
      if (window.self === window.top) {
        window.location.assign(targetUrl);
        return;
      }
      setFbFallbackUrl(targetUrl);
      setError(t.auth.facebookPopupBlockedError);
      setFacebookLoading(false);
      return;
    }

    fbPopupRef.current = popup;
    fbPollTimerRef.current = window.setInterval(() => {
      if (!fbPopupRef.current || fbPopupRef.current.closed) {
        clearFbPolling();
        window.setTimeout(async () => {
          if (!isMountedRef.current || fbCompletedRef.current) return;
          const supaSession = await getOrRefreshSupabaseSession();
          if (supaSession?.access_token && !fbCompletedRef.current) {
            fbCompletedRef.current = true;
            try {
              const exchanged = await exchangeSupabaseAccessToken(supaSession.access_token);
              if (exchanged?.user) {
                saveAuthSession({
                  token: exchanged.token,
                  refreshToken: exchanged.refreshToken,
                  user: exchanged.user,
                });
                jivlawSocket.authenticate();
                onSuccess(exchanged.user, { provider: 'facebook' });
                return;
              }
            } catch {
              // Fall through to cancellation error below
            }
          }
          if (isMountedRef.current && !fbCompletedRef.current) {
            setFacebookLoading(false);
            setError((prev) => prev || t.auth.facebookCancelledError);
          }
        }, 650);
      }
    }, 400);
  };

  const handleFacebookOAuth = async () => {
    setError(null);
    setInfo(null);
    setFbFallbackUrl(null);
    setFacebookLoading(true);
    fbCompletedRef.current = false;
    fbProcessedTicketRef.current = null;
    clearFbPolling();

    try {
      if (facebookModeRef.current === 'supabase_oauth' && isSupabaseConfigured) {
        const oauthUrl = await signInWithFacebookOAuth(fbSupabaseRedirectRef.current);
        if (!oauthUrl) {
          setError(t.auth.facebookFailedError);
          setFacebookLoading(false);
          return;
        }
        openFacebookOAuthWindow(oauthUrl);
        return;
      }

      if (facebookModeRef.current === 'meta_server') {
        openFacebookOAuthWindow('/api/auth/facebook/start');
        return;
      }

      const res = await fetch('/api/auth/facebook/url');
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: 'meta_server' | 'supabase_oauth';
        url?: string;
        startPath?: string;
        redirectUri?: string;
        code?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        if (data.code === 'FACEBOOK_OAUTH_NOT_CONFIGURED') {
          setError(t.auth.facebookNotConfiguredError);
        } else {
          setError(data.error ? translateError(data.error) : t.auth.facebookFailedError);
        }
        setFacebookLoading(false);
        return;
      }

      if (data.mode) {
        facebookModeRef.current = data.mode;
      }
      if (data.mode === 'supabase_oauth' && data.redirectUri) {
        fbSupabaseRedirectRef.current = data.redirectUri;
      }

      let targetUrl = data.startPath || data.url || '';
      if (data.mode === 'supabase_oauth') {
        targetUrl = (await signInWithFacebookOAuth(data.redirectUri)) || '';
      }

      if (!targetUrl) {
        setError(t.auth.facebookFailedError);
        setFacebookLoading(false);
        return;
      }

      openFacebookOAuthWindow(targetUrl);
    } catch (err) {
      const msg = (err as Error).message || '';
      if (/not configured|belum dikonfigurasi/i.test(msg)) {
        setError(t.auth.facebookNotConfiguredError);
      } else if (/provider is not enabled|unsupported provider/i.test(msg)) {
        setError(t.auth.facebookNotConfiguredError);
      } else {
        setError(t.auth.facebookFailedError);
      }
      setFacebookLoading(false);
    }
  };

  const handleSendWaOtp = async (e?: React.FormEvent, flowOverride?: AuthTab) => {
    e?.preventDefault();
    setError(null);
    setInfo(null);

    const activeFlow = flowOverride || waFlow;
    const phoneCheck = sanitizeAndValidateWhatsAppPhone(waPhone, waCountry);
    if (!phoneCheck.ok) {
      setError(phoneCheck.error ? translateError(phoneCheck.error) : t.auth.whatsappInvalidPhone);
      return;
    }

    setLoading(true);
    try {
      const res = await sendWhatsAppOtpViaServer(phoneCheck.e164Digits, activeFlow, waCountry, language);
      setWaFlow(activeFlow);
      setMethod('whatsapp');
      setWaPhone(phoneCheck.displayValue);
      setWaOtpDigits(['', '', '', '', '', '']);
      setWaVerificationTicket('');
      setWaStep('otp');
      setWaTimer(res.resendCooldownSeconds || 60);
      setInfo(fmt(t.auth.whatsappSentNotice, { phone: phoneCheck.displayValue }));
      window.setTimeout(() => otpBoxRefs.current[0]?.focus(), 50);
    } catch (err) {
      const typed = err as Error & { retryAfterSeconds?: number };
      if (typeof typed.retryAfterSeconds === 'number' && typed.retryAfterSeconds > 0) {
        setWaTimer(typed.retryAfterSeconds);
      }
      setError(translateError(typed.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailRegister = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setInfo(null);

    const cleanEmail = regEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(
        t.auth.invalidEmailError || 'Masukkan alamat email yang valid (contoh: nama@email.com).'
      );
      return;
    }
    if (regPassword.length < 6) {
      setError(t.auth.passwordMinError || 'Kata sandi minimal 6 karakter.');
      return;
    }

    const rawHandle =
      regUsername.trim() ||
      cleanEmail.split('@')[0].replace(/[^a-z0-9._]/gi, '') ||
      `kreator${Math.floor(100 + Math.random() * 900)}`;
    const cleanUsername = rawHandle.toLowerCase().replace(/[^a-z0-9._]/g, '');
    if (cleanUsername.length < 3) {
      setError(t.auth.usernameMinError || 'Username minimal 3 karakter huruf atau angka.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{
        token: string;
        refreshToken?: string;
        user: UserProfile;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: cleanEmail,
          password: regPassword,
          username: cleanUsername,
          displayName: regUsername.trim() || cleanUsername,
        }),
      });
      saveAuthSession({
        token: res.token,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      jivlawSocket.authenticate();
      onSuccess(res.user);
    } catch (err) {
      setError(
        translateError((err as Error).message) ||
          t.auth.registerFailedError ||
          'Gagal membuat akun JivLaw.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!loginEmail.trim() || !loginPassword) {
      setError(t.auth.loginMissingFieldsError || 'Email/username dan kata sandi wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{
        token: string;
        refreshToken?: string;
        user: UserProfile;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      saveAuthSession({
        token: res.token,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      jivlawSocket.authenticate();
      onSuccess(res.user);
    } catch (err) {
      setError(
        translateError((err as Error).message) ||
          t.auth.invalidCredentialsError ||
          'Email atau kata sandi tidak sesuai.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOtpBoxChange = (idx: number, raw: string) => {
    setError(null);
    const clean = raw.replace(/\D/g, '');
    if (clean.length > 1) {
      const next = [...waOtpDigits];
      for (let i = 0; i < 6; i++) {
        if (clean[i]) next[i] = clean[i];
      }
      setWaOtpDigits(next);
      const focusIdx = Math.min(clean.length, 5);
      otpBoxRefs.current[focusIdx]?.focus();
      return;
    }
    const next = [...waOtpDigits];
    next[idx] = clean;
    setWaOtpDigits(next);
    if (clean && idx < 5) {
      otpBoxRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpBoxKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !waOtpDigits[idx] && idx > 0) {
      otpBoxRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      otpBoxRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      otpBoxRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpBoxPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setWaOtpDigits(next);
    otpBoxRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyWaOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const phoneCheck = sanitizeAndValidateWhatsAppPhone(waPhone, waCountry);
    if (!phoneCheck.ok) {
      setError(phoneCheck.error ? translateError(phoneCheck.error) : t.auth.whatsappInvalidPhone);
      return;
    }
    if (waOtp.trim().length !== 6) {
      setError(t.auth.whatsappInvalidOtp);
      return;
    }

    setLoading(true);
    try {
      const res = await verifyWhatsAppOtpViaServer(
        phoneCheck.e164Digits,
        waOtp.trim(),
        waFlow,
        waCountry
      );
      if (waFlow === 'register') {
        const verifiedPhone = res.phone || phoneCheck.e164Digits;
        const creatorWord =
          language === 'hi'
            ? 'क्रिएटर'
            : language === 'es'
              ? 'Creador'
              : language === 'fr'
                ? 'Créateur'
                : language === 'it'
                  ? 'Creator'
                  : language === 'de'
                    ? 'Creator'
                    : language === 'nl'
                      ? 'Maker'
                      : language === 'pl'
                        ? 'Twórca'
                        : isPortugueseLanguage(language)
                  ? 'Criador'
                  : language === 'ar'
                    ? 'صانع محتوى'
                    : language === 'zh-CN'
                      ? '创作者'
                      : language === 'th'
                        ? 'ครีเอเตอร์'
                        : language === 'ru'
                          ? 'Автор'
                          : language === 'ko'
                            ? '크리에이터'
                            : language === 'tr'
                              ? 'İçerik Üretici'
                              : language === 'ja'
                                ? 'クリエイター'
                                : language === 'vi'
                                  ? 'Nhà sáng tạo'
                                  : language === 'bn'
                                    ? 'নির্মাতা'
                                    : language === 'sw'
                                      ? 'Mbunifu'
                                      : language === 'fil'
                                        ? 'Tagalikha'
                                        : language === 'my'
                                          ? 'ဖန်တီးသူ'
                                          : language === 'km'
                                            ? 'អ្នកបង្កើតមាតិកា'
                                            : language === 'lo'
                                              ? 'ຜູ້ສ້າງ'
                                              : language === 'ne'
                                                ? 'सिर्जनाकर्ता'
                                                : language === 'ur'
                                                  ? 'تخلیق کار'
                                                  : language === 'pa'
                                                    ? 'ਸਿਰਜਣਹਾਰ'
                                                    : language === 'ps'
                                                      ? 'جوړوونکی'
                                                      : language === 'fa'
                                                        ? 'سازنده محتوا'
                                                        : language === 'si'
                                                          ? 'නිර්මාපක'
                                                          : language === 'yo'
                                                            ? 'Olùdásílẹ̀'
                                                            : language === 'el'
                                                              ? 'Δημιουργός'
                                                              : language === 'sq'
                                                                ? 'Krijues'
                                                                : language === 'da'
                                                                  ? 'Skaber'
                                                                  : language === 'sv'
                                                                    ? 'Kreatör'
                                                                    : language === 'nb'
                                                                      ? 'Skaper'
                                                                      : language === 'en'
                                                                        ? 'Creator'
                                                                        : 'Kreator';
        setWaPhone(phoneCheck.displayValue);
        setWaVerificationTicket(res.verificationTicket || '');
        setDisplayName((prev) => prev || `${creatorWord} ${verifiedPhone.slice(-4)}`);
        setUsername((prev) => prev || `wa_${verifiedPhone.slice(-6)}`);
        setInfo(fmt(t.auth.whatsappVerifiedBadge, { phone: phoneCheck.displayValue }));
        setWaStep('profile');
        return;
      }

      if (!res.token || !res.user) {
        throw new Error(t.auth.waLoginFailedError || 'Gagal memproses login WhatsApp.');
      }
      saveAuthSession({ token: res.token, refreshToken: res.refreshToken, user: res.user });
      jivlawSocket.authenticate();
      onSuccess(res.user, { provider: 'whatsapp' });
    } catch (err) {
      setError(translateError((err as Error).message));
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteWaRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const phoneCheck = sanitizeAndValidateWhatsAppPhone(waPhone, waCountry);
    if (!phoneCheck.ok) {
      setError(phoneCheck.error ? translateError(phoneCheck.error) : t.auth.whatsappInvalidPhone);
      return;
    }
    if (!waVerificationTicket) {
      setError(t.auth.whatsappExpiredOtp);
      setWaStep('otp');
      return;
    }

    setLoading(true);
    try {
      const res = await completeWhatsAppRegisterViaServer({
        phone: phoneCheck.e164Digits,
        countryCode: waCountry,
        verificationTicket: waVerificationTicket,
        displayName: displayName.trim(),
        username: username.trim(),
      });
      saveAuthSession({ token: res.token, refreshToken: res.refreshToken, user: res.user });
      jivlawSocket.authenticate();
      onSuccess(res.user, { provider: 'whatsapp' });
    } catch (err) {
      setError(translateError((err as Error).message));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMethod = (
    nextMethod: Exclude<AuthMethod, 'chooser'>,
    flowMode: AuthTab = authTab
  ) => {
    setMethod(nextMethod);
    setAuthTab(flowMode);
    setWaFlow(flowMode);
    setWaStep('phone');
    setWaOtpDigits(['', '', '', '', '', '']);
    setWaTimer(0);
    setWaVerificationTicket('');
    setCountryPickerOpen(false);
    setFbFallbackUrl(null);
    setGooglePopupBlocked(false);
    setError(null);
    setInfo(null);
    if (nextMethod === 'whatsapp' && !waPhone.trim()) {
      setWaPhone(`${activeWaCountry.prefix} `);
    }
  };

  const handleSwitchAuthMode = (targetMode: AuthTab) => {
    setError(null);
    setInfo(null);
    setLegalView(null);
    setCountryPickerOpen(false);
    setFbFallbackUrl(null);
    setGooglePopupBlocked(false);
    setMethod('chooser');
    setAuthTab(targetMode);
    setWaFlow(targetMode);
    setWaStep('phone');
  };

  const handleBackAction = () => {
    setError(null);
    setInfo(null);
    setCountryPickerOpen(false);

    if (legalView) {
      setLegalView(null);
      return;
    }

    if (method === 'whatsapp' && waStep !== 'phone') {
      setWaStep('phone');
      setWaOtpDigits(['', '', '', '', '', '']);
      return;
    }

    clearFbPolling();
    setGoogleLoading(false);
    setGooglePopupBlocked(false);
    setFacebookLoading(false);
    setFbFallbackUrl(null);
    setMethod('chooser');
  };

  return (
    <div className="fixed inset-0 z-50 jivlaw-screen aurora-canvas-dark flex flex-col sm:items-center sm:justify-center p-0 sm:p-4 overflow-y-auto">
      {/* Ambient Aurora Cyan / Sky Blue / Purple / Pink glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-28 -start-24 w-96 h-96 rounded-full bg-cyan-400/25 blur-3xl" />
        <div className="absolute top-12 -end-20 w-80 h-80 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="absolute top-1/3 end-1/4 w-72 h-72 rounded-full bg-purple-500/25 blur-3xl" />
        <div className="absolute -bottom-24 start-1/4 w-96 h-96 rounded-full bg-pink-500/22 blur-3xl" />
      </div>

      <div className="w-full min-h-full sm:min-h-0 sm:max-w-md rounded-none sm:rounded-3xl holo-glass sm:holo-border pt-safe pb-safe px-5 py-6 sm:p-7 text-slate-100 relative flex flex-col justify-between sm:justify-center sm:my-auto shadow-[0_24px_80px_rgba(15,23,42,0.78)]">
        {/* Top Navigation Controls */}
        {(method === 'chooser' && !legalView) || googleAuthSuccess ? (
          <button
            type="button"
            onClick={() => {
              if (googleAuthSuccess) {
                onSuccess(googleAuthSuccess.user, { provider: 'google' });
                return;
              }
              onClose();
            }}
            aria-label={t.auth.closeAria}
            data-testid="auth-close-btn"
            className="absolute end-4 top-[calc(env(safe-area-inset-top,0px)+1rem)] sm:top-4 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 transition"
          >
            <X className="w-5 h-5 text-slate-200" />
          </button>
        ) : (
          <div className="flex items-center justify-between mb-5 -mt-1 shrink-0">
            <button
              type="button"
              onClick={handleBackAction}
              data-testid="auth-back-btn"
              className="min-h-[44px] px-3 -ms-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180 text-cyan-300" />
              <span>{t.common.back}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.auth.closeAria}
              data-testid="auth-close-btn"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 transition"
            >
              <X className="w-5 h-5 text-slate-200" />
            </button>
          </div>
        )}

        {/* LEGAL PAGES: KETENTUAN LAYANAN & KEBIJAKAN PRIVASI */}
        {legalView ? (
          <div data-testid={`legal-view-${legalView}`} className="w-full flex-1 flex flex-col justify-between py-2">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/25 via-sky-400/20 to-purple-500/25 border border-cyan-300/40 flex items-center justify-center shrink-0">
                  {legalView === 'terms' ? (
                    <FileText className="w-5 h-5 text-cyan-300" />
                  ) : (
                    <Shield className="w-5 h-5 text-sky-300" />
                  )}
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {legalView === 'terms'
                      ? t.auth.legalTermsTitle || 'Ketentuan Layanan JivLaw'
                      : t.auth.legalPrivacyTitle || 'Kebijakan Privasi JivLaw'}
                  </h2>
                  <p className="text-xs text-sky-200/80">
                    {t.auth.legalSubtitle || 'Pembaruan resmi ekosistem kreator JivLaw'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/6 backdrop-blur-xl p-4 sm:p-5 space-y-4 text-xs leading-relaxed text-slate-200 max-h-[60dvh] overflow-y-auto">
                {legalView === 'terms' ? (
                  <>
                    <div>
                      <h3 className="font-semibold text-cyan-200 mb-1">
                        {t.auth.legalTermsSec1Title || '1. Akun & Keanggotaan Komunitas'}
                      </h3>
                      <p>
                        {t.auth.legalTermsSec1Body ||
                          'Dengan mendaftar di JivLaw, Anda setuju untuk menjaga keamanan akses akun Anda dan memberikan informasi yang akurat. Akun kreator tidak boleh digunakan untuk peniruan identitas, spam otomatis, maupun penipuan.'}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-sky-200 mb-1">
                        {t.auth.legalTermsSec2Title || '2. Konten Kreator & Hak Cipta'}
                      </h3>
                      <p>{t.settings.termsBody}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-purple-200 mb-1">
                        {t.auth.legalTermsSec3Title || '3. Pedoman Keamanan Komunitas'}
                      </h3>
                      <p>
                        {t.auth.legalTermsSec3Body ||
                          'Konten berbahaya, phishing, perjudian ilegal, atau pelecehan dapat ditandai oleh sistem keamanan JivLaw serta ditinjau oleh tim moderator sesuai prosedur.'}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <h3 className="font-semibold text-cyan-200 mb-1">
                        {t.auth.legalPrivacySec1Title || '1. Data yang Dikumpulkan'}
                      </h3>
                      <p>
                        {t.auth.legalPrivacySec1Body ||
                          'JivLaw hanya menyimpan data profil dasar (nama tampilan, username, email atau nomor WhatsApp terverifikasi, serta avatar) untuk keperluan autentikasi dan personalisasi feed komunitas Anda.'}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-sky-200 mb-1">
                        {t.auth.legalPrivacySec2Title || '2. Keamanan & Enkripsi'}
                      </h3>
                      <p>{t.settings.privacyBody}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-pink-200 mb-1">
                        {t.auth.legalPrivacySec3Title || '3. Kendali Pengguna'}
                      </h3>
                      <p>
                        {t.auth.legalPrivacySec3Body ||
                          'Anda dapat mengatur privasi akun, mengelola daftar blokir, serta menghapus riwayat tontonan maupun pencarian kapan saja melalui menu Pengaturan JivLaw.'}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLegalView(null)}
              data-testid="legal-back-signup-btn"
              className="mt-5 w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 via-purple-500 to-pink-500 text-white text-sm font-bold shadow-[0_12px_30px_rgba(56,189,248,0.3)] hover:brightness-110 transition"
            >
              {t.auth.legalBackToSignupBtn || 'Kembali ke Pendaftaran'}
            </button>
          </div>
        ) : googleAuthSuccess ? (
          <div
            data-testid="google-profile-result"
            className="w-full py-4 flex flex-col items-center text-center my-auto"
          >
            <div className="relative mb-4">
              <div
                aria-hidden="true"
                className="absolute -inset-2 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-pink-500 blur-md opacity-70"
              />
              <img
                src={googleAuthSuccess.profile.picture || googleAuthSuccess.user.avatarUrl || '/icon.svg'}
                alt={googleAuthSuccess.profile.name}
                referrerPolicy="no-referrer"
                className="relative w-24 h-24 rounded-full object-cover border-2 border-cyan-300/80 shadow-xl bg-slate-900"
              />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-[11px] font-semibold text-emerald-200 mb-3">
              <Check className="w-3.5 h-3.5" />
              <span>{t.auth.googleLoginSuccessBadge || 'Login Google Berhasil'}</span>
            </span>

            <h2
              data-testid="google-profile-name"
              className="font-display text-2xl font-bold text-white tracking-tight"
            >
              {googleAuthSuccess.profile.name}
            </h2>
            <p
              data-testid="google-profile-email"
              className="mt-1 text-sm text-cyan-200/90 font-mono break-all"
            >
              {googleAuthSuccess.profile.email}
            </p>

            <div className="w-full mt-7 space-y-3">
              <button
                type="button"
                data-testid="google-continue-app-btn"
                onClick={() => onSuccess(googleAuthSuccess.user, { provider: 'google' })}
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.99] text-white text-sm font-bold shadow-[0_12px_32px_rgba(56,189,248,0.35)] transition"
              >
                Lanjutkan ke JivLaw
              </button>

              <button
                type="button"
                data-testid="google-signout-btn"
                onClick={handleGoogleGisSignOut}
                className="w-full min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 text-xs font-semibold transition"
              >
                Keluar / Ganti Akun Google
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* SCREEN 1A: HALAMAN PENDAFTARAN (SIGN UP) JIVLAW */}
            {method === 'chooser' && authTab === 'register' && (
              <div
                data-testid="auth-signup-view"
                className="w-full flex-1 flex flex-col justify-between pt-2 pb-1"
              >
                <div>
                  {/* Identitas JivLaw & Tajuk Utama */}
                  <div className="flex flex-col items-center text-center mb-4">
                    <div className="relative">
                      <div
                        aria-hidden="true"
                        className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-cyan-400/35 via-sky-400/25 via-purple-500/30 to-pink-500/35 blur-xl"
                      />
                      <JivLawLogo size={54} className="relative" />
                    </div>
                    <h1 className="mt-3 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-white text-balance">
                      {t.auth.signupTitle || 'Buat Akun JivLaw'}
                    </h1>
                    <p className="mt-1.5 max-w-[300px] text-xs sm:text-sm leading-relaxed text-sky-100/85">
                      {t.auth.signupSubtitle || 'Bergabunglah dan mulai berbagi momen bersama komunitas JivLaw.'}
                    </p>
                  </div>

                  {error && (
                    <div className="mb-3 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-100 space-y-2.5">
                      <div>{error}</div>
                      {googlePopupBlocked && (
                        <div className="pt-1 flex flex-col items-center gap-2">
                          <div ref={googleFallbackBtnRef} className="min-h-[44px] flex items-center justify-center" />
                        </div>
                      )}
                      {fbFallbackUrl && (
                        <a
                          href={fbFallbackUrl}
                          target="_blank"
                          rel="opener"
                          onClick={() => {
                            setFacebookLoading(true);
                            setError(null);
                            setFbFallbackUrl(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1877F2] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#166FE5] transition"
                        >
                          <FacebookGlyph className="w-4 h-4 shrink-0" />
                          <span>{t.auth.facebookContinueBtn}</span>
                        </a>
                      )}
                    </div>
                  )}
                  {info && (
                    <div className="mb-3 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs text-cyan-100">
                      {info}
                    </div>
                  )}

                  {/* Pilihan Tombol Pendaftaran JivLaw */}
                  <div className="space-y-2.5">
                    {/* 1. Lanjutkan dengan Email */}
                    <button
                      type="button"
                      onClick={() => handleSelectMethod('email_register', 'register')}
                      data-testid="signup-email-option-btn"
                      className="group w-full min-h-[50px] px-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.99] text-white text-sm font-bold flex items-center justify-between gap-3 shadow-[0_12px_30px_rgba(56,189,248,0.34)] border border-white/25 transition"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
                          <Mail className="w-4 h-4 text-white" />
                        </span>
                        <span className="truncate">{t.auth.signupEmailBtn || 'Lanjutkan dengan Email'}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>

                    {/* 2. Lanjutkan dengan Nomor Telepon (WhatsApp OTP) */}
                    <button
                      type="button"
                      onClick={() => handleSelectMethod('whatsapp', 'register')}
                      data-testid="signup-phone-option-btn"
                      className="group w-full min-h-[48px] px-4 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 hover:border-emerald-300/60 text-white text-sm font-semibold flex items-center justify-between gap-3 shadow-[0_8px_24px_rgba(37,211,102,0.16)] backdrop-blur-xl active:scale-[0.99] transition"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-[#25D366]/20 border border-[#25D366]/45 flex items-center justify-center shrink-0">
                          <Phone className="w-4 h-4 text-emerald-300" />
                        </span>
                        <span className="truncate">{t.auth.signupPhoneBtn || 'Lanjutkan dengan Nomor Telepon'}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-emerald-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>

                    {/* 3. Lanjutkan dengan Google */}
                    <button
                      type="button"
                      disabled={googleLoading}
                      onClick={handleGoogleGisSignIn}
                      data-testid="signup-google-btn"
                      data-client-id={GOOGLE_GIS_CLIENT_ID}
                      className="group w-full min-h-[50px] px-4 rounded-2xl bg-white/95 hover:bg-white text-slate-900 text-sm font-bold flex items-center justify-between gap-3 shadow-[0_10px_26px_rgba(56,189,248,0.24)] active:scale-[0.99] transition disabled:opacity-60"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                          <GoogleGlyph className="w-4 h-4" />
                        </span>
                        <span className="truncate">
                          {googleLoading
                            ? t.auth.googleConnectingBtn || 'Menghubungkan ke Google...'
                            : t.auth.signupGoogleBtn || 'Lanjutkan dengan Google'}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>

                    {/* 4. Lanjutkan dengan Facebook */}
                    <button
                      type="button"
                      disabled={facebookLoading}
                      onClick={handleFacebookOAuth}
                      data-testid="signup-facebook-btn"
                      className="group w-full min-h-[48px] px-4 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 hover:border-purple-300/60 text-white text-sm font-semibold flex items-center justify-between gap-3 shadow-[0_8px_24px_rgba(168,85,247,0.18)] backdrop-blur-xl active:scale-[0.99] transition disabled:opacity-60"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-[#1877F2]/25 border border-[#1877F2]/50 flex items-center justify-center shrink-0">
                          <FacebookGlyph className="w-4 h-4" />
                        </span>
                        <span className="truncate">
                          {facebookLoading
                            ? t.auth.facebookConnectingBtn || 'Menghubungkan ke Facebook...'
                            : t.auth.signupFacebookBtn || 'Lanjutkan dengan Facebook'}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-fuchsia-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>
                  </div>

                  {/* Wajib di bawah tombol pendaftaran */}
                  <p
                    data-testid="signup-legal-notice"
                    className="mt-4 px-2 text-center text-xs leading-relaxed text-slate-300"
                  >
                    {t.auth.legalAgreePrefix || 'Dengan melanjutkan, Anda menyetujui '}
                    <button
                      type="button"
                      data-testid="signup-terms-link"
                      onClick={() => setLegalView('terms')}
                      className="font-semibold text-cyan-300 underline decoration-cyan-400/60 underline-offset-2 hover:text-cyan-200 transition"
                    >
                      {t.auth.legalTermsWord || 'ketentuan'}
                    </button>
                    {t.auth.legalAndWord || ' dan '}
                    <button
                      type="button"
                      data-testid="signup-privacy-link"
                      onClick={() => setLegalView('privacy')}
                      className="font-semibold text-pink-300 underline decoration-pink-400/60 underline-offset-2 hover:text-pink-200 transition"
                    >
                      {t.auth.legalPrivacyWord || 'kebijakan privasi'}
                    </button>
                    {t.auth.legalSuffix || ' JivLaw.'}
                  </p>
                </div>

                {/* Bagian Paling Bawah Halaman Pendaftaran: Sudah memiliki akun? Masuk */}
                <div className="mt-4 border-t border-white/12 pt-3.5 text-center space-y-2.5">
                  <p className="text-xs sm:text-sm text-slate-300">
                    {t.auth.alreadyHaveAccountPrefix || 'Sudah memiliki akun? '}
                    <button
                      type="button"
                      data-testid="signup-switch-login-link"
                      onClick={() => handleSwitchAuthMode('login')}
                      className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-pink-300 hover:brightness-125 underline decoration-cyan-400/50 underline-offset-4 transition"
                    >
                      {t.auth.loginLinkWord || 'Masuk'}
                    </button>
                  </p>
                  {onOpenDemo3D && (
                    <button
                      type="button"
                      onClick={onOpenDemo3D}
                      data-testid="auth-signup-demo-3d-btn"
                      className="w-full min-h-[42px] px-4 rounded-2xl bg-gradient-to-r from-amber-400/18 via-cyan-400/18 to-purple-500/18 hover:from-amber-400/28 hover:via-cyan-400/28 hover:to-purple-500/28 border border-amber-300/40 text-xs font-bold text-amber-100 inline-flex items-center justify-center gap-2 transition"
                    >
                      <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>Demo 3D · Jivlo Visual Engine</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* SCREEN 1D: FORM PENDAFTARAN DENGAN EMAIL */}
            {method === 'email_register' && (
              <div data-testid="auth-email-register-view" className="w-full flex-1 flex flex-col justify-between py-2">
                <div>
                  <div className="flex items-center gap-3 mb-5">
                    <JivLawLogo size={42} />
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">
                        {t.auth.signupTitle || 'Buat Akun JivLaw'}
                      </h2>
                      <p className="text-xs text-sky-200/85">
                        {t.auth.emailRegisterSubtitle || 'Daftar cepat menggunakan alamat email Anda.'}
                      </p>
                    </div>
                  </div>

                  {error && (
                    <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-100">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleEmailRegister} className="space-y-3.5">
                    <label className="block">
                      <span className="text-xs font-medium text-slate-200">
                        {t.auth.emailAddressLabel || 'Alamat Email'}
                      </span>
                      <div className="mt-1.5 relative">
                        <Mail className="w-4 h-4 text-cyan-300 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => {
                            setError(null);
                            setRegEmail(e.target.value);
                          }}
                          placeholder={t.auth.emailPlaceholder || 'nama@email.com'}
                          data-testid="signup-email-input"
                          className="w-full min-h-[46px] rounded-xl bg-white/10 border border-white/15 ps-10 pe-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-slate-200">{t.auth.usernameLabel}</span>
                      <div className="mt-1.5 relative">
                        <User className="w-4 h-4 text-sky-300 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={regUsername}
                          onChange={(e) => {
                            setError(null);
                            setRegUsername(e.target.value);
                          }}
                          placeholder={t.auth.usernameInputPlaceholder || 'kreator.jivlaw'}
                          data-testid="signup-username-input"
                          className="w-full min-h-[46px] rounded-xl bg-white/10 border border-white/15 ps-10 pe-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium text-slate-200">{t.auth.passwordLabel}</span>
                      <div className="mt-1.5 relative">
                        <Lock className="w-4 h-4 text-purple-300 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type={showRegPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={regPassword}
                          onChange={(e) => {
                            setError(null);
                            setRegPassword(e.target.value);
                          }}
                          placeholder={t.auth.passwordMinPlaceholder || 'Minimal 6 karakter'}
                          data-testid="signup-password-input"
                          className="w-full min-h-[46px] rounded-xl bg-white/10 border border-white/15 ps-10 pe-11 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword((s) => !s)}
                          aria-label={
                            showRegPassword
                              ? t.auth.hidePasswordAria || 'Sembunyikan kata sandi'
                              : t.auth.showPasswordAria || 'Lihat kata sandi'
                          }
                          className="absolute end-2 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-white"
                        >
                          {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </label>

                    <button
                      type="submit"
                      disabled={loading}
                      data-testid="signup-primary-btn"
                      className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.99] text-white text-base font-bold tracking-wide shadow-[0_14px_34px_rgba(56,189,248,0.38)] border border-white/25 transition disabled:opacity-60"
                    >
                      {loading ? t.auth.registeringBtn : t.auth.registerActionBtn || 'Daftar'}
                    </button>
                  </form>

                  <p className="mt-4 px-2 text-center text-xs leading-relaxed text-slate-300">
                    {t.auth.legalAgreePrefix || 'Dengan melanjutkan, Anda menyetujui '}
                    <button
                      type="button"
                      onClick={() => setLegalView('terms')}
                      className="font-semibold text-cyan-300 underline decoration-cyan-400/60 underline-offset-2 hover:text-cyan-200 transition"
                    >
                      {t.auth.legalTermsWord || 'ketentuan'}
                    </button>
                    {t.auth.legalAndWord || ' dan '}
                    <button
                      type="button"
                      onClick={() => setLegalView('privacy')}
                      className="font-semibold text-pink-300 underline decoration-pink-400/60 underline-offset-2 hover:text-pink-200 transition"
                    >
                      {t.auth.legalPrivacyWord || 'kebijakan privasi'}
                    </button>
                    {t.auth.legalSuffix || ' JivLaw.'}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/12 pt-4 text-center">
                  <p className="text-xs sm:text-sm text-slate-300">
                    {t.auth.alreadyHaveAccountPrefix || 'Sudah memiliki akun? '}
                    <button
                      type="button"
                      onClick={() => handleSwitchAuthMode('login')}
                      className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-pink-300 hover:brightness-125 underline decoration-cyan-400/50 underline-offset-4 transition"
                    >
                      {t.auth.loginLinkWord || 'Masuk'}
                    </button>
                  </p>
                </div>
              </div>
            )}

            {/* SCREEN 1B: HALAMAN AWAL LOGIN – PILIH METODE MASUK */}
            {method === 'chooser' && authTab === 'login' && (
              <div data-testid="auth-method-chooser" className="w-full py-4 my-auto">
                <div className="flex flex-col items-center text-center mb-7">
                  <div className="relative">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-cyan-400/30 via-purple-500/30 to-pink-500/30 blur-xl"
                    />
                    <JivLawLogo size={64} className="relative" />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
                    {t.auth.welcomeTitle || 'Selamat Datang di JivLaw'}
                  </h2>
                  <p className="mt-2 text-sm text-sky-200/85">
                    {t.auth.welcomeSubtitle || 'Pilih cara masuk untuk melanjutkan'}
                  </p>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-100 space-y-2.5">
                    <div>{error}</div>
                    {googlePopupBlocked && (
                      <div className="pt-1 flex flex-col items-center gap-2">
                        <div ref={googleFallbackBtnRef} className="min-h-[44px] flex items-center justify-center" />
                        {typeof window !== 'undefined' &&
                          (() => {
                            try {
                              return window.self !== window.top;
                            } catch {
                              return true;
                            }
                          })() && (
                            <a
                              href={window.location.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-[11px] font-semibold text-white transition"
                            >
                              Buka di Tab Browser Baru
                            </a>
                          )}
                      </div>
                    )}
                  </div>
                )}
                {info && (
                  <div className="mb-4 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs text-cyan-100">
                    {info}
                  </div>
                )}

                <div className="space-y-3.5">
                  {/* 1. Tombol Besar Sign in with Google (Google Identity Services Popup Mode) */}
                  <button
                    type="button"
                    disabled={googleLoading}
                    onClick={handleGoogleGisSignIn}
                    data-testid="choose-google-btn"
                    data-client-id={GOOGLE_GIS_CLIENT_ID}
                    className="group w-full min-h-[62px] px-5 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 text-base font-bold flex items-center justify-center gap-3.5 shadow-[0_14px_36px_rgba(56,189,248,0.32)] active:scale-[0.99] transition disabled:opacity-60"
                  >
                    <GoogleGlyph className="w-6 h-6 shrink-0" />
                    <span>
                      {googleLoading
                        ? t.auth.googleConnectingBtn || 'Menghubungkan ke Google...'
                        : 'Sign in with Google'}
                    </span>
                  </button>

                  {/* 2. Masuk dengan Facebook */}
                  <button
                    type="button"
                    onClick={() => handleSelectMethod('facebook', 'login')}
                    data-testid="choose-facebook-btn"
                    className="group w-full min-h-[52px] px-4 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 hover:border-purple-300/60 text-white text-sm font-semibold flex items-center justify-between gap-3 shadow-[0_8px_28px_rgba(168,85,247,0.18)] active:scale-[0.99] transition"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#1877F2]/25 border border-[#1877F2]/50 flex items-center justify-center shrink-0">
                        <FacebookGlyph className="w-5 h-5" />
                      </span>
                      <span className="truncate">
                        {t.auth.facebookLoginTitle || t.auth.facebookContinueBtn || 'Masuk dengan Facebook'}
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-fuchsia-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </button>

                  {/* 3. Masuk dengan WhatsApp */}
                  <button
                    type="button"
                    onClick={() => handleSelectMethod('whatsapp', 'login')}
                    data-testid="choose-whatsapp-btn"
                    className="group w-full min-h-[52px] px-4 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 hover:border-emerald-300/60 text-white text-sm font-semibold flex items-center justify-between gap-3 shadow-[0_8px_28px_rgba(37,211,102,0.16)] active:scale-[0.99] transition"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#25D366]/20 border border-[#25D366]/40 flex items-center justify-center shrink-0">
                        <WhatsAppGlyph className="w-5 h-5 text-[#25D366]" />
                      </span>
                      <span className="truncate">{t.auth.whatsappLoginBtn || 'Masuk dengan WhatsApp'}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-emerald-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </button>

                  {/* 4. Masuk dengan Email */}
                  <button
                    type="button"
                    onClick={() => handleSelectMethod('email_login', 'login')}
                    data-testid="choose-email-login-btn"
                    className="group w-full min-h-[48px] px-4 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 hover:border-cyan-300/50 text-slate-100 text-xs font-semibold flex items-center justify-between gap-3 transition"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4 text-cyan-300" />
                      </span>
                      <span className="truncate">
                        {t.auth.loginWithEmailPasswordBtn || 'Masuk dengan Email & Kata Sandi'}
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-cyan-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </button>
                </div>

                {/* Navigasi ke Halaman Pendaftaran: Belum punya akun? Daftar */}
                <div className="mt-7 border-t border-white/12 pt-4 text-center space-y-2.5">
                  <p className="text-xs sm:text-sm text-slate-300">
                    {t.auth.noAccountPrefix || 'Belum punya akun? '}
                    <button
                      type="button"
                      data-testid="login-switch-signup-link"
                      onClick={() => handleSwitchAuthMode('register')}
                      className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-pink-300 hover:brightness-125 underline decoration-cyan-400/50 underline-offset-4 transition"
                    >
                      {t.auth.signupLinkWord || 'Daftar'}
                    </button>
                  </p>
                  {onOpenDemo3D && (
                    <button
                      type="button"
                      onClick={onOpenDemo3D}
                      data-testid="auth-demo-3d-btn"
                      className="w-full min-h-[42px] px-4 rounded-2xl bg-gradient-to-r from-amber-400/18 via-cyan-400/18 to-purple-500/18 hover:from-amber-400/28 hover:via-cyan-400/28 hover:to-purple-500/28 border border-amber-300/40 text-xs font-bold text-amber-100 inline-flex items-center justify-center gap-2 transition"
                    >
                      <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>Demo 3D · Jivlo Visual Engine</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* SCREEN 1C: HALAMAN LOGIN DENGAN EMAIL & KATA SANDI */}
            {method === 'email_login' && (
              <div data-testid="auth-email-login-view" className="my-auto">
                <div className="flex items-center gap-3 mb-5">
                  <JivLawLogo size={40} />
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      {t.auth.loginWithEmailTitle || 'Masuk dengan Email'}
                    </h2>
                    <p className="text-xs text-sky-200/80">{t.auth.sessionSubtitle}</p>
                  </div>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-100">
                    {error}
                  </div>
                )}

                <form onSubmit={handleEmailLogin} className="space-y-3.5">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-200">{t.auth.emailOrUsernameLabel}</span>
                    <div className="mt-1.5 relative">
                      <Mail className="w-4 h-4 text-cyan-300 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={loginEmail}
                        onChange={(e) => {
                          setError(null);
                          setLoginEmail(e.target.value);
                        }}
                        placeholder={t.auth.emailOrUsernamePlaceholder}
                        data-testid="email-login-identifier"
                        className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 ps-10 pe-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-slate-200">{t.auth.passwordLabel}</span>
                    <div className="mt-1.5 relative">
                      <Lock className="w-4 h-4 text-purple-300 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => {
                          setError(null);
                          setLoginPassword(e.target.value);
                        }}
                        placeholder={t.auth.passwordPlaceholder}
                        data-testid="email-login-password"
                        className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 ps-10 pe-11 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((s) => !s)}
                        aria-label={
                          showLoginPassword
                            ? t.auth.hidePasswordAria || 'Sembunyikan kata sandi'
                            : t.auth.showPasswordAria || 'Lihat kata sandi'
                        }
                        className="absolute end-2 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-white"
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    data-testid="email-login-submit-btn"
                    className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-cyan-400 via-sky-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.99] text-sm font-bold text-white shadow-[0_10px_28px_rgba(56,189,248,0.28)] transition disabled:opacity-60"
                  >
                    {loading ? t.auth.processing : t.auth.loginNowBtn}
                  </button>
                </form>

                <div className="mt-5 text-center text-xs text-slate-300">
                  {t.auth.noAccountPrefix || 'Belum punya akun? '}
                  <button
                    type="button"
                    onClick={() => handleSwitchAuthMode('register')}
                    className="font-bold text-cyan-300 hover:underline"
                  >
                    {t.auth.signupLinkWord || 'Daftar'}
                  </button>
                </div>
              </div>
            )}

            {/* SCREEN 2: HALAMAN KHUSUS GOOGLE */}
            {method === 'google' && (
              <div data-testid="auth-google-view">
                <div className="flex items-center gap-3 mb-5">
                  <JivLawLogo size={40} />
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      {authTab === 'register'
                        ? t.auth.googleRegisterTitle || 'Daftar dengan Google'
                        : t.auth.googleLoginTitle || 'Masuk dengan Google'}
                    </h2>
                    <p className="text-xs text-sky-200/80">{t.auth.sessionSubtitle}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/10 mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      setError(null);
                      setInfo(null);
                    }}
                    data-testid="google-tab-login"
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                      authTab === 'login' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {t.auth.loginTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('register');
                      setError(null);
                      setInfo(null);
                    }}
                    data-testid="google-tab-register"
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                      authTab === 'register' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {t.auth.registerTab}
                  </button>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-100 space-y-2.5">
                    <div>{error}</div>
                    {googlePopupBlocked && (
                      <div className="pt-1 flex flex-col items-center gap-2">
                        <div ref={googleFallbackBtnRef} className="min-h-[44px] flex items-center justify-center" />
                        {typeof window !== 'undefined' &&
                          (() => {
                            try {
                              return window.self !== window.top;
                            } catch {
                              return true;
                            }
                          })() && (
                            <a
                              href={window.location.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-[11px] font-semibold text-white transition"
                            >
                              {t.auth.openNewTabBtn || 'Buka di Tab Browser Baru'}
                            </a>
                          )}
                      </div>
                    )}
                  </div>
                )}
                {info && (
                  <div className="mb-4 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs text-cyan-100">
                    {info}
                  </div>
                )}

                <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-4 text-center">
                  <p className="text-xs leading-relaxed text-slate-200/90">
                    {authTab === 'register'
                      ? t.auth.googleRegisterHint ||
                        'Pilih akun Google Anda melalui popup Google Identity Services untuk membuat akun JivLaw.'
                      : t.auth.googleSelectAccountHint ||
                        'Pilih akun Google Anda melalui popup Google Identity Services tanpa redirect URL.'}
                  </p>

                  <button
                    type="button"
                    disabled={googleLoading}
                    onClick={handleGoogleGisSignIn}
                    data-testid="google-oauth-submit-btn"
                    data-client-id={GOOGLE_GIS_CLIENT_ID}
                    className="w-full min-h-[60px] px-5 rounded-2xl bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-900 text-base font-bold flex items-center justify-center gap-3 shadow-[0_12px_32px_rgba(56,189,248,0.3)] transition disabled:opacity-60"
                  >
                    <GoogleGlyph className="w-6 h-6 shrink-0" />
                    <span>
                      {googleLoading
                        ? t.auth.googleConnectingBtn || 'Menghubungkan ke Google...'
                        : 'Sign in with Google'}
                    </span>
                  </button>
                </div>

                {authTab === 'register' && (
                  <>
                    <p className="mt-4 px-2 text-center text-xs leading-relaxed text-slate-300">
                      {t.auth.legalAgreePrefix || 'Dengan melanjutkan, Anda menyetujui '}
                      <button
                        type="button"
                        onClick={() => setLegalView('terms')}
                        className="font-semibold text-cyan-300 underline decoration-cyan-400/60 underline-offset-2 hover:text-cyan-200 transition"
                      >
                        {t.auth.legalTermsWord || 'ketentuan'}
                      </button>
                      {t.auth.legalAndWord || ' dan '}
                      <button
                        type="button"
                        onClick={() => setLegalView('privacy')}
                        className="font-semibold text-pink-300 underline decoration-pink-400/60 underline-offset-2 hover:text-pink-200 transition"
                      >
                        {t.auth.legalPrivacyWord || 'kebijakan privasi'}
                      </button>
                      {t.auth.legalSuffix || ' JivLaw.'}
                    </p>

                    <div className="mt-6 border-t border-white/12 pt-4 text-center">
                      <p className="text-xs sm:text-sm text-slate-300">
                        {t.auth.alreadyHaveAccountPrefix || 'Sudah memiliki akun? '}
                        <button
                          type="button"
                          onClick={() => handleSwitchAuthMode('login')}
                          className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-pink-300 hover:brightness-125 underline decoration-cyan-400/50 underline-offset-4 transition"
                        >
                          {t.auth.loginLinkWord || 'Masuk'}
                        </button>
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

        {/* SCREEN 3: HALAMAN KHUSUS WHATSAPP */}
        {method === 'whatsapp' && (
          <div data-testid="auth-whatsapp-view">
            <div className="flex items-center gap-3 mb-5">
              <JivLawLogo size={40} />
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {waFlow === 'register' ? t.auth.whatsappRegisterTitle : t.auth.whatsappTitle}
                </h2>
                <p className="text-xs text-sky-200/80">{t.auth.sessionSubtitle}</p>
              </div>
            </div>

            {waStep === 'phone' && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/10 mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setWaFlow('login');
                    setWaStep('phone');
                    setWaOtpDigits(['', '', '', '', '', '']);
                    setError(null);
                    setInfo(null);
                  }}
                  data-testid="wa-tab-login"
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                    waFlow === 'login' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {t.auth.loginTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWaFlow('register');
                    setWaStep('phone');
                    setWaOtpDigits(['', '', '', '', '', '']);
                    setError(null);
                    setInfo(null);
                  }}
                  data-testid="wa-tab-register"
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                    waFlow === 'register' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {t.auth.registerTab}
                </button>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-100">
                {error}
              </div>
            )}
            {info && (
              <div className="mb-4 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs text-cyan-100">
                {info}
              </div>
            )}

            {waStep === 'phone' ? (
              <form onSubmit={handleSendWaOtp} className="space-y-3.5">
                <div className="block relative" ref={countryPickerRef}>
                  <span className="text-xs font-medium text-slate-200">{t.auth.whatsappCountryLabel}</span>
                  <button
                    type="button"
                    aria-expanded={countryPickerOpen}
                    aria-haspopup="listbox"
                    data-testid="wa-country-picker-trigger"
                    onClick={() => setCountryPickerOpen((open) => !open)}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl bg-slate-900/90 border border-white/15 hover:border-white/30 px-3.5 text-sm text-white flex items-center justify-between gap-2 focus:outline-none focus:border-cyan-400 transition"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg leading-none shrink-0" aria-hidden="true">
                        {activeWaCountry.flag}
                      </span>
                      <span className="truncate font-medium">
                        {getCountryDisplayName(activeWaCountry, language)}
                      </span>
                      <span className="text-xs font-mono font-semibold text-cyan-300 shrink-0" dir="ltr">
                        ({activeWaCountry.prefix})
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        countryPickerOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {countryPickerOpen && (
                    <div
                      role="listbox"
                      aria-label={t.auth.whatsappCountryLabel}
                      className="absolute start-0 end-0 z-30 mt-1.5 rounded-2xl bg-slate-900/95 border border-white/20 shadow-2xl backdrop-blur-xl overflow-hidden"
                    >
                      <div className="p-2 border-b border-white/10 bg-slate-950/60">
                        <div className="relative">
                          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={countrySearchInputRef}
                            type="text"
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder={t.auth.whatsappCountrySearchPlaceholder}
                            className="w-full min-h-[38px] rounded-xl bg-white/10 border border-white/15 ps-9 pe-8 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                          />
                          {countrySearch && (
                            <button
                              type="button"
                              onClick={() => setCountrySearch('')}
                              aria-label={t.common.close}
                              className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="max-h-60 overflow-y-auto py-1">
                        {filteredCountries.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-slate-400">
                            {t.auth.whatsappCountryEmpty}
                          </div>
                        ) : (
                          filteredCountries.map((country) => {
                            const isSelected = country.code === waCountry;
                            return (
                              <button
                                key={country.code}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => {
                                  setWaPhone((prev) =>
                                    formatPhoneInputOnCountrySelect(prev, waCountry, country.code)
                                  );
                                  setWaCountry(country.code);
                                  try {
                                    window.localStorage.setItem(
                                      JIVLAW_WHATSAPP_COUNTRY_STORAGE_KEY,
                                      country.code
                                    );
                                  } catch {
                                    // Ignore storage errors
                                  }
                                  setWaVerificationTicket('');
                                  setError(null);
                                  if (waTimer > 0) setWaTimer(0);
                                  setCountryPickerOpen(false);
                                  setCountrySearch('');
                                  window.setTimeout(() => waPhoneInputRef.current?.focus(), 20);
                                }}
                                className={`w-full px-3.5 py-2.5 text-start text-xs flex items-center justify-between gap-2 transition ${
                                  isSelected
                                    ? 'bg-cyan-500/20 text-white font-semibold'
                                    : 'text-slate-200 hover:bg-white/10'
                                }`}
                              >
                                <span className="flex items-start gap-2.5 min-w-0">
                                  <span className="text-base leading-none shrink-0 mt-0.5" aria-hidden="true">
                                    {country.flag}
                                  </span>
                                  <span className="min-w-0 flex flex-col">
                                    <span className="truncate font-medium">
                                      {getCountryDisplayName(country, language)}
                                    </span>
                                    <span className="font-mono text-[11px] text-cyan-300 leading-tight mt-0.5" dir="ltr">
                                      {country.prefix}
                                    </span>
                                  </span>
                                </span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <label className="block">
                  <span className="text-xs font-medium text-slate-200">{t.auth.whatsappPhoneLabel}</span>
                  <div className="mt-1.5 relative flex items-center">
                    <span
                      className="absolute start-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none"
                      aria-hidden="true"
                    >
                      <WhatsAppGlyph className="w-4 h-4 text-[#25D366]" />
                      <span className="text-sm leading-none">{activeWaCountry.flag}</span>
                    </span>
                    <input
                      ref={waPhoneInputRef}
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      required
                      value={waPhone}
                      onChange={(e) => {
                        setError(null);
                        setWaVerificationTicket('');
                        setWaPhone(normalizePhoneInputWhileTyping(e.target.value, waCountry));
                      }}
                      placeholder={`${activeWaCountry.prefix} ${activeWaCountry.placeholderLocal}`}
                      className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 ps-16 pe-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  data-testid="wa-send-otp-btn"
                  className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(56,189,248,0.28)] transition disabled:opacity-60"
                >
                  <WhatsAppGlyph className="w-5 h-5 shrink-0" />
                  <span>{loading ? t.auth.whatsappSendingOtpBtn : t.auth.whatsappSendOtpBtn}</span>
                </button>
              </form>
            ) : waStep === 'otp' ? (
              <form onSubmit={handleVerifyWaOtp} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-200 mb-2">
                    <span className="font-medium">{t.auth.whatsappOtpLabel}</span>
                    <span className="text-[11px] text-cyan-300">{t.auth.whatsappOtpValidity}</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2" dir="ltr">
                    {waOtpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpBoxRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={digit}
                        onChange={(e) => handleOtpBoxChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpBoxKeyDown(idx, e)}
                        onPaste={handleOtpBoxPaste}
                        aria-label={fmt(t.auth.whatsappOtpBoxAria, { index: idx + 1 })}
                        className="h-12 w-full rounded-xl bg-white/10 border border-white/20 text-center text-lg font-bold font-mono text-white focus:outline-none focus:border-cyan-400 focus:bg-white/15 transition"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setWaStep('phone');
                      setWaOtpDigits(['', '', '', '', '', '']);
                      setError(null);
                      setInfo(null);
                    }}
                    className="text-slate-300 hover:text-white underline py-1"
                  >
                    {t.auth.whatsappChangePhone}
                  </button>

                  {waTimer > 0 ? (
                    <span className="text-slate-400">
                      {fmt(t.auth.whatsappResendTimer, { seconds: waTimer })}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSendWaOtp()}
                      disabled={loading}
                      className="text-cyan-300 font-semibold hover:underline py-1"
                    >
                      {t.auth.whatsappResendBtn}
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  data-testid="wa-verify-otp-btn"
                  className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white shadow-[0_10px_28px_rgba(56,189,248,0.28)] transition disabled:opacity-60"
                >
                  {loading
                    ? t.auth.processing
                    : waFlow === 'register'
                      ? t.auth.whatsappContinueBtn
                      : t.auth.whatsappVerifyLoginBtn}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCompleteWaRegister} className="space-y-3.5">
                <p className="text-xs text-slate-300">{t.auth.whatsappCompleteProfileTitle}</p>
                <label className="block">
                  <span className="text-xs font-medium text-slate-200">{t.auth.displayNameLabel}</span>
                  <div className="mt-1 relative">
                    <User className="w-4 h-4 text-cyan-300 absolute start-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={t.auth.displayNamePlaceholder}
                      className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 ps-10 pe-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-200">{t.auth.usernameLabel}</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t.auth.usernamePlaceholder}
                    className="mt-1 w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  data-testid="wa-complete-register-btn"
                  className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white shadow-[0_10px_28px_rgba(56,189,248,0.28)] transition disabled:opacity-60"
                >
                  {loading ? t.auth.registeringBtn : t.auth.whatsappCreateAccountBtn}
                </button>
              </form>
            )}

            {waFlow === 'register' && (
              <p className="mt-4 px-2 text-center text-xs leading-relaxed text-slate-300">
                {t.auth.legalAgreePrefix || 'Dengan melanjutkan, Anda menyetujui '}
                <button
                  type="button"
                  onClick={() => setLegalView('terms')}
                  className="font-semibold text-cyan-300 underline decoration-cyan-400/60 underline-offset-2 hover:text-cyan-200 transition"
                >
                  {t.auth.legalTermsWord || 'ketentuan'}
                </button>
                {t.auth.legalAndWord || ' dan '}
                <button
                  type="button"
                  onClick={() => setLegalView('privacy')}
                  className="font-semibold text-pink-300 underline decoration-pink-400/60 underline-offset-2 hover:text-pink-200 transition"
                >
                  {t.auth.legalPrivacyWord || 'kebijakan privasi'}
                </button>
                {t.auth.legalSuffix || ' JivLaw.'}
              </p>
            )}

            <div className="mt-6 border-t border-white/12 pt-4 text-center">
              <p className="text-xs sm:text-sm text-slate-300">
                {waFlow === 'register'
                  ? t.auth.alreadyHaveAccountPrefix || 'Sudah memiliki akun? '
                  : t.auth.noAccountPrefix || 'Belum punya akun? '}
                <button
                  type="button"
                  onClick={() => handleSwitchAuthMode(waFlow === 'register' ? 'login' : 'register')}
                  className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-pink-300 hover:brightness-125 underline decoration-cyan-400/50 underline-offset-4 transition"
                >
                  {waFlow === 'register'
                    ? t.auth.loginLinkWord || 'Masuk'
                    : t.auth.signupLinkWord || 'Daftar'}
                </button>
              </p>
            </div>
          </div>
        )}

        {/* SCREEN 4: HALAMAN KHUSUS FACEBOOK */}
        {method === 'facebook' && (
          <div data-testid="auth-facebook-view">
            <div className="flex items-center gap-3 mb-5">
              <JivLawLogo size={40} />
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {authTab === 'register'
                    ? t.auth.facebookRegisterTitle || 'Daftar dengan Facebook'
                    : t.auth.facebookLoginTitle || 'Masuk dengan Facebook'}
                </h2>
                <p className="text-xs text-sky-200/80">{t.auth.sessionSubtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/10 mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setError(null);
                  setInfo(null);
                }}
                data-testid="facebook-tab-login"
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                  authTab === 'login' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:text-white'
                }`}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setError(null);
                  setInfo(null);
                }}
                data-testid="facebook-tab-register"
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                  authTab === 'register' ? 'crystal-btn text-slate-950' : 'text-slate-200 hover:text-white'
                }`}
              >
                {t.auth.registerTab}
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-100 space-y-2">
                <div>{error}</div>
                {fbFallbackUrl && (
                  <a
                    href={fbFallbackUrl}
                    target="_blank"
                    rel="opener"
                    onClick={() => {
                      setFacebookLoading(true);
                      setError(null);
                      setFbFallbackUrl(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1877F2] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#166FE5] transition"
                  >
                    <FacebookGlyph className="w-4 h-4 shrink-0" />
                    <span>{t.auth.facebookContinueBtn}</span>
                  </a>
                )}
              </div>
            )}
            {info && (
              <div className="mb-4 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs text-cyan-100">
                {info}
              </div>
            )}

            <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1877F2]/25 border border-[#1877F2]/50 flex items-center justify-center shrink-0">
                  <FacebookGlyph className="w-5 h-5" />
                </div>
                <p className="text-xs leading-relaxed text-slate-200/90">
                  {authTab === 'register'
                    ? t.auth.facebookRegisterHint ||
                      'Buat akun kreator JivLaw baru menggunakan profil Facebook Anda secara aman.'
                    : t.auth.facebookLoginHint ||
                      'Masuk aman menggunakan akun Facebook yang terhubung ke JivLaw & Supabase Auth.'}
                </p>
              </div>

              <button
                type="button"
                disabled={loading || facebookLoading}
                onClick={handleFacebookOAuth}
                data-testid={authTab === 'register' ? 'facebook-register-btn' : 'facebook-login-btn'}
                className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 via-purple-500 to-pink-500 hover:brightness-110 active:scale-[0.99] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-[0_10px_28px_rgba(56,189,248,0.3)] transition disabled:opacity-60"
              >
                <FacebookGlyph className="w-5 h-5 shrink-0" />
                <span>
                  {facebookLoading
                    ? t.auth.facebookConnectingBtn
                    : authTab === 'register'
                      ? t.auth.facebookRegisterBtn || 'Daftar dengan Facebook'
                      : t.auth.facebookContinueBtn}
                </span>
              </button>
            </div>

            {authTab === 'register' && (
              <>
                <p className="mt-4 px-2 text-center text-xs leading-relaxed text-slate-300">
                  {t.auth.legalAgreePrefix || 'Dengan melanjutkan, Anda menyetujui '}
                  <button
                    type="button"
                    onClick={() => setLegalView('terms')}
                    className="font-semibold text-cyan-300 underline decoration-cyan-400/60 underline-offset-2 hover:text-cyan-200 transition"
                  >
                    {t.auth.legalTermsWord || 'ketentuan'}
                  </button>
                  {t.auth.legalAndWord || ' dan '}
                  <button
                    type="button"
                    onClick={() => setLegalView('privacy')}
                    className="font-semibold text-pink-300 underline decoration-pink-400/60 underline-offset-2 hover:text-pink-200 transition"
                  >
                    {t.auth.legalPrivacyWord || 'kebijakan privasi'}
                  </button>
                  {t.auth.legalSuffix || ' JivLaw.'}
                </p>

                <div className="mt-6 border-t border-white/12 pt-4 text-center">
                  <p className="text-xs sm:text-sm text-slate-300">
                    {t.auth.alreadyHaveAccountPrefix || 'Sudah memiliki akun? '}
                    <button
                      type="button"
                      onClick={() => handleSwitchAuthMode('login')}
                      className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-pink-300 hover:brightness-125 underline decoration-cyan-400/50 underline-offset-4 transition"
                    >
                      {t.auth.loginLinkWord || 'Masuk'}
                    </button>
                  </p>
                </div>
              </>
            )}
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
};

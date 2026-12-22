import type {
  GoogleCredentialResponse,
  GooglePromptMomentNotification,
  GoogleTokenError,
  GoogleTokenResponse,
} from '../types/google-gsi';

export const GOOGLE_GIS_CLIENT_ID =
  '893751392079-di50a66ot5e6rooi3qv51079aq6oueip.apps.googleusercontent.com';

export interface GoogleGisUserProfile {
  sub?: string;
  name: string;
  email: string;
  picture: string;
  idToken?: string;
  accessToken?: string;
}

export type GoogleGisErrorCode =
  | 'GOOGLE_LOGIN_CANCELLED'
  | 'GOOGLE_POPUP_BLOCKED'
  | 'GOOGLE_LOGIN_FAILED';

export interface GoogleOAuthPopupCallbacks {
  onCredential: (credential: string, decoded: GoogleGisUserProfile | null) => void;
  onAccessToken: (accessToken: string) => void;
  onError: (code: GoogleGisErrorCode, message?: string) => void;
}

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let gisLoadPromise: Promise<boolean> | null = null;
let activeCallbacks: GoogleOAuthPopupCallbacks | null = null;

export function isGoogleGisReady(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.google?.accounts?.id) &&
    Boolean(window.google?.accounts?.oauth2)
  );
}

export function ensureGoogleGisLoaded(timeoutMs = 7000): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (isGoogleGisReady()) return Promise.resolve(true);
  if (gisLoadPromise) return gisLoadPromise;

  gisLoadPromise = new Promise<boolean>((resolve) => {
    const started = Date.now();
    let existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`
    );

    if (!existing) {
      existing = document.createElement('script');
      existing.src = GIS_SCRIPT_SRC;
      existing.async = true;
      document.head.appendChild(existing);
    }

    const checkInterval = window.setInterval(() => {
      if (isGoogleGisReady()) {
        window.clearInterval(checkInterval);
        resolve(true);
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        window.clearInterval(checkInterval);
        gisLoadPromise = null;
        resolve(false);
      }
    }, 60);

    existing.addEventListener(
      'error',
      () => {
        window.clearInterval(checkInterval);
        gisLoadPromise = null;
        resolve(false);
      },
      { once: true }
    );
  });

  return gisLoadPromise;
}

export function decodeGoogleIdTokenPayload(idToken: string): GoogleGisUserProfile | null {
  try {
    const parts = idToken.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const payload = JSON.parse(json) as {
      sub?: string;
      name?: string;
      email?: string;
      picture?: string;
    };
    return {
      sub: payload.sub,
      name: payload.name || payload.email?.split('@')[0] || 'Google User',
      email: payload.email || '',
      picture: payload.picture || '',
      idToken,
    };
  } catch {
    return null;
  }
}

export async function fetchGoogleUserInfo(accessToken: string): Promise<GoogleGisUserProfile> {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    throw new Error(`Gagal mengambil profil Google (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as {
    sub?: string;
    name?: string;
    email?: string;
    picture?: string;
  };
  return {
    sub: data.sub,
    name: data.name || data.email?.split('@')[0] || 'Google User',
    email: data.email || '',
    picture: data.picture || '',
    accessToken,
  };
}

export function initializeGoogleIdServices(
  onCredential: (credential: string, decoded: GoogleGisUserProfile | null) => void
): boolean {
  if (typeof window === 'undefined' || !window.google?.accounts?.id) {
    return false;
  }
  window.google.accounts.id.initialize({
    client_id: GOOGLE_GIS_CLIENT_ID,
    callback: (response: GoogleCredentialResponse) => {
      if (response?.credential) {
        onCredential(response.credential, decodeGoogleIdTokenPayload(response.credential));
      }
    },
    ux_mode: 'popup',
    auto_select: false,
    cancel_on_tap_outside: true,
    // Disable FedCM explicitly so iframe contexts without "identity-credentials-get"
    // Permissions-Policy never throw NotAllowedError.
    use_fedcm_for_prompt: false,
    use_fedcm_for_button: false,
    itp_support: true,
  });
  return true;
}

export function promptGoogleIdOneTap(
  onMoment?: (notification: GooglePromptMomentNotification) => void
): boolean {
  if (typeof window === 'undefined' || !window.google?.accounts?.id) {
    return false;
  }
  try {
    window.google.accounts.id.prompt((notification) => {
      onMoment?.(notification);
    });
    return true;
  } catch {
    return false;
  }
}

export function registerGoogleCallbacks(callbacks: GoogleOAuthPopupCallbacks): void {
  activeCallbacks = callbacks;
  if (isGoogleGisReady()) {
    initializeGoogleIdServices((credential, decoded) => {
      activeCallbacks?.onCredential(credential, decoded);
    });
  }
}

/**
 * MUST be invoked synchronously inside a direct user click event handler
 * (never after an `await`) so the browser preserves transient user activation
 * for opening the Google Sign-In popup window.
 */
export function startGoogleOAuthPopup(options: GoogleOAuthPopupCallbacks): void {
  activeCallbacks = options;

  if (typeof window === 'undefined' || !window.google?.accounts) {
    options.onError(
      'GOOGLE_LOGIN_FAILED',
      'Layanan Google Identity Services belum termuat. Silakan coba lagi.'
    );
    return;
  }

  if (window.google.accounts.id) {
    initializeGoogleIdServices((credential, decoded) => {
      activeCallbacks?.onCredential(credential, decoded);
    });
  }

  if (window.google.accounts.oauth2?.initTokenClient) {
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_GIS_CLIENT_ID,
      scope: 'openid email profile',
      ux_mode: 'popup',
      prompt: 'select_account',
      callback: (tokenResponse: GoogleTokenResponse) => {
        const cb = activeCallbacks;
        if (!cb) return;
        if (tokenResponse?.error) {
          const isCancel = /access_denied|user_cancelled|cancel/i.test(
            `${tokenResponse.error} ${tokenResponse.error_description || ''}`
          );
          cb.onError(
            isCancel ? 'GOOGLE_LOGIN_CANCELLED' : 'GOOGLE_LOGIN_FAILED',
            tokenResponse.error_description || tokenResponse.error
          );
          return;
        }
        if (tokenResponse?.access_token) {
          cb.onAccessToken(tokenResponse.access_token);
          return;
        }
        cb.onError('GOOGLE_LOGIN_FAILED', 'Token akses Google tidak diterima.');
      },
      error_callback: (err: GoogleTokenError) => {
        const cb = activeCallbacks;
        if (!cb) return;
        if (err?.type === 'popup_closed') {
          cb.onError('GOOGLE_LOGIN_CANCELLED', 'Jendela login Google ditutup sebelum selesai.');
          return;
        }
        if (err?.type === 'popup_failed_to_open') {
          cb.onError(
            'GOOGLE_POPUP_BLOCKED',
            'Popup login Google diblokir oleh browser atau iframe. Izinkan popup, klik tombol Google resmi di bawah, atau buka di tab baru.'
          );
          return;
        }
        cb.onError('GOOGLE_LOGIN_FAILED', err?.message || 'Gagal membuka login Google.');
      },
    });
    tokenClient.requestAccessToken({ prompt: 'select_account' });
    return;
  }

  // Fallback when only google.accounts.id is available (FedCM disabled above)
  const prompted = promptGoogleIdOneTap((notification) => {
    const cb = activeCallbacks;
    if (!cb) return;
    if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
      cb.onError(
        'GOOGLE_POPUP_BLOCKED',
        'Popup login Google diblokir oleh browser. Gunakan tombol Google resmi di bawah atau izinkan popup.'
      );
    } else if (notification.isDismissedMoment?.()) {
      const reason = notification.getDismissedReason?.() || '';
      if (reason !== 'credential_returned') {
        cb.onError('GOOGLE_LOGIN_CANCELLED');
      }
    }
  });
  if (!prompted) {
    options.onError('GOOGLE_LOGIN_FAILED', 'Google Identity Services tidak tersedia.');
  }
}

export function renderOfficialGoogleButton(
  container: HTMLElement,
  width = 320
): boolean {
  if (typeof window === 'undefined' || !window.google?.accounts?.id) {
    return false;
  }
  try {
    container.innerHTML = '';
    window.google.accounts.id.renderButton(container, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      shape: 'pill',
      logo_alignment: 'left',
      width,
    });
    return true;
  } catch {
    return false;
  }
}

export function revokeGoogleGisSession(emailOrToken?: string): void {
  if (typeof window === 'undefined' || !window.google?.accounts) return;
  try {
    window.google.accounts.id?.disableAutoSelect?.();
    if (emailOrToken && emailOrToken.includes('@')) {
      window.google.accounts.id?.revoke?.(emailOrToken);
    } else if (emailOrToken) {
      window.google.accounts.oauth2?.revoke?.(emailOrToken);
    }
  } catch {
    // Ignore revoke cleanup errors
  }
}

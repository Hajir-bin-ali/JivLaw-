import { getAuthToken } from './api';
import type { WhatsAppCountryCode } from './whatsappPhone';

// Clean up any legacy browser token/OTP keys so secrets never stay in client storage
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem('fonnte_token');
    localStorage.removeItem('FONNTE_TOKEN');
    localStorage.removeItem('jivlaw_env_vars');
    localStorage.removeItem('jivlaw_api_override_state');
    localStorage.removeItem('jivlaw_otp');
    localStorage.removeItem('jivlaw_otp_phone');
    localStorage.removeItem('jivlaw_otp_expires');
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith('jivlaw_api_keys_')) {
        localStorage.removeItem(k);
      }
    }
  }
} catch {
  // Ignore storage access errors
}

export interface SanitizedFonnteRequestDiagnostic {
  timestamp: string;
  flow: 'auth-whatsapp-otp' | 'fonnte-device-check' | 'fonnte-send';
  endpoint: string;
  method: 'POST';
  headers: {
    Authorization: string;
    'Content-Type': string;
  };
  payloadType: 'multipart/form-data' | 'empty';
  payload: {
    target?: string;
    countryCode?: string;
    message?: string;
    messageLength?: number;
  };
}

export interface WhatsAppSendOtpResponse {
  ok: boolean;
  phone: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
  message?: string;
  requestDiagnostic?: SanitizedFonnteRequestDiagnostic;
}

export function logAuthFonnteRequestDiagnostic(
  diagnostic: SanitizedFonnteRequestDiagnostic | undefined,
  authMeta: { mode: 'login' | 'register'; phone: string; status: number }
): void {
  const entry = {
    authFlow: {
      endpoint: '/api/auth/whatsapp/send-otp',
      method: 'POST',
      mode: authMeta.mode,
      targetPhone: authMeta.phone,
      httpStatus: authMeta.status,
    },
    outboundFonnteRequest: diagnostic || {
      endpoint: 'https://api.fonnte.com/send',
      method: 'POST',
      headers: {
        Authorization: '[SERVER_MANAGED_REDACTED]',
        'Content-Type': 'multipart/form-data',
      },
      payloadType: 'multipart/form-data',
      payload: {
        target: authMeta.phone,
        countryCode: '0',
      },
    },
  };
  console.info('[JivLaw Auth Diagnostic] WhatsApp OTP Request Structure:', entry);
}

export interface WhatsAppVerifyOtpResponse {
  ok: boolean;
  verified?: boolean;
  verificationTicket?: string;
  phone?: string;
  token?: string;
  refreshToken?: string;
  user?: import('../types/jivlaw').UserProfile;
}

export interface WhatsAppCompleteRegisterResponse {
  ok: boolean;
  token: string;
  refreshToken?: string;
  user: import('../types/jivlaw').UserProfile;
}

export interface FonnteSendResult {
  ok: boolean;
  detail?: string;
  raw?: unknown;
}

export async function sendWhatsAppOtpViaServer(
  phone: string,
  mode: 'login' | 'register',
  countryCode?: WhatsAppCountryCode,
  language?: string
): Promise<WhatsAppSendOtpResponse> {
  const res = await fetch('/api/auth/whatsapp/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: phone.trim(), mode, countryCode, language }),
  });
  const data = (await res.json().catch(() => ({}))) as Partial<WhatsAppSendOtpResponse> & {
    error?: string;
    retryAfterSeconds?: number;
  };
  logAuthFonnteRequestDiagnostic(data.requestDiagnostic, {
    mode,
    phone: phone.trim(),
    status: res.status,
  });
  if (!res.ok || !data.ok) {
    const err = new Error(data.error || `Gagal mengirim OTP (${res.status}).`) as Error & {
      retryAfterSeconds?: number;
    };
    if (typeof data.retryAfterSeconds === 'number') {
      err.retryAfterSeconds = data.retryAfterSeconds;
    }
    throw err;
  }
  return data as WhatsAppSendOtpResponse;
}

export async function verifyWhatsAppOtpViaServer(
  phone: string,
  otp: string,
  mode: 'login' | 'register',
  countryCode?: WhatsAppCountryCode
): Promise<WhatsAppVerifyOtpResponse> {
  const res = await fetch('/api/auth/whatsapp/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: phone.trim(),
      otp: otp.trim(),
      mode,
      countryCode,
    }),
  });
  const data = (await res.json().catch(() => ({}))) as Partial<WhatsAppVerifyOtpResponse> & {
    error?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Verifikasi OTP gagal (${res.status}).`);
  }
  return data as WhatsAppVerifyOtpResponse;
}

export async function completeWhatsAppRegisterViaServer(payload: {
  phone: string;
  countryCode?: WhatsAppCountryCode;
  verificationTicket: string;
  displayName: string;
  username: string;
}): Promise<WhatsAppCompleteRegisterResponse> {
  const res = await fetch('/api/auth/whatsapp/complete-register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as Partial<WhatsAppCompleteRegisterResponse> & {
    error?: string;
  };
  if (!res.ok || !data.token || !data.user) {
    throw new Error(data.error || `Pendaftaran WhatsApp gagal (${res.status}).`);
  }
  return data as WhatsAppCompleteRegisterResponse;
}

export async function sendFonnteWhatsAppOtp(
  target: string,
  message: string,
  countryCode?: WhatsAppCountryCode
): Promise<FonnteSendResult> {
  const authToken = getAuthToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const proxyRes = await fetch('/api/integrations/fonnte/send', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      target: target.trim(),
      message,
      countryCode,
    }),
  });
  const proxyData = (await proxyRes.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    result?: { detail?: string; reason?: string };
  };
  if (!proxyRes.ok || proxyData.ok === false) {
    throw new Error(proxyData.error || `Pengiriman pesan gagal (${proxyRes.status}).`);
  }
  return {
    ok: true,
    detail: proxyData.result?.detail || 'Pesan WhatsApp berhasil dikirim via Fonnte.',
    raw: proxyData.result,
  };
}

export async function translateCaptionWithDeepL(
  caption: string,
  targetLang = 'EN'
): Promise<string> {
  const cleanCaption = caption.trim();
  if (!cleanCaption) return '';

  const authToken = getAuthToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const proxyRes = await fetch('/api/integrations/deepl/translate', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      text: cleanCaption,
      target_lang: targetLang,
    }),
  });
  const proxyData = (await proxyRes.json().catch(() => ({}))) as {
    ok?: boolean;
    translatedText?: string;
    error?: string;
  };
  if (!proxyRes.ok || !proxyData.translatedText) {
    throw new Error(proxyData.error || `Permintaan gagal (${proxyRes.status})`);
  }
  return proxyData.translatedText;
}

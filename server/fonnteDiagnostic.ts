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

export function sanitizeFonnteAuthHeader(
  token: string,
  source: 'saved' | 'env' | 'manual' | 'none' = 'env'
): string {
  const clean = (token || '').trim();
  if (!clean) {
    return '[MISSING]';
  }
  const suffix = clean.length > 4 ? `••••${clean.slice(-4)}` : '••••';
  return `[REDACTED len=${clean.length} suffix=${suffix} source=${source}]`;
}

export function sanitizeFonnteOtpMessage(message: string): string {
  return message.replace(/\b\d{6}\b/g, '******');
}

export function buildSanitizedFonnteRequestLog(params: {
  flow: 'auth-whatsapp-otp' | 'fonnte-device-check' | 'fonnte-send';
  endpoint: string;
  token: string;
  tokenSource?: 'saved' | 'env' | 'manual' | 'none';
  target?: string;
  countryCode?: string;
  message?: string;
}): SanitizedFonnteRequestDiagnostic {
  const hasPayload = Boolean(params.target || params.message || params.countryCode);
  return {
    timestamp: new Date().toISOString(),
    flow: params.flow,
    endpoint: params.endpoint,
    method: 'POST',
    headers: {
      Authorization: sanitizeFonnteAuthHeader(params.token, params.tokenSource || 'env'),
      'Content-Type': hasPayload
        ? 'multipart/form-data (FormData boundary auto-generated)'
        : 'none',
    },
    payloadType: hasPayload ? 'multipart/form-data' : 'empty',
    payload: hasPayload
      ? {
          ...(params.target ? { target: params.target } : {}),
          ...(params.countryCode ? { countryCode: params.countryCode } : {}),
          ...(params.message
            ? {
                message: sanitizeFonnteOtpMessage(params.message),
                messageLength: params.message.length,
              }
            : {}),
        }
      : {},
  };
}

export function logSanitizedFonnteRequest(params: {
  flow: 'auth-whatsapp-otp' | 'fonnte-device-check' | 'fonnte-send';
  endpoint: string;
  token: string;
  tokenSource?: 'saved' | 'env' | 'manual' | 'none';
  target?: string;
  countryCode?: string;
  message?: string;
}): SanitizedFonnteRequestDiagnostic {
  const diagnostic = buildSanitizedFonnteRequestLog(params);
  console.info('[JivLaw Auth Diagnostic] Outbound Fonnte Request:', JSON.stringify(diagnostic));
  return diagnostic;
}

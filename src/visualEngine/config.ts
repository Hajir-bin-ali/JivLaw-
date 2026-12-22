/**
 * Standalone Local Configuration for JIVLO VISUAL ENGINE 1.0 (Demo 3D)
 *
 * Explicitly decoupled from external Live Streaming CDN / RTMP relays,
 * Payment Gateways (Midtrans, Lemon Squeezy, PayPal), Supabase, and external API keys.
 * The 3D Demo always runs 100% locally in-browser using Three.js, WebGL,
 * GLSL Shaders, and Procedural Web Audio without requiring any Environment Variables.
 */

export const ISOLATED_EXTERNAL_SERVICE_KEYS = {
  liveStreaming: ['VITE_LIVE_RTMP_INGEST_URL', 'LIVE_STREAM_PROVIDER_KEY'] as const,
  paymentGateways: [
    'MIDTRANS_SERVER_KEY',
    'MIDTRANS_CLIENT_KEY',
    'LEMON_SQUEEZY_API_KEY',
    'LEMON_SQUEEZY_WEBHOOK_SECRET',
    'LEMON_SQUEEZY_STORE_ID',
    'LEMON_SQUEEZY_VARIANT_ID',
    'PAYPAL_CLIENT_ID',
    'PAYPAL_CLIENT_SECRET',
    'PAYPAL_WEBHOOK_ID',
  ] as const,
} as const;

export const VISUAL_ENGINE_STANDALONE_CONFIG = {
  engineName: 'JIVLO VISUAL ENGINE 1.0',
  demoRouteId: 'demo-3d',
  standaloneLocalMode: true,
  requiresApiKey: false,
  requiresExternalEnvVars: false,
  requiresAuth: false,
  requiredEnvVars: [] as readonly string[],
  localTechnologies: ['Three.js', 'WebGL', 'GLSL Shaders', 'Web Audio API'] as const,
  externalDependencies: {
    liveStreamingRequired: false,
    paymentGatewayRequired: false,
    streamCdnKeysIgnored: ISOLATED_EXTERNAL_SERVICE_KEYS.liveStreaming,
    paymentGatewayKeysIgnored: ISOLATED_EXTERNAL_SERVICE_KEYS.paymentGateways,
  },
} as const;

export interface VisualEngineDemoRuntimeStatus {
  ready: true;
  standaloneLocalMode: true;
  requiresApiKey: false;
  requiresExternalEnvVars: false;
  requiresAuth: false;
  isolatedFromStreamingAndPayments: true;
  localStackLabel: string;
}

/**
 * Always resolves immediately without checking or requiring environment variables,
 * API keys, payment providers, or live streaming relays.
 */
export function getVisualEngineDemoRuntimeStatus(): VisualEngineDemoRuntimeStatus {
  return {
    ready: true,
    standaloneLocalMode: VISUAL_ENGINE_STANDALONE_CONFIG.standaloneLocalMode,
    requiresApiKey: VISUAL_ENGINE_STANDALONE_CONFIG.requiresApiKey,
    requiresExternalEnvVars: VISUAL_ENGINE_STANDALONE_CONFIG.requiresExternalEnvVars,
    requiresAuth: VISUAL_ENGINE_STANDALONE_CONFIG.requiresAuth,
    isolatedFromStreamingAndPayments: true,
    localStackLabel: 'Mode 3D Mandiri Lokal · Three.js + GLSL + Web Audio',
  };
}

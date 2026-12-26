
export type CameraAccessFailureReason =
  | 'iframe-policy'
  | 'preview-denied'
  | 'permission-denied'
  | 'mic-denied'
  | 'insecure-context'
  | 'hardware-busy'
  | 'device-not-found'
  | 'unsupported'
  | 'unknown';

export interface CameraEnvironmentDiagnostics {
  isEmbeddedIframe: boolean;
  isSecureContext: boolean;
  hasMediaDevices: boolean;
  cameraPolicyAllowed: boolean | null;
  micPolicyAllowed: boolean | null;
  cameraPermission: PermissionState | 'unknown';
  micPermission: PermissionState | 'unknown';
}

export class CameraAccessError extends Error {
  readonly reason: CameraAccessFailureReason;
  readonly diagnostics: CameraEnvironmentDiagnostics;

  constructor(
    reason: CameraAccessFailureReason,
    message: string,
    diagnostics: CameraEnvironmentDiagnostics
  ) {
    super(message);
    this.name = 'CameraAccessError';
    this.reason = reason;
    this.diagnostics = diagnostics;
  }
}

export interface CameraOpenResult {
  stream: MediaStream;
  torchSupported: boolean;
  isLandscapeStream: boolean;
  resolution: { width: number; height: number };
  frameRate: number;
  actualFacingMode: 'user' | 'environment';
  deviceId?: string;
}

export function isEmbeddedIframeContext(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

async function queryPermissionStateSafe(
  name: 'camera' | 'microphone'
): Promise<PermissionState | 'unknown'> {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    return 'unknown';
  }
  try {
    const status = await navigator.permissions.query({ name: name as PermissionName });
    return status.state;
  } catch {
    return 'unknown';
  }
}

function checkFeaturePolicySafe(feature: 'camera' | 'microphone'): boolean | null {
  if (typeof document === 'undefined') return null;
  const doc = document as Document & {
    permissionsPolicy?: { allowsFeature?: (name: string) => boolean };
    featurePolicy?: { allowsFeature?: (name: string) => boolean };
  };
  try {
    if (typeof doc.permissionsPolicy?.allowsFeature === 'function') {
      return doc.permissionsPolicy.allowsFeature(feature);
    }
    if (typeof doc.featurePolicy?.allowsFeature === 'function') {
      return doc.featurePolicy.allowsFeature(feature);
    }
  } catch {
    return null;
  }
  return null;
}

export async function diagnoseCameraEnvironment(): Promise<CameraEnvironmentDiagnostics> {
  const isEmbeddedIframe = isEmbeddedIframeContext();
  const isSecureContext =
    typeof window !== 'undefined' ? window.isSecureContext !== false : true;
  const hasMediaDevices = Boolean(
    typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia
  );
  const cameraPolicyAllowed = checkFeaturePolicySafe('camera');
  const micPolicyAllowed = checkFeaturePolicySafe('microphone');
  const [cameraPermission, micPermission] = await Promise.all([
    queryPermissionStateSafe('camera'),
    queryPermissionStateSafe('microphone'),
  ]);

  return {
    isEmbeddedIframe,
    isSecureContext,
    hasMediaDevices,
    cameraPolicyAllowed,
    micPolicyAllowed,
    cameraPermission,
    micPermission,
  };
}

function classifyCameraError(
  err: unknown,
  diag: CameraEnvironmentDiagnostics,
  wantAudio: boolean
): CameraAccessError {
  if (err instanceof CameraAccessError) {
    return err;
  }

  const errName = (err as { name?: string })?.name || '';
  const rawMsg = ((err as { message?: string })?.message || '').trim();

  if (!diag.isSecureContext) {
    return new CameraAccessError(
      'insecure-context',
      'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.',
      diag
    );
  }

  if (!diag.hasMediaDevices) {
    return new CameraAccessError(
      'unsupported',
      'Browser ini tidak mendukung akses kamera MediaDevices.',
      diag
    );
  }

  if (
    errName === 'SecurityError' ||
    diag.cameraPolicyAllowed === false ||
    (wantAudio && diag.micPolicyAllowed === false) ||
    /permissions?\s*policy|feature\s*policy/i.test(rawMsg)
  ) {
    return new CameraAccessError(
      'iframe-policy',
      'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.',
      diag
    );
  }

  if (
    errName === 'NotAllowedError' ||
    errName === 'PermissionDeniedError' ||
    /permission\s*(denied|dismissed)|not\s*allowed/i.test(rawMsg)
  ) {
    if (wantAudio && diag.cameraPermission === 'granted' && diag.micPermission === 'denied') {
      return new CameraAccessError(
        'mic-denied',
        'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.',
        diag
      );
    }
    if (diag.isEmbeddedIframe) {
      return new CameraAccessError(
        'preview-denied',
        'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.',
        diag
      );
    }
    return new CameraAccessError(
      'permission-denied',
      'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.',
      diag
    );
  }

  if (
    errName === 'NotReadableError' ||
    errName === 'TrackStartError' ||
    errName === 'AbortError'
  ) {
    return new CameraAccessError(
      'hardware-busy',
      'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.',
      diag
    );
  }

  if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
    return new CameraAccessError(
      'device-not-found',
      'Tidak ada perangkat kamera ditemukan.',
      diag
    );
  }

  return new CameraAccessError('unknown', 'Gagal mengakses kamera.', diag);
}

function isDocumentFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return Boolean(
    window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      nav.standalone
  );
}

export async function enterImmersiveFullscreen(targetEl?: HTMLElement | null): Promise<void> {
  if (typeof document === 'undefined' || isStandaloneDisplayMode()) return;
  const el = targetEl || document.documentElement;
  try {
    if (!isDocumentFullscreen() && el.requestFullscreen) {
      await el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
    } else {
      const webkitEl = el as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
      if (!isDocumentFullscreen() && webkitEl.webkitRequestFullscreen) {
        await webkitEl.webkitRequestFullscreen();
      }
    }
  } catch {
    // Some browsers/iframes (e.g. iOS Safari or non-gesture calls) disallow programmatic fullscreen
  }
}

export async function exitImmersiveFullscreen(): Promise<void> {
  if (typeof document === 'undefined') return;
  try {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (doc.fullscreenElement && doc.exitFullscreen) {
      await doc.exitFullscreen();
    } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore when already exited or unsupported
  }
}

/**
 * Engages immersive fullscreen globally from app startup and binds capture listeners
 * so the very first user tap/gesture anywhere in the app locks fullscreen seamlessly
 * (without waiting for the Camera tab). Respects explicit keyboard Escape exit.
 */
export function initGlobalImmersiveFullscreen(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => undefined;
  }

  let dismissedByEsc = false;

  void enterImmersiveFullscreen();

  const tryEnterOnGesture = (ev: Event) => {
    if (dismissedByEsc || isDocumentFullscreen() || isStandaloneDisplayMode()) return;
    if (ev instanceof KeyboardEvent && ev.key === 'Escape') {
      dismissedByEsc = true;
      return;
    }
    void enterImmersiveFullscreen();
  };

  const handleKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      dismissedByEsc = true;
    }
  };

  const handleVisibilityOrFocus = () => {
    if (document.visibilityState === 'visible' && !dismissedByEsc) {
      void enterImmersiveFullscreen();
    }
  };

  const gestureEvents: Array<keyof DocumentEventMap> = ['pointerup', 'touchend', 'click'];
  for (const evt of gestureEvents) {
    document.addEventListener(evt, tryEnterOnGesture, { capture: true, passive: true });
  }
  document.addEventListener('keydown', handleKeyDown, { capture: true, passive: true });
  document.addEventListener('visibilitychange', handleVisibilityOrFocus);

  return () => {
    for (const evt of gestureEvents) {
      document.removeEventListener(evt, tryEnterOnGesture, { capture: true });
    }
    document.removeEventListener('keydown', handleKeyDown, { capture: true });
    document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
  };
}


/**
 * Selects hardware-accelerated real-time codecs first (H.264 / VP8) and places
 * CPU-heavy VP9 last so mobile preview and recording remain stutter-free and in sync.
 */
export function getBestRecorderOptions(targetFps = 30): MediaRecorderOptions {
  const candidates = [
    'video/webm;codecs=h264,opus',
    'video/webm;codecs=avc1.42E01E,opus',
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/webm;codecs=vp9,opus',
  ];
  const mimeType = candidates.find((type) => {
    try {
      return typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type);
    } catch {
      return false;
    }
  });

  const videoBitsPerSecond = targetFps >= 50 ? 4_500_000 : 3_200_000;

  return {
    ...(mimeType ? { mimeType } : {}),
    videoBitsPerSecond,
    audioBitsPerSecond: 128_000,
  };
}




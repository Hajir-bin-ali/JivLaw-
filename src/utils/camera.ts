import { useCallback, useEffect, useRef, useState } from 'react';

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

const verifiedDeviceIdCache: Partial<Record<'user' | 'environment', string>> = {};
const exactFacingUnsupported: Partial<Record<'user' | 'environment', boolean>> = {};

const FRONT_LENS_PATTERN = /\b(front|user|selfie|facetime|depan)\b/i;
const REAR_LENS_PATTERN = /\b(back|rear|environment|world|belakang|main)\b/i;
const SECONDARY_LENS_PATTERN =
  /\b(macro|tele|telephoto|zoom|portrait\s*lens|depth|bokeh|ir|infrared|mono|monochrome|ultra[\s-]*wide|0\.[56]x|2x|3x|5x|10x)\b/i;
const PRIMARY_REAR_HINT = /\b(camera2\s*0|camera\s*0|main|primary|wide|1x)\b/i;
const PRIMARY_FRONT_HINT = /\b(camera2\s*1|camera\s*1|main|primary|wide|1x)\b/i;

async function resolveFacingDeviceId(facing: 'user' | 'environment'): Promise<string | undefined> {
  if (!navigator.mediaDevices?.enumerateDevices) return undefined;
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = devices.filter((d) => d.kind === 'videoinput' && d.deviceId);
    if (videoInputs.length <= 1) return undefined;

    const labeledPrimary = videoInputs.filter((d) =>
      facing === 'user'
        ? FRONT_LENS_PATTERN.test(d.label) && !SECONDARY_LENS_PATTERN.test(d.label)
        : REAR_LENS_PATTERN.test(d.label) && !SECONDARY_LENS_PATTERN.test(d.label)
    );

    if (labeledPrimary.length > 0) {
      const hintRegex = facing === 'environment' ? PRIMARY_REAR_HINT : PRIMARY_FRONT_HINT;
      const mainLens = labeledPrimary.find((d) => hintRegex.test(d.label));
      if (mainLens?.deviceId) return mainLens.deviceId;
      return labeledPrimary[0]?.deviceId;
    }

    const labeledAny = videoInputs.find((d) =>
      facing === 'user' ? FRONT_LENS_PATTERN.test(d.label) : REAR_LENS_PATTERN.test(d.label)
    );
    if (labeledAny?.deviceId) return labeledAny.deviceId;

    // On unlabeled mobile WebViews, index 0 is primary rear wide (camera 0) and index 1 is front selfie (camera 1);
    // never pick videoInputs[length - 1] on multi-cam phones as that selects macro/depth/telephoto lenses.
    return facing === 'environment'
      ? videoInputs[0]?.deviceId
      : (videoInputs[1]?.deviceId ?? videoInputs[0]?.deviceId);
  } catch {
    return undefined;
  }
}

export async function resetVideoTrackZoomToNormal(videoTrack?: MediaStreamTrack | null): Promise<void> {
  if (!videoTrack || typeof videoTrack.applyConstraints !== 'function') return;
  const capabilities = videoTrack.getCapabilities?.() as
    | (MediaTrackCapabilities & {
        zoom?: { min?: number; max?: number; step?: number };
      })
    | undefined;
  if (!capabilities?.zoom) return;
  const minZ = typeof capabilities.zoom.min === 'number' ? capabilities.zoom.min : 1;
  const maxZ = typeof capabilities.zoom.max === 'number' ? capabilities.zoom.max : 1;
  // Lock strictly to true 1.0x normal lens zoom whenever supported by the device lens
  const targetZoom = minZ <= 1 ? Math.min(1, maxZ) : minZ;
  const initialSettings = videoTrack.getSettings?.() as
    | (MediaTrackSettings & { zoom?: number })
    | undefined;
  if (
    typeof initialSettings?.zoom === 'number' &&
    Math.abs(initialSettings.zoom - targetZoom) <= 0.01
  ) {
    return;
  }
  try {
    await videoTrack.applyConstraints({
      advanced: [{ zoom: targetZoom } as MediaTrackConstraintSet],
    });
  } catch {
    // Fallback below if advanced syntax is rejected
  }
  const afterAdvanced = videoTrack.getSettings?.() as
    | (MediaTrackSettings & { zoom?: number })
    | undefined;
  if (
    typeof afterAdvanced?.zoom !== 'number' ||
    Math.abs(afterAdvanced.zoom - targetZoom) > 0.02
  ) {
    try {
      await videoTrack.applyConstraints({
        zoom: targetZoom,
      } as MediaTrackConstraintSet);
    } catch {
      // Ignore if device driver marks zoom read-only
    }
  }
}

/**
 * Opens the device's built-in primary camera at true 1.0x uncropped native FOV
 * without forced aspectRatio cropping, digital zoom, or scaling distortion,
 * preserving proportional framing inside 100vw × 100dvh fullscreen containers.
 */
export async function openClearCameraStream(
  facing: 'user' | 'environment',
  options?: { includeAudio?: boolean; requireAudio?: boolean }
): Promise<CameraOpenResult> {
  const wantAudio = options?.includeAudio !== false || Boolean(options?.requireAudio);
  const requireAudio = Boolean(options?.requireAudio);

  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    const diag = await diagnoseCameraEnvironment();
    throw new CameraAccessError(
      'insecure-context',
      'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.',
      diag
    );
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    const diag = await diagnoseCameraEnvironment();
    throw new CameraAccessError(
      'unsupported',
      'Browser ini tidak mendukung akses kamera MediaDevices.',
      diag
    );
  }

  const audioConstraints: boolean | MediaTrackConstraints = wantAudio
    ? {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      }
    : false;

  const winW = typeof window !== 'undefined' ? Math.max(1, window.innerWidth) : 390;
  const winH = typeof window !== 'undefined' ? Math.max(1, window.innerHeight) : 844;
  const isPortraitViewport = winH >= winW;
  const isMobileDevice =
    typeof navigator !== 'undefined' &&
    (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 0 && Math.min(winW, winH) <= 600));

  // Open camera directly at normal 1.0x wide resolution in a single getUserMedia call (zero restart lag).
  // Never pass narrow aspectRatio (e.g. 0.50) or resizeMode: 'none' which crop the physical sensor.
  const baseVideoTiming: MediaTrackConstraints =
    isPortraitViewport && isMobileDevice
      ? {
          width: { ideal: 720 },
          height: { ideal: 1280 },
          frameRate: { ideal: 30 },
        }
      : {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        };

  type CandidateEntry = {
    constraints: MediaStreamConstraints;
    fromCachedDeviceId?: boolean;
    requestedExactFacing?: boolean;
  };

  const constraintCandidates: CandidateEntry[] = [];
  let cachedId = verifiedDeviceIdCache[facing];

  // Pre-resolve labeled primary 1x wide lens before getUserMedia when permissions already granted
  if (!cachedId && navigator.mediaDevices?.enumerateDevices) {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasReadableLabels = devices.some((d) => d.kind === 'videoinput' && Boolean(d.label));
      if (hasReadableLabels) {
        const primaryId = await resolveFacingDeviceId(facing);
        if (primaryId) {
          cachedId = primaryId;
        }
      }
    } catch {
      // Ignore pre-enumeration failures
    }
  }

  if (cachedId) {
    constraintCandidates.push({
      constraints: {
        video: { deviceId: { exact: cachedId }, ...baseVideoTiming },
        audio: audioConstraints,
      },
      fromCachedDeviceId: true,
    });
  }

  if (!exactFacingUnsupported[facing]) {
    constraintCandidates.push({
      constraints: {
        video: { facingMode: { exact: facing }, ...baseVideoTiming },
        audio: audioConstraints,
      },
      requestedExactFacing: true,
    });
  }

  constraintCandidates.push(
    {
      constraints: {
        video: { facingMode: { ideal: facing }, ...baseVideoTiming },
        audio: audioConstraints,
      },
    },
    {
      constraints: {
        video: { facingMode: { ideal: facing } },
        audio: wantAudio ? true : false,
      },
    }
  );

  // Only allow video-only fallback when audio is NOT strictly required (e.g. Creative Video on mic-less desktop)
  if (!requireAudio) {
    constraintCandidates.push({
      constraints: {
        video: { facingMode: { ideal: facing } },
        audio: false,
      },
    });
  }

  let stream: MediaStream | null = null;
  let lastError: unknown = null;
  let didHardwareBusyRetry = false;
  let probedDeviceId = false;

  for (let i = 0; i < constraintCandidates.length; i += 1) {
    const entry = constraintCandidates[i];
    try {
      stream = await navigator.mediaDevices.getUserMedia(entry.constraints);
      break;
    } catch (err) {
      lastError = err;
      const errName = (err as { name?: string })?.name || '';
      const rawMsg = ((err as { message?: string })?.message || '').trim();

      if (entry.fromCachedDeviceId) {
        delete verifiedDeviceIdCache[facing];
      }

      // Stop immediately on permission or policy denial — never silently drop audio or spam retries
      if (
        errName === 'NotAllowedError' ||
        errName === 'PermissionDeniedError' ||
        errName === 'SecurityError' ||
        /permission\s*(denied|dismissed)|permissions?\s*policy|feature\s*policy/i.test(rawMsg)
      ) {
        break;
      }

      // On Android Camera2 HAL, flipping cameras quickly can momentarily return NotReadableError/AbortError
      // while the previous sensor finishes releasing. Retry the exact same request after a brief settle wait.
      if (!didHardwareBusyRetry && (errName === 'NotReadableError' || errName === 'AbortError')) {
        didHardwareBusyRetry = true;
        await new Promise((r) => window.setTimeout(r, 100));
        try {
          stream = await navigator.mediaDevices.getUserMedia(entry.constraints);
          break;
        } catch (retryErr) {
          lastError = retryErr;
        }
      }

      // If exact facingMode failed (common on certain Android WebViews / multi-cam drivers),
      // remember that and probe the physical deviceId before falling back to ideal/default.
      if (entry.requestedExactFacing && errName === 'OverconstrainedError') {
        exactFacingUnsupported[facing] = true;
      }

      if (!probedDeviceId && (entry.requestedExactFacing || errName === 'OverconstrainedError')) {
        probedDeviceId = true;
        const mappedDeviceId = await resolveFacingDeviceId(facing);
        if (mappedDeviceId && mappedDeviceId !== cachedId) {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { deviceId: { exact: mappedDeviceId }, ...baseVideoTiming },
              audio: audioConstraints,
            });
            verifiedDeviceIdCache[facing] = mappedDeviceId;
            break;
          } catch (devErr) {
            lastError = devErr;
            const devErrName = (devErr as { name?: string })?.name || '';
            if (
              devErrName === 'NotAllowedError' ||
              devErrName === 'PermissionDeniedError' ||
              devErrName === 'SecurityError'
            ) {
              break;
            }
          }
        }
      }
    }
  }

  if (!stream) {
    const diag = await diagnoseCameraEnvironment();
    throw classifyCameraError(lastError, diag, wantAudio);
  }

  if (requireAudio && stream.getAudioTracks().length === 0) {
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // Ignore
      }
    });
    const diag = await diagnoseCameraEnvironment();
    throw new CameraAccessError(
      'mic-denied',
      'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.',
      diag
    );
  }

  // If browser opened a secondary cropped lens (telephoto / 2x / 3x / portrait-crop / macro)
  // on either rear or front camera instead of the primary 1x wide lens, re-open the primary 1x lens.
  const initialVideoTrack = stream.getVideoTracks()[0];
  if (initialVideoTrack && SECONDARY_LENS_PATTERN.test(initialVideoTrack.label || '')) {
    const primaryLensId = await resolveFacingDeviceId(facing);
    const openedDevId = initialVideoTrack.getSettings?.()?.deviceId;
    if (primaryLensId && primaryLensId !== openedDevId) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore
        }
      });
      try {
        const primaryStream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: primaryLensId }, ...baseVideoTiming },
          audio: audioConstraints,
        });
        verifiedDeviceIdCache[facing] = primaryLensId;
        stream = primaryStream;
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, ...baseVideoTiming },
          audio: audioConstraints,
        });
      }
    }
  }

  const videoTrack = stream.getVideoTracks()[0];
  let torchSupported = false;
  let isLandscapeStream = false;
  let width = 0;
  let height = 0;
  let frameRate = 30;
  let actualFacingMode: 'user' | 'environment' = facing;
  let deviceId: string | undefined;

  if (videoTrack) {
    try {
      if ('contentHint' in videoTrack) {
        videoTrack.contentHint = 'motion';
      }
    } catch {
      // Ignore read-only contentHint
    }

    const capabilities = videoTrack.getCapabilities?.() as
      | (MediaTrackCapabilities & {
          width?: { min?: number; max?: number };
          height?: { min?: number; max?: number };
          zoom?: { min?: number; max?: number; step?: number };
          torch?: boolean;
          focusMode?: string[];
          exposureMode?: string[];
          whiteBalanceMode?: string[];
        })
      | undefined;

    torchSupported = Boolean(capabilities?.torch);

    // Ensure hardware zoom is strictly 1.0x (returns immediately with 0ms delay when already 1.0x)
    await resetVideoTrackZoomToNormal(videoTrack);

    const finalSettings = videoTrack.getSettings?.() as
      | (MediaTrackSettings & {
          zoom?: number;
          frameRate?: number;
          focusMode?: string;
          exposureMode?: string;
          whiteBalanceMode?: string;
        })
      | undefined;

    if (finalSettings?.width && finalSettings?.height) {
      width = finalSettings.width;
      height = finalSettings.height;
      isLandscapeStream = finalSettings.width > finalSettings.height;
    }
    if (finalSettings?.frameRate && Number.isFinite(finalSettings.frameRate) && finalSettings.frameRate > 0) {
      frameRate = Math.round(finalSettings.frameRate);
    }
    if (finalSettings?.facingMode === 'user' || finalSettings?.facingMode === 'environment') {
      actualFacingMode = finalSettings.facingMode;
    }
    if (finalSettings?.deviceId) {
      deviceId = finalSettings.deviceId;
      if (finalSettings.facingMode === facing) {
        verifiedDeviceIdCache[facing] = finalSettings.deviceId;
      }
    }

    // Apply continuous 3A non-blockingly so preview renders immediately without waiting on driver calls
    if (typeof videoTrack.applyConstraints === 'function') {
      const threeAConstraint: Record<string, string> = {};
      if (
        Array.isArray(capabilities?.focusMode) &&
        capabilities.focusMode.includes('continuous') &&
        finalSettings?.focusMode !== 'continuous'
      ) {
        threeAConstraint.focusMode = 'continuous';
      }
      if (
        Array.isArray(capabilities?.exposureMode) &&
        capabilities.exposureMode.includes('continuous') &&
        finalSettings?.exposureMode !== 'continuous'
      ) {
        threeAConstraint.exposureMode = 'continuous';
      }
      if (
        Array.isArray(capabilities?.whiteBalanceMode) &&
        capabilities.whiteBalanceMode.includes('continuous') &&
        finalSettings?.whiteBalanceMode !== 'continuous'
      ) {
        threeAConstraint.whiteBalanceMode = 'continuous';
      }
      if (Object.keys(threeAConstraint).length > 0) {
        void videoTrack
          .applyConstraints({ advanced: [threeAConstraint as MediaTrackConstraintSet] })
          .then(() => resetVideoTrackZoomToNormal(videoTrack))
          .catch(() => undefined);
      }
    }
  }

  return {
    stream,
    torchSupported,
    isLandscapeStream,
    resolution: { width, height },
    frameRate,
    actualFacingMode,
    deviceId,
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

/**
 * Shared Creative Video camera lifecycle hook reused by Live Camera so preview,
 * stream acquisition, FPS lock, front/rear switching, and GPU framing behave identically
 * with zero duplicate camera engine logic.
 */
export interface UseStudioCameraOptions {
  enabled: boolean;
  micMuted?: boolean;
  requireAudio?: boolean;
  fallbackError?: string;
  onBeforeStopStream?: () => void;
  onStreamReady?: (result: CameraOpenResult) => void;
}

export function useStudioCamera({
  enabled,
  micMuted = false,
  requireAudio = false,
  fallbackError = 'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.',
  onBeforeStopStream,
  onStreamReady,
}: UseStudioCameraOptions) {
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [actualFacingMode, setActualFacingMode] = useState<'user' | 'environment'>('user');
  const [permissionState, setPermissionState] = useState<'requesting' | 'granted' | 'denied'>('requesting');
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [failureReason, setFailureReason] = useState<CameraAccessFailureReason | null>(null);
  const [diagnostics, setDiagnostics] = useState<CameraEnvironmentDiagnostics | null>(null);
  const [isStreamPlaying, setIsStreamPlaying] = useState(false);
  const [isSwitchingCamera, setIsSwitchingCamera] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [isLandscapeStream, setIsLandscapeStream] = useState(false);
  const [resolution, setResolution] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);
  const streamFpsRef = useRef<number>(30);
  const isSwitchingRef = useRef(false);
  const isManualStopRef = useRef(false);
  const switchSafetyTimerRef = useRef<number | null>(null);
  const micMutedRef = useRef(micMuted);
  const requireAudioRef = useRef(requireAudio);
  const onBeforeStopRef = useRef(onBeforeStopStream);
  const onStreamReadyRef = useRef(onStreamReady);

  micMutedRef.current = micMuted;
  requireAudioRef.current = requireAudio;
  onBeforeStopRef.current = onBeforeStopStream;
  onStreamReadyRef.current = onStreamReady;

  const clearSwitchSafetyTimer = useCallback(() => {
    if (switchSafetyTimerRef.current !== null) {
      window.clearTimeout(switchSafetyTimerRef.current);
      switchSafetyTimerRef.current = null;
    }
  }, []);

  const finishSwitchingIndicator = useCallback(() => {
    clearSwitchSafetyTimer();
    isSwitchingRef.current = false;
    setIsSwitchingCamera(false);
  }, [clearSwitchSafetyTimer]);

  const detachAndStopTracks = useCallback((): boolean => {
    let hadLiveTracks = false;
    isManualStopRef.current = true;
    onBeforeStopRef.current?.();
    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {
        // Ignore
      }
      videoRef.current.srcObject = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        if (track.readyState === 'live') {
          hadLiveTracks = true;
        }
        try {
          track.stop();
        } catch {
          // Ignore
        }
      });
      streamRef.current = null;
    }
    setIsStreamPlaying(false);
    setTorchEnabled(false);
    return hadLiveTracks;
  }, []);

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1;
    detachAndStopTracks();
    finishSwitchingIndicator();
  }, [detachAndStopTracks, finishSwitchingIndicator]);

  const attachStreamToVideo = useCallback(
    (el?: HTMLVideoElement | null) => {
      const vid = el ?? videoRef.current;
      const stream = streamRef.current;
      if (!vid || !stream) return;
      if (vid.srcObject !== stream) {
        vid.srcObject = stream;
      }
      if (vid.readyState >= 2) {
        setIsStreamPlaying(true);
        finishSwitchingIndicator();
      }
      void vid.play().catch(() => undefined);
    },
    [finishSwitchingIndicator]
  );

  const updateAutoFraming = useCallback((vw?: number, vh?: number) => {
    const vid = videoRef.current;
    const width = vw ?? vid?.videoWidth ?? 0;
    const height = vh ?? vid?.videoHeight ?? 0;
    if (!width || !height) return;
    setResolution({ width, height });
    setIsLandscapeStream(width > height);
  }, []);

  const initCamera = useCallback(
    async (facing: 'user' | 'environment'): Promise<CameraOpenResult | null> => {
      // Always stop previous stream synchronously BEFORE requesting the next camera to avoid Android Camera2 conflicts
      const hadLiveTracks = detachAndStopTracks();
      const reqId = ++requestIdRef.current;
      isManualStopRef.current = false;
      if (!isSwitchingRef.current) {
        setPermissionState('requesting');
      }
      setPermissionError(null);
      setFailureReason(null);
      try {
        // Brief 35ms yield only when releasing an active hardware sensor so Camera2 disconnect completes cleanly
        if (hadLiveTracks) {
          await new Promise((r) => window.setTimeout(r, 35));
          if (reqId !== requestIdRef.current) return null;
        }

        const result = await openClearCameraStream(facing, {
          includeAudio: true,
          requireAudio: requireAudioRef.current,
        });
        if (reqId !== requestIdRef.current) {
          result.stream.getTracks().forEach((track) => track.stop());
          return null;
        }
        streamRef.current = result.stream;
        streamFpsRef.current =
          result.frameRate >= 50 ? 60 : Math.max(24, result.frameRate || 30);

        const audioTrack = result.stream.getAudioTracks()[0];
        if (audioTrack) {
          audioTrack.enabled = !micMutedRef.current;
        }

        const videoTrack = result.stream.getVideoTracks()[0];
        if (videoTrack) {
          videoTrack.onended = () => {
            if (isManualStopRef.current || reqId !== requestIdRef.current) return;
            detachAndStopTracks();
            setPermissionState('denied');
            setFailureReason('permission-denied');
            setPermissionError(fallbackError);
          };
        }

        // Attach stream immediately to mounted <video> without waiting for a React render cycle
        const vid = videoRef.current;
        if (vid && vid.srcObject !== result.stream) {
          vid.srcObject = result.stream;
          void vid.play().catch(() => undefined);
        }

        setActualFacingMode(result.actualFacingMode);
        setTorchSupported(result.torchSupported);
        setTorchEnabled(false);
        setIsLandscapeStream(result.isLandscapeStream);
        setResolution(result.resolution);
        setPermissionState('granted');
        setFailureReason(null);
        setDiagnostics(null);
        onStreamReadyRef.current?.(result);

        // Clear switching lock on first playing frame, with a 600ms safety fallback if element is offscreen
        clearSwitchSafetyTimer();
        if (vid && vid.readyState >= 2) {
          setIsStreamPlaying(true);
          finishSwitchingIndicator();
        } else {
          switchSafetyTimerRef.current = window.setTimeout(() => {
            finishSwitchingIndicator();
          }, 600);
        }
        return result;
      } catch (err) {
        if (reqId !== requestIdRef.current) return null;
        const classified =
          err instanceof CameraAccessError
            ? err
            : classifyCameraError(err, await diagnoseCameraEnvironment(), true);
        if (reqId !== requestIdRef.current) return null;
        setPermissionState('denied');
        setFailureReason(classified.reason);
        setDiagnostics(classified.diagnostics);
        finishSwitchingIndicator();
        setPermissionError(classified.message || fallbackError);
        return null;
      }
    },
    [clearSwitchSafetyTimer, detachAndStopTracks, fallbackError, finishSwitchingIndicator]
  );

  useEffect(() => {
    if (!enabled) {
      stopCamera();
      return;
    }
    void initCamera(facingMode);
    return () => {
      requestIdRef.current += 1;
      clearSwitchSafetyTimer();
      detachAndStopTracks();
    };
  }, [enabled, facingMode, initCamera, stopCamera, clearSwitchSafetyTimer, detachAndStopTracks]);

  // If user enabled Camera & Microphone in Android/browser Settings and returns to tab, auto-recover preview
  useEffect(() => {
    if (!enabled || permissionState !== 'denied' || typeof document === 'undefined') return;
    const handleVisibilityReturn = async () => {
      if (document.visibilityState !== 'visible') return;
      const diag = await diagnoseCameraEnvironment();
      const camOk = diag.cameraPermission === 'granted';
      const micOk = !requireAudioRef.current || diag.micPermission === 'granted';
      if (camOk && micOk) {
        void initCamera(facingMode);
      }
    };
    const onVis = () => {
      void handleVisibilityReturn();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [enabled, permissionState, facingMode, initCamera]);

  useEffect(() => {
    const audioTrack = streamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !micMuted;
    }
  }, [micMuted]);

  useEffect(() => {
    if (permissionState === 'granted' && streamRef.current && videoRef.current) {
      attachStreamToVideo(videoRef.current);
    }
  }, [permissionState, attachStreamToVideo]);

  const flipCamera = useCallback(() => {
    if (!enabled || isSwitchingRef.current) return;
    isSwitchingRef.current = true;
    setIsSwitchingCamera(true);
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  }, [enabled]);

  const toggleTorch = useCallback(async (): Promise<boolean> => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return false;
    const next = !torchEnabled;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchEnabled(next);
      return true;
    } catch {
      setTorchSupported(false);
      setTorchEnabled(false);
      return false;
    }
  }, [torchEnabled, torchSupported]);

  const handleVideoLoadedMetadata = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const vid = e.currentTarget;
      updateAutoFraming(vid.videoWidth, vid.videoHeight);
    },
    [updateAutoFraming]
  );

  const markStreamPlaying = useCallback(() => {
    setIsStreamPlaying(true);
    finishSwitchingIndicator();
  }, [finishSwitchingIndicator]);

  return {
    facingMode,
    actualFacingMode,
    setFacingMode,
    flipCamera,
    permissionState,
    permissionError,
    failureReason,
    diagnostics,
    isStreamPlaying,
    isSwitchingCamera,
    torchSupported,
    torchEnabled,
    toggleTorch,
    isLandscapeStream,
    resolution,
    videoRef,
    streamRef,
    streamFpsRef,
    initCamera,
    stopCamera,
    attachStreamToVideo,
    updateAutoFraming,
    handleVideoLoadedMetadata,
    markStreamPlaying,
  };
}


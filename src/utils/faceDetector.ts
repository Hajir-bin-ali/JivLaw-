import {
  FaceLandmarker,
  FilesetResolver,
} from '@mediapipe/tasks-vision';
import type { BeautyFilterId, FaceEffectConfig } from '../types/jivlaw';
import { findBeautyFilter, parseFilterPreset } from '../data/creativeStudio';
import {
  AdaptiveFaceFilter,
  buildFaceFromMediaPipeResult,
  buildPoseMatrixFromEuler,
  mapVideoNormToCanvas,
  projectFaceMotion,
  projectHeadPoint3D,
  resolveMetrics,
  type CanvasFitMode,
  type DetectedFaceBox,
  type DetectedFaceLandmarks,
  type FaceTrackingTelemetry,
  type HeadPoseMatrix,
  type NormPoint,
  type ResolvedFaceMetrics,
  type TrackingState,
  type Vec3,
} from './faceTrackingCore';
import { drawFunnyClownEffect } from './funnyClownRenderer';

export {
  AdaptiveFaceFilter,
  buildFaceFromMediaPipeResult,
  buildPoseMatrixFromEuler,
  mapVideoNormToCanvas,
  projectFaceMotion,
  projectHeadPoint3D,
  resolveMetrics,
  type CanvasFitMode,
  type DetectedFaceBox,
  type DetectedFaceLandmarks,
  type FaceTrackingTelemetry,
  type HeadPoseMatrix,
  type NormPoint,
  type ResolvedFaceMetrics,
  type TrackingState,
  type Vec3,
};

const LOCAL_WASM_URL = '/mediapipe/wasm';
const CDN_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm';
const LOCAL_MODEL_URL = '/mediapipe/models/face_landmarker.task';
const CDN_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let videoLandmarkerPromise: Promise<FaceLandmarker | null> | null = null;
let videoLandmarkerInstance: FaceLandmarker | null = null;
let imageLandmarkerPromise: Promise<FaceLandmarker | null> | null = null;
let imageLandmarkerInstance: FaceLandmarker | null = null;
let mediapipeFailed = false;
let lastVideoInferenceTs = 0;
let mediapipeLogFilterInstalled = false;

function isHarmlessMediaPipeStderr(args: unknown[]): boolean {
  if (!args || args.length === 0) return false;
  const text = args
    .map((a) => (typeof a === 'string' ? a : a instanceof Error ? a.message : ''))
    .join(' ');
  return (
    text.includes('TensorFlow Lite XNNPACK delegate') ||
    text.includes('Created TensorFlow Lite XNNPACK')
  );
}

function installMediaPipeLogFilter(): void {
  if (mediapipeLogFilterInstalled || typeof console === 'undefined') return;
  mediapipeLogFilterInstalled = true;
  const origError = console.error.bind(console);
  const origWarn = console.warn.bind(console);
  const origInfo = console.info.bind(console);
  console.error = (...args: unknown[]) => {
    if (isHarmlessMediaPipeStderr(args)) return;
    origError(...args);
  };
  console.warn = (...args: unknown[]) => {
    if (isHarmlessMediaPipeStderr(args)) return;
    origWarn(...args);
  };
  console.info = (...args: unknown[]) => {
    if (isHarmlessMediaPipeStderr(args)) return;
    origInfo(...args);
  };
}

async function createFaceLandmarkerForMode(
  runningMode: 'VIDEO' | 'IMAGE'
): Promise<FaceLandmarker | null> {
  if (typeof window === 'undefined') return null;
  installMediaPipeLogFilter();

  let fileset: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>> | null = null;
  for (const wasmBase of [LOCAL_WASM_URL, CDN_WASM_URL]) {
    try {
      fileset = await FilesetResolver.forVisionTasks(wasmBase);
      break;
    } catch {
      fileset = null;
    }
  }
  if (!fileset) return null;

  for (const modelPath of [LOCAL_MODEL_URL, CDN_MODEL_URL]) {
    for (const delegate of ['GPU', 'CPU'] as const) {
      try {
        const instance = await FaceLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: modelPath,
            delegate,
          },
          runningMode,
          numFaces: 1,
          minFaceDetectionConfidence: 0.38,
          minFacePresenceConfidence: 0.38,
          minTrackingConfidence: 0.4,
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: true,
        });
        return instance;
      } catch {
        // Try next delegate or model source
      }
    }
  }
  return null;
}

/**
 * Warms up MediaPipe Face Landmarker in background so camera tracking locks immediately.
 */
export function preloadFaceLandmarker(): void {
  if (typeof window === 'undefined' || mediapipeFailed || videoLandmarkerPromise) return;
  videoLandmarkerPromise = createFaceLandmarkerForMode('VIDEO')
    .then((inst) => {
      videoLandmarkerInstance = inst;
      if (!inst) mediapipeFailed = true;
      return inst;
    })
    .catch(() => {
      mediapipeFailed = true;
      return null;
    });
}

function getImageLandmarkerAsync(): Promise<FaceLandmarker | null> {
  if (imageLandmarkerInstance) return Promise.resolve(imageLandmarkerInstance);
  if (mediapipeFailed) return Promise.resolve(null);
  if (!imageLandmarkerPromise) {
    imageLandmarkerPromise = createFaceLandmarkerForMode('IMAGE')
      .then((inst) => {
        imageLandmarkerInstance = inst;
        return inst;
      })
      .catch(() => null);
  }
  return imageLandmarkerPromise;
}

interface NativeFaceDetectorInstance {
  detect(image: CanvasImageSource): Promise<
    Array<{
      boundingBox?: { x: number; y: number; width: number; height: number };
    }>
  >;
}

let nativeDetectorInstance: NativeFaceDetectorInstance | null | undefined;

function getNativeFaceDetector(): NativeFaceDetectorInstance | null {
  if (nativeDetectorInstance !== undefined) return nativeDetectorInstance;
  if (typeof window === 'undefined') {
    nativeDetectorInstance = null;
    return null;
  }
  const Ctor = (
    window as unknown as {
      FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => NativeFaceDetectorInstance;
    }
  ).FaceDetector;
  if (typeof Ctor === 'function') {
    try {
      nativeDetectorInstance = new Ctor({ fastMode: true, maxDetectedFaces: 1 });
      return nativeDetectorInstance;
    } catch {
      nativeDetectorInstance = null;
      return null;
    }
  }
  nativeDetectorInstance = null;
  return null;
}

/**
 * Real-time Face Landmark Tracker backed by MediaPipe Face Landmarker (478 3D landmarks)
 * featuring Dual-Band One-Euro adaptive smoothing, 60fps stateless velocity prediction,
 * momentary occlusion continuation & outlier protection, low-light boost, and Android GPU/CPU budgeting.
 */
export class LightweightFaceTracker {
  private probeCanvas: HTMLCanvasElement | null = null;
  private probeCtx: CanvasRenderingContext2D | null = null;
  private boostCanvas: HTMLCanvasElement | null = null;
  private boostCtx: CanvasRenderingContext2D | null = null;
  private lumaCanvas: HTMLCanvasElement | null = null;
  private lumaCtx: CanvasRenderingContext2D | null = null;

  private readonly filter = new AdaptiveFaceFilter();
  private nativeBusy = false;
  private imageInferenceBusy = false;
  private cachedImageKey = '';
  private cachedImageFace: DetectedFaceBox | null = null;

  private lastDetectMs = 0;
  private lastBoostProbeMs = 0;
  private avgInferMs = 10;
  private lastTargetAspect = 0;
  private lastFitMode: CanvasFitMode = 'cover';
  private lastVideoEl: HTMLVideoElement | null = null;
  private lastVideoTime = -1;

  constructor() {
    preloadFaceLandmarker();
  }

  private ensureProbeCanvas() {
    if (this.probeCanvas && this.probeCtx) return;
    if (typeof document === 'undefined') return;
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 128;
    this.probeCanvas = c;
    this.probeCtx = c.getContext('2d', { willReadFrequently: true });
  }

  private ensureBoostCanvas(srcW: number, srcH: number): {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
  } | null {
    if (typeof document === 'undefined') return null;
    const maxW = 320;
    const scale = srcW > maxW ? maxW / srcW : 1;
    const w = Math.max(64, Math.round(srcW * scale));
    const h = Math.max(64, Math.round(srcH * scale));
    if (!this.boostCanvas) {
      this.boostCanvas = document.createElement('canvas');
      this.boostCtx = this.boostCanvas.getContext('2d', { willReadFrequently: true });
    }
    if (this.boostCanvas.width !== w || this.boostCanvas.height !== h) {
      this.boostCanvas.width = w;
      this.boostCanvas.height = h;
    }
    return this.boostCtx ? { canvas: this.boostCanvas, ctx: this.boostCtx } : null;
  }

  private drawBoostedFrame(
    boost: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D },
    source: CanvasImageSource,
    meanLuma: number
  ): void {
    const { canvas, ctx } = boost;
    const isDark = meanLuma < 115;
    const hasFilter = typeof ctx.filter === 'string';
    if (hasFilter) {
      ctx.save();
      ctx.filter = isDark
        ? 'brightness(1.65) contrast(1.26) saturate(0.95)'
        : 'brightness(0.84) contrast(1.28)';
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      return;
    }
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;
    const gamma = isDark ? 0.58 : 1.24;
    const contrast = 1.22;
    const lut = new Uint8ClampedArray(256);
    for (let i = 0; i < 256; i++) {
      const n = Math.pow(i / 255, gamma);
      lut[i] = Math.round(((n - 0.5) * contrast + 0.5) * 255);
    }
    for (let i = 0; i < d.length; i += 4) {
      d[i] = lut[d[i]];
      d[i + 1] = lut[d[i + 1]];
      d[i + 2] = lut[d[i + 2]];
    }
    ctx.putImageData(img, 0, 0);
  }

  private sampleLightingStats(source: CanvasImageSource): { meanLuma: number; contrast: number } {
    if (typeof document === 'undefined') return { meanLuma: 128, contrast: 45 };
    if (!this.lumaCanvas) {
      this.lumaCanvas = document.createElement('canvas');
      this.lumaCanvas.width = 40;
      this.lumaCanvas.height = 40;
      this.lumaCtx = this.lumaCanvas.getContext('2d', { willReadFrequently: true });
    }
    if (!this.lumaCtx || !this.lumaCanvas) return { meanLuma: 128, contrast: 45 };
    this.lumaCtx.drawImage(source, 0, 0, 40, 40);
    const data = this.lumaCtx.getImageData(0, 0, 40, 40).data;
    let sum = 0;
    let sumSq = 0;
    const n = 40 * 40;
    for (let i = 0; i < data.length; i += 4) {
      const y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      sum += y;
      sumSq += y * y;
    }
    const mean = sum / n;
    const variance = Math.max(0, sumSq / n - mean * mean);
    return { meanLuma: mean, contrast: Math.sqrt(variance) };
  }

  public getCurrentBox(): DetectedFaceBox | null {
    return this.filter.getCurrentFace();
  }

  public getTrackingTelemetry(): FaceTrackingTelemetry {
    return this.filter.getTelemetry();
  }

  public reset(): void {
    this.filter.reset();
    this.lastDetectMs = 0;
    this.lastBoostProbeMs = 0;
    this.cachedImageKey = '';
    this.cachedImageFace = null;
    this.lastVideoEl = null;
    this.lastVideoTime = -1;
  }

  /**
   * Warms up MediaPipe Video Landmarker once on a live video element so toggling effects locks on frame 1.
   */
  public warmup(source: HTMLVideoElement): void {
    preloadFaceLandmarker();
    if (!videoLandmarkerInstance || source.readyState < 2 || source.videoWidth <= 0) return;
    try {
      const ts = Math.max(lastVideoInferenceTs + 1, Math.round(performance.now()));
      lastVideoInferenceTs = ts;
      videoLandmarkerInstance.detectForVideo(source, ts);
    } catch {
      // Ignore silent warmup errors
    }
  }

  private getAdaptiveMinIntervalMs(requestedMinMs: number): number {
    if (requestedMinMs <= 0) return 0;
    if (this.avgInferMs <= 16) return requestedMinMs;
    return Math.min(33, Math.max(requestedMinMs, Math.round(this.avgInferMs * 1.15)));
  }

  private updateAdaptiveSmoothing(
    raw: DetectedFaceBox,
    nowMs: number,
    snapOnAspectChange = false
  ): DetectedFaceBox {
    return this.filter.updateDetection(raw, nowMs, snapOnAspectChange);
  }

  private predictBetweenInferenceTicks(nowMs: number): DetectedFaceBox | null {
    return this.filter.predictBetweenTicks(nowMs);
  }

  private handleNoFaceDetected(nowMs: number): DetectedFaceBox | null {
    return this.filter.handleMissingDetection(nowMs);
  }

  /**
   * Detects real-time facial landmarks and maps them directly into target canvas coordinates
   * matching object-cover/contain scaling + horizontal camera mirroring.
   */
  public detectFromSource(
    source: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    mirrorX = false,
    minIntervalMs = 30,
    targetW = 720,
    targetH = 1280,
    fitMode: CanvasFitMode = 'cover'
  ): DetectedFaceBox | null {
    const now = performance.now();
    const isVideo = typeof HTMLVideoElement !== 'undefined' && source instanceof HTMLVideoElement;
    const isImg = typeof HTMLImageElement !== 'undefined' && source instanceof HTMLImageElement;
    const srcW = isVideo
      ? source.videoWidth
      : isImg
      ? source.naturalWidth || source.width
      : source.width;
    const srcH = isVideo
      ? source.videoHeight
      : isImg
      ? source.naturalHeight || source.height
      : source.height;
    if (!srcW || !srcH) {
      return this.handleNoFaceDetected(now);
    }

    const safeTargetW = Math.max(16, targetW);
    const safeTargetH = Math.max(16, targetH);
    const targetAspect = safeTargetW / safeTargetH;
    const aspectChanged =
      this.lastTargetAspect > 0 && Math.abs(targetAspect - this.lastTargetAspect) > 0.025;
    const fitChanged = fitMode !== this.lastFitMode;
    const sourceChanged = isVideo && this.lastVideoEl !== source;
    const snapOnChange = aspectChanged || fitChanged || sourceChanged;
    this.lastTargetAspect = targetAspect;
    this.lastFitMode = fitMode;

    // 1. Primary path: MediaPipe Face Landmarker on <video> (478 real-time landmarks + 3D head pose)
    if (isVideo) {
      preloadFaceLandmarker();
      if (videoLandmarkerInstance && source.readyState >= 2) {
        // Avoid redundant GPU/CPU inference when paused on the exact same video timestamp
        if (
          !snapOnChange &&
          source.paused &&
          this.lastVideoEl === source &&
          this.lastVideoTime >= 0 &&
          Math.abs(source.currentTime - this.lastVideoTime) < 0.001 &&
          this.getCurrentBox()
        ) {
          return this.getCurrentBox();
        }
        const effectiveInterval = this.getAdaptiveMinIntervalMs(minIntervalMs);
        if (effectiveInterval > 0 && now - this.lastDetectMs < effectiveInterval && !snapOnChange) {
          return this.predictBetweenInferenceTicks(now);
        }
        this.lastDetectMs = now;
        this.lastVideoEl = source;
        this.lastVideoTime = source.currentTime;
        try {
          const t0 = performance.now();
          const ts = Math.max(lastVideoInferenceTs + 1, Math.round(now));
          lastVideoInferenceTs = ts;
          let result = videoLandmarkerInstance.detectForVideo(source, ts);

          // Adaptive low-light / severe backlight recovery when raw frame misses detection
          if ((!result?.faceLandmarks || result.faceLandmarks.length === 0) && now - this.lastBoostProbeMs >= 160) {
            this.lastBoostProbeMs = now;
            const stats = this.sampleLightingStats(source);
            if (stats.meanLuma < 104 || stats.meanLuma > 210 || stats.contrast < 32) {
              const boost = this.ensureBoostCanvas(srcW, srcH);
              if (boost) {
                this.drawBoostedFrame(boost, source, stats.meanLuma);
                const tsBoost = Math.max(lastVideoInferenceTs + 1, Math.round(performance.now()));
                lastVideoInferenceTs = tsBoost;
                result = videoLandmarkerInstance.detectForVideo(boost.canvas, tsBoost);
              }
            }
          }

          const inferDur = performance.now() - t0;
          if (inferDur > 0 && inferDur < 200) {
            this.avgInferMs = this.avgInferMs * 0.8 + inferDur * 0.2;
            this.filter.recordInferenceMs(inferDur);
          }

          const box = buildFaceFromMediaPipeResult(
            result,
            srcW,
            srcH,
            safeTargetW,
            safeTargetH,
            mirrorX,
            fitMode
          );
          if (box) {
            return this.updateAdaptiveSmoothing(box, now, snapOnChange);
          }
          return this.handleNoFaceDetected(now);
        } catch {
          return this.predictBetweenInferenceTicks(now);
        }
      }
      if (!mediapipeFailed) {
        return this.getCurrentBox();
      }
    } else {
      // Static Image / Canvas path (used by template photos & photo exports)
      const imgKey = `${isImg ? source.src : 'canvas'}:${srcW}x${srcH}:${mirrorX}:${safeTargetW}x${safeTargetH}:${fitMode}`;
      if (this.cachedImageKey === imgKey && this.cachedImageFace) {
        return this.cachedImageFace;
      }
      if (!mediapipeFailed && !this.imageInferenceBusy) {
        this.imageInferenceBusy = true;
        void getImageLandmarkerAsync()
          .then((inst) => {
            if (!inst) return;
            let res = inst.detect(source);
            if (!res?.faceLandmarks || res.faceLandmarks.length === 0) {
              const boost = this.ensureBoostCanvas(srcW, srcH);
              if (boost) {
                const stats = this.sampleLightingStats(source);
                this.drawBoostedFrame(boost, source, stats.meanLuma);
                res = inst.detect(boost.canvas);
              }
            }
            const box = buildFaceFromMediaPipeResult(
              res,
              srcW,
              srcH,
              safeTargetW,
              safeTargetH,
              mirrorX,
              fitMode
            );
            this.cachedImageKey = imgKey;
            this.cachedImageFace = box;
            if (box) {
              this.updateAdaptiveSmoothing(box, performance.now(), true);
            }
          })
          .catch(() => undefined)
          .finally(() => {
            this.imageInferenceBusy = false;
          });
      }
      if (imageLandmarkerInstance) {
        try {
          let res = imageLandmarkerInstance.detect(source);
          if (!res?.faceLandmarks || res.faceLandmarks.length === 0) {
            const boost = this.ensureBoostCanvas(srcW, srcH);
            if (boost) {
              const stats = this.sampleLightingStats(source);
              this.drawBoostedFrame(boost, source, stats.meanLuma);
              res = imageLandmarkerInstance.detect(boost.canvas);
            }
          }
          const box = buildFaceFromMediaPipeResult(
            res,
            srcW,
            srcH,
            safeTargetW,
            safeTargetH,
            mirrorX,
            fitMode
          );
          this.cachedImageKey = imgKey;
          this.cachedImageFace = box;
          if (box) {
            return this.updateAdaptiveSmoothing(box, now, true);
          }
          return null;
        } catch {
          // Continue to fallback below
        }
      }
    }

    // 2. Fallback path ONLY when MediaPipe cannot load in the environment
    if (now - this.lastDetectMs < Math.max(minIntervalMs, 80) && this.getCurrentBox() && !snapOnChange) {
      return this.predictBetweenInferenceTicks(now);
    }
    this.lastDetectMs = now;

    this.ensureProbeCanvas();
    const c = this.probeCanvas;
    const ctx = this.probeCtx;
    if (!c || !ctx) return this.handleNoFaceDetected(now);

    ctx.save();
    ctx.clearRect(0, 0, c.width, c.height);
    if (mirrorX) {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    const scale =
      fitMode === 'contain'
        ? Math.min(c.width / srcW, c.height / srcH)
        : Math.max(c.width / srcW, c.height / srcH);
    const dw = srcW * scale;
    const dh = srcH * scale;
    ctx.drawImage(source, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    ctx.restore();

    const nativeDet = getNativeFaceDetector();
    if (nativeDet && !this.nativeBusy) {
      this.nativeBusy = true;
      void nativeDet
        .detect(c)
        .then((faces) => {
          if (Array.isArray(faces) && faces.length > 0 && faces[0]?.boundingBox) {
            const b = faces[0].boundingBox;
            const norm: DetectedFaceBox = {
              x: Math.max(0.02, Math.min(0.85, b.x / c.width)),
              y: Math.max(0.02, Math.min(0.85, b.y / c.height)),
              width: Math.max(0.08, Math.min(0.85, b.width / c.width)),
              height: Math.max(0.1, Math.min(0.88, b.height / c.height)),
              confidence: 0.92,
              source: 'native',
              faceDetected: true,
              renderOpacity: 1,
              rollRad: 0,
              yawRad: 0,
              pitchRad: 0,
            };
            this.updateAdaptiveSmoothing(norm, performance.now(), snapOnChange);
          } else {
            this.handleNoFaceDetected(performance.now());
          }
        })
        .catch(() => undefined)
        .finally(() => {
          this.nativeBusy = false;
        });
      if (this.getCurrentBox()?.source === 'native') {
        return this.predictBetweenInferenceTicks(now);
      }
    }

    // Strict YCbCr density fallback supporting diverse dark-to-fair skin tones
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const data = imgData.data;
    const W = c.width;
    const H = c.height;
    const gridW = 14;
    const gridH = 18;
    const cellW = W / gridW;
    const cellH = H / gridH;
    const cellHits = new Float32Array(gridW * gridH);

    for (let y = 4; y < H - 8; y++) {
      const gy = Math.min(gridH - 1, Math.floor(y / cellH));
      for (let x = 4; x < W - 4; x++) {
        const idx = (y * W + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        if (luma < 18 || luma > 248) continue;
        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        if (cb >= 74 && cb <= 132 && cr >= 129 && cr <= 182) {
          const gx = Math.min(gridW - 1, Math.floor(x / cellW));
          cellHits[gy * gridW + gx] += y < H * 0.68 ? 1.2 : 0.7;
        }
      }
    }

    let bestScore = 0;
    let bestGx = 4;
    let bestGy = 3;
    const winW = 5;
    const winH = 6;
    for (let gy = 0; gy <= gridH - winH; gy++) {
      for (let gx = 0; gx <= gridW - winW; gx++) {
        let sum = 0;
        for (let dy = 0; dy < winH; dy++) {
          for (let dx = 0; dx < winW; dx++) {
            sum += cellHits[(gy + dy) * gridW + (gx + dx)];
          }
        }
        if (sum > bestScore) {
          bestScore = sum;
          bestGx = gx;
          bestGy = gy;
        }
      }
    }

    const pixelsPerCell = cellW * cellH;
    const density = bestScore / (winW * winH * pixelsPerCell);

    if (density >= 0.22) {
      let wSum = 0;
      let cxSum = 0;
      let cySum = 0;
      for (let dy = 0; dy < winH; dy++) {
        for (let dx = 0; dx < winW; dx++) {
          const val = cellHits[(bestGy + dy) * gridW + (bestGx + dx)];
          if (val > 0) {
            wSum += val;
            cxSum += ((bestGx + dx + 0.5) / gridW) * val;
            cySum += ((bestGy + dy + 0.5) / gridH) * val;
          }
        }
      }
      const cxN = wSum > 0 ? cxSum / wSum : (bestGx + winW / 2) / gridW;
      const cyN = wSum > 0 ? cySum / wSum : (bestGy + winH / 2) / gridH;
      const boxW = Math.max(0.24, Math.min(0.62, 0.34 + density * 0.24));
      const boxH = Math.min(0.7, boxW * 1.28);

      return this.updateAdaptiveSmoothing(
        {
          x: Math.max(0.05, Math.min(0.95 - boxW, cxN - boxW / 2)),
          y: Math.max(0.05, Math.min(0.95 - boxH, cyN - boxH / 2)),
          width: boxW,
          height: boxH,
          confidence: Math.min(0.85, density * 1.3),
          source: 'ycbcr',
          faceDetected: true,
          renderOpacity: 1,
          rollRad: 0,
          yawRad: 0,
          pitchRad: 0,
        },
        now,
        snapOnChange
      );
    }

    return this.handleNoFaceDetected(now);
  }
}



let skinSmoothCanvas: HTMLCanvasElement | null = null;
let skinSmoothCtx: CanvasRenderingContext2D | null = null;

function getSkinSmoothBuffer(
  targetCtx: CanvasRenderingContext2D,
  w: number,
  h: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  const safeW = Math.max(32, Math.round(w));
  const safeH = Math.max(32, Math.round(h));
  if (!skinSmoothCanvas) {
    if (typeof document !== 'undefined') {
      skinSmoothCanvas = document.createElement('canvas');
    } else {
      const ownerDoc = (targetCtx.canvas as unknown as { ownerDocument?: Document } | undefined)?.ownerDocument;
      if (ownerDoc?.createElement) {
        skinSmoothCanvas = ownerDoc.createElement('canvas');
      }
    }
    if (!skinSmoothCanvas) return null;
    skinSmoothCtx = skinSmoothCanvas.getContext('2d');
  }
  if (!skinSmoothCtx) return null;
  if (skinSmoothCanvas.width !== safeW || skinSmoothCanvas.height !== safeH) {
    skinSmoothCanvas.width = safeW;
    skinSmoothCanvas.height = safeH;
  }
  skinSmoothCtx.clearRect(0, 0, safeW, safeH);
  return { canvas: skinSmoothCanvas, ctx: skinSmoothCtx };
}

function traceSmoothClosedSpline(ctx: CanvasRenderingContext2D, pts: NormPoint[]): void {
  const n = pts.length;
  if (n < 3) return;
  const midX = (pts[n - 1].x + pts[0].x) * 0.5;
  const midY = (pts[n - 1].y + pts[0].y) * 0.5;
  ctx.moveTo(midX, midY);
  for (let i = 0; i < n; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
  }
  ctx.closePath();
}

function scaleContourAroundCenter(
  pts: NormPoint[],
  center: NormPoint,
  sx: number,
  sy: number
): NormPoint[] {
  return pts.map((p) => ({
    x: center.x + (p.x - center.x) * sx,
    y: center.y + (p.y - center.y) * sy,
  }));
}

function carveCrispFacialApertures(
  bufCtx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics
): void {
  const d = m.unitEyePx;
  bufCtx.save();
  bufCtx.globalCompositeOperation = 'destination-out';

  const eyes: ReadonlyArray<{
    center: NormPoint;
    contour: NormPoint[] | null;
    outer: NormPoint;
    inner: NormPoint;
    top: NormPoint;
    bottom: NormPoint;
  }> = [
    {
      center: m.leftEye,
      contour: m.leftEyeContourPx,
      outer: m.leftEyeOuter,
      inner: m.leftEyeInner,
      top: m.leftEyeTop,
      bottom: m.leftEyeBottom,
    },
    {
      center: m.rightEye,
      contour: m.rightEyeContourPx,
      outer: m.rightEyeOuter,
      inner: m.rightEyeInner,
      top: m.rightEyeTop,
      bottom: m.rightEyeBottom,
    },
  ];

  for (const eye of eyes) {
    if (eye.contour && eye.contour.length >= 8) {
      bufCtx.fillStyle = 'rgba(0,0,0,0.45)';
      bufCtx.beginPath();
      traceSmoothClosedSpline(bufCtx, scaleContourAroundCenter(eye.contour, eye.center, 1.32, 1.55));
      bufCtx.fill();

      bufCtx.fillStyle = 'rgba(0,0,0,1)';
      bufCtx.beginPath();
      traceSmoothClosedSpline(bufCtx, scaleContourAroundCenter(eye.contour, eye.center, 1.08, 1.2));
      bufCtx.fill();
    } else {
      const ew = Math.max(4, Math.hypot(eye.outer.x - eye.inner.x, eye.outer.y - eye.inner.y));
      const eh = Math.max(3, Math.hypot(eye.bottom.x - eye.top.x, eye.bottom.y - eye.top.y));
      bufCtx.fillStyle = 'rgba(0,0,0,1)';
      bufCtx.beginPath();
      bufCtx.ellipse(eye.center.x, eye.center.y, ew * 0.65, eh * 0.85, m.rollRad, 0, Math.PI * 2);
      bufCtx.fill();
    }
  }

  // Keep lips, teeth, and brows crisp rather than blurred
  if (m.outerLipPx && m.outerLipPx.length >= 8) {
    bufCtx.fillStyle = 'rgba(0,0,0,0.55)';
    bufCtx.beginPath();
    traceSmoothClosedSpline(bufCtx, scaleContourAroundCenter(m.outerLipPx, m.mouthCenter, 1.15, 1.18));
    bufCtx.fill();
    bufCtx.fillStyle = 'rgba(0,0,0,1)';
    bufCtx.beginPath();
    traceSmoothClosedSpline(bufCtx, m.outerLipPx);
    bufCtx.fill();
  } else {
    bufCtx.fillStyle = 'rgba(0,0,0,1)';
    bufCtx.beginPath();
    bufCtx.ellipse(
      m.mouthCenter.x,
      m.mouthCenter.y,
      m.mouthWidthPx * 0.56,
      m.mouthHeightPx * 0.68,
      m.rollRad,
      0,
      Math.PI * 2
    );
    bufCtx.fill();
  }

  for (const brow of [m.leftBrow, m.rightBrow]) {
    if (brow.length < 3) continue;
    bufCtx.strokeStyle = 'rgba(0,0,0,0.8)';
    bufCtx.lineCap = 'round';
    bufCtx.lineWidth = Math.max(2, d * 0.14);
    bufCtx.beginPath();
    bufCtx.moveTo(brow[0].x, brow[0].y);
    for (let i = 1; i < brow.length; i++) {
      bufCtx.lineTo(brow[i].x, brow[i].y);
    }
    bufCtx.stroke();
  }
  bufCtx.restore();
}

function clipFaceOvalPath(ctx: CanvasRenderingContext2D, m: ResolvedFaceMetrics): void {
  ctx.beginPath();
  if (m.faceOvalPx && m.faceOvalPx.length >= 12) {
    traceSmoothClosedSpline(ctx, m.faceOvalPx);
  } else {
    ctx.ellipse(m.cx, m.cy + m.fh * 0.04, m.fw * 0.42, m.fh * 0.46, m.rollRad, 0, Math.PI * 2);
  }
  ctx.clip();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawTinyPurpleFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  for (let p = 0; p < 5; p++) {
    const ang = (p * Math.PI * 2) / 5;
    const px = Math.cos(ang) * radius * 0.56;
    const py = Math.sin(ang) * radius * 0.56;
    const g = ctx.createRadialGradient(px, py, 0.5, px, py, radius * 0.55);
    g.addColorStop(0, 'rgba(216, 180, 254, 0.95)');
    g.addColorStop(0.7, 'rgba(147, 51, 234, 0.88)');
    g.addColorStop(1, 'rgba(107, 33, 168, 0.2)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, radius * 0.48, radius * 0.36, ang, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(254, 240, 138, 0.95)';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.5, radius * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const FRECKLE_SEEDS: ReadonlyArray<{ dx: number; dy: number; r: number; a: number }> = [
  { dx: -0.78, dy: 0.04, r: 1.5, a: 0.42 },
  { dx: -0.64, dy: 0.11, r: 1.9, a: 0.48 },
  { dx: -0.52, dy: 0.02, r: 1.4, a: 0.36 },
  { dx: -0.38, dy: 0.07, r: 1.7, a: 0.44 },
  { dx: -0.7, dy: 0.2, r: 1.6, a: 0.38 },
  { dx: -0.54, dy: 0.17, r: 2.0, a: 0.46 },
  { dx: -0.18, dy: -0.02, r: 1.4, a: 0.4 },
  { dx: -0.06, dy: -0.06, r: 1.6, a: 0.45 },
  { dx: 0.04, dy: 0.01, r: 1.3, a: 0.35 },
  { dx: 0.16, dy: -0.05, r: 1.7, a: 0.42 },
  { dx: 0.36, dy: 0.07, r: 1.6, a: 0.42 },
  { dx: 0.52, dy: 0.02, r: 1.5, a: 0.38 },
  { dx: 0.62, dy: 0.14, r: 1.9, a: 0.48 },
  { dx: 0.78, dy: 0.06, r: 1.5, a: 0.4 },
  { dx: 0.68, dy: 0.2, r: 1.6, a: 0.36 },
  { dx: 0.48, dy: 0.19, r: 1.4, a: 0.35 },
  { dx: -0.45, dy: 0.22, r: 1.3, a: 0.33 },
  { dx: 0.26, dy: 0.11, r: 1.4, a: 0.36 },
  { dx: -0.28, dy: 0.14, r: 1.5, a: 0.38 },
  { dx: 0.09, dy: 0.08, r: 1.4, a: 0.34 },
];

/**
 * High-speed bilateral-style skin smoothing pass inside a compact downsampled ROI buffer.
 * Carves out eyes, eyelashes, brows, and lips cleanly so facial details remain 100% crisp
 * while avoiding expensive GPU-stalling ctx.filter blur on Safari / mid-tier Android.
 */
function drawLandmarkSmoothPass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  m: ResolvedFaceMetrics,
  ratio: number,
  alpha: number,
  blurScale: number,
  bright: number,
  videoSource?: HTMLVideoElement | null,
  mirrorVideoSource = false,
  fitMode: CanvasFitMode = 'cover'
): void {
  const pad = Math.max(8, m.unitEyePx * 0.24);
  const roiX = Math.max(0, Math.floor(m.fx - pad));
  const roiY = Math.max(0, Math.floor(m.fy - pad));
  const roiRight = Math.min(width, Math.ceil(m.fx + m.fw + pad));
  const roiBottom = Math.min(height, Math.ceil(m.fy + m.fh + pad));
  const roiW = Math.max(24, roiRight - roiX);
  const roiH = Math.max(24, roiBottom - roiY);

  // Higher blurScale produces softer downsampled skin pore diffusion without CPU filter blur
  const maxLongEdge = Math.max(52, Math.min(136, Math.round(136 - blurScale * 1450)));
  const bufScale = Math.min(1, maxLongEdge / Math.max(roiW, roiH));
  const bufW = Math.max(32, Math.round(roiW * bufScale));
  const bufH = Math.max(32, Math.round(roiH * bufScale));
  const buf = getSkinSmoothBuffer(ctx, bufW, bufH);

  if (videoSource && videoSource.videoWidth > 0 && buf) {
    const bctx = buf.ctx;
    bctx.save();
    bctx.scale(bufScale, bufScale);
    bctx.translate(-roiX, -roiY);
    clipFaceOvalPath(bctx, m);

    const vw = videoSource.videoWidth;
    const vh = videoSource.videoHeight;
    const scale =
      fitMode === 'contain' ? Math.min(width / vw, height / vh) : Math.max(width / vw, height / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    bctx.save();
    if (mirrorVideoSource) {
      bctx.translate(width, 0);
      bctx.scale(-1, 1);
    }
    bctx.drawImage(videoSource, (width - dw) / 2, (height - dh) / 2, dw, dh);
    bctx.restore();

    // Subtle skin brightness lift inside buffer before carving crisp eyes/lips
    if (bright > 1.005) {
      bctx.globalCompositeOperation = 'screen';
      bctx.fillStyle = `rgba(255, 246, 240, ${Math.min(0.24, (bright - 1) * 1.65).toFixed(3)})`;
      bctx.fillRect(roiX, roiY, roiW, roiH);
    }
    bctx.restore();

    bctx.save();
    bctx.scale(bufScale, bufScale);
    bctx.translate(-roiX, -roiY);
    carveCrispFacialApertures(bctx, m);
    bctx.restore();

    ctx.save();
    ctx.globalAlpha = Math.min(0.46, alpha * ratio);
    ctx.drawImage(buf.canvas, 0, 0, bufW, bufH, roiX, roiY, roiW, roiH);
    ctx.restore();
    return;
  }

  ctx.save();
  clipFaceOvalPath(ctx, m);
  if (buf) {
    const bctx = buf.ctx;
    bctx.save();
    bctx.scale(bufScale, bufScale);
    bctx.translate(-roiX, -roiY);
    const smGrad = bctx.createRadialGradient(m.cx, m.cy, m.eyeDistPx * 0.22, m.cx, m.cy, m.fw * 0.56);
    smGrad.addColorStop(0, `rgba(255, 244, 236, ${(alpha * 0.92 * ratio).toFixed(3)})`);
    smGrad.addColorStop(1, 'rgba(255, 244, 236, 0)');
    bctx.fillStyle = smGrad;
    bctx.fillRect(roiX, roiY, roiW, roiH);
    carveCrispFacialApertures(bctx, m);
    bctx.restore();

    ctx.globalCompositeOperation = 'soft-light';
    ctx.drawImage(buf.canvas, 0, 0, bufW, bufH, roiX, roiY, roiW, roiH);
  } else {
    ctx.globalCompositeOperation = 'soft-light';
    const smGrad = ctx.createRadialGradient(m.cx, m.cy, m.eyeDistPx * 0.25, m.cx, m.cy, m.fw * 0.55);
    smGrad.addColorStop(0, `rgba(255, 244, 236, ${(alpha * 0.9 * ratio).toFixed(3)})`);
    smGrad.addColorStop(1, 'rgba(255, 244, 236, 0)');
    ctx.fillStyle = smGrad;
    ctx.fillRect(m.fx - m.fw * 0.1, m.fy - m.fh * 0.1, m.fw * 1.2, m.fh * 1.2);
  }
  ctx.restore();
}

function drawLandmarkLips(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number,
  rgbInner: string,
  rgbOuter: string,
  alpha: number,
  glossAlpha = 0
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  const lipGrad = ctx.createRadialGradient(
    m.mouthCenter.x,
    m.mouthCenter.y,
    Math.max(2, m.mouthHeightPx * 0.18),
    m.mouthCenter.x,
    m.mouthCenter.y,
    Math.max(8, m.mouthWidthPx * 0.64)
  );
  lipGrad.addColorStop(0, `rgba(${rgbInner}, ${(alpha * ratio).toFixed(3)})`);
  lipGrad.addColorStop(0.75, `rgba(${rgbOuter}, ${(alpha * 0.72 * ratio).toFixed(3)})`);
  lipGrad.addColorStop(1, `rgba(${rgbOuter}, 0)`);
  ctx.fillStyle = lipGrad;

  if (m.outerLipPx && m.innerLipPx && m.outerLipPx.length >= 8 && m.innerLipPx.length >= 8) {
    ctx.beginPath();
    traceSmoothClosedSpline(ctx, m.outerLipPx);
    traceSmoothClosedSpline(ctx, m.innerLipPx);
    ctx.fill('evenodd');
  } else {
    ctx.beginPath();
    ctx.ellipse(
      m.mouthCenter.x,
      m.mouthCenter.y,
      m.mouthWidthPx * 0.52,
      m.mouthHeightPx * 0.56,
      m.rollRad,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  if (glossAlpha > 0) {
    ctx.globalCompositeOperation = 'screen';
    const glossX = m.lowerLipBottom.x * 0.56 + m.mouthCenter.x * 0.44;
    const glossY = m.lowerLipBottom.y * 0.56 + m.mouthCenter.y * 0.44;
    const glossW = Math.max(3, m.mouthWidthPx * 0.23 * m.yawScale);
    const glossH = Math.max(1.8, m.unitEyePx * 0.055 * (1 - m.mouthOpenRatio * 0.22));
    const gloss = ctx.createRadialGradient(glossX, glossY, 0.5, glossX, glossY, glossW);
    gloss.addColorStop(0, `rgba(255, 255, 255, ${(glossAlpha * ratio).toFixed(3)})`);
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.ellipse(glossX, glossY, glossW, glossH, m.rollRad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: [number, number, number, number]
): void {
  const [tl, tr, br, bl] = radii.map((r) => Math.max(0, Math.min(r, Math.min(w, h) * 0.5))) as [
    number,
    number,
    number,
    number,
  ];
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function drawLandmarkCheeks(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number,
  rgbInner: string,
  rgbOuter: string,
  alpha: number,
  sizeMult = 0.42
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  // Adapt blush spread softly to face width/jaw ratio
  const faceShapeBoost = Math.max(0.88, Math.min(1.14, 0.96 + (m.jawToForeheadRatio - 0.92) * 0.45));
  const cheekR = Math.max(4, m.unitEyePx * sizeMult * faceShapeBoost);
  const leftDepth = 1 + Math.sin(m.yawRad) * 0.1;
  const rightDepth = 1 - Math.sin(m.yawRad) * 0.1;
  const leftVis = Math.max(0.25, 1 - Math.max(0, -m.yawRad) * 0.58);
  const rightVis = Math.max(0.25, 1 - Math.max(0, m.yawRad) * 0.58);
  const pairs: ReadonlyArray<[NormPoint, number, number]> = [
    [m.leftCheek, leftDepth, leftVis],
    [m.rightCheek, rightDepth, rightVis],
  ];
  for (const [pt, depth, vis] of pairs) {
    const rx = cheekR * m.yawScale * depth;
    const ry = cheekR * 0.72 * depth;
    const effAlpha = alpha * ratio * vis;
    const blush = ctx.createRadialGradient(pt.x, pt.y, Math.max(1, rx * 0.1), pt.x, pt.y, Math.max(rx, ry));
    blush.addColorStop(0, `rgba(${rgbInner}, ${effAlpha.toFixed(3)})`);
    blush.addColorStop(0.62, `rgba(${rgbOuter}, ${(effAlpha * 0.45).toFixed(3)})`);
    blush.addColorStop(1, `rgba(${rgbOuter}, 0)`);
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, rx, ry, m.rollRad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAuroraCrownEffect(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number,
  timeSec: number
): void {
  const headSpan = m.headSpanPx;
  const baseAnchor = projectHeadPoint3D(m, m.foreheadTop, 0, 0.24, 0.04, headSpan);

  // Project true 3D curved tiara arch around frontal skull contour
  const bandPts: Array<[number, number, number]> = [
    [-0.44, 0.0, -0.06],
    [-0.38, 0.24, -0.03],
    [-0.2, 0.12, 0.04],
    [0.0, 0.4, 0.09],
    [0.2, 0.12, 0.04],
    [0.38, 0.24, -0.03],
    [0.44, 0.0, -0.06],
  ];
  const projected = bandPts.map(([lx, ly, lz]) =>
    projectHeadPoint3D(m, baseAnchor, lx, ly, lz, headSpan)
  );
  const midBot = projectHeadPoint3D(m, baseAnchor, 0, -0.07, 0.08, headSpan);

  ctx.save();
  ctx.globalAlpha = Math.min(1, 0.95 * Math.max(0.45, ratio));
  const bandGrad = ctx.createLinearGradient(
    projected[0].x,
    projected[0].y,
    projected[6].x,
    projected[6].y
  );
  bandGrad.addColorStop(0, '#67E8F9');
  bandGrad.addColorStop(0.5, '#FDE68A');
  bandGrad.addColorStop(1, '#F472B6');

  const traceCrownPath = () => {
    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);
    for (let i = 1; i < projected.length; i++) {
      ctx.lineTo(projected[i].x, projected[i].y);
    }
    ctx.quadraticCurveTo(midBot.x, midBot.y, projected[0].x, projected[0].y);
    ctx.closePath();
  };

  // Fast dual-stroke luminous aura (avoids CPU shadowBlur stalls on Android)
  traceCrownPath();
  ctx.fillStyle = 'rgba(103, 232, 249, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.28)';
  ctx.lineWidth = Math.max(3, headSpan * 0.056);
  ctx.lineJoin = 'round';
  ctx.stroke();

  traceCrownPath();
  ctx.strokeStyle = bandGrad;
  ctx.lineWidth = Math.max(1.2, headSpan * 0.022);
  ctx.stroke();

  const peakSpecs: ReadonlyArray<{ idx: number; scale: number; col: string; center?: boolean }> = [
    { idx: 1, scale: 0.042, col: '#67E8F9' },
    { idx: 2, scale: 0.036, col: '#C084FC' },
    { idx: 3, scale: 0.068, col: '#F472B6', center: true },
    { idx: 4, scale: 0.036, col: '#C084FC' },
    { idx: 5, scale: 0.042, col: '#67E8F9' },
  ];
  for (const spec of peakSpecs) {
    const p = projected[spec.idx];
    const pulse = spec.center ? 0.92 + 0.14 * Math.sin(timeSec * 3.6) : 1;
    const r = headSpan * spec.scale * pulse * p.depthFactor;
    const halo = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r * 1.85);
    halo.addColorStop(0, spec.col);
    halo.addColorStop(0.4, 'rgba(255,255,255,0.22)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 1.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(m.rollRad);
    ctx.fillStyle = spec.col;
    drawFourPointStar(ctx, 0, 0, r, r * 0.38);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawCyberGlassesEffect(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  const bridgeCenter = {
    x: ((m.leftEye.x + m.rightEye.x) * 0.5) * 0.72 + m.noseBridgeTop.x * 0.28,
    y: ((m.leftEye.y + m.rightEye.y) * 0.5) * 0.72 + m.noseBridgeTop.y * 0.28,
  };
  const d = m.unitEyePx;
  const lensW = d * 0.74;
  const lensH = d * 0.43;

  // 3D depth foreshortening per lens rim
  const leftDepth = 1 + Math.sin(m.yawRad) * 0.1;
  const rightDepth = 1 - Math.sin(m.yawRad) * 0.1;
  const leftScaleX = Math.max(0.46, m.yawScale * leftDepth);
  const rightScaleX = Math.max(0.46, m.yawScale * rightDepth);
  const halfSep = Math.max(d * 0.28, m.eyeDistPx * 0.5);

  const cosR = Math.cos(-m.rollRad);
  const sinR = Math.sin(-m.rollRad);
  const toLocal = (pt: NormPoint): NormPoint => {
    const dx = pt.x - bridgeCenter.x;
    const dy = pt.y - bridgeCenter.y;
    return {
      x: dx * cosR - dy * sinR,
      y: dx * sinR + dy * cosR,
    };
  };
  const leftTempleLocal = toLocal(m.leftTemple);
  const rightTempleLocal = toLocal(m.rightTemple);

  ctx.save();
  ctx.translate(bridgeCenter.x, bridgeCenter.y);
  ctx.rotate(m.rollRad);
  ctx.globalAlpha = Math.min(1, 0.96 * Math.max(0.5, ratio));

  // Hide occluded far-side temple arm gracefully during steep head turns
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.88)';
  ctx.lineWidth = Math.max(1.2, d * 0.044);
  ctx.lineCap = 'round';
  const leftFrameEdgeX = -halfSep - lensW * 0.5 * leftScaleX;
  const rightFrameEdgeX = halfSep + lensW * 0.5 * rightScaleX;
  const templeTiltY = -lensH * 0.08 + m.pitchRad * d * 0.18;
  ctx.beginPath();
  if (m.yawRad > -0.4 && leftTempleLocal.x < leftFrameEdgeX - d * 0.03) {
    ctx.moveTo(leftFrameEdgeX, -lensH * 0.16);
    ctx.lineTo(leftTempleLocal.x, leftTempleLocal.y + templeTiltY);
  }
  if (m.yawRad < 0.4 && rightTempleLocal.x > rightFrameEdgeX + d * 0.03) {
    ctx.moveTo(rightFrameEdgeX, -lensH * 0.16);
    ctx.lineTo(rightTempleLocal.x, rightTempleLocal.y + templeTiltY);
  }
  ctx.stroke();

  const frameGrad = ctx.createLinearGradient(-halfSep - lensW * 0.5, -lensH, halfSep + lensW * 0.5, lensH);
  frameGrad.addColorStop(0, '#67E8F9');
  frameGrad.addColorStop(0.5, '#A855F7');
  frameGrad.addColorStop(1, '#F472B6');

  const drawSingleLens = (cxLocal: number, sx: number, depth: number) => {
    const w = Math.max(4, lensW * sx);
    const h = Math.max(3, lensH * depth);
    const r = Math.max(2, h * 0.34);
    ctx.save();
    ctx.translate(cxLocal, 0);
    ctx.beginPath();
    traceRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, [r * 0.55, r * 0.55, r, r]);
    const lensFill = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
    lensFill.addColorStop(0, 'rgba(15, 23, 42, 0.62)');
    lensFill.addColorStop(0.55, 'rgba(56, 189, 248, 0.26)');
    lensFill.addColorStop(1, 'rgba(244, 114, 182, 0.34)');
    ctx.fillStyle = lensFill;
    ctx.fill();

    // Dual-stroke outer neon aura (zero shadowBlur)
    ctx.lineWidth = Math.max(2.6, d * 0.095);
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.28)';
    ctx.stroke();

    ctx.lineWidth = Math.max(1.2, d * 0.044);
    ctx.strokeStyle = frameGrad;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = Math.max(0.9, d * 0.022);
    ctx.beginPath();
    ctx.moveTo(-w * 0.28, -h * 0.32);
    ctx.lineTo(-w * 0.05, h * 0.28);
    ctx.stroke();
    ctx.restore();
  };

  drawSingleLens(-halfSep, leftScaleX, leftDepth);
  drawSingleLens(halfSep, rightScaleX, rightDepth);

  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = Math.max(1.2, d * 0.044);
  ctx.beginPath();
  ctx.moveTo(-halfSep + lensW * 0.48 * leftScaleX, -lensH * 0.14);
  ctx.quadraticCurveTo(0, -lensH * 0.34, halfSep - lensW * 0.48 * rightScaleX, -lensH * 0.14);
  ctx.stroke();

  ctx.restore();
}

function drawCatEarsEffect(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  const headSpan = m.headSpanPx;

  ctx.save();
  ctx.globalAlpha = Math.min(1, 0.94 * Math.max(0.5, ratio));

  for (const dir of [-1, 1] as const) {
    // 3D cranial ear roots slightly behind the frontal hairline plane (lz = -0.11)
    const root3D = projectHeadPoint3D(m, m.foreheadTop, dir * 0.34, 0.19, -0.11, headSpan);
    const earW = headSpan * 0.28 * Math.max(0.54, m.yawScale * root3D.depthFactor);
    const earH = headSpan * 0.33 * root3D.depthFactor;

    ctx.save();
    ctx.translate(root3D.x, root3D.y);
    ctx.rotate(m.rollRad + dir * 0.25);

    const outerGrad = ctx.createLinearGradient(0, -earH, 0, earH * 0.1);
    outerGrad.addColorStop(0, '#A855F7');
    outerGrad.addColorStop(1, '#EC4899');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';

    const traceEar = () => {
      ctx.beginPath();
      ctx.moveTo(-earW * 0.5, 0);
      ctx.quadraticCurveTo(-earW * 0.28, -earH * 0.65, 0, -earH);
      ctx.quadraticCurveTo(earW * 0.28, -earH * 0.65, earW * 0.5, 0);
      ctx.closePath();
    };

    traceEar();
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.3)';
    ctx.lineWidth = Math.max(3, headSpan * 0.052);
    ctx.stroke();

    traceEar();
    ctx.strokeStyle = outerGrad;
    ctx.lineWidth = Math.max(1.3, headSpan * 0.022);
    ctx.stroke();

    const innerGrad = ctx.createLinearGradient(0, -earH * 0.72, 0, -earH * 0.08);
    innerGrad.addColorStop(0, '#FBCFE8');
    innerGrad.addColorStop(1, '#F472B6');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.moveTo(-earW * 0.28, -earH * 0.1);
    ctx.quadraticCurveTo(0, -earH * 0.68, earW * 0.28, -earH * 0.1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();

  // 3D-locked nose-tip jewel + perspective-foreshortened whiskers
  ctx.save();
  ctx.globalAlpha = 0.88 * ratio;
  const noseAnchor = projectHeadPoint3D(m, m.noseTipApex, 0, 0, 0.04, m.unitEyePx);
  const noseR = Math.max(2.2, m.unitEyePx * 0.125 * noseAnchor.depthFactor);
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.ellipse(
    noseAnchor.x,
    noseAnchor.y,
    noseR * m.yawScale,
    noseR * 0.72,
    m.rollRad,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.lineWidth = Math.max(0.9, m.unitEyePx * 0.024);
  ctx.lineCap = 'round';
  const whiskerLen = m.unitEyePx * 0.45 * m.yawScale;
  for (const [dir, cheek] of [
    [-1, m.leftCheek],
    [1, m.rightCheek],
  ] as const) {
    ctx.save();
    ctx.translate(cheek.x, cheek.y);
    ctx.rotate(m.rollRad);
    for (const ang of [-0.18, 0, 0.18]) {
      ctx.beginPath();
      ctx.moveTo(dir * m.unitEyePx * 0.04, ang * whiskerLen * 0.35);
      ctx.lineTo(dir * whiskerLen, ang * whiskerLen * 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draws lightweight, landmark-anchored face enhancement & AR tracking overlays onto Canvas2D.
 * When no face is detected (face === null or !face.faceDetected), draws nothing so effects
 * disappear cleanly when the subject moves out of frame.
 */
export function drawFaceEffectsOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  face: DetectedFaceBox | null,
  effects: FaceEffectConfig,
  intensityPercent = 75,
  timeSec = 0,
  videoSourceForSmoothing?: HTMLVideoElement | null,
  mirrorVideoSource = false,
  fitMode: CanvasFitMode = 'cover'
): void {
  if (!face || !face.faceDetected) return;
  const faceOpacity = Math.max(0, Math.min(1, face.renderOpacity ?? 1));
  if (faceOpacity <= 0.01) return;

  const ratio = Math.max(0.05, Math.min(1, (intensityPercent / 100) * faceOpacity));
  const m = resolveMetrics(face, width, height);

  // 1. Soft Lighting: warm studio key light centered cleanly on tracked face
  if (effects.softLighting) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const radius = Math.max(m.headSpanPx * 1.15, m.fh * 0.95);
    const grad = ctx.createRadialGradient(m.cx, m.cy - m.fh * 0.08, radius * 0.06, m.cx, m.cy, radius);
    grad.addColorStop(0, `rgba(255, 248, 238, ${(0.22 * ratio).toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(255, 240, 230, ${(0.1 * ratio).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 2. Face Glow: pearlescent cyan-pink rim halo behind/around facial contour
  if (effects.faceGlow) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const outerR = Math.max(m.headSpanPx * 1.35, m.fh * 1.15);
    const glow = ctx.createRadialGradient(m.cx, m.cy, m.headSpanPx * 0.14, m.cx, m.cy, outerR);
    glow.addColorStop(0, `rgba(240, 249, 255, ${(0.16 * ratio).toFixed(3)})`);
    glow.addColorStop(0.45, `rgba(103, 232, 249, ${(0.13 * ratio).toFixed(3)})`);
    glow.addColorStop(0.75, `rgba(244, 114, 182, ${(0.1 * ratio).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 3. Skin Smoothing with crisp eye/mouth apertures
  if (effects.skinSmoothing) {
    drawLandmarkSmoothPass(
      ctx,
      width,
      height,
      m,
      ratio,
      0.26,
      0.028,
      1.04,
      videoSourceForSmoothing,
      mirrorVideoSource,
      fitMode
    );
  }

  // 4. Natural Makeup Effect anchored to cheek & lip landmarks
  if (effects.naturalMakeup) {
    drawLandmarkCheeks(ctx, m, ratio, '244, 114, 152', '251, 113, 133', 0.36, 0.42);
    drawLandmarkLips(ctx, m, ratio, '236, 72, 128', '244, 114, 152', 0.34, 0.12);
  }

  // 5. Face Tracking AR Effects (funny-clown | aurora-crown | cyber-glasses | cat-ears | starlight-eyes | prism-halo)
  if (effects.faceTracking && effects.faceTracking !== 'none') {
    const arAlphaRatio = Math.max(0.05, Math.min(1, Math.max(0.55, intensityPercent / 100) * faceOpacity));
    if (effects.faceTracking === 'funny-clown') {
      drawFunnyClownEffect(ctx, width, height, m, arAlphaRatio);
    } else if (effects.faceTracking === 'aurora-crown') {
      drawAuroraCrownEffect(ctx, m, arAlphaRatio, timeSec);
    } else if (effects.faceTracking === 'cyber-glasses') {
      drawCyberGlassesEffect(ctx, m, arAlphaRatio);
    } else if (effects.faceTracking === 'cat-ears') {
      drawCatEarsEffect(ctx, m, arAlphaRatio);
    } else if (effects.faceTracking === 'starlight-eyes') {
      ctx.save();
      ctx.globalAlpha = arAlphaRatio;
      ([
        [m.leftEyeOuter, m.leftEye, m.leftEyeOpenRatio, '#67E8F9', 0],
        [m.rightEyeOuter, m.rightEye, m.rightEyeOpenRatio, '#F472B6', 1],
      ] as const).forEach(([outerPt, irisPt, openRatio, col, idx]) => {
        const pulse = 0.85 + 0.25 * Math.sin(timeSec * 4 + idx * 1.4);
        const r = Math.max(2.5, m.unitEyePx * 0.18) * pulse;
        const starX = outerPt.x + (idx === 0 ? -m.unitEyePx * 0.08 * m.yawScale : m.unitEyePx * 0.08 * m.yawScale);
        const starY = outerPt.y;

        const glow = ctx.createRadialGradient(starX, starY, 0.5, starX, starY, r * 1.75);
        glow.addColorStop(0, col);
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(starX, starY, r * 1.75, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(starX, starY);
        ctx.rotate(m.rollRad);
        ctx.fillStyle = col;
        drawFourPointStar(ctx, 0, 0, r, r * 0.34);
        ctx.fill();
        ctx.restore();

        // Catchlight scaled naturally with real eyelid openness (vanishes smoothly during blinks)
        const blinkScale = Math.max(0, Math.min(1, (openRatio - 0.18) / 0.45));
        if (blinkScale > 0.05) {
          const cr = Math.max(1.5, m.unitEyePx * 0.075) * (0.45 + 0.55 * blinkScale);
          ctx.save();
          ctx.globalAlpha = arAlphaRatio * blinkScale;
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          drawFourPointStar(ctx, irisPt.x, irisPt.y, cr, cr * 0.32);
          ctx.fill();
          ctx.restore();
        }
      });
      ctx.restore();
    } else if (effects.faceTracking === 'prism-halo') {
      const headSpan = m.headSpanPx;
      const bob = Math.sin(timeSec * 2.6) * 0.025;
      const haloCenter = projectHeadPoint3D(m, m.foreheadTop, 0, 0.31 + bob, -0.05, headSpan);
      const segments = 24;
      const ringR = 0.44;
      const ringPts: NormPoint[] = [];
      for (let i = 0; i < segments; i++) {
        const ang = (i / segments) * Math.PI * 2;
        const p = projectHeadPoint3D(
          m,
          haloCenter,
          Math.cos(ang) * ringR,
          0,
          Math.sin(ang) * ringR,
          headSpan
        );
        ringPts.push({ x: p.x, y: p.y });
      }

      ctx.save();
      ctx.globalAlpha = arAlphaRatio;
      const leftRing = ringPts[12];
      const rightRing = ringPts[0];
      const haloGrad = ctx.createLinearGradient(leftRing.x, leftRing.y, rightRing.x, rightRing.y);
      haloGrad.addColorStop(0, 'rgba(103, 232, 249, 0.88)');
      haloGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.88)');
      haloGrad.addColorStop(1, 'rgba(244, 114, 182, 0.88)');

      ctx.beginPath();
      traceSmoothClosedSpline(ctx, ringPts);
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.28)';
      ctx.lineWidth = Math.max(3, headSpan * 0.064);
      ctx.stroke();

      ctx.beginPath();
      traceSmoothClosedSpline(ctx, ringPts);
      ctx.strokeStyle = haloGrad;
      ctx.lineWidth = Math.max(1.3, headSpan * 0.024);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * Draws the subtle preset tint glaze onto any Canvas2D (recording, photo capture, export).
 */
export function drawBeautyOverlayTintOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawPreset?: string | null
): void {
  const parsed = parseFilterPreset(rawPreset);
  if (parsed.id === 'none' || parsed.intensity <= 0) return;
  const def = findBeautyFilter(parsed.id);
  const ratio = parsed.intensity / 100;

  ctx.save();
  if (def.artisticAlpha) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, `rgba(6,182,212,${(def.artisticAlpha * ratio).toFixed(3)})`);
    grad.addColorStop(0.48, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(236,72,153,${(def.artisticAlpha * 0.9 * ratio).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
  if (def.fantasyAlpha) {
    const g1 = ctx.createRadialGradient(width * 0.24, height * 0.22, 0, width * 0.24, height * 0.22, width * 0.72);
    g1.addColorStop(0, `rgba(192,132,252,${(def.fantasyAlpha * ratio).toFixed(3)})`);
    g1.addColorStop(1, 'rgba(192,132,252,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const g2 = ctx.createRadialGradient(width * 0.78, height * 0.76, 0, width * 0.78, height * 0.76, width * 0.75);
    g2.addColorStop(0, `rgba(244,114,182,${(def.fantasyAlpha * 0.85 * ratio).toFixed(3)})`);
    g2.addColorStop(1, 'rgba(244,114,182,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);
  }
  if (def.auroraGlowAlpha) {
    const g1 = ctx.createRadialGradient(width * 0.22, height * 0.18, 0, width * 0.22, height * 0.18, width * 0.72);
    g1.addColorStop(0, `rgba(34,211,238,${(def.auroraGlowAlpha * ratio).toFixed(3)})`);
    g1.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const g2 = ctx.createRadialGradient(width * 0.8, height * 0.82, 0, width * 0.8, height * 0.82, width * 0.75);
    g2.addColorStop(0, `rgba(244,114,182,${(def.auroraGlowAlpha * 0.85 * ratio).toFixed(3)})`);
    g2.addColorStop(1, 'rgba(244,114,182,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);
  } else if (def.roseTintAlpha) {
    const g = ctx.createRadialGradient(width * 0.5, height * 0.42, 0, width * 0.5, height * 0.42, width * 0.75);
    g.addColorStop(0, `rgba(244,114,182,${(def.roseTintAlpha * ratio).toFixed(3)})`);
    g.addColorStop(1, 'rgba(244,114,182,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  } else if (def.warmTintAlpha) {
    const g = ctx.createRadialGradient(width * 0.5, height * 0.4, 0, width * 0.5, height * 0.4, width * 0.75);
    g.addColorStop(0, `rgba(251,191,36,${(def.warmTintAlpha * ratio).toFixed(3)})`);
    g.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
  if (def.vignetteAlpha) {
    const v = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      width * 0.35,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75
    );
    v.addColorStop(0, 'rgba(11,22,46,0)');
    v.addColorStop(1, `rgba(11,22,46,${(def.vignetteAlpha * ratio).toFixed(3)})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

/**
 * Renders real-time facial beauty effects for each of the 15 JivLaw presets anchored directly
 * to live facial landmarks (eyes, eyebrows, nose, cheeks, lips, forehead, temples, jawline, face oval).
 * Automatically scales across close/normal/far distances and disappears cleanly when no face is present.
 */
export function drawBeautyPresetOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  face: DetectedFaceBox | null,
  presetId: BeautyFilterId,
  intensityPercent = 75,
  timeSec = 0,
  videoSourceForSmoothing?: HTMLVideoElement | null,
  mirrorVideoSource = false,
  fitMode: CanvasFitMode = 'cover'
): void {
  if (!presetId || presetId === 'none' || intensityPercent <= 0) return;
  if (!face || !face.faceDetected) return;
  const faceOpacity = Math.max(0, Math.min(1, face.renderOpacity ?? 1));
  if (faceOpacity <= 0.01) return;

  const ratio = Math.max(0.05, Math.min(1, (intensityPercent / 100) * faceOpacity));
  const m = resolveMetrics(face, width, height);
  // Use 3D yaw/pitch-corrected inter-ocular scale for proportional adaptive scaling at every distance & angle
  const d = m.unitEyePx;
  const smoothSkin = (a: number, bScale: number, br: number) =>
    drawLandmarkSmoothPass(
      ctx,
      width,
      height,
      m,
      ratio,
      a,
      bScale,
      br,
      videoSourceForSmoothing,
      mirrorVideoSource,
      fitMode
    );

  const drawKeyLight = (r: number, g: number, b: number, alpha: number, radiusMult = 0.95) => {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const radius = Math.max(m.headSpanPx * 1.15, m.fh) * radiusMult;
    const grad = ctx.createRadialGradient(m.cx, m.cy - m.fh * 0.06, radius * 0.05, m.cx, m.cy, radius);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(alpha * ratio).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.42 * ratio).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  };

  const drawEyelids = (
    rgbInner: string,
    rgbOuter: string,
    alpha: number,
    spreadMult = 0.34,
    composite: GlobalCompositeOperation = 'soft-light'
  ) => {
    ctx.save();
    ctx.globalCompositeOperation = composite;
    const lidR = Math.max(3.5, d * spreadMult);
    const eyes: ReadonlyArray<[NormPoint, NormPoint, number, number]> = [
      [m.leftEyeTop, m.leftEye, 1 + Math.sin(m.yawRad) * 0.08, m.leftEyeOpenRatio],
      [m.rightEyeTop, m.rightEye, 1 - Math.sin(m.yawRad) * 0.08, m.rightEyeOpenRatio],
    ];
    for (const [topPt, centerPt, depth, openRatio] of eyes) {
      const lidSquash = 0.78 + 0.22 * Math.min(1, openRatio);
      const lx = (topPt.x + centerPt.x) * 0.5;
      const ly = topPt.y - d * (0.06 * openRatio + 0.02);
      const rx = lidR * m.yawScale * depth;
      const ry = lidR * 0.54 * depth * lidSquash;
      const g = ctx.createRadialGradient(lx, ly, Math.max(1, rx * 0.12), lx, ly, Math.max(rx, ry));
      g.addColorStop(0, `rgba(${rgbInner}, ${(alpha * ratio).toFixed(3)})`);
      g.addColorStop(0.65, `rgba(${rgbOuter}, ${(alpha * 0.55 * ratio).toFixed(3)})`);
      g.addColorStop(1, `rgba(${rgbOuter}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(lx, ly, rx, ry, m.rollRad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawEyeLashesAndLiner = (alpha: number, thickness = 1.7, dollLashes = false) => {
    ctx.save();
    ctx.strokeStyle = `rgba(18, 16, 26, ${(alpha * ratio).toFixed(3)})`;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(0.8, (d / 60) * thickness);

    const eyes: ReadonlyArray<{
      outer: NormPoint;
      inner: NormPoint;
      top: NormPoint;
      contour: NormPoint[] | null;
      openRatio: number;
      dir: -1 | 1;
    }> = [
      {
        outer: m.leftEyeOuter,
        inner: m.leftEyeInner,
        top: m.leftEyeTop,
        contour: m.leftEyeContourPx,
        openRatio: m.leftEyeOpenRatio,
        dir: -1,
      },
      {
        outer: m.rightEyeOuter,
        inner: m.rightEyeInner,
        top: m.rightEyeTop,
        contour: m.rightEyeContourPx,
        openRatio: m.rightEyeOpenRatio,
        dir: 1,
      },
    ];
    for (const e of eyes) {
      const eyeW = Math.hypot(e.outer.x - e.inner.x, e.outer.y - e.inner.y);
      ctx.beginPath();
      if (e.contour && e.contour.length >= 10) {
        // Indices 0..8 follow upper lid from outer to inner corner seamlessly through blinks
        ctx.moveTo(e.contour[0].x, e.contour[0].y);
        for (let i = 1; i <= 8; i++) {
          ctx.lineTo(e.contour[i].x, e.contour[i].y);
        }
        if (!dollLashes) {
          ctx.moveTo(e.contour[0].x, e.contour[0].y);
          ctx.lineTo(
            e.contour[0].x + e.dir * Math.cos(m.rollRad) * eyeW * 0.22,
            e.contour[0].y - eyeW * 0.1 + e.dir * Math.sin(m.rollRad) * eyeW * 0.22
          );
        }
      } else {
        ctx.moveTo(e.inner.x, e.inner.y);
        ctx.quadraticCurveTo(e.top.x, e.top.y - eyeW * 0.12, e.outer.x, e.outer.y);
        if (!dollLashes) {
          ctx.lineTo(
            e.outer.x + e.dir * Math.cos(m.rollRad) * eyeW * 0.22,
            e.outer.y - eyeW * 0.12 + e.dir * Math.sin(m.rollRad) * eyeW * 0.22
          );
        }
      }
      ctx.stroke();

      if (dollLashes) {
        const lashCount = 5;
        ctx.lineWidth = Math.max(0.7, d / 70);
        const upX = Math.sin(m.rollRad);
        const upY = -Math.cos(m.rollRad);
        const lashFade = 0.55 + 0.45 * Math.min(1, e.openRatio);
        for (let i = 0; i < lashCount; i++) {
          const t = i / (lashCount - 1);
          const bx = e.inner.x + (e.outer.x - e.inner.x) * t;
          const by = e.top.y + (e.outer.y - e.top.y) * Math.abs(t - 0.5) * 0.7;
          const splay = (t - 0.5) * 0.85 * e.dir;
          const ang = Math.atan2(upY, upX) + splay;
          const len = Math.max(2.2, eyeW * 0.34 * lashFade);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
          ctx.stroke();
        }
        ctx.lineWidth = Math.max(0.8, (d / 60) * thickness);
      }
    }
    ctx.restore();
  };

  const drawContourCheeks = (alpha: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const jawMod = Math.max(0.85, Math.min(1.22, 1 + (m.jawToForeheadRatio - 0.92) * 0.55));
    const pairs: ReadonlyArray<[NormPoint, NormPoint, NormPoint]> = [
      [m.leftTemple, m.leftCheek, m.leftJaw],
      [m.rightTemple, m.rightCheek, m.rightJaw],
    ];
    for (const [temple, cheek, jaw] of pairs) {
      const x1 = temple.x * 0.7 + cheek.x * 0.3;
      const y1 = temple.y * 0.35 + cheek.y * 0.65 + d * 0.12;
      const x2 = cheek.x;
      const y2 = cheek.y + d * 0.24;
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, `rgba(120, 74, 48, ${(alpha * jawMod * ratio).toFixed(3)})`);
      g.addColorStop(1, 'rgba(120, 74, 48, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = Math.max(2.5, d * 0.18 * jawMod);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const jx1 = jaw.x;
      const jy1 = jaw.y + d * 0.08;
      const jx2 = jaw.x * 0.45 + m.chinBottom.x * 0.55;
      const jy2 = jaw.y * 0.45 + m.chinBottom.y * 0.55;
      const jg = ctx.createLinearGradient(jx1, jy1, jx2, jy2);
      jg.addColorStop(0, `rgba(110, 68, 44, ${(alpha * 0.55 * jawMod * ratio).toFixed(3)})`);
      jg.addColorStop(1, 'rgba(110, 68, 44, 0)');
      ctx.strokeStyle = jg;
      ctx.lineWidth = Math.max(2, d * 0.14);
      ctx.beginPath();
      ctx.moveTo(jx1, jy1);
      ctx.lineTo(jx2, jy2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawSpecularHighlights = (alpha: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const spots: Array<[number, number, number, number]> = [
      [m.leftCheek.x, m.leftCheek.y - d * 0.1, d * 0.26 * m.yawScale, d * 0.13],
      [m.rightCheek.x, m.rightCheek.y - d * 0.1, d * 0.26 * m.yawScale, d * 0.13],
      [
        (m.noseBridgeTop.x + m.noseTip.x) * 0.5,
        (m.noseBridgeTop.y + m.noseTip.y) * 0.5,
        d * 0.095 * m.yawScale,
        d * 0.28,
      ],
      [
        (m.foreheadTop.x + m.noseBridgeTop.x) * 0.5,
        m.foreheadTop.y * 0.55 + m.noseBridgeTop.y * 0.45,
        d * 0.34 * m.yawScale,
        d * 0.15,
      ],
    ];
    for (const [sx, sy, rx, ry] of spots) {
      const g = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, Math.max(1.5, Math.max(rx, ry)));
      g.addColorStop(0, `rgba(255, 252, 250, ${(alpha * ratio).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 252, 250, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sx, sy, Math.max(1, rx), Math.max(1, ry), m.rollRad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawFreckleCluster = (alpha: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const anchorX = (m.leftCheek.x + m.rightCheek.x + m.noseTip.x) / 3;
    const anchorY = (m.leftCheek.y + m.rightCheek.y + m.noseTip.y) / 3;
    const cosR = Math.cos(m.rollRad);
    const sinR = Math.sin(m.rollRad);
    const scaleR = Math.max(0.42, d / 65);

    for (const f of FRECKLE_SEEDS) {
      const lx = f.dx * d * 0.72 * m.yawScale;
      const ly = f.dy * d * 0.55;
      const px = anchorX + lx * cosR - ly * sinR;
      const py = anchorY + lx * sinR + ly * cosR;
      ctx.fillStyle = `rgba(138, 82, 52, ${(f.a * alpha * ratio).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, f.r * scaleR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawEyelidGlitter = (colors: ReadonlyArray<string>, alpha: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lidPts = [
      { pt: m.leftEyeTop, dir: -1 },
      { pt: m.rightEyeTop, dir: 1 },
    ];
    const cosR = Math.cos(m.rollRad);
    const sinR = Math.sin(m.rollRad);
    const offsets: ReadonlyArray<[number, number, number]> = [
      [-0.18, -0.05, 1.8],
      [-0.06, -0.1, 2.2],
      [0.08, -0.07, 1.7],
      [0.19, -0.03, 1.5],
    ];
    lidPts.forEach((eye, eyeIdx) => {
      offsets.forEach(([ox, oy, sz], idx) => {
        const lx = ox * d * m.yawScale;
        const ly = oy * d;
        const px = eye.pt.x + lx * cosR - ly * sinR;
        const py = eye.pt.y + lx * sinR + ly * cosR;
        const twinkle = 0.65 + 0.35 * Math.sin(timeSec * 4.4 + idx * 1.4 + eyeIdx);
        const r = Math.max(0.85, (d / 60) * sz * twinkle);
        ctx.globalAlpha = alpha * ratio * twinkle;
        ctx.fillStyle = colors[(idx + eyeIdx) % colors.length];
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.restore();
  };

  switch (presetId) {
    case 'natural': {
      smoothSkin(0.14, 0.022, 1.03);
      drawKeyLight(255, 248, 238, 0.18, 0.9);
      drawLandmarkLips(ctx, m, ratio, '235, 110, 128', '244, 114, 152', 0.18, 0.06);
      break;
    }
    case 'soft-glow': {
      smoothSkin(0.22, 0.032, 1.05);
      drawKeyLight(255, 245, 234, 0.3, 1.15);
      drawSpecularHighlights(0.2);
      break;
    }
    case 'smooth-skin': {
      smoothSkin(0.4, 0.036, 1.05);
      drawKeyLight(255, 246, 240, 0.18, 0.92);
      break;
    }
    case 'bright-face': {
      smoothSkin(0.22, 0.024, 1.07);
      drawKeyLight(248, 252, 255, 0.38, 1.08);
      drawSpecularHighlights(0.32);
      drawLandmarkLips(ctx, m, ratio, '238, 120, 142', '244, 114, 152', 0.16, 0.1);
      break;
    }
    case 'pink-blush': {
      smoothSkin(0.18, 0.024, 1.03);
      drawLandmarkCheeks(ctx, m, ratio, '244, 114, 162', '251, 113, 133', 0.56, 0.44);
      drawSpecularHighlights(0.2);
      drawLandmarkLips(ctx, m, ratio, '244, 114, 152', '236, 72, 153', 0.25, 0.1);
      break;
    }
    case 'rose-lips': {
      smoothSkin(0.16, 0.022, 1.03);
      drawKeyLight(255, 245, 248, 0.16, 0.9);
      drawLandmarkCheeks(ctx, m, ratio, '244, 114, 152', '251, 113, 133', 0.2, 0.34);
      drawLandmarkLips(ctx, m, ratio, '225, 29, 108', '190, 24, 93', 0.62, 0.36);
      break;
    }
    case 'korean-style': {
      smoothSkin(0.26, 0.028, 1.06);
      drawKeyLight(255, 249, 250, 0.24, 0.98);
      drawEyelids('146, 94, 68', '184, 132, 102', 0.4, 0.33);
      drawSpecularHighlights(0.38);
      drawLandmarkCheeks(ctx, m, ratio, '253, 164, 175', '251, 146, 160', 0.3, 0.4);
      drawLandmarkLips(ctx, m, ratio, '244, 82, 108', '251, 146, 160', 0.48, 0.3);
      break;
    }
    case 'glamour': {
      smoothSkin(0.22, 0.024, 1.03);
      drawEyelids('36, 30, 44', '128, 92, 82', 0.62, 0.36, 'multiply');
      drawEyeLashesAndLiner(0.7, 2.0, false);
      drawContourCheeks(0.42);
      drawSpecularHighlights(0.36);
      drawLandmarkCheeks(ctx, m, ratio, '217, 134, 108', '190, 102, 84', 0.26, 0.38);
      drawLandmarkLips(ctx, m, ratio, '196, 118, 98', '166, 92, 76', 0.5, 0.32);

      // Champagne shimmer glints anchored on upper cheek highlights
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      [m.leftCheek, m.rightCheek].forEach((pt, idx) => {
        const pulse = 0.72 + 0.28 * Math.sin(timeSec * 3.5 + idx * 1.7);
        const r = Math.max(2.2, d * 0.095) * pulse;
        ctx.fillStyle = `rgba(254, 243, 199, ${(0.58 * ratio).toFixed(3)})`;
        drawFourPointStar(ctx, pt.x, pt.y - d * 0.14, r, r * 0.3);
        ctx.fill();
      });
      ctx.restore();
      break;
    }
    case 'doll-face': {
      smoothSkin(0.32, 0.03, 1.07);
      drawKeyLight(255, 248, 252, 0.24, 0.96);
      drawLandmarkCheeks(ctx, m, ratio, '244, 114, 182', '249, 168, 212', 0.56, 0.42);
      drawEyeLashesAndLiner(0.65, 1.7, true);
      drawLandmarkLips(ctx, m, ratio, '236, 72, 145', '244, 114, 182', 0.44, 0.28);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const eyeR = Math.max(3.5, d * 0.2);
      for (const ex of [m.leftEye, m.rightEye]) {
        const eyeGlow = ctx.createRadialGradient(ex.x, ex.y, 1, ex.x, ex.y, eyeR);
        eyeGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.52 * ratio).toFixed(3)})`);
        eyeGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = eyeGlow;
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, eyeR, 0, Math.PI * 2);
        ctx.fill();
      }
      const noseR = Math.max(2.2, d * 0.11);
      const noseTip = ctx.createRadialGradient(m.noseTip.x, m.noseTip.y, 0.5, m.noseTip.x, m.noseTip.y, noseR);
      noseTip.addColorStop(0, `rgba(255, 255, 255, ${(0.45 * ratio).toFixed(3)})`);
      noseTip.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = noseTip;
      ctx.beginPath();
      ctx.arc(m.noseTip.x, m.noseTip.y, noseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'freckles': {
      smoothSkin(0.12, 0.02, 1.02);
      drawLandmarkCheeks(ctx, m, ratio, '251, 146, 120', '244, 114, 152', 0.3, 0.4);
      drawFreckleCluster(1.12);
      drawLandmarkLips(ctx, m, ratio, '235, 110, 128', '244, 114, 152', 0.2, 0.08);
      break;
    }
    case 'sparkle-eyes': {
      smoothSkin(0.16, 0.022, 1.04);
      drawSpecularHighlights(0.28);
      drawEyelids('226, 232, 240', '186, 230, 253', 0.54, 0.35, 'screen');
      drawEyelidGlitter(['#FFFFFF', '#E0F2FE', '#FDE68A', '#FBCFE8'], 0.95);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sparkleR = Math.max(3.5, d * 0.22);
      [m.leftEye, m.rightEye].forEach((ex, idx) => {
        const g = ctx.createRadialGradient(ex.x, ex.y, 1, ex.x, ex.y, sparkleR);
        g.addColorStop(0, `rgba(224, 242, 254, ${(0.55 * ratio).toFixed(3)})`);
        g.addColorStop(0.5, `rgba(103, 232, 249, ${(0.22 * ratio).toFixed(3)})`);
        g.addColorStop(1, 'rgba(103, 232, 249, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, sparkleR, 0, Math.PI * 2);
        ctx.fill();

        const starR = Math.max(2.2, d * 0.085) * (0.85 + 0.22 * Math.sin(timeSec * 4.5 + idx));
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.9 * ratio).toFixed(3)})`;
        drawFourPointStar(ctx, ex.x - d * 0.03, ex.y - d * 0.03, starR, starR * 0.32);
        ctx.fill();
      });
      ctx.restore();
      drawLandmarkLips(ctx, m, ratio, '217, 134, 128', '244, 114, 152', 0.24, 0.28);
      break;
    }
    case 'sun-kissed': {
      smoothSkin(0.14, 0.022, 1.03);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sun = ctx.createRadialGradient(
        width * 0.85,
        height * 0.14,
        10,
        width * 0.72,
        height * 0.24,
        Math.max(width, height) * 0.75
      );
      sun.addColorStop(0, `rgba(253, 224, 71, ${(0.28 * ratio).toFixed(3)})`);
      sun.addColorStop(0.45, `rgba(251, 146, 60, ${(0.16 * ratio).toFixed(3)})`);
      sun.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      drawLandmarkCheeks(ctx, m, ratio, '217, 119, 46', '234, 88, 12', 0.38, 0.45);
      drawFreckleCluster(0.48);
      drawSpecularHighlights(0.24);
      break;
    }
    case 'aurora': {
      smoothSkin(0.2, 0.024, 1.04);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const outerR = Math.max(m.headSpanPx * 1.35, m.fh * 1.18);
      const auroraGrad = ctx.createRadialGradient(m.cx, m.cy, m.headSpanPx * 0.14, m.cx, m.cy, outerR);
      auroraGrad.addColorStop(0, `rgba(240, 249, 255, ${(0.14 * ratio).toFixed(3)})`);
      auroraGrad.addColorStop(0.45, `rgba(34, 211, 238, ${(0.24 * ratio).toFixed(3)})`);
      auroraGrad.addColorStop(0.75, `rgba(168, 85, 247, ${(0.2 * ratio).toFixed(3)})`);
      auroraGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = auroraGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      drawEyelids('147, 51, 234', '56, 189, 248', 0.6, 0.38, 'screen');
      drawEyelidGlitter(['#C084FC', '#67E8F9', '#F472B6', '#FFFFFF'], 0.92);

      // 3D-projected purple flowers curved gently around forehead brow/temple plane
      const headSpan = m.headSpanPx;
      const flowerOffsets: ReadonlyArray<[number, number, number, number]> = [
        [-0.36, 0.07, -0.05, 0.085],
        [-0.14, 0.14, 0.02, 0.095],
        [0.14, 0.14, 0.02, 0.095],
        [0.36, 0.07, -0.05, 0.085],
      ];
      for (const [fxOff, fyOff, fzOff, fr] of flowerOffsets) {
        const fl = projectHeadPoint3D(m, m.foreheadTop, fxOff, fyOff, fzOff, headSpan);
        drawTinyPurpleFlower(ctx, fl.x, fl.y, Math.max(4, headSpan * fr * fl.depthFactor), 0.9 * ratio);
      }

      drawSpecularHighlights(0.22);
      drawLandmarkLips(ctx, m, ratio, '192, 132, 252', '217, 70, 239', 0.44, 0.28);
      break;
    }
    case 'fantasy': {
      smoothSkin(0.22, 0.026, 1.05);
      drawEyelids('192, 132, 252', '244, 114, 182', 0.52, 0.36, 'screen');
      drawEyelidGlitter(['#FFFFFF', '#FBCFE8', '#A5F3FC', '#C084FC'], 0.9);

      // Pink & white butterfly wing art anchored strictly to outer right eye landmark & 3D yaw/roll
      ctx.save();
      const wingOriginX = m.rightEyeOuter.x;
      const wingOriginY = m.rightEyeOuter.y;
      const wScaleX = Math.max(7, d * 0.68) * Math.max(0.48, m.yawScale * (1 - Math.max(0, m.yawRad) * 0.32));
      const wScaleY = Math.max(7, d * 0.68);
      ctx.translate(wingOriginX, wingOriginY);
      ctx.rotate(m.rollRad - 0.16);
      ctx.globalAlpha = 0.86 * ratio;

      const upperGrad = ctx.createLinearGradient(0, 0, wScaleX, -wScaleY * 0.85);
      upperGrad.addColorStop(0, 'rgba(244, 114, 182, 0.72)');
      upperGrad.addColorStop(0.65, 'rgba(251, 207, 232, 0.56)');
      upperGrad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
      ctx.fillStyle = upperGrad;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = Math.max(0.9, d / 50);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(wScaleX * 0.4, -wScaleY * 0.9, wScaleX * 1.15, -wScaleY * 0.95, wScaleX * 1.0, -wScaleY * 0.15);
      ctx.bezierCurveTo(wScaleX * 0.75, wScaleY * 0.08, wScaleX * 0.25, wScaleY * 0.04, 0, 0);
      ctx.fill();
      ctx.stroke();

      const lowerGrad = ctx.createLinearGradient(0, 0, wScaleX * 0.85, wScaleY * 0.7);
      lowerGrad.addColorStop(0, 'rgba(244, 114, 182, 0.65)');
      lowerGrad.addColorStop(1, 'rgba(255, 255, 255, 0.78)');
      ctx.fillStyle = lowerGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(wScaleX * 0.85, -wScaleY * 0.05, wScaleX * 0.95, wScaleY * 0.65, wScaleX * 0.45, wScaleY * 0.75);
      ctx.bezierCurveTo(wScaleX * 0.12, wScaleY * 0.68, wScaleX * 0.04, wScaleY * 0.28, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawLandmarkCheeks(ctx, m, ratio, '244, 114, 182', '192, 132, 252', 0.3, 0.4);
      drawLandmarkLips(ctx, m, ratio, '244, 114, 182', '236, 72, 153', 0.3, 0.2);
      break;
    }
    case 'artistic': {
      smoothSkin(0.14, 0.02, 1.03);
      drawEyelids('236, 72, 153', '56, 189, 248', 0.48, 0.34, 'screen');

      const browStart = m.rightBrow[0] || m.noseBridgeTop;
      const browMid = m.rightBrow[Math.floor(m.rightBrow.length / 2)] || m.rightEyeTop;
      const outerPt = m.rightEyeOuter;
      const cheekPt = m.rightCheek;
      const baseLW = Math.max(2, d * 0.115);

      ctx.save();
      ctx.globalAlpha = 0.88 * ratio;
      ctx.lineCap = 'round';

      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = baseLW;
      ctx.beginPath();
      ctx.moveTo(browStart.x - d * 0.06, browStart.y - d * 0.05);
      ctx.bezierCurveTo(browMid.x + d * 0.25, browMid.y - d * 0.1, outerPt.x + d * 0.28, outerPt.y, cheekPt.x + d * 0.2, cheekPt.y + d * 0.12);
      ctx.stroke();

      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = baseLW * 0.72;
      ctx.beginPath();
      ctx.moveTo(browStart.x + d * 0.04, browStart.y - d * 0.01);
      ctx.bezierCurveTo(browMid.x + d * 0.2, browMid.y - d * 0.03, outerPt.x + d * 0.2, outerPt.y + d * 0.04, cheekPt.x + d * 0.12, cheekPt.y + d * 0.04);
      ctx.stroke();

      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = baseLW * 0.85;
      ctx.beginPath();
      ctx.moveTo(m.rightEyeTop.x, m.rightEyeTop.y - d * 0.05);
      ctx.quadraticCurveTo(outerPt.x + d * 0.18, outerPt.y, cheekPt.x + d * 0.04, cheekPt.y - d * 0.04);
      ctx.stroke();
      ctx.restore();

      // Metallic silver 5-point star accents locked to left eyebrow outer corner & right cheek (zero shadowBlur)
      ctx.save();
      const leftStarBase = m.leftBrow[m.leftBrow.length - 1] || m.leftEyeOuter;
      const stars: ReadonlyArray<[number, number, number]> = [
        [leftStarBase.x - d * 0.1 * m.yawScale, leftStarBase.y - d * 0.06, Math.max(2.8, d * 0.135)],
        [cheekPt.x + d * 0.08 * m.yawScale, cheekPt.y - d * 0.06, Math.max(2.6, d * 0.12)],
      ];
      for (const [sx, sy, sr] of stars) {
        const starGlow = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, sr * 1.6);
        starGlow.addColorStop(0, `rgba(255,255,255,${(0.45 * ratio).toFixed(3)})`);
        starGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = starGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(m.rollRad);
        const starGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, sr);
        starGrad.addColorStop(0, '#FFFFFF');
        starGrad.addColorStop(0.6, '#CBD5E1');
        starGrad.addColorStop(1, '#64748B');
        ctx.globalAlpha = 0.94 * ratio;
        ctx.fillStyle = starGrad;
        drawFivePointStar(ctx, 0, 0, sr, sr * 0.42);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      drawLandmarkLips(ctx, m, ratio, '249, 115, 22', '236, 72, 153', 0.45, 0.28);
      drawSpecularHighlights(0.24);
      break;
    }
    default:
      break;
  }
}

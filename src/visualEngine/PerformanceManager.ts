import type {
  DeviceCapabilityReport,
  QualityProfile,
  VisualQualityLevel,
} from './types';

const QUALITY_PROFILES: Record<VisualQualityLevel, QualityProfile> = {
  low: {
    level: 'low',
    label: 'Low (Android Hemat)',
    pixelRatioCap: 1.0,
    antialias: false,
    shadowsEnabled: false,
    shadowMapSize: 512,
    envMapEnabled: false,
    postProcessingEnabled: false,
    bloomEnabled: false,
    furShellCount: 2,
    textureResolution: 256,
    particleBudget: 32,
    waveLayerCount: 3,
    treeCount: 6,
    plantCount: 10,
    grassCount: 180,
    shaderDetail: 0,
  },
  medium: {
    level: 'medium',
    label: 'Medium (Seimbang)',
    pixelRatioCap: 1.5,
    antialias: true,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    envMapEnabled: true,
    postProcessingEnabled: false,
    bloomEnabled: false,
    furShellCount: 4,
    textureResolution: 512,
    particleBudget: 76,
    waveLayerCount: 5,
    treeCount: 10,
    plantCount: 18,
    grassCount: 420,
    shaderDetail: 1,
  },
  high: {
    level: 'high',
    label: 'High (Studio PBR)',
    pixelRatioCap: 2.0,
    antialias: true,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    envMapEnabled: true,
    postProcessingEnabled: true,
    bloomEnabled: true,
    furShellCount: 6,
    textureResolution: 512,
    particleBudget: 140,
    waveLayerCount: 7,
    treeCount: 14,
    plantCount: 28,
    grassCount: 820,
    shaderDetail: 2,
  },
  ultra: {
    level: 'ultra',
    label: 'Ultra (Sinematik Penuh)',
    pixelRatioCap: 2.25,
    antialias: true,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    envMapEnabled: true,
    postProcessingEnabled: true,
    bloomEnabled: true,
    furShellCount: 8,
    textureResolution: 1024,
    particleBudget: 210,
    waveLayerCount: 8,
    treeCount: 18,
    plantCount: 36,
    grassCount: 1400,
    shaderDetail: 3,
  },
};

/**
 * PerformanceManager
 * Evaluates WebGL capability, GPU renderer string (hardware vs SwiftShader/software),
 * Android/mobile constraints, and real-time FPS to provide 4 quality tiers (Low/Medium/High/Ultra).
 */
export class PerformanceManager {
  private cachedReport: DeviceCapabilityReport | null = null;
  private forcedQuality: VisualQualityLevel | null = null;
  private currentQuality: VisualQualityLevel | null = null;
  private frameTimestamps: number[] = [];
  private lowFpsStreak = 0;

  public inspectCapabilities(): DeviceCapabilityReport {
    if (this.cachedReport) return this.cachedReport;

    if (typeof window === 'undefined' || typeof document === 'undefined') {
      this.cachedReport = {
        webgl2Supported: false,
        webglSupported: false,
        isSoftwareRenderer: true,
        rendererName: 'ssr',
        isMobileOrAndroid: false,
        hardwareConcurrency: 2,
        deviceMemoryGb: null,
        prefersReducedMotion: false,
        recommendedQuality: 'low',
      };
      return this.cachedReport;
    }

    let webgl2Supported = false;
    let webglSupported = false;
    let rendererName = 'unknown';
    let isSoftwareRenderer = true;

    try {
      const probeCanvas = document.createElement('canvas');
      const gl2 = probeCanvas.getContext('webgl2');
      const gl = gl2 || probeCanvas.getContext('webgl');
      if (gl) {
        webgl2Supported = Boolean(gl2);
        webglSupported = true;
        const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
        const param = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        rendererName = String(gl.getParameter(param) || 'unknown');
        isSoftwareRenderer = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
          rendererName
        );
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      webgl2Supported = false;
      webglSupported = false;
      isSoftwareRenderer = true;
    }

    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isMobileOrAndroid = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
    const hardwareConcurrency =
      typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
        ? navigator.hardwareConcurrency
        : 4;
    const rawMem =
      typeof navigator !== 'undefined'
        ? (navigator as unknown as { deviceMemory?: number }).deviceMemory
        : undefined;
    const deviceMemoryGb = typeof rawMem === 'number' ? rawMem : null;
    const prefersReducedMotion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    let recommendedQuality: VisualQualityLevel = 'high';
    if (!webglSupported || isSoftwareRenderer || prefersReducedMotion) {
      recommendedQuality = 'low';
    } else if (
      isMobileOrAndroid &&
      ((deviceMemoryGb !== null && deviceMemoryGb <= 4) || hardwareConcurrency <= 4)
    ) {
      recommendedQuality = 'low';
    } else if (
      isMobileOrAndroid ||
      (deviceMemoryGb !== null && deviceMemoryGb <= 6) ||
      hardwareConcurrency <= 6
    ) {
      recommendedQuality = 'medium';
    } else if (webgl2Supported && hardwareConcurrency >= 8 && (deviceMemoryGb === null || deviceMemoryGb >= 8)) {
      recommendedQuality = 'ultra';
    }

    this.cachedReport = {
      webgl2Supported,
      webglSupported,
      isSoftwareRenderer,
      rendererName,
      isMobileOrAndroid,
      hardwareConcurrency,
      deviceMemoryGb,
      prefersReducedMotion,
      recommendedQuality,
    };
    return this.cachedReport;
  }

  public getQualityLevel(): VisualQualityLevel {
    if (this.forcedQuality) return this.forcedQuality;
    if (this.currentQuality) return this.currentQuality;
    const report = this.inspectCapabilities();
    this.currentQuality = report.recommendedQuality;
    return this.currentQuality;
  }

  public setQualityLevel(level: VisualQualityLevel | 'auto'): void {
    if (level === 'auto') {
      this.forcedQuality = null;
      this.currentQuality = this.inspectCapabilities().recommendedQuality;
    } else {
      this.forcedQuality = level;
      this.currentQuality = level;
    }
    this.lowFpsStreak = 0;
  }

  public getProfile(overrideLevel?: VisualQualityLevel): QualityProfile {
    const level = overrideLevel ?? this.getQualityLevel();
    return QUALITY_PROFILES[level];
  }

  public getEffectivePixelRatio(profile?: QualityProfile): number {
    const p = profile ?? this.getProfile();
    if (typeof window === 'undefined') return 1;
    return Math.min(window.devicePixelRatio || 1, p.pixelRatioCap);
  }

  public resetFpsMonitor(): void {
    this.frameTimestamps = [];
    this.lowFpsStreak = 0;
  }

  /**
   * Records a rendered frame timestamp and optionally steps down quality automatically
   * if running in auto mode and sustained FPS drops below threshold on mobile/Android.
   */
  public recordFrame(nowMs: number): { fps: number; downgradedTo?: VisualQualityLevel } {
    this.frameTimestamps.push(nowMs);
    const cutoff = nowMs - 1000;
    while (this.frameTimestamps.length > 0 && this.frameTimestamps[0] < cutoff) {
      this.frameTimestamps.shift();
    }
    const fps = this.frameTimestamps.length;

    if (!this.forcedQuality && fps > 0 && fps < 22 && this.frameTimestamps.length >= 12) {
      this.lowFpsStreak++;
      if (this.lowFpsStreak >= 45) {
        this.lowFpsStreak = 0;
        const curr = this.getQualityLevel();
        if (curr === 'ultra') {
          this.currentQuality = 'high';
          return { fps, downgradedTo: 'high' };
        }
        if (curr === 'high') {
          this.currentQuality = 'medium';
          return { fps, downgradedTo: 'medium' };
        }
        if (curr === 'medium') {
          this.currentQuality = 'low';
          return { fps, downgradedTo: 'low' };
        }
      }
    } else {
      this.lowFpsStreak = Math.max(0, this.lowFpsStreak - 1);
    }

    return { fps };
  }
}

export const sharedPerformanceManager = new PerformanceManager();

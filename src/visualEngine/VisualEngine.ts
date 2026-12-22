import * as THREE from 'three';
import { AnimationController } from './AnimationController';
import { sharedLightingEngine } from './LightingEngine';
import { ParticleEngine } from './ParticleEngine';
import { sharedPerformanceManager } from './PerformanceManager';
import { sharedShaderEngine } from './ShaderEngine';
import { sharedSoundController } from './SoundController';
import type { VisualEngineMetrics, VisualQualityLevel } from './types';

export interface MountVisualViewportOptions {
  alpha?: boolean;
  clearColor?: number;
  clearAlpha?: number;
  fov?: number;
  interactiveCanvas?: boolean;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

export interface LoadedGLTFResult {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

/**
 * Recursively disposes Three.js geometries, materials, and attached textures
 * to prevent GPU memory leaks on mobile/Android devices.
 */
export function disposeThreeHierarchy(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const renderable = obj as THREE.Mesh;
    if (renderable.geometry) {
      renderable.geometry.dispose();
    }
    const mat = renderable.material;
    const disposeMat = (m: THREE.Material) => {
      const rec = m as unknown as Record<string, unknown>;
      for (const key of Object.keys(rec)) {
        const val = rec[key];
        if (val && typeof val === 'object' && (val as THREE.Texture).isTexture) {
          (val as THREE.Texture).dispose();
        }
      }
      m.dispose();
    };
    if (Array.isArray(mat)) {
      mat.forEach(disposeMat);
    } else if (mat) {
      disposeMat(mat);
    }
  });
}

/**
 * VisualEngine (JIVLO VISUAL ENGINE 1.0 Core)
 * Centralized, reusable WebGL/Three.js visual engine shared across pages, Gift Lab,
 * Feature Lab, Splash, and interactive showcases without creating redundant renderers.
 */
export class VisualEngine {
  private renderer: THREE.WebGLRenderer | null = null;
  private rendererAlpha: boolean | null = null;
  private activeContainer: HTMLElement | null = null;
  private contextLost = false;
  private gltfModelCache = new Map<string, Promise<LoadedGLTFResult>>();
  private resizeObserver: ResizeObserver | null = null;
  private activeScene: THREE.Scene | null = null;
  private activeCamera: THREE.PerspectiveCamera | null = null;
  private activeQuality: VisualQualityLevel = sharedPerformanceManager.getQualityLevel();
  private lastMetrics: VisualEngineMetrics = {
    fps: 60,
    quality: this.activeQuality,
    isSoftwareGl: false,
    webglAvailable: true,
    activeDrawCalls: 0,
    activeTriangles: 0,
    boneCount: 0,
    ikFootErrorMm: 0,
    audioLatencyMs: 0,
  };

  public readonly performance = sharedPerformanceManager;
  public readonly lighting = sharedLightingEngine;
  public readonly shaders = sharedShaderEngine;
  public readonly sound = sharedSoundController;

  public createAnimationController(): AnimationController {
    return new AnimationController();
  }

  public createParticleEngine(): ParticleEngine {
    return new ParticleEngine();
  }

  public isWebGLAvailable(): boolean {
    return this.performance.inspectCapabilities().webglSupported;
  }

  public getQualityLevel(): VisualQualityLevel {
    return this.performance.getQualityLevel();
  }

  public setQualityLevel(level: VisualQualityLevel | 'auto'): VisualQualityLevel {
    this.performance.setQualityLevel(level);
    this.activeQuality = this.performance.getQualityLevel();
    if (this.renderer && this.activeContainer) {
      const profile = this.performance.getProfile(this.activeQuality);
      this.renderer.setPixelRatio(this.performance.getEffectivePixelRatio(profile));
      this.renderer.shadowMap.enabled = profile.shadowsEnabled;
    }
    return this.activeQuality;
  }

  /**
   * Acquires or reuses the shared WebGLRenderer instance and mounts its canvas
   * cleanly into `container`.
   */
  public acquireRenderer(
    container: HTMLElement,
    options: MountVisualViewportOptions = {}
  ): {
    renderer: THREE.WebGLRenderer;
    width: number;
    height: number;
    isSoftwareGl: boolean;
  } | null {
    const cap = this.performance.inspectCapabilities();
    if (!cap.webglSupported) {
      this.lastMetrics.webglAvailable = false;
      return null;
    }

    const wantAlpha = options.alpha ?? false;
    const profile = this.performance.getProfile();

    // Recreate only if alpha mode differs or previous renderer was disposed/lost
    if (this.renderer && this.rendererAlpha !== wantAlpha) {
      this.releaseCanvasOnly();
      try {
        this.renderer.dispose();
      } catch {
        // ignore
      }
      this.renderer = null;
    }

    if (!this.renderer) {
      try {
        this.renderer = new THREE.WebGLRenderer({
          alpha: wantAlpha,
          antialias: profile.antialias && !cap.isSoftwareRenderer,
          powerPreference: 'high-performance',
        });
        this.rendererAlpha = wantAlpha;
        this.contextLost = false;

        this.renderer.domElement.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
          this.contextLost = true;
          options.onContextLost?.();
        });
        this.renderer.domElement.addEventListener('webglcontextrestored', () => {
          this.contextLost = false;
          options.onContextRestored?.();
        });
      } catch {
        this.lastMetrics.webglAvailable = false;
        return null;
      }
    }

    this.activeContainer = container;
    const width = Math.max(1, container.clientWidth || window.innerWidth || 360);
    const height = Math.max(1, container.clientHeight || window.innerHeight || 640);

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = profile.shadowsEnabled && !cap.isSoftwareRenderer;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(
      options.clearColor ?? 0x050b1c,
      wantAlpha ? (options.clearAlpha ?? 0) : 1
    );
    this.renderer.setPixelRatio(this.performance.getEffectivePixelRatio(profile));
    this.renderer.setSize(width, height, false);

    const canvas = this.renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = options.interactiveCanvas ? 'auto' : 'none';
    canvas.style.touchAction = options.interactiveCanvas ? 'none' : 'auto';

    if (canvas.parentElement !== container) {
      container.innerHTML = '';
      container.appendChild(canvas);
    }

    this.lastMetrics.webglAvailable = true;
    this.lastMetrics.isSoftwareGl = cap.isSoftwareRenderer;
    this.lastMetrics.quality = profile.level;

    return {
      renderer: this.renderer,
      width,
      height,
      isSoftwareGl: cap.isSoftwareRenderer,
    };
  }

  public bindResize(
    container: HTMLElement,
    camera: THREE.PerspectiveCamera,
    onResized?: (w: number, h: number) => void
  ): () => void {
    this.activeCamera = camera;
    const handleResize = () => {
      if (!this.renderer || !container) return;
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      onResized?.(w, h);
    };

    window.addEventListener('resize', handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver?.disconnect();
      this.resizeObserver = new ResizeObserver(handleResize);
      this.resizeObserver.observe(container);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
    };
  }

  public renderScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    if (!this.renderer || this.contextLost) return;
    this.activeScene = scene;
    this.activeCamera = camera;
    this.renderer.render(scene, camera);

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const { fps } = this.performance.recordFrame(now);
    this.lastMetrics = {
      fps,
      quality: this.performance.getQualityLevel(),
      isSoftwareGl: this.performance.inspectCapabilities().isSoftwareRenderer,
      webglAvailable: true,
      activeDrawCalls: this.renderer.info.render.calls,
      activeTriangles: this.renderer.info.render.triangles,
      boneCount: this.lastMetrics.boneCount,
      ikFootErrorMm: this.lastMetrics.ikFootErrorMm,
      audioLatencyMs: this.lastMetrics.audioLatencyMs,
    };
  }

  public getMetrics(): VisualEngineMetrics {
    return { ...this.lastMetrics };
  }

  public clearViewport(): void {
    if (!this.renderer || this.contextLost) return;
    this.renderer.clear();
  }

  /**
   * Lazy-loads a GLB/GLTF 3D model using dynamic import so initial app bundle
   * stays fast on Android devices. Caches parsed scenes for instant reuse.
   */
  public async loadGLTF(url: string): Promise<LoadedGLTFResult> {
    const cleanUrl = url.trim();
    if (!cleanUrl) {
      throw new Error('GLTF URL kosong.');
    }
    if (!this.gltfModelCache.has(cleanUrl)) {
      const promise = (async () => {
        const [{ GLTFLoader }, { clone }] = await Promise.all([
          import('three/examples/jsm/loaders/GLTFLoader.js'),
          import('three/examples/jsm/utils/SkeletonUtils.js'),
        ]);
        const loader = new GLTFLoader();
        const gltf = await new Promise<{
          scene: THREE.Group;
          animations: THREE.AnimationClip[];
        }>((resolve, reject) => {
          loader.load(cleanUrl, resolve, undefined, reject);
        });
        // Keep pristine master in cache, return cloned skeleton-safe copy below
        return {
          scene: gltf.scene,
          animations: gltf.animations || [],
          _cloneFn: clone,
        } as LoadedGLTFResult & { _cloneFn?: (obj: THREE.Object3D) => THREE.Object3D };
      })();
      this.gltfModelCache.set(cleanUrl, promise);
    }

    try {
      const cached = (await this.gltfModelCache.get(cleanUrl)!) as LoadedGLTFResult & {
        _cloneFn?: (obj: THREE.Object3D) => THREE.Object3D;
      };
      const cloned = cached._cloneFn
        ? (cached._cloneFn(cached.scene) as THREE.Group)
        : cached.scene.clone(true);
      return {
        scene: cloned,
        animations: cached.animations,
      };
    } catch (err) {
      this.gltfModelCache.delete(cleanUrl);
      throw err;
    }
  }

  public releaseContainer(container?: HTMLElement | null): void {
    if (!container || this.activeContainer === container) {
      this.releaseCanvasOnly();
    }
    this.activeScene = null;
    this.activeCamera = null;
  }

  private releaseCanvasOnly(): void {
    if (this.renderer && this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
    this.activeContainer = null;
  }

  public disposeAll(): void {
    this.sound.stopAll();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.activeScene) {
      disposeThreeHierarchy(this.activeScene);
      this.activeScene = null;
    }
    this.releaseCanvasOnly();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
      this.rendererAlpha = null;
    }
    this.gltfModelCache.clear();
  }
}

let sharedEngineSingleton: VisualEngine | null = null;

export function getSharedVisualEngine(): VisualEngine {
  if (!sharedEngineSingleton) {
    sharedEngineSingleton = new VisualEngine();
  }
  return sharedEngineSingleton;
}

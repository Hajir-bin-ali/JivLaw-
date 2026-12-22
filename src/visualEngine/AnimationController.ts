import * as THREE from 'three';

export interface AnimationFramePayload {
  dt: number;
  elapsed: number;
  progress: number;
}

export type AnimationFrameCallback = (payload: AnimationFramePayload) => void;

/**
 * AnimationController
 * Coordinates requestAnimationFrame loops, software-WebGL afterDraw pacing,
 * visibility pause/resume, GLTF AnimationMixer updates, and smooth damping helpers.
 */
export class AnimationController {
  private rafId = 0;
  private timeoutId = 0;
  private running = false;
  private paused = false;
  private disposed = false;
  private elapsed = 0;
  private lastTickMs = 0;
  private durationSec = 0;
  private loop = true;
  private mixers = new Set<THREE.AnimationMixer>();
  private onFrame: AnimationFrameCallback | null = null;
  private onComplete: (() => void) | null = null;
  private isSoftwareGl = false;
  private renderer: THREE.WebGLRenderer | null = null;

  public configure(options: {
    durationSec?: number;
    loop?: boolean;
    isSoftwareGl?: boolean;
    renderer?: THREE.WebGLRenderer | null;
    onFrame: AnimationFrameCallback;
    onComplete?: () => void;
  }): void {
    this.durationSec = Math.max(0, options.durationSec ?? 0);
    this.loop = options.loop ?? true;
    this.isSoftwareGl = Boolean(options.isSoftwareGl);
    this.renderer = options.renderer ?? null;
    this.onFrame = options.onFrame;
    this.onComplete = options.onComplete ?? null;
  }

  public registerMixer(mixer: THREE.AnimationMixer): void {
    this.mixers.add(mixer);
  }

  public unregisterMixer(mixer: THREE.AnimationMixer): void {
    this.mixers.delete(mixer);
  }

  public start(fromElapsedSec = 0): void {
    if (this.disposed) return;
    this.stopLoopOnly();
    this.elapsed = Math.max(0, fromElapsedSec);
    this.paused = false;
    this.running = true;
    this.lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.scheduleNextTick(true);
  }

  public restart(): void {
    this.start(0);
  }

  public pause(): void {
    this.paused = true;
    this.stopLoopOnly();
  }

  public resume(): void {
    if (!this.running || !this.paused || this.disposed) return;
    this.paused = false;
    this.lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.scheduleNextTick(true);
  }

  public seek(elapsedSec: number): void {
    this.elapsed = Math.max(0, elapsedSec);
    const progress =
      this.durationSec > 0 ? Math.min(1, this.elapsed / this.durationSec) : 0;
    this.onFrame?.({ dt: 0, elapsed: this.elapsed, progress });
  }

  public stop(): void {
    this.running = false;
    this.paused = false;
    this.stopLoopOnly();
  }

  public isRunning(): boolean {
    return this.running && !this.paused;
  }

  public getElapsed(): number {
    return this.elapsed;
  }

  public dispose(): void {
    this.disposed = true;
    this.stop();
    this.mixers.clear();
    this.onFrame = null;
    this.onComplete = null;
    this.renderer = null;
  }

  private stopLoopOnly(): void {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.timeoutId) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = 0;
    }
  }

  private scheduleNextTick(immediateForSoftware = false): void {
    if (this.disposed || !this.running || this.paused) return;

    if (this.isSoftwareGl && this.renderer) {
      if (immediateForSoftware) {
        this.rafId = window.requestAnimationFrame(() => this.tick());
      } else {
        this.afterDraw(() => this.tick());
      }
    } else {
      this.rafId = window.requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    if (this.disposed || !this.renderer || !this.running || this.paused) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.timeoutId = window.setTimeout(cb, 70);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed || !this.running || this.paused) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.timeoutId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.timeoutId = window.setTimeout(cb, 65);
      }
    };
    this.timeoutId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.disposed || !this.running || this.paused) return;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const rawDt = (now - this.lastTickMs) / 1000;
    this.lastTickMs = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    this.elapsed += dt;
    if (this.durationSec > 0 && this.elapsed >= this.durationSec) {
      if (this.loop) {
        this.elapsed = this.elapsed % this.durationSec;
      } else {
        this.elapsed = this.durationSec;
      }
    }

    for (const mixer of this.mixers) {
      mixer.update(dt);
    }

    const progress =
      this.durationSec > 0 ? Math.min(1, this.elapsed / this.durationSec) : 0;

    this.onFrame?.({ dt, elapsed: this.elapsed, progress });

    if (this.durationSec > 0 && !this.loop && this.elapsed >= this.durationSec) {
      this.running = false;
      this.onComplete?.();
      return;
    }

    this.scheduleNextTick(false);
  }

  public static damp(current: number, target: number, lambda: number, dt: number): number {
    return THREE.MathUtils.damp(current, target, lambda, dt);
  }
}

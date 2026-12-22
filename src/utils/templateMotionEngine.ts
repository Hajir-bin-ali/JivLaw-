import type {
  BackDecorationType,
  FaceEffectConfig,
  FrontDecorationType,
  MotionEasingType,
  MotionKeyframe,
  MotionLayerSpec,
  TemplateTransitionType,
  TextOverlayConfig,
} from '../types/jivlaw';
import type { MotionProfileId } from '../data/creativeStudio';
import { getBeautyOverlayTintCss, hasActiveFaceEffects } from '../data/creativeStudio';
import { drawFaceEffectsOnCanvas, type DetectedFaceBox, type LightweightFaceTracker } from './faceDetector';

export interface MediaSourceEntry {
  kind: 'video' | 'photo';
  element: HTMLImageElement | HTMLVideoElement;
  width: number;
  height: number;
  durationSec: number;
}

export interface MotionRenderState {
  timeSec: number;
  totalDurationSec: number;
  segmentDurationSec: number;
  profile: MotionProfileId;
  collageCount: number;
  transition: TemplateTransitionType;
  backDecoration: BackDecorationType;
  frontDecoration: FrontDecorationType;
  beatSyncEnabled: boolean;
  beatEnvelope: Float32Array | null;
  cssFilter: string;
  filterPreset: string;
  filterIntensity: number;
  faceEffects: FaceEffectConfig;
  faceTracker: LightweightFaceTracker | null;
  textOverlay: TextOverlayConfig | null;
  sources: MediaSourceEntry[];
}

/**
 * Extracts a 30 Hz normalized beat-transient envelope [0..1] from any reachable audio URL.
 * Returns null cleanly when audio is absent or CORS-restricted so beat sync is never faked.
 */
export async function extractAudioBeatEnvelope(
  audioUrl?: string,
  maxAnalyzeSeconds = 48
): Promise<Float32Array | null> {
  if (!audioUrl || typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  let ctx: AudioContext | null = null;
  try {
    const resp = await fetch(audioUrl);
    if (!resp.ok) return null;
    const arrayBuf = await resp.arrayBuffer();
    ctx = new AudioCtx();
    const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
    const sampleRate = audioBuf.sampleRate;
    const ch0 = audioBuf.getChannelData(0);
    const totalSamples = Math.min(ch0.length, Math.floor(sampleRate * maxAnalyzeSeconds));
    const fps = 30;
    const hop = Math.max(256, Math.floor(sampleRate / fps));
    const frameCount = Math.max(1, Math.floor(totalSamples / hop));
    const energies = new Float32Array(frameCount);

    let maxE = 1e-5;
    for (let f = 0; f < frameCount; f++) {
      const start = f * hop;
      const end = Math.min(totalSamples, start + hop);
      let sum = 0;
      for (let i = start; i < end; i += 2) {
        const v = ch0[i];
        sum += v * v;
      }
      const rms = Math.sqrt(sum / Math.max(1, (end - start) / 2));
      energies[f] = rms;
      if (rms > maxE) maxE = rms;
    }

    const beats = new Float32Array(frameCount);
    for (let f = 0; f < frameCount; f++) {
      let localSum = 0;
      let cnt = 0;
      for (let k = Math.max(0, f - 6); k <= Math.min(frameCount - 1, f + 6); k++) {
        localSum += energies[k];
        cnt++;
      }
      const avg = localSum / Math.max(1, cnt);
      const diff = Math.max(0, energies[f] - avg * 1.04) / maxE;
      beats[f] = Math.min(1, diff * 4.2);
    }
    return beats;
  } catch {
    return null;
  } finally {
    if (ctx) void ctx.close().catch(() => undefined);
  }
}

export function sampleBeatEnergy(
  envelope: Float32Array | null,
  timeSec: number,
  enabled: boolean
): number {
  if (!enabled || !envelope || envelope.length === 0) return 0;
  const idx = Math.floor(Math.max(0, timeSec) * 30) % envelope.length;
  return envelope[idx] || 0;
}

function applyEasing(t: number, easing: MotionEasingType): number {
  const c = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'easeInOut':
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    case 'easeOutBack': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
    }
    case 'bounce': {
      const n1 = 7.5625;
      const d1 = 2.75;
      if (c < 1 / d1) return n1 * c * c;
      if (c < 2 / d1) {
        const u = c - 1.5 / d1;
        return n1 * u * u + 0.75;
      }
      if (c < 2.5 / d1) {
        const u = c - 2.25 / d1;
        return n1 * u * u + 0.9375;
      }
      const u = c - 2.625 / d1;
      return n1 * u * u + 0.984375;
    }
    case 'spring':
      return 1 - Math.exp(-5.2 * c) * Math.cos(c * Math.PI * 3.2);
    default:
      return c;
  }
}

function evaluateKeyframes(
  keyframes: MotionKeyframe[],
  progress: number,
  easing: MotionEasingType
): MotionKeyframe {
  if (keyframes.length === 0) {
    return { t: 0, x: 0.5, y: 0.5, scale: 0.7, rotationDeg: 0, opacity: 1, depth3d: 0 };
  }
  if (keyframes.length === 1) return keyframes[0];
  const p = Math.max(0, Math.min(1, progress));
  let a = keyframes[0];
  let b = keyframes[keyframes.length - 1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (p >= keyframes[i].t && p <= keyframes[i + 1].t) {
      a = keyframes[i];
      b = keyframes[i + 1];
      break;
    }
  }
  const span = Math.max(1e-4, b.t - a.t);
  const localT = applyEasing((p - a.t) / span, easing);
  const lerp = (u: number, v: number) => u + (v - u) * localT;
  return {
    t: p,
    x: lerp(a.x, b.x),
    y: lerp(a.y, b.y),
    scale: lerp(a.scale, b.scale),
    rotationDeg: lerp(a.rotationDeg, b.rotationDeg),
    opacity: Math.max(0, Math.min(1, lerp(a.opacity, b.opacity))),
    depth3d: lerp(a.depth3d, b.depth3d),
  };
}

/**
 * Builds distinct multi-layer motion specs tailored to each of the 12 luxury JivLaw templates.
 * Each profile produces genuinely different geometric frame shapes, spatial layouts, and 3D depth motion.
 */
export function buildMotionLayers(
  profile: MotionProfileId,
  _collageCount: number,
  segIdx: number,
  timeSec = 0
): MotionLayerSpec[] {
  const layers: MotionLayerSpec[] = [];
  const flip = segIdx % 2 === 0 ? 1 : -1;

  // Always start with a full-bleed 9:16 ambient motion base so zero empty/black margins appear
  layers.push({
    id: 'backdrop-fill',
    role: 'backdrop',
    clipOffset: 0,
    startRatio: 0,
    durationRatio: 1,
    zIndex: 0,
    speed: 0.85,
    easing: 'easeInOut',
    motionBlur: 0,
    frameStyle: 'full-blur',
    keyframes: [
      { t: 0, x: 0.5 - 0.02 * flip, y: 0.5, scale: 1.14, rotationDeg: -1 * flip, opacity: 1, depth3d: -0.8 },
      { t: 0.5, x: 0.5 + 0.02 * flip, y: 0.49, scale: 1.22, rotationDeg: 1 * flip, opacity: 1, depth3d: -0.6 },
      { t: 1, x: 0.5 - 0.015 * flip, y: 0.51, scale: 1.14, rotationDeg: -0.8 * flip, opacity: 1, depth3d: -0.8 },
    ],
  });

  if (profile === 'love-romance') {
    const miniHearts = [
      { x: 0.78, y: 0.19, s: 0.32, r: 8, z: 3 },
      { x: 0.21, y: 0.72, s: 0.36, r: -10, z: 4 },
      { x: 0.77, y: 0.82, s: 0.3, r: 6, z: 5 },
    ];
    miniHearts.forEach((h, i) => {
      layers.push({
        id: `love-mini-${i}`,
        role: i === 0 ? 'top-card' : 'bottom-card',
        clipOffset: i + 1,
        startRatio: 0,
        durationRatio: 1,
        zIndex: h.z,
        speed: 1.05 + i * 0.08,
        easing: 'easeInOut',
        motionBlur: 0.12,
        frameStyle: 'heart-frame',
        keyframes: [
          { t: 0, x: h.x, y: h.y, scale: h.s, rotationDeg: h.r, opacity: 0.88, depth3d: 0.25 },
          { t: 0.5, x: h.x + (h.x < 0.5 ? 0.04 : -0.04), y: h.y - 0.04, scale: h.s + 0.05, rotationDeg: -h.r * 0.6, opacity: 0.98, depth3d: 0.55 },
          { t: 1, x: h.x, y: h.y, scale: h.s, rotationDeg: h.r, opacity: 0.88, depth3d: 0.25 },
        ],
      });
    });
    layers.push({
      id: 'love-hero',
      role: 'hero',
      clipOffset: 0,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 10,
      speed: 1,
      easing: 'easeInOut',
      motionBlur: 0.08,
      frameStyle: 'heart-frame',
      keyframes: [
        { t: 0, x: 0.48, y: 0.43, scale: 0.76, rotationDeg: -3 * flip, opacity: 0.98, depth3d: 0.65 },
        { t: 0.5, x: 0.51, y: 0.42, scale: 0.84, rotationDeg: 2.5 * flip, opacity: 1, depth3d: 0.9 },
        { t: 1, x: 0.48, y: 0.43, scale: 0.76, rotationDeg: -3 * flip, opacity: 0.98, depth3d: 0.65 },
      ],
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'butterfly-dream') {
    const cards = [
      { id: 'bf-top-r', role: 'top-card' as const, off: 1, x0: 0.72, y0: 0.21, x1: 0.68, y1: 0.24, s: 0.44, r0: 8, r1: 3, z: 4 },
      { id: 'bf-mid-l', role: 'side-left' as const, off: 2, x0: 0.26, y0: 0.38, x1: 0.31, y1: 0.34, s: 0.46, r0: -9, r1: -4, z: 6 },
      { id: 'bf-hero', role: 'hero' as const, off: 0, x0: 0.56, y0: 0.67, x1: 0.52, y1: 0.64, s: 0.64, r0: -6 * flip, r1: 4 * flip, z: 10 },
    ];
    for (const c of cards) {
      layers.push({
        id: c.id,
        role: c.role,
        clipOffset: c.off,
        startRatio: 0,
        durationRatio: 1,
        zIndex: c.z,
        speed: 1,
        easing: 'easeInOut',
        motionBlur: 0.14,
        frameStyle: c.role === 'hero' ? 'hero-frame' : 'glass-card',
        keyframes: [
          { t: 0, x: c.x0, y: c.y0, scale: c.s, rotationDeg: c.r0, opacity: 0.94, depth3d: 0.4 },
          { t: 0.5, x: c.x1, y: c.y1, scale: c.s + 0.05, rotationDeg: c.r1, opacity: 1, depth3d: 0.75 },
          { t: 1, x: c.x0, y: c.y0, scale: c.s, rotationDeg: c.r0, opacity: 0.94, depth3d: 0.4 },
        ],
      });
    }
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'hexagon-frame') {
    const sats = [
      { x: 0.5, y: 0.15, s: 0.34, r: 0, z: 4 },
      { x: 0.24, y: 0.81, s: 0.33, r: -4, z: 5 },
      { x: 0.76, y: 0.83, s: 0.33, r: 4, z: 6 },
    ];
    sats.forEach((sp, i) => {
      const wave = Math.sin(timeSec * 1.4 + i * 2.1);
      layers.push({
        id: `hex-sat-${i}`,
        role: i === 0 ? 'top-card' : 'bottom-card',
        clipOffset: i + 1,
        startRatio: 0,
        durationRatio: 1,
        zIndex: sp.z,
        speed: 1.05,
        easing: 'easeInOut',
        motionBlur: 0.12,
        frameStyle: 'hexagon-frame',
        keyframes: [
          { t: 0, x: sp.x + wave * 0.025, y: sp.y, scale: sp.s, rotationDeg: sp.r, opacity: 0.92, depth3d: 0.35 },
          { t: 0.5, x: sp.x - wave * 0.025, y: sp.y + (sp.y < 0.5 ? 0.03 : -0.03), scale: sp.s + 0.04, rotationDeg: -sp.r, opacity: 1, depth3d: 0.6 },
          { t: 1, x: sp.x + wave * 0.025, y: sp.y, scale: sp.s, rotationDeg: sp.r, opacity: 0.92, depth3d: 0.35 },
        ],
      });
    });
    layers.push({
      id: 'hex-hero',
      role: 'hero',
      clipOffset: 0,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 11,
      speed: 1,
      easing: 'easeOutBack',
      motionBlur: 0.1,
      frameStyle: 'hexagon-frame',
      keyframes: [
        { t: 0, x: 0.5, y: 0.49, scale: 0.72, rotationDeg: -2 * flip, opacity: 0.98, depth3d: 0.7 },
        { t: 0.5, x: 0.5, y: 0.48, scale: 0.8, rotationDeg: 2 * flip, opacity: 1, depth3d: 0.95 },
        { t: 1, x: 0.5, y: 0.49, scale: 0.72, rotationDeg: -2 * flip, opacity: 0.98, depth3d: 0.7 },
      ],
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'chain-style') {
    const chainCards = [
      { x: 0.25, y: 0.18, s: 0.33, r: -10, z: 3 },
      { x: 0.78, y: 0.19, s: 0.3, r: 9, z: 4 },
      { x: 0.26, y: 0.46, s: 0.42, r: -6, z: 8 },
      { x: 0.72, y: 0.56, s: 0.44, r: 8, z: 9 },
      { x: 0.27, y: 0.81, s: 0.34, r: -8, z: 10 },
    ];
    chainCards.forEach((cc, i) => {
      layers.push({
        id: `chain-card-${i}`,
        role: i === 3 ? 'hero' : 'bg-card',
        clipOffset: i,
        startRatio: 0,
        durationRatio: 1,
        zIndex: cc.z,
        speed: 1.05,
        easing: 'spring',
        motionBlur: 0.24,
        frameStyle: 'chain-card',
        keyframes: [
          { t: 0, x: cc.x - 0.03 * (i % 2 === 0 ? 1 : -1), y: cc.y, scale: cc.s, rotationDeg: cc.r, opacity: 0.9, depth3d: 0.3 },
          { t: 0.5, x: cc.x + 0.03 * (i % 2 === 0 ? 1 : -1), y: cc.y - 0.025, scale: cc.s + 0.04, rotationDeg: cc.r * 0.45, opacity: 1, depth3d: 0.7 },
          { t: 1, x: cc.x - 0.03 * (i % 2 === 0 ? 1 : -1), y: cc.y, scale: cc.s, rotationDeg: cc.r, opacity: 0.9, depth3d: 0.3 },
        ],
      });
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'circle-motion') {
    // Central + orbiting neon circle frames
    const circleNodes = [
      { id: 'cir-top-l', off: 1, baseX: 0.28, baseY: 0.28, rad: 0.05, s: 0.44, z: 4 },
      { id: 'cir-top-r', off: 2, baseX: 0.72, baseY: 0.19, rad: 0.04, s: 0.38, z: 5 },
      { id: 'cir-bot-l', off: 3, baseX: 0.29, baseY: 0.81, rad: 0.045, s: 0.36, z: 6 },
      { id: 'cir-hero', off: 0, baseX: 0.64, baseY: 0.54, rad: 0.03, s: 0.64, z: 10 },
    ];
    circleNodes.forEach((cn, i) => {
      const ang = timeSec * 1.35 + i * 1.6;
      const dx = Math.cos(ang) * cn.rad;
      const dy = Math.sin(ang) * cn.rad;
      layers.push({
        id: cn.id,
        role: cn.id === 'cir-hero' ? 'hero' : 'accent',
        clipOffset: cn.off,
        startRatio: 0,
        durationRatio: 1,
        zIndex: cn.z,
        speed: 1,
        easing: 'easeInOut',
        motionBlur: 0.14,
        frameStyle: 'circle-frame',
        keyframes: [
          { t: 0, x: cn.baseX + dx, y: cn.baseY + dy, scale: cn.s, rotationDeg: 0, opacity: 0.95, depth3d: cn.id === 'cir-hero' ? 0.75 : 0.35 },
          { t: 0.5, x: cn.baseX - dx * 0.7, y: cn.baseY - dy * 0.7, scale: cn.s + 0.045, rotationDeg: 0, opacity: 1, depth3d: cn.id === 'cir-hero' ? 0.9 : 0.5 },
          { t: 1, x: cn.baseX + dx, y: cn.baseY + dy, scale: cn.s, rotationDeg: 0, opacity: 0.95, depth3d: cn.id === 'cir-hero' ? 0.75 : 0.35 },
        ],
      });
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'horizontal-film') {
    // Sliding diagonal 3D cinema filmstrips with sprocket holes
    const strips = [
      { id: 'film-top-a', off: 1, x0: 0.24, x1: 0.44, y0: 0.29, y1: 0.24, s: 0.46, r: -14, z: 4 },
      { id: 'film-top-b', off: 2, x0: 0.76, x1: 0.92, y0: 0.18, y1: 0.14, s: 0.44, r: -14, z: 5 },
      { id: 'film-mid-hero', off: 0, x0: 0.64, x1: 0.48, y0: 0.56, y1: 0.52, s: 0.58, r: -12, z: 10 },
      { id: 'film-mid-left', off: 3, x0: 0.18, x1: 0.08, y0: 0.71, y1: 0.66, s: 0.42, r: -12, z: 9 },
    ];
    strips.forEach((st) => {
      layers.push({
        id: st.id,
        role: st.off === 0 ? 'hero' : 'bg-card',
        clipOffset: st.off,
        startRatio: 0,
        durationRatio: 1,
        zIndex: st.z,
        speed: 1,
        easing: 'easeInOut',
        motionBlur: 0.24,
        frameStyle: 'film-strip',
        keyframes: [
          { t: 0, x: st.x0, y: st.y0, scale: st.s, rotationDeg: st.r, opacity: 0.94, depth3d: st.off === 0 ? 0.7 : 0.3 },
          { t: 0.5, x: st.x1, y: st.y1, scale: st.s + 0.04, rotationDeg: st.r + 3, opacity: 1, depth3d: st.off === 0 ? 0.85 : 0.45 },
          { t: 1, x: st.x0, y: st.y0, scale: st.s, rotationDeg: st.r, opacity: 0.94, depth3d: st.off === 0 ? 0.7 : 0.3 },
        ],
      });
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'diamond-frame') {
    const shards = [
      { x: 0.19, y: 0.22, s: 0.32, rA: -10, rB: 6, z: 4 },
      { x: 0.83, y: 0.15, s: 0.28, rA: 12, rB: -6, z: 5 },
      { x: 0.81, y: 0.78, s: 0.36, rA: -8, rB: 8, z: 6 },
    ];
    shards.forEach((sp, i) => {
      layers.push({
        id: `dia-shard-${i}`,
        role: i < 2 ? 'top-card' : 'bottom-card',
        clipOffset: i + 1,
        startRatio: 0,
        durationRatio: 1,
        zIndex: sp.z,
        speed: 1.05 + i * 0.08,
        easing: 'spring',
        motionBlur: 0.16,
        frameStyle: 'diamond-frame',
        keyframes: [
          { t: 0, x: sp.x, y: sp.y, scale: sp.s, rotationDeg: sp.rA, opacity: 0.88, depth3d: 0.2 },
          { t: 0.5, x: sp.x + (sp.x < 0.5 ? 0.05 : -0.05), y: sp.y + (sp.y < 0.5 ? 0.04 : -0.04), scale: sp.s + 0.05, rotationDeg: sp.rB, opacity: 0.98, depth3d: 0.65 },
          { t: 1, x: sp.x, y: sp.y, scale: sp.s, rotationDeg: sp.rA, opacity: 0.88, depth3d: 0.2 },
        ],
      });
    });
    layers.push({
      id: 'dia-hero',
      role: 'hero',
      clipOffset: 0,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 12,
      speed: 1,
      easing: 'easeOutBack',
      motionBlur: 0.1,
      frameStyle: 'diamond-frame',
      keyframes: [
        { t: 0, x: 0.5, y: 0.48, scale: 0.74, rotationDeg: -3 * flip, opacity: 0.98, depth3d: 0.7 },
        { t: 0.5, x: 0.5, y: 0.47, scale: 0.82, rotationDeg: 3 * flip, opacity: 1, depth3d: 0.95 },
        { t: 1, x: 0.5, y: 0.48, scale: 0.74, rotationDeg: -3 * flip, opacity: 0.98, depth3d: 0.7 },
      ],
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'aurora-dream') {
    // 4 cascading rotated diamond-square glowing frames over living Aurora sky
    const squares = [
      { id: 'aur-sq-1', off: 1, x0: 0.36, y0: 0.2, s: 0.36, r: -14, z: 4 },
      { id: 'aur-sq-2', off: 0, x0: 0.56, y0: 0.45, s: 0.46, r: 22, z: 10 },
      { id: 'aur-sq-3', off: 2, x0: 0.32, y0: 0.66, s: 0.38, r: -24, z: 8 },
      { id: 'aur-sq-4', off: 3, x0: 0.68, y0: 0.83, s: 0.34, r: 18, z: 6 },
    ];
    squares.forEach((sq, i) => {
      const sway = Math.sin(timeSec * 1.15 + i * 1.3) * 0.03;
      layers.push({
        id: sq.id,
        role: sq.off === 0 ? 'hero' : 'bg-card',
        clipOffset: sq.off,
        startRatio: 0,
        durationRatio: 1,
        zIndex: sq.z,
        speed: 1,
        easing: 'easeInOut',
        motionBlur: 0.14,
        frameStyle: sq.off === 0 ? 'hero-frame' : 'glass-card',
        keyframes: [
          { t: 0, x: sq.x0 + sway, y: sq.y0, scale: sq.s, rotationDeg: sq.r, opacity: 0.92, depth3d: 0.45 },
          { t: 0.5, x: sq.x0 - sway, y: sq.y0 - 0.03, scale: sq.s + 0.05, rotationDeg: sq.r + 6 * flip, opacity: 1, depth3d: 0.8 },
          { t: 1, x: sq.x0 + sway, y: sq.y0, scale: sq.s, rotationDeg: sq.r, opacity: 0.92, depth3d: 0.45 },
        ],
      });
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'star-fantasy') {
    // Giant glowing 5-pointed star hero + hovering tilted companion card
    layers.push({
      id: 'star-side-card',
      role: 'bottom-card',
      clipOffset: 1,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 12,
      speed: 1.05,
      easing: 'easeInOut',
      motionBlur: 0.12,
      frameStyle: 'glass-card',
      keyframes: [
        { t: 0, x: 0.24, y: 0.72, scale: 0.34, rotationDeg: -10, opacity: 0.94, depth3d: 0.6 },
        { t: 0.5, x: 0.28, y: 0.69, scale: 0.38, rotationDeg: -4, opacity: 1, depth3d: 0.8 },
        { t: 1, x: 0.24, y: 0.72, scale: 0.34, rotationDeg: -10, opacity: 0.94, depth3d: 0.6 },
      ],
    });
    layers.push({
      id: 'star-hero',
      role: 'hero',
      clipOffset: 0,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 10,
      speed: 1,
      easing: 'easeOutBack',
      motionBlur: 0.08,
      frameStyle: 'star-frame',
      keyframes: [
        { t: 0, x: 0.52, y: 0.48, scale: 0.86, rotationDeg: -3 * flip, opacity: 0.98, depth3d: 0.65 },
        { t: 0.5, x: 0.5, y: 0.47, scale: 0.94, rotationDeg: 3 * flip, opacity: 1, depth3d: 0.9 },
        { t: 1, x: 0.52, y: 0.48, scale: 0.86, rotationDeg: -3 * flip, opacity: 0.98, depth3d: 0.65 },
      ],
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'magic-flower') {
    const petalFrames = [
      { id: 'fl-top', off: 1, x0: 0.38, y0: 0.26, s: 0.46, r: -4, z: 5 },
      { id: 'fl-hero', off: 0, x0: 0.61, y0: 0.52, s: 0.5, r: 5, z: 10 },
      { id: 'fl-bot', off: 2, x0: 0.39, y0: 0.76, s: 0.46, r: -5, z: 7 },
    ];
    petalFrames.forEach((pf) => {
      layers.push({
        id: pf.id,
        role: pf.off === 0 ? 'hero' : 'bg-card',
        clipOffset: pf.off,
        startRatio: 0,
        durationRatio: 1,
        zIndex: pf.z,
        speed: 0.9,
        easing: 'easeInOut',
        motionBlur: 0.1,
        frameStyle: pf.off === 0 ? 'hero-frame' : 'glass-card',
        keyframes: [
          { t: 0, x: pf.x0, y: pf.y0, scale: pf.s, rotationDeg: pf.r, opacity: 0.94, depth3d: 0.45 },
          { t: 0.5, x: pf.x0 + (pf.x0 < 0.5 ? 0.04 : -0.04), y: pf.y0 - 0.025, scale: pf.s + 0.05, rotationDeg: -pf.r * 0.5, opacity: 1, depth3d: 0.75 },
          { t: 1, x: pf.x0, y: pf.y0, scale: pf.s, rotationDeg: pf.r, opacity: 0.94, depth3d: 0.45 },
        ],
      });
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  if (profile === 'crystal-glass') {
    // 3D beveled refractive crystal glass cubes
    layers.push({
      id: 'cube-top-l',
      role: 'top-card',
      clipOffset: 1,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 5,
      speed: 1,
      easing: 'easeInOut',
      motionBlur: 0.14,
      frameStyle: 'crystal-cube',
      keyframes: [
        { t: 0, x: 0.25, y: 0.2, scale: 0.36, rotationDeg: -8, opacity: 0.9, depth3d: -0.35 },
        { t: 0.5, x: 0.28, y: 0.23, scale: 0.4, rotationDeg: 2, opacity: 0.98, depth3d: 0.45 },
        { t: 1, x: 0.25, y: 0.2, scale: 0.36, rotationDeg: -8, opacity: 0.9, depth3d: -0.35 },
      ],
    });
    layers.push({
      id: 'cube-bot-r',
      role: 'bottom-card',
      clipOffset: 2,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 6,
      speed: 1.08,
      easing: 'easeInOut',
      motionBlur: 0.14,
      frameStyle: 'crystal-cube',
      keyframes: [
        { t: 0, x: 0.5, y: 0.79, scale: 0.42, rotationDeg: 5, opacity: 0.92, depth3d: 0.3 },
        { t: 0.5, x: 0.54, y: 0.76, scale: 0.46, rotationDeg: -3, opacity: 1, depth3d: 0.6 },
        { t: 1, x: 0.5, y: 0.79, scale: 0.42, rotationDeg: 5, opacity: 0.92, depth3d: 0.3 },
      ],
    });
    layers.push({
      id: 'cube-hero',
      role: 'hero',
      clipOffset: 0,
      startRatio: 0,
      durationRatio: 1,
      zIndex: 11,
      speed: 1,
      easing: 'spring',
      motionBlur: 0.1,
      frameStyle: 'crystal-cube',
      keyframes: [
        { t: 0, x: 0.54, y: 0.46, scale: 0.62, rotationDeg: -4 * flip, opacity: 0.98, depth3d: 0.7 },
        { t: 0.5, x: 0.51, y: 0.45, scale: 0.68, rotationDeg: 4 * flip, opacity: 1, depth3d: 0.95 },
        { t: 1, x: 0.54, y: 0.46, scale: 0.62, rotationDeg: -4 * flip, opacity: 0.98, depth3d: 0.7 },
      ],
    });
    return layers.sort((a, b) => a.zIndex - b.zIndex);
  }

  // 12. Galaxy Star (vortex orbit with cosmic circle + tilted starlight cards)
  layers.push({
    id: 'gal-orb-hero',
    role: 'hero',
    clipOffset: 0,
    startRatio: 0,
    durationRatio: 1,
    zIndex: 10,
    speed: 1,
    easing: 'easeInOut',
    motionBlur: 0.1,
    frameStyle: 'circle-frame',
    keyframes: [
      { t: 0, x: 0.38, y: 0.58, scale: 0.58, rotationDeg: 0, opacity: 0.98, depth3d: 0.7 },
      { t: 0.5, x: 0.41, y: 0.56, scale: 0.64, rotationDeg: 0, opacity: 1, depth3d: 0.95 },
      { t: 1, x: 0.38, y: 0.58, scale: 0.58, rotationDeg: 0, opacity: 0.98, depth3d: 0.7 },
    ],
  });

  const galaxySats: Array<{ x: number; y: number; s: number; r: number; style: MotionLayerSpec['frameStyle']; z: number }> = [
    { x: 0.31, y: 0.22, s: 0.34, r: -10, style: 'circle-frame', z: 5 },
    { x: 0.72, y: 0.41, s: 0.34, r: 12, style: 'glass-card', z: 6 },
    { x: 0.77, y: 0.79, s: 0.32, r: 0, style: 'circle-frame', z: 11 },
  ];
  galaxySats.forEach((gs, i) => {
    const orbAng = timeSec * 1.15 + i * 2.1;
    const dx = Math.cos(orbAng) * 0.04;
    const dy = Math.sin(orbAng) * 0.03;
    layers.push({
      id: `gal-sat-${i}`,
      role: 'accent',
      clipOffset: i + 1,
      startRatio: 0,
      durationRatio: 1,
      zIndex: gs.z,
      speed: 1,
      easing: 'linear',
      motionBlur: 0.2,
      frameStyle: gs.style,
      keyframes: [
        { t: 0, x: gs.x + dx, y: gs.y + dy, scale: gs.s, rotationDeg: gs.r + Math.sin(orbAng) * 6, opacity: 0.92, depth3d: 0.45 },
        { t: 1, x: gs.x + dx, y: gs.y + dy, scale: gs.s, rotationDeg: gs.r + Math.sin(orbAng) * 6, opacity: 0.92, depth3d: 0.45 },
      ],
    });
  });

  return layers.sort((a, b) => a.zIndex - b.zIndex);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawDiamondPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number
): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - h * 0.52);
  ctx.lineTo(cx + w * 0.54, cy);
  ctx.lineTo(cx, cy + h * 0.52);
  ctx.lineTo(cx - w * 0.54, cy);
  ctx.closePath();
}

function drawHeartFramePath(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const rx = w * 0.52;
  const ry = h * 0.46;
  ctx.beginPath();
  ctx.moveTo(0, ry * 0.95);
  ctx.bezierCurveTo(-rx * 1.25, ry * 0.25, -rx * 1.15, -ry * 0.95, 0, -ry * 0.34);
  ctx.bezierCurveTo(rx * 1.15, -ry * 0.95, rx * 1.25, ry * 0.25, 0, ry * 0.95);
  ctx.closePath();
}

function drawHexagonFramePath(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const rx = w * 0.52;
  const ry = h * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, -ry);
  ctx.lineTo(rx, -ry * 0.5);
  ctx.lineTo(rx, ry * 0.5);
  ctx.lineTo(0, ry);
  ctx.lineTo(-rx, ry * 0.5);
  ctx.lineTo(-rx, -ry * 0.5);
  ctx.closePath();
}

function drawFivePointStarPath(ctx: CanvasRenderingContext2D, outerR: number, innerR: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function traceFrameGeometry(
  ctx: CanvasRenderingContext2D,
  frameStyle: MotionLayerSpec['frameStyle'],
  cardW: number,
  cardH: number,
  canvasW: number
): void {
  if (frameStyle === 'diamond-frame') {
    drawDiamondPath(ctx, 0, 0, cardW, cardH);
  } else if (frameStyle === 'heart-frame') {
    drawHeartFramePath(ctx, cardW, cardH);
  } else if (frameStyle === 'hexagon-frame') {
    drawHexagonFramePath(ctx, cardW, cardH);
  } else if (frameStyle === 'circle-frame') {
    const r = Math.min(cardW, cardH) * 0.52;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.closePath();
  } else if (frameStyle === 'star-frame') {
    const rOuter = Math.max(cardW, cardH) * 0.56;
    drawFivePointStarPath(ctx, rOuter, rOuter * 0.48);
  } else {
    drawRoundedRectPath(
      ctx,
      -cardW / 2,
      -cardH / 2,
      cardW,
      cardH,
      Math.round(canvasW * (frameStyle === 'film-strip' ? 0.018 : 0.03))
    );
  }
}

function renderSingleLayerCard(
  ctx: CanvasRenderingContext2D,
  source: MediaSourceEntry,
  canvasW: number,
  canvasH: number,
  kf: MotionKeyframe,
  frameStyle: MotionLayerSpec['frameStyle'],
  cssFilter: string,
  timeSec: number,
  beatBoost: number,
  isFullCinema = false
): void {
  if (kf.opacity <= 0.01 || source.width <= 0 || source.height <= 0) return;
  if (source.element instanceof HTMLVideoElement && source.element.readyState < 2) return;

  ctx.save();
  ctx.globalAlpha = kf.opacity;

  if (frameStyle === 'full-blur') {
    const scale = Math.max(canvasW / source.width, canvasH / source.height) * kf.scale;
    const dw = source.width * scale;
    const dh = source.height * scale;
    ctx.translate(kf.x * canvasW, kf.y * canvasH);
    ctx.rotate((kf.rotationDeg * Math.PI) / 180);
    if (isFullCinema) {
      ctx.filter = cssFilter === 'none' ? 'none' : cssFilter;
    } else {
      ctx.filter = `${cssFilter === 'none' ? '' : `${cssFilter} `}blur(14px) brightness(0.76) saturate(1.18)`;
    }
    ctx.drawImage(source.element, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    return;
  }

  // Portrait card geometry inside 9:16
  const cardW = canvasW * kf.scale * (1 + beatBoost * 0.045);
  const srcAspect = source.height / Math.max(1, source.width);
  const clampedAspect =
    frameStyle === 'circle-frame' || frameStyle === 'star-frame' || frameStyle === 'crystal-cube'
      ? 1.04
      : Math.max(1.05, Math.min(1.55, srcAspect));
  const cardH = cardW * clampedAspect;

  const cx = kf.x * canvasW;
  const cy = kf.y * canvasH;

  // Pseudo-3D perspective foreshortening & floating tilt
  const tiltPhase = Math.sin(timeSec * 1.45 + kf.depth3d * 3.1) * 0.08 * Math.abs(kf.depth3d);
  const scaleX3d = Math.max(0.84, 1 - Math.abs(tiltPhase));

  ctx.translate(cx, cy);
  ctx.rotate(((kf.rotationDeg + Math.sin(timeSec * 1.2 + kf.x * 5) * 1.4) * Math.PI) / 180);
  ctx.transform(scaleX3d, tiltPhase * 0.42, -tiltPhase * 0.28, 1, 0, 0);

  // 3D depth shadow + container plate
  const shadowPad = Math.max(8, canvasW * 0.018);
  ctx.save();
  ctx.shadowColor =
    frameStyle === 'heart-frame'
      ? 'rgba(236, 72, 153, 0.52)'
      : frameStyle === 'hexagon-frame' || frameStyle === 'circle-frame' || frameStyle === 'crystal-cube'
        ? 'rgba(34, 211, 238, 0.45)'
        : 'rgba(2, 6, 23, 0.68)';
  ctx.shadowBlur = Math.round(canvasW * (0.028 + Math.max(0, kf.depth3d) * 0.022));
  ctx.shadowOffsetX = Math.round(kf.depth3d * canvasW * 0.012);
  ctx.shadowOffsetY = Math.round(canvasH * 0.01);
  ctx.fillStyle = frameStyle === 'polaroid' ? '#f8fafc' : 'rgba(15, 23, 42, 0.88)';

  if (frameStyle === 'polaroid') {
    drawRoundedRectPath(
      ctx,
      -cardW / 2 - shadowPad * 0.7,
      -cardH / 2 - shadowPad * 0.7,
      cardW + shadowPad * 1.4,
      cardH + shadowPad * 2.5,
      Math.round(canvasW * 0.02)
    );
  } else {
    traceFrameGeometry(ctx, frameStyle, cardW + 6, cardH + 6, canvasW);
  }
  ctx.fill();
  ctx.restore();

  // Clip & draw media cover inside bespoke geometric frame
  ctx.save();
  traceFrameGeometry(ctx, frameStyle, cardW, cardH, canvasW);
  ctx.clip();

  ctx.filter = cssFilter || 'none';
  const coverScale = Math.max(cardW / source.width, cardH / source.height) * 1.08;
  const drawW = source.width * coverScale;
  const drawH = source.height * coverScale;
  ctx.drawImage(source.element, -drawW / 2, -drawH / 2, drawW, drawH);

  // Cinema Filmstrip perforated sprocket holes along top & bottom edges
  if (frameStyle === 'film-strip') {
    ctx.filter = 'none';
    const bandH = Math.max(8, cardH * 0.1);
    ctx.fillStyle = 'rgba(10, 14, 30, 0.88)';
    ctx.fillRect(-cardW / 2, -cardH / 2, cardW, bandH);
    ctx.fillRect(-cardW / 2, cardH / 2 - bandH, cardW, bandH);
    const holeCount = 6;
    const holeW = cardW / (holeCount * 2.1);
    const holeH = bandH * 0.56;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    for (let h = 0; h < holeCount; h++) {
      const hx = -cardW / 2 + ((h + 0.5) / holeCount) * cardW - holeW / 2;
      drawRoundedRectPath(ctx, hx, -cardH / 2 + (bandH - holeH) / 2, holeW, holeH, 2);
      ctx.fill();
      drawRoundedRectPath(ctx, hx, cardH / 2 - bandH + (bandH - holeH) / 2, holeW, holeH, 2);
      ctx.fill();
    }
  }

  // Specular crystal reflection sweep across diamond, crystal-cube, and hexagon frames
  if (frameStyle === 'diamond-frame' || frameStyle === 'crystal-cube' || frameStyle === 'hexagon-frame') {
    ctx.filter = 'none';
    const sweepPos = ((timeSec * 0.72) % 2.4) - 1.2;
    const gx = sweepPos * cardW;
    const spec = ctx.createLinearGradient(gx - cardW * 0.25, -cardH * 0.5, gx + cardW * 0.25, cardH * 0.5);
    spec.addColorStop(0, 'rgba(255,255,255,0)');
    spec.addColorStop(0.5, 'rgba(224,242,254,0.28)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
  }
  ctx.restore();

  // Holographic aurora / neon border + 3D Crystal Cube beveled depth box
  ctx.save();
  if (frameStyle === 'crystal-cube') {
    // 3D beveled rear wireframe box & corner struts for authentic refractive cube depth
    const offX = cardW * 0.11;
    const offY = -cardH * 0.11;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.lineWidth = Math.max(1.5, canvasW * 0.003);
    drawRoundedRectPath(ctx, -cardW / 2 + offX, -cardH / 2 + offY, cardW, cardH, Math.round(canvasW * 0.02));
    ctx.stroke();

    const corners: [number, number][] = [
      [-cardW / 2, -cardH / 2],
      [cardW / 2, -cardH / 2],
      [cardW / 2, cardH / 2],
      [-cardW / 2, cardH / 2],
    ];
    ctx.beginPath();
    for (const [cx0, cy0] of corners) {
      ctx.moveTo(cx0, cy0);
      ctx.lineTo(cx0 + offX, cy0 + offY);
    }
    ctx.stroke();
  }

  const grad = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
  if (frameStyle === 'heart-frame') {
    grad.addColorStop(0, 'rgba(251, 113, 133, 0.95)');
    grad.addColorStop(0.5, 'rgba(232, 121, 249, 0.95)');
    grad.addColorStop(1, 'rgba(168, 85, 247, 0.95)');
  } else if (frameStyle === 'star-frame') {
    grad.addColorStop(0, 'rgba(186, 230, 253, 0.95)');
    grad.addColorStop(0.5, 'rgba(96, 165, 250, 0.95)');
    grad.addColorStop(1, 'rgba(192, 132, 252, 0.95)');
  } else if (frameStyle === 'chain-card') {
    grad.addColorStop(0, 'rgba(216, 180, 254, 0.95)');
    grad.addColorStop(0.5, 'rgba(147, 197, 253, 0.9)');
    grad.addColorStop(1, 'rgba(244, 114, 182, 0.9)');
  } else {
    grad.addColorStop(0, 'rgba(103, 232, 249, 0.92)');
    grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.84)');
    grad.addColorStop(1, 'rgba(244, 114, 182, 0.92)');
  }
  ctx.strokeStyle = grad;
  ctx.shadowColor = frameStyle === 'heart-frame' ? 'rgba(244, 114, 182, 0.85)' : 'rgba(56, 189, 248, 0.78)';
  ctx.shadowBlur = Math.max(6, canvasW * 0.016);
  ctx.lineWidth =
    frameStyle === 'hero-frame' ||
    frameStyle === 'heart-frame' ||
    frameStyle === 'hexagon-frame' ||
    frameStyle === 'circle-frame' ||
    frameStyle === 'star-frame'
      ? Math.max(2.6, canvasW * 0.0052)
      : Math.max(1.8, canvasW * 0.0036);
  traceFrameGeometry(ctx, frameStyle, cardW, cardH, canvasW);
  ctx.stroke();

  // Inner concentric bright rim for circle-frame & hexagon-frame
  if (frameStyle === 'circle-frame' || frameStyle === 'hexagon-frame') {
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
    ctx.lineWidth = Math.max(1, canvasW * 0.002);
    traceFrameGeometry(ctx, frameStyle, cardW * 0.93, cardH * 0.93, canvasW);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawBackDecoration(
  ctx: CanvasRenderingContext2D,
  type: BackDecorationType,
  w: number,
  h: number,
  t: number,
  beat: number
): void {
  if (type === 'none') return;
  ctx.save();

  if (type === 'aurora') {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      const yBase = h * (0.22 + i * 0.25) + Math.sin(t * 0.9 + i * 2.1) * h * 0.06;
      const g = ctx.createLinearGradient(0, yBase - h * 0.16, w, yBase + h * 0.16);
      if (i === 0) {
        g.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
        g.addColorStop(1, 'rgba(168, 85, 247, 0.16)');
      } else if (i === 1) {
        g.addColorStop(0, 'rgba(168, 85, 247, 0.18)');
        g.addColorStop(1, 'rgba(244, 114, 182, 0.22)');
      } else {
        g.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
        g.addColorStop(1, 'rgba(244, 114, 182, 0.14)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      ctx.bezierCurveTo(
        w * 0.35,
        yBase - h * 0.11 * Math.cos(t + i),
        w * 0.7,
        yBase + h * 0.11 * Math.sin(t * 0.8 + i),
        w,
        yBase + h * 0.04
      );
      ctx.lineTo(w, yBase + h * 0.22);
      ctx.lineTo(0, yBase + h * 0.22);
      ctx.closePath();
      ctx.fill();
    }
  } else if (type === 'galaxy') {
    ctx.globalCompositeOperation = 'screen';
    const neb = ctx.createRadialGradient(
      w * (0.5 + 0.12 * Math.sin(t * 0.6)),
      h * (0.4 + 0.1 * Math.cos(t * 0.5)),
      w * 0.05,
      w * 0.5,
      h * 0.45,
      w * 0.9
    );
    neb.addColorStop(0, `rgba(129, 140, 248, ${(0.28 + beat * 0.12).toFixed(3)})`);
    neb.addColorStop(0.5, 'rgba(168, 85, 247, 0.18)');
    neb.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 34; i++) {
      const sx = (((i * 193) % 100) / 100) * w;
      const sy = ((((i * 317) % 100) / 100 + t * 0.015) % 1) * h;
      const r = (1 + (i % 3) * 0.9) * (w / 720);
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.4 + i));
      ctx.fillStyle = i % 2 === 0 ? `rgba(186,230,253,${twinkle.toFixed(2)})` : `rgba(244,114,182,${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'rainbow-glow') {
    ctx.globalCompositeOperation = 'screen';
    const hueShift = (t * 28) % 360;
    const g1 = ctx.createRadialGradient(
      w * (0.25 + 0.2 * Math.sin(t * 0.8)),
      h * 0.25,
      10,
      w * 0.35,
      h * 0.3,
      w * 0.75
    );
    g1.addColorStop(0, `hsla(${hueShift}, 85%, 65%, ${(0.25 + beat * 0.14).toFixed(3)})`);
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(
      w * (0.75 - 0.18 * Math.cos(t * 0.7)),
      h * 0.78,
      10,
      w * 0.65,
      h * 0.75,
      w * 0.75
    );
    g2.addColorStop(0, `hsla(${(hueShift + 130) % 360}, 85%, 65%, 0.22)`);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  } else if (type === 'bokeh') {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 16; i++) {
      const px = (((i * 151) % 100) / 100) * w + Math.sin(t * 0.7 + i) * w * 0.04;
      const py = ((((i * 223) % 100) / 100 - t * (0.04 + (i % 3) * 0.012) + 10) % 1) * h;
      const rad = w * (0.05 + (i % 4) * 0.025) * (1 + beat * 0.12);
      const colors = ['103,232,249', '244,114,182', '192,132,252', '253,224,71'];
      const rgb = colors[i % colors.length];
      const bg = ctx.createRadialGradient(px, py, rad * 0.15, px, py, rad);
      bg.addColorStop(0, `rgba(${rgb}, 0.24)`);
      bg.addColorStop(0.7, `rgba(${rgb}, 0.09)`);
      bg.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'glow-particles') {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 24; i++) {
      const px = (((i * 137) % 100) / 100) * w + Math.sin(t * 1.1 + i) * w * 0.03;
      const py = ((((i * 211) % 100) / 100 - t * 0.08 + 10) % 1) * h;
      const r = (2.5 + (i % 4) * 1.8) * (w / 720);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(103, 232, 249, 0.6)' : 'rgba(244, 114, 182, 0.55)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function isInFaceSafeZone(
  nx: number,
  ny: number,
  faceBox: DetectedFaceBox | null
): number {
  const fx = faceBox ? faceBox.x : 0.26;
  const fy = faceBox ? faceBox.y : 0.22;
  const fw = faceBox ? faceBox.width : 0.48;
  const fh = faceBox ? faceBox.height : 0.4;
  if (nx >= fx && nx <= fx + fw && ny >= fy && ny <= fy + fh) {
    return 0.14; // Heavily attenuate particles over user face so face remains crisp & unobstructed
  }
  return 1;
}

function drawFourStar(ctx: CanvasRenderingContext2D, r: number): void {
  const ir = r * 0.34;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : ir;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawHeartShape(ctx: CanvasRenderingContext2D, size: number): void {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.25, s * 0.15, -s * 0.95, -s * 0.95, 0, -s * 0.32);
  ctx.bezierCurveTo(s * 0.95, -s * 0.95, s * 1.25, s * 0.15, 0, s * 0.85);
  ctx.closePath();
}

function drawFrontDecoration(
  ctx: CanvasRenderingContext2D,
  type: FrontDecorationType,
  w: number,
  h: number,
  t: number,
  beat: number,
  faceBox: DetectedFaceBox | null
): void {
  if (type === 'none') return;
  ctx.save();
  const scaleFactor = w / 720;

  if (type === 'hearts') {
    for (let i = 0; i < 14; i++) {
      // Favor outer left/right & top/bottom edges cleanly
      const sideBias = i % 2 === 0 ? 0.08 + ((i * 19) % 18) / 100 : 0.74 + ((i * 23) % 18) / 100;
      const nx = (sideBias + Math.sin(t * 1.1 + i) * 0.04 + 1) % 1;
      const ny = (((i * 0.17) - t * (0.09 + (i % 3) * 0.025) + 10) % 1);
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const size = (13 + (i % 4) * 5) * scaleFactor * (1 + beat * 0.25);

      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.rotate(Math.sin(t * 1.8 + i) * 0.22);
      ctx.globalAlpha = (0.72 + 0.2 * Math.sin(t * 2 + i)) * faceAtten;
      ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#f472b6';
      ctx.shadowColor = 'rgba(244, 114, 182, 0.7)';
      ctx.shadowBlur = 10;
      drawHeartShape(ctx, size);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'stars') {
    for (let i = 0; i < 18; i++) {
      const nx = ((i * 173) % 100) / 100;
      const ny = ((((i * 241) % 100) / 100 - t * 0.03 + 10) % 1);
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t * 3 + i * 1.2));
      const r = (9 + (i % 4) * 4) * scaleFactor * pulse * (1 + beat * 0.35);

      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.rotate(t * 0.8 + i);
      ctx.globalAlpha = 0.85 * faceAtten;
      ctx.fillStyle = i % 3 === 0 ? '#67e8f9' : i % 3 === 1 ? '#fde047' : '#e879f9';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      drawFourStar(ctx, r);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'flowers') {
    for (let i = 0; i < 14; i++) {
      const nx = ((((i * 197) % 100) / 100) + Math.sin(t * 0.9 + i) * 0.06 + 1) % 1;
      const ny = (((i * 0.14) + t * (0.075 + (i % 3) * 0.02)) % 1);
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const r = (10 + (i % 4) * 3.5) * scaleFactor;

      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.rotate(t * (0.9 + (i % 3) * 0.25) + i);
      ctx.globalAlpha = 0.82 * faceAtten;
      const petalCol = i % 2 === 0 ? '#fbcfe8' : '#f9a8d4';
      for (let p = 0; p < 5; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / 5);
        ctx.fillStyle = petalCol;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.65, r * 0.36, r * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'butterflies') {
    for (let i = 0; i < 7; i++) {
      const isLeft = i % 2 === 0;
      const nx = isLeft
        ? 0.09 + 0.12 * Math.abs(Math.sin(t * 0.55 + i))
        : 0.91 - 0.12 * Math.abs(Math.cos(t * 0.52 + i));
      const ny = ((0.12 + i * 0.13 + Math.sin(t * 0.9 + i * 1.4) * 0.07 + 1) % 0.88) + 0.06;
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const wingScale = 0.38 + 0.62 * Math.abs(Math.sin(t * 7.5 + i * 1.7));
      const sz = (16 + (i % 3) * 5) * scaleFactor;

      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.rotate((isLeft ? 0.35 : -0.35) + Math.sin(t * 2 + i) * 0.15);
      ctx.globalAlpha = 0.88 * faceAtten;
      ctx.fillStyle = i % 2 === 0 ? '#67e8f9' : '#f472b6';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 9;

      // Left & right flapping wings
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * wingScale, 1);
        ctx.beginPath();
        ctx.ellipse(sz * 0.55, -sz * 0.25, sz * 0.62, sz * 0.44, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(sz * 0.42, sz * 0.35, sz * 0.45, sz * 0.34, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  } else if (type === 'glitter') {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 28; i++) {
      const nx = ((i * 139) % 100) / 100;
      const ny = ((((i * 257) % 100) / 100 + t * 0.05) % 1);
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const sparkle = Math.pow(Math.abs(Math.sin(t * 3.6 + i * 0.9)), 3);
      const r = (4 + (i % 4) * 2.5) * scaleFactor * (0.4 + sparkle);
      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.globalAlpha = (0.35 + sparkle * 0.65) * faceAtten;
      ctx.fillStyle = i % 2 === 0 ? '#e0f2fe' : '#fbcfe8';
      drawFourStar(ctx, r);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'crystal') {
    for (let i = 0; i < 10; i++) {
      const sideX = i % 2 === 0 ? 0.07 + (i % 3) * 0.05 : 0.93 - (i % 3) * 0.05;
      const nx = sideX + Math.sin(t * 0.8 + i) * 0.03;
      const ny = ((0.1 + i * 0.09 + t * 0.04) % 0.86) + 0.07;
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const sz = (15 + (i % 3) * 6) * scaleFactor * (1 + beat * 0.18);

      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.rotate(t * 0.9 + i);
      ctx.globalAlpha = 0.78 * faceAtten;
      const cg = ctx.createLinearGradient(-sz, -sz, sz, sz);
      cg.addColorStop(0, 'rgba(186, 230, 253, 0.88)');
      cg.addColorStop(0.5, 'rgba(192, 132, 252, 0.68)');
      cg.addColorStop(1, 'rgba(244, 114, 182, 0.82)');
      ctx.fillStyle = cg;
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.2 * scaleFactor;
      drawDiamondPath(ctx, 0, 0, sz, sz * 1.45);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (type === 'chains') {
    // 3D Chrome Metallic Diagonal Chains + Floating Purple Neon Hearts
    const drawChainStrand = (x0: number, y0: number, x1: number, y1: number, offsetPhase: number) => {
      const steps = 16;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const angle = Math.atan2(dy, dx);
      for (let s = 0; s <= steps; s++) {
        const u = ((s / steps) + offsetPhase * 0.08) % 1;
        const px = x0 + dx * u;
        const py = y0 + dy * u;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle + (s % 2 === 0 ? 0.15 : -0.15));
        ctx.strokeStyle = s % 2 === 0 ? 'rgba(241, 245, 249, 0.92)' : 'rgba(196, 181, 253, 0.88)';
        ctx.shadowColor = 'rgba(168, 85, 247, 0.6)';
        ctx.shadowBlur = 5 * scaleFactor;
        ctx.lineWidth = 3.2 * scaleFactor;
        const lw = 22 * scaleFactor;
        const lh = 11 * scaleFactor;
        drawRoundedRectPath(ctx, -lw / 2, -lh / 2, lw, lh, lh / 2);
        ctx.stroke();
        ctx.restore();
      }
    };
    drawChainStrand(-w * 0.05, h * 0.12, w * 1.05, h * 0.45, t * 0.5);
    drawChainStrand(-w * 0.05, h * 0.58, w * 1.05, h * 0.92, t * 0.5 + 0.5);

    for (let i = 0; i < 8; i++) {
      const nx = (i % 2 === 0 ? 0.12 : 0.88) + Math.sin(t + i) * 0.04;
      const ny = ((i * 0.13 + t * 0.04) % 0.86) + 0.07;
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const sz = (14 + (i % 3) * 4) * scaleFactor * (1 + beat * 0.2);
      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.globalAlpha = 0.85 * faceAtten;
      ctx.fillStyle = '#c084fc';
      ctx.shadowColor = 'rgba(192, 132, 252, 0.85)';
      ctx.shadowBlur = 10 * scaleFactor;
      drawHeartShape(ctx, sz);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'bubbles') {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 16; i++) {
      const nx = (((i * 157) % 100) / 100 + Math.sin(t * 0.8 + i) * 0.05 + 1) % 1;
      const ny = (((i * 0.19) - t * (0.06 + (i % 3) * 0.02) + 10) % 1);
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      const r = (10 + (i % 4) * 6) * scaleFactor * (1 + beat * 0.16);
      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.globalAlpha = 0.72 * faceAtten;
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
      g.addColorStop(0.55, 'rgba(103, 232, 249, 0.25)');
      g.addColorStop(1, 'rgba(192, 132, 252, 0.65)');
      ctx.fillStyle = g;
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.lineWidth = 1.3 * scaleFactor;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (type === 'roses') {
    // Blooming neon pink roses around corners & edges + glowing hearts
    const drawNeonRose = (rx: number, ry: number, rad: number, rot: number, alpha: number) => {
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      for (let ring = 2; ring >= 0; ring--) {
        const rr = rad * (0.45 + ring * 0.28);
        const petals = 5 + ring;
        for (let p = 0; p < petals; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI * 2) / petals + ring * 0.4);
          ctx.fillStyle = ring === 2 ? '#f472b6' : ring === 1 ? '#fb7185' : '#fdf2f8';
          ctx.shadowColor = 'rgba(244, 114, 182, 0.7)';
          ctx.shadowBlur = 8 * scaleFactor;
          ctx.beginPath();
          ctx.ellipse(0, -rr * 0.52, rr * 0.44, rr * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    };
    const roseAnchors = [
      { nx: 0.12, ny: 0.88, r: 28 },
      { nx: 0.23, ny: 0.92, r: 21 },
      { nx: 0.88, ny: 0.1, r: 24 },
      { nx: 0.88, ny: 0.89, r: 22 },
    ];
    roseAnchors.forEach((ra, i) => {
      const sway = Math.sin(t * 1.1 + i) * 0.015;
      drawNeonRose(
        (ra.nx + sway) * w,
        ra.ny * h,
        ra.r * scaleFactor * (1 + beat * 0.12),
        t * 0.25 + i,
        0.92
      );
    });
    for (let i = 0; i < 8; i++) {
      const nx = i % 2 === 0 ? 0.12 + (i % 3) * 0.04 : 0.88 - (i % 3) * 0.04;
      const ny = (((i * 0.18) - t * 0.07 + 10) % 1);
      const faceAtten = isInFaceSafeZone(nx, ny, faceBox);
      ctx.save();
      ctx.translate(nx * w, ny * h);
      ctx.globalAlpha = 0.8 * faceAtten;
      ctx.fillStyle = '#f472b6';
      drawHeartShape(ctx, 13 * scaleFactor);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'clouds') {
    // Hanging golden 5-pointed stars from top edge + soft glowing dream clouds at bottom
    const hangStars = [
      { nx: 0.15, len: 0.14, r: 15 },
      { nx: 0.29, len: 0.09, r: 11 },
      { nx: 0.72, len: 0.11, r: 13 },
      { nx: 0.86, len: 0.17, r: 16 },
    ];
    hangStars.forEach((hs, idx) => {
      const swayX = Math.sin(t * 1.6 + idx * 1.3) * 0.014;
      const sx = (hs.nx + swayX) * w;
      const sy = hs.len * h;
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = 1.2 * scaleFactor;
      ctx.beginPath();
      ctx.moveTo(hs.nx * w, 0);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.translate(sx, sy);
      ctx.rotate(Math.sin(t * 1.8 + idx) * 0.2);
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = 'rgba(250, 204, 21, 0.9)';
      ctx.shadowBlur = 12 * scaleFactor;
      drawFivePointStarPath(ctx, hs.r * scaleFactor * (1 + beat * 0.2), hs.r * 0.45 * scaleFactor);
      ctx.fill();
      ctx.restore();
    });

    // Dreamy glowing clouds drifting across bottom edge
    for (let c = 0; c < 6; c++) {
      const cxCloud = (((c * 0.22 + t * 0.025) % 1.2) - 0.1) * w;
      const cyCloud = h * (0.91 + (c % 2) * 0.03);
      const rad = (52 + (c % 3) * 18) * scaleFactor;
      ctx.save();
      ctx.globalAlpha = 0.75;
      const cg = ctx.createRadialGradient(cxCloud, cyCloud - rad * 0.2, rad * 0.1, cxCloud, cyCloud, rad);
      cg.addColorStop(0, 'rgba(253, 242, 248, 0.85)');
      cg.addColorStop(0.55, 'rgba(232, 121, 249, 0.42)');
      cg.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cxCloud, cyCloud, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Shared frame renderer used identically by BOTH live 9:16 preview <canvas>
 * and client-side video export (ensures 100% visual parity).
 */
export function renderMotionTemplateFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: MotionRenderState
): void {
  ctx.fillStyle = '#070b18';
  ctx.fillRect(0, 0, width, height);

  if (state.sources.length === 0) return;

  const segDur = Math.max(0.8, state.segmentDurationSec);
  const loopT = Math.max(0, state.timeSec);
  const segIndex = Math.floor(loopT / segDur);
  const segLocalSec = loopT - segIndex * segDur;
  const segProgress = Math.max(0, Math.min(1, segLocalSec / segDur));

  const beat = sampleBeatEnergy(state.beatEnvelope, loopT, state.beatSyncEnabled);

  const layers = buildMotionLayers(
    state.profile,
    Math.max(5, state.collageCount || 6),
    segIndex,
    loopT
  );
  const transWindow = 0.38; // seconds at segment start for transitions
  const inTrans = segIndex > 0 && state.transition !== 'none' && segLocalSec < transWindow;
  const transRatio = inTrans ? Math.max(0, Math.min(1, segLocalSec / transWindow)) : 1;

  // Apply transition transform on main canvas group
  ctx.save();
  if (inTrans) {
    if (state.transition === 'spin') {
      const spinAngle = (1 - transRatio) * Math.PI * 1.5;
      const zoom = 0.68 + 0.32 * transRatio;
      ctx.translate(width / 2, height / 2);
      ctx.rotate(spinAngle);
      ctx.scale(zoom, zoom);
      ctx.translate(-width / 2, -height / 2);
      ctx.globalAlpha = Math.min(1, 0.3 + transRatio * 0.7);
    } else if (state.transition === 'swipe' || state.transition === 'slide') {
      const easeOut = 1 - Math.pow(1 - transRatio, 3);
      ctx.translate((1 - easeOut) * width * 0.48, 0);
      ctx.globalAlpha = Math.min(1, 0.4 + transRatio * 0.6);
    } else if (state.transition === 'fade' || state.transition === 'dissolve') {
      ctx.globalAlpha = Math.min(1, 0.28 + transRatio * 0.72);
    }
  }

  // Draw full-screen backdrop first, then ambient back decoration over backdrop, then foreground frames
  const backdropLayer = layers.find((l) => l.role === 'backdrop');
  const fgLayers = layers.filter((l) => l.role !== 'backdrop');

  if (backdropLayer) {
    const srcIdx = (segIndex + backdropLayer.clipOffset) % state.sources.length;
    const src = state.sources[srcIdx];
    if (src) {
      const kf = evaluateKeyframes(backdropLayer.keyframes, segProgress, backdropLayer.easing);
      renderSingleLayerCard(
        ctx,
        src,
        width,
        height,
        kf,
        backdropLayer.frameStyle,
        state.cssFilter,
        loopT,
        beat,
        false
      );
    }
  }

  // Back animated decoration blended over full-screen backdrop (aurora, galaxy, rainbow-glow, bokeh, particles)
  drawBackDecoration(ctx, state.backDecoration, width, height, loopT, beat);

  // Galaxy Star swirling cosmic spiral vortex rings behind hero frames
  if (state.profile === 'galaxy-star') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(width * 0.5, height * 0.48);
    ctx.rotate(loopT * 0.35);
    for (let r = 0; r < 3; r++) {
      const rx = width * (0.28 + r * 0.14);
      const ry = width * (0.14 + r * 0.08);
      ctx.strokeStyle =
        r % 2 === 0 ? 'rgba(103, 232, 249, 0.45)' : 'rgba(216, 180, 254, 0.42)';
      ctx.lineWidth = Math.max(1.8, width * 0.004);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, r * 0.42, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Circle Motion concentric glowing orbital track rings
  if (state.profile === 'circle-motion') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.25)';
    ctx.lineWidth = Math.max(1.5, width * 0.003);
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.5, width * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const layer of fgLayers) {
    const srcIdx = (segIndex + layer.clipOffset) % state.sources.length;
    const src = state.sources[srcIdx];
    if (!src) continue;

    // Normalize layer phase smoothly so motion keeps flowing without freezing
    const rawLayerT =
      ((segProgress - layer.startRatio) / Math.max(0.2, layer.durationRatio)) * layer.speed;
    const loopedLayerT = rawLayerT <= 1 ? Math.max(0, rawLayerT) : 1 - (rawLayerT % 1);

    const kf = evaluateKeyframes(layer.keyframes, loopedLayerT, layer.easing);

    // Subtle directional motion blur ghost pass when velocity or layer blur is enabled
    if (layer.motionBlur > 0.22) {
      const prevT = Math.max(0, loopedLayerT - 0.035);
      const prevKf = evaluateKeyframes(layer.keyframes, prevT, layer.easing);
      const dist = Math.hypot(kf.x - prevKf.x, kf.y - prevKf.y);
      if (dist > 0.002) {
        const ghostKf: MotionKeyframe = {
          ...prevKf,
          opacity: kf.opacity * 0.28 * layer.motionBlur,
        };
        renderSingleLayerCard(
          ctx,
          src,
          width,
          height,
          ghostKf,
          layer.frameStyle,
          state.cssFilter,
          loopT - 0.04,
          beat
        );
      }
    }

    renderSingleLayerCard(
      ctx,
      src,
      width,
      height,
      kf,
      layer.frameStyle,
      state.cssFilter,
      loopT,
      beat
    );
  }
  ctx.restore();

  // Flash transition strobe burst
  if (inTrans && state.transition === 'flash') {
    const flashAlpha = Math.max(0, (1 - transRatio) * 0.75);
    ctx.save();
    ctx.fillStyle = `rgba(224, 242, 254, ${flashAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Beauty filter subtle ambient tint overlay
  const tint = getBeautyOverlayTintCss(state.filterPreset);
  if (tint?.background) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(width * 0.5, height * 0.4, width * 0.05, width * 0.5, height * 0.45, width * 0.8);
    g.addColorStop(0, 'rgba(244, 114, 182, 0.1)');
    g.addColorStop(1, 'rgba(34, 211, 238, 0.05)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Active clip face detection (adaptive 20ms interval + 60fps velocity prediction) + face enhancement + face-safe zone
  const primarySrc = state.sources[segIndex % state.sources.length];
  let detectedFace: DetectedFaceBox | null = null;
  if (state.faceTracker && primarySrc) {
    detectedFace = state.faceTracker.detectFromSource(primarySrc.element, false, 20, width, height, 'cover');
  }
  if (hasActiveFaceEffects(state.faceEffects) && primarySrc) {
    drawFaceEffectsOnCanvas(
      ctx,
      width,
      height,
      detectedFace,
      state.faceEffects,
      state.filterIntensity > 0 ? state.filterIntensity : 75,
      loopT,
      primarySrc.element instanceof HTMLVideoElement ? primarySrc.element : null,
      false,
      'cover'
    );
  }

  // Foreground animated decorations (hearts, stars, flowers, butterflies, glitter, crystal) with face-safe zone
  drawFrontDecoration(ctx, state.frontDecoration, width, height, loopT, beat, detectedFace);

  // Beat-sync perimeter aura pulse when music beat triggers
  if (beat > 0.35 && state.beatSyncEnabled) {
    ctx.save();
    ctx.strokeStyle = `rgba(103, 232, 249, ${(beat * 0.42).toFixed(3)})`;
    ctx.lineWidth = Math.max(3, width * 0.008);
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, width - ctx.lineWidth, height - ctx.lineWidth);
    ctx.restore();
  }

  // Crisp Text Overlay
  if (state.textOverlay && (state.textOverlay.text?.trim() || state.textOverlay.subtitle?.trim())) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = state.textOverlay.color || '#FFFFFF';
    const baseY = Math.round(height * 0.2);
    if (state.textOverlay.text?.trim()) {
      ctx.font = `700 ${Math.round(width * 0.052)}px "${state.textOverlay.font || 'Outfit'}", sans-serif`;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 12;
      ctx.fillText(state.textOverlay.text.trim(), width / 2, baseY, width * 0.86);
    }
    if (state.textOverlay.subtitle?.trim()) {
      ctx.font = `600 ${Math.round(width * 0.027)}px "${state.textOverlay.font || 'Outfit'}", sans-serif`;
      ctx.shadowBlur = 6;
      ctx.fillText(state.textOverlay.subtitle.trim(), width / 2, baseY + Math.round(width * 0.058), width * 0.84);
    }
    ctx.restore();
  }
}

import * as THREE from 'three';

export interface Gift3DAnimContext {
  p: number; // normalized progress 0..1
  tSec: number;
  dtSec: number;
  aspect: number;
  triggerBurst: (colorHex: number, kind?: 'heart' | 'star' | 'bubble' | 'spark', count?: number) => void;
}

export interface BuiltGift3DScene {
  root: THREE.Group;
  update: (ctx: Gift3DAnimContext) => void;
  baseScale?: number;
}

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = true;
    return true;
  }
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCachedTexture(
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getSesameBunTexture(): THREE.CanvasTexture {
  return makeCachedTexture('sesame_bun', 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f59e0b');
    g.addColorStop(0.7, '#d97706');
    g.addColorStop(1, '#b45309');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fef3c7';
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 53) % 230) + 12;
      const sy = ((i * 97) % 160) + 12;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((i * 1.1) % Math.PI);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
}

export function getPizzaCheeseTexture(): THREE.CanvasTexture {
  return makeCachedTexture('pizza_cheese', 256, (ctx, w, h) => {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#f59e0b';
      ctx.beginPath();
      ctx.arc((i * 71) % w, (i * 113) % h, 8 + (i % 10), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#15803d';
    for (let i = 0; i < 36; i++) {
      ctx.fillRect((i * 89) % w, (i * 47) % h, 4, 2);
    }
  });
}

export function getWaffleTexture(): THREE.CanvasTexture {
  return makeCachedTexture('waffle_grid', 256, (ctx, w, h) => {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 6;
    const step = 32;
    for (let x = -w; x < w * 2; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + w, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  });
}

export function getWatermelonTexture(): THREE.CanvasTexture {
  return makeCachedTexture('watermelon_rind', 256, (ctx, w, h) => {
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#14532d';
    for (let s = 0; s < 8; s++) {
      const baseX = (s / 8) * w;
      ctx.beginPath();
      ctx.moveTo(baseX, 0);
      for (let y = 0; y <= h; y += 16) {
        ctx.lineTo(baseX + 10 + Math.sin(y * 0.12 + s) * 6, y);
      }
      for (let y = h; y >= 0; y -= 16) {
        ctx.lineTo(baseX + Math.sin(y * 0.12 + s) * 6, y);
      }
      ctx.closePath();
      ctx.fill();
    }
  });
}

export function getStrawberryTexture(): THREE.CanvasTexture {
  return makeCachedTexture('strawberry_skin', 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fb7185');
    g.addColorStop(0.5, '#e11d48');
    g.addColorStop(1, '#9f1239');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fde047';
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 12; c++) {
        const x = (c / 12) * w + (r % 2 === 0 ? 10 : 0);
        const y = (r / 10) * h + 10;
        ctx.beginPath();
        ctx.ellipse(x, y, 2.2, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

export function getPineappleTexture(): THREE.CanvasTexture {
  return makeCachedTexture('pineapple_scales', 256, (ctx, w, h) => {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 4;
    const step = 32;
    for (let x = -w; x < w * 2; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + w, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.fillStyle = '#fef08a';
    for (let y = 16; y < h; y += step) {
      for (let x = 16; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

export function getPlanetTexture(variant: 'cosmic' | 'saturn' | 'nebula'): THREE.CanvasTexture {
  return makeCachedTexture(`planet_${variant}`, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    if (variant === 'saturn') {
      g.addColorStop(0, '#fde68a');
      g.addColorStop(0.4, '#f59e0b');
      g.addColorStop(0.75, '#7c3aed');
      g.addColorStop(1, '#38bdf8');
    } else if (variant === 'nebula') {
      g.addColorStop(0, '#ec4899');
      g.addColorStop(0.5, '#8b5cf6');
      g.addColorStop(1, '#06b6d4');
    } else {
      g.addColorStop(0, '#0284c7');
      g.addColorStop(0.5, '#6366f1');
      g.addColorStop(1, '#22d3ee');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 14; i++) {
      ctx.fillRect(0, (i * 19) % h, w, 4 + (i % 6));
    }
  });
}

export function createHeartGeometry(scale = 0.25): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.25 * scale);
  s.bezierCurveTo(0, 0.55 * scale, -0.5 * scale, 0.55 * scale, -0.5 * scale, 0.2 * scale);
  s.bezierCurveTo(-0.5 * scale, -0.15 * scale, 0, -0.35 * scale, 0, -0.6 * scale);
  s.bezierCurveTo(0, -0.35 * scale, 0.5 * scale, -0.15 * scale, 0.5 * scale, 0.2 * scale);
  s.bezierCurveTo(0.5 * scale, 0.55 * scale, 0, 0.55 * scale, 0, 0.25 * scale);
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.14 * scale,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.05 * scale,
    bevelThickness: 0.05 * scale,
  });
}

export function createCrystalStarGeometry(outerR = 1.0, innerR = 0.44, depth = 0.34): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(ang) * r;
    const y = -Math.sin(ang) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * 0.45,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: depth * 0.28,
    bevelThickness: depth * 0.35,
  });
  geo.center();
  return geo;
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

export function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      for (const m of mat) m.dispose();
    } else if (mat) {
      mat.dispose();
    }
  });
}

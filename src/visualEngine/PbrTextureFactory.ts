import * as THREE from 'three';

export interface PbrTextureSet {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  dispose: () => void;
}

export interface FurShellTextureSet {
  alphaMask: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface ExtractedReferencePalette {
  primaryColor: string;
  secondaryColor: string;
  maneOrHairColor: string;
  eyeColor: string;
  accentGlowColor: string;
  sampledPixels: number;
  note: string;
}

function seededRand(seed: number): () => number {
  let s = seed | 0 || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const col = new THREE.Color(hex);
  return [Math.round(col.r * 255), Math.round(col.g * 255), Math.round(col.b * 255)];
}

/**
 * Generates an OpenGL tangent-space NormalMap CanvasTexture from a grayscale height buffer [0..1].
 */
function heightBufferToNormalTexture(
  height: Float32Array,
  size: number,
  strength: number,
  repeat = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const d = img.data;
    const at = (x: number, y: number) => {
      const wx = ((x % size) + size) % size;
      const wy = ((y % size) + size) % size;
      return height[wy * size + wx];
    };

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
        const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
        const len = Math.sqrt(dx * dx + dy * dy + 1);
        const nx = (-dx / len) * 0.5 + 0.5;
        const ny = (-dy / len) * 0.5 + 0.5;
        const nz = (1 / len) * 0.5 + 0.5;
        const idx = (y * size + x) * 4;
        d[idx] = Math.round(nx * 255);
        d[idx + 1] = Math.round(ny * 255);
        d[idx + 2] = Math.round(nz * 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates high-detail directional fur PBR maps (Albedo + Tangent Normal + Roughness)
 * with optional cybernetic filigree circuitry accent lines matching Jivlo's Royal Lion aesthetic.
 */
export function createCoatOrSkinPbrTextures(options: {
  size?: number;
  primaryHex: string;
  secondaryHex: string;
  accentGlowHex: string;
  mode: 'fur' | 'skin';
  cyberMarkings?: boolean;
  seed?: number;
}): PbrTextureSet {
  const size = options.size ?? 512;
  const rand = seededRand(options.seed ?? 4091);
  const [pr, pg, pb] = hexToRgb(options.primaryHex);
  const [sr, sg, sb] = hexToRgb(options.secondaryHex);
  const [ar, ag, ab] = hexToRgb(options.accentGlowHex);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;

  const heightBuf = new Float32Array(size * size);
  const aCtx = albedoCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  if (aCtx && rCtx) {
    // Base gradient from dorsal primary to ventral warm underbelly tone
    const grad = aCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, rgbToHex(pr * 0.92, pg * 0.92, pb * 0.92));
    grad.addColorStop(0.55, rgbToHex(pr, pg, pb));
    grad.addColorStop(1, rgbToHex(sr, sg, sb));
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, size, size);

    // Base roughness (fur is ~0.68-0.88; skin ~0.46-0.58)
    const baseRough = options.mode === 'skin' ? 128 : 196;
    rCtx.fillStyle = `rgb(${baseRough},${baseRough},${baseRough})`;
    rCtx.fillRect(0, 0, size, size);

    if (options.mode === 'fur') {
      const strandCount = Math.floor(size * 18);
      for (let i = 0; i < strandCount; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const len = (size / 512) * (10 + rand() * 18);
        const tilt = (rand() - 0.5) * 3.8;
        const shade = 0.72 + rand() * 0.48;
        const cr = Math.min(255, Math.round(pr * shade));
        const cg = Math.min(255, Math.round(pg * shade));
        const cb = Math.min(255, Math.round(pb * shade));
        aCtx.strokeStyle = `rgba(${cr},${cg},${cb},0.55)`;
        aCtx.lineWidth = Math.max(1, (size / 512) * (0.9 + rand() * 1.4));
        aCtx.beginPath();
        aCtx.moveTo(x, y);
        aCtx.lineTo(x + tilt, y + len);
        aCtx.stroke();

        const rVal = Math.round(165 + rand() * 70);
        rCtx.strokeStyle = `rgba(${rVal},${rVal},${rVal},0.45)`;
        rCtx.lineWidth = aCtx.lineWidth;
        rCtx.beginPath();
        rCtx.moveTo(x, y);
        rCtx.lineTo(x + tilt, y + len);
        rCtx.stroke();
      }
    } else {
      // Micro-pores & subtle skin subsurface freckles
      const poreCount = Math.floor(size * 10);
      for (let i = 0; i < poreCount; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const rad = Math.max(0.8, (size / 512) * (0.8 + rand() * 1.6));
        const delta = rand() > 0.5 ? 12 : -12;
        aCtx.fillStyle = `rgba(${Math.max(0, Math.min(255, pr + delta))},${Math.max(0, Math.min(255, pg + delta))},${Math.max(0, Math.min(255, pb + delta))},0.22)`;
        aCtx.beginPath();
        aCtx.arc(x, y, rad, 0, Math.PI * 2);
        aCtx.fill();

        const rv = Math.round(115 + rand() * 38);
        rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.35)`;
        rCtx.beginPath();
        rCtx.arc(x, y, rad * 1.1, 0, Math.PI * 2);
        rCtx.fill();
      }
    }

    if (options.cyberMarkings) {
      aCtx.strokeStyle = `rgba(${ar},${ag},${ab},0.42)`;
      aCtx.lineWidth = Math.max(1.2, size / 280);
      const traces = 24;
      for (let i = 0; i < traces; i++) {
        let cx = rand() * size;
        let cy = rand() * size;
        aCtx.beginPath();
        aCtx.moveTo(cx, cy);
        for (let seg = 0; seg < 4; seg++) {
          cx += (rand() - 0.5) * (size * 0.16);
          cy += (rand() - 0.5) * (size * 0.16);
          aCtx.lineTo(cx, cy);
        }
        aCtx.stroke();
      }
    }

    // Build heightfield from luminance of albedo canvas for crisp micro-normal detail
    const aData = aCtx.getImageData(0, 0, size, size).data;
    for (let i = 0; i < size * size; i++) {
      const idx = i * 4;
      heightBuf[i] = (aData[idx] * 0.299 + aData[idx + 1] * 0.587 + aData[idx + 2] * 0.114) / 255;
    }
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.colorSpace = THREE.NoColorSpace;
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;

  const normal = heightBufferToNormalTexture(heightBuf, size, options.mode === 'fur' ? 3.2 : 1.6);

  return {
    albedo,
    normal,
    roughness,
    dispose: () => {
      albedo.dispose();
      normal.dispose();
      roughness.dispose();
    },
  };
}

/**
 * Generates dense per-strand alpha + normal textures for Multi-Shell Volumetric 3D Fur.
 * Each outer shell threshold discards empty space between hairs to reveal deep layered hair volume.
 */
export function createFurShellTextures(size = 256, seed = 8821): FurShellTextureSet {
  const rand = seededRand(seed);
  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const ctx = alphaCanvas.getContext('2d');
  const heightBuf = new Float32Array(size * size);

  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, size, size);

    const tuftCount = size * 18;
    for (let i = 0; i < tuftCount; i++) {
      const x = Math.floor(rand() * size);
      const y = Math.floor(rand() * size);
      const height = 0.28 + rand() * 0.72;
      const g = Math.round(height * 255);
      const radius = 0.85 + rand() * 1.45;
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 1.4, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const data = ctx.getImageData(0, 0, size, size).data;
    for (let i = 0; i < size * size; i++) {
      heightBuf[i] = data[i * 4] / 255;
    }
  }

  const alphaMask = new THREE.CanvasTexture(alphaCanvas);
  alphaMask.wrapS = THREE.RepeatWrapping;
  alphaMask.wrapT = THREE.RepeatWrapping;
  alphaMask.colorSpace = THREE.NoColorSpace;
  alphaMask.needsUpdate = true;

  const normalMap = heightBufferToNormalTexture(heightBuf, size, 3.8, 3);

  return {
    alphaMask,
    normalMap,
    dispose: () => {
      alphaMask.dispose();
      normalMap.dispose();
    },
  };
}

/**
 * Generates radial Iris + Pupil physical eye texture.
 */
export function createIrisTexture(eyeHex: string, size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRand(991);
  const [ir, ig, ib] = hexToRgb(eyeHex);

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    // Sclera white-ivory edge
    ctx.fillStyle = '#ede8dc';
    ctx.fillRect(0, 0, size, size);

    // Dark limbal ring
    const irisRad = size * 0.36;
    const limbal = ctx.createRadialGradient(cx, cy, irisRad * 0.2, cx, cy, irisRad);
    limbal.addColorStop(0, rgbToHex(Math.min(255, ir * 1.25), Math.min(255, ig * 1.25), Math.min(255, ib * 1.25)));
    limbal.addColorStop(0.76, rgbToHex(ir, ig, ib));
    limbal.addColorStop(0.96, rgbToHex(ir * 0.35, ig * 0.35, ib * 0.35));
    limbal.addColorStop(1, '#d8d2c5');
    ctx.fillStyle = limbal;
    ctx.beginPath();
    ctx.arc(cx, cy, irisRad, 0, Math.PI * 2);
    ctx.fill();

    // Radial iris fibers
    for (let i = 0; i < 160; i++) {
      const ang = (i / 160) * Math.PI * 2 + (rand() - 0.5) * 0.04;
      const r0 = irisRad * (0.28 + rand() * 0.1);
      const r1 = irisRad * (0.85 + rand() * 0.1);
      ctx.strokeStyle = `rgba(255,244,210,${0.12 + rand() * 0.22})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }

    // Crisp dark pupil
    ctx.fillStyle = '#07080d';
    ctx.beginPath();
    ctx.arc(cx, cy, irisRad * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates PBR Bark or Rock texture set for realistic 3D environments.
 */
export function createTerrainSurfacePbr(
  kind: 'bark' | 'rock' | 'sand',
  size = 256
): PbrTextureSet {
  const rand = seededRand(kind === 'bark' ? 313 : kind === 'rock' ? 727 : 909);
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const heightBuf = new Float32Array(size * size);

  const aCtx = albedoCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  if (aCtx && rCtx) {
    if (kind === 'bark') {
      aCtx.fillStyle = '#2d241b';
      aCtx.fillRect(0, 0, size, size);
      rCtx.fillStyle = '#d8d8d8';
      rCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < size * 2.5; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const h = 18 + rand() * 48;
        const w = 1.5 + rand() * 4;
        const shade = rand() > 0.45 ? '#3d3024' : '#1b1510';
        aCtx.fillStyle = shade;
        aCtx.fillRect(x, y, w, h);
      }
    } else if (kind === 'rock') {
      aCtx.fillStyle = '#474f59';
      aCtx.fillRect(0, 0, size, size);
      rCtx.fillStyle = '#c8c8c8';
      rCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < size * 4; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 3 + rand() * 14;
        const lum = Math.round(54 + rand() * 62);
        aCtx.fillStyle = `rgba(${lum},${lum + 4},${lum + 10},0.35)`;
        aCtx.beginPath();
        aCtx.arc(x, y, r, 0, Math.PI * 2);
        aCtx.fill();
      }
    } else {
      aCtx.fillStyle = '#d9bf8e';
      aCtx.fillRect(0, 0, size, size);
      rCtx.fillStyle = '#dadada';
      rCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < size * 6; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const lum = Math.round(196 + rand() * 44);
        aCtx.fillStyle = `rgba(${lum},${Math.round(lum * 0.88)},${Math.round(lum * 0.65)},0.32)`;
        aCtx.fillRect(x, y, 2, 1.5);
      }
    }

    const d = aCtx.getImageData(0, 0, size, size).data;
    for (let i = 0; i < size * size; i++) {
      heightBuf[i] = d[i * 4] / 255;
    }
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.colorSpace = THREE.NoColorSpace;
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;

  const normal = heightBufferToNormalTexture(heightBuf, size, kind === 'bark' ? 3.5 : 2.6);

  return {
    albedo,
    normal,
    roughness,
    dispose: () => {
      albedo.dispose();
      normal.dispose();
      roughness.dispose();
    },
  };
}

/**
 * Extracts real color palette tones from a user-provided or reference image URL.
 * Honestly performs 2D pixel sampling to drive PBR coat/hair/eye materials on the 3D skinned rig —
 * does NOT fabricate neural 3D photogrammetry.
 */
export async function extractReferencePalette(imageUrl: string): Promise<ExtractedReferencePalette> {
  const fallback: ExtractedReferencePalette = {
    primaryColor: '#c98a3c',
    secondaryColor: '#f3d7a2',
    maneOrHairColor: '#6d431b',
    eyeColor: '#f5b82e',
    accentGlowColor: '#38bdf8',
    sampledPixels: 0,
    note: 'Menggunakan palet PBR Singa Emas bawaan (ekstraksi piksel gambar membutuhkan URL dengan izin CORS/lokal).',
  };

  if (typeof document === 'undefined' || !imageUrl) return fallback;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = 48;
        const h = 48;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fallback);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;

        let midR = 0, midG = 0, midB = 0, midN = 0;
        let darkR = 0, darkG = 0, darkB = 0, darkN = 0;
        let lightR = 0, lightG = 0, lightB = 0, lightN = 0;
        let cyanR = 0, cyanG = 0, cyanB = 0, cyanN = 0;

        for (let y = Math.floor(h * 0.15); y < Math.floor(h * 0.85); y++) {
          for (let x = Math.floor(w * 0.2); x < Math.floor(w * 0.8); x++) {
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
            if (b > r + 28 && lum > 0.35) {
              cyanR += r; cyanG += g; cyanB += b; cyanN++;
            } else if (lum < 0.32 && lum > 0.06) {
              darkR += r; darkG += g; darkB += b; darkN++;
            } else if (lum > 0.66) {
              lightR += r; lightG += g; lightB += b; lightN++;
            } else if (lum >= 0.32 && lum <= 0.66) {
              midR += r; midG += g; midB += b; midN++;
            }
          }
        }

        const primaryColor = midN > 8 ? rgbToHex(midR / midN, midG / midN, midB / midN) : fallback.primaryColor;
        const secondaryColor = lightN > 8 ? rgbToHex(lightR / lightN, lightG / lightN, lightB / lightN) : fallback.secondaryColor;
        const maneOrHairColor = darkN > 8 ? rgbToHex(darkR / darkN, darkG / darkN, darkB / darkN) : fallback.maneOrHairColor;
        const accentGlowColor = cyanN > 4 ? rgbToHex(cyanR / cyanN, cyanG / cyanN, cyanB / cyanN) : fallback.accentGlowColor;

        resolve({
          primaryColor,
          secondaryColor,
          maneOrHairColor,
          eyeColor: '#f5b82e',
          accentGlowColor,
          sampledPixels: w * h,
          note: 'Palet warna & aksen PBR berhasil diekstrak dari gambar referensi ke model 3D volumetrik lokal (bukan rekonstruksi mesh AI Cloud).',
        });
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = imageUrl;
  });
}

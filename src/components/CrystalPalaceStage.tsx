import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { playCrystalPalaceAudio, type CrystalPalaceAudioHandle } from '../utils/crystalPalaceAudio';

export const CRYSTAL_PALACE_IMAGE_URL =
  '/assets/aistudio/Screenshot_20261212-192237_5a00d71f.png';
export const CRYSTAL_PALACE_DURATION_MS = 5000;

interface CrystalPalaceStageProps {
  muted?: boolean;
  lightweightMode?: boolean;
  onComplete?: () => void;
}

const IMAGE_ASPECT = 696 / 1263;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeInOutSine(x: number): number {
  const c = clamp01(x);
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      (testCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (testCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,248,220,0.88)');
    grad.addColorStop(0.62, 'rgba(216,180,254,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCloudPuffTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const puffs = [
      { x: 128, y: 132, r: 90, a: 0.45 },
      { x: 88, y: 136, r: 68, a: 0.36 },
      { x: 168, y: 136, r: 68, a: 0.36 },
      { x: 118, y: 108, r: 64, a: 0.34 },
      { x: 146, y: 112, r: 60, a: 0.32 },
    ];
    for (const p of puffs) {
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(248, 250, 255, ${p.a})`);
      grad.addColorStop(0.45, `rgba(216, 212, 252, ${p.a * 0.55})`);
      grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Full-screen 9:16 5-second Istana Kristal (25,000 Star) 3D Drone Orbit Stage:
 * - Preserves the exact uploaded Crystal Palace artwork unchanged (zero crop, zero text, zero watermark)
 * - True 180-degree cinematic drone camera orbit from left (-90°) to right (+90°), starting far & gliding close
 * - 3D surrounding drifting clouds, cascading waterfall particles, shimmering water pool, twinkling crystals,
 *   pulsing golden sanctuary lights, flying magical bokeh motes, and finale golden sparkle burst + glow
 */
export const CrystalPalaceStage: React.FC<CrystalPalaceStageProps> = ({
  muted = false,
  lightweightMode = false,
  onComplete,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const flashOverlayRef = useRef<HTMLDivElement | null>(null);
  const fallbackImgRef = useRef<HTMLImageElement | null>(null);
  const audioHandleRef = useRef<CrystalPalaceAudioHandle | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    audioHandleRef.current?.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    audioHandleRef.current = playCrystalPalaceAudio({ muted });

    const isSoftwareGl = detectSoftwareWebGL();
    const disposables: Array<{ dispose: () => void }> = [];
    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let isUnmounted = false;
    let use2DFallback = false;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, lightweightMode ? 1.5 : 2)
      );
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      host.appendChild(renderer.domElement);
    } catch {
      use2DFallback = true;
    }

    if (use2DFallback || !renderer) {
      // Ultra-graceful CSS fallback if WebGL is completely disabled
      if (fallbackImgRef.current) {
        fallbackImgRef.current.style.opacity = '1';
      }
      const startFallback = performance.now();
      const tickFallback = (now: number) => {
        if (isUnmounted) return;
        const t = Math.min(5.0, (now - startFallback) / 1000);
        const u = t / 5.0;
        const imgEl = fallbackImgRef.current;
        if (imgEl && !prefersReducedMotion) {
          const angleDeg = -14 + 28 * easeInOutSine(u);
          const scale = 0.85 + 0.2 * easeOutCubic(u);
          imgEl.style.transform = `perspective(900px) rotateY(${angleDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        }
        if (t >= 5.0) {
          onCompleteRef.current?.();
          return;
        }
        frameId = window.requestAnimationFrame(tickFallback);
      };
      frameId = window.requestAnimationFrame(tickFallback);
      return () => {
        isUnmounted = true;
        if (frameId) window.cancelAnimationFrame(frameId);
        audioHandleRef.current?.stop();
        audioHandleRef.current = null;
      };
    }

    const activeRenderer = renderer;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090b1d);
    scene.fog = new THREE.FogExp2(0x110e29, 0.014);

    const camera = new THREE.PerspectiveCamera(44, 9 / 16, 0.1, 180);

    const syncRendererSize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      activeRenderer.setSize(width, height, false);
    };
    syncRendererSize();
    window.addEventListener('resize', syncRendererSize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncRendererSize();
          })
        : null;
    resizeObserver?.observe(host);

    // ------------------------------------------------------------------
    // 1. 3D Deep Cosmic Sky & Nebula Dome (orbits naturally in 3D space)
    // ------------------------------------------------------------------
    const skyGeo = new THREE.SphereGeometry(72, 32, 24);
    disposables.push(skyGeo);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 deepNight = vec3(0.035, 0.045, 0.115);
          vec3 violetMid = vec3(0.115, 0.082, 0.245);
          vec3 horizonGlow = vec3(0.16, 0.11, 0.30);
          vec3 col = mix(horizonGlow, violetMid, smoothstep(0.2, 0.55, h));
          col = mix(col, deepNight, smoothstep(0.55, 0.95, h));
          // Gentle drifting cosmic nebula waves
          float wave1 = sin(dir.x * 4.5 + uTime * 0.35) * cos(dir.y * 5.0 - uTime * 0.2);
          float wave2 = cos(dir.z * 3.8 - uTime * 0.28) * sin(dir.y * 4.2 + 1.1);
          float neb = clamp((wave1 + wave2) * 0.25 + 0.35, 0.0, 1.0) * smoothstep(0.42, 0.85, h);
          col += vec3(0.24, 0.08, 0.30) * neb * 0.42;
          col += vec3(0.06, 0.16, 0.32) * (1.0 - neb) * smoothstep(0.45, 0.9, h) * 0.3;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    disposables.push(skyMat);
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // ------------------------------------------------------------------
    // 2. 3D Starfield Surrounding the Sanctuary
    // ------------------------------------------------------------------
    const glowTex = createSoftGlowTexture();
    const cloudTex = createCloudPuffTexture();
    disposables.push(glowTex, cloudTex);

    const starCount = lightweightMode ? 320 : 620;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starColorChoices = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xfde68a),
      new THREE.Color(0xf5d0fe),
    ];
    for (let i = 0; i < starCount; i += 1) {
      const r = 24 + Math.random() * 34;
      const phi = Math.random() * Math.PI * 2;
      const cosTheta = Math.random() * 0.92 - 0.1; // upper & mid sky
      const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
      starPositions[i * 3] = r * sinTheta * Math.cos(phi);
      starPositions[i * 3 + 1] = r * cosTheta + 3;
      starPositions[i * 3 + 2] = r * sinTheta * Math.sin(phi);
      const c = starColorChoices[i % starColorChoices.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    disposables.push(starGeo);

    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(starMat);
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // ------------------------------------------------------------------
    // 3. Hero Crystal Palace 3D Relief (Exact Unmodified Artwork Texture)
    // ------------------------------------------------------------------
    const palaceGroup = new THREE.Group();
    scene.add(palaceGroup);

    const texLoader = new THREE.TextureLoader();
    const palaceTex = texLoader.load(CRYSTAL_PALACE_IMAGE_URL, () => {
      if (!isUnmounted && fallbackImgRef.current) {
        fallbackImgRef.current.style.opacity = '0';
      }
    });
    palaceTex.colorSpace = THREE.SRGBColorSpace;
    palaceTex.minFilter = THREE.LinearMipmapLinearFilter;
    palaceTex.magFilter = THREE.LinearFilter;
    palaceTex.anisotropy = Math.min(8, activeRenderer.capabilities.getMaxAnisotropy());
    disposables.push(palaceTex);

    const palaceH = 10.6;
    const palaceW = palaceH * IMAGE_ASPECT;
    const palaceGeo = new THREE.PlaneGeometry(palaceW, palaceH, 48, 72);
    disposables.push(palaceGeo);

    const palaceMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uMap: { value: palaceTex },
        uTime: { value: 0 },
        uFinaleBoost: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          // Subtle architectural 3D relief so 180-deg drone parallax feels dimensional
          // without altering palace silhouette or proportions
          float cx = 1.0 - smoothstep(0.0, 0.36, abs(uv.x - 0.5));
          float domeZone = smoothstep(0.40, 0.65, uv.y) * (1.0 - smoothstep(0.68, 0.86, uv.y));
          float archZone = smoothstep(0.20, 0.42, uv.y) * (1.0 - smoothstep(0.45, 0.65, uv.y));
          float fgCluster = (1.0 - smoothstep(0.0, 0.30, uv.y)) * smoothstep(0.08, 0.26, uv.y);
          pos.z += cx * (domeZone * 0.42 + archZone * 0.56) + fgCluster * 0.38;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uTime;
        uniform float uFinaleBoost;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec2 uv = vUv;

          // Subtle animated waterfall flow inside the 4 lower waterfall zones (y in [0.02..0.19])
          float wfBand = smoothstep(0.01, 0.04, uv.y) * (1.0 - smoothstep(0.15, 0.20, uv.y));
          float wfX1 = exp(-pow((uv.x - 0.055) / 0.032, 2.0));
          float wfX2 = exp(-pow((uv.x - 0.278) / 0.036, 2.0));
          float wfX3 = exp(-pow((uv.x - 0.748) / 0.036, 2.0));
          float wfX4 = exp(-pow((uv.x - 0.960) / 0.032, 2.0));
          float wfMask = wfBand * clamp(wfX1 + wfX2 + wfX3 + wfX4, 0.0, 1.0);

          // Sample exact unmodified reference image (with tiny optical shimmer only in waterfall stream)
          vec2 sampleUv = uv;
          sampleUv.y = fract(uv.y + wfMask * 0.004 * sin(uv.y * 90.0 + uTime * 11.0));
          vec4 tex = texture2D(uMap, clamp(sampleUv, 0.001, 0.999));
          vec3 col = tex.rgb;

          // Waterfall flowing luminosity streaks
          float streamPulse = 0.5 + 0.5 * sin(uv.y * 85.0 + uTime * 14.0 + uv.x * 30.0);
          col += vec3(0.45, 0.72, 1.0) * wfMask * streamPulse * 0.34;

          // Lower water pool ripples & sparkles (y in [0.0..0.14])
          float poolMask = 1.0 - smoothstep(0.06, 0.14, uv.y);
          float ripple = pow(0.5 + 0.5 * sin(uv.x * 65.0 + uTime * 4.5) * cos(uv.y * 80.0 - uTime * 6.0), 4.0);
          col += vec3(0.55, 0.78, 1.0) * poolMask * ripple * 0.22;

          // Golden pulsing light around dome (0.51, 0.76) and sanctuary portal (0.50, 0.44)
          float domeDist = length((uv - vec2(0.51, 0.76)) * vec2(1.4, 1.0));
          float portalDist = length((uv - vec2(0.50, 0.44)) * vec2(1.5, 1.0));
          float goldPulse = 0.5 + 0.5 * sin(uTime * 3.2);
          float goldHalo = exp(-domeDist * domeDist * 38.0) + exp(-portalDist * portalDist * 34.0);
          col += vec3(1.0, 0.82, 0.38) * goldHalo * (0.14 + 0.16 * goldPulse + uFinaleBoost * 0.38);

          // Crystal & star twinkle highlights on bright facets
          float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
          float cell = hash21(floor(uv * vec2(42.0, 74.0)));
          float twinkle = pow(0.5 + 0.5 * sin(uTime * (4.0 + cell * 5.0) + cell * 30.0), 6.0);
          float crystalZone = smoothstep(0.14, 0.25, uv.y) * (1.0 - smoothstep(0.75, 0.88, uv.y));
          col += tex.rgb * smoothstep(0.68, 0.96, lum) * twinkle * crystalZone * 0.48;

          // Seamless edge feathering only at outer 4% border so distant drone views blend into 3D cosmos
          float edgeX = smoothstep(0.0, 0.045, uv.x) * smoothstep(0.0, 0.045, 1.0 - uv.x);
          float edgeTop = smoothstep(0.0, 0.05, 1.0 - uv.y);
          float edgeBot = smoothstep(0.0, 0.04, uv.y);
          float alpha = edgeX * edgeTop * edgeBot;

          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    disposables.push(palaceMat);
    const palaceMesh = new THREE.Mesh(palaceGeo, palaceMat);
    palaceGroup.add(palaceMesh);

    // ------------------------------------------------------------------
    // 4. 3D Reflective Sparkling Water Pool Terrace beneath the Palace
    // ------------------------------------------------------------------
    const waterGeo = new THREE.CircleGeometry(14, 48);
    waterGeo.rotateX(-Math.PI / 2);
    disposables.push(waterGeo);

    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vWorldXZ;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldXZ = wp.xz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vWorldXZ;
        void main() {
          float dist = length(vWorldXZ);
          float ring = 0.5 + 0.5 * sin(dist * 3.8 - uTime * 3.2);
          float shimmer = pow(0.5 + 0.5 * sin(vWorldXZ.x * 5.2 + uTime * 2.4) * cos(vWorldXZ.y * 5.2 - uTime * 2.9), 5.0);
          float mask = (1.0 - smoothstep(2.5, 13.5, dist)) * smoothstep(0.4, 2.0, dist);
          vec3 waterCol = mix(vec3(0.28, 0.55, 0.95), vec3(0.95, 0.78, 0.45), ring * 0.45);
          float alpha = mask * (0.08 + ring * 0.09 + shimmer * 0.28);
          gl_FragColor = vec4(waterCol, alpha);
        }
      `,
    });
    disposables.push(waterMat);
    const waterDisc = new THREE.Mesh(waterGeo, waterMat);
    waterDisc.position.set(0, -5.05, 0);
    scene.add(waterDisc);

    // ------------------------------------------------------------------
    // 5. 3D Floating Cloud Sea ("di atas awan") Orbiting Below & Around
    // ------------------------------------------------------------------
    const cloudGroup = new THREE.Group();
    scene.add(cloudGroup);

    interface CloudItem {
      sprite: THREE.Sprite;
      baseAngle: number;
      radius: number;
      baseY: number;
      driftSpeed: number;
      bobPhase: number;
    }
    const cloudItems: CloudItem[] = [];
    const cloudCount = lightweightMode ? 26 : 44;
    for (let i = 0; i < cloudCount; i += 1) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: i % 3 === 0 ? 0xf5f3ff : i % 3 === 1 ? 0xe0e7ff : 0xfce7f3,
        transparent: true,
        opacity: 0.34 + (i % 4) * 0.07,
        depthWrite: false,
      });
      disposables.push(mat);
      const sprite = new THREE.Sprite(mat);
      const angle = (i / cloudCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const radius = 3.2 + Math.random() * 6.8;
      const baseY = -5.4 + Math.random() * 1.9;
      const scaleW = 4.2 + Math.random() * 4.5;
      const scaleH = scaleW * (0.45 + Math.random() * 0.2);
      sprite.scale.set(scaleW, scaleH, 1);
      sprite.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      cloudGroup.add(sprite);
      cloudItems.push({
        sprite,
        baseAngle: angle,
        radius,
        baseY,
        driftSpeed: 0.04 + Math.random() * 0.05,
        bobPhase: Math.random() * Math.PI * 2,
      });
    }

    // ------------------------------------------------------------------
    // 6. 3D Cascading Waterfall & Mist Particles + Floating Magic Particles
    // ------------------------------------------------------------------
    const wfParticleCount = lightweightMode ? 80 : 150;
    const wfPositions = new Float32Array(wfParticleCount * 3);
    const wfColors = new Float32Array(wfParticleCount * 3);
    const wfAnchorsX = [-2.42, -1.22, 1.36, 2.48];
    const wfSeeds = Array.from({ length: wfParticleCount }, (_, idx) => ({
      anchorIdx: idx % wfAnchorsX.length,
      xJitter: (Math.random() - 0.5) * 0.32,
      zJitter: 0.15 + (Math.random() - 0.5) * 0.26,
      phase: Math.random(),
      speed: 0.85 + Math.random() * 0.65,
    }));
    for (let i = 0; i < wfParticleCount; i += 1) {
      const c = i % 2 === 0 ? new THREE.Color(0xe0f2fe) : new THREE.Color(0x93c5fd);
      wfColors[i * 3] = c.r;
      wfColors[i * 3 + 1] = c.g;
      wfColors[i * 3 + 2] = c.b;
    }
    const wfGeo = new THREE.BufferGeometry();
    wfGeo.setAttribute('position', new THREE.BufferAttribute(wfPositions, 3));
    wfGeo.setAttribute('color', new THREE.BufferAttribute(wfColors, 3));
    disposables.push(wfGeo);

    const wfMat = new THREE.PointsMaterial({
      size: 0.26,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(wfMat);
    const wfPoints = new THREE.Points(wfGeo, wfMat);
    palaceGroup.add(wfPoints);

    // Floating 3D Magical Sparkle Motes Orbiting the Crystal Palace
    const magicCount = lightweightMode ? 130 : 240;
    const magicPositions = new Float32Array(magicCount * 3);
    const magicColors = new Float32Array(magicCount * 3);
    const magicPalette = [
      new THREE.Color(0xfef08a),
      new THREE.Color(0xfde68a),
      new THREE.Color(0xf9a8d4),
      new THREE.Color(0x93c5fd),
      new THREE.Color(0xffffff),
    ];
    const magicSeeds = Array.from({ length: magicCount }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      radius: 1.8 + Math.random() * 5.8,
      baseY: -4.8 + Math.random() * 9.8,
      riseSpeed: 0.45 + Math.random() * 0.85,
      orbitSpeed: (Math.random() - 0.5) * 0.35,
      burstAngle: (i / magicCount) * Math.PI * 2,
    }));
    for (let i = 0; i < magicCount; i += 1) {
      const c = magicPalette[i % magicPalette.length];
      magicColors[i * 3] = c.r;
      magicColors[i * 3 + 1] = c.g;
      magicColors[i * 3 + 2] = c.b;
    }
    const magicGeo = new THREE.BufferGeometry();
    magicGeo.setAttribute('position', new THREE.BufferAttribute(magicPositions, 3));
    magicGeo.setAttribute('color', new THREE.BufferAttribute(magicColors, 3));
    disposables.push(magicGeo);

    const magicMat = new THREE.PointsMaterial({
      size: 0.34,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(magicMat);
    const magicPoints = new THREE.Points(magicGeo, magicMat);
    scene.add(magicPoints);

    // ------------------------------------------------------------------
    // 7. Animation Loop (0 -> 5.0s: 180-deg Left-to-Right Far-to-Near Drone Orbit)
    // ------------------------------------------------------------------
    const startMs = performance.now();
    let completed = false;

    function afterDraw(cb: () => void) {
      try {
        const gl = activeRenderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (isUnmounted) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
          return;
        }
      } catch {
        // ignore if WebGL1 without fenceSync
      }
      frameId = window.setTimeout(cb, 80);
    }

    const tick = () => {
      if (isUnmounted) return;
      const elapsedMs = performance.now() - startMs;
      const t = Math.min(5.0, elapsedMs / 1000);
      const u = t / 5.0;

      // Smooth 180-degree drone orbit left (-90°) -> center (0°) -> right (+90°)
      const orbitEase = prefersReducedMotion ? 0.5 : easeInOutSine(u);
      const theta = -Math.PI * 0.5 + orbitEase * Math.PI;

      // Camera starts FAR (radius 17.6) and swoops smoothly CLOSER (radius 10.6)
      const approachEase = prefersReducedMotion ? 0.5 : easeOutCubic(u * 0.95);
      const radius = 17.6 - 7.0 * approachEase;
      const camY = 1.95 - 1.7 * orbitEase;

      camera.position.set(Math.sin(theta) * radius, camY, Math.cos(theta) * radius);
      camera.lookAt(0, 0.1, 0);
      // Subtle cinema drone roll banking smoothly through the orbit
      if (!prefersReducedMotion) {
        camera.rotateZ(-Math.cos(theta) * 0.022);
      }

      // Keep palace facing gently toward camera inside the 3D world (±25° perspective swing)
      // so the palace shows real 3D parallax without ever turning edge-on or distorting
      palaceGroup.rotation.y = theta * 0.72;

      // Update shaders
      skyMat.uniforms.uTime.value = t;
      palaceMat.uniforms.uTime.value = t;
      waterMat.uniforms.uTime.value = t;
      const finalePower = t >= 4.0 ? Math.sin(clamp01((t - 4.0) / 0.85) * Math.PI) : 0;
      palaceMat.uniforms.uFinaleBoost.value = finalePower;

      // Drift clouds smoothly around the sanctuary
      for (const c of cloudItems) {
        const ang = c.baseAngle + t * c.driftSpeed;
        const bob = Math.sin(t * 1.1 + c.bobPhase) * 0.14;
        c.sprite.position.set(
          Math.cos(ang) * c.radius,
          c.baseY + bob,
          Math.sin(ang) * c.radius
        );
      }

      // Animate 3D cascading waterfall particles downward
      const wfAttr = wfGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < wfParticleCount; i += 1) {
        const s = wfSeeds[i];
        const fall = (s.phase + t * s.speed) % 1;
        const wx = wfAnchorsX[s.anchorIdx] + s.xJitter;
        const wy = -3.35 - fall * 1.75;
        const wz = s.zJitter + Math.sin(fall * Math.PI) * 0.18;
        wfAttr.setXYZ(i, wx, wy, wz);
      }
      wfAttr.needsUpdate = true;

      // Animate 3D magical particles floating up + finale sparkle burst (4.0s-5.0s)
      const magicAttr = magicGeo.getAttribute('position') as THREE.BufferAttribute;
      const burstOut = t >= 4.0 ? easeOutCubic((t - 4.0) / 0.9) * 2.4 : 0;
      for (let i = 0; i < magicCount; i += 1) {
        const m = magicSeeds[i];
        const ang = m.angle + t * m.orbitSpeed;
        const r = m.radius + burstOut * (i % 3 === 0 ? 1.5 : 0.4);
        const y = ((m.baseY + 5.0 + t * m.riseSpeed) % 10.2) - 5.0;
        magicAttr.setXYZ(i, Math.cos(ang) * r, y, Math.sin(ang) * r);
      }
      magicAttr.needsUpdate = true;

      // Opening golden shimmer (0-0.75s) & finale sparkle flash (4.05-4.85s)
      if (flashOverlayRef.current) {
        let flashAlpha = 0;
        if (t < 0.75) {
          flashAlpha =
            t < 0.18 ? 0.55 * (t / 0.18) : 0.55 * Math.pow(clamp01(1 - (t - 0.18) / 0.57), 1.8);
        } else if (t >= 4.0) {
          const fp = (t - 4.0) / 1.0;
          flashAlpha =
            fp < 0.35
              ? 0.78 * easeOutCubic(fp / 0.35)
              : 0.78 * Math.pow(clamp01(1 - (fp - 0.35) / 0.65), 1.3);
        }
        flashOverlayRef.current.style.opacity = flashAlpha.toFixed(3);
      }

      // Smooth fade in/out at very edges (0-0.15s & 4.75-5.0s)
      const fadeIn = t < 0.15 ? clamp01(t / 0.15) : 1;
      const fadeOut = t > 4.75 ? clamp01((5.0 - t) / 0.25) : 1;
      activeRenderer.domElement.style.opacity = (fadeIn * fadeOut).toFixed(3);

      activeRenderer.render(scene, camera);

      if (elapsedMs >= CRYSTAL_PALACE_DURATION_MS) {
        if (!completed) {
          completed = true;
          onCompleteRef.current?.();
        }
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      isUnmounted = true;
      window.removeEventListener('resize', syncRendererSize);
      resizeObserver?.disconnect();
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      }
      audioHandleRef.current?.stop();
      audioHandleRef.current = null;
      for (const item of disposables) {
        try {
          item.dispose();
        } catch {
          // ignore disposal errors
        }
      }
      try {
        activeRenderer.dispose();
        if (activeRenderer.domElement.parentNode === host) {
          host.removeChild(activeRenderer.domElement);
        }
      } catch {
        // ignore renderer teardown errors
      }
    };
  }, [lightweightMode]);

  return (
    <div className="pointer-events-none fixed inset-0 flex items-center justify-center bg-[#060918]/90 overflow-hidden select-none">
      <div
        ref={hostRef}
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
        }}
        className="relative overflow-hidden"
      >
        <img
          ref={fallbackImgRef}
          src={CRYSTAL_PALACE_IMAGE_URL}
          alt="Istana Kristal"
          draggable={false}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 w-full h-full object-contain select-none transition-opacity duration-200"
        />
        <div
          ref={flashOverlayRef}
          aria-hidden="true"
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle at 50% 46%, rgba(255,253,240,0.95) 0%, rgba(253,230,138,0.75) 30%, rgba(251,191,36,0.4) 60%, rgba(245,158,11,0) 88%)',
          }}
          className="pointer-events-none absolute inset-0 mix-blend-screen will-change-opacity"
        />
      </div>
    </div>
  );
};

export default CrystalPalaceStage;

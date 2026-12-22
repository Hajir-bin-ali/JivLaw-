import React, { useEffect, useRef } from 'react';

export interface CrystalStarBurstTrigger {
  id: number;
  x: number;
  y: number;
  tapCount: number;
}

interface CrystalStarBurstCanvasProps {
  bursts: CrystalStarBurstTrigger[];
  onBurstFinished?: (burstId: number) => void;
}

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  scale: number;
  alpha: number;
  life: number;
  maxLife: number;
  spriteIdx: number;
  flutterPhase: number;
  flutterAmp: number;
  delayMs: number;
}

const STAR_PALETTES = [
  { pink: '#ff6ec7', purple: '#a855f7', blue: '#38bdf8', edge: '#f5f3ff' },
];

function createStarSpriteSheet(): HTMLCanvasElement[] {
  if (typeof document === 'undefined') return [];
  return STAR_PALETTES.map((palette) => {
    const off = document.createElement('canvas');
    off.width = 40;
    off.height = 40;
    const ctx = off.getContext('2d');
    if (!ctx) return off;

    const cx = 20;
    const cy = 20;
    const outerR = 16;
    const innerR = 6.7;

    // Soft radial aurora crystal glow baked once into sprite
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 19.5);
    glow.addColorStop(0, 'rgba(168, 85, 247, 0.55)');
    glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.24)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 19.5, 0, Math.PI * 2);
    ctx.fill();

    // Faceted 5-point Jivlo Rainbow Aurora Crystal Star (Pink -> Purple -> Blue)
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
    grad.addColorStop(0, palette.pink);
    grad.addColorStop(0.5, palette.purple);
    grad.addColorStop(1, palette.blue);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = palette.edge;
    ctx.stroke();

    // Upper crystal prism sheen
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR + 2);
    ctx.lineTo(cx + 3.4, cy - 5.2);
    ctx.lineTo(cx + outerR - 2.6, cy - 4.4);
    ctx.lineTo(cx + 5.2, cy - 0.6);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx - 5.2, cy - 0.6);
    ctx.lineTo(cx - outerR + 2.6, cy - 4.4);
    ctx.lineTo(cx - 3.4, cy - 5.2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fill();

    return off;
  });
}

/**
 * Lightweight 60fps Canvas 2D Crystal Star Burst Overlay (2GB-4GB RAM optimized):
 * - Pre-bakes 6 faceted 5-point aurora crystal star sprites once (zero per-frame shadowBlur).
 * - Unmounts animation loop completely when idle.
 * - Spawns 180-280 colorful crystal stars exploding radially and cascading down across the screen on finger release.
 */
export const CrystalStarBurstCanvas: React.FC<CrystalStarBurstCanvasProps> = ({
  bursts,
  onBurstFinished,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spritesRef = useRef<HTMLCanvasElement[] | null>(null);
  const particlesRef = useRef<StarParticle[]>([]);
  const spawnedIdsRef = useRef<Set<number>>(new Set());
  const rafRef = useRef<number | null>(null);
  const lastFrameMsRef = useRef<number>(0);
  const activeBurstQueueRef = useRef<CrystalStarBurstTrigger[]>([]);
  const onFinishedRef = useRef(onBurstFinished);
  onFinishedRef.current = onBurstFinished;

  useEffect(() => {
    activeBurstQueueRef.current = bursts;
  }, [bursts]);

  useEffect(() => {
    if (bursts.length === 0) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!spritesRef.current) {
      spritesRef.current = createStarSpriteSheet();
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    // Spawn particles for any newly added burst triggers
    for (const burst of bursts) {
      if (spawnedIdsRef.current.has(burst.id)) continue;
      spawnedIdsRef.current.add(burst.id);

      const totalCount = reducedMotion
        ? 45
        : Math.min(280, Math.max(160, 140 + Math.round(burst.tapCount * 0.45)));

      const horizontalSpan = Math.max(20, width - 20);

      for (let i = 0; i < totalCount; i += 1) {
        // Strictly spawn 100% of crystal stars along the top edge of the viewport (zero center-screen burst)
        const isInitialWave = i < totalCount * 0.45;
        const startX = 10 + Math.random() * horizontalSpan;
        const startY = -26 + Math.random() * 34;

        const vx = isInitialWave
          ? (Math.random() - 0.5) * 200
          : (Math.random() - 0.5) * 145;
        const vy = isInitialWave
          ? 190 + Math.random() * 240
          : 110 + Math.random() * 190;

        particlesRef.current.push({
          x: startX,
          y: startY,
          vx,
          vy,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 5.2,
          scale: 0.42 + Math.random() * 0.72,
          alpha: 1,
          life: 0,
          maxLife: 2.0 + Math.random() * 1.15,
          spriteIdx: i % STAR_PALETTES.length,
          flutterPhase: Math.random() * Math.PI * 2,
          flutterAmp: 22 + Math.random() * 48,
          delayMs: isInitialWave ? Math.random() * 110 : 90 + Math.random() * 440,
        });
      }

      // Cap total active particles to protect low-RAM phones during repeated rapid bursts
      if (particlesRef.current.length > 480) {
        particlesRef.current = particlesRef.current.slice(-480);
      }
    }

    if (rafRef.current !== null) return;

    lastFrameMsRef.current = performance.now();

    const tick = (nowMs: number) => {
      const dt = Math.min(0.04, Math.max(0.008, (nowMs - lastFrameMsRef.current) / 1000));
      lastFrameMsRef.current = nowMs;

      const curW = window.innerWidth;
      const curH = window.innerHeight;
      const curDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.round(curW * curDpr) || canvas.height !== Math.round(curH * curDpr)) {
        canvas.width = Math.round(curW * curDpr);
        canvas.height = Math.round(curH * curDpr);
      }

      ctx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
      ctx.clearRect(0, 0, curW, curH);

      const sprites = spritesRef.current || [];
      const gravity = 460;
      const nextParticles: StarParticle[] = [];

      for (let i = 0; i < particlesRef.current.length; i += 1) {
        const p = particlesRef.current[i];
        if (p.delayMs > 0) {
          p.delayMs -= dt * 1000;
          nextParticles.push(p);
          continue;
        }

        p.life += dt;
        if (p.life >= p.maxLife || p.y > curH + 40) {
          continue;
        }

        p.vx *= 0.985;
        p.vy += gravity * dt;
        p.x += (p.vx + Math.sin(p.life * 4.2 + p.flutterPhase) * p.flutterAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;

        const lifeRatio = p.life / p.maxLife;
        p.alpha = lifeRatio < 0.72 ? 1 : Math.max(0, (1 - lifeRatio) / 0.28);

        const sprite = sprites[p.spriteIdx];
        if (sprite && p.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          const drawSize = 30 * p.scale;
          ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.restore();
        }

        nextParticles.push(p);
      }

      particlesRef.current = nextParticles;

      if (nextParticles.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, curW, curH);
        const doneIds = Array.from(spawnedIdsRef.current);
        spawnedIdsRef.current.clear();
        if (onFinishedRef.current) {
          for (const bid of doneIds) {
            onFinishedRef.current(bid);
          }
        }
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [bursts]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      particlesRef.current = [];
      spawnedIdsRef.current.clear();
    };
  }, []);

  if (bursts.length === 0) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="crystal-star-burst-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[26] w-full h-full"
    />
  );
};

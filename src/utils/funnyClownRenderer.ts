import { projectHeadPoint3D, type NormPoint, type ResolvedFaceMetrics } from './faceTrackingCore';

export type ScratchCanvasFactory = (width: number, height: number) => HTMLCanvasElement | null;

let customScratchFactory: ScratchCanvasFactory | null = null;
let sharedScratchCanvas: HTMLCanvasElement | null = null;
let sharedScratchCtx: CanvasRenderingContext2D | null = null;

/**
 * Optional hook for headless Node / Canvas testing environments (`@napi-rs/canvas`)
 * so validation exercises the exact same offscreen feathered-buffer pipeline as the browser.
 */
export function setFunnyClownScratchFactory(factory: ScratchCanvasFactory | null): void {
  customScratchFactory = factory;
  sharedScratchCanvas = null;
  sharedScratchCtx = null;
}

function getScratchBuffer(
  targetCtx: CanvasRenderingContext2D,
  width: number,
  height: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  const safeW = Math.max(48, Math.round(width));
  const safeH = Math.max(48, Math.round(height));

  if (!sharedScratchCanvas) {
    if (customScratchFactory) {
      sharedScratchCanvas = customScratchFactory(safeW, safeH);
    } else if (typeof document !== 'undefined') {
      sharedScratchCanvas = document.createElement('canvas');
    } else {
      const ownerDoc = (targetCtx.canvas as unknown as { ownerDocument?: Document } | undefined)?.ownerDocument;
      if (ownerDoc?.createElement) {
        sharedScratchCanvas = ownerDoc.createElement('canvas');
      }
    }
    if (!sharedScratchCanvas) return null;
    sharedScratchCtx = sharedScratchCanvas.getContext('2d');
  }

  if (!sharedScratchCtx) return null;
  if (sharedScratchCanvas.width !== safeW || sharedScratchCanvas.height !== safeH) {
    sharedScratchCanvas.width = safeW;
    sharedScratchCanvas.height = safeH;
  }
  sharedScratchCtx.clearRect(0, 0, safeW, safeH);
  return { canvas: sharedScratchCanvas, ctx: sharedScratchCtx };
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
    const mx = (curr.x + next.x) * 0.5;
    const my = (curr.y + next.y) * 0.5;
    ctx.quadraticCurveTo(curr.x, curr.y, mx, my);
  }
  ctx.closePath();
}

function scaleContourFromCenter(
  pts: NormPoint[],
  center: NormPoint,
  scaleX: number,
  scaleY: number
): NormPoint[] {
  return pts.map((p) => ({
    x: center.x + (p.x - center.x) * scaleX,
    y: center.y + (p.y - center.y) * scaleY,
  }));
}

/**
 * Multi-ring feathered cutout using fast hardware-friendly alpha passes (avoids expensive CPU shadowBlur).
 */
function carveSoftEyeAperture(
  bufCtx: CanvasRenderingContext2D,
  eyeCenter: NormPoint,
  contour: NormPoint[] | null,
  fallbackW: number,
  fallbackH: number,
  rollRad: number
): void {
  bufCtx.save();
  bufCtx.globalCompositeOperation = 'destination-out';

  if (contour && contour.length >= 8) {
    const passes: ReadonlyArray<[number, number, number]> = [
      [1.34, 1.62, 0.36],
      [1.20, 1.38, 0.68],
      [1.06, 1.16, 1.0],
    ];
    for (const [sx, sy, a] of passes) {
      bufCtx.fillStyle = `rgba(0, 0, 0, ${a})`;
      bufCtx.beginPath();
      traceSmoothClosedSpline(bufCtx, scaleContourFromCenter(contour, eyeCenter, sx, sy));
      bufCtx.fill();
    }
  } else {
    const passes: ReadonlyArray<[number, number, number]> = [
      [0.72, 0.84, 0.42],
      [0.58, 0.66, 1.0],
    ];
    for (const [sx, sy, a] of passes) {
      bufCtx.fillStyle = `rgba(0, 0, 0, ${a})`;
      bufCtx.beginPath();
      bufCtx.ellipse(eyeCenter.x, eyeCenter.y, fallbackW * sx, fallbackH * sy, rollRad, 0, Math.PI * 2);
      bufCtx.fill();
    }
  }
  bufCtx.restore();
}

function drawPorcelainGreasepaintBase(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  const d = m.unitEyePx;
  // Tight face-ROI bounding box in target canvas pixels so offscreen buffer stays compact & fast even at 720p/1080p
  const pad = Math.max(12, d * 0.35);
  const roiX = Math.max(0, Math.floor(m.fx - pad));
  const roiY = Math.max(0, Math.floor(m.fy - pad));
  const roiRight = Math.min(width, Math.ceil(m.fx + m.fw + pad));
  const roiBottom = Math.min(height, Math.ceil(m.fy + m.fh + pad));
  const roiW = Math.max(32, roiRight - roiX);
  const roiH = Math.max(32, roiBottom - roiY);

  // Cap offscreen foundation mask at <= 320px long edge (natural soft porcelain blends cleanly via bilinear filter)
  const bufScale = Math.min(1, 320 / Math.max(roiW, roiH));
  const bufW = Math.max(48, Math.round(roiW * bufScale));
  const bufH = Math.max(48, Math.round(roiH * bufScale));
  const buf = getScratchBuffer(ctx, bufW, bufH);
  const target = buf ? buf.ctx : ctx;

  target.save();
  if (buf) {
    target.scale(bufScale, bufScale);
    target.translate(-roiX, -roiY);
  } else {
    target.globalCompositeOperation = 'soft-light';
  }

  // Smooth anatomical face-oval greasepaint mask (feathered inside hairline/jaw)
  target.beginPath();
  if (m.faceOvalPx && m.faceOvalPx.length >= 12) {
    const inwardOval = scaleContourFromCenter(m.faceOvalPx, { x: m.cx, y: m.cy }, 0.96, 0.96);
    traceSmoothClosedSpline(target, inwardOval);
  } else {
    target.ellipse(m.cx, m.cy + m.fh * 0.03, m.fw * 0.4, m.fh * 0.44, m.rollRad, 0, Math.PI * 2);
  }

  const maskR = Math.max(m.headSpanPx * 0.64, m.fh * 0.52);
  const baseGrad = target.createRadialGradient(m.cx, m.cy - d * 0.12, maskR * 0.18, m.cx, m.cy, maskR);
  baseGrad.addColorStop(0, 'rgba(248, 245, 240, 0.88)');
  baseGrad.addColorStop(0.58, 'rgba(243, 239, 233, 0.74)');
  baseGrad.addColorStop(0.84, 'rgba(235, 230, 224, 0.36)');
  baseGrad.addColorStop(1, 'rgba(230, 225, 219, 0)');
  target.fillStyle = baseGrad;
  target.fill();

  // Subtle cheekbone / forehead dimension inside greasepaint so natural 3D contours survive
  target.clip();
  target.globalCompositeOperation = 'multiply';
  for (const [temple, jaw] of [
    [m.leftTemple, m.leftJaw],
    [m.rightTemple, m.rightJaw],
  ] as const) {
    const sx = (temple.x + jaw.x) * 0.5;
    const sy = (temple.y + jaw.y) * 0.5;
    const contourGrad = target.createRadialGradient(sx, sy, 1, sx, sy, d * 0.72);
    contourGrad.addColorStop(0, 'rgba(182, 174, 180, 0.24)');
    contourGrad.addColorStop(1, 'rgba(182, 174, 180, 0)');
    target.fillStyle = contourGrad;
    target.beginPath();
    target.arc(sx, sy, d * 0.72, 0, Math.PI * 2);
    target.fill();
  }
  target.restore();

  if (buf) {
    target.save();
    target.scale(bufScale, bufScale);
    target.translate(-roiX, -roiY);

    const lEyeW = Math.hypot(m.leftEyeOuter.x - m.leftEyeInner.x, m.leftEyeOuter.y - m.leftEyeInner.y);
    const lEyeH = Math.max(3, Math.hypot(m.leftEyeBottom.x - m.leftEyeTop.x, m.leftEyeBottom.y - m.leftEyeTop.y));
    const rEyeW = Math.hypot(m.rightEyeOuter.x - m.rightEyeInner.x, m.rightEyeOuter.y - m.rightEyeInner.y);
    const rEyeH = Math.max(3, Math.hypot(m.rightEyeBottom.x - m.rightEyeTop.x, m.rightEyeBottom.y - m.rightEyeTop.y));

    carveSoftEyeAperture(target, m.leftEye, m.leftEyeContourPx, lEyeW, lEyeH, m.rollRad);
    carveSoftEyeAperture(target, m.rightEye, m.rightEyeContourPx, rEyeW, rEyeH, m.rollRad);

    // Feathered inner mouth + soft lip border erase so real teeth, tongue, and lip motion remain pristine
    target.globalCompositeOperation = 'destination-out';
    if (m.innerLipPx && m.innerLipPx.length >= 8) {
      target.fillStyle = 'rgba(0,0,0,0.5)';
      target.beginPath();
      traceSmoothClosedSpline(target, scaleContourFromCenter(m.innerLipPx, m.mouthCenter, 1.18, 1.24));
      target.fill();

      target.fillStyle = 'rgba(0,0,0,1)';
      target.beginPath();
      traceSmoothClosedSpline(target, scaleContourFromCenter(m.innerLipPx, m.mouthCenter, 1.04, 1.08));
      target.fill();
    } else if (m.outerLipPx && m.outerLipPx.length >= 8) {
      target.fillStyle = 'rgba(0,0,0,1)';
      target.beginPath();
      traceSmoothClosedSpline(target, scaleContourFromCenter(m.outerLipPx, m.mouthCenter, 0.85, 0.85));
      target.fill();
    }

    // Soft nostril crease preserve
    target.fillStyle = 'rgba(0,0,0,0.65)';
    target.beginPath();
    target.ellipse(
      m.noseBase.x,
      m.noseBase.y + d * 0.02,
      Math.max(3, d * 0.17 * m.yawScale),
      Math.max(2, d * 0.08),
      m.rollRad,
      0,
      Math.PI * 2
    );
    target.fill();
    target.restore();

    // Composite compact carved face ROI onto main canvas using skin-preserving blend modes
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = Math.min(0.62, 0.56 * ratio);
    ctx.drawImage(buf.canvas, 0, 0, bufW, bufH, roiX, roiY, roiW, roiH);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(0.46, 0.42 * ratio);
    ctx.drawImage(buf.canvas, 0, 0, bufW, bufH, roiX, roiY, roiW, roiH);
    ctx.restore();
  }
}

function drawTheatricalBrowsAndEyes(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  const d = m.unitEyePx;
  const upX = Math.sin(m.rollRad);
  const upY = -Math.cos(m.rollRad);

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const eyes: ReadonlyArray<{
    center: NormPoint;
    top: NormPoint;
    bottom: NormPoint;
    outer: NormPoint;
    inner: NormPoint;
    brow: NormPoint[];
    openRatio: number;
    side: -1 | 1;
  }> = [
    {
      center: m.leftEye,
      top: m.leftEyeTop,
      bottom: m.leftEyeBottom,
      outer: m.leftEyeOuter,
      inner: m.leftEyeInner,
      brow: m.leftBrow,
      openRatio: m.leftEyeOpenRatio,
      side: -1,
    },
    {
      center: m.rightEye,
      top: m.rightEyeTop,
      bottom: m.rightEyeBottom,
      outer: m.rightEyeOuter,
      inner: m.rightEyeInner,
      brow: m.rightBrow,
      openRatio: m.rightEyeOpenRatio,
      side: 1,
    },
  ];

  for (const eye of eyes) {
    const depth = 1 + (eye.side === -1 ? Math.sin(m.yawRad) : -Math.sin(m.yawRad)) * 0.09;
    const eyeSpan = Math.max(4, Math.hypot(eye.outer.x - eye.inner.x, eye.outer.y - eye.inner.y));

    // Upper-lid theatrical teal powder shadow above lash margin
    const lidX = (eye.top.x + eye.center.x) * 0.5 + upX * d * 0.08;
    const lidY = (eye.top.y + eye.center.y) * 0.5 + upY * d * (0.04 + 0.04 * eye.openRatio);
    const rx = Math.max(4, eyeSpan * 0.54);
    const ry = Math.max(2.5, d * 0.14 * depth * (0.8 + 0.2 * Math.min(1, eye.openRatio)));
    const lidGrad = ctx.createRadialGradient(lidX, lidY, 1, lidX, lidY, Math.max(rx, ry));
    lidGrad.addColorStop(0, `rgba(28, 92, 148, ${(0.42 * ratio).toFixed(3)})`);
    lidGrad.addColorStop(0.65, `rgba(42, 118, 168, ${(0.22 * ratio).toFixed(3)})`);
    lidGrad.addColorStop(1, 'rgba(42, 118, 168, 0)');
    ctx.fillStyle = lidGrad;
    ctx.beginPath();
    ctx.ellipse(lidX, lidY, rx, ry, m.rollRad, 0, Math.PI * 2);
    ctx.fill();

    // Classic under-eye pointed theatrical accent (soft multi-pass feathering, zero shadowBlur overhead)
    const accentTopX = eye.bottom.x - upX * d * 0.13;
    const accentTopY = eye.bottom.y - upY * d * 0.13;
    const tipX = accentTopX - upX * d * 0.28;
    const tipY = accentTopY - upY * d * 0.28;
    const halfBase = Math.max(2.2, eyeSpan * 0.17 * depth);
    const perpX = Math.cos(m.rollRad);
    const perpY = Math.sin(m.rollRad);

    const triGrad = ctx.createLinearGradient(accentTopX, accentTopY, tipX, tipY);
    triGrad.addColorStop(0, `rgba(22, 48, 86, ${(0.72 * ratio).toFixed(3)})`);
    triGrad.addColorStop(0.65, `rgba(30, 58, 102, ${(0.56 * ratio).toFixed(3)})`);
    triGrad.addColorStop(1, `rgba(15, 23, 42, ${(0.25 * ratio).toFixed(3)})`);

    ctx.fillStyle = triGrad;
    ctx.beginPath();
    ctx.moveTo(accentTopX - perpX * halfBase, accentTopY - perpY * halfBase);
    ctx.quadraticCurveTo(accentTopX, accentTopY - upY * d * 0.04, accentTopX + perpX * halfBase, accentTopY + perpY * halfBase);
    ctx.quadraticCurveTo(
      (accentTopX + tipX) * 0.5 + perpX * halfBase * 0.45,
      (accentTopY + tipY) * 0.5 + perpY * halfBase * 0.45,
      tipX,
      tipY
    );
    ctx.quadraticCurveTo(
      (accentTopX + tipX) * 0.5 - perpX * halfBase * 0.45,
      (accentTopY + tipY) * 0.5 - perpY * halfBase * 0.45,
      accentTopX - perpX * halfBase,
      accentTopY - perpY * halfBase
    );
    ctx.closePath();
    ctx.fill();

    // Subtle arched greasepaint brow accent right above natural brow landmarks (two-pass soft edge)
    if (eye.brow.length >= 3) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      const liftPts = eye.brow.map((p, idx) => {
        const archBoost = idx === Math.floor(eye.brow.length / 2) ? 0.14 : 0.08;
        return {
          x: p.x + upX * d * archBoost,
          y: p.y + upY * d * archBoost,
        };
      });
      const traceBrowCurve = () => {
        ctx.beginPath();
        ctx.moveTo(liftPts[0].x, liftPts[0].y);
        for (let i = 1; i < liftPts.length - 1; i++) {
          const mx = (liftPts[i].x + liftPts[i + 1].x) * 0.5;
          const my = (liftPts[i].y + liftPts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(liftPts[i].x, liftPts[i].y, mx, my);
        }
        ctx.lineTo(liftPts[liftPts.length - 1].x, liftPts[liftPts.length - 1].y);
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const coreW = Math.max(1.2, d * 0.052 * depth);
      ctx.strokeStyle = `rgba(26, 24, 34, ${(0.22 * ratio).toFixed(3)})`;
      ctx.lineWidth = coreW * 1.7;
      traceBrowCurve();
      ctx.stroke();

      ctx.strokeStyle = `rgba(26, 24, 34, ${(0.76 * ratio).toFixed(3)})`;
      ctx.lineWidth = coreW;
      traceBrowCurve();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawBlendedCheekRouge(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  const d = m.unitEyePx;
  const upX = Math.sin(m.rollRad);
  const upY = -Math.cos(m.rollRad);
  const smileLift = m.smileScore * d * 0.055;
  const jawMod = Math.max(0.88, Math.min(1.14, 0.96 + (m.jawToForeheadRatio - 0.92) * 0.45));
  const baseRadius = Math.max(5, d * 0.36 * jawMod);

  const pairs: ReadonlyArray<{ pt: NormPoint; depth: number; vis: number }> = [
    {
      pt: m.leftCheek,
      depth: 1 + Math.sin(m.yawRad) * 0.09,
      vis: Math.max(0.32, 1 - Math.max(0, -m.yawRad) * 0.52),
    },
    {
      pt: m.rightCheek,
      depth: 1 - Math.sin(m.yawRad) * 0.09,
      vis: Math.max(0.32, 1 - Math.max(0, m.yawRad) * 0.52),
    },
  ];

  ctx.save();
  for (const { pt, depth, vis } of pairs) {
    const cx = pt.x + upX * smileLift;
    const cy = pt.y + upY * smileLift;
    const rx = baseRadius * m.yawScale * depth;
    const ry = baseRadius * 0.82 * depth;
    const maxR = Math.max(rx, ry);
    const effR = ratio * vis;

    ctx.globalCompositeOperation = 'multiply';
    const gMult = ctx.createRadialGradient(cx, cy, Math.max(1, maxR * 0.12), cx, cy, maxR);
    gMult.addColorStop(0, `rgba(218, 42, 62, ${(0.52 * effR).toFixed(3)})`);
    gMult.addColorStop(0.56, `rgba(232, 72, 92, ${(0.28 * effR).toFixed(3)})`);
    gMult.addColorStop(1, 'rgba(232, 72, 92, 0)');
    ctx.fillStyle = gMult;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, m.rollRad, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'soft-light';
    const gSoft = ctx.createRadialGradient(cx, cy, 1, cx, cy, maxR * 0.85);
    gSoft.addColorStop(0, `rgba(244, 92, 108, ${(0.34 * effR).toFixed(3)})`);
    gSoft.addColorStop(1, 'rgba(244, 92, 108, 0)');
    ctx.fillStyle = gSoft;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.85, ry * 0.85, m.rollRad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawClownLipContour(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  const d = m.unitEyePx;
  const upX = Math.sin(m.rollRad);
  const upY = -Math.cos(m.rollRad);

  ctx.save();
  const lipGrad = ctx.createRadialGradient(
    m.mouthCenter.x,
    m.mouthCenter.y,
    Math.max(2, m.mouthHeightPx * 0.18),
    m.mouthCenter.x,
    m.mouthCenter.y,
    Math.max(8, m.mouthWidthPx * 0.72)
  );
  lipGrad.addColorStop(0, `rgba(185, 22, 36, ${(0.82 * ratio).toFixed(3)})`);
  lipGrad.addColorStop(0.7, `rgba(214, 34, 48, ${(0.76 * ratio).toFixed(3)})`);
  lipGrad.addColorStop(1, `rgba(153, 27, 27, ${(0.45 * ratio).toFixed(3)})`);

  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = lipGrad;

  if (m.outerLipPx && m.innerLipPx && m.outerLipPx.length >= 8 && m.innerLipPx.length >= 8) {
    const sculptedOuter = scaleContourFromCenter(m.outerLipPx, m.mouthCenter, 1.09, 1.14);
    ctx.beginPath();
    traceSmoothClosedSpline(ctx, sculptedOuter);
    traceSmoothClosedSpline(ctx, m.innerLipPx);
    ctx.fill('evenodd');

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(0.62, 0.55 * ratio);
    ctx.beginPath();
    traceSmoothClosedSpline(ctx, sculptedOuter);
    traceSmoothClosedSpline(ctx, m.innerLipPx);
    ctx.fill('evenodd');
  } else {
    ctx.beginPath();
    ctx.ellipse(
      m.mouthCenter.x,
      m.mouthCenter.y,
      m.mouthWidthPx * 0.56,
      m.mouthHeightPx * 0.62,
      m.rollRad,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Classic subtle upturned smile corner tips anchored to mouthLeft & mouthRight
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  const corners: ReadonlyArray<{ corner: NormPoint; cheek: NormPoint; depth: number }> = [
    { corner: m.mouthLeft, cheek: m.leftCheek, depth: 1 + Math.sin(m.yawRad) * 0.08 },
    { corner: m.mouthRight, cheek: m.rightCheek, depth: 1 - Math.sin(m.yawRad) * 0.08 },
  ];
  for (const { corner, cheek, depth } of corners) {
    const dirX = cheek.x - corner.x;
    const dirY = cheek.y - corner.y;
    const len = Math.max(1, Math.hypot(dirX, dirY));
    const nx = dirX / len;
    const ny = dirY / len;
    const extLen = Math.max(3, d * 0.21 * m.yawScale * depth);
    const tipX = corner.x + nx * extLen + upX * d * 0.055;
    const tipY = corner.y + ny * extLen + upY * d * 0.055;

    const wingGrad = ctx.createLinearGradient(corner.x, corner.y, tipX, tipY);
    wingGrad.addColorStop(0, `rgba(196, 24, 38, ${(0.78 * ratio).toFixed(3)})`);
    wingGrad.addColorStop(1, `rgba(165, 20, 34, ${(0.08 * ratio).toFixed(3)})`);
    ctx.strokeStyle = wingGrad;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, d * 0.068 * depth);
    ctx.beginPath();
    ctx.moveTo(corner.x, corner.y);
    ctx.quadraticCurveTo(
      (corner.x + tipX) * 0.5 + nx * extLen * 0.12,
      (corner.y + tipY) * 0.5 + ny * extLen * 0.12,
      tipX,
      tipY
    );
    ctx.stroke();
  }

  // Subtle satin highlight on lower lip
  ctx.globalCompositeOperation = 'screen';
  const glossX = m.lowerLipBottom.x * 0.55 + m.mouthCenter.x * 0.45;
  const glossY = m.lowerLipBottom.y * 0.55 + m.mouthCenter.y * 0.45;
  const glossW = Math.max(3, m.mouthWidthPx * 0.2);
  const glossH = Math.max(1.5, d * 0.045);
  const gloss = ctx.createRadialGradient(glossX, glossY, 0.5, glossX, glossY, glossW);
  gloss.addColorStop(0, `rgba(255, 224, 224, ${(0.3 * ratio).toFixed(3)})`);
  gloss.addColorStop(1, 'rgba(255, 224, 224, 0)');
  ctx.fillStyle = gloss;
  ctx.beginPath();
  ctx.ellipse(glossX, glossY, glossW, glossH, m.rollRad, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPhotorealRedClownNose(
  ctx: CanvasRenderingContext2D,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  const d = m.unitEyePx;
  const noseAnchor = projectHeadPoint3D(m, m.noseTipApex, 0, 0, 0.06, d);
  const noseR = Math.max(4.5, d * 0.245 * noseAnchor.depthFactor);
  const upX = Math.sin(m.rollRad);
  const upY = -Math.cos(m.rollRad);

  const nx = noseAnchor.x;
  const ny = noseAnchor.y;
  const rx = noseR * (0.97 + 0.03 * m.yawScale);
  const ry = noseR * 0.94;

  // 1. Soft ambient occlusion contact shadow cast onto nose base / philtrum
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const shX = nx - upX * noseR * 0.34 - (nx - m.noseTipApex.x) * 0.25;
  const shY = ny - upY * noseR * 0.34 + noseR * 0.14;
  const shadowGrad = ctx.createRadialGradient(shX, shY, noseR * 0.15, shX, shY, noseR * 1.18);
  shadowGrad.addColorStop(0, `rgba(42, 6, 12, ${(0.44 * ratio).toFixed(3)})`);
  shadowGrad.addColorStop(0.65, `rgba(58, 10, 16, ${(0.2 * ratio).toFixed(3)})`);
  shadowGrad.addColorStop(1, 'rgba(58, 10, 16, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(shX, shY, rx * 1.06, ry * 0.86, m.rollRad, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. 3D Shaded Satin-Gloss Red Nose Sphere
  ctx.save();
  ctx.globalAlpha = Math.min(1, 0.98 * ratio);
  ctx.translate(nx, ny);
  ctx.rotate(m.rollRad);

  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();

  const lightX = -rx * 0.3;
  const lightY = -ry * 0.32;
  const sphereGrad = ctx.createRadialGradient(lightX, lightY, rx * 0.06, 0, 0, Math.max(rx, ry) * 1.06);
  sphereGrad.addColorStop(0, '#ff6b6b');
  sphereGrad.addColorStop(0.26, '#e11d2e');
  sphereGrad.addColorStop(0.66, '#b91c1c');
  sphereGrad.addColorStop(0.9, '#7f1d1d');
  sphereGrad.addColorStop(1, '#450a0a');
  ctx.fillStyle = sphereGrad;
  ctx.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);

  // Subtle warm skin bounce-light along the underside of the red sphere
  ctx.globalCompositeOperation = 'screen';
  const bounceGrad = ctx.createRadialGradient(0, ry * 0.72, rx * 0.08, 0, ry * 0.65, rx * 0.85);
  bounceGrad.addColorStop(0, `rgba(255, 198, 178, ${(0.22 * ratio).toFixed(3)})`);
  bounceGrad.addColorStop(1, 'rgba(255, 198, 178, 0)');
  ctx.fillStyle = bounceGrad;
  ctx.beginPath();
  ctx.ellipse(0, ry * 0.58, rx * 0.78, ry * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft studio softbox specular sheen + sharp pinpoint catchlight
  const specGrad = ctx.createRadialGradient(-rx * 0.32, -ry * 0.34, 0.5, -rx * 0.3, -ry * 0.32, rx * 0.44);
  specGrad.addColorStop(0, `rgba(255, 245, 245, ${(0.64 * ratio).toFixed(3)})`);
  specGrad.addColorStop(0.55, `rgba(255, 220, 220, ${(0.22 * ratio).toFixed(3)})`);
  specGrad.addColorStop(1, 'rgba(255, 220, 220, 0)');
  ctx.fillStyle = specGrad;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.3, -ry * 0.32, rx * 0.36, ry * 0.24, -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255, 255, 255, ${(0.86 * ratio).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.34, -ry * 0.36, Math.max(1, rx * 0.11), Math.max(0.8, ry * 0.075), -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Renders photorealistic professional Funny Clown theatrical makeup + 3D red nose locked to
 * real-time facial landmarks, preserving genuine eyes, blinks, nostrils, lip sync, and jawline.
 */
export function drawFunnyClownEffect(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  m: ResolvedFaceMetrics,
  ratio: number
): void {
  if (ratio <= 0.01) return;
  drawPorcelainGreasepaintBase(ctx, width, height, m, ratio);
  drawTheatricalBrowsAndEyes(ctx, m, ratio);
  drawBlendedCheekRouge(ctx, m, ratio);
  drawClownLipContour(ctx, m, ratio);
  drawPhotorealRedClownNose(ctx, m, ratio);
}

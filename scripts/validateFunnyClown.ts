import assert from 'node:assert/strict';
import { createCanvas } from '@napi-rs/canvas';
import type { FaceLandmarkerResult, NormalizedLandmark } from '@mediapipe/tasks-vision';
import {
  AdaptiveFaceFilter,
  IDX_EYE_A_CONTOUR,
  IDX_EYE_B_CONTOUR,
  IDX_EYEBROW_A,
  IDX_EYEBROW_B,
  IDX_FACE_OVAL,
  IDX_INNER_LIP,
  IDX_OUTER_LIP,
  buildFaceFromMediaPipeResult,
  resolveMetrics,
} from '../src/utils/faceTrackingCore';
import { drawFaceEffectsOnCanvas } from '../src/utils/faceDetector';
import { setFunnyClownScratchFactory } from '../src/utils/funnyClownRenderer';
import { DEFAULT_FACE_EFFECTS, FACE_TRACKING_STYLES } from '../src/data/creativeStudio';

// Wire @napi-rs/canvas into the photorealistic offscreen greasepaint buffer
setFunnyClownScratchFactory(
  (w, h) => createCanvas(w, h) as unknown as HTMLCanvasElement
);

interface FaceRigParams {
  cx?: number;
  cy?: number;
  scale?: number;
  rollRad?: number;
  yawRad?: number;
  pitchRad?: number;
  eyeOpen?: number; // 0.08 (blink) .. 1.0 (open)
  mouthOpen?: number; // 0.0 (closed) .. 1.0 (wide)
  smile?: number; // 0.0 .. 1.0
  noiseSigma?: number;
  seed?: number;
}

function createRng(seed: number): () => number {
  let s = seed | 0 || 1234567;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

/**
 * Generates a realistic 478-landmark MediaPipe FaceLandmarkerResult tensor in source video [0..1] space.
 */
function buildSyntheticFaceResult(params: FaceRigParams = {}): FaceLandmarkerResult {
  const {
    cx = 0.5,
    cy = 0.46,
    scale = 1.0,
    rollRad = 0,
    yawRad = 0,
    pitchRad = 0,
    eyeOpen = 1.0,
    mouthOpen = 0.2,
    smile = 0.35,
    noiseSigma = 0,
    seed = 42,
  } = params;

  const rng = createRng(seed);
  const pxScale = scale;
  const wPx = 172 * pxScale;
  const hPx = 224 * pxScale;
  const srcW = 720;
  const srcH = 1280;
  const yawCos = Math.cos(yawRad);
  const cosR = Math.cos(rollRad);
  const sinR = Math.sin(rollRad);

  const lm: NormalizedLandmark[] = Array.from({ length: 478 }, () => ({
    x: cx,
    y: cy,
    z: 0,
    visibility: 1,
  }));

  const place = (idx: number, lx: number, ly: number, z = 0) => {
    // Apply 3D yaw foreshortening + protrusion parallax + pixel-isotropic roll rotation + micro-noise
    const x3 = (lx * yawCos + z * Math.sin(yawRad) * 0.45) * wPx;
    const y3 = (ly + z * Math.sin(pitchRad) * 0.35) * hPx;
    const rxPx = x3 * cosR - y3 * sinR;
    const ryPx = x3 * sinR + y3 * cosR;
    const nx = noiseSigma > 0 ? rng() * noiseSigma : 0;
    const ny = noiseSigma > 0 ? rng() * noiseSigma : 0;
    lm[idx] = { x: cx + rxPx / srcW + nx, y: cy + ryPx / srcH + ny, z, visibility: 1 };
  };

  // Face oval (36 canonical points around head perimeter)
  IDX_FACE_OVAL.forEach((idx, i) => {
    const ang = (i / IDX_FACE_OVAL.length) * Math.PI * 2 - Math.PI / 2;
    place(idx, Math.cos(ang) * 0.92, Math.sin(ang) * 1.0, 0.02);
  });
  place(10, 0, -1.0, 0.04); // foreheadTop
  place(152, 0, 1.0, 0.04); // chinBottom
  place(127, -0.92, -0.22, -0.05); // temple A
  place(356, 0.92, -0.22, -0.05); // temple B
  place(234, -0.94, 0.28, -0.08); // jaw A
  place(454, 0.94, 0.28, -0.08); // jaw B

  // Eyes (side A = screen-left in unmirrored image; side B = screen-right)
  const eOpenY = 0.09 * Math.max(0.08, eyeOpen);
  const placeEyeRing = (
    contour: readonly number[],
    ecx: number,
    ecy: number,
    outerIdx: number,
    innerIdx: number,
    topIdx: number,
    botIdx: number,
    irisIdx: number
  ) => {
    contour.forEach((idx, i) => {
      const ang = (i / contour.length) * Math.PI * 2;
      place(idx, ecx + Math.cos(ang) * 0.19, ecy + Math.sin(ang) * eOpenY, 0.06);
    });
    place(outerIdx, ecx - 0.19, ecy, 0.06);
    place(innerIdx, ecx + 0.19, ecy, 0.06);
    place(topIdx, ecx, ecy - eOpenY, 0.07);
    place(botIdx, ecx, ecy + eOpenY, 0.07);
    place(irisIdx, ecx, ecy, 0.07);
  };
  placeEyeRing(IDX_EYE_A_CONTOUR, -0.36, -0.22, 33, 133, 159, 145, 468);
  placeEyeRing(IDX_EYE_B_CONTOUR, 0.36, -0.22, 362, 263, 386, 374, 473);
  // Swap outer/inner for side B to match anatomical indices (362 inner, 263 outer)
  place(362, 0.17, -0.22, 0.06);
  place(263, 0.55, -0.22, 0.06);

  // Eyebrows
  IDX_EYEBROW_A.forEach((idx, i) => {
    const t = i / (IDX_EYEBROW_A.length - 1);
    place(idx, -0.56 + t * 0.4, -0.4 - Math.sin(t * Math.PI) * 0.07, 0.06);
  });
  IDX_EYEBROW_B.forEach((idx, i) => {
    const t = i / (IDX_EYEBROW_B.length - 1);
    place(idx, 0.16 + t * 0.4, -0.4 - Math.sin(t * Math.PI) * 0.07, 0.06);
  });

  // Nose bridge, anterior tip apex (#4), tip (#1), base (#2), wings (#129/#358), philtrum (#164)
  place(168, 0, -0.2, 0.1);
  place(4, 0, 0.11, 0.24);
  place(1, 0, 0.13, 0.21);
  place(2, 0, 0.21, 0.12);
  place(129, -0.16, 0.18, 0.1);
  place(358, 0.16, 0.18, 0.1);
  place(164, 0, 0.28, 0.1);

  // Cheeks
  for (const idx of [205, 116, 50]) place(idx, -0.46, 0.17 - smile * 0.03, 0.1);
  for (const idx of [425, 345, 280]) place(idx, 0.46, 0.17 - smile * 0.03, 0.1);

  // Mouth outer & inner lips (deforming cleanly with mouthOpen + smile)
  const mw = 0.34 + smile * 0.09;
  const mhOuter = 0.09 + mouthOpen * 0.18;
  const mhInner = 0.015 + mouthOpen * 0.14;
  IDX_OUTER_LIP.forEach((idx, i) => {
    const ang = (i / IDX_OUTER_LIP.length) * Math.PI * 2;
    const cornerLift = Math.abs(Math.cos(ang)) * smile * 0.04;
    place(idx, Math.cos(ang) * mw, 0.45 + Math.sin(ang) * mhOuter - cornerLift, 0.09);
  });
  IDX_INNER_LIP.forEach((idx, i) => {
    const ang = (i / IDX_INNER_LIP.length) * Math.PI * 2;
    const cornerLift = Math.abs(Math.cos(ang)) * smile * 0.03;
    place(idx, Math.cos(ang) * (mw * 0.78), 0.45 + Math.sin(ang) * mhInner - cornerLift, 0.08);
  });
  place(61, -mw, 0.45 - smile * 0.04, 0.08);
  place(291, mw, 0.45 - smile * 0.04, 0.08);
  place(0, 0, 0.45 - mhOuter, 0.1);
  place(17, 0, 0.45 + mhOuter, 0.1);

  // Construct 4x4 transformation matrix consistent with yawRad & pitchRad
  const cY = Math.cos(yawRad);
  const sY = Math.sin(yawRad);
  const sP = Math.sin(pitchRad);
  const matrixData = [
    cY, 0, sY, 0,
    0, 1, 0, 0,
    sY, -sP, cY, 0,
    0, 0, 0, 1,
  ];

  return {
    faceLandmarks: [lm],
    faceBlendshapes: [],
    facialTransformationMatrixes: [{ rows: 4, columns: 4, data: matrixData }],
  };
}

function getPixelRgba(ctx: CanvasRenderingContext2D, x: number, y: number): [number, number, number, number] {
  const ix = Math.max(0, Math.min(ctx.canvas.width - 1, Math.round(x)));
  const iy = Math.max(0, Math.min(ctx.canvas.height - 1, Math.round(y)));
  const d = ctx.getImageData(ix, iy, 1, 1).data;
  return [d[0], d[1], d[2], d[3]];
}

/**
 * Draws a baseline skin-toned portrait scene with realistic dark eyes & mouth cavity
 * so we can verify Funny Clown preserves real eyes/mouth and renders 3D nose + makeup cleanly.
 */
function paintBaselinePortrait(
  ctx: CanvasRenderingContext2D,
  m: ReturnType<typeof resolveMetrics>,
  width: number,
  height: number
): void {
  // Neutral studio dark background
  ctx.fillStyle = '#182230';
  ctx.fillRect(0, 0, width, height);

  // Natural skin-toned head oval
  ctx.fillStyle = 'rgb(198, 146, 118)';
  ctx.beginPath();
  if (m.faceOvalPx && m.faceOvalPx.length >= 12) {
    ctx.moveTo(m.faceOvalPx[0].x, m.faceOvalPx[0].y);
    for (let i = 1; i < m.faceOvalPx.length; i++) ctx.lineTo(m.faceOvalPx[i].x, m.faceOvalPx[i].y);
    ctx.closePath();
  } else {
    ctx.ellipse(m.cx, m.cy, m.fw * 0.45, m.fh * 0.48, m.rollRad, 0, Math.PI * 2);
  }
  ctx.fill();

  // Natural eyes (sclera + dark brown iris)
  for (const [eyeC, eyeW, eyeH] of [
    [m.leftEye, m.unitEyePx * 0.34, Math.max(2, Math.hypot(m.leftEyeBottom.x - m.leftEyeTop.x, m.leftEyeBottom.y - m.leftEyeTop.y) * 0.5)],
    [m.rightEye, m.unitEyePx * 0.34, Math.max(2, Math.hypot(m.rightEyeBottom.x - m.rightEyeTop.x, m.rightEyeBottom.y - m.rightEyeTop.y) * 0.5)],
  ] as const) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(eyeC.x, eyeC.y, eyeW, Math.max(1.5, eyeH), m.rollRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1b12';
    ctx.beginPath();
    ctx.arc(eyeC.x, eyeC.y, Math.max(1.5, Math.min(eyeW * 0.42, eyeH * 0.85)), 0, Math.PI * 2);
    ctx.fill();
  }

  // Open mouth cavity (dark teeth/interior indicator: rgb(42, 20, 24))
  if (m.innerLipPx && m.innerLipPx.length >= 8) {
    ctx.fillStyle = 'rgb(42, 20, 24)';
    ctx.beginPath();
    ctx.moveTo(m.innerLipPx[0].x, m.innerLipPx[0].y);
    for (let i = 1; i < m.innerLipPx.length; i++) ctx.lineTo(m.innerLipPx[i].x, m.innerLipPx[i].y);
    ctx.closePath();
    ctx.fill();
  }
}

async function runValidation() {
  console.log('=== Jivlo Funny Clown Real-Time Face Tracking Validation ===');

  // 0. Catalog check: single Funny Clown effect present
  const clownStyles = FACE_TRACKING_STYLES.filter((s) => s.id === 'funny-clown');
  assert.equal(clownStyles.length, 1, 'Expected exactly one funny-clown style');
  assert.equal(clownStyles[0].label, 'Funny Clown');

  // 1. Coordinate & Camera Parity (Front mirrored vs Rear unmirrored + Steep Roll)
  const W = 720;
  const H = 1280;
  for (const mirrorX of [true, false]) {
    const res = buildSyntheticFaceResult({ cx: 0.44, cy: 0.45, rollRad: 0.45, yawRad: 0.2 });
    const box = buildFaceFromMediaPipeResult(res, 720, 1280, W, H, mirrorX);
    assert(box && box.faceDetected && box.landmarks, `Face missing for mirrorX=${mirrorX}`);
    const m = resolveMetrics(box, W, H);
    assert(m.leftEye.x < m.rightEye.x, `leftEye must be screen-left of rightEye for mirrorX=${mirrorX}`);
    assert(
      Math.hypot(m.noseTipApex.x - m.noseTip.x, m.noseTipApex.y - m.noseTip.y) < m.unitEyePx * 0.15,
      'Nose tip apex must lock cleanly to nasal tip'
    );
  }

  // Steep roll (+78 deg) must never invert anatomical eyes (front mirrorX=true -> -78 deg, rear mirrorX=false -> +78 deg)
  const steepRes = buildSyntheticFaceResult({ rollRad: (78 * Math.PI) / 180 });
  const steepFront = buildFaceFromMediaPipeResult(steepRes, 720, 1280, W, H, true)!;
  const steepRear = buildFaceFromMediaPipeResult(steepRes, 720, 1280, W, H, false)!;
  assert(Math.abs(resolveMetrics(steepFront, W, H).rollRad + (78 * Math.PI) / 180) < 0.08, 'Mirrored steep roll drifted');
  assert(Math.abs(resolveMetrics(steepRear, W, H).rollRad - (78 * Math.PI) / 180) < 0.08, 'Rear steep roll drifted');

  // 2. Distance Scaling (0.55x far -> 1.85x close): nose ratio stays proportional
  const eyeUnits: number[] = [];
  for (const scale of [0.55, 1.0, 1.85]) {
    const res = buildSyntheticFaceResult({ scale });
    const box = buildFaceFromMediaPipeResult(res, 720, 1280, W, H, true)!;
    const m = resolveMetrics(box, W, H);
    eyeUnits.push(m.unitEyePx);
  }
  const farRatio = eyeUnits[1] / eyeUnits[0];
  const closeRatio = eyeUnits[2] / eyeUnits[1];
  assert(Math.abs(farRatio - 1 / 0.55) < 0.15, `Scale invariance failed (farRatio=${farRatio.toFixed(2)})`);
  assert(Math.abs(closeRatio - 1.85) < 0.15, `Scale invariance failed (closeRatio=${closeRatio.toFixed(2)})`);
  console.log(`[PASS] Front/Rear camera parity, steep roll (78 deg), and scale invariance (${eyeUnits.map((v) => v.toFixed(1)).join('px -> ')}px)`);

  // 3. Photorealistic Pixel Audit: 3D Red Nose, Preserved Eyes, Preserved Mouth Cavity, Cheek Rouge, Zero Background Leak
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d') as unknown as CanvasRenderingContext2D;
  const portraitRes = buildSyntheticFaceResult({ mouthOpen: 0.72, smile: 0.8, eyeOpen: 1.0 });
  const portraitBox = buildFaceFromMediaPipeResult(portraitRes, 720, 1280, W, H, true)!;
  const pm = resolveMetrics(portraitBox, W, H);

  paintBaselinePortrait(ctx, pm, W, H);
  drawFaceEffectsOnCanvas(
    ctx,
    W,
    H,
    portraitBox,
    { ...DEFAULT_FACE_EFFECTS, faceTracking: 'funny-clown' },
    90,
    0.5
  );

  // Check background untouched
  const [bgR, bgG, bgB] = getPixelRgba(ctx, 20, 20);
  assert.deepEqual([bgR, bgG, bgB], [24, 34, 48], 'Background outside face must remain untouched');

  // Check red clown nose locked directly onto noseTipApex
  const [nR, nG, nB] = getPixelRgba(ctx, pm.noseTipApex.x, pm.noseTipApex.y);
  assert(nR > 165 && nR > nG * 2.0 && nR > nB * 2.0, `Nose tip pixel must be rich red sphere (got rgb(${nR},${nG},${nB}))`);

  // Check studio highlight specular on upper-left of red nose sphere
  const noseR = Math.max(4.5, pm.unitEyePx * 0.245);
  const [spR, spG, spB] = getPixelRgba(ctx, pm.noseTipApex.x - noseR * 0.32, pm.noseTipApex.y - noseR * 0.34);
  assert(spR > 215 && spG > 140 && spB > 140, `Expected specular sheen on 3D red nose (got rgb(${spR},${spG},${spB}))`);

  // Check real dark iris pixels at leftEye & rightEye remain dark & unobstructed
  const [leR, leG, leB] = getPixelRgba(ctx, pm.leftEye.x, pm.leftEye.y);
  const [reR, reG, reB] = getPixelRgba(ctx, pm.rightEye.x, pm.rightEye.y);
  assert(leR < 75 && leG < 65 && leB < 60, `Left iris must stay preserved (got rgb(${leR},${leG},${leB}))`);
  assert(reR < 75 && reG < 65 && reB < 60, `Right iris must stay preserved (got rgb(${reR},${reG},${reB}))`);

  // Check open mouth cavity remains preserved (not painted over white/red)
  const [mR, mG, mB] = getPixelRgba(ctx, pm.mouthCenter.x, pm.mouthCenter.y);
  assert(mR < 85 && mG < 50 && mB < 55, `Open mouth interior must stay natural (got rgb(${mR},${mG},${mB}))`);

  // Check blended cheek rouge is warmer/rosier than porcelain forehead
  const [fhR, fhG, fhB] = getPixelRgba(ctx, pm.foreheadTop.x, pm.foreheadTop.y + pm.unitEyePx * 0.35);
  const [ckR, ckG, ckB] = getPixelRgba(ctx, pm.leftCheek.x, pm.leftCheek.y);
  assert(ckR - ckG > fhR - fhG + 12, `Cheeks must show blended rosy rouge over porcelain base (forehead rgb(${fhR},${fhG},${fhB}) vs cheek rgb(${ckR},${ckG},${ckB}))`);

  // Check blink stability (eyeOpen = 0.08) renders cleanly with zero error
  const blinkRes = buildSyntheticFaceResult({ eyeOpen: 0.08, mouthOpen: 0.1 });
  const blinkBox = buildFaceFromMediaPipeResult(blinkRes, 720, 1280, W, H, true)!;
  const blinkM = resolveMetrics(blinkBox, W, H);
  assert(blinkM.leftEyeOpenRatio < 0.25, `Blink open ratio should drop (<0.25), got ${blinkM.leftEyeOpenRatio.toFixed(2)}`);
  paintBaselinePortrait(ctx, blinkM, W, H);
  drawFaceEffectsOnCanvas(ctx, W, H, blinkBox, { ...DEFAULT_FACE_EFFECTS, faceTracking: 'funny-clown' }, 85, 1.0);
  console.log(`[PASS] Photorealistic pixel checks: nose=rgb(${nR},${nG},${nB}), spec=rgb(${spR},${spG},${spB}), iris=rgb(${leR},${leG},${leB}), mouth=rgb(${mR},${mG},${mB}), cheek=rgb(${ckR},${ckG},${ckB})`);

  // 4. Static Jitter Suppression, Fast Head-Turn Tracking, Partial Occlusion & Re-Detection
  const filter = new AdaptiveFaceFilter();
  let tMs = 1000;
  let rawJitterSumSq = 0;
  let filtJitterSumSq = 0;
  let prevRawNose = { x: 0, y: 0 };
  let prevFiltNose = { x: 0, y: 0 };

  for (let f = 0; f < 90; f++) {
    tMs += 16.67;
    const rawRes = buildSyntheticFaceResult({ cx: 0.5, cy: 0.46, noiseSigma: 0.0028, seed: 100 + f });
    const rawBox = buildFaceFromMediaPipeResult(rawRes, 720, 1280, W, H, true)!;
    const filtBox = filter.updateDetection(rawBox, tMs);
    const rNose = rawBox.landmarks!.noseTipApex!;
    const fNose = filtBox.landmarks!.noseTipApex!;
    if (f > 5) {
      const dr = Math.hypot(rNose.x - prevRawNose.x, rNose.y - prevRawNose.y);
      const df = Math.hypot(fNose.x - prevFiltNose.x, fNose.y - prevFiltNose.y);
      rawJitterSumSq += dr * dr;
      filtJitterSumSq += df * df;
    }
    prevRawNose = rNose;
    prevFiltNose = fNose;
  }
  const rawRms = Math.sqrt(rawJitterSumSq / 84);
  const filtRms = Math.sqrt(filtJitterSumSq / 84);
  const jitterReductionPct = ((rawRms - filtRms) / rawRms) * 100;
  assert(jitterReductionPct > 55, `Expected >55% jitter reduction, got ${jitterReductionPct.toFixed(1)}%`);

  // Rapid head pan + yaw sweep
  let lastLeadBox = null;
  for (let f = 0; f < 20; f++) {
    tMs += 16.67;
    const progress = f / 19;
    const panCx = 0.5 + progress * 0.18;
    const panYaw = progress * 0.55;
    const rawRes = buildSyntheticFaceResult({ cx: panCx, yawRad: panYaw });
    const rawBox = buildFaceFromMediaPipeResult(rawRes, 720, 1280, W, H, true)!;
    lastLeadBox = filter.updateDetection(rawBox, tMs);
  }
  const sweepTelemetry = filter.getTelemetry();
  assert(sweepTelemetry.activeCutoffHz > 18, `Expected fast cutoff ramp (>18Hz) during rapid pan, got ${sweepTelemetry.activeCutoffHz}Hz`);
  assert(lastLeadBox && Math.abs((lastLeadBox.x + lastLeadBox.width * 0.5) - 0.32) < 0.08, 'Rapid pan trailed excessively');

  // Partial occlusion outlier spike (single-frame 70% collapse & teleport)
  tMs += 16.67;
  const spikeRes = buildSyntheticFaceResult({ cx: 0.12, cy: 0.85, scale: 0.25 });
  const spikeBox = buildFaceFromMediaPipeResult(spikeRes, 720, 1280, W, H, true)!;
  const afterSpike = filter.updateDetection(spikeBox, tMs);
  assert(afterSpike && filter.getTelemetry().occlusionRejectCount >= 1, 'Outlier partial-occlusion spike must be rejected');

  // Full detection loss progression: coast -> fade -> null -> clean re-acquire
  const coastBox = filter.handleMissingDetection(tMs + 90);
  assert(coastBox && (coastBox.renderOpacity ?? 0) > 0.9, 'Short occlusion (<100ms) must coast smoothly');
  const fadeBox = filter.handleMissingDetection(tMs + 280);
  assert(fadeBox && (fadeBox.renderOpacity ?? 1) < 0.8 && (fadeBox.renderOpacity ?? 0) > 0.1, 'Mid occlusion must fade softly');
  const lostBox = filter.handleMissingDetection(tMs + 420);
  assert.equal(lostBox, null, 'Extended loss (>380ms) must clear tracking cleanly');

  const reacquireRes = buildSyntheticFaceResult({ cx: 0.48, cy: 0.46 });
  const reacquireRaw = buildFaceFromMediaPipeResult(reacquireRes, 720, 1280, W, H, true)!;
  const relocked = filter.updateDetection(reacquireRaw, tMs + 450);
  assert(relocked.faceDetected && relocked.renderOpacity === 1, 'Re-detection must snap back cleanly');
  console.log(
    `[PASS] Jitter reduction=${jitterReductionPct.toFixed(1)}% (raw=${(rawRms * W).toFixed(2)}px -> filt=${(filtRms * W).toFixed(2)}px), fastCutoff=${sweepTelemetry.activeCutoffHz}Hz, outlierRejected=${filter.getTelemetry().occlusionRejectCount}, reacquire=OK`
  );

  // 5. Render Latency Benchmark (300 frames at 720x1280 and 360x640)
  for (const [bw, bh] of [
    [360, 640],
    [720, 1280],
  ] as const) {
    const benchCanvas = createCanvas(bw, bh);
    const bCtx = benchCanvas.getContext('2d') as unknown as CanvasRenderingContext2D;
    const bFilter = new AdaptiveFaceFilter();
    const rawRes = buildSyntheticFaceResult({ smile: 0.5, mouthOpen: 0.35 });
    const rawBox = buildFaceFromMediaPipeResult(rawRes, 720, 1280, bw, bh, true)!;
    const durations: number[] = [];

    // Warmup 10 frames
    for (let i = 0; i < 10; i++) {
      const f = bFilter.updateDetection(rawBox, 5000 + i * 16.67);
      drawFaceEffectsOnCanvas(bCtx, bw, bh, f, { ...DEFAULT_FACE_EFFECTS, faceTracking: 'funny-clown' }, 80, i * 0.016);
    }

    for (let i = 0; i < 300; i++) {
      const t0 = performance.now();
      const f = bFilter.updateDetection(rawBox, 5200 + i * 16.67);
      drawFaceEffectsOnCanvas(bCtx, bw, bh, f, { ...DEFAULT_FACE_EFFECTS, faceTracking: 'funny-clown' }, 80, i * 0.016);
      durations.push(performance.now() - t0);
    }
    durations.sort((a, b) => a - b);
    const avg = durations.reduce((s, v) => s + v, 0) / durations.length;
    const p95 = durations[Math.floor(durations.length * 0.95)];
    console.log(`[BENCH] ${bw}x${bh} Funny Clown + Filter: avg=${avg.toFixed(2)}ms/frame, p95=${p95.toFixed(2)}ms/frame`);
    assert(avg < 16.6, `Frame budget exceeded 60fps target at ${bw}x${bh}: avg=${avg.toFixed(2)}ms`);
  }

  console.log('ALL FUNNY CLOWN TRACKING & RENDERING VALIDATIONS PASSED.');
}

void runValidation().catch((err) => {
  console.error('VALIDATION FAILED:', err);
  process.exit(1);
});

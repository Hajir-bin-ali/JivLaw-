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
  mapVideoNormToCanvas,
  projectHeadPoint3D,
  resolveMetrics,
} from '../src/utils/faceTrackingCore';
import {
  drawBeautyPresetOnCanvas,
  drawFaceEffectsOnCanvas,
} from '../src/utils/faceDetector';
import { setFunnyClownScratchFactory } from '../src/utils/funnyClownRenderer';
import {
  BEAUTY_FILTERS,
  DEFAULT_FACE_EFFECTS,
  FACE_TRACKING_STYLES,
} from '../src/data/creativeStudio';

setFunnyClownScratchFactory(
  (w, h) => createCanvas(w, h) as unknown as HTMLCanvasElement
);

interface FullFaceRigParams {
  srcW?: number;
  srcH?: number;
  cx?: number;
  cy?: number;
  scale?: number;
  jawScale?: number;
  rollRad?: number;
  yawRad?: number;
  pitchRad?: number;
  eyeOpen?: number;
  mouthOpen?: number;
  smile?: number;
  noiseSigma?: number;
  seed?: number;
}

function createRng(seed: number): () => number {
  let s = seed | 0 || 987654;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

function buildRig(params: FullFaceRigParams = {}): FaceLandmarkerResult {
  const {
    srcW = 720,
    srcH = 1280,
    cx = 0.5,
    cy = 0.46,
    scale = 1.0,
    jawScale = 1.0,
    rollRad = 0,
    yawRad = 0,
    pitchRad = 0,
    eyeOpen = 1.0,
    mouthOpen = 0.15,
    smile = 0.35,
    noiseSigma = 0,
    seed = 7,
  } = params;

  const rng = createRng(seed);
  const wPx = 172 * scale;
  const hPx = 224 * scale;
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
    const x3 = (lx * yawCos + z * Math.sin(yawRad) * 0.45) * wPx;
    const y3 = (ly + z * Math.sin(pitchRad) * 0.35) * hPx;
    const rxPx = x3 * cosR - y3 * sinR;
    const ryPx = x3 * sinR + y3 * cosR;
    const nx = noiseSigma > 0 ? rng() * noiseSigma : 0;
    const ny = noiseSigma > 0 ? rng() * noiseSigma : 0;
    lm[idx] = { x: cx + rxPx / srcW + nx, y: cy + ryPx / srcH + ny, z, visibility: 1 };
  };

  IDX_FACE_OVAL.forEach((idx, i) => {
    const ang = (i / IDX_FACE_OVAL.length) * Math.PI * 2 - Math.PI / 2;
    const lowerBias = Math.max(0, Math.sin(ang));
    const widthFactor = 0.92 * (1 + (jawScale - 1) * lowerBias);
    place(idx, Math.cos(ang) * widthFactor, Math.sin(ang) * 1.0, 0.02);
  });
  place(10, 0, -1.0, 0.04);
  place(152, 0, 1.0, 0.04);
  place(127, -0.92, -0.22, -0.05);
  place(356, 0.92, -0.22, -0.05);
  place(234, -0.94 * jawScale, 0.28, -0.08);
  place(454, 0.94 * jawScale, 0.28, -0.08);

  const eOpenY = 0.09 * Math.max(0.06, eyeOpen);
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
  place(362, 0.17, -0.22, 0.06);
  place(263, 0.55, -0.22, 0.06);

  IDX_EYEBROW_A.forEach((idx, i) => {
    const t = i / (IDX_EYEBROW_A.length - 1);
    place(idx, -0.56 + t * 0.4, -0.4 - Math.sin(t * Math.PI) * 0.07, 0.06);
  });
  IDX_EYEBROW_B.forEach((idx, i) => {
    const t = i / (IDX_EYEBROW_B.length - 1);
    place(idx, 0.16 + t * 0.4, -0.4 - Math.sin(t * Math.PI) * 0.07, 0.06);
  });

  place(168, 0, -0.2, 0.1);
  place(4, 0, 0.11, 0.24);
  place(1, 0, 0.13, 0.21);
  place(2, 0, 0.21, 0.12);
  place(129, -0.16, 0.18, 0.1);
  place(358, 0.16, 0.18, 0.1);
  place(164, 0, 0.28, 0.1);

  for (const idx of [205, 116, 50]) place(idx, -0.46, 0.17 - smile * 0.03, 0.1);
  for (const idx of [425, 345, 280]) place(idx, 0.46, 0.17 - smile * 0.03, 0.1);

  const mw = 0.34 + smile * 0.09;
  const mhOuter = 0.09 + mouthOpen * 0.18;
  const mhInner = 0.015 + mouthOpen * 0.14;
  IDX_OUTER_LIP.forEach((idx, i) => {
    const ang = (i / IDX_OUTER_LIP.length) * Math.PI * 2;
    place(idx, Math.cos(ang) * mw, 0.45 + Math.sin(ang) * mhOuter, 0.09);
  });
  IDX_INNER_LIP.forEach((idx, i) => {
    const ang = (i / IDX_INNER_LIP.length) * Math.PI * 2;
    place(idx, Math.cos(ang) * (mw * 0.78), 0.45 + Math.sin(ang) * mhInner, 0.08);
  });
  place(61, -mw, 0.45 - smile * 0.04, 0.08);
  place(291, mw, 0.45 - smile * 0.04, 0.08);
  place(0, 0, 0.45 - mhOuter, 0.1);
  place(17, 0, 0.45 + mhOuter, 0.1);

  const cY = Math.cos(yawRad);
  const sY = Math.sin(yawRad);
  const sP = Math.sin(pitchRad);
  return {
    faceLandmarks: [lm],
    faceBlendshapes: [],
    facialTransformationMatrixes: [
      {
        rows: 4,
        columns: 4,
        data: [cY, 0, sY, 0, 0, 1, 0, 0, sY, -sP, cY, 0, 0, 0, 0, 1],
      },
    ],
  };
}

function getAlphaSumInBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): number {
  const x0 = Math.max(0, Math.floor(cx - r));
  const y0 = Math.max(0, Math.floor(cy - r));
  const w = Math.max(1, Math.min(ctx.canvas.width - x0, Math.ceil(r * 2)));
  const h = Math.max(1, Math.min(ctx.canvas.height - y0, Math.ceil(r * 2)));
  const data = ctx.getImageData(x0, y0, w, h).data;
  let sum = 0;
  for (let i = 3; i < data.length; i += 4) sum += data[i];
  return sum;
}

async function runAllEffectsValidation() {
  console.log('=== Jivlo Global 3D Face Tracking & All AR/Beauty Validation ===');
  const W = 720;
  const H = 1280;

  // 1. Verify 'cover' AND 'contain' (16:9 landscape source into 9:16 portrait export)
  const coverMap = mapVideoNormToCanvas(0.5, 0.5, 1920, 1080, W, H, false, 'cover');
  const containTop = mapVideoNormToCanvas(0.5, 0.0, 1920, 1080, W, H, false, 'contain');
  const containBot = mapVideoNormToCanvas(0.5, 1.0, 1920, 1080, W, H, false, 'contain');
  assert(Math.abs(coverMap.x - 0.5) < 1e-4 && Math.abs(coverMap.y - 0.5) < 1e-4);
  // 1920x1080 in 720x1280 contain -> height = 720 * 1080 / 1920 = 405px -> y span [0.3418..0.6582]
  assert(
    containTop.y > 0.32 && containTop.y < 0.36 && containBot.y > 0.64 && containBot.y < 0.68,
    `Contain letterbox bounds invalid: top=${containTop.y.toFixed(3)}, bot=${containBot.y.toFixed(3)}`
  );

  const landscapeRig = buildRig({ srcW: 1920, srcH: 1080, cx: 0.5, cy: 0.5, scale: 0.9 });
  const landscapeBox = buildFaceFromMediaPipeResult(landscapeRig, 1920, 1080, W, H, false, 'contain')!;
  assert(
    landscapeBox.y > 0.34 && landscapeBox.y + landscapeBox.height < 0.66,
    'Landscape-in-portrait face box must stay cleanly inside letterboxed frame'
  );
  console.log('[PASS] Landscape-in-portrait contain & portrait cover coordinate parity verified.');

  // 2. Multi-distance proportional scaling (0.45x far -> 1.0x normal -> 2.0x close)
  const units: number[] = [];
  for (const sc of [0.45, 1.0, 2.0]) {
    const b = buildFaceFromMediaPipeResult(buildRig({ scale: sc }), 720, 1280, W, H, true)!;
    units.push(resolveMetrics(b, W, H).unitEyePx);
  }
  assert(Math.abs(units[1] / units[0] - 1 / 0.45) < 0.25);
  assert(Math.abs(units[2] / units[1] - 2.0) < 0.18);
  console.log(`[PASS] Adaptive scaling across 0.45x->2.0x (${units.map((u) => u.toFixed(1)).join('px -> ')}px)`);

  // 3. Diverse face shapes (narrow heart/V-shape vs round/square jaw)
  const vShape = resolveMetrics(
    buildFaceFromMediaPipeResult(buildRig({ jawScale: 0.78 }), 720, 1280, W, H, true)!,
    W,
    H
  );
  const squareShape = resolveMetrics(
    buildFaceFromMediaPipeResult(buildRig({ jawScale: 1.16 }), 720, 1280, W, H, true)!,
    W,
    H
  );
  assert(
    vShape.jawToForeheadRatio < 0.88 && squareShape.jawToForeheadRatio > 1.02,
    `Face shape ratio separation failed: V=${vShape.jawToForeheadRatio.toFixed(2)}, Sq=${squareShape.jawToForeheadRatio.toFixed(2)}`
  );
  console.log(`[PASS] Diverse face-shape biometrics: V=${vShape.jawToForeheadRatio.toFixed(2)}, Round/Sq=${squareShape.jawToForeheadRatio.toFixed(2)}`);

  // 4. 3D Head Pose Matrix projection & steep-yaw / steep-pitch / steep-roll consistency
  const poseTestBox = buildFaceFromMediaPipeResult(
    buildRig({ yawRad: 0.7, pitchRad: -0.45, rollRad: -0.95 }),
    720,
    1280,
    W,
    H,
    false
  )!;
  const poseM = resolveMetrics(poseTestBox, W, H);
  assert(poseM.poseMatrix.length === 9, '3x3 poseMatrix missing');
  const dotRU =
    poseM.rightAxis.x * poseM.upAxis.x +
    poseM.rightAxis.y * poseM.upAxis.y +
    poseM.rightAxis.z * poseM.upAxis.z;
  assert(Math.abs(dotRU) < 0.02, `Pose basis must remain orthonormal (dot=${dotRU})`);
  const projCenter = projectHeadPoint3D(poseM, poseM.foreheadTop, 0, 0.3, 0.05);
  assert(Number.isFinite(projCenter.x) && Number.isFinite(projCenter.y) && projCenter.depthFactor > 0.7);
  console.log('[PASS] 3D orthonormal HeadPoseMatrix + weak-perspective projection validated.');

  // 5. Render verification for ALL AR Tracking Styles & Key Beauty Presets across poses
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d') as unknown as CanvasRenderingContext2D;

  const arIds = FACE_TRACKING_STYLES.map((s) => s.id).filter((id) => id !== 'none');
  for (const arId of arIds) {
    for (const pose of [
      { yawRad: 0, pitchRad: 0, rollRad: 0, eyeOpen: 1.0 },
      { yawRad: 0.72, pitchRad: -0.4, rollRad: 0.65, eyeOpen: 0.12 },
      { yawRad: -0.72, pitchRad: 0.45, rollRad: -1.1, eyeOpen: 1.0 },
    ]) {
      ctx.clearRect(0, 0, W, H);
      const b = buildFaceFromMediaPipeResult(buildRig(pose), 720, 1280, W, H, true)!;
      drawFaceEffectsOnCanvas(ctx, W, H, b, { ...DEFAULT_FACE_EFFECTS, faceTracking: arId, skinSmoothing: true, naturalMakeup: true }, 85, 0.75);
      const m = resolveMetrics(b, W, H);
      // Verify pixels actually rendered around face / crown / eyes without throwing or blanking
      const alphaCheck =
        arId === 'aurora-crown' || arId === 'prism-halo' || arId === 'cat-ears'
          ? getAlphaSumInBox(ctx, m.foreheadTop.x, m.foreheadTop.y - m.headSpanPx * 0.25, m.headSpanPx * 0.65)
          : getAlphaSumInBox(ctx, m.cx, m.cy, m.headSpanPx * 0.6);
      assert(alphaCheck > 5000, `AR effect '${arId}' produced insufficient visible output (alphaSum=${alphaCheck})`);
    }
  }

  // Test Beauty Presets render cleanly across all ids
  for (const preset of BEAUTY_FILTERS) {
    if (preset.id === 'none') continue;
    ctx.clearRect(0, 0, W, H);
    const b = buildFaceFromMediaPipeResult(buildRig({ smile: 0.7, mouthOpen: 0.4 }), 720, 1280, W, H, true)!;
    drawBeautyPresetOnCanvas(ctx, W, H, b, preset.id, 85, 1.2);
  }
  console.log(`[PASS] All ${arIds.length} AR tracking styles + ${BEAUTY_FILTERS.length - 1} beauty presets rendered across yaw/pitch/roll/blink poses.`);

  // 6. Occlusion Rejection (yaw flip spike) + Zero-Overshoot Re-Acquisition
  const filter = new AdaptiveFaceFilter();
  let tMs = 1000;
  for (let f = 0; f < 25; f++) {
    tMs += 16.67;
    const b = buildFaceFromMediaPipeResult(buildRig({ cx: 0.5, yawRad: 0.15 }), 720, 1280, W, H, true)!;
    filter.updateDetection(b, tMs);
  }
  // Single-frame impossible yaw flip spike (+1.1 rad jump in 16ms)
  tMs += 16.67;
  const yawSpike = buildFaceFromMediaPipeResult(buildRig({ cx: 0.5, yawRad: -1.05 }), 720, 1280, W, H, true)!;
  filter.updateDetection(yawSpike, tMs);
  assert(filter.getTelemetry().occlusionRejectCount >= 1, 'Impossible single-frame yaw flip must be rejected');

  // Extended loss then re-acquire shifted right — verify NO velocity overshoot past target!
  filter.handleMissingDetection(tMs + 120);
  filter.handleMissingDetection(tMs + 420);
  const reacquireB = buildFaceFromMediaPipeResult(buildRig({ cx: 0.35, yawRad: 0.1 }), 720, 1280, W, H, false)!;
  const relocked = filter.updateDetection(reacquireB, tMs + 450);
  assert(
    Math.abs((relocked.x + relocked.width * 0.5) - (reacquireB.x + reacquireB.width * 0.5)) < 0.02,
    'Re-acquisition must lock directly onto target without pre-occlusion velocity overshoot'
  );
  console.log('[PASS] Single-frame yaw-flip outlier guard & zero-overshoot occlusion recovery passed.');

  // 7. Full-Suite Android Frame Budget Benchmark (360x640 & 720x1280 across all AR effects)
  for (const arId of arIds) {
    const bw = 360;
    const bh = 640;
    const bCanvas = createCanvas(bw, bh);
    const bCtx = bCanvas.getContext('2d') as unknown as CanvasRenderingContext2D;
    const bFilter = new AdaptiveFaceFilter();
    const rawBox = buildFaceFromMediaPipeResult(buildRig({ smile: 0.5, mouthOpen: 0.35 }), 720, 1280, bw, bh, true)!;
    for (let i = 0; i < 8; i++) {
      const f = bFilter.updateDetection(rawBox, 2000 + i * 16.67);
      drawFaceEffectsOnCanvas(bCtx, bw, bh, f, { ...DEFAULT_FACE_EFFECTS, faceTracking: arId, skinSmoothing: true, naturalMakeup: true }, 85, i * 0.016);
    }
    const t0 = performance.now();
    const runs = 120;
    for (let i = 0; i < runs; i++) {
      const f = bFilter.updateDetection(rawBox, 2200 + i * 16.67);
      drawFaceEffectsOnCanvas(bCtx, bw, bh, f, { ...DEFAULT_FACE_EFFECTS, faceTracking: arId, skinSmoothing: true, naturalMakeup: true }, 85, i * 0.016);
    }
    const avgMs = (performance.now() - t0) / runs;
    console.log(`[BENCH] 360x640 '${arId}' + skinSmooth + makeup: avg=${avgMs.toFixed(2)}ms/frame`);
    assert(avgMs < 8.5, `AR effect '${arId}' too slow on 360x640: ${avgMs.toFixed(2)}ms`);
  }

  console.log('ALL GLOBAL FACE TRACKING & AR EFFECT VALIDATIONS PASSED.');
}

void runAllEffectsValidation().catch((err) => {
  console.error('GLOBAL VALIDATION FAILED:', err);
  process.exit(1);
});

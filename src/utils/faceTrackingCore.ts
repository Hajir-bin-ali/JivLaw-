import type { FaceLandmarkerResult, NormalizedLandmark } from '@mediapipe/tasks-vision';

export interface NormPoint {
  x: number;
  y: number;
}

export type CanvasFitMode = 'cover' | 'contain';

/**
 * Row-major 3x3 orthonormal head rotation basis in screen space:
 * right = (m[0], m[3], m[6]), up = (m[1], m[4], m[7]), forward = (m[2], m[5], m[8]).
 */
export type HeadPoseMatrix = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Screen-space [0..1] facial landmarks mapped cleanly onto the target canvas
 * (accounting for object-cover/contain aspect ratio & front-camera horizontal mirroring).
 */
export interface DetectedFaceLandmarks {
  leftEyeCenter: NormPoint;
  rightEyeCenter: NormPoint;
  leftEyeOuter: NormPoint;
  leftEyeInner: NormPoint;
  leftEyeTop: NormPoint;
  leftEyeBottom: NormPoint;
  rightEyeOuter: NormPoint;
  rightEyeInner: NormPoint;
  rightEyeTop: NormPoint;
  rightEyeBottom: NormPoint;
  leftEyebrow: NormPoint[];
  rightEyebrow: NormPoint[];
  noseBridgeTop: NormPoint;
  noseTip: NormPoint;
  noseBase: NormPoint;
  /** Anterior nasal tip apex (MediaPipe #4 blended with #1) for 3D nose-tip locking */
  noseTipApex?: NormPoint;
  leftNoseWing?: NormPoint;
  rightNoseWing?: NormPoint;
  philtrum?: NormPoint;
  leftCheek: NormPoint;
  rightCheek: NormPoint;
  mouthLeft: NormPoint;
  mouthRight: NormPoint;
  upperLipTop: NormPoint;
  lowerLipBottom: NormPoint;
  outerLip: NormPoint[];
  innerLip: NormPoint[];
  leftEyeContour?: NormPoint[];
  rightEyeContour?: NormPoint[];
  foreheadTop: NormPoint;
  chinBottom: NormPoint;
  leftTemple: NormPoint;
  rightTemple: NormPoint;
  leftJaw: NormPoint;
  rightJaw: NormPoint;
  faceOval: NormPoint[];
}

export interface DetectedFaceBox {
  /** Normalized coordinates [0..1] in target canvas space */
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  source: 'mediapipe' | 'native' | 'ycbcr';
  faceDetected: boolean;
  /** Smooth visibility factor [0..1] used for fade-in/fade-out around occlusions */
  renderOpacity?: number;
  /** Screen-space roll angle in radians (eye-to-eye tilt) */
  rollRad: number;
  /** Approximate head yaw [-1.15..1.15] (+ = turned screen-right) */
  yawRad: number;
  /** Approximate head pitch [-0.95..0.95] (+ = looking down) */
  pitchRad: number;
  /** 3x3 orthonormal head pose rotation basis in screen coordinates */
  poseMatrix?: HeadPoseMatrix;
  landmarks?: DetectedFaceLandmarks;
}

export type TrackingState = 'locked' | 'predicted' | 'occluded' | 'lost';

export interface FaceTrackingTelemetry {
  state: TrackingState;
  faceDetected: boolean;
  confidence: number;
  avgInferMs: number;
  rmsJitterNorm: number;
  activeCutoffHz: number;
  lastUpdateMs: number;
  reacquireCount: number;
  occlusionRejectCount: number;
}

// Canonical MediaPipe Face Mesh indices
export const IDX_FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377,
  152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
] as const;

export const IDX_OUTER_LIP = [
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146,
] as const;

export const IDX_INNER_LIP = [
  78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95,
] as const;

export const IDX_EYEBROW_A = [70, 63, 105, 66, 107] as const;
export const IDX_EYEBROW_B = [336, 296, 334, 293, 300] as const;

// Full eye opening contours (clockwise around each eye for clean blink-aware cutouts)
export const IDX_EYE_A_CONTOUR = [
  33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7,
] as const;
export const IDX_EYE_B_CONTOUR = [
  263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249,
] as const;

function normVec3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-6) return { x: 0, y: 0, z: 1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function crossVec3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function dotVec3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

/**
 * Builds an orthonormal 3x3 screen-space rotation matrix from yaw, pitch, roll Euler angles.
 * Right points screen-right, Up points cranial-up (screen-up = -Y), Forward points toward camera (+Z).
 */
export function buildPoseMatrixFromEuler(
  yawRad: number,
  pitchRad: number,
  rollRad: number
): HeadPoseMatrix {
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  const cr = Math.cos(rollRad);
  const sr = Math.sin(rollRad);

  // Forward vector from yaw & pitch (positive yaw turns toward +X screen-right; positive pitch tilts down toward +Y)
  const f = normVec3({
    x: sy * cp,
    y: sp,
    z: cy * cp,
  });
  // Nominal right vector before roll
  const worldUp: Vec3 = { x: 0, y: -1, z: 0 };
  const baseRight = normVec3(crossVec3(worldUp, f));
  const baseUp = normVec3(crossVec3(f, baseRight));

  // Apply continuous 360-deg screen-space roll
  const right: Vec3 = normVec3({
    x: baseRight.x * cr - baseUp.x * sr,
    y: baseRight.y * cr - baseUp.y * sr,
    z: baseRight.z * cr - baseUp.z * sr,
  });
  const up = normVec3(crossVec3(f, right));

  return [
    right.x, up.x, f.x,
    right.y, up.y, f.y,
    right.z, up.z, f.z,
  ];
}

function orthogonalizePoseMatrix(m: HeadPoseMatrix): HeadPoseMatrix {
  const r0: Vec3 = { x: m[0], y: m[3], z: m[6] };
  const u0: Vec3 = { x: m[1], y: m[4], z: m[7] };
  const right = normVec3(r0);
  const uDotR = dotVec3(u0, right);
  const up = normVec3({
    x: u0.x - right.x * uDotR,
    y: u0.y - right.y * uDotR,
    z: u0.z - right.z * uDotR,
  });
  const forward = normVec3(crossVec3(right, up));
  return [
    right.x, up.x, forward.x,
    right.y, up.y, forward.y,
    right.z, up.z, forward.z,
  ];
}

function lerpPoseMatrix(a: HeadPoseMatrix, b: HeadPoseMatrix, alpha: number): HeadPoseMatrix {
  const blended: HeadPoseMatrix = [
    a[0] + (b[0] - a[0]) * alpha,
    a[1] + (b[1] - a[1]) * alpha,
    a[2] + (b[2] - a[2]) * alpha,
    a[3] + (b[3] - a[3]) * alpha,
    a[4] + (b[4] - a[4]) * alpha,
    a[5] + (b[5] - a[5]) * alpha,
    a[6] + (b[6] - a[6]) * alpha,
    a[7] + (b[7] - a[7]) * alpha,
    a[8] + (b[8] - a[8]) * alpha,
  ];
  return orthogonalizePoseMatrix(blended);
}

/**
 * Maps normalized source video coordinates [0..1] into target canvas normalized coordinates [0..1],
 * matching `object-cover` or `object-contain` projection and optional horizontal mirroring for front cameras.
 */
export function mapVideoNormToCanvas(
  vx: number,
  vy: number,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  mirrorX: boolean,
  fitMode: CanvasFitMode = 'cover'
): NormPoint {
  const safeSrcW = Math.max(1, srcW);
  const safeSrcH = Math.max(1, srcH);
  const safeTargetW = Math.max(1, targetW);
  const safeTargetH = Math.max(1, targetH);
  const scale =
    fitMode === 'contain'
      ? Math.min(safeTargetW / safeSrcW, safeTargetH / safeSrcH)
      : Math.max(safeTargetW / safeSrcW, safeTargetH / safeSrcH);
  const dw = safeSrcW * scale;
  const dh = safeSrcH * scale;
  const offsetX = (safeTargetW - dw) / 2;
  const offsetY = (safeTargetH - dh) / 2;
  const rawPx = offsetX + vx * dw;
  const px = mirrorX ? safeTargetW - rawPx : rawPx;
  const py = offsetY + vy * dh;
  return {
    x: px / safeTargetW,
    y: py / safeTargetH,
  };
}

function avgNormPoints(pts: NormPoint[]): NormPoint {
  let sx = 0;
  let sy = 0;
  for (const p of pts) {
    sx += p.x;
    sy += p.y;
  }
  const n = Math.max(1, pts.length);
  return { x: sx / n, y: sy / n };
}

function orderBrowInnerToOuter(browPts: NormPoint[], noseBridge: NormPoint): NormPoint[] {
  if (browPts.length < 2) return browPts;
  const first = browPts[0];
  const last = browPts[browPts.length - 1];
  const dFirst = Math.hypot(first.x - noseBridge.x, first.y - noseBridge.y);
  const dLast = Math.hypot(last.x - noseBridge.x, last.y - noseBridge.y);
  return dFirst <= dLast ? browPts : [...browPts].reverse();
}

/**
 * Converts raw MediaPipe `FaceLandmarkerResult` (468/478 landmarks + optional 4x4 pose matrix)
 * into canonical screen-space `DetectedFaceBox` + `DetectedFaceLandmarks` + 3D `HeadPoseMatrix`.
 */
export function buildFaceFromMediaPipeResult(
  res: FaceLandmarkerResult,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  mirrorX: boolean,
  fitMode: CanvasFitMode = 'cover'
): DetectedFaceBox | null {
  const rawLm: NormalizedLandmark[] | undefined = res.faceLandmarks?.[0];
  if (!rawLm || rawLm.length < 468) return null;

  const pt = (index: number): NormPoint => {
    const p = rawLm[index] || rawLm[0];
    return mapVideoNormToCanvas(p.x, p.y, srcW, srcH, targetW, targetH, mirrorX, fitMode);
  };

  // Canonical side A (indices 33,133,159,145,468) and side B (362,263,386,374,473)
  const eyeA_outer = pt(33);
  const eyeA_inner = pt(133);
  const eyeA_top = pt(159);
  const eyeA_bot = pt(145);
  const eyeA_center = rawLm[468]
    ? pt(468)
    : avgNormPoints([eyeA_outer, eyeA_inner, eyeA_top, eyeA_bot]);
  const eyeA_contour = IDX_EYE_A_CONTOUR.map(pt);

  const eyeB_outer = pt(263);
  const eyeB_inner = pt(362);
  const eyeB_top = pt(386);
  const eyeB_bot = pt(374);
  const eyeB_center = rawLm[473]
    ? pt(473)
    : avgNormPoints([eyeB_outer, eyeB_inner, eyeB_top, eyeB_bot]);
  const eyeB_contour = IDX_EYE_B_CONTOUR.map(pt);

  // Anatomical left-on-screen vs right-on-screen determined by mirrorX so steep head tilts (>75 deg) never invert eyes
  const aIsScreenLeft = !mirrorX;
  const leftEyeCenter = aIsScreenLeft ? eyeA_center : eyeB_center;
  const rightEyeCenter = aIsScreenLeft ? eyeB_center : eyeA_center;
  const leftEyeOuter = aIsScreenLeft ? eyeA_outer : eyeB_outer;
  const leftEyeInner = aIsScreenLeft ? eyeA_inner : eyeB_inner;
  const leftEyeTop = aIsScreenLeft ? eyeA_top : eyeB_top;
  const leftEyeBottom = aIsScreenLeft ? eyeA_bot : eyeB_bot;
  const rightEyeOuter = aIsScreenLeft ? eyeB_outer : eyeA_outer;
  const rightEyeInner = aIsScreenLeft ? eyeB_inner : eyeA_inner;
  const rightEyeTop = aIsScreenLeft ? eyeB_top : eyeA_top;
  const rightEyeBottom = aIsScreenLeft ? eyeB_bot : eyeA_bot;
  const leftEyeContour = aIsScreenLeft ? eyeA_contour : eyeB_contour;
  const rightEyeContour = aIsScreenLeft ? eyeB_contour : eyeA_contour;

  const noseBridgeTop = pt(168);
  const browA = orderBrowInnerToOuter(IDX_EYEBROW_A.map(pt), noseBridgeTop);
  const browB = orderBrowInnerToOuter(IDX_EYEBROW_B.map(pt), noseBridgeTop);
  const leftEyebrow = aIsScreenLeft ? browA : browB;
  const rightEyebrow = aIsScreenLeft ? browB : browA;

  const cheekA = avgNormPoints([pt(205), pt(116), pt(50)]);
  const cheekB = avgNormPoints([pt(425), pt(345), pt(280)]);
  const leftCheek = aIsScreenLeft ? cheekA : cheekB;
  const rightCheek = aIsScreenLeft ? cheekB : cheekA;

  const templeA = pt(127);
  const templeB = pt(356);
  const leftTemple = aIsScreenLeft ? templeA : templeB;
  const rightTemple = aIsScreenLeft ? templeB : templeA;

  const jawA = pt(234);
  const jawB = pt(454);
  const leftJaw = aIsScreenLeft ? jawA : jawB;
  const rightJaw = aIsScreenLeft ? jawB : jawA;

  const noseWingA = pt(129);
  const noseWingB = pt(358);
  const leftNoseWing = aIsScreenLeft ? noseWingA : noseWingB;
  const rightNoseWing = aIsScreenLeft ? noseWingB : noseWingA;

  const mouthA = pt(61);
  const mouthB = pt(291);
  const mouthLeft = aIsScreenLeft ? mouthA : mouthB;
  const mouthRight = aIsScreenLeft ? mouthB : mouthA;

  const noseTipRaw1 = pt(1);
  const noseTipRaw4 = pt(4);
  const noseTipApex: NormPoint = {
    x: noseTipRaw4.x * 0.78 + noseTipRaw1.x * 0.22,
    y: noseTipRaw4.y * 0.78 + noseTipRaw1.y * 0.22,
  };
  const noseTip = noseTipRaw1;
  const noseBase = pt(2);
  const philtrum = pt(164);
  const upperLipTop = pt(0);
  const lowerLipBottom = pt(17);
  const foreheadTop = pt(10);
  const chinBottom = pt(152);
  const outerLip = IDX_OUTER_LIP.map(pt);
  const innerLip = IDX_INNER_LIP.map(pt);
  const faceOval = IDX_FACE_OVAL.map(pt);

  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const p of faceOval) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const boxW = Math.max(0.05, maxX - minX);
  const boxH = Math.max(0.06, maxY - minY);

  // Continuous 360-degree screen-space eye-to-eye roll
  const dxPx = (rightEyeCenter.x - leftEyeCenter.x) * targetW;
  const dyPx = (rightEyeCenter.y - leftEyeCenter.y) * targetH;
  const rollRad = Math.hypot(dxPx, dyPx) > 0.5 ? Math.atan2(dyPx, dxPx) : 0;

  let yawRad = 0;
  let pitchRad = 0;
  const mat = res.facialTransformationMatrixes?.[0]?.data;
  if (mat && mat.length >= 12) {
    const rawYaw = Math.atan2(mat[8], mat[10]);
    const rawPitch = Math.asin(Math.max(-0.98, Math.min(0.98, -mat[9])));
    yawRad = mirrorX ? -rawYaw : rawYaw;
    pitchRad = rawPitch;
  } else {
    const ex = Math.cos(rollRad);
    const ey = Math.sin(rollRad);
    const vx = -ey;
    const vy = ex;
    const dLeft = Math.abs((noseTip.x - leftJaw.x) * targetW * ex + (noseTip.y - leftJaw.y) * targetH * ey);
    const dRight = Math.abs((rightJaw.x - noseTip.x) * targetW * ex + (rightJaw.y - noseTip.y) * targetH * ey);
    yawRad = ((dLeft - dRight) / Math.max(1, dLeft + dRight)) * 1.15;
    const eyeMidPxX = ((leftEyeCenter.x + rightEyeCenter.x) * 0.5) * targetW;
    const eyeMidPxY = ((leftEyeCenter.y + rightEyeCenter.y) * 0.5) * targetH;
    const faceSpanPx = Math.max(
      12,
      Math.hypot((chinBottom.x - foreheadTop.x) * targetW, (chinBottom.y - foreheadTop.y) * targetH)
    );
    const noseVertPx = (noseTip.x * targetW - eyeMidPxX) * vx + (noseTip.y * targetH - eyeMidPxY) * vy;
    pitchRad = (noseVertPx / faceSpanPx - 0.19) * 1.9;
  }

  const clampedYaw = Math.max(-1.12, Math.min(1.12, yawRad));
  const clampedPitch = Math.max(-0.95, Math.min(0.95, pitchRad));
  const poseMatrix = buildPoseMatrixFromEuler(clampedYaw, clampedPitch, rollRad);

  return {
    x: minX,
    y: minY,
    width: boxW,
    height: boxH,
    confidence: 0.96,
    source: 'mediapipe',
    faceDetected: true,
    renderOpacity: 1,
    rollRad,
    yawRad: clampedYaw,
    pitchRad: clampedPitch,
    poseMatrix,
    landmarks: {
      leftEyeCenter,
      rightEyeCenter,
      leftEyeOuter,
      leftEyeInner,
      leftEyeTop,
      leftEyeBottom,
      rightEyeOuter,
      rightEyeInner,
      rightEyeTop,
      rightEyeBottom,
      leftEyebrow,
      rightEyebrow,
      noseBridgeTop,
      noseTip,
      noseTipApex,
      noseBase,
      leftNoseWing,
      rightNoseWing,
      philtrum,
      leftCheek,
      rightCheek,
      mouthLeft,
      mouthRight,
      upperLipTop,
      lowerLipBottom,
      outerLip,
      innerLip,
      leftEyeContour,
      rightEyeContour,
      foreheadTop,
      chinBottom,
      leftTemple,
      rightTemple,
      leftJaw,
      rightJaw,
      faceOval,
    },
  };
}

function lerpPt(a: NormPoint, b: NormPoint, alpha: number): NormPoint {
  return {
    x: a.x + (b.x - a.x) * alpha,
    y: a.y + (b.y - a.y) * alpha,
  };
}

function lerpPtArr(a: NormPoint[] | undefined, b: NormPoint[] | undefined, alpha: number): NormPoint[] | undefined {
  if (!b) return a;
  if (!a || a.length !== b.length) return b;
  const out: NormPoint[] = new Array(b.length);
  for (let i = 0; i < b.length; i++) {
    out[i] = lerpPt(a[i], b[i], alpha);
  }
  return out;
}

function lerpAngle(prev: number, next: number, alpha: number): number {
  let diff = next - prev;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return prev + diff * alpha;
}

export function oneEuroAlpha(dtSec: number, cutoffHz: number): number {
  const safeDt = Math.max(0.004, Math.min(0.2, dtSec));
  const tau = 1 / (2 * Math.PI * Math.max(0.1, cutoffHz));
  return 1 / (1 + tau / safeDt);
}

function transformPtDelta(
  p: NormPoint,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
  scaleFactor: number,
  dRoll: number
): NormPoint {
  const rx = (p.x - cx) * scaleFactor;
  const ry = (p.y - cy) * scaleFactor;
  if (Math.abs(dRoll) < 0.0001) {
    return { x: cx + dx + rx, y: cy + dy + ry };
  }
  const c = Math.cos(dRoll);
  const s = Math.sin(dRoll);
  return {
    x: cx + dx + rx * c - ry * s,
    y: cy + dy + rx * s + ry * c,
  };
}

export function projectFaceMotion(
  face: DetectedFaceBox,
  dx: number,
  dy: number,
  scaleFactor: number,
  dRoll: number,
  dYaw: number,
  dPitch: number,
  renderOpacity: number
): DetectedFaceBox {
  const cx = face.x + face.width * 0.5;
  const cy = face.y + face.height * 0.5;
  const newW = Math.max(0.05, Math.min(1.2, face.width * scaleFactor));
  const newH = Math.max(0.06, Math.min(1.3, face.height * scaleFactor));
  const newCx = cx + dx;
  const newCy = cy + dy;

  let nextLm: DetectedFaceLandmarks | undefined = undefined;
  if (face.landmarks) {
    const L = face.landmarks;
    const tp = (p: NormPoint) => transformPtDelta(p, cx, cy, dx, dy, scaleFactor, dRoll);
    nextLm = {
      leftEyeCenter: tp(L.leftEyeCenter),
      rightEyeCenter: tp(L.rightEyeCenter),
      leftEyeOuter: tp(L.leftEyeOuter),
      leftEyeInner: tp(L.leftEyeInner),
      leftEyeTop: tp(L.leftEyeTop),
      leftEyeBottom: tp(L.leftEyeBottom),
      rightEyeOuter: tp(L.rightEyeOuter),
      rightEyeInner: tp(L.rightEyeInner),
      rightEyeTop: tp(L.rightEyeTop),
      rightEyeBottom: tp(L.rightEyeBottom),
      leftEyebrow: L.leftEyebrow.map(tp),
      rightEyebrow: L.rightEyebrow.map(tp),
      noseBridgeTop: tp(L.noseBridgeTop),
      noseTip: tp(L.noseTip),
      noseTipApex: L.noseTipApex ? tp(L.noseTipApex) : undefined,
      noseBase: tp(L.noseBase),
      leftNoseWing: L.leftNoseWing ? tp(L.leftNoseWing) : undefined,
      rightNoseWing: L.rightNoseWing ? tp(L.rightNoseWing) : undefined,
      philtrum: L.philtrum ? tp(L.philtrum) : undefined,
      leftCheek: tp(L.leftCheek),
      rightCheek: tp(L.rightCheek),
      mouthLeft: tp(L.mouthLeft),
      mouthRight: tp(L.mouthRight),
      upperLipTop: tp(L.upperLipTop),
      lowerLipBottom: tp(L.lowerLipBottom),
      outerLip: L.outerLip.map(tp),
      innerLip: L.innerLip.map(tp),
      leftEyeContour: L.leftEyeContour ? L.leftEyeContour.map(tp) : undefined,
      rightEyeContour: L.rightEyeContour ? L.rightEyeContour.map(tp) : undefined,
      foreheadTop: tp(L.foreheadTop),
      chinBottom: tp(L.chinBottom),
      leftTemple: tp(L.leftTemple),
      rightTemple: tp(L.rightTemple),
      leftJaw: tp(L.leftJaw),
      rightJaw: tp(L.rightJaw),
      faceOval: L.faceOval.map(tp),
    };
  }

  const nextRoll = face.rollRad + dRoll;
  const nextYaw = Math.max(-1.12, Math.min(1.12, face.yawRad + dYaw));
  const nextPitch = Math.max(-0.95, Math.min(0.95, face.pitchRad + dPitch));

  return {
    ...face,
    x: newCx - newW * 0.5,
    y: newCy - newH * 0.5,
    width: newW,
    height: newH,
    renderOpacity,
    rollRad: nextRoll,
    yawRad: nextYaw,
    pitchRad: nextPitch,
    poseMatrix: buildPoseMatrixFromEuler(nextYaw, nextPitch, nextRoll),
    landmarks: nextLm,
  };
}

interface MotionVelocityState {
  vx: number;
  vy: number;
  vScale: number;
  vRoll: number;
  vYaw: number;
  vPitch: number;
}

const ZERO_VELOCITY: MotionVelocityState = {
  vx: 0,
  vy: 0,
  vScale: 0,
  vRoll: 0,
  vYaw: 0,
  vPitch: 0,
};

export interface AdaptiveFaceFilterConfig {
  /** Base One-Euro min cutoff frequency (Hz) for rigid pose & contour when still (default 1.25) */
  minCutoffHz?: number;
  /** Velocity responsiveness slope for One-Euro filter (default 48) */
  beta?: number;
  /** Derivative low-pass cutoff (Hz) (default 3.6) */
  dCutoffHz?: number;
  /** Minimum cutoff (Hz) for dynamic expressions (eyelids, lips, brows) (default 3.8) */
  exprMinCutoffHz?: number;
  /** Short-horizon velocity lead compensation in seconds to offset inference latency (default 0.014) */
  leadCompSec?: number;
  /** Maximum coast duration (ms) when detection drops due to occlusion (default 380) */
  occlusionHoldMs?: number;
}

/**
 * Reusable Dual-Band One-Euro Face Filter + 3D Pose Smoother + Stateless Predictor + Occlusion Recovery Engine.
 * Designed for zero-allocation real-time tracking across 30/60fps mobile cameras and Feature Lab modules.
 */
export class AdaptiveFaceFilter {
  private readonly cfg: Required<AdaptiveFaceFilterConfig>;
  private filteredFace: DetectedFaceBox | null = null;
  private lastOutputFace: DetectedFaceBox | null = null;
  private velocity: MotionVelocityState = { ...ZERO_VELOCITY };
  private filteredDerivs = { vx: 0, vy: 0, vW: 0, vRoll: 0 };

  private lastDetectMs = 0;
  private lastStateMs = 0;
  private lastFaceSeenMs = 0;
  private wasOccluded = false;
  private outlierStreak = 0;
  private state: TrackingState = 'lost';
  private rmsJitterNorm = 0;
  private activeCutoffHz = 1.25;
  private reacquireCount = 0;
  private occlusionRejectCount = 0;
  private avgInferMs = 10;

  constructor(config?: AdaptiveFaceFilterConfig) {
    this.cfg = {
      minCutoffHz: config?.minCutoffHz ?? 1.25,
      beta: config?.beta ?? 48.0,
      dCutoffHz: config?.dCutoffHz ?? 3.6,
      exprMinCutoffHz: config?.exprMinCutoffHz ?? 3.8,
      leadCompSec: config?.leadCompSec ?? 0.014,
      occlusionHoldMs: config?.occlusionHoldMs ?? 380,
    };
    this.activeCutoffHz = this.cfg.minCutoffHz;
  }

  public reset(): void {
    this.filteredFace = null;
    this.lastOutputFace = null;
    this.velocity = { ...ZERO_VELOCITY };
    this.filteredDerivs = { vx: 0, vy: 0, vW: 0, vRoll: 0 };
    this.lastDetectMs = 0;
    this.lastStateMs = 0;
    this.lastFaceSeenMs = 0;
    this.wasOccluded = false;
    this.outlierStreak = 0;
    this.state = 'lost';
    this.rmsJitterNorm = 0;
    this.activeCutoffHz = this.cfg.minCutoffHz;
  }

  public recordInferenceMs(inferMs: number): void {
    if (inferMs > 0 && inferMs < 250) {
      this.avgInferMs = this.avgInferMs * 0.8 + inferMs * 0.2;
    }
  }

  public getCurrentFace(): DetectedFaceBox | null {
    return this.lastOutputFace ?? this.filteredFace;
  }

  public getTelemetry(): FaceTrackingTelemetry {
    return {
      state: this.state,
      faceDetected: Boolean(this.lastOutputFace?.faceDetected),
      confidence: this.lastOutputFace?.confidence ?? 0,
      avgInferMs: Number(this.avgInferMs.toFixed(2)),
      rmsJitterNorm: Number(this.rmsJitterNorm.toFixed(6)),
      activeCutoffHz: Number(this.activeCutoffHz.toFixed(2)),
      lastUpdateMs: this.lastFaceSeenMs,
      reacquireCount: this.reacquireCount,
      occlusionRejectCount: this.occlusionRejectCount,
    };
  }

  private isPlausibleUpdate(prev: DetectedFaceBox, raw: DetectedFaceBox, dtSec: number): boolean {
    const aspect = raw.height / Math.max(0.03, raw.width);
    if (aspect < 0.55 || aspect > 2.6) {
      return false;
    }
    if (dtSec > 0.28) return true;
    const prevCx = prev.x + prev.width * 0.5;
    const prevCy = prev.y + prev.height * 0.5;
    const rawCx = raw.x + raw.width * 0.5;
    const rawCy = raw.y + raw.height * 0.5;
    const jumpDist = Math.hypot(rawCx - prevCx, rawCy - prevCy);
    const scaleRatio = raw.width / Math.max(0.04, prev.width);
    const dYaw = Math.abs(raw.yawRad - prev.yawRad);
    // Reject single-frame hand-occlusion collapse, extreme teleport, or sudden orientation flip
    if (dtSec < 0.14 && (jumpDist > 0.36 || scaleRatio < 0.38 || scaleRatio > 2.5 || dYaw > 1.05)) {
      return false;
    }
    return true;
  }

  /**
   * Updates filter with a new raw detection frame and returns a jitter-free, lead-compensated 3D pose.
   */
  public updateDetection(
    raw: DetectedFaceBox,
    nowMs: number,
    snapOnAspectChange = false
  ): DetectedFaceBox {
    const prev = this.filteredFace;
    const rawPose =
      raw.poseMatrix ?? buildPoseMatrixFromEuler(raw.yawRad, raw.pitchRad, raw.rollRad);

    if (!prev || snapOnAspectChange || Boolean(prev.landmarks) !== Boolean(raw.landmarks)) {
      if (!prev && this.lastDetectMs > 0) {
        this.reacquireCount += 1;
      }
      this.velocity = { ...ZERO_VELOCITY };
      this.filteredDerivs = { vx: 0, vy: 0, vW: 0, vRoll: 0 };
      this.wasOccluded = false;
      this.outlierStreak = 0;
      this.lastDetectMs = nowMs;
      this.lastStateMs = nowMs;
      this.lastFaceSeenMs = nowMs;
      this.state = 'locked';
      const snapped: DetectedFaceBox = { ...raw, poseMatrix: rawPose, renderOpacity: 1 };
      this.filteredFace = snapped;
      this.lastOutputFace = snapped;
      return snapped;
    }

    const dtSec = Math.max(0.008, Math.min(0.25, (nowMs - (this.lastFaceSeenMs || nowMs)) / 1000));

    // Partial occlusion single-frame outlier guard
    if (!this.isPlausibleUpdate(prev, raw, dtSec) && this.outlierStreak < 2) {
      this.outlierStreak += 1;
      this.occlusionRejectCount += 1;
      return this.handleMissingDetection(nowMs) ?? prev;
    }
    this.outlierStreak = 0;
    this.lastDetectMs = nowMs;
    this.lastFaceSeenMs = nowMs;
    this.lastStateMs = nowMs;

    const prevCx = prev.x + prev.width * 0.5;
    const prevCy = prev.y + prev.height * 0.5;
    const rawCx = raw.x + raw.width * 0.5;
    const rawCy = raw.y + raw.height * 0.5;

    // Dual-band One-Euro Filter
    const dAlpha = oneEuroAlpha(dtSec, this.cfg.dCutoffHz);
    const instVx = (rawCx - prevCx) / dtSec;
    const instVy = (rawCy - prevCy) / dtSec;
    const instVW = (raw.width - prev.width) / dtSec;
    let dRollRaw = raw.rollRad - prev.rollRad;
    while (dRollRaw > Math.PI) dRollRaw -= Math.PI * 2;
    while (dRollRaw < -Math.PI) dRollRaw += Math.PI * 2;
    const instVRoll = dRollRaw / dtSec;

    this.filteredDerivs.vx += (instVx - this.filteredDerivs.vx) * dAlpha;
    this.filteredDerivs.vy += (instVy - this.filteredDerivs.vy) * dAlpha;
    this.filteredDerivs.vW += (instVW - this.filteredDerivs.vW) * dAlpha;
    this.filteredDerivs.vRoll += (instVRoll - this.filteredDerivs.vRoll) * dAlpha;

    const netSpeed =
      Math.hypot(this.filteredDerivs.vx, this.filteredDerivs.vy) +
      Math.abs(this.filteredDerivs.vW) * 0.75 +
      Math.abs(this.filteredDerivs.vRoll) * 0.14;

    const cutoffHz = this.cfg.minCutoffHz + this.cfg.beta * netSpeed;
    this.activeCutoffHz = cutoffHz;
    let alpha = oneEuroAlpha(dtSec, cutoffHz);
    let exprAlpha = oneEuroAlpha(dtSec, Math.max(this.cfg.exprMinCutoffHz, cutoffHz * 1.25));

    const recoveringFromOcclusion = this.wasOccluded;
    if (recoveringFromOcclusion) {
      // Smooth instant snap-back while resetting pre-occlusion momentum so re-acquire never overshoots
      alpha = Math.max(alpha, 0.9);
      exprAlpha = Math.max(exprAlpha, 0.94);
      this.velocity = { ...ZERO_VELOCITY };
      this.wasOccluded = false;
      this.reacquireCount += 1;
    }

    alpha = Math.min(0.98, Math.max(0.11, alpha));
    exprAlpha = Math.min(0.99, Math.max(0.28, exprAlpha));

    let smoothedLm: DetectedFaceLandmarks | undefined = raw.landmarks;
    if (prev.landmarks && raw.landmarks) {
      const pL = prev.landmarks;
      const rL = raw.landmarks;
      smoothedLm = {
        leftEyeCenter: lerpPt(pL.leftEyeCenter, rL.leftEyeCenter, alpha),
        rightEyeCenter: lerpPt(pL.rightEyeCenter, rL.rightEyeCenter, alpha),
        leftEyeOuter: lerpPt(pL.leftEyeOuter, rL.leftEyeOuter, alpha),
        leftEyeInner: lerpPt(pL.leftEyeInner, rL.leftEyeInner, alpha),
        leftEyeTop: lerpPt(pL.leftEyeTop, rL.leftEyeTop, exprAlpha),
        leftEyeBottom: lerpPt(pL.leftEyeBottom, rL.leftEyeBottom, exprAlpha),
        rightEyeOuter: lerpPt(pL.rightEyeOuter, rL.rightEyeOuter, alpha),
        rightEyeInner: lerpPt(pL.rightEyeInner, rL.rightEyeInner, alpha),
        rightEyeTop: lerpPt(pL.rightEyeTop, rL.rightEyeTop, exprAlpha),
        rightEyeBottom: lerpPt(pL.rightEyeBottom, rL.rightEyeBottom, exprAlpha),
        leftEyebrow: lerpPtArr(pL.leftEyebrow, rL.leftEyebrow, exprAlpha) || rL.leftEyebrow,
        rightEyebrow: lerpPtArr(pL.rightEyebrow, rL.rightEyebrow, exprAlpha) || rL.rightEyebrow,
        noseBridgeTop: lerpPt(pL.noseBridgeTop, rL.noseBridgeTop, alpha),
        noseTip: lerpPt(pL.noseTip, rL.noseTip, alpha),
        noseTipApex: rL.noseTipApex
          ? pL.noseTipApex
            ? lerpPt(pL.noseTipApex, rL.noseTipApex, alpha)
            : rL.noseTipApex
          : undefined,
        noseBase: lerpPt(pL.noseBase, rL.noseBase, alpha),
        leftNoseWing: rL.leftNoseWing
          ? pL.leftNoseWing
            ? lerpPt(pL.leftNoseWing, rL.leftNoseWing, alpha)
            : rL.leftNoseWing
          : undefined,
        rightNoseWing: rL.rightNoseWing
          ? pL.rightNoseWing
            ? lerpPt(pL.rightNoseWing, rL.rightNoseWing, alpha)
            : rL.rightNoseWing
          : undefined,
        philtrum: rL.philtrum
          ? pL.philtrum
            ? lerpPt(pL.philtrum, rL.philtrum, exprAlpha)
            : rL.philtrum
          : undefined,
        leftCheek: lerpPt(pL.leftCheek, rL.leftCheek, alpha),
        rightCheek: lerpPt(pL.rightCheek, rL.rightCheek, alpha),
        mouthLeft: lerpPt(pL.mouthLeft, rL.mouthLeft, exprAlpha),
        mouthRight: lerpPt(pL.mouthRight, rL.mouthRight, exprAlpha),
        upperLipTop: lerpPt(pL.upperLipTop, rL.upperLipTop, exprAlpha),
        lowerLipBottom: lerpPt(pL.lowerLipBottom, rL.lowerLipBottom, exprAlpha),
        outerLip: lerpPtArr(pL.outerLip, rL.outerLip, exprAlpha) || rL.outerLip,
        innerLip: lerpPtArr(pL.innerLip, rL.innerLip, exprAlpha) || rL.innerLip,
        leftEyeContour: lerpPtArr(pL.leftEyeContour, rL.leftEyeContour, exprAlpha),
        rightEyeContour: lerpPtArr(pL.rightEyeContour, rL.rightEyeContour, exprAlpha),
        foreheadTop: lerpPt(pL.foreheadTop, rL.foreheadTop, alpha),
        chinBottom: lerpPt(pL.chinBottom, rL.chinBottom, exprAlpha),
        leftTemple: lerpPt(pL.leftTemple, rL.leftTemple, alpha),
        rightTemple: lerpPt(pL.rightTemple, rL.rightTemple, alpha),
        leftJaw: lerpPt(pL.leftJaw, rL.leftJaw, alpha),
        rightJaw: lerpPt(pL.rightJaw, rL.rightJaw, alpha),
        faceOval: lerpPtArr(pL.faceOval, rL.faceOval, alpha) || rL.faceOval,
      };
    }

    const nextX = prev.x + (raw.x - prev.x) * alpha;
    const nextY = prev.y + (raw.y - prev.y) * alpha;
    const nextW = prev.width + (raw.width - prev.width) * alpha;
    const nextH = prev.height + (raw.height - prev.height) * alpha;
    const nextRoll = lerpAngle(prev.rollRad, raw.rollRad, alpha);
    const nextYaw = prev.yawRad + (raw.yawRad - prev.yawRad) * alpha;
    const nextPitch = prev.pitchRad + (raw.pitchRad - prev.pitchRad) * alpha;
    const prevPose =
      prev.poseMatrix ?? buildPoseMatrixFromEuler(prev.yawRad, prev.pitchRad, prev.rollRad);
    const nextPose = lerpPoseMatrix(prevPose, rawPose, alpha);
    const prevOpacity = prev.renderOpacity ?? 1;
    const nextOpacity = Math.min(1, prevOpacity + (1 - prevOpacity) * 0.45 + 0.14);

    const nextCx = nextX + nextW * 0.5;
    const nextCy = nextY + nextH * 0.5;
    const dRollFrame = lerpAngle(0, nextRoll - prev.rollRad, 1);

    const frameStep = Math.hypot(nextCx - prevCx, nextCy - prevCy);
    this.rmsJitterNorm = this.rmsJitterNorm * 0.85 + frameStep * 0.15;

    if (!recoveringFromOcclusion) {
      const velAlpha = 0.72;
      const clampV = (v: number, maxAbs: number) => Math.max(-maxAbs, Math.min(maxAbs, v));
      this.velocity = {
        vx: this.velocity.vx + (clampV((nextCx - prevCx) / dtSec, 2.5) - this.velocity.vx) * velAlpha,
        vy: this.velocity.vy + (clampV((nextCy - prevCy) / dtSec, 2.5) - this.velocity.vy) * velAlpha,
        vScale:
          this.velocity.vScale +
          (clampV((nextW - prev.width) / Math.max(0.05, prev.width) / dtSec, 2.2) - this.velocity.vScale) * velAlpha,
        vRoll: this.velocity.vRoll + (clampV(dRollFrame / dtSec, 4.5) - this.velocity.vRoll) * velAlpha,
        vYaw: this.velocity.vYaw + (clampV((nextYaw - prev.yawRad) / dtSec, 4.5) - this.velocity.vYaw) * velAlpha,
        vPitch: this.velocity.vPitch + (clampV((nextPitch - prev.pitchRad) / dtSec, 4.5) - this.velocity.vPitch) * velAlpha,
      };
    }

    const filtered: DetectedFaceBox = {
      x: nextX,
      y: nextY,
      width: nextW,
      height: nextH,
      confidence: raw.confidence,
      source: raw.source,
      faceDetected: true,
      renderOpacity: nextOpacity,
      rollRad: nextRoll,
      yawRad: nextYaw,
      pitchRad: nextPitch,
      poseMatrix: nextPose,
      landmarks: smoothedLm,
    };
    this.filteredFace = filtered;
    this.state = 'locked';

    // Adaptive velocity-gated lead compensation matching observed inference delay
    const speedMag = Math.hypot(this.velocity.vx, this.velocity.vy) + Math.abs(this.velocity.vYaw) * 0.25;
    const leadGate = Math.min(1, Math.max(0, (speedMag - 0.035) / 0.16));
    const adaptiveLead = Math.min(0.022, Math.max(this.cfg.leadCompSec, (this.avgInferMs * 0.55) / 1000));
    const leadSec = adaptiveLead * leadGate;
    const output =
      leadSec > 0.001
        ? projectFaceMotion(
            filtered,
            this.velocity.vx * leadSec,
            this.velocity.vy * leadSec,
            Math.max(0.94, Math.min(1.06, 1 + this.velocity.vScale * leadSec)),
            this.velocity.vRoll * leadSec,
            this.velocity.vYaw * leadSec,
            this.velocity.vPitch * leadSec,
            nextOpacity
          )
        : filtered;

    this.lastOutputFace = output;
    return output;
  }

  /**
   * Pure stateless forward prediction between MediaPipe inference ticks (zero drift accumulation).
   */
  public predictBetweenTicks(nowMs: number): DetectedFaceBox | null {
    if (!this.filteredFace) return null;
    const elapsedSec = Math.min(0.045, Math.max(0, (nowMs - this.lastFaceSeenMs) / 1000));
    if (elapsedSec < 0.002) {
      this.state = 'locked';
      this.lastOutputFace = this.filteredFace;
      return this.filteredFace;
    }
    const leadSec = elapsedSec + this.cfg.leadCompSec * 0.5;
    const predicted = projectFaceMotion(
      this.filteredFace,
      this.velocity.vx * leadSec * 0.85,
      this.velocity.vy * leadSec * 0.85,
      Math.max(0.88, Math.min(1.12, 1 + this.velocity.vScale * leadSec * 0.8)),
      this.velocity.vRoll * leadSec * 0.85,
      this.velocity.vYaw * leadSec * 0.78,
      this.velocity.vPitch * leadSec * 0.78,
      this.filteredFace.renderOpacity ?? 1
    );
    this.state = 'predicted';
    this.lastStateMs = nowMs;
    this.lastOutputFace = predicted;
    return predicted;
  }

  /**
   * Handles momentary occlusion / detection drop with damped inertial coast & smooth fade-out.
   */
  public handleMissingDetection(nowMs: number): DetectedFaceBox | null {
    if (!this.filteredFace) {
      this.state = 'lost';
      this.lastOutputFace = null;
      return null;
    }
    const missingMs = Math.max(0, nowMs - this.lastFaceSeenMs);
    if (missingMs <= this.cfg.occlusionHoldMs) {
      this.wasOccluded = true;
      this.state = 'occluded';
      const elapsedSec = Math.min(0.18, missingMs / 1000);
      const damping = Math.exp(-missingMs / 145);
      const effectiveSec = elapsedSec * damping * 0.55;
      const fadeStart = this.cfg.occlusionHoldMs * 0.5;
      const fadeSpan = Math.max(60, this.cfg.occlusionHoldMs - fadeStart);
      const fadeOpacity =
        missingMs <= fadeStart ? 1 : Math.max(0, 1 - (missingMs - fadeStart) / fadeSpan);

      const predicted = projectFaceMotion(
        this.filteredFace,
        this.velocity.vx * effectiveSec,
        this.velocity.vy * effectiveSec,
        Math.max(0.92, Math.min(1.08, 1 + this.velocity.vScale * effectiveSec * 0.75)),
        this.velocity.vRoll * effectiveSec * 0.9,
        this.velocity.vYaw * effectiveSec * 0.8,
        this.velocity.vPitch * effectiveSec * 0.8,
        fadeOpacity
      );
      this.lastStateMs = nowMs;
      this.lastOutputFace = predicted;
      return predicted;
    }

    this.filteredFace = null;
    this.lastOutputFace = null;
    this.velocity = { ...ZERO_VELOCITY };
    this.wasOccluded = false;
    this.state = 'lost';
    return null;
  }
}

export interface ResolvedFaceMetrics {
  fx: number;
  fy: number;
  fw: number;
  fh: number;
  cx: number;
  cy: number;
  rollRad: number;
  yawRad: number;
  pitchRad: number;
  yawScale: number;
  poseMatrix: HeadPoseMatrix;
  rightAxis: Vec3;
  upAxis: Vec3;
  forwardAxis: Vec3;
  eyeDistPx: number;
  /** 3D yaw/pitch-corrected inter-ocular scale in pixels */
  unitEyePx: number;
  /** 3D yaw/pitch-corrected cranial temple-to-temple width in pixels */
  headSpanPx: number;
  /** 3D yaw-corrected jawline span in pixels */
  jawWidthPx: number;
  /** 3D pitch-corrected vertical face height in pixels */
  faceHeightPx: number;
  /** Jaw-to-temple width ratio (<0.9 heart/V-shape, ~0.95 oval, >1.0 square/round) */
  jawToForeheadRatio: number;
  /** Nasal bridge length from glabella to tip apex in pixels */
  noseBridgeLenPx: number;
  leftEye: NormPoint;
  rightEye: NormPoint;
  leftEyeOuter: NormPoint;
  leftEyeInner: NormPoint;
  leftEyeTop: NormPoint;
  leftEyeBottom: NormPoint;
  rightEyeOuter: NormPoint;
  rightEyeInner: NormPoint;
  rightEyeTop: NormPoint;
  rightEyeBottom: NormPoint;
  leftEyeContourPx: NormPoint[] | null;
  rightEyeContourPx: NormPoint[] | null;
  leftEyeOpenRatio: number;
  rightEyeOpenRatio: number;
  leftBrow: NormPoint[];
  rightBrow: NormPoint[];
  noseBridgeTop: NormPoint;
  noseTip: NormPoint;
  noseTipApex: NormPoint;
  noseBase: NormPoint;
  leftNoseWing: NormPoint;
  rightNoseWing: NormPoint;
  philtrum: NormPoint;
  leftCheek: NormPoint;
  rightCheek: NormPoint;
  mouthCenter: NormPoint;
  mouthLeft: NormPoint;
  mouthRight: NormPoint;
  upperLipTop: NormPoint;
  lowerLipBottom: NormPoint;
  mouthWidthPx: number;
  mouthHeightPx: number;
  mouthOpenRatio: number;
  smileScore: number;
  outerLipPx: NormPoint[] | null;
  innerLipPx: NormPoint[] | null;
  foreheadTop: NormPoint;
  chinBottom: NormPoint;
  leftTemple: NormPoint;
  rightTemple: NormPoint;
  leftJaw: NormPoint;
  rightJaw: NormPoint;
  faceOvalPx: NormPoint[] | null;
}

/**
 * Projects a 3D head-local offset `(lx, ly, lz)` (measured in `unitPx` scale around `anchorPx`)
 * onto screen 2D pixels using weak-perspective 3D head pose `(rightAxis, upAxis, forwardAxis)`.
 */
export function projectHeadPoint3D(
  m: ResolvedFaceMetrics,
  anchorPx: NormPoint,
  lx: number,
  ly: number,
  lz: number,
  unitPx = m.headSpanPx
): { x: number; y: number; depthFactor: number } {
  const rx = m.rightAxis.x * lx + m.upAxis.x * ly + m.forwardAxis.x * lz;
  const ry = m.rightAxis.y * lx + m.upAxis.y * ly + m.forwardAxis.y * lz;
  const rz = m.rightAxis.z * lx + m.upAxis.z * ly + m.forwardAxis.z * lz;
  // Weak-perspective depth scale: points closer to camera (+rz) enlarge slightly, receding points (-rz) shrink softly
  const depthFactor = Math.max(0.72, Math.min(1.28, 1 + rz * 0.22));
  return {
    x: anchorPx.x + rx * unitPx * depthFactor,
    y: anchorPx.y + ry * unitPx * depthFactor,
    depthFactor,
  };
}

export function resolveMetrics(
  face: DetectedFaceBox,
  width: number,
  height: number
): ResolvedFaceMetrics {
  const fx = face.x * width;
  const fy = face.y * height;
  const fw = face.width * width;
  const fh = face.height * height;
  const toPx = (p: NormPoint): NormPoint => ({ x: p.x * width, y: p.y * height });
  const lm = face.landmarks;
  const yawCos = Math.max(0.45, Math.cos(face.yawRad * 0.98));
  const pitchCos = Math.max(0.55, Math.cos(face.pitchRad * 0.92));

  const poseMatrix =
    face.poseMatrix ?? buildPoseMatrixFromEuler(face.yawRad, face.pitchRad, face.rollRad);
  const rightAxis: Vec3 = { x: poseMatrix[0], y: poseMatrix[3], z: poseMatrix[6] };
  const upAxis: Vec3 = { x: poseMatrix[1], y: poseMatrix[4], z: poseMatrix[7] };
  const forwardAxis: Vec3 = { x: poseMatrix[2], y: poseMatrix[5], z: poseMatrix[8] };

  if (lm) {
    const leftEye = toPx(lm.leftEyeCenter);
    const rightEye = toPx(lm.rightEyeCenter);
    const eyeDistPx = Math.max(4, Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y));
    const noseBridgeTop = toPx(lm.noseBridgeTop);
    const noseTip = toPx(lm.noseTip);
    const noseTipApex = lm.noseTipApex ? toPx(lm.noseTipApex) : noseTip;
    const noseBase = toPx(lm.noseBase);
    const leftCheek = toPx(lm.leftCheek);
    const rightCheek = toPx(lm.rightCheek);
    const leftTemple = toPx(lm.leftTemple);
    const rightTemple = toPx(lm.rightTemple);
    const leftJaw = toPx(lm.leftJaw);
    const rightJaw = toPx(lm.rightJaw);
    const leftEyeOuter = toPx(lm.leftEyeOuter);
    const leftEyeInner = toPx(lm.leftEyeInner);
    const leftEyeTop = toPx(lm.leftEyeTop);
    const leftEyeBottom = toPx(lm.leftEyeBottom);
    const rightEyeOuter = toPx(lm.rightEyeOuter);
    const rightEyeInner = toPx(lm.rightEyeInner);
    const rightEyeTop = toPx(lm.rightEyeTop);
    const rightEyeBottom = toPx(lm.rightEyeBottom);

    const mL = toPx(lm.mouthLeft);
    const mR = toPx(lm.mouthRight);
    const uTop = toPx(lm.upperLipTop);
    const lBot = toPx(lm.lowerLipBottom);
    const mouthCenter = {
      x: (mL.x + mR.x + uTop.x + lBot.x) * 0.25,
      y: (mL.y + mR.y + uTop.y + lBot.y) * 0.25,
    };
    const mouthWidthPx = Math.max(4, Math.hypot(mR.x - mL.x, mR.y - mL.y));
    const mouthHeightPx = Math.max(2, Math.hypot(lBot.x - uTop.x, lBot.y - uTop.y));
    const foreheadTop = toPx(lm.foreheadTop);
    const chinBottom = toPx(lm.chinBottom);
    const cx = (foreheadTop.x + noseTip.x + chinBottom.x) / 3;
    const cy = (foreheadTop.y + noseTip.y * 1.3 + chinBottom.y * 0.7) / 3;

    const faceVertPx = Math.max(8, Math.hypot(chinBottom.x - foreheadTop.x, chinBottom.y - foreheadTop.y));
    const faceHeightPx = faceVertPx / pitchCos;
    const eye3d = eyeDistPx / yawCos;
    const eyeFromVert3d = faceHeightPx / 2.75;
    const unitEyePx = Math.max(4, eye3d * 0.62 + eyeFromVert3d * 0.38);

    const templeDist3d = Math.max(
      unitEyePx * 1.5,
      Math.hypot(rightTemple.x - leftTemple.x, rightTemple.y - leftTemple.y) / yawCos
    );
    const jawWidthPx = Math.max(
      unitEyePx * 1.45,
      Math.hypot(rightJaw.x - leftJaw.x, rightJaw.y - leftJaw.y) / yawCos
    );
    const headSpanPx = Math.max(unitEyePx * 2.02, templeDist3d * 0.6 + jawWidthPx * 0.4);
    const jawToForeheadRatio = jawWidthPx / Math.max(1, templeDist3d);
    const noseBridgeLenPx = Math.max(
      unitEyePx * 0.3,
      Math.hypot(noseTipApex.x - noseBridgeTop.x, noseTipApex.y - noseBridgeTop.y) / pitchCos
    );

    const lEyeW = Math.max(2, Math.hypot(leftEyeOuter.x - leftEyeInner.x, leftEyeOuter.y - leftEyeInner.y));
    const lEyeH = Math.hypot(leftEyeBottom.x - leftEyeTop.x, leftEyeBottom.y - leftEyeTop.y);
    const rEyeW = Math.max(2, Math.hypot(rightEyeOuter.x - rightEyeInner.x, rightEyeOuter.y - rightEyeInner.y));
    const rEyeH = Math.hypot(rightEyeBottom.x - rightEyeTop.x, rightEyeBottom.y - rightEyeTop.y);

    const innerLipPx = lm.innerLip.map(toPx);
    const outerLipPx = lm.outerLip.map(toPx);
    let innerOpenPx = mouthHeightPx * 0.4;
    if (innerLipPx.length >= 16) {
      const innerTop = innerLipPx[5];
      const innerBot = innerLipPx[15];
      innerOpenPx = Math.hypot(innerBot.x - innerTop.x, innerBot.y - innerTop.y);
    }
    const mouthOpenRatio = Math.max(0, Math.min(1, innerOpenPx / Math.max(4, unitEyePx * 0.46)));
    const smileScore = Math.max(
      0,
      Math.min(1, (mouthWidthPx / Math.max(4, unitEyePx * yawCos) - 0.68) / 0.36)
    );

    const leftNoseWing = lm.leftNoseWing
      ? toPx(lm.leftNoseWing)
      : { x: noseBase.x - unitEyePx * 0.14 * yawCos, y: noseBase.y };
    const rightNoseWing = lm.rightNoseWing
      ? toPx(lm.rightNoseWing)
      : { x: noseBase.x + unitEyePx * 0.14 * yawCos, y: noseBase.y };
    const philtrum = lm.philtrum
      ? toPx(lm.philtrum)
      : { x: (noseBase.x + uTop.x) * 0.5, y: (noseBase.y + uTop.y) * 0.5 };

    return {
      fx,
      fy,
      fw,
      fh,
      cx,
      cy,
      rollRad: face.rollRad,
      yawRad: face.yawRad,
      pitchRad: face.pitchRad,
      yawScale: Math.max(0.42, Math.cos(face.yawRad * 0.92)),
      poseMatrix,
      rightAxis,
      upAxis,
      forwardAxis,
      eyeDistPx,
      unitEyePx,
      headSpanPx,
      jawWidthPx,
      faceHeightPx,
      jawToForeheadRatio,
      noseBridgeLenPx,
      leftEye,
      rightEye,
      leftEyeOuter,
      leftEyeInner,
      leftEyeTop,
      leftEyeBottom,
      rightEyeOuter,
      rightEyeInner,
      rightEyeTop,
      rightEyeBottom,
      leftEyeContourPx: lm.leftEyeContour ? lm.leftEyeContour.map(toPx) : null,
      rightEyeContourPx: lm.rightEyeContour ? lm.rightEyeContour.map(toPx) : null,
      leftEyeOpenRatio: Math.max(0, Math.min(1, lEyeH / Math.max(2, lEyeW * 0.36))),
      rightEyeOpenRatio: Math.max(0, Math.min(1, rEyeH / Math.max(2, rEyeW * 0.36))),
      leftBrow: lm.leftEyebrow.map(toPx),
      rightBrow: lm.rightEyebrow.map(toPx),
      noseBridgeTop,
      noseTip,
      noseTipApex,
      noseBase,
      leftNoseWing,
      rightNoseWing,
      philtrum,
      leftCheek,
      rightCheek,
      mouthCenter,
      mouthLeft: mL,
      mouthRight: mR,
      upperLipTop: uTop,
      lowerLipBottom: lBot,
      mouthWidthPx,
      mouthHeightPx,
      mouthOpenRatio,
      smileScore,
      outerLipPx,
      innerLipPx,
      foreheadTop,
      chinBottom,
      leftTemple,
      rightTemple,
      leftJaw,
      rightJaw,
      faceOvalPx: lm.faceOval.map(toPx),
    };
  }

  // Fallback geometry (used only when native/YCbCr box is active without 478 landmarks)
  const cx = fx + fw * 0.5;
  const cy = fy + fh * 0.48;
  const eyeY = fy + fh * 0.385;
  const leftEye = { x: cx - fw * 0.165, y: eyeY };
  const rightEye = { x: cx + fw * 0.165, y: eyeY };
  const eyeDistPx = Math.max(4, rightEye.x - leftEye.x);
  const faceHeightPx = fh / pitchCos;
  const unitEyePx = Math.max(4, (eyeDistPx / yawCos) * 0.62 + (faceHeightPx / 2.75) * 0.38);
  const leftJaw = { x: fx + fw * 0.12, y: fy + fh * 0.66 };
  const rightJaw = { x: fx + fw * 0.88, y: fy + fh * 0.66 };
  const noseTip = { x: cx, y: fy + fh * 0.56 };
  const noseBase = { x: cx, y: fy + fh * 0.61 };
  const mouthCenter = { x: cx, y: fy + fh * 0.77 };
  const mouthWidthPx = fw * 0.31;
  const mouthHeightPx = Math.max(4, fh * 0.085);
  return {
    fx,
    fy,
    fw,
    fh,
    cx,
    cy,
    rollRad: face.rollRad,
    yawRad: face.yawRad,
    pitchRad: face.pitchRad,
    yawScale: Math.max(0.42, Math.cos(face.yawRad * 0.92)),
    poseMatrix,
    rightAxis,
    upAxis,
    forwardAxis,
    eyeDistPx,
    unitEyePx,
    headSpanPx: Math.max(unitEyePx * 2.02, fw * 0.84),
    jawWidthPx: Math.max(unitEyePx * 1.65, fw * 0.76),
    faceHeightPx,
    jawToForeheadRatio: 0.92,
    noseBridgeLenPx: unitEyePx * 0.62,
    leftEye,
    rightEye,
    leftEyeOuter: { x: leftEye.x - eyeDistPx * 0.22, y: eyeY },
    leftEyeInner: { x: leftEye.x + eyeDistPx * 0.2, y: eyeY },
    leftEyeTop: { x: leftEye.x, y: eyeY - fh * 0.025 },
    leftEyeBottom: { x: leftEye.x, y: eyeY + fh * 0.025 },
    rightEyeOuter: { x: rightEye.x + eyeDistPx * 0.22, y: eyeY },
    rightEyeInner: { x: rightEye.x - eyeDistPx * 0.2, y: eyeY },
    rightEyeTop: { x: rightEye.x, y: eyeY - fh * 0.025 },
    rightEyeBottom: { x: rightEye.x, y: eyeY + fh * 0.025 },
    leftEyeContourPx: null,
    rightEyeContourPx: null,
    leftEyeOpenRatio: 0.75,
    rightEyeOpenRatio: 0.75,
    leftBrow: [
      { x: leftEye.x + eyeDistPx * 0.2, y: eyeY - fh * 0.075 },
      { x: leftEye.x, y: eyeY - fh * 0.1 },
      { x: leftEye.x - eyeDistPx * 0.22, y: eyeY - fh * 0.08 },
    ],
    rightBrow: [
      { x: rightEye.x - eyeDistPx * 0.2, y: eyeY - fh * 0.075 },
      { x: rightEye.x, y: eyeY - fh * 0.1 },
      { x: rightEye.x + eyeDistPx * 0.22, y: eyeY - fh * 0.08 },
    ],
    noseBridgeTop: { x: cx, y: eyeY + fh * 0.02 },
    noseTip,
    noseTipApex: noseTip,
    noseBase,
    leftNoseWing: { x: cx - unitEyePx * 0.14, y: noseBase.y },
    rightNoseWing: { x: cx + unitEyePx * 0.14, y: noseBase.y },
    philtrum: { x: cx, y: (noseBase.y + mouthCenter.y) * 0.5 },
    leftCheek: { x: cx - fw * 0.21, y: fy + fh * 0.56 },
    rightCheek: { x: cx + fw * 0.21, y: fy + fh * 0.56 },
    mouthCenter,
    mouthLeft: { x: cx - mouthWidthPx * 0.5, y: mouthCenter.y },
    mouthRight: { x: cx + mouthWidthPx * 0.5, y: mouthCenter.y },
    upperLipTop: { x: cx, y: mouthCenter.y - mouthHeightPx * 0.45 },
    lowerLipBottom: { x: cx, y: mouthCenter.y + mouthHeightPx * 0.5 },
    mouthWidthPx,
    mouthHeightPx,
    mouthOpenRatio: 0.1,
    smileScore: 0.2,
    outerLipPx: null,
    innerLipPx: null,
    foreheadTop: { x: cx, y: fy + fh * 0.05 },
    chinBottom: { x: cx, y: fy + fh * 0.96 },
    leftTemple: { x: fx + fw * 0.08, y: fy + fh * 0.34 },
    rightTemple: { x: fx + fw * 0.92, y: fy + fh * 0.34 },
    leftJaw,
    rightJaw,
    faceOvalPx: null,
  };
}

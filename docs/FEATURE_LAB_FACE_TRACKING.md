# Reusable Real-Time Face Tracking Component — Feature Lab Guide

This document describes Jivlo's reusable 478-landmark face-tracking pipeline, built to be consumed directly by Short Video camera effects (including `Funny Clown`) and upcoming **Feature Lab** AR/beauty prototypes without duplicating MediaPipe initialization, coordinate mapping, or temporal filtering logic.

---

## 1. Architecture Overview

| Module | Responsibility | DOM Required |
| --- | --- | --- |
| `src/utils/faceTrackingCore.ts` | MediaPipe 478-landmark projection (`cover`/`contain`), orthonormal 3D `HeadPoseMatrix` + `projectHeadPoint3D`, Dual-Band One-Euro filter, stateless inter-frame predictor, occlusion outlier guard, biometric 3D metrics (`resolveMetrics`), and telemetry. | No (pure TypeScript math, testable in Node) |
| `src/utils/faceDetector.ts` | Singleton MediaPipe `FaceLandmarker` lifecycle (`VIDEO` + `IMAGE` modes, GPU/CPU delegate fallback, local `/mediapipe/wasm` + `/mediapipe/models/face_landmarker.task`), adaptive low-light LUT/filter boost, `LightweightFaceTracker`, ROI skin smoothing with eye/mouth cutouts, and Canvas2D AR dispatch (`drawFaceEffectsOnCanvas`). | Yes (Video/Canvas) |
| `src/utils/funnyClownRenderer.ts` | Layered photorealistic Canvas2D makeup renderer (`drawFunnyClownEffect`) using a reusable offscreen scratch canvas for feathered skin-blended greasepaint, dynamic eye/mouth cutouts, cheek rouge, lip contour, and 3D nose-tip red sphere. | Canvas2D (supports browser & `@napi-rs/canvas`) |

---

## 2. Coordinate Space & Front/Rear Camera Contract

1. **Normalized Target Canvas Space `[0..1]`**:
   - `mapVideoNormToCanvas(vx, vy, srcW, srcH, targetW, targetH, mirrorX, fitMode)` projects MediaPipe's normalized video coordinates into target canvas normalized coordinates matching either `object-cover` or `object-contain` (letterboxed landscape/square export) projection.
   - **Front Camera (`facingMode === 'user'`)**: pass `mirrorX = true`. Coordinates and `yawRad` are mirrored consistently so screen-left landmarks (`leftEyeCenter`, `leftCheek`, `leftBrow`, `mouthLeft`, etc.) always stay on screen-left regardless of camera flip or >75° head roll.
   - **Rear Camera (`facingMode === 'environment'`)**: pass `mirrorX = false`.
2. **Recording & Export Alignment**:
   - Live preview `<video>` applies CSS `scaleX(-1)` only on front camera while the overlay `<canvas>` renders unmirrored text/overlays using `mirrorX = true` coordinates.
   - Canvas recording (`buildVerticalRecordStream` / `clientVideoExport.ts`) draws the camera frame mirrored when `mirrorX = true`, then runs `detectFromSource(videoEl, mirrorX, ...)` and `drawFaceEffectsOnCanvas(...)` in the same coordinate space (`contain` when letterboxed, `cover` otherwise).

---

## 3. Smoothing, Prediction & Occlusion State Machine (`AdaptiveFaceFilter`)

Located in `src/utils/faceTrackingCore.ts`:

- **Dual-Band One-Euro Filter**:
  - **Structural pose & contour band** (`minCutoffHz = 1.25`, `beta = 48.0`, `dCutoffHz = 3.6`): locks firmly on stationary subjects with minimal shimmer while ramping cutoff above 40 Hz during rapid head turns so makeup & 3D objects never trail.
  - **Expression band** (`exprMinCutoffHz = 3.8`): applied to eyelids (`leftEyeTop/Bottom`, `rightEyeTop/Bottom`, `leftEyeContour`, `rightEyeContour`), lips (`outerLip`, `innerLip`, `mouthLeft/Right`), and eyebrows so blinking, smiling, and speaking track instantaneously.
- **3D Cranial Pose & Stateless Between-Tick Prediction (`predictBetweenTicks`, `projectHeadPoint3D`)**:
  - Maintains an orthonormal 3x3 `HeadPoseMatrix` (`rightAxis`, `upAxis`, `forwardAxis`) via Gram-Schmidt re-orthogonalization and projects 3D cranial offsets (crowns, cat ears, halos, nose tips) with weak-perspective depth scaling.
  - Projects between inference ticks without mutating `filteredFace`, eliminating cumulative drift, with latency-adaptive velocity lead compensation (up to `22ms`).
- **Partial Occlusion & Re-Acquisition (`handleMissingDetection` + Jump Guard)**:
  - Single-frame hand-occlusion teleports, scale collapses, invalid aspect ratios, or impossible yaw flips (`>1.05 rad` in `<140ms`) are rejected via `isPlausibleUpdate` and handled smoothly as momentary occlusion.
  - Up to `occlusionHoldMs` (`380ms`): coasts on exponentially damped velocity (`exp(-t / 145ms)`) and eases `renderOpacity` smoothly from `1 -> 0` before transitioning to `lost`.
  - On re-entry (`wasOccluded`), filter alpha jumps (`>= 0.90`) and clears pre-occlusion velocity inertia (`ZERO_VELOCITY`) for crisp re-lock without rubber-banding.

---

## 4. Telemetry & Feature Lab Integration Example

```ts
import {
  LightweightFaceTracker,
  drawFaceEffectsOnCanvas,
  resolveMetrics,
} from '../utils/faceDetector';

// 1. Initialize once per camera/preview surface
const tracker = new LightweightFaceTracker();

// 2. Per animation frame
const mirrorX = facingMode === 'user';
const face = tracker.detectFromSource(videoEl, mirrorX, 14, canvas.width, canvas.height);

// 3. Render built-in or custom AR effect
if (face) {
  drawFaceEffectsOnCanvas(ctx, canvas.width, canvas.height, face, {
    softLighting: false,
    faceGlow: false,
    skinSmoothing: false,
    naturalMakeup: false,
    faceTracking: 'funny-clown',
  }, 85, elapsedSec, videoEl, mirrorX);

  // Or compute anatomical pixel metrics directly for custom Feature Lab shaders/overlays:
  const metrics = resolveMetrics(face, canvas.width, canvas.height);
  // metrics.noseTipApex, metrics.unitEyePx, metrics.leftEyeOpenRatio, metrics.smileScore, ...
}

// 4. Inspect tracking state, jitter & inference budget in Feature Lab diagnostics
const telemetry = tracker.getTrackingTelemetry();
// -> { state: 'locked' | 'predicted' | 'occluded' | 'lost', avgInferMs, rmsJitterNorm, ... }
```

---

## 5. Key Anatomical Landmarks Used by `Funny Clown`

- **Nose Tip Sphere**: `noseTipApex` (MediaPipe `#4` weighted `0.78` + `#1` weighted `0.22`) with yaw/pitch 3D parallax offset and `noseBase` (`#2`) contact shadow.
- **Porcelain Greasepaint Mask**: `faceOval` (`36` points) rendered with radial edge feathering into an offscreen buffer, carved cleanly via `destination-out` using `leftEyeContour` (`16` pts), `rightEyeContour` (`16` pts), `innerLip` (`20` pts), and `noseBase` so natural eyes, blinks, nostrils, and mouth openings are preserved.
- **Brows & Eye Accents**: `leftEyebrow` / `rightEyebrow`, `leftEyeTop/Bottom`, `rightEyeTop/Bottom`.
- **Cheek Rouge & Smiling Lips**: `leftCheek`, `rightCheek`, `outerLip`, `innerLip`, `mouthLeft`, `mouthRight`, `lowerLipBottom`, `smileScore`.

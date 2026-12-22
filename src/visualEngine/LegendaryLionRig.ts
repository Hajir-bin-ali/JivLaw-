import * as THREE from 'three';
import type { VisualEngine } from './VisualEngine';

export interface LegendaryLionUpdateParams {
  dt: number;
  elapsed: number;
  lionAlpha: number;
  walkZ?: number;
  walkWeight?: number;
  walkPhase?: number;
  breathCycle: number;
  headPitch?: number;
  headYaw?: number;
  bodyBobY?: number;
  bodySwayX?: number;
  bodyRollZ?: number;
  jawOpen: number;
  roarAmplitude: number;
  maneFlare: number;
}

export interface LegendaryLionRigHandle {
  root: THREE.Group;
  getSourceType: () => 'reference_locked_2d_rig' | 'external_glb';
  getMouthWorldPosition: (out: THREE.Vector3) => THREE.Vector3;
  update: (params: LegendaryLionUpdateParams) => void;
  attachCustomGLB: (url: string) => Promise<{ loaded: boolean; animationsCount: number; error?: string }>;
  dispose: () => void;
}

const REFERENCE_LION_URL = '/assets/aistudio/Screenshot_20261210-190419_1b18b15f.png';
const REFERENCE_MASK_URL = '/assets/lion-190419-bust-mask.png';

// Preserves exact 720 x 700 reference aspect ratio (3.65m x 3.55m world unit scale for bust cutout)
const BUST_W = 3.65;
const BUST_H = 3.55;
const SEG_X = 68;
const SEG_Y = 68;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return u * u * (3 - 2 * u);
}

/**
 * Generates a realistic golden-amber fur coat texture sampled directly from the
 * color palette of `Screenshot_20261210-190419_1b18b15f.png` (#db9948, #b26420, #783a14)
 * so the 3D articulated body, legs, paws, and tail match the reference Lion seamlessly.
 */
function createMatchedLionFurTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#dc9b4a');
  g.addColorStop(0.55, '#bd6e26');
  g.addColorStop(1, '#8c4918');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 640; i++) {
    const x = (i * 43) % 256;
    const y = (i * 79) % 256;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(244, 206, 138, 0.18)' : 'rgba(92, 40, 14, 0.16)';
    ctx.fillRect(x, y, 2, 6 + (i % 7));
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft matched muzzle-fur patch that blends cleanly across the mouth fold ONLY while
 * `jawOpen < 0.25` (during calm walking), fading out completely as the jaw hinges open
 * to reveal the exact authentic canines, tongue, and open roar of the reference image.
 */
function createCalmClosedLipTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 96);

  const furGrad = ctx.createRadialGradient(64, 48, 8, 64, 48, 54);
  furGrad.addColorStop(0, 'rgba(182, 128, 76, 0.96)');
  furGrad.addColorStop(0.55, 'rgba(146, 92, 46, 0.88)');
  furGrad.addColorStop(1, 'rgba(110, 62, 28, 0)');
  ctx.fillStyle = furGrad;
  ctx.beginPath();
  ctx.ellipse(64, 48, 52, 38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle calm closed lip line
  ctx.strokeStyle = 'rgba(42, 18, 12, 0.85)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(30, 44);
  ctx.quadraticCurveTo(64, 52, 96, 42);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.42, midRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * LegendaryLionRig (Hybrid Reference-Locked 2.5D Head/Mane + Matched-Fur 3D Full Body)
 *
 * - Head, face, eyes, ears, whiskers, canines, tongue, and full thick golden-amber mane
 *   are mapped directly from the user's attached reference image
 *   (`/assets/aistudio/Screenshot_20261210-190419_1b18b15f.png`) + cutout mask
 *   (`/assets/lion-190419-bust-mask.png`) onto a 2.5D depth-mapped 68x68 rigged mesh.
 * - Because the attached 2D photo shows head/mane/upper chest without lower legs/tail,
 *   a matched-fur anatomical 3D body extension (breathing ribcage, 4 multi-joint articulated
 *   walking legs + paws grounded on y=0, and flowing tail) seamlessly supports the reference
 *   head & mane in the exact three-quarter body / forward-facing head stance requested.
 * - Optional override via external `.glb`/`.gltf` via `attachCustomGLB(url)`.
 */
export function createLegendaryLionRig(
  scene: THREE.Scene,
  engine: VisualEngine
): LegendaryLionRigHandle {
  const root = new THREE.Group();
  root.position.set(0, 0, -3.4);
  scene.add(root);

  let sourceType: 'reference_locked_2d_rig' | 'external_glb' = 'reference_locked_2d_rig';
  let gltfGroup: THREE.Group | null = null;
  let gltfMixer: THREE.AnimationMixer | null = null;
  let gltfJawBone: THREE.Object3D | null = null;
  let gltfHeadBone: THREE.Object3D | null = null;
  let gltfChestBone: THREE.Object3D | null = null;

  const actorGroup = new THREE.Group();
  // Slight three-quarter body stance matching the reference bust angle (~20 deg left-back)
  const baseBodyYaw = 0.34;
  actorGroup.rotation.y = baseBodyYaw;
  root.add(actorGroup);

  // Ground contact shadow anchored flush beneath all 4 paws (y = 0.02)
  const shadowTex = createSoftGlowTexture('rgba(6, 18, 14, 0.72)', 'rgba(10, 28, 22, 0.28)');
  const shadowGeo = new THREE.PlaneGeometry(2.6, 2.9);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, 0.025, -0.05);
  shadowPlane.renderOrder = 2;
  actorGroup.add(shadowPlane);

  // --- 1. MATCHED-FUR 3D BODY, BREATHING RIBCAGE, 4 MULTI-JOINT LEGS & TAIL ---
  const furTex = createMatchedLionFurTexture();

  const coatMat = new THREE.MeshStandardMaterial({
    map: furTex,
    color: 0xd99242,
    roughness: 0.62,
    metalness: 0.06,
  });

  const underbellyMat = new THREE.MeshStandardMaterial({
    color: 0xebd096,
    roughness: 0.68,
    metalness: 0.04,
  });

  const maneCollarMat = new THREE.MeshStandardMaterial({
    color: 0x7c3415,
    emissive: 0x451a08,
    emissiveIntensity: 0.16,
    roughness: 0.78,
    metalness: 0.04,
  });

  const clawMat = new THREE.MeshStandardMaterial({
    color: 0x24130a,
    roughness: 0.34,
    metalness: 0.2,
  });

  const bodyCore = new THREE.Group();
  bodyCore.position.set(0, 1.04, 0);
  actorGroup.add(bodyCore);

  // Breathing muscular chest & shoulder collar (bridges behind reference 2.5D mane!)
  const chestGroup = new THREE.Group();
  chestGroup.position.set(0, 0.08, 0.34);
  bodyCore.add(chestGroup);

  const chestMesh = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), coatMat);
  chestMesh.scale.set(0.92, 0.96, 1.24);
  chestGroup.add(chestMesh);

  const shoulderManeBridge = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 20, 16),
    maneCollarMat
  );
  shoulderManeBridge.scale.set(0.98, 1.05, 0.92);
  shoulderManeBridge.position.set(0, 0.16, 0.22);
  chestGroup.add(shoulderManeBridge);

  const waistMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.41, 0.46, 0.94, 18),
    coatMat
  );
  waistMesh.rotation.x = Math.PI / 2;
  waistMesh.position.set(0, 0.03, -0.26);
  bodyCore.add(waistMesh);

  const bellyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.39, 16, 12), underbellyMat);
  bellyMesh.scale.set(0.84, 0.6, 1.52);
  bellyMesh.position.set(0, -0.18, -0.06);
  bodyCore.add(bellyMesh);

  const hipMesh = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), coatMat);
  hipMesh.scale.set(0.86, 0.92, 1.14);
  hipMesh.position.set(0, 0.02, -0.72);
  bodyCore.add(hipMesh);

  // Multi-joint articulated Forelegs (Shoulder -> UpperArm -> Elbow -> Forearm + Paw)
  interface ForeLegRig {
    hip: THREE.Group;
    elbow: THREE.Group;
    wrist: THREE.Group;
  }
  const buildForeLeg = (sideX: number): ForeLegRig => {
    const hip = new THREE.Group();
    hip.position.set(sideX * 0.36, 1.02, 0.54);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), coatMat);
    shoulder.scale.set(0.95, 1.12, 1.05);
    hip.add(shoulder);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.12, 0.48, 12),
      coatMat
    );
    upperArm.position.set(0, -0.26, 0.02);
    upperArm.rotation.x = -0.12;
    hip.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.49, 0.06);
    hip.add(elbow);

    const foreArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.095, 0.46, 12),
      coatMat
    );
    foreArm.position.set(0, -0.23, 0.02);
    elbow.add(foreArm);

    const wrist = new THREE.Group();
    wrist.position.set(0, -0.46, 0.05);
    elbow.add(wrist);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 10), underbellyMat);
    paw.scale.set(1.04, 0.54, 1.38);
    paw.position.set(0, -0.02, 0.06);
    wrist.add(paw);

    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.065, 6), clawMat);
      claw.rotation.x = Math.PI / 2;
      claw.position.set(c * 0.05, -0.05, 0.22);
      wrist.add(claw);
    }

    actorGroup.add(hip);
    return { hip, elbow, wrist };
  };

  interface HindLegRig {
    hip: THREE.Group;
    knee: THREE.Group;
    ankle: THREE.Group;
  }
  const buildHindLeg = (sideX: number): HindLegRig => {
    const hip = new THREE.Group();
    hip.position.set(sideX * 0.34, 1.02, -0.76);

    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), coatMat);
    thigh.scale.set(0.82, 1.2, 1.15);
    thigh.position.set(0, -0.1, 0.02);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.44, -0.04);
    hip.add(knee);

    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.122, 0.09, 0.34, 12),
      coatMat
    );
    calf.position.set(0, -0.15, -0.06);
    calf.rotation.x = 0.34;
    knee.add(calf);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.31, -0.11);
    knee.add(ankle);

    const hock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.078, 0.28, 10),
      coatMat
    );
    hock.position.set(0, -0.12, 0.02);
    hock.rotation.x = -0.12;
    ankle.add(hock);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.128, 12, 10), underbellyMat);
    paw.scale.set(0.96, 0.54, 1.3);
    paw.position.set(0, -0.23, 0.09);
    ankle.add(paw);

    actorGroup.add(hip);
    return { hip, knee, ankle };
  };

  const foreLegL = buildForeLeg(-1);
  const foreLegR = buildForeLeg(1);
  const hindLegL = buildHindLeg(-1);
  const hindLegR = buildHindLeg(1);

  // Flowing tail with dark russet tuft
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.14, -1.04);
  bodyCore.add(tailGroup);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, -0.26, -0.32),
    new THREE.Vector3(0.24, -0.42, -0.64),
    new THREE.Vector3(0.42, -0.16, -0.9),
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 14, 0.05, 8, false);
  const tailTube = new THREE.Mesh(tailGeo, coatMat);
  tailGroup.add(tailTube);

  const tailTuftGeo = new THREE.ConeGeometry(0.105, 0.27, 10);
  const tailTuft = new THREE.Mesh(tailTuftGeo, maneCollarMat);
  tailTuft.position.set(0.44, -0.1, -0.95);
  tailTuft.rotation.set(Math.PI * 0.38, 0, -0.45);
  tailGroup.add(tailTuft);

  // --- 2. REFERENCE-LOCKED 2.5D HEAD, FACE & MANE (100% PRESERVED IDENTITY) ---
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 1.38, 0.64);
  actorGroup.add(neckGroup);

  const headGroup = new THREE.Group();
  // Counter-rotate head toward +Z audience camera so eyes & roar aim straight at viewers!
  headGroup.rotation.y = -baseBodyYaw * 0.86;
  neckGroup.add(headGroup);

  const texLoader = new THREE.TextureLoader();
  const masterTex = texLoader.load(REFERENCE_LION_URL);
  masterTex.colorSpace = THREE.SRGBColorSpace;
  masterTex.anisotropy = 4;
  masterTex.wrapS = THREE.ClampToEdgeWrapping;
  masterTex.wrapT = THREE.ClampToEdgeWrapping;

  const maskTex = texLoader.load(REFERENCE_MASK_URL);
  maskTex.colorSpace = THREE.NoColorSpace;
  maskTex.anisotropy = 4;
  maskTex.wrapS = THREE.ClampToEdgeWrapping;
  maskTex.wrapT = THREE.ClampToEdgeWrapping;

  const bustGeo = new THREE.PlaneGeometry(BUST_W, BUST_H, SEG_X, SEG_Y);
  const posAttr = bustGeo.attributes.position as THREE.BufferAttribute;
  const uvAttr = bustGeo.attributes.uv as THREE.BufferAttribute;
  const vCount = posAttr.count;

  const baseX = new Float32Array(vCount);
  const baseY = new Float32Array(vCount);
  const baseZ = new Float32Array(vCount);
  const wMane = new Float32Array(vCount);
  const wJaw = new Float32Array(vCount);

  const uvToLocal = (u: number, vTop: number): [number, number] => [
    (u - 0.5) * BUST_W,
    (0.5 - vTop) * BUST_H,
  ];

  const [jawPivotX, jawPivotY] = uvToLocal(0.54, 0.34);

  for (let i = 0; i < vCount; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const u = uvAttr.getX(i);
    const vTop = 1 - uvAttr.getY(i);

    // 2.5D Volumetric Depth Relief matched strictly to Screenshot_20261210-190419_1b18b15f.png
    const dSnout = Math.exp(-(((u - 0.57) / 0.085) ** 2 + ((vTop - 0.29) / 0.11) ** 2));
    const dFace = Math.exp(-(((u - 0.51) / 0.12) ** 2 + ((vTop - 0.28) / 0.13) ** 2));
    const dManeCrown = Math.exp(-(((u - 0.45) / 0.16) ** 2 + ((vTop - 0.36) / 0.18) ** 2));
    const dChest = Math.exp(-(((u - 0.44) / 0.14) ** 2 + ((vTop - 0.56) / 0.14) ** 2));

    const z = dSnout * 0.25 + dFace * 0.18 + dManeCrown * 0.11 + dChest * 0.08;
    baseX[i] = x;
    baseY[i] = y;
    baseZ[i] = z;
    posAttr.setZ(i, z);

    // Outer mane ring ripples gently with wind & roar while keeping facial features 100% locked
    const faceDist = Math.hypot((u - 0.52) / 0.11, (vTop - 0.31) / 0.15);
    const maneOuter =
      smoothstep(0.92, 1.32, faceDist) * (1 - smoothstep(1.95, 2.5, faceDist));
    wMane[i] = maneOuter * (1 - smoothstep(0.52, 0.66, vTop));

    // Lower jaw + chin zone (vTop 0.34..0.58) closes gently upward during walking and opens for roar!
    const inJawU = smoothstep(0.47, 0.51, u) * (1 - smoothstep(0.60, 0.635, u));
    const inJawV = smoothstep(0.34, 0.40, vTop) * (1 - smoothstep(0.54, 0.63, vTop));
    wJaw[i] = inJawU * inJawV;
  }
  bustGeo.computeVertexNormals();

  const bustMat = new THREE.MeshStandardMaterial({
    map: masterTex,
    alphaMap: maskTex,
    transparent: true,
    alphaTest: 0.03,
    roughness: 0.56,
    metalness: 0.06,
    emissive: new THREE.Color(0xfff1d6),
    emissiveMap: masterTex,
    emissiveIntensity: 0.28,
    side: THREE.DoubleSide,
    opacity: 0,
  });

  // Align the exact lion face/mane center (u=0.46, vTop=0.38) directly over the 3D neck pivot!
  const bustMesh = new THREE.Mesh(bustGeo, bustMat);
  const [centerOffsetX, centerOffsetY] = uvToLocal(0.46, 0.38);
  bustMesh.position.set(-centerOffsetX, -centerOffsetY + 0.02, 0.14);
  bustMesh.renderOrder = 4;
  headGroup.add(bustMesh);

  // Subtle closed-lip muzzle bridge visible ONLY while walking (fades to 0 before roar)
  const closedLipTex = createCalmClosedLipTexture();
  const closedLipGeo = new THREE.PlaneGeometry(0.42, 0.28);
  const closedLipMat = new THREE.MeshBasicMaterial({
    map: closedLipTex,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const closedLipPlane = new THREE.Mesh(closedLipGeo, closedLipMat);
  const [lipLocX, lipLocY] = uvToLocal(0.555, 0.315);
  closedLipPlane.position.set(
    bustMesh.position.x + lipLocX,
    bustMesh.position.y + lipLocY,
    bustMesh.position.z + 0.31
  );
  closedLipPlane.renderOrder = 5;
  headGroup.add(closedLipPlane);

  // Mouth world emitter anchor (tracks lion's roaring jaw for Royal Sonic Energy Wave spawn)
  const mouthAnchor = new THREE.Object3D();
  const [mouthLocX, mouthLocY] = uvToLocal(0.56, 0.36);
  mouthAnchor.position.set(
    bustMesh.position.x + mouthLocX,
    bustMesh.position.y + mouthLocY,
    bustMesh.position.z + 0.42
  );
  headGroup.add(mouthAnchor);

  // Subtle sharp golden eye iris glints preserving exact eye authority
  const eyeGlowTex = createSoftGlowTexture(
    'rgba(255, 240, 175, 0.82)',
    'rgba(245, 158, 11, 0.28)'
  );
  const eyeGeo = new THREE.PlaneGeometry(0.085, 0.085);
  const eyeMat = new THREE.MeshBasicMaterial({
    map: eyeGlowTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0,
  });
  const eyeGlintL = new THREE.Mesh(eyeGeo, eyeMat);
  const eyeGlintR = new THREE.Mesh(eyeGeo, eyeMat);
  const [eLx, eLy] = uvToLocal(0.482, 0.246);
  const [eRx, eRy] = uvToLocal(0.594, 0.238);
  eyeGlintL.position.set(
    bustMesh.position.x + eLx,
    bustMesh.position.y + eLy,
    bustMesh.position.z + 0.34
  );
  eyeGlintR.position.set(
    bustMesh.position.x + eRx,
    bustMesh.position.y + eRy,
    bustMesh.position.z + 0.34
  );
  eyeGlintL.renderOrder = 5;
  eyeGlintR.renderOrder = 5;
  headGroup.add(eyeGlintL, eyeGlintR);

  // Warm golden mane radiance aura flaring softly during roar
  const maneAuraTex = createSoftGlowTexture(
    'rgba(254, 232, 138, 0.68)',
    'rgba(245, 158, 11, 0.20)'
  );
  const maneAuraGeo = new THREE.PlaneGeometry(2.35, 2.35);
  const maneAuraMat = new THREE.MeshBasicMaterial({
    map: maneAuraTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0,
  });
  const maneAuraPlane = new THREE.Mesh(maneAuraGeo, maneAuraMat);
  maneAuraPlane.position.set(0, 0.04, -0.14);
  maneAuraPlane.renderOrder = 3;
  headGroup.add(maneAuraPlane);

  const getMouthWorldPosition = (out: THREE.Vector3) => {
    root.updateMatrixWorld(true);
    return mouthAnchor.getWorldPosition(out);
  };

  const attachCustomGLB = async (url: string) => {
    try {
      const loaded = await engine.loadGLTF(url);
      if (gltfGroup) {
        root.remove(gltfGroup);
      }
      gltfMixer = null;
      gltfJawBone = null;
      gltfHeadBone = null;
      gltfChestBone = null;

      const model = loaded.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(0.01, size.x, size.y, size.z);
      const normScale = 2.4 / maxDim;
      model.scale.setScalar(normScale);

      box.setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -box.min.y, -center.z);

      model.traverse((obj) => {
        const lower = obj.name.toLowerCase();
        if (!gltfJawBone && (lower.includes('jaw') || lower.includes('mandible'))) {
          gltfJawBone = obj;
        }
        if (!gltfHeadBone && lower.includes('head')) {
          gltfHeadBone = obj;
        }
        if (!gltfChestBone && (lower.includes('chest') || lower.includes('spine'))) {
          gltfChestBone = obj;
        }
      });

      if (loaded.animations.length > 0) {
        gltfMixer = new THREE.AnimationMixer(model);
        const roarClip =
          loaded.animations.find((c) => /roar|idle|lion/i.test(c.name)) ||
          loaded.animations[0];
        gltfMixer.clipAction(roarClip).play();
      }

      gltfGroup = model;
      root.add(model);
      actorGroup.visible = false;
      sourceType = 'external_glb';
      return { loaded: true, animationsCount: loaded.animations.length };
    } catch (err) {
      actorGroup.visible = true;
      sourceType = 'reference_locked_2d_rig';
      return {
        loaded: false,
        animationsCount: 0,
        error: (err as Error).message,
      };
    }
  };

  const update = ({
    dt,
    elapsed,
    lionAlpha,
    walkZ = 0,
    walkWeight = 0,
    walkPhase = 0,
    breathCycle,
    headPitch = 0,
    headYaw = 0,
    bodyBobY = 0,
    bodySwayX = 0,
    bodyRollZ = 0,
    jawOpen,
    roarAmplitude,
    maneFlare,
  }: LegendaryLionUpdateParams) => {
    root.visible = lionAlpha > 0.01;
    root.position.set(0, 0, walkZ);

    if (sourceType === 'external_glb' && gltfGroup) {
      gltfMixer?.update(dt);
      if (gltfJawBone) gltfJawBone.rotation.x = jawOpen * 0.52;
      if (gltfHeadBone) gltfHeadBone.rotation.x = -headPitch;
      if (gltfChestBone) {
        const b = 1 + breathCycle * 0.045 + roarAmplitude * 0.05;
        gltfChestBone.scale.set(b, b, b);
      }
      return;
    }

    bustMat.opacity = lionAlpha;
    bustMat.emissiveIntensity = 0.28 + roarAmplitude * 0.24;
    shadowMat.opacity = lionAlpha * 0.7;

    maneAuraMat.opacity = lionAlpha * (0.08 + roarAmplitude * 0.48 + maneFlare * 0.14);
    maneAuraPlane.scale.setScalar(1.0 + roarAmplitude * 0.16 + Math.sin(elapsed * 7.2) * 0.025);

    // 1. Multi-joint 4-leg contralateral walking gait (foreL+hindR, foreR+hindL)
    const walkSinL = Math.sin(walkPhase) * walkWeight;
    const walkSinR = Math.sin(walkPhase + Math.PI) * walkWeight;
    const walkCosL = Math.cos(walkPhase) * walkWeight;
    const walkCosR = Math.cos(walkPhase + Math.PI) * walkWeight;

    const animateFore = (leg: ForeLegRig, s: number, c: number) => {
      const lift = Math.max(0, s);
      leg.hip.rotation.x = -0.34 * c - lift * 0.18;
      leg.elbow.rotation.x = 0.42 * lift;
      leg.wrist.rotation.x = -0.18 * lift;
    };
    const animateHind = (leg: HindLegRig, s: number, c: number) => {
      const lift = Math.max(0, s);
      leg.hip.rotation.x = -0.3 * c + lift * 0.12;
      leg.knee.rotation.x = -0.38 * lift;
      leg.ankle.rotation.x = 0.24 * lift;
    };

    animateFore(foreLegL, walkSinL, walkCosL);
    animateFore(foreLegR, walkSinR, walkCosR);
    // Diagonal contralateral pairing
    animateHind(hindLegR, walkSinL, walkCosL);
    animateHind(hindLegL, walkSinR, walkCosR);

    // 2. Visible chest breathing + body follow-through
    const breathWave = (breathCycle - 0.5) * 2.0;
    const breathScale = 1.0 + breathWave * 0.042 + roarAmplitude * 0.065;
    chestGroup.scale.set(breathScale, breathScale * 1.015, breathScale * 1.03);
    bodyCore.position.set(bodySwayX, 1.04 + bodyBobY + breathWave * 0.014, 0);
    bodyCore.rotation.z = bodyRollZ;

    // 3. Natural tail sway
    tailGroup.rotation.y = Math.sin(elapsed * 2.4) * (0.14 + walkWeight * 0.12);
    tailGroup.rotation.x = Math.cos(elapsed * 1.8) * 0.06;

    // 4. Head poise: tilts forward slightly (+X) during walk so face looks eye-level at viewer
    // (compensating the photo's natural slight upward roar angle) and lifts gently on roar — NEVER howling skyward!
    const neutralForwardTilt = 0.16;
    headGroup.rotation.x = neutralForwardTilt - headPitch;
    headGroup.rotation.y = -baseBodyYaw * 0.86 + headYaw;
    neckGroup.position.set(bodySwayX, 1.38 + bodyBobY + breathWave * 0.016, 0.64);

    // 5. Reference mesh vertex animation: mane breeze + smooth jaw hinge (closed walk -> open roar)
    const jawCloseAmount = 1 - smoothstep(0.0, 0.92, jawOpen);
    const maneWindAmp = 0.011 + walkWeight * 0.018 + roarAmplitude * 0.042 + maneFlare * 0.014;
    const maneFreq = 3.8 + roarAmplitude * 7.2;

    for (let i = 0; i < vCount; i++) {
      let vx = baseX[i];
      let vy = baseY[i];
      let vz = baseZ[i];

      if (wMane[i] > 0.001) {
        const wm = wMane[i];
        const wave = Math.sin(elapsed * maneFreq + vx * 3.8 + vy * 3.4) * maneWindAmp * wm;
        vx += wave * 0.68;
        vy += Math.cos(elapsed * (maneFreq * 0.82) + vy * 4.5) * maneWindAmp * 0.56 * wm;
        vz += wave * 0.42 - maneFlare * 0.03 * wm;
      }

      if (wJaw[i] > 0.001 && jawCloseAmount > 0.001) {
        const wj = wJaw[i] * jawCloseAmount;
        const dxJ = vx - jawPivotX;
        const dyJ = vy - jawPivotY;
        const closeAng = 0.28 * jawCloseAmount;
        const cJ = Math.cos(closeAng);
        const sJ = Math.sin(closeAng);
        const rotX = dxJ * cJ - dyJ * sJ;
        const rotY = dxJ * sJ + dyJ * cJ;
        vx = vx + (jawPivotX + rotX - vx) * wj * 0.65;
        vy = vy + (jawPivotY + rotY + 0.36 - vy) * wj;
        vz += 0.03 * wj;
      }

      posAttr.setXYZ(i, vx, vy, vz);
    }
    posAttr.needsUpdate = true;

    // Smooth closed-mouth patch opacity fades out completely as jaw opens into authentic roar
    closedLipMat.opacity = lionAlpha * (1 - smoothstep(0.06, 0.36, jawOpen)) * 0.94;
    closedLipPlane.visible = closedLipMat.opacity > 0.02;

    // Sharp authoritative golden eye glints
    eyeMat.opacity = lionAlpha * (0.28 + roarAmplitude * 0.52);
  };

  const dispose = () => {
    scene.remove(root);
    masterTex.dispose();
    maskTex.dispose();
    furTex.dispose();
    closedLipTex.dispose();
    eyeGlowTex.dispose();
    maneAuraTex.dispose();
    shadowTex.dispose();
    coatMat.dispose();
    underbellyMat.dispose();
    maneCollarMat.dispose();
    clawMat.dispose();
    bustGeo.dispose();
    bustMat.dispose();
    closedLipGeo.dispose();
    closedLipMat.dispose();
    eyeGeo.dispose();
    eyeMat.dispose();
    maneAuraGeo.dispose();
    maneAuraMat.dispose();
    shadowGeo.dispose();
    shadowMat.dispose();
    tailGeo.dispose();
    tailTuftGeo.dispose();
    actorGroup.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
  };

  return {
    root,
    getSourceType: () => sourceType,
    getMouthWorldPosition,
    update,
    attachCustomGLB,
    dispose,
  };
}

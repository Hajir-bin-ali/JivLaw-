import * as THREE from 'three';
import {
  createCoatOrSkinPbrTextures,
  createFurShellTextures,
  createIrisTexture,
  type FurShellTextureSet,
  type PbrTextureSet,
} from './PbrTextureFactory';
import type {
  CharacterCustomization,
  FacialExpressionId,
  StudioActionId,
  VisualQualityLevel,
} from './types';

export interface CharacterUpdateParams {
  dt: number;
  elapsed: number;
  action: StudioActionId;
  alpha: number;
  walkZ: number;
  walkWeight: number;
  walkPhase: number;
  breathCycle: number;
  headPitch: number;
  headYaw: number;
  jawOpen: number;
  lipRound: number;
  lipWide: number;
  lipPress: number;
  tongueLift: number;
  roarAmplitude: number;
  maneFlare: number;
  getTerrainHeightAt: (x: number, z: number) => number;
}

export interface SkinnedCharacterRigHandle {
  root: THREE.Group;
  exportRoot: THREE.Group;
  getBoneCount: () => number;
  getLastIkFootErrorMm: () => number;
  getMouthWorldPosition: (out: THREE.Vector3) => THREE.Vector3;
  getFocusWorldPosition: (out: THREE.Vector3) => THREE.Vector3;
  applyCustomization: (next: CharacterCustomization, quality: VisualQualityLevel) => void;
  attachCustomGLB: (
    glbUrl: string,
    loaderFn: (url: string) => Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }>
  ) => Promise<{ loaded: boolean; animationsCount: number; error?: string }>;
  update: (params: CharacterUpdateParams) => void;
  getSourceType: () => 'procedural_skinned_3d' | 'external_glb';
  dispose: () => void;
}

interface LoftRing {
  center: [number, number, number];
  rx: number;
  ry: number;
  boneA: number;
  boneB: number;
  weightA: number;
}

/**
 * Analytical 2-Bone Inverse Kinematics solver.
 * Returns exact upper-joint pitch and lower-joint bend angle so the limb end-effector
 * reaches target position without floating or penetrating ground height.
 */
export function solveTwoBoneIK(
  origin: THREE.Vector3,
  target: THREE.Vector3,
  L1: number,
  L2: number,
  bendSign: 1 | -1
): { upperPitch: number; lowerPitch: number; lateralRoll: number; reachError: number } {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dz = target.z - origin.z;

  const lateralRoll = Math.atan2(dx, Math.max(0.15, Math.abs(dy)));
  const planarDist = Math.sqrt(dy * dy + dz * dz);
  const maxReach = (L1 + L2) * 0.992;
  const minReach = Math.abs(L1 - L2) + 0.04;
  const d = THREE.MathUtils.clamp(planarDist, minReach, maxReach);

  // Law of cosines
  const cosKnee = THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1);
  const interiorKnee = Math.acos(cosKnee); // pi when straight
  const lowerPitch = bendSign * (Math.PI - interiorKnee);

  const cosAlpha = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const alpha = Math.acos(cosAlpha);
  const targetDirAngle = Math.atan2(dz, -dy); // 0 = straight down (-Y), + = forward (+Z)
  const upperPitch = targetDirAngle - bendSign * alpha;

  const reachError = Math.max(0, planarDist - maxReach);
  return { upperPitch, lowerPitch, lateralRoll, reachError };
}

/**
 * Generates a continuous, seamless lofted BufferGeometry with valid bone skinIndex & skinWeight
 * attributes so SkinnedMesh deforms smoothly across every bone joint with zero cylinder seams.
 */
function buildSkinnedLoftGeometry(
  rings: LoftRing[],
  radialSegs: number,
  normalOffset = 0,
  capEnds = true
): THREE.BufferGeometry {
  const ringCount = rings.length;
  const vertsPerRing = radialSegs + 1;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < ringCount; r++) {
    const ring = rings[r];
    const vCoord = r / Math.max(1, ringCount - 1);
    const prev = rings[Math.max(0, r - 1)];
    const next = rings[Math.min(ringCount - 1, r + 1)];
    const tang = new THREE.Vector3(
      next.center[0] - prev.center[0],
      next.center[1] - prev.center[1],
      next.center[2] - prev.center[2]
    );
    if (tang.lengthSq() < 1e-6) tang.set(0, 1, 0);
    tang.normalize();

    const upHint = Math.abs(tang.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    const side = new THREE.Vector3().crossVectors(upHint, tang).normalize();
    const binorm = new THREE.Vector3().crossVectors(tang, side).normalize();

    for (let s = 0; s <= radialSegs; s++) {
      const uCoord = s / radialSegs;
      const theta = uCoord * Math.PI * 2;
      const cx = Math.cos(theta) * (ring.rx + normalOffset);
      const cy = Math.sin(theta) * (ring.ry + normalOffset);

      const nrm = new THREE.Vector3()
        .addScaledVector(side, Math.cos(theta))
        .addScaledVector(binorm, Math.sin(theta))
        .normalize();

      const px = ring.center[0] + side.x * cx + binorm.x * cy;
      const py = ring.center[1] + side.y * cx + binorm.y * cy;
      const pz = ring.center[2] + side.z * cx + binorm.z * cy;

      positions.push(px, py, pz);
      normals.push(nrm.x, nrm.y, nrm.z);
      uvs.push(uCoord * 2, vCoord * 3);

      const wa = THREE.MathUtils.clamp(ring.weightA, 0, 1);
      const wb = 1 - wa;
      skinIndices.push(ring.boneA, ring.boneB, 0, 0);
      skinWeights.push(wa, wb, 0, 0);
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * vertsPerRing + s;
      const b = a + vertsPerRing;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  if (capEnds && ringCount >= 2) {
    // End caps
    const addCap = (ringIdx: number, flip: boolean) => {
      const ring = rings[ringIdx];
      const capCenterIdx = positions.length / 3;
      positions.push(ring.center[0], ring.center[1], ring.center[2]);
      normals.push(0, flip ? -1 : 1, 0);
      uvs.push(0.5, flip ? 0 : 1);
      skinIndices.push(ring.boneA, ring.boneB, 0, 0);
      skinWeights.push(ring.weightA, 1 - ring.weightA, 0, 0);
      const base = ringIdx * vertsPerRing;
      for (let s = 0; s < radialSegs; s++) {
        if (flip) {
          indices.push(capCenterIdx, base + s + 1, base + s);
        } else {
          indices.push(capCenterIdx, base + s, base + s + 1);
        }
      }
    };
    addCap(0, true);
    addCap(ringCount - 1, false);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

class SpringValue {
  public value = 0;
  private velocity = 0;
  public step(target: number, stiffness: number, damping: number, dt: number): number {
    if (dt <= 0) {
      this.value = target;
      this.velocity = 0;
      return this.value;
    }
    const force = (target - this.value) * stiffness;
    this.velocity = (this.velocity + force * dt) * Math.exp(-damping * dt);
    this.value += this.velocity * dt;
    return this.value;
  }
}

const DEFAULT_CUSTOMIZATION: CharacterCustomization = {
  preset: 'royal_lion',
  primaryColor: '#c98a3c',
  secondaryColor: '#f3d7a2',
  maneOrHairColor: '#6d431b',
  eyeColor: '#f5b82e',
  accentGlowColor: '#38bdf8',
  heightScale: 1.0,
  muscularity: 1.0,
  furDensity: 1.0,
  crownEnabled: true,
  cyberMarkings: true,
  expression: 'regal',
};

/**
 * Creates a TRUE 360° volumetric 3D SkinnedMesh Character/Animal rig with:
 * - Complete THREE.Skeleton bone hierarchy (spine, neck, head, jaw, eyes, eyelids, ears, 4/2 limbs, 5-bone tail)
 * - Sculpted oral cavity (upper/lower teeth, fangs, tongue, animated lips)
 * - Physical layered eyeballs (sclera, textured iris, clearcoat cornea, blinking eyelids)
 * - Multi-shell volumetric 3D Fur & dynamic mane tufts reacting to wind & spring physics
 * - Analytical 2-Bone Inverse Kinematics with ground height clamping
 * - Switchable between Royal Lion (Quadruped) and Humanoid Character Creator (Biped)
 */
export function createSkinnedCharacterRig(
  parentScene: THREE.Scene,
  initialCustomization: CharacterCustomization = DEFAULT_CUSTOMIZATION,
  initialQuality: VisualQualityLevel = 'high'
): SkinnedCharacterRigHandle {
  const root = new THREE.Group();
  root.name = 'JivloSkinnedCharacterRoot';
  parentScene.add(root);

  const exportRoot = new THREE.Group();
  exportRoot.name = 'JivloExportableRig';
  root.add(exportRoot);

  let customization: CharacterCustomization = { ...initialCustomization };
  let quality: VisualQualityLevel = initialQuality;
  let sourceType: 'procedural_skinned_3d' | 'external_glb' = 'procedural_skinned_3d';
  let externalGlbGroup: THREE.Group | null = null;
  let externalMixer: THREE.AnimationMixer | null = null;
  let lastIkFootErrorMm = 0;

  // Dynamic rig references rebuilt whenever preset/customization changes
  const disposables: Array<{ dispose: () => void }> = [];
  let bones: THREE.Bone[] = [];
  let skeleton: THREE.Skeleton | null = null;

  // Named bone refs for fast animation & IK without string lookup per frame
  const bRef: Record<string, THREE.Bone | undefined> = {};
  const mouthNode = new THREE.Object3D();
  const focusNode = new THREE.Object3D();
  let eyelidUpperL: THREE.Mesh | undefined;
  let eyelidUpperR: THREE.Mesh | undefined;
  let eyeLGroup: THREE.Group | undefined;
  let eyeRGroup: THREE.Group | undefined;
  let upperLipMesh: THREE.Mesh | undefined;
  let lowerLipMesh: THREE.Mesh | undefined;
  let tongueMesh: THREE.Mesh | undefined;
  let maneTufts: Array<{ mesh: THREE.Object3D; baseRotX: number; baseRotZ: number; phase: number }> = [];
  let emissiveAccentMats: THREE.MeshStandardMaterial[] = [];

  // Secondary spring physics solvers
  const maneSpringPitch = new SpringValue();
  const maneSpringRoll = new SpringValue();
  const tailSpringYaw = new SpringValue();
  const earSpring = new SpringValue();

  const clearRig = () => {
    while (exportRoot.children.length > 0) {
      exportRoot.remove(exportRoot.children[0]);
    }
    skeleton?.dispose();
    skeleton = null;
    bones = [];
    for (const k of Object.keys(bRef)) delete bRef[k];
    maneTufts = [];
    emissiveAccentMats = [];
    eyelidUpperL = undefined;
    eyelidUpperR = undefined;
    eyeLGroup = undefined;
    eyeRGroup = undefined;
    upperLipMesh = undefined;
    lowerLipMesh = undefined;
    tongueMesh = undefined;
    for (const d of disposables) {
      try {
        d.dispose();
      } catch {
        // ignore
      }
    }
    disposables.length = 0;
  };

  const trackDisp = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const getFurShellCount = (): number => {
    if (customization.preset === 'warrior_humanoid') return 0;
    const base =
      quality === 'ultra' ? 7 : quality === 'high' ? 5 : quality === 'medium' ? 3 : 1;
    return Math.max(1, Math.round(base * THREE.MathUtils.clamp(customization.furDensity, 0.3, 1.4)));
  };

  const addPhysicalEyesAndJawDetails = (
    headBone: THREE.Bone,
    jawBone: THREE.Bone,
    isLion: boolean,
    irisTex: THREE.Texture,
    coatMat: THREE.Material
  ) => {
    const scleraGeo = trackDisp(new THREE.SphereGeometry(isLion ? 0.056 : 0.042, 18, 14));
    const irisMat = trackDisp(
      new THREE.MeshStandardMaterial({
        map: irisTex,
        roughness: 0.22,
        metalness: 0.05,
        emissive: new THREE.Color(customization.eyeColor),
        emissiveIntensity: isLion ? 0.22 : 0.06,
      })
    );
    const corneaGeo = trackDisp(new THREE.SphereGeometry(isLion ? 0.059 : 0.044, 18, 14));
    const corneaMat = trackDisp(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.03,
        metalness: 0,
        transmission: 0.85,
        transparent: true,
        opacity: 0.42,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        ior: 1.48,
      })
    );

    const eyeOffsets: Array<[number, number, number]> = isLion
      ? [
          [-0.125, 0.085, 0.235],
          [0.125, 0.085, 0.235],
        ]
      : [
          [-0.065, 0.045, 0.128],
          [0.065, 0.045, 0.128],
        ];

    const lidGeo = trackDisp(
      new THREE.SphereGeometry(isLion ? 0.064 : 0.048, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)
    );

    eyeOffsets.forEach(([ex, ey, ez], idx) => {
      const grp = new THREE.Group();
      grp.position.set(ex, ey, ez);
      const eyeBall = new THREE.Mesh(scleraGeo, irisMat);
      eyeBall.rotation.y = -Math.PI / 2;
      const cornea = new THREE.Mesh(corneaGeo, corneaMat);
      grp.add(eyeBall, cornea);

      const lid = new THREE.Mesh(lidGeo, coatMat);
      lid.position.set(ex, ey + 0.004, ez);
      lid.rotation.x = -0.75; // open pose

      headBone.add(grp, lid);
      if (idx === 0) {
        eyeLGroup = grp;
        eyelidUpperL = lid;
      } else {
        eyeRGroup = grp;
        eyelidUpperR = lid;
      }
    });

    // Oral Cavity: Gum + Sculpted Teeth/Fangs + Animated Tongue
    const gumMat = trackDisp(new THREE.MeshStandardMaterial({ color: 0x3b1218, roughness: 0.55 }));
    const toothMat = trackDisp(new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.25 }));
    const tongueMat = trackDisp(
      new THREE.MeshPhysicalMaterial({
        color: 0xc2495d,
        roughness: 0.38,
        clearcoat: 0.55,
        clearcoatRoughness: 0.25,
      })
    );

    if (isLion) {
      const fangGeo = trackDisp(new THREE.ConeGeometry(0.017, 0.082, 8));
      const incisorGeo = trackDisp(new THREE.BoxGeometry(0.018, 0.025, 0.014));
      [-0.068, 0.068].forEach((fx) => {
        const upFang = new THREE.Mesh(fangGeo, toothMat);
        upFang.position.set(fx, -0.052, 0.39);
        upFang.rotation.x = Math.PI;
        headBone.add(upFang);

        const lowFang = new THREE.Mesh(fangGeo, toothMat);
        lowFang.position.set(fx * 0.85, 0.028, 0.24);
        jawBone.add(lowFang);
      });
      for (let t = -2; t <= 2; t++) {
        const inc = new THREE.Mesh(incisorGeo, toothMat);
        inc.position.set(t * 0.022, -0.042, 0.425);
        headBone.add(inc);
      }

      const lipGeo = trackDisp(new THREE.CapsuleGeometry(0.042, 0.14, 6, 10));
      upperLipMesh = new THREE.Mesh(lipGeo, coatMat);
      upperLipMesh.rotation.z = Math.PI / 2;
      upperLipMesh.position.set(0, -0.02, 0.41);
      headBone.add(upperLipMesh);

      lowerLipMesh = new THREE.Mesh(lipGeo, gumMat);
      lowerLipMesh.rotation.z = Math.PI / 2;
      lowerLipMesh.scale.set(0.85, 0.85, 0.85);
      lowerLipMesh.position.set(0, 0.015, 0.24);
      jawBone.add(lowerLipMesh);

      const tongueGeo = trackDisp(new THREE.CapsuleGeometry(0.048, 0.16, 8, 10));
      tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
      tongueMesh.rotation.x = Math.PI / 2;
      tongueMesh.scale.set(1.15, 1.0, 0.42);
      tongueMesh.position.set(0, 0.024, 0.16);
      jawBone.add(tongueMesh);
    } else {
      // Humanoid lips, teeth row & tongue
      const toothRowGeo = trackDisp(new THREE.BoxGeometry(0.078, 0.018, 0.022));
      const upTeeth = new THREE.Mesh(toothRowGeo, toothMat);
      upTeeth.position.set(0, -0.025, 0.118);
      headBone.add(upTeeth);

      const lipBarGeo = trackDisp(new THREE.CapsuleGeometry(0.012, 0.068, 6, 8));
      const lipMat = trackDisp(new THREE.MeshStandardMaterial({ color: 0xb96868, roughness: 0.45 }));
      upperLipMesh = new THREE.Mesh(lipBarGeo, lipMat);
      upperLipMesh.rotation.z = Math.PI / 2;
      upperLipMesh.position.set(0, -0.018, 0.132);
      headBone.add(upperLipMesh);

      lowerLipMesh = new THREE.Mesh(lipBarGeo, lipMat);
      lowerLipMesh.rotation.z = Math.PI / 2;
      lowerLipMesh.position.set(0, 0.012, 0.088);
      jawBone.add(lowerLipMesh);

      const tongueGeo = trackDisp(new THREE.SphereGeometry(0.028, 10, 8));
      tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
      tongueMesh.scale.set(1.0, 0.4, 1.4);
      tongueMesh.position.set(0, 0.016, 0.06);
      jawBone.add(tongueMesh);
    }
  };

  const buildRoyalLionRig = () => {
    const texRes = quality === 'ultra' ? 512 : 256;
    const furTex: PbrTextureSet = trackDisp(
      createCoatOrSkinPbrTextures({
        size: texRes,
        primaryHex: customization.primaryColor,
        secondaryHex: customization.secondaryColor,
        accentGlowHex: customization.accentGlowColor,
        mode: 'fur',
        cyberMarkings: customization.cyberMarkings,
      })
    );
    const furShellTex: FurShellTextureSet = trackDisp(createFurShellTextures(256));
    const irisTex = trackDisp(createIrisTexture(customization.eyeColor, 256));

    const musc = THREE.MathUtils.clamp(customization.muscularity, 0.75, 1.35);

    const bodyMat = trackDisp(
      new THREE.MeshPhysicalMaterial({
        map: furTex.albedo,
        normalMap: furTex.normal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: furTex.roughness,
        roughness: 0.82,
        metalness: 0.04,
        sheen: 0.65,
        sheenColor: new THREE.Color(customization.secondaryColor),
        sheenRoughness: 0.7,
        emissive: new THREE.Color(customization.cyberMarkings ? customization.accentGlowColor : '#000000'),
        emissiveIntensity: customization.cyberMarkings ? 0.08 : 0,
      })
    );

    const maneMat = trackDisp(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(customization.maneOrHairColor),
        normalMap: furTex.normal,
        roughness: 0.78,
        sheen: 0.8,
        sheenColor: new THREE.Color(customization.primaryColor),
      })
    );

    const goldArmorMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: 0xf5be49,
        metalness: 0.88,
        roughness: 0.22,
        emissive: new THREE.Color(0x6b4509),
        emissiveIntensity: 0.25,
      })
    );

    const cyanGemMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(customization.accentGlowColor),
        emissive: new THREE.Color(customization.accentGlowColor),
        emissiveIntensity: 1.65,
        roughness: 0.14,
        metalness: 0.35,
      })
    );
    emissiveAccentMats.push(cyanGemMat);

    // 1. Skeleton Bone Hierarchy (28 anatomical bones)
    const rootBone = new THREE.Bone();
    rootBone.name = 'Root';
    rootBone.position.set(0, 0, 0);

    const pelvis = new THREE.Bone();
    pelvis.name = 'Pelvis';
    pelvis.position.set(0, 0.98, -0.45);
    rootBone.add(pelvis);

    const spine1 = new THREE.Bone();
    spine1.name = 'Spine1';
    spine1.position.set(0, 0.04, 0.36);
    pelvis.add(spine1);

    const chest = new THREE.Bone();
    chest.name = 'Chest';
    chest.position.set(0, 0.05, 0.42);
    spine1.add(chest);

    const neck = new THREE.Bone();
    neck.name = 'Neck';
    neck.position.set(0, 0.14, 0.34);
    chest.add(neck);

    const head = new THREE.Bone();
    head.name = 'Head';
    head.position.set(0, 0.22, 0.28);
    neck.add(head);

    const jaw = new THREE.Bone();
    jaw.name = 'Jaw';
    jaw.position.set(0, -0.075, 0.16);
    head.add(jaw);

    const earL = new THREE.Bone();
    earL.name = 'EarL';
    earL.position.set(-0.21, 0.21, -0.02);
    head.add(earL);

    const earR = new THREE.Bone();
    earR.name = 'EarR';
    earR.position.set(0.21, 0.21, -0.02);
    head.add(earR);

    // Tail chain (5 bones)
    const tailBones: THREE.Bone[] = [];
    let tailParent: THREE.Bone = pelvis;
    for (let t = 0; t < 5; t++) {
      const tb = new THREE.Bone();
      tb.name = `Tail${t}`;
      tb.position.set(0, t === 0 ? 0.08 : -0.14, t === 0 ? -0.24 : -0.18);
      tailParent.add(tb);
      tailBones.push(tb);
      tailParent = tb;
    }

    // 4 Articulated Legs (Upper + Lower + Paw) attached cleanly to Chest & Pelvis
    const makeLimb = (prefix: string, parent: THREE.Bone, x: number, y: number, z: number) => {
      const upper = new THREE.Bone();
      upper.name = `${prefix}Upper`;
      upper.position.set(x, y, z);
      parent.add(upper);

      const lower = new THREE.Bone();
      lower.name = `${prefix}Lower`;
      lower.position.set(0, -0.44, 0);
      upper.add(lower);

      const paw = new THREE.Bone();
      paw.name = `${prefix}Paw`;
      paw.position.set(0, -0.42, 0.04);
      lower.add(paw);
      return { upper, lower, paw };
    };

    const frontL = makeLimb('FrontL', chest, -0.24 * musc, -0.08, 0.14);
    const frontR = makeLimb('FrontR', chest, 0.24 * musc, -0.08, 0.14);
    const backL = makeLimb('BackL', pelvis, -0.23 * musc, -0.06, -0.05);
    const backR = makeLimb('BackR', pelvis, 0.23 * musc, -0.06, -0.05);

    bones = [
      rootBone, // 0
      pelvis, // 1
      spine1, // 2
      chest, // 3
      neck, // 4
      head, // 5
      jaw, // 6
      earL, // 7
      earR, // 8
      ...tailBones, // 9,10,11,12,13
      frontL.upper, frontL.lower, frontL.paw, // 14,15,16
      frontR.upper, frontR.lower, frontR.paw, // 17,18,19
      backL.upper, backL.lower, backL.paw, // 20,21,22
      backR.upper, backR.lower, backR.paw, // 23,24,25
    ];

    Object.assign(bRef, {
      rootBone, pelvis, spine1, chest, neck, head, jaw, earL, earR,
      tail0: tailBones[0], tail1: tailBones[1], tail2: tailBones[2], tail3: tailBones[3], tail4: tailBones[4],
      flUpper: frontL.upper, flLower: frontL.lower, flPaw: frontL.paw,
      frUpper: frontR.upper, frLower: frontR.lower, frPaw: frontR.paw,
      blUpper: backL.upper, blLower: backL.lower, blPaw: backL.paw,
      brUpper: backR.upper, brLower: backR.lower, brPaw: backR.paw,
    });

    exportRoot.add(rootBone);
    skeleton = new THREE.Skeleton(bones);

    // 2. Continuous Lofted Anatomical Torso + Neck + Cranium + Tail SkinnedMesh (Bind Pose)
    const torsoRings: LoftRing[] = [
      { center: [0, 0.94, -0.74], rx: 0.19 * musc, ry: 0.21 * musc, boneA: 1, boneB: 1, weightA: 1 },
      { center: [0, 0.99, -0.52], rx: 0.29 * musc, ry: 0.30 * musc, boneA: 1, boneB: 2, weightA: 0.82 },
      { center: [0, 1.02, -0.22], rx: 0.27 * musc, ry: 0.28 * musc, boneA: 2, boneB: 1, weightA: 0.72 },
      { center: [0, 1.06, 0.08], rx: 0.31 * musc, ry: 0.34 * musc, boneA: 2, boneB: 3, weightA: 0.5 },
      { center: [0, 1.12, 0.35], rx: 0.36 * musc, ry: 0.40 * musc, boneA: 3, boneB: 2, weightA: 0.85 },
      { center: [0, 1.19, 0.60], rx: 0.32 * musc, ry: 0.35 * musc, boneA: 3, boneB: 4, weightA: 0.65 },
      { center: [0, 1.29, 0.76], rx: 0.26 * musc, ry: 0.28 * musc, boneA: 4, boneB: 3, weightA: 0.78 },
      { center: [0, 1.41, 0.90], rx: 0.24 * musc, ry: 0.25 * musc, boneA: 4, boneB: 5, weightA: 0.5 },
      { center: [0, 1.44, 1.05], rx: 0.25, ry: 0.25, boneA: 5, boneB: 4, weightA: 0.88 },
    ];

    const addLoftMesh = (
      rings: LoftRing[],
      radialSegs: number,
      mat: THREE.Material,
      normalOffset = 0,
      name = 'SkinnedMeshPart'
    ) => {
      const geo = trackDisp(buildSkinnedLoftGeometry(rings, radialSegs, normalOffset, true));
      const sm = new THREE.SkinnedMesh(geo, mat);
      sm.name = name;
      sm.castShadow = true;
      sm.receiveShadow = true;
      sm.bind(skeleton!);
      exportRoot.add(sm);
      return sm;
    };

    const radSegs = quality === 'low' ? 14 : 22;
    addLoftMesh(torsoRings, radSegs, bodyMat, 0, 'LionTorso');

    // 4 Continuous Skinned Legs
    const limbDefs = [
      { name: 'LionLegFL', x: -0.24 * musc, z: 0.47, u: 14, l: 15, p: 16, yTop: 0.99 },
      { name: 'LionLegFR', x: 0.24 * musc, z: 0.47, u: 17, l: 18, p: 19, yTop: 0.99 },
      { name: 'LionLegBL', x: -0.23 * musc, z: -0.50, u: 20, l: 21, p: 22, yTop: 0.92 },
      { name: 'LionLegBR', x: 0.23 * musc, z: -0.50, u: 23, l: 24, p: 25, yTop: 0.92 },
    ];
    for (const ld of limbDefs) {
      const limbRings: LoftRing[] = [
        { center: [ld.x, ld.yTop, ld.z], rx: 0.145 * musc, ry: 0.165 * musc, boneA: ld.u, boneB: 3, weightA: 0.9 },
        { center: [ld.x, ld.yTop - 0.22, ld.z + 0.01], rx: 0.125 * musc, ry: 0.135 * musc, boneA: ld.u, boneB: ld.l, weightA: 0.85 },
        { center: [ld.x, ld.yTop - 0.43, ld.z], rx: 0.095, ry: 0.10, boneA: ld.l, boneB: ld.u, weightA: 0.6 },
        { center: [ld.x, ld.yTop - 0.68, ld.z], rx: 0.082, ry: 0.085, boneA: ld.l, boneB: ld.p, weightA: 0.85 },
        { center: [ld.x, 0.10, ld.z + 0.04], rx: 0.095, ry: 0.095, boneA: ld.p, boneB: ld.l, weightA: 0.82 },
        { center: [ld.x, 0.03, ld.z + 0.09], rx: 0.115, ry: 0.085, boneA: ld.p, boneB: ld.p, weightA: 1.0 },
      ];
      addLoftMesh(limbRings, quality === 'low' ? 10 : 14, bodyMat, 0, ld.name);
    }

    // Skinned Tail
    const tailRings: LoftRing[] = [
      { center: [0, 1.04, -0.72], rx: 0.068, ry: 0.068, boneA: 9, boneB: 1, weightA: 0.8 },
      { center: [0, 0.90, -0.90], rx: 0.052, ry: 0.052, boneA: 10, boneB: 9, weightA: 0.75 },
      { center: [0, 0.75, -1.08], rx: 0.044, ry: 0.044, boneA: 11, boneB: 10, weightA: 0.75 },
      { center: [0, 0.61, -1.26], rx: 0.038, ry: 0.038, boneA: 12, boneB: 11, weightA: 0.75 },
      { center: [0, 0.47, -1.44], rx: 0.058, ry: 0.058, boneA: 13, boneB: 12, weightA: 0.9 },
    ];
    addLoftMesh(tailRings, 10, bodyMat, 0, 'LionTail');

    // 3. Multi-Shell Volumetric 3D Fur over Torso & Limbs (real physical normal-extruded alpha shells!)
    const shellCount = getFurShellCount();
    for (let sh = 1; sh <= shellCount; sh++) {
      const frac = sh / (shellCount + 1);
      const offset = 0.014 * sh;
      const shellMat = trackDisp(
        new THREE.MeshPhysicalMaterial({
          map: furTex.albedo,
          alphaMap: furShellTex.alphaMask,
          alphaTest: 0.16 + frac * 0.68,
          normalMap: furShellTex.normalMap,
          roughness: 0.9,
          sheen: 0.85,
          sheenColor: new THREE.Color(customization.secondaryColor),
          side: THREE.FrontSide,
        })
      );
      addLoftMesh(torsoRings, radSegs, shellMat, offset, `LionFurShell_${sh}`);
    }

    // 4. Sculpted 360° Volumetric Lion Cranium, Cheekbones, Bridge of Snout, Nose, Chin & Jaw
    const craniumGeo = trackDisp(new THREE.SphereGeometry(0.26, 22, 18));
    const cranium = new THREE.Mesh(craniumGeo, bodyMat);
    cranium.scale.set(1.04, 0.98, 1.15);
    cranium.position.set(0, 0.03, 0.02);
    cranium.castShadow = true;
    head.add(cranium);

    const browRidgeGeo = trackDisp(new THREE.BoxGeometry(0.32, 0.085, 0.15));
    const browRidge = new THREE.Mesh(browRidgeGeo, bodyMat);
    browRidge.position.set(0, 0.135, 0.21);
    head.add(browRidge);

    const snoutGeo = trackDisp(new THREE.CylinderGeometry(0.115, 0.165, 0.26, 16));
    const snout = new THREE.Mesh(snoutGeo, bodyMat);
    snout.rotation.x = Math.PI / 2 + 0.18;
    snout.position.set(0, 0.01, 0.30);
    snout.castShadow = true;
    head.add(snout);

    // Sculpted whisker pads & dark nose leather
    const padGeo = trackDisp(new THREE.SphereGeometry(0.088, 14, 12));
    [-0.072, 0.072].forEach((px) => {
      const pad = new THREE.Mesh(padGeo, bodyMat);
      pad.scale.set(0.9, 0.72, 1.15);
      pad.position.set(px, -0.025, 0.38);
      head.add(pad);
    });

    const noseMat = trackDisp(
      new THREE.MeshPhysicalMaterial({ color: 0x1a1210, roughness: 0.32, clearcoat: 0.65 })
    );
    const noseGeo = trackDisp(new THREE.ConeGeometry(0.068, 0.085, 4));
    const nose = new THREE.Mesh(noseGeo, noseMat);
    nose.rotation.set(-Math.PI / 2 - 0.35, Math.PI / 4, 0);
    nose.scale.set(1.15, 0.72, 0.9);
    nose.position.set(0, 0.035, 0.445);
    head.add(nose);

    // Articulated Lower Jaw Bone Geometry
    const lowerJawGeo = trackDisp(new THREE.CapsuleGeometry(0.095, 0.22, 8, 12));
    const lowerJawMesh = new THREE.Mesh(lowerJawGeo, bodyMat);
    lowerJawMesh.rotation.x = Math.PI / 2;
    lowerJawMesh.scale.set(1.0, 1.0, 0.68);
    lowerJawMesh.position.set(0, -0.015, 0.13);
    jaw.add(lowerJawMesh);

    // Sculpted Ears
    const earOuterGeo = trackDisp(new THREE.ConeGeometry(0.092, 0.15, 10));
    [earL, earR].forEach((eb, idx) => {
      const outer = new THREE.Mesh(earOuterGeo, maneMat);
      outer.rotation.z = idx === 0 ? 0.42 : -0.42;
      outer.rotation.x = 0.22;
      eb.add(outer);
    });

    // Add physical eyes, eyelids, teeth, fangs, tongue & lips
    addPhysicalEyesAndJawDetails(head, jaw, true, irisTex, bodyMat);

    // 5. Layered Volumetric 3D Lion Mane Tufts (360° halo around neck & skull, reacts to spring physics!)
    const maneTuftGeo = trackDisp(new THREE.ConeGeometry(0.115, 0.42, 7));
    maneTuftGeo.translate(0, 0.16, 0);
    const ringConfigs = [
      { count: quality === 'low' ? 12 : 20, radius: 0.27, z: -0.02, scale: 0.92, parent: head },
      { count: quality === 'low' ? 14 : 24, radius: 0.34, z: -0.10, scale: 1.15, parent: head },
      { count: quality === 'low' ? 12 : 18, radius: 0.35, z: 0.04, scale: 1.25, parent: neck },
    ];
    for (const rc of ringConfigs) {
      for (let i = 0; i < rc.count; i++) {
        const ang = (i / rc.count) * Math.PI * 2;
        const tuft = new THREE.Mesh(maneTuftGeo, maneMat);
        tuft.position.set(Math.cos(ang) * rc.radius, Math.sin(ang) * rc.radius, rc.z);
        const tiltOut = 0.72 + (i % 3) * 0.12;
        tuft.rotation.set(-tiltOut, 0, ang - Math.PI / 2);
        tuft.scale.set(rc.scale * 0.9, rc.scale * (0.9 + (i % 4) * 0.14), rc.scale * 0.75);
        tuft.castShadow = true;
        rc.parent.add(tuft);
        maneTufts.push({
          mesh: tuft,
          baseRotX: tuft.rotation.x,
          baseRotZ: tuft.rotation.z,
          phase: i * 0.7 + rc.z * 3,
        });
      }
    }

    // Tail tip tuft
    const tailTip = new THREE.Mesh(maneTuftGeo, maneMat);
    tailTip.rotation.x = -Math.PI * 0.65;
    tailTip.scale.set(0.85, 0.65, 0.85);
    tailBones[4].add(tailTip);

    // 6. Optional Imperial Crown (PBR Gold + Glowing Gem) mounted cleanly to Head bone
    if (customization.crownEnabled) {
      const crownGrp = new THREE.Group();
      crownGrp.position.set(0, 0.255, 0.06);
      crownGrp.rotation.x = 0.12;
      const bandGeo = trackDisp(new THREE.TorusGeometry(0.145, 0.022, 8, 24));
      const band = new THREE.Mesh(bandGeo, goldArmorMat);
      band.rotation.x = Math.PI / 2;
      crownGrp.add(band);

      const spireGeo = trackDisp(new THREE.ConeGeometry(0.024, 0.115, 5));
      for (let sp = 0; sp < 7; sp++) {
        const a = (sp / 7) * Math.PI * 2;
        const spire = new THREE.Mesh(spireGeo, goldArmorMat);
        spire.position.set(Math.cos(a) * 0.142, 0.055, Math.sin(a) * 0.142);
        crownGrp.add(spire);
      }
      const gemGeo = trackDisp(new THREE.OctahedronGeometry(0.032, 0));
      const gem = new THREE.Mesh(gemGeo, cyanGemMat);
      gem.position.set(0, 0.045, 0.155);
      crownGrp.add(gem);
      head.add(crownGrp);
    }

    mouthNode.position.set(0, -0.02, 0.42);
    head.add(mouthNode);
    focusNode.position.set(0, 0.06, 0.1);
    head.add(focusNode);
  };

  const buildHumanoidCreatorRig = () => {
    const texRes = quality === 'ultra' ? 512 : 256;
    const skinTex = trackDisp(
      createCoatOrSkinPbrTextures({
        size: texRes,
        primaryHex: customization.secondaryColor,
        secondaryHex: customization.primaryColor,
        accentGlowHex: customization.accentGlowColor,
        mode: 'skin',
        cyberMarkings: customization.cyberMarkings,
      })
    );
    const irisTex = trackDisp(createIrisTexture(customization.eyeColor, 256));
    const musc = THREE.MathUtils.clamp(customization.muscularity, 0.75, 1.35);

    const skinMat = trackDisp(
      new THREE.MeshPhysicalMaterial({
        map: skinTex.albedo,
        normalMap: skinTex.normal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: skinTex.roughness,
        roughness: 0.48,
        metalness: 0.02,
        sheen: 0.28,
        sheenColor: new THREE.Color(0xffbfa8),
      })
    );
    const armorMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(customization.primaryColor),
        roughness: 0.34,
        metalness: 0.58,
      })
    );
    const hairMat = trackDisp(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(customization.maneOrHairColor),
        roughness: 0.62,
        sheen: 0.7,
        sheenColor: new THREE.Color(customization.secondaryColor),
      })
    );
    const accentMat = trackDisp(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(customization.accentGlowColor),
        emissive: new THREE.Color(customization.accentGlowColor),
        emissiveIntensity: 1.4,
      })
    );
    emissiveAccentMats.push(accentMat);

    // Humanoid Skeleton (18 bones)
    const rootBone = new THREE.Bone();
    const pelvis = new THREE.Bone();
    pelvis.position.set(0, 0.96, 0);
    rootBone.add(pelvis);

    const spine1 = new THREE.Bone();
    spine1.position.set(0, 0.22, 0);
    pelvis.add(spine1);

    const chest = new THREE.Bone();
    chest.position.set(0, 0.28, 0);
    spine1.add(chest);

    const neck = new THREE.Bone();
    neck.position.set(0, 0.22, 0);
    chest.add(neck);

    const head = new THREE.Bone();
    head.position.set(0, 0.16, 0);
    neck.add(head);

    const jaw = new THREE.Bone();
    jaw.position.set(0, -0.06, 0.04);
    head.add(jaw);

    const armL = new THREE.Bone();
    armL.position.set(-0.24 * musc, 0.16, 0);
    chest.add(armL);
    const foreArmL = new THREE.Bone();
    foreArmL.position.set(0, -0.32, 0);
    armL.add(foreArmL);

    const armR = new THREE.Bone();
    armR.position.set(0.24 * musc, 0.16, 0);
    chest.add(armR);
    const foreArmR = new THREE.Bone();
    foreArmR.position.set(0, -0.32, 0);
    armR.add(foreArmR);

    const thighL = new THREE.Bone();
    thighL.position.set(-0.12 * musc, -0.04, 0);
    pelvis.add(thighL);
    const shinL = new THREE.Bone();
    shinL.position.set(0, -0.46, 0);
    thighL.add(shinL);
    const footL = new THREE.Bone();
    footL.position.set(0, -0.44, 0.02);
    shinL.add(footL);

    const thighR = new THREE.Bone();
    thighR.position.set(0.12 * musc, -0.04, 0);
    pelvis.add(thighR);
    const shinR = new THREE.Bone();
    shinR.position.set(0, -0.46, 0);
    thighR.add(shinR);
    const footR = new THREE.Bone();
    footR.position.set(0, -0.44, 0.02);
    shinR.add(footR);

    bones = [
      rootBone, pelvis, spine1, chest, neck, head, jaw, // 0..6
      armL, foreArmL, armR, foreArmR, // 7..10
      thighL, shinL, footL, // 11..13
      thighR, shinR, footR, // 14..16
    ];

    Object.assign(bRef, {
      rootBone, pelvis, spine1, chest, neck, head, jaw,
      armL, foreArmL, armR, foreArmR,
      blUpper: thighL, blLower: shinL, blPaw: footL,
      brUpper: thighR, brLower: shinR, brPaw: footR,
    });

    exportRoot.add(rootBone);
    skeleton = new THREE.Skeleton(bones);

    const addLoftMesh = (rings: LoftRing[], segs: number, mat: THREE.Material, name: string) => {
      const geo = trackDisp(buildSkinnedLoftGeometry(rings, segs, 0, true));
      const sm = new THREE.SkinnedMesh(geo, mat);
      sm.name = name;
      sm.castShadow = true;
      sm.receiveShadow = true;
      sm.bind(skeleton!);
      exportRoot.add(sm);
    };

    addLoftMesh(
      [
        { center: [0, 0.90, 0], rx: 0.17 * musc, ry: 0.13 * musc, boneA: 1, boneB: 1, weightA: 1 },
        { center: [0, 1.14, 0], rx: 0.15 * musc, ry: 0.11 * musc, boneA: 2, boneB: 1, weightA: 0.7 },
        { center: [0, 1.40, 0], rx: 0.22 * musc, ry: 0.15 * musc, boneA: 3, boneB: 2, weightA: 0.85 },
        { center: [0, 1.62, 0], rx: 0.075, ry: 0.075, boneA: 4, boneB: 3, weightA: 0.75 },
      ],
      18,
      armorMat,
      'HumanoidTorso'
    );

    // Arms (Skinned)
    [
      { x: -0.24 * musc, bU: 7, bL: 8, name: 'HumanoidArmL' },
      { x: 0.24 * musc, bU: 9, bL: 10, name: 'HumanoidArmR' },
    ].forEach((a) => {
      addLoftMesh(
        [
          { center: [a.x, 1.60, 0], rx: 0.068 * musc, ry: 0.068 * musc, boneA: a.bU, boneB: 3, weightA: 0.85 },
          { center: [a.x, 1.28, 0], rx: 0.056 * musc, ry: 0.056 * musc, boneA: a.bU, boneB: a.bL, weightA: 0.55 },
          { center: [a.x, 0.96, 0], rx: 0.044, ry: 0.044, boneA: a.bL, boneB: a.bU, weightA: 0.9 },
        ],
        12,
        skinMat,
        a.name
      );
    });

    // Legs (Skinned)
    [
      { x: -0.12 * musc, u: 11, l: 12, f: 13, name: 'HumanoidLegL' },
      { x: 0.12 * musc, u: 14, l: 15, f: 16, name: 'HumanoidLegR' },
    ].forEach((lg) => {
      addLoftMesh(
        [
          { center: [lg.x, 0.92, 0], rx: 0.095 * musc, ry: 0.095 * musc, boneA: lg.u, boneB: 1, weightA: 0.88 },
          { center: [lg.x, 0.48, 0], rx: 0.072, ry: 0.072, boneA: lg.u, boneB: lg.l, weightA: 0.55 },
          { center: [lg.x, 0.08, 0.02], rx: 0.056, ry: 0.056, boneA: lg.l, boneB: lg.f, weightA: 0.85 },
          { center: [lg.x, 0.02, 0.08], rx: 0.068, ry: 0.042, boneA: lg.f, boneB: lg.f, weightA: 1.0 },
        ],
        12,
        armorMat,
        lg.name
      );
    });

    // Sculpted 3D Head + Cheek/Nose/Hair Volume + Jaw
    const headGeo = trackDisp(new THREE.SphereGeometry(0.145, 20, 18));
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.scale.set(0.92, 1.12, 0.98);
    headMesh.position.set(0, 0.03, 0);
    headMesh.castShadow = true;
    head.add(headMesh);

    const noseBridge = new THREE.Mesh(trackDisp(new THREE.ConeGeometry(0.024, 0.055, 6)), skinMat);
    noseBridge.rotation.x = 0.45;
    noseBridge.position.set(0, 0.015, 0.145);
    head.add(noseBridge);

    const lowerJawGeo = trackDisp(new THREE.SphereGeometry(0.095, 14, 12));
    const jawMesh = new THREE.Mesh(lowerJawGeo, skinMat);
    jawMesh.scale.set(0.86, 0.72, 0.95);
    jawMesh.position.set(0, -0.02, 0.055);
    jaw.add(jawMesh);

    // Sculpted 3D Hair strands / Locks reacting to wind & spring
    const lockGeo = trackDisp(new THREE.ConeGeometry(0.062, 0.24, 7));
    lockGeo.translate(0, 0.08, 0);
    for (let h = 0; h < 16; h++) {
      const a = (h / 16) * Math.PI * 2;
      const lock = new THREE.Mesh(lockGeo, hairMat);
      lock.position.set(Math.cos(a) * 0.105, 0.135, Math.sin(a) * 0.105 - 0.02);
      lock.rotation.set(-0.65, 0, a - Math.PI / 2);
      head.add(lock);
      maneTufts.push({
        mesh: lock,
        baseRotX: lock.rotation.x,
        baseRotZ: lock.rotation.z,
        phase: h * 0.65,
      });
    }

    if (customization.crownEnabled) {
      const circlet = new THREE.Mesh(
        trackDisp(new THREE.TorusGeometry(0.138, 0.014, 8, 22)),
        accentMat
      );
      circlet.rotation.x = Math.PI / 2;
      circlet.position.set(0, 0.135, 0.01);
      head.add(circlet);
    }

    addPhysicalEyesAndJawDetails(head, jaw, false, irisTex, skinMat);

    mouthNode.position.set(0, -0.02, 0.15);
    head.add(mouthNode);
    focusNode.position.set(0, 0.04, 0.02);
    head.add(focusNode);
  };

  const rebuildProceduralRig = () => {
    clearRig();
    if (customization.preset === 'warrior_humanoid') {
      buildHumanoidCreatorRig();
    } else {
      buildRoyalLionRig();
    }
    root.scale.setScalar(THREE.MathUtils.clamp(customization.heightScale, 0.75, 1.35));
  };

  rebuildProceduralRig();

  const tmpOrigin = new THREE.Vector3();
  const tmpTarget = new THREE.Vector3();
  let blinkTimer = 0;

  return {
    root,
    exportRoot,
    getBoneCount: () => bones.length,
    getLastIkFootErrorMm: () => Math.round(lastIkFootErrorMm * 10) / 10,
    getMouthWorldPosition: (out: THREE.Vector3) => {
      root.updateMatrixWorld(true);
      return mouthNode.getWorldPosition(out);
    },
    getFocusWorldPosition: (out: THREE.Vector3) => {
      root.updateMatrixWorld(true);
      return focusNode.getWorldPosition(out);
    },
    applyCustomization: (next: CharacterCustomization, nextQuality: VisualQualityLevel) => {
      const needRebuild =
        next.preset !== customization.preset ||
        next.primaryColor !== customization.primaryColor ||
        next.secondaryColor !== customization.secondaryColor ||
        next.maneOrHairColor !== customization.maneOrHairColor ||
        next.eyeColor !== customization.eyeColor ||
        next.accentGlowColor !== customization.accentGlowColor ||
        Math.abs(next.muscularity - customization.muscularity) > 0.02 ||
        Math.abs(next.furDensity - customization.furDensity) > 0.05 ||
        next.crownEnabled !== customization.crownEnabled ||
        next.cyberMarkings !== customization.cyberMarkings ||
        nextQuality !== quality;

      customization = { ...next };
      quality = nextQuality;
      root.scale.setScalar(THREE.MathUtils.clamp(customization.heightScale, 0.75, 1.35));

      if (needRebuild && sourceType === 'procedural_skinned_3d') {
        rebuildProceduralRig();
      }
    },
    attachCustomGLB: async (glbUrl, loaderFn) => {
      try {
        const res = await loaderFn(glbUrl);
        if (externalGlbGroup) {
          root.remove(externalGlbGroup);
        }
        externalGlbGroup = res.scene;
        const box = new THREE.Box3().setFromObject(externalGlbGroup);
        const size = new THREE.Vector3();
        box.getSize(size);
        const targetHeight = 1.85;
        const scale = targetHeight / Math.max(0.05, size.y);
        externalGlbGroup.scale.setScalar(scale);
        box.setFromObject(externalGlbGroup);
        const center = new THREE.Vector3();
        box.getCenter(center);
        externalGlbGroup.position.set(-center.x, -box.min.y, -center.z);

        exportRoot.visible = false;
        root.add(externalGlbGroup);
        sourceType = 'external_glb';

        if (res.animations.length > 0) {
          externalMixer = new THREE.AnimationMixer(externalGlbGroup);
          externalMixer.clipAction(res.animations[0]).play();
        }
        return { loaded: true, animationsCount: res.animations.length };
      } catch (err) {
        return {
          loaded: false,
          animationsCount: 0,
          error: err instanceof Error ? err.message : 'Gagal memuat model GLB',
        };
      }
    },
    update: (p: CharacterUpdateParams) => {
      root.visible = p.alpha > 0.01;
      if (!root.visible) return;

      const baseGroundY = p.getTerrainHeightAt(0, p.walkZ);
      let rootY = baseGroundY;
      let pelvisPitch = 0;
      let pelvisDrop = 0;
      let gaitSpeed = p.walkPhase;
      let strideAmp = p.walkWeight;

      // Action state adjustments
      if (p.action === 'run') {
        gaitSpeed = p.elapsed * 9.5;
        strideAmp = 1.0;
      } else if (p.action === 'walk') {
        gaitSpeed = p.elapsed * 5.2;
        strideAmp = 1.0;
      } else if (p.action === 'jump') {
        const jPhase = (p.elapsed * 1.45) % 1;
        const airborne = Math.sin(jPhase * Math.PI);
        rootY += Math.max(0, airborne) * 0.85;
        pelvisPitch = -Math.cos(jPhase * Math.PI) * 0.26;
        strideAmp = 0.25;
      } else if (p.action === 'sit') {
        pelvisDrop = -0.34;
        pelvisPitch = -0.36;
        strideAmp = 0;
      }

      root.position.set(0, rootY, p.walkZ);

      if (sourceType === 'external_glb' && externalMixer) {
        externalMixer.update(Math.max(0.001, p.dt));
        return;
      }

      // Apply Bone Animations + Spine / Breath / Head / Jaw
      const breath = (p.breathCycle - 0.5) * 0.045;
      const expr: FacialExpressionId = customization.expression;
      const exprJawBias = expr === 'surprised' ? 0.14 : expr === 'fierce' ? 0.08 : 0;
      const jawAmt = THREE.MathUtils.clamp(p.jawOpen + exprJawBias, 0, 1);

      if (bRef.pelvis) {
        bRef.pelvis.position.y =
          (customization.preset === 'warrior_humanoid' ? 0.96 : 0.98) +
          pelvisDrop +
          Math.abs(Math.sin(gaitSpeed)) * 0.035 * strideAmp;
        bRef.pelvis.rotation.x = pelvisPitch;
        bRef.pelvis.rotation.z = Math.cos(gaitSpeed) * 0.025 * strideAmp;
      }

      if (bRef.chest) {
        bRef.chest.scale.set(1 + breath, 1 + breath * 0.65, 1 + breath * 0.4);
        bRef.chest.rotation.x =
          p.action === 'sit'
            ? 0.34
            : -p.roarAmplitude * 0.06 + Math.sin(gaitSpeed * 2) * 0.025 * strideAmp;
      }

      if (bRef.neck) {
        bRef.neck.rotation.x = p.headPitch * 0.35 - (p.action === 'sit' ? 0.1 : 0);
        bRef.neck.rotation.y = p.headYaw * 0.35;
      }

      if (bRef.head) {
        bRef.head.rotation.x =
          p.headPitch * 0.65 - jawAmt * 0.08 + Math.sin(p.elapsed * 1.4) * 0.018;
        bRef.head.rotation.y = p.headYaw * 0.65 + Math.cos(p.elapsed * 0.9) * 0.035;
      }

      // Jaw & Lip-Sync Viseme Shaping
      if (bRef.jaw) {
        bRef.jaw.rotation.x = jawAmt * (customization.preset === 'royal_lion' ? 0.68 : 0.42);
      }
      if (upperLipMesh && lowerLipMesh) {
        const roundScale = 1 - p.lipRound * 0.28 + p.lipWide * 0.24;
        upperLipMesh.scale.x = roundScale;
        lowerLipMesh.scale.x = roundScale * 0.92;
        upperLipMesh.position.y =
          (customization.preset === 'royal_lion' ? -0.02 : -0.018) +
          p.lipWide * 0.014 -
          p.lipPress * 0.01;
      }
      if (tongueMesh) {
        tongueMesh.position.y =
          (customization.preset === 'royal_lion' ? 0.024 : 0.016) + p.tongueLift * 0.018;
      }

      // Natural Eye Blinking + Subtle Micro Saccades
      blinkTimer += Math.max(0.016, p.dt);
      const blinkCycle = blinkTimer % 4.2;
      const blinkClosed =
        blinkCycle > 3.92 ? Math.sin(((blinkCycle - 3.92) / 0.24) * Math.PI) : 0;
      const squint = expr === 'fierce' ? 0.22 : expr === 'happy' ? 0.16 : 0;
      const lidAngle = -0.78 + THREE.MathUtils.clamp(blinkClosed * 0.95 + squint, 0, 0.95);
      if (eyelidUpperL) eyelidUpperL.rotation.x = lidAngle;
      if (eyelidUpperR) eyelidUpperR.rotation.x = lidAngle;

      const lookX = Math.sin(p.elapsed * 0.7) * 0.06;
      const lookY = Math.cos(p.elapsed * 0.5) * 0.03;
      if (eyeLGroup) eyeLGroup.rotation.set(lookY, lookX, 0);
      if (eyeRGroup) eyeRGroup.rotation.set(lookY, lookX, 0);

      // Ears & Tail Spring Physics
      const earDelta = earSpring.step(
        -p.roarAmplitude * 0.34 + Math.sin(p.elapsed * 2.1) * 0.05,
        36,
        6,
        p.dt
      );
      if (bRef.earL) bRef.earL.rotation.x = earDelta;
      if (bRef.earR) bRef.earR.rotation.x = earDelta;

      const tailSwish = tailSpringYaw.step(
        Math.sin(p.elapsed * 2.4 + gaitSpeed * 0.4) * (0.16 + p.roarAmplitude * 0.24),
        22,
        4.2,
        p.dt
      );
      for (let t = 0; t < 5; t++) {
        const tb = bRef[`tail${t}`];
        if (tb) {
          tb.rotation.y = tailSwish * (0.4 + t * 0.22);
          tb.rotation.x = Math.sin(p.elapsed * 2.0 + t * 0.5) * 0.08 - p.roarAmplitude * 0.06;
        }
      }

      // Mane / Hair Spring Wind + Roar Flare
      const maneLagP = maneSpringPitch.step(
        p.maneFlare * 0.22 + p.headPitch * 0.25,
        28,
        5.5,
        p.dt
      );
      const maneLagR = maneSpringRoll.step(
        Math.sin(p.elapsed * 3.2) * (0.045 + p.maneFlare * 0.14),
        24,
        4.8,
        p.dt
      );
      for (let m = 0; m < maneTufts.length; m++) {
        const mt = maneTufts[m];
        const flutter = Math.sin(p.elapsed * 4.5 + mt.phase) * (0.04 + p.maneFlare * 0.12);
        mt.mesh.rotation.x = mt.baseRotX - maneLagP - flutter;
        mt.mesh.rotation.z = mt.baseRotZ + maneLagR * 0.4;
      }

      // Emissive cybernetic surge
      for (const em of emissiveAccentMats) {
        em.emissiveIntensity = 1.35 + p.roarAmplitude * 1.45;
      }

      // 2-Bone Analytical IK with Ground Terrain Clamping (ZERO floating or sinking!)
      root.updateMatrixWorld(true);
      let maxErr = 0;

      const applyLegIK = (
        upper: THREE.Bone | undefined,
        lower: THREE.Bone | undefined,
        paw: THREE.Bone | undefined,
        restOffsetX: number,
        restOffsetZ: number,
        phaseOffset: number,
        bendSign: 1 | -1
      ) => {
        if (!upper || !lower || !paw) return;

        const cycle = gaitSpeed + phaseOffset;
        const swing = Math.sin(cycle) * 0.24 * strideAmp * (p.action === 'run' ? 1.45 : 1.0);
        const lift = Math.max(0, Math.cos(cycle)) * 0.16 * strideAmp * (p.action === 'run' ? 1.55 : 1.0);
        const footWorldX = restOffsetX;
        const footWorldZ = p.walkZ + restOffsetZ + swing;

        const groundH = p.getTerrainHeightAt(footWorldX, footWorldZ);
        const footPadRadius = 0.045;
        const targetWorldY =
          p.action === 'jump'
            ? rootY + 0.12
            : groundH + footPadRadius + lift;

        upper.getWorldPosition(tmpOrigin);
        tmpTarget.set(footWorldX, targetWorldY, footWorldZ);

        const ik = solveTwoBoneIK(tmpOrigin, tmpTarget, 0.44, 0.42, bendSign);
        upper.rotation.x = ik.upperPitch;
        upper.rotation.z = ik.lateralRoll * 0.35;
        lower.rotation.x = ik.lowerPitch;
        paw.rotation.x = -(ik.upperPitch + ik.lowerPitch) * 0.85;

        if (lift < 0.01 && p.action !== 'jump') {
          maxErr = Math.max(maxErr, ik.reachError * 1000);
        }
      };

      if (customization.preset === 'royal_lion') {
        const runPhase = p.action === 'run' ? 0.35 : Math.PI;
        applyLegIK(bRef.flUpper, bRef.flLower, bRef.flPaw, -0.24, 0.47, 0, -1);
        applyLegIK(bRef.frUpper, bRef.frLower, bRef.frPaw, 0.24, 0.47, runPhase, -1);
        applyLegIK(bRef.blUpper, bRef.blLower, bRef.blPaw, -0.23, -0.50, Math.PI, 1);
        applyLegIK(bRef.brUpper, bRef.brLower, bRef.brPaw, 0.23, -0.50, Math.PI + runPhase, 1);
      } else {
        // Humanoid biped IK + arm counter-swing
        applyLegIK(bRef.blUpper, bRef.blLower, bRef.blPaw, -0.12, 0.0, 0, -1);
        applyLegIK(bRef.brUpper, bRef.brLower, bRef.brPaw, 0.12, 0.0, Math.PI, -1);
        const armSwing = Math.sin(gaitSpeed) * 0.42 * strideAmp;
        if (bRef.armL) bRef.armL.rotation.x = armSwing;
        if (bRef.armR) bRef.armR.rotation.x = -armSwing;
        if (bRef.foreArmL) bRef.foreArmL.rotation.x = -0.35 - Math.abs(armSwing) * 0.3;
        if (bRef.foreArmR) bRef.foreArmR.rotation.x = -0.35 - Math.abs(armSwing) * 0.3;
      }

      lastIkFootErrorMm = maxErr;
    },
    getSourceType: () => sourceType,
    dispose: () => {
      clearRig();
      if (externalGlbGroup) {
        root.remove(externalGlbGroup);
        externalGlbGroup = null;
      }
      externalMixer = null;
      parentScene.remove(root);
    },
  };
}

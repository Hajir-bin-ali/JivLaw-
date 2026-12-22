import * as THREE from 'three';
import { sharedShaderEngine } from './ShaderEngine';
import type { QualityProfile } from './types';

interface ReactiveTreeActor {
  group: THREE.Group;
  canopyGroup: THREE.Group;
  veinMat: THREE.MeshStandardMaterial;
  foliageMat: THREE.MeshStandardMaterial;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
  distFromCenter: number;
}

interface ReactivePlantActor {
  group: THREE.Group;
  bladeMat: THREE.MeshStandardMaterial;
  bulbMat: THREE.MeshStandardMaterial;
  baseTiltZ: number;
  phase: number;
  distFromCenter: number;
}

interface GrassBladeData {
  x: number;
  z: number;
  height: number;
  yaw: number;
  phase: number;
  distFromCenter: number;
}

export interface FuturisticForestArenaHandle {
  root: THREE.Group;
  skyMat: THREE.ShaderMaterial;
  groundMat: THREE.ShaderMaterial;
  mistMat1: THREE.ShaderMaterial;
  mistMat2: THREE.ShaderMaterial;
  update: (
    elapsed: number,
    waveProgress: number,
    waveIntensity: number,
    foliageReaction: number
  ) => void;
  dispose: () => void;
}

/**
 * FuturisticForestArena
 * Bright, sunlit, luxurious Open Futuristic Jungle Arena:
 * - Dramatic golden-hour sunlit sky with subtle iridescent aurora
 * - Expansive lush green grassy clearing with sunlit walking corridor (paws 100% clear)
 * - Instanced 3D swaying lush green grass blades reacting to Royal Sonic Energy Wave
 * - Giant futuristic background jungle trees with glowing cyan/emerald/violet foliage
 * - Vibrant futuristic blue & violet bioluminescent perimeter plants
 * - Diagonal volumetric golden sunbeams piercing through the canopy
 * - Thin sunlit forest mist
 */
export function buildFuturisticForestArena(
  scene: THREE.Scene,
  quality: QualityProfile
): FuturisticForestArenaHandle {
  const root = new THREE.Group();
  scene.add(root);

  // Airy sunlit jungle fog for vast scenic horizon depth
  scene.fog = new THREE.FogExp2(0x1f4b4a, 0.016);

  // 1. Open Sunlit Futuristic Jungle Sky Dome
  const skyGeo = new THREE.SphereGeometry(48, 32, 20);
  const skyMat = sharedShaderEngine.createFuturisticSkyMaterial();
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.renderOrder = -20;
  root.add(skyDome);

  // 2. Lush Green Grassy Clearing Terrain (zero dark walls, wide horizon)
  const groundGeo = new THREE.CircleGeometry(34, 64);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = sharedShaderEngine.createArenaGroundMaterial();
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.position.set(0, 0, 0);
  groundMesh.receiveShadow = quality.shadowsEnabled;
  root.add(groundMesh);

  // 2b. 3D Swaying Lush Green Grass Blades (InstancedMesh, kept clear of central walking trail)
  const grassCount = quality.level === 'low' ? 140 : quality.level === 'medium' ? 240 : 360;
  const grassGeo = new THREE.ConeGeometry(0.042, 0.34, 4);
  grassGeo.translate(0, 0.17, 0);
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x3b8c47,
    emissive: 0x164e2a,
    emissiveIntensity: 0.32,
    roughness: 0.68,
    metalness: 0.06,
  });
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  grassInst.frustumCulled = false;

  const grassData: GrassBladeData[] = [];
  for (let i = 0; i < grassCount; i++) {
    // Spread across meadow perimeter & sides, keeping |x| < 1.15 central walk lane clear for lion paws!
    const side = i % 2 === 0 ? -1 : 1;
    const laneOffset = 1.18 + ((i * 37) % 100) / 100 * 5.8;
    const gx = side * laneOffset + Math.sin(i * 1.7) * 0.35;
    const gz = -9.5 + ((i * 53) % 100) / 100 * 14.5;
    grassData.push({
      x: gx,
      z: gz,
      height: 0.72 + ((i * 19) % 10) * 0.085,
      yaw: (i * 1.37) % (Math.PI * 2),
      phase: i * 0.43,
      distFromCenter: Math.hypot(gx, gz),
    });
  }
  root.add(grassInst);

  // Subtle natural mossy clearing rocks along perimeter
  const stoneGeo = new THREE.DodecahedronGeometry(0.42, 0);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x2d4039,
    roughness: 0.82,
    metalness: 0.12,
  });
  const clearingRingCount = 16;
  const clearingRocks = new THREE.InstancedMesh(stoneGeo, stoneMat, clearingRingCount);
  const _mat = new THREE.Matrix4();
  const _pos = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _scl = new THREE.Vector3();
  const _euler = new THREE.Euler();
  for (let i = 0; i < clearingRingCount; i++) {
    const ang = -Math.PI * 0.92 + (i / (clearingRingCount - 1)) * Math.PI * 0.84;
    const rad = 5.2 + (i % 3) * 0.72;
    _pos.set(Math.cos(ang) * rad, 0.07, Math.sin(ang) * rad - 1.2);
    _euler.set((i * 0.6) % 1, i * 0.9, (i * 0.3) % 1);
    _quat.setFromEuler(_euler);
    const sx = 0.7 + (i % 4) * 0.24;
    _scl.set(sx * 1.45, sx * 0.52, sx);
    _mat.compose(_pos, _quat, _scl);
    clearingRocks.setMatrixAt(i, _mat);
  }
  clearingRocks.computeBoundingSphere();
  root.add(clearingRocks);

  // 3. Giant Futuristic Background Jungle Trees (open semicircle keeping center vista bright)
  const trees: ReactiveTreeActor[] = [];
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x2a3c35,
    roughness: 0.84,
    metalness: 0.12,
  });
  const rootButtressGeo = new THREE.ConeGeometry(0.88, 2.25, 6);
  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.6, 9.5, 10);
  const boughGeo = new THREE.CylinderGeometry(0.12, 0.25, 3.9, 7);
  const veinGeo = new THREE.CylinderGeometry(0.038, 0.055, 7.6, 6);
  const leafClusterGeo = new THREE.DodecahedronGeometry(1.95, 1);
  const leafCrownRingGeo = new THREE.TorusGeometry(2.15, 0.07, 8, 28);

  const treeTotal = quality.treeCount;
  for (let i = 0; i < treeTotal; i++) {
    const frac = treeTotal > 1 ? i / (treeTotal - 1) : 0.5;
    const angle = -Math.PI * 0.94 + frac * Math.PI * 0.88;
    // Open center vista behind lion so golden sky & sunbeams pour through!
    const radius = 9.2 + (i % 3) * 2.9 + Math.exp(-Math.pow((frac - 0.5) * 4.2, 2)) * 4.4;
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius - 1.6;
    const scale = 0.88 + (i % 4) * 0.22;

    const treeGroup = new THREE.Group();
    treeGroup.position.set(tx, 0, tz);
    treeGroup.scale.setScalar(scale);

    const isViolet = i % 3 === 1;
    const isGoldAccent = i % 4 === 2;

    const veinMat = new THREE.MeshStandardMaterial({
      color: isGoldAccent ? 0xfbbf24 : isViolet ? 0xa855f7 : 0x22d3ee,
      emissive: isGoldAccent ? 0xd97706 : isViolet ? 0x7e22ce : 0x0891b2,
      emissiveIntensity: 1.3,
      roughness: 0.28,
      metalness: 0.28,
    });

    const foliageMat = new THREE.MeshStandardMaterial({
      color: isViolet ? 0x1d4d44 : 0x236b49,
      emissive: isViolet ? 0x2e4a78 : 0x0f5f4e,
      emissiveIntensity: 0.55,
      roughness: 0.58,
      metalness: 0.08,
    });

    const rootBase = new THREE.Mesh(rootButtressGeo, trunkMat);
    rootBase.position.y = 1.05;
    treeGroup.add(rootBase);

    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 4.65;
    trunk.rotation.z = tx < 0 ? -0.04 : 0.04;
    treeGroup.add(trunk);

    const vein = new THREE.Mesh(veinGeo, veinMat);
    vein.position.set(tx < 0 ? 0.34 : -0.34, 4.15, 0.34);
    treeGroup.add(vein);

    const canopyGroup = new THREE.Group();
    canopyGroup.position.set(0, 7.9, 0);

    for (let b = 0; b < 3; b++) {
      const bAngle = (b / 3) * Math.PI * 2 + i * 0.5;
      const bough = new THREE.Mesh(boughGeo, trunkMat);
      bough.position.set(Math.cos(bAngle) * 1.1, 0.4, Math.sin(bAngle) * 1.1);
      bough.rotation.z = -Math.cos(bAngle) * 0.68;
      bough.rotation.x = Math.sin(bAngle) * 0.68;
      canopyGroup.add(bough);

      const leafCluster = new THREE.Mesh(leafClusterGeo, foliageMat);
      leafCluster.position.set(Math.cos(bAngle) * 2.1, 1.35 + (b % 2) * 0.3, Math.sin(bAngle) * 2.1);
      leafCluster.scale.set(1.28, 0.7, 1.18);
      canopyGroup.add(leafCluster);
    }

    const crownHalo = new THREE.Mesh(leafCrownRingGeo, veinMat);
    crownHalo.rotation.x = Math.PI / 2;
    crownHalo.position.y = 1.15;
    canopyGroup.add(crownHalo);

    treeGroup.add(canopyGroup);
    root.add(treeGroup);

    trees.push({
      group: treeGroup,
      canopyGroup,
      veinMat,
      foliageMat,
      baseRotZ: 0,
      baseRotX: 0,
      phase: i * 0.85,
      distFromCenter: Math.hypot(tx, tz),
    });
  }

  // 4. Vibrant Blue & Violet Bioluminescent Plants around the Clearing Perimeter
  const plants: ReactivePlantActor[] = [];
  const bladeGeo = new THREE.ConeGeometry(0.11, 0.94, 5);
  const bulbGeo = new THREE.SphereGeometry(0.068, 8, 8);
  const plantTotal = quality.plantCount;

  for (let i = 0; i < plantTotal; i++) {
    const frac = plantTotal > 1 ? i / (plantTotal - 1) : 0.5;
    const ang = -Math.PI * 0.95 + frac * Math.PI * 0.9;
    const rad = 4.3 + (i % 4) * 1.25;
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad - 0.7;

    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    pg.scale.setScalar(0.84 + (i % 3) * 0.24);

    const tone = i % 3;
    const bladeMat = new THREE.MeshStandardMaterial({
      color: tone === 0 ? 0x22d3ee : tone === 1 ? 0x8b5cf6 : 0x38bdf8,
      emissive: tone === 0 ? 0x06b6d4 : tone === 1 ? 0x6d28d9 : 0x0284c7,
      emissiveIntensity: 1.3,
      roughness: 0.34,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: tone === 2 ? 0xfde047 : 0xa5f3fc,
      emissive: tone === 2 ? 0xf59e0b : 0x38bdf8,
      emissiveIntensity: 2.05,
      roughness: 0.2,
    });

    for (let b = 0; b < 5; b++) {
      const ba = (b / 5) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(Math.cos(ba) * 0.16, 0.38, Math.sin(ba) * 0.16);
      blade.rotation.z = -Math.cos(ba) * 0.58;
      blade.rotation.x = Math.sin(ba) * 0.58;
      pg.add(blade);

      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(Math.cos(ba) * 0.36, 0.66, Math.sin(ba) * 0.36);
      pg.add(bulb);
    }

    root.add(pg);
    plants.push({
      group: pg,
      bladeMat,
      bulbMat,
      baseTiltZ: px < 0 ? 0.06 : -0.06,
      phase: i * 0.72,
      distFromCenter: Math.hypot(px, pz),
    });
  }

  // 5. Volumetric Diagonal Golden Sunbeams Piercing Through Jungle Canopy
  const sunbeamGeo = new THREE.PlaneGeometry(3.4, 15.5);
  const sunbeamMat = sharedShaderEngine.createGoldenSunbeamsMaterial();
  const sunbeams: THREE.Mesh[] = [];
  const beamConfigs = [
    { x: -1.9, y: 4.8, z: -6.2, rz: -0.34, sx: 1.1 },
    { x: 0.85, y: 5.1, z: -7.4, rz: -0.28, sx: 1.35 },
    { x: 2.9, y: 4.9, z: -5.4, rz: -0.32, sx: 0.95 },
    { x: -0.4, y: 5.4, z: -9.8, rz: -0.25, sx: 1.5 },
  ];
  for (const bc of beamConfigs) {
    const bm = new THREE.Mesh(sunbeamGeo, sunbeamMat);
    bm.position.set(bc.x, bc.y, bc.z);
    bm.rotation.z = bc.rz;
    bm.scale.set(bc.sx, 1, 1);
    bm.renderOrder = 2;
    root.add(bm);
    sunbeams.push(bm);
  }

  // 6. Thin Volumetric Sunlit Mist Ribbons
  const mistGeo = new THREE.PlaneGeometry(19, 4.0);
  const mistMat1 = sharedShaderEngine.createVolumetricMistMaterial();
  const mistMat2 = sharedShaderEngine.createVolumetricMistMaterial();

  const mist1 = new THREE.Mesh(mistGeo, mistMat1);
  mist1.position.set(-1.5, 1.75, -7.2);
  mist1.renderOrder = 3;
  root.add(mist1);

  const mist2 = new THREE.Mesh(mistGeo, mistMat2);
  mist2.position.set(1.8, 2.2, -11.8);
  mist2.renderOrder = 3;
  root.add(mist2);

  const update = (
    elapsed: number,
    waveProgress: number,
    waveIntensity: number,
    foliageReaction: number
  ) => {
    skyMat.uniforms.uTime.value = elapsed;
    skyMat.uniforms.uSurge.value = waveIntensity;

    groundMat.uniforms.uTime.value = elapsed;
    groundMat.uniforms.uWaveProgress.value = waveProgress;
    groundMat.uniforms.uWaveIntensity.value = waveIntensity;

    sunbeamMat.uniforms.uTime.value = elapsed;
    sunbeamMat.uniforms.uSurge.value = waveIntensity;

    mistMat1.uniforms.uTime.value = elapsed;
    mistMat1.uniforms.uSurge.value = waveIntensity;
    mistMat2.uniforms.uTime.value = elapsed + 2.4;
    mistMat2.uniforms.uSurge.value = waveIntensity;

    mist1.position.x = -1.5 + Math.sin(elapsed * 0.4) * 0.85;
    mist2.position.x = 1.8 - Math.cos(elapsed * 0.35) * 0.95;

    const waveFrontRadius = waveProgress * 16.0;

    // 3D Grass blades sway gently in breeze and bend outward under the sonic shockwave
    for (let i = 0; i < grassCount; i++) {
      const g = grassData[i];
      const distDelta = Math.abs(g.distFromCenter - waveFrontRadius);
      const localShock = Math.exp(-(distDelta * distDelta) * 0.32) * foliageReaction;
      const breeze = Math.sin(elapsed * 2.4 + g.phase) * 0.14;
      const bendOut = (g.x >= 0 ? -1 : 1) * localShock * 0.55;

      _pos.set(g.x, 0, g.z);
      _euler.set(
        Math.cos(elapsed * 2.1 + g.phase) * 0.08 + localShock * 0.25,
        g.yaw,
        breeze + bendOut
      );
      _quat.setFromEuler(_euler);
      _scl.set(1, g.height, 1);
      _mat.compose(_pos, _quat, _scl);
      grassInst.setMatrixAt(i, _mat);
    }
    grassInst.instanceMatrix.needsUpdate = true;
    grassMat.emissiveIntensity = 0.32 + waveIntensity * 0.35;

    // Trees & glowing foliage react physically to the Royal Sonic Energy Wave
    for (const tr of trees) {
      const distDelta = Math.abs(tr.distFromCenter - waveFrontRadius);
      const localShock = Math.exp(-(distDelta * distDelta) * 0.14) * foliageReaction;
      const gentleWind = Math.sin(elapsed * 1.45 + tr.phase) * 0.025;
      const shockBend =
        (tr.group.position.x >= 0 ? -1 : 1) * localShock * 0.085 +
        Math.sin(elapsed * 14.0 + tr.phase) * localShock * 0.032;

      tr.canopyGroup.rotation.z = tr.baseRotZ + gentleWind + shockBend;
      tr.canopyGroup.rotation.x = tr.baseRotX - localShock * 0.07;
      tr.veinMat.emissiveIntensity = 1.3 + waveIntensity * 1.4 + localShock * 1.8;
      tr.foliageMat.emissiveIntensity = 0.55 + waveIntensity * 0.55 + localShock * 0.9;
    }

    for (const pl of plants) {
      const distDelta = Math.abs(pl.distFromCenter - waveFrontRadius);
      const localShock = Math.exp(-(distDelta * distDelta) * 0.25) * foliageReaction;
      const sway = Math.sin(elapsed * 2.2 + pl.phase) * 0.055;
      const pushOut =
        (pl.group.position.x >= 0 ? -1 : 1) * localShock * 0.24 +
        Math.sin(elapsed * 18.0 + pl.phase) * localShock * 0.06;

      pl.group.rotation.z = pl.baseTiltZ + sway + pushOut;
      pl.group.rotation.x = -localShock * 0.16;
      pl.bladeMat.emissiveIntensity = 1.3 + waveIntensity * 1.2 + localShock * 1.9;
      pl.bulbMat.emissiveIntensity = 2.05 + waveIntensity * 1.8 + localShock * 2.5;
    }
  };

  const dispose = () => {
    scene.remove(root);
    skyGeo.dispose();
    skyMat.dispose();
    groundGeo.dispose();
    groundMat.dispose();
    grassGeo.dispose();
    grassMat.dispose();
    stoneGeo.dispose();
    stoneMat.dispose();
    rootButtressGeo.dispose();
    trunkGeo.dispose();
    boughGeo.dispose();
    veinGeo.dispose();
    leafClusterGeo.dispose();
    leafCrownRingGeo.dispose();
    trunkMat.dispose();
    bladeGeo.dispose();
    bulbGeo.dispose();
    sunbeamGeo.dispose();
    sunbeamMat.dispose();
    mistGeo.dispose();
    mistMat1.dispose();
    mistMat2.dispose();
    for (const tr of trees) {
      tr.veinMat.dispose();
      tr.foliageMat.dispose();
    }
    for (const pl of plants) {
      pl.bladeMat.dispose();
      pl.bulbMat.dispose();
    }
  };

  return {
    root,
    skyMat,
    groundMat,
    mistMat1,
    mistMat2,
    update,
    dispose,
  };
}

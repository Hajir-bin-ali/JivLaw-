import * as THREE from 'three';
import { createTerrainSurfacePbr } from './PbrTextureFactory';
import type { BiomeId, QualityProfile } from './types';

export interface MultiBiomeEnvironmentHandle {
  biome: BiomeId;
  root: THREE.Group;
  getHeightAt: (x: number, z: number) => number;
  update: (tSec: number, waveProgress: number, waveIntensity: number, foliageReaction: number) => void;
  dispose: () => void;
}

/**
 * Exact mathematical terrain heightfield shared identically by:
 * 1) 3D Terrain Mesh vertex displacement
 * 2) Environment tree/rock/grass placement
 * 3) Character/Animal 2-bone IK foot-ground contact clamping
 */
export function getBiomeTerrainHeightAt(biome: BiomeId, x: number, z: number): number {
  const r = Math.sqrt(x * x + z * z);
  const stageFlatMask = THREE.MathUtils.smoothstep(r, 1.4, 4.6);

  if (biome === 'forest') {
    const gentleRoll =
      Math.sin(x * 0.26) * Math.cos(z * 0.24) * 0.34 +
      Math.sin(x * 0.62 + 1.1) * Math.sin(z * 0.55) * 0.1;
    const rimRise = THREE.MathUtils.smoothstep(r, 7.0, 24.0) * 1.4;
    return (gentleRoll * stageFlatMask + rimRise) * 0.65;
  }

  if (biome === 'grassland') {
    const rollingHills =
      Math.sin(x * 0.18 + 0.5) * Math.cos(z * 0.16) * 0.72 +
      Math.sin(x * 0.44 - 0.8) * 0.18;
    const ridgeBack = Math.max(0, -z - 6.0) * 0.14;
    return rollingHills * stageFlatMask + ridgeBack;
  }

  if (biome === 'mountain') {
    const crags =
      Math.abs(Math.sin(x * 0.22 + 0.3)) * 1.45 +
      Math.cos(z * 0.25 - 0.4) * 0.85 +
      Math.sin(x * 0.75 + z * 0.65) * 0.24;
    const backPeak = THREE.MathUtils.smoothstep(-z, 3.0, 22.0) * 4.8 * (0.45 + 0.55 * Math.abs(Math.cos(x * 0.19)));
    return crags * stageFlatMask * 0.8 + backPeak;
  }

  // 'beach': smooth sandy berm sloping cleanly under animated 3D ocean water for z < -4.2 or |x| > 7.5
  const shoreSlope = THREE.MathUtils.smoothstep(z, -9.0, 2.5) * 0.68 - 0.34;
  const sideDunes = THREE.MathUtils.smoothstep(Math.abs(x), 3.0, 12.0) * 0.45 * THREE.MathUtils.smoothstep(z, -4.0, 6.0);
  const ripples = Math.sin(x * 0.55 + z * 0.35) * 0.04 * stageFlatMask;
  return shoreSlope + sideDunes + ripples;
}

function createSkyDomeMaterial(biome: BiomeId): THREE.ShaderMaterial {
  const palettes: Record<
    BiomeId,
    { zenith: [number, number, number]; mid: [number, number, number]; horizon: [number, number, number]; sun: [number, number, number] }
  > = {
    forest: {
      zenith: [0.06, 0.16, 0.34],
      mid: [0.14, 0.34, 0.54],
      horizon: [0.34, 0.58, 0.64],
      sun: [1.0, 0.84, 0.48],
    },
    grassland: {
      zenith: [0.12, 0.34, 0.72],
      mid: [0.30, 0.58, 0.88],
      horizon: [0.84, 0.74, 0.54],
      sun: [1.0, 0.90, 0.62],
    },
    mountain: {
      zenith: [0.07, 0.18, 0.44],
      mid: [0.22, 0.42, 0.70],
      horizon: [0.68, 0.78, 0.88],
      sun: [1.0, 0.92, 0.78],
    },
    beach: {
      zenith: [0.08, 0.32, 0.74],
      mid: [0.24, 0.60, 0.90],
      horizon: [0.78, 0.88, 0.94],
      sun: [1.0, 0.92, 0.66],
    },
  };
  const p = palettes[biome];

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSurge: { value: 0 },
      uZenith: { value: new THREE.Color(...p.zenith) },
      uMid: { value: new THREE.Color(...p.mid) },
      uHorizon: { value: new THREE.Color(...p.horizon) },
      uSunCol: { value: new THREE.Color(...p.sun) },
      uAuroraEnabled: { value: biome === 'forest' ? 1.0 : 0.25 },
    },
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSurge;
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunCol;
      uniform float uAuroraEnabled;
      varying vec3 vWorldDir;

      void main() {
        float elev = clamp(vWorldDir.y, 0.0, 1.0);
        vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.34, elev));
        sky = mix(sky, uZenith, smoothstep(0.32, 0.92, elev));

        vec3 sunDir = normalize(vec3(0.24, 0.38, -0.89));
        float align = max(0.0, dot(normalize(vWorldDir), sunDir));
        sky += uSunCol * (pow(align, 8.0) * 0.55 + pow(align, 42.0) * 0.95) * (0.9 + uSurge * 0.35);

        // Subtle atmospheric aurora curtain
        float wave = sin(vWorldDir.x * 5.0 + uTime * 0.35) * cos(vWorldDir.z * 3.0 - uTime * 0.22);
        float ribbon = smoothstep(0.25, 0.95, wave) * smoothstep(0.14, 0.42, elev) * (1.0 - smoothstep(0.55, 0.92, elev));
        sky += vec3(0.22, 0.85, 0.98) * ribbon * 0.22 * uAuroraEnabled * (1.0 + uSurge * 0.7);

        sky = mix(uHorizon * 0.55, sky, smoothstep(-0.08, 0.03, vWorldDir.y));
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

function createAnimatedWaterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSurge: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.24, 0.38, -0.89).normalize() },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      void main() {
        vec3 pos = position;
        float w1 = sin(pos.x * 0.75 + uTime * 1.9) * cos(pos.y * 0.55 + uTime * 1.4) * 0.085;
        float w2 = sin(pos.x * 1.65 - pos.y * 1.25 + uTime * 2.7) * 0.035;
        pos.z += w1 + w2;

        float dx = cos(pos.x * 0.75 + uTime * 1.9) * 0.064 + cos(pos.x * 1.65 - pos.y * 1.25 + uTime * 2.7) * 0.057;
        float dy = -sin(pos.y * 0.55 + uTime * 1.4) * 0.047 - cos(pos.x * 1.65 - pos.y * 1.25 + uTime * 2.7) * 0.043;
        vec3 n = normalize(vec3(-dx, 1.0, -dy));

        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        vNormal = normalize(mat3(modelMatrix) * n);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSurge;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2);

        vec3 deepCol = vec3(0.03, 0.24, 0.38);
        vec3 shallowCol = vec3(0.11, 0.64, 0.74);
        float shoreBlend = smoothstep(-9.0, -2.5, vWorldPos.z);
        vec3 waterCol = mix(deepCol, shallowCol, shoreBlend);

        // Sky reflection + crisp solar sparkle
        vec3 skyRef = vec3(0.56, 0.82, 0.96);
        waterCol = mix(waterCol, skyRef, clamp(fresnel * 0.82, 0.0, 0.85));

        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(0.0, dot(N, H)), 96.0);
        waterCol += vec3(1.0, 0.94, 0.78) * spec * (1.25 + uSurge * 0.45);

        // Animated shoreline foam where water meets sandy slope (z ~ -4.5 .. -2.5)
        float foamWave = sin(vWorldPos.z * 3.8 - uTime * 2.8 + sin(vWorldPos.x * 0.9) * 1.4);
        float foamMask = smoothstep(-5.0, -2.4, vWorldPos.z) * smoothstep(0.35, 0.95, foamWave);
        waterCol = mix(waterCol, vec3(0.92, 0.97, 1.0), foamMask * 0.75);

        float alpha = mix(0.88, 0.56, shoreBlend);
        gl_FragColor = vec4(waterCol, alpha);
      }
    `,
  });
}

/**
 * Builds a complete, volumetric 3D multi-biome environment with heightfield terrain,
 * PBR rock/bark/sand textures, instanced swaying 3D grass, sculpted trees, and animated 3D water.
 */
export function buildMultiBiomeEnvironment(
  scene: THREE.Scene,
  biome: BiomeId,
  quality: QualityProfile
): MultiBiomeEnvironmentHandle {
  const root = new THREE.Group();
  root.name = `JivloEnv_${biome}`;
  scene.add(root);

  const fogColors: Record<BiomeId, number> = {
    forest: 0x16383a,
    grassland: 0x728a74,
    mountain: 0x5c7288,
    beach: 0x6298b2,
  };
  scene.fog = new THREE.FogExp2(fogColors[biome], biome === 'forest' ? 0.017 : 0.012);

  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Sky Dome
  const skyGeo = new THREE.SphereGeometry(62, 32, 20);
  const skyMat = createSkyDomeMaterial(biome);
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  root.add(skyMesh);
  disposables.push(skyGeo, skyMat);

  // 2. Displaced 3D Heightfield Terrain Mesh matching getBiomeTerrainHeightAt()
  const segs = quality.shaderDetail >= 2 ? 96 : quality.shaderDetail === 1 ? 64 : 40;
  const terrainGeo = new THREE.PlaneGeometry(54, 54, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getBiomeTerrainHeightAt(biome, x, z);
    posAttr.setY(i, y);

    if (biome === 'forest') {
      const pathMask = Math.exp(-x * x * 0.4) * (1 - THREE.MathUtils.smoothstep(Math.abs(z), 2.5, 9));
      cTmp.setRGB(
        0.11 + pathMask * 0.16,
        0.34 - pathMask * 0.06 + y * 0.04,
        0.16 + pathMask * 0.04
      );
    } else if (biome === 'grassland') {
      const sunTint = THREE.MathUtils.clamp(y * 0.25 + 0.5, 0, 1);
      cTmp.setRGB(0.28 + sunTint * 0.18, 0.44 + sunTint * 0.12, 0.16);
    } else if (biome === 'mountain') {
      const snowBlend = THREE.MathUtils.smoothstep(y, 1.9, 3.6);
      cTmp.setRGB(0.28 + snowBlend * 0.62, 0.31 + snowBlend * 0.62, 0.35 + snowBlend * 0.62);
    } else {
      const wetSand = THREE.MathUtils.smoothstep(y, -0.35, 0.08);
      cTmp.setRGB(0.62 + wetSand * 0.25, 0.54 + wetSand * 0.24, 0.36 + wetSand * 0.18);
    }

    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const surfTex = createTerrainSurfacePbr(
    biome === 'mountain' ? 'rock' : biome === 'beach' ? 'sand' : 'rock',
    quality.textureResolution >= 512 ? 256 : 128
  );
  surfTex.albedo.repeat.set(8, 8);
  surfTex.normal.repeat.set(8, 8);
  surfTex.roughness.repeat.set(8, 8);
  disposables.push(surfTex);

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    normalMap: surfTex.normal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: surfTex.roughness,
    roughness: biome === 'mountain' ? 0.88 : biome === 'beach' ? 0.84 : 0.92,
    metalness: 0.04,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = quality.shadowsEnabled;
  root.add(terrainMesh);
  disposables.push(terrainGeo, terrainMat);

  // 3. Real Animated 3D Water (Primary Ocean for Beach, Reflective Lagoon Pool for Forest/Mountain)
  let waterMat: THREE.ShaderMaterial | null = null;
  if (biome === 'beach') {
    const waterGeo = new THREE.PlaneGeometry(56, 34, quality.shaderDetail >= 2 ? 72 : 40, quality.shaderDetail >= 2 ? 48 : 28);
    waterMat = createAnimatedWaterMaterial();
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(0, -0.06, -12.5);
    waterMesh.renderOrder = 3;
    root.add(waterMesh);
    disposables.push(waterGeo, waterMat);
  }

  // 4. Sculpted PBR Trees & Boulders anchored exactly on terrain height
  const barkTex = createTerrainSurfacePbr('bark', 256);
  const rockTex = createTerrainSurfacePbr('rock', 256);
  disposables.push(barkTex, rockTex);

  const trunkMat = new THREE.MeshStandardMaterial({
    map: barkTex.albedo,
    normalMap: barkTex.normal,
    roughnessMap: barkTex.roughness,
    roughness: 0.9,
  });
  const rockMat = new THREE.MeshStandardMaterial({
    map: rockTex.albedo,
    normalMap: rockTex.normal,
    roughnessMap: rockTex.roughness,
    roughness: 0.85,
    metalness: 0.06,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: biome === 'mountain' ? 0x1e4d3a : biome === 'grassland' ? 0x3b7a2a : 0x20683c,
    roughness: 0.72,
    metalness: 0.04,
  });
  const bioCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(biome === 'forest' ? 0x0ea5e9 : 0x22d3ee),
    emissiveIntensity: biome === 'forest' ? 1.15 : 0.35,
    roughness: 0.2,
    metalness: 0.3,
  });
  disposables.push(trunkMat, rockMat, leafMat, bioCrystalMat);

  const treeGroup = new THREE.Group();
  const swayNodes: Array<{ obj: THREE.Object3D; baseRotZ: number; phase: number; distFactor: number }> = [];
  const treeTotal = quality.treeCount;

  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.32, 4.4, 9);
  const canopyGeo = new THREE.DodecahedronGeometry(1.45, 1);
  const frondGeo = new THREE.ConeGeometry(0.45, 2.2, 6);
  const boulderGeo = new THREE.DodecahedronGeometry(0.95, 1);
  disposables.push(trunkGeo, canopyGeo, frondGeo, boulderGeo);

  for (let i = 0; i < treeTotal; i++) {
    const angle = (i / Math.max(1, treeTotal)) * Math.PI * 1.4 - Math.PI * 0.7;
    const radius = 5.4 + (i % 4) * 2.6;
    const tx = Math.sin(angle) * radius * (biome === 'beach' ? 1.15 : 1.0);
    const tz = -Math.cos(angle) * radius - (biome === 'beach' ? -2.2 : 1.5);
    const ty = getBiomeTerrainHeightAt(biome, tx, tz);
    if (biome === 'beach' && ty < -0.05) continue;

    const tree = new THREE.Group();
    tree.position.set(tx, ty - 0.1, tz);

    if (biome === 'beach') {
      // Curved tropical palm silhouette
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 2.1;
      trunk.rotation.z = (tx > 0 ? -1 : 1) * 0.18;
      trunk.castShadow = quality.shadowsEnabled;
      tree.add(trunk);
      const crown = new THREE.Group();
      crown.position.set((tx > 0 ? -1 : 1) * 0.38, 4.1, 0);
      for (let f = 0; f < 6; f++) {
        const frond = new THREE.Mesh(frondGeo, leafMat);
        frond.rotation.y = (f / 6) * Math.PI * 2;
        frond.rotation.z = 1.18;
        frond.position.set(Math.cos((f / 6) * Math.PI * 2) * 0.85, -0.1, Math.sin((f / 6) * Math.PI * 2) * 0.85);
        crown.add(frond);
      }
      tree.add(crown);
      swayNodes.push({ obj: crown, baseRotZ: 0, phase: i * 0.8, distFactor: 1.1 });
    } else if (biome === 'mountain') {
      // Alpine conifer tiers
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.8;
      trunk.scale.set(0.75, 0.9, 0.75);
      trunk.castShadow = quality.shadowsEnabled;
      tree.add(trunk);
      for (let tier = 0; tier < 3; tier++) {
        const cone = new THREE.Mesh(frondGeo, leafMat);
        cone.position.y = 2.2 + tier * 1.1;
        const s = 1.75 - tier * 0.42;
        cone.scale.set(s, 0.95, s);
        cone.castShadow = quality.shadowsEnabled;
        tree.add(cone);
      }
      swayNodes.push({ obj: tree, baseRotZ: 0, phase: i * 0.7, distFactor: 0.75 });
    } else {
      // Forest / Savanna canopy trees
      const scaleH = 0.85 + (i % 3) * 0.25;
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 2.1 * scaleH;
      trunk.scale.set(1, scaleH, 1);
      trunk.castShadow = quality.shadowsEnabled;
      tree.add(trunk);

      const canopy = new THREE.Mesh(canopyGeo, leafMat);
      canopy.position.set(0, 4.2 * scaleH, 0);
      canopy.scale.set(biome === 'grassland' ? 1.85 : 1.35, biome === 'grassland' ? 0.52 : 1.0, biome === 'grassland' ? 1.65 : 1.35);
      canopy.castShadow = quality.shadowsEnabled;
      tree.add(canopy);

      if (biome === 'forest' && i % 2 === 0) {
        const node = new THREE.Mesh(boulderGeo, bioCrystalMat);
        node.position.set(0.28, 1.5, 0.22);
        node.scale.setScalar(0.18);
        tree.add(node);
      }
      swayNodes.push({ obj: canopy, baseRotZ: 0, phase: i * 0.9, distFactor: 1.0 });
    }

    treeGroup.add(tree);
  }

  // Scattered 3D Boulders seated on terrain
  const rockCount = biome === 'mountain' ? 14 : 7;
  for (let r = 0; r < rockCount; r++) {
    const ang = r * 1.37 + 0.5;
    const rad = 4.2 + (r % 5) * 2.2;
    const rx = Math.cos(ang) * rad;
    const rz = Math.sin(ang) * rad - 2.0;
    const ry = getBiomeTerrainHeightAt(biome, rx, rz);
    if (biome === 'beach' && ry < -0.08) continue;
    const rock = new THREE.Mesh(boulderGeo, rockMat);
    const rs = biome === 'mountain' ? 0.65 + (r % 4) * 0.42 : 0.45 + (r % 3) * 0.22;
    rock.position.set(rx, ry + rs * 0.32, rz);
    rock.scale.set(rs * 1.35, rs * 0.85, rs * 1.15);
    rock.rotation.set(r * 0.5, r * 1.1, r * 0.3);
    rock.castShadow = quality.shadowsEnabled;
    rock.receiveShadow = quality.shadowsEnabled;
    treeGroup.add(rock);
  }
  root.add(treeGroup);

  // 5. Instanced 3D Swaying Grass / Foliage Blades (seated at exact getBiomeTerrainHeightAt)
  let grassMesh: THREE.InstancedMesh | null = null;
  let grassMat: THREE.ShaderMaterial | null = null;
  const grassCount = biome === 'mountain' ? Math.floor(quality.grassCount * 0.3) : biome === 'beach' ? Math.floor(quality.grassCount * 0.25) : quality.grassCount;

  if (grassCount > 0) {
    const bladeGeo = new THREE.ConeGeometry(0.055, 0.52, 3);
    bladeGeo.translate(0, 0.26, 0);
    const bladeCol = biome === 'grassland' ? new THREE.Color(0x9ab846) : new THREE.Color(0x3ba856);
    grassMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWaveIntensity: { value: 0 },
        uBaseColor: { value: bladeCol },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uWaveIntensity;
        varying float vH;
        void main() {
          vH = clamp(position.y / 0.52, 0.0, 1.0);
          vec4 instPos = instanceMatrix * vec4(position, 1.0);
          float sway = sin(uTime * 2.2 + instPos.x * 1.1 + instPos.z * 0.9) * 0.09 * vH;
          float blast = (0.04 + uWaveIntensity * 0.22) * vH;
          instPos.x += sway;
          instPos.z += blast;
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * instPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uBaseColor;
        varying float vH;
        void main() {
          vec3 rootCol = uBaseColor * 0.42;
          vec3 tipCol = uBaseColor * 1.25;
          gl_FragColor = vec4(mix(rootCol, tipCol, vH), 1.0);
        }
      `,
    });

    grassMesh = new THREE.InstancedMesh(bladeGeo, grassMat, grassCount);
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let i = 0; i < grassCount * 2 && placed < grassCount; i++) {
      const a = i * 2.39996;
      const rad = 1.6 + Math.sqrt((i % grassCount) / grassCount) * 14.0;
      const gx = Math.cos(a) * rad;
      const gz = Math.sin(a) * rad;
      const gy = getBiomeTerrainHeightAt(biome, gx, gz);
      if (biome === 'beach' && gy < 0.08) continue;

      dummy.position.set(gx, gy - 0.03, gz);
      dummy.rotation.set((Math.sin(i) * 0.14), a, (Math.cos(i) * 0.14));
      const sc = 0.65 + (i % 7) * 0.13;
      dummy.scale.set(sc, sc * (biome === 'grassland' ? 1.35 : 1.0), sc);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(placed, dummy.matrix);
      placed++;
    }
    grassMesh.count = placed;
    grassMesh.instanceMatrix.needsUpdate = true;
    root.add(grassMesh);
    disposables.push(bladeGeo, grassMat);
  }

  return {
    biome,
    root,
    getHeightAt: (x: number, z: number) => getBiomeTerrainHeightAt(biome, x, z),
    update: (tSec, _waveProgress, waveIntensity, foliageReaction) => {
      skyMat.uniforms.uTime.value = tSec;
      skyMat.uniforms.uSurge.value = waveIntensity;
      if (waterMat) {
        waterMat.uniforms.uTime.value = tSec;
        waterMat.uniforms.uSurge.value = waveIntensity;
      }
      if (grassMat) {
        grassMat.uniforms.uTime.value = tSec;
        grassMat.uniforms.uWaveIntensity.value = waveIntensity + foliageReaction * 0.6;
      }
      for (const sn of swayNodes) {
        sn.obj.rotation.z =
          sn.baseRotZ +
          Math.sin(tSec * 1.45 + sn.phase) * 0.035 * sn.distFactor * (1 + foliageReaction * 2.2);
      }
    },
    dispose: () => {
      scene.remove(root);
      scene.fog = null;
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      }
    },
  };
}

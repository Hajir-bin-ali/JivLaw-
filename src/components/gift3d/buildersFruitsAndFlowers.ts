import * as THREE from 'three';
import {
  clamp01,
  createHeartGeometry,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  getPineappleTexture,
  getStrawberryTexture,
  getWatermelonTexture,
  type BuiltGift3DScene,
} from './giftMaterials';

export function buildFruitOrFlower3D(giftCode: string, category: string): BuiltGift3DScene | null {
  const code = giftCode.toLowerCase();

  // 1. STRAWBERRY: Tapered berry with dimple texture + green calyx -> spins + radiates floating 3D heart crystals!
  if (code.includes('strawberry') || code.includes('photon_berry')) {
    const root = new THREE.Group();
    const berryPts = [
      new THREE.Vector2(0.01, -0.95),
      new THREE.Vector2(0.32, -0.68),
      new THREE.Vector2(0.68, -0.22),
      new THREE.Vector2(0.84, 0.25),
      new THREE.Vector2(0.7, 0.66),
      new THREE.Vector2(0.32, 0.85),
      new THREE.Vector2(0.01, 0.88),
    ];
    const berry = new THREE.Mesh(
      new THREE.LatheGeometry(berryPts, 28),
      new THREE.MeshPhysicalMaterial({
        map: getStrawberryTexture(),
        roughness: 0.25,
        clearcoat: 0.85,
        emissive: 0x9f1239,
        emissiveIntensity: 0.22,
      })
    );
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 4), leafMat);
      sepal.position.set(Math.cos(a) * 0.28, 0.86, Math.sin(a) * 0.28);
      sepal.rotation.z = -Math.cos(a) * 1.1;
      sepal.rotation.x = Math.sin(a) * 1.1;
      root.add(sepal);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 10), leafMat);
    stem.position.y = 1.02;
    root.add(berry, stem);

    // 6 orbiting floating 3D crystal hearts around strawberry
    const hearts = new THREE.Group();
    const heartGeo = createHeartGeometry(0.42);
    const heartMat = new THREE.MeshPhysicalMaterial({
      color: 0xf472b6,
      emissive: 0xec4899,
      emissiveIntensity: 0.55,
      roughness: 0.12,
      clearcoat: 1,
    });
    for (let h = 0; h < 6; h++) {
      const hm = new THREE.Mesh(heartGeo, heartMat);
      const a = (h / 6) * Math.PI * 2;
      hm.position.set(Math.cos(a) * 1.32, -0.2 + (h % 3) * 0.4, Math.sin(a) * 1.32);
      hm.rotation.y = -a;
      hearts.add(hm);
    }
    root.add(hearts);

    let burstDone = false;
    return {
      root,
      update: ({ p, tSec, triggerBurst }) => {
        const s = easeOutBack(clamp01(p / 0.25));
        root.scale.setScalar(Math.max(0.01, s));
        berry.rotation.y = tSec * 2.1;
        hearts.rotation.y = -tSec * 1.6;
        hearts.children.forEach((hc, idx) => {
          const lift = (tSec * 0.65 + idx * 0.2) % 1.4;
          hc.position.y = -0.35 + lift;
          hc.scale.setScalar(0.75 + Math.sin(tSec * 5 + idx) * 0.2);
        });
        if (!burstDone && p >= 0.44) {
          burstDone = true;
          triggerBurst(0xf472b6, 'heart', 36);
        }
      },
    };
  }

  // 2. WATERMELON: Two sculpted hemispheres with emerald striped rind + ruby flesh that SPLIT OPEN IN TWO + light burst!
  if (code.includes('watermelon') || code.includes('melon')) {
    const root = new THREE.Group();
    const rindMat = new THREE.MeshPhysicalMaterial({ map: getWatermelonTexture(), roughness: 0.28, clearcoat: 0.75 });
    const fleshMat = new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      clearcoat: 0.6,
    });
    const seedMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });

    const makeHalf = (side: -1 | 1) => {
      const half = new THREE.Group();
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.98, 24, 18, side === -1 ? Math.PI * 0.5 : -Math.PI * 0.5, Math.PI),
        rindMat
      );
      shell.scale.set(1, 1.12, 1);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), fleshMat);
      face.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      face.scale.set(1, 1.12, 1);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const seed = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), seedMat);
        seed.position.set(side * 0.02, Math.sin(a) * 0.52, Math.cos(a) * 0.45);
        half.add(seed);
      }
      half.add(shell, face);
      return half;
    };

    const leftHalf = makeHalf(-1);
    const rightHalf = makeHalf(1);
    const coreGlow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 1),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf472b6, emissiveIntensity: 1.5 })
    );
    root.add(leftHalf, rightHalf, coreGlow);

    let burstDone = false;
    return {
      root,
      update: ({ p, tSec, triggerBurst }) => {
        root.scale.setScalar(Math.max(0.01, easeOutBack(clamp01(p / 0.22))));
        const split = easeOutBack(clamp01((p - 0.34) / 0.28));
        leftHalf.position.x = -split * 0.62;
        leftHalf.rotation.z = split * 0.38;
        rightHalf.position.x = split * 0.62;
        rightHalf.rotation.z = -split * 0.38;
        coreGlow.scale.setScalar(0.2 + split * 1.15);
        coreGlow.rotation.y = tSec * 4;
        root.rotation.y = tSec * 1.1;
        if (!burstDone && p >= 0.38) {
          burstDone = true;
          triggerBurst(0xf43f5e, 'spark', 42);
        }
      },
    };
  }

  // 3. PINEAPPLE: Textured oval golden fruit + 10 articulated crown leaves that spin and OPEN OUTWARD!
  if (code.includes('pineapple')) {
    const root = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 24, 18),
      new THREE.MeshStandardMaterial({ map: getPineappleTexture(), roughness: 0.42 })
    );
    body.scale.set(1, 1.32, 1);
    body.position.y = -0.25;
    root.add(body);

    const crownGroup = new THREE.Group();
    crownGroup.position.y = 0.72;
    const leafMat = new THREE.MeshPhysicalMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 0.2,
      roughness: 0.35,
      side: THREE.DoubleSide,
    });
    const leaves: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const leafGeo = new THREE.ConeGeometry(0.16, 0.95, 5);
      leafGeo.translate(0, 0.48, 0);
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const ang = (i / 10) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.y = ang;
      pivot.add(leaf);
      crownGroup.add(pivot);
      leaves.push(leaf);
    }
    root.add(crownGroup);

    let burstDone = false;
    return {
      root,
      update: ({ p, tSec, triggerBurst }) => {
        root.scale.setScalar(Math.max(0.01, easeOutBack(clamp01(p / 0.24))));
        root.rotation.y = tSec * 2.2;
        const openT = easeInOutCubic(clamp01((p - 0.25) / 0.45));
        leaves.forEach((lf, idx) => {
          lf.rotation.x = 0.18 + openT * (idx % 2 === 0 ? 0.72 : 0.45);
        });
        if (!burstDone && p >= 0.48) {
          burstDone = true;
          triggerBurst(0xfde047, 'star', 34);
        }
      },
    };
  }

  // 4. OTHER FRUITS (Mango, Peach, Apple, Orange, Cherry, Grapes, Durian, Dragon Fruit)
  if (category === 'Futuristic Fruits') {
    const root = new THREE.Group();

    if (code.includes('cherry')) {
      const cherryMat = new THREE.MeshPhysicalMaterial({ color: 0xe11d48, roughness: 0.12, clearcoat: 1 });
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), cherryMat);
      c1.position.set(-0.46, -0.35, 0);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), cherryMat);
      c2.position.set(0.46, -0.45, 0.12);
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.46, 0.05, 0),
        new THREE.Vector3(0, 0.98, 0),
        new THREE.Vector3(0.46, -0.05, 0.12),
      ]);
      const stems = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 20, 0.045, 8, false), stemMat);
      root.add(c1, c2, stems);
    } else if (code.includes('grape')) {
      const grapeMat = new THREE.MeshPhysicalMaterial({
        color: 0xa855f7,
        emissive: 0x7e22ce,
        emissiveIntensity: 0.28,
        roughness: 0.15,
        clearcoat: 1,
        iridescence: 0.8,
      });
      const coords: [number, number, number][] = [
        [-0.38, 0.45, 0], [0.38, 0.45, 0], [0, 0.45, 0.32],
        [-0.44, 0.05, 0.15], [0.44, 0.05, 0.15], [0, 0.05, -0.25], [0, 0.05, 0.35],
        [-0.22, -0.35, 0.1], [0.22, -0.35, 0.1], [0, -0.72, 0],
      ];
      for (const [x, y, z] of coords) {
        const g = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), grapeMat);
        g.position.set(x, y, z);
        root.add(g);
      }
    } else if (code.includes('dragon')) {
      const fruitMat = new THREE.MeshPhysicalMaterial({
        color: code.includes('blue') ? 0x06b6d4 : 0xec4899,
        emissive: code.includes('blue') ? 0x0284c7 : 0xbe185d,
        emissiveIntensity: 0.38,
        roughness: 0.2,
        clearcoat: 0.9,
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 22, 16), fruitMat);
      body.scale.set(0.95, 1.25, 0.95);
      root.add(body);
      const wingMat = new THREE.MeshPhysicalMaterial({
        color: 0x67e8f9,
        emissive: 0xa855f7,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      });
      for (const s of [-1, 1] as const) {
        const w = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.45, 4), wingMat);
        w.position.set(s * 0.98, 0.22, 0);
        w.rotation.z = -s * 1.15;
        root.add(w);
      }
    } else {
      // Mango / Orange / Golden Apple / Peach / Fig / Ambrosia sculpted profile
      const fruitColor = code.includes('apple')
        ? 0xfbbf24
        : code.includes('orange') || code.includes('mango')
        ? 0xf97316
        : code.includes('peach')
        ? 0xfb7185
        : 0x38bdf8;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.84, 24, 18),
        new THREE.MeshPhysicalMaterial({
          color: fruitColor,
          emissive: fruitColor,
          emissiveIntensity: 0.22,
          roughness: 0.18,
          clearcoat: 0.95,
          iridescence: 0.55,
        })
      );
      if (code.includes('mango')) orb.scale.set(0.85, 1.22, 0.85);
      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.55, 5),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 })
      );
      leaf.position.set(0.28, 0.96, 0);
      leaf.rotation.z = -0.85;
      root.add(orb, leaf);
    }

    let burstDone = false;
    return {
      root,
      update: ({ p, tSec, triggerBurst }) => {
        root.scale.setScalar(Math.max(0.01, easeOutBack(clamp01(p / 0.24))));
        root.rotation.y = tSec * 1.85;
        root.position.y = Math.sin(tSec * 3) * 0.1;
        if (!burstDone && p >= 0.48) {
          burstDone = true;
          triggerBurst(0xfde047, 'star', 30);
        }
      },
    };
  }

  // 5. FLOWERS & NATURE: Rose/Lotus/Tulip/Sunflower/Orchid growing from tight bud -> full bloom, or Magic Tree!
  if (category === 'Futuristic Flowers') {
    const root = new THREE.Group();
    const isTree = code.includes('tree') || code.includes('bonsai') || code.includes('garden');

    if (isTree) {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.28, 1.45, 14),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.25, roughness: 0.45 })
      );
      trunk.position.y = -0.38;
      root.add(trunk);

      const canopyColor = code.includes('sakura') ? 0xf9a8d4 : 0x38bdf8;
      const canopy = new THREE.Group();
      canopy.position.y = 0.52;
      const blobPositions: [number, number, number, number][] = [
        [0, 0.25, 0, 0.65],
        [-0.48, 0.02, 0.18, 0.48],
        [0.48, 0.05, -0.14, 0.5],
        [0, -0.05, 0.42, 0.44],
      ];
      for (const [x, y, z, r] of blobPositions) {
        const cl = new THREE.Mesh(
          new THREE.IcosahedronGeometry(r, 1),
          new THREE.MeshPhysicalMaterial({
            color: canopyColor,
            emissive: 0xa855f7,
            emissiveIntensity: 0.35,
            roughness: 0.2,
            clearcoat: 0.9,
          })
        );
        cl.position.set(x, y, z);
        canopy.add(cl);
      }
      root.add(canopy);

      let burstDone = false;
      return {
        root,
        update: ({ p, tSec, triggerBurst }) => {
          const growT = easeOutCubic(clamp01(p / 0.35));
          const bloomT = easeOutBack(clamp01((p - 0.25) / 0.34));
          trunk.scale.set(1, Math.max(0.05, growT), 1);
          canopy.scale.setScalar(Math.max(0.01, bloomT));
          root.rotation.y = tSec * 0.95;
          if (!burstDone && p >= 0.52) {
            burstDone = true;
            triggerBurst(canopyColor, 'star', 34);
          }
        },
      };
    }

    // FLOWER (Rose, Tulip, Sunflower, Orchid, Lotus, Nebula Flower, Quantum Bloom):
    // Green stem + leaves + 12 cupped petals that genuinely unfold from closed bud -> radiant bloom!
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 12), stemMat);
    stem.position.y = -0.65;
    const l1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 5), stemMat);
    l1.position.set(-0.24, -0.58, 0);
    l1.rotation.z = 1.05;
    const l2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 5), stemMat);
    l2.position.set(0.24, -0.42, 0);
    l2.rotation.z = -1.05;
    root.add(stem, l1, l2);

    const petalColor = code.includes('sunflower')
      ? 0xfacc15
      : code.includes('tulip') || code.includes('nebula') || code.includes('orchid')
      ? 0xc084fc
      : code.includes('lotus') || code.includes('quantum') || code.includes('lily')
      ? 0x38bdf8
      : 0xf43f5e; // classic Rose crimson/pink

    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.32, 0.25, 0.38, 0.72, 0, 0.92);
    petalShape.bezierCurveTo(-0.38, 0.72, -0.32, 0.25, 0, 0);
    const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.05;
    const petalPivots: { pivot: THREE.Group; maxTilt: number }[] = [];

    const tiers = [
      { count: 6, r: 0.14, maxTilt: 0.45, scale: 0.72 },
      { count: 8, r: 0.22, maxTilt: 0.98, scale: 0.95 },
    ];
    for (let t = 0; t < tiers.length; t++) {
      const tier = tiers[t];
      const mat = new THREE.MeshPhysicalMaterial({
        color: t === 0 ? petalColor : 0xf472b6,
        emissive: petalColor,
        emissiveIntensity: 0.28,
        roughness: 0.2,
        clearcoat: 0.9,
        iridescence: 0.7,
        side: THREE.DoubleSide,
      });
      for (let i = 0; i < tier.count; i++) {
        const ring = new THREE.Group();
        ring.rotation.y = (i / tier.count) * Math.PI * 2 + t * 0.4;
        const pivot = new THREE.Group();
        pivot.position.z = tier.r;
        const pm = new THREE.Mesh(petalGeo, mat);
        pm.scale.setScalar(tier.scale);
        pivot.add(pm);
        ring.add(pivot);
        headGroup.add(ring);
        petalPivots.push({ pivot, maxTilt: tier.maxTilt });
      }
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.2 })
    );
    core.position.y = 0.22;
    headGroup.add(core);
    root.add(headGroup);

    let burstDone = false;
    return {
      root,
      update: ({ p, tSec, triggerBurst }) => {
        const grow = easeOutCubic(clamp01(p / 0.28));
        const bloom = easeInOutCubic(clamp01((p - 0.16) / 0.44));
        root.scale.setScalar(Math.max(0.05, 0.35 + grow * 0.75));
        for (const item of petalPivots) {
          item.pivot.rotation.x = 0.12 + bloom * item.maxTilt;
        }
        root.rotation.y = tSec * 1.15;
        root.rotation.x = 0.24;
        if (!burstDone && p >= 0.52) {
          burstDone = true;
          triggerBurst(petalColor, 'heart', 32);
        }
      },
    };
  }

  return null;
}

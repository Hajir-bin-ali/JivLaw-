import * as THREE from 'three';
import {
  clamp01,
  createCrystalStarGeometry,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  getPlanetTexture,
  type BuiltGift3DScene,
} from './giftMaterials';

export function buildAnimalsCosmicLuxury3D(giftCode: string, category: string): BuiltGift3DScene | null {
  const code = giftCode.toLowerCase();

  // 1. ANIMALS
  if (category === 'Animals') {
    const root = new THREE.Group();

    // A. BUTTERFLY: Sculpted iridescent 4-wing butterfly flapping rapidly & flying across the LIVE stage!
    if (code.includes('butterfly')) {
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.11, 0.85, 8, 12),
        new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.5, clearcoat: 1 })
      );
      body.rotation.x = Math.PI / 2;
      root.add(body);

      const upperShape = new THREE.Shape();
      upperShape.moveTo(0, 0);
      upperShape.bezierCurveTo(0.45, 0.85, 1.35, 0.95, 1.45, 0.25);
      upperShape.bezierCurveTo(1.38, -0.15, 0.65, -0.25, 0, -0.12);
      const wingGeo = new THREE.ExtrudeGeometry(upperShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });
      const wingMat = new THREE.MeshPhysicalMaterial({
        color: code.includes('crystal') ? 0x38bdf8 : 0xf472b6,
        emissive: 0xa855f7,
        emissiveIntensity: 0.42,
        roughness: 0.15,
        iridescence: 1.0,
        transparent: true,
        opacity: 0.9,
      });

      const leftWing = new THREE.Group();
      const lwMesh = new THREE.Mesh(wingGeo, wingMat);
      lwMesh.rotation.x = Math.PI / 2;
      lwMesh.scale.x = -1;
      leftWing.add(lwMesh);

      const rightWing = new THREE.Group();
      const rwMesh = new THREE.Mesh(wingGeo, wingMat);
      rwMesh.rotation.x = Math.PI / 2;
      rightWing.add(rwMesh);

      root.add(leftWing, rightWing);
      let burstDone = false;
      return {
        root,
        update: ({ p, tSec, aspect, triggerBurst }) => {
          const flyT = easeInOutCubic(p);
          const spanX = Math.max(1.8, aspect * 2.2);
          root.position.x = -spanX + flyT * spanX * 2;
          root.position.y = Math.sin(flyT * Math.PI * 3) * 0.55;
          root.position.z = Math.sin(flyT * Math.PI) * 0.6;
          root.rotation.y = Math.PI * 0.35;
          root.rotation.x = 0.35;
          const flap = Math.sin(tSec * 16) * 0.85;
          leftWing.rotation.z = -flap;
          rightWing.rotation.z = flap;
          if (!burstDone && p >= 0.45) {
            burstDone = true;
            triggerBurst(0xf472b6, 'star', 34);
          }
        },
      };
    }

    // B. DOLPHIN / WHALE / SWAN: Sculpted aquatic creature leaping through glowing 3D hologram water wave ring!
    if (code.includes('dolphin') || code.includes('whale') || code.includes('swan')) {
      const stage = new THREE.Group();
      const ringWave = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.08, 12, 36),
        new THREE.MeshPhysicalMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.8, clearcoat: 1 })
      );
      ringWave.rotation.x = Math.PI / 2.3;
      ringWave.position.y = -0.35;
      stage.add(ringWave);

      const swimmer = new THREE.Group();
      const aquaColor = code.includes('swan') ? 0xf8fafc : code.includes('whale') ? 0x6366f1 : 0x38bdf8;
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: aquaColor,
        emissive: 0x0284c7,
        emissiveIntensity: 0.32,
        roughness: 0.14,
        clearcoat: 1,
        iridescence: 0.7,
      });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.15, 10, 18), bodyMat);
      body.rotation.z = Math.PI / 2;
      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 12), bodyMat);
      snout.rotation.z = -Math.PI / 2;
      snout.position.x = 0.88;
      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 4), bodyMat);
      dorsal.position.set(0.05, 0.38, 0);
      dorsal.rotation.z = 0.35;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.68), bodyMat);
      tail.position.set(-0.84, 0, 0);
      swimmer.add(body, snout, dorsal, tail);
      stage.add(swimmer);

      let burstDone = false;
      return {
        root: stage,
        update: ({ p, tSec, triggerBurst }) => {
          const arcT = easeInOutCubic(p);
          swimmer.position.x = -1.6 + arcT * 3.2;
          swimmer.position.y = -0.55 + Math.sin(arcT * Math.PI) * 1.45;
          swimmer.rotation.z = Math.cos(arcT * Math.PI) * 0.75;
          ringWave.scale.setScalar(0.85 + Math.sin(tSec * 4) * 0.12);
          if (!burstDone && p >= 0.45) {
            burstDone = true;
            triggerBurst(0x38bdf8, 'bubble', 38);
          }
        },
      };
    }

    // C. CAT / SHIBA / RABBIT / WOLF / LION / TIGER / UNICORN: Appears, walks forward, then sits & waves paw!
    const isCat = code.includes('cat') || code.includes('kitty') || code.includes('shiba') || code.includes('tiger') || code.includes('lion');
    const isRabbit = code.includes('rabbit') || code.includes('bunny');
    const isUnicorn = code.includes('unicorn') || code.includes('pegasus');

    const furColor = code.includes('tiger')
      ? 0xf97316
      : code.includes('lion')
      ? 0xf59e0b
      : isRabbit || isUnicorn
      ? 0xfce7f3
      : 0xa5f3fc;
    const furMat = new THREE.MeshPhysicalMaterial({
      color: furColor,
      emissive: 0xa855f7,
      emissiveIntensity: 0.22,
      roughness: 0.32,
      clearcoat: 0.75,
    });
    const accentMat = new THREE.MeshPhysicalMaterial({ color: 0xf472b6, roughness: 0.2, clearcoat: 0.9 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.62, 10, 16), furMat);
    torso.rotation.x = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 16), furMat);
    head.position.set(0, 0.44, 0.56);

    const earL = new THREE.Mesh(new THREE.ConeGeometry(isRabbit ? 0.12 : 0.16, isRabbit ? 0.65 : 0.34, 6), accentMat);
    earL.position.set(-0.24, isRabbit ? 0.95 : 0.82, 0.54);
    const earR = new THREE.Mesh(new THREE.ConeGeometry(isRabbit ? 0.12 : 0.16, isRabbit ? 0.65 : 0.34, 6), accentMat);
    earR.position.set(0.24, isRabbit ? 0.95 : 0.82, 0.54);

    if (isUnicorn) {
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.55, 8),
        new THREE.MeshPhysicalMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.6, metalness: 0.7 })
      );
      horn.position.set(0, 0.95, 0.66);
      horn.rotation.x = 0.25;
      root.add(horn);
    }

    const legFL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.52, 10), furMat);
    legFL.position.set(-0.24, -0.35, 0.35);
    const legFRGroup = new THREE.Group();
    legFRGroup.position.set(0.24, -0.1, 0.38);
    const legFR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.52, 10), furMat);
    legFR.position.y = -0.24;
    legFRGroup.add(legFR);

    const legBL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.52, 10), furMat);
    legBL.position.set(-0.24, -0.35, -0.35);
    const legBR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.52, 10), furMat);
    legBR.position.set(0.24, -0.35, -0.35);

    const tail = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, -0.5), new THREE.Vector3(0, 0.42, -0.85), new THREE.Vector3(0.2, 0.72, -0.78)]),
        16,
        0.08,
        8,
        false
      ),
      furMat
    );

    if (isCat || code.includes('bird') || code.includes('phoenix') || code.includes('eagle') || code.includes('dragon')) {
      // If eagle/phoenix/dragon/peacock -> add wide flapping wings!
      if (code.includes('phoenix') || code.includes('eagle') || code.includes('peacock') || code.includes('dragon')) {
        const wingMat = new THREE.MeshPhysicalMaterial({
          color: code.includes('phoenix') ? 0xf59e0b : 0x38bdf8,
          emissive: 0xa855f7,
          emissiveIntensity: 0.45,
          roughness: 0.2,
          side: THREE.DoubleSide,
        });
        const wL = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.65), wingMat);
        wL.position.set(-0.95, 0.25, 0);
        const wR = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.65), wingMat);
        wR.position.set(0.95, 0.25, 0);
        root.add(wL, wR);
      }
    }

    root.add(torso, head, earL, earR, legFL, legFRGroup, legBL, legBR, tail);

    let burstDone = false;
    return {
      root,
      update: ({ p, tSec, triggerBurst }) => {
        const walkT = clamp01(p / 0.42);
        root.scale.setScalar(Math.max(0.01, easeOutBack(clamp01(p / 0.2))));
        root.position.x = -1.2 + easeOutCubic(walkT) * 1.2;
        root.rotation.y = walkT < 1 ? Math.PI * 0.38 : Math.sin(tSec * 1.5) * 0.25;
        if (walkT < 1) {
          // Walking gait
          legFL.rotation.x = Math.sin(tSec * 14) * 0.45;
          legBR.rotation.x = Math.sin(tSec * 14) * 0.45;
          legFRGroup.rotation.x = -Math.sin(tSec * 14) * 0.45;
          legBL.rotation.x = -Math.sin(tSec * 14) * 0.45;
        } else {
          // Seated wave paw!
          legFL.rotation.x = 0;
          legBL.rotation.x = 0;
          legBR.rotation.x = 0;
          legFRGroup.rotation.x = -1.65;
          legFRGroup.rotation.z = Math.sin(tSec * 10) * 0.42;
        }
        if (!burstDone && p >= 0.48) {
          burstDone = true;
          triggerBurst(0xf472b6, 'heart', 30);
        }
      },
    };
  }

  // 2. AURORA & COSMIC (Stars curved flight + Planets/Saturn + Moon + Streaking Meteors)
  if (category === 'Aurora & Cosmic') {
    const root = new THREE.Group();

    if (code.includes('meteor') || code.includes('shooting_star') || code.includes('comet')) {
      const meteorGroup = new THREE.Group();
      const head = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45, 0),
        new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, emissive: 0x38bdf8, emissiveIntensity: 0.75, clearcoat: 1 })
      );
      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 2.2, 16),
        new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.75 })
      );
      tail.rotation.z = -Math.PI / 2;
      tail.position.x = 1.2;
      meteorGroup.add(head, tail);
      root.add(meteorGroup);

      let burstDone = false;
      return {
        root,
        update: ({ p, tSec, aspect, triggerBurst }) => {
          const streakT = easeInOutCubic(clamp01(p / 0.58));
          const spanX = Math.max(1.8, aspect * 2.1);
          meteorGroup.position.set(spanX - streakT * spanX * 2.1, 1.3 - streakT * 2.2, 0);
          meteorGroup.rotation.z = 0.52;
          head.rotation.y = tSec * 5;
          if (!burstDone && p >= 0.48) {
            burstDone = true;
            triggerBurst(0x38bdf8, 'star', 48);
          }
        },
      };
    }

    if (code.includes('planet') || code.includes('saturn') || code.includes('moon') || code.includes('nebula') || code.includes('galaxy') || code.includes('universe')) {
      const planetMat = new THREE.MeshPhysicalMaterial({
        map: getPlanetTexture(code.includes('saturn') ? 'saturn' : code.includes('nebula') ? 'nebula' : 'cosmic'),
        roughness: 0.25,
        clearcoat: 0.75,
      });
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.82, 28, 22), planetMat);
      if (code.includes('moon')) sphere.scale.set(0.88, 1.08, 0.55);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.12, 1.56, 36),
        new THREE.MeshPhysicalMaterial({
          color: 0xfde047,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      ring.rotation.x = Math.PI / 2.4;
      ring.rotation.y = 0.35;
      root.add(sphere, ring);

      let burstDone = false;
      return {
        root,
        update: ({ p, tSec, triggerBurst }) => {
          root.scale.setScalar(Math.max(0.01, easeOutBack(clamp01(p / 0.26))));
          sphere.rotation.y = tSec * 1.1;
          ring.rotation.z = tSec * 1.4;
          if (!burstDone && p >= 0.46) {
            burstDone = true;
            triggerBurst(0xa855f7, 'star', 38);
          }
        },
      };
    }

    // AURORA CRYSTAL STAR: Curved ascent from bottom -> 360° spin & scale -> burst + aurora rings
    const starGeo = createCrystalStarGeometry(0.95, 0.42, 0.38);
    const starMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0xa855f7,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.35,
      clearcoat: 1.0,
      iridescence: 1.0,
    });
    const star = new THREE.Mesh(starGeo, starMat);
    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.05, 12, 40),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.8 })
    );
    root.add(star, auraRing);

    let burstDone = false;
    return {
      root,
      update: ({ p, tSec, triggerBurst }) => {
        const ascentT = easeOutCubic(clamp01(p / 0.36));
        root.position.y = -2.2 + ascentT * 2.25;
        root.position.x = Math.sin(ascentT * Math.PI) * 0.72;
        const sc = 0.25 + easeOutBack(clamp01(p / 0.42)) * 0.95;
        root.scale.setScalar(sc);
        star.rotation.y = p * Math.PI * 4;
        star.rotation.x = Math.sin(tSec * 3) * 0.25;
        auraRing.rotation.x = tSec * 2.2;
        auraRing.rotation.y = tSec * 1.4;
        if (!burstDone && p >= 0.38) {
          burstDone = true;
          triggerBurst(0xfde047, 'star', 44);
        }
      },
    };
  }

  // 3. FUTURISTIC VEHICLES (Racing Cars / Yacht / Ships across screen; Rockets blasting vertically!)
  if (category === 'Futuristic Vehicles') {
    const root = new THREE.Group();
    const isRocket = code.includes('rocket') || code.includes('spaceship');

    if (isRocket) {
      const hull = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.44, 1.35, 22),
        new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.15, metalness: 0.65, clearcoat: 1 })
      );
      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.36, 0.62, 22),
        new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.2, clearcoat: 1 })
      );
      nose.position.y = 0.98;
      const finMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 });
      for (let i = 0; i < 4; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.08), finMat);
        const a = (i / 4) * Math.PI * 2;
        fin.position.set(Math.cos(a) * 0.42, -0.45, Math.sin(a) * 0.42);
        fin.rotation.y = -a;
        root.add(fin);
      }
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.9, 14),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf97316, emissiveIntensity: 1.5 })
      );
      flame.rotation.x = Math.PI;
      flame.position.y = -1.08;
      root.add(hull, nose, flame);

      let burstDone = false;
      return {
        root,
        update: ({ p, tSec, triggerBurst }) => {
          const launchT = easeInOutCubic(p);
          root.position.y = -2.1 + launchT * 4.4;
          root.rotation.y = tSec * 2.5;
          flame.scale.y = 0.8 + Math.sin(tSec * 24) * 0.35;
          if (!burstDone && p >= 0.42) {
            burstDone = true;
            triggerBurst(0xf97316, 'spark', 46);
          }
        },
      };
    }

    // Sports Car / Yacht / Motorcycle / Hoverboard cruising horizontally in 3D perspective
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.45, 1.05),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.3,
        metalness: 0.85,
        roughness: 0.14,
        clearcoat: 1,
      })
    );
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.38, 0.84),
      new THREE.MeshPhysicalMaterial({ color: 0xa855f7, roughness: 0.08, transparent: true, opacity: 0.78, clearcoat: 1 })
    );
    cabin.position.set(-0.1, 0.36, 0);
    const wheelMat = new THREE.MeshPhysicalMaterial({ color: 0xfde047, emissive: 0x22d3ee, emissiveIntensity: 0.75 });
    for (const wx of [-0.65, 0.65]) {
      for (const wz of [-0.54, 0.54]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 10, 20), wheelMat);
        wheel.position.set(wx, -0.22, wz);
        root.add(wheel);
      }
    }
    root.add(body, cabin);

    let burstDone = false;
    return {
      root,
      update: ({ p, aspect, triggerBurst }) => {
        const driveT = easeInOutCubic(p);
        const span = Math.max(2.0, aspect * 2.2);
        root.position.x = -span + driveT * span * 2;
        root.rotation.y = 0.25;
        root.rotation.x = 0.16;
        if (!burstDone && p >= 0.45) {
          burstDone = true;
          triggerBurst(0x22d3ee, 'spark', 36);
        }
      },
    };
  }

  // 4. LUXURY & JEWELRY, MUSIC & ENTERTAINMENT, FANTASY & MAGIC
  const root = new THREE.Group();
  const isCrown = code.includes('crown') || code.includes('tiara') || code.includes('throne');
  const isGuitarOrMusic = category === 'Music & Entertainment';
  const isCastleOrPortal = code.includes('castle') || code.includes('portal') || code.includes('citadel');

  if (isCrown) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.78, 0.45, 24, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.16, clearcoat: 1, side: THREE.DoubleSide })
    );
    root.add(band);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.58, 5),
        new THREE.MeshPhysicalMaterial({ color: 0xfde047, metalness: 0.9, roughness: 0.15 })
      );
      spire.position.set(Math.cos(a) * 0.84, 0.48, Math.sin(a) * 0.84);
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshPhysicalMaterial({ color: i % 2 === 0 ? 0xf43f5e : 0x38bdf8, emissive: 0xa855f7, emissiveIntensity: 0.5 })
      );
      gem.position.set(Math.cos(a) * 0.88, 0.1, Math.sin(a) * 0.88);
      root.add(spire, gem);
    }
  } else if (isGuitarOrMusic) {
    // 3D Sculpted Guitar / Headphones / Piano / Stage with pulsing equalizer bars
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, emissive: 0xa855f7, emissiveIntensity: 0.3, metalness: 0.7, roughness: 0.18, clearcoat: 1 })
    );
    body.scale.set(0.9, 1.15, 0.32);
    const neck = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.35, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.25 })
    );
    neck.position.y = 0.95;
    const eqGroup = new THREE.Group();
    for (let b = 0; b < 5; b++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.75, 0.16),
        new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? 0x38bdf8 : 0xf472b6, emissive: 0x38bdf8, emissiveIntensity: 0.7 })
      );
      bar.position.set((b - 2) * 0.45, -0.78, 0.45);
      eqGroup.add(bar);
    }
    root.add(body, neck, eqGroup);
  } else if (isCastleOrPortal) {
    // Crystal Castle spires or Spinning Arcane Portal rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.11, 14, 36),
      new THREE.MeshPhysicalMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
    );
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.09, 12, 32),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0xa855f7, emissiveIntensity: 0.85 })
    );
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 1.45, 6),
      new THREE.MeshPhysicalMaterial({ color: 0xf9a8d4, emissive: 0xa855f7, emissiveIntensity: 0.45, clearcoat: 1, iridescence: 0.9 })
    );
    spire.position.y = 0.22;
    root.add(ring1, ring2, spire);
  } else {
    // Brilliant-cut Diamond / Scepter / Magic Sword / Luxury Jewel
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 1.05, 0.44, 8),
      new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, emissive: 0x38bdf8, emissiveIntensity: 0.4, roughness: 0.05, clearcoat: 1, iridescence: 1 })
    );
    crown.position.y = 0.22;
    const pavilion = new THREE.Mesh(
      new THREE.ConeGeometry(1.05, 1.08, 8),
      new THREE.MeshPhysicalMaterial({ color: 0xa855f7, emissive: 0xec4899, emissiveIntensity: 0.35, roughness: 0.06, clearcoat: 1, iridescence: 1 })
    );
    pavilion.rotation.x = Math.PI;
    pavilion.position.y = -0.54;
    root.add(crown, pavilion);
  }

  let burstDone = false;
  return {
    root,
    update: ({ p, tSec, triggerBurst }) => {
      root.scale.setScalar(Math.max(0.01, easeOutBack(clamp01(p / 0.25))));
      root.rotation.y = tSec * 1.65;
      root.rotation.x = 0.18 + Math.sin(tSec * 2) * 0.08;
      if (!burstDone && p >= 0.48) {
        burstDone = true;
        triggerBurst(0xfde047, 'star', 42);
      }
    },
  };
}

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { GiftCategory } from '../data/magicLexGifts';
import { playGiftSoundEffect } from '../utils/giftSoundEngine';
import { buildAnimalsCosmicLuxury3D } from './gift3d/buildersAnimalsCosmicLuxury';
import { buildFoodOrDrink3D } from './gift3d/buildersFoodAndDrinks';
import { buildFruitOrFlower3D } from './gift3d/buildersFruitsAndFlowers';
import {
  clamp01,
  createCrystalStarGeometry,
  createHeartGeometry,
  detectSoftwareWebGL,
  disposeObject3D,
  easeOutCubic,
} from './gift3d/giftMaterials';

interface FutureOrganic3DStageProps {
  giftCode: string;
  giftId: string;
  category?: GiftCategory;
  durationMs: number;
  unitCoins?: number;
  soundMuted?: boolean;
  lightweightMode?: boolean;
}

interface BurstMesh {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
}

interface HaloRing {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
}

/**
 * True Real-Time Three.js PBR 3D Volumetric Stage for ALL JIVLO LIVE Gifts.
 * - Transparent WebGL canvas (alpha: true, clearAlpha: 0) layered seamlessly over LIVE video.
 * - Uses RoomEnvironment IBL reflections, warm/cool studio lighting, clearcoat/iridescence materials,
 *   procedural canvas textures, and distinct multi-part 3D geometry & animations per object.
 * - Software-WebGL aware pacing & lightweight mode optimization for Android devices.
 */
export const FutureOrganic3DStage: React.FC<FutureOrganic3DStageProps> = ({
  giftCode,
  giftId,
  category = 'Aurora & Cosmic',
  durationMs,
  unitCoins = 1,
  soundMuted = false,
  lightweightMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    playGiftSoundEffect(giftCode, category, unitCoins, soundMuted);

    const isSoftGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftGl || lightweightMode ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 0.35, 6.2);
    camera.lookAt(0, -0.1, 0);

    // Warm key + Cool sky/ground hemisphere + Aurora magenta rim light
    const hemi = new THREE.HemisphereLight(0xa5f3fc, 0x3b0764, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    keyLight.position.set(3.5, 5.2, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf472b6, 2.2, 16);
    rimLight.position.set(-3.2, -1.5, 3.0);
    scene.add(rimLight);

    const stageRoot = new THREE.Group();
    // Keep slightly below the very top-center where a host's head sits on portrait LIVE
    stageRoot.position.y = -0.25;
    scene.add(stageRoot);

    const built =
      buildFoodOrDrink3D(giftCode, category) ??
      buildFruitOrFlower3D(giftCode, category) ??
      buildAnimalsCosmicLuxury3D(giftCode, category);

    if (built) {
      stageRoot.add(built.root);
    }

    // Dynamic 3D particle & shockwave ring pool
    const bursts: BurstMesh[] = [];
    const halos: HaloRing[] = [];
    const sharedStarGeo = createCrystalStarGeometry(0.14, 0.06, 0.06);
    const sharedHeartGeo = createHeartGeometry(0.26);
    const sharedBubbleGeo = new THREE.SphereGeometry(0.08, 10, 8);
    const sharedSparkGeo = new THREE.OctahedronGeometry(0.09, 0);
    const sharedRingGeo = new THREE.TorusGeometry(1.0, 0.03, 10, 36);

    const triggerBurst = (
      colorHex: number,
      kind: 'heart' | 'star' | 'bubble' | 'spark' = 'star',
      count = 28
    ) => {
      const actualCount = isSoftGl || lightweightMode ? Math.min(18, count) : count;
      const geo =
        kind === 'heart'
          ? sharedHeartGeo
          : kind === 'bubble'
          ? sharedBubbleGeo
          : kind === 'spark'
          ? sharedSparkGeo
          : sharedStarGeo;

      for (let i = 0; i < actualCount; i++) {
        const mat = new THREE.MeshPhysicalMaterial({
          color: i % 3 === 0 ? 0xfde047 : colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.65,
          roughness: 0.15,
          clearcoat: 1,
          transparent: true,
          opacity: 1,
        });
        const m = new THREE.Mesh(geo, mat);
        const theta = (i / actualCount) * Math.PI * 2 + Math.random() * 0.4;
        const phi = (Math.random() - 0.5) * Math.PI * 0.7;
        const spd = 1.6 + Math.random() * 2.4;
        m.position.copy(stageRoot.position);
        scene.add(m);
        bursts.push({
          mesh: m,
          vx: Math.cos(theta) * Math.cos(phi) * spd,
          vy: Math.sin(phi) * spd + (kind === 'bubble' || kind === 'heart' ? 1.15 : 0.3),
          vz: Math.sin(theta) * Math.cos(phi) * spd * 0.7,
          age: 0,
          maxAge: 0.95 + Math.random() * 0.55,
        });
      }

      for (let r = 0; r < 2; r++) {
        const ringMat = new THREE.MeshBasicMaterial({
          color: r === 0 ? colorHex : 0x38bdf8,
          transparent: true,
          opacity: 0.85,
        });
        const rm = new THREE.Mesh(sharedRingGeo, ringMat);
        rm.position.copy(stageRoot.position);
        rm.rotation.x = Math.PI / 2.6 + r * 0.4;
        rm.scale.setScalar(0.25);
        scene.add(rm);
        halos.push({ mesh: rm, age: 0, maxAge: 1.05 + r * 0.2 });
      }
    };

    const onResize = () => {
      if (!renderer || !container) return;
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pre-compile shaders cleanly on hardware WebGL
    if (!isSoftGl) {
      renderer.compile(scene, camera);
    }

    const effectiveDurationSec = Math.max(2.3, durationMs / 1000);
    const clock = new THREE.Clock();
    let elapsed = 0;
    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (!renderer || disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 65);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 60);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    };

    const stepFrame = () => {
      if (disposed || !renderer) return;
      const dt = Math.min(0.05, clock.getDelta());
      elapsed += dt;
      const p = clamp01(elapsed / effectiveDurationSec);

      if (p >= 1) {
        renderer.clear();
        return;
      }

      // Smooth fade-out exit during last 18%
      const exitScale = p < 0.82 ? 1 : clamp01(1 - easeOutCubic((p - 0.82) / 0.18));
      stageRoot.scale.setScalar(Math.max(0.001, exitScale));

      if (built) {
        built.update({
          p,
          tSec: elapsed,
          dtSec: dt,
          aspect: camera.aspect,
          triggerBurst,
        });
      }

      // Advance 3D particles
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.age += dt;
        const bp = clamp01(b.age / b.maxAge);
        if (bp >= 1) {
          scene.remove(b.mesh);
          (b.mesh.material as THREE.Material).dispose();
          bursts.splice(i, 1);
          continue;
        }
        b.vx *= Math.pow(0.28, dt);
        b.vy *= Math.pow(0.45, dt);
        b.vz *= Math.pow(0.28, dt);
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        b.mesh.rotation.y += dt * 4;
        b.mesh.rotation.x += dt * 2.5;
        const mat = b.mesh.material as THREE.MeshPhysicalMaterial;
        mat.opacity = 1 - bp * bp;
      }

      // Advance 3D shockwave halos
      for (let i = halos.length - 1; i >= 0; i--) {
        const h = halos[i];
        h.age += dt;
        const hp = clamp01(h.age / h.maxAge);
        if (hp >= 1) {
          scene.remove(h.mesh);
          (h.mesh.material as THREE.Material).dispose();
          halos.splice(i, 1);
          continue;
        }
        h.mesh.scale.setScalar(0.3 + easeOutCubic(hp) * 2.8);
        const mat = h.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - hp) * 0.8;
      }

      renderer.render(scene, camera);

      if (isSoftGl) {
        afterDraw(stepFrame);
      } else {
        rafId = window.requestAnimationFrame(stepFrame);
      }
    };

    if (isSoftGl) {
      stepFrame();
    } else {
      rafId = window.requestAnimationFrame(stepFrame);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('resize', onResize);

      for (const b of bursts) {
        scene.remove(b.mesh);
        (b.mesh.material as THREE.Material).dispose();
      }
      for (const h of halos) {
        scene.remove(h.mesh);
        (h.mesh.material as THREE.Material).dispose();
      }
      sharedStarGeo.dispose();
      sharedHeartGeo.dispose();
      sharedBubbleGeo.dispose();
      sharedSparkGeo.dispose();
      sharedRingGeo.dispose();

      disposeObject3D(stageRoot);
      envTarget.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [giftCode, giftId, category, durationMs, unitCoins, soundMuted, lightweightMode]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-30 w-full h-full overflow-hidden"
    />
  );
};

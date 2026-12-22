import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { QualityProfile } from './types';

export interface CinematicLightRig {
  hemiLight: THREE.HemisphereLight;
  keyLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  auroraBlueLight: THREE.PointLight;
  auroraVioletLight: THREE.PointLight;
  goldEnergyLight: THREE.PointLight;
  envTarget: THREE.WebGLRenderTarget | null;
  updateSurge: (roarPower: number, waveIntensity: number, tSec: number) => void;
  dispose: () => void;
}

/**
 * LightingEngine
 * Sets up warm/cool 3-point studio + cinematic arena lighting, optional PMREM RoomEnvironment IBL,
 * and dynamic aurora/gold energy illumination synchronized to animations.
 */
export class LightingEngine {
  public createCinematicArenaRig(
    scene: THREE.Scene,
    renderer: THREE.WebGLRenderer,
    quality: QualityProfile
  ): CinematicLightRig {
    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (quality.envMapEnabled) {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envTarget.texture;
        pmrem.dispose();
      } catch {
        envTarget = null;
      }
    }

    // Bright sunlit sky / lush grass hemisphere fill (never dark or muddy)
    const hemiLight = new THREE.HemisphereLight(0xa5f3fc, 0x1e4d32, 1.75);
    scene.add(hemiLight);

    // Warm golden sunlight filtering through jungle canopy onto lion & clearing
    const keyLight = new THREE.DirectionalLight(0xfff1c9, 2.45);
    keyLight.position.set(4.2, 9.0, 6.8);
    if (quality.shadowsEnabled) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Back-left aurora rim light separating foliage & mane from background
    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.65);
    rimLight.position.set(-5.8, 5.2, -6.5);
    scene.add(rimLight);

    // Bioluminescent futuristic blue & violet botanical accent lights
    const auroraBlueLight = new THREE.PointLight(0x38bdf8, 3.0, 26, 1.3);
    auroraBlueLight.position.set(-4.0, 2.6, -2.5);
    scene.add(auroraBlueLight);

    const auroraVioletLight = new THREE.PointLight(0xa855f7, 2.8, 26, 1.3);
    auroraVioletLight.position.set(4.2, 2.8, -3.0);
    scene.add(auroraVioletLight);

    // Golden-electric sonic mouth/front energy light
    const goldEnergyLight = new THREE.PointLight(0xfbbf24, 2.35, 18, 1.4);
    goldEnergyLight.position.set(0.25, 1.65, 2.4);
    scene.add(goldEnergyLight);

    const updateSurge = (roarPower: number, waveIntensity: number, tSec: number) => {
      const shimmer = 0.94 + 0.06 * Math.sin(tSec * 2.4);
      hemiLight.intensity = (1.72 + waveIntensity * 0.35) * shimmer;
      keyLight.intensity = 2.4 + roarPower * 0.55;
      rimLight.intensity = 1.65 + waveIntensity * 1.1;
      auroraBlueLight.intensity = 3.0 + waveIntensity * 4.2;
      auroraVioletLight.intensity = 2.8 + waveIntensity * 4.0;
      goldEnergyLight.intensity = 2.2 + roarPower * 4.8 + waveIntensity * 3.2;
    };

    const dispose = () => {
      scene.remove(hemiLight, keyLight, rimLight, auroraBlueLight, auroraVioletLight, goldEnergyLight);
      if (envTarget) {
        if (scene.environment === envTarget.texture) {
          scene.environment = null;
        }
        envTarget.dispose();
        envTarget = null;
      }
    };

    return {
      hemiLight,
      keyLight,
      rimLight,
      auroraBlueLight,
      auroraVioletLight,
      goldEnergyLight,
      envTarget,
      updateSurge,
      dispose,
    };
  }
}

export const sharedLightingEngine = new LightingEngine();

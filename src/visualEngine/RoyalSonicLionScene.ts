import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AnimationController } from './AnimationController';
import { buildMultiBiomeEnvironment, type MultiBiomeEnvironmentHandle } from './EnvironmentBuilder';
import { buildLipSyncTrackFromText, sampleVisemeAt } from './LipSyncEngine';
import { type CinematicLightRig } from './LightingEngine';
import { ParticleEngine } from './ParticleEngine';
import { extractReferencePalette, type ExtractedReferencePalette } from './PbrTextureFactory';
import { createSkinnedCharacterRig, type SkinnedCharacterRigHandle } from './SkinnedCharacterRig';
import { type SoundPlaybackHandle } from './SoundController';
import { exportSkinnedRigToGLB, exportStudioVideo } from './StudioExporter';
import type {
  BiomeId,
  CameraPresetId,
  CharacterCustomization,
  LipSyncTrack,
  RoyalSonicStagePhase,
  RoyalSonicTimelineState,
  StudioActionId,
  StudioExportValidation,
  VisualAssetStatus,
  VisualEngineMetrics,
  VisualQualityLevel,
} from './types';
import { getSharedVisualEngine, type VisualEngine } from './VisualEngine';

export interface RoyalSonicLionSceneOptions {
  container: HTMLElement;
  durationSec?: number;
  loop?: boolean;
  muted?: boolean;
  volume?: number;
  customModelUrl?: string;
  customAudioUrl?: string;
  autoplayAudio?: boolean;
  initialBiome?: BiomeId;
  initialAction?: StudioActionId;
  initialCameraPreset?: CameraPresetId;
  initialCustomization?: Partial<CharacterCustomization>;
  onTimelineUpdate?: (state: RoyalSonicTimelineState) => void;
  onWebGLUnavailable?: () => void;
  onAssetStatusChange?: (status: VisualAssetStatus) => void;
  onComplete?: () => void;
}

export interface RoyalSonicLionSceneHandle {
  play: (fromUserInteraction?: boolean) => void;
  replay: (fromUserInteraction?: boolean) => void;
  pause: () => void;
  resume: () => void;
  seek: (sec: number) => void;
  setQuality: (level: VisualQualityLevel | 'auto') => VisualQualityLevel;
  setVolume: (vol: number) => void;
  setMuted: (muted: boolean) => void;
  setBiome: (biome: BiomeId) => void;
  setAction: (action: StudioActionId) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setCustomization: (next: Partial<CharacterCustomization>) => void;
  applyReferenceImage: (imageUrl: string) => Promise<ExtractedReferencePalette>;
  speakText: (text: string, language?: 'id' | 'en' | 'auto') => Promise<LipSyncTrack>;
  loadAudioForLipSync: (url: string, label?: string) => Promise<LipSyncTrack | null>;
  attachCustomGLB: (url: string) => Promise<{ loaded: boolean; animationsCount: number; error?: string }>;
  setCustomAudioUrl: (url?: string) => void;
  exportGLB: (filename?: string) => Promise<StudioExportValidation>;
  exportVideo: (onProgress?: (pct: number) => void) => Promise<StudioExportValidation>;
  getAssetStatus: () => VisualAssetStatus;
  getMetrics: () => VisualEngineMetrics;
  getTimelineState: () => RoyalSonicTimelineState;
  dispose: () => void;
}

interface SonicWaveLayer {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  delayOffset: number;
  baseScale: number;
  speedScale: number;
  lastBurstCycle: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return u * u * (3 - 2 * u);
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
 * JIVLO 3D STUDIO ORCHESTRATOR (`createRoyalSonicLionScene`)
 * Combines:
 * - True 360-degree anatomical THREE.SkinnedMesh + THREE.Skeleton character/animal rig
 * - Multi-shell volumetric 3D Fur & dynamic spring-physics mane/hair
 * - Analytical 2-bone Inverse Kinematics with terrain height clamping
 * - 4 volumetric 3D biomes (Forest, Grassland, Mountain, Beach + GLSL 3D water)
 * - 360-degree interactive OrbitControls + multi-angle presets + UnrealBloom post-processing
 * - Master-timeline Phoneme-to-Viseme & PCM formant Lip-Sync
 * - Real binary .GLB export (GLTFExporter) & validated Canvas+Audio .WebM video export
 */
export function createRoyalSonicLionScene(
  options: RoyalSonicLionSceneOptions
): RoyalSonicLionSceneHandle {
  const engine: VisualEngine = getSharedVisualEngine();
  let durationSec = Math.max(5.5, options.durationSec ?? 7.2);
  let muted = Boolean(options.muted ?? false);
  let volume = clamp01(options.volume ?? 0.8);
  let customAudioUrl = options.customAudioUrl;
  let currentBiome: BiomeId = options.initialBiome ?? 'forest';
  let currentAction: StudioActionId = options.initialAction ?? 'cinematic_roar';
  let currentCameraPreset: CameraPresetId = options.initialCameraPreset ?? 'orbit_360';
  let customization: CharacterCustomization = {
    ...DEFAULT_CUSTOMIZATION,
    ...(options.initialCustomization ?? {}),
  };
  let lipSyncTrack: LipSyncTrack | null = null;
  let disposed = false;

  const viewport = engine.acquireRenderer(options.container, {
    alpha: false,
    clearColor: 0x0b1c24,
    clearAlpha: 1,
    interactiveCanvas: true,
  });

  const fallbackState: RoyalSonicTimelineState = {
    t: 0,
    duration: durationSec,
    phase: 'idle',
    action: currentAction,
    biome: currentBiome,
    cameraPreset: currentCameraPreset,
    activeViseme: 'SIL',
    sceneAlpha: 1,
    lionAlpha: 1,
    walkWeight: 0,
    walkPhase: 0,
    breathCycle: 0,
    jawOpen: 0,
    lipRound: 0,
    lipWide: 0,
    roarAmplitude: 0,
    waveProgress: 0,
    waveIntensity: 0,
    foliageReaction: 0,
    cameraShake: 0,
    maneFlare: 0,
  };

  if (!viewport) {
    options.onWebGLUnavailable?.();
    return {
      play: () => undefined,
      replay: () => undefined,
      pause: () => undefined,
      resume: () => undefined,
      seek: () => undefined,
      setQuality: (lvl) => engine.setQualityLevel(lvl),
      setVolume: (v) => {
        volume = clamp01(v);
      },
      setMuted: (m) => {
        muted = m;
      },
      setBiome: (b) => {
        currentBiome = b;
      },
      setAction: (a) => {
        currentAction = a;
      },
      setCameraPreset: (p) => {
        currentCameraPreset = p;
      },
      setCustomization: (c) => {
        customization = { ...customization, ...c };
      },
      applyReferenceImage: (url) => extractReferencePalette(url),
      speakText: (txt, lang) => buildLipSyncTrackFromText(txt, lang),
      loadAudioForLipSync: async () => null,
      attachCustomGLB: async () => ({
        loaded: false,
        animationsCount: 0,
        error: 'WebGL tidak tersedia di perangkat ini.',
      }),
      setCustomAudioUrl: (u) => {
        customAudioUrl = u;
      },
      exportGLB: async () => ({
        kind: 'glb',
        ok: false,
        byteSize: 0,
        filename: 'jivlo-3d.glb',
        mimeType: 'model/gltf-binary',
        message: 'WebGL tidak tersedia.',
      }),
      exportVideo: async () => ({
        kind: 'video',
        ok: false,
        byteSize: 0,
        filename: 'jivlo-3d.webm',
        mimeType: 'video/webm',
        message: 'WebGL tidak tersedia.',
      }),
      getAssetStatus: () => ({
        modelSource: 'procedural_skinned_3d',
        modelPlaceholderNotice: null,
        audioSource: customAudioUrl ? 'external_audio' : 'procedural_web_audio',
        audioPlaceholderNotice: null,
        honestCapabilities: {
          localVolumetric3DRig: false,
          localSkeletalIK: false,
          localShellFur: false,
          localVisemeLipSync: false,
          localGlbExport: false,
          localVideoExport: false,
          externalNeuralImageTo3DConnected: false,
          externalTextTo3DConnected: false,
          externalNeuralTtsConnected: false,
        },
      }),
      getMetrics: () => engine.getMetrics(),
      getTimelineState: () => fallbackState,
      dispose: () => undefined,
    };
  }

  let quality = engine.performance.getProfile();
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, viewport.width / viewport.height, 0.1, 140);
  camera.position.set(1.35, 1.55, 4.95);

  const controls = new OrbitControls(camera, viewport.renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.65;
  controls.maxDistance = 14.0;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(0, 1.05, 0);
  controls.enabled = currentCameraPreset === 'orbit_360';

  // Post-Processing Composer (High & Ultra hardware tiers)
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  const rebuildComposer = (w: number, h: number) => {
    composer?.dispose();
    composer = null;
    bloomPass = null;
    if (quality.postProcessingEnabled && !viewport.isSoftwareGl) {
      composer = new EffectComposer(viewport.renderer);
      composer.addPass(new RenderPass(scene, camera));
      if (quality.bloomEnabled) {
        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(Math.max(1, w), Math.max(1, h)),
          quality.level === 'ultra' ? 0.34 : 0.22,
          0.52,
          0.86
        );
        composer.addPass(bloomPass);
      }
      composer.addPass(new OutputPass());
    }
  };
  rebuildComposer(viewport.width, viewport.height);

  // Build Subsystems
  let lightRig: CinematicLightRig = engine.lighting.createCinematicArenaRig(
    scene,
    viewport.renderer,
    quality
  );
  let envHandle: MultiBiomeEnvironmentHandle = buildMultiBiomeEnvironment(
    scene,
    currentBiome,
    quality
  );
  const rig: SkinnedCharacterRigHandle = createSkinnedCharacterRig(
    scene,
    customization,
    quality.level
  );
  const particles = new ParticleEngine();
  particles.mount(scene, quality.particleBudget, Math.max(48, quality.particleBudget * 2));

  const syncFraming = (w: number, h: number) => {
    const aspect = w / Math.max(1, h);
    camera.fov = aspect < 0.72 ? 48 : aspect < 1.15 ? 45 : 42;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    composer?.setSize(w, h);
  };
  syncFraming(viewport.width, viewport.height);
  const unbindResize = engine.bindResize(options.container, camera, syncFraming);

  // Sonic Wave Shader Rings
  const waveGeo = new THREE.PlaneGeometry(3.2, 3.2, 24, 24);
  const waveLayers: SonicWaveLayer[] = [];
  const rebuildWaveLayers = (count: number) => {
    for (const wl of waveLayers) {
      scene.remove(wl.mesh);
      wl.mesh.material.dispose();
    }
    waveLayers.length = 0;
    for (let i = 0; i < count; i++) {
      const mat = engine.shaders.createRoyalSonicWaveMaterial(i);
      const mesh = new THREE.Mesh(waveGeo, mat);
      mesh.visible = false;
      mesh.renderOrder = 10 + i;
      scene.add(mesh);
      waveLayers.push({
        mesh,
        delayOffset: i * 0.24,
        baseScale: 0.44 + i * 0.12,
        speedScale: 1.0 + i * 0.15,
        lastBurstCycle: -1,
      });
    }
  };
  rebuildWaveLayers(quality.waveLayerCount);

  if (options.customModelUrl) {
    void rig
      .attachCustomGLB(options.customModelUrl, (u) => engine.loadGLTF(u))
      .then(() => options.onAssetStatusChange?.(getAssetStatus()));
  }

  let soundHandle: SoundPlaybackHandle | null = null;
  let lastState: RoyalSonicTimelineState = { ...fallbackState };
  const mouthWorld = new THREE.Vector3(0, 1.4, 0.9);
  const focusWorld = new THREE.Vector3(0, 1.2, 0);
  const desiredCamPos = new THREE.Vector3(1.35, 1.55, 4.95);
  let wasHiddenPause = false;
  let isExporting = false;

  const getAssetStatus = (): VisualAssetStatus => {
    const modelSource = rig.getSourceType();
    const audioSource =
      lipSyncTrack?.sourceType === 'text_formant'
        ? 'text_formant_audio'
        : customAudioUrl || lipSyncTrack?.sourceType === 'audio_pcm'
          ? 'external_audio'
          : 'procedural_web_audio';
    return {
      modelSource,
      modelPlaceholderNotice: null,
      audioSource,
      audioPlaceholderNotice: null,
      honestCapabilities: {
        localVolumetric3DRig: true,
        localSkeletalIK: true,
        localShellFur: customization.preset === 'royal_lion',
        localVisemeLipSync: true,
        localGlbExport: true,
        localVideoExport: true,
        externalNeuralImageTo3DConnected: false,
        externalTextTo3DConnected: false,
        externalNeuralTtsConnected: false,
      },
    };
  };

  const triggerAudio = (offsetSec = 0, routeToExportDest = false) => {
    soundHandle?.stop();
    soundHandle = null;
    if (muted || volume <= 0.005) return;
    engine.sound.unlockFromUserInteraction();

    if (lipSyncTrack?.audioBuffer) {
      soundHandle = engine.sound.playAudioBuffer(lipSyncTrack.audioBuffer, {
        offsetSec,
        muted,
        volume,
        sourceType:
          lipSyncTrack.sourceType === 'audio_pcm' ? 'external_audio' : 'text_formant_audio',
        routeToExportDest,
      });
      return;
    }

    if (currentAction === 'cinematic_roar' || currentAction === 'roar') {
      soundHandle = engine.sound.playLegendaryLionRoar({
        muted,
        volume,
        externalAudioUrl: customAudioUrl,
        durationSec,
        routeToExportDest,
      });
    }
  };

  const renderCurrentFrame = () => {
    if (composer) {
      composer.render();
      // Keep metrics fresh via VisualEngine
      engine.getMetrics();
    } else {
      engine.renderScene(scene, camera);
    }
  };

  const evaluateTimeline = (t: number, dt: number): RoyalSonicTimelineState => {
    const sceneAlpha = smoothstep(0.0, 0.45, t);
    const lionAlpha = smoothstep(0.05, 0.5, t);
    const breathCycle = Math.sin(t * 2.4) * 0.5 + 0.5;

    let walkZ = 0;
    let walkWeight = 0;
    let walkPhase = t * Math.PI * 3.4;
    let headPitch = 0;
    let headYaw = 0;
    let jawOpen = 0;
    let lipRound = 0;
    let lipWide = 0;
    let lipPress = 0;
    let tongueLift = 0;
    let activeViseme: RoyalSonicTimelineState['activeViseme'] = 'SIL';
    let roarEnvelope = 0;
    let waveProgress = 0;
    let waveIntensity = 0;
    let foliageReaction = 0;
    let cameraShake = 0;
    let maneFlare = 0;
    let phase: RoyalSonicStagePhase = 'interactive_action';

    if (currentAction === 'cinematic_roar') {
      const walkProgress = smoothstep(0.55, 2.75, t);
      walkZ = -2.4 + walkProgress * 2.55;
      walkWeight = smoothstep(0.5, 0.85, t) * (1 - smoothstep(2.45, 2.8, t));
      walkPhase = Math.max(0, t - 0.55) * Math.PI * 3.6;

      roarEnvelope = engine.sound.getLegendaryRoarEnvelope(t);
      headPitch = t < 2.8 ? Math.sin(walkPhase * 2) * 0.025 * walkWeight : 0.05 + roarEnvelope * 0.14;
      headYaw = Math.cos(t * 1.1) * 0.04;

      jawOpen = clamp01(roarEnvelope * 1.05);
      lipRound = roarEnvelope * 0.34;
      lipWide = roarEnvelope * 0.32;
      activeViseme = roarEnvelope > 0.25 ? 'ROAR' : 'SIL';

      const waveWindow = smoothstep(3.44, 3.68, t) * (1 - smoothstep(5.42, 6.18, t));
      waveProgress = clamp01((t - 3.44) / 2.65);
      waveIntensity = clamp01(waveWindow * (0.58 + roarEnvelope * 0.58));
      foliageReaction = clamp01(smoothstep(3.48, 3.85, t) * (1 - smoothstep(5.55, 6.4, t)));
      cameraShake = roarEnvelope * smoothstep(3.44, 3.74, t) * (1 - smoothstep(5.2, 5.75, t));
      maneFlare = clamp01(roarEnvelope * 0.85 + waveIntensity * 0.42);

      if (t < 0.6) phase = 'entrance';
      else if (t < 2.75) phase = 'walking';
      else if (t < 3.42) phase = 'pre_roar';
      else if (t < 5.85) phase = 'roaring_wave';
      else if (t < 6.45) phase = 'dissipating';
      else phase = 'regal_hold';
    } else if (currentAction === 'roar') {
      roarEnvelope = 0.72 + 0.28 * Math.sin(t * 2.2);
      jawOpen = roarEnvelope;
      lipRound = 0.32;
      activeViseme = 'ROAR';
      waveProgress = (t * 0.45) % 1;
      waveIntensity = 0.82;
      foliageReaction = 0.72;
      maneFlare = 0.9;
      headPitch = 0.12;
      phase = 'roaring_wave';
    } else if (currentAction === 'talk' && lipSyncTrack) {
      const audioTime = soundHandle?.getMasterAudioTimeSec();
      const masterT = audioTime !== null && audioTime !== undefined ? audioTime : t;
      const lat = isExporting ? 0 : engine.sound.getAudioLatencySec();
      const vis = sampleVisemeAt(lipSyncTrack.frames, masterT, lat);
      jawOpen = vis.jawOpen;
      lipRound = vis.lipRound;
      lipWide = vis.lipWide;
      lipPress = vis.lipPress;
      tongueLift = vis.tongueLift;
      activeViseme = vis.viseme;
      headPitch = Math.sin(masterT * 3.1) * 0.045;
      headYaw = Math.sin(masterT * 1.7) * 0.075;
      phase = 'lip_sync_speech';
    } else if (currentAction === 'walk') {
      walkWeight = 1.0;
      walkZ = Math.sin(t * 0.45) * 0.65;
      headPitch = Math.sin(t * 3.0) * 0.03;
    } else if (currentAction === 'run') {
      walkWeight = 1.0;
      walkZ = Math.sin(t * 0.85) * 0.95;
      headPitch = -0.06;
    }

    rig.update({
      dt,
      elapsed: t,
      action: currentAction,
      alpha: lionAlpha,
      walkZ,
      walkWeight,
      walkPhase,
      breathCycle,
      headPitch,
      headYaw,
      jawOpen,
      lipRound,
      lipWide,
      lipPress,
      tongueLift,
      roarAmplitude: roarEnvelope,
      maneFlare,
      getTerrainHeightAt: envHandle.getHeightAt,
    });

    envHandle.update(t, waveProgress, waveIntensity, foliageReaction);
    lightRig.updateSurge(roarEnvelope, waveIntensity, t);

    // Sonic Wave Rings
    rig.getMouthWorldPosition(mouthWorld);
    rig.getFocusWorldPosition(focusWorld);

    const camDirX = camera.position.x - mouthWorld.x;
    const camDirY = camera.position.y - mouthWorld.y;
    const camDirZ = camera.position.z - mouthWorld.z;

    for (let i = 0; i < waveLayers.length; i++) {
      const wl = waveLayers[i];
      if (currentAction !== 'cinematic_roar' && currentAction !== 'roar') {
        wl.mesh.visible = false;
        continue;
      }
      const localT = currentAction === 'roar' ? ((t + wl.delayOffset) % 1.95) : t - (3.44 + wl.delayOffset);
      if (localT <= 0 || localT >= 2.25) {
        wl.mesh.visible = false;
        if (localT <= 0) wl.lastBurstCycle = -1;
        continue;
      }
      const age = clamp01(localT / 1.95);
      wl.mesh.visible = true;
      if (wl.lastBurstCycle < 0) {
        wl.lastBurstCycle = 1;
        particles.emitConeBurst(
          mouthWorld.x,
          mouthWorld.y,
          mouthWorld.z,
          Math.max(8, Math.floor(quality.particleBudget * 0.35)),
          4.2
        );
      }
      const travelFrac = Math.pow(age, 0.88);
      wl.mesh.position.set(
        mouthWorld.x + camDirX * travelFrac * 0.65,
        mouthWorld.y + camDirY * travelFrac * 0.45,
        mouthWorld.z + camDirZ * travelFrac * 0.65
      );
      wl.mesh.lookAt(camera.position);
      wl.mesh.scale.setScalar(wl.baseScale + travelFrac * (3.6 * wl.speedScale));
      wl.mesh.material.uniforms.uTime.value = t;
      wl.mesh.material.uniforms.uAge.value = age;
      wl.mesh.material.uniforms.uIntensity.value = 0.8 + roarEnvelope * 0.42;
    }

    particles.update(dt, t, waveIntensity, sceneAlpha);

    // Camera Modes (360 Orbit vs Locked Presets)
    if (currentCameraPreset === 'orbit_360') {
      controls.enabled = true;
      controls.target.lerp(new THREE.Vector3(0, focusWorld.y * 0.85, walkZ), dt > 0 ? Math.min(1, dt * 6) : 1);
      controls.update();
    } else {
      controls.enabled = false;
      const shake = cameraShake * 0.036;
      const sx = Math.sin(t * 40) * shake;
      const sy = Math.cos(t * 34) * shake;

      if (currentCameraPreset === 'front') desiredCamPos.set(0 + sx, 1.48 + sy, walkZ + 4.3);
      else if (currentCameraPreset === 'side') desiredCamPos.set(4.15 + sx, 1.42 + sy, walkZ + 0.15);
      else if (currentCameraPreset === 'back') desiredCamPos.set(0.35 + sx, 1.58 + sy, walkZ - 4.25);
      else if (currentCameraPreset === 'top') desiredCamPos.set(0.1 + sx, 5.2 + sy, walkZ + 1.4);
      else desiredCamPos.set(0.85 + sx, 1.46 + sy, walkZ + 4.85);

      if (dt > 0) {
        camera.position.lerp(desiredCamPos, Math.min(1, dt * 6.5));
      } else {
        camera.position.copy(desiredCamPos);
      }
      camera.lookAt(0, focusWorld.y * 0.82, walkZ);
    }

    return {
      t,
      duration: durationSec,
      phase,
      action: currentAction,
      biome: currentBiome,
      cameraPreset: currentCameraPreset,
      activeViseme,
      sceneAlpha,
      lionAlpha,
      walkWeight,
      walkPhase,
      breathCycle,
      jawOpen,
      lipRound,
      lipWide,
      roarAmplitude: roarEnvelope,
      waveProgress,
      waveIntensity,
      foliageReaction,
      cameraShake,
      maneFlare,
    };
  };

  const animCtrl = engine.createAnimationController();
  const configureAnimLoop = () => {
    animCtrl.configure({
      durationSec,
      loop: currentAction === 'cinematic_roar' ? (options.loop ?? false) : true,
      isSoftwareGl: viewport.isSoftwareGl,
      renderer: viewport.renderer,
      onFrame: ({ dt, elapsed }) => {
        if (disposed || isExporting) return;
        lastState = evaluateTimeline(elapsed, dt);
        renderCurrentFrame();
        options.onTimelineUpdate?.(lastState);
      },
      onComplete: () => {
        if (!disposed && !isExporting) {
          options.onComplete?.();
        }
      },
    });
  };
  configureAnimLoop();

  const handleVisibility = () => {
    if (disposed || isExporting) return;
    if (document.hidden) {
      if (animCtrl.isRunning()) {
        wasHiddenPause = true;
        animCtrl.pause();
        soundHandle?.setMuted(true);
      }
    } else if (wasHiddenPause) {
      wasHiddenPause = false;
      animCtrl.resume();
      soundHandle?.setMuted(muted);
    }
  };
  document.addEventListener('visibilitychange', handleVisibility);

  // Initial render
  lastState = evaluateTimeline(0.35, 0);
  renderCurrentFrame();
  options.onAssetStatusChange?.(getAssetStatus());
  if (options.autoplayAudio) triggerAudio();
  animCtrl.start(0);

  return {
    play: (fromUser = true) => {
      if (disposed) return;
      if (fromUser) triggerAudio(animCtrl.getElapsed() >= durationSec - 0.05 ? 0 : animCtrl.getElapsed());
      if (!animCtrl.isRunning()) {
        if (animCtrl.getElapsed() >= durationSec - 0.05) animCtrl.restart();
        else animCtrl.resume();
      }
    },
    replay: (fromUser = true) => {
      if (disposed) return;
      for (const wl of waveLayers) wl.lastBurstCycle = -1;
      if (fromUser) triggerAudio(0);
      animCtrl.restart();
    },
    pause: () => {
      animCtrl.pause();
      soundHandle?.setMuted(true);
    },
    resume: () => {
      animCtrl.resume();
      soundHandle?.setMuted(muted);
    },
    seek: (sec: number) => {
      for (const wl of waveLayers) wl.lastBurstCycle = -1;
      animCtrl.seek(sec);
    },
    setQuality: (level) => {
      const next = engine.setQualityLevel(level);
      quality = engine.performance.getProfile(next);
      envHandle.dispose();
      envHandle = buildMultiBiomeEnvironment(scene, currentBiome, quality);
      rig.applyCustomization(customization, quality.level);
      lightRig.dispose();
      lightRig = engine.lighting.createCinematicArenaRig(scene, viewport.renderer, quality);
      particles.mount(scene, quality.particleBudget, Math.max(48, quality.particleBudget * 2));
      rebuildWaveLayers(quality.waveLayerCount);
      rebuildComposer(options.container.clientWidth || viewport.width, options.container.clientHeight || viewport.height);
      lastState = evaluateTimeline(animCtrl.getElapsed(), 0);
      renderCurrentFrame();
      return next;
    },
    setVolume: (vol) => {
      volume = clamp01(vol);
      engine.sound.setVolume(volume);
      soundHandle?.setVolume(volume);
    },
    setMuted: (m) => {
      muted = m;
      engine.sound.setMuted(m);
      soundHandle?.setMuted(m);
    },
    setBiome: (biome) => {
      if (biome === currentBiome) return;
      currentBiome = biome;
      envHandle.dispose();
      envHandle = buildMultiBiomeEnvironment(scene, currentBiome, quality);
      lastState = evaluateTimeline(animCtrl.getElapsed(), 0);
      renderCurrentFrame();
    },
    setAction: (action) => {
      currentAction = action;
      durationSec =
        action === 'talk' && lipSyncTrack
          ? Math.max(2.0, lipSyncTrack.durationSec)
          : action === 'cinematic_roar'
            ? 7.2
            : 6.0;
      configureAnimLoop();
      animCtrl.restart();
      if (action === 'cinematic_roar' || action === 'roar' || action === 'talk') {
        triggerAudio(0);
      } else {
        soundHandle?.stop();
      }
    },
    setCameraPreset: (preset) => {
      currentCameraPreset = preset;
      lastState = evaluateTimeline(animCtrl.getElapsed(), 0);
      renderCurrentFrame();
    },
    setCustomization: (next) => {
      customization = { ...customization, ...next };
      rig.applyCustomization(customization, quality.level);
      lastState = evaluateTimeline(animCtrl.getElapsed(), 0);
      renderCurrentFrame();
    },
    applyReferenceImage: async (imageUrl) => {
      const palette = await extractReferencePalette(imageUrl);
      customization = {
        ...customization,
        primaryColor: palette.primaryColor,
        secondaryColor: palette.secondaryColor,
        maneOrHairColor: palette.maneOrHairColor,
        eyeColor: palette.eyeColor,
        accentGlowColor: palette.accentGlowColor,
        referenceImageUrl: imageUrl,
      };
      rig.applyCustomization(customization, quality.level);
      lastState = evaluateTimeline(animCtrl.getElapsed(), 0);
      renderCurrentFrame();
      return palette;
    },
    speakText: async (text, language = 'auto') => {
      engine.sound.unlockFromUserInteraction();
      const basePitch = customization.preset === 'royal_lion' ? 98 : 138;
      lipSyncTrack = await buildLipSyncTrackFromText(text, language, basePitch);
      currentAction = 'talk';
      durationSec = Math.max(1.8, lipSyncTrack.durationSec);
      configureAnimLoop();
      options.onAssetStatusChange?.(getAssetStatus());
      animCtrl.restart();
      triggerAudio(0);
      return lipSyncTrack;
    },
    loadAudioForLipSync: async (url, label) => {
      engine.sound.unlockFromUserInteraction();
      customAudioUrl = url;
      const track = await engine.sound.decodeAudioUrlToTrack(url, label);
      if (track) {
        lipSyncTrack = track;
        currentAction = 'talk';
        durationSec = Math.max(1.8, track.durationSec);
        configureAnimLoop();
        options.onAssetStatusChange?.(getAssetStatus());
        animCtrl.restart();
        triggerAudio(0);
      }
      return track;
    },
    attachCustomGLB: async (url) => {
      const res = await rig.attachCustomGLB(url, (u) => engine.loadGLTF(u));
      options.onAssetStatusChange?.(getAssetStatus());
      lastState = evaluateTimeline(animCtrl.getElapsed(), 0);
      renderCurrentFrame();
      return res;
    },
    setCustomAudioUrl: (url) => {
      customAudioUrl = url?.trim() || undefined;
      options.onAssetStatusChange?.(getAssetStatus());
    },
    exportGLB: async (filename) => {
      const defaultName =
        customization.preset === 'royal_lion' ? 'jivlo-royal-lion-3d.glb' : 'jivlo-character-3d.glb';
      return exportSkinnedRigToGLB(rig.exportRoot, filename || defaultName);
    },
    exportVideo: async (onProgress) => {
      isExporting = true;
      animCtrl.pause();
      soundHandle?.stop();
      const exportDest = engine.sound.ensureExportAudioDestination();
      const exportDur = Math.min(8.5, Math.max(2.5, durationSec));
      try {
        return await exportStudioVideo({
          canvas: viewport.renderer.domElement,
          audioDestination: exportDest,
          durationSec: exportDur,
          fps: 30,
          renderAtTime: (tSec, dtSec) => {
            lastState = evaluateTimeline(tSec, dtSec);
            renderCurrentFrame();
            options.onTimelineUpdate?.(lastState);
          },
          startAudioForExport: () => triggerAudio(0, true),
          stopAudioForExport: () => {
            soundHandle?.stop();
            soundHandle = null;
          },
          onProgress,
        });
      } finally {
        isExporting = false;
        animCtrl.resume();
      }
    },
    getAssetStatus,
    getMetrics: () => {
      const base = engine.getMetrics();
      return {
        ...base,
        boneCount: rig.getBoneCount(),
        ikFootErrorMm: rig.getLastIkFootErrorMm(),
        audioLatencyMs: Math.round(engine.sound.getAudioLatencySec() * 1000),
      };
    },
    getTimelineState: () => lastState,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      unbindResize();
      controls.dispose();
      composer?.dispose();
      animCtrl.dispose();
      soundHandle?.stop();
      soundHandle = null;
      for (const wl of waveLayers) {
        scene.remove(wl.mesh);
        wl.mesh.material.dispose();
      }
      waveLayers.length = 0;
      waveGeo.dispose();
      particles.dispose(scene);
      envHandle.dispose();
      rig.dispose();
      lightRig.dispose();
      engine.releaseContainer(options.container);
    },
  };
}

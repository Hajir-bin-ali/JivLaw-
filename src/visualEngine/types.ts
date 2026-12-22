import type * as THREE from 'three';

export type VisualQualityLevel = 'low' | 'medium' | 'high' | 'ultra';

/**
 * 4 Explicit Gift Animation Classes (never inferred solely from Star price).
 */
export enum GiftEffectLevel {
  SIMPLE_SLIDE = 1,
  MOTION_EFFECT = 2,
  PREMIUM_3D = 3,
  LEGENDARY_CINEMATIC = 4,
}

export type BiomeId = 'forest' | 'grassland' | 'mountain' | 'beach';

export type CharacterPresetId = 'royal_lion' | 'warrior_humanoid';

export type StudioActionId =
  | 'cinematic_roar'
  | 'walk'
  | 'run'
  | 'jump'
  | 'sit'
  | 'roar'
  | 'talk'
  | 'idle';

export type CameraPresetId = 'cinematic' | 'orbit_360' | 'front' | 'side' | 'back' | 'top';

export type VisemeId = 'SIL' | 'AA' | 'EE' | 'IH' | 'OH' | 'OU' | 'FV' | 'MBP' | 'WQ' | 'ROAR';

export type FacialExpressionId = 'regal' | 'happy' | 'fierce' | 'calm' | 'surprised';

export interface CharacterCustomization {
  preset: CharacterPresetId;
  primaryColor: string;
  secondaryColor: string;
  maneOrHairColor: string;
  eyeColor: string;
  accentGlowColor: string;
  heightScale: number;
  muscularity: number;
  furDensity: number;
  crownEnabled: boolean;
  cyberMarkings: boolean;
  expression: FacialExpressionId;
  referenceImageUrl?: string;
}

export interface LipSyncFrame {
  timeSec: number;
  durationSec: number;
  viseme: VisemeId;
  jawOpen: number;
  lipRound: number;
  lipWide: number;
  lipPress: number;
  tongueLift: number;
  energy: number;
  phonemeLabel: string;
}

export interface LipSyncTrack {
  sourceType: 'roar_procedural' | 'text_formant' | 'audio_pcm';
  scriptText: string;
  language: 'id' | 'en' | 'auto';
  durationSec: number;
  frames: LipSyncFrame[];
  audioBuffer: AudioBuffer | null;
}

export interface StudioExportValidation {
  kind: 'glb' | 'video';
  ok: boolean;
  byteSize: number;
  filename: string;
  mimeType: string;
  durationSec?: number;
  width?: number;
  height?: number;
  meshCount?: number;
  boneCount?: number;
  message: string;
}

export interface QualityProfile {
  level: VisualQualityLevel;
  label: string;
  pixelRatioCap: number;
  antialias: boolean;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  envMapEnabled: boolean;
  postProcessingEnabled: boolean;
  bloomEnabled: boolean;
  furShellCount: number;
  textureResolution: number;
  particleBudget: number;
  waveLayerCount: number;
  treeCount: number;
  plantCount: number;
  grassCount: number;
  shaderDetail: number; // 0 = basic, 1 = medium, 2 = full, 3 = ultra
}

export interface DeviceCapabilityReport {
  webgl2Supported: boolean;
  webglSupported: boolean;
  isSoftwareRenderer: boolean;
  rendererName: string;
  isMobileOrAndroid: boolean;
  hardwareConcurrency: number;
  deviceMemoryGb: number | null;
  prefersReducedMotion: boolean;
  recommendedQuality: VisualQualityLevel;
}

export interface GiftEffectConfig {
  giftCode: string;
  level: GiftEffectLevel;
  preserveLegacyAnimation: boolean;
  visualKey: string;
  durationMs: number;
  usesAudio: boolean;
  uses3D: boolean;
  usesShaders: boolean;
  customModelUrl?: string;
  customAudioUrl?: string;
  notes?: string;
}

export interface VisualAssetStatus {
  modelSource: 'procedural_skinned_3d' | 'reference_locked_2d_rig' | 'external_glb';
  modelPlaceholderNotice: string | null;
  audioSource: 'procedural_web_audio' | 'text_formant_audio' | 'external_audio';
  audioPlaceholderNotice: string | null;
  honestCapabilities: {
    localVolumetric3DRig: boolean;
    localSkeletalIK: boolean;
    localShellFur: boolean;
    localVisemeLipSync: boolean;
    localGlbExport: boolean;
    localVideoExport: boolean;
    externalNeuralImageTo3DConnected: boolean;
    externalTextTo3DConnected: boolean;
    externalNeuralTtsConnected: boolean;
  };
}

export interface VisualSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  quality: QualityProfile;
  width: number;
  height: number;
  aspect: number;
}

export interface VisualEngineMetrics {
  fps: number;
  quality: VisualQualityLevel;
  isSoftwareGl: boolean;
  webglAvailable: boolean;
  activeDrawCalls: number;
  activeTriangles: number;
  boneCount: number;
  ikFootErrorMm: number;
  audioLatencyMs: number;
}

export type RoyalSonicStagePhase =
  | 'idle'
  | 'entrance'
  | 'walking'
  | 'pre_roar'
  | 'roaring_wave'
  | 'dissipating'
  | 'regal_hold'
  | 'interactive_action'
  | 'lip_sync_speech';

export interface RoyalSonicTimelineState {
  t: number;
  duration: number;
  phase: RoyalSonicStagePhase;
  action: StudioActionId;
  biome: BiomeId;
  cameraPreset: CameraPresetId;
  activeViseme: VisemeId;
  sceneAlpha: number;
  lionAlpha: number;
  walkWeight: number;
  walkPhase: number;
  breathCycle: number;
  jawOpen: number;
  lipRound: number;
  lipWide: number;
  roarAmplitude: number;
  waveProgress: number;
  waveIntensity: number;
  foliageReaction: number;
  cameraShake: number;
  maneFlare: number;
}

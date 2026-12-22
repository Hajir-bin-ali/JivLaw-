export * from './types';
export { PerformanceManager, sharedPerformanceManager } from './PerformanceManager';
export { AnimationController, type AnimationFrameCallback, type AnimationFramePayload } from './AnimationController';
export { LightingEngine, sharedLightingEngine, type CinematicLightRig } from './LightingEngine';
export { ShaderEngine, sharedShaderEngine } from './ShaderEngine';
export { ParticleEngine } from './ParticleEngine';
export { SoundController, sharedSoundController, type SoundPlaybackHandle } from './SoundController';
export { GiftEffectManager, sharedGiftEffectManager } from './GiftEffectManager';
export {
  VisualEngine,
  disposeThreeHierarchy,
  getSharedVisualEngine,
  type LoadedGLTFResult,
  type MountVisualViewportOptions,
} from './VisualEngine';
export { buildFuturisticForestArena, type FuturisticForestArenaHandle } from './FuturisticForestArena';
export { createLegendaryLionRig, type LegendaryLionRigHandle, type LegendaryLionUpdateParams } from './LegendaryLionRig';
export {
  buildMultiBiomeEnvironment,
  getBiomeTerrainHeightAt,
  type MultiBiomeEnvironmentHandle,
} from './EnvironmentBuilder';
export {
  createSkinnedCharacterRig,
  solveTwoBoneIK,
  type SkinnedCharacterRigHandle,
  type CharacterUpdateParams,
} from './SkinnedCharacterRig';
export {
  createCoatOrSkinPbrTextures,
  createFurShellTextures,
  createIrisTexture,
  createTerrainSurfacePbr,
  extractReferencePalette,
  type PbrTextureSet,
  type FurShellTextureSet,
  type ExtractedReferencePalette,
} from './PbrTextureFactory';
export {
  buildLipSyncTrackFromText,
  buildLipSyncTrackFromAudioBuffer,
  sampleVisemeAt,
} from './LipSyncEngine';
export { exportSkinnedRigToGLB, exportStudioVideo } from './StudioExporter';
export {
  createRoyalSonicLionScene,
  type RoyalSonicLionSceneHandle,
  type RoyalSonicLionSceneOptions,
} from './RoyalSonicLionScene';
export {
  ISOLATED_EXTERNAL_SERVICE_KEYS,
  VISUAL_ENGINE_STANDALONE_CONFIG,
  getVisualEngineDemoRuntimeStatus,
  type VisualEngineDemoRuntimeStatus,
} from './config';

export const VISUAL_ENGINE_CSS_CLASSES = {
  auroraLogoAura:
    'shadow-[0_4px_22px_rgba(34,211,238,0.48),0_0_28px_rgba(168,85,247,0.34)] ring-1 ring-cyan-300/45',
  auroraSplashHalo:
    'bg-gradient-to-tr from-cyan-400/25 via-purple-500/25 to-amber-300/20 shadow-[0_0_60px_rgba(34,211,238,0.28)]',
  auroraActionGlow:
    'bg-gradient-to-r from-cyan-400/25 via-purple-500/25 to-pink-500/25 border border-cyan-300/50 shadow-[0_6px_22px_-6px_rgba(56,189,248,0.48)]',
  level1Card: 'border-sky-300/35 bg-sky-500/12',
  level2Card: 'border-purple-300/40 bg-purple-500/15 shadow-[0_0_22px_rgba(168,85,247,0.24)]',
  level3Card: 'border-cyan-300/45 bg-cyan-500/15 shadow-[0_0_26px_rgba(34,211,238,0.3)]',
  level4Card: 'border-amber-300/55 bg-amber-500/18 shadow-[0_0_32px_rgba(251,191,36,0.35)]',
} as const;

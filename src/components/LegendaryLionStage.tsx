import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  createRoyalSonicLionScene,
  type BiomeId,
  type CameraPresetId,
  type CharacterCustomization,
  type ExtractedReferencePalette,
  type LipSyncTrack,
  type RoyalSonicLionSceneHandle,
  type RoyalSonicTimelineState,
  type StudioActionId,
  type StudioExportValidation,
  type VisualAssetStatus,
  type VisualEngineMetrics,
  type VisualQualityLevel,
} from '../visualEngine';

export interface LegendaryLionStageHandle {
  play: (fromUserInteraction?: boolean) => void;
  replay: (fromUserInteraction?: boolean) => void;
  pause: () => void;
  resume: () => void;
  seek: (sec: number) => void;
  setQuality: (level: VisualQualityLevel | 'auto') => VisualQualityLevel;
  setBiome: (biome: BiomeId) => void;
  setAction: (action: StudioActionId) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setCustomization: (next: Partial<CharacterCustomization>) => void;
  applyReferenceImage: (url: string) => Promise<ExtractedReferencePalette>;
  speakText: (text: string, lang?: 'id' | 'en' | 'auto') => Promise<LipSyncTrack>;
  loadAudioForLipSync: (url: string, label?: string) => Promise<LipSyncTrack | null>;
  attachCustomGLB: (url: string) => Promise<{ loaded: boolean; animationsCount: number; error?: string }>;
  setCustomAudioUrl: (url?: string) => void;
  exportGLB: (filename?: string) => Promise<StudioExportValidation>;
  exportVideo: (onProgress?: (pct: number) => void) => Promise<StudioExportValidation>;
}

interface LegendaryLionStageProps {
  className?: string;
  loop?: boolean;
  muted?: boolean;
  volume?: number;
  autoplayAudio?: boolean;
  customModelUrl?: string;
  customAudioUrl?: string;
  onTimelineUpdate?: (state: RoyalSonicTimelineState) => void;
  onAssetStatusChange?: (status: VisualAssetStatus) => void;
  onMetricsUpdate?: (metrics: VisualEngineMetrics) => void;
  onComplete?: () => void;
}

export const LegendaryLionStage = React.forwardRef<
  LegendaryLionStageHandle,
  LegendaryLionStageProps
>(
  (
    {
      className = 'w-full h-full',
      loop = false,
      muted = false,
      volume = 0.8,
      autoplayAudio = false,
      customModelUrl,
      customAudioUrl,
      onTimelineUpdate,
      onAssetStatusChange,
      onMetricsUpdate,
      onComplete,
    },
    ref
  ) => {
    const canvasHostRef = useRef<HTMLDivElement | null>(null);
    const sceneHandleRef = useRef<RoyalSonicLionSceneHandle | null>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(false);

    const callbacksRef = useRef({
      onTimelineUpdate,
      onAssetStatusChange,
      onMetricsUpdate,
      onComplete,
    });
    callbacksRef.current = {
      onTimelineUpdate,
      onAssetStatusChange,
      onMetricsUpdate,
      onComplete,
    };

    useEffect(() => {
      const host = canvasHostRef.current;
      if (!host) return;

      setWebglUnavailable(false);
      let frameTicks = 0;

      const handle = createRoyalSonicLionScene({
        container: host,
        loop,
        muted,
        volume,
        autoplayAudio,
        customModelUrl,
        customAudioUrl,
        onWebGLUnavailable: () => setWebglUnavailable(true),
        onAssetStatusChange: (status) => callbacksRef.current.onAssetStatusChange?.(status),
        onTimelineUpdate: (state) => {
          callbacksRef.current.onTimelineUpdate?.(state);
          frameTicks++;
          if (frameTicks % 10 === 0) {
            callbacksRef.current.onMetricsUpdate?.(handle.getMetrics());
          }
        },
        onComplete: () => callbacksRef.current.onComplete?.(),
      });

      sceneHandleRef.current = handle;
      callbacksRef.current.onAssetStatusChange?.(handle.getAssetStatus());
      callbacksRef.current.onMetricsUpdate?.(handle.getMetrics());

      return () => {
        sceneHandleRef.current = null;
        handle.dispose();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loop]);

    useEffect(() => {
      sceneHandleRef.current?.setMuted(muted);
    }, [muted]);

    useEffect(() => {
      sceneHandleRef.current?.setVolume(volume);
    }, [volume]);

    useEffect(() => {
      if (customModelUrl) {
        void sceneHandleRef.current?.attachCustomGLB(customModelUrl);
      }
    }, [customModelUrl]);

    useEffect(() => {
      sceneHandleRef.current?.setCustomAudioUrl(customAudioUrl);
    }, [customAudioUrl]);

    useImperativeHandle(
      ref,
      () => ({
        play: (fromUser = true) => sceneHandleRef.current?.play(fromUser),
        replay: (fromUser = true) => sceneHandleRef.current?.replay(fromUser),
        pause: () => sceneHandleRef.current?.pause(),
        resume: () => sceneHandleRef.current?.resume(),
        seek: (sec: number) => sceneHandleRef.current?.seek(sec),
        setQuality: (lvl) =>
          sceneHandleRef.current ? sceneHandleRef.current.setQuality(lvl) : 'medium',
        setBiome: (b) => sceneHandleRef.current?.setBiome(b),
        setAction: (a) => sceneHandleRef.current?.setAction(a),
        setCameraPreset: (p) => sceneHandleRef.current?.setCameraPreset(p),
        setCustomization: (c) => sceneHandleRef.current?.setCustomization(c),
        applyReferenceImage: (url) =>
          sceneHandleRef.current
            ? sceneHandleRef.current.applyReferenceImage(url)
            : Promise.reject(new Error('Stage belum siap')),
        speakText: (txt, lang) =>
          sceneHandleRef.current
            ? sceneHandleRef.current.speakText(txt, lang)
            : Promise.reject(new Error('Stage belum siap')),
        loadAudioForLipSync: (url, label) =>
          sceneHandleRef.current
            ? sceneHandleRef.current.loadAudioForLipSync(url, label)
            : Promise.resolve(null),
        attachCustomGLB: (url) =>
          sceneHandleRef.current
            ? sceneHandleRef.current.attachCustomGLB(url)
            : Promise.resolve({ loaded: false, animationsCount: 0, error: 'Stage belum siap' }),
        setCustomAudioUrl: (url) => sceneHandleRef.current?.setCustomAudioUrl(url),
        exportGLB: (filename) =>
          sceneHandleRef.current
            ? sceneHandleRef.current.exportGLB(filename)
            : Promise.resolve({
                kind: 'glb',
                ok: false,
                byteSize: 0,
                filename: 'jivlo-3d.glb',
                mimeType: 'model/gltf-binary',
                message: 'Stage belum siap',
              }),
        exportVideo: (onProgress) =>
          sceneHandleRef.current
            ? sceneHandleRef.current.exportVideo(onProgress)
            : Promise.resolve({
                kind: 'video',
                ok: false,
                byteSize: 0,
                filename: 'jivlo-3d.webm',
                mimeType: 'video/webm',
                message: 'Stage belum siap',
              }),
      }),
      []
    );

    if (webglUnavailable) {
      return (
        <div
          className={`relative flex flex-col items-center justify-center p-6 text-center bg-[#09152e] text-white ${className}`}
        >
          <img
            src="/assets/aistudio/Screenshot_20261210-190419_1b18b15f.png"
            alt="Legendary Lion Fallback"
            className="w-48 h-48 object-contain rounded-2xl border border-amber-300/40"
          />
          <p className="mt-4 text-sm font-bold text-amber-200">
            WebGL Nonaktif di Perangkat
          </p>
        </div>
      );
    }

    return (
      <div className={`relative overflow-hidden bg-[#061126] ${className}`}>
        <div ref={canvasHostRef} className="w-full h-full" />
      </div>
    );
  }
);

LegendaryLionStage.displayName = 'LegendaryLionStage';

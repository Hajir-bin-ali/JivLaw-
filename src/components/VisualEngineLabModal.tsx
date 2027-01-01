import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  Eye,
  EyeOff,
  FileAudio,
  Film,
  Image as ImageIcon,
  Info,
  Layers,
  Mic,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import { MAGIC_LEX_GIFTS } from '../data/magicLexGifts';
import {
  getVisualEngineDemoRuntimeStatus,
  GiftEffectLevel,
  sharedGiftEffectManager,
  sharedPerformanceManager,
  VISUAL_ENGINE_CSS_CLASSES,
  type BiomeId,
  type CameraPresetId,
  type CharacterCustomization,
  type FacialExpressionId,
  type RoyalSonicStagePhase,
  type RoyalSonicTimelineState,
  type StudioActionId,
  type StudioExportValidation,
  type VisualAssetStatus,
  type VisualEngineMetrics,
  type VisualQualityLevel,
} from '../visualEngine';
import { LegendaryLionStage, type LegendaryLionStageHandle } from './LegendaryLionStage';
import { MagicLexGiftIcon } from './MagicLexGiftIcon';

interface VisualEngineLabModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: 'lion_demo' | 'gift_tiers';
}

type StudioDeckTab = 'timeline' | 'character' | 'world_cam' | 'lipsync' | 'export';

const PHASE_LABELS: Record<RoyalSonicStagePhase, string> = {
  idle: 'Siaga',
  entrance: 'Kemunculan Adegan 3D',
  walking: 'Berjalan + IK Ground Contact',
  pre_roar: 'Tarik Napas · Siap Mengaum',
  roaring_wave: 'ROYAL SONIC ENERGY WAVE',
  dissipating: 'Energi Mereda',
  regal_hold: 'Pose Raja Hutan',
  interactive_action: 'Animasi Skeletal 3D Aktif',
  lip_sync_speech: 'Sinkronisasi Bibir Real-Time',
};

const BIOME_OPTIONS: Array<{ id: BiomeId; label: string }> = [
  { id: 'forest', label: 'Hutan Futuristik' },
  { id: 'grassland', label: 'Padang Rumput' },
  { id: 'mountain', label: 'Pegunungan' },
  { id: 'beach', label: 'Pantai + Air 3D' },
];

const ACTION_OPTIONS: Array<{ id: StudioActionId; label: string }> = [
  { id: 'cinematic_roar', label: 'Demo Singa Lengkap' },
  { id: 'walk', label: 'Walk' },
  { id: 'run', label: 'Run' },
  { id: 'jump', label: 'Jump' },
  { id: 'sit', label: 'Sit' },
  { id: 'roar', label: 'Roar' },
  { id: 'talk', label: 'Talk Lip-Sync' },
  { id: 'idle', label: 'Idle' },
];

const CAMERA_OPTIONS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'orbit_360', label: '360° Bebas' },
  { id: 'cinematic', label: 'Sinematik' },
  { id: 'front', label: 'Depan' },
  { id: 'side', label: 'Samping' },
  { id: 'back', label: 'Belakang' },
  { id: 'top', label: 'Atas' },
];

const EXPRESSION_OPTIONS: Array<{ id: FacialExpressionId; label: string }> = [
  { id: 'regal', label: 'Regal' },
  { id: 'fierce', label: 'Fierce' },
  { id: 'happy', label: 'Happy' },
  { id: 'calm', label: 'Calm' },
  { id: 'surprised', label: 'Surprised' },
];

export const VisualEngineLabModal: React.FC<VisualEngineLabModalProps> = ({
  open,
  onClose,
  initialTab = 'lion_demo',
}) => {
  const lionStageRef = useRef<LegendaryLionStageHandle | null>(null);
  const glbInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const refImageInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'lion_demo' | 'gift_tiers'>(initialTab);
  const [deckTab, setDeckTab] = useState<StudioDeckTab>('timeline');
  const [qualityChoice, setQualityChoice] = useState<VisualQualityLevel | 'auto'>('auto');
  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [hudHidden, setHudHidden] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [loopDemo, setLoopDemo] = useState(false);

  const [biome, setBiome] = useState<BiomeId>('forest');
  const [action, setAction] = useState<StudioActionId>('cinematic_roar');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('orbit_360');
  const [custom, setCustom] = useState<CharacterCustomization>({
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
  });

  const [speechScript, setSpeechScript] = useState(
    'Halo semuanya! Selamat datang di Jivlo 3D Studio.'
  );
  const [speechLang, setSpeechLang] = useState<'auto' | 'id' | 'en'>('id');

  const [timeline, setTimeline] = useState<RoyalSonicTimelineState>({
    t: 0,
    duration: 7.2,
    phase: 'entrance',
    action: 'cinematic_roar',
    biome: 'forest',
    cameraPreset: 'orbit_360',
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
  });

  const [metrics, setMetrics] = useState<VisualEngineMetrics>({
    fps: 60,
    quality: sharedPerformanceManager.getQualityLevel(),
    isSoftwareGl: sharedPerformanceManager.inspectCapabilities().isSoftwareRenderer,
    webglAvailable: sharedPerformanceManager.inspectCapabilities().webglSupported,
    activeDrawCalls: 0,
    activeTriangles: 0,
    boneCount: 26,
    ikFootErrorMm: 0,
    audioLatencyMs: 0,
  });

  const [assetStatus, setAssetStatus] = useState<VisualAssetStatus>({
    modelSource: 'procedural_skinned_3d',
    modelPlaceholderNotice: null,
    audioSource: 'procedural_web_audio',
    audioPlaceholderNotice: null,
    honestCapabilities: {
      localVolumetric3DRig: true,
      localSkeletalIK: true,
      localShellFur: true,
      localVisemeLipSync: true,
      localGlbExport: true,
      localVideoExport: true,
      externalNeuralImageTo3DConnected: false,
      externalTextTo3DConnected: false,
      externalNeuralTtsConnected: false,
    },
  });

  const [customModelUrl, setCustomModelUrl] = useState<string | undefined>(undefined);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | undefined>(undefined);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [lastExportReport, setLastExportReport] = useState<StudioExportValidation | null>(null);

  const [activeTierPreview, setActiveTierPreview] = useState<GiftEffectLevel>(
    GiftEffectLevel.LEGENDARY_CINEMATIC
  );
  const [tierBurstSeq, setTierBurstSeq] = useState(0);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setIsPlaying(true);
    }
  }, [open, initialTab]);

  useEffect(() => {
    return () => {
      if (customModelUrl) URL.revokeObjectURL(customModelUrl);
      if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
    };
  }, [customModelUrl, customAudioUrl]);

  if (!open) return null;

  const capReport = sharedPerformanceManager.inspectCapabilities();
  const levels = sharedGiftEffectManager.listAllLevels();
  const sampleGiftMap: Record<GiftEffectLevel, (typeof MAGIC_LEX_GIFTS)[number]> = {
    [GiftEffectLevel.SIMPLE_SLIDE]:
      MAGIC_LEX_GIFTS.find((g) => g.code === 'crystal_star') || MAGIC_LEX_GIFTS[0],
    [GiftEffectLevel.MOTION_EFFECT]:
      MAGIC_LEX_GIFTS.find((g) => g.code === 'crystal_strawberry_live') || MAGIC_LEX_GIFTS[0],
    [GiftEffectLevel.PREMIUM_3D]:
      MAGIC_LEX_GIFTS.find((g) => g.code === 'crystal_strawberry_live') || MAGIC_LEX_GIFTS[0],
    [GiftEffectLevel.LEGENDARY_CINEMATIC]:
      MAGIC_LEX_GIFTS.find((g) => g.code === 'crystal_strawberry_live') || MAGIC_LEX_GIFTS[0],
  };

  const handleQualityChange = (next: VisualQualityLevel | 'auto') => {
    setQualityChoice(next);
    const resolved = lionStageRef.current?.setQuality(next);
    if (resolved) {
      setMetrics((prev) => ({ ...prev, quality: resolved }));
    }
  };

  const updateCustom = (patch: Partial<CharacterCustomization>) => {
    setCustom((prev) => {
      const next = { ...prev, ...patch };
      lionStageRef.current?.setCustomization(next);
      return next;
    });
  };

  const handlePickGLB = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    if (customModelUrl) URL.revokeObjectURL(customModelUrl);
    setCustomModelUrl(objUrl);
    setStatusMessage(`Memuat model 3D: ${file.name}...`);
    const res = await lionStageRef.current?.attachCustomGLB(objUrl);
    if (res?.loaded) {
      setStatusMessage(`Model .GLB aktif (${res.animationsCount} klip animasi).`);
    } else {
      setStatusMessage(`Gagal memuat GLB: ${res?.error || 'format tidak didukung'}`);
    }
  };

  const handlePickAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
    setCustomAudioUrl(objUrl);
    setStatusMessage(`Menganalisis PCM audio & viseme bibir dari ${file.name}...`);
    const track = await lionStageRef.current?.loadAudioForLipSync(objUrl, file.name);
    if (track) {
      setAction('talk');
      setIsPlaying(true);
      setStatusMessage(
        `Audio sinkron (${track.durationSec.toFixed(1)}s, ${track.frames.length} frame viseme PCM).`
      );
    } else {
      lionStageRef.current?.setCustomAudioUrl(objUrl);
      setStatusMessage(`Audio dimuat sebagai trek eksternal: ${file.name}`);
    }
  };

  const handlePickRefImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    setStatusMessage('Mengekstrak palet warna PBR dari gambar referensi...');
    try {
      const pal = await lionStageRef.current?.applyReferenceImage(objUrl);
      if (pal) {
        setCustom((prev) => ({
          ...prev,
          primaryColor: pal.primaryColor,
          secondaryColor: pal.secondaryColor,
          maneOrHairColor: pal.maneOrHairColor,
          eyeColor: pal.eyeColor,
          accentGlowColor: pal.accentGlowColor,
        }));
        setStatusMessage(pal.note);
      }
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  };

  const handleSpeakText = async () => {
    setStatusMessage('Menyusun trek fonem-ke-viseme & audio forman...');
    const track = await lionStageRef.current?.speakText(speechScript, speechLang);
    if (track) {
      setAction('talk');
      setIsPlaying(true);
      setStatusMessage(
        `Lip-sync aktif (${track.frames.length} viseme · ${track.durationSec.toFixed(1)}s).`
      );
    }
  };

  const handleExportGLB = async () => {
    setStatusMessage('Mengekspor SkinnedMesh + Skeleton ke .GLB...');
    const report = await lionStageRef.current?.exportGLB();
    if (report) {
      setLastExportReport(report);
      setStatusMessage(report.message);
    }
  };

  const handleExportVideo = async () => {
    setExportProgress(0);
    setStatusMessage('Merender frame 3D + Audio WebAudio sinkron ke .WebM...');
    const report = await lionStageRef.current?.exportVideo((pct) => setExportProgress(pct));
    setExportProgress(null);
    if (report) {
      setLastExportReport(report);
      setStatusMessage(report.message);
    }
  };

  const progressPct = Math.min(
    100,
    Math.max(0, (timeline.t / Math.max(0.1, timeline.duration)) * 100)
  );
  const runtimeStatus = getVisualEngineDemoRuntimeStatus();

  return (
    <div
      data-testid="visual-engine-demo-3d-modal"
      data-standalone-local={String(runtimeStatus.standaloneLocalMode)}
      className="fixed inset-0 z-[95] flex flex-col bg-[#060f23] text-white overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="JIVLO 3D STUDIO"
    >
      {!hudHidden && (
        <header className="relative z-20 shrink-0 px-3 sm:px-5 pt-safe py-2.5 bg-transparent jivlaw-transparent-bar border-b border-cyan-400/25 flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 via-purple-500 to-amber-400 flex items-center justify-center text-slate-950 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold tracking-wide text-white truncate">
                JIVLO 3D STUDIO · SKELETAL ENGINE
              </h2>
              <p className="text-[10px] text-cyan-200/90 truncate">
                Volumetrik 360° SkinnedMesh · IK · Viseme Lip-Sync · Ekspor .GLB & Video
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTab('lion_demo')}
              className={`min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold transition ${
                tab === 'lion_demo'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-[#0f1f40] text-slate-200 border border-white/15 hover:bg-[#172c56]'
              }`}
            >
              3D Studio
            </button>
            <button
              type="button"
              onClick={() => setTab('gift_tiers')}
              className={`min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold transition ${
                tab === 'gift_tiers'
                  ? 'bg-purple-400 text-slate-950'
                  : 'bg-[#0f1f40] text-slate-200 border border-white/15 hover:bg-[#172c56]'
              }`}
            >
              4 Kelas Hadiah
            </button>
            <button
              type="button"
              onClick={() => setHudHidden(true)}
              title="Sembunyikan HUD"
              className="min-h-[34px] w-8 rounded-xl bg-[#0f1f40] border border-white/15 flex items-center justify-center text-slate-200 hover:text-white"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Jivlo 3D Studio"
              className="min-h-[34px] w-8 rounded-xl bg-rose-500/25 border border-rose-400/40 flex items-center justify-center text-rose-100 hover:bg-rose-500/40"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {tab === 'lion_demo' ? (
        <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#040c1a]">
          {/* Full Interactive 360° WebGL Stage */}
          <div className="relative w-full h-full overflow-hidden">
            <LegendaryLionStage
              ref={lionStageRef}
              className="w-full h-full"
              loop={loopDemo}
              muted={muted}
              volume={volume}
              autoplayAudio={false}
              customModelUrl={customModelUrl}
              customAudioUrl={customAudioUrl}
              onTimelineUpdate={setTimeline}
              onAssetStatusChange={setAssetStatus}
              onMetricsUpdate={setMetrics}
              onComplete={() => {
                if (!loopDemo && action === 'cinematic_roar') setIsPlaying(false);
              }}
            />
          </div>

          {!hudHidden ? (
            <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
              <div className="px-2.5 py-1.5 rounded-xl bg-[#07122a]/85 border border-cyan-300/30 text-[10px] space-y-0.5 max-w-[64%]">
                <div className="flex items-center gap-1.5 font-extrabold text-amber-200">
                  <Waves className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span className="truncate">{PHASE_LABELS[timeline.phase]}</span>
                </div>
                <p className="text-[9px] text-slate-300 truncate">
                  {cameraPreset === 'orbit_360'
                    ? 'Seret untuk putar 360° · Pinch/Scroll zoom'
                    : `Kamera: ${cameraPreset.toUpperCase()}`}
                  {' · '}Viseme: {timeline.activeViseme}
                </p>
              </div>

              <div className="px-2.5 py-1.5 rounded-xl bg-[#07122a]/85 border border-white/15 text-[10px] font-mono text-cyan-200 text-right shrink-0">
                <div>
                  {metrics.fps} FPS · {metrics.quality.toUpperCase()}
                </div>
                <div className="text-[9px] text-slate-300">
                  {metrics.boneCount} bones · IK {metrics.ikFootErrorMm}mm · {metrics.activeTriangles} tris
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setHudHidden(false)}
              className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-xl bg-[#07122a]/85 border border-cyan-300/40 text-xs font-bold text-white inline-flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-300" />
              <span>Tampilkan Kontrol</span>
            </button>
          )}

          {/* Collapsible Multi-Module Studio Dock */}
          {!hudHidden && (
            <div className="absolute bottom-3 left-3 right-3 pb-safe z-20 mx-auto max-w-3xl rounded-2xl bg-[#07122a]/92 border border-cyan-400/30 shadow-[0_12px_36px_rgba(0,0,0,0.65)] overflow-hidden">
              {/* Transport Bar */}
              <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-white/10">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (isPlaying) {
                        lionStageRef.current?.pause();
                        setIsPlaying(false);
                      } else {
                        lionStageRef.current?.play(true);
                        setIsPlaying(true);
                      }
                    }}
                    className="min-h-[32px] px-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 active:scale-95 transition"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(true);
                      lionStageRef.current?.replay(true);
                    }}
                    className="min-h-[32px] px-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/50 text-amber-100 text-xs font-bold inline-flex items-center gap-1 active:scale-95 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Ulang + Suara</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
                    className={`min-h-[32px] w-8 rounded-xl border flex items-center justify-center ${
                      muted
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                        : 'bg-[#102145] border-white/15 text-cyan-200'
                    }`}
                  >
                    {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-slate-300 tabular-nums">
                    {timeline.t.toFixed(1)}s / {timeline.duration.toFixed(1)}s
                  </span>
                  <button
                    type="button"
                    onClick={() => setControlsCollapsed((v) => !v)}
                    aria-label="Lipat atau buka panel studio"
                    className="min-h-[30px] w-7 rounded-lg bg-[#102145] border border-white/15 flex items-center justify-center text-slate-200"
                  >
                    {controlsCollapsed ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Scrubber */}
              <div className="px-3 pt-1 pb-1">
                <input
                  type="range"
                  min={0}
                  max={timeline.duration}
                  step={0.05}
                  value={Math.min(timeline.duration, timeline.t)}
                  onChange={(e) => lionStageRef.current?.seek(Number(e.target.value))}
                  aria-label="Timeline Studio"
                  className="w-full h-1.5 accent-cyan-400 cursor-pointer"
                />
                <div className="h-0.5 w-full bg-white/10 rounded-full overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {!controlsCollapsed && (
                <div className="px-3 pb-3 pt-1 space-y-2.5 text-[11px]">
                  {/* Studio Sub-Tabs */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-white/10">
                    {(
                      [
                        { id: 'timeline', label: 'Aksi & Kualitas', icon: Play },
                        { id: 'character', label: 'Karakter & Fur', icon: Palette },
                        { id: 'world_cam', label: 'Dunia & 360°', icon: Compass },
                        { id: 'lipsync', label: 'Audio & Lip-Sync', icon: Mic },
                        { id: 'export', label: 'Ekspor GLB/Video', icon: Download },
                      ] as const
                    ).map((st) => {
                      const Icon = st.icon;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setDeckTab(st.id)}
                          className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 transition ${
                            deckTab === st.id
                              ? 'bg-cyan-400 text-slate-950'
                              : 'bg-[#102145] text-slate-300 hover:bg-[#193061]'
                          }`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{st.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {deckTab === 'timeline' && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {ACTION_OPTIONS.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => {
                              setAction(a.id);
                              setIsPlaying(true);
                              lionStageRef.current?.setAction(a.id);
                            }}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                              action === a.id
                                ? 'bg-amber-400 text-slate-950 border-amber-300'
                                : 'bg-[#102145] text-slate-200 border-white/15'
                            }`}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                        <div className="flex items-center gap-1 flex-wrap">
                          {(['auto', 'low', 'medium', 'high', 'ultra'] as const).map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => handleQualityChange(q)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase border ${
                                qualityChoice === q
                                  ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                                  : 'bg-[#102145] text-slate-200 border-white/15'
                              }`}
                            >
                              {q}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setLoopDemo((l) => !l)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                              loopDemo
                                ? 'bg-purple-400 text-slate-950 border-purple-300'
                                : 'bg-[#102145] text-slate-300 border-white/15'
                            }`}
                          >
                            Loop: {loopDemo ? 'ON' : 'OFF'}
                          </button>
                        </div>

                        <label className="flex items-center gap-1.5 text-[10px] text-slate-300">
                          <span>Vol</span>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={muted ? 0 : volume}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              setVolume(v);
                              if (v > 0 && muted) setMuted(false);
                            }}
                            className="w-20 accent-amber-400"
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {deckTab === 'character' && (
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCustom({ preset: 'royal_lion' })}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                            custom.preset === 'royal_lion'
                              ? 'bg-amber-400 text-slate-950 border-amber-300'
                              : 'bg-[#102145] text-slate-200 border-white/15'
                          }`}
                        >
                          Singa 3D (Quadruped)
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCustom({ preset: 'warrior_humanoid' })}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                            custom.preset === 'warrior_humanoid'
                              ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                              : 'bg-[#102145] text-slate-200 border-white/15'
                          }`}
                        >
                          Humanoid 3D Creator
                        </button>

                        {EXPRESSION_OPTIONS.map((ex) => (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => updateCustom({ expression: ex.id })}
                            className={`px-2 py-1 rounded-lg text-[10px] font-semibold border ${
                              custom.expression === ex.id
                                ? 'bg-purple-400 text-slate-950 border-purple-300'
                                : 'bg-[#102145] text-slate-300 border-white/15'
                            }`}
                          >
                            {ex.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[10px]">
                        <label className="flex items-center justify-between bg-[#102145] px-2 py-1 rounded-lg border border-white/10">
                          <span>Utama</span>
                          <input
                            type="color"
                            value={custom.primaryColor}
                            onChange={(e) => updateCustom({ primaryColor: e.target.value })}
                            className="w-6 h-5 bg-transparent cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between bg-[#102145] px-2 py-1 rounded-lg border border-white/10">
                          <span>Kulit/Perut</span>
                          <input
                            type="color"
                            value={custom.secondaryColor}
                            onChange={(e) => updateCustom({ secondaryColor: e.target.value })}
                            className="w-6 h-5 bg-transparent cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between bg-[#102145] px-2 py-1 rounded-lg border border-white/10">
                          <span>Surai/Rambut</span>
                          <input
                            type="color"
                            value={custom.maneOrHairColor}
                            onChange={(e) => updateCustom({ maneOrHairColor: e.target.value })}
                            className="w-6 h-5 bg-transparent cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between bg-[#102145] px-2 py-1 rounded-lg border border-white/10">
                          <span>Mata</span>
                          <input
                            type="color"
                            value={custom.eyeColor}
                            onChange={(e) => updateCustom({ eyeColor: e.target.value })}
                            className="w-6 h-5 bg-transparent cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center justify-between bg-[#102145] px-2 py-1 rounded-lg border border-white/10">
                          <span>Aksen</span>
                          <input
                            type="color"
                            value={custom.accentGlowColor}
                            onChange={(e) => updateCustom({ accentGlowColor: e.target.value })}
                            className="w-6 h-5 bg-transparent cursor-pointer"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-300">
                        <label className="flex items-center gap-1.5">
                          <span>Tinggi</span>
                          <input
                            type="range"
                            min={0.8}
                            max={1.25}
                            step={0.05}
                            value={custom.heightScale}
                            onChange={(e) => updateCustom({ heightScale: Number(e.target.value) })}
                            className="w-20 accent-cyan-400"
                          />
                        </label>
                        <label className="flex items-center gap-1.5">
                          <span>Otot</span>
                          <input
                            type="range"
                            min={0.8}
                            max={1.3}
                            step={0.05}
                            value={custom.muscularity}
                            onChange={(e) => updateCustom({ muscularity: Number(e.target.value) })}
                            className="w-20 accent-amber-400"
                          />
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={custom.crownEnabled}
                            onChange={(e) => updateCustom({ crownEnabled: e.target.checked })}
                          />
                          <span>Mahkota</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={custom.cyberMarkings}
                            onChange={(e) => updateCustom({ cyberMarkings: e.target.checked })}
                          />
                          <span>Pola Energi</span>
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          ref={refImageInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePickRefImage}
                        />
                        <button
                          type="button"
                          onClick={() => refImageInputRef.current?.click()}
                          className="px-2.5 py-1 rounded-lg bg-[#102145] border border-cyan-300/35 text-[10px] font-semibold text-cyan-100 inline-flex items-center gap-1"
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>Ekstrak Palet Foto Referensi</span>
                        </button>

                        <input
                          ref={glbInputRef}
                          type="file"
                          accept=".glb,.gltf"
                          className="hidden"
                          onChange={handlePickGLB}
                        />
                        <button
                          type="button"
                          onClick={() => glbInputRef.current?.click()}
                          className="px-2.5 py-1 rounded-lg bg-[#102145] border border-amber-300/35 text-[10px] font-semibold text-amber-100 inline-flex items-center gap-1"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Impor .GLB / .GLTF</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {deckTab === 'world_cam' && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-slate-300 mr-1">Lingkungan 3D:</span>
                        {BIOME_OPTIONS.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setBiome(b.id);
                              lionStageRef.current?.setBiome(b.id);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                              biome === b.id
                                ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                                : 'bg-[#102145] text-slate-200 border-white/15'
                            }`}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                        <span className="text-[10px] text-slate-300 inline-flex items-center gap-1 mr-1">
                          <Camera className="w-3 h-3 text-cyan-300" />
                          Kamera:
                        </span>
                        {CAMERA_OPTIONS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setCameraPreset(c.id);
                              lionStageRef.current?.setCameraPreset(c.id);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                              cameraPreset === c.id
                                ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                                : 'bg-[#102145] text-slate-200 border-white/15'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {deckTab === 'lipsync' && (
                    <div className="space-y-2">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={speechScript}
                          onChange={(e) => setSpeechScript(e.target.value)}
                          placeholder="Ketik dialog untuk sinkronisasi fonem-viseme..."
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0d1b38] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                        />
                        <select
                          value={speechLang}
                          onChange={(e) => setSpeechLang(e.target.value as 'auto' | 'id' | 'en')}
                          className="px-2 py-1.5 rounded-lg bg-[#102145] border border-white/15 text-[10px] text-white"
                        >
                          <option value="id">ID</option>
                          <option value="en">EN</option>
                          <option value="auto">Auto</option>
                        </select>
                        <button
                          type="button"
                          onClick={handleSpeakText}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-[10px] font-extrabold shrink-0"
                        >
                          Ucapkan
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          ref={audioInputRef}
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={handlePickAudio}
                        />
                        <button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          className="px-2.5 py-1 rounded-lg bg-[#102145] border border-amber-300/35 text-[10px] font-semibold text-amber-100 inline-flex items-center gap-1"
                        >
                          <FileAudio className="w-3 h-3" />
                          <span>Unggah Audio (.MP3/.WAV) + Auto Lip-Sync</span>
                        </button>
                        <span className="text-[9px] text-slate-300">
                          Latensi Audio: {metrics.audioLatencyMs}ms · Viseme: {timeline.activeViseme}
                        </span>
                      </div>
                    </div>
                  )}

                  {deckTab === 'export' && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleExportGLB}
                          className="px-3 py-1.5 rounded-lg bg-cyan-400 text-slate-950 text-[11px] font-extrabold inline-flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Ekspor Model 3D (.GLB)</span>
                        </button>

                        <button
                          type="button"
                          disabled={exportProgress !== null}
                          onClick={handleExportVideo}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold inline-flex items-center gap-1.5 disabled:opacity-60"
                        >
                          <Film className="w-3.5 h-3.5" />
                          <span>
                            {exportProgress !== null
                              ? `Merender Video ${exportProgress}%`
                              : 'Render & Ekspor Video (.WebM)'}
                          </span>
                        </button>
                      </div>

                      {lastExportReport && (
                        <div
                          className={`px-2.5 py-1.5 rounded-lg border text-[10px] ${
                            lastExportReport.ok
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                              : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                          }`}
                        >
                          {lastExportReport.message}
                        </div>
                      )}

                      <div className="px-2.5 py-1.5 rounded-lg bg-[#0d1b38] border border-white/10 text-[9.5px] text-slate-300 flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                        <span>
                          Status Transparan: Rig SkinnedMesh 360°, Shell Fur, 2-Bone IK, 4 Bioma, Lip-Sync Fonem/PCM, Ekspor .GLB & Video berjalan lokal nyata di WebGL. AI Cloud eksternal (Image-to-3D Neural Mesh, Text-to-3D, Cloud Voice TTS) belum terhubung ({assetStatus.honestCapabilities.externalNeuralImageTo3DConnected ? 'Aktif' : 'Butuh API Eksternal'}).
                        </span>
                      </div>
                    </div>
                  )}

                  {statusMessage && (
                    <div className="text-[10px] text-cyan-200 truncate border-t border-white/10 pt-1">
                      {statusMessage} · GPU: {capReport.rendererName.slice(0, 30)}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: 4 EXPLICIT GIFT ANIMATION CLASSES TESTER (PRESERVED) */
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-4 max-w-3xl mx-auto w-full">
          <div className="rounded-2xl bg-[#0d1c3d] border border-cyan-300/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-cyan-200 text-xs font-extrabold">
              <Layers className="w-4 h-4" />
              <span>Sistem 4 Kelas Animasi Hadiah Jivlo (Konfigurasi Eksplisit)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Setiap hadiah ditetapkan secara eksplisit ke salah satu dari 4 kelas animasi tanpa bergantung pada harga koin Star. Seluruh animasi hadiah lama tetap utuh dan berjalan normal di layar LIVE.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {levels.map((lvl) => {
              const sample = sampleGiftMap[lvl.level];
              const resolved = sharedGiftEffectManager.resolveGiftConfig(
                lvl.level === GiftEffectLevel.LEGENDARY_CINEMATIC ? 'legendary_lion_demo' : sample
              );
              const isActive = activeTierPreview === lvl.level;
              const tierCardCls =
                lvl.level === GiftEffectLevel.SIMPLE_SLIDE
                  ? VISUAL_ENGINE_CSS_CLASSES.level1Card
                  : lvl.level === GiftEffectLevel.MOTION_EFFECT
                    ? VISUAL_ENGINE_CSS_CLASSES.level2Card
                    : lvl.level === GiftEffectLevel.PREMIUM_3D
                      ? VISUAL_ENGINE_CSS_CLASSES.level3Card
                      : VISUAL_ENGINE_CSS_CLASSES.level4Card;

              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => {
                    setActiveTierPreview(lvl.level);
                    setTierBurstSeq((n) => n + 1);
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${tierCardCls} ${
                    isActive ? 'ring-2 ring-cyan-300' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${lvl.accentBadgeClass}`}
                    >
                      {lvl.code} · {lvl.title}
                    </span>
                    <span className="text-[10px] font-mono text-slate-300">
                      {resolved.uses3D ? '3D + Shader' : '2D CSS3 Ringan'}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div
                      key={`${lvl.level}-${isActive ? tierBurstSeq : 0}`}
                      className={
                        isActive
                          ? lvl.level === GiftEffectLevel.SIMPLE_SLIDE
                            ? 'animate-gift-combo-pulse'
                            : lvl.level === GiftEffectLevel.MOTION_EFFECT
                              ? 'animate-gift-motion-bloom'
                              : lvl.level === GiftEffectLevel.PREMIUM_3D
                                ? 'animate-gift-motion-prism'
                                : 'animate-gift-motion-leap'
                          : ''
                      }
                    >
                      <MagicLexGiftIcon
                        visualKey={sample.visualKey}
                        imageUrl={sample.imageUrl}
                        alt={sample.name}
                        size="md"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{sample.name}</p>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                        {lvl.shortDesc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

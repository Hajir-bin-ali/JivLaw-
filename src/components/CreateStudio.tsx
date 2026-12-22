import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Image as ImageIcon,
  ListMusic,
  Music,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Trash2,
  Upload,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { apiFetch, authFetch, parseResponseErrorBody } from '../lib/api';
import type {
  BeautyFilterId,
  DraftVideoPayload,
  FaceEffectConfig,
  PersonalAudioTrack,
  SoundTrack,
  StudioCollabContext,
  UserProfile,
} from '../types/jivlaw';
import { useI18n } from '../i18n';
import {
  CAMERA_BEAUTY_PRESETS,
  DEFAULT_FACE_EFFECTS,
  FACE_TRACKING_STYLES,
  encodeFilterPreset,
  findBeautyFilter,
  getBeautyFilterCss,
  getBeautyOverlayTintCss,
  hasActiveFaceEffects,
} from '../data/creativeStudio';
import {
  LightweightFaceTracker,
  drawBeautyOverlayTintOnCanvas,
  drawBeautyPresetOnCanvas,
  drawFaceEffectsOnCanvas,
  preloadFaceLandmarker,
} from '../utils/faceDetector';
import { BeautyPresetThumbnail } from './BeautyPresetThumbnail';
import {
  enterImmersiveFullscreen,
  getBestRecorderOptions,
  useStudioCamera,
} from '../utils/camera';
import {
  SUPPORTED_PERSONAL_AUDIO_ACCEPT,
  deletePersonalAudioTrack,
  formatAudioClock,
  formatAudioSize,
  listPersonalAudioTracks,
  savePersonalAudioFile,
} from '../utils/personalAudio';

interface CreateStudioProps {
  sounds: SoundTrack[];
  initialSound?: SoundTrack | null;
  collab?: StudioCollabContext | null;
  currentUser?: UserProfile | null;
  onRequireAuth?: () => void;
  onProceedToEditor: (draft: DraftVideoPayload) => void;
  onOpenMultiMerge?: (files: File[]) => void;
  onOpenTemplates?: () => void;
  onOpenLive?: () => void;
  onCancel: () => void;
}

const DURATIONS = [15, 30, 60, 300] as const;

const STUDIO_EFFECTS = [
  { id: 'none', label: 'Tanpa Efek', overlayClass: '' },
  {
    id: 'aurora-halo',
    label: 'Aurora Halo',
    overlayClass:
      'bg-[radial-gradient(circle_at_20%_15%,rgba(34,211,238,0.22),transparent_48%),radial-gradient(circle_at_82%_85%,rgba(244,114,182,0.22),transparent_50%)]',
  },
  {
    id: 'starlight',
    label: 'Starlight',
    overlayClass:
      'bg-[radial-gradient(circle_at_50%_20%,rgba(168,85,247,0.20),transparent_55%),linear-gradient(180deg,rgba(56,189,248,0.08)_0%,transparent_45%,rgba(244,114,182,0.14)_100%)]',
  },
  {
    id: 'prism-edge',
    label: 'Prism Edge',
    overlayClass:
      'ring-1 ring-inset ring-cyan-300/35 bg-[linear-gradient(135deg,rgba(34,211,238,0.14)_0%,transparent_35%,transparent_65%,rgba(168,85,247,0.18)_100%)]',
  },
] as const;

export const CreateStudio: React.FC<CreateStudioProps> = ({
  sounds,
  initialSound = null,
  collab = null,
  currentUser = null,
  onRequireAuth,
  onProceedToEditor,
  onOpenMultiMerge,
  onOpenTemplates,
  onOpenLive,
  onCancel,
}) => {
  const { t, fmt, translateFilterLabel, translateError } = useI18n();
  const [studioTab, setStudioTab] = useState<'story' | 'foto' | 'camera'>('camera');
  const [durationLimit, setDurationLimit] = useState<number>(15);
  const [timerDelay, setTimerDelay] = useState<0 | 3 | 10 | 15>(0);
  const [countdown, setCountdown] = useState<number>(0);

  const [beautyFilterId, setBeautyFilterId] = useState<BeautyFilterId>('none');
  const [beautyIntensity, setBeautyIntensity] = useState<number>(75);
  const [faceEffects, setFaceEffects] = useState<FaceEffectConfig>(DEFAULT_FACE_EFFECTS);
  const [effectPreset, setEffectPreset] = useState<(typeof STUDIO_EFFECTS)[number]['id']>('none');

  const [activeTray, setActiveTray] = useState<'none' | 'beauty' | 'effect' | 'subtitle'>('beauty');
  const [showArDetails, setShowArDetails] = useState(false);
  const [subtitleText, setSubtitleText] = useState('');
  const [selectedSound, setSelectedSound] = useState<SoundTrack | null>(initialSound);
  const [selectedPersonalAudio, setSelectedPersonalAudio] = useState<PersonalAudioTrack | null>(null);
  const [personalTracks, setPersonalTracks] = useState<PersonalAudioTrack[]>([]);
  const [studioAudioTab, setStudioAudioTab] = useState<'local' | 'builtin'>('local');
  const [busyAudioImport, setBusyAudioImport] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [previewAudioId, setPreviewAudioId] = useState<string | null>(null);
  const [showSoundPicker, setShowSoundPicker] = useState(false);

  const [screenFlashEnabled, setScreenFlashEnabled] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recordedDurationSec, setRecordedDurationSec] = useState<number>(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [bakedOnRecord, setBakedOnRecord] = useState(false);
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [photoFlashPulse, setPhotoFlashPulse] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoSavedNotice, setPhotoSavedNotice] = useState<string | null>(null);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const [collabBusy, setCollabBusy] = useState(false);
  const [collabStatus, setCollabStatus] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [recordedSize, setRecordedSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const recordedVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const personalAudioInputRef = useRef<HTMLInputElement | null>(null);
  const personalTracksRef = useRef<PersonalAudioTrack[]>([]);
  const duetVideoRef = useRef<HTMLVideoElement | null>(null);
  const duetAudioCtxRef = useRef<AudioContext | null>(null);
  const duetAudioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const canvasRafRef = useRef<number | null>(null);
  const videoFrameCbIdRef = useRef<number | null>(null);
  const canvasStreamRef = useRef<MediaStream | null>(null);
  const lastElapsedSecRef = useRef<number>(-1);
  const bakedOnRecordRef = useRef<boolean>(false);
  const attemptedFullscreenRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const multiFileInputRef = useRef<HTMLInputElement | null>(null);
  const faceOverlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const faceTrackerRef = useRef<LightweightFaceTracker | null>(null);

  const cleanupRecordingPipeline = useCallback(() => {
    if (canvasRafRef.current !== null) {
      cancelAnimationFrame(canvasRafRef.current);
      canvasRafRef.current = null;
    }
    if (videoFrameCbIdRef.current !== null && videoPreviewRef.current) {
      const vidWithCb = videoPreviewRef.current as HTMLVideoElement & {
        cancelVideoFrameCallback?: (id: number) => void;
      };
      if (typeof vidWithCb.cancelVideoFrameCallback === 'function') {
        try {
          vidWithCb.cancelVideoFrameCallback(videoFrameCbIdRef.current);
        } catch {
          // Ignore
        }
      }
      videoFrameCbIdRef.current = null;
    }
    if (canvasStreamRef.current) {
      canvasStreamRef.current.getTracks().forEach((t) => t.stop());
      canvasStreamRef.current = null;
    }
  }, []);

  const handleBeforeCameraStop = useCallback(() => {
    cleanupRecordingPipeline();
    faceTrackerRef.current?.reset();
    if (duetVideoRef.current) {
      try {
        duetVideoRef.current.pause();
      } catch {
        // Ignore
      }
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
  }, [cleanupRecordingPipeline]);

  const isStudioCameraEnabled = Boolean(!recordedUrl && !capturedPhotoUrl);

  const {
    facingMode,
    actualFacingMode,
    flipCamera,
    permissionState,
    permissionError: rawCameraError,
    isStreamPlaying,
    isSwitchingCamera,
    torchSupported,
    torchEnabled,
    toggleTorch,
    resolution,
    videoRef: videoPreviewRef,
    streamRef,
    streamFpsRef,
    initCamera,
    stopCamera,
    attachStreamToVideo,
    updateAutoFraming,
    handleVideoLoadedMetadata,
    markStreamPlaying,
  } = useStudioCamera({
    enabled: isStudioCameraEnabled,
    micMuted: false,
    fallbackError: t.create.cameraPermDefaultError,
    onBeforeStopStream: handleBeforeCameraStop,
  });

  const permissionError = rawCameraError ? translateError(rawCameraError) : null;

  const computeCoverFrameStyle = useCallback(
    (vw: number, vh: number): React.CSSProperties => {
      if (!vw || !vh || !stageSize.width || !stageSize.height) {
        return { width: '100%', height: '100%' };
      }
      const scale = Math.max(stageSize.width / vw, stageSize.height / vh);
      return {
        width: `${Math.max(stageSize.width, Math.round(vw * scale))}px`,
        height: `${Math.max(stageSize.height, Math.round(vh * scale))}px`,
        flexShrink: 0,
      };
    },
    [stageSize.width, stageSize.height]
  );

  const liveFrameStyle = useMemo(
    () => computeCoverFrameStyle(resolution.width, resolution.height),
    [computeCoverFrameStyle, resolution.width, resolution.height]
  );

  const recordedFrameStyle = useMemo(
    () =>
      computeCoverFrameStyle(
        recordedSize.width || resolution.width,
        recordedSize.height || resolution.height
      ),
    [computeCoverFrameStyle, recordedSize.width, recordedSize.height, resolution.width, resolution.height]
  );

  const handleFlipCamera = useCallback(() => {
    if (isRecording || countdown > 0 || isSwitchingCamera) return;
    flipCamera();
  }, [isRecording, countdown, isSwitchingCamera, flipCamera]);

  useEffect(() => {
    const stageEl = stageRef.current;
    const syncStage = () => {
      const rect = stageEl?.getBoundingClientRect();
      const nextW = rect && rect.width > 0 ? Math.round(rect.width) : window.innerWidth;
      const nextH = rect && rect.height > 0 ? Math.round(rect.height) : window.innerHeight;
      if (nextW > 0 && nextH > 0) {
        setStageSize((prev) =>
          prev.width === nextW && prev.height === nextH ? prev : { width: nextW, height: nextH }
        );
      }
    };
    syncStage();
    let obs: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageEl) {
      obs = new ResizeObserver(syncStage);
      obs.observe(stageEl);
    }
    const onResize = () => {
      syncStage();
      updateAutoFraming();
    };
    window.addEventListener('resize', onResize);
    return () => {
      obs?.disconnect();
      window.removeEventListener('resize', onResize);
      if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
      if (countdownIntervalRef.current) window.clearInterval(countdownIntervalRef.current);
    };
  }, [updateAutoFraming]);

  useEffect(() => {
    if (permissionState === 'granted' && isStudioCameraEnabled && videoPreviewRef.current) {
      attachStreamToVideo(videoPreviewRef.current);
    }
  }, [permissionState, isStudioCameraEnabled, collab?.mode, attachStreamToVideo, videoPreviewRef]);

  const ownerKey = currentUser?.id || 'guest';

  useEffect(() => {
    personalTracksRef.current = personalTracks;
  }, [personalTracks]);

  useEffect(() => {
    let active = true;
    listPersonalAudioTracks(ownerKey)
      .then((list) => {
        if (!active) {
          list.forEach((tr) => {
            if (tr.objectUrl) URL.revokeObjectURL(tr.objectUrl);
          });
          return;
        }
        setPersonalTracks((prev) => {
          prev.forEach((tr) => {
            if (tr.objectUrl) URL.revokeObjectURL(tr.objectUrl);
          });
          return list;
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [ownerKey]);

  useEffect(() => {
    return () => {
      if (duetAudioCtxRef.current) {
        duetAudioCtxRef.current.close().catch(() => undefined);
        duetAudioCtxRef.current = null;
      }
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.removeAttribute('src');
      }
      personalTracksRef.current.forEach((tr) => {
        if (tr.objectUrl) URL.revokeObjectURL(tr.objectUrl);
      });
    };
  }, []);

  const stopStandaloneAudioPreview = () => {
    if (previewAudioRef.current && previewAudioId) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
    setPreviewAudioId(null);
  };

  const handleToggleAudioPreview = (trackId: string, url?: string) => {
    const el = previewAudioRef.current;
    if (!el || !url) return;
    if (previewAudioId === trackId && !el.paused) {
      el.pause();
      setPreviewAudioId(null);
      return;
    }
    if (recordedVideoRef.current && !recordedVideoRef.current.paused) {
      recordedVideoRef.current.pause();
    }
    el.pause();
    el.src = url;
    el.loop = false;
    el.volume = 0.9;
    el.currentTime = 0;
    el.onended = () => setPreviewAudioId(null);
    el.play()
      .then(() => setPreviewAudioId(trackId))
      .catch(() => setPreviewAudioId(null));
  };

  const handlePickPersonalAudioFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setBusyAudioImport(true);
    setAudioNotice(null);
    const imported: PersonalAudioTrack[] = [];
    try {
      for (const file of files) {
        try {
          const track = await savePersonalAudioFile(file, ownerKey);
          imported.push(track);
        } catch (err) {
          const code = (err as Error).message;
          if (code === 'INVALID_AUDIO_FORMAT') {
            setAudioNotice(t.editor.invalidAudioFormatError);
          } else if (code === 'AUDIO_TOO_LARGE') {
            setAudioNotice(t.editor.audioTooLargeError);
          } else {
            setAudioNotice(t.editor.audioReadFailedError);
          }
        }
      }

      if (imported.length > 0) {
        setPersonalTracks((prev) => [...imported, ...prev]);
        setSelectedPersonalAudio(imported[0]);
        setSelectedSound(null);
        setStudioAudioTab('local');
      }
    } finally {
      setBusyAudioImport(false);
    }
  };

  const handleDeletePersonalTrack = async (id: string) => {
    if (previewAudioId === id) {
      stopStandaloneAudioPreview();
    }
    await deletePersonalAudioTrack(id);
    setPersonalTracks((prev) => {
      const target = prev.find((tr) => tr.id === id);
      if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl);
      return prev.filter((tr) => tr.id !== id);
    });
    if (selectedPersonalAudio?.id === id) {
      setSelectedPersonalAudio(null);
    }
  };

  const handleVideoMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    handleVideoLoadedMetadata(e);
  };

  const toggleFlash = async () => {
    if (torchSupported) {
      const ok = await toggleTorch();
      if (ok) return;
    }
    // Front camera / desktop fallback: soft studio ring fill-flash
    setScreenFlashEnabled((v) => !v);
  };

  const stopRecording = () => {
    if (duetVideoRef.current) {
      duetVideoRef.current.pause();
    }
    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const beautyActive = hasActiveFaceEffects(faceEffects);
  const beautyPresetActive = beautyFilterId !== 'none' && beautyIntensity > 0;
  const anyBeautyRunning = beautyActive || beautyPresetActive;
  const effectiveFilterPreset = encodeFilterPreset(beautyFilterId, beautyIntensity);
  const combinedFilterCss = getBeautyFilterCss(effectiveFilterPreset);
  const beautyOverlayTint = getBeautyOverlayTintCss(effectiveFilterPreset);
  const activeBeautyDef = findBeautyFilter(beautyFilterId);

  const handleResetToOriginal = () => {
    setBeautyFilterId('none');
    setFaceEffects(DEFAULT_FACE_EFFECTS);
    setShowArDetails(false);
  };

  useEffect(() => {
    if (!anyBeautyRunning || permissionState !== 'granted' || !isStreamPlaying || recordedUrl || capturedPhotoUrl) return;
    const vid = videoPreviewRef.current;
    if (!vid) return;
    const timer = window.setTimeout(() => {
      preloadFaceLandmarker();
      if (!faceTrackerRef.current) {
        faceTrackerRef.current = new LightweightFaceTracker();
      }
      if (videoPreviewRef.current && videoPreviewRef.current.readyState >= 2) {
        faceTrackerRef.current.warmup(videoPreviewRef.current);
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [anyBeautyRunning, permissionState, isStreamPlaying, recordedUrl, capturedPhotoUrl, videoPreviewRef]);

  // Live MediaPipe 478-landmark face tracking & beauty overlay loop (0% CPU when Original is active)
  useEffect(() => {
    const canvas = faceOverlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!anyBeautyRunning || permissionState !== 'granted' || capturedPhotoUrl || (recordedUrl && bakedOnRecord)) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const syncCanvasSize = () => {
      const parent = canvas.parentElement || stageRef.current;
      const rect = parent?.getBoundingClientRect() || canvas.getBoundingClientRect();
      if (rect.width > 16 && rect.height > 16) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const targetW = Math.max(320, Math.min(720, Math.round(rect.width * dpr)));
        const targetH = Math.max(320, Math.round(targetW * (rect.height / rect.width)));
        if (Math.abs(canvas.width - targetW) > 2 || Math.abs(canvas.height - targetH) > 2) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
      }
    };
    syncCanvasSize();

    let resizeObs: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && (canvas.parentElement || stageRef.current)) {
      resizeObs = new ResizeObserver(() => syncCanvasSize());
      resizeObs.observe(canvas.parentElement || stageRef.current!);
    }

    if (!faceTrackerRef.current) {
      faceTrackerRef.current = new LightweightFaceTracker();
    }
    const tracker = faceTrackerRef.current;
    let rafId = 0;
    const started = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      const activeSource = recordedUrl ? recordedVideoRef.current : videoPreviewRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (activeSource && !activeSource.paused && activeSource.readyState >= 2 && activeSource.videoWidth > 0) {
        const isMirrored = !recordedUrl && actualFacingMode === 'user';
        // Run MediaPipe Face Landmarker at up to 60Hz for zero-lag tracking across live & recorded frames
        const box = tracker.detectFromSource(activeSource, isMirrored, 14, canvas.width, canvas.height);
        const tSec = (now - started) / 1000;
        const effectiveInt = beautyIntensity > 0 ? beautyIntensity : 75;
        if (beautyPresetActive) {
          drawBeautyPresetOnCanvas(
            ctx,
            canvas.width,
            canvas.height,
            box,
            beautyFilterId,
            effectiveInt,
            tSec,
            activeSource,
            isMirrored
          );
        }
        if (beautyActive) {
          drawFaceEffectsOnCanvas(
            ctx,
            canvas.width,
            canvas.height,
            box,
            faceEffects,
            effectiveInt,
            tSec,
            activeSource,
            isMirrored
          );
        }
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
    };
  }, [
    anyBeautyRunning,
    beautyActive,
    beautyPresetActive,
    beautyFilterId,
    faceEffects,
    beautyIntensity,
    actualFacingMode,
    permissionState,
    recordedUrl,
    capturedPhotoUrl,
    bakedOnRecord,
    collab?.mode,
  ]);

  const drawHalfCover = (
    ctx: CanvasRenderingContext2D,
    source: HTMLVideoElement,
    destX: number,
    destW: number,
    destH: number,
    mirror: boolean,
    filterCss: string
  ) => {
    const sw = source.videoWidth;
    const sh = source.videoHeight;
    if (!sw || !sh) return;
    const scale = Math.max(destW / sw, destH / sh);
    const drawW = sw * scale;
    const drawH = sh * scale;
    const drawX = destX + (destW - drawW) / 2;
    const drawY = (destH - drawH) / 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(destX, 0, destW, destH);
    ctx.clip();
    ctx.filter = filterCss;
    if (mirror) {
      ctx.translate(destX + destW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(source, (destW - drawW) / 2, drawY, drawW, drawH);
    } else {
      ctx.drawImage(source, drawX, drawY, drawW, drawH);
    }
    ctx.restore();
  };

  const buildDuetRecordStream = (rawStream: MediaStream): MediaStream => {
    const camEl = videoPreviewRef.current;
    const duetEl = duetVideoRef.current;
    if (!camEl || !duetEl) return rawStream;

    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) return rawStream;

    const mirrorCam = actualFacingMode === 'user';
    const filterCss = combinedFilterCss || 'none';
    const targetFps = streamFpsRef.current >= 50 ? 60 : 30;
    const minFrameMs = 1000 / targetFps;
    let lastDrawTs = 0;
    const recStartMs = performance.now();
    const duetTracker = anyBeautyRunning ? new LightweightFaceTracker() : null;
    let duetFirstFrame = true;
    bakedOnRecordRef.current = anyBeautyRunning;

    const renderDuet = () => {
      ctx.fillStyle = '#070b18';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawHalfCover(ctx, camEl, 0, 360, 1280, mirrorCam, filterCss);

      if (anyBeautyRunning) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 360, 1280);
        ctx.clip();
        if (beautyPresetActive) {
          drawBeautyOverlayTintOnCanvas(ctx, 360, 1280, effectiveFilterPreset);
        }
        const box = duetTracker
          ? duetTracker.detectFromSource(camEl, mirrorCam, duetFirstFrame ? 0 : 14, 360, 1280)
          : null;
        duetFirstFrame = false;
        const tSec = (performance.now() - recStartMs) / 1000;
        const effectiveInt = beautyIntensity > 0 ? beautyIntensity : 75;
        if (beautyPresetActive) {
          drawBeautyPresetOnCanvas(ctx, 360, 1280, box, beautyFilterId, effectiveInt, tSec, camEl, mirrorCam);
        }
        if (beautyActive) {
          drawFaceEffectsOnCanvas(ctx, 360, 1280, box, faceEffects, effectiveInt, tSec, camEl, mirrorCam);
        }
        ctx.restore();
      }

      drawHalfCover(ctx, duetEl, 360, 360, 1280, false, 'none');

      const divGrad = ctx.createLinearGradient(0, 0, 0, 1280);
      divGrad.addColorStop(0, '#67E8F9');
      divGrad.addColorStop(0.5, '#A855F7');
      divGrad.addColorStop(1, '#F472B6');
      ctx.fillStyle = divGrad;
      ctx.fillRect(359, 0, 2, 1280);
    };

    const camWithFrameCb = camEl as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };
    if (typeof camWithFrameCb.requestVideoFrameCallback === 'function') {
      const onVideoFrame = () => {
        renderDuet();
        videoFrameCbIdRef.current = camWithFrameCb.requestVideoFrameCallback!(onVideoFrame);
      };
      renderDuet();
      videoFrameCbIdRef.current = camWithFrameCb.requestVideoFrameCallback(onVideoFrame);
    } else {
      const drawDuetFrame = (now: number) => {
        if (now - lastDrawTs >= minFrameMs - 2) {
          lastDrawTs = now;
          renderDuet();
        }
        canvasRafRef.current = requestAnimationFrame(drawDuetFrame);
      };
      renderDuet();
      canvasRafRef.current = requestAnimationFrame(drawDuetFrame);
    }

    const composed = canvas.captureStream(targetFps);
    canvasStreamRef.current = composed;

    let finalAudioTracks = rawStream.getAudioTracks();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        if (!duetAudioCtxRef.current) {
          duetAudioCtxRef.current = new AudioCtx();
        }
        const actx = duetAudioCtxRef.current;
        if (actx.state === 'suspended') {
          void actx.resume();
        }
        const dest = actx.createMediaStreamDestination();
        if (rawStream.getAudioTracks().length > 0) {
          const micSource = actx.createMediaStreamSource(rawStream);
          micSource.connect(dest);
        }
        if (!duetAudioSourceRef.current) {
          duetAudioSourceRef.current = actx.createMediaElementSource(duetEl);
        }
        duetAudioSourceRef.current.connect(dest);
        duetAudioSourceRef.current.connect(actx.destination);
        const mixed = dest.stream.getAudioTracks();
        if (mixed.length > 0) finalAudioTracks = mixed;
      }
    } catch {
      // Fallback safely to microphone audio only
    }

    return new MediaStream([...composed.getVideoTracks(), ...finalAudioTracks]);
  };

  const buildVerticalRecordStream = (rawStream: MediaStream): MediaStream => {
    if (collab?.mode === 'duet') {
      return buildDuetRecordStream(rawStream);
    }

    const videoEl = videoPreviewRef.current;
    const needEffectBake = anyBeautyRunning;
    // Pass native uncropped hardware stream directly unless live Beauty/AR overlays need canvas compositing
    if (!videoEl || !needEffectBake || !videoEl.videoWidth || !videoEl.videoHeight) {
      bakedOnRecordRef.current = false;
      return rawStream;
    }

    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const maxDim = 1280;
    const downScale = Math.min(1, maxDim / Math.max(vw, vh));
    const evenW = Math.max(2, Math.round((vw * downScale) / 2) * 2);
    const evenH = Math.max(2, Math.round((vh * downScale) / 2) * 2);

    bakedOnRecordRef.current = needEffectBake;
    const canvas = document.createElement('canvas');
    canvas.width = evenW;
    canvas.height = evenH;
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) {
      bakedOnRecordRef.current = false;
      return rawStream;
    }

    const mirror = actualFacingMode === 'user';
    const filterCss = combinedFilterCss;
    const targetFps = streamFpsRef.current >= 50 ? 60 : 30;
    const minFrameMs = 1000 / targetFps;
    let lastDrawTs = 0;
    const recStartMs = performance.now();
    const recTracker = needEffectBake ? new LightweightFaceTracker() : null;
    let recFirstFrame = true;

    const renderNativeFrame = () => {
      ctx.save();
      if (filterCss) {
        ctx.filter = filterCss;
      }
      if (mirror) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      if (beautyPresetActive) {
        drawBeautyOverlayTintOnCanvas(ctx, canvas.width, canvas.height, effectiveFilterPreset);
      }

      if (needEffectBake && recTracker) {
        const box = recTracker.detectFromSource(videoEl, mirror, recFirstFrame ? 0 : 14, canvas.width, canvas.height);
        recFirstFrame = false;
        const tSec = (performance.now() - recStartMs) / 1000;
        const effectiveInt = beautyIntensity > 0 ? beautyIntensity : 75;
        if (beautyPresetActive) {
          drawBeautyPresetOnCanvas(
            ctx,
            canvas.width,
            canvas.height,
            box,
            beautyFilterId,
            effectiveInt,
            tSec,
            videoEl,
            mirror
          );
        }
        if (beautyActive) {
          drawFaceEffectsOnCanvas(
            ctx,
            canvas.width,
            canvas.height,
            box,
            faceEffects,
            effectiveInt,
            tSec,
            videoEl,
            mirror
          );
        }
      }
    };

    const vidWithFrameCb = videoEl as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };
    if (typeof vidWithFrameCb.requestVideoFrameCallback === 'function') {
      const onVideoFrame = () => {
        renderNativeFrame();
        videoFrameCbIdRef.current = vidWithFrameCb.requestVideoFrameCallback!(onVideoFrame);
      };
      renderNativeFrame();
      videoFrameCbIdRef.current = vidWithFrameCb.requestVideoFrameCallback(onVideoFrame);
    } else {
      const drawFrame = (now: number) => {
        if (now - lastDrawTs >= minFrameMs - 2) {
          lastDrawTs = now;
          renderNativeFrame();
        }
        canvasRafRef.current = requestAnimationFrame(drawFrame);
      };
      renderNativeFrame();
      canvasRafRef.current = requestAnimationFrame(drawFrame);
    }

    const composed = canvas.captureStream(targetFps);
    canvasStreamRef.current = composed;
    const tracks = [...composed.getVideoTracks(), ...rawStream.getAudioTracks()];
    return new MediaStream(tracks);
  };

  const capturePhotoWithEffects = (keepCameraRunning = false) => {
    const videoEl = videoPreviewRef.current;
    if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return;

    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const maxDim = 1440;
    const downScale = Math.min(1, maxDim / Math.max(vw, vh));
    const targetW = Math.max(2, Math.round(vw * downScale));
    const targetH = Math.max(2, Math.round(vh * downScale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mirror = actualFacingMode === 'user';

    ctx.save();
    if (combinedFilterCss) {
      ctx.filter = combinedFilterCss;
    }
    if (mirror) {
      ctx.translate(targetW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(videoEl, 0, 0, targetW, targetH);
    ctx.restore();

    if (beautyPresetActive) {
      drawBeautyOverlayTintOnCanvas(ctx, targetW, targetH, effectiveFilterPreset);
    }

    if (anyBeautyRunning) {
      const tracker = faceTrackerRef.current || new LightweightFaceTracker();
      const box = tracker.detectFromSource(videoEl, mirror, 0, targetW, targetH);
      const effectiveInt = beautyIntensity > 0 ? beautyIntensity : 75;
      if (beautyPresetActive) {
        drawBeautyPresetOnCanvas(ctx, targetW, targetH, box, beautyFilterId, effectiveInt, 0.4, videoEl, mirror);
      }
      if (beautyActive) {
        drawFaceEffectsOnCanvas(ctx, targetW, targetH, box, faceEffects, effectiveInt, 0.4, videoEl, mirror);
      }
    }

    if (effectPreset === 'aurora-halo') {
      const g = ctx.createRadialGradient(targetW * 0.2, targetH * 0.15, 0, targetW * 0.2, targetH * 0.15, targetW * 0.7);
      g.addColorStop(0, 'rgba(34,211,238,0.22)');
      g.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, targetW, targetH);
    } else if (effectPreset === 'starlight') {
      const g = ctx.createRadialGradient(targetW * 0.5, targetH * 0.2, 0, targetW * 0.5, targetH * 0.2, targetW * 0.75);
      g.addColorStop(0, 'rgba(168,85,247,0.20)');
      g.addColorStop(1, 'rgba(168,85,247,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    setPhotoFlashPulse(true);
    window.setTimeout(() => setPhotoFlashPulse(false), 160);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        if (keepCameraRunning) {
          // Quick mid-recording snapshot downloads directly without interrupting active video recording
          const a = document.createElement('a');
          a.href = url;
          a.download = `JivLaw_Foto_${beautyFilterId}_${Date.now()}.jpg`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.setTimeout(() => URL.revokeObjectURL(url), 1500);
          setPhotoSavedNotice('Foto disimpan ke galeri!');
          window.setTimeout(() => setPhotoSavedNotice(null), 2200);
          return;
        }
        setCapturedPhotoUrl(url);
        stopCamera();
      },
      'image/jpeg',
      0.94
    );
  };

  const handleSaveCapturedPhoto = () => {
    if (!capturedPhotoUrl) return;
    const a = document.createElement('a');
    a.href = capturedPhotoUrl;
    a.download = `JivLaw_Foto_${beautyFilterId}_${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setPhotoSavedNotice('Foto tersimpan!');
    window.setTimeout(() => setPhotoSavedNotice(null), 2200);
  };

  const handleRetakePhoto = () => {
    if (capturedPhotoUrl) URL.revokeObjectURL(capturedPhotoUrl);
    setCapturedPhotoUrl(null);
    setPhotoSavedNotice(null);
  };

  const handleCapturedPhotoToEditor = async () => {
    if (!capturedPhotoUrl || photoBusy) return;
    setPhotoBusy(true);
    try {
      const img = new Image();
      img.src = capturedPhotoUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error(translateError('Gagal memuat foto')));
      });

      const nw = img.naturalWidth || 720;
      const nh = img.naturalHeight || 1280;
      const scale = Math.min(1, 1280 / Math.max(nw, nh));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(2, Math.round((nw * scale) / 2) * 2);
      canvas.height = Math.max(2, Math.round((nh * scale) / 2) * 2);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error(translateError('Canvas tidak didukung'));

      const stream = canvas.captureStream(30);
      const options = getBestRecorderOptions(30);
      let rec: MediaRecorder;
      try {
        rec = new MediaRecorder(stream, options);
      } catch {
        rec = new MediaRecorder(stream);
      }
      const chunks: Blob[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        rec.onstop = () => {
          resolve(new Blob(chunks, { type: rec.mimeType || 'video/webm' }));
        };
      });

      let rafId = 0;
      const drawStill = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        rafId = requestAnimationFrame(drawStill);
      };
      drawStill();
      rec.start(250);
      await new Promise((r) => window.setTimeout(r, 3200));
      cancelAnimationFrame(rafId);
      if (rec.state !== 'inactive') rec.stop();
      stream.getTracks().forEach((tr) => tr.stop());

      const videoBlob = await donePromise;
      const videoUrl = URL.createObjectURL(videoBlob);
      const trimmedSub = subtitleText.trim();
      const selectedAudioTrimEnd = selectedPersonalAudio
        ? Math.max(0.5, Number(Math.min(selectedPersonalAudio.durationSeconds, 4).toFixed(1)))
        : selectedSound
        ? Math.max(0.5, Number(Math.min(selectedSound.durationSeconds, 4).toFixed(1)))
        : undefined;

      onProceedToEditor({
        videoUrl,
        blob: videoBlob,
        mimeType: videoBlob.type || 'video/webm',
        fileSizeBytes: videoBlob.size,
        coverUrl: capturedPhotoUrl,
        durationSeconds: 4,
        filterPreset: 'none',
        beautyIntensity,
        faceEffects: DEFAULT_FACE_EFFECTS,
        trimStart: 0,
        trimEnd: 4,
        textOverlay: trimmedSub
          ? {
              text: trimmedSub,
              subtitle: trimmedSub,
              font: 'Plus Jakarta Sans',
              color: '#ffffff',
              animation: 'aurora-shimmer',
            }
          : null,
        soundId: selectedPersonalAudio ? undefined : selectedSound?.id,
        soundTitle: selectedPersonalAudio
          ? selectedPersonalAudio.fileName
          : selectedSound
          ? `${selectedSound.title} — ${selectedSound.artist}`
          : t.create.originalSoundTitle,
        soundUrl: selectedPersonalAudio?.objectUrl || selectedSound?.audioUrl,
        soundOwnerId: selectedPersonalAudio ? currentUser?.id : selectedSound?.ownerId || currentUser?.id,
        personalAudioId: selectedPersonalAudio?.id,
        personalAudioBlob: selectedPersonalAudio?.blob,
        personalAudioName: selectedPersonalAudio?.fileName,
        personalAudioFormat: selectedPersonalAudio?.format,
        personalAudioDuration: selectedPersonalAudio?.durationSeconds,
        isPersonalAudio: Boolean(selectedPersonalAudio),
        audioTrimStart: 0,
        audioTrimEnd: selectedAudioTrimEnd,
        audioOffsetSeconds: 0,
        audioDirty: Boolean(selectedPersonalAudio || selectedSound),
        volumeMusic: selectedPersonalAudio ? 80 : 70,
        volumeOriginal: 0,
      });
    } catch {
      setPhotoSavedNotice(
        t.create.savePhotoFallbackHint || 'Gunakan Simpan Foto untuk menyimpan ke galeri.'
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const beginActualRecording = () => {
    if (!streamRef.current) return;
    setActiveTray('none');
    setShowSoundPicker(false);
    setCollabStatus(null);
    chunksRef.current = [];
    if (collab?.mode === 'duet' && duetVideoRef.current) {
      duetVideoRef.current.currentTime = 0;
      duetVideoRef.current.muted = false;
      void duetVideoRef.current.play().catch(() => undefined);
    }
    const targetStream = buildVerticalRecordStream(streamRef.current);
    const options = getBestRecorderOptions(streamFpsRef.current);
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(targetStream, options);
    } catch {
      recorder = new MediaRecorder(targetStream);
    }
    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      cleanupRecordingPipeline();
      const mime = recorder.mimeType || options.mimeType || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: mime });
      chunksRef.current = [];
      const url = URL.createObjectURL(blob);
      setBakedOnRecord(bakedOnRecordRef.current);
      setRecordedBlob(blob);
      setRecordedUrl(url);
      setIsRecording(false);
      stopCamera();
    };

    recorder.onerror = () => {
      cleanupRecordingPipeline();
      if (timerIntervalRef.current) {
        window.clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      chunksRef.current = [];
      setIsRecording(false);
    };

    recorder.start(1000);
    setIsRecording(true);
    lastElapsedSecRef.current = 0;
    setElapsedSec(0);

    const started = Date.now();
    timerIntervalRef.current = window.setInterval(() => {
      const sec = Math.floor((Date.now() - started) / 1000);
      if (sec !== lastElapsedSecRef.current) {
        lastElapsedSecRef.current = sec;
        setElapsedSec(sec);
      }
      if (sec >= durationLimit) {
        stopRecording();
      }
    }, 250);
  };

  const handleRecordClick = () => {
    if (studioTab === 'foto' && !isRecording) {
      if (countdown > 0) {
        if (countdownIntervalRef.current) {
          window.clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        setCountdown(0);
        return;
      }
      if (timerDelay > 0) {
        setCountdown(timerDelay);
        let rem = timerDelay;
        countdownIntervalRef.current = window.setInterval(() => {
          rem -= 1;
          setCountdown(rem);
          if (rem <= 0) {
            if (countdownIntervalRef.current) {
              window.clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
            }
            capturePhotoWithEffects(false);
          }
        }, 1000);
      } else {
        capturePhotoWithEffects(false);
      }
      return;
    }

    if (isRecording) {
      stopRecording();
      return;
    }
    if (countdown > 0) {
      if (countdownIntervalRef.current) {
        window.clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      setCountdown(0);
      return;
    }
    if (timerDelay > 0) {
      setCountdown(timerDelay);
      let rem = timerDelay;
      countdownIntervalRef.current = window.setInterval(() => {
        rem -= 1;
        setCountdown(rem);
        if (rem <= 0) {
          if (countdownIntervalRef.current) {
            window.clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          beginActualRecording();
        }
      }, 1000);
    } else {
      beginActualRecording();
    }
  };

  const handleGalleryFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setPhotoSavedNotice(t.create.fileSizeMaxError);
      window.setTimeout(() => setPhotoSavedNotice(null), 2600);
      return;
    }
    const url = URL.createObjectURL(file);
    setBakedOnRecord(false);
    setRecordedBlob(file);
    setRecordedUrl(url);
    stopCamera();
  };

  const handleMultiGalleryFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 20);
    e.target.value = '';
    if (files.length === 0) return;
    setShowUploadMenu(false);
    stopCamera();
    if (onOpenMultiMerge) {
      onOpenMultiMerge(files);
    }
  };

  const handleDiscard = () => {
    stopStandaloneAudioPreview();
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setBakedOnRecord(false);
    setRecordedUrl(null);
    setRecordedBlob(null);
    setRecordedSize({ width: 0, height: 0 });
    setRecordedDurationSec(0);
    setElapsedSec(0);
  };

  const handleNextToEditor = async () => {
    if (!recordedUrl) return;
    stopStandaloneAudioPreview();
    const trimmedSub = subtitleText.trim();
    const effectiveDur = Math.max(2, Math.round(recordedDurationSec || elapsedSec || 15));

    const selectedAudioTrimEnd = selectedPersonalAudio
      ? Math.max(0.5, Number(Math.min(selectedPersonalAudio.durationSeconds, effectiveDur).toFixed(1)))
      : selectedSound
      ? Math.max(0.5, Number(Math.min(selectedSound.durationSeconds, effectiveDur).toFixed(1)))
      : undefined;

    if (collab?.mode === 'stitch') {
      if (!currentUser) {
        onRequireAuth?.();
        return;
      }
      if (!recordedBlob) {
        setCollabStatus(t.create.stitchNeedClipError);
        return;
      }
      setCollabBusy(true);
      setCollabStatus(t.create.stitchUploadingStatus);
      try {
        const rawRes = await authFetch('/api/upload-raw', {
          method: 'POST',
          headers: {
            'Content-Type': recordedBlob.type || 'video/webm',
          },
          body: recordedBlob,
        });
        if (!rawRes.ok) {
          const rawErr = await parseResponseErrorBody(rawRes);
          throw new Error(rawErr.error || t.create.stitchUploadFailedError);
        }
        const rawJson = (await rawRes.json().catch(() => ({}))) as { url?: string };
        if (!rawJson.url) {
          throw new Error(t.create.stitchUploadFailedError);
        }

        const start = collab.stitchStart ?? 0;
        const end = collab.stitchEnd ?? 5;
        const continuationDur = Math.max(1, elapsedSec || 10);

        const mergeRes = await apiFetch<{ jobId: string }>('/api/videos/merge', {
          method: 'POST',
          body: JSON.stringify({
            clips: [
              {
                videoUrl: collab.sourcePost.videoUrl,
                trimStart: start,
                trimEnd: end,
                keepSource: true,
              },
              {
                videoUrl: rawJson.url,
                trimStart: 0,
                trimEnd: continuationDur,
                keepSource: false,
              },
            ],
            transition: 'none',
          }),
        });

        let finalMergedUrl = '';
        let finalDur = Math.round(end - start + continuationDur);
        for (let attempt = 0; attempt < 90; attempt += 1) {
          await new Promise((r) => window.setTimeout(r, 700));
          const job = await apiFetch<{
            status: 'queued' | 'processing' | 'done' | 'error';
            percent?: number;
            videoUrl?: string;
            durationSeconds?: number;
            error?: string;
          }>(`/api/videos/merge/${mergeRes.jobId}`);
          setCollabStatus(fmt(t.create.stitchMergingProgress, { percent: job.percent ?? 0 }));
          if (job.status === 'done' && job.videoUrl) {
            finalMergedUrl = job.videoUrl;
            if (job.durationSeconds) finalDur = job.durationSeconds;
            break;
          }
          if (job.status === 'error') {
            throw new Error(job.error || t.create.stitchMergeFailedError);
          }
        }
        if (!finalMergedUrl) {
          throw new Error(t.create.stitchTimeoutError);
        }

        const stitchDur = Math.max(2, finalDur);
        onProceedToEditor({
          videoUrl: finalMergedUrl,
          sourceVideoUrl: finalMergedUrl,
          coverUrl: collab.sourcePost.coverUrl,
          durationSeconds: stitchDur,
          filterPreset: effectiveFilterPreset,
          beautyIntensity,
          faceEffects,
          trimStart: 0,
          trimEnd: stitchDur,
          textOverlay: trimmedSub
            ? {
                text: trimmedSub,
                subtitle: trimmedSub,
                font: 'Plus Jakarta Sans',
                color: '#ffffff',
                animation: 'aurora-shimmer',
              }
            : null,
          soundId: selectedPersonalAudio ? undefined : selectedSound?.id || collab.sourcePost.soundId,
          soundTitle: selectedPersonalAudio
            ? selectedPersonalAudio.fileName
            : selectedSound
            ? `${selectedSound.title} — ${selectedSound.artist}`
            : collab.sourcePost.soundTitle,
          soundUrl: selectedPersonalAudio?.objectUrl || selectedSound?.audioUrl,
          soundOwnerId: selectedPersonalAudio
            ? currentUser?.id
            : selectedSound?.ownerId ||
              selectedSound?.owner?.id ||
              collab.sourcePost.soundOwnerId ||
              collab.sourcePost.authorId,
          personalAudioId: selectedPersonalAudio?.id,
          personalAudioBlob: selectedPersonalAudio?.blob,
          personalAudioName: selectedPersonalAudio?.fileName,
          personalAudioFormat: selectedPersonalAudio?.format,
          personalAudioDuration: selectedPersonalAudio?.durationSeconds,
          isPersonalAudio: Boolean(selectedPersonalAudio),
          audioTrimStart: 0,
          audioTrimEnd: selectedPersonalAudio
            ? Math.max(0.5, Number(Math.min(selectedPersonalAudio.durationSeconds, stitchDur).toFixed(1)))
            : selectedSound
            ? Math.max(0.5, Number(Math.min(selectedSound.durationSeconds, stitchDur).toFixed(1)))
            : undefined,
          audioOffsetSeconds: 0,
          audioDirty: Boolean(selectedPersonalAudio || selectedSound),
          volumeMusic: selectedPersonalAudio ? 80 : 70,
          volumeOriginal: 100,
          collabCaption: fmt(t.create.stitchCaptionPrefix, {
            username: collab.sourcePost.author.username,
          }),
        });
      } catch (err) {
        const msg = (err as Error).message;
        setCollabStatus(msg ? translateError(msg) : t.create.stitchProcessFailedError);
      } finally {
        setCollabBusy(false);
      }
      return;
    }

    onProceedToEditor({
      videoUrl: recordedUrl,
      blob: recordedBlob || undefined,
      fileName: recordedBlob instanceof File ? recordedBlob.name : undefined,
      mimeType: recordedBlob?.type || undefined,
      fileSizeBytes: recordedBlob?.size || undefined,
      coverUrl:
        collab?.sourcePost.coverUrl || '/src/assets/images/video_aurora_dance_1794529697917.jpg',
      durationSeconds: effectiveDur,
      filterPreset: bakedOnRecord ? 'none' : effectiveFilterPreset,
      beautyIntensity,
      faceEffects: bakedOnRecord ? DEFAULT_FACE_EFFECTS : faceEffects,
      trimStart: 0,
      trimEnd: effectiveDur,
      textOverlay: trimmedSub
        ? {
            text: trimmedSub,
            subtitle: trimmedSub,
            font: 'Plus Jakarta Sans',
            color: '#ffffff',
            animation: 'aurora-shimmer',
          }
        : null,
      soundId: selectedPersonalAudio ? undefined : selectedSound?.id || collab?.sourcePost.soundId,
      soundTitle: selectedPersonalAudio
        ? selectedPersonalAudio.fileName
        : selectedSound
        ? `${selectedSound.title} — ${selectedSound.artist}`
        : collab?.mode === 'duet'
        ? collab.sourcePost.soundTitle
        : t.create.originalSoundTitle,
      soundUrl: selectedPersonalAudio?.objectUrl || selectedSound?.audioUrl,
      soundOwnerId: selectedPersonalAudio
        ? currentUser?.id
        : selectedSound?.ownerId ||
          selectedSound?.owner?.id ||
          collab?.sourcePost.soundOwnerId ||
          collab?.sourcePost.authorId ||
          currentUser?.id,
      personalAudioId: selectedPersonalAudio?.id,
      personalAudioBlob: selectedPersonalAudio?.blob,
      personalAudioName: selectedPersonalAudio?.fileName,
      personalAudioFormat: selectedPersonalAudio?.format,
      personalAudioDuration: selectedPersonalAudio?.durationSeconds,
      isPersonalAudio: Boolean(selectedPersonalAudio),
      audioTrimStart: 0,
      audioTrimEnd: selectedAudioTrimEnd,
      audioOffsetSeconds: 0,
      audioDirty: Boolean(selectedPersonalAudio || selectedSound),
      volumeMusic: selectedPersonalAudio ? 80 : 70,
      volumeOriginal: 100,
      collabCaption:
        collab?.mode === 'duet'
          ? fmt(t.create.duetCaptionPrefix, { username: collab.sourcePost.author.username })
          : undefined,
    });
  };

  const activeEffectOverlay = STUDIO_EFFECTS.find((ef) => ef.id === effectPreset)?.overlayClass || '';
  const flashActive = torchEnabled || screenFlashEnabled;
  const progressRatio = Math.min(1, elapsedSec / Math.max(1, durationLimit));
  const ringCircumference = 2 * Math.PI * 35;

  return (
    <div
      onClick={() => {
        if (!attemptedFullscreenRef.current && !document.fullscreenElement) {
          attemptedFullscreenRef.current = true;
          void enterImmersiveFullscreen();
        }
      }}
      className="fixed inset-0 z-40 w-[100vw] h-[100dvh] m-0 p-0 flex items-center justify-center aurora-canvas-dark overflow-hidden select-none touch-manipulation"
    >
      {/* Fullscreen 100vw × 100dvh edge-to-edge camera stage across all mobile screen sizes */}
      <div
        ref={stageRef}
        className="relative w-full h-full m-0 p-0 flex items-center justify-center overflow-hidden touch-manipulation"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,.mp4,.mov,.webm,.m4v,.3gp,.mkv,.avi"
          onChange={handleGalleryFile}
          className="hidden"
        />
        <input
          ref={multiFileInputRef}
          type="file"
          multiple
          accept="video/mp4,video/webm,video/quicktime,video/*"
          onChange={handleMultiGalleryFiles}
          className="hidden"
        />
        <input
          ref={personalAudioInputRef}
          type="file"
          multiple
          accept={SUPPORTED_PERSONAL_AUDIO_ACCEPT}
          onChange={handlePickPersonalAudioFiles}
          className="hidden"
        />
        <audio ref={previewAudioRef} className="hidden" />

        {/* LIVE / RECORDED VIDEO OR PHOTO STAGE */}
        {capturedPhotoUrl ? (
          <div className="relative w-full h-full m-0 p-0 flex items-center justify-center overflow-hidden">
            <img
              src={capturedPhotoUrl}
              alt="Hasil Foto JivLaw"
              className="w-full h-full object-cover object-center"
            />
            {photoSavedNotice && (
              <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 rounded-full bg-slate-950/80 border border-cyan-300/60 px-4 py-1.5 text-xs font-semibold text-cyan-200 shadow-lg">
                {photoSavedNotice}
              </div>
            )}
          </div>
        ) : recordedUrl ? (
          <div className="relative z-[1] flex items-center justify-center overflow-hidden" style={recordedFrameStyle}>
            <video
              ref={recordedVideoRef}
              src={recordedUrl}
              preload="auto"
              controls
              autoPlay
              loop
              playsInline
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) {
                  setRecordedDurationSec(Math.round(dur));
                }
                if (e.currentTarget.videoWidth > 0 && e.currentTarget.videoHeight > 0) {
                  setRecordedSize({
                    width: e.currentTarget.videoWidth,
                    height: e.currentTarget.videoHeight,
                  });
                }
                handleVideoMetadata(e);
              }}
              onPlay={() => {
                const aud = previewAudioRef.current;
                const activeAudioUrl = selectedPersonalAudio?.objectUrl || selectedSound?.audioUrl;
                if (aud && activeAudioUrl && !previewAudioId) {
                  if (aud.src !== activeAudioUrl) aud.src = activeAudioUrl;
                  aud.volume = selectedPersonalAudio ? 0.8 : 0.7;
                  aud.currentTime = recordedVideoRef.current?.currentTime || 0;
                  void aud.play().catch(() => undefined);
                }
              }}
              onPause={() => {
                if (previewAudioRef.current && !previewAudioId) {
                  previewAudioRef.current.pause();
                }
              }}
              onSeeked={() => {
                const aud = previewAudioRef.current;
                const activeAudioUrl = selectedPersonalAudio?.objectUrl || selectedSound?.audioUrl;
                if (aud && activeAudioUrl && !previewAudioId && recordedVideoRef.current) {
                  aud.currentTime = Math.min(
                    recordedVideoRef.current.currentTime,
                    Math.max(0.1, aud.duration || 999)
                  );
                }
              }}
              style={{
                filter: !bakedOnRecord && combinedFilterCss ? combinedFilterCss : undefined,
              }}
              className="w-full h-full object-cover object-center"
            />
            {!bakedOnRecord && beautyOverlayTint && (
              <div className="absolute inset-0 z-[2] pointer-events-none" style={beautyOverlayTint} />
            )}
            {!bakedOnRecord && (
              <canvas
                ref={faceOverlayCanvasRef}
                width={360}
                height={640}
                className="absolute inset-0 z-[2] w-full h-full pointer-events-none"
              />
            )}
            {activeEffectOverlay && (
              <div className={`absolute inset-0 z-[2] pointer-events-none ${activeEffectOverlay}`} />
            )}
          </div>
        ) : permissionState === 'denied' ? (
          <div className="p-6 text-center space-y-3 max-w-sm z-10">
            <div className="w-14 h-14 mx-auto rounded-full aurora-studio-ring flex items-center justify-center">
              <Aperture className="w-7 h-7 text-cyan-300" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">{t.create.cameraPermissionTitle}</h3>
            <p className="text-xs text-slate-200 leading-relaxed">{permissionError}</p>
            <div className="rounded-2xl holo-glass p-3.5 text-start text-[11px] text-slate-200 space-y-1">
              <p>{t.create.permStep1}</p>
              <p>{t.create.permStep2}</p>
              <p>{t.create.permStep3}</p>
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <button
                type="button"
                onClick={() => initCamera(facingMode)}
                className="min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950"
              >
                {t.create.retryBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowUploadMenu(true)}
                className="min-h-[44px] px-4 rounded-xl holo-glass text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <ImageIcon className="w-4 h-4" />
                {t.create.uploadGalleryBtn}
              </button>
            </div>
          </div>
        ) : collab?.mode === 'duet' ? (
          <>
            {/* DUET 50/50 SPLIT-SCREEN STAGE */}
            <div className="absolute inset-0 z-[1] grid grid-cols-2 w-full h-full">
              <div className="relative w-full h-full overflow-hidden border-r border-cyan-300/60">
                <video
                  ref={videoPreviewRef}
                  autoPlay
                  muted
                  playsInline
                  disablePictureInPicture
                  disableRemotePlayback
                  onLoadedMetadata={handleVideoMetadata}
                  onLoadedData={markStreamPlaying}
                  onCanPlay={markStreamPlaying}
                  onPlaying={markStreamPlaying}
                  onDoubleClick={handleFlipCamera}
                  style={{
                    filter: combinedFilterCss || undefined,
                    transform: actualFacingMode === 'user' ? 'scaleX(-1)' : undefined,
                    backfaceVisibility: 'hidden',
                  }}
                  className="w-full h-full object-cover object-center"
                />
                {beautyOverlayTint && (
                  <div className="absolute inset-0 z-[2] pointer-events-none" style={beautyOverlayTint} />
                )}
                <canvas
                  ref={faceOverlayCanvasRef}
                  width={360}
                  height={640}
                  className="absolute inset-0 z-[2] w-full h-full pointer-events-none"
                />
              </div>
              <div className="relative w-full h-full overflow-hidden bg-slate-950">
                <video
                  ref={duetVideoRef}
                  src={collab.sourcePost.videoUrl}
                  crossOrigin="anonymous"
                  loop
                  playsInline
                  className="w-full h-full object-cover object-center"
                />
                <span className="pointer-events-none absolute top-16 right-3 rounded-lg bg-slate-950/65 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 border border-cyan-300/35">
                  @{collab.sourcePost.author.username}
                </span>
              </div>
            </div>

            {(!isStreamPlaying || permissionState === 'requesting' || isSwitchingCamera) && (
              <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2 pointer-events-none">
                <div className="w-12 h-12 rounded-full aurora-studio-ring flex items-center justify-center animate-spin">
                  <Aperture className="w-6 h-6 text-cyan-300" />
                </div>
                <span className="text-xs font-medium text-white/85 drop-shadow">{t.create.preparingDuet}</span>
              </div>
            )}

            {activeEffectOverlay && (
              <div className={`absolute inset-0 z-[2] pointer-events-none transition-opacity duration-200 ${activeEffectOverlay}`} />
            )}
          </>
        ) : (
          <>
            {/* Primary fullscreen 100vw × 100dvh stage with object-cover & aligned Beauty/AR canvas */}
            <div
              className="relative z-[1] flex items-center justify-center overflow-hidden"
              style={liveFrameStyle}
              onClick={() => {
                if (activeTray !== 'none') setActiveTray('none');
                if (showSoundPicker) setShowSoundPicker(false);
              }}
              onDoubleClick={handleFlipCamera}
            >
              <video
                ref={videoPreviewRef}
                autoPlay
                muted
                playsInline
                disablePictureInPicture
                disableRemotePlayback
                onLoadedMetadata={handleVideoMetadata}
                onLoadedData={markStreamPlaying}
                onCanPlay={markStreamPlaying}
                onPlaying={markStreamPlaying}
                style={{
                  filter: combinedFilterCss || undefined,
                  transform: actualFacingMode === 'user' ? 'scaleX(-1)' : undefined,
                  backfaceVisibility: 'hidden',
                }}
                className="w-full h-full object-cover object-center"
              />

              {/* Beauty Tint Glaze + Live Face Effects Canvas Overlay (exact 1:1 with video frame) */}
              {beautyOverlayTint && (
                <div
                  className="absolute inset-0 z-[2] pointer-events-none"
                  style={beautyOverlayTint}
                />
              )}
              <canvas
                ref={faceOverlayCanvasRef}
                width={360}
                height={640}
                className="absolute inset-0 z-[2] w-full h-full pointer-events-none"
              />

              {/* Optional AR Studio Effect Overlay */}
              {activeEffectOverlay && (
                <div className={`absolute inset-0 z-[2] pointer-events-none transition-opacity duration-200 ${activeEffectOverlay}`} />
              )}
            </div>

            {/* Smooth startup readiness indicator while camera hardware initializes */}
            {(!isStreamPlaying || permissionState === 'requesting' || isSwitchingCamera) && (
              <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2 pointer-events-none">
                <div className="w-12 h-12 rounded-full aurora-studio-ring flex items-center justify-center animate-spin">
                  <Aperture className="w-6 h-6 text-cyan-300" />
                </div>
                <span className="text-xs font-medium text-white/85 drop-shadow">{t.create.preparingCamera}</span>
              </div>
            )}

            {/* Soft Screen Fill-Flash Overlay for Front Camera */}
            {screenFlashEnabled && !torchSupported && (
              <div className="absolute inset-0 z-[3] pointer-events-none ring-[14px] ring-inset ring-white/45 bg-white/10" />
            )}

            {/* Instant Photo Capture Shutter Pulse */}
            {photoFlashPulse && (
              <div className="absolute inset-0 z-[4] pointer-events-none bg-white/80 transition-opacity duration-150" />
            )}

            {/* Saved snapshot notification badge */}
            {photoSavedNotice && (
              <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 rounded-full bg-slate-950/85 border border-cyan-300/60 px-4 py-1.5 text-xs font-semibold text-cyan-200 shadow-lg pointer-events-none">
                {photoSavedNotice}
              </div>
            )}
          </>
        )}

        {/* TOP BAR: Circular Aurora Close (X) + Center Sound Capsule (♫ Tambah suara >) */}
        <div className="absolute top-0 left-0 right-0 z-20 pt-safe px-3.5 pt-3 flex items-center justify-between gap-2 pointer-events-none">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onCancel();
            }}
            aria-label={t.create.closeStudioAria}
            className="pointer-events-auto w-11 h-11 rounded-full aurora-studio-ring flex items-center justify-center text-white hover:scale-105 active:scale-95 transition"
          >
            <X className="w-5 h-5 stroke-[2.2]" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveTray('none');
              setShowSoundPicker((s) => !s);
            }}
            className="pointer-events-auto min-h-[40px] px-4 rounded-full aurora-studio-ring inline-flex items-center gap-2 text-xs font-semibold text-white hover:brightness-110 active:scale-95 transition"
          >
            <Music className="w-4 h-4 text-cyan-200 shrink-0" />
            <span className="max-w-[160px] truncate">
              {selectedPersonalAudio
                ? selectedPersonalAudio.fileName
                : selectedSound
                ? selectedSound.title
                : t.create.addSoundBtn}
            </span>
            <ChevronRight className="w-4 h-4 text-white/85 shrink-0 rtl:rotate-180" />
          </button>

          <div className="w-11 shrink-0" aria-hidden="true" />
        </div>

        {/* Floating Sound Picker Drawer */}
        {showSoundPicker && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-16 left-3 right-3 z-30 rounded-2xl holo-glass holo-border p-3 space-y-2.5 backdrop-blur-xl max-h-[64vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-white">{t.create.pickStudioMusicTitle}</p>
                <p className="text-[10px] text-slate-300">{t.editor.supportedFormatsHint}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopStandaloneAudioPreview();
                  setShowSoundPicker(false);
                }}
                className="min-h-[40px] px-3 rounded-xl text-xs text-cyan-200 hover:bg-white/10"
              >
                {t.create.closeBtn}
              </button>
            </div>

            {/* Official Phone Picker & Local vs Built-in Music Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busyAudioImport}
                onClick={() => personalAudioInputRef.current?.click()}
                className="min-h-[44px] px-3 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.editor.musicFromPhoneBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioAudioTab('local')}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition ${
                  studioAudioTab === 'local'
                    ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                    : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                }`}
              >
                <ListMusic className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.editor.myLocalSoundsBtn}</span>
                <span className="tabular-nums text-[11px] opacity-80">({personalTracks.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
              <button
                type="button"
                onClick={() => setStudioAudioTab('local')}
                className={`flex-1 min-h-[36px] rounded-xl text-[11px] font-semibold transition ${
                  studioAudioTab === 'local'
                    ? 'bg-white/15 text-cyan-200'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {t.editor.myLocalSoundsBtn}
              </button>
              <button
                type="button"
                onClick={() => setStudioAudioTab('builtin')}
                className={`flex-1 min-h-[36px] rounded-xl text-[11px] font-semibold transition ${
                  studioAudioTab === 'builtin'
                    ? 'bg-white/15 text-cyan-200'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {t.editor.builtinSoundsTab}
              </button>
            </div>

            {audioNotice && (
              <p className="text-[11px] text-amber-200 px-1">{audioNotice}</p>
            )}

            {(selectedSound || selectedPersonalAudio) && (
              <button
                type="button"
                onClick={() => {
                  stopStandaloneAudioPreview();
                  setSelectedSound(null);
                  setSelectedPersonalAudio(null);
                  setShowSoundPicker(false);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between text-xs text-rose-200 bg-rose-500/10 hover:bg-rose-500/20"
              >
                <span>{t.create.useCameraOriginalSound}</span>
                <span>{t.create.resetBtn}</span>
              </button>
            )}

            {studioAudioTab === 'local' ? (
              <div className="space-y-1.5">
                {personalTracks.length === 0 ? (
                  <p className="text-xs text-slate-300 px-2 py-3 text-center">
                    {t.editor.personalAudioEmpty}
                  </p>
                ) : (
                  personalTracks.map((tr) => {
                    const isSelected = selectedPersonalAudio?.id === tr.id;
                    const isPreviewing = previewAudioId === tr.id;
                    return (
                      <div
                        key={tr.id}
                        className={`w-full min-h-[48px] px-2 py-1.5 rounded-xl flex items-center gap-2 border transition ${
                          isSelected
                            ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-100'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleAudioPreview(tr.id, tr.objectUrl)}
                          aria-label={
                            isPreviewing
                              ? t.editor.previewAudioPauseAria
                              : t.editor.previewAudioPlayAria
                          }
                          className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 flex items-center justify-center text-cyan-200 shrink-0"
                        >
                          {isPreviewing ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            stopStandaloneAudioPreview();
                            setSelectedPersonalAudio(tr);
                            setSelectedSound(null);
                            setShowSoundPicker(false);
                          }}
                          className="flex-1 min-w-0 text-start py-1"
                        >
                          <p className="text-xs font-semibold truncate">{tr.fileName}</p>
                          <p className="text-[11px] text-slate-300 tabular-nums">
                            {tr.format} · {formatAudioClock(tr.durationSeconds)} · {formatAudioSize(tr.sizeBytes)}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePersonalTrack(tr.id)}
                          aria-label={t.editor.deleteAudioAria}
                          className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-rose-300 hover:bg-rose-500/20 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                {sounds.map((s) => {
                  const isSelected = !selectedPersonalAudio && selectedSound?.id === s.id;
                  const isPreviewing = previewAudioId === s.id;
                  return (
                    <div
                      key={s.id}
                      className={`w-full min-h-[46px] px-2 py-1 rounded-xl flex items-center gap-2 border transition ${
                        isSelected
                          ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-100'
                      }`}
                    >
                      {s.audioUrl && (
                        <button
                          type="button"
                          onClick={() => handleToggleAudioPreview(s.id, s.audioUrl)}
                          aria-label={
                            isPreviewing
                              ? t.editor.previewAudioPauseAria
                              : t.editor.previewAudioPlayAria
                          }
                          className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 flex items-center justify-center text-cyan-200 shrink-0"
                        >
                          {isPreviewing ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          stopStandaloneAudioPreview();
                          setSelectedSound(s);
                          setSelectedPersonalAudio(null);
                          setShowSoundPicker(false);
                        }}
                        className="flex-1 min-w-0 text-start py-1 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate">
                          {s.title} — {s.artist}
                        </span>
                        <span className="tabular-nums text-[11px] text-slate-300 shrink-0">
                          {formatAudioClock(s.durationSeconds)}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Collab Mode & Stitch Merging Indicator */}
        {(collab || collabStatus) && !isRecording && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 max-w-[90%] rounded-xl holo-glass border border-cyan-300/40 px-3.5 py-1.5 text-[11px] font-semibold text-cyan-100 text-center shadow-lg">
            {collabStatus
              ? collabStatus
              : collab?.mode === 'duet'
              ? fmt(t.create.duetBanner, { username: collab.sourcePost.author.username })
              : fmt(t.create.stitchBanner, {
                  username: collab?.sourcePost.author.username || '',
                  start: (collab?.stitchStart ?? 0).toFixed(1),
                  end: (collab?.stitchEnd ?? 5).toFixed(1),
                })}
          </div>
        )}

        {/* Live Recording Timer Pill */}
        {isRecording && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 rounded-full bg-rose-600/90 border border-white/25 px-3.5 py-1 text-xs font-mono font-semibold text-white tabular-nums shadow-lg">
            REC {elapsedSec}{t.common.secondsShort} / {durationLimit === 300 ? `5${t.common.minutesShort}` : `${durationLimit}${t.common.secondsShort}`}
          </div>
        )}

        {/* Live Subtitle Preview Badge (when user sets caption in Subtitle tool) */}
        {subtitleText.trim() && !recordedUrl && (
          <div className="absolute bottom-[230px] left-1/2 -translate-x-1/2 z-15 max-w-[82%] px-3.5 py-1.5 rounded-xl bg-transparent border border-cyan-300/50 text-center pointer-events-none">
            <p className="text-xs font-medium text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">{subtitleText}</p>
          </div>
        )}

        {/* Countdown Overlay */}
        {countdown > 0 && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/35 pointer-events-none">
            <span className="font-display text-8xl font-bold text-cyan-300 drop-shadow-[0_4px_24px_rgba(34,211,238,0.7)] tabular-nums">
              {countdown}
            </span>
          </div>
        )}

        {/* RIGHT VERTICAL STUDIO RAIL (6 Circular Aurora Glass Buttons: Balik, Filter, Timer, Efek, Kecantikan, Flash) */}
        {!recordedUrl && !capturedPhotoUrl && permissionState === 'granted' && (
          <div className="absolute right-2 top-[58px] mt-safe z-20 flex flex-col items-center gap-1 sm:gap-1.5">
            {/* 1. Balik */}
            <button
              type="button"
              onClick={handleFlipCamera}
              disabled={isSwitchingCamera || isRecording || countdown > 0}
              aria-busy={isSwitchingCamera}
              aria-label={t.create.flipCamAria}
              className="min-w-[44px] min-h-[40px] flex flex-col items-center justify-center group active:scale-95 transition disabled:opacity-65"
            >
              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full aurora-studio-ring flex items-center justify-center text-white group-hover:brightness-110">
                <RefreshCw className={`w-[18px] h-[18px] sm:w-5 sm:h-5 ${isSwitchingCamera ? 'animate-spin' : ''}`} />
              </span>
              <span className="text-[10px] sm:text-[11px] mt-0.5 font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {t.create.flipLabel}
              </span>
            </button>

            {/* 2. Filter / Beauty */}
            <button
              type="button"
              onClick={() => setActiveTray((cur) => (cur === 'beauty' ? 'none' : 'beauty'))}
              aria-label={t.create.filterAria}
              className="min-w-[48px] min-h-[44px] flex flex-col items-center justify-center group active:scale-95 transition"
            >
              <span
                className={`w-10 h-10 rounded-full aurora-studio-ring flex items-center justify-center transition ${
                  activeTray === 'beauty' || beautyFilterId !== 'none'
                    ? 'text-cyan-200 ring-2 ring-cyan-300/70'
                    : 'text-white'
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                  <circle cx="12" cy="8.5" r="4.2" stroke="currentColor" strokeWidth="1.7" />
                  <circle cx="9.2" cy="13.8" r="4.2" stroke="currentColor" strokeWidth="1.7" />
                  <circle cx="14.8" cy="13.8" r="4.2" stroke="currentColor" strokeWidth="1.7" />
                </svg>
              </span>
              <span className="text-[11px] mt-0.5 font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {t.create.filterLabel}
              </span>
            </button>

            {/* 3. Timer */}
            <button
              type="button"
              onClick={() =>
                setTimerDelay((td) => (td === 0 ? 3 : td === 3 ? 10 : td === 10 ? 15 : 0))
              }
              aria-label={t.create.timerAria}
              className="min-w-[48px] min-h-[44px] flex flex-col items-center justify-center group active:scale-95 transition"
            >
              <span
                className={`w-10 h-10 rounded-full aurora-studio-ring flex items-center justify-center transition ${
                  timerDelay > 0 ? 'text-cyan-200 ring-2 ring-cyan-300/70' : 'text-white'
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                  <path
                    d="M9.5 3h5M12 3v2.5M18.2 6.8l1.3-1.3M12 20a7.2 7.2 0 1 1 0-14.4A7.2 7.2 0 0 1 12 20Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 9.4v3.4l2.2 1.2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[11px] mt-0.5 font-medium text-white tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {timerDelay > 0 ? fmt(t.create.timerActiveLabel, { sec: timerDelay }) : t.create.timerLabel}
              </span>
            </button>

            {/* 4. Efek */}
            <button
              type="button"
              onClick={() => setActiveTray((t) => (t === 'effect' ? 'none' : 'effect'))}
              aria-label={t.create.effectAria}
              className="min-w-[48px] min-h-[44px] flex flex-col items-center justify-center group active:scale-95 transition"
            >
              <span
                className={`w-10 h-10 rounded-full aurora-studio-ring flex items-center justify-center transition ${
                  activeTray === 'effect' || effectPreset !== 'none'
                    ? 'text-fuchsia-200 ring-2 ring-fuchsia-300/70'
                    : 'text-white'
                }`}
              >
                <Wand2 className="w-[19px] h-[19px]" />
              </span>
              <span className="text-[11px] mt-0.5 font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {t.create.effectLabel}
              </span>
            </button>

            {/* 5. Kecantikan */}
            <button
              type="button"
              onClick={() => setActiveTray((cur) => (cur === 'beauty' ? 'none' : 'beauty'))}
              aria-label={t.create.beautyAria}
              className="min-w-[48px] min-h-[44px] flex flex-col items-center justify-center group active:scale-95 transition"
            >
              <span
                className={`w-10 h-10 rounded-full aurora-studio-ring flex items-center justify-center transition ${
                  activeTray === 'beauty' || beautyActive ? 'text-pink-200 ring-2 ring-pink-300/75' : 'text-white'
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                  <path
                    d="M18.5 11.5a6.8 6.8 0 1 1-6.5-6.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M9.5 14.2c.65.9 1.55 1.35 2.5 1.35s1.85-.45 2.5-1.35"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="9.8" cy="11.2" r="0.9" fill="currentColor" />
                  <circle cx="14.2" cy="11.2" r="0.9" fill="currentColor" />
                  <path
                    d="M17.5 3.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6.6-1.5Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span className="text-[11px] mt-0.5 font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {t.create.beautyLabel}
              </span>
            </button>

            {/* 6. Flash */}
            <button
              type="button"
              onClick={toggleFlash}
              aria-label={t.create.flashAria}
              className="min-w-[48px] min-h-[44px] flex flex-col items-center justify-center group active:scale-95 transition"
            >
              <span
                className={`w-10 h-10 rounded-full aurora-studio-ring flex items-center justify-center transition ${
                  flashActive ? 'text-amber-200 ring-2 ring-amber-300/80' : 'text-white'
                }`}
              >
                <Zap className={`w-5 h-5 ${flashActive ? 'fill-amber-200' : 'fill-white/90'}`} />
              </span>
              <span className="text-[11px] mt-0.5 font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {t.create.flashLabel}
              </span>
            </button>
          </div>
        )}

        {/* BOTTOM CAPTURE DECK */}
        {capturedPhotoUrl ? (
          <div className="absolute bottom-0 left-0 right-0 z-20 pb-safe px-4 pb-5 flex items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={photoBusy}
              onClick={handleRetakePhoto}
              className="min-h-[46px] px-3.5 rounded-full aurora-studio-ring text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              {t.create.retakePhotoBtn || 'Foto Ulang'}
            </button>
            <button
              type="button"
              disabled={photoBusy}
              onClick={handleSaveCapturedPhoto}
              className="min-h-[46px] px-4 rounded-full aurora-studio-ring border border-cyan-300/50 text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {t.create.savePhotoBtn || 'Simpan Foto'}
            </button>
            <button
              type="button"
              disabled={photoBusy}
              onClick={handleCapturedPhotoToEditor}
              className="flex-1 min-h-[46px] px-4 rounded-full crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              {photoBusy
                ? t.create.preparingPhotoBtn || 'Menyiapkan...'
                : t.create.continueEditBtn || 'Lanjut Edit'}
            </button>
          </div>
        ) : recordedUrl ? (
          <div className="absolute bottom-0 left-0 right-0 z-20 pb-safe px-4 pb-5 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={collabBusy}
              onClick={handleDiscard}
              className="min-h-[46px] px-4 rounded-full aurora-studio-ring text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              {t.create.rerecordBtn}
            </button>
            <button
              type="button"
              disabled={collabBusy}
              onClick={handleNextToEditor}
              className="flex-1 min-h-[46px] px-4 rounded-full crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              {collabBusy
                ? t.create.mergingBtn
                : collab?.mode === 'stitch'
                ? t.create.mergeStitchNextBtn
                : t.create.nextBtn}
            </button>
          </div>
        ) : (
          <div className="absolute bottom-0 left-0 right-0 z-20 pb-safe px-3 pb-2 flex flex-col items-center gap-1.5 sm:gap-2">
            {/* Collapsible 15 Beauty Effects & Face Filters Bottom Horizontal Panel */}
            {activeTray === 'beauty' && (
              <div
                data-testid="beauty-effects-panel"
                className="w-full max-w-lg rounded-2xl aurora-studio-ring border border-cyan-300/30 p-2.5 space-y-2 backdrop-blur-md bg-slate-950/60 shadow-[0_8px_32px_rgba(6,182,212,0.18)]"
              >
                {/* Header + Intensity Slider + Original Button */}
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-bold bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent truncate">
                      {beautyFilterId === 'none'
                        ? (t.create.beautyCameraOriginalLabel || 'Beauty Kamera · Original')
                        : `${t.create.beautyPrefixLabel || 'Beauty'} · ${activeBeautyDef.label}`}
                    </span>
                    <span className="text-[10px] font-semibold text-cyan-200/90 tabular-nums shrink-0">
                      {beautyFilterId === 'none' && !beautyActive ? '0%' : `${beautyIntensity}%`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleResetToOriginal}
                      className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition ${
                        !anyBeautyRunning
                          ? 'bg-white/25 text-white border border-cyan-300/60'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20 border border-white/15'
                      }`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      Original
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowArDetails((v) => !v)}
                      className={`min-h-[28px] px-2 rounded-full text-[10px] font-semibold transition ${
                        showArDetails || beautyActive
                          ? 'bg-pink-500/30 text-pink-200 border border-pink-300/50'
                          : 'bg-white/10 text-slate-300 border border-white/15'
                      }`}
                    >
                      AR+
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTray('none')}
                      aria-label={t.create.closeBeautyTrayAria || 'Tutup panel efek kecantikan'}
                      className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/85"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Intensity Slider (0–100%) */}
                <div className="flex items-center gap-2.5 px-1">
                  <span className="text-[10px] font-medium text-slate-300 shrink-0">
                    {t.create.intensityLabel || 'Intensitas'}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={beautyIntensity}
                    onChange={(e) => setBeautyIntensity(Number(e.target.value))}
                    aria-label={
                      t.create.beautyIntensityAria || 'Pengaturan intensitas efek wajah'
                    }
                    className="flex-1 h-1.5 accent-cyan-300 cursor-pointer"
                  />
                  <span className="text-[11px] font-bold text-cyan-200 tabular-nums w-8 text-end">
                    {beautyIntensity}%
                  </span>
                </div>

                {/* Horizontal Scrollable Strip: Original + Exact 15 Real-Time Beauty Presets */}
                <div className="w-full flex items-start gap-2.5 overflow-x-auto no-scrollbar py-0.5 px-0.5 snap-x">
                  {/* Original Button Thumbnail */}
                  <button
                    type="button"
                    onClick={handleResetToOriginal}
                    className="flex flex-col items-center gap-1 min-w-[56px] shrink-0 snap-start active:scale-95 transition"
                  >
                    <BeautyPresetThumbnail
                      motif="original"
                      swatchGradient="none"
                      active={beautyFilterId === 'none' && !beautyActive}
                    />
                    <span
                      className={`text-[10px] leading-tight text-center font-semibold truncate max-w-[60px] ${
                        beautyFilterId === 'none' && !beautyActive ? 'text-cyan-200' : 'text-white/85'
                      }`}
                    >
                      {t.editor.filterOriginal || 'Original'}
                    </span>
                  </button>

                  {/* Exact 15 Camera Beauty Presets */}
                  {CAMERA_BEAUTY_PRESETS.map((preset) => {
                    const isSelected = beautyFilterId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setBeautyFilterId(preset.id);
                          if (beautyIntensity === 0) setBeautyIntensity(75);
                        }}
                        className="flex flex-col items-center gap-1 min-w-[58px] shrink-0 snap-start active:scale-95 transition"
                      >
                        <BeautyPresetThumbnail
                          motif={preset.thumbnailMotif}
                          thumbnailUrl={preset.thumbnailUrl}
                          label={translateFilterLabel(preset.label)}
                          swatchGradient={preset.swatchGradient}
                          active={isSelected}
                        />
                        <span
                          className={`text-[10px] leading-tight text-center font-semibold truncate max-w-[64px] ${
                            isSelected ? 'text-cyan-200' : 'text-white/90'
                          }`}
                        >
                          {translateFilterLabel(preset.label)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Optional AR Face Tracking Detail Controls */}
                {showArDetails && (
                  <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {(
                        [
                          { key: 'softLighting', label: 'Soft Lighting' },
                          { key: 'faceGlow', label: 'Face Glow' },
                          { key: 'skinSmoothing', label: 'Skin Smooth' },
                          { key: 'naturalMakeup', label: 'Makeup' },
                        ] as const
                      ).map((item) => {
                        const active = faceEffects[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() =>
                              setFaceEffects((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                            }
                            className={`min-h-[30px] px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition ${
                              active
                                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                                : 'bg-slate-950/60 border border-white/20 text-white/90'
                            }`}
                          >
                            {translateFilterLabel(item.label)}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {FACE_TRACKING_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setFaceEffects((prev) => ({ ...prev, faceTracking: st.id }))}
                          className={`min-h-[28px] px-2.5 rounded-full text-[10px] font-semibold whitespace-nowrap shrink-0 transition ${
                            faceEffects.faceTracking === st.id
                              ? 'bg-cyan-400 text-slate-950 font-bold'
                              : 'bg-white/10 text-slate-200'
                          }`}
                        >
                          {translateFilterLabel(st.label)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTray === 'effect' && (
              <div className="w-full max-w-md rounded-2xl aurora-studio-ring p-2 space-y-1.5">
                <div className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {FACE_TRACKING_STYLES.map((st) => {
                    const active = faceEffects.faceTracking === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          setFaceEffects((prev) => ({
                            ...prev,
                            faceTracking: active && st.id !== 'none' ? 'none' : st.id,
                          }))
                        }
                        className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition ${
                          active
                            ? 'bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.55)]'
                            : 'bg-slate-950/60 border border-white/20 text-white/90'
                        }`}
                      >
                        {translateFilterLabel(st.label)}
                      </button>
                    );
                  })}
                </div>
                <div className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-white/10">
                  {STUDIO_EFFECTS.map((ef) => (
                    <button
                      key={ef.id}
                      type="button"
                      onClick={() => setEffectPreset(ef.id)}
                      className={`min-h-[30px] px-3 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition ${
                        effectPreset === ef.id
                          ? 'bg-white/25 border border-cyan-300/70 text-cyan-200'
                          : 'bg-white/10 text-white/85'
                      }`}
                    >
                      {translateFilterLabel(ef.label)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTray === 'subtitle' && (
              <div className="w-full max-w-sm rounded-2xl aurora-studio-ring p-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={subtitleText}
                  onChange={(e) => setSubtitleText(e.target.value)}
                  maxLength={70}
                  placeholder={t.create.subtitlePlaceholder}
                  className="flex-1 min-h-[36px] bg-slate-950/55 border border-white/20 rounded-xl px-3 text-xs text-white placeholder:text-slate-300 focus:outline-none focus:border-cyan-300"
                />
                <button
                  type="button"
                  onClick={() => setActiveTray('none')}
                  className="min-h-[36px] px-3 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-500 text-xs font-bold text-slate-950"
                >
                  {t.create.okBtn}
                </button>
              </div>
            )}

            {/* Row 1: Duration Selector Capsule (hidden cleanly in Foto mode) */}
            {studioTab !== 'foto' && (
              <div className="rounded-full bg-transparent border border-white/30 p-1 inline-flex items-center gap-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {DURATIONS.map((d) => {
                  const active = durationLimit === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDurationLimit(d)}
                      className={`min-h-[30px] px-4 rounded-full text-xs font-semibold tabular-nums whitespace-nowrap transition ${
                        active
                          ? 'bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 text-white shadow-[0_0_16px_rgba(168,85,247,0.7)]'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      {d === 300 ? `5${t.common.minutesShort}` : `${d}${t.common.secondsShort}`}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Row 2: Unggah · Holographic Aperture Shutter · Efek / Foto Snapshot */}
            <div className="w-full max-w-xs flex items-center justify-between px-2 pt-0.5">
              {/* Unggah (Left) */}
              <button
                type="button"
                onClick={() => setShowUploadMenu((v) => !v)}
                aria-label={t.create.uploadGalleryAria}
                className="min-w-[56px] min-h-[48px] flex flex-col items-center justify-center active:scale-95 transition"
              >
                <span className="w-[48px] h-[48px] rounded-2xl aurora-studio-ring flex items-center justify-center text-white">
                  <ImageIcon className="w-6 h-6" />
                </span>
                <span className="text-xs mt-1 font-medium text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
                  {t.create.uploadLabel}
                </span>
              </button>

              {/* Center Holographic Aperture Shutter (Video Record OR Photo Capture) */}
              <button
                type="button"
                onClick={handleRecordClick}
                disabled={permissionState !== 'granted'}
                aria-label={
                  studioTab === 'foto'
                    ? t.create.takePhotoWithEffectsAria || 'Ambil foto dengan efek wajah'
                    : isRecording
                      ? t.create.stopRecordAria
                      : t.create.startRecordAria
                }
                className="relative w-[70px] h-[70px] sm:w-[78px] sm:h-[78px] flex items-center justify-center disabled:opacity-40 active:scale-95 transition"
              >
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                  <defs>
                    <linearGradient id="shutter-aurora-ring" x1="6" y1="6" x2="74" y2="74" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#67E8F9" />
                      <stop offset="50%" stopColor="#A855F7" />
                      <stop offset="100%" stopColor="#F472B6" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="40"
                    cy="40"
                    r="35"
                    fill="none"
                    stroke="url(#shutter-aurora-ring)"
                    strokeWidth="3.5"
                    opacity="0.95"
                  />
                  {isRecording && (
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - progressRatio)}
                    />
                  )}
                </svg>

                <span
                  className={`flex items-center justify-center transition-all ${
                    isRecording
                      ? 'w-8 h-8 rounded-lg bg-rose-500 shadow-[0_0_22px_rgba(244,63,94,0.85)]'
                      : studioTab === 'foto'
                      ? 'w-[58px] h-[58px] rounded-full bg-gradient-to-tr from-cyan-300 via-sky-400 to-fuchsia-400 border-2 border-white/80 shadow-[0_0_24px_rgba(103,232,249,0.75)]'
                      : 'w-[58px] h-[58px] rounded-full bg-gradient-to-tr from-cyan-400/90 via-indigo-500/85 to-fuchsia-500/90 border border-white/50 shadow-[0_0_26px_rgba(168,85,247,0.75)]'
                  }`}
                >
                  {isRecording ? (
                    <Square className="w-4 h-4 fill-white text-white" />
                  ) : studioTab === 'foto' ? (
                    <Camera className="w-7 h-7 text-slate-950" />
                  ) : (
                    <Aperture className="w-8 h-8 text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]" />
                  )}
                </span>
              </button>

              {/* Right slot: Quick Photo Snapshot during video recording OR Efek Star */}
              {isRecording ? (
                <button
                  type="button"
                  onClick={() => capturePhotoWithEffects(true)}
                  aria-label={t.create.captureWhileRecordingAria || 'Ambil foto saat merekam'}
                  className="min-w-[56px] min-h-[48px] flex flex-col items-center justify-center active:scale-95 transition"
                >
                  <span className="w-[48px] h-[48px] rounded-2xl aurora-studio-ring flex items-center justify-center text-cyan-200">
                    <Camera className="w-6 h-6" />
                  </span>
                  <span className="text-xs mt-1 font-medium text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
                    {t.create.photoTabLabel || 'Foto'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTray((cur) => (cur === 'beauty' ? 'none' : 'beauty'))}
                  aria-label={t.create.pickStarEffectAria}
                  className="min-w-[56px] min-h-[48px] flex flex-col items-center justify-center active:scale-95 transition"
                >
                  <span
                    className={`w-[48px] h-[48px] rounded-2xl aurora-studio-ring flex items-center justify-center ${
                      activeTray === 'beauty' || anyBeautyRunning ? 'ring-2 ring-cyan-300/75' : ''
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
                      <defs>
                        <linearGradient id="efek-star-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#67E8F9" />
                          <stop offset="52%" stopColor="#C084FC" />
                          <stop offset="100%" stopColor="#F472B6" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M12 2.8l2.75 5.65 6.2.88-4.5 4.35 1.08 6.18L12 16.9l-5.53 2.96 1.08-6.18-4.5-4.35 6.2-.88L12 2.8Z"
                        fill="url(#efek-star-grad)"
                        stroke="#E0F2FE"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="text-xs mt-1 font-medium text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
                    {t.create.effectLabel}
                  </span>
                </button>
              )}
            </div>

            {/* Row 3: Story | Foto | Kamera | Template | LIVE Transparent Capsule */}
            <div className="relative rounded-full bg-transparent border border-white/30 px-2 py-1 inline-flex items-center gap-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              <button
                type="button"
                onClick={() => {
                  setStudioTab('story');
                  setDurationLimit(15);
                }}
                className={`relative min-h-[32px] px-2.5 text-xs whitespace-nowrap transition ${
                  studioTab === 'story' ? 'font-bold text-white' : 'font-medium text-white/75 hover:text-white'
                }`}
              >
                {t.create.tabStory}
                {studioTab === 'story' && (
                  <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_10px_#67E8F9]" />
                )}
              </button>

              <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setStudioTab('foto')}
                className={`relative min-h-[32px] px-2.5 text-xs whitespace-nowrap transition ${
                  studioTab === 'foto' ? 'font-bold text-white' : 'font-medium text-white/75 hover:text-white'
                }`}
              >
                {t.create.photoTabLabel || 'Foto'}
                {studioTab === 'foto' && (
                  <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_10px_#67E8F9]" />
                )}
              </button>

              <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setStudioTab('camera')}
                className={`relative min-h-[32px] px-2.5 text-xs whitespace-nowrap transition ${
                  studioTab === 'camera' ? 'font-bold text-white' : 'font-medium text-white/75 hover:text-white'
                }`}
              >
                {t.create.tabCamera}
                {studioTab === 'camera' && (
                  <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_10px_#67E8F9]" />
                )}
              </button>

              {onOpenTemplates && (
                <>
                  <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => {
                      stopCamera();
                      onOpenTemplates();
                    }}
                    className="min-h-[32px] px-3 text-xs font-semibold text-pink-200 hover:text-cyan-200 whitespace-nowrap transition"
                  >
                    {t.create.templateTabLabel || 'Template'}
                  </button>
                </>
              )}

              <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />

              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  if (onOpenLive) {
                    onOpenLive();
                  }
                }}
                className="min-h-[32px] px-3 text-xs font-medium text-white/80 hover:text-cyan-200 whitespace-nowrap transition"
              >
                {t.create.tabLive}
              </button>
            </div>

            {/* Row 4: Bottom-Right Subtitle Action */}
            <div className="w-full flex justify-end pe-1">
              <button
                type="button"
                onClick={() => setActiveTray((t) => (t === 'subtitle' ? 'none' : 'subtitle'))}
                className="min-h-[30px] px-1.5 inline-flex flex-col items-end justify-center text-white/95 hover:text-cyan-200 transition"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold drop-shadow">
                  <ChevronDown className="w-4 h-4" />
                  <span>{t.create.tabSubtitle}</span>
                </span>
                <span className="mt-0.5 w-full h-[2px] rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400" />
              </button>
            </div>
          </div>
        )}
        {/* Gallery Upload Mode Sheet: Pilih 1 Video vs Pilih Beberapa Video (2-20) */}
        {showUploadMenu && !recordedUrl && (
          <div
            onClick={() => setShowUploadMenu(false)}
            className="absolute inset-0 z-40 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl holo-glass holo-border p-5 pb-safe space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-white">
                  {t.create.uploadSheetTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowUploadMenu(false)}
                  aria-label={t.create.closeUploadSheetAria}
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-300">
                {t.create.uploadSheetDesc}
              </p>
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadMenu(false);
                    fileInputRef.current?.click();
                  }}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-start flex items-center justify-between text-white transition"
                >
                  <div>
                    <p className="text-xs font-bold">{t.create.pickOneTitle}</p>
                    <p className="text-[11px] text-slate-300">{t.create.pickOneDesc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0 rtl:rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowUploadMenu(false);
                    multiFileInputRef.current?.click();
                  }}
                  className="w-full min-h-[52px] px-4 rounded-2xl crystal-btn text-start flex items-center justify-between text-slate-950 transition"
                >
                  <div>
                    <p className="text-xs font-bold">{t.create.pickMultiTitle}</p>
                    <p className="text-[11px] text-slate-900/80">
                      {t.create.pickMultiDesc}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-950 shrink-0 rtl:rotate-180" />
                </button>

                {onOpenTemplates && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadMenu(false);
                      stopCamera();
                      onOpenTemplates();
                    }}
                    className="w-full min-h-[50px] px-4 rounded-2xl bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 border border-cyan-300/40 text-start flex items-center justify-between text-white transition"
                  >
                    <div>
                      <p className="text-xs font-bold">Template Video & Photo-to-Video</p>
                      <p className="text-[11px] text-cyan-200">
                        8 Template Original + Filter Kecantikan + Efek Wajah
                      </p>
                    </div>
                    <Wand2 className="w-4 h-4 text-pink-300 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  DraftVideoPayload,
  PersonalAudioTrack,
  SoundTrack,
  StudioCollabContext,
  UserProfile,
} from '../types/jivlaw';
import { useI18n } from '../i18n';
import { DEFAULT_FACE_EFFECTS } from '../data/creativeStudio';
import {
  enterImmersiveFullscreen,
  getBestRecorderOptions,
} from '../utils/camera';
import CameraBaru, { type CameraBaruFacing } from './CameraBaru';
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
  const { t, fmt, translateError } = useI18n();
  const [studioTab, setStudioTab] = useState<'story' | 'foto' | 'camera'>('camera');
  const [durationLimit, setDurationLimit] = useState<number>(15);
  const [timerDelay, setTimerDelay] = useState<0 | 3 | 10 | 15>(0);
  const [countdown, setCountdown] = useState<number>(0);

  const [activeTray, setActiveTray] = useState<'none' | 'subtitle'>('none');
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
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [photoFlashPulse, setPhotoFlashPulse] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoSavedNotice, setPhotoSavedNotice] = useState<string | null>(null);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const [collabBusy, setCollabBusy] = useState(false);
  const [collabStatus, setCollabStatus] = useState<string | null>(null);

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
  const attemptedFullscreenRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const multiFileInputRef = useRef<HTMLInputElement | null>(null);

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

  const [facingMode, setFacingMode] = useState<CameraBaruFacing>('user');
  const [permissionState, setPermissionState] = useState<'requesting' | 'granted' | 'denied'>('requesting');
  const [rawCameraError, setRawCameraError] = useState<string | null>(null);
  const [isStreamPlaying, setIsStreamPlaying] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [cameraRetryKey, setCameraRetryKey] = useState(0);

  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const streamFpsRef = useRef<number>(30);
  const actualFacingMode: CameraBaruFacing = facingMode;

  const stopMicStream = useCallback(() => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    handleBeforeCameraStop();
    stopMicStream();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setTorchEnabled(false);
    setTorchSupported(false);
  }, [handleBeforeCameraStop, stopMicStream]);

  const handleCameraStreamChange = useCallback((st: MediaStream | null) => {
    streamRef.current = st;
    if (st) {
      const tr = st.getVideoTracks()[0];
      const settings = tr?.getSettings?.();
      if (settings?.frameRate && Number.isFinite(settings.frameRate)) {
        streamFpsRef.current = settings.frameRate;
      }
      const caps = tr?.getCapabilities?.() as
        | (MediaTrackCapabilities & { torch?: boolean })
        | undefined;
      setTorchSupported(Boolean(caps?.torch));
      setTorchEnabled(false);
      setRawCameraError(null);
      setPermissionState('granted');
      setIsStreamPlaying(true);
    } else {
      setTorchSupported(false);
      setTorchEnabled(false);
    }
  }, []);

  const handleCameraError = useCallback(
    (err: unknown) => {
      setPermissionState('denied');
      setIsStreamPlaying(false);
      const msg = err instanceof Error && err.message ? err.message : t.create.cameraPermDefaultError;
      setRawCameraError(msg);
    },
    [t.create.cameraPermDefaultError]
  );

  const initCamera = useCallback((nextFacing?: CameraBaruFacing) => {
    if (nextFacing) setFacingMode(nextFacing);
    setRawCameraError(null);
    setPermissionState('requesting');
    setIsStreamPlaying(false);
    setCameraRetryKey((k) => k + 1);
  }, []);

  const toggleTorch = useCallback(async (): Promise<boolean> => {
    const tr = streamRef.current?.getVideoTracks()[0];
    if (!tr) return false;
    const caps = tr.getCapabilities?.() as
      | (MediaTrackCapabilities & { torch?: boolean })
      | undefined;
    if (!caps?.torch) return false;
    const next = !torchEnabled;
    try {
      await tr.applyConstraints({
        advanced: [{ torch: next } as unknown as MediaTrackConstraintSet],
      });
      setTorchEnabled(next);
      return true;
    } catch {
      return false;
    }
  }, [torchEnabled]);

  const markStreamPlaying = useCallback(() => {
    setIsStreamPlaying(true);
  }, []);

  const permissionError = rawCameraError ? translateError(rawCameraError) : null;

  // Fullscreen natural 100% x 100dvh container
  const recordedFrameStyle: React.CSSProperties = { width: '100%', height: '100dvh' };

  const handleFlipCamera = useCallback(() => {
    if (isRecording || countdown > 0) return;
    setFacingMode((x) => (x === 'user' ? 'environment' : 'user'));
  }, [isRecording, countdown]);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
      if (countdownIntervalRef.current) window.clearInterval(countdownIntervalRef.current);
      stopMicStream();
    };
  }, [stopMicStream]);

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

  const handleVideoMetadata = (_e: React.SyntheticEvent<HTMLVideoElement>) => {
    markStreamPlaying();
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
    const targetFps = streamFpsRef.current >= 50 ? 60 : 30;
    const minFrameMs = 1000 / targetFps;
    let lastDrawTs = 0;

    const renderDuet = () => {
      ctx.fillStyle = '#070b18';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawHalfCover(ctx, camEl, 0, 360, 1280, mirrorCam, 'none');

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

    // Always pass raw native uncropped hardware camera stream straight through (zero re-encoding delay, zero filters)
    return rawStream;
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
    if (mirror) {
      ctx.translate(targetW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(videoEl, 0, 0, targetW, targetH);
    ctx.restore();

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
          a.download = `JivLaw_Foto_${Date.now()}.jpg`;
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
    a.download = `JivLaw_Foto_${Date.now()}.jpg`;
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
        beautyIntensity: 0,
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

  const beginActualRecording = async () => {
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

    let sourceStream: MediaStream = streamRef.current;
    if (sourceStream.getAudioTracks().length === 0 && navigator.mediaDevices?.getUserMedia) {
      try {
        const micSt = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = micSt;
        sourceStream = new MediaStream([
          ...sourceStream.getVideoTracks(),
          ...micSt.getAudioTracks(),
        ]);
      } catch {
        // Record video-only if microphone permission is unavailable
      }
    }

    const targetStream = buildVerticalRecordStream(sourceStream);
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
      stopMicStream();
      const mime = recorder.mimeType || options.mimeType || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: mime });
      chunksRef.current = [];
      const url = URL.createObjectURL(blob);
      setRecordedBlob(blob);
      setRecordedUrl(url);
      setIsRecording(false);
      stopCamera();
    };

    recorder.onerror = () => {
      cleanupRecordingPipeline();
      stopMicStream();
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
          void beginActualRecording();
        }
      }, 1000);
    } else {
      void beginActualRecording();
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
    setRecordedUrl(null);
    setRecordedBlob(null);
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
          filterPreset: 'none',
          beautyIntensity: 0,
          faceEffects: DEFAULT_FACE_EFFECTS,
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
      filterPreset: 'none',
      beautyIntensity: 0,
      faceEffects: DEFAULT_FACE_EFFECTS,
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
      className="fixed inset-0 z-40 w-full h-[100dvh] m-0 p-0 flex items-center justify-center bg-black overflow-hidden select-none touch-manipulation"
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
          <div className="absolute inset-0 w-full h-[100dvh] m-0 p-0 overflow-hidden bg-black">
            <img
              src={capturedPhotoUrl}
              alt="Hasil Foto JivLaw"
              className="absolute inset-0 w-full h-[100dvh] object-cover object-center"
            />
            {photoSavedNotice && (
              <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 rounded-full bg-slate-950/80 border border-cyan-300/60 px-4 py-1.5 text-xs font-semibold text-cyan-200 shadow-lg">
                {photoSavedNotice}
              </div>
            )}
          </div>
        ) : recordedUrl ? (
          <div className="absolute inset-0 z-[1] w-full h-[100dvh] overflow-hidden bg-black" style={recordedFrameStyle}>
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
              className="absolute inset-0 w-full h-[100dvh] object-cover object-center"
            />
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
                <CameraBaru
                  embedded
                  facing={facingMode}
                  onToggleFacing={handleFlipCamera}
                  hideDefaultFlipButton
                  retryKey={cameraRetryKey}
                  onVideoRef={(el) => {
                    videoPreviewRef.current = el;
                  }}
                  onStreamChange={handleCameraStreamChange}
                  onError={handleCameraError}
                  onDoubleClick={handleFlipCamera}
                />
              </div>
              <div className="relative w-full h-full overflow-hidden bg-black">
                <video
                  ref={duetVideoRef}
                  src={collab.sourcePost.videoUrl}
                  crossOrigin="anonymous"
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <span className="pointer-events-none absolute top-16 right-3 rounded-lg bg-slate-950/65 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 border border-cyan-300/35">
                  @{collab.sourcePost.author.username}
                </span>
              </div>
            </div>

            {(!isStreamPlaying || permissionState === 'requesting') && (
              <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2 pointer-events-none">
                <div className="w-12 h-12 rounded-full aurora-studio-ring flex items-center justify-center animate-spin">
                  <Aperture className="w-6 h-6 text-cyan-300" />
                </div>
                <span className="text-xs font-medium text-white/85 drop-shadow">{t.create.preparingDuet}</span>
              </div>
            )}
          </>
        ) : (
          <>
            <CameraBaru
              facing={facingMode}
              onToggleFacing={handleFlipCamera}
              hideDefaultFlipButton
              retryKey={cameraRetryKey}
              onVideoRef={(el) => {
                videoPreviewRef.current = el;
              }}
              onStreamChange={handleCameraStreamChange}
              onError={handleCameraError}
              onClick={() => {
                if (activeTray !== 'none') setActiveTray('none');
                if (showSoundPicker) setShowSoundPicker(false);
              }}
              onDoubleClick={handleFlipCamera}
            />

            {/* Smooth startup readiness indicator while camera hardware initializes */}
            {(!isStreamPlaying || permissionState === 'requesting') && (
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
            REC {elapsedSec}d / {durationLimit === 300 ? '5 Menit' : `${durationLimit}d`}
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

        {/* RIGHT VERTICAL STUDIO RAIL (Balik, Timer, Flash) */}
        {!recordedUrl && !capturedPhotoUrl && permissionState === 'granted' && (
          <div className="absolute right-2 top-[58px] mt-safe z-20 flex flex-col items-center gap-1 sm:gap-1.5">
            {/* 1. Balik */}
            <button
              type="button"
              onClick={handleFlipCamera}
              disabled={isRecording || countdown > 0}
              aria-label={t.create.flipCamAria}
              className="min-w-[44px] min-h-[40px] flex flex-col items-center justify-center group active:scale-95 transition disabled:opacity-65"
            >
              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full aurora-studio-ring flex items-center justify-center text-white group-hover:brightness-110">
                <RefreshCw className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
              </span>
              <span className="text-[10px] sm:text-[11px] mt-0.5 font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {t.create.flipLabel}
              </span>
            </button>

            {/* 2. Timer */}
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

            {/* 3. Flash */}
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
                      {d === 300 ? '5 Menit' : `${d}d`}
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

              {/* Right slot: Quick Photo Snapshot during video recording (empty spacer when idle so shutter stays centered) */}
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
                <div className="min-w-[56px] min-h-[48px]" aria-hidden="true" />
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

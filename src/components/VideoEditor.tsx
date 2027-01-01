import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Film,
  Layers,
  ListMusic,
  Loader2,
  Maximize2,
  Music,
  Pause,
  Play,
  RefreshCw,
  Scissors,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { authFetch, ensureValidAuthToken, parseResponseErrorBody } from '../lib/api';
import {
  BEAUTY_FILTERS,
  DEFAULT_FACE_EFFECTS,
  FACE_TRACKING_STYLES,
  encodeFilterPreset,
  getBeautyFilterCss,
  getBeautyOverlayTintCss,
  hasActiveFaceEffects,
  parseFilterPreset,
} from '../data/creativeStudio';
import type {
  BeautyFilterId,
  DraftVideoPayload,
  FaceEffectConfig,
  PersonalAudioTrack,
  SoundTrack,
  TextOverlayConfig,
  UserProfile,
} from '../types/jivlaw';
import { LightweightFaceTracker, drawFaceEffectsOnCanvas } from '../utils/faceDetector';
import {
  audioFormatToExt,
  exportEditedVideoOnClient,
  triggerBrowserFileDownload,
} from '../utils/clientVideoExport';
import {
  deletePersonalAudioTrack,
  formatAudioClock,
  formatAudioSize,
  listPersonalAudioTracks,
  savePersonalAudioFile,
  SUPPORTED_PERSONAL_AUDIO_ACCEPT,
} from '../utils/personalAudio';
import { PersonalAudioTimeline } from './PersonalAudioTimeline';

interface VideoEditorProps {
  draft: DraftVideoPayload;
  sounds: SoundTrack[];
  currentUser?: UserProfile | null;
  backLabel?: string;
  onBack: () => void;
  onSaveAndContinue: (updated: DraftVideoPayload) => void;
  onOpenTemplates?: () => void;
  onOpenMultiMerge?: () => void;
}

const COLORS = ['#FFFFFF', '#67E8F9', '#F472B6', '#C084FC', '#FDE047'];
const FONTS: TextOverlayConfig['font'][] = ['Outfit', 'Plus Jakarta Sans', 'JetBrains Mono'];

export const VideoEditor: React.FC<VideoEditorProps> = ({
  draft,
  sounds,
  currentUser = null,
  backLabel,
  onBack,
  onSaveAndContinue,
  onOpenTemplates,
  onOpenMultiMerge,
}) => {
  const { t, fmt, translateFilterLabel, translateError } = useI18n();
  const ownerKey = currentUser?.id || 'guest';

  const parsedInitialFilter = useMemo(
    () => parseFilterPreset(draft.filterPreset),
    [draft.filterPreset]
  );

  const [trimStart, setTrimStart] = useState(draft.trimStart);
  const [trimEnd, setTrimEnd] = useState(draft.trimEnd || draft.durationSeconds);
  const [duration, setDuration] = useState(draft.durationSeconds || 15);
  const [beautyFilterId, setBeautyFilterId] = useState<BeautyFilterId>(parsedInitialFilter.id);
  const [beautyIntensity, setBeautyIntensity] = useState<number>(
    typeof draft.beautyIntensity === 'number'
      ? draft.beautyIntensity
      : parsedInitialFilter.id === 'none'
        ? 75
        : parsedInitialFilter.intensity
  );
  const [faceEffects, setFaceEffects] = useState<FaceEffectConfig>(
    draft.faceEffects || DEFAULT_FACE_EFFECTS
  );
  const [playbackRate, setPlaybackRate] = useState<0.5 | 0.75 | 1>(
    draft.playbackRate === 0.5 || draft.playbackRate === 0.75 ? draft.playbackRate : 1
  );
  const [text, setText] = useState(draft.textOverlay?.text || '');
  const [subtitle, setSubtitle] = useState(draft.textOverlay?.subtitle || '');
  const [font, setFont] = useState<TextOverlayConfig['font']>(draft.textOverlay?.font || 'Outfit');
  const [color, setColor] = useState(draft.textOverlay?.color || '#FFFFFF');
  const [animation, setAnimation] = useState<TextOverlayConfig['animation']>(
    draft.textOverlay?.animation || 'none'
  );

  const encodedFilterPreset = useMemo(
    () => encodeFilterPreset(beautyFilterId, beautyIntensity),
    [beautyFilterId, beautyIntensity]
  );
  const beautyCssFilter = useMemo(
    () => getBeautyFilterCss(encodedFilterPreset),
    [encodedFilterPreset]
  );
  const beautyTintOverlay = useMemo(
    () => getBeautyOverlayTintCss(encodedFilterPreset),
    [encodedFilterPreset]
  );
  const faceEffectsActive = useMemo(() => hasActiveFaceEffects(faceEffects), [faceEffects]);

  // Audio & Personal Sound state
  const matchedInitialSound = sounds.find((s) => s.id === draft.soundId) || null;
  const [soundId, setSoundId] = useState<string | undefined>(draft.soundId);
  const [soundOwnerId, setSoundOwnerId] = useState<string | undefined>(draft.soundOwnerId);
  const [soundTitle, setSoundTitle] = useState<string>(draft.soundTitle);
  const [soundUrl, setSoundUrl] = useState<string | undefined>(
    draft.soundUrl || matchedInitialSound?.audioUrl
  );
  const [isPersonalAudio, setIsPersonalAudio] = useState<boolean>(Boolean(draft.isPersonalAudio));
  const [personalAudioId, setPersonalAudioId] = useState<string | undefined>(draft.personalAudioId);
  const [personalAudioBlob, setPersonalAudioBlob] = useState<Blob | undefined>(
    draft.personalAudioBlob
  );
  const [personalAudioName, setPersonalAudioName] = useState<string | undefined>(
    draft.personalAudioName
  );
  const [personalAudioFormat, setPersonalAudioFormat] = useState<
    DraftVideoPayload['personalAudioFormat']
  >(draft.personalAudioFormat);
  const [personalAudioDuration, setPersonalAudioDuration] = useState<number>(
    draft.personalAudioDuration || matchedInitialSound?.durationSeconds || 0
  );
  const [audioTrimStart, setAudioTrimStart] = useState<number>(draft.audioTrimStart ?? 0);
  const [audioTrimEnd, setAudioTrimEnd] = useState<number>(
    draft.audioTrimEnd || draft.personalAudioDuration || matchedInitialSound?.durationSeconds || 15
  );
  const [audioOffsetSeconds, setAudioOffsetSeconds] = useState<number>(
    draft.audioOffsetSeconds ?? 0
  );
  const [volumeMusic, setVolumeMusic] = useState<number>(draft.volumeMusic);
  const [volumeOriginal, setVolumeOriginal] = useState<number>(draft.volumeOriginal);
  const [audioDirty, setAudioDirty] = useState<boolean>(Boolean(draft.audioDirty));

  // Library & preview state
  const [personalTracks, setPersonalTracks] = useState<PersonalAudioTrack[]>([]);
  const [musicLibraryTab, setMusicLibraryTab] = useState<'local' | 'builtin'>(
    draft.isPersonalAudio ? 'local' : 'local'
  );
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [exportStatusMsg, setExportStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [exportBusy, setExportBusy] = useState(false);
  const [cachedSourceVideoUrl, setCachedSourceVideoUrl] = useState<string>(
    draft.sourceVideoUrl ||
      (draft.videoUrl.startsWith('/uploads/') || draft.videoUrl.startsWith('https://')
        ? draft.videoUrl
        : '')
  );
  const [previewPlayingTrackId, setPreviewPlayingTrackId] = useState<string | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoRelTime, setVideoRelTime] = useState(0);

  const [activeTool, setActiveTool] = useState<'trim' | 'text' | 'music' | 'filter'>('trim');
  const [fullscreen, setFullscreen] = useState(false);
  const [videoFitMode, setVideoFitMode] = useState<'cover' | 'contain'>('cover');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const faceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const faceTrackerRef = useRef<LightweightFaceTracker | null>(null);
  const syncedMusicAudioRef = useRef<HTMLAudioElement | null>(null);
  const standalonePreviewAudioRef = useRef<HTMLAudioElement | null>(null);
  const personalAudioInputRef = useRef<HTMLInputElement | null>(null);
  const localTracksRef = useRef<PersonalAudioTrack[]>([]);
  const librarySectionRef = useRef<HTMLDivElement | null>(null);
  const lastNonZeroOrigVolRef = useRef<number>(draft.volumeOriginal > 0 ? draft.volumeOriginal : 100);

  const trimmedVideoDuration = Math.max(
    1,
    Number(((trimEnd - trimStart) / (playbackRate || 1)).toFixed(1))
  );

  const hasMusicTrack = Boolean(
    (isPersonalAudio && (soundUrl || personalAudioBlob)) || (!isPersonalAudio && soundUrl)
  );

  // Load saved personal audio tracks from private device IndexedDB
  const reloadPersonalTracks = useCallback(async () => {
    const tracks = await listPersonalAudioTracks(ownerKey);
    // Revoke stale URLs cleanly
    for (const old of localTracksRef.current) {
      if (old.objectUrl && !tracks.some((t) => t.id === old.id && t.objectUrl === old.objectUrl)) {
        URL.revokeObjectURL(old.objectUrl);
      }
    }
    localTracksRef.current = tracks;
    setPersonalTracks(tracks);

    // Rehydrate active personal track objectUrl if draft carried personalAudioId
    if (draft.isPersonalAudio && draft.personalAudioId) {
      const matched = tracks.find((tr) => tr.id === draft.personalAudioId);
      if (matched) {
        setSoundUrl(matched.objectUrl);
        setPersonalAudioBlob(matched.blob);
        setPersonalAudioDuration(matched.durationSeconds);
      }
    }
  }, [ownerKey, draft.isPersonalAudio, draft.personalAudioId]);

  useEffect(() => {
    void reloadPersonalTracks();
    return () => {
      for (const tr of localTracksRef.current) {
        if (tr.objectUrl) URL.revokeObjectURL(tr.objectUrl);
      }
      if (standalonePreviewAudioRef.current) {
        standalonePreviewAudioRef.current.pause();
      }
    };
  }, [reloadPersonalTracks]);

  // Ensure initial personal audio blob gets an objectUrl if passed directly from CreateStudio
  const fallbackBlobUrl = useMemo(() => {
    if (!soundUrl && personalAudioBlob) {
      return URL.createObjectURL(personalAudioBlob);
    }
    return undefined;
  }, [soundUrl, personalAudioBlob]);

  useEffect(() => {
    return () => {
      if (fallbackBlobUrl) URL.revokeObjectURL(fallbackBlobUrl);
    };
  }, [fallbackBlobUrl]);

  const effectiveMusicUrl = soundUrl || fallbackBlobUrl;

  // Apply original video volume immediately
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = Math.min(1, Math.max(0, volumeOriginal / 100));
    v.muted = volumeOriginal === 0;
  }, [volumeOriginal]);

  // Apply music track volume immediately
  useEffect(() => {
    const a = syncedMusicAudioRef.current;
    if (!a) return;
    a.volume = Math.min(1, Math.max(0, volumeMusic / 100));
    a.muted = volumeMusic === 0;
  }, [volumeMusic, effectiveMusicUrl]);

  // Apply slow-motion playback rate smoothly on preview video
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = playbackRate;
  }, [playbackRate]);

  // High-precision 60fps live face-effect overlay loop with ResizeObserver coordinate sync (0% CPU when inactive)
  useEffect(() => {
    const canvas = faceCanvasRef.current;
    if (!faceEffectsActive || !canvas) {
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const syncCanvasSize = () => {
      const targetEl = canvas.parentElement || canvas;
      const rect = targetEl.getBoundingClientRect();
      if (rect.width > 16 && rect.height > 16) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const targetW = Math.max(300, Math.min(720, Math.round(rect.width * dpr)));
        const targetH = Math.max(300, Math.round(targetW * (rect.height / rect.width)));
        if (Math.abs(canvas.width - targetW) > 2 || Math.abs(canvas.height - targetH) > 2) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
      }
    };
    syncCanvasSize();

    let resizeObs: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObs = new ResizeObserver(() => syncCanvasSize());
      resizeObs.observe(canvas.parentElement);
    }

    if (!faceTrackerRef.current) {
      faceTrackerRef.current = new LightweightFaceTracker();
    }
    const tracker = faceTrackerRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resizeObs?.disconnect();
      return;
    }

    let rafId = 0;

    const tick = (nowMs: number) => {
      rafId = window.requestAnimationFrame(tick);

      const v = videoRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!v || v.readyState < 2 || v.videoWidth <= 0) return;

      const face = tracker.detectFromSource(v, false, 16, canvas.width, canvas.height, 'cover');
      drawFaceEffectsOnCanvas(
        ctx,
        canvas.width,
        canvas.height,
        face,
        faceEffects,
        beautyIntensity,
        nowMs / 1000,
        v,
        false,
        'cover'
      );
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
    };
  }, [faceEffectsActive, faceEffects, beautyIntensity]);

  const stopStandalonePreview = useCallback(() => {
    const a = standalonePreviewAudioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute('src');
      a.load();
    }
    setPreviewPlayingTrackId(null);
  }, []);

  // Synchronize external music <audio> strictly with <video> playback position, trim & timeline offset
  const syncMusicWithVideo = useCallback(
    (forcePlayCheck = false) => {
      const v = videoRef.current;
      const a = syncedMusicAudioRef.current;
      if (!v || !a) return;

      const rel = Math.max(0, (v.currentTime - trimStart) / (playbackRate || 1));
      setVideoRelTime(rel);

      if (!effectiveMusicUrl || volumeMusic <= 0 || previewPlayingTrackId) {
        if (!a.paused) a.pause();
        return;
      }

      const clipDur = Math.max(0.2, audioTrimEnd - audioTrimStart);
      const inWindow = rel >= audioOffsetSeconds && rel < audioOffsetSeconds + clipDur;

      if (!inWindow) {
        if (!a.paused) a.pause();
        return;
      }

      const targetAudioTime = Math.max(
        0,
        audioTrimStart + (rel - audioOffsetSeconds)
      );

      if (Math.abs(a.currentTime - targetAudioTime) > 0.25) {
        try {
          a.currentTime = targetAudioTime;
        } catch {
          /* ignore if metadata loading */
        }
      }

      if (!v.paused && (forcePlayCheck || a.paused)) {
        a.volume = Math.min(1, Math.max(0, volumeMusic / 100));
        a.muted = false;
        void a.play().catch(() => undefined);
      } else if (v.paused && !a.paused) {
        a.pause();
      }
    },
    [
      trimStart,
      effectiveMusicUrl,
      volumeMusic,
      previewPlayingTrackId,
      audioTrimStart,
      audioTrimEnd,
      audioOffsetSeconds,
      playbackRate,
    ]
  );

  useEffect(() => {
    syncMusicWithVideo(false);
  }, [audioTrimStart, audioTrimEnd, audioOffsetSeconds, volumeMusic, effectiveMusicUrl, playbackRate, syncMusicWithVideo]);

  const updateVideoFit = (_isFull: boolean) => {
    setVideoFitMode('cover');
  };

  useEffect(() => {
    updateVideoFit(fullscreen);
    const onResize = () => updateVideoFit(fullscreen);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fullscreen]);

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (v) {
      v.playbackRate = playbackRate;
      if (Number.isFinite(v.duration) && v.duration > 0) {
        const dur = Math.max(1, Math.round(v.duration));
        setDuration(dur);
        if (trimEnd > dur || trimEnd === 0) setTrimEnd(dur);
      }
    }
    updateVideoFit(fullscreen);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.currentTime < trimStart || v.currentTime >= trimEnd) {
      v.currentTime = trimStart;
      syncMusicWithVideo(true);
      return;
    }
    syncMusicWithVideo(false);
  };

  const togglePlayVideoWithAudio = () => {
    const v = videoRef.current;
    if (!v) return;
    stopStandalonePreview();
    if (v.paused) {
      if (v.currentTime < trimStart || v.currentTime >= trimEnd) {
        v.currentTime = trimStart;
      }
      v.volume = Math.min(1, Math.max(0, volumeOriginal / 100));
      v.muted = volumeOriginal === 0;
      void v.play().then(() => {
        setVideoPlaying(true);
        syncMusicWithVideo(true);
      }).catch(() => undefined);
    } else {
      v.pause();
      syncedMusicAudioRef.current?.pause();
      setVideoPlaying(false);
    }
  };

  const handlePickPhoneAudioFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setAudioNotice(null);
    let lastAdded: PersonalAudioTrack | null = null;
    for (const file of files) {
      try {
        const saved = await savePersonalAudioFile(file, ownerKey);
        lastAdded = saved;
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

    await reloadPersonalTracks();
    setMusicLibraryTab('local');

    if (lastAdded) {
      applyPersonalTrack(lastAdded);
    }
  };

  const applyPersonalTrack = (track: PersonalAudioTrack) => {
    stopStandalonePreview();
    setIsPersonalAudio(true);
    setPersonalAudioId(track.id);
    setPersonalAudioBlob(track.blob);
    setPersonalAudioName(track.fileName);
    setPersonalAudioFormat(track.format);
    setPersonalAudioDuration(track.durationSeconds);
    setSoundId(undefined);
    setSoundOwnerId(currentUser?.id);
    setSoundTitle(track.fileName);
    setSoundUrl(track.objectUrl);
    setAudioTrimStart(0);
    setAudioTrimEnd(
      Number(Math.min(track.durationSeconds, Math.max(0.5, trimmedVideoDuration)).toFixed(1))
    );
    setAudioOffsetSeconds(0);
    if (volumeMusic === 0) setVolumeMusic(80);
    setAudioDirty(true);
    setAudioNotice(null);
  };

  const applyBuiltinSound = (s: SoundTrack) => {
    stopStandalonePreview();
    setIsPersonalAudio(false);
    setPersonalAudioId(undefined);
    setPersonalAudioBlob(undefined);
    setPersonalAudioName(undefined);
    setPersonalAudioFormat(undefined);
    setPersonalAudioDuration(s.durationSeconds);
    setSoundId(s.id);
    setSoundOwnerId(s.ownerId || s.userId || s.owner?.id);
    setSoundTitle(`${s.title} — ${s.artist}`);
    setSoundUrl(s.audioUrl);
    setAudioTrimStart(0);
    setAudioTrimEnd(
      Number(Math.min(s.durationSeconds, Math.max(0.5, trimmedVideoDuration)).toFixed(1))
    );
    setAudioOffsetSeconds(0);
    if (volumeMusic === 0) setVolumeMusic(70);
    setAudioDirty(true);
    setAudioNotice(null);
  };

  const handleRemoveMusicFromVideo = () => {
    stopStandalonePreview();
    syncedMusicAudioRef.current?.pause();
    setIsPersonalAudio(false);
    setPersonalAudioId(undefined);
    setPersonalAudioBlob(undefined);
    setPersonalAudioName(undefined);
    setPersonalAudioFormat(undefined);
    setPersonalAudioDuration(0);
    setSoundId(undefined);
    setSoundOwnerId(currentUser?.id);
    setSoundUrl(undefined);
    setSoundTitle(t.create.originalSoundTitle);
    setAudioTrimStart(0);
    setAudioTrimEnd(0);
    setAudioOffsetSeconds(0);
    setAudioDirty(true);
  };

  const handleDeletePersonalTrack = async (track: PersonalAudioTrack) => {
    if (previewPlayingTrackId === track.id) {
      stopStandalonePreview();
    }
    await deletePersonalAudioTrack(track.id);
    if (personalAudioId === track.id) {
      handleRemoveMusicFromVideo();
    }
    await reloadPersonalTracks();
  };

  const handleToggleTrackPreview = (
    trackId: string,
    audioSrc: string | undefined,
    startSec = 0,
    endSec = 0
  ) => {
    if (!audioSrc) return;
    if (previewPlayingTrackId === trackId) {
      stopStandalonePreview();
      return;
    }

    // Pause video preview while listening to isolated audio preview
    videoRef.current?.pause();
    syncedMusicAudioRef.current?.pause();
    setVideoPlaying(false);

    if (!standalonePreviewAudioRef.current) {
      standalonePreviewAudioRef.current = new Audio();
    }
    const audio = standalonePreviewAudioRef.current;
    audio.pause();
    audio.src = audioSrc;
    audio.currentTime = Math.max(0, startSec);
    audio.volume = 0.9;
    audio.ontimeupdate = () => {
      if (endSec > startSec && audio.currentTime >= endSec) {
        stopStandalonePreview();
      }
    };
    audio.onended = () => {
      setPreviewPlayingTrackId(null);
    };
    setPreviewPlayingTrackId(trackId);
    void audio.play().catch(() => {
      setPreviewPlayingTrackId(null);
    });
  };

  const handleMatchVideoDuration = () => {
    const trackDur = Math.max(
      0.5,
      personalAudioDuration || matchedInitialSound?.durationSeconds || audioTrimEnd || 15
    );
    let nextStart = audioTrimStart;
    if (nextStart + 0.5 > trackDur) {
      nextStart = 0;
      setAudioTrimStart(0);
    }
    const maxAudioDur = Math.max(0.5, trimmedVideoDuration - audioOffsetSeconds);
    const nextEnd = Math.min(trackDur, Number((nextStart + maxAudioDur).toFixed(1)));
    setAudioTrimEnd(Math.max(Number((nextStart + 0.5).toFixed(1)), nextEnd));
    setAudioDirty(true);
  };

  const handleSaveToPhone = async () => {
    if (exportBusy) return;
    stopStandalonePreview();
    videoRef.current?.pause();
    syncedMusicAudioRef.current?.pause();
    setVideoPlaying(false);
    setExportStatusMsg(null);
    setExportBusy(true);

    const activeOverlay: TextOverlayConfig | null =
      text.trim() || subtitle.trim()
        ? { text: text.trim(), subtitle: subtitle.trim() || undefined, font, color, animation }
        : null;

    try {
      const token = currentUser ? await ensureValidAuthToken() : null;
      if (currentUser && token && !faceEffectsActive) {
        let srcUrl = cachedSourceVideoUrl || draft.sourceVideoUrl || '';
        if (!srcUrl && draft.blob) {
          const uploadName =
            draft.fileName || (draft.blob instanceof File ? draft.blob.name : 'video.mp4');
          const rawRes = await authFetch('/api/upload-raw', {
            method: 'POST',
            headers: {
              'Content-Type': draft.blob.type || 'video/mp4',
              'X-File-Name': encodeURIComponent(uploadName),
            },
            body: draft.blob,
          });
          if (!rawRes.ok) {
            const rawErr = await parseResponseErrorBody(rawRes);
            throw new Error(rawErr.error || t.editor.exportFailedError);
          }
          const rawJson = (await rawRes.json().catch(() => ({}))) as { url?: string };
          if (!rawJson.url) {
            throw new Error(t.editor.exportFailedError);
          }
          srcUrl = rawJson.url;
          setCachedSourceVideoUrl(rawJson.url);
        } else if (!srcUrl && !draft.videoUrl.startsWith('blob:')) {
          srcUrl = draft.videoUrl;
        }

        if (!srcUrl) {
          throw new Error(t.editor.exportFailedError);
        }

        let audioToken: string | undefined;
        let audioBlobToUpload = personalAudioBlob;
        if (isPersonalAudio && !audioBlobToUpload && effectiveMusicUrl?.startsWith('blob:')) {
          const r = await fetch(effectiveMusicUrl);
          if (r.ok) audioBlobToUpload = await r.blob();
        }

        if (isPersonalAudio && audioBlobToUpload && volumeMusic > 0) {
          const ext = audioFormatToExt(personalAudioFormat);
          const audioRes = await authFetch('/api/upload-audio-private', {
            method: 'POST',
            headers: {
              'Content-Type': audioBlobToUpload.type || 'audio/mpeg',
              'X-Audio-Ext': ext,
            },
            body: audioBlobToUpload,
          });
          if (!audioRes.ok) {
            const audioErr = await parseResponseErrorBody(audioRes);
            throw new Error(audioErr.error || t.editor.audioReadFailedError);
          }
          const audioJson = (await audioRes.json().catch(() => ({}))) as { audioToken?: string };
          if (!audioJson.audioToken) {
            throw new Error(t.editor.audioReadFailedError);
          }
          audioToken = audioJson.audioToken;
        }

        const exportRes = await authFetch('/api/videos/export-edit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            videoUrl: srcUrl,
            videoTrimStart: trimStart,
            videoTrimEnd: trimEnd,
            soundUrl: !audioToken && !isPersonalAudio ? effectiveMusicUrl : undefined,
            audioToken,
            audioTrimStart,
            audioTrimEnd,
            audioOffsetSeconds,
            volumeOriginal,
            volumeMusic,
            filterPreset: encodedFilterPreset,
            playbackRate,
            textOverlay: activeOverlay,
          }),
        });

        if (!exportRes.ok) {
          const errJson = await parseResponseErrorBody(exportRes);
          throw new Error(errJson.error || t.editor.exportFailedError);
        }

        const outBlob = await exportRes.blob();
        triggerBrowserFileDownload(outBlob, `jivlaw-edit-${Date.now()}.mp4`);
      } else {
        const outBlob = await exportEditedVideoOnClient({
          videoUrl: draft.videoUrl,
          musicUrl: effectiveMusicUrl,
          videoTrimStart: trimStart,
          videoTrimEnd: trimEnd,
          audioTrimStart,
          audioTrimEnd,
          audioOffsetSeconds,
          volumeOriginal,
          volumeMusic,
          filterPreset: encodedFilterPreset,
          faceEffects: faceEffectsActive ? faceEffects : undefined,
          playbackRate,
          textOverlay: activeOverlay,
        });
        const ext = outBlob.type.includes('mp4') ? 'mp4' : 'webm';
        triggerBrowserFileDownload(outBlob, `jivlaw-edit-${Date.now()}.${ext}`);
      }

      setExportStatusMsg({ kind: 'ok', text: t.editor.exportSuccessToast });
    } catch (err) {
      const msg = (err as Error).message;
      setExportStatusMsg({
        kind: 'err',
        text: msg ? translateError(msg) : t.editor.exportFailedError,
      });
    } finally {
      setExportBusy(false);
    }
  };

  const handleFinish = () => {
    stopStandalonePreview();
    videoRef.current?.pause();
    syncedMusicAudioRef.current?.pause();
    onSaveAndContinue({
      ...draft,
      sourceVideoUrl: cachedSourceVideoUrl || draft.sourceVideoUrl || draft.videoUrl,
      trimStart,
      trimEnd,
      filterPreset: encodedFilterPreset,
      beautyIntensity,
      faceEffects,
      playbackRate,
      soundId,
      soundOwnerId,
      soundTitle,
      soundUrl: effectiveMusicUrl,
      personalAudioId,
      personalAudioBlob,
      personalAudioName,
      personalAudioFormat,
      personalAudioDuration,
      isPersonalAudio,
      audioTrimStart,
      audioTrimEnd,
      audioOffsetSeconds,
      audioDirty: audioDirty || playbackRate !== (draft.playbackRate ?? 1) || playbackRate !== 1,
      volumeMusic,
      volumeOriginal,
      textOverlay:
        text.trim() || subtitle.trim()
          ? { text: text.trim(), subtitle: subtitle.trim() || undefined, font, color, animation }
          : null,
    });
  };

  const activeTrackDuration = Math.max(
    0.5,
    personalAudioDuration || matchedInitialSound?.durationSeconds || audioTrimEnd || 15
  );

  return (
    <div className="jivlaw-viewport-shell w-full flex flex-col overflow-hidden">
      {/* Hidden native Android / iOS audio picker */}
      <input
        ref={personalAudioInputRef}
        type="file"
        multiple
        accept={SUPPORTED_PERSONAL_AUDIO_ACCEPT}
        onChange={handlePickPhoneAudioFiles}
        className="hidden"
      />
      {/* Hidden synchronized music track audio element */}
      <audio
        ref={syncedMusicAudioRef}
        src={effectiveMusicUrl || undefined}
        preload="auto"
        playsInline
        onLoadedMetadata={() => syncMusicWithVideo(true)}
      />

      {/* Pinned Top Header */}
      <header className="shrink-0 w-full pt-safe border-b border-slate-900/10 dark:border-white/10 bg-transparent jivlaw-transparent-bar">
        <div className="w-full px-3 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopStandalonePreview();
              onBack();
            }}
            className="min-h-[44px] px-3 rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{backLabel || t.common.backToCamera}</span>
          </button>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white truncate min-w-0 px-1 text-center">
            {t.editor.headerTitle}
          </h2>
          <button
            type="button"
            onClick={handleFinish}
            className="min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            <span>{t.editor.nextBtn}</span>
          </button>
        </div>
      </header>

      {/* Scrollable Editor Workspace */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y">
        <div className="w-full px-0 sm:px-4 pt-2 pb-12 pb-safe">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-start">
            {/* Video Stage */}
            <div className="md:col-span-5 min-w-0 md:sticky md:top-3 flex flex-col items-center gap-2.5 px-3 sm:px-0">
              <div
                className={`${
                  fullscreen
                    ? 'fixed inset-0 z-50 jivlaw-screen aurora-canvas-dark flex items-center justify-center'
                    : 'relative w-full max-w-[230px] sm:max-w-[260px] md:max-w-[300px] aspect-[9/16] rounded-2xl sm:rounded-3xl overflow-hidden holo-border bg-slate-950/35'
                }`}
              >
                <div className={fullscreen ? 'relative w-full h-full overflow-hidden' : 'w-full h-full relative'}>
              <video
                ref={videoRef}
                src={draft.videoUrl}
                controls
                autoPlay
                loop
                playsInline
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={handleTimeUpdate}
                onPlay={() => {
                  stopStandalonePreview();
                  if (videoRef.current) videoRef.current.playbackRate = playbackRate;
                  setVideoPlaying(true);
                  syncMusicWithVideo(true);
                }}
                onPause={() => {
                  setVideoPlaying(false);
                  syncedMusicAudioRef.current?.pause();
                }}
                onSeeked={() => syncMusicWithVideo(false)}
                style={{ filter: beautyCssFilter || undefined }}
                className="w-full h-full object-cover object-center"
              />
              {beautyTintOverlay && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={beautyTintOverlay}
                />
              )}
              {faceEffectsActive && (
                <canvas
                  ref={faceCanvasRef}
                  width={360}
                  height={640}
                  className="pointer-events-none absolute inset-0 w-full h-full"
                />
              )}
              {(text.trim() || subtitle.trim()) && (
                <div
                  className={`pointer-events-none absolute top-1/4 inset-x-4 text-center ${
                    animation === 'pulse-glow' ? 'animate-pulse' : ''
                  }`}
                  style={{ fontFamily: font, color }}
                >
                  {text.trim() && (
                    <p className="text-xl font-bold drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">{text}</p>
                  )}
                  {subtitle.trim() && (
                    <p className="mt-1 text-xs bg-slate-950/60 inline-block px-2.5 py-1 rounded-lg">
                      {subtitle}
                    </p>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => setFullscreen((f) => !f)}
                aria-label={t.editor.toggleFullscreenAria}
                className={`absolute z-20 end-3 min-h-[40px] min-w-[40px] rounded-xl holo-glass text-white flex items-center justify-center ${
                  fullscreen ? 'top-3 mt-safe' : 'top-3'
                }`}
              >
                {fullscreen ? <X className="w-5 h-5" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Unified Synced Play/Pause & Direct 9:16 Phone Save Actions */}
          <div className="flex flex-wrap items-center justify-center gap-2 w-full">
            <button
              type="button"
              onClick={togglePlayVideoWithAudio}
              aria-label={videoPlaying ? t.editor.pauseVideoWithMusicAria : t.editor.playVideoWithMusicAria}
              className="min-h-[42px] px-4 rounded-xl holo-glass holo-border text-xs font-semibold text-white inline-flex items-center gap-2 hover:bg-white/15 transition"
            >
              {videoPlaying ? <Pause className="w-4 h-4 text-cyan-300" /> : <Play className="w-4 h-4 text-cyan-300" />}
              <span>{videoPlaying ? t.editor.pauseVideoWithMusicAria : t.editor.playVideoWithMusicAria}</span>
            </button>

            <button
              type="button"
              disabled={exportBusy}
              onClick={() => void handleSaveToPhone()}
              className="min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-cyan-300/35 text-xs font-semibold text-cyan-100 inline-flex items-center gap-2 disabled:opacity-60 transition"
            >
              {exportBusy ? (
                <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
              ) : (
                <Download className="w-4 h-4 text-cyan-300" />
              )}
              <span>{exportBusy ? t.editor.exportingToPhoneBtn : t.editor.saveToPhoneBtn}</span>
            </button>
          </div>

          {exportStatusMsg && (
            <div
              className={`w-full max-w-[300px] rounded-xl px-3 py-2 text-[11px] text-center border ${
                exportStatusMsg.kind === 'ok'
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100'
                  : 'bg-rose-500/20 border-rose-400/40 text-rose-100'
              }`}
            >
              {exportStatusMsg.text}
            </div>
          )}
        </div>

        {/* Editing Tools Panel */}
        <div className="md:col-span-7 min-w-0 rounded-none sm:rounded-3xl holo-glass border-t sm:holo-border border-white/10 p-4 space-y-4">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/10">
            {(
              [
                { id: 'trim', label: t.editor.tabTrim, icon: Scissors },
                { id: 'text', label: t.editor.tabText, icon: Type },
                { id: 'music', label: t.editor.tabMusic, icon: Music },
                { id: 'filter', label: t.editor.tabFilter, icon: Sparkles },
              ] as const
            ).map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                  className={`min-h-[44px] min-w-0 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    activeTool === tool.id ? 'crystal-btn text-slate-950' : 'text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tool.label}</span>
                </button>
              );
            })}
          </div>

          {activeTool === 'trim' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-300">{t.editor.trimHint}</p>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-cyan-200 tabular-nums">
                  <span>{fmt(t.editor.trimStartReadout, { sec: trimStart })}</span>
                  <span>{fmt(t.editor.trimEndReadout, { sec: trimEnd, total: duration })}</span>
                </div>
                <label className="block text-xs text-slate-200">
                  {fmt(t.editor.trimStartSlider, { sec: trimStart })}
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, trimEnd - 1)}
                    value={trimStart}
                    onChange={(e) => {
                      setTrimStart(Number(e.target.value));
                      setAudioDirty(true);
                    }}
                    className="w-full accent-cyan-400 mt-1"
                  />
                </label>
                <label className="block text-xs text-slate-200">
                  {fmt(t.editor.trimEndSlider, { sec: trimEnd })}
                  <input
                    type="range"
                    min={Math.min(duration, trimStart + 1)}
                    max={duration}
                    value={trimEnd}
                    onChange={(e) => {
                      setTrimEnd(Number(e.target.value));
                      setAudioDirty(true);
                    }}
                    className="w-full accent-fuchsia-400 mt-1"
                  />
                </label>
              </div>

              {/* Slow Motion Speed Selector */}
              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-cyan-200">Kecepatan Video (Slow Motion)</span>
                  <span className="text-[11px] text-slate-300 tabular-nums">
                    Durasi tampil: {trimmedVideoDuration}d
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { rate: 0.5 as const, label: '0.5x Lambat' },
                      { rate: 0.75 as const, label: '0.75x Halus' },
                      { rate: 1 as const, label: '1x Normal' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.rate}
                      type="button"
                      onClick={() => {
                        setPlaybackRate(item.rate);
                        setAudioDirty(true);
                      }}
                      className={`min-h-[40px] rounded-xl text-xs font-semibold transition ${
                        playbackRate === item.rate
                          ? 'crystal-btn text-slate-950 font-bold'
                          : 'bg-white/10 text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Creative Studio & Multi-Clip Merge Shortcuts */}
              {(onOpenTemplates || onOpenMultiMerge) && (
                <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-2">
                  {onOpenMultiMerge && (
                    <button
                      type="button"
                      onClick={onOpenMultiMerge}
                      className="min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
                    >
                      <Layers className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span className="truncate">+ Gabung Klip</span>
                    </button>
                  )}
                  {onOpenTemplates && (
                    <button
                      type="button"
                      onClick={onOpenTemplates}
                      className="min-h-[42px] px-3 rounded-xl bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 hover:from-cyan-500/30 hover:to-pink-500/30 border border-cyan-300/35 text-xs font-semibold text-cyan-100 inline-flex items-center justify-center gap-1.5"
                    >
                      <Film className="w-4 h-4 text-pink-300 shrink-0" />
                      <span className="truncate">Template Studio</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTool === 'text' && (
            <div className="space-y-3">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t.editor.textMainPlaceholder}
                className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-sm text-white"
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder={t.editor.textSubtitlePlaceholder}
                className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-sm text-white"
              />
              <div className="flex flex-wrap gap-2">
                {FONTS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFont(f)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs ${
                      font === f ? 'crystal-btn text-slate-950 font-bold' : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={fmt(t.editor.colorAria, { color: c })}
                    style={{ backgroundColor: c }}
                    className={`w-8 h-8 rounded-full border-2 ${
                      color === c ? 'border-cyan-300 scale-110' : 'border-white/30'
                    }`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'none', label: t.editor.animStatic },
                    { id: 'pulse-glow', label: t.editor.animPulse },
                    { id: 'slide-up', label: t.editor.animSlide },
                  ] as const
                ).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAnimation(a.id)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs ${
                      animation === a.id
                        ? 'bg-cyan-400/25 text-cyan-200 border border-cyan-300/40'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'music' && (
            <div className="space-y-4">
              {/* Primary Local Audio Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => personalAudioInputRef.current?.click()}
                  className="min-h-[46px] px-3.5 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 text-center leading-tight min-w-0 transition"
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.editor.musicFromPhoneBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMusicLibraryTab('local');
                    librarySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }}
                  className={`min-h-[46px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 text-center leading-tight min-w-0 transition ${
                    musicLibraryTab === 'local'
                      ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                      : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                  }`}
                >
                  <ListMusic className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span className="truncate">
                    {t.editor.myLocalSoundsBtn} ({personalTracks.length})
                  </span>
                </button>
              </div>

              <p className="text-[11px] text-slate-300">{t.editor.supportedFormatsHint}</p>

              {audioNotice && (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-3.5 py-2 text-xs text-rose-100">
                  {audioNotice}
                </div>
              )}

              {/* Active Music Summary + Preview + Trim + Timeline */}
              {hasMusicTrack ? (
                <div className="rounded-2xl bg-white/5 border border-cyan-300/30 p-3.5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-cyan-100 truncate">
                        {fmt(t.editor.selectedMusicLabel, { title: soundTitle })}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-300 tabular-nums">
                        {isPersonalAudio
                          ? `${personalAudioFormat || 'AUDIO'} · ${t.editor.personalAudioBadge}`
                          : t.editor.builtinSoundsTab}{' '}
                        · {formatAudioClock(activeTrackDuration)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleTrackPreview(
                            'active-selection',
                            effectiveMusicUrl,
                            audioTrimStart,
                            audioTrimEnd
                          )
                        }
                        aria-label={
                          previewPlayingTrackId === 'active-selection'
                            ? t.editor.previewAudioPauseAria
                            : t.editor.previewAudioPlayAria
                        }
                        className="min-w-[40px] min-h-[40px] rounded-xl bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-100 flex items-center justify-center transition"
                      >
                        {previewPlayingTrackId === 'active-selection' ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => personalAudioInputRef.current?.click()}
                        title={t.editor.replaceAudioBtn}
                        aria-label={t.editor.replaceAudioBtn}
                        className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveMusicFromVideo}
                        title={t.editor.removeAudioBtn}
                        aria-label={t.editor.removeAudioBtn}
                        className="min-w-[40px] min-h-[40px] rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 flex items-center justify-center transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <PersonalAudioTimeline
                    trackTitle={soundTitle}
                    trackDuration={activeTrackDuration}
                    videoDuration={trimmedVideoDuration}
                    videoCurrentOffset={videoRelTime}
                    audioTrimStart={audioTrimStart}
                    audioTrimEnd={audioTrimEnd}
                    audioOffsetSeconds={audioOffsetSeconds}
                    onChangeTrimStart={(val) => {
                      setAudioTrimStart(val);
                      setAudioDirty(true);
                    }}
                    onChangeTrimEnd={(val) => {
                      setAudioTrimEnd(val);
                      setAudioDirty(true);
                    }}
                    onChangeOffsetSeconds={(val) => {
                      setAudioOffsetSeconds(val);
                      setAudioDirty(true);
                    }}
                    onMatchVideoDuration={handleMatchVideoDuration}
                  />
                </div>
              ) : (
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3 text-xs text-slate-300">
                  {t.editor.noMusicSelectedHint}
                </div>
              )}

              {/* Audio Merge Mode: Replace Original Audio vs Layer Over Original Audio */}
              {hasMusicTrack && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold text-cyan-200">{t.editor.audioModeTitle}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const restored =
                          lastNonZeroOrigVolRef.current > 0 ? lastNonZeroOrigVolRef.current : 100;
                        setVolumeOriginal(restored);
                        if (volumeMusic === 0) setVolumeMusic(80);
                        setAudioDirty(true);
                      }}
                      className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-center leading-tight transition ${
                        volumeOriginal > 0
                          ? 'bg-cyan-400/25 border-cyan-300/60 text-cyan-100'
                          : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.editor.audioModeLayer}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (volumeOriginal > 0) lastNonZeroOrigVolRef.current = volumeOriginal;
                        setVolumeOriginal(0);
                        if (volumeMusic === 0) setVolumeMusic(80);
                        setAudioDirty(true);
                      }}
                      className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-center leading-tight transition ${
                        volumeOriginal === 0
                          ? 'bg-fuchsia-500/25 border-fuchsia-300/60 text-fuchsia-100'
                          : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <VolumeX className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.editor.audioModeReplace}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Independent Dual-Track Volume Controls (Video Original + Music) */}
              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200 tabular-nums">
                    <span>{fmt(t.editor.originalVolLabel, { val: volumeOriginal })}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setVolumeOriginal((v) => {
                          if (v === 0) {
                            return lastNonZeroOrigVolRef.current > 0
                              ? lastNonZeroOrigVolRef.current
                              : 100;
                          }
                          lastNonZeroOrigVolRef.current = v;
                          return 0;
                        });
                        setAudioDirty(true);
                      }}
                      aria-label={fmt(t.editor.originalVolLabel, { val: volumeOriginal })}
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-white/10 hover:bg-white/15 flex items-center justify-center text-cyan-200"
                    >
                      {volumeOriginal === 0 ? (
                        <VolumeX className="w-4 h-4 text-rose-300" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volumeOriginal}
                    onChange={(e) => {
                      const nextVal = Number(e.target.value);
                      if (nextVal > 0) lastNonZeroOrigVolRef.current = nextVal;
                      setVolumeOriginal(nextVal);
                      setAudioDirty(true);
                    }}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200 tabular-nums">
                    <span>{fmt(t.editor.musicVolLabel, { val: volumeMusic })}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setVolumeMusic((v) => (v === 0 ? 80 : 0));
                        setAudioDirty(true);
                      }}
                      aria-label={fmt(t.editor.musicVolLabel, { val: volumeMusic })}
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-white/10 hover:bg-white/15 flex items-center justify-center text-fuchsia-200"
                    >
                      {volumeMusic === 0 ? (
                        <VolumeX className="w-4 h-4 text-rose-300" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volumeMusic}
                    onChange={(e) => {
                      setVolumeMusic(Number(e.target.value));
                      setAudioDirty(true);
                    }}
                    className="w-full accent-fuchsia-400"
                  />
                </div>
              </div>

              {/* Audio Library Tabs: Personal Local Audio vs Built-in JivLaw Sounds */}
              <div ref={librarySectionRef} className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/10">
                  <button
                    type="button"
                    onClick={() => setMusicLibraryTab('local')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition ${
                      musicLibraryTab === 'local'
                        ? 'crystal-btn text-slate-950 font-bold'
                        : 'text-slate-200'
                    }`}
                  >
                    {t.editor.myLocalSoundsBtn} ({personalTracks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMusicLibraryTab('builtin')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition ${
                      musicLibraryTab === 'builtin'
                        ? 'crystal-btn text-slate-950 font-bold'
                        : 'text-slate-200'
                    }`}
                  >
                    {t.editor.builtinSoundsTab} ({sounds.length})
                  </button>
                </div>

                {musicLibraryTab === 'local' ? (
                  <div className="space-y-1.5 md:max-h-[260px] md:overflow-y-auto pe-0.5">
                    {personalTracks.length === 0 ? (
                      <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 text-center space-y-2">
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {t.editor.personalAudioEmpty}
                        </p>
                      </div>
                    ) : (
                      personalTracks.map((tr) => {
                        const selected = isPersonalAudio && personalAudioId === tr.id;
                        const isPrevPlaying = previewPlayingTrackId === tr.id;
                        return (
                          <div
                            key={tr.id}
                            className={`min-h-[52px] px-2.5 py-1.5 rounded-xl flex items-center gap-2 border transition ${
                              selected
                                ? 'bg-cyan-400/20 border-cyan-400/50 text-cyan-100'
                                : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleTrackPreview(
                                  tr.id,
                                  tr.objectUrl,
                                  0,
                                  tr.durationSeconds
                                )
                              }
                              aria-label={
                                isPrevPlaying
                                  ? t.editor.previewAudioPauseAria
                                  : t.editor.previewAudioPlayAria
                              }
                              className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 text-cyan-200"
                            >
                              {isPrevPlaying ? (
                                <Pause className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => applyPersonalTrack(tr)}
                              className="flex-1 min-w-0 text-start py-1"
                            >
                              <p className="text-xs font-semibold text-white truncate">
                                {tr.fileName}
                              </p>
                              <p className="text-[11px] text-slate-300 tabular-nums">
                                {tr.format} · {formatAudioClock(tr.durationSeconds)} ·{' '}
                                {formatAudioSize(tr.sizeBytes)}
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDeletePersonalTrack(tr)}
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
                  <div className="space-y-1.5 md:max-h-[260px] md:overflow-y-auto pe-0.5">
                    {sounds.map((s) => {
                      const selected = !isPersonalAudio && soundId === s.id;
                      const isPrevPlaying = previewPlayingTrackId === s.id;
                      return (
                        <div
                          key={s.id}
                          className={`min-h-[48px] px-2.5 py-1.5 rounded-xl flex items-center gap-2 border transition ${
                            selected
                              ? 'bg-cyan-400/20 text-cyan-100 border-cyan-400/50'
                              : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleTrackPreview(s.id, s.audioUrl, 0, s.durationSeconds)
                            }
                            aria-label={
                              isPrevPlaying
                                ? t.editor.previewAudioPauseAria
                                : t.editor.previewAudioPlayAria
                            }
                            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 text-cyan-200"
                          >
                            {isPrevPlaying ? (
                              <Pause className="w-4 h-4" />
                            ) : (
                              <Play className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => applyBuiltinSound(s)}
                            className="flex-1 min-w-0 text-start py-1"
                          >
                            <p className="text-xs font-semibold truncate">
                              {s.title} — {s.artist}
                            </p>
                            <p className="text-[11px] text-slate-300 tabular-nums">
                              {s.durationSeconds}{t.common.secondsShort}
                            </p>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTool === 'filter' && (
            <div className="space-y-4">
              {/* 0–100% Beauty Intensity Slider */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-cyan-200">Intensitas Beauty &amp; Filter</span>
                  <span className="font-bold text-white tabular-nums">{beautyIntensity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={beautyIntensity}
                  onChange={(e) => setBeautyIntensity(Number(e.target.value))}
                  aria-label={t.editor.beautyFilterIntensityAria || 'Intensitas filter kecantikan'}
                  className="w-full accent-cyan-400"
                />
              </div>

              {/* 10 Natural Beauty Filters + Normal */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  {t.editor.jivlawBeautyFiltersHeading || 'Filter Kecantikan JivLaw (10 Pilihan)'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {BEAUTY_FILTERS.map((f) => {
                    const selected = beautyFilterId === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setBeautyFilterId(f.id)}
                        className={`min-h-[46px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition text-start ${
                          selected
                            ? 'crystal-btn text-slate-950 font-bold'
                            : 'bg-white/10 text-slate-200 hover:bg-white/15'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-lg shrink-0 border border-white/30"
                          style={{ background: f.swatchGradient }}
                        />
                        <span className="truncate">
                          {f.id === 'none'
                            ? t.editor.filterOriginal
                            : translateFilterLabel(f.label)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5 Android-Compatible Face Effects */}
              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-pink-200">
                    {t.editor.faceEffectsHeading || 'Efek Wajah Real-Time (5 Fitur)'}
                  </p>
                  {faceEffectsActive && (
                    <button
                      type="button"
                      onClick={() => setFaceEffects(DEFAULT_FACE_EFFECTS)}
                      className="text-[11px] text-rose-300 hover:underline"
                    >
                      {t.editor.resetLabel || 'Reset'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'softLighting' as const, label: 'Soft Lighting' },
                      { key: 'faceGlow' as const, label: 'Face Glow' },
                      { key: 'skinSmoothing' as const, label: 'Skin Smoothing' },
                      { key: 'naturalMakeup' as const, label: 'Natural Makeup' },
                    ] as const
                  ).map((fx) => {
                    const active = Boolean(faceEffects[fx.key]);
                    return (
                      <button
                        key={fx.key}
                        type="button"
                        onClick={() =>
                          setFaceEffects((prev) => ({ ...prev, [fx.key]: !prev[fx.key] }))
                        }
                        className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold text-start flex items-center justify-between transition ${
                          active
                            ? 'bg-gradient-to-r from-cyan-400/25 via-purple-500/25 to-pink-500/25 border-cyan-300/60 text-white'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span className="truncate">{translateFilterLabel(fx.label)}</span>
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            active ? 'bg-cyan-300' : 'bg-white/25'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* 5th Effect: Face Tracking AR */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-slate-300">
                    {t.editor.faceTrackingArHeading || 'Face Tracking AR'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {FACE_TRACKING_STYLES.map((st) => {
                      const active = faceEffects.faceTracking === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            setFaceEffects((prev) => ({ ...prev, faceTracking: st.id }))
                          }
                          className={`min-h-[38px] px-2 rounded-xl text-[11px] font-semibold transition ${
                            active
                              ? 'crystal-btn text-slate-950 font-bold'
                              : 'bg-white/10 text-slate-300 hover:bg-white/15'
                          }`}
                        >
                          {translateFilterLabel(st.label)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
</div>
  );
};

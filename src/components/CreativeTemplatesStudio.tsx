import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Film,
  ImagePlus,
  Loader2,
  Music,
  Pause,
  Play,
  RefreshCw,
  Scissors,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  VolumeX,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { authFetch, ensureValidAuthToken, parseResponseErrorBody } from '../lib/api';
import {
  BEAUTY_FILTERS,
  CREATIVE_TEMPLATES,
  DEFAULT_FACE_EFFECTS,
  FACE_TRACKING_STYLES,
  encodeFilterPreset,
  getBeautyFilterCss,
  hasActiveFaceEffects,
  type CreativeTemplateDefinition,
} from '../data/creativeStudio';
import type {
  BackDecorationType,
  BeautyFilterId,
  DraftVideoPayload,
  FaceEffectConfig,
  FrontDecorationType,
  PersonalAudioTrack,
  SoundTrack,
  TemplateMediaClip,
  TemplateTransitionType,
  TextOverlayConfig,
  UserProfile,
} from '../types/jivlaw';
import { renderTemplateVideoOnClient } from '../utils/clientTemplateExport';
import { triggerBrowserFileDownload } from '../utils/clientVideoExport';
import { LightweightFaceTracker } from '../utils/faceDetector';
import {
  SUPPORTED_PERSONAL_AUDIO_ACCEPT,
  formatAudioClock,
  listPersonalAudioTracks,
  savePersonalAudioFile,
} from '../utils/personalAudio';
import {
  extractAudioBeatEnvelope,
  renderMotionTemplateFrame,
  type MediaSourceEntry,
} from '../utils/templateMotionEngine';

interface CreativeTemplatesStudioProps {
  sounds: SoundTrack[];
  currentUser: UserProfile | null;
  onRequireAuth?: () => void;
  onBack: () => void;
  onProceedToEditor: (draft: DraftVideoPayload) => void;
  onProceedToPublish: (draft: DraftVideoPayload) => void;
}

function generateClipThumbnailFromImage(
  file: File,
  url: string
): Promise<{ thumb: string; width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 720;
      const h = img.naturalHeight || 1280;
      try {
        const c = document.createElement('canvas');
        c.width = 144;
        c.height = 256;
        const ctx = c.getContext('2d');
        if (ctx) {
          const scale = Math.max(c.width / w, c.height / h);
          const dw = w * scale;
          const dh = h * scale;
          ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
          resolve({ thumb: c.toDataURL('image/jpeg', 0.65), width: w, height: h });
          return;
        }
      } catch {
        /* fallback to original blob URL */
      }
      resolve({ thumb: url, width: w, height: h });
    };
    img.onerror = () => resolve({ thumb: url, width: 720, height: 1280 });
    img.src = url;
    void file;
  });
}

function probeVideoClip(
  file: File,
  url: string
): Promise<{ duration: number; width: number; height: number; thumb: string }> {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.playsInline = true;
    let settled = false;
    const finish = (dur: number, w: number, h: number, thumb = '') => {
      if (settled) return;
      settled = true;
      v.removeAttribute('src');
      v.load();
      resolve({ duration: dur, width: w, height: h, thumb });
    };
    const timer = window.setTimeout(() => finish(5, 720, 1280, ''), 6000);
    v.onloadedmetadata = () => {
      const dur = Number.isFinite(v.duration) && v.duration > 0 ? Math.round(v.duration * 10) / 10 : 5;
      const w = v.videoWidth || 720;
      const h = v.videoHeight || 1280;
      v.currentTime = Math.min(0.4, dur * 0.1);
      v.onseeked = () => {
        window.clearTimeout(timer);
        let thumb = '';
        try {
          const c = document.createElement('canvas');
          c.width = 144;
          c.height = 256;
          const ctx = c.getContext('2d');
          if (ctx && w > 0 && h > 0) {
            const scale = Math.max(c.width / w, c.height / h);
            const dw = w * scale;
            const dh = h * scale;
            ctx.drawImage(v, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
            thumb = c.toDataURL('image/jpeg', 0.6);
          }
        } catch {
          thumb = '';
        }
        finish(dur, w, h, thumb);
      };
    };
    v.onerror = () => {
      window.clearTimeout(timer);
      finish(5, 720, 1280, '');
    };
    v.src = url;
    void file;
  });
}

const thumbImageCache = new Map<string, HTMLImageElement>();

const TemplateLiveThumbCanvas: React.FC<{ template: CreativeTemplateDefinition }> = ({
  template,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let visible = true;
    let rafId = 0;
    let lastDrawMs = 0;
    const phaseOffset =
      CREATIVE_TEMPLATES.findIndex((item) => item.id === template.id) * 0.85;
    const beautyPreset = encodeFilterPreset(
      template.defaultFilterId,
      template.defaultFilterIntensity
    );
    const cssFilter = getBeautyFilterCss(beautyPreset) || 'none';

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      observer.observe(canvas);
    }

    const startLoop = (primaryImg: HTMLImageElement) => {
      if (cancelled) return;
      const toSource = (imgEl: HTMLImageElement): MediaSourceEntry => ({
        kind: 'photo',
        element: imgEl,
        width: imgEl.naturalWidth || 540,
        height: imgEl.naturalHeight || 960,
        durationSec: 3,
      });
      const sources: MediaSourceEntry[] = [toSource(primaryImg)];
      const secondaryUrls = [
        '/assets/beauty-thumbs/korean-style.jpg',
        '/assets/beauty-thumbs/bright-face.jpg',
      ];
      for (const su of secondaryUrls) {
        if (su === template.previewImageUrl) continue;
        const cachedSec = thumbImageCache.get(su);
        if (cachedSec && cachedSec.complete && cachedSec.naturalWidth > 0) {
          sources.push(toSource(cachedSec));
        } else {
          const secImg = new Image();
          secImg.crossOrigin = 'anonymous';
          secImg.onload = () => {
            thumbImageCache.set(su, secImg);
            if (!cancelled) sources.push(toSource(secImg));
          };
          secImg.src = su;
        }
      }
      const startTime = performance.now();

      const draw = (now: number) => {
        if (cancelled) return;
        if (visible && now - lastDrawMs >= 58) {
          lastDrawMs = now;
          const elapsed = ((now - startTime) / 1000 + phaseOffset) % template.defaultDurationSec;
          renderMotionTemplateFrame(ctx, canvas.width, canvas.height, {
            timeSec: elapsed,
            totalDurationSec: template.defaultDurationSec,
            segmentDurationSec: Math.max(2.4, template.defaultClipDurationSec),
            profile: template.motionProfile,
            collageCount: template.collageLayerCount,
            transition: template.defaultTransition,
            backDecoration: template.backDecoration,
            frontDecoration: template.frontDecoration,
            beatSyncEnabled: false,
            beatEnvelope: null,
            cssFilter,
            filterPreset: beautyPreset,
            filterIntensity: template.defaultFilterIntensity,
            faceEffects: DEFAULT_FACE_EFFECTS,
            faceTracker: null,
            textOverlay: null,
            sources,
          });
        }
        rafId = window.requestAnimationFrame(draw);
      };
      rafId = window.requestAnimationFrame(draw);
    };

    const cached = thumbImageCache.get(template.previewImageUrl);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      startLoop(cached);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        thumbImageCache.set(template.previewImageUrl, img);
        startLoop(img);
      };
      img.src = template.previewImageUrl;
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [template]);

  return (
    <canvas
      ref={canvasRef}
      width={135}
      height={240}
      className="w-full h-full block object-cover"
    />
  );
};

export const CreativeTemplatesStudio: React.FC<CreativeTemplatesStudioProps> = ({
  sounds,
  currentUser,
  onRequireAuth,
  onBack,
  onProceedToEditor,
  onProceedToPublish,
}) => {
  const { t, fmt, translateFilterLabel, translateError } = useI18n();
  const cs = t.creativeStudio;
  const ownerKey = currentUser?.id || 'guest';

  // Catalog browsing state (strictly the 12 curated luxury JivLaw templates)
  const [selectedTemplate, setSelectedTemplate] = useState<CreativeTemplateDefinition | null>(null);
  const [clips, setClips] = useState<TemplateMediaClip[]>([]);
  const [replaceClipId, setReplaceClipId] = useState<string | null>(null);

  // Studio styling & motion state initialized from template
  const [filterId, setFilterId] = useState<BeautyFilterId>('aurora-glow');
  const [filterIntensity, setFilterIntensity] = useState<number>(75);
  const [faceEffects, setFaceEffects] = useState<FaceEffectConfig>(DEFAULT_FACE_EFFECTS);
  const [transition, setTransition] = useState<TemplateTransitionType>('fade');
  const [playbackRate, setPlaybackRate] = useState<0.5 | 0.75 | 1>(1);
  const [backDecoration, setBackDecoration] = useState<BackDecorationType>('aurora');
  const [frontDecoration, setFrontDecoration] = useState<FrontDecorationType>('glitter');
  const [targetDurationSec, setTargetDurationSec] = useState<number>(15);
  const [beatSyncEnabled, setBeatSyncEnabled] = useState<boolean>(true);
  const [beatIntervalSec, setBeatIntervalSec] = useState<number>(0);

  const [overlayTitle, setOverlayTitle] = useState('');
  const [overlaySubtitle, setOverlaySubtitle] = useState('');
  const [overlayColor, setOverlayColor] = useState('#FFFFFF');

  // Music state (Licensed built-in OR User's personal device audio OR mute)
  const [selectedSound, setSelectedSound] = useState<SoundTrack | null>(sounds[0] || null);
  const [personalTracks, setPersonalTracks] = useState<PersonalAudioTrack[]>([]);
  const [selectedPersonalAudio, setSelectedPersonalAudio] = useState<PersonalAudioTrack | null>(null);
  const [musicTab, setMusicTab] = useState<'builtin' | 'local'>('builtin');
  const [volumeOriginal, setVolumeOriginal] = useState(50);
  const [volumeMusic, setVolumeMusic] = useState(85);
  const [audioPreviewId, setAudioPreviewId] = useState<string | null>(null);

  // Composer workspace sub-tabs
  const [studioPanel, setStudioPanel] = useState<'clips' | 'motion' | 'beauty' | 'music'>('clips');

  // Live 9:16 preview playback state
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(true);
  const [previewClockSec, setPreviewClockSec] = useState(0);
  const [beatEnvelope, setBeatEnvelope] = useState<Float32Array | null>(null);

  // Render & Export state
  const [busyMode, setBusyMode] = useState<'none' | 'export' | 'editor' | 'publish'>('none');
  const [progressPct, setProgressPct] = useState(0);
  const [progressMsg, setProgressMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const mediaPickerRef = useRef<HTMLInputElement | null>(null);
  const replacePickerRef = useRef<HTMLInputElement | null>(null);
  const localAudioPickerRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewMusicRef = useRef<HTMLAudioElement | null>(null);
  const standaloneAudioRef = useRef<HTMLAudioElement | null>(null);
  const clipsRef = useRef<TemplateMediaClip[]>([]);
  const mediaSourcesRef = useRef<MediaSourceEntry[]>([]);
  const demoSourceRef = useRef<MediaSourceEntry | null>(null);
  const faceTrackerRef = useRef<LightweightFaceTracker | null>(null);

  useEffect(() => {
    clipsRef.current = clips;
  }, [clips]);

  // Clean up object URLs & preview media on unmount
  useEffect(() => {
    return () => {
      for (const c of clipsRef.current) {
        if (c.objectUrl.startsWith('blob:')) URL.revokeObjectURL(c.objectUrl);
      }
      for (const src of mediaSourcesRef.current) {
        if (src.element instanceof HTMLVideoElement) {
          src.element.pause();
          src.element.removeAttribute('src');
          src.element.load();
        }
      }
      if (standaloneAudioRef.current) standaloneAudioRef.current.pause();
      if (previewMusicRef.current) previewMusicRef.current.pause();
    };
  }, []);

  const reloadLocalAudio = useCallback(async () => {
    try {
      const list = await listPersonalAudioTracks(ownerKey);
      setPersonalTracks(list);
    } catch {
      /* ignore */
    }
  }, [ownerKey]);

  useEffect(() => {
    void reloadLocalAudio();
  }, [reloadLocalAudio]);

  const encodedFilterPreset = useMemo(
    () => encodeFilterPreset(filterId, filterIntensity),
    [filterId, filterIntensity]
  );

  const previewCssFilter = useMemo(
    () => getBeautyFilterCss(encodedFilterPreset) || 'none',
    [encodedFilterPreset]
  );

  const effectiveMusicUrl = selectedPersonalAudio?.objectUrl || selectedSound?.audioUrl;
  const hasMusicSelected = Boolean(effectiveMusicUrl && volumeMusic > 0);
  const activeBeatSync = Boolean(beatSyncEnabled && hasMusicSelected);

  // Extract real audio transient beat envelope only when music exists
  useEffect(() => {
    let cancelled = false;
    if (!hasMusicSelected || !effectiveMusicUrl) {
      setBeatEnvelope(null);
      return;
    }
    void extractAudioBeatEnvelope(effectiveMusicUrl, 48).then((env) => {
      if (!cancelled) setBeatEnvelope(env);
    });
    return () => {
      cancelled = true;
    };
  }, [effectiveMusicUrl, hasMusicSelected]);

  const stopPreviewPlayback = useCallback(() => {
    setIsPreviewPlaying(false);
    previewMusicRef.current?.pause();
    for (const s of mediaSourcesRef.current) {
      if (s.element instanceof HTMLVideoElement) s.element.pause();
    }
  }, []);

  const applyTemplate = (tpl: CreativeTemplateDefinition) => {
    stopPreviewPlayback();
    setSelectedTemplate(tpl);
    setFilterId(tpl.defaultFilterId);
    setFilterIntensity(tpl.defaultFilterIntensity);
    setFaceEffects({ ...tpl.defaultFaceEffects });
    setTransition(tpl.defaultTransition);
    setPlaybackRate(tpl.defaultPlaybackRate);
    setBackDecoration(tpl.backDecoration);
    setFrontDecoration(tpl.frontDecoration);
    setTargetDurationSec(tpl.defaultDurationSec);
    setBeatSyncEnabled(tpl.beatSyncDefault);
    setBeatIntervalSec(tpl.beatIntervalSec);
    setOverlayTitle(tpl.defaultOverlayTitle);
    setOverlaySubtitle(tpl.defaultOverlaySubtitle);
    setVolumeOriginal(tpl.prefersPhotos ? 0 : 60);
    setVolumeMusic(85);
    setErrorMsg(null);
    setSuccessMsg(null);
    setStudioPanel('clips');
    setPreviewClockSec(0);
    setIsPreviewPlaying(true);

    if (sounds.length > 0 && !selectedPersonalAudio) {
      const rec = sounds[tpl.recommendedSoundIndex % sounds.length] || sounds[0];
      setSelectedSound(rec);
    }
  };

  // Load sample image for template demo canvas when no user clip added yet
  useEffect(() => {
    if (!selectedTemplate) {
      demoSourceRef.current = null;
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      demoSourceRef.current = {
        kind: 'photo',
        element: img,
        width: img.naturalWidth || 720,
        height: img.naturalHeight || 1280,
        durationSec: 4,
      };
    };
    img.src = selectedTemplate.previewImageUrl;
    return () => {
      cancelled = true;
    };
  }, [selectedTemplate]);

  // Keep MediaSourceEntry objects in sync with user's selected clips
  useEffect(() => {
    let cancelled = false;
    // Cleanup previous video elements
    for (const old of mediaSourcesRef.current) {
      if (old.element instanceof HTMLVideoElement) {
        old.element.pause();
        old.element.removeAttribute('src');
        old.element.load();
      }
    }
    mediaSourcesRef.current = [];

    if (clips.length === 0) return;

    const loadAll = async () => {
      const entries: MediaSourceEntry[] = [];
      for (const clip of clips) {
        if (cancelled) return;
        if (clip.kind === 'photo') {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.src = clip.objectUrl;
          await new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
          if (img.naturalWidth > 0) {
            entries.push({
              kind: 'photo',
              element: img,
              width: img.naturalWidth,
              height: img.naturalHeight,
              durationSec: clip.photoDurationSeconds,
            });
          }
        } else {
          const v = document.createElement('video');
          v.crossOrigin = 'anonymous';
          v.playsInline = true;
          v.loop = true;
          v.muted = true;
          v.preload = 'auto';
          v.playbackRate = playbackRate;
          v.src = clip.objectUrl;
          await new Promise<void>((resolve) => {
            const timer = window.setTimeout(() => resolve(), 5000);
            v.onloadeddata = () => {
              window.clearTimeout(timer);
              resolve();
            };
            v.onerror = () => {
              window.clearTimeout(timer);
              resolve();
            };
          });
          v.currentTime = Math.max(0, clip.trimStart || 0);
          if (isPreviewPlaying) void v.play().catch(() => undefined);
          entries.push({
            kind: 'video',
            element: v,
            width: v.videoWidth || clip.width || 720,
            height: v.videoHeight || clip.height || 1280,
            durationSec: clip.durationSeconds || 5,
          });
        }
      }
      if (!cancelled) {
        mediaSourcesRef.current = entries;
      } else {
        for (const e of entries) {
          if (e.element instanceof HTMLVideoElement) {
            e.element.pause();
            e.element.removeAttribute('src');
            e.element.load();
          }
        }
      }
    };

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, [clips, playbackRate]);

  // Manage live video & music audio sync on play/pause/volume changes
  useEffect(() => {
    const musicEl = previewMusicRef.current;
    if (musicEl) {
      musicEl.volume = Math.max(0, Math.min(1, volumeMusic / 100));
      if (isPreviewPlaying && selectedTemplate && effectiveMusicUrl && volumeMusic > 0 && clips.length > 0) {
        if (musicEl.paused) void musicEl.play().catch(() => undefined);
      } else {
        musicEl.pause();
      }
    }

    for (let i = 0; i < mediaSourcesRef.current.length; i++) {
      const s = mediaSourcesRef.current[i];
      if (s.element instanceof HTMLVideoElement) {
        s.element.playbackRate = playbackRate;
        s.element.muted = volumeOriginal <= 0 || i > 0;
        s.element.volume = Math.max(0, Math.min(1, volumeOriginal / 100));
        if (isPreviewPlaying) {
          if (s.element.paused) void s.element.play().catch(() => undefined);
        } else {
          s.element.pause();
        }
      }
    }
  }, [
    isPreviewPlaying,
    selectedTemplate,
    effectiveMusicUrl,
    volumeMusic,
    volumeOriginal,
    playbackRate,
    clips.length,
  ]);

  // Unified Real-Time 9:16 Motion Canvas Preview Loop (identical renderer to export)
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !selectedTemplate) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    if (!faceTrackerRef.current) {
      faceTrackerRef.current = new LightweightFaceTracker();
    }

    const segmentDurationSec =
      activeBeatSync && beatIntervalSec > 0
        ? Math.max(0.8, beatIntervalSec)
        : Math.max(
            2.0,
            Math.min(4.2, targetDurationSec / Math.max(2, Math.min(6, Math.max(1, clips.length))))
          );

    const overlayPayload: TextOverlayConfig | null =
      overlayTitle.trim() || overlaySubtitle.trim()
        ? {
            text: overlayTitle.trim(),
            subtitle: overlaySubtitle.trim() || undefined,
            font: 'Outfit',
            color: overlayColor,
            animation: 'aurora-shimmer',
          }
        : null;

    let rafId = 0;
    let lastTickMs = performance.now();
    let localClock = previewClockSec;
    let lastUiUpdateMs = 0;

    const drawFrame = (nowMs: number) => {
      const dt = Math.min(0.1, Math.max(0, (nowMs - lastTickMs) / 1000));
      lastTickMs = nowMs;

      if (isPreviewPlaying) {
        localClock = (localClock + dt) % Math.max(1, targetDurationSec);
        if (nowMs - lastUiUpdateMs > 180) {
          lastUiUpdateMs = nowMs;
          setPreviewClockSec(localClock);
        }
      }

      // Keep trimmed videos inside [trimStart, trimEnd]
      for (let i = 0; i < mediaSourcesRef.current.length; i++) {
        const src = mediaSourcesRef.current[i];
        const clip = clipsRef.current[i];
        if (src?.element instanceof HTMLVideoElement && clip) {
          const vStart = Math.max(0, clip.trimStart || 0);
          const vEnd = Math.max(vStart + 0.5, clip.trimEnd || src.durationSec || 8);
          if (src.element.currentTime >= vEnd) {
            src.element.currentTime = vStart;
          }
        }
      }

      const activeSources =
        mediaSourcesRef.current.length > 0
          ? mediaSourcesRef.current
          : demoSourceRef.current
            ? [demoSourceRef.current]
            : [];

      if (activeSources.length > 0) {
        renderMotionTemplateFrame(ctx, canvas.width, canvas.height, {
          timeSec: localClock,
          totalDurationSec: targetDurationSec,
          segmentDurationSec,
          profile: selectedTemplate.motionProfile,
          collageCount: selectedTemplate.collageLayerCount,
          transition,
          backDecoration,
          frontDecoration,
          beatSyncEnabled: activeBeatSync,
          beatEnvelope,
          cssFilter: previewCssFilter,
          filterPreset: encodedFilterPreset,
          filterIntensity,
          faceEffects: hasActiveFaceEffects(faceEffects) ? faceEffects : DEFAULT_FACE_EFFECTS,
          faceTracker: faceTrackerRef.current,
          textOverlay: overlayPayload,
          sources: activeSources,
        });
      } else {
        ctx.fillStyle = '#070b18';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    selectedTemplate,
    isPreviewPlaying,
    targetDurationSec,
    activeBeatSync,
    beatIntervalSec,
    beatEnvelope,
    transition,
    backDecoration,
    frontDecoration,
    previewCssFilter,
    encodedFilterPreset,
    filterIntensity,
    faceEffects,
    overlayTitle,
    overlaySubtitle,
    overlayColor,
    clips.length,
  ]);

  const handleAddMediaFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0 || !selectedTemplate) return;

    setErrorMsg(null);
    const remainingSlots = Math.max(0, selectedTemplate.maxClips - clips.length);
    const chosen = files.slice(0, remainingSlots);
    const added: TemplateMediaClip[] = [];

    for (const file of chosen) {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      if (!isImage && !isVideo) continue;

      const url = URL.createObjectURL(file);
      if (isImage) {
        const meta = await generateClipThumbnailFromImage(file, url);
        added.push({
          id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          kind: 'photo',
          file,
          objectUrl: url,
          name: file.name || cs?.photoFallbackName || 'Foto',
          sizeBytes: file.size,
          width: meta.width,
          height: meta.height,
          durationSeconds: selectedTemplate.defaultClipDurationSec,
          trimStart: 0,
          trimEnd: selectedTemplate.defaultClipDurationSec,
          photoDurationSeconds: selectedTemplate.defaultClipDurationSec,
          thumbnailUrl: meta.thumb,
        });
      } else {
        const meta = await probeVideoClip(file, url);
        const trimEndDefault = Math.min(meta.duration, 10);
        added.push({
          id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          kind: 'video',
          file,
          objectUrl: url,
          name: file.name || cs?.videoFallbackName || 'Video',
          sizeBytes: file.size,
          width: meta.width,
          height: meta.height,
          durationSeconds: meta.duration,
          trimStart: 0,
          trimEnd: Math.max(0.5, Number(trimEndDefault.toFixed(1))),
          photoDurationSeconds: selectedTemplate.defaultClipDurationSec,
          thumbnailUrl: meta.thumb,
        });
      }
    }

    if (added.length > 0) {
      setClips((prev) => [...prev, ...added]);
      setIsPreviewPlaying(true);
    }
  };

  const handleReplaceSingleClip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !replaceClipId || !selectedTemplate) return;

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && !isVideo) return;

    const url = URL.createObjectURL(file);
    let nextClip: TemplateMediaClip;
    if (isImage) {
      const meta = await generateClipThumbnailFromImage(file, url);
      nextClip = {
        id: replaceClipId,
        kind: 'photo',
        file,
        objectUrl: url,
        name: file.name || cs?.photoFallbackName || 'Foto',
        sizeBytes: file.size,
        width: meta.width,
        height: meta.height,
        durationSeconds: selectedTemplate.defaultClipDurationSec,
        trimStart: 0,
        trimEnd: selectedTemplate.defaultClipDurationSec,
        photoDurationSeconds: selectedTemplate.defaultClipDurationSec,
        thumbnailUrl: meta.thumb,
      };
    } else {
      const meta = await probeVideoClip(file, url);
      nextClip = {
        id: replaceClipId,
        kind: 'video',
        file,
        objectUrl: url,
        name: file.name || cs?.videoFallbackName || 'Video',
        sizeBytes: file.size,
        width: meta.width,
        height: meta.height,
        durationSeconds: meta.duration,
        trimStart: 0,
        trimEnd: Math.max(0.5, Math.min(meta.duration, 10)),
        photoDurationSeconds: selectedTemplate.defaultClipDurationSec,
        thumbnailUrl: meta.thumb,
      };
    }

    setClips((prev) =>
      prev.map((c) => {
        if (c.id === replaceClipId) {
          if (c.objectUrl.startsWith('blob:')) URL.revokeObjectURL(c.objectUrl);
          return nextClip;
        }
        return c;
      })
    );
    setReplaceClipId(null);
  };

  const moveClip = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= clips.length) return;
    setClips((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeClip = (id: string) => {
    setClips((prev) => {
      const target = prev.find((c) => c.id === id);
      if (target?.objectUrl.startsWith('blob:')) URL.revokeObjectURL(target.objectUrl);
      return prev.filter((c) => c.id !== id);
    });
  };

  const handlePickLocalAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    try {
      const saved = await savePersonalAudioFile(files[0], ownerKey);
      await reloadLocalAudio();
      setSelectedPersonalAudio(saved);
      setSelectedSound(null);
      setMusicTab('local');
      if (volumeMusic === 0) setVolumeMusic(85);
    } catch (err) {
      setErrorMsg(translateError((err as Error).message));
    }
  };

  const toggleStandaloneAudioPreview = (id: string, url?: string) => {
    if (!url) return;
    if (!standaloneAudioRef.current) standaloneAudioRef.current = new Audio();
    const a = standaloneAudioRef.current;
    if (audioPreviewId === id && !a.paused) {
      a.pause();
      setAudioPreviewId(null);
      return;
    }
    stopPreviewPlayback();
    a.pause();
    a.src = url;
    a.currentTime = 0;
    a.volume = 0.85;
    a.onended = () => setAudioPreviewId(null);
    setAudioPreviewId(id);
    void a.play().catch(() => setAudioPreviewId(null));
  };

  const buildRenderedResult = async (
    includeWatermarkOnExport: boolean
  ): Promise<{
    videoUrl: string;
    blob?: Blob;
    coverUrl?: string;
    durationSeconds: number;
  }> => {
    if (!selectedTemplate) {
      throw new Error(cs?.selectTemplateFirstError || 'Pilih template terlebih dahulu.');
    }

    const textOverlayPayload: TextOverlayConfig | null =
      overlayTitle.trim() || overlaySubtitle.trim()
        ? {
            text: overlayTitle.trim(),
            subtitle: overlaySubtitle.trim() || undefined,
            font: 'Outfit',
            color: overlayColor,
            animation: 'aurora-shimmer',
          }
        : null;

    setProgressMsg(
      cs?.renderingProgressMsg || 'Merender seluruh animasi, kolase & efek 9:16...'
    );
    const clientRes = await renderTemplateVideoOnClient({
      clips,
      profile: selectedTemplate.motionProfile,
      collageCount: selectedTemplate.collageLayerCount,
      transition,
      backDecoration,
      frontDecoration,
      playbackRate,
      beatSyncEnabled: activeBeatSync,
      beatIntervalSec,
      targetDurationSec,
      filterPreset: encodedFilterPreset,
      faceEffects,
      musicUrl: hasMusicSelected ? effectiveMusicUrl : undefined,
      volumeOriginal,
      volumeMusic,
      textOverlay: textOverlayPayload,
      includeWatermark: includeWatermarkOnExport,
      watermarkUsername: currentUser?.username,
      onProgress: (pct, msg) => {
        setProgressPct(pct);
        setProgressMsg(msg);
      },
    });

    // Transcode WebM -> Android-Gallery-ready H.264 + AAC MP4 when user is signed in
    const token = currentUser ? await ensureValidAuthToken() : null;
    if (currentUser && token && !clientRes.blob.type.includes('mp4')) {
      try {
        setProgressPct(97);
        setProgressMsg(
          cs?.optimizingMp4Msg || 'Mengoptimalkan format MP4 1080×1920 untuk galeri HP...'
        );
        const txRes = await authFetch('/api/videos/transcode-mp4?mode=url', {
          method: 'POST',
          headers: {
            'Content-Type': clientRes.blob.type || 'video/webm',
          },
          body: clientRes.blob,
        });
        if (txRes.ok) {
          const txJson = (await txRes.json()) as {
            url: string;
            coverUrl?: string;
            durationSeconds?: number;
          };
          if (txJson.url) {
            return {
              videoUrl: txJson.url,
              coverUrl: txJson.coverUrl,
              durationSeconds: txJson.durationSeconds || clientRes.durationSeconds,
            };
          }
        } else {
          const errBody = await parseResponseErrorBody(txRes).catch(() => ({ error: '' }));
          if (errBody.error) console.warn('MP4 transcode fallback:', errBody.error);
        }
      } catch {
        /* Graceful fallback to local client blob */
      }
    }

    const localUrl = URL.createObjectURL(clientRes.blob);
    return {
      videoUrl: localUrl,
      blob: clientRes.blob,
      durationSeconds: clientRes.durationSeconds,
    };
  };

  const handleAction = async (mode: 'export' | 'editor' | 'publish') => {
    if (!selectedTemplate) return;
    if (clips.length < selectedTemplate.minClips) {
      setErrorMsg(
        fmt(
          cs?.minClipsRequiredError ||
            'Tambahkan minimal {min} foto atau video terlebih dahulu.',
          { min: selectedTemplate.minClips }
        )
      );
      return;
    }
    if (mode === 'publish' && !currentUser) {
      onRequireAuth?.();
      return;
    }

    stopPreviewPlayback();
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyMode(mode);
    setProgressPct(4);
    setProgressMsg(cs?.startingMotionStudioMsg || 'Memulai JivLaw Motion Studio...');

    try {
      const rendered = await buildRenderedResult(mode === 'export');
      const draftPayload: DraftVideoPayload = {
        videoUrl: rendered.videoUrl,
        sourceVideoUrl: rendered.videoUrl.startsWith('/uploads/') ? rendered.videoUrl : undefined,
        blob: rendered.blob,
        coverUrl: rendered.coverUrl || clips[0]?.thumbnailUrl || selectedTemplate.previewImageUrl,
        durationSeconds: rendered.durationSeconds,
        filterPreset: encodedFilterPreset,
        beautyIntensity: filterIntensity,
        faceEffects,
        templateId: selectedTemplate.id,
        playbackRate,
        trimStart: 0,
        trimEnd: rendered.durationSeconds,
        textOverlay:
          overlayTitle.trim() || overlaySubtitle.trim()
            ? {
                text: overlayTitle.trim(),
                subtitle: overlaySubtitle.trim() || undefined,
                font: 'Outfit',
                color: overlayColor,
                animation: 'aurora-shimmer',
              }
            : null,
        soundId: selectedPersonalAudio ? undefined : selectedSound?.id,
        soundTitle: selectedPersonalAudio
          ? selectedPersonalAudio.fileName
          : selectedSound
            ? `${selectedSound.title} — ${selectedSound.artist}`
            : cs?.originalAudioJivlaw || 'Audio Original JivLaw',
        soundUrl: hasMusicSelected ? effectiveMusicUrl : undefined,
        soundOwnerId: selectedPersonalAudio
          ? currentUser?.id
          : selectedSound?.ownerId || selectedSound?.userId || selectedSound?.owner?.id,
        personalAudioId: selectedPersonalAudio?.id,
        personalAudioBlob: selectedPersonalAudio?.blob,
        personalAudioName: selectedPersonalAudio?.fileName,
        personalAudioFormat: selectedPersonalAudio?.format,
        personalAudioDuration: selectedPersonalAudio?.durationSeconds,
        isPersonalAudio: Boolean(selectedPersonalAudio),
        audioTrimStart: 0,
        audioTrimEnd: rendered.durationSeconds,
        audioOffsetSeconds: 0,
        audioDirty: false,
        volumeMusic: 0, // Already mixed accurately into rendered video
        volumeOriginal: 100,
      };

      if (mode === 'export') {
        if (rendered.blob) {
          const ext = rendered.blob.type.includes('mp4') ? 'mp4' : 'webm';
          triggerBrowserFileDownload(
            rendered.blob,
            `jivlaw-${selectedTemplate.id}-${Date.now()}.${ext}`
          );
        } else {
          const resp = await fetch(rendered.videoUrl);
          const blob = await resp.blob();
          triggerBrowserFileDownload(blob, `jivlaw-${selectedTemplate.id}-${Date.now()}.mp4`);
        }
        setSuccessMsg(
          fmt(
            cs?.exportSuccessToast ||
              'Video 9:16 ({dur}d) berhasil diekspor ke perangkat Anda!',
            { dur: rendered.durationSeconds }
          )
        );
      } else if (mode === 'editor') {
        onProceedToEditor(draftPayload);
      } else {
        onProceedToPublish(draftPayload);
      }
    } catch (err) {
      setErrorMsg(translateError((err as Error).message));
    } finally {
      setBusyMode('none');
      setProgressMsg(null);
      setProgressPct(0);
    }
  };

  // VIEW 1: COMPACT LIVE-ANIMATED 12-TEMPLATE GALLERY (3-COLUMN 9:16 VERTICAL MINI THUMBNAILS)
  if (!selectedTemplate) {
    return (
      <div className="jivlaw-viewport-shell w-full flex flex-col overflow-hidden bg-slate-950">
        <header className="shrink-0 pt-safe px-3 py-2.5 border-b border-white/10 bg-transparent jivlaw-transparent-bar flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3 rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{cs?.backBtn || t.common.back}</span>
          </button>
          <div className="text-center min-w-0">
            <h1 className="font-display text-sm sm:text-base font-bold text-white truncate">
              {cs?.catalogTitle || 'Template Video JivLaw'}
            </h1>
            <p className="text-[10px] text-cyan-200 truncate">
              {cs?.catalogLuxurySubtitle || '12 template luxury 9:16 · Ketuk untuk pratinjau penuh'}
            </p>
          </div>
          <div className="w-16" aria-hidden="true" />
        </header>

        {/* Compact small animated thumbnails strictly in a 3-column grid (4 x 3 = 12) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 pb-12 pb-safe">
          <div className="max-w-xl mx-auto grid grid-cols-3 gap-2.5 sm:gap-3">
            {CREATIVE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="group text-start flex flex-col focus:outline-none active:scale-[0.98] transition-transform"
              >
                <div className="relative w-full aspect-[9/16] rounded-xl overflow-hidden border border-white/15 bg-slate-900 shadow-lg group-hover:border-cyan-300/80 transition">
                  <TemplateLiveThumbCanvas template={tpl} />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent flex items-end justify-between px-1.5 pb-1">
                    <span className="text-[9px] font-semibold text-cyan-200 truncate">
                      {tpl.badgeText}
                    </span>
                    <Play className="w-3 h-3 text-white/95 shrink-0" />
                  </div>
                </div>
                <p className="mt-1.5 px-0.5 text-[11px] font-semibold text-white truncate text-center">
                  {tpl.name}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // VIEW 2: LARGE 9:16 REAL-TIME MOTION PREVIEW + COMPOSER
  return (
    <div className="jivlaw-viewport-shell w-full flex flex-col overflow-hidden bg-slate-950">
      <input
        ref={mediaPickerRef}
        type="file"
        multiple
        accept={
          selectedTemplate.prefersPhotos
            ? 'image/jpeg,image/png,image/webp,image/gif,video/*'
            : 'video/*,image/jpeg,image/png,image/webp'
        }
        onChange={handleAddMediaFiles}
        className="hidden"
      />
      <input
        ref={replacePickerRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,video/*"
        onChange={handleReplaceSingleClip}
        className="hidden"
      />
      <input
        ref={localAudioPickerRef}
        type="file"
        accept={SUPPORTED_PERSONAL_AUDIO_ACCEPT}
        onChange={handlePickLocalAudio}
        className="hidden"
      />
      <audio
        ref={previewMusicRef}
        src={effectiveMusicUrl || undefined}
        loop
        preload="auto"
        playsInline
      />

      <header className="shrink-0 pt-safe px-3 py-2 border-b border-white/10 bg-transparent jivlaw-transparent-bar flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={busyMode !== 'none'}
          onClick={() => {
            stopPreviewPlayback();
            setSelectedTemplate(null);
          }}
          className="min-h-[42px] px-3 rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{cs?.galleryBtn || 'Galeri'}</span>
        </button>
        <div className="text-center min-w-0">
          <h1 className="font-display text-sm sm:text-base font-bold text-white truncate">
            {selectedTemplate.name}
          </h1>
          <p className="text-[11px] text-cyan-200 tabular-nums">
            {clips.length} media · 9:16 · {targetDurationSec}
            {cs?.secondsShortSuffix || 's'}
          </p>
        </div>
        <button
          type="button"
          disabled={busyMode !== 'none' || clips.length < selectedTemplate.minClips}
          onClick={() => void handleAction('publish')}
          className="min-h-[42px] px-3.5 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 disabled:opacity-45"
        >
          <Check className="w-4 h-4" />
          <span>{cs?.postNowBtn || 'Posting'}</span>
        </button>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 pb-12 pb-safe">
        {errorMsg && (
          <div className="mb-3 rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2.5 text-xs text-rose-100">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-3 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-4 py-2.5 text-xs text-emerald-100">
            {successMsg}
          </div>
        )}
        {progressMsg && (
          <div className="mb-3 rounded-xl holo-glass border border-cyan-300/40 px-4 py-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-cyan-100">
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {progressMsg}
              </span>
              <span className="tabular-nums font-bold">{progressPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 transition-all"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* LEFT: Unified Live 9:16 Motion Canvas Preview */}
          <div className="md:col-span-5 flex flex-col items-center gap-2.5">
            <div className="relative w-full max-w-[260px] sm:max-w-[285px] aspect-[9/16] rounded-3xl overflow-hidden holo-border bg-slate-950 shadow-2xl">
              <canvas
                ref={previewCanvasRef}
                width={540}
                height={960}
                className="w-full h-full block"
              />

              {/* Live Time & Layer Counter */}
              <div className="pointer-events-none absolute top-2.5 start-2.5 rounded-lg bg-slate-950/70 border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-100 tabular-nums">
                {previewClockSec.toFixed(1)}s / {targetDurationSec}s
              </div>

              {clips.length === 0 ? (
                <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-1.5 rounded-2xl bg-slate-950/80 border border-cyan-300/40 p-3 text-center backdrop-blur-md">
                  <p className="text-[11px] font-semibold text-white">
                    {cs?.activePreviewCaption || 'Pratinjau animasi template aktif'}
                  </p>
                  <button
                    type="button"
                    onClick={() => mediaPickerRef.current?.click()}
                    className="w-full min-h-[40px] px-3 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-1.5"
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>{cs?.addMediaHeroBtn || 'Pilih Foto / Video Anda'}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (isPreviewPlaying) stopPreviewPlayback();
                    else setIsPreviewPlaying(true);
                  }}
                  aria-label={
                    isPreviewPlaying
                      ? cs?.pausePreviewAria || 'Jeda pratinjau'
                      : cs?.playPreviewAria || 'Putar pratinjau'
                  }
                  className="absolute bottom-3 end-3 min-w-[44px] min-h-[44px] rounded-full aurora-studio-ring text-white flex items-center justify-center bg-slate-950/60"
                >
                  {isPreviewPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ms-0.5" />
                  )}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 w-full">
              <button
                type="button"
                disabled={busyMode !== 'none' || clips.length < selectedTemplate.minClips}
                onClick={() => void handleAction('editor')}
                className="min-h-[44px] px-3.5 rounded-xl holo-glass holo-border text-xs font-semibold text-white inline-flex items-center gap-1.5 disabled:opacity-45"
              >
                <Scissors className="w-4 h-4 text-cyan-300" />
                <span>{cs?.openInEditorFullBtn || 'Buka di Editor'}</span>
              </button>
              <button
                type="button"
                disabled={busyMode !== 'none' || clips.length < selectedTemplate.minClips}
                onClick={() => void handleAction('export')}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-cyan-300/35 text-xs font-semibold text-cyan-100 inline-flex items-center gap-1.5 disabled:opacity-45"
              >
                <Download className="w-4 h-4 text-cyan-300" />
                <span>{cs?.export916ToPhoneBtn || 'Ekspor 9:16 ke HP'}</span>
              </button>
            </div>
          </div>

          {/* RIGHT: Controls Panel */}
          <div className="md:col-span-7 rounded-2xl sm:rounded-3xl holo-glass holo-border p-3.5 sm:p-4 space-y-4">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/10">
              {(
                [
                  { id: 'clips', label: cs?.tabClips || 'Klip', icon: Film },
                  { id: 'motion', label: cs?.tabMotion || 'Efek & Gerak', icon: Sliders },
                  { id: 'beauty', label: cs?.tabBeauty || 'Beauty', icon: Sparkles },
                  { id: 'music', label: cs?.tabMusic || 'Musik', icon: Music },
                ] as const
              ).map((tabItem) => {
                const Icon = tabItem.icon;
                return (
                  <button
                    key={tabItem.id}
                    type="button"
                    onClick={() => setStudioPanel(tabItem.id)}
                    className={`min-h-[42px] px-1 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition ${
                      studioPanel === tabItem.id
                        ? 'crystal-btn text-slate-950 font-bold'
                        : 'text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tabItem.label}</span>
                  </button>
                );
              })}
            </div>

            {studioPanel === 'clips' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-300">
                    {fmt(
                      cs?.collageLayerSummary ||
                        '1 foto otomatis jadi {layers} layer bergerak · Maks {max}',
                      {
                        layers: selectedTemplate.collageLayerCount,
                        max: selectedTemplate.maxClips,
                      }
                    )}
                  </p>
                  <button
                    type="button"
                    disabled={clips.length >= selectedTemplate.maxClips}
                    onClick={() => mediaPickerRef.current?.click()}
                    className="min-h-[40px] px-3 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 disabled:opacity-45 shrink-0"
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>{cs?.addMoreBtn || '+ Tambah Foto / Video'}</span>
                  </button>
                </div>

                {clips.length === 0 ? (
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-center text-xs text-slate-300">
                    {cs?.collageEmptyHint ||
                      'Pilih minimal 1 foto atau video dari HP Anda. Sistem otomatis menduplikasi dan menganimasikan kolase 9:16 secara menyeluruh.'}
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[340px] overflow-y-auto pe-1">
                    {clips.map((clip, i) => (
                      <div
                        key={clip.id}
                        className="rounded-2xl p-2.5 border bg-white/5 border-white/10 flex items-center gap-2.5"
                      >
                        <div className="w-11 h-16 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/15 flex items-center justify-center">
                          {clip.thumbnailUrl ? (
                            <img
                              src={clip.thumbnailUrl}
                              alt={clip.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Film className="w-5 h-5 text-cyan-300" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-white truncate">
                              {i + 1}. {clip.name}
                            </p>
                            <span className="text-[10px] text-cyan-200 tabular-nums shrink-0">
                              {clip.kind === 'photo'
                                ? cs?.collagePhotoBadge || 'Foto Kolase'
                                : fmt(cs?.clipLabelVideo || '{dur}s Video', {
                                    dur: (clip.trimEnd - clip.trimStart).toFixed(1),
                                  })}
                            </span>
                          </div>

                          {clip.kind === 'video' ? (
                            <label className="block text-[11px] text-slate-300">
                              {fmt(
                                cs?.trimClipRangeLabel ||
                                  'Potong klip: 0s – {end}s (maks {max}s)',
                                {
                                  end: clip.trimEnd.toFixed(1),
                                  max: clip.durationSeconds,
                                }
                              )}
                              <input
                                type="range"
                                min={0.5}
                                max={Math.max(1, clip.durationSeconds)}
                                step={0.5}
                                value={clip.trimEnd}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  setClips((prev) =>
                                    prev.map((c) => (c.id === clip.id ? { ...c, trimEnd: v } : c))
                                  );
                                }}
                                className="w-full accent-fuchsia-400 mt-0.5"
                              />
                            </label>
                          ) : (
                            <p className="text-[11px] text-slate-400">
                              {fmt(
                                cs?.collagePhotoActiveNote ||
                                  'Aktif pada seluruh komposisi kolase {sec} detik',
                                { sec: targetDurationSec }
                              )}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-1 shrink-0">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={i === 0}
                              onClick={() => moveClip(i, -1)}
                              aria-label={cs?.moveUpAria || 'Naikkan urutan'}
                              className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center disabled:opacity-30"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={i === clips.length - 1}
                              onClick={() => moveClip(i, 1)}
                              aria-label={cs?.moveDownAria || 'Turunkan urutan'}
                              className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center disabled:opacity-30"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setReplaceClipId(clip.id);
                                replacePickerRef.current?.click();
                              }}
                              aria-label={cs?.replaceBtn || 'Ganti klip'}
                              className="w-8 h-8 rounded-lg bg-cyan-400/20 text-cyan-200 flex items-center justify-center"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeClip(clip.id)}
                              aria-label={cs?.deleteClipAria || 'Hapus klip'}
                              className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-200 flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {studioPanel === 'motion' && (
              <div className="space-y-4">
                {/* Output Duration Selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">
                      {cs?.durationTitle || 'Durasi Video Output'}
                    </span>
                    <span className="text-cyan-200 tabular-nums font-bold">
                      {fmt(cs?.durationSecondsReadout || '{sec} detik', { sec: targetDurationSec })}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[10, 15, 20, 30].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setTargetDurationSec(sec)}
                        className={`min-h-[38px] rounded-xl text-xs font-semibold border transition ${
                          targetDurationSec === sec
                            ? 'crystal-btn text-slate-950 border-transparent font-bold'
                            : 'bg-white/10 text-white border-white/15'
                        }`}
                      >
                        {sec}
                        {cs?.secondsShortSuffix || 'd'}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={45}
                    step={1}
                    value={targetDurationSec}
                    onChange={(e) => setTargetDurationSec(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                {/* Transitions */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-white">
                    {cs?.dynamicTransitionTitle || 'Transisi Dinamis'}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {(
                      [
                        { id: 'flash', label: cs?.transFlash || 'Flash' },
                        { id: 'spin', label: cs?.transSpin || 'Spin' },
                        { id: 'swipe', label: cs?.transSwipe || 'Swipe' },
                        { id: 'dissolve', label: 'Dissolve' },
                        { id: 'fade', label: cs?.transFade || 'Fade' },
                        { id: 'none', label: cs?.transCut || 'Cut' },
                      ] as const
                    ).map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => setTransition(tr.id)}
                        className={`min-h-[38px] rounded-xl text-xs font-semibold border transition ${
                          transition === tr.id
                            ? 'bg-fuchsia-500/25 border-fuchsia-300/60 text-fuchsia-100'
                            : 'bg-white/5 border-white/15 text-slate-200'
                        }`}
                      >
                        {tr.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Back Decorations */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-white">
                    {cs?.backDecorTitle || 'Efek Latar Belakang'}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'aurora', label: cs?.decorAurora || 'Aurora' },
                        { id: 'galaxy', label: cs?.decorGalaxy || 'Galaxy' },
                        { id: 'rainbow-glow', label: cs?.decorRainbow || 'Rainbow' },
                        { id: 'bokeh', label: cs?.decorBokeh || 'Bokeh' },
                        { id: 'glow-particles', label: cs?.decorParticles || 'Partikel' },
                        { id: 'none', label: cs?.decorOff || 'Mati' },
                      ] as const
                    ).map((bd) => (
                      <button
                        key={bd.id}
                        type="button"
                        onClick={() => setBackDecoration(bd.id)}
                        className={`min-h-[38px] rounded-xl text-xs font-semibold border transition ${
                          backDecoration === bd.id
                            ? 'bg-cyan-400/25 border-cyan-300/60 text-cyan-100'
                            : 'bg-white/5 border-white/15 text-slate-200'
                        }`}
                      >
                        {bd.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Front Face-Safe Decorations */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-white">
                    {cs?.frontDecorTitle || 'Efek Depan Animasi (Aman Wajah)'}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'hearts', label: cs?.frontLove || 'Love ❤️' },
                        { id: 'roses', label: cs?.frontRoses || 'Mawar 🌹' },
                        { id: 'butterflies', label: cs?.frontButterflies || 'Kupu-kupu' },
                        { id: 'chains', label: cs?.frontChains || 'Rantai 3D' },
                        { id: 'bubbles', label: cs?.frontBubbles || 'Gelembung' },
                        { id: 'crystal', label: cs?.frontCrystal || 'Kristal' },
                        { id: 'stars', label: cs?.frontStars || 'Bintang' },
                        { id: 'flowers', label: cs?.frontFlowers || 'Bunga' },
                        { id: 'clouds', label: cs?.frontClouds || 'Awan Bintang' },
                        { id: 'glitter', label: cs?.frontGlitter || 'Glitter' },
                        { id: 'none', label: cs?.decorOff || 'Mati' },
                      ] as const
                    ).map((fd) => (
                      <button
                        key={fd.id}
                        type="button"
                        onClick={() => setFrontDecoration(fd.id)}
                        className={`min-h-[38px] rounded-xl text-xs font-semibold border transition ${
                          frontDecoration === fd.id
                            ? 'bg-pink-500/25 border-pink-300/60 text-pink-100'
                            : 'bg-white/5 border-white/15 text-slate-200'
                        }`}
                      >
                        {fd.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Speed & Beat Sync */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-white">
                      {cs?.clipSpeedTitle || 'Kecepatan Klip'}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([0.5, 0.75, 1] as const).map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setPlaybackRate(spd)}
                          className={`min-h-[38px] rounded-xl text-xs font-semibold border transition ${
                            playbackRate === spd
                              ? 'crystal-btn text-slate-950 border-transparent'
                              : 'bg-white/10 text-white border-white/15'
                          }`}
                        >
                          {spd === 1 ? '1x' : `${spd}x`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-white">
                        {cs?.beatSyncTitle || 'Beat Sync Musik'}
                      </p>
                      <button
                        type="button"
                        disabled={!hasMusicSelected}
                        onClick={() => setBeatSyncEnabled((v) => !v)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition disabled:opacity-40 ${
                          activeBeatSync
                            ? 'bg-cyan-400/25 border-cyan-300/60 text-cyan-100'
                            : 'bg-white/5 border-white/15 text-slate-300'
                        }`}
                      >
                        {activeBeatSync
                          ? cs?.statusActive || 'Aktif'
                          : cs?.statusInactive || 'Nonaktif'}
                      </button>
                    </div>
                    {!hasMusicSelected ? (
                      <p className="text-[11px] text-amber-200/90">
                        {cs?.beatSyncNeedMusic ||
                          'Pilih musik terlebih dahulu di tab Musik untuk mengaktifkan Beat Sync.'}
                      </p>
                    ) : (
                      <div className="grid grid-cols-4 gap-1">
                        {[0, 0.8, 1.2, 1.5].map((beat) => (
                          <button
                            key={beat}
                            type="button"
                            onClick={() => {
                              setBeatSyncEnabled(true);
                              setBeatIntervalSec(beat);
                            }}
                            className={`min-h-[36px] rounded-lg text-[11px] font-semibold border transition ${
                              activeBeatSync && beatIntervalSec === beat
                                ? 'bg-cyan-400/25 border-cyan-300/60 text-cyan-100'
                                : 'bg-white/5 border-white/15 text-slate-200'
                            }`}
                          >
                            {beat === 0 ? cs?.autoLabel || 'Auto' : `${beat}s`}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Text Overlay */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <p className="text-xs font-semibold text-white">
                    {cs?.overlayTitleHeading || 'Teks Judul Template'}
                  </p>
                  <input
                    type="text"
                    value={overlayTitle}
                    onChange={(e) => setOverlayTitle(e.target.value)}
                    placeholder={cs?.overlayTitlePlaceholder || 'Judul teks di atas video...'}
                    className="w-full min-h-[40px] rounded-xl bg-white/10 border border-white/15 px-3 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={overlaySubtitle}
                    onChange={(e) => setOverlaySubtitle(e.target.value)}
                    placeholder={cs?.overlaySubtitlePlaceholder || 'Subjudul singkat...'}
                    className="w-full min-h-[40px] rounded-xl bg-white/10 border border-white/15 px-3 text-xs text-white"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    {['#FFFFFF', '#67E8F9', '#F472B6', '#C084FC', '#FDE047'].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setOverlayColor(col)}
                        style={{ backgroundColor: col }}
                        aria-label={fmt(cs?.pickColorAria || 'Pilih warna {col}', { col })}
                        className={`w-7 h-7 rounded-full border-2 ${
                          overlayColor === col ? 'border-cyan-300 scale-110' : 'border-white/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {studioPanel === 'beauty' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">
                      {cs?.beautySliderTitle || 'Filter Kecantikan (0% – 100%)'}
                    </span>
                    <span className="text-cyan-200 tabular-nums font-bold">{filterIntensity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={filterIntensity}
                    onChange={(e) => setFilterIntensity(Number(e.target.value))}
                    className="w-full accent-pink-400"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 max-h-[210px] overflow-y-auto pe-1">
                    {BEAUTY_FILTERS.map((f) => {
                      const active = filterId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setFilterId(f.id);
                            if (f.id !== 'none' && filterIntensity === 0) setFilterIntensity(75);
                          }}
                          className={`min-h-[42px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition ${
                            active
                              ? 'crystal-btn text-slate-950 border-transparent'
                              : 'bg-white/10 text-white border-white/10 hover:bg-white/15'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full shrink-0 border border-white/40"
                            style={{ background: f.swatchGradient }}
                          />
                          <span className="truncate">{translateFilterLabel(f.label)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <p className="text-xs font-semibold text-white">
                    {cs?.naturalArTitle || 'Efek Wajah & AR Natural'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { key: 'softLighting', label: 'Soft Lighting' },
                        { key: 'faceGlow', label: 'Face Glow' },
                        { key: 'skinSmoothing', label: 'Skin Smoothing' },
                        { key: 'naturalMakeup', label: 'Natural Makeup' },
                      ] as const
                    ).map((item) => {
                      const on = faceEffects[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            setFaceEffects((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                          }
                          className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border text-start transition ${
                            on
                              ? 'bg-pink-500/25 border-pink-300/60 text-pink-100'
                              : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          {translateFilterLabel(item.label)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-1">
                    <p className="text-[11px] text-slate-300 mb-1.5">
                      {cs?.faceTrackingEffectsTitle || 'Face Tracking Effects'}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {FACE_TRACKING_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            setFaceEffects((prev) => ({ ...prev, faceTracking: st.id }))
                          }
                          className={`min-h-[38px] px-2 rounded-xl text-[11px] font-semibold border transition ${
                            faceEffects.faceTracking === st.id
                              ? 'bg-cyan-400/25 border-cyan-300/60 text-cyan-100'
                              : 'bg-white/5 border-white/15 text-slate-300'
                          }`}
                        >
                          {translateFilterLabel(st.label)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {studioPanel === 'music' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/10 flex-1">
                    <button
                      type="button"
                      onClick={() => setMusicTab('builtin')}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                        musicTab === 'builtin'
                          ? 'crystal-btn text-slate-950 font-bold'
                          : 'text-slate-200'
                      }`}
                    >
                      {cs?.musicBuiltinTab || 'Musik JivLaw'} ({sounds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setMusicTab('local')}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                        musicTab === 'local'
                          ? 'crystal-btn text-slate-950 font-bold'
                          : 'text-slate-200'
                      }`}
                    >
                      {cs?.musicDeviceTab || 'Musik HP'} ({personalTracks.length})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => localAudioPickerRef.current?.click()}
                    className="min-h-[40px] px-3 rounded-xl bg-cyan-400/20 border border-cyan-300/45 text-xs font-semibold text-cyan-100 inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{cs?.pickMp3Btn || 'Pilih MP3'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                  <span className="text-xs text-slate-200 truncate">
                    {selectedPersonalAudio
                      ? fmt(cs?.activeTrackPrefix || 'Aktif: {name}', {
                          name: selectedPersonalAudio.fileName,
                        })
                      : selectedSound
                        ? fmt(cs?.activeTrackPrefix || 'Aktif: {name}', {
                            name: selectedSound.title,
                          })
                        : cs?.noMusicBeatOff || 'Tanpa Musik (Beat Sync nonaktif)'}
                  </span>
                  {(selectedSound || selectedPersonalAudio) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSound(null);
                        setSelectedPersonalAudio(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1 shrink-0"
                    >
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>{cs?.muteMusicBtn || 'Matikan Musik'}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs text-slate-200">
                  <label>
                    {fmt(cs?.origVolLabel || 'Volume Video Asli: {val}%', { val: volumeOriginal })}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={volumeOriginal}
                      onChange={(e) => setVolumeOriginal(Number(e.target.value))}
                      className="w-full accent-cyan-400 mt-1"
                    />
                  </label>
                  <label>
                    {fmt(cs?.musicVolLabel || 'Volume Musik: {val}%', { val: volumeMusic })}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={volumeMusic}
                      onChange={(e) => setVolumeMusic(Number(e.target.value))}
                      className="w-full accent-fuchsia-400 mt-1"
                    />
                  </label>
                </div>

                <div className="space-y-1.5 max-h-[210px] overflow-y-auto pe-1">
                  {musicTab === 'builtin' ? (
                    sounds.map((s) => {
                      const active = !selectedPersonalAudio && selectedSound?.id === s.id;
                      const prev = audioPreviewId === s.id;
                      return (
                        <div
                          key={s.id}
                          className={`min-h-[46px] px-2.5 py-1.5 rounded-xl flex items-center gap-2 border ${
                            active
                              ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                              : 'bg-white/5 border-white/10 text-slate-200'
                          }`}
                        >
                          {s.audioUrl && (
                            <button
                              type="button"
                              onClick={() => toggleStandaloneAudioPreview(s.id, s.audioUrl)}
                              aria-label={cs?.previewMusicAria || 'Pratinjau musik'}
                              className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-cyan-200 shrink-0"
                            >
                              {prev ? (
                                <Pause className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPersonalAudio(null);
                              setSelectedSound(s);
                              if (volumeMusic === 0) setVolumeMusic(85);
                            }}
                            className="flex-1 min-w-0 text-start text-xs"
                          >
                            <p className="font-semibold truncate">
                              {s.title} — {s.artist}
                            </p>
                            <p className="text-[11px] text-slate-300 tabular-nums">
                              {s.durationSeconds}s · {cs?.jivlawLicenseLabel || 'Lisensi JivLaw'}
                            </p>
                          </button>
                        </div>
                      );
                    })
                  ) : personalTracks.length === 0 ? (
                    <p className="text-xs text-slate-300 text-center py-4">
                      {cs?.emptyDeviceAudio ||
                        'Belum ada audio dari HP. Tekan "Pilih MP3" untuk menambahkan musik pribadi Anda.'}
                    </p>
                  ) : (
                    personalTracks.map((tr) => {
                      const active = selectedPersonalAudio?.id === tr.id;
                      const prev = audioPreviewId === tr.id;
                      return (
                        <div
                          key={tr.id}
                          className={`min-h-[46px] px-2.5 py-1.5 rounded-xl flex items-center gap-2 border ${
                            active
                              ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                              : 'bg-white/5 border-white/10 text-slate-200'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleStandaloneAudioPreview(tr.id, tr.objectUrl)}
                            aria-label={cs?.previewPhoneAudioAria || 'Pratinjau audio HP'}
                            className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-cyan-200 shrink-0"
                          >
                            {prev ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPersonalAudio(tr);
                              setSelectedSound(null);
                              if (volumeMusic === 0) setVolumeMusic(85);
                            }}
                            className="flex-1 min-w-0 text-start text-xs"
                          >
                            <p className="font-semibold truncate">{tr.fileName}</p>
                            <p className="text-[11px] text-slate-300 tabular-nums">
                              {tr.format} · {formatAudioClock(tr.durationSeconds)}
                            </p>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

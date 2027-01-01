import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Film,
  GripVertical,
  Layers,
  Pause,
  Play,
  Plus,
  Scissors,
  Send,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { apiFetch, authFetch, parseResponseErrorBody } from '../lib/api';
import type {
  DraftVideoPayload,
  MergeClipDraft,
  MergeTransitionType,
  UserProfile,
} from '../types/jivlaw';

interface MultiVideoMergeStudioProps {
  initialFiles: File[];
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onBack: () => void;
  onProceedToEditor: (draft: DraftVideoPayload) => void;
  onProceedToPublish: (draft: DraftVideoPayload) => void;
}

const MAX_CLIPS = 20;
const MIN_CLIPS = 2;
const MAX_CLIP_BYTES = 150 * 1024 * 1024;

function formatSec(sec: number, secUnit: string): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  if (safe >= 60) {
    const mins = Math.floor(safe / 60);
    const rem = Math.floor(safe % 60);
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }
  return `${safe.toFixed(1)}${secUnit}`;
}

async function probeAndThumbnailSingleFile(
  file: File,
  messages: { timeoutMsg: string; unsupportedMsg: string; defaultName: string }
): Promise<MergeClipDraft> {
  const objectUrl = URL.createObjectURL(file);
  const vid = document.createElement('video');
  vid.muted = true;
  vid.playsInline = true;
  vid.preload = 'metadata';
  vid.src = objectUrl;

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error(messages.timeoutMsg)), 12000);
      vid.onloadeddata = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      vid.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error(messages.unsupportedMsg));
      };
    });

    const duration = Math.max(0.5, Number.isFinite(vid.duration) ? vid.duration : 5);
    const width = vid.videoWidth || 720;
    const height = vid.videoHeight || 1280;

    // Seek briefly to grab 1 lightweight thumbnail frame without keeping frame buffers in RAM
    const seekTarget = Math.min(0.25, duration * 0.15);
    if (seekTarget > 0.02) {
      await new Promise<void>((resolve) => {
        const t = window.setTimeout(resolve, 1200);
        vid.onseeked = () => {
          window.clearTimeout(t);
          resolve();
        };
        try {
          vid.currentTime = seekTarget;
        } catch {
          window.clearTimeout(t);
          resolve();
        }
      });
    }

    const thumbW = 144;
    const thumbH = 256;
    const canvas = document.createElement('canvas');
    canvas.width = thumbW;
    canvas.height = thumbH;
    const ctx = canvas.getContext('2d');
    let thumbnailUrl = '';
    if (ctx) {
      ctx.fillStyle = '#0b162e';
      ctx.fillRect(0, 0, thumbW, thumbH);
      const scale = Math.min(thumbW / width, thumbH / height);
      const dw = width * scale;
      const dh = height * scale;
      ctx.drawImage(vid, (thumbW - dw) / 2, (thumbH - dh) / 2, dw, dh);
      thumbnailUrl = canvas.toDataURL('image/jpeg', 0.65);
    }

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      file,
      objectUrl,
      name: file.name || messages.defaultName,
      sizeBytes: file.size,
      durationSeconds: Number(duration.toFixed(2)),
      width,
      height,
      trimStart: 0,
      trimEnd: Number(duration.toFixed(2)),
      thumbnailUrl,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  } finally {
    vid.removeAttribute('src');
    vid.load();
  }
}

export const MultiVideoMergeStudio: React.FC<MultiVideoMergeStudioProps> = ({
  initialFiles,
  currentUser,
  onRequireAuth,
  onBack,
  onProceedToEditor,
  onProceedToPublish,
}) => {
  const { t, fmt, translateError } = useI18n();
  const transitionOptions = useMemo<{ id: MergeTransitionType; label: string; desc: string }[]>(
    () => [
      { id: 'none', label: t.merge.transitionNone, desc: t.merge.transitionNoneDesc },
      { id: 'fade', label: t.merge.transitionFade, desc: t.merge.transitionFadeDesc },
      { id: 'dissolve', label: t.merge.transitionDissolve, desc: t.merge.transitionDissolveDesc },
      { id: 'slide', label: t.merge.transitionSlide, desc: t.merge.transitionSlideDesc },
    ],
    [t]
  );

  const [clips, setClips] = useState<MergeClipDraft[]>([]);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [transition, setTransition] = useState<MergeTransitionType>('fade');
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [loadingProgressText, setLoadingProgressText] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Preview modes: 'clip' (edit trim on active clip) or 'combined' (sequential preview before merge)
  const [previewMode, setPreviewMode] = useState<'clip' | 'combined'>('combined');
  const [combinedIdx, setCombinedIdx] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(true);
  const [transitionVisualPhase, setTransitionVisualPhase] = useState(false);

  // Drag-and-drop state (pointer touch + mouse compatible on Android)
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const draggingIdxRef = useRef<number | null>(null);

  // Merge execution state
  const [merging, setMerging] = useState(false);
  const [mergeStage, setMergeStage] = useState('');
  const [mergePercent, setMergePercent] = useState(0);
  const [mergedResult, setMergedResult] = useState<{
    videoUrl: string;
    durationSeconds: number;
    width: number;
    height: number;
  } | null>(null);

  const stageVideoRef = useRef<HTMLVideoElement | null>(null);
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const clipsRef = useRef<MergeClipDraft[]>([]);
  const initializedRef = useRef(false);

  useEffect(() => {
    clipsRef.current = clips;
  }, [clips]);

  // Free all object URLs cleanly when leaving the studio
  useEffect(() => {
    return () => {
      for (const c of clipsRef.current) {
        URL.revokeObjectURL(c.objectUrl);
      }
    };
  }, []);

  const ingestFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setError(null);

    const remainingSlots = MAX_CLIPS - clipsRef.current.length;
    if (remainingSlots <= 0) {
      setError(fmt(t.merge.maxClipsError, { max: MAX_CLIPS }));
      return;
    }

    const accepted: File[] = [];
    let skippedOversize = 0;
    for (const f of files) {
      if (accepted.length >= remainingSlots) break;
      if (f.size > MAX_CLIP_BYTES) {
        skippedOversize += 1;
        continue;
      }
      accepted.push(f);
    }

    if (files.length > remainingSlots) {
      setError(fmt(t.merge.remainingSlotsError, { slots: remainingSlots, max: MAX_CLIPS }));
    } else if (skippedOversize > 0) {
      setError(fmt(t.merge.skippedOversizeError, { count: skippedOversize }));
    }

    if (accepted.length === 0) return;

    setLoadingFiles(true);
    const added: MergeClipDraft[] = [];
    try {
      for (let i = 0; i < accepted.length; i++) {
        setLoadingProgressText(fmt(t.merge.loadingClipProgress, { current: i + 1, total: accepted.length }));
        const clip = await probeAndThumbnailSingleFile(accepted[i], {
          timeoutMsg: t.merge.readTimeoutError,
          unsupportedMsg: fmt(t.merge.unsupportedFormatError, { name: accepted[i].name }),
          defaultName: t.merge.defaultClipName,
        });
        added.push(clip);
      }
      setClips((prev) => {
        const next = [...prev, ...added];
        if (!activeClipId && next.length > 0) {
          setActiveClipId(next[0].id);
        }
        return next;
      });
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg ? translateError(msg) : t.merge.readPartialFailedError);
    } finally {
      setLoadingFiles(false);
      setLoadingProgressText('');
    }
  }, [activeClipId, fmt, t, translateError]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    if (initialFiles.length > 0) {
      void ingestFiles(initialFiles);
    }
  }, [initialFiles, ingestFiles]);

  const activeClip = useMemo(
    () => clips.find((c) => c.id === activeClipId) || clips[0] || null,
    [clips, activeClipId]
  );

  const activePreviewClip = useMemo(() => {
    if (clips.length === 0) return null;
    if (previewMode === 'combined') {
      return clips[Math.min(combinedIdx, clips.length - 1)] || clips[0];
    }
    return activeClip;
  }, [clips, previewMode, combinedIdx, activeClip]);

  const totalEstimatedDuration = useMemo(() => {
    if (clips.length === 0) return 0;
    const rawSum = clips.reduce((acc, c) => acc + Math.max(0.4, c.trimEnd - c.trimStart), 0);
    if (transition === 'none' || clips.length < 2) return rawSum;
    const overlap = Math.min(0.4 * (clips.length - 1), rawSum * 0.25);
    return Math.max(0.5, rawSum - overlap);
  }, [clips, transition]);

  // Sync stage video start/loop with trimStart & trimEnd
  useEffect(() => {
    const v = stageVideoRef.current;
    if (!v || !activePreviewClip || mergedResult) return;

    const handleLoaded = () => {
      try {
        v.currentTime = activePreviewClip.trimStart;
      } catch {
        /* ignore */
      }
      if (isPlayingPreview) {
        void v.play().catch(() => undefined);
      }
    };

    v.addEventListener('loadeddata', handleLoaded, { once: true });
    if (v.readyState >= 2) {
      handleLoaded();
    }
    return () => {
      v.removeEventListener('loadeddata', handleLoaded);
    };
  }, [activePreviewClip?.id, previewMode, mergedResult]);

  const handleStageTimeUpdate = () => {
    const v = stageVideoRef.current;
    if (!v || !activePreviewClip || mergedResult) return;

    if (v.currentTime < activePreviewClip.trimStart) {
      v.currentTime = activePreviewClip.trimStart;
      return;
    }

    if (v.currentTime >= activePreviewClip.trimEnd - 0.04) {
      if (previewMode === 'combined' && clips.length > 1) {
        if (transition !== 'none') {
          setTransitionVisualPhase(true);
          window.setTimeout(() => setTransitionVisualPhase(false), 260);
        }
        setCombinedIdx((idx) => (idx + 1) % clips.length);
      } else {
        v.currentTime = activePreviewClip.trimStart;
        if (isPlayingPreview) {
          void v.play().catch(() => undefined);
        }
      }
    }
  };

  const toggleStagePlay = () => {
    const v = stageVideoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play().catch(() => undefined);
      setIsPlayingPreview(true);
    } else {
      v.pause();
      setIsPlayingPreview(false);
    }
  };

  const reorderClip = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    setClips((prev) => {
      if (fromIdx >= prev.length || toIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleRemoveClip = (id: string) => {
    setClips((prev) => {
      const target = prev.find((c) => c.id === id);
      if (target) URL.revokeObjectURL(target.objectUrl);
      const next = prev.filter((c) => c.id !== id);
      if (activeClipId === id) {
        setActiveClipId(next[0]?.id || null);
      }
      setCombinedIdx((idx) => Math.min(idx, Math.max(0, next.length - 1)));
      return next;
    });
  };

  const updateActiveTrim = (field: 'trimStart' | 'trimEnd', rawVal: number) => {
    if (!activeClip) return;
    const maxDur = activeClip.durationSeconds;
    setClips((prev) =>
      prev.map((c) => {
        if (c.id !== activeClip.id) return c;
        if (field === 'trimStart') {
          const nextStart = Math.max(0, Math.min(c.trimEnd - 0.4, Number(rawVal.toFixed(1))));
          return { ...c, trimStart: nextStart };
        }
        const nextEnd = Math.min(maxDur, Math.max(c.trimStart + 0.4, Number(rawVal.toFixed(1))));
        return { ...c, trimEnd: nextEnd };
      })
    );
  };

  // Pointer drag-and-drop handlers (works smoothly on both Android touch & desktop)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (draggingIdxRef.current === null) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const card = el?.closest('[data-clip-index]') as HTMLElement | null;
      if (!card) return;
      const targetIdx = Number(card.dataset.clipIndex);
      if (Number.isInteger(targetIdx) && targetIdx !== draggingIdxRef.current) {
        reorderClip(draggingIdxRef.current, targetIdx);
        draggingIdxRef.current = targetIdx;
        setDraggingIdx(targetIdx);
      }
    };

    const onPointerUp = () => {
      if (draggingIdxRef.current !== null) {
        draggingIdxRef.current = null;
        setDraggingIdx(null);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const handleStartMerge = async () => {
    if (clips.length < MIN_CLIPS) {
      setError(fmt(t.merge.minClipsError, { min: MIN_CLIPS }));
      return;
    }
    if (!currentUser) {
      onRequireAuth();
      return;
    }

    setError(null);
    setMerging(true);
    setMergePercent(3);
    setMergeStage(t.merge.preparingMerge);

    try {
      const uploadedClips: { videoUrl: string; trimStart: number; trimEnd: number }[] = [];

      // Stage 1: Sequential raw binary upload (1 clip at a time -> minimal RAM on Android)
      for (let i = 0; i < clips.length; i++) {
        const clip = clips[i];
        setMergeStage(fmt(t.merge.uploadingClipProgress, { current: i + 1, total: clips.length }));
        setMergePercent(Math.round(5 + (i / clips.length) * 35));

        const res = await authFetch('/api/upload-raw', {
          method: 'POST',
          headers: {
            'Content-Type': clip.file.type || 'video/mp4',
          },
          body: clip.file,
        });
        if (!res.ok) {
          const errBody = await parseResponseErrorBody(res);
          throw new Error(errBody.error || fmt(t.merge.uploadClipFailedError, { num: i + 1 }));
        }
        const data = (await res.json().catch(() => ({}))) as { url?: string };
        if (!data.url) {
          throw new Error(fmt(t.merge.uploadClipFailedError, { num: i + 1 }));
        }

        uploadedClips.push({
          videoUrl: data.url,
          trimStart: clip.trimStart,
          trimEnd: clip.trimEnd,
        });
      }

      // Stage 2: Start staged server FFmpeg merge job
      setMergeStage(t.merge.startingMerge);
      setMergePercent(42);
      const startRes = await apiFetch<{ jobId: string; stage: string; percent: number }>(
        '/api/videos/merge',
        {
          method: 'POST',
          body: JSON.stringify({
            clips: uploadedClips,
            transition,
            cleanupSources: true,
          }),
        }
      );

      // Stage 3: Poll staged progress until done
      let finished = false;
      while (!finished) {
        await new Promise((r) => setTimeout(r, 600));
        const statusRes = await apiFetch<{
          status: 'processing' | 'done' | 'error';
          stage: string;
          percent: number;
          videoUrl?: string;
          durationSeconds?: number;
          width?: number;
          height?: number;
          error?: string;
        }>(`/api/videos/merge/${encodeURIComponent(startRes.jobId)}`);

        setMergeStage(statusRes.stage ? translateError(statusRes.stage) : t.merge.processingVideo);
        setMergePercent(Math.max(42, Math.round(42 + (statusRes.percent || 0) * 0.58)));

        if (statusRes.status === 'done' && statusRes.videoUrl) {
          finished = true;
          setMergedResult({
            videoUrl: statusRes.videoUrl,
            durationSeconds: statusRes.durationSeconds || Math.round(totalEstimatedDuration),
            width: statusRes.width || 720,
            height: statusRes.height || 1280,
          });
        } else if (statusRes.status === 'error') {
          throw new Error(statusRes.error || t.merge.mergeFailedError);
        }
      }
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg ? translateError(msg) : t.merge.mergeFailedError);
    } finally {
      setMerging(false);
    }
  };

  const buildMergedDraft = (): DraftVideoPayload | null => {
    if (!mergedResult) return null;
    return {
      videoUrl: mergedResult.videoUrl,
      sourceVideoUrl: mergedResult.videoUrl,
      coverUrl:
        clips[0]?.thumbnailUrl || '/src/assets/images/video_aurora_dance_1794529697917.jpg',
      durationSeconds: Math.max(1, Math.round(mergedResult.durationSeconds)),
      filterPreset: 'none',
      trimStart: 0,
      trimEnd: Math.max(1, Math.round(mergedResult.durationSeconds)),
      textOverlay: null,
      soundTitle: t.merge.mergedSoundTitle,
      volumeMusic: 70,
      volumeOriginal: 100,
    };
  };

  return (
    <div className="jivlaw-viewport-shell w-full flex flex-col overflow-hidden aurora-canvas-dark text-slate-50">
      <input
        ref={addInputRef}
        type="file"
        multiple
        accept="video/mp4,video/webm,video/quicktime,video/*"
        onChange={(e) => {
          const picked = Array.from(e.target.files || []);
          e.target.value = '';
          if (picked.length > 0) void ingestFiles(picked);
        }}
        className="hidden"
      />

      {/* Top Bar */}
      <header className="shrink-0 pt-safe px-4 py-2.5 flex items-center justify-between gap-3 border-b border-white/10 bg-transparent jivlaw-transparent-bar">
        <button
          type="button"
          onClick={() => {
            if (mergedResult && !merging) {
              setMergedResult(null);
            } else {
              onBack();
            }
          }}
          disabled={merging}
          className="min-h-[44px] px-3 rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {mergedResult ? t.merge.editClipsBack : t.merge.studioBack}
        </button>

        <h1 className="font-display text-base font-bold text-white truncate">
          {mergedResult ? t.merge.previewResultTitle : t.merge.mergeVideosTitle}
        </h1>

        <span className="text-xs text-cyan-200 font-medium tabular-nums whitespace-nowrap shrink-0">
          {fmt(t.merge.clipsCountPill, { count: clips.length, max: MAX_CLIPS })}
        </span>
      </header>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-0 sm:px-4 py-2.5">
        <div className="w-full">
          {error && (
            <div className="mx-3 sm:mx-0 mb-3 rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-3 text-xs text-rose-100">
              {error}
            </div>
          )}

          {loadingFiles && (
            <div className="mb-3 rounded-xl holo-glass px-4 py-3 text-xs text-cyan-200 flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 animate-spin shrink-0" />
              <span>{loadingProgressText || t.merge.loadingGalleryClips}</span>
            </div>
          )}

          {mergedResult ? (
            /* COMPLETED SINGLE MERGED VIDEO PREVIEW */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center py-2">
              <div className="lg:col-span-6 flex flex-col items-center">
                <div className="relative w-full max-w-[320px] aspect-[9/16] rounded-3xl overflow-hidden holo-border bg-slate-950/40 shadow-2xl">
                  <video
                    src={mergedResult.videoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 rounded-none sm:rounded-3xl holo-glass border-y sm:holo-border border-white/10 p-4 sm:p-5 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {t.merge.readyToPostTitle}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-300 tabular-nums">
                    <span>{fmt(t.merge.clipsCombinedMeta, { count: clips.length })}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {fmt(t.merge.durationMeta, {
                        dur: formatSec(mergedResult.durationSeconds, t.common.secondsShort),
                      })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {mergedResult.width}×{mergedResult.height} (9:16)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.merge.audioActiveMeta}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {t.merge.mergedPreviewNote}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const draft = buildMergedDraft();
                      if (draft) onProceedToEditor(draft);
                    }}
                    className="min-h-[48px] px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition"
                  >
                    <Wand2 className="w-4 h-4 text-cyan-300" />
                    {t.merge.addTextFilterBtn}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const draft = buildMergedDraft();
                      if (draft) onProceedToPublish(draft);
                    }}
                    className="min-h-[48px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 transition"
                  >
                    <Send className="w-4 h-4" />
                    {t.merge.postToFeedBtn}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* MERGE EDITOR WORKSPACE */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: 9:16 Live Preview Stage */}
              <div className="lg:col-span-5 flex flex-col items-center gap-3">
                <div className="w-full max-w-[290px] flex items-center gap-1 p-1 rounded-xl bg-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setCombinedIdx(0);
                      setPreviewMode('combined');
                    }}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                      previewMode === 'combined'
                        ? 'crystal-btn text-slate-950'
                        : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {t.merge.tabCombinedPreview}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('clip')}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                      previewMode === 'clip'
                        ? 'crystal-btn text-slate-950'
                        : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {t.merge.tabEditSelectedClip}
                  </button>
                </div>

                <div
                  onClick={toggleStagePlay}
                  className="relative w-full max-w-[290px] aspect-[9/16] rounded-3xl overflow-hidden holo-border bg-[#0b162e] cursor-pointer"
                >
                  {activePreviewClip ? (
                    <>
                      <video
                        key={`${previewMode}-${activePreviewClip.id}`}
                        ref={stageVideoRef}
                        src={activePreviewClip.objectUrl}
                        playsInline
                        autoPlay
                        onTimeUpdate={handleStageTimeUpdate}
                        onPlay={() => setIsPlayingPreview(true)}
                        onPause={() => setIsPlayingPreview(false)}
                        className={`w-full h-full object-cover object-center transition-all duration-300 ${
                          transitionVisualPhase
                            ? transition === 'slide'
                              ? '-translate-x-4 opacity-40'
                              : 'opacity-25'
                            : 'translate-x-0 opacity-100'
                        }`}
                      />

                      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                        <span>
                          {previewMode === 'combined'
                            ? fmt(t.merge.combinedClipCounter, {
                                current: combinedIdx + 1,
                                total: clips.length,
                              })
                            : fmt(t.merge.singleClipCounter, {
                                current: clips.findIndex((c) => c.id === activePreviewClip.id) + 1,
                                dur: formatSec(
                                  activePreviewClip.trimEnd - activePreviewClip.trimStart,
                                  t.common.secondsShort
                                ),
                              })}
                        </span>
                        <span className="tabular-nums">
                          {fmt(t.merge.totalDurationMeta, {
                            dur: formatSec(totalEstimatedDuration, t.common.secondsShort),
                          })}
                        </span>
                      </div>

                      {!isPlayingPreview && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/25">
                          <div className="w-14 h-14 rounded-2xl holo-glass flex items-center justify-center text-white">
                            <Play className="w-6 h-6 fill-current ml-0.5" />
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3">
                      <Film className="w-10 h-10 text-cyan-300" />
                      <p className="text-xs text-slate-300">
                        {t.merge.emptyPrompt}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addInputRef.current?.click();
                        }}
                        className="min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        {t.merge.pickVideosBtn}
                      </button>
                    </div>
                  )}
                </div>

                {activePreviewClip && (
                  <button
                    type="button"
                    onClick={toggleStagePlay}
                    className="min-h-[40px] px-4 rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center gap-2"
                  >
                    {isPlayingPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isPlayingPreview ? t.merge.pausePreviewBtn : t.merge.playPreviewBtn}
                  </button>
                )}
              </div>

              {/* Right: Reorderable Clip List, Trim Controls & Transition Picker */}
              <div className="lg:col-span-7 space-y-4">
                {/* Clip List + Add More */}
                <section className="rounded-3xl holo-glass holo-border p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        {fmt(t.merge.clipOrderTitle, { count: clips.length })}
                      </h2>
                      <p className="text-[11px] text-slate-300">
                        {t.merge.clipOrderHint}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={clips.length >= MAX_CLIPS || merging}
                      onClick={() => addInputRef.current?.click()}
                      className="min-h-[44px] px-3.5 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-45"
                    >
                      <Plus className="w-4 h-4" />
                      {t.merge.addVideoBtn}
                    </button>
                  </div>

                  {clips.length < MIN_CLIPS && (
                    <p className="text-xs text-amber-200">
                      {fmt(t.merge.addMoreMinHint, { count: MIN_CLIPS - clips.length })}
                    </p>
                  )}

                  <div className="space-y-2 max-h-[280px] overflow-y-auto pe-1">
                    {clips.map((clip, idx) => {
                      const isSelected = activeClip?.id === clip.id;
                      const isDragging = draggingIdx === idx;
                      const trimmedDur = Math.max(0.4, clip.trimEnd - clip.trimStart);

                      return (
                        <div
                          key={clip.id}
                          data-clip-index={idx}
                          draggable={!merging}
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = 'move';
                            draggingIdxRef.current = idx;
                            setDraggingIdx(idx);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (draggingIdxRef.current !== null && draggingIdxRef.current !== idx) {
                              reorderClip(draggingIdxRef.current, idx);
                              draggingIdxRef.current = idx;
                              setDraggingIdx(idx);
                            }
                          }}
                          onDragEnd={() => {
                            draggingIdxRef.current = null;
                            setDraggingIdx(null);
                          }}
                          onClick={() => {
                            setActiveClipId(clip.id);
                            setPreviewMode('clip');
                          }}
                          className={`flex items-center gap-2.5 p-2 rounded-2xl border transition cursor-pointer ${
                            isDragging
                              ? 'border-cyan-300 bg-cyan-400/20 scale-[0.99]'
                              : isSelected
                              ? 'border-cyan-400/70 bg-white/15'
                              : 'border-white/10 bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          {/* Touch + Mouse Drag Handle */}
                          <button
                            type="button"
                            aria-label={fmt(t.merge.dragClipAria, { num: idx + 1 })}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              draggingIdxRef.current = idx;
                              setDraggingIdx(idx);
                            }}
                            className="touch-none min-w-[36px] min-h-[44px] flex items-center justify-center text-slate-300 hover:text-cyan-300 cursor-grab active:cursor-grabbing shrink-0"
                          >
                            <GripVertical className="w-4 h-4" />
                          </button>

                          {/* Thumbnail */}
                          <div className="relative w-11 h-16 rounded-xl overflow-hidden bg-slate-900 border border-white/15 shrink-0">
                            {clip.thumbnailUrl ? (
                              <img
                                src={clip.thumbnailUrl}
                                alt={clip.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Film className="w-4 h-4 text-slate-400" />
                              </div>
                            )}
                            <span className="absolute top-0.5 left-0.5 px-1.5 py-0.2 rounded bg-slate-950/80 text-[10px] font-bold text-cyan-200 tabular-nums">
                              {idx + 1}
                            </span>
                          </div>

                          {/* Metadata */}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{clip.name}</p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-300 tabular-nums">
                              <span>{formatSec(trimmedDur, t.common.secondsShort)}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {clip.width}×{clip.height}
                              </span>
                            </div>
                          </div>

                          {/* Quick Reorder + Delete */}
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              aria-label={t.merge.moveUpAria}
                              disabled={idx === 0 || merging}
                              onClick={(e) => {
                                e.stopPropagation();
                                reorderClip(idx, idx - 1);
                              }}
                              className="min-w-[36px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-200 hover:bg-white/10 disabled:opacity-30"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={t.merge.moveDownAria}
                              disabled={idx === clips.length - 1 || merging}
                              onClick={(e) => {
                                e.stopPropagation();
                                reorderClip(idx, idx + 1);
                              }}
                              className="min-w-[36px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-200 hover:bg-white/10 disabled:opacity-30"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={fmt(t.merge.removeClipAria, { num: idx + 1 })}
                              disabled={merging}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveClip(clip.id);
                              }}
                              className="min-w-[40px] min-h-[44px] rounded-xl flex items-center justify-center text-rose-300 hover:bg-rose-500/20 disabled:opacity-30"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Trim Controls for Selected Clip */}
                {activeClip && (
                  <section className="rounded-3xl holo-glass holo-border p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Scissors className="w-4 h-4 text-cyan-300 shrink-0" />
                        <h3 className="text-xs font-bold text-white truncate">
                          {fmt(t.merge.trimClipHeader, {
                            num: clips.findIndex((c) => c.id === activeClip.id) + 1,
                            name: activeClip.name,
                          })}
                        </h3>
                      </div>
                      <span className="text-xs text-cyan-200 font-semibold tabular-nums shrink-0">
                        {formatSec(activeClip.trimStart, t.common.secondsShort)} –{' '}
                        {formatSec(activeClip.trimEnd, t.common.secondsShort)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                          <span>{t.merge.trimStartLabel}</span>
                          <span className="tabular-nums font-semibold text-white">
                            {formatSec(activeClip.trimStart, t.common.secondsShort)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0.1, Number((activeClip.trimEnd - 0.4).toFixed(1)))}
                          step={0.1}
                          value={activeClip.trimStart}
                          disabled={merging}
                          onChange={(e) => {
                            setPreviewMode('clip');
                            updateActiveTrim('trimStart', Number(e.target.value));
                          }}
                          className="w-full accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                          <span>{t.merge.trimEndLabel}</span>
                          <span className="tabular-nums font-semibold text-white">
                            {formatSec(activeClip.trimEnd, t.common.secondsShort)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={Math.min(
                            activeClip.durationSeconds,
                            Number((activeClip.trimStart + 0.4).toFixed(1))
                          )}
                          max={activeClip.durationSeconds}
                          step={0.1}
                          value={activeClip.trimEnd}
                          disabled={merging}
                          onChange={(e) => {
                            setPreviewMode('clip');
                            updateActiveTrim('trimEnd', Number(e.target.value));
                          }}
                          className="w-full accent-fuchsia-400"
                        />
                      </div>
                    </div>
                  </section>
                )}

                {/* Transition Options */}
                <section className="rounded-3xl holo-glass holo-border p-4 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-300 shrink-0" />
                    <h3 className="text-xs font-bold text-white">{t.merge.transitionsTitle}</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {transitionOptions.map((opt) => {
                      const active = transition === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={merging}
                          onClick={() => setTransition(opt.id)}
                          className={`min-h-[48px] px-3 py-2 rounded-2xl text-start transition border ${
                            active
                              ? 'crystal-btn text-slate-950 border-transparent'
                              : 'bg-white/5 hover:bg-white/10 text-white border-white/15'
                          }`}
                        >
                          <p className="text-xs font-bold whitespace-nowrap truncate">{opt.label}</p>
                          <p
                            className={`text-[10px] truncate ${
                              active ? 'text-slate-900/80' : 'text-slate-300'
                            }`}
                          >
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Action Deck when editing */}
      {!mergedResult && (
        <div className="shrink-0 px-3 pt-2 pb-2.5 pb-safe border-t border-white/10 bg-transparent jivlaw-transparent-bar">
          <div className="w-full">
            {merging ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-cyan-200 font-medium">
                  <span className="truncate pe-3">{mergeStage}</span>
                  <span className="tabular-nums shrink-0">{mergePercent}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full crystal-btn transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(4, mergePercent))}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs text-slate-300 tabular-nums">
                  <span className="font-semibold text-white">
                    {fmt(t.merge.videosCountBottom, { count: clips.length })}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {fmt(t.merge.estimateDurationBottom, {
                      dur: formatSec(totalEstimatedDuration, t.common.secondsShort),
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={clips.length < MIN_CLIPS || loadingFiles}
                  onClick={handleStartMerge}
                  className="min-h-[48px] px-6 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-45 transition"
                >
                  <Check className="w-4 h-4" />
                  {fmt(t.merge.mergeActionBtn, { count: clips.length })}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

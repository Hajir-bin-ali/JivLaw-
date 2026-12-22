import type {
  BackDecorationType,
  FaceEffectConfig,
  FrontDecorationType,
  TemplateMediaClip,
  TemplateTransitionType,
  TextOverlayConfig,
} from '../types/jivlaw';
import {
  getBeautyFilterCss,
  hasActiveFaceEffects,
  parseFilterPreset,
  type MotionProfileId,
} from '../data/creativeStudio';
import { LightweightFaceTracker } from './faceDetector';
import {
  extractAudioBeatEnvelope,
  renderMotionTemplateFrame,
  type MediaSourceEntry,
} from './templateMotionEngine';

export interface ClientTemplateRenderParams {
  clips: TemplateMediaClip[];
  profile: MotionProfileId;
  collageCount: number;
  transition: TemplateTransitionType;
  backDecoration: BackDecorationType;
  frontDecoration: FrontDecorationType;
  playbackRate: 0.5 | 0.75 | 1;
  beatSyncEnabled: boolean;
  beatIntervalSec: number;
  targetDurationSec: number;
  filterPreset: string;
  faceEffects: FaceEffectConfig;
  musicUrl?: string;
  volumeOriginal: number;
  volumeMusic: number;
  textOverlay: TextOverlayConfig | null;
  includeWatermark?: boolean;
  watermarkUsername?: string;
  onProgress?: (percent: number, stage: string) => void;
}

let cachedTemplateWatermarkImg: Promise<HTMLImageElement | null> | null = null;

function loadTemplateWatermarkIcon(): Promise<HTMLImageElement | null> {
  if (cachedTemplateWatermarkImg) return cachedTemplateWatermarkImg;
  cachedTemplateWatermarkImg = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/assets/jivlaw-icon-transparent.png';
  });
  return cachedTemplateWatermarkImg;
}

function drawTemplateExportWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tSec: number,
  icon: HTMLImageElement | null,
  username?: string
): void {
  const cyclePos = tSec % 4;
  if (cyclePos >= 3) return;
  const fadeFactor =
    cyclePos < 0.35 ? cyclePos / 0.35 : cyclePos > 2.65 ? (3 - cyclePos) / 0.35 : 1;
  const alpha = Math.max(0, Math.min(1, fadeFactor)) * 0.92;
  if (alpha <= 0.02) return;

  const minDim = Math.min(width, height);
  const iconH = Math.max(36, Math.round(minDim * 0.095));
  const aspect = icon && icon.naturalHeight > 0 ? icon.naturalWidth / icon.naturalHeight : 1.1;
  const iconW = Math.round(iconH * aspect);
  const brandSize = Math.max(16, Math.round(iconH * 0.42));
  const userSize = Math.max(12, Math.round(iconH * 0.3));
  const padX = Math.max(16, Math.round(minDim * 0.036));
  const padY = Math.max(18, Math.round(minDim * 0.04));

  ctx.save();
  ctx.filter = 'none';
  ctx.globalAlpha = alpha;
  ctx.textBaseline = 'top';

  ctx.font = `700 ${brandSize}px "DejaVu Sans", Outfit, sans-serif`;
  const brandW = ctx.measureText('JivLaw').width;
  const cleanUser = username ? `@${username.replace(/^@+/, '')}` : '';
  ctx.font = `600 ${userSize}px "DejaVu Sans", sans-serif`;
  const userW = cleanUser ? ctx.measureText(cleanUser).width : 0;

  const gap = Math.max(6, Math.round(iconH * 0.14));
  const rowW = (icon ? iconW + gap : 0) + brandW;
  const blockW = Math.max(rowW, userW);
  const topRowH = Math.max(iconH, brandSize);
  const blockH = topRowH + (cleanUser ? 4 + userSize : 0);

  const corner = Math.floor(tSec / 4) % 4;
  const isRight = corner === 1 || corner === 3;
  const isBottom = corner === 2 || corner === 3;
  const bx = isRight ? width - blockW - padX : padX;
  const by = isBottom ? height - blockH - padY : padY;

  ctx.shadowColor = 'rgba(34, 211, 238, 0.72)';
  ctx.shadowBlur = Math.max(6, Math.round(iconH * 0.16));
  if (icon) {
    ctx.drawImage(icon, bx + (blockW - rowW) / 2, by + (topRowH - iconH) / 2, iconW, iconH);
  }

  ctx.shadowColor = 'rgba(2, 6, 23, 0.88)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${brandSize}px "DejaVu Sans", Outfit, sans-serif`;
  ctx.fillText(
    'JivLaw',
    bx + (blockW - rowW) / 2 + (icon ? iconW + gap : 0),
    by + (topRowH - brandSize) / 2
  );

  if (cleanUser) {
    ctx.fillStyle = '#BAE6FD';
    ctx.font = `600 ${userSize}px "DejaVu Sans", sans-serif`;
    ctx.fillText(cleanUser, bx + (blockW - userW) / 2, by + topRowH + 4);
  }
  ctx.restore();
}

/**
 * Renderer Template Motion 9:16 berkinerja tinggi di peramban.
 * Menggunakan engine komposisi yang 100% sama dengan kanvas pratinjau agar hasil ekspor identik.
 * Adaptif untuk Android RAM rendah (720×1280) atau Full HD vertikal (1080×1920).
 */
export async function renderTemplateVideoOnClient(
  params: ClientTemplateRenderParams
): Promise<{ blob: Blob; durationSeconds: number }> {
  if (params.clips.length === 0) {
    throw new Error('Pilih minimal 1 foto atau video terlebih dahulu.');
  }

  const deviceMem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  const lowRam = typeof deviceMem === 'number' && deviceMem <= 3;
  const TARGET_W = lowRam ? 720 : 1080;
  const TARGET_H = lowRam ? 1280 : 1920;

  const rate =
    params.playbackRate === 0.5 || params.playbackRate === 0.75 ? params.playbackRate : 1;
  const totalDurationSec = Math.max(5, Math.min(45, Number(params.targetDurationSec) || 12));

  params.onProgress?.(6, 'Menyiapkan media foto & klip video...');

  const sources: MediaSourceEntry[] = [];
  const videoHelpers: Array<{
    clip: TemplateMediaClip;
    video: HTMLVideoElement;
    gainNode?: GainNode;
  }> = [];

  let videoHostEl: HTMLDivElement | null = null;
  let musicAudio: HTMLAudioElement | null = null;
  let audioCtx: AudioContext | null = null;
  let stream: MediaStream | null = null;
  let rafId = 0;
  let intervalId: number | null = null;
  let safetyTimerId: number | null = null;

  try {
    videoHostEl = document.createElement('div');
    videoHostEl.setAttribute('aria-hidden', 'true');
    videoHostEl.style.position = 'fixed';
    videoHostEl.style.left = '0';
    videoHostEl.style.top = '0';
    videoHostEl.style.width = '2px';
    videoHostEl.style.height = '2px';
    videoHostEl.style.opacity = '0.002';
    videoHostEl.style.pointerEvents = 'none';
    videoHostEl.style.overflow = 'hidden';
    videoHostEl.style.zIndex = '-1';
    document.body.appendChild(videoHostEl);

    for (const clip of params.clips) {
      if (clip.kind === 'photo') {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = clip.objectUrl;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error(`Gagal membaca foto ${clip.name}`));
        });
        sources.push({
          kind: 'photo',
          element: img,
          width: img.naturalWidth || clip.width || 1080,
          height: img.naturalHeight || clip.height || 1920,
          durationSec: clip.photoDurationSeconds || 3,
        });
      } else {
        const v = document.createElement('video');
        v.style.width = '2px';
        v.style.height = '2px';
        v.crossOrigin = 'anonymous';
        v.playsInline = true;
        v.preload = 'auto';
        v.loop = true;
        v.muted = params.volumeOriginal <= 0;
        v.playbackRate = rate;
        videoHostEl.appendChild(v);
        v.src = clip.objectUrl;
        v.load();
        await new Promise<void>((resolve, reject) => {
          let done = false;
          const timer = window.setTimeout(() => {
            if (!done && v.readyState >= 1) {
              done = true;
              resolve();
            } else if (!done) {
              done = true;
              reject(new Error(`Timeout memuat video ${clip.name}`));
            }
          }, 12_000);
          const finish = () => {
            if (done) return;
            done = true;
            window.clearTimeout(timer);
            resolve();
          };
          v.oncanplaythrough = finish;
          v.onloadeddata = () => window.setTimeout(finish, 180);
          v.onerror = () => {
            if (done) return;
            done = true;
            window.clearTimeout(timer);
            reject(new Error(`Gagal memuat video ${clip.name}`));
          };
        });
        const rawDur =
          Number.isFinite(v.duration) && v.duration > 0 ? v.duration : clip.durationSeconds;
        sources.push({
          kind: 'video',
          element: v,
          width: v.videoWidth || clip.width || 720,
          height: v.videoHeight || clip.height || 1280,
          durationSec: rawDur,
        });
        videoHelpers.push({ clip, video: v });
      }
    }

    const hasMusic = Boolean(params.musicUrl && params.volumeMusic > 0);
    const effectiveBeatSync = Boolean(params.beatSyncEnabled && params.musicUrl);

    params.onProgress?.(
      12,
      effectiveBeatSync ? 'Menganalisis ketukan musik...' : 'Menyiapkan kanvas 9:16...'
    );
    const beatEnvelope =
      effectiveBeatSync && params.musicUrl
        ? await extractAudioBeatEnvelope(params.musicUrl, Math.ceil(totalDurationSec) + 2)
        : null;

    const canvas = document.createElement('canvas');
    canvas.width = TARGET_W;
    canvas.height = TARGET_H;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Kanvas render 9:16 tidak tersedia.');

    const hasOrigAudio = videoHelpers.length > 0 && params.volumeOriginal > 0;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    audioCtx = (hasMusic || hasOrigAudio) && AudioCtx ? new AudioCtx() : null;
    const dest = audioCtx ? audioCtx.createMediaStreamDestination() : null;

    if (audioCtx && dest && hasMusic && params.musicUrl) {
      musicAudio = document.createElement('audio');
      musicAudio.crossOrigin = 'anonymous';
      musicAudio.loop = true;
      musicAudio.preload = 'auto';
      musicAudio.src = params.musicUrl;
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => resolve(), 5000);
        if (!musicAudio) return resolve();
        musicAudio.onloadedmetadata = () => {
          window.clearTimeout(timer);
          resolve();
        };
        musicAudio.onerror = () => {
          window.clearTimeout(timer);
          resolve();
        };
      });
      try {
        const mSrc = audioCtx.createMediaElementSource(musicAudio);
        const mGain = audioCtx.createGain();
        mGain.gain.value = Math.max(0, Math.min(1, params.volumeMusic / 100));
        mSrc.connect(mGain);
        mGain.connect(dest);
      } catch {
        /* ignore audio routing error */
      }
    }

    if (audioCtx && dest && hasOrigAudio) {
      for (let i = 0; i < videoHelpers.length; i++) {
        const vh = videoHelpers[i];
        try {
          vh.video.muted = false;
          const vSrc = audioCtx.createMediaElementSource(vh.video);
          const vGain = audioCtx.createGain();
          vGain.gain.value = i === 0 ? Math.max(0, Math.min(1, params.volumeOriginal / 100)) : 0;
          vSrc.connect(vGain);
          vGain.connect(dest);
          vh.gainNode = vGain;
        } catch {
          vh.video.muted = true;
        }
      }
    }

    stream = canvas.captureStream(30);
    const canvasVideoTrack = stream.getVideoTracks()[0] as
      | (MediaStreamTrack & { requestFrame?: () => void })
      | undefined;

    if (dest) {
      for (const tr of dest.stream.getAudioTracks()) {
        stream.addTrack(tr);
      }
    }

    const mimeCandidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4',
    ];
    const selectedMime =
      mimeCandidates.find(
        (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
      ) || '';

    const recorder = new MediaRecorder(
      stream,
      selectedMime
        ? { mimeType: selectedMime, videoBitsPerSecond: lowRam ? 3_200_000 : 5_200_000 }
        : undefined
    );
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    const stopPromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: selectedMime || 'video/webm' }));
      };
    });

    if (audioCtx && audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => undefined);
    }

    const cssFilter = getBeautyFilterCss(params.filterPreset) || 'none';
    const parsedBeauty = parseFilterPreset(params.filterPreset);
    const faceTracker = new LightweightFaceTracker();
    const faceEffectsActive = hasActiveFaceEffects(params.faceEffects);
    const watermarkIcon = params.includeWatermark ? await loadTemplateWatermarkIcon() : null;

    const segmentDurationSec =
      effectiveBeatSync && params.beatIntervalSec > 0
        ? Math.max(0.8, params.beatIntervalSec)
        : Math.max(
            2.0,
            Math.min(4.2, totalDurationSec / Math.max(2, Math.min(6, params.clips.length)))
          );

    // Tunggu seek ke trimStart selesai pada seluruh klip video sebelum menyalakan perekaman
    await Promise.all(
      videoHelpers.map(async (vh) => {
        const targetStart = Math.max(0, vh.clip.trimStart || 0);
        vh.video.playbackRate = rate;
        if (Math.abs(vh.video.currentTime - targetStart) > 0.02) {
          await new Promise<void>((resolve) => {
            const timer = window.setTimeout(resolve, 1200);
            vh.video.addEventListener(
              'seeked',
              () => {
                window.clearTimeout(timer);
                resolve();
              },
              { once: true }
            );
            vh.video.currentTime = targetStart;
          });
        }
      })
    );

    const drawTemplateAt = (elapsedSec: number) => {
      renderMotionTemplateFrame(ctx, TARGET_W, TARGET_H, {
        timeSec: elapsedSec,
        totalDurationSec,
        segmentDurationSec,
        profile: params.profile,
        collageCount: params.collageCount,
        transition: params.transition,
        backDecoration: params.backDecoration,
        frontDecoration: params.frontDecoration,
        beatSyncEnabled: effectiveBeatSync,
        beatEnvelope,
        cssFilter,
        filterPreset: params.filterPreset,
        filterIntensity: parsedBeauty.intensity > 0 ? parsedBeauty.intensity : 75,
        faceEffects: faceEffectsActive
          ? params.faceEffects
          : {
              softLighting: false,
              faceGlow: false,
              skinSmoothing: false,
              naturalMakeup: false,
              faceTracking: 'none',
            },
        faceTracker,
        textOverlay: params.textOverlay,
        sources,
      });

      if (params.includeWatermark) {
        drawTemplateExportWatermark(
          ctx,
          TARGET_W,
          TARGET_H,
          elapsedSec,
          watermarkIcon,
          params.watermarkUsername
        );
      }
      canvasVideoTrack?.requestFrame?.();
    };

    drawTemplateAt(0);
    recorder.start(120);

    for (const vh of videoHelpers) {
      void vh.video.play().catch(() => {
        vh.video.muted = true;
        void vh.video.play().catch(() => undefined);
      });
    }
    if (musicAudio) {
      musicAudio.currentTime = 0;
      void musicAudio.play().catch(() => undefined);
    }

    const startMs = performance.now();
    let lastProgressReportMs = 0;

    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      const renderTick = () => {
        if (settled) return;
        const now = performance.now();
        const elapsedSec = Math.min(totalDurationSec, (now - startMs) / 1000);
        const segIdx = Math.floor(elapsedSec / segmentDurationSec);

        // Pastikan klip video terus bermain lancar di dalam [trimStart, trimEnd] tanpa pernah terhenti
        for (const vh of videoHelpers) {
          const vStart = Math.max(0, vh.clip.trimStart || 0);
          const vEnd = Math.max(vStart + 0.5, vh.clip.trimEnd || vh.video.duration || 8);
          if (vh.video.currentTime >= vEnd) {
            vh.video.currentTime = vStart;
          }
          if (vh.video.paused) {
            void vh.video.play().catch(() => undefined);
          }
          if (vh.gainNode) {
            const activeSource = sources[segIdx % sources.length];
            const isPrimary = activeSource?.element === vh.video;
            vh.gainNode.gain.value = isPrimary
              ? Math.max(0, Math.min(1, params.volumeOriginal / 100))
              : 0;
          }
        }

        drawTemplateAt(elapsedSec);

        if (now - lastProgressReportMs > 300) {
          lastProgressReportMs = now;
          const pct = Math.min(94, 15 + Math.round((elapsedSec / totalDurationSec) * 78));
          params.onProgress?.(
            pct,
            `Merender animasi 9:16 (${elapsedSec.toFixed(1)}s / ${totalDurationSec.toFixed(0)}s)...`
          );
        }

        if (elapsedSec >= totalDurationSec) {
          finish();
        }
      };

      const rafLoop = () => {
        renderTick();
        if (!settled) {
          rafId = window.requestAnimationFrame(rafLoop);
        }
      };

      rafId = window.requestAnimationFrame(rafLoop);
      intervalId = window.setInterval(renderTick, 33);
      safetyTimerId = window.setTimeout(finish, Math.ceil(totalDurationSec * 1000) + 1200);
    });

    if (intervalId !== null) window.clearInterval(intervalId);
    if (safetyTimerId !== null) window.clearTimeout(safetyTimerId);
    if (rafId) window.cancelAnimationFrame(rafId);

    drawTemplateAt(totalDurationSec);
    if (typeof recorder.requestData === 'function' && recorder.state === 'recording') {
      try {
        recorder.requestData();
      } catch {
        /* ignore */
      }
    }
    await new Promise((r) => setTimeout(r, 80));

    params.onProgress?.(96, 'Menyelesaikan video 9:16...');
    musicAudio?.pause();
    for (const vh of videoHelpers) {
      vh.video.pause();
    }

    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    const finalBlob = await stopPromise;

    return {
      blob: finalBlob,
      durationSeconds: Math.max(1, Math.round(totalDurationSec)),
    };
  } finally {
    if (intervalId !== null) window.clearInterval(intervalId);
    if (safetyTimerId !== null) window.clearTimeout(safetyTimerId);
    if (rafId) window.cancelAnimationFrame(rafId);
    for (const vh of videoHelpers) {
      vh.video.pause();
      vh.video.removeAttribute('src');
      vh.video.load();
    }
    if (videoHostEl && videoHostEl.parentNode) {
      videoHostEl.parentNode.removeChild(videoHostEl);
    }
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    if (musicAudio) {
      musicAudio.pause();
      musicAudio.removeAttribute('src');
      musicAudio.load();
    }
    if (audioCtx) {
      void audioCtx.close().catch(() => undefined);
    }
  }
}

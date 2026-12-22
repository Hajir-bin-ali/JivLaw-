import type { FaceEffectConfig, PersonalAudioFormat, TextOverlayConfig } from '../types/jivlaw';
import {
  getBeautyFilterCss,
  getBeautyOverlayTintCss,
  hasActiveFaceEffects,
  parseFilterPreset,
} from '../data/creativeStudio';
import {
  drawBeautyOverlayTintOnCanvas,
  drawBeautyPresetOnCanvas,
  drawFaceEffectsOnCanvas,
  LightweightFaceTracker,
} from './faceDetector';

export function audioFormatToExt(format?: PersonalAudioFormat): string {
  switch (format) {
    case 'WAV':
      return 'wav';
    case 'AAC':
      return 'aac';
    case 'M4A':
      return 'm4a';
    case 'OGG':
      return 'ogg';
    case 'OPUS':
      return 'opus';
    case 'FLAC':
      return 'flac';
    case 'AMR':
      return 'amr';
    case 'AUDIO':
      return 'webm';
    default:
      return 'mp3';
  }
}

export function triggerBrowserFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
}

export interface ClientExportVideoParams {
  videoUrl: string;
  musicUrl?: string;
  videoTrimStart: number;
  videoTrimEnd: number;
  audioTrimStart: number;
  audioTrimEnd: number;
  audioOffsetSeconds: number;
  volumeOriginal: number;
  volumeMusic: number;
  filterPreset: string;
  faceEffects?: FaceEffectConfig;
  playbackRate?: number;
  textOverlay: TextOverlayConfig | null;
}

/**
 * Exporter klien 9:16 penuh (1080x1920 atau 720x1280 pada RAM rendah) + filter kecantikan 0-100%,
 * efek wajah, slow motion, dan WebAudio dual-track mix untuk pengguna tamu / mode offline.
 */
export async function exportEditedVideoOnClient(params: ClientExportVideoParams): Promise<Blob> {
  const deviceMem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  const lowRam = typeof deviceMem === 'number' && deviceMem <= 3;
  const TARGET_W = lowRam ? 720 : 1080;
  const TARGET_H = lowRam ? 1280 : 1920;

  let videoHostEl: HTMLDivElement | null = null;
  let vid: HTMLVideoElement | null = null;
  let musicAudio: HTMLAudioElement | null = null;
  let audioCtx: AudioContext | null = null;
  let bufferedObjectUrl: string | null = null;
  let stream: MediaStream | null = null;
  let rafId = 0;
  let rvfcId: number | null = null;
  let intervalId: number | null = null;
  let safetyTimer: number | null = null;

  try {
    let playableSrc = params.videoUrl;
    if (!params.videoUrl.startsWith('blob:') && !params.videoUrl.startsWith('data:')) {
      try {
        const preRes = await fetch(params.videoUrl);
        if (preRes.ok) {
          const preBlob = await preRes.blob();
          if (preBlob && preBlob.size > 0) {
            bufferedObjectUrl = URL.createObjectURL(preBlob);
            playableSrc = bufferedObjectUrl;
          }
        }
      } catch {
        /* fallback langsung ke URL asal jika CORS membatasi */
      }
    }

    // Pasang <video> di container DOM aktif agar decoder hardware/Chromium tidak menghentikan decode frame di tengah video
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

    vid = document.createElement('video');
    const activeVid = vid;
    activeVid.style.width = '2px';
    activeVid.style.height = '2px';
    activeVid.crossOrigin = 'anonymous';
    activeVid.playsInline = true;
    activeVid.muted = false;
    activeVid.volume = 1;
    activeVid.preload = 'auto';
    videoHostEl.appendChild(activeVid);
    activeVid.src = playableSrc;
    activeVid.load();

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const t = window.setTimeout(() => {
        if (!settled && activeVid.readyState >= 1) {
          settled = true;
          resolve();
        } else if (!settled) {
          settled = true;
          reject(new Error('Timeout membaca video.'));
        }
      }, 15_000);
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(t);
        resolve();
      };
      activeVid.oncanplaythrough = finish;
      activeVid.onloadeddata = () => window.setTimeout(finish, 200);
      activeVid.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(t);
        reject(new Error('Gagal memuat sumber video untuk ekspor.'));
      };
    });

    const rate =
      params.playbackRate === 0.5 || params.playbackRate === 0.75 ? params.playbackRate : 1;
    activeVid.playbackRate = rate;

    const vDurTotal =
      Number.isFinite(activeVid.duration) && activeVid.duration > 0 ? activeVid.duration : 15;
    const vStart = Math.max(
      0,
      Math.min(Math.max(0, vDurTotal - 0.3), params.videoTrimStart || 0)
    );
    const vEnd = Math.max(vStart + 0.3, Math.min(vDurTotal, params.videoTrimEnd || vDurTotal));
    const sourceDur = Math.max(0.4, vEnd - vStart);
    const targetOutputDuration = sourceDur / rate;

    if (Math.abs(activeVid.currentTime - vStart) > 0.02) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 1500);
        activeVid.addEventListener(
          'seeked',
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
        activeVid.currentTime = vStart;
      });
    }

    const canvas = document.createElement('canvas');
    canvas.width = TARGET_W;
    canvas.height = TARGET_H;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Kanvas ekspor tidak tersedia.');

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    audioCtx = AudioCtx ? new AudioCtx() : null;
    const dest = audioCtx ? audioCtx.createMediaStreamDestination() : null;

    if (audioCtx && dest) {
      try {
        const vSrc = audioCtx.createMediaElementSource(activeVid);
        const vGain = audioCtx.createGain();
        vGain.gain.value = Math.max(0, Math.min(1, params.volumeOriginal / 100));
        vSrc.connect(vGain);
        vGain.connect(dest);
      } catch {
        /* video might have no audio track */
      }

      if (params.musicUrl && params.volumeMusic > 0) {
        musicAudio = document.createElement('audio');
        musicAudio.crossOrigin = 'anonymous';
        musicAudio.preload = 'auto';
        musicAudio.src = params.musicUrl;
        await new Promise<void>((resolve) => {
          const t = window.setTimeout(() => resolve(), 5000);
          if (!musicAudio) return resolve();
          musicAudio.onloadedmetadata = () => {
            window.clearTimeout(t);
            resolve();
          };
          musicAudio.onerror = () => {
            window.clearTimeout(t);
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
          /* ignore */
        }
      }
    }

    stream = canvas.captureStream(30);
    const canvasVideoTrack = stream.getVideoTracks()[0] as
      | (MediaStreamTrack & { requestFrame?: () => void })
      | undefined;

    if (dest) {
      for (const track of dest.stream.getAudioTracks()) {
        stream.addTrack(track);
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
        ? { mimeType: selectedMime, videoBitsPerSecond: lowRam ? 3_200_000 : 4_800_000 }
        : undefined
    );
    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const srcW = activeVid.videoWidth || 720;
    const srcH = activeVid.videoHeight || 1280;
    const srcRatio = srcW / Math.max(1, srcH);
    const targetRatio = TARGET_W / TARGET_H;
    const aspectMismatch = Math.max(srcRatio / targetRatio, targetRatio / srcRatio);
    const cssFilter = getBeautyFilterCss(params.filterPreset) || 'none';
    const parsedFilter = parseFilterPreset(params.filterPreset);
    const overlayTint = getBeautyOverlayTintCss(params.filterPreset);
    const faceEffectsActive = hasActiveFaceEffects(params.faceEffects);
    const presetActive = parsedFilter.id !== 'none' && parsedFilter.intensity > 0;
    const faceTracker = faceEffectsActive || presetActive ? new LightweightFaceTracker() : null;

    const drawFrame = (elapsedMediaSec: number) => {
      if (activeVid.readyState < 2) return;
      ctx.clearRect(0, 0, TARGET_W, TARGET_H);
      ctx.save();
      ctx.filter = cssFilter;

      if (aspectMismatch <= 1.38) {
        const scale = Math.max(TARGET_W / srcW, TARGET_H / srcH);
        const dw = srcW * scale;
        const dh = srcH * scale;
        ctx.drawImage(activeVid, (TARGET_W - dw) / 2, (TARGET_H - dh) / 2, dw, dh);
      } else {
        ctx.save();
        ctx.filter = `${cssFilter === 'none' ? '' : cssFilter + ' '}blur(28px) brightness(0.9)`;
        const bgScale = Math.max(TARGET_W / srcW, TARGET_H / srcH);
        const bgW = srcW * bgScale;
        const bgH = srcH * bgScale;
        ctx.drawImage(activeVid, (TARGET_W - bgW) / 2, (TARGET_H - bgH) / 2, bgW, bgH);
        ctx.restore();

        const fgScale = Math.min(TARGET_W / srcW, TARGET_H / srcH);
        const fgW = srcW * fgScale;
        const fgH = srcH * fgScale;
        ctx.drawImage(activeVid, (TARGET_W - fgW) / 2, (TARGET_H - fgH) / 2, fgW, fgH);
      }
      ctx.restore();

      if (overlayTint && parsedFilter.intensity > 0) {
        drawBeautyOverlayTintOnCanvas(ctx, TARGET_W, TARGET_H, params.filterPreset);
      }

      if (faceTracker && (presetActive || (faceEffectsActive && params.faceEffects))) {
        const exportFitMode = aspectMismatch > 1.38 ? 'contain' : 'cover';
        const box = faceTracker.detectFromSource(activeVid, false, 16, TARGET_W, TARGET_H, exportFitMode);
        const effInt = parsedFilter.intensity > 0 ? parsedFilter.intensity : 75;
        if (presetActive) {
          drawBeautyPresetOnCanvas(
            ctx,
            TARGET_W,
            TARGET_H,
            box,
            parsedFilter.id,
            effInt,
            elapsedMediaSec,
            activeVid,
            false,
            exportFitMode
          );
        }
        if (faceEffectsActive && params.faceEffects) {
          drawFaceEffectsOnCanvas(
            ctx,
            TARGET_W,
            TARGET_H,
            box,
            params.faceEffects,
            effInt,
            elapsedMediaSec,
            activeVid,
            false,
            exportFitMode
          );
        }
      }

      if (
        params.textOverlay &&
        (params.textOverlay.text?.trim() || params.textOverlay.subtitle?.trim())
      ) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = params.textOverlay.color || '#FFFFFF';
        const baseY = Math.round(TARGET_H * 0.25);
        if (params.textOverlay.text?.trim()) {
          ctx.font = `700 ${Math.round(TARGET_W * 0.05)}px "${
            params.textOverlay.font || 'Outfit'
          }", sans-serif`;
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 12;
          ctx.fillText(params.textOverlay.text.trim(), TARGET_W / 2, baseY, TARGET_W * 0.86);
        }
        if (params.textOverlay.subtitle?.trim()) {
          ctx.font = `600 ${Math.round(TARGET_W * 0.028)}px "${
            params.textOverlay.font || 'Outfit'
          }", sans-serif`;
          ctx.shadowBlur = 6;
          ctx.fillText(
            params.textOverlay.subtitle.trim(),
            TARGET_W / 2,
            baseY + 64,
            TARGET_W * 0.84
          );
        }
        ctx.restore();
      }
      canvasVideoTrack?.requestFrame?.();
    };

    if (audioCtx && audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => undefined);
    }

    let musicStarted = false;
    let exportDone = false;

    const donePromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: selectedMime || 'video/webm' }));
      };
    });

    drawFrame(0);

    const keepPlaying = () => {
      if (!exportDone && !activeVid.ended && activeVid.currentTime < vEnd - 0.03 && activeVid.paused) {
        void activeVid.play().catch(() => undefined);
      }
    };
    const onWaiting = () => {
      if (recorder.state === 'recording' && typeof recorder.pause === 'function') {
        try {
          recorder.pause();
        } catch {
          /* ignore */
        }
      }
    };
    const onPlaying = () => {
      if (recorder.state === 'paused' && typeof recorder.resume === 'function') {
        try {
          recorder.resume();
        } catch {
          /* ignore */
        }
      }
    };
    activeVid.addEventListener('pause', keepPlaying);
    activeVid.addEventListener('stalled', keepPlaying);
    activeVid.addEventListener('waiting', onWaiting);
    activeVid.addEventListener('playing', onPlaying);

    recorder.start(100);
    try {
      await activeVid.play();
    } catch {
      activeVid.muted = true;
      await activeVid.play().catch(() => undefined);
    }

    await new Promise<void>((resolve) => {
      const finish = () => {
        if (exportDone) return;
        exportDone = true;
        resolve();
      };

      const checkStep = () => {
        if (exportDone) return;
        const relMedia = Math.max(0, (activeVid.currentTime - vStart) / rate);
        drawFrame(relMedia);

        if (musicAudio && params.volumeMusic > 0) {
          const mClipDur = Math.max(0.2, params.audioTrimEnd - params.audioTrimStart);
          const offset = Math.max(0, params.audioOffsetSeconds || 0);
          if (!musicStarted && relMedia >= offset && relMedia < offset + mClipDur) {
            musicStarted = true;
            musicAudio.currentTime = Math.max(0, params.audioTrimStart + (relMedia - offset));
            void musicAudio.play().catch(() => undefined);
          } else if (musicStarted && relMedia >= offset + mClipDur && !musicAudio.paused) {
            musicAudio.pause();
          }
        }

        if (activeVid.currentTime >= vEnd - 0.02 || activeVid.ended) {
          finish();
        }
      };

      activeVid.addEventListener('ended', finish, { once: true });

      const rvfcVid = activeVid as HTMLVideoElement & {
        requestVideoFrameCallback?: (cb: () => void) => number;
        cancelVideoFrameCallback?: (id: number) => void;
      };
      if (typeof rvfcVid.requestVideoFrameCallback === 'function') {
        const onFrame = () => {
          checkStep();
          if (!exportDone) {
            rvfcId = rvfcVid.requestVideoFrameCallback!(onFrame);
          }
        };
        rvfcId = rvfcVid.requestVideoFrameCallback(onFrame);
      }

      const stepRaf = () => {
        checkStep();
        if (!exportDone) {
          rafId = window.requestAnimationFrame(stepRaf);
        }
      };
      rafId = window.requestAnimationFrame(stepRaf);
      intervalId = window.setInterval(checkStep, 33);
      // Pengaman batas atas apabila playback sangat lambat (minimal durasi target + 12s)
      safetyTimer = window.setTimeout(
        finish,
        Math.ceil(Math.max(targetOutputDuration * 2.2, targetOutputDuration + 12) * 1000)
      );
    });

    if (intervalId !== null) window.clearInterval(intervalId);
    if (safetyTimer !== null) window.clearTimeout(safetyTimer);
    if (rafId) window.cancelAnimationFrame(rafId);
    const rvfcVid = activeVid as HTMLVideoElement & {
      cancelVideoFrameCallback?: (id: number) => void;
    };
    if (rvfcId !== null && typeof rvfcVid.cancelVideoFrameCallback === 'function') {
      rvfcVid.cancelVideoFrameCallback(rvfcId);
    }

    activeVid.removeEventListener('pause', keepPlaying);
    activeVid.removeEventListener('stalled', keepPlaying);
    activeVid.removeEventListener('waiting', onWaiting);
    activeVid.removeEventListener('playing', onPlaying);

    if (recorder.state === 'paused' && typeof recorder.resume === 'function') {
      try {
        recorder.resume();
      } catch {
        /* ignore */
      }
    }

    drawFrame(targetOutputDuration);
    if (typeof recorder.requestData === 'function' && recorder.state === 'recording') {
      try {
        recorder.requestData();
      } catch {
        /* ignore */
      }
    }
    await new Promise((r) => setTimeout(r, 80));

    activeVid.pause();
    musicAudio?.pause();
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    return await donePromise;
  } finally {
    if (intervalId !== null) window.clearInterval(intervalId);
    if (safetyTimer !== null) window.clearTimeout(safetyTimer);
    if (rafId) window.cancelAnimationFrame(rafId);
    if (vid) {
      const rvfcVid = vid as HTMLVideoElement & {
        cancelVideoFrameCallback?: (id: number) => void;
      };
      if (rvfcId !== null && typeof rvfcVid.cancelVideoFrameCallback === 'function') {
        rvfcVid.cancelVideoFrameCallback(rvfcId);
      }
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    }
    if (videoHostEl && videoHostEl.parentNode) {
      videoHostEl.parentNode.removeChild(videoHostEl);
    }
    if (bufferedObjectUrl) {
      URL.revokeObjectURL(bufferedObjectUrl);
    }
    if (stream) {
      stream.getTracks().forEach((tr) => tr.stop());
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

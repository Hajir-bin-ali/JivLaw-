import type { TextOverlayConfig } from '../types/jivlaw';
import { getBeautyFilterCss } from '../data/creativeStudio';
import { drawBeautyOverlayTintOnCanvas } from './faceDetector';

/**
 * Mengunduh video dengan kompositing overlay teks/subtitle/emoji, filter kreator, serta watermark resmi JivLaw
 * yang HANYA ditambahkan saat proses unduh.
 * - Menggunakan ikon resmi JivLaw + "JivLaw" + "@username" pemilik video di bawahnya.
 * - 100% transparan tanpa kapsul, kotak, lingkaran, atau background apa pun.
 * - Animasi watermark: tampil 3 detik (fade halus) -> hilang 1 detik -> pindah ke 4 sudut bergantian
 *   (kiri atas, kanan atas, kiri bawah, kanan bawah) secara konsisten hingga akhir video.
 */

export interface VideoDownloadRenderOptions {
  textOverlay?: TextOverlayConfig | null;
  filterPreset?: string;
}

let cachedWatermarkIconPromise: Promise<HTMLImageElement | null> | null = null;

function loadOfficialJivLawWatermarkIcon(): Promise<HTMLImageElement | null> {
  if (cachedWatermarkIconPromise) return cachedWatermarkIconPromise;
  cachedWatermarkIconPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/assets/jivlaw-icon-transparent.png';
  });
  return cachedWatermarkIconPromise;
}

function triggerFileSave(href: string, filename: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function splitGraphemes(input: string): string[] {
  const SegmenterCtor = (Intl as unknown as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (typeof SegmenterCtor === 'function') {
    const seg = new SegmenterCtor('id', { granularity: 'grapheme' });
    return Array.from(seg.segment(input), (s) => s.segment);
  }
  return Array.from(input);
}

function wrapCanvasTextLines(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  maxWidth: number
): string[] {
  const paragraphs = rawText.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = '';
        }
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const g of splitGraphemes(word)) {
            const nextChunk = chunk + g;
            if (ctx.measureText(nextChunk).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = g;
            } else {
              chunk = nextChunk;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export async function downloadVideoWithJivLawWatermark(
  videoUrl: string,
  ownerUsername: string,
  _includeWatermark = true,
  postId?: string,
  renderOptions?: VideoDownloadRenderOptions
): Promise<void> {
  const cleanUsername = String(ownerUsername || '').replace(/^@+/, '').trim();
  if (!cleanUsername) {
    throw new Error('Identitas pemilik video (@username) tidak valid.');
  }

  // Watermark JivLaw wajib selalu ada pada video hasil unduhan
  const includeWatermark = true;

  const textOverlay =
    renderOptions?.textOverlay &&
    (renderOptions.textOverlay.text?.trim() || renderOptions.textOverlay.subtitle?.trim())
      ? renderOptions.textOverlay
      : null;
  const filterPreset =
    renderOptions?.filterPreset && renderOptions.filterPreset !== 'none'
      ? renderOptions.filterPreset
      : '';

  // 1. Jalur utama presisi tinggi: render server-side ffmpeg sesuai resolusi & rasio asli sumber (teks, emoji, filter, watermark, durasi asli, FPS, & audio sinkron)
  if (postId && !videoUrl.startsWith('blob:')) {
    try {
      const token =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('jivlaw_session_token')
          : null;
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/download`, {
        headers,
      });
      if (res.status === 403 || res.status === 404) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Video tidak dapat diunduh.');
      }
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('video')) {
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const dlFilename = `jivlaw-${cleanUsername}-watermarked.mp4`;
        triggerFileSave(blobUrl, dlFilename);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 300_000);
        return;
      }
    } catch (err) {
      // Lempar ulang error izin/policy, hanya fallback jika jaringan/endpoint gagal
      if (err instanceof Error && /tidak dapat diunduh|nonaktif|privat|ditemukan/i.test(err.message)) {
        throw err;
      }
    }
  }

  // 2. Fallback renderer klien (pre-buffer blob lokal + DOM compositor host + requestVideoFrameCallback + requestFrame agar frame bergerak utuh 0s hingga akhir)
  let videoEl: HTMLVideoElement | null = null;
  let videoHostEl: HTMLDivElement | null = null;
  let audioCtx: AudioContext | null = null;
  let bufferedObjectUrl: string | null = null;
  let rafId = 0;
  let rvfcId: number | null = null;
  let intervalId: number | null = null;
  let playbackEnded = false;

  try {
    const watermarkIcon = includeWatermark ? await loadOfficialJivLawWatermarkIcon() : null;

    // Pre-fetch ke Blob lokal bila memungkinkan agar tidak terjadi buffering/stall di tengah pemutaran
    let playableSrc = videoUrl;
    if (!videoUrl.startsWith('blob:') && !videoUrl.startsWith('data:')) {
      try {
        const preRes = await fetch(videoUrl);
        if (preRes.ok) {
          const preBlob = await preRes.blob();
          if (preBlob && preBlob.size > 0) {
            bufferedObjectUrl = URL.createObjectURL(preBlob);
            playableSrc = bufferedObjectUrl;
          }
        }
      } catch {
        /* fallback langsung ke videoUrl bila fetch CORS dibatasi */
      }
    }

    // Pasang <video> pada DOM container aktif (opacity minimal di viewport) agar Chromium/Android tidak menghentikan decode frame setelah beberapa detik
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

    const video = document.createElement('video');
    videoEl = video;
    video.style.width = '2px';
    video.style.height = '2px';
    video.crossOrigin = 'anonymous';
    video.preload = 'auto';
    video.loop = false;
    video.playbackRate = 1;
    video.playsInline = true;
    video.muted = false;
    video.volume = 1;
    videoHostEl.appendChild(video);
    video.src = playableSrc;
    video.load();

    // Tunggu video siap diputar penuh tanpa jeda buffer awal
    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (!settled && video.readyState >= 2) {
          settled = true;
          resolve();
        }
      }, 4000);
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve();
      };
      const onError = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error('Video gagal dimuat'));
      };
      video.addEventListener('canplaythrough', finish, { once: true });
      video.addEventListener(
        'loadeddata',
        () => {
          window.setTimeout(finish, 250);
        },
        { once: true }
      );
      video.addEventListener('error', onError, { once: true });
    });

    const rawW = Math.max(2, video.videoWidth || 1080);
    const rawH = Math.max(2, video.videoHeight || 1920);
    const width = Math.max(2, Math.floor(rawW / 2) * 2);
    const height = Math.max(2, Math.floor(rawH / 2) * 2);
    const cssFilter = getBeautyFilterCss(filterPreset) || 'none';

    const drawVideoNative = (targetCtx: CanvasRenderingContext2D) => {
      targetCtx.save();
      targetCtx.filter = cssFilter;
      targetCtx.drawImage(video, 0, 0, width, height);
      targetCtx.restore();

      drawBeautyOverlayTintOnCanvas(targetCtx, width, height, filterPreset);
    };

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });

    if (!ctx || typeof MediaRecorder === 'undefined' || !('captureStream' in canvas)) {
      throw new Error('MediaRecorder canvas tidak didukung');
    }

    const canvasStream = (
      canvas as HTMLCanvasElement & { captureStream: (fps?: number) => MediaStream }
    ).captureStream(30);
    const canvasVideoTrack = canvasStream.getVideoTracks()[0] as
      | (MediaStreamTrack & { requestFrame?: () => void })
      | undefined;

    // Pertahankan audio penuh tanpa membocorkan suara ke speaker; resume AudioContext agar playback tidak tertahan
    const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => undefined);
        }
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        combinedTracks.push(...dest.stream.getAudioTracks());
      }
    } catch {
      video.muted = true;
    }

    const combinedStream = new MediaStream(combinedTracks);
    const preferredMime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : 'video/webm';

    const recorder = new MediaRecorder(combinedStream, {
      mimeType: preferredMime,
      videoBitsPerSecond: Math.max(4_000_000, Math.min(20_000_000, Math.round(width * height * 4.5))),
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: preferredMime }));
    });

    // Persiapan tata letak overlay teks kreator (caption, subtitle, emoji, font, warna, animasi)
    const refSpan = Math.min(width, height * 0.65);
    const mainFontSize = Math.max(20, Math.min(240, Math.round(refSpan * 0.062)));
    const subFontSize = Math.max(14, Math.min(140, Math.round(mainFontSize * 0.58)));
    const mainLineHeight = Math.round(mainFontSize * 1.24);
    const subLineHeight = Math.round(subFontSize * 1.32);
    const textFontFamily = textOverlay?.font || 'Outfit';
    const textFontStack = `"${textFontFamily}", "Noto Sans", "DejaVu Sans", "Noto Color Emoji", sans-serif`;
    const textColor = textOverlay?.color || '#FFFFFF';
    const maxTextWidth = Math.max(180, Math.round(width * 0.80));
    const mainText = String(textOverlay?.text || '').trim();
    const subText = String(textOverlay?.subtitle || '').trim();

    ctx.font = `700 ${mainFontSize}px ${textFontStack}`;
    const mainLines = mainText ? wrapCanvasTextLines(ctx, mainText, maxTextWidth) : [];
    ctx.font = `600 ${subFontSize}px ${textFontStack}`;
    const subLines = subText ? wrapCanvasTextLines(ctx, subText, Math.round(maxTextWidth * 0.88)) : [];
    const subMaxW = subLines.reduce((acc, l) => Math.max(acc, ctx.measureText(l).width), 0);
    const subPadX = Math.max(12, Math.round(subFontSize * 0.72));
    const subPadY = Math.max(5, Math.round(subFontSize * 0.34));
    const subPillW = subLines.length > 0 ? Math.ceil(subMaxW + subPadX * 2) : 0;
    const subPillH = subLines.length > 0 ? Math.ceil(subLines.length * subLineHeight + subPadY * 2) : 0;
    const gapBetweenText =
      mainLines.length > 0 && subLines.length > 0 ? Math.max(8, Math.round(mainFontSize * 0.28)) : 0;
    const totalTextH = mainLines.length * mainLineHeight + gapBetweenText + subPillH;
    const baseTextTop = Math.max(
      12,
      Math.min(height - totalTextH - 12, Math.round(height * 0.25))
    );

    const renderTextOverlay = (tSec: number) => {
      if (!textOverlay || (mainLines.length === 0 && subLines.length === 0)) return;
      const anim = textOverlay.animation || 'none';
      let alpha = 1;
      let scale = 1;
      let offsetY = 0;

      if (anim === 'pulse-glow') {
        const wave = Math.sin((2 * Math.PI * tSec) / 1.8);
        scale = 0.97 + 0.03 * wave;
        alpha = 0.86 + 0.14 * wave;
      } else if (anim === 'slide-up') {
        alpha = Math.min(1, Math.max(0, tSec / 0.6));
        if (tSec < 0.8) {
          const slideDist = Math.max(24, Math.round(height * 0.06));
          offsetY = Math.pow(1 - tSec / 0.8, 2) * slideDist;
        }
      } else if (anim === 'aurora-shimmer') {
        alpha = 0.88 + 0.12 * Math.sin((2 * Math.PI * tSec) / 2.0);
        offsetY = 6 * Math.sin((2 * Math.PI * tSec) / 2.4);
      }

      if (alpha <= 0.01) return;

      const anchorCenterX = width / 2;
      const anchorCenterY = baseTextTop + offsetY + totalTextH / 2;

      ctx.save();
      ctx.filter = 'none';
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(anchorCenterX, anchorCenterY);
      ctx.scale(scale, scale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      let curY = -totalTextH / 2;

      if (mainLines.length > 0) {
        ctx.save();
        ctx.font = `700 ${mainFontSize}px ${textFontStack}`;
        if (anim === 'aurora-shimmer') {
          ctx.shadowColor = 'rgba(34, 211, 238, 0.82)';
          ctx.shadowBlur = Math.max(10, Math.round(mainFontSize * 0.36));
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        } else if (anim === 'pulse-glow') {
          ctx.shadowColor = 'rgba(168, 85, 247, 0.78)';
          ctx.shadowBlur = Math.max(10, Math.round(mainFontSize * 0.32));
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 1;
        } else {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.88)';
          ctx.shadowBlur = Math.max(8, Math.round(mainFontSize * 0.28));
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 2;
        }
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(2, Math.round(mainFontSize * 0.08));
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.55)';
        ctx.fillStyle = textColor;

        for (let i = 0; i < mainLines.length; i++) {
          const ly = curY + mainLineHeight * i + mainLineHeight / 2;
          ctx.strokeText(mainLines[i], 0, ly);
          ctx.fillText(mainLines[i], 0, ly);
        }
        ctx.restore();
        curY += mainLines.length * mainLineHeight + gapBetweenText;
      }

      if (subLines.length > 0) {
        ctx.save();
        const pillX = -subPillW / 2;
        const pillY = curY;
        const radius = Math.max(8, Math.round(subFontSize * 0.45));
        ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
        drawRoundedRectPath(ctx, pillX, pillY, subPillW, subPillH, radius);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = `600 ${subFontSize}px ${textFontStack}`;
        ctx.fillStyle = textColor;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 1;

        for (let i = 0; i < subLines.length; i++) {
          const ly = pillY + subPadY + subLineHeight * i + subLineHeight / 2;
          ctx.fillText(subLines[i], 0, ly);
        }
        ctx.restore();
      }

      ctx.restore();
    };

    const minDim = Math.min(width, height);
    let iconH = Math.max(40, Math.min(320, Math.round(minDim * 0.105)));
    let brandFontSize = Math.max(18, Math.round(iconH * 0.42));
    let userFontSize = Math.max(14, Math.round(iconH * 0.32));
    const padX = Math.max(14, Math.round(minDim * 0.032));
    const padY = Math.max(16, Math.round(minDim * 0.036));

    const iconAspect = watermarkIcon
      ? watermarkIcon.naturalWidth / Math.max(1, watermarkIcon.naturalHeight)
      : 1.15;
    let iconW = Math.round(iconH * iconAspect);
    let gap = Math.max(8, Math.round(iconH * 0.14));

    ctx.font = `700 ${brandFontSize}px "DejaVu Sans", Outfit, sans-serif`;
    let brandW = ctx.measureText('JivLaw').width;
    ctx.font = `600 ${userFontSize}px "DejaVu Sans", "Plus Jakarta Sans", sans-serif`;
    const userLabel = `@${cleanUsername}`;
    let userW = ctx.measureText(userLabel).width;
    let logoRowW = (watermarkIcon ? iconW + gap : 0) + brandW;
    let blockW = Math.max(logoRowW, userW);

    const maxAllowedW = Math.max(180, Math.round(width * 0.48));
    if (blockW > maxAllowedW) {
      const fitScale = maxAllowedW / blockW;
      iconH = Math.round(iconH * fitScale);
      brandFontSize = Math.round(brandFontSize * fitScale);
      userFontSize = Math.round(userFontSize * fitScale);
      iconW = Math.round(iconH * iconAspect);
      gap = Math.max(5, Math.round(iconH * 0.14));
      ctx.font = `700 ${brandFontSize}px "DejaVu Sans", Outfit, sans-serif`;
      brandW = ctx.measureText('JivLaw').width;
      ctx.font = `600 ${userFontSize}px "DejaVu Sans", "Plus Jakarta Sans", sans-serif`;
      userW = ctx.measureText(userLabel).width;
      logoRowW = (watermarkIcon ? iconW + gap : 0) + brandW;
      blockW = Math.max(logoRowW, userW);
    }
    const lineGap = Math.max(3, Math.round(iconH * 0.06));
    const topRowH = Math.max(iconH, brandFontSize);
    const blockH = topRowH + lineGap + userFontSize;

    const renderWatermark = (tSec: number) => {
      if (!includeWatermark) return;
      const cyclePos = tSec % 4;
      if (cyclePos >= 3) return; // Hilang 1 detik (3.0s - 4.0s)

      let fadeFactor = 1;
      if (cyclePos < 0.4) {
        fadeFactor = cyclePos / 0.4;
      } else if (cyclePos > 2.6) {
        fadeFactor = (3 - cyclePos) / 0.4;
      }
      const pulseWave = Math.sin((2 * Math.PI * cyclePos) / 1.5);
      const scalePulse = 0.94 + 0.06 * pulseWave;
      const alphaPulse = 0.86 + 0.14 * pulseWave;
      const alpha = Math.max(0, Math.min(1, fadeFactor)) * alphaPulse;
      if (alpha <= 0.01) return;

      // Bergantian ke 4 sudut: 0=Kiri Atas, 1=Kanan Atas, 2=Kiri Bawah, 3=Kanan Bawah
      const cycleIdx = Math.floor(tSec / 4);
      const corner = cycleIdx % 4;
      const isRight = corner === 1 || corner === 3;
      const isBottom = corner === 2 || corner === 3;
      const blockX = isRight ? width - blockW - padX : padX;
      const y = isBottom ? height - blockH - padY : padY;

      const centerX = blockX + blockW / 2;
      const centerY = y + blockH / 2;
      const halfW = blockW / 2;
      const halfH = blockH / 2;

      const relRowX = -halfW + (blockW - logoRowW) / 2;
      const relBrandX = relRowX + (watermarkIcon ? iconW + gap : 0);
      const relBrandY = -halfH + (topRowH - brandFontSize) / 2;
      const relUserX = -halfW + (blockW - userW) / 2;
      const relUserY = -halfH + topRowH + lineGap;

      ctx.save();
      ctx.filter = 'none';
      ctx.translate(centerX, centerY);
      ctx.scale(scalePulse, scalePulse);
      ctx.globalAlpha = alpha;
      ctx.textBaseline = 'top';

      ctx.shadowColor = 'rgba(34, 211, 238, 0.78)';
      ctx.shadowBlur = Math.max(6, Math.round(iconH * (0.14 + 0.06 * pulseWave)));
      ctx.shadowOffsetX = -1;
      ctx.shadowOffsetY = 0;

      if (watermarkIcon) {
        ctx.drawImage(watermarkIcon, relRowX, -halfH + (topRowH - iconH) / 2, iconW, iconH);
      }

      ctx.shadowColor = 'rgba(2, 6, 23, 0.88)';
      ctx.shadowBlur = Math.max(3, Math.round(iconH * 0.06));
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 1;

      const brandGrad = ctx.createLinearGradient(relBrandX, relBrandY, relBrandX + brandW, relBrandY + brandFontSize);
      brandGrad.addColorStop(0, '#FFFFFF');
      brandGrad.addColorStop(0.55, '#E0F2FE');
      brandGrad.addColorStop(1, '#DDD6FE');
      ctx.fillStyle = brandGrad;
      ctx.font = `700 ${brandFontSize}px "DejaVu Sans", Outfit, sans-serif`;
      ctx.fillText('JivLaw', relBrandX, relBrandY);

      ctx.fillStyle = '#BAE6FD';
      ctx.font = `600 ${userFontSize}px "DejaVu Sans", "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(userLabel, relUserX, relUserY);
      ctx.restore();
    };

    // Tunggu seek ke 0.0s selesai sebelum menggambar frame pertama agar frame awal tidak kosong/terlambat
    if (video.currentTime > 0.02) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 1200);
        video.addEventListener(
          'seeked',
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
        video.currentTime = 0;
      });
    }

    drawVideoNative(ctx);
    renderTextOverlay(0);
    renderWatermark(0);
    canvasVideoTrack?.requestFrame?.();

    const endedPromise = new Promise<void>((resolve) => {
      const onEnded = () => {
        playbackEnded = true;
        resolve();
      };
      video.addEventListener('ended', onEnded, { once: true });
    });

    const keepPlaying = () => {
      if (!playbackEnded && !video.ended && video.paused) {
        void video.play().catch(() => undefined);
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
    video.addEventListener('pause', keepPlaying);
    video.addEventListener('stalled', keepPlaying);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);

    recorder.start(100);
    try {
      await video.play();
    } catch {
      video.muted = true;
      await video.play();
    }

    const paintFrame = () => {
      if (!playbackEnded && !video.ended && video.readyState >= 2) {
        const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : video.currentTime;
        const tSec = Math.min(video.currentTime, dur);
        drawVideoNative(ctx);
        renderTextOverlay(tSec);
        renderWatermark(tSec);
        canvasVideoTrack?.requestFrame?.();
      }
    };

    const rvfcVideo = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };
    if (typeof rvfcVideo.requestVideoFrameCallback === 'function') {
      const onVideoFrame = () => {
        paintFrame();
        if (!playbackEnded && !video.ended) {
          rvfcId = rvfcVideo.requestVideoFrameCallback!(onVideoFrame);
        }
      };
      rvfcId = rvfcVideo.requestVideoFrameCallback(onVideoFrame);
    }

    const drawLoop = () => {
      paintFrame();
      if (!playbackEnded && !video.ended) {
        rafId = requestAnimationFrame(drawLoop);
      }
    };
    rafId = requestAnimationFrame(drawLoop);
    intervalId = window.setInterval(() => {
      if (!playbackEnded && !video.ended) {
        paintFrame();
      }
    }, 33);

    await endedPromise;
    if (intervalId !== null) window.clearInterval(intervalId);
    if (rvfcId !== null && typeof rvfcVideo.cancelVideoFrameCallback === 'function') {
      rvfcVideo.cancelVideoFrameCallback(rvfcId);
    }
    cancelAnimationFrame(rafId);
    video.removeEventListener('pause', keepPlaying);
    video.removeEventListener('stalled', keepPlaying);
    video.removeEventListener('waiting', onWaiting);
    video.removeEventListener('playing', onPlaying);

    if (recorder.state === 'paused' && typeof recorder.resume === 'function') {
      try {
        recorder.resume();
      } catch {
        /* ignore */
      }
    }

    const endTime = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : video.currentTime;
    drawVideoNative(ctx);
    renderTextOverlay(endTime);
    renderWatermark(endTime);
    canvasVideoTrack?.requestFrame?.();
    if (typeof recorder.requestData === 'function' && recorder.state === 'recording') {
      try {
        recorder.requestData();
      } catch {
        /* ignore */
      }
    }
    await new Promise((r) => setTimeout(r, 80));

    if (recorder.state !== 'inactive') {
      recorder.stop();
    }

    const finalBlob = await donePromise;
    combinedTracks.forEach((tr) => tr.stop());
    const blobUrl = URL.createObjectURL(finalBlob);
    const fallbackName = includeWatermark
      ? `jivlaw-${cleanUsername}-watermarked.webm`
      : `jivlaw-${cleanUsername}.webm`;
    triggerFileSave(blobUrl, fallbackName);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 300_000);
  } catch {
    triggerFileSave(videoUrl, `jivlaw-${cleanUsername}.mp4`);
  } finally {
    if (intervalId !== null) window.clearInterval(intervalId);
    if (rafId) cancelAnimationFrame(rafId);
    if (videoEl) {
      const rvfcVideo = videoEl as HTMLVideoElement & {
        cancelVideoFrameCallback?: (id: number) => void;
      };
      if (rvfcId !== null && typeof rvfcVideo.cancelVideoFrameCallback === 'function') {
        rvfcVideo.cancelVideoFrameCallback(rvfcId);
      }
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
    }
    if (videoHostEl && videoHostEl.parentNode) {
      videoHostEl.parentNode.removeChild(videoHostEl);
    }
    if (bufferedObjectUrl) {
      URL.revokeObjectURL(bufferedObjectUrl);
    }
    if (audioCtx) {
      void audioCtx.close().catch(() => undefined);
    }
  }
}

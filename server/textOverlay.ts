import fs from 'fs';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import type { DbPost } from './store.ts';

let fontsRegistered = false;

function ensureFontsRegistered() {
  if (fontsRegistered) return;
  fontsRegistered = true;

  const tryRegister = (filePath: string, familyName: string) => {
    try {
      if (fs.existsSync(filePath)) {
        GlobalFonts.registerFromPath(filePath, familyName);
      }
    } catch {
      /* ignore missing optional font */
    }
  };

  // Color emojis (CBDT/CBLC) supported natively by @napi-rs/canvas Skia backend
  tryRegister('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 'Noto Color Emoji');

  // Register Noto Sans & JetBrains Mono + aliases for Outfit / Plus Jakarta Sans
  tryRegister('/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', 'Noto Sans');
  tryRegister('/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf', 'Noto Sans');
  tryRegister('/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', 'Plus Jakarta Sans');
  tryRegister('/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf', 'Plus Jakarta Sans');
  tryRegister('/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf', 'Outfit');
  tryRegister('/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf', 'Outfit');
  tryRegister('/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf', 'JetBrains Mono');
  tryRegister('/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf', 'JetBrains Mono');
  tryRegister('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'DejaVu Sans');
  tryRegister('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 'DejaVu Sans');
}

export function getFfmpegFilterPreset(rawPreset: string): string {
  const clean = String(rawPreset || 'none').trim();
  if (!clean || clean === 'none') return '';

  const [rawId, rawInt] = clean.split(':');
  const id = (rawId || 'none').trim();
  if (!id || id === 'none') return '';

  const intensityNum = rawInt !== undefined ? Number(rawInt) : 80;
  const ratio = Number.isFinite(intensityNum)
    ? Math.max(0, Math.min(1, intensityNum / 100))
    : 0.8;
  if (ratio <= 0.01) return '';

  const lerp = (neutral: number, target: number) =>
    (neutral + (target - neutral) * ratio).toFixed(3);

  switch (id) {
    case 'natural-beauty':
      return `eq=brightness=${lerp(0, 0.035)}:contrast=${lerp(1, 0.98)}:saturation=${lerp(1, 1.09)},colorbalance=rs=${lerp(0, 0.03)}:gs=${lerp(0, 0.01)}:bs=${lerp(0, -0.01)}`;
    case 'smooth-skin':
      return `unsharp=5:5:${lerp(0, -0.45)}:5:5:0.0,eq=brightness=${lerp(0, 0.045)}:contrast=${lerp(1, 0.94)}:saturation=${lerp(1, 1.06)},colorbalance=rs=${lerp(0, 0.035)}:gs=${lerp(0, 0.015)}:bs=${lerp(0, -0.01)}`;
    case 'soft-glow':
      return `unsharp=5:5:${lerp(0, -0.35)}:5:5:0.0,eq=brightness=${lerp(0, 0.06)}:contrast=${lerp(1, 0.96)}:saturation=${lerp(1, 1.10)}`;
    case 'bright-face':
      return `eq=brightness=${lerp(0, 0.085)}:contrast=${lerp(1, 1.04)}:saturation=${lerp(1, 1.07)}`;
    case 'fresh-look':
      return `eq=brightness=${lerp(0, 0.045)}:contrast=${lerp(1, 1.07)}:saturation=${lerp(1, 1.16)},hue=h=${lerp(0, -4)}`;
    case 'warm-tone':
      return `colorbalance=rs=${lerp(0, 0.065)}:gs=${lerp(0, 0.025)}:bs=${lerp(0, -0.06)},eq=brightness=${lerp(0, 0.035)}:contrast=${lerp(1, 1.03)}:saturation=${lerp(1, 1.16)}`;
    case 'cool-tone':
      return `colorbalance=rs=${lerp(0, -0.03)}:gs=${lerp(0, 0.015)}:bs=${lerp(0, 0.06)},eq=brightness=${lerp(0, 0.03)}:contrast=${lerp(1, 1.06)}:saturation=${lerp(1, 1.10)},hue=h=${lerp(0, -8)}`;
    case 'aurora-glow':
      return `eq=brightness=${lerp(0, 0.038)}:contrast=${lerp(1, 1.06)}:saturation=${lerp(1, 1.22)},hue=h=${lerp(0, -7)}`;
    case 'pink-beauty':
      return `colorbalance=rs=${lerp(0, 0.06)}:gs=${lerp(0, -0.01)}:bs=${lerp(0, 0.04)},eq=brightness=${lerp(0, 0.045)}:contrast=${lerp(1, 0.99)}:saturation=${lerp(1, 1.15)},hue=h=${lerp(0, -9)}`;
    case 'cinematic-beauty':
      return `eq=brightness=${lerp(0, 0.015)}:contrast=${lerp(1, 1.12)}:saturation=${lerp(1, 1.12)},colorbalance=rs=${lerp(0, 0.03)}:gs=${lerp(0, 0.005)}:bs=${lerp(0, 0.02)},vignette=angle=${lerp(0, 0.36)}`;
    case 'aurora':
      return `eq=saturation=${lerp(1, 1.25)}:contrast=${lerp(1, 1.06)},hue=h=${lerp(0, -8)}`;
    case 'crystal':
      return `eq=brightness=${lerp(0, 0.04)}:contrast=${lerp(1, 1.10)}:saturation=${lerp(1, 1.15)}`;
    case 'prism':
      return `hue=h=${lerp(0, 14)}:s=${lerp(1, 1.3)}`;
    case 'warm':
      return `colorbalance=rs=${lerp(0, 0.06)}:gs=${lerp(0, 0.02)}:bs=${lerp(0, -0.06)},eq=saturation=${lerp(1, 1.18)}:brightness=${lerp(0, 0.03)}`;
    case 'pearl':
      return `eq=brightness=${lerp(0, 0.045)}:contrast=${lerp(1, 1.04)}:saturation=${lerp(1, 0.96)}`;
    default:
      return '';
  }
}

function splitGraphemes(input: string): string[] {
  const SegmenterCtor = (Intl as unknown as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (typeof SegmenterCtor === 'function') {
    const seg = new SegmenterCtor('id', { granularity: 'grapheme' });
    return Array.from(seg.segment(input), (s) => s.segment);
  }
  return Array.from(input);
}

function wrapTextLines(
  ctx: ReturnType<ReturnType<typeof createCanvas>['getContext']>,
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
        // Break oversized single token cleanly by grapheme cluster (preserves multi-codepoint emojis)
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

function drawRoundedRect(
  ctx: ReturnType<ReturnType<typeof createCanvas>['getContext']>,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export interface RenderedTextOverlayInfo {
  width: number;
  height: number;
  padGlow: number;
}

export function renderTextOverlayPng(
  overlay: NonNullable<DbPost['textOverlay']>,
  targetW: number,
  targetH: number,
  outPath: string
): RenderedTextOverlayInfo | null {
  const mainText = String(overlay.text || '').trim();
  const subText = String(overlay.subtitle || '').trim();
  if (!mainText && !subText) return null;

  ensureFontsRegistered();

  const refSpan = Math.min(targetW, targetH * 0.65);
  const mainFontSize = Math.max(20, Math.min(240, Math.round(refSpan * 0.062)));
  const subFontSize = Math.max(14, Math.min(140, Math.round(mainFontSize * 0.58)));
  const mainLineHeight = Math.round(mainFontSize * 1.24);
  const subLineHeight = Math.round(subFontSize * 1.32);

  const fontFamily = overlay.font || 'Outfit';
  const fontStack = `"${fontFamily}", "Noto Sans", "DejaVu Sans", "Noto Color Emoji", sans-serif`;
  const textColor = overlay.color || '#FFFFFF';
  const maxTextWidth = Math.max(180, Math.round(targetW * 0.80));
  const padGlow = Math.max(18, Math.round(mainFontSize * 0.45));

  const measureCanvas = createCanvas(16, 16);
  const mCtx = measureCanvas.getContext('2d');

  mCtx.font = `700 ${mainFontSize}px ${fontStack}`;
  const mainLines = mainText ? wrapTextLines(mCtx, mainText, maxTextWidth) : [];
  const mainMaxW = mainLines.reduce((acc, l) => Math.max(acc, mCtx.measureText(l).width), 0);

  mCtx.font = `600 ${subFontSize}px ${fontStack}`;
  const subLines = subText ? wrapTextLines(mCtx, subText, Math.round(maxTextWidth * 0.88)) : [];
  const subMaxW = subLines.reduce((acc, l) => Math.max(acc, mCtx.measureText(l).width), 0);

  const subPadX = Math.max(12, Math.round(subFontSize * 0.72));
  const subPadY = Math.max(5, Math.round(subFontSize * 0.34));
  const subPillW = subLines.length > 0 ? Math.ceil(subMaxW + subPadX * 2) : 0;
  const subPillH = subLines.length > 0 ? Math.ceil(subLines.length * subLineHeight + subPadY * 2) : 0;

  const gapBetween = mainLines.length > 0 && subLines.length > 0 ? Math.max(8, Math.round(mainFontSize * 0.28)) : 0;
  const mainBlockH = mainLines.length * mainLineHeight;
  const contentW = Math.ceil(Math.max(mainMaxW, subPillW));
  const contentH = Math.ceil(mainBlockH + gapBetween + subPillH);

  // Even dimensions required by FFmpeg scale/pad/overlay
  const canvasW = Math.max(32, Math.ceil((contentW + padGlow * 2) / 2) * 2);
  const canvasH = Math.max(32, Math.ceil((contentH + padGlow * 2) / 2) * 2);

  const canvas = createCanvas(canvasW, canvasH);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerX = canvasW / 2;
  let curY = padGlow;

  if (mainLines.length > 0) {
    ctx.save();
    ctx.font = `700 ${mainFontSize}px ${fontStack}`;

    if (overlay.animation === 'aurora-shimmer') {
      ctx.shadowColor = 'rgba(34, 211, 238, 0.82)';
      ctx.shadowBlur = Math.max(10, Math.round(mainFontSize * 0.36));
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    } else if (overlay.animation === 'pulse-glow') {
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
      ctx.strokeText(mainLines[i], centerX, ly);
      ctx.fillText(mainLines[i], centerX, ly);
    }
    ctx.restore();
    curY += mainBlockH + gapBetween;
  }

  if (subLines.length > 0) {
    ctx.save();
    const pillX = Math.round(centerX - subPillW / 2);
    const pillY = Math.round(curY);
    const radius = Math.max(8, Math.round(subFontSize * 0.45));

    ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
    drawRoundedRect(ctx, pillX, pillY, subPillW, subPillH, radius);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = `600 ${subFontSize}px ${fontStack}`;
    ctx.fillStyle = textColor;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;

    for (let i = 0; i < subLines.length; i++) {
      const ly = pillY + subPadY + subLineHeight * i + subLineHeight / 2;
      ctx.fillText(subLines[i], centerX, ly);
    }
    ctx.restore();
  }

  fs.writeFileSync(outPath, canvas.toBuffer('image/png'));
  return { width: canvasW, height: canvasH, padGlow };
}

import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import type { DbPost } from './store.ts';
import {
  getFfmpegFilterPreset,
  renderTextOverlayPng,
} from './textOverlay.ts';

const execFileAsync = promisify(execFile);

export const MIX_EXPORT_WIDTH = 1080;
export const MIX_EXPORT_HEIGHT = 1920;

export interface MixVideoAudioParams {
  videoPath: string;
  outputPath: string;
  musicPath?: string | null;
  videoTrimStart?: number;
  videoTrimEnd?: number;
  audioTrimStart?: number;
  audioTrimEnd?: number;
  audioOffsetSeconds?: number;
  volumeOriginal?: number;
  volumeMusic?: number;
  filterPreset?: string;
  playbackRate?: number;
  textOverlay?: DbPost['textOverlay'];
}

interface ProbeSummary {
  width: number;
  height: number;
  displayWidth: number;
  displayHeight: number;
  sarNum: number;
  sarDen: number;
  fps: number;
  duration: number;
  hasVideo: boolean;
  hasAudio: boolean;
}

function parseRate(rateVal: unknown): number {
  const raw = String(rateVal || '');
  const [numStr, denStr] = raw.split('/');
  const num = Number(numStr);
  const den = denStr ? Number(denStr) : 1;
  if (!Number.isFinite(num) || num <= 0 || !Number.isFinite(den) || den <= 0) return 0;
  return num / den;
}

function parseTagDuration(val: unknown): number {
  const str = String(val || '').trim();
  if (!str) return 0;
  const m = str.match(/^(\d+):(\d+):(\d+(?:\.\d+)?)$/);
  if (m) {
    const hrs = Number(m[1]);
    const mins = Number(m[2]);
    const secs = Number(m[3]);
    const total = hrs * 3600 + mins * 60 + secs;
    return Number.isFinite(total) && total > 0 ? total : 0;
  }
  const num = Number(str);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

async function probeMedia(filePath: string): Promise<ProbeSummary> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_format',
    '-show_streams',
    '-of',
    'json',
    filePath,
  ]);
  const parsed = JSON.parse(stdout || '{}');
  const streams: Array<Record<string, unknown>> = Array.isArray(parsed.streams)
    ? parsed.streams
    : [];
  const vStream = streams.find((s) => s.codec_type === 'video') || null;
  const aStream = streams.find((s) => s.codec_type === 'audio') || null;

  const rawW = Number(vStream?.width) || 720;
  const rawH = Number(vStream?.height) || 1280;
  const sideDataList = Array.isArray(vStream?.side_data_list)
    ? (vStream.side_data_list as Array<Record<string, unknown>>)
    : [];
  const sideRot = Number(sideDataList.find((sd) => sd.rotation !== undefined)?.rotation || 0);
  const tagRot = Number((vStream?.tags as Record<string, unknown> | undefined)?.rotate || 0);
  const absRot = Math.abs(Math.round(sideRot || tagRot)) % 360;
  const swapped = absRot === 90 || absRot === 270;
  const width = Math.max(2, Math.floor((swapped ? rawH : rawW) / 2) * 2);
  const height = Math.max(2, Math.floor((swapped ? rawW : rawH) / 2) * 2);

  const rawSar = String(vStream?.sample_aspect_ratio || '1:1').trim();
  const [sarNumRaw, sarDenRaw] = rawSar.split(':').map(Number);
  const validSar =
    Number.isFinite(sarNumRaw) &&
    sarNumRaw > 0 &&
    Number.isFinite(sarDenRaw) &&
    sarDenRaw > 0;
  const sarNum = swapped ? (validSar ? sarDenRaw : 1) : validSar ? sarNumRaw : 1;
  const sarDen = swapped ? (validSar ? sarNumRaw : 1) : validSar ? sarDenRaw : 1;
  const sarRatio = sarNum / sarDen;
  const displayWidth = Math.max(2, Math.round((width * sarRatio) / 2) * 2);
  const displayHeight = height;

  const fmtDur = Number(parsed?.format?.duration || 0);
  const vStreamDur = Number(vStream?.duration || 0);
  const vTagDur = parseTagDuration(
    (vStream?.tags as Record<string, unknown> | undefined)?.DURATION
  );
  const aStreamDur = Number(aStream?.duration || 0);
  const aTagDur = parseTagDuration(
    (aStream?.tags as Record<string, unknown> | undefined)?.DURATION
  );

  let videoDur =
    Number.isFinite(vStreamDur) && vStreamDur > 0
      ? vStreamDur
      : vTagDur > 0
      ? vTagDur
      : 0;
  let packetCount = Number(vStream?.nb_frames || 0);

  if (vStream && (videoDur <= 0 || !Number.isFinite(packetCount) || packetCount <= 0)) {
    try {
      const { stdout: pktOut } = await execFileAsync(
        'ffprobe',
        [
          '-v',
          'error',
          '-select_streams',
          'v:0',
          '-show_entries',
          'packet=pts_time,duration_time',
          '-of',
          'json',
          filePath,
        ],
        { maxBuffer: 16 * 1024 * 1024 }
      );
      const pktJson = JSON.parse(pktOut || '{}');
      const packets: Array<Record<string, unknown>> = Array.isArray(pktJson.packets)
        ? pktJson.packets
        : [];
      if (packets.length > 0) {
        packetCount = packets.length;
        const ptsList = packets
          .map((p) => ({
            pts: Number(p.pts_time),
            dur: Number(p.duration_time || 0),
          }))
          .filter((p) => Number.isFinite(p.pts));
        if (ptsList.length > 0) {
          const minPts = Math.min(...ptsList.map((p) => p.pts));
          const maxEnd = Math.max(
            ...ptsList.map((p) => p.pts + (Number.isFinite(p.dur) && p.dur > 0 ? p.dur : 0))
          );
          const span = maxEnd - minPts;
          if (span > 0.2 && videoDur <= 0) {
            videoDur = span;
          }
        }
      }
    } catch {
      /* fallback ke format.duration di bawah */
    }
  }

  const fallbackAudioDur =
    Number.isFinite(aStreamDur) && aStreamDur > 0
      ? aStreamDur
      : aTagDur > 0
      ? aTagDur
      : 0;

  const duration = Math.max(
    0.3,
    vStream
      ? videoDur > 0
        ? videoDur
        : Number.isFinite(fmtDur) && fmtDur > 0
        ? fmtDur
        : 5
      : fallbackAudioDur > 0
      ? fallbackAudioDur
      : Number.isFinite(fmtDur) && fmtDur > 0
      ? fmtDur
      : 5
  );

  const rFps = parseRate(vStream?.r_frame_rate);
  const avgFps = parseRate(vStream?.avg_frame_rate);
  const packetFps = packetCount > 1 && duration > 0 ? packetCount / duration : 0;
  const effFps =
    avgFps >= 10 && avgFps <= 120
      ? avgFps
      : rFps >= 10 && rFps <= 120
      ? rFps
      : packetFps >= 10 && packetFps <= 120
      ? packetFps
      : 30;
  const fps = Math.max(15, Math.min(60, Math.round(effFps)));

  return {
    width,
    height,
    displayWidth,
    displayHeight,
    sarNum,
    sarDen,
    fps,
    duration,
    hasVideo: Boolean(vStream),
    hasAudio: Boolean(aStream),
  };
}

export async function mixVideoAndAudioTrack(
  params: MixVideoAudioParams
): Promise<{ durationSeconds: number; width: number; height: number }> {
  const vMeta = await probeMedia(params.videoPath);
  if (!vMeta.hasVideo) {
    throw new Error('Salah satu file tidak memiliki stream video yang valid.');
  }

  const vStart = Math.max(0, Math.min(Math.max(0, vMeta.duration - 0.3), Number(params.videoTrimStart || 0)));
  const rawVEnd =
    typeof params.videoTrimEnd === 'number' && params.videoTrimEnd > 0
      ? params.videoTrimEnd
      : vMeta.duration;
  const vEnd = Math.max(Math.min(vMeta.duration, vStart + 0.3), Math.min(vMeta.duration, rawVEnd));
  const rawPlaybackRate = Number(params.playbackRate || 1);
  const playbackRate =
    rawPlaybackRate === 0.5 || rawPlaybackRate === 0.75 ? rawPlaybackRate : 1;
  const vDur = Math.max(0.3, Number(((vEnd - vStart) / playbackRate).toFixed(3)));

  const origVol = Math.max(0, Math.min(100, Number(params.volumeOriginal ?? 100))) / 100;
  const musicVol = Math.max(0, Math.min(100, Number(params.volumeMusic ?? 70))) / 100;

  let mMeta: ProbeSummary | null = null;
  if (params.musicPath && fs.existsSync(params.musicPath) && musicVol > 0.001) {
    mMeta = await probeMedia(params.musicPath);
    if (!mMeta.hasAudio) {
      mMeta = null;
    }
  }

  const targetW = MIX_EXPORT_WIDTH;
  const targetH = MIX_EXPORT_HEIGHT;
  const filterExpr = getFfmpegFilterPreset(params.filterPreset || 'none');
  const textOverlay =
    params.textOverlay && (params.textOverlay.text?.trim() || params.textOverlay.subtitle?.trim())
      ? params.textOverlay
      : null;

  const textOverlayPath = path.join(
    os.tmpdir(),
    `jivlaw-mix-txt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`
  );
  const textInfo = textOverlay
    ? renderTextOverlayPng(textOverlay, targetW, targetH, textOverlayPath)
    : null;

  const sarRatio = vMeta.sarNum / Math.max(1, vMeta.sarDen);
  const needsSarNormalize = Math.abs(sarRatio - 1) > 0.002;
  const sarChain = needsSarNormalize
    ? `,scale=${vMeta.displayWidth}:${vMeta.displayHeight}:flags=lanczos,setsar=1`
    : ',setsar=1';

  const srcAspect = vMeta.displayWidth / Math.max(1, vMeta.displayHeight);
  const targetAspect = targetW / targetH;
  const aspectMismatch = Math.max(srcAspect / targetAspect, targetAspect / srcAspect);

  const inputs: string[] = ['-i', params.videoPath];
  const filterParts: string[] = [];

  const speedPtsExpr =
    playbackRate !== 1 ? `(${(1 / playbackRate).toFixed(3)})*(PTS-STARTPTS)` : 'PTS-STARTPTS';
  const videoBaseHead = `[0:v]setpts=PTS-STARTPTS,trim=start=${vStart.toFixed(
    3
  )}:end=${vEnd.toFixed(3)},setpts=${speedPtsExpr},fps=${vMeta.fps}:round=near,setpts=PTS-STARTPTS${sarChain}`;

  if (aspectMismatch <= 1.38) {
    filterParts.push(
      `${videoBaseHead},scale=${targetW}:${targetH}:force_original_aspect_ratio=increase:flags=lanczos,crop=${targetW}:${targetH}:(iw-${targetW})/2:(ih-${targetH})/2,setsar=1,setdar=9/16${
        filterExpr ? `,${filterExpr}` : ''
      }[base]`
    );
  } else {
    filterParts.push(
      `${videoBaseHead}${filterExpr ? `,${filterExpr}` : ''},split=2[bg_src][fg_src]`
    );
    filterParts.push(
      `[bg_src]scale=${targetW}:${targetH}:force_original_aspect_ratio=increase:flags=bilinear,crop=${targetW}:${targetH}:(iw-${targetW})/2:(ih-${targetH})/2,gblur=sigma=28:steps=2,eq=brightness=-0.08:saturation=1.18,setsar=1[bg]`
    );
    filterParts.push(
      `[fg_src]scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,setsar=1[fg]`
    );
    filterParts.push(
      `[bg][fg]overlay=x=(W-w)/2:y=(H-h)/2:shortest=1:format=auto,setsar=1,setdar=9/16[base]`
    );
  }

  let currentVideoLabel = 'base';
  let nextInputIdx = 1;

  if (textInfo && textOverlay) {
    const txtIdx = nextInputIdx++;
    const overlayDurStr = (vDur + 0.5).toFixed(3);
    inputs.push('-loop', '1', '-framerate', String(vMeta.fps), '-t', overlayDurStr, '-i', textOverlayPath);
    const baseTextY = Math.max(
      8,
      Math.min(targetH - textInfo.height - 8, Math.round(targetH * 0.25) - textInfo.padGlow)
    );
    const anim = textOverlay.animation || 'none';

    if (anim === 'pulse-glow') {
      const txtBoxW = textInfo.width + 12;
      const txtBoxH = textInfo.height + 12;
      const safeY = Math.max(8, baseTextY - 6);
      filterParts.push(
        `[${txtIdx}:v]format=rgba,scale=w='max(16,trunc(${textInfo.width}*(0.97+0.03*sin(2*PI*t/1.8))/2)*2)':h='max(16,trunc(${textInfo.height}*(0.97+0.03*sin(2*PI*t/1.8))/2)*2)':eval=frame:flags=bicubic,pad=${txtBoxW}:${txtBoxH}:(ow-iw)/2:(oh-ih)/2:color=black@0.0:eval=frame,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*(0.86+0.14*sin(2*PI*T/1.8))',trim=duration=${overlayDurStr},setpts=PTS-STARTPTS[txt]`
      );
      filterParts.push(
        `[${currentVideoLabel}][txt]overlay=x='(W-w)/2':y='${safeY}':shortest=1:eof_action=endall:repeatlast=0:format=auto[vout]`
      );
    } else if (anim === 'slide-up') {
      const slideDist = Math.max(24, Math.round(targetH * 0.06));
      filterParts.push(
        `[${txtIdx}:v]format=rgba,fade=t=in:st=0:d=0.6:alpha=1,trim=duration=${overlayDurStr},setpts=PTS-STARTPTS[txt]`
      );
      filterParts.push(
        `[${currentVideoLabel}][txt]overlay=x='(W-w)/2':y='${baseTextY}+if(lt(t,0.8),pow(1-t/0.8,2)*${slideDist},0)':shortest=1:eof_action=endall:repeatlast=0:format=auto[vout]`
      );
    } else if (anim === 'aurora-shimmer') {
      filterParts.push(
        `[${txtIdx}:v]format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*(0.88+0.12*sin(2*PI*T/2.0))',trim=duration=${overlayDurStr},setpts=PTS-STARTPTS[txt]`
      );
      filterParts.push(
        `[${currentVideoLabel}][txt]overlay=x='(W-w)/2':y='${baseTextY}+6*sin(2*PI*t/2.4)':shortest=1:eof_action=endall:repeatlast=0:format=auto[vout]`
      );
    } else {
      filterParts.push(
        `[${txtIdx}:v]format=rgba,trim=duration=${overlayDurStr},setpts=PTS-STARTPTS[txt]`
      );
      filterParts.push(
        `[${currentVideoLabel}][txt]overlay=x='(W-w)/2':y='${baseTextY}':shortest=1:eof_action=endall:repeatlast=0:format=auto[vout]`
      );
    }
    currentVideoLabel = 'vout';
  } else {
    filterParts.push(`[base]setpts=PTS-STARTPTS[vout]`);
    currentVideoLabel = 'vout';
  }

  const includeOriginal = vMeta.hasAudio && origVol > 0.001;
  const includeMusic = Boolean(mMeta && params.musicPath && musicVol > 0.001);

  if (includeOriginal) {
    const atempoClause = playbackRate !== 1 ? `,atempo=${playbackRate.toFixed(2)}` : '';
    filterParts.push(
      `[0:a]atrim=start=${vStart.toFixed(3)}:end=${vEnd.toFixed(
        3
      )},asetpts=PTS-STARTPTS${atempoClause},aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=${origVol.toFixed(
        3
      )},apad=whole_dur=${vDur.toFixed(3)},atrim=duration=${vDur.toFixed(3)}[orig_a]`
    );
  }

  if (includeMusic && mMeta && params.musicPath) {
    const musicIdx = nextInputIdx++;
    inputs.push('-i', params.musicPath);
    const mStart = Math.max(
      0,
      Math.min(Math.max(0, mMeta.duration - 0.1), Number(params.audioTrimStart || 0))
    );
    const rawMEnd =
      typeof params.audioTrimEnd === 'number' && params.audioTrimEnd > 0
        ? params.audioTrimEnd
        : mMeta.duration;
    const mEnd = Math.min(mMeta.duration, Math.max(mStart + 0.1, rawMEnd));
    const offset = Math.max(
      0,
      Math.min(Math.max(0, vDur - 0.05), Number(params.audioOffsetSeconds || 0))
    );
    const maxPlayable = Math.max(0.05, vDur - offset);
    const effectiveMusicDur = Math.min(mEnd - mStart, maxPlayable);
    const clipEnd = Number((mStart + effectiveMusicDur).toFixed(3));
    const delayMs = Math.round(offset * 1000);
    const delayFilter = delayMs > 10 ? `,adelay=${delayMs}|${delayMs}` : '';

    filterParts.push(
      `[${musicIdx}:a]atrim=start=${mStart.toFixed(3)}:end=${clipEnd},asetpts=PTS-STARTPTS,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=${musicVol.toFixed(
        3
      )}${delayFilter},apad=whole_dur=${vDur.toFixed(3)},atrim=duration=${vDur.toFixed(3)}[mus_a]`
    );
  }

  if (includeOriginal && includeMusic) {
    filterParts.push(
      `[orig_a][mus_a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,atrim=duration=${vDur.toFixed(
        3
      )},asetpts=PTS-STARTPTS[aout]`
    );
  } else if (includeMusic) {
    filterParts.push(`[mus_a]atrim=duration=${vDur.toFixed(3)},asetpts=PTS-STARTPTS[aout]`);
  } else if (includeOriginal) {
    filterParts.push(`[orig_a]atrim=duration=${vDur.toFixed(3)},asetpts=PTS-STARTPTS[aout]`);
  } else {
    filterParts.push(
      `anullsrc=r=48000:cl=stereo:d=${vDur.toFixed(3)},atrim=duration=${vDur.toFixed(3)}[aout]`
    );
  }

  const tmpOut = `${params.outputPath}.tmp-${path.basename(params.outputPath)}`;
  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        ...inputs,
        '-filter_complex',
        filterParts.join(';'),
        '-map',
        `[${currentVideoLabel}]`,
        '-map',
        '[aout]',
        '-video_track_timescale',
        '90000',
        '-c:v',
        'libx264',
        '-profile:v',
        'main',
        '-level:v',
        '4.0',
        '-preset',
        'superfast',
        '-crf',
        '17',
        '-pix_fmt',
        'yuv420p',
        '-vsync',
        'cfr',
        '-r',
        String(vMeta.fps),
        '-c:a',
        'aac',
        '-ar',
        '48000',
        '-b:a',
        '192k',
        '-t',
        vDur.toFixed(3),
        '-max_muxing_queue_size',
        '1024',
        '-movflags',
        '+faststart',
        tmpOut,
      ],
      { maxBuffer: 16 * 1024 * 1024 }
    );
    fs.renameSync(tmpOut, params.outputPath);
  } finally {
    try {
      if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
    } catch {
      /* ignore */
    }
    try {
      if (fs.existsSync(textOverlayPath)) fs.unlinkSync(textOverlayPath);
    } catch {
      /* ignore */
    }
  }

  return {
    durationSeconds: Number(vDur.toFixed(1)),
    width: targetW,
    height: targetH,
  };
}

export const PRIVATE_AUDIO_TMP_DIR = path.join(os.tmpdir(), 'jivlaw-private-audio');

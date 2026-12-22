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

export interface DownloadProbeInfo {
  width: number;
  height: number;
  displayWidth: number;
  displayHeight: number;
  sarNum: number;
  sarDen: number;
  fps: number;
  fpsExpr: string;
  isVfr: boolean;
  videoDurationSeconds: number;
  audioDurationSeconds: number;
  hasVideo: boolean;
  hasAudio: boolean;
  videoStartTime: number;
  audioStartTime: number;
  audioCodec: string;
  audioSampleRate: number;
  isMp4Container: boolean;
  videoCodec: string;
}

function parseRate(rateVal: unknown): number {
  const raw = String(rateVal || '');
  const [numStr, denStr] = raw.split('/');
  const num = Number(numStr);
  const den = denStr ? Number(denStr) : 1;
  if (!Number.isFinite(num) || num <= 0 || !Number.isFinite(den) || den <= 0) return 0;
  return num / den;
}

function normalizeRationalRate(rateVal: unknown): string | null {
  const raw = String(rateVal || '').trim();
  const [numStr, denStr] = raw.split('/');
  const num = Number(numStr);
  const den = denStr ? Number(denStr) : 1;
  if (!Number.isFinite(num) || num <= 0 || !Number.isFinite(den) || den <= 0) return null;
  const val = num / den;
  if (val < 10 || val > 120) return null;
  return denStr ? `${Math.round(num)}/${Math.round(den)}` : `${Math.round(num)}/1`;
}

function parseTagDuration(val: unknown): number {
  const str = String(val || '').trim();
  if (!str) return 0;
  // Format HH:MM:SS.sssssssss (e.g. MKV/WebM tags.DURATION)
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

export async function probeVideoForDownload(filePath: string): Promise<DownloadProbeInfo> {
  const { stdout: probeOut } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_format',
    '-show_streams',
    '-of',
    'json',
    filePath,
  ]);
  const probe = JSON.parse(probeOut || '{}');
  const streams: Array<Record<string, unknown>> = Array.isArray(probe.streams)
    ? probe.streams
    : [];
  const vStream = streams.find((s) => s.codec_type === 'video') || streams[0] || null;
  const aStream = streams.find((s) => s.codec_type === 'audio') || null;

  if (!vStream || vStream.codec_type !== 'video') {
    throw new Error('File tidak memiliki stream video yang valid.');
  }

  const rawVidW = Number(vStream.width) || 720;
  const rawVidH = Number(vStream.height) || 1280;

  // Perhitungkan rotasi metadata smartphone agar orientasi aktual akurat
  const sideDataList = Array.isArray(vStream.side_data_list)
    ? (vStream.side_data_list as Array<Record<string, unknown>>)
    : [];
  const sideRot = Number(sideDataList.find((sd) => sd.rotation !== undefined)?.rotation || 0);
  const tagRot = Number((vStream.tags as Record<string, unknown> | undefined)?.rotate || 0);
  const absRot = Math.abs(Math.round(sideRot || tagRot)) % 360;
  const isSwapped = absRot === 90 || absRot === 270;
  const effW = isSwapped ? rawVidH : rawVidW;
  const effH = isSwapped ? rawVidW : rawVidH;

  const width = Math.max(2, Math.floor(effW / 2) * 2);
  const height = Math.max(2, Math.floor(effH / 2) * 2);

  // Hitung Sample Aspect Ratio (SAR) aktual agar video dengan SAR non-1:1 (mis. 128:129) tetap proporsional
  const rawSar = String(vStream.sample_aspect_ratio || '1:1').trim();
  const [sarNumRaw, sarDenRaw] = rawSar.split(':').map(Number);
  const validSar =
    Number.isFinite(sarNumRaw) &&
    sarNumRaw > 0 &&
    Number.isFinite(sarDenRaw) &&
    sarDenRaw > 0;
  const sarNum = isSwapped ? (validSar ? sarDenRaw : 1) : validSar ? sarNumRaw : 1;
  const sarDen = isSwapped ? (validSar ? sarNumRaw : 1) : validSar ? sarDenRaw : 1;
  const sarRatio = sarNum / sarDen;
  const displayWidth = Math.max(2, Math.round((width * sarRatio) / 2) * 2);
  const displayHeight = height;

  const fmtDur = Number(probe.format?.duration || 0);
  const vStreamDur = Number(vStream.duration || 0);
  const vTagDur = parseTagDuration(
    (vStream.tags as Record<string, unknown> | undefined)?.DURATION
  );

  let videoDurationSeconds =
    Number.isFinite(vStreamDur) && vStreamDur > 0
      ? vStreamDur
      : vTagDur > 0
      ? vTagDur
      : 0;

  let packetCount = Number(vStream.nb_frames || 0);
  let packetSpan = 0;

  // Jika container (mis. WebM MediaRecorder) tidak menulis vStream.duration/nb_frames
  // atau jika durasi stream video berbeda jauh dari container, periksa packet aktual
  const needsPacketProbe =
    videoDurationSeconds <= 0 ||
    !Number.isFinite(packetCount) ||
    packetCount <= 0 ||
    (fmtDur > 0.5 && videoDurationSeconds < fmtDur * 0.5);

  if (needsPacketProbe) {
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
          packetSpan = maxEnd - minPts;
          if (packetSpan > 0.2) {
            videoDurationSeconds =
              videoDurationSeconds > 0 ? Math.max(videoDurationSeconds, packetSpan) : packetSpan;
          }
        }
      }
    } catch {
      /* fallback ke format.duration di bawah */
    }
  }

  if (videoDurationSeconds <= 0) {
    videoDurationSeconds = Number.isFinite(fmtDur) && fmtDur > 0 ? fmtDur : 5;
  }
  videoDurationSeconds = Math.max(0.2, Number(videoDurationSeconds.toFixed(3)));

  const aStreamDur = Number(aStream?.duration || 0);
  const aTagDur = parseTagDuration(
    (aStream?.tags as Record<string, unknown> | undefined)?.DURATION
  );
  const audioDurationSeconds = aStream
    ? aStreamDur > 0
      ? aStreamDur
      : aTagDur > 0
      ? aTagDur
      : fmtDur > 0
      ? fmtDur
      : videoDurationSeconds
    : 0;

  const rFps = parseRate(vStream.r_frame_rate);
  const avgFps = parseRate(vStream.avg_frame_rate);
  const packetFps =
    packetCount > 1 && videoDurationSeconds > 0 ? packetCount / videoDurationSeconds : 0;

  const effectiveFps =
    avgFps >= 10 && avgFps <= 120
      ? avgFps
      : rFps >= 10 && rFps <= 120
      ? rFps
      : packetFps >= 10 && packetFps <= 120
      ? packetFps
      : 30;
  const fps = Math.max(15, Math.min(60, Math.round(effectiveFps)));

  const fmtName = String(probe.format?.format_name || '').toLowerCase();
  const isVfr =
    fmtName.includes('webm') ||
    fmtName.includes('matroska') ||
    avgFps < 10 ||
    avgFps > 120 ||
    (rFps >= 10 && rFps <= 120 && avgFps >= 10 && Math.abs(rFps - avgFps) / avgFps > 0.05) ||
    rFps > 120;

  const rationalAvg = normalizeRationalRate(vStream.avg_frame_rate);
  const rationalR = normalizeRationalRate(vStream.r_frame_rate);
  const fpsExpr = !isVfr ? rationalAvg || rationalR || `${fps}/1` : `${fps}/1`;

  return {
    width,
    height,
    displayWidth,
    displayHeight,
    sarNum,
    sarDen,
    fps,
    fpsExpr,
    isVfr,
    videoDurationSeconds,
    audioDurationSeconds,
    hasVideo: true,
    hasAudio: Boolean(aStream),
    videoStartTime: Number(vStream.start_time || 0),
    audioStartTime: Number(aStream?.start_time || 0),
    audioCodec: String(aStream?.codec_name || '').toLowerCase(),
    audioSampleRate: Number(aStream?.sample_rate || 0),
    isMp4Container: fmtName.includes('mp4') || fmtName.includes('mov'),
    videoCodec: String(vStream.codec_name || '').toLowerCase(),
  };
}

export interface RenderDownloadParams {
  sourcePath: string;
  outPath: string;
  ownerUsername: string;
  includeWatermark: boolean;
  filterPreset?: string;
  textOverlay?: DbPost['textOverlay'];
  officialLogoPath: string;
  jobId: string;
}

export interface RenderDownloadResult {
  filePath: string;
  usedDirectSource: boolean;
  durationSeconds: number;
  width: number;
  height: number;
  fps: number;
}

export const EXPORT_WIDTH = 1080;
export const EXPORT_HEIGHT = 1920;

function escapeImageMagickText(raw: string): string {
  return raw.replace(/\\/g, '\\\\').replace(/%/g, '%%');
}

export async function renderDownloadVideo(
  params: RenderDownloadParams
): Promise<RenderDownloadResult> {
  const info = await probeVideoForDownload(params.sourcePath);
  const filterExpr = getFfmpegFilterPreset(params.filterPreset || 'none');
  const textOverlay =
    params.textOverlay && (params.textOverlay.text?.trim() || params.textOverlay.subtitle?.trim())
      ? params.textOverlay
      : null;

  // Watermark JivLaw wajib selalu ada pada video hasil unduhan
  const enforceWatermark = true;

  const alignedStart =
    Math.abs(info.videoStartTime) <= 0.01 && Math.abs(info.audioStartTime) <= 0.01;
  const startDelta = info.videoStartTime - info.audioStartTime;
  const audioDurDiff = info.hasAudio
    ? Math.abs(info.audioDurationSeconds - info.videoDurationSeconds)
    : 0;

  const tmpDir = os.tmpdir();
  const spritePath = path.join(tmpDir, `jivlaw-wm-${params.jobId}.png`);
  const textOverlayPath = path.join(tmpDir, `jivlaw-txt-${params.jobId}.png`);
  const tmpOutPath = `${params.outPath}.tmp.mp4`;

  const cleanupFile = (p: string) => {
    try {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    } catch {
      /* ignore */
    }
  };

  try {
    const durStr = info.videoDurationSeconds.toFixed(3);
    const fps = info.fps;
    const effectiveFpsExpr = info.fpsExpr || `${fps}/1`;
    const effectiveFpsNum = Math.max(15, Math.min(60, parseRate(effectiveFpsExpr) || fps));

    // Gunakan resolusi dan rasio aspek asli video sumber pada kualitas maksimal:
    // - Jika video vertikal mendekati 9:16 (mis. 9:16 atau SAR non-1:1 tipis seperti 128:129),
    //   normalisasi ke dimensi 9:16 genap sesuai resolusi penuh sumber tanpa crop/bar hitam.
    // - Jika rasio video bukan 9:16 (mis. 16:9, 1:1, 3:4, 9:20), pertahankan resolusi & rasio aspek
    //   asli 100% × 100% edge-to-edge tanpa bar hitam/blur atau pemotongan isi video.
    const sarRatio = info.sarNum / Math.max(1, info.sarDen);
    const needsSarNormalize = Math.abs(sarRatio - 1) > 0.002;
    const srcAspect = info.displayWidth / Math.max(1, info.displayHeight);
    const aspect916 = 9 / 16;
    const isNear916 = Math.abs(srcAspect - aspect916) / aspect916 <= 0.025;

    let targetW = Math.max(2, Math.floor(info.displayWidth / 2) * 2);
    let targetH = Math.max(2, Math.floor(info.displayHeight / 2) * 2);

    if (isNear916) {
      const exact916W = Math.max(2, Math.round((targetH * 9) / 16 / 2) * 2);
      if (Math.abs(exact916W - targetW) <= Math.max(8, Math.round(targetW * 0.025))) {
        targetW = exact916W;
      }
    }

    const textInfo = textOverlay
      ? renderTextOverlayPng(textOverlay, targetW, targetH, textOverlayPath)
      : null;

    // -fflags +genpts memastikan container dengan PTS/DTS tidak teratur tetap menghasilkan frame berurutan penuh
    const ffmpegInputs: string[] = ['-fflags', '+genpts', '-i', params.sourcePath];
    const filterParts: string[] = [];

    const needsScale = needsSarNormalize || info.width !== targetW || info.height !== targetH;
    // Selalu normalkan frame rate secara konsisten (CFR) & reset PTS dari 0.000 agar tidak ada freeze frame/gap timestamp
    const baseSteps: string[] = [
      'setpts=PTS-STARTPTS',
      `fps=${effectiveFpsExpr}:round=near`,
      'setpts=PTS-STARTPTS',
    ];
    if (needsScale) {
      baseSteps.push(`scale=${targetW}:${targetH}:flags=lanczos`);
    }
    baseSteps.push('setsar=1', `setdar=${targetW}/${targetH}`);
    if (filterExpr) {
      baseSteps.push(filterExpr);
    }

    filterParts.push(`[0:v]${baseSteps.join(',')}[base]`);

    let currentLabel = 'base';
    let nextInputIdx = 1;

    if (textInfo && textOverlay) {
      const txtIdx = nextInputIdx++;
      const baseTextY = Math.max(
        8,
        Math.min(targetH - textInfo.height - 8, Math.round(targetH * 0.25) - textInfo.padGlow)
      );
      const anim = textOverlay.animation || 'none';

      if (anim === 'pulse-glow') {
        const txtBoxW = textInfo.width + 12;
        const txtBoxH = textInfo.height + 12;
        const safeY = Math.max(8, baseTextY - 6);
        const pulseCycleFrames = Math.max(2, Math.round(1.8 * effectiveFpsNum));
        ffmpegInputs.push('-loop', '1', '-framerate', effectiveFpsExpr, '-t', '1.8', '-i', textOverlayPath);
        filterParts.push(
          `[${txtIdx}:v]format=rgba,scale=w='max(16,trunc(${textInfo.width}*(0.97+0.03*sin(2*PI*t/1.8))/2)*2)':h='max(16,trunc(${textInfo.height}*(0.97+0.03*sin(2*PI*t/1.8))/2)*2)':eval=frame:flags=bicubic,pad=${txtBoxW}:${txtBoxH}:(ow-iw)/2:(oh-ih)/2:color=black@0.0:eval=frame,loop=loop=-1:size=${pulseCycleFrames}:start=0,setpts=PTS-STARTPTS[txt]`
        );
        filterParts.push(
          `[${currentLabel}][txt]overlay=x='(W-w)/2':y='${safeY}':shortest=1:eof_action=pass:repeatlast=0:format=auto[withtext]`
        );
      } else if (anim === 'slide-up') {
        ffmpegInputs.push('-loop', '1', '-framerate', effectiveFpsExpr, '-i', textOverlayPath);
        const slideDist = Math.max(24, Math.round(targetH * 0.06));
        filterParts.push(
          `[${txtIdx}:v]format=rgba,fade=t=in:st=0:d=0.6:alpha=1,setpts=PTS-STARTPTS[txt]`
        );
        filterParts.push(
          `[${currentLabel}][txt]overlay=x='(W-w)/2':y='${baseTextY}+if(lt(t,0.8),pow(1-t/0.8,2)*${slideDist},0)':shortest=1:eof_action=pass:repeatlast=0:format=auto[withtext]`
        );
      } else if (anim === 'aurora-shimmer') {
        ffmpegInputs.push('-loop', '1', '-framerate', effectiveFpsExpr, '-i', textOverlayPath);
        filterParts.push(`[${txtIdx}:v]format=rgba,setpts=PTS-STARTPTS[txt]`);
        filterParts.push(
          `[${currentLabel}][txt]overlay=x='(W-w)/2':y='${baseTextY}+6*sin(2*PI*t/2.4)':shortest=1:eof_action=pass:repeatlast=0:format=auto[withtext]`
        );
      } else {
        ffmpegInputs.push('-loop', '1', '-framerate', effectiveFpsExpr, '-i', textOverlayPath);
        filterParts.push(`[${txtIdx}:v]format=rgba,setpts=PTS-STARTPTS[txt]`);
        filterParts.push(
          `[${currentLabel}][txt]overlay=x='(W-w)/2':y='${baseTextY}':shortest=1:eof_action=pass:repeatlast=0:format=auto[withtext]`
        );
      }
      currentLabel = 'withtext';
    }

    if (enforceWatermark || params.includeWatermark) {
      const minDim = Math.min(targetW, targetH);
      const iconH = Math.max(40, Math.min(320, Math.round(minDim * 0.105)));
      const brandPt = Math.max(18, Math.round(iconH * 0.42));
      const userPt = Math.max(14, Math.round(iconH * 0.32));
      const padX = Math.max(14, Math.round(minDim * 0.032));
      const padY = Math.max(16, Math.round(minDim * 0.036));
      const iconGap = Math.max(6, Math.round(iconH * 0.14));
      const textSmush = Math.max(3, Math.round(iconH * 0.04));
      const safeUsernameLabel = escapeImageMagickText(params.ownerUsername);

      await execFileAsync('convert', [
        '(',
        params.officialLogoPath,
        '-resize',
        `x${iconH}`,
        '-background',
        'none',
        '-gravity',
        'Center',
        '(',
        '-font',
        'DejaVu-Sans-Bold',
        '-pointsize',
        String(brandPt),
        '-fill',
        '#FFFFFF',
        'label:JivLaw',
        ')',
        '+smush',
        String(iconGap),
        ')',
        '(',
        '-background',
        'none',
        '-font',
        'DejaVu-Sans',
        '-pointsize',
        String(userPt),
        '-fill',
        '#CBEAFE',
        `label:\\@${safeUsernameLabel}`,
        ')',
        '-gravity',
        'Center',
        '-smush',
        String(textSmush),
        '(',
        '+clone',
        '-background',
        '#22D3EE',
        '-shadow',
        '50x4+0+0',
        ')',
        '+swap',
        '-background',
        'none',
        '-layers',
        'merge',
        '+repage',
        '(',
        '+clone',
        '-background',
        '#A855F7',
        '-shadow',
        '38x5+1+0',
        ')',
        '+swap',
        '-background',
        'none',
        '-layers',
        'merge',
        '+repage',
        '(',
        '+clone',
        '-background',
        '#020617',
        '-shadow',
        '70x1.5+0+1',
        ')',
        '+swap',
        '-background',
        'none',
        '-layers',
        'merge',
        '+repage',
        spritePath,
      ]);

      const { stdout: spriteWOut } = await execFileAsync('identify', ['-format', '%w', spritePath]);
      const maxAllowedW = Math.max(140, Math.round(targetW * 0.48));
      if (Number(spriteWOut) > maxAllowedW) {
        await execFileAsync('convert', [spritePath, '-resize', `${maxAllowedW}x`, spritePath]);
      }

      const { stdout: spriteDimOut } = await execFileAsync('identify', [
        '-format',
        '%wx%h',
        spritePath,
      ]);
      const [rawSpW, rawSpH] = spriteDimOut.trim().split('x').map(Number);
      const spriteW = Math.max(16, Math.ceil((rawSpW || 120) / 2) * 2);
      const spriteH = Math.max(16, Math.ceil((rawSpH || 60) / 2) * 2);
      const boxW = spriteW + 8;
      const boxH = spriteH + 8;

      const xExpr = `if(eq(mod(floor(t/4),2),1),W-w-${padX},${padX})`;
      const yExpr = `if(gte(mod(floor(t/4),4),2),H-h-${padY},${padY})`;
      const cycleFrames = Math.max(4, Math.round(4 * effectiveFpsNum));

      const wmIdx = nextInputIdx++;
      ffmpegInputs.push('-loop', '1', '-framerate', effectiveFpsExpr, '-t', '3', '-i', spritePath);
      filterParts.push(
        `[${wmIdx}:v]format=rgba,scale=w='max(16,trunc(${spriteW}*(0.94+0.06*sin(2*PI*t/1.5))/2)*2)':h='max(16,trunc(${spriteH}*(0.94+0.06*sin(2*PI*t/1.5))/2)*2)':eval=frame:flags=bicubic,pad=${boxW}:${boxH}:(ow-iw)/2:(oh-ih)/2:color=black@0.0:eval=frame,fade=t=in:st=0:d=0.40:alpha=1,fade=t=out:st=2.60:d=0.40:alpha=1,tpad=stop_duration=1:color=black@0.0,loop=loop=-1:size=${cycleFrames}:start=0,setpts=PTS-STARTPTS[wm]`
      );
      filterParts.push(
        `[${currentLabel}][wm]overlay=x='${xExpr}':y='${yExpr}':shortest=1:eof_action=pass:repeatlast=0:format=auto[v]`
      );
      currentLabel = 'v';
    }

    const canCopyAudio =
      info.hasAudio &&
      alignedStart &&
      !info.isVfr &&
      Math.abs(startDelta) <= 0.01 &&
      audioDurDiff <= 0.01 &&
      info.audioCodec === 'aac' &&
      (info.audioSampleRate === 44100 || info.audioSampleRate === 48000);

    const audioFilterSteps: string[] = ['asetpts=PTS-STARTPTS'];
    if (startDelta > 0.03) {
      audioFilterSteps.push(`atrim=start=${startDelta.toFixed(3)}`, 'asetpts=PTS-STARTPTS');
    } else if (startDelta < -0.03) {
      const delayMs = Math.round(Math.abs(startDelta) * 1000);
      audioFilterSteps.push(`adelay=${delayMs}:all=1`);
    }
    audioFilterSteps.push(
      'aresample=48000:async=1:first_pts=0',
      `apad=whole_dur=${durStr}`,
      `atrim=0:${durStr}`,
      'asetpts=PTS-STARTPTS'
    );

    const audioArgs = info.hasAudio
      ? canCopyAudio
        ? ['-c:a', 'copy']
        : [
            '-af',
            audioFilterSteps.join(','),
            '-c:a',
            'aac',
            '-ar',
            '48000',
            '-b:a',
            '192k',
          ]
      : [];

    const maxEdge = Math.max(targetW, targetH);
    const totalPixels = targetW * targetH;
    const h264Profile = maxEdge > 1920 || totalPixels > 2_073_600 ? 'high' : 'main';
    const h264Level =
      totalPixels > 2_073_600 || maxEdge > 1920
        ? '5.1'
        : fps > 30
        ? '4.2'
        : '4.0';

    const gopSize = Math.max(15, Math.round(effectiveFpsNum * 2));
    const timingArgs = [
      '-vsync',
      'cfr',
      '-r',
      effectiveFpsExpr,
      '-g',
      String(gopSize),
      '-keyint_min',
      String(Math.max(15, Math.round(effectiveFpsNum))),
      '-sc_threshold',
      '0',
    ];

    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        ...ffmpegInputs,
        '-filter_complex',
        filterParts.join(';'),
        '-map',
        `[${currentLabel}]`,
        '-map',
        '0:a:0?',
        '-video_track_timescale',
        '90000',
        '-c:v',
        'libx264',
        '-profile:v',
        h264Profile,
        '-level:v',
        h264Level,
        '-preset',
        'superfast',
        '-crf',
        '18',
        '-pix_fmt',
        'yuv420p',
        ...timingArgs,
        ...audioArgs,
        '-t',
        durStr,
        '-metadata:s:v:0',
        'rotate=',
        '-max_muxing_queue_size',
        '1024',
        '-movflags',
        '+faststart',
        tmpOutPath,
      ],
      { maxBuffer: 32 * 1024 * 1024 }
    );

    fs.renameSync(tmpOutPath, params.outPath);

    return {
      filePath: params.outPath,
      usedDirectSource: false,
      durationSeconds: info.videoDurationSeconds,
      width: targetW,
      height: targetH,
      fps,
    };
  } finally {
    cleanupFile(spritePath);
    cleanupFile(textOverlayPath);
    cleanupFile(tmpOutPath);
  }
}

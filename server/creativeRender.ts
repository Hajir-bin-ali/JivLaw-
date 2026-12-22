import crypto from 'crypto';
import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import type { MergeTransitionType } from './mergeVideos.ts';
import { mixVideoAndAudioTrack } from './mixVideoAudio.ts';
import type { DbPost } from './store.ts';

const execFileAsync = promisify(execFile);

export interface CreativeTemplateClipInput {
  kind: 'video' | 'photo';
  mediaUrl: string;
  trimStart: number;
  trimEnd: number;
  photoDurationSeconds: number;
}

export interface CreativeRenderJobState {
  jobId: string;
  userId: string;
  status: 'processing' | 'done' | 'error';
  stage: string;
  currentClip: number;
  totalClips: number;
  percent: number;
  videoUrl?: string;
  durationSeconds?: number;
  width?: number;
  height?: number;
  error?: string;
  createdAt: number;
}

const creativeJobs = new Map<string, CreativeRenderJobState>();

setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [id, job] of creativeJobs.entries()) {
    if (job.createdAt < cutoff) creativeJobs.delete(id);
  }
}, 5 * 60 * 1000).unref();

export function getCreativeRenderJob(jobId: string): CreativeRenderJobState | undefined {
  return creativeJobs.get(jobId);
}

async function probeMediaBasic(filePath: string) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_format',
    '-show_streams',
    '-of', 'json',
    filePath,
  ]);
  const probe = JSON.parse(stdout || '{}');
  const streams: Array<Record<string, unknown>> = Array.isArray(probe.streams) ? probe.streams : [];
  const vStream = streams.find((s) => s.codec_type === 'video') || streams[0] || null;
  const aStream = streams.find((s) => s.codec_type === 'audio') || null;
  if (!vStream) throw new Error('File media tidak memiliki stream video/gambar yang valid.');

  const rawW = Number(vStream.width) || 720;
  const rawH = Number(vStream.height) || 1280;
  const sideDataList = Array.isArray(vStream.side_data_list)
    ? (vStream.side_data_list as Array<Record<string, unknown>>)
    : [];
  const sideRot = Number(sideDataList.find((sd) => sd.rotation !== undefined)?.rotation || 0);
  const tagRot = Number((vStream.tags as Record<string, unknown> | undefined)?.rotate || 0);
  const absRot = Math.abs(Math.round(sideRot || tagRot)) % 360;
  const swapped = absRot === 90 || absRot === 270;

  return {
    effW: Math.max(2, Math.floor((swapped ? rawH : rawW) / 2) * 2),
    effH: Math.max(2, Math.floor((swapped ? rawW : rawH) / 2) * 2),
    duration: Math.max(0.4, Number(probe.format?.duration || vStream.duration || 5)),
    hasAudio: Boolean(aStream),
  };
}

function getTransitionFfmpegName(transition: MergeTransitionType): string {
  switch (transition) {
    case 'fade':
      return 'fade';
    case 'dissolve':
      return 'dissolve';
    case 'slide':
      return 'slideleft';
    default:
      return 'fade';
  }
}

async function mergeBatchSegments(
  segPaths: string[],
  segDurations: number[],
  transition: MergeTransitionType,
  transDur: number,
  fps: number,
  outPath: string
): Promise<number> {
  if (segPaths.length === 1) {
    fs.copyFileSync(segPaths[0], outPath);
    return segDurations[0];
  }

  const xfadeName = getTransitionFfmpegName(transition);
  const inputs: string[] = [];
  for (const p of segPaths) inputs.push('-i', p);

  const vFilters: string[] = [];
  const aFilters: string[] = [];
  for (let i = 0; i < segPaths.length; i++) {
    vFilters.push(`[${i}:v]setpts=PTS-STARTPTS,fps=${fps},format=yuv420p[v_in_${i}]`);
    aFilters.push(`[${i}:a]asetpts=PTS-STARTPTS[a_in_${i}]`);
  }

  let curV = 'v_in_0';
  let curA = 'a_in_0';
  let curDur = segDurations[0];

  for (let i = 1; i < segPaths.length; i++) {
    const d = Math.min(transDur, Math.max(0.12, Math.min(curDur, segDurations[i]) * 0.32));
    const offset = Math.max(0.05, Number((curDur - d).toFixed(3)));
    const nextV = i === segPaths.length - 1 ? 'v_out' : `v_mix_${i}`;
    const nextA = i === segPaths.length - 1 ? 'a_out' : `a_mix_${i}`;

    vFilters.push(
      `[${curV}][v_in_${i}]xfade=transition=${xfadeName}:duration=${d.toFixed(3)}:offset=${offset}[${nextV}]`
    );
    aFilters.push(`[${curA}][a_in_${i}]acrossfade=d=${d.toFixed(3)}:c1=tri:c2=tri[${nextA}]`);

    curV = nextV;
    curA = nextA;
    curDur = Math.max(0.3, curDur + segDurations[i] - d);
  }

  await execFileAsync(
    'ffmpeg',
    [
      '-y', '-v', 'error',
      ...inputs,
      '-filter_complex', [...vFilters, ...aFilters].join(';'),
      '-map', '[v_out]',
      '-map', '[a_out]',
      '-video_track_timescale', '90000',
      '-c:v', 'libx264',
      '-profile:v', 'main',
      '-level:v', '4.0',
      '-preset', 'superfast',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      '-vsync', 'cfr',
      '-r', String(fps),
      '-c:a', 'aac',
      '-ar', '48000',
      '-ac', '2',
      '-b:a', '192k',
      '-movflags', '+faststart',
      outPath,
    ],
    { maxBuffer: 32 * 1024 * 1024 }
  );

  const info = await probeMediaBasic(outPath);
  return info.duration;
}

export function startCreativeTemplateRenderJob(params: {
  userId: string;
  uploadDir: string;
  clips: CreativeTemplateClipInput[];
  transition: MergeTransitionType;
  playbackRate: number;
  beatIntervalSec: number;
  filterPreset: string;
  musicPath: string | null;
  volumeOriginal: number;
  volumeMusic: number;
  textOverlay: DbPost['textOverlay'];
}): CreativeRenderJobState {
  const jobId = crypto.randomUUID();
  const job: CreativeRenderJobState = {
    jobId,
    userId: params.userId,
    status: 'processing',
    stage: 'Menyiapkan proyek Creative Studio...',
    currentClip: 0,
    totalClips: params.clips.length,
    percent: 4,
    createdAt: Date.now(),
  };
  creativeJobs.set(jobId, job);

  void runCreativePipeline(job, params).catch((err) => {
    job.status = 'error';
    job.error = (err as Error).message || 'Gagal merender template video.';
    job.stage = 'Render template gagal';
  });

  return job;
}

async function resolveSafeMediaPath(
  mediaUrl: string,
  uploadDir: string,
  tmpDir: string,
  idx: number
): Promise<{ localPath: string; cleanupAfter: boolean }> {
  const publicRoot = path.resolve(process.cwd(), 'public');
  if (mediaUrl.startsWith('/uploads/')) {
    const candidate = path.resolve(uploadDir, mediaUrl.slice('/uploads/'.length));
    if (!candidate.startsWith(uploadDir + path.sep) || !fs.existsSync(candidate)) {
      throw new Error(`Media ke-${idx + 1} tidak ditemukan di server.`);
    }
    return { localPath: candidate, cleanupAfter: true };
  }
  if (mediaUrl.startsWith('/')) {
    const candidate = path.resolve(publicRoot, mediaUrl.replace(/^\/+/, ''));
    if (!candidate.startsWith(publicRoot + path.sep) || !fs.existsSync(candidate)) {
      throw new Error(`Media sumber ke-${idx + 1} tidak ditemukan.`);
    }
    return { localPath: candidate, cleanupAfter: false };
  }
  if (mediaUrl.startsWith('https://')) {
    const r = await fetch(mediaUrl);
    if (!r.ok) throw new Error(`Gagal mengunduh media sumber ke-${idx + 1}.`);
    const buf = Buffer.from(await r.arrayBuffer());
    const tmpPath = path.join(tmpDir, `remote_media_${idx}`);
    fs.writeFileSync(tmpPath, buf);
    return { localPath: tmpPath, cleanupAfter: true };
  }
  throw new Error(`URL media ke-${idx + 1} tidak valid.`);
}

async function runCreativePipeline(
  job: CreativeRenderJobState,
  params: {
    userId: string;
    uploadDir: string;
    clips: CreativeTemplateClipInput[];
    transition: MergeTransitionType;
    playbackRate: number;
    beatIntervalSec: number;
    filterPreset: string;
    musicPath: string | null;
    volumeOriginal: number;
    volumeMusic: number;
    textOverlay: DbPost['textOverlay'];
  }
): Promise<void> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `jivlaw-creative-${job.jobId}-`));
  const sourceCleanupPaths: string[] = [];

  try {
    const targetW = 1080;
    const targetH = 1920;
    const targetRatio = targetW / targetH;
    const fps = 30;
    const rate = params.playbackRate === 0.5 || params.playbackRate === 0.75 ? params.playbackRate : 1;

    const segPaths: string[] = [];
    const segDurations: number[] = [];

    for (let i = 0; i < params.clips.length; i++) {
      const clip = params.clips[i];
      job.currentClip = i + 1;
      job.stage = `Merender klip ${i + 1} dari ${params.clips.length}...`;
      job.percent = Math.min(68, Math.round(8 + ((i + 0.5) / params.clips.length) * 60));

      const resolved = await resolveSafeMediaPath(clip.mediaUrl, params.uploadDir, tmpDir, i);
      if (resolved.cleanupAfter && resolved.localPath.startsWith(params.uploadDir + path.sep)) {
        sourceCleanupPaths.push(resolved.localPath);
      }

      const segPath = path.join(tmpDir, `cseg_${String(i).padStart(3, '0')}.mp4`);

      if (clip.kind === 'photo') {
        const rawDur =
          params.beatIntervalSec > 0
            ? params.beatIntervalSec
            : Math.max(1, Math.min(10, Number(clip.photoDurationSeconds || 2.5)));
        const dur = Number(rawDur.toFixed(3));
        const frames = Math.max(15, Math.round(dur * fps));

        const info = await probeMediaBasic(resolved.localPath);
        const srcRatio = info.effW / Math.max(1, info.effH);
        const mismatch = Math.max(srcRatio / targetRatio, targetRatio / srcRatio);

        // Smooth Ken Burns zoompan without cropping/distorting wide landscape photos
        let filterGraph = '';
        if (mismatch <= 1.38) {
          filterGraph = `[0:v]scale=${targetW * 2}:${targetH * 2}:force_original_aspect_ratio=increase:flags=lanczos,crop=${targetW * 2}:${targetH * 2},zoompan=z='min(zoom+0.0014,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${targetW}x${targetH}:fps=${fps},setsar=1,format=yuv420p[vout];[1:a]asetpts=PTS-STARTPTS[aout]`;
        } else {
          filterGraph = `[0:v]split=2[bg_in][fg_in];[bg_in]scale=${targetW}:${targetH}:force_original_aspect_ratio=increase:flags=bilinear,crop=${targetW}:${targetH},gblur=sigma=26:steps=2,eq=brightness=-0.08:saturation=1.15[bg];[fg_in]scale=${targetW * 2}:${targetH * 2}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,zoompan=z='min(zoom+0.0012,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${targetW}x${targetH}:fps=${fps}[fg];[bg][fg]overlay=x=(W-w)/2:y=(H-h)/2:shortest=1,setsar=1,format=yuv420p[vout];[1:a]asetpts=PTS-STARTPTS[aout]`;
        }

        await execFileAsync(
          'ffmpeg',
          [
            '-y', '-v', 'error',
            '-loop', '1',
            '-t', dur.toFixed(3),
            '-i', resolved.localPath,
            '-f', 'lavfi',
            '-t', dur.toFixed(3),
            '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
            '-filter_complex', filterGraph,
            '-map', '[vout]',
            '-map', '[aout]',
            '-video_track_timescale', '90000',
            '-c:v', 'libx264',
            '-profile:v', 'main',
            '-level:v', '4.0',
            '-preset', 'superfast',
            '-crf', '18',
            '-pix_fmt', 'yuv420p',
            '-vsync', 'cfr',
            '-r', String(fps),
            '-c:a', 'aac',
            '-ar', '48000',
            '-ac', '2',
            '-b:a', '192k',
            '-t', dur.toFixed(3),
            segPath,
          ],
          { maxBuffer: 16 * 1024 * 1024 }
        );
        segPaths.push(segPath);
        segDurations.push(dur);
      } else {
        const info = await probeMediaBasic(resolved.localPath);
        const rawStart = Math.max(0, Number(clip.trimStart) || 0);
        const maxSourceEnd =
          Number(clip.trimEnd) > rawStart ? Math.min(info.duration, Number(clip.trimEnd)) : info.duration;
        let srcSegDur = Math.max(0.35, maxSourceEnd - rawStart);
        if (params.beatIntervalSec > 0) {
          srcSegDur = Math.min(srcSegDur, Math.max(0.4, params.beatIntervalSec * rate));
        }

        const outSegDur = Number((srcSegDur / rate).toFixed(3));
        const clipRatio = info.effW / Math.max(1, info.effH);
        const mismatch = Math.max(clipRatio / targetRatio, targetRatio / clipRatio);

        const videoScaleFilter =
          mismatch <= 1.38
            ? `scale=${targetW}:${targetH}:force_original_aspect_ratio=increase:flags=lanczos,crop=${targetW}:${targetH},setsar=1`
            : `scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2:color=#0b162e,setsar=1`;

        const speedPts = rate !== 1 ? `(${(1 / rate).toFixed(3)})*(PTS-STARTPTS)` : 'PTS-STARTPTS';
        const args: string[] = ['-y', '-v', 'error'];
        if (rawStart > 0.01) args.push('-ss', rawStart.toFixed(3));
        args.push('-t', srcSegDur.toFixed(3), '-i', resolved.localPath);

        if (info.hasAudio) {
          const atempoClause = rate !== 1 ? `,atempo=${rate.toFixed(2)}` : '';
          args.push(
            '-filter_complex',
            `[0:v]setpts=${speedPts},${videoScaleFilter},fps=${fps}[vout];[0:a]asetpts=PTS-STARTPTS${atempoClause},aresample=48000:async=1,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${outSegDur.toFixed(3)},atrim=duration=${outSegDur.toFixed(3)}[aout]`
          );
        } else {
          args.push(
            '-f', 'lavfi',
            '-t', outSegDur.toFixed(3),
            '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
            '-filter_complex',
            `[0:v]setpts=${speedPts},${videoScaleFilter},fps=${fps}[vout];[1:a]asetpts=PTS-STARTPTS[aout]`
          );
        }

        args.push(
          '-map', '[vout]',
          '-map', '[aout]',
          '-video_track_timescale', '90000',
          '-c:v', 'libx264',
          '-profile:v', 'main',
          '-level:v', '4.0',
          '-preset', 'superfast',
          '-crf', '18',
          '-pix_fmt', 'yuv420p',
          '-vsync', 'cfr',
          '-r', String(fps),
          '-c:a', 'aac',
          '-ar', '48000',
          '-ac', '2',
          '-b:a', '192k',
          '-t', outSegDur.toFixed(3),
          segPath
        );

        await execFileAsync('ffmpeg', args, { maxBuffer: 16 * 1024 * 1024 });
        const segProbe = await probeMediaBasic(segPath);
        segPaths.push(segPath);
        segDurations.push(segProbe.duration);
      }
    }

    job.stage = 'Menyatukan klip, transisi & musik...';
    job.percent = 74;

    const combinedBasePath = path.join(tmpDir, 'combined_base.mp4');
    if (segPaths.length === 1) {
      fs.copyFileSync(segPaths[0], combinedBasePath);
    } else if (params.transition === 'none') {
      const concatListPath = path.join(tmpDir, 'concat.txt');
      fs.writeFileSync(
        concatListPath,
        segPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n')
      );
      await execFileAsync(
        'ffmpeg',
        [
          '-y', '-v', 'error',
          '-f', 'concat', '-safe', '0', '-i', concatListPath,
          '-c', 'copy', '-movflags', '+faststart', combinedBasePath,
        ],
        { maxBuffer: 16 * 1024 * 1024 }
      );
    } else {
      const transDur = 0.35;
      let curPaths = segPaths;
      let curDurs = segDurations;
      let round = 0;
      while (curPaths.length > 1) {
        round += 1;
        const nextPaths: string[] = [];
        const nextDurs: number[] = [];
        const batchSize = 4;
        for (let b = 0; b < curPaths.length; b += batchSize) {
          const slicePaths = curPaths.slice(b, b + batchSize);
          const sliceDurs = curDurs.slice(b, b + batchSize);
          const isFinal = curPaths.length <= batchSize && b === 0;
          const outB = isFinal ? combinedBasePath : path.join(tmpDir, `stage_${round}_${b}.mp4`);
          const dur = await mergeBatchSegments(slicePaths, sliceDurs, params.transition, transDur, fps, outB);
          nextPaths.push(outB);
          nextDurs.push(dur);
        }
        curPaths = nextPaths;
        curDurs = nextDurs;
      }
    }

    job.stage = 'Menerapkan filter kecantikan, teks & sinkron audio...';
    job.percent = 88;

    const finalFilename = `template-${crypto.randomUUID()}.mp4`;
    const finalPath = path.join(params.uploadDir, finalFilename);

    const mixed = await mixVideoAndAudioTrack({
      videoPath: combinedBasePath,
      outputPath: finalPath,
      musicPath: params.musicPath,
      volumeOriginal: params.volumeOriginal,
      volumeMusic: params.volumeMusic,
      filterPreset: params.filterPreset,
      textOverlay: params.textOverlay,
    });

    job.stage = 'Video template siap diputar!';
    job.percent = 100;
    job.videoUrl = `/uploads/${finalFilename}`;
    job.durationSeconds = mixed.durationSeconds;
    job.width = mixed.width;
    job.height = mixed.height;
    job.status = 'done';
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
    for (const p of sourceCleanupPaths) {
      try {
        if (fs.existsSync(p)) fs.unlinkSync(p);
      } catch {
        /* ignore */
      }
    }
  }
}

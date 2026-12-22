import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export type MergeTransitionType = 'none' | 'fade' | 'dissolve' | 'slide';

export interface MergeClipInput {
  videoUrl: string;
  trimStart: number;
  trimEnd: number;
  keepSource?: boolean;
}

export interface MergeJobState {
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

const mergeJobs = new Map<string, MergeJobState>();

// Cleanup old finished jobs after 30 minutes
setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [id, job] of mergeJobs.entries()) {
    if (job.createdAt < cutoff) mergeJobs.delete(id);
  }
}, 5 * 60 * 1000).unref();

export function getMergeJob(jobId: string): MergeJobState | undefined {
  return mergeJobs.get(jobId);
}

interface ProbedClip {
  index: number;
  sourcePath: string;
  effW: number;
  effH: number;
  duration: number;
  trimStart: number;
  trimEnd: number;
  segDur: number;
  hasAudio: boolean;
}

async function probeVideoFile(filePath: string) {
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
  if (!vStream) {
    throw new Error('Salah satu file tidak memiliki stream video yang valid.');
  }

  const rawW = Number(vStream.width) || 720;
  const rawH = Number(vStream.height) || 1280;
  const sideDataList = Array.isArray(vStream.side_data_list)
    ? (vStream.side_data_list as Array<Record<string, unknown>>)
    : [];
  const sideRot = Number(sideDataList.find((sd) => sd.rotation !== undefined)?.rotation || 0);
  const tagRot = Number((vStream.tags as Record<string, unknown> | undefined)?.rotate || 0);
  const absRot = Math.abs(Math.round(sideRot || tagRot)) % 360;
  const isSwapped = absRot === 90 || absRot === 270;

  const effW = Math.max(2, Math.floor((isSwapped ? rawH : rawW) / 2) * 2);
  const effH = Math.max(2, Math.floor((isSwapped ? rawW : rawH) / 2) * 2);
  const duration = Math.max(
    0.4,
    Number(probe.format?.duration || vStream.duration || 5)
  );

  return {
    effW,
    effH,
    duration,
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

async function mergeBatchWithTransitions(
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
  const ffmpegInputs: string[] = [];
  for (const p of segPaths) {
    ffmpegInputs.push('-i', p);
  }

  const vFilters: string[] = [];
  const aFilters: string[] = [];

  for (let i = 0; i < segPaths.length; i++) {
    vFilters.push(`[${i}:v]setpts=PTS-STARTPTS,fps=${fps},format=yuv420p[v_in_${i}]`);
    aFilters.push(`[${i}:a]asetpts=PTS-STARTPTS[a_in_${i}]`);
  }

  let curV = 'v_in_0';
  let curA = 'a_in_0';
  let curDuration = segDurations[0];

  for (let i = 1; i < segPaths.length; i++) {
    const d = Math.min(transDur, Math.max(0.15, Math.min(curDuration, segDurations[i]) * 0.35));
    const offset = Math.max(0.05, Number((curDuration - d).toFixed(3)));
    const nextV = i === segPaths.length - 1 ? 'v_out' : `v_mix_${i}`;
    const nextA = i === segPaths.length - 1 ? 'a_out' : `a_mix_${i}`;

    vFilters.push(
      `[${curV}][v_in_${i}]xfade=transition=${xfadeName}:duration=${d.toFixed(3)}:offset=${offset}[${nextV}]`
    );
    aFilters.push(
      `[${curA}][a_in_${i}]acrossfade=d=${d.toFixed(3)}:c1=tri:c2=tri[${nextA}]`
    );

    curV = nextV;
    curA = nextA;
    curDuration = Math.max(0.3, curDuration + segDurations[i] - d);
  }

  const filterComplex = [...vFilters, ...aFilters].join(';');
  await execFileAsync(
    'ffmpeg',
    [
      '-y', '-v', 'error',
      ...ffmpegInputs,
      '-filter_complex', filterComplex,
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

  const probe = await probeVideoFile(outPath);
  return probe.duration;
}

export function startStagedVideoMergeJob(params: {
  userId: string;
  uploadDir: string;
  clips: MergeClipInput[];
  transition: MergeTransitionType;
  cleanupSources?: boolean;
}): MergeJobState {
  const jobId = crypto.randomUUID();
  const job: MergeJobState = {
    jobId,
    userId: params.userId,
    status: 'processing',
    stage: 'Memeriksa metadata seluruh video...',
    currentClip: 0,
    totalClips: params.clips.length,
    percent: 4,
    createdAt: Date.now(),
  };
  mergeJobs.set(jobId, job);

  void runMergePipeline(job, params).catch((err) => {
    job.status = 'error';
    job.error = (err as Error).message || 'Gagal menggabungkan video.';
    job.stage = 'Penggabungan gagal';
  });

  return job;
}

async function runMergePipeline(
  job: MergeJobState,
  params: {
    userId: string;
    uploadDir: string;
    clips: MergeClipInput[];
    transition: MergeTransitionType;
    cleanupSources?: boolean;
  }
): Promise<void> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `jivlaw-merge-${job.jobId}-`));
  const sourcePathsToCleanup: string[] = [];

  try {
    // Stage 1: Resolve & probe clips one by one (supports /uploads/, /media/, or https:// remote storage)
    const probedClips: ProbedClip[] = [];
    const publicRoot = path.resolve(process.cwd(), 'public');
    for (let i = 0; i < params.clips.length; i++) {
      const c = params.clips[i];
      let resolved = '';
      if (c.videoUrl.startsWith('/uploads/')) {
        const rel = c.videoUrl.slice('/uploads/'.length);
        const candidate = path.resolve(params.uploadDir, rel);
        if (!candidate.startsWith(params.uploadDir + path.sep) || !fs.existsSync(candidate)) {
          throw new Error(`File video klip ke-${i + 1} tidak ditemukan di server.`);
        }
        resolved = candidate;
        if (params.cleanupSources && !c.keepSource) {
          sourcePathsToCleanup.push(resolved);
        }
      } else if (c.videoUrl.startsWith('/')) {
        const candidate = path.resolve(publicRoot, c.videoUrl.replace(/^\/+/, ''));
        if (!candidate.startsWith(publicRoot + path.sep) || !fs.existsSync(candidate)) {
          throw new Error(`File video sumber ke-${i + 1} tidak ditemukan.`);
        }
        resolved = candidate;
      } else if (c.videoUrl.startsWith('https://')) {
        const remoteRes = await fetch(c.videoUrl);
        if (!remoteRes.ok) {
          throw new Error(`Gagal mengunduh klip sumber ke-${i + 1}.`);
        }
        const buf = Buffer.from(await remoteRes.arrayBuffer());
        if (buf.byteLength === 0) {
          throw new Error(`File klip sumber ke-${i + 1} kosong.`);
        }
        resolved = path.join(tmpDir, `remote_src_${i}.mp4`);
        fs.writeFileSync(resolved, buf);
      } else {
        throw new Error('Semua klip harus memiliki URL video yang valid sebelum digabungkan.');
      }

      const info = await probeVideoFile(resolved);
      const rawStart = Math.max(0, Number(c.trimStart) || 0);
      const rawEnd =
        Number(c.trimEnd) > 0 ? Math.min(info.duration, Number(c.trimEnd)) : info.duration;
      const trimStart = Math.min(rawStart, Math.max(0, info.duration - 0.35));
      const trimEnd = Math.max(trimStart + 0.3, rawEnd);
      const segDur = Number((trimEnd - trimStart).toFixed(3));

      probedClips.push({
        index: i,
        sourcePath: resolved,
        effW: info.effW,
        effH: info.effH,
        duration: info.duration,
        trimStart,
        trimEnd,
        segDur,
        hasAudio: info.hasAudio,
      });
    }

    // Determine target 9:16 vertical resolution preserving maximum clarity without wasteful upscaling
    const highResClip = probedClips.some((p) => Math.max(p.effW, p.effH) >= 1600);
    const targetW = highResClip ? 1080 : 720;
    const targetH = highResClip ? 1920 : 1280;
    const targetRatio = targetW / targetH; // 9:16 = 0.5625
    const fps = 30;

    // Stage 2: Staged normalization 1 clip at a time (constant O(1) RAM)
    const segPaths: string[] = [];
    const segDurations: number[] = [];

    for (let i = 0; i < probedClips.length; i++) {
      const clip = probedClips[i];
      job.currentClip = i + 1;
      job.stage = `Memproses klip ${i + 1} dari ${probedClips.length}...`;
      job.percent = Math.min(72, Math.round(8 + ((i + 0.5) / probedClips.length) * 64));

      const segPath = path.join(tmpDir, `seg_${String(i).padStart(3, '0')}.mp4`);
      const clipRatio = clip.effW / Math.max(1, clip.effH);
      const zoomFactor = Math.max(clipRatio / targetRatio, targetRatio / clipRatio);

      // Fit 9:16 fullscreen cleanly:
      // - Vertical clips close to 9:16 fill 100%x100% edge-to-edge without noticeable zoom
      // - Wider/landscape clips stay intact in natural orientation (NO forced zoom, NO blur bars)
      const videoScaleFilter =
        zoomFactor <= 1.25
          ? `scale=${targetW}:${targetH}:force_original_aspect_ratio=increase,crop=${targetW}:${targetH},setsar=1`
          : `scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2:color=#0b162e,setsar=1`;

      const args: string[] = ['-y', '-v', 'error'];
      if (clip.trimStart > 0.01) {
        args.push('-ss', clip.trimStart.toFixed(3));
      }
      args.push('-t', clip.segDur.toFixed(3), '-i', clip.sourcePath);

      if (clip.hasAudio) {
        args.push(
          '-filter_complex',
          `[0:v]setpts=PTS-STARTPTS,${videoScaleFilter},fps=${fps}[vout];[0:a]aresample=48000:async=1,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asetpts=PTS-STARTPTS[aout]`
        );
      } else {
        args.push(
          '-f', 'lavfi',
          '-t', clip.segDur.toFixed(3),
          '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
          '-filter_complex',
          `[0:v]setpts=PTS-STARTPTS,${videoScaleFilter},fps=${fps}[vout];[1:a]asetpts=PTS-STARTPTS[aout]`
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
        '-shortest',
        segPath
      );

      await execFileAsync('ffmpeg', args, { maxBuffer: 16 * 1024 * 1024 });
      const segProbe = await probeVideoFile(segPath);
      segPaths.push(segPath);
      segDurations.push(segProbe.duration);
    }

    // Stage 3: Combine normalized segments (lossless concat when 'none', or staged batch xfade/acrossfade)
    job.stage =
      params.transition === 'none'
        ? 'Menyatukan seluruh video & audio...'
        : 'Menerapkan transisi halus & menyatukan audio...';
    job.percent = 80;

    const finalFilename = `merged-${crypto.randomUUID()}.mp4`;
    const finalPath = path.join(params.uploadDir, finalFilename);

    if (params.transition === 'none') {
      const concatListPath = path.join(tmpDir, 'concat.txt');
      const lines = segPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`);
      fs.writeFileSync(concatListPath, lines.join('\n'));
      await execFileAsync(
        'ffmpeg',
        [
          '-y', '-v', 'error',
          '-f', 'concat',
          '-safe', '0',
          '-i', concatListPath,
          '-c', 'copy',
          '-movflags', '+faststart',
          finalPath,
        ],
        { maxBuffer: 16 * 1024 * 1024 }
      );
    } else {
      // Staged batch transition merge (max 4 decoders at once -> keeps RAM flat even for 20 clips)
      const transDur = 0.4;
      let currentPaths = segPaths;
      let currentDurs = segDurations;
      let stageRound = 0;

      while (currentPaths.length > 1) {
        stageRound += 1;
        const nextPaths: string[] = [];
        const nextDurs: number[] = [];
        const batchSize = 4;

        for (let b = 0; b < currentPaths.length; b += batchSize) {
          const slicePaths = currentPaths.slice(b, b + batchSize);
          const sliceDurs = currentDurs.slice(b, b + batchSize);
          const isFinalSinglePass = currentPaths.length <= batchSize && b === 0;
          const batchOut = isFinalSinglePass
            ? finalPath
            : path.join(tmpDir, `stage_${stageRound}_batch_${b}.mp4`);

          const mergedDur = await mergeBatchWithTransitions(
            slicePaths,
            sliceDurs,
            params.transition,
            transDur,
            fps,
            batchOut
          );
          nextPaths.push(batchOut);
          nextDurs.push(mergedDur);
        }

        currentPaths = nextPaths;
        currentDurs = nextDurs;
        job.percent = Math.min(95, job.percent + 7);
      }
    }

    const finalProbe = await probeVideoFile(finalPath);
    job.stage = 'Video gabungan siap diputar & diposting!';
    job.percent = 100;
    job.videoUrl = `/uploads/${finalFilename}`;
    job.durationSeconds = Number(finalProbe.duration.toFixed(2));
    job.width = finalProbe.effW;
    job.height = finalProbe.effH;
    job.status = 'done';
  } finally {
    // Cleanup temporary normalized segments and uploaded source clips
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
    for (const srcPath of sourcePathsToCleanup) {
      try {
        if (fs.existsSync(srcPath)) fs.unlinkSync(srcPath);
      } catch {
        /* ignore */
      }
    }
  }
}

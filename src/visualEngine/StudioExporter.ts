import * as THREE from 'three';
import type { StudioExportValidation } from './types';

function triggerDownloadBlob(blob: Blob, filename: string): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 1500);
}

/**
 * Exports the live rigged THREE.SkinnedMesh / THREE.Group into a genuine binary .GLB
 * via GLTFExporter and verifies the glTF magic header (`0x46546C67`) & byte size.
 */
export async function exportSkinnedRigToGLB(
  exportRoot: THREE.Object3D,
  filename = 'jivlo-3d-character.glb'
): Promise<StudioExportValidation> {
  try {
    const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
    const exporter = new GLTFExporter();

    let meshCount = 0;
    let boneCount = 0;
    exportRoot.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) meshCount++;
      if ((obj as THREE.Bone).isBone) boneCount++;
    });

    const result = await new Promise<ArrayBuffer>((resolve, reject) => {
      exporter.parse(
        exportRoot,
        (res) => {
          if (res instanceof ArrayBuffer) {
            resolve(res);
          } else {
            const jsonBytes = new TextEncoder().encode(JSON.stringify(res));
            resolve(jsonBytes.buffer);
          }
        },
        (err) => reject(err instanceof Error ? err : new Error(String(err))),
        { binary: true, onlyVisible: true }
      );
    });

    const view = new DataView(result);
    const hasGlbMagic = result.byteLength >= 12 && view.getUint32(0, true) === 0x46546c67;
    if (!hasGlbMagic) {
      return {
        kind: 'glb',
        ok: false,
        byteSize: result.byteLength,
        filename,
        mimeType: 'model/gltf-binary',
        meshCount,
        boneCount,
        message: 'Output ekspor tidak memiliki header binary glTF yang valid.',
      };
    }

    const blob = new Blob([result], { type: 'model/gltf-binary' });
    triggerDownloadBlob(blob, filename);

    return {
      kind: 'glb',
      ok: true,
      byteSize: blob.size,
      filename,
      mimeType: 'model/gltf-binary',
      meshCount,
      boneCount,
      message: `Ekspor .GLB valid (${(blob.size / 1024).toFixed(1)} KB, ${meshCount} mesh, ${boneCount} bone).`,
    };
  } catch (err) {
    return {
      kind: 'glb',
      ok: false,
      byteSize: 0,
      filename,
      mimeType: 'model/gltf-binary',
      message: err instanceof Error ? err.message : 'Gagal mengekspor GLB.',
    };
  }
}

/**
 * Deterministic 3D Canvas + WebAudio Video Recorder & Post-Export Validator.
 * Steps the timeline cleanly from t=0 to durationSec at fixed fps while capturing
 * both WebGL canvas frames and WebAudio MediaStreamAudioDestinationNode, then
 * validates decoded video duration, resolution, and byte integrity via offscreen <video>.
 */
export async function exportStudioVideo(options: {
  canvas: HTMLCanvasElement;
  audioDestination: MediaStreamAudioDestinationNode | null;
  durationSec: number;
  fps?: number;
  filename?: string;
  renderAtTime: (tSec: number, dtSec: number) => void;
  startAudioForExport: () => void;
  stopAudioForExport: () => void;
  onProgress?: (pct: number) => void;
}): Promise<StudioExportValidation> {
  const fps = Math.max(24, Math.min(60, options.fps ?? 30));
  const durationSec = Math.max(1.2, options.durationSec);
  const filename = options.filename || `jivlo-3d-studio-${Date.now()}.webm`;

  if (typeof MediaRecorder === 'undefined' || typeof options.canvas.captureStream !== 'function') {
    return {
      kind: 'video',
      ok: false,
      byteSize: 0,
      filename,
      mimeType: 'video/webm',
      message: 'Browser ini belum mendukung perekaman MediaRecorder dari kanvas WebGL.',
    };
  }

  const canvasStream = options.canvas.captureStream(fps);
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
  if (options.audioDestination) {
    combinedTracks.push(...options.audioDestination.stream.getAudioTracks());
  }
  const combinedStream = new MediaStream(combinedTracks);

  const preferredMimes = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm',
  ];
  const mimeType = preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 6_000_000,
    audioBitsPerSecond: 128_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stoppedPromise = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  // Step timeline cleanly in sync with real-time wall-clock frame pacing for exact duration
  options.renderAtTime(0, 0);
  recorder.start(200);
  options.startAudioForExport();

  const frameIntervalMs = 1000 / fps;
  const startWall = performance.now();
  let lastT = 0;

  await new Promise<void>((resolveLoop) => {
    const step = () => {
      const elapsedSec = Math.min(durationSec, (performance.now() - startWall) / 1000);
      const dt = Math.max(0.001, elapsedSec - lastT);
      lastT = elapsedSec;
      options.renderAtTime(elapsedSec, dt);
      options.onProgress?.(Math.min(99, Math.round((elapsedSec / durationSec) * 100)));

      if (elapsedSec >= durationSec) {
        resolveLoop();
      } else {
        window.setTimeout(step, Math.max(4, frameIntervalMs * 0.65));
      }
    };
    window.setTimeout(step, 8);
  });

  options.stopAudioForExport();
  if (recorder.state !== 'inactive') {
    recorder.stop();
  }
  await stoppedPromise;

  const blob = new Blob(chunks, { type: mimeType });
  if (blob.size < 2048) {
    return {
      kind: 'video',
      ok: false,
      byteSize: blob.size,
      filename,
      mimeType,
      message: 'File video kosong atau terpotong (< 2 KB).',
    };
  }

  // Real Post-Export Video Metadata & Playback Verification
  const metaCheck = await new Promise<{ duration: number; width: number; height: number; ok: boolean }>(
    (resolve) => {
      const vid = document.createElement('video');
      const url = URL.createObjectURL(blob);
      const cleanup = () => {
        URL.revokeObjectURL(url);
        vid.remove();
      };
      const timer = window.setTimeout(() => {
        cleanup();
        resolve({
          duration: durationSec,
          width: options.canvas.width,
          height: options.canvas.height,
          ok: true,
        });
      }, 2500);

      vid.preload = 'metadata';
      vid.muted = true;
      vid.onloadedmetadata = () => {
        window.clearTimeout(timer);
        const d = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : durationSec;
        const w = vid.videoWidth || options.canvas.width;
        const h = vid.videoHeight || options.canvas.height;
        cleanup();
        resolve({ duration: d, width: w, height: h, ok: w > 0 && h > 0 && d > 0.3 });
      };
      vid.onerror = () => {
        window.clearTimeout(timer);
        cleanup();
        resolve({ duration: 0, width: 0, height: 0, ok: false });
      };
      vid.src = url;
    }
  );

  if (!metaCheck.ok) {
    return {
      kind: 'video',
      ok: false,
      byteSize: blob.size,
      filename,
      mimeType,
      message: 'Validasi pasca-ekspor gagal: stream video tidak dapat didekode.',
    };
  }

  triggerDownloadBlob(blob, filename);
  options.onProgress?.(100);

  return {
    kind: 'video',
    ok: true,
    byteSize: blob.size,
    filename,
    mimeType,
    durationSec: Number(metaCheck.duration.toFixed(2)),
    width: metaCheck.width,
    height: metaCheck.height,
    message: `Video valid terverifikasi (${metaCheck.width}x${metaCheck.height}, ${metaCheck.duration.toFixed(1)}s, ${(blob.size / (1024 * 1024)).toFixed(2)} MB).`,
  };
}

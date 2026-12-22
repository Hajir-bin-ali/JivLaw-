import { apiFetch, getAuthToken } from '../lib/api';

export const MAX_SINGLE_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB

export const UNIVERSAL_VIDEO_ACCEPT =
  'video/*,.mp4,.mov,.webm,.m4v,.3gp,.3gpp,.mkv,.avi,.flv,.mpeg,.mpg,.ts,.mts';

const VIDEO_EXT_SET = new Set([
  'mp4',
  'mov',
  'webm',
  'm4v',
  '3gp',
  '3gpp',
  'mkv',
  'avi',
  'flv',
  'mpeg',
  'mpg',
  'ts',
  'mts',
  'ogv',
]);

export function extractFileExtension(fileName?: string, mimeType?: string): string {
  const cleanName = (fileName || '').split('?')[0].trim();
  const dotIdx = cleanName.lastIndexOf('.');
  if (dotIdx !== -1) {
    const ext = cleanName.slice(dotIdx + 1).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (ext && VIDEO_EXT_SET.has(ext)) return ext;
  }
  const lowerMime = (mimeType || '').toLowerCase();
  if (lowerMime.includes('webm')) return 'webm';
  if (lowerMime.includes('quicktime')) return 'mov';
  if (lowerMime.includes('matroska')) return 'mkv';
  if (lowerMime.includes('3gpp')) return '3gp';
  if (lowerMime.includes('x-m4v')) return 'm4v';
  return 'mp4';
}

export function inferVideoMimeType(fileName?: string, rawMime?: string): string {
  const clean = (rawMime || '').split(';')[0].trim().toLowerCase();
  if (clean.startsWith('video/') && clean !== 'video/*') return clean;
  const ext = extractFileExtension(fileName, clean);
  switch (ext) {
    case 'webm':
      return 'video/webm';
    case 'mov':
      return 'video/quicktime';
    case 'mkv':
      return 'video/x-matroska';
    case '3gp':
    case '3gpp':
      return 'video/3gpp';
    case 'm4v':
      return 'video/x-m4v';
    case 'avi':
      return 'video/x-msvideo';
    default:
      return 'video/mp4';
  }
}

export function isSupportedVideoFile(file: File): boolean {
  if (!file || file.size <= 0) return false;
  const lowerMime = (file.type || '').toLowerCase();
  if (lowerMime.startsWith('video/')) return true;
  const dotIdx = file.name.lastIndexOf('.');
  if (dotIdx !== -1) {
    const ext = file.name.slice(dotIdx + 1).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (VIDEO_EXT_SET.has(ext)) return true;
  }
  return false;
}

export interface ProbedVideoMetadata {
  durationSeconds: number;
  width: number;
  height: number;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
  thumbnailDataUrl: string;
}

export async function probeVideoFileMetadata(
  blob: Blob,
  fallbackFileName?: string
): Promise<ProbedVideoMetadata> {
  const fileName =
    fallbackFileName ||
    (blob instanceof File && blob.name ? blob.name : '') ||
    `jivlaw-video-${Date.now()}.${extractFileExtension(undefined, blob.type)}`;
  const mimeType = inferVideoMimeType(fileName, blob.type);
  const sizeBytes = blob.size;

  const objectUrl = URL.createObjectURL(blob);
  const vid = document.createElement('video');
  vid.muted = true;
  vid.playsInline = true;
  vid.preload = 'metadata';
  vid.src = objectUrl;

  let durationSeconds = 15;
  let width = 720;
  let height = 1280;
  let thumbnailDataUrl = '';

  try {
    const loaded = await new Promise<boolean>((resolve) => {
      const timeout = window.setTimeout(() => resolve(false), 6000);
      vid.onloadeddata = () => {
        window.clearTimeout(timeout);
        resolve(true);
      };
      vid.onloadedmetadata = () => {
        if (Number.isFinite(vid.duration) && vid.duration > 0) {
          durationSeconds = Math.max(1, Math.round(vid.duration));
        }
        if (vid.videoWidth > 0 && vid.videoHeight > 0) {
          width = vid.videoWidth;
          height = vid.videoHeight;
        }
      };
      vid.onerror = () => {
        window.clearTimeout(timeout);
        resolve(false);
      };
    });

    if (loaded) {
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        durationSeconds = Math.max(1, Math.round(vid.duration));
      }
      if (vid.videoWidth > 0 && vid.videoHeight > 0) {
        width = vid.videoWidth;
        height = vid.videoHeight;
      }

      const seekTarget = Math.min(0.4, Math.max(0.05, durationSeconds * 0.1));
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

      const targetW = 360;
      const targetH = Math.max(200, Math.round((height / Math.max(1, width)) * targetW));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = Math.min(640, targetH);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0B162C';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const scale = Math.min(canvas.width / width, canvas.height / height);
        const dw = width * scale;
        const dh = height * scale;
        ctx.drawImage(vid, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
        thumbnailDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      }
    }
  } finally {
    vid.removeAttribute('src');
    vid.load();
    URL.revokeObjectURL(objectUrl);
  }

  return {
    durationSeconds,
    width,
    height,
    mimeType,
    fileName,
    sizeBytes,
    thumbnailDataUrl,
  };
}

export async function resolveUploadableBlob(
  blob?: Blob | null,
  fallbackUrl?: string | null
): Promise<Blob | null> {
  if (blob && blob.size > 0) {
    return blob;
  }
  if (fallbackUrl && fallbackUrl.startsWith('blob:')) {
    const res = await fetch(fallbackUrl);
    if (res.ok) {
      const recovered = await res.blob();
      if (recovered && recovered.size > 0) {
        return recovered;
      }
    }
  }
  return null;
}

export async function uploadThumbnailDataUrl(dataUrl: string): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  const uploaded = await apiFetch<{ url: string }>('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ dataUrl, kind: 'thumbnail' }),
  });
  return uploaded.url;
}

export interface ResumableUploadResult {
  url: string;
  coverUrl?: string;
  sizeBytes: number;
  durationSeconds?: number;
  width?: number;
  height?: number;
  mime: string;
  fileName: string;
  transcoded?: boolean;
}

interface UploadChunkOptions {
  blob: Blob;
  fileName?: string;
  mimeType?: string;
  onProgress?: (percent: number, detail?: { uploadedBytes: number; totalBytes: number }) => void;
  chunkSizeBytes?: number;
}

function sendChunkWithXhr(
  uploadUrl: string,
  chunk: Blob,
  token: string | null,
  onChunkProgress: (loadedInChunk: number) => void
): Promise<{ receivedBytes: number }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl, true);
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        onChunkProgress(ev.loaded);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const json = JSON.parse(xhr.responseText || '{}');
          resolve({ receivedBytes: Number(json.receivedBytes || chunk.size) });
        } catch {
          resolve({ receivedBytes: chunk.size });
        }
      } else {
        let errMsg = `Gagal mengunggah potongan video (${xhr.status}).`;
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (parsed?.error) errMsg = parsed.error;
        } catch {
          /* ignore */
        }
        reject(new Error(errMsg));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Koneksi terputus saat mengunggah potongan video.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('Waktu unggah habis. Memeriksa koneksi dan mencoba ulang...'));
    };

    xhr.timeout = 120_000;
    xhr.send(chunk);
  });
}

export async function uploadVideoResumable({
  blob,
  fileName,
  mimeType,
  onProgress,
  chunkSizeBytes = 4 * 1024 * 1024,
}: UploadChunkOptions): Promise<ResumableUploadResult> {
  if (!blob || blob.size <= 0) {
    throw new Error('File video kosong atau tidak terbaca.');
  }
  if (blob.size > MAX_SINGLE_VIDEO_BYTES) {
    throw new Error('Ukuran video melebihi batas maksimum 250 MB.');
  }

  const resolvedName =
    fileName ||
    (blob instanceof File && blob.name ? blob.name : '') ||
    `jivlaw-upload-${Date.now()}.${extractFileExtension(undefined, mimeType || blob.type)}`;
  const resolvedMime = inferVideoMimeType(resolvedName, mimeType || blob.type);
  const totalBytes = blob.size;
  const token = getAuthToken();

  onProgress?.(2, { uploadedBytes: 0, totalBytes });

  const initRes = await apiFetch<{ uploadId: string; chunkSizeBytes?: number }>(
    '/api/upload-chunked/init',
    {
      method: 'POST',
      body: JSON.stringify({
        fileName: resolvedName,
        mimeType: resolvedMime,
        totalBytes,
      }),
    }
  );

  const effectiveChunkSize = Math.max(
    1024 * 1024,
    Math.min(8 * 1024 * 1024, initRes.chunkSizeBytes || chunkSizeBytes)
  );
  let offset = 0;

  while (offset < totalBytes) {
    const end = Math.min(totalBytes, offset + effectiveChunkSize);
    const slice = blob.slice(offset, end);
    const chunkUrl = `/api/upload-chunked/${encodeURIComponent(initRes.uploadId)}?offset=${offset}`;

    let uploaded = false;
    let lastErr: Error | null = null;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        await sendChunkWithXhr(chunkUrl, slice, token, (loadedInChunk) => {
          const uploadedBytes = Math.min(totalBytes, offset + loadedInChunk);
          const pct = Math.min(92, Math.max(2, Math.round((uploadedBytes / totalBytes) * 90) + 2));
          onProgress?.(pct, { uploadedBytes, totalBytes });
        });
        uploaded = true;
        break;
      } catch (err) {
        lastErr = err as Error;
        if (attempt < 3) {
          await new Promise((r) => window.setTimeout(r, attempt * 800));
        }
      }
    }

    if (!uploaded) {
      throw lastErr || new Error('Gagal mengunggah file video ke server.');
    }

    offset = end;
    const pct = Math.min(92, Math.max(2, Math.round((offset / totalBytes) * 90) + 2));
    onProgress?.(pct, { uploadedBytes: offset, totalBytes });
  }

  onProgress?.(95, { uploadedBytes: totalBytes, totalBytes });

  const completed = await apiFetch<ResumableUploadResult>(
    `/api/upload-chunked/${encodeURIComponent(initRes.uploadId)}/complete`,
    {
      method: 'POST',
      body: JSON.stringify({
        fileName: resolvedName,
        mimeType: resolvedMime,
      }),
    }
  );

  onProgress?.(100, { uploadedBytes: totalBytes, totalBytes });
  return completed;
}

export async function verifyPlayableVideoUrl(videoUrl: string): Promise<boolean> {
  if (!videoUrl || videoUrl.startsWith('blob:') || videoUrl.startsWith('data:')) {
    return false;
  }
  try {
    const headRes = await fetch(videoUrl, { method: 'HEAD' });
    if (headRes.ok) return true;
  } catch {
    /* fallback to ranged GET */
  }
  try {
    const rangeRes = await fetch(videoUrl, {
      method: 'GET',
      headers: { Range: 'bytes=0-1' },
    });
    return rangeRes.ok || rangeRes.status === 206;
  } catch {
    return false;
  }
}

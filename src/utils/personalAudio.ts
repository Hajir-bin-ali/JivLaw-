import type { PersonalAudioFormat, PersonalAudioTrack } from '../types/jivlaw';

export const SUPPORTED_PERSONAL_AUDIO_ACCEPT =
  '.mp3,.wav,.aac,.m4a,.ogg,.opus,.flac,.amr,.3ga,.weba,audio/*,audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/wave,audio/aac,audio/aacp,audio/x-aac,audio/mp4,audio/x-m4a,audio/m4a,audio/ogg,audio/opus,audio/flac,audio/amr,audio/webm,application/ogg';

export const MAX_PERSONAL_AUDIO_BYTES = 50 * 1024 * 1024; // 50 MB

const DB_NAME = 'jivlaw_personal_audio_db';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';

export function formatAudioClock(seconds: number): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatAudioSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function detectPersonalAudioFormat(file: File): PersonalAudioFormat | null {
  const name = (file.name || '').toLowerCase().trim();
  const mime = (file.type || '').toLowerCase().trim();

  if (name.endsWith('.mp3') || mime === 'audio/mpeg' || mime === 'audio/mp3') {
    return 'MP3';
  }
  if (
    name.endsWith('.wav') ||
    mime === 'audio/wav' ||
    mime === 'audio/x-wav' ||
    mime === 'audio/wave' ||
    mime === 'audio/vnd.wave'
  ) {
    return 'WAV';
  }
  if (
    name.endsWith('.aac') ||
    mime === 'audio/aac' ||
    mime === 'audio/aacp' ||
    mime === 'audio/x-aac' ||
    mime === 'audio/x-hx-aac-adts'
  ) {
    return 'AAC';
  }
  if (
    name.endsWith('.m4a') ||
    mime === 'audio/mp4' ||
    mime === 'audio/x-m4a' ||
    mime === 'audio/m4a' ||
    mime === 'audio/mp4a-latm'
  ) {
    return 'M4A';
  }
  if (name.endsWith('.opus') || mime === 'audio/opus') {
    return 'OPUS';
  }
  if (
    name.endsWith('.ogg') ||
    name.endsWith('.oga') ||
    mime === 'audio/ogg' ||
    mime === 'application/ogg'
  ) {
    return 'OGG';
  }
  if (name.endsWith('.flac') || mime === 'audio/flac' || mime === 'audio/x-flac') {
    return 'FLAC';
  }
  if (
    name.endsWith('.amr') ||
    name.endsWith('.3ga') ||
    mime === 'audio/amr' ||
    mime === 'audio/amr-wb' ||
    mime === 'audio/3gpp' ||
    mime === 'audio/3gpp2'
  ) {
    return 'AMR';
  }
  if (name.endsWith('.weba') || mime === 'audio/webm' || mime.startsWith('audio/')) {
    return 'AUDIO';
  }

  return null;
}

export async function probeAudioDurationSeconds(file: Blob): Promise<number> {
  const url = URL.createObjectURL(file);
  try {
    const elDur = await new Promise<number>((resolve) => {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      let done = false;
      const finish = (val: number) => {
        if (done) return;
        done = true;
        audio.removeAttribute('src');
        audio.load();
        resolve(val);
      };
      const timer = window.setTimeout(() => finish(0), 4500);
      audio.addEventListener(
        'loadedmetadata',
        () => {
          window.clearTimeout(timer);
          const d = audio.duration;
          finish(Number.isFinite(d) && d > 0 ? d : 0);
        },
        { once: true }
      );
      audio.addEventListener(
        'error',
        () => {
          window.clearTimeout(timer);
          finish(0);
        },
        { once: true }
      );
      audio.src = url;
    });

    if (elDur > 0.1) {
      return Number(elDur.toFixed(1));
    }

    // Fallback: Web Audio decodeAudioData (handles VBR MP3 / iOS Safari / Android OGG cleanly)
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && file.size <= 30 * 1024 * 1024) {
      const ctx = new AudioCtx();
      try {
        const arr = await file.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        if (Number.isFinite(decoded.duration) && decoded.duration > 0) {
          return Number(decoded.duration.toFixed(1));
        }
      } catch {
        // Ignore decode failure if browser lacks codec in WebAudio
      } finally {
        void ctx.close().catch(() => undefined);
      }
    }

    return 15;
  } finally {
    URL.revokeObjectURL(url);
  }
}

interface StoredAudioRecord {
  id: string;
  ownerKey: string;
  fileName: string;
  format: PersonalAudioFormat;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
  createdAt: string;
  blob: Blob;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('ownerKey', 'ownerKey', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open audio DB'));
  });
}

const memoryFallbackTracks = new Map<string, PersonalAudioTrack>();

export async function listPersonalAudioTracks(ownerKey: string): Promise<PersonalAudioTrack[]> {
  try {
    const db = await openAudioDb();
    const records = await new Promise<StoredAudioRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const index = store.index('ownerKey');
      const req = index.getAll(IDBKeyRange.only(ownerKey));
      req.onsuccess = () => resolve((req.result as StoredAudioRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();

    return records
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .map((rec) => ({
        id: rec.id,
        ownerKey: rec.ownerKey,
        fileName: rec.fileName,
        format: rec.format,
        mimeType: rec.mimeType,
        sizeBytes: rec.sizeBytes,
        durationSeconds: rec.durationSeconds,
        createdAt: rec.createdAt,
        blob: rec.blob,
        objectUrl: URL.createObjectURL(rec.blob),
      }));
  } catch {
    return Array.from(memoryFallbackTracks.values())
      .filter((t) => t.ownerKey === ownerKey)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }
}

export async function savePersonalAudioFile(
  file: File,
  ownerKey: string
): Promise<PersonalAudioTrack> {
  const format = detectPersonalAudioFormat(file);
  if (!format) {
    throw new Error('INVALID_AUDIO_FORMAT');
  }
  if (file.size > MAX_PERSONAL_AUDIO_BYTES) {
    throw new Error('AUDIO_TOO_LARGE');
  }

  const durationSeconds = await probeAudioDurationSeconds(file);
  const id = `pa-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const mimeType =
    file.type ||
    (format === 'MP3'
      ? 'audio/mpeg'
      : format === 'WAV'
      ? 'audio/wav'
      : format === 'AAC'
      ? 'audio/aac'
      : format === 'M4A'
      ? 'audio/mp4'
      : format === 'OPUS'
      ? 'audio/opus'
      : format === 'FLAC'
      ? 'audio/flac'
      : format === 'AMR'
      ? 'audio/amr'
      : format === 'AUDIO'
      ? 'audio/webm'
      : 'audio/ogg');

  const record: StoredAudioRecord = {
    id,
    ownerKey,
    fileName: file.name || `audio-${format.toLowerCase()}.${format.toLowerCase()}`,
    format,
    mimeType,
    sizeBytes: file.size,
    durationSeconds,
    createdAt: new Date().toISOString(),
    blob: file,
  };

  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback in-memory when browser private mode restricts IndexedDB
  }

  const track: PersonalAudioTrack = {
    ...record,
    objectUrl: URL.createObjectURL(file),
  };
  memoryFallbackTracks.set(id, track);
  return track;
}

export async function deletePersonalAudioTrack(id: string): Promise<void> {
  memoryFallbackTracks.delete(id);
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

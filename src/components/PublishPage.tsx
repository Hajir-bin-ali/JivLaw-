import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Globe, Lock, Pause, Play, Save, Send } from 'lucide-react';
import { useI18n } from '../i18n';
import { apiFetch, authFetch, parseResponseErrorBody } from '../lib/api';
import {
  deleteSupabaseStorageObjectsClient,
  isSupabaseConfigured,
  syncPostToSupabase,
  uploadMediaToSupabaseStorage,
} from '../lib/supabase';
import { getBeautyFilterCss, getBeautyOverlayTintCss } from '../data/creativeStudio';
import type { DraftVideoPayload, UserProfile, VideoPost } from '../types/jivlaw';
import { audioFormatToExt } from '../utils/clientVideoExport';

interface PublishPageProps {
  draft: DraftVideoPayload;
  editingPost?: VideoPost | null;
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onBack: () => void;
  onPublished: () => void;
}

export const PublishPage: React.FC<PublishPageProps> = ({
  draft,
  editingPost = null,
  currentUser,
  onRequireAuth,
  onBack,
  onPublished,
}) => {
  const { t, translateCategory, translateError } = useI18n();
  const [caption, setCaption] = useState(
    editingPost?.caption ?? draft.collabCaption ?? ''
  );
  const [hashtagInput, setHashtagInput] = useState(
    editingPost && editingPost.hashtags.length > 0
      ? editingPost.hashtags.join(' ')
      : '#JivLaw #Aurora'
  );
  const [category, setCategory] = useState(editingPost?.category ?? 'Hiburan');
  const [audience, setAudience] = useState<'public' | 'private'>(
    editingPost?.audience ?? 'public'
  );
  const [allowComments, setAllowComments] = useState(editingPost?.allowComments ?? true);
  const [allowDuet, setAllowDuet] = useState(editingPost?.allowDuet ?? true);
  const [allowStitch, setAllowStitch] = useState(
    editingPost?.allowStitch ?? editingPost?.allowDuet ?? true
  );
  const [allowDownload, setAllowDownload] = useState(editingPost?.allowDownload ?? true);
  const [allowSoundReuse, setAllowSoundReuse] = useState(
    editingPost?.allowSoundReuse ?? (draft.isPersonalAudio ? false : true)
  );
  const [allowAdAttribution, setAllowAdAttribution] = useState(
    editingPost?.allowAdAttribution ?? false
  );
  const [submitting, setSubmitting] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewFitMode, setPreviewFitMode] = useState<'cover' | 'contain'>('cover');
  const [previewPlaying, setPreviewPlaying] = useState(false);

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const submittingRef = useRef(false);
  const clientUploadIdRef = useRef<string>('');

  const createUploadId = () =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `up-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  useEffect(() => {
    clientUploadIdRef.current = createUploadId();
  }, [draft.videoUrl, draft.sourceVideoUrl, draft.fileName]);

  const fallbackAudioUrl = useMemo(() => {
    if (!draft.soundUrl && draft.personalAudioBlob) {
      return URL.createObjectURL(draft.personalAudioBlob);
    }
    return undefined;
  }, [draft.soundUrl, draft.personalAudioBlob]);

  useEffect(() => {
    return () => {
      if (fallbackAudioUrl) URL.revokeObjectURL(fallbackAudioUrl);
    };
  }, [fallbackAudioUrl]);

  const previewMusicSrc = draft.soundUrl || fallbackAudioUrl;

  const syncPreviewAudio = useCallback(
    (forcePlay = false) => {
      const v = previewVideoRef.current;
      const a = previewAudioRef.current;
      if (!v || !a) return;
      const vStart = draft.trimStart || 0;
      const rel = Math.max(0, v.currentTime - vStart);
      const mVol = draft.volumeMusic ?? 70;
      if (!previewMusicSrc || mVol <= 0) {
        if (!a.paused) a.pause();
        return;
      }
      const mStart = draft.audioTrimStart ?? 0;
      const mEnd = draft.audioTrimEnd || draft.personalAudioDuration || 15;
      const mOffset = draft.audioOffsetSeconds ?? 0;
      const clipDur = Math.max(0.2, mEnd - mStart);
      if (rel < mOffset || rel >= mOffset + clipDur) {
        if (!a.paused) a.pause();
        return;
      }
      const targetAudioTime = Math.max(0, mStart + (rel - mOffset));
      if (Math.abs(a.currentTime - targetAudioTime) > 0.25) {
        try {
          a.currentTime = targetAudioTime;
        } catch {
          /* ignore */
        }
      }
      if (!v.paused && (forcePlay || a.paused)) {
        a.volume = Math.min(1, Math.max(0, mVol / 100));
        a.muted = false;
        void a.play().catch(() => undefined);
      } else if (v.paused && !a.paused) {
        a.pause();
      }
    },
    [
      draft.trimStart,
      draft.volumeMusic,
      draft.audioTrimStart,
      draft.audioTrimEnd,
      draft.personalAudioDuration,
      draft.audioOffsetSeconds,
      previewMusicSrc,
    ]
  );

  const previewCssFilter = useMemo(
    () => getBeautyFilterCss(draft.filterPreset),
    [draft.filterPreset]
  );
  const previewTintOverlay = useMemo(
    () => getBeautyOverlayTintCss(draft.filterPreset),
    [draft.filterPreset]
  );

  const togglePreviewPlay = () => {
    const v = previewVideoRef.current;
    if (!v) return;
    if (v.paused) {
      const vStart = draft.trimStart || 0;
      const vEnd = draft.trimEnd || draft.durationSeconds || 15;
      if (v.currentTime < vStart || v.currentTime >= vEnd) {
        v.currentTime = vStart;
      }
      v.playbackRate = draft.playbackRate || 1;
      const origVol = draft.volumeOriginal ?? 100;
      v.volume = Math.min(1, Math.max(0, origVol / 100));
      v.muted = origVol === 0;
      void v
        .play()
        .then(() => {
          setPreviewPlaying(true);
          syncPreviewAudio(true);
        })
        .catch(() => undefined);
    } else {
      v.pause();
      previewAudioRef.current?.pause();
      setPreviewPlaying(false);
    }
  };

  const mixDraftAudioIfNeeded = async (
    baseVideoUrl: string
  ): Promise<{ videoUrl: string; sourceVideoUrl: string; wasMixed: boolean }> => {
    const srcUrl =
      draft.sourceVideoUrl && !draft.sourceVideoUrl.startsWith('blob:')
        ? draft.sourceVideoUrl
        : baseVideoUrl;
    const hasMusicTrack = Boolean(
      (draft.personalAudioBlob || draft.soundUrl) && (draft.volumeMusic ?? 0) > 0
    );
    const hasVolumeChange = (draft.volumeOriginal ?? 100) < 100;
    const hasVideoTrim =
      (draft.trimStart ?? 0) > 0.1 ||
      (draft.trimEnd > 0 && draft.trimEnd < Math.max(0, draft.durationSeconds - 0.3));
    const hasSlowMotion = draft.playbackRate === 0.5 || draft.playbackRate === 0.75;
    const shouldMix =
      hasMusicTrack || hasVolumeChange || hasVideoTrim || hasSlowMotion || Boolean(draft.audioDirty);

    if (!shouldMix || (!hasMusicTrack && !hasVolumeChange && !hasVideoTrim && !hasSlowMotion)) {
      return { videoUrl: baseVideoUrl, sourceVideoUrl: srcUrl, wasMixed: false };
    }

    setStatusNote(t.publish.mixingAudioBtn);
    let audioToken: string | undefined;

    let audioBlobToUpload = draft.personalAudioBlob;
    if (
      draft.isPersonalAudio &&
      !audioBlobToUpload &&
      draft.soundUrl?.startsWith('blob:') &&
      (draft.volumeMusic ?? 0) > 0
    ) {
      const fetched = await fetch(draft.soundUrl);
      if (fetched.ok) audioBlobToUpload = await fetched.blob();
    }

    if (audioBlobToUpload && (draft.volumeMusic ?? 0) > 0) {
      const ext = audioFormatToExt(draft.personalAudioFormat);
      const audioRes = await authFetch('/api/upload-audio-private', {
        method: 'POST',
        headers: {
          'Content-Type': audioBlobToUpload.type || 'audio/mpeg',
          'X-Audio-Ext': ext,
        },
        body: audioBlobToUpload,
      });
      if (!audioRes.ok) {
        const errBody = await parseResponseErrorBody(audioRes);
        throw new Error(errBody.error || t.editor.audioReadFailedError);
      }
      const audioJson = (await audioRes.json().catch(() => ({}))) as { audioToken?: string };
      if (!audioJson.audioToken) {
        throw new Error(t.editor.audioReadFailedError);
      }
      audioToken = audioJson.audioToken;
    }

    const mixRes = await apiFetch<{ videoUrl: string; durationSeconds: number }>(
      '/api/videos/mix-audio',
      {
        method: 'POST',
        body: JSON.stringify({
          videoUrl: srcUrl,
          videoTrimStart: draft.trimStart,
          videoTrimEnd: draft.trimEnd,
          soundUrl: !audioToken && !draft.isPersonalAudio ? draft.soundUrl : undefined,
          audioToken,
          audioTrimStart: draft.audioTrimStart ?? 0,
          audioTrimEnd: draft.audioTrimEnd ?? 0,
          audioOffsetSeconds: draft.audioOffsetSeconds ?? 0,
          volumeOriginal: draft.volumeOriginal ?? 100,
          volumeMusic: draft.volumeMusic ?? 70,
          playbackRate: draft.playbackRate || 1,
        }),
      }
    );

    return {
      videoUrl: mixRes.videoUrl,
      sourceVideoUrl: srcUrl,
      wasMixed: true,
    };
  };

  const handlePublish = async (status: 'published' | 'draft') => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (submittingRef.current) {
      return;
    }
    submittingRef.current = true;
    previewVideoRef.current?.pause();
    previewAudioRef.current?.pause();
    setPreviewPlaying(false);
    setSubmitting(true);
    setStatusNote(null);
    setError(null);

    const clientUploadedStoragePaths: string[] = [];

    try {
      const hashtags = hashtagInput
        .split(/[\s,]+/)
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => (t.startsWith('#') ? t : `#${t}`));

      const audioMixPayload = {
        soundUrl: !draft.isPersonalAudio ? draft.soundUrl : undefined,
        personalAudioId: draft.personalAudioId,
        personalAudioName: draft.personalAudioName,
        personalAudioFormat: draft.personalAudioFormat,
        personalAudioDuration: draft.personalAudioDuration,
        isPersonalAudio: Boolean(draft.isPersonalAudio),
        audioTrimStart: draft.audioTrimStart ?? 0,
        audioTrimEnd: draft.audioTrimEnd ?? 0,
        audioOffsetSeconds: draft.audioOffsetSeconds ?? 0,
        volumeMusic: draft.volumeMusic ?? 70,
        volumeOriginal: draft.volumeOriginal ?? 100,
      };

      if (editingPost) {
        let nextVideoUrl = editingPost.videoUrl;
        let nextStoragePath = editingPost.storagePath;
        let nextSourceUrl = draft.sourceVideoUrl || editingPost.sourceVideoUrl || editingPost.videoUrl;

        if (draft.audioDirty) {
          const mixed = await mixDraftAudioIfNeeded(nextSourceUrl);
          nextVideoUrl = mixed.videoUrl;
          nextSourceUrl = mixed.sourceVideoUrl;
          if (mixed.wasMixed && isSupabaseConfigured && nextVideoUrl.startsWith('/uploads/')) {
            const vidRes = await fetch(nextVideoUrl);
            if (!vidRes.ok) {
              throw new Error(t.publish.uploadFailedFallback);
            }
            const mixedBlob = await vidRes.blob();
            const uploaded = await uploadMediaToSupabaseStorage(mixedBlob, currentUser.id, 'mp4', {
              fileName: editingPost.videoFileName || 'video.mp4',
              bucketName: 'videos',
            });
            if (uploaded) {
              nextVideoUrl = uploaded.publicUrl;
              nextStoragePath = uploaded.storagePath;
              clientUploadedStoragePaths.push(uploaded.storagePath);
            }
          }
        }

        const updatedRes = await apiFetch<{ post: VideoPost }>(`/api/posts/${editingPost.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            videoUrl: nextVideoUrl,
            storagePath: nextStoragePath,
            sourceVideoUrl: nextSourceUrl,
            caption: caption.trim() || editingPost.caption,
            hashtags,
            category,
            audience,
            status,
            soundId: draft.soundId ?? null,
            soundTitle: draft.soundTitle,
            soundOwnerId: draft.soundOwnerId,
            audioMix: audioMixPayload,
            allowComments,
            allowDuet,
            allowStitch,
            allowDownload,
            allowSoundReuse,
            allowAdAttribution,
            filterPreset: draft.filterPreset,
            textOverlay: draft.textOverlay,
            trimStart: draft.trimStart,
            trimEnd: draft.trimEnd,
          }),
        });

        if (isSupabaseConfigured && updatedRes?.post) {
          const p = updatedRes.post;
          const supaSync = await syncPostToSupabase({
            id: p.id,
            author_id: currentUser.id,
            video_url: p.videoUrl,
            storage_path: p.storagePath || nextStoragePath || '',
            cover_url: p.coverUrl,
            caption: p.caption,
            hashtags: p.hashtags,
            category: p.category,
            sound_id: p.soundId || null,
            sound_title: p.soundTitle,
            audio_mix: p.audioMix ?? audioMixPayload,
            audience: p.audience,
            status: p.status,
            allow_comments: p.allowComments,
            allow_duet: p.allowDuet,
            allow_stitch: p.allowStitch ?? p.allowDuet,
            allow_download: p.allowDownload,
            allow_sound_reuse: p.allowSoundReuse,
            allow_ad_attribution: p.allowAdAttribution,
            filter_preset: p.filterPreset,
            text_overlay: p.textOverlay,
            trim_start: p.trimStart,
            trim_end: p.trimEnd,
          });
          if (!supaSync.skippedNoSession && !supaSync.ok && supaSync.error) {
            throw new Error(supaSync.error);
          }
        }

        onPublished();
        return;
      }

      if (!clientUploadIdRef.current) {
        clientUploadIdRef.current = createUploadId();
      }
      const clientUploadId = clientUploadIdRef.current;

      let finalVideoUrl =
        draft.sourceVideoUrl && !draft.sourceVideoUrl.startsWith('blob:')
          ? draft.sourceVideoUrl
          : draft.videoUrl;
      let finalCoverUrl = draft.coverUrl;
      let uploadBlob: Blob | null = draft.blob || null;
      let detectedMime = draft.mimeType || draft.blob?.type || 'video/mp4';
      let detectedSize = draft.fileSizeBytes || draft.blob?.size || 0;
      let detectedDuration = draft.durationSeconds;
      let detectedFileName =
        draft.fileName || (draft.blob instanceof File ? draft.blob.name : undefined);
      let storagePath: string | undefined;
      let coverStoragePath: string | undefined;

      // Langkah 1: Pastikan file video asli dari kamera/galeri selesai diunggah ke server & bukan blob URL
      if (finalVideoUrl.startsWith('blob:')) {
        if (!uploadBlob) {
          const blobFetch = await fetch(finalVideoUrl);
          if (!blobFetch.ok) {
            throw new Error(t.publish.uploadFailedFallback);
          }
          uploadBlob = await blobFetch.blob();
        }
        const rawRes = await authFetch('/api/upload-raw', {
          method: 'POST',
          headers: {
            'Content-Type': uploadBlob.type || 'video/mp4',
            'X-File-Name': encodeURIComponent(detectedFileName || 'video.mp4'),
          },
          body: uploadBlob,
        });
        if (!rawRes.ok) {
          const rawErr = await parseResponseErrorBody(rawRes);
          throw new Error(rawErr.error || `${t.publish.uploadFailedFallback} (${rawRes.status})`);
        }
        const rawJson = (await rawRes.json().catch(() => ({}))) as {
          url?: string;
          coverUrl?: string;
          mime?: string;
          sizeBytes?: number;
          durationSeconds?: number;
          fileName?: string;
        };
        if (!rawJson.url || String(rawJson.url).startsWith('blob:')) {
          throw new Error(t.publish.uploadFailedFallback);
        }
        finalVideoUrl = rawJson.url;
        if (rawJson.coverUrl) finalCoverUrl = rawJson.coverUrl;
        if (rawJson.mime) detectedMime = rawJson.mime;
        if (rawJson.sizeBytes) detectedSize = rawJson.sizeBytes;
        if (rawJson.durationSeconds) detectedDuration = rawJson.durationSeconds;
        if (rawJson.fileName) detectedFileName = rawJson.fileName;
      }

      // Langkah 2: Proses audio mix bila ada musik latar/pengaturan volume/trim
      const mixed = await mixDraftAudioIfNeeded(finalVideoUrl);
      finalVideoUrl = mixed.videoUrl;
      const sourceVideoUrl = mixed.sourceVideoUrl;
      if (mixed.wasMixed) {
        uploadBlob = null;
        detectedMime = 'video/mp4';
      }

      if (!finalVideoUrl || finalVideoUrl.startsWith('blob:')) {
        throw new Error(t.publish.uploadFailedFallback);
      }

      // Langkah 3: Upload file video asli & thumbnail ke Supabase Storage bila sesi Supabase klien aktif
      // (Jika sesi browser belum ada/ditolak RLS, backend akan melakukan upload via Service Role saat POST /api/posts)
      let clientStorageError: Error | null = null;
      if (isSupabaseConfigured && finalVideoUrl.startsWith('/uploads/')) {
        try {
          if (!uploadBlob) {
            const vidRes = await fetch(finalVideoUrl);
            if (!vidRes.ok) {
              throw new Error(t.publish.uploadFailedFallback);
            }
            uploadBlob = await vidRes.blob();
          }
          const ext = uploadBlob.type.includes('webm') ? 'webm' : 'mp4';
          const uploadedVideo = await uploadMediaToSupabaseStorage(uploadBlob, currentUser.id, ext, {
            fileName: detectedFileName || 'video.mp4',
            bucketName: 'videos',
          });
          if (uploadedVideo) {
            finalVideoUrl = uploadedVideo.publicUrl;
            storagePath = uploadedVideo.storagePath;
            clientUploadedStoragePaths.push(uploadedVideo.storagePath);

            if (finalCoverUrl && finalCoverUrl.startsWith('/uploads/')) {
              const covRes = await fetch(finalCoverUrl);
              if (covRes.ok) {
                const covBlob = await covRes.blob();
                if (covBlob.size > 0) {
                  const uploadedCover = await uploadMediaToSupabaseStorage(
                    covBlob,
                    currentUser.id,
                    'jpg',
                    {
                      fileName: 'thumb.jpg',
                      prefix: 'thumb',
                      bucketName: 'videos',
                    }
                  );
                  if (uploadedCover) {
                    finalCoverUrl = uploadedCover.publicUrl;
                    coverStoragePath = uploadedCover.storagePath;
                    clientUploadedStoragePaths.push(uploadedCover.storagePath);
                  }
                }
              }
            }
          }
        } catch (storageErr) {
          clientStorageError = storageErr as Error;
        }
      }

      // Langkah 4: Simpan metadata permanen ke database server & Supabase
      const created = await apiFetch<{
        post: VideoPost;
        deduplicated?: boolean;
        supabaseStorageSynced?: boolean;
        supabaseDbSynced?: boolean;
      }>('/api/posts', {
        method: 'POST',
        body: JSON.stringify({
          clientUploadId,
          videoUrl: finalVideoUrl,
          sourceVideoUrl,
          storagePath,
          coverStoragePath,
          coverUrl: finalCoverUrl,
          caption: caption.trim() || t.publish.defaultCaption,
          hashtags,
          category,
          soundId: draft.soundId,
          soundTitle: draft.soundTitle,
          soundOwnerId: draft.soundOwnerId,
          audioMix: audioMixPayload,
          audience,
          status,
          allowComments,
          allowDuet,
          allowStitch,
          allowDownload,
          allowSoundReuse,
          allowAdAttribution,
          filterPreset: draft.filterPreset,
          textOverlay: draft.textOverlay,
          trimStart: draft.trimStart,
          trimEnd: draft.trimEnd,
          videoFileName: detectedFileName,
          videoSizeBytes: detectedSize,
          videoDurationSeconds: detectedDuration,
          videoMimeType: detectedMime,
        }),
      });

      if (!created?.post?.id || !created.post.videoUrl || created.post.videoUrl.startsWith('blob:')) {
        throw new Error(clientStorageError?.message || t.publish.uploadFailedFallback);
      }

      // Jika client storage gagal DAN server tidak berhasil upload ke Supabase Storage (tidak ada service role), gagalkan dengan pesan asli
      if (clientStorageError && !created.supabaseStorageSynced) {
        await apiFetch(`/api/posts/${encodeURIComponent(created.post.id)}`, {
          method: 'DELETE',
        }).catch(() => undefined);
        throw clientStorageError;
      }

      // Jika backend belum menyinkronkan ke DB Supabase (mis. tanpa Service Role Key) dan browser punya sesi Supabase,
      // pastikan metadata tersimpan di Supabase sebelum menyatakan berhasil.
      if (isSupabaseConfigured && !created.supabaseDbSynced) {
        const supaSync = await syncPostToSupabase({
          id: created.post.id,
          author_id: currentUser.id,
          video_url: created.post.videoUrl,
          storage_path: created.post.storagePath || storagePath || '',
          cover_url: created.post.coverUrl || finalCoverUrl,
          caption: created.post.caption,
          hashtags,
          category,
          sound_id: draft.soundId || null,
          sound_title: draft.soundTitle,
          audio_mix: audioMixPayload,
          audience,
          status,
          allow_comments: allowComments,
          allow_duet: allowDuet,
          allow_stitch: allowStitch,
          allow_download: allowDownload,
          allow_sound_reuse: allowSoundReuse,
          allow_ad_attribution: allowAdAttribution,
          filter_preset: draft.filterPreset,
          text_overlay: draft.textOverlay,
          trim_start: draft.trimStart,
          trim_end: draft.trimEnd,
          video_file_name: created.post.videoFileName,
          video_size_bytes: created.post.videoSizeBytes,
          video_duration_seconds: created.post.videoDurationSeconds,
          video_mime_type: created.post.videoMimeType,
          client_upload_id: clientUploadId,
          created_at: created.post.createdAt,
        });

        if (!supaSync.skippedNoSession && !supaSync.ok) {
          // Rollback post di server agar tidak ada data setengah jadi
          await apiFetch(`/api/posts/${encodeURIComponent(created.post.id)}`, {
            method: 'DELETE',
          }).catch(() => undefined);
          throw new Error(supaSync.error || t.publish.uploadFailedFallback);
        }
      }

      clientUploadIdRef.current = '';
      onPublished();
    } catch (err) {
      if (clientUploadedStoragePaths.length > 0) {
        await deleteSupabaseStorageObjectsClient(clientUploadedStoragePaths, 'videos');
      }
      setError(translateError((err as Error).message));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      setStatusNote(null);
    }
  };

  return (
    <div className="jivlaw-viewport-shell w-full m-0 p-0 pt-safe pb-safe flex flex-col overflow-hidden">
      {/* Header tetap terlihat rapi di atas */}
      <div className="shrink-0 flex items-center justify-between px-3 py-2 border-b border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t.publish.backToEditor}
        </button>
        <h2 className="font-display text-base font-bold text-white">
          {editingPost ? t.publish.editHeaderTitle : t.publish.postHeaderTitle}
        </h2>
        <div className="w-16" />
      </div>

      {/* Konten utama dengan scroll vertikal lancar pada layar kecil */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-2">
        {error && (
          <div className="mx-3 mt-2 rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-3 text-xs text-rose-100">
            {error}
          </div>
        )}

        <div className="w-full rounded-none sm:rounded-3xl holo-glass border-b sm:holo-border border-white/10 p-4 sm:p-5 space-y-4">
          <div className="flex gap-3.5 items-start">
            <div className="relative w-24 aspect-[9/16] rounded-2xl overflow-hidden bg-slate-950/50 border border-white/20 shrink-0">
              <audio
                ref={previewAudioRef}
                src={previewMusicSrc || undefined}
                preload="auto"
                playsInline
                onLoadedMetadata={() => syncPreviewAudio(true)}
              />
              <video
                ref={previewVideoRef}
                src={draft.videoUrl}
                playsInline
                loop
                onLoadedMetadata={(e) => {
                  const vid = e.currentTarget;
                  setPreviewFitMode('cover');
                  vid.playbackRate = draft.playbackRate || 1;
                  if ((draft.trimStart || 0) > 0) {
                    vid.currentTime = draft.trimStart;
                  }
                }}
                onTimeUpdate={() => {
                  const v = previewVideoRef.current;
                  if (!v) return;
                  const vStart = draft.trimStart || 0;
                  const vEnd = draft.trimEnd || draft.durationSeconds || 15;
                  if (v.currentTime < vStart || v.currentTime >= vEnd) {
                    v.currentTime = vStart;
                    syncPreviewAudio(true);
                    return;
                  }
                  syncPreviewAudio(false);
                }}
                onPause={() => {
                  setPreviewPlaying(false);
                  previewAudioRef.current?.pause();
                }}
                style={{ filter: previewCssFilter || undefined }}
                className="w-full h-full object-cover object-center"
              />
              {previewTintOverlay && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={previewTintOverlay}
                />
              )}
              {draft.textOverlay && (draft.textOverlay.text?.trim() || draft.textOverlay.subtitle?.trim()) && (
                <div
                  className="pointer-events-none absolute top-1/4 inset-x-1 text-center"
                  style={{ fontFamily: draft.textOverlay.font, color: draft.textOverlay.color }}
                >
                  {draft.textOverlay.text?.trim() && (
                    <p className="text-[9px] leading-tight font-bold drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] truncate">
                      {draft.textOverlay.text}
                    </p>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={togglePreviewPlay}
                aria-label={previewPlaying ? t.publish.previewPauseAria : t.publish.previewPlayAria}
                className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition"
              >
                <span className="w-9 h-9 rounded-full bg-slate-950/70 border border-white/25 flex items-center justify-center text-white">
                  {previewPlaying ? (
                    <Pause className="w-4 h-4 text-cyan-300" />
                  ) : (
                    <Play className="w-4 h-4 text-cyan-300 ms-0.5" />
                  )}
                </span>
              </button>
            </div>
            <div className="flex-1 space-y-2.5 min-w-0">
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={t.publish.captionPlaceholder}
                className="w-full rounded-xl bg-white/10 border border-white/15 p-3 text-sm text-white placeholder:text-slate-400"
              />
              <input
                type="text"
                value={hashtagInput}
                onChange={(e) => setHashtagInput(e.target.value)}
                placeholder={t.publish.hashtagsPlaceholder}
                className="w-full min-h-[42px] rounded-xl bg-white/10 border border-white/15 px-3 text-xs text-cyan-200"
              />
            </div>
          </div>

          {/* Kategori Konten & Audiens Publik/Privat (langsung naik ringkas tanpa bagian cover) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <p className="text-xs font-semibold text-slate-200 mb-1.5">{t.publish.categoryTitle}</p>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-slate-900/70 border border-white/15 px-3 text-xs text-white"
              >
                <option value="Hiburan">{translateCategory('Hiburan')}</option>
                <option value="Musik">{translateCategory('Musik')}</option>
                <option value="Tari & Visual">{translateCategory('Tari & Visual')}</option>
                <option value="Arsitektur & Travel">{translateCategory('Arsitektur & Travel')}</option>
                <option value="Edukasi">{translateCategory('Edukasi')}</option>
              </select>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-200 mb-1.5">{t.publish.audienceTitle}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAudience('public')}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    audience === 'public' ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  {t.publish.publicLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setAudience('private')}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    audience === 'private' ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  {t.publish.privateLabel}
                </button>
              </div>
            </div>
          </div>

          {/* Permissions */}
          <div className="space-y-1.5 pt-2.5 border-t border-white/10">
            {[
              { key: 'comments', label: t.publish.allowComments, value: allowComments, set: setAllowComments },
              { key: 'duet', label: t.publish.allowDuet, value: allowDuet, set: setAllowDuet },
              { key: 'stitch', label: t.publish.allowStitch, value: allowStitch, set: setAllowStitch },
              { key: 'download', label: t.publish.allowDownload, value: allowDownload, set: setAllowDownload },
              { key: 'sound', label: t.publish.allowSoundReuse, value: allowSoundReuse, set: setAllowSoundReuse },
              { key: 'ad', label: t.publish.allowAdAttribution, value: allowAdAttribution, set: setAllowAdAttribution },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between min-h-[38px] cursor-pointer">
                <span className="text-xs text-slate-200">{item.label}</span>
                <input
                  type="checkbox"
                  checked={item.value}
                  onChange={(e) => item.set(e.target.checked)}
                  className="w-5 h-5 accent-cyan-400 rounded"
                />
              </label>
            ))}
            {draft.isPersonalAudio && (
              <p className="pt-2 text-[11px] text-cyan-200/90 leading-relaxed">
                {t.publish.personalAudioPrivacyNote}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tombol Aksi Bawah: selalu terlihat jelas & mudah dijangkau di bagian bawah layar */}
      <div className="shrink-0 p-0 sm:px-3 sm:pb-3 pb-safe z-20">
        {editingPost ? (
          <div className="rounded-none sm:rounded-2xl holo-glass border-t sm:holo-border border-white/10 p-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handlePublish(editingPost.status)}
              className="w-full min-h-[48px] rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 disabled:opacity-50 transition"
            >
              <Save className="w-4 h-4" />
              {statusNote || (submitting ? t.publish.savingBtn : t.publish.saveChangesBtn)}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 rounded-none sm:rounded-2xl holo-glass border-t sm:holo-border border-white/10 p-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handlePublish('draft')}
              className="min-h-[48px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-50 transition"
            >
              <Save className="w-4 h-4" />
              {t.publish.saveDraftBtn}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handlePublish('published')}
              className="min-h-[48px] rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 disabled:opacity-50 transition"
            >
              <Send className="w-4 h-4" />
              {statusNote || (submitting ? t.publish.postingBtn : t.publish.postNowBtn)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

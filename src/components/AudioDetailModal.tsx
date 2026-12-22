import React, { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Music2,
  Pause,
  Play,
  Sparkles,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { apiFetch, formatCompactNumber } from '../lib/api';
import { useI18n } from '../i18n';
import type {
  AudioOwnerSummary,
  SoundDetailData,
  SoundTrack,
  UserProfile,
  VideoPost,
} from '../types/jivlaw';
import { AudioOwnerAvatar } from './AudioOwnerAvatar';
import {
  audioOwnerHasRealProfile,
  getAudioSourceUiCopy,
  resolveAudioOwnerFromPost,
  resolveAudioOwnerFromSound,
} from '../utils/audioSourceCopy';

interface AudioDetailModalProps {
  post?: VideoPost | null;
  sound?: SoundTrack | null;
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onOpenProfile: (username: string) => void;
  onOpenAudioOwner?: (
    owner: AudioOwnerSummary,
    context?: { soundTitle?: string; coverUrl?: string }
  ) => void;
  onUseSound?: (sound: SoundTrack) => void;
  onSelectVideo?: (post: VideoPost) => void;
  onClose: () => void;
}

export const AudioDetailModal: React.FC<AudioDetailModalProps> = ({
  post = null,
  sound = null,
  currentUser,
  onRequireAuth,
  onOpenProfile,
  onOpenAudioOwner,
  onUseSound,
  onSelectVideo,
  onClose,
}) => {
  const { t, fmt, translateError, language } = useI18n();
  const sourceCopy = getAudioSourceUiCopy(language);
  const soundKey = post ? post.soundId || `post:${post.id}` : sound?.id || '';

  const buildInitialOwner = (): AudioOwnerSummary => {
    if (post) return resolveAudioOwnerFromPost(post);
    if (sound) return resolveAudioOwnerFromSound(sound);
    return {
      id: soundKey || 'audio-source',
      username: undefined,
      displayName: t.common.unknownUser,
      avatarUrl: '',
      hasProfile: false,
      sourceType: 'external',
    };
  };

  const initialOwner = buildInitialOwner();

  const [detail, setDetail] = useState<SoundDetailData>({
    sound: {
      id: soundKey,
      title: post?.soundTitle || sound?.title || t.common.originalAudio,
      artist: initialOwner.displayName,
      ownerId: initialOwner.id,
      owner: initialOwner,
      audioUrl: sound?.audioUrl || post?.audioMix?.soundUrl || post?.videoUrl || '',
      coverUrl: initialOwner.avatarUrl || sound?.coverUrl || post?.coverUrl || '',
      durationSeconds:
        sound?.durationSeconds ||
        Math.max(1, Math.round(Number(post?.videoDurationSeconds || post?.trimEnd || 15))),
      usesCount: sound?.usesCount || 1,
      isOriginal: !post?.soundId && !sound,
      allowSoundReuse: post ? post.allowSoundReuse !== false : true,
      sourcePostId: post?.id,
    },
    posts: post ? [post] : [],
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);

  const previewMediaRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let active = true;
    if (!soundKey) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    apiFetch<SoundDetailData>(`/api/sounds/${encodeURIComponent(soundKey)}`)
      .then((res) => {
        if (!active || !res?.sound) return;
        setDetail(res);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(translateError((err as Error).message));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [soundKey, currentUser?.avatarUrl, translateError]);

  useEffect(() => {
    return () => {
      if (previewMediaRef.current) {
        previewMediaRef.current.pause();
      }
    };
  }, []);

  const owner = detail.sound.owner || initialOwner;
  const ownerHasProfile = audioOwnerHasRealProfile(owner);
  const isSelf = Boolean(currentUser && ownerHasProfile && currentUser.id === owner.id);
  const canReuse = detail.sound.allowSoundReuse !== false && Boolean(detail.sound.audioUrl);

  const handleTogglePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    const media = previewMediaRef.current;
    if (!media || !detail.sound.audioUrl) return;
    if (previewPlaying) {
      media.pause();
      setPreviewPlaying(false);
    } else {
      media.currentTime = 0;
      media
        .play()
        .then(() => setPreviewPlaying(true))
        .catch(() => setPreviewPlaying(false));
    }
  };

  const handleOpenOwnerProfile = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onOpenAudioOwner) {
      // Keep audio playback uninterrupted while inspecting the owner's profile or source info
      onOpenAudioOwner(owner, {
        soundTitle: detail.sound.title,
        coverUrl: detail.sound.coverUrl,
      });
      return;
    }
    if (previewMediaRef.current) {
      previewMediaRef.current.pause();
    }
    setPreviewPlaying(false);
    onClose();
    if (ownerHasProfile && owner.username) {
      onOpenProfile(owner.username);
    }
  };

  const handleFollowOwner = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!owner.id || isSelf || followBusy) return;
    setFollowBusy(true);
    try {
      const res = await apiFetch<{ isFollowing: boolean; followersCount: number }>(
        `/api/profiles/${encodeURIComponent(owner.id)}/follow`,
        { method: 'POST' }
      );
      setDetail((prev) => ({
        ...prev,
        sound: {
          ...prev.sound,
          owner: prev.sound.owner
            ? {
                ...prev.sound.owner,
                isFollowing: res.isFollowing,
                followersCount: res.followersCount,
              }
            : prev.sound.owner,
        },
      }));
    } catch {
      /* ignore transient follow error */
    } finally {
      setFollowBusy(false);
    }
  };

  const handleUseThisSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canReuse || !onUseSound) return;
    if (previewMediaRef.current) {
      previewMediaRef.current.pause();
    }
    setPreviewPlaying(false);
    onClose();
    onUseSound({
      id: detail.sound.id,
      title: detail.sound.title,
      artist: owner.displayName || detail.sound.artist,
      ownerId: owner.id,
      owner,
      audioUrl: detail.sound.audioUrl,
      coverUrl: owner.avatarUrl || detail.sound.coverUrl,
      durationSeconds: detail.sound.durationSeconds,
      usesCount: detail.sound.usesCount,
    });
  };

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onTouchStart={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[45] bg-slate-950/65 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.audio.detailTitle}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl holo-glass holo-border text-white shadow-2xl overflow-hidden pb-safe"
      >
        {/* Hidden audio/video player ONLY for explicit snippet preview */}
        {detail.sound.audioUrl && (
          <video
            ref={previewMediaRef}
            src={detail.sound.audioUrl}
            playsInline
            preload="none"
            onEnded={() => setPreviewPlaying(false)}
            className="hidden"
          />
        )}

        {/* Header */}
        <div className="px-4 pt-4 pb-3 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-cyan-400/15 border border-cyan-300/35 flex items-center justify-center text-cyan-300 shrink-0">
              <Music2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-white truncate">
                {t.audio.detailTitle}
              </h2>
              <p className="text-[11px] text-cyan-200/90 truncate">
                {detail.sound.isOriginal ? t.audio.originalSoundBadge : t.audio.catalogSoundBadge}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={t.common.close}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-4">
          {/* Audio Hero Card */}
          <div className="rounded-2xl bg-white/5 border border-white/15 p-4">
            <div className="flex items-center gap-4">
              {/* Clickable Vinyl Disc containing REAL Audio Owner Avatar */}
              <button
                type="button"
                onClick={handleOpenOwnerProfile}
                aria-label={fmt(t.audio.openOwnerProfileAria, { name: owner.displayName })}
                className="relative w-20 h-20 rounded-full p-2 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 border-2 border-cyan-300/60 shadow-[0_0_24px_rgba(34,211,238,0.28)] shrink-0 group"
              >
                <div
                  className={`w-full h-full rounded-full overflow-hidden ring-2 ring-fuchsia-300/60 ${
                    previewPlaying ? 'animate-disc' : ''
                  }`}
                >
                  <AudioOwnerAvatar
                    src={owner.avatarUrl}
                    displayName={owner.displayName}
                    username={owner.username}
                    className="w-full h-full rounded-full"
                    textClassName="text-base font-bold"
                  />
                </div>
                <span className="absolute -bottom-1 -end-1 w-7 h-7 rounded-full crystal-btn text-slate-950 flex items-center justify-center shadow">
                  <Disc3 className="w-4 h-4" />
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-400/15 border border-cyan-300/30 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                  <Sparkles className="w-3 h-3" />
                  {detail.sound.isOriginal ? t.audio.originalSoundBadge : t.audio.catalogSoundBadge}
                </span>

                <h3 className="mt-1.5 font-display text-base font-bold text-white leading-snug line-clamp-2">
                  {detail.sound.title}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1 text-cyan-200 font-medium tabular-nums">
                    <Video className="w-3.5 h-3.5" />
                    {fmt(t.audio.usesCountLabel, {
                      count: formatCompactNumber(detail.sound.usesCount),
                    })}
                  </span>
                  <span className="text-white/30">·</span>
                  <span className="tabular-nums">
                    {fmt(t.audio.durationLabel, { seconds: detail.sound.durationSeconds })}
                  </span>
                </div>
              </div>
            </div>

            {/* Audio Owner Row (Tapping avatar or name opens owner's profile) */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleOpenOwnerProfile}
                aria-label={fmt(t.audio.openOwnerProfileAria, { name: owner.displayName })}
                className="flex items-center gap-2.5 min-w-0 text-start group"
              >
                <AudioOwnerAvatar
                  src={owner.avatarUrl}
                  displayName={owner.displayName}
                  username={owner.username}
                  className="w-10 h-10 rounded-xl border border-cyan-300/50 shrink-0 group-hover:scale-105 transition"
                  textClassName="text-xs font-bold"
                />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-cyan-200/80 font-semibold">
                    {owner.sourceType === 'official'
                      ? sourceCopy.officialSourceBadge
                      : owner.sourceType === 'external' && !ownerHasProfile
                      ? sourceCopy.externalSourceBadge
                      : t.audio.ownerLabel}
                  </p>
                  <p className="text-sm font-semibold text-white group-hover:text-cyan-300 transition truncate">
                    {owner.displayName}
                  </p>
                  <p className="text-xs text-slate-300 truncate">
                    {ownerHasProfile && owner.username ? (
                      <>
                        @{owner.username}
                        {typeof owner.followersCount === 'number' && (
                          <span className="text-slate-400">
                            {' '}
                            · {formatCompactNumber(owner.followersCount)} {t.discover.followersSuffix}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-cyan-200/80">
                        {owner.sourceLabel || sourceCopy.noProfileBadge}
                      </span>
                    )}
                  </p>
                </div>
              </button>

              {ownerHasProfile && !isSelf && owner.id && (
                <button
                  type="button"
                  onClick={handleFollowOwner}
                  disabled={followBusy}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition ${
                    owner.isFollowing
                      ? 'bg-white/15 text-white border border-white/15'
                      : 'crystal-btn text-slate-950'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {owner.isFollowing ? t.common.following : t.common.follow}
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {detail.sound.audioUrl && (
                <button
                  type="button"
                  onClick={handleTogglePreview}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition"
                >
                  {previewPlaying ? (
                    <>
                      <Pause className="w-4 h-4 text-fuchsia-300" />
                      <span>{t.audio.stopPreviewAudioBtn}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 text-cyan-300 fill-current" />
                      <span>{t.audio.previewAudioBtn}</span>
                    </>
                  )}
                </button>
              )}

              {onUseSound && (
                <button
                  type="button"
                  onClick={handleUseThisSound}
                  disabled={!canReuse}
                  className="flex-1 min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed transition"
                >
                  <Disc3 className="w-4 h-4" />
                  <span>{t.audio.useThisSoundBtn}</span>
                </button>
              )}
            </div>

            {!canReuse && (
              <p className="mt-2.5 text-[11px] text-amber-200/90">
                {t.audio.reuseDisabledNotice}
              </p>
            )}
          </div>

          {/* Videos using this audio */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Users className="w-4 h-4 text-cyan-300" />
                <span>{t.audio.videosUsingAudioTitle}</span>
              </div>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {detail.posts.length}
              </span>
            </div>

            {loading ? (
              <p className="py-6 text-center text-xs text-sky-200">{t.audio.loadingAudio}</p>
            ) : errorMsg ? (
              <p className="py-4 text-center text-xs text-rose-300">{errorMsg}</p>
            ) : detail.posts.length === 0 ? (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-center text-xs text-slate-300">
                {t.audio.noOtherVideosHint}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {detail.posts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectVideo) {
                        onClose();
                        onSelectVideo(item);
                      } else if (item.author?.username) {
                        onClose();
                        onOpenProfile(item.author.username);
                      }
                    }}
                    className="group relative aspect-[9/16] rounded-xl overflow-hidden bg-slate-900 border border-white/10 text-start"
                  >
                    <img
                      src={item.coverUrl}
                      alt={item.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                    <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between text-[10px] text-white tabular-nums">
                      <span className="inline-flex items-center gap-0.5 font-medium truncate">
                        <Play className="w-2.5 h-2.5 fill-current shrink-0" />
                        {formatCompactNumber(item.viewsCount)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

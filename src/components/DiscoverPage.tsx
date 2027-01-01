import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Disc3, Flame, Hash, Music2, Play, Search, Trash2, UserPlus, X } from 'lucide-react';
import { apiFetch, formatCompactNumber } from '../lib/api';
import type { AudioOwnerSummary, SoundTrack, UserProfile, VideoPost } from '../types/jivlaw';
import { useI18n } from '../i18n';
import { AudioDetailModal } from './AudioDetailModal';
import { AudioOwnerAvatar } from './AudioOwnerAvatar';
import { HeaderCoinBalance } from './HeaderCoinBalance';
import { resolveAudioOwnerFromPost, resolveAudioOwnerFromSound } from '../utils/audioSourceCopy';

interface DiscoverPageProps {
  initialQuery?: string;
  currentUser: UserProfile | null;
  externalPause?: boolean;
  walletBalance?: number | null;
  onOpenWallet?: () => void;
  onOpenProfile: (username: string) => void;
  onOpenAudioOwner?: (
    owner: AudioOwnerSummary,
    context?: { soundTitle?: string; coverUrl?: string }
  ) => void;
  onRequireAuth: () => void;
  onUseSound?: (sound: SoundTrack) => void;
  refreshSignal?: number;
}

interface DiscoverResponse {
  posts: VideoPost[];
  users: UserProfile[];
  hashtags: { tag: string; score: number }[];
  sounds: SoundTrack[];
  categories: string[];
  searchHistory: string[];
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  initialQuery = '',
  currentUser,
  externalPause = false,
  walletBalance = null,
  onOpenWallet,
  onOpenProfile,
  onOpenAudioOwner,
  onRequireAuth,
  onUseSound,
  refreshSignal = 0,
}) => {
  const { t, fmt, translateCategory } = useI18n();
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [activeSubTab, setActiveSubTab] = useState<'videos' | 'accounts' | 'hashtags' | 'music'>('videos');
  const [data, setData] = useState<DiscoverResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewVideo, setPreviewVideo] = useState<VideoPost | null>(null);
  const [audioTarget, setAudioTarget] = useState<{ post?: VideoPost; sound?: SoundTrack } | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const vid = previewVideoRef.current;
    if (!vid) return;
    if (externalPause) {
      vid.pause();
    } else if (previewVideo) {
      vid.play().catch(() => undefined);
    }
  }, [externalPause, previewVideo]);

  const runSearch = useCallback(
    async (qVal: string, catVal: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (qVal.trim()) params.set('q', qVal.trim());
        if (catVal && catVal !== 'Semua') params.set('category', catVal);
        const res = await apiFetch<DiscoverResponse>(`/api/discover?${params.toString()}`);
        setData(res);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    runSearch(initialQuery, selectedCategory);
  }, [initialQuery, selectedCategory, refreshSignal, currentUser?.avatarUrl, runSearch]);

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, selectedCategory);
  };

  const handleClearHistory = async (term?: string) => {
    if (!currentUser) return;
    const url = term
      ? `/api/discover/history?term=${encodeURIComponent(term)}`
      : '/api/discover/history';
    const res = await apiFetch<{ searchHistory: string[] }>(url, { method: 'DELETE' });
    setData((prev) => (prev ? { ...prev, searchHistory: res.searchHistory } : prev));
  };

  const handleFollowToggle = async (userId: string) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const res = await apiFetch<{ isFollowing: boolean; followersCount: number }>(
      `/api/profiles/${userId}/follow`,
      { method: 'POST' }
    );
    setData((prev) =>
      prev
        ? {
            ...prev,
            users: prev.users.map((u) =>
              u.id === userId
                ? { ...u, isFollowing: res.isFollowing, followersCount: res.followersCount }
                : u
            ),
          }
        : prev
    );
  };

  return (
    <div className="jivlaw-viewport-shell w-full m-0 p-0 flex flex-col overflow-hidden">
      {/* Pinned Flush Search & Filter Header */}
      <div className="shrink-0 w-full pt-safe border-b border-white/10 bg-transparent jivlaw-transparent-bar">
        <div className="px-3 pt-2.5 pb-2 space-y-2.5">
          {/* Search Bar */}
          <form onSubmit={handleSubmitSearch} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-cyan-300 absolute start-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.discover.searchPlaceholder}
            className="w-full min-h-[46px] rounded-2xl holo-glass ps-11 pe-10 text-sm text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                runSearch('', selectedCategory);
              }}
              aria-label={t.discover.clearKeywordAria}
              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="min-h-[46px] px-4 rounded-2xl crystal-btn text-xs font-bold text-slate-950 whitespace-nowrap shrink-0"
        >
          {t.discover.searchBtn}
        </button>
        {onOpenWallet && (
          <HeaderCoinBalance
            balance={walletBalance}
            isAuthenticated={Boolean(currentUser)}
            onClick={onOpenWallet}
            variant="surface"
          />
        )}
      </form>

      {/* Search History */}
      {data && data.searchHistory.length > 0 && (
        <div className="mt-4 rounded-2xl holo-glass p-4">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Clock className="w-3.5 h-3.5 text-cyan-300" />
              <span>{t.discover.searchHistoryTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => handleClearHistory()}
              className="text-xs text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 py-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.discover.clearAllHistory}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.searchHistory.map((term) => (
              <div
                key={term}
                className="inline-flex items-center rounded-xl bg-white/10 border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuery(term);
                    runSearch(term, selectedCategory);
                  }}
                  className="px-3 py-1.5 text-xs text-slate-100 hover:bg-white/10"
                >
                  {term}
                </button>
                <button
                  type="button"
                  onClick={() => handleClearHistory(term)}
                  aria-label={fmt(t.discover.removeHistoryAria, { term })}
                  className="px-2 py-1.5 text-slate-400 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Entertainment Categories */}
      {data && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {data.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'crystal-btn text-slate-950'
                  : 'holo-glass text-slate-200 hover:bg-white/15'
              }`}
            >
              {translateCategory(cat)}
            </button>
          ))}
        </div>
      )}

      {/* Result Sub-tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl holo-glass">
        {(
          [
            { id: 'videos', label: t.discover.tabVideos },
            { id: 'accounts', label: t.discover.tabAccounts },
            { id: 'hashtags', label: t.discover.tabHashtags },
            { id: 'music', label: t.discover.tabMusic },
          ] as const
        ).map((tabItem) => (
          <button
            key={tabItem.id}
            type="button"
            onClick={() => setActiveSubTab(tabItem.id)}
            className={`min-h-[38px] rounded-xl text-xs font-semibold transition ${
              activeSubTab === tabItem.id ? 'bg-white/20 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>
        </div>
      </div>

      {/* Results Content (Full-bleed scrollable canvas) */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-20">
      {loading ? (
        <div className="py-14 text-center text-sm text-sky-200">{t.discover.loading}</div>
      ) : !data ? null : (
        <div className="w-full">
          {activeSubTab === 'videos' && (
            <>
              <div className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Flame className="w-4 h-4 text-fuchsia-300" />
                <h2>{t.discover.trendingVideosTitle}</h2>
              </div>
              {data.posts.length === 0 ? (
                <div className="border-y border-white/10 holo-glass p-8 text-center text-sm text-slate-300">
                  {t.discover.emptyVideos}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-0.5 w-full">
                  {data.posts.map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => setPreviewVideo(post)}
                      className="group relative aspect-[9/16] w-full overflow-hidden holo-glass text-start"
                    >
                      <img
                        src={post.coverUrl}
                        alt={post.caption}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                      <div className="absolute bottom-2.5 left-2.5 right-2.5">
                        <p className="text-xs font-semibold text-white line-clamp-2">{post.caption}</p>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-cyan-200 tabular-nums">
                          <Play className="w-3 h-3 fill-current" />
                          <span>{formatCompactNumber(post.viewsCount)}</span>
                          <span>·</span>
                          <span className="truncate">@{post.author.username}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {activeSubTab === 'accounts' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 px-3 py-2.5">
              {data.users.map((u) => (
                <div key={u.id} className="rounded-2xl holo-glass p-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProfile(u.username)}
                    className="flex items-center gap-3 min-w-0 text-start"
                  >
                    <img
                      src={u.avatarUrl}
                      alt={u.displayName}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-2xl object-cover border border-cyan-300/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{u.displayName}</p>
                      <p className="text-xs text-cyan-200 truncate">
                        @{u.username} · {formatCompactNumber(u.followersCount)} {t.discover.followersSuffix}
                      </p>
                      <p className="text-xs text-slate-300 truncate mt-0.5">{u.bio}</p>
                    </div>
                  </button>
                  {currentUser?.id !== u.id && (
                    <button
                      type="button"
                      onClick={() => handleFollowToggle(u.id)}
                      className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                        u.isFollowing
                          ? 'bg-white/15 text-white'
                          : 'crystal-btn text-slate-950'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {u.isFollowing ? t.common.following : t.common.follow}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeSubTab === 'hashtags' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 px-3 py-2.5">
              {data.hashtags.map((h) => (
                <button
                  key={h.tag}
                  type="button"
                  onClick={() => {
                    setQuery(h.tag);
                    setActiveSubTab('videos');
                    runSearch(h.tag, selectedCategory);
                  }}
                  className="rounded-2xl holo-glass p-4 flex items-center justify-between hover:bg-white/15 transition text-start"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-300/30 flex items-center justify-center text-cyan-300">
                      <Hash className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{h.tag}</p>
                      <p className="text-xs text-slate-300 tabular-nums">
                        {formatCompactNumber(h.score)} {t.discover.viewsSuffix}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeSubTab === 'music' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 px-3 py-2.5">
              {data.sounds.map((s) => {
                const owner = resolveAudioOwnerFromSound(s);
                const ownerAvatar =
                  owner.avatarUrl || (owner.hasProfile === false ? s.coverUrl : '/icon.svg');
                const ownerDisplay = owner.displayName || s.artist;
                const triggerOwnerNav = () => {
                  if (onOpenAudioOwner) {
                    onOpenAudioOwner(owner, { soundTitle: s.title, coverUrl: s.coverUrl });
                  } else if (owner.username && owner.hasProfile !== false) {
                    onOpenProfile(owner.username);
                  } else {
                    setAudioTarget({ sound: s });
                  }
                };
                return (
                  <div key={s.id} className="rounded-2xl holo-glass p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={triggerOwnerNav}
                        aria-label={fmt(t.audio.openOwnerProfileAria, { name: ownerDisplay })}
                        className="shrink-0 group"
                      >
                        <AudioOwnerAvatar
                          src={ownerAvatar}
                          displayName={ownerDisplay}
                          username={owner.username}
                          className="w-12 h-12 rounded-xl border border-cyan-300/40 group-hover:scale-105 transition"
                          textClassName="text-sm font-bold"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => setAudioTarget({ sound: s })}
                          className="text-sm font-semibold text-white hover:text-cyan-300 transition truncate block max-w-full text-start"
                        >
                          {s.title}
                        </button>
                        <div className="flex items-center gap-1.5 text-xs text-slate-300 min-w-0">
                          <button
                            type="button"
                            onClick={triggerOwnerNav}
                            className="text-cyan-200 hover:underline truncate text-start"
                          >
                            {ownerDisplay}
                          </button>
                          <span className="shrink-0">·</span>
                          <span className="shrink-0 tabular-nums">
                            {formatCompactNumber(s.usesCount)} {t.discover.videosSuffix}
                          </span>
                        </div>
                      </div>
                    </div>
                    {onUseSound && (
                      <button
                        type="button"
                        onClick={() => onUseSound(s)}
                        className="min-h-[40px] px-3.5 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Disc3 className="w-3.5 h-3.5" />
                        {t.discover.useSoundBtn}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      </div>

      {/* Video Modal Preview (9:16 Fullscreen 100% × 100%) */}
      {previewVideo && (
        <div className="fixed inset-0 z-40 jivlaw-screen aurora-canvas-dark flex items-center justify-center">
          <div className="relative w-full h-full overflow-hidden bg-transparent">
            <video
              ref={previewVideoRef}
              src={previewVideo.videoUrl}
              poster={previewVideo.coverUrl}
              controls
              autoPlay
              loop
              playsInline
              className="w-full h-full object-cover object-center"
            />
            <button
              type="button"
              onClick={() => setPreviewVideo(null)}
              aria-label={t.discover.closePreviewAria}
              className="absolute top-3 end-3 mt-safe min-h-[44px] min-w-[44px] rounded-2xl holo-glass text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            {(() => {
              const audioOwner = resolveAudioOwnerFromPost(previewVideo);
              const handleOpenOwner = () => {
                if (onOpenAudioOwner) {
                  onOpenAudioOwner(audioOwner, {
                    soundTitle: previewVideo.soundTitle,
                    coverUrl: previewVideo.coverUrl,
                  });
                } else if (audioOwner.username && audioOwner.hasProfile !== false) {
                  setPreviewVideo(null);
                  onOpenProfile(audioOwner.username);
                } else {
                  setAudioTarget({ post: previewVideo });
                }
              };
              return (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute start-3 end-3 bottom-16 pb-safe flex items-center justify-between gap-3 z-20"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={handleOpenOwner}
                      aria-label={fmt(t.audio.openOwnerProfileAria, {
                        name: audioOwner.displayName,
                      })}
                      className="w-9 h-9 rounded-full overflow-hidden border border-cyan-300/75 shadow shrink-0"
                    >
                      <AudioOwnerAvatar
                        src={audioOwner.avatarUrl}
                        displayName={audioOwner.displayName}
                        username={audioOwner.username}
                        className="w-full h-full rounded-full"
                        textClassName="text-[11px] font-bold"
                      />
                    </button>

                    <div className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-950/65 border border-white/15 backdrop-blur-md flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setAudioTarget({ post: previewVideo })}
                        aria-label={fmt(t.audio.openAudioDetailAria, {
                          title: previewVideo.soundTitle,
                        })}
                        className="shrink-0 flex items-center justify-center"
                      >
                        <Music2 className="w-3.5 h-3.5 text-fuchsia-300" />
                      </button>
                      <div className="min-w-0 leading-tight flex flex-col items-start">
                        <button
                          type="button"
                          onClick={() => setAudioTarget({ post: previewVideo })}
                          aria-label={fmt(t.audio.openAudioDetailAria, {
                            title: previewVideo.soundTitle,
                          })}
                          className="text-xs font-semibold text-white hover:text-cyan-200 truncate max-w-full text-start"
                        >
                          {previewVideo.soundTitle}
                        </button>
                        <button
                          type="button"
                          onClick={handleOpenOwner}
                          aria-label={fmt(t.audio.openOwnerProfileAria, {
                            name: audioOwner.displayName,
                          })}
                          className="text-[10px] text-cyan-200 hover:underline truncate max-w-full text-start"
                        >
                          {audioOwner.displayName}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenOwner}
                    aria-label={fmt(t.audio.openOwnerProfileAria, {
                      name: audioOwner.displayName,
                    })}
                    className="w-11 h-11 rounded-full p-1 bg-slate-950/80 border border-cyan-300/70 shrink-0"
                  >
                    <div className="w-full h-full rounded-full overflow-hidden animate-disc">
                      <AudioOwnerAvatar
                        src={audioOwner.avatarUrl}
                        displayName={audioOwner.displayName}
                        username={audioOwner.username}
                        className="w-full h-full rounded-full"
                        textClassName="text-[10px] font-bold"
                      />
                    </div>
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {audioTarget && (
        <AudioDetailModal
          post={audioTarget.post || null}
          sound={audioTarget.sound || null}
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          onOpenProfile={(uname) => {
            setPreviewVideo(null);
            onOpenProfile(uname);
          }}
          onOpenAudioOwner={onOpenAudioOwner}
          onUseSound={(snd) => {
            setPreviewVideo(null);
            onUseSound?.(snd);
          }}
          onSelectVideo={(selectedPost) => {
            setPreviewVideo(selectedPost);
          }}
          onClose={() => setAudioTarget(null)}
        />
      )}
    </div>
  );
};

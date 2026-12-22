import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Disc3,
  Eye,
  Languages,
  Loader2,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { apiFetch, formatCompactNumber } from '../lib/api';
import { translateCaptionWithDeepL } from '../lib/integrations';
import type {
  AudioOwnerSummary,
  FeedTab,
  LiveStreamRoom,
  SoundTrack,
  UserProfile,
  VideoPost,
} from '../types/jivlaw';
import { StarLikeButton } from './StarParticleBurst';
import { AudioOwnerAvatar } from './AudioOwnerAvatar';
import { resolveAudioOwnerFromPost } from '../utils/audioSourceCopy';
import { isSupabaseConfigured, syncSavedPostToSupabase } from '../lib/supabase';
import { getBeautyFilterCss, getBeautyOverlayTintCss } from '../data/creativeStudio';
import { useI18n } from '../i18n';

const CommentsDrawer = React.lazy(() =>
  import('./CommentsDrawer').then((m) => ({ default: m.CommentsDrawer }))
);
const ShareActionSheet = React.lazy(() =>
  import('./ShareActionSheet').then((m) => ({ default: m.ShareActionSheet }))
);
const AudioDetailModal = React.lazy(() =>
  import('./AudioDetailModal').then((m) => ({ default: m.AudioDetailModal }))
);

interface HomeFeedProps {
  currentUser: UserProfile | null;
  defaultMuted: boolean;
  allowWatermarkDownload: boolean;
  externalPause?: boolean;
  onRequireAuth: () => void;
  onOpenProfile: (username: string) => void;
  onOpenAudioOwner?: (
    owner: AudioOwnerSummary,
    context?: { soundTitle?: string; coverUrl?: string }
  ) => void;
  onOpenDiscoverTag: (tag: string) => void;
  onOpenLive: () => void;
  onOpenDemo3D?: () => void;
  onStartDuet: (post: VideoPost) => void;
  onStartStitch: (post: VideoPost, stitchStart: number, stitchEnd: number) => void;
  onEditPost: (post: VideoPost) => void;
  onUseSound?: (sound: SoundTrack) => void;
  refreshSignal: number;
}

const FEED_PAGE_SIZE = 12;

interface FeedVideoElementProps {
  postId: string;
  idx: number;
  videoUrl: string;
  coverUrl?: string;
  preload: 'auto' | 'metadata' | 'none';
  muted: boolean;
  isReady: boolean;
  hasCover: boolean;
  filterCss?: string;
  onMountVideo: (postId: string, el: HTMLVideoElement) => void;
  onUnmountVideo: (postId: string, el: HTMLVideoElement) => void;
  onLoadedMetadata: (postId: string, idx: number, el: HTMLVideoElement) => void;
  onLoadedData: (postId: string, idx: number, el: HTMLVideoElement) => void;
  onCanPlay: (postId: string, idx: number, el: HTMLVideoElement) => void;
  onTimeUpdate: (postId: string, idx: number, el: HTMLVideoElement) => void;
  onWaiting: (postId: string, idx: number) => void;
  onStalled: (postId: string, idx: number) => void;
  onPlaying: (postId: string, idx: number, el: HTMLVideoElement) => void;
  onPause: (postId: string, idx: number, el: HTMLVideoElement) => void;
  onEnded: (postId: string, idx: number, el: HTMLVideoElement) => void;
  onError: (postId: string, idx: number, el: HTMLVideoElement) => void;
}

const FeedVideoElement: React.FC<FeedVideoElementProps> = React.memo(
  ({
    postId,
    idx,
    videoUrl,
    coverUrl,
    preload,
    muted,
    isReady,
    hasCover,
    filterCss,
    onMountVideo,
    onUnmountVideo,
    onLoadedMetadata,
    onLoadedData,
    onCanPlay,
    onTimeUpdate,
    onWaiting,
    onStalled,
    onPlaying,
    onPause,
    onEnded,
    onError,
  }) => {
    const elRef = useRef<HTMLVideoElement | null>(null);
    const idxRef = useRef(idx);
    idxRef.current = idx;

    useEffect(() => {
      const el = elRef.current;
      if (!el) return;
      onMountVideo(postId, el);
      return () => {
        onUnmountVideo(postId, el);
      };
    }, [postId, videoUrl, onMountVideo, onUnmountVideo]);

    useEffect(() => {
      const el = elRef.current;
      if (el && el.muted !== muted) {
        el.muted = muted;
      }
    }, [muted]);

    return (
      <video
        ref={elRef}
        src={videoUrl}
        poster={coverUrl || undefined}
        loop
        playsInline
        preload={preload}
        muted={muted}
        onLoadedMetadata={(e) => onLoadedMetadata(postId, idxRef.current, e.currentTarget)}
        onLoadedData={(e) => onLoadedData(postId, idxRef.current, e.currentTarget)}
        onCanPlay={(e) => onCanPlay(postId, idxRef.current, e.currentTarget)}
        onTimeUpdate={(e) => onTimeUpdate(postId, idxRef.current, e.currentTarget)}
        onWaiting={() => onWaiting(postId, idxRef.current)}
        onStalled={() => onStalled(postId, idxRef.current)}
        onPlaying={(e) => onPlaying(postId, idxRef.current, e.currentTarget)}
        onPause={(e) => onPause(postId, idxRef.current, e.currentTarget)}
        onEnded={(e) => onEnded(postId, idxRef.current, e.currentTarget)}
        onError={(e) => onError(postId, idxRef.current, e.currentTarget)}
        style={{ filter: filterCss || undefined }}
        className={`absolute inset-0 w-full h-full object-cover object-center block transition-opacity duration-150 ${
          isReady || !hasCover ? 'opacity-100' : 'opacity-0'
        }`}
      />
    );
  }
);

FeedVideoElement.displayName = 'FeedVideoElement';

export const HomeFeed: React.FC<HomeFeedProps> = ({
  currentUser,
  defaultMuted,
  allowWatermarkDownload,
  externalPause = false,
  onRequireAuth,
  onOpenProfile,
  onOpenAudioOwner,
  onOpenDiscoverTag,
  onOpenLive,
  onOpenDemo3D,
  onStartDuet,
  onStartStitch,
  onEditPost,
  onUseSound,
  refreshSignal,
}) => {
  const { t, fmt, translateError, language } = useI18n();
  const [tab, setTab] = useState<FeedTab>('foryou');
  const [posts, setPosts] = useState<VideoPost[]>([]);
  const [liveStreams, setLiveStreams] = useState<LiveStreamRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  // Start muted on initial Feed entry so Android/iOS/Web autoplay policies always succeed immediately
  const [muted, setMuted] = useState<boolean>(() => Boolean(defaultMuted) || true);
  const [pausedMap, setPausedMap] = useState<Record<string, boolean>>({});
  const [bufferingId, setBufferingId] = useState<string | null>(null);
  const [activeVideoBuffered, setActiveVideoBuffered] = useState(false);
  const [videoErrors, setVideoErrors] = useState<Record<string, boolean>>({});
  const [videoReadyMap, setVideoReadyMap] = useState<Record<string, boolean>>({});
  const [commentPost, setCommentPost] = useState<VideoPost | null>(null);
  const [sharePost, setSharePost] = useState<VideoPost | null>(null);
  const [audioPost, setAudioPost] = useState<VideoPost | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [translatedCaptions, setTranslatedCaptions] = useState<Record<string, string>>({});
  const [translatingPostId, setTranslatingPostId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const viewedIds = useRef<Set<string>>(new Set());
  const downloadingRef = useRef(false);
  const deepLinkHandledRef = useRef(false);
  const nextPageRef = useRef(2);
  const hasMoreRef = useRef(true);
  const loadingMoreRef = useRef(false);
  const retryAttemptsRef = useRef<Record<string, number>>({});
  const playAttemptTokenRef = useRef<Record<string, number>>({});
  const playAttemptPendingRef = useRef<Record<string, { token: number; startedAt: number }>>({});
  const recoveryTimersRef = useRef<Record<string, number>>({});
  const bufferingShowTimersRef = useRef<Record<string, number>>({});
  const stallRecoveryTimersRef = useRef<Record<string, number>>({});
  const stallReloadedRef = useRef<Record<string, boolean>>({});
  const viewTrackTimerRef = useRef<number | null>(null);
  const postsRef = useRef(posts);
  const tabRef = useRef(tab);
  const activeIdxRef = useRef(0);
  const mutedRef = useRef(muted);
  const bufferingIdRef = useRef(bufferingId);
  const pausedMapRef = useRef(pausedMap);
  const videoReadyMapRef = useRef(videoReadyMap);
  const externalPauseRef = useRef(externalPause);
  const lastActivePostIdRef = useRef<string | null>(null);

  postsRef.current = posts;
  tabRef.current = tab;
  activeIdxRef.current = activeIdx;
  mutedRef.current = muted;
  bufferingIdRef.current = bufferingId;
  pausedMapRef.current = pausedMap;
  videoReadyMapRef.current = videoReadyMap;
  externalPauseRef.current = externalPause;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const markVideoReady = useCallback((postId: string) => {
    if (videoReadyMapRef.current[postId]) return;
    videoReadyMapRef.current = { ...videoReadyMapRef.current, [postId]: true };
    setVideoReadyMap((prev) => (prev[postId] ? prev : { ...prev, [postId]: true }));
  }, []);

  const setPostPausedState = useCallback((postId: string, paused: boolean) => {
    const currentlyPaused = Boolean(pausedMapRef.current[postId]);
    if (currentlyPaused === paused) return;
    if (paused) {
      pausedMapRef.current = { ...pausedMapRef.current, [postId]: true };
    } else {
      const nextRef = { ...pausedMapRef.current };
      delete nextRef[postId];
      pausedMapRef.current = nextRef;
    }
    setPausedMap((prev) => {
      if (paused) {
        return prev[postId] ? prev : { ...prev, [postId]: true };
      }
      if (!prev[postId]) return prev;
      const copy = { ...prev };
      delete copy[postId];
      return copy;
    });
  }, []);

  const clearRecoveryTimer = useCallback((postId: string) => {
    const timer = recoveryTimersRef.current[postId];
    if (timer !== undefined) {
      window.clearTimeout(timer);
      delete recoveryTimersRef.current[postId];
    }
  }, []);

  const clearBufferingTimers = useCallback((postId: string) => {
    const showTimer = bufferingShowTimersRef.current[postId];
    if (showTimer !== undefined) {
      window.clearTimeout(showTimer);
      delete bufferingShowTimersRef.current[postId];
    }
    const stallTimer = stallRecoveryTimersRef.current[postId];
    if (stallTimer !== undefined) {
      window.clearTimeout(stallTimer);
      delete stallRecoveryTimersRef.current[postId];
    }
    if (bufferingIdRef.current === postId) {
      setBufferingId(null);
    }
  }, []);

  const isPostShouldPlay = useCallback((postId: string) => {
    const activePost = postsRef.current[activeIdxRef.current];
    return (
      activePost?.id === postId &&
      !pausedMapRef.current[postId] &&
      !externalPauseRef.current &&
      tabRef.current !== 'live'
    );
  }, []);

  const attemptPlayVideo = useCallback(
    (
      postId: string,
      vid: HTMLVideoElement | null,
      options?: { allowRecovery?: boolean; force?: boolean }
    ) => {
      const allowRecovery = options?.allowRecovery ?? true;
      const force = options?.force ?? false;
      if (!vid || !vid.isConnected || !vid.getAttribute('src')) return;
      if (!isPostShouldPlay(postId)) {
        if (!vid.paused) vid.pause();
        vid.muted = true;
        return;
      }

      vid.playsInline = true;
      vid.loop = true;
      vid.muted = mutedRef.current;

      // Avoid redundant play() calls if already playing smoothly
      if (!force && !vid.paused && !vid.ended) {
        if (vid.readyState >= 2) {
          markVideoReady(postId);
        }
        if (vid.readyState >= 3) {
          clearBufferingTimers(postId);
          setActiveVideoBuffered(true);
        }
        return;
      }

      const pending = playAttemptPendingRef.current[postId];
      if (!force && pending && Date.now() - pending.startedAt < 350) {
        return;
      }

      if (force) {
        clearRecoveryTimer(postId);
      }

      const token = (playAttemptTokenRef.current[postId] || 0) + 1;
      playAttemptTokenRef.current[postId] = token;
      playAttemptPendingRef.current[postId] = { token, startedAt: Date.now() };

      const handlePlaySuccess = () => {
        if (playAttemptPendingRef.current[postId]?.token === token) {
          delete playAttemptPendingRef.current[postId];
        }
        if (playAttemptTokenRef.current[postId] !== token) {
          if (!isPostShouldPlay(postId)) {
            if (!vid.paused) vid.pause();
            vid.muted = true;
          }
          return;
        }
        clearRecoveryTimer(postId);
        retryAttemptsRef.current[postId] = 0;
        if (!isPostShouldPlay(postId)) {
          if (!vid.paused) vid.pause();
          vid.muted = true;
          return;
        }
        if (vid.readyState >= 2) {
          markVideoReady(postId);
        }
        if (vid.readyState >= 3) {
          clearBufferingTimers(postId);
          setActiveVideoBuffered(true);
        }
      };

      const handlePlayFailure = (err: unknown) => {
        if (playAttemptPendingRef.current[postId]?.token === token) {
          delete playAttemptPendingRef.current[postId];
        }
        if (playAttemptTokenRef.current[postId] !== token) return;
        if (!isPostShouldPlay(postId) || !vid.isConnected || !vid.getAttribute('src')) return;

        // Automatic fallback to muted autoplay if browser blocked unmuted playback
        if (!vid.muted) {
          vid.muted = true;
          mutedRef.current = true;
          setMuted(true);
          const mutedAttempt = vid.play();
          if (mutedAttempt && typeof mutedAttempt.then === 'function') {
            mutedAttempt.then(handlePlaySuccess).catch((fallbackErr) => {
              if (playAttemptTokenRef.current[postId] !== token) return;
              if (!isPostShouldPlay(postId) || !vid.isConnected) return;
              if (allowRecovery && !recoveryTimersRef.current[postId]) {
                recoveryTimersRef.current[postId] = window.setTimeout(() => {
                  delete recoveryTimersRef.current[postId];
                  attemptPlayVideo(postId, videoRefs.current[postId] ?? null, {
                    allowRecovery: false,
                    force: true,
                  });
                }, 220);
              } else if (
                !allowRecovery &&
                (fallbackErr as Error)?.name === 'NotAllowedError'
              ) {
                setPostPausedState(postId, true);
              }
            });
          } else {
            handlePlaySuccess();
          }
          return;
        }

        if (allowRecovery && !recoveryTimersRef.current[postId]) {
          recoveryTimersRef.current[postId] = window.setTimeout(() => {
            delete recoveryTimersRef.current[postId];
            attemptPlayVideo(postId, videoRefs.current[postId] ?? null, {
              allowRecovery: false,
              force: true,
            });
          }, 220);
        } else if (!allowRecovery && (err as Error)?.name === 'NotAllowedError') {
          setPostPausedState(postId, true);
        }
      };

      try {
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(handlePlaySuccess).catch(handlePlayFailure);
        } else {
          handlePlaySuccess();
        }
      } catch (syncErr) {
        handlePlayFailure(syncErr);
      }
    },
    [clearBufferingTimers, clearRecoveryTimer, isPostShouldPlay, markVideoReady, setPostPausedState]
  );

  const fetchFeed = useCallback(async () => {
    setLoading(true);
    setError(null);
    nextPageRef.current = 2;
    hasMoreRef.current = true;
    loadingMoreRef.current = false;
    retryAttemptsRef.current = {};
    playAttemptPendingRef.current = {};
    stallReloadedRef.current = {};
    pausedMapRef.current = {};
    videoReadyMapRef.current = {};
    setActiveVideoBuffered(false);
    setVideoErrors({});
    setVideoReadyMap({});
    setPausedMap({});
    try {
      if (tab === 'live') {
        const res = await apiFetch<{ streams: LiveStreamRoom[] }>('/api/live');
        setLiveStreams(res.streams);
      } else {
        const res = await apiFetch<{ posts: VideoPost[] }>(
          `/api/posts?tab=${tab}&page=1&limit=${FEED_PAGE_SIZE}`
        );
        hasMoreRef.current = res.posts.length >= FEED_PAGE_SIZE;
        let nextPosts = res.posts;
        if (tab === 'foryou' && !deepLinkHandledRef.current) {
          deepLinkHandledRef.current = true;
          const targetId = new URLSearchParams(window.location.search).get('video');
          if (targetId) {
            const idx = nextPosts.findIndex((p) => p.id === targetId);
            if (idx > 0) {
              const target = nextPosts[idx];
              nextPosts = [target, ...nextPosts.slice(0, idx), ...nextPosts.slice(idx + 1)];
            } else if (idx === -1) {
              try {
                const singleRes = await apiFetch<{ post: VideoPost }>(
                  `/api/posts/${encodeURIComponent(targetId)}`
                );
                if (singleRes?.post) {
                  nextPosts = [singleRes.post, ...nextPosts];
                }
              } catch {
                // Abaikan jika video deep-link tidak tersedia
              }
            }
          }
        }
        const seen = new Set<string>();
        const dedupedPosts = nextPosts.filter((p) => {
          if (!p?.id || seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        });
        lastActivePostIdRef.current = dedupedPosts[0]?.id ?? null;
        activeIdxRef.current = 0;
        postsRef.current = dedupedPosts;
        setPosts(dedupedPosts);
        setActiveIdx(0);
        if (containerRef.current) {
          containerRef.current.scrollTop = 0;
        }
      }
    } catch (err) {
      setError(translateError((err as Error).message));
    } finally {
      setLoading(false);
    }
  }, [tab, refreshSignal, currentUser?.id, translateError]);

  const loadMoreFeed = useCallback(async () => {
    if (tab === 'live' || loadingMoreRef.current || !hasMoreRef.current) return;
    loadingMoreRef.current = true;
    const pageToFetch = nextPageRef.current;
    try {
      const res = await apiFetch<{ posts: VideoPost[] }>(
        `/api/posts?tab=${tab}&page=${pageToFetch}&limit=${FEED_PAGE_SIZE}`
      );
      if (res.posts.length < FEED_PAGE_SIZE) {
        hasMoreRef.current = false;
      }
      if (res.posts.length > 0) {
        nextPageRef.current = pageToFetch + 1;
        setPosts((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          const appended = res.posts.filter((item) => item?.id && !seen.has(item.id));
          return appended.length > 0 ? [...prev, ...appended] : prev;
        });
      }
    } catch {
      // Preserve loaded slides on transient pagination error
    } finally {
      loadingMoreRef.current = false;
    }
  }, [tab]);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  // Sinkronkan perubahan foto/nama profil pemilik konten atau pemilik audio secara instan tanpa menimpa pemilik audio lain
  useEffect(() => {
    if (!currentUser?.id) return;
    setPosts((prev) => {
      let changed = false;
      const next = prev.map((p) => {
        let updated = p;
        if (p.authorId === currentUser.id && p.author.avatarUrl !== currentUser.avatarUrl) {
          changed = true;
          updated = {
            ...updated,
            author: {
              ...updated.author,
              avatarUrl: currentUser.avatarUrl,
              displayName: currentUser.displayName,
              username: currentUser.username,
            },
          };
        }
        const ownsAudio =
          p.soundOwner?.id === currentUser.id ||
          p.soundOwner?.ownerId === currentUser.id ||
          p.soundOwner?.userId === currentUser.id;
        if (
          ownsAudio &&
          p.soundOwner &&
          p.soundOwner.avatarUrl !== currentUser.avatarUrl
        ) {
          changed = true;
          updated = {
            ...updated,
            soundOwner: {
              ...p.soundOwner,
              avatarUrl: currentUser.avatarUrl,
              displayName: currentUser.displayName,
              username: currentUser.username,
            },
          };
        }
        return updated;
      });
      return changed ? next : prev;
    });
  }, [currentUser?.id, currentUser?.avatarUrl, currentUser?.displayName, currentUser?.username]);

  const activateSlide = useCallback(
    (nextIdx: number) => {
      const clampedIdx = Math.max(0, Math.min(postsRef.current.length - 1, nextIdx));
      const nextPost = postsRef.current[clampedIdx];
      const nextId = nextPost?.id ?? null;
      activeIdxRef.current = clampedIdx;
      if (nextId && lastActivePostIdRef.current !== nextId) {
        lastActivePostIdRef.current = nextId;
        setPostPausedState(nextId, false);
        const nextVid = videoRefs.current[nextId];
        setActiveVideoBuffered(Boolean(nextVid && nextVid.readyState >= 3));
        setBufferingId(null);
      }
      setActiveIdx((cur) => (cur === clampedIdx ? cur : clampedIdx));
    },
    [setPostPausedState]
  );

  // IntersectionObserver + MutationObserver + scroll settle guarantees ONLY the dominant slide plays cleanly across pagination
  useEffect(() => {
    if (tab === 'live' || loading || Boolean(error) || posts.length === 0) return;
    const root = containerRef.current;
    if (!root) return;

    let rafId: number | null = null;
    const measureDominantSlide = () => {
      const rootRect = root.getBoundingClientRect();
      if (rootRect.height <= 0) return;
      const slides = root.querySelectorAll<HTMLElement>('[data-feed-slide="true"]');
      let bestIdx = -1;
      let bestOverlap = 0;
      slides.forEach((slide) => {
        const idx = Number(slide.dataset.index);
        if (!Number.isFinite(idx)) return;
        const r = slide.getBoundingClientRect();
        const overlap = Math.max(
          0,
          Math.min(r.bottom, rootRect.bottom) - Math.max(r.top, rootRect.top)
        );
        if (overlap > bestOverlap) {
          bestOverlap = overlap;
          bestIdx = idx;
        }
      });
      if (bestIdx >= 0) {
        activateSlide(bestIdx);
      }
    };

    const scheduleDominantMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measureDominantSlide();
      });
    };

    const observer = new IntersectionObserver(
      () => {
        scheduleDominantMeasure();
      },
      { root, threshold: [0.15, 0.4, 0.55, 0.75, 0.9] }
    );

    const observedSlides = new WeakSet<Element>();
    const observeAllSlides = () => {
      root.querySelectorAll('[data-feed-slide="true"]').forEach((el) => {
        if (!observedSlides.has(el)) {
          observedSlides.add(el);
          observer.observe(el);
        }
      });
    };
    observeAllSlides();

    const mutationObserver = new MutationObserver(() => {
      observeAllSlides();
      scheduleDominantMeasure();
    });
    mutationObserver.observe(root, { childList: true });

    let scrollTimer: number | null = null;
    const onScrollSettle = () => {
      if (scrollTimer !== null) {
        window.clearTimeout(scrollTimer);
        scrollTimer = null;
      }
      measureDominantSlide();
    };

    const onScroll = () => {
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(measureDominantSlide, 90);
    };

    root.addEventListener('scroll', onScroll, { passive: true });
    root.addEventListener('scrollend', onScrollSettle, { passive: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      root.removeEventListener('scroll', onScroll);
      root.removeEventListener('scrollend', onScrollSettle);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
    };
  }, [tab, loading, error, posts.length === 0, activateSlide]);

  // Preload next feed page seamlessly before user reaches the final slide
  useEffect(() => {
    if (tab === 'live' || posts.length === 0) return;
    if (activeIdx >= posts.length - 3 && hasMoreRef.current) {
      void loadMoreFeed();
    }
  }, [activeIdx, posts.length, tab, loadMoreFeed]);

  const activePostId = posts[activeIdx]?.id ?? null;
  const activePostPaused = activePostId ? Boolean(pausedMap[activePostId]) : false;

  // Enforce single active video playback: stop & silence every other video without triggering redundant play() calls
  useEffect(() => {
    if (viewTrackTimerRef.current !== null) {
      window.clearTimeout(viewTrackTimerRef.current);
      viewTrackTimerRef.current = null;
    }
    const currentPosts = postsRef.current;
    currentPosts.forEach((p) => {
      const vid = videoRefs.current[p.id];
      if (!vid) return;

      if (p.id === activePostId && !activePostPaused && !externalPause && tab !== 'live') {
        attemptPlayVideo(p.id, vid);
        if (!viewedIds.current.has(p.id)) {
          const targetId = p.id;
          viewTrackTimerRef.current = window.setTimeout(() => {
            viewTrackTimerRef.current = null;
            const currentActive = postsRef.current[activeIdxRef.current];
            if (currentActive?.id !== targetId || viewedIds.current.has(targetId)) return;
            viewedIds.current.add(targetId);
            apiFetch<{ viewsCount: number }>(`/api/posts/${targetId}/view`, { method: 'POST' })
              .then((r) => {
                setPosts((prev) =>
                  prev.map((item) =>
                    item.id === targetId ? { ...item, viewsCount: r.viewsCount } : item
                  )
                );
              })
              .catch(() => undefined);
          }, 450);
        }
      } else {
        clearRecoveryTimer(p.id);
        clearBufferingTimers(p.id);
        playAttemptTokenRef.current[p.id] = (playAttemptTokenRef.current[p.id] || 0) + 1;
        delete playAttemptPendingRef.current[p.id];
        if (!vid.paused) {
          vid.pause();
        }
        if (p.id !== activePostId || externalPause || tab === 'live') {
          vid.muted = true;
        }
      }
    });
  }, [
    activePostId,
    activePostPaused,
    externalPause,
    tab,
    attemptPlayVideo,
    clearBufferingTimers,
    clearRecoveryTimer,
  ]);

  // Sync mute state cleanly without calling play() repeatedly
  useEffect(() => {
    postsRef.current.forEach((p) => {
      const vid = videoRefs.current[p.id];
      if (!vid) return;
      vid.muted =
        p.id === activePostId && tab !== 'live' && !externalPause ? muted : true;
    });
  }, [muted, activePostId, externalPause, tab]);

  // Auto-recover active playback when tab/app returns to foreground on mobile
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (tabRef.current === 'live' || externalPauseRef.current) return;
      const activePost = postsRef.current[activeIdxRef.current];
      if (!activePost || pausedMapRef.current[activePost.id]) return;
      const vid = videoRefs.current[activePost.id];
      if (vid && vid.paused) {
        attemptPlayVideo(activePost.id, vid, { force: true });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [attemptPlayVideo]);

  useEffect(() => {
    return () => {
      Object.values(recoveryTimersRef.current).forEach((timerId) => window.clearTimeout(timerId));
      recoveryTimersRef.current = {};
      Object.values(bufferingShowTimersRef.current).forEach((timerId) =>
        window.clearTimeout(timerId)
      );
      bufferingShowTimersRef.current = {};
      Object.values(stallRecoveryTimersRef.current).forEach((timerId) =>
        window.clearTimeout(timerId)
      );
      stallRecoveryTimersRef.current = {};
      if (viewTrackTimerRef.current !== null) {
        window.clearTimeout(viewTrackTimerRef.current);
        viewTrackTimerRef.current = null;
      }
    };
  }, []);

  const handleMountVideo = useCallback(
    (postId: string, el: HTMLVideoElement) => {
      videoRefs.current[postId] = el;
      if (el.readyState >= 2) {
        markVideoReady(postId);
      }
      if (isPostShouldPlay(postId)) {
        if (el.readyState >= 3) {
          setActiveVideoBuffered(true);
        }
        attemptPlayVideo(postId, el);
      }
    },
    [attemptPlayVideo, isPostShouldPlay, markVideoReady]
  );

  const handleUnmountVideo = useCallback(
    (postId: string, el: HTMLVideoElement) => {
      clearRecoveryTimer(postId);
      clearBufferingTimers(postId);
      playAttemptTokenRef.current[postId] = (playAttemptTokenRef.current[postId] || 0) + 1;
      delete playAttemptPendingRef.current[postId];
      if (!el.paused) {
        el.pause();
      }
      el.muted = true;
      el.removeAttribute('src');
      el.load();
      if (videoRefs.current[postId] === el) {
        delete videoRefs.current[postId];
      }
      if (videoReadyMapRef.current[postId]) {
        const nextReady = { ...videoReadyMapRef.current };
        delete nextReady[postId];
        videoReadyMapRef.current = nextReady;
      }
      setVideoReadyMap((prev) => {
        if (!prev[postId]) return prev;
        const copy = { ...prev };
        delete copy[postId];
        return copy;
      });
    },
    [clearBufferingTimers, clearRecoveryTimer]
  );

  const handleVideoLoadedMetadata = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      if (el.readyState >= 2) {
        markVideoReady(postId);
      }
      if (activeIdxRef.current === idx && isPostShouldPlay(postId) && el.paused) {
        attemptPlayVideo(postId, el);
      }
    },
    [attemptPlayVideo, isPostShouldPlay, markVideoReady]
  );

  const handleVideoLoadedData = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      markVideoReady(postId);
      if (activeIdxRef.current === idx) {
        if (el.readyState >= 3) {
          clearBufferingTimers(postId);
          setActiveVideoBuffered(true);
        }
        if (isPostShouldPlay(postId) && el.paused) {
          attemptPlayVideo(postId, el);
        }
      }
    },
    [attemptPlayVideo, clearBufferingTimers, isPostShouldPlay, markVideoReady]
  );

  const handleVideoCanPlay = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      markVideoReady(postId);
      retryAttemptsRef.current[postId] = 0;
      if (activeIdxRef.current === idx) {
        if (el.readyState >= 3) {
          clearBufferingTimers(postId);
          setActiveVideoBuffered(true);
        }
        if (isPostShouldPlay(postId) && el.paused) {
          attemptPlayVideo(postId, el);
        }
      }
    },
    [attemptPlayVideo, clearBufferingTimers, isPostShouldPlay, markVideoReady]
  );

  const handleVideoTimeUpdate = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      clearBufferingTimers(postId);
      if (el.currentTime > 0 || el.readyState >= 2) {
        markVideoReady(postId);
      }
      if (activeIdxRef.current === idx && el.readyState >= 3) {
        setActiveVideoBuffered(true);
      }
    },
    [clearBufferingTimers, markVideoReady]
  );

  const scheduleBufferingAndStallRecovery = useCallback(
    (postId: string, idx: number) => {
      if (
        activeIdxRef.current !== idx ||
        pausedMapRef.current[postId] ||
        externalPauseRef.current ||
        tabRef.current === 'live'
      ) {
        return;
      }

      if (
        bufferingIdRef.current !== postId &&
        bufferingShowTimersRef.current[postId] === undefined
      ) {
        bufferingShowTimersRef.current[postId] = window.setTimeout(() => {
          delete bufferingShowTimersRef.current[postId];
          const el = videoRefs.current[postId];
          if (el && el.readyState < 3 && isPostShouldPlay(postId)) {
            setBufferingId(postId);
          }
        }, 320);
      }

      if (stallRecoveryTimersRef.current[postId] === undefined) {
        stallRecoveryTimersRef.current[postId] = window.setTimeout(() => {
          delete stallRecoveryTimersRef.current[postId];
          const el = videoRefs.current[postId];
          if (!el || !el.isConnected || el.ended || !isPostShouldPlay(postId)) return;
          if (el.readyState >= 3 && !el.paused) {
            clearBufferingTimers(postId);
            return;
          }
          // Only reload stream if browser genuinely failed to fetch metadata/frames and stopped loading
          if (
            el.readyState === 0 &&
            el.networkState !== HTMLMediaElement.NETWORK_LOADING &&
            !stallReloadedRef.current[postId] &&
            el.getAttribute('src')
          ) {
            stallReloadedRef.current[postId] = true;
            el.load();
          }
          attemptPlayVideo(postId, el, { allowRecovery: false, force: true });
        }, 3200);
      }
    },
    [attemptPlayVideo, clearBufferingTimers, isPostShouldPlay]
  );

  const handleVideoWaiting = useCallback(
    (postId: string, idx: number) => {
      scheduleBufferingAndStallRecovery(postId, idx);
    },
    [scheduleBufferingAndStallRecovery]
  );

  const handleVideoStalled = useCallback(
    (postId: string, idx: number) => {
      scheduleBufferingAndStallRecovery(postId, idx);
    },
    [scheduleBufferingAndStallRecovery]
  );

  const handleVideoPlaying = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      if (activeIdxRef.current !== idx || !isPostShouldPlay(postId)) {
        if (!el.paused) el.pause();
        el.muted = true;
        return;
      }
      clearRecoveryTimer(postId);
      clearBufferingTimers(postId);
      retryAttemptsRef.current[postId] = 0;
      setActiveVideoBuffered(true);
      markVideoReady(postId);
    },
    [clearBufferingTimers, clearRecoveryTimer, isPostShouldPlay, markVideoReady]
  );

  const handleVideoPause = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      if (
        el.ended ||
        activeIdxRef.current !== idx ||
        pausedMapRef.current[postId] ||
        externalPauseRef.current ||
        tabRef.current === 'live' ||
        document.visibilityState !== 'visible'
      ) {
        return;
      }
      // Recover if browser or OS unexpectedly paused the active unpaused video
      if (!recoveryTimersRef.current[postId]) {
        recoveryTimersRef.current[postId] = window.setTimeout(() => {
          delete recoveryTimersRef.current[postId];
          const currentEl = videoRefs.current[postId];
          if (currentEl && currentEl.paused && isPostShouldPlay(postId)) {
            attemptPlayVideo(postId, currentEl, { allowRecovery: false, force: true });
          }
        }, 180);
      }
    },
    [attemptPlayVideo, isPostShouldPlay]
  );

  const handleVideoEnded = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      if (activeIdxRef.current === idx && isPostShouldPlay(postId)) {
        try {
          el.currentTime = 0;
        } catch {
          // Ignore seek error
        }
        attemptPlayVideo(postId, el, { force: true });
      }
    },
    [attemptPlayVideo, isPostShouldPlay]
  );

  const handleVideoError = useCallback(
    (postId: string, idx: number, el: HTMLVideoElement) => {
      if (!el.isConnected || !el.getAttribute('src')) return;
      if (el.error?.code === MediaError.MEDIA_ERR_ABORTED) return;
      clearBufferingTimers(postId);
      const attempts = retryAttemptsRef.current[postId] || 0;
      if (attempts < 2) {
        retryAttemptsRef.current[postId] = attempts + 1;
        window.setTimeout(() => {
          if (el.isConnected && el.getAttribute('src')) {
            el.load();
            if (activeIdxRef.current === idx && isPostShouldPlay(postId)) {
              attemptPlayVideo(postId, el, { force: true });
            }
          }
        }, 350 * (attempts + 1));
        return;
      }
      setVideoErrors((prev) => ({ ...prev, [postId]: true }));
    },
    [attemptPlayVideo, clearBufferingTimers, isPostShouldPlay]
  );

  const handleTogglePlay = (postId: string) => {
    const slideIdx = postsRef.current.findIndex((p) => p.id === postId);
    if (slideIdx !== -1 && activeIdxRef.current !== slideIdx) {
      activateSlide(slideIdx);
    }

    if (videoErrors[postId]) {
      retryAttemptsRef.current[postId] = 0;
      stallReloadedRef.current[postId] = false;
      setPostPausedState(postId, false);
      setVideoErrors((prev) => ({ ...prev, [postId]: false }));
      return;
    }

    const vid = videoRefs.current[postId] ?? null;
    const currentlyMarkedPaused = Boolean(pausedMapRef.current[postId]);

    // If marked playing but browser left video paused, tapping recovers playback synchronously inside user gesture
    if (!currentlyMarkedPaused && vid && vid.paused) {
      attemptPlayVideo(postId, vid, { force: true, allowRecovery: true });
      return;
    }

    const nextPaused = !currentlyMarkedPaused;
    setPostPausedState(postId, nextPaused);
    if (vid) {
      if (nextPaused) {
        clearRecoveryTimer(postId);
        clearBufferingTimers(postId);
        playAttemptTokenRef.current[postId] = (playAttemptTokenRef.current[postId] || 0) + 1;
        delete playAttemptPendingRef.current[postId];
        if (!vid.paused) vid.pause();
      } else {
        attemptPlayVideo(postId, vid, { force: true, allowRecovery: true });
      }
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    const activePost = postsRef.current[activeIdxRef.current];
    if (activePost && tabRef.current !== 'live' && !externalPauseRef.current) {
      const vid = videoRefs.current[activePost.id];
      if (vid) {
        vid.muted = nextMuted;
        if (!pausedMapRef.current[activePost.id] && vid.paused) {
          attemptPlayVideo(activePost.id, vid, { force: true, allowRecovery: true });
        }
      }
    }
  };

  const handleStarLike = async (post: VideoPost) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      const res = await apiFetch<{ isLiked: boolean; likesCount: number }>(
        `/api/posts/${post.id}/like`,
        { method: 'POST' }
      );
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, isLiked: res.isLiked, likesCount: res.likesCount } : p
        )
      );
    } catch (err) {
      showToast(translateError((err as Error).message));
    }
  };

  const handleSave = async (post: VideoPost) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      const res = await apiFetch<{ isSaved: boolean; savesCount: number }>(
        `/api/posts/${post.id}/save`,
        { method: 'POST' }
      );
      if (isSupabaseConfigured) {
        void syncSavedPostToSupabase(post.id, currentUser.id, res.isSaved);
      }
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, isSaved: res.isSaved, savesCount: res.savesCount } : p
        )
      );
      showToast(res.isSaved ? t.feed.savedFavoriteToast : t.feed.removedFavoriteToast);
    } catch (err) {
      showToast(translateError((err as Error).message));
    }
  };

  const handleFollow = async (authorId: string) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      const res = await apiFetch<{ isFollowing: boolean }>(`/api/profiles/${authorId}/follow`, {
        method: 'POST',
      });
      setPosts((prev) =>
        prev.map((p) =>
          p.authorId === authorId
            ? { ...p, author: { ...p.author, isFollowing: res.isFollowing } }
            : p
        )
      );
    } catch (err) {
      showToast(translateError((err as Error).message));
    }
  };

  const handleTranslateCaption = async (post: VideoPost) => {
    if (translatedCaptions[post.id]) {
      setTranslatedCaptions((prev) => {
        const next = { ...prev };
        delete next[post.id];
        return next;
      });
      return;
    }
    if (!post.caption?.trim() || translatingPostId === post.id) return;
    setTranslatingPostId(post.id);
    try {
      const targetLang =
        language === 'hi'
          ? 'HI'
          : language === 'es'
            ? 'ES'
            : language === 'fr'
              ? 'FR'
              : language === 'it'
                ? 'IT'
                : language === 'de'
                  ? 'DE'
                  : language === 'nl'
                    ? 'NL'
                    : language === 'pl'
                      ? 'PL'
                      : language === 'pt-BR'
                ? 'PT-BR'
                : language === 'pt' || language === 'pt-PT'
                  ? 'PT-PT'
                  : language === 'ar'
                    ? 'AR'
                    : language === 'zh-CN'
                      ? 'ZH'
                      : language === 'th'
                        ? 'TH'
                        : language === 'ru'
                          ? 'RU'
                          : language === 'ko'
                            ? 'KO'
                            : language === 'tr'
                              ? 'TR'
                              : language === 'ja'
                                ? 'JA'
                                : language === 'vi'
                                  ? 'VI'
                                  : language === 'bn'
                                    ? 'BN'
                                    : language === 'ms'
                                      ? 'MS'
                                      : language === 'id'
                                        ? 'ID'
                                        : language === 'sw'
                                          ? 'SW'
                                          : language === 'fil'
                                            ? 'TL'
                                            : language === 'my'
                                              ? 'MY'
                                              : language === 'km'
                                                ? 'KM'
                                                : language === 'lo'
                                                  ? 'LO'
                                                  : language === 'ne'
                                                    ? 'NE'
                                                    : language === 'ur'
                                                      ? 'UR'
                                                      : language === 'pa'
                                                        ? 'PA'
                                                        : language === 'ps'
                                                          ? 'PS'
                                                          : language === 'fa'
                                                            ? 'FA'
                                                            : language === 'si'
                                                              ? 'SI'
                                                              : language === 'yo'
                                                                ? 'YO'
                                                                : language === 'el'
                                                                  ? 'EL'
                                                                  : language === 'sq'
                                                                    ? 'SQ'
                                                                    : language === 'da'
                                                                      ? 'DA'
                                                                      : language === 'sv'
                                                                        ? 'SV'
                                                                        : language === 'nb'
                                                                          ? 'NB'
                                                                          : 'EN';
      const translated = await translateCaptionWithDeepL(post.caption, targetLang);
      if (translated) {
        setTranslatedCaptions((prev) => ({ ...prev, [post.id]: translated }));
      }
    } catch (err) {
      showToast(translateError((err as Error).message));
    } finally {
      setTranslatingPostId((cur) => (cur === post.id ? null : cur));
    }
  };

  const handleDownloadWatermarked = async (post: VideoPost) => {
    if (!post.allowDownload) {
      showToast(t.feed.downloadDisabledToast);
      return;
    }
    if (downloadingRef.current) {
      showToast(t.feed.downloadBusyToast);
      return;
    }
    downloadingRef.current = true;
    setIsDownloading(true);
    showToast(t.feed.downloadPreparingToast);
    try {
      const { downloadVideoWithJivLawWatermark } = await import('../utils/watermarkDownload');
      await downloadVideoWithJivLawWatermark(
        post.videoUrl,
        post.author.username,
        allowWatermarkDownload,
        post.id,
        {
          textOverlay: post.textOverlay,
          filterPreset: post.filterPreset,
        }
      );
      showToast(t.feed.downloadSuccessToast);
      setSharePost(null);
    } catch (err) {
      const rawMsg = (err as Error).message;
      showToast(rawMsg ? translateError(rawMsg) : t.feed.downloadFailedToast);
    } finally {
      downloadingRef.current = false;
      setIsDownloading(false);
    }
  };

  return (
    <div className="relative w-[100vw] h-[100dvh] min-h-[100dvh] m-0 p-0 overflow-hidden bg-transparent">
      {/* Top Bar Tabs (Hanya pada Beranda, transparan tanpa background) */}
      <div className="fixed top-0 left-0 right-0 z-30 pt-safe px-3 py-2 flex items-center justify-center pointer-events-none bg-transparent">
        <div className="pointer-events-auto inline-flex items-center gap-5">
          {(
            [
              { id: 'live', label: t.feed.liveBadge },
              { id: 'foryou', label: t.feed.forYouTab },
              { id: 'following', label: t.feed.followingTab },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[40px] px-1 text-sm font-semibold transition whitespace-nowrap shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] border-b-2 ${
                tab === item.id
                  ? tab === 'live'
                    ? 'text-slate-900 dark:text-white border-cyan-400 dark:border-cyan-300'
                    : 'text-white border-cyan-300'
                  : tab === 'live'
                  ? 'text-slate-600 dark:text-white/70 border-transparent hover:text-slate-900 dark:hover:text-white'
                  : 'text-white/70 border-transparent hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="pointer-events-auto absolute end-3 top-3 mt-safe flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenDiscoverTag('')}
            aria-label={t.common.search}
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center bg-transparent hover:text-cyan-300 hover:scale-110 transition drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
              tab === 'live' ? 'text-slate-900 dark:text-white' : 'text-white'
            }`}
          >
            <Search className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? t.feed.unmuteAudioAria : t.feed.muteAudioAria}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-transparent text-white hover:scale-110 transition drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
          >
            {muted ? <VolumeX className="w-6 h-6 text-pink-300" /> : <Volume2 className="w-6 h-6 text-cyan-300" />}
          </button>
        </div>
      </div>

      {toast && (
        <div className="fixed top-16 mt-safe z-40 rounded-xl holo-glass holo-border px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* LIVE TAB */}
      {tab === 'live' ? (
        <div className="w-full h-full pt-safe flex flex-col overflow-y-auto overscroll-contain">
          <div className="w-full flex-1 pt-14 pb-20 px-3 flex flex-col gap-4 text-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{t.feed.liveSectionTitle}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {t.feed.liveSectionDesc}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenDemo3D && (
                  <button
                    type="button"
                    onClick={onOpenDemo3D}
                    data-testid="feed-live-demo-3d-btn"
                    className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-amber-400/20 via-cyan-400/20 to-purple-500/20 hover:brightness-110 border border-amber-300/50 text-xs font-bold text-amber-100 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Demo 3D</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenLive}
                  className="min-h-[44px] px-5 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Radio className="w-4 h-4" />
                  {t.feed.openLiveStudioBtn}
                </button>
              </div>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-slate-300">{t.feed.checkingLiveRooms}</p>
            ) : liveStreams.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-white/15 holo-glass p-6 text-center">
                <p className="text-sm font-medium text-white">{t.feed.noLiveCreators}</p>
                <p className="mt-1 text-xs text-slate-300">
                  {t.feed.noLiveCreatorsHint}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {liveStreams.map((stream) => (
                  <button
                    key={stream.id}
                    type="button"
                    onClick={onOpenLive}
                    className="text-start rounded-2xl holo-glass p-4 hover:bg-white/15 transition"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={stream.host.avatarUrl}
                        alt={stream.host.displayName}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-cyan-300/50"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{stream.title}</p>
                        <p className="text-xs text-cyan-200 truncate">
                          @{stream.host.username} · {fmt(t.feed.liveViewersCount, { count: stream.viewerCount })}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : loading ? (
        <div className="w-full h-full flex flex-col items-center justify-center px-6">
          <div className="w-12 h-12 rounded-2xl holo-glass mx-auto animate-pulse" />
          <p className="mt-4 text-sm text-sky-100">{t.feed.loadingFeed}</p>
        </div>
      ) : error ? (
        <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center">
          <div className="w-full max-w-md rounded-3xl holo-glass p-6 text-center">
            <p className="text-sm text-rose-200">{error}</p>
            <button
              type="button"
              onClick={fetchFeed}
              className="mt-4 min-h-[44px] px-5 rounded-xl crystal-btn text-xs font-bold text-slate-950"
            >
              {t.feed.reloadFeedBtn}
            </button>
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center text-slate-100">
          <div className="w-full max-w-md rounded-3xl holo-glass p-6">
            <p className="font-display text-lg font-semibold">
              {tab === 'following' ? t.feed.emptyFollowingTitle : t.feed.emptyDefaultTitle}
            </p>
            <p className="mt-2 text-xs text-slate-300">
              {tab === 'following' ? t.feed.emptyFollowingHint : t.feed.emptyDefaultHint}
            </p>
          </div>
        </div>
      ) : (
        /* VERTICAL FULLSCREEN 100vw x 100dvh SNAP FEED */
        <div
          ref={containerRef}
          className="jivlaw-feed-scroller overflow-y-scroll snap-y snap-mandatory no-scrollbar m-0 p-0 bg-transparent"
        >
          {posts.map((post, idx) => {
            const shouldMountVideo = idx >= activeIdx - 1 && idx <= activeIdx + 1;
            const shouldRenderSlideContent = Math.abs(idx - activeIdx) <= 2;
            const isPaused = Boolean(pausedMap[post.id]);
            const hasErr = Boolean(videoErrors[post.id]);
            const isVideoReady = Boolean(videoReadyMap[post.id]);
            const beautyFilterCss = getBeautyFilterCss(post.filterPreset);
            const beautyTintOverlay = getBeautyOverlayTintCss(post.filterPreset);
            const preloadMode: 'auto' | 'metadata' =
              idx === activeIdx || (idx === activeIdx + 1 && activeVideoBuffered)
                ? 'auto'
                : 'metadata';

            return (
              <section
                key={post.id}
                data-feed-slide="true"
                data-index={idx}
                className="jivlaw-feed-slide relative shrink-0 snap-start snap-always overflow-hidden m-0 p-0 bg-transparent"
              >
                {shouldRenderSlideContent ? (
                  <>
                {/* Video Player + Zero-Flash Poster Backdrop */}
                <div
                  onClick={() => handleTogglePlay(post.id)}
                  className="relative w-[100vw] h-[100dvh] min-h-[100dvh] m-0 p-0 cursor-pointer overflow-hidden"
                >
                  {Boolean(post.coverUrl) && (!shouldMountVideo || !isVideoReady || hasErr) && (
                    <img
                      src={post.coverUrl}
                      alt={post.caption}
                      loading={idx <= activeIdx + 1 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      style={{ filter: beautyFilterCss || undefined }}
                      className="absolute inset-0 w-full h-full object-cover object-center block select-none"
                    />
                  )}
                  {shouldMountVideo && !hasErr && (
                    <FeedVideoElement
                      key={`${post.id}:${post.videoUrl}`}
                      postId={post.id}
                      idx={idx}
                      videoUrl={post.videoUrl}
                      coverUrl={post.coverUrl}
                      preload={preloadMode}
                      muted={idx === activeIdx && !externalPause ? muted : true}
                      isReady={isVideoReady}
                      hasCover={Boolean(post.coverUrl)}
                      filterCss={beautyFilterCss}
                      onMountVideo={handleMountVideo}
                      onUnmountVideo={handleUnmountVideo}
                      onLoadedMetadata={handleVideoLoadedMetadata}
                      onLoadedData={handleVideoLoadedData}
                      onCanPlay={handleVideoCanPlay}
                      onTimeUpdate={handleVideoTimeUpdate}
                      onWaiting={handleVideoWaiting}
                      onStalled={handleVideoStalled}
                      onPlaying={handleVideoPlaying}
                      onPause={handleVideoPause}
                      onEnded={handleVideoEnded}
                      onError={handleVideoError}
                    />
                  )}
                  {beautyTintOverlay && (
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={beautyTintOverlay}
                    />
                  )}

                  {/* Text Overlay from Video Editor */}
                  {(post.textOverlay?.text || post.textOverlay?.subtitle) && (
                    <div
                      className={`pointer-events-none absolute top-1/4 inset-x-6 text-center px-4 ${
                        post.textOverlay.animation === 'pulse-glow' ? 'animate-pulse' : ''
                      }`}
                      style={{
                        fontFamily: post.textOverlay.font,
                        color: post.textOverlay.color,
                      }}
                    >
                      {post.textOverlay.text && (
                        <p className="text-2xl font-bold drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                          {post.textOverlay.text}
                        </p>
                      )}
                      {post.textOverlay.subtitle && (
                        <p className="mt-1 text-sm font-medium bg-slate-950/55 inline-block px-3 py-1 rounded-lg">
                          {post.textOverlay.subtitle}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Buffering or Play/Pause Affordance */}
                  {bufferingId === post.id && !isPaused && !hasErr && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-2xl holo-glass animate-pulse" />
                    </div>
                  )}

                  {isPaused && !hasErr && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-2xl holo-glass flex items-center justify-center text-white">
                        <Play className="w-7 h-7 fill-current ml-0.5" />
                      </div>
                    </div>
                  )}

                  {hasErr && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center holo-glass p-6 text-center">
                      <p className="text-sm text-slate-100 drop-shadow">{t.feed.videoRecovering}</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          retryAttemptsRef.current[post.id] = 0;
                          stallReloadedRef.current[post.id] = false;
                          setPostPausedState(post.id, false);
                          setVideoErrors((prev) => ({ ...prev, [post.id]: false }));
                        }}
                        className="mt-3 min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950"
                      >
                        {t.feed.retryPlayBtn}
                      </button>
                    </div>
                  )}
                </div>

                {/* Soft Transparent Contrast Scrim (no dark bar behind bottom nav) */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-950/45 via-slate-950/15 to-transparent" />

                {/* RIGHT INTERACTION RAIL (6 Items) */}
                <div className="absolute end-3 bottom-24 z-20 flex flex-col items-center gap-3.5">
                  {/* 1. Foto Profil + Follow */}
                  <div className="relative mb-1">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(post.author.username)}
                      className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-cyan-300/80 shadow-lg block"
                      aria-label={fmt(t.feed.profileAria, { name: post.author.displayName })}
                    >
                      <AudioOwnerAvatar
                        src={post.author.avatarUrl}
                        displayName={post.author.displayName}
                        username={post.author.username}
                        className="w-full h-full"
                      />
                    </button>
                    {currentUser?.id !== post.authorId && !post.author.isFollowing && (
                      <button
                        type="button"
                        onClick={() => handleFollow(post.authorId)}
                        aria-label={fmt(t.feed.followUserAria, { username: post.author.username })}
                        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full crystal-btn text-slate-950 flex items-center justify-center shadow"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    )}
                  </div>

                  {/* 2. Bintang Suka 5 Sudut */}
                  <StarLikeButton
                    liked={post.isLiked}
                    count={post.likesCount}
                    onToggle={() => handleStarLike(post)}
                  />

                  {/* 3. Komentar */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setCommentPost(post)}
                      aria-label={t.feed.openCommentsAria}
                      className="min-h-[46px] min-w-[46px] flex items-center justify-center bg-transparent text-white hover:scale-110 transition drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                    >
                      <MessageCircle className="w-7 h-7" />
                    </button>
                    <span className="mt-1 text-[11px] font-medium text-white tabular-nums drop-shadow">
                      {formatCompactNumber(post.commentsCount)}
                    </span>
                  </div>

                  {/* 4. Bagikan */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setSharePost(post)}
                      aria-label={t.feed.shareVideoAria}
                      className="min-h-[46px] min-w-[46px] flex items-center justify-center bg-transparent text-white hover:scale-110 transition drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                    >
                      <Share2 className="w-7 h-7" />
                    </button>
                    <span className="mt-1 text-[11px] font-medium text-white tabular-nums drop-shadow">
                      {formatCompactNumber(post.sharesCount)}
                    </span>
                  </div>

                  {/* 5. Simpan */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => handleSave(post)}
                      aria-label={t.feed.saveVideoAria}
                      className="min-h-[46px] min-w-[46px] flex items-center justify-center bg-transparent text-white hover:scale-110 transition drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                    >
                      <Bookmark
                        className={`w-7 h-7 ${post.isSaved ? 'fill-cyan-300 text-cyan-300' : ''}`}
                      />
                    </button>
                    <span className="mt-1 text-[11px] font-medium text-white tabular-nums drop-shadow">
                      {formatCompactNumber(post.savesCount)}
                    </span>
                  </div>

                  {/* 6. Piringan Audio Berputar — Ketuk foto pemilik audio untuk buka profil asli pemilik audio */}
                  {(() => {
                    const audioOwner = resolveAudioOwnerFromPost(post);
                    return (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onOpenAudioOwner) {
                            onOpenAudioOwner(audioOwner, {
                              soundTitle: post.soundTitle,
                              coverUrl: post.coverUrl,
                            });
                          } else if (audioOwner.username && audioOwner.hasProfile !== false) {
                            onOpenProfile(audioOwner.username);
                          } else {
                            setAudioPost(post);
                          }
                        }}
                        aria-label={fmt(t.audio.openOwnerProfileAria, {
                          name: audioOwner.displayName,
                        })}
                        className="relative w-12 h-12 rounded-full p-1.5 bg-gradient-to-br from-slate-950/90 via-slate-900/90 to-slate-950/90 border border-cyan-300/65 flex items-center justify-center shadow-[0_2px_14px_rgba(0,0,0,0.85)] hover:scale-105 active:scale-95 transition"
                      >
                        <div
                          className={`w-full h-full rounded-full overflow-hidden ring-1 ring-fuchsia-300/70 ${
                            !isPaused && idx === activeIdx ? 'animate-disc' : ''
                          }`}
                        >
                          <AudioOwnerAvatar
                            src={audioOwner.avatarUrl}
                            displayName={audioOwner.displayName}
                            username={audioOwner.username}
                            className="w-full h-full rounded-full"
                            textClassName="text-[10px] font-bold"
                          />
                        </div>
                        <span className="pointer-events-none absolute -bottom-0.5 -end-0.5 w-4 h-4 rounded-full bg-slate-950/90 border border-cyan-300/70 flex items-center justify-center">
                          <Music2 className="w-2.5 h-2.5 text-cyan-300" />
                        </span>
                      </button>
                    );
                  })()}
                </div>

                {/* BOTTOM CAPTION & METADATA */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute start-4 end-20 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] z-20 text-white space-y-1.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(post.author.username)}
                      className="font-display text-base font-bold hover:text-cyan-300 transition truncate"
                    >
                      @{post.author.username}
                    </button>
                    <span className="text-white/50">·</span>
                    <span className="inline-flex items-center gap-1 text-xs text-sky-200 tabular-nums">
                      <Eye className="w-3.5 h-3.5" />
                      {formatCompactNumber(post.viewsCount)}
                    </span>
                    <span className="text-white/50">·</span>
                    <button
                      type="button"
                      onClick={() => handleTogglePlay(post.id)}
                      aria-label={isPaused ? 'Play' : 'Pause'}
                      className="text-xs text-slate-200 inline-flex items-center gap-1"
                    >
                      {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                    </button>
                  </div>

                  {post.caption.trim() && (
                    <p className="text-sm text-slate-100 line-clamp-2 leading-snug">
                      {post.caption}
                    </p>
                  )}

                  {translatedCaptions[post.id] && (
                    <p className="text-xs text-cyan-100 bg-slate-950/60 border border-cyan-300/35 rounded-xl px-2.5 py-1.5 leading-snug backdrop-blur-md">
                      {translatedCaptions[post.id]}
                    </p>
                  )}

                  {post.caption.trim() && (
                    <div>
                      <button
                        type="button"
                        onClick={() => void handleTranslateCaption(post)}
                        disabled={translatingPostId === post.id}
                        className="min-h-[30px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-cyan-300/40 text-[11px] font-semibold text-cyan-200 inline-flex items-center gap-1.5 backdrop-blur-md disabled:opacity-60 transition"
                      >
                        {translatingPostId === post.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Languages className="w-3 h-3" />
                        )}
                        <span>
                          {translatingPostId === post.id
                            ? t.feed.translatingBtn
                            : translatedCaptions[post.id]
                              ? t.feed.hideTranslationBtn
                              : t.feed.translateBtn}
                        </span>
                      </button>
                    </div>
                  )}

                  {post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                      {post.hashtags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onOpenDiscoverTag(tag)}
                          className="text-xs font-semibold text-cyan-300 hover:underline"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}

                  {(() => {
                    const audioOwner = resolveAudioOwnerFromPost(post);
                    const openOwner = (e: React.MouseEvent) => {
                      e.stopPropagation();
                      if (onOpenAudioOwner) {
                        onOpenAudioOwner(audioOwner, {
                          soundTitle: post.soundTitle,
                          coverUrl: post.coverUrl,
                        });
                      } else if (audioOwner.username && audioOwner.hasProfile !== false) {
                        onOpenProfile(audioOwner.username);
                      } else {
                        setAudioPost(post);
                      }
                    };
                    return (
                      <div className="pt-0.5 flex items-center max-w-full">
                        <div className="min-w-0 max-w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md flex items-center gap-2 overflow-hidden">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setAudioPost(post);
                            }}
                            aria-label={fmt(t.audio.openAudioDetailAria, {
                              title: post.soundTitle || t.feed.usedMusicAria,
                            })}
                            className="shrink-0 w-5 h-5 flex items-center justify-center hover:scale-110 transition"
                          >
                            <Disc3
                              className={`w-3.5 h-3.5 text-fuchsia-300 ${
                                !isPaused && idx === activeIdx ? 'animate-disc' : ''
                              }`}
                            />
                          </button>

                          <div className="min-w-0 leading-tight flex flex-col items-start">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAudioPost(post);
                              }}
                              aria-label={fmt(t.audio.openAudioDetailAria, {
                                title: post.soundTitle || t.feed.usedMusicAria,
                              })}
                              className="text-xs font-semibold text-sky-50 hover:text-cyan-200 truncate max-w-full text-start transition"
                            >
                              {post.soundTitle}
                            </button>
                            <button
                              type="button"
                              onClick={openOwner}
                              aria-label={fmt(t.audio.openOwnerProfileAria, {
                                name: audioOwner.displayName,
                              })}
                              className="text-[10px] text-cyan-200/95 hover:text-cyan-100 hover:underline truncate max-w-full text-start transition"
                            >
                              {audioOwner.displayName}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
                  </>
                ) : (
                  <div className="relative w-[100vw] h-[100dvh] min-h-[100dvh] m-0 p-0 overflow-hidden">
                    {Boolean(post.coverUrl) && (
                      <img
                        src={post.coverUrl}
                        alt={post.caption}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-center block select-none"
                      />
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Lazy-Loaded Feed Drawers & Modals */}
      <React.Suspense fallback={null}>
        {commentPost && (
          <CommentsDrawer
            post={commentPost}
            currentUser={currentUser}
            onRequireAuth={onRequireAuth}
            onClose={() => setCommentPost(null)}
            onCountChange={(postId, total) => {
              setPosts((prev) =>
                prev.map((p) => (p.id === postId ? { ...p, commentsCount: total } : p))
              );
            }}
          />
        )}

        {sharePost && (
          <ShareActionSheet
            post={posts.find((p) => p.id === sharePost.id) || sharePost}
            currentUser={currentUser}
            isDownloading={isDownloading}
            onClose={() => setSharePost(null)}
            onRequireAuth={onRequireAuth}
            onNotify={showToast}
            onShareCountChange={(postId, sharesCount) => {
              setPosts((prev) =>
                prev.map((p) => (p.id === postId ? { ...p, sharesCount } : p))
              );
            }}
            onToggleFavorite={handleSave}
            onDownload={handleDownloadWatermarked}
            onStartDuet={onStartDuet}
            onStartStitch={onStartStitch}
            onEditVideo={onEditPost}
            onPostUpdated={(updated) => {
              setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
              setSharePost(updated);
            }}
            onPostDeleted={(postId) => {
              setPosts((prev) => {
                const next = prev.filter((p) => p.id !== postId);
                setActiveIdx((cur) => Math.max(0, Math.min(cur, next.length - 1)));
                return next;
              });
            }}
            onNotInterested={(postId) => {
              setPosts((prev) => {
                const next = prev.filter((p) => p.id !== postId);
                setActiveIdx((cur) => Math.max(0, Math.min(cur, next.length - 1)));
                return next;
              });
            }}
            onUserBlocked={(authorId) => {
              setPosts((prev) => {
                const next = prev.filter((p) => p.authorId !== authorId);
                setActiveIdx((cur) => Math.max(0, Math.min(cur, next.length - 1)));
                return next;
              });
            }}
          />
        )}

        {audioPost && (
          <AudioDetailModal
            post={posts.find((p) => p.id === audioPost.id) || audioPost}
            currentUser={currentUser}
            onRequireAuth={onRequireAuth}
            onOpenProfile={onOpenProfile}
            onOpenAudioOwner={onOpenAudioOwner}
            onUseSound={onUseSound}
            onSelectVideo={(selectedPost) => {
              const existingIdx = posts.findIndex((p) => p.id === selectedPost.id);
              if (existingIdx !== -1 && containerRef.current) {
                setActiveIdx(existingIdx);
                const slide = containerRef.current.querySelectorAll('[data-feed-slide="true"]')[
                  existingIdx
                ] as HTMLElement | undefined;
                slide?.scrollIntoView({ behavior: 'smooth' });
              } else {
                setPosts((prev) => [
                  selectedPost,
                  ...prev.filter((p) => p.id !== selectedPost.id),
                ]);
                setActiveIdx(0);
                containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onClose={() => setAudioPost(null)}
          />
        )}
      </React.Suspense>
    </div>
  );
};

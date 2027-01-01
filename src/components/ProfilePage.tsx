import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  BookOpen,
  Camera,
  Disc3,
  ExternalLink,
  Flag,
  Music2,
  Play,
  Settings,
  Share2,
  ShoppingBag,
  Trash2,
  UserCheck,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { apiFetch, formatCompactNumber } from '../lib/api';
import {
  isSupabaseConfigured,
  syncSavedPostToSupabase,
} from '../lib/supabase';
import type { AudioOwnerSummary, SoundTrack, UserProfile, VideoPost } from '../types/jivlaw';
import { downloadVideoWithJivLawWatermark } from '../utils/watermarkDownload';
import {
  getAudioSourceUiCopy,
  getSafeExternalUrl,
  resolveAudioOwnerFromPost,
} from '../utils/audioSourceCopy';
import { ShareActionSheet } from './ShareActionSheet';
import { AudioDetailModal } from './AudioDetailModal';
import { AudioOwnerAvatar } from './AudioOwnerAvatar';
import { HeaderCoinBalance } from './HeaderCoinBalance';

interface ProfilePageProps {
  username?: string | null;
  allowCurrentUserFallback?: boolean;
  isOverlay?: boolean;
  externalPause?: boolean;
  ownerSnapshot?: AudioOwnerSummary | null;
  currentUser: UserProfile | null;
  walletBalance?: number | null;
  allowWatermarkDownload?: boolean;
  onRequireAuth: () => void;
  onUserUpdated: (user: UserProfile) => void;
  onBack?: () => void;
  onOpenWallet: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onOpenCommunityGuidelines?: () => void;
  onOpenProfile?: (username: string) => void;
  onOpenAudioOwner?: (
    owner: AudioOwnerSummary,
    context?: { soundTitle?: string; coverUrl?: string }
  ) => void;
  onNestedPreviewChange?: (open: boolean) => void;
  onUseSound?: (sound: SoundTrack) => void;
  onStartDuet?: (post: VideoPost) => void;
  onStartStitch?: (post: VideoPost, stitchStart: number, stitchEnd: number) => void;
  onEditPost?: (post: VideoPost) => void;
  onFeedShouldRefresh?: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  username,
  allowCurrentUserFallback = true,
  isOverlay = false,
  externalPause = false,
  ownerSnapshot = null,
  currentUser,
  walletBalance = null,
  allowWatermarkDownload = true,
  onRequireAuth,
  onUserUpdated,
  onBack,
  onOpenWallet,
  onOpenShop,
  onOpenSettings,
  onOpenCommunityGuidelines,
  onOpenProfile,
  onOpenAudioOwner,
  onNestedPreviewChange,
  onUseSound,
  onStartDuet,
  onStartStitch,
  onEditPost,
  onFeedShouldRefresh,
}) => {
  const { t, fmt, translateError, language, formatNumber } = useI18n();
  const sourceCopy = getAudioSourceUiCopy(language);
  const targetHandle =
    username && username.trim()
      ? username.trim()
      : allowCurrentUserFallback
      ? currentUser?.username || null
      : null;
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authored, setAuthored] = useState<VideoPost[]>([]);
  const [saved, setSaved] = useState<VideoPost[]>([]);
  const [liked, setLiked] = useState<VideoPost[]>([]);
  const [drafts, setDrafts] = useState<VideoPost[]>([]);
  const [ownedSounds, setOwnedSounds] = useState<SoundTrack[]>([]);
  const [audioPost, setAudioPost] = useState<VideoPost | null>(null);
  const [audioTrackModal, setAudioTrackModal] = useState<SoundTrack | null>(null);
  const [tab, setTab] = useState<'posts' | 'sounds' | 'saved' | 'liked' | 'drafts'>('posts');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editPrivate, setEditPrivate] = useState(false);
  const [previewPost, setPreviewPost] = useState<VideoPost | null>(null);
  const [sharePost, setSharePost] = useState<VideoPost | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    onNestedPreviewChange?.(Boolean(previewPost));
  }, [previewPost, onNestedPreviewChange]);

  useEffect(() => {
    const vid = previewVideoRef.current;
    if (!vid) return;
    if (externalPause) {
      vid.pause();
    } else if (previewPost) {
      vid.play().catch(() => undefined);
    }
  }, [externalPause, previewPost]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const loadProfile = useCallback(async () => {
    if (!targetHandle) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setTab('posts');
    try {
      const res = await apiFetch<{
        profile: UserProfile;
        authored: VideoPost[];
        saved: VideoPost[];
        liked: VideoPost[];
        drafts: VideoPost[];
        ownedSounds?: SoundTrack[];
      }>(`/api/profiles/${encodeURIComponent(targetHandle)}`);
      setProfile(res.profile);
      setAuthored(res.authored);
      setSaved(res.saved);
      setLiked(res.liked);
      setDrafts(res.drafts);
      setOwnedSounds(Array.isArray(res.ownedSounds) ? res.ownedSounds : []);
    } catch {
      setProfile(null);
      setOwnedSounds([]);
    } finally {
      setLoading(false);
    }
  }, [targetHandle]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (!targetHandle && !currentUser) {
    return (
      <div className="jivlaw-viewport-shell w-full m-0 p-0 pt-safe pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] flex flex-col items-center justify-center overflow-y-auto">
        <div className="w-full h-full flex flex-col items-center justify-center holo-glass px-5 py-8 text-center text-slate-100 space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">{t.profile.guestTitle}</h2>
          <p className="text-xs text-slate-300 max-w-sm">
            {t.profile.guestSubtitle}
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="w-full max-w-sm min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950"
          >
            {t.profile.guestBtn}
          </button>
          <div className="w-full max-w-sm grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={onOpenShop}
              className="min-h-[42px] rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center justify-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4 text-cyan-300" />
              {t.shop.headerTitle}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="min-h-[42px] rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center justify-center gap-1.5"
            >
              <Settings className="w-4 h-4 text-fuchsia-300" />
              {t.profile.shortcutSettings}
            </button>
          </div>
          {onOpenCommunityGuidelines && (
            <button
              type="button"
              onClick={onOpenCommunityGuidelines}
              data-testid="profile-community-guidelines-btn"
              className="w-full max-w-sm min-h-[44px] rounded-xl holo-glass border border-cyan-400/25 hover:bg-white/10 text-xs font-semibold text-cyan-200 inline-flex items-center justify-center gap-2 transition"
            >
              <BookOpen className="w-4 h-4 text-cyan-300" />
              <span>
                {t.settings.communityGuidelinesTitle ||
                  t.profile.communityGuidelinesBtn ||
                  t.communityGuidelines.heroTitle}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const isOwner = Boolean(currentUser && profile && currentUser.id === profile.id);

  const openEditModal = () => {
    if (!profile) return;
    setEditName(profile.displayName);
    setEditUsername(profile.username);
    setEditBio(profile.bio);
    setEditAvatar(profile.avatarUrl);
    setEditPrivate(profile.isPrivate);
    setEditing(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiFetch<{ url: string }>('/api/upload', {
          method: 'POST',
          body: JSON.stringify({ dataUrl: String(reader.result), kind: 'avatar' }),
        });
        setEditAvatar(res.url);
      } catch (err) {
        showToast(translateError((err as Error).message));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ user: UserProfile }>('/api/profiles/me', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName: editName,
          username: editUsername,
          bio: editBio,
          avatarUrl: editAvatar,
          isPrivate: editPrivate,
        }),
      });
      setProfile(res.user);
      const patchPostsWithUpdatedOwner = (list: VideoPost[]) =>
        list.map((p) => {
          let next = p;
          if (p.authorId === res.user.id) {
            next = {
              ...next,
              author: {
                ...next.author,
                avatarUrl: res.user.avatarUrl,
                displayName: res.user.displayName,
                username: res.user.username,
              },
            };
          }
          const ownsAudio =
            p.soundOwner?.id === res.user.id ||
            p.soundOwner?.ownerId === res.user.id ||
            p.soundOwner?.userId === res.user.id;
          if (ownsAudio && p.soundOwner) {
            next = {
              ...next,
              soundOwner: {
                ...p.soundOwner,
                avatarUrl: res.user.avatarUrl,
                displayName: res.user.displayName,
                username: res.user.username,
              },
            };
          }
          return next;
        });
      setAuthored(patchPostsWithUpdatedOwner);
      setSaved(patchPostsWithUpdatedOwner);
      setLiked(patchPostsWithUpdatedOwner);
      setDrafts(patchPostsWithUpdatedOwner);
      setOwnedSounds((prev) =>
        prev.map((s) =>
          s.ownerId === res.user.id || s.owner?.id === res.user.id
            ? {
                ...s,
                coverUrl: res.user.avatarUrl || s.coverUrl,
                owner: s.owner
                  ? {
                      ...s.owner,
                      avatarUrl: res.user.avatarUrl,
                      displayName: res.user.displayName,
                      username: res.user.username,
                    }
                  : s.owner,
              }
            : s
        )
      );
      onUserUpdated(res.user);
      onFeedShouldRefresh?.();
      setEditing(false);
      showToast(t.profile.profileSavedSuccess);
    } catch (err) {
      showToast(translateError((err as Error).message));
    }
  };

  const handleFollow = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!profile) return;
    const res = await apiFetch<{ isFollowing: boolean; followersCount: number }>(
      `/api/profiles/${profile.id}/follow`,
      { method: 'POST' }
    );
    setProfile({ ...profile, isFollowing: res.isFollowing, followersCount: res.followersCount });
  };

  const handleBlock = async () => {
    if (!currentUser || !profile) return;
    const res = await apiFetch<{ isBlocked: boolean }>(`/api/profiles/${profile.id}/block`, {
      method: 'POST',
    });
    setProfile({ ...profile, isBlocked: res.isBlocked });
    showToast(res.isBlocked ? t.profile.accountBlockedToast : t.profile.accountUnblockedToast);
  };

  const handleReport = async () => {
    if (!currentUser || !profile) return;
    await apiFetch(`/api/profiles/${profile.id}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason: t.profile.reportProfileReason }),
    });
    showToast(t.profile.accountReportedToast);
  };

  const handleShareProfile = async () => {
    if (!profile) return;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${window.location.origin}/?u=${profile.username}`);
    }
    showToast(t.profile.profileLinkCopiedToast);
  };

  const handleToggleFavoritePost = async (post: VideoPost) => {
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
      const patch = (list: VideoPost[]) =>
        list.map((p) =>
          p.id === post.id ? { ...p, isSaved: res.isSaved, savesCount: res.savesCount } : p
        );
      setAuthored(patch);
      setSaved(patch);
      setLiked(patch);
      setDrafts(patch);
      setPreviewPost((cur) =>
        cur && cur.id === post.id
          ? { ...cur, isSaved: res.isSaved, savesCount: res.savesCount }
          : cur
      );
      showToast(res.isSaved ? t.profile.favoritedToast : t.profile.unfavoritedToast);
    } catch (err) {
      showToast(translateError((err as Error).message));
    }
  };

  const handleDownloadPost = async (post: VideoPost) => {
    if (!post.allowDownload) {
      showToast(t.profile.downloadDisabledToast);
      return;
    }
    if (isDownloading) return;
    setIsDownloading(true);
    showToast(t.profile.preparingDownloadToast);
    try {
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
      showToast(t.profile.downloadSuccessToast);
      setSharePost(null);
    } catch (err) {
      showToast(translateError((err as Error).message) || t.profile.downloadFailedToast);
    } finally {
      setIsDownloading(false);
    }
  };

  const activeList =
    tab === 'posts' ? authored : tab === 'saved' ? saved : tab === 'liked' ? liked : drafts;
  const safeOfficialUrl = getSafeExternalUrl(profile?.officialUrl || ownerSnapshot?.sourceUrl);
  const showOfficialBadge = Boolean(profile?.isOfficial || ownerSnapshot?.sourceType === 'official');

  return (
    <div
      className={
        isOverlay
          ? 'fixed inset-0 z-50 jivlaw-screen aurora-canvas-dark w-full m-0 p-0 flex flex-col overflow-hidden'
          : 'jivlaw-viewport-shell w-full m-0 p-0 flex flex-col overflow-hidden'
      }
    >
      {toast && (
        <div className="fixed top-6 mt-safe left-1/2 -translate-x-1/2 z-[60] rounded-xl holo-glass holo-border px-4 py-2 text-xs text-white">
          {toast}
        </div>
      )}

      {onBack ? (
        <header className="shrink-0 pt-safe bg-transparent border-b border-white/15 px-3 py-2.5 flex items-center gap-3 z-20 jivlaw-transparent-bar">
          <button
            type="button"
            onClick={onBack}
            aria-label={sourceCopy.backToVideoBtn}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-white truncate">
              {profile?.displayName || (loading ? ownerSnapshot?.displayName || targetHandle : t.nav.profile)}
            </p>
            {(profile?.username || (loading ? ownerSnapshot?.username : undefined)) && (
              <p className="text-[11px] text-cyan-200 truncate">
                @{profile?.username || ownerSnapshot?.username}
              </p>
            )}
          </div>
          {isOwner && (
            <HeaderCoinBalance
              balance={walletBalance}
              isAuthenticated={Boolean(currentUser)}
              onClick={onOpenWallet}
              variant="surface"
            />
          )}
        </header>
      ) : (
        <header className="shrink-0 pt-safe bg-transparent border-b border-white/15 px-3.5 py-2 flex items-center justify-between gap-2 z-20 jivlaw-transparent-bar">
          <span className="font-display text-sm font-bold text-white truncate">
            {profile ? `@${profile.username}` : t.nav.profile}
          </span>
          {isOwner && (
            <HeaderCoinBalance
              balance={walletBalance}
              isAuthenticated={Boolean(currentUser)}
              onClick={onOpenWallet}
              variant="surface"
            />
          )}
        </header>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
      {loading ? (
        <div className="py-20 text-center text-sm text-sky-200">{t.profile.loadingProfile}</div>
      ) : !profile ? (
        <div className="py-20 text-center text-sm text-slate-300">{t.profile.notFoundProfile}</div>
      ) : (
        <>
          {/* Header Profile Edge-to-Edge */}
          <div className="w-full holo-glass border-b border-white/15 px-3.5 py-4 text-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-3xl overflow-hidden border-2 border-cyan-300/60 shadow-lg shrink-0">
                  <AudioOwnerAvatar
                    src={profile.avatarUrl}
                    displayName={profile.displayName}
                    username={profile.username}
                    className="w-full h-full rounded-3xl"
                    textClassName="text-xl font-bold"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-bold text-white truncate">
                      {profile.displayName}
                    </h1>
                    {showOfficialBadge && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-400/20 border border-cyan-300/40 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                        <BadgeCheck className="w-3 h-3 text-cyan-300" />
                        {sourceCopy.officialAccountBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-cyan-200">@{profile.username}</p>
                  <p className="mt-1.5 text-xs text-slate-200 max-w-md leading-relaxed">
                    {profile.bio || t.profile.bioFallback}
                  </p>
                  {safeOfficialUrl && (
                    <a
                      href={safeOfficialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-cyan-300/35 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition"
                    >
                      <span>{sourceCopy.openSourceLinkBtn}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {isOwner ? (
                  <>
                    <button
                      type="button"
                      onClick={openEditModal}
                      className="min-h-[42px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950"
                    >
                      {t.profile.editProfileBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleShareProfile}
                      aria-label={t.profile.shareProfileAria}
                      className="min-h-[42px] min-w-[42px] rounded-xl holo-glass text-white flex items-center justify-center"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleFollow}
                      className={`min-h-[42px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                        profile.isFollowing ? 'holo-glass text-white' : 'crystal-btn text-slate-950'
                      }`}
                    >
                      {profile.isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                      {profile.isFollowing ? t.profile.followingBtn : t.profile.followBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleShareProfile}
                      aria-label={t.profile.shareProfileAria}
                      className="min-h-[42px] min-w-[42px] rounded-xl holo-glass text-white flex items-center justify-center"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleBlock}
                      aria-label={t.profile.blockAccountAria}
                      className="min-h-[42px] min-w-[42px] rounded-xl holo-glass text-rose-300 flex items-center justify-center"
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleReport}
                      aria-label={t.profile.reportAccountAria}
                      className="min-h-[42px] min-w-[42px] rounded-xl holo-glass text-amber-300 flex items-center justify-center"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Metrics */}
            <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-lg font-bold text-white tabular-nums">
                  {formatCompactNumber(profile.followingCount)}
                </p>
                <p className="text-xs text-slate-300">{t.profile.followingStat}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-white tabular-nums">
                  {formatCompactNumber(profile.followersCount)}
                </p>
                <p className="text-xs text-slate-300">{t.profile.followersStat}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-pink-300 tabular-nums">
                  {formatCompactNumber(profile.starsCount)}
                </p>
                <p className="text-xs text-slate-300">{t.profile.statsStars}</p>
              </div>
            </div>

            {/* Quick Feature Shortcuts & Dompet Koin / Top Up Koin (Coin+) */}
            {!isOverlay && isOwner && (
              <div className="mt-4 space-y-2.5">
                <div className="rounded-2xl bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-pink-500/15 border border-cyan-400/35 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Wallet className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span>Dompet Koin / Top Up Koin</span>
                    </p>
                    <p className="text-[11px] text-cyan-200/85 truncate">
                      Saldo saat ini:{' '}
                      <span className="font-bold text-amber-300 tabular-nums">
                        {walletBalance === null ? '...' : formatNumber(walletBalance)} Koin
                      </span>
                    </p>
                  </div>
                  <HeaderCoinBalance
                    balance={walletBalance}
                    isAuthenticated={Boolean(currentUser)}
                    onClick={onOpenWallet}
                    variant="surface"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenWallet}
                    className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-cyan-200 flex items-center justify-center gap-1.5"
                  >
                    <Wallet className="w-4 h-4" />
                    {t.profile.walletBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenShop}
                    className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-fuchsia-200 flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {t.profile.shopBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white flex items-center justify-center gap-1.5"
                  >
                    <Settings className="w-4 h-4" />
                    {t.profile.shortcutSettings}
                  </button>
                </div>

                {onOpenCommunityGuidelines && (
                  <button
                    type="button"
                    onClick={onOpenCommunityGuidelines}
                    data-testid="profile-community-guidelines-btn"
                    className="w-full min-h-[44px] rounded-xl bg-white/8 hover:bg-white/15 border border-cyan-400/25 text-xs font-semibold text-cyan-100 flex items-center justify-center gap-2 transition"
                  >
                    <BookOpen className="w-4 h-4 text-cyan-300" />
                    <span>
                      {t.settings.communityGuidelinesTitle ||
                        t.profile.communityGuidelinesBtn ||
                        t.communityGuidelines.heroTitle}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Profile Tabs */}
          <div
            className={`grid gap-1 p-1.5 holo-glass border-b border-white/10 ${
              isOwner ? 'grid-cols-5' : 'grid-cols-3'
            }`}
          >
            {(isOwner
              ? ([
                  { id: 'posts', label: t.profile.tabPosts },
                  { id: 'sounds', label: sourceCopy.ownedSoundsTab },
                  { id: 'saved', label: t.profile.tabSaved },
                  { id: 'liked', label: t.profile.tabLiked },
                  { id: 'drafts', label: t.profile.tabDrafts },
                ] as const)
              : ([
                  { id: 'posts', label: t.profile.tabPosts },
                  { id: 'sounds', label: sourceCopy.ownedSoundsTab },
                  { id: 'liked', label: t.profile.tabLiked },
                ] as const)
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[40px] rounded-xl text-xs font-semibold transition ${
                  tab === item.id ? 'crystal-btn text-slate-950' : 'text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Owned Audio Tab */}
          {tab === 'sounds' ? (
            ownedSounds.length === 0 ? (
              <div className="border-b border-white/10 holo-glass p-10 text-center text-xs text-slate-300">
                {sourceCopy.emptyOwnedSounds}
              </div>
            ) : (
              <div className="p-3 space-y-2.5">
                {ownedSounds.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-2xl holo-glass p-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setAudioTrackModal(s)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-start"
                    >
                      <AudioOwnerAvatar
                        src={s.owner?.avatarUrl || profile.avatarUrl || (s.owner?.hasProfile === false ? s.coverUrl : '/icon.svg')}
                        displayName={s.owner?.displayName || s.artist}
                        username={s.owner?.username || profile.username}
                        className="w-11 h-11 rounded-xl border border-cyan-300/40 shrink-0"
                        textClassName="text-xs font-bold"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{s.title}</p>
                        <p className="text-[11px] text-cyan-200 truncate">
                          {formatCompactNumber(s.usesCount)} {t.discover.videosSuffix} · {s.durationSeconds}
                          {t.common.secondsShort}
                        </p>
                      </div>
                    </button>
                    {onUseSound && (
                      <button
                        type="button"
                        onClick={() => onUseSound(s)}
                        className="min-h-[38px] px-3 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Disc3 className="w-3.5 h-3.5" />
                        {t.discover.useSoundBtn}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : activeList.length === 0 ? (
            <div className="border-b border-white/10 holo-glass p-10 text-center text-xs text-slate-300">
              {t.profile.emptyGridText}
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 gap-0.5 w-full">
              {activeList.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setPreviewPost(v)}
                  className="relative aspect-[9/16] w-full overflow-hidden holo-glass text-start group"
                >
                  <img
                    src={v.coverUrl}
                    alt={v.caption}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-slate-950/90 to-transparent flex items-center gap-1 text-[11px] text-white tabular-nums">
                    <Play className="w-3 h-3 fill-current" />
                    <span>{formatCompactNumber(v.viewsCount)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 jivlaw-screen aurora-canvas-dark sm:bg-slate-950/75 sm:backdrop-blur-md flex flex-col sm:items-center sm:justify-center p-0 sm:p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProfile}
            className="w-full min-h-full sm:min-h-0 sm:max-w-md rounded-none sm:rounded-3xl holo-glass sm:holo-border pt-safe pb-safe p-5 sm:p-6 text-slate-100 space-y-4 flex flex-col justify-center"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">{t.profile.editModalTitle}</h3>
              <button type="button" onClick={() => setEditing(false)} aria-label={t.common.close} className="min-h-[40px] min-w-[40px] flex items-center justify-center">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img
                src={editAvatar}
                alt="Avatar"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-cyan-300/60"
              />
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium inline-flex items-center gap-2"
              >
                <Camera className="w-4 h-4 text-cyan-300" />
                {t.profile.changePhotoBtn}
              </button>
            </div>

            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder={t.profile.editNamePlaceholder}
              className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-sm text-white"
            />
            <input
              type="text"
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              placeholder={t.profile.usernameLabel}
              className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-sm text-white"
            />
            <textarea
              rows={3}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              placeholder={t.profile.bioLabel}
              className="w-full rounded-xl bg-white/10 border border-white/15 p-3 text-sm text-white"
            />
            <label className="flex items-center justify-between text-xs text-slate-200">
              <span>{t.profile.editPrivateLabel}</span>
              <input
                type="checkbox"
                checked={editPrivate}
                onChange={(e) => setEditPrivate(e.target.checked)}
                className="w-5 h-5 accent-cyan-400"
              />
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950"
            >
              {t.profile.saveChangesBtn}
            </button>
          </form>
        </div>
      )}

      {/* Preview Post Modal (9:16 Fullscreen 100% × 100%) */}
      {previewPost && (
        <div
          className={`fixed inset-0 ${
            isOverlay ? 'z-[55]' : 'z-40'
          } jivlaw-screen aurora-canvas-dark flex items-center justify-center`}
        >
          <div className="relative w-full h-full overflow-hidden bg-transparent">
            <video
              ref={previewVideoRef}
              src={previewPost.videoUrl}
              poster={previewPost.coverUrl}
              controls
              autoPlay
              loop
              playsInline
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute top-3 end-3 mt-safe flex gap-2">
              <button
                type="button"
                onClick={() => setSharePost(previewPost)}
                aria-label={t.profile.shareOrManageAria}
                className="min-h-[40px] min-w-[40px] rounded-xl holo-glass text-cyan-200 flex items-center justify-center"
              >
                <Share2 className="w-4 h-4" />
              </button>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => setSharePost(previewPost)}
                  aria-label={t.profile.deleteViaShareAria}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-rose-500/80 text-white flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSharePost(null);
                  setAudioPost(null);
                  setPreviewPost(null);
                }}
                aria-label={t.common.close}
                className="min-h-[40px] min-w-[40px] rounded-xl holo-glass text-white flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const audioOwner = resolveAudioOwnerFromPost(previewPost);
              const handleOpenOwner = () => {
                if (onOpenAudioOwner) {
                  onOpenAudioOwner(audioOwner, {
                    soundTitle: previewPost.soundTitle,
                    coverUrl: previewPost.coverUrl,
                  });
                } else if (audioOwner.username && audioOwner.hasProfile !== false) {
                  setPreviewPost(null);
                  onOpenProfile?.(audioOwner.username);
                } else {
                  setAudioPost(previewPost);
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
                        onClick={() => setAudioPost(previewPost)}
                        aria-label={fmt(t.audio.openAudioDetailAria, {
                          title: previewPost.soundTitle,
                        })}
                        className="shrink-0 flex items-center justify-center"
                      >
                        <Music2 className="w-3.5 h-3.5 text-fuchsia-300" />
                      </button>
                      <div className="min-w-0 leading-tight flex flex-col items-start">
                        <button
                          type="button"
                          onClick={() => setAudioPost(previewPost)}
                          aria-label={fmt(t.audio.openAudioDetailAria, {
                            title: previewPost.soundTitle,
                          })}
                          className="text-xs font-semibold text-white hover:text-cyan-200 truncate max-w-full text-start"
                        >
                          {previewPost.soundTitle}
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

          {sharePost && (
            <ShareActionSheet
              post={previewPost.id === sharePost.id ? previewPost : sharePost}
              currentUser={currentUser}
              isDownloading={isDownloading}
              onClose={() => setSharePost(null)}
              onRequireAuth={onRequireAuth}
              onNotify={showToast}
              onShareCountChange={(postId, sharesCount) => {
                const patch = (list: VideoPost[]) =>
                  list.map((p) => (p.id === postId ? { ...p, sharesCount } : p));
                setAuthored(patch);
                setSaved(patch);
                setLiked(patch);
                setDrafts(patch);
                setPreviewPost((cur) => (cur && cur.id === postId ? { ...cur, sharesCount } : cur));
              }}
              onToggleFavorite={handleToggleFavoritePost}
              onDownload={handleDownloadPost}
              onStartDuet={(p) => {
                setSharePost(null);
                setPreviewPost(null);
                onStartDuet?.(p);
              }}
              onStartStitch={(p, start, end) => {
                setSharePost(null);
                setPreviewPost(null);
                onStartStitch?.(p, start, end);
              }}
              onEditVideo={(p) => {
                setSharePost(null);
                setPreviewPost(null);
                onEditPost?.(p);
              }}
              onPostUpdated={(updated) => {
                const patch = (list: VideoPost[]) =>
                  list.map((p) => (p.id === updated.id ? updated : p));
                setAuthored(patch);
                setSaved(patch);
                setLiked(patch);
                setDrafts(patch);
                setPreviewPost(updated);
                setSharePost(updated);
                onFeedShouldRefresh?.();
              }}
              onPostDeleted={(postId) => {
                const remove = (list: VideoPost[]) => list.filter((p) => p.id !== postId);
                setAuthored(remove);
                setSaved(remove);
                setLiked(remove);
                setDrafts(remove);
                setSharePost(null);
                setPreviewPost(null);
                onFeedShouldRefresh?.();
              }}
              onNotInterested={(postId) => {
                const remove = (list: VideoPost[]) => list.filter((p) => p.id !== postId);
                setSaved(remove);
                setLiked(remove);
                setSharePost(null);
                setPreviewPost(null);
              }}
              onUserBlocked={(authorId) => {
                const removeAuthor = (list: VideoPost[]) =>
                  list.filter((p) => p.authorId !== authorId);
                setSaved(removeAuthor);
                setLiked(removeAuthor);
                setSharePost(null);
                setPreviewPost(null);
                onFeedShouldRefresh?.();
              }}
            />
          )}

          {audioPost && (
            <AudioDetailModal
              post={audioPost}
              currentUser={currentUser}
              onRequireAuth={onRequireAuth}
              onOpenProfile={(uname) => {
                setPreviewPost(null);
                onOpenProfile?.(uname);
              }}
              onOpenAudioOwner={onOpenAudioOwner}
              onUseSound={(snd) => {
                setPreviewPost(null);
                onUseSound?.(snd);
              }}
              onSelectVideo={(selectedPost) => {
                setPreviewPost(selectedPost);
              }}
              onClose={() => setAudioPost(null)}
            />
          )}
        </div>
      )}

      {audioTrackModal && (
        <AudioDetailModal
          sound={audioTrackModal}
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          onOpenProfile={(uname) => {
            setAudioTrackModal(null);
            onOpenProfile?.(uname);
          }}
          onOpenAudioOwner={onOpenAudioOwner}
          onUseSound={(snd) => {
            setAudioTrackModal(null);
            onUseSound?.(snd);
          }}
          onSelectVideo={(selectedPost) => {
            setAudioTrackModal(null);
            setPreviewPost(selectedPost);
          }}
          onClose={() => setAudioTrackModal(null)}
        />
      )}
    </div>
  );
};

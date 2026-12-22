import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Bookmark,
  Check,
  Columns2,
  Download,
  Edit3,
  EyeOff,
  Flag,
  FolderPlus,
  Globe,
  Link2,
  Lock,
  MessageCircle,
  Scissors,
  Send,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  deletePostFromSupabase,
  isSupabaseConfigured,
  syncCollectionItemToSupabase,
  syncCollectionToSupabase,
  syncPostReportToSupabase,
  syncPostToSupabase,
} from '../lib/supabase';
import type {
  ConversationSummary,
  UserProfile,
  VideoCollection,
  VideoPost,
} from '../types/jivlaw';
import { useI18n } from '../i18n';

type SheetSubView =
  | 'menu'
  | 'friends'
  | 'stitch'
  | 'collection'
  | 'report'
  | 'privacy'
  | 'confirm-block'
  | 'confirm-delete';

interface ShareActionSheetProps {
  post: VideoPost;
  currentUser: UserProfile | null;
  isDownloading: boolean;
  onClose: () => void;
  onRequireAuth: () => void;
  onNotify: (message: string) => void;
  onShareCountChange: (postId: string, sharesCount: number) => void;
  onToggleFavorite: (post: VideoPost) => Promise<void>;
  onDownload: (post: VideoPost) => Promise<void>;
  onStartDuet: (post: VideoPost) => void;
  onStartStitch: (post: VideoPost, stitchStart: number, stitchEnd: number) => void;
  onEditVideo: (post: VideoPost) => void;
  onPostUpdated: (updated: VideoPost) => void;
  onPostDeleted: (postId: string) => void;
  onNotInterested: (postId: string) => void;
  onUserBlocked: (authorId: string) => void;
}

function resolveAbsoluteVideoUrl(videoUrl: string): string {
  if (/^https?:\/\//i.test(videoUrl)) return videoUrl;
  return `${window.location.origin}${videoUrl.startsWith('/') ? '' : '/'}${videoUrl}`;
}

export const ShareActionSheet: React.FC<ShareActionSheetProps> = ({
  post,
  currentUser,
  isDownloading,
  onClose,
  onRequireAuth,
  onNotify,
  onShareCountChange,
  onToggleFavorite,
  onDownload,
  onStartDuet,
  onStartStitch,
  onEditVideo,
  onPostUpdated,
  onPostDeleted,
  onNotInterested,
  onUserBlocked,
}) => {
  const { t, fmt, translateError } = useI18n();
  const isOwner = Boolean(
    currentUser &&
      (currentUser.id === post.authorId ||
        (post.author?.id && currentUser.id === post.author.id))
  );
  const canDuet = Boolean(post.allowDuet);
  const canStitch = Boolean(post.allowDuet && post.allowStitch !== false);
  const canDownload = Boolean(post.allowDownload);

  const [subView, setSubView] = useState<SheetSubView>('menu');
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Friends share state
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [friendsList, setFriendsList] = useState<
    { id: string; username: string; displayName: string; avatarUrl: string; conversationId?: string }[]
  >([]);
  const [friendSearch, setFriendSearch] = useState('');
  const [friendNote, setFriendNote] = useState('');
  const [sentFriendIds, setSentFriendIds] = useState<Record<string, boolean>>({});

  // Stitch trim state
  const stitchVideoRef = useRef<HTMLVideoElement | null>(null);
  const [stitchDuration, setStitchDuration] = useState(10);
  const [stitchStart, setStitchStart] = useState(0);
  const [stitchEnd, setStitchEnd] = useState(5);

  // Collection folders state
  const [collectionsLoading, setCollectionsLoading] = useState(false);
  const [collections, setCollections] = useState<VideoCollection[]>([]);
  const [newCollectionName, setNewCollectionName] = useState('');

  // Report state
  const [selectedReasonIndex, setSelectedReasonIndex] = useState(0);
  const selectedReason = t.share.reportReasons[selectedReasonIndex] || t.share.reportReasons[0];
  const [reportDetails, setReportDetails] = useState('');

  // Privacy settings state (owner only)
  const [privAudience, setPrivAudience] = useState<'public' | 'private'>(post.audience);
  const [privDownload, setPrivDownload] = useState(post.allowDownload);
  const [privDuet, setPrivDuet] = useState(post.allowDuet);
  const [privStitch, setPrivStitch] = useState(post.allowStitch ?? post.allowDuet);
  const [privComments, setPrivComments] = useState(post.allowComments);
  const [privSound, setPrivSound] = useState(post.allowSoundReuse);

  useEffect(() => {
    setPrivAudience(post.audience);
    setPrivDownload(post.allowDownload);
    setPrivDuet(post.allowDuet);
    setPrivStitch(post.allowStitch ?? post.allowDuet);
    setPrivComments(post.allowComments);
    setPrivSound(post.allowSoundReuse);
  }, [post]);

  const watchUrl = `${window.location.origin}/?video=${encodeURIComponent(post.id)}`;
  const rawVideoAbsoluteUrl = resolveAbsoluteVideoUrl(post.videoUrl);

  const recordShareBump = async () => {
    try {
      const res = await apiFetch<{ sharesCount: number }>(`/api/posts/${post.id}/share`, {
        method: 'POST',
      });
      onShareCountChange(post.id, res.sharesCount);
    } catch {
      onShareCountChange(post.id, post.sharesCount + 1);
    }
  };

  // 1. Copy Link
  const handleCopyLink = async () => {
    setBusyAction('copy');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(watchUrl);
      } else {
        const ta = document.createElement('textarea');
        ta.value = watchUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      await recordShareBump();
      onNotify(t.share.copiedLinkSuccess);
      onClose();
    } catch {
      onNotify(t.share.copiedLinkFailed);
    } finally {
      setBusyAction(null);
    }
  };

  // 2. External WhatsApp & Facebook URLs (real video & watch links)
  const shareCaption = (post.caption || fmt(t.share.videoFromUser, { username: post.author.username })).slice(0, 140);
  const whatsappText = fmt(t.share.whatsappBody, {
    caption: shareCaption,
    watchUrl,
    rawUrl: rawVideoAbsoluteUrl,
  });
  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappText)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    watchUrl
  )}&quote=${encodeURIComponent(`${shareCaption} — ${rawVideoAbsoluteUrl}`)}`;

  const handleExternalShareClick = async (platform: 'WhatsApp' | 'Facebook') => {
    await recordShareBump();
    onNotify(fmt(t.share.openingPlatformToast, { platform }));
  };

  // 3. Open Friends Picker
  const openFriendsView = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setSubView('friends');
    setFriendsLoading(true);
    try {
      const res = await apiFetch<{
        conversations: ConversationSummary[];
        availableCreators: UserProfile[];
      }>('/api/conversations');

      const map = new Map<
        string,
        { id: string; username: string; displayName: string; avatarUrl: string; conversationId?: string }
      >();

      for (const conv of res.conversations || []) {
        map.set(conv.otherUser.id, {
          id: conv.otherUser.id,
          username: conv.otherUser.username,
          displayName: conv.otherUser.displayName,
          avatarUrl: conv.otherUser.avatarUrl,
          conversationId: conv.id,
        });
      }
      for (const creator of res.availableCreators || []) {
        if (!map.has(creator.id)) {
          map.set(creator.id, {
            id: creator.id,
            username: creator.username,
            displayName: creator.displayName,
            avatarUrl: creator.avatarUrl,
          });
        }
      }
      setFriendsList(Array.from(map.values()));
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.loadFriendsFailed);
    } finally {
      setFriendsLoading(false);
    }
  };

  const handleSendToFriend = async (friend: {
    id: string;
    username: string;
    displayName: string;
    conversationId?: string;
  }) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setBusyAction(`friend:${friend.id}`);
    try {
      let convId = friend.conversationId;
      if (!convId) {
        const convRes = await apiFetch<{ conversationId: string }>('/api/conversations', {
          method: 'POST',
          body: JSON.stringify({ recipientId: friend.id }),
        });
        convId = convRes.conversationId;
      }

      const customNote = friendNote.trim();
      const captionOrDefault = post.caption || t.share.defaultVideoTitle;
      const messageContent = customNote
        ? fmt(t.share.sharedMessageWithNote, {
            note: customNote,
            username: post.author.username,
            caption: captionOrDefault,
            watchUrl,
          })
        : fmt(t.share.sharedMessageDefault, {
            username: post.author.username,
            caption: captionOrDefault,
            watchUrl,
          });

      await apiFetch(`/api/conversations/${convId}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          messageType: 'video',
          content: messageContent,
          mediaUrl: post.videoUrl,
        }),
      });
      await recordShareBump();
      setSentFriendIds((prev) => ({ ...prev, [friend.id]: true }));
      onNotify(fmt(t.share.sendToFriendSuccess, { username: friend.username }));
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.sendToFriendFailed);
    } finally {
      setBusyAction(null);
    }
  };

  // 4. Collections Picker
  const openCollectionView = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setSubView('collection');
    setCollectionsLoading(true);
    try {
      const res = await apiFetch<{ collections: VideoCollection[] }>('/api/collections');
      setCollections(res.collections || []);
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.collectionLoadFailed);
    } finally {
      setCollectionsLoading(false);
    }
  };

  const handleToggleCollectionItem = async (col: VideoCollection) => {
    if (!currentUser) return;
    setBusyAction(`col:${col.id}`);
    try {
      const res = await apiFetch<{ collection: VideoCollection; added: boolean }>(
        `/api/collections/${col.id}/toggle`,
        {
          method: 'POST',
          body: JSON.stringify({ postId: post.id }),
        }
      );
      setCollections((prev) =>
        prev.map((c) => (c.id === col.id ? res.collection : c))
      );
      if (isSupabaseConfigured) {
        void syncCollectionItemToSupabase(col.id, post.id, res.added);
      }
      onNotify(
        res.added
          ? fmt(t.share.collectionAddedToast, { name: col.name })
          : fmt(t.share.collectionRemovedToast, { name: col.name })
      );
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.collectionUpdateFailed);
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const trimmed = newCollectionName.trim();
    if (!trimmed) return;
    setBusyAction('create-col');
    try {
      const res = await apiFetch<{ collection: VideoCollection }>('/api/collections', {
        method: 'POST',
        body: JSON.stringify({ name: trimmed, postId: post.id }),
      });
      setCollections((prev) => [res.collection, ...prev]);
      setNewCollectionName('');
      if (isSupabaseConfigured) {
        void syncCollectionToSupabase({
          id: res.collection.id,
          user_id: currentUser.id,
          name: res.collection.name,
        }).then(() => syncCollectionItemToSupabase(res.collection.id, post.id, true));
      }
      onNotify(fmt(t.share.collectionCreatedToast, { name: res.collection.name }));
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.collectionCreateFailed);
    } finally {
      setBusyAction(null);
    }
  };

  // 5. Report
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('report');
    try {
      const res = await apiFetch<{ ok: boolean; reportId: string }>(`/api/posts/${post.id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: selectedReason, details: reportDetails.trim() }),
      });
      if (isSupabaseConfigured) {
        void syncPostReportToSupabase({
          id: res.reportId,
          post_id: post.id,
          reporter_id: currentUser?.id || null,
          reason: selectedReason,
          details: reportDetails.trim(),
        });
      }
      onNotify(t.share.reportSuccess);
      onClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.reportFailed);
    } finally {
      setBusyAction(null);
    }
  };

  // 6. Not Interested
  const handleNotInterested = async () => {
    setBusyAction('not-interested');
    try {
      await apiFetch(`/api/posts/${post.id}/not-interested`, { method: 'POST' });
      onNotify(t.share.notInterestedSuccess);
      onNotInterested(post.id);
      onClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.notInterestedFailed);
    } finally {
      setBusyAction(null);
    }
  };

  // 7. Block User
  const handleConfirmBlock = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setBusyAction('block');
    try {
      await apiFetch<{ isBlocked: boolean }>(`/api/profiles/${post.authorId}/block`, {
        method: 'POST',
      });
      onNotify(fmt(t.share.blockSuccess, { username: post.author.username }));
      onUserBlocked(post.authorId);
      onClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.blockFailed);
    } finally {
      setBusyAction(null);
    }
  };

  // 8. Delete Post (Owner Only)
  const handleConfirmDelete = async () => {
    if (!isOwner) return;
    setBusyAction('delete');
    try {
      const res = await apiFetch<{
        ok: boolean;
        deletedVideoUrl?: string;
        deletedStoragePath?: string;
      }>(`/api/posts/${post.id}`, { method: 'DELETE' });
      if (isSupabaseConfigured) {
        await deletePostFromSupabase(
          post.id,
          res.deletedVideoUrl || post.videoUrl,
          res.deletedStoragePath || post.storagePath
        );
      }
      onNotify(t.share.deleteSuccess);
      onPostDeleted(post.id);
      onClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.deleteFailed);
    } finally {
      setBusyAction(null);
    }
  };

  // 9. Save Privacy Settings (Owner Only)
  const handleSavePrivacy = async () => {
    if (!isOwner || !currentUser) return;
    setBusyAction('privacy');
    try {
      const res = await apiFetch<{ post: VideoPost }>(`/api/posts/${post.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          audience: privAudience,
          allowDownload: privDownload,
          allowDuet: privDuet,
          allowStitch: privStitch,
          allowComments: privComments,
          allowSoundReuse: privSound,
        }),
      });
      if (isSupabaseConfigured) {
        void syncPostToSupabase({
          id: res.post.id,
          author_id: currentUser.id,
          video_url: res.post.videoUrl,
          storage_path: res.post.storagePath,
          cover_url: res.post.coverUrl,
          caption: res.post.caption,
          hashtags: res.post.hashtags,
          category: res.post.category,
          sound_id: res.post.soundId || null,
          sound_title: res.post.soundTitle,
          audience: res.post.audience,
          status: res.post.status,
          allow_comments: res.post.allowComments,
          allow_duet: res.post.allowDuet,
          allow_stitch: res.post.allowStitch ?? res.post.allowDuet,
          allow_download: res.post.allowDownload,
          allow_sound_reuse: res.post.allowSoundReuse,
          allow_ad_attribution: res.post.allowAdAttribution,
          filter_preset: res.post.filterPreset,
          text_overlay: res.post.textOverlay,
          trim_start: res.post.trimStart,
          trim_end: res.post.trimEnd,
        });
      }
      onPostUpdated(res.post);
      onNotify(t.share.privacySavedSuccess);
      setSubView('menu');
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : t.share.privacySaveFailed);
    } finally {
      setBusyAction(null);
    }
  };

  const filteredFriends = friendsList.filter((f) => {
    const q = friendSearch.trim().toLowerCase();
    if (!q) return true;
    return f.username.toLowerCase().includes(q) || f.displayName.toLowerCase().includes(q);
  });

  const subViewTitle: Record<SheetSubView, string> = {
    menu: t.share.subViewMenu,
    friends: t.share.subViewFriends,
    stitch: t.share.subViewStitch,
    collection: t.share.subViewCollection,
    report: t.share.subViewReport,
    privacy: t.share.subViewPrivacy,
    'confirm-block': t.share.subViewBlock,
    'confirm-delete': t.share.subViewDelete,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.share.dialogAria}
      onClick={onClose}
      className="fixed inset-0 w-[100dvw] h-[100dvh] z-50 flex items-end justify-center bg-slate-950/30 transition-opacity"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full md:max-w-xl max-h-[85dvh] rounded-t-3xl flex flex-col overflow-hidden text-slate-100 backdrop-blur-2xl bg-[linear-gradient(155deg,rgba(12,24,52,0.82)_0%,rgba(28,20,64,0.78)_48%,rgba(16,32,68,0.84)_100%)] border-t border-x border-cyan-300/40 shadow-[0_-16px_48px_rgba(34,211,238,0.22),0_-4px_24px_rgba(244,114,182,0.18)]"
      >
        {/* Subtle Aurora Top Edge Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-sky-400 via-purple-400 to-pink-400"
        />

        {/* Drag Handle */}
        <div className="shrink-0 pt-2 pb-0.5 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-white/30" />
        </div>

        {/* Sheet Header */}
        <div className="shrink-0 px-4 pb-2.5 flex items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            {subView !== 'menu' && (
              <button
                type="button"
                onClick={() => setSubView('menu')}
                aria-label={t.share.backMenuAria}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white shrink-0"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              </button>
            )}
            <div className="min-w-0">
              <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
                {subViewTitle[subView]}
              </h3>
              <p className="text-[11px] text-cyan-200/90 truncate">
                @{post.author.username} · {post.caption || t.share.defaultVideoTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.share.closeAria}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 hover:text-white shrink-0 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3 pb-safe space-y-3">
          {subView === 'menu' && (
            <>
              {/* BAGIAN 1: Bagikan ke Teman, WhatsApp, Facebook, Salin Tautan */}
              <div>
                <p className="text-[11px] font-semibold text-sky-200/80 mb-2.5">
                  {t.share.sectionShareTo}
                </p>
                <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
                  <button
                    type="button"
                    onClick={openFriendsView}
                    className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                  >
                    <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400/25 via-sky-500/25 to-indigo-500/25 border border-cyan-300/45 flex items-center justify-center text-cyan-200 group-active:scale-95 transition shadow-[0_6px_18px_-6px_rgba(34,211,238,0.5)]">
                      <Users className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight max-w-[70px]">
                      {t.share.shareToFriends}
                    </span>
                  </button>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      void handleExternalShareClick('WhatsApp');
                    }}
                    className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                  >
                    <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400/25 to-teal-500/25 border border-emerald-300/45 flex items-center justify-center text-emerald-200 group-active:scale-95 transition shadow-[0_6px_18px_-6px_rgba(52,211,153,0.45)]">
                      <MessageCircle className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight">
                      {t.share.whatsapp}
                    </span>
                  </a>

                  <a
                    href={facebookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      void handleExternalShareClick('Facebook');
                    }}
                    className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                  >
                    <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500/30 to-blue-600/30 border border-sky-300/45 flex items-center justify-center text-sky-200 group-active:scale-95 transition shadow-[0_6px_18px_-6px_rgba(56,189,248,0.45)]">
                      <Globe className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight">
                      {t.share.facebook}
                    </span>
                  </a>

                  <button
                    type="button"
                    disabled={busyAction === 'copy'}
                    onClick={handleCopyLink}
                    className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0 disabled:opacity-50"
                  >
                    <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-400/25 to-pink-500/25 border border-purple-300/45 flex items-center justify-center text-fuchsia-200 group-active:scale-95 transition shadow-[0_6px_18px_-6px_rgba(168,85,247,0.45)]">
                      <Link2 className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight">
                      {t.share.copyLink}
                    </span>
                  </button>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

              {/* BAGIAN 2: Unduh, Duet, Stitch, Edit, Favorit, Koleksi */}
              <div>
                <p className="text-[11px] font-semibold text-purple-200/80 mb-2.5">
                  {t.share.sectionActions}
                </p>
                <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
                  {/* Unduh Video */}
                  <button
                    type="button"
                    disabled={isDownloading}
                    onClick={() => {
                      if (!canDownload) {
                        onNotify(t.share.downloadDisabledToast);
                        return;
                      }
                      void onDownload(post);
                    }}
                    className={`min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0 ${
                      !canDownload ? 'opacity-45' : ''
                    }`}
                  >
                    <span className="w-14 h-14 rounded-2xl bg-white/10 border border-cyan-300/35 flex items-center justify-center text-cyan-200 group-active:scale-95 transition">
                      <Download className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight max-w-[70px]">
                      {isDownloading
                        ? t.share.downloadingVideo
                        : canDownload
                        ? t.share.downloadVideo
                        : t.share.downloadOff}
                    </span>
                  </button>

                  {/* Duet */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!canDuet) {
                        onNotify(t.share.duetDisabledToast);
                        return;
                      }
                      onClose();
                      onStartDuet(post);
                    }}
                    className={`min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0 ${
                      !canDuet ? 'opacity-45' : ''
                    }`}
                  >
                    <span className="w-14 h-14 rounded-2xl bg-white/10 border border-sky-300/35 flex items-center justify-center text-sky-200 group-active:scale-95 transition">
                      <Columns2 className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight">
                      {canDuet ? t.share.duet : t.share.duetOff}
                    </span>
                  </button>

                  {/* Stitch */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!canStitch) {
                        onNotify(t.share.stitchDisabledToast);
                        return;
                      }
                      setStitchStart(0);
                      setStitchEnd(5);
                      setSubView('stitch');
                    }}
                    className={`min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0 ${
                      !canStitch ? 'opacity-45' : ''
                    }`}
                  >
                    <span className="w-14 h-14 rounded-2xl bg-white/10 border border-purple-300/35 flex items-center justify-center text-purple-200 group-active:scale-95 transition">
                      <Scissors className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight">
                      {canStitch ? t.share.stitch : t.share.stitchOff}
                    </span>
                  </button>

                  {/* Edit Video (Pemilik Video Saja) */}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditVideo(post);
                      }}
                      className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                    >
                      <span className="w-14 h-14 rounded-2xl bg-white/10 border border-pink-300/40 flex items-center justify-center text-pink-200 group-active:scale-95 transition">
                        <Edit3 className="w-6 h-6" />
                      </span>
                      <span className="text-[11px] font-medium text-white text-center leading-tight">
                        {t.share.editVideo}
                      </span>
                    </button>
                  )}

                  {/* Simpan ke Favorit */}
                  <button
                    type="button"
                    disabled={busyAction === 'fav'}
                    onClick={async () => {
                      if (!currentUser) {
                        onRequireAuth();
                        return;
                      }
                      setBusyAction('fav');
                      try {
                        await onToggleFavorite(post);
                      } finally {
                        setBusyAction(null);
                      }
                    }}
                    className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                  >
                    <span
                      className={`w-14 h-14 rounded-2xl border flex items-center justify-center group-active:scale-95 transition ${
                        post.isSaved
                          ? 'bg-cyan-400/25 border-cyan-300/70 text-cyan-200'
                          : 'bg-white/10 border-white/25 text-white'
                      }`}
                    >
                      <Bookmark className={`w-6 h-6 ${post.isSaved ? 'fill-cyan-300' : ''}`} />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight max-w-[72px]">
                      {post.isSaved ? t.share.favorited : t.share.saveFavorite}
                    </span>
                  </button>

                  {/* Tambahkan ke Koleksi */}
                  <button
                    type="button"
                    onClick={openCollectionView}
                    className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                  >
                    <span className="w-14 h-14 rounded-2xl bg-white/10 border border-fuchsia-300/35 flex items-center justify-center text-fuchsia-200 group-active:scale-95 transition">
                      <FolderPlus className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight max-w-[74px]">
                      {t.share.addToCollection}
                    </span>
                  </button>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

              {/* BAGIAN 3: Tidak Tertarik, Laporkan, Blokir, Privasi, Hapus */}
              <div>
                <p className="text-[11px] font-semibold text-pink-200/80 mb-2.5">
                  {t.share.sectionControls}
                </p>
                <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
                  {!isOwner && (
                    <button
                      type="button"
                      disabled={busyAction === 'not-interested'}
                      onClick={handleNotInterested}
                      className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                    >
                      <span className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-slate-200 group-active:scale-95 transition">
                        <EyeOff className="w-6 h-6" />
                      </span>
                      <span className="text-[11px] font-medium text-white text-center leading-tight max-w-[70px]">
                        {t.share.notInterested}
                      </span>
                    </button>
                  )}

                  {/* Laporkan (Tersedia untuk semua pengguna) */}
                  <button
                    type="button"
                    onClick={() => setSubView('report')}
                    className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                  >
                    <span className="w-14 h-14 rounded-2xl bg-white/10 border border-amber-300/35 flex items-center justify-center text-amber-200 group-active:scale-95 transition">
                      <Flag className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-medium text-white text-center leading-tight">
                      {t.share.report}
                    </span>
                  </button>

                  {!isOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          onRequireAuth();
                          return;
                        }
                        setSubView('confirm-block');
                      }}
                      className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                    >
                      <span className="w-14 h-14 rounded-2xl bg-white/10 border border-rose-300/40 flex items-center justify-center text-rose-200 group-active:scale-95 transition">
                        <Ban className="w-6 h-6" />
                      </span>
                      <span className="text-[11px] font-medium text-white text-center leading-tight max-w-[70px]">
                        {t.share.blockUser}
                      </span>
                    </button>
                  )}

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setSubView('confirm-delete')}
                      aria-label={t.share.deleteVideoAria}
                      className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                    >
                      <span className="w-14 h-14 rounded-2xl bg-rose-500/25 border border-rose-400/60 flex items-center justify-center text-rose-200 group-active:scale-95 transition shadow-[0_6px_18px_-6px_rgba(244,63,94,0.5)]">
                        <Trash2 className="w-6 h-6" />
                      </span>
                      <span className="text-[11px] font-semibold text-rose-200 text-center leading-tight max-w-[70px]">
                        {t.share.deleteVideo}
                      </span>
                    </button>
                  )}

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setSubView('privacy')}
                      className="min-w-[68px] flex flex-col items-center gap-1.5 group shrink-0"
                    >
                      <span className="w-14 h-14 rounded-2xl bg-white/10 border border-cyan-300/40 flex items-center justify-center text-cyan-200 group-active:scale-95 transition">
                        <Shield className="w-6 h-6" />
                      </span>
                      <span className="text-[11px] font-medium text-white text-center leading-tight max-w-[72px]">
                        {t.share.privacySettings}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {/* SUB-VIEW: Bagikan ke Teman di dalam JivLaw */}
          {subView === 'friends' && (
            <div className="space-y-3">
              <input
                type="text"
                value={friendSearch}
                onChange={(e) => setFriendSearch(e.target.value)}
                placeholder={t.share.searchFriendsPlaceholder}
                className="w-full min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-xs text-white placeholder:text-slate-300 focus:outline-none focus:border-cyan-300"
              />
              <input
                type="text"
                value={friendNote}
                onChange={(e) => setFriendNote(e.target.value)}
                placeholder={t.share.friendNotePlaceholder}
                className="w-full min-h-[42px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-xs text-white placeholder:text-slate-300 focus:outline-none focus:border-purple-300"
              />

              {friendsLoading ? (
                <p className="py-6 text-center text-xs text-sky-200">{t.share.loadingFriends}</p>
              ) : filteredFriends.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-300">
                  {t.share.noFriendsFound}
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredFriends.map((friend) => {
                    const isSent = Boolean(sentFriendIds[friend.id]);
                    const isSending = busyAction === `friend:${friend.id}`;
                    return (
                      <div
                        key={friend.id}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 border border-white/10 px-3 py-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={friend.avatarUrl}
                            alt={friend.displayName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-cyan-300/40 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">
                              {friend.displayName}
                            </p>
                            <p className="text-[11px] text-cyan-200 truncate">@{friend.username}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isSent || isSending}
                          onClick={() => handleSendToFriend(friend)}
                          className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition ${
                            isSent
                              ? 'bg-emerald-500/25 border border-emerald-300/50 text-emerald-200'
                              : 'crystal-btn text-slate-950'
                          }`}
                        >
                          {isSent ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              {t.share.sentBtn}
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              {isSending ? t.share.sendingBtn : t.share.sendBtn}
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUB-VIEW: Stitch Clip Trimmer */}
          {subView === 'stitch' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-200">
                {fmt(t.share.stitchDesc, { username: post.author.username })}
              </p>
              <div className="flex gap-3 items-center">
                <div className="w-24 aspect-[9/16] rounded-2xl overflow-hidden bg-slate-950/60 border border-cyan-300/35 shrink-0">
                  <video
                    ref={stitchVideoRef}
                    src={post.videoUrl}
                    controls
                    playsInline
                    muted
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) {
                        const rounded = Math.max(1, Number(d.toFixed(1)));
                        setStitchDuration(rounded);
                        setStitchStart(0);
                        setStitchEnd(Math.min(rounded, 5));
                      }
                    }}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (v.currentTime < stitchStart || v.currentTime >= stitchEnd) {
                        v.currentTime = stitchStart;
                      }
                    }}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="flex-1 space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between text-xs text-cyan-200 tabular-nums">
                    <span>{fmt(t.share.stitchClipDuration, { dur: (stitchEnd - stitchStart).toFixed(1) })}</span>
                    <span>{fmt(t.share.stitchTotalOriginal, { total: stitchDuration.toFixed(1) })}</span>
                  </div>
                  <label className="block text-[11px] text-slate-200">
                    {fmt(t.share.stitchStartLabel, { sec: stitchStart.toFixed(1) })}
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, Number((stitchEnd - 0.5).toFixed(1)))}
                      step={0.5}
                      value={stitchStart}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setStitchStart(val);
                        if (stitchVideoRef.current) stitchVideoRef.current.currentTime = val;
                      }}
                      className="w-full accent-cyan-400 mt-1"
                    />
                  </label>
                  <label className="block text-[11px] text-slate-200">
                    {fmt(t.share.stitchEndLabel, { sec: stitchEnd.toFixed(1) })}
                    <input
                      type="range"
                      min={Math.min(stitchDuration, Number((stitchStart + 0.5).toFixed(1)))}
                      max={stitchDuration}
                      step={0.5}
                      value={stitchEnd}
                      onChange={(e) => setStitchEnd(Number(e.target.value))}
                      className="w-full accent-pink-400 mt-1"
                    />
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartStitch(post, stitchStart, stitchEnd);
                }}
                className="w-full min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center justify-center gap-2"
              >
                <Scissors className="w-4 h-4" />
                {t.share.stitchRecordBtn}
              </button>
            </div>
          )}

          {/* SUB-VIEW: Collection Folders */}
          {subView === 'collection' && (
            <div className="space-y-3">
              <form onSubmit={handleCreateCollection} className="flex gap-2">
                <input
                  type="text"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  maxLength={50}
                  placeholder={t.share.newCollectionPlaceholder}
                  className="flex-1 min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-3.5 text-xs text-white placeholder:text-slate-300"
                />
                <button
                  type="submit"
                  disabled={!newCollectionName.trim() || busyAction === 'create-col'}
                  className="min-h-[44px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950 disabled:opacity-45 shrink-0"
                >
                  {t.share.createBtn}
                </button>
              </form>

              {collectionsLoading ? (
                <p className="py-6 text-center text-xs text-sky-200">{t.share.loadingCollections}</p>
              ) : (
                <div className="space-y-2">
                  {collections.map((col) => {
                    const inFolder = col.postIds.includes(post.id);
                    const loadingThis = busyAction === `col:${col.id}`;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        disabled={loadingThis}
                        onClick={() => handleToggleCollectionItem(col)}
                        className={`w-full min-h-[52px] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 border transition text-start ${
                          inFolder
                            ? 'bg-cyan-400/20 border-cyan-300/60 text-white'
                            : 'bg-white/10 border-white/10 text-slate-200 hover:bg-white/15'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{col.name}</p>
                          <p className="text-[11px] text-slate-300 tabular-nums">
                            {fmt(t.share.collectionSavedCount, { count: col.postIds.length })}
                          </p>
                        </div>
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            inFolder ? 'bg-cyan-300 text-slate-950' : 'bg-white/10 text-white/60'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUB-VIEW: Report Reasons (All Users) */}
          {subView === 'report' && (
            <form onSubmit={handleSubmitReport} className="space-y-3">
              <p className="text-xs text-slate-200">
                {t.share.reportPrompt}
              </p>
              <div className="space-y-1.5">
                {t.share.reportReasons.map((reason, idx) => (
                  <label
                    key={reason}
                    className={`flex items-center justify-between gap-3 min-h-[44px] px-3.5 py-2 rounded-xl border cursor-pointer text-xs transition ${
                      selectedReasonIndex === idx
                        ? 'bg-amber-400/20 border-amber-300/60 text-white font-semibold'
                        : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span>{reason}</span>
                    <input
                      type="radio"
                      name="report-reason"
                      checked={selectedReasonIndex === idx}
                      onChange={() => setSelectedReasonIndex(idx)}
                      className="accent-amber-400"
                    />
                  </label>
                ))}
              </div>
              <textarea
                rows={2}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                maxLength={300}
                placeholder={t.share.reportDetailsPlaceholder}
                className="w-full rounded-xl bg-white/10 border border-white/15 p-3 text-xs text-white placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={busyAction === 'report'}
                className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 text-xs font-bold text-slate-950 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Flag className="w-4 h-4" />
                {busyAction === 'report' ? t.share.reportSendingBtn : t.share.reportSubmitBtn}
              </button>
            </form>
          )}

          {/* SUB-VIEW: Privacy Settings (Owner Only) */}
          {subView === 'privacy' && isOwner && (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-cyan-200 mb-2">
                  {t.share.privacyAudienceTitle}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPrivAudience('public')}
                    className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border ${
                      privAudience === 'public'
                        ? 'crystal-btn border-transparent text-slate-950'
                        : 'bg-white/10 border-white/15 text-slate-200'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                    {t.share.privacyPublic}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrivAudience('private')}
                    className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border ${
                      privAudience === 'private'
                        ? 'crystal-btn border-transparent text-slate-950'
                        : 'bg-white/10 border-white/15 text-slate-200'
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                    {t.share.privacyPrivateSelf}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-white/10">
                {[
                  { label: t.share.privacyAllowDownload, checked: privDownload, set: setPrivDownload },
                  { label: t.share.privacyAllowDuet, checked: privDuet, set: setPrivDuet },
                  { label: t.share.privacyAllowStitch, checked: privStitch, set: setPrivStitch },
                  { label: t.share.privacyAllowComments, checked: privComments, set: setPrivComments },
                  { label: t.share.privacyAllowSound, checked: privSound, set: setPrivSound },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="flex items-center justify-between min-h-[42px] px-2 rounded-xl hover:bg-white/5 cursor-pointer"
                  >
                    <span className="text-xs text-slate-100">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.set(e.target.checked)}
                      className="w-5 h-5 accent-cyan-400"
                    />
                  </label>
                ))}
              </div>

              <button
                type="button"
                disabled={busyAction === 'privacy'}
                onClick={handleSavePrivacy}
                className="w-full min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Shield className="w-4 h-4" />
                {busyAction === 'privacy' ? t.share.privacySavingBtn : t.share.privacySaveBtn}
              </button>
            </div>
          )}

          {/* SUB-VIEW: Confirm Block User */}
          {subView === 'confirm-block' && !isOwner && (
            <div className="space-y-4 py-1">
              <div className="rounded-2xl bg-rose-500/15 border border-rose-400/35 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-100 space-y-1">
                  <p className="font-semibold text-white">
                    {fmt(t.share.blockConfirmTitle, { username: post.author.username })}
                  </p>
                  <p className="text-slate-300 leading-relaxed">
                    {fmt(t.share.blockConfirmDesc, { username: post.author.username })}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSubView('menu')}
                  className="min-h-[46px] rounded-xl bg-white/10 text-xs font-semibold text-white"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  disabled={busyAction === 'block'}
                  onClick={handleConfirmBlock}
                  className="min-h-[46px] rounded-xl bg-rose-500 hover:bg-rose-600 text-xs font-bold text-white disabled:opacity-50"
                >
                  {busyAction === 'block' ? t.share.blockingBtn : t.share.blockConfirmBtn}
                </button>
              </div>
            </div>
          )}

          {/* SUB-VIEW: Confirm Delete Video (Owner Only) */}
          {subView === 'confirm-delete' && isOwner && (
            <div className="space-y-4 py-1">
              <div className="rounded-2xl bg-rose-500/15 border border-rose-400/35 p-4 flex items-start gap-3">
                <Trash2 className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-100 space-y-1">
                  <p className="font-semibold text-white">{t.share.deleteConfirmTitle}</p>
                  <p className="text-slate-300 leading-relaxed">
                    {t.share.deleteConfirmDesc}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSubView('menu')}
                  className="min-h-[46px] rounded-xl bg-white/10 text-xs font-semibold text-white"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  disabled={busyAction === 'delete'}
                  onClick={handleConfirmDelete}
                  className="min-h-[46px] rounded-xl bg-rose-500 hover:bg-rose-600 text-xs font-bold text-white disabled:opacity-50"
                >
                  {busyAction === 'delete' ? t.share.deletingBtn : t.share.deleteConfirmBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

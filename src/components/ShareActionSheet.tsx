import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Bookmark,
  Check,
  Copy,
  Download,
  Edit3,
  EyeOff,
  Flag,
  Link2,
  QrCode,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  deletePostFromSupabase,
  isSupabaseConfigured,
  syncPostReportToSupabase,
  syncPostToSupabase,
} from '../lib/supabase';
import type { UserProfile, VideoPost } from '../types/jivlaw';
import { useI18n } from '../i18n';

type SheetSubView =
  | 'menu'
  | 'edit'
  | 'report'
  | 'qr'
  | 'confirm-block'
  | 'confirm-delete';

const REPORT_REASONS = [
  'Spam',
  'Kekerasan',
  'Konten seksual',
  'Ujaran kebencian',
  'Penipuan',
  'Pelanggaran hak cipta',
  'Lainnya',
] as const;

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

const WhatsAppLogo: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path
      fill="#FFFFFF"
      d="M16.01 3C8.84 3 3.01 8.83 3.01 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16.01 29C23.17 29 29 23.17 29 16S23.17 3 16.01 3zm0 23.62c-2.02 0-4-.54-5.73-1.57l-.41-.24-3.96 1.04 1.06-3.86-.27-.4A10.6 10.6 0 0 1 5.39 16c0-5.86 4.76-10.62 10.62-10.62 5.85 0 10.61 4.76 10.61 10.62 0 5.85-4.76 10.62-10.61 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.3 3.3c.16.21 2.26 3.45 5.47 4.83.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.74.27-1.38.19-1.51-.08-.14-.29-.22-.61-.38z"
    />
  </svg>
);

const WhatsAppStatusLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
    <circle
      cx="18"
      cy="18"
      r="14.5"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeDasharray="24 5.5 24 5.5 24 5.5"
      strokeLinecap="round"
      transform="rotate(-90 18 18)"
    />
    <path
      fill="#FFFFFF"
      d="M22.84 20.66c-.26-.13-1.55-.76-1.79-.85-.24-.09-.41-.13-.59.13-.17.26-.67.85-.83 1.02-.15.17-.3.2-.57.07-.26-.13-1.1-.41-2.1-1.3-.78-.69-1.3-1.55-1.45-1.81-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.46.13-.15.17-.26.26-.43.09-.17.04-.33-.02-.46-.07-.13-.59-1.42-.81-1.94-.21-.51-.43-.44-.59-.45h-.5c-.17 0-.46.07-.7.33-.24.26-.91.89-.91 2.18s.94 2.53 1.07 2.7c.13.17 1.85 2.83 4.48 3.96.63.27 1.11.43 1.49.55.63.2 1.2.17 1.65.1.5-.07 1.55-.63 1.77-1.24.22-.61.22-1.13.15-1.24-.07-.11-.24-.17-.5-.3z"
    />
  </svg>
);

const FacebookLogo: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      fill="#FFFFFF"
      d="M14.12 22v-9.03h3.03l.45-3.52h-3.48V7.2c0-1.02.28-1.71 1.75-1.71h1.87V2.34A25.1 25.1 0 0 0 15.02 2c-2.69 0-4.53 1.64-4.53 4.66v2.79H7.45v3.52h3.04V22h3.63z"
    />
  </svg>
);

const TelegramLogo: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      fill="#FFFFFF"
      d="M20.665 3.717 2.935 10.554c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z"
    />
  </svg>
);

const XLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      fill="#FFFFFF"
      d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
    />
  </svg>
);

export const ShareActionSheet: React.FC<ShareActionSheetProps> = ({
  post,
  currentUser,
  onClose,
  onRequireAuth,
  onNotify,
  onShareCountChange,
  onToggleFavorite,
  onPostUpdated,
  onPostDeleted,
  onNotInterested,
  onUserBlocked,
}) => {
  const { translateError } = useI18n();
  const isOwner = Boolean(
    currentUser &&
      (currentUser.id === post.authorId ||
        (post.author?.id && currentUser.id === post.author.id) ||
        (currentUser.supabaseUserId && post.authorId === currentUser.supabaseUserId))
  );
  const isAdmin = Boolean(
    currentUser && (currentUser.isAdmin === true || currentUser.role === 'admin')
  );
  const canDelete = isOwner || isAdmin;

  const [entered, setEntered] = useState(false);
  const [subView, setSubView] = useState<SheetSubView>('menu');
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Swipe-down-to-close state
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const closingRef = useRef(false);

  // Edit caption state
  const [editCaption, setEditCaption] = useState(post.caption || '');

  // Report state
  const [selectedReason, setSelectedReason] = useState<(typeof REPORT_REASONS)[number]>(
    REPORT_REASONS[0]
  );
  const [reportDetails, setReportDetails] = useState('');

  // QR code state
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    setEditCaption(post.caption || '');
  }, [post.id, post.caption]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const watchUrl = `${window.location.origin}/?video=${encodeURIComponent(post.id)}`;
  const videoTitle = (post.caption || `Video dari @${post.author.username}`).trim().slice(0, 160);
  const shareTextWithUrl = `${videoTitle}\n${watchUrl}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareTextWithUrl)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(watchUrl)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(watchUrl)}&text=${encodeURIComponent(videoTitle)}`;
  const xHref = `https://twitter.com/intent/tweet?url=${encodeURIComponent(watchUrl)}&text=${encodeURIComponent(videoTitle)}`;

  useEffect(() => {
    if (subView !== 'qr') return;
    let active = true;
    setQrError(false);
    QRCode.toDataURL(watchUrl, {
      width: 480,
      margin: 2,
      color: {
        dark: '#0A0A0B',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrError(true);
      });
    return () => {
      active = false;
    };
  }, [subView, watchUrl]);

  const animateClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setEntered(false);
    setDragY(0);
    window.setTimeout(() => {
      onClose();
    }, 180);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') animateClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swipe-down gesture handlers (attached to drag handle + header)
  const handleDragPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartYRef.current = e.clientY;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const delta = Math.max(0, e.clientY - dragStartYRef.current);
    setDragY(delta);
  };

  const handleDragPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const delta = Math.max(0, e.clientY - dragStartYRef.current);
    dragStartYRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (delta > 85) {
      animateClose();
    } else {
      setDragY(0);
    }
  };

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

  const copyTextToClipboard = async (text: string) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  };

  const handleCopyLink = async (closeAfter = true) => {
    setBusyAction('copy');
    try {
      await copyTextToClipboard(watchUrl);
      await recordShareBump();
      onNotify('Tautan disalin');
      if (closeAfter) animateClose();
    } catch {
      onNotify('Gagal menyalin tautan');
    } finally {
      setBusyAction(null);
    }
  };

  const handleWhatsAppStatusShare = async () => {
    setBusyAction('wa-status');
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: videoTitle,
          text: videoTitle,
          url: watchUrl,
        });
        await recordShareBump();
        animateClose();
        return;
      }
      await copyTextToClipboard(watchUrl);
      await recordShareBump();
      onNotify('Tautan disalin. Buka WhatsApp Status untuk menempelkan.');
      animateClose();
    } catch (err) {
      const name = (err as Error)?.name;
      if (name !== 'AbortError') {
        onNotify('Fitur berbagi sistem tidak tersedia di perangkat ini.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleExternalShare = () => {
    void recordShareBump();
  };

  const handleSaveCaption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner || !currentUser) return;
    const trimmed = editCaption.trim();
    if (trimmed.length > 500) {
      onNotify('Caption maksimal 500 karakter.');
      return;
    }
    setBusyAction('edit');
    try {
      const res = await apiFetch<{ post: VideoPost }>(`/api/posts/${post.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ caption: trimmed }),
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
      onNotify('Caption video diperbarui');
      setSubView('menu');
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : 'Gagal menyimpan perubahan caption');
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!canDelete) return;
    setBusyAction('delete');
    try {
      const res = await apiFetch<{
        ok: boolean;
        deletedVideoUrl?: string;
        deletedStoragePath?: string;
      }>(`/api/posts/${post.id}`, { method: 'DELETE' });
      if (isSupabaseConfigured) {
        try {
          await deletePostFromSupabase(
            post.id,
            res.deletedVideoUrl || post.videoUrl,
            res.deletedStoragePath || post.storagePath
          );
        } catch {
          // Server-side service role deletion already runs inside DELETE /api/posts/:id
        }
      }
      onPostDeleted(post.id);
      onNotify('Video terhapus');
      animateClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : 'Gagal menghapus video');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('report');
    try {
      const res = await apiFetch<{ ok: boolean; reportId: string }>(`/api/posts/${post.id}/report`, {
        method: 'POST',
        body: JSON.stringify({
          reason: selectedReason,
          details: reportDetails.trim(),
        }),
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
      onNotify('Laporan dikirim ke tim admin');
      animateClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : 'Gagal mengirim laporan');
    } finally {
      setBusyAction(null);
    }
  };

  const handleNotInterested = async () => {
    setBusyAction('not-interested');
    try {
      await apiFetch(`/api/posts/${post.id}/not-interested`, { method: 'POST' });
      onNotInterested(post.id);
      onNotify('Video ini tidak akan ditampilkan lagi');
      animateClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : 'Gagal menyimpan preferensi');
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmBlock = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setBusyAction('block');
    try {
      await apiFetch<{ isBlocked: boolean }>(`/api/profiles/${post.authorId}/block`, {
        method: 'POST',
        body: JSON.stringify({ forceBlock: true }),
      });
      onUserBlocked(post.authorId);
      onNotify(`@${post.author.username} telah diblokir`);
      animateClose();
    } catch (err) {
      const msg = (err as Error).message;
      onNotify(msg ? translateError(msg) : 'Gagal memblokir pengguna');
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleSave = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setBusyAction('save');
    try {
      await onToggleFavorite(post);
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `jivlaw-qr-${post.id.replace(/[^a-zA-Z0-9_-]/g, '')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify('Kode QR diunduh');
  };

  const sheetTitle: Record<SheetSubView, string> = {
    menu: 'Bagikan ke',
    edit: 'Edit caption',
    report: 'Laporkan video',
    qr: 'Kode QR video',
    'confirm-block': `Blokir @${post.author.username}?`,
    'confirm-delete': 'Hapus video?',
  };

  const backdropOpacity = entered ? Math.max(0, 1 - dragY / 320) : 0;
  const translateY = entered ? dragY : 420;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan video"
      onClick={animateClose}
      style={{
        backgroundColor: `rgba(0, 0, 0, ${0.62 * backdropOpacity})`,
      }}
      className="fixed inset-0 w-[100dvw] h-[100dvh] z-50 flex items-end justify-center transition-[background-color] duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: `translateY(${translateY}px)`,
          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative w-full sm:max-w-lg max-h-[82dvh] rounded-t-[20px] bg-[#161618] border-t border-white/10 text-white flex flex-col overflow-hidden shadow-[0_-12px_40px_rgba(0,0,0,0.65)]"
      >
        {/* Drag Handle + Header */}
        <div
          onPointerDown={handleDragPointerDown}
          onPointerMove={handleDragPointerMove}
          onPointerUp={handleDragPointerEnd}
          onPointerCancel={handleDragPointerEnd}
          className="shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
        >
          <div className="pt-2.5 pb-1.5 flex justify-center">
            <div className="w-10 h-1 rounded-full bg-white/30" />
          </div>

          <div className="relative px-4 pb-3 flex items-center justify-center min-h-[40px]">
            {subView !== 'menu' && (
              <button
                type="button"
                onClick={() => setSubView('menu')}
                aria-label="Kembali"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-white/90 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}

            <h3 className="text-[15px] font-semibold text-white tracking-[-0.01em] truncate max-w-[70%]">
              {sheetTitle[subView]}
            </h3>

            <button
              type="button"
              onClick={animateClose}
              aria-label="Tutup"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-safe">
          {subView === 'menu' && (
            <div className="pb-5">
              {/* Row 1: Official Brand Social Apps */}
              <div className="flex items-start gap-4 overflow-x-auto no-scrollbar px-4 pt-1 pb-4">
                {/* 1. WhatsApp */}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleExternalShare}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 group active:scale-95 transition-transform"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#25D366] flex items-center justify-center shadow-sm">
                    <WhatsAppLogo className="w-7 h-7" />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/90 text-center">
                    WhatsApp
                  </span>
                </a>

                {/* 2. Status WhatsApp */}
                <button
                  type="button"
                  disabled={busyAction === 'wa-status'}
                  onClick={handleWhatsAppStatusShare}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 group active:scale-95 transition-transform disabled:opacity-60"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#25D366] flex items-center justify-center shadow-sm">
                    <WhatsAppStatusLogo className="w-9 h-9" />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/90 text-center">
                    Status WhatsApp
                  </span>
                </button>

                {/* 3. Facebook */}
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleExternalShare}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 group active:scale-95 transition-transform"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#1877F2] flex items-center justify-center shadow-sm">
                    <FacebookLogo className="w-7 h-7" />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/90 text-center">
                    Facebook
                  </span>
                </a>

                {/* 4. Telegram */}
                <a
                  href={telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleExternalShare}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 group active:scale-95 transition-transform"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#26A5E4] flex items-center justify-center shadow-sm">
                    <TelegramLogo className="w-7 h-7 -ml-0.5" />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/90 text-center">
                    Telegram
                  </span>
                </a>

                {/* 5. X */}
                <a
                  href={xHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleExternalShare}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 group active:scale-95 transition-transform"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#000000] border border-white/20 flex items-center justify-center shadow-sm">
                    <XLogo className="w-[22px] h-[22px]" />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/90 text-center">
                    X
                  </span>
                </a>

                {/* 6. Salin Tautan */}
                <button
                  type="button"
                  disabled={busyAction === 'copy'}
                  onClick={() => void handleCopyLink(true)}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 group active:scale-95 transition-transform disabled:opacity-60"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#3A3A3D] flex items-center justify-center shadow-sm">
                    <Link2 className="w-[22px] h-[22px] text-white" strokeWidth={2} />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/90 text-center">
                    Salin Tautan
                  </span>
                </button>
              </div>

              {/* Thin Divider */}
              <div className="h-px bg-white/10 mx-4" />

              {/* Row 2: Action Circles (depends on ownership) */}
              <div className="flex items-start gap-4 overflow-x-auto no-scrollbar px-4 pt-4 pb-1">
                {isOwner ? (
                  <>
                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => {
                        setEditCaption(post.caption || '');
                        setSubView('edit');
                      }}
                      className="w-[64px] shrink-0 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                    >
                      <span className="w-[52px] h-[52px] rounded-full bg-[#2A2A2D] hover:bg-[#343438] flex items-center justify-center transition-colors">
                        <Edit3 className="w-[22px] h-[22px] text-white" strokeWidth={1.6} />
                      </span>
                      <span className="text-[11px] leading-[1.2] text-white/85 text-center">
                        Edit
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    {/* Laporkan */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReason(REPORT_REASONS[0]);
                        setReportDetails('');
                        setSubView('report');
                      }}
                      className="w-[64px] shrink-0 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                    >
                      <span className="w-[52px] h-[52px] rounded-full bg-[#2A2A2D] hover:bg-[#343438] flex items-center justify-center transition-colors">
                        <Flag className="w-[22px] h-[22px] text-white" strokeWidth={1.6} />
                      </span>
                      <span className="text-[11px] leading-[1.2] text-white/85 text-center">
                        Laporkan
                      </span>
                    </button>

                    {/* Blokir */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          onRequireAuth();
                          return;
                        }
                        setSubView('confirm-block');
                      }}
                      className="w-[64px] shrink-0 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                    >
                      <span className="w-[52px] h-[52px] rounded-full bg-[#2A2A2D] hover:bg-[#343438] flex items-center justify-center transition-colors">
                        <Ban className="w-[22px] h-[22px] text-white" strokeWidth={1.6} />
                      </span>
                      <span className="text-[11px] leading-[1.2] text-white/85 text-center">
                        Blokir
                      </span>
                    </button>

                    {/* Tidak Tertarik */}
                    <button
                      type="button"
                      disabled={busyAction === 'not-interested'}
                      onClick={handleNotInterested}
                      className="w-[64px] shrink-0 flex flex-col items-center gap-2 active:scale-95 transition-transform disabled:opacity-60"
                    >
                      <span className="w-[52px] h-[52px] rounded-full bg-[#2A2A2D] hover:bg-[#343438] flex items-center justify-center transition-colors">
                        <EyeOff className="w-[22px] h-[22px] text-white" strokeWidth={1.6} />
                      </span>
                      <span className="text-[11px] leading-[1.2] text-white/85 text-center">
                        Tidak Tertarik
                      </span>
                    </button>
                  </>
                )}

                {/* Simpan */}
                <button
                  type="button"
                  disabled={busyAction === 'save'}
                  onClick={handleToggleSave}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 active:scale-95 transition-transform disabled:opacity-60"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#2A2A2D] hover:bg-[#343438] flex items-center justify-center transition-colors">
                    <Bookmark
                      className={`w-[22px] h-[22px] ${post.isSaved ? 'text-[#FE2C55] fill-[#FE2C55]' : 'text-white'}`}
                      strokeWidth={1.6}
                    />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/85 text-center">
                    {post.isSaved ? 'Tersimpan' : 'Simpan'}
                  </span>
                </button>

                {/* Kode QR */}
                <button
                  type="button"
                  onClick={() => setSubView('qr')}
                  className="w-[64px] shrink-0 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                >
                  <span className="w-[52px] h-[52px] rounded-full bg-[#2A2A2D] hover:bg-[#343438] flex items-center justify-center transition-colors">
                    <QrCode className="w-[22px] h-[22px] text-white" strokeWidth={1.6} />
                  </span>
                  <span className="text-[11px] leading-[1.2] text-white/85 text-center">
                    Kode QR
                  </span>
                </button>

                {/* Hapus (Pemilik Video atau Admin) */}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setSubView('confirm-delete')}
                    className="w-[64px] shrink-0 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                  >
                    <span className="w-[52px] h-[52px] rounded-full bg-[#2A2A2D] hover:bg-[#343438] flex items-center justify-center transition-colors">
                      <Trash2 className="w-[22px] h-[22px] text-red-500" strokeWidth={1.8} />
                    </span>
                    <span className="text-[11px] leading-[1.2] text-red-400 text-center">
                      Hapus
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SUB-VIEW: Edit Caption (Owner Only) */}
          {subView === 'edit' && isOwner && (
            <form onSubmit={handleSaveCaption} className="px-4 pt-1 pb-5 space-y-3">
              <div>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  placeholder="Tulis caption video..."
                  autoFocus
                  className="w-full rounded-xl bg-[#242427] border border-white/15 px-3.5 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/40 resize-none"
                />
                <div className="mt-1 flex justify-end text-[11px] text-white/45 tabular-nums">
                  {editCaption.length}/500
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubView('menu')}
                  className="min-h-[44px] rounded-xl bg-[#2A2A2D] hover:bg-[#343438] text-sm font-medium text-white transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busyAction === 'edit'}
                  className="min-h-[44px] rounded-xl bg-[#FE2C55] hover:bg-[#e8254b] text-sm font-semibold text-white disabled:opacity-50 transition"
                >
                  {busyAction === 'edit' ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          )}

          {/* SUB-VIEW: Laporkan Video */}
          {subView === 'report' && (
            <form onSubmit={handleSubmitReport} className="px-4 pt-1 pb-5 space-y-3">
              <p className="text-xs text-white/60">
                Pilih alasan melaporkan video dari @{post.author.username}.
              </p>
              <div className="divide-y divide-white/10 rounded-xl bg-[#222225] overflow-hidden">
                {REPORT_REASONS.map((reason) => {
                  const selected = selectedReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setSelectedReason(reason)}
                      className="w-full min-h-[46px] px-4 py-2.5 flex items-center justify-between text-left text-sm text-white hover:bg-white/5 transition"
                    >
                      <span className={selected ? 'font-semibold text-white' : 'text-white/85'}>
                        {reason}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition ${
                          selected
                            ? 'bg-[#FE2C55] border-[#FE2C55] text-white'
                            : 'border-white/30'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                maxLength={300}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Tambahan keterangan (opsional)"
                className="w-full rounded-xl bg-[#242427] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/40 resize-none"
              />
              <button
                type="submit"
                disabled={busyAction === 'report'}
                className="w-full min-h-[46px] rounded-xl bg-[#FE2C55] hover:bg-[#e8254b] text-sm font-semibold text-white disabled:opacity-50 transition"
              >
                {busyAction === 'report' ? 'Mengirim...' : 'Kirim Laporan'}
              </button>
            </form>
          )}

          {/* SUB-VIEW: Kode QR */}
          {subView === 'qr' && (
            <div className="px-4 pt-2 pb-5 flex flex-col items-center gap-4">
              <div className="w-56 h-56 rounded-2xl bg-white p-3 flex items-center justify-center shadow-lg">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`Kode QR untuk video @${post.author.username}`}
                    className="w-full h-full object-contain rounded-lg"
                  />
                ) : qrError ? (
                  <span className="text-xs text-zinc-600 text-center px-3">
                    Gagal membuat kode QR
                  </span>
                ) : (
                  <span className="text-xs text-zinc-500">Membuat kode QR...</span>
                )}
              </div>

              <div className="text-center max-w-[260px]">
                <p className="text-sm font-semibold text-white truncate">
                  @{post.author.username}
                </p>
                <p className="text-xs text-white/55 truncate mt-0.5">
                  {post.caption || 'Pindai untuk membuka video ini'}
                </p>
              </div>

              <div className="w-full grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyLink(false)}
                  className="min-h-[44px] rounded-xl bg-[#2A2A2D] hover:bg-[#343438] text-sm font-medium text-white inline-flex items-center justify-center gap-2 transition"
                >
                  <Copy className="w-4 h-4" />
                  Salin Tautan
                </button>
                <button
                  type="button"
                  disabled={!qrDataUrl}
                  onClick={handleDownloadQr}
                  className="min-h-[44px] rounded-xl bg-[#FE2C55] hover:bg-[#e8254b] text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-50 transition"
                >
                  <Download className="w-4 h-4" />
                  Unduh QR
                </button>
              </div>
            </div>
          )}

          {/* SUB-VIEW: Konfirmasi Blokir */}
          {subView === 'confirm-block' && !isOwner && (
            <div className="px-4 pt-1 pb-5 space-y-4">
              <div className="rounded-xl bg-[#222225] p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#FE2C55] shrink-0 mt-0.5" />
                <p className="text-sm text-white/80 leading-relaxed">
                  Semua video dari <span className="font-semibold text-white">@{post.author.username}</span> akan langsung disembunyikan dari feed kamu.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubView('menu')}
                  className="min-h-[46px] rounded-xl bg-[#2A2A2D] hover:bg-[#343438] text-sm font-medium text-white transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={busyAction === 'block'}
                  onClick={handleConfirmBlock}
                  className="min-h-[46px] rounded-xl bg-[#FE2C55] hover:bg-[#e8254b] text-sm font-semibold text-white disabled:opacity-50 transition"
                >
                  {busyAction === 'block' ? 'Memblokir...' : 'Blokir'}
                </button>
              </div>
            </div>
          )}

          {/* SUB-VIEW: Konfirmasi Hapus (Pemilik Video atau Admin) */}
          {subView === 'confirm-delete' && canDelete && (
            <div className="px-4 pt-1 pb-5 space-y-4">
              <div className="rounded-xl bg-[#222225] p-4 flex items-start gap-3">
                <Trash2 className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-white/85 leading-relaxed">
                  Hapus video ini? Video akan terhapus permanen.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubView('menu')}
                  className="min-h-[46px] rounded-xl bg-[#2A2A2D] hover:bg-[#343438] text-sm font-medium text-white transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={busyAction === 'delete'}
                  onClick={handleConfirmDelete}
                  className="min-h-[46px] rounded-xl bg-[#FE2C55] hover:bg-[#e8254b] text-sm font-semibold text-white disabled:opacity-50 transition"
                >
                  {busyAction === 'delete' ? 'Menghapus...' : 'Hapus'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

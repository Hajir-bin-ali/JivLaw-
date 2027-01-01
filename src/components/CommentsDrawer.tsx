import React, { useCallback, useEffect, useState } from 'react';
import { Flag, Heart, Pencil, Reply, Send, Trash2, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { UserProfile, VideoComment, VideoPost } from '../types/jivlaw';
import { useI18n } from '../i18n';

interface CommentsDrawerProps {
  post: VideoPost;
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onClose: () => void;
  onCountChange: (postId: string, total: number) => void;
}

export const CommentsDrawer: React.FC<CommentsDrawerProps> = ({
  post,
  currentUser,
  onRequireAuth,
  onClose,
  onCountChange,
}) => {
  const { t, fmt, formatDate, translateError } = useI18n();
  const [comments, setComments] = useState<VideoComment[]>([]);
  const [total, setTotal] = useState(post.commentsCount);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<VideoComment | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadComments = useCallback(
    async (pageNum: number, append = false) => {
      setLoading(true);
      try {
        const res = await apiFetch<{ comments: VideoComment[]; total: number; hasMore: boolean }>(
          `/api/posts/${post.id}/comments?page=${pageNum}&limit=10`
        );
        setComments((prev) => (append ? [...prev, ...res.comments] : res.comments));
        setTotal(res.total);
        setHasMore(res.hasMore);
        onCountChange(post.id, res.total);
      } catch {
        setStatusMsg(t.comments.loadFailed);
      } finally {
        setLoading(false);
      }
    },
    [post.id, onCountChange, t.comments.loadFailed]
  );

  useEffect(() => {
    loadComments(1, false);
  }, [loadComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const clean = text.trim();
    if (!clean) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/posts/${post.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({
          content: clean,
          parentId: replyTo ? replyTo.id : null,
        }),
      });
      setText('');
      setReplyTo(null);
      await loadComments(1, false);
    } catch (err) {
      setStatusMsg(translateError((err as Error).message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      const res = await apiFetch<{ isLiked: boolean; likesCount: number }>(
        `/api/comments/${commentId}/like`,
        { method: 'POST' }
      );
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            return { ...c, isLiked: res.isLiked, likesCount: res.likesCount };
          }
          if (c.replies) {
            return {
              ...c,
              replies: c.replies.map((r) =>
                r.id === commentId ? { ...r, isLiked: res.isLiked, likesCount: res.likesCount } : r
              ),
            };
          }
          return c;
        })
      );
    } catch (err) {
      setStatusMsg(translateError((err as Error).message));
    }
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editValue.trim()) return;
    try {
      await apiFetch(`/api/comments/${commentId}`, {
        method: 'PATCH',
        body: JSON.stringify({ content: editValue.trim() }),
      });
      setEditingId(null);
      await loadComments(1, false);
    } catch (err) {
      setStatusMsg(translateError((err as Error).message));
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await apiFetch(`/api/comments/${commentId}`, { method: 'DELETE' });
      await loadComments(1, false);
    } catch (err) {
      setStatusMsg(translateError((err as Error).message));
    }
  };

  const handleReport = async (commentId: string) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      await apiFetch(`/api/comments/${commentId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: t.comments.reportReasonDefault }),
      });
      setStatusMsg(t.comments.reportSubmitted);
    } catch (err) {
      setStatusMsg(translateError((err as Error).message));
    }
  };

  const renderComment = (item: VideoComment, isReply = false) => {
    const isOwner = currentUser?.id === item.authorId;
    return (
      <div key={item.id} className={`${isReply ? 'ms-10 mt-2.5 ps-3 border-s border-white/15' : 'py-3 border-b border-white/10'}`}>
        <div className="flex items-start gap-3">
          <img
            src={item.author.avatarUrl}
            alt={item.author.displayName}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-white/20 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-white truncate">@{item.author.username}</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-400 tabular-nums">
                {formatDate(item.createdAt, { day: 'numeric', month: 'short' })}
              </span>
            </div>

            {editingId === item.id ? (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 min-h-[38px] rounded-lg bg-white/10 border border-cyan-400/50 px-3 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => handleSaveEdit(item.id)}
                  className="px-3 rounded-lg crystal-btn text-xs font-semibold text-slate-950"
                >
                  {t.comments.saveBtn}
                </button>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-100 break-words leading-relaxed">{item.content}</p>
            )}

            <div className="mt-2 flex items-center gap-4 text-xs text-slate-300">
              <button
                type="button"
                onClick={() => handleLikeComment(item.id)}
                className={`inline-flex items-center gap-1 min-h-[32px] ${item.isLiked ? 'text-pink-400' : 'hover:text-white'}`}
              >
                <Heart className={`w-3.5 h-3.5 ${item.isLiked ? 'fill-current' : ''}`} />
                <span className="tabular-nums">{item.likesCount}</span>
              </button>

              {!isReply && (
                <button
                  type="button"
                  onClick={() => setReplyTo(item)}
                  className="inline-flex items-center gap-1 min-h-[32px] hover:text-cyan-300"
                >
                  <Reply className="w-3.5 h-3.5" />
                  {t.comments.replyBtn}
                </button>
              )}

              {isOwner ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setEditValue(item.content);
                    }}
                    className="inline-flex items-center gap-1 min-h-[32px] hover:text-cyan-300"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {t.comments.editBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1 min-h-[32px] hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.comments.deleteBtn}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleReport(item.id)}
                  className="inline-flex items-center gap-1 min-h-[32px] hover:text-amber-300"
                >
                  <Flag className="w-3.5 h-3.5" />
                  {t.comments.reportBtn}
                </button>
              )}
            </div>
          </div>
        </div>
        {item.replies?.map((r) => renderComment(r, true))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/60 backdrop-blur-sm">
      <div className="w-full md:max-w-lg h-[78dvh] md:h-[74vh] rounded-t-3xl md:rounded-3xl holo-glass holo-border flex flex-col overflow-hidden text-slate-100">
        <div className="w-10 h-1.5 bg-white/30 rounded-full mx-auto mt-2.5 md:hidden" />

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <h3 className="font-display text-base font-semibold text-white tabular-nums">
            {fmt(t.comments.title, { count: total })}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.comments.closeAria}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {statusMsg && (
          <div className="mx-4 mt-2 rounded-xl bg-cyan-500/20 border border-cyan-400/30 px-3 py-2 text-xs text-cyan-100">
            {statusMsg}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {loading && comments.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-300">{t.comments.loading}</p>
          ) : comments.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-300">
              {t.comments.emptyPrompt}
            </p>
          ) : (
            <>
              {comments.map((c) => renderComment(c))}
              {hasMore && (
                <button
                  type="button"
                  onClick={() => {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    loadComments(nextPage, true);
                  }}
                  className="w-full my-3 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-cyan-200"
                >
                  {t.comments.loadMoreBtn}
                </button>
              )}
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 bg-transparent jivlaw-transparent-bar pb-safe">
          {replyTo && (
            <div className="mb-2 flex items-center justify-between text-xs text-cyan-200 bg-cyan-500/10 px-3 py-1.5 rounded-lg">
              <span>{fmt(t.comments.replyingTo, { username: replyTo.author.username })}</span>
              <button type="button" onClick={() => setReplyTo(null)} className="text-slate-300 hover:text-white">
                {t.comments.cancelReply}
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={!post.allowComments}
              placeholder={
                post.allowComments
                  ? t.comments.writePlaceholder
                  : t.comments.disabledPlaceholder
              }
              className="flex-1 min-h-[44px] rounded-xl bg-white/10 border border-white/15 px-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={submitting || !post.allowComments || !text.trim()}
              aria-label={t.comments.sendAria}
              className="min-h-[44px] min-w-[44px] px-4 rounded-xl crystal-btn text-slate-950 font-semibold flex items-center justify-center disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

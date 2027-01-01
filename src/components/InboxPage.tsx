import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  ImagePlus,
  KeyRound,
  MessageSquare,
  Reply,
  Send,
  Smile,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { apiFetch, jivlawSocket } from '../lib/api';
import { ChatApiSettingsModal, type ApiConnectionHealth } from './ChatApiSettingsModal';
import { HeaderCoinBalance } from './HeaderCoinBalance';
import type {
  ApiKeysStatus,
  AppNotification,
  ChatMessage,
  ConversationSummary,
  UserProfile,
} from '../types/jivlaw';

interface InboxPageProps {
  currentUser: UserProfile | null;
  walletBalance?: number | null;
  onOpenWallet?: () => void;
  onRequireAuth: () => void;
  initialConversationId?: string | null;
  initialDraftText?: string | null;
  onInitialConversationHandled?: () => void;
}

const EMOJIS = ['✨', '🌟', '🦋', '💜', '🎵', '🔥', '🙌', '💎'];

export const InboxPage: React.FC<InboxPageProps> = ({
  currentUser,
  walletBalance = null,
  onOpenWallet,
  onRequireAuth,
  initialConversationId = null,
  initialDraftText = null,
  onInitialConversationHandled,
}) => {
  const { t, fmt, translateNotification, translateError } = useI18n();
  const [tab, setTab] = useState<'messages' | 'notifications'>('messages');
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [creators, setCreators] = useState<UserProfile[]>([]);
  const [activeConv, setActiveConv] = useState<ConversationSummary | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [showApiPanel, setShowApiPanel] = useState(false);
  const [apiStatus, setApiStatus] = useState<ApiKeysStatus | null>(null);
  const [fonnteHealth, setFonnteHealth] = useState<ApiConnectionHealth>('disconnected');
  const [translatorHealth, setTranslatorHealth] = useState<ApiConnectionHealth>('disconnected');
  const [actionError, setActionError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isAdmin = Boolean(currentUser?.isAdmin);

  const loadApiStatus = useCallback(async () => {
    if (!currentUser || !isAdmin) {
      setApiStatus(null);
      setFonnteHealth('disconnected');
      setTranslatorHealth('disconnected');
      setShowApiPanel(false);
      return;
    }
    try {
      const res = await apiFetch<{ apiKeys: ApiKeysStatus }>('/api/settings/api-keys');
      setApiStatus(res.apiKeys);
      setFonnteHealth(res.apiKeys.fonnteConfigured ? 'active' : 'disconnected');
      setTranslatorHealth(res.apiKeys.translatorConfigured ? 'active' : 'disconnected');
    } catch {
      // Ignore transient status fetch failure
    }
  }, [currentUser, isAdmin]);

  const loadInbox = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [convRes, notifRes] = await Promise.all([
        apiFetch<{ conversations: ConversationSummary[]; availableCreators: UserProfile[] }>(
          '/api/conversations'
        ),
        apiFetch<{ notifications: AppNotification[] }>('/api/notifications'),
      ]);
      setConversations(convRes.conversations);
      setCreators(convRes.availableCreators);
      setNotifications(notifRes.notifications);
    } catch {
      // Ignore
    }
  }, [currentUser]);

  useEffect(() => {
    loadInbox();
    loadApiStatus();
  }, [loadInbox, loadApiStatus]);

  const loadMessages = useCallback(async (convId: string) => {
    const res = await apiFetch<{ messages: ChatMessage[] }>(`/api/conversations/${convId}/messages`);
    setMessages(res.messages);
  }, []);

  useEffect(() => {
    if (!currentUser || !initialConversationId) return;
    let active = true;
    const openTarget = async () => {
      try {
        setTab('messages');
        const convRes = await apiFetch<{
          conversations: ConversationSummary[];
          availableCreators: UserProfile[];
        }>('/api/conversations');
        if (!active) return;
        setConversations(convRes.conversations);
        setCreators(convRes.availableCreators);
        const found = convRes.conversations.find((c) => c.id === initialConversationId);
        if (found) {
          setActiveConv(found);
          await loadMessages(found.id);
        }
        if (initialDraftText) {
          setText(initialDraftText);
        }
      } catch {
        // Ignore transient failure
      } finally {
        if (active) {
          onInitialConversationHandled?.();
        }
      }
    };
    void openTarget();
    return () => {
      active = false;
    };
  }, [
    currentUser,
    initialConversationId,
    initialDraftText,
    loadMessages,
    onInitialConversationHandled,
  ]);

  useEffect(() => {
    const unsub = jivlawSocket.subscribe((event, payload) => {
      if (event === 'chat:message') {
        const msg = payload as ChatMessage;
        if (activeConv && msg.conversationId === activeConv.id) {
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
        }
        loadInbox();
      } else if (event === 'notification:new') {
        const n = payload as AppNotification;
        setNotifications((prev) => (prev.some((x) => x.id === n.id) ? prev : [n, ...prev]));
      }
    });
    return () => unsub();
  }, [activeConv, loadInbox]);

  const overallDotClass =
    fonnteHealth === 'failed' || translatorHealth === 'failed'
      ? 'bg-rose-400'
      : fonnteHealth === 'active' || translatorHealth === 'active'
        ? 'bg-emerald-400'
        : 'bg-slate-400';

  if (!currentUser) {
    return (
      <div className="jivlaw-viewport-shell w-full m-0 p-0 pt-safe pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] flex flex-col items-center justify-center">
        <div className="w-full h-full flex flex-col items-center justify-center holo-glass px-5 py-8 text-center text-slate-100">
          <MessageSquare className="w-10 h-10 text-cyan-300 mx-auto" />
          <h2 className="mt-3 font-display text-2xl font-bold text-white">{t.inbox.guestTitle}</h2>
          <p className="mt-2 text-xs text-slate-300 max-w-sm">
            {t.inbox.guestSubtitle}
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="mt-5 w-full max-w-sm min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950"
          >
            {t.inbox.guestBtn}
          </button>
        </div>
      </div>
    );
  }

  const showError = (err: unknown) => {
    const msg = err instanceof Error ? err.message : String(err || '');
    setActionError(translateError(msg));
    window.setTimeout(() => setActionError(null), 3500);
  };

  const handleOpenConversation = async (conv: ConversationSummary) => {
    try {
      setActiveConv(conv);
      await loadMessages(conv.id);
      loadInbox();
    } catch (err) {
      showError(err);
    }
  };

  const handleStartChat = async (recipientId: string) => {
    try {
      const res = await apiFetch<{ conversationId: string }>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ recipientId }),
      });
      setShowNewChat(false);
      await loadInbox();
      const convRes = await apiFetch<{ conversations: ConversationSummary[] }>('/api/conversations');
      const found = convRes.conversations.find((c) => c.id === res.conversationId);
      if (found) await handleOpenConversation(found);
    } catch (err) {
      showError(err);
    }
  };

  const handleSendMessage = async (
    e?: React.FormEvent,
    override?: { messageType: ChatMessage['messageType']; content: string; mediaUrl?: string }
  ) => {
    if (e) e.preventDefault();
    if (!activeConv) return;
    const payload = override || {
      messageType: 'text' as const,
      content: text.trim(),
    };
    if (!payload.content && !payload.mediaUrl) return;
    try {
      const res = await apiFetch<{ message: ChatMessage }>(`/api/conversations/${activeConv.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          replyToId: replyTo?.id || null,
        }),
      });
      setMessages((prev) => (prev.some((m) => m.id === res.message.id) ? prev : [...prev, res.message]));
      if (!override) setText('');
      setReplyTo(null);
      loadInbox();
    } catch (err) {
      showError(err);
    }
  };

  const handleAttachMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeConv) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = String(reader.result);
        const uploaded = await apiFetch<{ url: string }>('/api/upload', {
          method: 'POST',
          body: JSON.stringify({ dataUrl, kind: 'chat' }),
        });
        await handleSendMessage(undefined, {
          messageType: file.type.startsWith('video') ? 'video' : 'image',
          content: file.name,
          mediaUrl: uploaded.url,
        });
      } catch (err) {
        showError(err);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteConversation = async (convId: string) => {
    try {
      await apiFetch(`/api/conversations/${convId}`, { method: 'DELETE' });
      if (activeConv?.id === convId) setActiveConv(null);
      loadInbox();
    } catch (err) {
      showError(err);
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await apiFetch('/api/notifications/read', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      showError(err);
    }
  };

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="jivlaw-viewport-shell w-full m-0 p-0 flex flex-col overflow-hidden pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))]">
      <div className="shrink-0 w-full pt-safe px-3 py-2.5 border-b border-white/10 bg-transparent jivlaw-transparent-bar flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{t.inbox.headerTitle}</h2>
          {onOpenWallet && (
            <HeaderCoinBalance
              balance={walletBalance}
              isAuthenticated={Boolean(currentUser)}
              onClick={onOpenWallet}
              variant="surface"
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowApiPanel(true)}
              aria-label={t.inboxApi.triggerAria}
              className="min-h-[40px] px-3 rounded-xl holo-glass holo-border text-xs font-semibold text-white hover:bg-white/15 inline-flex items-center gap-2"
            >
              <span className={`w-2 h-2 rounded-full ${overallDotClass}`} />
              <KeyRound className="w-3.5 h-3.5 text-cyan-300" />
              <span>{t.inboxApi.triggerBtn}</span>
            </button>
          )}
          <div className="inline-flex p-1 rounded-xl holo-glass gap-1">
            <button
              type="button"
              onClick={() => setTab('messages')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold ${
                tab === 'messages' ? 'crystal-btn text-slate-950' : 'text-slate-200'
              }`}
            >
              {t.inbox.messagesTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('notifications')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                tab === 'notifications' ? 'crystal-btn text-slate-950' : 'text-slate-200'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              {t.inbox.notificationsTab} {unreadNotifs > 0 ? `(${unreadNotifs})` : ''}
            </button>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="shrink-0 mx-3 mt-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-100">
          {actionError}
        </div>
      )}

      {tab === 'notifications' ? (
        <div className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain bg-transparent p-0 space-y-0 jivlaw-unified-list">
          <div className="flex items-center justify-between px-3.5 py-2.5">
            <h3 className="text-sm font-semibold text-white">{t.inbox.recentActivityTitle}</h3>
            <button
              type="button"
              onClick={handleMarkNotificationsRead}
              className="text-xs text-cyan-300 hover:underline inline-flex items-center gap-1"
            >
              <CheckCheck className="w-4 h-4" />
              {t.inbox.markReadBtn}
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-300">{t.inbox.emptyNotifSimple}</p>
          ) : (
            notifications.map((n) => {
              const loc = translateNotification(n.title, n.body);
              return (
                <div
                  key={n.id}
                  className={`px-3.5 py-3 flex items-start gap-3 ${
                    n.isRead ? 'bg-transparent' : 'bg-cyan-400/10'
                  }`}
                >
                  <img
                    src={n.actorAvatar || '/assets/aistudio/IMG-20261115-WA1548_05b6485c.jpg'}
                    alt={n.actorName || 'JivLaw'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white">{loc.title}</p>
                    <p className="text-xs text-slate-200 mt-0.5">{loc.body}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : activeConv ? (
        /* CHAT THREAD (Full Remaining Height & Width Edge-to-Edge) */
        <div className="flex-1 min-h-0 w-full holo-glass flex flex-col overflow-hidden">
          <div className="shrink-0 px-3 py-2.5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveConv(null)}
                aria-label={t.inbox.backToListAria}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-white/10 flex items-center justify-center text-white"
              >
                <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
              </button>
              <img
                src={activeConv.otherUser.avatarUrl}
                alt={activeConv.otherUser.displayName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-white">{activeConv.otherUser.displayName}</p>
                <p className="text-[11px] text-cyan-200">@{activeConv.otherUser.username}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowApiPanel(true)}
                  aria-label={t.inboxApi.triggerAria}
                  className="min-h-[40px] px-2.5 rounded-xl hover:bg-white/10 text-cyan-200 inline-flex items-center gap-1.5 text-[11px] font-semibold"
                >
                  <span className={`w-2 h-2 rounded-full ${overallDotClass}`} />
                  <KeyRound className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDeleteConversation(activeConv.id)}
                aria-label={t.inbox.deleteConvAria}
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-white/10 text-rose-300 flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => {
              const mine = m.senderId === currentUser.id;
              return (
                <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      mine
                        ? 'crystal-btn text-slate-950 font-medium'
                        : 'bg-white/15 text-white'
                    }`}
                  >
                    {m.replyPreview && (
                      <div className="mb-1.5 text-[11px] opacity-75 border-s-2 border-current ps-2">
                        {m.replyPreview}
                      </div>
                    )}
                    {m.messageType === 'image' && m.mediaUrl ? (
                      <img
                        src={m.mediaUrl}
                        alt={t.inbox.imageAttachmentAlt}
                        referrerPolicy="no-referrer"
                        className="rounded-xl max-h-56 object-cover"
                      />
                    ) : m.messageType === 'video' && m.mediaUrl ? (
                      <div className="space-y-1.5">
                        <video src={m.mediaUrl} controls playsInline className="rounded-xl max-h-56 w-full" />
                        {m.content && (
                          <p className="text-xs whitespace-pre-wrap break-words opacity-95">{m.content}</p>
                        )}
                      </div>
                    ) : (
                      <p className="break-words">{m.content}</p>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                    <button
                      type="button"
                      onClick={() => setReplyTo(m)}
                      className="hover:text-cyan-300 inline-flex items-center gap-0.5"
                    >
                      <Reply className="w-3 h-3" /> {t.inbox.replyBtn}
                    </button>
                    {mine && <span>{m.status === 'read' ? t.inbox.msgReadStatus : t.inbox.msgSentStatus}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-white/10 bg-transparent jivlaw-transparent-bar space-y-2">
            {replyTo && (
              <div className="flex items-center justify-between text-xs text-cyan-200 bg-cyan-500/10 px-3 py-1 rounded-lg">
                <span className="truncate">{fmt(t.inbox.replyingPrefix, { content: replyTo.content })}</span>
                <button type="button" onClick={() => setReplyTo(null)}>{t.common.cancel}</button>
              </div>
            )}
            {showEmojis && (
              <div className="flex gap-2 pb-1">
                {EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      handleSendMessage(undefined, { messageType: 'emoji', content: em });
                      setShowEmojis(false);
                    }}
                    className="min-h-[36px] min-w-[36px] rounded-xl bg-white/10 hover:bg-white/20 text-lg"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={handleSendMessage} className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleAttachMedia}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={t.inbox.attachMediaAria}
                className="min-h-[42px] min-w-[42px] rounded-xl holo-glass text-cyan-300 flex items-center justify-center"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowEmojis((s) => !s)}
                aria-label={t.inbox.pickEmojiAria}
                className="min-h-[42px] min-w-[42px] rounded-xl holo-glass text-fuchsia-300 flex items-center justify-center"
              >
                <Smile className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t.inbox.chatPrivatePlaceholder}
                className="flex-1 min-h-[42px] rounded-xl bg-white/10 border border-white/15 px-3 text-sm text-white"
              />
              <button
                type="submit"
                aria-label={t.inbox.sendAria}
                className="min-h-[42px] min-w-[42px] rounded-xl crystal-btn text-slate-950 flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* CONVERSATION LIST */
        <div className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain holo-glass p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">{t.inbox.privateConvsTitle}</h3>
            <button
              type="button"
              onClick={() => setShowNewChat((v) => !v)}
              className="min-h-[38px] px-3 rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {t.inbox.newMessageBtn}
            </button>
          </div>

          {showNewChat && (
            <div className="rounded-2xl bg-white/10 p-3 space-y-2">
              <p className="text-xs text-cyan-200 font-medium">{t.inbox.chooseCreatorTitle}</p>
              <div className="flex flex-wrap gap-2">
                {creators.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleStartChat(c.id)}
                    className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white flex items-center gap-2"
                  >
                    <img src={c.avatarUrl} alt={c.displayName} referrerPolicy="no-referrer" className="w-5 h-5 rounded-full object-cover" />
                    @{c.username}
                  </button>
                ))}
              </div>
            </div>
          )}

          {conversations.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-300">{t.inbox.emptyChatSimple}</p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className="rounded-2xl bg-white/5 hover:bg-white/10 p-3 flex items-center justify-between gap-3 transition"
              >
                <button
                  type="button"
                  onClick={() => handleOpenConversation(conv)}
                  className="flex-1 flex items-center gap-3 min-w-0 text-start"
                >
                  <img
                    src={conv.otherUser.avatarUrl}
                    alt={conv.otherUser.displayName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white truncate">{conv.otherUser.displayName}</p>
                    <p className="text-xs text-slate-300 truncate">{conv.lastMessage}</p>
                  </div>
                  {conv.unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full crystal-btn text-[11px] font-bold text-slate-950 tabular-nums">
                      {conv.unreadCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteConversation(conv.id)}
                  aria-label={t.inbox.deleteConvAria}
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-white/10 text-slate-400 hover:text-rose-300 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {isAdmin && (
        <ChatApiSettingsModal
          open={showApiPanel}
          onClose={() => setShowApiPanel(false)}
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          apiStatus={apiStatus}
          fonnteHealth={fonnteHealth}
          translatorHealth={translatorHealth}
          onStatusUpdated={setApiStatus}
          onFonnteHealthChange={setFonnteHealth}
          onTranslatorHealthChange={setTranslatorHealth}
        />
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Ban } from 'lucide-react';
import type { LiveCommentItem, LiveStreamRoom, UserProfile } from '../types/jivlaw';
import {
  resolveLiveCommentAuthor,
  resolveSenderInitials,
  resolveSenderNickname,
} from '../utils/giftPresentation';
import { FanClubLevelBadge } from './FanClubLevelBadge';

interface LiveCommentItemRowProps {
  comment: LiveCommentItem;
  stream: LiveStreamRoom;
  currentUser: UserProfile | null;
  isHost: boolean;
  hostBadgeLabel: string;
  blockAriaLabel: string;
  depthFromBottom?: number;
  animateEntry?: boolean;
  onSelectAuthorProfile: (comment: LiveCommentItem) => void;
  onReplyToUser: (displayName: string) => void;
  onBlockUser: (userId: string) => void;
}

/**
 * Compute smooth progressive upward exit styling:
 * - Bottom 6 lines (depth 0..5) remain 100% crisp (`opacity: 1`, `blur(0px)`).
 * - Lines 7, 8, 9+ progressively gain blur and fade out cleanly until disappearing.
 */
function getCommentAttenuationStyle(depthFromBottom?: number): React.CSSProperties | undefined {
  if (depthFromBottom === undefined || depthFromBottom <= 5) return undefined;
  if (depthFromBottom === 6) {
    return { opacity: 0.66, filter: 'blur(0.95px)', transform: 'translate3d(0, -1px, 0)' };
  }
  if (depthFromBottom === 7) {
    return { opacity: 0.34, filter: 'blur(2.1px)', transform: 'translate3d(0, -2px, 0)' };
  }
  if (depthFromBottom === 8) {
    return { opacity: 0.12, filter: 'blur(3.4px)', transform: 'translate3d(0, -3px, 0)' };
  }
  return {
    opacity: 0,
    filter: 'blur(4.8px)',
    transform: 'translate3d(0, -4px, 0)',
    pointerEvents: 'none',
  };
}

/**
 * LIVE Comment Row:
 * - Shows clickable circular profile photo on the left of every comment (host, viewer, and gift activity).
 * - Displays Display Name (never `@username`) cleanly formatted as `[Avatar] Display Name: message`.
 * - Falls back to a clickable circular default initials avatar when no photo is set or image fails.
 * - Navigates strictly to the comment author's own `userId` profile when avatar is clicked.
 */
export const LiveCommentItemRow: React.FC<LiveCommentItemRowProps> = ({
  comment,
  stream,
  currentUser,
  isHost,
  hostBadgeLabel,
  blockAriaLabel,
  depthFromBottom,
  animateEntry = false,
  onSelectAuthorProfile,
  onReplyToUser,
  onBlockUser,
}) => {
  const { userId, displayName, avatarUrl } = resolveLiveCommentAuthor(
    comment,
    stream,
    currentUser
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const showPhoto = Boolean(avatarUrl && !imgFailed);
  const fromHost = userId === stream.hostId;
  const replyDisplay = comment.replyToUsername
    ? resolveSenderNickname(comment.replyToUsername, undefined, '')
    : '';
  const attenuationStyle = getCommentAttenuationStyle(depthFromBottom);
  const rowAnimClass = `${
    animateEntry ? 'animate-live-comment-enter ' : ''
  }transition-[opacity,filter,transform] duration-300 ease-out will-change-[opacity,transform]`;

  const avatarButton = (
    <button
      type="button"
      data-no-tap
      onPointerDown={(e) => {
        e.stopPropagation();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelectAuthorProfile(comment);
      }}
      aria-label={`Buka profil ${displayName}`}
      className="pointer-events-auto w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform touch-manipulation mt-0.5 bg-transparent border-0 p-0"
    >
      <span
        className={`w-6 h-6 rounded-full overflow-hidden border border-cyan-300/75 shadow-[0_1px_6px_rgba(0,0,0,0.85)] flex items-center justify-center shrink-0 ${
          showPhoto ? 'bg-transparent' : 'bg-transparent'
        }`}
      >
        {showPhoto ? (
          <img
            src={avatarUrl}
            alt={displayName}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-[10px] font-extrabold text-cyan-100 leading-none tracking-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.95)]">
            {resolveSenderInitials(displayName)}
          </span>
        )}
      </span>
    </button>
  );

  if (comment.commentType === 'fan_club') {
    const badgeLevel = comment.fanClubLevel || 1;
    const memberNumberMatch = comment.content?.match(/anggota ke-(\d+)/i);
    const resolvedMemberNo =
      comment.fanClubMemberNumber ?? (memberNumberMatch ? Number(memberNumberMatch[1]) : 1);

    return (
      <div
        dir="ltr"
        data-testid="live-comment-row"
        data-fan-club-activity="true"
        data-depth={depthFromBottom ?? 0}
        style={attenuationStyle}
        className={`flex items-start gap-1.5 max-w-full bg-transparent py-0.5 [text-shadow:0_1px_5px_rgba(0,0,0,0.95),0_0_2px_rgba(0,0,0,0.9)] ${rowAnimClass}`}
      >
        {avatarButton}
        <button
          type="button"
          data-no-tap
          data-testid="live-fan-club-comment-btn"
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectAuthorProfile(comment);
          }}
          className="pointer-events-auto flex-1 min-w-0 text-start text-xs leading-snug py-0.5 break-words bg-transparent border-0 p-0 cursor-pointer active:opacity-80"
        >
          <FanClubLevelBadge
            level={badgeLevel}
            size="xs"
            className="me-1.5 align-middle"
          />
          <span className="font-bold text-cyan-300">{displayName}</span>
          <span className="font-semibold text-amber-200">
            {' '}
            telah bergabung menjadi anggota ke-{resolvedMemberNo.toLocaleString('id-ID')} Klub Host.
          </span>
        </button>
      </div>
    );
  }

  if (comment.commentType === 'gift') {
    const isChestNotice = /peti hadiah jivlo/i.test(comment.content);
    if (isChestNotice) {
      return (
        <div
          data-testid="live-comment-row"
          data-depth={depthFromBottom ?? 0}
          style={attenuationStyle}
          className={`flex items-start gap-1.5 max-w-full bg-transparent py-0.5 [text-shadow:0_1px_5px_rgba(0,0,0,0.95),0_0_2px_rgba(0,0,0,0.9)] ${rowAnimClass}`}
        >
          {avatarButton}
          <span className="flex-1 min-w-0 text-xs font-semibold text-amber-200 break-words leading-snug py-0.5">
            {comment.content}
          </span>
        </div>
      );
    }

    const sanitizedRaw = (comment.content || '')
      .replace(/[\uFE0F\u200D★☆⭐\p{Extended_Pictographic}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    let notificationTail = '';
    const candidateNames = Array.from(
      new Set(
        [
          displayName,
          resolveSenderNickname(comment.displayName, comment.username, ''),
        ].filter(Boolean)
      )
    ).sort((a, b) => b.length - a.length);

    for (const candidate of candidateNames) {
      if (sanitizedRaw.toLowerCase().startsWith(`${candidate.toLowerCase()} `)) {
        notificationTail = sanitizedRaw.slice(candidate.length).trim();
        break;
      }
    }
    if (!notificationTail) {
      const memberiIdx = sanitizedRaw.toLowerCase().indexOf(' memberi ');
      if (memberiIdx > 0) {
        notificationTail = sanitizedRaw.slice(memberiIdx + 1).trim();
      } else {
        notificationTail = sanitizedRaw;
      }
    }

    return (
      <div
        dir="ltr"
        data-testid="live-comment-row"
        data-gift-activity="true"
        data-depth={depthFromBottom ?? 0}
        style={attenuationStyle}
        className={`flex items-start gap-1.5 max-w-full bg-transparent py-0.5 [text-shadow:0_1px_5px_rgba(0,0,0,0.95),0_0_2px_rgba(0,0,0,0.9)] ${rowAnimClass}`}
      >
        {avatarButton}
        <span className="flex-1 min-w-0 text-xs leading-snug py-0.5 break-words">
          <span className="font-bold text-cyan-300">{displayName}</span>
          {notificationTail ? (
            <span className="font-semibold text-amber-200"> {notificationTail}</span>
          ) : null}
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="live-comment-row"
      data-depth={depthFromBottom ?? 0}
      style={attenuationStyle}
      className={`flex items-start gap-1.5 max-w-full bg-transparent ${rowAnimClass}`}
    >
      {avatarButton}
      <button
        type="button"
        onClick={() => onReplyToUser(displayName)}
        className="flex-1 min-w-0 text-start text-xs text-white bg-transparent border-0 p-0 py-0.5 leading-snug [text-shadow:0_1px_5px_rgba(0,0,0,0.95),0_0_2px_rgba(0,0,0,0.9)]"
      >
        <span className="font-bold text-cyan-300">{displayName}</span>
        {fromHost && (
          <span className="ms-1 align-middle text-[9px] font-bold text-amber-300">
            ({hostBadgeLabel})
          </span>
        )}
        <span className="text-cyan-200/90 font-semibold mr-1">:</span>
        {replyDisplay && (
          <span className="text-pink-300 font-medium mr-1">{replyDisplay}</span>
        )}
        <span className="text-white break-words">{comment.content}</span>
      </button>
      {isHost && !fromHost && (
        <button
          type="button"
          onClick={() => onBlockUser(comment.userId)}
          aria-label={blockAriaLabel}
          className="p-1 mt-0.5 bg-transparent border-0 text-white/70 hover:text-rose-300 shrink-0 [filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.95))]"
        >
          <Ban className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Gift,
  Grid2x2,
  LayoutPanelTop,
  Lock,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pin,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  Unlock,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import type {
  LiveGuestInvite,
  LiveGuestParticipant,
  LiveMultiGuestConfig,
  LiveMultiGuestSlot,
  LiveStreamRoom,
  MultiGuestBoxCount,
  MultiGuestLayoutMode,
  MultiGuestMoveDirection,
} from '../types/jivlaw';

interface StreamMediaProps {
  stream: MediaStream | null;
  muted?: boolean;
  mirrored?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const BoundMediaVideo: React.FC<StreamMediaProps> = React.memo(
  ({ stream, muted = false, mirrored = false, className = '', style }) => {
    const vidRef = useRef<HTMLVideoElement | null>(null);

    useEffect(() => {
      const el = vidRef.current;
      if (!el) return;
      if (!stream) {
        if (el.srcObject) el.srcObject = null;
        return;
      }
      if (el.srcObject !== stream) {
        el.srcObject = stream;
      }
      el.muted = muted;
      void el.play().catch(() => undefined);
      return () => {
        if (el.srcObject === stream) {
          el.srcObject = null;
        }
      };
    }, [stream, muted]);

    if (!stream) return null;
    const hasVideo = stream.getVideoTracks().some((t) => t.readyState === 'live' && t.enabled);

    return (
      <video
        ref={vidRef}
        autoPlay
        muted={muted}
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        style={{
          ...style,
          transform: mirrored ? 'scaleX(-1)' : style?.transform,
        }}
        className={`object-cover ${className} ${hasVideo ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />
    );
  }
);

BoundMediaVideo.displayName = 'BoundMediaVideo';

export interface MultiGuestQuickGiftMeta {
  key: string;
  name: string;
  imageUrl: string;
  unitCoins: number;
}

export interface MultiGuestStageGridProps {
  stream: LiveStreamRoom;
  currentUserId: string | null;
  isHost: boolean;
  multiGuest: LiveMultiGuestConfig;
  guests: LiveGuestParticipant[];
  isHostCameraActive: boolean;
  cameraPermissionState: 'requesting' | 'granted' | 'denied';
  cameraError: string | null;
  isStreamPlaying: boolean;
  isSwitchingCamera: boolean;
  facingMode: 'user' | 'environment';
  hostVideoRef: React.RefObject<HTMLVideoElement | null>;
  hostVideoStyle: React.CSSProperties;
  hostVideoFitClass: string;
  hostCameraNode?: React.ReactNode;
  onHostVideoLoadedMetadata: (e: React.SyntheticEvent<HTMLVideoElement>) => void;
  onHostVideoPlaying: () => void;
  onRetryHostCamera: () => void;
  localGuestStream: MediaStream | null;
  guestMicMuted: boolean;
  guestCamOff: boolean;
  guestFacingMode?: 'user' | 'environment';
  getRemoteStream: (userId: string) => MediaStream | null;
  quickGiftItem: MultiGuestQuickGiftMeta;
  hostFollowing?: boolean;
  onToggleGuestMic: () => void;
  onToggleGuestCam: () => void;
  onFlipGuestCamera: () => void;
  onLeaveAsGuest: () => void;
  onShareLive: () => void;
  onOpenGiftForRecipient: (recipientUserId?: string) => void;
  onQuickGiftForRecipient: (recipientUserId?: string) => void;
  onFollowGuest: (guestUserId: string) => void;
  onToggleFollowHost: () => void;
  onHostGuestMediaControl: (
    guestUserId: string,
    patch: { micMuted?: boolean; camOff?: boolean }
  ) => void;
  onSelectBoxCount: (count: MultiGuestBoxCount) => void;
  onSelectLayoutMode: (layoutMode: MultiGuestLayoutMode) => void;
  onMoveSlot: (
    target: { slotIndex: number; participantId?: string | null },
    direction: MultiGuestMoveDirection
  ) => Promise<number | void> | void;
  onResizeSlot: (
    target: { slotIndex: number; participantId?: string | null },
    operation: 'grow' | 'shrink' | 'focus' | 'unfocus'
  ) => Promise<void> | void;
  onResetLayout: () => Promise<void> | void;
  onToggleSlotLock: (slotIndex: number) => void;
  onRemoveGuest: (userId: string) => void;
  onOpenInviteForSlot: (slotIndex: number) => void;
  onViewerRequestSlot: (slotIndex: number) => void;
  onDisableMultiGuest: () => void;
}

export const MultiGuestStageGrid: React.FC<MultiGuestStageGridProps> = ({
  stream,
  currentUserId,
  isHost,
  multiGuest,
  guests,
  cameraPermissionState,
  isStreamPlaying,
  isSwitchingCamera,
  hostVideoRef,
  hostVideoStyle,
  hostVideoFitClass,
  hostCameraNode,
  onHostVideoLoadedMetadata,
  onHostVideoPlaying,
  onRetryHostCamera,
  localGuestStream,
  guestMicMuted,
  guestCamOff,
  guestFacingMode = 'user',
  getRemoteStream,
  quickGiftItem,
  hostFollowing = false,
  onToggleGuestMic,
  onToggleGuestCam,
  onFlipGuestCamera,
  onLeaveAsGuest,
  onShareLive,
  onOpenGiftForRecipient,
  onQuickGiftForRecipient,
  onFollowGuest,
  onToggleFollowHost,
  onSelectBoxCount,
  onSelectLayoutMode,
  onMoveSlot,
  onResizeSlot,
  onResetLayout,
  onToggleSlotLock,
  onRemoveGuest,
  onOpenInviteForSlot,
  onViewerRequestSlot,
  onDisableMultiGuest,
}) => {
  const [arrangeMode, setArrangeMode] = useState<boolean>(true);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(0);
  const [selectedGuestTargetId, setSelectedGuestTargetId] = useState<string | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  const boxCount = multiGuest.boxCount;
  const layoutMode: MultiGuestLayoutMode = multiGuest.layoutMode || 'grid';
  const focusedPid = multiGuest.focusedParticipantId;
  const focusedSlotIdx =
    typeof multiGuest.focusedSlotIndex === 'number' ? multiGuest.focusedSlotIndex : null;

  const participantMap = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        username: string;
        displayName: string;
        avatarUrl: string;
        isHost: boolean;
        micMuted: boolean;
        camOff: boolean;
        hostForcedMicMuted: boolean;
        hostForcedCamOff: boolean;
        starsCount: number;
        followersCount: number;
        followPoints: number;
        isFollowing: boolean;
      }
    >();
    map.set(stream.hostId, {
      id: stream.hostId,
      username: stream.host.username,
      displayName: stream.host.displayName,
      avatarUrl: stream.host.avatarUrl,
      isHost: true,
      micMuted: Boolean(stream.hostMicMuted),
      camOff: Boolean(stream.hostCamOff),
      hostForcedMicMuted: false,
      hostForcedCamOff: false,
      starsCount: stream.totalGiftsCoins || 0,
      followersCount: 0,
      followPoints: 0,
      isFollowing: Boolean(hostFollowing || stream.host.isFollowing),
    });
    for (const g of guests) {
      map.set(g.id, {
        id: g.id,
        username: g.username,
        displayName: g.displayName || g.username,
        avatarUrl: g.avatarUrl,
        isHost: false,
        micMuted: Boolean(g.micMuted || g.hostForcedMicMuted),
        camOff: Boolean(g.camOff || g.hostForcedCamOff),
        hostForcedMicMuted: Boolean(g.hostForcedMicMuted),
        hostForcedCamOff: Boolean(g.hostForcedCamOff),
        starsCount: typeof g.starsCount === 'number' ? g.starsCount : 0,
        followersCount: typeof g.followersCount === 'number' ? g.followersCount : 0,
        followPoints: typeof g.followPoints === 'number' ? g.followPoints : 0,
        isFollowing: Boolean(g.isFollowing),
      });
    }
    return map;
  }, [
    guests,
    hostFollowing,
    stream.host,
    stream.hostCamOff,
    stream.hostId,
    stream.hostMicMuted,
    stream.totalGiftsCoins,
  ]);

  const orderedSlots: LiveMultiGuestSlot[] = useMemo(() => {
    const base = Array.isArray(multiGuest.slots) ? multiGuest.slots.slice(0, boxCount) : [];
    while (base.length < boxCount) {
      base.push({
        slotIndex: base.length,
        participantId: null,
        size: 'normal',
        locked: false,
      });
    }
    if (layoutMode === 'panel') {
      const hostSlot = base.find((s) => s.participantId === stream.hostId);
      if (hostSlot && base[0]?.participantId !== stream.hostId) {
        return [hostSlot, ...base.filter((s) => s.slotIndex !== hostSlot.slotIndex)];
      }
    }
    return base;
  }, [boxCount, layoutMode, multiGuest.slots, stream.hostId]);

  const safeSelectedSlotIndex =
    selectedSlotIndex >= 0 && selectedSlotIndex < orderedSlots.length ? selectedSlotIndex : 0;
  const activeSelectedSlot = orderedSlots[safeSelectedSlotIndex] || orderedSlots[0] || null;
  const selectedParticipant = activeSelectedSlot?.participantId
    ? participantMap.get(activeSelectedSlot.participantId) || null
    : null;
  const currentUserIsGuest = Boolean(currentUserId && guests.some((g) => g.id === currentUserId));

  // Target guest or host for bottom Follow / Gift / Quick Gift actions
  const interactionTarget = useMemo(() => {
    const chosenGuest =
      selectedGuestTargetId && guests.find((g) => g.id === selectedGuestTargetId && g.id !== currentUserId);
    if (chosenGuest) {
      return {
        id: chosenGuest.id,
        displayName: chosenGuest.displayName || chosenGuest.username,
        username: chosenGuest.username,
        isHost: false,
        isFollowing: Boolean(chosenGuest.isFollowing),
        starsCount: chosenGuest.starsCount ?? 0,
        followPoints: chosenGuest.followPoints ?? 0,
      };
    }
    const firstOtherGuest = guests.find((g) => g.id !== currentUserId);
    if (!currentUserIsGuest && firstOtherGuest) {
      return {
        id: firstOtherGuest.id,
        displayName: firstOtherGuest.displayName || firstOtherGuest.username,
        username: firstOtherGuest.username,
        isHost: false,
        isFollowing: Boolean(firstOtherGuest.isFollowing),
        starsCount: firstOtherGuest.starsCount ?? 0,
        followPoints: firstOtherGuest.followPoints ?? 0,
      };
    }
    if (currentUserIsGuest && firstOtherGuest && selectedGuestTargetId === firstOtherGuest.id) {
      return {
        id: firstOtherGuest.id,
        displayName: firstOtherGuest.displayName || firstOtherGuest.username,
        username: firstOtherGuest.username,
        isHost: false,
        isFollowing: Boolean(firstOtherGuest.isFollowing),
        starsCount: firstOtherGuest.starsCount ?? 0,
        followPoints: firstOtherGuest.followPoints ?? 0,
      };
    }
    return {
      id: stream.hostId,
      displayName: stream.host.displayName,
      username: stream.host.username,
      isHost: true,
      isFollowing: Boolean(hostFollowing || stream.host.isFollowing),
      starsCount: stream.totalGiftsCoins || 0,
      followPoints: 0,
    };
  }, [
    currentUserId,
    currentUserIsGuest,
    guests,
    hostFollowing,
    selectedGuestTargetId,
    stream.host.displayName,
    stream.host.isFollowing,
    stream.host.username,
    stream.hostId,
    stream.totalGiftsCoins,
  ]);

  // Grid columns & tile proportions per layoutMode (Panel / Grid / Fixed)
  const gridColsClass =
    layoutMode === 'panel'
      ? boxCount <= 4
        ? 'grid-cols-2'
        : 'grid-cols-3'
      : boxCount === 2 || boxCount === 4
      ? 'grid-cols-2'
      : 'grid-cols-3';

  const getTileSpanClass = (slot: LiveMultiGuestSlot): string => {
    if (layoutMode === 'panel') {
      if (slot.participantId === stream.hostId) {
        return 'col-span-full min-h-[164px] sm:min-h-[205px]';
      }
      return boxCount <= 4
        ? 'col-span-1 min-h-[104px] sm:min-h-[126px]'
        : 'col-span-1 min-h-[82px] sm:min-h-[102px]';
    }

    if (layoutMode === 'fixed') {
      return boxCount <= 2
        ? 'col-span-1 min-h-[200px] sm:min-h-[245px]'
        : boxCount === 4
        ? 'col-span-1 min-h-[130px] sm:min-h-[156px]'
        : boxCount === 6
        ? 'col-span-1 min-h-[112px] sm:min-h-[138px]'
        : 'col-span-1 min-h-[90px] sm:min-h-[110px]';
    }

    // Grid & Layout-adjustable mode (supports Host spotlight focus & resizing on both occupied and empty slots)
    const isSlotFocused =
      focusedSlotIdx === slot.slotIndex ||
      Boolean(focusedPid && slot.participantId && slot.participantId === focusedPid);
    if (isSlotFocused) {
      return 'col-span-full min-h-[156px] sm:min-h-[192px] min-w-0 min-h-0 overflow-hidden';
    }
    if (focusedSlotIdx !== null || focusedPid) {
      return 'col-span-1 min-h-[76px] sm:min-h-[94px] min-w-0 min-h-0 overflow-hidden';
    }
    if (slot.size === 'large') {
      if (boxCount === 2) return 'col-span-2 min-h-[176px] min-w-0 min-h-0 overflow-hidden';
      return 'col-span-2 row-span-2 min-h-[156px] min-w-0 min-h-0 overflow-hidden';
    }
    if (slot.size === 'compact') {
      return 'col-span-1 min-h-[72px] sm:min-h-[86px] min-w-0 min-h-0 overflow-hidden';
    }
    return boxCount <= 2
      ? 'col-span-1 min-h-[188px] sm:min-h-[235px] min-w-0 min-h-0 overflow-hidden'
      : boxCount === 4
      ? 'col-span-1 min-h-[124px] sm:min-h-[150px] min-w-0 min-h-0 overflow-hidden'
      : boxCount === 6
      ? 'col-span-1 min-h-[106px] sm:min-h-[130px] min-w-0 min-h-0 overflow-hidden'
      : 'col-span-1 min-h-[84px] sm:min-h-[104px] min-w-0 min-h-0 overflow-hidden';
  };

  const renderTileContent = (slot: LiveMultiGuestSlot) => {
    const pid = slot.participantId;
    const participant = pid ? participantMap.get(pid) : null;

    if (!participant) {
      const isSelectedEmpty = isHost && arrangeMode && activeSelectedSlot?.slotIndex === slot.slotIndex;
      const isFocusedEmpty =
        focusedSlotIdx === slot.slotIndex || (layoutMode === 'grid' && slot.size === 'large');
      return (
        <div
          onClick={() => {
            if (isHost) {
              setSelectedSlotIndex(slot.slotIndex);
            }
          }}
          data-testid={`multiguest-slot-box-${slot.slotIndex}`}
          className={`relative w-full h-full flex flex-col items-center justify-center bg-slate-950/55 rounded-xl overflow-hidden transition-colors ${
            isSelectedEmpty
              ? 'border-2 border-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.35)]'
              : isFocusedEmpty
              ? 'border border-pink-300/60'
              : 'border border-cyan-300/20 hover:border-cyan-300/45'
          }`}
        >
          <span className="pointer-events-none absolute top-1.5 left-1.5 text-[9px] font-semibold text-cyan-200/80 tabular-nums">
            #{slot.slotIndex + 1}
          </span>
          {slot.locked ? (
            <button
              type="button"
              data-no-tap
              onClick={(e) => {
                e.stopPropagation();
                if (isHost) {
                  setSelectedSlotIndex(slot.slotIndex);
                  onToggleSlotLock(slot.slotIndex);
                }
              }}
              aria-label={`Slot ${slot.slotIndex + 1} terkunci`}
              className="w-full h-full flex flex-col items-center justify-center gap-1 text-slate-400"
            >
              <Lock className="w-4 h-4 text-slate-400" />
              <span className="text-[10px] font-medium">Terkunci</span>
            </button>
          ) : (
            <button
              type="button"
              data-no-tap
              data-testid={`multiguest-empty-slot-${slot.slotIndex}`}
              onClick={(e) => {
                e.stopPropagation();
                if (isHost) {
                  setSelectedSlotIndex(slot.slotIndex);
                  onOpenInviteForSlot(slot.slotIndex);
                } else {
                  onViewerRequestSlot(slot.slotIndex);
                }
              }}
              aria-label={isHost ? `Undang ke kotak ${slot.slotIndex + 1}` : `Gabung kotak ${slot.slotIndex + 1}`}
              className="w-full h-full flex flex-col items-center justify-center gap-1 text-cyan-100/80 hover:text-white active:scale-95 transition-transform"
            >
              <div className="w-8 h-8 rounded-lg border border-cyan-300/40 bg-cyan-400/10 flex items-center justify-center">
                <Plus className="w-4 h-4 text-cyan-200" />
              </div>
              <span className="text-[10px] font-medium tracking-tight">
                {isHost ? 'Undang' : 'Gabung'}
              </span>
            </button>
          )}
          {isHost && !slot.locked && arrangeMode && (
            <button
              type="button"
              data-no-tap
              onClick={(e) => {
                e.stopPropagation();
                setSelectedSlotIndex(slot.slotIndex);
                onToggleSlotLock(slot.slotIndex);
              }}
              aria-label="Kunci slot"
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-slate-950/75 text-slate-200 flex items-center justify-center"
            >
              <Unlock className="w-3 h-3" />
            </button>
          )}
        </div>
      );
    }

    const isLocalHostTile = isHost && participant.isHost;
    const isLocalGuestTile = Boolean(currentUserId && participant.id === currentUserId && !participant.isHost);
    const remoteStream = !isLocalHostTile && !isLocalGuestTile ? getRemoteStream(participant.id) : null;
    const remoteHasVideo = Boolean(
      remoteStream &&
        remoteStream.getVideoTracks().some((t) => t.readyState === 'live' && t.enabled) &&
        !participant.camOff
    );
    const localGuestHasVideo = Boolean(
      localGuestStream &&
        localGuestStream.getVideoTracks().some((t) => t.readyState === 'live' && t.enabled) &&
        !guestCamOff &&
        !participant.camOff
    );
    const isSelectedTile =
      (isHost && arrangeMode && activeSelectedSlot?.slotIndex === slot.slotIndex) ||
      (!participant.isHost && selectedGuestTargetId === participant.id);
    const isFocused =
      layoutMode === 'grid' &&
      (focusedSlotIdx === slot.slotIndex || focusedPid === participant.id || slot.size === 'large');
    const showFollowOnTile = !participant.isHost && participant.id !== currentUserId;

    return (
      <div
        onClick={() => {
          if (isHost) {
            setSelectedSlotIndex(slot.slotIndex);
          }
          if (!participant.isHost) {
            setSelectedGuestTargetId(participant.id);
          }
        }}
        data-testid={`multiguest-tile-${participant.id}`}
        className={`relative w-full h-full rounded-xl overflow-hidden bg-slate-950/75 transition-all duration-200 ${
          isSelectedTile
            ? 'border-2 border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.35)]'
            : isFocused
            ? 'border border-pink-300/60'
            : 'border border-cyan-300/25'
        }`}
      >
        {/* Real-time Video / Avatar Layer */}
        {isLocalHostTile ? (
          cameraPermissionState !== 'denied' && !participant.camOff ? (
            hostCameraNode ? (
              <div className="relative w-full h-full overflow-hidden">
                {hostCameraNode}
              </div>
            ) : (
              <>
                <video
                  ref={hostVideoRef}
                  autoPlay
                  muted
                  playsInline
                  disablePictureInPicture
                  disableRemotePlayback
                  onLoadedMetadata={onHostVideoLoadedMetadata}
                  onLoadedData={onHostVideoPlaying}
                  onCanPlay={onHostVideoPlaying}
                  onPlaying={onHostVideoPlaying}
                  style={hostVideoStyle}
                  className={`w-full h-full ${hostVideoFitClass} object-center pointer-events-none`}
                />
                {(!isStreamPlaying || cameraPermissionState === 'requesting' || isSwitchingCamera) && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-7 h-7 rounded-full aurora-studio-ring flex items-center justify-center animate-spin">
                      <Aperture className="w-3.5 h-3.5 text-cyan-300" />
                    </div>
                  </div>
                )}
              </>
            )
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center gap-1.5">
              <img
                src={participant.avatarUrl}
                alt={participant.displayName}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-cover border border-cyan-300/60"
              />
              {cameraPermissionState === 'denied' && (
                <button
                  type="button"
                  data-no-tap
                  onClick={onRetryHostCamera}
                  className="px-2 py-0.5 rounded-md crystal-btn text-[10px] font-bold text-slate-950"
                >
                  Kamera
                </button>
              )}
            </div>
          )
        ) : isLocalGuestTile ? (
          localGuestHasVideo ? (
            <BoundMediaVideo
              stream={localGuestStream}
              muted
              mirrored={guestFacingMode === 'user'}
              className="w-full h-full object-center pointer-events-none"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-2">
              {localGuestStream && <BoundMediaVideo stream={localGuestStream} muted className="hidden" />}
              <img
                src={participant.avatarUrl}
                alt={participant.displayName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-pink-300/70"
              />
            </div>
          )
        ) : remoteStream ? (
          <>
            <BoundMediaVideo
              stream={remoteStream}
              muted={false}
              className={`w-full h-full object-center pointer-events-none ${
                remoteHasVideo ? '' : 'hidden'
              }`}
            />
            {!remoteHasVideo && (
              <div className="w-full h-full flex flex-col items-center justify-center p-2">
                <img
                  src={participant.avatarUrl}
                  alt={participant.displayName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-cyan-300/60"
                />
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-2">
            <img
              src={participant.avatarUrl}
              alt={participant.displayName}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-white/25"
            />
          </div>
        )}

        {/* Top-Left Guest Star Counter & Follow Points (ONLY when joined guest; NO camera/mic icons inside tiles) */}
        {!participant.isHost ? (
          <div className="absolute top-1.5 left-1.5 flex items-center gap-1.5">
            <span
              data-testid={`guest-stars-${participant.id}`}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-slate-950/75 border border-amber-300/35 text-[10px] font-bold text-amber-300 tabular-nums"
              title="Star diterima tamu"
            >
              <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
              <span>{participant.starsCount}</span>
            </span>

            <span
              data-testid={`guest-follow-points-${participant.id}`}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-slate-950/75 border border-pink-400/35 text-[10px] font-semibold text-pink-200 tabular-nums"
              title="Poin Follow tamu"
            >
              <span>{participant.followPoints}p</span>
            </span>
          </div>
        ) : null}

        {/* Top-Right Host Kick Control Only on Guest Tiles (Zero camera/mic buttons inside boxes) */}
        {isHost && !participant.isHost && (
          <div className="absolute top-1.5 right-1.5 flex items-center">
            <button
              type="button"
              data-no-tap
              data-testid={`multiguest-remove-${participant.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onRemoveGuest(participant.id);
              }}
              aria-label={`Keluarkan ${participant.displayName}`}
              className="w-6 h-6 rounded-md bg-slate-950/75 hover:bg-rose-500/85 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Bottom Info Scrim: Participant Name + Small Follow (+) / MENGIKUTI Button ONLY (NO camera/mic icons inside tiles) */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2 py-1.5 flex items-center justify-between gap-1.5 pointer-events-none">
          <div className="min-w-0 flex items-center gap-1">
            <span className="text-[10px] font-semibold text-white truncate">
              {participant.isHost ? `Host · ${participant.displayName}` : participant.displayName}
            </span>
          </div>
          {showFollowOnTile && (
            <button
              type="button"
              data-no-tap
              data-testid={`guest-follow-btn-${participant.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onFollowGuest(participant.id);
              }}
              aria-label={
                participant.isFollowing
                  ? `MENGIKUTI ${participant.displayName}`
                  : `Ikuti ${participant.displayName}`
              }
              className={`pointer-events-auto shrink-0 h-5 px-1.5 rounded-md flex items-center justify-center gap-0.5 text-[9px] font-bold tracking-wide transition ${
                participant.isFollowing
                  ? 'bg-cyan-500/25 border border-cyan-300/55 text-cyan-100'
                  : 'bg-gradient-to-r from-pink-500/90 to-purple-500/90 text-white hover:brightness-110 active:scale-95'
              }`}
            >
              {participant.isFollowing ? (
                <span>MENGIKUTI</span>
              ) : (
                <Plus className="w-3 h-3" />
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  const hasBottomControls = currentUserIsGuest || (!isHost && guests.length > 0);

  return (
    <div
      data-testid="multiguest-stage-shell"
      className="absolute inset-x-0 top-[58px] z-[5] flex flex-col px-2 gap-1.5"
    >
      {/* Compact Aurora Stage Header Bar (Host: Box Count + Layout Mode + Atur + Undang) */}
      {(isHost || currentUserIsGuest) && (
        <div
          data-no-tap
          data-testid="multiguest-host-toolbar"
          className="flex flex-wrap items-center justify-between gap-1.5 px-2 py-1 rounded-xl bg-slate-950/75 border border-cyan-300/20 text-[11px] text-white"
        >
          {isHost ? (
            <>
              <div className="flex items-center gap-1">
                {([2, 4, 6, 9] as MultiGuestBoxCount[]).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    data-testid={`multiguest-boxcount-${cnt}`}
                    onClick={() => onSelectBoxCount(cnt)}
                    className={`min-w-[24px] h-[24px] px-1.5 rounded-md text-[11px] font-bold tabular-nums transition ${
                      boxCount === cnt
                        ? 'crystal-btn text-slate-950'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
                <span className="w-px h-3.5 bg-white/15 mx-0.5" aria-hidden="true" />
                {(
                  [
                    { id: 'panel', label: 'Panel', Icon: LayoutPanelTop },
                    { id: 'grid', label: 'Grid', Icon: Grid2x2 },
                    { id: 'fixed', label: 'Fixed', Icon: Pin },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`multiguest-layout-${id}`}
                    onClick={() => onSelectLayoutMode(id)}
                    className={`h-[24px] px-1.5 rounded-md text-[10px] font-semibold flex items-center gap-1 transition whitespace-nowrap ${
                      layoutMode === id
                        ? 'bg-gradient-to-r from-pink-500/80 via-purple-500/80 to-cyan-500/80 text-white border border-cyan-200/40'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    <Icon className="w-2.5 h-2.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  data-testid="multiguest-arrange-toggle"
                  onClick={() => setArrangeMode((v) => !v)}
                  className={`h-[24px] px-2 rounded-md text-[10px] font-semibold flex items-center gap-1 transition ${
                    arrangeMode
                      ? 'bg-cyan-400/25 border border-cyan-300/50 text-cyan-100'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>{arrangeMode ? 'Tutup Atur' : 'Atur Layout'}</span>
                </button>
                <button
                  type="button"
                  data-testid="multiguest-toolbar-invite"
                  onClick={() => onOpenInviteForSlot(-1)}
                  className="h-[24px] px-2 rounded-md crystal-btn text-[10px] font-bold text-slate-950 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Undang</span>
                </button>
                {guests.length === 0 && (
                  <button
                    type="button"
                    onClick={onDisableMultiGuest}
                    aria-label="Kembali ke layar penuh"
                    className="h-[24px] px-1.5 rounded-md bg-white/10 text-slate-300 hover:text-white flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-between text-[10px] text-cyan-100 gap-2">
              <span className="font-semibold truncate">
                Panggung Tamu · Mode {layoutMode === 'panel' ? 'Panel' : layoutMode === 'fixed' ? 'Fixed' : 'Grid'}
              </span>
              <span className="text-pink-200 font-medium shrink-0 tabular-nums">
                {1 + guests.length}/{boxCount}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Multi-Guest Video Stage (Panel / Grid / Fixed, responsive & non-overlapping) */}
      <div
        className={`w-full grid ${gridColsClass} gap-1 auto-rows-fr`}
        style={{
          maxHeight:
            isHost && arrangeMode
              ? 'calc(100dvh - 345px)'
              : hasBottomControls
              ? 'calc(100dvh - 315px)'
              : 'calc(100dvh - 265px)',
        }}
      >
        {orderedSlots.map((slot) => (
          <div key={slot.slotIndex} className={getTileSpanClass(slot)}>
            {renderTileContent(slot)}
          </div>
        ))}
      </div>

      {/* Host Live Arrange Strip — Immediately Active Even With 0 Guests (Select Host or Empty Guest Slot, Move, Resize, Reset) */}
      {isHost && arrangeMode && activeSelectedSlot && (
        <div
          data-no-tap
          data-testid="multiguest-arrange-bar"
          className="rounded-xl bg-slate-950/85 border border-cyan-300/30 px-2.5 py-2 flex flex-col gap-1.5 text-white"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-cyan-100 truncate">
              Kotak {activeSelectedSlot.slotIndex + 1} ·{' '}
              {selectedParticipant
                ? selectedParticipant.isHost
                  ? `Host (${selectedParticipant.displayName})`
                  : `@${selectedParticipant.username}`
                : 'Slot Tamu (Kosong)'}
            </span>
            <button
              type="button"
              data-testid="multiguest-reset-layout"
              onClick={() => {
                setSelectedSlotIndex(0);
                void onResetLayout();
              }}
              className="h-6 px-2 rounded-md bg-white/10 hover:bg-white/20 border border-cyan-300/30 text-[10px] font-bold text-cyan-100 inline-flex items-center gap-1 shrink-0"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>RESET LAYOUT</span>
            </button>
          </div>

          {/* All Slots Selector (Host + Empty/Occupied Guest Slots immediately selectable from 0 guests) */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {orderedSlots.map((s) => {
              const slotOccupant = s.participantId ? participantMap.get(s.participantId) : null;
              const isSelected = activeSelectedSlot.slotIndex === s.slotIndex;
              return (
                <button
                  key={s.slotIndex}
                  type="button"
                  data-testid={`multiguest-select-slot-${s.slotIndex}`}
                  onClick={() => setSelectedSlotIndex(s.slotIndex)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap shrink-0 tabular-nums transition ${
                    isSelected
                      ? 'bg-cyan-400/30 border border-cyan-300/60 text-white'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {slotOccupant
                    ? slotOccupant.isHost
                      ? `${s.slotIndex + 1}. Host`
                      : `${s.slotIndex + 1}. @${slotOccupant.username}`
                    : `${s.slotIndex + 1}. Tamu`}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-1.5 flex-wrap">
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="multiguest-move-left"
                onClick={() => {
                  const target = {
                    slotIndex: activeSelectedSlot.slotIndex,
                    participantId: activeSelectedSlot.participantId,
                  };
                  void Promise.resolve(onMoveSlot(target, 'left')).then((nextIdx) => {
                    if (typeof nextIdx === 'number' && nextIdx >= 0) setSelectedSlotIndex(nextIdx);
                  });
                }}
                aria-label="Geser kiri"
                className="w-8 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="multiguest-move-up"
                onClick={() => {
                  const target = {
                    slotIndex: activeSelectedSlot.slotIndex,
                    participantId: activeSelectedSlot.participantId,
                  };
                  void Promise.resolve(onMoveSlot(target, 'up')).then((nextIdx) => {
                    if (typeof nextIdx === 'number' && nextIdx >= 0) setSelectedSlotIndex(nextIdx);
                  });
                }}
                aria-label="Geser atas"
                className="w-8 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="multiguest-move-down"
                onClick={() => {
                  const target = {
                    slotIndex: activeSelectedSlot.slotIndex,
                    participantId: activeSelectedSlot.participantId,
                  };
                  void Promise.resolve(onMoveSlot(target, 'down')).then((nextIdx) => {
                    if (typeof nextIdx === 'number' && nextIdx >= 0) setSelectedSlotIndex(nextIdx);
                  });
                }}
                aria-label="Geser bawah"
                className="w-8 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="multiguest-move-right"
                onClick={() => {
                  const target = {
                    slotIndex: activeSelectedSlot.slotIndex,
                    participantId: activeSelectedSlot.participantId,
                  };
                  void Promise.resolve(onMoveSlot(target, 'right')).then((nextIdx) => {
                    if (typeof nextIdx === 'number' && nextIdx >= 0) setSelectedSlotIndex(nextIdx);
                  });
                }}
                aria-label="Geser kanan"
                className="w-8 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="multiguest-shrink-btn"
                onClick={() =>
                  void onResizeSlot(
                    {
                      slotIndex: activeSelectedSlot.slotIndex,
                      participantId: activeSelectedSlot.participantId,
                    },
                    'shrink'
                  )
                }
                className="h-7 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold flex items-center gap-1"
              >
                <Minimize2 className="w-3 h-3" />
                <span>Kecil</span>
              </button>
              <button
                type="button"
                data-testid="multiguest-grow-btn"
                onClick={() =>
                  void onResizeSlot(
                    {
                      slotIndex: activeSelectedSlot.slotIndex,
                      participantId: activeSelectedSlot.participantId,
                    },
                    'grow'
                  )
                }
                className="h-7 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold flex items-center gap-1"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Besar</span>
              </button>
              {(() => {
                const isThisSlotFocused =
                  focusedSlotIdx === activeSelectedSlot.slotIndex ||
                  Boolean(
                    focusedPid &&
                      activeSelectedSlot.participantId &&
                      focusedPid === activeSelectedSlot.participantId
                  );
                return (
                  <button
                    type="button"
                    data-testid="multiguest-focus-btn"
                    onClick={() =>
                      void onResizeSlot(
                        {
                          slotIndex: activeSelectedSlot.slotIndex,
                          participantId: activeSelectedSlot.participantId,
                        },
                        isThisSlotFocused ? 'unfocus' : 'focus'
                      )
                    }
                    className={`h-7 px-2 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                      isThisSlotFocused
                        ? 'crystal-btn text-slate-950'
                        : 'bg-pink-500/25 border border-pink-300/40 text-pink-100'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{isThisSlotFocused ? 'Normal' : 'Utama'}</span>
                  </button>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* GUEST BOTTOM CONTROL BAR (8 Mandatory Functional Controls — Crystal Aurora Translucent, Zero White Panels / Zero Capsule Pills) */}
      {currentUserIsGuest && (
        <div
          data-no-tap
          data-testid="guest-bottom-controls-bar"
          className="rounded-xl bg-slate-950/75 backdrop-blur-md border border-cyan-300/25 px-1.5 py-1.5 grid grid-cols-8 gap-1 items-center text-white"
        >
          {/* 1. Kamera ON/OFF */}
          <button
            type="button"
            data-testid="guest-ctrl-cam"
            onClick={onToggleGuestCam}
            aria-label={guestCamOff ? 'Nyalakan kamera' : 'Matikan kamera'}
            className={`min-h-[40px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[9px] font-semibold transition active:scale-95 ${
              guestCamOff
                ? 'bg-rose-500/30 border border-rose-300/40 text-rose-100'
                : 'bg-white/5 border border-cyan-300/20 text-cyan-200 hover:bg-white/10'
            }`}
          >
            {guestCamOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
            <span className="truncate max-w-full px-0.5">{guestCamOff ? 'Kam Off' : 'Kamera'}</span>
          </button>

          {/* 2. Balik Kamera Depan/Belakang HP */}
          <button
            type="button"
            data-testid="guest-ctrl-flip"
            onClick={onFlipGuestCamera}
            aria-label="Balik kamera depan atau belakang"
            className="min-h-[40px] rounded-lg bg-white/5 border border-cyan-300/20 text-white hover:bg-white/10 flex flex-col items-center justify-center gap-0.5 text-[9px] font-semibold transition active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-200" />
            <span className="truncate max-w-full px-0.5">Balik</span>
          </button>

          {/* 3. Mikrofon MUTE/UNMUTE */}
          <button
            type="button"
            data-testid="guest-ctrl-mic"
            onClick={onToggleGuestMic}
            aria-label={guestMicMuted ? 'Nyalakan mikrofon' : 'Bisukan mikrofon'}
            className={`min-h-[40px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[9px] font-semibold transition active:scale-95 ${
              guestMicMuted
                ? 'bg-rose-500/30 border border-rose-300/40 text-rose-100'
                : 'bg-white/5 border border-cyan-300/20 text-cyan-200 hover:bg-white/10'
            }`}
          >
            {guestMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span className="truncate max-w-full px-0.5">{guestMicMuted ? 'Mute' : 'Mic'}</span>
          </button>

          {/* 4. Bagikan */}
          <button
            type="button"
            data-testid="guest-ctrl-share"
            onClick={onShareLive}
            aria-label="Bagikan LIVE"
            className="min-h-[40px] rounded-lg bg-white/5 border border-purple-300/25 text-purple-100 hover:bg-white/10 flex flex-col items-center justify-center gap-0.5 text-[9px] font-semibold transition active:scale-95"
          >
            <Share2 className="w-3.5 h-3.5 text-purple-200" />
            <span className="truncate max-w-full px-0.5">Bagikan</span>
          </button>

          {/* 5. Hadiah */}
          <button
            type="button"
            data-testid="guest-ctrl-gift"
            onClick={() => onOpenGiftForRecipient(interactionTarget.id)}
            aria-label="Buka daftar hadiah"
            className="min-h-[40px] rounded-lg bg-white/5 border border-pink-300/25 text-pink-100 hover:bg-white/10 flex flex-col items-center justify-center gap-0.5 text-[9px] font-semibold transition active:scale-95"
          >
            <Gift className="w-3.5 h-3.5 text-pink-300" />
            <span className="truncate max-w-full px-0.5">Hadiah</span>
          </button>

          {/* 6. Hadiah Cepat (1-tap last selected gift) */}
          <button
            type="button"
            data-testid="guest-ctrl-quick-gift"
            onClick={() => onQuickGiftForRecipient(interactionTarget.id)}
            aria-label={`Hadiah Cepat ${quickGiftItem.name}`}
            className="relative min-h-[40px] rounded-lg bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-cyan-500/20 border border-amber-300/40 text-amber-200 hover:brightness-110 flex flex-col items-center justify-center gap-0.5 text-[9px] font-bold transition active:scale-90"
          >
            <img
              src={quickGiftItem.imageUrl || '/assets/crystal-star.png'}
              alt={quickGiftItem.name}
              draggable={false}
              className="w-4 h-4 object-contain"
            />
            <span className="truncate max-w-full px-0.5 tabular-nums">{quickGiftItem.unitCoins}★</span>
          </button>

          {/* 7. Follow (+) */}
          <button
            type="button"
            data-testid="guest-ctrl-follow"
            onClick={() =>
              interactionTarget.isHost
                ? onToggleFollowHost()
                : onFollowGuest(interactionTarget.id)
            }
            aria-label={
              interactionTarget.isFollowing
                ? `Sudah mengikuti ${interactionTarget.displayName}`
                : `Follow ${interactionTarget.displayName}`
            }
            className={`min-h-[40px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[9px] font-bold transition active:scale-95 ${
              interactionTarget.isFollowing
                ? 'bg-cyan-500/25 border border-cyan-300/45 text-cyan-100'
                : 'bg-pink-500/25 border border-pink-300/45 text-pink-100 hover:bg-pink-500/35'
            }`}
          >
            {interactionTarget.isFollowing ? (
              <Check className="w-3.5 h-3.5 text-cyan-200" />
            ) : (
              <Plus className="w-3.5 h-3.5 text-pink-200" />
            )}
            <span className="truncate max-w-full px-0.5">
              {interactionTarget.isFollowing ? 'Diikuti' : 'Follow'}
            </span>
          </button>

          {/* 8. Keluar Kursi Tamu (X -> Konfirmasi) */}
          <button
            type="button"
            data-testid="guest-ctrl-leave"
            onClick={() => setShowLeaveConfirm(true)}
            aria-label="Keluar dari kursi tamu"
            className="min-h-[40px] rounded-lg bg-rose-500/25 border border-rose-400/45 text-rose-100 hover:bg-rose-500/40 flex flex-col items-center justify-center gap-0.5 text-[9px] font-bold transition active:scale-95"
          >
            <X className="w-3.5 h-3.5 text-rose-200" />
            <span className="truncate max-w-full px-0.5">Keluar</span>
          </button>
        </div>
      )}

      {/* VIEWER COMPACT GUEST INTERACTION STRIP (Target Guest Follow + Hadiah + Hadiah Cepat + Bagikan) */}
      {!currentUserIsGuest && !isHost && guests.length > 0 && (
        <div
          data-no-tap
          data-testid="viewer-guest-target-bar"
          className="rounded-xl bg-slate-950/70 backdrop-blur-md border border-cyan-300/20 px-2 py-1 flex items-center justify-between gap-2 text-white"
        >
          <div className="min-w-0 flex items-center gap-2">
            <span className="text-[10px] font-semibold text-cyan-100 truncate">
              Tamu: {interactionTarget.displayName}
            </span>
            <span className="text-[10px] font-bold text-amber-300 tabular-nums shrink-0 inline-flex items-center gap-0.5">
              <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
              {interactionTarget.starsCount}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-testid="viewer-guest-follow-btn"
              onClick={() =>
                interactionTarget.isHost
                  ? onToggleFollowHost()
                  : onFollowGuest(interactionTarget.id)
              }
              className={`h-7 px-2 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 transition ${
                interactionTarget.isFollowing
                  ? 'bg-cyan-500/25 border border-cyan-300/45 text-cyan-100'
                  : 'bg-pink-500/80 text-white'
              }`}
            >
              {interactionTarget.isFollowing ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
              <span>{interactionTarget.isFollowing ? 'Diikuti' : 'Follow'}</span>
            </button>
            <button
              type="button"
              data-testid="viewer-guest-quickgift-btn"
              onClick={() => onQuickGiftForRecipient(interactionTarget.id)}
              aria-label={`Kirim cepat ${quickGiftItem.name} ke ${interactionTarget.displayName}`}
              className="h-7 px-2 rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-bold inline-flex items-center gap-1 active:scale-95"
            >
              <img
                src={quickGiftItem.imageUrl || '/assets/crystal-star.png'}
                alt={quickGiftItem.name}
                draggable={false}
                className="w-3.5 h-3.5 object-contain"
              />
              <span className="tabular-nums">{quickGiftItem.unitCoins}★</span>
            </button>
            <button
              type="button"
              data-testid="viewer-guest-gift-btn"
              onClick={() => onOpenGiftForRecipient(interactionTarget.id)}
              aria-label={`Kirim hadiah ke ${interactionTarget.displayName}`}
              className="h-7 px-2 rounded-lg bg-white/10 hover:bg-white/15 text-pink-200 text-[10px] font-semibold inline-flex items-center gap-1"
            >
              <Gift className="w-3 h-3" />
              <span>Hadiah</span>
            </button>
            <button
              type="button"
              data-testid="viewer-guest-share-btn"
              onClick={onShareLive}
              aria-label="Bagikan LIVE"
              className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/15 text-purple-200 inline-flex items-center justify-center"
            >
              <Share2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* GUEST SELF-LEAVE CONFIRMATION DIALOG (Aurora Crystal Hologram) */}
      {showLeaveConfirm && (
        <div
          data-no-tap
          data-testid="guest-leave-confirm-modal"
          role="dialog"
          aria-label="Konfirmasi keluar kursi tamu"
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/60 backdrop-blur-sm px-5"
        >
          <div className="w-full max-w-xs rounded-2xl bg-slate-950/92 border border-pink-400/35 shadow-[0_12px_36px_rgba(236,72,153,0.25)] p-4 space-y-3 text-white">
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">Turun dari Kursi Tamu?</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Anda akan kembali menjadi penonton dan LIVE Host tetap berjalan seperti biasa.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="guest-leave-cancel-btn"
                onClick={() => setShowLeaveConfirm(false)}
                className="min-h-[42px] rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
              >
                Batal
              </button>
              <button
                type="button"
                data-testid="guest-leave-confirm-btn"
                onClick={() => {
                  setShowLeaveConfirm(false);
                  onLeaveAsGuest();
                }}
                className="min-h-[42px] rounded-lg bg-gradient-to-r from-rose-500 to-pink-500 text-xs font-bold text-white active:scale-95 transition-transform"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export interface GuestInvitePopupModalProps {
  invite: LiveGuestInvite | null;
  submitting: boolean;
  onAccept: (inviteId: string) => void;
  onDecline: (inviteId: string) => void;
  onExpired: (inviteId: string) => void;
}

export const GuestInvitePopupModal: React.FC<GuestInvitePopupModalProps> = ({
  invite,
  submitting,
  onAccept,
  onDecline,
  onExpired,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(30);
  const expiredFiredRef = useRef<string | null>(null);

  useEffect(() => {
    if (!invite) {
      expiredFiredRef.current = null;
      return;
    }
    const updateCountdown = () => {
      const remainingMs = Date.parse(invite.expiresAt) - Date.now();
      const secs = Math.max(0, Math.ceil(remainingMs / 1000));
      setSecondsLeft(secs);
      if (remainingMs <= 0 && expiredFiredRef.current !== invite.id) {
        expiredFiredRef.current = invite.id;
        onExpired(invite.id);
      }
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 250);
    return () => window.clearInterval(timer);
  }, [invite, onExpired]);

  if (!invite) return null;
  const pct = Math.max(0, Math.min(100, (secondsLeft / 30) * 100));

  return (
    <div
      data-no-tap
      data-testid="guest-invite-popup"
      className="fixed inset-x-4 top-20 z-[70] max-w-sm mx-auto rounded-2xl bg-slate-950/92 backdrop-blur-xl border border-cyan-300/45 shadow-[0_14px_40px_rgba(6,182,212,0.28)] p-4 space-y-3 text-white"
    >
      <div className="flex items-center gap-3">
        <img
          src={invite.hostAvatar}
          alt={invite.hostName}
          referrerPolicy="no-referrer"
          className="w-11 h-11 rounded-full object-cover border-2 border-cyan-300 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-white truncate">
            {invite.hostName}
          </p>
          <p className="text-[11px] text-cyan-100/90 leading-snug">
            Mengundang Anda bergabung ke panggung Multi-Guest LIVE
          </p>
        </div>
        <span
          data-testid="guest-invite-countdown"
          className="text-xs font-extrabold text-amber-300 tabular-nums shrink-0"
        >
          {secondsLeft}d
        </span>
      </div>

      <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          data-testid="guest-invite-decline-btn"
          disabled={submitting}
          onClick={() => onDecline(invite.id)}
          className="min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white disabled:opacity-50"
        >
          TOLAK
        </button>
        <button
          type="button"
          data-testid="guest-invite-accept-btn"
          disabled={submitting || secondsLeft <= 0}
          onClick={() => onAccept(invite.id)}
          className="min-h-[42px] rounded-xl crystal-btn text-xs font-extrabold text-slate-950 disabled:opacity-50"
        >
          TERIMA ({secondsLeft}d)
        </button>
      </div>
    </div>
  );
};

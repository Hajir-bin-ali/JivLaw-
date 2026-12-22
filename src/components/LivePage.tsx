import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture,
  Ban,
  Camera,
  Check,
  Coins,
  Crown,
  Download,
  Flame,
  Globe,
  History,
  Image as ImageIcon,
  Lock,
  Maximize2,
  MessageSquare,
  MessageSquareOff,
  Mic,
  MicOff,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Swords,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  Video,
  VideoOff,
  Wand2,
  X,
} from 'lucide-react';
import {
  GIFT_CATEGORIES,
  JIVLO_TREASURE_CHEST_CODE,
  JIVLO_TREASURE_CHEST_IMAGE_URL,
  MAGIC_LEX_GIFTS,
  findMagicLexGift,
  findMagicLexGiftInText,
  getGiftTierInfo,
  type GiftCategory,
  type MagicLexGiftDefinition,
} from '../data/magicLexGifts';
import { useI18n } from '../i18n';
import { ApiError, apiFetch, jivlawSocket } from '../lib/api';
import {
  fetchStarGiftsDirect,
  subscribeSupabaseLiveRoom,
  subscribeSupabasePkStreamState,
  subscribeSupabasePkWinStreak,
  syncLiveCommentToSupabase,
  syncLiveGiftToSupabase,
  syncLiveRoomToSupabase,
} from '../lib/supabase';
import type {
  FanClubLevel,
  FanClubMembershipRecord,
  LiveCommentItem,
  LiveGiftEvent,
  LiveGuestInvite,
  LiveGuestRequest,
  LiveMultiGuestConfig,
  LivePkState,
  LiveRtcSignalPayload,
  LiveStreamRoom,
  MultiGuestBoxCount,
  MultiGuestLayoutMode,
  MultiGuestMoveDirection,
  StarGiftItem,
  TreasureChestAuditEntry,
  TreasureChestDesignId,
  TreasureChestParticipant,
  TreasureChestRecord,
  TreasureChestWinner,
  UserProfile,
  WalletInfo,
} from '../types/jivlaw';
import {
  enterImmersiveFullscreen,
  getBestRecorderOptions,
  isEmbeddedIframeContext,
  useStudioCamera,
} from '../utils/camera';
import { useLiveMultiGuestRtc } from '../utils/liveRtc';
import {
  buildGiftComboKey,
  COMBO_EXIT_DURATION_MS,
  COMBO_HOLD_DURATION_MS,
  createInitialComboGiftEvent,
  isComboTapGiftCode,
  mergeIncomingGiftIntoCombo,
  upsertSlideGiftNotification,
} from '../utils/giftComboEngine';
import { useGiftDrawerController } from '../hooks/useGiftDrawerController';
import { distributeStarsByValidTaps } from '../utils/treasureChestCompetition';

const LazyVisualEngineLabModal = React.lazy(() =>
  import('./VisualEngineLabModal').then((m) => ({ default: m.VisualEngineLabModal }))
);
import {
  formatGiftActivityComment,
  isNavigableLiveUserId,
  resolveLiveCommentAuthor,
  resolveRealAvatarUrl,
  resolveSenderNickname,
  resolveSenderUsername,
  resolveUniversalGiftPresentationMode,
} from '../utils/giftPresentation';
import { playPkTenSecondAlertSound, unlockGiftAudio } from '../utils/giftSoundEngine';
import { CrystalStarBurstCanvas, type CrystalStarBurstTrigger } from './CrystalStarBurstCanvas';
import { FanClubBottomSheet } from './FanClubBottomSheet';
import {
  FanClubCelebrationOverlay,
  type FanClubCelebrationPayload,
} from './FanClubCelebrationOverlay';
import { FanClubHeartVIcon } from './FanClubHeartVIcon';
import { JivloAuroraStarIcon } from './JivloAuroraStarIcon';
import { LiveCommentItemRow } from './LiveCommentItemRow';
import {
  LiveGiftStageOverlay,
  preloadCrystalPalaceStage,
} from './LiveGiftStageOverlay';
import { MagicLexGiftIcon } from './MagicLexGiftIcon';
import {
  MagicLexTapLayer,
  type MagicLexSpriteKind,
  type MagicLexTapFlash,
  type MagicLexTapParticle,
} from './MagicLexTapLayer';
import { GuestInvitePopupModal, MultiGuestStageGrid } from './MultiGuestStage';
import { LiveTreasureChestBadge } from './LiveTreasureChestButton';
import {
  StarRecipientsHistoryPopup,
  TreasureChestConfigModal,
  TreasureChestStageModal,
} from './TreasureChestModals';

const ProfilePage = React.lazy(() =>
  import('./ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

interface LivePageProps {
  currentUser: UserProfile | null;
  walletBalance?: number | null;
  onOpenTopUp?: () => void;
  onWalletBalanceUpdated?: (newBalance: number) => void;
  onRequireAuth: () => void;
  onBack: () => void;
}

interface LiveSummary {
  id?: string;
  title: string;
  category: string;
  durationSeconds: number;
  viewerPeak: number;
  totalLikes: number;
  totalGiftsCoins: number;
  giftsCount: number;
  commentsCount: number;
}

// Crisp GPU-safe filters — zero blur so face & subject stay sharp
const LIVE_FILTERS: Record<string, { label: string; css: string }> = {
  none: { label: 'Normal', css: '' },
  aurora: { label: 'Aurora', css: 'saturate(1.22) contrast(1.06)' },
  crystal: { label: 'Crystal', css: 'brightness(1.07) contrast(1.08) saturate(1.1)' },
  pearl: { label: 'Pearl', css: 'brightness(1.06) saturate(0.95) contrast(1.04)' },
};

const HOLO_EFFECTS = [
  { id: 'none', label: 'Tanpa Efek' },
  { id: 'halo', label: 'Aurora Halo' },
  { id: 'prism3d', label: 'Prism 3D' },
  { id: 'starlight', label: 'Starlight' },
  { id: 'hologrid', label: 'Holo Frame' },
] as const;

const VIRTUAL_BACKGROUNDS = [
  { id: 'none', label: 'Asli' },
  { id: 'nebula', label: 'Nebula Aurora' },
  { id: 'crystal', label: 'Crystal Rim' },
  { id: 'prism', label: 'Rainbow Prism' },
] as const;

const LIVE_CATEGORIES = ['LIVE Populer', 'Musik', 'Aurora Talk', 'Gaming', 'Kreatif'] as const;

const PRIVACY_OPTIONS: { id: 'public' | 'followers' | 'private'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'public', label: 'Publik', icon: Globe },
  { id: 'followers', label: 'Pengikut', icon: UserCheck },
  { id: 'private', label: 'Privat', icon: Lock },
];

function formatLiveLikes(num: number): string {
  const safe = Math.max(0, Math.floor(num));
  if (safe >= 1_000_000) {
    const tenths = Math.floor(safe / 100_000);
    const whole = Math.floor(tenths / 10);
    const rem = tenths % 10;
    return rem === 0 ? `${whole}M` : `${whole}.${rem}M`;
  }
  if (safe >= 1_000) {
    const tenths = Math.floor(safe / 100);
    const whole = Math.floor(tenths / 10);
    const rem = tenths % 10;
    return rem === 0 ? `${whole}K` : `${whole}.${rem}K`;
  }
  return String(safe);
}

function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const SoloRemoteHostMedia: React.FC<{
  stream: MediaStream | null;
  fitMode?: 'contain' | 'cover';
  className?: string;
}> = ({ stream, fitMode = 'cover', className = '' }) => {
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
    el.muted = false;
    void el.play().catch(() => undefined);
    return () => {
      if (el.srcObject === stream) {
        el.srcObject = null;
      }
    };
  }, [stream]);

  if (!stream) return null;
  const hasVideo = stream.getVideoTracks().some((t) => t.readyState === 'live' && t.enabled);
  const fitClass = fitMode === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <video
      ref={vidRef}
      autoPlay
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      className={`${fitClass} ${className} ${hasVideo ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    />
  );
};

export const LivePage: React.FC<LivePageProps> = ({
  currentUser,
  walletBalance = null,
  onOpenTopUp,
  onWalletBalanceUpdated,
  onRequireAuth,
  onBack,
}) => {
  const {
    t,
    fmt,
    formatNumber,
    formatTime,
    translateCategory,
    translateGiftCategory,
    translateGiftName,
    translateGiftBracket,
    translateFilterLabel,
    translateTransaction,
    translateError,
  } = useI18n();
  const [streams, setStreams] = useState<LiveStreamRoom[]>([]);
  const [streamCdnConfigured, setStreamCdnConfigured] = useState(false);
  const [activeStream, setActiveStream] = useState<LiveStreamRoom | null>(null);

  // Pre-Live Prep & Studio States
  const [title, setTitle] = useState(() => t.live.defaultTitle);
  const [activeCategory, setActiveCategory] = useState<(typeof LIVE_CATEGORIES)[number]>('LIVE Populer');
  const [privacy, setPrivacy] = useState<'public' | 'followers' | 'private'>('public');
  const [allowComments, setAllowComments] = useState(true);
  const [allowGuests, setAllowGuests] = useState(true);
  const [multiGuestPrepEnabled, setMultiGuestPrepEnabled] = useState(false);
  const [multiGuestPrepBoxCount, setMultiGuestPrepBoxCount] = useState<MultiGuestBoxCount>(4);
  const [incomingGuestInvite, setIncomingGuestInvite] = useState<LiveGuestInvite | null>(null);
  const [guestInviteActionPending, setGuestInviteActionPending] = useState(false);
  const [targetInviteSlotIndex, setTargetInviteSlotIndex] = useState<number | null>(null);
  const rtcSignalHandlerRef = useRef<(signal: LiveRtcSignalPayload) => void>(() => undefined);
  const [filterPreset, setFilterPreset] = useState<string>('none');
  const [effectPreset, setEffectPreset] = useState<string>('none');
  const [virtualBg, setVirtualBg] = useState<string>('none');
  const [beautyEnabled, setBeautyEnabled] = useState(true);
  const [coverIndex, setCoverIndex] = useState(0);
  const [prepStudioTab, setPrepStudioTab] = useState<'filter' | 'efek' | 'latar'>('filter');
  const [recordLiveEnabled, setRecordLiveEnabled] = useState(true);

  // Camera & Audio States (Shared Creative Video Engine — Fullscreen 100vw x 100dvh Zero-Bar)
  const [micMuted, setMicMuted] = useState(false);
  const [hostCamOff, setHostCamOff] = useState(false);
  const [liveFitMode, setLiveFitMode] = useState<'contain' | 'cover'>('cover');

  // Realtime LIVE Interactive States
  const [comments, setComments] = useState<LiveCommentItem[]>([]);
  const [commentText, setCommentText] = useState('');
  const [replyToUser, setReplyToUser] = useState<string | null>(null);
  const [magicLexParticles, setMagicLexParticles] = useState<MagicLexTapParticle[]>([]);
  const [tapFlashes, setTapFlashes] = useState<MagicLexTapFlash[]>([]);
  const [tapSessionCount, setTapSessionCount] = useState(0);
  const [tapStreakReleased, setTapStreakReleased] = useState(false);
  const [releasedTapCount, setReleasedTapCount] = useState<number | null>(null);
  const [tapReleaseAnimSeq, setTapReleaseAnimSeq] = useState(0);
  const [crystalStarBursts, setCrystalStarBursts] = useState<CrystalStarBurstTrigger[]>([]);
  const [shareCount, setShareCount] = useState(0);
  const [isFollowingHost, setIsFollowingHost] = useState(false);
  const [followPending, setFollowPending] = useState(false);
  const [isFanClubMember, setIsFanClubMember] = useState(false);
  const [myFanClubMembership, setMyFanClubMembership] = useState<FanClubMembershipRecord | null>(null);
  const [fanClubMembersCount, setFanClubMembersCount] = useState(0);
  const [fanClubPending, setFanClubPending] = useState(false);
  const [showFanClubSheet, setShowFanClubSheet] = useState(false);
  const [fanClubError, setFanClubError] = useState<string | null>(null);
  const [fanClubInsufficientStars, setFanClubInsufficientStars] = useState<number | null>(null);
  const [fanClubCelebration, setFanClubCelebration] = useState<FanClubCelebrationPayload | null>(null);
  const deferOwnFanClubCommentRef = useRef(false);
  const pendingFanClubCommentsRef = useRef<LiveCommentItem[]>([]);
  const [activeGiftBanner, setActiveGiftBanner] = useState<LiveGiftEvent | null>(null);
  const [slideGiftNotifications, setSlideGiftNotifications] = useState<LiveGiftEvent[]>([]);
  const [giftQueueDepth, setGiftQueueDepth] = useState(0);
  const [joinBanner, setJoinBanner] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(true);

  // Timers & Counters
  const [liveDurationSec, setLiveDurationSec] = useState(0);
  const [pkRemainingSec, setPkRemainingSec] = useState(0);
  const pkAlarmTriggeredSessionRef = useRef<string | null>(null);
  const pkLastObservedRemainingRef = useRef<{ sessionKey: string; sec: number } | null>(null);
  const pkAutoEndDispatchedSessionRef = useRef<string | null>(null);
  const pkAutoEndFallbackTimerRef = useRef<number | null>(null);
  const pkActionPendingRef = useRef(false);
  const [pkActionPending, setPkActionPending] = useState(false);
  const serverClockOffsetMsRef = useRef(0);
  const [magicTapTopBoundaryPx, setMagicTapTopBoundaryPx] = useState(128);
  const [isCommentsScrolledUp, setIsCommentsScrolledUp] = useState(false);

  // Compact Floating Sheets / Drawers & Supabase Star Gifts + Magic Lex Gift State
  const [showPrepRoomsSheet, setShowPrepRoomsSheet] = useState(false);
  const [showVisualEngineLab, setShowVisualEngineLab] = useState(false);
  const [showGiftHistory, setShowGiftHistory] = useState(false);
  const [giftHistoryTab, setGiftHistoryTab] = useState<'sim' | 'real'>('sim');
  const [giftCategoryFilter, setGiftCategoryFilter] = useState<'Semua' | GiftCategory>('Semua');
  const [starGifts, setStarGifts] = useState<StarGiftItem[]>([]);
  const [pendingGiftCoinsDeduction, setPendingGiftCoinsDeduction] = useState(0);
  const [lastTappedGiftCode, setLastTappedGiftCode] = useState<string | null>(null);
  const [lastSelectedGiftKey, setLastSelectedGiftKey] = useState<string>(() => {
    try {
      return window.localStorage.getItem('jivlo_last_selected_gift_key_v1') || 'crystal_star';
    } catch {
      return 'crystal_star';
    }
  });
  const [giftTargetRecipientId, setGiftTargetRecipientId] = useState<string | null>(null);
  const giftTargetRecipientIdRef = useRef<string | null>(null);
  const followedGuestIdsRef = useRef<Set<string>>(new Set());
  const {
    isOpen: showGifts,
    isMounted: giftDrawerMounted,
    phase: giftDrawerPhase,
    close: closeGiftDrawer,
    toggle: toggleGiftDrawer,
    markActivity: markGiftDrawerActivity,
    markGiftInteraction,
    drawerEventProps: giftDrawerEventProps,
  } = useGiftDrawerController({
    paused: showVisualEngineLab,
    onOpen: () => {
      setShowGiftHistory(false);
    },
  });
  const [selectedGiftSenderProfile, setSelectedGiftSenderProfile] = useState<{
    userId: string;
    displayName: string;
    avatarUrl?: string;
  } | null>(null);
  const [walletCoinsBalance, setWalletCoinsBalance] = useState<number | null>(walletBalance);
  const [walletTransactions, setWalletTransactions] = useState<WalletInfo['transactions']>([]);
  // Isolated Testing / Simulation Star Coin System (never writes to real user wallet/Supabase)
  const [isTestingMode, setIsTestingMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('jivlo_gift_testing_mode_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [simCoinsBalance, setSimCoinsBalance] = useState<number>(() => {
    try {
      const saved = Number.parseInt(window.localStorage.getItem('jivlo_unified_gift_sim_coins_v2') || '', 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 100000;
    } catch {
      return 100000;
    }
  });
  const [simTransactions, setSimTransactions] = useState<WalletInfo['transactions']>(() => {
    try {
      const raw = window.localStorage.getItem('jivlo_unified_gift_sim_tx_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [showViewersSheet, setShowViewersSheet] = useState(false);
  const [showGuestsSheet, setShowGuestsSheet] = useState(false);
  const [showPkSheet, setShowPkSheet] = useState(false);
  const [showEffectsSheet, setShowEffectsSheet] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showDiscoverRooms, setShowDiscoverRooms] = useState(false);

  // Jivlo Treasure Chest (Peti Hadiah STAR) state
  const [activeChest, setActiveChest] = useState<TreasureChestRecord | null>(null);
  const [stageChest, setStageChest] = useState<TreasureChestRecord | null>(null);
  const [chestHistory, setChestHistory] = useState<TreasureChestRecord[]>([]);
  const [chestAuditLogs, setChestAuditLogs] = useState<TreasureChestAuditEntry[]>([]);
  const [serverClockOffsetMs, setServerClockOffsetMs] = useState(0);
  const [chestRemainingMs, setChestRemainingMs] = useState(0);
  const [showChestStageModal, setShowChestStageModal] = useState(false);
  const [showStarRecipientsPopup, setShowStarRecipientsPopup] = useState(false);
  const [chestConfigMode, setChestConfigMode] = useState<'host' | 'viewer_gift' | null>(null);
  const [isChestOpeningBurst, setIsChestOpeningBurst] = useState(false);
  const [myChestTapCount, setMyChestTapCount] = useState(0);
  const [chestSubmitting, setChestSubmitting] = useState(false);
  const [chestJoining, setChestJoining] = useState(false);
  const [chestUnlocking, setChestUnlocking] = useState(false);
  const [chestClaiming, setChestClaiming] = useState(false);
  const [chestCancelling, setChestCancelling] = useState(false);
  const chestBurstTimerRef = useRef<number | null>(null);
  const openedChestBurstIdsRef = useRef<Set<string>>(new Set());
  const simChestParticipantsRef = useRef<TreasureChestParticipant[]>([]);
  const activeChestRef = useRef<TreasureChestRecord | null>(null);
  const settledSimChestIdsRef = useRef<Set<string>>(new Set());
  const simTapBucketRef = useRef<{ tokens: number; lastMs: number }>({ tokens: 6, lastMs: Date.now() });
  const chestTapSeqRef = useRef(0);
  const pendingChestTapsRef = useRef<{
    chestId: string;
    streamId: string;
    count: number;
    timerId: number | null;
    inFlight: boolean;
  }>({
    chestId: '',
    streamId: '',
    count: 0,
    timerId: null,
    inFlight: false,
  });

  // Form Inputs inside Sheets
  const [inviteName, setInviteName] = useState('');
  const [pkOpponentName, setPkOpponentName] = useState('kael.synth');
  const [pkDurationChoice, setPkDurationChoice] = useState<180 | 300>(180);

  // Post-LIVE Summary & Recording Download
  const [summary, setSummary] = useState<LiveSummary | null>(null);
  const [recordedLiveUrl, setRecordedLiveUrl] = useState<string | null>(null);
  const [isStartingLive, setIsStartingLive] = useState(false);

  // Refs
  const liveStageRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const commentsScrollRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const attemptedFullscreenRef = useRef(false);

  const stopRecorderBeforeTrackRelease = useCallback(() => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        // Ignore recorder stop errors during lens switch/cleanup
      }
    }
  }, []);

  const isHostCameraActive = Boolean(!summary && (!activeStream || currentUser?.id === activeStream.hostId));

  const {
    facingMode,
    actualFacingMode,
    flipCamera,
    permissionState: cameraPermissionState,
    permissionError: rawCameraError,
    failureReason: cameraFailureReason,
    isStreamPlaying,
    isSwitchingCamera,
    videoRef,
    streamRef,
    streamFpsRef,
    initCamera: startCamera,
    stopCamera,
    attachStreamToVideo,
    updateAutoFraming,
    handleVideoLoadedMetadata,
    markStreamPlaying,
  } = useStudioCamera({
    enabled: isHostCameraActive,
    micMuted,
    requireAudio: true,
    fallbackError: t.live.cameraPermFallback,
    onBeforeStopStream: stopRecorderBeforeTrackRelease,
  });

  const cameraActive = cameraPermissionState === 'granted' && Boolean(streamRef.current);
  const cameraError = rawCameraError ? translateError(rawCameraError) : null;

  const livePermissionSteps = useMemo(() => {
    if (cameraFailureReason === 'hardware-busy') {
      return [
        translateError(
          '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.'
        ),
        translateError(
          '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.'
        ),
      ];
    }
    if (cameraFailureReason === 'device-not-found') {
      return [
        translateError(
          '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.'
        ),
      ];
    }

    const steps = [
      translateError(
        '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.'
      ),
      translateError(
        '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.'
      ),
    ];

    if (
      cameraFailureReason === 'iframe-policy' ||
      cameraFailureReason === 'preview-denied' ||
      isEmbeddedIframeContext()
    ) {
      steps.push(
        translateError(
          '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.'
        )
      );
    }

    return steps;
  }, [cameraFailureReason, translateError]);
  const pendingTapsRef = useRef(0);
  const pendingTapPkRoundIdRef = useRef<string | null>(null);
  const tapFlushTimerRef = useRef<number | null>(null);
  const giftDismissTimerRef = useRef<number | null>(null);
  const giftExitTimerRef = useRef<number | null>(null);
  const giftQueueRef = useRef<LiveGiftEvent[]>([]);
  const activeGiftRef = useRef<LiveGiftEvent | null>(null);
  const slideNotificationsRef = useRef<LiveGiftEvent[]>([]);
  const slideHoldTimersRef = useRef<Map<string, number>>(new Map());
  const slideExitTimersRef = useRef<Map<string, number>>(new Map());
  const slideComboSeqRef = useRef(0);
  const seenGiftIdsRef = useRef<Set<string>>(new Set());
  const pendingOptimisticComboAcksRef = useRef<Map<string, number>>(new Map());
  const noticeTimerRef = useRef<number | null>(null);
  const lastTappedGiftTimerRef = useRef<number | null>(null);
  const lastGiftTapEventRef = useRef<{ timeStamp: number; code: string; at: number }>({
    timeStamp: -1,
    code: '',
    at: 0,
  });
  const quickGiftTapQueueRef = useRef<
    {
      requestId: string;
      qty: number;
      comboKey: string;
      pkRoundId?: string | null;
      recipientUserId?: string;
      item: {
        key: string;
        catalogGift: MagicLexGiftDefinition;
        starGift?: StarGiftItem;
        displayName: string;
        unitCoins: number;
      };
    }[]
  >([]);
  const quickGiftWorkerRunningRef = useRef(false);
  const quickGiftInFlightCoinsRef = useRef(0);
  const walletBalanceRef = useRef<number | null>(walletBalance);
  const simBalanceRef = useRef<number>(simCoinsBalance);
  const activeStreamRef = useRef<LiveStreamRoom | null>(activeStream);
  const currentUserRef = useRef<UserProfile | null>(currentUser);
  const isTestingModeRef = useRef<boolean>(isTestingMode);
  const quickStarGiftItemRef = useRef<{ key: string; catalogGift: MagicLexGiftDefinition; starGift?: StarGiftItem; displayName: string; unitCoins: number } | null>(null);
  const magicLexTimersRef = useRef<Set<number>>(new Set());
  const magicLexIdSeqRef = useRef(0);
  const tapAnimQueueRef = useRef<{ x: number; y: number }[]>([]);
  const tapQueueTimerRef = useRef<number | null>(null);
  const tapArchetypeIdxRef = useRef(0);
  const lastTapEmitAtRef = useRef(0);
  const activePointersRef = useRef<Set<number>>(new Set());
  const lastPointerDownAtRef = useRef(0);
  const lastTapCoordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const tapSessionCountRef = useRef(0);
  const tapStreakReleasedRef = useRef(false);
  const tapReleaseSettleTimerRef = useRef<number | null>(null);
  const tapReleaseFadeTimerRef = useRef<number | null>(null);
  const activeReleaseBurstIdRef = useRef<number | null>(null);
  const tapSessionScopeRef = useRef<string>('');
  const crystalBurstSeqRef = useRef(0);
  const joinDismissTimerRef = useRef<number | null>(null);

  const coverChoices = useMemo(() => {
    const list: string[] = [];
    if (currentUser?.avatarUrl) list.push(currentUser.avatarUrl);
    list.push('/assets/aistudio/IMG-20261115-WA3380_5292ee42.jpg');
    list.push('/favicon.png');
    return list;
  }, [currentUser?.avatarUrl]);

  const selectedCoverUrl = coverChoices[coverIndex % coverChoices.length] || '/favicon.png';

  const closeSecondarySheets = () => {
    setShowViewersSheet(false);
    setShowGuestsSheet(false);
    setShowPkSheet(false);
    setShowEffectsSheet(false);
    setShowMoreMenu(false);
    setShowDiscoverRooms(false);
    setShowChestStageModal(false);
    setChestConfigMode(null);
    setShowFanClubSheet(false);
  };

  const closeAllSheets = () => {
    closeGiftDrawer();
    closeSecondarySheets();
  };

  const handleToggleGiftDrawer = (
    e?: React.MouseEvent | React.PointerEvent | React.TouchEvent
  ) => {
    e?.preventDefault();
    e?.stopPropagation();
    closeSecondarySheets();
    setShowPrepRoomsSheet(false);
    const nowOpen = toggleGiftDrawer();
    if (nowOpen) {
      preloadCrystalPalaceStage();
      void refreshWalletBalance();
    }
  };

  const showTempNotice = (msg: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setNotice(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      noticeTimerRef.current = null;
      setNotice((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  useEffect(() => {
    if (walletBalance !== null && walletBalance !== undefined) {
      setWalletCoinsBalance(walletBalance);
    }
  }, [walletBalance]);

  const refreshWalletBalance = async () => {
    if (!currentUser) {
      setWalletCoinsBalance(null);
      setWalletTransactions([]);
      return;
    }
    try {
      const w = await apiFetch<WalletInfo>('/api/wallet');
      setWalletCoinsBalance(w.coinsBalance);
      onWalletBalanceUpdated?.(w.coinsBalance);
      setWalletTransactions(Array.isArray(w.transactions) ? w.transactions : []);
    } catch {
      // Ignore transient error
    }
  };

  const clearSlideTimersForInstance = (instanceId: string) => {
    const holdId = slideHoldTimersRef.current.get(instanceId);
    if (holdId !== undefined) {
      window.clearTimeout(holdId);
      slideHoldTimersRef.current.delete(instanceId);
    }
    const exitId = slideExitTimersRef.current.get(instanceId);
    if (exitId !== undefined) {
      window.clearTimeout(exitId);
      slideExitTimersRef.current.delete(instanceId);
    }
  };

  const resetTapSessionState = useCallback(() => {
    if (tapReleaseSettleTimerRef.current !== null) {
      window.clearTimeout(tapReleaseSettleTimerRef.current);
      tapReleaseSettleTimerRef.current = null;
    }
    if (tapReleaseFadeTimerRef.current !== null) {
      window.clearTimeout(tapReleaseFadeTimerRef.current);
      tapReleaseFadeTimerRef.current = null;
    }
    activePointersRef.current.clear();
    activeReleaseBurstIdRef.current = null;
    tapSessionCountRef.current = 0;
    tapStreakReleasedRef.current = false;
    setTapSessionCount(0);
    setTapStreakReleased(false);
    setReleasedTapCount(null);
  }, []);

  const clearStageAnimations = () => {
    if (giftDismissTimerRef.current) {
      window.clearTimeout(giftDismissTimerRef.current);
      giftDismissTimerRef.current = null;
    }
    if (giftExitTimerRef.current) {
      window.clearTimeout(giftExitTimerRef.current);
      giftExitTimerRef.current = null;
    }
    slideHoldTimersRef.current.forEach((tid) => window.clearTimeout(tid));
    slideHoldTimersRef.current.clear();
    slideExitTimersRef.current.forEach((tid) => window.clearTimeout(tid));
    slideExitTimersRef.current.clear();
    slideNotificationsRef.current = [];
    setSlideGiftNotifications([]);

    giftQueueRef.current = [];
    quickGiftTapQueueRef.current = [];
    pendingOptimisticComboAcksRef.current.clear();
    quickGiftInFlightCoinsRef.current = 0;
    setPendingGiftCoinsDeduction(0);
    activeGiftRef.current = null;
    setActiveGiftBanner(null);
    setGiftQueueDepth(0);

    if (tapQueueTimerRef.current) {
      window.clearTimeout(tapQueueTimerRef.current);
      tapQueueTimerRef.current = null;
    }
    tapAnimQueueRef.current = [];
    magicLexTimersRef.current.forEach((tid) => window.clearTimeout(tid));
    magicLexTimersRef.current.clear();
    if (chestBurstTimerRef.current !== null) {
      window.clearTimeout(chestBurstTimerRef.current);
      chestBurstTimerRef.current = null;
    }
    if (pendingChestTapsRef.current.timerId !== null) {
      window.clearTimeout(pendingChestTapsRef.current.timerId);
      pendingChestTapsRef.current.timerId = null;
    }
    pendingChestTapsRef.current.count = 0;
    resetTapSessionState();
    setCrystalStarBursts([]);
    setIsChestOpeningBurst(false);
    setMagicLexParticles([]);
    setTapFlashes([]);
  };

  const scheduleSlideNotificationDismiss = (instanceId: string) => {
    clearSlideTimersForInstance(instanceId);
    const holdTid = window.setTimeout(() => {
      slideHoldTimersRef.current.delete(instanceId);
      let found = false;
      const exitingList = slideNotificationsRef.current.map((item) => {
        if (item.comboInstanceId === instanceId) {
          found = true;
          return { ...item, isComboExiting: true };
        }
        return item;
      });
      if (!found) return;
      slideNotificationsRef.current = exitingList;
      setSlideGiftNotifications(exitingList);

      const exitTid = window.setTimeout(() => {
        slideExitTimersRef.current.delete(instanceId);
        const remaining = slideNotificationsRef.current.filter(
          (item) => item.comboInstanceId !== instanceId
        );
        slideNotificationsRef.current = remaining;
        setSlideGiftNotifications(remaining);
      }, COMBO_EXIT_DURATION_MS);
      slideExitTimersRef.current.set(instanceId, exitTid);
    }, COMBO_HOLD_DURATION_MS);
    slideHoldTimersRef.current.set(instanceId, holdTid);
  };

  const scheduleComboDismiss = (giftToHold: LiveGiftEvent) => {
    if (giftDismissTimerRef.current) {
      window.clearTimeout(giftDismissTimerRef.current);
      giftDismissTimerRef.current = null;
    }
    if (giftExitTimerRef.current) {
      window.clearTimeout(giftExitTimerRef.current);
      giftExitTimerRef.current = null;
    }
    giftDismissTimerRef.current = window.setTimeout(() => {
      giftDismissTimerRef.current = null;
      const latest = activeGiftRef.current;
      if (!latest || (giftToHold.comboKey && latest.comboKey !== giftToHold.comboKey)) {
        return;
      }
      const exitingBanner: LiveGiftEvent = { ...latest, isComboExiting: true };
      activeGiftRef.current = exitingBanner;
      setActiveGiftBanner(exitingBanner);

      giftExitTimerRef.current = window.setTimeout(() => {
        giftExitTimerRef.current = null;
        activeGiftRef.current = null;
        const next = giftQueueRef.current.shift() || null;
        setGiftQueueDepth(giftQueueRef.current.length);
        if (next) {
          playNextGiftFromQueue(next);
        } else {
          setActiveGiftBanner(null);
        }
      }, COMBO_EXIT_DURATION_MS);
    }, COMBO_HOLD_DURATION_MS);
  };

  const playNextGiftFromQueue = (giftToPlay: LiveGiftEvent) => {
    if (giftDismissTimerRef.current) {
      window.clearTimeout(giftDismissTimerRef.current);
      giftDismissTimerRef.current = null;
    }
    if (giftExitTimerRef.current) {
      window.clearTimeout(giftExitTimerRef.current);
      giftExitTimerRef.current = null;
    }

    if (isComboTapGiftCode(giftToPlay.giftCode)) {
      const initialComboGift = createInitialComboGiftEvent(giftToPlay);
      activeGiftRef.current = initialComboGift;
      setActiveGiftBanner(initialComboGift);
      setGiftQueueDepth(giftQueueRef.current.length);
      scheduleComboDismiss(initialComboGift);
      return;
    }

    activeGiftRef.current = giftToPlay;
    setActiveGiftBanner(giftToPlay);
    setGiftQueueDepth(giftQueueRef.current.length);
    const catalogDef = findMagicLexGift(giftToPlay.giftCode);
    const unitCoins =
      giftToPlay.unitCoins ??
      catalogDef?.coins ??
      giftToPlay.coinValue;
    const durationMs = catalogDef?.durationMs ?? getGiftTierInfo(unitCoins).durationMs;
    giftDismissTimerRef.current = window.setTimeout(() => {
      giftDismissTimerRef.current = null;
      activeGiftRef.current = null;
      const next = giftQueueRef.current.shift() || null;
      setGiftQueueDepth(giftQueueRef.current.length);
      if (next) {
        playNextGiftFromQueue(next);
      } else {
        setActiveGiftBanner(null);
      }
    }, durationMs);
  };

  const enqueueGiftAnimation = (gift: LiveGiftEvent) => {
    const catalogDef = findMagicLexGift(gift.giftCode) || findMagicLexGift(gift.giftName);
    const presentationMode = resolveUniversalGiftPresentationMode(catalogDef);

    // Horizontal TikTok LIVE slide notifications: non-colliding per-sender rows + 1.5s combo window
    if (presentationMode === 'slide_sticker' && gift.giftCode !== 'crystal_palace') {
      const result = upsertSlideGiftNotification(
        slideNotificationsRef.current,
        gift,
        () => {
          slideComboSeqRef.current += 1;
          const baseKey = gift.comboKey || buildGiftComboKey(gift.senderId, gift.giftCode);
          return `${baseKey}#${slideComboSeqRef.current}`;
        }
      );
      result.evictedInstanceIds.forEach(clearSlideTimersForInstance);
      slideNotificationsRef.current = result.nextList;
      setSlideGiftNotifications(result.nextList);
      if (result.targetItem.comboInstanceId) {
        scheduleSlideNotificationDismiss(result.targetItem.comboInstanceId);
      }
      return;
    }

    // Special full-screen / 3D stage gifts queue cleanly without blocking slide notifications
    if (activeGiftRef.current) {
      const merged = mergeIncomingGiftIntoCombo(activeGiftRef.current, gift);
      if (merged.mode === 'merge') {
        activeGiftRef.current = merged.gift;
        setActiveGiftBanner(merged.gift);
        scheduleComboDismiss(merged.gift);
        return;
      }

      // Immediate showcase for 25,000-Star Istana Kristal when interrupting an idle lightweight sticker
      if (
        gift.giftCode === 'crystal_palace' &&
        activeGiftRef.current.giftCode !== 'crystal_palace' &&
        isComboTapGiftCode(activeGiftRef.current.giftCode)
      ) {
        playNextGiftFromQueue(gift);
        return;
      }

      // 2. If a non-combo gift is currently playing, fold queued combo taps cleanly
      if (isComboTapGiftCode(gift.giftCode) && giftQueueRef.current.length > 0) {
        const incomingKey =
          gift.comboKey || buildGiftComboKey(gift.senderId, gift.giftCode);
        for (let idx = giftQueueRef.current.length - 1; idx >= 0; idx -= 1) {
          const queuedItem = giftQueueRef.current[idx];
          if (
            isComboTapGiftCode(queuedItem.giftCode) &&
            (queuedItem.comboKey || buildGiftComboKey(queuedItem.senderId, queuedItem.giftCode)) ===
              incomingKey
          ) {
            const folded = mergeIncomingGiftIntoCombo(queuedItem, gift);
            if (folded.mode === 'merge') {
              giftQueueRef.current[idx] = folded.gift;
              return;
            }
          }
        }
      }

      if (giftQueueRef.current.length < 500) {
        giftQueueRef.current.push(gift);
        setGiftQueueDepth(giftQueueRef.current.length);
      }
      return;
    }

    playNextGiftFromQueue(gift);
  };

  const loadRooms = async () => {
    try {
      const res = await apiFetch<{ streams: LiveStreamRoom[]; streamCdnConfigured: boolean }>('/api/live');
      setStreams(res.streams);
      setStreamCdnConfigured(res.streamCdnConfigured);
    } catch {
      // Ignore transient error
    }
  };

  useEffect(() => {
    loadRooms();
    void refreshWalletBalance();
    apiFetch<{ gifts?: MagicLexGiftDefinition[]; starGifts?: StarGiftItem[] }>('/api/live/gifts')
      .then(async (res) => {
        const list =
          Array.isArray(res.starGifts) && res.starGifts.length > 0
            ? res.starGifts
            : await fetchStarGiftsDirect();
        setStarGifts(list);
      })
      .catch(async () => {
        const direct = await fetchStarGiftsDirect().catch(() => []);
        setStarGifts(direct);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  // Persist isolated Testing Mode & Simulation Star Coins locally
  useEffect(() => {
    try {
      window.localStorage.setItem('jivlo_gift_testing_mode_v1', String(isTestingMode));
    } catch {
      // Ignore storage error
    }
  }, [isTestingMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jivlo_unified_gift_sim_coins_v2', String(simCoinsBalance));
    } catch {
      // Ignore storage error
    }
  }, [simCoinsBalance]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jivlo_unified_gift_sim_tx_v1', JSON.stringify(simTransactions.slice(0, 40)));
    } catch {
      // Ignore storage error
    }
  }, [simTransactions]);

  // Auto-keep comments scrolled smoothly so older rows glide upward and dissolve cleanly
  useEffect(() => {
    const el = commentsScrollRef.current;
    if (!el || isCommentsScrolledUp) return;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, [comments.length, isCommentsScrolledUp]);

  // Re-attach active MediaStream cleanly across Solo / PK / Multi-Guest layout switches & resize
  const activeStreamId = activeStream?.id || null;
  const activePkFlag = Boolean(activeStream?.pkState);
  const activeGuestCount = activeStream?.guests?.length || 0;
  const activeMultiGuestEnabled = Boolean(activeStream?.multiGuest?.enabled);
  const activeMultiGuestFocused = activeStream?.multiGuest?.focusedParticipantId || '';
  const activeMultiGuestSlotsKey = (activeStream?.multiGuest?.slots || [])
    .map((s) => `${s.slotIndex}:${s.participantId || ''}:${s.size}`)
    .join('|');
  useEffect(() => {
    if (isHostCameraActive && cameraPermissionState === 'granted') {
      attachStreamToVideo();
    }
  }, [
    isHostCameraActive,
    cameraPermissionState,
    isStreamPlaying,
    activeStreamId,
    activePkFlag,
    activeGuestCount,
    activeMultiGuestEnabled,
    activeMultiGuestFocused,
    activeMultiGuestSlotsKey,
    liveFitMode,
    summary,
    attachStreamToVideo,
  ]);

  useEffect(() => {
    const onResize = () => updateAutoFraming();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [updateAutoFraming]);

  // Cleanup gift queue & Magic Lex particle timers on unmount (camera lifecycle handled by useStudioCamera)
  useEffect(() => {
    return () => {
      clearStageAnimations();
      if (tapFlushTimerRef.current) window.clearTimeout(tapFlushTimerRef.current);
      if (joinDismissTimerRef.current) window.clearTimeout(joinDismissTimerRef.current);
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      if (lastTappedGiftTimerRef.current) window.clearTimeout(lastTappedGiftTimerRef.current);
    };
  }, []);

  const tapSessionScopeKey = `${activeStreamId || ''}:${currentUser?.id || 'anon'}`;
  useEffect(() => {
    if (!activeStreamId) {
      clearStageAnimations();
    } else if (tapSessionScopeRef.current && tapSessionScopeRef.current !== tapSessionScopeKey) {
      resetTapSessionState();
      setCrystalStarBursts([]);
    }
    tapSessionScopeRef.current = tapSessionScopeKey;
  }, [activeStreamId, tapSessionScopeKey, resetTapSessionState]);

  // Revoke previous blob URL when creating/clearing recording
  useEffect(() => {
    return () => {
      if (recordedLiveUrl) URL.revokeObjectURL(recordedLiveUrl);
    };
  }, [recordedLiveUrl]);

  // Sync host follow, fan club membership & local settings when joining/entering a stream
  useEffect(() => {
    if (!activeStream) {
      setIsFollowingHost(false);
      setIsFanClubMember(false);
      setMyFanClubMembership(null);
      setFanClubMembersCount(0);
      setShowFanClubSheet(false);
      setFanClubError(null);
      setFanClubInsufficientStars(null);
      setFanClubCelebration(null);
      setIncomingGuestInvite(null);
      setTargetInviteSlotIndex(null);
      deferOwnFanClubCommentRef.current = false;
      pendingFanClubCommentsRef.current = [];
      return;
    }

    let cancelled = false;
    setIsFollowingHost(Boolean(activeStream.host?.isFollowing));
    setIsFanClubMember(Boolean(activeStream.host?.isFanClubMember));
    setMyFanClubMembership(activeStream.host?.myFanClubMembership ?? null);
    setFanClubMembersCount(Number(activeStream.host?.fanClubMembersCount ?? 0));

    if (currentUser && Array.isArray(activeStream.guestInvites)) {
      const pendingForMe = activeStream.guestInvites.find(
        (inv) =>
          inv.status === 'pending' &&
          inv.targetUserId === currentUser.id &&
          Date.parse(inv.expiresAt) > Date.now()
      );
      if (pendingForMe) {
        setIncomingGuestInvite(pendingForMe);
      }
    }

    if (activeStream.filterPreset) setFilterPreset(activeStream.filterPreset);
    if (activeStream.effectPreset) setEffectPreset(activeStream.effectPreset);
    if (activeStream.virtualBg) setVirtualBg(activeStream.virtualBg);
    if (typeof activeStream.beautyEnabled === 'boolean') setBeautyEnabled(activeStream.beautyEnabled);
    if (typeof activeStream.allowComments === 'boolean') setAllowComments(activeStream.allowComments);
    if (typeof activeStream.allowGuests === 'boolean') setAllowGuests(activeStream.allowGuests);
    if (activeStream.privacy) setPrivacy(activeStream.privacy);

    const targetHostId = activeStream.hostId;
    void Promise.all([
      apiFetch<{ profile: UserProfile }>(`/api/profiles/${encodeURIComponent(targetHostId)}`).catch(
        () => null
      ),
      apiFetch<{
        hostId: string;
        isFanClubMember: boolean;
        fanClubMembersCount: number;
        myMembership?: FanClubMembershipRecord | null;
      }>(`/api/profiles/${encodeURIComponent(targetHostId)}/fan-club`).catch(() => null),
    ]).then(([profileRes, fanClubRes]) => {
      if (cancelled) return;
      const resolvedFollowing =
        typeof profileRes?.profile?.isFollowing === 'boolean'
          ? profileRes.profile.isFollowing
          : undefined;
      const resolvedMember =
        typeof fanClubRes?.isFanClubMember === 'boolean'
          ? fanClubRes.isFanClubMember
          : typeof profileRes?.profile?.isFanClubMember === 'boolean'
            ? profileRes.profile.isFanClubMember
            : undefined;
      const resolvedMembership =
        fanClubRes?.myMembership !== undefined
          ? fanClubRes.myMembership
          : profileRes?.profile?.myFanClubMembership !== undefined
            ? profileRes.profile.myFanClubMembership
            : undefined;
      const resolvedCount =
        typeof fanClubRes?.fanClubMembersCount === 'number'
          ? fanClubRes.fanClubMembersCount
          : typeof profileRes?.profile?.fanClubMembersCount === 'number'
            ? profileRes.profile.fanClubMembersCount
            : undefined;

      if (typeof resolvedFollowing === 'boolean') setIsFollowingHost(resolvedFollowing);
      if (typeof resolvedMember === 'boolean') setIsFanClubMember(resolvedMember);
      if (resolvedMembership !== undefined) setMyFanClubMembership(resolvedMembership ?? null);
      if (typeof resolvedCount === 'number') setFanClubMembersCount(resolvedCount);

      if (
        typeof resolvedFollowing === 'boolean' ||
        typeof resolvedMember === 'boolean' ||
        resolvedMembership !== undefined ||
        typeof resolvedCount === 'number'
      ) {
        setActiveStream((prev) =>
          prev && prev.hostId === targetHostId
            ? {
                ...prev,
                host: {
                  ...prev.host,
                  ...(typeof resolvedFollowing === 'boolean'
                    ? { isFollowing: resolvedFollowing }
                    : {}),
                  ...(typeof resolvedMember === 'boolean'
                    ? { isFanClubMember: resolvedMember }
                    : {}),
                  ...(resolvedMembership !== undefined
                    ? { myFanClubMembership: resolvedMembership ?? null }
                    : {}),
                  ...(typeof resolvedCount === 'number'
                    ? { fanClubMembersCount: resolvedCount }
                    : {}),
                },
              }
            : prev
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeStream?.id, activeStream?.hostId, currentUser?.id]);

  // Sync latest server PK state & permanent win counters when joining/reopening a LIVE stream
  useEffect(() => {
    if (!activeStream?.id) return;
    let cancelled = false;
    void apiFetch<{ pkState?: LivePkState | null; hostPkWins?: number }>(`/api/live/${activeStream.id}/pk`)
      .then((res) => {
        if (cancelled) return;
        setActiveStream((prev) => {
          if (!prev || prev.id !== activeStream.id) return prev;
          return {
            ...prev,
            pkState: res.pkState !== undefined ? res.pkState : prev.pkState,
            host:
              typeof res.hostPkWins === 'number'
                ? { ...prev.host, pkWins: res.hostPkWins }
                : prev.host,
          };
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [activeStream?.id]);

  // Real-time Supabase subscription for Host PK WIN streak & live PK score/round state
  useEffect(() => {
    if (!activeStream?.id || !activeStream.hostId) return;
    const streamId = activeStream.id;
    const hostKey = `user:${activeStream.hostId}`;
    const unsubHostStreak = subscribeSupabasePkWinStreak(hostKey, (wins) => {
      setActiveStream((prev) => {
        if (!prev || prev.id !== streamId) return prev;
        return {
          ...prev,
          host: { ...prev.host, pkWins: wins },
          pkState: prev.pkState ? { ...prev.pkState, hostWins: wins } : prev.pkState,
        };
      });
    });

    const oppUserId = activeStream.pkState?.opponentUserId;
    const unsubOppStreak = oppUserId
      ? subscribeSupabasePkWinStreak(`user:${oppUserId}`, (oppWins) => {
          setActiveStream((prev) => {
            if (!prev || prev.id !== streamId || !prev.pkState) return prev;
            return {
              ...prev,
              pkState: { ...prev.pkState, opponentWins: oppWins },
            };
          });
        })
      : () => undefined;

    const unsubPkStream = subscribeSupabasePkStreamState(streamId, (payload) => {
      setActiveStream((prev) => {
        if (!prev || prev.id !== streamId) return prev;
        const incoming = payload.pkState;
        const prevSeq = Number(prev.pkState?.updatedSeq || 0);
        const incomingSeq = Number(payload.updatedSeq ?? incoming?.updatedSeq ?? 0);
        if (
          incoming &&
          prev.pkState &&
          (incoming.roundId || incoming.sessionId) === (prev.pkState.roundId || prev.pkState.sessionId) &&
          incomingSeq > 0 &&
          prevSeq > 0 &&
          incomingSeq < prevSeq
        ) {
          return prev;
        }
        const nextWins =
          typeof payload.hostPkWins === 'number'
            ? payload.hostPkWins
            : typeof incoming?.hostWins === 'number'
            ? incoming.hostWins
            : prev.host.pkWins;
        return {
          ...prev,
          pkState: incoming,
          host: typeof nextWins === 'number' ? { ...prev.host, pkWins: nextWins } : prev.host,
        };
      });
    });

    return () => {
      unsubHostStreak();
      unsubOppStreak();
      unsubPkStream();
    };
  }, [activeStream?.id, activeStream?.hostId, activeStream?.pkState?.opponentUserId]);

  // Real-time LIVE duration, PK match countdown, 10s warning alarm & server settlement
  useEffect(() => {
    if (pkAutoEndFallbackTimerRef.current !== null) {
      window.clearTimeout(pkAutoEndFallbackTimerRef.current);
      pkAutoEndFallbackTimerRef.current = null;
    }
    if (!activeStream) {
      setLiveDurationSec(0);
      setPkRemainingSec(0);
      pkLastObservedRemainingRef.current = null;
      return;
    }
    const streamId = activeStream.id;
    const isHostNow = Boolean(currentUser && activeStream.hostId === currentUser.id);
    const pkStateNow = activeStream.pkState || null;
    const sessionKey = pkStateNow?.endsAt
      ? pkStateNow.sessionId || `${streamId}:${pkStateNow.endsAt}`
      : null;

    if (!pkStateNow?.active) {
      pkLastObservedRemainingRef.current = null;
      if (!pkStateNow) {
        pkAlarmTriggeredSessionRef.current = null;
        pkAutoEndDispatchedSessionRef.current = null;
      }
    }

    const triggerEndSettlement = (key: string) => {
      if (pkAutoEndDispatchedSessionRef.current === key) return;
      pkAutoEndDispatchedSessionRef.current = key;
      void apiFetch<{ pkState?: LivePkState | null; hostPkWins?: number }>(`/api/live/${streamId}/pk`, {
        method: 'POST',
        body: JSON.stringify({ action: 'end' }),
      })
        .then((res) => {
          setActiveStream((prev) =>
            prev && prev.id === streamId
              ? {
                  ...prev,
                  pkState: res.pkState !== undefined ? res.pkState : prev.pkState,
                  host:
                    typeof res.hostPkWins === 'number'
                      ? { ...prev.host, pkWins: res.hostPkWins }
                      : prev.host,
                }
              : prev
          );
        })
        .catch(() => {
          // Allow retry only if settlement failed transiently
          if (pkAutoEndDispatchedSessionRef.current === key) {
            pkAutoEndDispatchedSessionRef.current = null;
          }
        });
    };

    const tick = () => {
      const startedMs = new Date(activeStream.startedAt).getTime();
      if (!Number.isNaN(startedMs)) {
        setLiveDurationSec(Math.max(0, Math.floor((Date.now() - startedMs) / 1000)));
      }
      if (pkStateNow?.active && pkStateNow.endsAt && sessionKey) {
        const endsMs = new Date(pkStateNow.endsAt).getTime();
        const estNowMs = Date.now() + serverClockOffsetMsRef.current;
        const remaining = Number.isNaN(endsMs)
          ? 0
          : Math.max(0, Math.ceil((endsMs - estNowMs) / 1000));
        setPkRemainingSec(remaining);

        // Fire 10-second PK alarm ONCE per PK session when countdown reaches <=10s
        const prevObs = pkLastObservedRemainingRef.current;
        const prevSecSameSession =
          prevObs && prevObs.sessionKey === sessionKey ? prevObs.sec : null;
        const reachedTen =
          remaining <= 10 &&
          remaining >= 1 &&
          (prevSecSameSession === null ? remaining === 10 : prevSecSameSession > 10);
        if (reachedTen && pkAlarmTriggeredSessionRef.current !== sessionKey) {
          pkAlarmTriggeredSessionRef.current = sessionKey;
          playPkTenSecondAlertSound();
        }
        pkLastObservedRemainingRef.current = { sessionKey, sec: remaining };

        // Auto-settle PK with server when countdown reaches 00:00
        if (remaining === 0 && pkAutoEndDispatchedSessionRef.current !== sessionKey) {
          if (isHostNow) {
            triggerEndSettlement(sessionKey);
          } else if (currentUser && pkAutoEndFallbackTimerRef.current === null) {
            pkAutoEndFallbackTimerRef.current = window.setTimeout(() => {
              pkAutoEndFallbackTimerRef.current = null;
              triggerEndSettlement(sessionKey);
            }, 1150);
          }
        }
      } else {
        setPkRemainingSec(0);
      }
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => {
      window.clearInterval(interval);
      if (pkAutoEndFallbackTimerRef.current !== null) {
        window.clearTimeout(pkAutoEndFallbackTimerRef.current);
        pkAutoEndFallbackTimerRef.current = null;
      }
    };
  }, [
    activeStream?.id,
    activeStream?.hostId,
    activeStream?.startedAt,
    activeStream?.pkState?.sessionId,
    activeStream?.pkState?.active,
    activeStream?.pkState?.endsAt,
    currentUser?.id,
  ]);

  const applyServerNow = useCallback((serverNow?: string | null) => {
    if (!serverNow) return;
    const parsed = Date.parse(serverNow);
    if (!Number.isNaN(parsed)) {
      const offset = parsed - Date.now();
      serverClockOffsetMsRef.current = offset;
      setServerClockOffsetMs(offset);
    }
  }, []);

  const triggerChestOpeningBurst = useCallback(() => {
    if (chestBurstTimerRef.current !== null) {
      window.clearTimeout(chestBurstTimerRef.current);
      chestBurstTimerRef.current = null;
    }
    setIsChestOpeningBurst(true);
    chestBurstTimerRef.current = window.setTimeout(() => {
      chestBurstTimerRef.current = null;
      setIsChestOpeningBurst(false);
    }, 2950);
  }, []);

  const upsertChestHistoryItem = useCallback((record: TreasureChestRecord) => {
    setChestHistory((prev) => {
      const idx = prev.findIndex((c) => c.id === record.id);
      if (idx === -1) return [record, ...prev].slice(0, 20);
      const next = [...prev];
      next[idx] = record;
      return next;
    });
  }, []);

  const fetchTreasureChestsForStream = useCallback(
    async (streamId: string) => {
      try {
        const res = await apiFetch<{
          activeChest: TreasureChestRecord | null;
          latestOpenedChest: TreasureChestRecord | null;
          historyChests: TreasureChestRecord[];
          auditLogs: TreasureChestAuditEntry[];
          serverNow: string;
        }>(`/api/live/${streamId}/treasure-chests`);
        applyServerNow(res.serverNow);
        setActiveChest(res.activeChest);
        if (res.activeChest) {
          const myId = currentUserRef.current?.id;
          const serverTaps =
            typeof res.activeChest.myTapCount === 'number'
              ? res.activeChest.myTapCount
              : myId
              ? res.activeChest.participants?.find((p) => p.userId === myId)?.tapCount || 0
              : 0;
          setMyChestTapCount((prev) =>
            pendingChestTapsRef.current.chestId === res.activeChest!.id &&
            (pendingChestTapsRef.current.count > 0 || pendingChestTapsRef.current.inFlight)
              ? Math.max(prev, serverTaps)
              : serverTaps
          );
        } else if (!res.latestOpenedChest) {
          setMyChestTapCount(0);
        }
        setStageChest((prev) => {
          if (res.activeChest) return res.activeChest;
          if (res.latestOpenedChest) return res.latestOpenedChest;
          return prev && prev.streamId === streamId && prev.status !== 'cancelled' ? prev : null;
        });
        setChestHistory(Array.isArray(res.historyChests) ? res.historyChests : []);
        setChestAuditLogs(Array.isArray(res.auditLogs) ? res.auditLogs : []);
      } catch {
        // Keep current chest UI if transient fetch fails
      }
    },
    [applyServerNow]
  );

  // Sync activeChestRef for simulation countdown / auto-settle callbacks
  useEffect(() => {
    activeChestRef.current = activeChest;
  }, [activeChest]);

  // Helper: Browser CSPRNG competitive tap-based STAR split used ONLY in local Simulation Mode
  const runSimUnevenDistribution = useCallback(
    (
      participants: TreasureChestParticipant[],
      budgetStars: number,
      maxRecipients: number
    ): { winners: TreasureChestWinner[]; totalDistributedStars: number } => {
      return distributeStarsByValidTaps({
        participants,
        budgetStars,
        maxRecipients,
        baseTimestampMs: Date.now(),
        randInt: (min, maxExclusive) => {
          if (maxExclusive <= min) return min;
          const buf = new Uint32Array(1);
          window.crypto.getRandomValues(buf);
          return min + (buf[0] % (maxExclusive - min));
        },
      });
    },
    []
  );

  // Server-synchronized countdown tick; stays locked at 00:00 until viewer taps the timer number to unlock
  useEffect(() => {
    if (!activeChest || activeChest.status !== 'active') {
      setChestRemainingMs(0);
      return;
    }

    const tick = () => {
      const serverNowEst = Date.now() + serverClockOffsetMs;
      const endsMs = Date.parse(activeChest.endsAt);
      const rem = Number.isNaN(endsMs) ? 0 : Math.max(0, endsMs - serverNowEst);
      setChestRemainingMs(rem);
    };

    tick();
    const tid = window.setInterval(tick, 250);
    return () => window.clearInterval(tid);
  }, [activeChest, serverClockOffsetMs]);

  // Realtime WebSocket (Typed JivlawSocket Schema) + Optional Supabase Realtime Sync for active LIVE Room
  useEffect(() => {
    if (!activeStreamId) return;

    void fetchTreasureChestsForStream(activeStreamId);

    const unsubWs = jivlawSocket.subscribeLive(activeStreamId, {
      onConnectionChange: (connected) => {
        setWsConnected(connected);
      },
      onReconnected: () => {
        setWsConnected(true);
        void fetchTreasureChestsForStream(activeStreamId);
        void apiFetch<{ streams: LiveStreamRoom[] }>('/api/live')
          .then((res) => {
            const latest = res.streams.find((s) => s.id === activeStreamId);
            if (!latest) return;
            setActiveStream((prev) => (prev ? { ...prev, ...latest } : latest));
            if (Array.isArray(latest.comments) && latest.comments.length > 0) {
              setComments((prev) => {
                const seen = new Set(prev.map((c) => c.id));
                const merged = [...prev];
                for (const item of latest.comments || []) {
                  if (!seen.has(item.id)) {
                    seen.add(item.id);
                    merged.push(item);
                  }
                }
                return merged.slice(-120);
              });
            }
          })
          .catch(() => undefined);
      },
      onAnyEvent: () => {
        setWsConnected(true);
      },
      onComment: (item) => {
        if (
          deferOwnFanClubCommentRef.current &&
          item.commentType === 'fan_club' &&
          currentUserRef.current &&
          item.userId === currentUserRef.current.id
        ) {
          if (!pendingFanClubCommentsRef.current.some((c) => c.id === item.id)) {
            pendingFanClubCommentsRef.current.push(item);
          }
          return;
        }
        setComments((prev) => (prev.some((c) => c.id === item.id) ? prev : [...prev.slice(-120), item]));
      },
      onGift: (gift) => {
        // Idempotency guard across reconnects/retries + STRICT zero audio + non-stacking FIFO queue
        if (seenGiftIdsRef.current.has(gift.id)) return;
        seenGiftIdsRef.current.add(gift.id);
        if (seenGiftIdsRef.current.size > 1000) {
          const oldest = seenGiftIdsRef.current.values().next().value;
          if (oldest) seenGiftIdsRef.current.delete(oldest);
        }

        const matchedViewer = activeStream?.viewers?.find((v) => v.id === gift.senderId);
        const matchedHost = activeStream?.hostId === gift.senderId ? activeStream.host : undefined;
        const matchedSelf = currentUser?.id === gift.senderId ? currentUser : undefined;
        const matchedGuestRecipient = activeStream?.guests?.find((g) => g.id === gift.recipientId);
        const resolvedAvatar =
          resolveRealAvatarUrl(gift.senderAvatar) ||
          resolveRealAvatarUrl(matchedSelf?.avatarUrl) ||
          resolveRealAvatarUrl(matchedViewer?.avatarUrl) ||
          resolveRealAvatarUrl(matchedHost?.avatarUrl);
        const rawUsername =
          gift.senderUsername ||
          matchedSelf?.username ||
          matchedViewer?.username ||
          matchedHost?.username;
        const cleanSenderName = resolveSenderNickname(
          gift.senderName,
          rawUsername,
          'Pengirim'
        );
        const enrichedGift: LiveGiftEvent = {
          ...gift,
          senderName: cleanSenderName,
          senderUsername: resolveSenderUsername(rawUsername, cleanSenderName),
          senderAvatar: resolvedAvatar,
          recipientName: resolveSenderNickname(
            gift.recipientName,
            matchedGuestRecipient?.displayName || matchedGuestRecipient?.username || activeStream?.host.username,
            t.live.hostFallbackName
          ),
        };

        const comboKey = buildGiftComboKey(enrichedGift.senderId, enrichedGift.giftCode);
        const pendingAcks = pendingOptimisticComboAcksRef.current.get(comboKey) || 0;
        if (
          currentUserRef.current &&
          enrichedGift.senderId === currentUserRef.current.id &&
          pendingAcks > 0
        ) {
          if (pendingAcks <= 1) {
            pendingOptimisticComboAcksRef.current.delete(comboKey);
          } else {
            pendingOptimisticComboAcksRef.current.set(comboKey, pendingAcks - 1);
          }
        } else {
          enqueueGiftAnimation(enrichedGift);
        }

        if (currentUser && enrichedGift.recipientId === currentUser.id) {
          void refreshWalletBalance();
          showTempNotice(
            fmt(t.live.giftReceivedNotice, {
              sender: enrichedGift.senderName,
              gift: translateGiftName(enrichedGift.giftCode, enrichedGift.giftName),
              mult: enrichedGift.giftCount && enrichedGift.giftCount > 1 ? ` ×${enrichedGift.giftCount}` : '',
              coins: formatNumber(enrichedGift.coinValue),
            })
          );
        }

        setActiveStream((prev) => {
          if (!prev) return prev;
          const nextPk = gift.pkState !== undefined ? gift.pkState : prev.pkState;
          const totalCoins =
            typeof gift.totalGiftsCoins === 'number'
              ? gift.totalGiftsCoins
              : prev.totalGiftsCoins + gift.coinValue;
          const giftsCount =
            typeof gift.giftsCount === 'number'
              ? gift.giftsCount
              : (prev.giftsCount || 0) + (gift.giftCount || 1);
          const nextGuests =
            gift.recipientId && gift.recipientId !== prev.hostId
              ? prev.guests.map((g) => {
                  if (g.id !== gift.recipientId) return g;
                  const nextStars =
                    typeof gift.guestStarsCount === 'number'
                      ? gift.guestStarsCount
                      : (g.starsCount || 0) + gift.coinValue;
                  return { ...g, starsCount: nextStars };
                })
              : prev.guests;
          return {
            ...prev,
            guests: nextGuests,
            totalGiftsCoins: totalCoins,
            giftsCount,
            pkState: nextPk,
          };
        });
      },
      onLike: (data) => {
        const serverLikes = Number(data.totalLikes || 0);
        setActiveStream((prev) =>
          prev
            ? {
                ...prev,
                totalLikes: Math.max(prev.totalLikes, serverLikes + pendingTapsRef.current),
                pkState: data.pkState !== undefined ? data.pkState : prev.pkState,
              }
            : prev
        );
      },
      onViewerCount: (data) => {
        setActiveStream((prev) =>
          prev
            ? {
                ...prev,
                viewerCount: data.viewerCount,
                viewerPeak: Math.max(prev.viewerPeak || 1, data.viewerPeak || data.viewerCount),
              }
            : prev
        );
      },
      onViewerJoined: (data) => {
        const { user: joiner, viewerCount } = data;
        setJoinBanner(fmt(t.live.joinedLiveBanner, { username: joiner.username }));
        if (joinDismissTimerRef.current) window.clearTimeout(joinDismissTimerRef.current);
        joinDismissTimerRef.current = window.setTimeout(() => setJoinBanner(null), 2400);

        setActiveStream((prev) => {
          if (!prev) return prev;
          const existingViewers = prev.viewers || [prev.host];
          const nextViewers = existingViewers.some((v) => v.id === joiner.id)
            ? existingViewers
            : [...existingViewers, joiner];
          return {
            ...prev,
            viewerCount,
            viewerPeak: Math.max(prev.viewerPeak || 1, viewerCount),
            viewers: nextViewers,
          };
        });
      },
      onViewerLeft: (data) => {
        setActiveStream((prev) => {
          if (!prev) return prev;
          const nextViewers = (prev.viewers || []).filter((v) => v.id !== data.userId);
          return {
            ...prev,
            viewers: nextViewers,
            viewerCount: typeof data.viewerCount === 'number' ? data.viewerCount : prev.viewerCount,
          };
        });
      },
      onGuests: (data) => {
        const incomingGuests = (data.guests || []).map((g) => {
          if (typeof g.isFollowing === 'boolean') {
            if (g.isFollowing) followedGuestIdsRef.current.add(g.id);
            else followedGuestIdsRef.current.delete(g.id);
            return g;
          }
          return {
            ...g,
            isFollowing: followedGuestIdsRef.current.has(g.id),
          };
        });
        setActiveStream((prev) =>
          prev
            ? {
                ...prev,
                guests: incomingGuests,
                guestRequests: data.guestRequests || [],
                guestInvites: data.guestInvites ?? prev.guestInvites,
                multiGuest: data.multiGuest ?? prev.multiGuest,
                allowGuests:
                  typeof data.allowGuests === 'boolean' ? data.allowGuests : prev.allowGuests,
                hostMicMuted:
                  typeof data.hostMicMuted === 'boolean' ? data.hostMicMuted : prev.hostMicMuted,
                hostCamOff:
                  typeof data.hostCamOff === 'boolean' ? data.hostCamOff : prev.hostCamOff,
              }
            : prev
        );
        if (typeof data.allowGuests === 'boolean') setAllowGuests(data.allowGuests);
        const myId = currentUserRef.current?.id;
        if (myId && Array.isArray(data.guestInvites)) {
          const activeForMe = data.guestInvites.find(
            (inv) =>
              inv.status === 'pending' &&
              inv.targetUserId === myId &&
              Date.parse(inv.expiresAt) > Date.now()
          );
          if (activeForMe) {
            setIncomingGuestInvite((curr) => (curr?.id === activeForMe.id ? curr : activeForMe));
          }
        }
      },
      onGuestFollowed: (payload) => {
        const myId = currentUserRef.current?.id;
        if (myId && payload.followerId === myId) {
          followedGuestIdsRef.current.add(payload.targetUserId);
        }
        setActiveStream((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            guests: prev.guests.map((g) =>
              g.id === payload.targetUserId
                ? {
                    ...g,
                    followersCount: payload.followersCount,
                    followPoints: payload.followPoints,
                    isFollowing: myId && payload.followerId === myId ? true : g.isFollowing,
                  }
                : g
            ),
          };
        });
      },
      onGuestInvite: (payload) => {
        if (currentUserRef.current && payload.invite.targetUserId === currentUserRef.current.id) {
          setIncomingGuestInvite(payload.invite);
        }
      },
      onGuestInviteResolved: (payload) => {
        setIncomingGuestInvite((curr) => (curr && curr.id === payload.inviteId ? null : curr));
        const myId = currentUserRef.current?.id;
        if (myId && payload.targetUserId !== myId) {
          if (payload.status === 'declined') {
            showTempNotice(`@${payload.targetUsername} menolak undangan panggung.`);
          } else if (payload.status === 'expired') {
            showTempNotice(`Undangan ke @${payload.targetUsername} kedaluwarsa (30 detik).`);
          }
        }
      },
      onRtcSignal: (signal) => {
        rtcSignalHandlerRef.current(signal);
      },
      onPk: (data) => {
        setActiveStream((prev) => {
          if (!prev) return prev;
          const nextWins =
            typeof data.hostPkWins === 'number'
              ? data.hostPkWins
              : typeof data.pkState?.hostWins === 'number'
              ? data.pkState.hostWins
              : prev.host.pkWins;
          return {
            ...prev,
            pkState: data.pkState || null,
            host: typeof nextWins === 'number' ? { ...prev.host, pkWins: nextWins } : prev.host,
          };
        });
      },
      onSettings: (data) => {
        setActiveStream((prev) =>
          prev
            ? {
                ...prev,
                filterPreset: data.filterPreset || prev.filterPreset,
                effectPreset: data.effectPreset || prev.effectPreset,
                virtualBg: data.virtualBg || prev.virtualBg,
                beautyEnabled:
                  typeof data.beautyEnabled === 'boolean' ? data.beautyEnabled : prev.beautyEnabled,
                allowComments:
                  typeof data.allowComments === 'boolean' ? data.allowComments : prev.allowComments,
                allowGuests: typeof data.allowGuests === 'boolean' ? data.allowGuests : prev.allowGuests,
                privacy: data.privacy || prev.privacy,
              }
            : prev
        );
        if (typeof data.filterPreset === 'string') setFilterPreset(data.filterPreset);
        if (typeof data.effectPreset === 'string') setEffectPreset(data.effectPreset);
        if (typeof data.virtualBg === 'string') setVirtualBg(data.virtualBg);
        if (typeof data.beautyEnabled === 'boolean') setBeautyEnabled(data.beautyEnabled);
        if (typeof data.allowComments === 'boolean') setAllowComments(data.allowComments);
        if (typeof data.allowGuests === 'boolean') setAllowGuests(data.allowGuests);
      },
      onModeration: (data) => {
        const blockedIds = data.blockedUserIds || [];
        if (currentUser && blockedIds.includes(currentUser.id)) {
          jivlawSocket.leaveLiveRoom(activeStreamId);
          setIncomingGuestInvite(null);
          setTargetInviteSlotIndex(null);
          setActiveStream(null);
          showTempNotice(t.live.kickedNotice);
          return;
        }
        setActiveStream((prev) =>
          prev
            ? {
                ...prev,
                blockedUserIds: blockedIds,
                guests: data.guests || prev.guests,
                viewerCount: Number(data.viewerCount ?? prev.viewerCount),
              }
            : prev
        );
      },
      onEnded: () => {
        setActiveChest(null);
        setStageChest(null);
        setShowChestStageModal(false);
        setShowStarRecipientsPopup(false);
        setChestConfigMode(null);
        setIncomingGuestInvite(null);
        setTargetInviteSlotIndex(null);
        setActiveStream(null);
        showTempNotice(t.live.hostEndedNotice);
      },
      onChestCreated: (payload) => {
        applyServerNow(payload.serverNow);
        const created = payload.chest;
        const myId = currentUserRef.current?.id;
        const joined = myId ? created.participantIds.includes(myId) : Boolean(created.hasJoined);
        const myTaps = myId
          ? created.participants?.find((p) => p.userId === myId)?.tapCount || 0
          : 0;
        const hydrated: TreasureChestRecord = {
          ...created,
          hasJoined: joined,
          myTapCount: myTaps,
        };
        setMyChestTapCount(myTaps);
        setActiveChest(hydrated);
        setStageChest(hydrated);
        setShowStarRecipientsPopup(false);
        upsertChestHistoryItem(hydrated);
      },
      onChestUpdated: (payload) => {
        applyServerNow(payload.serverNow);
        const updated = payload.chest;
        const myId = currentUserRef.current?.id;
        const myParticipant = myId
          ? updated.participants?.find((p) => p.userId === myId)
          : undefined;
        const serverMyTaps = myParticipant ? myParticipant.tapCount || 0 : undefined;
        if (typeof serverMyTaps === 'number') {
          setMyChestTapCount((prev) =>
            pendingChestTapsRef.current.chestId === updated.id &&
            (pendingChestTapsRef.current.count > 0 || pendingChestTapsRef.current.inFlight)
              ? Math.max(prev, serverMyTaps)
              : serverMyTaps
          );
        }
        setActiveChest((prev) =>
          prev && prev.id === updated.id
            ? {
                ...updated,
                hasJoined:
                  Boolean(prev.hasJoined) ||
                  Boolean(updated.hasJoined) ||
                  Boolean(myId && updated.participantIds.includes(myId)),
                myTapCount:
                  typeof serverMyTaps === 'number' ? serverMyTaps : prev.myTapCount,
              }
            : prev
        );
        setStageChest((prev) => {
          if (prev && prev.id === updated.id) {
            const resolvedMyWin =
              updated.myWin ||
              prev.myWin ||
              (myId ? updated.winners.find((w) => w.userId === myId) || null : null);
            return {
              ...updated,
              hasJoined:
                Boolean(prev.hasJoined) ||
                Boolean(updated.hasJoined) ||
                Boolean(myId && updated.participantIds.includes(myId)),
              myTapCount:
                typeof serverMyTaps === 'number' ? serverMyTaps : prev.myTapCount,
              myWin: resolvedMyWin,
            };
          }
          if (
            !prev &&
            updated.status === 'opened' &&
            typeof updated.remainingStars === 'number' &&
            updated.remainingStars > 0
          ) {
            return {
              ...updated,
              hasJoined: Boolean(myId && updated.participantIds.includes(myId)),
              myTapCount: typeof serverMyTaps === 'number' ? serverMyTaps : 0,
              myWin: myId ? updated.winners.find((w) => w.userId === myId) || null : null,
            };
          }
          return prev;
        });
        upsertChestHistoryItem(updated);
      },
      onChestCancelled: (payload) => {
        applyServerNow(payload.serverNow);
        const cancelled = payload.chest;
        setActiveChest((prev) => (prev && prev.id === cancelled.id ? null : prev));
        setStageChest((prev) => (prev && prev.id === cancelled.id ? null : prev));
        setShowStarRecipientsPopup(false);
        setMyChestTapCount(0);
        upsertChestHistoryItem(cancelled);
        if (currentUserRef.current && cancelled.creatorId === currentUserRef.current.id) {
          void refreshWalletBalance();
          showTempNotice('Peti Hadiah dibatalkan & STAR dikembalikan ke saldo.');
        }
      },
      onChestOpened: (payload) => {
        applyServerNow(payload.serverNow);
        const opened = payload.chest;
        const myId = currentUserRef.current?.id;
        const myWin = myId ? opened.winners.find((w) => w.userId === myId) || null : null;
        const enrichedOpened: TreasureChestRecord = {
          ...opened,
          myWin: opened.myWin || myWin,
        };
        setActiveChest((prev) => (prev && prev.id === enrichedOpened.id ? null : prev));
        setStageChest(enrichedOpened);
        upsertChestHistoryItem(enrichedOpened);
        if (!openedChestBurstIdsRef.current.has(enrichedOpened.id)) {
          openedChestBurstIdsRef.current.add(enrichedOpened.id);
          triggerChestOpeningBurst();
        }
        setShowChestStageModal(true);
        setShowStarRecipientsPopup(true);

        if (myWin) {
          void refreshWalletBalance();
          showTempNotice(
            `Selamat! Anda mendapatkan ${myWin.starsWon.toLocaleString('id-ID')} STAR dari Peti Hadiah Jivlo.`
          );
        } else if (myId && enrichedOpened.creatorId === myId) {
          void refreshWalletBalance();
        }
        void fetchTreasureChestsForStream(activeStreamId);
      },
    });

    const unsubSupa = subscribeSupabaseLiveRoom(activeStreamId, (stats) => {
      setActiveStream((prev) =>
        prev
          ? {
              ...prev,
              viewerCount: stats.viewerCount ?? prev.viewerCount,
              totalLikes:
                stats.totalLikes !== undefined ? Math.max(prev.totalLikes, stats.totalLikes) : prev.totalLikes,
              totalGiftsCoins:
                stats.totalGiftsCoins !== undefined
                  ? Math.max(prev.totalGiftsCoins, stats.totalGiftsCoins)
                  : prev.totalGiftsCoins,
            }
          : prev
      );
    });

    return () => {
      unsubWs();
      unsubSupa();
      jivlawSocket.leaveLiveRoom(activeStreamId);
    };
  }, [activeStreamId, currentUser?.id]);

  // Recording Helper (captures MediaStream with hardware-accelerated codec priority)
  const startLiveRecording = (stream: MediaStream) => {
    if (typeof MediaRecorder === 'undefined') return;
    try {
      recordedChunksRef.current = [];
      const options = getBestRecorderOptions(streamFpsRef.current);
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch {
        recorder = new MediaRecorder(stream);
      }
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };
      recorder.start(1000);
      mediaRecorderRef.current = recorder;
    } catch {
      // Recorder unsupported cleanly skipped
    }
  };

  const finalizeLiveRecording = async (): Promise<string | null> => {
    const rec = mediaRecorderRef.current;
    if (!rec) return null;
    return new Promise((resolve) => {
      if (rec.state === 'inactive') {
        mediaRecorderRef.current = null;
        if (recordedChunksRef.current.length === 0) return resolve(null);
        const blob = new Blob(recordedChunksRef.current, { type: rec.mimeType || 'video/webm' });
        recordedChunksRef.current = [];
        return resolve(URL.createObjectURL(blob));
      }
      rec.onstop = () => {
        mediaRecorderRef.current = null;
        if (recordedChunksRef.current.length === 0) return resolve(null);
        const blob = new Blob(recordedChunksRef.current, { type: rec.mimeType || 'video/webm' });
        recordedChunksRef.current = [];
        resolve(URL.createObjectURL(blob));
      };
      try {
        rec.stop();
      } catch {
        mediaRecorderRef.current = null;
        resolve(null);
      }
    });
  };

  const handleToggleMic = () => {
    const nextMuted = !micMuted;
    const audioTrack = streamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !nextMuted;
    }
    setMicMuted(nextMuted);
    if (activeStream && currentUser?.id === activeStream.hostId) {
      setActiveStream((prev) => (prev ? { ...prev, hostMicMuted: nextMuted } : prev));
      void apiFetch(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: 'media_state', micMuted: nextMuted }),
      }).catch(() => undefined);
    }
  };

  const handleToggleHostCam = () => {
    if (cameraPermissionState === 'denied' || !streamRef.current) {
      void startCamera(facingMode);
      return;
    }
    const nextCamOff = !hostCamOff;
    streamRef.current.getVideoTracks().forEach((track) => {
      track.enabled = !nextCamOff;
    });
    setHostCamOff(nextCamOff);
    if (activeStream && currentUser?.id === activeStream.hostId) {
      setActiveStream((prev) => (prev ? { ...prev, hostCamOff: nextCamOff } : prev));
      void apiFetch(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: 'media_state', camOff: nextCamOff }),
      }).catch(() => undefined);
    }
  };

  const handleFlipCamera = () => {
    flipCamera();
  };

  const handleViewportFullscreen = () => {
    if (!attemptedFullscreenRef.current && !document.fullscreenElement) {
      attemptedFullscreenRef.current = true;
      void enterImmersiveFullscreen();
    }
  };

  const hasLiveCameraAndMic = (mediaStream: MediaStream | null | undefined): boolean => {
    if (!mediaStream) return false;
    const hasLiveVideo = mediaStream.getVideoTracks().some((track) => track.readyState === 'live');
    const hasLiveAudio = mediaStream.getAudioTracks().some((track) => track.readyState === 'live');
    return hasLiveVideo && hasLiveAudio;
  };

  const handleStartLive = async () => {
    unlockGiftAudio();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (isStartingLive) return;
    setIsStartingLive(true);
    try {
      let activeMediaStream = streamRef.current;
      if (!hasLiveCameraAndMic(activeMediaStream)) {
        const opened = await startCamera(facingMode);
        activeMediaStream = opened?.stream ?? streamRef.current;
      }

      if (!hasLiveCameraAndMic(activeMediaStream)) {
        showTempNotice(
          cameraError ||
            translateError('Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.')
        );
        return;
      }

      if (recordedLiveUrl) {
        URL.revokeObjectURL(recordedLiveUrl);
        setRecordedLiveUrl(null);
      }
      if (recordLiveEnabled && activeMediaStream) {
        startLiveRecording(activeMediaStream);
      }
      const res = await apiFetch<{ stream: LiveStreamRoom }>('/api/live/start', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim() || fmt(t.live.defaultBroadcastTitle, { name: currentUser.displayName }),
          category: activeCategory,
          coverUrl: selectedCoverUrl,
          privacy,
          allowComments,
          allowGuests,
          multiGuestEnabled: multiGuestPrepEnabled,
          multiGuestBoxCount: multiGuestPrepBoxCount,
          filterPreset,
          effectPreset,
          virtualBg,
          beautyEnabled,
        }),
      });
      setHostCamOff(false);
      setActiveStream(res.stream);
      setComments(res.stream.comments || []);
      setShowPrepRoomsSheet(false);
      closeAllSheets();
      jivlawSocket.joinLiveRoom(res.stream.id);
      void refreshWalletBalance();

      // Sync non-blocking to Supabase live_streams when configured
      void syncLiveRoomToSupabase({
        id: res.stream.id,
        host_id: res.stream.hostId,
        title: res.stream.title,
        category: res.stream.category,
        cover_url: res.stream.coverUrl,
        privacy: res.stream.privacy,
        allow_comments: res.stream.allowComments,
        allow_guests: res.stream.allowGuests,
        filter_preset: res.stream.filterPreset,
        effect_preset: res.stream.effectPreset,
        virtual_bg: res.stream.virtualBg,
        beauty_enabled: res.stream.beautyEnabled,
        status: 'active',
        viewer_count: res.stream.viewerCount,
        viewer_peak: 1,
        total_likes: 0,
        total_gifts_coins: 0,
        gifts_count: 0,
      });
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    } finally {
      setIsStartingLive(false);
    }
  };

  const handleJoinAsViewer = (stream: LiveStreamRoom) => {
    unlockGiftAudio();
    stopCamera();
    setHostCamOff(false);
    setActiveStream(stream);
    setComments(stream.comments || []);
    setActiveChest(stream.activeTreasureChest || null);
    setStageChest(stream.activeTreasureChest || null);
    setShowPrepRoomsSheet(false);
    closeAllSheets();
    jivlawSocket.joinLiveRoom(stream.id);
    void refreshWalletBalance();
  };

  const flushTapLikes = async (streamId: string, hostId?: string, streamTitle?: string) => {
    const count = pendingTapsRef.current;
    const capturedRoundId = pendingTapPkRoundIdRef.current;
    if (count <= 0) return;
    pendingTapsRef.current = 0;

    let remaining = count;
    let latestServerLikes: number | null = null;
    while (remaining > 0) {
      const batch = Math.min(100, remaining);
      remaining -= batch;
      const tapRequestId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `tap-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        const res = await apiFetch<{ totalLikes: number; pkState?: LivePkState | null }>(
          `/api/live/${streamId}/like`,
          {
            method: 'POST',
            body: JSON.stringify({
              count: batch,
              pkRoundId: capturedRoundId || undefined,
              requestId: tapRequestId,
            }),
          }
        );
        latestServerLikes = res.totalLikes;
        setActiveStream((prev) =>
          prev
            ? {
                ...prev,
                totalLikes: Math.max(prev.totalLikes, res.totalLikes + pendingTapsRef.current),
                pkState: res.pkState !== undefined ? res.pkState : prev.pkState,
              }
            : prev
        );
      } catch {
        // Keep optimistic UI smooth
      }
    }

    if (latestServerLikes !== null && hostId && streamTitle) {
      void syncLiveRoomToSupabase({
        id: streamId,
        host_id: hostId,
        title: streamTitle,
        total_likes: latestServerLikes,
      });
    }
  };

  const handleEndLive = async () => {
    if (!activeStream) return;
    const endedStream = activeStream;
    const amHost = Boolean(currentUser?.id === endedStream.hostId);

    if (tapFlushTimerRef.current) {
      window.clearTimeout(tapFlushTimerRef.current);
      tapFlushTimerRef.current = null;
    }
    if (pendingTapsRef.current > 0) {
      await flushTapLikes(endedStream.id);
    }

    const savedUrl = amHost ? await finalizeLiveRecording() : null;
    if (savedUrl) {
      setRecordedLiveUrl(savedUrl);
    }

    stopCamera();
    jivlawSocket.leaveLiveRoom(endedStream.id);

    if (amHost) {
      try {
        const res = await apiFetch<{ summary: LiveSummary }>(`/api/live/${endedStream.id}/end`, {
          method: 'POST',
        });
        setSummary(res.summary);
        void syncLiveRoomToSupabase({
          id: endedStream.id,
          host_id: endedStream.hostId,
          title: endedStream.title,
          status: 'ended',
          viewer_peak: res.summary.viewerPeak,
          total_likes: res.summary.totalLikes,
          total_gifts_coins: res.summary.totalGiftsCoins,
          gifts_count: res.summary.giftsCount,
          ended_at: new Date().toISOString(),
        });
      } catch {
        setSummary({
          id: endedStream.id,
          title: endedStream.title,
          category: endedStream.category || activeCategory,
          durationSeconds: Math.max(1, liveDurationSec),
          viewerPeak: Math.max(endedStream.viewerPeak || 1, endedStream.viewerCount),
          totalLikes: endedStream.totalLikes,
          totalGiftsCoins: endedStream.totalGiftsCoins,
          giftsCount: endedStream.giftsCount || 0,
          commentsCount: comments.length,
        });
      }
      if (amHost) {
        void refreshWalletBalance();
      }
    }
    setActiveChest(null);
    setStageChest(null);
    setShowChestStageModal(false);
    setShowStarRecipientsPopup(false);
    setChestConfigMode(null);
    setIncomingGuestInvite(null);
    setTargetInviteSlotIndex(null);
    setHostCamOff(false);
    setActiveStream(null);
    loadRooms();
  };

  const handleSyncRoomSettings = async (patch: {
    filterPreset?: string;
    effectPreset?: string;
    virtualBg?: string;
    beautyEnabled?: boolean;
    allowComments?: boolean;
    allowGuests?: boolean;
    privacy?: 'public' | 'followers' | 'private';
  }) => {
    if (patch.filterPreset !== undefined) setFilterPreset(patch.filterPreset);
    if (patch.effectPreset !== undefined) setEffectPreset(patch.effectPreset);
    if (patch.virtualBg !== undefined) setVirtualBg(patch.virtualBg);
    if (patch.beautyEnabled !== undefined) setBeautyEnabled(patch.beautyEnabled);
    if (patch.allowComments !== undefined) setAllowComments(patch.allowComments);
    if (patch.allowGuests !== undefined) setAllowGuests(patch.allowGuests);
    if (patch.privacy !== undefined) setPrivacy(patch.privacy);

    if (!activeStream || currentUser?.id !== activeStream.hostId) return;
    try {
      await apiFetch(`/api/live/${activeStream.id}/settings`, {
        method: 'POST',
        body: JSON.stringify(patch),
      });
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleFollowHost = async () => {
    if (!activeStream || followPending) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (currentUser.id === activeStream.hostId) return;
    setFollowPending(true);
    try {
      const res = await apiFetch<{ isFollowing: boolean }>(
        `/api/profiles/${encodeURIComponent(activeStream.hostId)}/follow`,
        {
          method: 'POST',
        }
      );
      setIsFollowingHost(res.isFollowing);
      setActiveStream((prev) =>
        prev && prev.hostId === activeStream.hostId
          ? { ...prev, host: { ...prev.host, isFollowing: res.isFollowing } }
          : prev
      );
      setStreams((prev) =>
        prev.map((s) =>
          s.hostId === activeStream.hostId
            ? { ...s, host: { ...s.host, isFollowing: res.isFollowing } }
            : s
        )
      );
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    } finally {
      setFollowPending(false);
    }
  };

  const submitFanClubPayment = async (mode: 'join' | 'upgrade', level: FanClubLevel) => {
    if (!activeStream || fanClubPending) return;
    if (!currentUser) {
      setShowFanClubSheet(false);
      onRequireAuth();
      return;
    }
    if (currentUser.id === activeStream.hostId) {
      setShowFanClubSheet(false);
      return;
    }

    setFanClubPending(true);
    setFanClubError(null);
    setFanClubInsufficientStars(null);
    deferOwnFanClubCommentRef.current = true;
    const requestId = `fc-${mode}-${level}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      const res = await apiFetch<{
        hostId: string;
        isFanClubMember: boolean;
        fanClubMembersCount: number;
        membership: FanClubMembershipRecord;
        coinsBalance: number;
        comment?: LiveCommentItem | null;
      }>(`/api/profiles/${encodeURIComponent(activeStream.hostId)}/fan-club/${mode}`, {
        method: 'POST',
        body: JSON.stringify({
          level,
          streamId: activeStream.id,
          requestId,
        }),
      });

      const memberStatus = Boolean(res.isFanClubMember);
      const nextCount = Number(res.fanClubMembersCount ?? 0);
      setIsFanClubMember(memberStatus);
      setMyFanClubMembership(res.membership || null);
      setFanClubMembersCount(nextCount);

      if (typeof res.coinsBalance === 'number') {
        setWalletCoinsBalance(res.coinsBalance);
        onWalletBalanceUpdated?.(res.coinsBalance);
      } else {
        void refreshWalletBalance();
      }

      setActiveStream((prev) =>
        prev && prev.hostId === activeStream.hostId
          ? {
              ...prev,
              host: {
                ...prev.host,
                isFanClubMember: memberStatus,
                fanClubMembersCount: nextCount,
                myFanClubMembership: res.membership || null,
              },
            }
          : prev
      );
      setStreams((prev) =>
        prev.map((s) =>
          s.hostId === activeStream.hostId
            ? {
                ...s,
                host: {
                  ...s.host,
                  isFanClubMember: memberStatus,
                  fanClubMembersCount: nextCount,
                  myFanClubMembership: res.membership || null,
                },
              }
            : s
        )
      );

      if (
        res.comment &&
        !pendingFanClubCommentsRef.current.some((c) => c.id === res.comment!.id)
      ) {
        pendingFanClubCommentsRef.current.push(res.comment);
      }

      setShowFanClubSheet(false);

      const userDisplay = resolveSenderNickname(
        currentUser.displayName,
        currentUser.username,
        'Anda'
      );
      setFanClubCelebration({
        id: `fc-cel-${Date.now()}-${res.membership.memberNumber}`,
        userName: userDisplay,
        userAvatar: resolveRealAvatarUrl(currentUser.avatarUrl) || '/icon.svg',
        level: res.membership.level,
        memberNumber: res.membership.memberNumber,
      });
    } catch (err) {
      deferOwnFanClubCommentRef.current = false;
      pendingFanClubCommentsRef.current = [];
      const apiErr = err as ApiError;
      if (apiErr.code === 'INSUFFICIENT_BALANCE') {
        if (typeof apiErr.coinsBalance === 'number') {
          setWalletCoinsBalance(apiErr.coinsBalance);
          onWalletBalanceUpdated?.(apiErr.coinsBalance);
        }
        setFanClubInsufficientStars(apiErr.required ?? null);
        setFanClubError(
          apiErr.message || 'Saldo Star tidak mencukupi. Silakan isi ulang Star terlebih dahulu.'
        );
      } else {
        setFanClubError(translateError(apiErr.message));
      }
    } finally {
      setFanClubPending(false);
    }
  };

  const handleFanClubCelebrationComplete = useCallback((celebrationId: string) => {
    setFanClubCelebration((curr) => (curr && curr.id === celebrationId ? null : curr));
    deferOwnFanClubCommentRef.current = false;
    const buffered = pendingFanClubCommentsRef.current;
    pendingFanClubCommentsRef.current = [];
    if (buffered.length > 0) {
      setComments((prev) => {
        const seen = new Set(prev.map((c) => c.id));
        const next = [...prev];
        for (const item of buffered) {
          if (!seen.has(item.id)) {
            seen.add(item.id);
            next.push(item);
          }
        }
        return next.slice(-120);
      });
    }
  }, []);

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!activeStream || !commentText.trim()) return;
    try {
      const res = await apiFetch<{ comment: LiveCommentItem }>(`/api/live/${activeStream.id}/comment`, {
        method: 'POST',
        body: JSON.stringify({ content: commentText.trim(), replyToUsername: replyToUser }),
      });
      setCommentText('');
      setReplyToUser(null);
      if (res.comment) {
        const enrichedComment: LiveCommentItem = {
          ...res.comment,
          displayName:
            res.comment.displayName ||
            resolveSenderNickname(currentUser.displayName, currentUser.username, 'Penonton'),
          avatarUrl: res.comment.avatarUrl || currentUser.avatarUrl || '',
        };
        setComments((prev) =>
          prev.some((c) => c.id === enrichedComment.id)
            ? prev
            : [...prev.slice(-120), enrichedComment]
        );
        void syncLiveCommentToSupabase({
          id: res.comment.id,
          stream_id: activeStream.id,
          user_id: currentUser.id,
          reply_to_username: res.comment.replyToUsername,
          content: res.comment.content,
        });
      }
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const measureTopBarBoundary = useCallback((): number => {
    const stage = liveStageRef.current;
    const topBar = topBarRef.current;
    if (!stage || !topBar) return magicTapTopBoundaryPx;
    const stageRect = stage.getBoundingClientRect();
    const topBarBottom = topBar.getBoundingClientRect().bottom - stageRect.top;
    const nextBoundary = Math.max(96, Math.round(topBarBottom + 10));
    setMagicTapTopBoundaryPx((prev) => (Math.abs(prev - nextBoundary) >= 2 ? nextBoundary : prev));
    return nextBoundary;
  }, [magicTapTopBoundaryPx]);

  const emitSingleMagicLexSprite = (clientX: number, clientY: number, showFlash: boolean) => {
    const stage = liveStageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const topBoundaryPx = measureTopBarBoundary();

    const tapX = Math.max(36, Math.min(rect.width - 54, clientX - rect.left));
    const maxLocalY = Math.max(120, Math.round(rect.height - topBoundaryPx - 88));
    const minLocalY = Math.min(maxLocalY, 92);
    const rawLocalY = Math.round(clientY - rect.top - topBoundaryPx);
    const localY = Math.max(minLocalY, Math.min(maxLocalY, rawLocalY));

    if (showFlash) {
      const flashId = ++magicLexIdSeqRef.current;
      setTapFlashes((prev) => [...prev.slice(-4), { id: flashId, x: tapX, y: localY }]);
      const flashTimer = window.setTimeout(() => {
        magicLexTimersRef.current.delete(flashTimer);
        setTapFlashes((prev) => prev.filter((item) => item.id !== flashId));
      }, 470);
      magicLexTimersRef.current.add(flashTimer);
    }

    // Strict orderly rotation across the 5 Magic Lex Aurora shapes
    const archetypes: MagicLexSpriteKind[] = ['star', 'love', 'flame', 'diamond', 'butterfly'];
    const seqIdx = tapArchetypeIdxRef.current;
    tapArchetypeIdxRef.current = (seqIdx + 1) % archetypes.length;
    const kind = archetypes[seqIdx];

    // Smooth, steady upward floating capped strictly below Top Bar buttons (no jumping)
    const swayDir = seqIdx % 2 === 0 ? 1 : -1;
    const maxSafeRise = Math.max(68, localY - 16);
    const risePx = Math.min(maxSafeRise, 300);
    const durationMs = Math.max(1650, Math.min(2650, Math.round((risePx / 115) * 1000)));
    const sprite: MagicLexTapParticle = {
      id: ++magicLexIdSeqRef.current,
      kind,
      x: tapX,
      y: localY,
      sizePx: 30,
      risePx,
      swayMidPx: swayDir * 5,
      swayEndPx: swayDir * 2,
      rotStartDeg: swayDir * -3,
      rotEndDeg: swayDir * 3,
      durationMs,
    };

    const cleanupTimer = window.setTimeout(() => {
      magicLexTimersRef.current.delete(cleanupTimer);
      setMagicLexParticles((prev) => prev.filter((item) => item.id !== sprite.id));
    }, durationMs + 80);
    magicLexTimersRef.current.add(cleanupTimer);

    // Keep generous ordered queue so active rising sprites finish fading out smoothly without mid-flight cutoffs
    setMagicLexParticles((prev) => [...prev.slice(-21), sprite]);
  };

  const scheduleNextQueuedTap = () => {
    if (tapQueueTimerRef.current !== null || tapAnimQueueRef.current.length === 0) return;
    tapQueueTimerRef.current = window.setTimeout(() => {
      tapQueueTimerRef.current = null;
      const nextTap = tapAnimQueueRef.current.shift();
      if (nextTap) {
        lastTapEmitAtRef.current = performance.now();
        emitSingleMagicLexSprite(nextTap.x, nextTap.y, false);
      }
      if (tapAnimQueueRef.current.length > 0) {
        scheduleNextQueuedTap();
      }
    }, 135);
  };

  const spawnMagicLexBurst = (clientX: number, clientY: number) => {
    const now = performance.now();
    if (now - lastTapEmitAtRef.current >= 135 && tapAnimQueueRef.current.length === 0) {
      lastTapEmitAtRef.current = now;
      emitSingleMagicLexSprite(clientX, clientY, true);
      return;
    }
    // Queue rapid taps in strict FIFO order so animations float up evenly and sequentially
    if (tapAnimQueueRef.current.length < 16) {
      tapAnimQueueRef.current.push({ x: clientX, y: clientY });
      scheduleNextQueuedTap();
    }
  };

  const triggerCrystalTapRelease = useCallback(() => {
    const finalCount = tapSessionCountRef.current;
    // Never explode below 100 taps, never auto-trigger while finger is pressing, max 1 explosion per session
    if (finalCount < 100 || tapStreakReleasedRef.current) return;
    if (activePointersRef.current.size > 0) return;

    tapStreakReleasedRef.current = true;
    setTapStreakReleased(true);
    setReleasedTapCount(finalCount);
    setTapReleaseAnimSeq((n) => n + 1);

    const burstId = ++crystalBurstSeqRef.current;
    activeReleaseBurstIdRef.current = burstId;
    const { x, y } = lastTapCoordsRef.current;
    setCrystalStarBursts([{ id: burstId, x, y, tapCount: finalCount }]);

    // Fallback safety reset only if canvas cannot finish naturally (cleared immediately by onBurstFinished)
    if (tapReleaseFadeTimerRef.current !== null) {
      window.clearTimeout(tapReleaseFadeTimerRef.current);
    }
    tapReleaseFadeTimerRef.current = window.setTimeout(() => {
      tapReleaseFadeTimerRef.current = null;
      if (
        activeReleaseBurstIdRef.current === burstId &&
        activePointersRef.current.size === 0 &&
        tapStreakReleasedRef.current
      ) {
        activeReleaseBurstIdRef.current = null;
        tapSessionCountRef.current = 0;
        tapStreakReleasedRef.current = false;
        setTapSessionCount(0);
        setTapStreakReleased(false);
        setReleasedTapCount(null);
      }
    }, 4500);
  }, []);

  const scheduleTapReleaseConfirmation = useCallback(() => {
    if (activePointersRef.current.size > 0) return;
    if (tapSessionCountRef.current < 100 || tapStreakReleasedRef.current) return;

    if (tapReleaseSettleTimerRef.current !== null) {
      window.clearTimeout(tapReleaseSettleTimerRef.current);
    }
    // Brief 250ms (200-300ms) confirmation delay after finger release before triggering explosion
    tapReleaseSettleTimerRef.current = window.setTimeout(() => {
      tapReleaseSettleTimerRef.current = null;
      triggerCrystalTapRelease();
    }, 250);
  }, [triggerCrystalTapRelease]);

  const handleCrystalBurstFinished = useCallback((burstId: number) => {
    setCrystalStarBursts((prev) => prev.filter((item) => item.id !== burstId));
    if (activeReleaseBurstIdRef.current !== burstId) return;

    if (tapReleaseFadeTimerRef.current !== null) {
      window.clearTimeout(tapReleaseFadeTimerRef.current);
      tapReleaseFadeTimerRef.current = null;
    }
    activeReleaseBurstIdRef.current = null;

    if (activePointersRef.current.size === 0 && tapStreakReleasedRef.current) {
      tapSessionCountRef.current = 0;
      tapStreakReleasedRef.current = false;
      setTapSessionCount(0);
      setTapStreakReleased(false);
      setReleasedTapCount(null);
    }
  }, []);

  useEffect(() => {
    if (!activeStreamId) return;
    const handleWindowBlur = () => {
      if (activePointersRef.current.size === 0) return;
      activePointersRef.current.clear();
      scheduleTapReleaseConfirmation();
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => window.removeEventListener('blur', handleWindowBlur);
  }, [activeStreamId, scheduleTapReleaseConfirmation]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    unlockGiftAudio();
    if (!activeStream) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (activePointersRef.current.has(e.pointerId)) return;
    const targetEl =
      e.target instanceof Element ? e.target : (e.target as Node | null)?.parentElement;
    if (targetEl?.closest('button, input, form, a, [data-no-tap]')) {
      return;
    }

    if (
      showGifts ||
      showViewersSheet ||
      showGuestsSheet ||
      showPkSheet ||
      showEffectsSheet ||
      showMoreMenu ||
      showDiscoverRooms
    ) {
      closeAllSheets();
      return;
    }

    if (activePointersRef.current.size >= 2) return;

    if (tapReleaseSettleTimerRef.current !== null) {
      window.clearTimeout(tapReleaseSettleTimerRef.current);
      tapReleaseSettleTimerRef.current = null;
    }
    if (tapReleaseFadeTimerRef.current !== null) {
      window.clearTimeout(tapReleaseFadeTimerRef.current);
      tapReleaseFadeTimerRef.current = null;
    }

    // Start a fresh tap session if the previous >=100 explosion was already triggered
    if (tapStreakReleasedRef.current) {
      activeReleaseBurstIdRef.current = null;
      tapSessionCountRef.current = 0;
      tapStreakReleasedRef.current = false;
      setTapSessionCount(0);
      setTapStreakReleased(false);
      setReleasedTapCount(null);
    }

    activePointersRef.current.add(e.pointerId);
    lastPointerDownAtRef.current = performance.now();
    lastTapCoordsRef.current = { x: e.clientX, y: e.clientY };

    const nextSessionCount = tapSessionCountRef.current + 1;
    tapSessionCountRef.current = nextSessionCount;
    setTapSessionCount(nextSessionCount);

    // Subtle single-tap feedback only — crystal explosion never auto-triggers at 100, only after release
    spawnMagicLexBurst(e.clientX, e.clientY);

    const currentPkRoundId = activeStream.pkState?.active
      ? activeStream.pkState.roundId || activeStream.pkState.sessionId || null
      : null;
    if (
      pendingTapsRef.current > 0 &&
      pendingTapPkRoundIdRef.current !== currentPkRoundId
    ) {
      pendingTapsRef.current = 0;
    }
    pendingTapPkRoundIdRef.current = currentPkRoundId;

    setActiveStream((prev) => (prev ? { ...prev, totalLikes: prev.totalLikes + 1 } : prev));
    pendingTapsRef.current += 1;

    const { id: streamId, hostId, title: streamTitle } = activeStream;
    if (tapFlushTimerRef.current) window.clearTimeout(tapFlushTimerRef.current);
    tapFlushTimerRef.current = window.setTimeout(() => {
      void flushTapLikes(streamId, hostId, streamTitle);
    }, 180);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.delete(e.pointerId);
    lastTapCoordsRef.current = { x: e.clientX, y: e.clientY };
    scheduleTapReleaseConfirmation();
  };

  const handleStagePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.delete(e.pointerId);
    scheduleTapReleaseConfirmation();
  };

  type UnifiedCatalogGift = {
    key: string;
    catalogGift: MagicLexGiftDefinition;
    starGift?: StarGiftItem;
    displayName: string;
    unitCoins: number;
  };

  const unifiedCatalogGifts = useMemo<UnifiedCatalogGift[]>(() => {
    const byName = new Map<string, StarGiftItem>();
    for (const sg of starGifts) {
      byName.set(sg.nama.trim().toLowerCase(), sg);
    }

    const items: UnifiedCatalogGift[] = MAGIC_LEX_GIFTS.filter(
      (g) => Boolean(g.imageUrl && g.imageUrl.trim())
    ).map((g) => {
      const matchedStar = byName.get(g.name.trim().toLowerCase());
      if (matchedStar) {
        byName.delete(g.name.trim().toLowerCase());
      }
      const validStarGift =
        matchedStar && Number(matchedStar.harga_coin) !== g.coins
          ? undefined
          : matchedStar;
      return {
        key: g.code,
        catalogGift: g,
        starGift: validStarGift,
        displayName: g.name,
        unitCoins: Math.max(1, g.coins),
      };
    });

    return items;
  }, [starGifts]);

  const activeGiftCategories = useMemo(() => {
    return GIFT_CATEGORIES.filter((cat) =>
      unifiedCatalogGifts.some((item) => item.catalogGift.category === cat)
    );
  }, [unifiedCatalogGifts]);

  const quickStarGiftItem = useMemo<UnifiedCatalogGift>(() => {
    return (
      unifiedCatalogGifts.find((item) => item.key === lastSelectedGiftKey) ||
      unifiedCatalogGifts.find((item) => item.catalogGift.code === 'crystal_star') ||
      unifiedCatalogGifts.find((item) => item.unitCoins === 1) ||
      unifiedCatalogGifts[0]
    );
  }, [lastSelectedGiftKey, unifiedCatalogGifts]);

  useEffect(() => {
    walletBalanceRef.current = walletCoinsBalance;
  }, [walletCoinsBalance]);

  useEffect(() => {
    simBalanceRef.current = simCoinsBalance;
  }, [simCoinsBalance]);

  useEffect(() => {
    activeStreamRef.current = activeStream;
  }, [activeStream]);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    isTestingModeRef.current = isTestingMode;
  }, [isTestingMode]);

  useEffect(() => {
    quickStarGiftItemRef.current = quickStarGiftItem;
  }, [quickStarGiftItem]);

  useEffect(() => {
    giftTargetRecipientIdRef.current = giftTargetRecipientId;
  }, [giftTargetRecipientId]);

  useEffect(() => {
    if (!activeStream) {
      setGiftTargetRecipientId(null);
      followedGuestIdsRef.current.clear();
      return;
    }
    for (const g of activeStream.guests) {
      if (g.isFollowing) {
        followedGuestIdsRef.current.add(g.id);
      }
    }
    if (
      giftTargetRecipientId &&
      giftTargetRecipientId !== activeStream.hostId &&
      !activeStream.guests.some((g) => g.id === giftTargetRecipientId)
    ) {
      setGiftTargetRecipientId(null);
    }
  }, [activeStream, giftTargetRecipientId]);

  const syncPendingGiftCoinsDeduction = () => {
    const queuedCoins = quickGiftTapQueueRef.current.reduce(
      (sum, entry) => sum + Math.max(1, entry.item.unitCoins) * Math.max(1, entry.qty),
      0
    );
    setPendingGiftCoinsDeduction(queuedCoins + quickGiftInFlightCoinsRef.current);
  };

  const processQuickGiftQueue = async () => {
    if (quickGiftWorkerRunningRef.current) return;
    quickGiftWorkerRunningRef.current = true;
    try {
      while (quickGiftTapQueueRef.current.length > 0) {
        const nextTap = quickGiftTapQueueRef.current[0];
        const stream = activeStreamRef.current;
        const user = currentUserRef.current;
        const targetItem = nextTap?.item || quickStarGiftItemRef.current;
        if (!nextTap || !stream || !user || !targetItem || isTestingModeRef.current) {
          quickGiftTapQueueRef.current = [];
          pendingOptimisticComboAcksRef.current.clear();
          syncPendingGiftCoinsDeduction();
          break;
        }

        const unitCoins = Math.max(1, targetItem.unitCoins);
        const qty = Math.max(1, nextTap.qty || 1);
        const tapCost = unitCoins * qty;
        if (walletBalanceRef.current !== null && walletBalanceRef.current < tapCost) {
          quickGiftTapQueueRef.current = [];
          pendingOptimisticComboAcksRef.current.clear();
          syncPendingGiftCoinsDeduction();
          showTempNotice('Saldo Star tidak cukup, Top Up terlebih dahulu.');
          break;
        }

        quickGiftTapQueueRef.current.shift();
        quickGiftInFlightCoinsRef.current += tapCost;
        syncPendingGiftCoinsDeduction();
        const targetGift = targetItem.catalogGift;
        try {
          const res = await apiFetch<{
            gift: LiveGiftEvent;
            giftComment?: LiveCommentItem;
            coinsBalance: number;
            totalGiftsCoins?: number;
            giftsCount?: number;
            pkState?: LivePkState | null;
          }>(`/api/live/${stream.id}/gift`, {
            method: 'POST',
            body: JSON.stringify({
              giftCode: targetGift.code,
              starGiftId: targetItem.starGift ? targetItem.starGift.id : undefined,
              count: qty,
              requestId: nextTap.requestId,
              pkRoundId: nextTap.pkRoundId || undefined,
              recipientUserId: nextTap.recipientUserId || undefined,
            }),
          });

          if (typeof res.coinsBalance === 'number') {
            walletBalanceRef.current = res.coinsBalance;
            setWalletCoinsBalance(res.coinsBalance);
            onWalletBalanceUpdated?.(res.coinsBalance);
          }

          if (res.pkState !== undefined || (res.gift && typeof res.gift.guestStarsCount === 'number')) {
            const serverPk = res.pkState;
            const returnedGift = res.gift;
            setActiveStream((prev) => {
              if (!prev || prev.id !== stream.id) return prev;
              const updatedGuests =
                returnedGift &&
                returnedGift.recipientId &&
                returnedGift.recipientId !== prev.hostId &&
                typeof returnedGift.guestStarsCount === 'number'
                  ? prev.guests.map((g) =>
                      g.id === returnedGift.recipientId
                        ? { ...g, starsCount: returnedGift.guestStarsCount }
                        : g
                    )
                  : prev.guests;
              return {
                ...prev,
                guests: updatedGuests,
                pkState: serverPk !== undefined ? serverPk : prev.pkState,
              };
            });
          }

          if (res.giftComment) {
            const incomingComment = res.giftComment;
            setComments((prev) =>
              prev.some((c) => c.id === incomingComment.id)
                ? prev
                : [...prev.slice(-119), incomingComment]
            );
          }

          if (res.gift) {
            const enrichedResGift: LiveGiftEvent = {
              ...res.gift,
              senderName: resolveSenderNickname(
                res.gift.senderName,
                res.gift.senderUsername || user.username,
                user.displayName
              ),
              senderUsername: resolveSenderUsername(
                res.gift.senderUsername || user.username,
                user.displayName
              ),
              senderAvatar:
                resolveRealAvatarUrl(res.gift.senderAvatar) ||
                resolveRealAvatarUrl(user.avatarUrl),
              giftImageUrl: res.gift.giftImageUrl || targetGift.imageUrl,
            };
            if (!seenGiftIdsRef.current.has(enrichedResGift.id)) {
              seenGiftIdsRef.current.add(enrichedResGift.id);
              if (seenGiftIdsRef.current.size > 1000) {
                const oldest = seenGiftIdsRef.current.values().next().value;
                if (oldest) seenGiftIdsRef.current.delete(oldest);
              }
              const ackKey = nextTap.comboKey || buildGiftComboKey(user.id, targetGift.code);
              const pendingAcks = pendingOptimisticComboAcksRef.current.get(ackKey) || 0;
              if (pendingAcks > 0) {
                if (pendingAcks <= 1) {
                  pendingOptimisticComboAcksRef.current.delete(ackKey);
                } else {
                  pendingOptimisticComboAcksRef.current.set(ackKey, pendingAcks - 1);
                }
              } else {
                enqueueGiftAnimation(enrichedResGift);
              }
            }
            void syncLiveGiftToSupabase({
              id: res.gift.id,
              request_id: nextTap.requestId,
              stream_id: stream.id,
              sender_id: user.id,
              recipient_id: res.gift.recipientId || stream.hostId,
              gift_code: res.gift.giftCode,
              gift_name: res.gift.giftName,
              unit_coins: res.gift.unitCoins || unitCoins,
              coin_value: res.gift.coinValue,
              gift_count: qty,
              category: res.gift.category || targetGift.category,
              tier: res.gift.tier || getGiftTierInfo(unitCoins).tier,
            });
            void syncLiveRoomToSupabase({
              id: stream.id,
              host_id: stream.hostId,
              title: stream.title,
              total_gifts_coins:
                res.totalGiftsCoins ?? stream.totalGiftsCoins + res.gift.coinValue,
              gifts_count: res.giftsCount ?? (stream.giftsCount || 0) + qty,
            });
          }
        } catch (err) {
          quickGiftTapQueueRef.current = [];
          pendingOptimisticComboAcksRef.current.clear();
          const failedOptId = `opt-${nextTap.requestId}`;
          const matchingSlide = slideNotificationsRef.current.find((g) => g.id === failedOptId);
          if (matchingSlide) {
            const nextSlideList: LiveGiftEvent[] = [];
            for (const item of slideNotificationsRef.current) {
              if (item.id !== failedOptId) {
                nextSlideList.push(item);
              } else {
                const currentCount = item.comboCount ?? item.giftCount ?? 1;
                if (currentCount > 1) {
                  nextSlideList.push({
                    ...item,
                    comboCount: currentCount - 1,
                    giftCount: currentCount - 1,
                  });
                } else if (item.comboInstanceId) {
                  clearSlideTimersForInstance(item.comboInstanceId);
                }
              }
            }
            slideNotificationsRef.current = nextSlideList;
            setSlideGiftNotifications(nextSlideList);
          }
          giftQueueRef.current = giftQueueRef.current.filter((g) => g.id !== failedOptId);
          setGiftQueueDepth(giftQueueRef.current.length);
          if (activeGiftRef.current?.id === failedOptId) {
            if (giftDismissTimerRef.current) {
              window.clearTimeout(giftDismissTimerRef.current);
              giftDismissTimerRef.current = null;
            }
            if (giftExitTimerRef.current) {
              window.clearTimeout(giftExitTimerRef.current);
              giftExitTimerRef.current = null;
            }
            activeGiftRef.current = null;
            const next = giftQueueRef.current.shift() || null;
            setGiftQueueDepth(giftQueueRef.current.length);
            if (next) {
              playNextGiftFromQueue(next);
            } else {
              setActiveGiftBanner(null);
            }
          }
          if (
            err instanceof ApiError &&
            (err.status === 402 || err.code === 'INSUFFICIENT_BALANCE')
          ) {
            if (typeof (err as ApiError & { coinsBalance?: number }).coinsBalance === 'number') {
              const latestBal = Math.max(0, Number((err as ApiError & { coinsBalance?: number }).coinsBalance));
              walletBalanceRef.current = latestBal;
              setWalletCoinsBalance(latestBal);
              onWalletBalanceUpdated?.(latestBal);
            }
            showTempNotice('Saldo Star tidak cukup, Top Up terlebih dahulu.');
          } else {
            showTempNotice(translateError((err as Error).message));
          }
          void refreshWalletBalance();
          break;
        } finally {
          quickGiftInFlightCoinsRef.current = Math.max(
            0,
            quickGiftInFlightCoinsRef.current - tapCost
          );
          syncPendingGiftCoinsDeduction();
        }
      }
    } finally {
      quickGiftWorkerRunningRef.current = false;
      if (quickGiftTapQueueRef.current.length > 0) {
        void processQuickGiftQueue();
      }
    }
  };

  /**
   * Reusable Fast Tap Combo Dispatcher for ALL combo-enabled gifts
   * (Quick Gift 1 Star, Crystal Strawberry, and future combo gifts).
   * - Updates visual combo counter (×1 -> ×2 -> ×100) + Rapid Pulse immediately per tap
   * - Sends 1 individual transaction per tap without batching or blocking subsequent taps
   */
  const resolveSafeGiftRecipientId = useCallback(
    (stream: LiveStreamRoom | null | undefined, user: UserProfile | null | undefined, explicitId?: string | null) => {
      if (!stream) return undefined;
      const candidateId = explicitId || giftTargetRecipientIdRef.current || stream.hostId;
      if (user && candidateId === user.id) {
        if (stream.hostId !== user.id) return stream.hostId;
        const otherGuest = stream.guests.find((g) => g.id !== user.id);
        return otherGuest?.id;
      }
      if (candidateId === stream.hostId) return stream.hostId;
      if (stream.guests.some((g) => g.id === candidateId)) return candidateId;
      return stream.hostId;
    },
    []
  );

  const handleComboGiftTap = (
    targetItem: UnifiedCatalogGift,
    qty = 1,
    explicitRecipientId?: string | null
  ) => {
    unlockGiftAudio();
    const targetGift = targetItem.catalogGift;
    const unitCoins = Math.max(1, targetItem.unitCoins);
    const safeQty = Math.max(1, Math.floor(qty));
    const tapCost = unitCoins * safeQty;
    const stream = activeStreamRef.current || activeStream;
    const user = currentUserRef.current || currentUser;
    const resolvedRecipientId = resolveSafeGiftRecipientId(stream, user, explicitRecipientId);
    const targetedGuest =
      stream && resolvedRecipientId && resolvedRecipientId !== stream.hostId
        ? stream.guests.find((g) => g.id === resolvedRecipientId) || null
        : null;
    const isStreamHost = Boolean(user && stream && user.id === stream.hostId);
    const useSimulationMode =
      isTestingModeRef.current || !stream || (isStreamHost && !targetedGuest);

    // 1. Simulation Mode: 1 tap = 1 individual transaction + instant in-place combo update
    if (useSimulationMode) {
      if (simBalanceRef.current < tapCost) {
        showTempNotice('Saldo Star simulasi tidak cukup.');
        return;
      }
      const nextSimBalance = Math.max(0, simBalanceRef.current - tapCost);
      simBalanceRef.current = nextSimBalance;
      setSimCoinsBalance(nextSimBalance);

      const senderName = resolveSenderNickname(
        user?.displayName,
        user?.username,
        'Admin Tester'
      );
      const senderAvatar = resolveRealAvatarUrl(user?.avatarUrl);
      const recipientName = resolveSenderNickname(
        targetedGuest ? targetedGuest.displayName || targetedGuest.username : stream?.host.displayName,
        targetedGuest ? targetedGuest.username : stream?.host.username,
        'Host LIVE'
      );
      const nowIso = new Date().toISOString();
      const senderId = user?.id || 'sim-tester';
      const giftEvent: LiveGiftEvent = {
        id: `sim-cgift-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        streamId: stream?.id || 'live-preview',
        senderId,
        senderName,
        senderUsername: resolveSenderUsername(user?.username, senderName),
        senderAvatar,
        recipientId: resolvedRecipientId || stream?.hostId || 'host-preview',
        recipientName,
        giftCode: targetGift.code,
        giftName: targetItem.displayName,
        giftImageUrl: targetGift.imageUrl,
        unitCoins,
        coinValue: tapCost,
        giftCount: safeQty,
        comboKey: buildGiftComboKey(senderId, targetGift.code),
        category: targetGift.category,
        tier: getGiftTierInfo(unitCoins).tier,
        isMagicLexSpecial: Boolean(targetGift.isMagicLexSpecial),
        isSimulation: true,
        createdAt: nowIso,
      };

      setSimTransactions((prev) => [
        {
          id: `sim-tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type: 'gift_sent',
          amountCoins: -tapCost,
          description: `[TEST MODE] ${safeQty}x ${targetItem.displayName} → ${recipientName}`,
          giftCode: targetGift.code,
          giftName: targetItem.displayName,
          status: 'completed',
          createdAt: nowIso,
        },
        ...prev.slice(0, 199),
      ]);

      if (stream) {
        setActiveStream((prev) =>
          prev
            ? {
                ...prev,
                totalGiftsCoins: prev.totalGiftsCoins + tapCost,
                giftsCount: (prev.giftsCount || 0) + safeQty,
                guests: targetedGuest
                  ? prev.guests.map((g) =>
                      g.id === targetedGuest.id
                        ? { ...g, starsCount: (g.starsCount || 0) + tapCost }
                        : g
                    )
                  : prev.guests,
              }
            : prev
        );
      }
      const simGiftComment: LiveCommentItem = {
        id: `sim-gift-comment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        streamId: stream?.id || 'live-preview',
        userId: senderId,
        username: user?.username || senderName,
        displayName: senderName,
        avatarUrl: senderAvatar || '',
        replyToUsername: null,
        commentType: 'gift',
        content: formatGiftActivityComment(
          senderName,
          targetItem.displayName,
          safeQty,
          tapCost
        ),
        createdAt: nowIso,
      };
      setComments((prev) => [...prev.slice(-119), simGiftComment]);

      enqueueGiftAnimation(giftEvent);
      return;
    }

    // 2. Real Wallet Mode: immediate optimistic combo feedback + serial FIFO per-tap transaction
    if (!user) {
      onRequireAuth();
      return;
    }
    const queuedCoins = quickGiftTapQueueRef.current.reduce(
      (sum, entry) => sum + Math.max(1, entry.item.unitCoins) * Math.max(1, entry.qty),
      0
    );
    const reservedCost = queuedCoins + quickGiftInFlightCoinsRef.current + tapCost;
    if (walletBalanceRef.current !== null && walletBalanceRef.current < reservedCost) {
      showTempNotice('Saldo Star tidak cukup, Top Up terlebih dahulu.');
      return;
    }

    const requestId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `cgift-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const comboKey = buildGiftComboKey(user.id, targetGift.code);
    const activePkRoundId =
      !targetedGuest && stream.pkState?.active
        ? stream.pkState.roundId || stream.pkState.sessionId || null
        : null;

    quickGiftTapQueueRef.current.push({
      requestId,
      qty: safeQty,
      comboKey,
      pkRoundId: activePkRoundId,
      recipientUserId: resolvedRecipientId,
      item: targetItem,
    });
    syncPendingGiftCoinsDeduction();
    pendingOptimisticComboAcksRef.current.set(
      comboKey,
      (pendingOptimisticComboAcksRef.current.get(comboKey) || 0) + 1
    );

    const recipientLabelName = targetedGuest
      ? resolveSenderNickname(targetedGuest.displayName, targetedGuest.username, 'Tamu')
      : resolveSenderNickname(stream.host.displayName, stream.host.username, 'Host LIVE');

    const optimisticGiftEvent: LiveGiftEvent = {
      id: `opt-${requestId}`,
      streamId: stream.id,
      senderId: user.id,
      senderName: resolveSenderNickname(user.displayName, user.username, 'Pengirim'),
      senderUsername: resolveSenderUsername(user.username, user.displayName),
      senderAvatar: resolveRealAvatarUrl(user.avatarUrl),
      recipientId: resolvedRecipientId || stream.hostId,
      recipientName: recipientLabelName,
      giftCode: targetGift.code,
      giftName: targetItem.displayName,
      giftImageUrl: targetGift.imageUrl,
      unitCoins,
      coinValue: tapCost,
      giftCount: safeQty,
      comboKey,
      category: targetGift.category,
      tier: getGiftTierInfo(unitCoins).tier,
      isMagicLexSpecial: Boolean(targetGift.isMagicLexSpecial),
      createdAt: new Date().toISOString(),
    };

    enqueueGiftAnimation(optimisticGiftEvent);
    void processQuickGiftQueue();
  };

  const handleQuickStarGiftTap = (explicitRecipientId?: string | null) => {
    const targetItem = quickStarGiftItemRef.current || quickStarGiftItem;
    handleComboGiftTap(targetItem, 1, explicitRecipientId);
  };

  const handleDirectGiftTap = (
    item: UnifiedCatalogGift,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (giftDrawerPhase === 'closing') return;

    // Prevent accidental double-dispatch from a single tap without blocking fast human multi-taps
    const now = performance.now();
    const eventTimeStamp = typeof e.timeStamp === 'number' ? e.timeStamp : 0;
    const prevTap = lastGiftTapEventRef.current;
    if (
      (eventTimeStamp > 0 && prevTap.timeStamp === eventTimeStamp) ||
      (prevTap.code === item.key && now - prevTap.at < 70)
    ) {
      return;
    }
    lastGiftTapEventRef.current = { timeStamp: eventTimeStamp, code: item.key, at: now };

    const stream = activeStreamRef.current || activeStream;
    const user = currentUserRef.current || currentUser;
    const isStreamHost = Boolean(user && stream && user.id === stream.hostId);

    // Official Jivlo Treasure Chest: never auto-send 1-tap; open configuration & STAR confirmation modal
    if (item.catalogGift.code === JIVLO_TREASURE_CHEST_CODE) {
      closeGiftDrawer();
      const useChestSim = isTestingModeRef.current || !stream;
      if (!useChestSim && !user) {
        onRequireAuth();
        return;
      }
      setChestConfigMode(isStreamHost ? 'host' : 'viewer_gift');
      return;
    }

    const resolvedRecipientId = resolveSafeGiftRecipientId(stream, user, giftTargetRecipientIdRef.current);
    const targetedGuest =
      stream && resolvedRecipientId && resolvedRecipientId !== stream.hostId
        ? stream.guests.find((g) => g.id === resolvedRecipientId) || null
        : null;
    const useSimulationMode =
      isTestingModeRef.current || !stream || (isStreamHost && !targetedGuest);

    if (!useSimulationMode && !user) {
      closeGiftDrawer();
      onRequireAuth();
      return;
    }

    const tapCost = Math.max(1, item.unitCoins);
    if (useSimulationMode) {
      if (simBalanceRef.current < tapCost) {
        markGiftDrawerActivity();
        showTempNotice('Saldo Star tidak cukup.');
        return;
      }
    } else {
      const queuedCoins = quickGiftTapQueueRef.current.reduce(
        (sum, entry) => sum + Math.max(1, entry.item.unitCoins) * Math.max(1, entry.qty),
        0
      );
      const reservedCoins = queuedCoins + quickGiftInFlightCoinsRef.current + tapCost;
      if (walletBalanceRef.current !== null && walletBalanceRef.current < reservedCoins) {
        markGiftDrawerActivity();
        showTempNotice('Saldo Star tidak cukup, Top Up terlebih dahulu.');
        return;
      }
    }

    // Persist last selected gift so Hadiah Cepat sends it immediately next time
    setLastSelectedGiftKey(item.key);
    try {
      window.localStorage.setItem('jivlo_last_selected_gift_key_v1', item.key);
    } catch {
      // Ignore storage failures
    }

    // Cancel pending auto-close timer and arm/reset fresh 1-second timer only when a gift actually sends
    markGiftInteraction();
    if (item.catalogGift.code === 'crystal_palace') {
      preloadCrystalPalaceStage();
    }

    if (lastTappedGiftTimerRef.current !== null) {
      window.clearTimeout(lastTappedGiftTimerRef.current);
      lastTappedGiftTimerRef.current = null;
    }
    setLastTappedGiftCode(item.key);
    lastTappedGiftTimerRef.current = window.setTimeout(() => {
      lastTappedGiftTimerRef.current = null;
      setLastTappedGiftCode((curr) => (curr === item.key ? null : curr));
    }, 180);

    handleComboGiftTap(item, 1, resolvedRecipientId);
  };

  // Jivlo Treasure Chest (Peti Hadiah STAR) Handlers — Real Server & Simulation Mode
  const isChestSimulationMode = Boolean(isTestingMode || !activeStream);

  const handleCreateTreasureChest = async (payload: {
    designId: TreasureChestDesignId;
    budgetStars: number;
    maxRecipients: number;
    durationMinutes: 1 | 2 | 3 | 4 | 5;
  }): Promise<boolean> => {
    if (chestSubmitting) return false;
    setChestSubmitting(true);
    try {
      if (isChestSimulationMode) {
        if (simBalanceRef.current < payload.budgetStars) {
          showTempNotice('Saldo STAR simulasi tidak mencukupi.');
          return false;
        }
        const nowIso = new Date().toISOString();
        const endsIso = new Date(Date.now() + payload.durationMinutes * 60_000).toISOString();
        const creatorId = currentUser?.id || 'sim-host';
        const creatorName = currentUser?.displayName || 'Kreator Jivlo';
        const creatorUsername = currentUser?.username || 'jivlo.live';
        const creatorAvatar = currentUser?.avatarUrl || '/icon.svg';
        const chestId = `sim-chest-${Date.now()}`;

        setSimCoinsBalance((c) => Math.max(0, c - payload.budgetStars));
        setSimTransactions((prev) => [
          {
            id: `sim-tx-chest-${Date.now()}`,
            type: 'gift_sent',
            amountCoins: -payload.budgetStars,
            description: `Mengirim Peti Hadiah Jivlo (${payload.budgetStars.toLocaleString('id-ID')} STAR) · TEST MODE`,
            giftCode: JIVLO_TREASURE_CHEST_CODE,
            giftName: 'Jivlo Treasure Chest',
            status: 'completed',
            createdAt: nowIso,
          },
          ...prev,
        ]);

        const demoParticipants: TreasureChestParticipant[] = [
          {
            userId: 'sim-p-1',
            username: 'aria.lestari',
            displayName: 'Aria Lestari',
            avatarUrl: '/assets/aistudio/IMG-20261115-WA3380_5292ee42.jpg',
            joinedAt: nowIso,
            tapCount: 12,
            lastTapAt: nowIso,
          },
          {
            userId: 'sim-p-2',
            username: 'kael.pratama',
            displayName: 'Kael Pratama',
            avatarUrl: '/icon.svg',
            joinedAt: nowIso,
            tapCount: 7,
            lastTapAt: nowIso,
          },
          {
            userId: 'sim-p-3',
            username: 'nadia.sky',
            displayName: 'Nadia Sky',
            avatarUrl: '/icon.svg',
            joinedAt: nowIso,
            tapCount: 3,
            lastTapAt: nowIso,
          },
        ];
        simChestParticipantsRef.current = demoParticipants;
        setMyChestTapCount(0);

        const simChest: TreasureChestRecord = {
          id: chestId,
          streamId: activeStream?.id || 'sim-live-room',
          creatorId,
          creatorName,
          creatorUsername,
          creatorAvatar,
          source: chestConfigMode === 'host' ? 'host' : 'viewer_gift',
          designId: payload.designId,
          budgetStars: payload.budgetStars,
          totalDistributedStars: 0,
          remainingStars: payload.budgetStars,
          maxRecipients: payload.maxRecipients,
          durationMinutes: payload.durationMinutes,
          status: 'active',
          startsAt: nowIso,
          endsAt: endsIso,
          participantsCount: demoParticipants.length,
          participantIds: demoParticipants.map((p) => p.userId),
          participants: demoParticipants.map((p) => ({
            userId: p.userId,
            username: p.username,
            displayName: p.displayName,
            avatarUrl: p.avatarUrl,
            joinedAt: p.joinedAt,
          })),
          hasJoined: false,
          winners: [],
        };

        setActiveChest(simChest);
        setStageChest(simChest);
        setShowStarRecipientsPopup(false);
        upsertChestHistoryItem(simChest);
        setChestAuditLogs((prev) => [
          {
            id: `audit-create-${Date.now()}`,
            chestId,
            streamId: simChest.streamId,
            action: 'created_locked',
            actorId: creatorId,
            amountStars: payload.budgetStars,
            details: `Simulasi mengunci ${payload.budgetStars.toLocaleString('id-ID')} STAR (${payload.durationMinutes} menit).`,
            createdAt: nowIso,
          },
          ...prev,
        ]);
        setChestConfigMode(null);
        setShowChestStageModal(true);
        showTempNotice(
          `Peti Hadiah (${payload.budgetStars.toLocaleString('id-ID')} STAR) aktif di LIVE!`
        );
        return true;
      }

      if (!currentUser) {
        setChestConfigMode(null);
        onRequireAuth();
        return false;
      }
      if (!activeStream) return false;

      const requestId = `chest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const res = await apiFetch<{
        chest: TreasureChestRecord;
        coinsBalance: number;
        serverNow: string;
      }>(`/api/live/${activeStream.id}/treasure-chests`, {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          source: chestConfigMode === 'host' ? 'host' : 'viewer_gift',
          requestId,
        }),
      });
      applyServerNow(res.serverNow);
      if (typeof res.coinsBalance === 'number') {
        walletBalanceRef.current = res.coinsBalance;
        setWalletCoinsBalance(res.coinsBalance);
        onWalletBalanceUpdated?.(res.coinsBalance);
      }
      setActiveChest(res.chest);
      setStageChest(res.chest);
      setShowStarRecipientsPopup(false);
      upsertChestHistoryItem(res.chest);
      setChestConfigMode(null);
      setShowChestStageModal(true);
      void fetchTreasureChestsForStream(activeStream.id);
      showTempNotice(
        `Peti Hadiah Jivlo (${res.chest.budgetStars.toLocaleString('id-ID')} STAR) berhasil dikirim!`
      );
      return true;
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'INSUFFICIENT_BALANCE' && onOpenTopUp) {
        showTempNotice('Saldo STAR tidak cukup, Top Up terlebih dahulu.');
      } else {
        showTempNotice(translateError(apiErr.message));
      }
      return false;
    } finally {
      setChestSubmitting(false);
    }
  };

  const handleJoinTreasureChest = async (chestId: string) => {
    if (chestJoining) return;
    setChestJoining(true);
    try {
      if (chestId.startsWith('sim-chest-') || isChestSimulationMode) {
        const myId = currentUser?.id || 'sim-viewer-self';
        const myUsername = currentUser?.username || 'anda.live';
        const myName = currentUser?.displayName || 'Anda';
        const myAvatar = currentUser?.avatarUrl || '/icon.svg';
        if (!simChestParticipantsRef.current.some((p) => p.userId === myId)) {
          simChestParticipantsRef.current = [
            ...simChestParticipantsRef.current,
            {
              userId: myId,
              username: myUsername,
              displayName: myName,
              avatarUrl: myAvatar,
              joinedAt: new Date().toISOString(),
              tapCount: 0,
            },
          ];
        }
        const neutralParticipants = [...simChestParticipantsRef.current]
          .map((p) => ({
            userId: p.userId,
            username: p.username,
            displayName: p.displayName,
            avatarUrl: p.avatarUrl,
            joinedAt: p.joinedAt,
          }))
          .sort((a, b) => a.userId.localeCompare(b.userId));
        setActiveChest((prev) =>
          prev && prev.id === chestId
            ? {
                ...prev,
                hasJoined: true,
                participantsCount: neutralParticipants.length,
                participants: neutralParticipants,
              }
            : prev
        );
        setStageChest((prev) =>
          prev && prev.id === chestId
            ? {
                ...prev,
                hasJoined: true,
                participantsCount: neutralParticipants.length,
                participants: neutralParticipants,
              }
            : prev
        );
        showTempNotice('Anda terdaftar di undian Peti Hadiah STAR!');
        return;
      }

      if (!currentUser) {
        setShowChestStageModal(false);
        onRequireAuth();
        return;
      }
      if (!activeStream) return;

      const res = await apiFetch<{
        chest: TreasureChestRecord;
        serverNow: string;
        alreadyJoined: boolean;
      }>(`/api/live/${activeStream.id}/treasure-chests/${chestId}/join`, {
        method: 'POST',
      });
      applyServerNow(res.serverNow);
      setActiveChest(res.chest);
      setStageChest(res.chest);
      upsertChestHistoryItem(res.chest);
      showTempNotice(
        res.alreadyJoined
          ? 'Anda sudah terdaftar di Peti Hadiah ini.'
          : 'Berhasil ikut! Ketuk angka timer hingga 00:00 untuk menang STAR.'
      );
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    } finally {
      setChestJoining(false);
    }
  };

  const flushChestTapQueue = useCallback(async () => {
    const queue = pendingChestTapsRef.current;
    if (queue.inFlight || queue.count <= 0 || !queue.chestId || !queue.streamId) return;

    const batchCount = Math.min(3, queue.count);
    queue.count -= batchCount;
    queue.inFlight = true;
    const requestId = `ctap_${Date.now()}_${++chestTapSeqRef.current}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    try {
      const res = await apiFetch<{
        chest: TreasureChestRecord;
        acceptedTaps: number;
        deduplicated?: boolean;
        serverNow: string;
      }>(`/api/live/${queue.streamId}/treasure-chests/${queue.chestId}/tap`, {
        method: 'POST',
        body: JSON.stringify({
          requestId,
          count: batchCount,
        }),
      });
      applyServerNow(res.serverNow);
      setActiveChest((prev) => (prev && prev.id === res.chest.id ? res.chest : prev));
      setStageChest((prev) => (prev && prev.id === res.chest.id ? res.chest : prev));
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 429) {
        // Server rate limit reached: drop excess queued taps and sync with authoritative chest state
        pendingChestTapsRef.current.count = 0;
        if (queue.streamId) {
          void fetchTreasureChestsForStream(queue.streamId);
        }
      } else if (apiErr.status === 409 || apiErr.status === 403 || apiErr.status === 404) {
        pendingChestTapsRef.current.count = 0;
        setMyChestTapCount((prev) => Math.max(0, prev - batchCount));
      } else {
        setMyChestTapCount((prev) => Math.max(0, prev - batchCount));
      }
    } finally {
      pendingChestTapsRef.current.inFlight = false;
      if (pendingChestTapsRef.current.count > 0) {
        if (pendingChestTapsRef.current.timerId !== null) {
          window.clearTimeout(pendingChestTapsRef.current.timerId);
        }
        pendingChestTapsRef.current.timerId = window.setTimeout(() => {
          pendingChestTapsRef.current.timerId = null;
          void flushChestTapQueue();
        }, 70);
      }
    }
  }, [applyServerNow, fetchTreasureChestsForStream]);

  const handleTapTreasureChest = (chestId: string) => {
    const target = activeChestRef.current;
    if (!target || target.id !== chestId || target.status !== 'active') return;
    const endsAtMs = Date.parse(target.endsAt);
    if (Number.isFinite(endsAtMs) && Date.now() + serverClockOffsetMs >= endsAtMs) return;

    if (chestId.startsWith('sim-chest-') || isChestSimulationMode) {
      const nowMs = Date.now();
      const bucket = simTapBucketRef.current;
      const elapsedSec = Math.max(0, (nowMs - bucket.lastMs) / 1000);
      const nextTokens = Math.min(6, bucket.tokens + elapsedSec * 14);
      if (nextTokens < 1) {
        simTapBucketRef.current = { tokens: nextTokens, lastMs: nowMs };
        return;
      }
      simTapBucketRef.current = { tokens: nextTokens - 1, lastMs: nowMs };

      const myId = currentUser?.id || 'sim-viewer-self';
      const myUsername = currentUser?.username || 'anda.live';
      const myName = currentUser?.displayName || 'Anda';
      const myAvatar = currentUser?.avatarUrl || '/icon.svg';
      const nowIso = new Date(nowMs).toISOString();

      const nextList = [...simChestParticipantsRef.current];
      const existingIdx = nextList.findIndex((p) => p.userId === myId);
      let nextMyTaps = 1;
      if (existingIdx >= 0) {
        nextMyTaps = (nextList[existingIdx].tapCount || 0) + 1;
        nextList[existingIdx] = {
          ...nextList[existingIdx],
          tapCount: nextMyTaps,
          lastTapAt: nowIso,
        };
      } else {
        nextList.push({
          userId: myId,
          username: myUsername,
          displayName: myName,
          avatarUrl: myAvatar,
          joinedAt: nowIso,
          tapCount: 1,
          lastTapAt: nowIso,
        });
      }
      simChestParticipantsRef.current = nextList;
      const neutralParticipants = [...nextList]
        .map((p) => ({
          userId: p.userId,
          username: p.username,
          displayName: p.displayName,
          avatarUrl: p.avatarUrl,
          joinedAt: p.joinedAt,
        }))
        .sort((a, b) => a.userId.localeCompare(b.userId));
      setMyChestTapCount(nextMyTaps);
      setActiveChest((prev) =>
        prev && prev.id === chestId
          ? {
              ...prev,
              hasJoined: true,
              participantsCount: neutralParticipants.length,
              participantIds: neutralParticipants.map((p) => p.userId),
              participants: neutralParticipants,
            }
          : prev
      );
      setStageChest((prev) =>
        prev && prev.id === chestId
          ? {
              ...prev,
              hasJoined: true,
              participantsCount: neutralParticipants.length,
              participantIds: neutralParticipants.map((p) => p.userId),
              participants: neutralParticipants,
            }
          : prev
      );
      return;
    }

    if (!currentUser) {
      setShowChestStageModal(false);
      onRequireAuth();
      return;
    }
    if (!activeStream) return;
    if (target.creatorId === currentUser.id) {
      showTempNotice('Pengirim peti tidak dapat mengetuk peti miliknya sendiri.');
      return;
    }

    const queue = pendingChestTapsRef.current;
    if (queue.chestId !== chestId || queue.streamId !== activeStream.id) {
      if (queue.timerId !== null) window.clearTimeout(queue.timerId);
      queue.chestId = chestId;
      queue.streamId = activeStream.id;
      queue.count = 0;
      queue.timerId = null;
    }
    if (queue.count >= 6) return;
    queue.count += 1;
    setMyChestTapCount((prev) => prev + 1);

    if (queue.count >= 3 && !queue.inFlight) {
      if (queue.timerId !== null) {
        window.clearTimeout(queue.timerId);
        queue.timerId = null;
      }
      void flushChestTapQueue();
      return;
    }
    if (queue.timerId === null) {
      queue.timerId = window.setTimeout(() => {
        queue.timerId = null;
        void flushChestTapQueue();
      }, 85);
    }
  };

  const handleCancelTreasureChest = async (chestId: string) => {
    if (chestCancelling) return;
    setChestCancelling(true);
    try {
      if (chestId.startsWith('sim-chest-') || isChestSimulationMode) {
        const target = activeChestRef.current;
        if (target && target.id === chestId && target.status === 'active') {
          setSimCoinsBalance((c) => c + target.budgetStars);
          setSimTransactions((prev) => [
            {
              id: `sim-tx-refund-${Date.now()}`,
              type: 'refund',
              amountCoins: target.budgetStars,
              description: `Pengembalian Peti Hadiah Jivlo dibatalkan (+${target.budgetStars.toLocaleString('id-ID')} STAR) · TEST MODE`,
              giftCode: JIVLO_TREASURE_CHEST_CODE,
              giftName: 'Jivlo Treasure Chest',
              status: 'completed',
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ]);
          const cancelled: TreasureChestRecord = {
            ...target,
            status: 'cancelled',
            cancelledAt: new Date().toISOString(),
          };
          setActiveChest(null);
          setStageChest(null);
          setShowStarRecipientsPopup(false);
          setMyChestTapCount(0);
          upsertChestHistoryItem(cancelled);
          setShowChestStageModal(false);
          showTempNotice('Peti Hadiah dibatalkan & STAR simulasi dikembalikan.');
        }
        return;
      }

      if (!activeStream) return;
      const res = await apiFetch<{
        chest: TreasureChestRecord;
        coinsBalance: number;
        serverNow: string;
      }>(`/api/live/${activeStream.id}/treasure-chests/${chestId}/cancel`, {
        method: 'POST',
      });
      applyServerNow(res.serverNow);
      if (typeof res.coinsBalance === 'number') {
        walletBalanceRef.current = res.coinsBalance;
        setWalletCoinsBalance(res.coinsBalance);
        onWalletBalanceUpdated?.(res.coinsBalance);
      }
      setActiveChest(null);
      setStageChest(null);
      setShowStarRecipientsPopup(false);
      setMyChestTapCount(0);
      upsertChestHistoryItem(res.chest);
      setShowChestStageModal(false);
      void fetchTreasureChestsForStream(activeStream.id);
      showTempNotice('Peti Hadiah dibatalkan & STAR dikembalikan penuh ke saldo Anda.');
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    } finally {
      setChestCancelling(false);
    }
  };

  const handleFastForwardSimChest = (chestId: string) => {
    setActiveChest((prev) =>
      prev && prev.id === chestId && prev.status === 'active'
        ? { ...prev, endsAt: new Date(Date.now() + serverClockOffsetMs + 5200).toISOString() }
        : prev
    );
    setStageChest((prev) =>
      prev && prev.id === chestId && prev.status === 'active'
        ? { ...prev, endsAt: new Date(Date.now() + serverClockOffsetMs + 5200).toISOString() }
        : prev
    );
  };

  const handleClaimRemainingChest = async (chestId: string) => {
    if (chestClaiming) return;
    setChestClaiming(true);
    try {
      if (chestId.startsWith('sim-chest-') || isChestSimulationMode) {
        const target = stageChest;
        if (!target || target.id !== chestId || target.status !== 'opened') return;
        const remaining =
          typeof target.remainingStars === 'number'
            ? Math.max(0, target.remainingStars)
            : Math.max(0, target.budgetStars - (target.totalDistributedStars || 0));
        if (remaining <= 0) {
          showTempNotice('Semua STAR di dalam peti sudah habis.');
          return;
        }
        const myId = currentUser?.id || 'sim-viewer-self';
        const myUsername = currentUser?.username || 'anda.live';
        const myName = currentUser?.displayName || 'Anda';
        const myAvatar = currentUser?.avatarUrl || '/icon.svg';
        if (target.winners.some((w) => w.userId === myId)) {
          showTempNotice('Anda sudah menerima hadiah dari peti ini.');
          return;
        }
        const starsWon = remaining;
        const newWinner: TreasureChestWinner = {
          userId: myId,
          username: myUsername,
          displayName: myName,
          avatarUrl: myAvatar,
          starsWon,
          tapCount: Math.max(1, myChestTapCount),
          awardedAt: new Date().toISOString(),
        };
        const updatedChest: TreasureChestRecord = {
          ...target,
          winners: [...target.winners, newWinner],
          totalDistributedStars: Math.min(target.budgetStars, (target.totalDistributedStars || 0) + starsWon),
          remainingStars: 0,
          myWin: newWinner,
        };
        setSimCoinsBalance((c) => c + starsWon);
        setStageChest(updatedChest);
        upsertChestHistoryItem(updatedChest);
        setShowStarRecipientsPopup(true);
        showTempNotice(`Selamat! Anda mengambil ${starsWon.toLocaleString('id-ID')} STAR dari sisa peti.`);
        return;
      }

      if (!currentUser) {
        setShowChestStageModal(false);
        onRequireAuth();
        return;
      }
      if (!activeStream) return;

      const res = await apiFetch<{
        chest: TreasureChestRecord;
        starsWon: number;
        coinsBalance: number;
        serverNow: string;
      }>(`/api/live/${activeStream.id}/treasure-chests/${chestId}/claim`, {
        method: 'POST',
      });
      applyServerNow(res.serverNow);
      if (typeof res.coinsBalance === 'number') {
        walletBalanceRef.current = res.coinsBalance;
        setWalletCoinsBalance(res.coinsBalance);
        onWalletBalanceUpdated?.(res.coinsBalance);
      }
      setStageChest(res.chest);
      upsertChestHistoryItem(res.chest);
      setShowStarRecipientsPopup(true);
      showTempNotice(`Selamat! Anda mengambil ${res.starsWon.toLocaleString('id-ID')} STAR dari sisa peti.`);
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    } finally {
      setChestClaiming(false);
    }
  };

  const handleUnlockTreasureChest = async (chestId: string) => {
    if (chestUnlocking) return;
    setChestUnlocking(true);
    try {
      if (chestId.startsWith('sim-chest-') || isChestSimulationMode) {
        const simChest = activeChestRef.current;
        if (
          !simChest ||
          simChest.id !== chestId ||
          simChest.status !== 'active' ||
          settledSimChestIdsRef.current.has(simChest.id)
        ) {
          return;
        }
        const serverNowEst = Date.now() + serverClockOffsetMs;
        if (serverNowEst + 250 < Date.parse(simChest.endsAt)) {
          return;
        }
        settledSimChestIdsRef.current.add(simChest.id);
        const myId = currentUser?.id || 'sim-viewer-self';
        if (
          myId !== simChest.creatorId &&
          !simChestParticipantsRef.current.some((p) => p.userId === myId)
        ) {
          simChestParticipantsRef.current = [
            ...simChestParticipantsRef.current,
            {
              userId: myId,
              username: currentUser?.username || 'anda.live',
              displayName: currentUser?.displayName || 'Anda',
              avatarUrl: currentUser?.avatarUrl || '/icon.svg',
              joinedAt: new Date().toISOString(),
              tapCount: 1,
            },
          ];
        }
        const { winners, totalDistributedStars } = runSimUnevenDistribution(
          simChestParticipantsRef.current,
          simChest.budgetStars,
          simChest.maxRecipients
        );
        const myWin = winners.find((w) => w.userId === myId) || null;
        const remainingStars = Math.max(0, simChest.budgetStars - totalDistributedStars);
        if (myWin) {
          setSimCoinsBalance((c) => c + myWin.starsWon);
          showTempNotice(
            `Selamat! Anda mendapatkan ${myWin.starsWon.toLocaleString('id-ID')} STAR dari Peti Hadiah Jivlo.`
          );
        }
        const openedChest: TreasureChestRecord = {
          ...simChest,
          status: 'opened',
          openedAt: new Date().toISOString(),
          participants: [...simChestParticipantsRef.current]
            .map((p) => ({
              userId: p.userId,
              username: p.username,
              displayName: p.displayName,
              avatarUrl: p.avatarUrl,
              joinedAt: p.joinedAt,
            }))
            .sort((a, b) => a.userId.localeCompare(b.userId)),
          winners: [...winners]
            .map((w) => ({
              userId: w.userId,
              username: w.username,
              displayName: w.displayName,
              avatarUrl: w.avatarUrl,
              starsWon: w.starsWon,
              awardedAt: w.awardedAt,
            }))
            .sort((a, b) => a.userId.localeCompare(b.userId)),
          totalDistributedStars,
          remainingStars,
          myWin,
        };
        openedChestBurstIdsRef.current.add(openedChest.id);
        setActiveChest(null);
        setStageChest(openedChest);
        upsertChestHistoryItem(openedChest);
        setChestAuditLogs((prev) => [
          {
            id: `audit-${Date.now()}`,
            chestId: simChest.id,
            streamId: simChest.streamId,
            action: 'drawn_settled',
            actorId: myId,
            amountStars: totalDistributedStars,
            details: `Simulasi Peti dibuka: ${winners.length} pemenang menerima total ${totalDistributedStars.toLocaleString('id-ID')} STAR.`,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        triggerChestOpeningBurst();
        setShowChestStageModal(true);
        setShowStarRecipientsPopup(true);
        return;
      }

      if (!currentUser) {
        setShowChestStageModal(false);
        onRequireAuth();
        return;
      }
      if (!activeStream) return;

      const res = await apiFetch<{
        chest: TreasureChestRecord;
        alreadyOpened?: boolean;
        serverNow: string;
      }>(`/api/live/${activeStream.id}/treasure-chests/${chestId}/unlock`, {
        method: 'POST',
      });
      applyServerNow(res.serverNow);
      const unlocked = res.chest;
      const myWin =
        unlocked.myWin ||
        unlocked.winners?.find((w) => w.userId === currentUser.id) ||
        null;
      const hydrated: TreasureChestRecord = {
        ...unlocked,
        myWin,
      };
      if (hydrated.status === 'opened') {
        if (!openedChestBurstIdsRef.current.has(hydrated.id)) {
          openedChestBurstIdsRef.current.add(hydrated.id);
          triggerChestOpeningBurst();
        }
        setActiveChest((prev) => (prev && prev.id === hydrated.id ? null : prev));
        setStageChest(hydrated);
        upsertChestHistoryItem(hydrated);
        setShowChestStageModal(true);
        setShowStarRecipientsPopup(true);
        if (myWin) {
          void refreshWalletBalance();
          showTempNotice(
            `Selamat! Anda mendapatkan ${myWin.starsWon.toLocaleString('id-ID')} STAR dari Peti Hadiah Jivlo.`
          );
        } else if (hydrated.creatorId === currentUser.id) {
          void refreshWalletBalance();
        }
        void fetchTreasureChestsForStream(activeStream.id);
      } else {
        setStageChest(hydrated);
      }
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    } finally {
      setChestUnlocking(false);
    }
  };

  const smallChestCandidate = activeChest || stageChest;
  const smallChestRemainingStars = smallChestCandidate
    ? smallChestCandidate.status === 'cancelled'
      ? 0
      : typeof smallChestCandidate.remainingStars === 'number'
      ? Math.max(0, Math.floor(smallChestCandidate.remainingStars))
      : Math.max(
          0,
          Math.floor(smallChestCandidate.budgetStars) -
            Math.floor(smallChestCandidate.totalDistributedStars || 0)
        )
    : 0;
  const showSmallChestButton = Boolean(
    smallChestCandidate &&
      smallChestCandidate.status !== 'cancelled' &&
      (smallChestCandidate.status === 'active' ||
        smallChestCandidate.status === 'drawing' ||
        (smallChestCandidate.status === 'opened' &&
          (isChestOpeningBurst || smallChestRemainingStars > 0)))
  );

  useEffect(() => {
    if (!activeStreamId) return;
    const rafId = window.requestAnimationFrame(() => {
      measureTopBarBoundary();
    });
    const onResize = () => {
      measureTopBarBoundary();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [activeStreamId, showSmallChestButton, releasedTapCount, measureTopBarBoundary]);

  const applyGuestsSyncResponse = useCallback((res: {
    guests?: LiveStreamRoom['guests'];
    guestRequests?: LiveGuestRequest[];
    guestInvites?: LiveGuestInvite[];
    multiGuest?: LiveMultiGuestConfig;
    allowGuests?: boolean;
    hostMicMuted?: boolean;
    hostCamOff?: boolean;
  }) => {
    setActiveStream((prev) => {
      if (!prev) return prev;
      const mergedGuests = res.guests
        ? res.guests.map((g) => {
            if (typeof g.isFollowing === 'boolean') {
              if (g.isFollowing) followedGuestIdsRef.current.add(g.id);
              else followedGuestIdsRef.current.delete(g.id);
              return g;
            }
            return {
              ...g,
              isFollowing: followedGuestIdsRef.current.has(g.id),
            };
          })
        : prev.guests;
      return {
        ...prev,
        guests: mergedGuests,
        guestRequests: res.guestRequests ?? prev.guestRequests,
        guestInvites: res.guestInvites ?? prev.guestInvites,
        multiGuest: res.multiGuest ?? prev.multiGuest,
        allowGuests: typeof res.allowGuests === 'boolean' ? res.allowGuests : prev.allowGuests,
        hostMicMuted:
          typeof res.hostMicMuted === 'boolean' ? res.hostMicMuted : prev.hostMicMuted,
        hostCamOff: typeof res.hostCamOff === 'boolean' ? res.hostCamOff : prev.hostCamOff,
      };
    });
  }, []);

  const handleGuestAction = async (
    action: 'request' | 'accept' | 'reject' | 'remove' | 'invite',
    payload: { userId?: string; username?: string; slotIndex?: number } = {}
  ) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!activeStream) return;
    try {
      const effectiveSlotIndex =
        payload.slotIndex !== undefined
          ? payload.slotIndex
          : targetInviteSlotIndex !== null && targetInviteSlotIndex >= 0
          ? targetInviteSlotIndex
          : undefined;
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
        allowGuests?: boolean;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({
          action,
          ...payload,
          ...(effectiveSlotIndex !== undefined ? { slotIndex: effectiveSlotIndex } : {}),
        }),
      });
      applyGuestsSyncResponse(res);
      if (action === 'invite') {
        setInviteName('');
        setTargetInviteSlotIndex(null);
        showTempNotice(t.live.guestInvitedNotice);
      } else if (action === 'request') {
        showTempNotice(t.live.guestRequestedNotice);
      }
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleRespondGuestInvite = async (
    inviteId: string,
    decision: 'accept_invite' | 'decline_invite'
  ) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!activeStream || guestInviteActionPending) return;
    setGuestInviteActionPending(true);
    try {
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: decision, inviteId }),
      });
      applyGuestsSyncResponse(res);
      setIncomingGuestInvite(null);
      if (decision === 'accept_invite') {
        showTempNotice('Anda bergabung ke panggung Multi-Guest LIVE!');
      } else {
        showTempNotice('Undangan bergabung ditolak.');
      }
    } catch (err) {
      setIncomingGuestInvite(null);
      showTempNotice(translateError((err as Error).message));
    } finally {
      setGuestInviteActionPending(false);
    }
  };

  const handleInviteExpired = useCallback((inviteId: string) => {
    setIncomingGuestInvite((curr) => {
      if (curr && curr.id === inviteId) {
        return null;
      }
      return curr;
    });
    showTempNotice('Undangan kedaluwarsa karena tidak dijawab dalam 30 detik.');
  }, []);

  const handleCancelGuestInvite = async (inviteId: string) => {
    if (!activeStream) return;
    try {
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: 'cancel_invite', inviteId }),
      });
      applyGuestsSyncResponse(res);
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleConfigureMultiGuest = async (patch: {
    enabled?: boolean;
    boxCount?: MultiGuestBoxCount;
    layoutMode?: MultiGuestLayoutMode;
    toggleSlotLock?: number;
    forceClose?: boolean;
  }) => {
    if (!activeStream) return;
    try {
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: 'configure_stage', ...patch }),
      });
      applyGuestsSyncResponse(res);
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleFollowGuest = async (guestUserId: string) => {
    if (!activeStream) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (guestUserId === currentUser.id) return;
    try {
      const res = await apiFetch<{
        followResult?: {
          targetUserId: string;
          followersCount: number;
          followPoints: number;
          pointsAdded: number;
          isFollowing: boolean;
        };
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: 'follow_guest', userId: guestUserId }),
      });
      followedGuestIdsRef.current.add(guestUserId);
      applyGuestsSyncResponse(res);
      const guestObj = activeStream.guests.find((g) => g.id === guestUserId);
      const guestLabel = guestObj?.displayName || guestObj?.username || 'tamu';
      const pointsAdded = res.followResult?.pointsAdded ?? 0;
      if (pointsAdded > 0) {
        showTempNotice(`Berhasil mengikuti ${guestLabel} (+${pointsAdded} poin)!`);
      } else {
        showTempNotice(`Anda sudah mengikuti ${guestLabel}.`);
      }
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleHostGuestMediaControl = async (
    guestUserId: string,
    patch: { micMuted?: boolean; camOff?: boolean }
  ) => {
    if (!activeStream) return;
    try {
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: 'host_media_control', userId: guestUserId, ...patch }),
      });
      applyGuestsSyncResponse(res);
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleOpenGiftForRecipient = (recipientUserId?: string) => {
    if (!activeStream) return;
    const safeId = resolveSafeGiftRecipientId(activeStream, currentUser, recipientUserId);
    setGiftTargetRecipientId(safeId || activeStream.hostId);
    closeSecondarySheets();
    setShowPrepRoomsSheet(false);
    setShowGiftHistory(false);
    if (!showGifts) {
      toggleGiftDrawer();
    }
    preloadCrystalPalaceStage();
    void refreshWalletBalance();
  };

  const handleQuickGiftForRecipient = (recipientUserId?: string) => {
    if (!activeStream) return;
    const safeId = resolveSafeGiftRecipientId(activeStream, currentUser, recipientUserId);
    if (safeId) setGiftTargetRecipientId(safeId);
    handleQuickStarGiftTap(safeId || activeStream.hostId);
  };

  const handleMoveMultiGuestSlot = async (
    target: { slotIndex: number; participantId?: string | null },
    direction: MultiGuestMoveDirection
  ): Promise<number | void> => {
    if (!activeStream) return;
    try {
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
        activeSlotIndex?: number;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({
          action: 'move_slot',
          slotIndex: target.slotIndex,
          participantId: target.participantId || undefined,
          direction,
        }),
      });
      applyGuestsSyncResponse(res);
      return typeof res.activeSlotIndex === 'number' ? res.activeSlotIndex : undefined;
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleResizeMultiGuestSlot = async (
    target: { slotIndex: number; participantId?: string | null },
    operation: 'grow' | 'shrink' | 'focus' | 'unfocus'
  ) => {
    if (!activeStream) return;
    try {
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({
          action: 'resize_slot',
          slotIndex: target.slotIndex,
          participantId: target.participantId || undefined,
          operation,
        }),
      });
      applyGuestsSyncResponse(res);
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleResetMultiGuestLayout = async () => {
    if (!activeStream) return;
    try {
      const res = await apiFetch<{
        guests?: LiveStreamRoom['guests'];
        guestRequests?: LiveGuestRequest[];
        guestInvites?: LiveGuestInvite[];
        multiGuest?: LiveMultiGuestConfig;
      }>(`/api/live/${activeStream.id}/guest`, {
        method: 'POST',
        body: JSON.stringify({ action: 'reset_layout' }),
      });
      applyGuestsSyncResponse(res);
      showTempNotice('Layout panggung berhasil direset ke posisi awal.');
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handleModerateUser = async (userId: string, action: 'block' | 'unblock') => {
    if (!activeStream) return;
    try {
      await apiFetch(`/api/live/${activeStream.id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({ userId, action }),
      });
      showTempNotice(action === 'block' ? t.live.userBlockedNotice : t.live.userUnblockedNotice);
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    }
  };

  const handlePkAction = async (
    action: 'start' | 'next_round' | 'support_opponent' | 'end' | 'clear' | 'close_series',
    extra: { opponentUsername?: string; durationSeconds?: number; points?: number } = {}
  ) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!activeStream) return;
    const isRoundLifecycleAction =
      action === 'start' ||
      action === 'next_round' ||
      action === 'clear' ||
      action === 'close_series';
    if (isRoundLifecycleAction && pkActionPendingRef.current) return;
    if (isRoundLifecycleAction) {
      pkActionPendingRef.current = true;
      setPkActionPending(true);
    }
    unlockGiftAudio();
    const activePkRoundId = activeStream.pkState?.active
      ? activeStream.pkState.roundId || activeStream.pkState.sessionId || undefined
      : undefined;
    const supportReqId =
      action === 'support_opponent' &&
      typeof crypto !== 'undefined' &&
      typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : undefined;
    try {
      const res = await apiFetch<{ pkState?: LivePkState | null; hostPkWins?: number }>(
        `/api/live/${activeStream.id}/pk`,
        {
          method: 'POST',
          body: JSON.stringify({
            action,
            pkRoundId: action === 'support_opponent' ? activePkRoundId : undefined,
            requestId: supportReqId,
            ...extra,
          }),
        }
      );
      if (action === 'start' || action === 'next_round' || action === 'clear' || action === 'close_series') {
        pendingTapsRef.current = 0;
        pendingTapPkRoundIdRef.current = null;
        pkAlarmTriggeredSessionRef.current = null;
        pkLastObservedRemainingRef.current = null;
        pkAutoEndDispatchedSessionRef.current = null;
      }
      setActiveStream((prev) => {
        if (!prev || prev.id !== activeStream.id) return prev;
        const nextWins =
          typeof res.hostPkWins === 'number'
            ? res.hostPkWins
            : typeof res.pkState?.hostWins === 'number'
            ? res.pkState.hostWins
            : prev.host.pkWins;
        return {
          ...prev,
          pkState: res.pkState !== undefined ? res.pkState : prev.pkState,
          host: typeof nextWins === 'number' ? { ...prev.host, pkWins: nextWins } : prev.host,
        };
      });
      if (action === 'start') {
        setShowPkSheet(false);
        showTempNotice(t.live.pkStartedNotice);
      } else if (action === 'next_round') {
        setShowPkSheet(false);
        const roundNum = res.pkState?.roundNumber || 2;
        showTempNotice(
          fmt(t.live.pkRoundLabel || 'Ronde {round}', { round: roundNum }) + ' dimulai!'
        );
      } else if (action === 'clear' || action === 'close_series') {
        setShowPkSheet(false);
      }
    } catch (err) {
      showTempNotice(translateError((err as Error).message));
    } finally {
      if (isRoundLifecycleAction) {
        pkActionPendingRef.current = false;
        setPkActionPending(false);
      }
    }
  };

  const handleShareLive = async () => {
    if (!activeStream) return;
    const shareUrl = `${window.location.origin}/?live=${activeStream.id}`;
    setShareCount((c) => c + 1);
    try {
      if (navigator.share) {
        await navigator.share({
          title: fmt(t.live.shareLiveTitle, { name: activeStream.host.displayName }),
          text: activeStream.title,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      showTempNotice(t.live.liveLinkCopiedNotice);
    } catch {
      // User dismissed share
    }
  };

  const handleDownloadRecording = () => {
    if (!recordedLiveUrl || !summary) return;
    const a = document.createElement('a');
    a.href = recordedLiveUrl;
    a.download = `jivlaw-live-${summary.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const liveRank = useMemo(() => {
    if (!activeStream) return 1;
    const sorted = [...streams].sort(
      (a, b) => b.totalLikes + b.viewerCount * 10 - (a.totalLikes + a.viewerCount * 10)
    );
    const idx = sorted.findIndex((s) => s.id === activeStream.id);
    return idx >= 0 ? idx + 1 : 1;
  }, [streams, activeStream]);

  const filteredGifts = useMemo(() => {
    if (giftCategoryFilter === 'Semua') return unifiedCatalogGifts;
    return unifiedCatalogGifts.filter((item) => item.catalogGift.category === giftCategoryFilter);
  }, [giftCategoryFilter, unifiedCatalogGifts]);

  const isHost = Boolean(currentUser && activeStream && currentUser.id === activeStream.hostId);
  const viewerIdsList = useMemo(
    () => (activeStream?.viewers || []).map((v) => v.id),
    [activeStream?.viewers]
  );
  const {
    isGuest,
    localGuestStream,
    guestMicMuted,
    guestCamOff,
    guestFacingMode,
    getRemoteStream,
    handleIncomingRtcSignal,
    toggleGuestMic,
    toggleGuestCam,
    flipGuestCamera,
  } = useLiveMultiGuestRtc({
    streamId: activeStream?.id || null,
    currentUserId: currentUser?.id || null,
    hostId: activeStream?.hostId || null,
    guests: activeStream?.guests || [],
    boxCount: activeStream?.multiGuest?.boxCount || 4,
    hostLocalStream: isHost ? streamRef.current : null,
    multiGuestActive: Boolean(
      activeStream?.multiGuest?.enabled || (activeStream?.guests?.length || 0) > 0
    ),
    viewerIds: viewerIdsList,
    onMediaNotice: showTempNotice,
  });
  rtcSignalHandlerRef.current = handleIncomingRtcSignal;

  const currentFilterCss = LIVE_FILTERS[filterPreset]?.css || '';
  const liveVideoStyle = useMemo<React.CSSProperties>(
    () => ({
      filter: currentFilterCss || undefined,
      transform: actualFacingMode === 'user' ? 'scaleX(-1)' : undefined,
      backfaceVisibility: 'hidden',
    }),
    [currentFilterCss, actualFacingMode]
  );
  const liveVideoFitClass = liveFitMode === 'contain' ? 'object-contain' : 'object-cover';

  const resolvedDrawerRecipientId = resolveSafeGiftRecipientId(
    activeStream,
    currentUser,
    giftTargetRecipientId
  );
  const targetedDrawerGuest =
    activeStream && resolvedDrawerRecipientId && resolvedDrawerRecipientId !== activeStream.hostId
      ? activeStream.guests.find((g) => g.id === resolvedDrawerRecipientId) || null
      : null;

  const effectiveSimulationMode =
    isTestingMode || !activeStream || (isHost && !targetedDrawerGuest);
  const displayWalletCoinsBalance =
    walletCoinsBalance !== null
      ? Math.max(0, walletCoinsBalance - pendingGiftCoinsDeduction)
      : null;
  const effectiveCoinsBalance = effectiveSimulationMode
    ? simCoinsBalance
    : displayWalletCoinsBalance;
  const displayedTransactions = giftHistoryTab === 'sim' ? simTransactions : walletTransactions;

  const renderUnifiedGiftDrawer = () => {
    if (!giftDrawerMounted) return null;
    const recipientLabel = targetedDrawerGuest
      ? `${targetedDrawerGuest.displayName || targetedDrawerGuest.username} (@${targetedDrawerGuest.username})`
      : activeStream?.host.username || 'host.live';
    const selectableRecipients = activeStream
      ? [
          ...(currentUser?.id !== activeStream.hostId
            ? [
                {
                  id: activeStream.hostId,
                  label: `Host · ${activeStream.host.displayName}`,
                },
              ]
            : []),
          ...activeStream.guests
            .filter((g) => g.id !== currentUser?.id)
            .map((g) => ({
              id: g.id,
              label: `Tamu · ${g.displayName || g.username}`,
            })),
        ]
      : [];
    return (
      <div
        data-no-tap
        data-testid="live-gift-drawer"
        role="dialog"
        aria-label={t.live.auroraGiftsTitle}
        {...giftDrawerEventProps}
        className={`absolute inset-x-0 bottom-0 sm:inset-x-3 sm:bottom-16 z-[45] rounded-t-3xl sm:rounded-3xl bg-black/90 backdrop-blur-xl px-3.5 pt-3 pb-safe pb-3 space-y-2.5 max-h-[64dvh] sm:max-h-[64dvh] flex flex-col will-change-transform ${
          giftDrawerPhase === 'closing'
            ? 'animate-gift-drawer-exit pointer-events-none'
            : 'animate-gift-drawer-enter pointer-events-auto'
        }`}
      >
        {/* Header: Title + Balance + Mode + History + Demo 3D + Close (unboxed dark layout) */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">
              {showGiftHistory ? t.live.giftHistoryTitle : t.live.auroraGiftsTitle}
            </p>
            <p className="text-[10px] text-white/60 truncate">
              {targetedDrawerGuest
                ? `Kirim ke Tamu: ${recipientLabel}`
                : fmt(t.live.toHostPrefix, { username: recipientLabel })}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              title={
                effectiveSimulationMode
                  ? 'TEST MODE: Saldo simulasi pengujian — tidak dapat dicairkan atau ditransfer ke saldo asli'
                  : 'Saldo Star Coin Asli'
              }
              className="flex items-center gap-1 text-[11px] font-bold tabular-nums text-amber-300"
            >
              <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span data-testid="gift-drawer-star-balance">
                {effectiveCoinsBalance !== null
                  ? formatNumber(effectiveCoinsBalance)
                  : currentUser
                  ? '...'
                  : t.live.loginBtnShort}
              </span>
              {effectiveSimulationMode && (
                <span className="text-[8px] font-extrabold uppercase tracking-wider text-amber-200">
                  · TEST
                </span>
              )}
            </div>

            {activeStream && !isHost ? (
              <button
                type="button"
                onClick={() => {
                  markGiftDrawerActivity();
                  setIsTestingMode((v) => !v);
                }}
                className={`min-h-[28px] px-1.5 text-[10px] font-bold transition ${
                  isTestingMode ? 'text-amber-300' : 'text-white/65 hover:text-white'
                }`}
              >
                {isTestingMode ? 'TEST: ON' : 'Simulasi'}
              </button>
            ) : (
              <span className="text-[10px] font-bold text-amber-300">TEST</span>
            )}

            {!effectiveSimulationMode && onOpenTopUp && (
              <button
                type="button"
                onClick={() => {
                  closeGiftDrawer();
                  onOpenTopUp();
                }}
                className="min-h-[28px] px-1.5 text-[10px] font-bold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-0.5"
              >
                <Plus className="w-3 h-3" />
                <span>Top Up</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                markGiftDrawerActivity();
                const nextHist = !showGiftHistory;
                setShowGiftHistory(nextHist);
                if (nextHist) {
                  setGiftHistoryTab(effectiveSimulationMode ? 'sim' : 'real');
                  void refreshWalletBalance();
                }
              }}
              aria-label={t.live.historyAria}
              className={`min-h-[28px] px-1.5 text-[10px] font-semibold flex items-center gap-1 transition ${
                showGiftHistory ? 'text-amber-300' : 'text-white/70 hover:text-white'
              }`}
            >
              <History className="w-3 h-3" />
              <span>{t.live.historyBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowVisualEngineLab(true)}
              data-testid="live-gift-demo-3d-btn"
              aria-label="Demo 3D Jivlo Visual Engine 1.0"
              className="min-h-[28px] px-1.5 text-[10px] font-bold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1 transition"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Demo 3D</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                closeGiftDrawer();
              }}
              aria-label={t.live.closeGiftsAria}
              className="min-h-[28px] min-w-[28px] flex items-center justify-center text-white/75 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dedicated TEST COINS Controls (unboxed inline row) */}
        {effectiveSimulationMode && (
          <div className="border-b border-white/10 pb-2 space-y-1 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold tracking-wide text-amber-300 uppercase">
                TEST MODE — Test Coins
              </span>
              <span className="text-[9px] text-white/55 truncate">
                Simulasi semua hadiah • Tidak dapat dicairkan
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {([100, 500, 1000, 5000, 10000, 25000] as const).map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => {
                    markGiftDrawerActivity();
                    setSimCoinsBalance((c) => c + delta);
                  }}
                  className="min-h-[24px] px-1 text-[10px] font-extrabold text-amber-200 hover:text-amber-100 tabular-nums transition active:scale-95"
                >
                  +{formatNumber(delta)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  markGiftDrawerActivity();
                  setSimCoinsBalance(100000);
                }}
                className="min-h-[24px] px-1 text-[10px] font-bold text-white/75 hover:text-white inline-flex items-center gap-1 ms-auto transition active:scale-95"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div
            role="status"
            data-testid="gift-drawer-notice"
            className="text-[11px] font-semibold text-amber-300 text-center py-0.5 shrink-0"
          >
            {notice}
          </div>
        )}

        {selectableRecipients.length > 1 && !showGiftHistory && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-white/10 shrink-0">
            <span className="text-[10px] text-white/55 shrink-0">Tujuan:</span>
            {selectableRecipients.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  markGiftDrawerActivity();
                  setGiftTargetRecipientId(r.id);
                }}
                className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap shrink-0 transition ${
                  resolvedDrawerRecipientId === r.id
                    ? 'bg-gradient-to-r from-pink-500/75 to-cyan-500/75 text-white border border-cyan-200/40'
                    : 'bg-white/10 text-white/75 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}

        {showGiftHistory ? (
          <div className="flex flex-col flex-1 min-h-0 space-y-2">
            {/* Separated History Tabs: TEST MODE vs Real Wallet */}
            <div className="flex items-center gap-4 border-b border-white/10 pb-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  markGiftDrawerActivity();
                  setGiftHistoryTab('sim');
                }}
                className={`min-h-[28px] text-[11px] font-bold transition ${
                  giftHistoryTab === 'sim'
                    ? 'text-amber-300 underline decoration-amber-300 decoration-2 underline-offset-4'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                Riwayat TEST MODE ({simTransactions.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  markGiftDrawerActivity();
                  setGiftHistoryTab('real');
                  void refreshWalletBalance();
                }}
                className={`min-h-[28px] text-[11px] font-bold transition ${
                  giftHistoryTab === 'real'
                    ? 'text-amber-300 underline decoration-amber-300 decoration-2 underline-offset-4'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                Riwayat Asli ({walletTransactions.length})
              </button>
            </div>

            <div
              onScroll={markGiftDrawerActivity}
              className="overflow-y-auto overscroll-contain touch-pan-y no-scrollbar divide-y divide-white/10 flex-1 pe-0.5"
            >
              {giftHistoryTab === 'real' && !currentUser ? (
                <p className="text-xs text-white/60 py-6 text-center">
                  {t.live.loginForHistory}
                </p>
              ) : displayedTransactions.length === 0 ? (
                <p className="text-xs text-white/60 py-6 text-center">
                  {giftHistoryTab === 'sim'
                    ? 'Belum ada riwayat pengiriman hadiah TEST MODE.'
                    : t.live.noGiftHistory}
                </p>
              ) : (
                displayedTransactions.slice(0, 30).map((tx) => {
                  const catalogTxGift =
                    (tx.giftCode ? findMagicLexGift(tx.giftCode) : undefined) ||
                    findMagicLexGiftInText(tx.description);
                  const isCreatorReceipt =
                    tx.type === 'GIFT_RECEIVED' || tx.type === 'gift_received';
                  return (
                    <div
                      key={tx.id}
                      className="py-2 flex items-center justify-between gap-2 bg-transparent"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {catalogTxGift && (
                          <MagicLexGiftIcon
                            visualKey={catalogTxGift.visualKey}
                            imageUrl={catalogTxGift.imageUrl}
                            alt={catalogTxGift.name}
                            size="sm"
                            plain
                            className="shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-white truncate">
                            {giftHistoryTab === 'sim'
                              ? tx.description
                              : translateTransaction(tx.description)}
                          </p>
                          <p className="text-[9px] text-white/55">
                            {formatTime(tx.createdAt, {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                            {giftHistoryTab === 'sim'
                              ? ' • Simulasi Non-Tunai'
                              : isCreatorReceipt
                                ? ' • Penerimaan Kreator'
                                : ''}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                          tx.amountCoins >= 0 ? 'text-cyan-300' : 'text-amber-300'
                        }`}
                      >
                        {tx.amountCoins >= 0
                          ? `+${formatNumber(tx.amountCoins)}`
                          : formatNumber(tx.amountCoins)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Scrollable Unboxed Category Tabs (no white/gray pill containers) */}
            <div
              onScroll={markGiftDrawerActivity}
              className="flex gap-3.5 overflow-x-auto overscroll-contain touch-pan-x no-scrollbar pb-1 border-b border-white/10 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  markGiftDrawerActivity();
                  setGiftCategoryFilter('Semua');
                }}
                className={`min-h-[26px] text-[11px] whitespace-nowrap shrink-0 transition bg-transparent ${
                  giftCategoryFilter === 'Semua'
                    ? 'text-amber-300 font-bold underline decoration-amber-300 decoration-2 underline-offset-4'
                    : 'text-white/60 hover:text-white font-medium'
                }`}
              >
                {translateGiftCategory('Semua')} ({unifiedCatalogGifts.length})
              </button>
              {activeGiftCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    markGiftDrawerActivity();
                    setGiftCategoryFilter(cat);
                  }}
                  className={`min-h-[26px] text-[11px] whitespace-nowrap shrink-0 transition bg-transparent ${
                    giftCategoryFilter === cat
                      ? 'text-amber-300 font-bold underline decoration-amber-300 decoration-2 underline-offset-4'
                      : 'text-white/60 hover:text-white font-medium'
                  }`}
                >
                  {translateGiftCategory(cat)}
                </button>
              ))}
            </div>

            {/* Pure 4-Column Unboxed Gift Grid: Original Image + Name + Star Price ONLY (Instant 1-Tap Send) */}
            <div
              onScroll={markGiftDrawerActivity}
              className="grid grid-cols-4 gap-x-2 gap-y-3 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar py-1 flex-1 min-h-0 bg-transparent"
            >
              {filteredGifts.map((item) => {
                const g = item.catalogGift;
                const isJustTapped = lastTappedGiftCode === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    data-testid={`gift-item-${g.code}`}
                    onClick={(e) => handleDirectGiftTap(item, e)}
                    className="p-0.5 flex flex-col items-center justify-start text-center bg-transparent border-0 shadow-none rounded-none cursor-pointer select-none focus:outline-none active:scale-90 transition-transform duration-100"
                  >
                    <MagicLexGiftIcon
                      visualKey={g.visualKey}
                      imageUrl={g.imageUrl}
                      alt={item.displayName}
                      size="md"
                      plain
                      className={`w-12 h-12 sm:w-14 sm:h-14 transition-transform duration-150 ${
                        isJustTapped ? 'scale-110' : ''
                      }`}
                    />
                    <span className="mt-1.5 w-full text-center leading-tight line-clamp-1 text-[11px] text-white/95 font-medium">
                      {translateGiftName(g.code, item.displayName)}
                    </span>
                    <span className="mt-0.5 text-amber-300 font-semibold tabular-nums text-[10px] leading-tight inline-flex items-center justify-center gap-0.5">
                      {g.code === JIVLO_TREASURE_CHEST_CODE ? (
                        'Peti STAR'
                      ) : (
                        <>
                          <span>{formatNumber(item.unitCoins)}</span>
                          <JivloAuroraStarIcon className="w-5 h-5" />
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  };

  const handleOpenGiftSenderProfile = (gift: LiveGiftEvent) => {
    const senderAccountId = (gift.senderId || '').trim();
    if (!isNavigableLiveUserId(senderAccountId)) {
      showTempNotice('Profil pengirim tidak tersedia atau akun tidak aktif.');
      return;
    }
    setSelectedGiftSenderProfile({
      userId: senderAccountId,
      displayName: resolveSenderNickname(gift.senderName, undefined, 'Pengirim'),
      avatarUrl: resolveRealAvatarUrl(gift.senderAvatar),
    });
  };

  const handleOpenCommentAuthorProfile = (comment: LiveCommentItem) => {
    const { userId, displayName, avatarUrl, isNavigable } = resolveLiveCommentAuthor(
      comment,
      activeStream,
      currentUser
    );
    if (!isNavigable) {
      showTempNotice('Profil pengguna tidak tersedia atau akun tidak aktif.');
      return;
    }
    setSelectedGiftSenderProfile({
      userId,
      displayName,
      avatarUrl,
    });
  };

  const renderGiftSenderProfileOverlay = () => {
    if (!selectedGiftSenderProfile) return null;
    return (
      <div
        data-no-tap
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <React.Suspense fallback={null}>
          <ProfilePage
            key={selectedGiftSenderProfile.userId}
            username={selectedGiftSenderProfile.userId}
            allowCurrentUserFallback={false}
            isOverlay
            ownerSnapshot={{
              id: selectedGiftSenderProfile.userId,
              username: '',
              displayName: selectedGiftSenderProfile.displayName,
              avatarUrl: selectedGiftSenderProfile.avatarUrl || '',
            }}
            currentUser={currentUser}
            walletBalance={walletCoinsBalance}
            onRequireAuth={onRequireAuth}
            onUserUpdated={() => undefined}
            onBack={() => setSelectedGiftSenderProfile(null)}
            onOpenWallet={() => {
              setSelectedGiftSenderProfile(null);
              onOpenTopUp?.();
            }}
            onOpenShop={() => {
              setSelectedGiftSenderProfile(null);
              onBack();
            }}
            onOpenSettings={() => {
              setSelectedGiftSenderProfile(null);
              onBack();
            }}
            onOpenProfile={(nextHandle) => {
              const clean = (nextHandle || '').trim();
              if (!clean) return;
              setSelectedGiftSenderProfile({
                userId: clean,
                displayName: clean,
              });
            }}
          />
        </React.Suspense>
      </div>
    );
  };

  // Render Perimeter-Only 3D Hologram / Virtual Background + Zero-Shader Beauty Glaze
  const renderVisualFXOverlay = () => (
    <>
      {beautyEnabled && (
        <div
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(255,244,248,0.06), rgba(255,228,240,0.02) 60%, transparent 100%)',
          }}
        />
      )}
      {virtualBg !== 'none' && (
        <div
          className={`pointer-events-none absolute inset-0 z-[5] transition-opacity ${
            virtualBg === 'nebula'
              ? 'shadow-[inset_0_0_90px_rgba(34,211,238,0.42),inset_0_0_140px_rgba(168,85,247,0.36)]'
              : virtualBg === 'crystal'
              ? 'border-4 border-cyan-300/35 shadow-[inset_0_0_65px_rgba(56,189,248,0.4)]'
              : 'shadow-[inset_0_0_80px_rgba(244,114,182,0.42),inset_0_0_120px_rgba(34,211,238,0.32)]'
          }`}
        />
      )}
      {effectPreset === 'halo' && (
        <div className="pointer-events-none absolute inset-2 z-[6] rounded-3xl border border-cyan-300/45 shadow-[0_0_32px_rgba(34,211,238,0.28)]" />
      )}
      {effectPreset === 'prism3d' && (
        <div className="pointer-events-none absolute inset-0 z-[6]">
          <div className="absolute top-16 left-3 w-12 h-12 rounded-xl border border-cyan-300/50 bg-cyan-400/10 rotate-12" />
          <div className="absolute top-24 right-4 w-10 h-10 rounded-full border border-pink-400/55 bg-pink-400/10" />
          <div className="absolute bottom-36 right-4 w-14 h-14 rounded-2xl border border-purple-400/50 bg-purple-500/10 -rotate-12" />
        </div>
      )}
      {effectPreset === 'starlight' && (
        <div className="pointer-events-none absolute inset-0 z-[6]">
          <Sparkles className="absolute top-20 left-4 w-5 h-5 text-cyan-300/75" />
          <Star className="absolute top-28 right-5 w-4 h-4 text-pink-300/80 fill-current" />
          <Sparkles className="absolute bottom-40 right-5 w-6 h-6 text-purple-300/75" />
        </div>
      )}
      {effectPreset === 'hologrid' && (
        <div className="pointer-events-none absolute inset-3 z-[6] rounded-2xl border border-dashed border-cyan-300/40" />
      )}
    </>
  );

  // =========================================================================
  // 1. POST-LIVE SUMMARY SCREEN (100% × 100% Fullscreen Aurora Glass)
  // =========================================================================
  if (summary) {
    return (
      <div className="fixed inset-0 z-40 jivlaw-screen aurora-canvas-dark pt-safe pb-safe p-0 sm:p-4 overflow-y-auto flex items-stretch sm:items-center justify-center">
        <div className="w-full min-h-full sm:min-h-0 sm:max-w-md rounded-none sm:rounded-3xl holo-glass sm:holo-border p-5 sm:p-6 text-slate-100 space-y-5 flex flex-col justify-center">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-cyan-300">
                {fmt(t.live.summaryEnded, { category: translateCategory(summary.category) })}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold text-white leading-tight">
                {t.live.summaryHeading}
              </h2>
              <p className="mt-1 text-xs text-slate-300 line-clamp-2">{summary.title}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl crystal-btn flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-slate-950" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
              <p className="text-[11px] text-slate-300">{t.live.summaryDuration}</p>
              <p className="mt-1 text-xl font-bold text-white font-mono tabular-nums">
                {formatDurationClock(summary.durationSeconds)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
              <p className="text-[11px] text-slate-300">{t.live.summaryPeakViewers}</p>
              <p className="mt-1 text-xl font-bold text-cyan-300 tabular-nums">{summary.viewerPeak}</p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
              <p className="text-[11px] text-slate-300">{t.live.summaryTotalLikes}</p>
              <p className="mt-1 text-xl font-bold text-pink-300 tabular-nums">
                {formatLiveLikes(summary.totalLikes)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
              <p className="text-[11px] text-slate-300">{t.live.summaryGiftsCoins}</p>
              <p className="mt-1 text-xl font-bold text-amber-300 tabular-nums">
                {formatNumber(summary.totalGiftsCoins)}{' '}
                <span className="text-xs font-normal text-slate-300">({summary.giftsCount}×)</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/10 px-4 py-3 flex items-center justify-between text-xs">
            <span className="text-slate-300">{t.live.summaryComments}</span>
            <span className="font-bold text-cyan-200 tabular-nums">
              {fmt(t.live.summaryCommentsValue, { count: summary.commentsCount })}
            </span>
          </div>

          {/* Recording Download */}
          {recordedLiveUrl ? (
            <button
              type="button"
              onClick={handleDownloadRecording}
              className="w-full min-h-[46px] rounded-xl bg-white/15 hover:bg-white/20 border border-cyan-300/40 text-xs font-bold text-cyan-200 flex items-center justify-center gap-2 transition"
            >
              <Download className="w-4 h-4" />
              {t.live.saveRecordingBtn}
            </button>
          ) : (
            <p className="text-center text-[11px] text-slate-400">
              {t.live.recordingDisabledHint}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition"
            >
              {t.live.backToHomeBtn}
            </button>
            <button
              type="button"
              onClick={() => setSummary(null)}
              className="min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950 transition"
            >
              {t.live.startLiveAgainBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. PRE-LIVE PREPARATION STUDIO (Full-Screen Auto-Active Normal 9:16 Camera)
  // =========================================================================
  if (!activeStream) {
    return (
      <div
        onClick={handleViewportFullscreen}
        className="fixed inset-0 z-40 w-[100vw] h-[100dvh] m-0 p-0 aurora-canvas-dark flex items-center justify-center overflow-hidden select-none"
      >
        <div
          ref={liveStageRef}
          onPointerDown={(e) => {
            const targetEl =
              e.target instanceof Element ? e.target : (e.target as Node | null)?.parentElement;
            if (targetEl?.closest('button, input, form, a, [data-no-tap]')) return;
            if (showGifts || showPrepRoomsSheet) {
              closeGiftDrawer();
              setShowPrepRoomsSheet(false);
            }
          }}
          onDoubleClick={(e) => {
            const targetEl =
              e.target instanceof Element ? e.target : (e.target as Node | null)?.parentElement;
            if (targetEl?.closest('button, input, form, a, [data-no-tap]')) return;
            handleFlipCamera();
          }}
          className="relative w-full h-full m-0 p-0 overflow-hidden flex flex-col justify-between"
        >
          {/* Fullscreen Edge-to-Edge Live Camera Preview — Creative Video Pipeline */}
          {cameraPermissionState === 'denied' ? (
            <div className="absolute inset-0 z-[1] aurora-canvas-dark pointer-events-none" />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                disablePictureInPicture
                disableRemotePlayback
                onLoadedMetadata={handleVideoLoadedMetadata}
                onLoadedData={markStreamPlaying}
                onCanPlay={markStreamPlaying}
                onPlaying={markStreamPlaying}
                style={liveVideoStyle}
                className={`absolute inset-0 z-[1] w-full h-full ${liveVideoFitClass} object-center pointer-events-none`}
              />
              {(!isStreamPlaying || cameraPermissionState === 'requesting' || isSwitchingCamera) && (
                <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2 pointer-events-none">
                  <div className="w-12 h-12 rounded-full aurora-studio-ring flex items-center justify-center animate-spin">
                    <Aperture className="w-6 h-6 text-cyan-300" />
                  </div>
                  <p className="text-xs font-semibold text-white/90 drop-shadow">
                    {t.live.activatingCamera}
                  </p>
                </div>
              )}
            </>
          )}

          {renderVisualFXOverlay()}

          {/* TOP BAR PREP + Gift Lab Row (Grouped safely so Gift Box never floats or collides with Back X) */}
          <div className="relative z-20 pt-safe px-3 pt-2 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stopCamera();
                    onBack();
                  }}
                  aria-label={t.live.closePrepAria}
                  className="min-h-[40px] min-w-[40px] rounded-full aurora-studio-ring bg-slate-950/35 text-white flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    loadRooms();
                    setShowPrepRoomsSheet((v) => !v);
                  }}
                  className="min-h-[38px] px-3 rounded-full aurora-studio-ring bg-slate-950/35 text-xs font-semibold text-cyan-100 flex items-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5 text-pink-400" />
                  <span>{fmt(t.live.activeRoomsBtn, { count: streams.length })}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  disabled={isSwitchingCamera}
                  aria-busy={isSwitchingCamera}
                  aria-label={t.live.flipCamAria}
                  className="min-h-[40px] min-w-[40px] rounded-full aurora-studio-ring bg-slate-950/35 text-white flex items-center justify-center disabled:opacity-65"
                >
                  <RefreshCw
                    className={`w-4 h-4 text-cyan-300 ${isSwitchingCamera ? 'animate-spin' : ''}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleToggleMic}
                  aria-label={micMuted ? t.live.micOffAria : t.live.micOnAria}
                  className="min-h-[40px] min-w-[40px] rounded-full aurora-studio-ring bg-slate-950/35 text-white flex items-center justify-center"
                >
                  {micMuted ? <MicOff className="w-4 h-4 text-rose-300" /> : <Mic className="w-4 h-4 text-cyan-300" />}
                </button>
                <button
                  type="button"
                  onClick={() => setBeautyEnabled((b) => !b)}
                  aria-label={t.live.beautyAria}
                  className={`min-h-[40px] px-2.5 rounded-full text-[11px] font-semibold flex items-center gap-1 transition ${
                    beautyEnabled
                      ? 'bg-gradient-to-r from-pink-500/80 to-purple-500/80 text-white border border-pink-300/50'
                      : 'aurora-studio-ring bg-slate-950/35 text-slate-200'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{t.live.beautyLabel}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                data-no-tap
                data-gift-toggle-btn="true"
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
                onClick={(e) => handleToggleGiftDrawer(e)}
                aria-label={t.live.giftsBtnAria}
                aria-expanded={showGifts}
                className="min-h-[40px] min-w-[40px] p-0 bg-transparent border-0 rounded-none text-[11px] font-bold text-white flex items-center gap-1.5 active:scale-95 transition-transform touch-manipulation select-none drop-shadow-[0_1px_6px_rgba(2,6,23,0.9)]"
              >
                <img
                  src="/assets/gift-lab-button-icon.png"
                  alt={t.live.giftsBtnAria}
                  draggable={false}
                  className="w-8 h-8 object-contain select-none shrink-0 drop-shadow-[0_2px_10px_rgba(168,85,247,0.75)]"
                />
                <span>{t.live.auroraGiftsTitle} ({unifiedCatalogGifts.length})</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-no-tap
                  data-testid="live-prep-treasure-chest-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setChestConfigMode('host');
                  }}
                  aria-label="Peti Hadiah Jivlo"
                  className="min-h-[34px] px-2.5 rounded-full aurora-studio-ring bg-slate-950/55 border border-cyan-300/45 text-[11px] font-bold text-cyan-100 inline-flex items-center gap-1.5 active:scale-95 transition"
                >
                  <img
                    src={JIVLO_TREASURE_CHEST_IMAGE_URL}
                    alt="Peti Hadiah"
                    className="w-4 h-4 object-contain"
                  />
                  <span>Peti Hadiah</span>
                </button>
                <button
                  type="button"
                  data-no-tap
                  data-testid="live-prep-demo-3d-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowVisualEngineLab(true);
                  }}
                  aria-label="Demo 3D Jivlo Visual Engine 1.0"
                  className="min-h-[34px] px-3 rounded-full aurora-studio-ring bg-slate-950/55 border border-amber-300/45 text-[11px] font-bold text-amber-100 inline-flex items-center gap-1.5 active:scale-95 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Demo 3D</span>
                </button>
              </div>
            </div>
            {showSmallChestButton && (
              <div className="flex items-center justify-start pt-0.5">
                <LiveTreasureChestBadge
                  chestId={smallChestCandidate?.id}
                  isActive={smallChestCandidate?.status === 'active'}
                  remainingMs={chestRemainingMs}
                  onClick={() => {
                    setShowChestStageModal(true);
                    if (smallChestCandidate?.status === 'opened') {
                      setShowStarRecipientsPopup(true);
                    }
                  }}
                />
              </div>
            )}
          </div>

          {notice && (
            <div className="relative z-20 mx-3 rounded-xl bg-slate-950/75 border border-cyan-400/35 px-3 py-2 text-xs text-cyan-100 text-center">
              {notice}
            </div>
          )}

          {cameraPermissionState === 'denied' && (
            <div className="relative z-[15] flex-1 min-h-0 flex items-center justify-center px-4 py-2 overflow-y-auto">
              <div className="w-full max-w-sm rounded-3xl bg-slate-950/75 holo-border p-4 text-center space-y-2.5 shadow-[0_12px_40px_rgba(15,23,42,0.7)]">
                <div className="w-11 h-11 mx-auto rounded-2xl aurora-studio-ring bg-slate-950/70 flex items-center justify-center">
                  <Camera className="w-5 h-5 text-cyan-300" />
                </div>
                <h3 className="font-display text-sm sm:text-base font-bold text-white">
                  {t.create.cameraPermissionTitle}
                </h3>
                <p className="text-xs text-rose-200 leading-relaxed">
                  {cameraError || t.live.cameraPermFallback}
                </p>
                <div className="rounded-2xl holo-glass p-3 text-start text-[11px] text-slate-200 space-y-1 leading-relaxed">
                  {livePermissionSteps.map((step, idx) => (
                    <p key={idx}>{step}</p>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void startCamera(facingMode)}
                  className="w-full min-h-[42px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950"
                >
                  {t.live.retryCameraBtn}
                </button>
              </div>
            </div>
          )}

          {/* BOTTOM PREP DOCK — Zero backdrop-blur GPU readback so camera runs at full hardware FPS */}
          <div className="relative z-10 pb-safe px-2 sm:px-3 pb-2 space-y-2">
            {/* Title, Cover, Category & Privacy Panel */}
            <div className="rounded-2xl sm:rounded-3xl bg-slate-950/55 border border-white/15 holo-border p-3 sm:p-3.5 space-y-2.5 sm:space-y-3">
              {/* Row 1: Cover Picker + Judul LIVE */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCoverIndex((i) => i + 1)}
                  className="relative w-12 h-14 rounded-xl overflow-hidden border border-cyan-300/50 shrink-0 group"
                  aria-label={t.live.changeCoverAria}
                >
                  <img
                    src={selectedCoverUrl}
                    alt={t.live.coverLabelAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-slate-950/75 text-[9px] text-cyan-200 text-center py-0.5 flex items-center justify-center gap-0.5">
                    <ImageIcon className="w-2.5 h-2.5" />
                    {t.live.coverLabel}
                  </span>
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.live.titlePlaceholder}
                    className="w-full min-h-[36px] bg-transparent border-b border-white/20 text-sm font-semibold text-white placeholder:text-slate-300 focus:outline-none focus:border-cyan-300"
                  />
                  <div className="mt-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {LIVE_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`px-2.5 py-0.5 rounded-lg text-[10px] font-semibold whitespace-nowrap shrink-0 transition ${
                          activeCategory === cat
                            ? 'bg-gradient-to-r from-cyan-400 to-purple-500 text-slate-950'
                            : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {translateCategory(cat)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Privacy & Interactive Toggles */}
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="flex items-center gap-1">
                  {PRIVACY_OPTIONS.map((p) => {
                    const Icon = p.icon;
                    const pLabel =
                      p.id === 'public'
                        ? t.common.publicLabel
                        : p.id === 'followers'
                        ? t.profile.followersStat
                        : t.common.privateLabel;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPrivacy(p.id)}
                        className={`min-h-[30px] px-2 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition ${
                          privacy === p.id
                            ? 'bg-cyan-400/25 border border-cyan-300/60 text-cyan-100'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{pLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setAllowComments((c) => !c)}
                    className={`min-h-[30px] px-2 rounded-lg text-[10px] font-semibold flex items-center gap-1 ${
                      allowComments ? 'bg-white/15 text-white' : 'bg-rose-500/25 text-rose-200'
                    }`}
                  >
                    {allowComments ? <MessageSquare className="w-3 h-3 text-cyan-300" /> : <MessageSquareOff className="w-3 h-3" />}
                    <span>{t.live.commentsToggleLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAllowGuests((g) => !g)}
                    className={`min-h-[30px] px-2 rounded-lg text-[10px] font-semibold flex items-center gap-1 ${
                      allowGuests ? 'bg-white/15 text-white' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    <Users className="w-3 h-3 text-pink-300" />
                    <span>{t.live.guestsToggleLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecordLiveEnabled((r) => !r)}
                    className={`min-h-[30px] px-2 rounded-lg text-[10px] font-semibold flex items-center gap-1 ${
                      recordLiveEnabled ? 'bg-purple-500/30 border border-purple-300/40 text-purple-100' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    <Video className="w-3 h-3" />
                    <span>{t.live.recordToggleLabel}</span>
                  </button>
                </div>
              </div>

              {/* Row 2b: Multi-Guest Mode Selector (Solo / 2 / 4 / 6 / 9 Kotak) */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                <button
                  type="button"
                  data-testid="prep-multiguest-toggle"
                  onClick={() => setMultiGuestPrepEnabled((v) => !v)}
                  className={`min-h-[28px] px-2.5 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 transition ${
                    multiGuestPrepEnabled
                      ? 'bg-cyan-400/25 border border-cyan-300/60 text-cyan-100'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  <Users className="w-3 h-3 text-cyan-300" />
                  <span>Multi-Guest {multiGuestPrepEnabled ? 'Aktif' : 'Solo'}</span>
                </button>
                {multiGuestPrepEnabled && (
                  <div className="flex items-center gap-1">
                    {([2, 4, 6, 9] as MultiGuestBoxCount[]).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        data-testid={`prep-multiguest-box-${cnt}`}
                        onClick={() => setMultiGuestPrepBoxCount(cnt)}
                        className={`min-w-[26px] h-[26px] px-1.5 rounded-md text-[10px] font-bold tabular-nums transition ${
                          multiGuestPrepBoxCount === cnt
                            ? 'crystal-btn text-slate-950'
                            : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Row 3: Studio Tabs (Filter / Efek 3D / Latar) */}
              <div className="space-y-1.5 pt-1 border-t border-white/10">
                <div className="flex items-center gap-2">
                  {(['filter', 'efek', 'latar'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setPrepStudioTab(tab)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition ${
                        prepStudioTab === tab ? 'bg-white/20 text-white' : 'text-slate-300'
                      }`}
                    >
                      {tab === 'filter' ? t.live.tabFilter : tab === 'efek' ? t.live.tabEffect : t.live.tabBg}
                    </button>
                  ))}
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {prepStudioTab === 'filter' &&
                    Object.entries(LIVE_FILTERS).map(([key, cfg]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFilterPreset(key)}
                        className={`min-h-[32px] px-3 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          filterPreset === key ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {translateFilterLabel(cfg.label)}
                      </button>
                    ))}
                  {prepStudioTab === 'efek' &&
                    HOLO_EFFECTS.map((ef) => (
                      <button
                        key={ef.id}
                        type="button"
                        onClick={() => setEffectPreset(ef.id)}
                        className={`min-h-[32px] px-3 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          effectPreset === ef.id ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {translateFilterLabel(ef.label)}
                      </button>
                    ))}
                  {prepStudioTab === 'latar' &&
                    VIRTUAL_BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setVirtualBg(bg.id)}
                        className={`min-h-[32px] px-3 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          virtualBg === bg.id ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {translateFilterLabel(bg.label)}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            {/* Primary CTA: MULAI LIVE */}
            <button
              type="button"
              onClick={handleStartLive}
              disabled={isStartingLive}
              className="w-full min-h-[50px] rounded-2xl crystal-btn text-sm font-extrabold text-slate-950 tracking-wide flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(34,211,238,0.45)] active:scale-[0.99] transition"
            >
              <Radio className="w-4 h-4" />
              <span>{isStartingLive ? t.live.startingLiveBtn : t.live.startLiveBtn}</span>
            </button>
          </div>

          {/* DRAWER: Ruang LIVE Aktif (Tonton Kreator Lain) */}
          {showPrepRoomsSheet && (
            <div className="absolute inset-x-3 top-16 z-30 rounded-3xl holo-glass holo-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">{t.live.activeRoomsTitle}</p>
                  <p className="text-[10px] text-cyan-200">
                    {streamCdnConfigured ? t.live.cdnActive : t.live.wsActive}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPrepRoomsSheet(false)}
                  aria-label={t.common.close}
                  className="text-white/75 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {streams.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-300">
                    {t.live.noActiveRooms}
                  </p>
                ) : (
                  streams.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleJoinAsViewer(s)}
                      className="w-full rounded-2xl bg-white/10 hover:bg-white/15 p-3 flex items-center justify-between text-start transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={s.host.avatarUrl}
                          alt={s.host.displayName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-cyan-300/60"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{s.title}</p>
                          <p className="text-[10px] text-cyan-200 truncate">
                            @{s.host.username} · {fmt(t.live.viewersLikesSummary, { viewers: s.viewerCount, likes: formatLiveLikes(s.totalLikes) })}
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg crystal-btn text-[11px] font-bold text-slate-950 shrink-0">
                        {t.live.watchRoomBtn}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
          {renderUnifiedGiftDrawer()}
        </div>
        <LiveGiftStageOverlay
          gift={activeGiftBanner}
          notifications={slideGiftNotifications}
          lightweightMode={streamFpsRef.current > 0 && streamFpsRef.current < 24}
          giftDrawerOpen={showGifts}
          onSelectSender={handleOpenGiftSenderProfile}
        />
        <TreasureChestStageModal
          open={showChestStageModal}
          chest={activeChest || stageChest}
          remainingMs={chestRemainingMs}
          isOpeningBurst={isChestOpeningBurst}
          currentUserId={currentUser?.id || null}
          isHost={true}
          isSimulation={true}
          myTapCount={myChestTapCount}
          joining={chestJoining}
          unlocking={chestUnlocking}
          claimingRemaining={chestClaiming}
          cancelling={chestCancelling}
          onJoin={(id) => void handleJoinTreasureChest(id)}
          onUnlockChest={(id) => void handleUnlockTreasureChest(id)}
          onClaimRemaining={(id) => void handleClaimRemainingChest(id)}
          onTapTimer={handleTapTreasureChest}
          onCancel={(id) => void handleCancelTreasureChest(id)}
          onFastForwardSimulation={handleFastForwardSimChest}
          onClose={() => setShowChestStageModal(false)}
        />
        <StarRecipientsHistoryPopup
          open={showStarRecipientsPopup}
          chest={stageChest}
          onClose={() => setShowStarRecipientsPopup(false)}
        />
        <TreasureChestConfigModal
          open={chestConfigMode !== null}
          mode={chestConfigMode || 'host'}
          hostName={currentUser?.displayName || 'Kreator Jivlo'}
          availableStars={simCoinsBalance}
          isSimulation={true}
          activeChest={activeChest}
          historyChests={chestHistory}
          auditLogs={chestAuditLogs}
          submitting={chestSubmitting}
          cancelling={chestCancelling}
          onCreateChest={handleCreateTreasureChest}
          onCancelActiveChest={(id) => void handleCancelTreasureChest(id)}
          onInspectActiveChest={() => {
            setChestConfigMode(null);
            setShowChestStageModal(true);
          }}
          onOpenTopUp={onOpenTopUp}
          onClose={() => setChestConfigMode(null)}
        />
        {renderGiftSenderProfileOverlay()}
      </div>
    );
  }

  // =========================================================================
  // 3. ACTIVE TIKTOK-STYLE LIVE ROOM (100% × 100% Fullscreen Vertical 9:16)
  // =========================================================================
  const pkState = activeStream.pkState || null;
  const isPkVisible = Boolean(pkState);
  const totalPkPoints = pkState ? pkState.hostScore + pkState.opponentScore : 0;
  const hostPkPercent =
    totalPkPoints > 0 && pkState ? Math.max(12, Math.min(88, Math.round((pkState.hostScore / totalPkPoints) * 100))) : 50;
  const hostPkWins = pkState?.hostWins ?? activeStream.host.pkWins ?? 0;
  const opponentPkWins = pkState?.opponentWins ?? 0;
  const guestRequests = activeStream.guestRequests || [];
  const canTypeComment = allowComments || isHost;

  return (
    <div
      onClick={handleViewportFullscreen}
      className="fixed inset-0 z-40 w-[100vw] h-[100dvh] m-0 p-0 aurora-canvas-dark flex items-center justify-center overflow-hidden select-none"
    >
      <div
        ref={liveStageRef}
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerCancel}
        className="relative w-full h-full m-0 p-0 overflow-hidden flex flex-col justify-between touch-manipulation"
      >
        {/* STAGE LAYER: 2-Host PK Side-by-Side LEFT & RIGHT | Multi-Guest Grid | Solo Normal 9:16 */}
        {isPkVisible && pkState ? (
          <div
            data-testid="live-pk-stage-shell"
            className="live-pk-stage-shell absolute inset-0 z-0 aurora-canvas-dark flex flex-col justify-start"
          >
            {/* Strict Side-by-Side 2-Column LEFT & RIGHT PK Battle — Shifted ~1cm down & closely aligned above 6-Row Comments */}
            <div
              data-testid="live-pk-battle-box"
              className="live-pk-battle-box relative w-full grid grid-cols-2 gap-0.5 border-y border-cyan-300/35 overflow-hidden"
            >
              {/* LEFT BOX: HOST */}
              <div className="relative w-full h-full overflow-hidden aurora-canvas-dark">
                {isHost && cameraPermissionState !== 'denied' ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      disablePictureInPicture
                      disableRemotePlayback
                      onLoadedMetadata={handleVideoLoadedMetadata}
                      onLoadedData={markStreamPlaying}
                      onCanPlay={markStreamPlaying}
                      onPlaying={markStreamPlaying}
                      style={liveVideoStyle}
                      className={`w-full h-full ${liveVideoFitClass} object-center pointer-events-none ${
                        hostCamOff ? 'opacity-0' : 'opacity-100'
                      }`}
                    />
                    {hostCamOff ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center pointer-events-none">
                        <img
                          src={activeStream.host.avatarUrl}
                          alt={activeStream.host.displayName}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-full object-cover border-2 border-cyan-300/80"
                        />
                        <p className="mt-1.5 text-[11px] font-bold text-white truncate max-w-full">
                          {activeStream.host.displayName}
                        </p>
                      </div>
                    ) : (
                      (!isStreamPlaying || cameraPermissionState === 'requesting' || isSwitchingCamera) && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-9 h-9 rounded-full aurora-studio-ring flex items-center justify-center animate-spin">
                            <Aperture className="w-4 h-4 text-cyan-300" />
                          </div>
                        </div>
                      )
                    )}
                  </>
                ) : isHost ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full aurora-studio-ring bg-slate-950/70 flex items-center justify-center">
                      <Camera className="w-5 h-5 text-cyan-300" />
                    </div>
                    <p className="text-[11px] font-bold text-white leading-tight">
                      {t.create.cameraPermissionTitle}
                    </p>
                    <p className="text-[10px] text-rose-200 leading-snug line-clamp-3">
                      {cameraError || t.live.cameraPermFallback}
                    </p>
                    <button
                      type="button"
                      data-no-tap
                      onClick={() => void startCamera(facingMode)}
                      className="min-h-[34px] px-3 rounded-lg crystal-btn text-[11px] font-bold text-slate-950"
                    >
                      {t.live.retryCameraBtn}
                    </button>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                    <img
                      src={activeStream.host.avatarUrl}
                      alt={activeStream.host.displayName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-full object-cover border-2 border-cyan-300/80"
                    />
                    <p className="mt-2 text-xs font-bold text-white truncate max-w-full">
                      {activeStream.host.displayName}
                    </p>
                  </div>
                )}

                {/* Persistent Server Win Counter for Host (Always visible at top-left, including WIN 0) */}
                <div
                  data-testid="pk-host-win-counter"
                  className="pointer-events-none absolute top-11 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/65 border border-amber-300/45 text-[10px] font-extrabold tracking-wide text-amber-200 tabular-nums shadow"
                >
                  <span>WIN {Math.max(0, hostPkWins)}</span>
                </div>

                {/* WIN / LOSE Emoticon (Transparent PNG, completely separate from small crisp label) */}
                {!pkState.active && pkState.winner && pkState.winner !== 'draw' && (
                  <div
                    data-testid={pkState.winner === 'host' ? 'pk-host-win-result' : 'pk-host-lose-result'}
                    className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center pt-5 animate-pk-emot-pop"
                  >
                    <img
                      src={pkState.winner === 'host' ? '/assets/pk-win-emot.png' : '/assets/pk-lose-emot.png'}
                      alt={pkState.winner === 'host' ? 'WIN' : 'LOSE'}
                      draggable={false}
                      className="w-20 h-20 sm:w-24 sm:h-24 object-contain bg-transparent select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
                    />
                    <span
                      className={`mt-1 text-[11px] font-black tracking-widest uppercase tabular-nums [text-shadow:0_1px_6px_rgba(0,0,0,0.98)] ${
                        pkState.winner === 'host' ? 'text-amber-300' : 'text-rose-200'
                      }`}
                    >
                      {pkState.winner === 'host' ? `WIN ${Math.max(1, hostPkWins)}` : 'LOSE'}
                    </span>
                  </div>
                )}

                <div className="absolute bottom-2 left-2 rounded-lg bg-slate-950/65 border border-cyan-300/35 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                  @{activeStream.host.username}
                </div>
              </div>

              {/* RIGHT BOX: OPPONENT PK */}
              <div className="relative w-full h-full overflow-hidden aurora-canvas-dark flex flex-col items-center justify-center p-3 text-center">
                <img
                  src={pkState.opponentAvatar}
                  alt={pkState.opponentName}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-full object-cover border-2 border-pink-400/80 shadow-[0_0_24px_rgba(244,114,182,0.4)]"
                />
                <p className="mt-2 text-xs font-bold text-white truncate max-w-full">{pkState.opponentName}</p>
                <p className="text-[10px] text-pink-200">{t.live.pkOpponentSubtitle}</p>
                {pkState.active && (
                  <button
                    type="button"
                    data-no-tap
                    onClick={() => void handlePkAction('support_opponent', { points: 25 })}
                    className="mt-2.5 min-h-[28px] px-2.5 rounded-lg bg-pink-500/30 border border-pink-300/50 text-[10px] font-bold text-pink-100"
                  >
                    {t.live.pkSupportPlus25}
                  </button>
                )}

                {/* Persistent Server Win Counter for Opponent (Always visible at top-left, including WIN 0) */}
                <div
                  data-testid="pk-opponent-win-counter"
                  className="pointer-events-none absolute top-11 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/65 border border-amber-300/45 text-[10px] font-extrabold tracking-wide text-amber-200 tabular-nums shadow"
                >
                  <span>WIN {Math.max(0, opponentPkWins)}</span>
                </div>

                {/* WIN / LOSE Emoticon (Transparent PNG, completely separate from small crisp label) */}
                {!pkState.active && pkState.winner && pkState.winner !== 'draw' && (
                  <div
                    data-testid={pkState.winner === 'opponent' ? 'pk-opponent-win-result' : 'pk-opponent-lose-result'}
                    className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center pt-5 animate-pk-emot-pop"
                  >
                    <img
                      src={pkState.winner === 'opponent' ? '/assets/pk-win-emot.png' : '/assets/pk-lose-emot.png'}
                      alt={pkState.winner === 'opponent' ? 'WIN' : 'LOSE'}
                      draggable={false}
                      className="w-20 h-20 sm:w-24 sm:h-24 object-contain bg-transparent select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
                    />
                    <span
                      className={`mt-1 text-[11px] font-black tracking-widest uppercase tabular-nums [text-shadow:0_1px_6px_rgba(0,0,0,0.98)] ${
                        pkState.winner === 'opponent' ? 'text-amber-300' : 'text-rose-200'
                      }`}
                    >
                      {pkState.winner === 'opponent' ? `WIN ${Math.max(1, opponentPkWins)}` : 'LOSE'}
                    </span>
                  </div>
                )}

                <div className="absolute bottom-2 right-2 rounded-lg bg-slate-950/65 border border-pink-300/35 px-2 py-0.5 text-[10px] font-semibold text-pink-200">
                  {t.live.pkOpponentLabel}
                </div>
              </div>

              {/* Top-Center PK Score Bar & Countdown */}
              <div className="pointer-events-none absolute inset-x-2 top-2 z-10 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-white drop-shadow">
                  <span className="px-2 py-0.5 rounded-md bg-cyan-500/80 tabular-nums">{pkState.hostScore}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-white/25 font-mono text-[10px] text-amber-300 tabular-nums">
                    {pkState.active
                      ? `${pkState.roundNumber && pkState.roundNumber > 1 ? `${t.live.pkPrefix} R${pkState.roundNumber}` : t.live.pkPrefix} ${formatDurationClock(pkRemainingSec)}`
                      : `${pkState.roundNumber && pkState.roundNumber > 1 ? `R${pkState.roundNumber} · ` : ''}${t.live.pkFinishedBadge}`}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-pink-500/80 tabular-nums">{pkState.opponentScore}</span>
                </div>
                <div className="h-2.5 w-full rounded-full overflow-hidden bg-slate-950/75 border border-white/20 flex">
                  <div
                    style={{ width: `${hostPkPercent}%` }}
                    className="h-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all duration-300"
                  />
                  <div
                    style={{ width: `${100 - hostPkPercent}%` }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                  />
                </div>
              </div>

              {/* Compact Winner Footer Strip when PK Round Finishes (Host chooses TUTUP or LANJUT) */}
              {!pkState.active && pkState.winner && (
                <div
                  data-testid="pk-round-finished-strip"
                  className="absolute inset-x-3 bottom-2 z-30 rounded-xl bg-slate-950/85 holo-border px-2.5 py-1.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-white truncate min-w-0">
                    <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="truncate">
                      {pkState.winner === 'host'
                        ? `${fmt(t.live.pkHostWins, { name: activeStream.host.displayName })} · WIN ${Math.max(1, hostPkWins)}`
                        : pkState.winner === 'opponent'
                        ? `${fmt(t.live.pkOpponentWins, { name: pkState.opponentName })} · WIN ${Math.max(1, opponentPkWins)}`
                        : t.live.pkDraw}
                    </span>
                  </div>
                  {isHost && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-no-tap
                        data-testid="pk-close-btn"
                        disabled={pkActionPending}
                        onClick={() => void handlePkAction('clear')}
                        className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[10px] font-bold text-white shrink-0 disabled:opacity-50"
                      >
                        {t.live.pkCloseSeriesBtn || 'TUTUP'}
                      </button>
                      <button
                        type="button"
                        data-no-tap
                        data-testid="pk-continue-btn"
                        disabled={pkActionPending}
                        onClick={() =>
                          void handlePkAction('next_round', {
                            durationSeconds: pkState.durationSeconds || pkDurationChoice,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg crystal-btn text-[10px] font-extrabold text-slate-950 shrink-0 disabled:opacity-50"
                      >
                        {t.live.pkContinueBtn || 'LANJUT'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : Boolean(activeStream.multiGuest?.enabled || activeStream.guests.length > 0) ? (
          /* MULTI-GUEST STAGE (TikTok-Minimalist 2/4/6/9 Grid + Real-Time WebRTC Audio/Video + Live Arrange/Resize) */
          <MultiGuestStageGrid
            stream={activeStream}
            currentUserId={currentUser?.id || null}
            isHost={isHost}
            multiGuest={
              activeStream.multiGuest || {
                enabled: true,
                boxCount: activeStream.guests.length + 1 <= 2 ? 2 : activeStream.guests.length + 1 <= 4 ? 4 : activeStream.guests.length + 1 <= 6 ? 6 : 9,
                layoutMode: 'grid',
                focusedParticipantId: null,
                slots: [
                  { slotIndex: 0, participantId: activeStream.hostId, size: 'normal', locked: false },
                  ...activeStream.guests.slice(0, 8).map((g, idx) => ({
                    slotIndex: idx + 1,
                    participantId: g.id,
                    size: 'normal' as const,
                    locked: false,
                  })),
                ],
                updatedAt: new Date().toISOString(),
              }
            }
            guests={activeStream.guests}
            isHostCameraActive={isHostCameraActive}
            cameraPermissionState={cameraPermissionState}
            cameraError={cameraError}
            isStreamPlaying={isStreamPlaying}
            isSwitchingCamera={isSwitchingCamera}
            facingMode={facingMode}
            hostVideoRef={videoRef}
            hostVideoStyle={liveVideoStyle}
            hostVideoFitClass={liveVideoFitClass}
            onHostVideoLoadedMetadata={handleVideoLoadedMetadata}
            onHostVideoPlaying={markStreamPlaying}
            onRetryHostCamera={() => void startCamera(facingMode)}
            localGuestStream={localGuestStream}
            guestMicMuted={guestMicMuted}
            guestCamOff={guestCamOff}
            guestFacingMode={guestFacingMode}
            getRemoteStream={getRemoteStream}
            quickGiftItem={{
              key: quickStarGiftItem.key,
              name: quickStarGiftItem.displayName,
              imageUrl: quickStarGiftItem.catalogGift.imageUrl || '/assets/crystal-star.png',
              unitCoins: quickStarGiftItem.unitCoins,
            }}
            hostFollowing={isFollowingHost}
            onToggleGuestMic={() => void toggleGuestMic()}
            onToggleGuestCam={() => void toggleGuestCam()}
            onFlipGuestCamera={() => void flipGuestCamera()}
            onLeaveAsGuest={() => {
              if (currentUser) {
                void handleGuestAction('remove', { userId: currentUser.id });
              }
            }}
            onShareLive={() => void handleShareLive()}
            onOpenGiftForRecipient={handleOpenGiftForRecipient}
            onQuickGiftForRecipient={handleQuickGiftForRecipient}
            onFollowGuest={(guestUserId) => void handleFollowGuest(guestUserId)}
            onToggleFollowHost={() => void handleFollowHost()}
            onHostGuestMediaControl={(guestUserId, patch) =>
              void handleHostGuestMediaControl(guestUserId, patch)
            }
            onSelectBoxCount={(count) => void handleConfigureMultiGuest({ boxCount: count, enabled: true })}
            onSelectLayoutMode={(layoutMode) =>
              void handleConfigureMultiGuest({ layoutMode, enabled: true })
            }
            onMoveSlot={(target, direction) => handleMoveMultiGuestSlot(target, direction)}
            onResizeSlot={(target, operation) => handleResizeMultiGuestSlot(target, operation)}
            onResetLayout={() => handleResetMultiGuestLayout()}
            onToggleSlotLock={(slotIndex) =>
              void handleConfigureMultiGuest({ toggleSlotLock: slotIndex })
            }
            onRemoveGuest={(userId) => void handleGuestAction('remove', { userId })}
            onOpenInviteForSlot={(slotIndex) => {
              closeAllSheets();
              setTargetInviteSlotIndex(slotIndex >= 0 ? slotIndex : null);
              setShowGuestsSheet(true);
            }}
            onViewerRequestSlot={() => void handleGuestAction('request')}
            onDisableMultiGuest={() => void handleConfigureMultiGuest({ enabled: false })}
          />
        ) : isHost && cameraPermissionState !== 'denied' ? (
          /* NORMAL VERTICAL 9:16 CAMERA STAGE — Always-Mounted Creative Video Pipeline */
          <>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              onLoadedMetadata={handleVideoLoadedMetadata}
              onLoadedData={markStreamPlaying}
              onCanPlay={markStreamPlaying}
              onPlaying={markStreamPlaying}
              style={liveVideoStyle}
              className={`absolute inset-0 z-[1] w-full h-full ${liveVideoFitClass} object-center pointer-events-none ${
                hostCamOff ? 'opacity-0' : 'opacity-100'
              }`}
            />
            {hostCamOff ? (
              <div className="absolute inset-0 z-[2] aurora-canvas-dark flex flex-col items-center justify-center p-6 text-center pointer-events-none">
                <img
                  src={activeStream.host.avatarUrl}
                  alt={activeStream.host.displayName}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full object-cover border-2 border-cyan-300/75 shadow-[0_0_28px_rgba(34,211,238,0.38)]"
                />
                <p className="mt-3 text-sm font-bold text-white">{activeStream.host.displayName}</p>
              </div>
            ) : (
              (!isStreamPlaying || cameraPermissionState === 'requesting' || isSwitchingCamera) && (
                <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2 pointer-events-none">
                  <div className="w-12 h-12 rounded-full aurora-studio-ring flex items-center justify-center animate-spin">
                    <Aperture className="w-6 h-6 text-cyan-300" />
                  </div>
                </div>
              )
            )}
          </>
        ) : isHost ? (
          /* Host Permission Fallback (Never substitutes real camera video with avatar) */
          <div className="absolute inset-0 z-[5] aurora-canvas-dark flex flex-col items-center justify-center p-6 text-center">
            <div className="w-full max-w-sm rounded-3xl bg-slate-950/75 holo-border p-4 space-y-2.5">
              <div className="w-12 h-12 mx-auto rounded-2xl aurora-studio-ring bg-slate-950/70 flex items-center justify-center">
                <Camera className="w-6 h-6 text-cyan-300" />
              </div>
              <p className="text-sm font-bold text-white">{t.create.cameraPermissionTitle}</p>
              <p className="text-xs text-rose-200 leading-relaxed">
                {cameraError || t.live.cameraPermFallback}
              </p>
              <div className="rounded-2xl holo-glass p-3 text-start text-[11px] text-slate-200 space-y-1 leading-relaxed">
                {livePermissionSteps.map((step, idx) => (
                  <p key={idx}>{step}</p>
                ))}
              </div>
              <button
                type="button"
                data-no-tap
                onClick={() => void startCamera(facingMode)}
                className="w-full min-h-[42px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950"
              >
                {t.live.retryCameraBtn}
              </button>
            </div>
          </div>
        ) : (
          /* Viewer Room Visual (Real-time WebRTC Host Video/Audio + Fallback Avatar) */
          <div className="absolute inset-0 aurora-canvas-dark flex flex-col items-center justify-center p-6 text-center pointer-events-none">
            <SoloRemoteHostMedia
              stream={getRemoteStream(activeStream.hostId)}
              fitMode={liveFitMode}
              className={`absolute inset-0 z-[1] w-full h-full object-center pointer-events-none ${
                activeStream.hostCamOff ? 'opacity-0' : 'opacity-100'
              }`}
            />
            {(activeStream.hostCamOff ||
              !(
                getRemoteStream(activeStream.hostId)
                  ?.getVideoTracks()
                  .some((trk) => trk.readyState === 'live' && trk.enabled)
              )) && (
              <>
                <img
                  src={activeStream.host.avatarUrl}
                  alt={activeStream.host.displayName}
                  referrerPolicy="no-referrer"
                  className="relative z-[2] w-24 h-24 rounded-full object-cover border-2 border-cyan-300/75 shadow-[0_0_28px_rgba(34,211,238,0.38)]"
                />
                <p className="relative z-[2] mt-3 text-sm font-bold text-white">{activeStream.title}</p>
                <p className="relative z-[2] mt-1 text-xs text-cyan-200 max-w-xs">{t.live.viewerTapHint}</p>
              </>
            )}
          </div>
        )}

        {renderVisualFXOverlay()}

        {/* Magic Lex – Tap Tap Aurora Smooth Sequential Floating Layer (below Top Bar) */}
        <MagicLexTapLayer
          particles={magicLexParticles}
          flashes={tapFlashes}
          topBoundaryPx={magicTapTopBoundaryPx}
        />

        {/* Crystal Star Release Explosion Layer (fires only when >=100 taps and finger releases) */}
        <CrystalStarBurstCanvas
          bursts={crystalStarBursts}
          onBurstFinished={handleCrystalBurstFinished}
        />

        {/* =============================================================== */}
        {/* TOP BAR LIVE (TikTok Structure + JivLaw Aurora Glass)           */}
        {/* =============================================================== */}
        <div ref={topBarRef} className="relative z-10 pt-safe px-3 pt-2 space-y-1.5">
          {/* Row 1: Host Profile (Avatar + Display Name ONLY, zero pill/bg/box/@username) -> Total Tap -> Single 3x Tap Pill -> Release Count */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <img
                src={activeStream.host.avatarUrl}
                alt={resolveSenderNickname(activeStream.host.displayName, activeStream.host.username, 'Host')}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-cyan-300/80 shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
              />
              <div className="flex flex-col items-start min-w-0 leading-tight">
                <div className="flex items-center gap-1.5 min-w-0">
                  <p
                    data-testid="live-host-display-name"
                    className="text-xs sm:text-[13px] font-bold text-white truncate max-w-[132px] sm:max-w-[165px] [text-shadow:0_1px_6px_rgba(0,0,0,0.95)]"
                  >
                    {resolveSenderNickname(
                      activeStream.host.displayName,
                      activeStream.host.username,
                      'Host'
                    )}
                  </p>
                  <button
                    type="button"
                    data-no-tap
                    data-testid="live-fan-club-btn"
                    data-fan-club-member={isHost || isFanClubMember ? 'true' : 'false'}
                    onClick={(e) => {
                      e.stopPropagation();
                      closeSecondarySheets();
                      closeGiftDrawer();
                      setFanClubError(null);
                      setFanClubInsufficientStars(null);
                      if (currentUser) {
                        void refreshWalletBalance();
                      }
                      setShowFanClubSheet(true);
                    }}
                    aria-label={
                      isHost || isFanClubMember ? 'Anggota Aktif Klub Host' : 'Gabung Klub Host'
                    }
                    className="shrink-0 p-0.5 bg-transparent border-0 rounded-none shadow-none active:scale-95 transition-transform focus:outline-none"
                  >
                    <FanClubHeartVIcon isMember={isHost || isFanClubMember} className="w-6 h-6" />
                  </button>
                </div>

                {/* Total Tap Count directly below Display Name (compact format, zero shake/vibration) */}
                <div
                  data-testid="live-likes-counter"
                  aria-label={`Total tap ${activeStream.totalLikes}`}
                  className="mt-0.5 inline-flex items-center text-[11px] font-extrabold text-pink-100 tabular-nums [text-shadow:0_1px_6px_rgba(0,0,0,0.96)]"
                >
                  <span>{formatLiveLikes(activeStream.totalLikes)}</span>
                </div>

                {/* Single 3x Tap-Tap Aurora Crystal Pill directly below Total Tap Count (ZERO text/numbers inside) */}
                <div
                  data-testid="live-tap-progress-pill"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(100, tapSessionCount)}
                  aria-label="Progres tap aurora"
                  className={`mt-1 relative w-[144px] sm:w-[156px] h-3.5 rounded-full bg-slate-950/45 border border-pink-300/45 overflow-hidden ${
                    tapSessionCount >= 100 && !tapStreakReleased ? 'animate-tap-pill-full-blink' : ''
                  }`}
                >
                  <div
                    data-testid="live-tap-progress-fill"
                    style={{ width: `${Math.min(100, tapSessionCount)}%` }}
                    className="h-full rounded-full tap-pill-aurora-dots transition-[width] duration-150 ease-out will-change-[width]"
                  />
                </div>

                {/* Released Tap Count directly below the pill after finger release (>=100, exact integer without K/M) */}
                {releasedTapCount !== null && releasedTapCount >= 100 && (
                  <p
                    key={`rel-${tapReleaseAnimSeq}`}
                    data-testid="live-tap-release-count"
                    className="mt-0.5 text-[11px] font-black text-cyan-200 tabular-nums animate-tap-release-count-pop [text-shadow:0_1px_8px_rgba(0,0,0,0.98)]"
                  >
                    {releasedTapCount.toLocaleString('id-ID')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">

              <button
                type="button"
                onClick={() => {
                  loadRooms();
                  closeAllSheets();
                  setShowViewersSheet((v) => !v);
                }}
                aria-label={t.live.viewersAria}
                className="min-h-[34px] px-2.5 rounded-full bg-slate-950/45 border border-white/20 text-xs font-semibold text-white flex items-center gap-1 tabular-nums"
              >
                <Users className="w-3.5 h-3.5 text-cyan-300" />
                <span>{activeStream.viewerCount}</span>
              </button>

              <button
                type="button"
                onClick={handleShareLive}
                aria-label={t.live.shareLiveAria}
                className="relative min-h-[34px] min-w-[34px] rounded-full bg-slate-950/45 border border-white/20 text-white flex items-center justify-center"
              >
                <Share2 className="w-3.5 h-3.5" />
                {shareCount > 0 && (
                  <span className="absolute -bottom-1 -right-1 rounded-full bg-purple-500 px-1 text-[9px] font-bold text-white tabular-nums">
                    {shareCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleEndLive}
                aria-label={isHost ? t.live.endLiveAria : t.live.closeLiveAria}
                className="min-h-[34px] min-w-[34px] rounded-full bg-slate-950/45 border border-white/20 text-white hover:text-pink-300 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2: Live Connection Status (with 50%-smaller closed Peti Hadiah directly beneath) + Category | Rank & Real-time Tap Suka */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-1.5 min-w-0">
              <div className="flex flex-col items-start gap-1 shrink-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/45 border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-white shrink-0">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  <span>{wsConnected ? t.live.statusStable : t.live.statusConnecting}</span>
                </span>

                {showSmallChestButton && (
                  <LiveTreasureChestBadge
                    chestId={smallChestCandidate?.id}
                    isActive={smallChestCandidate?.status === 'active'}
                    remainingMs={chestRemainingMs}
                    onClick={() => {
                      closeAllSheets();
                      setShowChestStageModal(true);
                      if (smallChestCandidate?.status === 'opened') {
                        setShowStarRecipientsPopup(true);
                      }
                    }}
                  />
                )}

                {!isHost && (
                  <button
                    type="button"
                    data-no-tap
                    data-testid="live-follow-host-btn"
                    data-following={isFollowingHost ? 'true' : 'false'}
                    disabled={followPending}
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleFollowHost();
                    }}
                    aria-label={isFollowingHost ? t.live.followingHostAria : t.live.followHostAria}
                    className={`inline-flex items-center gap-1 bg-transparent border-0 px-0 py-0.5 text-[11px] font-bold tracking-tight transition active:scale-95 [text-shadow:0_1px_6px_rgba(0,0,0,0.96)] disabled:opacity-60 ${
                      isFollowingHost ? 'text-cyan-200' : 'text-pink-200 hover:text-white'
                    }`}
                  >
                    {isFollowingHost ? (
                      <>
                        <Check className="w-3 h-3 shrink-0" />
                        <span>{t.live.followingBtn}</span>
                      </>
                    ) : (
                      <span>{t.live.followBtn}</span>
                    )}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  loadRooms();
                  closeAllSheets();
                  setShowDiscoverRooms((v) => !v);
                }}
                className="rounded-full bg-slate-950/45 border border-white/15 px-2 py-0.5 text-[10px] font-medium text-cyan-100 inline-flex items-center gap-1 truncate"
              >
                <Flame className="w-3 h-3 text-pink-400 shrink-0" />
                <span className="truncate">{translateCategory(activeStream.category || activeCategory)}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-no-tap
                data-testid="live-top-star-balance"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!currentUser) {
                    onRequireAuth();
                    return;
                  }
                  void refreshWalletBalance();
                  handleOpenGiftForRecipient();
                }}
                aria-label={`Saldo Star ${displayWalletCoinsBalance ?? walletBalance ?? 0}`}
                className="rounded-full bg-slate-950/55 border border-amber-300/45 px-2 py-0.5 text-[10px] font-extrabold text-amber-200 inline-flex items-center gap-1 tabular-nums active:scale-95 transition-transform"
              >
                <Star className="w-3 h-3 text-amber-300 fill-amber-300 shrink-0" />
                <span>{formatNumber(Math.max(0, displayWalletCoinsBalance ?? walletBalance ?? 0))}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  loadRooms();
                  closeAllSheets();
                  setShowDiscoverRooms((v) => !v);
                }}
                className="rounded-full bg-slate-950/45 border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200 inline-flex items-center gap-1 tabular-nums"
              >
                <Crown className="w-3 h-3 text-amber-300" />
                <span>#{liveRank}</span>
              </button>
            </div>
          </div>
        </div>

        {/* =============================================================== */}
        {/* MAGIC LEX 3D VIRTUAL GIFT ANIMATION (Floating Left-Middle Stack) */}
        {/* =============================================================== */}
        <LiveGiftStageOverlay
          gift={activeGiftBanner}
          notifications={slideGiftNotifications}
          lightweightMode={giftQueueDepth >= 2}
          giftDrawerOpen={showGifts}
          onSelectSender={handleOpenGiftSenderProfile}
        />

        {/* Non-blocking Notice & Host Pending Guest Request Quick Strip */}
        <div className="relative z-20 px-3 space-y-1 pointer-events-none">
          {notice && (
            <div className="inline-block rounded-xl bg-slate-950/75 border border-cyan-400/35 px-3 py-1 text-[11px] text-cyan-100">
              {notice}
            </div>
          )}

          {isHost && guestRequests.length > 0 && (
            <div
              data-no-tap
              className="pointer-events-auto rounded-xl holo-glass holo-border px-3 py-1.5 flex items-center justify-between gap-2"
            >
              <span className="text-[11px] text-cyan-100 truncate">
                {fmt(t.live.guestRequestJoinStrip, { username: guestRequests[0].username })}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleGuestAction('accept', { userId: guestRequests[0].id })}
                  className="px-2 py-0.5 rounded-lg crystal-btn text-[10px] font-bold text-slate-950"
                >
                  {t.common.accept}
                </button>
                <button
                  type="button"
                  onClick={() => void handleGuestAction('reject', { userId: guestRequests[0].id })}
                  className="px-2 py-0.5 rounded-lg bg-white/15 text-[10px] text-white"
                >
                  {t.common.reject}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* =============================================================== */}
        {/* BOTTOM AREA: Backgroundless 6-Row Crisp Comments -> Input       */}
        {/* =============================================================== */}
        <div className="relative z-10 pb-safe px-3 pb-3 flex flex-col gap-1.5">
          {/* Join Notification Chip */}
          {joinBanner && (
            <div className="w-fit inline-flex items-center gap-1.5 rounded-lg bg-slate-950/35 px-2.5 py-0.5 text-[11px] text-cyan-200 drop-shadow">
              <Sparkles className="w-3 h-3 text-cyan-300 shrink-0" />
              <span>{joinBanner}</span>
            </div>
          )}

          {/* 6-Row Crisp Comment Area directly over video (zero background, zero box, zero overlay) */}
          <div
            ref={commentsScrollRef}
            data-testid="live-comments-viewport"
            onScroll={(e) => {
              const el = e.currentTarget;
              const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 22;
              if (isCommentsScrolledUp === atBottom) {
                setIsCommentsScrolledUp(!atBottom);
              }
            }}
            className="live-comments-viewport w-[78%] sm:w-[68%] max-w-[340px] bg-transparent px-0 pt-2 pb-1 overflow-y-auto overflow-x-hidden no-scrollbar scroll-smooth"
          >
            <div className="min-h-full flex flex-col justify-end gap-1 bg-transparent">
              {comments.length === 0 ? (
                <p className="inline-block bg-transparent px-0 py-0.5 text-[11px] text-white/95 [text-shadow:0_1px_5px_rgba(0,0,0,0.95),0_0_2px_rgba(0,0,0,0.9)]">
                  {t.live.welcomeLiveHint}
                </p>
              ) : (
                comments.slice(-24).map((c, idx, list) => (
                  <LiveCommentItemRow
                    key={c.id}
                    comment={c}
                    stream={activeStream}
                    currentUser={currentUser}
                    isHost={isHost}
                    hostBadgeLabel={t.live.hostBadge}
                    blockAriaLabel={fmt(t.live.blockUserAria, {
                      username: resolveLiveCommentAuthor(c, activeStream, currentUser).displayName,
                    })}
                    depthFromBottom={isCommentsScrolledUp ? undefined : list.length - 1 - idx}
                    animateEntry={idx === list.length - 1}
                    onSelectAuthorProfile={handleOpenCommentAuthorProfile}
                    onReplyToUser={(name) => setReplyToUser(name)}
                    onBlockUser={(uid) => void handleModerateUser(uid, 'block')}
                  />
                ))
              )}
            </div>
          </div>

          {replyToUser && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/45 border border-purple-300/45 px-2.5 py-0.5 text-[11px] text-purple-100">
              <span>{fmt(t.live.replyingToHost, { username: replyToUser })}</span>
              <button
                type="button"
                onClick={() => setReplyToUser(null)}
                aria-label={t.live.cancelReplyAria}
                className="text-white/80 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* TikTok LIVE Compact Bottom Navigation & Control Bar (Comment, Mic ON/OFF, Cam ON/OFF, Quick Gift, Gift, Share, More) */}
          <form onSubmit={handleSendComment} className="flex items-center gap-1">
            <div className="flex-1 min-w-0 relative flex items-center">
              <input
                type="text"
                disabled={!canTypeComment}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  !canTypeComment
                    ? t.live.commentsOffPlaceholder
                    : replyToUser
                    ? fmt(t.live.replyPlaceholder, { username: replyToUser })
                    : t.live.commentPlaceholder
                }
                className="w-full min-h-[40px] rounded-full bg-slate-950/45 border border-white/25 ps-3 pe-9 text-xs text-white placeholder:text-white/75 focus:outline-none focus:border-cyan-300/75"
              />
              {commentText.trim() && canTypeComment && (
                <button
                  type="submit"
                  aria-label={t.live.sendCommentAria}
                  className="absolute end-1 min-h-[30px] min-w-[30px] rounded-full crystal-btn text-slate-950 flex items-center justify-center"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {(isHost || isGuest) && (
              <>
                {/* Mikrofon ON/OFF */}
                <button
                  type="button"
                  data-no-tap
                  data-testid="live-bottom-mic-btn"
                  onClick={() => {
                    if (isHost) {
                      handleToggleMic();
                    } else {
                      void toggleGuestMic();
                    }
                  }}
                  aria-label={
                    (isHost ? micMuted : guestMicMuted) ? t.live.micOffAria : t.live.micOnAria
                  }
                  className={`min-h-[40px] min-w-[36px] sm:min-w-[38px] rounded-full border flex items-center justify-center shrink-0 transition active:scale-95 ${
                    (isHost ? micMuted : guestMicMuted)
                      ? 'bg-rose-500/40 border-rose-300/60 text-rose-100'
                      : 'bg-slate-950/45 border-white/20 text-cyan-200 hover:bg-white/10'
                  }`}
                >
                  {(isHost ? micMuted : guestMicMuted) ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>

                {/* Kamera ON/OFF */}
                <button
                  type="button"
                  data-no-tap
                  data-testid="live-bottom-cam-btn"
                  onClick={() => {
                    if (isHost) {
                      handleToggleHostCam();
                    } else {
                      void toggleGuestCam();
                    }
                  }}
                  aria-label={
                    (isHost ? hostCamOff : guestCamOff) ? 'Nyalakan kamera' : 'Matikan kamera'
                  }
                  className={`min-h-[40px] min-w-[36px] sm:min-w-[38px] rounded-full border flex items-center justify-center shrink-0 transition active:scale-95 ${
                    (isHost ? hostCamOff : guestCamOff)
                      ? 'bg-rose-500/40 border-rose-300/60 text-rose-100'
                      : 'bg-slate-950/45 border-white/20 text-cyan-200 hover:bg-white/10'
                  }`}
                >
                  {(isHost ? hostCamOff : guestCamOff) ? (
                    <VideoOff className="w-4 h-4" />
                  ) : (
                    <Video className="w-4 h-4" />
                  )}
                </button>
              </>
            )}

            {/* Hadiah Cepat (mengirim hadiah pilihan terakhir) */}
            <button
              type="button"
              onClick={() => handleQuickStarGiftTap()}
              aria-label={`Hadiah Cepat ${quickStarGiftItem.displayName}`}
              title={`Hadiah Cepat: ${quickStarGiftItem.displayName}`}
              className="relative min-h-[40px] min-w-[34px] sm:min-w-[38px] p-0 bg-transparent border-0 rounded-none flex items-center justify-center shrink-0 active:scale-90 transition-transform touch-manipulation select-none"
            >
              <img
                src={quickStarGiftItem.catalogGift.imageUrl || '/assets/crystal-star.png'}
                alt={`Hadiah Cepat ${quickStarGiftItem.displayName}`}
                draggable={false}
                className="w-8 h-8 object-contain select-none drop-shadow-[0_2px_10px_rgba(96,165,250,0.8)]"
              />
              <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 px-1 rounded-md bg-slate-950/85 border border-amber-300/70 text-[9px] font-black text-amber-200 leading-tight tabular-nums shadow">
                {quickStarGiftItem.unitCoins}
              </span>
            </button>

            {/* Hadiah — Ikon Kado Futuristik Aurora */}
            <button
              type="button"
              data-no-tap
              data-gift-toggle-btn="true"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onClick={(e) => handleToggleGiftDrawer(e)}
              aria-label={t.live.giftsBtnAria}
              aria-expanded={showGifts}
              className="min-h-[40px] min-w-[34px] sm:min-w-[38px] p-0 bg-transparent border-0 rounded-none flex items-center justify-center shrink-0 active:scale-95 transition-transform touch-manipulation select-none"
            >
              <img
                src="/assets/gift-lab-button-icon.png"
                alt={t.live.giftsBtnAria}
                draggable={false}
                className="w-8 h-8 object-contain select-none drop-shadow-[0_2px_10px_rgba(168,85,247,0.75)]"
              />
            </button>

            {/* Bagikan LIVE */}
            <button
              type="button"
              data-no-tap
              data-testid="live-bottom-share-btn"
              onClick={() => void handleShareLive()}
              aria-label={t.live.shareLiveAria}
              className="min-h-[40px] min-w-[36px] sm:min-w-[38px] rounded-full bg-slate-950/45 border border-white/20 text-purple-200 hover:bg-white/10 flex items-center justify-center shrink-0 active:scale-95 transition"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Pengaturan & Fitur Lainnya */}
            <button
              type="button"
              onClick={() => {
                const next = !showMoreMenu;
                closeAllSheets();
                setShowMoreMenu(next);
              }}
              aria-label={t.live.moreBtnAria}
              className="min-h-[40px] min-w-[36px] sm:min-w-[38px] rounded-full bg-slate-950/45 border border-white/20 text-white flex items-center justify-center shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* =============================================================== */}
        {/* FLOATING GLASS DRAWERS (Compact, Never Block Permanent Stage)   */}
        {/* =============================================================== */}

        {/* DRAWER: Jelajahi & Peringkat LIVE */}
        {showDiscoverRooms && (
          <div
            data-no-tap
            className="absolute inset-x-3 top-24 z-30 rounded-2xl holo-glass holo-border p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white">{t.live.discoverRoomsTitle}</p>
              <button
                type="button"
                onClick={() => setShowDiscoverRooms(false)}
                aria-label={t.common.close}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-52 overflow-y-auto space-y-1.5">
              {streams.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleJoinAsViewer(s)}
                  className={`w-full rounded-xl p-2 flex items-center justify-between text-start transition ${
                    s.id === activeStream.id
                      ? 'bg-cyan-400/20 border border-cyan-300/35'
                      : 'bg-white/10 hover:bg-white/15'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-bold text-amber-300 w-5">#{idx + 1}</span>
                    <img
                      src={s.host.avatarUrl}
                      alt={s.host.displayName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{s.host.displayName}</p>
                      <p className="text-[10px] text-cyan-200 truncate">
                        {fmt(t.live.viewersLikesSummary, { viewers: s.viewerCount, likes: formatLiveLikes(s.totalLikes) })}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-pink-300 shrink-0">
                    {s.id === activeStream.id ? t.live.roomActiveBadge : t.live.roomJoinBadge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* DRAWER: Daftar Penonton & Moderasi Host */}
        {showViewersSheet && (
          <div
            data-no-tap
            className="absolute inset-x-3 bottom-16 z-30 rounded-2xl holo-glass holo-border p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white">
                {fmt(t.live.viewersSheetTitle, { count: activeStream.viewerCount })}
              </p>
              <button
                type="button"
                onClick={() => setShowViewersSheet(false)}
                aria-label={t.common.close}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1.5">
              {(activeStream.viewers && activeStream.viewers.length > 0
                ? activeStream.viewers
                : [activeStream.host]
              ).map((v) => (
                <div
                  key={v.id}
                  className="rounded-xl bg-white/10 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={v.avatarUrl}
                      alt={v.displayName}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{v.displayName}</p>
                      <p className="text-[10px] text-cyan-200 truncate">@{v.username}</p>
                    </div>
                  </div>
                  {v.id === activeStream.hostId ? (
                    <span className="text-[10px] font-bold text-amber-300">{t.live.hostBadge}</span>
                  ) : (
                    isHost && (
                      <button
                        type="button"
                        onClick={() => void handleModerateUser(v.id, 'block')}
                        className="px-2 py-1 rounded-lg bg-rose-500/25 border border-rose-400/40 text-[10px] font-semibold text-rose-200 flex items-center gap-1"
                      >
                        <Ban className="w-3 h-3" />
                        <span>{t.live.blockUserBtn}</span>
                      </button>
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DRAWER: Multi-Guest & Undang Tamu (2 / 4 / 6 / 9 Kotak, Daftar Penonton, Undangan 30d, Permintaan, Peserta Aktif) */}
        {showGuestsSheet && (
          <div
            data-no-tap
            data-testid="multiguest-management-sheet"
            className="absolute inset-x-3 bottom-16 z-30 rounded-2xl holo-glass holo-border p-3.5 space-y-3 max-h-[68dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-300" />
                <span>
                  Multi-Guest ({1 + activeStream.guests.length}/{activeStream.multiGuest?.boxCount || 4})
                </span>
                {targetInviteSlotIndex !== null && targetInviteSlotIndex >= 0 && (
                  <span className="text-[10px] font-semibold text-cyan-200">
                    · Kotak {targetInviteSlotIndex + 1}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setTargetInviteSlotIndex(null);
                  setShowGuestsSheet(false);
                }}
                aria-label={t.common.close}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!isHost ? (
              currentUser && activeStream.guests.some((g) => g.id === currentUser.id) ? (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-cyan-100">
                    Anda sedang berada di panggung Multi-Guest bersama {activeStream.host.displayName}.
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleGuestMic()}
                      className={`min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                        guestMicMuted ? 'bg-rose-500/30 text-rose-100' : 'bg-white/10 text-white'
                      }`}
                    >
                      {guestMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-cyan-300" />}
                      <span>{guestMicMuted ? 'Mic Mati' : 'Mic Hidup'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleGuestCam()}
                      className={`min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1 ${
                        guestCamOff ? 'bg-rose-500/30 text-rose-100' : 'bg-white/10 text-white'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5 text-cyan-300" />
                      <span>{guestCamOff ? 'Kamera Off' : 'Kamera On'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void flipGuestCamera()}
                      className="min-h-[38px] rounded-xl bg-white/10 text-xs font-semibold text-white flex items-center justify-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Putar</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGuestsSheet(false);
                      void handleGuestAction('remove', { userId: currentUser.id });
                    }}
                    className="w-full min-h-[40px] rounded-xl bg-rose-500/80 text-xs font-bold text-white"
                  >
                    Keluar dari Panggung
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-200">
                    {fmt(t.live.guestAskToJoin, { username: activeStream.host.username })}
                  </p>
                  <button
                    type="button"
                    disabled={!allowGuests}
                    onClick={() => void handleGuestAction('request')}
                    className="w-full min-h-[42px] rounded-xl crystal-btn text-xs font-bold text-slate-950 disabled:opacity-50"
                  >
                    {allowGuests ? t.live.requestGuestBtn : t.live.guestsClosedBtn}
                  </button>
                </div>
              )
            ) : (
              <>
                {/* Pengaturan Jumlah Kotak (2 / 4 / 6 / 9) & Status Panggung */}
                <div className="rounded-xl bg-white/5 border border-cyan-300/20 p-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-cyan-100">Kotak Panggung</span>
                    {([2, 4, 6, 9] as MultiGuestBoxCount[]).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        data-testid={`sheet-boxcount-${cnt}`}
                        onClick={() => void handleConfigureMultiGuest({ boxCount: cnt, enabled: true })}
                        className={`min-w-[28px] h-[26px] px-1.5 rounded-lg text-[11px] font-bold tabular-nums transition ${
                          (activeStream.multiGuest?.boxCount || 4) === cnt && activeStream.multiGuest?.enabled
                            ? 'crystal-btn text-slate-950'
                            : 'bg-white/10 text-slate-200 hover:bg-white/20'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleConfigureMultiGuest({
                        enabled: !activeStream.multiGuest?.enabled,
                        forceClose: Boolean(activeStream.multiGuest?.enabled && activeStream.guests.length > 0),
                      })
                    }
                    className={`px-2.5 h-[26px] rounded-lg text-[10px] font-bold ${
                      activeStream.multiGuest?.enabled
                        ? 'bg-cyan-400/25 border border-cyan-300/50 text-cyan-100'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {activeStream.multiGuest?.enabled ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>

                {/* Daftar Penonton Aktif untuk Diundang langsung (+) */}
                {(() => {
                  const invitableViewers = (activeStream.viewers || []).filter(
                    (v) =>
                      v.id !== activeStream.hostId &&
                      !activeStream.guests.some((g) => g.id === v.id) &&
                      !(activeStream.blockedUserIds || []).includes(v.id)
                  );
                  const pendingInvites = (activeStream.guestInvites || []).filter(
                    (inv) => inv.status === 'pending' && Date.parse(inv.expiresAt) > Date.now()
                  );
                  return invitableViewers.length > 0 ? (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold text-cyan-200">
                        Penonton Aktif ({invitableViewers.length})
                      </p>
                      <div className="max-h-36 overflow-y-auto space-y-1.5">
                        {invitableViewers.map((viewer) => {
                          const pendingInv = pendingInvites.find((inv) => inv.targetUserId === viewer.id);
                          const secsLeft = pendingInv
                            ? Math.max(0, Math.ceil((Date.parse(pendingInv.expiresAt) - Date.now()) / 1000))
                            : 0;
                          return (
                            <div
                              key={viewer.id}
                              className="rounded-xl bg-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={viewer.avatarUrl}
                                  alt={viewer.displayName || viewer.username}
                                  referrerPolicy="no-referrer"
                                  className="w-7 h-7 rounded-full object-cover shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-white truncate">
                                    {viewer.displayName || viewer.username}
                                  </p>
                                  <p className="text-[10px] text-slate-300 truncate">@{viewer.username}</p>
                                </div>
                              </div>
                              {pendingInv ? (
                                <button
                                  type="button"
                                  onClick={() => void handleCancelGuestInvite(pendingInv.id)}
                                  className="px-2.5 py-1 rounded-lg bg-amber-400/20 border border-amber-300/40 text-[10px] font-semibold text-amber-200 shrink-0 tabular-nums"
                                >
                                  Menunggu ({secsLeft}d) · Batal
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  data-testid={`invite-viewer-${viewer.id}`}
                                  onClick={() =>
                                    void handleGuestAction('invite', { userId: viewer.id })
                                  }
                                  className="px-2.5 py-1 rounded-lg crystal-btn text-[10px] font-bold text-slate-950 flex items-center gap-1 shrink-0"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Undang</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null;
                })()}

                {/* Undang manual via username */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (inviteName.trim()) {
                      void handleGuestAction('invite', { username: inviteName.trim() });
                    }
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder={t.live.inviteGuestPlaceholder}
                    className="flex-1 min-h-[38px] rounded-xl bg-white/10 border border-white/15 px-3 text-xs text-white placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    className="px-3 rounded-xl crystal-btn text-xs font-bold text-slate-950 flex items-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{t.live.inviteGuestBtn}</span>
                  </button>
                </form>

                {guestRequests.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold text-cyan-200">{t.live.incomingRequestsLabel}</p>
                    {guestRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl bg-white/10 px-2.5 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={req.avatarUrl}
                            alt={req.username}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="text-xs text-white truncate">@{req.username}</span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => void handleGuestAction('accept', { userId: req.id })}
                            className="px-2 py-1 rounded-lg crystal-btn text-[10px] font-bold text-slate-950"
                          >
                            {t.common.accept}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleGuestAction('reject', { userId: req.id })}
                            className="px-2 py-1 rounded-lg bg-white/15 text-[10px] text-white"
                          >
                            {t.common.reject}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeStream.guests.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold text-pink-200">{t.live.guestsOnStageLabel}</p>
                    {activeStream.guests.map((g) => {
                      const isMicMuted = Boolean(g.micMuted || g.hostForcedMicMuted);
                      const isCamOff = Boolean(g.camOff || g.hostForcedCamOff);
                      return (
                        <div
                          key={g.id}
                          className="rounded-xl bg-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">
                              {g.displayName || g.username} (@{g.username})
                            </p>
                            <p className="text-[10px] text-slate-300 tabular-nums">
                              ★ {g.starsCount ?? 0} · {g.followPoints ?? 0}p
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void handleHostGuestMediaControl(g.id, { micMuted: !isMicMuted })
                              }
                              aria-label={isMicMuted ? 'Nyalakan mic tamu' : 'Bisukan mic tamu'}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                isMicMuted ? 'bg-rose-500/70 text-white' : 'bg-white/10 text-cyan-200'
                              }`}
                            >
                              {isMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleHostGuestMediaControl(g.id, { camOff: !isCamOff })
                              }
                              aria-label={isCamOff ? 'Izinkan kamera tamu' : 'Matikan kamera tamu'}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                isCamOff ? 'bg-rose-500/70 text-white' : 'bg-white/10 text-cyan-200'
                              }`}
                            >
                              {isCamOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleGuestAction('remove', { userId: g.id })}
                              className="px-2 h-7 rounded-lg bg-rose-500/25 text-[10px] text-rose-200 font-semibold"
                            >
                              {t.live.removeGuestBtn}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* DRAWER: PK Battle (2-Host Kiri-vs-Kanan) */}
        {showPkSheet && (
          <div
            data-no-tap
            className="absolute inset-x-3 bottom-16 z-30 rounded-2xl holo-glass holo-border p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-pink-300" />
                <span>{t.live.pkSheetTitle}</span>
              </p>
              <button
                type="button"
                onClick={() => setShowPkSheet(false)}
                aria-label={t.common.close}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pkState?.active ? (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-white/10 p-3 flex items-center justify-between text-xs text-white">
                  <span>{fmt(t.live.pkYourScore, { score: pkState.hostScore })}</span>
                  <span className="font-mono text-amber-300">
                    {pkState.roundNumber ? `R${pkState.roundNumber} · ` : ''}
                    {formatDurationClock(pkRemainingSec)}
                  </span>
                  <span>{fmt(t.live.pkOpponentScore, { score: pkState.opponentScore })}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handlePkAction('support_opponent', { points: 50 })}
                    className="min-h-[38px] rounded-xl bg-pink-500/30 border border-pink-300/50 text-xs font-semibold text-pink-100"
                  >
                    {t.live.pkSupportPlus50}
                  </button>
                  {isHost && (
                    <button
                      type="button"
                      onClick={() => void handlePkAction('end')}
                      className="min-h-[38px] rounded-xl bg-white/15 text-xs font-bold text-white"
                    >
                      {t.live.pkEndBtn}
                    </button>
                  )}
                </div>
              </div>
            ) : pkState && !pkState.active && isHost ? (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-white/10 p-3 flex items-center justify-between text-xs text-white">
                  <span>
                    {fmt(t.live.pkRoundLabel || 'Ronde {round}', {
                      round: pkState.roundNumber || 1,
                    })}{' '}
                    · {pkState.hostScore} - {pkState.opponentScore}
                  </span>
                  <span className="font-bold text-amber-300 tabular-nums">
                    WIN {Math.max(0, hostPkWins)}
                  </span>
                </div>
                {Array.isArray(pkState.roundsHistory) && pkState.roundsHistory.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {pkState.roundsHistory.map((r) => (
                      <span
                        key={r.roundId}
                        className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-semibold text-slate-200 tabular-nums"
                      >
                        R{r.roundNumber}: {r.hostScore}-{r.opponentScore}
                      </span>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={pkActionPending}
                    onClick={() => void handlePkAction('clear')}
                    className="min-h-[40px] rounded-xl bg-white/15 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {t.live.pkCloseSeriesBtn || 'TUTUP'}
                  </button>
                  <button
                    type="button"
                    disabled={pkActionPending}
                    onClick={() =>
                      void handlePkAction('next_round', {
                        durationSeconds: pkState.durationSeconds || pkDurationChoice,
                      })
                    }
                    className="min-h-[40px] rounded-xl crystal-btn text-xs font-extrabold text-slate-950 disabled:opacity-50"
                  >
                    {t.live.pkContinueBtn || 'LANJUT'}
                  </button>
                </div>
              </div>
            ) : isHost ? (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={pkOpponentName}
                  onChange={(e) => setPkOpponentName(e.target.value)}
                  placeholder={t.live.pkOpponentPlaceholder}
                  className="w-full min-h-[38px] rounded-xl bg-white/10 border border-white/15 px-3 text-xs text-white"
                />
                <div className="flex items-center gap-2">
                  {([180, 300] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setPkDurationChoice(sec)}
                      className={`flex-1 min-h-[34px] rounded-xl text-xs font-semibold ${
                        pkDurationChoice === sec ? 'bg-cyan-400/30 border border-cyan-300/60 text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {fmt(t.live.pkDurationOption, { mins: sec / 60 })}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={pkActionPending}
                  onClick={() =>
                    void handlePkAction('start', {
                      opponentUsername: pkOpponentName,
                      durationSeconds: pkDurationChoice,
                    })
                  }
                  className="w-full min-h-[42px] rounded-xl crystal-btn text-xs font-bold text-slate-950 disabled:opacity-50"
                >
                  {t.live.pkStartBtn}
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-300">{t.live.pkNotStartedHost}</p>
            )}
          </div>
        )}

        {/* DRAWER: Efek 3D, Filter, Beauty & Virtual BG */}
        {showEffectsSheet && (
          <div
            data-no-tap
            className="absolute inset-x-3 bottom-16 z-30 rounded-2xl holo-glass holo-border p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>{t.live.effectsSheetTitle}</span>
              </p>
              <button
                type="button"
                onClick={() => setShowEffectsSheet(false)}
                aria-label={t.common.close}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-200">{t.live.visualFilterLabel}</span>
              <button
                type="button"
                onClick={() => void handleSyncRoomSettings({ beautyEnabled: !beautyEnabled })}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
                  beautyEnabled ? 'bg-pink-500/35 border border-pink-300/50 text-pink-100' : 'bg-white/10 text-slate-300'
                }`}
              >
                {fmt(t.live.beautyStatusLabel, { status: beautyEnabled ? t.live.statusOn : t.live.statusOff })}
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {Object.entries(LIVE_FILTERS).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => void handleSyncRoomSettings({ filterPreset: key })}
                  className={`min-h-[32px] px-3 rounded-lg text-[11px] font-semibold shrink-0 ${
                    filterPreset === key ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {translateFilterLabel(cfg.label)}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-200">{t.live.holoEffectsLabel}</span>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {HOLO_EFFECTS.map((ef) => (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => void handleSyncRoomSettings({ effectPreset: ef.id })}
                    className={`min-h-[32px] px-3 rounded-lg text-[11px] font-semibold shrink-0 ${
                      effectPreset === ef.id ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {translateFilterLabel(ef.label)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-200">{t.live.virtualFrameLabel}</span>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {VIRTUAL_BACKGROUNDS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => void handleSyncRoomSettings({ virtualBg: bg.id })}
                    className={`min-h-[32px] px-3 rounded-lg text-[11px] font-semibold shrink-0 ${
                      virtualBg === bg.id ? 'crystal-btn text-slate-950' : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {translateFilterLabel(bg.label)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {renderUnifiedGiftDrawer()}

        {/* DRAWER: Pengaturan LIVE & Kontrol Tambahan */}
        {showMoreMenu && (
          <div
            data-no-tap
            className="absolute inset-x-3 bottom-16 z-30 rounded-2xl holo-glass holo-border p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-300" />
                <span>{t.live.moreMenuTitle}</span>
              </p>
              <button
                type="button"
                onClick={() => setShowMoreMenu(false)}
                aria-label={t.common.close}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {isHost && (
                <>
                  <button
                    type="button"
                    data-testid="live-settings-flip-camera"
                    onClick={handleFlipCamera}
                    disabled={isSwitchingCamera}
                    className="rounded-xl bg-white/10 hover:bg-white/15 border border-cyan-300/25 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white disabled:opacity-65 transition"
                  >
                    <RefreshCw className={`w-4 h-4 text-cyan-300 ${isSwitchingCamera ? 'animate-spin' : ''}`} />
                    <span>{t.live.flipCameraLabel}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="live-settings-toggle-mic"
                    onClick={handleToggleMic}
                    className={`rounded-xl py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] border transition ${
                      micMuted
                        ? 'bg-rose-500/20 border-rose-300/45 text-rose-100'
                        : 'bg-white/10 hover:bg-white/15 border-cyan-300/25 text-white'
                    }`}
                  >
                    {micMuted ? <MicOff className="w-4 h-4 text-rose-300" /> : <Mic className="w-4 h-4 text-cyan-300" />}
                    <span>{micMuted ? t.live.micOffLabel : t.live.micOnLabel}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="live-settings-toggle-cam"
                    onClick={handleToggleHostCam}
                    className={`rounded-xl py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] border transition ${
                      hostCamOff
                        ? 'bg-rose-500/20 border-rose-300/45 text-rose-100'
                        : 'bg-white/10 hover:bg-white/15 border-cyan-300/25 text-white'
                    }`}
                  >
                    {hostCamOff ? <VideoOff className="w-4 h-4 text-rose-300" /> : <Video className="w-4 h-4 text-cyan-300" />}
                    <span>{hostCamOff ? 'Kamera Off' : 'Kamera On'}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setLiveFitMode((m) => (m === 'contain' ? 'cover' : 'contain'))}
                className="rounded-xl bg-white/10 hover:bg-white/15 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white"
              >
                <Maximize2 className="w-4 h-4 text-purple-300" />
                <span>{liveFitMode === 'contain' ? t.live.ratioOriginalLabel : t.live.ratioFullscreenLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMoreMenu(false);
                  setShowViewersSheet(true);
                }}
                className="rounded-xl bg-white/10 hover:bg-white/15 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white"
              >
                <Users className="w-4 h-4 text-cyan-300" />
                <span>{t.live.viewersLabel}</span>
              </button>

              <button
                type="button"
                onClick={handleShareLive}
                className="rounded-xl bg-white/10 hover:bg-white/15 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white"
              >
                <Share2 className="w-4 h-4 text-pink-300" />
                <span>{t.live.shareLabel}</span>
              </button>

              {isHost && (
                <button
                  type="button"
                  onClick={() => {
                    if (!recordLiveEnabled && streamRef.current) {
                      setRecordLiveEnabled(true);
                      startLiveRecording(streamRef.current);
                      showTempNotice(t.live.recordingStartedNotice);
                    } else {
                      showTempNotice(
                        mediaRecorderRef.current ? t.live.recordingRunningNotice : t.live.recordingReadyNotice
                      );
                    }
                  }}
                  className="rounded-xl bg-white/10 hover:bg-white/15 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white"
                >
                  <Video className="w-4 h-4 text-amber-300" />
                  <span>{recordLiveEnabled ? t.live.recordingLabel : t.live.recordLiveLabel}</span>
                </button>
              )}

              {/* Dipindah dari bar bawah: Undang Tamu (Profil +), Multi-Guest (2/4/6/9), PK Battle (2 Pedang), Efek & Filter */}
              <button
                type="button"
                onClick={() => {
                  closeAllSheets();
                  setTargetInviteSlotIndex(null);
                  setShowGuestsSheet(true);
                }}
                aria-label={t.live.guestsBtnAria}
                className="relative rounded-xl bg-white/10 hover:bg-white/15 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white"
              >
                <UserPlus className="w-4 h-4 text-cyan-200" />
                <span className="truncate max-w-full text-center">{t.live.guestsBtnAria}</span>
                {isHost && guestRequests.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-pink-500 text-[9px] font-bold text-white flex items-center justify-center">
                    {guestRequests.length}
                  </span>
                )}
              </button>

              {isHost && (
                <button
                  type="button"
                  data-testid="live-more-multiguest-toggle"
                  onClick={() => {
                    closeAllSheets();
                    if (activeStream.multiGuest?.enabled) {
                      setShowGuestsSheet(true);
                    } else {
                      void handleConfigureMultiGuest({ enabled: true, boxCount: 4 });
                    }
                  }}
                  aria-label="Multi-Guest LIVE"
                  className={`rounded-xl py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white ${
                    activeStream.multiGuest?.enabled
                      ? 'bg-cyan-400/25 border border-cyan-300/50 text-cyan-100'
                      : 'bg-white/10 hover:bg-white/15'
                  }`}
                >
                  <Users className="w-4 h-4 text-cyan-300" />
                  <span className="truncate max-w-full text-center">
                    {activeStream.multiGuest?.enabled
                      ? `Multi-Guest (${activeStream.multiGuest.boxCount})`
                      : 'Multi-Guest'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  unlockGiftAudio();
                  closeAllSheets();
                  setShowPkSheet(true);
                }}
                aria-label={t.live.pkBtnAria}
                className={`rounded-xl py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white ${
                  pkState?.active
                    ? 'bg-gradient-to-r from-cyan-500/45 to-pink-500/45 border border-pink-300/60'
                    : 'bg-white/10 hover:bg-white/15'
                }`}
              >
                <Swords className="w-4 h-4 text-pink-300" />
                <span className="truncate max-w-full text-center">{t.live.pkBtnAria}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  closeAllSheets();
                  setShowEffectsSheet(true);
                }}
                aria-label={t.live.effectsBtnAria}
                className="rounded-xl bg-white/10 hover:bg-white/15 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-white"
              >
                <Sparkles className="w-4 h-4 text-purple-200" />
                <span className="truncate max-w-full text-center">{t.live.effectsBtnAria}</span>
              </button>

              {isHost && (
                <button
                  type="button"
                  data-testid="live-more-peti-hadiah-btn"
                  onClick={() => {
                    closeAllSheets();
                    void refreshWalletBalance();
                    if (activeStreamId) void fetchTreasureChestsForStream(activeStreamId);
                    setChestConfigMode('host');
                  }}
                  aria-label="Peti Hadiah"
                  className="rounded-xl bg-cyan-400/15 border border-cyan-300/35 hover:bg-cyan-400/25 py-2.5 px-2 flex flex-col items-center gap-1 text-[11px] text-cyan-100"
                >
                  <img
                    src={JIVLO_TREASURE_CHEST_IMAGE_URL}
                    alt="Peti Hadiah"
                    className="w-5 h-5 object-contain"
                  />
                  <span className="truncate max-w-full text-center font-semibold">Peti Hadiah</span>
                </button>
              )}
            </div>

            {isHost && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-200">{t.live.allowViewerComments}</span>
                  <button
                    type="button"
                    onClick={() => void handleSyncRoomSettings({ allowComments: !allowComments })}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                      allowComments ? 'bg-cyan-400/25 text-cyan-100' : 'bg-rose-500/30 text-rose-200'
                    }`}
                  >
                    {allowComments ? t.live.statusOn : t.live.allowCommentsOff}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-200">{t.live.allowGuestRequests}</span>
                  <button
                    type="button"
                    onClick={() => void handleSyncRoomSettings({ allowGuests: !allowGuests })}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                      allowGuests ? 'bg-cyan-400/25 text-cyan-100' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {allowGuests ? t.live.allowedLabel : t.live.closedLabel}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <TreasureChestStageModal
        open={showChestStageModal}
        chest={activeChest || stageChest}
        remainingMs={chestRemainingMs}
        isOpeningBurst={isChestOpeningBurst}
        currentUserId={currentUser?.id || null}
        isHost={isHost}
        isSimulation={isChestSimulationMode}
        myTapCount={myChestTapCount}
        joining={chestJoining}
        unlocking={chestUnlocking}
        claimingRemaining={chestClaiming}
        cancelling={chestCancelling}
        onJoin={(id) => void handleJoinTreasureChest(id)}
        onUnlockChest={(id) => void handleUnlockTreasureChest(id)}
        onClaimRemaining={(id) => void handleClaimRemainingChest(id)}
        onTapTimer={handleTapTreasureChest}
        onCancel={(id) => void handleCancelTreasureChest(id)}
        onFastForwardSimulation={isChestSimulationMode ? handleFastForwardSimChest : undefined}
        onClose={() => setShowChestStageModal(false)}
      />
      <StarRecipientsHistoryPopup
        open={showStarRecipientsPopup}
        chest={stageChest}
        onClose={() => setShowStarRecipientsPopup(false)}
      />
      <TreasureChestConfigModal
        open={chestConfigMode !== null}
        mode={chestConfigMode || (isHost ? 'host' : 'viewer_gift')}
        hostName={activeStream.host.displayName}
        availableStars={isChestSimulationMode ? simCoinsBalance : displayWalletCoinsBalance}
        isSimulation={isChestSimulationMode}
        activeChest={activeChest}
        historyChests={chestHistory}
        auditLogs={chestAuditLogs}
        submitting={chestSubmitting}
        cancelling={chestCancelling}
        onCreateChest={handleCreateTreasureChest}
        onCancelActiveChest={(id) => void handleCancelTreasureChest(id)}
        onInspectActiveChest={() => {
          setChestConfigMode(null);
          setShowChestStageModal(true);
        }}
        onOpenTopUp={() => {
          setChestConfigMode(null);
          onOpenTopUp?.();
        }}
        onClose={() => setChestConfigMode(null)}
      />
      <FanClubBottomSheet
        open={showFanClubSheet}
        isHost={isHost}
        hostName={resolveSenderNickname(activeStream.host.displayName, activeStream.host.username, 'Host')}
        hostAvatar={activeStream.host.avatarUrl}
        membersCount={fanClubMembersCount}
        membership={myFanClubMembership}
        walletBalance={walletCoinsBalance}
        submitting={fanClubPending}
        errorMessage={fanClubError}
        insufficientRequiredStars={fanClubInsufficientStars}
        onJoinLevel={(level) => void submitFanClubPayment('join', level)}
        onUpgradeLevel={(level) => void submitFanClubPayment('upgrade', level)}
        onOpenTopUp={() => {
          setShowFanClubSheet(false);
          onOpenTopUp?.();
        }}
        onClose={() => {
          setFanClubError(null);
          setFanClubInsufficientStars(null);
          setShowFanClubSheet(false);
        }}
      />
      <FanClubCelebrationOverlay
        celebration={fanClubCelebration}
        onComplete={handleFanClubCelebrationComplete}
      />
      <GuestInvitePopupModal
        invite={incomingGuestInvite}
        submitting={guestInviteActionPending}
        onAccept={(inviteId) => void handleRespondGuestInvite(inviteId, 'accept_invite')}
        onDecline={(inviteId) => void handleRespondGuestInvite(inviteId, 'decline_invite')}
        onExpired={handleInviteExpired}
      />
      {renderGiftSenderProfileOverlay()}
      {showVisualEngineLab && (
        <React.Suspense fallback={null}>
          <LazyVisualEngineLabModal
            open={showVisualEngineLab}
            onClose={() => setShowVisualEngineLab(false)}
            initialTab="lion_demo"
          />
        </React.Suspense>
      )}
    </div>
  );
};

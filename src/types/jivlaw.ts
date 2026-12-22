export type AppPage =
  | 'feed'
  | 'discover'
  | 'market'
  | 'create'
  | 'templates'
  | 'merge'
  | 'editor'
  | 'publish'
  | 'live'
  | 'inbox'
  | 'profile'
  | 'wallet'
  | 'settings'
  | 'shop';

export type MergeTransitionType = 'none' | 'fade' | 'dissolve' | 'slide';

export interface MergeClipDraft {
  id: string;
  file: File;
  objectUrl: string;
  name: string;
  sizeBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
  trimStart: number;
  trimEnd: number;
  thumbnailUrl: string;
}

export type FeedTab = 'live' | 'foryou' | 'following';

export interface UserProfile {
  id: string;
  email?: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  isPrivate: boolean;
  emailVerified: boolean;
  role?: 'admin' | 'user';
  isAdmin?: boolean;
  supabaseUserId?: string;
  isOfficial?: boolean;
  officialUrl?: string;
  followersCount: number;
  followingCount: number;
  starsCount: number;
  isFollowing?: boolean;
  isFanClubMember?: boolean;
  fanClubMembersCount?: number;
  myFanClubMembership?: FanClubMembershipRecord | null;
  pkWins?: number;
  isBlocked?: boolean;
  createdAt: string;
}

export interface AudioOwnerSummary {
  id: string;
  ownerId?: string;
  userId?: string;
  username?: string;
  displayName: string;
  avatarUrl: string;
  bio?: string;
  followersCount?: number;
  isFollowing?: boolean;
  hasProfile?: boolean;
  sourceType?: 'user' | 'official' | 'external';
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface SoundTrack {
  id: string;
  title: string;
  artist: string;
  ownerId?: string;
  userId?: string;
  owner?: AudioOwnerSummary;
  audioUrl: string;
  coverUrl: string;
  durationSeconds: number;
  usesCount: number;
  sourceType?: 'user' | 'official' | 'external';
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface SoundDetailData {
  sound: SoundTrack & {
    isOriginal?: boolean;
    allowSoundReuse?: boolean;
    sourcePostId?: string;
  };
  posts: VideoPost[];
}

export interface TextOverlayConfig {
  text: string;
  subtitle?: string;
  font: 'Outfit' | 'Plus Jakarta Sans' | 'JetBrains Mono';
  color: string;
  animation: 'none' | 'pulse-glow' | 'slide-up' | 'aurora-shimmer';
}

export type PersonalAudioFormat =
  | 'MP3'
  | 'WAV'
  | 'AAC'
  | 'M4A'
  | 'OGG'
  | 'OPUS'
  | 'FLAC'
  | 'AMR'
  | 'AUDIO';

export interface PersonalAudioTrack {
  id: string;
  ownerKey: string;
  fileName: string;
  format: PersonalAudioFormat;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
  createdAt: string;
  objectUrl?: string;
  blob?: Blob;
}

export interface AudioMixConfig {
  soundUrl?: string;
  personalAudioId?: string;
  personalAudioName?: string;
  personalAudioFormat?: PersonalAudioFormat;
  personalAudioDuration?: number;
  isPersonalAudio?: boolean;
  audioTrimStart: number;
  audioTrimEnd: number;
  audioOffsetSeconds: number;
  volumeMusic: number;
  volumeOriginal: number;
}

export interface VideoPost {
  id: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    isFollowing?: boolean;
  };
  videoUrl: string;
  sourceVideoUrl?: string;
  storagePath?: string;
  coverUrl: string;
  caption: string;
  hashtags: string[];
  category: string;
  soundId?: string;
  soundTitle: string;
  soundOwnerId?: string;
  soundOwner?: AudioOwnerSummary;
  audioMix?: AudioMixConfig | null;
  audience: 'public' | 'private';
  status: 'published' | 'draft';
  allowComments: boolean;
  allowDuet: boolean;
  allowStitch?: boolean;
  allowDownload: boolean;
  allowSoundReuse: boolean;
  allowAdAttribution: boolean;
  filterPreset: string;
  textOverlay: TextOverlayConfig | null;
  trimStart: number;
  trimEnd: number;
  videoFileName?: string;
  videoSizeBytes?: number;
  videoDurationSeconds?: number;
  videoMimeType?: string;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  savesCount: number;
  sharesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  createdAt: string;
}

export interface VideoComment {
  id: string;
  postId: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
  parentId: string | null;
  content: string;
  likesCount: number;
  isLiked: boolean;
  isReported: boolean;
  createdAt: string;
  updatedAt?: string;
  replies?: VideoComment[];
}

export interface ConversationSummary {
  id: string;
  otherUser: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  replyToId?: string | null;
  replyPreview?: string | null;
  messageType: 'text' | 'image' | 'video' | 'emoji';
  content: string;
  mediaUrl?: string;
  status: 'sent' | 'delivered' | 'read';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  actorId?: string;
  actorName?: string;
  actorAvatar?: string;
  type: 'follow' | 'star' | 'comment' | 'reply' | 'mention' | 'message' | 'live' | 'gift';
  title: string;
  body: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface LivePkGiftRecord {
  id: string;
  requestId?: string | null;
  roundId: string;
  senderId: string;
  senderName: string;
  recipientSide: 'host' | 'opponent';
  giftCode: string;
  giftName: string;
  giftCount: number;
  coins: number;
  points: number;
  createdAt: string;
}

export interface LivePkRoundSummary {
  roundId: string;
  roundNumber: number;
  hostScore: number;
  opponentScore: number;
  hostTapPoints: number;
  hostGiftPoints: number;
  giftsCount: number;
  winner: 'host' | 'opponent' | 'draw' | null;
  startedAt: string;
  endedAt: string | null;
  status: 'active' | 'completed';
}

export interface LivePkRoundRecord extends LivePkRoundSummary {
  seriesId: string;
  opponentTapPoints?: number;
  opponentGiftPoints?: number;
  totalTapCount?: number;
  gifts: LivePkGiftRecord[];
  processedGiftKeys?: string[];
  hostWinsBefore?: number;
  opponentWinsBefore?: number;
  hostWinsAfter?: number;
  opponentWinsAfter?: number;
  endsAt: string | null;
}

export interface LivePkSeriesRecord {
  seriesId: string;
  streamId: string;
  hostId: string;
  opponentUserId?: string | null;
  opponentName: string;
  opponentAvatar: string;
  status: 'active' | 'closed';
  currentRoundNumber: number;
  rounds: LivePkRoundRecord[];
  startedAt: string;
  closedAt?: string | null;
  updatedAt: string;
}

export interface LivePkState {
  sessionId?: string;
  seriesId?: string;
  roundId?: string;
  roundNumber?: number;
  active: boolean;
  opponentUserId?: string | null;
  opponentName: string;
  opponentAvatar: string;
  hostScore: number;
  opponentScore: number;
  hostTapPoints?: number;
  hostGiftPoints?: number;
  opponentTapPoints?: number;
  opponentGiftPoints?: number;
  hostWins?: number;
  opponentWins?: number;
  roundGiftsCount?: number;
  roundGifts?: LivePkGiftRecord[];
  roundsHistory?: LivePkRoundSummary[];
  endsAt: string | null;
  startedAt?: string | null;
  endedAt?: string | null;
  durationSeconds: number;
  winner: 'host' | 'opponent' | 'draw' | null;
  updatedSeq?: number;
}

export type MultiGuestBoxCount = 2 | 4 | 6 | 9;
export type MultiGuestTileSize = 'compact' | 'normal' | 'large';
export type MultiGuestMoveDirection = 'up' | 'down' | 'left' | 'right';
export type MultiGuestLayoutMode = 'panel' | 'grid' | 'fixed';

export interface LiveGuestParticipant {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl: string;
  micMuted?: boolean;
  camOff?: boolean;
  hostForcedMicMuted?: boolean;
  hostForcedCamOff?: boolean;
  starsCount?: number;
  followersCount?: number;
  followPoints?: number;
  isFollowing?: boolean;
  joinedAt?: string;
}

export interface LiveGuestRequest {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  requestedAt: string;
}

export interface LiveGuestInvite {
  id: string;
  streamId: string;
  hostId: string;
  hostName: string;
  hostUsername: string;
  hostAvatar: string;
  targetUserId: string;
  targetUsername: string;
  targetDisplayName: string;
  targetAvatar: string;
  slotIndex: number | null;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
  createdAt: string;
  expiresAt: string;
}

export interface LiveMultiGuestSlot {
  slotIndex: number;
  participantId: string | null;
  size: MultiGuestTileSize;
  locked?: boolean;
}

export interface LiveMultiGuestConfig {
  enabled: boolean;
  boxCount: MultiGuestBoxCount;
  layoutMode?: MultiGuestLayoutMode;
  focusedParticipantId: string | null;
  focusedSlotIndex?: number | null;
  slots: LiveMultiGuestSlot[];
  updatedAt?: string;
}

export interface LiveRtcSignalPayload {
  streamId: string;
  fromUserId: string;
  toUserId: string;
  signalType: 'offer' | 'answer' | 'ice' | 'ready' | 'media_state';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  micMuted?: boolean;
  camOff?: boolean;
  role?: 'host' | 'guest' | 'viewer';
}

export interface LiveStreamRoom {
  id: string;
  hostId: string;
  host: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    isFollowing?: boolean;
    isFanClubMember?: boolean;
    fanClubMembersCount?: number;
    myFanClubMembership?: FanClubMembershipRecord | null;
    pkWins?: number;
  };
  title: string;
  category?: string;
  coverUrl?: string;
  privacy?: 'public' | 'followers' | 'private';
  allowComments?: boolean;
  allowGuests?: boolean;
  filterPreset: string;
  effectPreset?: string;
  virtualBg?: string;
  beautyEnabled: boolean;
  status: 'active' | 'ended';
  viewerCount: number;
  viewerPeak?: number;
  viewers?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  }[];
  totalLikes: number;
  totalGiftsCoins: number;
  giftsCount?: number;
  blockedUserIds?: string[];
  guests: LiveGuestParticipant[];
  guestRequests?: LiveGuestRequest[];
  guestInvites?: LiveGuestInvite[];
  multiGuest?: LiveMultiGuestConfig;
  hostMicMuted?: boolean;
  hostCamOff?: boolean;
  pkState?: LivePkState | null;
  activeTreasureChest?: TreasureChestRecord | null;
  comments?: LiveCommentItem[];
  startedAt: string;
  endedAt?: string;
}

export type TreasureChestDesignId = 'aurora_crystal' | 'royal_gold' | 'nebula_violet';

export type TreasureChestStatus = 'active' | 'drawing' | 'opened' | 'cancelled';

export interface TreasureChestParticipant {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  joinedAt: string;
  tapCount?: number;
  lastTapAt?: string;
}

export interface TreasureChestWinner {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  starsWon: number;
  tapCount?: number;
  awardedAt: string;
}

export interface TreasureChestAuditEntry {
  id: string;
  chestId: string;
  streamId: string;
  action:
    | 'created_locked'
    | 'participant_joined'
    | 'cancelled_refunded'
    | 'draw_started'
    | 'drawn_settled'
    | 'winner_credited'
    | 'unclaimed_refunded'
    | 'credit_failed';
  actorId: string;
  amountStars?: number;
  details: string;
  createdAt: string;
}

export interface TreasureChestRecord {
  id: string;
  streamId: string;
  creatorId: string;
  creatorName: string;
  creatorUsername: string;
  creatorAvatar: string;
  source: 'host' | 'viewer_gift';
  designId: TreasureChestDesignId;
  budgetStars: number;
  totalDistributedStars: number;
  remainingStars?: number;
  maxRecipients: number;
  durationMinutes: 1 | 2 | 3 | 4 | 5;
  status: TreasureChestStatus;
  startsAt: string;
  endsAt: string;
  openedAt?: string;
  cancelledAt?: string;
  participantsCount: number;
  participantIds: string[];
  participants?: TreasureChestParticipant[];
  hasJoined?: boolean;
  myTapCount?: number;
  totalTaps?: number;
  winners: TreasureChestWinner[];
  myWin?: TreasureChestWinner | null;
}

export interface LiveCommentItem {
  id: string;
  streamId: string;
  userId: string;
  username: string;
  displayName?: string;
  avatarUrl: string;
  replyToUsername?: string | null;
  commentType?: 'chat' | 'gift' | 'fan_club';
  fanClubLevel?: FanClubLevel;
  fanClubMemberNumber?: number;
  content: string;
  createdAt: string;
}

export interface LiveGiftEvent {
  id: string;
  streamId: string;
  senderId: string;
  senderName: string;
  senderUsername?: string;
  senderAvatar?: string;
  recipientId?: string;
  recipientName?: string;
  giftCode: string;
  giftName: string;
  giftImageUrl?: string;
  unitCoins?: number;
  coinValue: number;
  giftCount?: number;
  category?: string;
  tier?: string;
  isMagicLexSpecial?: boolean;
  isSimulation?: boolean;
  comboKey?: string;
  comboInstanceId?: string;
  comboCount?: number;
  comboPulseSeq?: number;
  isComboExiting?: boolean;
  guestStarsCount?: number;
  createdAt: string;
}

export interface StarGiftItem {
  id: string;
  nama: string;
  harga_coin: number;
  icon: string;
  description?: string;
}

export type SupportedPaymentMethod =
  | 'Lemon Squeezy'
  | 'PayPal'
  | 'Midtrans'
  | 'QRIS'
  | 'Virtual Account'
  | 'DANA'
  | 'OVO';

export interface TopUpPackage {
  id: string;
  kind: 'coin_topup';
  coins: number;
  amountUsd: number;
  label: string;
  priceLabel: string;
  badge?: string;
}

export interface AdPackage {
  id: string;
  kind: 'ad_campaign';
  durationDays: 7 | 30;
  coins: 0;
  amountUsd: number;
  label: string;
  priceLabel: string;
  description: string;
}

export interface PaymentMethodInfo {
  id: SupportedPaymentMethod;
  region: 'international' | 'indonesia';
  gateway: 'lemonsqueezy' | 'paypal' | 'midtrans';
  label: string;
  subtitle: string;
}

export interface TopupOrderItem {
  id: string;
  user_id: string;
  jumlah_koin: number;
  harga_rp: number;
  metode: string;
  status: string;
  created_at?: string;
  amount: number;
  coins: number;
  payment_method: string;
  kind: 'coin_topup' | 'ad_campaign';
  durationDays?: 7 | 30;
}

export interface ActiveAdCampaign {
  orderId: string;
  durationDays: 7 | 30;
  amountUsd: number;
  paymentMethod: string;
  status: string;
  startedAt: string;
  expiresAt: string;
  isActive: boolean;
  remainingDays: number;
}

export interface PaymentGatewayEnvStatus {
  midtrans: {
    configured: boolean;
    hasServerKey: boolean;
    hasClientKey: boolean;
    isSandbox: boolean;
    clientKey?: string;
  };
  lemonsqueezy: {
    configured: boolean;
    hasApiKey: boolean;
    hasWebhookSecret: boolean;
  };
  paypal: {
    configured: boolean;
    hasClientId: boolean;
    hasClientSecret: boolean;
    hasWebhookId: boolean;
    isSandbox: boolean;
  };
  missingCredentials: string[];
}

export interface PaymentConfigResponse {
  topupPackages: TopUpPackage[];
  adPackages: AdPackage[];
  paymentMethods: PaymentMethodInfo[];
  gateways: PaymentGatewayEnvStatus;
}

export interface WalletInfo {
  walletId?: string;
  supabaseUserId?: string;
  coinsBalance: number;
  creatorEarningsCoins: number;
  adEarningsCoins: number;
  liveEarningsCoins: number;
  isDemo: boolean;
  transactions: {
    id: string;
    type: string;
    amountCoins: number;
    description: string;
    giftCode?: string;
    giftName?: string;
    status: string;
    createdAt: string;
  }[];
  orders?: TopupOrderItem[];
  activeAds?: ActiveAdCampaign[];
}

export interface ShopProduct {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerUsername: string;
  title: string;
  description: string;
  category: string;
  priceIdr: number;
  imageUrl: string;
  stock: number;
  rating: number;
}

export interface ShopOrder {
  id: string;
  items: { productId: string; title: string; qty: number; priceIdr: number }[];
  totalIdr: number;
  status: 'pending_gateway' | 'cancelled';
  createdAt: string;
}

export interface UserSettings {
  language: 'id' | 'en' | 'ar' | 'zh-CN' | 'hi' | 'es' | 'fr' | 'it' | 'pt' | 'pt-BR' | 'pt-PT' | 'th' | 'ru' | 'ko' | 'tr' | 'ja' | 'vi' | 'bn' | 'ms' | 'ta' | 'sw' | 'de' | 'nl' | 'pl' | 'fil' | 'my' | 'km' | 'lo' | 'ne' | 'ur' | 'pa' | 'ps' | 'fa' | 'si' | 'yo' | 'el' | 'sq' | 'da' | 'sv' | 'nb';
  theme: 'aurora-dark' | 'pearl-light';
  autoplayFeed: boolean;
  defaultMuted: boolean;
  allowWatermarkDownload: boolean;
  pushNotifications: boolean;
  privateAccount: boolean;
  blockedUserIds: string[];
}

export interface ApiKeysStatus {
  fonnteConfigured: boolean;
  fonnteMasked: string;
  fonnteSource: 'saved' | 'env' | 'none';
  translatorConfigured: boolean;
  translatorMasked: string;
  translatorSource: 'saved' | 'env' | 'none';
  updatedAt?: string | null;
}

export type BeautyFilterId =
  | 'none'
  | 'natural'
  | 'soft-glow'
  | 'smooth-skin'
  | 'bright-face'
  | 'pink-blush'
  | 'rose-lips'
  | 'korean-style'
  | 'glamour'
  | 'doll-face'
  | 'freckles'
  | 'sparkle-eyes'
  | 'sun-kissed'
  | 'aurora'
  | 'fantasy'
  | 'artistic'
  | 'natural-beauty'
  | 'fresh-look'
  | 'warm-tone'
  | 'cool-tone'
  | 'aurora-glow'
  | 'pink-beauty'
  | 'cinematic-beauty'
  | 'crystal'
  | 'prism'
  | 'warm'
  | 'pearl';

export type FaceTrackingEffectStyle =
  | 'none'
  | 'funny-clown'
  | 'aurora-crown'
  | 'cyber-glasses'
  | 'cat-ears'
  | 'starlight-eyes'
  | 'prism-halo';

export interface FaceEffectConfig {
  softLighting: boolean;
  faceGlow: boolean;
  skinSmoothing: boolean;
  naturalMakeup: boolean;
  faceTracking: FaceTrackingEffectStyle;
}

export type TemplateCategoryId =
  | 'all'
  | 'romantic-love'
  | 'galaxy-star'
  | 'magic-flower'
  | 'aurora-dream'
  | 'butterfly-fantasy'
  | 'luxury-diamond'
  | '3d-photo-motion'
  | 'multi-photo-collage'
  | 'cinematic-portrait'
  | 'dynamic-music-beat'
  | 'floating-photo-frames'
  | 'beautiful-memories';

export type TemplateTransitionType =
  | MergeTransitionType
  | 'flash'
  | 'spin'
  | 'swipe';

export type MotionEasingType =
  | 'linear'
  | 'easeInOut'
  | 'easeOutBack'
  | 'bounce'
  | 'spring';

export type BackDecorationType =
  | 'none'
  | 'aurora'
  | 'galaxy'
  | 'rainbow-glow'
  | 'bokeh'
  | 'glow-particles';

export type FrontDecorationType =
  | 'none'
  | 'hearts'
  | 'stars'
  | 'flowers'
  | 'butterflies'
  | 'glitter'
  | 'crystal'
  | 'chains'
  | 'bubbles'
  | 'roses'
  | 'clouds';

export interface MotionKeyframe {
  /** Normalized progress [0..1] inside the layer's active duration */
  t: number;
  /** Normalized center X (0.5 = center) */
  x: number;
  /** Normalized center Y (0.5 = center) */
  y: number;
  /** Width/size multiplier relative to viewport width */
  scale: number;
  /** Rotation in degrees */
  rotationDeg: number;
  /** Layer opacity [0..1] */
  opacity: number;
  /** Pseudo-3D depth/parallax factor [-1..1] */
  depth3d: number;
}

export interface MotionLayerSpec {
  id: string;
  role: 'backdrop' | 'bg-card' | 'side-left' | 'side-right' | 'top-card' | 'bottom-card' | 'hero' | 'accent';
  /** Index offset into uploaded clips array (supports duplicating 1 photo into 5-10 layers) */
  clipOffset: number;
  /** Start time fraction [0..1] inside segment */
  startRatio: number;
  /** Duration fraction (0..1] inside segment */
  durationRatio: number;
  /** Front-to-back stacking order */
  zIndex: number;
  /** Layer animation speed multiplier */
  speed: number;
  easing: MotionEasingType;
  /** 0..1 directional velocity ghosting blur */
  motionBlur: number;
  /** Custom 3D geometric / holographic frame style */
  frameStyle:
    | 'full-blur'
    | 'glass-card'
    | 'polaroid'
    | 'diamond-frame'
    | 'hero-frame'
    | 'heart-frame'
    | 'hexagon-frame'
    | 'chain-card'
    | 'circle-frame'
    | 'film-strip'
    | 'star-frame'
    | 'crystal-cube';
  keyframes: MotionKeyframe[];
}

export type CreativeTemplateId =
  | 'love-romance'
  | 'butterfly-dream'
  | 'hexagon-frame'
  | 'chain-style'
  | 'circle-motion'
  | 'horizontal-film'
  | 'diamond-frame'
  | 'aurora-dream'
  | 'star-fantasy'
  | 'magic-flower'
  | 'crystal-glass'
  | 'galaxy-star';

export interface TemplateMediaClip {
  id: string;
  kind: 'video' | 'photo';
  file: File;
  objectUrl: string;
  name: string;
  sizeBytes: number;
  width: number;
  height: number;
  durationSeconds: number;
  trimStart: number;
  trimEnd: number;
  photoDurationSeconds: number;
  thumbnailUrl: string;
}

export interface DraftVideoPayload {
  videoUrl: string;
  sourceVideoUrl?: string;
  blob?: Blob;
  fileName?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  coverUrl: string;
  durationSeconds: number;
  filterPreset: string;
  beautyIntensity?: number;
  faceEffects?: FaceEffectConfig;
  templateId?: CreativeTemplateId;
  playbackRate?: number;
  trimStart: number;
  trimEnd: number;
  textOverlay: TextOverlayConfig | null;
  soundId?: string;
  soundTitle: string;
  soundUrl?: string;
  soundOwnerId?: string;
  personalAudioId?: string;
  personalAudioBlob?: Blob;
  personalAudioName?: string;
  personalAudioFormat?: PersonalAudioFormat;
  personalAudioDuration?: number;
  isPersonalAudio?: boolean;
  audioTrimStart?: number;
  audioTrimEnd?: number;
  audioOffsetSeconds?: number;
  audioDirty?: boolean;
  volumeMusic: number;
  volumeOriginal: number;
  collabCaption?: string;
}

export interface VideoCollection {
  id: string;
  userId: string;
  name: string;
  postIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StudioCollabContext {
  mode: 'duet' | 'stitch';
  sourcePost: VideoPost;
  stitchStart?: number;
  stitchEnd?: number;
}

export type MarketCategory =
  | 'Elektronik'
  | 'Pakaian dan aksesori'
  | 'Kendaraan'
  | 'Perabot dan perlengkapan rumah'
  | 'Properti'
  | 'Kebutuhan sehari-hari'
  | 'Kategori lainnya';

export type MarketCondition = 'Baru' | 'Bekas';

export type MarketCurrency =
  | 'IDR'
  | 'USD'
  | 'MYR'
  | 'SGD'
  | 'EUR'
  | 'GBP'
  | 'JPY'
  | 'SAR'
  | 'AED'
  | 'THB'
  | 'KRW'
  | 'CNY'
  | 'AUD'
  | 'PHP'
  | 'VND'
  | 'INR'
  | 'LAK'
  | 'KHR'
  | 'MMK'
  | 'NPR'
  | 'PLN'
  | 'CHF'
  | 'CAD'
  | 'HKD'
  | 'TWD'
  | 'TRY'
  | 'RUB'
  | 'BRL';

export type MarketLocationPrivacy = 'general' | 'detailed';

export interface MarketListing {
  id: string;
  sellerId: string;
  seller: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    createdAt?: string;
    isFollowing?: boolean;
  };
  title: string;
  category: MarketCategory;
  price: number;
  currency: MarketCurrency;
  condition: MarketCondition;
  description: string;
  specifications: string;
  locationText: string;
  locationDisplay: string;
  locationPrivacy: MarketLocationPrivacy;
  countryId?: number | null;
  admin1Id?: number | null;
  admin2Id?: number | null;
  countryCode?: string | null;
  countryName?: string | null;
  admin1Name?: string | null;
  admin2Name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  imageUrl?: string;
  image_url?: string;
  photos: string[];
  videoUrl?: string;
  videoCoverUrl?: string;
  isSponsored?: boolean;
  status: 'active' | 'sold' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export type FanClubLevel = 1 | 2 | 3;

export interface FanClubTierConfig {
  level: FanClubLevel;
  name: string;
  badgeTitle: string;
  priceStars: number;
  description: string;
}

export interface FanClubMembershipRecord {
  id: string;
  hostId: string;
  userId: string;
  memberNumber: number;
  level: FanClubLevel;
  starsPaid: number;
  totalStarsPaid: number;
  transactionStatus: 'completed';
  lastTransactionId: string;
  joinedAt: string;
  updatedAt: string;
}

export interface FanClubTransactionRecord {
  id: string;
  requestId?: string;
  hostId: string;
  userId: string;
  memberNumber: number;
  action: 'join' | 'upgrade';
  fromLevel: 0 | FanClubLevel;
  level: FanClubLevel;
  starsAmount: number;
  status: 'completed' | 'failed';
  createdAt: string;
}


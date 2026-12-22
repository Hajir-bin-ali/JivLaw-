import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type {
  LiveGuestInvite,
  LiveGuestParticipant,
  LiveMultiGuestConfig,
  LivePkRoundRecord,
  LivePkRoundSummary,
  LivePkSeriesRecord,
  TreasureChestAuditEntry,
  TreasureChestDesignId,
  TreasureChestParticipant,
  TreasureChestStatus,
  TreasureChestWinner,
} from '../src/types/jivlaw';

export type AdminSecurityRole = 'user' | 'moderator' | 'super_admin';

export interface ModeratorPermissions {
  canViewReports: boolean;
  canWarnUsers: boolean;
  canHideContent: boolean;
  canEscalate: boolean;
}

export const DEFAULT_MODERATOR_PERMISSIONS: ModeratorPermissions = {
  canViewReports: true,
  canWarnUsers: true,
  canHideContent: true,
  canEscalate: true,
};

export interface DbUser {
  id: string;
  email: string;
  passwordHash: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  isPrivate: boolean;
  emailVerified: boolean;
  role?: 'admin' | 'user' | 'moderator' | 'super_admin';
  adminRole?: AdminSecurityRole;
  adminPermissions?: Partial<ModeratorPermissions>;
  moderatorActive?: boolean;
  moderationStatus?: 'active' | 'warned' | 'suspended' | 'banned';
  warningsCount?: number;
  lastWarningAt?: string;
  banReason?: string;
  bannedAt?: string;
  phone?: string;
  supabaseUserId?: string;
  googleId?: string;
  facebookId?: string;
  verificationCode?: string;
  resetCode?: string;
  followers: string[];
  following: string[];
  followPoints?: number;
  rewardedFollowerIds?: string[];
  fanClubMembers?: string[];
  fanClubJoinedHosts?: string[];
  pkWins?: number;
  blockedUsers: string[];
  createdAt: string;
}

const DEFAULT_ADMIN_EMAILS = ['kawungguntur@gmail.com', 'admin@jivlaw.app', 'studio@jivlaw.app'];

export function getUserSecurityRole(
  user?: Pick<DbUser, 'email' | 'username' | 'role' | 'adminRole' | 'moderatorActive'> | null
): AdminSecurityRole {
  if (!user) return 'user';
  const extraAdmins = (process.env.ADMIN_EMAILS || process.env.VITE_ADMIN_EMAIL || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const allowedSuper = new Set([...DEFAULT_ADMIN_EMAILS, ...extraAdmins]);
  const email = (user.email || '').trim().toLowerCase();
  const username = (user.username || '').trim().toLowerCase();

  if (
    user.adminRole === 'super_admin' ||
    user.role === 'super_admin' ||
    user.role === 'admin' ||
    allowedSuper.has(email) ||
    username === 'admin'
  ) {
    return 'super_admin';
  }
  if (
    (user.adminRole === 'moderator' || user.role === 'moderator') &&
    user.moderatorActive !== false
  ) {
    return 'moderator';
  }
  return 'user';
}

export function getUserModeratorPermissions(
  user?: Pick<DbUser, 'email' | 'username' | 'role' | 'adminRole' | 'moderatorActive' | 'adminPermissions'> | null
): ModeratorPermissions {
  const role = getUserSecurityRole(user);
  if (role === 'super_admin') {
    return {
      canViewReports: true,
      canWarnUsers: true,
      canHideContent: true,
      canEscalate: true,
    };
  }
  if (role === 'moderator') {
    return {
      canViewReports: user?.adminPermissions?.canViewReports !== false,
      canWarnUsers: user?.adminPermissions?.canWarnUsers !== false,
      canHideContent: user?.adminPermissions?.canHideContent !== false,
      canEscalate: user?.adminPermissions?.canEscalate !== false,
    };
  }
  return {
    canViewReports: false,
    canWarnUsers: false,
    canHideContent: false,
    canEscalate: false,
  };
}

export function isAdminUser(
  user?: Pick<DbUser, 'email' | 'username' | 'role' | 'adminRole' | 'moderatorActive'> | null
): boolean {
  return getUserSecurityRole(user) === 'super_admin';
}

export interface DbSound {
  id: string;
  title: string;
  artist: string;
  ownerId?: string;
  userId?: string;
  audioUrl: string;
  coverUrl: string;
  durationSeconds: number;
  usesCount: number;
  sourceType?: 'user' | 'official' | 'external';
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface DbPost {
  id: string;
  authorId: string;
  videoUrl: string;
  sourceVideoUrl?: string;
  coverUrl: string;
  caption: string;
  hashtags: string[];
  category: string;
  soundId?: string;
  soundTitle: string;
  soundOwnerId?: string;
  audioMix?: {
    soundUrl?: string;
    personalAudioId?: string;
    personalAudioName?: string;
    personalAudioFormat?: 'MP3' | 'WAV' | 'AAC' | 'M4A' | 'OGG';
    personalAudioDuration?: number;
    isPersonalAudio?: boolean;
    audioTrimStart: number;
    audioTrimEnd: number;
    audioOffsetSeconds: number;
    volumeMusic: number;
    volumeOriginal: number;
  } | null;
  audience: 'public' | 'private';
  status: 'published' | 'draft';
  moderationStatus?: 'clear' | 'flagged_ai' | 'hidden_temp' | 'deleted_perm';
  moderationNote?: string;
  allowComments: boolean;
  allowDuet: boolean;
  allowStitch?: boolean;
  allowDownload: boolean;
  allowSoundReuse: boolean;
  allowAdAttribution: boolean;
  filterPreset: string;
  textOverlay: {
    text: string;
    subtitle?: string;
    font: 'Outfit' | 'Plus Jakarta Sans' | 'JetBrains Mono';
    color: string;
    animation: 'none' | 'pulse-glow' | 'slide-up' | 'aurora-shimmer';
  } | null;
  trimStart: number;
  trimEnd: number;
  videoFileName?: string;
  videoSizeBytes?: number;
  videoDurationSeconds?: number;
  videoMimeType?: string;
  storagePath?: string;
  coverStoragePath?: string;
  clientUploadId?: string;
  viewsCount: number;
  likes: string[];
  saves: string[];
  sharesCount: number;
  createdAt: string;
}

export interface DbComment {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  content: string;
  likes: string[];
  isReported: boolean;
  moderationStatus?: 'clear' | 'flagged_ai' | 'hidden_temp' | 'deleted_perm';
  moderationNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DbConversation {
  id: string;
  participants: [string, string];
  lastMessageAt: string;
}

export interface DbMessage {
  id: string;
  conversationId: string;
  senderId: string;
  replyToId?: string | null;
  messageType: 'text' | 'image' | 'video' | 'emoji';
  content: string;
  mediaUrl?: string;
  status: 'sent' | 'delivered' | 'read';
  createdAt: string;
}

export interface DbNotification {
  id: string;
  userId: string;
  actorId?: string;
  type: 'follow' | 'star' | 'comment' | 'reply' | 'mention' | 'message' | 'live' | 'gift';
  title: string;
  body: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface DbLiveStream {
  id: string;
  hostId: string;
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
  viewerIds: string[];
  viewerPeak?: number;
  totalLikes: number;
  userTapCounts?: Record<string, number>;
  totalGiftsCoins: number;
  giftsCount?: number;
  blockedUserIds?: string[];
  guests: LiveGuestParticipant[];
  guestRequests?: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    requestedAt: string;
  }[];
  guestInvites?: LiveGuestInvite[];
  multiGuest?: LiveMultiGuestConfig;
  guestStarsByUserId?: Record<string, number>;
  hostMicMuted?: boolean;
  hostCamOff?: boolean;
  pkState?: {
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
    roundGifts?: LivePkRoundRecord['gifts'];
    roundsHistory?: LivePkRoundSummary[];
    endsAt: string | null;
    startedAt?: string | null;
    endedAt?: string | null;
    durationSeconds: number;
    winner: 'host' | 'opponent' | 'draw' | null;
    updatedSeq?: number;
  } | null;
  lastClosedPkSeriesId?: string | null;
  comments: {
    id: string;
    streamId?: string;
    userId: string;
    username: string;
    displayName?: string;
    avatarUrl: string;
    replyToUsername?: string | null;
    commentType?: 'chat' | 'gift' | 'fan_club';
    fanClubLevel?: 1 | 2 | 3;
    fanClubMemberNumber?: number;
    content: string;
    createdAt: string;
  }[];
  startedAt: string;
  endedAt?: string;
}

export interface DbWallet {
  userId: string;
  coinsBalance: number;
  creatorEarningsCoins: number;
  adEarningsCoins: number;
  liveEarningsCoins: number;
  transactions: {
    id: string;
    type: 'gift_received' | 'gift_sent' | 'creator_reward' | 'ad_revenue' | 'live_income' | 'withdraw_demo';
    amountCoins: number;
    description: string;
    status: 'demo_completed' | 'pending_gateway';
    createdAt: string;
  }[];
}

export interface DbProduct {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  category: string;
  priceIdr: number;
  imageUrl: string;
  stock: number;
  rating: number;
}

export interface DbOrder {
  id: string;
  buyerId: string;
  items: { productId: string; title: string; qty: number; priceIdr: number }[];
  totalIdr: number;
  status: 'pending_gateway' | 'cancelled';
  createdAt: string;
}

export type DbMarketCategory =
  | 'Elektronik'
  | 'Pakaian dan aksesori'
  | 'Kendaraan'
  | 'Perabot dan perlengkapan rumah'
  | 'Properti'
  | 'Kebutuhan sehari-hari'
  | 'Kategori lainnya';

export type DbMarketCondition = 'Baru' | 'Bekas';
export type DbMarketCurrency =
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
export type DbMarketLocationPrivacy = 'general' | 'detailed';

export interface DbMarketListing {
  id: string;
  sellerId: string;
  title: string;
  category: DbMarketCategory;
  price: number;
  currency: DbMarketCurrency;
  condition: DbMarketCondition;
  description: string;
  specifications: string;
  locationText: string;
  locationPrivacy: DbMarketLocationPrivacy;
  countryId?: number | null;
  admin1Id?: number | null;
  admin2Id?: number | null;
  countryCode?: string | null;
  countryName?: string | null;
  admin1Name?: string | null;
  admin2Name?: string | null;
  locationDisplay?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  imageUrl?: string;
  photos: string[];
  videoUrl?: string;
  videoCoverUrl?: string;
  status: 'active' | 'sold' | 'archived';
  moderationStatus?: 'clear' | 'flagged_ai' | 'hidden_temp' | 'deleted_perm';
  moderationNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbUserSettings {
  userId: string;
  language: 'id' | 'en' | 'ar' | 'zh-CN' | 'hi' | 'es' | 'fr' | 'it' | 'pt' | 'pt-BR' | 'pt-PT' | 'th' | 'ru' | 'ko' | 'tr' | 'ja' | 'vi' | 'bn' | 'ms' | 'ta' | 'sw' | 'de' | 'nl' | 'pl' | 'fil' | 'my' | 'km' | 'lo' | 'ne' | 'ur' | 'pa' | 'ps' | 'fa' | 'si' | 'yo' | 'el' | 'sq' | 'da' | 'sv' | 'nb';
  theme: 'aurora-dark' | 'pearl-light';
  autoplayFeed: boolean;
  defaultMuted: boolean;
  allowWatermarkDownload: boolean;
  pushNotifications: boolean;
  privateAccount: boolean;
}

export interface DbSessionMeta {
  userId: string;
  refreshToken?: string;
  provider?: 'email' | 'whatsapp' | 'supabase' | 'facebook';
  createdAt: string;
  expiresAt: string;
}

export interface DbRefreshToken {
  token: string;
  userId: string;
  provider?: 'email' | 'whatsapp' | 'supabase' | 'facebook';
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
}

export interface DbSecurityFlag {
  id: string;
  sourceLayer: 'ai_admin' | 'user_report' | 'moderator' | 'super_admin';
  targetType: 'post' | 'comment' | 'message' | 'market_listing' | 'user';
  targetId: string;
  targetUserId?: string | null;
  category:
    | 'spam'
    | 'scam_fraud'
    | 'harmful_content'
    | 'fake_account'
    | 'community_violation'
    | 'privilege_abuse';
  severity: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  reasons: string[];
  snippet: string;
  aiVerdict?: string;
  status:
    | 'open'
    | 'warned'
    | 'hidden_temp'
    | 'escalated'
    | 'resolved'
    | 'dismissed'
    | 'permanent_banned';
  assignedModeratorId?: string | null;
  escalatedBy?: string | null;
  escalatedReason?: string;
  resolvedBy?: string | null;
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbAdminAuditLog {
  id: string;
  actorId: string;
  actorEmail?: string;
  actorUsername?: string;
  actorRole: AdminSecurityRole | 'ai_admin' | 'system';
  layer: 'ai_admin' | 'moderator' | 'super_admin' | 'system';
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  ipAddress?: string;
  status: 'success' | 'denied';
  createdAt: string;
}

export interface DbSecurityPolicy {
  aiEnabled: boolean;
  aiSensitivity: 'low' | 'balanced' | 'strict';
  autoWarnThreshold: number;
  autoFlagThreshold: number;
  maxWarningsBeforeEscalation: number;
  spamWindowSeconds: number;
  spamMaxActions: number;
  blockedKeywords: string[];
  requireSuperAdmin2fa: boolean;
  updatedBy: string;
  updatedAt: string;
}

export function createDefaultSecurityPolicy(): DbSecurityPolicy {
  return {
    aiEnabled: true,
    aiSensitivity: 'balanced',
    autoWarnThreshold: 70,
    autoFlagThreshold: 35,
    maxWarningsBeforeEscalation: 3,
    spamWindowSeconds: 60,
    spamMaxActions: 8,
    blockedKeywords: [],
    requireSuperAdmin2fa: true,
    updatedBy: 'system',
    updatedAt: new Date().toISOString(),
  };
}

export interface DbTreasureChest {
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
  maxRecipients: number;
  durationMinutes: 1 | 2 | 3 | 4 | 5;
  status: TreasureChestStatus;
  startsAt: string;
  endsAt: string;
  openedAt?: string;
  cancelledAt?: string;
  participantIds: string[];
  participants: TreasureChestParticipant[];
  winners: TreasureChestWinner[];
  creditedWinnerIds?: string[];
  remainingStarsRefunded?: boolean;
  requestId?: string;
}

export interface DbFanClubMembership {
  id: string;
  hostId: string;
  userId: string;
  memberNumber: number;
  level: 1 | 2 | 3;
  starsPaid: number;
  totalStarsPaid: number;
  transactionStatus: 'completed';
  lastTransactionId: string;
  joinedAt: string;
  updatedAt: string;
}

export interface DbFanClubTransaction {
  id: string;
  requestId?: string;
  hostId: string;
  userId: string;
  memberNumber: number;
  action: 'join' | 'upgrade';
  fromLevel: 0 | 1 | 2 | 3;
  level: 1 | 2 | 3;
  starsAmount: number;
  status: 'completed' | 'failed';
  createdAt: string;
}

export interface DbPkSessionResult {
  sessionId: string;
  streamId: string;
  hostId: string;
  opponentUserId?: string | null;
  opponentKey: string;
  hostScore: number;
  opponentScore: number;
  winner: 'host' | 'opponent' | 'draw';
  hostWinsAfter: number;
  opponentWinsAfter: number;
  finalizedAt: string;
}

export interface DbState {
  sessions: Record<string, string>; // token -> userId
  sessionMeta?: Record<string, DbSessionMeta>;
  refreshTokens?: Record<string, DbRefreshToken>;
  users: DbUser[];
  sounds: DbSound[];
  posts: DbPost[];
  comments: DbComment[];
  conversations: DbConversation[];
  messages: DbMessage[];
  notifications: DbNotification[];
  liveStreams: DbLiveStream[];
  treasureChests?: DbTreasureChest[];
  treasureChestAuditLogs?: TreasureChestAuditEntry[];
  fanClubMemberships?: DbFanClubMembership[];
  fanClubTransactions?: DbFanClubTransaction[];
  fanClubHostCounters?: Record<string, number>;
  pkWinCounters?: Record<string, number>;
  pkOpponentHandleWinCounters?: Record<string, number>;
  pkProcessedSessions?: Record<string, DbPkSessionResult>;
  pkSeriesRecords?: Record<string, LivePkSeriesRecord>;
  wallets: Record<string, DbWallet>;
  products: DbProduct[];
  orders: DbOrder[];
  marketListings?: DbMarketListing[];
  settings: Record<string, DbUserSettings>;
  searchHistory: Record<string, string[]>;
  watchHistory: Record<string, { postId: string; watchedAt: string }[]>;
  reports: { id: string; reporterId: string; targetType: string; targetId: string; reason: string; details?: string; createdAt: string }[];
  collections?: { id: string; userId: string; name: string; postIds: string[]; createdAt: string; updatedAt: string }[];
  notInterestedPosts?: Record<string, string[]>;
  notInterestedTags?: Record<string, string[]>;
  apiKeys?: Record<string, DbApiKeysConfig>;
  envVars?: Record<string, string>;
  securityFlags?: DbSecurityFlag[];
  adminAuditLogs?: DbAdminAuditLog[];
  securityPolicy?: DbSecurityPolicy;
  superAdminPasscodeHash?: string;
}

export interface DbApiKeysConfig {
  fonnteToken: string;
  translatorApiKey: string;
  updatedAt: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'jivlaw-db.json');

function createSeedState(): DbState {
  const ariaId = '11111111-1111-4111-8111-111111111111';
  const kaelId = '22222222-2222-4222-8222-222222222222';
  const studioId = '33333333-3333-4333-8333-333333333333';

  const defaultPassHash = bcrypt.hashSync('JivLaw2026!', 10);

  const users: DbUser[] = [
    {
      id: ariaId,
      email: 'aria@jivlaw.app',
      passwordHash: defaultPassHash,
      username: 'aria.prism',
      displayName: 'Aria Lestari',
      bio: 'Koreografer cahaya & kreator visual Aurora 9:16 di Jakarta.',
      avatarUrl: '/src/assets/images/creator_aria_avatar_1794529697955.jpg',
      isPrivate: false,
      emailVerified: true,
      followers: [kaelId, studioId],
      following: [kaelId],
      blockedUsers: [],
      createdAt: '2026-11-01T08:00:00.000Z',
    },
    {
      id: kaelId,
      email: 'kael@jivlaw.app',
      passwordHash: defaultPassHash,
      username: 'kael.synth',
      displayName: 'Kael Pratama',
      bio: 'Desainer suara modular & produser synth futuristik.',
      avatarUrl: '/src/assets/images/creator_kael_avatar_1794529699104.jpg',
      isPrivate: false,
      emailVerified: true,
      followers: [ariaId, studioId],
      following: [ariaId, studioId],
      blockedUsers: [],
      createdAt: '2026-11-02T09:00:00.000Z',
    },
    {
      id: studioId,
      email: 'studio@jivlaw.app',
      passwordHash: defaultPassHash,
      username: 'jivlaw.atelier',
      displayName: 'JivLaw Atelier',
      bio: 'Kurasi arsitektur cahaya, produk kristal, dan seni digital.',
      avatarUrl: '/icon.svg',
      isPrivate: false,
      emailVerified: true,
      role: 'admin',
      followers: [kaelId],
      following: [ariaId, kaelId],
      blockedUsers: [],
      createdAt: '2026-11-03T10:00:00.000Z',
    },
  ];

  const sounds: DbSound[] = [
    {
      id: 's1111111-1111-4111-8111-111111111111',
      title: 'Aurora Horizon 220Hz',
      artist: 'Kael Pratama',
      ownerId: kaelId,
      audioUrl: '/media/aurora_dance.mp4',
      coverUrl: '/src/assets/images/creator_kael_avatar_1794529699104.jpg',
      durationSeconds: 15,
      usesCount: 1480,
    },
    {
      id: 's2222222-2222-4222-8222-222222222222',
      title: 'Dusk Modular Pulse',
      artist: 'Kael Pratama',
      ownerId: kaelId,
      audioUrl: '/media/sky_synth.mp4',
      coverUrl: '/src/assets/images/video_sky_synth_1794529697784.jpg',
      durationSeconds: 30,
      usesCount: 924,
    },
    {
      id: 's3333333-3333-4333-8333-333333333333',
      title: 'Prism Twilight Drift',
      artist: 'JivLaw Atelier',
      ownerId: studioId,
      audioUrl: '/media/prism_city.mp4',
      coverUrl: '/src/assets/images/video_prism_city_1794529697664.jpg',
      durationSeconds: 18,
      usesCount: 2150,
    },
  ];

  const posts: DbPost[] = [
    {
      id: 'p1111111-1111-4111-8111-111111111111',
      authorId: ariaId,
      videoUrl: '/media/aurora_dance.mp4',
      coverUrl: '/src/assets/images/video_aurora_dance_1794529697917.jpg',
      caption: 'Koreografi refleksi kaca di paviliun cahaya malam. Tekan bintang untuk efek aurora.',
      hashtags: ['#JivLaw', '#AuroraDance', '#HologramArt', '#TariKontemporer'],
      category: 'Tari & Visual',
      soundId: sounds[0].id,
      soundTitle: 'Aurora Horizon 220Hz — Kael Pratama',
      audience: 'public',
      status: 'published',
      allowComments: true,
      allowDuet: true,
      allowDownload: true,
      allowSoundReuse: true,
      allowAdAttribution: true,
      filterPreset: 'aurora',
      textOverlay: null,
      trimStart: 0,
      trimEnd: 6,
      viewsCount: 18420,
      likes: [kaelId, studioId],
      saves: [kaelId],
      sharesCount: 342,
      createdAt: '2026-11-12T10:15:00.000Z',
    },
    {
      id: 'p2222222-2222-4222-8222-222222222222',
      authorId: kaelId,
      videoUrl: '/media/sky_synth.mp4',
      coverUrl: '/src/assets/images/video_sky_synth_1794529697784.jpg',
      caption: 'Merakit harmoni analog dengan cahaya senja sky-blue & aurora pink di studio.',
      hashtags: ['#SynthStudio', '#MusikFuturistik', '#JivLawSound', '#Elektronik'],
      category: 'Musik',
      soundId: sounds[1].id,
      soundTitle: 'Dusk Modular Pulse — Kael Pratama',
      audience: 'public',
      status: 'published',
      allowComments: true,
      allowDuet: true,
      allowDownload: true,
      allowSoundReuse: true,
      allowAdAttribution: false,
      filterPreset: 'crystal',
      textOverlay: null,
      trimStart: 0,
      trimEnd: 6,
      viewsCount: 12950,
      likes: [ariaId],
      saves: [ariaId, studioId],
      sharesCount: 198,
      createdAt: '2026-11-12T08:40:00.000Z',
    },
    {
      id: 'p3333333-3333-4333-8333-333333333333',
      authorId: studioId,
      videoUrl: '/media/prism_city.mp4',
      coverUrl: '/src/assets/images/video_prism_city_1794529697664.jpg',
      caption: 'Pantulan menara kaca melengkung saat langit aurora menyapa cakrawala kota.',
      hashtags: ['#Arsitektur', '#AuroraSky', '#JivLawExplore', '#KotaMasaDepan'],
      category: 'Arsitektur & Travel',
      soundId: sounds[2].id,
      soundTitle: 'Prism Twilight Drift — JivLaw Atelier',
      audience: 'public',
      status: 'published',
      allowComments: true,
      allowDuet: true,
      allowDownload: true,
      allowSoundReuse: true,
      allowAdAttribution: true,
      filterPreset: 'prism',
      textOverlay: null,
      trimStart: 0,
      trimEnd: 6,
      viewsCount: 24310,
      likes: [ariaId, kaelId],
      saves: [ariaId],
      sharesCount: 519,
      createdAt: '2026-11-11T19:20:00.000Z',
    },
  ];

  const comments: DbComment[] = [
    {
      id: 'c1111111-1111-4111-8111-111111111111',
      postId: posts[0].id,
      authorId: kaelId,
      parentId: null,
      content: 'Pantulan cahayanya selaras banget sama ketukan bass modularnya!',
      likes: [ariaId],
      isReported: false,
      createdAt: '2026-11-12T10:30:00.000Z',
    },
    {
      id: 'c2222222-2222-4222-8222-222222222222',
      postId: posts[0].id,
      authorId: ariaId,
      parentId: 'c1111111-1111-4111-8111-111111111111',
      content: 'Terima kasih Kael! Patch audionya bikin gerakan jauh lebih mengalir.',
      likes: [kaelId],
      isReported: false,
      createdAt: '2026-11-12T10:34:00.000Z',
    },
    {
      id: 'c3333333-3333-4333-8333-333333333333',
      postId: posts[1].id,
      authorId: ariaId,
      parentId: null,
      content: 'Knob kristalnya memantulkan warna aurora dengan detail yang rapi.',
      likes: [],
      isReported: false,
      createdAt: '2026-11-12T09:10:00.000Z',
    },
  ];

  const products: DbProduct[] = [
    {
      id: 'prod-1',
      sellerId: studioId,
      title: 'Crystal Pearl Earbuds Series-X',
      description: 'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.',
      category: 'Audio',
      priceIdr: 1490000,
      imageUrl: '/src/assets/images/shop_crystal_earbuds_1794529699273.jpg',
      stock: 18,
      rating: 4.9,
    },
    {
      id: 'prod-2',
      sellerId: studioId,
      title: 'Aurora Prism Desk Lamp 3D',
      description: 'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.',
      category: 'Pencahayaan',
      priceIdr: 890000,
      imageUrl: '/src/assets/images/shop_prism_lamp_1794529698982.jpg',
      stock: 12,
      rating: 4.8,
    },
  ];

  const wallets: Record<string, DbWallet> = {
    [ariaId]: {
      userId: ariaId,
      coinsBalance: 2450,
      creatorEarningsCoins: 1200,
      adEarningsCoins: 450,
      liveEarningsCoins: 800,
      transactions: [
        {
          id: 'tx-1',
          type: 'creator_reward',
          amountCoins: 1200,
          description: 'Bonus Kreator Aurora (Simulasi DEMO)',
          status: 'demo_completed',
          createdAt: '2026-11-11T12:00:00.000Z',
        },
        {
          id: 'tx-2',
          type: 'live_income',
          amountCoins: 800,
          description: 'Hadiah Siaran Langsung (Simulasi DEMO)',
          status: 'demo_completed',
          createdAt: '2026-11-12T09:00:00.000Z',
        },
      ],
    },
    [kaelId]: {
      userId: kaelId,
      coinsBalance: 1800,
      creatorEarningsCoins: 950,
      adEarningsCoins: 350,
      liveEarningsCoins: 500,
      transactions: [],
    },
    [studioId]: {
      userId: studioId,
      coinsBalance: 5000,
      creatorEarningsCoins: 2000,
      adEarningsCoins: 1500,
      liveEarningsCoins: 1500,
      transactions: [],
    },
  };

  const settings: Record<string, DbUserSettings> = {
    [ariaId]: {
      userId: ariaId,
      language: 'id',
      theme: 'aurora-dark',
      autoplayFeed: true,
      defaultMuted: false,
      allowWatermarkDownload: true,
      pushNotifications: true,
      privateAccount: false,
    },
  };

  const convId = 'conv-aria-kael';
  const conversations: DbConversation[] = [
    {
      id: convId,
      participants: [ariaId, kaelId],
      lastMessageAt: '2026-11-12T11:00:00.000Z',
    },
  ];
  const messages: DbMessage[] = [
    {
      id: 'msg-1',
      conversationId: convId,
      senderId: kaelId,
      messageType: 'text',
      content: 'Halo Aria, audio Aurora Horizon versi master sudah siap untuk video berikutnya.',
      status: 'read',
      createdAt: '2026-11-12T10:55:00.000Z',
    },
    {
      id: 'msg-2',
      conversationId: convId,
      senderId: ariaId,
      replyToId: 'msg-1',
      messageType: 'text',
      content: 'Keren! Nanti malam kita uji coba sinkronisasi di ruang Live JivLaw.',
      status: 'delivered',
      createdAt: '2026-11-12T11:00:00.000Z',
    },
  ];

  const notifications: DbNotification[] = [
    {
      id: 'notif-1',
      userId: ariaId,
      actorId: kaelId,
      type: 'star',
      title: 'Bintang Baru',
      body: 'kael.synth memberi bintang pada video Aurora Dance kamu.',
      referenceId: posts[0].id,
      isRead: false,
      createdAt: '2026-11-12T10:30:00.000Z',
    },
    {
      id: 'notif-2',
      userId: ariaId,
      actorId: studioId,
      type: 'follow',
      title: 'Pengikut Baru',
      body: 'jivlaw.atelier mulai mengikuti kamu.',
      referenceId: studioId,
      isRead: false,
      createdAt: '2026-11-12T09:15:00.000Z',
    },
  ];

  return {
    sessions: {},
    sessionMeta: {},
    refreshTokens: {},
    users,
    sounds,
    posts,
    comments,
    conversations,
    messages,
    notifications,
    liveStreams: [],
    treasureChests: [],
    treasureChestAuditLogs: [],
    fanClubMemberships: [],
    fanClubTransactions: [],
    fanClubHostCounters: {},
    pkWinCounters: {},
    pkOpponentHandleWinCounters: {},
    pkProcessedSessions: {},
    wallets,
    products,
    orders: [],
    marketListings: [],
    settings,
    searchHistory: {
      [ariaId]: ['Aurora', '#JivLaw', 'kael.synth'],
    },
    watchHistory: {},
    reports: [],
    collections: [],
    notInterestedPosts: {},
    notInterestedTags: {},
    apiKeys: {},
    securityFlags: [],
    adminAuditLogs: [],
    securityPolicy: createDefaultSecurityPolicy(),
  };
}

class JivLawStore {
  private state: DbState;

  constructor() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        this.state = JSON.parse(raw) as DbState;
        if (!this.state.sessions) this.state.sessions = {};
        if (!this.state.sessionMeta) this.state.sessionMeta = {};
        if (!this.state.refreshTokens) this.state.refreshTokens = {};
        if (!Array.isArray(this.state.treasureChests)) this.state.treasureChests = [];
        if (!Array.isArray(this.state.treasureChestAuditLogs)) this.state.treasureChestAuditLogs = [];
        if (!Array.isArray(this.state.fanClubMemberships)) this.state.fanClubMemberships = [];
        if (!Array.isArray(this.state.fanClubTransactions)) this.state.fanClubTransactions = [];
        if (!this.state.fanClubHostCounters) this.state.fanClubHostCounters = {};
        if (!this.state.pkWinCounters) this.state.pkWinCounters = {};
        if (!this.state.pkOpponentHandleWinCounters) this.state.pkOpponentHandleWinCounters = {};
        if (!this.state.pkProcessedSessions) this.state.pkProcessedSessions = {};
        if (!Array.isArray(this.state.collections)) this.state.collections = [];
        if (!Array.isArray(this.state.marketListings)) this.state.marketListings = [];
        if (!this.state.notInterestedPosts) this.state.notInterestedPosts = {};
        if (!this.state.notInterestedTags) this.state.notInterestedTags = {};
        if (!this.state.apiKeys) this.state.apiKeys = {};
        if (!Array.isArray(this.state.securityFlags)) this.state.securityFlags = [];
        if (!Array.isArray(this.state.adminAuditLogs)) this.state.adminAuditLogs = [];
        if (!this.state.securityPolicy) this.state.securityPolicy = createDefaultSecurityPolicy();
        // Reconcile built-in sound ownerId references when upgrading older state
        const seedOwnerBySoundId: Record<string, string> = {
          's1111111-1111-4111-8111-111111111111': '22222222-2222-4222-8222-222222222222',
          's2222222-2222-4222-8222-222222222222': '22222222-2222-4222-8222-222222222222',
          's3333333-3333-4333-8333-333333333333': '33333333-3333-4333-8333-333333333333',
        };
        let patchedSounds = false;
        for (const s of this.state.sounds || []) {
          if (!s.ownerId) {
            const matchedOwner =
              seedOwnerBySoundId[s.id] ||
              this.state.users.find(
                (u) => u.displayName.toLowerCase() === String(s.artist || '').toLowerCase()
              )?.id;
            if (matchedOwner) {
              s.ownerId = matchedOwner;
              patchedSounds = true;
            }
          }
        }
        // Reconcile legacy hardcoded Aria avatar placeholder on non-Aria users
        const ARIA_ID = '11111111-1111-4111-8111-111111111111';
        const LEGACY_ARIA_AVATAR = '/src/assets/images/creator_aria_avatar_1794529697955.jpg';
        for (const u of this.state.users || []) {
          if (u.id !== ARIA_ID && u.username !== 'aria.prism' && u.avatarUrl === LEGACY_ARIA_AVATAR) {
            u.avatarUrl = '/icon.svg';
            patchedSounds = true;
          }
        }
        // Reconcile generic 'Suara Asli JivLaw' titles to owner's displayName
        for (const p of this.state.posts || []) {
          if (p.soundTitle === 'Suara Asli JivLaw' && !p.soundId) {
            const owner = this.findUserByAnyId(p.soundOwnerId || p.authorId);
            if (owner?.displayName) {
              p.soundTitle = `Suara Asli — ${owner.displayName}`;
              patchedSounds = true;
            }
          }
        }
        if (patchedSounds) this.persist();
      } catch {
        this.state = createSeedState();
        this.persist();
      }
    } else {
      this.state = createSeedState();
      this.persist();
    }
  }

  persist() {
    const tmp = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf-8');
    fs.renameSync(tmp, DB_PATH);
  }

  getState() {
    return this.state;
  }

  uuid() {
    return crypto.randomUUID();
  }

  ensureWallet(userId: string): DbWallet {
    if (!this.state.wallets[userId]) {
      this.state.wallets[userId] = {
        userId,
        coinsBalance: 1000,
        creatorEarningsCoins: 0,
        adEarningsCoins: 0,
        liveEarningsCoins: 0,
        transactions: [
          {
            id: this.uuid(),
            type: 'creator_reward',
            amountCoins: 1000,
            description: 'Saldo Awal Selamat Datang (DEMO)',
            status: 'demo_completed',
            createdAt: new Date().toISOString(),
          },
        ],
      };
      this.persist();
    }
    return this.state.wallets[userId];
  }

  ensureSettings(userId: string): DbUserSettings {
    if (!this.state.settings[userId]) {
      this.state.settings[userId] = {
        userId,
        language: 'id',
        theme: 'aurora-dark',
        autoplayFeed: true,
        defaultMuted: false,
        allowWatermarkDownload: true,
        pushNotifications: true,
        privateAccount: false,
      };
      this.persist();
    }
    return this.state.settings[userId];
  }

  getUserApiKeys(userId: string): DbApiKeysConfig {
    if (!this.state.apiKeys) {
      this.state.apiKeys = {};
    }
    const existing = this.state.apiKeys[userId];
    if (!existing) {
      return {
        fonnteToken: '',
        translatorApiKey: '',
        updatedAt: null,
      };
    }
    return {
      fonnteToken: existing.fonnteToken || '',
      translatorApiKey: existing.translatorApiKey || '',
      updatedAt: existing.updatedAt || null,
    };
  }

  setUserApiKeys(
    userId: string,
    partial: { fonnteToken?: string; translatorApiKey?: string }
  ): DbApiKeysConfig {
    if (!this.state.apiKeys) {
      this.state.apiKeys = {};
    }
    const current = this.getUserApiKeys(userId);
    const next: DbApiKeysConfig = {
      fonnteToken:
        typeof partial.fonnteToken === 'string' ? partial.fonnteToken.trim() : current.fonnteToken,
      translatorApiKey:
        typeof partial.translatorApiKey === 'string'
          ? partial.translatorApiKey.trim()
          : current.translatorApiKey,
      updatedAt: new Date().toISOString(),
    };
    this.state.apiKeys[userId] = next;
    this.persist();
    return next;
  }

  getEnvVars(): Record<string, string> {
    if (!this.state.envVars) {
      this.state.envVars = {};
    }
    return { ...this.state.envVars };
  }

  setEnvVars(partial: Record<string, string>): Record<string, string> {
    if (!this.state.envVars) {
      this.state.envVars = {};
    }
    for (const [key, value] of Object.entries(partial)) {
      if (typeof value === 'string') {
        this.state.envVars[key] = value.trim();
      }
    }
    this.persist();
    return { ...this.state.envVars };
  }

  isSessionTokenExpired(token?: string | null): boolean {
    if (!token) return false;
    const meta = this.state.sessionMeta?.[token];
    if (!meta?.expiresAt) return false;
    const expMs = Date.parse(meta.expiresAt);
    return Number.isFinite(expMs) && Date.now() > expMs;
  }

  issueSessionPair(
    userId: string,
    provider: 'email' | 'whatsapp' | 'supabase' | 'facebook' = 'email',
    existingRefreshToken?: string
  ): { token: string; refreshToken: string; expiresAt: string } {
    if (!this.state.sessions) this.state.sessions = {};
    if (!this.state.sessionMeta) this.state.sessionMeta = {};
    if (!this.state.refreshTokens) this.state.refreshTokens = {};

    const now = new Date();
    const accessExpiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const refreshExpiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();

    const token = this.uuid();
    const refreshToken =
      existingRefreshToken && this.state.refreshTokens[existingRefreshToken]?.userId === userId
        ? existingRefreshToken
        : crypto.randomBytes(32).toString('hex');

    const prevRefresh = this.state.refreshTokens[refreshToken];
    this.state.refreshTokens[refreshToken] = {
      token: refreshToken,
      userId,
      provider: prevRefresh?.provider || provider,
      createdAt: prevRefresh?.createdAt || now.toISOString(),
      lastUsedAt: now.toISOString(),
      expiresAt: refreshExpiresAt,
    };

    this.state.sessions[token] = userId;
    this.state.sessionMeta[token] = {
      userId,
      refreshToken,
      provider: prevRefresh?.provider || provider,
      createdAt: now.toISOString(),
      expiresAt: accessExpiresAt,
    };

    this.ensureWallet(userId);
    this.ensureSettings(userId);
    this.persist();

    return { token, refreshToken, expiresAt: accessExpiresAt };
  }

  ensureRefreshTokenForSession(accessToken: string): string | null {
    if (!accessToken || !this.state.sessions?.[accessToken]) return null;
    if (!this.state.sessionMeta) this.state.sessionMeta = {};
    if (!this.state.refreshTokens) this.state.refreshTokens = {};

    const userId = this.state.sessions[accessToken];
    const existingMeta = this.state.sessionMeta[accessToken];
    if (existingMeta?.refreshToken && this.state.refreshTokens[existingMeta.refreshToken]) {
      return existingMeta.refreshToken;
    }

    const now = new Date();
    const accessExpiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const refreshExpiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const refreshToken = crypto.randomBytes(32).toString('hex');

    this.state.refreshTokens[refreshToken] = {
      token: refreshToken,
      userId,
      provider: existingMeta?.provider || 'email',
      createdAt: now.toISOString(),
      lastUsedAt: now.toISOString(),
      expiresAt: refreshExpiresAt,
    };
    this.state.sessionMeta[accessToken] = {
      userId,
      refreshToken,
      provider: existingMeta?.provider || 'email',
      createdAt: existingMeta?.createdAt || now.toISOString(),
      expiresAt: existingMeta?.expiresAt || accessExpiresAt,
    };
    this.persist();
    return refreshToken;
  }

  refreshSession(
    refreshToken: string
  ): { token: string; refreshToken: string; expiresAt: string; user: DbUser } | null {
    const clean = String(refreshToken || '').trim();
    if (!clean) return null;
    const entry = this.state.refreshTokens?.[clean];
    if (!entry) return null;

    const expMs = Date.parse(entry.expiresAt);
    if (Number.isFinite(expMs) && Date.now() > expMs) {
      delete this.state.refreshTokens![clean];
      this.persist();
      return null;
    }

    const user = this.state.users.find((u) => u.id === entry.userId);
    if (!user) {
      delete this.state.refreshTokens![clean];
      this.persist();
      return null;
    }

    const issued = this.issueSessionPair(user.id, entry.provider || 'email', clean);
    return { ...issued, user };
  }

  revokeSession(accessToken?: string | null, refreshToken?: string | null) {
    let changed = false;
    const linkedRefresh =
      accessToken && this.state.sessionMeta?.[accessToken]?.refreshToken
        ? this.state.sessionMeta[accessToken].refreshToken
        : null;

    if (accessToken) {
      if (this.state.sessions?.[accessToken]) {
        delete this.state.sessions[accessToken];
        changed = true;
      }
      if (this.state.sessionMeta?.[accessToken]) {
        delete this.state.sessionMeta[accessToken];
        changed = true;
      }
    }

    const tokensToRevoke = new Set<string>();
    if (refreshToken && String(refreshToken).trim()) {
      tokensToRevoke.add(String(refreshToken).trim());
    }
    if (linkedRefresh) {
      tokensToRevoke.add(linkedRefresh);
    }
    for (const rt of tokensToRevoke) {
      if (this.state.refreshTokens?.[rt]) {
        delete this.state.refreshTokens[rt];
        changed = true;
      }
    }

    if (changed) {
      this.persist();
    }
  }

  getUserByToken(token?: string | null): DbUser | null {
    if (!token) return null;
    const userId = this.state.sessions[token];
    if (!userId) return null;
    if (this.isSessionTokenExpired(token)) return null;
    return this.state.users.find((u) => u.id === userId) || null;
  }

  toPublicProfile(user: DbUser, viewerId?: string | null) {
    const starsCount = this.state.posts
      .filter((p) => p.authorId === user.id && p.status === 'published')
      .reduce((sum, p) => sum + p.likes.length, 0);
    const viewer = viewerId ? this.state.users.find((u) => u.id === viewerId) : null;
    const isSelf = viewerId === user.id;
    const adminFlag = isAdminUser(user);
    const isOfficial = user.username === 'jivlaw.atelier' || adminFlag;
    const fanClubRecords = (this.state.fanClubMemberships || []).filter((m) => m.hostId === user.id);
    const existingMembership = viewerId
      ? fanClubRecords.find((m) => m.userId === viewerId) || null
      : null;
    const legacyList = Array.isArray(user.fanClubMembers) ? user.fanClubMembers : [];
    const legacyIndex = viewerId ? legacyList.indexOf(viewerId) : -1;
    const isLegacyMember = !existingMembership && legacyIndex >= 0;
    const myMembership =
      existingMembership ||
      (isLegacyMember && viewerId
        ? {
            id: `legacy-fc-${user.id}-${viewerId}`,
            hostId: user.id,
            userId: viewerId,
            memberNumber: Math.max(1, legacyIndex + 1),
            level: 1 as const,
            starsPaid: 0,
            totalStarsPaid: 0,
            transactionStatus: 'completed' as const,
            lastTransactionId: `legacy-${user.id}-${viewerId}`,
            joinedAt: user.createdAt,
            updatedAt: user.createdAt,
          }
        : null);
    const membersCount = Math.max(fanClubRecords.length, legacyList.length);
    const isFanClubMember = Boolean(myMembership);
    return {
      id: user.id,
      email: isSelf ? user.email : undefined,
      username: user.username,
      displayName: user.displayName,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      isPrivate: user.isPrivate,
      emailVerified: user.emailVerified,
      role: isSelf ? (adminFlag ? 'admin' : 'user') : undefined,
      isAdmin: isSelf ? adminFlag : undefined,
      supabaseUserId: isSelf ? user.supabaseUserId : undefined,
      isOfficial,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      starsCount,
      isFollowing: viewerId ? user.followers.includes(viewerId) : false,
      fanClubMembersCount: membersCount,
      isFanClubMember,
      myFanClubMembership: myMembership,
      pkWins:
        typeof (this.state.pkWinCounters || {})[user.id] === 'number'
          ? Math.max(0, Math.floor((this.state.pkWinCounters || {})[user.id]))
          : Math.max(0, Math.floor(Number(user.pkWins || 0))),
      isBlocked: viewer ? viewer.blockedUsers.includes(user.id) : false,
      createdAt: user.createdAt,
    };
  }

  findUserByAnyId(id?: string | null): DbUser | undefined {
    if (!id) return undefined;
    const clean = String(id).trim();
    if (!clean) return undefined;
    return this.state.users.find((u) => u.id === clean || u.supabaseUserId === clean);
  }

  resolveSoundOwnerUser(target: {
    soundId?: string;
    soundOwnerId?: string;
    userId?: string;
    authorId?: string;
    artist?: string;
  }): DbUser | undefined {
    const explicitOwnerId = target.soundOwnerId || target.userId;
    if (explicitOwnerId) {
      const explicit = this.findUserByAnyId(explicitOwnerId);
      if (explicit) return explicit;
    }

    let catalogSound: DbSound | undefined;
    if (target.soundId) {
      if (target.soundId.startsWith('post:')) {
        const sourcePostId = target.soundId.slice(5);
        const sourcePost = this.state.posts.find((p) => p.id === sourcePostId);
        if (sourcePost) {
          const sourceAuthor = this.findUserByAnyId(sourcePost.soundOwnerId || sourcePost.authorId);
          if (sourceAuthor) return sourceAuthor;
        }
      }

      catalogSound = this.state.sounds.find((s) => s.id === target.soundId);
      if (catalogSound) {
        const byOwnerId = this.findUserByAnyId(catalogSound.ownerId || catalogSound.userId);
        if (byOwnerId) return byOwnerId;
        if (catalogSound.sourceType !== 'external' && catalogSound.artist) {
          const byArtist = this.state.users.find(
            (u) =>
              u.displayName.toLowerCase() === String(catalogSound!.artist || '').toLowerCase() ||
              u.username.toLowerCase() === String(catalogSound!.artist || '').toLowerCase()
          );
          if (byArtist) return byArtist;
        }
        // Catalog/external sound exists without a matching JivLaw user profile — do NOT fall back to video uploader
        return undefined;
      }
    }

    if (target.artist && (!catalogSound || catalogSound.sourceType !== 'external')) {
      const byArtist = this.state.users.find(
        (u) =>
          u.displayName.toLowerCase() === String(target.artist).toLowerCase() ||
          u.username.toLowerCase() === String(target.artist).toLowerCase()
      );
      if (byArtist) return byArtist;
    }

    // Only default to post author for original post audio when no explicit external sound/owner ID was specified
    if (target.authorId && !target.soundId && !explicitOwnerId) {
      return this.findUserByAnyId(target.authorId);
    }

    return undefined;
  }

  toAudioOwnerSummary(
    owner: DbUser | undefined,
    fallbackId: string,
    fallbackDisplayName?: string,
    viewerId?: string | null,
    meta?: {
      ownerId?: string;
      userId?: string;
      avatarUrl?: string;
      sourceType?: 'user' | 'official' | 'external';
      sourceLabel?: string;
      sourceUrl?: string;
    }
  ) {
    if (owner) {
      const isOfficial =
        owner.username === 'jivlaw.atelier' ||
        isAdminUser(owner) ||
        meta?.sourceType === 'official';
      return {
        id: owner.id,
        ownerId: owner.id,
        userId: owner.supabaseUserId || owner.id,
        username: owner.username,
        displayName: owner.displayName,
        avatarUrl: owner.avatarUrl || '/icon.svg',
        bio: owner.bio,
        followersCount: owner.followers.length,
        isFollowing: viewerId ? owner.followers.includes(viewerId) : false,
        hasProfile: true,
        sourceType: (isOfficial ? 'official' : 'user') as 'user' | 'official' | 'external',
        sourceLabel: meta?.sourceLabel || (isOfficial ? 'Akun Resmi JivLaw' : undefined),
        sourceUrl: meta?.sourceUrl,
      };
    }
    return {
      id: fallbackId,
      ownerId: meta?.ownerId || fallbackId,
      userId: meta?.userId,
      username: undefined,
      displayName: fallbackDisplayName || meta?.sourceLabel || 'Sumber Audio Eksternal',
      avatarUrl: meta?.avatarUrl || '',
      bio: '',
      followersCount: 0,
      isFollowing: false,
      hasProfile: false,
      sourceType: (meta?.sourceType || 'external') as 'user' | 'official' | 'external',
      sourceLabel: meta?.sourceLabel,
      sourceUrl: meta?.sourceUrl,
    };
  }

  toPublicSound(sound: DbSound, viewerId?: string | null) {
    const owner = this.resolveSoundOwnerUser({
      soundId: sound.id,
      soundOwnerId: sound.ownerId,
      userId: sound.userId,
      artist: sound.artist,
    });
    const usesInPosts = this.state.posts.filter(
      (p) => p.status === 'published' && p.audience === 'public' && p.soundId === sound.id
    ).length;
    return {
      ...sound,
      ownerId: owner?.id || sound.ownerId,
      userId: owner?.supabaseUserId || owner?.id || sound.userId || sound.ownerId,
      owner: this.toAudioOwnerSummary(
        owner,
        sound.ownerId || sound.userId || sound.id,
        owner?.displayName || sound.artist,
        viewerId,
        {
          ownerId: sound.ownerId,
          userId: sound.userId,
          avatarUrl: sound.coverUrl,
          sourceType: sound.sourceType,
          sourceLabel: sound.sourceLabel,
          sourceUrl: sound.sourceUrl,
        }
      ),
      usesCount: Math.max(sound.usesCount, usesInPosts),
    };
  }

  toPublicPost(post: DbPost, viewerId?: string | null) {
    const author = this.findUserByAnyId(post.authorId);
    const catalogSound = post.soundId
      ? this.state.sounds.find((s) => s.id === post.soundId)
      : undefined;
    const isOriginalPostAudio =
      !post.soundId && (!post.soundOwnerId || post.soundOwnerId === post.authorId);
    const soundOwnerUser = this.resolveSoundOwnerUser(post) || (isOriginalPostAudio ? author : undefined);
    const soundFallbackName =
      catalogSound?.artist ||
      (isOriginalPostAudio ? author?.displayName : undefined) ||
      catalogSound?.sourceLabel ||
      post.soundTitle ||
      'Sumber Audio';
    const soundOwner = this.toAudioOwnerSummary(
      soundOwnerUser,
      post.soundOwnerId || catalogSound?.ownerId || catalogSound?.userId || post.authorId,
      soundFallbackName,
      viewerId,
      {
        ownerId: post.soundOwnerId || catalogSound?.ownerId,
        userId: catalogSound?.userId,
        avatarUrl: catalogSound?.coverUrl,
        sourceType: catalogSound?.sourceType,
        sourceLabel: catalogSound?.sourceLabel,
        sourceUrl: catalogSound?.sourceUrl,
      }
    );
    const commentsCount = this.state.comments.filter((c) => c.postId === post.id).length;
    return {
      id: post.id,
      authorId: post.authorId,
      author: author
        ? {
            id: author.id,
            username: author.username,
            displayName: author.displayName,
            avatarUrl: author.avatarUrl || '/icon.svg',
            isFollowing: viewerId ? author.followers.includes(viewerId) : false,
          }
        : {
            id: post.authorId,
            username: 'creator',
            displayName: 'Kreator JivLaw',
            avatarUrl: '/icon.svg',
            isFollowing: false,
          },
      videoUrl: post.videoUrl,
      sourceVideoUrl: post.sourceVideoUrl,
      storagePath: post.storagePath,
      coverUrl: post.coverUrl,
      caption: post.caption,
      hashtags: post.hashtags,
      category: post.category,
      soundId: post.soundId,
      soundTitle: post.soundTitle,
      soundOwnerId: soundOwner.id,
      soundOwner,
      audioMix: post.audioMix || null,
      audience: post.audience,
      status: post.status,
      allowComments: post.allowComments,
      allowDuet: post.allowDuet,
      allowStitch: post.allowStitch ?? post.allowDuet,
      allowDownload: post.allowDownload,
      allowSoundReuse: post.allowSoundReuse,
      allowAdAttribution: post.allowAdAttribution,
      filterPreset: post.filterPreset,
      textOverlay: post.textOverlay,
      trimStart: post.trimStart,
      trimEnd: post.trimEnd,
      videoFileName: post.videoFileName,
      videoSizeBytes: post.videoSizeBytes,
      videoDurationSeconds: post.videoDurationSeconds,
      videoMimeType: post.videoMimeType,
      viewsCount: post.viewsCount,
      likesCount: post.likes.length,
      commentsCount,
      savesCount: post.saves.length,
      sharesCount: post.sharesCount,
      isLiked: viewerId ? post.likes.includes(viewerId) : false,
      isSaved: viewerId ? post.saves.includes(viewerId) : false,
      createdAt: post.createdAt,
    };
  }

  formatGeneralLocation(raw: string): string {
    const clean = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    const segments = clean
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const candidate =
      segments.length >= 2
        ? segments.slice(-2).join(', ')
        : segments[0] || clean;
    const stripped = candidate
      .replace(/^(?:jl\.?|jalan|gg\.?|gang|blok|perum\.?|komplek|rt\.?\s*\d+[^,\s]*|rw\.?\s*\d+[^,\s]*)\s+/gi, '')
      .replace(/\bno\.?\s*\d+[a-zA-Z]*/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    return stripped || candidate;
  }

  toPublicMarketListing(item: DbMarketListing, viewerId?: string | null) {
    const seller = this.findUserByAnyId(item.sellerId);
    const isOwner = Boolean(viewerId && (viewerId === item.sellerId || viewerId === seller?.id || viewerId === seller?.supabaseUserId));
    const structuredDisplay = [item.admin2Name, item.admin1Name, item.countryName]
      .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
      .join(', ');
    const generalArea =
      structuredDisplay ||
      (typeof item.locationDisplay === 'string' && item.locationDisplay.trim()) ||
      this.formatGeneralLocation(item.locationText);
    const locationDisplay = generalArea || item.locationText;
    return {
      id: item.id,
      sellerId: item.sellerId,
      seller: seller
        ? {
            id: seller.id,
            username: seller.username,
            displayName: seller.displayName,
            avatarUrl: seller.avatarUrl || '/icon.svg',
            createdAt: seller.createdAt,
            isFollowing: viewerId ? seller.followers.includes(viewerId) : false,
          }
        : {
            id: item.sellerId,
            username: 'penjual',
            displayName: 'Penjual JivLaw',
            avatarUrl: '/icon.svg',
            createdAt: item.createdAt,
            isFollowing: false,
          },
      title: item.title,
      category: item.category,
      price: item.price,
      currency: item.currency,
      condition: item.condition,
      description: item.description,
      specifications: item.specifications,
      // Always expose general public area (admin2, admin1, country) to buyers; never leak private street address
      locationText: generalArea || (isOwner ? item.locationText : ''),
      locationDisplay,
      locationPrivacy: item.locationPrivacy,
      countryId: typeof item.countryId === 'number' && Number.isFinite(item.countryId) ? item.countryId : null,
      admin1Id: typeof item.admin1Id === 'number' && Number.isFinite(item.admin1Id) ? item.admin1Id : null,
      admin2Id: typeof item.admin2Id === 'number' && Number.isFinite(item.admin2Id) ? item.admin2Id : null,
      countryCode: item.countryCode || null,
      countryName: item.countryName || null,
      admin1Name: item.admin1Name || null,
      admin2Name: item.admin2Name || null,
      latitude:
        typeof item.latitude === 'number' && Number.isFinite(item.latitude)
          ? isOwner
            ? item.latitude
            : Math.round(item.latitude * 100) / 100
          : null,
      longitude:
        typeof item.longitude === 'number' && Number.isFinite(item.longitude)
          ? isOwner
            ? item.longitude
            : Math.round(item.longitude * 100) / 100
          : null,
      imageUrl: item.imageUrl || item.photos?.[0] || undefined,
      image_url: item.imageUrl || item.photos?.[0] || undefined,
      photos: Array.isArray(item.photos) ? item.photos : [],
      videoUrl: item.videoUrl || undefined,
      videoCoverUrl: item.videoCoverUrl || undefined,
      status: item.status,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}

export const store = new JivLawStore();


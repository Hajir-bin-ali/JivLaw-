import 'dotenv/config';
import dotenv from 'dotenv';
import express from 'express';
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';

const envLocalPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath, override: false });
}
import { execFile } from 'child_process';
import { promisify } from 'util';
import bcrypt from 'bcryptjs';
import { WebSocketServer, WebSocket } from 'ws';
import {
  getUserModeratorPermissions,
  getUserSecurityRole,
  isAdminUser,
  store,
  type AdminSecurityRole,
  type DbLiveStream,
  type DbMarketCategory,
  type DbMarketCondition,
  type DbMarketCurrency,
  type DbMarketListing,
  type DbMarketLocationPrivacy,
  type DbSecurityFlag,
  type DbUser,
} from './server/store.ts';
import {
  assignModeratorAccount,
  evaluateAccountRisk,
  evaluateContentRisk,
  executeModeratorAction,
  executeSuperAdminDecision,
  getSuperAdminPasscodeState,
  isSuperAdminElevationValid,
  recordSecurityAudit,
  registerUserReportIntoSecurityQueue,
  revokeSuperAdminElevationToken,
  runAiAdminSweep,
  setupInitialSuperAdminPasscode,
  updateSecurityPolicy,
  verifySuperAdminPasscode,
} from './server/securityEngine.ts';
import { logSanitizedFonnteRequest } from './server/fonnteDiagnostic.ts';
import { renderDownloadVideo } from './server/renderDownloadVideo.ts';
import {
  getMergeJob,
  startStagedVideoMergeJob,
  type MergeTransitionType,
} from './server/mergeVideos.ts';
import {
  getCreativeRenderJob,
  startCreativeTemplateRenderJob,
  type CreativeTemplateClipInput,
} from './server/creativeRender.ts';
import { mixVideoAndAudioTrack, PRIVATE_AUDIO_TMP_DIR } from './server/mixVideoAudio.ts';
import { findMagicLexGift, getGiftTierInfo, MAGIC_LEX_GIFTS } from './src/data/magicLexGifts.ts';
import type {
  LiveGuestInvite,
  LiveGuestParticipant,
  LiveMultiGuestConfig,
  LiveMultiGuestSlot,
  LivePkGiftRecord,
  LivePkRoundRecord,
  LivePkRoundSummary,
  LivePkSeriesRecord,
  MultiGuestBoxCount,
  MultiGuestLayoutMode,
  MultiGuestMoveDirection,
  MultiGuestTileSize,
} from './src/types/jivlaw.ts';
import {
  buildTreasureChestAuditEntry,
  distributeStarsUnevenly,
  MAX_TREASURE_CHEST_BUDGET_STARS,
  MAX_TREASURE_CHEST_RECIPIENTS,
  MIN_TREASURE_CHEST_BUDGET_STARS,
  MIN_TREASURE_CHEST_RECIPIENTS,
  mutateUserStarBalanceAuthoritative,
  normalizeTreasureChestDesignId,
  normalizeTreasureChestDuration,
  sanitizeTreasureChestForViewer,
} from './server/treasureChest.ts';
import {
  formatGiftActivityComment,
  resolveSenderNickname,
} from './src/utils/giftPresentation.ts';
import {
  isPortugueseCountryCode,
  isSpanishCountryCode,
  sanitizeAndValidateWhatsAppPhone,
} from './src/lib/whatsappPhone.ts';
import {
  auditSupabaseMedia,
  deleteMarketListingFromSupabase,
  deletePostFromSupabaseDb,
  deleteSupabaseStorageObjectDetailed,
  deleteSupabaseStorageObjects,
  deleteSupabaseTableRowDetailed,
  ensureSupabaseProfileRow,
  extractSupabaseBucketAndPath,
  extractSupabaseStoragePath,
  fetchAllPkWinStreaksFromSupabase,
  fetchPkJsonSettingFromSupabase,
  fetchProfileFromSupabaseByHandleOrId,
  fetchSinglePkWinStreakFromSupabase,
  getServerSupabaseConfig,
  hydratePostsFromSupabase,
  invalidateSupabaseProfileCache,
  refreshProfilesFromSupabase,
  syncFacebookUserToSupabaseAuth,
  syncMarketListingToSupabase,
  uploadLocalMediaToSupabaseStorage,
  upsertPkJsonSettingToSupabase,
  upsertPkWinStreakToSupabase,
  upsertPostToSupabaseDb,
} from './server/supabaseMedia.ts';
import {
  AD_PACKAGES,
  captureAndVerifyPayPalOrder,
  computeActiveAdCampaigns,
  createPaymentOrderAndInitiateGateway,
  fetchStarGiftsCatalog,
  fetchStarTransactions,
  fetchTransaksiKoin,
  fetchUserTopupOrders,
  getOrEnsureStarWalletBySupabaseId,
  getPaymentGatewayEnvStatus,
  handleLemonSqueezyWebhookNotification,
  handleMidtransWebhookNotification,
  handlePayPalWebhookNotification,
  inspectSupabasePaymentSchema,
  PAYMENT_METHODS,
  resolveSupabaseUserIdForDbUser,
  sendCatalogGiftAtomically,
  sendStarGiftAtomically,
  TOPUP_PACKAGES,
  verifyMidtransOrderStatusWithGateway,
  type SupportedPaymentMethod,
} from './server/supabasePayments.ts';
import {
  buildSmartWalletPeriodReport,
  createBankAccount,
  deleteBankAccount,
  getSmartWalletOverview,
  getSmartWalletTableRecords,
  logAdminActivity,
  reconcileSmartWalletRelations,
  recordLiveGiftRevenueSplit,
  recordPlatformServiceRevenue,
  requestAdminPayout,
  settlePendingPlatformRevenue,
  SMART_WALLET_14_TABLES,
  updateAdminPayoutStatus,
  updateBankAccount,
  updateSmartWalletSettings,
  verifySmartWalletAdminAccess,
} from './server/smartWallet.ts';

const execFileAsync = promisify(execFile);

const PORT = 3000;
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const CHUNKED_TMP_DIR = path.join(os.tmpdir(), 'jivlaw-chunked-uploads');
const SHARE_TMP_DIR = path.join(os.tmpdir(), 'jivlaw-share-target');
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB limit for base64 upload
const MAX_RAW_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB limit per streaming/chunked video clip

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
if (!fs.existsSync(PRIVATE_AUDIO_TMP_DIR)) {
  fs.mkdirSync(PRIVATE_AUDIO_TMP_DIR, { recursive: true });
}
if (!fs.existsSync(CHUNKED_TMP_DIR)) {
  fs.mkdirSync(CHUNKED_TMP_DIR, { recursive: true });
}
if (!fs.existsSync(SHARE_TMP_DIR)) {
  fs.mkdirSync(SHARE_TMP_DIR, { recursive: true });
}

interface ChunkedUploadSession {
  uploadId: string;
  userId: string;
  fileName: string;
  mimeType: string;
  ext: string;
  totalBytes: number;
  receivedBytes: number;
  tmpPath: string;
  createdAt: number;
}

const chunkedSessions = new Map<string, ChunkedUploadSession>();
const shareTargetCache = new Map<
  string,
  {
    title: string;
    text: string;
    files: { fileName: string; mimeType: string; filePath: string; sizeBytes: number }[];
    createdAt: number;
  }
>();

function cleanupExpiredUploadTmp() {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [id, session] of chunkedSessions.entries()) {
    if (session.createdAt < cutoff) {
      chunkedSessions.delete(id);
      try {
        if (fs.existsSync(session.tmpPath)) fs.unlinkSync(session.tmpPath);
      } catch {
        /* ignore */
      }
    }
  }
  const shareCutoff = Date.now() - 15 * 60 * 1000;
  for (const [token, entry] of shareTargetCache.entries()) {
    if (entry.createdAt < shareCutoff) {
      shareTargetCache.delete(token);
      for (const f of entry.files) {
        try {
          if (fs.existsSync(f.filePath)) fs.unlinkSync(f.filePath);
        } catch {
          /* ignore */
        }
      }
    }
  }
}

function detectVideoExtension(fileName?: string, rawMime?: string): string {
  const cleanName = String(fileName || '').split('?')[0].trim();
  const dotIdx = cleanName.lastIndexOf('.');
  if (dotIdx !== -1) {
    const ext = cleanName.slice(dotIdx + 1).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (['mp4', 'mov', 'webm', 'm4v', '3gp', '3gpp', 'mkv', 'avi', 'flv', 'mpeg', 'mpg', 'ts', 'mts', 'ogv'].includes(ext)) {
      return ext === '3gpp' ? '3gp' : ext;
    }
  }
  const lower = String(rawMime || '').toLowerCase();
  if (lower.includes('webm')) return 'webm';
  if (lower.includes('quicktime')) return 'mov';
  if (lower.includes('matroska')) return 'mkv';
  if (lower.includes('3gpp')) return '3gp';
  if (lower.includes('x-m4v')) return 'm4v';
  return 'mp4';
}

function mimeFromVideoExt(ext: string): string {
  switch (ext) {
    case 'webm':
      return 'video/webm';
    case 'mov':
      return 'video/quicktime';
    case 'mkv':
      return 'video/x-matroska';
    case '3gp':
      return 'video/3gpp';
    case 'm4v':
      return 'video/x-m4v';
    default:
      return 'video/mp4';
  }
}

async function probeAndEnsurePlayableVideo(
  inputPath: string,
  fileName: string,
  origMime: string,
  origExt: string
): Promise<{
  finalUrl: string;
  coverUrl: string;
  sizeBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
  mime: string;
  fileName: string;
  transcoded: boolean;
}> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_format',
    '-show_streams',
    '-of',
    'json',
    inputPath,
  ]);
  const info = JSON.parse(stdout || '{}') as {
    streams?: {
      codec_type?: string;
      codec_name?: string;
      width?: number;
      height?: number;
      duration?: string;
    }[];
    format?: { duration?: string; size?: string };
  };

  const streams = info.streams || [];
  const videoStream = streams.find((s) => s.codec_type === 'video');
  const audioStream = streams.find((s) => s.codec_type === 'audio');
  if (!videoStream) {
    throw new Error('File tidak mengandung stream video yang valid.');
  }

  const rawDur = Number(videoStream.duration || info.format?.duration || 0);
  const durationSeconds = Number.isFinite(rawDur) && rawDur > 0 ? Math.max(1, Math.round(rawDur * 10) / 10) : 5;
  const width = Number(videoStream.width) || 720;
  const height = Number(videoStream.height) || 1280;
  const vCodec = (videoStream.codec_name || '').toLowerCase();
  const aCodec = (audioStream?.codec_name || '').toLowerCase();

  const webVideoCodecs = new Set(['h264', 'vp8', 'vp9', 'av1']);
  const webAudioCodecs = new Set(['', 'aac', 'opus', 'vorbis', 'mp3', 'flac']);
  const webContainers = new Set(['mp4', 'mov', 'webm', 'm4v']);

  let finalFilename = path.basename(inputPath);
  let finalPath = inputPath;
  let finalMime = origMime || mimeFromVideoExt(origExt);
  let transcoded = false;

  const isDirectlyPlayable =
    webContainers.has(origExt) && webVideoCodecs.has(vCodec) && webAudioCodecs.has(aCodec);

  if (!isDirectlyPlayable) {
    const outFilename = `video-${store.uuid()}.mp4`;
    const outPath = path.join(UPLOAD_DIR, outFilename);
    const canCopyVideo = vCodec === 'h264';
    const canCopyAudio = !audioStream || aCodec === 'aac' || aCodec === 'mp3';

    const args: string[] = ['-y', '-i', inputPath];
    if (canCopyVideo) {
      args.push('-c:v', 'copy');
    } else {
      args.push('-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p');
    }
    if (!audioStream) {
      args.push('-an');
    } else if (canCopyAudio) {
      args.push('-c:a', 'copy');
    } else {
      args.push('-c:a', 'aac', '-b:a', '192k');
    }
    args.push('-movflags', '+faststart', outPath);

    await execFileAsync('ffmpeg', args, { maxBuffer: 20 * 1024 * 1024 });
    try {
      if (fs.existsSync(inputPath) && inputPath !== outPath) {
        fs.unlinkSync(inputPath);
      }
    } catch {
      /* ignore */
    }
    finalPath = outPath;
    finalFilename = outFilename;
    finalMime = 'video/mp4';
    transcoded = true;
  }

  const finalStats = fs.statSync(finalPath);
  let coverUrl = '';
  try {
    const thumbFilename = `thumb-${store.uuid()}.jpg`;
    const thumbPath = path.join(UPLOAD_DIR, thumbFilename);
    const seekTime = Math.min(0.4, Math.max(0.05, durationSeconds * 0.1));
    await execFileAsync('ffmpeg', [
      '-y',
      '-ss',
      seekTime.toFixed(2),
      '-i',
      finalPath,
      '-vframes',
      '1',
      '-q:v',
      '4',
      '-vf',
      'scale=360:-2',
      thumbPath,
    ]);
    if (fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 0) {
      coverUrl = `/uploads/${thumbFilename}`;
    }
  } catch {
    /* cover optional */
  }

  return {
    finalUrl: `/uploads/${finalFilename}`,
    coverUrl,
    sizeBytes: finalStats.size,
    durationSeconds,
    width,
    height,
    mime: finalMime,
    fileName: fileName || finalFilename,
    transcoded,
  };
}

async function resolveAndVerifyPostVideoUrl(videoUrl: string): Promise<{ ok: boolean; error?: string; localPath?: string }> {
  if (!videoUrl) {
    return { ok: false, error: 'URL video wajib disertakan.' };
  }
  if (videoUrl.startsWith('blob:') || videoUrl.startsWith('data:')) {
    return {
      ok: false,
      error: 'URL sementara (blob) tidak valid untuk diposting. Unggah file video asli hingga selesai terlebih dahulu.',
    };
  }
  if (videoUrl.startsWith('/uploads/')) {
    const candidate = path.resolve(UPLOAD_DIR, videoUrl.slice('/uploads/'.length));
    if (!candidate.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(candidate)) {
      return { ok: false, error: 'File video belum tersimpan di server. Silakan unggah ulang video.' };
    }
    const stat = fs.statSync(candidate);
    if (stat.size <= 0) {
      return { ok: false, error: 'File video yang diunggah kosong atau rusak.' };
    }
    return { ok: true, localPath: candidate };
  }
  if (videoUrl.startsWith('/')) {
    const publicRoot = path.resolve(process.cwd(), 'public');
    const candidate = path.resolve(publicRoot, videoUrl.replace(/^\/+/, ''));
    if (!candidate.startsWith(publicRoot + path.sep) || !fs.existsSync(candidate)) {
      return { ok: false, error: 'File sumber video tidak ditemukan di server.' };
    }
    return { ok: true, localPath: candidate };
  }
  if (videoUrl.startsWith('https://') || videoUrl.startsWith('http://')) {
    try {
      const head = await fetch(videoUrl, { method: 'HEAD' });
      if (head.ok) return { ok: true };
      const ranged = await fetch(videoUrl, { method: 'GET', headers: { Range: 'bytes=0-1' } });
      if (ranged.ok || ranged.status === 206) return { ok: true };
      return { ok: false, error: `Video pada URL penyimpanan tidak dapat diakses (${ranged.status}).` };
    } catch {
      return { ok: false, error: 'Gagal memverifikasi URL video di penyimpanan cloud.' };
    }
  }
  return { ok: false, error: 'Format alamat video tidak didukung.' };
}

const privateAudioTokens = new Map<
  string,
  { filePath: string; ownerId: string; createdAt: number }
>();

function cleanupExpiredPrivateAudio() {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [token, info] of privateAudioTokens.entries()) {
    if (info.createdAt < cutoff) {
      privateAudioTokens.delete(token);
      try {
        if (fs.existsSync(info.filePath)) fs.unlinkSync(info.filePath);
      } catch {
        /* ignore */
      }
    }
  }
}

interface AuthedRequest extends express.Request {
  user?: ReturnType<typeof store.getUserByToken>;
  tokenExpired?: boolean;
  accessToken?: string | null;
  rawBody?: Buffer;
}

const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests = 60, windowMs = 60_000) {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= maxRequests;
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const urlPath = (request.url || '').split('?')[0];
    if (urlPath === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  // Track connected WebSocket clients by userId and active live room
  const wsClients = new Map<WebSocket, { userId?: string; liveRoomId?: string }>();
  const pendingGuestDisconnectTimers = new Map<string, ReturnType<typeof setTimeout>>();

  const GUEST_INVITE_TTL_MS = 30_000;
  const MAX_MULTI_GUEST_TOTAL_PARTICIPANTS = 9;

  function normalizeMultiGuestBoxCount(raw: unknown): MultiGuestBoxCount {
    const n = Number(raw);
    if (n === 2) return 2;
    if (n === 6) return 6;
    if (n === 9) return 9;
    return 4;
  }

  function normalizeMultiGuestLayoutMode(raw: unknown): MultiGuestLayoutMode {
    if (raw === 'panel' || raw === 'fixed') return raw;
    return 'grid';
  }

  function ensureUserFollowPointsInitialized(user: DbUser) {
    if (!Array.isArray(user.rewardedFollowerIds)) {
      user.rewardedFollowerIds = [...(user.followers || [])];
    }
    if (typeof user.followPoints !== 'number' || !Number.isFinite(user.followPoints)) {
      user.followPoints = user.rewardedFollowerIds.length * 3;
    }
  }

  function decorateGuestParticipant(
    stream: DbLiveStream,
    guest: LiveGuestParticipant,
    viewerId?: string | null
  ): LiveGuestParticipant {
    const users = store.getState().users;
    const u = users.find((usr) => usr.id === guest.id);
    if (u) {
      ensureUserFollowPointsInitialized(u);
    }
    const starsCount = Math.max(
      0,
      Math.floor(stream.guestStarsByUserId?.[guest.id] ?? guest.starsCount ?? 0)
    );
    const followersCount = u ? u.followers.length : Math.max(0, guest.followersCount || 0);
    const followPoints = u
      ? Math.max(0, Math.floor(u.followPoints ?? 0))
      : Math.max(0, Math.floor(guest.followPoints ?? 0));
    return {
      ...guest,
      starsCount,
      followersCount,
      followPoints,
      ...(viewerId !== undefined
        ? { isFollowing: Boolean(viewerId && u?.followers.includes(viewerId)) }
        : {}),
    };
  }

  function buildDefaultMultiGuestSlots(
    boxCount: MultiGuestBoxCount,
    hostId: string,
    guests: LiveGuestParticipant[],
    existingSlots?: LiveMultiGuestSlot[]
  ): LiveMultiGuestSlot[] {
    const validIds = new Set<string>([hostId, ...guests.map((g) => g.id)]);
    const slots: LiveMultiGuestSlot[] = Array.from({ length: boxCount }, (_, idx) => ({
      slotIndex: idx,
      participantId: null,
      size: 'normal' as MultiGuestTileSize,
      locked: false,
    }));

    const assignedIds = new Set<string>();
    if (Array.isArray(existingSlots)) {
      for (const old of existingSlots) {
        if (old.slotIndex < 0 || old.slotIndex >= boxCount) continue;
        const size: MultiGuestTileSize =
          old.size === 'compact' || old.size === 'large' ? old.size : 'normal';
        const pid =
          old.participantId && validIds.has(old.participantId) && !assignedIds.has(old.participantId)
            ? old.participantId
            : null;
        if (pid) assignedIds.add(pid);
        slots[old.slotIndex] = {
          slotIndex: old.slotIndex,
          participantId: pid,
          size,
          locked: pid ? false : Boolean(old.locked),
        };
      }
    }

    const placeParticipant = (pid: string, preferredIdx?: number | null) => {
      if (assignedIds.has(pid)) return;
      if (
        typeof preferredIdx === 'number' &&
        preferredIdx >= 0 &&
        preferredIdx < boxCount &&
        !slots[preferredIdx].participantId &&
        !slots[preferredIdx].locked
      ) {
        slots[preferredIdx].participantId = pid;
        slots[preferredIdx].locked = false;
        assignedIds.add(pid);
        return;
      }
      const openIdx = slots.findIndex((s) => !s.participantId && !s.locked);
      if (openIdx >= 0) {
        slots[openIdx].participantId = pid;
        assignedIds.add(pid);
        return;
      }
      const anyEmptyIdx = slots.findIndex((s) => !s.participantId);
      if (anyEmptyIdx >= 0) {
        slots[anyEmptyIdx].participantId = pid;
        slots[anyEmptyIdx].locked = false;
        assignedIds.add(pid);
      }
    };

    placeParticipant(hostId, 0);
    for (const g of guests) {
      placeParticipant(g.id);
    }
    return slots;
  }

  function ensureMultiGuestConfig(stream: DbLiveStream): LiveMultiGuestConfig {
    stream.guests = Array.isArray(stream.guests) ? stream.guests : [];
    stream.guestRequests = Array.isArray(stream.guestRequests) ? stream.guestRequests : [];
    stream.guestInvites = Array.isArray(stream.guestInvites) ? stream.guestInvites : [];
    if (!stream.guestStarsByUserId || typeof stream.guestStarsByUserId !== 'object') {
      stream.guestStarsByUserId = {};
    }
    const cur = stream.multiGuest;
    const minNeededBox: MultiGuestBoxCount =
      stream.guests.length + 1 > 6
        ? 9
        : stream.guests.length + 1 > 4
        ? 6
        : stream.guests.length + 1 > 2
        ? 4
        : 2;
    let boxCount = normalizeMultiGuestBoxCount(cur?.boxCount ?? 4);
    if (stream.guests.length + 1 > boxCount) {
      boxCount = minNeededBox;
    }
    const layoutMode = normalizeMultiGuestLayoutMode(cur?.layoutMode);
    const validIds = new Set<string>([stream.hostId, ...stream.guests.map((g) => g.id)]);
    const slots = buildDefaultMultiGuestSlots(boxCount, stream.hostId, stream.guests, cur?.slots);
    let focusedParticipantId =
      cur?.focusedParticipantId && validIds.has(cur.focusedParticipantId)
        ? cur.focusedParticipantId
        : null;
    let focusedSlotIndex =
      typeof cur?.focusedSlotIndex === 'number' &&
      cur.focusedSlotIndex >= 0 &&
      cur.focusedSlotIndex < boxCount
        ? cur.focusedSlotIndex
        : null;
    if (focusedParticipantId) {
      const idx = slots.findIndex((s) => s.participantId === focusedParticipantId);
      focusedSlotIndex = idx >= 0 ? idx : null;
    } else if (focusedSlotIndex !== null && slots[focusedSlotIndex]?.participantId) {
      focusedParticipantId = slots[focusedSlotIndex].participantId;
    }
    const cfg: LiveMultiGuestConfig = {
      enabled: Boolean(cur?.enabled || stream.guests.length > 0),
      boxCount,
      layoutMode,
      focusedParticipantId,
      focusedSlotIndex,
      slots,
      updatedAt: cur?.updatedAt || new Date().toISOString(),
    };
    stream.multiGuest = cfg;
    return cfg;
  }

  function getActiveInvitesForStream(stream: DbLiveStream, nowMs = Date.now()): LiveGuestInvite[] {
    return (stream.guestInvites || []).filter(
      (inv) => inv.status === 'pending' && Date.parse(inv.expiresAt) > nowMs
    );
  }

  function buildLiveGuestsPayload(stream: DbLiveStream, viewerId?: string | null) {
    const multiGuest = ensureMultiGuestConfig(stream);
    const guestInvites = getActiveInvitesForStream(stream);
    const decoratedGuests = stream.guests.map((g) =>
      decorateGuestParticipant(stream, g, viewerId)
    );
    return {
      streamId: stream.id,
      guests: decoratedGuests,
      guestRequests: stream.guestRequests || [],
      guestInvites,
      multiGuest,
      allowGuests: stream.allowGuests,
      hostMicMuted: Boolean(stream.hostMicMuted),
      hostCamOff: Boolean(stream.hostCamOff),
    };
  }

  function sweepExpiredGuestInvites(targetStreamId?: string): boolean {
    const nowMs = Date.now();
    let changed = false;
    const streams = store.getState().liveStreams || [];
    for (const s of streams) {
      if (targetStreamId && s.id !== targetStreamId) continue;
      if (!Array.isArray(s.guestInvites) || s.guestInvites.length === 0) continue;
      const remaining: LiveGuestInvite[] = [];
      let streamDirty = false;
      for (const inv of s.guestInvites) {
        if (inv.status === 'pending' && Date.parse(inv.expiresAt) <= nowMs) {
          streamDirty = true;
          changed = true;
          broadcastToUser(inv.targetUserId, 'live:guest_invite_resolved', {
            streamId: s.id,
            inviteId: inv.id,
            targetUserId: inv.targetUserId,
            targetUsername: inv.targetUsername,
            targetDisplayName: inv.targetDisplayName,
            status: 'expired',
          });
          broadcastToUser(s.hostId, 'live:guest_invite_resolved', {
            streamId: s.id,
            inviteId: inv.id,
            targetUserId: inv.targetUserId,
            targetUsername: inv.targetUsername,
            targetDisplayName: inv.targetDisplayName,
            status: 'expired',
          });
        } else if (inv.status === 'pending') {
          remaining.push(inv);
        } else {
          streamDirty = true;
        }
      }
      if (streamDirty) {
        s.guestInvites = remaining;
        if (s.status === 'active') {
          broadcastToLiveRoom(s.id, 'live:guests', buildLiveGuestsPayload(s));
        }
      }
    }
    if (changed) {
      store.persist();
    }
    return changed;
  }

  const guestInviteExpiryTimer = setInterval(() => {
    try {
      sweepExpiredGuestInvites();
    } catch {
      // Ignore transient sweeper errors
    }
  }, 1000);
  if (typeof guestInviteExpiryTimer.unref === 'function') {
    guestInviteExpiryTimer.unref();
  }

  function hasOtherWsInLiveRoom(userId: string, streamId: string, excludeWs?: WebSocket): boolean {
    for (const [client, cMeta] of wsClients) {
      if (
        client !== excludeWs &&
        client.readyState === WebSocket.OPEN &&
        cMeta.userId === userId &&
        cMeta.liveRoomId === streamId
      ) {
        return true;
      }
    }
    return false;
  }

  function removeGuestFromStreamStage(stream: DbLiveStream, userId: string): boolean {
    const hadGuest = (stream.guests || []).some((g) => g.id === userId);
    if (!hadGuest) return false;
    stream.guests = stream.guests.filter((g) => g.id !== userId);
    const cfg = ensureMultiGuestConfig(stream);
    cfg.updatedAt = new Date().toISOString();
    store.persist();
    broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
    return true;
  }

  function broadcastToAll(event: string, payload: unknown) {
    const raw = JSON.stringify({ event, payload });
    for (const [client] of wsClients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(raw);
      }
    }
  }

  function broadcastToUser(userId: string, event: string, payload: unknown) {
    const raw = JSON.stringify({ event, payload });
    for (const [client, meta] of wsClients) {
      if (meta.userId === userId && client.readyState === WebSocket.OPEN) {
        client.send(raw);
      }
    }
  }

  function broadcastToLiveRoom(streamId: string, event: string, payload: unknown) {
    const raw = JSON.stringify({ event, payload });
    for (const [client, meta] of wsClients) {
      if (meta.liveRoomId === streamId && client.readyState === WebSocket.OPEN) {
        client.send(raw);
      }
    }
  }

  wss.on('connection', (ws) => {
    wsClients.set(ws, {});

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        const meta = wsClients.get(ws) || {};
        if (msg.type === 'auth' && typeof msg.token === 'string') {
          const user = store.getUserByToken(msg.token);
          if (user) {
            meta.userId = user.id;
            wsClients.set(ws, meta);
            if (meta.liveRoomId) {
              const key = `${meta.liveRoomId}:${user.id}`;
              const pending = pendingGuestDisconnectTimers.get(key);
              if (pending) {
                clearTimeout(pending);
                pendingGuestDisconnectTimers.delete(key);
              }
            }
          }
        } else if (msg.type === 'deauth') {
          meta.userId = undefined;
          wsClients.set(ws, meta);
        } else if (msg.type === 'live:join' && typeof msg.streamId === 'string') {
          meta.liveRoomId = msg.streamId;
          wsClients.set(ws, meta);
          if (meta.userId) {
            const key = `${msg.streamId}:${meta.userId}`;
            const pending = pendingGuestDisconnectTimers.get(key);
            if (pending) {
              clearTimeout(pending);
              pendingGuestDisconnectTimers.delete(key);
            }
          }
          const stream = store.getState().liveStreams.find((s) => s.id === msg.streamId);
          if (stream) {
            if (stream.blockedUserIds?.includes(meta.userId || '')) {
              return;
            }
            if (meta.userId && !stream.viewerIds.includes(meta.userId)) {
              stream.viewerIds.push(meta.userId);
              stream.viewerPeak = Math.max(stream.viewerPeak || 1, stream.viewerIds.length);
              store.persist();
              const joiner = store.getState().users.find((u) => u.id === meta.userId);
              if (joiner && joiner.id !== stream.hostId) {
                broadcastToLiveRoom(msg.streamId, 'live:viewer_joined', {
                  streamId: msg.streamId,
                  user: {
                    id: joiner.id,
                    username: joiner.username,
                    displayName: joiner.displayName,
                    avatarUrl: joiner.avatarUrl,
                  },
                  viewerCount: stream.viewerIds.length,
                });
              }
            }
            broadcastToLiveRoom(msg.streamId, 'live:viewer_count', {
              streamId: msg.streamId,
              viewerCount: stream.viewerIds.length,
              viewerPeak: Math.max(stream.viewerPeak || 1, stream.viewerIds.length),
              updatedAt: new Date().toISOString(),
            });
            if (ws.readyState === WebSocket.OPEN) {
              sweepExpiredGuestInvites(stream.id);
              ws.send(
                JSON.stringify({
                  event: 'live:guests',
                  payload: buildLiveGuestsPayload(stream),
                })
              );
              if (meta.userId) {
                const pendingForUser = getActiveInvitesForStream(stream).find(
                  (inv) => inv.targetUserId === meta.userId
                );
                if (pendingForUser) {
                  ws.send(
                    JSON.stringify({
                      event: 'live:guest_invite',
                      payload: {
                        streamId: stream.id,
                        invite: pendingForUser,
                        serverNow: new Date().toISOString(),
                      },
                    })
                  );
                }
              }
            }
          }
        } else if (msg.type === 'live:leave' && typeof msg.streamId === 'string') {
          const stream = store.getState().liveStreams.find((s) => s.id === msg.streamId);
          if (stream && meta.userId) {
            const key = `${msg.streamId}:${meta.userId}`;
            const pending = pendingGuestDisconnectTimers.get(key);
            if (pending) {
              clearTimeout(pending);
              pendingGuestDisconnectTimers.delete(key);
            }
            if (!hasOtherWsInLiveRoom(meta.userId, msg.streamId, ws)) {
              stream.viewerIds = stream.viewerIds.filter((id) => id !== meta.userId);
              store.persist();
              broadcastToLiveRoom(msg.streamId, 'live:viewer_left', {
                streamId: msg.streamId,
                userId: meta.userId,
                viewerCount: stream.viewerIds.length,
              });
              broadcastToLiveRoom(msg.streamId, 'live:viewer_count', {
                streamId: msg.streamId,
                viewerCount: stream.viewerIds.length,
                viewerPeak: Math.max(stream.viewerPeak || 1, stream.viewerIds.length),
                updatedAt: new Date().toISOString(),
              });
              removeGuestFromStreamStage(stream, meta.userId);
            }
          }
          meta.liveRoomId = undefined;
          wsClients.set(ws, meta);
        } else if (msg.type === 'live:sync' && typeof msg.streamId === 'string') {
          const stream = store.getState().liveStreams.find((s) => s.id === msg.streamId && s.status === 'active');
          if (stream && !stream.blockedUserIds?.includes(meta.userId || '')) {
            meta.liveRoomId = msg.streamId;
            wsClients.set(ws, meta);
            if (meta.userId) {
              const key = `${msg.streamId}:${meta.userId}`;
              const pending = pendingGuestDisconnectTimers.get(key);
              if (pending) {
                clearTimeout(pending);
                pendingGuestDisconnectTimers.delete(key);
              }
            }
            if (ws.readyState === WebSocket.OPEN) {
              sweepExpiredGuestInvites(stream.id);
              ws.send(
                JSON.stringify({
                  event: 'live:viewer_count',
                  payload: {
                    streamId: msg.streamId,
                    viewerCount: stream.viewerIds.length,
                    viewerPeak: Math.max(stream.viewerPeak || 1, stream.viewerIds.length),
                    updatedAt: new Date().toISOString(),
                  },
                })
              );
              ws.send(
                JSON.stringify({
                  event: 'live:guests',
                  payload: buildLiveGuestsPayload(stream),
                })
              );
              if (meta.userId) {
                const pendingForUser = getActiveInvitesForStream(stream).find(
                  (inv) => inv.targetUserId === meta.userId
                );
                if (pendingForUser) {
                  ws.send(
                    JSON.stringify({
                      event: 'live:guest_invite',
                      payload: {
                        streamId: stream.id,
                        invite: pendingForUser,
                        serverNow: new Date().toISOString(),
                      },
                    })
                  );
                }
              }
              sweepExpiredPkSessions();
              if (stream.pkState) {
                ws.send(
                  JSON.stringify({
                    event: 'live:pk',
                    payload: {
                      streamId: msg.streamId,
                      pkState: decoratePkStateWithLatestWins(stream),
                      hostPkWins: getHostPkWins(stream.hostId),
                    },
                  })
                );
              }
              const streamChests = (store.getState().treasureChests || [])
                .filter((c) => c.streamId === msg.streamId)
                .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
              const joinableChest =
                streamChests.find((c) => c.status === 'active') ||
                streamChests.find(
                  (c) =>
                    c.status === 'opened' &&
                    !c.remainingStarsRefunded &&
                    Math.max(0, Math.floor(c.budgetStars) - Math.floor(c.totalDistributedStars || 0)) > 0
                );
              if (joinableChest) {
                ws.send(
                  JSON.stringify({
                    event: joinableChest.status === 'active' ? 'live:chest_created' : 'live:chest_updated',
                    payload: {
                      streamId: msg.streamId,
                      chest: sanitizeTreasureChestForViewer(joinableChest, meta.userId || null),
                      serverNow: new Date().toISOString(),
                    },
                  })
                );
              }
            }
          }
        } else if (
          msg.type === 'rtc:signal' &&
          typeof msg.streamId === 'string' &&
          typeof msg.toUserId === 'string' &&
          typeof msg.signalType === 'string' &&
          meta.userId
        ) {
          const stream = store.getState().liveStreams.find(
            (s) => s.id === msg.streamId && s.status === 'active'
          );
          if (!stream) return;
          if (
            stream.blockedUserIds?.includes(meta.userId) ||
            stream.blockedUserIds?.includes(msg.toUserId)
          ) {
            return;
          }
          const validSignalTypes = new Set(['offer', 'answer', 'ice', 'ready', 'media_state']);
          if (!validSignalTypes.has(msg.signalType)) return;
          if (msg.toUserId === meta.userId) return;

          const isParticipantInRoom = (uid: string) => {
            if (stream.hostId === uid) return true;
            if ((stream.guests || []).some((g) => g.id === uid)) return true;
            if (stream.viewerIds.includes(uid)) return true;
            for (const [client, cMeta] of wsClients) {
              if (
                client.readyState === WebSocket.OPEN &&
                cMeta.userId === uid &&
                cMeta.liveRoomId === stream.id
              ) {
                return true;
              }
            }
            return false;
          };
          if (!isParticipantInRoom(meta.userId) || !isParticipantInRoom(msg.toUserId)) {
            return;
          }
          broadcastToUser(msg.toUserId, 'live:rtc_signal', {
            streamId: stream.id,
            fromUserId: meta.userId,
            toUserId: msg.toUserId,
            signalType: msg.signalType,
            sdp: msg.sdp,
            candidate: msg.candidate,
            micMuted: typeof msg.micMuted === 'boolean' ? msg.micMuted : undefined,
            camOff: typeof msg.camOff === 'boolean' ? msg.camOff : undefined,
            role:
              msg.role === 'host' || msg.role === 'guest' || msg.role === 'viewer'
                ? msg.role
                : undefined,
          });
        }
      } catch {
        // Ignore malformed websocket frames
      }
    });

    ws.on('close', () => {
      const meta = wsClients.get(ws);
      wsClients.delete(ws);
      if (meta?.liveRoomId && meta.userId) {
        const streamId = meta.liveRoomId;
        const userId = meta.userId;
        if (!hasOtherWsInLiveRoom(userId, streamId)) {
          const stream = store.getState().liveStreams.find((s) => s.id === streamId);
          if (stream) {
            stream.viewerIds = stream.viewerIds.filter((id) => id !== userId);
            store.persist();
            broadcastToLiveRoom(streamId, 'live:viewer_left', {
              streamId,
              userId,
              viewerCount: stream.viewerIds.length,
            });
            broadcastToLiveRoom(streamId, 'live:viewer_count', {
              streamId,
              viewerCount: stream.viewerIds.length,
              viewerPeak: Math.max(stream.viewerPeak || 1, stream.viewerIds.length),
              updatedAt: new Date().toISOString(),
            });
            if ((stream.guests || []).some((g) => g.id === userId)) {
              const key = `${streamId}:${userId}`;
              const existingTimer = pendingGuestDisconnectTimers.get(key);
              if (existingTimer) clearTimeout(existingTimer);
              const timer = setTimeout(() => {
                pendingGuestDisconnectTimers.delete(key);
                if (hasOtherWsInLiveRoom(userId, streamId)) return;
                const latest = store.getState().liveStreams.find((s) => s.id === streamId && s.status === 'active');
                if (latest) {
                  removeGuestFromStreamStage(latest, userId);
                }
              }, 4500);
              if (typeof timer.unref === 'function') timer.unref();
              pendingGuestDisconnectTimers.set(key, timer);
            }
          }
        }
      }
    });
  });

  app.use(
    express.json({
      limit: '60mb',
      verify: (req, _res, buf) => {
        (req as AuthedRequest).rawBody = buf;
      },
    })
  );
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
  app.use(
    '/src/assets/images',
    express.static(path.resolve(process.cwd(), 'src/assets/images'), { maxAge: '7d' })
  );

  // Attach authenticated user if Bearer token present
  app.use((req: AuthedRequest, _res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    req.accessToken = token;
    req.tokenExpired = Boolean(token && store.isSessionTokenExpired(token));
    req.user = store.getUserByToken(token);
    next();
  });

  function getClientIp(req: express.Request): string {
    const fwd = req.headers['x-forwarded-for'];
    const raw = Array.isArray(fwd) ? fwd[0] : fwd || req.socket.remoteAddress || '';
    return String(raw).split(',')[0].trim().slice(0, 64);
  }

  function requireAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
    if (!req.user) {
      res.status(401).json({
        code: req.tokenExpired ? 'SESSION_EXPIRED' : 'AUTH_REQUIRED',
        error: req.tokenExpired
          ? 'Sesi akses kedaluwarsa, silakan perbarui sesi.'
          : 'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.',
      });
      return;
    }
    if (req.user.moderationStatus === 'banned') {
      res.status(403).json({
        code: 'ACCOUNT_BANNED',
        error: `Akun Anda diblokir permanen oleh Super Admin JivLaw${req.user.banReason ? `: ${req.user.banReason}` : '.'}`,
      });
      return;
    }
    next();
  }

  function requireAdmin(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
    if (!req.user) {
      res.status(401).json({ error: 'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.' });
      return;
    }
    if (!isAdminUser(req.user)) {
      res.status(403).json({ error: 'Akses ditolak: panel ini khusus Admin.' });
      return;
    }
    next();
  }

  function requireSecurityStaff(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
    if (!req.user) {
      res.status(401).json({ error: 'Silakan masuk dengan akun staff keamanan terlebih dahulu.' });
      return;
    }
    if (req.user.moderationStatus === 'banned') {
      res.status(403).json({ code: 'ACCOUNT_BANNED', error: 'Akun Anda sedang diblokir permanen.' });
      return;
    }
    const secRole = getUserSecurityRole(req.user);
    if (secRole === 'user') {
      recordSecurityAudit({
        actor: req.user,
        layer: 'moderator',
        action: 'admin_dashboard_access_denied',
        targetType: 'admin_portal',
        targetId: req.originalUrl || '/api/security-admin',
        details: `Pengguna biasa @${req.user.username} mencoba mengakses endpoint Admin Security.`,
        ipAddress: getClientIp(req),
        status: 'denied',
      });
      res.status(403).json({
        code: 'ADMIN_ROLE_REQUIRED',
        error: 'Akses ditolak: akun Anda tidak memiliki otorisasi Moderator atau Super Admin.',
      });
      return;
    }
    next();
  }

  function requireVerifiedSuperAdmin(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
    if (!req.user) {
      res.status(401).json({ error: 'Silakan masuk terlebih dahulu.' });
      return;
    }
    const secRole = getUserSecurityRole(req.user);
    if (secRole !== 'super_admin') {
      recordSecurityAudit({
        actor: req.user,
        layer: 'super_admin',
        action: 'privilege_escalation_blocked',
        targetType: 'super_admin_endpoint',
        targetId: req.originalUrl || '/api/security-admin/super',
        details: `Akun dengan peran "${secRole}" (@${req.user.username}) mencoba mengakses kendali Super Admin.`,
        ipAddress: getClientIp(req),
        status: 'denied',
      });
      res.status(403).json({
        code: 'SUPER_ADMIN_ONLY',
        error: 'Akses ditolak: lapisan ini eksklusif untuk Super Admin JivLaw.',
      });
      return;
    }
    const superToken = typeof req.headers['x-super-admin-token'] === 'string'
      ? req.headers['x-super-admin-token']
      : '';
    if (!isSuperAdminElevationValid(req.user.id, superToken)) {
      res.status(403).json({
        code: 'SUPER_ADMIN_2FA_REQUIRED',
        error: 'Verifikasi keamanan kedua Super Admin diperlukan sebelum menjalankan kendali master.',
      });
      return;
    }
    next();
  }

  let cachedSupabaseExternal: {
    google: boolean;
    facebook: boolean;
    fetchedAt: number;
  } | null = null;

  async function getSupabaseExternalProvidersStatus() {
    const cfg = getServerSupabaseConfig();
    if (!cfg.configured || !(cfg.anonKey || cfg.serviceKey)) {
      return { google: false, facebook: false };
    }
    const now = Date.now();
    if (cachedSupabaseExternal && now - cachedSupabaseExternal.fetchedAt < 30_000) {
      return { google: cachedSupabaseExternal.google, facebook: cachedSupabaseExternal.facebook };
    }
    try {
      const settingsRes = await fetch(`${cfg.url}/auth/v1/settings`, {
        headers: { apikey: cfg.anonKey || cfg.serviceKey },
        signal: AbortSignal.timeout(4000),
      });
      if (settingsRes.ok) {
        const settingsJson = (await settingsRes.json().catch(() => ({}))) as {
          external?: { google?: boolean; facebook?: boolean };
        };
        const status = {
          google: settingsJson.external?.google === true,
          facebook: settingsJson.external?.facebook === true,
          fetchedAt: now,
        };
        cachedSupabaseExternal = status;
        return { google: status.google, facebook: status.facebook };
      }
    } catch {
      // Fallback to cached or optimistic state
    }
    return cachedSupabaseExternal
      ? { google: cachedSupabaseExternal.google, facebook: cachedSupabaseExternal.facebook }
      : { google: true, facebook: false };
  }

  // System & Infrastructure Status
  app.get('/api/health', async (_req, res) => {
    const envVars = store.getEnvVars();
    const fbAppId = (process.env.FACEBOOK_APP_ID || envVars.FACEBOOK_APP_ID || '').trim();
    const fbAppSecret = (process.env.FACEBOOK_APP_SECRET || envVars.FACEBOOK_APP_SECRET || '').trim();
    const supaCfg = getServerSupabaseConfig();
    const metaConfigured = Boolean(fbAppId && fbAppSecret);
    const ext = await getSupabaseExternalProvidersStatus();
    const facebookMode =
      supaCfg.configured && ext.facebook
        ? 'supabase_oauth'
        : metaConfigured
          ? 'meta_server'
          : 'none';
    const gw = getPaymentGatewayEnvStatus();
    res.json({
      ok: true,
      supabaseConfigured: supaCfg.configured,
      supabaseGoogleEnabled: supaCfg.configured && ext.google,
      supabaseFacebookEnabled: supaCfg.configured && ext.facebook,
      facebookOAuthConfigured: Boolean(metaConfigured || (supaCfg.configured && ext.facebook)),
      facebookMode,
      streamCdnConfigured: Boolean(process.env.VITE_LIVE_RTMP_INGEST_URL && process.env.LIVE_STREAM_PROVIDER_KEY),
      paymentGatewayConfigured: Boolean(
        gw.midtrans.configured || gw.lemonsqueezy.configured || gw.paypal.configured
      ),
      visualEngine3D: {
        standaloneLocalMode: true,
        requiresApiKey: false,
        requiresExternalEnvVars: false,
        independentFromStreamingAndPayments: true,
        ready: true,
      },
      realtimeWebSockets: true,
    });
  });

  // AUTH ROUTES
  app.post('/api/auth/register', (req, res) => {
    const { email, password, username, displayName } = req.body || {};
    if (!email || !password || !username) {
      res.status(400).json({ error: 'Email, username, dan password wajib diisi.' });
      return;
    }
    if (String(password).length < 6) {
      res.status(400).json({ error: 'Password minimal 6 karakter.' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanUsername = String(username).trim().toLowerCase().replace(/[^a-z0-9._]/g, '');
    if (cleanUsername.length < 3) {
      res.status(400).json({ error: 'Username minimal 3 karakter huruf/angka.' });
      return;
    }
    const state = store.getState();
    if (state.users.some((u) => u.email === cleanEmail)) {
      res.status(409).json({ error: 'Email sudah terdaftar.' });
      return;
    }
    if (state.users.some((u) => u.username === cleanUsername)) {
      res.status(409).json({ error: 'Username sudah digunakan.' });
      return;
    }

    const userId = store.uuid();
    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
    const newUser = {
      id: userId,
      email: cleanEmail,
      passwordHash: bcrypt.hashSync(String(password), 10),
      username: cleanUsername,
      displayName: String(displayName || cleanUsername).trim(),
      bio: 'Kreator baru di JivLaw.',
      avatarUrl: '/icon.svg',
      isPrivate: false,
      emailVerified: false,
      verificationCode,
      followers: [],
      following: [],
      blockedUsers: [],
      createdAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    evaluateAccountRisk(newUser, 'register');
    const issued = store.issueSessionPair(userId, 'email');

    res.json({
      token: issued.token,
      refreshToken: issued.refreshToken,
      expiresAt: issued.expiresAt,
      user: store.toPublicProfile(newUser, userId),
      verificationHint: `Kode verifikasi email: ${verificationCode}`,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email dan password wajib diisi.' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const state = store.getState();
    const user = state.users.find((u) => u.email === cleanEmail || u.username === cleanEmail);
    if (!user || !bcrypt.compareSync(String(password), user.passwordHash)) {
      res.status(401).json({ error: 'Email atau password tidak sesuai.' });
      return;
    }
    if (user.moderationStatus === 'banned') {
      res.status(403).json({
        code: 'ACCOUNT_BANNED',
        error: `Akun Anda diblokir permanen oleh Super Admin JivLaw${user.banReason ? `: ${user.banReason}` : '.'}`,
      });
      return;
    }
    const issued = store.issueSessionPair(user.id, 'email');
    const secRole = getUserSecurityRole(user);
    if (secRole !== 'user') {
      recordSecurityAudit({
        actor: user,
        layer: secRole === 'super_admin' ? 'super_admin' : 'moderator',
        action: 'admin_account_authenticated',
        targetType: 'user',
        targetId: user.id,
        details: `Akun ${secRole} @${user.username} berhasil masuk via email/password.`,
        ipAddress: getClientIp(req),
        status: 'success',
      });
    }

    res.json({
      token: issued.token,
      refreshToken: issued.refreshToken,
      expiresAt: issued.expiresAt,
      user: store.toPublicProfile(user, user.id),
    });
  });

  app.post('/api/auth/refresh', (req, res) => {
    const rawRefresh = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken.trim() : '';
    if (!rawRefresh) {
      res.status(400).json({
        ok: false,
        code: 'REFRESH_TOKEN_MISSING',
        error: 'Refresh token wajib disertakan.',
      });
      return;
    }
    const refreshed = store.refreshSession(rawRefresh);
    if (!refreshed) {
      res.status(401).json({
        ok: false,
        code: 'REFRESH_TOKEN_INVALID',
        error: 'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.',
      });
      return;
    }
    res.json({
      ok: true,
      token: refreshed.token,
      refreshToken: refreshed.refreshToken,
      expiresAt: refreshed.expiresAt,
      user: store.toPublicProfile(refreshed.user, refreshed.user.id),
    });
  });

  app.post('/api/auth/supabase-session', async (req, res) => {
    const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';
    if (!accessToken) {
      res.status(400).json({ ok: false, error: 'Token sesi Supabase wajib disertakan.' });
      return;
    }

    const envVars = store.getEnvVars();
    const supabaseUrl = (process.env.VITE_SUPABASE_URL || envVars.VITE_SUPABASE_URL || '').trim();
    const supabaseKey = (
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      envVars.VITE_SUPABASE_ANON_KEY ||
      ''
    ).trim();

    if (!supabaseUrl || !supabaseKey) {
      res.status(400).json({ ok: false, error: 'Konfigurasi Supabase belum aktif di server.' });
      return;
    }

    try {
      const upstream = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
        method: 'GET',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (upstream.status === 401 || upstream.status === 403) {
        res.status(401).json({
          ok: false,
          code: 'SUPABASE_TOKEN_INVALID',
          error: 'Sesi Supabase tidak valid atau kedaluwarsa.',
        });
        return;
      }

      if (!upstream.ok) {
        res.status(502).json({
          ok: false,
          code: 'SUPABASE_UNAVAILABLE',
          error: `Gagal memverifikasi sesi Supabase (HTTP ${upstream.status}).`,
        });
        return;
      }

      const supaUser = (await upstream.json()) as {
        id?: string;
        email?: string;
        phone?: string;
        email_confirmed_at?: string | null;
        app_metadata?: {
          provider?: string;
          providers?: string[];
        };
        identities?: Array<{
          provider?: string;
          id?: string;
          identity_id?: string;
          identity_data?: {
            sub?: string;
            provider_id?: string;
            email?: string;
            full_name?: string;
            name?: string;
            avatar_url?: string;
            picture?: string;
          };
        }>;
        user_metadata?: {
          full_name?: string;
          name?: string;
          avatar_url?: string;
          picture?: string;
          preferred_username?: string;
          username?: string;
          email?: string;
          facebook_id?: string;
          provider_id?: string;
          sub?: string;
        };
      };

      if (!supaUser?.id) {
        res.status(401).json({
          ok: false,
          code: 'SUPABASE_TOKEN_INVALID',
          error: 'Identitas pengguna Supabase tidak ditemukan.',
        });
        return;
      }

      const state = store.getState();
      const identities = Array.isArray(supaUser.identities) ? supaUser.identities : [];
      const fbIdentity = identities.find((ident) => ident.provider === 'facebook');
      const googleIdentity = identities.find((ident) => ident.provider === 'google');
      const primaryIdentityData =
        fbIdentity?.identity_data || googleIdentity?.identity_data || identities[0]?.identity_data;

      const cleanEmail = String(
        supaUser.email || supaUser.user_metadata?.email || primaryIdentityData?.email || ''
      )
        .trim()
        .toLowerCase();
      const cleanPhone = typeof supaUser.phone === 'string' ? supaUser.phone.replace(/\D/g, '') : '';
      const isFacebookSupaUser = Boolean(
        fbIdentity ||
          supaUser.app_metadata?.provider === 'facebook' ||
          supaUser.app_metadata?.providers?.includes('facebook') ||
          supaUser.user_metadata?.facebook_id
      );
      const fbId = isFacebookSupaUser
        ? String(
            fbIdentity?.id ||
              fbIdentity?.identity_data?.sub ||
              fbIdentity?.identity_data?.provider_id ||
              supaUser.user_metadata?.facebook_id ||
              supaUser.user_metadata?.provider_id ||
              supaUser.user_metadata?.sub ||
              ''
          ).trim()
        : '';

      const resolvedMetaName = String(
        supaUser.user_metadata?.full_name ||
          supaUser.user_metadata?.name ||
          primaryIdentityData?.full_name ||
          primaryIdentityData?.name ||
          ''
      ).trim();
      const resolvedMetaAvatar = String(
        supaUser.user_metadata?.avatar_url ||
          supaUser.user_metadata?.picture ||
          primaryIdentityData?.avatar_url ||
          primaryIdentityData?.picture ||
          ''
      ).trim();

      let user =
        state.users.find((u) => u.supabaseUserId === supaUser.id || u.id === supaUser.id) ||
        (fbId ? state.users.find((u) => u.facebookId === fbId) : undefined) ||
        (cleanEmail ? state.users.find((u) => u.email.toLowerCase() === cleanEmail) : undefined) ||
        (cleanPhone ? state.users.find((u) => u.phone === cleanPhone) : undefined);

      if (user) {
        let dirty = false;
        if (user.supabaseUserId !== supaUser.id) {
          user.supabaseUserId = supaUser.id;
          dirty = true;
        }
        if (fbId && user.facebookId !== fbId) {
          user.facebookId = fbId;
          dirty = true;
        }
        if (
          cleanEmail &&
          (user.email.endsWith('@facebook.jivlaw.app') || user.email.endsWith('@supabase.jivlaw.app')) &&
          !state.users.some((other) => other.id !== user!.id && other.email.toLowerCase() === cleanEmail)
        ) {
          user.email = cleanEmail;
          dirty = true;
        }
        if (supaUser.email_confirmed_at && !user.emailVerified) {
          user.emailVerified = true;
          dirty = true;
        }
        if (
          resolvedMetaAvatar &&
          (!user.avatarUrl ||
            user.avatarUrl === '/icon.svg' ||
            user.avatarUrl.includes('creator_aria_avatar'))
        ) {
          user.avatarUrl = resolvedMetaAvatar;
          dirty = true;
        }
        if (
          resolvedMetaName &&
          (!user.displayName || user.displayName === user.username || /^fb_/i.test(user.displayName))
        ) {
          user.displayName = resolvedMetaName;
          dirty = true;
        }
        if (dirty) store.persist();
      } else {
        const rawHandleSource =
          supaUser.user_metadata?.preferred_username ||
          supaUser.user_metadata?.username ||
          resolvedMetaName ||
          (cleanEmail ? cleanEmail.split('@')[0] : '') ||
          `creator_${supaUser.id.slice(0, 6)}`;
        const baseHandle = rawHandleSource.toLowerCase().replace(/[^a-z0-9._]/g, '') || 'creator';
        let candidateUsername = baseHandle.length >= 3 ? baseHandle.slice(0, 24) : `${baseHandle}_jl`;
        let counter = 1;
        while (state.users.some((u) => u.username === candidateUsername)) {
          candidateUsername = `${baseHandle.slice(0, 20)}_${counter++}`;
        }

        const userId = supaUser.id;
        const displayName = resolvedMetaName || candidateUsername;
        const avatarUrl = resolvedMetaAvatar || '/icon.svg';

        user = {
          id: userId,
          email:
            cleanEmail ||
            (fbId ? `fb_${fbId}@facebook.jivlaw.app` : `${supaUser.id}@supabase.jivlaw.app`),
          passwordHash: bcrypt.hashSync(store.uuid(), 8),
          username: candidateUsername,
          displayName,
          bio: isFacebookSupaUser
            ? 'Kreator JivLaw terhubung dengan Facebook.'
            : 'Kreator JivLaw terhubung dengan Supabase.',
          avatarUrl,
          isPrivate: false,
          emailVerified: Boolean(supaUser.email_confirmed_at || cleanEmail),
          phone: cleanPhone || undefined,
          supabaseUserId: supaUser.id,
          facebookId: fbId || undefined,
          followers: [],
          following: [],
          blockedUsers: [],
          createdAt: new Date().toISOString(),
        };
        state.users.push(user);
        store.persist();
      }

      if (user.moderationStatus === 'banned') {
        res.status(403).json({
          ok: false,
          code: 'ACCOUNT_BANNED',
          error: `Akun Anda diblokir permanen oleh Super Admin JivLaw${user.banReason ? `: ${user.banReason}` : '.'}`,
        });
        return;
      }

      evaluateAccountRisk(user, 'register');

      await refreshProfilesFromSupabase([supaUser.id, user.id], true).catch(() => undefined);
      const syncedProfileId = await ensureSupabaseProfileRow(getServerSupabaseConfig(), user, {
        userAccessToken: accessToken,
      }).catch(() => null);

      const authProvider = isFacebookSupaUser ? 'facebook' : 'supabase';
      const issued = store.issueSessionPair(user.id, authProvider);
      res.json({
        ok: true,
        token: issued.token,
        refreshToken: issued.refreshToken,
        expiresAt: issued.expiresAt,
        provider: googleIdentity ? 'google' : isFacebookSupaUser ? 'facebook' : 'supabase',
        supabaseProfileSynced: Boolean(syncedProfileId),
        user: store.toPublicProfile(user, user.id),
      });
    } catch {
      res.status(502).json({
        ok: false,
        code: 'SUPABASE_CONNECTION_FAILED',
        error: 'Koneksi ke server Supabase gagal sementara.',
      });
    }
  });

  const GOOGLE_GIS_CLIENT_ID =
    '893751392079-di50a66ot5e6rooi3qv51079aq6oueip.apps.googleusercontent.com';

  app.post('/api/auth/google-gis', async (req, res) => {
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    const accessToken =
      typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';

    if (!idToken && !accessToken) {
      res.status(400).json({
        ok: false,
        code: 'GOOGLE_TOKEN_MISSING',
        error: 'Token Google Identity Services wajib disertakan.',
      });
      return;
    }

    try {
      let googleSub = '';
      let googleEmail = '';
      let emailVerified = false;
      let googleName = '';
      let googlePicture = '';

      if (idToken) {
        const infoRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
          { method: 'GET', signal: AbortSignal.timeout(6000) }
        );
        if (!infoRes.ok) {
          res.status(401).json({
            ok: false,
            code: 'GOOGLE_TOKEN_INVALID',
            error: 'ID Token Google tidak valid atau telah kedaluwarsa.',
          });
          return;
        }
        const info = (await infoRes.json()) as {
          aud?: string;
          azp?: string;
          sub?: string;
          email?: string;
          email_verified?: string | boolean;
          name?: string;
          picture?: string;
        };
        if (info.aud !== GOOGLE_GIS_CLIENT_ID && info.azp !== GOOGLE_GIS_CLIENT_ID) {
          res.status(401).json({
            ok: false,
            code: 'GOOGLE_AUDIENCE_MISMATCH',
            error: 'Client ID Google tidak cocok dengan aplikasi JivLaw.',
          });
          return;
        }
        googleSub = String(info.sub || '').trim();
        googleEmail = String(info.email || '').trim().toLowerCase();
        emailVerified = info.email_verified === true || info.email_verified === 'true';
        googleName = String(info.name || '').trim();
        googlePicture = String(info.picture || '').trim();
      } else {
        const tokenInfoRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
          { method: 'GET', signal: AbortSignal.timeout(6000) }
        );
        if (!tokenInfoRes.ok) {
          res.status(401).json({
            ok: false,
            code: 'GOOGLE_TOKEN_INVALID',
            error: 'Access Token Google tidak valid atau telah kedaluwarsa.',
          });
          return;
        }
        const tokenInfo = (await tokenInfoRes.json()) as {
          aud?: string;
          azp?: string;
          sub?: string;
          email?: string;
          email_verified?: string | boolean;
        };
        if (tokenInfo.aud !== GOOGLE_GIS_CLIENT_ID && tokenInfo.azp !== GOOGLE_GIS_CLIENT_ID) {
          res.status(401).json({
            ok: false,
            code: 'GOOGLE_AUDIENCE_MISMATCH',
            error: 'Client ID Google tidak cocok dengan aplikasi JivLaw.',
          });
          return;
        }

        const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          method: 'GET',
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: AbortSignal.timeout(6000),
        });
        if (!profileRes.ok) {
          res.status(401).json({
            ok: false,
            code: 'GOOGLE_USERINFO_FAILED',
            error: 'Gagal memverifikasi profil pengguna Google.',
          });
          return;
        }
        const profile = (await profileRes.json()) as {
          sub?: string;
          email?: string;
          email_verified?: boolean;
          name?: string;
          picture?: string;
        };
        googleSub = String(profile.sub || tokenInfo.sub || '').trim();
        googleEmail = String(profile.email || tokenInfo.email || '').trim().toLowerCase();
        emailVerified = Boolean(profile.email_verified ?? tokenInfo.email_verified);
        googleName = String(profile.name || '').trim();
        googlePicture = String(profile.picture || '').trim();
      }

      if (!googleSub || !googleEmail) {
        res.status(401).json({
          ok: false,
          code: 'GOOGLE_PROFILE_INCOMPLETE',
          error: 'Data akun Google (ID atau email) tidak tersedia.',
        });
        return;
      }

      const state = store.getState();
      let user =
        state.users.find((u) => u.googleId === googleSub) ||
        state.users.find((u) => u.email.toLowerCase() === googleEmail);

      if (user) {
        let dirty = false;
        if (user.googleId !== googleSub) {
          user.googleId = googleSub;
          dirty = true;
        }
        if (emailVerified && !user.emailVerified) {
          user.emailVerified = true;
          dirty = true;
        }
        if (
          googlePicture &&
          (!user.avatarUrl ||
            user.avatarUrl === '/icon.svg' ||
            user.avatarUrl.includes('creator_aria_avatar'))
        ) {
          user.avatarUrl = googlePicture;
          dirty = true;
        }
        if (
          googleName &&
          (!user.displayName || user.displayName === user.username)
        ) {
          user.displayName = googleName;
          dirty = true;
        }
        if (dirty) store.persist();
      } else {
        const baseHandle =
          (googleEmail.split('@')[0] || googleName || 'creator')
            .toLowerCase()
            .replace(/[^a-z0-9._]/g, '') || 'creator';
        let candidateUsername = baseHandle.length >= 3 ? baseHandle.slice(0, 24) : `${baseHandle}_jl`;
        let counter = 1;
        while (state.users.some((u) => u.username === candidateUsername)) {
          candidateUsername = `${baseHandle.slice(0, 20)}_${counter++}`;
        }

        const userId = store.uuid();
        user = {
          id: userId,
          email: googleEmail,
          passwordHash: bcrypt.hashSync(store.uuid(), 8),
          username: candidateUsername,
          displayName: googleName || candidateUsername,
          bio: 'Kreator JivLaw terhubung dengan Google.',
          avatarUrl: googlePicture || '/icon.svg',
          isPrivate: false,
          emailVerified: Boolean(emailVerified || googleEmail),
          googleId: googleSub,
          followers: [],
          following: [],
          blockedUsers: [],
          createdAt: new Date().toISOString(),
        };
        state.users.push(user);
        store.persist();
      }

      if (user.moderationStatus === 'banned') {
        res.status(403).json({
          ok: false,
          code: 'ACCOUNT_BANNED',
          error: `Akun Anda diblokir permanen oleh Super Admin JivLaw${user.banReason ? `: ${user.banReason}` : '.'}`,
        });
        return;
      }

      evaluateAccountRisk(user, 'register');

      const issued = store.issueSessionPair(user.id, 'supabase');
      res.json({
        ok: true,
        token: issued.token,
        refreshToken: issued.refreshToken,
        expiresAt: issued.expiresAt,
        provider: 'google',
        googleProfile: {
          name: googleName || user.displayName,
          email: googleEmail || user.email,
          picture: googlePicture || user.avatarUrl,
        },
        user: store.toPublicProfile(user, user.id),
      });
    } catch {
      res.status(502).json({
        ok: false,
        code: 'GOOGLE_VERIFICATION_FAILED',
        error: 'Koneksi verifikasi Google Identity Services gagal sementara.',
      });
    }
  });

  // FACEBOOK OAUTH (Supabase Auth Primary + Meta for Developers Fallback)
  const facebookOAuthStates = new Map<string, { createdAt: number; redirectUri: string }>();
  const facebookExchangeTickets = new Map<
    string,
    {
      userId: string;
      token: string;
      refreshToken: string;
      expiresAt: string;
      supabaseSession?: { access_token: string; refresh_token: string } | null;
      createdAt: number;
    }
  >();

  function getAppBaseUrl(req?: express.Request): string {
    if (req) {
      const forwardedHostRaw = req.headers['x-forwarded-host'];
      const rawHost = Array.isArray(forwardedHostRaw)
        ? forwardedHostRaw[0]
        : forwardedHostRaw || req.headers.host || '';
      const cleanHost = String(rawHost).split(',')[0].trim();
      if (
        cleanHost &&
        /^[a-z0-9.-]+(:\d+)?$/i.test(cleanHost) &&
        !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(cleanHost)
      ) {
        const forwardedProtoRaw = req.headers['x-forwarded-proto'];
        const rawProto = Array.isArray(forwardedProtoRaw)
          ? forwardedProtoRaw[0]
          : forwardedProtoRaw || req.protocol || 'https';
        const cleanProto =
          cleanHost.endsWith('.run.app') || String(rawProto).split(',')[0].trim().toLowerCase() === 'https'
            ? 'https'
            : 'http';
        return `${cleanProto}://${cleanHost}`;
      }

      const rawOrigin = String(req.headers.origin || req.headers.referer || '').trim();
      if (rawOrigin) {
        try {
          const parsedOrigin = new URL(rawOrigin);
          if (
            /^https?:$/i.test(parsedOrigin.protocol) &&
            !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(parsedOrigin.hostname) &&
            (parsedOrigin.hostname.endsWith('.run.app') || parsedOrigin.protocol === 'https:')
          ) {
            return parsedOrigin.origin;
          }
        } catch {
          // Ignore malformed Origin/Referer header
        }
      }
    }
    const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    if (
      configured &&
      /^https?:\/\//i.test(configured) &&
      !/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i.test(configured)
    ) {
      return configured;
    }
    return `http://localhost:${PORT}`;
  }

  function getFacebookOAuthConfig(req?: express.Request) {
    const envVars = store.getEnvVars();
    const appId = (process.env.FACEBOOK_APP_ID || envVars.FACEBOOK_APP_ID || '').trim();
    const appSecret = (process.env.FACEBOOK_APP_SECRET || envVars.FACEBOOK_APP_SECRET || '').trim();
    const supabaseUrl = (process.env.VITE_SUPABASE_URL || envVars.VITE_SUPABASE_URL || '')
      .trim()
      .replace(/\/+$/, '');
    const supabaseAnonKey = (process.env.VITE_SUPABASE_ANON_KEY || envVars.VITE_SUPABASE_ANON_KEY || '').trim();
    const baseUrl = getAppBaseUrl(req);
    return {
      appId,
      appSecret,
      supabaseUrl,
      supabaseAnonKey,
      metaConfigured: Boolean(appId && appSecret),
      supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
      redirectUri: `${baseUrl}/api/auth/facebook/callback`,
      supabaseRedirectUri: `${baseUrl}/api/auth/facebook/supabase-callback`,
    };
  }

  function createMetaFacebookAuthUrl(appId: string, redirectUri: string): string {
    const now = Date.now();
    for (const [k, v] of facebookOAuthStates.entries()) {
      if (now - v.createdAt > 10 * 60_000) facebookOAuthStates.delete(k);
    }
    if (facebookOAuthStates.size > 500) {
      const oldestKey = facebookOAuthStates.keys().next().value;
      if (oldestKey) facebookOAuthStates.delete(oldestKey);
    }

    const state = crypto.randomBytes(24).toString('hex');
    facebookOAuthStates.set(state, { createdAt: now, redirectUri });

    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      state,
      scope: 'public_profile',
      response_type: 'code',
      display: 'popup',
    });

    return `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`;
  }

  async function mirrorFacebookAvatarToLocalOrSupabase(
    fbId: string,
    rawPicUrl?: string
  ): Promise<string | null> {
    if (!rawPicUrl || !/^https:\/\//i.test(rawPicUrl)) return null;
    try {
      const picRes = await fetch(rawPicUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(4500),
      });
      if (!picRes.ok) return rawPicUrl;
      const contentType = (picRes.headers.get('content-type') || '').toLowerCase();
      if (!contentType.startsWith('image/')) return rawPicUrl;
      const arrayBuf = await picRes.arrayBuffer();
      if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > 2 * 1024 * 1024) {
        return rawPicUrl;
      }
      const ext = contentType.includes('png')
        ? 'png'
        : contentType.includes('webp')
          ? 'webp'
          : 'jpg';
      const safeFbId = fbId.replace(/[^a-zA-Z0-9_-]/g, '');
      const fileName = `fb_avatar_${safeFbId}.${ext}`;
      const localPath = path.join(UPLOAD_DIR, fileName);
      fs.writeFileSync(localPath, Buffer.from(arrayBuf));
      const localUrl = `/uploads/${fileName}`;

      const supaCfg = getServerSupabaseConfig();
      if (supaCfg.hasServiceRole) {
        const uploaded = await uploadLocalMediaToSupabaseStorage(supaCfg, {
          ownerId: `fb_${safeFbId}`,
          localVideoPath: localPath,
          mimeType: contentType.split(';')[0].trim() || 'image/jpeg',
          ext,
        }).catch(() => null);
        if (uploaded?.ok && uploaded.videoUrl) {
          return uploaded.videoUrl;
        }
      }
      return localUrl;
    } catch {
      return rawPicUrl;
    }
  }

  function sendFacebookPopupHtml(
    res: express.Response,
    openerPayload: Record<string, unknown>,
    fallbackQueryPath: string
  ) {
    const safePayloadJson = JSON.stringify(openerPayload)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026');
    const safeFallbackJson = JSON.stringify(fallbackQueryPath)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026');
    const safeHref = fallbackQueryPath
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>JivLaw — Facebook Login</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .card { max-width: 360px; width: 100%; background: rgba(30, 41, 59, 0.92); border: 1px solid rgba(255,255,255,0.14); border-radius: 18px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
      p { margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #cbd5e1; }
      .btn { display: inline-block; background: #1877F2; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 10px 18px; border-radius: 9999px; }
    </style>
  </head>
  <body>
    <div class="card">
      <p>Menghubungkan akun Facebook ke JivLaw...</p>
      <a class="btn" href="${safeHref}">Kembali ke JivLaw</a>
    </div>
    <script>
      (function () {
        var payload = ${safePayloadJson};
        var fallback = ${safeFallbackJson};
        var deliveredToOpener = false;
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            var ch = new BroadcastChannel('jivlaw_fb_auth');
            ch.postMessage(payload);
            setTimeout(function () { try { ch.close(); } catch (e) {} }, 200);
          }
        } catch (e) {}
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage(payload, '*');
            deliveredToOpener = true;
            window.close();
          }
        } catch (e) {}
        setTimeout(function () {
          if (deliveredToOpener) {
            try { window.close(); } catch (e) {}
          }
          if (!window.closed) {
            window.location.replace(fallback);
          }
        }, deliveredToOpener ? 650 : 120);
      })();
    </script>
  </body>
</html>`);
  }

  app.get('/api/auth/facebook/start', (req, res) => {
    const cfg = getFacebookOAuthConfig(req);
    if (cfg.metaConfigured) {
      const authUrl = createMetaFacebookAuthUrl(cfg.appId, cfg.redirectUri);
      res.redirect(302, authUrl);
      return;
    }
    sendFacebookPopupHtml(
      res,
      { type: 'JIVLAW_FB_AUTH_ERROR', code: 'FACEBOOK_OAUTH_NOT_CONFIGURED' },
      '/?fb_auth_error=FACEBOOK_OAUTH_NOT_CONFIGURED'
    );
  });

  app.get('/api/auth/google/url', async (req, res) => {
    const supaCfg = getServerSupabaseConfig();
    const baseUrl = getAppBaseUrl(req);
    const redirectUri = `${baseUrl}/api/auth/supabase-callback`;

    if (!supaCfg.configured) {
      res.status(503).json({
        ok: false,
        code: 'GOOGLE_OAUTH_NOT_CONFIGURED',
        error:
          'Konfigurasi Supabase belum aktif di server. Atur VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.',
        redirectUri,
      });
      return;
    }

    const ext = await getSupabaseExternalProvidersStatus();
    if (!ext.google) {
      res.status(503).json({
        ok: false,
        code: 'GOOGLE_OAUTH_NOT_CONFIGURED',
        error:
          'Provider Google belum diaktifkan di Supabase Authentication → Providers → Google.',
        redirectUri,
      });
      return;
    }

    res.json({
      ok: true,
      mode: 'supabase_oauth',
      redirectUri,
      siteUrl: baseUrl,
      supabaseCallbackUrl: `${supaCfg.url}/auth/v1/callback`,
    });
  });

  app.get('/api/auth/facebook/url', async (req, res) => {
    const cfg = getFacebookOAuthConfig(req);

    if (cfg.supabaseConfigured) {
      const ext = await getSupabaseExternalProvidersStatus();
      if (ext.facebook) {
        res.json({
          ok: true,
          mode: 'supabase_oauth',
          redirectUri: cfg.supabaseRedirectUri,
        });
        return;
      }
    }

    if (cfg.metaConfigured) {
      const authUrl = createMetaFacebookAuthUrl(cfg.appId, cfg.redirectUri);
      res.json({
        ok: true,
        mode: 'meta_server',
        url: authUrl,
        startPath: '/api/auth/facebook/start',
        redirectUri: cfg.redirectUri,
      });
      return;
    }

    res.status(503).json({
      ok: false,
      code: 'FACEBOOK_OAUTH_NOT_CONFIGURED',
      error:
        'Login Facebook belum dikonfigurasi. Aktifkan Facebook OAuth di Supabase Auth atau atur FACEBOOK_APP_ID dan FACEBOOK_APP_SECRET.',
      redirectUri: cfg.redirectUri,
      supabaseRedirectUri: cfg.supabaseRedirectUri,
    });
  });

  const handleFacebookCallback = async (req: express.Request, res: express.Response) => {
    const oauthError = typeof req.query.error === 'string' ? req.query.error.trim() : '';
    const oauthErrorReason =
      typeof req.query.error_reason === 'string' ? req.query.error_reason.trim() : '';

    if (oauthError) {
      const isCancelled =
        oauthError === 'access_denied' || oauthErrorReason === 'user_denied';
      const errCode = isCancelled ? 'FACEBOOK_LOGIN_CANCELLED' : 'FACEBOOK_LOGIN_FAILED';
      sendFacebookPopupHtml(
        res,
        { type: 'JIVLAW_FB_AUTH_ERROR', code: errCode },
        `/?fb_auth_error=${encodeURIComponent(errCode)}`
      );
      return;
    }

    const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
    const stateParam = typeof req.query.state === 'string' ? req.query.state.trim() : '';

    const savedState = stateParam ? facebookOAuthStates.get(stateParam) : undefined;
    if (stateParam) {
      facebookOAuthStates.delete(stateParam);
    }

    if (!code || !savedState || Date.now() - savedState.createdAt > 10 * 60_000) {
      sendFacebookPopupHtml(
        res,
        { type: 'JIVLAW_FB_AUTH_ERROR', code: 'FACEBOOK_LOGIN_FAILED' },
        '/?fb_auth_error=FACEBOOK_LOGIN_FAILED'
      );
      return;
    }

    const cfg = getFacebookOAuthConfig(req);
    const effectiveRedirectUri = savedState.redirectUri || cfg.redirectUri;
    if (!cfg.metaConfigured) {
      sendFacebookPopupHtml(
        res,
        { type: 'JIVLAW_FB_AUTH_ERROR', code: 'FACEBOOK_OAUTH_NOT_CONFIGURED' },
        '/?fb_auth_error=FACEBOOK_OAUTH_NOT_CONFIGURED'
      );
      return;
    }

    try {
      const tokenParams = new URLSearchParams({
        client_id: cfg.appId,
        redirect_uri: effectiveRedirectUri,
        client_secret: cfg.appSecret,
        code,
      });

      const tokenRes = await fetch(
        `https://graph.facebook.com/v21.0/oauth/access_token?${tokenParams.toString()}`,
        { method: 'GET' }
      );
      const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
        access_token?: string;
        error?: { message?: string };
      };

      if (!tokenRes.ok || !tokenJson.access_token) {
        sendFacebookPopupHtml(
          res,
          { type: 'JIVLAW_FB_AUTH_ERROR', code: 'FACEBOOK_LOGIN_FAILED' },
          '/?fb_auth_error=FACEBOOK_LOGIN_FAILED'
        );
        return;
      }

      const appSecretProof = crypto
        .createHmac('sha256', cfg.appSecret)
        .update(tokenJson.access_token)
        .digest('hex');

      const profileParams = new URLSearchParams({
        fields: 'id,name,picture.type(large)',
        access_token: tokenJson.access_token,
        appsecret_proof: appSecretProof,
      });

      const profileRes = await fetch(
        `https://graph.facebook.com/v21.0/me?${profileParams.toString()}`,
        { method: 'GET' }
      );
      const fbUser = (await profileRes.json().catch(() => ({}))) as {
        id?: string;
        name?: string;
        picture?: { data?: { url?: string; is_silhouette?: boolean } };
      };

      if (!profileRes.ok || !fbUser.id) {
        sendFacebookPopupHtml(
          res,
          { type: 'JIVLAW_FB_AUTH_ERROR', code: 'FACEBOOK_LOGIN_FAILED' },
          '/?fb_auth_error=FACEBOOK_LOGIN_FAILED'
        );
        return;
      }

      // Check if email permission happens to be granted on this token; never error if unavailable
      let grantedEmail = '';
      try {
        const permParams = new URLSearchParams({
          access_token: tokenJson.access_token,
          appsecret_proof: appSecretProof,
        });
        const permRes = await fetch(
          `https://graph.facebook.com/v21.0/me/permissions?${permParams.toString()}`,
          { method: 'GET', signal: AbortSignal.timeout(3000) }
        );
        if (permRes.ok) {
          const permJson = (await permRes.json().catch(() => ({}))) as {
            data?: Array<{ permission?: string; status?: string }>;
          };
          const emailGranted = (permJson.data || []).some(
            (p) => p.permission === 'email' && p.status === 'granted'
          );
          if (emailGranted) {
            const emailParams = new URLSearchParams({
              fields: 'email',
              access_token: tokenJson.access_token,
              appsecret_proof: appSecretProof,
            });
            const emailRes = await fetch(
              `https://graph.facebook.com/v21.0/me?${emailParams.toString()}`,
              { method: 'GET', signal: AbortSignal.timeout(3000) }
            );
            if (emailRes.ok) {
              const emailJson = (await emailRes.json().catch(() => ({}))) as { email?: string };
              if (typeof emailJson.email === 'string' && emailJson.email.includes('@')) {
                grantedEmail = emailJson.email.trim().toLowerCase();
              }
            }
          }
        }
      } catch {
        // Non-fatal: email is strictly optional
      }

      const fbId = String(fbUser.id).trim();
      const syntheticEmail = `fb_${fbId}@facebook.jivlaw.app`;
      const cleanName = typeof fbUser.name === 'string' ? fbUser.name.trim() : '';
      const rawPic = fbUser.picture?.data?.url;
      const mirroredPic = await mirrorFacebookAvatarToLocalOrSupabase(fbId, rawPic);
      const hasRealFbAvatar = Boolean(mirroredPic);
      const safeAvatarUrl = mirroredPic || '/icon.svg';

      const state = store.getState();

      // Match existing account by facebookId, granted email (if permitted), or synthetic Facebook ID
      let user =
        state.users.find((u) => u.facebookId === fbId) ||
        (grantedEmail ? state.users.find((u) => u.email.toLowerCase() === grantedEmail) : undefined) ||
        state.users.find((u) => u.email.toLowerCase() === syntheticEmail.toLowerCase());
      const isBrandNewUser = !user;

      if (user) {
        let dirty = false;
        if (user.facebookId !== fbId) {
          user.facebookId = fbId;
          dirty = true;
        }
        if (
          grantedEmail &&
          user.email.toLowerCase() === syntheticEmail.toLowerCase() &&
          !state.users.some((other) => other.id !== user!.id && other.email.toLowerCase() === grantedEmail)
        ) {
          user.email = grantedEmail;
          user.emailVerified = true;
          dirty = true;
        }
        const isCurrentFallbackOrMetaUrl =
          !user.avatarUrl ||
          user.avatarUrl === '/icon.svg' ||
          user.avatarUrl.includes('creator_aria_avatar') ||
          user.avatarUrl.includes('fbcdn.net') ||
          user.avatarUrl.includes('fbsbx.com') ||
          user.avatarUrl.includes(`/uploads/fb_avatar_${fbId}`);
        if (hasRealFbAvatar && isCurrentFallbackOrMetaUrl && user.avatarUrl !== safeAvatarUrl) {
          user.avatarUrl = safeAvatarUrl;
          dirty = true;
        }
        if (cleanName && (!user.displayName || user.displayName === user.username)) {
          user.displayName = cleanName;
          dirty = true;
        }
        if (dirty) store.persist();
      } else {
        const rawHandleSource =
          cleanName ||
          (grantedEmail ? grantedEmail.split('@')[0] : '') ||
          `fb_${fbId.slice(-6)}`;
        const baseHandle = rawHandleSource.toLowerCase().replace(/[^a-z0-9._]/g, '') || 'creator';
        let candidateUsername = baseHandle.length >= 3 ? baseHandle.slice(0, 24) : `${baseHandle}_jl`;
        let counter = 1;
        while (state.users.some((u) => u.username === candidateUsername)) {
          candidateUsername = `${baseHandle.slice(0, 20)}_${counter++}`;
        }

        user = {
          id: store.uuid(),
          email: grantedEmail || syntheticEmail,
          passwordHash: bcrypt.hashSync(store.uuid(), 8),
          username: candidateUsername,
          displayName: cleanName || candidateUsername,
          bio: 'Kreator JivLaw terhubung dengan Facebook.',
          avatarUrl: safeAvatarUrl,
          isPrivate: false,
          emailVerified: Boolean(grantedEmail),
          facebookId: fbId,
          followers: [],
          following: [],
          blockedUsers: [],
          createdAt: new Date().toISOString(),
        };
        state.users.push(user);
        store.persist();
      }

      // Safely sync/link authentication data in Supabase Auth when configured
      const supaCfg = getServerSupabaseConfig();
      const syncedSupaId = await syncFacebookUserToSupabaseAuth(supaCfg, user, {
        facebookId: fbId,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
      });
      if (isBrandNewUser && syncedSupaId && !state.users.some((u) => u !== user && u.id === syncedSupaId)) {
        user.id = syncedSupaId;
        store.persist();
      }

      let supabaseSession: { access_token: string; refresh_token: string } | null = null;
      if (supaCfg.hasServiceRole && user.email) {
        try {
          const linkRes = await fetch(`${supaCfg.url}/auth/v1/admin/generate_link`, {
            method: 'POST',
            headers: {
              apikey: supaCfg.serviceKey,
              Authorization: `Bearer ${supaCfg.serviceKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              type: 'magiclink',
              email: user.email,
            }),
          });
          if (linkRes.ok) {
            const linkJson = (await linkRes.json().catch(() => ({}))) as {
              hashed_token?: string;
              properties?: { hashed_token?: string };
            };
            const tokenHash = linkJson.hashed_token || linkJson.properties?.hashed_token || '';
            if (tokenHash) {
              const verifyRes = await fetch(`${supaCfg.url}/auth/v1/verify`, {
                method: 'POST',
                headers: {
                  apikey: supaCfg.anonKey || supaCfg.serviceKey,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  type: 'magiclink',
                  token_hash: tokenHash,
                }),
              });
              if (verifyRes.ok) {
                const verified = (await verifyRes.json().catch(() => ({}))) as {
                  access_token?: string;
                  refresh_token?: string;
                };
                if (verified.access_token && verified.refresh_token) {
                  supabaseSession = {
                    access_token: verified.access_token,
                    refresh_token: verified.refresh_token,
                  };
                }
              }
            }
          }
        } catch {
          // Non-fatal: JivLaw session still succeeds
        }
      }

      const issued = store.issueSessionPair(user.id, 'facebook');
      const now = Date.now();
      for (const [k, v] of facebookExchangeTickets.entries()) {
        if (now - v.createdAt > 90_000) facebookExchangeTickets.delete(k);
      }
      if (facebookExchangeTickets.size > 500) {
        const oldestKey = facebookExchangeTickets.keys().next().value;
        if (oldestKey) facebookExchangeTickets.delete(oldestKey);
      }

      const ticket = crypto.randomBytes(24).toString('hex');
      facebookExchangeTickets.set(ticket, {
        userId: user.id,
        token: issued.token,
        refreshToken: issued.refreshToken,
        expiresAt: issued.expiresAt,
        supabaseSession,
        createdAt: now,
      });

      sendFacebookPopupHtml(
        res,
        { type: 'JIVLAW_FB_AUTH_TICKET', ticket },
        `/?fb_ticket=${encodeURIComponent(ticket)}`
      );
    } catch {
      sendFacebookPopupHtml(
        res,
        { type: 'JIVLAW_FB_AUTH_ERROR', code: 'FACEBOOK_LOGIN_FAILED' },
        '/?fb_auth_error=FACEBOOK_LOGIN_FAILED'
      );
    }
  };

  app.get(['/api/auth/facebook/callback', '/api/auth/facebook/callback/'], (req, res) => {
    void handleFacebookCallback(req, res);
  });

  app.get(
    ['/api/auth/supabase-callback', '/api/auth/supabase-callback/'],
    (_req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>JivLaw — Google &amp; Supabase Login</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top, #172554, #090d1f 65%); color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .card { max-width: 360px; width: 100%; background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(56, 189, 248, 0.28); border-radius: 20px; padding: 24px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55); }
      p { margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #cbd5e1; }
      .btn { display: none; background: linear-gradient(90deg, #22d3ee, #3b82f6, #a855f7); color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 10px 20px; border-radius: 9999px; border: 0; cursor: pointer; }
    </style>
  </head>
  <body>
    <div class="card">
      <p id="status-text">Menyelesaikan autentikasi Google di JivLaw...</p>
      <a id="continue-btn" class="btn" href="/">Kembali ke JivLaw</a>
    </div>
    <script>
      (function () {
        var search = window.location.search || '';
        var hash = window.location.hash || '';
        var payload = {
          type: 'JIVLAW_GOOGLE_SUPABASE_CALLBACK',
          search: search,
          hash: hash
        };
        var delivered = false;
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            var ch = new BroadcastChannel('jivlaw_google_auth');
            ch.postMessage(payload);
            setTimeout(function () { try { ch.close(); } catch (e) {} }, 250);
          }
        } catch (e) {}
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage(payload, '*');
            delivered = true;
            try { window.close(); } catch (e) {}
          }
        } catch (e) {}
        if (delivered) {
          setTimeout(function () {
            try { window.close(); } catch (e) {}
            if (!window.closed) {
              var st = document.getElementById('status-text');
              var btn = document.getElementById('continue-btn');
              if (st) st.textContent = 'Autentikasi berhasil! Anda dapat menutup jendela ini dan kembali ke JivLaw.';
              if (btn) {
                btn.href = '/' + search + hash;
                btn.style.display = 'inline-block';
              }
            }
          }, 550);
          return;
        }
        window.location.replace('/' + search + hash);
      })();
    </script>
  </body>
</html>`);
    }
  );

  app.get(
    ['/api/auth/facebook/supabase-callback', '/api/auth/facebook/supabase-callback/'],
    (_req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>JivLaw — Facebook Login</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top, #1e1b4b, #090d1f 65%); color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .card { max-width: 360px; width: 100%; background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(168, 85, 247, 0.28); border-radius: 20px; padding: 24px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55); }
      p { margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #cbd5e1; }
      .btn { display: none; background: #1877F2; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 10px 20px; border-radius: 9999px; }
    </style>
  </head>
  <body>
    <div class="card">
      <p id="status-text">Menyelesaikan login Facebook di JivLaw...</p>
      <a id="continue-btn" class="btn" href="/">Kembali ke JivLaw</a>
    </div>
    <script>
      (function () {
        var search = window.location.search || '';
        var hash = window.location.hash || '';
        var payload = {
          type: 'JIVLAW_FB_SUPABASE_CALLBACK',
          search: search,
          hash: hash
        };
        var delivered = false;
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            var ch = new BroadcastChannel('jivlaw_fb_auth');
            ch.postMessage(payload);
            setTimeout(function () { try { ch.close(); } catch (e) {} }, 250);
          }
        } catch (e) {}
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage(payload, '*');
            delivered = true;
            try { window.close(); } catch (e) {}
          }
        } catch (e) {}
        if (delivered) {
          setTimeout(function () {
            try { window.close(); } catch (e) {}
            if (!window.closed) {
              var st = document.getElementById('status-text');
              var btn = document.getElementById('continue-btn');
              if (st) st.textContent = 'Login Facebook berhasil! Anda dapat menutup jendela ini dan kembali ke JivLaw.';
              if (btn) {
                btn.href = '/' + search + hash;
                btn.style.display = 'inline-block';
              }
            }
          }, 550);
          return;
        }
        window.location.replace('/' + search + hash);
      })();
    </script>
  </body>
</html>`);
    }
  );

  app.post('/api/auth/facebook/exchange', (req, res) => {
    const ticket = typeof req.body?.ticket === 'string' ? req.body.ticket.trim() : '';
    if (!ticket) {
      res.status(400).json({ ok: false, error: 'Tiket autentikasi Facebook wajib disertakan.' });
      return;
    }
    const entry = facebookExchangeTickets.get(ticket);
    facebookExchangeTickets.delete(ticket);

    if (!entry || Date.now() - entry.createdAt > 90_000) {
      res.status(401).json({
        ok: false,
        code: 'FACEBOOK_TICKET_EXPIRED',
        error: 'Sesi login Facebook sudah kedaluwarsa. Silakan ulangi.',
      });
      return;
    }

    const user = store.getState().users.find((u) => u.id === entry.userId);
    if (!user) {
      res.status(404).json({ ok: false, error: 'Pengguna tidak ditemukan.' });
      return;
    }

    res.json({
      ok: true,
      token: entry.token,
      refreshToken: entry.refreshToken,
      expiresAt: entry.expiresAt,
      ...(entry.supabaseSession ? { supabaseSession: entry.supabaseSession } : {}),
      user: store.toPublicProfile(user, user.id),
    });
  });

  function parseWhatsAppPhoneServer(rawInput: unknown, rawCountryCode?: unknown) {
    const raw = typeof rawInput === 'string' ? rawInput : '';
    const countryCode = typeof rawCountryCode === 'string' ? rawCountryCode : undefined;
    return sanitizeAndValidateWhatsAppPhone(raw, countryCode);
  }

  function cleanSecretToken(raw?: string | null): string {
    const trimmed = String(raw || '').trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return trimmed.slice(1, -1).trim();
    }
    return trimmed;
  }

  function resolveEffectiveFonnteToken(): { token: string; source: 'saved' | 'env' | 'none' } {
    const envVars = store.getEnvVars();
    const globalSaved = cleanSecretToken(envVars.VITE_FONNTE_TOKEN || envVars.FONNTE_TOKEN);
    if (globalSaved) {
      return { token: globalSaved, source: 'saved' };
    }
    const adminUsers = store.getState().users.filter((u) => isAdminUser(u));
    let latestAdminToken = '';
    let latestAdminTs = -1;
    for (const adminUser of adminUsers) {
      const cfg = store.getUserApiKeys(adminUser.id);
      const candidate = cleanSecretToken(cfg.fonnteToken);
      if (candidate) {
        const ts = cfg.updatedAt ? Date.parse(cfg.updatedAt) || 0 : 0;
        if (ts >= latestAdminTs) {
          latestAdminTs = ts;
          latestAdminToken = candidate;
        }
      }
    }
    if (latestAdminToken) {
      return { token: latestAdminToken, source: 'saved' };
    }
    const envSecret = cleanSecretToken(process.env.VITE_FONNTE_TOKEN || process.env.FONNTE_TOKEN);
    if (envSecret) {
      return { token: envSecret, source: 'env' };
    }
    return { token: '', source: 'none' };
  }

  function validateFonnteTokenFormat(
    token: string,
    tokenSource: 'saved' | 'env' | 'manual' | 'none' = 'env'
  ): { ok: true; clean: string } | { ok: false; httpStatus: number; code: string; error: string } {
    const clean = cleanSecretToken(token);
    if (!clean) {
      return {
        ok: false,
        httpStatus: 401,
        code: 'TOKEN_NOT_CONFIGURED',
        error: 'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.',
      };
    }
    const lower = clean.toLowerCase();
    const isPlaceholder =
      lower === 'unknown token' ||
      lower === 'your_token' ||
      lower === 'placeholder' ||
      lower === 'dummy' ||
      lower === 'test' ||
      lower.startsWith('my_') ||
      lower.includes('<token>') ||
      lower.includes('example');
    if (
      isPlaceholder ||
      clean.length < 10 ||
      /\s/.test(clean) ||
      /[^\x21-\x7E]/.test(clean)
    ) {
      return {
        ok: false,
        httpStatus: 401,
        code: 'TOKEN_INVALID',
        error: `Invalid Token — Format token Fonnte tidak valid atau masih berupa nilai placeholder [sumber: ${tokenSource}, panjang: ${clean.length}].`,
      };
    }
    return { ok: true, clean };
  }

  function mapFonnteError(
    statusCode: number,
    data: { status?: boolean; reason?: string; detail?: string },
    rawText?: string,
    tokenMeta?: { source: 'saved' | 'env' | 'manual' | 'none'; length: number }
  ): { httpStatus: number; code: string; message: string; upstreamStatus: number; upstreamResponse: string } {
    const rawReason = String(data.reason || data.detail || '').trim();
    const serverDetail = rawReason || (rawText || '').trim().slice(0, 220) || 'tanpa keterangan';
    const lower = serverDetail.toLowerCase();
    const diagSuffix = `(HTTP ${statusCode} | Respons Fonnte: ${serverDetail})`;
    const metaHint = tokenMeta
      ? ` [sumber: ${tokenMeta.source}, panjang: ${tokenMeta.length}]`
      : '';

    if (
      lower.includes('expired') ||
      lower.includes('kedaluwarsa') ||
      lower.includes('kadaluarsa') ||
      lower.includes('masa aktif')
    ) {
      return {
        httpStatus: 401,
        code: 'TOKEN_EXPIRED',
        upstreamStatus: statusCode,
        upstreamResponse: serverDetail,
        message: `Token Expired — Token atau masa aktif perangkat Fonnte telah kedaluwarsa ${diagSuffix}${metaHint}. Perbarui token atau langganan perangkat Anda di dashboard Fonnte.`,
      };
    }

    if (
      lower.includes('unknown token') ||
      lower.includes('token invalid') ||
      lower.includes('invalid token') ||
      lower.includes('unauthorized') ||
      lower.includes('not authorized') ||
      lower.includes('authentication') ||
      lower.includes('unauthenticated') ||
      lower.includes('unknown user') ||
      statusCode === 401 ||
      statusCode === 403
    ) {
      return {
        httpStatus: 401,
        code: 'TOKEN_INVALID',
        upstreamStatus: statusCode,
        upstreamResponse: serverDetail,
        message: `Invalid Token — Token Fonnte ditolak oleh server Fonnte ${diagSuffix}${metaHint}. Pastikan administrator mengisi Device Token yang aktif dari menu Devices pada perangkat WhatsApp berstatus Connected.`,
      };
    }

    if (
      lower.includes('disconnect') ||
      lower.includes('not connected') ||
      lower.includes('scan') ||
      lower.includes('device offline')
    ) {
      return {
        httpStatus: 502,
        code: 'DEVICE_DISCONNECTED',
        upstreamStatus: statusCode,
        upstreamResponse: serverDetail,
        message: `Perangkat WhatsApp Fonnte sedang terputus ${diagSuffix}. Hubungkan ulang perangkat di dashboard Fonnte.`,
      };
    }

    if (
      lower.includes('yourself') ||
      lower.includes('own number') ||
      lower.includes('same number') ||
      lower.includes('diri sendiri')
    ) {
      return {
        httpStatus: 400,
        code: 'SELF_TARGET_REJECTED',
        upstreamStatus: statusCode,
        upstreamResponse: serverDetail,
        message: `Nomor tujuan tidak boleh sama dengan nomor WhatsApp pengirim/device Fonnte ${diagSuffix}. Gunakan nomor WhatsApp tujuan yang berbeda.`,
      };
    }

    if (
      lower.includes('invalid target') ||
      lower.includes('not registered') ||
      lower.includes('target')
    ) {
      return {
        httpStatus: 400,
        code: 'INVALID_PHONE',
        upstreamStatus: statusCode,
        upstreamResponse: serverDetail,
        message: `Nomor WhatsApp tujuan tidak valid atau belum terdaftar di WhatsApp ${diagSuffix}.`,
      };
    }

    return {
      httpStatus: 502,
      code: 'SEND_FAILED',
      upstreamStatus: statusCode,
      upstreamResponse: serverDetail,
      message: `Pengiriman OTP WhatsApp gagal ${diagSuffix}.`,
    };
  }

  async function validateFonnteTokenAndDevice(
    token: string,
    tokenSource: 'saved' | 'env' | 'manual' | 'none' = 'env'
  ): Promise<
    | { ok: true; device?: string; name?: string; deviceStatus: string; message: string }
    | { ok: false; httpStatus: number; code: string; error: string; upstreamStatus?: number; upstreamResponse?: string }
  > {
    const formatCheck = validateFonnteTokenFormat(token, tokenSource);
    if (!formatCheck.ok) {
      return formatCheck;
    }
    const clean = formatCheck.clean;

    try {
      logSanitizedFonnteRequest({
        flow: 'fonnte-device-check',
        endpoint: 'https://api.fonnte.com/device',
        token: clean,
        tokenSource,
      });

      const upstream = await fetch('https://api.fonnte.com/device', {
        method: 'POST',
        headers: {
          Authorization: clean,
        },
        signal: AbortSignal.timeout(10000),
      });
      const rawText = await upstream.text();
      let data: {
        status?: boolean;
        reason?: string;
        detail?: string;
        device?: string;
        name?: string;
        device_status?: string;
      } = {};
      try {
        data = JSON.parse(rawText || '{}');
      } catch {
        data = {};
      }

      if (!upstream.ok || data.status !== true) {
        const mapped = mapFonnteError(upstream.status, data, rawText, {
          source: tokenSource,
          length: clean.length,
        });
        return {
          ok: false,
          httpStatus: mapped.httpStatus,
          code: mapped.code,
          error: mapped.message,
          upstreamStatus: mapped.upstreamStatus,
          upstreamResponse: mapped.upstreamResponse,
        };
      }

      const devStatus = String(data.device_status || 'connect').trim();
      if (devStatus.toLowerCase() === 'disconnect') {
        return {
          ok: false,
          httpStatus: 502,
          code: 'DEVICE_DISCONNECTED',
          upstreamStatus: upstream.status,
          upstreamResponse: rawText.slice(0, 220),
          error: `Perangkat Terputus — Token Fonnte valid, tetapi perangkat WhatsApp${data.name || data.device ? ` (${data.name || data.device})` : ''} sedang terputus (HTTP ${upstream.status} | device_status: ${devStatus}). Hubungkan ulang perangkat di dashboard Fonnte.`,
        };
      }

      return {
        ok: true,
        device: data.device,
        name: data.name,
        deviceStatus: devStatus,
        message: `Terhubung ke Fonnte WhatsApp API${data.name || data.device ? ` (${data.name || data.device})` : ''}.`,
      };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Network error';
      return {
        ok: false,
        httpStatus: 502,
        code: 'CONNECTION_FAILED',
        error: `Koneksi ke server Fonnte gagal (${errMsg}). Periksa jaringan server dan coba lagi.`,
      };
    }
  }

  interface WhatsAppOtpSession {
    phone: string;
    flow: 'login' | 'register';
    otpHash: string;
    expiresAt: number;
    resendAvailableAt: number;
    attempts: number;
    maxAttempts: number;
    verifiedTicket?: string;
    verifiedUntil?: number;
  }

  const whatsappOtpSessions = new Map<string, WhatsAppOtpSession>();

  function hashWhatsAppOtp(phone: string, otp: string): string {
    return crypto.createHash('sha256').update(`${phone}:${otp}`).digest('hex');
  }

  function verifyHashedWhatsAppOtp(phone: string, otp: string, expectedHash: string): boolean {
    const actual = Buffer.from(hashWhatsAppOtp(phone, otp), 'hex');
    const expected = Buffer.from(expectedHash, 'hex');
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  }

  app.post('/api/auth/whatsapp/send-otp', async (req, res) => {
    const phoneCheck = parseWhatsAppPhoneServer(req.body?.phone, req.body?.countryCode);
    const flowMode = req.body?.mode === 'register' ? 'register' : 'login';

    if (!phoneCheck.ok) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PHONE',
        error: phoneCheck.error || 'Nomor WhatsApp tidak valid.',
      });
      return;
    }
    const normalizedPhone = phoneCheck.e164Digits;

    if (!checkRateLimit(`wa-otp-ip:${req.ip || 'local'}`, 25, 60_000)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.',
      });
      return;
    }

    const state = store.getState();
    const existingUser = state.users.find((u) => u.phone === normalizedPhone);
    if (flowMode === 'register' && existingUser) {
      res.status(409).json({
        ok: false,
        code: 'PHONE_ALREADY_REGISTERED',
        error: 'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.',
      });
      return;
    }

    const now = Date.now();
    const existingOtp = whatsappOtpSessions.get(normalizedPhone);
    if (existingOtp && now < existingOtp.resendAvailableAt && !existingOtp.verifiedTicket) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existingOtp.resendAvailableAt - now) / 1000));
      res.status(429).json({
        ok: false,
        code: 'RESEND_COOLDOWN',
        retryAfterSeconds,
        error: `Tunggu ${retryAfterSeconds} detik sebelum mengirim ulang OTP.`,
      });
      return;
    }

    const { token: fonnteToken, source: fonnteSource } = resolveEffectiveFonnteToken();
    const tokenPreflight = await validateFonnteTokenAndDevice(fonnteToken, fonnteSource);
    if (!tokenPreflight.ok) {
      const requestDiagnostic = logSanitizedFonnteRequest({
        flow: 'auth-whatsapp-otp',
        endpoint: 'https://api.fonnte.com/device',
        token: fonnteToken,
        tokenSource: fonnteSource,
        target: normalizedPhone,
        countryCode: '0',
      });
      res.status(tokenPreflight.httpStatus).json({
        ok: false,
        code: tokenPreflight.code,
        upstreamStatus: tokenPreflight.upstreamStatus,
        upstreamResponse: tokenPreflight.upstreamResponse,
        error: tokenPreflight.error,
        requestDiagnostic,
      });
      return;
    }

    if (tokenPreflight.device) {
      const senderCheck = parseWhatsAppPhoneServer(tokenPreflight.device, 'ID');
      if (senderCheck.ok && senderCheck.e164Digits === normalizedPhone) {
        res.status(400).json({
          ok: false,
          code: 'SELF_TARGET_REJECTED',
          error: `Nomor tujuan (${normalizedPhone}) sama dengan nomor WhatsApp pengirim/device Fonnte. Gunakan nomor WhatsApp tujuan yang berbeda.`,
        });
        return;
      }
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const reqLang = typeof req.body?.language === 'string' ? req.body.language.trim() : '';
    const usePortugueseOtp =
      reqLang === 'pt' ||
      reqLang === 'pt-BR' ||
      reqLang === 'pt-PT' ||
      (reqLang !== 'es' &&
        isPortugueseCountryCode(phoneCheck.country.code) &&
        phoneCheck.country.code !== 'GQ');
    const useSpanishOtp =
      !usePortugueseOtp && (reqLang === 'es' || isSpanishCountryCode(phoneCheck.country.code));
    const useThaiOtp =
      !usePortugueseOtp && !useSpanishOtp && (reqLang === 'th' || phoneCheck.country.code === 'TH');
    const useRussianOtp =
      !usePortugueseOtp &&
      !useSpanishOtp &&
      !useThaiOtp &&
      (reqLang === 'ru' || phoneCheck.country.code === 'RU');
    const useKoreanOtp =
      !usePortugueseOtp &&
      !useSpanishOtp &&
      !useThaiOtp &&
      !useRussianOtp &&
      (reqLang === 'ko' || phoneCheck.country.code === 'KR');
    const useTurkishOtp =
      !usePortugueseOtp &&
      !useSpanishOtp &&
      !useThaiOtp &&
      !useRussianOtp &&
      !useKoreanOtp &&
      (reqLang === 'tr' || phoneCheck.country.code === 'TR');
    const useJapaneseOtp =
      !usePortugueseOtp &&
      !useSpanishOtp &&
      !useThaiOtp &&
      !useRussianOtp &&
      !useKoreanOtp &&
      !useTurkishOtp &&
      (reqLang === 'ja' || phoneCheck.country.code === 'JP');
    const useVietnameseOtp =
      !usePortugueseOtp &&
      !useSpanishOtp &&
      !useThaiOtp &&
      !useRussianOtp &&
      !useKoreanOtp &&
      !useTurkishOtp &&
      !useJapaneseOtp &&
      (reqLang === 'vi' || phoneCheck.country.code === 'VN');
    const useBanglaOtp =
      !usePortugueseOtp &&
      !useSpanishOtp &&
      !useThaiOtp &&
      !useRussianOtp &&
      !useKoreanOtp &&
      !useTurkishOtp &&
      !useJapaneseOtp &&
      !useVietnameseOtp &&
      (reqLang === 'bn' || phoneCheck.country.code === 'BD');
    const useMalayOtp =
      !usePortugueseOtp &&
      !useSpanishOtp &&
      !useThaiOtp &&
      !useRussianOtp &&
      !useKoreanOtp &&
      !useTurkishOtp &&
      !useJapaneseOtp &&
      !useVietnameseOtp &&
      !useBanglaOtp &&
      (reqLang === 'ms' || phoneCheck.country.code === 'MY' || phoneCheck.country.code === 'BN');
    const useTamilOtp = reqLang === 'ta';
    const useItalianOtp = reqLang === 'it';
    const useGermanOtp = reqLang === 'de';
    const useDutchOtp = reqLang === 'nl';
    const usePolishOtp = reqLang === 'pl';
    const useSwahiliOtp = reqLang === 'sw';
    const useFilipinoOtp = reqLang === 'fil' || (!reqLang && phoneCheck.country.code === 'PH');
    const useBurmeseOtp = reqLang === 'my' || (!reqLang && phoneCheck.country.code === 'MM');
    const useKhmerOtp = reqLang === 'km' || (!reqLang && phoneCheck.country.code === 'KH');
    const useLaoOtp = reqLang === 'lo' || (!reqLang && phoneCheck.country.code === 'LA');
    const useNepaliOtp = reqLang === 'ne' || (!reqLang && phoneCheck.country.code === 'NP');
    const useUrduOtp = reqLang === 'ur' || (!reqLang && phoneCheck.country.code === 'PK');
    const usePunjabiOtp = reqLang === 'pa';
    const usePashtoOtp = reqLang === 'ps' || (!reqLang && phoneCheck.country.code === 'AF');
    const usePersianOtp = reqLang === 'fa' || (!reqLang && phoneCheck.country.code === 'IR');
    const useSinhalaOtp = reqLang === 'si' || (!reqLang && phoneCheck.country.code === 'LK');
    const useYorubaOtp = reqLang === 'yo' || (!reqLang && phoneCheck.country.code === 'NG');
    const useGreekOtp = reqLang === 'el' || (!reqLang && (phoneCheck.country.code === 'GR' || phoneCheck.country.code === 'CY'));
    const useAlbanianOtp = reqLang === 'sq' || (!reqLang && (phoneCheck.country.code === 'AL' || phoneCheck.country.code === 'XK'));
    const useDanishOtp = reqLang === 'da' || (!reqLang && phoneCheck.country.code === 'DK');
    const useSwedishOtp = reqLang === 'sv' || (!reqLang && phoneCheck.country.code === 'SE');
    const useNorwegianOtp = reqLang === 'nb' || (!reqLang && phoneCheck.country.code === 'NO');
    const message = useFilipinoOtp
      ? `Ang iyong JivLaw OTP code ay: ${otp}\nMay bisa sa loob ng 5 minuto. Huwag ibahagi ang code na ito sa iba.`
      : useBurmeseOtp
        ? `သင့် JivLaw OTP ကုဒ်မှာ ${otp} ဖြစ်ပါသည်\n၅ မိနစ်အတွင်း အသုံးပြုနိုင်ပါသည်။ ဤကုဒ်ကို မည်သူနှင့်မျှ မမျှဝေပါနှင့်။`
        : useKhmerOtp
          ? `លេខកូដ OTP JivLaw របស់អ្នកគឺ៖ ${otp}\nមានសុពលភាព ៥ នាទី។ សូមកុំចែករំលែកលេខកូដនេះទៅអ្នកដទៃឡើយ។`
          : useLaoOtp
            ? `ລະຫັດ OTP JivLaw ຂອງທ່ານແມ່ນ: ${otp}\nໃຊ້ໄດ້ພາຍໃນ 5 ນາທີ. ກະລຸນາຢ່າແບ່ງປັນລະຫັດນີ້ກັບຜູ້ອື່ນ.`
            : useNepaliOtp
              ? `तपाईंको JivLaw OTP कोड: ${otp}\nयो ५ मिनेटका लागि मान्य छ। यो कोड कसैसँग साझा नगर्नुहोस्।`
              : useUrduOtp
                ? `آپ کا JivLaw OTP کوڈ ہے: ${otp}\nیہ 5 منٹ کے لیے کارآمد ہے۔ اس کوڈ کو کسی کے ساتھ شیئر نہ کریں۔`
                : usePunjabiOtp
                  ? `ਤੁਹਾਡਾ JivLaw OTP ਕੋਡ ਹੈ: ${otp}\nਇਹ 5 ਮਿੰਟ ਲਈ ਵੈਧ ਹੈ। ਇਹ ਕੋਡ ਕਿਸੇ ਨਾਲ ਸਾਂਝਾ ਨਾ ਕਰੋ।`
                  : usePashtoOtp
                    ? `ستاسو د JivLaw OTP کوډ دا دی: ${otp}\nدا د ۵ دقیقو لپاره د اعتبار وړ دی. دا کوډ له چا سره مه شریکوئ.`
                    : usePersianOtp
                      ? `کد OTP جوی‌لو (JivLaw) شما: ${otp}\nاین کد به مدت ۵ دقیقه معتبر است. آن را با دیگران به اشتراک نگذارید.`
                      : useSinhalaOtp
                        ? `ඔබගේ JivLaw OTP කේතය: ${otp}\nමෙය මිනිත්තු 5ක් සඳහා වලංගු වේ. මෙම කේතය කිසිවෙකු සමඟ බෙදා නොගන්න.`
                        : useYorubaOtp
                          ? `Àmì OTP JivLaw rẹ ni: ${otp}\nÓ wà fún ìṣẹ́jú 5. Má ṣe pín àmì yìí fún ẹnikẹ́ni.`
                          : useGreekOtp
                            ? `Ο κωδικός OTP JivLaw σας είναι: ${otp}\nΙσχύει για 5 λεπτά. Μην κοινοποιείτε αυτόν τον κωδικό σε κανέναν.`
                            : useAlbanianOtp
                              ? `Kodi yt OTP i JivLaw është: ${otp}\nI vlefshëm për 5 minuta. Mos e ndaj këtë kod me askënd.`
                              : useDanishOtp
                                ? `Din JivLaw-engangskode (OTP) er: ${otp}\nGyldig i 5 minutter. Del ikke denne kode med nogen.`
                                : useSwedishOtp
                                  ? `Din JivLaw-engångskod (OTP) är: ${otp}\nGiltig i 5 minuter. Dela inte denna kod med någon.`
                                  : useNorwegianOtp
                                    ? `Din JivLaw-engangskode (OTP) er: ${otp}\nGyldig i 5 minutter. Ikke del denne koden med noen.`
                                    : useSwahiliOtp
      ? `Msimbo wako wa OTP wa JivLaw ni: ${otp}\nUnatumika kwa dakika 5. Usishiriki msimbo huu na mtu yeyote.`
      : useGermanOtp
        ? `Dein JivLaw-OTP-Code lautet: ${otp}\n5 Minuten gültig. Teile diesen Code mit niemandem.`
        : useDutchOtp
          ? `Je JivLaw OTP-code is: ${otp}\n5 minuten geldig. Deel deze code met niemand.`
          : usePolishOtp
            ? `Twój kod OTP JivLaw to: ${otp}\nWażny przez 5 minut. Nikomu nie udostępniaj tego kodu.`
            : useItalianOtp
              ? `Il tuo codice OTP JivLaw è: ${otp}\nValido per 5 minuti. Non condividere questo codice con nessuno.`
      : useTamilOtp
        ? `உங்கள் JivLaw OTP குறியீடு: ${otp}\n5 நிமிடங்களுக்கு செல்லுபடியாகும். இந்த குறியீட்டை யாருடனும் பகிர வேண்டாம்.`
      : usePortugueseOtp
        ? reqLang === 'pt-BR' || phoneCheck.country.code === 'BR'
          ? `Seu código OTP do JivLaw é: ${otp}\nVálido por 5 minutos. Não compartilhe este código com ninguém.`
          : `O seu código OTP do JivLaw é: ${otp}\nVálido por 5 minutos. Não partilhe este código com ninguém.`
        : useSpanishOtp
          ? `Tu código OTP de JivLaw es: ${otp}\nVálido por 5 minutos. No compartas este código con nadie.`
          : useThaiOtp
            ? `รหัส OTP ของ JivLaw ของคุณคือ: ${otp}\nใช้ได้ภายใน 5 นาที โปรดอย่าแชร์รหัสนี้กับผู้อื่น`
            : useRussianOtp
              ? `Ваш OTP-код JivLaw: ${otp}\nДействителен 5 минут. Никому не сообщайте этот код.`
              : useKoreanOtp
                ? `JivLaw OTP 인증번호: ${otp}\n5분간 유효합니다. 이 코드를 타인과 공유하지 마세요.`
                : useTurkishOtp
                  ? `JivLaw OTP kodunuz: ${otp}\n5 dakika geçerlidir. Bu kodu kimseyle paylaşmayın.`
                  : useJapaneseOtp
                    ? `JivLaw の認証コード（OTP）：${otp}\n有効期限は5分間です。このコードを他人に共有しないでください。`
                    : useVietnameseOtp
                      ? `Mã OTP JivLaw của bạn là: ${otp}\nCó hiệu lực trong 5 phút. Không chia sẻ mã này cho bất kỳ ai.`
                      : useBanglaOtp
                        ? `আপনার JivLaw OTP কোড হলো: ${otp}\nএটি ৫ মিনিটের জন্য প্রযোজ্য। এই কোডটি কারো সাথে শেয়ার করবেন না।`
                        : useMalayOtp
                          ? `Kod OTP JivLaw anda ialah: ${otp}\nSah selama 5 minit. Jangan kongsikan kod ini kepada sesiapa.`
                          : `Kode OTP JivLaw kamu: ${otp}\nBerlaku 5 menit. Jangan bagikan kode ini kepada siapa pun.`;

    const requestDiagnostic = logSanitizedFonnteRequest({
      flow: 'auth-whatsapp-otp',
      endpoint: 'https://api.fonnte.com/send',
      token: fonnteToken,
      tokenSource: fonnteSource,
      target: normalizedPhone,
      countryCode: '0',
      message,
    });

    try {
      const form = new FormData();
      form.append('target', normalizedPhone);
      form.append('message', message);
      form.append('countryCode', '0');

      const upstream = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: {
          Authorization: fonnteToken,
        },
        body: form,
        signal: AbortSignal.timeout(12000),
      });

      const rawText = await upstream.text();
      let data: {
        status?: boolean;
        reason?: string;
        detail?: string;
      } = {};
      try {
        data = JSON.parse(rawText || '{}');
      } catch {
        data = {};
      }

      if (!upstream.ok || data.status !== true) {
        const mapped = mapFonnteError(upstream.status, data, rawText, {
          source: fonnteSource,
          length: fonnteToken.length,
        });
        res.status(mapped.httpStatus).json({
          ok: false,
          code: mapped.code,
          upstreamStatus: mapped.upstreamStatus,
          upstreamResponse: mapped.upstreamResponse,
          error: mapped.message,
          requestDiagnostic,
        });
        return;
      }

      whatsappOtpSessions.set(normalizedPhone, {
        phone: normalizedPhone,
        flow: flowMode,
        otpHash: hashWhatsAppOtp(normalizedPhone, otp),
        expiresAt: now + 5 * 60 * 1000,
        resendAvailableAt: now + 60 * 1000,
        attempts: 0,
        maxAttempts: 5,
      });

      res.json({
        ok: true,
        phone: normalizedPhone,
        expiresInSeconds: 300,
        resendCooldownSeconds: 60,
        message: 'Kode OTP berhasil dikirim ke WhatsApp Anda.',
        requestDiagnostic,
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Network error';
      res.status(502).json({
        ok: false,
        code: 'CONNECTION_FAILED',
        error: `Koneksi ke server WhatsApp Fonnte gagal (${errMsg}). Periksa jaringan dan coba lagi.`,
        requestDiagnostic,
      });
    }
  });

  app.post('/api/auth/whatsapp/verify-otp', (req, res) => {
    const phoneCheck = parseWhatsAppPhoneServer(req.body?.phone, req.body?.countryCode);
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.replace(/\D/g, '').trim() : '';
    const flowMode = req.body?.mode === 'register' ? 'register' : 'login';

    if (!phoneCheck.ok) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PHONE',
        error: phoneCheck.error || 'Nomor WhatsApp tidak valid.',
      });
      return;
    }
    const normalizedPhone = phoneCheck.e164Digits;
    if (otp.length !== 6) {
      res.status(400).json({ ok: false, code: 'OTP_INVALID', error: 'Masukkan 6 digit kode OTP.' });
      return;
    }

    const session = whatsappOtpSessions.get(normalizedPhone);
    if (!session || session.flow !== flowMode) {
      res.status(400).json({
        ok: false,
        code: 'OTP_NOT_FOUND',
        error: 'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.',
      });
      return;
    }

    const now = Date.now();
    if (now > session.expiresAt) {
      whatsappOtpSessions.delete(normalizedPhone);
      res.status(400).json({
        ok: false,
        code: 'OTP_EXPIRED',
        error: 'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.',
      });
      return;
    }

    if (session.attempts >= session.maxAttempts) {
      whatsappOtpSessions.delete(normalizedPhone);
      res.status(429).json({
        ok: false,
        code: 'TOO_MANY_ATTEMPTS',
        error: 'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.',
      });
      return;
    }

    if (!verifyHashedWhatsAppOtp(normalizedPhone, otp, session.otpHash)) {
      session.attempts += 1;
      const remaining = Math.max(0, session.maxAttempts - session.attempts);
      if (remaining === 0) {
        whatsappOtpSessions.delete(normalizedPhone);
        res.status(429).json({
          ok: false,
          code: 'TOO_MANY_ATTEMPTS',
          error: 'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.',
        });
        return;
      }
      res.status(400).json({
        ok: false,
        code: 'OTP_INVALID',
        remainingAttempts: remaining,
        error: `Kode OTP tidak sesuai. Sisa percobaan: ${remaining} kali.`,
      });
      return;
    }

    if (flowMode === 'register') {
      const verificationTicket = store.uuid();
      session.verifiedTicket = verificationTicket;
      session.verifiedUntil = now + 10 * 60 * 1000;
      res.json({
        ok: true,
        verified: true,
        phone: normalizedPhone,
        verificationTicket,
      });
      return;
    }

    whatsappOtpSessions.delete(normalizedPhone);
    const state = store.getState();
    let user = state.users.find((u) => u.phone === normalizedPhone);
    if (!user) {
      const suffix = normalizedPhone.slice(-6);
      let candidateUsername = `wa_${suffix}`;
      let counter = 1;
      while (state.users.some((u) => u.username === candidateUsername)) {
        candidateUsername = `wa_${suffix}_${counter++}`;
      }
      const userId = store.uuid();
      user = {
        id: userId,
        email: `${normalizedPhone}@whatsapp.jivlaw.app`,
        passwordHash: bcrypt.hashSync(store.uuid(), 8),
        username: candidateUsername,
        displayName: `Kreator ${normalizedPhone.slice(-4)}`,
        bio: 'Kreator JivLaw terverifikasi via WhatsApp.',
        avatarUrl: '/icon.svg',
        isPrivate: false,
        emailVerified: true,
        phone: normalizedPhone,
        followers: [],
        following: [],
        blockedUsers: [],
        createdAt: new Date().toISOString(),
      };
      state.users.push(user);
    }

    const issued = store.issueSessionPair(user.id, 'whatsapp');

    res.json({
      ok: true,
      token: issued.token,
      refreshToken: issued.refreshToken,
      expiresAt: issued.expiresAt,
      user: store.toPublicProfile(user, user.id),
    });
  });

  app.post('/api/auth/whatsapp/complete-register', (req, res) => {
    const phoneCheck = parseWhatsAppPhoneServer(req.body?.phone, req.body?.countryCode);
    const verificationTicket =
      typeof req.body?.verificationTicket === 'string' ? req.body.verificationTicket.trim() : '';
    const rawDisplayName =
      typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
    const rawUsername =
      typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';

    if (!phoneCheck.ok || !verificationTicket) {
      res.status(400).json({
        error: phoneCheck.ok
          ? 'Sesi verifikasi WhatsApp tidak valid atau sudah kedaluwarsa.'
          : phoneCheck.error || 'Nomor WhatsApp tidak valid.',
      });
      return;
    }
    const normalizedPhone = phoneCheck.e164Digits;

    const session = whatsappOtpSessions.get(normalizedPhone);
    if (
      !session ||
      session.flow !== 'register' ||
      session.verifiedTicket !== verificationTicket ||
      !session.verifiedUntil ||
      Date.now() > session.verifiedUntil
    ) {
      res.status(400).json({ error: 'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.' });
      return;
    }

    const state = store.getState();
    if (state.users.some((u) => u.phone === normalizedPhone)) {
      whatsappOtpSessions.delete(normalizedPhone);
      res.status(409).json({
        error: 'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.',
      });
      return;
    }

    let candidateUsername = '';
    if (rawUsername) {
      const cleanUsername = rawUsername.replace(/[^a-z0-9._]/g, '');
      if (cleanUsername.length < 3) {
        res.status(400).json({ error: 'Username minimal 3 karakter huruf/angka.' });
        return;
      }
      if (state.users.some((u) => u.username === cleanUsername)) {
        res.status(409).json({ error: 'Username sudah digunakan.' });
        return;
      }
      candidateUsername = cleanUsername;
    } else {
      const suffix = normalizedPhone.slice(-6);
      candidateUsername = `wa_${suffix}`;
      let counter = 1;
      while (state.users.some((u) => u.username === candidateUsername)) {
        candidateUsername = `wa_${suffix}_${counter++}`;
      }
    }

    const userId = store.uuid();
    const newUser = {
      id: userId,
      email: `${normalizedPhone}@whatsapp.jivlaw.app`,
      passwordHash: bcrypt.hashSync(store.uuid(), 8),
      username: candidateUsername,
      displayName: rawDisplayName || `Kreator ${normalizedPhone.slice(-4)}`,
      bio: 'Kreator JivLaw terverifikasi via WhatsApp.',
      avatarUrl: '/icon.svg',
      isPrivate: false,
      emailVerified: true,
      phone: normalizedPhone,
      followers: [],
      following: [],
      blockedUsers: [],
      createdAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    whatsappOtpSessions.delete(normalizedPhone);

    const issued = store.issueSessionPair(newUser.id, 'whatsapp');

    res.json({
      ok: true,
      token: issued.token,
      refreshToken: issued.refreshToken,
      expiresAt: issued.expiresAt,
      user: store.toPublicProfile(newUser, newUser.id),
    });
  });

  app.post('/api/auth/whatsapp-login', (_req, res) => {
    res.status(400).json({
      error: 'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).',
    });
  });

  app.post('/api/auth/verify-email', requireAuth, (req: AuthedRequest, res) => {
    const { code } = req.body || {};
    const user = req.user!;
    if (!code || (user.verificationCode && String(code).trim() !== user.verificationCode)) {
      res.status(400).json({ error: 'Kode verifikasi tidak cocok.' });
      return;
    }
    user.emailVerified = true;
    user.verificationCode = undefined;
    store.persist();
    res.json({ user: store.toPublicProfile(user, user.id) });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = store.getState().users.find((u) => u.email === cleanEmail);
    if (!user) {
      res.status(404).json({ error: 'Akun dengan email tersebut tidak ditemukan.' });
      return;
    }
    const resetCode = String(Math.floor(100000 + Math.random() * 900000));
    user.resetCode = resetCode;
    store.persist();
    res.json({
      message: 'Kode reset password telah dibuat.',
      resetHint: `Kode reset lokal: ${resetCode}`,
    });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { email, code, newPassword } = req.body || {};
    if (!email || !code || !newPassword || String(newPassword).length < 6) {
      res.status(400).json({ error: 'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const user = store.getState().users.find((u) => u.email === cleanEmail);
    if (!user || !user.resetCode || user.resetCode !== String(code).trim()) {
      res.status(400).json({ error: 'Kode reset tidak valid.' });
      return;
    }
    user.passwordHash = bcrypt.hashSync(String(newPassword), 10);
    user.resetCode = undefined;
    store.persist();
    res.json({ ok: true, message: 'Password berhasil diperbarui. Silakan masuk kembali.' });
  });

  app.get('/api/auth/me', async (req: AuthedRequest, res) => {
    if (!req.user) {
      res.status(401).json({
        code: req.tokenExpired ? 'SESSION_EXPIRED' : 'SESSION_INVALID',
        error: req.tokenExpired ? 'Sesi kedaluwarsa.' : 'Sesi tidak aktif.',
      });
      return;
    }
    if (req.user.moderationStatus === 'banned') {
      res.status(403).json({
        code: 'ACCOUNT_BANNED',
        error: `Akun Anda diblokir permanen oleh Super Admin JivLaw${req.user.banReason ? `: ${req.user.banReason}` : '.'}`,
      });
      return;
    }
    await refreshProfilesFromSupabase([req.user.id, req.user.supabaseUserId], true).catch(
      () => undefined
    );
    const refreshToken = req.accessToken
      ? store.ensureRefreshTokenForSession(req.accessToken)
      : null;
    res.json({
      user: store.toPublicProfile(req.user, req.user.id),
      ...(refreshToken ? { refreshToken } : {}),
    });
  });

  app.post('/api/auth/logout', (req: AuthedRequest, res) => {
    const bodyRefreshToken =
      typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : null;
    store.revokeSession(req.accessToken, bodyRefreshToken);
    res.json({ ok: true });
  });

  // MEDIA UPLOAD (Base64 / Data URL saved safely with size & MIME validation)
  app.post('/api/upload', requireAuth, (req: AuthedRequest, res) => {
    if (!checkRateLimit(`upload:${req.user!.id}`, 20, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak unggahan. Coba lagi sebentar.' });
      return;
    }
    const { dataUrl, kind } = req.body || {};
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
      res.status(400).json({ error: 'Format file tidak valid.' });
      return;
    }
    const match = dataUrl.match(/^data:((video|image)\/[a-zA-Z0-9.+-]+)(?:;codecs=[^;]+)?;base64,(.+)$/);
    if (!match) {
      res.status(400).json({ error: 'Tipe file harus berupa video atau gambar yang didukung.' });
      return;
    }
    const mime = match[1];
    const base64 = match[3];
    const buffer = Buffer.from(base64, 'base64');
    if (buffer.byteLength > MAX_UPLOAD_BYTES) {
      res.status(413).json({ error: 'Ukuran file melebihi batas maksimum 50 MB.' });
      return;
    }
    const ext = mime.includes('webm')
      ? 'webm'
      : mime.includes('mp4')
      ? 'mp4'
      : mime.includes('png')
      ? 'png'
      : mime.includes('webp')
      ? 'webp'
      : 'jpg';
    const filename = `${kind === 'avatar' ? 'avatar' : 'media'}-${store.uuid()}.${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);
    res.json({ url: `/uploads/${filename}`, sizeBytes: buffer.byteLength, mime });
  });

  // CHUNKED RESUMABLE VIDEO UPLOAD (Init -> Put Chunk -> Complete + FFprobe/FFmpeg verification)
  app.post('/api/upload-chunked/init', requireAuth, (req: AuthedRequest, res) => {
    cleanupExpiredUploadTmp();
    if (!checkRateLimit(`upload-chunked-init:${req.user!.id}`, 60, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak unggahan. Coba lagi sebentar.' });
      return;
    }

    const body = req.body || {};
    const totalBytes = Number(body.totalBytes || 0);
    if (!Number.isFinite(totalBytes) || totalBytes <= 0) {
      res.status(400).json({ error: 'Ukuran file video tidak valid atau kosong.' });
      return;
    }
    if (totalBytes > MAX_RAW_VIDEO_BYTES) {
      res.status(413).json({ error: 'Ukuran satu klip video maksimal 250 MB.' });
      return;
    }

    const fileName = String(body.fileName || `video-${Date.now()}.mp4`).slice(0, 180);
    const mimeType = String(body.mimeType || 'video/mp4').split(';')[0].trim().toLowerCase();
    const ext = detectVideoExtension(fileName, mimeType);
    const uploadId = `chk-${store.uuid()}`;
    const tmpPath = path.join(CHUNKED_TMP_DIR, `${uploadId}.${ext}.part`);

    // Pre-create empty file so offset writes work cleanly
    fs.writeFileSync(tmpPath, Buffer.alloc(0));

    chunkedSessions.set(uploadId, {
      uploadId,
      userId: req.user!.id,
      fileName,
      mimeType: mimeType || mimeFromVideoExt(ext),
      ext,
      totalBytes,
      receivedBytes: 0,
      tmpPath,
      createdAt: Date.now(),
    });

    res.json({
      uploadId,
      chunkSizeBytes: 4 * 1024 * 1024,
    });
  });

  app.put('/api/upload-chunked/:uploadId', requireAuth, (req: AuthedRequest, res) => {
    const session = chunkedSessions.get(req.params.uploadId);
    if (!session) {
      res.status(404).json({ error: 'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.' });
      return;
    }
    if (session.userId !== req.user!.id) {
      res.status(403).json({ error: 'Tidak memiliki akses ke sesi unggahan ini.' });
      return;
    }

    const offset = Math.max(0, Number(req.query.offset || 0));
    if (!Number.isFinite(offset) || offset > session.totalBytes) {
      res.status(400).json({ error: 'Offset potongan file tidak valid.' });
      return;
    }

    const writeStream = fs.createWriteStream(session.tmpPath, {
      flags: 'r+',
      start: offset,
    });
    let chunkBytes = 0;
    let aborted = false;

    const failChunk = (status: number, message: string) => {
      if (aborted) return;
      aborted = true;
      req.unpipe(writeStream);
      writeStream.destroy();
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
    };

    req.on('data', (chunk: Buffer) => {
      chunkBytes += chunk.byteLength;
      if (offset + chunkBytes > MAX_RAW_VIDEO_BYTES) {
        failChunk(413, 'Ukuran satu klip video maksimal 250 MB.');
        req.destroy();
      }
    });

    req.on('aborted', () => failChunk(499, 'Potongan unggahan dibatalkan.'));
    req.on('error', () => failChunk(500, 'Gagal membaca potongan video.'));
    writeStream.on('error', () => failChunk(500, 'Gagal menulis potongan video ke penyimpanan sementara.'));

    writeStream.on('finish', () => {
      if (aborted) return;
      session.receivedBytes = Math.max(session.receivedBytes, offset + chunkBytes);
      res.json({
        ok: true,
        offset,
        chunkBytes,
        receivedBytes: session.receivedBytes,
      });
    });

    req.pipe(writeStream);
  });

  app.post('/api/upload-chunked/:uploadId/complete', requireAuth, async (req: AuthedRequest, res) => {
    const session = chunkedSessions.get(req.params.uploadId);
    if (!session) {
      res.status(404).json({ error: 'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.' });
      return;
    }
    if (session.userId !== req.user!.id) {
      res.status(403).json({ error: 'Tidak memiliki akses ke sesi unggahan ini.' });
      return;
    }

    chunkedSessions.delete(session.uploadId);

    try {
      if (!fs.existsSync(session.tmpPath)) {
        res.status(400).json({ error: 'File unggahan sementara tidak ditemukan.' });
        return;
      }
      const stat = fs.statSync(session.tmpPath);
      if (stat.size <= 0) {
        fs.unlinkSync(session.tmpPath);
        res.status(400).json({ error: 'File video kosong atau tidak terbaca.' });
        return;
      }

      const destFilename = `clip-${store.uuid()}.${session.ext}`;
      const destPath = path.join(UPLOAD_DIR, destFilename);
      try {
        fs.renameSync(session.tmpPath, destPath);
      } catch {
        fs.copyFileSync(session.tmpPath, destPath);
        fs.unlinkSync(session.tmpPath);
      }

      req.setTimeout(0);
      res.setTimeout(0);

      const probed = await probeAndEnsurePlayableVideo(
        destPath,
        session.fileName,
        session.mimeType,
        session.ext
      );

      res.json({
        url: probed.finalUrl,
        coverUrl: probed.coverUrl,
        sizeBytes: probed.sizeBytes,
        durationSeconds: probed.durationSeconds,
        width: probed.width,
        height: probed.height,
        mime: probed.mime,
        fileName: probed.fileName,
        transcoded: probed.transcoded,
      });
    } catch (err) {
      try {
        if (fs.existsSync(session.tmpPath)) fs.unlinkSync(session.tmpPath);
      } catch {
        /* ignore */
      }
      res.status(400).json({ error: (err as Error).message || 'File video tidak valid atau gagal diproses.' });
    }
  });

  // STREAMING RAW BINARY VIDEO UPLOAD (Low-RAM for Android multi-clip uploads, max 250 MB per clip)
  app.post('/api/upload-raw', requireAuth, (req: AuthedRequest, res) => {
    if (!checkRateLimit(`upload-raw:${req.user!.id}`, 60, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak unggahan klip. Mohon tunggu sebentar.' });
      return;
    }

    const rawMime = String(req.headers['content-type'] || 'video/mp4').toLowerCase();
    const rawHeaderName = String(req.headers['x-file-name'] || '').trim();
    let headerFileName = rawHeaderName;
    try {
      headerFileName = decodeURIComponent(rawHeaderName);
    } catch {
      headerFileName = rawHeaderName;
    }
    const ext = detectVideoExtension(headerFileName, rawMime);

    const filename = `clip-${store.uuid()}.${ext}`;
    const destPath = path.join(UPLOAD_DIR, filename);
    const writeStream = fs.createWriteStream(destPath);
    let totalBytes = 0;
    let aborted = false;

    const abortUpload = (status: number, message: string) => {
      if (aborted) return;
      aborted = true;
      req.unpipe(writeStream);
      writeStream.destroy();
      try {
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
      } catch {
        /* ignore */
      }
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
    };

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.byteLength;
      if (totalBytes > MAX_RAW_VIDEO_BYTES) {
        abortUpload(413, 'Ukuran satu klip video maksimal 250 MB.');
        req.destroy();
      }
    });

    req.on('aborted', () => {
      abortUpload(499, 'Unggahan klip dibatalkan.');
    });

    req.on('error', () => {
      abortUpload(500, 'Gagal membaca aliran file video.');
    });

    writeStream.on('error', () => {
      abortUpload(500, 'Gagal menyimpan file video sementara.');
    });

    writeStream.on('finish', async () => {
      if (aborted) return;
      if (totalBytes === 0) {
        abortUpload(400, 'File video kosong atau tidak terbaca.');
        return;
      }
      try {
        const probed = await probeAndEnsurePlayableVideo(
          destPath,
          headerFileName || filename,
          rawMime.split(';')[0].trim() || mimeFromVideoExt(ext),
          ext
        );
        res.json({
          url: probed.finalUrl,
          coverUrl: probed.coverUrl,
          sizeBytes: probed.sizeBytes,
          durationSeconds: probed.durationSeconds,
          width: probed.width,
          height: probed.height,
          mime: probed.mime,
          fileName: probed.fileName,
          transcoded: probed.transcoded,
        });
      } catch (err) {
        abortUpload(400, (err as Error).message || 'File video tidak valid.');
      }
    });

    req.pipe(writeStream);
  });

  // STREAMING RAW IMAGE UPLOAD (Photo-to-Video & mixed creative templates, max 25 MB per image)
  app.post('/api/upload-image-raw', requireAuth, (req: AuthedRequest, res) => {
    if (!checkRateLimit(`upload-image:${req.user!.id}`, 60, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak unggahan gambar. Mohon tunggu sebentar.' });
      return;
    }

    const rawMime = String(req.headers['content-type'] || 'image/jpeg').toLowerCase();
    const rawHeaderName = String(req.headers['x-file-name'] || '').trim();
    let headerFileName = rawHeaderName;
    try {
      headerFileName = decodeURIComponent(rawHeaderName);
    } catch {
      headerFileName = rawHeaderName;
    }

    const cleanName = headerFileName.split('?')[0].toLowerCase();
    const ext = cleanName.endsWith('.png') || rawMime.includes('png')
      ? 'png'
      : cleanName.endsWith('.webp') || rawMime.includes('webp')
      ? 'webp'
      : cleanName.endsWith('.gif') || rawMime.includes('gif')
      ? 'gif'
      : 'jpg';

    const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
    const filename = `photo-${store.uuid()}.${ext}`;
    const destPath = path.join(UPLOAD_DIR, filename);
    const writeStream = fs.createWriteStream(destPath);
    let totalBytes = 0;
    let aborted = false;

    const abortImageUpload = (status: number, message: string) => {
      if (aborted) return;
      aborted = true;
      req.unpipe(writeStream);
      writeStream.destroy();
      try {
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
      } catch {
        /* ignore */
      }
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
    };

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.byteLength;
      if (totalBytes > MAX_IMAGE_BYTES) {
        abortImageUpload(413, 'Ukuran satu foto maksimal 25 MB.');
        req.destroy();
      }
    });
    req.on('aborted', () => abortImageUpload(499, 'Unggahan foto dibatalkan.'));
    req.on('error', () => abortImageUpload(500, 'Gagal membaca file foto.'));
    writeStream.on('error', () => abortImageUpload(500, 'Gagal menyimpan file foto sementara.'));
    writeStream.on('finish', async () => {
      if (aborted) return;
      if (totalBytes === 0) {
        abortImageUpload(400, 'File foto kosong atau tidak valid.');
        return;
      }
      try {
        const header = Buffer.alloc(16);
        const fd = fs.openSync(destPath, 'r');
        try {
          fs.readSync(fd, header, 0, 16, 0);
        } finally {
          fs.closeSync(fd);
        }
        const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
        const isPng =
          header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
        const isGif = header.toString('ascii', 0, 3) === 'GIF';
        const isWebp =
          header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP';

        if (!isJpeg && !isPng && !isGif && !isWebp) {
          abortImageUpload(400, 'Format foto tidak didukung. Gunakan JPG, PNG, atau WEBP.');
          return;
        }

        const { stdout } = await execFileAsync('ffprobe', [
          '-v', 'error',
          '-select_streams', 'v:0',
          '-show_entries', 'stream=width,height',
          '-of', 'json',
          destPath,
        ]);
        const parsed = JSON.parse(stdout || '{}');
        const st = Array.isArray(parsed.streams) ? parsed.streams[0] : null;
        const width = Number(st?.width) || 1080;
        const height = Number(st?.height) || 1920;

        res.json({
          url: `/uploads/${filename}`,
          width,
          height,
          sizeBytes: totalBytes,
          mime:
            ext === 'png'
              ? 'image/png'
              : ext === 'webp'
              ? 'image/webp'
              : ext === 'gif'
              ? 'image/gif'
              : 'image/jpeg',
        });
      } catch (err) {
        abortImageUpload(400, (err as Error).message || 'File foto tidak valid.');
      }
    });

    req.pipe(writeStream);
  });

  // ANDROID SHARE TARGET EXPRESS FALLBACK (Handles POST /share-target before SW takes over)
  app.post('/share-target', async (req, res) => {
    cleanupExpiredUploadTmp();
    try {
      const formData = await new Response(req as unknown as BodyInit, {
        headers: req.headers as HeadersInit,
      }).formData();
      const title = String(formData.get('title') || '').slice(0, 120);
      const text = String(formData.get('text') || '').slice(0, 400);
      const videoEntries = formData.getAll('video');
      const savedFiles: { fileName: string; mimeType: string; filePath: string; sizeBytes: number }[] = [];

      for (const entry of videoEntries) {
        if (entry && typeof entry === 'object' && 'arrayBuffer' in entry && entry.size > 0) {
          const buf = Buffer.from(await entry.arrayBuffer());
          if (buf.byteLength <= MAX_RAW_VIDEO_BYTES) {
            const origName = (entry as File).name || `shared-${Date.now()}.mp4`;
            const ext = detectVideoExtension(origName, entry.type);
            const tmpPath = path.join(SHARE_TMP_DIR, `share-${store.uuid()}.${ext}`);
            fs.writeFileSync(tmpPath, buf);
            savedFiles.push({
              fileName: origName,
              mimeType: entry.type || mimeFromVideoExt(ext),
              filePath: tmpPath,
              sizeBytes: buf.byteLength,
            });
          }
        }
      }

      if (savedFiles.length === 0) {
        res.redirect(303, '/?sharedError=empty');
        return;
      }

      const token = `shr-${store.uuid()}`;
      shareTargetCache.set(token, {
        title,
        text,
        files: savedFiles,
        createdAt: Date.now(),
      });
      res.redirect(303, `/?sharedToken=${encodeURIComponent(token)}`);
    } catch {
      res.redirect(303, '/?sharedError=parse');
    }
  });

  app.get('/api/share-target/:token', (req, res) => {
    const entry = shareTargetCache.get(req.params.token);
    if (!entry) {
      res.status(404).json({ error: 'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.' });
      return;
    }
    res.json({
      title: entry.title,
      text: entry.text,
      files: entry.files.map((f, idx) => ({
        index: idx,
        fileName: f.fileName,
        mimeType: f.mimeType,
        sizeBytes: f.sizeBytes,
        downloadUrl: `/api/share-target/${encodeURIComponent(req.params.token)}/file/${idx}`,
      })),
    });
  });

  app.get('/api/share-target/:token/file/:idx', (req, res) => {
    const entry = shareTargetCache.get(req.params.token);
    const idx = Number(req.params.idx);
    if (!entry || !Number.isInteger(idx) || idx < 0 || idx >= entry.files.length) {
      res.status(404).json({ error: 'File bagikan tidak ditemukan.' });
      return;
    }
    const f = entry.files[idx];
    if (!fs.existsSync(f.filePath)) {
      res.status(404).json({ error: 'File bagikan sudah dihapus.' });
      return;
    }
    res.setHeader('Content-Type', f.mimeType || 'video/mp4');
    res.sendFile(f.filePath);
  });

  // MULTI-VIDEO MERGE JOB (2-20 clips, staged per-clip FFmpeg normalization & concatenation)
  app.post('/api/videos/merge', requireAuth, (req: AuthedRequest, res) => {
    if (!checkRateLimit(`merge:${req.user!.id}`, 15, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.' });
      return;
    }

    const body = req.body || {};
    const rawClips = Array.isArray(body.clips) ? body.clips : [];
    if (rawClips.length < 2 || rawClips.length > 20) {
      res.status(400).json({ error: 'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.' });
      return;
    }

    const clips = rawClips.map((c: Record<string, unknown>) => ({
      videoUrl: String(c?.videoUrl || ''),
      trimStart: Math.max(0, Number(c?.trimStart) || 0),
      trimEnd: Math.max(0, Number(c?.trimEnd) || 0),
      keepSource: Boolean(c?.keepSource),
    }));

    const allowedTransitions: MergeTransitionType[] = ['none', 'fade', 'dissolve', 'slide'];
    const rawTrans = String(body.transition || 'none') as MergeTransitionType;
    const transition: MergeTransitionType = allowedTransitions.includes(rawTrans) ? rawTrans : 'none';

    const job = startStagedVideoMergeJob({
      userId: req.user!.id,
      uploadDir: UPLOAD_DIR,
      clips,
      transition,
      cleanupSources: body.cleanupSources !== false,
    });

    res.status(202).json({
      jobId: job.jobId,
      status: job.status,
      stage: job.stage,
      currentClip: job.currentClip,
      totalClips: job.totalClips,
      percent: job.percent,
    });
  });

  app.get('/api/videos/merge/:jobId', requireAuth, (req: AuthedRequest, res) => {
    const job = getMergeJob(req.params.jobId);
    if (!job) {
      res.status(404).json({ error: 'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.' });
      return;
    }
    if (job.userId !== req.user!.id) {
      res.status(403).json({ error: 'Tidak memiliki akses ke tugas penggabungan video ini.' });
      return;
    }
    res.json({
      jobId: job.jobId,
      status: job.status,
      stage: job.stage,
      currentClip: job.currentClip,
      totalClips: job.totalClips,
      percent: job.percent,
      videoUrl: job.videoUrl,
      durationSeconds: job.durationSeconds,
      width: job.width,
      height: job.height,
      error: job.error,
    });
  });

  // CREATIVE STUDIO TEMPLATE RENDER JOB (Mixed Photo-to-Video + Video Clips + Transitions + Slow-Mo + Beauty Filters + Synced Music)
  app.post('/api/videos/render-template', requireAuth, async (req: AuthedRequest, res) => {
    if (!checkRateLimit(`render-template:${req.user!.id}`, 15, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak permintaan render template. Tunggu sebentar.' });
      return;
    }

    const body = req.body || {};
    const rawClips = Array.isArray(body.clips) ? body.clips : [];
    if (rawClips.length < 1 || rawClips.length > 15) {
      res.status(400).json({ error: 'Pilih minimal 1 dan maksimal 15 foto/video untuk template.' });
      return;
    }

    const clips: CreativeTemplateClipInput[] = rawClips.map((c: Record<string, unknown>) => ({
      kind: c?.kind === 'photo' ? 'photo' : 'video',
      mediaUrl: String(c?.mediaUrl || ''),
      trimStart: Math.max(0, Number(c?.trimStart) || 0),
      trimEnd: Math.max(0, Number(c?.trimEnd) || 0),
      photoDurationSeconds: Math.max(0.8, Math.min(10, Number(c?.photoDurationSeconds) || 2.5)),
    }));

    const allowedTransitions: MergeTransitionType[] = ['none', 'fade', 'dissolve', 'slide'];
    const rawTrans = String(body.transition || 'fade') as MergeTransitionType;
    const transition: MergeTransitionType = allowedTransitions.includes(rawTrans) ? rawTrans : 'fade';

    const rawRate = Number(body.playbackRate || 1);
    const playbackRate = rawRate === 0.5 || rawRate === 0.75 ? rawRate : 1;
    const beatIntervalSec = Math.max(0, Math.min(5, Number(body.beatIntervalSec) || 0));

    let musicPath: string | null = null;
    const audioToken = typeof body.audioToken === 'string' ? body.audioToken.trim() : '';
    const soundUrl = typeof body.soundUrl === 'string' ? body.soundUrl.trim() : '';

    if (audioToken) {
      const entry = privateAudioTokens.get(audioToken);
      if (!entry || entry.ownerId !== req.user!.id || !fs.existsSync(entry.filePath)) {
        res.status(403).json({ error: 'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.' });
        return;
      }
      musicPath = entry.filePath;
    } else if (soundUrl) {
      if (soundUrl.startsWith('/uploads/')) {
        const candidate = path.resolve(UPLOAD_DIR, soundUrl.slice('/uploads/'.length));
        if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
          musicPath = candidate;
        }
      } else if (soundUrl.startsWith('/')) {
        const publicRoot = path.resolve(process.cwd(), 'public');
        const candidate = path.resolve(publicRoot, soundUrl.replace(/^\/+/, ''));
        if (candidate.startsWith(publicRoot + path.sep) && fs.existsSync(candidate)) {
          musicPath = candidate;
        }
      } else if (soundUrl.startsWith('https://')) {
        try {
          const remoteAudio = await fetch(soundUrl);
          if (remoteAudio.ok) {
            const buf = Buffer.from(await remoteAudio.arrayBuffer());
            if (buf.byteLength > 0 && buf.byteLength <= MAX_UPLOAD_BYTES) {
              const tmpMusic = path.join(PRIVATE_AUDIO_TMP_DIR, `tpl-a-${store.uuid()}.mp3`);
              fs.writeFileSync(tmpMusic, buf);
              musicPath = tmpMusic;
            }
          }
        } catch {
          /* optional audio download fallback */
        }
      }
    }

    const job = startCreativeTemplateRenderJob({
      userId: req.user!.id,
      uploadDir: UPLOAD_DIR,
      clips,
      transition,
      playbackRate,
      beatIntervalSec,
      filterPreset: typeof body.filterPreset === 'string' ? body.filterPreset : 'none',
      musicPath,
      volumeOriginal: typeof body.volumeOriginal === 'number' ? body.volumeOriginal : 60,
      volumeMusic: typeof body.volumeMusic === 'number' ? body.volumeMusic : 85,
      textOverlay: body.textOverlay || null,
    });

    res.status(202).json({
      jobId: job.jobId,
      status: job.status,
      stage: job.stage,
      currentClip: job.currentClip,
      totalClips: job.totalClips,
      percent: job.percent,
    });
  });

  app.get('/api/videos/render-template/:jobId', requireAuth, (req: AuthedRequest, res) => {
    const job = getCreativeRenderJob(req.params.jobId);
    if (!job) {
      res.status(404).json({ error: 'Tugas render template tidak ditemukan atau sudah kedaluwarsa.' });
      return;
    }
    if (job.userId !== req.user!.id) {
      res.status(403).json({ error: 'Tidak memiliki akses ke tugas render template ini.' });
      return;
    }
    res.json({
      jobId: job.jobId,
      status: job.status,
      stage: job.stage,
      currentClip: job.currentClip,
      totalClips: job.totalClips,
      percent: job.percent,
      videoUrl: job.videoUrl,
      durationSeconds: job.durationSeconds,
      width: job.width,
      height: job.height,
      error: job.error,
    });
  });

  // TRANSCODE CLIENT-RENDERED TEMPLATE VIDEO TO ANDROID-COMPATIBLE 9:16 H.264 + AAC MP4
  app.post('/api/videos/transcode-mp4', requireAuth, (req: AuthedRequest, res) => {
    if (!checkRateLimit(`transcode-mp4:${req.user!.id}`, 20, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak permintaan konversi video. Tunggu sebentar.' });
      return;
    }

    const rawMime = String(req.headers['content-type'] || 'video/webm').toLowerCase();
    const rawExt = rawMime.includes('mp4') ? 'mp4' : 'webm';
    const tmpInPath = path.join(UPLOAD_DIR, `raw-tpl-${store.uuid()}.${rawExt}`);
    const outFilename = `tpl-${store.uuid()}.mp4`;
    const outPath = path.join(UPLOAD_DIR, outFilename);
    const mode = String(req.query.mode || 'url');

    const writeStream = fs.createWriteStream(tmpInPath);
    let totalBytes = 0;
    let aborted = false;

    const cleanupFile = (p: string) => {
      try {
        if (fs.existsSync(p)) fs.unlinkSync(p);
      } catch {
        /* ignore */
      }
    };

    const abortTranscode = (status: number, message: string) => {
      if (aborted) return;
      aborted = true;
      req.unpipe(writeStream);
      writeStream.destroy();
      cleanupFile(tmpInPath);
      cleanupFile(outPath);
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
    };

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.byteLength;
      if (totalBytes > MAX_RAW_VIDEO_BYTES) {
        abortTranscode(413, 'Ukuran video template maksimal 250 MB.');
        req.destroy();
      }
    });

    req.on('aborted', () => abortTranscode(499, 'Konversi video dibatalkan.'));
    req.on('error', () => abortTranscode(500, 'Gagal membaca aliran video template.'));
    writeStream.on('error', () => abortTranscode(500, 'Gagal menyimpan buffer video sementara.'));

    writeStream.on('finish', async () => {
      if (aborted) return;
      if (totalBytes === 0) {
        abortTranscode(400, 'File video kosong.');
        return;
      }

      try {
        req.setTimeout(0);
        res.setTimeout(0);

        const { stdout } = await execFileAsync('ffprobe', [
          '-v',
          'error',
          '-show_format',
          '-show_streams',
          '-of',
          'json',
          tmpInPath,
        ]);
        const info = JSON.parse(stdout || '{}') as {
          streams?: { codec_type?: string; duration?: string }[];
          format?: { duration?: string };
        };
        const streams = info.streams || [];
        const vStream = streams.find((s) => s.codec_type === 'video');
        if (!vStream) {
          abortTranscode(400, 'Stream video tidak valid.');
          return;
        }
        const hasAudio = streams.some((s) => s.codec_type === 'audio');

        const ffArgs = [
          '-y',
          '-fflags',
          '+genpts',
          '-i',
          tmpInPath,
          '-vf',
          'setpts=PTS-STARTPTS,fps=30:round=near,setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1',
          '-video_track_timescale',
          '90000',
          '-c:v',
          'libx264',
          '-profile:v',
          'main',
          '-level',
          '4.1',
          '-preset',
          'fast',
          '-crf',
          '19',
          '-pix_fmt',
          'yuv420p',
          '-vsync',
          'cfr',
          '-r',
          '30',
          '-g',
          '60',
          '-keyint_min',
          '30',
          '-sc_threshold',
          '0',
        ];
        if (hasAudio) {
          ffArgs.push(
            '-af',
            'asetpts=PTS-STARTPTS,aresample=48000:async=1:first_pts=0',
            '-c:a',
            'aac',
            '-ar',
            '48000',
            '-ac',
            '2',
            '-b:a',
            '192k',
            '-shortest'
          );
        } else {
          ffArgs.push('-an');
        }
        ffArgs.push('-movflags', '+faststart', outPath);

        await execFileAsync('ffmpeg', ffArgs, { maxBuffer: 25 * 1024 * 1024 });
        cleanupFile(tmpInPath);

        const { stdout: outProbe } = await execFileAsync('ffprobe', [
          '-v',
          'error',
          '-show_format',
          '-show_streams',
          '-of',
          'json',
          outPath,
        ]);
        const outInfo = JSON.parse(outProbe || '{}') as {
          streams?: { codec_type?: string; width?: number; height?: number; duration?: string }[];
          format?: { duration?: string };
        };
        const outV = (outInfo.streams || []).find((s) => s.codec_type === 'video');
        const durSec = Math.max(
          1,
          Math.round(Number(outV?.duration || outInfo.format?.duration || 5))
        );
        const width = Number(outV?.width) || 1080;
        const height = Number(outV?.height) || 1920;

        if (mode === 'stream') {
          res.setHeader('Content-Type', 'video/mp4');
          res.setHeader('Content-Disposition', `attachment; filename="${outFilename}"`);
          res.sendFile(outPath, () => cleanupFile(outPath));
          return;
        }

        let coverUrl = '';
        try {
          const thumbName = `thumb-${store.uuid()}.jpg`;
          const thumbPath = path.join(UPLOAD_DIR, thumbName);
          await execFileAsync('ffmpeg', [
            '-y',
            '-ss',
            Math.min(0.5, durSec * 0.1).toFixed(2),
            '-i',
            outPath,
            '-vframes',
            '1',
            '-q:v',
            '4',
            '-vf',
            'scale=360:-2',
            thumbPath,
          ]);
          if (fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 0) {
            coverUrl = `/uploads/${thumbName}`;
          }
        } catch {
          /* ignore thumbnail failure */
        }

        const stats = fs.statSync(outPath);
        res.json({
          url: `/uploads/${outFilename}`,
          coverUrl,
          durationSeconds: durSec,
          width,
          height,
          sizeBytes: stats.size,
          mime: 'video/mp4',
        });
      } catch (err) {
        abortTranscode(500, (err as Error).message || 'Gagal mengonversi video template ke MP4.');
      }
    });

    req.pipe(writeStream);
  });

  // PRIVATE PERSONAL AUDIO UPLOAD (Scoped strictly to authenticated user, never published to public library)
  app.post('/api/upload-audio-private', requireAuth, (req: AuthedRequest, res) => {
    cleanupExpiredPrivateAudio();
    if (!checkRateLimit(`upload-audio:${req.user!.id}`, 30, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak unggahan. Coba lagi sebentar.' });
      return;
    }

    const rawMime = String(req.headers['content-type'] || '').toLowerCase();
    const rawExt = String(req.headers['x-audio-ext'] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const allowedAudioExts = ['mp3', 'wav', 'aac', 'm4a', 'ogg', 'opus', 'flac', 'amr', '3ga', 'weba', 'webm'];
    const ext = allowedAudioExts.includes(rawExt)
      ? rawExt
      : rawMime.includes('wav')
      ? 'wav'
      : rawMime.includes('aac')
      ? 'aac'
      : rawMime.includes('mp4') || rawMime.includes('m4a')
      ? 'm4a'
      : rawMime.includes('opus')
      ? 'opus'
      : rawMime.includes('ogg')
      ? 'ogg'
      : rawMime.includes('flac')
      ? 'flac'
      : rawMime.includes('amr') || rawMime.includes('3gpp')
      ? 'amr'
      : rawMime.includes('webm')
      ? 'webm'
      : rawMime.includes('mpeg') || rawMime.includes('mp3')
      ? 'mp3'
      : '';

    if (!ext) {
      res.status(400).json({ error: 'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.' });
      return;
    }

    const audioToken = `paudio-${store.uuid()}`;
    const destPath = path.join(PRIVATE_AUDIO_TMP_DIR, `${audioToken}.${ext}`);
    const writeStream = fs.createWriteStream(destPath);
    let totalBytes = 0;
    let aborted = false;

    const abortAudio = (status: number, message: string) => {
      if (aborted) return;
      aborted = true;
      req.unpipe(writeStream);
      writeStream.destroy();
      try {
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
      } catch {
        /* ignore */
      }
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
    };

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.byteLength;
      if (totalBytes > MAX_UPLOAD_BYTES) {
        abortAudio(413, 'Ukuran file melebihi batas maksimum 50 MB.');
        req.destroy();
      }
    });
    req.on('aborted', () => abortAudio(499, 'Unggahan audio dibatalkan.'));
    req.on('error', () => abortAudio(500, 'Gagal membaca file audio pribadi.'));
    writeStream.on('error', () => abortAudio(500, 'Gagal menyimpan audio pribadi sementara.'));
    writeStream.on('finish', () => {
      if (aborted) return;
      if (totalBytes === 0) {
        abortAudio(400, 'File audio kosong.');
        return;
      }
      privateAudioTokens.set(audioToken, {
        filePath: destPath,
        ownerId: req.user!.id,
        createdAt: Date.now(),
      });
      res.json({ audioToken, sizeBytes: totalBytes });
    });

    req.pipe(writeStream);
  });

  // MIX VIDEO + PERSONAL/BUILT-IN MUSIC TRACK (Frame-accurate trim, offset, and independent dual volume)
  app.post('/api/videos/mix-audio', requireAuth, async (req: AuthedRequest, res) => {
    if (!checkRateLimit(`mix-audio:${req.user!.id}`, 20, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.' });
      return;
    }

    const body = req.body || {};
    const videoUrl = String(body.videoUrl || '');
    if (!videoUrl) {
      res.status(400).json({ error: 'URL video wajib disertakan.' });
      return;
    }

    let videoPath: string | null = null;
    let tempRemoteVideo: string | null = null;
    let tempRemoteMusic: string | null = null;
    let consumedAudioToken: string | null = null;

    const cleanupTemp = () => {
      for (const p of [tempRemoteVideo, tempRemoteMusic]) {
        if (p) {
          try {
            if (fs.existsSync(p)) fs.unlinkSync(p);
          } catch {
            /* ignore */
          }
        }
      }
      if (consumedAudioToken) {
        const entry = privateAudioTokens.get(consumedAudioToken);
        privateAudioTokens.delete(consumedAudioToken);
        if (entry) {
          try {
            if (fs.existsSync(entry.filePath)) fs.unlinkSync(entry.filePath);
          } catch {
            /* ignore */
          }
        }
      }
    };

    try {
      if (videoUrl.startsWith('/uploads/')) {
        const candidate = path.resolve(UPLOAD_DIR, videoUrl.slice('/uploads/'.length));
        if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
          videoPath = candidate;
        }
      } else if (videoUrl.startsWith('/')) {
        const publicRoot = path.resolve(process.cwd(), 'public');
        const candidate = path.resolve(publicRoot, videoUrl.replace(/^\/+/, ''));
        if (candidate.startsWith(publicRoot + path.sep) && fs.existsSync(candidate)) {
          videoPath = candidate;
        }
      } else if (videoUrl.startsWith('https://')) {
        const remoteRes = await fetch(videoUrl);
        if (remoteRes.ok) {
          const buf = Buffer.from(await remoteRes.arrayBuffer());
          if (buf.byteLength > 0 && buf.byteLength <= MAX_RAW_VIDEO_BYTES) {
            tempRemoteVideo = path.join(os.tmpdir(), `jivlaw-mix-v-${store.uuid()}.mp4`);
            fs.writeFileSync(tempRemoteVideo, buf);
            videoPath = tempRemoteVideo;
          }
        }
      }

      if (!videoPath) {
        res.status(404).json({ error: 'File sumber video tidak ditemukan di server.' });
        return;
      }

      let musicPath: string | null = null;
      const audioToken = typeof body.audioToken === 'string' ? body.audioToken.trim() : '';
      const soundUrl = typeof body.soundUrl === 'string' ? body.soundUrl.trim() : '';

      if (audioToken) {
        const entry = privateAudioTokens.get(audioToken);
        if (!entry || entry.ownerId !== req.user!.id || !fs.existsSync(entry.filePath)) {
          res.status(403).json({ error: 'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.' });
          return;
        }
        musicPath = entry.filePath;
        consumedAudioToken = audioToken;
      } else if (soundUrl) {
        if (soundUrl.startsWith('/uploads/')) {
          const candidate = path.resolve(UPLOAD_DIR, soundUrl.slice('/uploads/'.length));
          if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
            musicPath = candidate;
          }
        } else if (soundUrl.startsWith('/')) {
          const publicRoot = path.resolve(process.cwd(), 'public');
          const candidate = path.resolve(publicRoot, soundUrl.replace(/^\/+/, ''));
          if (candidate.startsWith(publicRoot + path.sep) && fs.existsSync(candidate)) {
            musicPath = candidate;
          }
        } else if (soundUrl.startsWith('https://')) {
          const remoteAudio = await fetch(soundUrl);
          if (remoteAudio.ok) {
            const buf = Buffer.from(await remoteAudio.arrayBuffer());
            if (buf.byteLength > 0 && buf.byteLength <= MAX_UPLOAD_BYTES) {
              tempRemoteMusic = path.join(os.tmpdir(), `jivlaw-mix-a-${store.uuid()}.mp4`);
              fs.writeFileSync(tempRemoteMusic, buf);
              musicPath = tempRemoteMusic;
            }
          }
        }
      }

      const outFilename = `mix-${store.uuid()}.mp4`;
      const outPath = path.join(UPLOAD_DIR, outFilename);
      req.setTimeout(0);
      res.setTimeout(0);

      const result = await mixVideoAndAudioTrack({
        videoPath,
        outputPath: outPath,
        musicPath,
        videoTrimStart: Number(body.videoTrimStart || 0),
        videoTrimEnd: Number(body.videoTrimEnd || 0),
        audioTrimStart: Number(body.audioTrimStart || 0),
        audioTrimEnd: Number(body.audioTrimEnd || 0),
        audioOffsetSeconds: Number(body.audioOffsetSeconds || 0),
        volumeOriginal: typeof body.volumeOriginal === 'number' ? body.volumeOriginal : 100,
        volumeMusic: typeof body.volumeMusic === 'number' ? body.volumeMusic : 70,
        playbackRate: Number(body.playbackRate || 1),
      });

      cleanupTemp();
      res.json({
        videoUrl: `/uploads/${outFilename}`,
        durationSeconds: result.durationSeconds,
        width: result.width,
        height: result.height,
      });
    } catch (err) {
      cleanupTemp();
      res.status(500).json({ error: `Gagal menggabungkan musik & video: ${(err as Error).message}` });
    }
  });

  // DIRECT EXPORT TO PHONE FROM EDITOR (Renders 1080x1920 9:16 Full-Screen MP4 with Mixed Audio + Filter + Text)
  app.post('/api/videos/export-edit', requireAuth, async (req: AuthedRequest, res) => {
    if (!checkRateLimit(`export-edit:${req.user!.id}`, 20, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak permintaan ekspor video. Tunggu sebentar.' });
      return;
    }

    const body = req.body || {};
    const videoUrl = String(body.videoUrl || '');
    if (!videoUrl) {
      res.status(400).json({ error: 'URL video wajib disertakan.' });
      return;
    }

    let videoPath: string | null = null;
    let tempRemoteVideo: string | null = null;
    let tempRemoteMusic: string | null = null;
    const outPath = path.join(os.tmpdir(), `jivlaw-edit-${store.uuid()}.mp4`);

    const cleanupExportTemp = () => {
      for (const p of [tempRemoteVideo, tempRemoteMusic, outPath]) {
        if (p) {
          try {
            if (fs.existsSync(p)) fs.unlinkSync(p);
          } catch {
            /* ignore */
          }
        }
      }
    };

    try {
      if (videoUrl.startsWith('/uploads/')) {
        const candidate = path.resolve(UPLOAD_DIR, videoUrl.slice('/uploads/'.length));
        if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
          videoPath = candidate;
        }
      } else if (videoUrl.startsWith('/')) {
        const publicRoot = path.resolve(process.cwd(), 'public');
        const candidate = path.resolve(publicRoot, videoUrl.replace(/^\/+/, ''));
        if (candidate.startsWith(publicRoot + path.sep) && fs.existsSync(candidate)) {
          videoPath = candidate;
        }
      } else if (videoUrl.startsWith('https://')) {
        const remoteRes = await fetch(videoUrl);
        if (remoteRes.ok) {
          const buf = Buffer.from(await remoteRes.arrayBuffer());
          if (buf.byteLength > 0 && buf.byteLength <= MAX_RAW_VIDEO_BYTES) {
            tempRemoteVideo = path.join(os.tmpdir(), `jivlaw-exp-v-${store.uuid()}.mp4`);
            fs.writeFileSync(tempRemoteVideo, buf);
            videoPath = tempRemoteVideo;
          }
        }
      }

      if (!videoPath) {
        res.status(404).json({ error: 'File sumber video tidak ditemukan di server.' });
        return;
      }

      let musicPath: string | null = null;
      const audioToken = typeof body.audioToken === 'string' ? body.audioToken.trim() : '';
      const soundUrl = typeof body.soundUrl === 'string' ? body.soundUrl.trim() : '';

      if (audioToken) {
        const entry = privateAudioTokens.get(audioToken);
        if (!entry || entry.ownerId !== req.user!.id || !fs.existsSync(entry.filePath)) {
          res.status(403).json({ error: 'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.' });
          return;
        }
        musicPath = entry.filePath;
      } else if (soundUrl) {
        if (soundUrl.startsWith('/uploads/')) {
          const candidate = path.resolve(UPLOAD_DIR, soundUrl.slice('/uploads/'.length));
          if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
            musicPath = candidate;
          }
        } else if (soundUrl.startsWith('/')) {
          const publicRoot = path.resolve(process.cwd(), 'public');
          const candidate = path.resolve(publicRoot, soundUrl.replace(/^\/+/, ''));
          if (candidate.startsWith(publicRoot + path.sep) && fs.existsSync(candidate)) {
            musicPath = candidate;
          }
        } else if (soundUrl.startsWith('https://')) {
          const remoteAudio = await fetch(soundUrl);
          if (remoteAudio.ok) {
            const buf = Buffer.from(await remoteAudio.arrayBuffer());
            if (buf.byteLength > 0 && buf.byteLength <= MAX_UPLOAD_BYTES) {
              tempRemoteMusic = path.join(os.tmpdir(), `jivlaw-exp-a-${store.uuid()}.mp4`);
              fs.writeFileSync(tempRemoteMusic, buf);
              musicPath = tempRemoteMusic;
            }
          }
        }
      }

      req.setTimeout(0);
      res.setTimeout(0);

      await mixVideoAndAudioTrack({
        videoPath,
        outputPath: outPath,
        musicPath,
        videoTrimStart: Number(body.videoTrimStart || 0),
        videoTrimEnd: Number(body.videoTrimEnd || 0),
        audioTrimStart: Number(body.audioTrimStart || 0),
        audioTrimEnd: Number(body.audioTrimEnd || 0),
        audioOffsetSeconds: Number(body.audioOffsetSeconds || 0),
        volumeOriginal: typeof body.volumeOriginal === 'number' ? body.volumeOriginal : 100,
        volumeMusic: typeof body.volumeMusic === 'number' ? body.volumeMusic : 70,
        filterPreset: typeof body.filterPreset === 'string' ? body.filterPreset : 'none',
        playbackRate: Number(body.playbackRate || 1),
        textOverlay: body.textOverlay || null,
      });

      const downloadName = `jivlaw-edit-${Date.now()}.mp4`;
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
      res.sendFile(outPath, () => {
        cleanupExportTemp();
      });
    } catch (err) {
      cleanupExportTemp();
      res.status(500).json({ error: `Gagal mengekspor video: ${(err as Error).message}` });
    }
  });

  const inFlightUploadIds = new Set<string>();
  const DEFAULT_COVER_PLACEHOLDER = '/src/assets/images/video_aurora_dance_1794529697917.jpg';

  async function ensureRealLocalThumbnail(
    localVideoPath: string | undefined,
    currentCoverUrl: string
  ): Promise<string> {
    const cleanCover = currentCoverUrl.trim();
    if (cleanCover && cleanCover !== DEFAULT_COVER_PLACEHOLDER && !cleanCover.startsWith('blob:')) {
      return cleanCover;
    }
    if (!localVideoPath || !fs.existsSync(localVideoPath)) {
      return cleanCover || DEFAULT_COVER_PLACEHOLDER;
    }
    try {
      const thumbFilename = `thumb-${store.uuid()}.jpg`;
      const thumbPath = path.join(UPLOAD_DIR, thumbFilename);
      await execFileAsync('ffmpeg', [
        '-y',
        '-ss',
        '0.20',
        '-i',
        localVideoPath,
        '-vframes',
        '1',
        '-q:v',
        '4',
        '-vf',
        'scale=360:-2',
        thumbPath,
      ]);
      if (fs.existsSync(thumbPath) && fs.statSync(thumbPath).size > 0) {
        return `/uploads/${thumbFilename}`;
      }
    } catch {
      /* fallback ke cover yang ada jika ekstraksi frame gagal */
    }
    return cleanCover || DEFAULT_COVER_PLACEHOLDER;
  }

  // VIDEO FEED & POSTS
  app.get('/api/posts', async (req: AuthedRequest, res) => {
    await hydratePostsFromSupabase();

    const tab = String(req.query.tab || 'foryou');
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(20, Math.max(1, Number(req.query.limit || 10)));
    const viewerId = req.user?.id || null;
    const blocked = req.user?.blockedUsers || [];
    const state = store.getState();
    const notInterestedIds = viewerId ? state.notInterestedPosts?.[viewerId] || [] : [];
    const dislikedTags = viewerId ? new Set(state.notInterestedTags?.[viewerId] || []) : new Set<string>();

    const seenIds = new Set<string>();
    let list = state.posts.filter((p) => {
      if (!p?.id || seenIds.has(p.id)) return false;
      seenIds.add(p.id);
      if (blocked.includes(p.authorId)) return false;
      if (notInterestedIds.includes(p.id)) return false;
      if (p.status !== 'published') return false;
      if (p.moderationStatus === 'hidden_temp' || p.moderationStatus === 'deleted_perm') return false;
      if (p.audience === 'private' && p.authorId !== viewerId) return false;
      return true;
    });

    if (tab === 'following') {
      if (!req.user) {
        list = [];
      } else {
        list = list.filter((p) => req.user!.following.includes(p.authorId) || p.authorId === req.user!.id);
      }
    }

    list = [...list].sort((a, b) => {
      if (tab === 'foryou' && dislikedTags.size > 0) {
        const penaltyA =
          (dislikedTags.has(a.category.toLowerCase()) ? 1 : 0) +
          a.hashtags.filter((h) => dislikedTags.has(h.toLowerCase())).length;
        const penaltyB =
          (dislikedTags.has(b.category.toLowerCase()) ? 1 : 0) +
          b.hashtags.filter((h) => dislikedTags.has(h.toLowerCase())).length;
        if (penaltyA !== penaltyB) return penaltyA - penaltyB;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

    const total = list.length;
    const start = (page - 1) * limit;
    const slice = list.slice(start, start + limit);
    const neededOwnerIds = Array.from(
      new Set(
        slice.flatMap((p) => {
          const soundOwner = store.resolveSoundOwnerUser(p);
          return [p.authorId, p.soundOwnerId, soundOwner?.id, soundOwner?.supabaseUserId];
        })
      )
    );
    await refreshProfilesFromSupabase(neededOwnerIds);
    const paged = slice.map((p) => store.toPublicPost(p, viewerId));

    res.json({
      posts: paged,
      total,
      hasMore: start + limit < total,
      sounds: state.sounds.map((s) => store.toPublicSound(s, viewerId)),
    });
  });

  function isPostOwner(
    post: { authorId: string },
    user?: { id: string; supabaseUserId?: string } | null
  ): boolean {
    if (!user) return false;
    if (post.authorId === user.id) return true;
    if (user.supabaseUserId && post.authorId === user.supabaseUserId) return true;
    return false;
  }

  app.get('/api/sounds', async (req: AuthedRequest, res) => {
    await hydratePostsFromSupabase();
    const state = store.getState();
    const viewerId = req.user?.id || null;
    const ownerIds = state.sounds.map((s) => store.resolveSoundOwnerUser(s)?.id || s.ownerId);
    await refreshProfilesFromSupabase(ownerIds);
    res.json({
      sounds: state.sounds.map((s) => store.toPublicSound(s, viewerId)),
    });
  });

  app.get('/api/sounds/:soundKey', async (req: AuthedRequest, res) => {
    await hydratePostsFromSupabase();

    const rawKey = decodeURIComponent(String(req.params.soundKey || '')).trim();
    if (!rawKey) {
      res.status(400).json({ error: 'ID audio tidak valid.' });
      return;
    }

    const state = store.getState();
    const viewerId = req.user?.id || null;
    const blocked = req.user?.blockedUsers || [];

    const catalogSound = state.sounds.find((s) => s.id === rawKey);
    const targetPostId = rawKey.startsWith('post:') ? rawKey.slice(5) : rawKey;
    const sourcePost =
      state.posts.find((p) => p.id === targetPostId) ||
      state.posts.find((p) => p.soundId === rawKey) ||
      null;

    if (!catalogSound && !sourcePost) {
      res.status(404).json({ error: 'Audio tidak ditemukan.' });
      return;
    }

    let resolvedOwnerUser = catalogSound
      ? store.resolveSoundOwnerUser({
          soundId: catalogSound.id,
          soundOwnerId: catalogSound.ownerId,
          userId: catalogSound.userId,
          artist: catalogSound.artist,
        })
      : store.resolveSoundOwnerUser(sourcePost!);

    const explicitLookupOwnerId =
      catalogSound?.ownerId || catalogSound?.userId || sourcePost?.soundOwnerId;
    if (!resolvedOwnerUser && explicitLookupOwnerId) {
      resolvedOwnerUser = await fetchProfileFromSupabaseByHandleOrId(explicitLookupOwnerId);
    }

    if (resolvedOwnerUser) {
      await refreshProfilesFromSupabase(
        [resolvedOwnerUser.id, resolvedOwnerUser.supabaseUserId],
        true
      );
    } else if (sourcePost?.authorId) {
      await refreshProfilesFromSupabase([sourcePost.authorId], true);
    }

    const canonicalSoundId = catalogSound
      ? catalogSound.id
      : sourcePost?.soundId || `post:${sourcePost!.id}`;

    const matchingRawPosts = state.posts.filter((p) => {
      if (!p?.id) return false;
      if (blocked.includes(p.authorId)) return false;
      if (p.status !== 'published') return false;
      if (p.moderationStatus === 'hidden_temp' || p.moderationStatus === 'deleted_perm') return false;
      if (p.audience === 'private' && !isPostOwner(p, req.user)) return false;
      if (catalogSound) {
        return p.soundId === catalogSound.id;
      }
      if (p.soundId && (p.soundId === rawKey || p.soundId === canonicalSoundId)) {
        return true;
      }
      if (sourcePost && p.id === sourcePost.id) return true;
      if (
        sourcePost &&
        !p.soundId &&
        p.authorId === sourcePost.authorId &&
        p.soundTitle === sourcePost.soundTitle
      ) {
        return true;
      }
      return false;
    });

    const seenPostIds = new Set<string>();
    const dedupedPosts = matchingRawPosts
      .filter((p) => {
        if (seenPostIds.has(p.id)) return false;
        seenPostIds.add(p.id);
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    await refreshProfilesFromSupabase(
      dedupedPosts.flatMap((p) => [p.authorId, p.soundOwnerId])
    );

    const isOriginalPostAudio =
      !catalogSound &&
      sourcePost &&
      !sourcePost.soundId &&
      (!sourcePost.soundOwnerId || sourcePost.soundOwnerId === sourcePost.authorId);

    const ownerSummary = store.toAudioOwnerSummary(
      resolvedOwnerUser ||
        (isOriginalPostAudio && sourcePost ? store.findUserByAnyId(sourcePost.authorId) : undefined),
      catalogSound?.ownerId || catalogSound?.userId || sourcePost?.soundOwnerId || sourcePost?.authorId || rawKey,
      catalogSound?.artist || sourcePost?.soundTitle,
      viewerId,
      {
        ownerId: catalogSound?.ownerId || sourcePost?.soundOwnerId,
        userId: catalogSound?.userId,
        avatarUrl: catalogSound?.coverUrl,
        sourceType: catalogSound?.sourceType,
        sourceLabel: catalogSound?.sourceLabel,
        sourceUrl: catalogSound?.sourceUrl,
      }
    );

    const soundResponse = catalogSound
      ? {
          ...store.toPublicSound(catalogSound, viewerId),
          isOriginal: false,
          allowSoundReuse: true,
        }
      : {
          id: canonicalSoundId,
          title: sourcePost!.soundTitle || `Suara Asli — ${ownerSummary.displayName}`,
          artist: ownerSummary.displayName,
          ownerId: ownerSummary.id,
          owner: ownerSummary,
          audioUrl: sourcePost!.audioMix?.soundUrl || sourcePost!.videoUrl,
          coverUrl: ownerSummary.avatarUrl || sourcePost!.coverUrl,
          durationSeconds: Math.max(
            1,
            Math.round(Number(sourcePost!.videoDurationSeconds || sourcePost!.trimEnd || 15))
          ),
          usesCount: Math.max(1, dedupedPosts.length),
          isOriginal: true,
          allowSoundReuse: sourcePost!.allowSoundReuse !== false,
          sourcePostId: sourcePost!.id,
        };

    res.json({
      sound: soundResponse,
      posts: dedupedPosts.map((p) => store.toPublicPost(p, viewerId)),
    });
  });

  app.get('/api/posts/:id', async (req: AuthedRequest, res) => {
    let post = store.getState().posts.find((p) => p.id === req.params.id);
    if (!post) {
      await hydratePostsFromSupabase(true);
      post = store.getState().posts.find((p) => p.id === req.params.id);
    }
    if (!post || post.moderationStatus === 'deleted_perm') {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    const viewerId = req.user?.id || null;
    if (post.moderationStatus === 'hidden_temp' && !isPostOwner(post, req.user)) {
      res.status(403).json({ error: 'Video ini sedang disembunyikan sementara untuk peninjauan keamanan.' });
      return;
    }
    if (post.audience === 'private' && !isPostOwner(post, req.user)) {
      res.status(403).json({ error: 'Video ini bersifat privat.' });
      return;
    }
    const soundOwner = store.resolveSoundOwnerUser(post);
    await refreshProfilesFromSupabase([
      post.authorId,
      post.soundOwnerId,
      soundOwner?.id,
      soundOwner?.supabaseUserId,
    ]);
    res.json({ post: store.toPublicPost(post, viewerId) });
  });

  app.post('/api/posts', requireAuth, async (req: AuthedRequest, res) => {
    if (!checkRateLimit(`post:${req.user!.id}`, 15, 60_000)) {
      res.status(429).json({ error: 'Terlalu cepat memposting. Mohon tunggu sebentar.' });
      return;
    }
    const body = req.body || {};
    const clientUploadId =
      typeof body.clientUploadId === 'string' && body.clientUploadId.trim()
        ? body.clientUploadId.trim().slice(0, 120)
        : undefined;
    const uploadLockKey = clientUploadId ? `${req.user!.id}:${clientUploadId}` : '';

    // Idempotensi: cegah duplikasi video jika tombol kirim ditekan ganda atau dicoba ulang
    if (clientUploadId) {
      const existingPost = store
        .getState()
        .posts.find((p) => p.authorId === req.user!.id && p.clientUploadId === clientUploadId);
      if (existingPost) {
        const sbCfg = getServerSupabaseConfig();
        res.status(200).json({
          post: store.toPublicPost(existingPost, req.user!.id),
          deduplicated: true,
          supabaseStorageSynced: Boolean(existingPost.storagePath || !sbCfg.hasServiceRole),
          supabaseDbSynced: sbCfg.hasServiceRole,
        });
        return;
      }
      if (inFlightUploadIds.has(uploadLockKey)) {
        res.status(409).json({
          error: 'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.',
        });
        return;
      }
      inFlightUploadIds.add(uploadLockKey);
    }

    const sbCfg = getServerSupabaseConfig();
    const serverUploadedPaths: string[] = [];

    try {
      const rawVideoUrl = String(body.videoUrl || '').trim();
      if (!rawVideoUrl) {
        res.status(400).json({ error: 'Video wajib dipilih atau direkam sebelum memposting.' });
        return;
      }

      const verification = await resolveAndVerifyPostVideoUrl(rawVideoUrl);
      if (!verification.ok) {
        res.status(400).json({ error: verification.error || 'File video tidak ditemukan atau tidak valid.' });
        return;
      }

      let finalVideoUrl = rawVideoUrl;
      let finalCoverUrl = await ensureRealLocalThumbnail(
        verification.localPath,
        String(body.coverUrl || '').trim()
      );
      let storagePath =
        (typeof body.storagePath === 'string' && body.storagePath.trim()) ||
        extractSupabaseStoragePath(finalVideoUrl, 'videos') ||
        undefined;
      let coverStoragePath =
        (typeof body.coverStoragePath === 'string' && body.coverStoragePath.trim()) ||
        extractSupabaseStoragePath(finalCoverUrl, 'videos') ||
        undefined;

      const safeSourceVideoUrl =
        body.sourceVideoUrl && !String(body.sourceVideoUrl).startsWith('blob:')
          ? String(body.sourceVideoUrl)
          : undefined;

      let detectedSizeBytes = Number(body.videoSizeBytes || 0);
      let detectedDurationSeconds = Number(body.videoDurationSeconds || 0);
      let detectedMimeType = String(body.videoMimeType || 'video/mp4');
      const videoFileName = String(
        body.videoFileName || path.basename(rawVideoUrl.split('?')[0]) || 'video.mp4'
      ).slice(0, 180);

      if (verification.localPath && fs.existsSync(verification.localPath)) {
        try {
          if (!detectedSizeBytes) {
            detectedSizeBytes = fs.statSync(verification.localPath).size;
          }
          if (!detectedDurationSeconds) {
            const { stdout } = await execFileAsync('ffprobe', [
              '-v',
              'error',
              '-show_entries',
              'format=duration',
              '-of',
              'default=noprint_wrappers=1:nokey=1',
              verification.localPath,
            ]);
            const parsedDur = Number(stdout.trim());
            if (Number.isFinite(parsedDur) && parsedDur > 0) {
              detectedDurationSeconds = Math.round(parsedDur * 10) / 10;
            }
          }
        } catch {
          /* non-fatal metadata probe */
        }
      }

      let localCoverPath: string | null = null;
      if (finalCoverUrl.startsWith('/uploads/')) {
        const candidateCover = path.resolve(UPLOAD_DIR, finalCoverUrl.slice('/uploads/'.length));
        if (candidateCover.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidateCover)) {
          localCoverPath = candidateCover;
        }
      }

      // Langkah 2 wajib (ketika Supabase Storage Service Role tersedia di server):
      // Unggah file video asli & thumbnail ke bucket 'videos' dan pastikan upload berhasil sebelum simpan DB
      if (sbCfg.hasServiceRole && finalVideoUrl.startsWith('/uploads/') && verification.localPath) {
        const ext = detectVideoExtension(videoFileName, detectedMimeType);
        const cloudUpload = await uploadLocalMediaToSupabaseStorage(sbCfg, {
          ownerId: req.user!.supabaseUserId || req.user!.id,
          localVideoPath: verification.localPath,
          mimeType: detectedMimeType || mimeFromVideoExt(ext),
          ext,
          localCoverPath,
          bucketName: 'videos',
        });

        if (!cloudUpload.ok || !cloudUpload.videoUrl) {
          res.status(502).json({
            error:
              cloudUpload.error ||
              'Gagal mengunggah file video ke Supabase Storage. Video belum diposting.',
          });
          return;
        }

        if (cloudUpload.storagePath) serverUploadedPaths.push(cloudUpload.storagePath);
        if (cloudUpload.coverStoragePath) serverUploadedPaths.push(cloudUpload.coverStoragePath);

        const cloudCheck = await resolveAndVerifyPostVideoUrl(cloudUpload.videoUrl);
        if (!cloudCheck.ok) {
          await deleteSupabaseStorageObjects(sbCfg, serverUploadedPaths, 'videos');
          res.status(502).json({
            error:
              cloudCheck.error ||
              'File video di Supabase Storage gagal diverifikasi. Video dibatalkan.',
          });
          return;
        }

        finalVideoUrl = cloudUpload.videoUrl;
        storagePath = cloudUpload.storagePath;
        if (cloudUpload.coverUrl) {
          finalCoverUrl = cloudUpload.coverUrl;
          coverStoragePath = cloudUpload.coverStoragePath;
        }
      }

      const hashtags: string[] = Array.isArray(body.hashtags)
        ? body.hashtags.map((h: string) => (h.startsWith('#') ? h : `#${h}`)).slice(0, 12)
        : String(body.caption || '').match(/#[a-zA-Z0-9_]+/g) || ['#JivLaw'];

      const resolvedSoundId = body.soundId ? String(body.soundId) : undefined;
      const explicitSoundOwnerId =
        typeof body.soundOwnerId === 'string' && body.soundOwnerId.trim()
          ? body.soundOwnerId.trim()
          : undefined;
      const catalogSoundForPost = resolvedSoundId
        ? store.getState().sounds.find((s) => s.id === resolvedSoundId)
        : undefined;
      const derivedSoundOwner = store.resolveSoundOwnerUser({
        soundId: resolvedSoundId,
        soundOwnerId: explicitSoundOwnerId,
        authorId: req.user!.id,
      });

      const newPost = {
        id: store.uuid(),
        authorId: req.user!.id,
        videoUrl: finalVideoUrl,
        sourceVideoUrl: safeSourceVideoUrl,
        storagePath,
        coverStoragePath,
        coverUrl: finalCoverUrl || DEFAULT_COVER_PLACEHOLDER,
        caption: String(body.caption || '').slice(0, 500),
        hashtags,
        category: String(body.category || 'Hiburan'),
        soundId: resolvedSoundId,
        soundTitle: String(body.soundTitle || `Suara Asli — ${req.user!.displayName}`),
        soundOwnerId:
          derivedSoundOwner?.id ||
          explicitSoundOwnerId ||
          catalogSoundForPost?.ownerId ||
          catalogSoundForPost?.userId ||
          (resolvedSoundId ? undefined : req.user!.id),
        audioMix: body.audioMix || null,
        audience: body.audience === 'private' ? ('private' as const) : ('public' as const),
        status: body.status === 'draft' ? ('draft' as const) : ('published' as const),
        allowComments: body.allowComments !== false,
        allowDuet: body.allowDuet !== false,
        allowStitch: body.allowStitch !== undefined ? Boolean(body.allowStitch) : body.allowDuet !== false,
        allowDownload: body.allowDownload !== false,
        allowSoundReuse: body.allowSoundReuse !== false,
        allowAdAttribution: Boolean(body.allowAdAttribution),
        filterPreset: String(body.filterPreset || 'none'),
        textOverlay: body.textOverlay || null,
        trimStart: Number(body.trimStart || 0),
        trimEnd: Number(body.trimEnd || 0),
        videoFileName,
        videoSizeBytes: detectedSizeBytes,
        videoDurationSeconds: detectedDurationSeconds || Number(body.trimEnd || 0),
        videoMimeType: detectedMimeType,
        clientUploadId,
        viewsCount: 0,
        likes: [],
        saves: [],
        sharesCount: 0,
        createdAt: new Date().toISOString(),
      };

      // Langkah 4: Simpan metadata & storage_path ke database Supabase (dengan rollback file jika gagal)
      if (sbCfg.hasServiceRole) {
        const supaDbRes = await upsertPostToSupabaseDb(sbCfg, newPost, req.user!);
        if (!supaDbRes.ok) {
          await deleteSupabaseStorageObjects(sbCfg, serverUploadedPaths, 'videos');
          res.status(502).json({
            error:
              supaDbRes.error ||
              'Gagal menyimpan metadata video ke database Supabase. File unggahan dibatalkan.',
          });
          return;
        }
      }

      try {
        store.getState().posts.unshift(newPost);
        store.persist();
      } catch (persistErr) {
        if (sbCfg.hasServiceRole) {
          await deleteSupabaseStorageObjects(sbCfg, serverUploadedPaths, 'videos');
        }
        res.status(500).json({
          error: `Gagal menyimpan data video ke penyimpanan permanen: ${(persistErr as Error).message}`,
        });
        return;
      }

      void evaluateContentRisk({
        targetType: 'post',
        targetId: newPost.id,
        author: req.user!,
        text: `${newPost.caption} ${(newPost.hashtags || []).join(' ')} ${newPost.soundTitle}`,
      });

      res.status(201).json({
        post: store.toPublicPost(newPost, req.user!.id),
        supabaseStorageSynced: Boolean(storagePath || !sbCfg.hasServiceRole),
        supabaseDbSynced: sbCfg.hasServiceRole,
      });
    } finally {
      if (uploadLockKey) {
        inFlightUploadIds.delete(uploadLockKey);
      }
    }
  });

  app.patch('/api/posts/:id', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    if (!isPostOwner(post, req.user)) {
      res.status(403).json({ error: 'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.' });
      return;
    }

    const body = req.body || {};
    if (typeof body.caption === 'string') {
      post.caption = body.caption.slice(0, 500);
    }
    if (Array.isArray(body.hashtags)) {
      post.hashtags = body.hashtags
        .map((h: unknown) => String(h || '').trim())
        .filter(Boolean)
        .map((h: string) => (h.startsWith('#') ? h : `#${h}`))
        .slice(0, 12);
    }
    if (typeof body.category === 'string' && body.category.trim()) {
      post.category = body.category.trim().slice(0, 50);
    }
    if (body.audience === 'public' || body.audience === 'private') {
      post.audience = body.audience;
    }
    if (body.status === 'published' || body.status === 'draft') {
      post.status = body.status;
    }
    if (typeof body.allowComments === 'boolean') post.allowComments = body.allowComments;
    if (typeof body.allowDuet === 'boolean') post.allowDuet = body.allowDuet;
    if (typeof body.allowStitch === 'boolean') post.allowStitch = body.allowStitch;
    if (typeof body.allowDownload === 'boolean') post.allowDownload = body.allowDownload;
    if (typeof body.allowSoundReuse === 'boolean') post.allowSoundReuse = body.allowSoundReuse;
    if (typeof body.allowAdAttribution === 'boolean') post.allowAdAttribution = body.allowAdAttribution;
    if (typeof body.filterPreset === 'string') post.filterPreset = body.filterPreset;
    if (body.textOverlay !== undefined) post.textOverlay = body.textOverlay || null;
    if (typeof body.trimStart === 'number' && Number.isFinite(body.trimStart)) {
      post.trimStart = Math.max(0, body.trimStart);
    }
    if (typeof body.trimEnd === 'number' && Number.isFinite(body.trimEnd)) {
      post.trimEnd = Math.max(0, body.trimEnd);
    }
    if (typeof body.videoUrl === 'string' && body.videoUrl.trim()) {
      post.videoUrl = body.videoUrl.trim();
    }
    if (typeof body.storagePath === 'string' && body.storagePath.trim()) {
      post.storagePath = body.storagePath.trim();
    }
    if (typeof body.sourceVideoUrl === 'string' && body.sourceVideoUrl.trim()) {
      post.sourceVideoUrl = body.sourceVideoUrl.trim();
    }
    if (typeof body.soundId === 'string' || body.soundId === null) {
      post.soundId = body.soundId || undefined;
      const catalogSound = post.soundId
        ? state.sounds.find((s) => s.id === post.soundId)
        : undefined;
      const derivedOwner = store.resolveSoundOwnerUser({
        soundId: post.soundId,
        soundOwnerId: typeof body.soundOwnerId === 'string' ? body.soundOwnerId : undefined,
        authorId: post.authorId,
      });
      post.soundOwnerId =
        derivedOwner?.id ||
        (typeof body.soundOwnerId === 'string' && body.soundOwnerId.trim()
          ? body.soundOwnerId.trim()
          : undefined) ||
        catalogSound?.ownerId ||
        catalogSound?.userId ||
        (post.soundId ? undefined : post.authorId);
    }
    if (typeof body.soundOwnerId === 'string' && body.soundOwnerId.trim()) {
      post.soundOwnerId = body.soundOwnerId.trim();
    }
    if (typeof body.soundTitle === 'string' && body.soundTitle.trim()) {
      post.soundTitle = body.soundTitle.trim().slice(0, 120);
    }
    if (body.audioMix !== undefined) {
      post.audioMix = body.audioMix || null;
    }

    store.persist();

    const sbCfg = getServerSupabaseConfig();
    if (sbCfg.hasServiceRole) {
      void upsertPostToSupabaseDb(sbCfg, post, req.user!).catch(() => undefined);
    }

    res.json({ post: store.toPublicPost(post, req.user!.id) });
  });

  app.delete('/api/posts/:id', requireAuth, async (req: AuthedRequest, res) => {
    const state = store.getState();
    const idx = state.posts.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    const targetPost = state.posts[idx];
    if (!isPostOwner(targetPost, req.user) && !isAdminUser(req.user)) {
      res.status(403).json({ error: 'Hanya pemilik video atau admin yang dapat menghapus video ini.' });
      return;
    }

    const deletedVideoUrl = targetPost.videoUrl;
    const deletedCoverUrl = targetPost.coverUrl;
    const deletedStoragePath =
      targetPost.storagePath || extractSupabaseStoragePath(deletedVideoUrl, 'videos');
    const deletedCoverStoragePath =
      targetPost.coverStoragePath || extractSupabaseStoragePath(deletedCoverUrl, 'videos');
    const postId = targetPost.id;

    state.posts.splice(idx, 1);
    state.comments = state.comments.filter((c) => c.postId !== postId);
    if (Array.isArray(state.collections)) {
      for (const col of state.collections) {
        col.postIds = col.postIds.filter((pid) => pid !== postId);
      }
    }
    store.persist();

    // Hapus file lokal di /uploads/ jika tidak dipakai oleh postingan lain
    for (const localRelUrl of [deletedVideoUrl, deletedCoverUrl]) {
      if (localRelUrl && localRelUrl.startsWith('/uploads/')) {
        const stillUsed = state.posts.some(
          (p) => p.videoUrl === localRelUrl || p.coverUrl === localRelUrl
        );
        if (!stillUsed) {
          const candidate = path.resolve(UPLOAD_DIR, localRelUrl.slice('/uploads/'.length));
          if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
            try {
              fs.unlinkSync(candidate);
            } catch {
              /* ignore local unlink failure */
            }
          }
        }
      }
    }

    // Hapus data postingan & file penyimpanan di Supabase jika dikonfigurasi
    const sbCfg = getServerSupabaseConfig();
    if (sbCfg.hasServiceRole) {
      await deletePostFromSupabaseDb(sbCfg, postId, {
        videoUrl: deletedVideoUrl,
        coverUrl: deletedCoverUrl,
        storagePath: deletedStoragePath,
        coverStoragePath: deletedCoverStoragePath,
      });
    }

    res.json({
      ok: true,
      deletedId: postId,
      deletedVideoUrl,
      deletedStoragePath: deletedStoragePath || undefined,
    });
  });

  app.get('/api/posts/:id/download', async (req: AuthedRequest, res) => {
    let state = store.getState();
    let post = state.posts.find((p) => p.id === req.params.id);
    if (!post) {
      await hydratePostsFromSupabase();
      state = store.getState();
      post = state.posts.find((p) => p.id === req.params.id);
    }
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    if (post.audience === 'private' && post.authorId !== req.user?.id) {
      res.status(403).json({ error: 'Video privat tidak dapat diunduh.' });
      return;
    }
    if (post.allowDownload === false) {
      res.status(403).json({ error: 'Kreator menonaktifkan unduhan untuk video ini.' });
      return;
    }

    const owner = store.findUserByAnyId(post.authorId) || state.users.find((u) => u.id === post.authorId);
    const ownerUsername = (owner?.username || '').replace(/^@+/, '').trim();
    if (!ownerUsername) {
      res.status(400).json({ error: 'Identitas pemilik video tidak ditemukan.' });
      return;
    }

    let sourcePath: string | null = null;
    let tempRemoteSource: string | null = null;
    if (post.videoUrl.startsWith('/uploads/')) {
      const candidate = path.resolve(UPLOAD_DIR, post.videoUrl.slice('/uploads/'.length));
      if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
        sourcePath = candidate;
      }
    } else if (post.videoUrl.startsWith('/')) {
      const publicRoot = path.resolve(process.cwd(), 'public');
      const candidate = path.resolve(publicRoot, post.videoUrl.replace(/^\/+/, ''));
      if (candidate.startsWith(publicRoot + path.sep) && fs.existsSync(candidate)) {
        sourcePath = candidate;
      }
    } else if (/^https?:\/\//i.test(post.videoUrl)) {
      try {
        const remoteRes = await fetch(post.videoUrl);
        if (remoteRes.ok) {
          const buf = Buffer.from(await remoteRes.arrayBuffer());
          if (buf.byteLength > 0 && buf.byteLength <= MAX_RAW_VIDEO_BYTES) {
            const ct = (remoteRes.headers.get('content-type') || '').toLowerCase();
            const extMatch = post.videoUrl.split('?')[0].match(/\.(mp4|mov|webm|m4v|mkv)$/i);
            const ext = ct.includes('webm')
              ? '.webm'
              : extMatch
              ? `.${extMatch[1].toLowerCase()}`
              : '.mp4';
            tempRemoteSource = path.join(os.tmpdir(), `jivlaw-src-${store.uuid()}${ext}`);
            fs.writeFileSync(tempRemoteSource, buf);
            sourcePath = tempRemoteSource;
          }
        }
      } catch {
        /* ignore remote fetch error */
      }
    }

    if (!sourcePath) {
      res.status(404).json({ error: 'File sumber video tidak ditemukan di server.' });
      return;
    }

    const cleanupRemoteTemp = () => {
      if (tempRemoteSource) {
        try {
          if (fs.existsSync(tempRemoteSource)) fs.unlinkSync(tempRemoteSource);
        } catch {
          /* ignore */
        }
      }
    };

    const includeWatermark = true;
    const textOverlay =
      post.textOverlay && (post.textOverlay.text?.trim() || post.textOverlay.subtitle?.trim())
        ? post.textOverlay
        : null;

    const officialLogoPath = path.resolve(process.cwd(), 'public/assets/jivlaw-icon-transparent.png');
    if (includeWatermark && !fs.existsSync(officialLogoPath)) {
      cleanupRemoteTemp();
      res.status(500).json({ error: 'Aset ikon resmi JivLaw tidak tersedia.' });
      return;
    }

    req.setTimeout(0);
    res.setTimeout(0);

    const jobId = store.uuid();
    const outPath = path.join(os.tmpdir(), `jivlaw-dl-${jobId}.mp4`);

    const cleanupFile = (filePath: string) => {
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        /* ignore */
      }
    };

    try {
      const rendered = await renderDownloadVideo({
        sourcePath,
        outPath,
        ownerUsername,
        includeWatermark,
        filterPreset: post.filterPreset || 'none',
        textOverlay,
        officialLogoPath,
        jobId,
      });

      const dlName = includeWatermark
        ? `jivlaw-${ownerUsername}-watermarked.mp4`
        : `jivlaw-${ownerUsername}.mp4`;
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Cache-Control', 'no-store');
      res.download(rendered.filePath, dlName, () => {
        if (!rendered.usedDirectSource) cleanupFile(outPath);
        cleanupRemoteTemp();
      });
      res.once('close', () => {
        if (!rendered.usedDirectSource) cleanupFile(outPath);
        cleanupRemoteTemp();
      });
    } catch (err) {
      cleanupRemoteTemp();
      cleanupFile(outPath);
      res.status(500).json({ error: `Gagal merender video unduhan: ${(err as Error).message}` });
    }
  });

  app.post('/api/posts/:id/view', (req: AuthedRequest, res) => {
    const post = store.getState().posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    post.viewsCount += 1;
    if (req.user) {
      const history = store.getState().watchHistory[req.user.id] || [];
      const filtered = history.filter((h) => h.postId !== post.id);
      filtered.unshift({ postId: post.id, watchedAt: new Date().toISOString() });
      store.getState().watchHistory[req.user.id] = filtered.slice(0, 50);
    }
    store.persist();
    res.json({ viewsCount: post.viewsCount });
  });

  app.post('/api/posts/:id/like', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    const uid = req.user!.id;
    const exists = post.likes.includes(uid);
    if (exists) {
      post.likes = post.likes.filter((id) => id !== uid);
    } else {
      post.likes.push(uid);
      if (post.authorId !== uid) {
        const notif = {
          id: store.uuid(),
          userId: post.authorId,
          actorId: uid,
          type: 'star' as const,
          title: 'Bintang Suka',
          body: `${req.user!.username} memberi bintang pada videomu.`,
          referenceId: post.id,
          isRead: false,
          createdAt: new Date().toISOString(),
        };
        state.notifications.unshift(notif);
        broadcastToUser(post.authorId, 'notification:new', {
          ...notif,
          actorName: req.user!.displayName,
          actorAvatar: req.user!.avatarUrl,
        });
      }
    }
    store.persist();
    res.json({ isLiked: !exists, likesCount: post.likes.length });
  });

  app.post('/api/posts/:id/save', requireAuth, (req: AuthedRequest, res) => {
    const post = store.getState().posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    const uid = req.user!.id;
    const exists = post.saves.includes(uid);
    if (exists) {
      post.saves = post.saves.filter((id) => id !== uid);
    } else {
      post.saves.push(uid);
    }
    store.persist();
    res.json({ isSaved: !exists, savesCount: post.saves.length });
  });

  app.post('/api/posts/:id/share', (req, res) => {
    const post = store.getState().posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    post.sharesCount += 1;
    store.persist();
    res.json({ sharesCount: post.sharesCount });
  });

  app.post('/api/posts/:id/report', (req: AuthedRequest, res) => {
    const state = store.getState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    const reason = String(req.body?.reason || '').trim() || 'Konten tidak pantas';
    const details = String(req.body?.details || '').trim().slice(0, 300);
    const reportRecord = {
      id: store.uuid(),
      reporterId: req.user?.id || 'guest',
      targetType: 'post',
      targetId: post.id,
      reason: reason.slice(0, 120),
      details,
      createdAt: new Date().toISOString(),
    };
    state.reports.push(reportRecord);
    store.persist();
    registerUserReportIntoSecurityQueue({
      reporterId: req.user?.id || 'guest',
      targetType: 'post',
      targetId: post.id,
      reason: reportRecord.reason,
      details,
    });
    res.status(201).json({ ok: true, reportId: reportRecord.id });
  });

  app.post('/api/posts/:id/not-interested', (req: AuthedRequest, res) => {
    const state = store.getState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    if (req.user) {
      state.notInterestedPosts = state.notInterestedPosts || {};
      state.notInterestedTags = state.notInterestedTags || {};
      const uid = req.user.id;
      const existingPosts = state.notInterestedPosts[uid] || [];
      if (!existingPosts.includes(post.id)) {
        state.notInterestedPosts[uid] = [...existingPosts, post.id];
      }
      const existingTags = new Set(state.notInterestedTags[uid] || []);
      if (post.category) existingTags.add(post.category.toLowerCase());
      for (const h of post.hashtags) {
        existingTags.add(h.toLowerCase());
      }
      state.notInterestedTags[uid] = Array.from(existingTags).slice(0, 40);
      store.persist();
    }
    res.json({ ok: true });
  });

  // VIDEO COLLECTIONS FOLDERS
  app.get('/api/collections', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    state.collections = state.collections || [];
    const uid = req.user!.id;
    let list = state.collections.filter((c) => c.userId === uid);
    if (list.length === 0) {
      const now = new Date().toISOString();
      const defaultFolders = [
        { id: store.uuid(), userId: uid, name: 'Inspirasi Favorit', postIds: [], createdAt: now, updatedAt: now },
        { id: store.uuid(), userId: uid, name: 'Tonton Nanti', postIds: [], createdAt: now, updatedAt: now },
      ];
      state.collections.push(...defaultFolders);
      store.persist();
      list = defaultFolders;
    }
    res.json({ collections: list });
  });

  app.post('/api/collections', requireAuth, (req: AuthedRequest, res) => {
    const name = String(req.body?.name || '').trim().slice(0, 50);
    if (!name) {
      res.status(400).json({ error: 'Nama folder koleksi wajib diisi.' });
      return;
    }
    const state = store.getState();
    state.collections = state.collections || [];
    const uid = req.user!.id;
    const duplicate = state.collections.find(
      (c) => c.userId === uid && c.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      res.status(409).json({ error: 'Folder koleksi dengan nama tersebut sudah ada.' });
      return;
    }
    const postId = req.body?.postId ? String(req.body.postId) : null;
    const now = new Date().toISOString();
    const col = {
      id: store.uuid(),
      userId: uid,
      name,
      postIds: postId ? [postId] : [],
      createdAt: now,
      updatedAt: now,
    };
    state.collections.unshift(col);
    store.persist();
    res.status(201).json({ collection: col });
  });

  app.post('/api/collections/:id/toggle', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    state.collections = state.collections || [];
    const col = state.collections.find((c) => c.id === req.params.id && c.userId === req.user!.id);
    if (!col) {
      res.status(404).json({ error: 'Folder koleksi tidak ditemukan.' });
      return;
    }
    const postId = String(req.body?.postId || '').trim();
    if (!postId) {
      res.status(400).json({ error: 'ID video wajib disertakan.' });
      return;
    }
    const exists = col.postIds.includes(postId);
    col.postIds = exists ? col.postIds.filter((id) => id !== postId) : [...col.postIds, postId];
    col.updatedAt = new Date().toISOString();
    store.persist();
    res.json({ collection: col, added: !exists });
  });

  // COMMENTS
  app.get('/api/posts/:id/comments', (req: AuthedRequest, res) => {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(30, Math.max(1, Number(req.query.limit || 12)));
    const state = store.getState();
    const allForPost = state.comments.filter(
      (c) => c.postId === req.params.id && c.moderationStatus !== 'hidden_temp' && c.moderationStatus !== 'deleted_perm'
    );
    const topLevel = allForPost
      .filter((c) => !c.parentId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const start = (page - 1) * limit;
    const pagedTop = topLevel.slice(start, start + limit);

    const hydrate = (c: (typeof allForPost)[number]) => {
      const author = state.users.find((u) => u.id === c.authorId);
      const replies = allForPost
        .filter((r) => r.parentId === c.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((r) => {
          const rAuthor = state.users.find((u) => u.id === r.authorId);
          return {
            ...r,
            likesCount: r.likes.length,
            isLiked: req.user ? r.likes.includes(req.user.id) : false,
            author: rAuthor
              ? { id: rAuthor.id, username: rAuthor.username, displayName: rAuthor.displayName, avatarUrl: rAuthor.avatarUrl }
              : { id: r.authorId, username: 'user', displayName: 'Pengguna', avatarUrl: '/icon.svg' },
          };
        });
      return {
        ...c,
        likesCount: c.likes.length,
        isLiked: req.user ? c.likes.includes(req.user.id) : false,
        author: author
          ? { id: author.id, username: author.username, displayName: author.displayName, avatarUrl: author.avatarUrl }
          : { id: c.authorId, username: 'user', displayName: 'Pengguna', avatarUrl: '/icon.svg' },
        replies,
      };
    };

    res.json({
      comments: pagedTop.map(hydrate),
      total: allForPost.length,
      hasMore: start + limit < topLevel.length,
    });
  });

  app.post('/api/posts/:id/comments', requireAuth, (req: AuthedRequest, res) => {
    const { content, parentId } = req.body || {};
    const text = String(content || '').trim();
    if (!text) {
      res.status(400).json({ error: 'Komentar tidak boleh kosong.' });
      return;
    }
    const state = store.getState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Video tidak ditemukan.' });
      return;
    }
    if (!post.allowComments) {
      res.status(403).json({ error: 'Komentar dinonaktifkan oleh kreator.' });
      return;
    }
    const comment = {
      id: store.uuid(),
      postId: post.id,
      authorId: req.user!.id,
      parentId: parentId ? String(parentId) : null,
      content: text.slice(0, 500),
      likes: [],
      isReported: false,
      createdAt: new Date().toISOString(),
    };
    state.comments.push(comment);

    if (post.authorId !== req.user!.id) {
      const notif = {
        id: store.uuid(),
        userId: post.authorId,
        actorId: req.user!.id,
        type: (parentId ? 'reply' : 'comment') as 'reply' | 'comment',
        title: parentId ? 'Balasan Komentar' : 'Komentar Baru',
        body: `${req.user!.username}: ${text.slice(0, 60)}`,
        referenceId: post.id,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      state.notifications.unshift(notif);
      broadcastToUser(post.authorId, 'notification:new', {
        ...notif,
        actorName: req.user!.displayName,
        actorAvatar: req.user!.avatarUrl,
      });
    }

    store.persist();
    void evaluateContentRisk({
      targetType: 'comment',
      targetId: comment.id,
      author: req.user!,
      text,
    });
    res.status(201).json({
      comment: {
        ...comment,
        likesCount: 0,
        isLiked: false,
        author: {
          id: req.user!.id,
          username: req.user!.username,
          displayName: req.user!.displayName,
          avatarUrl: req.user!.avatarUrl,
        },
        replies: [],
      },
    });
  });

  app.patch('/api/comments/:id', requireAuth, (req: AuthedRequest, res) => {
    const comment = store.getState().comments.find((c) => c.id === req.params.id);
    if (!comment) {
      res.status(404).json({ error: 'Komentar tidak ditemukan.' });
      return;
    }
    if (comment.authorId !== req.user!.id) {
      res.status(403).json({ error: 'Hanya pemilik komentar yang dapat mengedit.' });
      return;
    }
    const text = String(req.body?.content || '').trim();
    if (!text) {
      res.status(400).json({ error: 'Komentar tidak boleh kosong.' });
      return;
    }
    comment.content = text.slice(0, 500);
    comment.updatedAt = new Date().toISOString();
    store.persist();
    res.json({ ok: true, content: comment.content, updatedAt: comment.updatedAt });
  });

  app.delete('/api/comments/:id', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const comment = state.comments.find((c) => c.id === req.params.id);
    if (!comment) {
      res.status(404).json({ error: 'Komentar tidak ditemukan.' });
      return;
    }
    if (comment.authorId !== req.user!.id) {
      res.status(403).json({ error: 'Hanya pemilik komentar yang dapat menghapus.' });
      return;
    }
    state.comments = state.comments.filter((c) => c.id !== comment.id && c.parentId !== comment.id);
    store.persist();
    res.json({ ok: true });
  });

  app.post('/api/comments/:id/like', requireAuth, (req: AuthedRequest, res) => {
    const comment = store.getState().comments.find((c) => c.id === req.params.id);
    if (!comment) {
      res.status(404).json({ error: 'Komentar tidak ditemukan.' });
      return;
    }
    const uid = req.user!.id;
    const exists = comment.likes.includes(uid);
    comment.likes = exists ? comment.likes.filter((id) => id !== uid) : [...comment.likes, uid];
    store.persist();
    res.json({ isLiked: !exists, likesCount: comment.likes.length });
  });

  app.post('/api/comments/:id/report', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const comment = state.comments.find((c) => c.id === req.params.id);
    if (!comment) {
      res.status(404).json({ error: 'Komentar tidak ditemukan.' });
      return;
    }
    comment.isReported = true;
    state.reports.push({
      id: store.uuid(),
      reporterId: req.user!.id,
      targetType: 'comment',
      targetId: comment.id,
      reason: String(req.body?.reason || 'Pelanggaran komunitas'),
      createdAt: new Date().toISOString(),
    });
    store.persist();
    registerUserReportIntoSecurityQueue({
      reporterId: req.user!.id,
      targetType: 'comment',
      targetId: comment.id,
      reason: String(req.body?.reason || 'Pelanggaran komunitas'),
    });
    res.json({ ok: true });
  });

  // DISCOVER & REAL SEARCH
  app.get('/api/discover', async (req: AuthedRequest, res) => {
    await hydratePostsFromSupabase();
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const state = store.getState();
    const viewerId = req.user?.id || null;

    if (q && req.user) {
      const hist = state.searchHistory[req.user.id] || [];
      const updated = [String(req.query.q).trim(), ...hist.filter((item) => item.toLowerCase() !== q)].slice(0, 12);
      state.searchHistory[req.user.id] = updated;
      store.persist();
    }

    const publicPosts = state.posts.filter(
      (p) =>
        p.status === 'published' &&
        p.audience === 'public' &&
        p.moderationStatus !== 'hidden_temp' &&
        p.moderationStatus !== 'deleted_perm'
    );
    const filteredRawPosts = publicPosts
      .filter((p) => {
        if (category && category !== 'Semua' && p.category !== category) return false;
        if (!q) return true;
        const author = state.users.find((u) => u.id === p.authorId);
        return (
          p.caption.toLowerCase().includes(q) ||
          p.hashtags.some((h) => h.toLowerCase().includes(q)) ||
          p.soundTitle.toLowerCase().includes(q) ||
          (author && (author.username.toLowerCase().includes(q) || author.displayName.toLowerCase().includes(q)))
        );
      })
      .sort((a, b) => b.viewsCount + b.likes.length * 10 - (a.viewsCount + a.likes.length * 10));

    const filteredRawUsers = state.users.filter((u) => {
      if (!q) return true;
      return u.username.toLowerCase().includes(q) || u.displayName.toLowerCase().includes(q) || u.bio.toLowerCase().includes(q);
    });

    const filteredRawSounds = state.sounds.filter(
      (s) => !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );

    const neededDiscoverIds = Array.from(
      new Set([
        ...filteredRawPosts.flatMap((p) => {
          const soundOwner = store.resolveSoundOwnerUser(p);
          return [p.authorId, p.soundOwnerId, soundOwner?.id, soundOwner?.supabaseUserId];
        }),
        ...filteredRawSounds.flatMap((s) => {
          const soundOwner = store.resolveSoundOwnerUser({
            soundId: s.id,
            soundOwnerId: s.ownerId,
            userId: s.userId,
            artist: s.artist,
          });
          return [s.ownerId, s.userId, soundOwner?.id, soundOwner?.supabaseUserId];
        }),
        ...filteredRawUsers.flatMap((u) => [u.id, u.supabaseUserId]),
      ])
    );
    await refreshProfilesFromSupabase(neededDiscoverIds).catch(() => undefined);

    const matchedPosts = filteredRawPosts.map((p) => store.toPublicPost(p, viewerId));
    const matchedUsers = filteredRawUsers.map((u) => store.toPublicProfile(u, viewerId));

    const hashtagMap = new Map<string, number>();
    for (const p of publicPosts) {
      for (const h of p.hashtags) {
        hashtagMap.set(h, (hashtagMap.get(h) || 0) + p.viewsCount + 100);
      }
    }
    const hashtags = Array.from(hashtagMap.entries())
      .map(([tag, score]) => ({ tag, score }))
      .filter((h) => !q || h.tag.toLowerCase().includes(q))
      .sort((a, b) => b.score - a.score);

    const matchedSounds = filteredRawSounds.map((s) => store.toPublicSound(s, viewerId));

    const categories = ['Semua', ...Array.from(new Set(publicPosts.map((p) => p.category)))];

    res.json({
      posts: matchedPosts,
      users: matchedUsers,
      hashtags,
      sounds: matchedSounds,
      categories,
      searchHistory: req.user ? state.searchHistory[req.user.id] || [] : [],
    });
  });

  app.delete('/api/discover/history', requireAuth, (req: AuthedRequest, res) => {
    const term = req.query.term ? String(req.query.term) : null;
    const state = store.getState();
    if (term) {
      state.searchHistory[req.user!.id] = (state.searchHistory[req.user!.id] || []).filter((t) => t !== term);
    } else {
      state.searchHistory[req.user!.id] = [];
    }
    store.persist();
    res.json({ searchHistory: state.searchHistory[req.user!.id] || [] });
  });

  // PROFILES & FOLLOW
  app.get('/api/profiles/:username', async (req: AuthedRequest, res) => {
    await hydratePostsFromSupabase();

    const targetParam = decodeURIComponent(String(req.params.username || '')).trim();
    if (!targetParam) {
      res.status(400).json({ error: 'Identitas profil tidak valid.' });
      return;
    }

    const state = store.getState();
    const targetLower = targetParam.toLowerCase();
    let user = state.users.find(
      (u) =>
        u.username.toLowerCase() === targetLower ||
        u.id === targetParam ||
        u.supabaseUserId === targetParam
    );
    if (!user) {
      user = await fetchProfileFromSupabaseByHandleOrId(targetParam);
    } else {
      await refreshProfilesFromSupabase([user.id, user.supabaseUserId], true);
    }

    if (!user || user.moderationStatus === 'banned' || user.moderationStatus === 'suspended') {
      res.status(404).json({ error: 'Profil tidak ditemukan.' });
      return;
    }
    const viewerId = req.user?.id || null;
    const isOwner = viewerId === user.id || Boolean(viewerId && user.supabaseUserId === viewerId);

    const matchesProfileOwner = (idToCheck?: string | null) =>
      Boolean(
        idToCheck &&
          (idToCheck === user!.id ||
            (user!.supabaseUserId && idToCheck === user!.supabaseUserId))
      );

    const dedupeById = (items: typeof state.posts) => {
      const seen = new Set<string>();
      return items.filter((p) => {
        if (!p?.id || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
    };

    const authored = dedupeById(
      state.posts
        .filter(
          (p) =>
            matchesProfileOwner(p.authorId) &&
            p.status === 'published' &&
            p.moderationStatus !== 'deleted_perm' &&
            (p.moderationStatus !== 'hidden_temp' || isOwner) &&
            (p.audience === 'public' || isOwner)
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    ).map((p) => store.toPublicPost(p, viewerId));

    const drafts = isOwner
      ? dedupeById(
          state.posts
            .filter((p) => matchesProfileOwner(p.authorId) && p.status === 'draft')
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        ).map((p) => store.toPublicPost(p, viewerId))
      : [];

    const saved = isOwner
      ? dedupeById(
          state.posts
            .filter((p) => p.saves.includes(user!.id) && p.status === 'published')
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        ).map((p) => store.toPublicPost(p, viewerId))
      : [];

    const liked = dedupeById(
      state.posts
        .filter(
          (p) =>
            p.likes.includes(user!.id) &&
            p.status === 'published' &&
            (p.audience === 'public' || isOwner)
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    ).map((p) => store.toPublicPost(p, viewerId));

    const ownedSounds = state.sounds
      .filter((s) => matchesProfileOwner(s.ownerId) || matchesProfileOwner(s.userId))
      .map((s) => store.toPublicSound(s, viewerId));

    res.json({
      profile: store.toPublicProfile(user, viewerId),
      authored,
      drafts,
      saved,
      liked,
      ownedSounds,
    });
  });

  app.patch('/api/profiles/me', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const { displayName, username, bio, avatarUrl, isPrivate } = req.body || {};
    if (username) {
      const clean = String(username).trim().toLowerCase().replace(/[^a-z0-9._]/g, '');
      if (clean.length < 3) {
        res.status(400).json({ error: 'Username minimal 3 karakter.' });
        return;
      }
      if (store.getState().users.some((u) => u.id !== user.id && u.username === clean)) {
        res.status(409).json({ error: 'Username sudah dipakai.' });
        return;
      }
      user.username = clean;
    }
    if (typeof displayName === 'string' && displayName.trim()) {
      user.displayName = displayName.trim().slice(0, 60);
    }
    if (typeof bio === 'string') {
      user.bio = bio.slice(0, 200);
    }
    if (typeof avatarUrl === 'string' && avatarUrl.trim()) {
      user.avatarUrl = avatarUrl.trim();
    }
    if (typeof isPrivate === 'boolean') {
      user.isPrivate = isPrivate;
    }
    store.persist();
    evaluateAccountRisk(user, 'profile_update');
    invalidateSupabaseProfileCache(user.supabaseUserId || user.id);
    const sbCfg = getServerSupabaseConfig();
    if (sbCfg.hasServiceRole) {
      await ensureSupabaseProfileRow(sbCfg, user, { syncDisplayFields: true }).catch(() => undefined);
    }
    res.json({ user: store.toPublicProfile(user, user.id) });
  });

  app.post('/api/profiles/:id/follow', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const target = store.findUserByAnyId(req.params.id);
    const me = req.user!;
    if (!target || target.id === me.id) {
      res.status(404).json({ error: 'Pengguna tidak valid.' });
      return;
    }
    ensureUserFollowPointsInitialized(target);
    const isFollowing = target.followers.includes(me.id);
    if (isFollowing) {
      target.followers = target.followers.filter((id) => id !== me.id);
      me.following = me.following.filter((id) => id !== target.id);
    } else {
      target.followers.push(me.id);
      if (!me.following.includes(target.id)) me.following.push(target.id);
      if (!target.rewardedFollowerIds!.includes(me.id)) {
        target.rewardedFollowerIds!.push(me.id);
        target.followPoints = (target.followPoints || 0) + 3;
      }
      const notif = {
        id: store.uuid(),
        userId: target.id,
        actorId: me.id,
        type: 'follow' as const,
        title: 'Pengikut Baru',
        body: `${me.username} mulai mengikuti kamu.`,
        referenceId: me.id,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      state.notifications.unshift(notif);
      broadcastToUser(target.id, 'notification:new', {
        ...notif,
        actorName: me.displayName,
        actorAvatar: me.avatarUrl,
      });
    }
    store.persist();
    res.json({
      isFollowing: !isFollowing,
      followersCount: target.followers.length,
      followPoints: target.followPoints || 0,
    });
  });

  const FAN_CLUB_TIERS: {
    level: 1 | 2 | 3;
    name: string;
    badgeTitle: string;
    priceStars: number;
    description: string;
  }[] = [
    {
      level: 1,
      name: 'LEVEL 1',
      badgeTitle: 'Aurora Spark',
      priceStars: 1,
      description: 'Lencana anggota resmi & tanda cinta Klub Host.',
    },
    {
      level: 2,
      name: 'LEVEL 2',
      badgeTitle: 'Crystal Halo',
      priceStars: 10,
      description: 'Lencana Crystal Halo bersinar & status penggemar setia.',
    },
    {
      level: 3,
      name: 'LEVEL 3',
      badgeTitle: 'Royal Aurora Crown',
      priceStars: 50,
      description: 'Lencana mahkota aurora tertinggi & kehormatan VIP Host.',
    },
  ];

  const inFlightFanClubOps = new Set<string>();
  const processedFanClubRequests = new Map<string, Record<string, unknown>>();

  function ensureFanClubStateArrays() {
    const state = store.getState();
    if (!Array.isArray(state.fanClubMemberships)) state.fanClubMemberships = [];
    if (!Array.isArray(state.fanClubTransactions)) state.fanClubTransactions = [];
    if (!state.fanClubHostCounters) state.fanClubHostCounters = {};
    return state as typeof state & {
      fanClubMemberships: NonNullable<typeof state.fanClubMemberships>;
      fanClubTransactions: NonNullable<typeof state.fanClubTransactions>;
      fanClubHostCounters: NonNullable<typeof state.fanClubHostCounters>;
    };
  }

  function mutateLocalFanClubWallet(
    userId: string,
    deltaStars: number,
    txType: string,
    description: string
  ): { ok: true; balance: number } | { ok: false; balance: number; error: string } {
    const wallet = store.ensureWallet(userId);
    if (wallet.coinsBalance + deltaStars < 0) {
      return {
        ok: false,
        balance: wallet.coinsBalance,
        error: 'Saldo STAR tidak mencukupi. Silakan isi ulang Star terlebih dahulu.',
      };
    }
    wallet.coinsBalance += deltaStars;
    if (deltaStars > 0 && txType === 'fan_club_income') {
      wallet.liveEarningsCoins += deltaStars;
    }
    wallet.transactions = [
      {
        id: store.uuid(),
        type: deltaStars < 0 ? 'gift_sent' : 'live_income',
        amountCoins: deltaStars,
        description,
        status: 'demo_completed',
        createdAt: new Date().toISOString(),
      },
      ...wallet.transactions.slice(0, 199),
    ];
    return { ok: true, balance: wallet.coinsBalance };
  }

  function getHostFanClubCount(hostId: string, hostUser?: { fanClubMembers?: string[] }): number {
    const state = ensureFanClubStateArrays();
    const recordUsers = new Set(
      state.fanClubMemberships.filter((m) => m.hostId === hostId).map((m) => m.userId)
    );
    for (const uid of hostUser?.fanClubMembers || []) {
      recordUsers.add(uid);
    }
    return recordUsers.size;
  }

  function resolveOrBackfillFanClubMembership(
    target: { id: string; fanClubMembers?: string[] },
    viewerId: string | null
  ): ReturnType<typeof ensureFanClubStateArrays>['fanClubMemberships'][number] | null {
    if (!viewerId) return null;
    const state = ensureFanClubStateArrays();
    const existing = state.fanClubMemberships.find(
      (m) => m.hostId === target.id && m.userId === viewerId
    );
    if (existing) return existing;
    const legacyMembers = Array.isArray(target.fanClubMembers) ? target.fanClubMembers : [];
    if (!legacyMembers.includes(viewerId)) return null;

    const maxExistingNumber = state.fanClubMemberships
      .filter((m) => m.hostId === target.id)
      .reduce((max, m) => Math.max(max, m.memberNumber), 0);
    const nextMemberNumber =
      Math.max(state.fanClubHostCounters[target.id] || 0, maxExistingNumber) + 1;
    state.fanClubHostCounters[target.id] = nextMemberNumber;
    const nowIso = new Date().toISOString();
    const backfilled = {
      id: store.uuid(),
      hostId: target.id,
      userId: viewerId,
      memberNumber: nextMemberNumber,
      level: 1 as const,
      starsPaid: 0,
      totalStarsPaid: 0,
      transactionStatus: 'completed' as const,
      lastTransactionId: `legacy-${target.id}-${viewerId}`,
      joinedAt: nowIso,
      updatedAt: nowIso,
    };
    state.fanClubMemberships.push(backfilled);
    store.persist();
    return backfilled;
  }

  app.get('/api/profiles/:id/fan-club', (req: AuthedRequest, res) => {
    const target = store.findUserByAnyId(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Host tidak ditemukan.' });
      return;
    }
    const viewerId = req.user?.id || null;
    const myMembership = resolveOrBackfillFanClubMembership(target, viewerId);
    const isFanClubMember = Boolean(myMembership);
    res.json({
      hostId: target.id,
      isFanClubMember,
      fanClubMembersCount: getHostFanClubCount(target.id, target),
      myMembership,
      levels: FAN_CLUB_TIERS,
    });
  });

  app.post('/api/profiles/:id/fan-club/join', requireAuth, async (req: AuthedRequest, res) => {
    const state = ensureFanClubStateArrays();
    const target = store.findUserByAnyId(req.params.id);
    const me = req.user!;
    if (!target) {
      res.status(404).json({ error: 'Host tidak ditemukan.' });
      return;
    }
    if (target.id === me.id) {
      res.status(400).json({ error: 'Host sudah menjadi pemilik Klub Host ini.' });
      return;
    }

    const rawLevel = Number(req.body?.level);
    const tier = FAN_CLUB_TIERS.find((t) => t.level === rawLevel);
    if (!tier) {
      res.status(400).json({ error: 'Pilih level keanggotaan yang valid (Level 1, 2, atau 3).' });
      return;
    }

    const normalizedReqId =
      typeof req.body?.requestId === 'string' && req.body.requestId.trim()
        ? req.body.requestId.trim().slice(0, 80)
        : null;
    if (normalizedReqId) {
      const cached = processedFanClubRequests.get(`${me.id}:${target.id}:${normalizedReqId}`);
      if (cached) {
        res.status(200).json(cached);
        return;
      }
    }

    const opKey = `${me.id}:${target.id}`;
    if (inFlightFanClubOps.has(opKey)) {
      res.status(409).json({
        code: 'REQUEST_IN_PROGRESS',
        error: 'Transaksi keanggotaan sedang diproses, mohon tunggu sebentar.',
      });
      return;
    }

    inFlightFanClubOps.add(opKey);
    try {
      const existingMembership = resolveOrBackfillFanClubMembership(target, me.id);
      if (existingMembership) {
        res.status(409).json({
          code: 'ALREADY_FAN_CLUB_MEMBER',
          error: 'Anda sudah menjadi anggota Klub Host ini. Gunakan menu upgrade untuk naik level.',
          membership: existingMembership,
          fanClubMembersCount: getHostFanClubCount(target.id, target),
        });
        return;
      }

      const txId = store.uuid();
      const hostDisplay = resolveSenderNickname(target.displayName, target.username, 'Host');
      const memberDisplay = resolveSenderNickname(me.displayName, me.username, 'Penonton');
      const nowIso = new Date().toISOString();

      // 1. Authoritative Star deduction from existing wallet BEFORE activating membership
      const debitRes = await mutateUserStarBalanceAuthoritative({
        user: me,
        deltaStars: -tier.priceStars,
        txType: 'fan_club_join',
        description: `Gabung Fan Club ${hostDisplay} (${tier.name} - ${tier.priceStars} Star)`,
        referenceId: txId,
        transaksiKoinType: 'GIFT',
        mutateLocalWallet: mutateLocalFanClubWallet,
      });

      if (!debitRes.ok) {
        res.status(402).json({
          code: 'INSUFFICIENT_BALANCE',
          error: 'Saldo Star tidak cukup. Silakan isi ulang Star terlebih dahulu.',
          coinsBalance: debitRes.balance,
          required: tier.priceStars,
        });
        return;
      }

      // 2. Credit host wallet atomically; compensate sender if host credit fails
      const creditRes = await mutateUserStarBalanceAuthoritative({
        user: target,
        deltaStars: tier.priceStars,
        txType: 'fan_club_income',
        description: `${memberDisplay} bergabung Fan Club (${tier.name} +${tier.priceStars} Star)`,
        referenceId: txId,
        transaksiKoinType: 'GIFT_RECEIVED',
        mutateLocalWallet: mutateLocalFanClubWallet,
      }).catch((err) => ({ ok: false as const, balance: 0, error: (err as Error).message }));

      if (!creditRes.ok) {
        await mutateUserStarBalanceAuthoritative({
          user: me,
          deltaStars: tier.priceStars,
          txType: 'fan_club_rollback',
          description: `Pengembalian ${tier.priceStars} Star karena transaksi Fan Club gagal`,
          referenceId: txId,
          transaksiKoinType: 'REFUND',
          mutateLocalWallet: mutateLocalFanClubWallet,
        }).catch(() => undefined);
        res.status(500).json({ error: 'Gagal memproses transaksi Star ke host. Saldo Anda aman.' });
        return;
      }

      // 3. Assign sequential, unique per-host member number & persist membership + transaction atomically
      const maxExistingNumber = state.fanClubMemberships
        .filter((m) => m.hostId === target.id)
        .reduce((max, m) => Math.max(max, m.memberNumber), 0);
      const nextMemberNumber = Math.max(state.fanClubHostCounters[target.id] || 0, maxExistingNumber) + 1;
      state.fanClubHostCounters[target.id] = nextMemberNumber;

      const membership = {
        id: store.uuid(),
        hostId: target.id,
        userId: me.id,
        memberNumber: nextMemberNumber,
        level: tier.level,
        starsPaid: tier.priceStars,
        totalStarsPaid: tier.priceStars,
        transactionStatus: 'completed' as const,
        lastTransactionId: txId,
        joinedAt: nowIso,
        updatedAt: nowIso,
      };
      const txRecord = {
        id: txId,
        ...(normalizedReqId ? { requestId: normalizedReqId } : {}),
        hostId: target.id,
        userId: me.id,
        memberNumber: nextMemberNumber,
        action: 'join' as const,
        fromLevel: 0 as const,
        level: tier.level,
        starsAmount: tier.priceStars,
        status: 'completed' as const,
        createdAt: nowIso,
      };

      state.fanClubMemberships.push(membership);
      state.fanClubTransactions.unshift(txRecord);
      state.fanClubTransactions = state.fanClubTransactions.slice(0, 1000);

      if (!Array.isArray(target.fanClubMembers)) target.fanClubMembers = [];
      if (!Array.isArray(me.fanClubJoinedHosts)) me.fanClubJoinedHosts = [];
      if (!target.fanClubMembers.includes(me.id)) target.fanClubMembers.push(me.id);
      if (!me.fanClubJoinedHosts.includes(target.id)) me.fanClubJoinedHosts.push(target.id);

      const notif = {
        id: store.uuid(),
        userId: target.id,
        actorId: me.id,
        type: 'star' as const,
        title: `Anggota Baru Klub Host (${tier.name})`,
        body: `${memberDisplay} mengirim ${tier.priceStars} Star & menjadi anggota ke-${nextMemberNumber} Klub Host.`,
        referenceId: txId,
        isRead: false,
        createdAt: nowIso,
      };
      state.notifications.unshift(notif);

      // 4. Create & broadcast automatic LIVE comment notification if host has an active LIVE stream
      const requestedStreamId = typeof req.body?.streamId === 'string' ? req.body.streamId.trim() : '';
      const activeLive =
        (requestedStreamId
          ? state.liveStreams.find(
              (s) => s.id === requestedStreamId && s.hostId === target.id && s.status === 'active'
            )
          : undefined) ||
        state.liveStreams.find((s) => s.hostId === target.id && s.status === 'active');

      let autoComment: DbLiveStream['comments'][number] | null = null;
      if (activeLive) {
        const createdComment: DbLiveStream['comments'][number] = {
          id: store.uuid(),
          streamId: activeLive.id,
          userId: me.id,
          username: me.username,
          displayName: memberDisplay,
          avatarUrl: me.avatarUrl || '',
          replyToUsername: null,
          commentType: 'fan_club' as const,
          fanClubLevel: tier.level,
          fanClubMemberNumber: nextMemberNumber,
          content: `${memberDisplay} telah bergabung menjadi anggota ke-${nextMemberNumber} Klub Host.`,
          createdAt: nowIso,
        };
        autoComment = createdComment;
        activeLive.comments = [...(activeLive.comments || []).slice(-119), createdComment];
      }

      store.persist();

      broadcastToUser(target.id, 'notification:new', {
        ...notif,
        actorName: memberDisplay,
        actorAvatar: me.avatarUrl,
      });
      broadcastToUser(target.id, 'wallet:updated', {
        userId: target.id,
        balance: creditRes.balance,
      });
      broadcastToUser(me.id, 'wallet:updated', {
        userId: me.id,
        balance: debitRes.balance,
      });
      if (activeLive && autoComment) {
        broadcastToLiveRoom(activeLive.id, 'live:comment', autoComment);
      }

      const payload = {
        hostId: target.id,
        isFanClubMember: true,
        fanClubMembersCount: getHostFanClubCount(target.id, target),
        membership,
        transaction: txRecord,
        coinsBalance: debitRes.balance,
        comment: autoComment,
      };
      if (normalizedReqId) {
        processedFanClubRequests.set(`${me.id}:${target.id}:${normalizedReqId}`, payload);
      }
      res.status(201).json(payload);
    } finally {
      inFlightFanClubOps.delete(opKey);
    }
  });

  app.post('/api/profiles/:id/fan-club/upgrade', requireAuth, async (req: AuthedRequest, res) => {
    const state = ensureFanClubStateArrays();
    const target = store.findUserByAnyId(req.params.id);
    const me = req.user!;
    if (!target) {
      res.status(404).json({ error: 'Host tidak ditemukan.' });
      return;
    }
    if (target.id === me.id) {
      res.status(400).json({ error: 'Host tidak perlu upgrade keanggotaan sendiri.' });
      return;
    }

    const rawLevel = Number(req.body?.level);
    const targetTier = FAN_CLUB_TIERS.find((t) => t.level === rawLevel);
    if (!targetTier) {
      res.status(400).json({ error: 'Pilih level tujuan yang valid (Level 2 atau Level 3).' });
      return;
    }

    const normalizedReqId =
      typeof req.body?.requestId === 'string' && req.body.requestId.trim()
        ? req.body.requestId.trim().slice(0, 80)
        : null;
    if (normalizedReqId) {
      const cached = processedFanClubRequests.get(`${me.id}:${target.id}:${normalizedReqId}`);
      if (cached) {
        res.status(200).json(cached);
        return;
      }
    }

    const opKey = `${me.id}:${target.id}`;
    if (inFlightFanClubOps.has(opKey)) {
      res.status(409).json({
        code: 'REQUEST_IN_PROGRESS',
        error: 'Transaksi upgrade sedang diproses, mohon tunggu sebentar.',
      });
      return;
    }

    inFlightFanClubOps.add(opKey);
    try {
      const existingMembership = resolveOrBackfillFanClubMembership(target, me.id);
      if (!existingMembership) {
        res.status(404).json({ error: 'Anda belum menjadi anggota Klub Host ini.' });
        return;
      }
      if (targetTier.level <= existingMembership.level) {
        res.status(400).json({
          error: `Anda sudah berada di Level ${existingMembership.level}. Pilih level yang lebih tinggi untuk upgrade.`,
        });
        return;
      }

      const txId = store.uuid();
      const hostDisplay = resolveSenderNickname(target.displayName, target.username, 'Host');
      const memberDisplay = resolveSenderNickname(me.displayName, me.username, 'Penonton');
      const nowIso = new Date().toISOString();

      const debitRes = await mutateUserStarBalanceAuthoritative({
        user: me,
        deltaStars: -targetTier.priceStars,
        txType: 'fan_club_upgrade',
        description: `Upgrade Fan Club ${hostDisplay} ke ${targetTier.name} (${targetTier.priceStars} Star)`,
        referenceId: txId,
        transaksiKoinType: 'GIFT',
        mutateLocalWallet: mutateLocalFanClubWallet,
      });

      if (!debitRes.ok) {
        res.status(402).json({
          code: 'INSUFFICIENT_BALANCE',
          error: 'Saldo Star tidak cukup. Silakan isi ulang Star terlebih dahulu.',
          coinsBalance: debitRes.balance,
          required: targetTier.priceStars,
        });
        return;
      }

      const creditRes = await mutateUserStarBalanceAuthoritative({
        user: target,
        deltaStars: targetTier.priceStars,
        txType: 'fan_club_income',
        description: `${memberDisplay} upgrade Fan Club ke ${targetTier.name} (+${targetTier.priceStars} Star)`,
        referenceId: txId,
        transaksiKoinType: 'GIFT_RECEIVED',
        mutateLocalWallet: mutateLocalFanClubWallet,
      }).catch((err) => ({ ok: false as const, balance: 0, error: (err as Error).message }));

      if (!creditRes.ok) {
        await mutateUserStarBalanceAuthoritative({
          user: me,
          deltaStars: targetTier.priceStars,
          txType: 'fan_club_rollback',
          description: `Pengembalian ${targetTier.priceStars} Star karena upgrade Fan Club gagal`,
          referenceId: txId,
          transaksiKoinType: 'REFUND',
          mutateLocalWallet: mutateLocalFanClubWallet,
        }).catch(() => undefined);
        res.status(500).json({ error: 'Gagal memproses upgrade Star ke host. Saldo Anda aman.' });
        return;
      }

      const previousLevel = existingMembership.level;
      existingMembership.level = targetTier.level;
      existingMembership.starsPaid = targetTier.priceStars;
      existingMembership.totalStarsPaid = (existingMembership.totalStarsPaid || 0) + targetTier.priceStars;
      existingMembership.lastTransactionId = txId;
      existingMembership.updatedAt = nowIso;

      const txRecord = {
        id: txId,
        ...(normalizedReqId ? { requestId: normalizedReqId } : {}),
        hostId: target.id,
        userId: me.id,
        memberNumber: existingMembership.memberNumber,
        action: 'upgrade' as const,
        fromLevel: previousLevel,
        level: targetTier.level,
        starsAmount: targetTier.priceStars,
        status: 'completed' as const,
        createdAt: nowIso,
      };
      state.fanClubTransactions.unshift(txRecord);
      state.fanClubTransactions = state.fanClubTransactions.slice(0, 1000);

      const notif = {
        id: store.uuid(),
        userId: target.id,
        actorId: me.id,
        type: 'star' as const,
        title: `Upgrade Anggota Klub Host (${targetTier.name})`,
        body: `${memberDisplay} (anggota ke-${existingMembership.memberNumber}) naik ke ${targetTier.name} (+${targetTier.priceStars} Star).`,
        referenceId: txId,
        isRead: false,
        createdAt: nowIso,
      };
      state.notifications.unshift(notif);

      const requestedStreamId = typeof req.body?.streamId === 'string' ? req.body.streamId.trim() : '';
      const activeLive =
        (requestedStreamId
          ? state.liveStreams.find(
              (s) => s.id === requestedStreamId && s.hostId === target.id && s.status === 'active'
            )
          : undefined) ||
        state.liveStreams.find((s) => s.hostId === target.id && s.status === 'active');

      let autoComment: DbLiveStream['comments'][number] | null = null;
      if (activeLive) {
        const createdComment: DbLiveStream['comments'][number] = {
          id: store.uuid(),
          streamId: activeLive.id,
          userId: me.id,
          username: me.username,
          displayName: memberDisplay,
          avatarUrl: me.avatarUrl || '',
          replyToUsername: null,
          commentType: 'fan_club' as const,
          fanClubLevel: targetTier.level,
          fanClubMemberNumber: existingMembership.memberNumber,
          content: `${memberDisplay} telah bergabung menjadi anggota ke-${existingMembership.memberNumber} Klub Host.`,
          createdAt: nowIso,
        };
        autoComment = createdComment;
        activeLive.comments = [...(activeLive.comments || []).slice(-119), createdComment];
      }

      store.persist();

      broadcastToUser(target.id, 'notification:new', {
        ...notif,
        actorName: memberDisplay,
        actorAvatar: me.avatarUrl,
      });
      broadcastToUser(target.id, 'wallet:updated', {
        userId: target.id,
        balance: creditRes.balance,
      });
      broadcastToUser(me.id, 'wallet:updated', {
        userId: me.id,
        balance: debitRes.balance,
      });
      if (activeLive && autoComment) {
        broadcastToLiveRoom(activeLive.id, 'live:comment', autoComment);
      }

      const payload = {
        hostId: target.id,
        isFanClubMember: true,
        fanClubMembersCount: getHostFanClubCount(target.id, target),
        membership: existingMembership,
        transaction: txRecord,
        coinsBalance: debitRes.balance,
        comment: autoComment,
      };
      if (normalizedReqId) {
        processedFanClubRequests.set(`${me.id}:${target.id}:${normalizedReqId}`, payload);
      }
      res.status(200).json(payload);
    } finally {
      inFlightFanClubOps.delete(opKey);
    }
  });

  app.post('/api/profiles/:id/block', requireAuth, (req: AuthedRequest, res) => {
    const me = req.user!;
    const targetId = String(req.params.id || '').trim();
    if (!targetId) {
      res.status(400).json({ error: 'ID pengguna tidak valid.' });
      return;
    }
    if (targetId === me.id) {
      res.status(400).json({ error: 'Kamu tidak dapat memblokir akunmu sendiri.' });
      return;
    }
    const alreadyBlocked = me.blockedUsers.includes(targetId);
    const forceBlock = req.body?.forceBlock === true;
    const nextBlocked = forceBlock ? true : !alreadyBlocked;
    me.blockedUsers = nextBlocked
      ? alreadyBlocked
        ? me.blockedUsers
        : [...me.blockedUsers, targetId]
      : me.blockedUsers.filter((id) => id !== targetId);
    store.persist();
    res.json({ isBlocked: nextBlocked, blockedUsers: me.blockedUsers });
  });

  app.post('/api/profiles/:id/report', requireAuth, (req: AuthedRequest, res) => {
    const reason = String(req.body?.reason || 'Laporan akun');
    store.getState().reports.push({
      id: store.uuid(),
      reporterId: req.user!.id,
      targetType: 'user',
      targetId: req.params.id,
      reason,
      createdAt: new Date().toISOString(),
    });
    store.persist();
    registerUserReportIntoSecurityQueue({
      reporterId: req.user!.id,
      targetType: 'user',
      targetId: req.params.id,
      reason,
    });
    res.json({ ok: true });
  });

  // INBOX CONVERSATIONS & REALTIME MESSAGES
  app.get('/api/conversations', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const uid = req.user!.id;
    const convs = state.conversations
      .filter((c) => c.participants.includes(uid))
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
      .map((c) => {
        const otherId = c.participants.find((p) => p !== uid) || uid;
        const other = state.users.find((u) => u.id === otherId);
        const msgs = state.messages.filter((m) => m.conversationId === c.id);
        const last = msgs[msgs.length - 1];
        const unreadCount = msgs.filter((m) => m.senderId !== uid && m.status !== 'read').length;
        return {
          id: c.id,
          otherUser: other
            ? { id: other.id, username: other.username, displayName: other.displayName, avatarUrl: other.avatarUrl }
            : { id: otherId, username: 'user', displayName: 'Pengguna JivLaw', avatarUrl: '/icon.svg' },
          lastMessage: last ? (last.messageType === 'text' || last.messageType === 'emoji' ? last.content : `[${last.messageType}]`) : 'Mulai percakapan baru',
          lastMessageAt: c.lastMessageAt,
          unreadCount,
        };
      });

    const availableCreators = state.users
      .filter((u) => u.id !== uid && !req.user!.blockedUsers.includes(u.id))
      .map((u) => store.toPublicProfile(u, uid));

    res.json({ conversations: convs, availableCreators });
  });

  app.post('/api/conversations', requireAuth, (req: AuthedRequest, res) => {
    const { recipientId } = req.body || {};
    const uid = req.user!.id;
    if (!recipientId || recipientId === uid) {
      res.status(400).json({ error: 'Penerima tidak valid.' });
      return;
    }
    const state = store.getState();
    let conv = state.conversations.find(
      (c) => c.participants.includes(uid) && c.participants.includes(String(recipientId))
    );
    if (!conv) {
      conv = {
        id: store.uuid(),
        participants: [uid, String(recipientId)],
        lastMessageAt: new Date().toISOString(),
      };
      state.conversations.unshift(conv);
      store.persist();
    }
    res.json({ conversationId: conv.id });
  });

  app.get('/api/conversations/:id/messages', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const conv = state.conversations.find((c) => c.id === req.params.id && c.participants.includes(req.user!.id));
    if (!conv) {
      res.status(404).json({ error: 'Percakapan tidak ditemukan.' });
      return;
    }
    let changed = false;
    const msgs = state.messages
      .filter((m) => m.conversationId === conv.id)
      .map((m) => {
        if (m.senderId !== req.user!.id && m.status !== 'read') {
          m.status = 'read';
          changed = true;
        }
        const replyMsg = m.replyToId ? state.messages.find((rm) => rm.id === m.replyToId) : null;
        return {
          ...m,
          replyPreview: replyMsg ? replyMsg.content.slice(0, 60) : null,
        };
      });
    if (changed) store.persist();
    res.json({ messages: msgs });
  });

  app.post('/api/conversations/:id/messages', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const conv = state.conversations.find((c) => c.id === req.params.id && c.participants.includes(req.user!.id));
    if (!conv) {
      res.status(404).json({ error: 'Percakapan tidak ditemukan.' });
      return;
    }
    const { content, messageType, mediaUrl, replyToId } = req.body || {};
    const text = String(content || '').trim();
    if (!text && !mediaUrl) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      return;
    }
    const msg = {
      id: store.uuid(),
      conversationId: conv.id,
      senderId: req.user!.id,
      replyToId: replyToId ? String(replyToId) : null,
      messageType: (['text', 'image', 'video', 'emoji'].includes(messageType) ? messageType : 'text') as
        | 'text'
        | 'image'
        | 'video'
        | 'emoji',
      content: text,
      mediaUrl: mediaUrl ? String(mediaUrl) : undefined,
      status: 'delivered' as const,
      createdAt: new Date().toISOString(),
    };
    state.messages.push(msg);
    conv.lastMessageAt = msg.createdAt;

    const recipientId = conv.participants.find((p) => p !== req.user!.id);
    if (recipientId) {
      const notif = {
        id: store.uuid(),
        userId: recipientId,
        actorId: req.user!.id,
        type: 'message' as const,
        title: 'Pesan Baru',
        body: `${req.user!.username}: ${text || '[Media]'}`,
        referenceId: conv.id,
        isRead: false,
        createdAt: msg.createdAt,
      };
      state.notifications.unshift(notif);
      broadcastToUser(recipientId, 'chat:message', msg);
      broadcastToUser(recipientId, 'notification:new', {
        ...notif,
        actorName: req.user!.displayName,
        actorAvatar: req.user!.avatarUrl,
      });
    }
    broadcastToUser(req.user!.id, 'chat:message', msg);
    store.persist();
    if (text) {
      void evaluateContentRisk({
        targetType: 'message',
        targetId: msg.id,
        author: req.user!,
        text,
      });
    }
    res.status(201).json({ message: msg });
  });

  app.delete('/api/conversations/:id', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const conv = state.conversations.find((c) => c.id === req.params.id && c.participants.includes(req.user!.id));
    if (!conv) {
      res.status(404).json({ error: 'Percakapan tidak ditemukan.' });
      return;
    }
    state.conversations = state.conversations.filter((c) => c.id !== conv.id);
    state.messages = state.messages.filter((m) => m.conversationId !== conv.id);
    store.persist();
    res.json({ ok: true });
  });

  // NOTIFICATIONS
  app.get('/api/notifications', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    const list = state.notifications
      .filter((n) => n.userId === req.user!.id)
      .slice(0, 50)
      .map((n) => {
        const actor = n.actorId ? state.users.find((u) => u.id === n.actorId) : null;
        return {
          ...n,
          actorName: actor?.displayName || 'JivLaw',
          actorAvatar: actor?.avatarUrl || '/icon.svg',
        };
      });
    res.json({ notifications: list });
  });

  app.post('/api/notifications/read', requireAuth, (req: AuthedRequest, res) => {
    const state = store.getState();
    for (const n of state.notifications) {
      if (n.userId === req.user!.id) n.isRead = true;
    }
    store.persist();
    res.json({ ok: true });
  });

  // LIVE STREAMING ROOMS (Real WebSocket rooms + optional Supabase Realtime sync)
  app.get('/api/live', (req: AuthedRequest, res) => {
    sweepExpiredPkSessions();
    sweepExpiredGuestInvites();
    const state = store.getState();
    const viewerId = req.user?.id || null;
    const active = state.liveStreams
      .filter((s) => {
        if (s.status !== 'active') return false;
        if (viewerId && s.blockedUserIds?.includes(viewerId)) return false;
        if (s.privacy === 'private' && s.hostId !== viewerId) return false;
        if (s.privacy === 'followers' && s.hostId !== viewerId) {
          const host = state.users.find((u) => u.id === s.hostId);
          if (!viewerId || !host?.followers.includes(viewerId)) return false;
        }
        return true;
      })
      .map((s) => {
        const host = state.users.find((u) => u.id === s.hostId);
        const viewers = s.viewerIds
          .map((vid) => state.users.find((u) => u.id === vid))
          .filter(Boolean)
          .map((u) => ({
            id: u!.id,
            username: u!.username,
            displayName: u!.displayName,
            avatarUrl: u!.avatarUrl,
          }));
        const hydratedComments = (s.comments || []).map((c) => {
          const author = state.users.find((u) => u.id === c.userId);
          return {
            ...c,
            displayName:
              c.displayName ||
              (author
                ? resolveSenderNickname(author.displayName, author.username, 'Penonton')
                : resolveSenderNickname(c.username, undefined, 'Penonton')),
            avatarUrl: author?.avatarUrl || c.avatarUrl || '',
          };
        });
          const streamChests = (state.treasureChests || [])
            .filter((c) => c.streamId === s.id)
            .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
          const activeOrClaimableChest =
            streamChests.find((c) => c.status === 'active') ||
            streamChests.find(
              (c) =>
                c.status === 'opened' &&
                !c.remainingStarsRefunded &&
                Math.max(0, Math.floor(c.budgetStars) - Math.floor(c.totalDistributedStars || 0)) > 0
            );
          const multiGuest = ensureMultiGuestConfig(s);
          const guestInvites = getActiveInvitesForStream(s);
          const decoratedGuests = s.guests.map((g) => decorateGuestParticipant(s, g, viewerId));
          return {
            ...s,
            guests: decoratedGuests,
            multiGuest,
            guestInvites,
            hostMicMuted: Boolean(s.hostMicMuted),
            hostCamOff: Boolean(s.hostCamOff),
            pkState: decoratePkStateWithLatestWins(s),
            comments: hydratedComments,
            viewerCount: s.viewerIds.length,
            viewerPeak: Math.max(s.viewerPeak || 1, s.viewerIds.length),
            viewers,
            activeTreasureChest: activeOrClaimableChest
              ? sanitizeTreasureChestForViewer(activeOrClaimableChest, viewerId)
              : null,
            host: host
              ? (() => {
                  const myFc = resolveOrBackfillFanClubMembership(host, viewerId);
                  return {
                    id: host.id,
                    username: host.username,
                    displayName: host.displayName,
                    avatarUrl: host.avatarUrl,
                    isFollowing: viewerId ? host.followers.includes(viewerId) : false,
                    isFanClubMember: Boolean(myFc),
                    fanClubMembersCount: getHostFanClubCount(host.id, host),
                    myFanClubMembership: myFc,
                    pkWins: getHostPkWins(host.id),
                  };
                })()
              : {
                  id: s.hostId,
                  username: 'host',
                  displayName: 'Host Live',
                  avatarUrl: '/favicon.png',
                  isFollowing: false,
                  isFanClubMember: false,
                  fanClubMembersCount: 0,
                  myFanClubMembership: null,
                  pkWins: getHostPkWins(s.hostId),
                },
          };
        });
    res.json({
      streams: active,
      serverNow: new Date().toISOString(),
      streamCdnConfigured: Boolean(process.env.VITE_LIVE_RTMP_INGEST_URL && process.env.LIVE_STREAM_PROVIDER_KEY),
    });
  });

  app.post('/api/live/start', requireAuth, (req: AuthedRequest, res) => {
    const {
      title,
      category,
      coverUrl,
      privacy,
      allowComments,
      allowGuests,
      filterPreset,
      effectPreset,
      virtualBg,
      beautyEnabled,
      multiGuestEnabled,
      multiGuestBoxCount,
      multiGuestLayoutMode,
    } = req.body || {};
    const state = store.getState();
    const safePrivacy: 'public' | 'followers' | 'private' =
      privacy === 'followers' || privacy === 'private' ? privacy : 'public';
    const initialBoxCount = normalizeMultiGuestBoxCount(multiGuestBoxCount ?? 4);
    const initialLayoutMode = normalizeMultiGuestLayoutMode(multiGuestLayoutMode);
    const initialMultiGuestEnabled = Boolean(multiGuestEnabled);
    const stream: DbLiveStream = {
      id: store.uuid(),
      hostId: req.user!.id,
      title: String(title || `Siaran Langsung ${req.user!.displayName}`).slice(0, 100),
      category: String(category || 'LIVE Populer').slice(0, 40),
      coverUrl: String(coverUrl || req.user!.avatarUrl || ''),
      privacy: safePrivacy,
      allowComments: allowComments !== false,
      allowGuests: allowGuests !== false,
      filterPreset: String(filterPreset || 'aurora'),
      effectPreset: String(effectPreset || 'none'),
      virtualBg: String(virtualBg || 'none'),
      beautyEnabled: beautyEnabled !== false,
      status: 'active' as const,
      viewerIds: [req.user!.id],
      viewerPeak: 1,
      totalLikes: 0,
      userTapCounts: {},
      totalGiftsCoins: 0,
      giftsCount: 0,
      blockedUserIds: [],
      guests: [],
      guestRequests: [],
      guestInvites: [],
      guestStarsByUserId: {},
      multiGuest: {
        enabled: initialMultiGuestEnabled,
        boxCount: initialBoxCount,
        layoutMode: initialLayoutMode,
        focusedParticipantId: null,
        slots: buildDefaultMultiGuestSlots(initialBoxCount, req.user!.id, []),
        updatedAt: new Date().toISOString(),
      },
      hostMicMuted: false,
      hostCamOff: false,
      pkState: null,
      comments: [],
      startedAt: new Date().toISOString(),
    };
    state.liveStreams.unshift(stream);

    // Notify followers (unless private)
    if (safePrivacy !== 'private') {
      for (const followerId of req.user!.followers) {
        const notif = {
          id: store.uuid(),
          userId: followerId,
          actorId: req.user!.id,
          type: 'live' as const,
          title: 'Siaran Live Dimulai',
          body: `${req.user!.displayName} sedang Live: ${stream.title}`,
          referenceId: stream.id,
          isRead: false,
          createdAt: stream.startedAt,
        };
        state.notifications.unshift(notif);
        broadcastToUser(followerId, 'notification:new', {
          ...notif,
          actorName: req.user!.displayName,
          actorAvatar: req.user!.avatarUrl,
        });
      }
    }

    store.persist();
    const hydrated = {
      ...stream,
      viewerCount: stream.viewerIds.length,
      viewers: [
        {
          id: req.user!.id,
          username: req.user!.username,
          displayName: req.user!.displayName,
          avatarUrl: req.user!.avatarUrl,
        },
      ],
      host: {
        id: req.user!.id,
        username: req.user!.username,
        displayName: req.user!.displayName,
        avatarUrl: req.user!.avatarUrl,
        isFollowing: false,
        isFanClubMember: false,
        fanClubMembersCount: getHostFanClubCount(req.user!.id, req.user!),
        myFanClubMembership: null,
        pkWins: getHostPkWins(req.user!.id),
      },
    };
    broadcastToAll('live:started', hydrated);
    res.status(201).json({ stream: hydrated });
  });

  app.post('/api/live/:id/settings', requireAuth, (req: AuthedRequest, res) => {
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak ditemukan.' });
      return;
    }
    if (stream.hostId !== req.user!.id) {
      res.status(403).json({ error: 'Hanya host yang dapat mengubah pengaturan LIVE.' });
      return;
    }
    const { filterPreset, effectPreset, virtualBg, beautyEnabled, allowComments, allowGuests, privacy } =
      req.body || {};
    if (typeof filterPreset === 'string') stream.filterPreset = filterPreset;
    if (typeof effectPreset === 'string') stream.effectPreset = effectPreset;
    if (typeof virtualBg === 'string') stream.virtualBg = virtualBg;
    if (typeof beautyEnabled === 'boolean') stream.beautyEnabled = beautyEnabled;
    if (typeof allowComments === 'boolean') stream.allowComments = allowComments;
    if (typeof allowGuests === 'boolean') stream.allowGuests = allowGuests;
    if (privacy === 'public' || privacy === 'followers' || privacy === 'private') stream.privacy = privacy;
    store.persist();

    const patch = {
      streamId: stream.id,
      filterPreset: stream.filterPreset,
      effectPreset: stream.effectPreset,
      virtualBg: stream.virtualBg,
      beautyEnabled: stream.beautyEnabled,
      allowComments: stream.allowComments,
      allowGuests: stream.allowGuests,
      privacy: stream.privacy,
    };
    broadcastToLiveRoom(stream.id, 'live:settings', patch);
    res.json(patch);
  });

  app.post('/api/live/:id/end', requireAuth, async (req: AuthedRequest, res) => {
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id);
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak ditemukan.' });
      return;
    }
    if (stream.hostId !== req.user!.id) {
      res.status(403).json({ error: 'Hanya host yang dapat mengakhiri siaran.' });
      return;
    }
    const activeChestsOnStream = (store.getState().treasureChests || []).filter(
      (c) => c.streamId === stream.id && c.status === 'active'
    );
    for (const chest of activeChestsOnStream) {
      await cancelTreasureChestById(
        chest.id,
        req.user!.id,
        'Siaran LIVE berakhir sebelum countdown peti selesai — STAR dikembalikan.'
      ).catch(() => undefined);
    }
    const openedChestsWithRemainder = (store.getState().treasureChests || []).filter(
      (c) =>
        c.streamId === stream.id &&
        c.status === 'opened' &&
        !c.remainingStarsRefunded &&
        Math.max(0, Math.floor(c.budgetStars) - Math.floor(c.totalDistributedStars || 0)) > 0
    );
    for (const openedChest of openedChestsWithRemainder) {
      await refundRemainingOpenedChestStars(
        openedChest,
        'Siaran LIVE berakhir — sisa STAR yang belum terambil dikembalikan ke pengirim.'
      ).catch(() => undefined);
    }
    if (stream.pkState) {
      if (stream.pkState.active) {
        finalizePkSession(stream, { broadcast: false, persist: false });
      }
      closePkSeriesOnStream(stream, { broadcast: false, persist: false });
    }
    stream.guestInvites = [];
    stream.status = 'ended';
    stream.endedAt = new Date().toISOString();
    const durationSeconds = Math.max(
      1,
      Math.round((new Date(stream.endedAt).getTime() - new Date(stream.startedAt).getTime()) / 1000)
    );
    store.persist();
    broadcastToLiveRoom(stream.id, 'live:ended', { streamId: stream.id });
    res.json({
      summary: {
        id: stream.id,
        title: stream.title,
        category: stream.category || 'LIVE Populer',
        durationSeconds,
        viewerPeak: Math.max(stream.viewerPeak || 1, stream.viewerIds.length),
        totalLikes: stream.totalLikes,
        totalGiftsCoins: stream.totalGiftsCoins,
        giftsCount: stream.giftsCount || 0,
        commentsCount: stream.comments.length,
        startedAt: stream.startedAt,
        endedAt: stream.endedAt,
      },
    });
  });

  app.post('/api/live/:id/comment', requireAuth, (req: AuthedRequest, res) => {
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak aktif.' });
      return;
    }
    if (stream.blockedUserIds?.includes(req.user!.id)) {
      res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini oleh host.' });
      return;
    }
    if (stream.allowComments === false && stream.hostId !== req.user!.id) {
      res.status(403).json({ error: 'Host menonaktifkan komentar untuk sementara.' });
      return;
    }
    const text = String(req.body?.content || '').trim();
    if (!text) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      return;
    }
    const displayName = resolveSenderNickname(
      req.user!.displayName,
      req.user!.username,
      'Penonton'
    );
    const item = {
      id: store.uuid(),
      streamId: stream.id,
      userId: req.user!.id,
      username: req.user!.username,
      displayName,
      avatarUrl: req.user!.avatarUrl || '',
      replyToUsername: req.body?.replyToUsername ? String(req.body.replyToUsername) : null,
      content: text.slice(0, 200),
      createdAt: new Date().toISOString(),
    };
    stream.comments.push(item);
    store.persist();
    broadcastToLiveRoom(stream.id, 'live:comment', item);
    res.status(201).json({ comment: item });
  });

  app.post('/api/live/:id/like', (req: AuthedRequest, res) => {
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak aktif.' });
      return;
    }
    const rawCount = Number(req.body?.count ?? 1);
    const delta = Number.isFinite(rawCount) ? Math.max(1, Math.min(100, Math.floor(rawCount))) : 1;
    const expectedRoundId =
      typeof req.body?.pkRoundId === 'string' && req.body.pkRoundId.trim()
        ? req.body.pkRoundId.trim()
        : null;
    const tapReqId =
      typeof req.body?.requestId === 'string' && req.body.requestId.trim()
        ? req.body.requestId.trim().slice(0, 80)
        : null;
    stream.totalLikes += delta;
    if (!stream.userTapCounts) {
      stream.userTapCounts = {};
    }
    const tapUserKey = req.user?.id ? `user:${req.user.id}` : `guest:${req.ip || 'anon'}`;
    stream.userTapCounts[tapUserKey] = (stream.userTapCounts[tapUserKey] || 0) + delta;
    if (stream.pkState?.active) {
      applyPkTapPoints(
        stream,
        delta,
        expectedRoundId,
        tapReqId ? `${tapUserKey}:${tapReqId}` : null
      );
    }
    store.persist();
    const decoratedPk = decoratePkStateWithLatestWins(stream);
    broadcastToLiveRoom(stream.id, 'live:like', {
      streamId: stream.id,
      totalLikes: stream.totalLikes,
      pkState: decoratedPk,
    });
    res.json({
      totalLikes: stream.totalLikes,
      myTotalTaps: stream.userTapCounts[tapUserKey],
      pkState: decoratedPk,
    });
  });

  app.get('/api/live/gifts', async (_req, res) => {
    const validGifts = MAGIC_LEX_GIFTS.filter((g) => Boolean(g.imageUrl && g.imageUrl.trim()));
    try {
      const allStarGifts = await fetchStarGiftsCatalog();
      const starGifts = allStarGifts.filter((sg) => {
        const matched = findMagicLexGift(sg.nama);
        return Boolean(matched && matched.imageUrl && Number(sg.harga_coin) === matched.coins);
      });
      res.json({ gifts: validGifts, starGifts });
    } catch {
      res.json({ gifts: validGifts, starGifts: [] });
    }
  });

  const processedGiftRequests = new Map<string, Record<string, unknown>>();
  const inFlightGiftRequests = new Set<string>();

  app.post('/api/live/:id/gift', requireAuth, async (req: AuthedRequest, res) => {
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak aktif.' });
      return;
    }
    if (stream.blockedUserIds?.includes(req.user!.id)) {
      res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
      return;
    }
    const { giftCode, starGiftId, count, requestId, pkRoundId, recipientUserId } = req.body || {};
    const expectedPkRoundId =
      typeof pkRoundId === 'string' && pkRoundId.trim() ? pkRoundId.trim() : null;
    const normalizedReqId = typeof requestId === 'string' && requestId.trim() ? requestId.trim().slice(0, 80) : null;
    const giftLockKey = normalizedReqId ? `${req.user!.id}:${stream.id}:${normalizedReqId}` : null;
    if (giftLockKey) {
      const cached = processedGiftRequests.get(giftLockKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }
      if (inFlightGiftRequests.has(giftLockKey)) {
        res.status(409).json({
          code: 'REQUEST_IN_PROGRESS',
          error: 'Hadiah sedang diproses, mohon tunggu sebentar.',
        });
        return;
      }
      inFlightGiftRequests.add(giftLockKey);
    }
    try {

    const rawQty = Number(count ?? 1);
    if (!Number.isFinite(rawQty) || rawQty < 1) {
      res.status(400).json({ error: 'Jumlah hadiah tidak valid.' });
      return;
    }
    const giftCount = Math.max(1, Math.min(99, Math.floor(rawQty)));
    const hostUser = store.getState().users.find((u) => u.id === stream.hostId);
    const requestedRecipientId =
      typeof recipientUserId === 'string' && recipientUserId.trim() ? recipientUserId.trim() : stream.hostId;
    const targetGuest =
      requestedRecipientId !== stream.hostId
        ? stream.guests.find((g) => g.id === requestedRecipientId) || null
        : null;
    if (requestedRecipientId !== stream.hostId && !targetGuest) {
      res.status(404).json({ error: 'Tamu tujuan tidak sedang berada di panggung LIVE.' });
      return;
    }
    const isGuestRecipient = Boolean(targetGuest);
    const targetRecipientId = isGuestRecipient ? targetGuest!.id : stream.hostId;
    const recipientUser =
      (isGuestRecipient
        ? store.getState().users.find((u) => u.id === targetRecipientId)
        : hostUser) || null;
    const senderNickname = resolveSenderNickname(req.user!.displayName, req.user!.username, 'Pengirim');
    const recipientName = resolveSenderNickname(
      recipientUser?.displayName || targetGuest?.displayName,
      recipientUser?.username || targetGuest?.username,
      isGuestRecipient ? 'Tamu LIVE' : 'Host LIVE'
    );
    const createdAt = new Date().toISOString();

    const recordGuestStarsIfNeeded = (addedStars: number): number | undefined => {
      if (!isGuestRecipient || !targetGuest) return undefined;
      if (!stream.guestStarsByUserId || typeof stream.guestStarsByUserId !== 'object') {
        stream.guestStarsByUserId = {};
      }
      const nextStars =
        Math.max(0, Math.floor(stream.guestStarsByUserId[targetGuest.id] ?? targetGuest.starsCount ?? 0)) +
        Math.max(0, Math.floor(addedStars));
      stream.guestStarsByUserId[targetGuest.id] = nextStars;
      targetGuest.starsCount = nextStars;
      return nextStars;
    };

    const appendAndBroadcastGiftComment = (
      giftDisplayName: string,
      qty: number,
      totalStars: number
    ) => {
      const commentItem = {
        id: store.uuid(),
        streamId: stream.id,
        userId: req.user!.id,
        username: req.user!.username,
        displayName: senderNickname,
        avatarUrl: req.user!.avatarUrl || '',
        replyToUsername: null,
        commentType: 'gift' as const,
        content: isGuestRecipient
          ? `${formatGiftActivityComment(senderNickname, giftDisplayName, qty, totalStars)} (untuk ${recipientName})`
          : formatGiftActivityComment(senderNickname, giftDisplayName, qty, totalStars),
        createdAt,
      };
      stream.comments = [...(stream.comments || []).slice(-119), commentItem];
      broadcastToLiveRoom(stream.id, 'live:comment', commentItem);
      return commentItem;
    };

    // If starGiftId is specified and Supabase service role is active, execute atomic Supabase transfer
    if (starGiftId && getServerSupabaseConfig().hasServiceRole) {
      try {
        if (targetRecipientId === req.user!.id) {
          res.status(400).json({
            code: 'INVALID_RECEIVER',
            error: 'Tidak dapat mengirim hadiah ke akun Anda sendiri.',
          });
          return;
        }
        const result = await sendStarGiftAtomically({
          senderUser: req.user!,
          receiverUser: recipientUser,
          giftId: String(starGiftId),
          quantity: giftCount,
        });
        if (!result.ok) {
          res.status(result.status).json({
            code: result.code,
            error: result.error,
            coinsBalance: result.balance,
            required: result.required,
          });
          return;
        }

        const matchedVisual = findMagicLexGift(String(giftCode || 'crystal_star')) || MAGIC_LEX_GIFTS[0];
        const tierInfo = getGiftTierInfo(result.gift.harga_coin);
        const giftEventId = store.uuid();
        stream.totalGiftsCoins += result.totalCoins;
        stream.giftsCount = (stream.giftsCount || 0) + result.quantity;
        const guestStarsCount = recordGuestStarsIfNeeded(result.totalCoins);
        void recordLiveGiftRevenueSplit({
          sourceId: giftEventId,
          liveSessionId: stream.id,
          senderUser: req.user!,
          hostUser: recipientUser,
          hostSupabaseId: result.receiverSupabaseId,
          giftId: String(starGiftId),
          giftName: result.gift.nama,
          starQuantity: result.quantity,
          grossAmount: result.totalCoins,
          providerFee: 0,
        }).catch(() => undefined);
        if (!isGuestRecipient && stream.pkState?.active) {
          applyPkGiftPoints(
            stream,
            {
              id: giftEventId,
              requestId: normalizedReqId,
              senderId: req.user!.id,
              senderName: senderNickname,
              giftCode: matchedVisual.code,
              giftName: result.gift.nama,
              giftCount: result.quantity,
              coins: result.totalCoins,
              createdAt,
            },
            expectedPkRoundId
          );
        }

        const giftEvent = {
          id: giftEventId,
          streamId: stream.id,
          senderId: req.user!.id,
          senderName: senderNickname,
          senderUsername: req.user!.username,
          senderAvatar: req.user!.avatarUrl,
          recipientId: targetRecipientId,
          recipientName,
          giftCode: matchedVisual.code,
          giftName: result.gift.nama,
          giftImageUrl: matchedVisual.imageUrl,
          unitCoins: result.gift.harga_coin,
          coinValue: result.totalCoins,
          giftCount: result.quantity,
          category: matchedVisual.category,
          tier: tierInfo.tier,
          isMagicLexSpecial: Boolean(matchedVisual.isMagicLexSpecial),
          guestStarsCount,
          createdAt,
        };

        if (targetRecipientId !== req.user!.id) {
          const recNotif = {
            id: store.uuid(),
            userId: targetRecipientId,
            actorId: req.user!.id,
            type: 'gift' as const,
            title: `Hadiah: ${result.gift.nama}`,
            body: `${req.user!.displayName} mengirim ${result.quantity}x ${result.gift.nama} (+${result.totalCoins.toLocaleString('id-ID')} koin).`,
            referenceId: stream.id,
            isRead: false,
            createdAt,
          };
          store.getState().notifications.unshift(recNotif);
          broadcastToUser(targetRecipientId, 'notification:new', {
            ...recNotif,
            actorName: req.user!.displayName,
            actorAvatar: req.user!.avatarUrl,
          });
          broadcastToUser(targetRecipientId, 'wallet:updated', { userId: targetRecipientId });
        }

        const giftComment = appendAndBroadcastGiftComment(
          result.gift.nama,
          result.quantity,
          result.totalCoins
        );
        store.persist();
        const decoratedPk = decoratePkStateWithLatestWins(stream);
        broadcastToLiveRoom(stream.id, 'live:gift', {
          ...giftEvent,
          totalGiftsCoins: stream.totalGiftsCoins,
          giftsCount: stream.giftsCount,
          guestStarsCount,
          pkState: decoratedPk,
        });
        if (isGuestRecipient) {
          broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
        }
        broadcastToUser(req.user!.id, 'wallet:updated', {
          userId: req.user!.id,
          balance: result.senderBalance,
        });

        const payload = {
          gift: giftEvent,
          giftComment,
          requestId: normalizedReqId,
          coinsBalance: result.senderBalance,
          totalGiftsCoins: stream.totalGiftsCoins,
          giftsCount: stream.giftsCount,
          guestStarsCount,
          pkState: decoratedPk,
        };
        if (normalizedReqId) {
          processedGiftRequests.set(`${req.user!.id}:${stream.id}:${normalizedReqId}`, payload);
        }
        res.status(201).json(payload);
        return;
      } catch (err) {
        res.status(500).json({ error: (err as Error).message || 'Gagal mengirim hadiah.' });
        return;
      }
    }

    // Legacy giftCode flow mapped cleanly against real star_wallets if service role active
    const giftDef = findMagicLexGift(String(giftCode || ''));
    if (!giftDef) {
      res.status(400).json({ error: 'Hadiah virtual tidak ditemukan pada katalog.' });
      return;
    }
    const unitCoins = giftDef.coins;
    const coins = unitCoins * giftCount;
    const tierInfo = getGiftTierInfo(unitCoins);

    // Check real Supabase star_wallets balance first when Supabase service role is active
    const sbCfg = getServerSupabaseConfig();
    if (sbCfg.hasServiceRole) {
      try {
        const catalog = await fetchStarGiftsCatalog();
        const matchingStarGift = catalog.find(
          (g) =>
            g.nama.toLowerCase() === giftDef.name.toLowerCase() &&
            Number(g.harga_coin) === unitCoins
        );
        const senderSupaId = await resolveSupabaseUserIdForDbUser(req.user!);
        const wallet = await getOrEnsureStarWalletBySupabaseId(senderSupaId);
        if (wallet.balance < coins) {
          res.status(402).json({
            code: 'INSUFFICIENT_BALANCE',
            error: 'Saldo tidak cukup, Top Up dulu',
            coinsBalance: wallet.balance,
            required: coins,
          });
          return;
        }
        if (targetRecipientId === req.user!.id) {
          res.status(400).json({
            code: 'INVALID_RECEIVER',
            error: 'Tidak dapat mengirim hadiah ke akun Anda sendiri.',
          });
          return;
        }
        if (matchingStarGift && recipientUser && recipientUser.id !== req.user!.id) {
          const sent = await sendStarGiftAtomically({
            senderUser: req.user!,
            receiverUser: recipientUser,
            giftId: matchingStarGift.id,
            quantity: giftCount,
          });
          if (!sent.ok) {
            res.status(sent.status).json({
              code: sent.code,
              error: sent.error,
              coinsBalance: sent.balance,
              required: sent.required,
            });
            return;
          }
          const giftEventId = store.uuid();
          stream.totalGiftsCoins += sent.totalCoins;
          stream.giftsCount = (stream.giftsCount || 0) + giftCount;
          const guestStarsCount = recordGuestStarsIfNeeded(sent.totalCoins);
          const giftEvent = {
            id: giftEventId,
            streamId: stream.id,
            senderId: req.user!.id,
            senderName: senderNickname,
            senderUsername: req.user!.username,
            senderAvatar: req.user!.avatarUrl,
            recipientId: targetRecipientId,
            recipientName,
            giftCode: giftDef.code,
            giftName: sent.gift.nama,
            giftImageUrl: giftDef.imageUrl,
            unitCoins: sent.gift.harga_coin,
            coinValue: sent.totalCoins,
            giftCount,
            category: giftDef.category,
            tier: tierInfo.tier,
            isMagicLexSpecial: Boolean(giftDef.isMagicLexSpecial),
            guestStarsCount,
            createdAt,
          };
          const recNotif = {
            id: store.uuid(),
            userId: targetRecipientId,
            actorId: req.user!.id,
            type: 'gift' as const,
            title: `Hadiah: ${sent.gift.nama}`,
            body: `${req.user!.displayName} mengirim ${giftCount}x ${sent.gift.nama} (+${sent.totalCoins.toLocaleString('id-ID')} koin).`,
            referenceId: stream.id,
            isRead: false,
            createdAt,
          };
          store.getState().notifications.unshift(recNotif);
          broadcastToUser(targetRecipientId, 'notification:new', {
            ...recNotif,
            actorName: req.user!.displayName,
            actorAvatar: req.user!.avatarUrl,
          });
          broadcastToUser(targetRecipientId, 'wallet:updated', { userId: targetRecipientId });

          if (!isGuestRecipient && stream.pkState?.active) {
            applyPkGiftPoints(
              stream,
              {
                id: giftEventId,
                requestId: normalizedReqId,
                senderId: req.user!.id,
                senderName: senderNickname,
                giftCode: giftDef.code,
                giftName: sent.gift.nama,
                giftCount,
                coins: sent.totalCoins,
                createdAt,
              },
              expectedPkRoundId
            );
          }
          const giftComment = appendAndBroadcastGiftComment(
            sent.gift.nama,
            giftCount,
            sent.totalCoins
          );
          store.persist();
          const decoratedPk = decoratePkStateWithLatestWins(stream);
          broadcastToLiveRoom(stream.id, 'live:gift', {
            ...giftEvent,
            totalGiftsCoins: stream.totalGiftsCoins,
            giftsCount: stream.giftsCount,
            guestStarsCount,
            pkState: decoratedPk,
          });
          if (isGuestRecipient) {
            broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
          }
          broadcastToUser(req.user!.id, 'wallet:updated', {
            userId: req.user!.id,
            balance: sent.senderBalance,
          });
          const payload = {
            gift: giftEvent,
            giftComment,
            requestId: normalizedReqId,
            coinsBalance: sent.senderBalance,
            totalGiftsCoins: stream.totalGiftsCoins,
            giftsCount: stream.giftsCount,
            guestStarsCount,
            pkState: decoratedPk,
          };
          if (normalizedReqId) {
            processedGiftRequests.set(`${req.user!.id}:${stream.id}:${normalizedReqId}`, payload);
          }
          res.status(201).json(payload);
          return;
        }
        const fallbackReceiverSupaId =
          !recipientUser && /^[0-9a-f-]{36}$/i.test(targetRecipientId) ? targetRecipientId : undefined;
        if ((recipientUser || fallbackReceiverSupaId) && targetRecipientId !== req.user!.id) {
          const sent = await sendCatalogGiftAtomically({
            senderUser: req.user!,
            receiverUser: recipientUser,
            receiverSupabaseId: fallbackReceiverSupaId,
            giftCode: giftDef.code,
            giftName: giftDef.name,
            unitCoins,
            quantity: giftCount,
          });
          if (!sent.ok) {
            res.status(sent.status).json({
              code: sent.code,
              error: sent.error,
              coinsBalance: sent.balance,
              required: sent.required,
            });
            return;
          }
          const giftEventId = store.uuid();
          stream.totalGiftsCoins += sent.totalCoins;
          stream.giftsCount = (stream.giftsCount || 0) + sent.quantity;
          const guestStarsCount = recordGuestStarsIfNeeded(sent.totalCoins);
          void recordLiveGiftRevenueSplit({
            sourceId: giftEventId,
            liveSessionId: stream.id,
            senderUser: req.user!,
            hostUser: recipientUser,
            hostSupabaseId: sent.receiverSupabaseId,
            giftId: giftDef.code,
            giftName: giftDef.name,
            starQuantity: sent.quantity,
            grossAmount: sent.totalCoins,
            providerFee: 0,
          }).catch(() => undefined);
          const giftEvent = {
            id: giftEventId,
            streamId: stream.id,
            senderId: req.user!.id,
            senderName: senderNickname,
            senderUsername: req.user!.username,
            senderAvatar: req.user!.avatarUrl,
            recipientId: targetRecipientId,
            recipientName,
            giftCode: giftDef.code,
            giftName: giftDef.name,
            giftImageUrl: giftDef.imageUrl,
            unitCoins,
            coinValue: sent.totalCoins,
            giftCount: sent.quantity,
            category: giftDef.category,
            tier: tierInfo.tier,
            isMagicLexSpecial: Boolean(giftDef.isMagicLexSpecial),
            guestStarsCount,
            createdAt,
          };
          const recNotif = {
            id: store.uuid(),
            userId: targetRecipientId,
            actorId: req.user!.id,
            type: 'gift' as const,
            title: `Hadiah: ${giftDef.name}`,
            body: `${req.user!.displayName} mengirim ${sent.quantity}x ${giftDef.name} (+${sent.totalCoins.toLocaleString('id-ID')} koin).`,
            referenceId: stream.id,
            isRead: false,
            createdAt,
          };
          store.getState().notifications.unshift(recNotif);
          broadcastToUser(targetRecipientId, 'notification:new', {
            ...recNotif,
            actorName: req.user!.displayName,
            actorAvatar: req.user!.avatarUrl,
          });
          broadcastToUser(targetRecipientId, 'wallet:updated', { userId: targetRecipientId });

          if (!isGuestRecipient && stream.pkState?.active) {
            applyPkGiftPoints(
              stream,
              {
                id: giftEventId,
                requestId: normalizedReqId,
                senderId: req.user!.id,
                senderName: senderNickname,
                giftCode: giftDef.code,
                giftName: giftDef.name,
                giftCount: sent.quantity,
                coins: sent.totalCoins,
                createdAt,
              },
              expectedPkRoundId
            );
          }
          const giftComment = appendAndBroadcastGiftComment(
            giftDef.name,
            sent.quantity,
            sent.totalCoins
          );
          store.persist();
          const decoratedPk = decoratePkStateWithLatestWins(stream);
          broadcastToLiveRoom(stream.id, 'live:gift', {
            ...giftEvent,
            totalGiftsCoins: stream.totalGiftsCoins,
            giftsCount: stream.giftsCount,
            guestStarsCount,
            pkState: decoratedPk,
          });
          if (isGuestRecipient) {
            broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
          }
          broadcastToUser(req.user!.id, 'wallet:updated', {
            userId: req.user!.id,
            balance: sent.senderBalance,
          });
          const payload = {
            gift: giftEvent,
            giftComment,
            requestId: normalizedReqId,
            coinsBalance: sent.senderBalance,
            totalGiftsCoins: stream.totalGiftsCoins,
            giftsCount: stream.giftsCount,
            guestStarsCount,
            pkState: decoratedPk,
          };
          if (normalizedReqId) {
            processedGiftRequests.set(`${req.user!.id}:${stream.id}:${normalizedReqId}`, payload);
          }
          res.status(201).json(payload);
          return;
        }
      } catch (err) {
        res.status(500).json({ error: (err as Error).message });
        return;
      }
    }

    // Local store fallback when Supabase service role is not configured
    if (targetRecipientId === req.user!.id) {
      res.status(400).json({
        code: 'INVALID_RECEIVER',
        error: 'Tidak dapat mengirim hadiah ke akun Anda sendiri.',
      });
      return;
    }

    const senderWallet = store.ensureWallet(req.user!.id);
    if (senderWallet.coinsBalance < coins) {
      res.status(402).json({
        code: 'INSUFFICIENT_BALANCE',
        error: 'Saldo tidak cukup, Top Up dulu',
        coinsBalance: senderWallet.coinsBalance,
        required: coins,
      });
      return;
    }

    senderWallet.coinsBalance -= coins;
    senderWallet.transactions = [
      {
        id: store.uuid(),
        type: 'gift_sent',
        amountCoins: -coins,
        description: `Mengirim ${giftCount}x ${giftDef.name} ke ${recipientName}`,
        status: 'demo_completed',
        createdAt,
      },
      ...senderWallet.transactions.slice(0, 199),
    ];

    if (recipientUser && recipientUser.id !== req.user!.id) {
      const recWallet = store.ensureWallet(recipientUser.id);
      recWallet.coinsBalance += coins;
      recWallet.liveEarningsCoins += coins;
      recWallet.transactions = [
        {
          id: store.uuid(),
          type: 'gift_received',
          amountCoins: coins,
          description: `Menerima ${giftCount}x ${giftDef.name} dari ${senderNickname}`,
          status: 'demo_completed',
          createdAt,
        },
        ...recWallet.transactions.slice(0, 199),
      ];

      const recNotif = {
        id: store.uuid(),
        userId: targetRecipientId,
        actorId: req.user!.id,
        type: 'gift' as const,
        title: `Hadiah: ${giftDef.name}`,
        body: `${req.user!.displayName} mengirim ${giftCount}x ${giftDef.name} (+${coins.toLocaleString('id-ID')} koin).`,
        referenceId: stream.id,
        isRead: false,
        createdAt,
      };
      store.getState().notifications.unshift(recNotif);
      broadcastToUser(targetRecipientId, 'notification:new', {
        ...recNotif,
        actorName: req.user!.displayName,
        actorAvatar: req.user!.avatarUrl,
      });
      broadcastToUser(targetRecipientId, 'wallet:updated', {
        userId: targetRecipientId,
        balance: recWallet.coinsBalance,
      });
    }

    const giftEventId = store.uuid();
    stream.totalGiftsCoins += coins;
    stream.giftsCount = (stream.giftsCount || 0) + giftCount;
    const guestStarsCount = recordGuestStarsIfNeeded(coins);
    const giftEvent = {
      id: giftEventId,
      streamId: stream.id,
      senderId: req.user!.id,
      senderName: senderNickname,
      senderUsername: req.user!.username,
      senderAvatar: req.user!.avatarUrl,
      recipientId: targetRecipientId,
      recipientName,
      giftCode: giftDef.code,
      giftName: giftDef.name,
      giftImageUrl: giftDef.imageUrl,
      unitCoins,
      coinValue: coins,
      giftCount,
      category: giftDef.category,
      tier: tierInfo.tier,
      isMagicLexSpecial: Boolean(giftDef.isMagicLexSpecial),
      guestStarsCount,
      createdAt,
    };

    if (!isGuestRecipient && stream.pkState?.active) {
      applyPkGiftPoints(
        stream,
        {
          id: giftEventId,
          requestId: normalizedReqId,
          senderId: req.user!.id,
          senderName: senderNickname,
          giftCode: giftDef.code,
          giftName: giftDef.name,
          giftCount,
          coins,
          createdAt,
        },
        expectedPkRoundId
      );
    }
    const giftComment = appendAndBroadcastGiftComment(giftDef.name, giftCount, coins);
    store.persist();

    const decoratedPk = decoratePkStateWithLatestWins(stream);
    broadcastToLiveRoom(stream.id, 'live:gift', {
      ...giftEvent,
      totalGiftsCoins: stream.totalGiftsCoins,
      giftsCount: stream.giftsCount,
      guestStarsCount,
      pkState: decoratedPk,
    });
    if (isGuestRecipient) {
      broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
    }
    broadcastToUser(req.user!.id, 'wallet:updated', {
      userId: req.user!.id,
      balance: senderWallet.coinsBalance,
    });

    const payload = {
      gift: giftEvent,
      giftComment,
      requestId: normalizedReqId,
      coinsBalance: senderWallet.coinsBalance,
      totalGiftsCoins: stream.totalGiftsCoins,
      giftsCount: stream.giftsCount,
      guestStarsCount,
      pkState: decoratedPk,
    };
    if (normalizedReqId) {
      processedGiftRequests.set(`${req.user!.id}:${stream.id}:${normalizedReqId}`, payload);
    }
    res.status(201).json(payload);
    } finally {
      if (giftLockKey) {
        inFlightGiftRequests.delete(giftLockKey);
      }
    }
  });

  // =========================================================================
  // JIVLO TREASURE CHEST (PETI HADIAH STAR) — CSPRNG Uneven Draw & Escrow
  // =========================================================================
  const settlingTreasureChestIds = new Set<string>();
  const claimingTreasureChestIds = new Set<string>();
  const processedChestCreateRequests = new Map<string, Record<string, unknown>>();
  const processedChestTapRequests = new Map<
    string,
    { chestId: string; userId: string; acceptedTaps: number; myTapCount: number; createdAtMs: number }
  >();
  const chestTapBuckets = new Map<string, { tokens: number; lastRefillMs: number }>();

  function getChestRemainingStars(chest: {
    status: string;
    budgetStars: number;
    totalDistributedStars?: number;
    remainingStarsRefunded?: boolean;
  }): number {
    if (chest.status === 'cancelled' || chest.remainingStarsRefunded) return 0;
    return Math.max(0, Math.floor(chest.budgetStars) - Math.floor(chest.totalDistributedStars || 0));
  }

  async function refundRemainingOpenedChestStars(
    chest: NonNullable<ReturnType<typeof ensureTreasureChestStateArrays>['treasureChests'][number]>,
    reason: string
  ) {
    if (chest.status !== 'opened' || chest.remainingStarsRefunded) return;
    const remaining = getChestRemainingStars(chest);
    chest.remainingStarsRefunded = true;
    const state = ensureTreasureChestStateArrays();
    if (remaining <= 0) {
      store.persist();
      return;
    }
    const creator = state.users.find((u) => u.id === chest.creatorId);
    if (creator) {
      const refundRes = await mutateUserStarBalanceAuthoritative({
        user: creator,
        deltaStars: remaining,
        txType: 'chest_refund',
        description: `Pengembalian sisa ${remaining.toLocaleString('id-ID')} STAR Peti Hadiah Jivlo`,
        referenceId: chest.id,
        transaksiKoinType: 'CHEST_REFUND',
        mutateLocalWallet: mutateLocalChestWallet,
      }).catch(() => null);
      if (refundRes && refundRes.ok) {
        state.treasureChestAuditLogs.unshift(
          buildTreasureChestAuditEntry({
            id: store.uuid(),
            chestId: chest.id,
            streamId: chest.streamId,
            action: 'unclaimed_refunded',
            actorId: chest.creatorId,
            amountStars: remaining,
            details: reason,
            createdAt: new Date().toISOString(),
          })
        );
        broadcastToUser(chest.creatorId, 'wallet:updated', {
          userId: chest.creatorId,
          balance: refundRes.balance,
        });
      }
    }
    store.persist();
    broadcastToLiveRoom(chest.streamId, 'live:chest_updated', {
      streamId: chest.streamId,
      chest: sanitizeTreasureChestForViewer(chest, null),
      serverNow: new Date().toISOString(),
    });
  }

  function pruneChestTapCaches(nowMs: number) {
    if (processedChestTapRequests.size > 4000) {
      for (const [k, entry] of processedChestTapRequests) {
        if (nowMs - entry.createdAtMs > 10 * 60_000 || processedChestTapRequests.size > 3000) {
          processedChestTapRequests.delete(k);
        }
        if (processedChestTapRequests.size <= 2500) break;
      }
    }
    if (chestTapBuckets.size > 2000) {
      for (const [k, bucket] of chestTapBuckets) {
        if (nowMs - bucket.lastRefillMs > 10 * 60_000) {
          chestTapBuckets.delete(k);
        }
      }
    }
  }

  function ensureTreasureChestStateArrays() {
    const state = store.getState();
    if (!Array.isArray(state.treasureChests)) state.treasureChests = [];
    if (!Array.isArray(state.treasureChestAuditLogs)) state.treasureChestAuditLogs = [];
    return state as typeof state & {
      treasureChests: NonNullable<typeof state.treasureChests>;
      treasureChestAuditLogs: NonNullable<typeof state.treasureChestAuditLogs>;
    };
  }

  function mutateLocalChestWallet(
    userId: string,
    deltaStars: number,
    txType: string,
    description: string
  ): { ok: true; balance: number } | { ok: false; balance: number; error: string } {
    const wallet = store.ensureWallet(userId);
    if (wallet.coinsBalance + deltaStars < 0) {
      return {
        ok: false,
        balance: wallet.coinsBalance,
        error: 'Saldo STAR tidak cukup, Top Up dulu.',
      };
    }
    wallet.coinsBalance += deltaStars;
    if (deltaStars > 0 && txType === 'chest_won') {
      wallet.liveEarningsCoins += deltaStars;
    }
    const mappedType:
      | 'gift_received'
      | 'gift_sent'
      | 'creator_reward'
      | 'live_income' =
      deltaStars < 0
        ? 'gift_sent'
        : txType === 'chest_won'
        ? 'gift_received'
        : 'creator_reward';
    wallet.transactions = [
      {
        id: store.uuid(),
        type: mappedType,
        amountCoins: deltaStars,
        description,
        status: 'demo_completed',
        createdAt: new Date().toISOString(),
      },
      ...wallet.transactions.slice(0, 199),
    ];
    return { ok: true, balance: wallet.coinsBalance };
  }

  async function cancelTreasureChestById(
    chestId: string,
    actorId: string,
    reason = 'Peti Hadiah Jivlo dibatalkan sebelum pengundian.'
  ): Promise<
    | { ok: true; chest: ReturnType<typeof sanitizeTreasureChestForViewer>; balance?: number }
    | { ok: false; status: number; error: string }
  > {
    if (settlingTreasureChestIds.has(chestId)) {
      return { ok: false, status: 409, error: 'Peti sedang diundi, tidak dapat dibatalkan.' };
    }
    const state = ensureTreasureChestStateArrays();
    const chest = state.treasureChests.find((c) => c.id === chestId);
    if (!chest) {
      return { ok: false, status: 404, error: 'Peti hadiah tidak ditemukan.' };
    }
    if (chest.status !== 'active') {
      return { ok: false, status: 409, error: 'Peti hadiah sudah selesai atau dibatalkan.' };
    }
    const endsAtMs = Date.parse(chest.endsAt);
    if (Number.isFinite(endsAtMs) && Date.now() >= endsAtMs) {
      return { ok: false, status: 409, error: 'Countdown telah berakhir — peti siap dibuka kunci.' };
    }

    settlingTreasureChestIds.add(chestId);
    try {
      const nowIso = new Date().toISOString();
      chest.status = 'cancelled';
      chest.cancelledAt = nowIso;

      const creator = state.users.find((u) => u.id === chest.creatorId);
      let refundedBalance: number | undefined;
      if (creator) {
        const refundRes = await mutateUserStarBalanceAuthoritative({
          user: creator,
          deltaStars: chest.budgetStars,
          txType: 'chest_refund',
          description: `Pengembalian ${chest.budgetStars.toLocaleString('id-ID')} STAR dari Peti Hadiah Jivlo`,
          referenceId: chest.id,
          transaksiKoinType: 'CHEST_REFUND',
          mutateLocalWallet: mutateLocalChestWallet,
        }).catch(() => null);
        if (refundRes && refundRes.ok) {
          refundedBalance = refundRes.balance;
        }
      }

      state.treasureChestAuditLogs.unshift(
        buildTreasureChestAuditEntry({
          id: store.uuid(),
          chestId: chest.id,
          streamId: chest.streamId,
          action: 'cancelled_refunded',
          actorId,
          amountStars: chest.budgetStars,
          details: reason,
          createdAt: nowIso,
        })
      );
      state.treasureChestAuditLogs = state.treasureChestAuditLogs.slice(0, 500);
      store.persist();

      if (typeof refundedBalance === 'number') {
        broadcastToUser(chest.creatorId, 'wallet:updated', {
          userId: chest.creatorId,
          balance: refundedBalance,
        });
      }
      const sanitized = sanitizeTreasureChestForViewer(chest, actorId);
      broadcastToLiveRoom(chest.streamId, 'live:chest_cancelled', {
        streamId: chest.streamId,
        chest: sanitizeTreasureChestForViewer(chest, null),
        serverNow: nowIso,
      });
      return { ok: true, chest: sanitized, balance: refundedBalance };
    } finally {
      settlingTreasureChestIds.delete(chestId);
    }
  }

  async function settleTreasureChestById(chestId: string) {
    if (settlingTreasureChestIds.has(chestId)) return null;
    const state = ensureTreasureChestStateArrays();
    const chest = state.treasureChests.find((c) => c.id === chestId);
    if (!chest || chest.status !== 'active') return null;

    settlingTreasureChestIds.add(chestId);
    try {
      const drawStartedAt = new Date().toISOString();
      // 1. Single-draw lock persisted immediately before payout
      chest.status = 'drawing';
      state.treasureChestAuditLogs.unshift(
        buildTreasureChestAuditEntry({
          id: store.uuid(),
          chestId: chest.id,
          streamId: chest.streamId,
          action: 'draw_started',
          actorId: 'system',
          amountStars: chest.budgetStars,
          details: `Pengundian dimulai (${chest.participants.length} peserta, maks ${chest.maxRecipients} pemenang).`,
          createdAt: drawStartedAt,
        })
      );
      store.persist();

      // 2. Server-only CSPRNG uneven STAR allocation
      const { winners, totalDistributedStars } = distributeStarsUnevenly({
        participants: chest.participants,
        budgetStars: chest.budgetStars,
        maxRecipients: chest.maxRecipients,
        baseTimestampMs: Date.now(),
      });

      const openedAt = new Date().toISOString();
      chest.winners = winners;
      chest.totalDistributedStars = totalDistributedStars;
      chest.status = 'opened';
      chest.openedAt = openedAt;

      state.treasureChestAuditLogs.unshift(
        buildTreasureChestAuditEntry({
          id: store.uuid(),
          chestId: chest.id,
          streamId: chest.streamId,
          action: 'drawn_settled',
          actorId: 'system',
          amountStars: totalDistributedStars,
          details: `Peti dibuka: ${winners.length} pemenang menerima total ${totalDistributedStars.toLocaleString('id-ID')} STAR dari anggaran ${chest.budgetStars.toLocaleString('id-ID')} STAR.`,
          createdAt: openedAt,
        })
      );
      store.persist();

      // 3. Credit each winner's STAR wallet after immutable draw result is saved
      const creditedSet = new Set<string>(
        Array.isArray((chest as { creditedWinnerIds?: string[] }).creditedWinnerIds)
          ? (chest as { creditedWinnerIds?: string[] }).creditedWinnerIds!
          : []
      );
      for (const winner of winners) {
        if (creditedSet.has(winner.userId)) continue;
        const winnerUser = state.users.find((u) => u.id === winner.userId);
        if (!winnerUser) continue;
        creditedSet.add(winner.userId);
        (chest as { creditedWinnerIds?: string[] }).creditedWinnerIds = Array.from(creditedSet);
        try {
          const creditRes = await mutateUserStarBalanceAuthoritative({
            user: winnerUser,
            deltaStars: winner.starsWon,
            txType: 'chest_won',
            description: `Hadiah Peti Hadiah Jivlo (+${winner.starsWon.toLocaleString('id-ID')} STAR)`,
            referenceId: chest.id,
            transaksiKoinType: 'CHEST_WIN',
            mutateLocalWallet: mutateLocalChestWallet,
          });
          if (creditRes.ok) {
            state.treasureChestAuditLogs.unshift(
              buildTreasureChestAuditEntry({
                id: store.uuid(),
                chestId: chest.id,
                streamId: chest.streamId,
                action: 'winner_credited',
                actorId: winner.userId,
                amountStars: winner.starsWon,
                details: `@${winner.username} dikreditkan ${winner.starsWon.toLocaleString('id-ID')} STAR.`,
                createdAt: new Date().toISOString(),
              })
            );
            const winNotif = {
              id: store.uuid(),
              userId: winner.userId,
              actorId: chest.creatorId,
              type: 'gift' as const,
              title: 'Peti Hadiah Jivlo',
              body: `Selamat! Anda mendapatkan ${winner.starsWon.toLocaleString('id-ID')} STAR dari Peti Hadiah Jivlo.`,
              referenceId: chest.streamId,
              isRead: false,
              createdAt: openedAt,
            };
            state.notifications.unshift(winNotif);
            broadcastToUser(winner.userId, 'notification:new', {
              ...winNotif,
              actorName: chest.creatorName,
              actorAvatar: chest.creatorAvatar || '/icon.svg',
            });
            broadcastToUser(winner.userId, 'wallet:updated', {
              userId: winner.userId,
              balance: creditRes.balance,
            });
          } else {
            state.treasureChestAuditLogs.unshift(
              buildTreasureChestAuditEntry({
                id: store.uuid(),
                chestId: chest.id,
                streamId: chest.streamId,
                action: 'credit_failed',
                actorId: winner.userId,
                amountStars: winner.starsWon,
                details: `Gagal kredit ke @${winner.username}: ${creditRes.error}`,
                createdAt: new Date().toISOString(),
              })
            );
          }
        } catch (err) {
          state.treasureChestAuditLogs.unshift(
            buildTreasureChestAuditEntry({
              id: store.uuid(),
              chestId: chest.id,
              streamId: chest.streamId,
              action: 'credit_failed',
              actorId: winner.userId,
              amountStars: winner.starsWon,
              details: `Kesalahan kredit @${winner.username}: ${(err as Error).message}`,
              createdAt: new Date().toISOString(),
            })
          );
        }
      }

      // 4. Preserve remaining STAR in the opened chest so eligible/newly entering LIVE viewers can still claim until 0
      const unclaimedStars = getChestRemainingStars(chest);

      // 5. Post LIVE chat announcement
      const stream = state.liveStreams.find((s) => s.id === chest.streamId);
      if (stream) {
        const summaryText =
          winners.length > 0 && unclaimedStars === 0
            ? `Peti Hadiah Jivlo terbuka! ${winners.length} pemenang meraih total ${totalDistributedStars.toLocaleString('id-ID')} STAR.`
            : winners.length > 0
            ? `Peti Hadiah Jivlo terbuka! ${winners.length} pemenang meraih ${totalDistributedStars.toLocaleString('id-ID')} STAR — masih tersisa ${unclaimedStars.toLocaleString('id-ID')} STAR di peti.`
            : `Peti Hadiah Jivlo terbuka! Masih tersedia ${unclaimedStars.toLocaleString('id-ID')} STAR — ketuk peti untuk mengambil hadiah.`;
        const sysComment = {
          id: store.uuid(),
          streamId: stream.id,
          userId: chest.creatorId,
          username: chest.creatorUsername,
          displayName: chest.creatorName,
          avatarUrl: chest.creatorAvatar || '',
          replyToUsername: null,
          commentType: 'gift' as const,
          content: summaryText,
          createdAt: openedAt,
        };
        stream.comments = [...(stream.comments || []).slice(-119), sysComment];
        broadcastToLiveRoom(stream.id, 'live:comment', sysComment);
      }

      state.treasureChestAuditLogs = state.treasureChestAuditLogs.slice(0, 500);
      store.persist();

      broadcastToLiveRoom(chest.streamId, 'live:chest_opened', {
        streamId: chest.streamId,
        chest: sanitizeTreasureChestForViewer(chest, null),
        serverNow: openedAt,
      });

      return chest;
    } finally {
      settlingTreasureChestIds.delete(chestId);
    }
  }

  app.get('/api/live/:id/treasure-chests', async (req: AuthedRequest, res) => {
    const streamId = String(req.params.id || '');
    const state = ensureTreasureChestStateArrays();
    const viewerId = req.user?.id || null;
    const streamChests = state.treasureChests
      .filter((c) => c.streamId === streamId)
      .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));

    const activeChestRaw = streamChests.find((c) => c.status === 'active') || null;
    const latestSettledRaw = streamChests.find((c) => c.status === 'opened') || null;
    const historyChests = streamChests
      .slice(0, 20)
      .map((c) => sanitizeTreasureChestForViewer(c, viewerId));

    const stream = state.liveStreams.find((s) => s.id === streamId);
    const canViewAudits = Boolean(
      viewerId && (stream?.hostId === viewerId || streamChests.some((c) => c.creatorId === viewerId))
    );
    const auditLogs = canViewAudits
      ? state.treasureChestAuditLogs.filter((l) => l.streamId === streamId).slice(0, 50)
      : [];

    res.json({
      activeChest: activeChestRaw ? sanitizeTreasureChestForViewer(activeChestRaw, viewerId) : null,
      latestOpenedChest: latestSettledRaw
        ? sanitizeTreasureChestForViewer(latestSettledRaw, viewerId)
        : null,
      historyChests,
      auditLogs,
      serverNow: new Date().toISOString(),
    });
  });

  app.post('/api/live/:id/treasure-chests', requireAuth, async (req: AuthedRequest, res) => {
    const state = ensureTreasureChestStateArrays();
    const stream = state.liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran LIVE tidak aktif.' });
      return;
    }
    if (stream.blockedUserIds?.includes(req.user!.id)) {
      res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
      return;
    }

    const { budgetStars: rawBudget, maxRecipients: rawMax, durationMinutes: rawDur, designId: rawDesign, source: rawSource, requestId } =
      req.body || {};

    const normalizedReqId =
      typeof requestId === 'string' && requestId.trim() ? requestId.trim().slice(0, 80) : null;
    if (normalizedReqId) {
      const idemKey = `${req.user!.id}:${stream.id}:${normalizedReqId}`;
      const cached = processedChestCreateRequests.get(idemKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }
      const existingByReq = state.treasureChests.find(
        (c) => c.streamId === stream.id && c.creatorId === req.user!.id && c.requestId === normalizedReqId
      );
      if (existingByReq) {
        res.status(200).json({
          chest: sanitizeTreasureChestForViewer(existingByReq, req.user!.id),
          serverNow: new Date().toISOString(),
        });
        return;
      }
    }

    const activeExisting = state.treasureChests.find(
      (c) => c.streamId === stream.id && c.status === 'active'
    );
    if (activeExisting) {
      res.status(409).json({
        code: 'CHEST_ALREADY_ACTIVE',
        error: 'Sedang ada Peti Hadiah Jivlo aktif di siaran ini. Tunggu hingga selesai.',
        activeChest: sanitizeTreasureChestForViewer(activeExisting, req.user!.id),
        serverNow: new Date().toISOString(),
      });
      return;
    }

    const oldOpenedRemainder = state.treasureChests.filter(
      (c) =>
        c.streamId === stream.id &&
        c.status === 'opened' &&
        !c.remainingStarsRefunded &&
        getChestRemainingStars(c) > 0
    );
    for (const prevOpened of oldOpenedRemainder) {
      await refundRemainingOpenedChestStars(
        prevOpened,
        'Peti Hadiah baru dibuat — sisa STAR peti sebelumnya dikembalikan ke pengirim.'
      ).catch(() => undefined);
    }

    const budgetStars = Math.floor(Number(rawBudget));
    const maxRecipients = Math.floor(Number(rawMax));
    const durationMinutes = normalizeTreasureChestDuration(rawDur);
    const designId = normalizeTreasureChestDesignId(rawDesign);
    const source: 'host' | 'viewer_gift' =
      rawSource === 'host' && stream.hostId === req.user!.id ? 'host' : 'viewer_gift';

    if (
      !Number.isFinite(budgetStars) ||
      budgetStars < MIN_TREASURE_CHEST_BUDGET_STARS ||
      budgetStars > MAX_TREASURE_CHEST_BUDGET_STARS
    ) {
      res.status(400).json({
        error: `Jumlah STAR harus antara ${MIN_TREASURE_CHEST_BUDGET_STARS} hingga ${MAX_TREASURE_CHEST_BUDGET_STARS.toLocaleString('id-ID')} STAR.`,
      });
      return;
    }
    if (
      !Number.isFinite(maxRecipients) ||
      maxRecipients < MIN_TREASURE_CHEST_RECIPIENTS ||
      maxRecipients > MAX_TREASURE_CHEST_RECIPIENTS
    ) {
      res.status(400).json({
        error: `Jumlah penerima maksimal harus antara ${MIN_TREASURE_CHEST_RECIPIENTS} hingga ${MAX_TREASURE_CHEST_RECIPIENTS} orang.`,
      });
      return;
    }
    if (!durationMinutes) {
      res.status(400).json({ error: 'Durasi countdown harus 1, 2, 3, 4, atau 5 menit.' });
      return;
    }

    const chestId = store.uuid();
    const nowMs = Date.now();
    const startsAt = new Date(nowMs).toISOString();
    const endsAt = new Date(nowMs + durationMinutes * 60_000).toISOString();

    // Deduct & lock STAR balance on the server BEFORE creating chest
    const debitRes = await mutateUserStarBalanceAuthoritative({
      user: req.user!,
      deltaStars: -budgetStars,
      txType: 'chest_locked',
      description: `Mengirim Peti Hadiah Jivlo (${budgetStars.toLocaleString('id-ID')} STAR, ${durationMinutes} menit)`,
      referenceId: chestId,
      transaksiKoinType: 'CHEST_SEND',
      mutateLocalWallet: mutateLocalChestWallet,
    });
    if (!debitRes.ok) {
      res.status(402).json({
        code: 'INSUFFICIENT_BALANCE',
        error: 'Saldo STAR tidak mencukupi. Silakan Top Up terlebih dahulu.',
        coinsBalance: debitRes.balance,
        required: budgetStars,
      });
      return;
    }

    const creatorNickname = resolveSenderNickname(req.user!.displayName, req.user!.username, 'Pengirim');
    const newChest = {
      id: chestId,
      streamId: stream.id,
      creatorId: req.user!.id,
      creatorName: creatorNickname,
      creatorUsername: req.user!.username,
      creatorAvatar: req.user!.avatarUrl || '/icon.svg',
      source,
      designId,
      budgetStars,
      totalDistributedStars: 0,
      maxRecipients,
      durationMinutes,
      status: 'active' as const,
      startsAt,
      endsAt,
      participantIds: [],
      participants: [],
      winners: [],
      ...(normalizedReqId ? { requestId: normalizedReqId } : {}),
    };

    state.treasureChests.unshift(newChest);
    state.treasureChestAuditLogs.unshift(
      buildTreasureChestAuditEntry({
        id: store.uuid(),
        chestId,
        streamId: stream.id,
        action: 'created_locked',
        actorId: req.user!.id,
        amountStars: budgetStars,
        details: `${creatorNickname} mengunci ${budgetStars.toLocaleString('id-ID')} STAR (${maxRecipients} pemenang, ${durationMinutes} menit).`,
        createdAt: startsAt,
      })
    );
    state.treasureChestAuditLogs = state.treasureChestAuditLogs.slice(0, 500);

    const announceComment = {
      id: store.uuid(),
      streamId: stream.id,
      userId: req.user!.id,
      username: req.user!.username,
      displayName: creatorNickname,
      avatarUrl: req.user!.avatarUrl || '',
      replyToUsername: null,
      commentType: 'gift' as const,
      content: `Menurunkan Peti Hadiah Jivlo senilai ${budgetStars.toLocaleString('id-ID')} STAR (${durationMinutes} menit)! Ketuk peti di bawah profil host untuk ikut.`,
      createdAt: startsAt,
    };
    stream.comments = [...(stream.comments || []).slice(-119), announceComment];
    store.persist();

    broadcastToUser(req.user!.id, 'wallet:updated', {
      userId: req.user!.id,
      balance: debitRes.balance,
    });
    broadcastToLiveRoom(stream.id, 'live:comment', announceComment);
    broadcastToLiveRoom(stream.id, 'live:chest_created', {
      streamId: stream.id,
      chest: sanitizeTreasureChestForViewer(newChest, null),
      serverNow: startsAt,
    });

    const responsePayload = {
      chest: sanitizeTreasureChestForViewer(newChest, req.user!.id),
      coinsBalance: debitRes.balance,
      serverNow: startsAt,
    };
    if (normalizedReqId) {
      processedChestCreateRequests.set(`${req.user!.id}:${stream.id}:${normalizedReqId}`, responsePayload);
    }
    res.status(201).json(responsePayload);
  });

  app.post('/api/live/:id/treasure-chests/:chestId/join', requireAuth, async (req: AuthedRequest, res) => {
    const streamId = String(req.params.id || '');
    const chestId = String(req.params.chestId || '');

    const state = ensureTreasureChestStateArrays();
    const stream = state.liveStreams.find((s) => s.id === streamId && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran LIVE tidak aktif.' });
      return;
    }
    if (stream.blockedUserIds?.includes(req.user!.id)) {
      res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
      return;
    }
    const chest = state.treasureChests.find((c) => c.id === chestId && c.streamId === streamId);
    if (!chest) {
      res.status(404).json({ error: 'Peti Hadiah Jivlo tidak ditemukan.' });
      return;
    }
    if (chest.status !== 'active' || Date.now() >= Date.parse(chest.endsAt)) {
      res.status(409).json({
        error: 'Pendaftaran peti hadiah sudah ditutup.',
        chest: sanitizeTreasureChestForViewer(chest, req.user!.id),
        serverNow: new Date().toISOString(),
      });
      return;
    }
    if (chest.creatorId === req.user!.id) {
      res.status(400).json({ error: 'Pengirim peti tidak dapat mengikuti undian peti miliknya sendiri.' });
      return;
    }

    if (chest.participantIds.includes(req.user!.id)) {
      res.json({
        chest: sanitizeTreasureChestForViewer(chest, req.user!.id),
        serverNow: new Date().toISOString(),
        alreadyJoined: true,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const displayName = resolveSenderNickname(req.user!.displayName, req.user!.username, 'Penonton');
    chest.participantIds.push(req.user!.id);
    chest.participants.push({
      userId: req.user!.id,
      username: req.user!.username,
      displayName,
      avatarUrl: req.user!.avatarUrl || '/icon.svg',
      joinedAt: nowIso,
      tapCount: 0,
    });
    state.treasureChestAuditLogs.unshift(
      buildTreasureChestAuditEntry({
        id: store.uuid(),
        chestId: chest.id,
        streamId: chest.streamId,
        action: 'participant_joined',
        actorId: req.user!.id,
        details: `@${req.user!.username} ikut undian Peti Hadiah Jivlo.`,
        createdAt: nowIso,
      })
    );
    state.treasureChestAuditLogs = state.treasureChestAuditLogs.slice(0, 500);
    store.persist();

    broadcastToLiveRoom(stream.id, 'live:chest_updated', {
      streamId: stream.id,
      chest: sanitizeTreasureChestForViewer(chest, null),
      serverNow: nowIso,
    });

    res.json({
      chest: sanitizeTreasureChestForViewer(chest, req.user!.id),
      serverNow: nowIso,
      alreadyJoined: false,
    });
  });

  app.post('/api/live/:id/treasure-chests/:chestId/tap', requireAuth, async (req: AuthedRequest, res) => {
    const streamId = String(req.params.id || '');
    const chestId = String(req.params.chestId || '');

    const state = ensureTreasureChestStateArrays();
    const stream = state.liveStreams.find((s) => s.id === streamId && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran LIVE tidak aktif.' });
      return;
    }
    if (stream.blockedUserIds?.includes(req.user!.id)) {
      res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
      return;
    }
    const chest = state.treasureChests.find((c) => c.id === chestId && c.streamId === streamId);
    if (!chest) {
      res.status(404).json({ error: 'Peti Hadiah Jivlo tidak ditemukan.' });
      return;
    }
    if (chest.status !== 'active' || Date.now() >= Date.parse(chest.endsAt)) {
      res.status(409).json({
        error: 'Waktu ketuk peti hadiah sudah berakhir.',
        chest: sanitizeTreasureChestForViewer(chest, req.user!.id),
        serverNow: new Date().toISOString(),
      });
      return;
    }
    if (chest.creatorId === req.user!.id) {
      res.status(403).json({ error: 'Pengirim peti tidak dapat mengetuk peti miliknya sendiri.' });
      return;
    }

    const rawReqId = req.body?.requestId;
    if (typeof rawReqId !== 'string' || !/^[a-zA-Z0-9_-]{8,80}$/.test(rawReqId.trim())) {
      res.status(400).json({ error: 'Permintaan ketukan tidak valid.' });
      return;
    }
    const requestId = rawReqId.trim();
    const userId = req.user!.id;
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    pruneChestTapCaches(nowMs);

    const dedupeKey = `${chest.id}:${userId}:${requestId}`;
    const existingProcessed = processedChestTapRequests.get(dedupeKey);
    if (existingProcessed) {
      res.json({
        chest: sanitizeTreasureChestForViewer(chest, userId),
        acceptedTaps: 0,
        deduplicated: true,
        serverNow: nowIso,
      });
      return;
    }

    const rawCount = req.body?.count === undefined ? 1 : Number(req.body.count);
    if (!Number.isFinite(rawCount) || rawCount < 1 || rawCount > 10) {
      res.status(400).json({ error: 'Jumlah ketukan tidak valid.' });
      return;
    }
    // Clamp per-request micro-batch strictly to max 3 taps
    const requestedTaps = Math.min(3, Math.max(1, Math.floor(rawCount)));

    // Server-side human tap speed token bucket (max burst 6, refill 14 taps/sec)
    const bucketKey = `${chest.id}:${userId}`;
    const prevBucket = chestTapBuckets.get(bucketKey) || { tokens: 6, lastRefillMs: nowMs };
    const elapsedSec = Math.max(0, (nowMs - prevBucket.lastRefillMs) / 1000);
    const availableTokens = Math.min(6, prevBucket.tokens + elapsedSec * 14);

    let participant = chest.participants.find((p) => p.userId === userId);
    if (availableTokens < 1) {
      chestTapBuckets.set(bucketKey, { tokens: availableTokens, lastRefillMs: nowMs });
      const currentTaps = participant ? Math.max(0, Math.floor(Number(participant.tapCount) || 0)) : 0;
      processedChestTapRequests.set(dedupeKey, {
        chestId: chest.id,
        userId,
        acceptedTaps: 0,
        myTapCount: currentTaps,
        createdAtMs: nowMs,
      });
      res.status(429).json({
        error: 'Ketukan terlalu cepat.',
        chest: sanitizeTreasureChestForViewer(chest, userId),
        acceptedTaps: 0,
        rateLimited: true,
        serverNow: nowIso,
      });
      return;
    }

    const acceptedTaps = Math.min(requestedTaps, Math.floor(availableTokens));
    chestTapBuckets.set(bucketKey, {
      tokens: availableTokens - acceptedTaps,
      lastRefillMs: nowMs,
    });

    if (!participant) {
      const displayName = resolveSenderNickname(req.user!.displayName, req.user!.username, 'Penonton');
      participant = {
        userId,
        username: req.user!.username,
        displayName,
        avatarUrl: req.user!.avatarUrl || '/icon.svg',
        joinedAt: nowIso,
        tapCount: 0,
      };
      if (!chest.participantIds.includes(userId)) {
        chest.participantIds.push(userId);
      }
      chest.participants.push(participant);
    } else if (!chest.participantIds.includes(userId)) {
      chest.participantIds.push(userId);
    }

    participant.tapCount = Math.max(0, Math.floor(Number(participant.tapCount) || 0)) + acceptedTaps;
    participant.lastTapAt = nowIso;

    processedChestTapRequests.set(dedupeKey, {
      chestId: chest.id,
      userId,
      acceptedTaps,
      myTapCount: participant.tapCount,
      createdAtMs: nowMs,
    });

    store.persist();

    broadcastToLiveRoom(stream.id, 'live:chest_updated', {
      streamId: stream.id,
      chest: sanitizeTreasureChestForViewer(chest, null),
      serverNow: nowIso,
    });

    res.json({
      chest: sanitizeTreasureChestForViewer(chest, userId),
      acceptedTaps,
      deduplicated: false,
      serverNow: nowIso,
    });
  });

  app.post('/api/live/:id/treasure-chests/:chestId/unlock', requireAuth, async (req: AuthedRequest, res) => {
    const streamId = String(req.params.id || '');
    const chestId = String(req.params.chestId || '');
    const state = ensureTreasureChestStateArrays();
    const stream = state.liveStreams.find((s) => s.id === streamId && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran LIVE tidak aktif.' });
      return;
    }
    if (stream.blockedUserIds?.includes(req.user!.id)) {
      res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
      return;
    }

    const userId = req.user!.id;
    const chest = state.treasureChests.find((c) => c.id === chestId && c.streamId === streamId);
    if (!chest) {
      res.status(404).json({ error: 'Peti Hadiah Jivlo tidak ditemukan.' });
      return;
    }
    if (chest.status === 'opened') {
      res.json({
        chest: sanitizeTreasureChestForViewer(chest, userId),
        alreadyOpened: true,
        serverNow: new Date().toISOString(),
      });
      return;
    }
    if (chest.status !== 'active') {
      res.status(409).json({
        error: 'Peti hadiah tidak tersedia untuk dibuka.',
        chest: sanitizeTreasureChestForViewer(chest, userId),
        serverNow: new Date().toISOString(),
      });
      return;
    }
    if (Date.now() + 250 < Date.parse(chest.endsAt)) {
      res.status(409).json({
        error: 'Timer belum mencapai 00:00.',
        chest: sanitizeTreasureChestForViewer(chest, userId),
        serverNow: new Date().toISOString(),
      });
      return;
    }
    if (settlingTreasureChestIds.has(chest.id)) {
      res.status(409).json({
        error: 'Peti sedang dibuka, tunggu sesaat.',
        chest: sanitizeTreasureChestForViewer(chest, userId),
        serverNow: new Date().toISOString(),
      });
      return;
    }

    if (userId !== chest.creatorId && !chest.participants.some((p) => p.userId === userId)) {
      const nowIso = new Date().toISOString();
      const displayName = resolveSenderNickname(req.user!.displayName, req.user!.username, 'Penonton');
      if (!chest.participantIds.includes(userId)) {
        chest.participantIds.push(userId);
      }
      chest.participants.push({
        userId,
        username: req.user!.username,
        displayName,
        avatarUrl: req.user!.avatarUrl || '/icon.svg',
        joinedAt: nowIso,
        tapCount: 1,
      });
    }

    const updated = await settleTreasureChestById(chest.id);
    const finalChest = updated || state.treasureChests.find((c) => c.id === chest.id) || chest;
    res.json({
      chest: sanitizeTreasureChestForViewer(finalChest, userId),
      alreadyOpened: false,
      serverNow: new Date().toISOString(),
    });
  });

  app.post('/api/live/:id/treasure-chests/:chestId/claim', requireAuth, async (req: AuthedRequest, res) => {
    const streamId = String(req.params.id || '');
    const chestId = String(req.params.chestId || '');
    const state = ensureTreasureChestStateArrays();
    const stream = state.liveStreams.find((s) => s.id === streamId && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran LIVE tidak aktif.' });
      return;
    }
    if (stream.blockedUserIds?.includes(req.user!.id)) {
      res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
      return;
    }

    const userId = req.user!.id;
    const chest = state.treasureChests.find((c) => c.id === chestId && c.streamId === streamId);
    if (!chest) {
      res.status(404).json({ error: 'Peti Hadiah Jivlo tidak ditemukan.' });
      return;
    }
    if (chest.status !== 'opened') {
      res.status(409).json({
        error: 'Sisa hadiah hanya dapat diambil setelah peti terbuka.',
        chest: sanitizeTreasureChestForViewer(chest, userId),
        serverNow: new Date().toISOString(),
      });
      return;
    }
    if (chest.creatorId === userId) {
      res.status(403).json({ error: 'Pengirim peti tidak dapat mengambil sisa hadiah miliknya sendiri.' });
      return;
    }

    if (claimingTreasureChestIds.has(chestId)) {
      res.status(409).json({ error: 'Sedang memproses klaim lain, coba sesaat lagi.' });
      return;
    }
    claimingTreasureChestIds.add(chestId);
    try {
      const creditedIds = Array.isArray((chest as { creditedWinnerIds?: string[] }).creditedWinnerIds)
        ? (chest as { creditedWinnerIds?: string[] }).creditedWinnerIds!
        : [];
      if (creditedIds.includes(userId) || chest.winners.some((w) => w.userId === userId)) {
        res.status(409).json({
          error: 'Anda sudah menerima hadiah dari peti ini.',
          chest: sanitizeTreasureChestForViewer(chest, userId),
          serverNow: new Date().toISOString(),
        });
        return;
      }

      const remaining = getChestRemainingStars(chest);
      if (remaining <= 0) {
        res.status(409).json({
          error: 'Semua STAR di dalam peti sudah habis.',
          chest: sanitizeTreasureChestForViewer(chest, userId),
          serverNow: new Date().toISOString(),
        });
        return;
      }

      const remainingSlots = Math.max(1, chest.maxRecipients - chest.winners.length);
      let starsWon = remaining;
      if (remainingSlots > 1 && remaining > 1) {
        const maxPerClaim = Math.max(
          1,
          Math.min(remaining - (remainingSlots - 1), Math.ceil((remaining / remainingSlots) * 1.6))
        );
        starsWon = maxPerClaim <= 1 ? 1 : crypto.randomInt(1, maxPerClaim + 1);
      }
      starsWon = Math.max(1, Math.min(remaining, starsWon));

      const nowIso = new Date().toISOString();
      const displayName = resolveSenderNickname(req.user!.displayName, req.user!.username, 'Penonton');
      const existingParticipant = chest.participants.find((p) => p.userId === userId);
      const tapCount = existingParticipant ? existingParticipant.tapCount || 0 : 1;

      creditedIds.push(userId);
      (chest as { creditedWinnerIds?: string[] }).creditedWinnerIds = creditedIds;

      const creditRes = await mutateUserStarBalanceAuthoritative({
        user: req.user!,
        deltaStars: starsWon,
        txType: 'chest_won',
        description: `Ambil Sisa Peti Hadiah Jivlo (+${starsWon.toLocaleString('id-ID')} STAR)`,
        referenceId: chest.id,
        transaksiKoinType: 'CHEST_WIN',
        mutateLocalWallet: mutateLocalChestWallet,
      });

      if (!creditRes.ok) {
        (chest as { creditedWinnerIds?: string[] }).creditedWinnerIds = creditedIds.filter((id) => id !== userId);
        res.status(500).json({ error: creditRes.error || 'Gagal mengkreditkan STAR.' });
        return;
      }

      if (!existingParticipant) {
        chest.participantIds.push(userId);
        chest.participants.push({
          userId,
          username: req.user!.username,
          displayName,
          avatarUrl: req.user!.avatarUrl || '/icon.svg',
          joinedAt: nowIso,
          tapCount,
          lastTapAt: nowIso,
        });
      }

      const newWinner = {
        userId,
        username: req.user!.username,
        displayName,
        avatarUrl: req.user!.avatarUrl || '/icon.svg',
        starsWon,
        tapCount,
        awardedAt: nowIso,
      };
      chest.winners.push(newWinner);
      chest.totalDistributedStars = Math.min(
        chest.budgetStars,
        Math.floor(chest.totalDistributedStars || 0) + starsWon
      );

      state.treasureChestAuditLogs.unshift(
        buildTreasureChestAuditEntry({
          id: store.uuid(),
          chestId: chest.id,
          streamId: chest.streamId,
          action: 'winner_credited',
          actorId: userId,
          amountStars: starsWon,
          details: `@${req.user!.username} mengambil sisa ${starsWon.toLocaleString('id-ID')} STAR dari peti terbuka.`,
          createdAt: nowIso,
        })
      );
      state.treasureChestAuditLogs = state.treasureChestAuditLogs.slice(0, 500);
      store.persist();

      broadcastToUser(userId, 'wallet:updated', {
        userId,
        balance: creditRes.balance,
      });
      broadcastToLiveRoom(stream.id, 'live:chest_updated', {
        streamId: stream.id,
        chest: sanitizeTreasureChestForViewer(chest, null),
        serverNow: nowIso,
      });

      res.json({
        chest: sanitizeTreasureChestForViewer(chest, userId),
        starsWon,
        coinsBalance: creditRes.balance,
        serverNow: nowIso,
      });
    } finally {
      claimingTreasureChestIds.delete(chestId);
    }
  });

  app.post('/api/live/:id/treasure-chests/:chestId/cancel', requireAuth, async (req: AuthedRequest, res) => {
    const streamId = String(req.params.id || '');
    const chestId = String(req.params.chestId || '');
    const state = ensureTreasureChestStateArrays();
    const stream = state.liveStreams.find((s) => s.id === streamId);
    const chest = state.treasureChests.find((c) => c.id === chestId && c.streamId === streamId);
    if (!chest) {
      res.status(404).json({ error: 'Peti Hadiah Jivlo tidak ditemukan.' });
      return;
    }
    if (chest.creatorId !== req.user!.id && stream?.hostId !== req.user!.id) {
      res.status(403).json({ error: 'Hanya pembuat peti atau host yang dapat membatalkan peti.' });
      return;
    }

    const cancelled = await cancelTreasureChestById(chest.id, req.user!.id);
    if (!cancelled.ok) {
      res.status(cancelled.status).json({ error: cancelled.error });
      return;
    }

    res.json({
      chest: cancelled.chest,
      coinsBalance: cancelled.balance,
      serverNow: new Date().toISOString(),
    });
  });

  app.post('/api/live/:id/guest', requireAuth, (req: AuthedRequest, res) => {
    sweepExpiredGuestInvites(req.params.id);
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak aktif.' });
      return;
    }
    const action = String(req.body?.action || 'invite');
    const cfg = ensureMultiGuestConfig(stream);
    const isHostCaller = stream.hostId === req.user!.id;

    if (action === 'request') {
      if (stream.allowGuests === false) {
        res.status(403).json({ error: 'Host tidak mengizinkan permintaan tamu saat ini.' });
        return;
      }
      if (stream.blockedUserIds?.includes(req.user!.id)) {
        res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
        return;
      }
      if (stream.hostId === req.user!.id) {
        res.status(400).json({ error: 'Host sudah berada di panggung.' });
        return;
      }
      if (
        !stream.guestRequests!.some((r) => r.id === req.user!.id) &&
        !stream.guests.some((g) => g.id === req.user!.id)
      ) {
        stream.guestRequests!.push({
          id: req.user!.id,
          username: req.user!.username,
          displayName: req.user!.displayName,
          avatarUrl: req.user!.avatarUrl,
          requestedAt: new Date().toISOString(),
        });
        store.persist();
        broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
      }
      res.json(buildLiveGuestsPayload(stream));
      return;
    }

    if (action === 'accept' || action === 'reject' || action === 'remove') {
      const targetUserId = String(req.body?.userId || '');
      if (!isHostCaller && targetUserId !== req.user!.id) {
        res.status(403).json({ error: 'Hanya host yang dapat mengatur tamu.' });
        return;
      }
      if (action === 'accept') {
        if (!isHostCaller) {
          res.status(403).json({ error: 'Hanya host yang dapat menerima permintaan tamu.' });
          return;
        }
        const maxGuestsAllowed = Math.min(MAX_MULTI_GUEST_TOTAL_PARTICIPANTS - 1, cfg.boxCount - 1);
        const reqItem = stream.guestRequests!.find((r) => r.id === targetUserId);
        if (
          reqItem &&
          !stream.guests.some((g) => g.id === reqItem.id) &&
          stream.guests.length >= maxGuestsAllowed
        ) {
          if (stream.guests.length >= MAX_MULTI_GUEST_TOTAL_PARTICIPANTS - 1) {
            res.status(400).json({ error: 'Panggung penuh (maksimal 9 peserta).' });
            return;
          }
          // Auto-expand box count to next valid tier if host accepts when smaller grid is full
          cfg.boxCount =
            stream.guests.length + 2 <= 4 ? 4 : stream.guests.length + 2 <= 6 ? 6 : 9;
        }
        stream.guestRequests = stream.guestRequests!.filter((r) => r.id !== targetUserId);
        if (reqItem && !stream.guests.some((g) => g.id === reqItem.id) && stream.guests.length < 8) {
          stream.guests.push({
            id: reqItem.id,
            username: reqItem.username,
            displayName: reqItem.displayName,
            avatarUrl: reqItem.avatarUrl,
            micMuted: false,
            camOff: false,
            joinedAt: new Date().toISOString(),
          });
          cfg.enabled = true;
          const requestedSlotIdx =
            typeof req.body?.slotIndex === 'number' ? Math.floor(req.body.slotIndex) : undefined;
          cfg.slots = buildDefaultMultiGuestSlots(cfg.boxCount, stream.hostId, stream.guests, cfg.slots);
          if (
            typeof requestedSlotIdx === 'number' &&
            requestedSlotIdx >= 0 &&
            requestedSlotIdx < cfg.boxCount &&
            !cfg.slots[requestedSlotIdx].participantId
          ) {
            const oldIdx = cfg.slots.findIndex((s) => s.participantId === reqItem.id);
            if (oldIdx >= 0) {
              cfg.slots[oldIdx].participantId = null;
              cfg.slots[requestedSlotIdx].participantId = reqItem.id;
              cfg.slots[requestedSlotIdx].locked = false;
            }
          }
          const joinedSlot = cfg.slots.find((s) => s.participantId === reqItem.id);
          if (joinedSlot && cfg.focusedSlotIndex === joinedSlot.slotIndex) {
            cfg.focusedParticipantId = reqItem.id;
          }
          cfg.updatedAt = new Date().toISOString();
        }
      } else if (action === 'reject') {
        stream.guestRequests = stream.guestRequests!.filter((r) => r.id !== targetUserId);
      } else if (action === 'remove') {
        stream.guests = stream.guests.filter((g) => g.id !== targetUserId);
        cfg.slots = buildDefaultMultiGuestSlots(cfg.boxCount, stream.hostId, stream.guests, cfg.slots);
        if (cfg.focusedParticipantId === targetUserId) {
          cfg.focusedParticipantId = null;
          cfg.focusedSlotIndex = null;
        }
        cfg.updatedAt = new Date().toISOString();
      }
      store.persist();
      const payload = buildLiveGuestsPayload(stream);
      broadcastToLiveRoom(stream.id, 'live:guests', payload);
      res.json(payload);
      return;
    }

    if (action === 'accept_invite' || action === 'decline_invite') {
      const inviteId = typeof req.body?.inviteId === 'string' ? req.body.inviteId.trim() : '';
      const invIndex = (stream.guestInvites || []).findIndex(
        (inv) =>
          inv.status === 'pending' &&
          inv.targetUserId === req.user!.id &&
          (!inviteId || inv.id === inviteId)
      );
      if (invIndex < 0) {
        res.status(410).json({ error: 'Undangan sudah kedaluwarsa atau tidak ditemukan.' });
        return;
      }
      const invite = stream.guestInvites![invIndex];
      if (Date.now() > Date.parse(invite.expiresAt)) {
        stream.guestInvites = stream.guestInvites!.filter((i) => i.id !== invite.id);
        store.persist();
        const expiredPayload = {
          streamId: stream.id,
          inviteId: invite.id,
          targetUserId: invite.targetUserId,
          targetUsername: invite.targetUsername,
          targetDisplayName: invite.targetDisplayName,
          status: 'expired' as const,
        };
        broadcastToUser(invite.hostId, 'live:guest_invite_resolved', expiredPayload);
        broadcastToUser(invite.targetUserId, 'live:guest_invite_resolved', expiredPayload);
        broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
        res.status(410).json({ error: 'Undangan bergabung sudah kedaluwarsa (30 detik).' });
        return;
      }

      stream.guestInvites = stream.guestInvites!.filter((i) => i.id !== invite.id);

      if (action === 'decline_invite') {
        store.persist();
        const declinedPayload = {
          streamId: stream.id,
          inviteId: invite.id,
          targetUserId: invite.targetUserId,
          targetUsername: invite.targetUsername,
          targetDisplayName: invite.targetDisplayName,
          status: 'declined' as const,
        };
        broadcastToUser(invite.hostId, 'live:guest_invite_resolved', declinedPayload);
        broadcastToUser(invite.targetUserId, 'live:guest_invite_resolved', declinedPayload);
        const guestsPayload = buildLiveGuestsPayload(stream);
        broadcastToLiveRoom(stream.id, 'live:guests', guestsPayload);
        res.json({ ...guestsPayload, resolvedStatus: 'declined' });
        return;
      }

      // accept_invite
      if (stream.blockedUserIds?.includes(req.user!.id)) {
        res.status(403).json({ error: 'Anda diblokir dari ruang LIVE ini.' });
        return;
      }
      if (!stream.guests.some((g) => g.id === req.user!.id)) {
        if (stream.guests.length >= MAX_MULTI_GUEST_TOTAL_PARTICIPANTS - 1) {
          res.status(400).json({ error: 'Panggung penuh (maksimal 9 peserta).' });
          return;
        }
        if (stream.guests.length + 1 >= cfg.boxCount && cfg.boxCount < 9) {
          cfg.boxCount =
            stream.guests.length + 2 <= 4 ? 4 : stream.guests.length + 2 <= 6 ? 6 : 9;
        }
        stream.guests.push({
          id: req.user!.id,
          username: req.user!.username,
          displayName: req.user!.displayName,
          avatarUrl: req.user!.avatarUrl,
          micMuted: false,
          camOff: false,
          joinedAt: new Date().toISOString(),
        });
        stream.guestRequests = stream.guestRequests!.filter((r) => r.id !== req.user!.id);
        cfg.enabled = true;
        cfg.slots = buildDefaultMultiGuestSlots(cfg.boxCount, stream.hostId, stream.guests, cfg.slots);
        if (
          typeof invite.slotIndex === 'number' &&
          invite.slotIndex >= 0 &&
          invite.slotIndex < cfg.boxCount &&
          !cfg.slots[invite.slotIndex].participantId &&
          !cfg.slots[invite.slotIndex].locked
        ) {
          const prevIdx = cfg.slots.findIndex((s) => s.participantId === req.user!.id);
          if (prevIdx >= 0) {
            cfg.slots[prevIdx].participantId = null;
            cfg.slots[invite.slotIndex].participantId = req.user!.id;
          }
        }
        const joinedSlot = cfg.slots.find((s) => s.participantId === req.user!.id);
        if (joinedSlot && cfg.focusedSlotIndex === joinedSlot.slotIndex) {
          cfg.focusedParticipantId = req.user!.id;
        }
        cfg.updatedAt = new Date().toISOString();
      }
      store.persist();
      const acceptedPayload = {
        streamId: stream.id,
        inviteId: invite.id,
        targetUserId: invite.targetUserId,
        targetUsername: invite.targetUsername,
        targetDisplayName: invite.targetDisplayName,
        status: 'accepted' as const,
      };
      broadcastToUser(invite.hostId, 'live:guest_invite_resolved', acceptedPayload);
      broadcastToUser(invite.targetUserId, 'live:guest_invite_resolved', acceptedPayload);
      const guestsPayload = buildLiveGuestsPayload(stream);
      broadcastToLiveRoom(stream.id, 'live:guests', guestsPayload);
      res.json({ ...guestsPayload, resolvedStatus: 'accepted' });
      return;
    }

    if (action === 'cancel_invite') {
      if (!isHostCaller) {
        res.status(403).json({ error: 'Hanya host yang dapat membatalkan undangan.' });
        return;
      }
      const inviteId = typeof req.body?.inviteId === 'string' ? req.body.inviteId.trim() : '';
      const targetUserId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
      const targetInvite = (stream.guestInvites || []).find(
        (i) => (inviteId && i.id === inviteId) || (targetUserId && i.targetUserId === targetUserId)
      );
      if (targetInvite) {
        stream.guestInvites = stream.guestInvites!.filter((i) => i.id !== targetInvite.id);
        store.persist();
        broadcastToUser(targetInvite.targetUserId, 'live:guest_invite_resolved', {
          streamId: stream.id,
          inviteId: targetInvite.id,
          targetUserId: targetInvite.targetUserId,
          targetUsername: targetInvite.targetUsername,
          targetDisplayName: targetInvite.targetDisplayName,
          status: 'cancelled',
        });
      }
      const payload = buildLiveGuestsPayload(stream);
      broadcastToLiveRoom(stream.id, 'live:guests', payload);
      res.json(payload);
      return;
    }

    if (action === 'configure_stage') {
      if (!isHostCaller) {
        res.status(403).json({ error: 'Hanya host yang dapat mengatur panggung Multi-Guest.' });
        return;
      }
      const { enabled, boxCount, layoutMode, toggleSlotLock } = req.body || {};
      if (boxCount !== undefined) {
        const nextCount = normalizeMultiGuestBoxCount(boxCount);
        if (1 + stream.guests.length > nextCount) {
          res.status(400).json({
            error: `Saat ini ada ${1 + stream.guests.length} peserta aktif. Keluarkan tamu terlebih dahulu untuk memakai ${nextCount} kotak.`,
          });
          return;
        }
        cfg.boxCount = nextCount;
        cfg.slots = buildDefaultMultiGuestSlots(nextCount, stream.hostId, stream.guests, cfg.slots);
        if (enabled === undefined) cfg.enabled = true;
      }
      if (layoutMode === 'panel' || layoutMode === 'grid' || layoutMode === 'fixed') {
        cfg.layoutMode = layoutMode;
        if (enabled === undefined) cfg.enabled = true;
      }
      if (typeof enabled === 'boolean') {
        if (!enabled && stream.guests.length > 0 && req.body?.forceClose !== true) {
          res.status(400).json({
            error: 'Masih ada tamu aktif di panggung. Keluarkan tamu terlebih dahulu.',
          });
          return;
        }
        if (!enabled && req.body?.forceClose === true) {
          stream.guests = [];
          stream.guestInvites = [];
          cfg.focusedParticipantId = null;
        }
        cfg.enabled = enabled;
        cfg.slots = buildDefaultMultiGuestSlots(cfg.boxCount, stream.hostId, stream.guests, cfg.slots);
      }
      if (typeof toggleSlotLock === 'number') {
        const idx = Math.floor(toggleSlotLock);
        const slot = cfg.slots[idx];
        if (slot && !slot.participantId) {
          slot.locked = !slot.locked;
        }
      }
      cfg.updatedAt = new Date().toISOString();
      store.persist();
      broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
      res.json(buildLiveGuestsPayload(stream, req.user!.id));
      return;
    }

    if (action === 'move_slot') {
      if (!isHostCaller) {
        res.status(403).json({ error: 'Hanya host yang dapat memindahkan posisi kotak.' });
        return;
      }
      const direction = String(req.body?.direction || '') as MultiGuestMoveDirection;
      if (!['up', 'down', 'left', 'right'].includes(direction)) {
        res.status(400).json({ error: 'Arah perpindahan tidak valid.' });
        return;
      }
      const requestedPid =
        typeof req.body?.participantId === 'string' && req.body.participantId.trim()
          ? req.body.participantId.trim()
          : null;
      const requestedIdx =
        typeof req.body?.slotIndex === 'number' ? Math.floor(req.body.slotIndex) : -1;
      let fromIdx =
        requestedIdx >= 0 && requestedIdx < cfg.slots.length
          ? requestedIdx
          : requestedPid !== null
          ? cfg.slots.findIndex((s) => s.participantId === requestedPid)
          : -1;
      if (fromIdx < 0 && requestedPid !== null) {
        fromIdx = cfg.slots.findIndex((s) => s.participantId === requestedPid);
      }
      if (fromIdx < 0 || fromIdx >= cfg.slots.length) {
        res.status(400).json({ error: 'Slot kotak tidak ditemukan.' });
        return;
      }

      const cols = cfg.boxCount === 2 ? 2 : cfg.boxCount === 4 ? 2 : 3;
      const rows = Math.ceil(cfg.boxCount / cols);
      const row = Math.floor(fromIdx / cols);
      const col = fromIdx % cols;
      let toIdx = -1;

      if (cfg.boxCount === 2) {
        toIdx = fromIdx === 0 ? 1 : 0;
      } else if (direction === 'left') {
        if (col > 0) toIdx = fromIdx - 1;
      } else if (direction === 'right') {
        if (col + 1 < cols && fromIdx + 1 < cfg.slots.length) toIdx = fromIdx + 1;
      } else if (direction === 'up') {
        if (row > 0) toIdx = fromIdx - cols;
      } else if (direction === 'down') {
        if (row + 1 < rows && fromIdx + cols < cfg.slots.length) toIdx = fromIdx + cols;
      }

      let activeSlotIndex = fromIdx;
      if (toIdx >= 0 && toIdx < cfg.slots.length && toIdx !== fromIdx) {
        const src = cfg.slots[fromIdx];
        const dst = cfg.slots[toIdx];
        const tempPid = src.participantId;
        const tempSize = src.size;
        const tempLocked = src.locked;
        src.participantId = dst.participantId;
        src.size = dst.size;
        src.locked = dst.locked;
        dst.participantId = tempPid;
        dst.size = tempSize;
        dst.locked = tempLocked;
        if (cfg.focusedSlotIndex === fromIdx) {
          cfg.focusedSlotIndex = toIdx;
        } else if (cfg.focusedSlotIndex === toIdx) {
          cfg.focusedSlotIndex = fromIdx;
        }
        if (cfg.layoutMode === 'fixed') {
          cfg.layoutMode = 'grid';
        }
        activeSlotIndex = toIdx;
        cfg.updatedAt = new Date().toISOString();
        store.persist();
      }
      const payload = {
        ...buildLiveGuestsPayload(stream),
        activeSlotIndex,
      };
      broadcastToLiveRoom(stream.id, 'live:guests', payload);
      res.json(payload);
      return;
    }

    if (action === 'resize_slot') {
      if (!isHostCaller) {
        res.status(403).json({ error: 'Hanya host yang dapat mengatur ukuran kotak.' });
        return;
      }
      const requestedPid =
        typeof req.body?.participantId === 'string' && req.body.participantId.trim()
          ? req.body.participantId.trim()
          : null;
      const requestedIdx =
        typeof req.body?.slotIndex === 'number' ? Math.floor(req.body.slotIndex) : -1;
      const operation = String(req.body?.operation || 'grow');
      const slot =
        requestedIdx >= 0 && requestedIdx < cfg.slots.length
          ? cfg.slots[requestedIdx]
          : requestedPid !== null
          ? cfg.slots.find((s) => s.participantId === requestedPid)
          : undefined;
      if (!slot) {
        res.status(404).json({ error: 'Kotak panggung tidak ditemukan.' });
        return;
      }
      if (cfg.layoutMode === 'fixed') {
        cfg.layoutMode = 'grid';
      }
      const clearOtherFocusIfNeeded = (targetIdx: number) => {
        if (
          typeof cfg.focusedSlotIndex === 'number' &&
          cfg.focusedSlotIndex !== targetIdx &&
          cfg.slots[cfg.focusedSlotIndex]
        ) {
          cfg.slots[cfg.focusedSlotIndex].size = 'normal';
        }
      };

      if (operation === 'focus') {
        clearOtherFocusIfNeeded(slot.slotIndex);
        cfg.focusedSlotIndex = slot.slotIndex;
        cfg.focusedParticipantId = slot.participantId || null;
        slot.size = 'large';
      } else if (operation === 'unfocus' || operation === 'reset') {
        if (
          cfg.focusedSlotIndex === slot.slotIndex ||
          (slot.participantId && cfg.focusedParticipantId === slot.participantId)
        ) {
          cfg.focusedSlotIndex = null;
          cfg.focusedParticipantId = null;
        }
        slot.size = 'normal';
      } else if (operation === 'grow') {
        if (slot.size === 'compact') {
          slot.size = 'normal';
        } else if (slot.size === 'normal') {
          clearOtherFocusIfNeeded(slot.slotIndex);
          slot.size = 'large';
          cfg.focusedSlotIndex = slot.slotIndex;
          cfg.focusedParticipantId = slot.participantId || null;
        } else {
          clearOtherFocusIfNeeded(slot.slotIndex);
          cfg.focusedSlotIndex = slot.slotIndex;
          cfg.focusedParticipantId = slot.participantId || null;
        }
      } else if (operation === 'shrink') {
        if (
          cfg.focusedSlotIndex === slot.slotIndex ||
          (slot.participantId && cfg.focusedParticipantId === slot.participantId)
        ) {
          cfg.focusedSlotIndex = null;
          cfg.focusedParticipantId = null;
        }
        if (slot.size === 'large') {
          slot.size = 'normal';
        } else {
          slot.size = 'compact';
        }
      }
      cfg.updatedAt = new Date().toISOString();
      store.persist();
      const payload = {
        ...buildLiveGuestsPayload(stream),
        activeSlotIndex: slot.slotIndex,
      };
      broadcastToLiveRoom(stream.id, 'live:guests', payload);
      res.json(payload);
      return;
    }

    if (action === 'reset_layout') {
      if (!isHostCaller) {
        res.status(403).json({ error: 'Hanya host yang dapat mereset layout.' });
        return;
      }
      cfg.layoutMode = 'grid';
      cfg.focusedParticipantId = null;
      cfg.focusedSlotIndex = null;
      cfg.slots = buildDefaultMultiGuestSlots(cfg.boxCount, stream.hostId, stream.guests, undefined);
      cfg.updatedAt = new Date().toISOString();
      store.persist();
      const payload = {
        ...buildLiveGuestsPayload(stream),
        activeSlotIndex: 0,
      };
      broadcastToLiveRoom(stream.id, 'live:guests', payload);
      res.json(payload);
      return;
    }

    if (action === 'media_state') {
      const targetId = req.user!.id;
      const micMuted = typeof req.body?.micMuted === 'boolean' ? req.body.micMuted : undefined;
      const camOff = typeof req.body?.camOff === 'boolean' ? req.body.camOff : undefined;
      if (targetId === stream.hostId) {
        if (micMuted !== undefined) stream.hostMicMuted = micMuted;
        if (camOff !== undefined) stream.hostCamOff = camOff;
      } else {
        const guest = stream.guests.find((g) => g.id === targetId);
        if (!guest) {
          res.status(403).json({ error: 'Anda bukan peserta di panggung.' });
          return;
        }
        if (micMuted === false && guest.hostForcedMicMuted) {
          res.status(403).json({ error: 'Mikrofon Anda sedang dibisukan oleh Host.' });
          return;
        }
        if (camOff === false && guest.hostForcedCamOff) {
          res.status(403).json({ error: 'Kamera Anda sedang dinonaktifkan oleh Host.' });
          return;
        }
        if (micMuted !== undefined) guest.micMuted = micMuted;
        if (camOff !== undefined) guest.camOff = camOff;
      }
      store.persist();
      broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
      res.json(buildLiveGuestsPayload(stream, req.user!.id));
      return;
    }

    if (action === 'host_media_control') {
      if (!isHostCaller) {
        res.status(403).json({ error: 'Hanya host yang dapat mengatur kamera/mikrofon tamu.' });
        return;
      }
      const targetUserId = String(req.body?.userId || '').trim();
      const guest = stream.guests.find((g) => g.id === targetUserId);
      if (!guest) {
        res.status(404).json({ error: 'Tamu tidak ditemukan di panggung.' });
        return;
      }
      const micMuted = typeof req.body?.micMuted === 'boolean' ? req.body.micMuted : undefined;
      const camOff = typeof req.body?.camOff === 'boolean' ? req.body.camOff : undefined;
      if (micMuted !== undefined) {
        guest.micMuted = micMuted;
        guest.hostForcedMicMuted = micMuted;
      }
      if (camOff !== undefined) {
        guest.camOff = camOff;
        guest.hostForcedCamOff = camOff;
      }
      store.persist();
      broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
      res.json(buildLiveGuestsPayload(stream, req.user!.id));
      return;
    }

    if (action === 'follow_guest') {
      const targetUserId = String(req.body?.userId || '').trim();
      const me = req.user!;
      if (!targetUserId || targetUserId === me.id) {
        res.status(400).json({ error: 'Tidak dapat mengikuti akun Anda sendiri.' });
        return;
      }
      const isParticipantInRoom =
        targetUserId === stream.hostId || stream.guests.some((g) => g.id === targetUserId);
      if (!isParticipantInRoom) {
        res.status(404).json({ error: 'Peserta tidak berada di panggung LIVE ini.' });
        return;
      }
      const targetUser = store.getState().users.find((u) => u.id === targetUserId);
      if (!targetUser) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }
      ensureUserFollowPointsInitialized(targetUser);
      const alreadyFollowing = targetUser.followers.includes(me.id);
      let pointsAdded = 0;
      if (!alreadyFollowing) {
        targetUser.followers.push(me.id);
        if (!me.following.includes(targetUser.id)) {
          me.following.push(targetUser.id);
        }
        if (!targetUser.rewardedFollowerIds!.includes(me.id)) {
          targetUser.rewardedFollowerIds!.push(me.id);
          targetUser.followPoints = (targetUser.followPoints || 0) + 3;
          pointsAdded = 3;
        }
        const notif = {
          id: store.uuid(),
          userId: targetUser.id,
          actorId: me.id,
          type: 'follow' as const,
          title: 'Pengikut Baru LIVE',
          body: `${me.username} mulai mengikuti kamu di panggung Multi-Guest.`,
          referenceId: stream.id,
          isRead: false,
          createdAt: new Date().toISOString(),
        };
        store.getState().notifications.unshift(notif);
        broadcastToUser(targetUser.id, 'notification:new', {
          ...notif,
          actorName: me.displayName,
          actorAvatar: me.avatarUrl,
        });
        store.persist();
      }

      const followedPayload = {
        streamId: stream.id,
        followerId: me.id,
        targetUserId: targetUser.id,
        followersCount: targetUser.followers.length,
        followPoints: targetUser.followPoints || 0,
        pointsAdded,
      };
      broadcastToLiveRoom(stream.id, 'live:guest_followed', followedPayload);
      broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
      res.json({
        ...buildLiveGuestsPayload(stream, me.id),
        followResult: {
          ...followedPayload,
          isFollowing: true,
        },
      });
      return;
    }

    // Default ('invite'): Host invites an active viewer (with 30s expiration popup!)
    if (!isHostCaller) {
      res.status(403).json({ error: 'Hanya host yang dapat mengundang tamu.' });
      return;
    }
    const targetUserId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
    const targetUsername = String(req.body?.username || '').trim().replace(/^@/, '');
    const targetUser = targetUserId
      ? store.getState().users.find((u) => u.id === targetUserId)
      : store
          .getState()
          .users.find((u) => u.username.toLowerCase() === targetUsername.toLowerCase());
    if (!targetUser) {
      res.status(404).json({ error: targetUsername ? `Pengguna @${targetUsername} tidak ditemukan.` : 'Penonton tidak ditemukan.' });
      return;
    }
    if (targetUser.id === stream.hostId) {
      res.status(400).json({ error: 'Tidak dapat mengundang akun Anda sendiri.' });
      return;
    }
    if (stream.blockedUserIds?.includes(targetUser.id)) {
      res.status(403).json({ error: 'Pengguna ini diblokir dari ruang LIVE.' });
      return;
    }
    if (stream.guests.some((g) => g.id === targetUser.id)) {
      res.status(409).json({ error: `@${targetUser.username} sudah berada di panggung.` });
      return;
    }

    const maxGuestsInCurrentBox = Math.min(MAX_MULTI_GUEST_TOTAL_PARTICIPANTS - 1, cfg.boxCount - 1);
    if (stream.guests.length >= maxGuestsInCurrentBox) {
      res.status(400).json({
        error: `Slot panggung (${cfg.boxCount} kotak) penuh. Tambah jumlah kotak atau keluarkan tamu terlebih dahulu.`,
      });
      return;
    }

    const requestedSlot =
      typeof req.body?.slotIndex === 'number' &&
      req.body.slotIndex >= 0 &&
      req.body.slotIndex < cfg.boxCount &&
      !cfg.slots[req.body.slotIndex]?.participantId &&
      !cfg.slots[req.body.slotIndex]?.locked
        ? Math.floor(req.body.slotIndex)
        : null;

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const expiresAt = new Date(nowMs + GUEST_INVITE_TTL_MS).toISOString();
    const hostUser = store.getState().users.find((u) => u.id === stream.hostId);

    // Replace any stale/existing pending invite for this user on this stream
    stream.guestInvites = getActiveInvitesForStream(stream, nowMs).filter(
      (i) => i.targetUserId !== targetUser.id
    );
    const invite: LiveGuestInvite = {
      id: store.uuid(),
      streamId: stream.id,
      hostId: stream.hostId,
      hostName: resolveSenderNickname(hostUser?.displayName, hostUser?.username, 'Host LIVE'),
      hostUsername: hostUser?.username || 'host',
      hostAvatar: hostUser?.avatarUrl || '/favicon.png',
      targetUserId: targetUser.id,
      targetUsername: targetUser.username,
      targetDisplayName: targetUser.displayName,
      targetAvatar: targetUser.avatarUrl,
      slotIndex: requestedSlot,
      status: 'pending',
      createdAt: nowIso,
      expiresAt,
    };
    stream.guestInvites.push(invite);
    cfg.enabled = true;
    cfg.updatedAt = nowIso;
    stream.guestRequests = stream.guestRequests!.filter((r) => r.id !== targetUser.id);
    store.persist();

    broadcastToUser(targetUser.id, 'live:guest_invite', {
      streamId: stream.id,
      invite,
      serverNow: nowIso,
    });
    const payload = buildLiveGuestsPayload(stream);
    broadcastToLiveRoom(stream.id, 'live:guests', payload);
    res.json({ ...payload, invite, serverNow: nowIso });
  });

  app.post('/api/live/:id/moderate', requireAuth, (req: AuthedRequest, res) => {
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak aktif.' });
      return;
    }
    if (stream.hostId !== req.user!.id) {
      res.status(403).json({ error: 'Hanya host yang dapat memoderasi pengguna.' });
      return;
    }
    const targetUserId = String(req.body?.userId || '');
    const action = String(req.body?.action || 'block');
    if (!targetUserId || targetUserId === stream.hostId) {
      res.status(400).json({ error: 'Target pengguna tidak valid.' });
      return;
    }
    stream.blockedUserIds = stream.blockedUserIds || [];
    if (action === 'block') {
      if (!stream.blockedUserIds.includes(targetUserId)) stream.blockedUserIds.push(targetUserId);
      stream.viewerIds = stream.viewerIds.filter((id) => id !== targetUserId);
      stream.guests = stream.guests.filter((g) => g.id !== targetUserId);
      stream.guestRequests = (stream.guestRequests || []).filter((r) => r.id !== targetUserId);
      stream.guestInvites = (stream.guestInvites || []).filter((i) => i.targetUserId !== targetUserId);
      ensureMultiGuestConfig(stream);
    } else if (action === 'unblock') {
      stream.blockedUserIds = stream.blockedUserIds.filter((id) => id !== targetUserId);
    }
    store.persist();
    broadcastToLiveRoom(stream.id, 'live:moderation', {
      streamId: stream.id,
      blockedUserIds: stream.blockedUserIds,
      guests: stream.guests,
      viewerCount: stream.viewerIds.length,
    });
    broadcastToLiveRoom(stream.id, 'live:guests', buildLiveGuestsPayload(stream));
    res.json({ blockedUserIds: stream.blockedUserIds, viewerCount: stream.viewerIds.length });
  });

  function ensurePkStateTables() {
    const state = store.getState();
    if (!state.pkWinCounters) state.pkWinCounters = {};
    if (!state.pkOpponentHandleWinCounters) state.pkOpponentHandleWinCounters = {};
    if (!state.pkProcessedSessions) state.pkProcessedSessions = {};
    if (!state.pkSeriesRecords) state.pkSeriesRecords = {};
    return state as typeof state & {
      pkWinCounters: NonNullable<typeof state.pkWinCounters>;
      pkOpponentHandleWinCounters: NonNullable<typeof state.pkOpponentHandleWinCounters>;
      pkProcessedSessions: NonNullable<typeof state.pkProcessedSessions>;
      pkSeriesRecords: NonNullable<typeof state.pkSeriesRecords>;
    };
  }

  const MAX_PK_TAP_POINTS_PER_SESSION = 5;
  const PK_STREAM_STATE_PREFIX = 'pk_stream_state:';
  const PK_SERIES_SETTING_PREFIX = 'pk_series:';
  const pkWriteChains = new Map<string, Promise<void>>();
  const pkWriteSeqs = new Map<string, number>();
  const pkStreamSeqCounters = new Map<string, number>();
  const processedPkTapKeys = new Set<string>();
  let pkStreaksHydratedFromSupabase = false;

  function resolveCanonicalUserPkKey(userId: string): {
    canonicalKey: string;
    supabaseProfileId: string | null;
  } {
    const state = ensurePkStateTables();
    const user = state.users.find((u) => u.id === userId || u.supabaseUserId === userId);
    const supaId = user?.supabaseUserId || (/^[0-9a-f-]{36}$/i.test(userId) ? userId : null);
    return {
      canonicalKey: `user:${supaId || userId}`,
      supabaseProfileId: supaId,
    };
  }

  function nextPkStreamUpdatedSeq(streamId: string, currentSeq?: number): number {
    const prev = Math.max(pkStreamSeqCounters.get(streamId) || 0, Math.floor(Number(currentSeq || 0)));
    const next = prev + 1;
    pkStreamSeqCounters.set(streamId, next);
    return next;
  }

  function persistPkJsonSettingToSupabaseAsync(settingKey: string, payload: unknown) {
    if (!getServerSupabaseConfig().hasServiceRole) return;
    const seq = (pkWriteSeqs.get(settingKey) || 0) + 1;
    pkWriteSeqs.set(settingKey, seq);
    const prevChain = pkWriteChains.get(settingKey) || Promise.resolve();
    const nextChain = prevChain
      .catch(() => undefined)
      .then(async () => {
        if ((pkWriteSeqs.get(settingKey) || 0) > seq) return;
        await upsertPkJsonSettingToSupabase(settingKey, payload).catch(() => undefined);
      })
      .finally(() => {
        if (pkWriteChains.get(settingKey) === nextChain) {
          pkWriteChains.delete(settingKey);
        }
      });
    pkWriteChains.set(settingKey, nextChain);
  }

  function buildRoundSummaries(series?: LivePkSeriesRecord | null): LivePkRoundSummary[] {
    if (!series || !Array.isArray(series.rounds)) return [];
    return series.rounds.map((r) => ({
      roundId: r.roundId,
      roundNumber: r.roundNumber,
      hostScore: r.hostScore,
      opponentScore: r.opponentScore,
      hostTapPoints: r.hostTapPoints,
      hostGiftPoints: r.hostGiftPoints,
      giftsCount: Array.isArray(r.gifts) ? r.gifts.length : r.giftsCount || 0,
      winner: r.winner,
      startedAt: r.startedAt,
      endedAt: r.endedAt,
      status: r.status,
    }));
  }

  function ensureActiveRoundAndSeries(stream: DbLiveStream): {
    series: LivePkSeriesRecord;
    round: LivePkRoundRecord;
  } | null {
    if (!stream.pkState) return null;
    const state = ensurePkStateTables();
    const pk = stream.pkState;
    const nowIso = new Date().toISOString();

    if (!pk.seriesId) {
      pk.seriesId = store.uuid();
    }
    if (!pk.roundId) {
      pk.roundId = pk.sessionId || store.uuid();
    }
    pk.sessionId = pk.roundId;
    if (!pk.roundNumber || pk.roundNumber < 1) {
      pk.roundNumber = 1;
    }

    let series = state.pkSeriesRecords[pk.seriesId];
    if (!series) {
      series = {
        seriesId: pk.seriesId,
        streamId: stream.id,
        hostId: stream.hostId,
        opponentUserId: pk.opponentUserId || null,
        opponentName: pk.opponentName,
        opponentAvatar: pk.opponentAvatar,
        status: 'active',
        currentRoundNumber: pk.roundNumber,
        rounds: [],
        startedAt: pk.startedAt || nowIso,
        closedAt: null,
        updatedAt: nowIso,
      };
      state.pkSeriesRecords[pk.seriesId] = series;
    }

    let round = series.rounds.find((r) => r.roundId === pk.roundId);
    if (!round) {
      round = {
        seriesId: series.seriesId,
        roundId: pk.roundId,
        roundNumber: pk.roundNumber,
        hostScore: Number(pk.hostScore || 0),
        opponentScore: Number(pk.opponentScore || 0),
        hostTapPoints: Number(pk.hostTapPoints || 0),
        hostGiftPoints: Number(pk.hostGiftPoints || 0),
        opponentTapPoints: Number(pk.opponentTapPoints || 0),
        opponentGiftPoints: Number(pk.opponentGiftPoints || 0),
        totalTapCount: 0,
        giftsCount: 0,
        gifts: [],
        processedGiftKeys: [],
        winner: pk.winner ?? null,
        hostWinsBefore: getHostPkWins(stream.hostId),
        opponentWinsBefore: getOpponentPkWins(pk.opponentUserId || null, pk.opponentName),
        startedAt: pk.startedAt || nowIso,
        endsAt: pk.endsAt || null,
        endedAt: pk.endedAt || null,
        status: pk.active ? 'active' : 'completed',
      };
      series.rounds.push(round);
      series.currentRoundNumber = Math.max(series.currentRoundNumber, round.roundNumber);
    }

    return { series, round };
  }

  function syncPkStateAndSeriesToSupabase(
    stream: DbLiveStream,
    series?: LivePkSeriesRecord | null
  ) {
    const decorated = decoratePkStateWithLatestWins(stream);
    if (decorated) {
      const seq = nextPkStreamUpdatedSeq(stream.id, decorated.updatedSeq);
      decorated.updatedSeq = seq;
      if (stream.pkState) {
        stream.pkState.updatedSeq = seq;
      }
    }
    const hostPkWins = getHostPkWins(stream.hostId);
    const streamSeq = nextPkStreamUpdatedSeq(stream.id, decorated?.updatedSeq);
    persistPkJsonSettingToSupabaseAsync(`${PK_STREAM_STATE_PREFIX}${stream.id}`, {
      streamId: stream.id,
      pkState: decorated,
      hostPkWins,
      lastClosedPkSeriesId: stream.lastClosedPkSeriesId || null,
      updatedSeq: streamSeq,
      updatedAt: new Date().toISOString(),
    });
    if (series) {
      series.updatedAt = new Date().toISOString();
      persistPkJsonSettingToSupabaseAsync(`${PK_SERIES_SETTING_PREFIX}${series.seriesId}`, series);
    }
  }

  function applyPkTapPoints(
    stream: DbLiveStream,
    deltaTaps: number,
    expectedRoundId?: string | null,
    tapDedupeKey?: string | null
  ): boolean {
    if (!stream.pkState?.active) return false;
    const endsMs = stream.pkState.endsAt ? Date.parse(stream.pkState.endsAt) : NaN;
    if (!Number.isNaN(endsMs) && Date.now() >= endsMs) {
      finalizePkSession(stream, { broadcast: true, persist: true });
      return false;
    }
    const currentRoundId = stream.pkState.roundId || stream.pkState.sessionId || '';
    if (expectedRoundId && currentRoundId && expectedRoundId !== currentRoundId) {
      return false;
    }
    if (tapDedupeKey) {
      const fullTapKey = `${stream.id}:${currentRoundId}:${tapDedupeKey}`;
      if (processedPkTapKeys.has(fullTapKey)) return false;
      processedPkTapKeys.add(fullTapKey);
      if (processedPkTapKeys.size > 4000) {
        const oldest = processedPkTapKeys.values().next().value;
        if (oldest) processedPkTapKeys.delete(oldest);
      }
    }
    const cleanDelta = Math.max(0, Math.floor(Number(deltaTaps || 0)));
    if (cleanDelta <= 0) return false;

    const ensured = ensureActiveRoundAndSeries(stream);
    const prevTapPts = Math.max(
      0,
      Math.min(MAX_PK_TAP_POINTS_PER_SESSION, Math.floor(Number(stream.pkState.hostTapPoints || 0)))
    );
    const prevGiftPts = Math.max(
      0,
      Math.floor(
        stream.pkState.hostGiftPoints !== undefined
          ? Number(stream.pkState.hostGiftPoints)
          : Math.max(0, Number(stream.pkState.hostScore || 0) - prevTapPts)
      )
    );
    const remainingBudget = Math.max(0, MAX_PK_TAP_POINTS_PER_SESSION - prevTapPts);
    const addTapPts = Math.min(cleanDelta, remainingBudget);

    stream.pkState.hostTapPoints = prevTapPts + addTapPts;
    stream.pkState.hostGiftPoints = prevGiftPts;
    stream.pkState.hostScore = stream.pkState.hostTapPoints + stream.pkState.hostGiftPoints;

    if (ensured) {
      ensured.round.totalTapCount = (ensured.round.totalTapCount || 0) + cleanDelta;
      ensured.round.hostTapPoints = stream.pkState.hostTapPoints;
      ensured.round.hostGiftPoints = stream.pkState.hostGiftPoints;
      ensured.round.hostScore = stream.pkState.hostScore;
      syncPkStateAndSeriesToSupabase(stream, ensured.series);
    } else {
      syncPkStateAndSeriesToSupabase(stream, null);
    }
    return true;
  }

  function applyPkGiftPoints(
    stream: DbLiveStream,
    giftInfo: {
      id: string;
      requestId?: string | null;
      senderId: string;
      senderName: string;
      giftCode: string;
      giftName: string;
      giftCount: number;
      coins: number;
      recipientSide?: 'host' | 'opponent';
      createdAt?: string;
    },
    expectedRoundId?: string | null
  ): boolean {
    if (!stream.pkState?.active) return false;
    const endsMs = stream.pkState.endsAt ? Date.parse(stream.pkState.endsAt) : NaN;
    if (!Number.isNaN(endsMs) && Date.now() >= endsMs) {
      finalizePkSession(stream, { broadcast: true, persist: true });
      return false;
    }
    const currentRoundId = stream.pkState.roundId || stream.pkState.sessionId || '';
    if (expectedRoundId && currentRoundId && expectedRoundId !== currentRoundId) {
      return false;
    }
    const cleanStars = Math.max(0, Math.floor(Number(giftInfo.coins || 0)));
    if (cleanStars <= 0) return false;

    const ensured = ensureActiveRoundAndSeries(stream);
    const txKey = giftInfo.requestId
      ? `req:${giftInfo.senderId}:${giftInfo.requestId}`
      : `id:${giftInfo.id}`;
    if (ensured) {
      ensured.round.processedGiftKeys = ensured.round.processedGiftKeys || [];
      if (ensured.round.processedGiftKeys.includes(txKey)) {
        return false;
      }
      ensured.round.processedGiftKeys.push(txKey);
      if (ensured.round.processedGiftKeys.length > 1000) {
        ensured.round.processedGiftKeys = ensured.round.processedGiftKeys.slice(-800);
      }
    }

    const side: 'host' | 'opponent' =
      giftInfo.recipientSide === 'opponent' ? 'opponent' : 'host';

    if (side === 'opponent') {
      const prevOppTap = Math.max(0, Math.floor(Number(stream.pkState.opponentTapPoints || 0)));
      const prevOppGift = Math.max(
        0,
        Math.floor(
          stream.pkState.opponentGiftPoints !== undefined
            ? Number(stream.pkState.opponentGiftPoints)
            : Math.max(0, Number(stream.pkState.opponentScore || 0) - prevOppTap)
        )
      );
      stream.pkState.opponentTapPoints = prevOppTap;
      stream.pkState.opponentGiftPoints = prevOppGift + cleanStars;
      stream.pkState.opponentScore =
        stream.pkState.opponentTapPoints + stream.pkState.opponentGiftPoints;
    } else {
      const prevTapPts = Math.max(
        0,
        Math.min(MAX_PK_TAP_POINTS_PER_SESSION, Math.floor(Number(stream.pkState.hostTapPoints || 0)))
      );
      const prevGiftPts = Math.max(
        0,
        Math.floor(
          stream.pkState.hostGiftPoints !== undefined
            ? Number(stream.pkState.hostGiftPoints)
            : Math.max(0, Number(stream.pkState.hostScore || 0) - prevTapPts)
        )
      );
      stream.pkState.hostTapPoints = prevTapPts;
      stream.pkState.hostGiftPoints = prevGiftPts + cleanStars;
      stream.pkState.hostScore = stream.pkState.hostTapPoints + stream.pkState.hostGiftPoints;
    }

    if (ensured) {
      const giftRecord: LivePkGiftRecord = {
        id: giftInfo.id,
        requestId: giftInfo.requestId || null,
        roundId: ensured.round.roundId,
        senderId: giftInfo.senderId,
        senderName: giftInfo.senderName,
        recipientSide: side,
        giftCode: giftInfo.giftCode,
        giftName: giftInfo.giftName,
        giftCount: Math.max(1, Math.floor(Number(giftInfo.giftCount || 1))),
        coins: cleanStars,
        points: cleanStars,
        createdAt: giftInfo.createdAt || new Date().toISOString(),
      };
      ensured.round.gifts.push(giftRecord);
      ensured.round.giftsCount = ensured.round.gifts.length;
      ensured.round.hostTapPoints = Number(stream.pkState.hostTapPoints || 0);
      ensured.round.hostGiftPoints = Number(stream.pkState.hostGiftPoints || 0);
      ensured.round.hostScore = Number(stream.pkState.hostScore || 0);
      ensured.round.opponentTapPoints = Number(stream.pkState.opponentTapPoints || 0);
      ensured.round.opponentGiftPoints = Number(stream.pkState.opponentGiftPoints || 0);
      ensured.round.opponentScore = Number(stream.pkState.opponentScore || 0);
      syncPkStateAndSeriesToSupabase(stream, ensured.series);
    } else {
      syncPkStateAndSeriesToSupabase(stream, null);
    }
    return true;
  }

  function getHostPkWins(userId: string): number {
    const state = ensurePkStateTables();
    const user = state.users.find((u) => u.id === userId);
    if (typeof state.pkWinCounters[userId] === 'number') {
      return Math.max(0, Math.floor(state.pkWinCounters[userId]));
    }
    if (user?.supabaseUserId && typeof state.pkWinCounters[user.supabaseUserId] === 'number') {
      return Math.max(0, Math.floor(state.pkWinCounters[user.supabaseUserId]));
    }
    return Math.max(0, Math.floor(Number(user?.pkWins || 0)));
  }

  function normalizeOpponentWinKey(opponentUserId?: string | null, opponentName?: string): string {
    if (opponentUserId) return `user:${opponentUserId}`;
    const cleaned = String(opponentName || 'opponent')
      .trim()
      .replace(/^@/, '')
      .toLowerCase();
    return `handle:${cleaned || 'opponent'}`;
  }

  function getOpponentPkWins(opponentUserId?: string | null, opponentName?: string): number {
    const state = ensurePkStateTables();
    if (opponentUserId) {
      return getHostPkWins(opponentUserId);
    }
    const key = normalizeOpponentWinKey(null, opponentName);
    return Math.max(0, Math.floor(Number(state.pkOpponentHandleWinCounters[key] || 0)));
  }

  function persistPkWinStreakToSupabaseAsync(
    canonicalKey: string,
    wins: number,
    supabaseProfileId?: string | null
  ) {
    const seq = (pkWriteSeqs.get(canonicalKey) || 0) + 1;
    pkWriteSeqs.set(canonicalKey, seq);
    const prevChain = pkWriteChains.get(canonicalKey) || Promise.resolve();
    const nextChain = prevChain
      .catch(() => undefined)
      .then(async () => {
        // Coalesce stale intermediate writes if a newer win/reset value is already queued
        if ((pkWriteSeqs.get(canonicalKey) || 0) > seq) return;
        await upsertPkWinStreakToSupabase(canonicalKey, wins, supabaseProfileId).catch(() => undefined);
      })
      .finally(() => {
        if (pkWriteChains.get(canonicalKey) === nextChain) {
          pkWriteChains.delete(canonicalKey);
        }
      });
    pkWriteChains.set(canonicalKey, nextChain);
  }

  async function hydratePkStreaksFromSupabase(
    specificHostId?: string,
    specificOpponent?: { userId?: string | null; name?: string },
    specificStreamId?: string
  ) {
    const state = ensurePkStateTables();
    if (!getServerSupabaseConfig().configured) return;

    if (!pkStreaksHydratedFromSupabase) {
      pkStreaksHydratedFromSupabase = true;
      const allMap = await fetchAllPkWinStreaksFromSupabase().catch(() => ({}));
      let changed = false;
      for (const [k, wins] of Object.entries(allMap)) {
        if (pkWriteChains.has(k) || (pkWriteSeqs.get(k) || 0) > 0) continue;
        if (k.startsWith('user:')) {
          const rawUid = k.slice(5);
          const matchedUser = state.users.find(
            (u) => u.id === rawUid || u.supabaseUserId === rawUid
          );
          const localUid = matchedUser?.id || rawUid;
          if (state.pkWinCounters[localUid] !== wins) {
            state.pkWinCounters[localUid] = wins;
            if (matchedUser) matchedUser.pkWins = wins;
            changed = true;
          }
        } else if (k.startsWith('handle:')) {
          if (state.pkOpponentHandleWinCounters[k] !== wins) {
            state.pkOpponentHandleWinCounters[k] = wins;
            changed = true;
          }
        }
      }
      if (changed) store.persist();
    }

    if (specificHostId) {
      const { canonicalKey } = resolveCanonicalUserPkKey(specificHostId);
      const pending = pkWriteChains.get(canonicalKey);
      if (pending) await pending;
      const seqBefore = pkWriteSeqs.get(canonicalKey) || 0;
      const remoteWins = await fetchSinglePkWinStreakFromSupabase(canonicalKey).catch(() => null);
      if (
        typeof remoteWins === 'number' &&
        !pkWriteChains.has(canonicalKey) &&
        (pkWriteSeqs.get(canonicalKey) || 0) === seqBefore
      ) {
        state.pkWinCounters[specificHostId] = remoteWins;
        const hostUser = state.users.find((u) => u.id === specificHostId);
        if (hostUser) hostUser.pkWins = remoteWins;
        store.persist();
      }
    }

    if (specificOpponent?.userId) {
      const { canonicalKey } = resolveCanonicalUserPkKey(specificOpponent.userId);
      const pending = pkWriteChains.get(canonicalKey);
      if (pending) await pending;
      const seqBefore = pkWriteSeqs.get(canonicalKey) || 0;
      const remoteWins = await fetchSinglePkWinStreakFromSupabase(canonicalKey).catch(() => null);
      if (
        typeof remoteWins === 'number' &&
        !pkWriteChains.has(canonicalKey) &&
        (pkWriteSeqs.get(canonicalKey) || 0) === seqBefore
      ) {
        state.pkWinCounters[specificOpponent.userId] = remoteWins;
        const oppUser = state.users.find((u) => u.id === specificOpponent.userId);
        if (oppUser) oppUser.pkWins = remoteWins;
        store.persist();
      }
    } else if (specificOpponent?.name) {
      const oppKey = normalizeOpponentWinKey(null, specificOpponent.name);
      const pending = pkWriteChains.get(oppKey);
      if (pending) await pending;
      const seqBefore = pkWriteSeqs.get(oppKey) || 0;
      const remoteWins = await fetchSinglePkWinStreakFromSupabase(oppKey).catch(() => null);
      if (
        typeof remoteWins === 'number' &&
        !pkWriteChains.has(oppKey) &&
        (pkWriteSeqs.get(oppKey) || 0) === seqBefore
      ) {
        state.pkOpponentHandleWinCounters[oppKey] = remoteWins;
        store.persist();
      }
    }

    if (specificStreamId) {
      const streamKey = `${PK_STREAM_STATE_PREFIX}${specificStreamId}`;
      const pendingStreamWrite = pkWriteChains.get(streamKey);
      if (pendingStreamWrite) await pendingStreamWrite;
      const stream = state.liveStreams.find((s) => s.id === specificStreamId);
      const seriesId = stream?.pkState?.seriesId || stream?.lastClosedPkSeriesId;
      if (seriesId) {
        const seriesKey = `${PK_SERIES_SETTING_PREFIX}${seriesId}`;
        const pendingSeriesWrite = pkWriteChains.get(seriesKey);
        if (pendingSeriesWrite) await pendingSeriesWrite;
        if (!state.pkSeriesRecords[seriesId]) {
          const remoteSeries = await fetchPkJsonSettingFromSupabase<LivePkSeriesRecord>(seriesKey).catch(
            () => null
          );
          if (remoteSeries && remoteSeries.seriesId === seriesId) {
            state.pkSeriesRecords[seriesId] = remoteSeries;
            store.persist();
          }
        }
      }
    }
  }

  void hydratePkStreaksFromSupabase();

  function decoratePkStateWithLatestWins(stream: DbLiveStream) {
    if (!stream.pkState) return null;
    const state = ensurePkStateTables();
    const hostWins = getHostPkWins(stream.hostId);
    const opponentWins = getOpponentPkWins(
      stream.pkState.opponentUserId || null,
      stream.pkState.opponentName
    );
    const series = stream.pkState.seriesId
      ? state.pkSeriesRecords[stream.pkState.seriesId]
      : undefined;
    const roundId = stream.pkState.roundId || stream.pkState.sessionId;
    const currentRound = series?.rounds.find((r) => r.roundId === roundId);
    return {
      ...stream.pkState,
      roundId,
      sessionId: roundId,
      seriesId: stream.pkState.seriesId || series?.seriesId,
      roundNumber: stream.pkState.roundNumber || currentRound?.roundNumber || 1,
      hostWins,
      opponentWins,
      roundGiftsCount: currentRound ? currentRound.gifts.length : stream.pkState.roundGiftsCount || 0,
      roundGifts: currentRound ? currentRound.gifts.slice(-50) : stream.pkState.roundGifts || [],
      roundsHistory: series ? buildRoundSummaries(series) : stream.pkState.roundsHistory || [],
    };
  }

  function closePkSeriesOnStream(
    stream: DbLiveStream,
    opts: { broadcast?: boolean; persist?: boolean } = {}
  ) {
    const state = ensurePkStateTables();
    const seriesId = stream.pkState?.seriesId || stream.lastClosedPkSeriesId;
    const nowIso = new Date().toISOString();
    let closedSeries: LivePkSeriesRecord | null = null;
    if (seriesId && state.pkSeriesRecords[seriesId]) {
      const series = state.pkSeriesRecords[seriesId];
      series.status = 'closed';
      series.closedAt = series.closedAt || nowIso;
      series.updatedAt = nowIso;
      closedSeries = series;
      stream.lastClosedPkSeriesId = seriesId;
    }
    stream.pkState = null;
    if (opts.persist !== false) {
      store.persist();
    }
    syncPkStateAndSeriesToSupabase(stream, closedSeries);
    if (opts.broadcast !== false) {
      const hostPkWins = getHostPkWins(stream.hostId);
      broadcastToLiveRoom(stream.id, 'live:pk', {
        streamId: stream.id,
        pkState: null,
        hostPkWins,
      });
    }
    return closedSeries;
  }

  function finalizePkSession(
    stream: DbLiveStream,
    opts: { broadcast?: boolean; persist?: boolean } = {}
  ) {
    if (!stream.pkState) return null;
    const state = ensurePkStateTables();
    const pk = stream.pkState;
    const ensured = ensureActiveRoundAndSeries(stream);
    const roundId =
      pk.roundId || pk.sessionId || `${stream.id}:${pk.endsAt || pk.opponentName || 'legacy'}`;
    pk.roundId = roundId;
    pk.sessionId = roundId;

    const alreadyRecorded = state.pkProcessedSessions[roundId];
    if (alreadyRecorded) {
      pk.active = false;
      pk.winner = alreadyRecorded.winner;
      pk.endedAt = pk.endedAt || alreadyRecorded.finalizedAt;
      pk.hostWins = getHostPkWins(stream.hostId);
      pk.opponentWins = getOpponentPkWins(pk.opponentUserId || null, pk.opponentName);
      if (ensured) {
        ensured.round.status = 'completed';
        ensured.round.winner = alreadyRecorded.winner;
        ensured.round.endedAt = pk.endedAt;
      }
      return decoratePkStateWithLatestWins(stream);
    }

    const hostScore = Number(pk.hostScore || 0);
    const opponentScore = Number(pk.opponentScore || 0);
    const winner: 'host' | 'opponent' | 'draw' =
      hostScore > opponentScore ? 'host' : opponentScore > hostScore ? 'opponent' : 'draw';

    const hostUser = state.users.find((u) => u.id === stream.hostId);
    const prevHostWins = getHostPkWins(stream.hostId);
    const oppKey = normalizeOpponentWinKey(pk.opponentUserId || null, pk.opponentName);
    const prevOpponentWins = getOpponentPkWins(pk.opponentUserId || null, pk.opponentName);

    let nextHostWins = prevHostWins;
    let nextOpponentWins = prevOpponentWins;

    if (winner === 'host') {
      nextHostWins = prevHostWins + 1;
      nextOpponentWins = 0; // Opponent lost -> immediate streak reset to WIN 0
    } else if (winner === 'opponent') {
      nextHostWins = 0; // Host lost -> immediate streak reset to WIN 0
      nextOpponentWins = prevOpponentWins + 1;
    }
    // Draw -> neither host nor opponent streak changes

    // Apply authoritative host win streak locally + persist to Supabase
    state.pkWinCounters[stream.hostId] = nextHostWins;
    if (hostUser) hostUser.pkWins = nextHostWins;
    const hostCanonical = resolveCanonicalUserPkKey(stream.hostId);
    persistPkWinStreakToSupabaseAsync(
      hostCanonical.canonicalKey,
      nextHostWins,
      hostCanonical.supabaseProfileId
    );

    // Apply authoritative opponent win streak locally + persist to Supabase
    if (pk.opponentUserId) {
      state.pkWinCounters[pk.opponentUserId] = nextOpponentWins;
      const oppUser = state.users.find((u) => u.id === pk.opponentUserId);
      if (oppUser) oppUser.pkWins = nextOpponentWins;
      const oppCanonical = resolveCanonicalUserPkKey(pk.opponentUserId);
      persistPkWinStreakToSupabaseAsync(
        oppCanonical.canonicalKey,
        nextOpponentWins,
        oppCanonical.supabaseProfileId
      );
    } else {
      state.pkOpponentHandleWinCounters[oppKey] = nextOpponentWins;
      persistPkWinStreakToSupabaseAsync(oppKey, nextOpponentWins, null);
    }

    const finalizedAt = new Date().toISOString();
    state.pkProcessedSessions[roundId] = {
      sessionId: roundId,
      streamId: stream.id,
      hostId: stream.hostId,
      opponentUserId: pk.opponentUserId || null,
      opponentKey: oppKey,
      hostScore,
      opponentScore,
      winner,
      hostWinsAfter: nextHostWins,
      opponentWinsAfter: nextOpponentWins,
      finalizedAt,
    };

    pk.active = false;
    pk.winner = winner;
    pk.endedAt = finalizedAt;
    pk.hostWins = nextHostWins;
    pk.opponentWins = nextOpponentWins;

    if (ensured) {
      ensured.round.hostScore = hostScore;
      ensured.round.opponentScore = opponentScore;
      ensured.round.hostTapPoints = Number(pk.hostTapPoints || 0);
      ensured.round.hostGiftPoints = Number(pk.hostGiftPoints || 0);
      ensured.round.opponentTapPoints = Number(pk.opponentTapPoints || 0);
      ensured.round.opponentGiftPoints = Number(pk.opponentGiftPoints || 0);
      ensured.round.winner = winner;
      ensured.round.hostWinsBefore = prevHostWins;
      ensured.round.opponentWinsBefore = prevOpponentWins;
      ensured.round.hostWinsAfter = nextHostWins;
      ensured.round.opponentWinsAfter = nextOpponentWins;
      ensured.round.endedAt = finalizedAt;
      ensured.round.status = 'completed';
    }

    if (opts.persist !== false) {
      store.persist();
    }
    syncPkStateAndSeriesToSupabase(stream, ensured?.series || null);

    const decorated = decoratePkStateWithLatestWins(stream);
    if (opts.broadcast !== false) {
      broadcastToLiveRoom(stream.id, 'live:pk', {
        streamId: stream.id,
        pkState: decorated,
        hostPkWins: nextHostWins,
      });
    }
    return decorated;
  }

  function sweepExpiredPkSessions() {
    const nowMs = Date.now();
    const activeStreams = store.getState().liveStreams || [];
    for (const s of activeStreams) {
      if (s.status === 'active' && s.pkState?.active && s.pkState.endsAt) {
        const endsMs = Date.parse(s.pkState.endsAt);
        if (!Number.isNaN(endsMs) && nowMs >= endsMs) {
          finalizePkSession(s, { broadcast: true, persist: true });
        }
      }
    }
  }

  const pkExpiryTimer = setInterval(() => {
    try {
      sweepExpiredPkSessions();
    } catch {
      // ignore transient sweeper errors
    }
  }, 1000);
  if (typeof pkExpiryTimer.unref === 'function') {
    pkExpiryTimer.unref();
  }

  app.get('/api/live/:id/pk', async (req, res) => {
    sweepExpiredPkSessions();
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id);
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak ditemukan.' });
      return;
    }
    await hydratePkStreaksFromSupabase(
      stream.hostId,
      stream.pkState
        ? { userId: stream.pkState.opponentUserId, name: stream.pkState.opponentName }
        : undefined,
      stream.id
    ).catch(() => undefined);

    const state = ensurePkStateTables();
    const activeSeries =
      stream.pkState?.seriesId && state.pkSeriesRecords[stream.pkState.seriesId]
        ? state.pkSeriesRecords[stream.pkState.seriesId]
        : null;
    const seriesHistory = Object.values(state.pkSeriesRecords)
      .filter((sr) => sr.streamId === stream.id)
      .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));

    res.json({
      pkState: decoratePkStateWithLatestWins(stream),
      hostPkWins: getHostPkWins(stream.hostId),
      activeSeries,
      seriesHistory,
    });
  });

  app.get('/api/live/:id/pk/history', async (req, res) => {
    sweepExpiredPkSessions();
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id);
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak ditemukan.' });
      return;
    }
    await hydratePkStreaksFromSupabase(
      stream.hostId,
      stream.pkState
        ? { userId: stream.pkState.opponentUserId, name: stream.pkState.opponentName }
        : undefined,
      stream.id
    ).catch(() => undefined);

    const state = ensurePkStateTables();
    const seriesHistory = Object.values(state.pkSeriesRecords)
      .filter((sr) => sr.streamId === stream.id)
      .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
    const activeSeries =
      stream.pkState?.seriesId && state.pkSeriesRecords[stream.pkState.seriesId]
        ? state.pkSeriesRecords[stream.pkState.seriesId]
        : null;

    res.json({
      streamId: stream.id,
      activeSeries,
      seriesHistory,
    });
  });

  app.post('/api/live/:id/pk', requireAuth, async (req: AuthedRequest, res) => {
    const stream = store.getState().liveStreams.find((s) => s.id === req.params.id && s.status === 'active');
    if (!stream) {
      res.status(404).json({ error: 'Siaran tidak aktif.' });
      return;
    }
    const action = String(req.body?.action || 'start');
    const pkEndsMs = stream.pkState?.endsAt ? Date.parse(stream.pkState.endsAt) : NaN;
    const isTimerExpired = Boolean(stream.pkState?.active && !Number.isNaN(pkEndsMs) && Date.now() >= pkEndsMs - 500);
    const canEndAsViewerOnExpiry = action === 'end' && isTimerExpired;
    if (stream.hostId !== req.user!.id && action !== 'support_opponent' && !canEndAsViewerOnExpiry) {
      res.status(403).json({ error: 'Hanya host yang dapat mengatur mode PK.' });
      return;
    }

    const state = ensurePkStateTables();
    let touchedSeries: LivePkSeriesRecord | null = null;

    if (action === 'start') {
      if (stream.pkState) {
        if (stream.pkState.active) {
          finalizePkSession(stream, { broadcast: false, persist: false });
        }
        closePkSeriesOnStream(stream, { broadcast: false, persist: false });
      }
      const opponentHandle = String(req.body?.opponentUsername || 'kael.synth').replace(/^@/, '');
      const opponent = state.users.find(
        (u) => u.username.toLowerCase() === opponentHandle.toLowerCase()
      );
      const durationSeconds = Math.max(15, Math.min(600, Number(req.body?.durationSeconds || 180)));
      const nowIso = new Date().toISOString();
      const endsAt = new Date(Date.now() + durationSeconds * 1000).toISOString();
      const opponentDisplayName = opponent ? opponent.displayName : `@${opponentHandle}`;
      const opponentUserId = opponent ? opponent.id : null;
      await hydratePkStreaksFromSupabase(
        stream.hostId,
        { userId: opponentUserId, name: opponentDisplayName },
        stream.id
      ).catch(() => undefined);
      const hostWins = getHostPkWins(stream.hostId);
      const opponentWins = getOpponentPkWins(opponentUserId, opponentDisplayName);
      const seriesId = store.uuid();
      const roundId = store.uuid();
      const seq = nextPkStreamUpdatedSeq(stream.id, 0);

      const round1: LivePkRoundRecord = {
        seriesId,
        roundId,
        roundNumber: 1,
        hostScore: 0,
        opponentScore: 0,
        hostTapPoints: 0,
        hostGiftPoints: 0,
        opponentTapPoints: 0,
        opponentGiftPoints: 0,
        totalTapCount: 0,
        giftsCount: 0,
        gifts: [],
        processedGiftKeys: [],
        winner: null,
        hostWinsBefore: hostWins,
        opponentWinsBefore: opponentWins,
        startedAt: nowIso,
        endsAt,
        endedAt: null,
        status: 'active',
      };
      const series: LivePkSeriesRecord = {
        seriesId,
        streamId: stream.id,
        hostId: stream.hostId,
        opponentUserId,
        opponentName: opponentDisplayName,
        opponentAvatar: opponent ? opponent.avatarUrl : '/favicon.png',
        status: 'active',
        currentRoundNumber: 1,
        rounds: [round1],
        startedAt: nowIso,
        closedAt: null,
        updatedAt: nowIso,
      };
      state.pkSeriesRecords[seriesId] = series;
      touchedSeries = series;

      stream.pkState = {
        seriesId,
        roundId,
        roundNumber: 1,
        sessionId: roundId,
        active: true,
        opponentUserId,
        opponentName: opponentDisplayName,
        opponentAvatar: opponent ? opponent.avatarUrl : '/favicon.png',
        hostScore: 0,
        opponentScore: 0,
        hostTapPoints: 0,
        hostGiftPoints: 0,
        opponentTapPoints: 0,
        opponentGiftPoints: 0,
        hostWins,
        opponentWins,
        roundGiftsCount: 0,
        roundGifts: [],
        endsAt,
        startedAt: nowIso,
        endedAt: null,
        durationSeconds,
        winner: null,
        updatedSeq: seq,
      };
    } else if (action === 'next_round') {
      if (!stream.pkState) {
        res.status(400).json({ error: 'Belum ada rangkaian PK yang aktif untuk dilanjutkan.' });
        return;
      }
      if (stream.pkState.active) {
        finalizePkSession(stream, { broadcast: false, persist: false });
      }
      const ensured = ensureActiveRoundAndSeries(stream);
      const prevPk = stream.pkState;
      const durationSeconds = Math.max(
        15,
        Math.min(600, Number(req.body?.durationSeconds || prevPk.durationSeconds || 180))
      );
      const nowIso = new Date().toISOString();
      const endsAt = new Date(Date.now() + durationSeconds * 1000).toISOString();
      const series = ensured!.series;
      const nextRoundNumber =
        Math.max(series.currentRoundNumber || 1, prevPk.roundNumber || 1) + 1;
      const newRoundId = store.uuid();

      // Preserve continuous WIN STREAK across rounds (NOT reset on LANJUT)
      const hostWins = getHostPkWins(stream.hostId);
      const opponentWins = getOpponentPkWins(prevPk.opponentUserId || null, prevPk.opponentName);
      const nextRoundRecord: LivePkRoundRecord = {
        seriesId: series.seriesId,
        roundId: newRoundId,
        roundNumber: nextRoundNumber,
        hostScore: 0,
        opponentScore: 0,
        hostTapPoints: 0,
        hostGiftPoints: 0,
        opponentTapPoints: 0,
        opponentGiftPoints: 0,
        totalTapCount: 0,
        giftsCount: 0,
        gifts: [],
        processedGiftKeys: [],
        winner: null,
        hostWinsBefore: hostWins,
        opponentWinsBefore: opponentWins,
        startedAt: nowIso,
        endsAt,
        endedAt: null,
        status: 'active',
      };
      series.status = 'active';
      series.currentRoundNumber = nextRoundNumber;
      series.rounds.push(nextRoundRecord);
      series.updatedAt = nowIso;
      touchedSeries = series;

      stream.pkState = {
        seriesId: series.seriesId,
        roundId: newRoundId,
        roundNumber: nextRoundNumber,
        sessionId: newRoundId,
        active: true,
        opponentUserId: prevPk.opponentUserId || null,
        opponentName: prevPk.opponentName,
        opponentAvatar: prevPk.opponentAvatar,
        hostScore: 0,
        opponentScore: 0,
        hostTapPoints: 0,
        hostGiftPoints: 0,
        opponentTapPoints: 0,
        opponentGiftPoints: 0,
        hostWins,
        opponentWins,
        roundGiftsCount: 0,
        roundGifts: [],
        endsAt,
        startedAt: nowIso,
        endedAt: null,
        durationSeconds,
        winner: null,
        updatedSeq: nextPkStreamUpdatedSeq(stream.id, prevPk.updatedSeq),
      };
    } else if (action === 'support_opponent' && stream.pkState?.active) {
      const expectedRoundId =
        typeof req.body?.pkRoundId === 'string' && req.body.pkRoundId.trim()
          ? req.body.pkRoundId.trim()
          : null;
      const supportReqId =
        typeof req.body?.requestId === 'string' && req.body.requestId.trim()
          ? req.body.requestId.trim().slice(0, 80)
          : store.uuid();
      const pts = Math.max(1, Math.min(500, Math.floor(Number(req.body?.points || 10))));
      applyPkGiftPoints(
        stream,
        {
          id: store.uuid(),
          requestId: supportReqId,
          senderId: req.user!.id,
          senderName: resolveSenderNickname(req.user!.displayName, req.user!.username, 'Penonton'),
          giftCode: 'pk_support_opponent',
          giftName: `Dukung Lawan (+${pts})`,
          giftCount: 1,
          coins: pts,
          recipientSide: 'opponent',
        },
        expectedRoundId
      );
      if (stream.pkState?.seriesId) {
        touchedSeries = state.pkSeriesRecords[stream.pkState.seriesId] || null;
      }
    } else if (action === 'end' && stream.pkState) {
      finalizePkSession(stream, { broadcast: false, persist: false });
      if (stream.pkState?.seriesId) {
        touchedSeries = state.pkSeriesRecords[stream.pkState.seriesId] || null;
      }
    } else if ((action === 'clear' || action === 'close_series') && stream.pkState) {
      if (stream.pkState.active) {
        finalizePkSession(stream, { broadcast: false, persist: false });
      }
      touchedSeries = closePkSeriesOnStream(stream, { broadcast: false, persist: false });
    }

    store.persist();
    syncPkStateAndSeriesToSupabase(stream, touchedSeries);
    const decorated = decoratePkStateWithLatestWins(stream);
    const hostPkWins = getHostPkWins(stream.hostId);
    broadcastToLiveRoom(stream.id, 'live:pk', {
      streamId: stream.id,
      pkState: decorated,
      hostPkWins,
    });
    res.json({
      pkState: decorated,
      hostPkWins,
      activeSeries: touchedSeries,
    });
  });

  // WALLET, TOP UP COIN, KIRIM HADIAH & PASANG IKLAN (REAL SUPABASE)
  app.get('/api/wallet', requireAuth, async (req: AuthedRequest, res) => {
    if (!getServerSupabaseConfig().hasServiceRole) {
      const localWallet = store.ensureWallet(req.user!.id);
      res.json({
        walletId: `local-${req.user!.id}`,
        coinsBalance: localWallet.coinsBalance,
        creatorEarningsCoins: localWallet.creatorEarningsCoins,
        adEarningsCoins: localWallet.adEarningsCoins,
        liveEarningsCoins: localWallet.liveEarningsCoins,
        isDemo: false,
        transactions: localWallet.transactions.slice(0, 60),
        orders: [],
        activeAds: [],
      });
      return;
    }
    try {
      const supabaseUserId = await resolveSupabaseUserIdForDbUser(req.user!);
      const [wallet, transaksi, starTxs, orders] = await Promise.all([
        getOrEnsureStarWalletBySupabaseId(supabaseUserId),
        fetchTransaksiKoin(supabaseUserId, 50),
        fetchStarTransactions(supabaseUserId, 50).catch(() => []),
        fetchUserTopupOrders(supabaseUserId, 40),
      ]);
      const activeAds = computeActiveAdCampaigns(orders);
      const detectGiftMeta = (desc: string) =>
        desc.includes('Crystal Strawberry 🍓')
          ? { giftCode: 'crystal_strawberry_live', giftName: 'Crystal Strawberry 🍓' }
          : {};

      const ledgerTxs = transaksi.map((tx) => ({
        id: tx.id,
        type: String(tx.jenis || 'TOPUP').toUpperCase(),
        amountCoins:
          String(tx.jenis || '').toUpperCase() === 'GIFT'
            ? -Math.abs(Number(tx.jumlah || 0))
            : Math.abs(Number(tx.jumlah || 0)),
        description: tx.keterangan,
        ...detectGiftMeta(tx.keterangan),
        status: 'verified',
        createdAt: tx.created_at || new Date().toISOString(),
      }));

      const receivedGiftTxs = starTxs
        .filter((st) => st.transaction_type === 'gift_received')
        .map((st) => ({
          id: `star-rx-${st.id}`,
          type: 'GIFT_RECEIVED',
          amountCoins: Math.abs(Number(st.amount || 0)),
          description: st.description,
          ...detectGiftMeta(st.description),
          status: 'verified',
          createdAt: st.created_at || new Date().toISOString(),
        }));

      const liveEarningsCoins = receivedGiftTxs.reduce(
        (sum, item) => sum + Math.max(0, item.amountCoins),
        0
      );

      const mergedTransactions = [...ledgerTxs, ...receivedGiftTxs].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      res.json({
        walletId: wallet.id,
        supabaseUserId,
        coinsBalance: wallet.balance,
        creatorEarningsCoins: liveEarningsCoins,
        adEarningsCoins: activeAds.filter((a) => a.isActive).length,
        liveEarningsCoins,
        isDemo: false,
        transactions: mergedTransactions.slice(0, 60),
        orders,
        activeAds,
      });
    } catch (err) {
      res.status(503).json({
        error: (err as Error).message || 'Gagal memuat saldo dari Supabase.',
        coinsBalance: 0,
        isDemo: false,
        transactions: [],
        orders: [],
        activeAds: [],
      });
    }
  });

  app.get('/api/payments/config', (_req, res) => {
    res.json({
      topupPackages: TOPUP_PACKAGES,
      adPackages: AD_PACKAGES,
      paymentMethods: PAYMENT_METHODS,
      gateways: getPaymentGatewayEnvStatus(),
    });
  });

  app.get('/api/payments/schema-status', async (_req, res) => {
    const schema = await inspectSupabasePaymentSchema(true);
    res.json({
      ok: true,
      tables: schema.tables,
      rpcs: schema.rpcs,
      rpcDefs: schema.rpcDefs,
      tableFormats: schema.tableFormats,
      hasStarWallets: schema.hasStarWallets,
      hasTopupOrders: schema.hasTopupOrders,
      hasTransaksiKoin: schema.hasTransaksiKoin,
      hasStarGifts: schema.hasStarGifts,
      hasStarTransactions: schema.hasStarTransactions,
      hasStarTransfers: schema.hasStarTransfers,
      gateways: getPaymentGatewayEnvStatus(),
    });
  });

  app.post('/api/payments/orders', requireAuth, async (req: AuthedRequest, res) => {
    const packageId = String(req.body?.packageId || '').trim();
    const paymentMethod = String(req.body?.paymentMethod || '').trim() as SupportedPaymentMethod;
    if (!packageId || !paymentMethod) {
      res.status(400).json({ error: 'Paket dan metode pembayaran wajib dipilih.' });
      return;
    }

    try {
      const result = await createPaymentOrderAndInitiateGateway({
        user: req.user!,
        packageId,
        paymentMethod,
        appBaseUrl: getAppBaseUrl(req),
      });

      if (!result.ok) {
        res.status(result.status).json({
          ok: false,
          code: result.code,
          error: result.error,
          missingEnv: 'missingEnv' in result ? result.missingEnv : [],
          order: 'order' in result ? result.order : undefined,
        });
        return;
      }

      res.status(201).json(result);
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: (err as Error).message || 'Gagal membuat transaksi pembayaran.',
      });
    }
  });

  app.get('/api/payments/orders/:orderId/status', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const supabaseUserId = await resolveSupabaseUserIdForDbUser(req.user!);
      const result = await verifyMidtransOrderStatusWithGateway({
        orderId: String(req.params.orderId || ''),
        expectedUserSupabaseId: supabaseUserId,
      });
      if (result.ok && typeof result.newBalance === 'number') {
        broadcastToUser(req.user!.id, 'wallet:updated', {
          userId: req.user!.id,
          balance: result.newBalance,
        });
      }
      res.status(result.status).json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/payments/paypal/capture', requireAuth, async (req: AuthedRequest, res) => {
    const paypalOrderId = String(req.body?.paypalOrderId || '').trim();
    const orderId = String(req.body?.orderId || '').trim();
    if (!paypalOrderId || !orderId) {
      res.status(400).json({ ok: false, error: 'paypalOrderId dan orderId wajib diisi.' });
      return;
    }
    try {
      const supabaseUserId = await resolveSupabaseUserIdForDbUser(req.user!);
      const result = await captureAndVerifyPayPalOrder({
        paypalOrderId,
        orderId,
        expectedUserSupabaseId: supabaseUserId,
      });
      if (result.ok) {
        broadcastToUser(req.user!.id, 'wallet:updated', {
          userId: req.user!.id,
          balance: result.newBalance,
        });
      }
      res.status(result.status).json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Verified Gateway Webhooks (server-to-server, signature verified before any credit)
  app.post('/api/payments/webhook/midtrans', async (req, res) => {
    try {
      const result = await handleMidtransWebhookNotification((req.body || {}) as Record<string, unknown>);
      res.status(result.status).json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/payments/webhook/lemonsqueezy', async (req: AuthedRequest, res) => {
    try {
      const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}), 'utf8');
      const sigHeader = String(req.headers['x-signature'] || '');
      const result = await handleLemonSqueezyWebhookNotification({
        rawBody,
        signatureHeader: sigHeader,
        parsedBody: (req.body || {}) as Record<string, unknown>,
      });
      res.status(result.status).json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/payments/webhook/paypal', async (req, res) => {
    try {
      const result = await handlePayPalWebhookNotification({
        headers: req.headers,
        body: (req.body || {}) as Record<string, unknown>,
      });
      res.status(result.status).json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // STAR GIFTS (Supabase star_gifts + star_transactions + transaksi_koin)
  app.get('/api/gifts', async (_req, res) => {
    try {
      const gifts = await fetchStarGiftsCatalog();
      const validCatalog = MAGIC_LEX_GIFTS.filter((def) => Boolean(def.imageUrl && def.imageUrl.trim()));
      const activeGifts = validCatalog.map((def) => {
        const dbMatch = gifts.find(
          (g) =>
            g.nama.trim().toLowerCase() === def.name.trim().toLowerCase() &&
            Number(g.harga_coin) === def.coins
        );
        if (dbMatch) {
          return {
            ...dbMatch,
            icon: def.imageUrl || dbMatch.icon,
          };
        }
        return {
          id: `catalog_${def.code}`,
          nama: def.name,
          harga_coin: def.coins,
          icon: def.imageUrl || '',
        };
      });
      res.json({ ok: true, gifts: activeGifts });
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message, gifts: [] });
    }
  });

  app.post('/api/gifts/send', requireAuth, async (req: AuthedRequest, res) => {
    const giftId = String(req.body?.giftId || '').trim();
    const receiverId = String(req.body?.receiverId || '').trim();
    const receiverUsername = String(req.body?.receiverUsername || '').trim().replace(/^@/, '');
    const quantity = Number(req.body?.quantity || 1);

    if (!giftId) {
      res.status(400).json({ error: 'Hadiah wajib dipilih.' });
      return;
    }

    const state = store.getState();
    const receiverUser =
      (receiverId
        ? state.users.find((u) => u.id === receiverId || u.supabaseUserId === receiverId)
        : undefined) ||
      (receiverUsername
        ? state.users.find((u) => u.username.toLowerCase() === receiverUsername.toLowerCase())
        : undefined) ||
      null;

    const receiverSupaUuid =
      receiverUser?.supabaseUserId ||
      (/^[0-9a-f-]{36}$/i.test(receiverId) && !receiverUser ? receiverId : undefined);

    const safeQty = Number.isFinite(quantity) && quantity >= 1 ? Math.min(99, Math.floor(quantity)) : 1;
    if (!getServerSupabaseConfig().hasServiceRole) {
      const catalogDef = giftId.startsWith('catalog_')
        ? findMagicLexGift(giftId.slice('catalog_'.length))
        : findMagicLexGift(giftId);
      if (!catalogDef) {
        res.status(400).json({ error: 'Hadiah tidak ditemukan di katalog.' });
        return;
      }
      if (receiverUser && receiverUser.id === req.user!.id) {
        res.status(400).json({ error: 'Tidak dapat mengirim hadiah ke akun Anda sendiri.' });
        return;
      }
      const totalCoins = catalogDef.coins * safeQty;
      const senderWallet = store.ensureWallet(req.user!.id);
      if (senderWallet.coinsBalance < totalCoins) {
        res.status(402).json({
          ok: false,
          code: 'INSUFFICIENT_BALANCE',
          error: 'Saldo tidak cukup, Top Up dulu',
          balance: senderWallet.coinsBalance,
          required: totalCoins,
        });
        return;
      }
      const createdAt = new Date().toISOString();
      senderWallet.coinsBalance -= totalCoins;
      senderWallet.transactions = [
        {
          id: store.uuid(),
          type: 'gift_sent',
          amountCoins: -totalCoins,
          description: `Mengirim ${safeQty}x ${catalogDef.name}${receiverUser ? ` ke @${receiverUser.username}` : ''}`,
          status: 'demo_completed',
          createdAt,
        },
        ...senderWallet.transactions.slice(0, 199),
      ];
      if (receiverUser && receiverUser.id !== req.user!.id) {
        const recvWallet = store.ensureWallet(receiverUser.id);
        recvWallet.coinsBalance += totalCoins;
        recvWallet.liveEarningsCoins += totalCoins;
        recvWallet.transactions = [
          {
            id: store.uuid(),
            type: 'gift_received',
            amountCoins: totalCoins,
            description: `Menerima ${safeQty}x ${catalogDef.name} dari @${req.user!.username}`,
            status: 'demo_completed',
            createdAt,
          },
          ...recvWallet.transactions.slice(0, 199),
        ];
        const notif = {
          id: store.uuid(),
          userId: receiverUser.id,
          actorId: req.user!.id,
          type: 'gift' as const,
          title: `Hadiah: ${catalogDef.name}`,
          body: `${req.user!.displayName} mengirim hadiah ${catalogDef.name} (${totalCoins} koin).`,
          isRead: false,
          createdAt,
        };
        store.getState().notifications.unshift(notif);
        broadcastToUser(receiverUser.id, 'notification:new', {
          ...notif,
          actorName: req.user!.displayName,
          actorAvatar: req.user!.avatarUrl,
        });
        broadcastToUser(receiverUser.id, 'wallet:updated', {
          userId: receiverUser.id,
          balance: recvWallet.coinsBalance,
        });
      }
      store.persist();
      broadcastToUser(req.user!.id, 'wallet:updated', {
        userId: req.user!.id,
        balance: senderWallet.coinsBalance,
      });
      res.status(201).json({
        ok: true,
        gift: {
          id: giftId,
          nama: catalogDef.name,
          harga_coin: catalogDef.coins,
          icon: catalogDef.imageUrl || '',
        },
        quantity: safeQty,
        totalCoins,
        balance: senderWallet.coinsBalance,
        usedStarTransfers: false,
      });
      return;
    }

    try {
      const catalogDef = giftId.startsWith('catalog_')
        ? findMagicLexGift(giftId.slice('catalog_'.length))
        : undefined;
      if (catalogDef) {
        const sent = await sendCatalogGiftAtomically({
          senderUser: req.user!,
          receiverUser,
          receiverSupabaseId: receiverSupaUuid,
          giftCode: catalogDef.code,
          giftName: catalogDef.name,
          unitCoins: catalogDef.coins,
          quantity,
        });
        if (!sent.ok) {
          res.status(sent.status).json({
            ok: false,
            code: sent.code,
            error: sent.error,
            balance: sent.balance,
            required: sent.required,
          });
          return;
        }
        const syntheticGift = {
          id: giftId,
          nama: catalogDef.name,
          harga_coin: catalogDef.coins,
          icon: catalogDef.imageUrl || '',
        };
        if (receiverUser && receiverUser.id !== req.user!.id) {
          const notif = {
            id: store.uuid(),
            userId: receiverUser.id,
            actorId: req.user!.id,
            type: 'gift' as const,
            title: `Hadiah: ${syntheticGift.nama}`,
            body: `${req.user!.displayName} mengirim hadiah ${syntheticGift.nama} (${sent.totalCoins} koin).`,
            isRead: false,
            createdAt: new Date().toISOString(),
          };
          store.getState().notifications.unshift(notif);
          store.persist();
          broadcastToUser(receiverUser.id, 'notification:new', {
            ...notif,
            actorName: req.user!.displayName,
            actorAvatar: req.user!.avatarUrl,
          });
          broadcastToUser(receiverUser.id, 'wallet:updated', { userId: receiverUser.id });
        }
        broadcastToUser(req.user!.id, 'wallet:updated', {
          userId: req.user!.id,
          balance: sent.senderBalance,
        });
        res.status(201).json({
          ok: true,
          gift: syntheticGift,
          quantity: sent.quantity,
          totalCoins: sent.totalCoins,
          balance: sent.senderBalance,
          usedStarTransfers: false,
        });
        return;
      }

      const result = await sendStarGiftAtomically({
        senderUser: req.user!,
        receiverUser,
        receiverSupabaseId: receiverSupaUuid,
        giftId,
        quantity,
      });

      if (!result.ok) {
        res.status(result.status).json({
          ok: false,
          code: result.code,
          error: result.error,
          balance: result.balance,
          required: result.required,
        });
        return;
      }

      if (receiverUser && receiverUser.id !== req.user!.id) {
        const notif = {
          id: store.uuid(),
          userId: receiverUser.id,
          actorId: req.user!.id,
          type: 'gift' as const,
          title: `Hadiah: ${result.gift.nama}`,
          body: `${req.user!.displayName} mengirim hadiah ${result.gift.nama} (${result.totalCoins} koin).`,
          isRead: false,
          createdAt: new Date().toISOString(),
        };
        store.getState().notifications.unshift(notif);
        store.persist();
        broadcastToUser(receiverUser.id, 'notification:new', {
          ...notif,
          actorName: req.user!.displayName,
          actorAvatar: req.user!.avatarUrl,
        });
        broadcastToUser(receiverUser.id, 'wallet:updated', { userId: receiverUser.id });
      }

      broadcastToUser(req.user!.id, 'wallet:updated', {
        userId: req.user!.id,
        balance: result.senderBalance,
      });

      res.status(201).json({
        ok: true,
        gift: result.gift,
        quantity: result.quantity,
        totalCoins: result.totalCoins,
        balance: result.senderBalance,
        usedStarTransfers: result.usedStarTransfers,
      });
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // JivLaw SHOP
  app.get('/api/shop/products', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const state = store.getState();
    const products = state.products
      .filter((p) => {
        if (category && category !== 'Semua' && p.category !== category) return false;
        if (q && !p.title.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((p) => {
        const seller = state.users.find((u) => u.id === p.sellerId);
        return {
          ...p,
          sellerName: seller?.displayName || 'JivLaw Atelier',
          sellerUsername: seller?.username || 'jivlaw.atelier',
        };
      });
    const categories = ['Semua', ...Array.from(new Set(state.products.map((p) => p.category)))];
    res.json({
      products,
      categories,
      paymentGatewayConfigured: Boolean(process.env.PAYMENT_GATEWAY_PUBLIC_KEY && process.env.PAYMENT_GATEWAY_SECRET_KEY),
    });
  });

  app.get('/api/shop/orders', requireAuth, (req: AuthedRequest, res) => {
    const orders = store.getState().orders.filter((o) => o.buyerId === req.user!.id);
    res.json({ orders });
  });

  app.post('/api/shop/orders', requireAuth, (req: AuthedRequest, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (items.length === 0) {
      res.status(400).json({ error: 'Keranjang belanja kosong.' });
      return;
    }
    const state = store.getState();
    let totalIdr = 0;
    const normalizedItems: { productId: string; title: string; qty: number; priceIdr: number }[] = [];
    for (const item of items) {
      const prod = state.products.find((p) => p.id === item.productId);
      if (!prod) continue;
      const qty = Math.max(1, Math.min(10, Number(item.qty || 1)));
      totalIdr += prod.priceIdr * qty;
      normalizedItems.push({ productId: prod.id, title: prod.title, qty, priceIdr: prod.priceIdr });
    }
    if (normalizedItems.length === 0) {
      res.status(400).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    const order = {
      id: store.uuid(),
      buyerId: req.user!.id,
      items: normalizedItems,
      totalIdr,
      status: 'pending_gateway' as const,
      createdAt: new Date().toISOString(),
    };
    state.orders.unshift(order);
    store.persist();
    res.status(201).json({
      order,
      notice: 'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).',
    });
  });

  // JIVLO MARKET (Marketplace internal JivLaw — terpisah dari HomeFeed & tanpa sistem pembayaran internal)
  const MARKET_CATEGORIES: DbMarketCategory[] = [
    'Elektronik',
    'Pakaian dan aksesori',
    'Kendaraan',
    'Perabot dan perlengkapan rumah',
    'Properti',
    'Kebutuhan sehari-hari',
    'Kategori lainnya',
  ];
  const MARKET_CATEGORY_SET = new Set<string>(MARKET_CATEGORIES);
  const MARKET_CURRENCY_SET = new Set<string>([
    'IDR', 'USD', 'MYR', 'SGD', 'EUR', 'GBP', 'JPY', 'SAR', 'AED', 'THB', 'KRW', 'CNY', 'AUD',
    'PHP', 'VND', 'INR', 'LAK', 'KHR', 'MMK', 'NPR', 'PLN', 'CHF', 'CAD', 'HKD', 'TWD', 'TRY', 'RUB', 'BRL',
  ]);
  const MARKET_CONDITION_SET = new Set<string>(['Baru', 'Bekas']);

  const isSafeMarketMediaUrl = (rawUrl: unknown): rawUrl is string => {
    if (typeof rawUrl !== 'string') return false;
    const clean = rawUrl.trim();
    if (!clean || clean.length > 1000) return false;
    if (/^\/uploads\/[a-zA-Z0-9._-]+$/.test(clean)) return true;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol !== 'https:') return false;
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '0.0.0.0' ||
        host.endsWith('.local') ||
        /^10\./.test(host) ||
        /^192\.168\./.test(host) ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  };

  const parseOptionalIntId = (val: unknown): number | null => {
    if (val === null || val === undefined || val === '') return null;
    const num = Number(val);
    return Number.isInteger(num) && num > 0 ? num : null;
  };

  const sanitizeShortLocationStr = (val: unknown, maxLen = 120): string | null => {
    if (typeof val !== 'string') return null;
    const clean = val.replace(/\s+/g, ' ').trim().slice(0, maxLen);
    return clean || null;
  };

  app.get('/api/market/listings', (req: AuthedRequest, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const sellerId = String(req.query.sellerId || '').trim();
    const countryIdParam = parseOptionalIntId(req.query.countryId);
    const admin1IdParam = parseOptionalIntId(req.query.admin1Id);
    const admin2IdParam = parseOptionalIntId(req.query.admin2Id);
    const countryCodeParam = sanitizeShortLocationStr(req.query.countryCode, 4)?.toUpperCase() || null;
    const viewerId = req.user?.id || null;
    const state = store.getState();
    const rawListings = Array.isArray(state.marketListings) ? state.marketListings : [];

    const filtered = rawListings
      .filter((item) => {
        if (item.moderationStatus === 'deleted_perm') return false;
        if (item.moderationStatus === 'hidden_temp' && item.sellerId !== viewerId) return false;
        if (item.status !== 'active' && item.sellerId !== viewerId) return false;
        if (category && category !== 'Semua' && item.category !== category) return false;
        if (sellerId && item.sellerId !== sellerId) return false;
        if (countryIdParam !== null && item.countryId !== countryIdParam) return false;
        if (countryCodeParam && (item.countryCode || '').toUpperCase() !== countryCodeParam) return false;
        if (admin1IdParam !== null && item.admin1Id !== admin1IdParam) return false;
        if (admin2IdParam !== null && item.admin2Id !== admin2IdParam) return false;
        if (q) {
          const hay = `${item.title} ${item.description} ${item.specifications} ${item.category} ${item.locationText} ${item.locationDisplay || ''} ${item.admin2Name || ''} ${item.admin1Name || ''} ${item.countryName || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((item) => store.toPublicMarketListing(item, viewerId));

    res.json({
      listings: filtered,
      categories: ['Semua', ...MARKET_CATEGORIES],
    });
  });

  app.get('/api/market/listings/:id', (req: AuthedRequest, res) => {
    const viewerId = req.user?.id || null;
    const rawListings = Array.isArray(store.getState().marketListings)
      ? store.getState().marketListings!
      : [];
    const found = rawListings.find((item) => item.id === req.params.id);
    if (
      !found ||
      found.moderationStatus === 'deleted_perm' ||
      (found.moderationStatus === 'hidden_temp' && found.sellerId !== viewerId) ||
      (found.status !== 'active' && found.sellerId !== viewerId)
    ) {
      res.status(404).json({ error: 'Barang tidak ditemukan di Jivlo Market.' });
      return;
    }
    res.json({ listing: store.toPublicMarketListing(found, viewerId) });
  });

  app.post('/api/market/listings', requireAuth, async (req: AuthedRequest, res) => {
    if (!checkRateLimit(`market-create:${req.user!.id}`, 20, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak unggahan produk. Mohon tunggu sebentar.' });
      return;
    }
    const body = req.body || {};
    const title = String(body.title || '').trim().slice(0, 120);
    const category = String(body.category || '').trim();
    const priceRaw = Number(body.price);
    const currency = String(body.currency || 'IDR').trim().toUpperCase();
    const condition = String(body.condition || '').trim();
    const specifications = String(body.specifications || '').trim().slice(0, 1500);
    const description = String(body.description || '').trim().slice(0, 4000);
    const countryId = parseOptionalIntId(body.countryId ?? body.country_id);
    const admin1Id = parseOptionalIntId(body.admin1Id ?? body.admin1_id);
    const admin2Id = parseOptionalIntId(body.admin2Id ?? body.admin2_id);
    const countryCode = sanitizeShortLocationStr(body.countryCode ?? body.country_code, 4)?.toUpperCase() || null;
    const countryName = sanitizeShortLocationStr(body.countryName ?? body.country_name, 120);
    const admin1Name = sanitizeShortLocationStr(body.admin1Name ?? body.admin1_name, 120);
    const admin2Name = sanitizeShortLocationStr(body.admin2Name ?? body.admin2_name, 120);
    const formattedStructuredLoc = [admin2Name, admin1Name, countryName]
      .filter((s): s is string => Boolean(s))
      .join(', ');
    const locationText =
      sanitizeShortLocationStr(body.locationText ?? body.location_text, 240) || formattedStructuredLoc;
    const locationDisplay =
      formattedStructuredLoc ||
      sanitizeShortLocationStr(body.locationDisplay ?? body.location_display, 240) ||
      locationText ||
      null;
    // Privacy: market listings always show general selected area, never raw street address
    const locationPrivacy: DbMarketLocationPrivacy = 'general';
    const rawLat = body.latitude === null || body.latitude === '' || body.latitude === undefined ? null : Number(body.latitude);
    const rawLng = body.longitude === null || body.longitude === '' || body.longitude === undefined ? null : Number(body.longitude);
    const hasCoords =
      rawLat !== null &&
      rawLng !== null &&
      Number.isFinite(rawLat) &&
      Number.isFinite(rawLng) &&
      rawLat >= -90 &&
      rawLat <= 90 &&
      rawLng >= -180 &&
      rawLng <= 180;
    const photosInput: unknown[] = Array.isArray(body.photos) ? body.photos : [];
    const photos = photosInput
      .filter((u): u is string => isSafeMarketMediaUrl(u))
      .slice(0, 5);
    const bodyImageUrl = isSafeMarketMediaUrl(body.image_url) ? body.image_url.trim() : undefined;
    const imageUrl = bodyImageUrl || photos[0] || undefined;
    if (bodyImageUrl && !photos.includes(bodyImageUrl)) {
      photos.unshift(bodyImageUrl);
    }
    const videoUrl = isSafeMarketMediaUrl(body.videoUrl) ? body.videoUrl.trim() : undefined;
    const videoCoverUrl =
      videoUrl && isSafeMarketMediaUrl(body.videoCoverUrl)
        ? body.videoCoverUrl.trim()
        : undefined;

    if (!title || title.length < 2) {
      res.status(400).json({ error: 'Nama barang wajib diisi (minimal 2 karakter).' });
      return;
    }
    if (!MARKET_CATEGORY_SET.has(category)) {
      res.status(400).json({ error: 'Kategori barang tidak valid.' });
      return;
    }
    if (!Number.isFinite(priceRaw) || priceRaw < 0) {
      res.status(400).json({ error: 'Harga barang harus berupa angka yang valid.' });
      return;
    }
    if (!MARKET_CURRENCY_SET.has(currency)) {
      res.status(400).json({ error: 'Mata uang tidak didukung.' });
      return;
    }
    if (!MARKET_CONDITION_SET.has(condition)) {
      res.status(400).json({ error: 'Kondisi barang harus Baru atau Bekas.' });
      return;
    }
    if (!locationText) {
      res.status(400).json({ error: 'Lokasi barang wajib dipilih.' });
      return;
    }

    const now = new Date().toISOString();
    const newListing: DbMarketListing = {
      id: store.uuid(),
      sellerId: req.user!.id,
      title,
      category: category as DbMarketCategory,
      price: Math.round(priceRaw * 100) / 100,
      currency: currency as DbMarketCurrency,
      condition: condition as DbMarketCondition,
      description,
      specifications,
      locationText,
      locationDisplay,
      locationPrivacy,
      countryId,
      admin1Id,
      admin2Id,
      countryCode,
      countryName,
      admin1Name,
      admin2Name,
      latitude: hasCoords ? rawLat : null,
      longitude: hasCoords ? rawLng : null,
      imageUrl,
      photos,
      videoUrl,
      videoCoverUrl,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    const state = store.getState();
    if (!Array.isArray(state.marketListings)) {
      state.marketListings = [];
    }
    state.marketListings.unshift(newListing);
    store.persist();

    const supaCfg = getServerSupabaseConfig();
    const supabaseSynced = await syncMarketListingToSupabase(
      supaCfg,
      newListing,
      req.user!.supabaseUserId
    );
    void evaluateContentRisk({
      targetType: 'market_listing',
      targetId: newListing.id,
      author: req.user!,
      text: `${title} ${description} ${specifications}`,
    });

    res.status(201).json({
      listing: store.toPublicMarketListing(newListing, req.user!.id),
      supabaseSynced,
    });
  });

  app.patch('/api/market/listings/:id', requireAuth, async (req: AuthedRequest, res) => {
    const state = store.getState();
    const list = Array.isArray(state.marketListings) ? state.marketListings : [];
    const existing = list.find((item) => item.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Barang tidak ditemukan.' });
      return;
    }
    if (existing.sellerId !== req.user!.id) {
      res.status(403).json({ error: 'Anda hanya dapat mengedit barang milik sendiri.' });
      return;
    }

    const body = req.body || {};
    if (body.title !== undefined) {
      const title = String(body.title || '').trim().slice(0, 120);
      if (title.length < 2) {
        res.status(400).json({ error: 'Nama barang minimal 2 karakter.' });
        return;
      }
      existing.title = title;
    }
    if (body.category !== undefined) {
      const category = String(body.category || '').trim();
      if (!MARKET_CATEGORY_SET.has(category)) {
        res.status(400).json({ error: 'Kategori barang tidak valid.' });
        return;
      }
      existing.category = category as DbMarketCategory;
    }
    if (body.price !== undefined) {
      const priceRaw = Number(body.price);
      if (!Number.isFinite(priceRaw) || priceRaw < 0) {
        res.status(400).json({ error: 'Harga barang tidak valid.' });
        return;
      }
      existing.price = Math.round(priceRaw * 100) / 100;
    }
    if (body.currency !== undefined) {
      const currency = String(body.currency || '').trim().toUpperCase();
      if (!MARKET_CURRENCY_SET.has(currency)) {
        res.status(400).json({ error: 'Mata uang tidak didukung.' });
        return;
      }
      existing.currency = currency as DbMarketCurrency;
    }
    if (body.condition !== undefined) {
      const condition = String(body.condition || '').trim();
      if (!MARKET_CONDITION_SET.has(condition)) {
        res.status(400).json({ error: 'Kondisi barang harus Baru atau Bekas.' });
        return;
      }
      existing.condition = condition as DbMarketCondition;
    }
    if (body.specifications !== undefined) {
      existing.specifications = String(body.specifications || '').trim().slice(0, 1500);
    }
    if (body.description !== undefined) {
      existing.description = String(body.description || '').trim().slice(0, 4000);
    }
    if (body.countryId !== undefined || body.country_id !== undefined) {
      existing.countryId = parseOptionalIntId(body.countryId ?? body.country_id);
    }
    if (body.admin1Id !== undefined || body.admin1_id !== undefined) {
      existing.admin1Id = parseOptionalIntId(body.admin1Id ?? body.admin1_id);
    }
    if (body.admin2Id !== undefined || body.admin2_id !== undefined) {
      existing.admin2Id = parseOptionalIntId(body.admin2Id ?? body.admin2_id);
    }
    if (body.countryCode !== undefined || body.country_code !== undefined) {
      existing.countryCode =
        sanitizeShortLocationStr(body.countryCode ?? body.country_code, 4)?.toUpperCase() || null;
    }
    if (body.countryName !== undefined || body.country_name !== undefined) {
      existing.countryName = sanitizeShortLocationStr(body.countryName ?? body.country_name, 120);
    }
    if (body.admin1Name !== undefined || body.admin1_name !== undefined) {
      existing.admin1Name = sanitizeShortLocationStr(body.admin1Name ?? body.admin1_name, 120);
    }
    if (body.admin2Name !== undefined || body.admin2_name !== undefined) {
      existing.admin2Name = sanitizeShortLocationStr(body.admin2Name ?? body.admin2_name, 120);
    }
    const patchStructuredLoc = [existing.admin2Name, existing.admin1Name, existing.countryName]
      .filter((s): s is string => Boolean(s))
      .join(', ');
    if (body.locationText !== undefined || body.location_text !== undefined) {
      const loc =
        sanitizeShortLocationStr(body.locationText ?? body.location_text, 240) || patchStructuredLoc;
      if (!loc) {
        res.status(400).json({ error: 'Lokasi barang wajib dipilih.' });
        return;
      }
      existing.locationText = loc;
      existing.locationDisplay = patchStructuredLoc || loc;
    } else if (patchStructuredLoc) {
      existing.locationDisplay = patchStructuredLoc;
      existing.locationText = patchStructuredLoc;
    }
    if (body.locationDisplay !== undefined || body.location_display !== undefined) {
      existing.locationDisplay =
        patchStructuredLoc ||
        sanitizeShortLocationStr(body.locationDisplay ?? body.location_display, 240) ||
        existing.locationText;
    }
    existing.locationPrivacy = 'general';
    if (body.latitude !== undefined || body.longitude !== undefined) {
      if (body.latitude === null || body.longitude === null || body.latitude === '' || body.longitude === '') {
        existing.latitude = null;
        existing.longitude = null;
      } else {
        const lat = Number(body.latitude);
        const lng = Number(body.longitude);
        if (
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          lat >= -90 &&
          lat <= 90 &&
          lng >= -180 &&
          lng <= 180
        ) {
          existing.latitude = lat;
          existing.longitude = lng;
        }
      }
    }
    if (Array.isArray(body.photos)) {
      const photos = body.photos
        .filter((u: unknown): u is string => isSafeMarketMediaUrl(u))
        .slice(0, 5);
      existing.photos = photos;
      existing.imageUrl = isSafeMarketMediaUrl(body.image_url)
        ? body.image_url.trim()
        : photos[0] || undefined;
    } else if (body.image_url !== undefined) {
      existing.imageUrl = isSafeMarketMediaUrl(body.image_url)
        ? body.image_url.trim()
        : undefined;
    }
    if (body.videoUrl !== undefined) {
      if (body.videoUrl === null || body.videoUrl === '') {
        existing.videoUrl = undefined;
        existing.videoCoverUrl = undefined;
      } else if (isSafeMarketMediaUrl(body.videoUrl)) {
        existing.videoUrl = body.videoUrl.trim();
        existing.videoCoverUrl = isSafeMarketMediaUrl(body.videoCoverUrl)
          ? body.videoCoverUrl.trim()
          : existing.videoCoverUrl;
      }
    }
    if (body.status === 'active' || body.status === 'sold' || body.status === 'archived') {
      existing.status = body.status;
    }

    existing.updatedAt = new Date().toISOString();
    store.persist();

    const supaCfg = getServerSupabaseConfig();
    const supabaseSynced = await syncMarketListingToSupabase(
      supaCfg,
      existing,
      req.user!.supabaseUserId
    );

    res.json({
      listing: store.toPublicMarketListing(existing, req.user!.id),
      supabaseSynced,
    });
  });

  app.delete('/api/market/listings/:id', requireAuth, async (req: AuthedRequest, res) => {
    const state = store.getState();
    const list = Array.isArray(state.marketListings) ? state.marketListings : [];
    const idx = list.findIndex((item) => item.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Barang tidak ditemukan.' });
      return;
    }
    const existing = list[idx];
    if (existing.sellerId !== req.user!.id) {
      res.status(403).json({ error: 'Anda hanya dapat menghapus barang milik sendiri.' });
      return;
    }

    list.splice(idx, 1);
    store.persist();

    const supaCfg = getServerSupabaseConfig();
    void deleteMarketListingFromSupabase(supaCfg, existing.id);

    res.json({ ok: true });
  });

  app.post('/api/market/listings/:id/report', requireAuth, (req: AuthedRequest, res) => {
    const listingId = String(req.params.id || '').trim().slice(0, 120);
    if (!listingId) {
      res.status(400).json({ error: 'ID barang tidak valid.' });
      return;
    }
    const reason = String(req.body?.reason || 'Laporan barang mencurigakan').trim().slice(0, 300) || 'Laporan barang mencurigakan';
    store.getState().reports.push({
      id: store.uuid(),
      reporterId: req.user!.id,
      targetType: 'market_listing',
      targetId: listingId,
      reason,
      createdAt: new Date().toISOString(),
    });
    store.persist();
    registerUserReportIntoSecurityQueue({
      reporterId: req.user!.id,
      targetType: 'market_listing',
      targetId: listingId,
      reason,
    });
    res.json({ ok: true });
  });

  const marketGeocodeCache = new Map<string, { data: unknown; expiresAt: number }>();

  app.get('/api/market/reverse-geocode', async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Koordinat tidak valid.' });
      return;
    }
    const key = `rev:${lat.toFixed(2)},${lng.toFixed(2)}`;
    const cached = marketGeocodeCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat.toFixed(4)
      )}&lon=${encodeURIComponent(lng.toFixed(4))}&zoom=10&addressdetails=1`;
      const upstream = await fetch(url, {
        headers: {
          'User-Agent': 'JivloMarket/1.0 (+https://jivlaw.app)',
          'Accept-Language': 'id,en',
        },
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));
      if (!upstream.ok) {
        res.json({ ok: false });
        return;
      }
      const json = (await upstream.json()) as {
        address?: Record<string, string>;
        display_name?: string;
      };
      const addr = json.address || {};
      const city =
        addr.city_district ||
        addr.city ||
        addr.town ||
        addr.municipality ||
        addr.county ||
        addr.state_district ||
        addr.state ||
        '';
      const region = addr.state || addr.region || '';
      const countryName = addr.country || '';
      const countryCode = addr.country_code ? String(addr.country_code).toUpperCase() : '';
      const payload = {
        ok: true,
        city,
        region,
        countryName,
        countryCode,
      };
      marketGeocodeCache.set(key, { data: payload, expiresAt: Date.now() + 30 * 60_000 });
      res.json(payload);
    } catch {
      res.json({ ok: false });
    }
  });

  app.get('/api/market/geocode', async (req, res) => {
    const q = String(req.query.q || '').trim().slice(0, 120);
    if (q.length < 2) {
      res.status(400).json({ error: 'Query lokasi minimal 2 karakter.' });
      return;
    }
    const key = `fwd:${q.toLowerCase()}`;
    const cached = marketGeocodeCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&limit=1`;
      const upstream = await fetch(url, {
        headers: {
          'User-Agent': 'JivloMarket/1.0 (+https://jivlaw.app)',
          'Accept-Language': 'id,en',
        },
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));
      if (!upstream.ok) {
        res.json({ ok: false });
        return;
      }
      const arr = (await upstream.json()) as { lat?: string; lon?: string }[];
      const first = Array.isArray(arr) ? arr[0] : undefined;
      const lat = first?.lat ? Number(first.lat) : NaN;
      const lng = first?.lon ? Number(first.lon) : NaN;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        res.json({ ok: false });
        return;
      }
      const payload = { ok: true, lat, lng };
      marketGeocodeCache.set(key, { data: payload, expiresAt: Date.now() + 60 * 60_000 });
      res.json(payload);
    } catch {
      res.json({ ok: false });
    }
  });

  // MARKET GLOBAL GEO DATABASE PROXY (reads existing Supabase tables: country_info, countries, admin1_provinces, admin1, admin2)
  const sanitizeGeoFilterTerm = (raw: unknown): string =>
    String(raw || '')
      .replace(/[%_(),.*"\\;]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);

  const marketGeoCountriesCache: { data: any[] | null; expiresAt: number } = {
    data: null,
    expiresAt: 0,
  };
  const marketGeoAdmin1Cache = new Map<string, { data: any[]; expiresAt: number }>();

  const MARKET_COUNTRY_INDONESIAN_ALIASES: Record<string, { displayId?: string; aliases: string[] }> = {
    AE: { displayId: 'Uni Emirat Arab', aliases: ['uni emirat arab', 'emirat arab', 'uea', 'uae', 'dubai', 'abu dhabi'] },
    SA: { displayId: 'Arab Saudi', aliases: ['arab saudi', 'saudi', 'ksa', 'saudi arabia', 'mekkah', 'makkah', 'madinah', 'riyadh', 'jeddah'] },
    QA: { aliases: ['qatar', 'doha'] },
    KW: { aliases: ['kuwait'] },
    BH: { aliases: ['bahrain', 'manama'] },
    OM: { aliases: ['oman', 'muscat'] },
    ID: { displayId: 'Indonesia', aliases: ['indonesia', 'ri'] },
    MY: { aliases: ['malaysia', 'kuala lumpur'] },
    SG: { displayId: 'Singapura', aliases: ['singapura', 'singapore'] },
    JP: { displayId: 'Jepang', aliases: ['jepang', 'japan', 'tokyo', 'osaka'] },
    KR: { displayId: 'Korea Selatan', aliases: ['korea selatan', 'korsel', 'south korea', 'seoul'] },
    CN: { displayId: 'Tiongkok', aliases: ['tiongkok', 'cina', 'china', 'beijing', 'shanghai'] },
    US: { displayId: 'Amerika Serikat', aliases: ['amerika', 'amerika serikat', 'usa', 'united states'] },
    GB: { displayId: 'Inggris', aliases: ['inggris', 'britania', 'uk', 'united kingdom', 'london'] },
    DE: { displayId: 'Jerman', aliases: ['jerman', 'germany', 'deutschland', 'berlin'] },
    NL: { displayId: 'Belanda', aliases: ['belanda', 'netherlands', 'holland', 'amsterdam'] },
    FR: { displayId: 'Prancis', aliases: ['prancis', 'perancis', 'france', 'paris'] },
    IT: { displayId: 'Italia', aliases: ['italia', 'italy', 'rome', 'milan'] },
    PL: { displayId: 'Polandia', aliases: ['polandia', 'poland', 'warsaw'] },
    TR: { displayId: 'Turki', aliases: ['turki', 'turkey', 'turkiye', 'istanbul'] },
    EG: { displayId: 'Mesir', aliases: ['mesir', 'egypt', 'cairo'] },
    PH: { displayId: 'Filipina', aliases: ['filipina', 'philippines', 'manila'] },
    KH: { displayId: 'Kamboja', aliases: ['kamboja', 'cambodia', 'phnom penh'] },
    TH: { aliases: ['thailand', 'bangkok'] },
    VN: { aliases: ['vietnam', 'hanoi', 'ho chi minh'] },
    AU: { aliases: ['australia', 'sydney', 'melbourne'] },
  };

  async function supaGeoFetchJson<T>(
    supaUrl: string,
    supaKey: string,
    pathWithQuery: string
  ): Promise<T | null> {
    try {
      const r = await fetch(`${supaUrl}/rest/v1/${pathWithQuery}`, {
        headers: {
          apikey: supaKey,
          Authorization: `Bearer ${supaKey}`,
        },
      });
      if (!r.ok) return null;
      return (await r.json()) as T;
    } catch {
      return null;
    }
  }

  async function loadAllMarketCountriesCached(supaUrl: string, supaKey: string) {
    if (marketGeoCountriesCache.data && marketGeoCountriesCache.expiresAt > Date.now()) {
      return marketGeoCountriesCache.data;
    }
    const [ciRows, cRows] = await Promise.all([
      supaGeoFetchJson<
        {
          iso: string;
          country: string;
          geonameid: number;
          population?: number | null;
          capital?: string | null;
          continent?: string | null;
          currency_code?: string | null;
        }[]
      >(
        supaUrl,
        supaKey,
        'country_info?select=iso,country,geonameid,population,capital,continent,currency_code&order=country.asc&limit=500'
      ),
      supaGeoFetchJson<
        {
          geoname_id: number;
          country_code: string;
          country_name: string;
          ascii_name?: string | null;
          population?: number | null;
        }[]
      >(
        supaUrl,
        supaKey,
        'countries?select=geoname_id,country_code,country_name,ascii_name,population&order=country_name.asc&limit=500'
      ),
    ]);

    const byCode = new Map<string, any>();
    if (Array.isArray(ciRows)) {
      for (const row of ciRows) {
        const cc = String(row.iso || '').trim().toUpperCase();
        const name = String(row.country || '').trim();
        if (!cc || !name) continue;
        byCode.set(cc, {
          geoname_id: Number(row.geonameid) || 0,
          country_code: cc,
          country_name: name,
          ascii_name: name,
          population: Number(row.population) || 0,
          capital: row.capital || null,
          continent: row.continent || null,
          currency_code: row.currency_code || null,
        });
      }
    }
    if (Array.isArray(cRows)) {
      for (const row of cRows) {
        const cc = String(row.country_code || '').trim().toUpperCase();
        const name = String(row.country_name || '').trim();
        if (!cc || !name) continue;
        const existing = byCode.get(cc);
        if (!existing) {
          byCode.set(cc, {
            geoname_id: Number(row.geoname_id) || 0,
            country_code: cc,
            country_name: name,
            ascii_name: row.ascii_name || name,
            population: Number(row.population) || 0,
          });
        } else if (!existing.geoname_id && row.geoname_id) {
          existing.geoname_id = Number(row.geoname_id);
        }
      }
    }

    const sorted = Array.from(byCode.values()).sort((a, b) =>
      String(a.country_name).localeCompare(String(b.country_name), 'en', { sensitivity: 'base' })
    );
    if (sorted.length > 0) {
      marketGeoCountriesCache.data = sorted;
      marketGeoCountriesCache.expiresAt = Date.now() + 10 * 60_000;
    }
    return sorted;
  }

  async function loadMarketAdmin1ByCountryCached(
    supaUrl: string,
    supaKey: string,
    countryCode: string
  ) {
    const cc = countryCode.trim().toUpperCase();
    const cached = marketGeoAdmin1Cache.get(cc);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    // Keep Indonesia ('ID') strictly on public.admin1 so Indonesian codes & structure never change
    if (cc === 'ID') {
      const idRows = await supaGeoFetchJson<any[]>(
        supaUrl,
        supaKey,
        `admin1?select=geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name&country_code=eq.ID&order=admin1_name.asc&limit=500`
      );
      const clean = Array.isArray(idRows)
        ? idRows.map((a) => ({
            geoname_id: Number(a.geoname_id),
            full_code: String(a.full_code || ''),
            country_code: 'ID',
            admin1_code: String(a.admin1_code || ''),
            admin1_name: String(a.admin1_name || ''),
            ascii_name: a.ascii_name || a.admin1_name || null,
          }))
        : [];
      if (clean.length > 0) {
        marketGeoAdmin1Cache.set(cc, { data: clean, expiresAt: Date.now() + 10 * 60_000 });
      }
      return clean;
    }

    const [a1Rows, a1ProvRows] = await Promise.all([
      supaGeoFetchJson<any[]>(
        supaUrl,
        supaKey,
        `admin1?select=geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name&country_code=eq.${encodeURIComponent(
          cc
        )}&order=admin1_name.asc&limit=500`
      ),
      supaGeoFetchJson<any[]>(
        supaUrl,
        supaKey,
        `admin1_provinces?select=geonameid,full_code,country_iso,admin_code,name,name_ascii&country_iso=eq.${encodeURIComponent(
          cc
        )}&order=name.asc&limit=500`
      ),
    ]);

    const byKey = new Map<string, any>();
    const addRow = (row: any) => {
      const name = String(row.admin1_name || '').trim();
      if (!name) return;
      const key =
        String(row.full_code || '').trim().toUpperCase() ||
        `${cc}:${name.toLowerCase()}`;
      if (!byKey.has(key)) {
        byKey.set(key, row);
      }
    };

    if (Array.isArray(a1Rows)) {
      for (const a of a1Rows) {
        addRow({
          geoname_id: Number(a.geoname_id),
          full_code: String(a.full_code || ''),
          country_code: cc,
          admin1_code: String(a.admin1_code || ''),
          admin1_name: String(a.admin1_name || ''),
          ascii_name: a.ascii_name || a.admin1_name || null,
        });
      }
    }
    if (Array.isArray(a1ProvRows)) {
      for (const p of a1ProvRows) {
        addRow({
          geoname_id: Number(p.geonameid),
          full_code: String(p.full_code || `${cc}.${p.admin_code || ''}`),
          country_code: cc,
          admin1_code: String(p.admin_code || ''),
          admin1_name: String(p.name || ''),
          ascii_name: p.name_ascii || p.name || null,
        });
      }
    }

    const sorted = Array.from(byKey.values()).sort((a, b) =>
      String(a.admin1_name).localeCompare(String(b.admin1_name), 'en', { sensitivity: 'base' })
    );
    marketGeoAdmin1Cache.set(cc, { data: sorted, expiresAt: Date.now() + 10 * 60_000 });
    return sorted;
  }

  app.get('/api/market/locations/countries', async (_req, res) => {
    const cfg = getServerSupabaseConfig();
    const key = cfg.serviceKey || cfg.anonKey;
    if (!cfg.configured || !cfg.url || !key) {
      res.json({ countries: [] });
      return;
    }
    const countries = await loadAllMarketCountriesCached(cfg.url, key);
    res.json({ countries });
  });

  app.get('/api/market/locations/admin1', async (req, res) => {
    const cc = String(req.query.countryCode || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(cc)) {
      res.status(400).json({ error: 'Kode negara tidak valid.', items: [] });
      return;
    }
    const cfg = getServerSupabaseConfig();
    const key = cfg.serviceKey || cfg.anonKey;
    if (!cfg.configured || !cfg.url || !key) {
      res.json({ items: [] });
      return;
    }
    const items = await loadMarketAdmin1ByCountryCached(cfg.url, key, cc);
    res.json({ items });
  });

  app.get('/api/market/locations/admin2', async (req, res) => {
    const cfg = getServerSupabaseConfig();
    const key = cfg.serviceKey || cfg.anonKey;
    if (!cfg.configured || !cfg.url || !key) {
      res.json({ items: [], hasMore: false });
      return;
    }
    const cc = String(req.query.countryCode || '').trim().toUpperCase();
    const admin1GeonameId = req.query.admin1GeonameId ? Number(req.query.admin1GeonameId) : null;
    const fullCode = sanitizeGeoFilterTerm(req.query.fullCode).replace(/\s+/g, '');
    const admin1Code = sanitizeGeoFilterTerm(req.query.admin1Code).replace(/\s+/g, '');
    const search = sanitizeGeoFilterTerm(req.query.search);
    const limit = Math.max(1, Math.min(1000, Number(req.query.limit) || 200));
    const offset = Math.max(0, Number(req.query.offset) || 0);

    const params = new URLSearchParams();
    params.set(
      'select',
      'geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,ascii_name,admin1_geoname_id'
    );
    params.set('order', 'admin2_name.asc');
    params.set('offset', String(offset));
    params.set('limit', String(limit + 1));

    const andParts: string[] = [];
    if (/^[A-Z]{2}$/.test(cc)) {
      andParts.push(`country_code.eq.${cc}`);
    }

    const admin1OrParts: string[] = [];
    if (admin1GeonameId && Number.isFinite(admin1GeonameId)) {
      admin1OrParts.push(`admin1_geoname_id.eq.${admin1GeonameId}`);
    }
    if (fullCode && /^[A-Z]{2}\.[A-Za-z0-9]+$/.test(fullCode)) {
      admin1OrParts.push(`full_code.like.${fullCode}.*`);
    }
    if (/^[A-Z]{2}$/.test(cc) && admin1Code) {
      const unpadded = admin1Code.replace(/^0+/, '') || admin1Code;
      const padded = /^\d+$/.test(unpadded) ? unpadded.padStart(2, '0') : admin1Code;
      const variants = Array.from(new Set([admin1Code, unpadded, padded].filter(Boolean)));
      admin1OrParts.push(`and(country_code.eq.${cc},admin1_code.in.(${variants.join(',')}))`);
    }
    if (admin1OrParts.length > 0) {
      andParts.push(`or(${admin1OrParts.join(',')})`);
    }
    if (search) {
      andParts.push(`or(admin2_name.ilike.*${search}*,ascii_name.ilike.*${search}*)`);
    }

    if (andParts.length === 1) {
      if (/^[A-Z]{2}$/.test(cc) && admin1OrParts.length === 0 && !search) {
        params.set('country_code', `eq.${cc}`);
      } else {
        params.set('and', `(${andParts[0]})`);
      }
    } else if (andParts.length > 1) {
      params.set('and', `(${andParts.join(',')})`);
    }

    const rows = await supaGeoFetchJson<any[]>(cfg.url, key, `admin2?${params.toString()}`);
    if (!Array.isArray(rows)) {
      res.json({ items: [], hasMore: false });
      return;
    }
    const hasMore = rows.length > limit;
    const sliced = (hasMore ? rows.slice(0, limit) : rows).map((r) => ({
      ...r,
      geoname_id: Number(r.geoname_id),
      admin1_geoname_id:
        r.admin1_geoname_id !== null && r.admin1_geoname_id !== undefined
          ? Number(r.admin1_geoname_id)
          : null,
      country_code: String(r.country_code || '').toUpperCase(),
    }));
    res.json({ items: sliced, hasMore });
  });

  app.get('/api/market/locations/search', async (req, res) => {
    const rawQuery = sanitizeGeoFilterTerm(req.query.q);
    if (rawQuery.length < 2) {
      res.json({ items: [], hasMore: false });
      return;
    }
    const cfg = getServerSupabaseConfig();
    const key = cfg.serviceKey || cfg.anonKey;
    if (!cfg.configured || !cfg.url || !key) {
      res.json({ items: [], hasMore: false });
      return;
    }

    const limit = Math.max(5, Math.min(60, Number(req.query.limit) || 25));
    const offset = Math.max(0, Number(req.query.offset) || 0);
    const countryFilter = String(req.query.countryCode || '').trim().toUpperCase();
    const lowerQ = rawQuery.toLowerCase();

    const countries = await loadAllMarketCountriesCached(cfg.url, key);
    const countryMap = new Map<string, any>();
    for (const c of countries) {
      countryMap.set(c.country_code, c);
    }

    // Match Indonesian aliases or direct country names across ALL 251 countries
    const extraSearchTerms = new Set<string>([rawQuery]);
    let aliasMatchedCountryCode: string | null = null;
    for (const [cc, info] of Object.entries(MARKET_COUNTRY_INDONESIAN_ALIASES)) {
      if (info.aliases.some((a) => a === lowerQ || a.startsWith(lowerQ) || lowerQ.includes(a))) {
        aliasMatchedCountryCode = cc;
        const cRow = countryMap.get(cc);
        if (cRow?.country_name) extraSearchTerms.add(cRow.country_name);
        for (const a of info.aliases.slice(0, 4)) extraSearchTerms.add(sanitizeGeoFilterTerm(a));
      }
    }
    if (lowerQ === 'mekkah' || lowerQ === 'mekah') extraSearchTerms.add('Makkah');
    if (lowerQ === 'madinah' || lowerQ === 'medinah') extraSearchTerms.add('Medina');

    const termList = Array.from(extraSearchTerms).filter((t) => t.length >= 2);
    const ccConstraint = /^[A-Z]{2}$/.test(countryFilter)
      ? countryFilter
      : '';

    const a2Or = termList
      .map((t) => `admin2_name.ilike.*${t}*,ascii_name.ilike.*${t}*`)
      .join(',');
    const a1Or = termList
      .map((t) => `admin1_name.ilike.*${t}*,ascii_name.ilike.*${t}*`)
      .join(',');
    const a1ProvOr = termList
      .map((t) => `name.ilike.*${t}*,name_ascii.ilike.*${t}*`)
      .join(',');

    const a2Params = new URLSearchParams();
    a2Params.set(
      'select',
      'geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,ascii_name,admin1_geoname_id'
    );
    a2Params.set('or', `(${a2Or})`);
    if (ccConstraint) a2Params.set('country_code', `eq.${ccConstraint}`);
    a2Params.set('order', 'admin2_name.asc');
    a2Params.set('offset', String(offset));
    a2Params.set('limit', String(limit + 1));

    const a1Params = new URLSearchParams();
    a1Params.set('select', 'geoname_id,full_code,country_code,admin1_code,admin1_name,ascii_name');
    a1Params.set('or', `(${a1Or})`);
    if (ccConstraint) a1Params.set('country_code', `eq.${ccConstraint}`);
    a1Params.set('order', 'admin1_name.asc');
    a1Params.set('limit', '15');

    const a1ProvParams = new URLSearchParams();
    a1ProvParams.set('select', 'geonameid,full_code,country_iso,admin_code,name,name_ascii');
    a1ProvParams.set('or', `(${a1ProvOr})`);
    if (ccConstraint) a1ProvParams.set('country_iso', `eq.${ccConstraint}`);
    a1ProvParams.set('order', 'name.asc');
    a1ProvParams.set('limit', '20');

    const [a2Raw, a1Raw, a1ProvRaw] = await Promise.all([
      supaGeoFetchJson<any[]>(cfg.url, key, `admin2?${a2Params.toString()}`),
      offset === 0 ? supaGeoFetchJson<any[]>(cfg.url, key, `admin1?${a1Params.toString()}`) : Promise.resolve([]),
      offset === 0
        ? supaGeoFetchJson<any[]>(cfg.url, key, `admin1_provinces?${a1ProvParams.toString()}`)
        : Promise.resolve([]),
    ]);

    const a2List = Array.isArray(a2Raw) ? a2Raw : [];
    const hasMore = a2List.length > limit;
    const slicedA2 = hasMore ? a2List.slice(0, limit) : a2List;

    // Preload parent provinces for matched countries so city items get accurate province names
    const neededCountries = Array.from(
      new Set(slicedA2.map((r) => String(r.country_code || '').toUpperCase()).filter(Boolean))
    );
    const countryAdmin1Lookup = new Map<string, Map<string, any>>();
    await Promise.all(
      neededCountries.map(async (cc) => {
        const list = await loadMarketAdmin1ByCountryCached(cfg.url, key, cc);
        const m = new Map<string, any>();
        for (const item of list) {
          if (item.full_code) m.set(String(item.full_code).toUpperCase(), item);
          if (item.geoname_id) m.set(`id:${item.geoname_id}`, item);
        }
        countryAdmin1Lookup.set(cc, m);
      })
    );

    const results: any[] = [];
    const seenKeys = new Set<string>();

    // 1. Countries matched directly or via Indonesian alias
    if (offset === 0 && !ccConstraint) {
      const matchedCountries = countries.filter((c) => {
        const nameLower = String(c.country_name || '').toLowerCase();
        const aliasEntry = MARKET_COUNTRY_INDONESIAN_ALIASES[c.country_code];
        return (
          nameLower.includes(lowerQ) ||
          c.country_code.toLowerCase() === lowerQ ||
          (aliasEntry?.aliases.some((a) => a.includes(lowerQ) || lowerQ.includes(a)) ?? false)
        );
      });

      for (const c of matchedCountries.slice(0, 10)) {
        const keyStr = `country:${c.country_code}`;
        if (seenKeys.has(keyStr)) continue;
        seenKeys.add(keyStr);
        const aliasDisplay = MARKET_COUNTRY_INDONESIAN_ALIASES[c.country_code]?.displayId;
        const secondary =
          aliasDisplay && aliasDisplay.toLowerCase() !== c.country_name.toLowerCase()
            ? aliasDisplay
            : c.country_code;
        results.push({
          key: keyStr,
          level: 'country',
          primaryLabel: c.country_name,
          secondaryLabel: secondary,
          formattedAddress: c.country_name,
          selection: {
            countryId: Number(c.geoname_id) || null,
            admin1Id: null,
            admin2Id: null,
            countryCode: c.country_code,
            countryName: c.country_name,
            admin1Name: null,
            admin2Name: null,
            formattedAddress: c.country_name,
          },
        });
      }

      // If user searched a country by alias or name (e.g. "Arab Saudi", "Qatar", "Kuwait", "Bahrain", "Oman"), also surface its provinces/cities
      const topCountryCode = matchedCountries[0]?.country_code || aliasMatchedCountryCode;
      const topCountryA2Count = topCountryCode
        ? slicedA2.filter((r) => String(r.country_code || '').toUpperCase() === topCountryCode).length
        : 0;
      if (topCountryCode && topCountryA2Count < 4) {
        const provs = await loadMarketAdmin1ByCountryCached(cfg.url, key, topCountryCode);
        const cName = countryMap.get(topCountryCode)?.country_name || topCountryCode;
        for (const p of provs.slice(0, 12)) {
          const pKey = `admin1:${p.geoname_id || p.full_code}`;
          if (seenKeys.has(pKey)) continue;
          seenKeys.add(pKey);
          const addr = `${p.admin1_name}, ${cName}`;
          results.push({
            key: pKey,
            level: 'admin1',
            primaryLabel: p.admin1_name,
            secondaryLabel: cName,
            formattedAddress: addr,
            selection: {
              countryId: Number(countryMap.get(topCountryCode)?.geoname_id) || null,
              admin1Id: Number(p.geoname_id) || null,
              admin2Id: null,
              countryCode: topCountryCode,
              countryName: cName,
              admin1Name: p.admin1_name,
              admin2Name: null,
              formattedAddress: addr,
            },
          });
        }
        if (provs.length === 0) {
          const fallbackA2 = await supaGeoFetchJson<any[]>(
            cfg.url,
            key,
            `admin2?select=geoname_id,full_code,country_code,admin1_code,admin2_code,admin2_name,ascii_name,admin1_geoname_id&country_code=eq.${encodeURIComponent(
              topCountryCode
            )}&order=admin2_name.asc&limit=12`
          );
          if (Array.isArray(fallbackA2)) {
            for (const row of fallbackA2) {
              const a2Key = `admin2:${row.geoname_id}`;
              if (seenKeys.has(a2Key)) continue;
              seenKeys.add(a2Key);
              const addr = `${row.admin2_name}, ${cName}`;
              results.push({
                key: a2Key,
                level: 'admin2',
                primaryLabel: row.admin2_name,
                secondaryLabel: cName,
                formattedAddress: addr,
                selection: {
                  countryId: Number(countryMap.get(topCountryCode)?.geoname_id) || null,
                  admin1Id: null,
                  admin2Id: Number(row.geoname_id),
                  countryCode: topCountryCode,
                  countryName: cName,
                  admin1Name: null,
                  admin2Name: row.admin2_name,
                  formattedAddress: addr,
                },
              });
            }
          }
        }
      }
    }

    // 2. Admin1 provinces/states (both admin1 & admin1_provinces)
    if (offset === 0) {
      const mergedProvinces: any[] = [];
      if (Array.isArray(a1Raw)) {
        for (const a of a1Raw) {
          mergedProvinces.push({
            geoname_id: Number(a.geoname_id),
            full_code: a.full_code,
            country_code: String(a.country_code || '').toUpperCase(),
            admin1_name: a.admin1_name,
          });
        }
      }
      if (Array.isArray(a1ProvRaw)) {
        for (const p of a1ProvRaw) {
          const cc = String(p.country_iso || '').toUpperCase();
          if (cc === 'ID') continue; // Keep ID strictly on admin1
          mergedProvinces.push({
            geoname_id: Number(p.geonameid),
            full_code: p.full_code,
            country_code: cc,
            admin1_name: p.name,
          });
        }
      }
      for (const p of mergedProvinces) {
        const cRow = countryMap.get(p.country_code);
        const cName = cRow?.country_name || p.country_code;
        const keyStr = `admin1:${p.geoname_id || p.full_code}`;
        if (seenKeys.has(keyStr)) continue;
        seenKeys.add(keyStr);
        const addr = `${p.admin1_name}, ${cName}`;
        results.push({
          key: keyStr,
          level: 'admin1',
          primaryLabel: p.admin1_name,
          secondaryLabel: cName,
          formattedAddress: addr,
          selection: {
            countryId: cRow ? Number(cRow.geoname_id) : null,
            admin1Id: Number(p.geoname_id) || null,
            admin2Id: null,
            countryCode: p.country_code,
            countryName: cName,
            admin1Name: p.admin1_name,
            admin2Name: null,
            formattedAddress: addr,
          },
        });
      }
    }

    // 3. Admin2 cities / regencies
    for (const row of slicedA2) {
      const cc = String(row.country_code || '').toUpperCase();
      const cRow = countryMap.get(cc);
      const cName = cRow?.country_name || cc;
      const lookup = countryAdmin1Lookup.get(cc);
      const fcParts = String(row.full_code || '').split('.');
      const derivedFc = fcParts.length >= 2 ? `${cc}.${fcParts[1]}`.toUpperCase() : '';
      const paddedA1 = /^\d+$/.test(String(row.admin1_code || ''))
        ? `${cc}.${String(row.admin1_code).padStart(2, '0')}`.toUpperCase()
        : `${cc}.${row.admin1_code}`.toUpperCase();
      const parentA1 =
        (row.admin1_geoname_id ? lookup?.get(`id:${row.admin1_geoname_id}`) : undefined) ||
        (derivedFc ? lookup?.get(derivedFc) : undefined) ||
        lookup?.get(paddedA1) ||
        null;
      const a1Name = parentA1?.admin1_name || null;
      const keyStr = `admin2:${row.geoname_id}`;
      if (seenKeys.has(keyStr)) continue;
      seenKeys.add(keyStr);
      const addr = [row.admin2_name, a1Name, cName].filter(Boolean).join(', ');
      const secondary = [a1Name, cName].filter(Boolean).join(', ');
      results.push({
        key: keyStr,
        level: 'admin2',
        primaryLabel: row.admin2_name,
        secondaryLabel: secondary,
        formattedAddress: addr,
        selection: {
          countryId: cRow ? Number(cRow.geoname_id) : null,
          admin1Id: parentA1 ? Number(parentA1.geoname_id) : null,
          admin2Id: Number(row.geoname_id),
          countryCode: cc,
          countryName: cName,
          admin1Name: a1Name,
          admin2Name: row.admin2_name,
          formattedAddress: addr,
        },
      });
    }

    res.json({ items: results, hasMore });
  });

  // SETTINGS & HISTORY
  app.get('/api/settings', requireAuth, (req: AuthedRequest, res) => {
    const s = store.ensureSettings(req.user!.id);
    const blockedProfiles = req.user!.blockedUsers
      .map((id) => store.getState().users.find((u) => u.id === id))
      .filter(Boolean)
      .map((u) => store.toPublicProfile(u!, req.user!.id));
    const watchHistory = (store.getState().watchHistory[req.user!.id] || [])
      .map((w) => {
        const post = store.getState().posts.find((p) => p.id === w.postId);
        return post ? { watchedAt: w.watchedAt, post: store.toPublicPost(post, req.user!.id) } : null;
      })
      .filter(Boolean);

    res.json({
      settings: {
        ...s,
        blockedUserIds: req.user!.blockedUsers,
      },
      blockedProfiles,
      watchHistory,
      searchHistory: store.getState().searchHistory[req.user!.id] || [],
    });
  });

  app.patch('/api/settings', requireAuth, (req: AuthedRequest, res) => {
    const s = store.ensureSettings(req.user!.id);
    const body = req.body || {};
    if (
      body.language === 'id' ||
      body.language === 'en' ||
      body.language === 'ar' ||
      body.language === 'zh-CN' ||
      body.language === 'hi' ||
      body.language === 'es' ||
      body.language === 'fr' ||
      body.language === 'it' ||
      body.language === 'de' ||
      body.language === 'nl' ||
      body.language === 'pl' ||
      body.language === 'pt' ||
      body.language === 'pt-BR' ||
      body.language === 'pt-PT' ||
      body.language === 'th' ||
      body.language === 'ru' ||
      body.language === 'ko' ||
      body.language === 'tr' ||
      body.language === 'ja' ||
      body.language === 'vi' ||
      body.language === 'bn' ||
      body.language === 'ms' ||
      body.language === 'ta' ||
      body.language === 'sw' ||
      body.language === 'fil' ||
      body.language === 'my' ||
      body.language === 'km' ||
      body.language === 'lo' ||
      body.language === 'ne' ||
      body.language === 'ur' ||
      body.language === 'pa' ||
      body.language === 'ps' ||
      body.language === 'fa' ||
      body.language === 'si' ||
      body.language === 'yo' ||
      body.language === 'el' ||
      body.language === 'sq' ||
      body.language === 'da' ||
      body.language === 'sv' ||
      body.language === 'nb'
    ) {
      s.language = body.language;
    }
    if (body.theme === 'aurora-dark' || body.theme === 'pearl-light') s.theme = body.theme;
    if (typeof body.autoplayFeed === 'boolean') s.autoplayFeed = body.autoplayFeed;
    if (typeof body.defaultMuted === 'boolean') s.defaultMuted = body.defaultMuted;
    if (typeof body.allowWatermarkDownload === 'boolean') s.allowWatermarkDownload = body.allowWatermarkDownload;
    if (typeof body.pushNotifications === 'boolean') s.pushNotifications = body.pushNotifications;
    if (typeof body.privateAccount === 'boolean') {
      s.privateAccount = body.privateAccount;
      req.user!.isPrivate = body.privateAccount;
    }
    store.persist();
    res.json({ settings: { ...s, blockedUserIds: req.user!.blockedUsers } });
  });

  const maskApiSecret = (secret?: string | null): string => {
    const clean = typeof secret === 'string' ? secret.trim() : '';
    if (!clean) return '';
    if (clean.length <= 4) return '••••';
    return `••••••${clean.slice(-4)}`;
  };

  const buildMaskedApiStatus = (userId: string) => {
    const userKeys = store.getUserApiKeys(userId);
    const globalOverrides = store.getEnvVars();
    const resolvedFonnte = resolveEffectiveFonnteToken();
    const envTranslator = (
      process.env.VITE_DEEPL_API_KEY ||
      process.env.DEEPL_API_KEY ||
      process.env.VITE_TRANSLATOR_KEY ||
      process.env.TRANSLATOR_KEY ||
      ''
    ).trim();

    const savedTranslator =
      userKeys.translatorApiKey || (globalOverrides.VITE_TRANSLATOR_KEY || '').trim();

    const effectiveTranslator = savedTranslator || envTranslator;

    return {
      fonnteConfigured: Boolean(resolvedFonnte.token),
      fonnteMasked: maskApiSecret(resolvedFonnte.token),
      fonnteSource: resolvedFonnte.source,
      translatorConfigured: Boolean(effectiveTranslator),
      translatorMasked: maskApiSecret(effectiveTranslator),
      translatorSource: savedTranslator ? 'saved' : envTranslator ? 'env' : 'none',
      updatedAt: userKeys.updatedAt,
    };
  };

  app.get('/api/settings/api-keys', requireAdmin, (req: AuthedRequest, res) => {
    res.json({ apiKeys: buildMaskedApiStatus(req.user!.id) });
  });

  app.patch('/api/settings/api-keys', requireAdmin, async (req: AuthedRequest, res) => {
    const body = req.body || {};
    const partial: { fonnteToken?: string; translatorApiKey?: string } = {};
    const envPartial: Record<string, string> = {};
    let fonnteValidationMessage: string | undefined;

    if (typeof body.fonnteToken === 'string') {
      const cleaned = body.fonnteToken.trim();
      if (!cleaned) {
        res.status(400).json({ ok: false, error: 'Token Fonnte tidak boleh kosong.' });
        return;
      }
      const validation = await validateFonnteTokenAndDevice(cleaned);
      if (!validation.ok) {
        res.status(validation.httpStatus).json({
          ok: false,
          code: validation.code,
          error: validation.error,
        });
        return;
      }
      partial.fonnteToken = cleaned;
      envPartial.VITE_FONNTE_TOKEN = cleaned;
      fonnteValidationMessage = validation.message;
    }

    if (typeof body.translatorApiKey === 'string') {
      const cleaned = body.translatorApiKey.trim();
      partial.translatorApiKey = cleaned;
      envPartial.VITE_TRANSLATOR_KEY = cleaned;
    }

    if (partial.fonnteToken === undefined && partial.translatorApiKey === undefined) {
      res.status(400).json({ error: 'Token atau API Key wajib diisi.' });
      return;
    }

    store.setUserApiKeys(req.user!.id, partial);
    if (Object.keys(envPartial).length > 0) {
      store.setEnvVars(envPartial);
    }

    res.json({
      ok: true,
      message: fonnteValidationMessage || 'Berhasil disimpan dan terverifikasi.',
      apiKeys: buildMaskedApiStatus(req.user!.id),
    });
  });

  app.delete('/api/settings/api-keys', requireAdmin, (req: AuthedRequest, res) => {
    const target = typeof req.query.target === 'string' ? req.query.target : 'all';
    const partial: { fonnteToken?: string; translatorApiKey?: string } = {};
    const envPartial: Record<string, string> = {};

    if (target === 'fonnte' || target === 'all') {
      partial.fonnteToken = '';
      envPartial.VITE_FONNTE_TOKEN = '';
    }
    if (target === 'translator' || target === 'all') {
      partial.translatorApiKey = '';
      envPartial.VITE_TRANSLATOR_KEY = '';
    }

    store.setUserApiKeys(req.user!.id, partial);
    store.setEnvVars(envPartial);

    res.json({
      ok: true,
      message: 'Token berhasil dihapus.',
      apiKeys: buildMaskedApiStatus(req.user!.id),
    });
  });

  app.post('/api/integrations/fonnte/test', requireAdmin, async (req: AuthedRequest, res) => {
    const bodyToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const { token: effectiveToken, source: effectiveSource } = resolveEffectiveFonnteToken();
    const tokenToTest = bodyToken || effectiveToken;
    const tokenSource = bodyToken ? 'manual' : effectiveSource;

    const validation = await validateFonnteTokenAndDevice(tokenToTest, tokenSource);
    if (!validation.ok) {
      res.status(validation.httpStatus).json({
        ok: false,
        connected: false,
        code: validation.code,
        error: validation.error,
      });
      return;
    }

    res.json({
      ok: true,
      connected: true,
      message: validation.message,
      deviceStatus: validation.deviceStatus,
    });
  });

  app.post('/api/integrations/fonnte/send', requireAuth, async (req: AuthedRequest, res) => {
    const { token: fonnteToken, source: fonnteSource } = resolveEffectiveFonnteToken();
    const tokenPreflight = await validateFonnteTokenAndDevice(fonnteToken, fonnteSource);
    if (!tokenPreflight.ok) {
      res.status(tokenPreflight.httpStatus).json({
        ok: false,
        code: tokenPreflight.code,
        upstreamStatus: tokenPreflight.upstreamStatus,
        upstreamResponse: tokenPreflight.upstreamResponse,
        error: tokenPreflight.error,
      });
      return;
    }

    const targetCheck = parseWhatsAppPhoneServer(req.body?.target, req.body?.countryCode);
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!targetCheck.ok || !message) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PHONE',
        error: !targetCheck.ok
          ? targetCheck.error || 'Nomor WhatsApp tujuan tidak valid.'
          : 'Isi pesan wajib diisi.',
      });
      return;
    }
    const target = targetCheck.e164Digits;

    try {
      logSanitizedFonnteRequest({
        flow: 'fonnte-send',
        endpoint: 'https://api.fonnte.com/send',
        token: fonnteToken,
        tokenSource: fonnteSource,
        target,
        countryCode: '0',
        message,
      });

      const form = new FormData();
      form.append('target', target);
      form.append('message', message);
      form.append('countryCode', '0');
      const upstream = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: {
          Authorization: fonnteToken,
        },
        body: form,
        signal: AbortSignal.timeout(12000),
      });
      const rawText = await upstream.text();
      let data: {
        status?: boolean;
        reason?: string;
        detail?: string;
      } = {};
      try {
        data = JSON.parse(rawText || '{}');
      } catch {
        data = {};
      }
      if (!upstream.ok || data.status !== true) {
        const mapped = mapFonnteError(upstream.status, data, rawText, {
          source: fonnteSource,
          length: fonnteToken.length,
        });
        res.status(mapped.httpStatus).json({
          ok: false,
          code: mapped.code,
          upstreamStatus: mapped.upstreamStatus,
          upstreamResponse: mapped.upstreamResponse,
          error: mapped.message,
        });
        return;
      }
      res.json({ ok: true, result: data });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Network error';
      res.status(502).json({
        ok: false,
        code: 'CONNECTION_FAILED',
        error: `Koneksi ke server Fonnte API gagal (${errMsg}).`,
      });
    }
  });

  app.post('/api/integrations/translate/test', requireAdmin, async (req: AuthedRequest, res) => {
    const user = req.user!;
    const bodyKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey.trim() : '';
    const storedKey = user ? store.getUserApiKeys(user.id).translatorApiKey : '';
    const overrideKey = (store.getEnvVars().VITE_TRANSLATOR_KEY || '').trim();
    const envKey = (
      process.env.VITE_DEEPL_API_KEY ||
      process.env.DEEPL_API_KEY ||
      process.env.VITE_TRANSLATOR_KEY ||
      process.env.TRANSLATOR_KEY ||
      ''
    ).trim();
    const apiKey = bodyKey || storedKey || overrideKey || envKey;

    if (!apiKey) {
      res.status(400).json({ ok: false, connected: false, error: 'API Key Translator belum terhubung.' });
      return;
    }

    try {
      const isDeepL = apiKey.endsWith(':fx') || /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(apiKey);
      if (isDeepL) {
        const host = apiKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
        const upstream = await fetch(`https://${host}/v2/usage`, {
          method: 'GET',
          headers: { Authorization: `DeepL-Auth-Key ${apiKey}` },
          signal: AbortSignal.timeout(10000),
        });
        const data = (await upstream.json().catch(() => ({}))) as {
          character_count?: number;
          character_limit?: number;
          message?: string;
        };
        if (upstream.ok) {
          res.json({
            ok: true,
            connected: true,
            provider: 'DeepL API',
            message: `Terhubung ke DeepL Translation API (${data.character_count ?? 0}/${data.character_limit ?? 0} karakter).`,
          });
          return;
        }
        res.status(400).json({
          ok: false,
          connected: false,
          error: data.message || `API Key DeepL ditolak (${upstream.status}).`,
        });
        return;
      }

      const upstream = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            q: 'Halo JivLaw',
            source: 'id',
            target: 'en',
            format: 'text',
          }),
          signal: AbortSignal.timeout(10000),
        }
      );
      const data = (await upstream.json().catch(() => ({}))) as {
        data?: { translations?: { translatedText?: string }[] };
        error?: { message?: string };
      };
      const translated = data?.data?.translations?.[0]?.translatedText;
      if (upstream.ok && translated) {
        res.json({
          ok: true,
          connected: true,
          provider: 'Google Translate API',
          message: `Terhubung ke Translation API (uji: "${translated}").`,
        });
        return;
      }

      res.status(400).json({
        ok: false,
        connected: false,
        error:
          data?.error?.message ||
          `API Key Translator tidak valid atau layanan Translation API belum aktif (${upstream.status}).`,
      });
    } catch {
      res.status(502).json({
        ok: false,
        connected: false,
        error: 'Gagal menghubungi layanan Translation API. Periksa koneksi internet.',
      });
    }
  });

  app.post('/api/integrations/deepl/translate', async (req: AuthedRequest, res) => {
    const authHeader = req.headers.authorization;
    const authToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const user = store.getUserByToken(authToken);
    const bodyKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey.trim() : '';
    const saved = user ? store.getUserApiKeys(user.id).translatorApiKey : '';
    const overrideKey = (store.getEnvVars().VITE_TRANSLATOR_KEY || '').trim();
    const envKey = (
      process.env.VITE_DEEPL_API_KEY ||
      process.env.DEEPL_API_KEY ||
      process.env.VITE_TRANSLATOR_KEY ||
      process.env.TRANSLATOR_KEY ||
      ''
    ).trim();
    const apiKey = bodyKey || saved || overrideKey || envKey;

    if (!apiKey) {
      res.status(400).json({ error: 'API Key Translator belum dikonfigurasi.' });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const targetLang =
      typeof req.body?.target_lang === 'string' ? req.body.target_lang.trim().toUpperCase() : 'EN';
    if (!text) {
      res.status(400).json({ error: 'Teks caption tidak boleh kosong.' });
      return;
    }

    try {
      const isDeepL = apiKey.endsWith(':fx') || /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(apiKey);
      if (!isDeepL) {
        const rawGoogleTarget = targetLang.toLowerCase().split('-')[0] || 'en';
        const googleTarget = rawGoogleTarget === 'fil' ? 'tl' : rawGoogleTarget;
        const upstream = await fetch(
          `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              q: text,
              target: googleTarget,
              format: 'text',
            }),
            signal: AbortSignal.timeout(10000),
          }
        );
        const data = (await upstream.json().catch(() => ({}))) as {
          data?: { translations?: { translatedText?: string }[] };
          error?: { message?: string };
        };
        const translatedText = data?.data?.translations?.[0]?.translatedText;
        if (!upstream.ok || !translatedText) {
          res.status(400).json({ error: data?.error?.message || `Gagal menerjemahkan (${upstream.status}).` });
          return;
        }
        res.json({ ok: true, translatedText });
        return;
      }

      const host = apiKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
      const callDeepL = async (hostname: string) =>
        fetch(`https://${hostname}/v2/translate`, {
          method: 'POST',
          headers: {
            Authorization: `DeepL-Auth-Key ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: [text],
            target_lang: targetLang,
          }),
          signal: AbortSignal.timeout(10000),
        });

      let upstream = await callDeepL('api-free.deepl.com');
      let data = (await upstream.json().catch(() => ({}))) as {
        translations?: { text?: string }[];
        message?: string;
      };
      if (!upstream.ok && host !== 'api-free.deepl.com') {
        upstream = await callDeepL('api.deepl.com');
        data = (await upstream.json().catch(() => ({}))) as {
          translations?: { text?: string }[];
          message?: string;
        };
      }

      const translatedText = data?.translations?.[0]?.text;
      if (!upstream.ok || !translatedText) {
        res.status(400).json({ error: data.message || `Gagal menerjemahkan dengan DeepL (${upstream.status}).` });
        return;
      }
      res.json({ ok: true, translatedText });
    } catch {
      res.status(502).json({ error: 'Gagal menghubungi layanan Translation API.' });
    }
  });

  app.post('/api/integrations/translate', requireAuth, async (req: AuthedRequest, res) => {
    const saved = store.getUserApiKeys(req.user!.id).translatorApiKey;
    const translatorApiKey =
      saved ||
      (
        process.env.VITE_DEEPL_API_KEY ||
        process.env.DEEPL_API_KEY ||
        process.env.VITE_TRANSLATOR_KEY ||
        process.env.TRANSLATOR_KEY ||
        ''
      ).trim();
    if (!translatorApiKey) {
      res.status(400).json({ error: 'API Key Translator belum disimpan di Pengaturan API.' });
      return;
    }
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const target = typeof req.body?.target === 'string' ? req.body.target.trim() : 'en';
    const source = typeof req.body?.source === 'string' ? req.body.source.trim() : undefined;

    if (!text) {
      res.status(400).json({ error: 'Teks yang akan diterjemahkan wajib diisi.' });
      return;
    }

    try {
      const isDeepL = translatorApiKey.endsWith(':fx') || /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(translatorApiKey);
      if (isDeepL) {
        const host = translatorApiKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
        const upstream = await fetch(`https://${host}/v2/translate`, {
          method: 'POST',
          headers: {
            Authorization: `DeepL-Auth-Key ${translatorApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: [text],
            target_lang: target.toUpperCase(),
            ...(source ? { source_lang: source.toUpperCase() } : {}),
          }),
          signal: AbortSignal.timeout(10000),
        });
        const data = (await upstream.json().catch(() => ({}))) as {
          translations?: { text?: string }[];
          message?: string;
        };
        const translatedText = data?.translations?.[0]?.text;
        if (!upstream.ok || !translatedText) {
          res.status(400).json({ error: data.message || 'Terjemahan gagal melalui DeepL API.' });
          return;
        }
        res.json({ ok: true, translatedText, provider: 'DeepL API' });
        return;
      }

      const normalizedGoogleTarget = target.toLowerCase() === 'fil' ? 'tl' : target;
      const upstream = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(translatorApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            q: text,
            target: normalizedGoogleTarget,
            ...(source ? { source } : {}),
            format: 'text',
          }),
          signal: AbortSignal.timeout(10000),
        }
      );
      const data = (await upstream.json().catch(() => ({}))) as {
        data?: { translations?: { translatedText?: string }[] };
        error?: { message?: string };
      };
      const translatedText = data?.data?.translations?.[0]?.translatedText;
      if (!upstream.ok || !translatedText) {
        res.status(400).json({
          error: data?.error?.message || 'Terjemahan gagal melalui Translation API.',
        });
        return;
      }
      res.json({ ok: true, translatedText, provider: 'Google Translate API' });
    } catch {
      res.status(502).json({ error: 'Gagal menghubungi layanan Translation API.' });
    }
  });

  app.get('/api/admin/supabase-media-audit', requireAdmin, async (_req: AuthedRequest, res) => {
    const sbCfg = getServerSupabaseConfig();
    const supabaseAudit = await auditSupabaseMedia(sbCfg);

    const state = store.getState();
    const localUploads: { file: string; bytes: number; sha256: string; referencedByPostIds: string[] }[] = [];
    if (fs.existsSync(UPLOAD_DIR)) {
      for (const file of fs.readdirSync(UPLOAD_DIR)) {
        const full = path.join(UPLOAD_DIR, file);
        const stat = fs.statSync(full);
        if (!stat.isFile()) continue;
        const hash = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex').slice(0, 16);
        const relUrl = `/uploads/${file}`;
        const referencedByPostIds = state.posts
          .filter((p) => p.videoUrl === relUrl || p.coverUrl === relUrl)
          .map((p) => p.id);
        localUploads.push({ file, bytes: stat.size, sha256: hash, referencedByPostIds });
      }
    }

    const userMap = new Map(state.users.map((u) => [u.id, u]));
    const localPosts = state.posts.map((p) => {
      const owner = userMap.get(p.authorId);
      return {
        id: p.id,
        authorId: p.authorId,
        authorUsername: owner?.username || null,
        authorEmail: owner?.email || null,
        caption: p.caption,
        videoUrl: p.videoUrl,
        coverUrl: p.coverUrl?.startsWith('data:') ? '[data-uri]' : p.coverUrl,
        storagePath: p.storagePath || null,
        videoSizeBytes: p.videoSizeBytes || null,
        createdAt: p.createdAt,
      };
    });

    res.json({
      ok: true,
      supabase: supabaseAudit,
      localUploads,
      localPosts,
    });
  });

  app.post('/api/admin/supabase-media-cleanup', requireAdmin, async (req: AuthedRequest, res) => {
    const body = (req.body || {}) as {
      postIds?: string[];
      storageObjects?: { bucket: string; path: string }[];
      localUploadFiles?: string[];
      cleanBrokenPostRefs?: boolean;
    };

    const sbCfg = getServerSupabaseConfig();
    const state = store.getState();

    // Backup local DB before any mutation
    const backupDir = path.resolve(process.cwd(), '.backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const dbPath = path.resolve(process.cwd(), 'data', 'jivlaw-db.json');
    const backupPath = path.join(backupDir, `jivlaw-db-before-cleanup-${Date.now()}.json`);
    if (fs.existsSync(dbPath)) {
      fs.copyFileSync(dbPath, backupPath);
    }

    const protectedPostIds = new Set([
      'p1111111-1111-4111-8111-111111111111',
      'p2222222-2222-4222-8222-222222222222',
      'p3333333-3333-4333-8333-333333333333',
      'b2577bfb-2379-4be9-a92b-5ab1fd878a66', // active user 'hajir'
      '783f983f-f77e-4779-af3d-15fd57c91a18', // active #JipLok 11.05 MB
      '0be260f6-9123-4b32-bbca-eef933d778f1', // active #JipLok 0.32 MB
    ]);

    const storageResults: {
      bucket: string;
      path: string;
      ok: boolean;
      status: number;
      error?: string;
    }[] = [];
    const dbRowResults: {
      postId: string;
      localRemoved: boolean;
      videosTable: { ok: boolean; status: number; deletedRows: number; error?: string };
      postsTable: { ok: boolean; status: number; deletedRows: number; error?: string };
    }[] = [];
    const localFileResults: {
      file: string;
      ok: boolean;
      error?: string;
    }[] = [];

    const requestedPostIds = Array.isArray(body.postIds)
      ? body.postIds.filter((id) => typeof id === 'string' && !protectedPostIds.has(id))
      : [];

    // 1. Delete explicit Supabase Storage objects requested
    const seenStorage = new Set<string>();
    const storageTargets: { bucket: string; path: string }[] = [];
    if (Array.isArray(body.storageObjects)) {
      for (const item of body.storageObjects) {
        if (!item?.bucket || !item?.path) continue;
        // Safety guard: never delete active user video folder '6d1d8ce0-7f8f-4552-8b6c-5ea19b3cf91a' or active jiplok mp4s
        if (
          item.path.includes('1795353946434-c64bda66-c422-4796-9104-af312c881a48') ||
          item.path.includes('jiplok_1794585657236_00wg6') ||
          item.path.includes('jiplok_1794438013850_oiaf9')
        ) {
          continue;
        }
        const key = `${item.bucket}/${item.path}`;
        if (!seenStorage.has(key)) {
          seenStorage.add(key);
          storageTargets.push({ bucket: item.bucket, path: item.path });
        }
      }
    }

    // Also collect storage paths from requestedPostIds
    for (const postId of requestedPostIds) {
      const localPost = state.posts.find((p) => p.id === postId);
      if (!localPost) continue;
      for (const urlCandidate of [localPost.videoUrl, localPost.coverUrl]) {
        const parsed = extractSupabaseBucketAndPath(urlCandidate);
        if (parsed) {
          const key = `${parsed.bucketName}/${parsed.objectPath}`;
          if (!seenStorage.has(key)) {
            seenStorage.add(key);
            storageTargets.push({ bucket: parsed.bucketName, path: parsed.objectPath });
          }
        }
      }
    }

    for (const target of storageTargets) {
      const delRes = await deleteSupabaseStorageObjectDetailed(sbCfg, target.bucket, target.path);
      storageResults.push({
        bucket: target.bucket,
        path: target.path,
        ...delRes,
      });
    }

    // Build set of failed storage paths (excluding 404/NoSuchKey which means object already absent)
    const blockedStoragePaths = new Set(
      storageResults
        .filter((r) => !r.ok && r.status !== 404 && !/not_found|nosuchkey/i.test(r.error || ''))
        .map((r) => `${r.bucket}/${r.path}`)
    );

    // 2. Delete Supabase DB rows & local DB references ONLY when Storage deletion succeeded or object is already absent (or local upload)
    let stateDirty = false;
    for (const postId of requestedPostIds) {
      const idx = state.posts.findIndex((p) => p.id === postId);
      const localPost = idx !== -1 ? state.posts[idx] : undefined;

      // Check if post's remote storage failed due to permissions
      let remoteBlocked = false;
      if (localPost) {
        const parsed = extractSupabaseBucketAndPath(localPost.videoUrl);
        if (parsed && blockedStoragePaths.has(`${parsed.bucketName}/${parsed.objectPath}`)) {
          remoteBlocked = true;
        }
      }

      const videosRes = remoteBlocked
        ? { ok: false, status: 403, deletedRows: 0, error: 'Dibatalkan karena file Storage terkait gagal dihapus (izin/RLS).' }
        : await deleteSupabaseTableRowDetailed(sbCfg, 'videos', postId);
      const postsRes = remoteBlocked
        ? { ok: false, status: 403, deletedRows: 0, error: 'Dibatalkan karena file Storage terkait gagal dihapus (izin/RLS).' }
        : await deleteSupabaseTableRowDetailed(sbCfg, 'posts', postId);

      // Remove local post reference ONLY if:
      // - it is a local /uploads/ post, OR
      // - Supabase DB delete succeeded / row didn't exist cleanly and Storage isn't blocked (or cleanBrokenPostRefs is true and Storage already 404)
      let localRemoved = false;
      const isLocalUploadPost = Boolean(localPost?.videoUrl?.startsWith('/uploads/'));
      const canRemoveLocalRef =
        idx !== -1 &&
        (isLocalUploadPost ||
          (!remoteBlocked && (videosRes.ok || postsRes.ok || body.cleanBrokenPostRefs)));

      if (canRemoveLocalRef && localPost) {
        const relVideoUrl = localPost.videoUrl;
        const relCoverUrl = localPost.coverUrl;
        state.posts.splice(idx, 1);
        state.comments = state.comments.filter((c) => c.postId !== postId);
        if (Array.isArray(state.collections)) {
          for (const col of state.collections) {
            col.postIds = col.postIds.filter((pid) => pid !== postId);
          }
        }
        for (const key of Object.keys(state.watchHistory || {})) {
          state.watchHistory[key] = (state.watchHistory[key] || []).filter((w) => w.postId !== postId);
        }
        stateDirty = true;
        localRemoved = true;

        // Clean local /uploads/ file if no longer referenced by any remaining post
        for (const rel of [relVideoUrl, relCoverUrl]) {
          if (rel && rel.startsWith('/uploads/')) {
            const stillUsed = state.posts.some((p) => p.videoUrl === rel || p.coverUrl === rel);
            if (!stillUsed) {
              const fileName = rel.slice('/uploads/'.length);
              const candidate = path.resolve(UPLOAD_DIR, fileName);
              if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
                try {
                  fs.unlinkSync(candidate);
                  localFileResults.push({ file: fileName, ok: true });
                } catch (err) {
                  localFileResults.push({ file: fileName, ok: false, error: (err as Error).message });
                }
              }
            }
          }
        }
      }

      dbRowResults.push({
        postId,
        localRemoved,
        videosTable: videosRes,
        postsTable: postsRes,
      });
    }

    // 3. Delete explicit orphan local upload files
    if (Array.isArray(body.localUploadFiles)) {
      for (const rawName of body.localUploadFiles) {
        const fileName = path.basename(String(rawName || '').trim());
        if (!fileName) continue;
        const rel = `/uploads/${fileName}`;
        const stillUsed = state.posts.some((p) => p.videoUrl === rel || p.coverUrl === rel);
        if (stillUsed) {
          localFileResults.push({ file: fileName, ok: false, error: 'Masih direferensikan oleh postingan aktif.' });
          continue;
        }
        const candidate = path.resolve(UPLOAD_DIR, fileName);
        if (candidate.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(candidate)) {
          try {
            fs.unlinkSync(candidate);
            localFileResults.push({ file: fileName, ok: true });
          } catch (err) {
            localFileResults.push({ file: fileName, ok: false, error: (err as Error).message });
          }
        }
      }
    }

    if (stateDirty) {
      store.persist();
    }

    res.json({
      ok: true,
      hasServiceRole: sbCfg.hasServiceRole,
      backupCreated: fs.existsSync(backupPath) ? path.basename(backupPath) : null,
      storageResults,
      dbRowResults,
      localFileResults,
    });
  });

  app.delete('/api/history/watch', requireAuth, (req: AuthedRequest, res) => {
    store.getState().watchHistory[req.user!.id] = [];
    store.persist();
    res.json({ ok: true });
  });

  // =========================================================================
  // THREE-LAYER ADMIN SECURITY SYSTEM API (/api/security-admin/*)
  // Layer 1: AI Admin | Layer 2: Moderator Admin | Layer 3: Super Admin
  // =========================================================================
  const sanitizeSecurityUser = (u: ReturnType<typeof store.getState>['users'][number]) => {
    const role = getUserSecurityRole(u);
    return {
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      email: u.email,
      avatarUrl: u.avatarUrl,
      securityRole: role,
      moderatorActive: role === 'moderator' ? u.moderatorActive !== false : role === 'super_admin',
      permissions: getUserModeratorPermissions(u),
      moderationStatus: u.moderationStatus || 'active',
      warningsCount: u.warningsCount || 0,
      lastWarningAt: u.lastWarningAt || null,
      banReason: u.banReason || null,
      bannedAt: u.bannedAt || null,
      createdAt: u.createdAt,
    };
  };

  const enrichSecurityFlag = (flag: DbSecurityFlag) => {
    const state = store.getState();
    const targetUser = flag.targetUserId ? store.findUserByAnyId(flag.targetUserId) : undefined;
    let targetPreviewStatus: string = 'active';
    if (flag.targetType === 'post') {
      const p = state.posts.find((item) => item.id === flag.targetId);
      targetPreviewStatus = p ? p.moderationStatus || 'clear' : 'deleted_perm';
    } else if (flag.targetType === 'comment') {
      const c = state.comments.find((item) => item.id === flag.targetId);
      targetPreviewStatus = c ? c.moderationStatus || 'clear' : 'deleted_perm';
    } else if (flag.targetType === 'market_listing') {
      const m = (state.marketListings || []).find((item) => item.id === flag.targetId);
      targetPreviewStatus = m ? m.moderationStatus || 'clear' : 'deleted_perm';
    } else if (flag.targetType === 'user') {
      targetPreviewStatus = targetUser?.moderationStatus || 'active';
    }
    const modActor = flag.assignedModeratorId ? store.findUserByAnyId(flag.assignedModeratorId) : undefined;
    const escActor = flag.escalatedBy ? store.findUserByAnyId(flag.escalatedBy) : undefined;
    return {
      ...flag,
      targetPreviewStatus,
      targetUser: targetUser
        ? {
            id: targetUser.id,
            username: targetUser.username,
            displayName: targetUser.displayName,
            avatarUrl: targetUser.avatarUrl,
            moderationStatus: targetUser.moderationStatus || 'active',
            warningsCount: targetUser.warningsCount || 0,
            securityRole: getUserSecurityRole(targetUser),
          }
        : null,
      assignedModeratorUsername: modActor?.username || null,
      escalatedByUsername: escActor?.username || null,
    };
  };

  app.get('/api/security-admin/session', async (req: AuthedRequest, res) => {
    if (!req.user) {
      res.status(401).json({ ok: false, authenticated: false, error: 'Belum masuk.' });
      return;
    }
    const secRole = getUserSecurityRole(req.user);
    let smartWalletAccess: { allowed: boolean; role: string } = {
      allowed: secRole === 'super_admin',
      role: secRole,
    };
    try {
      const checked = await verifySmartWalletAdminAccess(req.user);
      smartWalletAccess = { allowed: checked.allowed, role: checked.role };
    } catch {
      smartWalletAccess = { allowed: secRole === 'super_admin', role: secRole };
    }

    if (secRole === 'user' && !smartWalletAccess.allowed) {
      recordSecurityAudit({
        actor: req.user,
        layer: 'system',
        action: 'non_staff_admin_probe',
        targetType: 'admin_portal',
        targetId: '/api/security-admin/session',
        details: `Akun pengguna biasa @${req.user.username} membuka verifikasi sesi portal admin.`,
        ipAddress: getClientIp(req),
        status: 'denied',
      });
      res.status(403).json({
        ok: false,
        authenticated: true,
        authorized: false,
        securityRole: 'user',
        canAccessSmartWallet: false,
        error: 'Akses ditolak: akun Anda adalah pengguna biasa.',
      });
      return;
    }
    const superToken =
      typeof req.headers['x-super-admin-token'] === 'string'
        ? req.headers['x-super-admin-token']
        : '';
    res.json({
      ok: true,
      authenticated: true,
      authorized: true,
      securityRole: secRole,
      canAccessSmartWallet: smartWalletAccess.allowed,
      smartWalletRole: smartWalletAccess.role,
      permissions: getUserModeratorPermissions(req.user),
      superAdminVerified:
        secRole === 'super_admin' && isSuperAdminElevationValid(req.user.id, superToken),
      passcodeState: secRole === 'super_admin' ? getSuperAdminPasscodeState() : null,
      user: sanitizeSecurityUser(req.user),
    });
  });

  app.post('/api/security-admin/super/setup-passcode', requireAuth, (req: AuthedRequest, res) => {
    const passcode = String(req.body?.passcode || '');
    const result = setupInitialSuperAdminPasscode(req.user!, passcode, getClientIp(req));
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    res.json({
      ok: true,
      superAdminToken: result.token,
      expiresAt: result.expiresAt,
      message: 'Passcode Super Admin berhasil ditetapkan dan verifikasi aktif.',
    });
  });

  app.post('/api/security-admin/super/verify', requireAuth, (req: AuthedRequest, res) => {
    const passcode = String(req.body?.passcode || '');
    const result = verifySuperAdminPasscode(req.user!, passcode, getClientIp(req));
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    res.json({
      ok: true,
      superAdminToken: result.token,
      expiresAt: result.expiresAt,
    });
  });

  app.post('/api/security-admin/super/lock', requireAuth, (req: AuthedRequest, res) => {
    const superToken =
      typeof req.headers['x-super-admin-token'] === 'string'
        ? req.headers['x-super-admin-token']
        : '';
    revokeSuperAdminElevationToken(superToken);
    if (getUserSecurityRole(req.user) === 'super_admin') {
      recordSecurityAudit({
        actor: req.user,
        layer: 'super_admin',
        action: 'super_admin_session_locked',
        targetType: 'admin_portal',
        targetId: req.user!.id,
        details: `Super Admin @${req.user!.username} mengunci sesi kendali master.`,
        ipAddress: getClientIp(req),
        status: 'success',
      });
    }
    res.json({ ok: true });
  });

  app.get('/api/security-admin/overview', requireSecurityStaff, (req: AuthedRequest, res) => {
    const state = store.getState();
    const secRole = getUserSecurityRole(req.user);
    const flags = state.securityFlags || [];
    const logs = state.adminAuditLogs || [];
    const policy = state.securityPolicy;
    const superToken =
      typeof req.headers['x-super-admin-token'] === 'string'
        ? req.headers['x-super-admin-token']
        : '';
    const isVerifiedSuper =
      secRole === 'super_admin' && isSuperAdminElevationValid(req.user!.id, superToken);

    const hiddenPosts = state.posts.filter((p) => p.moderationStatus === 'hidden_temp').length;
    const hiddenComments = state.comments.filter((c) => c.moderationStatus === 'hidden_temp').length;
    const hiddenListings = (state.marketListings || []).filter(
      (m) => m.moderationStatus === 'hidden_temp'
    ).length;

    const sbCfg = getServerSupabaseConfig();

    res.json({
      ok: true,
      securityRole: secRole,
      permissions: getUserModeratorPermissions(req.user),
      superAdminVerified: isVerifiedSuper,
      passcodeState: secRole === 'super_admin' ? getSuperAdminPasscodeState() : null,
      supabaseConnected: sbCfg.configured,
      stats: {
        totalFlags: flags.length,
        aiFlagsOpen: flags.filter(
          (f) => f.sourceLayer === 'ai_admin' && (f.status === 'open' || f.status === 'warned')
        ).length,
        userReportsOpen: flags.filter(
          (f) => f.sourceLayer === 'user_report' && (f.status === 'open' || f.status === 'warned')
        ).length,
        escalatedCount: flags.filter((f) => f.status === 'escalated').length,
        hiddenContentCount: hiddenPosts + hiddenComments + hiddenListings,
        warnedUsersCount: state.users.filter(
          (u) => (u.warningsCount || 0) > 0 || u.moderationStatus === 'warned'
        ).length,
        bannedUsersCount: state.users.filter((u) => u.moderationStatus === 'banned').length,
        moderatorsActiveCount: state.users.filter((u) => getUserSecurityRole(u) === 'moderator').length,
        auditLogsCount: logs.length,
        blockedAttemptsCount: logs.filter((l) => l.status === 'denied').length,
      },
      policy: isVerifiedSuper
        ? policy
        : {
            aiEnabled: policy?.aiEnabled ?? true,
            aiSensitivity: policy?.aiSensitivity ?? 'balanced',
            autoFlagThreshold: policy?.autoFlagThreshold ?? 35,
            autoWarnThreshold: policy?.autoWarnThreshold ?? 70,
          },
      recentFlags: flags.slice(0, 8).map(enrichSecurityFlag),
    });
  });

  app.get('/api/security-admin/ai-flags', requireSecurityStaff, (req: AuthedRequest, res) => {
    const perms = getUserModeratorPermissions(req.user);
    if (!perms.canViewReports) {
      res.status(403).json({ error: 'Hak akses Anda tidak mengizinkan melihat daftar tanda keamanan.' });
      return;
    }
    const statusFilter = String(req.query.status || '').trim();
    const sourceFilter = String(req.query.sourceLayer || '').trim();
    const categoryFilter = String(req.query.category || '').trim();
    const severityFilter = String(req.query.severity || '').trim();
    const limit = Math.min(200, Math.max(10, Number(req.query.limit || 100)));

    const flags = (store.getState().securityFlags || [])
      .filter((f) => {
        if (statusFilter && statusFilter !== 'all' && f.status !== statusFilter) return false;
        if (sourceFilter && sourceFilter !== 'all' && f.sourceLayer !== sourceFilter) return false;
        if (categoryFilter && categoryFilter !== 'all' && f.category !== categoryFilter) return false;
        if (severityFilter && severityFilter !== 'all' && f.severity !== severityFilter) return false;
        return true;
      })
      .slice(0, limit)
      .map(enrichSecurityFlag);

    res.json({ ok: true, flags });
  });

  app.post('/api/security-admin/ai-sweep', requireSecurityStaff, async (req: AuthedRequest, res) => {
    if (!checkRateLimit(`ai-sweep:${req.user!.id}`, 6, 60_000)) {
      res.status(429).json({ error: 'Pemindaian AI baru saja dijalankan. Tunggu beberapa detik.' });
      return;
    }
    const result = await runAiAdminSweep(req.user!, getClientIp(req));
    res.json({ ok: true, ...result });
  });

  app.post('/api/security-admin/moderate', requireSecurityStaff, async (req: AuthedRequest, res) => {
    const flagId = String(req.body?.flagId || '').trim();
    const action = String(req.body?.action || '').trim();
    const note = typeof req.body?.note === 'string' ? req.body.note : '';

    if (!flagId) {
      res.status(400).json({ error: 'ID tanda keamanan wajib disertakan.' });
      return;
    }

    // Strict Layer-2 protection: Moderator endpoint strictly forbids permanent bans/deletions
    const allowedModeratorActions = new Set([
      'warn_user',
      'hide_content',
      'unhide_content',
      'dismiss_flag',
      'escalate_to_super_admin',
    ]);
    if (!allowedModeratorActions.has(action)) {
      recordSecurityAudit({
        actor: req.user,
        layer: 'moderator',
        action: 'moderator_destructive_action_blocked',
        targetType: 'security_flag',
        targetId: flagId,
        details: `Permintaan aksi di luar kewenangan Moderator ("${action}") diblokir.`,
        ipAddress: getClientIp(req),
        status: 'denied',
      });
      res.status(403).json({
        error:
          'Aksi tidak diizinkan pada Lapisan Moderator. Penghapusan/blokir permanen hanya dapat diputuskan oleh Super Admin.',
      });
      return;
    }

    const result = await executeModeratorAction({
      actor: req.user!,
      flagId,
      action: action as
        | 'warn_user'
        | 'hide_content'
        | 'unhide_content'
        | 'dismiss_flag'
        | 'escalate_to_super_admin',
      note,
      ipAddress: getClientIp(req),
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json({ ok: true, flag: enrichSecurityFlag(result.flag) });
  });

  app.get('/api/security-admin/super/escalations', requireVerifiedSuperAdmin, (_req: AuthedRequest, res) => {
    const state = store.getState();
    const escalatedFlags = (state.securityFlags || [])
      .filter((f) => f.status === 'escalated')
      .map(enrichSecurityFlag);

    const hiddenItems = [
      ...state.posts
        .filter((p) => p.moderationStatus === 'hidden_temp')
        .map((p) => ({
          targetType: 'post' as const,
          targetId: p.id,
          snippet: p.caption || '(Tanpa caption)',
          note: p.moderationNote || 'Disembunyikan sementara',
          authorUsername: store.findUserByAnyId(p.authorId)?.username || p.authorId,
          updatedAt: p.createdAt,
        })),
      ...state.comments
        .filter((c) => c.moderationStatus === 'hidden_temp')
        .map((c) => ({
          targetType: 'comment' as const,
          targetId: c.id,
          snippet: c.content,
          note: c.moderationNote || 'Disembunyikan sementara',
          authorUsername: store.findUserByAnyId(c.authorId)?.username || c.authorId,
          updatedAt: c.createdAt,
        })),
      ...(state.marketListings || [])
        .filter((m) => m.moderationStatus === 'hidden_temp')
        .map((m) => ({
          targetType: 'market_listing' as const,
          targetId: m.id,
          snippet: m.title,
          note: m.moderationNote || 'Disembunyikan sementara',
          authorUsername: store.findUserByAnyId(m.sellerId)?.username || m.sellerId,
          updatedAt: m.updatedAt,
        })),
    ];

    const recoverableUsers = state.users
      .filter((u) => u.moderationStatus === 'banned' || (u.warningsCount || 0) > 0 || u.moderationStatus === 'warned')
      .map(sanitizeSecurityUser);

    res.json({
      ok: true,
      escalatedFlags,
      hiddenItems,
      recoverableUsers,
    });
  });

  app.post('/api/security-admin/super/decide', requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    const decision = String(req.body?.decision || '').trim();
    const allowedDecisions = new Set([
      'permanent_ban',
      'permanent_delete_content',
      'recover_user',
      'restore_content',
      'clear_warnings',
      'dismiss_escalation',
    ]);
    if (!allowedDecisions.has(decision)) {
      res.status(400).json({ error: 'Jenis keputusan Super Admin tidak valid.' });
      return;
    }
    const result = await executeSuperAdminDecision({
      actor: req.user!,
      flagId: typeof req.body?.flagId === 'string' ? req.body.flagId : undefined,
      targetType: req.body?.targetType,
      targetId: typeof req.body?.targetId === 'string' ? req.body.targetId : undefined,
      decision: decision as
        | 'permanent_ban'
        | 'permanent_delete_content'
        | 'recover_user'
        | 'restore_content'
        | 'clear_warnings'
        | 'dismiss_escalation',
      note: typeof req.body?.note === 'string' ? req.body.note : '',
      ipAddress: getClientIp(req),
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json({ ok: true, message: result.message });
  });

  app.get('/api/security-admin/super/moderators', requireVerifiedSuperAdmin, (_req: AuthedRequest, res) => {
    const state = store.getState();
    const moderators = state.users
      .filter((u) => {
        const r = getUserSecurityRole(u);
        return r === 'moderator' || r === 'super_admin' || u.adminRole === 'moderator';
      })
      .map(sanitizeSecurityUser);
    const allUsers = state.users.slice(0, 200).map(sanitizeSecurityUser);
    res.json({ ok: true, moderators, users: allUsers });
  });

  app.post('/api/security-admin/super/moderators', requireVerifiedSuperAdmin, (req: AuthedRequest, res) => {
    const targetUserId = String(req.body?.targetUserId || '').trim();
    const nextRole = req.body?.nextRole === 'moderator' ? 'moderator' : 'user';
    if (!targetUserId) {
      res.status(400).json({ error: 'ID pengguna wajib dipilih.' });
      return;
    }
    const result = assignModeratorAccount({
      actor: req.user!,
      targetUserId,
      nextRole,
      isActive: req.body?.isActive !== false,
      permissions: req.body?.permissions,
      ipAddress: getClientIp(req),
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, user: sanitizeSecurityUser(result.user) });
  });

  app.get('/api/security-admin/super/policy', requireVerifiedSuperAdmin, (_req: AuthedRequest, res) => {
    const state = store.getState();
    res.json({
      ok: true,
      policy: state.securityPolicy,
      passcodeState: getSuperAdminPasscodeState(),
    });
  });

  app.patch('/api/security-admin/super/policy', requireVerifiedSuperAdmin, (req: AuthedRequest, res) => {
    const updated = updateSecurityPolicy(req.user!, req.body || {}, getClientIp(req));
    res.json({ ok: true, policy: updated });
  });

  app.get('/api/security-admin/audit-logs', requireSecurityStaff, (req: AuthedRequest, res) => {
    const secRole: AdminSecurityRole = getUserSecurityRole(req.user);
    const superToken =
      typeof req.headers['x-super-admin-token'] === 'string'
        ? req.headers['x-super-admin-token']
        : '';
    const isVerifiedSuper =
      secRole === 'super_admin' && isSuperAdminElevationValid(req.user!.id, superToken);

    const layerFilter = String(req.query.layer || '').trim();
    const statusFilter = String(req.query.status || '').trim();
    const limit = Math.min(250, Math.max(20, Number(req.query.limit || 120)));

    const logs = (store.getState().adminAuditLogs || [])
      .filter((entry) => {
        if (!isVerifiedSuper && (entry.layer === 'super_admin' || entry.layer === 'system')) {
          return false;
        }
        if (layerFilter && layerFilter !== 'all' && entry.layer !== layerFilter) return false;
        if (statusFilter && statusFilter !== 'all' && entry.status !== statusFilter) return false;
        return true;
      })
      .slice(0, limit);

    res.json({ ok: true, logs, fullAuditAccess: isVerifiedSuper });
  });

  // =========================================================================
  // JIVLO ADMIN SMART WALLET / E-WALLET MODULE (14 SUPABASE TABLES)
  // =========================================================================
  async function requireSmartWalletAdmin(
    req: AuthedRequest,
    res: express.Response,
    next: express.NextFunction
  ) {
    if (!req.user) {
      res.status(401).json({ error: 'Silakan masuk sebagai Admin Jivlo terlebih dahulu.' });
      return;
    }
    try {
      const access = await verifySmartWalletAdminAccess(req.user);
      if (!access.allowed) {
        await logAdminActivity({
          actor: req.user,
          action: 'smart_wallet_access_denied',
          targetTable: 'platform_wallets',
          targetId: req.originalUrl || '/api/admin/smart-wallet',
          description: `Percobaan akses Smart Wallet ditolak untuk @${req.user.username} (role: ${access.role}).`,
          ipAddress: getClientIp(req),
          status: 'denied',
        });
        res.status(403).json({
          code: 'SMART_WALLET_ADMIN_REQUIRED',
          error: access.reason || 'Akses Smart Wallet hanya untuk Admin berizin.',
        });
        return;
      }
      next();
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Gagal memverifikasi akses Admin.' });
    }
  }

  app.get('/api/admin/smart-wallet/overview', requireAuth, requireSmartWalletAdmin, async (req: AuthedRequest, res) => {
    try {
      const data = await getSmartWalletOverview(req.user!);
      res.json(data);
    } catch (err) {
      const msg = (err as Error).message || 'Gagal memuat Smart Wallet dari database.';
      const cfg = getServerSupabaseConfig();
      res.status(503).json({
        ok: false,
        error: msg,
        code: !cfg.hasServiceRole ? 'SUPABASE_SERVICE_ROLE_MISSING' : 'SMART_WALLET_DB_ERROR',
        supabaseConfigured: cfg.configured,
        hasServiceRole: cfg.hasServiceRole,
        expectedTables: SMART_WALLET_14_TABLES,
      });
    }
  });

  app.get('/api/admin/smart-wallet/report', requireAuth, requireSmartWalletAdmin, async (req: AuthedRequest, res) => {
    try {
      const period = typeof req.query.period === 'string' ? req.query.period : 'daily';
      const dateStart = typeof req.query.start === 'string' ? req.query.start.trim() : '';
      const dateEnd = typeof req.query.end === 'string' ? req.query.end.trim() : '';
      if (dateStart && !/^\d{4}-\d{2}-\d{2}$/.test(dateStart)) {
        res.status(400).json({ error: 'Format tanggal mulai harus YYYY-MM-DD.' });
        return;
      }
      if (dateEnd && !/^\d{4}-\d{2}-\d{2}$/.test(dateEnd)) {
        res.status(400).json({ error: 'Format tanggal akhir harus YYYY-MM-DD.' });
        return;
      }
      const report = await buildSmartWalletPeriodReport(req.user!, {
        period,
        dateStart,
        dateEnd,
      });
      res.json(report);
    } catch (err) {
      res.status(503).json({
        ok: false,
        error: (err as Error).message || 'Gagal menyusun laporan keuangan periode.',
      });
    }
  });

  app.get('/api/admin/smart-wallet/tables/:table', requireAuth, requireSmartWalletAdmin, async (req: AuthedRequest, res) => {
    try {
      const tableName = String(req.params.table || '').trim();
      if (!SMART_WALLET_14_TABLES.includes(tableName as (typeof SMART_WALLET_14_TABLES)[number])) {
        res.status(400).json({
          error: 'Nama tabel tidak valid atau bukan bagian dari 14 tabel Smart Wallet.',
        });
        return;
      }
      const limit = Number(req.query.limit || 50);
      const offset = Number(req.query.offset || 0);
      const result = await getSmartWalletTableRecords(req.user!, tableName, { limit, offset });
      res.json(result);
    } catch (err) {
      res.status(503).json({
        ok: false,
        error: (err as Error).message || 'Gagal membaca data tabel Supabase.',
      });
    }
  });

  app.post('/api/admin/smart-wallet/reconcile', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const result = await reconcileSmartWalletRelations(req.user!, getClientIp(req));
      const overview = await getSmartWalletOverview(req.user!);
      res.json({ ok: true, reconciliation: result, overview });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Gagal menyinkronkan relasi database.' });
    }
  });

  app.post('/api/admin/smart-wallet/revenue', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const sourceType = String(req.body?.sourceType || '').trim();
      if (!['live_gift', 'marketplace', 'mobility', 'advertising', 'platform_commission'].includes(sourceType)) {
        res.status(400).json({ error: 'Jenis sumber pendapatan tidak valid.' });
        return;
      }
      const result = await recordPlatformServiceRevenue({
        actor: req.user!,
        sourceType: sourceType as 'live_gift' | 'marketplace' | 'mobility' | 'advertising' | 'platform_commission',
        sourceId: String(req.body?.sourceId || ''),
        grossAmount: Number(req.body?.grossAmount || 0),
        hostShare: req.body?.hostShare !== undefined ? Number(req.body.hostShare) : undefined,
        providerFee: req.body?.providerFee !== undefined ? Number(req.body.providerFee) : 0,
        platformShare: req.body?.platformShare !== undefined ? Number(req.body.platformShare) : undefined,
        status: req.body?.status === 'pending' ? 'pending' : 'success',
        description: String(req.body?.description || ''),
        metadata: req.body?.metadata || {},
        ipAddress: getClientIp(req),
      });
      res.status(result.deduplicated ? 200 : 201).json({ ok: true, ...result });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal mencatat pendapatan.' });
    }
  });

  app.post('/api/admin/smart-wallet/revenue/:id/settle', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const result = await settlePendingPlatformRevenue(req.user!, req.params.id, getClientIp(req));
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal melakukan settlement pendapatan.' });
    }
  });

  app.post('/api/admin/smart-wallet/bank-accounts', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const bankAccount = await createBankAccount(
        req.user!,
        {
          bankName: String(req.body?.bankName || ''),
          accountNumber: String(req.body?.accountNumber || ''),
          accountHolder: String(req.body?.accountHolder || ''),
          isDefault: Boolean(req.body?.isDefault),
          isVerified: req.body?.isVerified !== false,
        },
        getClientIp(req)
      );
      res.status(201).json({ ok: true, bankAccount });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal menambahkan rekening bank.' });
    }
  });

  app.patch('/api/admin/smart-wallet/bank-accounts/:id', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const bankAccount = await updateBankAccount(
        req.user!,
        req.params.id,
        {
          isDefault: typeof req.body?.isDefault === 'boolean' ? req.body.isDefault : undefined,
          isVerified: typeof req.body?.isVerified === 'boolean' ? req.body.isVerified : undefined,
          status:
            req.body?.status === 'active' || req.body?.status === 'inactive'
              ? req.body.status
              : undefined,
        },
        getClientIp(req)
      );
      res.json({ ok: true, bankAccount });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal memperbarui rekening bank.' });
    }
  });

  app.delete('/api/admin/smart-wallet/bank-accounts/:id', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      await deleteBankAccount(req.user!, req.params.id, getClientIp(req));
      res.json({ ok: true });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal menghapus rekening bank.' });
    }
  });

  app.post('/api/admin/smart-wallet/payouts', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const result = await requestAdminPayout(
        req.user!,
        {
          bankAccountId: String(req.body?.bankAccountId || ''),
          amount: Number(req.body?.amount || 0),
          notes: typeof req.body?.notes === 'string' ? req.body.notes : '',
          requestId: typeof req.body?.requestId === 'string' ? req.body.requestId : undefined,
        },
        getClientIp(req)
      );
      res.status(201).json({ ok: true, ...result });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal mengajukan pencairan dana.' });
    }
  });

  app.patch('/api/admin/smart-wallet/payouts/:id', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const status = String(req.body?.status || '').trim();
      if (!['processing', 'success', 'failed'].includes(status)) {
        res.status(400).json({ error: 'Status pencairan harus processing, success, atau failed.' });
        return;
      }
      const result = await updateAdminPayoutStatus(
        req.user!,
        req.params.id,
        {
          status: status as 'processing' | 'success' | 'failed',
          paymentReference:
            typeof req.body?.paymentReference === 'string' ? req.body.paymentReference : undefined,
          notes: typeof req.body?.notes === 'string' ? req.body.notes : undefined,
        },
        getClientIp(req)
      );
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal memperbarui status pencairan.' });
    }
  });

  app.patch('/api/admin/smart-wallet/settings', requireAuth, requireSmartWalletAdmin, requireVerifiedSuperAdmin, async (req: AuthedRequest, res) => {
    try {
      const settings = await updateSmartWalletSettings(req.user!, req.body || {}, getClientIp(req));
      res.json({ ok: true, settings });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Gagal menyimpan pengaturan Smart Wallet.' });
    }
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const hmrEnabled = process.env.ENABLE_HMR === 'true' && process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrEnabled ? { server, path: '/vite-hmr' } : false,
        watch: hmrEnabled ? {} : null,
      },
      appType: 'spa',
    });

    if (!hmrEnabled) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) {
            next();
            return;
          }
          // When HMR is disabled, neutralize Vite's HMR WebSocket transport so @vite/client never opens a dead :24678 socket
          const safeCode = result.code.replace(
            /let wsTransport = createWebSocketModuleRunnerTransport\(\{[\s\S]*?\}\);/,
            'let wsTransport = { connect: async () => {}, disconnect: async () => {}, send: () => {} };'
          );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.send(safeCode);
        } catch (err) {
          next(err);
        }
      });
    }

    app.get(['/import-geonames', '/import-geonames/*'], async (req, res, next) => {
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl || '/import-geonames', rawHtml);
        res.status(200);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.send(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.get(['/import-geonames', '/import-geonames/*'], (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), { maxAge: '365d', immutable: true })
    );
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`JivLaw full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

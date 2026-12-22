import crypto from 'crypto';
import fs from 'fs';
import type { DbMarketListing, DbPost, DbUser } from './store.ts';
import { store } from './store.ts';

export interface ServerSupabaseConfig {
  configured: boolean;
  hasServiceRole: boolean;
  url: string;
  serviceKey: string;
  anonKey: string;
}

export function getServerSupabaseConfig(): ServerSupabaseConfig {
  const envVars = store.getEnvVars();
  const url = (process.env.VITE_SUPABASE_URL || envVars.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    envVars.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
  const anonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    envVars.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  return {
    configured: Boolean(url && (serviceKey || anonKey)),
    hasServiceRole: Boolean(url && serviceKey),
    url,
    serviceKey,
    anonKey,
  };
}

export function extractSupabaseStoragePath(
  fileUrl?: string | null,
  bucketName = 'videos'
): string | null {
  if (!fileUrl) return null;
  const markers = [
    `/storage/v1/object/public/${bucketName}/`,
    `/storage/v1/object/sign/${bucketName}/`,
    `/storage/v1/object/authenticated/${bucketName}/`,
  ];
  for (const marker of markers) {
    const idx = fileUrl.indexOf(marker);
    if (idx !== -1) {
      const clean = decodeURIComponent(fileUrl.slice(idx + marker.length).split('?')[0]).replace(
        /^\/+/,
        ''
      );
      if (clean) return clean;
    }
  }
  return null;
}

export function extractSupabaseBucketAndPath(
  fileUrl?: string | null
): { bucketName: string; objectPath: string } | null {
  if (!fileUrl) return null;
  const match = fileUrl.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+)$/);
  if (!match) return null;
  const bucketName = decodeURIComponent(match[1]);
  const objectPath = decodeURIComponent(match[2].split('?')[0]).replace(/^\/+/, '');
  if (!bucketName || !objectPath) return null;
  return { bucketName, objectPath };
}

interface SupabaseSchemaInfo {
  videosColumns: Set<string>;
  postsColumns: Set<string>;
  profilesColumns: Set<string>;
  soundsColumns: Set<string>;
  audiosColumns: Set<string>;
  marketListingsColumns: Set<string>;
  fetchedAt: number;
}

let cachedSchema: SupabaseSchemaInfo | null = null;
let schemaInFlight: Promise<SupabaseSchemaInfo> | null = null;

async function getSupabaseSchemaInfo(
  cfg: ServerSupabaseConfig,
  forceRefresh = false
): Promise<SupabaseSchemaInfo> {
  const now = Date.now();
  if (!forceRefresh && cachedSchema && now - cachedSchema.fetchedAt < 60_000) {
    return cachedSchema;
  }
  if (schemaInFlight) {
    return schemaInFlight;
  }

  const readKey = cfg.serviceKey || cfg.anonKey;
  schemaInFlight = (async (): Promise<SupabaseSchemaInfo> => {
    const empty: SupabaseSchemaInfo = {
      videosColumns: new Set(),
      postsColumns: new Set(),
      profilesColumns: new Set(),
      soundsColumns: new Set(),
      audiosColumns: new Set(),
      marketListingsColumns: new Set(),
      fetchedAt: Date.now(),
    };
    if (!cfg.configured || !readKey) return empty;
    try {
      const res = await fetch(`${cfg.url}/rest/v1/`, {
        method: 'GET',
        headers: {
          apikey: readKey,
          Authorization: `Bearer ${readKey}`,
          Accept: 'application/openapi+json',
        },
      });
      if (!res.ok) return cachedSchema || empty;
      const doc = (await res.json().catch(() => null)) as {
        definitions?: Record<string, { properties?: Record<string, unknown> }>;
      } | null;
      const defs = doc?.definitions || {};
      const info: SupabaseSchemaInfo = {
        videosColumns: new Set(Object.keys(defs.videos?.properties || {})),
        postsColumns: new Set(Object.keys(defs.posts?.properties || {})),
        profilesColumns: new Set(Object.keys(defs.profiles?.properties || {})),
        soundsColumns: new Set(Object.keys(defs.sounds?.properties || {})),
        audiosColumns: new Set(Object.keys(defs.audios?.properties || {})),
        marketListingsColumns: new Set(Object.keys(defs.market_listings?.properties || {})),
        fetchedAt: Date.now(),
      };
      if (info.profilesColumns.size === 0) {
        const probeRes = await fetch(`${cfg.url}/rest/v1/profiles?select=*&limit=1`, {
          method: 'GET',
          headers: {
            apikey: readKey,
            Authorization: `Bearer ${readKey}`,
          },
        }).catch(() => null);
        if (probeRes && probeRes.ok) {
          const probeRows = (await probeRes.json().catch(() => [])) as Record<string, unknown>[];
          if (Array.isArray(probeRows) && probeRows[0] && typeof probeRows[0] === 'object') {
            info.profilesColumns = new Set(Object.keys(probeRows[0]));
          }
        }
      }
      cachedSchema = info;
      return info;
    } catch {
      return cachedSchema || empty;
    } finally {
      schemaInFlight = null;
    }
  })();

  return schemaInFlight;
}

export async function verifyVideosBucketExists(
  cfg: ServerSupabaseConfig,
  bucketName = 'videos'
): Promise<{ ok: boolean; error?: string }> {
  if (!cfg.hasServiceRole) {
    return { ok: false, error: 'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.' };
  }
  try {
    const res = await fetch(`${cfg.url}/storage/v1/bucket/${encodeURIComponent(bucketName)}`, {
      method: 'GET',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
      },
    });
    if (res.ok) {
      return { ok: true };
    }
    if (res.status === 404) {
      const createRes = await fetch(`${cfg.url}/storage/v1/bucket`, {
        method: 'POST',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: bucketName, name: bucketName, public: true }),
      });
      if (createRes.ok) {
        return { ok: true };
      }
      const createErr = await createRes.text().catch(() => '');
      return {
        ok: false,
        error: `Bucket Supabase "${bucketName}" belum tersedia: ${createErr || createRes.status}`,
      };
    }
    const errText = await res.text().catch(() => '');
    return {
      ok: false,
      error: `Gagal memeriksa bucket "${bucketName}" (HTTP ${res.status}): ${errText}`.trim(),
    };
  } catch (err) {
    return {
      ok: false,
      error: `Koneksi ke Supabase Storage gagal: ${(err as Error).message}`,
    };
  }
}

export async function deleteSupabaseStorageObjects(
  cfg: ServerSupabaseConfig,
  objectPaths: (string | null | undefined)[],
  bucketName = 'videos'
): Promise<void> {
  if (!cfg.hasServiceRole) return;
  const unique = Array.from(
    new Set(
      objectPaths
        .map((p) => (typeof p === 'string' ? p.replace(/^\/+/, '').trim() : ''))
        .filter(Boolean)
    )
  );
  if (unique.length === 0) return;

  for (const objPath of unique) {
    const encodedPath = objPath
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    await fetch(`${cfg.url}/storage/v1/object/${encodeURIComponent(bucketName)}/${encodedPath}`, {
      method: 'DELETE',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
      },
    }).catch(() => undefined);
  }
}

export async function uploadLocalMediaToSupabaseStorage(
  cfg: ServerSupabaseConfig,
  opts: {
    ownerId: string;
    localVideoPath: string;
    mimeType: string;
    ext: string;
    localCoverPath?: string | null;
    bucketName?: string;
  }
): Promise<{
  ok: boolean;
  videoUrl?: string;
  storagePath?: string;
  coverUrl?: string;
  coverStoragePath?: string;
  error?: string;
}> {
  const bucketName = opts.bucketName || 'videos';
  const bucketCheck = await verifyVideosBucketExists(cfg, bucketName);
  if (!bucketCheck.ok) {
    return { ok: false, error: bucketCheck.error };
  }

  if (!fs.existsSync(opts.localVideoPath)) {
    return {
      ok: false,
      error: 'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.',
    };
  }

  const uploadedPaths: string[] = [];
  const cleanOwner = opts.ownerId.replace(/[^a-zA-Z0-9_-]/g, '') || 'user';
  const cleanExt = opts.ext.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'mp4';
  const storagePath = `${cleanOwner}/${Date.now()}-${store.uuid()}.${cleanExt}`;

  try {
    const videoBuf = fs.readFileSync(opts.localVideoPath);
    if (videoBuf.byteLength === 0) {
      return { ok: false, error: 'File video kosong dan tidak dapat diunggah.' };
    }

    const encodedVideoPath = storagePath
      .split('/')
      .map((s) => encodeURIComponent(s))
      .join('/');

    const upRes = await fetch(
      `${cfg.url}/storage/v1/object/${encodeURIComponent(bucketName)}/${encodedVideoPath}`,
      {
        method: 'POST',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': opts.mimeType || 'video/mp4',
          'x-upsert': 'false',
        },
        body: videoBuf,
      }
    );

    if (!upRes.ok) {
      const errText = await upRes.text().catch(() => upRes.statusText);
      return {
        ok: false,
        error: `Gagal mengunggah file video ke Supabase Storage (${upRes.status}): ${errText}`,
      };
    }
    uploadedPaths.push(storagePath);

    const videoUrl = `${cfg.url}/storage/v1/object/public/${encodeURIComponent(bucketName)}/${encodedVideoPath}`;
    let coverUrl: string | undefined;
    let coverStoragePath: string | undefined;

    if (opts.localCoverPath && fs.existsSync(opts.localCoverPath)) {
      const coverBuf = fs.readFileSync(opts.localCoverPath);
      if (coverBuf.byteLength > 0) {
        const covPath = `${cleanOwner}/thumb-${Date.now()}-${store.uuid()}.jpg`;
        const encodedCoverPath = covPath
          .split('/')
          .map((s) => encodeURIComponent(s))
          .join('/');
        const covRes = await fetch(
          `${cfg.url}/storage/v1/object/${encodeURIComponent(bucketName)}/${encodedCoverPath}`,
          {
            method: 'POST',
            headers: {
              apikey: cfg.serviceKey,
              Authorization: `Bearer ${cfg.serviceKey}`,
              'Content-Type': 'image/jpeg',
              'x-upsert': 'false',
            },
            body: coverBuf,
          }
        );
        if (covRes.ok) {
          coverStoragePath = covPath;
          uploadedPaths.push(covPath);
          coverUrl = `${cfg.url}/storage/v1/object/public/${encodeURIComponent(bucketName)}/${encodedCoverPath}`;
        }
      }
    }

    return {
      ok: true,
      videoUrl,
      storagePath,
      coverUrl,
      coverStoragePath,
    };
  } catch (err) {
    await deleteSupabaseStorageObjects(cfg, uploadedPaths, bucketName);
    return {
      ok: false,
      error: `Upload ke Supabase Storage terputus: ${(err as Error).message}`,
    };
  }
}

async function resolveOrProvisionSupabaseAuthUserId(
  cfg: ServerSupabaseConfig,
  user: DbUser
): Promise<string | null> {
  if (user.supabaseUserId) return user.supabaseUserId;
  if (!cfg.hasServiceRole) return null;

  const cleanEmail = (user.email || '').trim().toLowerCase();
  if (!cleanEmail) return null;

  try {
    // 1. Cari di daftar auth.users agar tidak membuat akun ganda bila sudah ada
    const listRes = await fetch(`${cfg.url}/auth/v1/admin/users?page=1&per_page=200`, {
      method: 'GET',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
      },
    });
    if (listRes.ok) {
      const listJson = (await listRes.json().catch(() => ({}))) as {
        users?: { id?: string; email?: string }[];
      };
      const existing = (listJson.users || []).find(
        (u) => typeof u.email === 'string' && u.email.trim().toLowerCase() === cleanEmail
      );
      if (existing?.id) {
        user.supabaseUserId = existing.id;
        store.persist();
        return existing.id;
      }
    }

    // 2. Buat auth.user di Supabase untuk akun lokal agar FK profiles -> auth.users terpenuhi
    const createRes = await fetch(`${cfg.url}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: cleanEmail,
        password: crypto.randomBytes(24).toString('hex'),
        email_confirm: true,
        user_metadata: {
          username: user.username,
          full_name: user.displayName,
        },
      }),
    });

    if (createRes.ok) {
      const created = (await createRes.json().catch(() => ({}))) as { id?: string };
      if (created?.id) {
        user.supabaseUserId = created.id;
        store.persist();
        return created.id;
      }
    }
  } catch {
    /* non-fatal lookup */
  }
  return null;
}

export async function syncFacebookUserToSupabaseAuth(
  cfg: ServerSupabaseConfig,
  user: DbUser,
  fbInfo: {
    facebookId: string;
    displayName: string;
    avatarUrl: string;
  }
): Promise<string | null> {
  if (!cfg.hasServiceRole) {
    return user.supabaseUserId || null;
  }

  const cleanEmail = (user.email || '').trim().toLowerCase();
  const baseHeaders = {
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    'Content-Type': 'application/json',
  };

  try {
    let targetSupaId: string | null = user.supabaseUserId || null;

    if (!targetSupaId && cleanEmail) {
      const listRes = await fetch(`${cfg.url}/auth/v1/admin/users?page=1&per_page=1000`, {
        method: 'GET',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
      });
      if (listRes.ok) {
        const listJson = (await listRes.json().catch(() => ({}))) as {
          users?: { id?: string; email?: string; user_metadata?: Record<string, unknown> }[];
        };
        const existing = (listJson.users || []).find(
          (u) =>
            (typeof u.email === 'string' && u.email.trim().toLowerCase() === cleanEmail) ||
            u.user_metadata?.facebook_id === fbInfo.facebookId
        );
        if (existing?.id) {
          targetSupaId = existing.id;
        }
      }
    }

    if (targetSupaId) {
      await fetch(`${cfg.url}/auth/v1/admin/users/${encodeURIComponent(targetSupaId)}`, {
        method: 'PUT',
        headers: baseHeaders,
        body: JSON.stringify({
          email_confirm: true,
          user_metadata: {
            username: user.username,
            full_name: fbInfo.displayName || user.displayName,
            name: fbInfo.displayName || user.displayName,
            avatar_url: fbInfo.avatarUrl || user.avatarUrl,
            facebook_id: fbInfo.facebookId,
            auth_provider: 'facebook',
          },
        }),
      }).catch(() => undefined);

      if (user.supabaseUserId !== targetSupaId) {
        user.supabaseUserId = targetSupaId;
        store.persist();
      }
    } else if (cleanEmail) {
      const createRes = await fetch(`${cfg.url}/auth/v1/admin/users`, {
        method: 'POST',
        headers: baseHeaders,
        body: JSON.stringify({
          email: cleanEmail,
          password: crypto.randomBytes(24).toString('hex'),
          email_confirm: true,
          user_metadata: {
            username: user.username,
            full_name: fbInfo.displayName || user.displayName,
            name: fbInfo.displayName || user.displayName,
            avatar_url: fbInfo.avatarUrl || user.avatarUrl,
            facebook_id: fbInfo.facebookId,
            provider: 'facebook',
          },
        }),
      });
      if (createRes.ok) {
        const created = (await createRes.json().catch(() => ({}))) as { id?: string };
        if (created?.id) {
          targetSupaId = created.id;
          user.supabaseUserId = created.id;
          store.persist();
        }
      } else if (createRes.status === 422) {
        const filterRes = await fetch(
          `${cfg.url}/auth/v1/admin/users?filter=${encodeURIComponent(cleanEmail)}`,
          {
            method: 'GET',
            headers: {
              apikey: cfg.serviceKey,
              Authorization: `Bearer ${cfg.serviceKey}`,
            },
          }
        );
        if (filterRes.ok) {
          const filterJson = (await filterRes.json().catch(() => ({}))) as {
            users?: { id?: string; email?: string }[];
          };
          const matched = (filterJson.users || []).find(
            (u) => typeof u.email === 'string' && u.email.trim().toLowerCase() === cleanEmail
          );
          if (matched?.id) {
            targetSupaId = matched.id;
            user.supabaseUserId = matched.id;
            store.persist();
          }
        }
      }
    }

    if (targetSupaId) {
      await ensureSupabaseProfileRow(cfg, user, { syncDisplayFields: true });
    }
    return targetSupaId;
  } catch {
    return user.supabaseUserId || null;
  }
}

export async function ensureSupabaseProfileRow(
  cfg: ServerSupabaseConfig,
  user: DbUser,
  options?: { syncDisplayFields?: boolean; userAccessToken?: string }
): Promise<string | null> {
  const userToken = options?.userAccessToken?.trim() || '';
  const apiKeyHeader = cfg.hasServiceRole ? cfg.serviceKey : userToken ? cfg.anonKey : '';
  const authBearer = cfg.hasServiceRole ? cfg.serviceKey : userToken;
  if (!cfg.url || !apiKeyHeader || !authBearer) {
    return user.supabaseUserId || null;
  }

  const targetAuthorId = cfg.hasServiceRole
    ? await resolveOrProvisionSupabaseAuthUserId(cfg, user)
    : user.supabaseUserId || null;
  if (!targetAuthorId) return null;

  const schema = await getSupabaseSchemaInfo(cfg);
  const cols = schema.profilesColumns;

  try {
    const checkRes = await fetch(
      `${cfg.url}/rest/v1/profiles?id=eq.${encodeURIComponent(targetAuthorId)}&select=*`,
      {
        method: 'GET',
        headers: {
          apikey: apiKeyHeader,
          Authorization: `Bearer ${authBearer}`,
        },
      }
    );
    if (checkRes.ok) {
      const rows = (await checkRes.json().catch(() => [])) as Array<Record<string, unknown>>;
      if (Array.isArray(rows) && rows.length > 0 && rows[0]?.id) {
        const existingRow = rows[0];
        const patchBody: Record<string, unknown> = {};
        if (options?.syncDisplayFields) {
          if (user.username && (cols.size === 0 || cols.has('username'))) {
            patchBody.username = user.username;
          }
          if (cols.size === 0 || cols.has('full_name')) patchBody.full_name = user.displayName;
          if (cols.has('display_name')) patchBody.display_name = user.displayName;
          if (cols.size === 0 || cols.has('bio')) patchBody.bio = user.bio || '';
          if (cols.size === 0 || cols.has('avatar_url')) patchBody.avatar_url = user.avatarUrl || '';
        } else {
          const existingUsername = String(existingRow.username || '').trim();
          const existingName = String(
            existingRow.full_name || existingRow.display_name || ''
          ).trim();
          const existingAvatar = String(existingRow.avatar_url || '').trim();
          const existingBio = String(existingRow.bio || '').trim();
          if (!existingUsername && user.username && (cols.size === 0 || cols.has('username'))) {
            patchBody.username = user.username;
          }
          if (!existingName && user.displayName) {
            if (cols.size === 0 || cols.has('full_name')) patchBody.full_name = user.displayName;
            if (cols.has('display_name')) patchBody.display_name = user.displayName;
          }
          if (
            (!existingAvatar || existingAvatar === '/icon.svg') &&
            user.avatarUrl &&
            user.avatarUrl !== '/icon.svg'
          ) {
            if (cols.size === 0 || cols.has('avatar_url')) patchBody.avatar_url = user.avatarUrl;
          }
          if (!existingBio && user.bio) {
            if (cols.size === 0 || cols.has('bio')) patchBody.bio = user.bio;
          }
        }

        if (Object.keys(patchBody).length > 0) {
          await fetch(
            `${cfg.url}/rest/v1/profiles?id=eq.${encodeURIComponent(targetAuthorId)}`,
            {
              method: 'PATCH',
              headers: {
                apikey: apiKeyHeader,
                Authorization: `Bearer ${authBearer}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(patchBody),
            }
          ).catch(() => undefined);

          if (options?.syncDisplayFields && cfg.hasServiceRole) {
            await fetch(
              `${cfg.url}/auth/v1/admin/users/${encodeURIComponent(targetAuthorId)}`,
              {
                method: 'PUT',
                headers: {
                  apikey: cfg.serviceKey,
                  Authorization: `Bearer ${cfg.serviceKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  user_metadata: {
                    username: user.username,
                    full_name: user.displayName,
                    name: user.displayName,
                    avatar_url: user.avatarUrl || '',
                  },
                }),
              }
            ).catch(() => undefined);
          }

          profileRefreshTimestamps.set(targetAuthorId, Date.now());
        }
        return String(existingRow.id);
      }
    }

    const buildProfilePayload = (usernameCandidate: string) => {
      const row: Record<string, unknown> = {
        id: targetAuthorId,
        username: usernameCandidate,
      };
      if (cols.size === 0 || cols.has('full_name')) row.full_name = user.displayName;
      if (cols.has('display_name')) row.display_name = user.displayName;
      if (cols.size === 0 || cols.has('bio')) row.bio = user.bio || '';
      if (cols.size === 0 || cols.has('avatar_url')) row.avatar_url = user.avatarUrl || '';
      if (cols.size === 0 || cols.has('is_private')) row.is_private = Boolean(user.isPrivate);
      if (cols.has('wa_number') && user.phone) row.wa_number = user.phone;
      return row;
    };

    const insertRes = await fetch(`${cfg.url}/rest/v1/profiles`, {
      method: 'POST',
      headers: {
        apikey: apiKeyHeader,
        Authorization: `Bearer ${authBearer}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify(buildProfilePayload(user.username)),
    });

    if (insertRes.ok) {
      return targetAuthorId;
    }

    // Jika username bentrok (23505), gunakan akhiran ID unik agar baris profil tetap terbentuk
    if (insertRes.status === 409) {
      const fallbackUsername = `${user.username.slice(0, 20)}_${targetAuthorId.slice(0, 6)}`;
      const retryRes = await fetch(`${cfg.url}/rest/v1/profiles`, {
        method: 'POST',
        headers: {
          apikey: apiKeyHeader,
          Authorization: `Bearer ${authBearer}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify(buildProfilePayload(fallbackUsername)),
      });
      if (retryRes.ok) {
        return targetAuthorId;
      }
    }
  } catch {
    /* non-fatal profile check */
  }
  return null;
}

function filterToExistingColumns(
  row: Record<string, unknown>,
  columns: Set<string>
): Record<string, unknown> {
  if (columns.size === 0) return row;
  const filtered: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(row)) {
    if (columns.has(key) && val !== undefined) {
      filtered[key] = val;
    }
  }
  return filtered;
}

export async function upsertPostToSupabaseDb(
  cfg: ServerSupabaseConfig,
  post: DbPost,
  author: DbUser
): Promise<{ ok: boolean; error?: string }> {
  if (!cfg.hasServiceRole) {
    return { ok: true };
  }

  const schema = await getSupabaseSchemaInfo(cfg);
  const verifiedProfileId = await ensureSupabaseProfileRow(cfg, author);

  const hasRichPostsTable =
    schema.postsColumns.has('author_id') && schema.postsColumns.has('video_url');
  const hasVideosTable =
    schema.videosColumns.has('video_url') && schema.videosColumns.has('id');

  try {
    if (hasVideosTable) {
      const fileSizeMb =
        post.videoSizeBytes && post.videoSizeBytes > 0
          ? Number((post.videoSizeBytes / (1024 * 1024)).toFixed(2))
          : 0;
      const durationInt = Math.max(
        0,
        Math.round(Number(post.videoDurationSeconds || post.trimEnd || 0))
      );

      const videosRow = filterToExistingColumns(
        {
          id: post.id,
          user_id: verifiedProfileId,
          video_url: post.videoUrl,
          thumbnail_url: post.coverUrl || null,
          caption: post.caption || '',
          duration_seconds: durationInt,
          file_size_mb: fileSizeMb,
          created_at: post.createdAt,
        },
        schema.videosColumns
      );

      const res = await fetch(`${cfg.url}/rest/v1/videos`, {
        method: 'POST',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify(videosRow),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => res.statusText);
        return {
          ok: false,
          error: `Gagal menyimpan data video ke database Supabase (${res.status}): ${errBody}`,
        };
      }
      return { ok: true };
    }

    if (hasRichPostsTable) {
      if (!verifiedProfileId) {
        return {
          ok: false,
          error: 'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.',
        };
      }
      const postsRow = filterToExistingColumns(
        {
          id: post.id,
          author_id: verifiedProfileId,
          video_url: post.videoUrl,
          storage_path: post.storagePath || '',
          cover_url: post.coverUrl,
          caption: post.caption,
          hashtags: post.hashtags,
          category: post.category,
          sound_id: post.soundId || null,
          sound_owner_id: post.soundOwnerId || null,
          sound_title: post.soundTitle,
          audio_mix: post.audioMix || null,
          audience: post.audience,
          status: post.status,
          allow_comments: post.allowComments,
          allow_duet: post.allowDuet,
          allow_stitch: post.allowStitch ?? post.allowDuet,
          allow_download: post.allowDownload,
          allow_sound_reuse: post.allowSoundReuse,
          allow_ad_attribution: post.allowAdAttribution,
          filter_preset: post.filterPreset,
          text_overlay: post.textOverlay,
          trim_start: post.trimStart,
          trim_end: post.trimEnd,
          video_file_name: post.videoFileName || '',
          video_size_bytes: post.videoSizeBytes || 0,
          video_duration_seconds: post.videoDurationSeconds || 0,
          video_mime_type: post.videoMimeType || 'video/mp4',
          client_upload_id: post.clientUploadId || null,
          created_at: post.createdAt,
        },
        schema.postsColumns
      );

      const res = await fetch(`${cfg.url}/rest/v1/posts`, {
        method: 'POST',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify(postsRow),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => res.statusText);
        return {
          ok: false,
          error: `Gagal menyimpan data video ke database Supabase (${res.status}): ${errBody}`,
        };
      }
      return { ok: true };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: `Koneksi database Supabase gagal: ${(err as Error).message}`,
    };
  }
}

export async function deletePostFromSupabaseDb(
  cfg: ServerSupabaseConfig,
  postId: string,
  opts?: {
    videoUrl?: string | null;
    coverUrl?: string | null;
    storagePath?: string | null;
    coverStoragePath?: string | null;
  }
): Promise<void> {
  if (!cfg.hasServiceRole) return;
  const schema = await getSupabaseSchemaInfo(cfg);

  try {
    if (schema.videosColumns.has('id')) {
      await fetch(`${cfg.url}/rest/v1/videos?id=eq.${encodeURIComponent(postId)}`, {
        method: 'DELETE',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
      }).catch(() => undefined);
    }
    if (schema.postsColumns.has('id')) {
      await fetch(`${cfg.url}/rest/v1/posts?id=eq.${encodeURIComponent(postId)}`, {
        method: 'DELETE',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
      }).catch(() => undefined);
    }

    const bucketMap = new Map<string, string[]>();
    const pushTarget = (bucket: string, objPath?: string | null) => {
      if (!objPath) return;
      const arr = bucketMap.get(bucket) || [];
      arr.push(objPath);
      bucketMap.set(bucket, arr);
    };

    const parsedVideo = extractSupabaseBucketAndPath(opts?.videoUrl);
    pushTarget(parsedVideo?.bucketName || 'videos', opts?.storagePath || parsedVideo?.objectPath);

    const parsedCover = extractSupabaseBucketAndPath(opts?.coverUrl);
    pushTarget(parsedCover?.bucketName || 'videos', opts?.coverStoragePath || parsedCover?.objectPath);

    for (const [bucket, paths] of bucketMap.entries()) {
      await deleteSupabaseStorageObjects(cfg, paths, bucket);
    }
  } catch {
    /* non-blocking */
  }
}

interface SupabaseVideoRow {
  id: string;
  user_id?: string | null;
  author_id?: string | null;
  video_url?: string | null;
  thumbnail_url?: string | null;
  cover_url?: string | null;
  storage_path?: string | null;
  caption?: string | null;
  hashtags?: string[] | null;
  category?: string | null;
  sound_id?: string | null;
  sound_owner_id?: string | null;
  owner_id?: string | null;
  sound_title?: string | null;
  audio_mix?: DbPost['audioMix'] | null;
  audience?: string | null;
  status?: string | null;
  allow_comments?: boolean | null;
  allow_duet?: boolean | null;
  allow_stitch?: boolean | null;
  allow_download?: boolean | null;
  allow_sound_reuse?: boolean | null;
  allow_ad_attribution?: boolean | null;
  filter_preset?: string | null;
  text_overlay?: DbPost['textOverlay'] | null;
  trim_start?: number | null;
  trim_end?: number | null;
  video_file_name?: string | null;
  video_size_bytes?: number | null;
  file_size_mb?: number | null;
  video_duration_seconds?: number | null;
  duration_seconds?: number | null;
  video_mime_type?: string | null;
  client_upload_id?: string | null;
  views_count?: number | null;
  shares_count?: number | null;
  created_at?: string | null;
}

interface SupabaseProfileRow {
  id: string;
  username?: string;
  full_name?: string;
  display_name?: string;
  avatar_url?: string;
  bio?: string;
  is_private?: boolean;
}

let lastHydrateAt = 0;
let hydrateInFlight: Promise<void> | null = null;
const profileRefreshTimestamps = new Map<string, number>();

export function invalidateSupabaseProfileCache(userIdOrSupaId?: string | null): void {
  if (userIdOrSupaId) {
    const clean = String(userIdOrSupaId).trim();
    if (clean) {
      profileRefreshTimestamps.delete(clean);
    }
  }
  lastHydrateAt = 0;
}

export async function refreshProfilesFromSupabase(
  userOrSupaIds: (string | undefined | null)[],
  force = false
): Promise<void> {
  const cfg = getServerSupabaseConfig();
  const readKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !readKey) return;

  const state = store.getState();
  const now = Date.now();
  const targetSupaIds = new Set<string>();

  for (const rawId of userOrSupaIds) {
    if (!rawId) continue;
    const clean = String(rawId).trim();
    if (!clean) continue;
    const localUser = state.users.find((u) => u.id === clean || u.supabaseUserId === clean);
    const supaId = localUser?.supabaseUserId || clean;
    const lastFetched = profileRefreshTimestamps.get(supaId) || 0;
    if (force || now - lastFetched > 5_000) {
      targetSupaIds.add(supaId);
    }
  }

  if (targetSupaIds.size === 0) return;

  try {
    const schema = await getSupabaseSchemaInfo(cfg);
    if (!schema.profilesColumns.has('id')) return;

    const ids = Array.from(targetSupaIds);
    const inFilter = ids.map((id) => `"${id.replace(/"/g, '')}"`).join(',');
    const res = await fetch(
      `${cfg.url}/rest/v1/profiles?id=in.(${encodeURIComponent(inFilter)})&select=*`,
      {
        method: 'GET',
        headers: {
          apikey: readKey,
          Authorization: `Bearer ${readKey}`,
        },
      }
    ).catch(() => null);

    for (const id of ids) {
      profileRefreshTimestamps.set(id, now);
    }

    if (!res || !res.ok) return;
    const rows = (await res.json().catch(() => [])) as SupabaseProfileRow[];
    if (!Array.isArray(rows) || rows.length === 0) return;

    let dirty = false;
    const LEGACY_ARIA_AVATAR = '/src/assets/images/creator_aria_avatar_1794529697955.jpg';
    for (const p of rows) {
      if (!p?.id) continue;
      let user = state.users.find((u) => u.supabaseUserId === p.id || u.id === p.id);
      if (!user && p.username) {
        user = state.users.find((u) => u.username === p.username);
      }

      const freshName = (p.full_name || p.display_name || '').trim();
      const freshAvatar = (p.avatar_url || '').trim();

      if (user) {
        if (!user.supabaseUserId) {
          user.supabaseUserId = p.id;
          dirty = true;
        }
        if (freshAvatar && user.avatarUrl !== freshAvatar) {
          user.avatarUrl = freshAvatar;
          dirty = true;
        } else if (
          !freshAvatar &&
          (!user.avatarUrl ||
            (user.avatarUrl === LEGACY_ARIA_AVATAR && user.username !== 'aria.prism'))
        ) {
          user.avatarUrl = '/icon.svg';
          dirty = true;
        }
        if (freshName && user.displayName !== freshName) {
          user.displayName = freshName;
          dirty = true;
        }
        if (typeof p.bio === 'string' && p.bio && user.bio !== p.bio) {
          user.bio = p.bio;
          dirty = true;
        }
      } else {
        const cleanUsername =
          (p.username || '').trim() || `creator_${p.id.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`;
        state.users.push({
          id: p.id,
          email: `${p.id}@supabase.jivlaw.app`,
          passwordHash: '',
          username: cleanUsername,
          displayName: freshName || cleanUsername,
          bio: p.bio || '',
          avatarUrl: freshAvatar || '/icon.svg',
          isPrivate: Boolean(p.is_private),
          emailVerified: true,
          supabaseUserId: p.id,
          followers: [],
          following: [],
          blockedUsers: [],
          createdAt: new Date().toISOString(),
        });
        dirty = true;
      }
    }

    if (dirty) {
      store.persist();
    }
  } catch {
    /* non-fatal profile refresh */
  }
}

export async function fetchProfileFromSupabaseByHandleOrId(
  handleOrId: string
): Promise<DbUser | undefined> {
  const clean = String(handleOrId || '').trim();
  if (!clean) return undefined;

  const state = store.getState();
  const existing = state.users.find(
    (u) =>
      u.id === clean ||
      u.supabaseUserId === clean ||
      u.username.toLowerCase() === clean.toLowerCase()
  );
  if (existing) return existing;

  const cfg = getServerSupabaseConfig();
  const readKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !readKey) return undefined;

  try {
    const schema = await getSupabaseSchemaInfo(cfg);
    if (!schema.profilesColumns.has('id')) return undefined;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);
    const queryUrl = isUuid
      ? `${cfg.url}/rest/v1/profiles?id=eq.${encodeURIComponent(clean)}&select=*&limit=1`
      : schema.profilesColumns.has('username')
      ? `${cfg.url}/rest/v1/profiles?username=ilike.${encodeURIComponent(clean)}&select=*&limit=1`
      : '';
    if (!queryUrl) return undefined;

    const res = await fetch(queryUrl, {
      method: 'GET',
      headers: {
        apikey: readKey,
        Authorization: `Bearer ${readKey}`,
      },
    }).catch(() => null);
    if (!res || !res.ok) return undefined;

    const rows = (await res.json().catch(() => [])) as SupabaseProfileRow[];
    const p = Array.isArray(rows) ? rows[0] : undefined;
    if (!p?.id) return undefined;

    let user = state.users.find((u) => u.supabaseUserId === p.id || u.id === p.id);
    const freshName = (p.full_name || p.display_name || '').trim();
    const freshAvatar = (p.avatar_url || '').trim();
    const cleanUsername =
      (p.username || '').trim() || `creator_${p.id.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`;

    if (!user) {
      user = {
        id: p.id,
        email: `${p.id}@supabase.jivlaw.app`,
        passwordHash: '',
        username: cleanUsername,
        displayName: freshName || cleanUsername,
        bio: p.bio || '',
        avatarUrl: freshAvatar || '',
        isPrivate: Boolean(p.is_private),
        emailVerified: true,
        supabaseUserId: p.id,
        followers: [],
        following: [],
        blockedUsers: [],
        createdAt: new Date().toISOString(),
      };
      state.users.push(user);
    } else {
      if (freshAvatar) user.avatarUrl = freshAvatar;
      if (freshName) user.displayName = freshName;
      if (typeof p.bio === 'string' && p.bio) user.bio = p.bio;
      user.supabaseUserId = p.id;
    }

    profileRefreshTimestamps.set(p.id, Date.now());
    store.persist();
    await hydratePostsFromSupabase(true);
    return user;
  } catch {
    return undefined;
  }
}

interface SupabaseSoundRow {
  id: string;
  title?: string | null;
  artist?: string | null;
  owner_id?: string | null;
  user_id?: string | null;
  audio_url?: string | null;
  url?: string | null;
  cover_url?: string | null;
  duration_seconds?: number | null;
  uses_count?: number | null;
  source_type?: string | null;
  source_label?: string | null;
  source_url?: string | null;
  external_url?: string | null;
  is_official?: boolean | null;
}

export async function hydratePostsFromSupabase(force = false): Promise<void> {
  const cfg = getServerSupabaseConfig();
  const readKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !readKey) return;

  const now = Date.now();
  if (!force && now - lastHydrateAt < 5_000) {
    return;
  }
  if (hydrateInFlight) {
    await hydrateInFlight;
    return;
  }

  hydrateInFlight = (async () => {
    try {
      const schema = await getSupabaseSchemaInfo(cfg);

      // Hydrate sounds / audios catalog rows from Supabase if table exists
      const soundTableName = schema.soundsColumns.has('id')
        ? 'sounds'
        : schema.audiosColumns.has('id')
        ? 'audios'
        : null;
      const extraSoundOwnerIds: string[] = [];
      if (soundTableName) {
        const sRes = await fetch(`${cfg.url}/rest/v1/${soundTableName}?select=*&limit=200`, {
          method: 'GET',
          headers: {
            apikey: readKey,
            Authorization: `Bearer ${readKey}`,
          },
        }).catch(() => null);
        if (sRes && sRes.ok) {
          const sRows = (await sRes.json().catch(() => [])) as SupabaseSoundRow[];
          if (Array.isArray(sRows) && sRows.length > 0) {
            const state = store.getState();
            let soundsDirty = false;
            for (const sRow of sRows) {
              if (!sRow?.id) continue;
              const ownerOrUserId = (sRow.owner_id || sRow.user_id || '').trim() || undefined;
              if (ownerOrUserId) extraSoundOwnerIds.push(ownerOrUserId);
              const resolvedSourceUrl = (sRow.source_url || sRow.external_url || '').trim() || undefined;
              const resolvedSourceType: 'user' | 'official' | 'external' =
                sRow.source_type === 'official' || sRow.is_official
                  ? 'official'
                  : sRow.source_type === 'external' || (resolvedSourceUrl && !ownerOrUserId)
                  ? 'external'
                  : ownerOrUserId
                  ? 'user'
                  : 'external';
              const existingSound = state.sounds.find((item) => item.id === sRow.id);
              if (!existingSound) {
                state.sounds.push({
                  id: sRow.id,
                  title: (sRow.title || '').trim() || 'Audio JivLaw',
                  artist: (sRow.artist || '').trim() || (sRow.source_label || '').trim() || 'Sumber Audio',
                  ownerId: sRow.owner_id?.trim() || ownerOrUserId,
                  userId: sRow.user_id?.trim() || ownerOrUserId,
                  audioUrl: (sRow.audio_url || sRow.url || '').trim(),
                  coverUrl: (sRow.cover_url || '').trim(),
                  durationSeconds: Math.max(1, Math.round(Number(sRow.duration_seconds || 15))),
                  usesCount: Math.max(0, Number(sRow.uses_count || 0)),
                  sourceType: resolvedSourceType,
                  sourceLabel: (sRow.source_label || '').trim() || undefined,
                  sourceUrl: resolvedSourceUrl,
                });
                soundsDirty = true;
              } else {
                if (sRow.owner_id && !existingSound.ownerId) {
                  existingSound.ownerId = sRow.owner_id.trim();
                  soundsDirty = true;
                }
                if (sRow.user_id && !existingSound.userId) {
                  existingSound.userId = sRow.user_id.trim();
                  soundsDirty = true;
                }
                if (resolvedSourceUrl && !existingSound.sourceUrl) {
                  existingSound.sourceUrl = resolvedSourceUrl;
                  soundsDirty = true;
                }
                if (sRow.source_label && !existingSound.sourceLabel) {
                  existingSound.sourceLabel = sRow.source_label.trim();
                  soundsDirty = true;
                }
                if (!existingSound.sourceType) {
                  existingSound.sourceType = resolvedSourceType;
                  soundsDirty = true;
                }
              }
            }
            if (soundsDirty) store.persist();
          }
        }
      }

      let rows: SupabaseVideoRow[] = [];

      if (schema.videosColumns.has('video_url')) {
        const res = await fetch(
          `${cfg.url}/rest/v1/videos?select=*&order=created_at.desc&limit=100`,
          {
            method: 'GET',
            headers: {
              apikey: readKey,
              Authorization: `Bearer ${readKey}`,
            },
          }
        );
        if (res.ok) {
          const parsed = (await res.json().catch(() => [])) as SupabaseVideoRow[];
          if (Array.isArray(parsed)) rows = parsed;
        }

        // Enrich sound metadata from posts table when both videos and posts exist
        if (rows.length > 0 && schema.postsColumns.has('id') && schema.postsColumns.has('sound_title')) {
          const metaCols = ['id', 'sound_id', 'sound_title', 'audio_mix'];
          if (schema.postsColumns.has('sound_owner_id')) metaCols.push('sound_owner_id');
          if (schema.postsColumns.has('owner_id')) metaCols.push('owner_id');
          const pRes = await fetch(
            `${cfg.url}/rest/v1/posts?select=${metaCols.join(',')}&order=created_at.desc&limit=100`,
            {
              method: 'GET',
              headers: {
                apikey: readKey,
                Authorization: `Bearer ${readKey}`,
              },
            }
          ).catch(() => null);
          if (pRes && pRes.ok) {
            const pMetaRows = (await pRes.json().catch(() => [])) as SupabaseVideoRow[];
            if (Array.isArray(pMetaRows)) {
              const metaById = new Map(pMetaRows.map((m) => [m.id, m]));
              rows = rows.map((r) => {
                const meta = metaById.get(r.id);
                return meta
                  ? {
                      ...r,
                      sound_id: r.sound_id ?? meta.sound_id,
                      sound_owner_id: r.sound_owner_id ?? meta.sound_owner_id ?? meta.owner_id,
                      sound_title: r.sound_title ?? meta.sound_title,
                      audio_mix: r.audio_mix ?? meta.audio_mix,
                    }
                  : r;
              });
            }
          }
        }
      } else if (schema.postsColumns.has('author_id') && schema.postsColumns.has('video_url')) {
        const res = await fetch(
          `${cfg.url}/rest/v1/posts?select=*&order=created_at.desc&limit=100`,
          {
            method: 'GET',
            headers: {
              apikey: readKey,
              Authorization: `Bearer ${readKey}`,
            },
          }
        );
        if (res.ok) {
          const parsed = (await res.json().catch(() => [])) as SupabaseVideoRow[];
          if (Array.isArray(parsed)) rows = parsed;
        }
      }

      if (rows.length === 0) {
        if (extraSoundOwnerIds.length > 0) {
          await refreshProfilesFromSupabase(extraSoundOwnerIds);
        }
        lastHydrateAt = Date.now();
        return;
      }

      const ownerIds = Array.from(
        new Set(
          [
            ...extraSoundOwnerIds,
            ...rows.flatMap((r) => [r.user_id, r.author_id, r.sound_owner_id, r.owner_id]),
          ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        )
      );

      const profileMap = new Map<string, SupabaseProfileRow>();
      if (ownerIds.length > 0 && schema.profilesColumns.has('id')) {
        const inFilter = ownerIds.map((id) => `"${id.replace(/"/g, '')}"`).join(',');
        const pRes = await fetch(
          `${cfg.url}/rest/v1/profiles?id=in.(${encodeURIComponent(inFilter)})&select=*`,
          {
            method: 'GET',
            headers: {
              apikey: readKey,
              Authorization: `Bearer ${readKey}`,
            },
          }
        ).catch(() => null);
        if (pRes && pRes.ok) {
          const pRows = (await pRes.json().catch(() => [])) as SupabaseProfileRow[];
          if (Array.isArray(pRows)) {
            for (const p of pRows) {
              if (p?.id) {
                profileMap.set(p.id, p);
                profileRefreshTimestamps.set(p.id, Date.now());
              }
            }
          }
        }
      }

      const state = store.getState();
      const defaultAuthor =
        state.users.find((u) => u.username === 'jivlaw.atelier') || state.users[0] || null;
      let dirty = false;

      // Apply all fetched Supabase profiles (including audio-only owners)
      for (const supaProfile of profileMap.values()) {
        if (!supaProfile?.id) continue;
        let matchedUser =
          state.users.find((u) => u.id === supaProfile.id || u.supabaseUserId === supaProfile.id) ||
          (supaProfile.username
            ? state.users.find((u) => u.username === supaProfile.username)
            : undefined);
        const freshName = (supaProfile.full_name || supaProfile.display_name || '').trim();
        const freshAvatar = (supaProfile.avatar_url || '').trim();
        if (matchedUser) {
          if (!matchedUser.supabaseUserId) {
            matchedUser.supabaseUserId = supaProfile.id;
            dirty = true;
          }
          if (freshAvatar && matchedUser.avatarUrl !== freshAvatar) {
            matchedUser.avatarUrl = freshAvatar;
            dirty = true;
          }
          if (freshName && matchedUser.displayName !== freshName) {
            matchedUser.displayName = freshName;
            dirty = true;
          }
          if (typeof supaProfile.bio === 'string' && supaProfile.bio && matchedUser.bio !== supaProfile.bio) {
            matchedUser.bio = supaProfile.bio;
            dirty = true;
          }
        } else {
          const fallbackUsername =
            (supaProfile.username || '').trim() ||
            `creator_${supaProfile.id.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`;
          state.users.push({
            id: supaProfile.id,
            email: `${supaProfile.id}@supabase.jivlaw.app`,
            passwordHash: '',
            username: fallbackUsername,
            displayName: freshName || fallbackUsername,
            bio: supaProfile.bio || '',
            avatarUrl: freshAvatar || '/icon.svg',
            isPrivate: Boolean(supaProfile.is_private),
            emailVerified: true,
            supabaseUserId: supaProfile.id,
            followers: [],
            following: [],
            blockedUsers: [],
            createdAt: new Date().toISOString(),
          });
          dirty = true;
        }
      }

      for (const row of rows) {
        if (!row?.id || !row?.video_url) continue;

        const supaOwnerId = row.user_id || row.author_id || '';
        const supaProfile = supaOwnerId ? profileMap.get(supaOwnerId) : undefined;

        let localAuthor = supaOwnerId
          ? state.users.find((u) => u.id === supaOwnerId || u.supabaseUserId === supaOwnerId)
          : undefined;

        if (!localAuthor && supaProfile?.username) {
          localAuthor = state.users.find((u) => u.username === supaProfile.username);
        }

        if (localAuthor && supaProfile) {
          const freshName = (supaProfile.full_name || supaProfile.display_name || '').trim();
          const freshAvatar = (supaProfile.avatar_url || '').trim();
          if (!localAuthor.supabaseUserId && supaOwnerId) {
            localAuthor.supabaseUserId = supaOwnerId;
            dirty = true;
          }
          if (freshAvatar && localAuthor.avatarUrl !== freshAvatar) {
            localAuthor.avatarUrl = freshAvatar;
            dirty = true;
          }
          if (freshName && localAuthor.displayName !== freshName) {
            localAuthor.displayName = freshName;
            dirty = true;
          }
          if (typeof supaProfile.bio === 'string' && supaProfile.bio && localAuthor.bio !== supaProfile.bio) {
            localAuthor.bio = supaProfile.bio;
            dirty = true;
          }
        } else if (!localAuthor && supaProfile) {
          const fallbackUsername =
            (supaProfile.username || '').trim() ||
            `creator_${supaOwnerId.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`;
          localAuthor = {
            id: supaOwnerId,
            email: `${supaOwnerId}@supabase.jivlaw.app`,
            passwordHash: '',
            username: fallbackUsername,
            displayName:
              supaProfile.full_name || supaProfile.display_name || fallbackUsername,
            bio: supaProfile.bio || '',
            avatarUrl: supaProfile.avatar_url || '',
            isPrivate: Boolean(supaProfile.is_private),
            emailVerified: true,
            supabaseUserId: supaOwnerId,
            followers: [],
            following: [],
            blockedUsers: [],
            createdAt: row.created_at || new Date().toISOString(),
          };
          state.users.push(localAuthor);
          dirty = true;
        }

        const resolvedAuthorId =
          localAuthor?.id || supaOwnerId || defaultAuthor?.id || '33333333-3333-4333-8333-333333333333';
        const resolvedCover =
          row.thumbnail_url ||
          row.cover_url ||
          '/src/assets/images/video_aurora_dance_1794529697917.jpg';
        const resolvedStoragePath =
          row.storage_path || extractSupabaseStoragePath(row.video_url, 'videos') || undefined;
        const resolvedDur = Number(row.video_duration_seconds || row.duration_seconds || 0);
        const resolvedSizeBytes =
          Number(row.video_size_bytes || 0) ||
          (row.file_size_mb ? Math.round(Number(row.file_size_mb) * 1024 * 1024) : 0);

        const existing = state.posts.find((p) => p.id === row.id);
        if (!existing) {
          const ownerLabel = localAuthor?.displayName || 'Kreator JivLaw';
          const explicitSoundOwnerId =
            (row.sound_owner_id || row.owner_id || '').trim() || undefined;
          state.posts.push({
            id: row.id,
            authorId: resolvedAuthorId,
            videoUrl: row.video_url,
            storagePath: resolvedStoragePath,
            coverUrl: resolvedCover,
            caption: row.caption || '',
            hashtags: Array.isArray(row.hashtags) ? row.hashtags : ['#JivLaw'],
            category: row.category || 'Hiburan',
            soundId: row.sound_id || undefined,
            soundOwnerId: explicitSoundOwnerId,
            soundTitle: row.sound_title || `Suara Asli — ${ownerLabel}`,
            audioMix: row.audio_mix || null,
            audience: row.audience === 'private' ? 'private' : 'public',
            status: row.status === 'draft' ? 'draft' : 'published',
            allowComments: row.allow_comments !== false,
            allowDuet: row.allow_duet !== false,
            allowStitch: row.allow_stitch !== undefined ? Boolean(row.allow_stitch) : true,
            allowDownload: row.allow_download !== false,
            allowSoundReuse: row.allow_sound_reuse !== false,
            allowAdAttribution: Boolean(row.allow_ad_attribution),
            filterPreset: row.filter_preset || 'none',
            textOverlay: row.text_overlay || null,
            trimStart: Number(row.trim_start || 0),
            trimEnd: Number(row.trim_end || resolvedDur || 0),
            videoFileName: row.video_file_name || undefined,
            videoSizeBytes: resolvedSizeBytes || undefined,
            videoDurationSeconds: resolvedDur || undefined,
            videoMimeType: row.video_mime_type || 'video/mp4',
            clientUploadId: row.client_upload_id || undefined,
            viewsCount: Number(row.views_count || 0),
            likes: [],
            saves: [],
            sharesCount: Number(row.shares_count || 0),
            createdAt: row.created_at || new Date().toISOString(),
          });
          dirty = true;
        } else {
          if (row.video_url && existing.videoUrl !== row.video_url) {
            existing.videoUrl = row.video_url;
            dirty = true;
          }
          if (resolvedStoragePath && !existing.storagePath) {
            existing.storagePath = resolvedStoragePath;
            dirty = true;
          }
          if ((row.thumbnail_url || row.cover_url) && existing.coverUrl !== resolvedCover) {
            existing.coverUrl = resolvedCover;
            dirty = true;
          }
          if (row.sound_id && !existing.soundId) {
            existing.soundId = row.sound_id;
            dirty = true;
          }
          const explicitSoundOwnerId =
            (row.sound_owner_id || row.owner_id || '').trim() || undefined;
          if (explicitSoundOwnerId && existing.soundOwnerId !== explicitSoundOwnerId) {
            existing.soundOwnerId = explicitSoundOwnerId;
            dirty = true;
          }
          if (row.sound_title && (!existing.soundTitle || existing.soundTitle === 'Suara Asli JivLaw')) {
            existing.soundTitle = row.sound_title;
            dirty = true;
          } else if (
            (!existing.soundTitle || existing.soundTitle === 'Suara Asli JivLaw') &&
            !existing.soundId &&
            localAuthor?.displayName
          ) {
            existing.soundTitle = `Suara Asli — ${localAuthor.displayName}`;
            dirty = true;
          }
        }
      }

      if (dirty) {
        const seen = new Set<string>();
        state.posts = state.posts.filter((p) => {
          if (seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        });
        store.persist();
      }
      lastHydrateAt = Date.now();
    } catch {
      /* non-fatal hydration error */
    } finally {
      hydrateInFlight = null;
    }
  })();

  await hydrateInFlight;
}

export async function syncMarketListingToSupabase(
  cfg: ServerSupabaseConfig,
  listing: DbMarketListing,
  sellerSupabaseId?: string
): Promise<boolean> {
  if (!cfg.hasServiceRole) return false;
  try {
    let schema = await getSupabaseSchemaInfo(cfg);
    if (schema.marketListingsColumns.size === 0 || !schema.marketListingsColumns.has('image_url')) {
      schema = await getSupabaseSchemaInfo(cfg, true);
    }
    if (schema.marketListingsColumns.size === 0) return false;
    const resolvedImageUrl = (listing.imageUrl || listing.photos?.[0] || '').trim();
    const row: Record<string, unknown> = {
      id: listing.id,
      seller_id: sellerSupabaseId || listing.sellerId,
      title: listing.title,
      category: listing.category,
      price: listing.price,
      currency: listing.currency,
      condition: listing.condition,
      description: listing.description,
      specifications: listing.specifications,
      location_text: listing.locationText,
      location_display: listing.locationDisplay || listing.locationText,
      location_privacy: listing.locationPrivacy,
      country_id: typeof listing.countryId === 'number' && Number.isFinite(listing.countryId) ? listing.countryId : null,
      admin1_id: typeof listing.admin1Id === 'number' && Number.isFinite(listing.admin1Id) ? listing.admin1Id : null,
      admin2_id: typeof listing.admin2Id === 'number' && Number.isFinite(listing.admin2Id) ? listing.admin2Id : null,
      country_code: listing.countryCode || null,
      country_name: listing.countryName || null,
      admin1_name: listing.admin1Name || null,
      admin2_name: listing.admin2Name || null,
      latitude: typeof listing.latitude === 'number' && Number.isFinite(listing.latitude) ? listing.latitude : null,
      longitude: typeof listing.longitude === 'number' && Number.isFinite(listing.longitude) ? listing.longitude : null,
      image_url: resolvedImageUrl || '',
      photos: listing.photos,
      video_url: listing.videoUrl || null,
      video_cover_url: listing.videoCoverUrl || null,
      status: listing.status,
      is_active: listing.status === 'active',
      created_at: listing.createdAt,
      updated_at: listing.updatedAt,
    };
    const filtered: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      if (schema.marketListingsColumns.has(k)) {
        filtered[k] = v;
      }
    }
    const res = await fetch(`${cfg.url}/rest/v1/market_listings?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(filtered),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      console.error('Supabase market_listings sync error:', res.status, errText);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Supabase market_listings sync exception:', err);
    return false;
  }
}

export async function deleteMarketListingFromSupabase(
  cfg: ServerSupabaseConfig,
  listingId: string
): Promise<void> {
  if (!cfg.hasServiceRole) return;
  try {
    const schema = await getSupabaseSchemaInfo(cfg);
    if (schema.marketListingsColumns.size === 0) return;
    await fetch(
      `${cfg.url}/rest/v1/market_listings?id=eq.${encodeURIComponent(listingId)}`,
      {
        method: 'DELETE',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
      }
    ).catch(() => undefined);
  } catch {
    // Non-fatal Supabase delete
  }
}

export interface AuditedStorageObject {
  bucket: string;
  path: string;
  name: string;
  size: number;
  mimetype: string;
  updatedAt: string;
}

export interface SupabaseMediaAuditReport {
  configured: boolean;
  hasServiceRole: boolean;
  buckets: { id: string; name: string; public: boolean; listError?: string }[];
  storageObjects: AuditedStorageObject[];
  tables: {
    videosColumns: string[];
    postsColumns: string[];
    profilesColumns: string[];
  };
  videosRows: Record<string, unknown>[];
  postsRows: Record<string, unknown>[];
  profilesRows: Record<string, unknown>[];
  authUsersCount: number | null;
  authUsersError?: string;
  testAuthUsers: { id: string; email?: string; createdAt?: string; lastSignInAt?: string | null }[];
}

async function listBucketObjectsRecursive(
  cfg: ServerSupabaseConfig,
  bucketName: string,
  authKey: string,
  prefix = '',
  depth = 0
): Promise<{ objects: AuditedStorageObject[]; error?: string }> {
  if (depth > 6) return { objects: [] };
  const objects: AuditedStorageObject[] = [];
  let offset = 0;
  const pageSize = 200;

  while (offset < 2000) {
    const res = await fetch(
      `${cfg.url}/storage/v1/object/list/${encodeURIComponent(bucketName)}`,
      {
        method: 'POST',
        headers: {
          apikey: authKey,
          Authorization: `Bearer ${authKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prefix,
          limit: pageSize,
          offset,
          sortBy: { column: 'name', order: 'asc' },
        }),
      }
    ).catch((err) => ({ ok: false, status: 500, _err: (err as Error).message }) as Response & { _err?: string });

    if (!res.ok) {
      const errText =
        '_err' in res && res._err
          ? res._err
          : await res.text().catch(() => `HTTP ${res.status}`);
      return { objects, error: `HTTP ${res.status}: ${errText}` };
    }

    const items = (await res.json().catch(() => [])) as Array<{
      id?: string | null;
      name?: string;
      updated_at?: string;
      created_at?: string;
      metadata?: { size?: number; mimetype?: string } | null;
    }>;

    if (!Array.isArray(items) || items.length === 0) break;

    for (const item of items) {
      const name = (item?.name || '').trim();
      if (!name || name === '.emptyFolderPlaceholder') continue;
      const fullPath = prefix ? `${prefix}/${name}` : name;
      const isFolder = item.id === null || !item.metadata;
      if (isFolder) {
        const sub = await listBucketObjectsRecursive(cfg, bucketName, authKey, fullPath, depth + 1);
        objects.push(...sub.objects);
      } else {
        objects.push({
          bucket: bucketName,
          path: fullPath,
          name,
          size: Number(item.metadata?.size || 0),
          mimetype: String(item.metadata?.mimetype || ''),
          updatedAt: String(item.updated_at || item.created_at || ''),
        });
      }
    }

    if (items.length < pageSize) break;
    offset += pageSize;
  }

  return { objects };
}

export async function auditSupabaseMedia(
  cfg: ServerSupabaseConfig
): Promise<SupabaseMediaAuditReport> {
  const authKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !authKey) {
    return {
      configured: false,
      hasServiceRole: false,
      buckets: [],
      storageObjects: [],
      tables: { videosColumns: [], postsColumns: [], profilesColumns: [] },
      videosRows: [],
      postsRows: [],
      profilesRows: [],
      authUsersCount: null,
      testAuthUsers: [],
    };
  }

  const schema = await getSupabaseSchemaInfo(cfg, true);

  // 1. Discover buckets
  const buckets: SupabaseMediaAuditReport['buckets'] = [];
  const bucketRes = await fetch(`${cfg.url}/storage/v1/bucket`, {
    method: 'GET',
    headers: { apikey: authKey, Authorization: `Bearer ${authKey}` },
  }).catch(() => null);

  if (bucketRes && bucketRes.ok) {
    const rawBuckets = (await bucketRes.json().catch(() => [])) as Array<{
      id?: string;
      name?: string;
      public?: boolean;
    }>;
    for (const b of rawBuckets) {
      if (b?.name || b?.id) {
        buckets.push({
          id: String(b.id || b.name),
          name: String(b.name || b.id),
          public: Boolean(b.public),
        });
      }
    }
  } else {
    // Fallback probe for known bucket 'videos' when listing buckets requires service role
    buckets.push({
      id: 'videos',
      name: 'videos',
      public: true,
      listError: bucketRes ? `bucket list HTTP ${bucketRes.status}` : 'bucket list network error',
    });
  }

  // 2. Recursively list storage objects in all discovered buckets
  const storageObjects: AuditedStorageObject[] = [];
  for (const b of buckets) {
    const listed = await listBucketObjectsRecursive(cfg, b.name, authKey);
    if (listed.error) {
      b.listError = b.listError ? `${b.listError}; ${listed.error}` : listed.error;
    }
    storageObjects.push(...listed.objects);
  }

  // 3. Query DB tables
  const fetchTableRows = async (table: string): Promise<Record<string, unknown>[]> => {
    const r = await fetch(`${cfg.url}/rest/v1/${table}?select=*&limit=1000`, {
      method: 'GET',
      headers: { apikey: authKey, Authorization: `Bearer ${authKey}` },
    }).catch(() => null);
    if (!r || !r.ok) return [];
    const parsed = await r.json().catch(() => []);
    return Array.isArray(parsed) ? parsed : [];
  };

  const [videosRows, postsRows, profilesRows] = await Promise.all([
    schema.videosColumns.size > 0 ? fetchTableRows('videos') : Promise.resolve([]),
    schema.postsColumns.size > 0 ? fetchTableRows('posts') : Promise.resolve([]),
    schema.profilesColumns.size > 0 ? fetchTableRows('profiles') : Promise.resolve([]),
  ]);

  // 4. Inspect auth.users only if service role is configured
  let authUsersCount: number | null = null;
  let authUsersError: string | undefined;
  const testAuthUsers: SupabaseMediaAuditReport['testAuthUsers'] = [];

  if (cfg.hasServiceRole) {
    try {
      const aRes = await fetch(`${cfg.url}/auth/v1/admin/users?page=1&per_page=1000`, {
        method: 'GET',
        headers: { apikey: cfg.serviceKey, Authorization: `Bearer ${cfg.serviceKey}` },
      });
      if (aRes.ok) {
        const aJson = (await aRes.json().catch(() => ({}))) as {
          users?: Array<{
            id?: string;
            email?: string;
            created_at?: string;
            last_sign_in_at?: string | null;
          }>;
        };
        const users = Array.isArray(aJson.users) ? aJson.users : [];
        authUsersCount = users.length;
        for (const u of users) {
          const email = (u.email || '').toLowerCase();
          if (
            /@(example\.com|test\.jivlaw|jivlaw\.local)$/i.test(email) ||
            /^(pw_e2e_|fstest|fs_test_|verify_fs_|e2etester|wmtest_|durtest_|fulldur|pulse4c_|creativetest_|tpl_|apitest_|audiotest)/i.test(
              email
            )
          ) {
            testAuthUsers.push({
              id: String(u.id || ''),
              email: u.email,
              createdAt: u.created_at,
              lastSignInAt: u.last_sign_in_at,
            });
          }
        }
      } else {
        authUsersError = `HTTP ${aRes.status}`;
      }
    } catch (err) {
      authUsersError = (err as Error).message;
    }
  } else {
    authUsersError = 'SUPABASE_SERVICE_ROLE_KEY tidak tersedia pada server.';
  }

  return {
    configured: true,
    hasServiceRole: cfg.hasServiceRole,
    buckets,
    storageObjects,
    tables: {
      videosColumns: Array.from(schema.videosColumns),
      postsColumns: Array.from(schema.postsColumns),
      profilesColumns: Array.from(schema.profilesColumns),
    },
    videosRows,
    postsRows,
    profilesRows,
    authUsersCount,
    authUsersError,
    testAuthUsers,
  };
}

export async function deleteSupabaseStorageObjectDetailed(
  cfg: ServerSupabaseConfig,
  bucketName: string,
  objectPath: string
): Promise<{ ok: boolean; status: number; error?: string }> {
  const cleanPath = String(objectPath || '').replace(/^\/+/, '').trim();
  if (!cleanPath) return { ok: false, status: 400, error: 'Path kosong' };
  const authKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !authKey) {
    return { ok: false, status: 500, error: 'Konfigurasi Supabase tidak tersedia.' };
  }
  const encodedPath = cleanPath
    .split('/')
    .map((s) => encodeURIComponent(s))
    .join('/');
  try {
    const res = await fetch(
      `${cfg.url}/storage/v1/object/${encodeURIComponent(bucketName)}/${encodedPath}`,
      {
        method: 'DELETE',
        headers: {
          apikey: authKey,
          Authorization: `Bearer ${authKey}`,
        },
      }
    );
    if (res.ok) return { ok: true, status: res.status };
    const errText = await res.text().catch(() => res.statusText);
    return { ok: false, status: res.status, error: errText || `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, status: 500, error: (err as Error).message };
  }
}

export async function deleteSupabaseTableRowDetailed(
  cfg: ServerSupabaseConfig,
  tableName: 'videos' | 'posts',
  postId: string
): Promise<{ ok: boolean; status: number; deletedRows: number; error?: string }> {
  const authKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !authKey) {
    return { ok: false, status: 500, deletedRows: 0, error: 'Konfigurasi Supabase tidak tersedia.' };
  }
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/${tableName}?id=eq.${encodeURIComponent(postId)}`,
      {
        method: 'DELETE',
        headers: {
          apikey: authKey,
          Authorization: `Bearer ${authKey}`,
          Prefer: 'return=representation',
        },
      }
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      return { ok: false, status: res.status, deletedRows: 0, error: errText || `HTTP ${res.status}` };
    }
    const deleted = (await res.json().catch(() => [])) as unknown[];
    return {
      ok: true,
      status: res.status,
      deletedRows: Array.isArray(deleted) ? deleted.length : 0,
    };
  } catch (err) {
    return { ok: false, status: 500, deletedRows: 0, error: (err as Error).message };
  }
}

const PK_WINS_SETTING_PREFIX = 'pk_wins:';

export async function upsertPkWinStreakToSupabase(
  canonicalKey: string,
  wins: number,
  supabaseProfileId?: string | null
): Promise<{ ok: boolean; error?: string }> {
  const cleanKey = String(canonicalKey || '').trim();
  if (!cleanKey) return { ok: false, error: 'Key kosong' };
  const cfg = getServerSupabaseConfig();
  if (!cfg.hasServiceRole || !cfg.url) {
    return { ok: false, error: 'Supabase service role tidak aktif.' };
  }
  const safeWins = Math.max(0, Math.floor(Number(wins || 0)));
  const settingKey = `${PK_WINS_SETTING_PREFIX}${cleanKey}`;
  const nowIso = new Date().toISOString();

  try {
    const checkRes = await fetch(
      `${cfg.url}/rest/v1/admin_settings?setting_key=eq.${encodeURIComponent(settingKey)}&select=id&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
      }
    );
    const existingRows = checkRes.ok
      ? ((await checkRes.json().catch(() => [])) as Array<{ id?: string }>)
      : [];

    let writeOk = false;
    let writeErr = '';
    if (Array.isArray(existingRows) && existingRows.length > 0 && existingRows[0]?.id) {
      const patchRes = await fetch(
        `${cfg.url}/rest/v1/admin_settings?id=eq.${encodeURIComponent(String(existingRows[0].id))}`,
        {
          method: 'PATCH',
          headers: {
            apikey: cfg.serviceKey,
            Authorization: `Bearer ${cfg.serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            setting_value: String(safeWins),
            updated_at: nowIso,
          }),
        }
      );
      writeOk = patchRes.ok;
      if (!patchRes.ok) {
        writeErr = await patchRes.text().catch(() => patchRes.statusText);
      }
    } else {
      const insertRes = await fetch(`${cfg.url}/rest/v1/admin_settings`, {
        method: 'POST',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          setting_key: settingKey,
          setting_value: String(safeWins),
          updated_at: nowIso,
        }),
      });
      writeOk = insertRes.ok;
      if (!insertRes.ok) {
        writeErr = await insertRes.text().catch(() => insertRes.statusText);
      }
    }

    if (supabaseProfileId && /^[0-9a-f-]{36}$/i.test(supabaseProfileId)) {
      const schema = await getSupabaseSchemaInfo(cfg);
      if (schema.profilesColumns.has('pk_wins')) {
        await fetch(
          `${cfg.url}/rest/v1/profiles?id=eq.${encodeURIComponent(supabaseProfileId)}`,
          {
            method: 'PATCH',
            headers: {
              apikey: cfg.serviceKey,
              Authorization: `Bearer ${cfg.serviceKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ pk_wins: safeWins }),
          }
        ).catch(() => undefined);
      }
    }

    return writeOk ? { ok: true } : { ok: false, error: writeErr || 'Gagal menyimpan PK WIN' };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

export async function fetchSinglePkWinStreakFromSupabase(
  canonicalKey: string
): Promise<number | null> {
  const cleanKey = String(canonicalKey || '').trim();
  if (!cleanKey) return null;
  const cfg = getServerSupabaseConfig();
  const readKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !cfg.url || !readKey) return null;
  const settingKey = `${PK_WINS_SETTING_PREFIX}${cleanKey}`;
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/admin_settings?setting_key=eq.${encodeURIComponent(settingKey)}&select=setting_value&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: readKey,
          Authorization: `Bearer ${readKey}`,
        },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json().catch(() => [])) as Array<{ setting_value?: string | null }>;
    if (
      !Array.isArray(rows) ||
      !rows[0] ||
      rows[0].setting_value === undefined ||
      rows[0].setting_value === null
    ) {
      return null;
    }
    const parsed = Number(rows[0].setting_value);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : null;
  } catch {
    return null;
  }
}

export async function fetchAllPkWinStreaksFromSupabase(): Promise<Record<string, number>> {
  const cfg = getServerSupabaseConfig();
  const readKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !cfg.url || !readKey) return {};
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/admin_settings?setting_key=like.${encodeURIComponent(`${PK_WINS_SETTING_PREFIX}%`)}&select=setting_key,setting_value&limit=1000`,
      {
        method: 'GET',
        headers: {
          apikey: readKey,
          Authorization: `Bearer ${readKey}`,
        },
      }
    );
    if (!res.ok) return {};
    const rows = (await res.json().catch(() => [])) as Array<{
      setting_key?: string | null;
      setting_value?: string | null;
    }>;
    const out: Record<string, number> = {};
    for (const row of Array.isArray(rows) ? rows : []) {
      const k = String(row.setting_key || '');
      if (!k.startsWith(PK_WINS_SETTING_PREFIX)) continue;
      const targetKey = k.slice(PK_WINS_SETTING_PREFIX.length).trim();
      const parsed = Number(row.setting_value);
      if (targetKey && Number.isFinite(parsed) && parsed >= 0) {
        out[targetKey] = Math.floor(parsed);
      }
    }
    return out;
  } catch {
    return {};
  }
}

export async function upsertPkJsonSettingToSupabase(
  settingKey: string,
  payload: unknown
): Promise<{ ok: boolean; error?: string }> {
  const cleanKey = String(settingKey || '').trim();
  if (!cleanKey) return { ok: false, error: 'Setting key kosong' };
  const cfg = getServerSupabaseConfig();
  if (!cfg.hasServiceRole || !cfg.url) {
    return { ok: false, error: 'Supabase service role tidak aktif.' };
  }
  const nowIso = new Date().toISOString();
  const serialized = JSON.stringify(payload ?? null);

  try {
    const checkRes = await fetch(
      `${cfg.url}/rest/v1/admin_settings?setting_key=eq.${encodeURIComponent(cleanKey)}&select=id&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
      }
    );
    const existingRows = checkRes.ok
      ? ((await checkRes.json().catch(() => [])) as Array<{ id?: string }>)
      : [];

    if (Array.isArray(existingRows) && existingRows.length > 0 && existingRows[0]?.id) {
      const patchRes = await fetch(
        `${cfg.url}/rest/v1/admin_settings?id=eq.${encodeURIComponent(String(existingRows[0].id))}`,
        {
          method: 'PATCH',
          headers: {
            apikey: cfg.serviceKey,
            Authorization: `Bearer ${cfg.serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            setting_value: serialized,
            updated_at: nowIso,
          }),
        }
      );
      if (patchRes.ok) return { ok: true };
      return { ok: false, error: await patchRes.text().catch(() => patchRes.statusText) };
    }

    const insertRes = await fetch(`${cfg.url}/rest/v1/admin_settings`, {
      method: 'POST',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: crypto.randomUUID(),
        setting_key: cleanKey,
        setting_value: serialized,
        updated_at: nowIso,
      }),
    });
    if (insertRes.ok) return { ok: true };
    // Retry PATCH if concurrent insert hit unique constraint (409)
    if (insertRes.status === 409) {
      const retryPatch = await fetch(
        `${cfg.url}/rest/v1/admin_settings?setting_key=eq.${encodeURIComponent(cleanKey)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: cfg.serviceKey,
            Authorization: `Bearer ${cfg.serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            setting_value: serialized,
            updated_at: nowIso,
          }),
        }
      );
      if (retryPatch.ok) return { ok: true };
    }
    return { ok: false, error: await insertRes.text().catch(() => insertRes.statusText) };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

export async function fetchPkJsonSettingFromSupabase<T = unknown>(
  settingKey: string
): Promise<T | null> {
  const cleanKey = String(settingKey || '').trim();
  if (!cleanKey) return null;
  const cfg = getServerSupabaseConfig();
  const readKey = cfg.serviceKey || cfg.anonKey;
  if (!cfg.configured || !cfg.url || !readKey) return null;
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/admin_settings?setting_key=eq.${encodeURIComponent(cleanKey)}&select=setting_value&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: readKey,
          Authorization: `Bearer ${readKey}`,
        },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json().catch(() => [])) as Array<{ setting_value?: string | null }>;
    const raw = Array.isArray(rows) ? rows[0]?.setting_value : null;
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}




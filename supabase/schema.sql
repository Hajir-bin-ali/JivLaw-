-- JivLaw Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Jalankan file ini di Supabase SQL Editor untuk mengaktifkan seluruh tabel dan kebijakan keamanan.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  is_private BOOLEAN DEFAULT FALSE,
  followers_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  stars_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SOUNDS
CREATE TABLE IF NOT EXISTS public.sounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  audio_url TEXT NOT NULL,
  cover_url TEXT DEFAULT '',
  duration_seconds INTEGER DEFAULT 15,
  uses_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. HASHTAGS
CREATE TABLE IF NOT EXISTS public.hashtags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tag TEXT UNIQUE NOT NULL,
  category TEXT DEFAULT 'Hiburan',
  posts_count INTEGER DEFAULT 0,
  views_count BIGINT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. POSTS
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  video_url TEXT NOT NULL,
  cover_url TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  hashtags TEXT[] DEFAULT '{}',
  category TEXT DEFAULT 'Hiburan',
  sound_id UUID REFERENCES public.sounds(id) ON DELETE SET NULL,
  sound_title TEXT DEFAULT 'Suara Asli JivLaw',
  audience TEXT CHECK (audience IN ('public', 'private')) DEFAULT 'public',
  status TEXT CHECK (status IN ('published', 'draft')) DEFAULT 'published',
  allow_comments BOOLEAN DEFAULT TRUE,
  allow_duet BOOLEAN DEFAULT TRUE,
  allow_stitch BOOLEAN DEFAULT TRUE,
  allow_download BOOLEAN DEFAULT TRUE,
  allow_sound_reuse BOOLEAN DEFAULT TRUE,
  allow_ad_attribution BOOLEAN DEFAULT FALSE,
  filter_preset TEXT DEFAULT 'none',
  text_overlay JSONB DEFAULT NULL,
  trim_start NUMERIC DEFAULT 0,
  trim_end NUMERIC DEFAULT 0,
  video_file_name TEXT DEFAULT '',
  video_size_bytes BIGINT DEFAULT 0,
  video_duration_seconds NUMERIC DEFAULT 0,
  video_mime_type TEXT DEFAULT 'video/mp4',
  storage_path TEXT DEFAULT '',
  audio_mix JSONB DEFAULT NULL,
  client_upload_id TEXT DEFAULT NULL,
  views_count BIGINT DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migrasi idempoten jika tabel posts sudah ada sebelumnya
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS allow_stitch BOOLEAN DEFAULT TRUE;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS video_file_name TEXT DEFAULT '';
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS video_size_bytes BIGINT DEFAULT 0;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS video_duration_seconds NUMERIC DEFAULT 0;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS video_mime_type TEXT DEFAULT 'video/mp4';
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS storage_path TEXT DEFAULT '';
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS audio_mix JSONB DEFAULT NULL;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS client_upload_id TEXT DEFAULT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_author_client_upload
  ON public.posts(author_id, client_upload_id)
  WHERE client_upload_id IS NOT NULL;

-- 5. POST LIKES (Bintang Suka)
CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- 6. SAVED POSTS
CREATE TABLE IF NOT EXISTS public.saved_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- 7. COMMENTS
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  is_reported BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. COMMENT LIKES
CREATE TABLE IF NOT EXISTS public.comment_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id UUID NOT NULL REFERENCES public.comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(comment_id, user_id)
);

-- 9. FOLLOWS
CREATE TABLE IF NOT EXISTS public.follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

-- 10. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  type TEXT CHECK (type IN ('follow', 'star', 'comment', 'reply', 'mention', 'message', 'live', 'gift')) NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  reference_id UUID,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. CONVERSATIONS
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_a UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  participant_b UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(participant_a, participant_b)
);

-- 12. MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  message_type TEXT CHECK (message_type IN ('text', 'image', 'video', 'emoji')) DEFAULT 'text',
  content TEXT NOT NULL,
  media_url TEXT DEFAULT '',
  status TEXT CHECK (status IN ('sent', 'delivered', 'read')) DEFAULT 'sent',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. LIVE STREAMS
CREATE TABLE IF NOT EXISTS public.live_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'LIVE Populer',
  cover_url TEXT DEFAULT '',
  privacy TEXT CHECK (privacy IN ('public', 'followers', 'private')) DEFAULT 'public',
  allow_comments BOOLEAN DEFAULT TRUE,
  allow_guests BOOLEAN DEFAULT TRUE,
  filter_preset TEXT DEFAULT 'aurora',
  effect_preset TEXT DEFAULT 'none',
  virtual_bg TEXT DEFAULT 'none',
  beauty_enabled BOOLEAN DEFAULT TRUE,
  status TEXT CHECK (status IN ('active', 'ended')) DEFAULT 'active',
  viewer_count INTEGER DEFAULT 0,
  viewer_peak INTEGER DEFAULT 1,
  total_likes INTEGER DEFAULT 0,
  total_gifts_coins INTEGER DEFAULT 0,
  gifts_count INTEGER DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- 14. LIVE COMMENTS
CREATE TABLE IF NOT EXISTS public.live_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reply_to_username TEXT DEFAULT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. LIVE GIFTS
CREATE TABLE IF NOT EXISTS public.live_gifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id TEXT UNIQUE,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  gift_code TEXT NOT NULL,
  gift_name TEXT NOT NULL,
  unit_coins INTEGER DEFAULT 1,
  coin_value INTEGER NOT NULL,
  gift_count INTEGER DEFAULT 1,
  category TEXT DEFAULT 'Fantasi dan sihir',
  tier TEXT DEFAULT 'small',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. WALLETS (DEMO / SIMULASI)
CREATE TABLE IF NOT EXISTS public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  coins_balance INTEGER DEFAULT 1250,
  creator_earnings_coins INTEGER DEFAULT 0,
  ad_earnings_coins INTEGER DEFAULT 0,
  live_earnings_coins INTEGER DEFAULT 0,
  is_demo BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. WALLET TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('gift_received', 'gift_sent', 'creator_reward', 'ad_revenue', 'live_income', 'withdraw_demo')) NOT NULL,
  amount_coins INTEGER NOT NULL,
  description TEXT NOT NULL,
  status TEXT CHECK (status IN ('demo_completed', 'pending_gateway')) DEFAULT 'demo_completed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. PRODUCTS (JivLaw Shop)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  price_idr BIGINT NOT NULL,
  image_url TEXT NOT NULL,
  stock INTEGER DEFAULT 10,
  rating NUMERIC(2,1) DEFAULT 4.9,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 19. ORDERS (JivLaw Shop)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  total_idr BIGINT NOT NULL,
  status TEXT CHECK (status IN ('pending_gateway', 'cancelled')) DEFAULT 'pending_gateway',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 20. USER SETTINGS
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  language TEXT DEFAULT 'id',
  theme TEXT CHECK (theme IN ('aurora-dark', 'pearl-light')) DEFAULT 'aurora-dark',
  autoplay_feed BOOLEAN DEFAULT TRUE,
  default_muted BOOLEAN DEFAULT FALSE,
  allow_watermark_download BOOLEAN DEFAULT TRUE,
  push_notifications BOOLEAN DEFAULT TRUE,
  private_account BOOLEAN DEFAULT FALSE,
  blocked_user_ids UUID[] DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_posts_author ON public.posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_created ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_post ON public.comments(post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conv ON public.messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_live_status ON public.live_streams(status, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);

-- ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES
CREATE POLICY "Profiles public read" ON public.profiles FOR SELECT USING (TRUE);
CREATE POLICY "Profiles self update" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Profiles self insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Posts public read" ON public.posts FOR SELECT USING (audience = 'public' AND status = 'published' OR auth.uid() = author_id);
CREATE POLICY "Posts self insert" ON public.posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Posts self update" ON public.posts FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Posts self delete" ON public.posts FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "Comments public read" ON public.comments FOR SELECT USING (TRUE);
CREATE POLICY "Comments auth insert" ON public.comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Comments self update" ON public.comments FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Comments self delete" ON public.comments FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "Post likes read" ON public.post_likes FOR SELECT USING (TRUE);
CREATE POLICY "Post likes self write" ON public.post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Post likes self delete" ON public.post_likes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Comment likes read" ON public.comment_likes FOR SELECT USING (TRUE);
CREATE POLICY "Comment likes self write" ON public.comment_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Comment likes self delete" ON public.comment_likes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Saved posts self read" ON public.saved_posts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Saved posts self insert" ON public.saved_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Saved posts self delete" ON public.saved_posts FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Follows read" ON public.follows FOR SELECT USING (TRUE);
CREATE POLICY "Follows self insert" ON public.follows FOR INSERT WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "Follows self delete" ON public.follows FOR DELETE USING (auth.uid() = follower_id);

CREATE POLICY "Notifications self read" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Notifications self update" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Conversations participant read" ON public.conversations FOR SELECT USING (auth.uid() = participant_a OR auth.uid() = participant_b);
CREATE POLICY "Conversations participant insert" ON public.conversations FOR INSERT WITH CHECK (auth.uid() = participant_a OR auth.uid() = participant_b);

CREATE POLICY "Messages participant read" ON public.messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND (c.participant_a = auth.uid() OR c.participant_b = auth.uid()))
);
CREATE POLICY "Messages sender insert" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Live streams read" ON public.live_streams FOR SELECT USING (TRUE);
CREATE POLICY "Live streams host write" ON public.live_streams FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Live streams host update" ON public.live_streams FOR UPDATE USING (auth.uid() = host_id);

CREATE POLICY "Live comments read" ON public.live_comments FOR SELECT USING (TRUE);
CREATE POLICY "Live comments auth insert" ON public.live_comments FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Live gifts read" ON public.live_gifts FOR SELECT USING (TRUE);
CREATE POLICY "Live gifts auth insert" ON public.live_gifts FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Wallets self read" ON public.wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Wallet tx self read" ON public.wallet_transactions FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.wallets w WHERE w.id = wallet_id AND w.user_id = auth.uid())
);

CREATE POLICY "Products public read" ON public.products FOR SELECT USING (TRUE);
CREATE POLICY "Products seller insert" ON public.products FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Orders self read" ON public.orders FOR SELECT USING (auth.uid() = buyer_id);
CREATE POLICY "Orders self insert" ON public.orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Hashtags public read" ON public.hashtags FOR SELECT USING (TRUE);
CREATE POLICY "Sounds public read" ON public.sounds FOR SELECT USING (TRUE);

CREATE POLICY "Settings self read" ON public.user_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Settings self upsert" ON public.user_settings FOR ALL USING (auth.uid() = user_id);

-- 21. VIDEO COLLECTIONS & ITEMS
CREATE TABLE IF NOT EXISTS public.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.collection_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(collection_id, post_id)
);

-- 22. POST REPORTS & NOT INTERESTED FEED PREFERENCES
CREATE TABLE IF NOT EXISTS public.post_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  details TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.not_interested_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.not_interested_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Collections self all" ON public.collections FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Collection items owner all" ON public.collection_items FOR ALL USING (
  EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = auth.uid())
);
CREATE POLICY "Post reports insert all" ON public.post_reports FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Not interested self all" ON public.not_interested_posts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 23. SUPABASE STORAGE BUCKET 'videos' & RLS POLICIES
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Videos public read" ON storage.objects;
CREATE POLICY "Videos public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'videos');

DROP POLICY IF EXISTS "Videos auth insert own folder" ON storage.objects;
CREATE POLICY "Videos auth insert own folder"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'videos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Videos auth update own folder" ON storage.objects;
CREATE POLICY "Videos auth update own folder"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'videos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Videos auth delete own folder" ON storage.objects;
CREATE POLICY "Videos auth delete own folder"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'videos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- 24. JIVLO MARKET LISTINGS (Marketplace internal JivLaw)
CREATE TABLE IF NOT EXISTS public.market_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Elektronik',
      'Pakaian dan aksesori',
      'Kendaraan',
      'Perabot dan perlengkapan rumah',
      'Properti',
      'Kebutuhan sehari-hari',
      'Kategori lainnya'
    )
  ),
  price NUMERIC(18, 2) NOT NULL CHECK (price >= 0),
  currency TEXT NOT NULL CHECK (currency IN ('IDR', 'USD', 'MYR', 'SGD', 'EUR', 'GBP', 'JPY')) DEFAULT 'IDR',
  condition TEXT NOT NULL CHECK (condition IN ('Baru', 'Bekas')) DEFAULT 'Baru',
  description TEXT NOT NULL DEFAULT '',
  specifications TEXT NOT NULL DEFAULT '',
  location_text TEXT NOT NULL,
  location_privacy TEXT NOT NULL CHECK (location_privacy IN ('general', 'detailed')) DEFAULT 'general',
  photos TEXT[] NOT NULL DEFAULT '{}',
  video_url TEXT DEFAULT NULL,
  video_cover_url TEXT DEFAULT NULL,
  latitude DOUBLE PRECISION DEFAULT NULL,
  longitude DOUBLE PRECISION DEFAULT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'sold', 'archived')) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.market_listings
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS country_id BIGINT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS admin1_id BIGINT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS admin2_id BIGINT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS country_code VARCHAR(2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS country_name TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS admin1_name TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS admin2_name TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS location_display TEXT DEFAULT NULL;

CREATE INDEX IF NOT EXISTS idx_market_listings_category ON public.market_listings(category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_listings_seller ON public.market_listings(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_listings_coords ON public.market_listings(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_market_listings_location_ids ON public.market_listings(country_id, admin1_id, admin2_id);

ALTER TABLE public.market_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Market listings public read" ON public.market_listings;
CREATE POLICY "Market listings public read"
  ON public.market_listings FOR SELECT
  USING (status = 'active' OR auth.uid() = seller_id);

DROP POLICY IF EXISTS "Market listings seller insert" ON public.market_listings;
CREATE POLICY "Market listings seller insert"
  ON public.market_listings FOR INSERT
  WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "Market listings seller update" ON public.market_listings;
CREATE POLICY "Market listings seller update"
  ON public.market_listings FOR UPDATE
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "Market listings seller delete" ON public.market_listings;
CREATE POLICY "Market listings seller delete"
  ON public.market_listings FOR DELETE
  USING (auth.uid() = seller_id);

-- 25. THREE-LAYER ADMIN SECURITY SYSTEM (AI ADMIN -> MODERATOR -> SUPER ADMIN)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS admin_role TEXT CHECK (admin_role IN ('user', 'moderator', 'super_admin')) DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS moderation_status TEXT CHECK (moderation_status IN ('active', 'warned', 'suspended', 'banned')) DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS warnings_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS admin_permissions JSONB DEFAULT '{}'::jsonb;

ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS moderation_status TEXT CHECK (moderation_status IN ('clear', 'flagged_ai', 'hidden_temp', 'deleted_perm')) DEFAULT 'clear';

ALTER TABLE public.comments
  ADD COLUMN IF NOT EXISTS moderation_status TEXT CHECK (moderation_status IN ('clear', 'flagged_ai', 'hidden_temp', 'deleted_perm')) DEFAULT 'clear';

CREATE TABLE IF NOT EXISTS public.security_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_layer TEXT NOT NULL CHECK (source_layer IN ('ai_admin', 'user_report', 'moderator', 'super_admin')),
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'comment', 'message', 'market_listing', 'user')),
  target_id TEXT NOT NULL,
  target_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('spam', 'scam_fraud', 'harmful_content', 'fake_account', 'community_violation', 'privilege_abuse')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  risk_score INTEGER NOT NULL DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
  reasons TEXT[] NOT NULL DEFAULT '{}',
  snippet TEXT DEFAULT '',
  ai_verdict TEXT DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('open', 'warned', 'hidden_temp', 'escalated', 'resolved', 'dismissed', 'permanent_banned')) DEFAULT 'open',
  assigned_moderator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  escalated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  escalated_reason TEXT DEFAULT '',
  resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  resolution_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_security_flags_status ON public.security_flags(status, severity, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_flags_target ON public.security_flags(target_type, target_id);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id TEXT NOT NULL,
  actor_email TEXT DEFAULT '',
  actor_username TEXT DEFAULT '',
  actor_role TEXT NOT NULL,
  layer TEXT NOT NULL CHECK (layer IN ('ai_admin', 'moderator', 'super_admin', 'system')),
  action TEXT NOT NULL,
  target_type TEXT DEFAULT 'system',
  target_id TEXT DEFAULT '',
  details TEXT DEFAULT '',
  ip_address TEXT DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('success', 'denied')) DEFAULT 'success',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_layer ON public.admin_audit_logs(layer, created_at DESC);

CREATE TABLE IF NOT EXISTS public.admin_security_policies (
  id TEXT PRIMARY KEY DEFAULT 'global',
  ai_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ai_sensitivity TEXT NOT NULL CHECK (ai_sensitivity IN ('low', 'balanced', 'strict')) DEFAULT 'balanced',
  auto_warn_threshold INTEGER NOT NULL DEFAULT 70,
  auto_flag_threshold INTEGER NOT NULL DEFAULT 35,
  max_warnings_before_escalation INTEGER NOT NULL DEFAULT 3,
  spam_window_seconds INTEGER NOT NULL DEFAULT 60,
  spam_max_actions INTEGER NOT NULL DEFAULT 8,
  blocked_keywords TEXT[] NOT NULL DEFAULT '{}',
  require_super_admin_2fa BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by TEXT DEFAULT 'system',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_moderators (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL DEFAULT '',
  username TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('moderator', 'super_admin')) DEFAULT 'moderator',
  permissions JSONB NOT NULL DEFAULT '{"canViewReports":true,"canWarnUsers":true,"canHideContent":true,"canEscalate":true}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.security_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_security_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_moderators ENABLE ROW LEVEL SECURITY;

-- Kebijakan RLS ketat: hanya Moderator/Super Admin terverifikasi di tabel profiles (atau service role backend) yang memiliki akses
DROP POLICY IF EXISTS "Security flags admin read" ON public.security_flags;
CREATE POLICY "Security flags admin read"
  ON public.security_flags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role IN ('moderator', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Security flags admin write" ON public.security_flags;
CREATE POLICY "Security flags admin write"
  ON public.security_flags FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role IN ('moderator', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role IN ('moderator', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Audit logs super admin read" ON public.admin_audit_logs;
CREATE POLICY "Audit logs super admin read"
  ON public.admin_audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role = 'super_admin'
    )
  );

DROP POLICY IF EXISTS "Audit logs moderator limited read" ON public.admin_audit_logs;
CREATE POLICY "Audit logs moderator limited read"
  ON public.admin_audit_logs FOR SELECT
  USING (
    layer IN ('ai_admin', 'moderator')
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role = 'moderator'
    )
  );

DROP POLICY IF EXISTS "Policies super admin only" ON public.admin_security_policies;
CREATE POLICY "Policies super admin only"
  ON public.admin_security_policies FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role = 'super_admin'
    )
  );

DROP POLICY IF EXISTS "Moderators table super admin only" ON public.admin_moderators;
CREATE POLICY "Moderators table super admin only"
  ON public.admin_moderators FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.admin_role = 'super_admin'
    )
  );

-- 26. GEONAMES WILAYAH DUNIA (COUNTRIES, ADMIN1, ADMIN2) — READ-ONLY PUBLIC
CREATE TABLE IF NOT EXISTS public.countries (
  geoname_id BIGINT PRIMARY KEY,
  country_code VARCHAR(2) NOT NULL UNIQUE CHECK (char_length(country_code) = 2),
  country_name TEXT NOT NULL,
  ascii_name TEXT,
  iso_alpha3 VARCHAR(3),
  continent_code VARCHAR(2),
  population BIGINT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin1 (
  geoname_id BIGINT PRIMARY KEY,
  full_code TEXT NOT NULL UNIQUE,
  country_code VARCHAR(2) NOT NULL REFERENCES public.countries(country_code) ON UPDATE CASCADE ON DELETE CASCADE,
  admin1_code TEXT NOT NULL,
  admin1_name TEXT NOT NULL,
  ascii_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_admin1_country_code UNIQUE (country_code, admin1_code)
);

CREATE TABLE IF NOT EXISTS public.admin2 (
  geoname_id BIGINT PRIMARY KEY,
  full_code TEXT NOT NULL UNIQUE,
  country_code VARCHAR(2) NOT NULL REFERENCES public.countries(country_code) ON UPDATE CASCADE ON DELETE CASCADE,
  admin1_code TEXT NOT NULL,
  admin2_code TEXT NOT NULL,
  admin2_name TEXT NOT NULL,
  ascii_name TEXT,
  admin1_geoname_id BIGINT REFERENCES public.admin1(geoname_id) ON UPDATE CASCADE ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_admin2_country_admin1_admin2 UNIQUE (country_code, admin1_code, admin2_code)
);

-- Indexes untuk pencarian cepat dan dropdown bertingkat
CREATE INDEX IF NOT EXISTS idx_countries_name
  ON public.countries (country_name ASC);

CREATE INDEX IF NOT EXISTS idx_countries_continent
  ON public.countries (continent_code, country_name ASC);

CREATE INDEX IF NOT EXISTS idx_admin1_country_name
  ON public.admin1 (country_code, admin1_name ASC);

CREATE INDEX IF NOT EXISTS idx_admin1_name_lower
  ON public.admin1 (lower(admin1_name) text_pattern_ops);

CREATE INDEX IF NOT EXISTS idx_admin2_country_admin1_name
  ON public.admin2 (country_code, admin1_code, admin2_name ASC);

CREATE INDEX IF NOT EXISTS idx_admin2_admin1_geoname_id
  ON public.admin2 (admin1_geoname_id, admin2_name ASC);

CREATE INDEX IF NOT EXISTS idx_admin2_country_name
  ON public.admin2 (country_code, admin2_name ASC);

CREATE INDEX IF NOT EXISTS idx_admin2_name_lower
  ON public.admin2 (lower(admin2_name) text_pattern_ops);

-- Row Level Security (RLS) Read-Only untuk Public (anon & authenticated, tanpa Service Role Key)
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin1 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin2 ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.countries, public.admin1, public.admin2 TO anon, authenticated;

DROP POLICY IF EXISTS "Countries public read only" ON public.countries;
CREATE POLICY "Countries public read only"
  ON public.countries FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admin1 public read only" ON public.admin1;
CREATE POLICY "Admin1 public read only"
  ON public.admin1 FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admin2 public read only" ON public.admin2;
CREATE POLICY "Admin2 public read only"
  ON public.admin2 FOR SELECT
  TO anon, authenticated
  USING (TRUE);

-- Fungsi RPC aman (tanpa Service Role Key) khusus untuk mengimpor data Indonesia (country_code = 'ID')
CREATE OR REPLACE FUNCTION public.import_indonesia_geonames(
  p_countries JSONB DEFAULT '[]'::jsonb,
  p_admin1 JSONB DEFAULT '[]'::jsonb,
  p_admin2 JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_countries_rows INTEGER := 0;
  v_admin1_rows INTEGER := 0;
  v_admin2_rows INTEGER := 0;
BEGIN
  IF jsonb_typeof(p_countries) = 'array' AND jsonb_array_length(p_countries) > 0 THEN
    INSERT INTO public.countries (
      geoname_id,
      country_code,
      country_name,
      ascii_name,
      iso_alpha3,
      continent_code,
      population
    )
    SELECT
      (c->>'geoname_id')::BIGINT,
      'ID',
      TRIM(c->>'country_name'),
      NULLIF(TRIM(c->>'ascii_name'), ''),
      COALESCE(NULLIF(TRIM(c->>'iso_alpha3'), ''), 'IDN'),
      COALESCE(NULLIF(TRIM(c->>'continent_code'), ''), 'AS'),
      COALESCE(NULLIF(c->>'population', '')::BIGINT, 0)
    FROM jsonb_array_elements(p_countries) AS c
    WHERE UPPER(COALESCE(c->>'country_code', '')) = 'ID'
      AND COALESCE(c->>'geoname_id', '') ~ '^[0-9]+$'
      AND NULLIF(TRIM(c->>'country_name'), '') IS NOT NULL
    ON CONFLICT (geoname_id) DO UPDATE SET
      country_name = EXCLUDED.country_name,
      ascii_name = EXCLUDED.ascii_name,
      iso_alpha3 = COALESCE(EXCLUDED.iso_alpha3, public.countries.iso_alpha3),
      continent_code = COALESCE(EXCLUDED.continent_code, public.countries.continent_code),
      population = EXCLUDED.population;

    GET DIAGNOSTICS v_countries_rows = ROW_COUNT;
  END IF;

  IF jsonb_typeof(p_admin1) = 'array' AND jsonb_array_length(p_admin1) > 0 THEN
    INSERT INTO public.admin1 (
      geoname_id,
      full_code,
      country_code,
      admin1_code,
      admin1_name,
      ascii_name
    )
    SELECT
      (a1->>'geoname_id')::BIGINT,
      'ID.' || TRIM(a1->>'admin1_code'),
      'ID',
      TRIM(a1->>'admin1_code'),
      TRIM(a1->>'admin1_name'),
      NULLIF(TRIM(a1->>'ascii_name'), '')
    FROM jsonb_array_elements(p_admin1) AS a1
    WHERE UPPER(COALESCE(a1->>'country_code', '')) = 'ID'
      AND COALESCE(a1->>'geoname_id', '') ~ '^[0-9]+$'
      AND NULLIF(TRIM(a1->>'admin1_code'), '') IS NOT NULL
      AND NULLIF(TRIM(a1->>'admin1_name'), '') IS NOT NULL
    ON CONFLICT (geoname_id) DO UPDATE SET
      full_code = EXCLUDED.full_code,
      admin1_code = EXCLUDED.admin1_code,
      admin1_name = EXCLUDED.admin1_name,
      ascii_name = EXCLUDED.ascii_name;

    GET DIAGNOSTICS v_admin1_rows = ROW_COUNT;
  END IF;

  IF jsonb_typeof(p_admin2) = 'array' AND jsonb_array_length(p_admin2) > 0 THEN
    INSERT INTO public.admin2 (
      geoname_id,
      full_code,
      country_code,
      admin1_code,
      admin2_code,
      admin2_name,
      ascii_name,
      admin1_geoname_id
    )
    SELECT
      (a2->>'geoname_id')::BIGINT,
      'ID.' || TRIM(a2->>'admin1_code') || '.' || TRIM(a2->>'admin2_code'),
      'ID',
      TRIM(a2->>'admin1_code'),
      TRIM(a2->>'admin2_code'),
      TRIM(a2->>'admin2_name'),
      NULLIF(TRIM(a2->>'ascii_name'), ''),
      COALESCE(
        CASE
          WHEN COALESCE(a2->>'admin1_geoname_id', '') ~ '^[0-9]+$'
            THEN (a2->>'admin1_geoname_id')::BIGINT
          ELSE NULL
        END,
        a1_ref.geoname_id
      )
    FROM jsonb_array_elements(p_admin2) AS a2
    LEFT JOIN public.admin1 a1_ref
      ON a1_ref.country_code = 'ID'
     AND a1_ref.admin1_code = TRIM(a2->>'admin1_code')
    WHERE UPPER(COALESCE(a2->>'country_code', '')) = 'ID'
      AND COALESCE(a2->>'geoname_id', '') ~ '^[0-9]+$'
      AND NULLIF(TRIM(a2->>'admin1_code'), '') IS NOT NULL
      AND NULLIF(TRIM(a2->>'admin2_code'), '') IS NOT NULL
      AND NULLIF(TRIM(a2->>'admin2_name'), '') IS NOT NULL
    ON CONFLICT (geoname_id) DO UPDATE SET
      full_code = EXCLUDED.full_code,
      admin1_code = EXCLUDED.admin1_code,
      admin2_code = EXCLUDED.admin2_code,
      admin2_name = EXCLUDED.admin2_name,
      ascii_name = EXCLUDED.ascii_name,
      admin1_geoname_id = COALESCE(EXCLUDED.admin1_geoname_id, public.admin2.admin1_geoname_id);

    GET DIAGNOSTICS v_admin2_rows = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object(
    'countries_processed', v_countries_rows,
    'admin1_processed', v_admin1_rows,
    'admin2_processed', v_admin2_rows,
    'db_countries_id', (SELECT COUNT(*) FROM public.countries WHERE country_code = 'ID'),
    'db_admin1_id', (SELECT COUNT(*) FROM public.admin1 WHERE country_code = 'ID'),
    'db_admin2_id', (SELECT COUNT(*) FROM public.admin2 WHERE country_code = 'ID')
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.import_indonesia_geonames(JSONB, JSONB, JSONB) TO anon, authenticated;

-- 27. JIVLO TREASURE CHEST (PETI HADIAH STAR)
CREATE TABLE IF NOT EXISTS public.live_treasure_chests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('host', 'viewer_gift')),
  design_id TEXT NOT NULL DEFAULT 'aurora_crystal' CHECK (design_id IN ('aurora_crystal', 'royal_gold', 'nebula_violet')),
  budget_stars BIGINT NOT NULL CHECK (budget_stars >= 10),
  total_distributed_stars BIGINT NOT NULL DEFAULT 0 CHECK (total_distributed_stars >= 0),
  max_recipients INTEGER NOT NULL CHECK (max_recipients >= 1 AND max_recipients <= 100),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 1 AND 5),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'drawing', 'opened', 'cancelled')),
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at TIMESTAMPTZ NOT NULL,
  opened_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  participant_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  request_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.live_treasure_chest_winners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chest_id UUID NOT NULL REFERENCES public.live_treasure_chests(id) ON DELETE CASCADE,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stars_won BIGINT NOT NULL CHECK (stars_won > 0),
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chest_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.live_treasure_chest_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chest_id UUID NOT NULL REFERENCES public.live_treasure_chests(id) ON DELETE CASCADE,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  amount_stars BIGINT,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_live_treasure_chests_stream_status
  ON public.live_treasure_chests (stream_id, status, ends_at DESC);

CREATE INDEX IF NOT EXISTS idx_live_treasure_chest_winners_chest_rank
  ON public.live_treasure_chest_winners (chest_id, stars_won DESC, awarded_at ASC);

CREATE INDEX IF NOT EXISTS idx_live_treasure_chest_audits_chest
  ON public.live_treasure_chest_audits (chest_id, created_at DESC);

ALTER TABLE public.live_treasure_chests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_treasure_chest_winners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_treasure_chest_audits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Treasure chests public read" ON public.live_treasure_chests;
CREATE POLICY "Treasure chests public read"
  ON public.live_treasure_chests FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Treasure chest winners public read" ON public.live_treasure_chest_winners;
CREATE POLICY "Treasure chest winners public read"
  ON public.live_treasure_chest_winners FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Treasure chest audits creator or host read" ON public.live_treasure_chest_audits;
CREATE POLICY "Treasure chest audits creator or host read"
  ON public.live_treasure_chest_audits FOR SELECT
  USING (
    auth.uid() = actor_id
    OR EXISTS (
      SELECT 1 FROM public.live_treasure_chests c
      WHERE c.id = chest_id AND c.creator_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.live_streams s
      WHERE s.id = stream_id AND s.host_id = auth.uid()
    )
  );

-- 28. JIVLO ADMIN SMART WALLET RLS & RELATIONAL INTEGRITY (14 EXISTING TABLES)
-- Catatan: Non-destruktif; tidak membuat tabel duplikat, tidak mengganti nama tabel, dan tidak menghapus data.
ALTER TABLE IF EXISTS public.platform_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.platform_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.platform_wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.platform_bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.platform_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.live_gift_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.marketplace_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.mobility_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.advertising_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.admin_settings ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_platform_revenue_source ON public.platform_revenue (source_type, source_id);
CREATE INDEX IF NOT EXISTS idx_platform_revenue_wallet_created ON public.platform_revenue (wallet_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_platform_wallet_tx_wallet_created ON public.platform_wallet_transactions (wallet_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_platform_payouts_status_req ON public.platform_payouts (status, requested_at DESC);
CREATE INDEX IF NOT EXISTS idx_live_gift_revenue_rev ON public.live_gift_revenue (revenue_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_revenue_rev ON public.marketplace_revenue (revenue_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mobility_revenue_rev ON public.mobility_revenue (revenue_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_advertising_revenue_rev ON public.advertising_revenue (revenue_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_admin_created ON public.admin_activity_logs (admin_user_id, created_at DESC);

DROP POLICY IF EXISTS "Smart wallet platform_wallets admin only" ON public.platform_wallets;
CREATE POLICY "Smart wallet platform_wallets admin only"
  ON public.platform_wallets FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet platform_revenue admin only" ON public.platform_revenue;
CREATE POLICY "Smart wallet platform_revenue admin only"
  ON public.platform_revenue FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet platform_wallet_tx admin only" ON public.platform_wallet_transactions;
CREATE POLICY "Smart wallet platform_wallet_tx admin only"
  ON public.platform_wallet_transactions FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet platform_bank_accounts admin only" ON public.platform_bank_accounts;
CREATE POLICY "Smart wallet platform_bank_accounts admin only"
  ON public.platform_bank_accounts FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet platform_payouts admin only" ON public.platform_payouts;
CREATE POLICY "Smart wallet platform_payouts admin only"
  ON public.platform_payouts FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet live_gift_revenue admin only" ON public.live_gift_revenue;
CREATE POLICY "Smart wallet live_gift_revenue admin only"
  ON public.live_gift_revenue FOR SELECT
  USING (public.is_platform_admin() OR auth.uid() = host_user_id);

DROP POLICY IF EXISTS "Smart wallet marketplace_revenue admin only" ON public.marketplace_revenue;
CREATE POLICY "Smart wallet marketplace_revenue admin only"
  ON public.marketplace_revenue FOR SELECT
  USING (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet mobility_revenue admin only" ON public.mobility_revenue;
CREATE POLICY "Smart wallet mobility_revenue admin only"
  ON public.mobility_revenue FOR SELECT
  USING (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet advertising_revenue admin only" ON public.advertising_revenue;
CREATE POLICY "Smart wallet advertising_revenue admin only"
  ON public.advertising_revenue FOR SELECT
  USING (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet admin_users admin only" ON public.admin_users;
CREATE POLICY "Smart wallet admin_users admin only"
  ON public.admin_users FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet admin_activity_logs admin only" ON public.admin_activity_logs;
CREATE POLICY "Smart wallet admin_activity_logs admin only"
  ON public.admin_activity_logs FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Smart wallet admin_settings admin only" ON public.admin_settings;
CREATE POLICY "Smart wallet admin_settings admin only"
  ON public.admin_settings FOR ALL
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());





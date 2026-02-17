
-- ============================================
-- TinyHoney (티꿀모아) Database Schema
-- Prefix: th_ (to avoid conflicts with existing tables)
-- ============================================

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS th_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Deals (핫딜)
CREATE TABLE IF NOT EXISTS th_deals (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL CHECK (source IN ('PPOMPPU', 'RULIWEB', 'QUASARZONE', 'AMISAE', 'CLIEN', 'ARCALIVE', 'FMKOREA')),
  price INTEGER DEFAULT 0,
  original_price INTEGER,
  shipping_fee INTEGER DEFAULT 0,
  discount_rate INTEGER,
  category TEXT,
  shop_name TEXT,
  thumbnail_url TEXT,
  description TEXT,
  is_lowest BOOLEAN DEFAULT false,
  view_count INTEGER DEFAULT 0,
  posted_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_th_deals_source ON th_deals(source);
CREATE INDEX IF NOT EXISTS idx_th_deals_posted_at ON th_deals(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_th_deals_category ON th_deals(category);
CREATE INDEX IF NOT EXISTS idx_th_deals_is_lowest ON th_deals(is_lowest) WHERE is_lowest = true;

-- 3. Price Histories (가격 히스토리)
CREATE TABLE IF NOT EXISTS th_price_histories (
  id BIGSERIAL PRIMARY KEY,
  deal_id BIGINT NOT NULL REFERENCES th_deals(id) ON DELETE CASCADE,
  recorded_price INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_th_price_histories_deal ON th_price_histories(deal_id);

-- 4. Events (이벤트/경품)
CREATE TABLE IF NOT EXISTS th_events (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT,
  thumbnail_url TEXT,
  organizer TEXT,
  platform_type TEXT,
  entry_type TEXT,
  prize_tags TEXT,
  description TEXT,
  start_date DATE,
  end_date DATE,
  announcement_date DATE,
  winner_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_th_events_end_date ON th_events(end_date);

-- 5. Boards (게시판)
CREATE TABLE IF NOT EXISTS th_boards (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Posts (게시글)
CREATE TABLE IF NOT EXISTS th_posts (
  id BIGSERIAL PRIMARY KEY,
  board_id BIGINT NOT NULL REFERENCES th_boards(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_th_posts_board ON th_posts(board_id);
CREATE INDEX IF NOT EXISTS idx_th_posts_user ON th_posts(user_id);

-- 7. Comments (댓글)
CREATE TABLE IF NOT EXISTS th_comments (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES th_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_th_comments_post ON th_comments(post_id);

-- 8. Seed default boards
INSERT INTO th_boards (name, slug, description) VALUES
  ('아무거나 교환해요', 'exchange', '필요없는 물건을 교환하는 게시판'),
  ('중고장터', 'market', '중고 물품 사고파는 게시판'),
  ('당첨 자랑', 'winners', '이벤트 당첨 후기를 공유하는 게시판'),
  ('익명 게시판', 'anonymous', '자유롭게 이야기하는 익명 게시판'),
  ('미니 게임', 'minigame', '간단한 게임과 퀴즈 게시판')
ON CONFLICT (slug) DO NOTHING;
;

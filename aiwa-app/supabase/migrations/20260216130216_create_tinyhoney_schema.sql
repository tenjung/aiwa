
-- ============================================
-- TinyHoney Schema (tinyhoney)
-- Separated from public schema (daon-labs)
-- ============================================

CREATE SCHEMA IF NOT EXISTS tinyhoney;

-- 1. Profiles
CREATE TABLE tinyhoney.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Deals
CREATE TABLE tinyhoney.deals (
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

CREATE INDEX idx_deals_source ON tinyhoney.deals(source);
CREATE INDEX idx_deals_posted_at ON tinyhoney.deals(posted_at DESC);
CREATE INDEX idx_deals_category ON tinyhoney.deals(category);
CREATE INDEX idx_deals_is_lowest ON tinyhoney.deals(is_lowest) WHERE is_lowest = true;

-- 3. Price Histories
CREATE TABLE tinyhoney.price_histories (
  id BIGSERIAL PRIMARY KEY,
  deal_id BIGINT NOT NULL REFERENCES tinyhoney.deals(id) ON DELETE CASCADE,
  recorded_price INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_price_histories_deal ON tinyhoney.price_histories(deal_id);

-- 4. Events
CREATE TABLE tinyhoney.events (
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

CREATE INDEX idx_events_end_date ON tinyhoney.events(end_date);

-- 5. Boards
CREATE TABLE tinyhoney.boards (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Posts
CREATE TABLE tinyhoney.posts (
  id BIGSERIAL PRIMARY KEY,
  board_id BIGINT NOT NULL REFERENCES tinyhoney.boards(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_posts_board ON tinyhoney.posts(board_id);
CREATE INDEX idx_posts_user ON tinyhoney.posts(user_id);

-- 7. Comments
CREATE TABLE tinyhoney.comments (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES tinyhoney.posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_comments_post ON tinyhoney.comments(post_id);

-- 8. Seed boards
INSERT INTO tinyhoney.boards (name, slug, description) VALUES
  ('아무거나 교환해요', 'exchange', '필요없는 물건을 교환하는 게시판'),
  ('중고장터', 'market', '중고 물품 사고파는 게시판'),
  ('당첨 자랑', 'winners', '이벤트 당첨 후기를 공유하는 게시판'),
  ('익명 게시판', 'anonymous', '자유롭게 이야기하는 익명 게시판'),
  ('미니 게임', 'minigame', '간단한 게임과 퀴즈 게시판')
ON CONFLICT (slug) DO NOTHING;
;

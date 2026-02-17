-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT, -- '역사', '우주', '애니메이션' 등
  status TEXT CHECK (status IN ('DRAFT', 'PROCESSING', 'COMPLETED', 'FAILED')) DEFAULT 'DRAFT',
  mode TEXT CHECK (mode IN ('AUTO', 'MANUAL')) DEFAULT 'MANUAL',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- videos table
CREATE TABLE IF NOT EXISTS videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  video_type TEXT CHECK (video_type IN ('LONG', 'SHORT')),
  duration INT, -- 초 단위
  youtube_title TEXT,
  youtube_description TEXT,
  youtube_tags TEXT[],
  thumbnail_url TEXT,
  video_url TEXT,
  status TEXT DEFAULT 'PENDING',
  ai_params JSONB, -- AI 생성 파라미터 저장
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- scripts table
CREATE TABLE IF NOT EXISTS scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
  outline JSONB, -- 서론/본론/결론 구조
  full_text TEXT,
  scenes JSONB[], -- 장면별 텍스트 + 프롬프트
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- media_assets table
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
  asset_type TEXT CHECK (asset_type IN ('IMAGE', 'VIDEO_CLIP', 'AUDIO', 'THUMBNAIL')),
  url TEXT NOT NULL,
  prompt TEXT, -- 생성에 사용된 프롬프트
  scene_index INT, -- 장면 순서
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;

-- Basic RLS Rules (assuming users can only see their own projects)
CREATE POLICY "Users can view their own projects" ON projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own projects" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own projects" ON projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own projects" ON projects FOR DELETE USING (auth.uid() = user_id);

-- Videos, scripts, and media_assets should follow the project access
-- For simplicity, we can use a subquery or join-based RLS
CREATE POLICY "Users can view videos of their projects" ON videos FOR SELECT USING (EXISTS (SELECT 1 FROM projects WHERE id = videos.project_id AND user_id = auth.uid()));
CREATE POLICY "Users can manage videos of their projects" ON videos FOR ALL USING (EXISTS (SELECT 1 FROM projects WHERE id = videos.project_id AND user_id = auth.uid()));

CREATE POLICY "Users can view scripts of their videos" ON scripts FOR SELECT USING (EXISTS (SELECT 1 FROM videos JOIN projects ON videos.project_id = projects.id WHERE videos.id = scripts.video_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can manage scripts of their videos" ON scripts FOR ALL USING (EXISTS (SELECT 1 FROM videos JOIN projects ON videos.project_id = projects.id WHERE videos.id = scripts.video_id AND projects.user_id = auth.uid()));

CREATE POLICY "Users can manage media_assets of their videos" ON media_assets FOR ALL USING (EXISTS (SELECT 1 FROM videos JOIN projects ON videos.project_id = projects.id WHERE videos.id = media_assets.video_id AND projects.user_id = auth.uid()));

-- Indexes
CREATE INDEX IF NOT EXISTS idx_videos_status ON videos(status);
CREATE INDEX IF NOT EXISTS idx_videos_project ON videos(project_id);
CREATE INDEX IF NOT EXISTS idx_media_video ON media_assets(video_id);
CREATE INDEX IF NOT EXISTS idx_ai_params ON videos USING GIN (ai_params);
;

-- Create video_projects table
CREATE TABLE IF NOT EXISTS public.video_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    topic TEXT NOT NULL,
    target_audience TEXT, -- 1020, 3040, 4060, SENIOR
    status TEXT DEFAULT 'PLANNING', -- PLANNING, SCRIPTING, PRODUCING, RENDERING, COMPLETED
    tier_settings JSONB DEFAULT '{}'::jsonb, -- engine, tts, visual_engine 선호도 저장
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create video_scenes table
CREATE TABLE IF NOT EXISTS public.video_scenes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.video_projects(id) ON DELETE CASCADE,
    scene_number INTEGER NOT NULL,
    narration TEXT,
    visual_prompt TEXT,
    media_url TEXT,
    audio_url TEXT,
    duration INTEGER,
    status TEXT DEFAULT 'PENDING', -- PENDING, GENERATING, COMPLETED
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create user_credits table
CREATE TABLE IF NOT EXISTS public.user_credits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) UNIQUE,
    balance INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add Row Level Security (RLS)
ALTER TABLE public.video_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;

-- Policies
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can manage their own video projects') THEN
        CREATE POLICY "Users can manage their own video projects" ON public.video_projects
            FOR ALL USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can manage their own video scenes') THEN
        CREATE POLICY "Users can manage their own video scenes" ON public.video_scenes
            FOR ALL USING (
                EXISTS (
                    SELECT 1 FROM public.video_projects
                    WHERE id = project_id AND user_id = auth.uid()
                )
            );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can check their own credits') THEN
        CREATE POLICY "Users can check their own credits" ON public.user_credits
            FOR SELECT USING (auth.uid() = user_id);
    END IF;
END $$;
;

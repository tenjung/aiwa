-- Create tools table
CREATE TABLE IF NOT EXISTS tools (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  icon_name TEXT,
  color_class TEXT,
  status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMING_SOON')),
  tier TEXT DEFAULT 'FREE' CHECK (tier IN ('FREE', 'RESEARCHER', 'SENIOR', 'PRINCIPAL')),
  thumbnail_url TEXT,
  users_count INTEGER DEFAULT 0,
  prompt_template TEXT,
  input1_label TEXT,
  input1_placeholder TEXT,
  input2_label TEXT,
  input2_placeholder TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_tools_status ON tools(status);

-- Create index on tier for filtering
CREATE INDEX IF NOT EXISTS idx_tools_tier ON tools(tier);

-- Enable RLS
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Allow public read access" ON tools
  FOR SELECT USING (true);

-- Create policy for authenticated insert/update/delete
CREATE POLICY "Allow authenticated users to insert" ON tools
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update" ON tools
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete" ON tools
  FOR DELETE USING (auth.role() = 'authenticated');;

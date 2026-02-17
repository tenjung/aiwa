-- Create pricing_plans table
CREATE TABLE IF NOT EXISTS pricing_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price TEXT NOT NULL,
  price_label TEXT,
  period TEXT,
  description TEXT,
  features JSONB,
  not_included JSONB,
  cta_text TEXT,
  is_popular BOOLEAN DEFAULT FALSE,
  badge_color TEXT,
  border_color TEXT,
  button_style TEXT,
  card_style TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE pricing_plans ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Allow public read access" ON pricing_plans
  FOR SELECT USING (true);

-- Create policy for authenticated insert/update
CREATE POLICY "Allow authenticated users to insert" ON pricing_plans
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update" ON pricing_plans
  FOR UPDATE USING (auth.role() = 'authenticated');;

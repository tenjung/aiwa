-- Create requests table
CREATE TABLE IF NOT EXISTS requests (
  id BIGSERIAL PRIMARY KEY,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED')),
  title TEXT NOT NULL,
  preview TEXT NOT NULL,
  author TEXT NOT NULL,
  votes INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);

-- Create index on votes for sorting
CREATE INDEX IF NOT EXISTS idx_requests_votes ON requests(votes DESC);

-- Enable RLS
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Allow public read access" ON requests
  FOR SELECT USING (true);

-- Create policy for authenticated insert/update
CREATE POLICY "Allow authenticated users to insert" ON requests
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update" ON requests
  FOR UPDATE USING (auth.role() = 'authenticated');;

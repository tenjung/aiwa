
-- Enable RLS on all tinyhoney tables
ALTER TABLE tinyhoney.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tinyhoney.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tinyhoney.price_histories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tinyhoney.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE tinyhoney.boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE tinyhoney.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tinyhoney.comments ENABLE ROW LEVEL SECURITY;

-- Deals: public read, service_role write (crawler)
CREATE POLICY "deals_public_read" ON tinyhoney.deals FOR SELECT USING (true);
CREATE POLICY "deals_service_insert" ON tinyhoney.deals FOR INSERT WITH CHECK (true);
CREATE POLICY "deals_service_update" ON tinyhoney.deals FOR UPDATE USING (true);

-- Price Histories: public read
CREATE POLICY "price_histories_public_read" ON tinyhoney.price_histories FOR SELECT USING (true);
CREATE POLICY "price_histories_insert" ON tinyhoney.price_histories FOR INSERT WITH CHECK (true);

-- Events: public read
CREATE POLICY "events_public_read" ON tinyhoney.events FOR SELECT USING (true);
CREATE POLICY "events_service_insert" ON tinyhoney.events FOR INSERT WITH CHECK (true);

-- Boards: public read
CREATE POLICY "boards_public_read" ON tinyhoney.boards FOR SELECT USING (true);

-- Posts: public read, auth users write own
CREATE POLICY "posts_public_read" ON tinyhoney.posts FOR SELECT USING (true);
CREATE POLICY "posts_auth_insert" ON tinyhoney.posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "posts_auth_update" ON tinyhoney.posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "posts_auth_delete" ON tinyhoney.posts FOR DELETE USING (auth.uid() = user_id);

-- Comments: public read, auth users write own
CREATE POLICY "comments_public_read" ON tinyhoney.comments FOR SELECT USING (true);
CREATE POLICY "comments_auth_insert" ON tinyhoney.comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "comments_auth_delete" ON tinyhoney.comments FOR DELETE USING (auth.uid() = user_id);

-- Profiles: public read, own user update
CREATE POLICY "profiles_public_read" ON tinyhoney.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_self_insert" ON tinyhoney.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_self_update" ON tinyhoney.profiles FOR UPDATE USING (auth.uid() = id);

-- Grant usage on tinyhoney schema to anon and authenticated roles
GRANT USAGE ON SCHEMA tinyhoney TO anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA tinyhoney TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA tinyhoney TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA tinyhoney TO anon, authenticated;

-- Service role full access (for crawler API)
GRANT ALL ON SCHEMA tinyhoney TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA tinyhoney TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA tinyhoney TO service_role;
;

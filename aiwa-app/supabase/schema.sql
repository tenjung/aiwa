create extension if not exists "pgcrypto";
create schema if not exists aiwa;

grant usage on schema aiwa to anon, authenticated, service_role;

create table if not exists aiwa.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text,
  region text,
  housing_type text not null default 'all' check (housing_type in ('all', 'owner', 'non_owner')),
  children_count int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists aiwa.neighborhoods (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  district text not null,
  summary text not null,
  family_score int not null check (family_score between 0 and 100),
  created_at timestamptz not null default now()
);

create table if not exists aiwa.neighborhood_metrics (
  id uuid primary key default gen_random_uuid(),
  neighborhood_id uuid not null references aiwa.neighborhoods(id) on delete cascade,
  daycare_count int not null default 0,
  shuttle_lines int not null default 0,
  parks_count int not null default 0,
  has_kids_hospital boolean not null default false,
  stroller_walk_score int not null default 0 check (stroller_walk_score between 0 and 100),
  updated_at timestamptz not null default now(),
  unique (neighborhood_id)
);

create table if not exists aiwa.local_spots (
  id uuid primary key default gen_random_uuid(),
  neighborhood_id uuid not null references aiwa.neighborhoods(id) on delete cascade,
  category text not null check (category in ('academy', 'hospital', 'park', 'mart', 'kids', 'community')),
  name text not null,
  walk_minutes int,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists aiwa.community_posts (
  id uuid primary key default gen_random_uuid(),
  neighborhood_id uuid not null references aiwa.neighborhoods(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  title text not null,
  content text not null,
  likes_count int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists aiwa.saved_neighborhoods (
  user_id uuid not null references auth.users(id) on delete cascade,
  neighborhood_id uuid not null references aiwa.neighborhoods(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, neighborhood_id)
);

create table if not exists aiwa.push_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  expo_push_token text not null unique,
  platform text not null check (platform in ('ios', 'android')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select on aiwa.neighborhoods to anon, authenticated;
grant select on aiwa.neighborhood_metrics to anon, authenticated;
grant select on aiwa.local_spots to anon, authenticated;
grant select on aiwa.community_posts to anon, authenticated;

grant all on aiwa.profiles to authenticated;
grant all on aiwa.saved_neighborhoods to authenticated;
grant all on aiwa.push_devices to authenticated;

alter table aiwa.profiles enable row level security;
alter table aiwa.saved_neighborhoods enable row level security;
alter table aiwa.push_devices enable row level security;

drop policy if exists "profiles_read_own" on aiwa.profiles;
create policy "profiles_read_own" on aiwa.profiles
for select using (auth.uid() = id);

drop policy if exists "profiles_write_own" on aiwa.profiles;
create policy "profiles_write_own" on aiwa.profiles
for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "saved_read_own" on aiwa.saved_neighborhoods;
create policy "saved_read_own" on aiwa.saved_neighborhoods
for select using (auth.uid() = user_id);

drop policy if exists "saved_write_own" on aiwa.saved_neighborhoods;
create policy "saved_write_own" on aiwa.saved_neighborhoods
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "push_read_own" on aiwa.push_devices;
create policy "push_read_own" on aiwa.push_devices
for select using (auth.uid() = user_id);

drop policy if exists "push_write_own" on aiwa.push_devices;
create policy "push_write_own" on aiwa.push_devices
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists idx_aiwa_neighborhoods_slug on aiwa.neighborhoods(slug);
create index if not exists idx_aiwa_local_spots_neighborhood on aiwa.local_spots(neighborhood_id);
create index if not exists idx_aiwa_posts_neighborhood_created_at on aiwa.community_posts(neighborhood_id, created_at desc);

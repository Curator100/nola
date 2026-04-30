-- ============================================
-- PASTE THIS IN SUPABASE → SQL EDITOR → RUN
-- ============================================

-- 1. USERS TABLE
create table if not exists users (
  id uuid default gen_random_uuid() primary key,
  phone text unique not null,
  password text not null,
  location text check (location in ('A', 'B', 'C')),
  fcm_token text,
  created_at timestamptz default now()
);

-- 2. NOTIFICATIONS HISTORY TABLE
create table if not exists notifications (
  id uuid default gen_random_uuid() primary key,
  location text not null check (location in ('A', 'B', 'C')),
  title text not null,
  body text,
  created_at timestamptz default now()
);

-- 3. ROW LEVEL SECURITY
alter table users enable row level security;
alter table notifications enable row level security;

-- Allow reading users (for login check)
create policy "allow anon select users" on users
  for select using (true);

-- ✅ Allow creating new user accounts (for registration)
create policy "allow anon insert users" on users
  for insert with check (true);

-- Allow updating own user (for saving location & FCM token)
create policy "allow anon update users" on users
  for update using (true);

-- Allow reading notifications (for notification feed)
create policy "allow anon select notifications" on notifications
  for select using (true);

-- Allow inserting notifications (admin sends via anon key)
create policy "allow anon insert notifications" on notifications
  for insert with check (true);

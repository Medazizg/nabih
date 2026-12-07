-- ============================================================
-- نبيه (Nabih) — Supabase schema
-- Dashboard → SQL Editor → الصق هذا الملف كامل → Run
-- ============================================================

-- جدول اللاعبين: صفّ واحد لكل حساب (نفس id متاع auth.users)
create table if not exists public.players (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  name        text,
  coins       integer     not null default 0,
  unlocked    integer     not null default 1,
  stars_total integer     not null default 0,
  levels_done integer     not null default 0,
  progress    jsonb       not null default '{}'::jsonb,   -- كامل حالة اللعبة
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.players enable row level security;

-- كل لاعب يقرا ويكتب كان صفّو هو
drop policy if exists "players_select_own" on public.players;
create policy "players_select_own" on public.players
  for select using (auth.uid() = id);

drop policy if exists "players_insert_own" on public.players;
create policy "players_insert_own" on public.players
  for insert with check (auth.uid() = id);

drop policy if exists "players_update_own" on public.players;
create policy "players_update_own" on public.players
  for update using (auth.uid() = id) with check (auth.uid() = id);

create index if not exists players_stars_idx on public.players (stars_total desc);

-- ترتيب عام: الاسم والنتيجة برك (بلا إيمايل)
create or replace view public.leaderboard as
  select name, stars_total, levels_done
  from public.players
  where name is not null and levels_done > 0
  order by stars_total desc
  limit 100;

grant select on public.leaderboard to anon, authenticated;
comment on view public.leaderboard is 'عام عن قصد: اسم + نتيجة برك، بلا إيمايل ولا id.';

-- ============================================================
-- بعد ما تشغّل هذا:
-- 1) Authentication → Providers → Email: خلّي "Email OTP" مفعّل
--    (اللعبة تستعمل كود 6 أرقام، موش رابط).
-- 2) Project Settings → API: انسخ Project URL و anon key
--    وحطّهم في www/js/config.js
-- ============================================================

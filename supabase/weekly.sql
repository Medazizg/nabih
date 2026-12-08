-- ============================================================
-- نبيه — مسابقة أسبوعية وشهرية + ملك الأسبوع
-- Dashboard → SQL Editor → الصق هذا الملف كامل → Run
-- ============================================================

alter table public.players add column if not exists week_tag    text;
alter table public.players add column if not exists week_score  integer not null default 0;
alter table public.players add column if not exists month_tag   text;
alter table public.players add column if not exists month_score integer not null default 0;
alter table public.players add column if not exists avatar      text;          -- صورة/حرف
alter table public.players add column if not exists crowns      integer not null default 0;

create index if not exists players_week_idx  on public.players (week_tag, week_score desc);
create index if not exists players_month_idx on public.players (month_tag, month_score desc);

-- الأسبوع الجاري بتوقيت تونس (الأسبوع يبدا نهار الاثنين)
create or replace function public.cur_week() returns text language sql stable as $$
  select to_char((now() at time zone 'Africa/Tunis'), 'IYYY-"W"IW')
$$;
create or replace function public.cur_month() returns text language sql stable as $$
  select to_char((now() at time zone 'Africa/Tunis'), 'YYYY-MM')
$$;

-- ترتيب الأسبوع: اسم + نتيجة برك، بلا إيمايل ولا id
create or replace view public.rank_week as
  select name, avatar, week_score as score, levels_done, crowns
  from public.players
  where name is not null and week_tag = public.cur_week() and week_score > 0
  order by week_score desc
  limit 100;

create or replace view public.rank_month as
  select name, avatar, month_score as score, levels_done, crowns
  from public.players
  where name is not null and month_tag = public.cur_month() and month_score > 0
  order by month_score desc
  limit 100;

grant select on public.rank_week, public.rank_month to anon, authenticated;
grant execute on function public.cur_week, public.cur_month to anon, authenticated;

comment on view public.rank_week  is 'عام عن قصد: اسم + نتيجة برك.';
comment on view public.rank_month is 'عام عن قصد: اسم + نتيجة برك.';

-- ملك الأسبوع اللي فات (يتعرض في الصفحة الرئيسية)
create or replace view public.king_last_week as
  select name, avatar, week_score as score, week_tag
  from public.players
  where week_tag = to_char((now() at time zone 'Africa/Tunis') - interval '7 days', 'IYYY-"W"IW')
    and name is not null and week_score > 0
  order by week_score desc
  limit 1;

grant select on public.king_last_week to anon, authenticated;

-- Kodo cloud schema for Supabase (Postgres).
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again: every statement is idempotent.
--
-- What it creates
--   saves          one row per account: the whole Kodo save as JSON, with a revision number
--   league_scores  one row per account per week: weekly XP for the real leaderboard
--   save_push()    writes a save only if the caller has seen the latest revision
--   league_report() records the caller's weekly XP and returns their league board
--   delete_account() lets a signed-in learner erase their account and everything in it
--
-- Who can do what
--   A signed-in learner reads and writes only their own save (row level security).
--   Nobody reads league_scores directly; the board comes from league_report().
--   The backup job uses the service role key, which bypasses row level security.

create table if not exists public.saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  rev        bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint saves_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint saves_data_small check (octet_length(data::text) <= 400000)
);

create table if not exists public.league_scores (
  user_id    uuid not null references auth.users (id) on delete cascade,
  week       date not null,
  tier       smallint not null default 0,
  xp         integer not null default 0,
  name       text not null default 'Coder',
  outfit     text not null default 'none',
  updated_at timestamptz not null default now(),
  primary key (user_id, week),
  constraint league_tier_range check (tier between 0 and 9),
  constraint league_xp_range check (xp between 0 and 200000),
  constraint league_name_len check (char_length(name) between 1 and 20),
  constraint league_outfit_len check (char_length(outfit) between 1 and 20)
);

create index if not exists league_scores_board on public.league_scores (week, tier, xp desc);

alter table public.saves enable row level security;
alter table public.league_scores enable row level security;

drop policy if exists "own save: read" on public.saves;
create policy "own save: read" on public.saves
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "own save: insert" on public.saves;
create policy "own save: insert" on public.saves
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "own save: update" on public.saves;
create policy "own save: update" on public.saves
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own save: delete" on public.saves;
create policy "own save: delete" on public.saves
  for delete to authenticated using (auth.uid() = user_id);

-- league_scores has row level security switched on and no policies, so the only way in is league_report().
revoke all on public.league_scores from anon, authenticated;
revoke all on public.saves from anon;
grant select, insert, update, delete on public.saves to authenticated;
-- The backup and restore jobs use the service role. Granted here so it does not depend on the project's
-- "Grant API access to new tables automatically" setting.
grant select, insert, update, delete on public.saves, public.league_scores to service_role;

-- Writes the caller's save if p_base_rev is the revision they last saw.
-- Returns {"ok": true, "rev": n} or, when another device saved first, {"ok": false, "rev": n, "data": {...}}
-- so the app can merge and try again.
create or replace function public.save_push(p_data jsonb, p_base_rev bigint)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_rev bigint;
  v_data jsonb;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'save must be a JSON object' using errcode = '22023';
  end if;

  select s.rev, s.data into v_rev, v_data from public.saves s where s.user_id = v_uid for update;

  if not found then
    insert into public.saves (user_id, data, rev) values (v_uid, p_data, 1)
    on conflict (user_id) do nothing;
    if found then
      return jsonb_build_object('ok', true, 'rev', 1);
    end if;
    select s.rev, s.data into v_rev, v_data from public.saves s where s.user_id = v_uid;
    return jsonb_build_object('ok', false, 'rev', v_rev, 'data', v_data);
  end if;

  if v_rev <> coalesce(p_base_rev, 0) then
    return jsonb_build_object('ok', false, 'rev', v_rev, 'data', v_data);
  end if;

  update public.saves set data = p_data, rev = v_rev + 1, updated_at = now() where user_id = v_uid;
  return jsonb_build_object('ok', true, 'rev', v_rev + 1);
end;
$$;

-- Records the caller's XP for one league week and returns the board for their tier that week.
-- XP only ever goes up inside a week, and it is capped by how fast a real learner can earn it:
-- 400 XP to start, plus 60 XP for every minute since the last report. That stops a casual cheat
-- from posting a huge number; it does not make the board tamper-proof.
create or replace function public.league_report(p_week date, p_tier integer, p_xp integer, p_name text, p_outfit text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_today date := (now() at time zone 'utc')::date;
  v_tier smallint := greatest(0, least(9, coalesce(p_tier, 0)));
  v_name text := left(nullif(btrim(coalesce(p_name, '')), ''), 20);
  v_outfit text := left(nullif(btrim(coalesce(p_outfit, '')), ''), 20);
  v_old integer;
  v_at timestamptz;
  v_cap integer;
  v_xp integer;
  v_rows jsonb;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  -- Weeks start on Monday in the learner's own time zone, so allow a day either side of the server's date.
  if p_week is null or extract(isodow from p_week) <> 1 or p_week > v_today + 1 or p_week < v_today - 8 then
    raise exception 'not a current league week' using errcode = '22023';
  end if;
  v_name := coalesce(v_name, 'Coder');
  v_outfit := coalesce(v_outfit, 'none');

  select l.xp, l.updated_at into v_old, v_at
  from public.league_scores l where l.user_id = v_uid and l.week = p_week for update;

  if not found then
    v_cap := 400 + 60 * greatest(0, floor(extract(epoch from (v_now - p_week::timestamptz)) / 60))::integer;
    v_xp := greatest(0, least(coalesce(p_xp, 0), v_cap, 200000));
    insert into public.league_scores (user_id, week, tier, xp, name, outfit, updated_at)
    values (v_uid, p_week, v_tier, v_xp, v_name, v_outfit, v_now)
    on conflict (user_id, week) do nothing;
  else
    v_cap := v_old + 400 + 60 * greatest(0, floor(extract(epoch from (v_now - v_at)) / 60))::integer;
    v_xp := greatest(v_old, least(coalesce(p_xp, 0), v_cap, 200000));
    update public.league_scores
    set xp = v_xp, tier = v_tier, name = v_name, outfit = v_outfit,
        updated_at = case when v_xp > v_old then v_now else updated_at end
    where user_id = v_uid and week = p_week;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('name', b.name, 'xp', b.xp, 'outfit', b.outfit, 'me', b.user_id = v_uid)
                            order by b.xp desc, b.updated_at asc), '[]'::jsonb)
  into v_rows
  from (
    select l.user_id, l.name, l.xp, l.outfit, l.updated_at
    from public.league_scores l
    where l.week = p_week and l.tier = v_tier
    order by l.xp desc, l.updated_at asc
    limit 50
  ) b;

  return jsonb_build_object('week', p_week, 'tier', v_tier, 'xp', v_xp, 'rows', v_rows);
end;
$$;

-- Erases the caller's account. Their save and league rows go with it (on delete cascade).
create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.save_push(jsonb, bigint) from public, anon;
revoke all on function public.league_report(date, integer, integer, text, text) from public, anon;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.save_push(jsonb, bigint) to authenticated;
grant execute on function public.league_report(date, integer, integer, text, text) to authenticated;
grant execute on function public.delete_account() to authenticated;

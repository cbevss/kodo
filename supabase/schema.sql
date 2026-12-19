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
--   friends       public profiles, friend requests, friend streaks and gem gifts (second half of this file)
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

-- =====================================================================================================
-- Friends: public profiles, friend requests, friend streaks and gem gifts.
--
--   profiles     one row per learner who chose a username: what friends are allowed to see
--   activity     the days a learner finished a lesson (last ten days only), used for friend streaks
--   friendships  one row per pair of learners, pending or accepted, with the pair's shared streak
--   gifts        gems sent from one friend to another, waiting to be collected
--
-- Nobody reads or writes these tables directly. Everything goes through the functions below, which
-- only ever act for the signed-in caller and never return an account id.
-- =====================================================================================================

create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  handle     text not null,
  name       text not null default 'Coder',
  outfit     text not null default 'none',
  streak     integer not null default 0,
  streak_day date,
  xp         integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_handle_shape check (handle ~ '^[a-z0-9_]{3,20}$'),
  constraint profiles_name_len check (char_length(name) between 1 and 20),
  constraint profiles_outfit_len check (char_length(outfit) between 1 and 20),
  constraint profiles_streak_range check (streak between 0 and 100000),
  constraint profiles_xp_range check (xp between 0 and 100000000)
);
create unique index if not exists profiles_handle on public.profiles (handle);

create table if not exists public.activity (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null,
  primary key (user_id, day)
);

create table if not exists public.friendships (
  user_a       uuid not null references auth.users (id) on delete cascade,
  user_b       uuid not null references auth.users (id) on delete cascade,
  requested_by uuid not null,
  accepted     boolean not null default false,
  streak       integer not null default 0,
  streak_day   date,
  created_at   timestamptz not null default now(),
  primary key (user_a, user_b),
  constraint friendships_ordered check (user_a < user_b),
  constraint friendships_requester check (requested_by = user_a or requested_by = user_b)
);
create index if not exists friendships_b on public.friendships (user_b);

create table if not exists public.gifts (
  id         bigint generated always as identity primary key,
  from_user  uuid not null references auth.users (id) on delete cascade,
  to_user    uuid not null references auth.users (id) on delete cascade,
  gems       integer not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  constraint gifts_gems_range check (gems between 5 and 100),
  constraint gifts_not_self check (from_user <> to_user)
);
create index if not exists gifts_waiting on public.gifts (to_user) where claimed_at is null;
create index if not exists gifts_sent on public.gifts (from_user, created_at);

alter table public.profiles enable row level security;
alter table public.activity enable row level security;
alter table public.friendships enable row level security;
alter table public.gifts enable row level security;
revoke all on public.profiles, public.activity, public.friendships, public.gifts from anon, authenticated;
grant select, insert, update, delete on public.profiles, public.activity, public.friendships, public.gifts to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Creates or renames the caller's public profile. Returns {"ok": true, "handle": "..."} or
-- {"ok": false, "error": "taken"} when someone else has that username.
-- What a profile shows friends: the languages being learned (with percent done) and how many badges are held.
alter table public.profiles add column if not exists courses jsonb not null default '[]'::jsonb;
alter table public.profiles add column if not exists badges integer not null default 0;
-- Badges pinned to the top of a profile (ids, six at most), badges only the owner of Kodo can hand out,
-- and whether people who are not friends may look the profile up.
alter table public.profiles add column if not exists pins jsonb not null default '[]'::jsonb;
alter table public.profiles add column if not exists special jsonb not null default '[]'::jsonb;
alter table public.profiles add column if not exists is_public boolean not null default true;

create or replace function public.profile_share(p_courses jsonb, p_badges integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_courses jsonb;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  -- rebuild the list from scratch so nothing but short ids and whole percentages is stored
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'p', x.p)), '[]'::jsonb) into v_courses
  from (
    select left(e ->> 'id', 20) as id,
           greatest(0, least(100, case when (e ->> 'p') ~ '^[0-9]{1,3}$' then (e ->> 'p')::integer else 0 end)) as p
    from jsonb_array_elements(case when jsonb_typeof(p_courses) = 'array' then p_courses else '[]'::jsonb end) e
    where jsonb_typeof(e) = 'object' and (e ->> 'id') ~ '^[a-z0-9]{1,20}$'
    limit 40
  ) x;
  update public.profiles set courses = v_courses, badges = greatest(0, least(coalesce(p_badges, 0), 10000)), updated_at = now()
  where user_id = v_uid;
  return jsonb_build_object('ok', found);
end;
$$;

create or replace function public.profile_set(p_handle text, p_name text, p_outfit text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_handle text := lower(btrim(coalesce(p_handle, '')));
  v_name text := coalesce(left(nullif(btrim(coalesce(p_name, '')), ''), 20), 'Coder');
  v_outfit text := coalesce(left(nullif(btrim(coalesce(p_outfit, '')), ''), 20), 'none');
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if v_handle !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'A username is 3 to 20 letters, numbers or underscores.' using errcode = '22023';
  end if;
  begin
    insert into public.profiles (user_id, handle, name, outfit) values (v_uid, v_handle, v_name, v_outfit)
    on conflict (user_id) do update set handle = excluded.handle, name = excluded.name, outfit = excluded.outfit, updated_at = now();
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'taken');
  end;
  return jsonb_build_object('ok', true, 'handle', v_handle);
end;
$$;

-- Asks the learner with that username to be friends. If they already asked the caller, this accepts.
-- Returns {"state": "requested"} or {"state": "friends"}.
create or replace function public.friend_request(p_handle text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_other uuid;
  v_a uuid;
  v_b uuid;
  v_by uuid;
  v_acc boolean;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if not exists (select 1 from public.profiles p where p.user_id = v_uid) then
    raise exception 'Choose a username first.' using errcode = '22023';
  end if;
  select p.user_id into v_other from public.profiles p where p.handle = lower(btrim(coalesce(p_handle, '')));
  if v_other is null then
    raise exception 'No learner has that username.' using errcode = '22023';
  end if;
  if v_other = v_uid then
    raise exception 'That is your own username.' using errcode = '22023';
  end if;
  v_a := least(v_uid, v_other); v_b := greatest(v_uid, v_other);

  select f.requested_by, f.accepted into v_by, v_acc from public.friendships f where f.user_a = v_a and f.user_b = v_b for update;
  if found then
    if not v_acc and v_by = v_other then
      update public.friendships set accepted = true where user_a = v_a and user_b = v_b;
      return jsonb_build_object('state', 'friends');
    end if;
    return jsonb_build_object('state', case when v_acc then 'friends' else 'requested' end);
  end if;

  if (select count(*) from public.friendships f where f.user_a = v_uid or f.user_b = v_uid) >= 100 then
    raise exception 'You have reached the limit of 100 friends and requests.' using errcode = '22023';
  end if;
  insert into public.friendships (user_a, user_b, requested_by) values (v_a, v_b, v_uid)
  on conflict (user_a, user_b) do nothing;
  return jsonb_build_object('state', 'requested');
end;
$$;

-- Accepts or declines a request that the learner with that username sent to the caller.
create or replace function public.friend_respond(p_handle text, p_accept boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_other uuid;
  v_n integer;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  select p.user_id into v_other from public.profiles p where p.handle = lower(btrim(coalesce(p_handle, '')));
  if v_other is null then
    raise exception 'No learner has that username.' using errcode = '22023';
  end if;
  if coalesce(p_accept, false) then
    update public.friendships set accepted = true
    where user_a = least(v_uid, v_other) and user_b = greatest(v_uid, v_other) and requested_by = v_other and not accepted;
  else
    delete from public.friendships
    where user_a = least(v_uid, v_other) and user_b = greatest(v_uid, v_other) and requested_by = v_other and not accepted;
  end if;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    raise exception 'That request is no longer there.' using errcode = '22023';
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- Removes a friend, or withdraws a request the caller sent.
create or replace function public.friend_remove(p_handle text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_other uuid;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  select p.user_id into v_other from public.profiles p where p.handle = lower(btrim(coalesce(p_handle, '')));
  if v_other is not null and v_other <> v_uid then
    delete from public.friendships where user_a = least(v_uid, v_other) and user_b = greatest(v_uid, v_other);
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- Sends gems to a friend: 5 to 100 gems a gift, five gifts in any 24 hours. The app takes the gems
-- from the sender; the friend collects them the next time their app syncs.
create or replace function public.gift_send(p_handle text, p_gems integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_other uuid;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if p_gems is null or p_gems < 5 or p_gems > 100 then
    raise exception 'A gift is between 5 and 100 gems.' using errcode = '22023';
  end if;
  select p.user_id into v_other from public.profiles p where p.handle = lower(btrim(coalesce(p_handle, '')));
  if v_other is null or v_other = v_uid or not exists (
    select 1 from public.friendships f
    where f.user_a = least(v_uid, v_other) and f.user_b = greatest(v_uid, v_other) and f.accepted) then
    raise exception 'You can only send gifts to friends.' using errcode = '22023';
  end if;
  -- one sender at a time, so two quick clicks cannot both slip under the daily limit
  perform 1 from public.profiles p where p.user_id = v_uid for update;
  if (select count(*) from public.gifts g where g.from_user = v_uid and g.created_at > now() - interval '24 hours') >= 5 then
    raise exception 'You can send five gifts a day. Try again tomorrow.' using errcode = '22023';
  end if;
  insert into public.gifts (from_user, to_user, gems) values (v_uid, v_other, p_gems);
  return jsonb_build_object('ok', true, 'gems', p_gems);
end;
$$;

-- One call that keeps the caller's social state current and returns all of it:
--   updates the caller's public profile (name, outfit, streak, XP)
--   records today as active when p_active is true, and moves friend streaks on
--   hands over any gifts that are waiting (each gift is handed over exactly once)
--   returns the profile, friends, requests in both directions and the gifts just collected
-- p_day is the learner's own calendar day, so it may be a day either side of the server's date.
create or replace function public.social_sync(p_day date, p_active boolean, p_streak integer, p_xp integer, p_name text, p_outfit text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_name text := coalesce(left(nullif(btrim(coalesce(p_name, '')), ''), 20), 'Coder');
  v_outfit text := coalesce(left(nullif(btrim(coalesce(p_outfit, '')), ''), 20), 'none');
  v_profile jsonb;
  v_friends jsonb;
  v_in jsonb;
  v_out jsonb;
  v_gifts jsonb;
  v_left integer;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if p_day is null or p_day > v_today + 1 or p_day < v_today - 1 then
    raise exception 'not a current day' using errcode = '22023';
  end if;

  update public.profiles
  set name = v_name, outfit = v_outfit,
      streak = greatest(0, least(coalesce(p_streak, 0), 100000)),
      streak_day = case when coalesce(p_active, false) then p_day else streak_day end,
      xp = greatest(0, least(coalesce(p_xp, 0), 100000000)),
      updated_at = now()
  where user_id = v_uid;
  if not found then
    return jsonb_build_object('profile', null);
  end if;

  if coalesce(p_active, false) then
    insert into public.activity (user_id, day) values (v_uid, p_day) on conflict do nothing;
    delete from public.activity where user_id = v_uid and day < p_day - 10;
    -- a friend streak moves on the first time both friends have been active on the same day
    update public.friendships f
    set streak = case when f.streak_day = p_day - 1 then f.streak + 1 else 1 end, streak_day = p_day
    where f.accepted and (f.user_a = v_uid or f.user_b = v_uid) and f.streak_day is distinct from p_day
      and exists (select 1 from public.activity a
                  where a.user_id = case when f.user_a = v_uid then f.user_b else f.user_a end and a.day = p_day);
  end if;

  with got as (
    update public.gifts g set claimed_at = now() where g.to_user = v_uid and g.claimed_at is null
    returning g.from_user, g.gems, g.created_at
  )
  select coalesce(jsonb_agg(jsonb_build_object('handle', p.handle, 'name', p.name, 'gems', got.gems) order by got.created_at), '[]'::jsonb)
  into v_gifts
  from got join public.profiles p on p.user_id = got.from_user;

  select jsonb_build_object('handle', p.handle, 'name', p.name, 'pins', p.pins, 'special', p.special, 'public', p.is_public) into v_profile from public.profiles p where p.user_id = v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
           'handle', p.handle, 'name', p.name, 'outfit', p.outfit, 'xp', p.xp, 'courses', p.courses, 'badges', p.badges, 'pins', p.pins, 'special', p.special,
           'streak', case when p.streak_day >= p_day - 1 then p.streak else 0 end,
           'today', exists (select 1 from public.activity a where a.user_id = p.user_id and a.day = p_day),
           'together', case when f.streak_day >= p_day - 1 then f.streak else 0 end,
           'together_today', f.streak_day is not distinct from p_day) order by p.name, p.handle), '[]'::jsonb)
  into v_friends
  from public.friendships f
  join public.profiles p on p.user_id = case when f.user_a = v_uid then f.user_b else f.user_a end
  where f.accepted and (f.user_a = v_uid or f.user_b = v_uid);

  select coalesce(jsonb_agg(jsonb_build_object('handle', p.handle, 'name', p.name, 'outfit', p.outfit) order by f.created_at), '[]'::jsonb)
  into v_in
  from public.friendships f
  join public.profiles p on p.user_id = f.requested_by
  where not f.accepted and (f.user_a = v_uid or f.user_b = v_uid) and f.requested_by <> v_uid;

  select coalesce(jsonb_agg(jsonb_build_object('handle', p.handle, 'name', p.name, 'outfit', p.outfit) order by f.created_at), '[]'::jsonb)
  into v_out
  from public.friendships f
  join public.profiles p on p.user_id = case when f.user_a = v_uid then f.user_b else f.user_a end
  where not f.accepted and f.requested_by = v_uid;

  select greatest(0, 5 - count(*))::integer into v_left
  from public.gifts g where g.from_user = v_uid and g.created_at > now() - interval '24 hours';

  return jsonb_build_object('profile', v_profile, 'friends', v_friends, 'requests', v_in, 'sent', v_out,
                            'gifts', v_gifts, 'gifts_left', v_left);
end;
$$;

revoke all on function public.profile_set(text, text, text) from public, anon;
revoke all on function public.profile_share(jsonb, integer) from public, anon;
revoke all on function public.friend_request(text) from public, anon;
revoke all on function public.friend_respond(text, boolean) from public, anon;
revoke all on function public.friend_remove(text) from public, anon;
revoke all on function public.gift_send(text, integer) from public, anon;
revoke all on function public.social_sync(date, boolean, integer, integer, text, text) from public, anon;
grant execute on function public.profile_set(text, text, text) to authenticated;
grant execute on function public.profile_share(jsonb, integer) to authenticated;
grant execute on function public.friend_request(text) to authenticated;
grant execute on function public.friend_respond(text, boolean) to authenticated;
grant execute on function public.friend_remove(text) to authenticated;
grant execute on function public.gift_send(text, integer) to authenticated;
grant execute on function public.social_sync(date, boolean, integer, integer, text, text) to authenticated;


-- =====================================================================================================
-- Usernames at sign-up, signing in with a username, public profiles, pinned and special badges.
-- =====================================================================================================

create extension if not exists pgcrypto with schema extensions;

-- Is this username free? Usernames are public, so anyone may ask.
create or replace function public.handle_free(p_handle text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select lower(btrim(coalesce(p_handle, ''))) ~ '^[a-z0-9_]{3,20}$'
     and not exists (select 1 from public.profiles p where p.handle = lower(btrim(coalesce(p_handle, ''))));
$$;

-- Wrong guesses at a username's password, so the function below can stop after five in fifteen minutes.
create table if not exists public.login_tries (
  handle text not null,
  at     timestamptz not null default now()
);
create index if not exists login_tries_handle on public.login_tries (handle, at);
alter table public.login_tries enable row level security;
revoke all on public.login_tries from anon, authenticated;
grant select, insert, update, delete on public.login_tries to service_role;

-- Signing in with a username. Supabase signs people in by email, so the app first asks this function
-- which email belongs to the username. It answers only when the password is right, so it never tells
-- a stranger anyone's email address, and it stops answering for a username after five wrong passwords
-- in fifteen minutes. Returns {"ok": true, "email": "..."}, {"ok": false} or {"ok": false, "locked": true}.
create or replace function public.login_email(p_handle text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_handle text := lower(btrim(coalesce(p_handle, '')));
  v_email text;
  v_hash text;
  v_tries integer;
begin
  if v_handle !~ '^[a-z0-9_]{3,20}$' or p_password is null or char_length(p_password) < 8 or char_length(p_password) > 72 then
    return jsonb_build_object('ok', false);
  end if;
  delete from public.login_tries t where t.at < now() - interval '1 day';
  select count(*) into v_tries from public.login_tries t where t.handle = v_handle and t.at > now() - interval '15 minutes';
  if v_tries >= 5 then
    return jsonb_build_object('ok', false, 'locked', true);
  end if;
  select u.email, u.encrypted_password into v_email, v_hash
  from public.profiles p join auth.users u on u.id = p.user_id
  where p.handle = v_handle;
  if v_hash is not null and v_hash <> '' and extensions.crypt(p_password, v_hash) = v_hash then
    return jsonb_build_object('ok', true, 'email', v_email);
  end if;
  insert into public.login_tries (handle) values (v_handle);
  return jsonb_build_object('ok', false);
end;
$$;

-- Keeps a list of badge ids clean: short ids only, no repeats, at most p_max of them.
create or replace function public.badge_ids(p_list jsonb, p_max integer)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(x.id order by x.n), '[]'::jsonb)
  from (
    select y.id, min(y.n) as n
    from (
      select e.v #>> '{}' as id, e.n
      from jsonb_array_elements(case when jsonb_typeof(p_list) = 'array' then p_list else '[]'::jsonb end) with ordinality as e(v, n)
      where jsonb_typeof(e.v) = 'string' and (e.v #>> '{}') ~ '^[a-z0-9_:-]{1,40}$'
    ) y
    group by y.id
    order by min(y.n)
    limit greatest(0, least(coalesce(p_max, 0), 50))
  ) x;
$$;

-- What a profile shows: languages, badge count, pinned badges, and whether strangers may look it up.
-- A pin whose id starts with "s:" is a special badge and is kept only if the owner of Kodo granted it.
create or replace function public.profile_share(p_courses jsonb, p_badges integer, p_pins jsonb, p_public boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_special jsonb;
  v_pins jsonb;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  perform public.profile_share(p_courses, p_badges);
  select p.special into v_special from public.profiles p where p.user_id = v_uid;
  if not found then
    return jsonb_build_object('ok', false);
  end if;
  select coalesce(jsonb_agg(z.v order by z.n), '[]'::jsonb) into v_pins
  from (
    select e.v, e.n
    from jsonb_array_elements(public.badge_ids(p_pins, 50)) with ordinality as e(v, n)
    where (e.v #>> '{}') not like 's:%' or v_special @> jsonb_build_array(substr(e.v #>> '{}', 3))
    order by e.n
    limit 6
  ) z;
  update public.profiles set pins = v_pins, is_public = coalesce(p_public, true), updated_at = now() where user_id = v_uid;
  return jsonb_build_object('ok', true, 'pins', v_pins);
end;
$$;

-- Anyone may look up a profile by username, signed in or not. A learner who switched their profile to
-- private is shown only to themself and to friends. Never returns an account id or an email address.
create or replace function public.profile_view(p_handle text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_handle text := lower(btrim(coalesce(p_handle, '')));
  v_today date := (now() at time zone 'utc')::date;
  p public.profiles%rowtype;
  v_friend boolean := false;
  v_pending boolean := false;
begin
  select * into p from public.profiles x where x.handle = v_handle;
  if not found then
    return null;
  end if;
  if v_uid is not null and v_uid <> p.user_id then
    select f.accepted, not f.accepted into v_friend, v_pending
    from public.friendships f
    where f.user_a = least(v_uid, p.user_id) and f.user_b = greatest(v_uid, p.user_id);
  end if;
  if not p.is_public and not coalesce(v_friend, false) and v_uid is distinct from p.user_id then
    return jsonb_build_object('handle', p.handle, 'private', true);
  end if;
  return jsonb_build_object(
    'handle', p.handle, 'name', p.name, 'outfit', p.outfit, 'xp', p.xp, 'courses', p.courses, 'badges', p.badges,
    'pins', p.pins, 'special', p.special, 'joined', to_char(p.created_at, 'YYYY-MM'),
    'streak', case when p.streak_day >= v_today - 1 then p.streak else 0 end,
    'me', v_uid is not distinct from p.user_id, 'friend', coalesce(v_friend, false), 'pending', coalesce(v_pending, false));
end;
$$;

-- Special badges are handed out by the owner of Kodo, from the SQL Editor only:
--   select public.badge_grant('their_username', 'founder');
--   select public.badge_revoke('their_username', 'founder');
-- The app cannot call these, so nobody can give themself one.
create or replace function public.badge_grant(p_handle text, p_badge text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_badge text := lower(btrim(coalesce(p_badge, '')));
  v_out jsonb;
begin
  if v_badge !~ '^[a-z0-9_-]{1,30}$' then
    raise exception 'A badge id is 1 to 30 letters, numbers, dashes or underscores.' using errcode = '22023';
  end if;
  update public.profiles set special = case when special @> jsonb_build_array(v_badge) then special else special || jsonb_build_array(v_badge) end, updated_at = now()
  where handle = lower(btrim(coalesce(p_handle, ''))) returning special into v_out;
  if v_out is null then
    raise exception 'No profile has that username.' using errcode = '22023';
  end if;
  return v_out;
end;
$$;

create or replace function public.badge_revoke(p_handle text, p_badge text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_badge text := lower(btrim(coalesce(p_badge, '')));
  v_out jsonb;
begin
  update public.profiles
  set special = coalesce((select jsonb_agg(e) from jsonb_array_elements(special) e where e #>> '{}' <> v_badge), '[]'::jsonb),
      pins = coalesce((select jsonb_agg(e) from jsonb_array_elements(pins) e where e #>> '{}' <> 's:' || v_badge), '[]'::jsonb),
      updated_at = now()
  where handle = lower(btrim(coalesce(p_handle, ''))) returning special into v_out;
  if v_out is null then
    raise exception 'No profile has that username.' using errcode = '22023';
  end if;
  return v_out;
end;
$$;

revoke all on function public.handle_free(text) from public;
revoke all on function public.login_email(text, text) from public;
revoke all on function public.profile_view(text) from public;
revoke all on function public.badge_ids(jsonb, integer) from public, anon, authenticated;
revoke all on function public.profile_share(jsonb, integer, jsonb, boolean) from public, anon;
revoke all on function public.badge_grant(text, text) from public, anon, authenticated;
revoke all on function public.badge_revoke(text, text) from public, anon, authenticated;
grant execute on function public.handle_free(text) to anon, authenticated;
grant execute on function public.login_email(text, text) to anon, authenticated;
grant execute on function public.profile_view(text) to anon, authenticated;
grant execute on function public.profile_share(jsonb, integer, jsonb, boolean) to authenticated;
grant execute on function public.badge_grant(text, text) to service_role;
grant execute on function public.badge_revoke(text, text) to service_role;

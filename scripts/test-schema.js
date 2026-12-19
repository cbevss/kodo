'use strict';
/* Runs supabase/schema.sql in an in-process Postgres (PGlite) with a stand-in for Supabase's auth schema,
   then checks the security rules and the three functions. Part of: npm test */
const fs = require('fs');
const path = require('path');

const A = '11111111-1111-1111-1111-111111111111';
const B = '22222222-2222-2222-2222-222222222222';
const SETUP = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create schema extensions;
  grant usage on schema extensions to anon, authenticated, service_role;
  create table auth.users (id uuid primary key, email text, encrypted_password text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  insert into auth.users (id, email) values ('${A}', 'a@example.test'), ('${B}', 'b@example.test');
`;

(async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { pgcrypto } = await import('@electric-sql/pglite/contrib/pgcrypto');
  const db = new PGlite({ extensions: { pgcrypto } });
  const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');
  let pass = 0; const fails = [];
  const check = (name, cond, extra) => { if (cond) pass++; else fails.push(name + (extra === undefined ? '' : ' :: ' + JSON.stringify(extra))); };

  await db.exec(SETUP);
  await db.exec(sql);
  await db.exec(sql); /* running it twice must not fail */
  check('schema runs twice', true);

  const as = async (role, uid, fn) => {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid || '']);
    await db.exec('set role ' + role);
    try { return await fn(); } finally { await db.exec('reset role'); }
  };
  const one = async (text, params) => (await db.query(text, params)).rows[0];
  const fails_ = async (fn) => { try { await fn(); return false; } catch (e) { return true; } };

  /* ---- save_push ---- */
  let r = await as('authenticated', A, () => one('select public.save_push($1::jsonb, $2) as r', [JSON.stringify({ v: 1, xp: 10 }), 0]));
  check('first push creates revision 1', r.r.ok === true && r.r.rev === 1, r.r);
  r = await as('authenticated', A, () => one('select public.save_push($1::jsonb, $2) as r', [JSON.stringify({ v: 1, xp: 20 }), 1]));
  check('push with the right base revision moves to 2', r.r.ok === true && r.r.rev === 2, r.r);
  r = await as('authenticated', A, () => one('select public.save_push($1::jsonb, $2) as r', [JSON.stringify({ v: 1, xp: 5 }), 1]));
  check('stale push is refused and returns the newer save', r.r.ok === false && r.r.rev === 2 && r.r.data.xp === 20, r.r);
  r = await as('authenticated', A, () => one('select public.save_push($1::jsonb, $2) as r', [JSON.stringify({ v: 1, xp: 1 }), 0]));
  check('push with base 0 onto an existing save is refused', r.r.ok === false && r.r.data.xp === 20, r.r);
  check('push without sign-in fails', await fails_(() => as('authenticated', '', () => db.query('select public.save_push($1::jsonb, 0)', ['{}']))));
  check('push of a non-object fails', await fails_(() => as('authenticated', A, () => db.query("select public.save_push('[1]'::jsonb, 2)"))));
  check('anon cannot call save_push', await fails_(() => as('anon', '', () => db.query("select public.save_push('{}'::jsonb, 0)"))));
  check('oversized save is refused', await fails_(() => as('authenticated', B, () => db.query('select public.save_push($1::jsonb, 0)', [JSON.stringify({ pad: 'x'.repeat(450000) })]))));

  /* ---- row level security on saves ---- */
  await as('authenticated', B, () => db.query('select public.save_push($1::jsonb, 0)', [JSON.stringify({ v: 1, xp: 99 })]));
  let rows = (await as('authenticated', A, () => db.query('select user_id, data from public.saves'))).rows;
  check('a learner sees only their own save', rows.length === 1 && rows[0].user_id === A && rows[0].data.xp === 20, rows);
  let n = (await as('authenticated', A, () => db.query("update public.saves set data = '{\"hacked\":1}'::jsonb where user_id = $1", [B]))).affectedRows;
  check('a learner cannot overwrite another save', n === 0, n);
  check('a learner cannot insert a save for someone else', await fails_(() => as('authenticated', A, () => db.query("insert into public.saves (user_id, data) values ($1, '{}'::jsonb) on conflict do nothing", [B]))) ||
    (await db.query('select data from public.saves where user_id = $1', [B])).rows[0].data.xp === 99);
  check('anon cannot read saves', await fails_(() => as('anon', '', () => db.query('select * from public.saves'))));
  rows = (await as('service_role', '', () => db.query('select user_id from public.saves order by user_id'))).rows;
  check('the service role (backups) reads every save', rows.length === 2, rows);

  /* ---- league_report ---- */
  const monday = (await one("select (date_trunc('week', (now() at time zone 'utc'))::date)::text as d")).d;
  const report = (uid, week, tier, xp, name) => as('authenticated', uid, () => one('select public.league_report($1::date, $2, $3, $4, $5) as r', [week, tier, xp, name, 'cap']));
  r = await report(A, monday, 2, 120, 'Ada');
  check('first report stores the XP', r.r.xp === 120 && r.r.tier === 2 && r.r.rows.length === 1 && r.r.rows[0].me === true, r.r);
  r = await report(A, monday, 2, 90, 'Ada');
  check('XP never goes down inside a week', r.r.xp === 120, r.r);
  r = await report(A, monday, 2, 100000, 'Ada');
  check('a huge jump is capped', r.r.xp > 120 && r.r.xp <= 120 + 400 + 60, r.r);
  const capped = r.r.xp;
  r = await report(B, monday, 2, 50, '  Bo  ');
  check('rivals in the same tier share a board, best first', r.r.rows.length === 2 && r.r.rows[0].name === 'Ada' && r.r.rows[0].xp === capped && r.r.rows[1].me === true && r.r.rows[1].name === 'Bo', r.r);
  check('the board never exposes account ids', !JSON.stringify(r.r).includes(A));
  r = await report(B, monday, 5, 50, 'Bo');
  check('another tier is another board', r.r.rows.length === 1 && r.r.tier === 5, r.r);
  r = await report(B, monday, 99, 50, '');
  check('tier and name are cleaned', r.r.tier === 9 && r.r.rows.some((x) => x.me && x.name === 'Coder'), r.r);
  check('a week that is not a Monday is refused', await fails_(async () => report(A, (await one("select ($1::date + 1)::text as d", [monday])).d, 0, 1, 'Ada')));
  check('an old week is refused', await fails_(async () => report(A, (await one("select ($1::date - 21)::text as d", [monday])).d, 0, 1, 'Ada')));
  check('a future week is refused', await fails_(async () => report(A, (await one("select ($1::date + 14)::text as d", [monday])).d, 0, 1, 'Ada')));
  check('report without sign-in fails', await fails_(() => as('authenticated', '', () => db.query('select public.league_report($1::date, 0, 1, $2, $3)', [monday, 'x', 'none']))));
  check('learners cannot read league_scores directly', await fails_(() => as('authenticated', A, () => db.query('select * from public.league_scores'))));
  check('learners cannot write league_scores directly', await fails_(() => as('authenticated', A, () => db.query('update public.league_scores set xp = 99999'))));
  rows = (await as('service_role', '', () => db.query('select user_id from public.league_scores'))).rows;
  check('the service role (backups) reads league_scores', rows.length === 2, rows);

  /* ---- friends ---- */
  const C3 = '33333333-3333-3333-3333-333333333333';
  await db.query("insert into auth.users (id, email) values ($1, 'c@example.test')", [C3]);
  const rpc = (uid, text, params) => as('authenticated', uid, async () => (await one('select ' + text + ' as r', params)).r);
  const today = (await one("select ((now() at time zone 'utc')::date)::text as d")).d;
  const yday = (await one("select ((now() at time zone 'utc')::date - 1)::text as d")).d;
  const sync = (uid, day, active, streak) => rpc(uid, 'public.social_sync($1::date, $2, $3, $4, $5, $6)', [day, active, streak, 500, 'N' + uid.slice(0, 1), 'cap']);

  r = await sync(A, today, false, 3);
  check('social sync without a profile returns none', r.profile === null, r);
  r = await rpc(A, 'public.profile_set($1, $2, $3)', ['  Ada_1 ', 'Ada', 'cap']);
  check('a profile is created with a tidy username', r.ok === true && r.handle === 'ada_1', r);
  r = await rpc(B, 'public.profile_set($1, $2, $3)', ['ADA_1', 'Bo', 'none']);
  check('a taken username is refused', r.ok === false && r.error === 'taken', r);
  check('a bad username is refused', await fails_(() => rpc(B, 'public.profile_set($1, $2, $3)', ['a b', 'Bo', 'none'])));
  await rpc(B, 'public.profile_set($1, $2, $3)', ['bob', 'Bo', 'none']);
  await rpc(C3, 'public.profile_set($1, $2, $3)', ['cyd', 'Cy', 'none']);
  r = await rpc(A, 'public.profile_set($1, $2, $3)', ['ada', 'Ada', 'cap']);
  check('a learner can rename their profile', r.ok === true && r.handle === 'ada', r);

  check('a request to an unknown username fails', await fails_(() => rpc(A, 'public.friend_request($1)', ['nobody'])));
  check('a request to yourself fails', await fails_(() => rpc(A, 'public.friend_request($1)', ['ada'])));
  r = await rpc(A, 'public.friend_request($1)', ['Bob']);
  check('a friend request is recorded', r.state === 'requested', r);
  r = await rpc(A, 'public.friend_request($1)', ['bob']);
  check('asking twice changes nothing', r.state === 'requested', r);
  r = await sync(B, today, false, 0);
  check('the other learner sees the request', r.requests.length === 1 && r.requests[0].handle === 'ada' && r.friends.length === 0 && r.sent.length === 0, r);
  r = await sync(A, today, false, 3);
  check('the sender sees it as sent', r.sent.length === 1 && r.sent[0].handle === 'bob' && r.requests.length === 0, r);
  check('the sender cannot accept their own request', await fails_(() => rpc(A, 'public.friend_respond($1, true)', ['bob'])));
  check('gifts need an accepted friendship', await fails_(() => rpc(A, 'public.gift_send($1, 10)', ['bob'])));
  r = await rpc(B, 'public.friend_respond($1, true)', ['ada']);
  check('the request is accepted', r.ok === true, r);
  r = await rpc(C3, 'public.friend_request($1)', ['ada']);
  r = await rpc(A, 'public.friend_request($1)', ['cyd']);
  check('asking someone who already asked you makes you friends', r.state === 'friends', r);
  await rpc(C3, 'public.friend_request($1)', ['bob']);
  r = await rpc(B, 'public.friend_respond($1, false)', ['cyd']);
  r = await sync(B, today, false, 0);
  check('a declined request disappears', r.requests.length === 0 && r.friends.length === 1 && r.friends[0].handle === 'ada', r);

  /* friend streaks */
  await db.query("update public.friendships set streak = 4, streak_day = $1::date where user_a = least($2::uuid, $3::uuid) and user_b = greatest($2::uuid, $3::uuid)", [yday, A, B]);
  r = await sync(A, today, true, 5);
  let fb = r.friends.find((x) => x.handle === 'bob');
  check('one active friend does not move the friend streak', fb.together === 4 && fb.together_today === false && fb.today === false, fb);
  r = await sync(B, today, true, 2);
  fb = r.friends.find((x) => x.handle === 'ada');
  check('both active on one day extends the friend streak', fb.together === 5 && fb.together_today === true && fb.today === true && fb.streak === 5, fb);
  r = await sync(B, today, true, 2);
  check('syncing again the same day does not count twice', r.friends.find((x) => x.handle === 'ada').together === 5, r.friends);
  r = await sync(A, today, true, 5);
  check('a friend who did nothing has no shared streak', r.friends.find((x) => x.handle === 'cyd').together === 0, r.friends);
  await db.query("update public.friendships set streak = 9, streak_day = $1::date - 3 where user_a = least($2::uuid, $3::uuid) and user_b = greatest($2::uuid, $3::uuid)", [today, A, C3]);
  r = await sync(A, today, true, 5);
  check('a friend streak with a missed day reads zero', r.friends.find((x) => x.handle === 'cyd').together === 0, r.friends);
  r = await sync(C3, today, true, 1);
  check('and starts again at one', r.friends.find((x) => x.handle === 'ada').together === 1, r.friends);
  await db.query("update public.profiles set streak = 30, streak_day = $1::date - 4 where user_id = $2", [today, C3]);
  r = await sync(A, today, false, 5);
  check('a stale personal streak is shown as zero', r.friends.find((x) => x.handle === 'cyd').streak === 0, r.friends);
  check('a day far from today is refused', await fails_(async () => sync(A, (await one("select ($1::date - 5)::text as d", [today])).d, true, 1)));

  /* gifts */
  check('a gift below the minimum is refused', await fails_(() => rpc(A, 'public.gift_send($1, 1)', ['bob'])));
  check('a gift above the maximum is refused', await fails_(() => rpc(A, 'public.gift_send($1, 101)', ['bob'])));
  r = await rpc(A, 'public.gift_send($1, 25)', ['bob']);
  check('a gift to a friend is sent', r.ok === true && r.gems === 25, r);
  r = await sync(A, today, true, 5);
  check('the sender has four gifts left today', r.gifts_left === 4 && r.gifts.length === 0, r);
  r = await sync(B, today, true, 2);
  check('the friend collects the gift', r.gifts.length === 1 && r.gifts[0].gems === 25 && r.gifts[0].handle === 'ada', r.gifts);
  r = await sync(B, today, true, 2);
  check('a gift is collected only once', r.gifts.length === 0, r.gifts);
  for (let i = 0; i < 4; i++) await rpc(A, 'public.gift_send($1, 5)', ['bob']);
  check('the sixth gift in a day is refused', await fails_(() => rpc(A, 'public.gift_send($1, 5)', ['bob'])));
  check('social answers never expose account ids', ![A, B, C3].some((id) => JSON.stringify(r).includes(id)));

  /* access */
  for (const t of ['profiles', 'activity', 'friendships', 'gifts']) {
    check('learners cannot read ' + t + ' directly', await fails_(() => as('authenticated', A, () => db.query('select * from public.' + t))));
    check('anon cannot read ' + t, await fails_(() => as('anon', '', () => db.query('select * from public.' + t))));
  }
  check('learners cannot write gifts directly', await fails_(() => as('authenticated', A, () => db.query('insert into public.gifts (from_user, to_user, gems) values ($1, $2, 100)', [B, A]))));
  check('anon cannot call social_sync', await fails_(() => as('anon', '', () => db.query('select public.social_sync($1::date, true, 1, 1, $2, $3)', [today, 'x', 'none']))));
  check('anon cannot call gift_send', await fails_(() => as('anon', '', () => db.query('select public.gift_send($1, 10)', ['bob']))));
  check('social sync without sign-in fails', await fails_(() => as('authenticated', '', () => db.query('select public.social_sync($1::date, true, 1, 1, $2, $3)', [today, 'x', 'none']))));
  rows = (await as('service_role', '', () => db.query('select handle from public.profiles'))).rows;
  check('the service role (backups) reads profiles', rows.length === 3, rows);
  r = await rpc(B, 'public.profile_share($1::jsonb, $2)', [JSON.stringify([{ id: 'csharp', p: 40 }, { id: 'go', p: 250 }, { id: 'DROP TABLE', p: 1 }, 'junk', { id: 'python', p: 'x', extra: 'secret' }]), 7]);
  r = await rpc(A, 'public.social_sync($1::date, false, 1, 1, $2, $3)', [today, 'Ada', 'cap']);
  const shared = (r.friends || []).find((f) => f.handle === 'bob') || {};
  check('a friend sees the languages and badge count a learner shares', shared.badges === 7 && (shared.courses || []).map((c) => Object.keys(c).sort().join() + c.id + c.p).join(' ') === 'id,pcsharp40 id,pgo100 id,ppython0', shared);
  check('anon cannot call profile_share', await fails_(() => as('anon', '', () => db.query('select public.profile_share($1::jsonb, 1)', ['[]']))));
  r = await rpc(A, 'public.friend_remove($1)', ['cyd']);
  r = await sync(A, today, false, 5);
  check('a removed friend is gone for both', r.friends.length === 1 && (await sync(C3, today, false, 1)).friends.length === 0, r.friends);

  /* ---- usernames, signing in with one, public profiles, pins and special badges ---- */
  const anon = async (text, params) => as('anon', '', async () => (await one('select ' + text + ' as r', params)).r);
  check('a taken username is not free', (await anon('public.handle_free($1)', ['Ada'])) === false);
  check('an unused username is free', (await anon('public.handle_free($1)', ['new_name'])) === true);
  check('a badly shaped username is not free', (await anon('public.handle_free($1)', ['a b'])) === false);

  await db.query("update auth.users set encrypted_password = extensions.crypt('correct-horse', extensions.gen_salt('bf', 4)) where id = $1", [A]);
  r = await anon('public.login_email($1, $2)', ['ADA', 'correct-horse']);
  check('the right password for a username gives its email', r.ok === true && r.email === 'a@example.test', r);
  r = await anon('public.login_email($1, $2)', ['ada', 'wrong-password']);
  check('a wrong password gives nothing', r.ok === false && r.email === undefined && !r.locked, r);
  r = await anon('public.login_email($1, $2)', ['nobody_here', 'correct-horse']);
  check('an unknown username gives nothing', r.ok === false && r.email === undefined, r);
  r = await anon('public.login_email($1, $2)', ['bob', 'correct-horse']);
  check('an account with no password set gives nothing', r.ok === false && r.email === undefined, r);
  for (let i = 0; i < 4; i++) await anon('public.login_email($1, $2)', ['ada', 'wrong-password']);
  r = await anon('public.login_email($1, $2)', ['ada', 'correct-horse']);
  check('five wrong passwords lock the username, even for the right one', r.ok === false && r.locked === true && r.email === undefined, r);
  await db.query("update public.login_tries set at = now() - interval '16 minutes' where handle = 'ada'");
  r = await anon('public.login_email($1, $2)', ['ada', 'correct-horse']);
  check('the lock lifts after fifteen minutes', r.ok === true, r);
  check('nobody reads the login tries', await fails_(() => as('anon', '', () => db.query('select * from public.login_tries'))) && await fails_(() => as('authenticated', A, () => db.query('select * from public.login_tries'))));

  check('a learner cannot grant themself a badge', await fails_(() => rpc(A, 'public.badge_grant($1, $2)', ['ada', 'founder'])));
  check('anon cannot grant a badge', await fails_(() => anon('public.badge_grant($1, $2)', ['ada', 'founder'])));
  r = (await one("select public.badge_grant('Ada', 'founder') as r")).r;
  await one("select public.badge_grant('ada', 'founder') as r");
  r = (await one("select special from public.profiles where handle = 'ada'")).special;
  check('the owner grants a badge once', JSON.stringify(r) === '["founder"]', r);

  r = await rpc(A, 'public.profile_share($1::jsonb, $2, $3::jsonb, $4)', [JSON.stringify([{ id: 'go', p: 12 }]), 9, JSON.stringify(['first', 's:founder', 's:team', 'first', 'BAD ID', 42, 'a', 'b', 'c', 'd', 'e']), true]);
  check('pins are cleaned: no repeats, no junk, six at most, special ones only if granted', JSON.stringify(r.pins) === '["first","s:founder","a","b","c","d"]', r);
  check('anon cannot share a profile', await fails_(() => anon('public.profile_share($1::jsonb, 1, $2::jsonb, true)', ['[]', '[]'])));
  r = await anon('public.profile_view($1)', ['@nobody']);
  check('looking up an unknown username gives nothing', r === null, r);
  r = await anon('public.profile_view($1)', ['ADA']);
  check('anyone can look up a public profile', r.handle === 'ada' && r.name && r.badges === 9 && r.pins.length === 6 && r.special[0] === 'founder' && r.courses[0].id === 'go' && r.me === false && r.friend === false && /^\d{4}-\d{2}$/.test(r.joined), r);
  check('a public profile never carries an account id or email', ![A, B, C3, 'example.test'].some((x) => JSON.stringify(r).includes(x)));
  r = await rpc(A, 'public.profile_view($1)', ['ada']);
  check('a learner sees their own profile as theirs', r.me === true, r);
  r = await rpc(B, 'public.profile_view($1)', ['ada']);
  check('a friend is marked as a friend', r.friend === true && r.me === false, r);
  await rpc(A, 'public.profile_share($1::jsonb, $2, $3::jsonb, $4)', ['[]', 9, '["first"]', false]);
  r = await anon('public.profile_view($1)', ['ada']);
  check('a private profile shows a stranger nothing', r.private === true && r.name === undefined && r.pins === undefined, r);
  r = await rpc(C3, 'public.profile_view($1)', ['ada']);
  check('nor a signed-in learner who is not a friend', r.private === true && r.name === undefined, r);
  check('but friends and the owner still see it', (await rpc(B, 'public.profile_view($1)', ['ada'])).name !== undefined && (await rpc(A, 'public.profile_view($1)', ['ada'])).me === true);
  r = await rpc(A, 'public.social_sync($1::date, false, 1, 1, $2, $3)', [today, 'Ada', 'cap']);
  check('a learner gets their own pins, special badges and privacy back', JSON.stringify(r.profile.pins) === '["first"]' && r.profile.special[0] === 'founder' && r.profile.public === false, r.profile);
  r = await rpc(B, 'public.social_sync($1::date, false, 1, 1, $2, $3)', [today, 'Bo', 'none']);
  check('friends see each other\'s pins and special badges', JSON.stringify(r.friends[0].pins) === '["first"]' && r.friends[0].special[0] === 'founder', r.friends);
  await rpc(A, 'public.profile_share($1::jsonb, $2, $3::jsonb, $4)', ['[]', 9, '["s:founder"]', true]);
  await one("select public.badge_revoke('ada', 'founder') as r");
  r = (await one("select special, pins from public.profiles where handle = 'ada'"));
  check('revoking a badge also unpins it', JSON.stringify(r.special) === '[]' && JSON.stringify(r.pins) === '[]', r);

  /* ---- delete_account ---- */
  await as('authenticated', B, () => db.query('select public.delete_account()'));
  r = await one('select (select count(*) from auth.users)::int as u, (select count(*) from public.saves)::int as s, (select count(*) from public.league_scores)::int as l, (select count(*) from public.profiles)::int as p, (select count(*) from public.friendships)::int as f, (select count(*) from public.gifts)::int as g');
  check('deleting an account removes its save and scores, and nothing else', r.u === 2 && r.s === 1 && r.l === 1, r);
  check('and its profile, friendships and gifts', r.p === 2 && r.f === 0 && r.g === 0, r);
  check('anon cannot delete accounts', await fails_(() => as('anon', '', () => db.query('select public.delete_account()'))));

  await db.close();
  if (fails.length) { console.error('SCHEMA FAILED (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('OK: schema, ' + pass + ' checks passed');
})().catch((e) => { console.error('SCHEMA TEST CRASHED: ' + (e && e.stack || e)); process.exit(1); });

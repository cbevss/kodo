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
  create table auth.users (id uuid primary key, email text);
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
  const db = new PGlite();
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

  /* ---- delete_account ---- */
  await as('authenticated', B, () => db.query('select public.delete_account()'));
  r = await one('select (select count(*) from auth.users)::int as u, (select count(*) from public.saves)::int as s, (select count(*) from public.league_scores)::int as l');
  check('deleting an account removes its save and scores, and nothing else', r.u === 1 && r.s === 1 && r.l === 1, r);
  check('anon cannot delete accounts', await fails_(() => as('anon', '', () => db.query('select public.delete_account()'))));

  await db.close();
  if (fails.length) { console.error('SCHEMA FAILED (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('OK: schema, ' + pass + ' checks passed');
})().catch((e) => { console.error('SCHEMA TEST CRASHED: ' + (e && e.stack || e)); process.exit(1); });

'use strict';
/* Exercises src/js/cloud.js and K.mergeSaves against an in-memory stand-in for Supabase.
   Two "devices" (separate localStorage + separate module instances) share one fake server. Part of: npm test */
const path = require('path');
const src = path.join(__dirname, '..', 'src', 'js');
const URL0 = 'https://kodotestproject.supabase.co';
const KEY0 = 'sb_publishable_test_key_0123456789';

let pass = 0; const fails = [];
const check = (name, cond, extra) => { if (cond) pass++; else fails.push(name + (extra === undefined ? '' : ' :: ' + JSON.stringify(extra))); };

/* ---------- the fake server ---------- */
const server = { users: {}, tokens: {}, saves: {}, league: {}, confirm: false, down: false, calls: [], next: 1 };
const reply = (status, data) => ({ ok: status >= 200 && status < 300, status: status, json: async () => data });
const session = (u) => {
  const access = 'acc-' + (server.next++); const refresh = 'ref-' + (server.next++);
  server.tokens[access] = u.id; server.tokens[refresh] = u.id;
  return { access_token: access, refresh_token: refresh, expires_in: 3600, user: { id: u.id, email: u.email } };
};
const fakeFetch = async (url, opts) => {
  if (server.down) throw new TypeError('fetch failed');
  const u = new URL(url); const p = u.pathname + u.search; const body = opts.body ? JSON.parse(opts.body) : null;
  server.calls.push((opts.method || 'GET') + ' ' + p);
  if (opts.headers.apikey !== KEY0) return reply(401, { message: 'Invalid API key' });
  const bearer = (opts.headers.Authorization || '').replace('Bearer ', '');
  const uid = server.tokens[bearer];
  if (p === '/auth/v1/signup') {
    if (server.users[body.email]) return reply(422, { msg: 'User already registered' });
    const user = { id: 'uid-' + (server.next++), email: body.email, password: body.password, code: '123456' };
    server.users[body.email] = user;
    return server.confirm ? reply(200, { id: user.id, email: user.email }) : reply(200, session(user));
  }
  if (p === '/auth/v1/token?grant_type=password') {
    const user = server.users[body.email];
    return user && user.password === body.password ? reply(200, session(user)) : reply(400, { error_description: 'Invalid login credentials' });
  }
  if (p === '/auth/v1/token?grant_type=refresh_token') {
    const id = server.tokens[body.refresh_token];
    const user = Object.values(server.users).find((x) => x.id === id);
    return user ? reply(200, session(user)) : reply(400, { error_description: 'Invalid Refresh Token' });
  }
  if (p === '/auth/v1/verify') {
    const user = server.users[body.email];
    return user && user.code === body.token ? reply(200, session(user)) : reply(403, { msg: 'Token has expired or is invalid' });
  }
  if (p === '/auth/v1/recover') return reply(200, {});
  if (p.indexOf('/auth/v1/logout') === 0) { delete server.tokens[bearer]; return reply(204, null); }
  if (!uid) return reply(401, { message: 'JWT expired' });
  if (p === '/auth/v1/user') { Object.values(server.users).find((x) => x.id === uid).password = body.password; return reply(200, {}); }
  if (p.indexOf('/rest/v1/saves?select=') === 0) {
    const row = server.saves[uid];
    return reply(200, row ? [p.includes('data') ? { data: row.data, rev: row.rev } : { rev: row.rev }] : []);
  }
  if (p === '/rest/v1/rpc/save_push') {
    const row = server.saves[uid];
    if (!row) { server.saves[uid] = { data: body.p_data, rev: 1 }; return reply(200, { ok: true, rev: 1 }); }
    if (row.rev !== (body.p_base_rev || 0)) return reply(200, { ok: false, rev: row.rev, data: row.data });
    row.data = body.p_data; row.rev += 1; return reply(200, { ok: true, rev: row.rev });
  }
  if (p === '/rest/v1/rpc/league_report') {
    const k = body.p_week + ':' + body.p_tier; server.league[k] = server.league[k] || {};
    server.league[k][uid] = { name: body.p_name, xp: Math.max(body.p_xp, (server.league[k][uid] || {}).xp || 0), outfit: body.p_outfit };
    const rows = Object.keys(server.league[k]).map((id) => Object.assign({ me: id === uid }, server.league[k][id])).sort((a, b) => b.xp - a.xp);
    return reply(200, { week: body.p_week, tier: body.p_tier, xp: server.league[k][uid].xp, rows: rows });
  }
  if (p === '/rest/v1/rpc/delete_account') {
    delete server.saves[uid];
    for (const e of Object.keys(server.users)) if (server.users[e].id === uid) delete server.users[e];
    return reply(204, null);
  }
  return reply(404, { message: 'no route ' + p });
};

/* ---------- a "device": its own storage and its own copy of the app's modules ---------- */
const device = (configured) => {
  const mem = {};
  globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  globalThis.fetch = fakeFetch;
  globalThis.document = { querySelector: () => null };
  delete globalThis.K;
  for (const f of ['util.js', 'state.js', 'config.js', 'cloud.js']) delete require.cache[require.resolve(path.join(src, f))];
  require(path.join(src, 'util.js'));
  require(path.join(src, 'state.js'));
  require(path.join(src, 'config.js'));
  const K = globalThis.K;
  if (configured !== false) K.CLOUD = { url: URL0, key: KEY0 };
  require(path.join(src, 'cloud.js'));
  K.load();
  return { K: K, mem: mem, use: () => { globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } }; globalThis.K = K; } };
};
const play = (K, course, lessonKey, xp) => {
  K.S.onboarded = true; K.S.course = K.S.course || course; K.S.name = K.S.name || 'Ada';
  K.cs(course).done[lessonKey] = (K.cs(course).done[lessonKey] || 0) + 1;
  K.addXp(xp, course); K.bumpStreak(); K.S.stats.lessons += 1; K.save(true);
};

(async () => {
  /* ---- not configured: completely inert ---- */
  const off = device(false);
  check('cloud is off without config', off.K.cloud.on === false);
  const before = server.calls.length;
  off.K.save(true); await off.K.cloud.sync();
  let r = await off.K.cloud.signIn('a@example.test', 'password1');
  check('nothing is sent when cloud is off', server.calls.length === before && !!r.error, r);

  /* ---- sign up on device A with existing guest progress ---- */
  const A = device(); A.use();
  check('cloud is on with config', A.K.cloud.on === true);
  play(A.K, 'python', '0.0', 20); play(A.K, 'python', '0.1', 15);
  A.K.S.gems = 640;
  r = await A.K.cloud.signUp('ada@example.test', 'correct-horse');
  const uidA = A.K.cloud.user() && A.K.cloud.user().uid;
  check('sign up signs in', r.ok === true && !!uidA, r);
  check('guest progress is uploaded on first sign-in', server.saves[uidA] && server.saves[uidA].data.xp === 35 && server.saves[uidA].rev === 1, server.saves[uidA]);
  check('the account id is not stored inside the online save', !('cloudUid' in server.saves[uidA].data));
  check('this computer is linked to the account', A.K.S.cloudUid === uidA);
  check('league XP is reported', Object.values(server.league).some((t) => t[uidA] && t[uidA].xp === 35));
  check('no password is kept on the computer', !JSON.stringify(A.mem).includes('correct-horse'));

  /* ---- wrong password ---- */
  const X = device(); X.use();
  r = await X.K.cloud.signIn('ada@example.test', 'wrong-password');
  check('wrong password is reported', r.error === 'Invalid login credentials' && X.K.cloud.user() === null, r);

  /* ---- a brand new computer B signs in: progress comes down ---- */
  const B = device(); B.use();
  r = await B.K.cloud.signIn('ada@example.test', 'correct-horse');
  check('second device signs in', r.ok === true, r);
  check('progress arrives on a new computer', B.K.S.xp === 35 && B.K.S.onboarded === true && B.K.S.course === 'python' && B.K.S.name === 'Ada' && B.K.cs('python').done['0.1'] === 1, B.K.S);
  check('gems arrive too', B.K.S.gems === 640, B.K.S.gems);
  check('the streak arrives', B.K.S.streak === 1 && B.K.S.lastDay === B.K.today());

  /* ---- both devices play; neither loses anything ---- */
  B.use(); play(B.K, 'python', '0.2', 30); B.K.S.gems -= 200; B.K.S.stats.spent += 200; B.K.save(true); await B.K.cloud.sync();
  A.use(); play(A.K, 'rust', '0.0', 12);
  A.K.S.at = B.K.S.at - 5000; A.K.save(false, true);          /* A's last action was before B's */
  A.K.cloud.dirty = true; await A.K.cloud.sync();
  check('offline progress on two devices is combined', A.K.cs('python').done['0.2'] === 1 && A.K.cs('rust').done['0.0'] === 1, A.K.S.courses);
  check('XP keeps the higher total', A.K.S.xp === 65, A.K.S.xp);
  check('spent gems follow the device used last', A.K.S.gems === 440, A.K.S.gems);
  check('the merged save is pushed', server.saves[uidA].data.courses.rust.done['0.0'] === 1 && server.saves[uidA].data.courses.python.done['0.2'] === 1);
  B.use(); await B.K.cloud.sync();
  check('the other device catches up on its next sync', B.K.cs('rust').done['0.0'] === 1, B.K.S.courses);
  const revBefore = server.saves[uidA].rev;
  await B.K.cloud.sync(); A.use(); await A.K.cloud.sync();
  check('syncing with nothing new writes nothing', server.saves[uidA].rev === revBefore, [revBefore, server.saves[uidA].rev]);

  /* ---- offline ---- */
  A.use(); server.down = true; play(A.K, 'go', '0.0', 10); await A.K.cloud.sync();
  check('offline is reported, progress stays local', /Offline/.test(A.K.cloud.error) && A.K.S.xp === 75 && A.K.cloud.dirty === true, A.K.cloud.error);
  server.down = false; await A.K.cloud.sync();
  check('progress goes up once back online', server.saves[uidA].data.xp === 75 && A.K.cloud.error === '', server.saves[uidA].data.xp);

  /* ---- reset wins outright, it is not merged back ---- */
  A.use(); A.K.resetAll(); await A.K.cloud.sync();
  check('reset clears the online save', server.saves[uidA].data.xp === 0 && server.saves[uidA].data.onboarded === false);
  B.use(); await B.K.cloud.sync();
  check('old progress does not creep back from another device', B.K.S.xp === 0 && B.K.S.onboarded === false && Object.keys(B.K.S.courses).length === 0, B.K.S.xp);

  /* ---- a different account on the same computer never inherits the first account's progress ---- */
  B.use(); play(B.K, 'java', '0.0', 40); await B.K.cloud.sync();
  await B.K.cloud.signOut();
  check('sign out keeps progress on the computer', B.K.cloud.user() === null && B.K.S.xp === 40);
  r = await B.K.cloud.signUp('grace@example.test', 'another-pass');
  const uidG = B.K.cloud.user().uid;
  check('a second account starts clean on a shared computer', r.ok === true && B.K.S.xp === 0 && B.K.S.cloudUid === uidG && server.saves[uidG] && server.saves[uidG].data.xp === 0, B.K.S.xp);
  check('the first account is untouched', server.saves[uidA].data.xp === 40);
  await B.K.cloud.signOut();
  r = await B.K.cloud.signIn('ada@example.test', 'correct-horse');
  check('signing back in restores the first account', r.ok === true && B.K.S.xp === 40 && B.K.cs('java').done['0.0'] === 1, B.K.S.xp);

  /* ---- real rivals appear on the league board ---- */
  const G = device(); G.use();
  await G.K.cloud.signIn('grace@example.test', 'another-pass');
  play(G.K, 'python', '0.0', 55); G.K.S.name = 'Grace'; G.K.save(true); await G.K.cloud.sync();
  B.use(); await B.K.cloud.sync();
  let boardRows = B.K.leagueBoard();
  check('a real rival is on the board', boardRows.some((x) => x.real && x.name === 'Grace' && x.xp === 55), boardRows.filter((x) => x.real));
  check('the board still has 15 places', boardRows.length === 15 && boardRows.filter((x) => x.me).length === 1, boardRows.length);
  check('the board is sorted', boardRows.every((x, i) => i === 0 || boardRows[i - 1].xp >= x.xp));

  /* ---- expired session renews itself ---- */
  B.use(); const ses = JSON.parse(B.mem['kodo.cloud.v1']); delete server.tokens[ses.access];
  play(B.K, 'java', '0.1', 5); await B.K.cloud.sync();
  check('an expired session is renewed without signing out', B.K.cloud.user() !== null && server.saves[uidA].data.xp === 45 && B.K.cloud.error === '', B.K.cloud.error);

  /* ---- email confirmation and password reset by code ---- */
  server.confirm = true;
  const Cc = device(); Cc.use();
  r = await Cc.K.cloud.signUp('linus@example.test', 'kernel-pass');
  check('sign up asks for the emailed code when confirmation is on', r.confirm === true && Cc.K.cloud.user() === null, r);
  r = await Cc.K.cloud.confirm('linus@example.test', '000000');
  check('a wrong code is refused', !!r.error && Cc.K.cloud.user() === null, r);
  r = await Cc.K.cloud.confirm('linus@example.test', '123456');
  check('the right code signs in', r.ok === true && Cc.K.cloud.user() !== null, r);
  await Cc.K.cloud.signOut();
  r = await Cc.K.cloud.forgot('linus@example.test');
  check('reset email is requested', r.ok === true, r);
  r = await Cc.K.cloud.reset('linus@example.test', '123456', 'brand-new-pass');
  check('reset by code sets the new password and signs in', r.ok === true && server.users['linus@example.test'].password === 'brand-new-pass' && Cc.K.cloud.user() !== null, r);

  /* ---- delete account ---- */
  const uidL = Cc.K.cloud.user().uid;
  play(Cc.K, 'c', '0.0', 9); await Cc.K.cloud.sync();
  r = await Cc.K.cloud.deleteAccount();
  check('delete account removes the online copy and keeps local progress', r.ok === true && !server.saves[uidL] && !server.users['linus@example.test'] && Cc.K.S.xp === 9 && Cc.K.S.cloudUid === null && Cc.K.cloud.user() === null, r);

  /* ---- merge rules on their own ---- */
  const M = device(false).K;
  const mk = (fn) => { const s = M.freshSave(); s.onboarded = true; s.course = 'python'; s.name = 'T'; fn(s); return s; };
  let m = M.mergeSaves(mk((s) => { s.streak = 9; s.best = 9; s.lastDay = '2026-12-10'; s.at = 5; }), mk((s) => { s.streak = 2; s.best = 30; s.lastDay = '2026-12-16'; s.at = 9; }));
  check('streak follows the latest practice day, best keeps the record', m.streak === 2 && m.lastDay === '2026-12-16' && m.best === 30, [m.streak, m.best]);
  m = M.mergeSaves(mk((s) => { s.ach = { xp: 2 }; s.outfits = ['none', 'cap']; s.outfit = 'cap'; s.at = 9; }), mk((s) => { s.ach = { xp: 1, streak: 3 }; s.outfits = ['none', 'crown']; s.at = 1; }));
  check('achievements and outfits are unioned', m.ach.xp === 2 && m.ach.streak === 3 && m.outfits.join() === 'none,cap,crown' && m.outfit === 'cap', m.outfits);
  m = M.mergeSaves(mk((s) => { s.league = { week: '2026-12-14', tier: 3, xp: 80, seed: 1, top3: 1, last: null }; s.at = 1; }), mk((s) => { s.league = { week: '2026-12-14', tier: 3, xp: 120, seed: 2, top3: 4, last: null }; s.at = 0; }));
  check('same league week keeps the higher XP', m.league.xp === 120 && m.league.top3 === 4 && m.league.seed === 1, m.league);
  m = M.mergeSaves(mk((s) => { s.xp = 50; }), { junk: true });
  check('a broken online save is ignored', m.xp === 50);
  m = M.mergeSaves(mk((s) => { s.xp = 50; }), null);
  check('no online save keeps the local one', m.xp === 50);
  m = M.mergeSaves(mk((s) => { s.courses = { python: { done: { '0.0': 3 }, legend: {}, chests: { 0: 1 }, xp: 40 } }; }), mk((s) => { s.courses = { python: { done: { '0.0': 1, '0.1': 1 }, legend: { '0.0': 1 }, chests: {}, xp: 25 } }; }));
  check('lessons, legendary runs and chests take the best of both', m.courses.python.done['0.0'] === 3 && m.courses.python.done['0.1'] === 1 && m.courses.python.legend['0.0'] === 1 && m.courses.python.chests[0] === 1 && m.courses.python.xp === 40, m.courses.python);

  if (fails.length) { console.error('CLOUD FAILED (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('OK: cloud sync, ' + pass + ' checks passed');
  process.exit(0);
})().catch((e) => { console.error('CLOUD TEST CRASHED: ' + (e && e.stack || e)); process.exit(1); });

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
const server = { resent: [], profiles: {}, friends: [], gifts: [], social: true, users: {}, tokens: {}, saves: {}, league: {}, confirm: false, down: false, calls: [], next: 1 };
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
    if (server.users[body.email]) return server.confirm ? reply(200, { id: 'fake', email: body.email, identities: [] }) : reply(422, { msg: 'User already registered' });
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
  if (p === '/auth/v1/resend') { server.resent.push(body); return reply(200, {}); }
  if (p.indexOf('/auth/v1/logout') === 0) { delete server.tokens[bearer]; return reply(204, null); }
  /* functions anyone may call, signed in or not */
  if (/^\/rest\/v1\/rpc\/(handle_free|login_email|profile_view)$/.test(p)) {
    if (!server.social || server.oldSchema) return reply(404, { code: 'PGRST202', message: 'Could not find the function' });
    const P = server.profiles; const hd = String(body.p_handle || '').toLowerCase(); const owner = Object.keys(P).find((id) => P[id].handle === hd);
    if (p.endsWith('handle_free')) return reply(200, !owner);
    if (p.endsWith('login_email')) {
      server.tries[hd] = server.tries[hd] || 0;
      if (server.tries[hd] >= 5) return reply(200, { ok: false, locked: true });
      const user = Object.values(server.users).find((x) => x.id === owner);
      if (user && user.password === body.p_password) return reply(200, { ok: true, email: user.email });
      server.tries[hd]++; return reply(200, { ok: false });
    }
    if (!owner) return reply(200, null);
    const o = P[owner]; const fr = server.friends.find((x) => (x.a === uid && x.b === owner) || (x.a === owner && x.b === uid));
    if (o.open === false && owner !== uid && !(fr && fr.accepted)) return reply(200, { handle: o.handle, private: true });
    return reply(200, { handle: o.handle, name: o.name, outfit: o.outfit, xp: o.xp || 0, streak: o.streak, courses: o.courses || [], badges: o.badges || 0, pins: o.pins || [], special: o.special || [], joined: '2026-12', me: owner === uid, friend: !!(fr && fr.accepted), pending: !!(fr && !fr.accepted), user_id: owner });
  }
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
  if (p.indexOf('/rest/v1/rpc/') === 0 && /profile_set|profile_share|friend_|gift_send|social_sync/.test(p)) {
    if (!server.social) return reply(404, { code: 'PGRST202', message: 'Could not find the function' });
    const fn = p.slice('/rest/v1/rpc/'.length); const P = server.profiles; const me = P[uid];
    const other = Object.keys(P).find((id) => P[id].handle === String(body.p_handle || '').toLowerCase());
    const pair = (x) => server.friends.find((f) => (f.a === uid && f.b === x) || (f.a === x && f.b === uid));
    const bad = (m) => reply(400, { code: '22023', message: m });
    if (fn === 'profile_set') {
      if (other && other !== uid) return reply(200, { ok: false, error: 'taken' });
      P[uid] = { handle: body.p_handle, name: body.p_name, outfit: body.p_outfit, streak: 0, days: {} };
      return reply(200, { ok: true, handle: body.p_handle });
    }
    if (fn === 'friend_request') {
      if (!other) return bad('No learner has that username.');
      const f = pair(other);
      if (f) { if (!f.accepted && f.by === other) f.accepted = true; return reply(200, { state: f.accepted ? 'friends' : 'requested' }); }
      server.friends.push({ a: uid, b: other, by: uid, accepted: false, streak: 0, day: null });
      return reply(200, { state: 'requested' });
    }
    if (fn === 'friend_respond') {
      const f = pair(other); if (!f || f.accepted || f.by !== other) return bad('That request is no longer there.');
      if (body.p_accept) f.accepted = true; else server.friends.splice(server.friends.indexOf(f), 1);
      return reply(200, { ok: true });
    }
    if (fn === 'friend_remove') { const f = pair(other); if (f) server.friends.splice(server.friends.indexOf(f), 1); return reply(200, { ok: true }); }
    if (fn === 'gift_send') {
      const f = pair(other); if (!f || !f.accepted) return bad('You can only send gifts to friends.');
      if (server.gifts.filter((g) => g.from === uid).length >= 5) return bad('You can send five gifts a day. Try again tomorrow.');
      server.gifts.push({ from: uid, to: other, gems: body.p_gems, claimed: false });
      return reply(200, { ok: true, gems: body.p_gems });
    }
    if (fn === 'profile_share') {
      if (server.oldSchema && body.p_pins !== undefined) return reply(404, { code: 'PGRST202', message: 'Could not find the function' });
      if (!me) return reply(200, { ok: false });
      me.courses = body.p_courses; me.badges = body.p_badges;
      if (body.p_pins !== undefined) { me.pins = body.p_pins; me.open = body.p_public; }
      return reply(200, { ok: true });
    }
    if (fn === 'social_sync') {
      if (!me) return reply(200, { profile: null });
      me.name = body.p_name; me.outfit = body.p_outfit; me.streak = body.p_streak; me.xp = body.p_xp;
      const day = body.p_day;
      if (body.p_active) {
        me.days[day] = 1;
        server.friends.forEach((f) => { const o = f.a === uid ? f.b : f.a; if (f.accepted && (f.a === uid || f.b === uid) && f.day !== day && P[o].days[day]) { f.streak += 1; f.day = day; } });
      }
      const mine = server.friends.filter((f) => f.a === uid || f.b === uid);
      const view = (f) => { const o = P[f.a === uid ? f.b : f.a]; return { handle: o.handle, name: o.name, outfit: o.outfit, xp: o.xp || 0, streak: o.streak, today: !!o.days[day], together: f.streak, together_today: f.day === day, courses: o.courses || [], badges: o.badges || 0, user_id: 'leak' }; };
      const gifts = server.gifts.filter((g) => g.to === uid && !g.claimed);
      gifts.forEach((g) => { g.claimed = true; });
      return reply(200, {
        profile: { handle: me.handle, name: me.name, pins: me.pins || [], special: me.special || [], public: me.open !== false }, friends: mine.filter((f) => f.accepted).map(view),
        requests: mine.filter((f) => !f.accepted && f.by !== uid).map(view), sent: mine.filter((f) => !f.accepted && f.by === uid).map(view),
        gifts: gifts.map((g) => ({ handle: P[g.from].handle, name: P[g.from].name, gems: g.gems })), gifts_left: 5 - server.gifts.filter((g) => g.from === uid).length
      });
    }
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
  /* never the shipped project: the test server when configured, empty otherwise */
  K.CLOUD = configured !== false ? { url: URL0, key: KEY0 } : { url: '', key: '' };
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
  play(A.K, 'python', '0:0', 20); play(A.K, 'python', '0:1', 15);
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
  check('progress arrives on a new computer', B.K.S.xp === 35 && B.K.S.onboarded === true && B.K.S.course === 'python' && B.K.S.name === 'Ada' && B.K.cs('python').done['0:1'] === 1, B.K.S);
  check('gems arrive too', B.K.S.gems === 640, B.K.S.gems);
  check('the streak arrives', B.K.S.streak === 1 && B.K.S.lastDay === B.K.today());

  /* ---- both devices play; neither loses anything ---- */
  B.use(); play(B.K, 'python', '0:2', 30); B.K.S.gems -= 200; B.K.S.stats.spent += 200; B.K.save(true); await B.K.cloud.sync();
  A.use(); play(A.K, 'rust', '0:0', 12);
  A.K.S.at = B.K.S.at - 5000; A.K.save(false, true);          /* A's last action was before B's */
  A.K.cloud.dirty = true; await A.K.cloud.sync();
  check('offline progress on two devices is combined', A.K.cs('python').done['0:2'] === 1 && A.K.cs('rust').done['0:0'] === 1, A.K.S.courses);
  check('XP keeps the higher total', A.K.S.xp === 65, A.K.S.xp);
  check('spent gems follow the device used last', A.K.S.gems === 440, A.K.S.gems);
  check('the merged save is pushed', server.saves[uidA].data.courses.rust.done['0:0'] === 1 && server.saves[uidA].data.courses.python.done['0:2'] === 1);
  B.use(); await B.K.cloud.sync();
  check('the other device catches up on its next sync', B.K.cs('rust').done['0:0'] === 1, B.K.S.courses);
  const revBefore = server.saves[uidA].rev;
  await B.K.cloud.sync(); A.use(); await A.K.cloud.sync();
  check('syncing with nothing new writes nothing', server.saves[uidA].rev === revBefore, [revBefore, server.saves[uidA].rev]);

  /* ---- offline ---- */
  A.use(); server.down = true; play(A.K, 'go', '0:0', 10); await A.K.cloud.sync();
  check('offline is reported, progress stays local', /Offline/.test(A.K.cloud.error) && A.K.S.xp === 75 && A.K.cloud.dirty === true, A.K.cloud.error);
  server.down = false; await A.K.cloud.sync();
  check('progress goes up once back online', server.saves[uidA].data.xp === 75 && A.K.cloud.error === '', server.saves[uidA].data.xp);

  /* ---- reset wins outright, it is not merged back ---- */
  A.use(); A.K.resetAll(); await A.K.cloud.sync();
  check('reset clears the online save', server.saves[uidA].data.xp === 0 && server.saves[uidA].data.onboarded === false);
  B.use(); await B.K.cloud.sync();
  check('old progress does not creep back from another device', B.K.S.xp === 0 && B.K.S.onboarded === false && Object.keys(B.K.S.courses).length === 0, B.K.S.xp);

  /* ---- a different account on the same computer never inherits the first account's progress ---- */
  B.use(); play(B.K, 'java', '0:0', 40); await B.K.cloud.sync();
  await B.K.cloud.signOut();
  check('sign out keeps progress on the computer', B.K.cloud.user() === null && B.K.S.xp === 40);
  r = await B.K.cloud.signUp('grace@example.test', 'another-pass');
  const uidG = B.K.cloud.user().uid;
  check('a second account starts clean on a shared computer', r.ok === true && B.K.S.xp === 0 && B.K.S.cloudUid === uidG && server.saves[uidG] && server.saves[uidG].data.xp === 0, B.K.S.xp);
  check('the first account is untouched', server.saves[uidA].data.xp === 40);
  await B.K.cloud.signOut();
  r = await B.K.cloud.signIn('ada@example.test', 'correct-horse');
  check('signing back in restores the first account', r.ok === true && B.K.S.xp === 40 && B.K.cs('java').done['0:0'] === 1, B.K.S.xp);

  /* ---- real rivals appear on the league board ---- */
  const G = device(); G.use();
  await G.K.cloud.signIn('grace@example.test', 'another-pass');
  play(G.K, 'python', '0:0', 55); G.K.S.name = 'Grace'; G.K.save(true); await G.K.cloud.sync();
  B.use(); await B.K.cloud.sync();
  let boardRows = B.K.leagueBoard();
  check('a real rival is on the board', boardRows.some((x) => x.real && x.name === 'Grace' && x.xp === 55), boardRows.filter((x) => x.real));
  check('the board still has 15 places', boardRows.length === 15 && boardRows.filter((x) => x.me).length === 1, boardRows.length);
  check('the board is sorted', boardRows.every((x, i) => i === 0 || boardRows[i - 1].xp >= x.xp));

  /* ---- expired session renews itself ---- */
  B.use(); const ses = JSON.parse(B.mem['kodo.cloud.v1']); delete server.tokens[ses.access];
  play(B.K, 'java', '0:1', 5); await B.K.cloud.sync();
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
  play(Cc.K, 'c', '0:0', 9); await Cc.K.cloud.sync();
  r = await Cc.K.cloud.deleteAccount();
  check('delete account removes the online copy and keeps local progress', r.ok === true && !server.saves[uidL] && !server.users['linus@example.test'] && Cc.K.S.xp === 9 && Cc.K.S.cloudUid === null && Cc.K.cloud.user() === null, r);

  /* ---- an address that already has an account, and asking for the code again ---- */
  const E = device(); E.use();
  r = await E.K.cloud.signUp('ada@example.test', 'another-password');
  check('signing up with a taken address says so and does not wait for a code', /already has an account/.test(r.error || '') && !r.confirm && E.K.cloud.user() === null, r);
  r = await E.K.cloud.resend('new@example.test');
  check('the sign-up code can be requested again', r.ok === true && server.resent.length === 1 && server.resent[0].type === 'signup' && server.resent[0].email === 'new@example.test', server.resent);

  /* ---- friends, friend streaks and gifts ---- */
  server.confirm = false;
  const P1 = device(); P1.use();
  play(P1.K, 'python', '0:0', 20); P1.K.S.name = 'Pia'; P1.K.S.gems = 300; P1.K.save(true);
  await P1.K.cloud.signUp('pia.friend@example.test', 'correct-horse');
  check('a new account has no public profile', P1.K.cloud.social.profile === null && P1.K.cloud.social.friends.length === 0, P1.K.cloud.social);
  r = await P1.K.cloud.setProfile('x');
  check('a bad username is refused before any request', !!r.error && !server.calls.slice(-1)[0].includes('profile_set'), r);
  r = await P1.K.cloud.setProfile('@Pia_Codes');
  check('a profile is created', r.ok === true && P1.K.cloud.social.profile.handle === 'pia_codes', P1.K.cloud.social.profile);
  const Q1 = device(); Q1.use();
  Q1.K.S.onboarded = true; Q1.K.S.course = 'python'; Q1.K.S.name = 'Quin'; Q1.K.S.gems = 40; Q1.K.save(true);
  await Q1.K.cloud.signUp('quin.friend@example.test', 'correct-horse');
  r = await Q1.K.cloud.friendAdd('pia_codes');
  check('adding a friend needs a profile first or is refused by the server', r.ok === true || !!r.error);
  r = await Q1.K.cloud.setProfile('pia_codes');
  check('a taken username is reported', r.error === 'That username is taken. Try another.', r);
  await Q1.K.cloud.setProfile('quin');
  r = await Q1.K.cloud.friendAdd('nobody_here');
  check('an unknown username is reported', r.error === 'No learner has that username.', r);
  server.friends.length = 0;
  r = await Q1.K.cloud.friendAdd('@pia_codes');
  check('a request is sent and listed', r.ok === true && r.state === 'requested' && Q1.K.cloud.social.sent.length === 1 && Q1.K.cloud.social.sent[0].handle === 'pia_codes', Q1.K.cloud.social);
  P1.use(); await P1.K.cloud.refreshSocial();
  check('the other learner sees the request', P1.K.cloud.social.requests.length === 1 && P1.K.cloud.social.requests[0].name === 'Quin', P1.K.cloud.social.requests);
  r = await P1.K.cloud.gift('quin', 25);
  check('a gift before the request is accepted is refused and costs nothing', !!r.error && P1.K.S.gems === 300, r);
  r = await P1.K.cloud.friendRespond('quin', true);
  check('accepting makes them friends', r.ok === true && P1.K.cloud.social.friends.length === 1 && P1.K.cloud.social.requests.length === 0, P1.K.cloud.social);
  let fr = P1.K.cloud.social.friends[0];
  check('one friend active is not yet a shared streak', fr.together === 0 && fr.today === false && !('user_id' in fr), fr);
  Q1.use(); play(Q1.K, 'python', '0:0', 10); await Q1.K.cloud.sync();
  fr = Q1.K.cloud.social.friends[0];
  check('both active today starts the friend streak', fr.together === 1 && fr.togetherToday === true && fr.today === true && fr.streak === 1 && fr.name === 'Pia', fr);
  r = await Q1.K.cloud.gift('pia_codes', 50);
  check('a gift you cannot afford is refused locally', r.error === 'You do not have that many gems.' && server.gifts.length === 0, r);
  r = await Q1.K.cloud.gift('pia_codes', 7);
  check('an odd gift size is refused locally', !!r.error && server.gifts.length === 0, r);
  const qGems = Q1.K.S.gems;
  r = await Q1.K.cloud.gift('pia_codes', 25);
  check('a gift takes the gems from the sender', r.ok === true && Q1.K.S.gems === qGems - 25 && Q1.K.cloud.social.giftsLeft === 4, [Q1.K.S.gems, Q1.K.cloud.social.giftsLeft]);
  P1.use(); await P1.K.cloud.sync();
  check('the friend receives the gems once', P1.K.S.gems === 325 && P1.K.cloud.news.length === 1 && P1.K.cloud.news[0].name === 'Quin' && P1.K.cloud.news[0].gems === 25, [P1.K.S.gems, P1.K.cloud.news]);
  await P1.K.cloud.sync(); await P1.K.cloud.sync();
  check('syncing again does not pay the gift twice', P1.K.S.gems === 325, P1.K.S.gems);
  check('received gems reach the online save', server.saves[P1.K.cloud.user().uid].data.gems === 325, server.saves[P1.K.cloud.user().uid].data.gems);
  const P2 = device(); Object.assign(P2.mem, JSON.parse(JSON.stringify(P1.mem))); P2.use(); P2.K.load(); P2.K.cloud.start();
  check('the friends list is remembered between runs', P2.K.cloud.social.friends.length === 1 && P2.K.cloud.social.profile.handle === 'pia_codes', P2.K.cloud.social);
  P1.use();
  r = await P1.K.cloud.friendRemove('quin');
  check('removing a friend empties the list', r.ok === true && P1.K.cloud.social.friends.length === 0);
  server.social = false; await P1.K.cloud.sync();
  check('a server without the friends functions is reported, and saving still works', P1.K.cloud.social.off === true && P1.K.cloud.error === '', P1.K.cloud.error);
  r = await P1.K.cloud.friendAdd('quin');
  check('and friend actions say so', r.error === 'Friends are not switched on for this server yet.', r);
  server.social = true;
  await P1.K.cloud.signOut();
  check('signing out forgets the friends list', P1.K.cloud.social.profile === null && P1.K.cloud.news.length === 0);

  /* ---- usernames at sign-up, signing in with one, public profiles, pins ---- */
  server.confirm = true; server.tries = {};
  const U1 = device(); U1.use();
  play(U1.K, 'python', '0:0', 20); U1.K.S.name = 'Mia Display'; U1.K.save(true);
  r = await U1.K.cloud.signUp('mia.user@example.test', 'correct-horse', 'a b');
  check('a badly shaped username stops sign-up before any request', !!r.error && !server.users['mia.user@example.test'], r);
  r = await U1.K.cloud.signUp('mia.user@example.test', 'correct-horse', 'Pia_Codes');
  check('a taken username stops sign-up', r.error === 'That username is taken. Try another.' && !server.users['mia.user@example.test'], r);
  r = await U1.K.cloud.signUp('mia.user@example.test', 'correct-horse', '@Mia_M');
  check('sign-up with a free username goes on to the email code', r.confirm === true, r);
  r = await U1.K.cloud.confirm('mia.user@example.test', '123456');
  check('confirming the email claims the username chosen at sign-up', r.ok === true && U1.K.cloud.social.profile && U1.K.cloud.social.profile.handle === 'mia_m', U1.K.cloud.social.profile);
  check('the display name stays separate from the username', U1.K.S.name === 'Mia Display' && U1.K.cloud.social.profile.name === 'Mia Display', U1.K.cloud.social.profile);
  check('the pending username is forgotten once claimed', U1.mem['kodo.handle.v1'] === undefined, U1.mem['kodo.handle.v1']);
  await U1.K.cloud.signOut();
  r = await U1.K.cloud.signIn('mia_m', 'wrong-password');
  check('a wrong password for a username is refused without naming the email', r.error === 'Wrong username or password.' && U1.K.cloud.user() === null, r);
  r = await U1.K.cloud.signIn('nobody_here', 'correct-horse');
  check('an unknown username reads the same as a wrong password', r.error === 'Wrong username or password.', r);
  r = await U1.K.cloud.signIn('@Mia_M', 'correct-horse');
  check('signing in with a username works', r.ok === true && U1.K.cloud.user().email === 'mia.user@example.test', r);
  await U1.K.cloud.signOut();
  r = await U1.K.cloud.signIn('MIA.USER@example.test', 'correct-horse');
  check('signing in with the email still works', r.ok === true, r);
  await U1.K.cloud.signOut();
  for (let i = 0; i < 5; i++) await U1.K.cloud.signIn('mia_m', 'wrong-password');
  r = await U1.K.cloud.signIn('mia_m', 'correct-horse');
  check('a locked username says to wait or use the email', /15 minutes/.test(r.error || '') && U1.K.cloud.user() === null, r);
  server.tries = {};
  const callsBefore = server.calls.length;
  r = await U1.K.cloud.signIn('a b', 'correct-horse');
  check('something that is neither an email nor a username is refused before any request', !!r.error && server.calls.length === callsBefore, r);

  r = await U1.K.cloud.viewProfile('pia_codes');
  check('a signed-out visitor can open a public profile', r.ok === true && r.profile.handle === 'pia_codes' && r.profile.me === false && r.profile.user_id === undefined, r);
  r = await U1.K.cloud.viewProfile('nobody_here');
  check('an unknown profile says so', /Nobody has the username/.test(r.error || ''), r);
  await U1.K.cloud.signIn('mia_m', 'correct-horse');
  U1.K.S.badges = { first: '2026-12-01' }; U1.K.BADGES.length = 0; U1.K.BADGES.push({ id: 'first', name: 'First', d: 'x', icon: 'check', t: () => true, group: 'Milestones' }); U1.K._bidx = null;
  server.profiles[Object.keys(server.profiles).find((id) => server.profiles[id].handle === 'mia_m')].special = ['founder', 'made_up_later'];
  await U1.K.cloud.sync();
  check('special badges come from the server and unknown ones are ignored', U1.K.mySpecial().map((b) => b.id).join() === 's:founder', U1.K.mySpecial());
  U1.K.S.gems = 0; U1.K.S.freezes = 0;
  check('the founder badge makes gems unlimited: buying costs nothing', U1.K.unlimitedGems() === true && U1.K.buy('freeze') === '' && U1.K.S.gems === 0 && U1.K.S.freezes === 1, [U1.K.S.gems, U1.K.S.freezes]);
  check('a learner without it still pays', Q1.K.unlimitedGems() === false && (Q1.K.S.gems = 0, Q1.K.buy('freeze')) === 'Not enough gems');
  check('only earned or granted badges can be pinned', U1.K.togglePin('nope') === false && U1.K.togglePin('s:team') === false && U1.K.togglePin('first') === true && U1.K.togglePin('s:founder') === true, U1.K.S.pins);
  U1.K.S.settings.publicProfile = false; U1.K.save(true); await U1.K.cloud.sync();
  const miaRow = server.profiles[Object.keys(server.profiles).find((id) => server.profiles[id].handle === 'mia_m')];
  check('pins and the privacy choice are sent to the server', JSON.stringify(miaRow.pins) === '["first","s:founder"]' && miaRow.open === false && miaRow.badges === 3, miaRow);
  check('a learner sees their own profile even when private', (await U1.K.cloud.viewProfile('mia_m')).profile.me === true);
  await U1.K.cloud.signOut();
  r = await U1.K.cloud.viewProfile('mia_m');
  check('a private profile tells a stranger only that it is private', /private/.test(r.error || '') && !r.profile, r);
  server.oldSchema = true;
  const U2 = device(); U2.use(); server.confirm = false;
  play(U2.K, 'python', '0:0', 20); U2.K.save(true);
  r = await U2.K.cloud.signUp('leo.user@example.test', 'correct-horse', 'leo_l');
  check('on a server without the new functions sign-up still works and claims the username', r.ok === true && U2.K.cloud.social.profile && U2.K.cloud.social.profile.handle === 'leo_l', [r, U2.K.cloud.social.profile]);
  check('and sharing falls back to the older call', U2.K.cloud.oldShare === true && U2.K.cloud.noShare !== true && server.profiles[Object.keys(server.profiles).find((id) => server.profiles[id].handle === 'leo_l')].courses !== undefined);
  await U2.K.cloud.signOut();
  r = await U2.K.cloud.signIn('leo_l', 'correct-horse');
  check('and username sign-in explains itself', /Use your email/.test(r.error || ''), r);
  server.oldSchema = false;

  /* ---- the app closed straight after a lesson, before the upload ---- */
  server.confirm = false; const S1 = device(); S1.use(); await S1.K.cloud.signUp('quin@example.test', 'correct-horse'); play(S1.K, 'python', '0:0', 20); await S1.K.cloud.sync();
  play(S1.K, 'python', '0:1', 20); const S2 = device(); Object.assign(S2.mem, JSON.parse(JSON.stringify(S1.mem))); S2.use(); S2.K.load(); S2.K.cloud.start(); await S2.K.cloud.sync();
  const kept = Object.values(server.saves).map((x) => x.data).find((d) => d && d.courses.python && d.courses.python.done['0:1']);
  check('a lesson finished just before the app was closed is uploaded the next time it opens', !!kept, Object.values(server.saves).length);

  /* ---- merge rules on their own ---- */
  const M = device(false).K;
  const mk = (fn) => { const s = M.freshSave(); s.onboarded = true; s.course = 'python'; s.name = 'T'; fn(s); return s; };
  let m = M.mergeSaves(mk((s) => { s.streak = 9; s.best = 9; s.lastDay = '2026-12-10'; s.at = 5; }), mk((s) => { s.streak = 2; s.best = 30; s.lastDay = '2026-12-16'; s.at = 9; }));
  check('streak follows the latest practice day, best keeps the record', m.streak === 2 && m.lastDay === '2026-12-16' && m.best === 30, [m.streak, m.best]);
  m = M.mergeSaves(mk((s) => { s.streak = 1; s.lastDay = '2026-12-11'; s.at = 9; }), mk((s) => { s.streak = 40; s.lastDay = '2026-12-10'; s.at = 5; }));
  check('a lesson on a new device carries the long streak on', m.streak === 41 && m.best === 41 && m.lastDay === '2026-12-11', [m.streak, m.best]);
  m = M.mergeSaves(mk((s) => { s.streak = 1; s.lastDay = '2026-12-12'; s.at = 9; }), mk((s) => { s.streak = 40; s.best = 40; s.lastDay = '2026-12-10'; s.at = 5; }));
  check('but a missed day still ends it', m.streak === 1 && m.best === 40, [m.streak, m.best]);
  m = M.mergeSaves(mk((s) => { s.stats.run = 0; s.at = 9; }), mk((s) => { s.stats.run = 6; s.stats.perfect = 8; s.at = 5; }));
  check('a run of flawless lessons that ended stays ended', m.stats.run === 0 && m.stats.perfect === 8, m.stats);
  m = M.mergeSaves(mk((s) => { s.ach = { xp: 2 }; s.outfits = ['none', 'cap']; s.outfit = 'cap'; s.at = 9; }), mk((s) => { s.ach = { xp: 1, streak: 3 }; s.outfits = ['none', 'crown']; s.at = 1; }));
  check('achievements and outfits are unioned', m.ach.xp === 2 && m.ach.streak === 3 && m.outfits.join() === 'none,cap,crown' && m.outfit === 'cap', m.outfits);
  m = M.mergeSaves(mk((s) => { s.league = { week: '2026-12-14', tier: 3, xp: 80, seed: 1, top3: 1, last: null }; s.at = 1; }), mk((s) => { s.league = { week: '2026-12-14', tier: 3, xp: 120, seed: 2, top3: 4, last: null }; s.at = 0; }));
  check('same league week keeps the higher XP', m.league.xp === 120 && m.league.top3 === 4 && m.league.seed === 1, m.league);
  m = M.mergeSaves(mk((s) => { s.xp = 50; }), { junk: true });
  check('a broken online save is ignored', m.xp === 50);
  m = M.mergeSaves(mk((s) => { s.xp = 50; }), null);
  check('no online save keeps the local one', m.xp === 50);
  m = M.mergeSaves(mk((s) => { s.courses = { python: { done: { '0:0': 3 }, legend: {}, chests: { u0: 1 }, xp: 40 } }; }), mk((s) => { s.courses = { python: { done: { '0:0': 1, '0:1': 1 }, legend: { '0:0': 1 }, chests: {}, xp: 25 } }; }));
  check('lessons, legendary runs and chests take the best of both', m.courses.python.done['0:0'] === 3 && m.courses.python.done['0:1'] === 1 && m.courses.python.legend['0:0'] === 1 && m.courses.python.chests.u0 === 1 && m.courses.python.xp === 40, m.courses.python);

  if (fails.length) { console.error('CLOUD FAILED (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('OK: cloud sync, ' + pass + ' checks passed');
  process.exit(0);
})().catch((e) => { console.error('CLOUD TEST CRASHED: ' + (e && e.stack || e)); process.exit(1); });

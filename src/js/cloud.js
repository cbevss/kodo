'use strict';
/* Optional accounts, cloud save and real league rivals through Supabase.
   Everything here is inert until src/js/config.js has a project URL and key.
   The local save stays the source of truth while offline; the cloud copy is merged, never blindly overwritten. */
(function (K) {
  const KEY = 'kodo.cloud.v1'; const PEND = 'kodo.handle.v1';
  const cfg = K.CLOUD || {};
  const base = String(cfg.url || '').trim().replace(/\/+$/, '');
  const apiKey = String(cfg.key || '').trim();
  const C = K.cloud = {
    on: /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) && apiKey.length > 20,
    busy: false, error: '', lastSync: 0, dirty: false
  };
  let ses = null; let timer = null; let refreshing = null; let edits = 0;
  /* JSON with keys in a fixed order, so two saves can be compared whatever order the database returns them in. */
  const stable = (v) => {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  };

  const store = (typeof localStorage !== 'undefined') ? localStorage : null;
  const keep = () => { try { if (ses) store.setItem(KEY, JSON.stringify(ses)); else store.removeItem(KEY); } catch (e) { /* storage blocked */ } };
  const clean = (v, n) => String(v === null || v === undefined ? '' : v).slice(0, n);
  const cleanRivals = (r) => {
    if (!r || typeof r !== 'object' || !Array.isArray(r.rows)) return null;
    const outfits = K.OUTFITS.map((o) => o.id);
    return {
      week: clean(r.week, 10), tier: K.clamp(Number(r.tier) || 0, 0, K.TIERS.length - 1),
      rows: r.rows.filter((x) => x && !x.me).slice(0, 14).map((x) => ({
        name: clean(x.name, 20).trim() || 'Coder', xp: K.clamp(Math.floor(Number(x.xp) || 0), 0, 200000),
        outfit: outfits.includes(x.outfit) ? x.outfit : 'none'
      }))
    };
  };
  const message = (r) => {
    const d = r && r.data;
    const text = d && (d.msg || d.error_description || d.message || (typeof d.error === 'string' ? d.error : ''));
    if (text) return clean(text, 200);
    return r && r.status === 429 ? 'Too many tries. Wait a minute and try again.' : 'Something went wrong (' + (r ? r.status : 'no answer') + ').';
  };

  const call = async (path, body, token, method) => {
    const headers = { apikey: apiKey, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(base + path, { method: method || 'POST', headers: headers, body: body === undefined ? undefined : JSON.stringify(body) });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    return { ok: res.ok, status: res.status, data: data };
  };

  const adopt = (d) => {
    if (!d || !d.access_token || !d.refresh_token || !d.user || !d.user.id) return false;
    const old = ses && ses.uid === d.user.id ? ses : null;
    ses = {
      access: d.access_token, refresh: d.refresh_token, exp: K.now() + (Number(d.expires_in) || 3600) * 1000,
      uid: String(d.user.id), email: clean(d.user.email, 254), rev: old ? old.rev : 0, unsent: old ? old.unsent : 0, rivals: old ? old.rivals : null, social: old ? old.social : null
    };
    keep();
    if (!old) { C.social = noSocial(); C.news = []; }
    return true;
  };

  const refresh = () => {
    if (refreshing) return refreshing;
    refreshing = (async () => {
      const r = await call('/auth/v1/token?grant_type=refresh_token', { refresh_token: ses.refresh });
      if (r.ok && adopt(r.data)) return true;
      if (r.status === 400 || r.status === 401 || r.status === 403) {
        ses = null; keep(); K.rivals = null; C.social = noSocial(); C.news = [];
        C.error = 'You were signed out. Sign in again to keep syncing.';
      }
      return false;
    })();
    const done = () => { refreshing = null; };
    refreshing.then(done, done);
    return refreshing;
  };

  /* A call as the signed-in learner. Renews the session when it is about to run out, and once more on a 401. */
  const authed = async (path, body, method) => {
    if (!ses) return { ok: false, status: 401, data: null };
    if (ses.exp - K.now() < 60000 && !(await refresh())) return { ok: false, status: 401, data: null };
    let r = await call(path, body, ses.access, method);
    if (r.status === 401 && ses && (await refresh())) r = await call(path, body, ses.access, method);
    return r;
  };

  const payload = () => { const d = JSON.parse(JSON.stringify(K.S)); delete d.cloudUid; return d; };
  const setLocal = (save, uid) => { K.S = save; K.S.cloudUid = uid; if (K.checkStreak) K.checkStreak(); K.save(false, true); };

  const reportLeague = async () => {
    const S = K.S; const L = S.league;
    if (!S.onboarded || !L.week) return;
    const r = await authed('/rest/v1/rpc/league_report', { p_week: L.week, p_tier: L.tier, p_xp: L.xp, p_name: S.name || 'Coder', p_outfit: S.outfit || 'none' });
    if (!r.ok || !r.data) return;
    const rivals = cleanRivals({ week: L.week, tier: r.data.tier, rows: r.data.rows });
    if (rivals && ses) { K.rivals = rivals; ses.rivals = rivals; keep(); }
  };

  /* ---------- friends: public profile, requests, friend streaks, gem gifts ---------- */
  const noSocial = () => ({ profile: null, friends: [], requests: [], sent: [], giftsLeft: 0, at: 0, off: false });
  C.social = noSocial(); C.news = [];
  const int = (v, max) => K.clamp(Math.floor(Number(v) || 0), 0, max);
  const ids = (list, max, re) => (Array.isArray(list) ? list : []).filter((v, i, all) => typeof v === 'string' && re.test(v) && all.indexOf(v) === i).slice(0, max);
  const person = (x) => {
    const outfits = K.OUTFITS.map((o) => o.id);
    return {
      handle: clean(x && x.handle, 20).toLowerCase().replace(/[^a-z0-9_]/g, ''), name: clean(x && x.name, 20).trim() || 'Coder',
      outfit: x && outfits.includes(x.outfit) ? x.outfit : 'none', xp: int(x && x.xp, 100000000), streak: int(x && x.streak, 100000),
      today: !!(x && x.today), together: int(x && x.together, 100000), togetherToday: !!(x && (x.together_today || x.togetherToday)),
      badges: int(x && x.badges, 10000), pins: ids(x && x.pins, 6, /^[a-z0-9_:-]{1,40}$/), special: ids(x && x.special, 30, /^[a-z0-9_-]{1,30}$/),
      joined: /^\d{4}-\d{2}$/.test(String((x && x.joined) || '')) ? String(x.joined) : '', me: !!(x && x.me), friend: !!(x && x.friend), pending: !!(x && x.pending),
      courses: (Array.isArray(x && x.courses) ? x.courses : []).slice(0, 40).filter((c) => c && K.courses[c.id]).map((c) => ({ id: c.id, p: int(c.p, 100) }))
    };
  };
  const people = (list, max) => (Array.isArray(list) ? list : []).slice(0, max).map(person).filter((p) => p.handle);
  const cleanSocial = (d) => {
    const s = noSocial();
    if (!d || typeof d !== 'object') return s;
    if (d.profile && d.profile.handle) { const me = person(d.profile); s.profile = { handle: me.handle, name: me.name, pins: me.pins, special: me.special, public: d.profile.public !== false }; }
    s.friends = people(d.friends, 100); s.requests = people(d.requests, 100); s.sent = people(d.sent, 100);
    s.giftsLeft = int(d.gifts_left !== undefined ? d.gifts_left : d.giftsLeft, 5); s.at = Number(d.at) || 0; s.off = !!d.off;
    return s;
  };
  /* Reports today's activity, collects waiting gifts and refreshes the friends list. Returns true when gems arrived. */
  const socialSync = async () => {
    const S = K.S;
    if (!ses || !S.onboarded) return false;
    const r = await authed('/rest/v1/rpc/social_sync', { p_day: K.today(), p_active: K.streakDoneToday(), p_streak: S.streak, p_xp: S.xp, p_name: S.name || 'Coder', p_outfit: S.outfit || 'none' });
    if (!ses) return false;
    if (r.status === 404) { C.social = noSocial(); C.social.off = true; return false; }
    if (!r.ok || !r.data) return false;
    const next = cleanSocial(r.data); next.at = K.now();
    C.social = next; ses.social = next; keep();
    /* counters the achievements and badges read */
    const t = S.stats; const top = (k, v) => { if (v > (t[k] || 0)) t[k] = v; };
    if (next.profile) top('profile', 1);
    top('friends', next.friends.length); top('fstreak', next.friends.reduce((m, f) => Math.max(m, f.together), 0));
    /* tell friends which languages this learner is on, when that has changed; an older server has no such function */
    if (next.profile && !C.noShare) {
      const mine = K.myCourses ? K.myCourses() : []; const pins = K.myPins(); const open = S.settings.publicProfile !== false;
      const count = K.badgeCount() + next.profile.special.length; const sig = JSON.stringify([mine, count, pins, open]);
      if (sig !== ses.shared) {
        /* a server that has not had the newest schema run still takes the two-part call */
        let sh = C.oldShare ? { status: 404 } : await authed('/rest/v1/rpc/profile_share', { p_courses: mine, p_badges: count, p_pins: pins, p_public: open });
        if (!ses) return false;
        if (sh.status === 404) { C.oldShare = true; sh = await authed('/rest/v1/rpc/profile_share', { p_courses: mine, p_badges: count }); if (!ses) return false; }
        if (sh.status === 404) C.noShare = true; else if (sh.ok) { ses.shared = sig; next.profile.pins = pins; next.profile.public = open; keep(); }
      }
    }
    let gems = 0;
    (Array.isArray(r.data.gifts) ? r.data.gifts : []).slice(0, 50).forEach((g) => {
      const n = int(g && g.gems, 100); if (!n) return;
      gems += n; S.stats.giftsIn = (S.stats.giftsIn || 0) + 1; C.news.unshift({ name: person(g).name, handle: person(g).handle, gems: n, at: K.now() });
    });
    C.news = C.news.slice(0, 20);
    if (gems) {
      K.S.gems += gems; K.save(true);
      if (K.ui && K.ui.toast) K.ui.toast(C.news[0].name + ' sent you ' + (gems === C.news[0].gems ? gems : 'gifts worth ' + gems) + ' gems');
    }
    return gems > 0;
  };
  const social = (fn, body, after) => guard(async () => {
    if (!ses) return { error: 'Sign in first.' };
    const r = await authed('/rest/v1/rpc/' + fn, body);
    if (r.status === 404) return { error: 'Friends are not switched on for this server yet.' };
    if (!r.ok) return { error: message(r) };
    const out = after ? after(r.data || {}) : { ok: true };
    if (out.ok) await socialSync();
    return out;
  });
  const handle = (v) => String(v || '').trim().replace(/^@/, '').toLowerCase();
  C.refreshSocial = () => guard(async () => { await socialSync(); return { ok: true }; });
  C.setProfile = (name) => {
    const h = handle(name);
    if (!/^[a-z0-9_]{3,20}$/.test(h)) return Promise.resolve({ error: 'A username is 3 to 20 letters, numbers or underscores.' });
    return social('profile_set', { p_handle: h, p_name: K.S.name || 'Coder', p_outfit: K.S.outfit || 'none' }, (d) => (d.ok === false ? { error: 'That username is taken. Try another.' } : { ok: true }));
  };
  C.handleOk = (v) => /^[a-z0-9_]{3,20}$/.test(handle(v));
  /* is a username free? true, false, or null when the server cannot say */
  C.handleFree = async (name) => {
    try { const r = await call('/rest/v1/rpc/handle_free', { p_handle: handle(name) }); return r.ok && typeof r.data === 'boolean' ? r.data : null; } catch (e) { return null; }
  };
  /* anyone's public profile by username, signed in or not */
  C.viewProfile = (name) => guard(async () => {
    const h = handle(name);
    if (!/^[a-z0-9_]{3,20}$/.test(h)) return { error: 'A username is 3 to 20 letters, numbers or underscores.' };
    const r = ses ? await authed('/rest/v1/rpc/profile_view', { p_handle: h }) : await call('/rest/v1/rpc/profile_view', { p_handle: h });
    if (r.status === 404) return { error: 'Profiles are not switched on for this server yet.' };
    if (!r.ok) return { error: message(r) };
    if (!r.data) return { error: 'Nobody has the username @' + h + '.' };
    if (r.data.private) return { error: '@' + h + ' keeps their profile private.' };
    return { ok: true, profile: person(r.data) };
  });
  C.friendAdd = (name) => social('friend_request', { p_handle: handle(name) }, (d) => ({ ok: true, state: d.state === 'friends' ? 'friends' : 'requested' }));
  C.friendRespond = (name, accept) => social('friend_respond', { p_handle: handle(name), p_accept: !!accept });
  C.friendRemove = (name) => social('friend_remove', { p_handle: handle(name) });
  C.GIFTS = [10, 25, 50, 100];
  C.gift = (name, gems) => {
    const n = Math.floor(Number(gems) || 0);
    if (!C.GIFTS.includes(n)) return Promise.resolve({ error: 'Pick a gift size.' });
    if (!K.canPay(n)) return Promise.resolve({ error: 'You do not have that many gems.' });
    return social('gift_send', { p_handle: handle(name), p_gems: n }, () => { if (!K.unlimitedGems()) K.S.gems = Math.max(0, K.S.gems - n); K.S.stats.gifts = (K.S.stats.gifts || 0) + 1; K.checkBadges(); K.save(true); return { ok: true }; });
  };

  /* Brings this computer and the account in line. Returns true when the local save changed. */
  C.sync = async () => {
    if (!C.on || !ses || C.busy) return false;
    if (K.inLesson && K.inLesson()) { C.touch(); return false; }
    C.busy = true; clearTimeout(timer);
    let changed = false;
    try {
      const uid = ses.uid;
      if (K.S.cloudUid && K.S.cloudUid !== uid) {
        /* This computer holds another account's progress: never mix the two. Take this account's save, or start fresh. */
        const got = await authed('/rest/v1/saves?select=data,rev', undefined, 'GET');
        if (!got.ok) throw new Error(message(got));
        const row = Array.isArray(got.data) ? got.data[0] : null;
        setLocal(K.mergeSaves(K.freshSave(), row ? row.data : null, true), uid);
        ses.rev = row ? Number(row.rev) || 0 : 0; changed = true; C.dirty = !row;
      }
      let attach = K.S.cloudUid !== uid;
      if (!attach && !C.dirty) {
        const got = await authed('/rest/v1/saves?select=rev', undefined, 'GET');
        if (!got.ok) throw new Error(message(got));
        const row = Array.isArray(got.data) ? got.data[0] : null;
        if (!row || Number(row.rev) !== ses.rev) C.dirty = true;
      }
      let need = attach || C.dirty;
      for (let tries = 0; need && tries < 4; tries++) {
        const mark = edits;
        const r = await authed('/rest/v1/rpc/save_push', { p_data: payload(), p_base_rev: attach ? 0 : ses.rev });
        if (!r.ok || !r.data) throw new Error(message(r));
        if (!ses) return changed;
        ses.rev = Number(r.data.rev) || 0;
        if (r.data.ok) {
          if (attach) { K.S.cloudUid = uid; K.save(false, true); }
          attach = false; need = false; C.dirty = edits !== mark;
          break;
        }
        /* Another device saved first: merge its copy into ours, and push the result unless the server already has it. */
        const was = stable(payload());
        setLocal(K.mergeSaves(K.S, r.data.data, attach), uid);
        const now = stable(payload());
        if (now !== was) changed = true;
        attach = false;
        need = now !== stable(r.data.data);
        if (!need) C.dirty = edits !== mark;
      }
      ses.unsent = C.dirty ? 1 : 0; keep();
      await reportLeague();
      if (await socialSync()) changed = true;
      C.lastSync = K.now(); C.error = '';
    } catch (e) {
      C.error = (e && e.name === 'TypeError') ? 'Offline. Kodo will sync when you are back online.' : clean((e && e.message) || 'Sync failed.', 200);
    } finally {
      C.busy = false;
    }
    if (changed && K.refreshView) K.refreshView();
    return changed;
  };

  /* Called after every local save: sync a few seconds later, so a burst of saves makes one request. */
  C.touch = () => {
    C.dirty = true; edits++;
    if (!C.on || !ses) return;
    /* remembered on disk, so a change still goes up if the app is closed before the timer fires */
    if (!ses.unsent) { ses.unsent = 1; keep(); }
    clearTimeout(timer);
    timer = setTimeout(() => { C.sync(); }, 4000);
  };

  /* the app is being left or has come back: save now, or look for news from other devices */
  C.wake = () => { if (C.on && ses && (C.dirty || K.now() - C.lastSync > 30000)) C.sync(); };

  C.user = () => (ses ? { email: ses.email, uid: ses.uid } : null);

  /* the username chosen at sign-up is claimed the first time that account signs in, once its email is confirmed */
  const pending = () => { try { const p = JSON.parse(store.getItem(PEND) || 'null'); return p && p.email && p.handle ? p : null; } catch (e) { return null; } };
  const claim = async () => {
    const p = pending(); C.note = '';
    if (!p || !ses || p.email !== ses.email || C.social.off) return;
    try { store.removeItem(PEND); } catch (e) { /* storage blocked */ }
    if (C.social.profile) return;
    const r = await C.setProfile(p.handle);
    if (r.error) C.note = 'The username @' + p.handle + ' could not be set. Choose one in Settings.';
  };
  const finish = async (r) => {
    if (!r.ok) return { error: message(r) };
    if (!adopt(r.data)) return { confirm: true };
    C.error = ''; C.dirty = true;
    await C.sync();
    await claim();
    return { ok: true };
  };
  const guard = async (fn) => {
    if (!C.on) return { error: 'Cloud save is not set up in this build of Kodo.' };
    try { return await fn(); } catch (e) { return { error: 'Could not reach the server. Check your connection and try again.' }; }
  };

  C.signUp = (email, password, name) => guard(async () => {
    const h = handle(name);
    if (h) {
      if (!/^[a-z0-9_]{3,20}$/.test(h)) return { error: 'A username is 3 to 20 letters, numbers or underscores.' };
      if ((await C.handleFree(h)) === false) return { error: 'That username is taken. Try another.' };
      try { store.setItem(PEND, JSON.stringify({ email: email, handle: h })); } catch (e) { /* storage blocked */ }
    }
    const r = await call('/auth/v1/signup', { email: email, password: password });
    /* The server answers a sign-up for an address that already has a confirmed account with a user that has no identities, and sends no email. */
    if (r.ok && r.data && !r.data.access_token && Array.isArray(r.data.identities) && r.data.identities.length === 0) return { error: 'That email already has an account. Sign in, or use Forgot password.' };
    return finish(r);
  });
  /* Sends the sign-up code again. The server answers OK whether or not there is anything to send. */
  C.resend = (email) => guard(async () => {
    const r = await call('/auth/v1/resend', { type: 'signup', email: email });
    return r.ok ? { ok: true } : { error: message(r) };
  });
  /* Sign in with an email address or a username. A username is first turned into its email by the server, which only answers when the password is right. */
  C.signIn = (login, password) => guard(async () => {
    let email = String(login || '').trim();
    if (email.indexOf('@') <= 0) {
      const h = handle(email);
      if (!/^[a-z0-9_]{3,20}$/.test(h)) return { error: 'Enter your email address or your username.' };
      const r = await call('/rest/v1/rpc/login_email', { p_handle: h, p_password: password });
      if (r.status === 404) return { error: 'Signing in with a username is not switched on for this server yet. Use your email.' };
      if (!r.ok || !r.data) return { error: message(r) };
      if (r.data.locked) return { error: 'Too many wrong passwords for that username. Wait 15 minutes, or sign in with your email.' };
      if (!r.data.ok || !r.data.email) return { error: 'Wrong username or password.' };
      email = String(r.data.email);
    }
    return finish(await call('/auth/v1/token?grant_type=password', { email: email.toLowerCase(), password: password }));
  });
  /* The 6-digit code from the confirmation email. */
  C.confirm = (email, code) => guard(async () => finish(await call('/auth/v1/verify', { type: 'signup', email: email, token: code })));
  C.forgot = (email) => guard(async () => {
    const r = await call('/auth/v1/recover', { email: email });
    return r.ok ? { ok: true } : { error: message(r) };
  });
  /* The 6-digit code from the reset email, plus the new password. */
  C.reset = (email, code, password) => guard(async () => {
    const v = await call('/auth/v1/verify', { type: 'recovery', email: email, token: code });
    if (!v.ok || !adopt(v.data)) return { error: v.ok ? 'That code did not work.' : message(v) };
    const u = await authed('/auth/v1/user', { password: password }, 'PUT');
    if (!u.ok) return { error: message(u) };
    C.error = ''; C.dirty = true;
    await C.sync();
    return { ok: true };
  });
  C.signOut = () => guard(async () => {
    if (!ses) return { ok: true };
    await C.sync();
    const token = ses && ses.access;
    ses = null; keep(); K.rivals = null; C.social = noSocial(); C.news = []; clearTimeout(timer);
    if (token) { try { await call('/auth/v1/logout?scope=local', undefined, token); } catch (e) { /* already signed out here */ } }
    return { ok: true };
  });
  C.deleteAccount = () => guard(async () => {
    const r = await authed('/rest/v1/rpc/delete_account', {});
    if (!r.ok) return { error: message(r) };
    ses = null; keep(); K.rivals = null; C.social = noSocial(); C.news = []; clearTimeout(timer);
    K.S.cloudUid = null; K.save(false, true);
    return { ok: true };
  });

  C.start = () => {
    if (!C.on || !store) return;
    setInterval(() => { if (ses) C.sync(); }, 5 * 60000);
    if (typeof window !== 'undefined') window.addEventListener('online', () => { if (ses) C.sync(); });
    try { ses = JSON.parse(store.getItem(KEY) || 'null'); } catch (e) { ses = null; }
    if (!ses || !ses.access || !ses.refresh || !ses.uid) { ses = null; return; }
    if (ses.unsent) C.dirty = true;
    K.rivals = cleanRivals(ses.rivals); C.social = cleanSocial(ses.social);
    setTimeout(() => { C.sync(); }, 800);
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

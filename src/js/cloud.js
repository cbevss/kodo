'use strict';
/* Optional accounts, cloud save and real league rivals through Supabase.
   Everything here is inert until src/js/config.js has a project URL and key.
   The local save stays the source of truth while offline; the cloud copy is merged, never blindly overwritten. */
(function (K) {
  const KEY = 'kodo.cloud.v1';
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
      uid: String(d.user.id), email: clean(d.user.email, 254), rev: old ? old.rev : 0, rivals: old ? old.rivals : null
    };
    keep();
    return true;
  };

  const refresh = () => {
    if (refreshing) return refreshing;
    refreshing = (async () => {
      const r = await call('/auth/v1/token?grant_type=refresh_token', { refresh_token: ses.refresh });
      if (r.ok && adopt(r.data)) return true;
      if (r.status === 400 || r.status === 401 || r.status === 403) {
        ses = null; keep(); K.rivals = null;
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
  const setLocal = (save, uid) => { K.S = save; K.S.cloudUid = uid; K.save(false, true); };

  const reportLeague = async () => {
    const S = K.S; const L = S.league;
    if (!S.onboarded || !L.week) return;
    const r = await authed('/rest/v1/rpc/league_report', { p_week: L.week, p_tier: L.tier, p_xp: L.xp, p_name: S.name || 'Coder', p_outfit: S.outfit || 'none' });
    if (!r.ok || !r.data) return;
    const rivals = cleanRivals({ week: L.week, tier: r.data.tier, rows: r.data.rows });
    if (rivals && ses) { K.rivals = rivals; ses.rivals = rivals; keep(); }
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
      keep();
      await reportLeague();
      C.lastSync = K.now(); C.error = '';
    } catch (e) {
      C.error = (e && e.name === 'TypeError') ? 'Offline. Kodo will sync when you are back online.' : clean((e && e.message) || 'Sync failed.', 200);
    } finally {
      C.busy = false;
    }
    if (changed && K.render && !(K.inLesson && K.inLesson()) && !document.querySelector('.modal')) K.render();
    return changed;
  };

  /* Called after every local save: sync a few seconds later, so a burst of saves makes one request. */
  C.touch = () => {
    C.dirty = true; edits++;
    if (!C.on || !ses) return;
    clearTimeout(timer);
    timer = setTimeout(() => { C.sync(); }, 4000);
  };

  C.user = () => (ses ? { email: ses.email, uid: ses.uid } : null);

  const finish = async (r) => {
    if (!r.ok) return { error: message(r) };
    if (!adopt(r.data)) return { confirm: true };
    C.error = ''; C.dirty = true;
    await C.sync();
    return { ok: true };
  };
  const guard = async (fn) => {
    if (!C.on) return { error: 'Cloud save is not set up in this build of Kodo.' };
    try { return await fn(); } catch (e) { return { error: 'Could not reach the server. Check your connection and try again.' }; }
  };

  C.signUp = (email, password) => guard(async () => finish(await call('/auth/v1/signup', { email: email, password: password })));
  C.signIn = (email, password) => guard(async () => finish(await call('/auth/v1/token?grant_type=password', { email: email, password: password })));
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
    ses = null; keep(); K.rivals = null; clearTimeout(timer);
    if (token) { try { await call('/auth/v1/logout?scope=local', undefined, token); } catch (e) { /* already signed out here */ } }
    return { ok: true };
  });
  C.deleteAccount = () => guard(async () => {
    const r = await authed('/rest/v1/rpc/delete_account', {});
    if (!r.ok) return { error: message(r) };
    ses = null; keep(); K.rivals = null; clearTimeout(timer);
    K.S.cloudUid = null; K.save(false, true);
    return { ok: true };
  });

  C.start = () => {
    if (!C.on || !store) return;
    setInterval(() => { if (ses) C.sync(); }, 5 * 60000);
    if (typeof window !== 'undefined') window.addEventListener('online', () => { if (ses) C.sync(); });
    try { ses = JSON.parse(store.getItem(KEY) || 'null'); } catch (e) { ses = null; }
    if (!ses || !ses.access || !ses.refresh || !ses.uid) { ses = null; return; }
    K.rivals = cleanRivals(ses.rivals);
    setTimeout(() => { C.sync(); }, 800);
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

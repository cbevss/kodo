'use strict';
/* App bootstrap, routing, modals and event wiring. */
(function (K) {
  let route = 'learn';
  let ob = { step: 0, data: { name: '', course: null, goal: 20 } };
  const $ = (id) => document.getElementById(id);

  /* ---------- small UI kit ---------- */
  const ui = K.ui = {};
  let toastT = null; let confirmCb = null;
  ui.toast = (msg) => {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };
  const dialog = (html, cls, over) => '<div class="modal' + (over ? ' over' : '') + '" data-act="modal-bg"><div class="modal-card ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div></div>';
  ui.modal = (html, cls) => { $('modal-root').innerHTML = dialog(html, cls); };
  /* a second dialog on top of an open one; closing it goes back to the one underneath */
  let overFrom = null;
  ui.over = (html, cls) => {
    const root = $('modal-root'); overFrom = document.activeElement;
    root.insertAdjacentHTML('beforeend', dialog(html, cls, !!root.firstElementChild));
  };
  ui.closeModal = () => {
    const over = document.querySelector('.modal.over');
    if (over) over.remove(); else { $('modal-root').innerHTML = ''; confirmCb = null; }
    if (overFrom && overFrom.isConnected) overFrom.focus({ preventScroll: true }); overFrom = null;
  };
  ui.confirm = (title, text, yes, cb, no) => {
    confirmCb = cb;
    ui.modal('<h2>' + K.h(title) + '</h2><p class="muted">' + K.h(text) + '</p><div class="row end"><button class="btn" data-act="close-modal">' + K.h(no || 'Cancel') + '</button><button class="btn danger" data-act="confirm-yes">' + K.h(yes) + '</button></div>');
  };
  ui.noHearts = () => {
    ui.modal('<div class="center">' + K.fox('sad', 170, undefined, 'droop') + '<h2>You are out of hearts</h2><p class="muted">Next heart in about ' + Math.ceil(K.nextHeartMs() / 60000) + ' minutes. Practice is free and earns one back.</p><div class="stack">' +
      '<button class="btn primary" data-act="start" data-mode="practice">Practise to earn a heart</button>' +
      '<button class="btn" data-act="buy" data-what="refill">' + K.icon('gem') + ' Refill for ' + K.PRICES.refill + '</button>' +
      '<button class="btn ghost" data-act="close-modal">Not now</button></div></div>');
  };

  /* ---------- render ---------- */
  /* the desktop title bar takes its colours from the theme; the window buttons are told when they change */
  let barWas = '';
  const hex = (v) => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v).trim()); if (!m) return ''; const h = m[1]; return '#' + (h.length === 3 ? h.replace(/./g, '$&$&') : h).toLowerCase(); };
  const syncBar = () => {
    const host = window.kodoHost; if (!host || !host.customBar || !host.titleBar) return;
    document.documentElement.classList.add('has-bar');
    const cs = getComputedStyle(document.documentElement); const color = hex(cs.getPropertyValue('--rail')); const symbol = hex(cs.getPropertyValue('--rail-text'));
    if (!color || !symbol || barWas === color + symbol) return;
    barWas = color + symbol; Promise.resolve(host.titleBar(color, symbol)).catch(() => {});
  };

  /* when a lesson moves the course on, Kodo hops along the trail from the old stone to the new one */
  const foxAt = () => { const n = document.querySelector('.node.current'); const f = document.querySelector('.here'); if (!n || !f) return null; const r = f.getBoundingClientRect(); return { key: n.dataset.u + ':' + n.dataset.l, x: r.left, y: r.top + $('main').scrollTop }; };
  const walk = (was) => {
    const now = foxAt(); if (!was || !now || was.key === now.key) return;
    const f = document.querySelector('.here'); const quiet = !K.moves();
    document.querySelector('.node.current').scrollIntoView({ block: 'center', behavior: quiet ? 'auto' : 'smooth' });
    if (quiet || Math.abs(was.y - now.y) > 900) return;
    const dx = was.x - now.x; const dy = was.y - now.y; const N = 4; const steps = [];
    for (let i = 0; i <= N * 2; i++) { const t = i / (N * 2); steps.push({ transform: 'translate(' + Math.round(dx * (1 - t)) + 'px,' + Math.round(dy * (1 - t) - (i % 2 ? 26 : 0)) + 'px)' }); }
    f.animate(steps, { duration: 1500, delay: 250, fill: 'backwards', easing: 'linear' });
  };

  /* the desktop title bar, and the tint a phone gives its status bar, follow the colour of the side bar */
  const paintEdges = () => {
    syncBar();
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) { const rail = getComputedStyle(document.documentElement).getPropertyValue('--rail').trim(); if (rail) tc.setAttribute('content', rail); }
  };
  /* the streak fire burns in the dark, whichever theme is on */
  K.night = (on) => { document.documentElement.classList.toggle('night', on); paintEdges(); };

  K.render = () => {
    const S = K.S;
    document.documentElement.dataset.theme = S.settings.theme;
    document.documentElement.classList.toggle('no-motion', !S.settings.motion);
    document.documentElement.classList.toggle('festive', K.festive());
    paintEdges();
    if (K.inLesson()) return;
    if (!S.onboarded || !K.courses[S.course]) { $('app').className = 'app onboarding'; $('app').innerHTML = K.views.onboard(ob.step, ob.data); return; }
    K.tickHearts(); K.ensureQuests(); K.ensureLeague();
    const main = $('main'); const keep = main ? main.scrollTop : 0; const stood = foxAt(); const prev = $('app').dataset.route;
    $('app').className = 'app'; $('app').dataset.route = route;
    $('app').innerHTML = K.views.shell(route);
    if (prev === route) $('main').scrollTop = keep;
    else { document.querySelector('.main-in').classList.add('enter'); if (route === 'learn') { const c = document.querySelector('.node.current'); if (c) c.scrollIntoView({ block: 'center' }); } }
    if (prev === route && route === 'learn') walk(stood);
    const ver = $('ver'); if (ver && K.version) ver.textContent = 'v' + K.version;
    const last = S.league.last;
    if (last && !last.seen && !document.querySelector('.modal')) { last.seen = true; K.save(); ui.modal(K.views.leagueResult(last)); }
  };
  /* A redraw nobody asked for (a sync, the minute timer). It waits while someone is typing, and keeps text not yet saved. */
  let owed = false; const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName); };
  K.refreshView = () => {
    if (K.inLesson()) return;
    if (typing() || document.querySelector('.modal')) { owed = true; return; }
    owed = false; const kept = [...$('app').querySelectorAll('input[id]')].filter((i) => i.value !== i.defaultValue).map((i) => [i.id, i.value]);
    K.render(); kept.forEach((k) => { const i = $(k[0]); if (i) i.value = k[1]; });
  };
  document.addEventListener('focusout', () => { if (owed) setTimeout(() => { if (owed) K.refreshView(); }, 400); });
  const go = (to) => { route = to; ui.closeModal(); K.render(); };
  /* a phone's back button: false means there is nothing left to go back to, so the app may close */
  K.back = () => {
    if (document.querySelector('.modal')) { ui.closeModal(); return true; }
    if (K.inLesson()) { const on = document.querySelector('.l-end #l-next'); if (on) on.click(); else K.lessonAct('l-quit'); return true; }
    if (!K.S.onboarded) { if (!ob.step) return false; ob.step--; K.render(); return true; }
    if (route === 'learn') return false;
    go('learn'); return true;
  };
  /* the map is drawn differently on a phone-width window, so redraw when the window crosses that width */
  let wasNarrow = K.views.narrow();
  window.addEventListener('resize', () => { const n = K.views.narrow(); if (n !== wasNarrow) { wasNarrow = n; if (route === 'learn' && !K.inLesson() && !document.querySelector('.modal')) K.render(); } });

  /* ---------- actions ---------- */
  const A = {
    go: (d) => {
      go(d.to);
      /* the friends list is fetched fresh each time the screen opens */
      if (d.to === 'friends' && K.cloud && K.cloud.on && K.cloud.user()) K.cloud.refreshSocial().then(() => { if (route === 'friends') K.refreshView(); });
    },
    'close-modal': () => ui.closeModal(),
    'modal-bg': (d, ev) => { if (ev.target.classList.contains('modal')) ui.closeModal(); },
    'confirm-yes': () => { const cb = confirmCb; ui.closeModal(); if (cb) cb(); },
    node: (d) => ui.modal(K.views.nodeModal(Number(d.u), Number(d.l))),
    guide: (d) => ui.modal(K.views.guide(Number(d.u)), 'wide'),
    start: (d) => { ui.closeModal(); K.startLesson({ course: K.S.course, unit: Number(d.u || 0), lesson: Number(d.l || 0), mode: d.mode }); },
    jump: (d) => {
      const u = Number(d.u);
      ui.modal('<div class="center">' + K.fox('think', 170, undefined, 'nod') + '<h2>Jump to unit ' + (u + 1) + '?</h2><p class="muted">Pass a short test on the units you would skip. Three mistakes and the test ends. No hearts are used.</p><div class="row center"><button class="btn" data-act="close-modal">Cancel</button><button class="btn primary" data-act="start" data-mode="jump" data-u="' + u + '">Start the test</button></div></div>');
    },
    chest: (d) => {
      const u = Number(d.u); const st = K.cs();
      if (st.chests['u' + u]) { ui.toast('You already opened this chest.'); return; }
      if (!K.unitDone(K.S.course, u)) { ui.toast('Finish every lesson in this unit to open the chest.'); return; }
      const gems = 20 + Math.floor(Math.random() * 31);
      st.chests['u' + u] = 1; K.S.gems += gems; K.S.stats.chests++; K.checkAch(); K.save(true); K.sfx('chest');
      ui.modal('<div class="center"><div class="chest-big">' + K.art('chest', 150, 'shut') + K.art('chestOpen', 150, 'open') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<span class="spill" style="--x:' + (i * 34 - 119) + 'px;--y:' + (-70 - (i * 47) % 60) + 'px;--d:' + (700 + i * 45) + 'ms">' + K.art('gem', 26) + '</span>').join('') + '</div><h2>Unit complete!</h2><p>You found <b>' + gems + ' gems</b> in the chest.</p><button class="btn primary" data-act="close-modal">Collect</button></div>');
      K.render();
    },
    /* the language switcher hangs from the button that opens it */
    'switch-open': (d, ev) => {
      if (document.querySelector('.modal.drop')) { ui.closeModal(); return; }
      ui.modal(K.views.switcher()); const m = document.querySelector('.modal'); m.classList.add('drop');
      const b = ev.target.closest('.switch').getBoundingClientRect(); const nar = K.views.narrow();
      m.style.setProperty('--dy', Math.round(nar ? $('main').getBoundingClientRect().top : b.top) + 'px'); m.style.setProperty('--dx', Math.round(nar ? 0 : b.right + 14) + 'px');
    },
    'score-open': (d) => { if (K.courses[d.id]) ui.modal(K.views.scoreModal(d.id)); },
    /* the map opens at the next lesson of the language picked, not where the last one was scrolled to */
    'pick-course': (d) => { if (!K.courses[d.id]) return; const same = d.id === K.S.course && route === 'learn'; if (!same) { K.S.course = d.id; K.cs(d.id); K.views.sec = null; K.save(true); $('app').dataset.route = ''; K.sfx('tap'); } go('learn'); },
    /* tap Kodo and Kodo answers */
    poke: (d, ev) => {
      const b = ev.target.closest('.fox-btn'); if (!b) return; const old = b.querySelector('.kodo'); const h = Number(old.getAttribute('height')) || 120;
      const r = K.pick([['wow', 'hop', 'Hee hee!'], ['wink', 'shakeno', 'That tickles!'], ['cheer', 'party', 'Let us go!'], ['happy', 'hop', 'Hello, ' + (K.S.name || 'friend') + '!']]);
      b.innerHTML = K.fox(r[0], h, undefined, r[1]); K.sfx('pick'); K.buzz(10);
      const say = b.parentNode.querySelector('.say'); if (say) say.textContent = r[2];
    },
    sections: () => ui.modal(K.views.sections(), 'wide'),
    sec: (d) => { ui.closeModal(); K.views.sec = { cid: K.S.course, i: Number(d.i) }; K.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; },
    place: (d) => {
      const s = Number(d.s); const cid = K.S.course;
      if (!s) { K.place(cid, 0); K.save(true); K.views.sec = null; K.render(); return; }
      K.startLesson({ course: cid, mode: 'place', section: s, unit: 0, lesson: 0 });
    },
    claim: (d) => { const g = K.claimQuest(Number(d.i)); if (g) { K.checkAch(); K.save(true); K.sfx('chest'); ui.toast('+' + g + ' gems'); K.render(); } },
    'claim-month': () => {
      const m = K.S.month; if (m.claimed || m.done < K.MONTH_TARGET) return;
      m.claimed = true; K.S.gems += 300; K.S.stats.months = (K.S.stats.months || 0) + 1; K.checkAch(); K.save(true); K.sfx('chest'); ui.toast('Monthly badge earned! +300 gems'); K.render();
    },
    buy: (d) => {
      const err = K.buy(d.what);
      if (err) { ui.toast(err); return; }
      K.checkAch(); K.save(true); K.sfx('buy'); ui.closeModal(); K.render();
    },
    toggle: (d) => { K.S.settings[d.key] = d.key === 'festive' ? K.S.settings.festive === false : !K.S.settings[d.key]; K.save(true); K.render(); if (d.key === 'sound') K.sfx('correct'); },
    theme: (d) => { K.S.settings.theme = d.t; K.save(true); K.render(); },
    'upd-toggle': () => {
      const on = K.S.settings.updates === false; K.S.settings.updates = on; K.save(true);
      if (on) window.kodoHost.updateCheck(true, false).catch(() => {}); else window.kodoHost.updateAuto(false).catch(() => {});
      K.render();
    },
    'upd-check': () => { window.kodoHost.updateCheck(K.S.settings.updates !== false, true).catch(() => {}); },
    'upd-install': async () => {
      if (K.inLesson()) { ui.toast('Finish this lesson first.'); return; }
      K.save();
      const ok = await window.kodoHost.updateInstall().catch(() => false);
      if (!ok) ui.toast('The update is not ready yet.');
    },
    'upd-hide': () => { K.updateHidden = K.update && K.update.version; K.render(); },
    goal: (d) => { K.S.dailyGoal = Number(d.n); K.save(true); K.render(); },
    'save-name': () => { const v = $('name-in').value.trim(); if (!v) { ui.toast('Type a name first.'); return; } K.S.name = v.slice(0, 20); K.save(true); ui.toast('Saved.'); K.render(); },
    'dismiss-freeze': () => { K.S.frozeNote = 0; K.save(true); K.render(); },
    export: async () => {
      if (!window.kodoHost) { ui.toast('Export is only available in the installed app.'); return; }
      const r = await window.kodoHost.exportSave(K.exportText());
      if (r && r.ok) ui.toast('Progress exported.'); else if (r && r.error) ui.toast('Export failed: ' + r.error);
    },
    import: async () => {
      if (!window.kodoHost) { ui.toast('Import is only available in the installed app.'); return; }
      const r = await window.kodoHost.importSave();
      if (!r || !r.ok) { if (r && r.error) ui.toast('Import failed: ' + r.error); return; }
      try { K.importText(r.text); ui.toast('Progress imported.'); route = 'learn'; K.render(); }
      catch (e) { ui.toast('That file is not a valid Kodo save.'); }
    },
    'soc-profile': async () => {
      const say = (m) => { const el = $('soc-msg'); if (el) el.textContent = m; };
      say('One moment…');
      const r = await K.cloud.setProfile($('soc-handle').value);
      if (r.error) { say(r.error); return; }
      ui.toast('Profile created.'); K.render();
    },
    'soc-add': async () => {
      const say = (m) => { const el = $('soc-msg'); if (el) el.textContent = m; };
      const v = $('soc-add-in').value.trim(); if (!v) { say('Type a username first.'); return; }
      say('One moment…');
      const r = await K.cloud.friendAdd(v);
      if (r.error) { say(r.error); return; }
      ui.toast(r.state === 'friends' ? 'You are now friends.' : 'Request sent.'); K.render();
    },
    'soc-respond': async (d) => {
      const r = await K.cloud.friendRespond(d.h, d.ok === '1');
      ui.toast(r.error || (d.ok === '1' ? 'You are now friends.' : 'Request declined.')); K.render();
    },
    'soc-remove': (d) => {
      const run = async () => { const r = await K.cloud.friendRemove(d.h); ui.toast(r.error || (d.sent ? 'Request withdrawn.' : 'Friend removed.')); K.render(); };
      if (d.sent) run(); else ui.confirm('Remove ' + (d.n || 'this friend') + '?', 'Your streak together ends. You can add each other again later.', 'Remove friend', run);
    },
    'soc-view': (d) => { const h = K.views.friendModal(d.h); if (h) ui.modal(h, 'wide'); else A['profile-open'](d); },
    /* anyone's profile by username: looked up fresh each time */
    'profile-open': async (d) => {
      if (!K.cloud || !K.cloud.on) { ui.toast('Profiles need Kodo\'s online service.'); return; }
      const r = await K.cloud.viewProfile(d.h);
      if (r.error) { const el = $('soc-msg'); if (el) el.textContent = r.error; else ui.toast(r.error); return; }
      ui.modal(K.views.personModal(r.profile), 'wide');
    },
    'soc-lookup': () => {
      const v = $('soc-add-in').value.trim(); const el = $('soc-msg');
      if (!v) { if (el) el.textContent = 'Type a username first.'; return; }
      if (el) el.textContent = 'One moment…';
      A['profile-open']({ h: v }).then(() => { const e2 = $('soc-msg'); if (e2 && e2.textContent === 'One moment…') e2.textContent = ''; });
    },
    'soc-add-h': async (d) => {
      const say = (m) => { const el = $('soc-msg'); if (el) el.textContent = m; };
      say('One moment…');
      const r = await K.cloud.friendAdd(d.h);
      if (r.error) { say(r.error); return; }
      ui.closeModal(); ui.toast(r.state === 'friends' ? 'You are now friends.' : 'Request sent.'); K.render();
    },
    'badge-open': (d) => {
      const mine = d.mine === '1'; const top = K.ladderTop(d.id); const special = d.id.indexOf('s:') === 0;
      ui.over(K.views.badgeModal({ id: d.id, top: d.on !== '1' ? '' : mine && !special ? top : d.id, mine: mine }), 'badge');
      const f = document.querySelector('.bdlg .blv.on') || document.querySelector('.bdlg .btn'); if (f) f.focus({ preventScroll: true });
    },
    'badge-level': (d) => {
      $('bd-info').innerHTML = K.views.badgeInfo({ id: d.id, top: d.top, mine: d.mine === '1' }); K.sfx('tap');
      document.querySelectorAll('.blv').forEach((b) => { const on = b.dataset.id === d.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    },
    'pins-open': () => ui.modal(K.views.pinModal(), 'wide'),
    'pin-toggle': (d) => {
      if (!K.togglePin(d.id)) { ui.toast('You can pin ' + K.MAX_PINS + ' badges. Unpin one first.'); return; }
      K.save(true); const pins = K.myPins();
      document.querySelectorAll('.pinpick').forEach((b) => { const on = pins.includes(b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      const n = $('pin-n'); if (n) n.textContent = pins.length + ' of ' + K.MAX_PINS;
    },
    'pins-done': () => { ui.closeModal(); K.render(); },
    'copy-link': async (d) => {
      const url = 'https://kodofox.com/app/?u=' + encodeURIComponent(d.h);
      try { await navigator.clipboard.writeText(url); ui.toast('Profile link copied.'); } catch (e) { ui.toast(url); }
    },
    'save-handle': async () => {
      const say = (m) => { const el = $('handle-msg'); if (el) el.textContent = m; };
      const v = $('handle-in').value; const cur = K.cloud.social.profile;
      if (!K.cloud.handleOk(v)) { say('A username is 3 to 20 letters, numbers or underscores.'); return; }
      if (cur && cur.handle === v.trim().replace(/^@/, '').toLowerCase()) { say('That is already your username.'); return; }
      say('One moment…');
      const r = await K.cloud.setProfile(v);
      if (r.error) { say(r.error); return; }
      ui.toast('Username saved.'); K.render();
    },
    'soc-gift-open': (d) => { const h = K.views.giftModal(d.h); if (h) ui.modal(h); },
    'soc-gift': async (d) => {
      const say = (m) => { const el = $('gift-msg'); if (el) el.textContent = m; };
      document.querySelectorAll('[data-act="soc-gift"]').forEach((b) => { b.disabled = true; });
      say('Sending…');
      const r = await K.cloud.gift(d.h, Number(d.n));
      if (r.error) { say(r.error); if ($('gift-msg')) ui.modal(K.views.giftModal(d.h)), say(r.error); return; }
      ui.closeModal(); K.sfx('buy'); ui.toast(d.n + ' gems sent.'); K.render();
    },
    'acc-open': (d) => { ui.modal(K.views.account(d.mode, d.email || '')); const f = $('acc-handle') || $('acc-email') || $('acc-code'); if (f) f.focus(); },
    'acc-submit': async (d) => {
      const mode = d.mode; const val = (id) => ($(id) ? $(id).value.trim() : '');
      const email = (val('acc-email') || d.email || '').toLowerCase(); const pass = $('acc-pass') ? $('acc-pass').value : ''; const code = val('acc-code').replace(/\s+/g, '');
      const say = (m) => { const el = $('acc-msg'); if (el) el.textContent = m; };
      const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email); const uname = val('acc-handle');
      if (mode === 'in') { if (!isEmail && !K.cloud.handleOk(email)) { say('Enter your email address or your username.'); return; } }
      else if (!isEmail) { say('Enter your email address.'); return; }
      if (mode === 'up' && !K.cloud.handleOk(uname)) { say('Choose a username: 3 to 20 letters, numbers or underscores.'); return; }
      if ((mode === 'in' || mode === 'up' || mode === 'reset') && pass.length < 8) { say('Use a password of at least 8 characters.'); return; }
      if ((mode === 'code' || mode === 'reset') && !/^[0-9]{6,10}$/.test(code)) { say('Enter the code from the email.'); return; }
      const btn = document.querySelector('[data-act="acc-submit"]'); if (btn) btn.disabled = true;
      say('One moment…');
      const C = K.cloud;
      const r = mode === 'in' ? await C.signIn(email, pass) : mode === 'up' ? await C.signUp(email, pass, uname) : mode === 'code' ? await C.confirm(email, code) :
        mode === 'forgot' ? await C.forgot(email) : await C.reset(email, code, pass);
      if (!document.querySelector('.acc')) { if (r.ok) K.render(); return; }
      if (r.error) { say(r.error); if (btn) btn.disabled = false; return; }
      if (r.confirm) { A['acc-open']({ mode: 'code', email: email }); return; }
      if (mode === 'forgot') { A['acc-open']({ mode: 'reset', email: email }); return; }
      ui.closeModal(); route = 'learn'; K.render();
      ui.toast(C.error ? 'Signed in. ' + C.error : C.note ? 'Signed in. ' + C.note : 'Signed in. Your progress is saved online.');
    },
    'acc-resend': async (d) => {
      const say = (m) => { const el = $('acc-msg'); if (el) el.textContent = m; };
      const btn = document.querySelector('[data-act="acc-resend"]'); if (btn) btn.disabled = true;
      say('Sending…');
      const r = d.mode === 'reset' ? await K.cloud.forgot(d.email) : await K.cloud.resend(d.email);
      say(r.error || 'Sent. If nothing arrives in a few minutes, check the address and your junk folder.');
      setTimeout(() => { const b = document.querySelector('[data-act="acc-resend"]'); if (b) b.disabled = false; }, 30000);
    },
    'acc-sync': async () => { ui.toast('Syncing…'); await K.cloud.sync(); ui.toast(K.cloud.error || 'Everything is saved online.'); K.render(); },
    'acc-out': async () => { await K.cloud.signOut(); ui.toast('Signed out. Your progress stays on this device.'); K.render(); },
    'acc-delete': () => ui.confirm('Delete your account?', 'This erases your Kodo account, its online save and your league scores for good. Progress on this device stays.', 'Delete account', async () => {
      const r = await K.cloud.deleteAccount();
      ui.toast(r.error ? 'Could not delete the account: ' + r.error : 'Account deleted.'); K.render();
    }),
    reset: () => {
      const cid = K.S.course; const name = K.courses[cid].name;
      ui.confirm('Reset ' + name + ' progress?', 'This erases your ' + name + ' lessons, chests and legendary marks on this device' + (K.cloud && K.cloud.user() ? ' and in your online save' : '') + '. Your other languages, XP, streak, gems and badges are kept. It cannot be undone.', 'Reset ' + name, () => {
        K.resetCourse(cid); K.views.sec = null; route = 'learn'; K.render(); ui.toast(name + ' is back at the start.');
      });
    },
    'ob-next': () => { ob.step++; K.render(); },
    'ob-name': () => { const v = $('ob-name').value.trim(); if (!v) { ui.toast('Kodo needs something to call you.'); return; } ob.data.name = v.slice(0, 20); ob.step++; K.render(); },
    'ob-course': (d) => { ob.data.course = d.id; K.sfx('tap'); K.render(); },
    'ob-goal': (d) => { ob.data.goal = Number(d.n); K.sfx('tap'); K.render(); },
    'ob-done': () => {
      const S = K.S; S.name = ob.data.name; S.course = ob.data.course; S.dailyGoal = ob.data.goal; S.onboarded = true; S.joined = K.today();
      K.cs(S.course); K.ensureQuests(); K.ensureLeague(); K.save(true); route = 'learn'; K.render();
    }
  };

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act]');
    if (t && t.disabled) return;
    if (t) {
      const act = t.dataset.act;
      if (act.indexOf('l-') === 0) { K.lessonAct(act); return; }
      if (A[act]) { A[act](t.dataset, ev); return; }
    }
    if (K.inLesson() && !document.querySelector('.modal')) K.lessonClick(ev.target);
  });
  document.addEventListener('input', (ev) => K.lessonInput(ev.target));
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { if (document.querySelector('.modal')) ui.closeModal(); else if (K.inLesson()) K.back(); return; }
    if ((ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && ev.target.classList && ev.target.classList.contains('blv')) {
      const to = ev.key === 'ArrowRight' ? ev.target.nextElementSibling : ev.target.previousElementSibling; ev.preventDefault(); if (to) { to.focus(); to.click(); } return;
    }
    if (K.lessonKeydown(ev)) return;
    if (ev.key === 'Enter') {
      if (ev.target.closest && ev.target.closest('.acc')) { const b = document.querySelector('[data-act="acc-submit"]'); if (b && !b.disabled) A['acc-submit'](b.dataset); }
      else if (ev.target.id === 'ob-name') A['ob-name']();
      else if (ev.target.id === 'name-in') A['save-name']();
      else if (ev.target.id === 'handle-in') A['save-handle']();
    }
  });

  /* ---------- reminders ---------- */
  const remind = () => {
    const S = K.S;
    if (!S.onboarded || !S.settings.reminders || K.inLesson()) return;
    const hour = new Date(K.now()).getHours();
    if (hour < 19 || K.todayXp() > 0 || S.lastRemind === K.today()) return;
    S.lastRemind = K.today(); K.save();
    try {
      new Notification('Kodo', { body: S.streak > 0 ? 'Your ' + S.streak + '-day streak is waiting. One quick lesson keeps it alive.' : 'Got five minutes? One quick lesson today.' });
    } catch (e) { /* notifications unavailable */ }
  };

  /* ---------- boot ---------- */
  /* iOS ignores the viewport's "no zoom", so pinches and double taps are turned away here as well */
  const noZoom = () => {
    const stop = (ev) => { ev.preventDefault(); };
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, stop, { passive: false }));
    document.addEventListener('touchmove', (ev) => { if (ev.touches && ev.touches.length > 1) ev.preventDefault(); }, { passive: false });
    /* only on plain page: a second quick tap on a button is a real tap, and styles.css already stops it from zooming */
    let last = 0;
    document.addEventListener('touchend', (ev) => { const t = Date.now(); if (t - last < 320 && !(ev.target.closest && ev.target.closest('button, a, label, input, select, textarea'))) ev.preventDefault(); last = t; }, { passive: false });
  };

  /* An iPhone lays its keyboard over the page without telling the layout, which hides the Check button. While it is up, a
     lesson or dialog is fitted to the part of the screen that is still visible. */
  const keyboard = () => {
    const vv = window.visualViewport; if (!vv) return; const root = document.documentElement;
    const fit = () => {
      const up = vv.scale < 1.05 && window.innerHeight - vv.height > 120; root.classList.toggle('kb', up);
      if (up) { root.style.setProperty('--vt', Math.round(vv.offsetTop) + 'px'); root.style.setProperty('--vh', Math.round(vv.height) + 'px'); }
    };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
  };

  K.boot = () => {
    noZoom();
    K.load(); if (K.recoverLost()) K.save(true, true); if (K.cloud) K.cloud.start(); K.tickHearts(); K.checkStreak();
    if (K.S.onboarded) { K.ensureQuests(); K.ensureLeague(); }
    K.save(); K.render();
    /* a profile link: kodofox.com/app/?u=username opens that learner's profile */
    try { const u = new URLSearchParams(window.location.search).get('u'); if (u && /^@?[A-Za-z0-9_]{3,20}$/.test(u)) A['profile-open']({ h: u }); } catch (e) { /* no address to read */ }
    if (window.kodoHost) window.kodoHost.version().then((v) => { K.version = v; const el = $('ver'); if (el) el.textContent = 'v' + v; }).catch(() => {});
    if (window.kodoHost && window.kodoHost.updateCheck) {
      const got = (u) => {
        if (!u) return;
        const was = K.update; K.update = u;
        /* progress ticks only touch the one line; anything else redraws when it is safe to */
        if (was && was.state === 'downloading' && u.state === 'downloading') { const el = $('upd-text'); if (el) el.textContent = 'Downloading Kodo ' + (u.version || '') + '… ' + (u.percent || 0) + '%'; return; }
        K.refreshView();
      };
      window.kodoHost.onUpdate(got);
      window.kodoHost.updateState().then((u) => {
        got(u);
        if (K.S.settings.updates !== false) setTimeout(() => { window.kodoHost.updateCheck(true, false).catch(() => {}); }, 5000);
      }).catch(() => {});
    }
    const fresh = () => { if (K.S.onboarded && !K.inLesson()) { K.checkStreak(); K.refreshView(); } };
    setInterval(fresh, 60000);
    /* a phone keeps the app asleep for hours: catch up the moment it is opened again, and save before it is left */
    document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); if (K.cloud) K.cloud.wake(); });
    keyboard();
    setInterval(remind, 10 * 60000); setTimeout(remind, 15000);
  };
  document.addEventListener('DOMContentLoaded', K.boot);
})(window.K);

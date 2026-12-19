'use strict';
/* Screen renderers. Each returns an HTML string; app.js wires the events. */
(function (K) {
  const V = K.views = {};

  /* ---------- the map ----------
     Each unit is one map sheet, 640 by 230. The terrain is drawn from a seed so a unit always looks the same;
     the course (start triangle, five controls, finish) is overprinted on top, as on an orienteering map. */
  /* the sheet is 640 wide on a desktop and 360 on a phone, where the course zigzags straight down the map, one control to a step */
  let MW = 640; const MH0 = 230; const ROW = 190; const NW = 360; const NSTEP = 88; const NPAD = 56;
  V.narrow = () => typeof window !== 'undefined' && window.innerWidth <= 700;
  const ROUTES = [
    [[48, 172], [136, 96], [232, 150], [326, 84], [420, 146], [512, 86], [592, 146]],
    [[48, 66], [134, 148], [230, 86], [324, 150], [420, 90], [512, 150], [592, 92]],
    [[46, 120], [128, 84], [224, 140], [318, 84], [414, 148], [508, 96], [592, 150]],
    [[48, 178], [140, 150], [222, 84], [320, 128], [412, 82], [506, 140], [590, 90]]
  ];
  /* A unit with more lessons than one row holds gets a taller sheet, and its course runs down the map in rows,
     left to right and then back again. n is the number of lessons on the map, review included. */
  const sheetH = (n, nar) => (nar ? NPAD * 2 + (n + 1) * NSTEP : MH0 + (rowsFor(n) - 1) * ROW);
  const rowsFor = (n, nar) => (nar ? Math.max(1, Math.round((NPAD * 2 + (n + 1) * NSTEP) / 330)) : n + 2 <= 7 ? 1 : Math.ceil((n + 2) / 6));
  const route = (ui, n, nar) => {
    const M = n + 2; const rows = rowsFor(n, nar); const pts = [];
    if (nar) {
      const r = K.rng('route:n:' + ui + ':' + n);
      const flip = ui % 2;
      for (let i = 0; i < M; i++) pts.push([Math.round(((i + flip) % 2 ? NW - 96 : 96) + (r() - .5) * 36), Math.round(NPAD + i * NSTEP + (r() - .5) * 10)]);
      return pts;
    }
    if (rows === 1 && M === 7) return ROUTES[ui % ROUTES.length];
    const r = K.rng('route:' + ui + ':' + n); const per = Math.ceil(M / rows);
    for (let i = 0; i < M; i++) {
      const row = Math.floor(i / per); const col = i % per; const back = row % 2 === 1;
      const t = per > 1 ? col / (per - 1) : 0; const x = 52 + (back ? 1 - t : t) * (MW - 104);
      const high = (col + row + ui) % 2 === 0; const y = row * ROW + (high ? 84 : 150) + (r() - .5) * 16;
      pts.push([Math.round(x), Math.round(y)]);
    }
    return pts;
  };
  const f1 = (n) => n.toFixed(1);
  /* the ring round a lesson taken in parts: one arc for each part, drawn solid once that part is done */
  const ring = (n, done) => {
    const R = 25; const C = 30; const gap = n > 3 ? 20 : 26; const span = 360 / n - gap; let h = '';
    const at = (deg) => { const a = (deg - 90) * Math.PI / 180; return f1(C + R * Math.cos(a)) + ' ' + f1(C + R * Math.sin(a)); };
    for (let i = 0; i < n; i++) { const a = i * 360 / n + gap / 2; h += '<path' + (i < done ? ' class="on"' : '') + ' d="M' + at(a) + 'A' + R + ' ' + R + ' 0 ' + (span > 180 ? 1 : 0) + ' 1 ' + at(a + span) + '"/>'; }
    return '<svg class="ring" viewBox="0 0 60 60" aria-hidden="true">' + h + '</svg>';
  };
  const loop = (pts) => {
    const n = pts.length; const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = 'M' + mid(pts[n - 1], pts[0]).map(f1).join(' ');
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += 'Q' + f1(pts[i][0]) + ' ' + f1(pts[i][1]) + ' ' + f1(m[0]) + ' ' + f1(m[1]); }
    return d + 'Z';
  };
  const shape = (r) => ({ p1: r() * 6.28, p2: r() * 6.28, n1: 2 + Math.floor(r() * 2), n2: 4 + Math.floor(r() * 3), sx: 1.15 + r() * .5 });
  const blob = (sh, cx, cy, rad, wob) => {
    const pts = [];
    for (let i = 0; i < 26; i++) { const t = i / 26 * 6.2832; const R = rad * (1 + wob * Math.sin(sh.n1 * t + sh.p1) + wob * .55 * Math.sin(sh.n2 * t + sh.p2)); pts.push([cx + R * Math.cos(t) * sh.sx, cy + R * Math.sin(t)]); }
    return loop(pts);
  };
  const terrain = (seed, P, H, nrows) => {
    const MH = H || MH0; const rows = nrows || 1; const band = MH / rows;
    const r = K.rng('map:' + seed); let h = '';
    /* of eight candidate spots take the one farthest from every control, so no pond sits under a circle */
    const at = () => {
      let best = null; let bd = -1;
      for (let i = 0; i < 8; i++) {
        const c = [40 + r() * (MW - 80), 20 + r() * (MH - 40)]; let d = 1e9;
        (P || []).forEach((p) => { d = Math.min(d, Math.hypot(p[0] - c[0], p[1] - c[1])); });
        if (d > bd) { bd = d; best = c; }
      }
      return best;
    };
    let p = at(); h += '<path class="m-open" d="' + blob(shape(r), p[0], p[1], 34 + r() * 22, .22) + '"/>';
    for (let i = 0; i < 3 * rows; i++) { p = at(); h += '<path class="' + (i % 3 ? 'm-veg' : 'm-veg2') + '" d="' + blob(shape(r), p[0], p[1], 30 + r() * 34, .26) + '"/>'; }
    p = at(); h += '<path class="m-water" d="' + blob(shape(r), p[0], p[1], 16 + r() * 16, .2) + '"/>';
    for (let k = 0; k < 3 * rows; k++) {
      p = at(); const sh = shape(r); const rings = 4 + Math.floor(r() * 3); const step = 15 + r() * 7;
      for (let i = 1; i <= rings; i++) h += '<path class="m-ctr' + (i % 4 === 0 ? ' idx' : '') + '" d="' + blob(sh, p[0], p[1], i * step, .16) + '"/>';
    }
    for (let k = 0; k < rows; k++) {
      let d = ''; const y0 = k * band + 30 + r() * Math.max(20, band - 60); const a = 14 + r() * 18; const ph = r() * 6.28;
      for (let x = -10; x <= MW + 10; x += 20) d += (d ? 'L' : 'M') + x + ' ' + f1(y0 + a * Math.sin(x / 70 + ph) + a * .4 * Math.sin(x / 23 + ph * 2));
      h += '<path class="m-path" d="' + d + '"/>';
    }
    for (let x = 70; x < MW; x += 150) h += '<path class="m-north" d="M' + x + ' 0V' + MH + '"/>';
    return h;
  };
  const leg = (a, b, ra, rb, ahead) => {
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const len = Math.sqrt(dx * dx + dy * dy) || 1; const ux = dx / len; const uy = dy / len;
    return '<path class="c-leg' + (ahead ? ' ahead' : '') + '" d="M' + f1(a[0] + ux * ra) + ' ' + f1(a[1] + uy * ra) + 'L' + f1(b[0] - ux * rb) + ' ' + f1(b[1] - uy * rb) + '"/>';
  };
  const startMark = (a, b, ahead) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); let pts = '';
    for (let i = 0; i < 3; i++) { const t = ang + i * 2.0944; pts += f1(a[0] + 15 * Math.cos(t)) + ',' + f1(a[1] + 15 * Math.sin(t)) + ' '; }
    return '<polygon class="c-start' + (ahead ? ' ahead' : '') + '" points="' + pts.trim() + '"/>';
  };

  const lum = (hex) => { const n = parseInt(String(hex).replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); };
  K.badge = (c, size) => '<span class="lang-badge" style="--bc:' + c.color + ';--bi:' + (1.05 / (lum(c.color) + .05) >= 4.5 ? '#fff' : '#16201a') + ';--bs:' + (size || 44) + 'px">' + K.h(c.badge) + '</span>';
  /* one progress bar everywhere: an ink bar on a pale track */
  const bar = (frac) => '<div class="bar"><i style="width:' + Math.round(K.clamp(frac, 0, 1) * 100) + '%"></i></div>';
  /* a map scale bar: the daily goal is a distance to cover */
  const scale = (val, max, unit) => '<div class="scale" role="img" aria-label="' + val + ' of ' + max + ' ' + unit + '"><i style="width:' + Math.round(K.clamp(val / max, 0, 1) * 100) + '%"></i></div><div class="scale-n"><span>0</span><b>' + val + ' ' + unit + '</b><span>' + max + '</span></div>';
  const hm = (ms) => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm'; };
  const dh = (ms) => { const h = Math.floor(ms / 3600000); return h >= 24 ? Math.floor(h / 24) + 'd ' + (h % 24) + 'h' : h + 'h ' + Math.floor((ms % 3600000) / 60000) + 'm'; };

  /* ---------- shell ---------- */
  const NAV = [['learn', 'map', 'Learn'], ['practice', 'dumbbell', 'Practice'], ['courses', 'swap', 'Languages'], ['leagues', 'shield', 'Leagues'], ['quests', 'target', 'Quests'], ['friends', 'users', 'Friends'], ['shop', 'shop', 'Shop'], ['profile', 'user', 'Profile'], ['settings', 'gear', 'Settings']];

  V.shell = (route) => {
    const S = K.S;
    let nav = '';
    NAV.forEach((n) => { nav += '<button class="nav' + (route === n[0] ? ' on' : '') + '" data-act="go" data-to="' + n[0] + '">' + K.icon(n[1]) + '<span>' + n[2] + '</span></button>'; });
    const view = (V[route] || V.learn)();
    const next = K.nextHeartMs();
    const led = (cls, to, icon, label, val, title) => '<button class="stat ' + cls + '" data-act="go" data-to="' + to + '" title="' + title + '">' + K.icon(icon) + '<span>' + label + '</span><b>' + val + '</b></button>';
    const ledger = '<div class="ledger">' + led('flame' + (K.streakDoneToday() ? ' lit' : ''), 'profile', 'flame', 'Streak', S.streak, 'Day streak') +
      led('gem', 'shop', 'gem', 'Gems', K.gemsText(), K.unlimitedGems() ? 'Unlimited gems' : 'Gems') + (K.unlimitedHearts() ? led('heart', 'learn', 'heart', 'Hearts', '&infin;', 'Unlimited hearts') : led('heart', 'shop', 'heart', 'Hearts', S.hearts, next ? 'Next heart in ' + hm(next) : 'Hearts are full')) + '</div>';
    return '<nav class="side" aria-label="Main"><div class="logo">' + K.mascot('idle', 42, 'none') + '<b>kodo</b></div>' + nav + ledger + '</nav>' +
      '<main class="main" id="main"><div class="main-in">' + V.updateBar() + view + '</div></main>' +
      '<aside class="rail" aria-label="Legend">' + V.rail() + '</aside>';
  };

  V.rail = () => {
    const S = K.S;
    let h = '';
    if (K.boostOn()) h += '<div class="card boost">' + K.icon('bolt') + '<div><b>Double XP is on</b><span>' + hm(S.boostUntil - K.now()) + ' left</span></div></div>';
    if (S.frozeNote) h += '<div class="card freeze">' + K.icon('snow') + '<div><b>Streak freeze used</b><span>It covered ' + S.frozeNote + ' missed day' + (S.frozeNote > 1 ? 's' : '') + '.</span></div><button class="iconbtn sm" data-act="dismiss-freeze" title="Dismiss">' + K.icon('x') + '</button></div>';
    const tx = K.todayXp();
    h += '<div class="card"><div class="card-h"><b>Today</b><button class="link" data-act="go" data-to="settings">Change goal</button></div><div class="goal">' +
      scale(tx, S.dailyGoal, 'XP') +
      '<p>' + (tx >= S.dailyGoal ? 'Goal reached for today.' : (S.dailyGoal - tx) + ' XP to go.') + '</p></div></div>';
    h += V.controlSheet();
    const k = (cls, inner, text) => '<li><i class="kd ' + cls + '">' + inner + '</i>' + text + '</li>';
    h += '<div class="card"><div class="card-h"><b>Map key</b></div><ul class="mapkey">' +
      '<li><svg class="kd-start" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 21 19.5H3z"/></svg>Start of a unit</li>' +
      k('done', K.icon('check'), 'Lesson done') + k('current', K.icon('play'), 'Your next lesson') + k('locked', '', 'Locked lesson') +
      k('legend', K.icon('crown'), 'Legendary') + k('chest', '', 'Unit chest') +
      '<li class="wide"><i class="kd parts">' + ring(3, 1) + '</i>A lesson in parts: one arc fills for each part you finish</li></ul></div>';
    return h;
  };

  /* ---------- learn ---------- */
  /* The control sheet: the current unit's lessons as rows, the same controls as on the map. */
  V.controlSheet = () => {
    const cid = K.S.course; const c = K.courses[cid]; const st = K.cs(cid); const pos = K.position(cid);
    if (K.needsPlacement(cid)) return '';
    const ui = Math.min(pos.u, c.units.length - 1); const u = c.units[ui];
    let h = '<div class="card"><div class="card-h"><b>Unit ' + (ui + 1) + ': ' + K.h(u.t) + '</b><button class="link" data-act="guide" data-u="' + ui + '">Notes</button></div><div class="sheet-rows">';
    for (let l = 0; l < K.unitLen(cid, ui); l++) {
      const done = K.lessonDone(cid, ui, l); const legend = st.legend[K.lessonKey(ui, l)]; const current = pos.u === ui && pos.l === l;
      const cls = legend ? 'legend' : done ? 'done' : current ? 'current' : 'locked';
      const state = legend ? K.icon('crown') : done ? K.icon('check') : current ? 'Start' : K.icon('lock');
      h += '<button class="srow ' + cls + '" data-act="node" data-u="' + ui + '" data-l="' + l + '"><span class="n">' + K.lessonNo(cid, ui, l) + '</span><span class="t">' + K.h(K.lessonTitle(cid, ui, l)) + '</span><span class="s">' + state + '</span></button>';
    }
    const open = st.chests['u' + ui]; const ready = K.unitDone(cid, ui) && !open;
    h += '<button class="srow ' + (open ? 'done' : ready ? 'current' : 'locked') + '" data-act="chest" data-u="' + ui + '"><span class="n">' + K.icon('chest') + '</span><span class="t">Unit chest</span><span class="s">' + (open ? K.icon('check') : ready ? 'Open' : K.icon('lock')) + '</span></button>';
    return h + '</div></div>';
  };

  /* the languages this learner has started, one click apart */
  V.courseStrip = () => {
    const S = K.S; const mine = K.order.filter((id) => S.courses[id] || id === S.course);
    let h = '<div class="cstrip" role="group" aria-label="Your languages">';
    mine.forEach((id) => {
      const c = K.courses[id]; const on = id === S.course; const p = Math.round(K.courseProgress(id) * 100);
      h += '<button class="cchip' + (on ? ' on' : '') + '" data-act="pick-course" data-id="' + id + '"' + (on ? ' aria-current="true"' : '') + '>' + K.badge(c, 26) + '<b>' + K.h(c.name) + '</b><span>' + (K.courseDone(id) ? 'Done' : p + '%') + '</span></button>';
    });
    return h + '<button class="cchip add" data-act="go" data-to="courses">' + K.icon('swap') + '<b>Add a language</b></button></div>';
  };

  /* "How well do you know it?" The answer decides where the course starts. */
  V.placement = () => {
    const cid = K.S.course; const c = K.courses[cid];
    const row = (s, title, text) => '<button class="prow" data-act="place" data-s="' + s + '"><span class="n">' + (s ? s + 1 : 1) + '</span><span class="grow"><b>' + title + '</b><span>' + text + '</span></span><span class="s">' + (s ? 'Take the check' : 'Start') + '</span></button>';
    let h = V.courseStrip() + '<div class="titleblock">' + K.badge(c, 48) + '<div><h1>How well do you know ' + K.h(c.name) + '?</h1><p>Kodo uses your answer to choose where the course starts. Every answer is fine.</p></div></div><div class="prows">' +
      row(0, 'I am new to it', 'Start at lesson 1. Nothing is assumed, and every idea is shown before you are asked about it.') +
      row(1, 'I know a little', 'A 5-question check on section 1. Pass it and you start at section 2, ' + K.h(c.sections[1].t) + '.') +
      row(2, 'I can write small programs', 'A 10-question check on sections 1 and 2. Pass it and you start at section 3, ' + K.h(c.sections[2].t) + '.') +
      row(3, 'I use it comfortably', 'A 15-question check on sections 1 to 3. Pass it and you start at section 4, ' + K.h(c.sections[3].t) + '.') +
      (c.sections.length > 6 ? row(6, 'I build real things with it', 'A ' + K.placeCount(6) + '-question check on sections 1 to 6. Pass it and you start at section 7, ' + K.h(c.sections[6].t) + '.') : '') +
      (c.sections.length > 9 ? row(9, 'I have used it for years', 'A ' + K.placeCount(9) + '-question check on sections 1 to 9. Pass it and you start at section 10, ' + K.h(c.sections[9].t) + '.') : '') + '</div>' +
      '<p class="muted small">In a check there are no hearts and nothing to lose. Kodo starts you at the first section where more than one answer was wrong.</p><h2>What the course covers</h2><div class="outline">';
    c.sections.forEach((sec, si) => {
      h += '<div class="card"><div class="card-h"><b>Section ' + (si + 1) + ': ' + K.h(sec.t) + '</b></div><p class="muted small">' + K.h(sec.d) + '</p><ol start="' + (sec.first + 1) + '">' + sec.units.map((u) => '<li>' + K.h(u.t) + '</li>').join('') + '</ol></div>';
    });
    return h + '</div>';
  };

  V.learn = () => {
    const S = K.S; const cid = S.course; const c = K.courses[cid];
    if (K.needsPlacement(cid)) return V.placement();
    const st = K.cs(cid); const pos = K.position(cid);
    const nar = V.narrow(); MW = nar ? NW : 640;
    const total = K.courseLessons(cid); const doneN = K.lessonsDone(cid);
    const curSec = K.sectionOf(cid, pos.u);
    if (!V.sec || V.sec.cid !== cid) V.sec = { cid: cid, i: curSec };
    const si = K.clamp(V.sec.i, 0, c.sections.length - 1); const sec = c.sections[si];
    let h = V.courseStrip() + '<div class="titleblock">' + K.badge(c, 48) + '<div><h1>' + K.h(c.name) + '</h1><p>' + K.h(c.blurb) + '</p></div>' +
      '<dl class="tb-meta"><div><dt>Lessons done</dt><dd>' + doneN + ' / ' + total + '</dd></div></dl></div>';
    h += '<div class="sectabs" role="tablist" aria-label="Sections">';
    c.sections.forEach((s2, i) => {
      const done = K.sectionDone(cid, i); let n = 0; let of = 0;
      s2.units.forEach((u, k) => { const len = K.unitLen(cid, s2.first + k); of += len; for (let l = 0; l < len; l++) if (K.lessonDone(cid, s2.first + k, l)) n++; });
      h += '<button class="sectab' + (i === si ? ' on' : '') + (done ? ' done' : '') + (i > curSec ? ' ahead' : '') + '" role="tab" aria-selected="' + (i === si) + '" data-act="sec" data-i="' + i + '"><span class="sn">Section ' + (i + 1) + '</span><b>' + K.h(s2.t) + '</b>' + bar(n / of) + '<small>' + (done ? 'Complete' : i > curSec ? 'Not reached' : n + ' of ' + of + ' lessons') + '</small></button>';
    });
    h += '</div><div class="sechead"><p>' + K.h(sec.d) + '</p>' + (sec.first > pos.u ? '<button class="btn sm" data-act="jump" data-u="' + sec.first + '">' + K.icon('arrow') + ' Test into this section</button>' : '') + '</div>';
    sec.units.forEach((u, k) => {
      const ui = sec.first + k;
      const locked = ui > pos.u; const N = K.unitLen(cid, ui); const P = route(ui, N, nar); const MH = sheetH(N, nar); const unitDone = K.unitDone(cid, ui);
      const reached = (l) => !locked && (K.lessonDone(cid, ui, l) || (pos.u === ui && pos.l === l));
      let course = startMark(P[0], P[1], locked);
      for (let i = 0; i <= N; i++) course += leg(P[i], P[i + 1], i === 0 ? 17 : 23, i === N ? 31 : 23, i === N ? !unitDone : !reached(i));
      h += '<section class="unit' + (locked ? ' locked' : '') + '"><div class="unit-head"><span class="uno" aria-hidden="true">' + (ui + 1) + '</span><div><h3><span hidden>Unit ' + (ui + 1) + ': </span>' + K.h(u.t) + '</h3><p>' + K.h(u.d) + '</p></div>' +
        '<div class="unit-btns">' + (locked && ui !== sec.first ? '<button class="btn sm" data-act="jump" data-u="' + ui + '">' + K.icon('arrow') + ' Skip test</button>' : '') +
        '<button class="btn sm" data-act="guide" data-u="' + ui + '">' + K.icon('book') + ' Notes</button></div></div>' +
        '<div class="sheet"' + (MH !== MH0 || nar ? ' style="aspect-ratio:' + MW + '/' + MH + '"' : '') + '><svg viewBox="0 0 ' + MW + ' ' + MH + '" preserveAspectRatio="none" aria-hidden="true">' + terrain(cid + ':' + ui, P, MH, rowsFor(N, nar)) + course + '</svg>';
      const place = (pt) => ' style="--x:' + f1(pt[0] / MW * 100) + '%;--y:' + f1(pt[1] / MH * 100) + '%"';
      /* a tag goes above or below, on the side away from the neighbouring controls and inside the sheet */
      const up = (i) => { const y = P[i][1]; if (y > MH - 78) return true; if (y < 86) return false; const a = P[i - 1]; const b = P[i + 1] || a; return (a[1] + b[1]) / 2 > y; };
      /* a control number takes the corner farthest from both legs; `not` keeps it off the tag's side */
      const corner = (i, not) => {
        const p = P[i]; const dirs = [P[i - 1], P[i + 1]].filter(Boolean).map((q) => { const dx = q[0] - p[0]; const dy = q[1] - p[1]; const d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; });
        let best = 'ne'; let bs = 9;
        [['ne', .7, -.7], ['nw', -.7, -.7], ['se', .7, .7], ['sw', -.7, .7]].forEach((q) => {
          if (not && q[0][0] === not) return;
          const sc = Math.max.apply(null, dirs.map((v) => v[0] * q[1] + v[1] * q[2]));
          if (sc < bs) { bs = sc; best = q[0]; }
        });
        return best;
      };
      for (let l = 0; l < N; l++) {
        const pt = P[l + 1]; const done = K.lessonDone(cid, ui, l); const legend = st.legend[K.lessonKey(ui, l)]; const current = pos.u === ui && pos.l === l;
        const cls = (legend ? ' legend' : done ? ' done' : current ? ' current' : ' locked') + (l >= N - 1 ? ' review' : ''); const tagUp = up(l + 1);
        const name = K.lessonTitle(cid, ui, l); const pn = K.partCount(cid, ui, l); const pd = pn > 1 ? K.partsDone(cid, ui, l) : 0;
        h += '<div class="node-row"' + place(pt) + '>' +
          '<button class="node' + cls + (pn > 1 ? ' ringed' : '') + '" data-act="node" data-u="' + ui + '" data-l="' + l + '" title="' + K.h(name) + '" aria-label="Unit ' + (ui + 1) + ', ' + K.h(name) + (legend ? ', legendary' : done ? ', done' : current ? ', start' : ', locked') + (pn > 1 ? ', ' + pd + ' of ' + pn + ' parts done' : '') + '">' +
          (pn > 1 ? ring(pn, pd) : '') +
          (legend ? K.icon('crown') : done ? K.icon('check') : current ? K.icon('play') : '') +
          '<span class="ctl-n ' + corner(l + 1, current ? (tagUp ? 'n' : 's') : '') + '">' + K.lessonNo(cid, ui, l) + '</span>' +
          (current ? '<span class="ctl-tag' + (nar ? (pt[0] < MW / 2 ? ' side-r' : ' side-l') : tagUp ? ' up' : '') + '"><span class="tag-fox">' + K.mascot('happy', 46, undefined, 'bob') + '</span>' + K.h(name) + '</span>' : '') + '</button></div>';
      }
      const open = st.chests['u' + ui]; const ready = unitDone && !open;
      h += '<div class="node-row"' + place(P[N + 1]) + '><button class="node chest' + (open ? ' opened' : ready ? ' ready' : ' locked') + '" data-act="chest" data-u="' + ui + '" aria-label="Unit ' + (ui + 1) + ' chest' + (open ? ', opened' : ready ? ', ready to open' : ', locked') + '">' + K.icon(open ? 'check' : 'chest') +
        (ready ? '<span class="ctl-tag' + (nar ? (P[N + 1][0] < MW / 2 ? ' side-r' : ' side-l') : ' end' + (up(N + 1) ? ' up' : '')) + '">Open the chest</span>' : '') + '</button></div></div></section>';
    });
    if (si < c.sections.length - 1) h += '<div class="secnext"><button class="btn" data-act="sec" data-i="' + (si + 1) + '">Section ' + (si + 2) + ': ' + K.h(c.sections[si + 1].t) + ' ' + K.icon('arrow') + '</button></div>';
    if (pos.u >= c.units.length) h += '<div class="card finish">' + K.mascot('cheer', 110) + '<div><h3>You finished ' + K.h(c.name) + '</h3><p class="muted">Go legendary on any lesson, keep your streak alive in Practice, or pick up another language.</p></div></div>';
    MW = 640;
    return h;
  };

  /* first run: a sample sheet with a whole course drawn on it, the fox at the start */
  V.welcomeSheet = () => {
    const P = ROUTES[0]; let course = startMark(P[0], P[1], false);
    for (let i = 0; i < P.length - 1; i++) course += leg(P[i], P[i + 1], i === 0 ? 17 : 21, i === P.length - 2 ? 27 : 21, false);
    for (let i = 1; i < P.length - 1; i++) course += '<circle class="c-ctl" cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="18"/><text class="c-num" x="' + (P[i][0] + 22) + '" y="' + (P[i][1] - 14) + '">' + i + '</text>';
    const e = P[P.length - 1]; course += '<circle class="c-ctl" cx="' + e[0] + '" cy="' + e[1] + '" r="15"/><circle class="c-ctl" cx="' + e[0] + '" cy="' + e[1] + '" r="23"/>';
    return '<div class="sheet"><svg viewBox="0 0 ' + MW + ' ' + MH0 + '" preserveAspectRatio="none" aria-hidden="true">' + terrain('welcome', P) + course + '</svg>' +
      '<div class="ob-fox" style="--x:' + f1(P[0][0] / MW * 100) + '%;--y:' + f1(P[0][1] / MH0 * 100) + '%">' + K.mascot('happy', 84, 'none', 'bob') + '</div></div>';
  };

  V.nodeModal = (ui, l) => {
    const cid = K.S.course; const c = K.courses[cid]; const st = K.cs(cid); const pos = K.position(cid);
    const done = K.lessonDone(cid, ui, l); const current = pos.u === ui && pos.l === l; const legend = st.legend[K.lessonKey(ui, l)];
    const W = K.written(cid, ui); const review = l >= W; const pn = K.partCount(cid, ui, l); const pd = K.partsDone(cid, ui, l);
    let h = '<h2>' + K.h(K.lessonTitle(cid, ui, l)) + '</h2><p class="muted">Unit ' + (ui + 1) + ', ' + K.h(c.units[ui].t) + ' &middot; Lesson ' + (l + 1) + ' of ' + (W + 1) + (pn > 1 ? ' &middot; ' + (done ? pn + ' parts' : 'Part ' + (pd + 1) + ' of ' + pn) : '') + '</p>';
    if (!done && !current) return h + '<div class="center">' + K.mascot('think', 110) + '</div><p>Finish the lessons before this one to unlock it, or use <b>Skip test</b> on the unit to test out.</p><div class="row end"><button class="btn" data-act="close-modal">Got it</button></div>';
    if (review) h += '<p>' + W * 3 + ' questions drawn from the ' + W + ' lessons of this unit. Nothing new is introduced.</p>';
    else {
      const cards = K.unitPool(cid, ui).cards.filter((e) => e.li === l);
      h += '<h4>In this lesson</h4><ul class="covers">' + cards.map((e) => '<li>' + K.h(e.title) + '</li>').join('') + '</ul>';
    }
    h += '<div class="stack">';
    if (current) h += '<button class="btn primary big" data-act="start" data-mode="lesson" data-u="' + ui + '" data-l="' + l + '">' + (pn > 1 ? (pd ? 'Continue' : 'Start') + ' part ' + (pd + 1) : 'Start') + ' &middot; +' + (review ? 15 : 10) + ' XP</button>';
    else {
      h += '<button class="btn primary big" data-act="start" data-mode="lesson" data-u="' + ui + '" data-l="' + l + '">' + (review ? 'Review again' : 'Do it again') + ' &middot; +5 XP</button>';
      h += legend ? '<p class="note gold">' + K.icon('crown') + ' This lesson is legendary.</p>'
        : '<button class="btn gold big" data-act="start" data-mode="legend" data-u="' + ui + '" data-l="' + l + '">' + K.icon('crown') + ' Go legendary &middot; +40 XP</button><p class="muted small">The same material with typed answers and no teaching cards. Three mistakes ends the run.</p>';
    }
    return h + '</div>';
  };

  /* Notes for a unit: every teaching card, lesson by lesson. */
  V.guide = (ui) => {
    const cid = K.S.course; const c = K.courses[cid]; const u = c.units[ui]; const P = K.unitPool(cid, ui);
    let h = '<div class="guide-h">' + K.mascot('think', 84) + '<div><h2>' + K.h(u.t) + '</h2><p>Notes for unit ' + (ui + 1) + '. Every card from its lessons.</p></div></div><div class="guide">';
    u.lessons.forEach((L, li) => {
      h += '<h4>Lesson ' + (li + 1) + ': ' + K.h(L.t) + '</h4>';
      P.cards.filter((e) => e.li === li).forEach((e) => { h += K.cardHtml(Object.assign({ style: c.cm }, e), true); });
    });
    return h + '</div><div class="row end"><button class="btn primary" data-act="close-modal">Got it</button></div>';
  };

  /* ---------- badges ---------- */
  /* One badge. Its tier (1 plain to 5, 6 for special ones) picks the look; a badge with levels shows a dot per level.
     own: the learner's own wall, where a levelled badge says what the next level asks for. */
  V.badgeTile = (b, earned, own) => {
    const c = b.cid ? K.courses[b.cid] : null; const when = own && K.S.badges && K.S.badges[b.id]; const tier = K.tierOf(b);
    const lad = b.special ? null : K.ladderOf(b.id); const i = lad ? lad.indexOf(b.id) : -1; const lvl = lad && earned ? i + 1 : 0;
    const next = lad && own && earned ? K.badgeById(lad[i + 1]) : null;
    const spk = (n) => { let s = ''; for (let k = 0; k < n; k++) s += '<i class="spk"></i>'; return s; };
    let mark = c ? K.badge(c, 34) + '<i class="bmark">' + (b.mark === 'star' ? K.icon('star') : b.mark) + '</i>' : K.icon(b.icon);
    if (b.special) mark = '<i class="halo"></i><i class="hex"></i>' + mark + spk(4); else if (earned && tier >= 5) mark += spk(3);
    const pips = lad ? '<span class="bpips' + (lad.length > 6 ? ' many' : '') + '" role="img" aria-label="Level ' + lvl + ' of ' + lad.length + '">' + lad.map((x, k) => '<i' + (k < lvl ? ' class="on"' : '') + '></i>').join('') + '</span>' : '';
    return '<div class="btile t' + tier + (earned ? ' has' : '') + (c ? ' lang' : '') + (b.special ? ' special sp-' + K.h(b.id.slice(2)) : '') + '" title="' + K.h(b.d) + (next ? '. Next level: ' + K.h(next.d) : '') + (when ? '. Earned ' + K.h(when) : '') + '"><span class="bflag">' + mark + '</span><b>' + K.h(b.name) + '</b>' + pips + '<small>' + (next ? 'Next: ' + K.h(next.d) : K.h(b.d)) + '</small></div>';
  };
  /* a row of badges by id, as pinned to a profile; ids this version does not know are left out */
  V.pinRow = (ids) => { const list = (ids || []).map(K.badgeById).filter(Boolean); return list.length ? '<div class="pinrow">' + list.map((b) => V.badgeTile(b, true)).join('') + '</div>' : ''; };
  V.pinModal = () => {
    const pins = K.myPins(); const list = K.pinnable();
    let h = '<h2>Pinned badges</h2><p class="muted">Choose up to ' + K.MAX_PINS + ' badges to show at the top of your profile. <b id="pin-n">' + pins.length + ' of ' + K.MAX_PINS + '</b> chosen.</p>';
    if (!list.length) return h + '<p>You have no badges yet. Finish a lesson to earn the first one.</p><div class="row end"><button class="btn primary" data-act="close-modal">Got it</button></div>';
    h += '<div class="bgrid pick">' + list.map((b) => '<button class="pinpick' + (pins.includes(b.id) ? ' on' : '') + '" data-act="pin-toggle" data-id="' + K.h(b.id) + '" aria-pressed="' + pins.includes(b.id) + '">' + V.badgeTile(b, true) + '</button>').join('') + '</div>';
    return h + '<div class="row end"><button class="btn primary" data-act="pins-done">Done</button></div>';
  };
  V.badges = () => {
    const S = K.S; const levels = K.allBadges(); const have = levels.filter((b) => S.badges[b.id]).length; const sp = K.mySpecial(); const all = K.badgeWall();
    let h = '<h2>Badges</h2><p class="muted">' + have + ' of ' + levels.length + ' badge levels earned. A badge with dots under it levels up as you go, and looks better each time.</p>';
    if (sp.length) h += '<h3 class="bgroup">Special <span>' + sp.length + '</span></h3><div class="bgrid">' + sp.map((b) => V.badgeTile(b, true)).join('') + '</div>';
    const groups = []; all.forEach((x) => { if (!groups.includes(x.b.group)) groups.push(x.b.group); });
    groups.forEach((g) => {
      let list = all.filter((x) => x.b.group === g);
      /* language badges: only for languages this learner has opened, so the wall is not mostly locked */
      if (g === 'Languages') list = list.filter((x) => S.courses[x.b.cid]);
      if (!list.length) return;
      const n = list.filter((x) => x.earned).length;
      list = list.filter((x) => x.earned).concat(list.filter((x) => !x.earned));
      h += '<h3 class="bgroup">' + g + ' <span>' + n + ' / ' + list.length + '</span></h3><div class="bgrid">' + list.map((x) => V.badgeTile(x.b, x.earned, true)).join('') + '</div>';
    });
    const rest = K.order.filter((id) => !S.courses[id]).length;
    if (rest) h += '<p class="muted small">' + rest + ' more language badges, five levels each, appear as you start other languages.</p>';
    return h;
  };
  /* the courses a learner is taking or has finished, as shown on a profile */
  V.courseList = (list) => {
    if (!list.length) return '<p class="muted">No language started yet.</p>';
    const row = (x) => { const c = K.courses[x.id]; return c ? '<div class="pcourse">' + K.badge(c, 36) + '<div class="grow"><b>' + K.h(c.name) + '</b>' + bar(x.p / 100) + '</div><span>' + (x.p >= 100 ? K.icon('check') + ' Finished' : x.p + '%') + '</span></div>' : ''; };
    const done = list.filter((x) => x.p >= 100); const going = list.filter((x) => x.p < 100);
    return (going.length ? '<h4>Learning</h4>' + going.map(row).join('') : '') + (done.length ? '<h4>Finished</h4>' + done.map(row).join('') : '');
  };
  K.myCourses = () => K.order.filter((id) => K.S.courses[id] && (K.S.courses[id].xp > 0 || Object.keys(K.S.courses[id].done).length)).map((id) => ({ id: id, p: Math.round(K.courseProgress(id) * 100) }));

  /* ---------- courses ---------- */
  V.courses = () => {
    const c0 = K.courses[K.order[0]];
    let h = '<div class="titleblock"><div><h1>Languages</h1><p>Switch whenever you like. Each language keeps its own progress.</p></div><dl class="tb-meta"><div><dt>Languages</dt><dd>' + K.order.length + '</dd></div><div><dt>Lessons</dt><dd>' + K.order.reduce((n, id) => n + K.courseLessons(id), 0).toLocaleString('en') + '</dd></div></dl></div><div class="grid courses">';
    K.order.forEach((id) => {
      const c = K.courses[id]; const p = K.courseProgress(id); const on = K.S.course === id; const begun = K.S.courses[id] && !K.needsPlacement(id);
      h += '<button class="course' + (on ? ' on' : '') + '" data-act="pick-course" data-id="' + id + '">' + K.badge(c, 54) + '<b>' + K.h(c.name) + '</b><span>' + K.h(c.blurb) + '</span>' +
        (begun ? bar(p) + '<small>' + (K.courseDone(id) ? 'Finished' : Math.round(p * 100) + '% complete') + '</small>' : '<small>Not started</small>') + '</button>';
    });
    return h + '</div>';
  };

  /* ---------- practice ---------- */
  V.practice = () => {
    const S = K.S; const c = K.courses[S.course]; const n = S.mistakes.filter((m) => K.courses[m.cid]).length; const pos = K.position(S.course);
    const row = (icon, color, title, text, mode, label, off) => '<div class="card item"><div class="pc-ic" style="--pc:' + color + '">' + K.icon(icon) + '</div><div class="grow"><b>' + title + '</b><p class="muted">' + text + '</p></div><button class="btn sm' + (off ? '' : ' primary') + '" data-act="start" data-mode="' + mode + '"' + (off ? ' disabled' : '') + '>' + label + '</button></div>';
    const earns = K.unlimitedHearts() ? '' : ' Earns a heart.';
    let h = '<div class="titleblock"><div><h1>Practice</h1><p>Sharpen what you already know.' + (K.unlimitedHearts() ? '' : ' Practice never costs hearts.') + '</p></div></div>';
    h += row('target', 'var(--bad)', 'Mistakes review', n ? n + ' exercise' + (n > 1 ? 's' : '') + ' you got wrong, waiting for a rematch.' + earns : 'Nothing to review. Exercises you get wrong are kept here.', 'mistakes', 'Review', !n);
    const known = K.learnedCount(S.course);
    h += row('dumbbell', 'var(--good)', 'Unit rewind', known ? 'Ten mixed exercises from the ' + K.h(c.name) + ' lessons you have finished.' + earns : 'Finish a ' + K.h(c.name) + ' lesson first. Practice only uses what you have been taught.', 'practice', 'Practise', !known);
    h += row('clock', 'var(--blue)', 'Speed round', 'Sixty seconds on what you have learned. Two XP per correct answer, up to 30.', 'speed', 'Start the clock', !known);
    h += '<h2>Unit notes</h2><p class="muted">Re-read the notes for any unit you have reached.</p><div class="stack tight">';
    c.units.forEach((u, ui) => { if (ui <= pos.u && !K.needsPlacement(S.course)) h += '<button class="btn" style="justify-content:flex-start" data-act="guide" data-u="' + ui + '">' + K.icon('book') + ' Unit ' + (ui + 1) + ': ' + K.h(u.t) + '</button>'; });
    return h + '</div>';
  };

  /* ---------- leagues ---------- */
  V.leagues = () => {
    const S = K.S; const rows = K.leagueBoard(); const L = S.league; const top = rows.length ? rows[0].xp : 0;
    const upTo = K.TIERS[Math.min(L.tier + 1, K.TIERS.length - 1)];
    let h = '<div class="titleblock"><div><h1>' + K.TIERS[L.tier] + ' League</h1><p>Tier ' + (L.tier + 1) + ' of ' + K.TIERS.length + '. Top ' + K.PROMOTE + ' move up' + (L.tier > 0 ? ', bottom ' + K.DEMOTE + ' move down' : '') + '.</p></div><dl class="tb-meta"><div><dt>Ends in</dt><dd>' + dh(K.leagueEndsMs()) + '</dd></div><div><dt>Your XP</dt><dd>' + K.fmt(L.xp) + '</dd></div></dl></div>' +
      '<table class="board"><thead><tr><th class="rank">Place</th><th>Learner</th><th class="num">XP</th><th class="num">Behind</th></tr></thead><tbody>';
    rows.forEach((r, i) => {
      if (i === K.PROMOTE) h += '<tr class="zone"><td colspan="4">Places 1 to ' + K.PROMOTE + ' move up' + (L.tier + 1 < K.TIERS.length ? ' to ' + upTo : '') + '</td></tr>';
      if (L.tier > 0 && i === rows.length - K.DEMOTE) h += '<tr class="zone"><td colspan="4">Places below this line move down to ' + K.TIERS[L.tier - 1] + '</td></tr>';
      h += '<tr class="brow' + (r.me ? ' me' : '') + '"><td class="rank">' + (i + 1) + '</td><td class="who">' + (r.me ? K.mascot('happy', 26) : r.real ? K.mascot('idle', 26, r.outfit) : '') + '<b>' + K.h(r.name) + '</b>' + (r.me ? ' <em>you</em>' : '') + '</td><td class="num">' + K.fmt(r.xp) + '</td><td class="num gap">' + (top - r.xp > 0 ? '&minus;' + K.fmt(top - r.xp) : 'Leader') + '</td></tr>';
    });
    const cloud = K.cloud && K.cloud.on;
    return h + '</tbody></table><p class="muted small" style="margin-top:12px">' + (cloud && K.cloud.user() ? 'Rivals shown with a Kodo face are real learners in your league this week. Simulated learners named after computing pioneers fill the other places.'
      : cloud ? 'Your league rivals are simulated learners named after computing pioneers. Sign in from Settings to meet real learners too.'
        : 'Kodo works fully offline, so your league rivals are simulated learners named after computing pioneers.') + '</p>';
  };

  V.leagueResult = (r) => {
    const up = r.move > 0; const down = r.move < 0;
    return '<div class="center">' + K.mascot(up || r.rank <= 3 ? 'cheer' : down ? 'sad' : 'happy', 130) + '<h2>Last week: #' + r.rank + ' in ' + K.TIERS[r.from] + '</h2><p>' +
      (up ? 'You were promoted to the <b>' + K.TIERS[r.from + 1] + ' League</b>!' : down ? 'You dropped to the <b>' + K.TIERS[r.from - 1] + ' League</b>. Time for a comeback.' : 'You stay in the ' + K.TIERS[r.from] + ' League.') +
      (r.gems ? ' Reward: <b>' + r.gems + ' gems</b>.' : '') + '</p><button class="btn primary" data-act="close-modal">Continue</button></div>';
  };

  /* ---------- quests ---------- */
  V.quests = () => {
    const S = K.S; K.ensureQuests();
    const midnight = new Date(K.now()); midnight.setHours(24, 0, 0, 0);
    let h = '<div class="titleblock"><div><h1>Daily quests</h1><p>Three fresh quests every day.</p></div><dl class="tb-meta"><div><dt>Resets in</dt><dd>' + dh(midnight - K.now()) + '</dd></div></dl></div>';
    S.quests.list.forEach((q, i) => {
      const done = q.p >= q.n;
      h += '<div class="card quest' + (i ? '' : ' listtop') + '"><span class="q-ic">' + K.icon(K.questIcon(q)) + '</span><div class="grow"><b>' + K.h(K.questText(q)) + '</b>' + bar(q.p / q.n) + '<small class="muted">' + Math.floor(q.p) + ' / ' + q.n + '</small></div>' +
        (q.claimed ? '<span class="pill ok">' + K.icon('check') + ' Claimed</span>' : '<button class="btn sm ' + (done ? 'gold' : '') + '" data-act="claim" data-i="' + i + '"' + (done ? '' : ' disabled') + '>' + K.icon('gem') + ' ' + q.gems + '</button>') + '</div>';
    });
    const m = S.month; const md = new Date(K.now()).toLocaleString('en-US', { month: 'long' });
    h += '<h2>' + md + ' challenge</h2><div class="card quest"><span class="q-ic gold">' + K.icon('trophy') + '</span><div class="grow"><b>Complete ' + K.MONTH_TARGET + ' quests this month</b>' + bar(m.done / K.MONTH_TARGET) + '<small class="muted">' + Math.min(m.done, K.MONTH_TARGET) + ' / ' + K.MONTH_TARGET + '</small></div>' +
      (m.claimed ? '<span class="pill ok">' + K.icon('check') + ' Badge earned</span>' : '<button class="btn sm gold" data-act="claim-month"' + (m.done >= K.MONTH_TARGET ? '' : ' disabled') + '>' + K.icon('gem') + ' 300</button>') + '</div>';
    return h;
  };

  /* ---------- shop ---------- */
  V.shop = () => {
    const S = K.S; const P = K.PRICES;
    const item = (icon, color, title, text, act, label, disabled) => '<div class="card item"><div class="pc-ic" style="--pc:' + color + '">' + K.icon(icon) + '</div><div class="grow"><b>' + title + '</b><p class="muted">' + text + '</p></div><button class="btn sm ' + (disabled ? '' : 'primary') + '" data-act="buy" data-what="' + act + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button></div>';
    const price = (n) => K.icon('gem') + ' ' + n;
    let h = '<div class="titleblock"><div><h1>Shop</h1><p>Earn gems from quests, chests, achievements and leagues.</p></div><dl class="tb-meta"><div><dt>Your gems</dt><dd>' + K.gemsText() + '</dd></div></dl></div><h2 style="margin-top:0">Power-ups</h2>';
    if (!K.unlimitedHearts()) h += item('heart', 'var(--bad)', 'Heart refill', 'Back to five full hearts so you can keep learning.', 'refill', S.hearts >= K.MAX_HEARTS ? 'Full' : price(P.refill), S.hearts >= K.MAX_HEARTS);
    h += item('snow', 'var(--blue)', 'Streak freeze', 'Protects your streak for one missed day. You hold ' + S.freezes + ' of 2.', 'freeze', S.freezes >= 2 ? 'Equipped' : price(P.freeze), S.freezes >= 2);
    h += item('bolt', 'var(--gold-ink)', 'Double XP boost', 'Every session is worth twice the XP for 15 minutes.', 'boost', K.boostOn() ? 'Active' : price(P.boost), K.boostOn());
    h += '<h2>Outfits for Kodo</h2><div class="grid outfits">';
    K.OUTFITS.forEach((o) => {
      const own = S.outfits.includes(o.id); const on = S.outfit === o.id;
      h += '<div class="card outfit' + (on ? ' on' : '') + '">' + K.mascot('happy', 104, o.id) + '<b>' + o.name + '</b><button class="btn sm ' + (on ? '' : 'primary') + '" data-act="buy" data-what="' + o.id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Wearing' : own ? 'Wear' : price(o.price)) + '</button></div>';
    });
    return h + '</div>';
  };

  /* ---------- profile ---------- */
  V.profile = () => {
    const S = K.S; const st = S.stats; const total = st.correct + st.wrong;
    const cloudOn = !!(K.cloud && K.cloud.on); const me = cloudOn && K.cloud.user() ? K.cloud.social.profile : null;
    const tile = (icon, color, val, label) => '<div class="ptile"><span style="color:' + color + '">' + K.icon(icon) + '</span><div><b>' + val + '</b><small>' + label + '</small></div></div>';
    let h = '<div class="titleblock">' + K.mascot('happy', 76) + '<div><h1>' + K.h(S.name || 'Coder') + '</h1><p>' + (me ? '<b class="handle">@' + K.h(me.handle) + '</b> &middot; ' : '') + 'Learning since ' + K.parseDay(S.joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</p></div><dl class="tb-meta"><div><dt>Level</dt><dd>' + K.level() + '</dd></div></dl></div>';
    const pins = K.myPins();
    h += '<div class="card pinned"><div class="card-h"><b>Pinned badges</b><span class="grow"></span>' + (me ? '<button class="link" data-act="copy-link" data-h="' + K.h(me.handle) + '">Copy profile link</button>' : '') + '<button class="btn sm" data-act="pins-open">' + (pins.length ? 'Change' : 'Choose badges') + '</button></div>' +
      (pins.length ? V.pinRow(pins) : '<p class="muted small">Pick up to ' + K.MAX_PINS + ' badges to show first on your profile.</p>') +
      (cloudOn && !me ? '<p class="muted small">' + (K.cloud.user() ? 'Choose a username in Settings so other learners can find your profile.' : 'Sign in and choose a username to give your profile a link other learners can open.') + '</p>' : '') + '</div>';
    h += '<h2 style="margin-top:0">Statistics</h2><div class="stats">' +
      tile('flame', 'var(--acc)', S.streak, 'Day streak') + tile('bolt', 'var(--gold-ink)', K.fmt(S.xp), 'Total XP') + tile('shield', K.TIER_COLORS[S.league.tier], K.TIERS[S.league.tier], 'Current league') +
      tile('book', 'var(--blue)', st.lessons, 'Sessions done') + tile('target', 'var(--good)', (total ? Math.round(100 * st.correct / total) : 0) + '%', 'Accuracy') + tile('clock', 'var(--muted)', hm(st.ms), 'Time learning') +
      tile('flame', 'var(--bad)', S.best, 'Best streak') + tile('crown', 'var(--gold-ink)', st.legend, 'Legendary lessons') + tile('snow', 'var(--blue)', S.freezes, 'Streak freezes') + '</div>';
    const week = K.weekStart(); let max = Math.max(S.dailyGoal, 1); const days = [];
    for (let i = 0; i < 7; i++) { const d = K.addDays(week, i); const v = S.dayXp[d] || 0; max = Math.max(max, v); days.push([d, v]); }
    h += '<h2>This week</h2><div class="card chart">';
    days.forEach((d, i) => { h += '<div class="col' + (d[0] === K.today() ? ' today' : '') + '"><small>' + d[1] + '</small><div class="colbar"><i style="height:' + Math.round(100 * d[1] / max) + '%"></i></div><span>' + 'MTWTFSS'[i] + '</span></div>'; });
    h += '</div><h2>Languages</h2><div class="card pcourses">' + V.courseList(K.myCourses()) + '</div>' + V.badges() + '<h2>Achievements</h2><p class="muted">' + K.ACH.reduce((n, a) => n + K.achLevel(a), 0) + ' of ' + K.ACH.reduce((n, a) => n + a.tiers.length, 0) + ' levels reached. Each level pays 20 gems.</p><div class="grid two">';
    K.ACH.forEach((a) => {
      const lv = K.achLevel(a); const maxed = lv >= a.tiers.length; const goal = a.tiers[Math.min(lv, a.tiers.length - 1)]; const v = a.v(S);
      h += '<div class="card ach' + (lv ? ' has' : '') + '"><div class="ach-ic">' + K.icon(a.icon) + '<em>' + (maxed ? 'Max' : 'Lv ' + lv) + '</em></div><div class="grow"><b>' + a.name + '</b><p class="muted small">' + (maxed ? 'Fully completed.' : a.d(goal)) + '</p>' + bar(maxed ? 1 : v / goal) + '<small class="muted">' + K.fmt(Math.min(v, goal)) + ' / ' + K.fmt(goal) + '</small></div></div>';
    });
    h += '</div>';
    return h;
  };

  /* ---------- account (only when cloud save is set up) ---------- */
  const since = (t) => { const m = Math.floor((K.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + ' h ago'; };
  const cloudCards = () => {
    const C = K.cloud; if (!C || !C.on) return '';
    const u = C.user();
    if (!u) return '<h2>Cloud save</h2><div class="card set">' + K.mascot('think', 56) + '<div class="grow"><b>Keep your progress safe</b><p class="muted small">A free account saves your progress online, brings it to any computer and puts real learners in your league.</p></div><button class="btn sm" data-act="acc-open" data-mode="in">Sign in</button><button class="btn sm primary" data-act="acc-open" data-mode="up">Create account</button></div>';
    const state = C.busy ? 'Syncing…' : C.error ? C.error : C.lastSync ? 'Saved online ' + since(C.lastSync) + '.' : 'Waiting to sync.';
    return '<h2>Cloud save</h2><div class="card set"><div class="grow"><b>' + K.h(u.email) + '</b><p class="muted small' + (C.error && !C.busy ? ' warn' : '') + '">' + K.h(state) + '</p></div><button class="btn sm" data-act="acc-sync">Sync now</button><button class="btn sm" data-act="acc-out">Sign out</button></div>' +
      '<div class="card set"><div class="grow"><b>Delete account</b><p class="muted small">Erase your account, its online save and your league scores. Progress on this computer stays.</p></div><button class="btn sm danger" data-act="acc-delete">Delete</button></div>';
  };
  /* ---------- friends ---------- */
  V.friends = () => {
    const C = K.cloud; const S = K.S;
    const head = (sub, meta) => '<div class="titleblock"><div><h1>Friends</h1><p>' + sub + '</p></div>' + (meta || '') + '</div>';
    if (!C || !C.on) return head('Friends need Kodo\'s online service, which this build does not include.');
    if (!C.user()) return head('Add friends, keep a streak together and send each other gems.') +
      '<div class="card set">' + K.mascot('think', 56) + '<div class="grow"><b>Friends need an account</b><p class="muted small">Sign in or create a free account, then choose a username your friends can find you by.</p></div><button class="btn sm" data-act="acc-open" data-mode="in">Sign in</button><button class="btn sm primary" data-act="acc-open" data-mode="up">Create account</button></div>';
    const F = C.social;
    if (F.off) return head('Friends are not switched on for this server yet.');
    const who = (p, size) => K.mascot('idle', size || 26, p.outfit) + '<b>' + K.h(p.name) + '</b> <em>@' + K.h(p.handle) + '</em>';
    if (!F.profile) return head('Add friends, keep a streak together and send each other gems.') +
      '<div class="card profile-new"><h2>Create your profile</h2><p class="muted">Choose a username. Friends add you with it, and it is shown next to your name, your fox and your streak. Your email address is never shown.</p>' +
      '<div class="soc-form"><span class="at">@</span><input class="input" id="soc-handle" maxlength="20" autocomplete="off" spellcheck="false" placeholder="username" aria-label="Username" value="' + K.h((S.name || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20)) + '"><button class="btn primary" data-act="soc-profile">Create profile</button></div>' +
      '<p class="muted small" id="soc-msg" role="status">3 to 20 letters, numbers or underscores.</p></div>';
    let h = head('Keep a streak together and send each other gems.', '<dl class="tb-meta"><div><dt>You</dt><dd class="handle">@' + K.h(F.profile.handle) + '</dd></div><div><dt>Friends</dt><dd>' + F.friends.length + '</dd></div></dl>');
    h += '<div class="card soc-add"><label for="soc-add-in"><b>Find a learner</b></label><div class="soc-form"><span class="at">@</span><input class="input" id="soc-add-in" maxlength="21" autocomplete="off" spellcheck="false" placeholder="their username"><button class="btn" data-act="soc-lookup">View profile</button><button class="btn primary" data-act="soc-add">Send request</button></div><p class="muted small" id="soc-msg" role="status"></p></div>';
    if (C.news.length) {
      h += '<h2>Gifts received</h2><div class="card gifts-in"><div class="sheet-rows">';
      C.news.forEach((g) => { h += '<div class="srow"><span class="ic-wrap">' + K.icon('gift') + '</span><span class="grow"><b>' + K.h(g.name) + '</b> sent you ' + g.gems + ' gems</span><span class="muted small">' + since(g.at) + '</span></div>'; });
      h += '</div></div>';
    }
    if (F.requests.length) {
      h += '<h2>Requests</h2>';
      F.requests.forEach((p) => { h += '<div class="card set"><div class="grow who">' + who(p, 34) + '</div><button class="btn sm" data-act="soc-respond" data-h="' + K.h(p.handle) + '" data-ok="0">Decline</button><button class="btn sm primary" data-act="soc-respond" data-h="' + K.h(p.handle) + '" data-ok="1">Accept</button></div>'; });
    }
    h += '<h2>Your friends</h2>';
    if (!F.friends.length) h += '<p class="muted">Nobody yet. Send a request above, or give a friend your username: <b>@' + K.h(F.profile.handle) + '</b>.</p>';
    else {
      h += '<table class="board friends"><thead><tr><th>Learner</th><th class="num">Streak</th><th class="num">Together</th><th>Today</th><th><span class="vh">Actions</span></th></tr></thead><tbody>';
      F.friends.forEach((p) => {
        h += '<tr class="brow"><td class="who"><button class="who-btn" data-act="soc-view" data-h="' + K.h(p.handle) + '" title="See ' + K.h(p.name) + '\'s profile">' + who(p) + '</button></td><td class="num">' + p.streak + '</td><td class="num' + (p.togetherToday ? ' lit' : '') + '">' + p.together + '</td><td class="today">' + (p.today ? K.icon('check') + ' Done' : '<span class="muted">Not yet</span>') + '</td>' +
          '<td class="acts"><button class="btn sm" data-act="soc-gift-open" data-h="' + K.h(p.handle) + '" title="Send gems to ' + K.h(p.name) + '">' + K.icon('gift') + ' Gift</button><button class="link" data-act="soc-remove" data-h="' + K.h(p.handle) + '" data-n="' + K.h(p.name) + '">Remove</button></td></tr>';
      });
      h += '</tbody></table><p class="muted small" style="margin-top:12px"><b>Streak</b> is their own day streak. <b>Together</b> counts the days in a row that you both finished a lesson; it moves on once you have both played today.</p>';
    }
    if (F.sent.length) {
      h += '<h2>Waiting for an answer</h2>';
      F.sent.forEach((p) => { h += '<div class="card set"><div class="grow who">' + who(p, 34) + '</div><button class="btn sm" data-act="soc-remove" data-h="' + K.h(p.handle) + '" data-n="' + K.h(p.name) + '" data-sent="1">Withdraw</button></div>'; });
    }
    return h;
  };
  /* a friend's profile: what they are learning and how many badges they hold */
  V.friendModal = (handle) => {
    const p = (K.cloud.social.friends || []).find((f) => f.handle === handle); if (!p) return '';
    return V.personModal(Object.assign({}, p, { friend: true }));
  };
  /* anyone's profile: a friend's, or one looked up by username */
  V.personModal = (p) => {
    const C = K.cloud; const mine = C && C.user() ? C.social.profile : null; const isFriend = !!p.friend && C.social.friends.some((f) => f.handle === p.handle);
    const tile = (label, v) => '<div class="tile"><span>' + label + '</span><b>' + v + '</b></div>';
    const since = p.joined ? new Date(p.joined + '-15').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '';
    const shown = (p.special || []).map((id) => 's:' + id).concat(p.pins || []).filter((id, i, all) => all.indexOf(id) === i);
    let h = '<div class="guide-h">' + K.mascot('happy', 76, p.outfit) + '<div><h2>' + K.h(p.name) + '</h2><p><b class="handle">@' + K.h(p.handle) + '</b>' + (since ? ' &middot; Learning since ' + since : '') + '</p></div></div>' +
      V.pinRow(shown) +
      '<div class="tiles fr">' + tile('Day streak', p.streak) + tile('Level', K.levelOf(p.xp)) + tile('Total XP', K.fmt(p.xp)) + tile('Badges', p.badges) + (isFriend && p.together !== undefined ? tile('Together', p.together) : '') + '</div>' +
      '<h4>Languages</h4><div class="pcourses">' + V.courseList(p.courses || []) + '</div><p class="muted small" id="soc-msg" role="status"></p><div class="row end"><button class="btn" data-act="close-modal">Close</button>';
    if (p.me || (mine && mine.handle === p.handle)) h += '';
    else if (isFriend) h += '<button class="btn primary" data-act="soc-gift-open" data-h="' + K.h(p.handle) + '">' + K.icon('gift') + ' Send gems</button>';
    else if (p.pending || (C && C.social.sent.some((f) => f.handle === p.handle))) h += '<button class="btn" disabled>Request sent</button>';
    else if (mine) h += '<button class="btn primary" data-act="soc-add-h" data-h="' + K.h(p.handle) + '">' + K.icon('users') + ' Add friend</button>';
    return h + '</div>';
  };
  V.giftModal = (hd) => {
    const C = K.cloud; const p = C.social.friends.find((x) => x.handle === hd); if (!p) return '';
    let h = '<div class="center">' + K.mascot('happy', 96, p.outfit) + '<h2>Send gems to ' + K.h(p.name) + '</h2><p class="muted">You have <b>' + (K.unlimitedGems() ? 'unlimited' : K.fmt(K.S.gems)) + '</b> gems. ' + (C.social.giftsLeft ? C.social.giftsLeft + ' of 5 gifts left today.' : 'You have sent all five gifts for today.') + '</p><div class="gift-row">';
    C.GIFTS.forEach((n) => { h += '<button class="btn' + (n === 25 ? ' primary' : '') + '" data-act="soc-gift" data-h="' + K.h(p.handle) + '" data-n="' + n + '"' + (!K.canPay(n) || !C.social.giftsLeft ? ' disabled' : '') + '>' + K.icon('gem') + ' ' + n + '</button>'; });
    return h + '</div><p class="muted small" id="gift-msg" role="status"></p><button class="btn ghost" data-act="close-modal">Not now</button></div>';
  };
  V.account = (mode, email) => {
    const T = {
      in: ['Sign in', 'Your online progress is combined with what is on this computer. Nothing is lost.', 'Sign in'],
      up: ['Create account', 'Save your progress online and compete with real learners. Other learners see your username, never your email.', 'Create account'],
      code: ['Check your email', 'Kodo sent a code to ' + email + '. Type it here. It can take a minute to arrive; check your junk folder too.', 'Confirm'],
      forgot: ['Reset your password', 'Type your email and Kodo will send you a reset code.', 'Send the code'],
      reset: ['Choose a new password', 'Type the code Kodo sent to ' + email + ' and a new password.', 'Save password']
    }[mode] || ['Sign in', '', 'Sign in'];
    const hasEmail = mode === 'in' || mode === 'up' || mode === 'forgot'; const hasCode = mode === 'code' || mode === 'reset'; const hasPass = mode === 'in' || mode === 'up' || mode === 'reset';
    let h = '<div class="acc"><h2>' + T[0] + '</h2><p class="muted">' + K.h(T[1]) + '</p>';
    if (mode === 'up') h += '<label for="acc-handle">Username</label><div class="soc-form acc-h"><span class="at">@</span><input id="acc-handle" class="input" maxlength="20" autocomplete="off" spellcheck="false" autocapitalize="none"></div><p class="muted small">3 to 20 letters, numbers or underscores. This is how friends find you. Your display name is separate and can be anything.</p>';
    if (hasEmail) h += '<label for="acc-email">' + (mode === 'in' ? 'Email or username' : 'Email') + '</label><input id="acc-email" class="input wide" type="' + (mode === 'in' ? 'text' : 'email') + '" autocomplete="username" autocapitalize="none" maxlength="254" spellcheck="false" value="' + K.h(email || '') + '">';
    if (hasCode) h += '<label for="acc-code">Code from the email</label><input id="acc-code" class="input wide" inputmode="numeric" autocomplete="one-time-code" maxlength="10">';
    if (hasPass) h += '<label for="acc-pass">' + (mode === 'reset' ? 'New password' : 'Password') + '</label><input id="acc-pass" class="input wide" type="password" autocomplete="' + (mode === 'in' ? 'current-password' : 'new-password') + '" maxlength="72">' +
      (mode === 'in' ? '' : '<p class="muted small">At least 8 characters.</p>');
    h += '<p id="acc-msg" class="acc-msg" role="alert"></p><div class="row end">' +
      (hasCode ? '<button class="link" data-act="acc-resend" data-mode="' + mode + '" data-email="' + K.h(email || '') + '">Send the code again</button><span class="grow"></span>' : '') +
      (mode === 'in' ? '<button class="link" data-act="acc-open" data-mode="forgot">Forgot password?</button><span class="grow"></span>' : '') +
      '<button class="btn" data-act="close-modal">Cancel</button><button class="btn primary" data-act="acc-submit" data-mode="' + mode + '" data-email="' + K.h(email || '') + '">' + T[2] + '</button></div>';
    if (mode === 'in') h += '<p class="muted small acc-alt">New here? <button class="link" data-act="acc-open" data-mode="up">Create an account</button></p>';
    if (mode === 'up') h += '<p class="muted small acc-alt">Already have one? <button class="link" data-act="acc-open" data-mode="in">Sign in</button></p>';
    return h + '</div>';
  };

  /* ---------- settings ---------- */
  /* ---------- updates ---------- */
  const updText = (u) => {
    if (!u || u.state === 'off') return 'This copy of Kodo does not update itself.';
    if (u.state === 'checking') return 'Checking for a new version…';
    if (u.state === 'downloading') return 'Downloading Kodo ' + K.h(u.version || '') + '… ' + (u.percent || 0) + '%';
    if (u.state === 'ready') return 'Kodo ' + K.h(u.version || '') + ' is ready. It installs when you restart or next close Kodo.';
    if (u.state === 'manual') return 'Kodo ' + K.h(u.version || '') + ' is out. This copy was installed as a system package, so download the new one to update.';
    if (u.state === 'error') return K.h(u.message || 'The update check failed.');
    if (u.state === 'none') return 'You have the newest version.';
    return K.S.settings.updates !== false ? 'Kodo checks for new versions when it starts.' : 'Kodo only checks when you ask.';
  };
  const updateCards = () => {
    const u = K.update; const on = K.S.settings.updates !== false;
    if (!window.kodoHost || !window.kodoHost.updateCheck || !u || u.state === 'off') return '';
    let btn = '<button class="btn sm" data-act="upd-check"' + (u.state === 'checking' || u.state === 'downloading' ? ' disabled' : '') + '>Check now</button>';
    if (u.state === 'ready') btn = '<button class="btn sm primary" data-act="upd-install">Restart and update</button>';
    else if (u.state === 'manual') btn = '<a class="btn sm primary" href="https://github.com/cbevss/kodo/releases/latest" target="_blank" rel="noreferrer">Download</a>';
    return '<h2>Updates</h2><div class="card set"><div class="grow"><b>Update automatically</b><p class="muted small">' + (u.mode === 'notify' ? 'Kodo checks GitHub for new versions and tells you when one is out.' : 'Kodo checks GitHub for new versions, downloads them in the background and installs them when you restart.') + '</p></div><button class="toggle' + (on ? ' on' : '') + '" data-act="upd-toggle" role="switch" aria-checked="' + on + '"><i></i></button></div>' +
      '<div class="card set"><div class="grow"><b>Kodo ' + K.h(u.current || K.version || '') + '</b><p class="muted small" id="upd-text">' + updText(u) + '</p></div>' + btn + '</div>';
  };
  V.updateBar = () => {
    const u = K.update;
    if (!u || K.updateHidden === u.version) return '';
    if (u.state === 'ready') return '<div class="updbar"><span>' + K.icon('arrow') + ' <b>Kodo ' + K.h(u.version || '') + ' is ready.</b> Restart to update. Your progress is kept.</span><button class="btn sm primary" data-act="upd-install">Restart and update</button><button class="iconbtn sm" data-act="upd-hide" aria-label="Later">' + K.icon('x') + '</button></div>';
    if (u.state === 'manual') return '<div class="updbar"><span>' + K.icon('arrow') + ' <b>Kodo ' + K.h(u.version || '') + ' is out.</b></span><a class="btn sm primary" href="https://github.com/cbevss/kodo/releases/latest" target="_blank" rel="noreferrer">Download</a><button class="iconbtn sm" data-act="upd-hide" aria-label="Later">' + K.icon('x') + '</button></div>';
    return '';
  };

  V.settings = () => {
    const S = K.S; const s = S.settings;
    const handleCards = () => {
      const C = K.cloud; if (!C || !C.on || !C.user() || C.social.off) return '';
      const p = C.social.profile;
      return '<div class="card set"><div class="grow"><b>Username</b><p class="muted small" id="handle-msg" role="status">' + (p ? 'Friends find you as @' + K.h(p.handle) + '. You can also sign in with it.' : 'Choose one so friends can find you. 3 to 20 letters, numbers or underscores.') + '</p></div><div class="soc-form set-h"><span class="at">@</span><input id="handle-in" class="input" maxlength="20" autocomplete="off" spellcheck="false" autocapitalize="none" aria-label="Username" value="' + K.h(p ? p.handle : '') + '"></div><button class="btn sm primary" data-act="save-handle">Save</button></div>' +
        (p ? tog('publicProfile', 'Public profile', 'Anyone who knows your username can see your name, fox, streak, languages and badges. Switch this off to show them to friends only.') : '');
    };
    const tog = (key, title, text) => '<div class="card set"><div class="grow"><b>' + title + '</b><p class="muted small">' + text + '</p></div><button class="toggle' + (s[key] ? ' on' : '') + '" data-act="toggle" data-key="' + key + '" role="switch" aria-checked="' + !!s[key] + '"><i></i></button></div>';
    let goals = '';
    [[10, 'Casual'], [20, 'Regular'], [30, 'Serious'], [50, 'Intense']].forEach((g) => { goals += '<button class="seg' + (S.dailyGoal === g[0] ? ' on' : '') + '" data-act="goal" data-n="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[0] + ' XP</span></button>'; });
    return '<div class="titleblock"><div><h1>Settings</h1><p>Profile, daily goal, preferences and your data.</p></div></div><h2 style="margin-top:0">Profile</h2><div class="card set"><div class="grow"><b>Display name</b><p class="muted small">Shown on your profile and in leagues.</p></div><input id="name-in" class="input" maxlength="20" value="' + K.h(S.name) + '"><button class="btn sm primary" data-act="save-name">Save</button></div>' + handleCards() + cloudCards() +
      '<h2>Daily goal</h2><div class="segs">' + goals + '</div>' +
      '<h2>Preferences</h2>' + tog('sound', 'Sound effects', 'Chimes for right and wrong answers.') +
      '<div class="card set"><div class="grow"><b>Theme</b><p class="muted small">Light is the day map. Dark is the night course.</p></div><div class="segs inline"><button class="seg' + (s.theme === 'dark' ? ' on' : '') + '" data-act="theme" data-t="dark"><b>Dark</b></button><button class="seg' + (s.theme === 'light' ? ' on' : '') + '" data-act="theme" data-t="light"><b>Light</b></button></div></div>' +
      tog('motion', 'Animations', 'Transitions, the fox bobbing and other motion.') +
      (K.festiveSeason() ? '<div class="card set"><div class="grow"><b>Christmas look</b><p class="muted small">A Santa hat for Kodo, festive colours and snow. It ends by itself on 6 January.</p></div><button class="toggle' + (s.festive !== false ? ' on' : '') + '" data-act="toggle" data-key="festive" role="switch" aria-checked="' + (s.festive !== false) + '"><i></i></button></div>' : '') + tog('reminders', 'Practice reminders', 'A desktop notification in the evening if you have not practised, while Kodo is open.') + updateCards() +
      '<h2>Your data</h2><div class="card set"><div class="grow"><b>Backup</b><p class="muted small">' + (K.cloud && K.cloud.user() ? 'Your progress is saved online too. Export a copy as a file if you want one.' : 'Progress is stored on this computer only. Export it to move to another machine.') + '</p></div><button class="btn sm" data-act="export">Export</button><button class="btn sm" data-act="import">Import</button></div>' +
      '<div class="card set"><div class="grow"><b>Reset ' + K.h(K.courses[S.course].name) + ' progress</b><p class="muted small">Start ' + K.h(K.courses[S.course].name) + ' again from the placement question. Your other languages, XP, streak, gems and badges are kept.</p></div><button class="btn sm danger" data-act="reset">Reset ' + K.h(K.courses[S.course].name) + '</button></div>' +
      '<h2>About</h2><div class="card set">' + K.mascot('idle', 64) + '<div class="grow"><b>Kodo <span id="ver"></span></b><p class="muted small">Free and open source under the MIT license. ' + K.order.length + ' languages, no ads, no tracking' + (K.cloud && K.cloud.on ? ', and an account only if you want one.' : ', no account.') + '</p></div><a class="btn sm" href="https://github.com/cbevss/kodo" target="_blank" rel="noreferrer">GitHub</a></div>' +
      '<p class="muted small">Shortcuts: number keys pick an answer, Enter checks and continues.</p>';
  };

  /* ---------- onboarding ---------- */
  V.onboard = (step, data) => {
    let h = '<div class="ob"><div class="ob-card">';
    if (step === 0) h += V.welcomeSheet() + '<div class="titleblock ob-tb"><div><h1>Learn to code in five-minute lessons</h1><p>' + K.order.length + ' languages, 100 or more lessons each. Every lesson shows you an idea first, then lets you try it.</p></div><button class="btn primary big" data-act="ob-next">Get started</button></div>' + (K.cloud && K.cloud.on ? '<button class="link" data-act="acc-open" data-mode="in">I already have an account</button>' : '');
    else if (step === 1) h += K.mascot('think', 120, 'none') + '<h1>What is your name?</h1><p class="muted">Shown on your profile and in the weekly league.</p><input id="ob-name" class="input big" maxlength="20" placeholder="Your name" value="' + K.h(data.name || '') + '" autofocus><button class="btn primary big" data-act="ob-name">Continue</button>';
    else if (step === 2) {
      h += '<h1>What do you want to learn first?</h1><p class="muted">You can add more languages later.</p><div class="grid courses ob-grid">';
      K.order.forEach((id) => { const c = K.courses[id]; h += '<button class="course' + (data.course === id ? ' on' : '') + '" data-act="ob-course" data-id="' + id + '">' + K.badge(c, 46) + '<b>' + K.h(c.name) + '</b><span>' + K.h(c.blurb) + '</span></button>'; });
      h += '</div><button class="btn primary big" data-act="ob-next"' + (data.course ? '' : ' disabled') + '>Continue</button>';
    } else {
      h += K.mascot('cheer', 130, 'none') + '<h1>Pick a daily goal</h1><p class="muted">One lesson is about 10 to 20 XP.</p><div class="segs">';
      [[10, 'Casual'], [20, 'Regular'], [30, 'Serious'], [50, 'Intense']].forEach((g) => { h += '<button class="seg' + (data.goal === g[0] ? ' on' : '') + '" data-act="ob-goal" data-n="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[0] + ' XP / day</span></button>'; });
      h += '</div><button class="btn primary big" data-act="ob-done">Start learning</button>';
    }
    return h + '</div></div>';
  };
})(window.K);

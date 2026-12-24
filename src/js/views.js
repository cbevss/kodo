'use strict';
/* Screen renderers. Each returns an HTML string; app.js wires the events. */
(function (K) {
  const V = K.views = {};

  /* ---------- the map ----------
     A plain page. Each unit is a coloured banner that stays at the top while you scroll through it, then its lessons as
     coins on a gentle curve, and a chest at the end. Kodo stands beside the next lesson. Sizes are in pixels from the middle. */
  V.narrow = () => typeof window !== 'undefined' && window.innerWidth <= 700;
  const STEP = 94; const TOP = 60; const END = 66; const ROOM = 50;
  const f1 = (n) => n.toFixed(1);
  /* the first coin is in the middle and the curve swings the other way in every second unit; the next lesson gets more room above it */
  const path = (ui, n, nar, here) => {
    const amp = (nar ? 64 : 88) * (ui % 2 ? -1 : 1); const pts = []; let y = TOP;
    for (let i = 0; i <= n; i++) { if (i) y += STEP; if (i === here) y += ROOM; pts.push([i === n ? 0 : Math.round(amp * Math.sin(i * .85)), y]); }
    return pts;
  };
  /* the ring round the next lesson: one arc for each part of it, filled once that part is done */
  const ring = (n, done) => {
    if (n < 2) return '<svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/></svg>';
    const R = 27; const C = 30; const gap = n > 3 ? 20 : 24; const span = 360 / n - gap; let h = '';
    const at = (deg) => { const a = (deg - 90) * Math.PI / 180; return f1(C + R * Math.cos(a)) + ' ' + f1(C + R * Math.sin(a)); };
    for (let i = 0; i < n; i++) { const a = i * 360 / n + gap / 2; h += '<path' + (i < done ? ' class="on"' : '') + ' d="M' + at(a) + 'A' + R + ' ' + R + ' 0 ' + (span > 180 ? 1 : 0) + ' 1 ' + at(a + span) + '"/>'; }
    return '<svg class="ring" viewBox="0 0 60 60" aria-hidden="true">' + h + '</svg>';
  };

  const lum = (hex) => { const n = parseInt(String(hex).replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); };
  K.badge = (c, size) => '<span class="lang-badge" style="--bc:' + c.color + ';--bi:' + (1.05 / (lum(c.color) + .05) >= 4.5 ? '#fff' : '#16201a') + ';--bs:' + (size || 44) + 'px">' + K.h(c.badge) + '</span>';
  /* one progress bar everywhere */
  const bar = (frac) => '<div class="bar"' + (frac >= 1 ? ' data-full' : '') + '><i style="width:' + Math.round(K.clamp(frac, 0, 1) * 100) + '%"></i></div>';
  const hm = (ms) => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm'; };
  const dh = (ms) => { const h = Math.floor(ms / 3600000); return h >= 24 ? Math.floor(h / 24) + 'd ' + (h % 24) + 'h' : h + 'h ' + Math.floor((ms % 3600000) / 60000) + 'm'; };

  /* ---------- shell ---------- */
  /* five tabs. A tab with two pages shows them side by side at the top, and both stay one tap away. */
  const TABS = [
    { icon: 'map', name: 'Learn', pages: [['learn', 'Learn']] }, { icon: 'dumbbell', name: 'Practice', pages: [['practice', 'Practice']] },
    { icon: 'chest', name: 'Rewards', pages: [['quests', 'Quests'], ['shop', 'Shop']] }, { icon: 'shield', name: 'Compete', pages: [['leagues', 'League'], ['friends', 'Friends']] },
    { icon: 'user', name: 'Profile', pages: [['profile', 'Profile'], ['settings', 'Settings']] }
  ];
  const tabOf = (route) => TABS.find((t) => t.pages.some((p) => p[0] === route)) || TABS[0];
  const pageBar = (route) => { const t = tabOf(route); return t.pages.length < 2 ? '' : '<div class="pages" role="group" aria-label="' + t.name + '">' + t.pages.map((p) => '<button class="' + (p[0] === route ? 'on' : '') + '" data-act="go" data-to="' + p[0] + '"' + (p[0] === route ? ' aria-current="page"' : '') + '>' + p[1] + '</button>').join('') + '</div>'; };
  const sc = (cid) => K.score(cid).toFixed(1);

  V.shell = (route) => {
    const S = K.S; const c = K.courses[S.course]; const now = tabOf(route);
    const nav = TABS.map((t) => '<button class="nav' + (t === now ? ' on' : '') + '" data-act="go" data-to="' + t.pages[0][0] + '"' + (t === now ? ' aria-current="page"' : '') + ' aria-label="' + t.name + '">' + K.art(t.icon, 30) + '<span>' + t.name + '</span></button>').join('');
    const view = (V[route] || V.learn)();
    const next = K.nextHeartMs();
    const led = (cls, to, icon, label, val, title) => '<button class="stat ' + cls + '" data-act="go" data-to="' + to + '" title="' + title + '">' + K.art(icon, 26) + '<span>' + label + '</span><b>' + val + '</b></button>';
    const ledger = '<div class="ledger">' + led('flame' + (K.streakDoneToday() ? ' lit' : ''), 'profile', 'flame', 'Streak', S.streak, 'Day streak') +
      led('gem', 'shop', 'gem', 'Gems', K.gemsText(), K.unlimitedGems() ? 'Unlimited gems' : 'Gems') + (K.unlimitedHearts() ? led('heart', 'learn', 'heart', 'Hearts', '&infin;', 'Unlimited hearts') : led('heart', 'shop', 'heart', 'Hearts', S.hearts, next ? 'Next heart in ' + hm(next) : 'Hearts are full')) + '</div>';
    return '<nav class="side" aria-label="Main"><div class="logo">' + K.mascot('idle', 42, 'none') + '<b>kodo</b></div>' +
      '<button class="switch" data-act="switch-open" aria-haspopup="dialog" title="Change language" aria-label="' + K.h(c.name) + ', score ' + sc(S.course) + '. Change language">' + K.badge(c, 34) + '<span class="sw-name">' + K.h(c.name) + '</span><b>' + sc(S.course) + '</b>' + K.icon('down') + '</button>' + nav + ledger + '</nav>' +
      '<main class="main" id="main"><div class="main-in">' + V.updateBar() + pageBar(route) + view + '</div></main>' +
      '<aside class="rail" aria-label="Today">' + V.rail() + '</aside>';
  };

  /* ---------- languages: the switcher that drops from the header, and the score page ---------- */
  const scoreBar = (cid) => { const n = K.scoreNext(cid); const at = K.score(cid); return '<div class="sbar"><b>' + sc(cid) + '</b>' + bar(n ? (at - n.from) / (n.to - n.from) : 1) + '<span>' + (n ? n.to : K.scoreMax(cid)) + '</span></div>'; };
  V.switcher = () => {
    const S = K.S; const mine = K.order.filter((id) => S.courses[id] || id === S.course); const rest = K.order.filter((id) => !mine.includes(id)); const c = K.courses[S.course]; const n = K.scoreNext(S.course);
    const tile = (id, own) => { const x = K.courses[id]; const on = id === S.course; return '<button class="ltile' + (on ? ' on' : '') + '" data-act="pick-course" data-id="' + id + '" title="' + K.h(x.blurb) + '"' + (on ? ' aria-current="true"' : '') + '>' + K.badge(x, 54) + '<b>' + K.h(x.name) + '</b>' + (own ? '<small>' + sc(id) + '</small>' : '') + '</button>'; };
    return '<h2 class="vh">Languages</h2><div class="ltiles">' + mine.map((id) => tile(id, true)).join('') + '</div>' +
      '<div class="card scorecard">' + scoreBar(S.course) + '<p class="muted">' + (n ? 'Finish ' + (n.to === K.UNIT_POINTS ? 'your first unit' : K.h(n.t)) + ' to reach ' + n.to + '.' : 'You have finished the whole course.') + '</p><button class="link" data-act="score-open" data-id="' + S.course + '">About your ' + K.h(c.name) + ' score</button></div>' +
      (rest.length ? '<h3>Add a language</h3><div class="ltiles">' + rest.map((id) => tile(id, false)).join('') + '</div>' : '');
  };
  V.scoreModal = (cid) => {
    const c = K.courses[cid]; const at = K.score(cid); const marks = K.scoreMarks(cid);
    let h = '<div class="score-top"><h2>' + K.h(c.name) + ' score</h2><button class="iconbtn" data-act="close-modal" aria-label="Close">' + K.icon('x') + '</button></div><div class="score-big">' + K.badge(c, 76) + '<b>' + sc(cid) + '</b></div>' +
      '<p class="score-how">Every unit you finish adds ' + K.UNIT_POINTS + ' points. Units you skip with a test count too. The full course is ' + K.scoreMax(cid) + '.</p><ol class="marks">';
    marks.forEach((m, i) => {
      const got = at >= m.at; const nx = marks[i + 1]; const fill = nx ? K.clamp((at - m.at) / (nx.at - m.at), 0, 1) : 0; const last = !nx;
      h += '<li class="' + (got ? 'got' : '') + '"><span class="mk">' + K.icon(got ? 'check' : last ? 'trophy' : 'star') + '</span>' + (nx ? '<span class="mline"><i style="height:' + Math.round(fill * 100) + '%"></i></span>' : '') + '<div><b>' + m.at + '</b><strong>' + K.h(m.t) + '</strong><p>' + K.h(m.d) + '</p></div></li>';
    });
    return h + '</ol>';
  };

  V.rail = () => {
    const S = K.S;
    let h = '';
    if (K.boostOn()) h += '<div class="card boost">' + K.art('bolt', 34) + '<div><b>Double XP is on</b><span>' + hm(S.boostUntil - K.now()) + ' left</span></div></div>';
    if (S.frozeNote) h += '<div class="card freeze">' + K.art('snow', 34) + '<div><b>Streak freeze used</b><span>It covered ' + S.frozeNote + ' missed day' + (S.frozeNote > 1 ? 's' : '') + '.</span></div><button class="iconbtn sm" data-act="dismiss-freeze" title="Dismiss">' + K.icon('x') + '</button></div>';
    const tx = K.todayXp(); const met = tx >= S.dailyGoal;
    h += '<div class="card goal"><div class="card-h"><b>Today</b><button class="link" data-act="go" data-to="settings">Change goal</button></div>' +
      '<p class="goal-n"><b>' + tx + '</b> of ' + S.dailyGoal + ' XP</p>' + bar(tx / S.dailyGoal) +
      '<p class="muted">' + (met ? 'You did it! See you tomorrow.' : tx ? 'Only ' + (S.dailyGoal - tx) + ' XP to go.' : 'One lesson gets you going.') + '</p></div>';
    h += '<div class="card"><div class="card-h"><b>' + (S.streak ? S.streak + ' day streak' : 'Start a streak') + '</b></div>' + V.week() + '</div>';
    K.ensureQuests();
    h += '<div class="card"><div class="card-h"><b>Daily quests</b><button class="link" data-act="go" data-to="quests">See all</button></div>';
    S.quests.list.forEach((q) => { h += '<div class="quest sm">' + K.art(K.questIcon(q), 34) + '<div><b>' + K.h(K.questText(q)) + '</b>' + bar(q.p / q.n) + '</div></div>'; });
    return h + '</div>';
  };
  /* the week as seven days, lit for each day practised */
  V.week = () => {
    const week = K.weekStart();
    return '<div class="week">' + 'MTWTFSS'.split('').map((d, i) => { const day = K.addDays(week, i); const on = (K.S.dayXp[day] || 0) > 0; return '<div class="wd' + (on ? ' on' : '') + (day === K.today() ? ' today' : '') + '" style="--i:' + i + '"><i>' + (on ? K.art('flame', 24) : '') + '</i><span>' + d + '</span></div>'; }).join('') + '</div>';
  };

  /* ---------- learn ---------- */
  /* "How well do you know it?" The answer decides where the course starts. */
  V.placement = () => {
    const cid = K.S.course; const c = K.courses[cid];
    /* how much you know, as bars that fill up */
    const LV = { 0: 0, 1: 1, 2: 2, 3: 3, 6: 4, 9: 5 };
    const level = (n) => '<svg class="pic" viewBox="0 0 44 32" aria-hidden="true">' + [0, 1, 2, 3, 4].map((i) => '<rect' + (i < n ? ' class="on"' : '') + ' x="' + (1 + i * 9) + '" y="' + (22 - i * 5) + '" width="6" height="' + (9 + i * 5) + '" rx="3"/>').join('') + '</svg>';
    const row = (s, title, text) => '<button class="prow" data-act="place" data-s="' + s + '">' + level(LV[s]) + '<span class="grow"><b>' + title + '</b><span>' + text + '</span></span><span class="s">' + (s ? 'Take the check' : 'Start') + '</span></button>';
    let h = '<div class="titleblock">' + K.fox('think', 120, undefined, 'nod') + '<div><h1>How well do you know ' + K.h(c.name) + '?</h1><p>Kodo uses your answer to choose where the course starts. Every answer is fine.</p></div></div><div class="prows">' +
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
    const nar = V.narrow();
    const curSec = K.sectionOf(cid, pos.u);
    if (!V.sec || V.sec.cid !== cid) V.sec = { cid: cid, i: curSec };
    const si = K.clamp(V.sec.i, 0, c.sections.length - 1); const sec = c.sections[si];
    const step = (to, dir) => '<button class="iconbtn go-' + dir + '" data-act="sec" data-i="' + to + '"' + (to < 0 || to >= c.sections.length ? ' disabled' : '') + ' aria-label="' + (dir === 'prev' ? 'Previous' : 'Next') + ' section">' + K.icon('arrow') + '</button>';
    const prog = V.secProgress(cid, si);
    let h = '<div class="sec" style="' + K.accentVars(si) + '">' + step(si - 1, 'prev') + '<button class="sec-in" data-act="sections" title="See every section"><h1>' + K.h(sec.t) + '</h1><span>Section ' + (si + 1) + ' of ' + c.sections.length + '</span>' + bar(prog.n / prog.of) + '</button>' + step(si + 1, 'next') + '</div>';
    h += '<div class="sechead"><p>' + K.h(sec.d) + '</p>' + (sec.first > pos.u ? '<button class="btn sm" data-act="jump" data-u="' + sec.first + '">Test into this section</button>' : '') + '</div>';
    sec.units.forEach((u, k) => {
      const ui = sec.first + k; const N = K.unitLen(cid, ui); const locked = ui > pos.u; const unitDone = K.unitDone(cid, ui);
      const here = pos.u === ui && pos.l < N ? pos.l : -1; const P = path(ui, N, nar, here); const H = P[N][1] + END;
      h += '<section class="unit' + (locked ? ' locked' : '') + '" style="' + K.accentVars(si) + '"><header class="unit-head"><div class="banner"><div class="bn-text"><h2>' + K.h(u.t) + '</h2><p>Unit ' + (ui + 1) + (locked || !unitDone ? ', reach score ' + (ui + 1) * K.UNIT_POINTS : ', score ' + (ui + 1) * K.UNIT_POINTS) + '<span>. ' + K.h(u.d) + '</span></p></div>' +
        '<button class="bn-notes" data-act="guide" data-u="' + ui + '" title="Notes for this unit" aria-label="Notes for unit ' + (ui + 1) + '">' + K.icon('notes') + '</button></div></header>' +
        (locked && ui !== sec.first ? '<div class="unit-skip"><button class="btn sm" data-act="jump" data-u="' + ui + '">Skip test</button></div>' : '') +
        '<div class="sheet" style="height:' + H + 'px">';
      const place = (pt, i) => ' style="--x:' + pt[0] + 'px;--y:' + pt[1] + 'px;--i:' + i + '"';
      for (let l = 0; l < N; l++) {
        const pt = P[l]; const done = K.lessonDone(cid, ui, l); const legend = st.legend[K.lessonKey(ui, l)]; const current = l === here; const review = l >= N - 1;
        const cls = legend ? ' legend' : done ? ' done' : current ? ' current' : ' locked';
        const name = K.lessonTitle(cid, ui, l); const pn = K.partCount(cid, ui, l); const pd = pn > 1 ? K.partsDone(cid, ui, l) : 0;
        h += '<div class="node-row"' + place(pt, l) + '>' +
          '<button class="node' + cls + (review ? ' review' : '') + '" data-act="node" data-u="' + ui + '" data-l="' + l + '" title="' + K.h(name) + '" aria-label="Unit ' + (ui + 1) + ', ' + K.h(name) + (legend ? ', legendary' : done ? ', done' : current ? ', start' : ', locked') + (pn > 1 ? ', ' + pd + ' of ' + pn + ' parts done' : '') + '">' +
          (current ? ring(pn, pd) : '') + (legend ? K.icon('crown') : done ? K.icon('check') : current ? K.icon('play') : review ? K.icon('star') : K.icon('lock')) + '</button>' +
          (current ? '<span class="go" aria-hidden="true">' + (pd ? 'Continue' : 'Start') + '</span><div class="here ' + (pt[0] <= 0 ? 'r' : 'l') + '"><button class="fox-btn" data-act="poke" aria-label="Say hello to Kodo">' + K.fox('happy', nar ? 112 : 128, undefined, 'bob') + '</button></div>' : '') + '</div>';
      }
      const open = st.chests['u' + ui]; const ready = unitDone && !open;
      h += '<div class="node-row"' + place(P[N], N) + '><button class="node chest' + (open ? ' opened' : ready ? ' ready' : ' locked') + '" data-act="chest" data-u="' + ui + '" aria-label="Unit ' + (ui + 1) + ' chest' + (open ? ', opened' : ready ? ', ready to open' : ', locked') + '">' + K.art(open ? 'chestOpen' : 'chest', 66) + '</button>' + (ready ? '<span class="go" aria-hidden="true">Open</span>' : '') + '</div></div></section>';
    });
    if (si < c.sections.length - 1) h += '<div class="secnext"><button class="btn big" data-act="sec" data-i="' + (si + 1) + '">Next: ' + K.h(c.sections[si + 1].t) + ' ' + K.icon('arrow') + '</button></div>';
    if (pos.u >= c.units.length) h += '<div class="card finish">' + K.fox('cheer', 150, undefined, 'party') + '<div><h3>You finished ' + K.h(c.name) + '!</h3><p class="muted">Go legendary on any lesson, keep your streak alive in Practice, or pick up another language.</p></div></div>';
    return h;
  };
  V.secProgress = (cid, i) => { const s2 = K.courses[cid].sections[i]; let n = 0; let of = 0; s2.units.forEach((u, k) => { const len = K.unitLen(cid, s2.first + k); of += len; for (let l = 0; l < len; l++) if (K.lessonDone(cid, s2.first + k, l)) n++; }); return { n: n, of: of }; };
  /* every section of the course, in order */
  V.sections = () => {
    const cid = K.S.course; const c = K.courses[cid]; const cur = K.sectionOf(cid, K.position(cid).u); const on = V.sec && V.sec.cid === cid ? V.sec.i : cur;
    let h = '<h2>' + K.h(c.name) + '</h2><p class="muted">' + K.lessonsDone(cid) + ' of ' + K.courseLessons(cid) + ' lessons done. Pick a section to look around.</p><div class="secrows">';
    c.sections.forEach((s2, i) => {
      const p = V.secProgress(cid, i); const done = K.sectionDone(cid, i);
      h += '<button class="secrow' + (i === on ? ' on' : '') + (i > cur ? ' ahead' : '') + '" data-act="sec" data-i="' + i + '" style="' + K.accentVars(i) + '"><span class="secno">' + (done ? K.icon('check') : i + 1) + '</span><span class="grow"><b>' + K.h(s2.t) + '</b>' + (i > cur ? '' : bar(p.n / p.of)) + '</span><small>' + (done ? 'Finished' : i > cur ? 'Not reached yet' : p.n + ' of ' + p.of) + '</small></button>';
    });
    return h + '</div><div class="row end"><button class="btn" data-act="close-modal">Close</button></div>';
  };

  V.stage = (inner) => '<div class="stage">' + inner + '</div>';

  V.nodeModal = (ui, l) => {
    const cid = K.S.course; const c = K.courses[cid]; const st = K.cs(cid); const pos = K.position(cid);
    const done = K.lessonDone(cid, ui, l); const current = pos.u === ui && pos.l === l; const legend = st.legend[K.lessonKey(ui, l)];
    const W = K.written(cid, ui); const review = l >= W; const pn = K.partCount(cid, ui, l); const pd = K.partsDone(cid, ui, l);
    let h = '<h2>' + K.h(K.lessonTitle(cid, ui, l)) + '</h2><p class="muted">Unit ' + (ui + 1) + ', ' + K.h(c.units[ui].t) + ' &middot; Lesson ' + (l + 1) + ' of ' + (W + 1) + (pn > 1 ? ' &middot; ' + (done ? pn + ' parts' : 'Part ' + (pd + 1) + ' of ' + pn) : '') + '</p>';
    if (!done && !current) return h + '<p>Finish the lessons before this one to unlock it, or use <b>Skip test</b> on the unit to test out.</p><div class="row end"><button class="btn" data-act="close-modal">Got it</button></div>';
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
     own: the learner's own wall, where a levelled badge says what the next level asks for.
     kind: a badge opens its dialog when clicked; 'other' is on someone else's profile, 'flat' is not clickable. */
  V.badgeTile = (b, earned, own, kind) => {
    const c = b.cid ? K.courses[b.cid] : null; const when = own && K.S.badges && K.S.badges[b.id]; const tier = K.tierOf(b);
    const lad = b.special ? null : K.ladderOf(b.id); const i = lad ? lad.indexOf(b.id) : -1; const lvl = lad && earned ? i + 1 : 0;
    const next = lad && own && earned ? K.badgeById(lad[i + 1]) : null;
    const spk = (n) => { let s = ''; for (let k = 0; k < n; k++) s += '<i class="spk"></i>'; return s; };
    let mark = c ? K.badge(c, 34) + '<i class="bmark">' + (b.mark === 'star' ? K.icon('star') : b.mark) + '</i>' : K.icon(b.icon);
    if (b.special) mark = '<i class="halo"></i><i class="hex"></i>' + mark + spk(4); else if (earned && tier >= 5) mark += spk(3);
    const pips = lad ? '<span class="bpips' + (lad.length > 6 ? ' many' : '') + '" role="img" aria-label="Level ' + lvl + ' of ' + lad.length + '">' + lad.map((x, k) => '<i' + (k < lvl ? ' class="on"' : '') + '></i>').join('') + '</span>' : '';
    const tag = kind === 'flat' ? 'div' : 'button';
    return '<' + tag + (kind === 'flat' ? '' : ' type="button" data-act="badge-open" data-id="' + K.h(b.id) + '" data-on="' + (earned ? 1 : 0) + '" data-mine="' + (kind === 'other' ? 0 : 1) + '"') + ' class="btile t' + tier + (earned ? ' has' : '') + (c ? ' lang' : '') + (b.special ? ' special sp-' + K.h(b.id.slice(2)) : '') + '" title="' + K.h(b.d) + (next ? '. Next level: ' + K.h(next.d) : '') + (when ? '. Earned ' + K.h(when) : '') + '"><span class="bflag">' + mark + '</span><b>' + K.h(b.name) + '</b>' + pips + '<small>' + (next ? 'Next: ' + K.h(next.d) : K.h(b.d)) + '</small></' + tag + '>';
  };
  /* The badge dialog: the badge drawn large, what it is for, and for a badge with levels a bar of all of them.
     o: { id: the level being shown, top: the highest level reached or '' for none, mine: whether dates are known } */
  const levelOf = (o) => { const lad = K.ladderOf(o.id) || [o.id]; return { lad: lad, at: lad.indexOf(o.id), top: o.top ? lad.indexOf(o.top) : -1 }; };
  V.badgeInfo = (o) => {
    const b = K.badgeById(o.id); const l = levelOf(o); const got = l.at <= l.top; const day = o.mine && got && K.S.badges && K.S.badges[b.id];
    const d = /^\d{4}-\d{2}-\d{2}$/.test(day || '') ? new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
    const state = b.special ? 'Special badge. It cannot be earned in lessons.' : got ? (d ? 'Earned ' + d : l.lad.length > 1 ? 'Reached' : 'Earned') : l.lad.length > 1 && l.top >= 0 ? 'Not reached yet' : 'Not earned yet';
    return '<div class="bbig">' + V.badgeTile(b, got, false, 'flat') + '</div><h2>' + K.h(b.name) + '</h2><p class="bdesc">' + K.h(b.d) + '</p><p class="muted small">' + (l.lad.length > 1 ? 'Level ' + (l.at + 1) + ' of ' + l.lad.length + '. ' : '') + state + '</p>';
  };
  V.badgeModal = (o) => {
    const l = levelOf(o);
    let h = '<div class="bdlg"><div id="bd-info" aria-live="polite">' + V.badgeInfo(o) + '</div>';
    if (l.lad.length > 1) {
      h += '<div class="blevels' + (l.lad.length > 8 ? ' many' : '') + '" role="group" aria-label="Levels of this badge">' + l.lad.map((id, i) => {
        const b = K.badgeById(id); const got = i <= l.top;
        return '<button type="button" class="blv' + (got ? ' got' : '') + (i === l.at ? ' on' : '') + '" data-act="badge-level" data-id="' + K.h(id) + '" data-top="' + K.h(o.top || '') + '" data-mine="' + (o.mine ? 1 : 0) + '" aria-pressed="' + (i === l.at) + '" aria-label="Level ' + (i + 1) + ', ' + K.h(b.name) + (got ? ', reached' : ', not reached yet') + '"><i></i><span>' + (i + 1) + '</span></button>';
      }).join('') + '</div>';
    }
    return h + '<div class="row center"><button class="btn primary" data-act="close-modal">Close</button></div></div>';
  };
  /* a row of badges by id, as pinned to a profile; ids this version does not know are left out */
  V.pinRow = (ids, kind) => { const list = (ids || []).map(K.badgeById).filter(Boolean); return list.length ? '<div class="pinrow">' + list.map((b) => V.badgeTile(b, true, false, kind)).join('') + '</div>' : ''; };
  V.pinModal = () => {
    const pins = K.myPins(); const list = K.pinnable();
    let h = '<h2>Pinned badges</h2><p class="muted">Choose up to ' + K.MAX_PINS + ' badges to show at the top of your profile. <b id="pin-n">' + pins.length + ' of ' + K.MAX_PINS + '</b> chosen.</p>';
    if (!list.length) return h + '<p>You have no badges yet. Finish a lesson to earn the first one.</p><div class="row end"><button class="btn primary" data-act="close-modal">Got it</button></div>';
    h += '<div class="bgrid pick">' + list.map((b) => '<button class="pinpick' + (pins.includes(b.id) ? ' on' : '') + '" data-act="pin-toggle" data-id="' + K.h(b.id) + '" aria-pressed="' + pins.includes(b.id) + '">' + V.badgeTile(b, true, false, 'flat') + '</button>').join('') + '</div>';
    return h + '<div class="row end"><button class="btn primary" data-act="pins-done">Done</button></div>';
  };
  V.badges = () => {
    const S = K.S; const levels = K.allBadges(); const have = levels.filter((b) => S.badges[b.id]).length; const sp = K.mySpecial(); const all = K.badgeWall();
    let h = '<h2>Badges</h2><p class="muted">' + have + ' of ' + levels.length + ' badge levels earned. A badge with dots under it levels up as you go, and looks better each time. Select any badge to see what it is for.</p>';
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
  /* ---------- practice ---------- */
  V.practice = () => {
    const S = K.S; const c = K.courses[S.course]; const n = S.mistakes.filter((m) => K.courses[m.cid]).length; const pos = K.position(S.course);
    const row = (icon, color, title, text, mode, label, off) => '<div class="card item"><div class="pc-ic">' + K.art(icon, 46) + '</div><div class="grow"><b>' + title + '</b><p class="muted">' + text + '</p></div><button class="btn sm' + (off ? '' : ' primary') + '" data-act="start" data-mode="' + mode + '"' + (off ? ' disabled' : '') + '>' + label + '</button></div>';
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
    let h = '<div class="titleblock"><span class="tier" style="color:' + K.TIER_COLORS[L.tier] + '">' + K.art('shield', 84) + '</span><div><h1>' + K.TIERS[L.tier] + ' League</h1><p>Tier ' + (L.tier + 1) + ' of ' + K.TIERS.length + '. Top ' + K.PROMOTE + ' move up' + (L.tier > 0 ? ', bottom ' + K.DEMOTE + ' move down' : '') + '.</p></div><dl class="tb-meta"><div><dt>Ends in</dt><dd>' + dh(K.leagueEndsMs()) + '</dd></div><div><dt>Your XP</dt><dd>' + K.fmt(L.xp) + '</dd></div></dl></div>' +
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
      h += '<div class="card quest' + (i ? '' : ' listtop') + '"><span class="q-ic">' + K.art(K.questIcon(q), 46) + '</span><div class="grow"><b>' + K.h(K.questText(q)) + '</b>' + bar(q.p / q.n) + '<small class="muted">' + Math.floor(q.p) + ' / ' + q.n + '</small></div>' +
        (q.claimed ? '<span class="pill ok">' + K.icon('check') + ' Claimed</span>' : '<button class="btn sm ' + (done ? 'gold' : '') + '" data-act="claim" data-i="' + i + '"' + (done ? '' : ' disabled') + '>' + K.icon('gem') + ' ' + q.gems + '</button>') + '</div>';
    });
    const m = S.month; const md = new Date(K.now()).toLocaleString('en-US', { month: 'long' });
    h += '<h2>' + md + ' challenge</h2><div class="card quest"><span class="q-ic gold">' + K.art('trophy', 46) + '</span><div class="grow"><b>Complete ' + K.MONTH_TARGET + ' quests this month</b>' + bar(m.done / K.MONTH_TARGET) + '<small class="muted">' + Math.min(m.done, K.MONTH_TARGET) + ' / ' + K.MONTH_TARGET + '</small></div>' +
      (m.claimed ? '<span class="pill ok">' + K.icon('check') + ' Badge earned</span>' : '<button class="btn sm gold" data-act="claim-month"' + (m.done >= K.MONTH_TARGET ? '' : ' disabled') + '>' + K.icon('gem') + ' 300</button>') + '</div>';
    return h;
  };

  /* ---------- shop ---------- */
  V.shop = () => {
    const S = K.S; const P = K.PRICES;
    const item = (icon, color, title, text, act, label, disabled) => '<div class="card item"><div class="pc-ic">' + K.art(icon, 46) + '</div><div class="grow"><b>' + title + '</b><p class="muted">' + text + '</p></div><button class="btn sm ' + (disabled ? '' : 'primary') + '" data-act="buy" data-what="' + act + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button></div>';
    const price = (n) => K.icon('gem') + ' ' + n;
    let h = '<div class="titleblock"><div><h1>Shop</h1><p>Earn gems from quests, chests, achievements and leagues.</p></div><dl class="tb-meta"><div><dt>Your gems</dt><dd>' + K.gemsText() + '</dd></div></dl></div><h2 style="margin-top:0">Power-ups</h2>';
    if (!K.unlimitedHearts()) h += item('heart', 'var(--bad)', 'Heart refill', 'Back to five full hearts so you can keep learning.', 'refill', S.hearts >= K.MAX_HEARTS ? 'Full' : price(P.refill), S.hearts >= K.MAX_HEARTS);
    h += item('snow', 'var(--blue)', 'Streak freeze', 'Protects your streak for one missed day. You hold ' + S.freezes + ' of 2.', 'freeze', S.freezes >= 2 ? 'Equipped' : price(P.freeze), S.freezes >= 2);
    h += item('bolt', 'var(--gold-ink)', 'Double XP boost', 'Every session is worth twice the XP for 15 minutes.', 'boost', K.boostOn() ? 'Active' : price(P.boost), K.boostOn());
    h += '<h2>Outfits for Kodo</h2><div class="grid outfits">';
    K.OUTFITS.forEach((o) => {
      const own = S.outfits.includes(o.id); const on = S.outfit === o.id;
      h += '<div class="card outfit' + (on ? ' on' : '') + '">' + K.fox('happy', 150, o.id, on ? 'party' : '') + '<b>' + o.name + '</b><button class="btn sm ' + (on ? '' : 'primary') + '" data-act="buy" data-what="' + o.id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Wearing' : own ? 'Wear' : price(o.price)) + '</button></div>';
    });
    return h + '</div>';
  };

  /* ---------- profile ---------- */
  V.profile = () => {
    const S = K.S; const st = S.stats; const total = st.correct + st.wrong;
    const cloudOn = !!(K.cloud && K.cloud.on); const me = cloudOn && K.cloud.user() ? K.cloud.social.profile : null;
    const tile = (icon, color, val, label) => '<div class="ptile">' + K.art(icon, 38) + '<div><b>' + val + '</b><small>' + label + '</small></div></div>';
    let h = '<div class="titleblock">' + K.fox('happy', 120, undefined, 'bob') + '<div><h1>' + K.h(S.name || 'Coder') + '</h1><p>' + (me ? '<b class="handle">@' + K.h(me.handle) + '</b> &middot; ' : '') + 'Learning since ' + K.parseDay(S.joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</p></div><dl class="tb-meta"><div><dt>Level</dt><dd>' + K.level() + '</dd></div></dl></div>';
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
    h += '</div><h2>Languages</h2><div class="card pcourses">' + K.order.filter((id) => S.courses[id]).map((id) => '<button class="pscore" data-act="score-open" data-id="' + id + '">' + K.badge(K.courses[id], 40) + '<span class="grow"><b>' + K.h(K.courses[id].name) + '</b>' + scoreBar(id) + '</span></button>').join('') + '</div>' + V.badges() + '<h2>Achievements</h2><p class="muted">' + K.ACH.reduce((n, a) => n + K.achLevel(a), 0) + ' of ' + K.ACH.reduce((n, a) => n + a.tiers.length, 0) + ' levels reached. Each level pays 20 gems.</p><div class="grid two">';
    K.ACH.forEach((a) => {
      const lv = K.achLevel(a); const maxed = lv >= a.tiers.length; const goal = a.tiers[Math.min(lv, a.tiers.length - 1)]; const v = a.v(S);
      h += '<div class="card ach' + (lv ? ' has' : '') + '"><div class="ach-ic">' + K.art(a.icon, 40) + '<em>' + (maxed ? 'Max' : 'Lv ' + lv) + '</em></div><div class="grow"><b>' + a.name + '</b><p class="muted small">' + (maxed ? 'Fully completed.' : a.d(goal)) + '</p>' + bar(maxed ? 1 : v / goal) + '<small class="muted">' + K.fmt(Math.min(v, goal)) + ' / ' + K.fmt(goal) + '</small></div></div>';
    });
    h += '</div>';
    return h;
  };

  /* ---------- account (only when cloud save is set up) ---------- */
  const since = (t) => { const m = Math.floor((K.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + ' h ago'; };
  const cloudCards = () => {
    const C = K.cloud; if (!C || !C.on) return '';
    const u = C.user();
    if (!u) return '<h2>Cloud save</h2><div class="card set">' + K.mascot('think', 56) + '<div class="grow"><b>Keep your progress safe</b><p class="muted small">A free account saves your progress online, brings it to any device and puts real learners in your league.</p></div><button class="btn sm" data-act="acc-open" data-mode="in">Sign in</button><button class="btn sm primary" data-act="acc-open" data-mode="up">Create account</button></div>';
    const state = C.busy ? 'Syncing…' : C.error ? C.error : C.lastSync ? 'Saved online ' + since(C.lastSync) + '.' : 'Waiting to sync.';
    return '<h2>Cloud save</h2><div class="card set"><div class="grow"><b>' + K.h(u.email) + '</b><p class="muted small' + (C.error && !C.busy ? ' warn' : '') + '">' + K.h(state) + '</p></div><button class="btn sm" data-act="acc-sync">Sync now</button><button class="btn sm" data-act="acc-out">Sign out</button></div>' +
      '<div class="card set"><div class="grow"><b>Delete account</b><p class="muted small">Erase your account, its online save and your league scores. Progress on this device stays.</p></div><button class="btn sm danger" data-act="acc-delete">Delete</button></div>';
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
      const live = F.at && K.dayStr(new Date(F.at)) === K.today();
      F.friends.forEach((f) => {
        const p = live ? f : Object.assign({}, f, { today: false, togetherToday: false });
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
      V.pinRow(shown, p.me || (mine && mine.handle === p.handle) ? '' : 'other') +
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
      in: ['Sign in', 'Your online progress is combined with what is on this device. Nothing is lost.', 'Sign in'],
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
  const onAndroid = () => !!window.kodoHost && window.kodoHost.platform === 'android';
  /* an Android phone needs the file itself; a computer gets the page that lists them */
  const newestUrl = (u) => (onAndroid() ? window.kodoHost.downloadUrl(u.version) : 'https://github.com/cbevss/kodo/releases/latest');
  const updText = (u) => {
    if (!u || u.state === 'off') return 'This copy of Kodo does not update itself.';
    if (u.state === 'checking') return 'Checking for a new version…';
    if (u.state === 'downloading') return 'Downloading Kodo ' + K.h(u.version || '') + '… ' + (u.percent || 0) + '%';
    if (u.state === 'ready') return 'Kodo ' + K.h(u.version || '') + ' is ready. It installs when you restart or next close Kodo.';
    if (u.state === 'manual' && onAndroid()) return 'Kodo ' + K.h(u.version || '') + ' is out. Download it, then open the file to update. Your progress is kept.';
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
    else if (u.state === 'manual') btn = '<a class="btn sm primary" href="' + K.h(newestUrl(u)) + '" target="_blank" rel="noreferrer">Download</a>';
    return '<h2>Updates</h2><div class="card set"><div class="grow"><b>Update automatically</b><p class="muted small">' + (u.mode === 'notify' ? 'Kodo checks GitHub for new versions and tells you when one is out.' : 'Kodo checks GitHub for new versions, downloads them in the background and installs them when you restart.') + '</p></div><button class="toggle' + (on ? ' on' : '') + '" data-act="upd-toggle" role="switch" aria-checked="' + on + '"><i></i></button></div>' +
      '<div class="card set"><div class="grow"><b>Kodo ' + K.h(u.current || K.version || '') + '</b><p class="muted small" id="upd-text">' + updText(u) + '</p></div>' + btn + '</div>';
  };
  V.updateBar = () => {
    const u = K.update;
    if (!u || K.updateHidden === u.version) return '';
    if (u.state === 'ready') return '<div class="updbar"><span>' + K.icon('arrow') + ' <b>Kodo ' + K.h(u.version || '') + ' is ready.</b> Restart to update. Your progress is kept.</span><button class="btn sm primary" data-act="upd-install">Restart and update</button><button class="iconbtn sm" data-act="upd-hide" aria-label="Later">' + K.icon('x') + '</button></div>';
    if (u.state === 'manual') return '<div class="updbar"><span>' + K.icon('arrow') + ' <b>Kodo ' + K.h(u.version || '') + ' is out.</b></span><a class="btn sm primary" href="' + K.h(newestUrl(u)) + '" target="_blank" rel="noreferrer">Download</a><button class="iconbtn sm" data-act="upd-hide" aria-label="Later">' + K.icon('x') + '</button></div>';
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
      '<h2>Preferences</h2>' + tog('sound', 'Sound effects', 'Chimes, taps and little tunes, and a buzz on phones that have one.') +
      '<div class="card set"><div class="grow"><b>Theme</b><p class="muted small">Light is daytime. Dark is night, with the lamps low.</p></div><div class="segs inline"><button class="seg' + (s.theme === 'dark' ? ' on' : '') + '" data-act="theme" data-t="dark"><b>Dark</b></button><button class="seg' + (s.theme === 'light' ? ' on' : '') + '" data-act="theme" data-t="light"><b>Light</b></button></div></div>' +
      tog('motion', 'Animations', 'Kodo moving about, drifting clouds, confetti and everything else that moves.') +
      (K.festiveSeason() ? '<div class="card set"><div class="grow"><b>Christmas look</b><p class="muted small">A Santa hat for Kodo and a little snow. It ends by itself on 6 January.</p></div><button class="toggle' + (s.festive !== false ? ' on' : '') + '" data-act="toggle" data-key="festive" role="switch" aria-checked="' + (s.festive !== false) + '"><i></i></button></div>' : '') + (onAndroid() ? '' : tog('reminders', 'Practice reminders', 'A desktop notification in the evening if you have not practised, while Kodo is open.')) + updateCards() +
      '<h2>Your data</h2><div class="card set"><div class="grow"><b>Backup</b><p class="muted small">' + (K.cloud && K.cloud.user() ? 'Your progress is saved online too. Export a copy as a file if you want one.' : 'Progress is stored on this device only. Export it to move to another one.') + '</p></div><button class="btn sm" data-act="export">Export</button><button class="btn sm" data-act="import">Import</button></div>' +
      '<div class="card set"><div class="grow"><b>Reset ' + K.h(K.courses[S.course].name) + ' progress</b><p class="muted small">Start ' + K.h(K.courses[S.course].name) + ' again from the placement question. Your other languages, XP, streak, gems and badges are kept.</p></div><button class="btn sm danger" data-act="reset">Reset ' + K.h(K.courses[S.course].name) + '</button></div>' +
      '<h2>About</h2><div class="card set">' + K.mascot('idle', 64) + '<div class="grow"><b>Kodo <span id="ver"></span></b><p class="muted small">Free and open source under the MIT license. ' + K.order.length + ' languages, no ads, no tracking' + (K.cloud && K.cloud.on ? ', and an account only if you want one.' : ', no account.') + '</p></div><a class="btn sm" href="https://github.com/cbevss/kodo" target="_blank" rel="noreferrer">GitHub</a></div>' +
      (onAndroid() ? '' : '<p class="muted small">Shortcuts: number keys pick an answer, Enter checks and continues.</p>');
  };

  /* ---------- onboarding ---------- */
  V.onboard = (step, data) => {
    let h = '<div class="ob"><div class="ob-card s' + step + '">';
    if (step === 0) h += V.stage(K.fox('happy', 230, 'none', 'bob')) + '<div class="ob-tb"><div><h1>Learn to code in five-minute lessons</h1><p>' + K.order.length + ' languages, 100 or more lessons each. Every lesson shows you an idea first, then lets you try it.</p></div><button class="btn primary big" data-act="ob-next">Get started</button></div>' + (K.cloud && K.cloud.on ? '<button class="link" data-act="acc-open" data-mode="in">I already have an account</button>' : '');
    else if (step === 1) h += V.stage(K.fox('wink', 190, 'none', 'bob')) + '<h1>What is your name?</h1><p class="muted">Shown on your profile and in the weekly league.</p><input id="ob-name" class="input big" maxlength="20" placeholder="Your name" value="' + K.h(data.name || '') + '" autofocus><button class="btn primary big" data-act="ob-name">Continue</button>';
    else if (step === 2) {
      h += '<h1>What do you want to learn first?</h1><p class="muted">You can add more languages later.</p><div class="grid courses ob-grid">';
      K.order.forEach((id) => { const c = K.courses[id]; h += '<button class="course' + (data.course === id ? ' on' : '') + '" data-act="ob-course" data-id="' + id + '">' + K.badge(c, 46) + '<b>' + K.h(c.name) + '</b><span>' + K.h(c.blurb) + '</span></button>'; });
      h += '</div><button class="btn primary big" data-act="ob-next"' + (data.course ? '' : ' disabled') + '>Continue</button>';
    } else {
      h += V.stage(K.fox('cheer', 190, 'none', 'party')) + '<h1>Pick a daily goal</h1><p class="muted">One lesson is about 10 to 20 XP.</p><div class="segs">';
      [[10, 'Casual'], [20, 'Regular'], [30, 'Serious'], [50, 'Intense']].forEach((g) => { h += '<button class="seg' + (data.goal === g[0] ? ' on' : '') + '" data-act="ob-goal" data-n="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[0] + ' XP / day</span></button>'; });
      h += '</div><button class="btn primary big" data-act="ob-done">Start learning</button>';
    }
    return h + '</div></div>';
  };
})(window.K);

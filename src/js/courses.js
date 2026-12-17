'use strict';
/* Turns compact course data into concrete exercises and lesson plans. */
(function (K) {
  K.LESSONS_PER_UNIT = 4;
  K.LESSON_SIZE = 10;
  const pools = {};

  const outsOf = (c) => {
    if (!c._outs) {
      c._outs = [];
      c.units.forEach((u) => (u.sn || []).forEach((s) => { if (s.o != null && !c._outs.includes(s.o)) c._outs.push(s.o); }));
    }
    return c._outs;
  };
  const tokenBank = (c) => {
    if (!c._toks) {
      const set = new Set();
      c.units.forEach((u) => (u.sn || []).forEach((s) => { if (!s.c.includes('\n')) K.tokens(s.c).forEach((t) => set.add(t)); }));
      c._toks = Array.from(set);
    }
    return c._toks;
  };

  K.unitPool = (cid, ui) => {
    const key = cid + ':' + ui;
    if (pools[key]) return pools[key];
    const c = K.courses[cid]; const U = c.units[ui]; const ex = [];
    const rnd = K.rng('pool:' + key);
    (U.q || []).forEach((x) => ex.push({ type: 'mcq', prompt: x.q, code: x.c, answer: x.a, options: [x.a].concat(x.w), why: x.y }));
    (U.sn || []).forEach((x) => {
      if (x.o != null) {
        let wrong = (x.w || []).slice();
        if (wrong.length < 3) {
          const cands = K.shuffle(outsOf(c).filter((o) => o !== x.o && !wrong.includes(o)), rnd);
          wrong = wrong.concat(cands.slice(0, 3 - wrong.length));
        }
        ex.push({ type: 'output', prompt: x.p || c.ask || 'What does this code print?', code: x.c, answer: x.o, options: [x.o].concat(wrong.slice(0, 3)), why: x.y });
      }
      if (x.s && !x.c.includes('\n')) {
        const toks = K.tokens(x.c);
        if (toks.length >= 3 && toks.length <= 14) {
          const extra = K.shuffle(tokenBank(c).filter((t) => !toks.includes(t)), rnd).slice(0, Math.min(3, Math.max(1, 8 - toks.length)));
          ex.push({ type: 'arrange', prompt: x.s, code: x.c, extra: extra });
        }
      }
    });
    (U.bl || []).forEach((x) => ex.push({ type: 'blank', prompt: x.s || 'Fill in the blank', code: x.c, answer: x.a, options: [x.a].concat(x.w), why: x.y }));
    (U.tf || []).forEach((x) => ex.push({ type: 'tf', prompt: x[0], answer: x[1] ? 'True' : 'False', options: ['True', 'False'], why: x[2] }));
    (U.bug || []).forEach((x) => ex.push({ type: 'bug', prompt: x.s || 'Tap the line with the bug', lines: x.l, answer: x.b, why: x.y }));
    ex.forEach((e, i) => { e.id = key + ':' + i; e.cid = cid; e.ui = ui; });
    const match = (U.pairs && U.pairs.length >= 3) ? { type: 'match', prompt: 'Match the pairs', pairs: U.pairs.slice(0, 5), id: key + ':m', cid: cid, ui: ui } : null;
    pools[key] = { ex: ex, match: match };
    return pools[key];
  };

  const toHard = (e) => (e.type === 'arrange' && e.code.length <= 44
    ? { type: 'type', prompt: e.prompt, code: e.code, id: e.id + ':t', cid: e.cid, ui: e.ui } : e);

  const unlockedUnits = (cid) => {
    const c = K.courses[cid]; const st = K.cs(cid); const list = [];
    c.units.forEach((u, ui) => { if (st.done[ui + '.0']) list.push(ui); });
    return list.length ? list : [0];
  };

  /* Build the exercise list for a session. */
  K.buildLesson = (o) => {
    const cid = o.course; const rnd = K.rng(['lesson', cid, o.unit, o.lesson, o.mode, o.attempt || 0].join(':'));
    let list = [];
    if (o.mode === 'lesson') {
      const P = K.unitPool(cid, o.unit);
      const base = K.shuffle(P.ex, K.rng('order:' + cid + ':' + o.unit));
      const mine = base.filter((e, i) => i % K.LESSONS_PER_UNIT === o.lesson);
      const rest = K.shuffle(base.filter((e) => !mine.includes(e)), rnd);
      list = mine.slice();
      const review = [];
      if (o.unit > 0) {
        const prev = K.unitPool(cid, Math.floor(rnd() * o.unit)).ex;
        review.push.apply(review, K.shuffle(prev, rnd).slice(0, 2));
      }
      const want = K.LESSON_SIZE - (P.match ? 1 : 0) - review.length;
      while (list.length < want && rest.length) list.push(rest.shift());
      list = K.shuffle(list.concat(review), rnd);
      if (P.match) list.splice(Math.min(list.length, 3 + o.lesson % 3), 0, P.match);
    } else if (o.mode === 'legend') {
      const P = K.unitPool(cid, o.unit);
      list = K.shuffle(P.ex, rnd).slice(0, 12).map(toHard);
    } else if (o.mode === 'jump') {
      let all = [];
      for (let u = 0; u < o.unit; u++) all = all.concat(K.unitPool(cid, u).ex);
      list = K.shuffle(all, rnd).slice(0, 12);
    } else if (o.mode === 'mistakes') {
      list = K.S.mistakes.filter((m) => K.courses[m.cid]).slice(0, 10).map((m) => Object.assign({}, m));
    } else { /* practice + speed */
      let all = [];
      unlockedUnits(cid).forEach((u) => { const P = K.unitPool(cid, u); all = all.concat(P.ex); if (P.match && o.mode !== 'speed') all.push(P.match); });
      if (o.mode === 'speed') all = all.filter((e) => e.type !== 'arrange' && e.type !== 'match');
      list = K.shuffle(all, rnd).slice(0, o.mode === 'speed' ? 40 : 10);
    }
    return list.map((e) => Object.assign({}, e, { style: K.courses[e.cid].cm }));
  };

  /* ---------- path progress ---------- */
  K.lessonDone = (cid, ui, li) => (K.cs(cid).done[ui + '.' + li] || 0) > 0;
  K.unitDone = (cid, ui) => { for (let l = 0; l < K.LESSONS_PER_UNIT; l++) if (!K.lessonDone(cid, ui, l)) return false; return true; };
  K.position = (cid) => {
    const c = K.courses[cid];
    for (let u = 0; u < c.units.length; u++) for (let l = 0; l < K.LESSONS_PER_UNIT; l++) if (!K.lessonDone(cid, u, l)) return { u: u, l: l };
    return { u: c.units.length, l: 0 };
  };
  K.courseProgress = (cid) => {
    const c = K.courses[cid]; const st = K.S.courses[cid]; if (!st) return 0;
    let n = 0; const total = c.units.length * K.LESSONS_PER_UNIT;
    for (let u = 0; u < c.units.length; u++) for (let l = 0; l < K.LESSONS_PER_UNIT; l++) if ((st.done[u + '.' + l] || 0) > 0) n++;
    return n / total;
  };
  K.markJump = (cid, ui) => {
    const st = K.cs(cid);
    for (let u = 0; u < ui; u++) for (let l = 0; l < K.LESSONS_PER_UNIT; l++) if (!st.done[u + '.' + l]) st.done[u + '.' + l] = 1;
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

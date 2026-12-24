'use strict';
/* Turns course data into lesson plans, and answers questions about progress.
   A course is sections > units > lessons. Each unit has four or more written lessons, which teach with cards and then ask,
   and one last review lesson that Kodo builds from the unit's exercises. See docs/AUTHORING.md. */
(function (K) {
  /* written lessons in a unit, and lessons on the map for it (the written ones plus the review) */
  K.written = (cid, ui) => K.courses[cid].units[ui].lessons.length;
  K.unitLen = (cid, ui) => K.written(cid, ui) + 1;
  const offsets = (cid) => {
    const c = K.courses[cid];
    if (!c._off || c._off.length !== c.units.length + 1) { c._off = [0]; c.units.forEach((u, i) => c._off.push(c._off[i] + u.lessons.length + 1)); }
    return c._off;
  };
  /* a lesson's number on the course, counted from 1 across every unit */
  K.lessonNo = (cid, ui, li) => offsets(cid)[ui] + li + 1;
  K.courseLessons = (cid) => { const o = offsets(cid); return o[o.length - 1]; };
  const pools = {};

  const tokenBank = (c) => {
    if (!c._toks) {
      const set = new Set();
      c.units.forEach((u) => u.lessons.forEach((L) => L.s.forEach((s) => { if (s.build) K.tokens(s.build).forEach((t) => set.add(t)); })));
      c._toks = Array.from(set);
    }
    return c._toks;
  };

  /* one written step as the lesson player wants it */
  const convert = (c, s, id, rnd) => {
    let e = null;
    if (s.k !== undefined) e = { type: 'card', title: s.k, text: s.x || [], code: s.c, shows: s.o };
    else if (s.q !== undefined) e = { type: 'mcq', prompt: s.q, code: s.c, answer: s.a, options: [s.a].concat(s.w), why: s.y };
    else if (s.out !== undefined) e = { type: 'output', prompt: s.p || c.ask || 'What does this code print?', code: s.out, answer: s.a, options: [s.a].concat(s.w), why: s.y };
    else if (s.fill !== undefined) e = { type: 'blank', prompt: s.p || 'Fill in the blank', code: s.fill, answer: s.a, options: [s.a].concat(s.w), why: s.y };
    else if (s.build !== undefined) {
      const toks = K.tokens(s.build);
      const extra = K.shuffle(tokenBank(c).filter((t) => !toks.includes(t)), rnd).slice(0, Math.min(3, Math.max(1, 8 - toks.length)));
      e = { type: 'arrange', prompt: s.p, code: s.build, extra: extra };
    } else if (s.type !== undefined) e = { type: 'type', prompt: s.p, code: s.type };
    else if (s.tf !== undefined) e = { type: 'tf', prompt: s.tf, answer: s.a ? 'True' : 'False', options: ['True', 'False'], why: s.y };
    else if (s.bug !== undefined) e = { type: 'bug', prompt: s.p || 'Tap the line with the mistake', lines: s.bug, answer: s.a, why: s.y };
    else if (s.match !== undefined) e = { type: 'match', prompt: 'Match the pairs', pairs: s.match };
    if (e) e.id = id;
    return e;
  };

  /* every step of a unit: { lessons: [[step...] x4], ex: [exercises], match: [...], cards: [...] } */
  K.unitPool = (cid, ui) => {
    const key = cid + ':' + ui;
    if (pools[key]) return pools[key];
    const c = K.courses[cid]; const U = c.units[ui]; const rnd = K.rng('pool:' + key);
    const out = { lessons: [], ex: [], match: [], cards: [] };
    U.lessons.forEach((L, li) => {
      const steps = [];
      L.s.forEach((s, i) => {
        const e = convert(c, s, key + ':' + li + ':' + i, rnd); if (!e) return;
        e.cid = cid; e.ui = ui; e.li = li; steps.push(e);
        if (e.type === 'card') out.cards.push(e); else if (e.type === 'match') out.match.push(e); else out.ex.push(e);
      });
      out.lessons.push(steps);
    });
    pools[key] = out;
    return out;
  };

  const toHard = (e) => (e.type === 'arrange' && e.code.length <= 44
    ? { type: 'type', prompt: e.prompt, code: e.code, id: e.id + ':t', cid: e.cid, ui: e.ui, li: e.li } : e);

  /* exercises from the lessons this learner has finished: nothing they have not been taught */
  const learned = (cid) => {
    const c = K.courses[cid]; let all = []; let match = [];
    c.units.forEach((u, ui) => {
      const P = K.unitPool(cid, ui);
      for (let l = 0; l < u.lessons.length; l++) {
        if (K.lessonDone(cid, ui, l)) { all = all.concat(P.ex.filter((e) => e.li === l)); match = match.concat(P.match.filter((e) => e.li === l)); continue; }
        /* a lesson under way counts for the parts that are finished */
        const n = K.partsDone(cid, ui, l); if (!n) continue;
        K.lessonParts(cid, ui, l).slice(0, n).forEach((steps) => steps.forEach((e) => { if (e.type === 'match') match.push(e); else if (e.type !== 'card') all.push(e); }));
      }
    });
    return { ex: all, match: match };
  };
  K.learnedCount = (cid) => learned(cid).ex.length;

  /* Build the list of steps for a session. */
  K.buildLesson = (o) => {
    const cid = o.course; const c = K.courses[cid];
    const rnd = K.rng(['lesson', cid, o.unit, o.lesson, o.mode, o.attempt || 0].join(':'));
    let list = [];
    if (o.mode === 'lesson') {
      const P = K.unitPool(cid, o.unit);
      if (o.lesson < K.written(cid, o.unit)) list = o.part != null ? K.lessonParts(cid, o.unit, o.lesson)[o.part].slice() : P.lessons[o.lesson].slice();
      else {
        /* the review: three from each lesson, in lesson order, with a match in the middle */
        for (let l = 0; l < K.written(cid, o.unit); l++) list = list.concat(K.shuffle(P.ex.filter((e) => e.li === l), rnd).slice(0, 3));
        if (P.match.length) list.splice(6, 0, K.shuffle(P.match, rnd)[0]);
      }
    } else if (o.mode === 'legend') {
      const P = K.unitPool(cid, o.unit);
      /* a lesson's matching exercises count too, so a lesson that leans on them still gives a full legendary run */
      const src = o.lesson < K.written(cid, o.unit) ? P.ex.concat(P.match).filter((e) => e.li === o.lesson) : P.ex;
      list = K.shuffle(src, rnd).slice(0, 10).map(toHard);
    } else if (o.mode === 'jump') {
      /* a test on the units being skipped: from the learner's place up to, not including, unit o.unit */
      const from = Math.min(K.position(cid).u, o.unit - 1); let all = [];
      for (let u = Math.max(0, from); u < o.unit; u++) all = all.concat(K.unitPool(cid, u).ex);
      list = K.shuffle(all, rnd).slice(0, 12);
    } else if (o.mode === 'place') {
      /* questions from each section below the one the learner says they are ready for; fewer per section for a long check */
      for (let s = 0; s < o.section; s++) {
        const sec = c.sections[s]; let all = [];
        sec.units.forEach((u, i) => { all = all.concat(K.unitPool(cid, sec.first + i).ex.filter((e) => e.type !== 'type')); });
        list = list.concat(K.shuffle(all, rnd).slice(0, K.placePer(o.section)).map((e) => Object.assign({}, e, { sec: s })));
      }
    } else if (o.mode === 'mistakes') {
      list = K.S.mistakes.filter((m) => K.courses[m.cid]).slice(0, 10).map((m) => Object.assign({}, m));
    } else { /* practice + speed */
      const L = learned(cid); let all = L.ex;
      if (o.mode === 'speed') all = all.filter((e) => e.type !== 'arrange' && e.type !== 'type');
      else all = all.concat(L.match);
      list = K.shuffle(all, rnd).slice(0, o.mode === 'speed' ? 40 : 10);
    }
    return list.map((e) => Object.assign({}, e, { style: K.courses[e.cid].cm }));
  };

  /* ---------- progress ---------- */
  const key = (ui, li) => ui + ':' + li;
  K.lessonKey = key;
  /* A long lesson is taken in parts, each a sitting of its own. A part starts at a teaching card, and every part
     keeps at least four exercises, so nothing is asked in a part that its own cards or an earlier part did not show. */
  const partsMemo = {};
  K.lessonParts = (cid, ui, li) => {
    const id = cid + ':' + ui + ':' + li; if (partsMemo[id]) return partsMemo[id];
    const steps = li < K.written(cid, ui) ? K.unitPool(cid, ui).lessons[li] : null;
    if (!steps) return (partsMemo[id] = [null]);
    const isCard = (e) => e.type === 'card'; let left = steps.filter((e) => !isCard(e)).length;
    const parts = [[]]; let n = 0;
    steps.forEach((e, i) => {
      if (isCard(e) && i > 0 && !isCard(steps[i - 1]) && n >= 4 && left >= 4) { parts.push([]); n = 0; }
      parts[parts.length - 1].push(e); if (!isCard(e)) { n++; left--; }
    });
    return (partsMemo[id] = parts);
  };
  K.partCount = (cid, ui, li) => K.lessonParts(cid, ui, li).length;
  /* parts finished so far: all of them once the lesson is done */
  K.partsDone = (cid, ui, li) => { const st = K.S.courses[cid]; const n = K.partCount(cid, ui, li); return K.lessonDone(cid, ui, li) ? n : Math.min(n - 1, (st && st.part && st.part[key(ui, li)]) || 0); };
  K.lessonDone = (cid, ui, li) => { const st = K.S.courses[cid]; return !!st && (st.done[key(ui, li)] || 0) > 0; };
  K.unitDone = (cid, ui) => { for (let l = 0; l < K.unitLen(cid, ui); l++) if (!K.lessonDone(cid, ui, l)) return false; return true; };
  K.sectionDone = (cid, si) => { const sec = K.courses[cid].sections[si]; if (!sec) return false; for (let i = 0; i < sec.units.length; i++) if (!K.unitDone(cid, sec.first + i)) return false; return true; };
  K.courseDone = (cid) => { const c = K.courses[cid]; for (let u = 0; u < c.units.length; u++) if (!K.unitDone(cid, u)) return false; return c.units.length > 0; };
  K.position = (cid) => {
    const c = K.courses[cid];
    for (let u = 0; u < c.units.length; u++) for (let l = 0; l < K.unitLen(cid, u); l++) if (!K.lessonDone(cid, u, l)) return { u: u, l: l };
    return { u: c.units.length, l: 0 };
  };
  K.lessonsDone = (cid) => {
    const c = K.courses[cid]; let n = 0;
    for (let u = 0; u < c.units.length; u++) for (let l = 0; l < K.unitLen(cid, u); l++) if (K.lessonDone(cid, u, l)) n++;
    return n;
  };
  K.unitsDone = (cid) => { const c = K.courses[cid]; let n = 0; for (let u = 0; u < c.units.length; u++) if (K.unitDone(cid, u)) n++; return n; };
  K.sectionsDone = (cid) => { const c = K.courses[cid]; let n = 0; for (let s = 0; s < c.sections.length; s++) if (K.sectionDone(cid, s)) n++; return n; };
  K.courseProgress = (cid) => { const c = K.courses[cid]; return K.S.courses[cid] ? K.lessonsDone(cid) / Math.max(1, K.courseLessons(cid)) : 0; };
  /* The score of a language: every unit is worth the same 2 points, shared out over its lessons and their parts, so a
     whole section is 10 and a finished course is 120. One decimal, always rounded down: a score is never flattered. */
  K.UNIT_POINTS = 2;
  K.score = (cid) => {
    const c = K.courses[cid]; const st = K.S.courses[cid]; if (!c || !st) return 0; let sum = 0;
    for (let u = 0; u < c.units.length; u++) {
      const len = K.unitLen(cid, u); let n = 0;
      for (let l = 0; l < len; l++) n += K.lessonDone(cid, u, l) ? 1 : st.part && st.part[key(u, l)] ? K.partsDone(cid, u, l) / K.partCount(cid, u, l) : 0;
      sum += n / len;
    }
    return Math.floor(sum * K.UNIT_POINTS * 10 + 1e-6) / 10;
  };
  K.scoreMax = (cid) => K.courses[cid].units.length * K.UNIT_POINTS;
  /* the marks on the way up: the first unit, then the end of each section */
  K.scoreMarks = (cid) => { const c = K.courses[cid]; return [{ at: K.UNIT_POINTS, t: c.units[0].t, d: c.units[0].d }].concat(c.sections.map((s) => ({ at: (s.first + s.units.length) * K.UNIT_POINTS, t: s.t, d: s.d }))); };
  K.scoreNext = (cid) => { const now = K.score(cid); const m = K.scoreMarks(cid); const i = m.findIndex((x) => x.at > now); return i < 0 ? null : { from: i ? m[i - 1].at : 0, to: m[i].at, t: m[i].t }; };
  K.sectionOf = (cid, ui) => { const c = K.courses[cid]; const u = c.units[Math.min(ui, c.units.length - 1)]; return u ? u.sec : 0; };
  K.lessonTitle = (cid, ui, li) => { const u = K.courses[cid].units[ui]; return li < u.lessons.length ? u.lessons[li].t : 'Unit review'; };
  K.markJump = (cid, ui) => {
    const st = K.cs(cid);
    for (let u = 0; u < ui; u++) for (let l = 0; l < K.unitLen(cid, u); l++) if (!st.done[key(u, l)]) st.done[key(u, l)] = 1;
  };
  /* A lesson finished in 1.4.0 or 1.4.1 was not recorded where the course looks (see tidy in state.js). Which lesson
     it was cannot be told, but the course never moved on, so it was the one the learner is on: mark that one done. */
  K.recoverLost = () => {
    let n = 0;
    for (const id of Object.keys(K.S.courses)) {
      const st = K.S.courses[id]; if (!st.lost) continue;
      delete st.lost; n++;
      if (!K.courses[id]) continue;
      const p = K.position(id); if (p.u < K.courses[id].units.length) { st.done[key(p.u, p.l)] = 1; if (st.part) delete st.part[key(p.u, p.l)]; }
    }
    return n;
  };
  /* a course asks where to start until the learner has answered once or has made progress in it */
  K.needsPlacement = (cid) => { const st = K.S.courses[cid]; return !st || (!st.placed && !Object.keys(st.done).length); };
  K.place = (cid, section) => {
    const c = K.courses[cid]; const st = K.cs(cid); st.placed = 1;
    const s = K.clamp(section, 0, c.sections.length - 1);
    if (s > 0) { K.markJump(cid, c.sections[s].first); K.S.stats.placed = Math.max(K.S.stats.placed || 0, s); }
  };
  /* from a finished placement check: the first section, in order, with more than one mistake is where they start */
  /* how many questions a placement check asks about each section, and in all */
  K.placePer = (target) => (target <= 4 ? 5 : target <= 6 ? 4 : 3);
  K.placeCount = (target) => target * K.placePer(target);
  K.placementResult = (target, wrongBySection) => {
    for (let s = 0; s < target; s++) if ((wrongBySection[s] || 0) > 1) return s;
    return target;
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

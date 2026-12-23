'use strict';
/* The lesson player: renders exercises, checks answers, awards XP. */
(function (K) {
  const PRAISE = ['Nice!', 'Correct!', 'Nailed it!', 'Great work!', 'Exactly right!', 'You got it!', 'Clean code!', 'Compiles in my head!'];
  const OOPS = ['Not quite.', 'Almost!', 'Good try.', 'So close.'];
  /* what Kodo says when it pops up over the answer panel */
  const SAYS = {
    3: ['Three in a row!', 'You are warming up.', 'That is three. Keep going.'], 5: ['Five in a row!', 'You are on a roll.', 'Five straight. Lovely.'],
    10: ['Ten in a row. Unstoppable.', 'Ten! I am taking notes.'], more: ['Still going!', 'You have not missed in ages.'],
    back: ['Back on track.', 'There it is.', 'See? You had it.'], slow: ['No rush. Read it once more.', 'Tricky one. Take your time.'], last: ['Last one!', 'One more and you are done.']
  };
  /* decides whether this answer earns a word from Kodo */
  const cheerFor = (ok) => {
    const m = L.o.mode; if (m === 'speed' || m === 'place') return null;
    if (!ok) { L.missRun = (L.missRun || 0) + 1; return L.missRun === 2 ? { mood: 'think', text: K.pick(SAYS.slow) } : null; }
    const missed = L.missRun > 0; L.missRun = 0; const c = L.combo;
    if (c === 3 || c === 5 || c === 10) return { mood: c === 3 ? 'happy' : 'wow', text: K.pick(SAYS[c]), big: true };
    if (c > 10 && c % 5 === 0) return { mood: 'wow', text: K.pick(SAYS.more), big: true };
    if (missed) return { mood: 'wink', text: K.pick(SAYS.back) };
    if (L.i === L.queue.length - 2 && L.queue.length > 4 && !L.requeue) return { mood: 'happy', text: K.pick(SAYS.last) };
    return null;
  };
  let L = null; let timer = null;
  const el = () => document.getElementById('lesson');

  const usesHearts = (m) => m === 'lesson' && !K.unlimitedHearts();
  const usesLives = (m) => m === 'legend' || m === 'jump';

  K.startLesson = (opts) => {
    K.tickHearts();
    if (usesHearts(opts.mode) && K.S.hearts <= 0) { K.ui.noHearts(); return; }
    const st = K.cs(opts.course);
    const key = K.lessonKey(opts.unit, opts.lesson);
    opts.attempt = opts.mode === 'lesson' ? (st.done[key] || 0) : Math.floor(Math.random() * 1e6);
    /* a lesson not yet finished is taken a part at a time; doing a finished one again runs it whole */
    if (opts.mode === 'lesson' && !st.done[key] && K.partCount(opts.course, opts.unit, opts.lesson) > 1) opts.part = K.partsDone(opts.course, opts.unit, opts.lesson);
    const queue = K.buildLesson(opts);
    if (!queue.length) { K.ui.toast('Nothing to practise here yet. Finish a lesson first.'); return; }
    L = {
      o: opts, queue: queue, total: queue.length, i: 0, done: 0, mistakes: 0, combo: 0, bestCombo: 0, correct: 0,
      lives: 3, start: K.now(), phase: 'answer', sel: null, view: null, end: opts.mode === 'speed' ? K.now() + 60000 : 0,
      marks: [], cards: 0, seen: [], wrongBy: {}
    };
    el().hidden = false; document.body.classList.add('in-lesson');
    prepare(); render(); K.sfx('start');
    if (opts.mode === 'speed') {
      clearInterval(timer);
      timer = setInterval(() => {
        if (!L) { clearInterval(timer); return; }
        if (K.now() >= L.end && L.phase === 'answer') finish(); else paintTimer();
      }, 250);
    }
  };

  const cur = () => L.queue[L.i];

  function prepare() {
    const e = cur(); L.sel = null; L.phase = e.type === 'card' ? 'card' : 'answer';
    const v = L.view = {};
    if (e.options) v.options = e.type === 'tf' ? e.options.slice() : K.shuffle(e.options);
    if (e.type === 'arrange') {
      v.bank = K.shuffle(K.tokens(e.code).concat(e.extra || [])).map((t, i) => ({ t: t, id: i }));
      v.picked = [];
    }
    if (e.type === 'match') {
      v.left = K.shuffle(e.pairs.map((p, i) => ({ t: p[0], i: i })));
      v.right = K.shuffle(e.pairs.map((p, i) => ({ t: p[1], i: i })));
      v.matched = {}; v.pickL = null; v.pickR = null; v.bad = null;
    }
    if (e.type === 'type') v.text = '';
  }

  const hasAnswer = () => {
    const e = cur(); const v = L.view;
    if (e.type === 'card') return true;
    if (e.type === 'arrange') return v.picked.length > 0;
    if (e.type === 'type') return v.text.trim().length > 0;
    if (e.type === 'match') return false;
    return L.sel !== null;
  };

  const heartsHtml = () => {
    const m = L.o.mode;
    if (usesHearts(m)) return '<div class="l-hearts">' + K.icon('heart') + '<b>' + K.S.hearts + '</b></div>';
    if (m === 'lesson') return '<div class="l-hearts" title="Unlimited hearts">' + K.icon('heart') + '<b>&infin;</b></div>';
    if (usesLives(m)) return '<div class="l-hearts gold">' + K.icon('heart') + '<b>' + L.lives + '</b></div>';
    if (m === 'speed') return '<div class="l-hearts time">' + K.icon('clock') + '<b id="l-time">' + K.dur(L.end - K.now()) + '</b></div>';
    if (m === 'place') return '<div class="l-hearts free">' + K.icon('arrow') + '<b>Placement</b></div>';
    return '<div class="l-hearts free">' + K.icon('dumbbell') + '<b>Practice</b></div>';
  };
  function paintTimer() { const t = document.getElementById('l-time'); if (t) t.textContent = K.dur(L.end - K.now()); }

  const TITLES = { mcq: 'Choose the right answer', output: 'Read the code', blank: 'Complete the code', arrange: 'Build the code', match: 'Tap the matching pairs', tf: 'True or false?', bug: 'Find the bug', type: 'Type the code' };
  const looksLikeCode = (s) => s.length < 48 && /[(){}\[\];=<>_.:$#\/\\"']|^\S+$/.test(s) && !/^[A-Z][a-z]+ [a-z]+ [a-z]+/.test(s);

  /* what a course calls the result of running an example */
  const showsLabel = (cid) => { const a = (K.courses[cid] || {}).ask || ''; return /produce/.test(a) ? 'On the page' : /return/.test(a) ? 'Result' : 'Output'; };
  function cardHtml(e, small) {
    let h = '<div class="teach' + (small ? ' small' : '') + '"><h2 class="teach-h">' + K.h(e.title) + '</h2>';
    (e.text || []).forEach((p) => { h += '<p>' + K.h(p) + '</p>'; });
    if (e.code) h += '<div class="demo">' + K.codeBlock(e.code, e.style || (K.courses[e.cid] || {}).cm) + (e.shows ? '<div class="demo-out"><span>' + showsLabel(e.cid) + '</span><pre>' + K.h(e.shows) + '</pre></div>' : '') + '</div>';
    return h + '</div>';
  }

  function body() {
    const e = cur(); const v = L.view; const lock = L.phase === 'feedback';
    if (e.type === 'card') return cardHtml(e, false);
    let h = '<h2 class="ex-prompt">' + K.h(e.prompt) + '</h2>';
    h += '<p class="ex-how">' + (L.o.mode === 'legend' ? K.icon('crown') + ' Legendary &middot; ' : '') + '<span id="ex-kind">' + TITLES[e.type] + '</span></p>';
    if (e.type === 'mcq' || e.type === 'output' || e.type === 'tf') {
      if (e.code) h += K.codeBlock(e.code, e.style);
      h += '<div class="opts ' + (e.type === 'tf' ? 'two' : '') + '">';
      v.options.forEach((o, i) => {
        let cls = L.sel === i ? ' sel' : '';
        if (lock && o === e.answer) cls += ' good';
        if (lock && L.sel === i && o !== e.answer) cls += ' bad';
        const mono = e.type === 'output' || (e.type === 'mcq' && looksLikeCode(o));
        h += '<button class="opt' + cls + '" data-opt="' + i + '"' + (lock ? ' disabled' : '') + '><span class="key">' + (i + 1) + '</span><span class="' + (mono ? 'mono pre' : '') + '">' + K.h(o) + '</span></button>';
      });
      h += '</div>';
    } else if (e.type === 'blank') {
      const chosen = L.sel !== null ? v.options[L.sel] : null;
      const slot = '<span class="slot' + (chosen ? ' filled' : '') + (lock ? (chosen === e.answer ? ' good' : ' bad') : '') + '">' + (chosen ? K.h(chosen) : '&nbsp;') + '</span>';
      h += '<pre class="code big"><code>' + e.code.split('___').map((p) => K.hl(p, e.style)).join(slot) + '</code></pre>';
      h += '<div class="chips">';
      v.options.forEach((o, i) => { h += '<button class="chip mono' + (L.sel === i ? ' used' : '') + '" data-opt="' + i + '"' + (lock ? ' disabled' : '') + '>' + K.h(o) + '</button>'; });
      h += '</div>';
    } else if (e.type === 'arrange') {
      h += '<div class="tray' + (lock ? ' locked' : '') + '">';
      v.picked.forEach((id) => { h += '<button class="chip mono" data-unpick="' + id + '"' + (lock ? ' disabled' : '') + '>' + K.h(v.bank.find((b) => b.id === id).t) + '</button>'; });
      h += '</div><div class="chips">';
      v.bank.forEach((b) => { const used = v.picked.includes(b.id); h += '<button class="chip mono' + (used ? ' ghost' : '') + '" data-pick="' + b.id + '"' + (used || lock ? ' disabled' : '') + '>' + K.h(b.t) + '</button>'; });
      h += '</div>';
    } else if (e.type === 'match') {
      const col = (items, side) => items.map((it) => {
        const done = v.matched[it.i]; const pick = (side === 'L' ? v.pickL : v.pickR) === it.i;
        const bad = v.bad && v.bad[side] === it.i;
        return '<button class="opt match' + (done ? ' good done' : '') + (pick ? ' sel' : '') + (bad ? ' bad' : '') + '" data-m="' + side + it.i + '"' + (done ? ' disabled' : '') + '><span class="' + (side === 'L' ? 'mono' : '') + '">' + K.h(it.t) + '</span></button>';
      }).join('');
      h += '<div class="match-grid"><div>' + col(v.left, 'L') + '</div><div>' + col(v.right, 'R') + '</div></div>';
    } else if (e.type === 'bug') {
      h += '<div class="buglines">';
      e.lines.forEach((ln, i) => {
        let cls = L.sel === i ? ' sel' : '';
        if (lock && i === e.answer) cls += ' good';
        if (lock && L.sel === i && i !== e.answer) cls += ' bad';
        h += '<button class="bugline' + cls + '" data-opt="' + i + '"' + (lock ? ' disabled' : '') + '><span class="ln">' + (i + 1) + '</span><code>' + (K.hl(ln, e.style) || '&nbsp;') + '</code></button>';
      });
      h += '</div>';
    } else if (e.type === 'type') {
      h += '<textarea id="type-in" class="type-in mono" rows="2" spellcheck="false" autocomplete="off" placeholder="Type your code here"' + (lock ? ' disabled' : '') + '>' + K.h(v.text) + '</textarea>';
    }
    return h;
  }

  function footer() {
    const e = cur();
    if (L.phase === 'card') return '<div class="l-foot"><div class="l-foot-in"><span class="fb-face">' + K.mascot('think', 44, undefined, 'nod') + '</span><span class="muted">Read this, then carry on. Questions about it come next.</span><span class="grow"></span><button class="btn primary" id="l-next" data-act="l-next">Continue</button></div></div>';
    if (L.phase === 'answer') {
      const skip = e.type === 'match' ? '' : '<button class="btn ghost" data-act="l-skip">Skip</button>';
      return '<div class="l-foot"><div class="l-foot-in">' + skip + '<span class="grow"></span>' +
        (e.type === 'match' ? '<span class="muted">Match every pair to continue</span>' : '<button class="btn primary" id="l-check" data-act="l-check"' + (hasAnswer() ? '' : ' disabled') + '>Check</button>') +
        '</div></div>';
    }
    const ok = L.last.ok;
    let detail = '';
    if (!ok) {
      let ans = '';
      if (e.type === 'bug') ans = 'Line ' + (e.answer + 1);
      else if (e.type === 'arrange' || e.type === 'type') ans = e.code;
      else ans = e.answer;
      detail += '<div class="fb-ans"><span>Correct answer</span><code class="mono pre">' + K.h(ans) + '</code></div>';
    }
    if (e.why) detail += '<div class="fb-why">' + K.h(e.why) + '</div>';
    const ch = L.cheer;
    return '<div class="l-foot ' + (ok ? 'good' : 'bad') + '"><div class="l-foot-in">' +
      (ch ? '<div class="peek" aria-live="polite"><p class="peek-say">' + K.h(ch.text) + '</p><div class="peek-fox">' + K.mascot(ch.mood, 84) + '</div></div>' : '') +
      '<div class="fb-face">' + K.mascot(ok ? (L.combo >= 5 ? 'wow' : 'happy') : 'sad', 54, undefined, ok ? 'hop' : 'shakeno') + '</div>' +
      '<div class="fb-text"><b>' + K.h(L.last.msg) + (ok && L.combo >= 3 ? ' <em>' + L.combo + ' in a row</em>' : '') + '</b>' + detail + '</div>' +
      '<span class="grow"></span><button class="btn ' + (ok ? 'success' : 'danger') + '" id="l-next" data-act="l-next">Continue</button></div></div>';
  }

  const MODE_NAMES = { jump: 'Skip test', practice: 'Unit rewind', mistakes: 'Mistakes review', speed: 'Speed round', place: 'Placement check' };
  const inCourse = () => { const o = L.o; const c = K.courses[o.course]; return (o.mode === 'lesson' || o.mode === 'legend') && c && c.units[o.unit]; };

  /* The control card: one box per step, punched as the learner goes. A box with a line in it is a teaching card. */
  function punchCard() {
    let h = '<div class="punch" role="img" aria-label="Step ' + Math.min(L.i + 1, L.queue.length) + ' of ' + L.queue.length + '">';
    L.queue.forEach((e, i) => {
      const m = L.marks[i]; const cls = i === L.i && L.phase !== 'done' ? ' now' : m === 'ok' ? ' ok' : m === 'bad' ? ' bad' : m === 'read' ? ' read' : '';
      h += '<i class="pb' + (e.type === 'card' ? ' card' : '') + cls + '"></i>';
    });
    return h + '</div>';
  }

  function render() {
    if (!L) return;
    const o = L.o; const c = K.courses[o.course]; const e = cur();
    const n = inCourse() ? K.lessonNo(o.course, o.unit, o.lesson) : 0;
    const title = inCourse() ? K.lessonTitle(o.course, o.unit, o.lesson) : MODE_NAMES[o.mode] || 'Practice';
    const sub = inCourse() ? 'Unit ' + (o.unit + 1) + ' &middot; ' + K.h(c.units[o.unit].t) + (o.mode === 'legend' ? ' &middot; Legendary' : '') : (c ? K.h(c.name) : '');
    const tip = L.phase === 'card' ? 'New idea. Take your time.' : L.seen.length ? 'Not sure? The cards from this lesson are one click away.' : o.mode === 'place' ? 'Answer what you can. Skip what you have not met.' : 'Number keys pick an answer. Enter checks it.';
    el().innerHTML =
      '<aside class="l-rail"><button class="l-quit" data-act="l-quit">' + K.icon('x') + '<span>Leave</span></button>' +
      '<div class="l-id">' + (n ? '<b class="l-no">' + n + '</b>' : '') + '<div><h1>' + K.h(title) + '</h1><p>' + sub + '</p></div></div>' +
      (o.mode === 'speed' ? '' : '<div class="l-steps"><div class="l-steps-h"><span>Control card</span><span>' + Math.min(L.i + 1, L.queue.length) + ' of ' + L.queue.length + '</span></div>' + punchCard() + '</div>') +
      '<div class="l-state">' + heartsHtml() + (L.combo >= 3 ? '<b class="l-combo">' + L.combo + ' in a row</b>' : '') + '</div>' +
      '<div class="l-help">' + K.mascot(L.phase === 'card' ? 'think' : L.phase === 'feedback' ? (L.last.ok ? (L.combo >= 5 ? 'wow' : 'happy') : 'sad') : L.combo >= 3 ? 'happy' : 'idle', 64, undefined, L.phase === 'card' ? 'nod' : L.phase === 'feedback' ? (L.last.ok ? 'hop' : 'shakeno') : 'bob') + '<div><p>' + tip + '</p>' + (L.seen.length && L.phase !== 'card' ? '<button class="link" data-act="l-recap">Show the cards again</button>' : '') + '</div></div></aside>' +
      '<div class="l-main"><div class="l-body"><div class="l-card' + (e.type === 'card' ? ' is-card' : '') + '">' + body() + '</div></div>' + footer() + '</div>';
    const t = document.getElementById('type-in');
    if (t && L.phase === 'answer') { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
  }

  function grade(ok, skipped) {
    const e = cur();
    L.phase = 'feedback'; L.marks[L.i] = ok ? 'ok' : 'bad';
    if (ok) {
      L.correct++; L.combo++; L.bestCombo = Math.max(L.bestCombo, L.combo); L.done++;
      K.S.stats.correct++; K.questEvent('correct', 1); K.questEvent('combo', L.combo);
      K.S.stats.bestCombo = Math.max(K.S.stats.bestCombo, L.combo);
      if (L.o.mode === 'mistakes') { K.S.mistakes = K.S.mistakes.filter((m) => m.id !== e.id); K.S.stats.fixed = (K.S.stats.fixed || 0) + 1; }
      L.last = { ok: true, msg: K.pick(PRAISE) };
      L.cheer = cheerFor(true);
      K.sfx('correct', L.combo); if (L.cheer && L.cheer.big) K.sfx('combo'); K.buzz(12);
    } else {
      L.mistakes++; L.combo = 0; K.S.stats.wrong++;
      if (L.o.mode === 'place') L.wrongBy[e.sec] = (L.wrongBy[e.sec] || 0) + 1;
      else if (e.type !== 'match' && !K.S.mistakes.some((m) => m.id === e.id)) {
        const copy = Object.assign({}, e); delete copy.style;
        K.S.mistakes.unshift(copy); K.S.mistakes = K.S.mistakes.slice(0, 60);
      }
      if (usesHearts(L.o.mode)) K.loseHeart();
      if (usesLives(L.o.mode)) L.lives--;
      if (L.o.mode === 'speed' || L.o.mode === 'mistakes' || L.o.mode === 'place') L.done++; else L.requeue = true;
      L.last = { ok: false, msg: skipped ? 'Skipped.' : K.pick(OOPS) };
      L.cheer = skipped ? null : cheerFor(false);
      K.sfx('wrong'); K.buzz([30, 40, 30]);
    }
    K.save(true); render();
  }

  function check() {
    if (!L || L.phase !== 'answer' || !hasAnswer()) return;
    const e = cur(); const v = L.view; let ok = false;
    if (e.type === 'arrange') ok = v.picked.map((id) => v.bank.find((b) => b.id === id).t).join('\u0001') === K.tokens(e.code).join('\u0001');
    else if (e.type === 'type') ok = K.normCode(v.text) === K.normCode(e.code) || K.normCode(v.text.replace(/'/g, '"')) === K.normCode(e.code.replace(/'/g, '"'));
    else if (e.type === 'bug') ok = L.sel === e.answer;
    else ok = v.options[L.sel] === e.answer;
    grade(ok, false);
  }

  function next() {
    if (!L || (L.phase !== 'feedback' && L.phase !== 'card')) return;
    const e = cur();
    if (L.phase === 'card') { L.marks[L.i] = 'read'; L.cards++; L.done++; L.seen.push(e); L.i++; if (L.i >= L.queue.length) { finish(); return; } prepare(); render(); K.sfx(cur().type === 'card' ? 'card' : 'next'); return; }
    if (usesHearts(L.o.mode) && K.S.hearts <= 0 && !L.last.ok) { fail('hearts'); return; }
    if (usesLives(L.o.mode) && L.lives <= 0) { fail('lives'); return; }
    if (L.requeue) { L.requeue = false; L.queue.push(Object.assign({}, e)); }
    L.i++;
    if (L.i >= L.queue.length || (L.o.mode === 'speed' && K.now() >= L.end)) { finish(); return; }
    prepare(); render(); K.sfx(cur().type === 'card' ? 'card' : 'next');
  }

  function close() {
    clearInterval(timer); L = null;
    el().hidden = true; el().innerHTML = ''; document.body.classList.remove('in-lesson');
    K.save(true); K.render();
  }

  function fail(why) {
    K.sfx('fail');
    const legend = L.o.mode === 'legend'; const jump = L.o.mode === 'jump';
    const title = why === 'hearts' ? 'You ran out of hearts' : jump ? 'Not this time' : 'Legendary attempt failed';
    const text = why === 'hearts' ? 'Hearts refill over time. You can also practise to earn one back, or refill with gems.'
      : jump ? 'Three mistakes ends a jump test. Work through the lessons or try again.' : 'Three mistakes ends a legendary run. Give it another go!';
    L.phase = 'failed';
    el().innerHTML = '<div class="l-end">' + K.mascot('sad', 170, undefined, 'droop') + '<h1>' + title + '</h1><p class="muted">' + text + '</p><div class="row center">' +
      (why === 'hearts' ? '<button class="btn primary" data-act="l-refill">' + K.icon('gem') + ' Refill for ' + K.PRICES.refill + '</button>' : '') +
      '<button class="btn" id="l-next" data-act="l-close">' + (legend || jump ? 'Back to path' : 'End lesson') + '</button></div></div>';
  }

  function finish() {
    clearInterval(timer);
    const o = L.o; const S = K.S; const st = K.cs(o.course);
    const ms = K.now() - L.start; const perfect = L.mistakes === 0;
    const answered = L.correct + L.mistakes;
    const acc = answered ? Math.round(100 * L.correct / answered) : 100;
    let xp = 10; let gems = 0;
    if (o.mode === 'lesson') xp = 10 + Math.min(5, Math.floor(L.bestCombo / 2)) + (perfect ? 5 : 0);
    else if (o.mode === 'legend') xp = 40;
    else if (o.mode === 'jump') xp = 25;
    else if (o.mode === 'speed') xp = Math.min(30, L.correct * 2);
    else if (o.mode === 'mistakes') xp = 5 + Math.min(10, L.correct);

    const key = K.lessonKey(o.unit, o.lesson); const review = o.mode === 'lesson' && o.lesson >= K.written(o.course, o.unit); let first = false;
    if (review) xp += 5;
    if (o.mode === 'place') xp = 0;
    const parts = o.part != null ? K.partCount(o.course, o.unit, o.lesson) : 1; const partial = o.part != null && o.part < parts - 1;
    if (o.mode === 'lesson' && partial) { if (!st.part) st.part = {}; st.part[key] = o.part + 1; st.placed = 1; }
    else if (o.mode === 'lesson') { first = !st.done[key]; st.done[key] = (st.done[key] || 0) + 1; if (st.part) delete st.part[key]; st.placed = 1; if (!first) xp = Math.max(5, Math.round(xp / 2)); }
    if (xp > 0 && K.boostOn()) xp *= 2;
    if (o.mode === 'legend' && !st.legend[key]) { st.legend[key] = 1; S.stats.legend++; gems += 20; }
    if (o.mode === 'jump') { K.markJump(o.course, o.unit); st.placed = 1; }
    let placedAt = -1;
    if (o.mode === 'place') { placedAt = K.placementResult(o.section, L.wrongBy); K.place(o.course, placedAt); }
    if (o.mode === 'practice' || o.mode === 'mistakes') K.gainHeart(1);

    const streakUp = xp > 0 ? K.bumpStreak() : false;
    if (xp > 0) K.addXp(xp, o.course);
    S.gems += gems;
    if (o.mode !== 'place') S.stats.lessons++;
    S.stats.ms += ms;
    if (o.mode !== 'place') K.track({ mode: o.mode, review: review, first: first, ms: ms, perfect: perfect, answered: answered, correct: L.correct, cards: L.cards });
    if (perfect && answered > 0) { S.stats.perfect++; K.questEvent('perfect', 1); }
    if (o.mode !== 'place') K.questEvent('lessons', 1);
    K.questEvent('time', ms / 60000);
    const had = Object.assign({}, S.badges);
    const newAch = K.checkAch();
    const newBadges = K.allBadges().filter((b) => S.badges[b.id] && !had[b.id]);
    K.save(true); K.sfx(o.mode === 'lesson' && partial ? 'part' : perfect && answered > 0 ? 'perfect' : 'done'); K.buzz([20, 60, 20, 60, 40]);

    const titles = { place: 'You are placed', lesson: review ? (perfect ? 'Flawless review' : 'Unit review passed') : partial ? 'Part ' + (o.part + 1) + ' of ' + parts + ' done' : perfect ? 'Flawless lesson' : 'Lesson complete', legend: 'Legendary', jump: 'Skipped ahead', practice: 'Practice complete', mistakes: 'Mistakes reviewed', speed: 'Time' };
    /* the finished control: its circle draws itself around Kodo, numbered as on the course */
    const ctl = (o.mode === 'lesson' || o.mode === 'legend') && o.unit != null && o.lesson != null ? '<b>' + K.lessonNo(o.course, o.unit, o.lesson) + '</b>' : '';
    let extra = '';
    if ((o.mode === 'practice' || o.mode === 'mistakes') && !K.unlimitedHearts()) extra += '<p class="note">' + K.icon('heart') + ' You earned a heart back.</p>';
    if (gems) extra += '<p class="note">' + K.icon('gem') + ' +' + gems + ' gems for going legendary.</p>';
    if (K.boostOn() && xp > 0) extra += '<p class="note">' + K.icon('bolt') + ' Double XP boost applied.</p>';
    newAch.forEach((n) => { extra += '<p class="note gold">' + K.icon(n.a.icon) + ' Achievement: ' + K.h(n.a.name) + ' level ' + n.lv + ' (+20 gems)</p>'; });
    if (newBadges.length) extra += '<div class="newbadges">' + newBadges.slice(0, 4).map((b) => K.views.badgeTile(b, true)).join('') + '</div><p class="note">New badge' + (newBadges.length > 1 ? 's' : '') + ' on your profile' + (newBadges.length > 4 ? ', and ' + (newBadges.length - 4) + ' more' : '') + '.</p>';
    if (o.mode === 'place') {
      const c = K.courses[o.course]; const sec = c.sections[placedAt];
      L.phase = 'done'; L.after = { streakUp: false };
      el().innerHTML = '<div class="l-end">' + K.mascot(placedAt > 0 ? 'cheer' : 'happy', 150) + '<h1>' + (placedAt > 0 ? 'You start at section ' + (placedAt + 1) : 'You start at the beginning') + '</h1><p class="muted">' +
        (placedAt > 0 ? 'Everything before <b>' + K.h(sec.t) + '</b> is marked as done. You can still open any earlier lesson to practise it.' : 'A few of the early questions were new to you, so the course starts from lesson 1. Nothing is skipped, and nothing is assumed.') + '</p>' + extra +
        '<div class="row center"><button class="btn primary big" id="l-next" data-act="l-close">Go to the map</button></div></div>';
      return;
    }

    L.phase = 'done'; L.after = { streakUp: streakUp };
    el().innerHTML = '<div class="l-end"><div class="endmark">' + flags(perfect ? 22 : 14) + K.mascot(perfect ? 'wow' : 'cheer', 150, undefined, 'party') + ctl + '</div><h1>' + titles[o.mode] + '</h1>' +
      '<div class="tiles"><div class="tile gold"><span>XP earned</span><b>' + K.icon('bolt') + '<i class="num" data-n="' + xp + '">' + xp + '</i></b></div>' +
      '<div class="tile green"><span>' + (o.mode === 'speed' ? 'Correct' : 'Accuracy') + '</span><b>' + K.icon('target') + (o.mode === 'speed' ? L.correct : acc + '%') + '</b></div>' +
      '<div class="tile blue"><span>Time</span><b>' + K.icon('clock') + K.dur(ms) + '</b></div></div>' + extra +
      '<div class="row center"><button class="btn primary big" id="l-next" data-act="l-after">Continue</button></div></div>';
    countUp();
  }

  /* a burst of little course flags behind Kodo; placed by a fixed pattern so it looks the same every time */
  const FLAG_COLORS = ['var(--pri)', 'var(--gold)', 'var(--good)', 'var(--blue)', 'var(--bad)'];
  function flags(n) {
    let h = '<div class="flags" aria-hidden="true">';
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (i % 2) * 0.3; const r = 120 + (i * 37) % 70; h += '<i style="--x:' + Math.round(Math.cos(a) * r) + 'px;--y:' + Math.round(Math.sin(a) * r - 30) + 'px;--r:' + ((i * 97) % 360) + 'deg;--d:' + (i % 5) * 40 + 'ms;--c:' + FLAG_COLORS[i % FLAG_COLORS.length] + '"></i>'; }
    return h + '</div>';
  }
  /* the XP on the end screen counts up from zero */
  function countUp() {
    const n = el().querySelector('.num'); if (!n || document.documentElement.classList.contains('no-motion') || !window.requestAnimationFrame) return;
    const to = Number(n.dataset.n) || 0; const t0 = K.now(); n.textContent = '0';
    const step = () => { if (!n.isConnected) return; const p = Math.min(1, (K.now() - t0 - 250) / 650); n.textContent = String(Math.round(to * Math.max(0, p) * (2 - Math.max(0, p)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function streakScreen() {
    const S = K.S; const week = K.weekStart(); let dots = '';
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => {
      const day = K.addDays(week, i); const on = (S.dayXp[day] || 0) > 0;
      dots += '<div class="wd' + (on ? ' on' : '') + (day === K.today() ? ' today' : '') + '"><span>' + d + '</span><i>' + (on ? K.icon('check') : '') + '</i></div>';
    });
    K.sfx('streak');
    el().innerHTML = '<div class="l-end">' + K.mascot('wow', 120, undefined, 'party') + '<h1>' + S.streak + ' day streak</h1>' +
      '<p class="muted">' + (S.streak === 1 ? 'One day punched. Come back tomorrow for the next.' : 'Today is punched. Practise again tomorrow to keep the streak going.') + '</p>' +
      '<div class="weekdots">' + dots + '</div><div class="row center"><button class="btn primary big" id="l-next" data-act="l-close">Continue</button></div></div>';
  }

  K.lessonAct = (act) => {
    if (!L) return false;
    if (act === 'l-check') check();
    else if (act === 'l-next') next();
    else if (act === 'l-skip') { if (L.phase === 'answer') grade(false, true); }
    else if (act === 'l-quit') K.ui.confirm('Quit this session?', 'You will lose the progress you made in it.', 'Quit', () => close(), 'Keep learning');
    else if (act === 'l-close') close();
    else if (act === 'l-recap') { if (L.seen.length) K.ui.modal('<div class="recap">' + L.seen.map((c) => cardHtml(c, true)).join('') + '</div><div class="row end"><button class="btn primary" data-act="close-modal">Back to the question</button></div>', 'wide'); }
    else if (act === 'l-after') { if (L.after && L.after.streakUp) { L.after.streakUp = false; streakScreen(); } else close(); }
    else if (act === 'l-refill') {
      const err = K.buy('refill');
      if (err) K.ui.toast(err);
      else { K.sfx('buy'); K.save(true); L.requeue = false; L.queue.push(Object.assign({}, cur())); L.i++; prepare(); render(); }
    } else return false;
    return true;
  };

  K.lessonClick = (t) => {
    if (!L || L.phase !== 'answer') return;
    const e = cur(); const v = L.view;
    const b = t.closest('[data-opt],[data-pick],[data-unpick],[data-m]');
    if (!b || b.disabled) return;
    if (b.dataset.opt !== undefined) { L.sel = Number(b.dataset.opt); K.sfx('tap'); render(); }
    else if (b.dataset.pick !== undefined) { v.picked.push(Number(b.dataset.pick)); K.sfx('pick'); render(); }
    else if (b.dataset.unpick !== undefined) { v.picked = v.picked.filter((id) => id !== Number(b.dataset.unpick)); K.sfx('unpick'); render(); }
    else if (b.dataset.m !== undefined) {
      const side = b.dataset.m[0]; const idx = Number(b.dataset.m.slice(1));
      if (side === 'L') v.pickL = idx; else v.pickR = idx;
      v.bad = null;
      if (v.pickL !== null && v.pickR !== null) {
        if (v.pickL === v.pickR) { v.matched[v.pickL] = true; K.sfx('pair'); }
        else { v.bad = { L: v.pickL, R: v.pickR }; K.sfx('wrong'); }
        v.pickL = null; v.pickR = null;
      } else K.sfx('tap');
      if (Object.keys(v.matched).length === e.pairs.length) { grade(true, false); return; }
      render();
    }
  };

  K.lessonInput = (t) => {
    if (!L || t.id !== 'type-in') return;
    L.view.text = t.value;
    const c = document.getElementById('l-check'); if (c) c.disabled = !hasAnswer();
  };

  /* named apart from K.lessonKey in courses.js, which builds the "unit:lesson" key progress is stored under */
  K.lessonKeydown = (ev) => {
    if (!L) return false;
    if (document.querySelector('.modal')) return false;
    if (ev.key === 'Enter') {
      if (ev.target && ev.target.id === 'type-in' && ev.shiftKey) return false;
      ev.preventDefault();
      const n = document.getElementById('l-next'); if (n) { n.click(); return true; }
      check(); return true;
    }
    if (ev.target && ev.target.id === 'type-in') return false;
    if (L.phase === 'answer' && /^[1-9]$/.test(ev.key)) {
      const e = cur(); const i = Number(ev.key) - 1;
      const count = e.type === 'bug' ? e.lines.length : (L.view.options ? L.view.options.length : 0);
      if (i < count) { L.sel = i; K.sfx('tap'); render(); return true; }
    }
    return false;
  };
  K.cardHtml = cardHtml;
  K.inLesson = () => !!L;
  K.lessonPeek = () => (L && L.phase === 'answer' ? cur() : null);
})(window.K);

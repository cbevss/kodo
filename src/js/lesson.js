'use strict';
/* The lesson player: renders exercises, checks answers, awards XP. */
(function (K) {
  const V = { week: () => K.views.week() };
  const PRAISE = ['Nice!', 'Correct!', 'Nailed it!', 'Great work!', 'Exactly right!', 'You got it!', 'Clean code!', 'Compiles in my head!'];
  const OOPS = ['Not quite.', 'Almost!', 'Good try.', 'So close.'];
  const FLAG_COLORS = ['#ff8a1f', '#ffc928', '#2fc46b', '#35b6f5', '#ff5c7f'];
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
  /* the page under a lesson cannot be reached with the Tab key while the lesson covers it */
  const behind = (on) => { const a = document.getElementById('app'); if (a) a.inert = on; };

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
      lives: 3, ms: 0, lastAt: K.now(), phase: 'answer', sel: null, view: null, end: opts.mode === 'speed' ? K.now() + 60000 : 0,
      marks: [], cards: 0, seen: [], wrongBy: {}
    };
    el().hidden = false; document.body.classList.add('in-lesson'); behind(true);
    prepare(); render(); openUp(); K.sfx('start');
    if (opts.mode === 'speed') {
      clearInterval(timer);
      let was = K.now();
      timer = setInterval(() => {
        if (!L) { clearInterval(timer); return; }
        const now = K.now(); if (document.querySelector('.modal')) L.end += now - was; was = now; /* the clock stops under a dialog */
        if (K.now() >= L.end && L.phase === 'answer') finish(); else paintTimer();
      }, 250);
    }
  };

  const cur = () => L.queue[L.i];
  /* time spent learning: a long pause counts as a minute and a half at most, so a lesson left open overnight is not hours of study */
  const IDLE = 90000; const active = () => { const now = K.now(); L.ms += K.clamp(now - L.lastAt, 0, IDLE); L.lastAt = now; };
  /* a second press straight after the first belongs to the first: it must not skip what has just appeared */
  const HOLD = 300; const shown = () => { L.shownAt = performance.now(); }; const tooSoon = () => performance.now() - L.shownAt < HOLD;

  /* the lesson opens as a circle growing out of the spot that was tapped */
  const tap = { x: null, y: null };
  document.addEventListener('pointerdown', (ev) => { tap.x = ev.clientX; tap.y = ev.clientY; }, true);
  function openUp() {
    if (!K.moves() || !el().animate) return;
    const at = (tap.x === null ? '50%' : tap.x + 'px') + ' ' + (tap.y === null ? '60%' : tap.y + 'px');
    el().animate([{ clipPath: 'circle(0px at ' + at + ')' }, { clipPath: 'circle(150vmax at ' + at + ')' }], { duration: 650, easing: 'cubic-bezier(.5, 0, .2, 1)' });
  }
  /* a code piece flies between the bank and the tray: drawn from where it was to where it is now */
  function fly(sel, from) {
    const t = el().querySelector(sel); if (!t || !from || !K.moves() || !t.animate) return;
    const to = t.getBoundingClientRect();
    t.animate([{ transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(1.08)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3, 1.3, .5, 1)' });
  }
  function prepare() {
    const e = cur(); L.sel = null; L.phase = e.type === 'card' ? 'card' : 'answer'; shown();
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
    if (usesHearts(m)) return '<div class="l-hearts">' + K.art('heart', 30) + '<b>' + K.S.hearts + '</b></div>';
    if (m === 'lesson') return '<div class="l-hearts" title="Unlimited hearts">' + K.art('heart', 30) + '<b>&infin;</b></div>';
    if (usesLives(m)) return '<div class="l-hearts gold">' + K.art('heart', 30) + '<b>' + L.lives + '</b></div>';
    if (m === 'speed') return '<div class="l-hearts time">' + K.art('clock', 30) + '<b id="l-time">' + K.dur(L.end - K.now()) + '</b></div>';
    if (m === 'place') return '<div class="l-hearts free">' + K.art('map', 30) + '<b>Placement</b></div>';
    return '<div class="l-hearts free">' + K.art('dumbbell', 30) + '<b>Practice</b></div>';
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
        h += '<button class="opt' + cls + '" data-opt="' + i + '" style="--i:' + i + '"' + (lock ? ' disabled' : '') + '><span class="key">' + (i + 1) + '</span><span class="' + (mono ? 'mono pre' : '') + '">' + K.h(o) + '</span></button>';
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
      h += '<textarea id="type-in" class="type-in mono" rows="2" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="Type your code here"' + (lock ? ' disabled' : '') + '>' + K.h(v.text) + '</textarea>';
    }
    return h;
  }

  function footer() {
    const e = cur();
    if (L.phase === 'card') return '<div class="l-foot"><div class="l-foot-in"><span class="muted">Read this first. Questions about it come next.</span><span class="grow"></span><button class="btn primary big" id="l-next" data-act="l-next">Got it</button></div></div>';
    if (L.phase === 'answer') {
      const skip = e.type === 'match' ? '' : '<button class="btn ghost big" data-act="l-skip">Skip</button>';
      return '<div class="l-foot"><div class="l-foot-in">' + skip + '<span class="grow"></span>' +
        (e.type === 'match' ? '<span class="muted">Match every pair to continue</span>' : '<button class="btn primary big" id="l-check" data-act="l-check"' + (hasAnswer() ? '' : ' disabled') + '>Check</button>') +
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
    const ch = L.cheer; const fresh = L.fbShown !== L.i; L.fbShown = L.i;
    return '<div class="l-foot ' + (ok ? 'good' : 'bad') + (fresh ? ' enter' : '') + '"><div class="l-foot-in">' +
      '<div class="peek" aria-live="polite">' + (ch ? '<p class="peek-say">' + K.h(ch.text) + '</p>' : '') + '<div class="peek-fox">' + K.fox(ch ? ch.mood : ok ? 'happy' : 'sad', 128, undefined, ok ? 'hop' : 'shakeno') + '</div></div>' +
      '<div class="fb-mark">' + K.icon(ok ? 'check' : 'x') + (ok ? '<span class="burst" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<i style="--t:' + i * 45 + 'deg;--c:' + FLAG_COLORS[i % 5] + '"></i>').join('') + '</span>' : '') + '</div>' +
      '<div class="fb-text"><b>' + K.h(L.last.msg) + (ok && L.combo >= 3 ? ' <em>' + K.art('flame', 20) + L.combo + ' in a row</em>' : '') + '</b>' + detail + '</div>' +
      '<span class="grow"></span><button class="btn big ' + (ok ? 'success' : 'danger') + '" id="l-next" data-act="l-next">' + (ok ? 'Continue' : 'Got it') + '</button></div></div>';
  }

  const MODE_NAMES = { jump: 'Skip test', practice: 'Unit rewind', mistakes: 'Mistakes review', speed: 'Speed round', place: 'Placement check' };
  const inCourse = () => { const o = L.o; const c = K.courses[o.course]; return (o.mode === 'lesson' || o.mode === 'legend') && c && c.units[o.unit]; };

  /* how far along the lesson is */
  function progress() {
    const of = L.queue.length; const at = L.phase === 'feedback' ? L.i + 1 : L.i; const p = Math.round(100 * at / of);
    return '<div class="l-bar" role="img" aria-label="Step ' + Math.min(L.i + 1, of) + ' of ' + of + '"><i style="width:' + p + '%" data-p="' + p + '"></i></div>';
  }
  /* each click redraws the screen, so the bar is put back where it was and then let go */
  function slideBar() {
    const i = el().querySelector('.l-bar i'); if (!i) return;
    const to = Number(i.dataset.p); const was = L.barAt || 0; L.barAt = to; if (was === to || !K.moves()) return;
    i.style.width = was + '%'; i.getBoundingClientRect(); i.style.width = to + '%';
  }

  function render() {
    if (!L) return;
    const o = L.o; const c = K.courses[o.course]; const e = cur();
    const title = inCourse() ? K.lessonTitle(o.course, o.unit, o.lesson) : MODE_NAMES[o.mode] || 'Practice';
    const sub = inCourse() ? 'Unit ' + (o.unit + 1) + (o.mode === 'legend' ? ', legendary' : '') : (c ? K.h(c.name) : '');
    const tip = L.phase === 'card' ? 'New idea! Take your time.' : L.phase === 'feedback' ? (L.cheer ? L.cheer.text : '') : o.mode === 'place' ? 'Answer what you can. Skip the rest.' : L.missRun >= 2 && L.seen.length ? 'Stuck? Tap the book to look back.' : L.i === L.queue.length - 1 ? 'Last one!' : '';
    const mood = L.phase === 'card' ? 'think' : L.phase === 'feedback' ? (L.cheer ? L.cheer.mood : L.last.ok ? (L.combo >= 5 ? 'wow' : 'happy') : 'sad') : L.combo >= 3 ? 'happy' : 'idle';
    const move = L.phase === 'card' ? 'nod' : L.phase === 'feedback' ? (L.last.ok ? (L.combo >= 5 ? 'party' : 'hop') : 'shakeno') : 'bob';
    const key = L.i + (e.type === 'card' ? 'c' : 'q'); const fresh = L.shown !== key; L.shown = key;
    el().innerHTML =
      '<header class="l-top"><button class="iconbtn" data-act="l-quit" aria-label="Leave the lesson" title="Leave">' + K.icon('x') + '</button>' +
      '<div class="l-mid">' + (o.mode === 'speed' ? '' : progress()) + '<h1 class="l-name"><b>' + K.h(title) + '</b> ' + sub + '</h1></div>' +
      (L.seen.length && L.phase !== 'card' ? '<button class="iconbtn" data-act="l-recap" aria-label="Show the cards again" title="Show the cards again">' + K.art('book', 28) + '</button>' : '') +
      (L.combo >= 3 ? '<span class="l-combo' + (L.combo >= 10 ? ' blaze' : '') + '" title="' + L.combo + ' in a row">' + K.art('flame', 28) + '<b>' + L.combo + '</b></span>' : '') + heartsHtml() + '</header>' +
      '<div class="l-main"><div class="l-body"><div class="buddy">' + (tip ? '<p class="say">' + K.h(tip) + '</p>' : '') + K.fox(mood, 210, undefined, move) + '</div>' +
      '<div class="l-card' + (e.type === 'card' ? ' is-card' : '') + (fresh ? ' enter' : '') + (L.phase === 'feedback' && !L.last.ok ? ' oops' : '') + '">' + body() + '</div></div>' + footer() + '</div>';
    slideBar();
    const t = document.getElementById('type-in');
    if (t && L.phase === 'answer') { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
  }

  function grade(ok, skipped) {
    const e = cur();
    L.phase = 'feedback'; shown(); L.marks[L.i] = ok ? 'ok' : 'bad';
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
    if (!L || (L.phase !== 'feedback' && L.phase !== 'card') || tooSoon()) return;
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
    clearInterval(timer); L = null; K.night(false);
    el().hidden = true; el().innerHTML = ''; document.body.classList.remove('in-lesson'); behind(false);
    K.save(true); K.render();
  }

  function fail(why) {
    K.sfx('fail');
    const legend = L.o.mode === 'legend'; const jump = L.o.mode === 'jump';
    const title = why === 'hearts' ? 'You ran out of hearts' : jump ? 'Not this time' : 'Legendary attempt failed';
    const text = why === 'hearts' ? 'Hearts refill over time. You can also practise to earn one back, or refill with gems.'
      : jump ? 'Three mistakes ends a jump test. Work through the lessons or try again.' : 'Three mistakes ends a legendary run. Give it another go!';
    L.phase = 'failed';
    el().innerHTML = '<div class="l-end"><div class="end-in">' + K.fox('sad', 200, undefined, 'droop') + '<h1>' + title + '</h1><p class="muted">' + text + '</p></div><div class="row center">' +
      (why === 'hearts' ? '<button class="btn primary" data-act="l-refill">' + K.icon('gem') + ' Refill for ' + K.PRICES.refill + '</button>' : '') +
      '<button class="btn" id="l-next" data-act="l-close">' + (legend || jump ? 'Back to path' : 'End lesson') + '</button></div></div>';
  }

  function finish() {
    clearInterval(timer);
    const o = L.o; const S = K.S; const st = K.cs(o.course); const wasScore = K.score(o.course);
    active(); const ms = L.ms; const perfect = L.mistakes === 0;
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
    /* ask for the friend streaks now, so they are up to date by the time their flames are lit */
    const social = streakUp && K.cloud && K.cloud.on && K.cloud.user() ? K.cloud.refreshSocial().catch(() => {}) : null;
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
    K.save(true); const tune = o.mode === 'lesson' && partial ? 'part' : perfect && answered > 0 ? 'perfect' : 'done'; const cheer = () => { K.sfx(tune); K.buzz([20, 60, 20, 60, 40]); };

    const titles = { place: 'You are placed', lesson: review ? (perfect ? 'Flawless review' : 'Unit review passed') : partial ? 'Part ' + (o.part + 1) + ' of ' + parts + ' done!' : perfect ? 'Flawless lesson!' : 'Lesson complete!', legend: 'Legendary!', jump: 'You skipped ahead', practice: 'Practice complete', mistakes: 'Mistakes reviewed', speed: 'Time is up!' };
    /* three stars for no mistakes, two for a few, one for getting there */
    const stars = perfect ? 3 : acc >= 80 ? 2 : 1;
    let extra = '';
    if ((o.mode === 'practice' || o.mode === 'mistakes') && !K.unlimitedHearts()) extra += '<p class="note">' + K.icon('heart') + ' You earned a heart back.</p>';
    const score = K.score(o.course); if (score > wasScore && o.mode !== 'place') extra += '<p class="note upscore">' + K.badge(K.courses[o.course], 28) + ' Score ' + wasScore.toFixed(1) + ' ' + K.icon('arrow') + ' <b>' + score.toFixed(1) + '</b></p>';
    if (gems) extra += '<p class="note">' + K.icon('gem') + ' +' + gems + ' gems for going legendary.</p>';
    if (K.boostOn() && xp > 0) extra += '<p class="note">' + K.icon('bolt') + ' Double XP boost applied.</p>';
    newAch.forEach((n) => { extra += '<p class="note gold">' + K.icon(n.a.icon) + ' ' + K.h(n.a.name) + ' level ' + n.lv + ', +20 gems</p>'; });
    if (newBadges.length) extra += '<div class="newbadges">' + newBadges.slice(0, 4).map((b) => K.views.badgeTile(b, true)).join('') + '</div><p class="note">New badge' + (newBadges.length > 1 ? 's' : '') + ' on your profile' + (newBadges.length > 4 ? ', and ' + (newBadges.length - 4) + ' more' : '') + '.</p>';
    if (o.mode === 'place') {
      const c = K.courses[o.course]; const sec = c.sections[placedAt];
      L.phase = 'done'; cheer();
      el().innerHTML = rain(placedAt > 0 ? 24 : 0) + '<div class="l-end"><div class="end-in">' + K.fox(placedAt > 0 ? 'cheer' : 'happy', 230, undefined, placedAt > 0 ? 'party' : 'bob') + '<h1>' + (placedAt > 0 ? 'You start at section ' + (placedAt + 1) : 'You start at the beginning') + '</h1><p class="muted">' +
        (placedAt > 0 ? 'Everything before <b>' + K.h(sec.t) + '</b> is marked as done. You can still open any earlier lesson to practise it.' : 'A few of the early questions were new to you, so the course starts from lesson 1. Nothing is skipped, and nothing is assumed.') + '</p>' + extra +
        '</div><div class="row center"><button class="btn primary big" id="l-next" data-act="l-close">Go to the map</button></div></div>';
      return;
    }

    /* the order after a lesson: your own flame, then your friends' flames, then the numbers */
    const numbers = () => {
      L.phase = 'done'; K.night(false); cheer();
      el().innerHTML = rain(perfect ? 36 : 18) + '<div class="l-end"><div class="end-in"><div class="endmark">' + flags(perfect ? 22 : 14) + '<div class="stars" role="img" aria-label="' + stars + ' of 3 stars">' + [1, 2, 3].map((i) => '<span class="' + (i <= stars ? 'on' : '') + '" style="--i:' + i + '">' + K.art('star', i === 2 ? 78 : 58) + '</span>').join('') + '</div>' + K.fox(perfect ? 'wow' : 'cheer', 230, undefined, 'party') + '</div><h1>' + titles[o.mode] + '</h1>' +
        '<div class="tiles"><div class="tile gold"><span>XP earned</span><b>' + K.art('bolt', 30) + '<i class="num" data-n="' + xp + '">' + xp + '</i></b></div>' +
        '<div class="tile green"><span>' + (o.mode === 'speed' ? 'Correct' : 'Accuracy') + '</span><b>' + K.art('target', 30) + (o.mode === 'speed' ? L.correct : acc + '%') + '</b></div>' +
        '<div class="tile blue"><span>Time</span><b>' + K.art('clock', 30) + K.dur(ms) + '</b></div></div>' + extra +
        '</div><div class="row center"><button class="btn primary big" id="l-next" data-act="l-close">Continue</button></div></div>';
      countUp();
    };
    L.after = { numbers: numbers, social: social };
    if (streakUp) flameScene(); else numbers();
  }

  /* a burst of little squares behind Kodo; placed by a fixed pattern so it looks the same every time */
  function flags(n) {
    let h = '<div class="flags" aria-hidden="true">';
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (i % 2) * 0.3; const r = 120 + (i * 37) % 70; h += '<i style="--x:' + Math.round(Math.cos(a) * r) + 'px;--y:' + Math.round(Math.sin(a) * r - 30) + 'px;--r:' + ((i * 97) % 360) + 'deg;--d:' + (i % 5) * 40 + 'ms;--c:' + FLAG_COLORS[i % FLAG_COLORS.length] + '"></i>'; }
    return h + '</div>';
  }
  /* confetti drifting down the whole screen, once */
  function rain(n) {
    let h = '<div class="rain" aria-hidden="true">';
    for (let i = 0; i < n; i++) h += '<i class="' + ['', 'dot', 'strip'][i % 3] + '" style="left:' + (i * 61.8) % 100 + '%;--c:' + FLAG_COLORS[i % 5] + ';--d:' + (i * 83) % 1400 + 'ms;--s:' + (2600 + (i * 211) % 1800) + 'ms;--r:' + ((i * 97) % 720 - 360) + 'deg;--w:' + ((i * 53) % 120 - 60) + 'px"></i>';
    return h + '</div>';
  }
  /* the XP on the end screen counts up from zero */
  function countUp() {
    const n = el().querySelector('.num'); if (!n || document.documentElement.classList.contains('no-motion') || !window.requestAnimationFrame) return;
    const to = Number(n.dataset.n) || 0; const t0 = K.now(); n.textContent = '0';
    const step = () => { if (!n.isConnected) return; const p = Math.min(1, (K.now() - t0 - 250) / 650); n.textContent = String(Math.round(to * Math.max(0, p) * (2 - Math.max(0, p)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------- the streak fire ---------- */
  /* Friend streaks that are running, or that start today because both have now played. A list fetched on an earlier day
     says nothing about today, so it is not shown until it has been fetched again. */
  function friendList() {
    const C = K.cloud; const F = C && C.on && C.user() ? C.social : null;
    if (!F || !F.at || K.dayStr(new Date(F.at)) !== K.today()) return [];
    return F.friends.map((p) => { const lit = p.togetherToday || p.today; return { p: p, lit: lit, n: p.together + (lit && !p.togetherToday ? 1 : 0) }; }).filter((x) => x.n > 0).sort((a, b) => b.lit - a.lit || b.n - a.n);
  }
  /* A dark scene with a fire in it. Its button does not exist for the learner until `beats` has played to the end: there is
     nothing to press, and Enter, Escape and Back do nothing. Beats run on timers, not on drawn frames, so the scene always
     finishes, even where the picture cannot be drawn. */
  function scene(inner, sound, draw, beats) {
    const me = L; me.locked = true; K.night(true);
    el().innerHTML = '<div class="fire" data-theme="dark"><div class="fireglow"></div><canvas class="firecv" aria-hidden="true"></canvas><div class="l-end streak"><div class="end-in">' + inner + '</div><div class="row center"><button class="btn primary big" id="l-next" data-act="l-after" disabled>Continue</button></div></div></div>';
    const box = el().querySelector('.fire'); const glow = box.querySelector('.fireglow'); const still = !K.moves();
    const here = () => L === me && box.isConnected;
    K.sfxReady((lag) => {
      if (!here()) return;
      const wait = still ? 0 : lag;
      try {
        K.playFire(box.querySelector('.firecv'), lag, (c, t, spot) => { const g = draw(c, t, spot); glow.style.opacity = String(Math.min(1, g.light)); glow.style.left = g.x + 'px'; glow.style.top = g.y + 'px'; }, still);
      } catch (e) { box.classList.add('plain'); }
      if (still) { K.sfx('streak'); K.buzz([30, 40, 60]); } else K.sfx(sound.name, sound.n);
      if (!still && sound.beats.length) setTimeout(() => { if (here()) K.feel(sound.beats); }, (sound.beats[0][0] + wait) * 1000);
      beats.concat([[beats.end, () => { me.locked = false; box.classList.add('lit'); document.getElementById('l-next').disabled = false; }]]).forEach((b, i, all) => setTimeout(() => { if (here()) b[1](box); }, still ? (i === all.length - 1 ? 900 : 0) : (b[0] + wait) * 1000));
    });
  }
  const hearth = () => '<div class="hearth">' + K.art('flame', 170) + '</div>';

  /* the day's first lesson: a match lights the cold flame, and yesterday's number rolls on */
  function flameScene() {
    const S = K.S; L.phase = 'flame'; const beats = [[K.FIRE.caught + 0.22, (box) => box.classList.add('caught')]]; beats.end = K.FIRE.lit;
    scene(hearth() + '<h1><span class="vh">' + S.streak + '</span><span class="roll" aria-hidden="true"><i class="was">' + (S.streak - 1) + '</i><i class="now">' + S.streak + '</i></span> day streak</h1>' +
      '<p class="muted">' + (S.streak === 1 ? 'The fire is lit. Come back tomorrow to keep it burning.' : 'Come back tomorrow to keep it burning.') + '</p>' + V.week(),
    { name: 'fire', beats: K.fireBeats() }, (c, t, spot) => { const a = spot(el().querySelector('.hearth')); return { light: K.drawLighting(c, a.x, a.y, a.S, t), x: a.x, y: a.y - a.S * 0.4 }; }, beats);
  }
  /* then a spark from it lights the flame shared with each friend who has played today, one after another */
  function friendScene(all) {
    L.phase = 'flame'; const list = all.slice(0, 4); const lit = list.filter((x) => x.lit).length;
    const beats = list.slice(0, lit).map((x, i) => [K.kindleAt(i), (box) => { const li = box.querySelectorAll('.fs li')[i]; li.classList.add('lit'); li.querySelector('strong').textContent = x.n; }]);
    beats.end = lit ? K.kindleAt(lit - 1) + K.KINDLE.settle : 0;
    scene(hearth() + '<h1>Friend streaks</h1><p class="muted">' + (lit ? 'Days in a row that you have both played.' : 'These light up once your friends have played today.') + '</p><ul class="fs">' + list.map((x) =>
      '<li>' + K.mascot('idle', 44, x.p.outfit) + '<div class="grow"><b>' + K.h(x.p.name) + '</b><span>' + (x.lit ? 'You both played today' : 'Waiting for ' + K.h(x.p.name) + ' to play') + '</span></div><span class="ff">' + K.art('flame', 44) + '</span><strong>' + (x.lit ? x.n - 1 : x.n) + '</strong></li>').join('') + '</ul>' + (all.length > 4 ? '<p class="muted">and ' + (all.length - 4) + ' more</p>' : ''),
    { name: 'kindle', n: lit, beats: K.kindleBeats(lit) }, (c, t, spot) => {
      const a = spot(el().querySelector('.hearth')); const spots = [...el().querySelectorAll('.ff')].map(spot); const light = K.drawBurning(c, a.x, a.y, a.S, t);
      spots.forEach((b, i) => K.drawKindle(c, b.x, b.y, b.S, t, i < lit ? K.kindleAt(i) : Infinity, [a.x, a.y - a.S * 0.4], i * 1.3)); return { light: light, x: a.x, y: a.y - a.S * 0.4 };
    }, beats);
    el().querySelector('.streak').classList.add('many');
  }
  /* Continue: from your flame to the friends' (waiting a moment for a slow connection), and from there to the numbers */
  function after() {
    if (L.locked || !L.after) return;
    const me = L; const a = L.after; if (a.friends) { a.numbers(); return; }
    a.friends = true; L.locked = true;
    const go = () => { if (L !== me) return; L.locked = false; const list = friendList(); if (list.length) friendScene(list); else a.numbers(); };
    if (a.social) Promise.race([a.social, new Promise((r) => setTimeout(r, 1200))]).then(go); else go();
  }

  K.lessonAct = (act) => {
    if (!L) return false;
    active();
    if (act === 'l-check') check();
    else if (act === 'l-next') next();
    else if (act === 'l-skip') { if (L.phase === 'answer') grade(false, true); }
    else if (act === 'l-quit') { if (L.phase !== 'flame') K.ui.confirm('Quit this session?', 'You will lose the progress you made in it.', 'Quit', () => close(), 'Keep learning'); }
    else if (act === 'l-close') close();
    else if (act === 'l-recap') { if (L.seen.length) K.ui.modal('<div class="recap">' + L.seen.map((c) => cardHtml(c, true)).join('') + '</div><div class="row end"><button class="btn primary" data-act="close-modal">Back to the question</button></div>', 'wide'); }
    else if (act === 'l-after') after();
    else if (act === 'l-refill') {
      const err = K.buy('refill');
      if (err) K.ui.toast(err);
      else { K.sfx('buy'); K.save(true); L.requeue = false; L.queue.push(Object.assign({}, cur())); L.i++; prepare(); render(); }
    } else return false;
    return true;
  };

  K.lessonClick = (t) => {
    if (!L || L.phase !== 'answer') return;
    active(); const e = cur(); const v = L.view;
    const b = t.closest('[data-opt],[data-pick],[data-unpick],[data-m]');
    if (!b || b.disabled) return;
    if (b.dataset.opt !== undefined) { L.sel = Number(b.dataset.opt); K.sfx('tap'); render(); }
    else if (b.dataset.pick !== undefined) { const r = b.getBoundingClientRect(); v.picked.push(Number(b.dataset.pick)); K.sfx('pick'); render(); fly('[data-unpick="' + b.dataset.pick + '"]', r); }
    else if (b.dataset.unpick !== undefined) { const r = b.getBoundingClientRect(); v.picked = v.picked.filter((id) => id !== Number(b.dataset.unpick)); K.sfx('unpick'); render(); fly('[data-pick="' + b.dataset.unpick + '"]', r); }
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
    active(); L.view.text = t.value;
    const c = document.getElementById('l-check'); if (c) c.disabled = !hasAnswer();
  };

  /* named apart from K.lessonKey in courses.js, which builds the "unit:lesson" key progress is stored under */
  K.lessonKeydown = (ev) => {
    if (!L) return false;
    if (document.querySelector('.modal')) return false;
    if (ev.key === 'Enter') {
      if (ev.repeat) { ev.preventDefault(); return true; }
      /* a button reached with the Tab key is pressed itself */
      if (ev.target && ev.target.matches && ev.target.matches('button:focus-visible, a:focus-visible')) return false;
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

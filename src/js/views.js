'use strict';
/* Screen renderers. Each returns an HTML string; app.js wires the events. */
(function (K) {
  const V = K.views = {};
  const UNIT_COLORS = ['#8b5cf6', '#ff8a3d', '#3ddc97', '#4cc2ff', '#ff5d73', '#ffc83d', '#f472d0', '#5eead4'];
  const OFFSETS = [0, 1, 2, 1, 0, -1, -2, -1];

  K.badge = (c, size) => '<span class="lang-badge" style="--bc:' + c.color + ';--bs:' + (size || 44) + 'px">' + K.h(c.badge) + '</span>';
  const bar = (frac, color) => '<div class="bar"><i style="width:' + Math.round(K.clamp(frac, 0, 1) * 100) + '%;' + (color ? 'background:' + color : '') + '"></i></div>';
  const ring = (frac, inner) => {
    const r = 42; const c = 2 * Math.PI * r; const f = K.clamp(frac, 0, 1);
    return '<div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="' + r + '" class="ring-bg"/><circle cx="50" cy="50" r="' + r + '" class="ring-fg" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 50 50)"/></svg><div class="ring-in">' + inner + '</div></div>';
  };
  const hm = (ms) => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm'; };
  const dh = (ms) => { const h = Math.floor(ms / 3600000); return h >= 24 ? Math.floor(h / 24) + 'd ' + (h % 24) + 'h' : h + 'h ' + Math.floor((ms % 3600000) / 60000) + 'm'; };

  /* ---------- shell ---------- */
  const NAV = [['learn', 'home', 'Learn'], ['practice', 'dumbbell', 'Practice'], ['leagues', 'shield', 'Leagues'], ['quests', 'target', 'Quests'], ['shop', 'shop', 'Shop'], ['profile', 'user', 'Profile'], ['settings', 'gear', 'Settings']];

  V.shell = (route) => {
    const S = K.S; const c = K.courses[S.course];
    let nav = '';
    NAV.forEach((n) => { nav += '<button class="nav' + (route === n[0] ? ' on' : '') + '" data-act="go" data-to="' + n[0] + '">' + K.icon(n[1]) + '<span>' + n[2] + '</span></button>'; });
    const view = (V[route] || V.learn)();
    return '<aside class="side"><div class="logo">' + K.mascot('idle', 46, 'none') + '<b>kodo</b></div>' + nav + '</aside>' +
      '<main class="main" id="main"><div class="main-in">' + V.updateBar() + view + '</div></main>' +
      '<aside class="rail">' + V.rail(c) + '</aside>';
  };

  V.rail = (c) => {
    const S = K.S; K.ensureQuests();
    const next = K.nextHeartMs();
    let h = '<div class="chips-top">' +
      '<button class="stat" data-act="go" data-to="courses" title="Switch language">' + K.badge(c, 30) + '</button>' +
      '<button class="stat flame' + (K.streakDoneToday() ? ' lit' : '') + '" data-act="go" data-to="profile" title="Day streak">' + K.icon('flame') + '<b>' + S.streak + '</b></button>' +
      '<button class="stat gem" data-act="go" data-to="shop" title="Gems">' + K.icon('gem') + '<b>' + K.fmt(S.gems) + '</b></button>' +
      '<button class="stat heart" data-act="go" data-to="shop" title="' + (next ? 'Next heart in ' + hm(next) : 'Hearts are full') + '">' + K.icon('heart') + '<b>' + S.hearts + '</b></button></div>';
    if (K.boostOn()) h += '<div class="card boost">' + K.icon('bolt') + '<div><b>Double XP is on</b><span>' + hm(S.boostUntil - K.now()) + ' left</span></div></div>';
    if (S.frozeNote) h += '<div class="card freeze">' + K.icon('snow') + '<div><b>Streak freeze used</b><span>It covered ' + S.frozeNote + ' missed day' + (S.frozeNote > 1 ? 's' : '') + '.</span></div><button class="iconbtn sm" data-act="dismiss-freeze">' + K.icon('x') + '</button></div>';
    const tx = K.todayXp();
    h += '<div class="card"><div class="card-h"><b>Daily goal</b><button class="link" data-act="go" data-to="settings">Edit</button></div><div class="goal">' +
      ring(tx / S.dailyGoal, '<b>' + tx + '</b><span>/ ' + S.dailyGoal + ' XP</span>') +
      '<p>' + (tx >= S.dailyGoal ? 'Goal reached. Kodo is doing a little dance.' : (S.dailyGoal - tx) + ' XP to go today.') + '</p></div></div>';
    h += '<div class="card"><div class="card-h"><b>Daily quests</b><button class="link" data-act="go" data-to="quests">View all</button></div>';
    S.quests.list.forEach((q) => {
      h += '<div class="quest sm"><span class="q-ic">' + K.icon(K.questIcon(q)) + '</span><div><span>' + K.h(K.questText(q)) + '</span>' + bar(q.p / q.n, '#ffc83d') + '</div></div>';
    });
    h += '</div>';
    const rows = K.leagueBoard(); const rank = rows.findIndex((r) => r.me) + 1;
    h += '<div class="card"><div class="card-h"><b>' + K.TIERS[S.league.tier] + ' League</b><button class="link" data-act="go" data-to="leagues">View</button></div>' +
      '<div class="lg-sm"><span class="tier-dot" style="--tc:' + K.TIER_COLORS[S.league.tier] + '">' + K.icon('shield') + '</span><div><b>' + (S.league.xp > 0 ? 'You are #' + rank : 'Earn XP to join the board') + '</b><span>' + S.league.xp + ' XP this week</span></div></div></div>';
    return h;
  };

  /* ---------- learn ---------- */
  V.learn = () => {
    const S = K.S; const cid = S.course; const c = K.courses[cid]; const st = K.cs(cid); const pos = K.position(cid);
    let h = '<div class="course-head">' + K.badge(c, 52) + '<div><h1>' + K.h(c.name) + '</h1><p class="muted">' + K.h(c.blurb) + '</p></div><span class="grow"></span><button class="btn sm" data-act="go" data-to="courses">' + K.icon('swap') + ' Languages</button></div>';
    let n = 0;
    c.units.forEach((u, ui) => {
      const color = UNIT_COLORS[ui % UNIT_COLORS.length];
      const locked = ui > pos.u;
      h += '<section class="unit" style="--uc:' + color + '"><div class="unit-head' + (locked ? ' locked' : '') + '"><div><small>Unit ' + (ui + 1) + '</small><h3>' + K.h(u.t) + '</h3><p>' + K.h(u.d) + '</p></div>' +
        '<div class="unit-btns">' + (locked ? '<button class="btn sm white" data-act="jump" data-u="' + ui + '">' + K.icon('arrow') + ' Jump here</button>' : '') +
        '<button class="btn sm white" data-act="guide" data-u="' + ui + '">' + K.icon('book') + ' Guidebook</button></div></div><div class="path">';
      for (let l = 0; l <= K.LESSONS_PER_UNIT; l++) {
        const off = OFFSETS[n % OFFSETS.length] * 46; n++;
        if (l === K.LESSONS_PER_UNIT) {
          const open = st.chests[ui]; const ready = K.unitDone(cid, ui) && !open;
          h += '<div class="node-row" style="--off:' + off + 'px"><button class="node chest' + (open ? ' opened' : ready ? ' ready' : ' locked') + '" data-act="chest" data-u="' + ui + '" title="Unit chest">' + K.icon('chest') + '</button></div>';
          continue;
        }
        const done = K.lessonDone(cid, ui, l); const legend = st.legend[ui + '.' + l];
        const current = pos.u === ui && pos.l === l;
        const cls = legend ? ' legend' : done ? ' done' : current ? ' current' : ' locked';
        h += '<div class="node-row" style="--off:' + off + 'px">' +
          (current ? '<div class="start-tip">START</div>' : '') +
          '<button class="node' + cls + '" data-act="node" data-u="' + ui + '" data-l="' + l + '" aria-label="Unit ' + (ui + 1) + ' lesson ' + (l + 1) + '">' +
          K.icon(legend ? 'crown' : done ? 'check' : current ? 'star' : 'lock') + '</button>' +
          (current ? '<div class="path-kodo">' + K.mascot('happy', 104, undefined, 'bob') + '</div>' : '') + '</div>';
      }
      h += '</div></section>';
    });
    if (pos.u >= c.units.length) h += '<div class="card finish">' + K.mascot('cheer', 120) + '<div><h3>You finished ' + K.h(c.name) + '!</h3><p class="muted">Go legendary on any lesson, keep your streak alive in Practice, or pick up another language.</p></div></div>';
    return h;
  };

  V.nodeModal = (ui, l) => {
    const cid = K.S.course; const c = K.courses[cid]; const st = K.cs(cid); const pos = K.position(cid);
    const done = K.lessonDone(cid, ui, l); const current = pos.u === ui && pos.l === l; const legend = st.legend[ui + '.' + l];
    let h = '<h2>' + K.h(c.units[ui].t) + '</h2><p class="muted">Unit ' + (ui + 1) + ' &middot; Lesson ' + (l + 1) + ' of ' + K.LESSONS_PER_UNIT + '</p>';
    if (!done && !current) return h + '<div class="center">' + K.mascot('think', 110) + '</div><p>Finish the lessons before this one to unlock it, or use <b>Jump here</b> on the unit to test out.</p><div class="row end"><button class="btn" data-act="close-modal">Got it</button></div>';
    h += '<div class="stack">';
    if (current) h += '<button class="btn primary big" data-act="start" data-mode="lesson" data-u="' + ui + '" data-l="' + l + '">Start &middot; +10 XP</button>';
    else {
      h += '<button class="btn primary big" data-act="start" data-mode="lesson" data-u="' + ui + '" data-l="' + l + '">Practise again &middot; +5 XP</button>';
      h += legend ? '<p class="note gold">' + K.icon('crown') + ' This lesson is legendary.</p>'
        : '<button class="btn gold big" data-act="start" data-mode="legend" data-u="' + ui + '" data-l="' + l + '">' + K.icon('crown') + ' Go legendary &middot; +40 XP</button><p class="muted small">Harder questions, typed answers, only three mistakes allowed. No hearts used.</p>';
    }
    return h + '</div>';
  };

  V.guide = (ui) => {
    const c = K.courses[K.S.course]; const u = c.units[ui];
    let h = '<div class="guide-h">' + K.mascot('think', 84) + '<div><small>Unit ' + (ui + 1) + ' guidebook</small><h2>' + K.h(u.t) + '</h2></div></div><div class="guide">';
    (u.tip || []).forEach((t) => { h += t.indexOf('> ') === 0 ? K.codeBlock(t.slice(2), c.cm) : '<p>' + K.h(t) + '</p>'; });
    if (u.pairs && u.pairs.length) {
      h += '<h4>Key terms</h4><table class="terms">';
      u.pairs.forEach((p) => { h += '<tr><td class="mono">' + K.h(p[0]) + '</td><td>' + K.h(p[1]) + '</td></tr>'; });
      h += '</table>';
    }
    return h + '</div><div class="row end"><button class="btn primary" data-act="close-modal">Got it</button></div>';
  };

  /* ---------- courses ---------- */
  V.courses = () => {
    let h = '<h1>Pick a language</h1><p class="muted">Every course has ' + K.courses[K.order[0]].units.length + ' units of bite-sized lessons. Switch any time; progress is kept per language.</p><div class="grid courses">';
    K.order.forEach((id) => {
      const c = K.courses[id]; const p = K.courseProgress(id); const on = K.S.course === id;
      h += '<button class="course' + (on ? ' on' : '') + '" data-act="pick-course" data-id="' + id + '">' + K.badge(c, 54) + '<b>' + K.h(c.name) + '</b><span>' + K.h(c.blurb) + '</span>' +
        (K.S.courses[id] ? bar(p, c.color) + '<small>' + Math.round(p * 100) + '% complete</small>' : '<small>Not started</small>') + '</button>';
    });
    return h + '</div>';
  };

  /* ---------- practice ---------- */
  V.practice = () => {
    const S = K.S; const c = K.courses[S.course]; const n = S.mistakes.filter((m) => K.courses[m.cid]).length; const pos = K.position(S.course);
    let h = '<h1>Practice</h1><p class="muted">Sharpen what you already know. Practice never costs hearts.</p><div class="grid two">';
    h += '<div class="card big"><div class="pc-ic" style="--pc:#ff5d73">' + K.icon('target') + '</div><h3>Mistakes review</h3><p class="muted">' + (n ? n + ' exercise' + (n > 1 ? 's' : '') + ' you got wrong, waiting for a rematch.' : 'No mistakes to review. Suspiciously good.') + '</p><button class="btn primary" data-act="start" data-mode="mistakes"' + (n ? '' : ' disabled') + '>Review &middot; earn a heart</button></div>';
    h += '<div class="card big"><div class="pc-ic" style="--pc:#3ddc97">' + K.icon('dumbbell') + '</div><h3>Unit rewind</h3><p class="muted">Ten mixed exercises from the ' + K.h(c.name) + ' units you have opened.</p><button class="btn primary" data-act="start" data-mode="practice">Practise &middot; earn a heart</button></div>';
    h += '<div class="card big"><div class="pc-ic" style="--pc:#ffc83d">' + K.icon('clock') + '</div><h3>Speed round</h3><p class="muted">Sixty seconds. Two XP per correct answer, up to 30.</p><button class="btn primary" data-act="start" data-mode="speed">Start the clock</button></div>';
    h += '<div class="card big"><div class="pc-ic" style="--pc:#4cc2ff">' + K.icon('book') + '</div><h3>Guidebooks</h3><p class="muted">Re-read the notes for any unit you have reached.</p><div class="stack tight">';
    c.units.forEach((u, ui) => { if (ui <= pos.u) h += '<button class="btn sm" data-act="guide" data-u="' + ui + '">Unit ' + (ui + 1) + ': ' + K.h(u.t) + '</button>'; });
    return h + '</div></div></div>';
  };

  /* ---------- leagues ---------- */
  V.leagues = () => {
    const S = K.S; const rows = K.leagueBoard(); const L = S.league;
    let tiers = '';
    K.TIERS.forEach((t, i) => { tiers += '<span class="tier' + (i === L.tier ? ' on' : i < L.tier ? ' past' : '') + '" style="--tc:' + K.TIER_COLORS[i] + '" title="' + t + '">' + K.icon(i > L.tier ? 'lock' : 'shield') + '</span>'; });
    let h = '<div class="tiers">' + tiers + '</div><h1 class="center">' + K.TIERS[L.tier] + ' League</h1><p class="muted center">Top ' + K.PROMOTE + ' move up' + (L.tier > 0 ? ', bottom ' + K.DEMOTE + ' move down' : '') + '. Ends in <b>' + dh(K.leagueEndsMs()) + '</b>.</p><div class="board">';
    rows.forEach((r, i) => {
      if (i === K.PROMOTE) h += '<div class="zone up">' + K.icon('arrow') + ' Promotion zone</div>';
      if (L.tier > 0 && i === rows.length - K.DEMOTE) h += '<div class="zone down">' + K.icon('arrow') + ' Demotion zone</div>';
      h += '<div class="brow' + (r.me ? ' me' : '') + '"><span class="rank r' + (i + 1) + '">' + (i + 1) + '</span><span class="ava" style="--ac:' + UNIT_COLORS[K.hash(r.name) % UNIT_COLORS.length] + '">' + (r.me ? K.mascot('happy', 34) : r.real ? K.mascot('idle', 34, r.outfit) : K.h(r.name[0])) + '</span><b>' + K.h(r.name) + (r.me ? ' <em>you</em>' : '') + '</b><span class="grow"></span><span class="bxp">' + K.fmt(r.xp) + ' XP</span></div>';
    });
    const cloud = K.cloud && K.cloud.on;
    return h + '</div><p class="muted small center">' + (cloud && K.cloud.user() ? 'Rivals shown with a Kodo face are real learners in your league this week. Simulated learners named after computing pioneers fill the other places.'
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
    let h = '<div class="hero" style="--hc:#8b5cf6"><div><h1>Daily quests</h1><p>Three fresh quests every day. Resets in ' + dh(midnight - K.now()) + '.</p></div>' + K.mascot('happy', 110) + '</div>';
    S.quests.list.forEach((q, i) => {
      const done = q.p >= q.n;
      h += '<div class="card quest"><span class="q-ic">' + K.icon(K.questIcon(q)) + '</span><div class="grow"><b>' + K.h(K.questText(q)) + '</b>' + bar(q.p / q.n, '#ffc83d') + '<small class="muted">' + Math.floor(q.p) + ' / ' + q.n + '</small></div>' +
        (q.claimed ? '<span class="pill ok">' + K.icon('check') + ' Claimed</span>' : '<button class="btn sm ' + (done ? 'gold' : '') + '" data-act="claim" data-i="' + i + '"' + (done ? '' : ' disabled') + '>' + K.icon('gem') + ' ' + q.gems + '</button>') + '</div>';
    });
    const m = S.month; const md = new Date(K.now()).toLocaleString('en-US', { month: 'long' });
    h += '<h2>' + md + ' challenge</h2><div class="card quest"><span class="q-ic gold">' + K.icon('trophy') + '</span><div class="grow"><b>Complete ' + K.MONTH_TARGET + ' quests this month</b>' + bar(m.done / K.MONTH_TARGET, '#8b5cf6') + '<small class="muted">' + Math.min(m.done, K.MONTH_TARGET) + ' / ' + K.MONTH_TARGET + '</small></div>' +
      (m.claimed ? '<span class="pill ok">' + K.icon('check') + ' Badge earned</span>' : '<button class="btn sm gold" data-act="claim-month"' + (m.done >= K.MONTH_TARGET ? '' : ' disabled') + '>' + K.icon('gem') + ' 300</button>') + '</div>';
    return h;
  };

  /* ---------- shop ---------- */
  V.shop = () => {
    const S = K.S; const P = K.PRICES;
    const item = (icon, color, title, text, act, label, disabled) => '<div class="card item"><div class="pc-ic" style="--pc:' + color + '">' + K.icon(icon) + '</div><div class="grow"><b>' + title + '</b><p class="muted">' + text + '</p></div><button class="btn sm ' + (disabled ? '' : 'primary') + '" data-act="buy" data-what="' + act + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button></div>';
    const price = (n) => K.icon('gem') + ' ' + n;
    let h = '<div class="hero" style="--hc:#4cc2ff"><div><h1>Shop</h1><p>You have <b>' + K.fmt(S.gems) + ' gems</b>. Earn more from quests, chests, achievements and leagues.</p></div>' + K.mascot('idle', 110) + '</div><h2>Power-ups</h2>';
    h += item('heart', '#ff5d73', 'Heart refill', 'Back to five full hearts so you can keep learning.', 'refill', S.hearts >= K.MAX_HEARTS ? 'Full' : price(P.refill), S.hearts >= K.MAX_HEARTS);
    h += item('snow', '#4cc2ff', 'Streak freeze', 'Protects your streak for one missed day. You hold ' + S.freezes + ' of 2.', 'freeze', S.freezes >= 2 ? 'Equipped' : price(P.freeze), S.freezes >= 2);
    h += item('bolt', '#ffc83d', 'Double XP boost', 'Every session is worth twice the XP for 15 minutes.', 'boost', K.boostOn() ? 'Active' : price(P.boost), K.boostOn());
    h += '<h2>Outfits for Kodo</h2><div class="grid outfits">';
    K.OUTFITS.forEach((o) => {
      const own = S.outfits.includes(o.id); const on = S.outfit === o.id;
      h += '<div class="card outfit' + (on ? ' on' : '') + '">' + K.mascot('happy', 120, o.id) + '<b>' + o.name + '</b><button class="btn sm ' + (on ? '' : 'primary') + '" data-act="buy" data-what="' + o.id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Wearing' : own ? 'Wear' : price(o.price)) + '</button></div>';
    });
    return h + '</div>';
  };

  /* ---------- profile ---------- */
  V.profile = () => {
    const S = K.S; const st = S.stats; const total = st.correct + st.wrong;
    const tile = (icon, color, val, label) => '<div class="ptile"><span style="color:' + color + '">' + K.icon(icon) + '</span><div><b>' + val + '</b><small>' + label + '</small></div></div>';
    let h = '<div class="hero profile" style="--hc:#ff8a3d"><div><h1>' + K.h(S.name || 'Coder') + '</h1><p>Level ' + K.level() + ' &middot; learning since ' + K.parseDay(S.joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</p></div>' + K.mascot('happy', 130) + '</div>';
    h += '<h2>Statistics</h2><div class="grid three">' +
      tile('flame', '#ff8a3d', S.streak, 'Day streak') + tile('bolt', '#ffc83d', K.fmt(S.xp), 'Total XP') + tile('shield', K.TIER_COLORS[S.league.tier], K.TIERS[S.league.tier], 'Current league') +
      tile('book', '#4cc2ff', st.lessons, 'Sessions done') + tile('target', '#3ddc97', (total ? Math.round(100 * st.correct / total) : 0) + '%', 'Accuracy') + tile('clock', '#b78bff', hm(st.ms), 'Time learning') +
      tile('flame', '#ff5d73', S.best, 'Best streak') + tile('crown', '#ffc83d', st.legend, 'Legendary lessons') + tile('snow', '#4cc2ff', S.freezes, 'Streak freezes') + '</div>';
    const week = K.weekStart(); let max = Math.max(S.dailyGoal, 1); const days = [];
    for (let i = 0; i < 7; i++) { const d = K.addDays(week, i); const v = S.dayXp[d] || 0; max = Math.max(max, v); days.push([d, v]); }
    h += '<h2>This week</h2><div class="card chart">';
    days.forEach((d, i) => { h += '<div class="col' + (d[0] === K.today() ? ' today' : '') + '"><small>' + d[1] + '</small><div class="colbar"><i style="height:' + Math.round(100 * d[1] / max) + '%"></i></div><span>' + 'MTWTFSS'[i] + '</span></div>'; });
    h += '</div><h2>Achievements</h2><div class="grid two">';
    K.ACH.forEach((a) => {
      const lv = K.achLevel(a); const maxed = lv >= a.tiers.length; const goal = a.tiers[Math.min(lv, a.tiers.length - 1)]; const v = a.v(S);
      h += '<div class="card ach' + (lv ? ' has' : '') + '"><div class="ach-ic">' + K.icon(a.icon) + '<em>' + (maxed ? 'MAX' : 'LV ' + lv) + '</em></div><div class="grow"><b>' + a.name + '</b><p class="muted small">' + (maxed ? 'Fully completed.' : a.d(goal)) + '</p>' + bar(maxed ? 1 : v / goal, '#ffc83d') + '<small class="muted">' + K.fmt(Math.min(v, goal)) + ' / ' + K.fmt(goal) + '</small></div></div>';
    });
    h += '</div><h2>Languages</h2>';
    const mine = K.order.filter((id) => S.courses[id]);
    mine.forEach((id) => { const c = K.courses[id]; h += '<div class="card quest">' + K.badge(c, 44) + '<div class="grow"><b>' + K.h(c.name) + '</b>' + bar(K.courseProgress(id), c.color) + '<small class="muted">' + K.fmt(S.courses[id].xp) + ' XP</small></div><button class="btn sm" data-act="pick-course" data-id="' + id + '">' + (S.course === id ? 'Current' : 'Switch') + '</button></div>'; });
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
  V.account = (mode, email) => {
    const T = {
      in: ['Sign in', 'Your online progress is combined with what is on this computer. Nothing is lost.', 'Sign in'],
      up: ['Create account', 'Save your progress online and compete with real learners. Kodo only stores your email and your progress.', 'Create account'],
      code: ['Check your email', 'Kodo sent a code to ' + email + '. Type it here. If the email has a link instead, open the link, then sign in.', 'Confirm'],
      forgot: ['Reset your password', 'Type your email and Kodo will send you a reset code.', 'Send the code'],
      reset: ['Choose a new password', 'Type the code Kodo sent to ' + email + ' and a new password.', 'Save password']
    }[mode] || ['Sign in', '', 'Sign in'];
    const hasEmail = mode === 'in' || mode === 'up' || mode === 'forgot'; const hasCode = mode === 'code' || mode === 'reset'; const hasPass = mode === 'in' || mode === 'up' || mode === 'reset';
    let h = '<div class="acc"><h2>' + T[0] + '</h2><p class="muted">' + K.h(T[1]) + '</p>';
    if (hasEmail) h += '<label for="acc-email">Email</label><input id="acc-email" class="input wide" type="email" autocomplete="username" maxlength="254" spellcheck="false" value="' + K.h(email || '') + '">';
    if (hasCode) h += '<label for="acc-code">Code from the email</label><input id="acc-code" class="input wide" inputmode="numeric" autocomplete="one-time-code" maxlength="10">';
    if (hasPass) h += '<label for="acc-pass">' + (mode === 'reset' ? 'New password' : 'Password') + '</label><input id="acc-pass" class="input wide" type="password" autocomplete="' + (mode === 'in' ? 'current-password' : 'new-password') + '" maxlength="72">' +
      (mode === 'in' ? '' : '<p class="muted small">At least 8 characters.</p>');
    h += '<p id="acc-msg" class="acc-msg" role="alert"></p><div class="row end">' +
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
    const tog = (key, title, text) => '<div class="card set"><div class="grow"><b>' + title + '</b><p class="muted small">' + text + '</p></div><button class="toggle' + (s[key] ? ' on' : '') + '" data-act="toggle" data-key="' + key + '" role="switch" aria-checked="' + !!s[key] + '"><i></i></button></div>';
    let goals = '';
    [[10, 'Casual'], [20, 'Regular'], [30, 'Serious'], [50, 'Intense']].forEach((g) => { goals += '<button class="seg' + (S.dailyGoal === g[0] ? ' on' : '') + '" data-act="goal" data-n="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[0] + ' XP</span></button>'; });
    return '<h1>Settings</h1><h2>Profile</h2><div class="card set"><div class="grow"><b>Display name</b><p class="muted small">Shown on your profile and in leagues.</p></div><input id="name-in" class="input" maxlength="20" value="' + K.h(S.name) + '"><button class="btn sm primary" data-act="save-name">Save</button></div>' + cloudCards() +
      '<h2>Daily goal</h2><div class="segs">' + goals + '</div>' +
      '<h2>Preferences</h2>' + tog('sound', 'Sound effects', 'Chimes for right and wrong answers.') +
      '<div class="card set"><div class="grow"><b>Theme</b><p class="muted small">Dark is easier on late-night coders.</p></div><div class="segs inline"><button class="seg' + (s.theme === 'dark' ? ' on' : '') + '" data-act="theme" data-t="dark"><b>Dark</b></button><button class="seg' + (s.theme === 'light' ? ' on' : '') + '" data-act="theme" data-t="light"><b>Light</b></button></div></div>' +
      tog('motion', 'Animations', 'Confetti, bouncing and other motion.') + tog('reminders', 'Practice reminders', 'A desktop notification in the evening if you have not practised, while Kodo is open.') + updateCards() +
      '<h2>Your data</h2><div class="card set"><div class="grow"><b>Backup</b><p class="muted small">' + (K.cloud && K.cloud.user() ? 'Your progress is saved online too. Export a copy as a file if you want one.' : 'Progress is stored on this computer only. Export it to move to another machine.') + '</p></div><button class="btn sm" data-act="export">Export</button><button class="btn sm" data-act="import">Import</button></div>' +
      '<div class="card set"><div class="grow"><b>Reset progress</b><p class="muted small">Erase everything and start from scratch.</p></div><button class="btn sm danger" data-act="reset">Reset</button></div>' +
      '<h2>About</h2><div class="card set">' + K.mascot('idle', 64) + '<div class="grow"><b>Kodo <span id="ver"></span></b><p class="muted small">Free and open source under the MIT license. ' + K.order.length + ' languages, no ads, no tracking' + (K.cloud && K.cloud.on ? ', and an account only if you want one.' : ', no account.') + '</p></div><a class="btn sm" href="https://github.com/cbevss/kodo" target="_blank" rel="noreferrer">GitHub</a></div>' +
      '<p class="muted small">Shortcuts: number keys pick an answer, Enter checks and continues.</p>';
  };

  /* ---------- onboarding ---------- */
  V.onboard = (step, data) => {
    let h = '<div class="ob"><div class="ob-card">';
    if (step === 0) h += K.mascot('happy', 200, 'none', 'bob') + '<h1>Hi, I am Kodo!</h1><p class="muted">I will teach you to code in bite-sized lessons. Five minutes a day is all it takes.</p><button class="btn primary big" data-act="ob-next">Get started</button>' + (K.cloud && K.cloud.on ? '<button class="link" data-act="acc-open" data-mode="in">I already have an account</button>' : '');
    else if (step === 1) h += K.mascot('think', 130, 'none') + '<h1>What should I call you?</h1><input id="ob-name" class="input big" maxlength="20" placeholder="Your name" value="' + K.h(data.name || '') + '" autofocus><button class="btn primary big" data-act="ob-name">Continue</button>';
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

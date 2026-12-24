'use strict';
/* Persistent game state: XP, hearts, streak, gems, quests, leagues, achievements. */
(function (K) {
  const KEY = 'kodo.save.v1';
  K.MAX_HEARTS = 5;
  K.HEART_MS = 4 * 60 * 60 * 1000;
  K.TIERS = ['Bit', 'Byte', 'Kilobyte', 'Megabyte', 'Gigabyte', 'Terabyte', 'Petabyte', 'Exabyte', 'Zettabyte', 'Yottabyte'];
  K.TIER_COLORS = ['#b5672f', '#8a9aa3', '#d9a514', '#2f8fc4', '#3f9a4d', '#d0651f', '#c8321f', '#9642c4', '#b0308a', '#7a857c'];
  K.PRICES = { refill: 350, freeze: 200, boost: 150 };
  K.OUTFITS = [
    { id: 'none', name: 'Just Kodo', price: 0 },
    { id: 'cap', name: 'Dev Cap', price: 300 },
    { id: 'phones', name: 'Headphones', price: 400 },
    { id: 'party', name: 'Party Hat', price: 500 },
    { id: 'wizard', name: 'Wizard Hat', price: 800 },
    { id: 'crown', name: 'Royal Crown', price: 1500 }
  ];

  const fresh = () => ({
    v: 1, name: '', onboarded: false, course: null, courses: {},
    xp: 0, gems: 500, hearts: K.MAX_HEARTS, heartsAt: K.now(),
    streak: 0, best: 0, lastDay: null, freezes: 0, frozeNote: 0,
    dailyGoal: 20, dayXp: {}, boostUntil: 0,
    quests: { date: null, list: [] }, month: { id: null, done: 0, claimed: false },
    league: { week: null, tier: 0, xp: 0, seed: 1, top3: 0, last: null },
    ach: {}, badges: {}, pins: [], outfits: ['none'], outfit: 'none',
    stats: { lessons: 0, perfect: 0, correct: 0, wrong: 0, ms: 0, bestCombo: 0, legend: 0, quests: 0, spent: 0, chests: 0 },
    mistakes: [], lastRemind: null,
    settings: { sound: true, theme: 'light', motion: true, reminders: true, updates: true, publicProfile: true, festive: true },
    joined: K.today(),
    at: 0, epoch: 0, cloudUid: null
  });

  const merge = (base, saved) => {
    for (const k of Object.keys(saved || {})) {
      const v = saved[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) merge(base[k], v);
      else base[k] = v;
    }
    return base;
  };

  /* Courses were rebuilt in 1.2 with new units and lessons. Progress recorded against the old ones (keys like "2.1",
     chests keyed by a bare number) cannot be mapped across, so it is dropped; XP, streak and everything else stay. */
  const tidy = (S) => {
    for (const id of Object.keys(S.courses || {})) {
      const c = S.courses[id]; if (!c || typeof c !== 'object') { delete S.courses[id]; continue; }
      /* 1.4.0 and 1.4.1 filed every finished lesson under one bad key, so the course never moved on. Note it once, so
         K.recoverLost can give back the lesson the learner was on. */
      if (c.done && typeof c.done === 'object' && !c.fix) { if (['false', 'true', 'undefined'].some((k) => c.done[k] > 0)) c.lost = 1; c.fix = 1; }
      for (const m of ['done', 'legend', 'chests', 'part']) {
        if (!c[m] || typeof c[m] !== 'object') c[m] = {};
        for (const k of Object.keys(c[m])) if (m === 'chests' ? !/^u\d+$/.test(k) : !/^\d+:\d+$/.test(k)) delete c[m][k];
      }
    }
    if (!S.badges || typeof S.badges !== 'object' || Array.isArray(S.badges)) S.badges = {};
    S.pins = (Array.isArray(S.pins) ? S.pins : []).filter((id, i, all) => typeof id === 'string' && /^[a-z0-9_:-]{1,40}$/.test(id) && all.indexOf(id) === i).slice(0, 6);
    return S;
  };
  /* the Christmas look: on from 1 December to 5 January unless it is switched off in Settings */
  K.festiveSeason = (d) => { const t = d || new Date(); return t.getMonth() === 11 || (t.getMonth() === 0 && t.getDate() <= 5); };
  K.festive = () => !!K.S && K.S.settings.festive !== false && K.festiveSeason();
  K.load = () => {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
    K.S = tidy(merge(fresh(), saved && saved.v === 1 ? saved : null));
    return K.S;
  };
  /* stamp: this save follows something the learner did, so it counts as the newest copy when two devices disagree.
     quiet: do not ask the cloud layer to sync (it is the one saving). */
  K.save = (stamp, quiet) => {
    if (stamp) K.S.at = K.now();
    try { localStorage.setItem(KEY, JSON.stringify(K.S)); } catch (e) { /* storage full or blocked */ }
    if (!quiet && K.cloud) K.cloud.touch();
  };
  K.freshSave = fresh;
  K.resetAll = () => { const uid = K.S && K.S.cloudUid; K.S = fresh(); K.S.epoch = K.now(); K.S.cloudUid = uid || null; K.save(true); };

  /* ---------- merging two copies of a save (this computer and the cloud) ---------- */
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const isSave = (x) => !!x && typeof x === 'object' && !Array.isArray(x) && x.v === 1 && typeof x.xp === 'number' && !!x.courses && typeof x.courses === 'object';
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
  const maxMap = (x, y) => {
    const out = {};
    for (const src of [x, y]) for (const k of Object.keys(src || {})) out[k] = Math.max(num(out[k]), num(src[k]));
    return out;
  };
  const later = (x, y) => String(x || '') > String(y || '');
  /* Progress is never lost: lessons, XP, streak records, achievements and outfits take the best of both.
     Things that are spent (gems, hearts, freezes) and preferences come from the copy the learner used last.
     remoteFirst: the account's copy leads; used the first time a computer is linked to an account. */
  K.mergeSaves = (local, remote, remoteFirst) => {
    if (!isSave(remote)) return merge(fresh(), isSave(local) ? copy(local) : null);
    if (!isSave(local)) return merge(fresh(), copy(remote));
    const a = merge(fresh(), copy(local)); const b = merge(fresh(), copy(remote));
    /* "Reset all progress" starts a new epoch: the newest reset wins outright, so old progress cannot creep back in. */
    if (num(a.epoch) !== num(b.epoch)) { const w = merge(fresh(), copy(num(a.epoch) > num(b.epoch) ? a : b)); w.cloudUid = a.cloudUid || null; return w; }
    const lead = remoteFirst ? b : (num(b.at) > num(a.at) ? b : a);
    const other = lead === a ? b : a;
    const out = merge(fresh(), copy(lead));
    if (!lead.onboarded && other.onboarded) {
      for (const k of ['name', 'course', 'dailyGoal', 'outfit', 'settings', 'gems', 'hearts', 'heartsAt', 'freezes', 'mistakes']) out[k] = copy(other[k]);
      out.onboarded = true;
    }
    if (!out.name) out.name = other.name;
    if (!out.course) out.course = other.course;
    if (remoteFirst) out.gems = Math.max(num(a.gems), num(b.gems));
    out.xp = Math.max(num(a.xp), num(b.xp));
    out.best = Math.max(num(a.best), num(b.best));
    out.joined = later(a.joined, b.joined) ? b.joined : a.joined;
    out.courses = {};
    for (const id of Object.keys(Object.assign({}, a.courses, b.courses))) {
      const x = a.courses[id] || {}; const y = b.courses[id] || {};
      /* resetting one course starts a new epoch for that course: the newest reset wins for it */
      if (num(x.epoch) !== num(y.epoch)) { out.courses[id] = copy(num(x.epoch) > num(y.epoch) ? x : y); continue; }
      out.courses[id] = { done: maxMap(x.done, y.done), part: maxMap(x.part, y.part), legend: maxMap(x.legend, y.legend), chests: maxMap(x.chests, y.chests), xp: Math.max(num(x.xp), num(y.xp)), placed: x.placed || y.placed ? 1 : 0, epoch: num(x.epoch), fix: x.fix || y.fix ? 1 : 0 };
      if (x.lost || y.lost) out.courses[id].lost = 1;
    }
    out.badges = {};
    for (const src of [b.badges, a.badges]) for (const k of Object.keys(src || {})) if (!out.badges[k] || later(out.badges[k], src[k])) out.badges[k] = src[k];
    /* pinned badges: the copy saved last decides */
    out.pins = ((num(b.at) > num(a.at) ? b.pins : a.pins) || []).slice();
    out.dayXp = maxMap(a.dayXp, b.dayXp);
    out.ach = maxMap(a.ach, b.ach);
    out.stats = maxMap(a.stats, b.stats);
    if (lead.stats) out.stats.run = num(lead.stats.run); /* the run of flawless lessons going on now can end, so it is not a record */
    out.outfits = K.OUTFITS.map((o) => o.id).filter((id) => id === 'none' || (a.outfits || []).includes(id) || (b.outfits || []).includes(id));
    if (!out.outfits.includes(out.outfit)) out.outfit = 'none';
    /* streak: whoever practised most recently; on the same day, the longer one. When the other copy's streak reaches up to
       that one, they are the same streak, half on each device: the days are joined, so a new phone does not start it at 1. */
    const s = a.lastDay === b.lastDay ? (num(a.streak) >= num(b.streak) ? a : b) : (later(a.lastDay, b.lastDay) ? a : b);
    out.streak = num(s.streak); out.lastDay = s.lastDay || null;
    const o = s === a ? b : a; const ahead = s.lastDay && o.lastDay ? K.dayDiff(s.lastDay, o.lastDay) : 0;
    if (ahead > 0 && num(o.streak) > 0 && num(s.streak) >= ahead) out.streak = Math.max(out.streak, num(o.streak) + ahead);
    out.best = Math.max(out.best, out.streak);
    /* league: same week keeps the higher XP; otherwise the copy that has reached the later week */
    const la = a.league; const lb = b.league;
    if (la.week === lb.week) out.league.xp = Math.max(num(la.xp), num(lb.xp));
    else out.league = copy(later(la.week, lb.week) ? la : lb);
    out.league.top3 = Math.max(num(la.top3), num(lb.top3));
    /* quests and the monthly challenge: same day or month keeps the furthest progress */
    const qa = a.quests; const qb = b.quests;
    if (qa.date === qb.date && qa.list.length === qb.list.length) {
      out.quests.list = out.quests.list.map((q, i) => {
        const x = qa.list[i]; const y = qb.list[i];
        if (x.k !== y.k || x.n !== y.n) return q;
        return Object.assign({}, q, { p: Math.max(num(x.p), num(y.p)), claimed: !!(x.claimed || y.claimed) });
      });
    } else out.quests = copy(later(qa.date, qb.date) ? qa : qb);
    if (a.month.id === b.month.id) out.month = { id: a.month.id, done: Math.max(num(a.month.done), num(b.month.done)), claimed: !!(a.month.claimed || b.month.claimed) };
    else out.month = copy(later(a.month.id, b.month.id) ? a.month : b.month);
    out.at = Math.max(num(a.at), num(b.at));
    out.cloudUid = a.cloudUid || null;
    return tidy(out);
  };
  K.exportText = () => JSON.stringify(K.S, null, 2);
  K.importText = (text) => {
    const data = JSON.parse(text);
    if (!data || data.v !== 1 || typeof data.xp !== 'number' || typeof data.courses !== 'object') throw new Error('Not a Kodo save file');
    const uid = K.S && K.S.cloudUid;
    K.S = tidy(merge(fresh(), data)); K.S.cloudUid = uid || null; K.save(true);
  };

  K.cs = (id) => {
    const key = id || K.S.course;
    if (!K.S.courses[key]) K.S.courses[key] = { done: {}, part: {}, legend: {}, chests: {}, xp: 0, placed: 0, epoch: 0 };
    return K.S.courses[key];
  };
  /* Erases one course's lessons, chests and placement. XP, streak, gems, badges and other courses stay. */
  K.resetCourse = (id) => {
    const S = K.S; if (!id) return;
    S.courses[id] = { done: {}, part: {}, legend: {}, chests: {}, xp: 0, placed: 0, epoch: K.now() };
    S.mistakes = S.mistakes.filter((m) => m.cid !== id);
    K.save(true);
  };

  /* ---------- hearts ---------- */
  /* Hearts are unlimited for everyone for now. Turn this off to bring the five-heart limit back
     (a paid tier would then return true from K.unlimitedHearts for its members only). */
  K.FREE_UNLIMITED_HEARTS = true;
  K.unlimitedHearts = () => !!K.FREE_UNLIMITED_HEARTS;
  /* The founder's account never runs out of gems. The Founder badge is granted on the server, so the app cannot give it to itself. */
  K.unlimitedGems = () => !!(K.mySpecial && K.mySpecial().some((b) => b.id === 's:founder'));
  K.canPay = (n) => K.unlimitedGems() || K.S.gems >= n;
  K.gemsText = () => (K.unlimitedGems() ? '&infin;' : K.fmt(K.S.gems));
  K.tickHearts = () => {
    const S = K.S;
    if (K.unlimitedHearts()) { S.hearts = K.MAX_HEARTS; S.heartsAt = K.now(); return; }
    if (S.hearts >= K.MAX_HEARTS) { S.heartsAt = K.now(); return; }
    const n = Math.floor((K.now() - S.heartsAt) / K.HEART_MS);
    if (n > 0) {
      S.hearts = Math.min(K.MAX_HEARTS, S.hearts + n);
      S.heartsAt = S.hearts >= K.MAX_HEARTS ? K.now() : S.heartsAt + n * K.HEART_MS;
    }
  };
  K.nextHeartMs = () => (K.unlimitedHearts() || K.S.hearts >= K.MAX_HEARTS ? 0 : Math.max(0, K.S.heartsAt + K.HEART_MS - K.now()));
  K.loseHeart = () => {
    const S = K.S;
    if (K.unlimitedHearts()) return;
    if (S.hearts >= K.MAX_HEARTS) S.heartsAt = K.now();
    S.hearts = Math.max(0, S.hearts - 1);
  };
  K.gainHeart = (n) => { K.S.hearts = Math.min(K.MAX_HEARTS, K.S.hearts + (n || 1)); };

  /* ---------- streak ---------- */
  K.checkStreak = () => {
    const S = K.S; const today = K.today();
    if (!S.lastDay || S.streak === 0) return;
    const gap = K.dayDiff(today, S.lastDay);
    if (gap <= 1) return;
    const missed = gap - 1;
    if (S.freezes >= missed) {
      S.freezes -= missed; S.frozeNote = missed; S.stats.frozen = (S.stats.frozen || 0) + missed; S.lastDay = K.addDays(today, -1);
    } else { S.streak = 0; S.freezes = 0; }
  };
  K.streakDoneToday = () => K.S.lastDay === K.today() && K.S.streak > 0;
  K.bumpStreak = () => {
    const S = K.S; const today = K.today();
    if (S.lastDay === today && S.streak > 0) return false;
    K.checkStreak(); /* the app may have been left open over a missed day */
    if (S.lastDay && K.dayDiff(today, S.lastDay) >= 7) S.stats.comebacks = (S.stats.comebacks || 0) + 1;
    S.streak += 1; S.lastDay = today; S.best = Math.max(S.best, S.streak);
    return true;
  };

  /* ---------- xp ---------- */
  K.boostOn = () => K.S.boostUntil > K.now();
  K.addXp = (n, courseId) => {
    const S = K.S; const today = K.today();
    S.xp += n; K.cs(courseId).xp += n;
    const before = S.dayXp[today] || 0;
    S.dayXp[today] = before + n;
    if (before < S.dailyGoal && before + n >= S.dailyGoal) S.stats.goalDays = (S.stats.goalDays || 0) + 1;
    S.stats.bestDay = Math.max(S.stats.bestDay || 0, before + n);
    K.ensureLeague(); S.league.xp += n;
    K.questEvent('xp', n);
    const keys = Object.keys(S.dayXp).sort();
    while (keys.length > 60) delete S.dayXp[keys.shift()];
  };
  K.todayXp = () => K.S.dayXp[K.today()] || 0;
  K.level = () => Math.floor(Math.sqrt(K.S.xp / 30)) + 1;

  /* ---------- quests ---------- */
  const QUEST_POOL = [
    { k: 'xp', n: [30, 50, 80], t: (n) => 'Earn ' + n + ' XP', icon: 'bolt' },
    { k: 'lessons', n: [2, 3, 4], t: (n) => 'Complete ' + n + ' lessons', icon: 'book' },
    { k: 'perfect', n: [1, 2], t: (n) => 'Finish ' + n + ' lesson' + (n > 1 ? 's' : '') + ' with no mistakes', icon: 'star' },
    { k: 'combo', n: [5, 8, 10], t: (n) => 'Get ' + n + ' answers right in a row', icon: 'flame' },
    { k: 'time', n: [5, 10], t: (n) => 'Learn for ' + n + ' minutes', icon: 'clock' },
    { k: 'correct', n: [15, 25, 40], t: (n) => 'Answer ' + n + ' exercises correctly', icon: 'check' }
  ];
  K.questText = (q) => { const d = QUEST_POOL.find((p) => p.k === q.k); return d ? d.t(q.n) : q.k; };
  K.questIcon = (q) => { const d = QUEST_POOL.find((p) => p.k === q.k); return d ? d.icon : 'target'; };
  K.ensureQuests = () => {
    const S = K.S; const today = K.today();
    if (S.month.id !== K.monthId()) S.month = { id: K.monthId(), done: 0, claimed: false };
    if (S.quests.date === today) return;
    const rnd = K.rng('quests:' + today + ':' + S.joined);
    const picks = K.shuffle(QUEST_POOL, rnd).slice(0, 3);
    S.quests = {
      date: today,
      list: picks.map((p) => {
        const i = Math.floor(rnd() * p.n.length);
        return { k: p.k, n: p.n[i], p: 0, claimed: false, gems: 10 + i * 5 + (p.k === 'perfect' ? 5 : 0) };
      })
    };
  };
  K.questEvent = (kind, amount) => {
    K.ensureQuests();
    for (const q of K.S.quests.list) {
      if (q.k !== kind || q.p >= q.n) continue;
      q.p = Math.min(q.n, kind === 'combo' ? Math.max(q.p, amount) : q.p + amount);
    }
  };
  K.claimQuest = (i) => {
    const q = K.S.quests.list[i];
    if (!q || q.claimed || q.p < q.n) return 0;
    q.claimed = true; K.S.gems += q.gems; K.S.stats.quests += 1; K.S.month.done += 1;
    if (K.S.quests.list.every((x) => x.claimed)) K.S.stats.sweeps = (K.S.stats.sweeps || 0) + 1;
    return q.gems;
  };
  K.MONTH_TARGET = 30;

  /* ---------- league: real rivals when signed in, simulated ones fill the remaining places ---------- */
  K.rivals = null;
  const BOT_NAMES = ['Ada', 'Linus', 'Grace', 'Dennis', 'Margaret', 'Alan', 'Barbara', 'Guido', 'Bjarne', 'Radia', 'Ken', 'Hedy',
    'Tim', 'Joan', 'Anders', 'Katherine', 'Yukihiro', 'Frances', 'Brendan', 'Sophie', 'Rasmus', 'Jean', 'Niklaus', 'Evelyn',
    'Edsger', 'Karen', 'Larry', 'Shafi', 'Rob', 'Lynn'];
  const board = (L, myName, frac) => {
    const rnd = K.rng('league:' + L.week + ':' + L.seed);
    const names = K.shuffle(BOT_NAMES, rnd).slice(0, 14);
    const rows = names.map((name) => {
      const target = (50 + rnd() * 420) * (1 + L.tier * 0.3);
      const curve = 0.7 + rnd() * 0.8;
      return { name: name, xp: Math.floor(target * Math.pow(frac, curve)), me: false };
    });
    const real = K.rivals && K.rivals.week === L.week && K.rivals.tier === L.tier ? K.rivals.rows.slice(0, 14) : [];
    rows.splice(14 - real.length);
    real.forEach((r) => rows.push({ name: r.name, xp: r.xp, me: false, real: true, outfit: r.outfit }));
    rows.push({ name: myName || 'You', xp: L.xp, me: true });
    rows.sort((a, b) => b.xp - a.xp || (a.me ? -1 : 1));
    return rows;
  };
  K.weekFrac = () => {
    const start = K.parseDay(K.weekStart()).getTime();
    return K.clamp((K.now() - start) / (7 * 86400000), 0, 1);
  };
  K.leagueBoard = () => { K.ensureLeague(); return board(K.S.league, K.S.name, K.weekFrac()); };
  K.leagueEndsMs = () => K.parseDay(K.weekStart()).getTime() + 7 * 86400000 - K.now();
  K.PROMOTE = 5; K.DEMOTE = 3;
  K.ensureLeague = () => {
    const S = K.S; const L = S.league; const week = K.weekStart();
    if (L.week === week) return;
    if (L.week && L.xp > 0) {
      const rows = board(L, S.name, 1);
      const rank = rows.findIndex((r) => r.me) + 1;
      let move = 0;
      if (rank <= K.PROMOTE && L.tier < K.TIERS.length - 1) move = 1;
      else if (rank > rows.length - K.DEMOTE && L.tier > 0) move = -1;
      if (rank <= 3) L.top3 += 1;
      if (rank === 1) S.stats.wins = (S.stats.wins || 0) + 1;
      if (move === 1) S.stats.promos = (S.stats.promos || 0) + 1;
      S.stats.topTier = Math.max(S.stats.topTier || 0, L.tier + move);
      const reward = rank === 1 ? 150 : rank === 2 ? 100 : rank === 3 ? 60 : move === 1 ? 30 : 0;
      S.gems += reward;
      L.last = { rank: rank, from: L.tier, move: move, gems: reward, seen: false };
      L.tier += move;
    } else if (L.week && L.tier > 0) {
      L.last = { rank: 15, from: L.tier, move: -1, gems: 0, seen: false };
      L.tier -= 1;
    }
    L.week = week; L.xp = 0; L.seed = Math.floor(Math.random() * 1e9);
  };

  /* ---------- achievements ---------- */
  /* ---------- achievements: counters with levels ---------- */
  const st = (S, k) => (S.stats && S.stats[k]) || 0;
  const overCourses = (fn) => (S) => { let n = 0; for (const id of Object.keys(S.courses)) if (K.courses[id]) n += fn(id); return n; };
  const s = (n) => (n > 1 ? 's' : '');
  K.ACH = [
    { id: 'streak', name: 'Wildfire', icon: 'flame', tiers: [3, 7, 14, 30, 60, 100, 200, 365], d: (n) => 'Reach a ' + n + '-day streak', v: (S) => S.best },
    { id: 'xp', name: 'Sage', icon: 'bolt', tiers: [100, 500, 1000, 2500, 5000, 10000, 25000, 50000], d: (n) => 'Earn ' + K.fmt(n) + ' XP', v: (S) => S.xp },
    { id: 'lessons', name: 'Scholar', icon: 'book', tiers: [1, 10, 25, 50, 100, 250, 500, 1000], d: (n) => 'Complete ' + n + ' session' + s(n), v: (S) => S.stats.lessons },
    { id: 'perfect', name: 'Sharpshooter', icon: 'target', tiers: [1, 5, 20, 50, 100, 250], d: (n) => 'Finish ' + n + ' session' + s(n) + ' with no mistakes', v: (S) => S.stats.perfect },
    { id: 'run', name: 'On a Roll', icon: 'target', tiers: [2, 3, 5, 10, 20], d: (n) => 'Finish ' + n + ' sessions in a row with no mistakes', v: (S) => st(S, 'bestRun') },
    { id: 'combo', name: 'Unstoppable', icon: 'star', tiers: [5, 10, 15, 25, 40], d: (n) => 'Answer ' + n + ' in a row correctly', v: (S) => S.stats.bestCombo },
    { id: 'correct', name: 'Right Answer', icon: 'check', tiers: [50, 250, 1000, 2500, 5000, 10000], d: (n) => 'Answer ' + K.fmt(n) + ' exercises correctly', v: (S) => S.stats.correct },
    { id: 'cards', name: 'Bookworm', icon: 'book', tiers: [10, 50, 150, 400, 1000], d: (n) => 'Read ' + K.fmt(n) + ' teaching cards', v: (S) => st(S, 'cards') },
    { id: 'time', name: 'Time Served', icon: 'clock', tiers: [1, 5, 10, 25, 50, 100], d: (n) => 'Spend ' + n + ' hour' + s(n) + ' learning', v: (S) => Math.floor(S.stats.ms / 3600000) },
    { id: 'units', name: 'Unit Collector', icon: 'map', tiers: [1, 5, 10, 20, 40, 80, 160], d: (n) => 'Finish ' + n + ' unit' + s(n), v: overCourses((id) => K.unitsDone(id)) },
    { id: 'sections', name: 'Cartographer', icon: 'map', tiers: [1, 2, 4, 8, 16, 32], d: (n) => 'Finish ' + n + ' section' + s(n), v: overCourses((id) => K.sectionsDone(id)) },
    { id: 'courses', name: 'Graduate', icon: 'trophy', tiers: [1, 2, 4, 8, 16], d: (n) => 'Finish ' + n + ' whole course' + s(n), v: overCourses((id) => (K.courseDone(id) ? 1 : 0)) },
    { id: 'polyglot', name: 'Polyglot', icon: 'swap', tiers: [2, 3, 5, 8, 12, 16], d: (n) => 'Earn XP in ' + n + ' languages', v: (S) => Object.keys(S.courses).filter((c) => S.courses[c].xp > 0).length },
    { id: 'reviews', name: 'Reviewer', icon: 'check', tiers: [1, 5, 20, 50, 100], d: (n) => 'Pass ' + n + ' unit review' + s(n), v: (S) => st(S, 'reviews') },
    { id: 'legend', name: 'Legend', icon: 'crown', tiers: [1, 5, 15, 40, 100], d: (n) => 'Make ' + n + ' lesson' + s(n) + ' legendary', v: (S) => S.stats.legend },
    { id: 'practice', name: 'Gym Regular', icon: 'dumbbell', tiers: [1, 10, 30, 75, 150], d: (n) => 'Finish ' + n + ' practice session' + s(n), v: (S) => st(S, 'practice') },
    { id: 'fixed', name: 'Bug Squasher', icon: 'target', tiers: [5, 25, 75, 200], d: (n) => 'Put right ' + n + ' exercises you got wrong', v: (S) => st(S, 'fixed') },
    { id: 'speed', name: 'Quick Fingers', icon: 'clock', tiers: [5, 8, 12, 15], d: (n) => 'Get ' + n + ' right in one speed round', v: (S) => st(S, 'speedBest') },
    { id: 'fast', name: 'Sprinter', icon: 'bolt', tiers: [1, 5, 20, 50], d: (n) => 'Finish ' + n + ' lesson' + s(n) + ' in under three minutes', v: (S) => st(S, 'fast') },
    { id: 'bigday', name: 'Big Day', icon: 'bolt', tiers: [50, 100, 200, 400], d: (n) => 'Earn ' + n + ' XP in one day', v: (S) => st(S, 'bestDay') },
    { id: 'daylessons', name: 'Marathon', icon: 'book', tiers: [3, 5, 10, 20], d: (n) => 'Finish ' + n + ' sessions in one day', v: (S) => st(S, 'bestDayN') },
    { id: 'goal', name: 'Goal Getter', icon: 'target', tiers: [1, 7, 30, 100, 365], d: (n) => 'Reach your daily goal on ' + n + ' day' + s(n), v: (S) => st(S, 'goalDays') },
    { id: 'night', name: 'Night Owl', icon: 'clock', tiers: [1, 10, 30], d: (n) => 'Finish ' + n + ' session' + s(n) + ' after ten at night', v: (S) => st(S, 'night') },
    { id: 'early', name: 'Early Bird', icon: 'clock', tiers: [1, 10, 30], d: (n) => 'Finish ' + n + ' session' + s(n) + ' before eight in the morning', v: (S) => st(S, 'early') },
    { id: 'weekend', name: 'Weekender', icon: 'flame', tiers: [2, 10, 30, 100], d: (n) => 'Finish ' + n + ' sessions at the weekend', v: (S) => st(S, 'weekend') },
    { id: 'league', name: 'Podium', icon: 'trophy', tiers: [1, 3, 10, 25], d: (n) => 'Finish top 3 in a league ' + n + ' time' + s(n), v: (S) => S.league.top3 },
    { id: 'wins', name: 'Champion', icon: 'trophy', tiers: [1, 3, 10], d: (n) => 'Win a league ' + n + ' time' + s(n), v: (S) => st(S, 'wins') },
    { id: 'promos', name: 'Climber', icon: 'shield', tiers: [1, 3, 6, 9], d: (n) => 'Move up a league ' + n + ' time' + s(n), v: (S) => st(S, 'promos') },
    { id: 'quests', name: 'Quest Hero', icon: 'shield', tiers: [3, 10, 30, 100, 300], d: (n) => 'Complete ' + n + ' daily quests', v: (S) => S.stats.quests },
    { id: 'chests', name: 'Treasure Hunter', icon: 'chest', tiers: [1, 5, 15, 40, 100], d: (n) => 'Open ' + n + ' unit chest' + s(n), v: (S) => S.stats.chests },
    { id: 'spent', name: 'Big Spender', icon: 'gem', tiers: [200, 1000, 3000, 10000], d: (n) => 'Spend ' + K.fmt(n) + ' gems', v: (S) => S.stats.spent },
    { id: 'wardrobe', name: 'Wardrobe', icon: 'shop', tiers: [1, 3, 5], d: (n) => 'Own ' + n + ' outfit' + s(n) + ' for Kodo', v: (S) => Math.max(0, (S.outfits || []).length - 1) },
    { id: 'friends', name: 'Good Company', icon: 'users', tiers: [1, 3, 5, 10, 20], d: (n) => 'Have ' + n + ' friend' + s(n), v: (S) => st(S, 'friends') },
    { id: 'gifts', name: 'Generous', icon: 'gift', tiers: [1, 5, 20, 50], d: (n) => 'Send ' + n + ' gift' + s(n), v: (S) => st(S, 'gifts') },
    { id: 'fstreak', name: 'Better Together', icon: 'flame', tiers: [3, 7, 30, 100], d: (n) => 'Reach a ' + n + '-day streak with a friend', v: (S) => st(S, 'fstreak') },
    { id: 'badges', name: 'Collector', icon: 'star', tiers: [5, 15, 30, 60, 100], d: (n) => 'Earn ' + n + ' badges', v: (S) => Object.keys(S.badges || {}).length }
  ];
  K.achLevel = (a) => { const v = a.v(K.S); let lv = 0; while (lv < a.tiers.length && v >= a.tiers[lv]) lv++; return lv; };
  K.checkAch = () => {
    const fresh2 = [];
    K.checkBadges();
    for (const a of K.ACH) {
      const lv = K.achLevel(a); const had = K.S.ach[a.id] || 0;
      if (lv > had) { K.S.ach[a.id] = lv; K.S.gems += 20 * (lv - had); fresh2.push({ a: a, lv: lv }); }
    }
    return fresh2;
  };

  /* ---------- badges: one-off marks shown on the profile ---------- */
  const anyCourse = (fn) => (S) => Object.keys(S.courses).some((id) => K.courses[id] && fn(id));
  const started = (S) => Object.keys(S.courses).filter((id) => K.courses[id] && Object.keys(S.courses[id].done).length).length;
  const B = (id, name, d, icon, t, group) => ({ id: id, name: name, d: d, icon: icon, t: t, group: group || 'Milestones' });
  K.BADGES = [
    B('first', 'First Control', 'Finish your first lesson', 'check', (S) => S.stats.lessons >= 1),
    B('flawless', 'Clean Run', 'Finish a lesson with no mistakes', 'target', (S) => S.stats.perfect >= 1),
    B('unit', 'Unit One', 'Finish a whole unit', 'map', anyCourse((id) => K.unitsDone(id) >= 1)),
    B('section', 'Section Done', 'Finish a whole section', 'map', anyCourse((id) => K.sectionsDone(id) >= 1)),
    B('halfway', 'Halfway', 'Reach the middle of a course', 'map', anyCourse((id) => K.courseProgress(id) >= 0.5)),
    B('graduate', 'Finish Line', 'Finish a whole course', 'trophy', anyCourse((id) => K.courseDone(id))),
    B('placed', 'Head Start', 'Pass a placement check', 'arrow', (S) => st(S, 'placed') >= 1),
    B('placedtop', 'Old Hand', 'Place into section 4 or later', 'arrow', (S) => st(S, 'placed') >= 3),
    B('review', 'Looked Back', 'Pass a unit review', 'check', (S) => st(S, 'reviews') >= 1),
    B('legend', 'Gold Control', 'Make a lesson legendary', 'crown', (S) => S.stats.legend >= 1),
    B('chest', 'Lid Lifter', 'Open a unit chest', 'chest', (S) => S.stats.chests >= 1),
    B('level5', 'Level 5', 'Reach level 5', 'star', (S) => S.xp >= 480),
    B('level10', 'Level 10', 'Reach level 10', 'star', (S) => S.xp >= 2430),
    B('level20', 'Level 20', 'Reach level 20', 'star', (S) => S.xp >= 10830),
    B('xp1k', 'Four Figures', 'Earn 1,000 XP', 'bolt', (S) => S.xp >= 1000),
    B('xp10k', 'Five Figures', 'Earn 10,000 XP', 'bolt', (S) => S.xp >= 10000),

    B('streak3', 'Three in a Row', 'Reach a 3-day streak', 'flame', (S) => S.best >= 3, 'Habits'),
    B('streak7', 'Full Week', 'Reach a 7-day streak', 'flame', (S) => S.best >= 7, 'Habits'),
    B('streak30', 'Full Month', 'Reach a 30-day streak', 'flame', (S) => S.best >= 30, 'Habits'),
    B('streak100', 'Hundred Days', 'Reach a 100-day streak', 'flame', (S) => S.best >= 100, 'Habits'),
    B('streak365', 'Full Year', 'Reach a 365-day streak', 'flame', (S) => S.best >= 365, 'Habits'),
    B('goal', 'Goal Met', 'Reach your daily goal', 'target', (S) => st(S, 'goalDays') >= 1, 'Habits'),
    B('goal7', 'Seven Goals', 'Reach your daily goal on 7 days', 'target', (S) => st(S, 'goalDays') >= 7, 'Habits'),
    B('night', 'Night Course', 'Finish a session after ten at night', 'clock', (S) => st(S, 'night') >= 1, 'Habits'),
    B('early', 'Dawn Start', 'Finish a session before eight in the morning', 'clock', (S) => st(S, 'early') >= 1, 'Habits'),
    B('weekend', 'Weekend Leg', 'Finish a session on a Saturday or Sunday', 'flame', (S) => st(S, 'weekend') >= 1, 'Habits'),
    B('day3', 'Three a Day', 'Finish 3 sessions in one day', 'book', (S) => st(S, 'bestDayN') >= 3, 'Habits'),
    B('day10', 'Ten a Day', 'Finish 10 sessions in one day', 'book', (S) => st(S, 'bestDayN') >= 10, 'Habits'),
    B('day100', 'Century Day', 'Earn 100 XP in one day', 'bolt', (S) => st(S, 'bestDay') >= 100, 'Habits'),
    B('comeback', 'Back on the Map', 'Come back after a week or more away', 'arrow', (S) => st(S, 'comebacks') >= 1, 'Habits'),
    B('freeze', 'Kept Warm', 'Have a streak freeze save your streak', 'snow', (S) => st(S, 'frozen') >= 1, 'Habits'),
    B('hour', 'First Hour', 'Spend an hour learning', 'clock', (S) => S.stats.ms >= 3600000, 'Habits'),
    B('hours10', 'Ten Hours', 'Spend ten hours learning', 'clock', (S) => S.stats.ms >= 36000000, 'Habits'),

    B('combo10', 'Ten Straight', 'Answer 10 in a row correctly', 'star', (S) => S.stats.bestCombo >= 10, 'Skill'),
    B('combo25', 'Twenty-Five Straight', 'Answer 25 in a row correctly', 'star', (S) => S.stats.bestCombo >= 25, 'Skill'),
    B('run3', 'Hat Trick', 'Finish 3 sessions in a row with no mistakes', 'target', (S) => st(S, 'bestRun') >= 3, 'Skill'),
    B('run10', 'Spotless', 'Finish 10 sessions in a row with no mistakes', 'target', (S) => st(S, 'bestRun') >= 10, 'Skill'),
    B('fast', 'Quick Leg', 'Finish a lesson in under three minutes', 'bolt', (S) => st(S, 'fast') >= 1, 'Skill'),
    B('speed10', 'Stopwatch', 'Get 10 right in one speed round', 'clock', (S) => st(S, 'speedBest') >= 10, 'Skill'),
    B('fixed', 'Second Try', 'Put right an exercise you got wrong', 'check', (S) => st(S, 'fixed') >= 1, 'Skill'),
    B('practice', 'Warm Up', 'Finish a practice session', 'dumbbell', (S) => st(S, 'practice') >= 1, 'Skill'),
    B('right1k', 'Thousand Right', 'Answer 1,000 exercises correctly', 'check', (S) => S.stats.correct >= 1000, 'Skill'),
    B('legend5', 'Gold Rush', 'Make 5 lessons legendary', 'crown', (S) => S.stats.legend >= 5, 'Skill'),
    B('accuracy', 'Steady Hand', 'Hold 90% accuracy over 200 answers', 'target', (S) => S.stats.correct + S.stats.wrong >= 200 && S.stats.correct / (S.stats.correct + S.stats.wrong) >= 0.9, 'Skill'),

    B('two', 'Second Language', 'Start a second language', 'swap', (S) => started(S) >= 2, 'Explorer'),
    B('three', 'Third Language', 'Start a third language', 'swap', (S) => started(S) >= 3, 'Explorer'),
    B('five', 'Five Languages', 'Start five languages', 'swap', (S) => started(S) >= 5, 'Explorer'),
    B('all', 'Every Language', 'Start every language Kodo teaches', 'swap', (S) => started(S) >= K.order.length, 'Explorer'),
    B('quest', 'Quest Taken', 'Complete a daily quest', 'shield', (S) => S.stats.quests >= 1, 'Explorer'),
    B('quests3', 'Clean Sweep', 'Complete all three quests in one day', 'shield', (S) => st(S, 'sweeps') >= 1, 'Explorer'),
    B('month', 'Monthly Challenge', 'Complete a monthly challenge', 'trophy', (S) => st(S, 'months') >= 1, 'Explorer'),
    B('outfit', 'Dressed Up', 'Buy Kodo an outfit', 'shop', (S) => (S.outfits || []).length >= 2, 'Explorer'),
    B('outfits', 'Full Wardrobe', 'Own every outfit', 'shop', (S) => (S.outfits || []).length >= K.OUTFITS.length, 'Explorer'),
    B('boost', 'Double Time', 'Use a double XP boost', 'bolt', (S) => st(S, 'boosts') >= 1, 'Explorer'),
    B('saver', 'Saver', 'Hold 1,000 gems at once', 'gem', (S) => S.gems >= 1000, 'Explorer'),

    B('promo', 'Moved Up', 'Move up a league', 'shield', (S) => st(S, 'promos') >= 1, 'Leagues and friends'),
    B('podium', 'Podium', 'Finish in the top 3 of a league', 'trophy', (S) => S.league.top3 >= 1, 'Leagues and friends'),
    B('winner', 'League Winner', 'Finish first in a league', 'trophy', (S) => st(S, 'wins') >= 1, 'Leagues and friends'),
    B('tier5', 'Gigabyte', 'Reach the Gigabyte league', 'shield', (S) => Math.max(S.league.tier, st(S, 'topTier')) >= 4, 'Leagues and friends'),
    B('tier10', 'Yottabyte', 'Reach the top league', 'shield', (S) => Math.max(S.league.tier, st(S, 'topTier')) >= 9, 'Leagues and friends'),
    B('profile', 'On the Map', 'Create your profile', 'user', (S) => st(S, 'profile') >= 1, 'Leagues and friends'),
    B('friend', 'First Friend', 'Add a friend', 'users', (S) => st(S, 'friends') >= 1, 'Leagues and friends'),
    B('friends5', 'Team of Five', 'Have five friends', 'users', (S) => st(S, 'friends') >= 5, 'Leagues and friends'),
    B('gift', 'Gift Sent', 'Send a friend a gift', 'gift', (S) => st(S, 'gifts') >= 1, 'Leagues and friends'),
    B('giftin', 'Gift Received', 'Get a gift from a friend', 'gift', (S) => st(S, 'giftsIn') >= 1, 'Leagues and friends'),
    B('fstreak7', 'Week Together', 'Reach a 7-day streak with a friend', 'flame', (S) => st(S, 'fstreak') >= 7, 'Leagues and friends')
  ];
  /* more for every language: started, one for each section but the last, and the whole course */
  K.courseBadges = (id) => {
    const c = K.courses[id]; if (!c) return [];
    const list = [{ id: id + '-start', name: c.name + ' Starter', d: 'Finish a ' + c.name + ' lesson', cid: id, mark: '1', t: (S) => !!S.courses[id] && K.lessonsDone(id) >= 1, group: 'Languages' }];
    c.sections.forEach((sec, si) => {
      const last = si === c.sections.length - 1;
      list.push({ id: id + (last ? '-done' : '-s' + (si + 1)), name: last ? c.name + ' Graduate' : c.name + ': ' + sec.t, d: last ? 'Finish the whole ' + c.name + ' course' : 'Finish section ' + (si + 1) + ' of ' + c.name, cid: id, mark: last ? 'star' : String(si + 2), t: (S) => !!S.courses[id] && (last ? K.courseDone(id) : K.sectionDone(id, si)), group: 'Languages' });
    });
    return list;
  };
  K.allBadges = () => { let all = K.BADGES.slice(); K.order.forEach((id) => { all = all.concat(K.courseBadges(id)); }); return all; };
  /* ---------- how good a badge is, 1 (plain) to 5 (the hardest); it decides how the badge is drawn ---------- */
  K.TIER = {
    first: 1, unit: 2, section: 3, halfway: 4, graduate: 5, flawless: 1, run3: 3, run10: 5, placed: 2, placedtop: 4, review: 1, legend: 3, legend5: 4, chest: 1,
    level5: 2, level10: 3, level20: 5, xp1k: 2, xp10k: 4,
    streak3: 1, streak7: 2, streak30: 3, streak100: 4, streak365: 5, goal: 1, goal7: 2, night: 1, early: 1, weekend: 1, day3: 2, day10: 4, day100: 2,
    comeback: 2, freeze: 2, hour: 2, hours10: 3,
    combo10: 2, combo25: 3, fast: 2, speed10: 3, fixed: 1, practice: 1, right1k: 4, accuracy: 3,
    two: 1, three: 2, five: 3, all: 5, quest: 1, quests3: 3, month: 3, outfit: 1, outfits: 4, boost: 1, saver: 3,
    promo: 2, podium: 3, winner: 4, tier5: 4, tier10: 5, profile: 1, friend: 1, friends5: 2, gift: 1, giftin: 1, fstreak7: 3
  };
  /* badges that are one badge with levels: each list runs from the first level to the last */
  const LADDERS = [
    ['first', 'unit', 'section', 'halfway', 'graduate'], ['flawless', 'run3', 'run10'], ['placed', 'placedtop'], ['legend', 'legend5'],
    ['level5', 'level10', 'level20'], ['xp1k', 'xp10k'], ['streak3', 'streak7', 'streak30', 'streak100', 'streak365'], ['goal', 'goal7'],
    ['day3', 'day10'], ['hour', 'hours10'], ['combo10', 'combo25'], ['two', 'three', 'five', 'all'], ['quest', 'quests3'], ['outfit', 'outfits'],
    ['promo', 'podium', 'winner'], ['tier5', 'tier10'], ['friend', 'friends5']
  ];
  /* the levels a badge belongs to, or null for a badge that stands alone; each language's five badges are one ladder */
  K.ladderOf = (id) => {
    if (!K._lad) { K._lad = {}; LADDERS.concat(K.order.map((cid) => K.courseBadges(cid).map((b) => b.id))).forEach((l) => { l.forEach((x) => { K._lad[x] = l; }); }); }
    return K._lad[id] || null;
  };
  K.tierOf = (b) => { if (b.special) return 6; if (b.cid) { const l = K.ladderOf(b.id); return l && l.length > 1 ? 1 + Math.round(l.indexOf(b.id) * 4 / (l.length - 1)) : 1; } return K.TIER[b.id] || 1; };
  /* the highest level earned in a badge's ladder; the badge itself when it stands alone or nothing is earned */
  K.ladderTop = (id) => { const l = K.ladderOf(id); if (!l) return id; for (let i = l.length - 1; i >= 0; i--) if (K.S.badges[l[i]]) return l[i]; return id; };
  /* the badge wall: one entry per badge, a ladder shown once at the level reached (or its first level, locked) */
  K.badgeWall = () => {
    const S = K.S; const seen = {}; const out = [];
    K.allBadges().forEach((b) => {
      const l = K.ladderOf(b.id);
      if (!l) { out.push({ b: b, earned: !!S.badges[b.id] }); return; }
      if (seen[l[0]]) return; seen[l[0]] = 1;
      const top = K.badgeById(K.ladderTop(l[0])) || b;
      out.push({ b: top, earned: !!S.badges[top.id] });
    });
    return out;
  };

  /* records newly earned badges and returns them */
  K.checkBadges = () => {
    const S = K.S; if (!S.badges || typeof S.badges !== 'object') S.badges = {};
    const got = [];
    /* courses grew from 4 sections to 12: a badge for a whole course or half of one, earned on the shorter course, is
       put right. The old graduate badge becomes the section 4 badge it really was, keeping its date. */
    const held = (id, test) => { let ok = true; try { ok = !!test(); } catch (e) { ok = true; } return !!S.badges[id] && !ok; };
    Object.keys(K.courses).forEach((id) => {
      if (K.courses[id].sections.length <= 4 || !held(id + '-done', () => K.courseDone(id))) return;
      if (!S.badges[id + '-s4']) S.badges[id + '-s4'] = S.badges[id + '-done'];
      delete S.badges[id + '-done'];
    });
    K.BADGES.forEach((b) => { if ((b.id === 'graduate' || b.id === 'halfway') && held(b.id, () => b.t(S))) delete S.badges[b.id]; });
    for (const b of K.allBadges()) {
      if (S.badges[b.id]) continue;
      let ok = false; try { ok = !!b.t(S); } catch (e) { ok = false; }
      if (ok) { S.badges[b.id] = K.today(); got.push(b); }
    }
    return got;
  };
  K.badgeCount = () => Object.keys(K.S.badges || {}).length;

  /* ---------- special badges: handed out by the owner of Kodo on the server, never earned in the app ---------- */
  const SP = (id, name, d, icon) => ({ id: 's:' + id, name: name, d: d, icon: icon, group: 'Special', special: true });
  K.SPECIAL = [
    SP('founder', 'Founder', 'Created Kodo', 'crown'),
    SP('setter', 'Course Setter', 'Sets the courses everyone else runs', 'map'),
    SP('one', 'Learner No. 1', 'The first account on Kodo', 'star'),
    SP('keeper', 'Fox Keeper', 'Looks after Kodo the fox', 'heart'),
    SP('shipit', 'Ship It', 'Pressed the button that put Kodo online', 'bolt'),
    SP('team', 'Kodo Team', 'Works on Kodo', 'shield'),
    SP('tester', 'Early Tester', 'Tried Kodo before it was finished', 'target'),
    SP('champion', 'Champion', 'Picked out by the founder', 'trophy'),
    SP('cofounder', 'Co-Founder', 'Runs Kodo alongside the founder', 'regal'),
    SP('mastermind', 'Mastermind', 'Always has the next big idea', 'bulb'),
    SP('mvp', 'MVP', 'Most valuable player on the Kodo team', 'medal'),
    SP('dayone', 'Day One', 'On board since the early days', 'rocket'),
    SP('wildcard', 'Wild Card', 'Expect the unexpected', 'dice')
  ];
  /* any badge by id, special ones included; null for an id this version does not know */
  K.badgeById = (id) => { if (!K._bidx) { K._bidx = {}; K.allBadges().concat(K.SPECIAL).forEach((b) => { K._bidx[b.id] = b; }); } return K._bidx[id] || null; };
  /* the special badges this learner holds, as the server last reported them */
  K.mySpecial = () => { const p = K.cloud && K.cloud.social && K.cloud.social.profile; return (p && p.special ? p.special : []).map((id) => K.badgeById('s:' + id)).filter(Boolean); };
  K.MAX_PINS = 6;
  /* badges this learner may pin: the ones earned, and any special ones held */
  K.pinnable = () => K.mySpecial().concat(K.badgeWall().filter((x) => x.earned).map((x) => x.b));
  /* a pinned badge that has levels follows the level reached */
  K.myPins = () => { const ok = K.pinnable().map((b) => b.id); return (K.S.pins || []).map(K.ladderTop).filter((id, i, all) => ok.includes(id) && all.indexOf(id) === i).slice(0, K.MAX_PINS); };
  K.togglePin = (id) => {
    id = K.ladderTop(id);
    const S = K.S; const pins = K.myPins(); const i = pins.indexOf(id);
    if (i >= 0) pins.splice(i, 1); else { if (pins.length >= K.MAX_PINS || !K.pinnable().some((b) => b.id === id)) return false; pins.push(id); }
    S.pins = pins; return true;
  };
  K.levelOf = (xp) => Math.floor(Math.sqrt(Math.max(0, Number(xp) || 0) / 30)) + 1;

  /* ---------- what a finished session adds to the counters ---------- */
  K.track = (o) => {
    const S = K.S; const t = S.stats; const inc = (k, n) => { t[k] = (t[k] || 0) + (n === undefined ? 1 : n); };
    const d = new Date(K.now()); const h = d.getHours(); const wd = d.getDay();
    if (o.cards) inc('cards', o.cards);
    if (h >= 22 || h < 4) inc('night'); else if (h < 8) inc('early');
    if (wd === 0 || wd === 6) inc('weekend');
    if (o.mode === 'lesson' && o.review) inc('reviews');
    if (o.mode === 'lesson' && !o.review && o.first && o.ms < 180000) inc('fast');
    if (o.mode === 'practice' || o.mode === 'mistakes' || o.mode === 'speed') inc('practice');
    if (o.mode === 'speed') t.speedBest = Math.max(t.speedBest || 0, o.correct || 0);
    if (o.answered > 0) { t.run = o.perfect ? (t.run || 0) + 1 : 0; t.bestRun = Math.max(t.bestRun || 0, t.run); }
    if (!S.dayN || S.dayN.d !== K.today()) S.dayN = { d: K.today(), n: 0 };
    S.dayN.n += 1; t.bestDayN = Math.max(t.bestDayN || 0, S.dayN.n);
  };

  /* ---------- shop ---------- */
  K.buy = (what) => {
    const S = K.S;
    const pay = (n) => { if (!K.canPay(n)) return false; if (!K.unlimitedGems()) S.gems -= n; S.stats.spent += n; return true; };
    if (what === 'refill') { if (K.unlimitedHearts()) return 'Hearts are unlimited'; if (S.hearts >= K.MAX_HEARTS) return 'Hearts are already full'; if (!pay(K.PRICES.refill)) return 'Not enough gems'; S.hearts = K.MAX_HEARTS; return ''; }
    if (what === 'freeze') { if (S.freezes >= 2) return 'You can hold 2 freezes at most'; if (!pay(K.PRICES.freeze)) return 'Not enough gems'; S.freezes += 1; return ''; }
    if (what === 'boost') { if (K.boostOn()) return 'A boost is already running'; if (!pay(K.PRICES.boost)) return 'Not enough gems'; S.stats.boosts = (S.stats.boosts || 0) + 1; S.boostUntil = K.now() + 15 * 60000; return ''; }
    const o = K.OUTFITS.find((x) => x.id === what);
    if (o) {
      if (!S.outfits.includes(o.id)) { if (!pay(o.price)) return 'Not enough gems'; S.outfits.push(o.id); }
      S.outfit = o.id; return '';
    }
    return 'Unknown item';
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

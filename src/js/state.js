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
    ach: {}, outfits: ['none'], outfit: 'none',
    stats: { lessons: 0, perfect: 0, correct: 0, wrong: 0, ms: 0, bestCombo: 0, legend: 0, quests: 0, spent: 0, chests: 0 },
    mistakes: [], lastRemind: null,
    settings: { sound: true, theme: 'light', motion: true, reminders: true, updates: true },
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

  K.load = () => {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
    K.S = merge(fresh(), saved && saved.v === 1 ? saved : null);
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
      out.courses[id] = { done: maxMap(x.done, y.done), legend: maxMap(x.legend, y.legend), chests: maxMap(x.chests, y.chests), xp: Math.max(num(x.xp), num(y.xp)) };
    }
    out.dayXp = maxMap(a.dayXp, b.dayXp);
    out.ach = maxMap(a.ach, b.ach);
    out.stats = maxMap(a.stats, b.stats);
    out.outfits = K.OUTFITS.map((o) => o.id).filter((id) => id === 'none' || (a.outfits || []).includes(id) || (b.outfits || []).includes(id));
    if (!out.outfits.includes(out.outfit)) out.outfit = 'none';
    /* streak: whoever practised most recently; on the same day, the longer one */
    const s = a.lastDay === b.lastDay ? (num(a.streak) >= num(b.streak) ? a : b) : (later(a.lastDay, b.lastDay) ? a : b);
    out.streak = num(s.streak); out.lastDay = s.lastDay || null;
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
    return out;
  };
  K.exportText = () => JSON.stringify(K.S, null, 2);
  K.importText = (text) => {
    const data = JSON.parse(text);
    if (!data || data.v !== 1 || typeof data.xp !== 'number' || typeof data.courses !== 'object') throw new Error('Not a Kodo save file');
    const uid = K.S && K.S.cloudUid;
    K.S = merge(fresh(), data); K.S.cloudUid = uid || null; K.save(true);
  };

  K.cs = (id) => {
    const key = id || K.S.course;
    if (!K.S.courses[key]) K.S.courses[key] = { done: {}, legend: {}, chests: {}, xp: 0 };
    return K.S.courses[key];
  };

  /* ---------- hearts ---------- */
  /* Hearts are unlimited for everyone for now. Turn this off to bring the five-heart limit back
     (a paid tier would then return true from K.unlimitedHearts for its members only). */
  K.FREE_UNLIMITED_HEARTS = true;
  K.unlimitedHearts = () => !!K.FREE_UNLIMITED_HEARTS;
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
      S.freezes -= missed; S.frozeNote = missed; S.lastDay = K.addDays(today, -1);
    } else { S.streak = 0; S.freezes = 0; }
  };
  K.streakDoneToday = () => K.S.lastDay === K.today() && K.S.streak > 0;
  K.bumpStreak = () => {
    const S = K.S; const today = K.today();
    if (S.lastDay === today && S.streak > 0) return false;
    S.streak += 1; S.lastDay = today; S.best = Math.max(S.best, S.streak);
    return true;
  };

  /* ---------- xp ---------- */
  K.boostOn = () => K.S.boostUntil > K.now();
  K.addXp = (n, courseId) => {
    const S = K.S; const today = K.today();
    S.xp += n; K.cs(courseId).xp += n;
    S.dayXp[today] = (S.dayXp[today] || 0) + n;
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
  K.ACH = [
    { id: 'streak', name: 'Wildfire', icon: 'flame', tiers: [3, 7, 14, 30, 100, 365], d: (n) => 'Reach a ' + n + '-day streak', v: (S) => S.best },
    { id: 'xp', name: 'Sage', icon: 'bolt', tiers: [100, 500, 1000, 2500, 5000, 10000], d: (n) => 'Earn ' + K.fmt(n) + ' XP', v: (S) => S.xp },
    { id: 'lessons', name: 'Scholar', icon: 'book', tiers: [1, 10, 25, 50, 100, 250], d: (n) => 'Complete ' + n + ' lesson' + (n > 1 ? 's' : ''), v: (S) => S.stats.lessons },
    { id: 'perfect', name: 'Sharpshooter', icon: 'target', tiers: [1, 5, 20, 50, 100], d: (n) => 'Finish ' + n + ' lesson' + (n > 1 ? 's' : '') + ' with no mistakes', v: (S) => S.stats.perfect },
    { id: 'combo', name: 'Unstoppable', icon: 'star', tiers: [5, 10, 15, 25], d: (n) => 'Answer ' + n + ' in a row correctly', v: (S) => S.stats.bestCombo },
    { id: 'polyglot', name: 'Polyglot', icon: 'swap', tiers: [2, 3, 5, 8, 16], d: (n) => 'Earn XP in ' + n + ' languages', v: (S) => Object.keys(S.courses).filter((c) => S.courses[c].xp > 0).length },
    { id: 'legend', name: 'Legend', icon: 'crown', tiers: [1, 5, 15, 40], d: (n) => 'Make ' + n + ' lesson' + (n > 1 ? 's' : '') + ' legendary', v: (S) => S.stats.legend },
    { id: 'league', name: 'Champion', icon: 'trophy', tiers: [1, 3, 10], d: (n) => 'Finish top 3 in a league ' + n + ' time' + (n > 1 ? 's' : ''), v: (S) => S.league.top3 },
    { id: 'quests', name: 'Quest Hero', icon: 'shield', tiers: [3, 10, 30, 100], d: (n) => 'Complete ' + n + ' daily quests', v: (S) => S.stats.quests },
    { id: 'chests', name: 'Treasure Hunter', icon: 'chest', tiers: [1, 5, 15, 40], d: (n) => 'Open ' + n + ' unit chest' + (n > 1 ? 's' : ''), v: (S) => S.stats.chests },
    { id: 'spent', name: 'Big Spender', icon: 'gem', tiers: [200, 1000, 3000], d: (n) => 'Spend ' + K.fmt(n) + ' gems', v: (S) => S.stats.spent }
  ];
  K.achLevel = (a) => { const v = a.v(K.S); let lv = 0; while (lv < a.tiers.length && v >= a.tiers[lv]) lv++; return lv; };
  K.checkAch = () => {
    const fresh2 = [];
    for (const a of K.ACH) {
      const lv = K.achLevel(a); const had = K.S.ach[a.id] || 0;
      if (lv > had) { K.S.ach[a.id] = lv; K.S.gems += 20 * (lv - had); fresh2.push({ a: a, lv: lv }); }
    }
    return fresh2;
  };

  /* ---------- shop ---------- */
  K.buy = (what) => {
    const S = K.S;
    const pay = (n) => { if (S.gems < n) return false; S.gems -= n; S.stats.spent += n; return true; };
    if (what === 'refill') { if (K.unlimitedHearts()) return 'Hearts are unlimited'; if (S.hearts >= K.MAX_HEARTS) return 'Hearts are already full'; if (!pay(K.PRICES.refill)) return 'Not enough gems'; S.hearts = K.MAX_HEARTS; return ''; }
    if (what === 'freeze') { if (S.freezes >= 2) return 'You can hold 2 freezes at most'; if (!pay(K.PRICES.freeze)) return 'Not enough gems'; S.freezes += 1; return ''; }
    if (what === 'boost') { if (K.boostOn()) return 'A boost is already running'; if (!pay(K.PRICES.boost)) return 'Not enough gems'; S.boostUntil = K.now() + 15 * 60000; return ''; }
    const o = K.OUTFITS.find((x) => x.id === what);
    if (o) {
      if (!S.outfits.includes(o.id)) { if (!pay(o.price)) return 'Not enough gems'; S.outfits.push(o.id); }
      S.outfit = o.id; return '';
    }
    return 'Unknown item';
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

'use strict';
/* Content + engine checks. Run with: npm test */
const path = require('path');
const fs = require('fs');
const src = path.join(__dirname, '..', 'src');

require(path.join(src, 'js', 'util.js'));
require(path.join(src, 'js', 'highlight.js'));
require(path.join(src, 'js', 'state.js'));
require(path.join(src, 'js', 'courses.js'));
const K = globalThis.K;

const index = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const files = fs.readdirSync(path.join(src, 'content')).filter((f) => f.endsWith('.js'));
const errors = [];
const err = (m) => errors.push(m);

for (const f of files) {
  if (!index.includes('content/' + f)) err('index.html does not load content/' + f);
  require(path.join(src, 'content', f));
}
(index.match(/src="([^"]+)"/g) || []).forEach((m) => {
  const p = m.slice(5, -1);
  if (!fs.existsSync(path.join(src, p))) err('index.html references a missing file: ' + p);
});

let totalEx = 0; let totalLessons = 0;
const uniq = (a) => new Set(a).size === a.length;

for (const id of K.order) {
  const c = K.courses[id];
  for (const k of ['id', 'name', 'badge', 'color', 'blurb', 'cm']) if (!c[k]) err(id + ': missing ' + k);
  if (c.units.length < 6) err(id + ': fewer than 6 units');
  c.units.forEach((u, ui) => {
    const at = id + ' unit ' + (ui + 1);
    if (!u.t || !u.d) err(at + ': missing title or description');
    if (!u.tip || u.tip.length < 2) err(at + ': guidebook too short');
    if (!u.pairs || u.pairs.length < 4) err(at + ': needs at least 4 pairs');
    else {
      if (!uniq(u.pairs.map((p) => p[0])) || !uniq(u.pairs.map((p) => p[1]))) err(at + ': duplicate pair text');
    }
    (u.bl || []).forEach((b) => { if (!b.c.includes('___')) err(at + ': blank without ___ : ' + b.c); });
    (u.bug || []).forEach((b) => { if (b.b < 0 || b.b >= b.l.length) err(at + ': bug index out of range'); if (!b.y) err(at + ': bug without explanation'); });
    (u.tf || []).forEach((t) => { if (typeof t[1] !== 'boolean') err(at + ': tf without boolean: ' + t[0]); });

    const P = K.unitPool(id, ui);
    if (P.ex.length < 14) err(at + ': only ' + P.ex.length + ' exercises');
    const kinds = new Set(P.ex.map((e) => e.type));
    for (const k of ['mcq', 'output', 'blank', 'tf', 'bug']) if (!kinds.has(k)) err(at + ': no ' + k + ' exercise');
    P.ex.forEach((e) => {
      totalEx++;
      if (!e.prompt) err(at + ': exercise without prompt');
      if (e.options) {
        if (!uniq(e.options)) err(at + ': duplicate options in "' + e.prompt + '" ' + JSON.stringify(e.options));
        if (!e.options.includes(e.answer)) err(at + ': answer missing from options in "' + e.prompt + '"');
        if (e.type !== 'tf' && e.options.length !== 4) err(at + ': expected 4 options in "' + e.prompt + '" got ' + JSON.stringify(e.options));
        if (e.options.some((o) => typeof o !== 'string' || !o.length)) err(at + ': empty option in "' + e.prompt + '"');
      }
      if (e.type === 'arrange') {
        const t = K.tokens(e.code);
        if (t.join('') !== e.code.replace(/\s+/g, '')) err(at + ': tokeniser loses characters in ' + e.code);
        if (e.extra.some((x) => t.includes(x))) err(at + ': distractor token collides in ' + e.code);
      }
      K.hl(e.code || '', c.cm);
    });
    for (let l = 0; l < K.LESSONS_PER_UNIT; l++) {
      totalLessons++;
      for (let attempt = 0; attempt < 3; attempt++) {
        const list = K.buildLesson({ course: id, unit: ui, lesson: l, mode: 'lesson', attempt: attempt });
        if (list.length !== K.LESSON_SIZE) err(at + ' lesson ' + (l + 1) + ': ' + list.length + ' exercises');
        if (!uniq(list.map((e) => e.id))) err(at + ' lesson ' + (l + 1) + ': repeated exercise');
      }
    }
    if (K.buildLesson({ course: id, unit: ui, lesson: 0, mode: 'legend', attempt: 1 }).length < 10) err(at + ': legendary too short');
    if (ui > 0 && K.buildLesson({ course: id, unit: ui, lesson: 0, mode: 'jump', attempt: 1 }).length < 10) err(at + ': jump test too short');
  });
}

/* state logic smoke tests */
const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
let clock = new Date(2026, 0, 5, 12).getTime(); // a Monday
K.now = () => clock;
const day = 86400000;
const eq = (a, b, m) => { if (a !== b) err('state: ' + m + ' (expected ' + b + ', got ' + a + ')'); };
K.load(); K.S.onboarded = true; K.S.course = 'python'; K.S.joined = K.today();
eq(K.bumpStreak(), true, 'first lesson starts a streak'); eq(K.S.streak, 1, 'streak is 1');
eq(K.bumpStreak(), false, 'same day does not bump twice');
clock += day; K.checkStreak(); K.bumpStreak(); eq(K.S.streak, 2, 'next day extends the streak');
clock += 2 * day; K.checkStreak(); eq(K.S.streak, 0, 'missing a day resets the streak');
K.bumpStreak(); K.S.freezes = 1; clock += 2 * day; K.checkStreak(); eq(K.S.streak, 1, 'a freeze saves the streak'); eq(K.S.freezes, 0, 'the freeze is used up');
eq(K.unlimitedHearts(), true, 'hearts are unlimited by default');
K.S.hearts = 5; K.loseHeart(); K.loseHeart(); eq(K.S.hearts, 5, 'unlimited hearts never decrease');
K.S.hearts = 2; K.tickHearts(); eq(K.S.hearts, 5, 'unlimited hearts are always full');
K.S.gems = 1000; if (!K.buy('refill')) err('state: refill should be refused while hearts are unlimited'); eq(K.S.gems, 1000, 'a refused refill costs nothing');
K.FREE_UNLIMITED_HEARTS = false; /* the limited rules still have to work for a future paid tier */
K.S.hearts = 5; K.loseHeart(); K.loseHeart(); eq(K.S.hearts, 3, 'hearts decrease');
clock += K.HEART_MS + 1000; K.tickHearts(); eq(K.S.hearts, 4, 'one heart regenerates');
clock += 10 * K.HEART_MS; K.tickHearts(); eq(K.S.hearts, 5, 'hearts cap at the maximum');
K.ensureQuests(); eq(K.S.quests.list.length, 3, 'three daily quests');
const before = K.S.gems; K.S.quests.list[0].p = K.S.quests.list[0].n; if (K.claimQuest(0) <= 0) err('state: quest reward not paid'); if (K.S.gems <= before) err('state: gems did not increase');
eq(K.claimQuest(0), 0, 'a quest cannot be claimed twice');
K.addXp(500, 'python'); eq(K.leagueBoard().length, 15, 'league has 15 rows'); eq(K.leagueBoard()[0].me, true, '500 XP early in the week leads the Bit league');
clock += 7 * day; K.ensureLeague(); eq(K.S.league.tier, 1, 'a top finish promotes'); eq(K.S.league.xp, 0, 'weekly XP resets');
K.S.gems = 1000; K.S.hearts = 1; eq(K.buy('refill'), '', 'refill succeeds'); eq(K.S.hearts, 5, 'refill restores hearts'); eq(K.S.gems, 1000 - K.PRICES.refill, 'refill costs gems');
K.FREE_UNLIMITED_HEARTS = true;
K.S.gems = 0; if (!K.buy('freeze')) err('state: buying with no gems should fail');
K.save(); const text = K.exportText(); K.resetAll(); K.importText(text); eq(K.S.league.tier, 1, 'export and import round-trips');
let threw = false; try { K.importText('{"hello":1}'); } catch (e) { threw = true; } eq(threw, true, 'bad save files are rejected');
if (K.checkAch().length && !K.S.ach.xp) err('state: xp achievement not recorded');

if (errors.length) {
  console.error(errors.join('\n'));
  console.error('\nFAILED: ' + errors.length + ' problem(s)');
  process.exit(1);
}
console.log('OK: ' + K.order.length + ' courses, ' + K.order.reduce((n, id) => n + K.courses[id].units.length, 0) + ' units, ' + totalLessons + ' lessons, ' + totalEx + ' exercises, state checks passed');

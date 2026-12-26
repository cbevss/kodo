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
const files = fs.readdirSync(path.join(src, 'content')).filter((f) => f.endsWith('.js')).sort((a, b) => a.split('.').length - b.split('.').length || a.split('.')[0].localeCompare(b.split('.')[0]) || (Number(a.split('.')[1]) || 0) - (Number(b.split('.')[1]) || 0));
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
/* a course header must load before its sections */
K.order.forEach((id) => { for (let n = 1; n <= 12; n++) if (index.includes('content/' + id + '.' + n + '.js') && index.indexOf('content/' + id + '.js') > index.indexOf('content/' + id + '.' + n + '.js')) err(id + ': index.html loads section ' + n + ' before the course header'); });

let totalEx = 0; let totalLessons = 0; let totalCards = 0;
const uniq = (a) => new Set(a).size === a.length;
const { checkCourse } = require('./check-course.js');
const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
K.load();

for (const id of K.order) {
  const c = K.courses[id];
  for (const k of ['id', 'name', 'badge', 'color', 'blurb', 'cm']) if (!c[k]) err(id + ': missing ' + k);
  const shape = checkCourse(K, id);
  shape.errors.forEach(err);
  if (shape.errors.length) continue;
  totalCards += shape.stats.cards;
  c.units.forEach((u, ui) => {
    const at = id + ' unit ' + (ui + 1);
    const P = K.unitPool(id, ui);
    if (P.lessons.length !== K.written(id, ui)) err(at + ': written lessons do not match the pool');
    P.ex.concat(P.match).forEach((e) => {
      totalEx++;
      if (!e.prompt) err(at + ': exercise without prompt');
      if (e.options) {
        if (!uniq(e.options)) err(at + ': duplicate options in "' + e.prompt + '" ' + JSON.stringify(e.options));
        if (!e.options.includes(e.answer)) err(at + ': answer missing from options in "' + e.prompt + '"');
        if (e.type !== 'tf' && e.options.length !== 4) err(at + ': expected 4 options in "' + e.prompt + '"');
      }
      if (e.type === 'arrange') {
        const t = K.tokens(e.code);
        if (t.join('').replace(/\s+/g, '') !== e.code.replace(/\s+/g, '')) err(at + ': tokeniser loses characters in ' + e.code);
        if (e.extra.some((x) => t.includes(x))) err(at + ': distractor token collides in ' + e.code);
      }
      K.hl(e.code || '', c.cm);
    });
    for (let l = 0; l < K.unitLen(id, ui); l++) {
      totalLessons++;
      const list = K.buildLesson({ course: id, unit: ui, lesson: l, mode: 'lesson', attempt: 0 });
      if (!uniq(list.map((e) => e.id))) err(at + ' lesson ' + (l + 1) + ': repeated step');
      if (l < K.written(id, ui)) { if (list[0].type !== 'card') err(at + ' lesson ' + (l + 1) + ': does not open with a teaching card'); }
      else { if (list.length < 12 || list.some((e) => e.type === 'card')) err(at + ': the review lesson should be 12 or more exercises and no cards, got ' + list.length); }
    }
    if (K.buildLesson({ course: id, unit: ui, lesson: 0, mode: 'legend', attempt: 1 }).length < 8) err(at + ': legendary too short');
    if (ui > 0 && K.buildLesson({ course: id, unit: ui, lesson: 0, mode: 'jump', attempt: 1 }).length < 10) err(at + ': jump test too short');
  });
  for (let s = 1; s < c.sections.length; s++) if (K.buildLesson({ course: id, mode: 'place', section: s, attempt: 1 }).length !== K.placeCount(s)) err(id + ': placement check for section ' + (s + 1) + ' has the wrong length');
}

/* state logic smoke tests */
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

/* courses: placement, progress, switching, resetting one course, badges */
if (!errors.length) {
  K.S = K.freshSave(); K.S.onboarded = true; K.S.course = 'python';
  eq(K.needsPlacement('python'), true, 'a new course asks where to start');
  K.place('python', 0); eq(K.needsPlacement('python'), false, 'answering once is enough'); eq(K.position('python').u, 0, 'a beginner starts at unit 1');
  eq(K.placementResult(3, { 0: 0, 1: 1, 2: 0 }), 3, 'a clean check places at the target'); eq(K.placementResult(3, { 0: 0, 1: 2 }), 1, 'two mistakes in section 2 places at section 2'); eq(K.placementResult(2, { 0: 3 }), 0, 'mistakes in section 1 start at the beginning');
  K.S.course = 'csharp'; eq(K.needsPlacement('csharp'), true, 'the second course asks too');
  K.place('csharp', 2); eq(K.position('csharp').u, 10, 'placing at section 3 starts at unit 11'); eq(K.sectionsDone('csharp'), 2, 'two sections count as done'); eq(K.courseProgress('csharp') > 0.12 && K.courseProgress('csharp') < 0.22, true, 'two of twelve sections is about a sixth of the course');
  K.place('csharp', 7); eq(K.position('csharp').u, 35, 'placing at section 8 starts at unit 36'); eq(K.courseProgress('csharp') >= 0.5 && K.courseProgress('csharp') < 0.65, true, 'seven of twelve sections is past half way');
  K.cs('python').done[K.lessonKey(0, 0)] = 1; K.cs('python').xp = 10; K.S.xp = 10; K.S.stats.lessons = 1;
  eq(K.buildLesson({ course: 'python', mode: 'practice', attempt: 1 }).every((e) => e.ui === 0 && e.li === 0), true, 'practice only uses finished lessons');
  /* the score: 2 points a unit, 10 a section, 120 a course, the same in every language, never rounded up */
  eq(K.score('csharp'), 70, 'seven sections are worth 70'); eq(K.score('python') > 0 && K.score('python') < K.UNIT_POINTS, true, 'one lesson is part of a unit');
  for (const id of K.order) {
    const was = K.S.courses[id]; const c = K.courses[id]; delete K.S.courses[id]; eq(K.score(id), 0, id + ': starts at 0');
    eq(K.scoreMax(id), 120, id + ': the whole course is 120'); eq(K.scoreMarks(id).map((m) => m.at).join(), '2,10,20,30,40,50,60,70,80,90,100,110,120', id + ': marks at each section');
    let last = 0; for (let u = 0; u < c.units.length; u++) for (let l = 0; l < K.unitLen(id, u); l++) { K.cs(id).done[K.lessonKey(u, l)] = 1; const now = K.score(id); if (now < last) err(id + ': the score fell at ' + u + ':' + l); last = now; if (l === K.unitLen(id, u) - 1 && now !== (u + 1) * 2) err(id + ': unit ' + (u + 1) + ' ends at ' + now); }
    eq(K.scoreNext(id), null, id + ': nothing is left after 120'); if (was) K.S.courses[id] = was; else delete K.S.courses[id];
  }
  /* badges earned when courses had 4 sections are put right, keeping their date */
  K.S.badges['csharp-done'] = '2026-01-02'; K.S.badges.graduate = '2026-01-02'; K.checkBadges();
  eq(K.S.badges['csharp-done'], undefined, 'an old graduate badge is taken back'); eq(K.S.badges['csharp-s4'], '2026-01-02', 'and kept as the section 4 badge with its date'); eq(K.S.badges.graduate, undefined, 'the finish line badge waits for a whole course');
  K.S.badges = {};
  /* lessons taken in parts: the parts are the lesson, in order, each with four exercises or more and none ending on a card */
  /* the Christmas look: in season, on unless switched off, and it puts the Santa hat on */
  eq(K.festiveSeason(new Date(2026, 11, 1)) && K.festiveSeason(new Date(2027, 0, 5)), true, 'December and early January are in season'); eq(K.festiveSeason(new Date(2027, 0, 6)) || K.festiveSeason(new Date(2026, 10, 30)), false, 'and no other day is');
  if (K.mascot) { const real = K.festiveSeason; K.festiveSeason = () => true; eq(K.mascot('idle', 40).includes('#d2283a'), true, 'Kodo wears the Santa hat in season'); eq(K.mascot('idle', 40, 'crown').includes('#d2283a'), false, 'a hat shown on purpose is left alone'); K.S.settings.festive = false; eq(K.mascot('idle', 40).includes('#d2283a'), false, 'and not when it is switched off'); K.S.settings.festive = true; K.festiveSeason = real; }
  let ringed = 0;
  for (const id of Object.keys(K.courses)) K.courses[id].units.forEach((u, ui) => { for (let l = 0; l < K.written(id, ui); l++) {
    const parts = K.lessonParts(id, ui, l); const whole = K.unitPool(id, ui).lessons[l]; if (parts.length > 1) ringed++;
    if ([].concat.apply([], parts).length !== whole.length || [].concat.apply([], parts).some((e, i) => e !== whole[i])) err(id + ' ' + ui + ':' + l + ': parts do not add up to the lesson');
    parts.forEach((p) => { if (p.filter((e) => e.type !== 'card').length < 4 || p[p.length - 1].type === 'card') err(id + ' ' + ui + ':' + l + ': a part is too short or ends on a card'); });
  } });
  eq(ringed > 1000, true, 'most lessons are taken in parts');
  eq(K.partsDone('python', 0, 0), K.partCount('python', 0, 0), 'a finished lesson has every part done'); eq(K.partsDone('python', 0, 1), 0, 'a new lesson has none');
  if (K.partCount('python', 0, 1) > 1) { K.cs('python').part = { '0:1': 1 }; eq(K.partsDone('python', 0, 1), 1, 'a part done is remembered'); eq(K.buildLesson({ course: 'python', mode: 'lesson', unit: 0, lesson: 1, part: 1 })[0].type, 'card', 'a later part opens on its card'); K.cs('python').part = {}; }
  console.log('lessons in parts: ' + ringed);
  const got = K.checkBadges().map((b) => b.id);
  for (const want of ['first', 'python-start', 'csharp-start', 'csharp-s1', 'csharp-s2', 'section', 'halfway', 'two']) if (!got.includes(want)) err('state: badge ' + want + ' was not earned (got ' + got.join(' ') + ')');
  eq(K.checkBadges().length, 0, 'a badge is only earned once');
  if (K.allBadges().length < 120) err('state: expected at least 120 badges, have ' + K.allBadges().length);
  if (!uniq(K.allBadges().map((b) => b.id))) err('state: badge ids repeat');
  if (K.ACH.length < 30 || !uniq(K.ACH.map((a) => a.id))) err('state: expected 30 or more distinct achievements');
  K.ACH.forEach((a) => { if (typeof a.v(K.S) !== 'number' || isNaN(a.v(K.S))) err('state: achievement ' + a.id + ' has no value'); if (!a.d(a.tiers[0])) err('state: achievement ' + a.id + ' has no text'); });
  const xpBefore = K.S.xp; const badges = Object.keys(K.S.badges).length;
  K.resetCourse('csharp'); eq(K.lessonsDone('csharp'), 0, 'resetting a course clears its lessons'); eq(K.needsPlacement('csharp'), true, 'a reset course asks where to start again');
  eq(K.lessonsDone('python'), 1, 'resetting one course leaves the others'); eq(K.S.xp, xpBefore, 'resetting a course keeps XP'); eq(Object.keys(K.S.badges).length, badges, 'resetting a course keeps badges');
  /* the reset wins over an older copy that still has the progress; other courses still merge */
  const older = JSON.parse(JSON.stringify(K.S)); older.courses.csharp = { done: { '0:0': 1, '3:2': 1 }, legend: {}, chests: {}, xp: 50, placed: 1, epoch: 0 }; older.courses.python.done['0:1'] = 1; older.at = 1;
  const m = K.mergeSaves(K.S, older); eq(Object.keys(m.courses.csharp.done).length, 0, 'a course reset is not undone by an older copy'); eq(Object.keys(m.courses.python.done).length, 2, 'other courses still take the best of both copies');
  /* progress saved by 1.1 against the old lessons is dropped, the rest is kept */
  store['kodo.save.v1'] = JSON.stringify(Object.assign(K.freshSave(), { xp: 77, courses: { go: { done: { '0.0': 2, '1.3': 1 }, legend: { '0.0': 1 }, chests: { 0: 1 }, xp: 77 } } }));
  K.load(); eq(Object.keys(K.S.courses.go.done).length, 0, 'old-format lessons are dropped'); eq(K.S.xp, 77, 'XP survives the move to the new courses'); eq(K.needsPlacement('go'), true, 'an old course asks where to start');
  /* 1.4.0 and 1.4.1 filed finished lessons under a bad key: the lesson the learner was on is given back, once */
  store['kodo.save.v1'] = JSON.stringify(Object.assign(K.freshSave(), { xp: 60, courses: { csharp: { done: { false: 2 }, part: {}, legend: {}, chests: {}, xp: 60, placed: 1, epoch: 0 }, go: { done: { '0:0': 1, false: 1 }, part: { '0:1': 1 }, legend: {}, chests: {}, xp: 20, placed: 1, epoch: 0 } } }));
  K.load(); eq(K.recoverLost(), 2, 'both stuck courses are found');
  eq(JSON.stringify(K.S.courses.csharp.done), '{"0:0":1}', 'a stuck first lesson is marked done'); eq(K.position('csharp').l, 1, 'and the course moves on');
  eq(JSON.stringify(K.S.courses.go.done), '{"0:0":1,"0:1":1}', 'a stuck later lesson is marked done'); eq(K.S.courses.go.part['0:1'], undefined, 'with its parts cleared');
  eq(K.recoverLost(), 0, 'nothing is given twice');
  const stale = JSON.parse(JSON.stringify(K.S)); stale.courses.csharp = { done: { false: 5 }, part: {}, legend: {}, chests: {}, xp: 60, placed: 1, epoch: 0 };
  K.S = K.mergeSaves(K.S, stale); store['kodo.save.v1'] = JSON.stringify(K.S); K.load();
  eq(K.recoverLost(), 0, 'a copy from a computer still on the old version does not give another lesson'); eq(JSON.stringify(K.S.courses.csharp.done), '{"0:0":1}', 'and its bad key is dropped');
}
/* streaks, practice and typed answers */
{
  const eq = (a, b, what) => { if (a !== b) err('state: ' + what + ' (got ' + a + ', wanted ' + b + ')'); };
  K.S = K.freshSave(); K.S.streak = 9; K.S.lastDay = K.addDays(K.today(), -3); K.bumpStreak(); eq(K.S.streak, 1, 'a missed day ends the streak even when the app was left open over it');
  K.S.streak = 9; K.S.lastDay = K.addDays(K.today(), -1); K.bumpStreak(); eq(K.S.streak, 10, 'yesterday carries on');
  K.S = K.freshSave(); K.S.course = 'python'; let at = null;
  K.courses.python.units.forEach((u, ui) => { for (let l = 0; !at && l < K.written('python', ui); l++) if (K.partCount('python', ui, l) > 1) at = ui + ':' + l; });
  eq(K.learnedCount('python'), 0, 'nothing to practise at the start'); K.cs('python').part[at] = 1; if (!(K.learnedCount('python') > 0)) err('state: a finished part of a lesson cannot be practised');
  eq(K.normCode('print(\u201cHi\u201d)'), K.normCode('print("Hi")'), 'the quotes a phone keyboard types are accepted'); eq(K.normCode('x\u00a0= 1 \u2014 2'), K.normCode('x = 1 -- 2'), 'and its dashes and spaces');
}
/* the streak fire: picture, sound and vibration share one clock, in order, and the scene opens only when it has burned */
{
  globalThis.window = globalThis; require(path.join(src, 'js', 'flame.js')); require(path.join(src, 'js', 'sfx.js')); delete globalThis.window;
  const F = K.FIRE; if (!(0 < F.squash && F.squash < F.leap && F.leap < F.land && F.land < F.spring && F.spring < F.settle && F.settle < F.lit)) err('fire: the clock is out of order');
  const beats = K.fireBeats(); for (const at of [F.squash, F.leap, F.land, F.spring]) if (!beats.some((b) => Math.abs(b[0] - at) < 0.001)) err('fire: nothing is felt at ' + at);
  if (beats.find((b) => b[0] === F.land)[2] !== 1) err('fire: the landing is not the strongest beat');
  for (const list of [beats, K.kindleBeats(4)]) { const total = K.steps(list).reduce((n, s) => n + s[0], 0); const last = list[list.length - 1]; if (Math.abs(total - ((last[0] - list[0][0]) * 1000 + last[1])) > 2) err('fire: the vibration drifts off the clock'); }
  if (!K.sfxNames.includes('fire') || !K.sfxNames.includes('kindle')) err('fire: a sound is missing');
}
/* special badges: each has a drawn icon and its own id and name */
{
  const all = K.allBadges(); const names = all.map((b) => b.name); const seen = new Set();
  K.SPECIAL.forEach((b) => {
    if (!/<(path|circle|rect)/.test(K.icon(b.icon))) err('special badge ' + b.id + ' has no icon called ' + b.icon);
    if (!/^s:[a-z0-9_-]{1,30}$/.test(b.id) || seen.has(b.id)) err('special badge ' + b.id + ' has a bad or repeated id'); seen.add(b.id);
    if (names.includes(b.name)) err('special badge name used twice: ' + b.name); names.push(b.name);
  });
}
/* two files must not give K the same name: the later one silently replaces the earlier (K.rivals is replaced on purpose) */
{
  const owner = {};
  fs.readdirSync(path.join(src, 'js')).forEach((f) => {
    new Set((fs.readFileSync(path.join(src, 'js', f), 'utf8').match(/^\s*K\.([A-Za-z_]\w*)\s*=[^=]/gm) || []).map((m) => m.trim().split(/\s*=/)[0])).forEach((n) => {
      if (owner[n] && n !== 'K.rivals') err(n + ' is defined in both ' + owner[n] + ' and ' + f); owner[n] = f;
    });
  });
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error('\nFAILED: ' + errors.length + ' problem(s)');
  process.exit(1);
}
console.log('OK: ' + K.order.length + ' courses, ' + K.order.reduce((n, id) => n + K.courses[id].units.length, 0) + ' units, ' + totalLessons + ' lessons, ' + totalCards + ' teaching cards, ' + totalEx + ' exercises, state checks passed');

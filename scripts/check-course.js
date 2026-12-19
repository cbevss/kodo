'use strict';
/* Checks the shape of a course's lessons. Run: node scripts/check-course.js <course id> [more ids]
   With no id it checks every course. Used by npm test through scripts/validate.js. */
const path = require('path');
const fs = require('fs');
const src = path.join(__dirname, '..', 'src');

const SECTIONS = 12; const MIN_SECTIONS = 12; const UNITS = 5; const LESSONS = 4; const MAX_LESSONS = 8;

const kindOf = (s) => {
  if (!s || typeof s !== 'object') return null;
  for (const k of ['k', 'q', 'out', 'fill', 'build', 'type', 'tf', 'bug', 'match']) if (s[k] !== undefined) return k;
  return null;
};

const checkCourse = (K, id) => {
  const errors = []; const c = K.courses[id];
  const stats = { units: 0, lessons: 0, cards: 0, exercises: 0 };
  if (!c) return { errors: [id + ': no such course'], stats: stats };
  const str = (v) => typeof v === 'string' && v.trim().length > 0;
  if (c.sections.length < MIN_SECTIONS || c.sections.length > SECTIONS) errors.push(id + ': needs ' + MIN_SECTIONS + ' to ' + SECTIONS + ' sections, has ' + c.sections.length);
  c.sections.forEach((sec, si) => {
    const sa = id + ' section ' + (si + 1);
    if (!str(sec.t) || !str(sec.d)) errors.push(sa + ': needs a title t and a description d');
    if (!Array.isArray(sec.units) || sec.units.length !== UNITS) { errors.push(sa + ': needs exactly ' + UNITS + ' units'); return; }
    sec.units.forEach((u, ui) => {
      const ua = sa + ' unit ' + (ui + 1); stats.units++;
      if (!str(u.t) || !str(u.d)) errors.push(ua + ': needs a title t and a description d');
      if (!Array.isArray(u.lessons) || u.lessons.length < LESSONS || u.lessons.length > MAX_LESSONS) { errors.push(ua + ': needs ' + LESSONS + ' to ' + MAX_LESSONS + ' lessons'); return; }
      u.lessons.forEach((L, li) => {
        const la = ua + ' lesson ' + (li + 1); stats.lessons++;
        const e = (m) => errors.push(la + ': ' + m);
        if (!str(L.t)) e('needs a title t');
        if (!Array.isArray(L.s)) { e('needs steps s'); return; }
        let cards = 0; let ex = 0; let run = 0; const seen = new Set();
        if (kindOf(L.s[0]) !== 'k') e('the first step must be a teaching card');
        L.s.forEach((s, i) => {
          const k = kindOf(s); const at = 'step ' + (i + 1) + ' (' + k + '): ';
          if (!k) { e('step ' + (i + 1) + ' is not a known step'); return; }
          const sig = JSON.stringify(s); if (seen.has(sig)) e(at + 'is repeated in this lesson'); seen.add(sig);
          const opts = (ans) => {
            if (!Array.isArray(s.w) || s.w.length !== 3 || !s.w.every(str)) e(at + 'needs exactly 3 wrong answers in w');
            else { if (s.w.includes(ans)) e(at + 'the right answer is also listed as wrong'); if (new Set(s.w).size !== 3) e(at + 'wrong answers repeat'); }
            if (!str(s.y)) e(at + 'needs an explanation y');
          };
          if (k === 'k') {
            cards++; run++;
            if (run > 2) e(at + 'more than two cards in a row; put an exercise between them');
            if (!str(s.k)) e(at + 'needs a heading');
            if (!Array.isArray(s.x) || s.x.length < 1 || s.x.length > 3 || !s.x.every(str)) e(at + 'x must be 1 to 3 paragraphs');
            else s.x.forEach((p) => { if (p.length > 240) e(at + 'a paragraph is over 240 characters'); });
            if (s.c !== undefined && !str(s.c)) e(at + 'c must be code text');
            if (s.o !== undefined && (!str(s.o) || s.c === undefined)) e(at + 'o needs text and an example c');
            if (s.c && s.c.split('\n').length > 9) e(at + 'the example is over 9 lines');
            return;
          }
          ex++; run = 0;
          if (k === 'q') { if (!str(s.q) || !str(s.a)) e(at + 'needs q and a'); opts(s.a); }
          else if (k === 'out') { if (!str(s.out) || !str(s.a)) e(at + 'needs code and the output a'); opts(s.a); if (s.out.split('\n').length > 9) e(at + 'code is over 9 lines'); }
          else if (k === 'fill') { if (!str(s.fill) || !str(s.a)) e(at + 'needs code and a'); else if (s.fill.split('___').length !== 2) e(at + 'needs exactly one ___'); opts(s.a); }
          else if (k === 'build' || k === 'type') {
            const code = s[k];
            if (!str(code) || !str(s.p)) { e(at + 'needs code and a prompt p'); return; }
            if (code.includes('\n')) e(at + 'must be one line of code');
            const n = K.tokens(code).length;
            if (k === 'build' && (n < 3 || n > 14)) e(at + 'has ' + n + ' pieces; needs 3 to 14');
            if (k === 'type' && code.length > 44) e(at + 'is over 44 characters');
            if (k === 'type' && si === 0 && ui < 2) e(at + 'no typing in the first two units');
          }
          else if (k === 'tf') { if (!str(s.tf) || typeof s.a !== 'boolean') e(at + 'needs a statement and a true/false a'); if (!str(s.y)) e(at + 'needs an explanation y'); }
          else if (k === 'bug') {
            if (!Array.isArray(s.bug) || s.bug.length < 2 || s.bug.length > 7 || !s.bug.every((x) => typeof x === 'string')) e(at + 'needs 2 to 7 lines');
            else if (!Number.isInteger(s.a) || s.a < 0 || s.a >= s.bug.length) e(at + 'a must be the index of the bad line');
            if (!str(s.y)) e(at + 'needs an explanation y');
          }
          else if (k === 'match') {
            const m = s.match;
            if (!Array.isArray(m) || m.length < 3 || m.length > 5 || !m.every((p) => Array.isArray(p) && p.length === 2 && str(p[0]) && str(p[1]))) e(at + 'needs 3 to 5 pairs');
            else if (new Set(m.map((p) => p[0])).size !== m.length || new Set(m.map((p) => p[1])).size !== m.length) e(at + 'pair text repeats');
          }
        });
        stats.cards += cards; stats.exercises += ex;
        if (cards < 2 || cards > 5) e('needs 2 to 5 teaching cards, has ' + cards);
        if (ex < 8 || ex > 12) e('needs 8 to 12 exercises, has ' + ex);
        if (L.s.length && kindOf(L.s[L.s.length - 1]) === 'k') e('must not end on a card');
      });
    });
  });
  return { errors: errors, stats: stats };
};

module.exports = { checkCourse: checkCourse, kindOf: kindOf, SECTIONS: SECTIONS, UNITS: UNITS, LESSONS: LESSONS };

if (require.main === module) {
  require(path.join(src, 'js', 'util.js'));
  const K = globalThis.K;
  const dir = path.join(src, 'content');
  const want = process.argv.slice(2);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort((a, b) => a.split('.').length - b.split('.').length || a.split('.')[0].localeCompare(b.split('.')[0]) || (Number(a.split('.')[1]) || 0) - (Number(b.split('.')[1]) || 0));
  for (const f of files) if (!want.length || want.includes(f.split('.')[0])) require(path.join(dir, f));
  let bad = 0;
  for (const id of (want.length ? want : K.order)) {
    const r = checkCourse(K, id);
    r.errors.slice(0, 60).forEach((m) => console.log('  ' + m));
    if (r.errors.length > 60) console.log('  ... and ' + (r.errors.length - 60) + ' more');
    console.log((r.errors.length ? 'FAILED ' : 'OK ') + id + ': ' + r.stats.units + ' units, ' + r.stats.lessons + ' lessons, ' + r.stats.cards + ' cards, ' + r.stats.exercises + ' exercises' + (r.errors.length ? ', ' + r.errors.length + ' problems' : ''));
    bad += r.errors.length;
  }
  process.exit(bad ? 1 : 0);
}

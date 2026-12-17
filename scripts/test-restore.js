'use strict';
/* Checks scripts/restore-backup.js: reading split backups, refusing broken ones, and the --write path against a
   stand-in for Supabase's REST API. Part of: npm test */
const fs = require('fs'); const os = require('os'); const path = require('path'); const zlib = require('zlib');
const { spawnSync } = require('child_process');
const script = path.join(__dirname, 'restore-backup.js');
const { readBackup } = require(script);
let pass = 0; const fails = [];
const check = (n, c, x) => { if (c) pass++; else fails.push(n + (x === undefined ? '' : ' :: ' + JSON.stringify(x))); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kodo-restore-'));
const make = (name, tables, partBytes) => {
  const dir = path.join(tmp, name); fs.mkdirSync(dir);
  const gz = zlib.gzipSync(Buffer.from(JSON.stringify({ app: 'kodo', format: 1, made: '2026-12-17 1000 UTC', tables: tables })));
  for (let i = 0, n = 1; i < gz.length; i += partBytes, n++) fs.writeFileSync(path.join(dir, 'kodo-backup-x.json.gz.part' + String(n).padStart(2, '0')), gz.subarray(i, i + partBytes));
  return dir;
};
const throws = (fn) => { try { fn(); return ''; } catch (e) { return e.message; } };
const tables = { saves: Array.from({ length: 450 }, (_, n) => ({ user_id: 'u' + n, rev: 1, data: { v: 1, xp: n } })), league_scores: [{ user_id: 'u1', week: '2026-12-14', tier: 0, xp: 5, name: 'A', outfit: 'none' }] };

const good = make('good', tables, 700);
const b = readBackup(good);
check('a split backup reads back whole', b.parts.length > 2 && b.data.tables.saves.length === 450 && b.data.tables.saves[449].data.xp === 449, b.parts.length);
const gap = make('gap', tables, 700); fs.unlinkSync(path.join(gap, 'kodo-backup-x.json.gz.part02'));
check('a missing part is refused', /part 2 is missing/.test(throws(() => readBackup(gap))), throws(() => readBackup(gap)));
const cut = make('cut', tables, 700); const last = fs.readdirSync(cut).sort().pop(); fs.unlinkSync(path.join(cut, last));
check('a missing last part is refused', /do not unpack/.test(throws(() => readBackup(cut))), throws(() => readBackup(cut)));
const mixed = make('mixed', tables, 700); fs.copyFileSync(path.join(mixed, 'kodo-backup-x.json.gz.part01'), path.join(mixed, 'kodo-backup-y.json.gz.part01'));
check('two backups in one folder are refused', /different backups/.test(throws(() => readBackup(mixed))));
check('an unknown table is refused', /unknown table/.test(throws(() => readBackup(make('odd', { users: [] }, 9999)))));
check('an empty folder is refused', /no backup parts/.test(throws(() => readBackup(fs.mkdtempSync(path.join(tmp, 'e'))))));
const run = (args, env) => spawnSync(process.execPath, [script].concat(args), { encoding: 'utf8', env: Object.assign({}, process.env, { KODO_SUPABASE_URL: '', KODO_SUPABASE_SERVICE_KEY: '' }, env || {}) });
let r = run([good]);
check('without --write nothing is sent', r.status === 0 && /Checked only/.test(r.stdout), r.stdout + r.stderr);
r = run([good, '--write']);
check('--write without the key stops', r.status === 1 && /KODO_SUPABASE_URL/.test(r.stderr), r.stderr);
r = run([good, '--write'], { KODO_SUPABASE_URL: 'https://evil.example.com', KODO_SUPABASE_SERVICE_KEY: 'x'.repeat(30) });
check('--write refuses an address that is not a Supabase project', r.status === 1, r.stderr);

/* the write path, with fetch replaced */
(async () => {
  const sent = []; const db = { saves: {}, league_scores: {} };
  globalThis.fetch = async (url, opts) => {
    const u = new URL(url); const table = u.pathname.split('/').pop(); const rows = JSON.parse(opts.body);
    sent.push({ table: table, n: rows.length, conflict: u.searchParams.get('on_conflict'), headers: opts.headers });
    if (opts.headers.apikey !== 'k'.repeat(30)) return { ok: false, status: 401, text: async () => 'bad key' };
    if (rows.some((x) => x.user_id === 'u7')) return { ok: false, status: 409, text: async () => 'violates foreign key constraint' };
    rows.forEach((x) => { db[table][x.user_id + (x.week || '')] = x; });
    return { ok: true, status: 201, text: async () => '' };
  };
  const logs = []; const log = console.log; console.log = (m) => logs.push(m);
  process.env.KODO_SUPABASE_URL = 'https://kodotestproject.supabase.co/'; process.env.KODO_SUPABASE_SERVICE_KEY = 'k'.repeat(30);
  process.argv = [process.execPath, script, good, '--write'];
  delete require.cache[require.resolve(script)];
  /* run main() by loading the script as the entry module would */
  const Module = require('module'); const m = new Module(script, null); m.filename = script; m.paths = Module._nodeModulePaths(path.dirname(script));
  const src = fs.readFileSync(script, 'utf8').replace("if (require.main === module) main().catch(", 'globalThis.__restoreDone = main(); globalThis.__restoreDone.catch(');
  if (!src.includes('__restoreDone')) throw new Error('restore-backup.js changed shape: update this test');
  m._compile(src, script);
  let error = ''; try { await globalThis.__restoreDone; } catch (e) { error = e.message; }
  console.log = log;
  check('restore completes', error === '' && logs.some((l) => /Restore finished/.test(l)), [error, logs.slice(-3)]);
  check('every row but the orphan is restored', Object.keys(db.saves).length === 449 && !db.saves.u7 && Object.keys(db.league_scores).length === 1, Object.keys(db.saves).length);
  check('the orphan is counted, not fatal', logs.some((l) => /saves: restored 449, skipped 1/.test(l)), logs);
  check('rows are matched on their primary keys', sent.filter((s) => s.table === 'saves').every((s) => s.conflict === 'user_id') && sent.filter((s) => s.table === 'league_scores').every((s) => s.conflict === 'user_id,week'));
  check('rows go in batches', Math.max.apply(null, sent.map((s) => s.n)) === 200);
  check('upserts merge, they never delete', sent.every((s) => /merge-duplicates/.test(s.headers.Prefer)));
  fs.rmSync(tmp, { recursive: true, force: true });
  if (fails.length) { console.error('RESTORE TEST FAILED (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('OK: backup restore, ' + pass + ' checks passed');
})();

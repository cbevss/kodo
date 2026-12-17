'use strict';
/* Restores a Kodo database backup that the BEV bot posted to Discord.

   1. Download every part of ONE backup (kodo-backup-....json.gz.part01, part02, ...) into an empty folder.
   2. Check it:    node scripts/restore-backup.js <folder>
   3. Restore it:  node scripts/restore-backup.js <folder> --write

   --write needs two environment variables (never commit them, never paste them into a chat):
     KODO_SUPABASE_URL           https://<project>.supabase.co
     KODO_SUPABASE_SERVICE_KEY   the project's secret (service_role) key

   Rows are upserted by their primary key, so running it twice is safe. Rows that belong to an account
   which no longer exists are skipped and counted. Nothing is ever deleted. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const KEYS = { saves: 'user_id', league_scores: 'user_id,week' };
const BATCH = 200;

const readBackup = (folder) => {
  const parts = fs.readdirSync(folder).filter((f) => /\.json\.gz(\.part\d+)?$/.test(f)).sort();
  if (!parts.length) throw new Error('no backup parts (.json.gz.partNN) found in ' + folder);
  const stems = new Set(parts.map((f) => f.replace(/\.part\d+$/, '')));
  if (stems.size > 1) throw new Error('that folder holds parts of ' + stems.size + ' different backups; keep one backup per folder');
  const numbers = parts.map((f) => Number((f.match(/\.part(\d+)$/) || [0, 1])[1]));
  numbers.forEach((n, i) => { if (n !== i + 1) throw new Error('part ' + (i + 1) + ' is missing (found ' + parts.join(', ') + ')'); });
  let raw;
  try { raw = zlib.gunzipSync(Buffer.concat(parts.map((f) => fs.readFileSync(path.join(folder, f))))); }
  catch (e) { throw new Error('the parts do not unpack: a part is missing, damaged or from another backup (' + e.message + ')'); }
  const data = JSON.parse(raw.toString('utf8'));
  if (!data || data.app !== 'kodo' || !data.tables || typeof data.tables !== 'object') throw new Error('this is not a Kodo backup');
  for (const t of Object.keys(data.tables)) {
    if (!KEYS[t]) throw new Error('unknown table in the backup: ' + t);
    if (!Array.isArray(data.tables[t])) throw new Error('table ' + t + ' is not a list of rows');
  }
  return { data: data, parts: parts, sha: crypto.createHash('sha256').update(raw).digest('hex'), bytes: raw.length };
};

const upsert = async (base, key, table, rows) => {
  const res = await fetch(base + '/rest/v1/' + table + '?on_conflict=' + encodeURIComponent(KEYS[table]), {
    method: 'POST',
    headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(rows)
  });
  if (res.ok) return '';
  let text = '';
  try { text = (await res.text()).slice(0, 200); } catch (e) { text = ''; }
  return res.status + ' ' + text;
};

const main = async () => {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const folder = args.find((a) => !a.startsWith('--'));
  if (!folder) { console.error('usage: node scripts/restore-backup.js <folder> [--write]'); process.exit(2); }
  const b = readBackup(path.resolve(folder));
  console.log('Backup made ' + b.data.made + ' from ' + b.parts.length + ' part' + (b.parts.length === 1 ? '' : 's') + ', ' + b.bytes.toLocaleString('en-US') + ' bytes');
  console.log('SHA-256 ' + b.sha + '  (compare with the one in the Discord message)');
  for (const t of Object.keys(b.data.tables)) console.log('  ' + t + ': ' + b.data.tables[t].length + ' rows');
  if (!write) { console.log('Checked only. Nothing was changed. Add --write to restore.'); return; }

  const base = String(process.env.KODO_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(process.env.KODO_SUPABASE_SERVICE_KEY || '').trim();
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) || key.length < 20) throw new Error('set KODO_SUPABASE_URL and KODO_SUPABASE_SERVICE_KEY first');
  let failed = false;
  for (const t of Object.keys(KEYS)) {
    const rows = b.data.tables[t] || [];
    let done = 0; let skipped = 0;
    for (let i = 0; i < rows.length; i += BATCH) {
      const batch = rows.slice(i, i + BATCH);
      const err = await upsert(base, key, t, batch);
      if (!err) { done += batch.length; continue; }
      if (/^(401|403)/.test(err)) throw new Error('Supabase refused the key (' + err + ')');
      /* one bad row (usually an account that was deleted since) fails the whole batch: go one at a time */
      for (const row of batch) { if (await upsert(base, key, t, [row])) skipped++; else done++; }
    }
    console.log('  ' + t + ': restored ' + done + (skipped ? ', skipped ' + skipped + ' (account no longer exists, or the row is invalid)' : ''));
    if (rows.length && !done) failed = true;
  }
  if (failed) throw new Error('nothing could be restored into at least one table');
  console.log('Restore finished.');
};

if (require.main === module) main().catch((e) => { console.error('RESTORE FAILED: ' + e.message); process.exit(1); });
module.exports = { readBackup: readBackup, KEYS: KEYS };

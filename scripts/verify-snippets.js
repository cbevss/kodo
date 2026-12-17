'use strict';
/* Dev tool: runs the "what does this print" snippets for languages whose interpreter is installed
   and reports any whose real output differs from the answer in the course. Run: node scripts/verify-snippets.js */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawnSync } = require('child_process');
const src = path.join(__dirname, '..', 'src');
require(path.join(src, 'js', 'util.js'));
const K = globalThis.K;
fs.readdirSync(path.join(src, 'content')).forEach((f) => require(path.join(src, 'content', f)));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kodo-verify-'));
const RUN = {
  python: { ext: 'py', cmd: ['python'] },
  javascript: { ext: 'js', cmd: ['node'] },
  typescript: { ext: 'ts', cmd: ['node', '--no-warnings'] },
  bash: { ext: 'sh', cmd: ['bash'] },
  ruby: { ext: 'rb', cmd: ['ruby'] },
  php: { ext: 'php', cmd: ['php'], pre: '<?php\n' },
  rust: { ext: 'rs', cmd: ['rustc'], wrap: (c) => { const p = c.split('// in main:\n'); return p.length > 1 ? '#![allow(warnings)]\n' + p[0] + '\nfn main() {\n' + p[1] + '\n}\n' : (/^fn main/m.test(c) ? c : '#![allow(warnings)]\nfn main() {\n' + c + '\n}\n'); }, compiled: true },
  java: { ext: 'java', cmd: ['java'], wrap: (c) => { const p = c.split('// in main:\n'); const pre = p.length > 1 ? p[0] : ''; const body = p.length > 1 ? p[1] : c; const inside = /^static/.test(pre); return (inside ? '' : pre) + '\npublic class Main {\n' + (inside ? pre : '') + '\npublic static void main(String[] args) {\n' + body + '\n}\n}\n'; }, fixed: 'Main.java' }
};
const only = process.argv[2];
let bad = 0; let ran = 0; let skipped = 0;
for (const id of Object.keys(RUN)) {
  if (only && only !== id) continue;
  const r = RUN[id];
  const probe = spawnSync(r.cmd[0], ['--version'], { encoding: 'utf8' });
  if (probe.error) { console.log(id + ': interpreter not installed, skipped'); continue; }
  K.courses[id].units.forEach((u, ui) => (u.sn || []).forEach((s, si) => {
    if (s.o == null) return;
    const file = path.join(tmp, r.fixed || (id + '_' + ui + '_' + si + '.' + r.ext));
    fs.writeFileSync(file, r.wrap ? r.wrap(s.c) : (r.pre || '') + s.c + '\n');
    let res = spawnSync(r.cmd[0], r.cmd.slice(1).concat(file), { encoding: 'utf8', cwd: tmp, timeout: 60000 });
    if (r.compiled && res.status === 0) res = spawnSync(file.replace(/\.rs$/, process.platform === 'win32' ? '.exe' : ''), [], { encoding: 'utf8', cwd: tmp, timeout: 20000 });
    const got = (res.stdout || '').replace(/\r/g, '').replace(/\s+$/, '');
    ran++;
    if (res.status !== 0 && !got) { skipped++; console.log('  ? ' + id + ' u' + (ui + 1) + ' could not run: ' + JSON.stringify(s.c.slice(0, 50)) + ' :: ' + (res.stderr || '').split('\n').filter(Boolean).pop()); return; }
    if (got !== String(s.o).replace(/\s+$/, '')) { bad++; console.log('  X ' + id + ' u' + (ui + 1) + ': expected ' + JSON.stringify(s.o) + ' got ' + JSON.stringify(got) + '  <-  ' + JSON.stringify(s.c)); }
  }));
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('ran ' + ran + ' snippets, ' + bad + ' mismatched, ' + skipped + ' could not run');

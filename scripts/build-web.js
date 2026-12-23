'use strict';
/* Builds the folder that kodofox.com serves:
     web-dist/        the download site (from site/)
     web-dist/app/    Kodo itself, running in the browser (from src/)
   Run by Cloudflare on every push to main (see wrangler.jsonc), or by hand: npm run build:web */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'web-dist');

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'site'), out, { recursive: true });
fs.cpSync(path.join(root, 'src'), path.join(out, 'app'), { recursive: true });

for (const f of ['index.html', 'styles.css', 'site.js', '_headers', 'app/index.html', 'app/styles.css', 'app/js/app.js', 'app/manifest.webmanifest', 'app/assets/icon-180.png', 'app/assets/icon-192.png', 'app/assets/icon-512.png', 'app/assets/icon-maskable-512.png']) {
  if (!fs.existsSync(path.join(out, f))) { console.error('web build is missing ' + f); process.exit(1); }
}
let files = 0; let bytes = 0;
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { files++; bytes += fs.statSync(p).size; } } };
walk(out);
console.log('OK: web build, ' + files + ' files, ' + (bytes / 1048576).toFixed(1) + ' MB in web-dist/');

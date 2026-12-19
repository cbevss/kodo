'use strict';
/* Rewrites the content script tags in src/index.html from the files in src/content, sections in number order.
   Run after adding a section file: node scripts/link-content.js */
const fs = require('fs'); const path = require('path');
const src = path.join(__dirname, '..', 'src'); const file = path.join(src, 'index.html');
let html = fs.readFileSync(file, 'utf8');
const lines = html.split('\n'); const isTag = (l) => /<script src="content\/[^"]+"><\/script>/.test(l);
const first = lines.findIndex(isTag); if (first < 0) throw new Error('no content script tags found');
const order = []; lines.filter(isTag).forEach((l) => { const id = l.match(/content\/([^."]+)/)[1]; if (!order.includes(id)) order.push(id); });
const files = fs.readdirSync(path.join(src, 'content')).filter((f) => f.endsWith('.js'));
files.forEach((f) => { const id = f.split('.')[0]; if (!order.includes(id)) order.push(id); });
const indent = lines[first].match(/^\s*/)[0]; const out = [];
order.forEach((id) => {
  if (!files.includes(id + '.js')) return;
  out.push(id + '.js');
  files.filter((f) => f.split('.')[0] === id && f.split('.').length === 3).sort((a, b) => Number(a.split('.')[1]) - Number(b.split('.')[1])).forEach((f) => out.push(f));
});
const rest = lines.filter((l) => !isTag(l));
rest.splice(first, 0, ...out.map((f) => indent + '<script src="content/' + f + '"></script>'));
fs.writeFileSync(file, rest.join('\n'));
console.log('index.html now loads ' + out.length + ' content files');

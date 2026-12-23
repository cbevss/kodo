'use strict';
/* Dev tool: renders the icons a phone uses when Kodo is added to the home screen. Run with: npx electron scripts/web-icons.js
   Phones cut the corners themselves, so these fill the whole square; the maskable one keeps the fox inside the safe middle. */
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 512, height: 512, useContentSize: true, show: false, frame: false, webPreferences: { sandbox: true } });
  await win.loadFile(path.join(__dirname, 'icon.html'));
  const dir = path.join(__dirname, '..', 'src', 'assets');
  const render = async (css, sizes) => {
    const key = await win.webContents.insertCSS(css);
    await new Promise((r) => setTimeout(r, 400));
    const img = await win.webContents.capturePage();
    for (const [name, px] of sizes) { fs.writeFileSync(path.join(dir, name), img.resize({ width: px, height: px, quality: 'best' }).toPNG()); console.log('wrote ' + name); }
    await win.webContents.removeInsertedCSS(key);
  };
  const full = 'html, body { background: #6d3fe0 !important; } .tile { inset: 0 !important; border-radius: 0 !important; }';
  await render(full, [['icon-180.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]);
  await render(full + ' .tile { box-shadow: none !important; } svg { transform: scale(.74); margin-top: 8px !important; }', [['icon-maskable-512.png', 512]]);
  app.exit(0);
});

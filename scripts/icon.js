'use strict';
/* Dev tool: renders the app icon from the mascot SVG. Run with: npm run icon */
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 512, height: 512, useContentSize: true, show: false, frame: false, transparent: true, webPreferences: { sandbox: true } });
  await win.loadFile(path.join(__dirname, 'icon.html'));
  await new Promise((r) => setTimeout(r, 500));
  const img = (await win.webContents.capturePage()).resize({ width: 512, height: 512, quality: 'best' });
  const png = img.toPNG();
  const root = path.join(__dirname, '..');
  fs.mkdirSync(path.join(root, 'build'), { recursive: true });
  fs.writeFileSync(path.join(root, 'build', 'icon.png'), png);
  fs.writeFileSync(path.join(root, 'src', 'assets', 'icon.png'), img.resize({ width: 256, height: 256, quality: 'best' }).toPNG());
  console.log('icon written: ' + png.length + ' bytes');
  app.exit(0);
});

'use strict';
/* Dev tool: renders the fox for the Android app icon. Run with: npx electron scripts/android-icons.js
   Android puts it on the purple background and cuts the shape, so the fox stays inside the middle two thirds. */
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 512, height: 512, useContentSize: true, show: false, frame: false, transparent: true, webPreferences: { sandbox: true } });
  await win.loadFile(path.join(__dirname, 'icon.html'));
  await win.webContents.insertCSS('.tile { inset: 0 !important; border-radius: 0 !important; background: none !important; box-shadow: none !important; } svg { transform: scale(.74); margin-top: 8px !important; }');
  await new Promise((r) => setTimeout(r, 400));
  const img = await win.webContents.capturePage();
  /* 108dp at each screen density */
  for (const [name, px] of [['mdpi', 108], ['hdpi', 162], ['xhdpi', 216], ['xxhdpi', 324], ['xxxhdpi', 432]]) {
    const dir = path.join(__dirname, '..', 'android', 'res', 'mipmap-' + name); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'ic_foreground.png'), img.resize({ width: px, height: px, quality: 'best' }).toPNG()); console.log('wrote ' + name);
  }
  app.exit(0);
});

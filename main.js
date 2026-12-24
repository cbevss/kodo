'use strict';
const { app, BrowserWindow, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const updates = require('./updater');

let win = null;

const CUSTOM_BAR = process.platform === 'win32'; const BAR_H = 34;
const HEX = /^#[0-9a-f]{6}$/i;
/* the page reports its bar colours whenever the theme changes; anything that is not a plain colour is ignored */
ipcMain.handle('kodo:titlebar', (_e, c) => {
  if (!CUSTOM_BAR || !win || !c || !HEX.test(c.color) || !HEX.test(c.symbol)) return false;
  win.setTitleBarOverlay({ color: c.color, symbolColor: c.symbol, height: BAR_H }); return true;
});

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#14121f',
    title: 'Kodo',
    icon: path.join(__dirname, 'src', 'assets', 'icon.png'),
    autoHideMenuBar: true,
    /* Windows: Kodo draws its own title bar in the colours of the theme; the system only adds the three window buttons */
    ...(CUSTOM_BAR ? { titleBarStyle: 'hidden', titleBarOverlay: { color: '#ffffff', symbolColor: '#2c2e36', height: BAR_H } } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.on('closed', () => { win = null; });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    if (process.platform === 'win32') app.setAppUserModelId('io.github.cbevss.kodo');
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}

ipcMain.handle('kodo:version', () => app.getVersion());
updates.start(app, ipcMain, () => win);

ipcMain.handle('kodo:export', async (_e, text) => {
  if (typeof text !== 'string' || text.length > 5000000) return { ok: false };
  const r = await dialog.showSaveDialog(win, {
    title: 'Export Kodo progress',
    defaultPath: 'kodo-progress.json',
    filters: [{ name: 'Kodo save', extensions: ['json'] }]
  });
  if (r.canceled || !r.filePath) return { ok: false };
  try { fs.writeFileSync(r.filePath, text, 'utf8'); return { ok: true }; }
  catch (err) { return { ok: false, error: String(err.message || err) }; }
});

ipcMain.handle('kodo:import', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Import Kodo progress',
    properties: ['openFile'],
    filters: [{ name: 'Kodo save', extensions: ['json'] }]
  });
  if (r.canceled || !r.filePaths.length) return { ok: false };
  try {
    const st = fs.statSync(r.filePaths[0]);
    if (st.size > 5000000) return { ok: false, error: 'File too large' };
    return { ok: true, text: fs.readFileSync(r.filePaths[0], 'utf8') };
  } catch (err) { return { ok: false, error: String(err.message || err) }; }
});

'use strict';
/* Auto update. Kodo downloads new versions from its GitHub releases and installs them when the learner
   restarts (or the next time they close the app). Nothing is installed in the middle of a lesson.

   The window asks for every check (kodo:update-check), so the "Update automatically" setting, which lives
   in the learner's save, decides whether Kodo ever contacts GitHub.

   Where it works:
     Windows installer   downloads and installs
     Linux AppImage      downloads and replaces the AppImage
     Linux .deb          tells the learner a new version exists (replacing a system package needs their password)
     npm start           off

   createUpdater takes its parts as arguments so scripts/test-updater.js can drive it without Electron. */

const RELEASES = 'https://github.com/cbevss/kodo/releases/latest';
const RECHECK_MS = 6 * 60 * 60 * 1000;
const MIN_GAP_MS = 60 * 1000;

const newer = (a, b) => {
  const pa = String(a).split('-')[0].split('.').map(Number); const pb = String(b).split('-')[0].split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0; }
  return false;
};

/* what the learner is told when a check fails: never a stack trace or a URL */
const plain = (err) => {
  const m = String((err && (err.message || err.code)) || err || '');
  if (/ENOTFOUND|ENETUNREACH|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED|ERR_NETWORK|net::/i.test(m)) return 'Kodo could not reach GitHub. It will try again later.';
  if (/404|latest.*yml|Cannot find/i.test(m)) return 'The newest release has no update file yet. Kodo will try again later.';
  if (/sha512|checksum|signature/i.test(m)) return 'The download did not match the release, so it was thrown away.';
  if (/EACCES|EPERM|read-only/i.test(m)) return 'Kodo is not allowed to replace its own files here. Download the new version from GitHub instead.';
  return 'The update check failed. Kodo will try again later.';
};

const createUpdater = (o) => {
  /* o: { version, mode: 'auto' | 'notify' | 'off', autoUpdater, send(state), fetchLatest(), now(), setInterval(fn, ms) } */
  const now = o.now || Date.now;
  let state = { state: o.mode === 'off' ? 'off' : 'idle', current: o.version, version: null, percent: 0, message: '', mode: o.mode, checkedAt: 0 };
  let last = 0; let timer = null; let wantsAuto = false;
  const set = (patch) => { state = Object.assign({}, state, patch); try { o.send(state); } catch (e) { /* window gone */ } return state; };
  const busy = () => state.state === 'checking' || state.state === 'downloading';

  if (o.mode === 'auto') {
    const u = o.autoUpdater;
    u.autoDownload = true;
    u.autoInstallOnAppQuit = true;
    u.allowDowngrade = false;
    u.allowPrerelease = false;
    u.on('checking-for-update', () => set({ state: 'checking', message: '' }));
    u.on('update-available', (info) => set({ state: 'downloading', version: info && info.version, percent: 0 }));
    u.on('update-not-available', () => set({ state: 'none', version: null, checkedAt: now() }));
    u.on('download-progress', (p) => set({ state: 'downloading', percent: Math.max(0, Math.min(100, Math.round((p && p.percent) || 0))) }));
    u.on('update-downloaded', (info) => set({ state: 'ready', version: (info && info.version) || state.version, percent: 100, checkedAt: now() }));
    u.on('error', (err) => { if (state.state !== 'ready') set({ state: 'error', message: plain(err), checkedAt: now() }); });
  }

  const check = async (manual) => {
    if (o.mode === 'off') return state;
    if (state.state === 'ready' || busy()) return state;
    if (!manual && now() - last < MIN_GAP_MS) return state;
    last = now();
    if (o.mode === 'notify') {
      set({ state: 'checking', message: '' });
      try {
        const v = String(await o.fetchLatest() || '').replace(/^v/, '');
        if (!/^\d+\.\d+\.\d+/.test(v)) throw new Error('404');
        return newer(v, o.version) ? set({ state: 'manual', version: v, checkedAt: now() }) : set({ state: 'none', version: null, checkedAt: now() });
      } catch (err) { return set({ state: 'error', message: plain(err), checkedAt: now() }); }
    }
    try { await o.autoUpdater.checkForUpdates(); }
    catch (err) { if (state.state !== 'ready') set({ state: 'error', message: plain(err), checkedAt: now() }); }
    return state;
  };

  /* auto: the learner's setting. While it is on, Kodo looks again every few hours. */
  const setAuto = (on) => {
    wantsAuto = !!on;
    if (o.mode === 'off') return;
    if (wantsAuto && !timer) timer = (o.setInterval || setInterval)(() => { if (wantsAuto) check(false); }, RECHECK_MS);
    if (o.mode === 'auto') o.autoUpdater.autoInstallOnAppQuit = wantsAuto || state.state === 'ready';
  };

  const install = () => {
    if (o.mode !== 'auto' || state.state !== 'ready') return false;
    o.autoUpdater.quitAndInstall(true, true);
    return true;
  };

  return { check: check, install: install, setAuto: setAuto, get: () => state };
};

/* Wires the updater into the running app. */
const start = (app, ipcMain, getWindow) => {
  let mode = 'off';
  if (app.isPackaged) {
    if (process.platform === 'win32') mode = 'auto';
    else if (process.platform === 'linux') mode = process.env.APPIMAGE ? 'auto' : 'notify';
  }
  const fetchLatest = async () => {
    const res = await fetch('https://api.github.com/repos/cbevss/kodo/releases/latest', { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Kodo' } });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()).tag_name;
  };
  const updater = createUpdater({
    version: app.getVersion(),
    mode: mode,
    autoUpdater: mode === 'auto' ? require('electron-updater').autoUpdater : null,
    fetchLatest: fetchLatest,
    send: (s) => { const w = getWindow(); if (w && !w.isDestroyed()) w.webContents.send('kodo:update', s); }
  });
  ipcMain.handle('kodo:update-state', () => updater.get());
  ipcMain.handle('kodo:update-check', (_e, arg) => {
    const a = arg && typeof arg === 'object' ? arg : {};
    if (typeof a.auto === 'boolean') updater.setAuto(a.auto);
    return updater.check(a.manual === true);
  });
  ipcMain.handle('kodo:update-auto', (_e, on) => { updater.setAuto(on === true); return updater.get(); });
  ipcMain.handle('kodo:update-install', () => updater.install());
  return updater;
};

module.exports = { createUpdater: createUpdater, start: start, newer: newer, plain: plain, RELEASES: RELEASES };

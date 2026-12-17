'use strict';
/* Checks updater.js with a stand-in for electron-updater. Part of: npm test */
const { EventEmitter } = require('events');
const { createUpdater, newer, plain } = require('../updater');
const pkg = require('../package.json');
let pass = 0; const fails = [];
const check = (n, c, x) => { if (c) pass++; else fails.push(n + (x === undefined ? '' : ' :: ' + JSON.stringify(x))); };

const fake = (script) => {
  const u = new EventEmitter(); u.checks = 0; u.installed = null;
  u.checkForUpdates = async () => { u.checks++; u.emit('checking-for-update'); await script(u); };
  u.quitAndInstall = (a, b) => { u.installed = [a, b]; };
  return u;
};
const make = (mode, script, extra) => {
  const sent = []; let t = 1000000; const timers = [];
  const u = mode === 'auto' ? fake(script) : null;
  const up = createUpdater(Object.assign({ version: '1.1.0', mode: mode, autoUpdater: u, send: (s) => sent.push(s), now: () => t, setInterval: (fn, ms) => { timers.push({ fn: fn, ms: ms }); return timers.length; } }, extra || {}));
  return { up: up, u: u, sent: sent, timers: timers, tick: (ms) => { t += ms; } };
};

(async () => {
  check('version compare', newer('1.2.0', '1.1.9') && newer('1.10.0', '1.9.0') && !newer('1.1.0', '1.1.0') && !newer('1.0.9', '1.1.0') && newer('2.0.0', '1.99.99'));

  let k = make('auto', async (u) => { u.emit('update-not-available', { version: '1.1.0' }); });
  check('settings are safe by default', k.u.autoDownload === true && k.u.allowDowngrade === false && k.u.allowPrerelease === false);
  let s = await k.up.check(false);
  check('nothing new', s.state === 'none' && k.u.checks === 1, s);
  s = await k.up.check(false);
  check('automatic checks are spaced out', k.u.checks === 1);
  s = await k.up.check(true);
  check('a manual check always runs', k.u.checks === 2);
  check('install does nothing when there is no update', k.up.install() === false && k.u.installed === null);

  k = make('auto', async (u) => { u.emit('update-available', { version: '1.2.0' }); u.emit('download-progress', { percent: 41.6 }); u.emit('download-progress', { percent: 250 }); u.emit('update-downloaded', { version: '1.2.0' }); });
  s = await k.up.check(false);
  const states = k.sent.map((x) => x.state + ':' + x.percent);
  check('download is reported step by step', states.join(' ') === 'checking:0 downloading:0 downloading:42 downloading:100 ready:100', states);
  check('ready names the new version', s.state === 'ready' && s.version === '1.2.0' && s.current === '1.1.0', s);
  await k.up.check(true);
  check('a ready update is not checked again', k.u.checks === 1);
  k.u.emit('error', new Error('late network error'));
  check('a late error does not lose a ready update', k.up.get().state === 'ready');
  check('install restarts into the installer', k.up.install() === true && k.u.installed && k.u.installed[1] === true, k.u.installed);

  k = make('auto', async (u) => { const e = new Error('getaddrinfo ENOTFOUND github.com'); u.emit('error', e); throw e; });
  s = await k.up.check(false);
  check('offline is a calm message', s.state === 'error' && /could not reach GitHub/.test(s.message) && !/ENOTFOUND|http/.test(s.message), s);
  check('no raw errors reach the learner', !/https?:|Error|stack/.test(plain(new Error('HttpError: 404 https://github.com/x/latest.yml at stack'))) && /thrown away/.test(plain(new Error('sha512 checksum mismatch'))));

  k = make('auto', async (u) => { u.emit('update-not-available', {}); });
  k.up.setAuto(false);
  check('turning it off stops install-on-quit and starts no timer', k.u.autoInstallOnAppQuit === false && k.timers.length === 0);
  k.up.setAuto(true); k.up.setAuto(true);
  check('turning it on rechecks every six hours, once', k.timers.length === 1 && k.timers[0].ms === 6 * 3600000 && k.u.autoInstallOnAppQuit === true, k.timers);
  k.tick(6 * 3600000); k.timers[0].fn(); await new Promise((r) => setImmediate(r));
  check('the timer checks', k.u.checks === 1);
  k.up.setAuto(false); k.tick(6 * 3600000); k.timers[0].fn(); await new Promise((r) => setImmediate(r));
  check('the timer stays quiet once switched off', k.u.checks === 1);

  k = make('notify', null, { fetchLatest: async () => 'v1.3.0' });
  s = await k.up.check(false);
  check('system packages are told, not replaced', s.state === 'manual' && s.version === '1.3.0' && k.up.install() === false, s);
  k = make('notify', null, { fetchLatest: async () => 'v1.1.0' });
  check('system package, nothing new', (await k.up.check(false)).state === 'none');
  k = make('notify', null, { fetchLatest: async () => { throw new Error('fetch failed: net::ERR_INTERNET_DISCONNECTED'); } });
  check('system package, offline', (await k.up.check(false)).state === 'error');
  k = make('notify', null, { fetchLatest: async () => '<html>' });
  check('system package, junk answer', (await k.up.check(false)).state === 'error');

  let called = false;
  k = make('off', null, { fetchLatest: async () => { called = true; return 'v9.0.0'; } });
  s = await k.up.check(true); k.up.setAuto(true);
  check('a development copy never checks', s.state === 'off' && !called && k.timers.length === 0 && k.up.install() === false, s);

  const pub = (pkg.build.publish || [])[0] || {};
  check('releases are read from the Kodo repository', pub.provider === 'github' && pub.owner === 'cbevss' && pub.repo === 'kodo', pub);
  check('the updater ships inside the app', pkg.build.files.includes('updater.js') && !!pkg.dependencies['electron-updater'] && !(pkg.devDependencies || {})['electron-updater']);
  const wf = require('fs').readFileSync(require('path').join(__dirname, '..', '.github', 'workflows', 'release.yml'), 'utf8');
  check('releases publish the update files', /dist\/latest\*\.yml/.test(wf) && /dist\/\*\.blockmap/.test(wf));

  if (fails.length) { console.error('UPDATER TEST FAILED (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('OK: auto update, ' + pass + ' checks passed');
})();

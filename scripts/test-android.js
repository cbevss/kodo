'use strict';
/* Checks the Android app's page bridge (android/host.js) with a stand-in for MainActivity, and that the names the
   app, the site and the release build use for the APK agree. Part of: npm test */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0; const fails = [];
const check = (n, c, x) => { if (c) pass++; else fails.push(n + (x === undefined ? '' : ' :: ' + JSON.stringify(x))); };

const make = (answers) => {
  const calls = []; let ready = null; let observer = null;
  const tag = { color: '#ffffff', getAttribute: () => tag.color };
  const w = { K: { back: () => 'went back' } }; w.window = w;
  const native = (name) => function (id, arg) { calls.push([name, arg]); const a = answers[name]; if (a) setImmediate(() => w.kodoReply(id, JSON.stringify(a))); };
  w.KodoAndroid = { version: () => '1.6.1', ready: () => calls.push(['ready']), bars: (c) => calls.push(['bars', c]), latest: native('latest'), exportSave: native('exportSave'), importSave: native('importSave'), feel: (s) => { calls.push(['feel', s]); return true; } };
  w.KodoUpdater = require('../updater');
  Object.assign(w, { setTimeout: (fn) => fn(), MutationObserver: class { constructor(fn) { observer = fn; } observe() { /* the test calls it */ } }, document: { addEventListener: (_n, fn) => { ready = fn; }, querySelector: () => tag } });
  vm.runInNewContext(read('android/host.js'), w);
  return { w: w, host: w.kodoHost, calls: calls, tag: tag, load: () => ready(), changed: () => observer() };
};

(async () => {
  let a = make({ latest: { version: 'v1.7.0' }, exportSave: { ok: true }, importSave: { ok: true, text: '{"v":1}' } });
  check('it names itself', a.host.platform === 'android' && await a.host.version() === '1.6.1');
  const seen = []; a.host.onUpdate((s) => seen.push(s.state));
  const u = await a.host.updateCheck(false, true);
  check('a newer release is announced, not installed', u.state === 'manual' && u.version === '1.7.0' && seen.join() === 'checking,manual' && await a.host.updateInstall() === false, u);
  check('export hands over the save', (await a.host.exportSave('SAVE')).ok && a.calls.some((c) => c[0] === 'exportSave' && c[1] === 'SAVE'));
  check('import returns the text', (await a.host.importSave()).text === '{"v":1}');
  check('back goes to the page', a.w.kodoBack() === 'went back');
  check('vibration goes over with its strengths', a.host.feel([[28, 0.3], [14, 0], [180, 1]]) === true && a.calls[a.calls.length - 1][1] === '[[28,77],[14,0],[180,255]]', a.calls[a.calls.length - 1]);
  a.load(); check('bars are painted, then the page is shown', JSON.stringify(a.calls.slice(-2)) === '[["bars","#ffffff"],["ready"]]', a.calls);
  a.tag.color = '#15171d'; a.changed(); check('bars follow the theme', a.calls[a.calls.length - 1][1] === '#15171d');

  a = make({ latest: { version: 'v1.6.1' } }); check('the same version is not an update', (await a.host.updateCheck(false, true)).state === 'none');
  a = make({ latest: { version: '' } }); let s = await a.host.updateCheck(false, true); check('a release with no Android file is a calm message', s.state === 'error' && /no update file yet/.test(s.message), s);
  a = make({ latest: { error: 'ERR_NETWORK' } }); s = await a.host.updateCheck(false, true); check('offline is a calm message', /could not reach GitHub/.test(s.message), s);

  const w = {}; vm.runInNewContext(read('android/host.js'), { window: w }); check('it does nothing outside the Android app', !w.kodoHost);

  const java = read('android/java/com/kodofox/app/MainActivity.java'); const build = read('scripts/build-android.js');
  check('download link matches the release file', a.host.downloadUrl('1.7.0') === 'https://github.com/cbevss/kodo/releases/download/v1.7.0/Kodo-1.7.0-android.apk' && build.includes("'Kodo-' + pkg.version + '-android'"));
  check('app, site and release look for the same file', java.includes('APK_SUFFIX = "-android.apk"') && read('site/index.html').includes('data-asset="-android.apk"') && read('site/site.js').includes("'-android.apk'") && read('.github/workflows/release.yml').includes('dist/*-android.apk'));
  check('package name and storage address never change', read('android/AndroidManifest.xml').includes('package="com.kodofox.app"') && java.includes('HOST = "appassets.androidplatform.net"'));
  check('the signing fingerprint is there', /^[0-9a-f]{64}$/.test(read('android/signing-cert.sha256').trim()));

  if (fails.length) { console.error('FAILED\n' + fails.join('\n')); process.exit(1); }
  console.log('OK: ' + pass + ' Android checks passed');
})();

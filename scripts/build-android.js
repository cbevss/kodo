'use strict';
/* Builds dist/Kodo-<version>-android.apk from src/ and android/. Run with: npm run dist:android
   Uses Google's command line tools directly, so there is no Gradle project and nothing extra to install:
     ANDROID_HOME              the Android SDK, with platforms/android-36 and build-tools/36.0.0
     JAVA_HOME                 a JDK, 17 or newer
     KODO_ANDROID_KEYSTORE     the signing key (docs/ANDROID.md says how it is kept)
     KODO_ANDROID_KEY_PASSWORD its password
   --debug builds a separate file that Chrome's developer tools can open. It must never be published. */
const cp = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const pkg = require('../package.json');
const API = 36; const MIN = 26; const TOOLS = '36.0.0';
const debug = process.argv.includes('--debug');
const die = (m) => { console.error(m); process.exit(1); };

/* 1.6.1 -> 10601. Android only installs an update whose number is higher. */
const versionCode = (v) => { const p = v.split('.').map(Number); if (p.length !== 3 || p.some((n) => !(n >= 0 && n < 100))) die('cannot number version ' + v); return p[0] * 10000 + p[1] * 100 + p[2]; };

const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || die('Set ANDROID_HOME to the Android SDK folder.');
const key = process.env.KODO_ANDROID_KEYSTORE; const pass = process.env.KODO_ANDROID_KEY_PASSWORD;
if (!key || !pass) die('Set KODO_ANDROID_KEYSTORE and KODO_ANDROID_KEY_PASSWORD. An APK cannot be installed unless it is signed.');
const win = process.platform === 'win32'; const exe = win ? '.exe' : '';
const bt = path.join(sdk, 'build-tools', TOOLS); const androidJar = path.join(sdk, 'platforms', 'android-' + API, 'android.jar');
for (const f of [path.join(bt, 'aapt2' + exe), androidJar, key]) if (!fs.existsSync(f)) die('missing ' + f);
const jdk = (name) => (process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', name + exe) : name);
const run = (cmd, args, opts) => { const r = cp.spawnSync(cmd, args, Object.assign({ encoding: 'utf8' }, opts)); if (r.error || r.status !== 0) die(path.basename(cmd) + ' failed\n' + (r.error || '') + (r.stdout || '') + (r.stderr || '')); return r.stdout; };
const list = (dir, ext) => fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(ext)).map((f) => path.join(dir, f));

const work = path.join(root, 'dist', 'android'); fs.rmSync(work, { recursive: true, force: true });
const at = (...p) => path.join(work, ...p); for (const d of ['assets', 'classes', 'dex']) fs.mkdirSync(at(d), { recursive: true });

/* the page: src/ as it is, plus the two scripts that stand in for the desktop shell */
const www = at('assets', 'www'); fs.cpSync(path.join(root, 'src'), www, { recursive: true });
fs.copyFileSync(path.join(root, 'android', 'host.js'), path.join(www, 'js', 'host.js'));
fs.writeFileSync(path.join(www, 'js', 'updater.js'), 'window.KodoUpdater = (function () { const module = { exports: {} };\n' + fs.readFileSync(path.join(root, 'updater.js'), 'utf8') + '\nreturn module.exports; })();\n');
const page = fs.readFileSync(path.join(www, 'index.html'), 'utf8'); const first = '<script src="js/util.js"></script>';
if (page.split(first).length !== 2) die('src/index.html no longer starts with js/util.js');
fs.writeFileSync(path.join(www, 'index.html'), page.replace(first, '<script src="js/updater.js"></script>\n  <script src="js/host.js"></script>\n  ' + first));

/* resources and manifest */
run(path.join(bt, 'aapt2' + exe), ['compile', '--dir', path.join(root, 'android', 'res'), '-o', at('res.zip')]);
run(path.join(bt, 'aapt2' + exe), ['link', '-I', androidJar, '--manifest', path.join(root, 'android', 'AndroidManifest.xml'),
  '--min-sdk-version', String(MIN), '--target-sdk-version', String(API), '--version-code', String(versionCode(pkg.version)), '--version-name', pkg.version,
  ...(debug ? ['--debug-mode'] : []), '-o', at('app.apk'), at('res.zip')]);

/* code */
run(jdk('javac'), ['-nowarn', '-Xlint:-options', '--release', '17', '-encoding', 'UTF-8', '-classpath', androidJar, '-d', at('classes'), ...list(path.join(root, 'android', 'java'), '.java')]);
run(jdk('java'), ['-cp', path.join(bt, 'lib', 'd8.jar'), 'com.android.tools.r8.D8', debug ? '--debug' : '--release', '--min-api', String(MIN), '--lib', androidJar, '--output', at('dex'), ...list(at('classes'), '.class')]);
/* the page is added here, not by aapt2: on Windows aapt2 stores it under names with backslashes, which Android cannot open */
run(jdk('jar'), ['uMf', at('app.apk'), '-C', at('dex'), 'classes.dex', '-C', work, 'assets']);
const inside = run(jdk('jar'), ['tf', at('app.apk')]).split(/\r?\n/);
for (const f of ['classes.dex', 'resources.arsc', 'assets/www/index.html', 'assets/www/js/host.js', 'assets/www/content/python.1.js']) if (!inside.includes(f)) die('the APK is missing ' + f);

/* line up, sign, and check the result */
const out = path.join(root, 'dist', 'Kodo-' + pkg.version + '-android' + (debug ? '-debug' : '') + '.apk');
run(path.join(bt, 'zipalign' + exe), ['-f', '4', at('app.apk'), at('aligned.apk')]);
const signer = path.join(bt, 'lib', 'apksigner.jar');
run(jdk('java'), ['-jar', signer, 'sign', '--ks', key, '--ks-pass', 'env:KODO_ANDROID_KEY_PASSWORD', '--v1-signing-enabled', 'false', '--v2-signing-enabled', 'true', '--v3-signing-enabled', 'true', '--v4-signing-enabled', 'false', '--out', out, at('aligned.apk')]);
const cert = (run(jdk('java'), ['-jar', signer, 'verify', '--print-certs', out]).match(/certificate SHA-256 digest: ([0-9a-f]{64})/) || [])[1];
const want = fs.readFileSync(path.join(root, 'android', 'signing-cert.sha256'), 'utf8').trim();
if (cert !== want) { fs.rmSync(out); die('Signed with the wrong key, so phones would refuse this as an update.\n  expected ' + want + '\n  got      ' + cert); }
fs.rmSync(work, { recursive: true, force: true });
console.log('OK: ' + path.relative(root, out) + ', ' + (fs.statSync(out).size / 1048576).toFixed(1) + ' MB, version ' + pkg.version + ' (' + versionCode(pkg.version) + ')');

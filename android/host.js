'use strict';
/* The Android app's version of preload.js: gives the page window.kodoHost, backed by MainActivity.java.
   scripts/build-android.js packs this file and updater.js into the app and loads them before Kodo's own scripts. */
(function () {
  const N = window.KodoAndroid;
  if (!N) return;

  /* questions Android answers later: each has a number, and MainActivity calls kodoReply with it */
  let seq = 0; const waiting = {};
  window.kodoReply = (id, json) => { const done = waiting[id]; delete waiting[id]; if (done) done(JSON.parse(json)); };
  const ask = (name, arg) => new Promise((resolve) => { const id = ++seq; waiting[id] = resolve; N[name](id, arg || ''); });

  const listeners = [];
  const updater = window.KodoUpdater.createUpdater({
    version: N.version(),
    mode: 'notify',
    send: (s) => listeners.forEach((fn) => fn(s)),
    fetchLatest: async () => { const r = await ask('latest'); if (r.error) throw new Error(r.error); return r.version; }
  });

  window.kodoHost = {
    platform: 'android',
    version: () => Promise.resolve(N.version()),
    exportSave: (text) => ask('exportSave', text),
    importSave: () => ask('importSave'),
    /* steps of [ms, strength 0 to 1]; false when the phone's motor has only one strength, and the page then does it its own way */
    feel: (steps) => N.feel(JSON.stringify(steps.map((s) => [s[0], Math.round(s[1] * 255)]))),
    updateState: () => Promise.resolve(updater.get()),
    updateCheck: (auto, manual) => { updater.setAuto(auto === true); return updater.check(manual === true); },
    updateAuto: (on) => { updater.setAuto(on === true); return Promise.resolve(updater.get()); },
    updateInstall: () => Promise.resolve(false),
    downloadUrl: (v) => 'https://github.com/cbevss/kodo/releases/download/v' + v + '/Kodo-' + v + '-android.apk',
    onUpdate: (fn) => { listeners.push(fn); }
  };
  window.kodoBack = () => window.K.back();

  /* the phone's status and navigation bars take the page's colour, which app.js keeps in the theme-color tag */
  document.addEventListener('DOMContentLoaded', () => {
    const tag = document.querySelector('meta[name="theme-color"]');
    const paint = () => N.bars(tag.getAttribute('content'));
    new MutationObserver(paint).observe(tag, { attributes: true });
    setTimeout(() => { paint(); N.ready(); }, 0);
  });
})();

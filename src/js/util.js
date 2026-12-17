'use strict';
/* Kodo core namespace + small helpers. Loaded first. */
(function (root) {
  const K = root.K = { courses: {}, order: [] };

  K.h = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  K.hash = (str) => {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };

  K.rng = (seed) => {
    let a = K.hash(String(seed)) || 1;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  K.shuffle = (arr, rnd) => {
    const a = arr.slice(); const r = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  K.pick = (arr, rnd) => arr[Math.floor((rnd || Math.random)() * arr.length)];

  const pad = (n) => String(n).padStart(2, '0');
  K.dayStr = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  K.now = () => Date.now();
  K.today = () => K.dayStr(new Date(K.now()));
  K.parseDay = (s) => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  K.dayDiff = (a, b) => Math.round((K.parseDay(a) - K.parseDay(b)) / 86400000);
  K.addDays = (s, n) => { const d = K.parseDay(s); d.setDate(d.getDate() + n); return K.dayStr(d); };
  K.weekStart = (s) => {
    const d = K.parseDay(s || K.today());
    const off = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - off);
    return K.dayStr(d);
  };
  K.monthId = () => K.today().slice(0, 7);

  K.fmt = (n) => Number(n).toLocaleString('en-US');
  K.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  K.dur = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ':' + pad(s % 60);
  };

  /* Split a line of code into tokens for the "arrange" exercise. */
  K.tokens = (code) => code.match(
    /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|[A-Za-z_$@#][\w$]*|\d+(?:\.\d+)?|==|!=|<=|>=|=>|->|::|\+\+|--|&&|\|\||:=|\+=|-=|\*=|<<|>>|\S/g) || [];
  K.normCode = (code) => K.tokens(String(code).trim()).join('\u0001');

  const ICONS = {
    flame: '<path d="M12 2c1 4 5 5.5 5 10.5A5 5 0 0 1 7 12.5c0-2 1-3 1.5-4.5C10 9 10.5 10 11 10.5 11.5 8 10.5 5 12 2z"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9z"/>',
    heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    trophy: '<path d="M7 3h10v3h3v3a4 4 0 0 1-4 4h-.5A5 5 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A5 5 0 0 1 8.5 13H8a4 4 0 0 1-4-4V6h3z"/>',
    home: '<path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3z"/>',
    target: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="12" cy="12" r="4"/>',
    shop: '<path d="M4 4h16l1 5a3 3 0 0 1-2 2.8V20H5v-8.2A3 3 0 0 1 3 9zm4 9v4h8v-4z" fill-rule="evenodd"/>',
    user: '<circle cx="12" cy="8" r="4.5"/><path d="M3 21c0-5 4-8 9-8s9 3 9 8z"/>',
    gear: '<path d="M10 2h4l.6 2.6 1.7.7 2.3-1.4 2.8 2.8-1.4 2.3.7 1.7L23 11v4l-2.3.3-.7 1.7 1.4 2.3-2.8 2.8-2.3-1.4-1.7.7L14 24h-4l-.6-2.6-1.7-.7-2.3 1.4-2.8-2.8L4 17l-.7-1.7L1 15v-4l2.3-.3L4 9 2.6 6.7l2.8-2.8 2.3 1.4 1.7-.7zm2 7.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" fill-rule="evenodd" transform="translate(1.1 0.1) scale(.91)"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 1 .2A3 3 0 0 1 13 4h7v15h-7l-1 1-1-1H4zm2 2v11h5V6zm7 0v11h5V6z" fill-rule="evenodd"/>',
    check: '<path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
    lock: '<path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm3 0h4V7a2 2 0 0 0-4 0z" fill-rule="evenodd"/>',
    star: '<path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z"/>',
    chest: '<path d="M3 11V9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v2z"/><path d="M3 12.5h7V15h4v-2.5h7V20H3z"/>',
    x: '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    dumbbell: '<path d="M2 9h3v6H2zm4-3h3v12H6zm9 0h3v12h-3zm4 3h3v6h-3zM9 10.5h6v3H9z"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/>',
    clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 7v5.5l3.5 2" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    swap: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  K.icon = (name, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';

  K.course = (def) => { K.courses[def.id] = def; K.order.push(def.id); };

  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);

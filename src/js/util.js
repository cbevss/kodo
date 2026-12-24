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

  /* may things move? off in Settings, or when the device asks for less motion */
  K.moves = () => !document.documentElement.classList.contains('no-motion') && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  K.fmt = (n) => Number(n).toLocaleString('en-US');
  K.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  K.dur = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ':' + pad(s % 60);
  };

  /* Split a line of code into tokens for the "arrange" exercise. */
  K.tokens = (code) => code.match(
    /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|[A-Za-z_$@#][\w$]*|\d+(?:\.\d+)?|==|!=|<=|>=|=>|->|::|\+\+|--|&&|\|\||:=|\+=|-=|\*=|<<|>>|\S/g) || [];
  /* phone keyboards turn quotes, dashes, dots and spaces into typographic ones; read them as what was meant */
  K.plainPunct = (s) => String(s).replace(/[\u2018\u2019\u201a\u201b]/g, "'").replace(/[\u201c-\u201f]/g, '"').replace(/\u2014/g, '--').replace(/\u2013/g, '-').replace(/\u2026/g, '...').replace(/\u00a0/g, ' ');
  K.normCode = (code) => K.tokens(K.plainPunct(code).trim()).join('\u0001');

  /* One icon system: 24 grid, 2px round stroke, no fills. */
  const ICONS = {
    flame: '<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 1.6-4.6.9.9 1.5 1.8 1.9 2.6.6-2.4.1-5.4 1.5-8z"/>',
    gem: '<path d="M6 4h12l3.5 5.5L12 20.5 2.5 9.5zM2.5 9.5h19M9 4 7.5 9.5 12 20.5l4.5-11L15 4"/>',
    heart: '<path d="M12 20.5s-8-5-8-10.7A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 8 2.6c0 5.7-8 10.7-8 10.7z"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5v1a3.5 3.5 0 0 0 3.6 3.5M16 6h3.5v1a3.5 3.5 0 0 1-3.6 3.5M12 13v4M8.5 20h7M10 17h4"/>',
    home: '<path d="M4 11l8-7 8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/>',
    shop: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5"/><path d="M15.5 5.3a3.5 3.5 0 0 1 0 6.4M18 14.9c2.1.7 3.5 2.4 3.5 5.1"/>',
    gift: '<path d="M4 11h16v9.5H4zM3 7h18v4H3zM12 7v13.5"/><path d="M12 7c-1.2-3.2-5.5-3.6-5.5-1.2C6.5 7 9 7 12 7zM12 7c1.2-3.2 5.5-3.6 5.5-1.2C17.5 7 15 7 12 7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5"/>',
    gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
    book: '<path d="M12 6.5C10.5 5 8 4.5 4 4.5v14c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-14c-4 0-6.5.5-8 2zM12 6.5v14"/>',
    check: '<path d="M5 12.5 10 17.5 19 7"/>',
    notes: '<rect x="6" y="3.500" width="14" height="17" rx="2.500"/><path d="M10.500 8.500h5.500M10.500 12h5.500M10.500 15.500h3M4 8h3.500M4 12h3.500M4 16h3.500"/>',
    down: '<path d="M6 9.500l6 6 6-6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/>',
    star: '<path d="M12 3l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17.2 6.2 20.5l1.4-6.4-4.9-4.4 6.5-.7z"/>',
    chest: '<path d="M3.5 11V9A4.5 4.5 0 0 1 8 4.5h8A4.5 4.5 0 0 1 20.5 9v2M3.5 11h17v8.5h-17zM10 11v3h4v-3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    crown: '<path d="M3.5 8.5l4.3 3.8L12 5.5l4.2 6.8 4.3-3.8-1.7 10H5.2z"/>',
    regal: '<path d="M4 9l4.200 3.300L12 6.800l3.800 5.500L20 9l-1.500 7.500h-13zM5.500 20h13"/><circle cx="12" cy="4" r="1.200"/><circle cx="3.300" cy="6.500" r="1"/><circle cx="20.700" cy="6.500" r="1"/>',
    bulb: '<path d="M9 17c0-2.200-3-3.600-3-7.300a6 6 0 0 1 12 0c0 3.700-3 5.100-3 7.300zM9.500 20.500h5M12 17v-4.500M10 10.500l2 2 2-2"/>',
    medal: '<path d="M8.500 3l3.500 6 3.500-6M5 3l4 7M19 3l-4 7"/><circle cx="12" cy="15" r="5.700"/><path d="M11 13.700l1.300-.900v4.700"/>',
    rocket: '<path d="M12 2.800c3 2.200 4.300 5.300 4.300 8.700L15 16H9l-1.300-4.500c0-3.400 1.300-6.500 4.300-8.700zM7.900 12L5 15v3.500L9 16M16.100 12l2.900 3v3.500L15 16M12 18.500V21.500"/><circle cx="12" cy="9.500" r="1.700"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
    shield: '<path d="M12 3l7.5 2.8v5.4c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.800z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.600 9M19.800 7.500l-15.600 9"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
    swap: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>',
    map: '<path d="M3 6l6-2.500 6 2.500 6-2.500v14.500l-6 2.500-6-2.500-6 2.500zM9 3.500v14.500M15 6v14.500"/>',
    play: '<path d="M8.500 5.500v13l10.500-6.500z"/>'
  };
  K.icon = (name, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';

  K.course = (def) => { def.sections = []; def.units = []; K.courses[def.id] = def; K.order.push(def.id); };
  /* A section is a run of units. Units are numbered through the whole course; each remembers its section. */
  K.section = (id, sec) => {
    const c = K.courses[id]; if (!c) return;
    sec.first = c.units.length; c.sections.push(sec);
    sec.units.forEach((u) => { u.sec = c.sections.length - 1; c.units.push(u); });
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);

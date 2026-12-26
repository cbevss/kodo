'use strict';
/* The streak flame, drawn on a canvas. Every frame is worked out from the time alone, so the picture, the sound (sfx.js)
   and the vibration all follow the one clock in K.FIRE and can be checked at any moment of it. */
(function (K) {
  /* Seconds from the start of the scene. The grey flame squashes flat and warms up, leaps into the air as a whirl of fire,
     lands (the number changes here), springs up tall, and has settled into a gentle sway by the time it is lit. */
  K.FIRE = { squash: 0.6, leap: 1.02, land: 1.72, spring: 1.96, settle: 2.5, lit: 3.1 };
  /* the friends' flames do the same in small, one after another; kindleAt is the moment each one lands */
  K.KINDLE = { first: 0.35, gap: 0.5, wind: 0.46, settle: 0.8 };
  K.kindleAt = (i) => K.KINDLE.first + i * K.KINDLE.gap + K.KINDLE.wind;

  const TAU = Math.PI * 2;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const part = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = (p) => p * p * (3 - 2 * p);
  const mix = (a, b, p) => a + (b - a) * p;

  /* the flame from art.js, a teardrop for its hottest part, and the flat shapes both have while squashed; all start at the
     top and run round the same way, so any one can turn into another */
  const OUTER = 'M17 1c1 6 9 9 9 18a10 10 0 0 1-20 1c0-5 3-7 4-11 2 1 3 3 3.500 5C16 10 17 6 17 1z';
  const INNER = 'M16.500 14c.500 3 4.500 5 4.500 9a5 5 0 0 1-10 0c0-3 2-4 2.500-6 1 .5 1.500 1 2 2 .7-1.500 1-3 1-5z';
  const DROP = 'M16 1c1.500 8 7.500 12 7.500 20a7.500 8.500 0 0 1-15 0c0-8 6-12 7.500-20z';
  const PILL = 'M16 16.500h6a6.500 6.500 0 0 1 0 13h-12a6.500 6.500 0 0 1 0-13z';
  const BLOB = 'M16 19.500h2a3.700 3.700 0 0 1 0 7.400h-4a3.700 3.700 0 0 1 0-7.400z';
  const N = 84; const BASE = 29.5; const TALL = 28.5;
  const sample = (d) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const len = p.getTotalLength(); const out = [];
    for (let i = 0; i < N; i++) { const q = p.getPointAtLength((i / N) * len); out.push([(q.x - 16) / TALL, (BASE - q.y) / TALL]); }
    return out;
  };
  let shapes = null; const shape = () => (shapes || (shapes = { outer: sample(OUTER), inner: sample(INNER), drop: sample(DROP), pill: sample(PILL), blob: sample(BLOB) }));

  /* one closed outline standing on (0, 0): `pts`, turned towards `low` as f.flat goes to 1. The air moves it more the higher up it is */
  const outline = (c, pts, low, f, phase, dx) => {
    const t = f.t; const out = [];
    for (let i = 0; i < N; i++) {
      const a = pts[i]; const b = low[i]; const h = mix(a[1], b[1], f.flat); let x = mix(a[0], b[0], f.flat) + (dx || 0) * f.flat;
      const up = Math.max(0, h); const reach = Math.pow(up, 1.4);
      x += (Math.sin(up * 5.2 - t * 6.2 + phase) * 0.030 + Math.sin(up * 10 - t * 10.5 + phase * 2.3) * 0.011) * reach * f.wild + f.lean * reach;
      const y = h * (1 + Math.sin(t * 5.1 + phase + x * 7) * 0.02 * f.wild * up);
      out.push([x * f.w, -y * f.h]);
    }
    c.beginPath();
    for (let i = 0; i <= N; i++) {
      const p = out[i % N]; const q = out[(i + 1) % N]; const mx = (p[0] + q[0]) / 2; const my = (p[1] + q[1]) / 2;
      if (i === 0) c.moveTo(mx, my); else c.quadraticCurveTo(p[0], p[1], mx, my);
    }
    c.closePath();
  };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const blend = (a, b, p) => 'rgb(' + a.map((v, i) => Math.round(mix(v, b[i], p))).join() + ')';
  const HOT = { foot: rgb('#ff9a24'), body: rgb('#ff7a1f'), tip: rgb('#f9500f'), heart: rgb('#ffd23f'), dawn: rgb('#ffc02e') };
  /* grey turns to amber first and only then to its own colour: straight from grey to orange looks like mud */
  const heat = (cold, hot, p) => (p < 0.45 ? blend(cold, HOT.dawn, p / 0.45) : blend(HOT.dawn, hot, (p - 0.45) / 0.55));

  /* the whole flame. warm: 0 is the grey, unlit flame and 1 is fire. tone: the two greys, which follow the theme */
  const flame = (c, x, y, S, f, tone, seed) => {
    const P = shape(); const s = seed || 0; const g = Object.assign({}, f, { w: f.w * S, h: f.h * S });
    c.save(); c.translate(x, y - f.lift * S); if (f.turn) { c.translate(0, -0.42 * g.h); c.rotate(f.turn); c.translate(0, 0.42 * g.h); }
    const fill = c.createLinearGradient(0, 0, 0, -g.h * mix(1, 0.456, f.flat)); fill.addColorStop(0, heat(tone.a, HOT.foot, f.warm)); fill.addColorStop(0.45, heat(tone.a, HOT.body, f.warm)); fill.addColorStop(1, heat(tone.a, HOT.tip, f.warm));
    c.fillStyle = fill; outline(c, P.outer, P.pill, g, s); c.fill();
    c.fillStyle = heat(tone.b, HOT.heart, f.warm); outline(c, P.inner, P.blob, Object.assign({}, g, { wild: f.wild * 1.4 }), s + 1.7, f.slosh); c.fill();
    if (f.warm > 0) { c.globalAlpha = f.warm * 0.85; c.fillStyle = '#fff6d6'; c.translate(f.slosh * f.flat * g.w, -0.06 * g.h); outline(c, P.drop, P.drop, Object.assign({}, g, { flat: 0, w: g.w * 0.25, h: g.h * mix(0.2, 0.14, f.flat), wild: f.wild * 1.3 }), s + 3.1); c.fill(); }
    c.restore();
  };

  /* A breeze: slow, uneven, never still. Two waves that do not divide into each other, so it does not look like a loop. */
  const breeze = (t, s) => Math.sin(t * 2.5 + s) * 0.085 + Math.sin(t * 4.1 + 1 + s) * 0.045;
  /* What the flame looks like at time t on the clock F. tall: how high it springs, hop: how high it leaps, both in flame heights */
  const pose = (t, F, tall, hop, seed) => {
    const f = { t: t, w: 1, h: 1, flat: 0, lift: 0, turn: 0, lean: breeze(t, seed), warm: smooth(part(t, F.squash + (F.leap - F.squash) * 0.3, F.leap - 0.02)), slosh: 0, wild: 0.5 };
    if (t < F.leap) { /* a small breath in, then down flat, wobbling and winding itself up */
      const a = t - F.squash; const inhale = Math.sin(part(a, -0.16, 0) * Math.PI) * 0.08; f.h += inhale; f.w -= inhale * 0.5;
      if (a > 0) {
        f.flat = smooth(part(a, 0, 0.11)); const wob = Math.exp(-8 * a) * Math.sin(a * 34) * 0.16; const crouch = smooth(part(t, F.leap - 0.13, F.leap - 0.01));
        f.w = 1 + wob * 0.6 + crouch * 0.12; f.h = 1 - wob - crouch * 0.2; f.lean *= 1 - f.flat; f.slosh = Math.sin(a * 19) * 0.12 * f.flat;
      }
      return f;
    }
    if (t < F.land) { /* up fast, a moment at the top, down fast; it tumbles once */
      const p = part(t, F.leap, F.land); const rise = 1 - Math.pow(1 - part(p, 0, 0.36), 3); const fall = Math.pow(part(p, 0.72, 1), 2);
      f.lift = hop * (rise - fall) + Math.sin(part(p, 0.3, 0.8) * Math.PI) * 0.05 * hop; const speed = Math.max(1 - part(p, 0, 0.2), part(p, 0.74, 0.96)); const small = mix(1, 0.6, smooth(part(p, 0, 0.22)));
      f.flat = 1 - part(p, 0, 0.1); f.h = small * (1 + speed * 0.5) * mix(0.8, 1, part(p, 0, 0.08)); f.w = small * (1 - speed * 0.18); f.turn = smooth(part(p, 0.06, 0.6)) * TAU; f.wild = 1.6; f.lean = 0;
      return f;
    }
    if (t < F.spring) { /* it lands like dough */
      const a = t - F.land; const wob = Math.exp(-7 * a) * Math.cos(a * 30) * 0.24; f.flat = mix(0.55, 0.86, part(a, 0, 0.07)); f.w = 1.12 + wob * 0.7; f.h = 0.74 - wob; f.wild = 1; f.lean = 0;
      return f;
    }
    /* up tall and roaring, then down past its own height and back, and quieter and quieter */
    const u = t - F.spring; const up = 1 - Math.pow(1 - part(u, 0, 0.12), 2); const v = Math.max(0, u - 0.3); const ring = v > 0 ? Math.exp(-6.2 * v) * Math.cos(11.5 * v) : 1;
    f.flat = 0.86 * (1 - part(u, 0, 0.1)); f.h = mix(0.74, 1 + (tall - 1) * ring, up); f.w = mix(1.12, 1 - (tall - 1) * ring * 0.34, up);
    f.wild = 0.75 + 2.6 * up * Math.exp(-2.6 * Math.max(0, u - 0.15)); f.lean *= smooth(part(u, 0.25, 1)); return f;
  };

  /* flecks of fire: short rounded strokes, flat colour, no glow */
  const FLECK = ['#ffb42e', '#ff8a1f', '#f9500f'];
  const fleck = (c, x, y, a, len, wide, tint) => { c.strokeStyle = FLECK[tint % 3]; c.lineWidth = wide; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - Math.cos(a) * len / 2, y - Math.sin(a) * len / 2); c.lineTo(x + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2); c.stroke(); };
  const rnd = K.rng('fire'); const many = (n, fn) => Array.from({ length: n }, fn);
  const FLUNG = many(12, (_, i) => ({ at: rnd() * 0.12, a: (i / 12) * TAU + rnd() * 0.4, v: 1.5 + rnd() * 1.6, life: 0.28 + rnd() * 0.3, r: 0.5 + rnd() * 0.6 }));
  const BURST = many(16, () => ({ at: rnd() * 0.14, a: -Math.PI / 2 + (rnd() - 0.5) * 1.5, v: 1.5 + rnd() * 1.9, life: 0.5 + rnd() * 0.5, r: 0.6 + rnd() * 0.7 }));
  const LOOSE = many(4, (_, i) => ({ off: i / 4 + rnd() * 0.12, x: (rnd() - 0.5) * 0.3, w: rnd() * TAU, r: 0.7 + rnd() * 0.4 }));
  const thrown = (c, list, x, y, S, s) => list.forEach((e, i) => {
    const a = s - e.at; if (a <= 0 || a >= e.life) return; const p = a / e.life; const far = e.v * (1 - Math.exp(-5 * a)) / 5 * S; const k = Math.sin(Math.min(1, p * 1.5 + 0.25) * Math.PI * 0.5) * (1 - p * p);
    fleck(c, x + Math.cos(e.a) * far, y + Math.sin(e.a) * far - a * a * 0.3 * S, e.a, 0.075 * S * e.r * k, 0.034 * S * k, i);
  });
  /* now and then a bit comes loose from the tip of the burning flame and is carried off */
  const loose = (c, x, y, S, t, f, from) => LOOSE.forEach((e, i) => {
    const turn = t / 2.3 + e.off; const p = turn % 1; if (p > 0.42 || (Math.floor(turn) - e.off) * 2.3 < from) return; const q = p / 0.42; const k = Math.sin(q * Math.PI);
    const X = x + (f.lean + e.x * q + Math.sin(q * 5 + e.w) * 0.05) * S; const Y = y - (0.98 + q * 0.5) * S; fleck(c, X, Y, -Math.PI / 2 + Math.sin(q * 5 + e.w) * 0.6, 0.05 * S * e.r * k, 0.036 * S * k, i);
  });
  /* two ribbons of fire that whirl round the flame while it is in the air: thick behind the head, gone at the tail */
  const whirl = (c, x, y, S, p) => {
    const out = smooth(part(p, 0.02, 0.26)) * (1 - smooth(part(p, 0.7, 0.96))); if (out <= 0.02) return;
    for (let j = 0; j < 2; j++) {
      const head = -0.4 + j * Math.PI + p * 9.5; const long = 2.1 * out; const M = 22; const edge = [[], []];
      for (let i = 0; i <= M; i++) {
        const u = i / M; const a = head - long * u; const r = S * (0.2 + 0.27 * out) * (1 - u * 0.16 + Math.sin(u * 7 + j) * 0.03); const wide = S * 0.062 * out * Math.min(1, u * 7 + 0.25) * Math.pow(1 - u, 0.75);
        [1, -1].forEach((side, n) => edge[n].push([x + Math.cos(a) * (r + side * wide), y + Math.sin(a) * (r + side * wide) * 0.88]));
      }
      c.fillStyle = FLECK[j]; c.beginPath(); edge[0].concat(edge[1].reverse()).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill();
    }
  };
  /* the patch the flame stands on, smaller while the flame is in the air, and the ring that runs out from it on landing */
  const floor = (c, x, y, S, f, tone) => { const k = Math.max(0.45, 1 - f.lift * 0.6); c.fillStyle = tone.floor; c.beginPath(); c.ellipse(x, y + 0.02 * S, 0.33 * S * k * mix(1, 1.25, f.flat), 0.055 * S * k, 0, 0, TAU); c.fill(); };
  const ripple = (c, x, y, S, s) => { const p = s / 0.42; if (p <= 0 || p >= 1) return; const e = 1 - Math.pow(1 - p, 3); c.globalAlpha = 1 - p; c.strokeStyle = FLECK[0]; c.lineWidth = Math.max(0.5, 0.075 * S * (1 - p)); c.beginPath(); c.ellipse(x, y, S * (0.4 + 0.6 * e), S * (0.07 + 0.13 * e), 0, 0, TAU); c.stroke(); c.globalAlpha = 1; };

  const act = (c, x, y, S, t, F, tall, hop, tone, seed, big) => {
    const f = pose(t, F, tall, hop, seed); const p = part(t, F.leap, F.land); floor(c, x, y, S, f, tone); ripple(c, x, y, S, t - F.land);
    if (big) { thrown(c, FLUNG, x, y - 0.55 * S, S, t - F.leap - 0.08); if (p > 0 && p < 1) whirl(c, x, y - (f.lift + f.h * 0.42) * S, S, p); }
    flame(c, x, y, S, f, tone, seed);
    if (t > F.spring) { thrown(c, big ? BURST : BURST.slice(0, 7), x, y - 0.85 * S, S * (big ? 1 : 1.3), t - F.spring - 0.28); if (big) loose(c, x, y, S, t, f, F.settle); }
  };
  /* The learner's own flame at time t of its scene. It never springs higher than the room above it. */
  K.drawLighting = (c, x, y, S, t, tone) => act(c, x, y, S, t, K.FIRE, Math.max(1.15, Math.min(1.62, (y - 6) / S)), 0.62, tone, 0, true);
  /* the learner's flame already burning */
  K.drawBurning = (c, x, y, S, t, tone) => act(c, x, y, S, t + 60, K.FIRE, 1, 0, tone, 0, true);
  const NEVER = { squash: 1e6, leap: 1e6 + 1, land: 1e6 + 2, spring: 1e6 + 3, settle: 1e6 + 4 };
  /* a friend's flame that lands at `at`; one that is never lit stays grey */
  K.drawKindle = (c, x, y, S, t, at, tone, seed) => {
    const w = K.KINDLE.wind; const F = at === Infinity ? NEVER : { squash: at - w, leap: at - w * 0.5, land: at, spring: at + 0.1, settle: at + 0.6 };
    act(c, x, y, S, t, F, 1.4, 0.34, tone, seed, false);
  };

  /* Runs a scene on a canvas until it leaves the page. draw(ctx, t, spot, tone) paints one frame; spot(el) gives the foot and
     the height of the flame that stands in el. still: paint the finished picture once, for learners who have motion off. */
  K.playFire = (canvas, lag, draw, still) => {
    const c = canvas.getContext('2d'); const t0 = performance.now() + lag * 1000; const SETTLED = 60; let w = 0; let h = 0; let k = 1;
    const css = getComputedStyle(canvas); const v = (n) => css.getPropertyValue(n).trim(); const tone = { a: rgb(v('--cold')), b: rgb(v('--cold2')), floor: v('--panel2') };
    const spot = (e) => { const r = e.getBoundingClientRect(); const o = canvas.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height * (BASE / 32), S: r.height * (TALL / 32) }; };
    const frame = (now) => {
      if (!canvas.isConnected) return;
      const W = canvas.clientWidth; const H = canvas.clientHeight;
      if (W !== w || H !== h) { w = W; h = H; k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / Math.max(1, W * H))); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); }
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
      draw(c, still ? SETTLED : Math.max(0, (now - t0) / 1000), spot, tone);
      if (!still) requestAnimationFrame(frame);
    };
    if (still) { frame(0); window.addEventListener('resize', function again() { if (canvas.isConnected) frame(0); else window.removeEventListener('resize', again); }); } else requestAnimationFrame(frame);
  };
})(window.K);

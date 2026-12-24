'use strict';
/* The streak fire, drawn on a canvas. Every frame is worked out from the time alone, so the picture, the sound (sfx.js)
   and the vibration all follow the one clock in K.FIRE and can be checked at any moment of it. */
(function (K) {
  /* seconds from the start of the scene: the match is struck, flares, reaches the cold flame, the flame catches, and is lit */
  K.FIRE = { strike: 0.42, flare: 0.68, touch: 1.25, caught: 1.6, lit: 2.7 };
  /* the friends' flames: a spark flies from the learner's flame to each in turn, and the flame catches when it lands */
  K.KINDLE = { first: 0.55, gap: 0.62, fly: 0.36, settle: 0.7 };
  K.kindleAt = (i) => K.KINDLE.first + i * K.KINDLE.gap + K.KINDLE.fly;

  const TAU = Math.PI * 2;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const part = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = (p) => p * p * (3 - 2 * p);
  const mix = (a, b, p) => a + (b - a) * p;

  /* the flame from art.js, and the teardrop a small fire has; both start at the tip and run round the same way */
  const OUTER = 'M17 1c1 6 9 9 9 18a10 10 0 0 1-20 1c0-5 3-7 4-11 2 1 3 3 3.500 5C16 10 17 6 17 1z';
  const INNER = 'M16.500 14c.500 3 4.500 5 4.500 9a5 5 0 0 1-10 0c0-3 2-4 2.500-6 1 .5 1.500 1 2 2 .7-1.500 1-3 1-5z';
  const DROP = 'M16 1c1.500 8 7.500 12 7.500 20a7.500 8.500 0 0 1-15 0c0-8 6-12 7.500-20z';
  const N = 84; const BASE = 29.5; const TALL = 28.5;
  const sample = (d) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const len = p.getTotalLength(); const out = [];
    for (let i = 0; i < N; i++) { const q = p.getPointAtLength((i / N) * len); out.push([(q.x - 16) / TALL, (BASE - q.y) / TALL]); }
    return out;
  };
  let shapes = null; const shape = () => (shapes || (shapes = { outer: sample(OUTER), inner: sample(INNER), drop: sample(DROP) }));

  /* one tongue of fire standing on (x, y). m turns the teardrop into Kodo's flame; waves run up it, stronger with `wild` */
  const tongue = (c, pts, f, phase) => {
    const S = shape(); const t = f.t; const out = [];
    for (let i = 0; i < N; i++) {
      const a = S.drop[i]; const b = pts[i]; const h = mix(a[1], b[1], f.m); let x = mix(a[0], b[0], f.m);
      const up = Math.max(0, h);
      x += (Math.sin(up * 6.5 - t * 9.5 + phase) * 0.034 + Math.sin(up * 13 - t * 17 + phase * 2.3) * 0.014) * Math.pow(up, 1.25) * f.wild;
      x += (f.lean || 0) * Math.pow(up, 1.5);
      const y = h * (1 + Math.sin(t * 7.3 + phase + x * 9) * 0.022 * f.wild * up);
      out.push([f.x + x * f.w, f.y - y * f.h]);
    }
    c.beginPath();
    for (let i = 0; i <= N; i++) {
      const p = out[i % N]; const q = out[(i + 1) % N]; const mx = (p[0] + q[0]) / 2; const my = (p[1] + q[1]) / 2;
      if (i === 0) c.moveTo(mx, my); else c.quadraticCurveTo(p[0], p[1], mx, my);
    }
    c.closePath();
  };
  const fire = (c, f) => {
    if (f.h < 1 || f.w < 1) return;
    const S = shape(); const s = f.seed || 0; const g = c.createLinearGradient(0, f.y, 0, f.y - f.h);
    g.addColorStop(0, '#ff9a24'); g.addColorStop(0.45, '#ff7a1f'); g.addColorStop(1, '#f9500f');
    c.fillStyle = g; tongue(c, S.outer, f, s); c.fill();
    /* tips that tear off and burn out above the fire */
    if (f.wild > 0.5) {
      for (let j = 0; j < 2; j++) {
        const p = (f.t * 0.8 + j / 2 + s) % 1; const k = Math.sin(p * Math.PI) * 0.13 * Math.min(1.4, f.wild); if (k < 0.02) continue;
        tongue(c, S.drop, { t: f.t, x: f.x + (0.04 + Math.sin(f.t * 3 + j * 2.6 + s) * 0.07) * f.w, y: f.y - f.h * (0.82 + p * 0.42), w: f.w * k, h: f.h * k * 1.3, m: 0, wild: 1 }, j); c.fill();
      }
    }
    /* the yellow heart, then the pale, hottest part close to the base; hot = 1 at the moment it catches */
    const hot = f.hot || 0;
    c.fillStyle = hot > 0.02 ? 'rgb(255,' + Math.round(mix(211, 244, hot)) + ',' + Math.round(mix(63, 190, hot)) + ')' : '#ffd23f';
    tongue(c, S.inner, Object.assign({}, f, f.m < 1 ? { w: f.w * mix(0.58, 1, f.m), h: f.h * mix(0.62, 1, f.m) } : null, { wild: f.wild * 1.5 }), s + 1.7); c.fill();
    c.fillStyle = 'rgba(255,246,214,' + (0.75 + hot * 0.25) + ')';
    tongue(c, S.drop, Object.assign({}, f, { m: 0, y: f.y - f.h * 0.06, w: f.w * mix(0.3, 0.25 + hot * 0.3, f.m), h: f.h * mix(0.36, 0.19 + hot * 0.3, f.m), wild: f.wild * 1.4 }), s + 3.1); c.fill();
  };
  /* light falling on the dark around a flame */
  const shine = (c, x, y, r, a, rgb) => {
    if (r < 1 || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.4, 'rgba(' + rgb + ',' + a * 0.35 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };

  /* how a flame grows once it has caught: from a flicker, past full height, and back */
  const grow = (s) => { const v = 1 - Math.exp(-6.5 * s) * Math.cos(11 * s) * 0.72; return v > 1 ? 1 + (v - 1) * 2 : v; };
  const widen = (s) => 1 - Math.exp(-11 * s) * 0.7 + Math.exp(-5 * s) * Math.sin(s * 9) * 0.12;
  const wildness = (s) => 1 + 2.1 * Math.exp(-2.4 * Math.max(0, s));

  /* embers thrown out when a flame catches: fast at first, slowed by the air, then carried up by the heat */
  const rnd = K.rng('fire'); const BURST = []; const DRIFT = []; const SPARKS = [];
  for (let i = 0; i < 54; i++) BURST.push({ at: rnd() * 0.16, a: -Math.PI / 2 + (rnd() - 0.5) * 2.7, v: 1.6 + rnd() * 3.6, life: 0.7 + rnd() * 1.1, r: 0.010 + rnd() * 0.017, w: rnd() * TAU });
  for (let i = 0; i < 9; i++) DRIFT.push({ off: rnd(), x: (rnd() - 0.5) * 0.4, life: 1.7 + rnd() * 1.1, r: 0.008 + rnd() * 0.011, w: rnd() * TAU });
  for (let i = 0; i < 46; i++) SPARKS.push({ p: rnd(), a: -Math.PI * (0.05 + rnd() * 0.95), v: 0.8 + rnd() * 2.8, life: 0.16 + rnd() * 0.34 });
  const EMBER = ['255,236,170', '255,196,70', '255,130,36', '205,62,18'];
  const ember = (c, x, y, r, p) => { c.fillStyle = 'rgba(' + EMBER[Math.min(3, Math.floor(p * 4))] + ',' + (p < 0.7 ? 1 : (1 - p) / 0.3) + ')'; c.beginPath(); c.arc(x, y, Math.max(0.4, r * (1 - p * 0.55)), 0, TAU); c.fill(); };
  const burst = (c, x, y, S, s, n) => {
    for (let i = 0; i < n; i++) {
      const e = BURST[i]; const a = s - e.at; if (a <= 0 || a >= e.life) continue; const far = e.v * (1 - Math.exp(-4.2 * a)) / 4.2 * S;
      ember(c, x + Math.cos(e.a) * far + Math.sin(a * 6 + e.w) * 0.03 * S * a, y - 0.3 * S + Math.sin(e.a) * far - a * a * 0.22 * S, e.r * S, a / e.life);
    }
  };
  const drift = (c, x, y, S, t, k) => {
    DRIFT.forEach((e) => { const p = (t / e.life + e.off) % 1; if (k < 1 && p > k) return; ember(c, x + (e.x + Math.sin(p * 7 + e.w) * 0.09) * S, y - (0.55 + p * 1.15) * S, e.r * S, 0.25 + p * 0.75); });
  };
  /* the cold flame, and the glow creeping up it from where the match touches */
  const cold = (c, x, y, S, heat, gone) => {
    if (gone >= 1) return; const f = { t: 0, x: x, y: y, w: S, h: S, m: 1, wild: 0 }; c.save(); c.globalAlpha = Math.pow(1 - gone, 1.4);
    c.fillStyle = '#4b433c'; tongue(c, shape().outer, f, 0); c.fill();
    if (heat > 0) {
      c.save(); c.clip(); const r = S * (0.2 + heat * 0.85); const g = c.createRadialGradient(x, y - 0.04 * S, 0, x, y - 0.04 * S, r);
      g.addColorStop(0, 'rgba(255,150,40,' + clamp(heat * 1.6) + ')'); g.addColorStop(0.5, 'rgba(214,66,16,' + clamp(heat * 1.2) * 0.8 + ')'); g.addColorStop(1, 'rgba(120,24,6,0)');
      c.fillStyle = g; c.fillRect(x - S, y - S * 1.1, S * 2, S * 1.3); c.restore();
    }
    c.fillStyle = heat > 0 ? 'rgba(99,89,79,' + (1 - heat) + ')' : '#63594f'; tongue(c, shape().inner, f, 0); c.fill(); c.restore();
  };

  /* where the match head is, in flame heights from the foot of the flame: along the box, over to the flame, and away */
  const head = (t) => {
    const F = K.FIRE; const a = [1.05, 0.01]; const b = [0.55, 0.08]; const d = [0.06, -0.035];
    if (t < F.strike) { const p = smooth(part(t, 0.02, F.strike - 0.08)); const back = Math.sin(part(t, F.strike - 0.14, F.strike) * Math.PI) * 0.03; return [a[0] + (1 - p) * 0.5 + back, a[1] - (1 - p) * 0.12]; }
    if (t < F.flare) { const p = Math.pow(part(t, F.strike, F.flare), 1.35); return [mix(a[0], b[0], p), mix(a[1], b[1], p)]; }
    if (t < F.touch) { const p = smooth(part(t, F.flare + 0.06, F.touch)); return [mix(b[0], d[0], p), mix(b[1], d[1], p) - Math.sin(p * Math.PI) * 0.1]; }
    const q = smooth(part(t, F.caught + 0.04, F.caught + 0.5)); return [mix(d[0], 1.5, q), mix(d[1], 0.3, q) + Math.sin(t * 31) * 0.004];
  };
  const match = (c, x, y, S, t) => {
    const F = K.FIRE; const p = head(t); const hx = x + p[0] * S; const hy = y + p[1] * S;
    const alpha = part(t, 0.02, 0.2) * (1 - part(t, F.caught + 0.22, F.caught + 0.5)); if (alpha <= 0) return;
    /* the box: its rough side takes the strike, and keeps a hot line for a moment */
    const box = part(t, 0, 0.22) * (1 - part(t, F.flare + 0.1, F.flare + 0.4));
    if (box > 0) {
      c.save(); c.globalAlpha = box; c.translate(x + 0.82 * S, y + (0.135 + (1 - part(t, 0, 0.22)) * 0.15) * S); c.rotate(-0.139);
      const w = 0.72 * S; const h = 0.17 * S; c.fillStyle = '#8c2f1c'; c.beginPath(); c.rect(-w / 2, -h / 2, w, h * 1.5); c.fill(); c.fillStyle = '#3b2a22'; c.fillRect(-w / 2, -h / 2, w, h * 0.62);
      c.fillStyle = '#5a4336'; for (let i = 0; i < 26; i++) c.fillRect(-w / 2 + ((i * 0.618) % 1) * w * 0.97, -h / 2 + ((i * 0.377) % 1) * h * 0.52, 0.012 * S, 0.010 * S);
      const run = part(t, F.strike, F.flare); if (run > 0) { c.globalAlpha = box * (1 - part(t, F.flare, F.flare + 0.35)); c.strokeStyle = '#ffb347'; c.lineWidth = 0.018 * S; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.23 * S, -h * 0.33); c.lineTo((0.23 - 0.5 * Math.pow(run, 1.35)) * S, -h * 0.33); c.stroke(); }
      c.restore();
    }
    const v = (head(t + 0.012)[0] - head(t - 0.012)[0]) / 0.024;
    /* the stick runs down and to the right of its head */
    c.save(); c.globalAlpha = alpha; c.translate(hx, hy); c.rotate(0.42); const burnt = part(t, F.flare, F.caught); const lg = c.createLinearGradient(0, 0, 0.7 * S, 0);
    lg.addColorStop(0, burnt > 0 ? '#2a1a12' : '#e2b57c'); lg.addColorStop(clamp(0.02 + burnt * 0.2), burnt > 0 ? '#6b4326' : '#e2b57c'); lg.addColorStop(clamp(0.08 + burnt * 0.24), '#e2b57c'); lg.addColorStop(1, '#b98a55');
    c.fillStyle = lg; c.fillRect(0, -0.021 * S, 0.7 * S, 0.042 * S); c.fillStyle = t < F.flare ? '#d8361c' : '#3a1a10'; c.beginPath(); c.ellipse(0.012 * S, 0, 0.05 * S, 0.036 * S, 0, 0, TAU); c.fill(); c.restore();
    /* sparks torn off by the box */
    c.lineCap = 'round';
    SPARKS.forEach((e) => {
      const at = F.strike + 0.02 + e.p * (F.flare - F.strike + 0.06); const a = t - at; if (a <= 0 || a >= e.life) return; const o = head(Math.min(at, F.flare));
      const sx = (Math.cos(e.a) * e.v - 0.6) * S; const sy = Math.sin(e.a) * e.v * 0.8 * S; const X = (u) => x + o[0] * S + sx * u; const Y = (u) => y + o[1] * S + sy * u + 3.4 * S * u * u; const u0 = Math.max(0, a - 0.028);
      c.strokeStyle = 'rgba(' + EMBER[Math.min(2, Math.floor(a / e.life * 3))] + ',' + (1 - a / e.life) + ')'; c.lineWidth = 0.013 * S; c.beginPath(); c.moveTo(X(u0), Y(u0)); c.lineTo(X(a), Y(a)); c.stroke();
    });
    /* the head flares white, then burns as a small flame that trails behind as the match moves */
    if (t > F.flare - 0.03) {
      const s = t - F.flare + 0.03; const out = 1 - part(t, F.caught + 0.05, F.caught + 0.32); const pop = Math.exp(-7 * s); const k = (0.27 + pop * 0.5 * Math.min(1, s / 0.05)) * out * Math.min(1, s / 0.05);
      shine(c, hx, hy - 0.1 * S, S * (0.75 + pop * 0.7), (0.34 + pop * 0.5) * out, '255,176,84');
      if (pop > 0.12) shine(c, hx, hy, S * 0.34, pop, '255,250,225');
      fire(c, { t: t, x: hx, y: hy + 0.03 * S, w: k * S * 0.92, h: k * S * 1.25, m: 0, wild: 1.3 + pop * 2, hot: pop, lean: Math.max(-0.55, Math.min(0.55, -v * 0.34)), seed: 5 });
    }
  };

  /* The learner's own flame at time t of its scene. Returns how much light it throws, 0 to 1 and a little over. */
  K.drawLighting = (c, x, y, S, t) => {
    const F = K.FIRE; const s = t - F.caught; const heat = smooth(part(t, F.touch - 0.06, F.caught));
    if (s < 0.5) cold(c, x, y, S, heat, part(s, 0, 0.17));
    if (t > F.touch && s < 0) { /* it licks at the foot of the flame, sinks for a moment, then goes */
      const p = part(t, F.touch, F.caught); const k = Math.sin(Math.min(1, p * 1.25) * Math.PI * 0.62) * 0.3 * (1 - part(p, 0.78, 1) * 0.35);
      shine(c, x, y - 0.1 * S, S * (0.4 + p * 0.7), 0.42 * p, '255,130,40'); fire(c, { t: t, x: x, y: y, w: k * S * 1.1, h: k * S * 1.15, m: 0, wild: 1.7, seed: 1 });
    }
    if (s >= 0) {
      const hot = Math.exp(-5 * s); shine(c, x, y - 0.35 * S, S * mix(1.25, 2, hot), 0.28 + hot * 0.6 * part(s, 0, 0.1), '255,150,50');
      drift(c, x, y, S, t, part(s, 0.4, 2.2)); fire(c, { t: t, x: x, y: y, w: S * widen(s), h: S * grow(s), m: smooth(part(s, 0.02, 0.3)), wild: wildness(s), hot: hot }); burst(c, x, y, S, s, BURST.length);
    }
    match(c, x, y, S, t);
    if (s < 0) return t > F.flare ? 0.2 + 0.25 * Math.exp(-6 * (t - F.flare)) + 0.1 * heat : 0;
    return mix(0.32, 0.62 + 0.5 * Math.exp(-3 * s), smooth(part(s, 0, 0.13))) + Math.sin(t * 8.1) * 0.018 + Math.sin(t * 13.7) * 0.012;
  };
  /* the learner's flame already burning */
  K.drawBurning = (c, x, y, S, t) => { shine(c, x, y - 0.35 * S, S * 1.3, 0.28, '255,150,50'); drift(c, x, y, S, t, 1); fire(c, { t: t, x: x, y: y, w: S, h: S, m: 1, wild: 1 }); return 0.5; };
  /* a friend's flame that catches at `at`; from = where the spark comes from */
  K.drawKindle = (c, x, y, S, t, at, from, seed) => {
    const s = t - at; const fly = K.KINDLE.fly;
    if (s < 0.4) cold(c, x, y, S, part(s, -0.05, 0.05), part(s, 0, 0.17));
    if (s > -fly && s < 0) {
      for (let i = 7; i >= 0; i--) { /* the spark and the tail behind it */
        const p = smooth(clamp((s + fly) / fly - i * 0.035)); const X = mix(from[0], x, p) + Math.sin(p * Math.PI) * 40; const Y = mix(from[1], y - S * 0.2, p) - Math.sin(p * Math.PI) * 26;
        if (i === 0) shine(c, X, Y, 26, 0.6, '255,170,70'); c.fillStyle = 'rgba(' + EMBER[Math.min(2, i >> 1)] + ',' + (1 - i / 8) + ')'; c.beginPath(); c.arc(X, Y, 4.6 - i * 0.48, 0, TAU); c.fill();
      }
    }
    if (s >= 0) { const hot = Math.exp(-5 * s); shine(c, x, y - 0.4 * S, S * mix(1.1, 2.4, hot), 0.2 + hot * 0.6, '255,150,50'); fire(c, { t: t, x: x, y: y, w: S * widen(s), h: S * grow(s), m: smooth(part(s, 0.02, 0.26)), wild: wildness(s), hot: hot, seed: seed }); burst(c, x, y, S * 1.5, s * 1.25, 18); }
  };

  /* Runs a scene on a canvas until it leaves the page. draw(ctx, t, spot) paints one frame; spot(el) gives the foot and the
     height of the flame that stands in el. still: paint the finished picture once, for learners who have motion off. */
  K.playFire = (canvas, lag, draw, still) => {
    const c = canvas.getContext('2d'); const t0 = performance.now() + lag * 1000; const SETTLED = 60; let w = 0; let h = 0; let k = 1;
    const spot = (e) => { const r = e.getBoundingClientRect(); const o = canvas.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height * (BASE / 32), S: r.height * (TALL / 32) }; };
    const frame = (now) => {
      if (!canvas.isConnected) return;
      const W = canvas.clientWidth; const H = canvas.clientHeight;
      if (W !== w || H !== h) { w = W; h = H; k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / Math.max(1, W * H))); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); }
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
      draw(c, still ? SETTLED : Math.max(0, (now - t0) / 1000), spot);
      if (!still) requestAnimationFrame(frame);
    };
    if (still) { frame(0); window.addEventListener('resize', function again() { if (canvas.isConnected) frame(0); else window.removeEventListener('resize', again); }); } else requestAnimationFrame(frame);
  };
})(window.K);

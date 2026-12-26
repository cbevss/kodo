'use strict';
/* Synthesised sound effects - no audio files needed. The voices are soft on purpose: a kalimba-like chime for
   anything good, a muffled knock for anything wrong, and filtered air for pages and whooshes. */
(function (K) {
  let ctx = null; let out = null; let raw = null;
  const setup = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    /* everything passes through one gentle low-pass and a limiter, so nothing is ever sharp or loud */
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.3;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    out = ctx.createGain(); out.gain.value = 0.9;
    out.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
    /* fire needs its crackle, so it keeps more of the top end; it still goes through the limiter */
    const hi = ctx.createBiquadFilter(); hi.type = 'lowpass'; hi.frequency.value = 9500; raw = ctx.createGain(); raw.gain.value = 0.9; raw.connect(hi); hi.connect(comp);
  };
  const env = (g, t0, len, vol, attack) => {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
  };
  const osc = (type, freq, start, len, vol, attack, glide) => {
    const o = ctx.createOscillator(); const g = ctx.createGain(); const t0 = ctx.currentTime + start;
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + len);
    env(g, t0, len, vol, attack); o.connect(g); g.connect(out);
    o.start(t0); o.stop(t0 + len + 0.05);
  };
  /* a struck wooden tine: the note, a quiet octave above it, and a short bright knock at the start */
  const chime = (freq, start, len, vol) => {
    const v = vol || 0.2;
    osc('sine', freq, start, len, v);
    osc('sine', freq * 2, start, len * 0.55, v * 0.3);
    osc('triangle', freq * 4.02, start, 0.05, v * 0.12, 0.003);
  };
  /* a soft, round knock */
  const knock = (freq, start, len, vol) => { osc('sine', freq, start, len, vol || 0.2, 0.006, freq * 0.72); osc('triangle', freq * 0.5, start, len * 0.8, (vol || 0.2) * 0.5, 0.006); };
  /* filtered air, swept from one pitch to another: a page turning, a whoosh */
  const air = (from, to, start, len, vol) => {
    const n = Math.floor(ctx.sampleRate * len); const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1; const t0 = ctx.currentTime + start;
    bp.frequency.setValueAtTime(from, t0); bp.frequency.exponentialRampToValueAtTime(to, t0 + len);
    const g = ctx.createGain(); env(g, t0, len, vol || 0.1, len * 0.35);
    src.connect(bp); bp.connect(g); g.connect(out); src.start(t0); src.stop(t0 + len + 0.02);
  };
  /* noise through a filter, with its pitch and loudness drawn as [seconds, value] points */
  const noise = (type, q, start, freqs, gains) => {
    const len = gains[gains.length - 1][0]; const n = Math.ceil(ctx.sampleRate * (len + 0.02)); const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q; const g = ctx.createGain(); const t0 = ctx.currentTime + start;
    fl.frequency.value = freqs[0][1]; g.gain.value = 0;
    freqs.forEach((p, i) => (i ? fl.frequency.exponentialRampToValueAtTime(p[1], t0 + p[0]) : fl.frequency.setValueAtTime(p[1], t0 + p[0])));
    gains.forEach((p, i) => (i ? g.gain.linearRampToValueAtTime(p[1], t0 + p[0]) : g.gain.setValueAtTime(p[1], t0 + p[0])));
    src.connect(fl); fl.connect(g); g.connect(raw); src.start(t0); src.stop(t0 + len + 0.01);
  };
  /* wood popping in a fire */
  const crackle = (from, to, n, vol, seed) => { const r = K.rng(seed); for (let i = 0; i < n; i++) { const v = vol * (0.35 + r() * r() * 1.3); noise('bandpass', 1.4, from + (to - from) * r(), [[0, 1500 + r() * 3600]], [[0, 0], [0.001, v], [0.006 + r() * 0.012, v * 0.3], [0.03, 0]]); } };
  const swell = (type, freq, to, start, len, vol) => osc(type, freq, start, len, vol, 0.012, to);
  const run = (notes, gap, len, vol, start) => notes.forEach((f, i) => chime(f, (start || 0) + i * gap, len, vol));

  /* notes, in Hz: a major pentatonic scale from C5, so any two of them sound good together */
  const C5 = 523.25; const semi = (n) => C5 * Math.pow(2, n / 12);
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
  const SOUNDS = {
    tap: () => osc('sine', 760, 0, 0.05, 0.09, 0.003, 620),
    pick: () => osc('sine', 620, 0, 0.07, 0.1, 0.003, 880),
    unpick: () => osc('sine', 780, 0, 0.07, 0.09, 0.003, 520),
    next: () => osc('sine', 440, 0, 0.07, 0.08, 0.004, 560),
    card: () => { air(900, 3200, 0, 0.2, 0.07); chime(semi(7), 0.06, 0.3, 0.07); },
    start: () => run([semi(0), semi(4), semi(7)], 0.09, 0.42, 0.14),
    /* a right answer climbs the scale as the run of right answers grows */
    correct: (n) => { const i = Math.max(0, Math.min(SCALE.length - 1, (n || 1) - 1)); chime(semi(SCALE[i]), 0, 0.3, 0.2); chime(semi(SCALE[i] + 7), 0.09, 0.5, 0.2); },
    combo: () => { run([semi(12), semi(16), semi(19), semi(24)], 0.055, 0.4, 0.11, 0.2); air(2400, 6000, 0.2, 0.3, 0.035); },
    wrong: () => { knock(233, 0, 0.2, 0.22); knock(175, 0.15, 0.3, 0.22); },
    pair: () => chime(semi(9), 0, 0.28, 0.16),
    part: () => run([semi(0), semi(4), semi(7), semi(12)], 0.1, 0.5, 0.16),
    done: () => { run([semi(0), semi(4), semi(7), semi(12)], 0.11, 0.5, 0.17); [semi(4), semi(7), semi(12), semi(16)].forEach((f) => chime(f, 0.5, 1.1, 0.11)); air(1800, 7000, 0.45, 0.5, 0.03); },
    perfect: () => { SOUNDS.done(); run([semi(19), semi(24), semi(28), semi(31)], 0.07, 0.5, 0.08, 0.75); },
    streak: () => { air(500, 3600, 0, 0.5, 0.09); run([semi(-5), semi(0), semi(4), semi(7), semi(12)], 0.08, 0.5, 0.15, 0.18); },
    /* the grey flame coming alive, on the clock in flame.js */
    fire: () => {
      const F = K.FIRE; const wind = F.leap - F.squash; const fly = F.land - F.leap;
      /* squashed flat, then wound up like a spring */
      swell('sine', 300, 120, F.squash, 0.16, 0.34); noise('lowpass', 0.7, F.squash, [[0, 900], [0.12, 260]], [[0, 0], [0.008, 0.2], [0.12, 0]]);
      swell('triangle', 150, 520, F.squash + 0.1, wind - 0.1, 0.13); noise('bandpass', 1.2, F.squash + 0.08, [[0, 260], [wind - 0.08, 1900]], [[0, 0], [wind - 0.1, 0.16], [wind - 0.08, 0]]);
      /* up, and round and round */
      swell('sine', 260, 880, F.leap, 0.2, 0.2); noise('bandpass', 0.7, F.leap, [[0, 700], [0.16, 3400], [fly * 0.6, 1500], [fly, 700]], [[0, 0], [0.03, 0.5], [0.16, 0.2], [0.27, 0.32], [0.38, 0.14], [0.49, 0.24], [0.6, 0.08], [fly, 0]]);
      /* down with a soft thump, and the new number with it */
      swell('sine', 190, 62, F.land, 0.3, 0.62); noise('lowpass', 0.6, F.land, [[0, 1500], [0.2, 300]], [[0, 0], [0.008, 0.36], [0.2, 0]]); chime(semi(0), F.land + 0.01, 0.5, 0.16);
      /* it springs up roaring and burns down to a murmur */
      noise('lowpass', 0.6, F.spring - 0.01, [[0, 420], [0.13, 3000], [0.42, 1000], [1.2, 320]], [[0, 0], [0.06, 0.6], [0.2, 0.42], [0.5, 0.15], [1.2, 0]]); swell('sine', 110, 196, F.spring, 0.4, 0.24);
      run([semi(4), semi(7), semi(12), semi(16)], 0.085, 0.8, 0.14, F.spring + 0.1); osc('sine', semi(-12), F.spring + 0.1, 1.3, 0.1, 0.05);
      noise('bandpass', 0.5, F.spring + 0.4, [[0, 420], [1.9, 300]], [[0, 0], [0.25, 0.12], [0.5, 0.07], [0.8, 0.11], [1.2, 0.05], [1.9, 0]]); crackle(F.spring + 0.3, F.spring + 1.7, 7, 0.07, 'burning');
    },
    /* the friends' flames, one after another, each a step higher */
    kindle: (n) => {
      for (let i = 0; i < n; i++) {
        const at = K.kindleAt(i); const w = K.KINDLE.wind; swell('sine', 280, 130, at - w, 0.12, 0.16); noise('bandpass', 1, at - w * 0.5, [[0, 800], [w * 0.5, 2800]], [[0, 0], [0.05, 0.13], [w * 0.5, 0]]);
        swell('sine', 210, 85, at, 0.2, 0.32); noise('lowpass', 0.6, at - 0.005, [[0, 500], [0.08, 2400], [0.45, 400]], [[0, 0], [0.03, 0.3], [0.14, 0.15], [0.45, 0]]); chime(semi(SCALE[Math.min(SCALE.length - 1, i * 2)]), at + 0.02, 0.6, 0.17);
      }
    },
    chest: () => { knock(196, 0, 0.16, 0.2); run([semi(0), semi(4), semi(7), semi(9), semi(12), semi(16)], 0.06, 0.45, 0.12, 0.12); },
    buy: () => { chime(semi(7), 0, 0.2, 0.14); chime(semi(14), 0.08, 0.45, 0.14); },
    fail: () => { [semi(4), semi(0), semi(-3), semi(-8)].forEach((f, i) => chime(f, i * 0.18, 0.6, 0.15)); knock(110, 0.6, 0.45, 0.16); }
  };
  K.sfx = (name, n) => {
    if (!K.S || !K.S.settings.sound) return;
    try {
      if (!ctx) setup();
      if (ctx.state !== 'running') ctx.resume(); /* an iPhone says 'interrupted' after a call or a lock */
      if (SOUNDS[name]) SOUNDS[name](n);
    } catch (e) { /* audio unavailable: stay silent */ }
  };
  K.sfxNames = Object.keys(SOUNDS);
  /* Calls fn(lag) once sound can really play, so a scene and its sound start together. lag: seconds between asking for a
     sound and hearing it. Never waits more than a third of a second: with no sound the scene goes ahead without it. */
  K.sfxReady = (fn) => {
    let done = false; const go = () => { if (done) return; done = true; const l = ctx && ctx.state === 'running' ? (ctx.outputLatency || ctx.baseLatency || 0) : 0; fn(Math.max(0, Math.min(0.25, l))); };
    if (!K.S || !K.S.settings.sound) { go(); return; }
    try { if (!ctx) setup(); if (ctx.state === 'running') { go(); return; } setTimeout(go, 330); ctx.resume().then(go, go); } catch (e) { go(); }
  };
  /* a short tap on phones that can do it; follows the sound switch, so one setting quiets the app */
  K.buzz = (ms) => { try { if (K.S && K.S.settings.sound && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* not available */ } };

  /* What the hand feels, as [second, length in ms, strength 0 to 1] on the same clocks as the picture and the sound. */
  K.fireBeats = () => {
    const F = K.FIRE; const b = [[F.squash, 30, 0.55]];
    [0.12, 0.2, 0.265, 0.32, 0.365].forEach((d, i) => b.push([F.squash + d, 18, 0.2 + i * 0.08])); /* winding up, quicker and quicker */
    b.push([F.leap, 45, 0.75], [F.leap + 0.27, 20, 0.22], [F.leap + 0.49, 20, 0.16]); /* off, and round */
    b.push([F.land, 80, 1]); /* the landing is the strongest */
    b.push([F.spring, 90, 0.8]); [0.6, 0.44, 0.3, 0.2, 0.12].forEach((v, i) => b.push([F.spring + 0.09 * (i + 1), 90, v])); /* the roar, dying down */
    return b;
  };
  K.kindleBeats = (n) => { const b = []; for (let i = 0; i < n; i++) { const at = K.kindleAt(i); b.push([at, 50, 0.95], [at + 0.05, 60, 0.45], [at + 0.11, 60, 0.2]); } return b; };
  /* turns beats into steps of [ms, strength] with the gaps filled in, starting at the first beat */
  K.steps = (beats) => { const out = []; let at = Math.round(beats[0][0] * 1000); beats.forEach((b) => { const from = Math.round(b[0] * 1000); if (from > at) out.push([from - at, 0]); out.push([b[1], b[2]]); at = Math.max(at, from) + b[1]; }); return out; };
  /* The Android app can set the strength. A browser can only switch the motor on and off, so a weaker beat is on for a smaller share of the time. */
  K.feel = (beats) => {
    if (!beats.length || !K.S || !K.S.settings.sound) return; const steps = K.steps(beats);
    try {
      if (window.kodoHost && window.kodoHost.feel && window.kodoHost.feel(steps)) return;
      const p = [0]; const add = (ms, on) => { if ((p.length % 2 === 1) === on) p[p.length - 1] += ms; else p.push(ms); };
      steps.forEach((s) => { if (!s[1] || s[1] > 0.85) { add(s[0], !!s[1]); return; } for (let left = s[0]; left > 0; left -= 30) { const w = Math.min(30, left); const on = Math.min(w, Math.max(9, Math.round(w * s[1]))); add(on, true); if (w > on) add(w - on, false); } });
      K.buzz(p);
    } catch (e) { /* not available */ }
  };
})(window.K);

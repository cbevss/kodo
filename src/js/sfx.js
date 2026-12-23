'use strict';
/* Synthesised sound effects - no audio files needed. The voices are soft on purpose: a kalimba-like chime for
   anything good, a muffled knock for anything wrong, and filtered air for pages and whooshes. */
(function (K) {
  let ctx = null; let out = null;
  const setup = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    /* everything passes through one gentle low-pass and a limiter, so nothing is ever sharp or loud */
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.3;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    out = ctx.createGain(); out.gain.value = 0.9;
    out.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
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
    chest: () => { knock(196, 0, 0.16, 0.2); run([semi(0), semi(4), semi(7), semi(9), semi(12), semi(16)], 0.06, 0.45, 0.12, 0.12); },
    buy: () => { chime(semi(7), 0, 0.2, 0.14); chime(semi(14), 0.08, 0.45, 0.14); },
    fail: () => { [semi(4), semi(0), semi(-3), semi(-8)].forEach((f, i) => chime(f, i * 0.18, 0.6, 0.15)); knock(110, 0.6, 0.45, 0.16); }
  };
  K.sfx = (name, n) => {
    if (!K.S || !K.S.settings.sound) return;
    try {
      if (!ctx) setup();
      if (ctx.state === 'suspended') ctx.resume();
      if (SOUNDS[name]) SOUNDS[name](n);
    } catch (e) { /* audio unavailable: stay silent */ }
  };
  K.sfxNames = Object.keys(SOUNDS);
  /* a short tap on phones that can do it; follows the sound switch, so one setting quiets the app */
  K.buzz = (ms) => { try { if (K.S && K.S.settings.sound && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* not available */ } };
})(window.K);

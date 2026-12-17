'use strict';
/* Synthesised sound effects - no audio files needed. */
(function (K) {
  let ctx = null;
  const tone = (freq, start, len, type, vol) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    const t0 = ctx.currentTime + start;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    o.connect(g); g.connect(ctx.destination);
    o.start(t0); o.stop(t0 + len + 0.03);
  };
  const SOUNDS = {
    tap: () => tone(520, 0, 0.06, 'triangle', 0.07),
    correct: () => { tone(660, 0, 0.14, 'triangle'); tone(990, 0.1, 0.22, 'triangle'); },
    wrong: () => { tone(220, 0, 0.18, 'sawtooth', 0.09); tone(165, 0.13, 0.28, 'sawtooth', 0.09); },
    pair: () => tone(880, 0, 0.1, 'sine', 0.1),
    done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle')),
    chest: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.25, 'square', 0.06)),
    buy: () => { tone(784, 0, 0.1, 'square', 0.06); tone(1175, 0.08, 0.2, 'square', 0.06); },
    fail: () => [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.12))
  };
  K.sfx = (name) => {
    if (!K.S || !K.S.settings.sound) return;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      if (SOUNDS[name]) SOUNDS[name]();
    } catch (e) { /* audio unavailable: stay silent */ }
  };
})(window.K);

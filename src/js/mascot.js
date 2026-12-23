'use strict';
/* Kodo the fox - drawn entirely in SVG so it scales and changes mood. */
(function (K) {
  const EYES = {
    idle: '<g class="k-eyes"><circle cx="74" cy="102" r="12.5" fill="#2b2140"/><circle cx="126" cy="102" r="12.5" fill="#2b2140"/><circle cx="78.500" cy="97" r="4.6" fill="#fff"/><circle cx="130.500" cy="97" r="4.6" fill="#fff"/><circle cx="70" cy="107" r="2" fill="#fff"/><circle cx="122" cy="107" r="2" fill="#fff"/></g>',
    happy: '<g fill="none" stroke="#2b2140" stroke-width="6" stroke-linecap="round"><path d="M63 105q11-15 22 0"/><path d="M115 105q11-15 22 0"/></g>',
    cheer: '<g fill="none" stroke="#2b2140" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M64 96l18 7-18 7"/><path d="M136 96l-18 7 18 7"/></g>',
    sad: '<g><circle cx="74" cy="106" r="10" fill="#2b2140"/><circle cx="126" cy="106" r="10" fill="#2b2140"/><circle cx="77" cy="103" r="3" fill="#fff"/><circle cx="129" cy="103" r="3" fill="#fff"/><path d="M60 92l24-7M140 92l-24-7" stroke="#2b2140" stroke-width="5" stroke-linecap="round"/><path d="M68 120q-5 9 0 13 5-4 0-13z" fill="#4cc2ff"/></g>',
    think: '<g><circle cx="74" cy="102" r="11" fill="#2b2140"/><circle cx="126" cy="102" r="11" fill="#2b2140"/><circle cx="79" cy="97" r="3.6" fill="#fff"/><circle cx="131" cy="97" r="3.6" fill="#fff"/><path d="M112 84l28-8" stroke="#2b2140" stroke-width="5" stroke-linecap="round"/></g>',
    wow: '<g class="k-eyes"><circle cx="74" cy="101" r="13" fill="#2b2140"/><circle cx="126" cy="101" r="13" fill="#2b2140"/><circle cx="79" cy="96" r="4.6" fill="#fff"/><circle cx="131" cy="96" r="4.6" fill="#fff"/><circle cx="69" cy="106" r="2.2" fill="#fff"/><circle cx="121" cy="106" r="2.2" fill="#fff"/></g>',
    wink: '<g><circle cx="74" cy="102" r="11" fill="#2b2140"/><circle cx="78" cy="98" r="3.6" fill="#fff"/><path d="M115 105q11-15 22 0" fill="none" stroke="#2b2140" stroke-width="6" stroke-linecap="round"/></g>',
    sleep: '<g fill="none" stroke="#2b2140" stroke-width="6" stroke-linecap="round"><path d="M63 102q11 10 22 0"/><path d="M115 102q11 10 22 0"/></g><text x="150" y="60" font-size="26" font-weight="800" fill="#b78bff" font-family="sans-serif">z</text><text x="166" y="42" font-size="18" font-weight="800" fill="#b78bff" font-family="sans-serif">z</text>'
  };
  const MOUTH = {
    idle: '<path d="M88 136q12 11 24 0" fill="none" stroke="#2b2140" stroke-width="5" stroke-linecap="round"/>',
    happy: '<path d="M84 134q16 22 32 0z" fill="#2b2140"/><path d="M92 142q8 8 16 0z" fill="#ff5d73"/>',
    cheer: '<path d="M82 133q18 28 36 0z" fill="#2b2140"/><path d="M91 144q9 9 18 0z" fill="#ff5d73"/>',
    sad: '<path d="M88 144q12-11 24 0" fill="none" stroke="#2b2140" stroke-width="5" stroke-linecap="round"/>',
    think: '<path d="M92 140h18" fill="none" stroke="#2b2140" stroke-width="5" stroke-linecap="round"/>',
    sleep: '<ellipse cx="100" cy="140" rx="6" ry="5" fill="#2b2140"/>'
  };
  MOUTH.wow = MOUTH.cheer; MOUTH.wink = MOUTH.happy;
  /* two paws, raised when Kodo is pleased */
  const PAWS = '<g class="k-paws"><g class="k-paw k-paw-l"><ellipse cx="16" cy="132" rx="15" ry="18" fill="#ff8a3d" stroke="#e86f1f" stroke-width="3"/><path d="M10 120v8M17 118v9M24 121v7" stroke="#e86f1f" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g class="k-paw k-paw-r"><ellipse cx="184" cy="132" rx="15" ry="18" fill="#ff8a3d" stroke="#e86f1f" stroke-width="3"/><path d="M176 121v7M183 118v9M190 120v8" stroke="#e86f1f" stroke-width="3" stroke-linecap="round"/></g></g>';
  const HATS = {
    none: '',
    /* worn by everyone while the Christmas look is on */
    santa: '<path d="M48 58Q64-10 116-14q42-2 62 42-24-22-44-8 14 18 18 38-52-22-104 0z" fill="#d2283a"/><path d="M134 20q14 18 18 38-10-4-20-7 2-16-6-27z" fill="#a81b2c"/>' +
      '<path d="M44 63q56-25 112 0" fill="none" stroke="#c3cedb" stroke-width="23" stroke-linecap="round"/><path d="M44 63q56-25 112 0" fill="none" stroke="#fbfdff" stroke-width="20" stroke-linecap="round"/>' +
      '<circle cx="179" cy="32" r="14.5" fill="#c3cedb"/><circle cx="179" cy="32" r="13" fill="#fbfdff"/>',
    cap: '<path d="M46 62q54-46 108 0z" fill="#8b5cf6"/><path d="M40 62h100q24 0 34 12H40z" fill="#6d3fe0"/><circle cx="100" cy="30" r="6" fill="#6d3fe0"/>',
    phones: '<path d="M30 100V84a70 62 0 0 1 140 0v16" fill="none" stroke="#2b2140" stroke-width="9" stroke-linecap="round"/><rect x="18" y="88" width="24" height="42" rx="11" fill="#8b5cf6"/><rect x="158" y="88" width="24" height="42" rx="11" fill="#8b5cf6"/>',
    party: '<path d="M100 -6l30 60H70z" fill="#4cc2ff"/><path d="M85 24l30 0M78 38l44 0" stroke="#ffc83d" stroke-width="6"/><circle cx="100" cy="-6" r="9" fill="#ff5d73"/>',
    wizard: '<path d="M104 -14q10 34 38 66H58q30-26 46-66z" fill="#6d3fe0"/><path d="M40 52h120q8 0 8 7t-8 7H40q-8 0-8-7t8-7z" fill="#8b5cf6"/><path d="M98 22l3 7 7 .6-5.4 4.6 1.7 7L98 37.6 91.7 41.2l1.7-7L88 29.6l7-.6z" fill="#ffc83d"/>',
    crown: '<path d="M58 54l-6-40 26 20 22-30 22 30 26-20-6 40z" fill="#ffc83d"/><rect x="56" y="48" width="88" height="12" rx="4" fill="#f5a623"/><circle cx="100" cy="30" r="6" fill="#ff5d73"/><circle cx="72" cy="38" r="4" fill="#4cc2ff"/><circle cx="128" cy="38" r="4" fill="#4cc2ff"/>'
  };

  const hatFor = (outfit) => {
    const festive = K.festive && K.festive() && (outfit === undefined || outfit === 'none');
    return festive ? HATS.santa : HATS[outfit !== undefined ? outfit : (K.S ? K.S.outfit : 'none')] || '';
  };
  const head = (m, outfit) =>
    '<g class="k-ear k-ear-l"><path d="M34 76L42 15q2-8 9-3l41 38z" fill="#ff8a3d"/><path d="M46 62l4-30 22 20z" fill="#2b2140"/></g>' +
    '<g class="k-ear k-ear-r"><path d="M166 76l-8-61q-2-8-9-3l-41 38z" fill="#ff8a3d"/><path d="M154 62l-4-30-22 20z" fill="#2b2140"/></g>' +
    '<ellipse cx="100" cy="106" rx="74" ry="62" fill="#ff8a3d"/>' +
    '<path d="M26 108q10 60 74 60t74-60q-22 12-40 6-18-8-34 14-16-22-34-14-18 6-40-6z" fill="#fff4e6"/>' +
    '<path d="M86 66l-9 8 9 8M114 66l9 8-9 8M104 62l-8 24" fill="none" stroke="#e86f1f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    EYES[m] +
    '<path d="M91 121q9-5 18 0-3 9-9 9t-9-9z" fill="#2b2140"/>' +
    MOUTH[m] +
    '<ellipse cx="52" cy="128" rx="10" ry="6" fill="#ffb3a1" opacity=".75"/><ellipse cx="148" cy="128" rx="10" ry="6" fill="#ffb3a1" opacity=".75"/>' +
    hatFor(outfit);

  /* just the face, for small places */
  K.mascot = (mood, size, outfit, cls) => {
    const m = EYES[mood] ? mood : 'idle';
    return '<svg class="kodo kodo-' + m + ' ' + (cls || '') + '" width="' + (size || 120) + '" height="' + (size || 120) + '" viewBox="-10 -30 220 210" role="img" aria-label="Kodo the fox">' +
      '<g class="k-body">' + head(m, outfit) + (m === 'cheer' || m === 'wow' ? PAWS : '') + '</g></svg>';
  };

  /* the whole fox, for anywhere there is room: a wagging tail, two arms that follow the mood, and feet that stay put.
     h is the drawn height in pixels; the picture is 4 wide to 5 high. */
  const arm = (side, pose) => {
    const l = side === 'l'; const x = l ? 59 : 141; const f = l ? -1 : 1;
    const d = pose === 'up' ? 'M' + x + ' 196q' + 24 * f + ' -6 ' + 40 * f + ' -34' : pose === 'chin' ? 'M' + x + ' 200q' + 20 * f + ' 6 ' + -8 * f + ' -28' : 'M' + x + ' 196q' + 18 * f + ' 14 ' + 12 * f + ' 36';
    const e = pose === 'up' ? [x + 41 * f, 160] : pose === 'chin' ? [x - 10 * f, 170] : [x + 12 * f, 234];
    return '<g class="k-arm k-arm-' + side + ' k-arm-' + pose + '"><path d="' + d + '" fill="none" stroke="#ff8a3d" stroke-width="19" stroke-linecap="round"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r="11.5" fill="#2b2140"/></g>';
  };
  const POSE = { idle: ['down', 'down'], happy: ['down', 'up'], cheer: ['up', 'up'], wow: ['up', 'up'], sad: ['down', 'down'], think: ['down', 'chin'], wink: ['down', 'up'], sleep: ['down', 'down'] };
  K.fox = (mood, h, outfit, cls) => {
    const m = EYES[mood] ? mood : 'idle'; const p = POSE[m]; const H = h || 200;
    const arms = arm('l', p[0]) + arm('r', p[1]); const front = p.includes('chin');
    return '<svg class="kodo foxy kodo-' + m + ' ' + (cls || '') + '" width="' + Math.round(H * .8) + '" height="' + H + '" viewBox="-28 -36 256 320" role="img" aria-label="Kodo the fox">' +
      '<ellipse class="k-shadow" cx="100" cy="274" rx="62" ry="8" fill="#1d1440" opacity=".18"/>' +
      '<g class="k-body"><g class="k-tail"><path d="M128 246c44 8 82-18 84-62 1-20-10-38-22-40 2 18-8 26-24 32-26 10-42 34-38 70z" fill="#ff8a3d"/><path d="M212 184c1-20-10-38-22-40 2 18-8 26-24 32 8 14 28 18 46 8z" fill="#fff4e6"/></g>' +
      '<ellipse cx="78" cy="264" rx="21" ry="12" fill="#2b2140"/><ellipse cx="122" cy="264" rx="21" ry="12" fill="#2b2140"/>' +
      '<path d="M100 150c34 0 50 30 50 66 0 30-18 46-50 46s-50-16-50-46c0-36 16-66 50-66z" fill="#ff8a3d"/><path d="M100 168c20 0 30 22 30 48 0 22-10 36-30 36s-30-14-30-36c0-26 10-48 30-48z" fill="#fff4e6"/>' +
      (front ? '' : arms) + '<g class="k-head">' + head(m, outfit) + '</g>' + (front ? arms : '') + '</g></svg>';
  };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

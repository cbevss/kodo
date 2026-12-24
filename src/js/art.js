'use strict';
/* The coloured icons, drawn here as SVG, and the one accent colour each section of a course has. */
(function (K) {
  /* ---------- coloured icons, 32 grid: flat shapes, one darker side, one highlight ---------- */
  const O = '#2b2140';
  const ART = {
    map: '<path d="M3 8l9-4 8 4 9-4v20l-9 4-8-4-9 4z" fill="#7ed67a"/><path d="M12 4l8 4v20l-8-4z" fill="#4fb8f0"/><path d="M7 20q5-9 9-5t9-5" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="1 4.500"/><circle cx="25" cy="10" r="3" fill="#ff5c7f"/>',
    dumbbell: '<rect x="8" y="13" width="16" height="6" rx="2" fill="#8d86b8"/><rect x="5" y="7" width="6" height="18" rx="3" fill="#ff5c7f"/><rect x="21" y="7" width="6" height="18" rx="3" fill="#ff5c7f"/><rect x="2" y="11" width="4" height="10" rx="2" fill="#c9335c"/><rect x="26" y="11" width="4" height="10" rx="2" fill="#c9335c"/>',
    swap: '<circle cx="16" cy="16" r="13" fill="#4fb8f0"/><path d="M6 9q5-1 7 3t-2 6-3 7Q3 20 3 16q0-4 3-7zM19 4q8 2 10 10-4 3-7 0t-5-3 2-7zM19 28q-2-5 1-7t6 0q-2 5-7 7z" fill="#5ccf74"/>',
    shield: '<path d="M16 2l12 4v9c0 7-5 12.500-12 15C9 27.500 4 22 4 15V6z" fill="#ffc928"/><path d="M16 2v28C9 27.500 4 22 4 15V6z" fill="#ffdc6b"/><path d="M16 9l2 4.400 4.800.500-3.600 3.200 1 4.700L16 19.400l-4.200 2.400 1-4.700-3.600-3.200 4.800-.500z" fill="#fff"/>',
    target: '<circle cx="16" cy="17" r="13" fill="#ff5c7f"/><circle cx="16" cy="17" r="9" fill="#fff"/><circle cx="16" cy="17" r="5" fill="#ff5c7f"/><path d="M16 17l9-10" stroke="' + O + '" stroke-width="2.600" stroke-linecap="round"/><path d="M23 3l1 5 5 1-4 4-5-1-1-5z" fill="#ffc928"/>',
    users: '<circle cx="22" cy="11" r="5" fill="#4fb8f0"/><path d="M13 27c0-6 4-9 9-9s8 3 8 9z" fill="#4fb8f0"/><circle cx="11" cy="12" r="6" fill="#ff8a3d"/><path d="M1 29c0-7 4-10 10-10s10 3 10 10z" fill="#ff8a3d"/>',
    shop: '<path d="M5 14h22v14H5z" fill="#fff0df"/><path d="M13 19h6v9h-6z" fill="#8a4a1c"/><path d="M5 4h22l3 9H2z" fill="#ff5c7f"/><path d="M10.500 4h5.500v9H9zM21.500 4H27l3 9h-7z" fill="#fff"/><path d="M2 13a3.500 3.500 0 0 0 7 0 3.500 3.500 0 0 0 7 0 3.500 3.500 0 0 0 7 0 3.500 3.500 0 0 0 7 0z" fill="#d9345f"/>',
    user: '<circle cx="16" cy="16" r="14" fill="#c9b8ff"/><circle cx="16" cy="13" r="5.500" fill="#6b4fd8"/><path d="M6 25.500c1-5 5-7 10-7s9 2 10 7a14 14 0 0 1-20 0z" fill="#6b4fd8"/>',
    gear: '<path d="M13 2h6l1 4 3 1.500 4-1.200 3 5.200-3 2.800v3.400l3 2.800-3 5.200-4-1.200L20 26l-1 4h-6l-1-4-3-1.500-4 1.200-3-5.200 3-2.800v-3.400l-3-2.800 3-5.200 4 1.200L12 6z" fill="#9aa3c4"/><circle cx="16" cy="16" r="5" fill="#fff"/>',
    flame: '<path d="M17 1c1 6 9 9 9 18a10 10 0 0 1-20 1c0-5 3-7 4-11 2 1 3 3 3.500 5C16 10 17 6 17 1z" fill="#ff7a1f"/><path d="M16.500 14c.500 3 4.500 5 4.500 9a5 5 0 0 1-10 0c0-3 2-4 2.500-6 1 .5 1.500 1 2 2 .7-1.500 1-3 1-5z" fill="#ffd23f"/>',
    gem: '<path d="M8 4h16l6 8-14 17L2 12z" fill="#35b6f5"/><path d="M8 4l3 8H2zM24 4l-3 8h9z" fill="#8edcff"/><path d="M11 12h10l-5 17z" fill="#6fd0ff"/><path d="M8 4h16l-3 8H11z" fill="#c4eeff"/>',
    heart: '<path d="M16 29S3 21 3 12a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 9-13 17-13 17z" fill="#ff4d74"/><path d="M8 9.500q-1.500 1-1.500 3.500" fill="none" stroke="#ffc2d0" stroke-width="3" stroke-linecap="round"/>',
    bolt: '<path d="M19 2L6 18h8l-2 12 14-17h-8z" fill="#ffc928"/><path d="M19 2L6 18h8z" fill="#ffe27a"/>',
    star: '<path d="M16 2l4.200 8.700 9.500 1.300-6.900 6.600 1.700 9.500L16 23.600l-8.500 4.500 1.700-9.500L2.300 12l9.500-1.300z" fill="#ffc928" stroke="#ffc928" stroke-width="2" stroke-linejoin="round"/><path d="M16 5l-3 7-7.500 1" fill="none" stroke="#fff1b8" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
    trophy: '<path d="M8 6H3c0 7 3 10 7 10M24 6h5c0 7-3 10-7 10" fill="none" stroke="#e8a200" stroke-width="3" stroke-linecap="round"/><path d="M8 3h16v9c0 6-3 9-8 9s-8-3-8-9z" fill="#ffc928"/><path d="M12 6v7" stroke="#fff1b8" stroke-width="3" stroke-linecap="round"/><path d="M14 20h4v5h-4z" fill="#e8a200"/><rect x="8" y="25" width="16" height="5" rx="2" fill="#8a4a1c"/>',
    crown: '<path d="M3 9l7 6 6-10 6 10 7-6-3 16H6z" fill="#ffc928" stroke="#ffc928" stroke-width="2" stroke-linejoin="round"/><rect x="5" y="24" width="22" height="5" rx="2" fill="#e8a200"/><circle cx="16" cy="18" r="2.600" fill="#ff5c7f"/>',
    clock: '<circle cx="16" cy="17" r="13" fill="#35b6f5"/><circle cx="16" cy="17" r="9.500" fill="#fff"/><path d="M16 11v6l4 3" fill="none" stroke="' + O + '" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/><rect x="13" y="1" width="6" height="4" rx="2" fill="#1b83c4"/>',
    snow: '<path d="M16 3v26M4.700 9.500l22.600 13M27.300 9.500l-22.600 13" stroke="#35b6f5" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="16" r="4" fill="#c4eeff"/>',
    book: '<path d="M16 7C12 4 7 4 3 5v21c4-1 9-1 13 2z" fill="#7a5cf0"/><path d="M16 7c4-3 9-3 13-2v21c-4-1-9-1-13 2z" fill="#9d86ff"/><path d="M7 11q3-.5 5 .7M7 16q3-.5 5 .7M20 11.700q2-1.200 5-.7M20 16.700q2-1.200 5-.7" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>',
    gift: '<rect x="4" y="13" width="24" height="16" rx="2" fill="#ff5c7f"/><rect x="2" y="9" width="28" height="7" rx="2" fill="#ff86a0"/><path d="M13.500 9h5v20h-5z" fill="#ffc928"/><path d="M16 9C13 1 5 3 8 7c1.500 2 5 2 8 2zM16 9c3-8 11-6 8-2-1.500 2-5 2-8 2z" fill="none" stroke="#e8a200" stroke-width="2.600"/>',
    chest: '<path d="M3 14V11a7 7 0 0 1 7-7h12a7 7 0 0 1 7 7v3z" fill="#c9742f"/><rect x="3" y="14" width="26" height="14" rx="2" fill="#a4561b"/><path d="M3 13h26v3H3z" fill="#ffc928"/><path d="M8 4.300v23.700M24 4.300v23.700" stroke="#ffc928" stroke-width="3"/><rect x="13" y="12" width="6" height="8" rx="2" fill="#ffe27a"/><circle cx="16" cy="16" r="1.500" fill="' + O + '"/>',
    check: '<circle cx="16" cy="16" r="14" fill="#2fc46b"/><path d="M9 16.500l5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    chestOpen: '<path d="M4 8L7 1h18l3 7z" fill="#8a4a1c"/><path d="M5 13q2-7 11-7t11 7z" fill="#ffe27a"/><circle cx="10" cy="12" r="3" fill="#35b6f5"/><circle cx="17" cy="10.500" r="3.500" fill="#ff5c7f"/><circle cx="23" cy="12" r="2.600" fill="#5ccf74"/><rect x="3" y="14" width="26" height="14" rx="2" fill="#a4561b"/><path d="M3 13h26v3H3z" fill="#ffc928"/><path d="M8 14v14M24 14v14" stroke="#ffc928" stroke-width="3"/><rect x="13" y="13" width="6" height="7" rx="2" fill="#ffe27a"/>'
  };
  K.art = (name, size, cls) => ART[name] ? '<svg class="art ' + (cls || '') + '" width="' + (size || 28) + '" height="' + (size || 28) + '" viewBox="0 0 32 32" aria-hidden="true">' + ART[name] + '</svg>' : K.icon(name);

  /* ---------- one accent for each section: fill, darker edge, and an ink that reads on the fill (4.5:1 or better) ---------- */
  K.ACCENTS = [
    ['#ff8a1f', '#d96500', '#3a1800'], ['#1fbfae', '#138a7d', '#002b27'], ['#7558e8', '#543ac0', '#ffffff'], ['#3fc26c', '#288f4c', '#04260f'],
    ['#ff7d9c', '#d4557a', '#42051a'], ['#3ba4f2', '#1f7cc4', '#04203a'], ['#ffc928', '#d99a00', '#4a2f00'], ['#a94bc8', '#7f2f9b', '#ffffff'],
    ['#f5705a', '#c94a35', '#330a03'], ['#55c5ee', '#2b96c0', '#03293a'], ['#4a68e0', '#3249b0', '#ffffff'], ['#9ccc3c', '#729c1c', '#1d2b00']
  ];
  K.accentVars = (si) => { const n = K.ACCENTS.length; const a = K.ACCENTS[((si || 0) % n + n) % n]; return '--a:' + a[0] + ';--a-d:' + a[1] + ';--a-ink:' + a[2]; };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

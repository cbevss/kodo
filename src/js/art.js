'use strict';
/* Kodo's picture book: the coloured icons, and the worlds the trail runs through. All drawn here as SVG. */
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

  /* ---------- things that stand beside the trail ----------
     Each is drawn standing on 0,0. --a and --b are the world's own two colours, so one tree can be green, gold or pink. */
  const THINGS = {
    tree: '<path d="M-5 0v-26h10V0z" fill="#9a5b2b"/><circle cx="0" cy="-48" r="27" fill="var(--b)"/><circle cx="-6" cy="-54" r="19" fill="var(--a)"/>',
    pine: '<path d="M-5 0v-14h10V0z" fill="#8a4f26"/><path d="M0-86l20 34H-20z" fill="var(--a)" stroke="var(--a)" stroke-width="5" stroke-linejoin="round"/><path d="M0-62l28 48H-28z" fill="var(--b)" stroke="var(--b)" stroke-width="5" stroke-linejoin="round"/>',
    bush: '<circle cx="-15" cy="-11" r="13" fill="var(--b)"/><circle cx="15" cy="-11" r="13" fill="var(--b)"/><circle cx="0" cy="-17" r="18" fill="var(--a)"/>',
    flower: '<path d="M0 0v-18" stroke="#3f9a4d" stroke-width="4" stroke-linecap="round"/><g fill="var(--c)"><circle cx="0" cy="-31" r="6"/><circle cx="7.600" cy="-25.500" r="6"/><circle cx="4.700" cy="-16.600" r="6"/><circle cx="-4.700" cy="-16.600" r="6"/><circle cx="-7.600" cy="-25.500" r="6"/></g><circle cx="0" cy="-23" r="5" fill="#ffd23f"/>',
    palm: '<path d="M-4 0q-6-32 8-58l7 4Q0-30 6 0z" fill="#b0713a"/><g fill="var(--b)"><path d="M8-58q-34-22-46 8 22-10 46-8zM8-58q34-22 46 8-22-10-46-8z"/></g><g fill="var(--a)"><path d="M8-58q-22-36-44-16 26-2 44 16zM8-58q22-36 44-16-26-2-44 16z"/></g><circle cx="5" cy="-54" r="5" fill="#8a4a1c"/><circle cx="13" cy="-53" r="5" fill="#8a4a1c"/>',
    shell: '<path d="M0 0c-20 0-24-24 0-30 24 6 20 30 0 30z" fill="#ffb1c4"/><path d="M0-2v-26M-3-3l-10-20M3-3l10-20" stroke="#f0809c" stroke-width="3" stroke-linecap="round"/>',
    parasol: '<path d="M0 0v-52" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-36-42a36 30 0 0 1 72 0z" fill="#ff5c7f"/><path d="M-13-42q0-26 13-30 13 4 13 30z" fill="#fff"/>',
    mushroom: '<path d="M-9 0q3-14 0-24H9q-3 10 0 24z" fill="#fff0df"/><path d="M-28-20q2-32 28-32t28 32q-28 8-56 0z" fill="var(--c)"/><circle cx="-10" cy="-34" r="5" fill="#fff"/><circle cx="9" cy="-40" r="4" fill="#fff"/><circle cx="14" cy="-27" r="4" fill="#fff"/>',
    rock: '<path d="M-26 0q-2-20 12-24 14-10 26 2 16 4 14 22z" fill="var(--rock, #aeb6cf)"/><path d="M-14-20q12-8 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>',
    cactus: '<path d="M0 0v-62" stroke="var(--b)" stroke-width="18" stroke-linecap="round"/><path d="M0-22h-20v-20M0-32h20v-18" fill="none" stroke="var(--b)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-72" r="7" fill="#ff7fa0"/><path d="M-3-58v40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>',
    snowman: '<circle cx="0" cy="-19" r="21" fill="#fff"/><circle cx="0" cy="-50" r="15" fill="#fff"/><circle cx="-5" cy="-53" r="2.500" fill="#2b2140"/><circle cx="5" cy="-53" r="2.500" fill="#2b2140"/><path d="M0-48l14 3-14 3z" fill="#ff8a3d"/><path d="M-13-38q13 8 26 0" fill="none" stroke="#ff5c7f" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="-22" r="2.500" fill="#2b2140"/><circle cx="0" cy="-12" r="2.500" fill="#2b2140"/>',
    coral: '<path d="M0 0v-30M0-14q-18-2-18-26M0-20q18-2 18-30M0-30q-6-8-4-24" fill="none" stroke="var(--c)" stroke-width="10" stroke-linecap="round"/>',
    weed: '<path d="M-8 0q-12-16 0-32t0-34M8 0q12-14 0-26t2-26" fill="none" stroke="var(--b)" stroke-width="9" stroke-linecap="round"/>',
    fish: '<path d="M-22-20l-16-12v24z" fill="#ff8a1f"/><ellipse cx="0" cy="-20" rx="25" ry="16" fill="#ffc928"/><path d="M-4-36q-8 16 0 32" stroke="#fff" stroke-width="6" fill="none"/><circle cx="12" cy="-23" r="3.500" fill="#2b2140"/>',
    lolly: '<path d="M0 0v-40" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-56" r="24" fill="var(--c)"/><path d="M0-56q8-8 12 2t-10 14-22-10 14-22 24 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    cake: '<path d="M-18 0l-6-24h48L18 0z" fill="#4fb8f0"/><path d="M-8 0l-3-24M8 0l3-24" stroke="#2b8fd0" stroke-width="4"/><path d="M-28-24q-2-16 12-16 2-16 16-16t16 16q14 0 12 16z" fill="#ffb1c4"/><circle cx="0" cy="-58" r="7" fill="#e0315a"/>',
    tent: '<path d="M-40 0L0-54 40 0z" fill="#ff8a1f"/><path d="M0-54L40 0H14z" fill="#d96500"/><path d="M-14 0L0-32 14 0z" fill="#2b2140"/>',
    lantern: '<path d="M0 0v-40h16" fill="none" stroke="#5a4a86" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="-24" r="20" fill="#ffd23f" opacity=".28"/><rect x="8" y="-36" width="16" height="22" rx="6" fill="#ffd23f"/>',
    planet: '<circle cx="0" cy="-32" r="24" fill="var(--c)"/><path d="M-18-46q18 8 38 0M-23-28q22 10 46 0" stroke="#fff" stroke-width="5" fill="none" opacity=".35"/><ellipse cx="0" cy="-32" rx="40" ry="9" fill="none" stroke="#ffd23f" stroke-width="5" transform="rotate(-16 0 -32)"/>',
    rocket: '<path d="M-10-14l-14 12 4-24zM10-14L24-2l-4-24z" fill="#d9345f"/><path d="M0-84q22 24 14 70h-28q-8-46 14-70z" fill="#fff"/><path d="M0-84q10 11 13 26h-26q3-15 13-26z" fill="#ff5c7f"/><circle cx="0" cy="-44" r="8" fill="#35b6f5" stroke="#8d86b8" stroke-width="3"/><path d="M-8-14h16l-8 18z" fill="#ffc928"/>',
    puff: '<path d="M-34 0a16 16 0 0 1 4-31 22 22 0 0 1 40-6 18 18 0 0 1 22 37z" fill="#fff"/>',
    bow: '<g fill="none" stroke-width="9"><path d="M-50 0a50 50 0 0 1 100 0" stroke="#ff5c7f"/><path d="M-41 0a41 41 0 0 1 82 0" stroke="#ffc928"/><path d="M-32 0a32 32 0 0 1 64 0" stroke="#5ccf74"/><path d="M-23 0a23 23 0 0 1 46 0" stroke="#4fb8f0"/></g>',
    twinkle: '<path d="M0-26l5 9 9 5-9 5-5 9-5-9-9-5 9-5z" fill="#ffe27a"/>'
  };
  /* one hidden sheet of drawings, put on the page once and pointed at from every map */
  K.sprites = () => '<svg class="sprites" width="0" height="0" aria-hidden="true">' + Object.keys(THINGS).map((k) => '<symbol id="t-' + k + '" overflow="visible">' + THINGS[k] + '</symbol>').join('') + '</svg>';

  /* ---------- twelve worlds, one for each section of a course ----------
     sky, ink on the sky, ground, ground stripe, trail, trail edge, a and b for plants, c for the bright thing, what grows, what floats by */
  const W = (name, sky, ink, g1, g2, road, edge, a, b, c, big, small, air) => ({ name, sky, ink, g1, g2, road, edge, a, b, c, big, small, air });
  const D = '#2a2350';
  K.WORLDS = [
    W('Sunny Meadow', '#a9e2ff', D, '#9be07f', '#86d269', '#ffe7a8', '#e8c06a', '#5fc65a', '#43a84c', '#ff7fa0', ['tree', 'bush', 'tree'], ['flower', 'flower', 'mushroom'], 'puff'),
    W('Pebble Beach', '#a5ecf5', D, '#ffe19a', '#ffd57c', '#fff6dc', '#e9b75c', '#55c96e', '#35a65a', '#ff7fa0', ['palm', 'parasol', 'palm'], ['shell', 'rock', 'shell'], 'puff'),
    W('Maple Woods', '#ffe0b0', D, '#f7b765', '#f0a64c', '#fff0d0', '#cf8432', '#ff8f3a', '#e0622a', '#e0415a', ['tree', 'pine', 'tree'], ['mushroom', 'rock', 'mushroom'], 'puff'),
    W('Snowy Peaks', '#cfe6ff', D, '#f1f8ff', '#dcebfb', '#ffffff', '#a9c5e6', '#6cc4b4', '#3f9c96', '#ff5c7f', ['pine', 'snowman', 'pine'], ['rock', 'bush', 'rock'], 'puff'),
    W('Cactus Canyon', '#ffd3b8', D, '#ffb27a', '#f99f62', '#ffe9c9', '#d97a40', '#6bcf7a', '#3fa860', '#ff5c7f', ['cactus', 'cactus', 'rock'], ['rock', 'flower', 'bush'], 'puff'),
    W('Coral Reef', '#8fe3f2', D, '#5cc9ea', '#46b9de', '#ffeebf', '#2f94bd', '#5fd6a4', '#2fae86', '#ff6f91', ['coral', 'weed', 'fish'], ['shell', 'coral', 'weed'], 'fish'),
    W('Mushroom Glade', '#d9c8ff', D, '#b59bf0', '#a588e6', '#f6ecff', '#7a5cc4', '#8fe0b0', '#58bd8c', '#ff5c7f', ['mushroom', 'tree', 'mushroom'], ['mushroom', 'flower', 'bush'], 'twinkle'),
    W('Blossom Hills', '#ffd6e6', D, '#b8e68c', '#a3da76', '#fff3e3', '#dba98f', '#ffa9c8', '#f57fab', '#ffffff', ['tree', 'tree', 'bush'], ['flower', 'flower', 'rock'], 'puff'),
    W('Lantern Camp', '#39347a', '#ffffff', '#3f7d6e', '#366f63', '#f2dfae', '#24504a', '#58a886', '#3b8570', '#ff8a3d', ['pine', 'tent', 'pine'], ['lantern', 'rock', 'mushroom'], 'twinkle'),
    W('Candy Valley', '#ffe3f1', D, '#ffb6d3', '#ffa3c6', '#fff9ee', '#e8749f', '#8be0d0', '#54c4b2', '#a06bf0', ['lolly', 'cake', 'lolly'], ['cake', 'lolly', 'flower'], 'puff'),
    W('Cloud Kingdom', '#8fd0ff', D, '#d8efff', '#c5e6ff', '#fff4c4', '#8dbfe8', '#ffd23f', '#f5b521', '#ff7fa0', ['bow', 'puff', 'bow'], ['puff', 'twinkle', 'puff'], 'puff'),
    W('Starlight Space', '#241c5c', '#ffffff', '#4a3a9c', '#40318c', '#d7ccff', '#231a5e', '#8f7af0', '#6a53d6', '#ff7fa0', ['planet', 'rocket', 'planet'], ['twinkle', 'rock', 'twinkle'], 'twinkle')
  ];
  K.world = (si) => K.WORLDS[((si || 0) % K.WORLDS.length + K.WORLDS.length) % K.WORLDS.length];
  K.worldVars = (si) => { const w = K.world(si); return '--sky:' + w.sky + ';--sky-ink:' + w.ink + ';--g1:' + w.g1 + ';--g2:' + w.g2 + ';--road:' + w.road + ';--edge:' + w.edge + ';--a:' + w.a + ';--b:' + w.b + ';--c:' + w.c; };
  K.thing = (name, x, y, s, flip) => '<use href="#t-' + name + '" transform="translate(' + Math.round(x) + ' ' + Math.round(y) + ') scale(' + (flip ? -s : s).toFixed(2) + ' ' + s.toFixed(2) + ')"/>';
  /* a strip of rolling hills, used behind lessons, dialogs and the welcome screen */
  K.hills = (si, h) => { const w = K.world(si); return '<svg class="hills" viewBox="0 0 1200 ' + (h || 220) + '" preserveAspectRatio="xMidYMax slice" style="' + K.worldVars(si) + '" aria-hidden="true">' +
    '<path d="M0 90Q200 10 420 80T860 60T1200 90V400H0z" fill="var(--g2)"/>' + K.thing(w.big[0], 250, 70, 1) + K.thing(w.big[1], 940, 72, 1.1) + K.thing(w.small[0], 640, 84, 1) +
    '<path d="M0 150Q260 80 560 140T1200 120V400H0z" fill="var(--g1)"/>' + K.thing(w.big[2], 1100, 142, 1.3) + K.thing(w.small[1], 820, 152, 1.2) + K.thing(w.small[2], 420, 140, 1.1) + '</svg>'; };
})(typeof window !== 'undefined' ? window.K : globalThis.K);

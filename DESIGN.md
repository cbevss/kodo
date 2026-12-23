---
name: Kodo
description: A picture book you can play. Twelve illustrated worlds, a fox with a whole body, and chunky things that squash when pressed.
colors:
  bg: "#eef7ff"
  panel: "#ffffff"
  panel2: "#e6eefb"
  line: "#d5e0f2"
  rule: "#bccbe5"
  text: "#2a2350"
  muted: "#5b5682"
  pri: "#b04400"
  pri-btn: "#ff8a1f"
  pri-d: "#d96500"
  on-pri: "#3a1800"
  sel: "#2b9df4"
  sel-d: "#1b78c4"
  sel-bg: "#e0f1ff"
  sel-t: "#0b5a9c"
  good: "#0f6e39"
  good-btn: "#2fc46b"
  good-d: "#1c9049"
  good-bg: "#d6f7e2"
  on-good: "#06331a"
  bad: "#b81848"
  bad-btn: "#d6275a"
  bad-d: "#a0143c"
  bad-bg: "#ffe1e9"
  gold: "#ffc928"
  gold-d: "#d99a00"
  on-gold: "#4a2f00"
  bg-night: "#17153a"
  panel-night: "#242150"
  panel2-night: "#312d68"
  line-night: "#3d3980"
  text-night: "#f5f3ff"
  muted-night: "#bdb8e6"
typography:
  display: { fontFamily: "Baloo 2, Trebuchet MS, system-ui, sans-serif", fontSize: "36px", fontWeight: 800, lineHeight: 1.08 }
  prompt: { fontFamily: "Baloo 2", fontSize: "27px", fontWeight: 800, lineHeight: 1.2 }
  body: { fontFamily: "Baloo 2", fontSize: "17px", fontWeight: 400, lineHeight: 1.38 }
  label: { fontFamily: "Baloo 2", fontSize: "17px", fontWeight: 700 }
  code: { fontFamily: "JetBrains Mono, Cascadia Mono, Consolas, monospace", fontSize: "16px", lineHeight: 1.6 }
rounded:
  control: "16px"
  card: "20px"
  lesson-card: "28px"
  scene: "30px"
---

# Kodo design

Kodo teaches programming to anyone, including children. The app should feel like a picture book that answers back:
bright, round, easy to read, and always slightly alive. Playful means Kodo's own fox, worlds and colours. Never copy
another product's characters, artwork or screen layouts.

`src/styles.css` holds every token. World colours live in `src/js/art.js`. The download site (`site/`) has its own look.

## Worlds

A course has up to twelve sections and each section is a place: Sunny Meadow, Pebble Beach, Maple Woods, Snowy Peaks,
Cactus Canyon, Coral Reef, Mushroom Glade, Blossom Hills, Lantern Camp, Candy Valley, Cloud Kingdom, Starlight Space.
A world sets `--sky --sky-ink --g1 --g2 --road --edge --a --b --c` and names the things that grow there. The same world
is behind the map, the section picker and the lesson, so a learner always knows where they are.

- A unit is one tall scene. The trail comes over the hill at the top and winds down through stepping stones to a chest.
- Scenery is scattered from a fixed seed, and keeps clear of the trail, the stones and Kodo.
- Stones: green with a tick when done, tangerine with a play mark and a pulse when next, white with a number when ahead,
  gold for legendary. A broken ring around a stone shows a lesson that is taken in parts.
- Kodo stands beside the next stone and hops along the trail when a lesson moves the course on.

## Colour

- **Tangerine** is the one main action on a screen. Its text is dark brown, never white, so it stays readable.
- **Blue** means chosen: the current page, the picked answer, a selected setting, and focus rings.
- **Green** is right or finished, **raspberry** is wrong, **gold** is earned. Each also has an icon or words.
- Body text is at least 4.5:1 against its ground in both themes. Use the `-t`, `good`, `bad` and `pri` tokens for text and
  the `-btn` tokens for fills.
- Night keeps the same tokens on indigo. The land gets a `.dusk` wash and the scenery fades; the stones and Kodo stay bright.

## Shape

- Things you press stand on a solid darker edge (4 to 5px) and drop onto it when pressed. Things you only read are flat
  cards with a 2px border and no edge. Keep that difference: it is how a child tells what is a button.
- Touch targets are 44px or more. Corners are 14 to 30px and grow with the size of the box.
- Never put a card in a card, a coloured bar down one side of a card, or a small label above a title.

## Type

Baloo 2 for everything, at 400, 700 and 800. JetBrains Mono for code and nothing else. Body is 17px, teaching text 20px.

## Kodo

`K.fox(mood, height, outfit, cls)` is the whole fox and `K.mascot(mood, size, outfit, cls)` is the face. The class picks what
the body does: `bob` rests, `nod` thinks, `hop` is a right answer, `shakeno` then `droop` a wrong one, `party` a finished lesson.
Tail, ears and eyes move by themselves. Tapping Kodo gets a reaction. On wide windows Kodo stands beside the question; on
narrow ones Kodo climbs up from behind the answer panel.

## Motion

- Move `transform` and `opacity` only. Entrances use the spring curve and take under half a second.
- Something small is always moving (tail, clouds, the next stone), and one thing moves big at a time.
- Big moments: the circle opening into a lesson, the answer panel springing up, three stars and confetti at the end, the
  streak fire, the chest.
- Never make a learner wait for an animation. Every control works from the first frame.
- `.no-motion` (Settings) and the system's reduced-motion setting turn all of it off, and every screen must still read well.

## Christmas

From 1 December to 5 January `.festive` lays snow over every world, drops snowflakes, hangs lights on the side bar and gives Kodo
a Santa hat. The colours of actions and answers do not change. It can be turned off in Settings.

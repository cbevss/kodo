---
name: Kodo
description: Plain pages, one bright accent for each section, solid things to press, and one fox.
colors:
  bg: "#ffffff"
  panel: "#ffffff"
  panel2: "#f1f2f5"
  line: "#e4e6eb"
  rule: "#cdd1d9"
  text: "#2c2e36"
  muted: "#636875"
  pri: "#b04400"
  pri-btn: "#ff8a1f"
  pri-d: "#d96500"
  on-pri: "#3a1800"
  sel: "#2b9df4"
  sel-d: "#1b78c4"
  sel-bg: "#e8f4fe"
  sel-t: "#0b5a9c"
  good: "#0f6e39"
  good-btn: "#2fc46b"
  good-d: "#1c9049"
  good-bg: "#dcf6e6"
  on-good: "#06331a"
  bad: "#b81848"
  bad-btn: "#d6275a"
  bad-d: "#a0143c"
  bad-bg: "#ffe6ec"
  gold: "#ffc928"
  gold-d: "#d99a00"
  on-gold: "#4a2f00"
  bg-night: "#15171d"
  panel-night: "#15171d"
  panel2-night: "#252932"
  line-night: "#30353f"
  text-night: "#f1f2f5"
  muted-night: "#a8aebb"
typography:
  display: { fontFamily: "Baloo 2, Trebuchet MS, system-ui, sans-serif", fontSize: "32px", fontWeight: 700, lineHeight: 1.12 }
  prompt: { fontFamily: "Baloo 2", fontSize: "27px", fontWeight: 700, lineHeight: 1.2 }
  body: { fontFamily: "Baloo 2", fontSize: "17px", fontWeight: 400, lineHeight: 1.38 }
  label: { fontFamily: "Baloo 2", fontSize: "17px", fontWeight: 700 }
  code: { fontFamily: "JetBrains Mono, Cascadia Mono, Consolas, monospace", fontSize: "16px", lineHeight: 1.6 }
rounded:
  control: "16px"
  card: "18px"
  dialog: "22px"
---

# Kodo design

Kodo teaches programming to anyone, including children. The app should feel calm, clear and friendly: a plain page, one bright
colour at a time, big solid things to press, and one fox. It was a picture book with illustrated worlds in 1.5.0, and that was too
cartoony. Do not bring scenery back. Follow the principles of good learning apps, but never copy another product's characters,
artwork or screens.

`src/styles.css` holds every token. Section accents live in `src/js/art.js` (`K.ACCENTS`). The download site (`site/`) has its own look.

## The map

- The page is white, or near-black at night. Nothing is drawn behind the path.
- Each of the twelve sections has one accent: a fill, a darker edge and an ink that reads on it (4.5:1 or better), set as `--a --a-d --a-ink`.
- The unit banner is a flat block of the accent. It sticks to the top while its unit is on screen and opens the unit notes.
- Lessons are round coins on a gentle zigzag. Done is a tick in the accent, next is a play mark with a ring, ahead is grey with a lock.
  The ring has gaps when a lesson is taken in parts, and only the next lesson has one.
- One Kodo stands beside the next lesson. There is no other fox on the map.

## Getting around

- Five tabs: Learn, Practice, Rewards (quests and shop), Compete (league and friends), Profile (profile and settings). A tab with two
  pages shows them as underlined page tabs at the top. Do not add a sixth tab; find the one it belongs to.
- The language is switched from the header. The button shows the language and its score, and opens a sheet with the learner's
  languages, the way to the next mark, and every other language. Picking one opens the map at its next lesson.

## The score

Every language is scored the same way: 2 points a unit, 10 a section, 120 for the whole course. Finished parts of lessons count
towards it, units skipped with a test count in full, and it is rounded down. It is Kodo's own measure of the course and must not be
described as an outside qualification.

## Colour

- **Tangerine** is the one main action on a screen. Its text is dark brown, never white, so it stays readable.
- **Blue** means chosen: the current page, the picked answer, a selected setting, and focus rings.
- **Green** is right or finished, **raspberry** is wrong, **gold** is earned. Each also has an icon or words.
- Body text is at least 4.5:1 against its ground in both themes. Use the `-t`, `good`, `bad` and `pri` tokens for text and
  the `-btn` tokens for fills. Large numbers may go down to 3:1.

## Shape

- Things you press stand on a solid darker edge (4 to 5px) and drop onto it when pressed. Things you only read are flat
  cards with a 2px border and no edge. Keep that difference: it is how a child tells what is a button.
- Touch targets are 44px or more. Corners are 14 to 22px and grow with the size of the box.
- Never put a card in a card, a coloured bar down one side of a card, or a small label above a title.

## Type

Baloo 2 for everything: 400 for text, 700 for headings and buttons, 800 only for big numbers. JetBrains Mono for code and nothing
else. Body is 17px, teaching text 20px.

## Kodo

`K.fox(mood, height, outfit, cls)` is the whole fox and `K.mascot(mood, size, outfit, cls)` is the face. The class picks what
the body does: `bob` rests, `nod` thinks, `hop` is a right answer, `shakeno` then `droop` a wrong one, `party` a finished lesson.
Tapping Kodo gets a reaction. On wide windows Kodo stands beside the question; on narrow ones Kodo looks over the answer panel
when an answer is wrong. One fox on a screen is enough.

## Motion

- Move `transform` and `opacity` only. Entrances take under half a second.
- Big moments: three stars and confetti at the end of a lesson, the streak, the chest.
- The streak, before the lesson's numbers, on the app's own background: yesterday's number under a grey flame. The flame squashes flat and
  warms from grey through amber to orange, leaps up in a whirl of fire, lands as the number rolls on, springs up tall and settles
  into a gentle sway, with a bit of fire coming loose now and then. The week and the button follow. Friends' flames then do the
  same in small, one by one; a friend who has not played today stays grey. Flat colour, no glow, nothing else in the picture. The
  picture (flame.js), sound and vibration (sfx.js) share the clock in `K.FIRE`, and there is no way past a flame until it is lit.
- Never make a learner wait for an animation. Every control works from the first frame.
- `.no-motion` (Settings) and the system's reduced-motion setting turn all of it off, and every screen must still read well.

## Christmas

From 1 December to 5 January `.festive` lets a little snow fall behind the page and gives Kodo a Santa hat. The snow stays behind the
header, the tabs and the cards. The colours of actions and answers do not change. It can be turned off in Settings.

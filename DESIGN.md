---
name: Kodo
description: Programming courses drawn as orienteering maps, with the course overprinted in purple.
colors:
  bg: "#ffffff"
  panel: "#ffffff"
  panel2: "#eef1ea"
  legend: "#f4f6f1"
  line: "#d9ded2"
  rule: "#a9b3a4"
  text: "#16201a"
  muted: "#56635a"
  pri: "#8f2bb8"
  pri-btn: "#8f2bb8"
  pri-d: "#6f1d92"
  pri-bg: "#f3e6f9"
  on-pri: "#ffffff"
  acc: "#b4511a"
  good: "#2a7438"
  good-btn: "#2e7d3c"
  good-bg: "#e3f1dd"
  bad: "#b92d1b"
  bad-btn: "#c8321f"
  bad-bg: "#fbe5df"
  gold: "#f5b521"
  gold-ink: "#7d5200"
  on-gold: "#33250a"
  blue: "#17699b"
  lock: "#8e988f"
  lock-t: "#647067"
  m-ground: "#ffffff"
  m-open: "#fbdc72"
  m-veg: "#d7e8bf"
  m-veg2: "#b4d391"
  m-water: "#c6e3f4"
  m-shore: "#2f8fc4"
  m-ctr: "#b5672f"
  rail: "#1f3a2a"
  rail-2: "#2b4c38"
  rail-text: "#edf3ea"
  rail-muted: "#abc0ae"
  code-bg: "#f3f5ef"
  code-comment: "#5c685e"
  bg-night: "#0f1511"
  panel-night: "#151d17"
  panel2-night: "#1e2921"
  legend-night: "#121913"
  line-night: "#29352c"
  rule-night: "#485a4c"
  text-night: "#e8efe6"
  muted-night: "#a0b0a2"
  pri-night: "#d3a2f0"
  pri-btn-night: "#9642c4"
  pri-d-night: "#7a31a4"
  pri-bg-night: "#2a1c35"
  acc-night: "#e59355"
  good-night: "#86d48a"
  good-bg-night: "#172b1b"
  bad-night: "#ff9580"
  bad-bg-night: "#3a1c16"
  gold-ink-night: "#f5c659"
  blue-night: "#79c2ea"
  lock-night: "#66756a"
  lock-t-night: "#93a396"
  m-ground-night: "#121a14"
  m-open-night: "#4a3f16"
  m-veg-night: "#1c3020"
  m-veg2-night: "#26432b"
  m-water-night: "#153243"
  m-shore-night: "#3d88ad"
  m-ctr-night: "#80512b"
  rail-night: "#0a0f0c"
  rail-2-night: "#1b2a20"
  rail-muted-night: "#93a595"
  code-bg-night: "#0b100d"
  code-comment-night: "#8a9a8e"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "38px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.15
  numeral:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "23px"
    fontWeight: 700
    lineHeight: 1
  prompt:
    fontFamily: "Barlow, Segoe UI, system-ui, sans-serif"
    fontSize: "25px"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "Barlow, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
  body:
    fontFamily: "Barlow, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  label:
    fontFamily: "Barlow, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  caption:
    fontFamily: "Barlow, Segoe UI, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
  code:
    fontFamily: "JetBrains Mono, Cascadia Mono, Consolas, DejaVu Sans Mono, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: "0"
  control: "2px"
  toggle: "13px"
  circle: "50%"
spacing:
  tight: "8px"
  gap: "12px"
  box-y: "14px"
  box-x: "16px"
  column: "18px"
  section: "22px"
  page-x: "32px"
components:
  button:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-primary:
    backgroundColor: "{colors.pri-btn}"
    textColor: "{colors.on-pri}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-primary-hover:
    backgroundColor: "{colors.pri-d}"
    textColor: "{colors.on-pri}"
  button-primary-big:
    backgroundColor: "{colors.pri-btn}"
    textColor: "{colors.on-pri}"
    rounded: "{rounded.control}"
    padding: "12px 24px"
  button-success:
    backgroundColor: "{colors.good-btn}"
    textColor: "{colors.on-pri}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-danger:
    backgroundColor: "{colors.bad-btn}"
    textColor: "{colors.on-pri}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-gold:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-ghost:
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-disabled:
    backgroundColor: "{colors.panel2}"
    textColor: "{colors.muted}"
  legend-box:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "14px 16px"
  title-block:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "14px 18px"
  input:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "8px 11px"
  option:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "11px 14px"
    height: "50px"
  option-selected:
    backgroundColor: "{colors.pri-bg}"
    textColor: "{colors.text}"
  nav-item:
    textColor: "{colors.rail-muted}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
  nav-item-hover:
    backgroundColor: "{colors.rail-2}"
    textColor: "{colors.rail-text}"
  nav-item-active:
    backgroundColor: "{colors.rail-text}"
    textColor: "{colors.rail}"
  control-circle:
    textColor: "{colors.pri}"
    rounded: "{rounded.circle}"
    size: "40px"
  control-circle-current:
    backgroundColor: "{colors.pri-btn}"
    textColor: "{colors.on-pri}"
    rounded: "{rounded.circle}"
    size: "40px"
  control-circle-legendary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.circle}"
    size: "40px"
  start-tag:
    backgroundColor: "{colors.pri-btn}"
    textColor: "{colors.on-pri}"
    rounded: "{rounded.control}"
    padding: "3px 10px 4px"
  scale-bar:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.none}"
    height: "12px"
  progress-bar:
    backgroundColor: "{colors.panel2}"
    rounded: "{rounded.control}"
    height: "8px"
  code-block:
    backgroundColor: "{colors.code-bg}"
    textColor: "{colors.text}"
    typography: "{typography.code}"
    rounded: "{rounded.none}"
    padding: "13px 16px"
---

# Design System: Kodo

## Overview

**Creative North Star: "The Course Overprint"**

Kodo is printed like an orienteering map. The ground is white, the terrain is drawn in map inks (brown contours, pale green thicket, yellow open land, blue water), text and paths are black ink, and the course is overprinted on top in purple: a start triangle, numbered control circles, a double finish circle, legs solid where travelled and dashed ahead. Everything around the map behaves like the sheet's margin: a title block at the top of each screen, a legend column on the right, and a deep forest-green rail on the left. A lesson is a control; finishing one punches it.

The surface is flat, ruled and dense in the way a printed legend is dense. Boxes are square with hairline rules, controls carry a small 2px corner, numerals are condensed and tabular, and colour means something each time it appears. The system rejects the look it replaced: a winding trail of chunky raised buttons under coloured unit banners. It is not childish, and the fox mascot is a companion on the map, never the decoration of a box.

Light is the default theme and is called the day map; dark is the night variant: the same inks on a near-black forest ground, with ink colours lightened for text and fills kept saturated. Motion is state feedback only, with one authored moment: when a lesson is finished, the control circle draws itself around the fox. A no-motion setting removes every animation and transition.

**Key Characteristics:**
- White ground, hairline rules, square legend boxes, 2px controls.
- Course purple reserved for the route, the current or selected item, and the primary action.
- Terrain drawn in map inks; the course overprinted on it as inline SVG and positioned buttons.
- Barlow for the interface, Barlow Condensed for titles and numerals, JetBrains Mono for code only.
- One ink progress bar and one segmented map scale bar carry all progress.
- Flat: one shadow, used only by the dialog and the toast.
- Every asset bundled; no remote fonts, scripts or images.

## Colors

Map inks on a white ground, with one overprint colour. The frontmatter is normative; keys ending in `-night` are the dark theme's value for the same token, and a token with no `-night` key keeps its day value.

### Primary
- **Course Purple** (`pri`, `pri-btn`): the course overprint. Control circles, legs already travelled, control numerals, the current row of the control sheet, selected answers and choices, the Start tag, the primary button, the fill of the map scale bar, the focus ring, the text caret and selection. `pri` is the ink (lines and text) and `pri-btn` is the fill; in the day map they are the same colour, at night the ink lightens and the fill stays saturated.
- **Deep Purple** (`pri-d`): hover of the primary button only.
- **Purple Wash** (`pri-bg`): the ground behind a selected or current item.

### Secondary
- **Finish Gold** (`gold`, with `on-gold` text and `gold-ink` for gold as text or icon): earned things only. A legendary control, a chest ready to open, the boost notice, XP icons.

### Tertiary
- **Terrain inks** (`m-open` open land, `m-veg` and `m-veg2` thicket, `m-water` with `m-shore` outline, `m-ctr` contours): fills and strokes of the drawn map. `m-veg2` also fills the bars of the weekly activity chart.
- **Pass Green** (`good`, `good-btn`, `good-bg`): a correct answer, a finished control's status, the success button.
- **Fault Red** (`bad`, `bad-btn`, `bad-bg`): a wrong answer, hearts, destructive buttons, form errors.
- **Water Blue** (`blue`): streak freeze, the timer, and keywords in code.
- **Contour Rust** (`acc`): numbers in code.

### Neutral
- **Sheet White** (`bg`, `panel`, `m-ground`): page, boxes and map ground.
- **Margin Grey-Green** (`legend`, `panel2`): the legend column ground; hover and inset fills.
- **Hairline** (`line`) and **Rule** (`rule`): `line` divides rows inside a box; `rule` frames a box, a title block, a map sheet and every control at rest.
- **Map Ink** (`text`) and **Faded Ink** (`muted`): text, the ink progress bar, the scale bar's dark segments, the hover border of any control.
- **Unvisited Grey** (`lock`, `lock-t`): dashed locked controls and legs ahead; `lock-t` when grey is text.
- **Forest Rail** (`rail`, `rail-2`, `rail-text`, `rail-muted`): the navigation rail, its hover fill and its two text levels.
- **Code Ground** (`code-bg`, `code-comment`): code blocks, the answer tray, comments.

### Named Rules
**The Overprint Rule.** Course purple is reserved for the route, the current or selected item, and the primary action. If it is purple, it is either on the course, chosen, or the next thing to press. One primary button per view.

**The Ink and Fill Rule.** Every semantic colour has an ink token for lines and text and a fill token for solid buttons (`pri` and `pri-btn`, `good` and `good-btn`, `bad` and `bad-btn`, `gold-ink` and `gold`). Text on a fill is white, or `on-gold` on gold. Never set text in a fill token at night, and never fill a button with an ink token.

**The Terrain Stays on the Map Rule.** Terrain inks colour the drawn map and data fills. They never colour a button, a border or a line of text.

## Typography

**Display Font:** Barlow Condensed 600 and 700 (with Barlow, Arial Narrow)
**Body Font:** Barlow 400, 500, 600, 700 (with Segoe UI, system-ui)
**Label/Mono Font:** JetBrains Mono 400 and 700 (with Cascadia Mono, Consolas)

**Character:** A highway-sign sans and its condensed cut, the lettering of map margins and control descriptions, beside a plain programmer's mono. All three ship as woff2 files in `src/assets/fonts`; the content security policy allows no remote font.

### Hierarchy
- **Display** (Condensed 700, 38px, 1.05, 0.005em, balanced wrap): one page title per screen, in the title block. 46px on the first-run and lesson-finished screens, 28px for a dialog title.
- **Headline** (Condensed 600, 24px, 1.15): section headings inside a screen.
- **Numeral** (Condensed 700, line-height 1, 20 to 44px): every figure that reads as a map number. Control numbers on the sheet (23px), unit numbers (40px), control sheet numbers (20px), title block values (24px), result tiles (30px), profile figures (26px), league places (21px).
- **Prompt** (Barlow 700, 25px, 1.25): the exercise question. It is set in the interface face, not the condensed one.
- **Title** (Barlow 700, 17 to 18px): unit names, box headings, row titles.
- **Body** (Barlow 400, 16px, 1.45): running text; guidebook prose at 16.5px, capped at 68ch.
- **Label** (Barlow 600, 15px; 14px small, 16.5px big): buttons and controls. Sentence case, no tracking.
- **Caption** (Barlow 400 or 600, 13 to 14.5px, `muted`): status text, table headers, the term of a title block figure.
- **Code** (JetBrains Mono 400, 15px, 1.6; 17.5px in the large exercise block): code and typed answers.

### Named Rules
**The Three Faces Rule.** Barlow for the interface, Barlow Condensed for titles and numerals, JetBrains Mono for code only. Mono never labels a button or a heading; the one non-code use in the build is the lesson timer.

**The Tabular Rule.** Figures are tabular everywhere (set once on the body), so counts in the ledger, the league table and the scale bar do not shift as they change.

**The Sentence Case Rule.** Labels are sentence case at normal tracking. The build has no uppercase tracked labels above headings and no small caps.

## Layout

A three-column sheet filling the window: navigation rail (216px), main column (fluid), legend column (344px). The main column scrolls on its own, with 28px top and 32px side padding around content capped at 700px. The legend column scrolls on its own with 18px padding and 14px between boxes. The rail holds the fox and wordmark, eight destinations, and at its foot a ruled ledger of streak, gems and hearts.

Every screen opens with a title block: page title and one line of description on the left, up to two condensed figures ruled off on the right. Below it, content is either map sheets (Learn) or ruled lists whose rows share borders, so a list reads as one box with hairlines rather than a stack of cards.

A lesson replaces the whole sheet: a 640px column (688px for the top strip) with the scale bar on top, the exercise in the middle and a ruled footer holding the check button.

Rhythm is tight and uneven on purpose: 8px between sibling controls, 12 to 14px inside rows and boxes, 22 to 26px between blocks, 34px above a section heading. Minimum window is 960 by 640. At 1180px and below the rail collapses to 64px of icons and the legend column narrows to 312px; at 1000px and below the legend column is removed and the main padding drops to 24px.

## Elevation & Depth

Flat. Depth is carried by rules and ground: white boxes on the grey-green margin, a 1px frame, hairlines between rows. Nothing at rest has a shadow, a gradient or a raised edge. Pressing a button moves it down 1px.

### Shadow Vocabulary
- **Floating sheet** (`box-shadow: 0 12px 32px rgba(22, 32, 26, .18)`; night `0 12px 32px rgba(0, 0, 0, .55)`): the dialog and the toast only, the two things that sit above the sheet.
- **Selection inset** (`box-shadow: inset 0 0 0 1px` in the state colour): thickens the border of a selected, correct or wrong item without changing its size.
- **Current control halo** (`box-shadow: 0 0 0 5px` course purple at 24%): marks the current control on the map.

### Named Rules
**The Printed Sheet Rule.** Surfaces are flat. A shadow means the thing is floating above the sheet, and only the dialog and the toast do.

## Shapes

Two corners and one circle. Legend boxes, title blocks, map sheets, tables, code blocks, result tiles and list rows are square (0) with 1px rules. Controls the learner presses or types into (buttons, nav items, inputs, answer options, chips, segments, the Start tag) have a 2px radius and a 1.5px border. Circles belong to the course: control nodes, their map key samples and the finish mark. The settings toggle (13px pill with a round knob) is the one other round form.

Line weights are fixed: 1px hairlines and frames, 1.5px control borders and the scale bar frame, 2.6px for the course overprint (2px dashed when locked), 4px for the finish mark. Icons are one system: stroked, 24 by 24 grid, round caps and joins, 2px stroke in `currentColor` (2.6px inside small control circles), sized 1.2em by default.

### Named Rules
**The Square Legend Rule.** Anything that holds information is square with a 1px rule. Anything pressed has 2px corners. Nothing has a soft, rounded-card corner.

**The Round Means Control Rule.** A circle on screen is a control on the course. Avatars, badges and stat chips are not circles; language badges are square.

## Components

### Buttons
Plain ruled controls; the primary one is an overprint.
- **Shape:** 2px corners, 1.5px border, 9px 16px padding, Barlow 600 at 15px. Small is 6px 12px at 14px; big is 12px 24px at 16.5px.
- **Default:** white ground, `rule` border, ink text. Hover turns the border to ink.
- **Primary:** course purple fill and border, white text; hover is deep purple. One per view.
- **Success, Danger, Gold:** solid `good-btn`, `bad-btn` or `gold` fills, used for Continue after a correct answer, for Continue after a wrong answer and destructive actions, and for going legendary or claiming an earned reward.
- **Ghost:** no border, `muted` text; hover gives a `panel2` ground.
- **States:** press moves 1px down (80ms); disabled is `panel2` ground, `line` border, `muted` text; focus is a 2px course purple outline offset 2px (light on the rail).
- **Icon button:** 38px square, 2px corners, `muted` icon, `panel2` ground on hover.

### Legend boxes and title block
- **Legend box:** white, 1px `line` border, square, 14px 16px padding. A heading row sets a 700 title against an underlined text link.
- **Title block:** white, 1px `rule` border, square, 14px 18px padding. Page title and description left; figures right, each ruled off by a 1px `line` and set as caption over condensed numeral.
- **Ruled list:** rows are legend boxes with the top border removed after the first, so shared edges are single hairlines. Used by practice, shop, quests and settings.
- **Result tiles and profile figures:** one framed box divided by hairlines into cells, each a caption over a condensed numeral with a small tinted icon.

### Map sheet (signature)
One per unit: a head row with the condensed unit number, name, description and the Notes button, then a sheet of aspect 640 by 230. The terrain is generated inline SVG, seeded per course and unit, so every unit has its own ground. The course is overprinted: start triangle, legs, then 40px control circles positioned over the drawing as real buttons.
- **Control done:** purple ring and tick on a translucent ground.
- **Control current:** solid purple, white play icon, a soft halo, and the Start tag (purple, 2px corners) carrying the fox.
- **Control locked:** 2px dashed grey ring; the leg to it is dashed grey.
- **Legendary:** gold fill inside the purple ring.
- **Chest (finish):** a double circle; gold when ready, green when opened.
- **Control number:** condensed 23px purple, set off the circle's shoulder with a ground-coloured halo so it stays legible over terrain.
- **Locked unit:** the whole drawing goes greyscale at half strength.

### Control sheet and map key
The legend column's reading of the current unit. The control sheet is a ruled list of rows: condensed purple number, lesson name, status at the right; the current row has the purple wash and reads Start; done rows read in green; locked rows in grey. The map key is a two-column list of miniature control symbols with their meanings.

### Progress
- **Map scale bar:** 12px high, 1.5px ink frame, eight alternating ink and white segments, filled from the left in course purple, with 0, the current value and the maximum set beneath. Used for today's goal. The lesson's progress bar is the same form with ten faint segments.
- **Ink bar:** 8px, `panel2` track, ink fill, 2px corners. Used for every other count toward a total (quests, course completion).

### Answer options, chips and fields
- **Option:** 50px minimum height, 2px corners, 1.5px `rule` border, with a square key cap showing its number key. Selected is purple border, purple wash and a solid purple key cap; correct and wrong swap in the green or red ink, wash and inset. Wrong shakes once.
- **Chip:** 2px corners, at least 44 by 42px; a used chip takes the purple wash; its vacated place is a blank `panel2` block.
- **Gap slot:** a 2px underline in code that takes the purple, green or red wash when filled, right or wrong.
- **Input:** 2px corners, 1.5px `rule` border, ink border on hover, purple border and 2px outline on focus. The code answer field is square on the code ground.
- **Feedback footer:** a hairline above the check button at rest; after checking it becomes a framed green or red box with the verdict, the right answer and the reason.

### Navigation
Forest rail. Items are icon and label at 15.5px, 500 weight, in `rail-muted`; hover takes the lighter rail fill; the current item inverts to a light block with forest text. The ledger at the foot lists streak, gems and hearts as rows with the figure right-aligned.

### League results table
A framed table set like a results list: condensed place numbers right-aligned (ink for the top three, grey below), learner, XP and the gap to the place above. The learner's own row has the `panel2` ground. Promotion and demotion cut lines are full-width rows with a 1.5px dashed ink rule above.

### Code
Square block on the code ground with a 1px border, JetBrains Mono 15px at 1.6. Keywords blue, strings green, numbers rust, functions gold ink, comments grey italic.

### Mascot
The fox keeps its own colours and is not themed. It appears where the learner is: in the rail, on the Start tag, beside feedback, inside the finish mark.

### Motion
State changes only. Hover and colour changes run 120 to 150ms; the toggle knob, toast, dialog and exercise entrance run 180 to 250ms on `cubic-bezier(.16, 1, .3, 1)`; bar fills run 400 to 500ms on the same curve. The one authored moment is the finish mark: a 4px purple circle, 208px across, sweeps itself closed around the fox in 900ms with the control number at its shoulder. The no-motion setting removes all animation and transition; the operating system's reduced-motion preference cuts animations to a single near-instant pass.

## Do's and Don'ts

### Do:
- **Do** keep course purple for the route, the current or selected item, and the primary action, and nothing else.
- **Do** frame information in square boxes with 1px rules and give pressed controls 2px corners and a 1.5px border.
- **Do** show progress with the ink bar, or with the segmented scale bar for the daily goal and lesson progress.
- **Do** set titles and every map-style figure in Barlow Condensed, the interface in Barlow, and code in JetBrains Mono.
- **Do** use the ink token for lines and text and the fill token for solid buttons, so the night variant stays legible.
- **Do** build both themes from the same tokens; the day map is the default and night changes token values only.
- **Do** draw icons from the single stroked 24-grid set in `currentColor`.
- **Do** bundle every font and image inside the app.
- **Do** keep every animation behind the no-motion setting.

### Don't:
- **Don't** raise buttons with a thick bottom edge or offset shadow, or lay lessons out as a winding trail of round buttons under coloured unit banners; that look is the confirmed anti-reference.
- **Don't** put a drop shadow on anything except the dialog and the toast; the selection inset and the current control's halo are the only other uses of `box-shadow`.
- **Don't** round a box. Corners are 0 or 2px; circles are course controls.
- **Don't** use terrain inks for buttons, borders or text.
- **Don't** use gold for anything that was not earned.
- **Don't** add a third kind of progress indicator such as a ring or a stepper.
- **Don't** set interface labels in the mono face.
- **Don't** load a font, script or image from the network.
- **Don't** treat the scale bar's alternating segments as decoration to be removed: the repeating stripes are the map scale and are deliberate.

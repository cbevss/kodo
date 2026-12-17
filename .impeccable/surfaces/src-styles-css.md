---
version: 1
slug: "src-styles-css"
primary_target: "src/styles.css"
related_targets: ["src/js/views.js","src/js/lesson.js"]
---

# Kodo app shell and every screen

Scope: the whole desktop app (src/styles.css, src/js/views.js, src/js/lesson.js). Visitor mode: Operate.
Audience and job: anyone learning a programming language, in a short session, completing one lesson. Constraints: fox mascot stays; must not look like Duolingo; must not look childish; dark and light themes; no remote assets; minimum window 960 by 640.

## Direction contract

THESIS: A course is a route across a map, and a lesson is a control you punch. Kodo refuses the category default of a winding trail of chunky 3D buttons under coloured unit banners.

OWN-WORLD: Orienteering map and legend. White ground, brown contour lines, pale green thicket, yellow open land, blue water, black ink for text and paths, and course purple reserved for the route, the current control and the primary action. Deep forest-green navigation rail. Barlow for the interface, Barlow Condensed for control numerals and page titles, JetBrains Mono for code only. Square-cornered legend boxes with hairline rules; tabular figures. Night variant: the same inks on a near-black forest ground.

STORY: The learner sees where they are on the course, what the next control is, and starts it in one click. Finished controls stay punched; the unit ends at a finish circle with the reward.

FIRST VIEWPORT: Left, a forest-green rail with the fox, wordmark and eight destinations, and at its foot a ruled ledger of streak, gems and hearts. Centre, a title block for the language, then one map sheet per unit: terrain drawn in map inks, the course overprinted in purple as a start triangle, four numbered control circles and a double finish circle, legs solid where travelled and dashed ahead, a Start tag carrying the fox at the current control. Right, the legend column: today's goal as a map scale bar, the control sheet for the current unit, and the map key. Quests and the league are destinations in the rail, not cards in the legend.

Signature move: the course overprint on a drawn map, with the daily goal and lesson progress as map scale bars. Motion grammar: state only, 150 to 250 ms, one authored moment when a lesson is finished (the control circle draws itself around the fox).

FORM: challenger adopted by the owner, catalog world notation-diagram-systems-orienteering-map; seed:defcd1455af9c47a.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

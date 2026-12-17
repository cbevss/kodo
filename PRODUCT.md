# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(An Electron desktop app for Windows and Linux whose interface is plain HTML, CSS and JavaScript. A phone version served as a web page is planned and not built.)

## Users

Everyone equally (confirmed 2026-12-17): adult beginners fitting short sessions around work or study, teens and students, and working developers picking up another language. No single group leads. A session is a few minutes at a desk or laptop, often in the evening.

## Product Purpose

Kodo teaches programming languages in bite-sized lessons with streaks, XP, hearts, gems, quests, leagues and achievements. It is free, open source (MIT) and works offline. Success is a learner coming back tomorrow and finishing units.

## Positioning

Sixteen programming languages in one free desktop app with no ads, no subscription and no tracking, usable with no internet connection. An account is optional and only adds cloud save and real league rivals.

## Operating Context

- Learn: a course is units; a unit is lessons, a guidebook and a chest. Lessons are short exercise runs: choose an answer, fill a gap, order lines, type code, match pairs.
- Practice, Leagues (weekly, promotion and demotion), Quests (daily and monthly), Shop (gems buy hearts, streak freezes, outfits), Profile (stats, achievements), Settings.
- Number keys pick an answer; Enter checks and continues.

## Capabilities and Constraints

- Vanilla JavaScript on a global `K`, no bundler, no framework. One stylesheet, `src/styles.css`; markup is built as strings in `src/js/views.js`, `src/js/lesson.js` and `src/js/util.js`.
- Strict content security policy: no remote fonts, scripts or images. Every asset ships inside the app.
- Dark and light themes both exist and both must keep working. Animations can be switched off.
- Minimum window 960 by 640.
- `scripts/shot.js` drives every screen and writes the screenshots in `docs/`.

## Brand Commitments

- The name Kodo and the fox mascot stay (confirmed 2026-12-17). The mascot's colours are not binding.
- Kodo must not look like Duolingo. The owner's words: "it just looks like you copied how Duolingo looks a lot". The current layout and component look are an anti-reference.
- Kodo must not look childish.

## Evidence on Hand

- 16 courses, 96 units, 384 lessons, 1586 exercises in `src/content/`.
- No testimonials, user numbers or press. None may be invented.

## Product Principles

1. The lesson is the product: nothing on screen competes with the exercise in front of the learner.
2. Reward is earned and brief; it never talks down to the learner.
3. Works with no connection and no account, always.
4. One app for a first-timer and a working developer: plain words, real code.

## Accessibility & Inclusion

Keyboard operation of lessons is a shipped feature and must survive. Reduced motion is a user setting.

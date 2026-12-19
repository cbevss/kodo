# Writing Kodo lessons

Kodo teaches people who have **never written code**. A lesson shows an idea first, then asks about that idea.
It never asks about something the learner has not been shown.

## Shape of a course

| Level | Count | Notes |
| --- | --- | --- |
| Sections | 12 per course | Section 1 assumes nothing at all. Each later section builds on the ones before. |
| Units | 5 per section | A unit is one topic, such as "Variables". |
| Lessons | 4 to 8 per unit | Four is the norm. Add a lesson when a unit would otherwise squeeze too many new ideas into one; the map grows downwards to fit. Kodo adds a "unit review" lesson at the end by itself. |
| Steps | 2 to 5 teaching cards and 8 to 12 exercises per lesson | A lesson takes about five minutes. |

That is 60 units and at least 240 written lessons, 300 on the map, for every course.

After adding a section file, run `node scripts/link-content.js`: it rewrites the content script tags in
`src/index.html` so the app loads every section in order.

Files: `src/content/<id>.js` holds the course header. `src/content/<id>.1.js` to `<id>.12.js` hold one section each:

```js
'use strict';
K.section('csharp', {
  t: 'First steps', d: 'Print text, do sums and store values.',
  units: [
    { t: 'Hello, C#', d: 'Your first lines of code.', lessons: [
      { t: 'Your first line', s: [ /* steps */ ] }
    ] }
  ]
});
```

## Steps

A lesson's `s` is a list of steps, shown in order.

**Teaching card.** Shows an idea. No question.

```js
{ k: 'Heading', x: ['One to three short paragraphs.', 'Plain words.'], c: 'example code', o: 'what the example prints' }
```

`c` and `o` are optional. `o` needs `c`. Each paragraph is at most 240 characters. The example is at most 9 lines.

**Exercises.** `y` is the explanation shown after the answer; it is required where listed. `w` is always exactly three wrong answers.

| Step | Fields | What the learner does |
| --- | --- | --- |
| Question | `{ q, a, w, y, c? }` | Picks one of four answers. `c` is optional code shown above. |
| Output | `{ out, a, w, y, p? }` | Reads code, picks what it prints. `p` replaces the default prompt. |
| Fill | `{ fill, a, w, y, p? }` | `fill` is code with exactly one `___`. Picks the piece that goes there. |
| Build | `{ build, p }` | Puts shuffled pieces in order to make one line of code (3 to 14 pieces). `p` says what to build. |
| Type | `{ type, p }` | Types one short line (44 characters at most). Not in the first two units of a course. |
| True or false | `{ tf, a, y }` | `a` is `true` or `false`. |
| Bug | `{ bug, a, y }` | `bug` is 2 to 7 lines; `a` is the index (from 0) of the broken line. |
| Match | `{ match }` | 3 to 5 pairs `[left, right]`. |

## Rules for teaching

1. **Show before asking.** Every exercise can be answered from the cards in this lesson and earlier lessons. If an
   exercise needs a new word, symbol or idea, a card must come first.
2. **One idea per card.** Two or three new ideas per lesson is plenty. More than that belongs in another lesson.
3. **The first exercises after a card are easy.** Ask the learner to recognise what the card just showed, with the same
   or nearly the same example. Change one thing at a time after that. End the lesson with a build or output exercise
   that puts the lesson's ideas together.
4. **Plain words.** Say "text" before "string", then introduce the proper word in a card: "Programmers call text a
   string." Do not use a term before a card has explained it.
5. **Lesson 1 of unit 1 is for someone who has never seen code.** Say what the language is for in one sentence, show
   one line, and explain each part of that line.
6. **Explain every answer.** `y` says why the right answer is right in one sentence. It is shown after a wrong answer
   and after a right one.
7. **Wrong answers are believable mistakes**, such as what a beginner would guess. Never a joke answer, never two
   answers that could both be right.
8. **Only state what you are sure of.** For an output exercise, the answer must be exactly what the code prints. Avoid
   code whose output depends on the version, the machine, the locale, the time or randomness. Avoid floating point
   results with long decimals.
9. **Keep examples friendly.** Names such as Ada, Kodo, Sam and Mia. Shops, scores, pets, weather. No real people.
10. **Each lesson repeats a little of earlier lessons** in one or two exercises, so the learner keeps it.

## Checking

```
node scripts/check-course.js csharp
```

It checks the shape only: counts, required fields, pieces in a build exercise. It cannot tell whether the teaching is
good or the code is right. Read each lesson back as a beginner would.

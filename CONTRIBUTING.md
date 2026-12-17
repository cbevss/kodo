# Contributing to Kodo

Thanks for helping people learn to code.

## Fixing or adding content

Every course is one data file in `src/content/`. A unit looks like this:

```js
{
  t: 'Unit title', d: 'One-line description',
  tip: ['A paragraph for the guidebook.', '> a line of example code'],
  pairs: [['term', 'meaning'], ...],                         // match the pairs (4 or 5)
  sn: [{ s: 'Task description', c: 'code', o: 'output',      // read the code / build the code
         w: ['wrong', 'wrong', 'wrong'], y: 'why' }],
  bl: [{ c: 'code with ___', a: 'answer', w: ['x', 'y', 'z'] }],   // complete the code
  q:  [{ q: 'Question?', a: 'answer', w: ['x', 'y', 'z'] }],       // multiple choice
  tf: [['Statement.', true, 'optional explanation']],              // true or false
  bug: [{ l: ['line 1', 'line 2'], b: 1, y: 'why line 2 is wrong' }]
}
```

Notes:

- A snippet with `o` becomes a "what does this print" question. If you leave out `w`, wrong answers are
  borrowed from other snippets in the course.
- A single-line snippet with `s` also becomes a "build the code" exercise, so write `s` as an instruction.
- Keep answers unambiguous. If two orderings would both be correct, reword the task.
- Every claim about output must be true for a current, standard version of the language. Please run it.

Then run:

```bash
npm test
```

The validator checks every exercise in every lesson: answers present among the options, no duplicate
options, blanks that actually have a blank, lessons of the right length, and more.

## Code changes

- No frameworks and no build step: plain JavaScript, HTML and CSS.
- The renderer is sandboxed with a strict Content Security Policy. Do not add inline scripts or remote content.
- Run `npm test` and `npm run shots` before opening a pull request. `shots` plays a whole lesson through the
  real interface and fails on any console error.

## Reporting a mistake in a lesson

Open an issue with the language, the unit, and the text of the exercise. A wrong answer in a teaching app is
a real bug and will be treated like one.

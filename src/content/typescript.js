'use strict';
K.course({
  id: 'typescript', name: 'TypeScript', badge: 'TS', color: '#3178c6', cm: 'slash',
  blurb: 'JavaScript with types that catch bugs before you run.',
  units: [
    {
      t: 'Types on top of JavaScript', d: 'Annotate values and let the compiler check them.',
      tip: ['TypeScript is JavaScript plus a type checker. You write a type after a colon.', '> let age: number = 36;\n> const name: string = "Ada";', 'The compiler, tsc, checks your code and then outputs plain JavaScript. The types are erased.', 'Often you can skip the annotation: TypeScript infers the type from the value.', '> let score = 0;   // inferred as number'],
      pairs: [['number', 'any numeric value'], ['string', 'text'], ['boolean', 'true or false'], [': type', 'a type annotation'], ['tsc', 'the TypeScript compiler']],
      sn: [
        { s: 'Declare age as a number equal to 30', c: 'let age: number = 30;' },
        { s: 'Declare a constant name of type string', c: 'const name: string = "Ada";' },
        { c: 'let n: number = 4;\nn = n + 1;\nconsole.log(n);', o: '5', w: ['4', '41', 'number'] },
        { c: 'const ok: boolean = 3 > 2;\nconsole.log(ok);', o: 'true', w: ['false', 'boolean', '1'] },
        { c: 'let s = "ts";\nconsole.log(typeof s);', o: 'string', w: ['String', 'any', 'text'] },
        { c: 'const a: number = 2;\nconst b: number = 3;\nconsole.log(`${a + b}`);', o: '5', w: ['23', '${a + b}', 'a + b'] }
      ],
      bl: [
        { c: 'let title___ string = "Kodo";', a: ':', w: ['=', '->', 'as'] },
        { c: 'let done: ___ = false;', a: 'boolean', w: ['bool', 'Boolean()', 'bit'] },
        { c: 'let total: ___ = 99.5;', a: 'number', w: ['float', 'int', 'double'] }
      ],
      q: [
        { q: 'What happens to type annotations when TypeScript compiles?', a: 'They are removed', w: ['They run in the browser', 'They become comments', 'They become classes'] },
        { q: 'What does TypeScript do for let x = 5; with no annotation?', a: 'Infers that x is a number', w: ['Gives x the type any', 'Reports an error', 'Makes x a string'] },
        { q: 'Which is the correct numeric type in TypeScript?', a: 'number', w: ['int', 'float', 'Integer'] }
      ],
      tf: [['Every valid JavaScript program is also valid TypeScript syntax.', true], ['Browsers run TypeScript directly without compiling.', false], ['let x: number = "5"; is a type error.', true]],
      bug: [{ l: ['let count: number = 0;', 'count = "one";', 'console.log(count);'], b: 1, y: 'A string cannot be assigned to a number variable.' }]
    },
    {
      t: 'Arrays, tuples and unions', d: 'Describe collections and either-or values.',
      tip: ['An array type is the item type followed by [].', '> const nums: number[] = [1, 2, 3];', 'A union type allows more than one type, joined with |.', '> let id: string | number = 7;\n> id = "abc";', 'A tuple is an array with a fixed length and a type per position.', '> const point: [number, number] = [3, 4];'],
      pairs: [['number[]', 'array of numbers'], ['string | number', 'either type'], ['[string, number]', 'a tuple'], ['any', 'turns off type checking'], ['unknown', 'safe "could be anything"']],
      sn: [
        { s: 'Declare nums as an array of numbers', c: 'const nums: number[] = [1, 2, 3];' },
        { s: 'Declare id that may be a string or a number', c: 'let id: string | number = 7;' },
        { c: 'const xs: number[] = [4, 5, 6];\nconsole.log(xs.length);', o: '3', w: ['6', '15', 'number[]'] },
        { c: 'const p: [string, number] = ["x", 9];\nconsole.log(p[1]);', o: '9', w: ['x', 'number', 'undefined'] },
        { c: 'let v: string | number = "a";\nv = 2;\nconsole.log(typeof v);', o: 'number', w: ['string', 'string | number', 'union'] },
        { c: 'const words: string[] = ["a", "b"];\nwords.push("c");\nconsole.log(words.join(""));', o: 'abc', w: ['ab', 'a,b,c', 'c'] }
      ],
      bl: [
        { c: 'const names: string___ = ["Ada"];', a: '[]', w: ['{}', '()', '<>'] },
        { c: 'let code: string ___ number;', a: '|', w: ['&', 'or', ','] },
        { c: 'const pair: [string, ___] = ["age", 36];', a: 'number', w: ['string', 'any[]', 'int'] }
      ],
      q: [
        { q: 'What does the type string | null mean?', a: 'A string or null', w: ['A string that is never null', 'An array of strings', 'An optional function'] },
        { q: 'Why is any risky?', a: 'It switches off type checking for that value', w: ['It is slow at runtime', 'It only works with numbers', 'It makes values read-only'] },
        { q: 'Another way to write number[] is...', a: 'Array<number>', w: ['List<number>', 'number<>', '[number]'] }
      ],
      tf: [['A number[] may contain strings.', false], ['A tuple has a fixed number of elements.', true], ['unknown must be narrowed before you use it.', true]],
      bug: [{ l: ['const ids: number[] = [1, 2];', 'ids.push("3");', 'console.log(ids);'], b: 1, y: 'Only numbers can be pushed onto a number[].' }]
    },
    {
      t: 'Typed functions', d: 'Type the inputs and the output.',
      tip: ['Give each parameter a type, and put the return type after the brackets.', '> function add(a: number, b: number): number {\n>   return a + b;\n> }', 'A ? marks a parameter as optional. A default value works too.', '> function greet(name?: string) { }', 'A function that returns nothing has the return type void.'],
      pairs: [['void', 'returns nothing'], ['name?: string', 'optional parameter'], ['(n: number) => n', 'typed arrow function'], ['): number', 'return type'], ['never', 'a function that never returns']],
      sn: [
        { c: 'function add(a: number, b: number): number {\n  return a + b;\n}\nconsole.log(add(3, 4));', o: '7', w: ['34', 'number', 'undefined'] },
        { c: 'const sq = (n: number): number => n * n;\nconsole.log(sq(5));', o: '25', w: ['10', '55', 'number'] },
        { c: 'function hi(name: string = "you"): string {\n  return "Hi " + name;\n}\nconsole.log(hi());', o: 'Hi you', w: ['Hi undefined', 'Hi name', 'Error'] },
        { s: 'Write an arrow function double that takes and returns a number', c: 'const double = (n: number): number => n * 2;' },
        { s: 'Declare a function log that takes a string and returns nothing', c: 'function log(msg: string): void {' },
        { c: 'function len(s?: string): number {\n  return s ? s.length : 0;\n}\nconsole.log(len());', o: '0', w: ['undefined', 'NaN', 'Error'] }
      ],
      bl: [
        { c: 'function area(w: number, h: number)___ number {\n  return w * h;\n}', a: ':', w: ['=>', '->', 'returns'] },
        { c: 'function log(msg: string): ___ {\n  console.log(msg);\n}', a: 'void', w: ['null', 'none', 'empty'] },
        { c: 'function greet(name___: string) {}', a: '?', w: ['!', '*', '|'], s: 'Make name optional' }
      ],
      q: [
        { q: 'What is the return type of a function that only logs?', a: 'void', w: ['null', 'undefined[]', 'never'] },
        { q: 'What does add("1", 2) do if add expects two numbers?', a: 'Fails to compile', w: ['Returns "12"', 'Returns 3', 'Returns NaN'] },
        { q: 'How is an optional parameter marked?', a: 'With ? after its name', w: ['With ! after its name', 'With the word optional', 'With square brackets'] }
      ],
      tf: [['TypeScript can infer a function\'s return type.', true], ['Optional parameters must come after required ones.', true], ['void and never mean the same thing.', false]],
      bug: [{ l: ['function double(n: number): number {', '  return "" + n * 2;', '}'], b: 1, y: 'It returns a string, but the declared return type is number.' }]
    },
    {
      t: 'Interfaces and type aliases', d: 'Describe the shape of objects.',
      tip: ['An interface names the shape of an object.', '> interface User {\n>   name: string;\n>   age?: number;\n> }', 'A type alias can name any type, including unions.', '> type Id = string | number;', 'readonly stops a property from being changed after creation.'],
      pairs: [['interface', 'names an object shape'], ['type', 'creates a type alias'], ['age?: number', 'optional property'], ['readonly', 'cannot be reassigned'], ['extends', 'builds on another interface']],
      sn: [
        { c: 'interface User { name: string; age: number }\nconst u: User = { name: "Ada", age: 36 };\nconsole.log(u.age);', o: '36', w: ['Ada', 'number', 'undefined'] },
        { c: 'type Id = string | number;\nconst id: Id = "a1";\nconsole.log(typeof id);', o: 'string', w: ['Id', 'number', 'object'] },
        { c: 'interface P { x: number; y?: number }\nconst p: P = { x: 1 };\nconsole.log(p.y);', o: 'undefined', w: ['0', 'null', 'Error'] },
        { s: 'Create a type alias Id for string or number', c: 'type Id = string | number;' },
        { s: 'Start an interface called User', c: 'interface User {' },
        { c: 'interface A { a: number }\ninterface B extends A { b: number }\nconst v: B = { a: 1, b: 2 };\nconsole.log(v.a + v.b);', o: '3', w: ['12', '2', 'NaN'] }
      ],
      bl: [
        { c: '___ Point {\n  x: number;\n  y: number;\n}', a: 'interface', w: ['struct', 'shape', 'object'] },
        { c: '___ Status = "on" | "off";', a: 'type', w: ['enum', 'let', 'alias'] },
        { c: 'interface Admin ___ User {\n  level: number;\n}', a: 'extends', w: ['implements', 'inherits', ':'] }
      ],
      q: [
        { q: 'What is the type "on" | "off" called?', a: 'A union of literal types', w: ['A tuple', 'An enum class', 'A generic'] },
        { q: 'What happens if an object is missing a required interface property?', a: 'A compile error', w: ['It becomes undefined silently', 'It is added automatically', 'A runtime crash only'] },
        { q: 'Which keyword makes a property unchangeable?', a: 'readonly', w: ['const', 'final', 'static'] }
      ],
      tf: [['Interfaces exist in the compiled JavaScript.', false, 'They are erased, like all types.'], ['An interface can extend another interface.', true], ['A type alias can describe a union.', true]],
      bug: [{ l: ['interface User { name: string }', 'const u: User = { nmae: "Ada" };', 'console.log(u.name);'], b: 1, y: 'The property is misspelled, so the object does not match User.' }]
    },
    {
      t: 'Generics', d: 'Write code that works for many types safely.',
      tip: ['A generic is a type parameter: a placeholder filled in when the code is used.', '> function first<T>(items: T[]): T {\n>   return items[0];\n> }', 'TypeScript usually infers T from the argument.', '> first([1, 2, 3]);      // T is number\n> first(["a", "b"]);     // T is string', 'Built-in types use generics too: Array<string>, Promise<number>, Map<string, number>.'],
      pairs: [['<T>', 'a type parameter'], ['Array<string>', 'array of strings'], ['Promise<number>', 'a future number'], ['Map<K, V>', 'keys of K, values of V'], ['T extends X', 'T must fit X']],
      sn: [
        { c: 'function first<T>(xs: T[]): T {\n  return xs[0];\n}\nconsole.log(first(["a", "b"]));', o: 'a', w: ['b', 'T', 'string'] },
        { c: 'function wrap<T>(v: T): T[] {\n  return [v];\n}\nconsole.log(wrap(7).length);', o: '1', w: ['7', '0', 'T[]'] },
        { c: 'const m = new Map<string, number>();\nm.set("a", 5);\nconsole.log(m.get("a"));', o: '5', w: ['a', 'undefined', 'number'] },
        { s: 'Declare a generic function identity', c: 'function identity<T>(value: T): T {' },
        { s: 'Declare names as a generic array of strings', c: 'const names: Array<string> = [];' },
        { c: 'function pair<A, B>(a: A, b: B): [A, B] {\n  return [a, b];\n}\nconsole.log(pair("x", 2)[1]);', o: '2', w: ['x', 'B', 'undefined'] }
      ],
      bl: [
        { c: 'function last___(xs: T[]): T {\n  return xs[xs.length - 1];\n}', a: '<T>', w: ['(T)', '[T]', '{T}'] },
        { c: 'const scores: Map<string, ___> = new Map();\nscores.set("ada", 10);', a: 'number', w: ['string', 'T', 'void'] },
        { c: 'function size<T ___ { length: number }>(x: T) {\n  return x.length;\n}', a: 'extends', w: ['implements', 'is', ':'] }
      ],
      q: [
        { q: 'Why use a generic instead of any?', a: 'It keeps the link between input and output types', w: ['It runs faster', 'It needs no brackets', 'It allows null'] },
        { q: 'In first<T>(items: T[]): T, what is T for first([true])?', a: 'boolean', w: ['any', 'true[]', 'unknown'] },
        { q: 'What does T extends string mean?', a: 'T must be assignable to string', w: ['T inherits a class', 'T is optional', 'T is an array'] }
      ],
      tf: [['You must always write the type argument when calling a generic function.', false, 'It is usually inferred.'], ['A function can have more than one type parameter.', true], ['Generics add runtime overhead.', false]],
      bug: [{ l: ['function first<T>(xs: T[]): T {', '  return xs;', '}'], b: 1, y: 'It returns the whole array (T[]) but must return a single T.' }]
    },
    {
      t: 'Narrowing and enums', d: 'Teach the compiler what a value really is.',
      tip: ['With a union, TypeScript only lets you do what is safe for every member. A check narrows the type.', '> function show(v: string | number) {\n>   if (typeof v === "string") {\n>     console.log(v.toUpperCase());\n>   }\n> }', 'An enum is a named set of constants.', '> enum Dir { Up, Down }', 'The ?. operator stops safely at null or undefined, and ?? supplies a fallback.'],
      pairs: [['typeof v === "string"', 'a type guard'], ['enum', 'named set of constants'], ['?.', 'optional chaining'], ['??', 'fallback for null/undefined'], ['as', 'a type assertion']],
      sn: [
        { c: 'function f(v: string | number): string {\n  return typeof v === "string" ? "text" : "num";\n}\nconsole.log(f(3));', o: 'num', w: ['text', 'number', '3'] },
        { c: 'enum Dir { Up, Down, Left }\nconsole.log(Dir.Down);', o: '1', w: ['Down', '0', '2'], y: 'Numeric enums start at 0 and count up.' },
        { c: 'const u: { name?: string } = {};\nconsole.log(u.name ?? "anon");', o: 'anon', w: ['undefined', 'name', 'null'] },
        { c: 'const o: { a?: { b: number } } = {};\nconsole.log(o.a?.b);', o: 'undefined', w: ['Error', 'null', '0'] },
        { s: 'Check that v is a string', c: 'if (typeof v === "string") {' },
        { s: 'Use "guest" when name is null or undefined', c: 'const shown = name ?? "guest";' }
      ],
      bl: [
        { c: 'if (___ v === "number") {\n  v.toFixed(2);\n}', a: 'typeof', w: ['type', 'instanceof', 'is'] },
        { c: '___ Color { Red, Green, Blue }', a: 'enum', w: ['type', 'union', 'set'] },
        { c: 'const city = user?.address___.city;', a: '?', w: ['!', '.', '&'], s: 'address may be undefined' }
      ],
      q: [
        { q: 'What does narrowing do?', a: 'Refines a union to a more specific type', w: ['Deletes unused code', 'Converts a value at runtime', 'Shortens variable names'] },
        { q: 'What does a ?? b return when a is 0?', a: '0', w: ['b', 'null', 'false'], y: '?? only falls back on null or undefined.' },
        { q: 'In enum E { A = 5, B }, what is E.B?', a: '6', w: ['1', '5', '"B"'] }
      ],
      tf: [['Inside if (typeof v === "string"), v is treated as a string.', true], ['a?.b throws if a is undefined.', false], ['An as assertion changes the value at runtime.', false]],
      bug: [{ l: ['function up(v: string | number) {', '  return v.toUpperCase();', '}'], b: 1, y: 'v might be a number, which has no toUpperCase. Narrow it first.' }]
    }
  ]
});

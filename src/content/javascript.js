'use strict';
K.course({
  id: 'javascript', name: 'JavaScript', badge: 'JS', color: '#d4a900', cm: 'slash',
  blurb: 'The language of the web, in every browser and on servers too.',
  units: [
    {
      t: 'Hello, JavaScript', d: 'Log values, write comments, use operators.',
      tip: ['console.log() prints a value to the console. It is the first tool every JavaScript developer reaches for.', '> console.log("Hello, world!");', 'Strings go in quotes: single, double, or backticks. Statements usually end with a semicolon.', 'Comments start with // for one line, or sit between /* and */.'],
      pairs: [['console.log()', 'prints to the console'], ['//', 'starts a comment'], ['"hi"', 'a string'], [';', 'ends a statement'], ['%', 'remainder']],
      sn: [
        { s: 'Log the text Hello', c: 'console.log("Hello");', o: 'Hello', w: ['"Hello"', 'console', 'undefined'] },
        { s: 'Log the sum of 4 and 5', c: 'console.log(4 + 5);', o: '9', w: ['45', '4 + 5', '20'] },
        { c: 'console.log("4" + 5);', o: '45', w: ['9', 'NaN', 'Error'], y: 'A string plus a number joins them as text.' },
        { c: 'console.log(10 % 3);', o: '1', w: ['3', '3.33', '0'] },
        { c: 'console.log(2 ** 4);', o: '16', w: ['8', '6', '24'] },
        { c: 'console.log("a" + "b" + "c");', o: 'abc', w: ['a b c', 'a+b+c', '"abc"'] }
      ],
      bl: [
        { c: 'console.___("Hi");', a: 'log', w: ['print', 'write', 'echo'] },
        { c: '___ this is a comment', a: '//', w: ['#', '--', '<!--'] },
        { c: 'console.log("Hi"___', a: ');', w: [']', '}', ':'], s: 'Close the statement' }
      ],
      q: [
        { q: 'Where does console.log() send its output?', a: 'The console', w: ['The web page', 'A file', 'An alert box'] },
        { q: 'Which is NOT a way to write a string?', a: '<hello>', w: ['"hello"', "'hello'", '`hello`'] },
        { q: 'What does 7 % 2 evaluate to?', a: '1', w: ['3.5', '3', '2'] }
      ],
      tf: [['JavaScript and Java are the same language.', false], ['// starts a single-line comment.', true], ['"5" + 5 gives the number 10.', false, 'It gives the string "55".']],
      bug: [{ l: ['// say hi', 'console.log("Hi")', 'console.log("Bye);'], b: 2, y: 'The string is missing its closing quote.' }]
    },
    {
      t: 'Variables and types', d: 'let, const, and the basic types.',
      tip: ['Use const for values that will not be reassigned, and let for ones that will. Avoid the old var.', '> const name = "Ada";\n> let score = 0;\n> score = score + 1;', 'The main primitive types are number, string, boolean, undefined and null.', 'Template literals use backticks and ${} to insert values.', '> console.log(`Hi ${name}`);'],
      pairs: [['let', 'variable you can reassign'], ['const', 'cannot be reassigned'], ['typeof', 'tells you the type'], ['undefined', 'no value assigned yet'], ['`${x}`', 'inserts x into a string']],
      sn: [
        { s: 'Declare a constant pi with the value 3.14', c: 'const pi = 3.14;' },
        { s: 'Declare a variable count starting at 0', c: 'let count = 0;' },
        { c: 'let x = 2;\nx = x * 5;\nconsole.log(x);', o: '10', w: ['25', '2', '7'] },
        { c: 'const n = "Kodo";\nconsole.log(`Hi ${n}`);', o: 'Hi Kodo', w: ['Hi ${n}', 'Hi n', 'Hi "Kodo"'] },
        { c: 'console.log(typeof 42);', o: 'number', w: ['int', 'integer', 'Number()'] },
        { c: 'let a;\nconsole.log(a);', o: 'undefined', w: ['null', '0', 'Error'] },
        { c: 'console.log(typeof "42");', o: 'string', w: ['number', 'text', 'char'] }
      ],
      bl: [
        { c: '___ total = 100;\ntotal = 120;', a: 'let', w: ['const', 'def', 'int'], s: 'This value gets reassigned' },
        { c: 'console.log(`Total: ___{total}`);', a: '$', w: ['#', '@', '%'] },
        { c: 'const n = ___("42");', a: 'Number', w: ['Int', 'toNumber', 'num'], s: 'Convert the string to a number' }
      ],
      q: [
        { q: 'What happens if you reassign a const?', a: 'A TypeError is thrown', w: ['It silently works', 'It becomes a let', 'It becomes undefined'] },
        { q: 'What does typeof true return?', a: '"boolean"', w: ['"bool"', '"true"', '"number"'] },
        { q: 'Which keyword should you prefer by default?', a: 'const', w: ['var', 'let', 'define'] }
      ],
      tf: [['JavaScript has separate int and float types for ordinary numbers.', false, 'There is one number type.'], ['let variables can be reassigned.', true], ['Backtick strings can contain ${} expressions.', true]],
      bug: [{ l: ['const max = 10;', 'max = 20;', 'console.log(max);'], b: 1, y: 'A const cannot be reassigned.' }]
    },
    {
      t: 'Conditions', d: 'if, else, comparisons, and truthiness.',
      tip: ['Conditions go in round brackets, blocks go in curly braces.', '> if (age >= 18) {\n>   console.log("adult");\n> } else {\n>   console.log("minor");\n> }', 'Use === and !== to compare. They check value and type. The looser == converts types first and causes surprises.', 'Falsy values: false, 0, "", null, undefined, NaN. Everything else is truthy.'],
      pairs: [['===', 'strictly equal'], ['!==', 'strictly not equal'], ['&&', 'and'], ['||', 'or'], ['!', 'not']],
      sn: [
        { c: 'const x = 3;\nif (x > 5) {\n  console.log("big");\n} else {\n  console.log("small");\n}', o: 'small', w: ['big', 'undefined', 'false'] },
        { c: 'console.log(5 === "5");', o: 'false', w: ['true', 'NaN', 'Error'], y: '=== also compares the type: number vs string.' },
        { c: 'console.log(5 == "5");', o: 'true', w: ['false', 'NaN', 'Error'] },
        { c: 'console.log(!0);', o: 'true', w: ['false', '0', '-0'] },
        { s: 'Start an if that checks score is at least 50', c: 'if (score >= 50) {' },
        { c: 'const age = 20;\nconsole.log(age >= 18 ? "yes" : "no");', o: 'yes', w: ['no', 'true', '20'] }
      ],
      bl: [
        { c: 'if (a ___ b) {\n  console.log("same");\n}', a: '===', w: ['=', '=>', 'equals'] },
        { c: 'if (x > 0) {\n  go();\n} ___ {\n  stop();\n}', a: 'else', w: ['otherwise', 'elif', 'then'] },
        { c: 'if (isOpen ___ hasKey) {\n  enter();\n}', a: '&&', w: ['and', '&', '++'], s: 'Both must be true' }
      ],
      q: [
        { q: 'Which value is falsy?', a: '""', w: ['"0"', '[]', '"false"'] },
        { q: 'What does cond ? a : b do?', a: 'Gives a if cond is truthy, otherwise b', w: ['Declares an optional variable', 'Compares a and b', 'Loops while cond is true'] },
        { q: 'Which comparison should you normally use?', a: '===', w: ['==', '=', '<>'] }
      ],
      tf: [['0 is truthy.', false], ['An else block runs when the if condition is falsy.', true], ['true || false is true.', true]],
      bug: [{ l: ['const n = 5;', 'if (n = 10) {', '  console.log("ten");', '}'], b: 1, y: '= assigns. Use === to compare.' }]
    },
    {
      t: 'Loops', d: 'for, while, and for...of.',
      tip: ['The classic for loop has three parts: start, condition, step.', '> for (let i = 0; i < 3; i++) {\n>   console.log(i);\n> }', 'for...of walks through the items of an array or string.', '> for (const item of items) {\n>   console.log(item);\n> }', 'while repeats as long as its condition is truthy. break exits a loop; continue skips ahead.'],
      pairs: [['i++', 'add 1 to i'], ['for...of', 'loop over values'], ['while', 'loop while true'], ['break', 'exit the loop'], ['continue', 'skip this round']],
      sn: [
        { c: 'let s = "";\nfor (let i = 0; i < 3; i++) {\n  s += i;\n}\nconsole.log(s);', o: '012', w: ['3', '123', '0123'] },
        { c: 'let t = 0;\nfor (const n of [1, 2, 3]) {\n  t += n;\n}\nconsole.log(t);', o: '6', w: ['123', '3', '0'] },
        { c: 'let n = 5;\nwhile (n > 2) {\n  n--;\n}\nconsole.log(n);', o: '2', w: ['5', '3', '0'] },
        { s: 'Write a for loop header counting i from 0 up to 9', c: 'for (let i = 0; i < 10; i++) {' },
        { s: 'Loop over every item of the array list', c: 'for (const item of list) {' },
        { c: 'let c = 0;\nfor (let i = 0; i < 5; i++) {\n  if (i === 3) break;\n  c++;\n}\nconsole.log(c);', o: '3', w: ['5', '4', '2'] }
      ],
      bl: [
        { c: 'for (let i = 0; i < 5; i___) {\n  work();\n}', a: '++', w: ['+', '+1', '--'] },
        { c: 'for (const ch ___ "abc") {\n  console.log(ch);\n}', a: 'of', w: ['in', 'from', ':'] },
        { c: '___ (tries < 3) {\n  tries++;\n}', a: 'while', w: ['loop', 'repeat', 'if'] }
      ],
      q: [
        { q: 'How many times does for (let i = 0; i < 4; i++) run its body?', a: '4', w: ['3', '5', '0'] },
        { q: 'What does i-- do?', a: 'Subtracts 1 from i', w: ['Negates i', 'Sets i to 0', 'Comments out i'] },
        { q: 'Which loop is best for visiting every value in an array?', a: 'for...of', w: ['while (true)', 'if...else', 'switch'] }
      ],
      tf: [['break jumps out of the nearest loop.', true], ['A for loop must always count upwards.', false], ['for...of works on strings as well as arrays.', true]],
      bug: [{ l: ['let i = 0;', 'while (i < 3) {', '  console.log(i);', '}'], b: 2, y: 'i never increases, so this loops forever. Add i++.' }]
    },
    {
      t: 'Functions', d: 'Declarations, arrow functions, and return.',
      tip: ['A function declaration names a reusable block of code.', '> function add(a, b) {\n>   return a + b;\n> }', 'Arrow functions are a shorter way to write the same idea. With a single expression, the result is returned automatically.', '> const add = (a, b) => a + b;', 'A function with no return gives back undefined.'],
      pairs: [['function', 'declares a function'], ['=>', 'arrow function'], ['return', 'sends a value back'], ['add(1, 2)', 'a function call'], ['undefined', 'result when nothing is returned']],
      sn: [
        { c: 'function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));', o: '5', w: ['23', 'undefined', 'a + b'] },
        { c: 'const sq = (n) => n * n;\nconsole.log(sq(4));', o: '16', w: ['8', '44', 'undefined'] },
        { c: 'function f() {}\nconsole.log(f());', o: 'undefined', w: ['null', '0', '{}'] },
        { s: 'Write an arrow function double that returns n times 2', c: 'const double = (n) => n * 2;' },
        { s: 'Declare a function named greet with no parameters', c: 'function greet() {' },
        { c: 'const hi = (name = "you") => "Hi " + name;\nconsole.log(hi());', o: 'Hi you', w: ['Hi undefined', 'Hi name', 'Hi '] }
      ],
      bl: [
        { c: '___ area(w, h) {\n  return w * h;\n}', a: 'function', w: ['def', 'func', 'fn'] },
        { c: 'const half = (n) ___ n / 2;', a: '=>', w: ['->', '=', ':'] },
        { c: 'function twice(n) {\n  ___ n * 2;\n}', a: 'return', w: ['give', 'output', 'yield'] }
      ],
      q: [
        { q: 'What does a function return when it has no return statement?', a: 'undefined', w: ['null', '0', 'false'] },
        { q: 'In function greet(name), what is name?', a: 'A parameter', w: ['An argument', 'A return value', 'A method'] },
        { q: 'Which is a valid arrow function?', a: '(x) => x + 1', w: ['x -> x + 1', 'function => x + 1', '(x) = > x + 1'] }
      ],
      tf: [['Functions can be stored in variables.', true], ['An arrow function with one expression needs the word return.', false], ['Code after a return statement in the same block still runs.', false]],
      bug: [{ l: ['function area(w, h) {', '  w * h;', '}', 'console.log(area(2, 3));'], b: 1, y: 'The value is never returned, so the call gives undefined.' }]
    },
    {
      t: 'Arrays and objects', d: 'Collections and the methods that shape them.',
      tip: ['Arrays are ordered lists; indexes start at 0.', '> const nums = [10, 20, 30];\n> nums.push(40);\n> console.log(nums[0]);   // 10', 'Objects group named values, called properties.', '> const user = { name: "Ada", age: 36 };\n> console.log(user.name);', 'map() transforms every item, filter() keeps the ones that pass a test.', '> nums.map((n) => n * 2);\n> nums.filter((n) => n > 15);'],
      pairs: [['push()', 'add to the end'], ['.length', 'number of items'], ['map()', 'transform every item'], ['filter()', 'keep items that pass a test'], ['user.name', 'read a property']],
      sn: [
        { c: 'const a = [5, 6, 7];\nconsole.log(a[2]);', o: '7', w: ['6', '5', 'undefined'] },
        { c: 'const a = [1, 2];\na.push(3);\nconsole.log(a.length);', o: '3', w: ['2', '6', '[1, 2, 3]'] },
        { c: 'const u = { name: "Ada", age: 36 };\nconsole.log(u.name);', o: 'Ada', w: ['36', 'name', 'undefined'] },
        { c: 'console.log([1, 2, 3].map((n) => n * 2).join(","));', o: '2,4,6', w: ['1,2,3', '6', '246'] },
        { c: 'console.log([1, 2, 3, 4].filter((n) => n > 2).length);', o: '2', w: ['4', '3', '7'] },
        { s: 'Add 9 to the end of the array nums', c: 'nums.push(9);' },
        { c: 'console.log([1, 2, 3].includes(2));', o: 'true', w: ['false', '1', '2'] }
      ],
      bl: [
        { c: 'const first = items[___];', a: '0', w: ['1', 'first', '-1'] },
        { c: 'const user = { name___ "Ada" };', a: ':', w: ['=', '=>', ','] },
        { c: 'const big = nums.___((n) => n > 10);', a: 'filter', w: ['map', 'push', 'find all'], s: 'Keep only numbers above 10' }
      ],
      q: [
        { q: 'What does [1, 2, 3].length give?', a: '3', w: ['2', '4', 'undefined'] },
        { q: 'What does map() return?', a: 'A new array', w: ['The same array, changed', 'A number', 'undefined'] },
        { q: 'How do you read the age property of user?', a: 'user.age', w: ['user->age', 'user::age', 'user(age)'] }
      ],
      tf: [['Array indexes start at 1.', false], ['A const array can still have items pushed onto it.', true, 'const stops reassignment, not changes inside.'], ['Objects store key-value pairs.', true]],
      bug: [{ l: ['const nums = [1, 2, 3];', 'nums.append(4);', 'console.log(nums);'], b: 1, y: 'Arrays use push(), not append().' }]
    }
  ]
});

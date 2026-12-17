'use strict';
K.course({
  id: 'swift', name: 'Swift', badge: 'Sw', color: '#f05138', cm: 'slash',
  blurb: 'Apple\'s language for iPhone, iPad, and Mac apps.',
  units: [
    {
      t: 'Hello, Swift', d: 'print and string interpolation.',
      tip: ['print shows a value. No main function and no semicolons are needed.', '> print("Hello, world!")', 'Insert values into a string with a backslash and brackets.', '> print("2 + 3 = \\(2 + 3)")', 'Comments start with //.'],
      pairs: [['print()', 'shows a value'], ['\\(x)', 'inserts x into a string'], ['//', 'starts a comment'], ['"hi"', 'a String'], ['+', 'adds numbers or joins strings']],
      sn: [
        { s: 'Print the text Hello', c: 'print("Hello")', o: 'Hello', w: ['"Hello"', 'print', 'hello'] },
        { s: 'Print the sum of 5 and 6', c: 'print(5 + 6)', o: '11', w: ['56', '5 + 6', '30'] },
        { c: 'print("Sum: \\(2 + 3)")', o: 'Sum: 5', w: ['Sum: \\(2 + 3)', 'Sum: 2 + 3', 'Sum: 23'] },
        { c: 'print(9 / 2)', o: '4', w: ['4.5', '5', '1'] },
        { c: 'print("a" + "b")', o: 'ab', w: ['a b', 'a+b', 'Error'] },
        { c: 'print(9 % 2)', o: '1', w: ['4', '4.5', '0'] }
      ],
      bl: [
        { c: '___("Hi")', a: 'print', w: ['println', 'echo', 'log'] },
        { c: 'print("Hi ___(name)")', a: '\\', w: ['$', '#', '%'] },
        { c: '___ this is a comment', a: '//', w: ['#', '--', "'"] }
      ],
      q: [
        { q: 'Which company created Swift?', a: 'Apple', w: ['Google', 'Microsoft', 'JetBrains'] },
        { q: 'How do you insert a value into a Swift string?', a: '\\(value)', w: ['${value}', '{value}', '%value'] },
        { q: 'Do Swift statements need a semicolon?', a: 'No', w: ['Yes, always', 'Only in functions', 'Only after print'] }
      ],
      tf: [['Swift needs a main function to print something.', false], ['print adds a newline by default.', true], ['Swift is used to build iOS apps.', true]],
      bug: [{ l: ['// greet', 'print("Hi")', 'print("Bye)'], b: 2, y: 'The string is missing its closing quote.' }]
    },
    {
      t: 'Constants and variables', d: 'let, var, and type safety.',
      tip: ['let declares a constant. var declares a variable. Reach for let first.', '> let name = "Ada"\n> var score = 0\n> score += 1', 'Types are inferred, or written after a colon.', '> let age: Int = 36\n> let price: Double = 9.99', 'Swift never converts types silently. To add an Int to a Double you convert explicitly: Double(n).'],
      pairs: [['let', 'a constant'], ['var', 'a variable'], ['Int', 'whole number'], ['Double', 'decimal number'], ['Bool', 'true or false']],
      sn: [
        { s: 'Declare a constant name holding "Ada"', c: 'let name = "Ada"' },
        { s: 'Declare a variable count starting at 0', c: 'var count = 0' },
        { c: 'var x = 6\nx += 3\nprint(x)', o: '9', w: ['63', '6', '3'] },
        { c: 'let n = "Kodo"\nprint("Hi \\(n)")', o: 'Hi Kodo', w: ['Hi \\(n)', 'Hi n', 'HiKodo'] },
        { c: 'let s = "code"\nprint(s.count)', o: '4', w: ['3', '5', 'code'] },
        { c: 'let d = 7.0 / 2\nprint(d)', o: '3.5', w: ['3', '4', '3.0'] },
        { c: 'let n = Int("12")! + 1\nprint(n)', o: '13', w: ['121', '12', 'nil'] }
      ],
      bl: [
        { c: '___ total = 0\ntotal += 10', a: 'var', w: ['let', 'const', 'val'], s: 'It gets changed' },
        { c: 'let age___ Int = 30', a: ':', w: ['=', '->', ' as'] },
        { c: 'let ready: ___ = true', a: 'Bool', w: ['Boolean', 'bool', 'Bit'] }
      ],
      q: [
        { q: 'What happens if you change a let constant?', a: 'A compile error', w: ['It works', 'A crash at runtime', 'It becomes a var'] },
        { q: 'What type does let x = 3.0 get?', a: 'Double', w: ['Int', 'Float', 'Number'] },
        { q: 'How do you add an Int n to a Double d?', a: 'Double(n) + d', w: ['n + d', 'n.add(d)', 'It is impossible'] }
      ],
      tf: [['Swift infers types from values.', true], ['A var can change type after it is declared.', false], ['Swift converts Int to Double automatically.', false]],
      bug: [{ l: ['let count = 0', 'count += 1', 'print(count)'], b: 0, y: 'count is changed, so it must be declared with var.' }]
    },
    {
      t: 'Conditions and switch', d: 'if, else, and exhaustive switch.',
      tip: ['Conditions need no brackets, but the braces are required.', '> if age >= 18 {\n>   print("adult")\n> } else {\n>   print("minor")\n> }', 'switch must cover every case, and cases do not fall through.', '> switch day {\n> case 1: print("Mon")\n> case 6, 7: print("Weekend")\n> default: print("Midweek")\n> }', 'The ternary operator is a shortcut: condition ? a : b.'],
      pairs: [['==', 'equal'], ['!=', 'not equal'], ['&&', 'and'], ['||', 'or'], ['default', 'the fallback switch case']],
      sn: [
        { c: 'let x = 3\nif x > 5 {\n  print("big")\n} else {\n  print("small")\n}', o: 'small', w: ['big', 'false', '3'] },
        { c: 'let n = 12\nprint(n % 2 == 0 ? "even" : "odd")', o: 'even', w: ['odd', 'true', '0'] },
        { c: 'let d = 7\nswitch d {\ncase 1: print("Mon")\ncase 6, 7: print("Weekend")\ndefault: print("Midweek")\n}', o: 'Weekend', w: ['Mon', 'Midweek', '7'] },
        { c: 'print("hi" == "hi")', o: 'true', w: ['false', 'hi', '1'] },
        { c: 'print(3 > 2 && 2 > 5)', o: 'false', w: ['true', '3', 'Error'] },
        { s: 'Start an if that checks score is at least 50', c: 'if score >= 50 {' }
      ],
      bl: [
        { c: '___ level {\ncase 1: start()\ndefault: wait()\n}', a: 'switch', w: ['when', 'match', 'select'] },
        { c: 'if x > 0 {\n  up()\n} ___ {\n  down()\n}', a: 'else', w: ['otherwise', 'elif', 'then'] },
        { c: 'switch n {\n___ 0: print("zero")\ndefault: print("other")\n}', a: 'case', w: ['when', 'if', 'on'] }
      ],
      q: [
        { q: 'What must a Swift switch do?', a: 'Cover every possible value', w: ['Have at most five cases', 'End each case with break', 'Use only numbers'] },
        { q: 'Does a matching case continue into the next case?', a: 'No', w: ['Yes', 'Only for strings', 'Only without default'] },
        { q: 'What type must an if condition be?', a: 'Bool', w: ['Int', 'String', 'Any'] }
      ],
      tf: [['if 1 { } compiles in Swift.', false], ['A switch case can list several values separated by commas.', true], ['Braces are optional for a one-line if body.', false]],
      bug: [{ l: ['let age = 20', 'if age >= 18', '  print("adult")'], b: 1, y: 'The body of an if must be wrapped in braces.' }]
    },
    {
      t: 'Loops and ranges', d: 'for-in, while, and ranges.',
      tip: ['for-in loops over ranges and collections.', '> for i in 1...3 { print(i) }   // 1, 2, 3\n> for i in 0..<3 { print(i) }   // 0, 1, 2', '... is a closed range that includes the end. ..< stops just before it.', 'while repeats while its condition is true. Use _ when you do not need the loop value.', '> for _ in 1...3 { print("hi") }'],
      pairs: [['1...3', '1, 2, 3'], ['0..<3', '0, 1, 2'], ['for-in', 'loop over each item'], ['while', 'repeat while true'], ['_', 'a value you do not need']],
      sn: [
        { c: 'for i in 1...3 {\n  print(i, terminator: "")\n}', o: '123', w: ['12', '0123', '3'] },
        { c: 'for i in 0..<3 {\n  print(i, terminator: "")\n}', o: '012', w: ['0123', '123', '3'] },
        { c: 'var t = 0\nfor n in [2, 4, 6] {\n  t += n\n}\nprint(t)', o: '12', w: ['246', '6', '3'] },
        { c: 'var n = 1\nwhile n < 10 {\n  n *= 2\n}\nprint(n)', o: '16', w: ['8', '10', '32'] },
        { s: 'Loop i from 1 to 10 inclusive', c: 'for i in 1...10 {' },
        { c: 'for _ in 1...3 {\n  print("x", terminator: "")\n}', o: 'xxx', w: ['x', '123', '3'] }
      ],
      bl: [
        { c: 'for item ___ items {\n  print(item)\n}', a: 'in', w: ['of', ':', 'from'] },
        { c: 'for i in 0___5 { }   // 0 to 4', a: '..<', w: ['...', '..', '->'] },
        { c: '___ tries < 3 {\n  tries += 1\n}', a: 'while', w: ['loop', 'until', 'repeat-for'] }
      ],
      q: [
        { q: 'Does 1...5 include 5?', a: 'Yes', w: ['No', 'Only for Doubles', 'Only in switch'] },
        { q: 'What does 0..<4 contain?', a: '0, 1, 2, 3', w: ['0, 1, 2, 3, 4', '1, 2, 3, 4', '0 and 4'] },
        { q: 'How do you add 1 to a variable i in Swift?', a: 'i += 1', w: ['i++', 'i =+ 1', 'inc(i)'] }
      ],
      tf: [['Swift has the ++ operator.', false, 'It was removed. Use += 1.'], ['for-in works on arrays.', true], ['..< excludes the upper bound.', true]],
      bug: [{ l: ['var i = 0', 'while i < 3 {', '  print(i)', '}'], b: 2, y: 'i never changes, so the loop never ends.' }]
    },
    {
      t: 'Functions and optionals', d: 'Argument labels, and values that might be missing.',
      tip: ['Parameters have types; the return type follows ->. Callers write the argument labels.', '> func greet(name: String) -> String {\n>   return "Hi \\(name)"\n> }\n> greet(name: "Ada")', 'An optional is a value that may be nil. Its type ends in ?.', '> var nickname: String? = nil', 'Unwrap it safely with if let, or give a default with ??.', '> if let n = nickname { print(n) }\n> print(nickname ?? "none")'],
      pairs: [['func', 'declares a function'], ['-> Int', 'return type'], ['String?', 'an optional String'], ['if let', 'safely unwraps an optional'], ['??', 'default when nil']],
      sn: [
        { c: 'func sq(n: Int) -> Int {\n  return n * n\n}\nprint(sq(n: 5))', o: '25', w: ['10', '55', '5'] },
        { c: 'func add(_ a: Int, _ b: Int) -> Int {\n  return a + b\n}\nprint(add(2, 7))', o: '9', w: ['27', '2', '14'] },
        { c: 'let s: String? = nil\nprint(s ?? "none")', o: 'none', w: ['nil', 'Error', 'Optional'] },
        { c: 'let s: String? = "hi"\nif let v = s {\n  print(v.count)\n}', o: '2', w: ['hi', 'nil', 'Optional(2)'] },
        { s: 'Declare name as an optional String set to nil', c: 'var name: String? = nil' },
        { s: 'Use "guest" when name is nil', c: 'let shown = name ?? "guest"' },
        { c: 'func hi(name: String = "you") -> String {\n  return "Hi \\(name)"\n}\nprint(hi())', o: 'Hi you', w: ['Hi name', 'Hi nil', 'Hi '] }
      ],
      bl: [
        { c: '___ area(w: Int, h: Int) -> Int {\n  return w * h\n}', a: 'func', w: ['fun', 'def', 'fn'] },
        { c: 'func twice(n: Int) ___ Int {\n  return n * 2\n}', a: '->', w: ['=>', ':', 'returns'] },
        { c: 'var city: String___ = nil', a: '?', w: ['!', '*', '|nil'] }
      ],
      q: [
        { q: 'What does Swift use for "no value"?', a: 'nil', w: ['null', 'None', 'undefined'] },
        { q: 'What happens when you force-unwrap nil with !?', a: 'The program crashes', w: ['It returns 0', 'It returns an empty string', 'Nothing'] },
        { q: 'What does _ before a parameter name do?', a: 'Removes the argument label at the call site', w: ['Makes it optional', 'Makes it private', 'Ignores the argument'] }
      ],
      tf: [['A plain String can hold nil.', false], ['if let runs its block only when the optional has a value.', true], ['Swift functions are called with argument labels by default.', true]],
      bug: [{ l: ['func half(n: Int) -> Int {', '  n / 2', '  print("done")', '}'], b: 1, y: 'With more than one statement, the result must be returned explicitly.' }]
    },
    {
      t: 'Collections and structs', d: 'Arrays, dictionaries, structs, and classes.',
      tip: ['Arrays and dictionaries use square brackets.', '> var nums = [1, 2]\n> nums.append(3)\n> var ages = ["ada": 36]', 'A dictionary lookup returns an optional, because the key might be missing.', 'Closures are short inline functions. $0 is the first argument.', '> nums.map { $0 * 2 }', 'A struct is a value type: assigning it makes a copy. A class is a reference type: assigning it shares the same object.', '> struct Point { var x: Int; var y: Int }'],
      pairs: [['[Int]', 'an array of Ints'], ['append()', 'add to the end'], ['[String: Int]', 'a dictionary'], ['struct', 'a value type (copied)'], ['class', 'a reference type (shared)']],
      sn: [
        { c: 'let a = [5, 6, 7]\nprint(a[1])', o: '6', w: ['5', '7', '1'] },
        { c: 'var a = [1, 2]\na.append(3)\nprint(a.count)', o: '3', w: ['2', '6', '123'] },
        { c: 'print([1, 2, 3].map { $0 * 2 })', o: '[2, 4, 6]', w: ['[1, 2, 3]', '6', '[1, 4, 9]'] },
        { c: 'let m = ["a": 1]\nprint(m["z"] ?? 0)', o: '0', w: ['nil', '1', 'Error'] },
        { c: 'struct P { var x: Int }\nvar a = P(x: 1)\nvar b = a\nb.x = 9\nprint(a.x)', o: '1', w: ['9', '0', '19'], y: 'Structs are copied, so a is untouched.' },
        { c: 'class C { var x = 1 }\nlet a = C()\nlet b = a\nb.x = 9\nprint(a.x)', o: '9', w: ['1', '0', '19'], y: 'Classes are shared: a and b are the same object.' },
        { s: 'Add 9 to the array nums', c: 'nums.append(9)' }
      ],
      bl: [
        { c: 'var names: [___] = ["Ada"]', a: 'String', w: ['Int', 'Text', 'Array'] },
        { c: 'nums.___(4)', a: 'append', w: ['push', 'add', 'insert'] },
        { c: '___ Point {\n  var x: Int\n  var y: Int\n}', a: 'struct', w: ['record', 'data', 'object'] }
      ],
      q: [
        { q: 'What does a dictionary lookup like ages["bob"] return?', a: 'An optional', w: ['Always a value', 'An error if missing', 'An array'] },
        { q: 'What is $0 inside a closure?', a: 'The first argument', w: ['The array', 'A dollar amount', 'The return value'] },
        { q: 'What is the key difference between struct and class?', a: 'Structs are copied, classes are shared', w: ['Structs are slower', 'Classes cannot have methods', 'Structs cannot have properties'] }
      ],
      tf: [['Array indexes start at 0.', true], ['An array declared with let can be appended to.', false], ['Swift gives a struct a memberwise initialiser automatically.', true]],
      bug: [{ l: ['let nums = [1, 2]', 'nums.append(3)', 'print(nums)'], b: 0, y: 'nums is changed, so it must be declared with var.' }]
    }
  ]
});

'use strict';
K.course({
  id: 'kotlin', name: 'Kotlin', badge: 'Kt', color: '#7f52ff', cm: 'slash',
  blurb: 'Modern and concise. The first choice for Android apps.',
  units: [
    {
      t: 'Hello, Kotlin', d: 'main, println, and string templates.',
      tip: ['A Kotlin program starts at fun main. println prints a line. No semicolons needed.', '> fun main() {\n>   println("Hello, world!")\n> }', 'String templates insert values with $name, or ${expression} for anything more complex.', '> println("2 + 3 = ${2 + 3}")', 'Kotlin runs on the Java Virtual Machine and can use any Java library.'],
      pairs: [['println()', 'prints a line'], ['fun main()', 'where the program starts'], ['$name', 'inserts a variable into a string'], ['${a + b}', 'inserts an expression'], ['//', 'starts a comment']],
      sn: [
        { s: 'Print the text Hello', c: 'println("Hello")', o: 'Hello', w: ['"Hello"', 'println', 'hello'] },
        { s: 'Print the sum of 4 and 4', c: 'println(4 + 4)', o: '8', w: ['44', '4 + 4', '16'] },
        { c: 'println("Sum: ${2 + 3}")', o: 'Sum: 5', w: ['Sum: ${2 + 3}', 'Sum: 2 + 3', 'Sum: 23'] },
        { c: 'println(9 / 2)', o: '4', w: ['4.5', '5', '1'] },
        { c: 'print("a")\nprint("b")', o: 'ab', w: ['a b', 'a then b on a new line', 'b'] },
        { c: 'println(9 % 2)', o: '1', w: ['4', '4.5', '0'] }
      ],
      bl: [
        { c: '___("Hi")', a: 'println', w: ['echo', 'console.log', 'printf'] },
        { c: '___ main() {\n  println("Hi")\n}', a: 'fun', w: ['func', 'def', 'fn'] },
        { c: 'println("Hi ___name")', a: '$', w: ['#', '@', '%'] }
      ],
      q: [
        { q: 'Which keyword declares a function?', a: 'fun', w: ['func', 'function', 'def'] },
        { q: 'What does Kotlin most commonly compile to?', a: 'JVM bytecode', w: ['Python', 'Machine code only', 'HTML'] },
        { q: 'Which company develops Kotlin?', a: 'JetBrains', w: ['Oracle', 'Apple', 'Mozilla'] }
      ],
      tf: [['Kotlin requires a semicolon after every statement.', false], ['Kotlin can call Java code.', true], ['"$x" inserts the value of x into the string.', true]],
      bug: [{ l: ['fun main() {', '  println("Hi)', '}'], b: 1, y: 'The string is missing its closing quote.' }]
    },
    {
      t: 'Variables and types', d: 'val, var, and type inference.',
      tip: ['val declares a read-only variable. var declares one you can reassign. Prefer val.', '> val name = "Ada"\n> var score = 0\n> score += 1', 'Types are inferred, or written after a colon.', '> val age: Int = 36\n> val price: Double = 9.99', 'Basic types start with a capital letter: Int, Double, Boolean, String, Char.'],
      pairs: [['val', 'read-only variable'], ['var', 'reassignable variable'], ['Int', 'whole number'], ['Double', 'decimal number'], ['Boolean', 'true or false']],
      sn: [
        { s: 'Declare a read-only name holding "Ada"', c: 'val name = "Ada"' },
        { s: 'Declare a reassignable count starting at 0', c: 'var count = 0' },
        { c: 'var x = 5\nx += 4\nprintln(x)', o: '9', w: ['54', '5', '4'] },
        { c: 'val n = "Kodo"\nprintln("Hi $n")', o: 'Hi Kodo', w: ['Hi $n', 'Hi n', 'HiKodo'] },
        { c: 'val s = "code"\nprintln(s.length)', o: '4', w: ['3', '5', 'code'] },
        { c: 'val d = 7 / 2.0\nprintln(d)', o: '3.5', w: ['3', '4', '3.0'] },
        { c: 'val n = "12".toInt() + 1\nprintln(n)', o: '13', w: ['121', '12', 'Error'] }
      ],
      bl: [
        { c: '___ total = 0\ntotal += 10', a: 'var', w: ['val', 'let', 'const'], s: 'It gets reassigned' },
        { c: 'val age___ Int = 30', a: ':', w: ['=', '->', ' as'] },
        { c: 'val ready: ___ = true', a: 'Boolean', w: ['Bool', 'boolean', 'Bit'] }
      ],
      q: [
        { q: 'What happens if you reassign a val?', a: 'A compile error', w: ['It works', 'A runtime exception', 'It becomes a var'] },
        { q: 'Which is the Kotlin type for text?', a: 'String', w: ['string', 'Text', 'str'] },
        { q: 'What type does val x = 3.0 get?', a: 'Double', w: ['Int', 'Float', 'Number'] }
      ],
      tf: [['val is like final in Java.', true], ['A var can change to a different type later.', false], ['Kotlin infers types from values.', true]],
      bug: [{ l: ['val count = 0', 'count += 1', 'println(count)'], b: 0, y: 'count is reassigned, so it must be a var.' }]
    },
    {
      t: 'Conditions and when', d: 'if as an expression, and the powerful when.',
      tip: ['if works as usual, and it is also an expression that produces a value.', '> val size = if (n > 10) "big" else "small"', 'when replaces long if-else chains and switch statements.', '> when (day) {\n>   1 -> println("Mon")\n>   6, 7 -> println("Weekend")\n>   else -> println("Midweek")\n> }', 'Compare with == (it calls equals for you). && is and, || is or, ! is not.'],
      pairs: [['when', 'pick a branch by value'], ['->', 'separates a case from its result'], ['else', 'the default branch'], ['==', 'structural equality'], ['in 1..5', 'checks a range']],
      sn: [
        { c: 'val x = 3\nif (x > 5) println("big") else println("small")', o: 'small', w: ['big', 'false', '3'] },
        { c: 'val n = 12\nval s = if (n % 2 == 0) "even" else "odd"\nprintln(s)', o: 'even', w: ['odd', 'true', '0'] },
        { c: 'val d = 7\nwhen (d) {\n  1 -> println("Mon")\n  6, 7 -> println("Weekend")\n  else -> println("Midweek")\n}', o: 'Weekend', w: ['Mon', 'Midweek', '7'] },
        { c: 'val a = "hi"\nprintln(a == "hi")', o: 'true', w: ['false', 'hi', '1'] },
        { c: 'val n = 4\nprintln(n in 1..5)', o: 'true', w: ['false', '4', '1..5'] },
        { s: 'Start an if that checks score is at least 50', c: 'if (score >= 50) {' }
      ],
      bl: [
        { c: '___ (level) {\n  1 -> start()\n  else -> wait()\n}', a: 'when', w: ['switch', 'match', 'case'] },
        { c: 'when (x) {\n  0 ___ println("zero")\n  else ___ println("other")\n}', a: '->', w: ['=>', ':', '='] },
        { c: 'val label = ___ (n > 0) "pos" else "neg"', a: 'if', w: ['when', 'case', '?'] }
      ],
      q: [
        { q: 'What does when need to be used as an expression?', a: 'An else branch (or to cover all cases)', w: ['A break in each branch', 'Exactly two branches', 'A return type'] },
        { q: 'How do you compare two strings for equal content?', a: '==', w: ['.equals only', '===', 'compareTo only'] },
        { q: 'Does Kotlin have a ternary operator (a ? b : c)?', a: 'No, use if-else as an expression', w: ['Yes', 'Only for Ints', 'Only in when'] }
      ],
      tf: [['if can return a value in Kotlin.', true], ['when branches fall through to the next one.', false], ['6, 7 -> matches either 6 or 7.', true]],
      bug: [{ l: ['val n = 3', 'val word = when (n) {', '  1 -> "one"', '  2 -> "two"', '}'], b: 1, y: 'Used as an expression, when must cover every case. Add an else branch.' }]
    },
    {
      t: 'Loops and ranges', d: 'for, while, and ranges.',
      tip: ['for loops over anything iterable, including ranges.', '> for (i in 1..3) println(i)     // 1, 2, 3\n> for (i in 0 until 3) println(i) // 0, 1, 2', 'Ranges can step or count down.', '> for (i in 10 downTo 1 step 3) { }', 'while and do...while work as in Java. repeat(n) { } runs a block n times.'],
      pairs: [['1..3', '1, 2, 3'], ['0 until 3', '0, 1, 2'], ['downTo', 'counts backwards'], ['step 2', 'jump by two'], ['repeat(3)', 'run a block three times']],
      sn: [
        { c: 'for (i in 1..3) print(i)', o: '123', w: ['12', '0123', '3'] },
        { c: 'for (i in 0 until 3) print(i)', o: '012', w: ['0123', '123', '3'] },
        { c: 'for (i in 5 downTo 3) print(i)', o: '543', w: ['345', '54', '5'] },
        { c: 'var t = 0\nfor (n in listOf(2, 4, 6)) t += n\nprintln(t)', o: '12', w: ['246', '6', '3'] },
        { c: 'var n = 1\nwhile (n < 10) n *= 2\nprintln(n)', o: '16', w: ['8', '10', '32'] },
        { s: 'Loop i from 1 to 10 inclusive', c: 'for (i in 1..10) {' },
        { c: 'repeat(3) { print("x") }', o: 'xxx', w: ['x', 'x3', '3'] }
      ],
      bl: [
        { c: 'for (item ___ items) {\n  println(item)\n}', a: 'in', w: ['of', ':', 'from'] },
        { c: 'for (i in 0 ___ 5) { }   // 0 to 4', a: 'until', w: ['to', 'upTo', 'before'] },
        { c: '___ (tries < 3) {\n  tries++\n}', a: 'while', w: ['loop', 'until', 'repeat'] }
      ],
      q: [
        { q: 'Does 1..5 include 5?', a: 'Yes', w: ['No', 'Only with step', 'Only for Doubles'] },
        { q: 'What does for (i in 0 until 4) iterate over?', a: '0, 1, 2, 3', w: ['0, 1, 2, 3, 4', '1, 2, 3, 4', '0 and 4'] },
        { q: 'What does break do?', a: 'Exits the nearest loop', w: ['Skips one round', 'Ends the program', 'Restarts the loop'] }
      ],
      tf: [['until excludes its end value.', true], ['Kotlin has the classic for (int i = 0; i < n; i++) loop.', false], ['repeat(2) runs its block twice.', true]],
      bug: [{ l: ['var i = 0', 'while (i < 3) {', '  println(i)', '}'], b: 2, y: 'i never changes, so the loop never ends.' }]
    },
    {
      t: 'Functions and null safety', d: 'Short functions, and no more null crashes.',
      tip: ['Parameters have types; the return type follows a colon.', '> fun add(a: Int, b: Int): Int {\n>   return a + b\n> }', 'One-line functions can use =.', '> fun double(n: Int) = n * 2', 'A normal type cannot hold null. Add ? to allow it.', '> var name: String? = null', 'Use ?. to call safely, and ?: (the Elvis operator) to supply a default.', '> val len = name?.length ?: 0'],
      pairs: [['String?', 'a String that may be null'], ['?.', 'safe call'], ['?:', 'use this if null'], ['!!', 'insist it is not null (can crash)'], ['Unit', 'the "no value" return type']],
      sn: [
        { c: 'fun sq(n: Int) = n * n\n// in main:\nprintln(sq(5))', o: '25', w: ['10', '55', '5'] },
        { c: 'fun hi(name: String = "you") = "Hi $name"\n// in main:\nprintln(hi())', o: 'Hi you', w: ['Hi name', 'Hi null', 'Hi '] },
        { c: 'val s: String? = null\nprintln(s?.length)', o: 'null', w: ['0', 'Error', 'Nothing'] },
        { c: 'val s: String? = null\nprintln(s?.length ?: 0)', o: '0', w: ['null', 'Error', '-1'] },
        { s: 'Write a one-line function double', c: 'fun double(n: Int) = n * 2' },
        { s: 'Declare name as a String that may be null', c: 'var name: String? = null' },
        { c: 'fun add(a: Int, b: Int = 10) = a + b\n// in main:\nprintln(add(5))', o: '15', w: ['5', '510', 'Error'] }
      ],
      bl: [
        { c: 'fun area(w: Int, h: Int)___ Int {\n  return w * h\n}', a: ':', w: ['->', '=>', ' returns'] },
        { c: 'var city: String___ = null', a: '?', w: ['!', '*', '|null'] },
        { c: 'val size = text?.length ___ 0', a: '?:', w: ['??', '||', 'or'] }
      ],
      q: [
        { q: 'What does name?.length give when name is null?', a: 'null', w: ['0', 'A crash', 'An empty string'] },
        { q: 'What does !! do?', a: 'Throws if the value is null', w: ['Converts to Boolean', 'Negates twice', 'Makes the value nullable'] },
        { q: 'What can you assign to a plain String variable?', a: 'Only non-null strings', w: ['Strings or null', 'Any object', 'Only literals'] }
      ],
      tf: [['Kotlin tracks nullability in the type system.', true], ['val s: String = null compiles.', false], ['Function parameters can have default values.', true]],
      bug: [{ l: ['val name: String? = null', 'println(name.length)'], b: 1, y: 'name may be null. Use name?.length.' }]
    },
    {
      t: 'Collections and classes', d: 'Lists, maps, lambdas, and data classes.',
      tip: ['listOf creates a read-only list; mutableListOf creates one you can change.', '> val nums = mutableListOf(1, 2)\n> nums.add(3)', 'Lambdas go in braces. A single parameter is called it.', '> nums.filter { it > 1 }.map { it * 2 }', 'A class can declare its properties right in the header. A data class also gets equals, toString and copy for free.', '> data class User(val name: String, val age: Int)\n> val u = User("Ada", 36)'],
      pairs: [['listOf()', 'a read-only list'], ['mutableListOf()', 'a list you can change'], ['mapOf("a" to 1)', 'a map'], ['it', 'the single lambda parameter'], ['data class', 'a class built to hold data']],
      sn: [
        { c: 'val a = listOf(5, 6, 7)\nprintln(a[1])', o: '6', w: ['5', '7', '1'] },
        { c: 'val a = mutableListOf(1, 2)\na.add(3)\nprintln(a.size)', o: '3', w: ['2', '6', '123'] },
        { c: 'println(listOf(1, 2, 3).map { it * 2 })', o: '[2, 4, 6]', w: ['[1, 2, 3]', '6', '[1, 4, 9]'] },
        { c: 'println(listOf(1, 2, 3, 4).filter { it > 2 }.size)', o: '2', w: ['4', '3', '7'] },
        { c: 'data class U(val name: String, val age: Int)\n// in main:\nprintln(U("Ada", 36).age)', o: '36', w: ['Ada', 'age', 'U'] },
        { c: 'val m = mapOf("a" to 1, "b" to 2)\nprintln(m["b"])', o: '2', w: ['1', 'b', 'null'] },
        { s: 'Add 9 to the mutable list nums', c: 'nums.add(9)' }
      ],
      bl: [
        { c: 'val names = ___("Ada", "Alan")', a: 'listOf', w: ['list', 'arrayOf[]', 'newList'] },
        { c: 'val big = nums.filter { ___ > 10 }', a: 'it', w: ['x', 'this', 'item'] },
        { c: '___ class Point(val x: Int, val y: Int)', a: 'data', w: ['struct', 'record', 'value'] }
      ],
      q: [
        { q: 'Can you call add() on a list made with listOf?', a: 'No, it is read-only', w: ['Yes', 'Only once', 'Only for Ints'] },
        { q: 'What is it in nums.map { it + 1 }?', a: 'The current element', w: ['The list', 'The index', 'A keyword for iterator'] },
        { q: 'What does a data class generate for you?', a: 'equals, hashCode, toString and copy', w: ['A database table', 'A main function', 'Network code'] }
      ],
      tf: [['List indexes start at 0.', true], ['Kotlin needs the new keyword to create objects.', false], ['"a" to 1 creates a key-value pair.', true]],
      bug: [{ l: ['val nums = listOf(1, 2)', 'nums.add(3)', 'println(nums)'], b: 1, y: 'listOf is read-only. Use mutableListOf to add items.' }]
    }
  ]
});

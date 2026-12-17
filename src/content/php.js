'use strict';
K.course({
  id: 'php', name: 'PHP', badge: 'PHP', color: '#777bb4', cm: 'slash',
  blurb: 'Powers a huge share of the web, WordPress included.',
  units: [
    {
      t: 'Hello, PHP', d: 'echo, tags, and statements.',
      tip: ['PHP code lives between <?php and ?>. echo outputs text.', '> <?php\n> echo "Hello, world!";', 'Every statement ends with a semicolon. Strings are joined with a dot, not a plus.', '> echo "Hello, " . "world";', 'Comments start with // or #.'],
      pairs: [['echo', 'outputs text'], ['<?php', 'starts PHP code'], ['.', 'joins strings'], [';', 'ends a statement'], ['//', 'starts a comment']],
      sn: [
        { s: 'Output the text Hello', c: 'echo "Hello";', o: 'Hello', w: ['"Hello"', 'echo', 'hello'] },
        { s: 'Output the sum of 3 and 4', c: 'echo 3 + 4;', o: '7', w: ['34', '3 + 4', '12'] },
        { c: 'echo "a" . "b";', o: 'ab', w: ['a.b', 'a b', 'Error'] },
        { c: 'echo 10 % 3;', o: '1', w: ['3', '3.33', '0'] },
        { c: 'echo 2 ** 3;', o: '8', w: ['6', '9', '23'] },
        { c: 'echo "x";\necho "y";', o: 'xy', w: ['x y', 'x then y on a new line', 'y'] }
      ],
      bl: [
        { c: '___ "Hi";', a: 'echo', w: ['say', 'console.log', 'printf!'] },
        { c: '<?___\necho "Hi";', a: 'php', w: ['code', 'script', 'run'] },
        { c: 'echo "Hi" ___ "!";', a: '.', w: ['+', '&', ','], s: 'Join the two strings' }
      ],
      q: [
        { q: 'Where does PHP code usually run?', a: 'On the web server', w: ['In the browser', 'In the database', 'On the GPU'] },
        { q: 'Which operator joins two strings?', a: '.', w: ['+', '&', '++'] },
        { q: 'What opens a PHP code block?', a: '<?php', w: ['<php>', '{php', '<script php>'] }
      ],
      tf: [['PHP statements end with a semicolon.', true], ['"a" + "b" joins strings in PHP.', false, 'Use the dot operator.'], ['# can start a comment in PHP.', true]],
      bug: [{ l: ['<?php', 'echo "Hi"', 'echo "Bye";'], b: 1, y: 'The first echo is missing its semicolon.' }]
    },
    {
      t: 'Variables and types', d: 'The dollar sign and string interpolation.',
      tip: ['Every variable starts with a $. You do not declare a type.', '> $name = "Ada";\n> $age = 36;', 'Double-quoted strings insert variables. Single-quoted strings do not.', '> echo "Hi $name";   // Hi Ada\n> echo \'Hi $name\';   // Hi $name', 'Types include int, float, string, bool, array and null. var_dump shows a value with its type.'],
      pairs: [['$name', 'a variable'], ['"Hi $x"', 'inserts the variable'], ["'Hi $x'", 'keeps the text as written'], ['null', 'no value'], ['var_dump()', 'shows a value and its type']],
      sn: [
        { s: 'Store 5 in the variable x', c: '$x = 5;' },
        { s: 'Store "Ada" in the variable name', c: '$name = "Ada";' },
        { c: '$x = 4;\n$x = $x + 3;\necho $x;', o: '7', w: ['43', '4', '$x'] },
        { c: '$n = "Kodo";\necho "Hi $n";', o: 'Hi Kodo', w: ['Hi $n', 'Hi n', 'HiKodo'] },
        { c: "$n = \"Kodo\";\necho 'Hi $n';", o: 'Hi $n', w: ['Hi Kodo', 'Hi n', 'Error'], y: 'Single quotes do not insert variables.' },
        { c: 'echo strlen("code");', o: '4', w: ['3', '5', 'code'] },
        { c: 'echo "5" + 3;', o: '8', w: ['53', 'Error', '5'], y: 'A numeric string is converted to a number for +.' }
      ],
      bl: [
        { c: '___total = 100;', a: '$', w: ['@', '#', 'var '] },
        { c: 'echo ___Total: $total___;', a: '"', w: ["'", '`', '/'], s: 'The variable must be inserted' },
        { c: '$count = ___("42");', a: 'intval', w: ['toInt', 'int.parse', 'number'], s: 'Convert the string to an int' }
      ],
      q: [
        { q: 'What does every PHP variable name start with?', a: '$', w: ['@', '%', 'var'] },
        { q: 'Which quotes interpolate variables?', a: 'Double quotes', w: ['Single quotes', 'Both', 'Neither'] },
        { q: 'Are variable names case sensitive?', a: 'Yes', w: ['No', 'Only the first letter', 'Only in functions'] }
      ],
      tf: [['You must declare a variable\'s type before using it.', false], ['$Name and $name are different variables.', true], ['null represents the absence of a value.', true]],
      bug: [{ l: ['$price = 10;', '$total = price * 2;', 'echo $total;'], b: 1, y: 'price is missing its $.' }]
    },
    {
      t: 'Conditions', d: 'if, elseif, and comparing safely.',
      tip: ['Conditions sit in brackets, blocks in braces.', '> if ($age >= 18) {\n>   echo "adult";\n> } elseif ($age >= 13) {\n>   echo "teen";\n> } else {\n>   echo "child";\n> }', '== compares after converting types. === also requires the same type. Prefer ===.', '> var_dump("5" == 5);    // true\n> var_dump("5" === 5);   // false', 'Logical operators: &&, ||, !.'],
      pairs: [['===', 'equal value and type'], ['==', 'equal after conversion'], ['elseif', 'check another condition'], ['&&', 'and'], ['!', 'not']],
      sn: [
        { c: '$x = 3;\nif ($x > 5) {\n  echo "big";\n} else {\n  echo "small";\n}', o: 'small', w: ['big', 'false', '3'] },
        { c: 'var_dump("5" === 5);', o: 'bool(false)', w: ['bool(true)', 'false', '5'] },
        { c: 'var_dump("5" == 5);', o: 'bool(true)', w: ['bool(false)', 'true', '5'] },
        { c: '$n = 12;\necho $n % 2 === 0 ? "even" : "odd";', o: 'even', w: ['odd', 'true', '0'] },
        { s: 'Start an if that checks score is at least 50', c: 'if ($score >= 50) {' },
        { c: '$a = null;\necho $a ?? "none";', o: 'none', w: ['null', 'Error', 'Nothing'] }
      ],
      bl: [
        { c: 'if ($a ___ $b) {\n  echo "identical";\n}', a: '===', w: ['=', '=>', 'eq'] },
        { c: 'if ($x > 0) {\n  echo "pos";\n} ___ ($x < 0) {\n  echo "neg";\n}', a: 'elseif', w: ['elif', 'else when', 'orif'] },
        { c: '$name = $input ___ "guest";', a: '??', w: ['||=', '?:=', 'or else'], s: 'Use "guest" when $input is null' }
      ],
      q: [
        { q: 'What does 0 == "a" highlight about ==?', a: 'Loose comparison can surprise you, so prefer ===', w: ['== is faster', '== is deprecated', '== only works on strings'] },
        { q: 'Which values are falsy in PHP?', a: '0, "", null, false and an empty array', w: ['Only false', 'Only null', 'Any string'] },
        { q: 'What does ?? do?', a: 'Gives the right side when the left is null or unset', w: ['Compares two values', 'Checks the type', 'Throws an error'] }
      ],
      tf: [['=== checks both value and type.', true], ['An empty string is truthy.', false], ['elseif lets you test several conditions in order.', true]],
      bug: [{ l: ['$n = 5;', 'if ($n = 10) {', '  echo "ten";', '}'], b: 1, y: '= assigns. Use === to compare.' }]
    },
    {
      t: 'Loops', d: 'for, while, and foreach.',
      tip: ['The for loop counts.', '> for ($i = 0; $i < 3; $i++) {\n>   echo $i;\n> }', 'foreach walks through arrays, with or without keys.', '> foreach ($names as $name) { }\n> foreach ($ages as $name => $age) { }', 'while repeats while its condition is true. break exits; continue skips ahead.'],
      pairs: [['foreach', 'loop over an array'], ['as', 'names each item in foreach'], ['$i++', 'add 1 to $i'], ['break', 'exit the loop'], ['continue', 'skip this round']],
      sn: [
        { c: 'for ($i = 0; $i < 3; $i++) {\n  echo $i;\n}', o: '012', w: ['123', '0123', '3'] },
        { c: '$t = 0;\nforeach ([2, 4, 6] as $n) {\n  $t += $n;\n}\necho $t;', o: '12', w: ['246', '6', '3'] },
        { c: '$n = 1;\nwhile ($n < 10) {\n  $n *= 2;\n}\necho $n;', o: '16', w: ['8', '10', '32'] },
        { s: 'Loop over every item in $names', c: 'foreach ($names as $name) {' },
        { s: 'Write a for loop header counting $i from 0 up to 9', c: 'for ($i = 0; $i < 10; $i++) {' },
        { c: 'foreach (["a" => 1, "b" => 2] as $k => $v) {\n  echo $k . $v;\n}', o: 'a1b2', w: ['ab12', '12', 'ab'] }
      ],
      bl: [
        { c: '___ ($items as $item) {\n  echo $item;\n}', a: 'foreach', w: ['for', 'each', 'loop'] },
        { c: 'foreach ($items ___ $item) { }', a: 'as', w: ['in', 'of', '=>'] },
        { c: 'for ($i = 0; $i < 5; $i___) { }', a: '++', w: ['+', '+1', '--'] }
      ],
      q: [
        { q: 'Which loop is made for arrays?', a: 'foreach', w: ['while', 'do...while', 'switch'] },
        { q: 'In foreach ($a as $k => $v), what is $k?', a: 'The key', w: ['The value', 'The array', 'The count'] },
        { q: 'How many times does for ($i = 0; $i < 4; $i++) run?', a: '4', w: ['3', '5', '0'] }
      ],
      tf: [['foreach can give you both key and value.', true], ['break skips only the current round.', false], ['A while loop checks its condition before each round.', true]],
      bug: [{ l: ['$i = 0;', 'while ($i < 3) {', '  echo $i;', '}'], b: 2, y: '$i never changes, so the loop never ends.' }]
    },
    {
      t: 'Functions', d: 'Define, type, and return.',
      tip: ['Declare a function with the function keyword.', '> function add($a, $b) {\n>   return $a + $b;\n> }', 'Modern PHP lets you add types to parameters and return values.', '> function add(int $a, int $b): int {\n>   return $a + $b;\n> }', 'Arrow functions are a compact form for one expression.', '> $double = fn($n) => $n * 2;'],
      pairs: [['function', 'declares a function'], ['return', 'sends a value back'], [': int', 'return type'], ['fn($x) => $x', 'an arrow function'], ['$n = 5', 'a default parameter value']],
      sn: [
        { c: 'function sq($n) {\n  return $n * $n;\n}\necho sq(6);', o: '36', w: ['12', '66', '6'] },
        { c: 'function hi($name = "you") {\n  return "Hi $name";\n}\necho hi();', o: 'Hi you', w: ['Hi $name', 'Hi ', 'Error'] },
        { c: '$double = fn($n) => $n * 2;\necho $double(7);', o: '14', w: ['72', '7', '9'] },
        { c: 'function add(int $a, int $b): int {\n  return $a + $b;\n}\necho add(2, 5);', o: '7', w: ['25', '2', '10'] },
        { s: 'Declare a function named greet with no parameters', c: 'function greet() {' },
        { s: 'Return $a plus $b', c: 'return $a + $b;' }
      ],
      bl: [
        { c: '___ area($w, $h) {\n  return $w * $h;\n}', a: 'function', w: ['def', 'func', 'fn'] },
        { c: 'function twice($n) {\n  ___ $n * 2;\n}', a: 'return', w: ['echo back', 'give', 'yield'] },
        { c: '$half = fn($n) ___ $n / 2;', a: '=>', w: ['->', '=', ':'] }
      ],
      q: [
        { q: 'What does a function return with no return statement?', a: 'null', w: ['0', 'false', 'An error'] },
        { q: 'Can code inside a function see a global variable automatically?', a: 'No', w: ['Yes', 'Only strings', 'Only constants declared with $'] },
        { q: 'What does : int after the parameter list mean?', a: 'The function returns an int', w: ['The first parameter is an int', 'The function is called int', 'It runs int times'] }
      ],
      tf: [['Parameters can have default values.', true], ['Function names are case sensitive in PHP.', false, 'Function names are case insensitive; variables are case sensitive.'], ['An arrow function returns its expression automatically.', true]],
      bug: [{ l: ['function half($n) {', '  $n / 2;', '}', 'echo half(8);'], b: 1, y: 'The result is never returned.' }]
    },
    {
      t: 'Arrays', d: 'Indexed lists and key-value maps in one type.',
      tip: ['PHP arrays do double duty. With no keys they are lists.', '> $nums = [10, 20, 30];\n> $nums[] = 40;        // append\n> echo $nums[0];       // 10', 'With keys they are associative arrays, like dictionaries.', '> $user = ["name" => "Ada", "age" => 36];\n> echo $user["name"];', 'Handy functions: count, in_array, array_map, array_filter, implode.'],
      pairs: [['$a[] = 1', 'appends to an array'], ['count()', 'number of items'], ['"k" => "v"', 'a key-value pair'], ['implode()', 'joins an array into a string'], ['in_array()', 'checks if a value is present']],
      sn: [
        { c: '$a = [5, 6, 7];\necho $a[1];', o: '6', w: ['5', '7', '1'] },
        { c: '$a = [1, 2];\n$a[] = 3;\necho count($a);', o: '3', w: ['2', '6', '123'] },
        { c: '$u = ["name" => "Ada", "age" => 36];\necho $u["name"];', o: 'Ada', w: ['36', 'name', 'Array'] },
        { c: 'echo implode(",", [1, 2, 3]);', o: '1,2,3', w: ['123', '6', '[1,2,3]'] },
        { c: 'echo implode(",", array_map(fn($n) => $n * 2, [1, 2, 3]));', o: '2,4,6', w: ['1,2,3', '12', '246'] },
        { s: 'Append 9 to the array $nums', c: '$nums[] = 9;' },
        { c: 'var_dump(in_array(2, [1, 2, 3]));', o: 'bool(true)', w: ['bool(false)', '1', '2'] }
      ],
      bl: [
        { c: '$first = $items[___];', a: '0', w: ['1', 'first', '-1'] },
        { c: '$user = ["name" ___ "Ada"];', a: '=>', w: [':', '=', '->'] },
        { c: 'echo ___($items);   // how many items', a: 'count', w: ['length', 'size', 'len'] }
      ],
      q: [
        { q: 'What index does the first element of a list have?', a: '0', w: ['1', '-1', '"first"'] },
        { q: 'What is an associative array?', a: 'An array with named keys', w: ['An array of arrays', 'A sorted array', 'A read-only array'] },
        { q: 'What does $a[] = 5; do?', a: 'Appends 5 to the end', w: ['Clears the array', 'Sets every item to 5', 'Creates a key called 5'] }
      ],
      tf: [['A PHP array can mix numbers and strings.', true], ['count() returns the number of elements.', true], ['Associative arrays use : between key and value.', false, 'They use =>.']],
      bug: [{ l: ['$user = ["name" => "Ada"];', 'echo $user->name;'], b: 1, y: 'Array items use square brackets: $user["name"].' }]
    }
  ]
});

'use strict';
K.course({
  id: 'c', name: 'C', badge: 'C', color: '#5c6bc0', cm: 'slash',
  blurb: 'Small, fast, close to the machine. The root of modern computing.',
  units: [
    {
      t: 'Hello, C', d: 'printf, main, and the compile step.',
      tip: ['A C program starts at main. printf writes formatted text.', '> #include <stdio.h>\n>\n> int main(void) {\n>   printf("Hello, world!\\n");\n>   return 0;\n> }', '#include <stdio.h> brings in the standard input and output functions.', '\\n is the newline character. printf does not add one for you.', 'C is compiled: a compiler such as gcc turns source code into a program the machine runs directly.'],
      pairs: [['printf()', 'prints formatted text'], ['#include', 'pulls in a header'], ['\\n', 'newline character'], ['main', 'where the program starts'], ['return 0;', 'reports success']],
      sn: [
        { s: 'Print the text Hello', c: 'printf("Hello");', o: 'Hello', w: ['"Hello"', 'printf', 'Hello\\n'] },
        { s: 'Print the number 42', c: 'printf("%d", 42);', o: '42', w: ['%d', '%d42', 'd'] },
        { c: 'printf("%d", 2 + 3);', o: '5', w: ['2 + 3', '23', '%d'] },
        { c: 'printf("%d", 9 / 2);', o: '4', w: ['4.5', '5', '1'], y: 'Dividing two ints drops the fraction.' },
        { c: 'printf("a");\nprintf("b");', o: 'ab', w: ['a b', 'a then b on a new line', 'b'] },
        { c: 'printf("%d", 9 % 2);', o: '1', w: ['4', '0', '4.5'] }
      ],
      bl: [
        { c: '___("Hi\\n");', a: 'printf', w: ['print', 'echo', 'puts_line'] },
        { c: '#include <___>', a: 'stdio.h', w: ['iostream', 'print.h', 'io'] },
        { c: 'int ___(void) {\n  return 0;\n}', a: 'main', w: ['start', 'run', 'begin'] }
      ],
      q: [
        { q: 'What does the compiler produce?', a: 'A program the machine can run', w: ['A web page', 'A text summary', 'A database'] },
        { q: 'What does \\n do in a string?', a: 'Starts a new line', w: ['Prints the letter n', 'Ends the program', 'Adds a tab'] },
        { q: 'How do you write a comment that spans several lines?', a: '/* ... */', w: ['# ... #', '<!-- ... -->', '""" ... """'] }
      ],
      tf: [['printf automatically adds a newline.', false], ['Every C statement ends with a semicolon.', true], ['A C program can run without being compiled.', false]],
      bug: [{ l: ['#include <stdio.h>', 'int main(void) {', '  printf("Hi\\n")', '  return 0;', '}'], b: 2, y: 'The printf line is missing its semicolon.' }]
    },
    {
      t: 'Variables and format codes', d: 'Types, and how to print each one.',
      tip: ['Every variable has a type, declared up front.', '> int age = 36;\n> double price = 9.99;\n> char grade = \'A\';', 'printf uses format codes as placeholders: %d for int, %f for double, %c for char, %s for a string.', '> printf("%d years, grade %c\\n", age, grade);', 'C has no built-in boolean in old code: 0 is false, anything else is true. Modern C adds bool via <stdbool.h>.'],
      pairs: [['%d', 'prints an int'], ['%f', 'prints a double'], ['%c', 'prints a char'], ['%s', 'prints a string'], ['int', 'whole number']],
      sn: [
        { s: 'Declare an int named age with the value 30', c: 'int age = 30;' },
        { s: 'Declare a char named grade holding A', c: "char grade = 'A';" },
        { c: 'int x = 5;\nx = x + 2;\nprintf("%d", x);', o: '7', w: ['52', '5', '%d'] },
        { c: 'char c = \'A\';\nprintf("%c", c + 1);', o: 'B', w: ['A', '66', 'A1'] },
        { c: 'double d = 1.5;\nprintf("%.1f", d * 2);', o: '3.0', w: ['3', '1.52', '3.00'] },
        { c: 'int n = 7;\nprintf("%d apples", n);', o: '7 apples', w: ['%d apples', 'n apples', '7'] },
        { c: 'printf("%d", (int) 3.9);', o: '3', w: ['4', '3.9', '0'] }
      ],
      bl: [
        { c: 'printf("___", 42);', a: '%d', w: ['%s', '%i%', '{d}'], s: 'Print an int' },
        { c: '___ price = 2.75;', a: 'double', w: ['int', 'real', 'decimal'] },
        { c: 'printf("%s", ___);', a: '"hi"', w: ["'hi'", 'hi', '%hi'], s: 'Pass a string' }
      ],
      q: [
        { q: 'Which format code prints a double?', a: '%f', w: ['%d', '%c', '%x'] },
        { q: 'What does an uninitialised local variable contain?', a: 'An unpredictable value', w: ['Always 0', 'Always -1', 'null'] },
        { q: 'How much memory does a char normally use?', a: '1 byte', w: ['1 bit', '4 bytes', '8 bytes'] }
      ],
      tf: [['A char is written in single quotes.', true], ['In C, 0 is treated as false.', true], ['%d is the right code for a string.', false]],
      bug: [{ l: ['int age = 30;', 'double height = 1.8;', 'printf("%d", height);'], b: 2, y: 'height is a double, so it needs %f, not %d.' }]
    },
    {
      t: 'Conditions and loops', d: 'if, for, while.',
      tip: ['Control flow in C is the template many languages copied.', '> if (x > 0) {\n>   printf("positive");\n> } else {\n>   printf("not positive");\n> }', '> for (int i = 0; i < 3; i++) {\n>   printf("%d", i);\n> }', 'A while loop runs as long as its condition is non-zero.', 'Careful: = assigns, == compares. Mixing them up compiles and silently misbehaves.'],
      pairs: [['==', 'equal'], ['!=', 'not equal'], ['&&', 'and'], ['||', 'or'], ['i++', 'add 1 to i']],
      sn: [
        { c: 'int x = 3;\nif (x > 5) printf("big");\nelse printf("small");', o: 'small', w: ['big', '0', '3'] },
        { c: 'for (int i = 0; i < 4; i++) printf("%d", i);', o: '0123', w: ['1234', '01234', '4'] },
        { c: 'int n = 3;\nwhile (n > 0) n--;\nprintf("%d", n);', o: '0', w: ['3', '-1', '1'] },
        { c: 'int s = 0;\nfor (int i = 1; i <= 3; i++) s += i;\nprintf("%d", s);', o: '6', w: ['3', '123', '4'] },
        { s: 'Write a for loop header counting i from 0 up to 9', c: 'for (int i = 0; i < 10; i++) {' },
        { c: 'printf("%d", 5 > 3);', o: '1', w: ['true', '0', '5'], y: 'A true comparison has the int value 1.' }
      ],
      bl: [
        { c: 'if (a ___ b) { same(); }', a: '==', w: ['=', '===', 'eq'] },
        { c: 'for (int i = 0; i < 5; i___) { }', a: '++', w: ['+', '+1', '--'] },
        { c: '___ (tries < 3) { tries++; }', a: 'while', w: ['loop', 'repeat', 'until'] }
      ],
      q: [
        { q: 'What does if (x = 0) do?', a: 'Assigns 0 to x, so the branch never runs', w: ['Checks whether x is 0', 'Fails to compile', 'Crashes'] },
        { q: 'What does break do?', a: 'Exits the nearest loop or switch', w: ['Ends the program', 'Skips one round', 'Pauses'] },
        { q: 'What is the result of 1 && 0?', a: '0', w: ['1', '10', 'true'] }
      ],
      tf: [['Any non-zero value counts as true.', true], ['A for loop can be rewritten as a while loop.', true], ['C checks that you used == rather than = in an if.', false]],
      bug: [{ l: ['int i = 0;', 'while (i < 3) {', '  printf("%d", i);', '}'], b: 2, y: 'i never changes, so the loop never ends.' }]
    },
    {
      t: 'Functions', d: 'Declare, define, and call.',
      tip: ['A function has a return type, a name, and typed parameters.', '> int add(int a, int b) {\n>   return a + b;\n> }', 'void means "no value". Arguments are always passed by value: the function gets copies.', 'A function must be declared before it is used. A prototype announces it early.', '> int add(int a, int b);   // prototype'],
      pairs: [['void', 'no value'], ['return', 'sends a value back'], ['prototype', 'declares a function before its body'], ['parameter', 'input named in the definition'], ['argument', 'value passed in a call']],
      sn: [
        { c: 'int sq(int n) { return n * n; }\n// in main:\nprintf("%d", sq(5));', o: '25', w: ['10', '55', '5'] },
        { c: 'void inc(int n) { n++; }\n// in main:\nint a = 5;\ninc(a);\nprintf("%d", a);', o: '5', w: ['6', '0', '4'], y: 'The function changed its own copy.' },
        { c: 'int max(int a, int b) { return a > b ? a : b; }\n// in main:\nprintf("%d", max(3, 8));', o: '8', w: ['3', '11', '1'] },
        { s: 'Declare a function add taking two ints', c: 'int add(int a, int b) {' },
        { s: 'Return a plus b', c: 'return a + b;' },
        { c: 'int f(void) { return 2; }\n// in main:\nprintf("%d", f() + f());', o: '4', w: ['22', '2', '0'] }
      ],
      bl: [
        { c: '___ greet(void) {\n  printf("Hi");\n}', a: 'void', w: ['null', 'none', 'func'] },
        { c: 'int twice(int n) {\n  ___ n * 2;\n}', a: 'return', w: ['give', 'yield', 'out'] },
        { c: 'int add(int a, int b)___   // prototype', a: ';', w: ['{', ':', '()'] }
      ],
      q: [
        { q: 'How are arguments passed in C?', a: 'By value (copied)', w: ['By reference', 'By name', 'By pointer always'] },
        { q: 'How can a function change the caller\'s variable?', a: 'By receiving a pointer to it', w: ['It cannot ever', 'By using return twice', 'By marking it global'] },
        { q: 'What does a prototype end with?', a: 'A semicolon', w: ['A brace', 'A colon', 'Nothing'] }
      ],
      tf: [['A void function returns an int.', false], ['Functions can call other functions.', true], ['A function can return several values directly.', false]],
      bug: [{ l: ['int half(int n) {', '  n / 2;', '}'], b: 1, y: 'The result is never returned.' }]
    },
    {
      t: 'Arrays and strings', d: 'Fixed blocks of values, and text as char arrays.',
      tip: ['An array holds a fixed number of values of one type. Indexes start at 0.', '> int nums[3] = {10, 20, 30};\n> printf("%d", nums[0]);', 'C does not check bounds. Reading nums[3] here is a bug the compiler will not stop.', 'A string is an array of char ending in a hidden zero byte, written \'\\0\'.', '> char name[] = "Ada";   // 4 bytes: A d a \\0', 'strlen from <string.h> counts the characters before that zero.'],
      pairs: [['int a[3]', 'array of three ints'], ['a[0]', 'the first element'], ["'\\0'", 'the end of a string'], ['strlen()', 'length of a string'], ['sizeof', 'size in bytes']],
      sn: [
        { c: 'int a[3] = {4, 5, 6};\nprintf("%d", a[2]);', o: '6', w: ['5', '4', '3'] },
        { c: 'int a[] = {1, 2, 3};\nint t = 0;\nfor (int i = 0; i < 3; i++) t += a[i];\nprintf("%d", t);', o: '6', w: ['123', '3', '0'] },
        { c: 'char s[] = "code";\nprintf("%c", s[0]);', o: 'c', w: ['code', 'o', '0'] },
        { c: 'char s[] = "hey";\nprintf("%d", (int) strlen(s));', o: '3', w: ['4', '2', 'hey'] },
        { c: 'char s[] = "hey";\nprintf("%d", (int) sizeof(s));', o: '4', w: ['3', '8', '1'], y: 'sizeof counts the hidden \\0 as well.' },
        { s: 'Declare an array of five ints named nums', c: 'int nums[5];' },
        { s: 'Store 9 in the first element of nums', c: 'nums[0] = 9;' }
      ],
      bl: [
        { c: 'int scores___ = {90, 80};', a: '[2]', w: ['(2)', '{2}', '<2>'] },
        { c: 'char name[] = ___;', a: '"Ada"', w: ["'Ada'", 'Ada', '{Ada}'] },
        { c: '#include <___>   // for strlen', a: 'string.h', w: ['stdio.h', 'str.h', 'text.h'] }
      ],
      q: [
        { q: 'What is the last valid index of int a[5]?', a: '4', w: ['5', '6', '0'] },
        { q: 'What marks the end of a C string?', a: "The '\\0' character", w: ['A newline', 'A space', 'The array length'] },
        { q: 'What happens when you write past the end of an array?', a: 'Undefined behaviour', w: ['The array grows', 'A compile error', 'It is ignored safely'] }
      ],
      tf: [['Arrays in C can grow automatically.', false], ['"A" and \'A\' are the same thing.', false, '"A" is a string of 2 bytes; \'A\' is a single char.'], ['Array indexes start at 0.', true]],
      bug: [{ l: ['int a[3] = {1, 2, 3};', 'for (int i = 0; i <= 3; i++) {', '  printf("%d", a[i]);', '}'], b: 1, y: 'i <= 3 reads a[3], which is past the end. Use i < 3.' }]
    },
    {
      t: 'Pointers and memory', d: 'Addresses, structs, malloc and free.',
      tip: ['A pointer holds the address of another variable. & takes an address, * follows it.', '> int x = 5;\n> int *p = &x;\n> *p = 9;      // x is now 9', 'Pointers let a function change the caller\'s variable.', '> void reset(int *n) { *n = 0; }', 'malloc asks for memory at run time; free gives it back. Every malloc needs a matching free.', '> int *nums = malloc(3 * sizeof(int));\n> free(nums);', 'A struct groups related values. Use -> to reach a member through a pointer.'],
      pairs: [['&x', 'the address of x'], ['*p', 'the value p points at'], ['malloc()', 'allocates memory'], ['free()', 'releases memory'], ['p->x', 'member access through a pointer']],
      sn: [
        { c: 'int x = 5;\nint *p = &x;\n*p = 8;\nprintf("%d", x);', o: '8', w: ['5', '0', 'An address'] },
        { c: 'void reset(int *n) { *n = 0; }\n// in main:\nint a = 7;\nreset(&a);\nprintf("%d", a);', o: '0', w: ['7', '1', 'An address'] },
        { c: 'struct P { int x; int y; };\n// in main:\nstruct P p = {2, 3};\nprintf("%d", p.x + p.y);', o: '5', w: ['23', '2', '6'] },
        { c: 'int a[] = {4, 5, 6};\nint *p = a;\nprintf("%d", *(p + 1));', o: '5', w: ['4', '6', '1'], y: 'p + 1 points at the second element.' },
        { s: 'Make p point at x', c: 'int *p = &x;' },
        { s: 'Release the memory p points at', c: 'free(p);' }
      ],
      bl: [
        { c: 'int *p = ___x;', a: '&', w: ['*', '@', '#'], s: 'Take the address of x' },
        { c: 'int *nums = ___(10 * sizeof(int));', a: 'malloc', w: ['new', 'alloc', 'create'] },
        { c: 'struct P *q = &p;\nprintf("%d", q___x);', a: '->', w: ['.', '::', '=>'] }
      ],
      q: [
        { q: 'What is a memory leak?', a: 'Allocated memory that is never freed', w: ['Reading past an array', 'A null pointer', 'A slow loop'] },
        { q: 'What does NULL mean for a pointer?', a: 'It points at nothing', w: ['It points at zero', 'It is uninitialised', 'It was freed twice'] },
        { q: 'What is the name of an array, in most expressions?', a: 'A pointer to its first element', w: ['Its length', 'A copy of the array', 'Its last element'] }
      ],
      tf: [['Dereferencing a NULL pointer is safe.', false], ['Memory from malloc must be released with free.', true], ['Using memory after freeing it is a bug.', true]],
      bug: [{ l: ['int *p = malloc(sizeof(int));', '*p = 4;', 'free(p);', 'printf("%d", *p);'], b: 3, y: 'p is used after it was freed.' }]
    }
  ]
});

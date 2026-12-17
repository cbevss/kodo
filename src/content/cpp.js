'use strict';
K.course({
  id: 'cpp', name: 'C++', badge: 'C++', color: '#00599c', cm: 'slash',
  blurb: 'Fast and powerful: game engines, browsers, and systems.',
  units: [
    {
      t: 'Hello, C++', d: 'Includes, main, and cout.',
      tip: ['A C++ program starts at main. Output goes to std::cout using the << operator.', '> #include <iostream>\n>\n> int main() {\n>   std::cout << "Hello, world!\\n";\n>   return 0;\n> }', '#include pulls in a library. iostream gives you input and output.', 'std:: says a name comes from the standard library. "\\n" or std::endl ends the line.'],
      pairs: [['std::cout', 'standard output'], ['<<', 'sends a value to a stream'], ['#include', 'pulls in a header'], ['main', 'where the program starts'], ['std::endl', 'ends the line']],
      sn: [
        { s: 'Print the text Hello', c: 'std::cout << "Hello";', o: 'Hello', w: ['"Hello"', 'cout', 'Hello;'] },
        { s: 'Print the sum of 2 and 5', c: 'std::cout << 2 + 5;', o: '7', w: ['25', '2 + 5', '10'] },
        { c: 'std::cout << "a" << "b" << 1;', o: 'ab1', w: ['a b 1', 'a', 'ab'] },
        { c: 'std::cout << 9 / 2;', o: '4', w: ['4.5', '5', '1'], y: 'int divided by int gives an int.' },
        { c: 'std::cout << 9 % 2;', o: '1', w: ['4', '4.5', '0'] },
        { c: 'std::cout << "x\\n" << "y";', o: 'x then y on a new line', w: ['xy on one line', 'x\\ny', 'y'] }
      ],
      bl: [
        { c: 'std::___ << "Hi";', a: 'cout', w: ['print', 'out', 'console'] },
        { c: '#include <___>', a: 'iostream', w: ['stdio', 'output', 'console'] },
        { c: 'std::cout ___ "Hi";', a: '<<', w: ['>>', '<-', '+'] }
      ],
      q: [
        { q: 'What does main return to signal success?', a: '0', w: ['1', 'true', 'void'] },
        { q: 'What does std:: mean?', a: 'The name is in the standard library namespace', w: ['The value is static', 'The value is a string', 'The code is a comment'] },
        { q: 'What must happen before a C++ program can run?', a: 'It must be compiled', w: ['It must be interpreted', 'It must be uploaded', 'Nothing'] }
      ],
      tf: [['C++ statements end with a semicolon.', true], ['>> is used to send output to cout.', false, '<< sends output; >> reads input with cin.'], ['C++ is case sensitive.', true]],
      bug: [{ l: ['#include <iostream>', 'int main() {', '  std::cout << "Hi"', '  return 0;', '}'], b: 2, y: 'The statement is missing its semicolon.' }]
    },
    {
      t: 'Variables and types', d: 'Typed values, auto, and const.',
      tip: ['Declare a variable with its type.', '> int age = 36;\n> double price = 9.99;\n> bool ready = true;\n> char grade = \'A\';\n> std::string name = "Ada";', 'std::string needs #include <string>.', 'auto lets the compiler work out the type. const makes a value read-only.', '> auto score = 0;        // int\n> const double pi = 3.14159;'],
      pairs: [['int', 'whole number'], ['double', 'decimal number'], ['bool', 'true or false'], ['std::string', 'text'], ['auto', 'compiler infers the type']],
      sn: [
        { s: 'Declare an int named age with the value 30', c: 'int age = 30;' },
        { s: 'Declare a constant double pi', c: 'const double pi = 3.14;' },
        { c: 'int x = 5;\nx *= 3;\nstd::cout << x;', o: '15', w: ['53', '8', '5'] },
        { c: 'double d = 7 / 2.0;\nstd::cout << d;', o: '3.5', w: ['3', '4', '3.0'] },
        { c: 'std::string s = "code";\nstd::cout << s.size();', o: '4', w: ['3', '5', 'code'] },
        { c: 'bool b = 3 > 2;\nstd::cout << b;', o: '1', w: ['true', '0', 'yes'], y: 'cout prints a bool as 1 or 0 by default.' },
        { c: 'int n = 9.8;\nstd::cout << n;', o: '9', w: ['10', '9.8', 'Error'] }
      ],
      bl: [
        { c: '___ price = 4.5;', a: 'double', w: ['int', 'decimal', 'number'] },
        { c: 'std::___ name = "Ada";', a: 'string', w: ['text', 'str', 'String'] },
        { c: '___ int max = 10;', a: 'const', w: ['final', 'let', 'readonly'], s: 'Make it read-only' }
      ],
      q: [
        { q: 'What is the value of an uninitialised local int?', a: 'Indeterminate (garbage)', w: ['Always 0', 'Always null', 'A compile error always'] },
        { q: 'Which quotes does a char use?', a: 'Single quotes', w: ['Double quotes', 'Backticks', 'Angle brackets'] },
        { q: 'What does auto do?', a: 'Deduces the type from the initialiser', w: ['Makes the variable global', 'Frees memory automatically', 'Makes it dynamic'] }
      ],
      tf: [['A const variable can be reassigned.', false], ['std::string is part of the standard library.', true], ['int can store fractions.', false]],
      bug: [{ l: ['int count = 3;', 'const int max = 10;', 'max = 20;'], b: 2, y: 'A const variable cannot be changed.' }]
    },
    {
      t: 'Conditions and loops', d: 'Branch and repeat.',
      tip: ['if, else, for and while look like most C-family languages.', '> if (x > 0) {\n>   std::cout << "positive";\n> } else {\n>   std::cout << "not positive";\n> }', '> for (int i = 0; i < 3; i++) {\n>   std::cout << i;\n> }', 'In a condition, 0 counts as false and any other number as true.', 'The range-based for loop visits every element of a container.', '> for (int n : nums) { }'],
      pairs: [['==', 'equal'], ['&&', 'and'], ['||', 'or'], ['i++', 'add 1 to i'], ['for (x : xs)', 'loop over each element']],
      sn: [
        { c: 'int x = 4;\nif (x % 2 == 0) std::cout << "even";\nelse std::cout << "odd";', o: 'even', w: ['odd', '1', '0'] },
        { c: 'for (int i = 0; i < 3; i++) std::cout << i;', o: '012', w: ['123', '0123', '3'] },
        { c: 'int n = 16;\nwhile (n > 1) n /= 2;\nstd::cout << n;', o: '1', w: ['0', '2', '16'] },
        { c: 'int s = 0;\nfor (int i = 1; i <= 4; i++) s += i;\nstd::cout << s;', o: '10', w: ['4', '1234', '6'] },
        { s: 'Write a for loop header counting i from 0 up to 9', c: 'for (int i = 0; i < 10; i++) {' },
        { c: 'int x = 0;\nif (x) std::cout << "yes";\nelse std::cout << "no";', o: 'no', w: ['yes', '0', 'Error'] }
      ],
      bl: [
        { c: 'if (a ___ b) { same(); }', a: '==', w: ['=', '===', 'eq'] },
        { c: 'for (int i = 0; i < 5; i___) { }', a: '++', w: ['+', '+1', '--'] },
        { c: '___ (tries < 3) { tries++; }', a: 'while', w: ['loop', 'repeat', 'until'] }
      ],
      q: [
        { q: 'What does if (x = 5) do?', a: 'Assigns 5 to x, then treats it as true', w: ['Compares x to 5', 'Fails to compile', 'Does nothing'] },
        { q: 'What does break do inside a loop?', a: 'Exits the loop', w: ['Skips one round', 'Exits the program', 'Restarts the loop'] },
        { q: 'How many times does for (int i = 0; i < 4; i++) run?', a: '4', w: ['3', '5', '0'] }
      ],
      tf: [['Any non-zero number is treated as true.', true], ['A do...while loop runs at least once.', true], ['else must always follow every if.', false]],
      bug: [{ l: ['int i = 0;', 'while (i < 3) {', '  std::cout << i;', '}'], b: 2, y: 'i never changes, so this loops forever.' }]
    },
    {
      t: 'Functions and references', d: 'Pass values, or pass the real thing.',
      tip: ['A function declares its return type, name and parameters.', '> int add(int a, int b) {\n>   return a + b;\n> }', 'By default arguments are copied. A reference parameter, marked with &, is another name for the caller\'s variable.', '> void addOne(int& n) { n++; }', 'Use const& to pass large objects without copying and without allowing changes.', '> void show(const std::string& s);'],
      pairs: [['void', 'returns nothing'], ['int&', 'reference to an int'], ['const&', 'read-only, no copy'], ['return', 'sends a value back'], ['pass by value', 'the function gets a copy']],
      sn: [
        { c: 'int sq(int n) { return n * n; }\n// in main:\nstd::cout << sq(6);', o: '36', w: ['12', '66', '6'] },
        { c: 'void inc(int n) { n++; }\n// in main:\nint a = 5;\ninc(a);\nstd::cout << a;', o: '5', w: ['6', '0', 'Error'], y: 'n is a copy, so a is unchanged.' },
        { c: 'void inc(int& n) { n++; }\n// in main:\nint a = 5;\ninc(a);\nstd::cout << a;', o: '6', w: ['5', '0', 'Error'], y: 'n refers to a itself.' },
        { c: 'int a = 1;\nint& r = a;\nr = 9;\nstd::cout << a;', o: '9', w: ['1', '0', '19'] },
        { s: 'Declare a function add taking two ints', c: 'int add(int a, int b) {' },
        { s: 'Declare a function that takes an int by reference', c: 'void reset(int& n) {' }
      ],
      bl: [
        { c: '___ greet() {\n  std::cout << "Hi";\n}', a: 'void', w: ['null', 'none', 'func'] },
        { c: 'void swapInts(int___ a, int___ b) { }', a: '&', w: ['*', '@', '#'], s: 'Take both by reference' },
        { c: 'int twice(int n) {\n  ___ n * 2;\n}', a: 'return', w: ['give', 'yield', 'out'] }
      ],
      q: [
        { q: 'What does passing by value mean?', a: 'The function receives a copy', w: ['The function receives the original', 'The value becomes const', 'The value is deleted afterwards'] },
        { q: 'Why pass a std::string as const std::string&?', a: 'To avoid copying it', w: ['To make it shorter', 'To allow changing it', 'It is required'] },
        { q: 'Must a function be declared before it is called?', a: 'Yes', w: ['No', 'Only in headers', 'Only for void functions'] }
      ],
      tf: [['A reference must be initialised when it is declared.', true], ['Changing a reference parameter changes the caller\'s variable.', true], ['A void function must return a value.', false]],
      bug: [{ l: ['int half(int n) {', '  n / 2;', '}'], b: 1, y: 'The result is never returned.' }]
    },
    {
      t: 'Vectors and strings', d: 'The standard containers you use every day.',
      tip: ['std::vector is a resizable array. Include <vector> to use it.', '> std::vector<int> nums = {1, 2, 3};\n> nums.push_back(4);\n> std::cout << nums.size();', 'Index with [] starting at 0. A range-based for loop reads every element.', '> for (int n : nums) std::cout << n;', 'std::string works a lot like a vector of characters: it has size(), [], and + to join.'],
      pairs: [['std::vector<int>', 'resizable array of ints'], ['push_back()', 'add to the end'], ['size()', 'number of elements'], ['v[0]', 'the first element'], ['s + t', 'joins two strings']],
      sn: [
        { c: 'std::vector<int> v = {5, 6, 7};\nstd::cout << v[1];', o: '6', w: ['5', '7', '1'] },
        { c: 'std::vector<int> v = {1, 2};\nv.push_back(3);\nstd::cout << v.size();', o: '3', w: ['2', '6', '123'] },
        { c: 'std::vector<int> v = {2, 4};\nint t = 0;\nfor (int n : v) t += n;\nstd::cout << t;', o: '6', w: ['24', '2', '8'] },
        { c: 'std::string a = "ab";\nstd::string b = a + "c";\nstd::cout << b;', o: 'abc', w: ['ab', 'ab c', 'c'] },
        { s: 'Add 9 to the end of the vector v', c: 'v.push_back(9);' },
        { s: 'Declare a vector of ints named nums', c: 'std::vector<int> nums;' },
        { c: 'std::string s = "hello";\nstd::cout << s[0];', o: 'h', w: ['hello', 'e', '0'] }
      ],
      bl: [
        { c: 'std::vector<___> names = {"Ada"};', a: 'std::string', w: ['int', 'char', 'text'] },
        { c: 'nums.___(7);', a: 'push_back', w: ['append', 'add', 'push'] },
        { c: 'for (int n ___ nums) { }', a: ':', w: ['in', 'of', '->'] }
      ],
      q: [
        { q: 'What happens with v[10] on a vector of size 3?', a: 'Undefined behaviour', w: ['It returns 0', 'The vector grows', 'A compile error'] },
        { q: 'Which header provides std::vector?', a: '<vector>', w: ['<array>', '<list>', '<iostream>'] },
        { q: 'What does v.empty() tell you?', a: 'Whether the vector has no elements', w: ['It clears the vector', 'The capacity', 'Whether it is const'] }
      ],
      tf: [['A vector can grow after it is created.', true], ['Vector indexes start at 1.', false], ['Strings can be joined with +.', true]],
      bug: [{ l: ['std::vector<int> v = {1, 2, 3};', 'v.append(4);', 'std::cout << v.size();'], b: 1, y: 'Vectors use push_back(), not append().' }]
    },
    {
      t: 'Pointers and classes', d: 'Addresses, objects, and ownership.',
      tip: ['A pointer stores a memory address. & takes an address; * follows a pointer to the value.', '> int x = 5;\n> int* p = &x;\n> *p = 9;      // x is now 9', 'nullptr means "points at nothing".', 'A class groups data and functions. Members are private unless listed under public:.', '> class Dog {\n> public:\n>   std::string name;\n>   void bark() { std::cout << name << " says woof"; }\n> };', 'Prefer smart pointers such as std::unique_ptr over raw new and delete.'],
      pairs: [['&x', 'the address of x'], ['*p', 'the value p points at'], ['nullptr', 'a pointer to nothing'], ['public:', 'members visible to everyone'], ['p->name', 'member access through a pointer']],
      sn: [
        { c: 'int x = 5;\nint* p = &x;\n*p = 8;\nstd::cout << x;', o: '8', w: ['5', '0', 'An address'] },
        { c: 'int a = 3;\nint* p = &a;\nstd::cout << *p + 1;', o: '4', w: ['3', '31', 'An address'] },
        { c: 'struct P { int x = 2; };\n// in main:\nP p;\nP* q = &p;\nstd::cout << q->x;', o: '2', w: ['0', 'x', 'Error'] },
        { c: 'class C {\npublic:\n  int n = 1;\n  void inc() { n++; }\n};\n// in main:\nC c;\nc.inc();\nstd::cout << c.n;', o: '2', w: ['1', '0', '3'] },
        { s: 'Make p point at x', c: 'int* p = &x;' },
        { s: 'Set the value p points at to 0', c: '*p = 0;' }
      ],
      bl: [
        { c: 'int* p = ___x;', a: '&', w: ['*', '@', '#'], s: 'Take the address of x' },
        { c: 'class Dog {\n___:\n  void bark();\n};', a: 'public', w: ['open', 'export', 'visible'] },
        { c: 'int* p = ___;   // points at nothing', a: 'nullptr', w: ['null', 'None', '0x'] }
      ],
      q: [
        { q: 'What does dereferencing a pointer mean?', a: 'Accessing the value it points to', w: ['Deleting it', 'Copying it', 'Setting it to null'] },
        { q: 'What is the default access in a class?', a: 'private', w: ['public', 'protected', 'global'] },
        { q: 'What does delete do?', a: 'Frees memory allocated with new', w: ['Removes a variable name', 'Deletes a file', 'Clears a vector'] }
      ],
      tf: [['Dereferencing nullptr is safe.', false], ['A struct\'s members are public by default.', true], ['A class definition ends with a semicolon.', true]],
      bug: [{ l: ['class Cat {', '  int lives = 9;', '};', '// in main:', 'Cat c;', 'std::cout << c.lives;'], b: 5, y: 'lives is private by default, so main cannot access it.' }]
    }
  ]
});

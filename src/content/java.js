'use strict';
K.course({
  id: 'java', name: 'Java', badge: 'Jv', color: '#e76f00', cm: 'slash',
  blurb: 'The workhorse of big business, Android, and backends.',
  units: [
    {
      t: 'Hello, Java', d: 'Classes, main, and printing.',
      tip: ['Every Java program lives inside a class, and starts running at the main method.', '> public class Main {\n>   public static void main(String[] args) {\n>     System.out.println("Hello, world!");\n>   }\n> }', 'System.out.println prints a line. Statements end with a semicolon, and blocks use curly braces.', 'Java is compiled: javac turns your .java file into bytecode that the Java Virtual Machine runs.'],
      pairs: [['System.out.println()', 'prints a line'], ['main', 'where the program starts'], ['class', 'a container for code'], [';', 'ends a statement'], ['JVM', 'runs Java bytecode']],
      sn: [
        { s: 'Print the text Hello', c: 'System.out.println("Hello");', o: 'Hello', w: ['"Hello"', 'println', 'Hello;'] },
        { s: 'Print the sum of 6 and 2', c: 'System.out.println(6 + 2);', o: '8', w: ['62', '6 + 2', '12'] },
        { c: 'System.out.println("6" + 2);', o: '62', w: ['8', 'Error', '6 2'], y: 'String + number joins them as text.' },
        { c: 'System.out.println(7 / 2);', o: '3', w: ['3.5', '4', '1'], y: 'Dividing two ints gives an int.' },
        { c: 'System.out.print("a");\nSystem.out.print("b");', o: 'ab', w: ['a b', 'a\nb', 'b'] },
        { c: 'System.out.println(7 % 4);', o: '3', w: ['1', '1.75', '28'] }
      ],
      bl: [
        { c: 'System.out.___("Hi");', a: 'println', w: ['log', 'echo', 'write'] },
        { c: 'public static ___ main(String[] args) { }', a: 'void', w: ['int', 'null', 'def'] },
        { c: 'public ___ Main { }', a: 'class', w: ['program', 'module', 'object'] }
      ],
      q: [
        { q: 'Where does a Java program start running?', a: 'The main method', w: ['The first line of the file', 'The constructor', 'The start() function'] },
        { q: 'What does javac do?', a: 'Compiles source code to bytecode', w: ['Runs the program', 'Formats the code', 'Downloads libraries'] },
        { q: 'How does a single-line comment start?', a: '//', w: ['#', '--', "'"] }
      ],
      tf: [['Java statements end with a semicolon.', true], ['Java code can exist outside of any class.', false], ['Java is case sensitive.', true]],
      bug: [{ l: ['public class Main {', '  public static void main(String[] args) {', '    System.out.println("Hi")', '  }', '}'], b: 2, y: 'The statement is missing its semicolon.' }]
    },
    {
      t: 'Variables and types', d: 'Java wants to know every type up front.',
      tip: ['Declare a variable with its type first.', '> int age = 36;\n> double price = 9.99;\n> boolean ready = true;\n> String name = "Ada";', 'int, double, boolean and char are primitive types. String is a class, hence the capital S.', 'final makes a variable constant. var lets the compiler infer the type of a local variable.'],
      pairs: [['int', 'whole number'], ['double', 'decimal number'], ['boolean', 'true or false'], ['String', 'text'], ['final', 'cannot be reassigned']],
      sn: [
        { s: 'Declare an int named age with the value 30', c: 'int age = 30;' },
        { s: 'Declare a String name holding "Ada"', c: 'String name = "Ada";' },
        { c: 'int x = 5;\nx = x * 2;\nSystem.out.println(x);', o: '10', w: ['52', '5', '7'] },
        { c: 'double d = 7 / 2.0;\nSystem.out.println(d);', o: '3.5', w: ['3', '3.0', '4'] },
        { c: 'String s = "Kodo";\nSystem.out.println(s.length());', o: '4', w: ['3', '5', 'Kodo'] },
        { c: 'char c = \'A\';\nc++;\nSystem.out.println(c);', o: 'B', w: ['A', '66', 'A1'] },
        { c: 'int n = (int) 9.8;\nSystem.out.println(n);', o: '9', w: ['10', '9.8', 'Error'], y: 'Casting to int drops the decimals.' }
      ],
      bl: [
        { c: '___ price = 4.5;', a: 'double', w: ['int', 'decimal', 'number'] },
        { c: '___ ready = false;', a: 'boolean', w: ['bool', 'Boolean()', 'bit'] },
        { c: '___ int MAX = 10;', a: 'final', w: ['const', 'static const', 'readonly'], s: 'Make it a constant' }
      ],
      q: [
        { q: 'Which type holds text?', a: 'String', w: ['char', 'text', 'string'] },
        { q: 'What is true of int x; declared inside a method?', a: 'It must be assigned before use', w: ['It is null', 'It is random', 'It is "0"'] },
        { q: 'Which quotes does a char use?', a: 'Single quotes', w: ['Double quotes', 'Backticks', 'No quotes'] }
      ],
      tf: [['int can store 3.7 exactly.', false], ['String starts with a capital letter because it is a class.', true], ['A final variable can be changed later.', false]],
      bug: [{ l: ['int count = 3;', 'String label = "Items";', 'int total = "5";'], b: 2, y: 'A String cannot be stored in an int.' }]
    },
    {
      t: 'Conditions', d: 'if, else, and comparing correctly.',
      tip: ['Conditions go in brackets and must be boolean.', '> if (age >= 18) {\n>   System.out.println("adult");\n> } else {\n>   System.out.println("minor");\n> }', 'Compare primitives with ==. Compare strings with .equals(), because == checks whether they are the same object.', '> if (name.equals("Ada")) { }', 'Logical operators: && (and), || (or), ! (not).'],
      pairs: [['==', 'equal (for primitives)'], ['.equals()', 'compares string contents'], ['&&', 'and'], ['||', 'or'], ['else if', 'check another condition']],
      sn: [
        { c: 'int x = 4;\nif (x % 2 == 0) {\n  System.out.println("even");\n} else {\n  System.out.println("odd");\n}', o: 'even', w: ['odd', 'true', '0'] },
        { c: 'String a = "hi";\nSystem.out.println(a.equals("hi"));', o: 'true', w: ['false', 'hi', '1'] },
        { c: 'System.out.println(5 > 3 && 1 > 2);', o: 'false', w: ['true', '5', 'Error'] },
        { c: 'int n = 7;\nSystem.out.println(n > 5 ? "big" : "small");', o: 'big', w: ['small', 'true', '7'] },
        { s: 'Start an if that checks score is at least 50', c: 'if (score >= 50) {' },
        { c: 'System.out.println(!(3 == 3));', o: 'false', w: ['true', '3', '!true'] }
      ],
      bl: [
        { c: 'if (name.___("Ada")) {\n  greet();\n}', a: 'equals', w: ['is', 'same', 'compare'] },
        { c: 'if (x > 0) {\n  up();\n} ___ {\n  down();\n}', a: 'else', w: ['otherwise', 'elif', 'then'] },
        { c: 'if (isOpen ___ hasKey) {\n  enter();\n}', a: '&&', w: ['and', '&&&', '+'], s: 'Both must be true' }
      ],
      q: [
        { q: 'Why should you not compare strings with ==?', a: 'It checks if they are the same object, not the same text', w: ['It is slower', 'It does not compile', 'It ignores case'] },
        { q: 'What type must an if condition be?', a: 'boolean', w: ['int', 'String', 'Any type'] },
        { q: 'What does || mean?', a: 'Logical OR', w: ['Logical AND', 'Absolute value', 'Bitwise shift'] }
      ],
      tf: [['if (1) { } compiles in Java.', false, 'Unlike C, the condition must be a boolean.'], ['else if lets you test several conditions in order.', true], ['!true is false.', true]],
      bug: [{ l: ['int age = 20;', 'if (age = 18) {', '  System.out.println("eighteen");', '}'], b: 1, y: '= assigns. Use == to compare.' }]
    },
    {
      t: 'Loops', d: 'for, while, and for-each.',
      tip: ['The for loop has a start, a condition, and a step.', '> for (int i = 0; i < 3; i++) {\n>   System.out.println(i);\n> }', 'The enhanced for loop walks through every item of an array or collection.', '> for (String name : names) {\n>   System.out.println(name);\n> }', 'while repeats as long as its condition is true. break exits; continue skips to the next round.'],
      pairs: [['i++', 'add 1 to i'], ['for (x : xs)', 'loop over each item'], ['while', 'repeat while true'], ['break', 'exit the loop'], ['continue', 'skip this round']],
      sn: [
        { c: 'int sum = 0;\nfor (int i = 1; i <= 3; i++) {\n  sum += i;\n}\nSystem.out.println(sum);', o: '6', w: ['3', '123', '4'] },
        { c: 'int n = 10;\nwhile (n > 6) {\n  n -= 2;\n}\nSystem.out.println(n);', o: '6', w: ['10', '8', '4'] },
        { c: 'int[] xs = {2, 4, 6};\nint t = 0;\nfor (int x : xs) {\n  t += x;\n}\nSystem.out.println(t);', o: '12', w: ['246', '6', '3'] },
        { s: 'Write a for loop header counting i from 0 up to 9', c: 'for (int i = 0; i < 10; i++) {' },
        { s: 'Loop over every String in names', c: 'for (String name : names) {' },
        { c: 'for (int i = 0; i < 5; i++) {\n  if (i == 2) continue;\n  System.out.print(i);\n}', o: '0134', w: ['01234', '01', '234'] }
      ],
      bl: [
        { c: 'for (int i = 0; i < 5; i___) { }', a: '++', w: ['+', '+1', '**'] },
        { c: 'for (int n ___ numbers) { }', a: ':', w: ['in', 'of', '->'] },
        { c: '___ (tries < 3) {\n  tries++;\n}', a: 'while', w: ['loop', 'repeat', 'until'] }
      ],
      q: [
        { q: 'How many times does for (int i = 0; i < 4; i++) run?', a: '4', w: ['3', '5', '0'] },
        { q: 'Which loop always runs its body at least once?', a: 'do...while', w: ['while', 'for', 'for-each'] },
        { q: 'What does break do?', a: 'Exits the loop immediately', w: ['Skips one round', 'Pauses the program', 'Restarts the loop'] }
      ],
      tf: [['The variable i in for (int i = 0; ...) exists after the loop.', false], ['A for-each loop works on arrays.', true], ['while (true) loops until something breaks out.', true]],
      bug: [{ l: ['int i = 0;', 'while (i < 3) {', '  System.out.println(i);', '}'], b: 2, y: 'i never increases, so the loop never ends.' }]
    },
    {
      t: 'Methods and arrays', d: 'Reusable code and fixed-size collections.',
      tip: ['A method declares its return type, its name, and its parameters.', '> static int add(int a, int b) {\n>   return a + b;\n> }', 'void means the method returns nothing.', 'An array holds a fixed number of values of one type. Indexes start at 0.', '> int[] nums = {10, 20, 30};\n> System.out.println(nums[0]);\n> System.out.println(nums.length);'],
      pairs: [['void', 'returns nothing'], ['return', 'sends a value back'], ['int[]', 'an array of ints'], ['.length', 'size of an array'], ['static', 'belongs to the class itself']],
      sn: [
        { c: 'static int twice(int n) {\n  return n * 2;\n}\n// in main:\nSystem.out.println(twice(6));', o: '12', w: ['62', '6', '8'] },
        { c: 'int[] a = {5, 6, 7};\nSystem.out.println(a[1]);', o: '6', w: ['5', '7', '[6]'] },
        { c: 'int[] a = new int[4];\nSystem.out.println(a.length);', o: '4', w: ['0', '3', '5'] },
        { c: 'int[] a = new int[3];\nSystem.out.println(a[0]);', o: '0', w: ['null', '3', 'Error'], y: 'New int arrays are filled with zeros.' },
        { s: 'Declare an int array nums holding 1, 2, 3', c: 'int[] nums = {1, 2, 3};' },
        { s: 'Declare a static method add that takes two ints', c: 'static int add(int a, int b) {' }
      ],
      bl: [
        { c: 'static ___ greet() {\n  System.out.println("Hi");\n}', a: 'void', w: ['null', 'none', 'int'] },
        { c: 'static int sq(int n) {\n  ___ n * n;\n}', a: 'return', w: ['give', 'print', 'yield'] },
        { c: 'int last = nums[nums.___ - 1];', a: 'length', w: ['size', 'count', 'len'] }
      ],
      q: [
        { q: 'What happens when you access nums[5] in an array of length 3?', a: 'ArrayIndexOutOfBoundsException', w: ['It returns 0', 'It returns null', 'The array grows'] },
        { q: 'What must a non-void method do?', a: 'Return a value of its declared type', w: ['Print something', 'Take a parameter', 'Be static'] },
        { q: 'Can an array change size after creation?', a: 'No', w: ['Yes, with add()', 'Yes, automatically', 'Only if it is final'] }
      ],
      tf: [['Array indexes start at 0.', true], ['A method can have several parameters.', true], ['length is called with brackets on arrays: nums.length().', false, 'For arrays it is a field: nums.length.']],
      bug: [{ l: ['static int half(int n) {', '  n / 2;', '}'], b: 1, y: 'The method must return the value.' }]
    },
    {
      t: 'Classes and objects', d: 'Fields, constructors, and methods.',
      tip: ['A class is a blueprint. An object is one thing built from it with new.', '> class Dog {\n>   String name;\n>   Dog(String name) { this.name = name; }\n>   void bark() { System.out.println(name + " says woof"); }\n> }\n> Dog d = new Dog("Rex");\n> d.bark();', 'The constructor has the same name as the class and runs when the object is created. this refers to the current object.', 'private hides a field from other classes; public exposes it.'],
      pairs: [['new', 'creates an object'], ['constructor', 'sets up a new object'], ['this', 'the current object'], ['private', 'hidden from other classes'], ['extends', 'inherits from a class']],
      sn: [
        { c: 'class Box {\n  int w = 3;\n}\n// in main:\nBox b = new Box();\nSystem.out.println(b.w);', o: '3', w: ['0', 'w', 'Box'] },
        { c: 'class P {\n  int x;\n  P(int x) { this.x = x; }\n}\n// in main:\nSystem.out.println(new P(7).x);', o: '7', w: ['0', 'x', 'null'] },
        { c: 'class C {\n  int n = 1;\n  void inc() { n++; }\n}\n// in main:\nC c = new C();\nc.inc();\nc.inc();\nSystem.out.println(c.n);', o: '3', w: ['1', '2', '0'] },
        { c: 'class A { String hi() { return "A"; } }\nclass B extends A { String hi() { return "B"; } }\n// in main:\nA a = new B();\nSystem.out.println(a.hi());', o: 'B', w: ['A', 'AB', 'Error'], y: 'The object is a B, so B\'s version runs.' },
        { s: 'Create a new Dog and store it in d', c: 'Dog d = new Dog();' },
        { s: 'Call the bark method on d', c: 'd.bark();' }
      ],
      bl: [
        { c: 'Dog d = ___ Dog("Rex");', a: 'new', w: ['make', 'create', 'init'] },
        { c: 'Dog(String name) {\n  ___.name = name;\n}', a: 'this', w: ['self', 'me', 'Dog'] },
        { c: 'class Puppy ___ Dog { }', a: 'extends', w: ['inherits', 'implements', ':'] }
      ],
      q: [
        { q: 'What is an object?', a: 'An instance of a class', w: ['A kind of loop', 'A primitive type', 'A file on disk'] },
        { q: 'When does a constructor run?', a: 'When an object is created with new', w: ['When the program ends', 'Every time a method is called', 'When the class is compiled'] },
        { q: 'Who can read a private field?', a: 'Only code inside the same class', w: ['Any class', 'Only subclasses', 'Only main'] }
      ],
      tf: [['A class can have more than one constructor.', true], ['A constructor has a return type.', false], ['Two objects of the same class share the same field values.', false, 'Each object has its own fields, unless they are static.']],
      bug: [{ l: ['class Cat {', '  String name;', '  void Cat(String n) { name = n; }', '}'], b: 2, y: 'A constructor has no return type. With void this is just a method.' }]
    }
  ]
});

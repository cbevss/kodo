'use strict';
K.course({
  id: 'csharp', name: 'C#', badge: 'C#', color: '#68217a', cm: 'slash',
  blurb: 'Microsoft\'s all-rounder: games in Unity, apps, and services.',
  units: [
    {
      t: 'Hello, C#', d: 'Console output and the shape of a program.',
      tip: ['Console.WriteLine prints a line of text.', '> Console.WriteLine("Hello, world!");', 'Modern C# lets you write statements at the top of Program.cs without a Main method. The compiler wraps them for you.', 'Statements end with a semicolon. Comments start with //.'],
      pairs: [['Console.WriteLine()', 'prints a line'], ['Console.Write()', 'prints without a new line'], ['//', 'starts a comment'], [';', 'ends a statement'], ['using System;', 'imports a namespace']],
      sn: [
        { s: 'Print the text Hello', c: 'Console.WriteLine("Hello");', o: 'Hello', w: ['"Hello"', 'WriteLine', 'hello'] },
        { s: 'Print the sum of 3 and 4', c: 'Console.WriteLine(3 + 4);', o: '7', w: ['34', '3 + 4', '12'] },
        { c: 'Console.WriteLine("3" + 4);', o: '34', w: ['7', 'Error', '3 4'] },
        { c: 'Console.WriteLine(9 / 2);', o: '4', w: ['4.5', '5', '1'], y: 'int divided by int gives an int.' },
        { c: 'Console.Write("x");\nConsole.Write("y");', o: 'xy', w: ['x y', 'x\ny', 'y'] },
        { c: 'Console.WriteLine(9 % 2);', o: '1', w: ['4', '4.5', '0'] }
      ],
      bl: [
        { c: 'Console.___("Hi");', a: 'WriteLine', w: ['Print', 'Log', 'Echo'] },
        { c: '___.WriteLine("Hi");', a: 'Console', w: ['System', 'Output', 'Screen'] },
        { c: '___ System;', a: 'using', w: ['import', 'include', 'require'] }
      ],
      q: [
        { q: 'Which method prints and then moves to a new line?', a: 'Console.WriteLine', w: ['Console.Write', 'Console.Read', 'Console.Print'] },
        { q: 'Which company created C#?', a: 'Microsoft', w: ['Apple', 'Sun', 'Google'] },
        { q: 'What runtime executes C# programs?', a: '.NET', w: ['The JVM', 'Node.js', 'CPython'] }
      ],
      tf: [['C# is case sensitive.', true], ['console.writeline("hi"); works exactly like Console.WriteLine.', false], ['C# statements end with a semicolon.', true]],
      bug: [{ l: ['// greet', 'Console.WriteLine("Hi");', 'Console.Writeline("Bye");'], b: 2, y: 'The method is WriteLine, with a capital L.' }]
    },
    {
      t: 'Variables and types', d: 'Typed values, var, and string interpolation.',
      tip: ['Put the type before the name.', '> int age = 36;\n> double price = 9.99;\n> bool ready = true;\n> string name = "Ada";', 'var asks the compiler to infer the type from the value.', '> var score = 0;   // int', 'String interpolation uses $ before the quote and {} around expressions.', '> Console.WriteLine($"{name} is {age}");'],
      pairs: [['int', 'whole number'], ['double', 'decimal number'], ['bool', 'true or false'], ['string', 'text'], ['var', 'let the compiler infer the type']],
      sn: [
        { s: 'Declare an int named age with the value 30', c: 'int age = 30;' },
        { s: 'Declare a string name holding "Ada"', c: 'string name = "Ada";' },
        { c: 'int x = 6;\nx += 4;\nConsole.WriteLine(x);', o: '10', w: ['64', '6', '4'] },
        { c: 'string n = "Kodo";\nConsole.WriteLine($"Hi {n}");', o: 'Hi Kodo', w: ['Hi {n}', 'Hi n', '$Hi Kodo'] },
        { c: 'var s = "code";\nConsole.WriteLine(s.Length);', o: '4', w: ['3', '5', 'code'] },
        { c: 'double d = 5 / 2.0;\nConsole.WriteLine(d);', o: '2.5', w: ['2', '3', '2.0'] },
        { c: 'int n = int.Parse("12") + 1;\nConsole.WriteLine(n);', o: '13', w: ['121', '12', 'Error'] }
      ],
      bl: [
        { c: '___ ready = true;', a: 'bool', w: ['boolean', 'bit', 'flag'] },
        { c: 'Console.WriteLine(___"Total: {total}");', a: '$', w: ['f', '@', '#'] },
        { c: '___ int Max = 10;', a: 'const', w: ['final', 'let', 'static var'], s: 'Make it a constant' }
      ],
      q: [
        { q: 'What does var do?', a: 'Infers the type at compile time', w: ['Makes the variable dynamic', 'Makes it nullable', 'Makes it global'] },
        { q: 'Which type would you use for money?', a: 'decimal', w: ['int', 'bool', 'char'] },
        { q: 'What does string? mean?', a: 'A string that may be null', w: ['An optional parameter', 'A character', 'An unknown type'] }
      ],
      tf: [['A var variable can change type later.', false], ['string interpolation needs a $ before the quote.', true], ['bool can hold the value 1.', false]],
      bug: [{ l: ['int count = 3;', 'string label = "Items";', 'int total = "5";'], b: 2, y: 'A string cannot be assigned to an int.' }]
    },
    {
      t: 'Conditions', d: 'if, else, switch, and logic.',
      tip: ['Conditions sit in brackets and must be bool.', '> if (age >= 18)\n> {\n>   Console.WriteLine("adult");\n> }\n> else\n> {\n>   Console.WriteLine("minor");\n> }', 'Unlike Java, == compares the contents of strings in C#.', 'A switch picks one branch from many.', '> switch (day)\n> {\n>   case 1: Console.WriteLine("Mon"); break;\n>   default: Console.WriteLine("?"); break;\n> }'],
      pairs: [['==', 'equal'], ['!=', 'not equal'], ['&&', 'and'], ['||', 'or'], ['switch', 'pick one of many cases']],
      sn: [
        { c: 'int x = 9;\nif (x > 5)\n  Console.WriteLine("big");\nelse\n  Console.WriteLine("small");', o: 'big', w: ['small', 'True', '9'] },
        { c: 'string a = "hi";\nConsole.WriteLine(a == "hi");', o: 'True', w: ['False', 'true', 'hi'], y: 'C# prints booleans with a capital letter.' },
        { c: 'Console.WriteLine(2 > 3 || 4 > 1);', o: 'True', w: ['False', '4', 'Error'] },
        { c: 'int n = 2;\nConsole.WriteLine(n % 2 == 0 ? "even" : "odd");', o: 'even', w: ['odd', 'True', '0'] },
        { s: 'Start an if that checks score is at least 50', c: 'if (score >= 50) {' },
        { c: 'int d = 3;\nswitch (d)\n{\n  case 1: Console.WriteLine("one"); break;\n  default: Console.WriteLine("other"); break;\n}', o: 'other', w: ['one', '3', 'one other'] }
      ],
      bl: [
        { c: 'if (a ___ b)\n{\n  Console.WriteLine("same");\n}', a: '==', w: ['=', '===', 'equals'] },
        { c: 'switch (level)\n{\n  ___ 1: Start(); break;\n}', a: 'case', w: ['when', 'if', 'on'] },
        { c: 'if (isOpen ___ hasKey) { Enter(); }', a: '&&', w: ['and', '&&&', '+'], s: 'Both must be true' }
      ],
      q: [
        { q: 'What does each switch case normally end with?', a: 'break;', w: ['end;', 'stop;', 'next;'] },
        { q: 'What does the default case do?', a: 'Runs when no other case matches', w: ['Runs first', 'Runs always', 'Resets the variable'] },
        { q: 'What type must an if condition be?', a: 'bool', w: ['int', 'string', 'Any'] }
      ],
      tf: [['if (1) { } compiles in C#.', false], ['== compares string contents in C#.', true], ['!true is false.', true]],
      bug: [{ l: ['int age = 20;', 'if (age = 18)', '{', '  Console.WriteLine("eighteen");', '}'], b: 1, y: '= assigns. Use == to compare.' }]
    },
    {
      t: 'Loops', d: 'for, while, and foreach.',
      tip: ['The for loop counts.', '> for (int i = 0; i < 3; i++)\n> {\n>   Console.WriteLine(i);\n> }', 'foreach visits every item in a collection.', '> foreach (var name in names)\n> {\n>   Console.WriteLine(name);\n> }', 'while repeats while its condition is true. break exits; continue skips ahead.'],
      pairs: [['foreach', 'loop over each item'], ['i++', 'add 1 to i'], ['while', 'repeat while true'], ['break', 'exit the loop'], ['continue', 'skip this round']],
      sn: [
        { c: 'int sum = 0;\nfor (int i = 1; i <= 4; i++)\n{\n  sum += i;\n}\nConsole.WriteLine(sum);', o: '10', w: ['4', '1234', '6'] },
        { c: 'int n = 1;\nwhile (n < 20)\n{\n  n *= 3;\n}\nConsole.WriteLine(n);', o: '27', w: ['9', '20', '81'] },
        { c: 'int t = 0;\nforeach (var v in new[] { 2, 3 })\n{\n  t += v;\n}\nConsole.WriteLine(t);', o: '5', w: ['23', '2', '6'] },
        { s: 'Write a for loop header counting i from 0 up to 9', c: 'for (int i = 0; i < 10; i++) {' },
        { s: 'Loop over every item in names', c: 'foreach (var name in names) {' },
        { c: 'for (int i = 0; i < 5; i++)\n{\n  if (i == 3) break;\n  Console.Write(i);\n}', o: '012', w: ['0123', '01234', '3'] }
      ],
      bl: [
        { c: '___ (var item in items) { }', a: 'foreach', w: ['for', 'each', 'loop'] },
        { c: 'foreach (var item ___ items) { }', a: 'in', w: ['of', ':', 'from'] },
        { c: 'for (int i = 0; i < 5; i___) { }', a: '++', w: ['+', '+1', '--'] }
      ],
      q: [
        { q: 'How many times does for (int i = 0; i < 4; i++) run?', a: '4', w: ['3', '5', '0'] },
        { q: 'Which loop always runs at least once?', a: 'do...while', w: ['while', 'for', 'foreach'] },
        { q: 'What does continue do?', a: 'Skips to the next iteration', w: ['Ends the loop', 'Ends the program', 'Does nothing'] }
      ],
      tf: [['foreach works on arrays and lists.', true], ['You can change the collection while a foreach is looping over it.', false, 'That throws an exception.'], ['while (true) needs a break to finish.', true]],
      bug: [{ l: ['int i = 0;', 'while (i < 3)', '{', '  Console.WriteLine(i);', '}'], b: 3, y: 'i never changes, so the loop never ends.' }]
    },
    {
      t: 'Methods and lists', d: 'Reusable code and growable collections.',
      tip: ['A method states its return type, name and parameters.', '> static int Add(int a, int b)\n> {\n>   return a + b;\n> }', 'By convention, C# method names start with a capital letter.', 'List<T> is a collection that grows as needed.', '> var nums = new List<int> { 1, 2 };\n> nums.Add(3);\n> Console.WriteLine(nums.Count);'],
      pairs: [['void', 'returns nothing'], ['List<int>', 'a growable list of ints'], ['.Add()', 'appends to a list'], ['.Count', 'items in a list'], ['.Length', 'items in an array']],
      sn: [
        { c: 'static int Twice(int n) => n * 2;\n// then:\nConsole.WriteLine(Twice(8));', o: '16', w: ['82', '8', '10'] },
        { c: 'var a = new List<int> { 4, 5 };\na.Add(6);\nConsole.WriteLine(a.Count);', o: '3', w: ['2', '6', '15'] },
        { c: 'int[] a = { 7, 8, 9 };\nConsole.WriteLine(a[0]);', o: '7', w: ['8', '9', '0'] },
        { c: 'var names = new List<string> { "b", "a" };\nnames.Sort();\nConsole.WriteLine(names[0]);', o: 'a', w: ['b', 'ab', '0'] },
        { s: 'Create an empty list of ints named nums', c: 'var nums = new List<int>();' },
        { s: 'Add 9 to the list nums', c: 'nums.Add(9);' }
      ],
      bl: [
        { c: 'static ___ Greet()\n{\n  Console.WriteLine("Hi");\n}', a: 'void', w: ['null', 'none', 'int'] },
        { c: 'var words = new List<___>();\nwords.Add("hi");', a: 'string', w: ['int', 'text', 'var'] },
        { c: 'int last = nums[nums.___ - 1];   // nums is a List<int>', a: 'Count', w: ['Length', 'Size', 'count()'] }
      ],
      q: [
        { q: 'What does => mean in static int Sq(int n) => n * n;?', a: 'The method returns that expression', w: ['Greater than or equal', 'A pointer', 'A lambda only'] },
        { q: 'How is a List different from an array?', a: 'A List can grow and shrink', w: ['A List is faster to index', 'A List can only hold strings', 'An array can grow'] },
        { q: 'What namespace holds List<T>?', a: 'System.Collections.Generic', w: ['System.Lists', 'System.Array', 'Microsoft.Lists'] }
      ],
      tf: [['Indexes start at 0 for both arrays and lists.', true], ['An array uses .Count.', false, 'Arrays use .Length.'], ['A void method can use return; with no value.', true]],
      bug: [{ l: ['var nums = new List<int>();', 'nums.Push(4);', 'Console.WriteLine(nums.Count);'], b: 1, y: 'Lists use Add(), not Push().' }]
    },
    {
      t: 'Classes and properties', d: 'Objects the C# way.',
      tip: ['A class bundles data and behaviour. Properties expose data with get and set.', '> class Dog\n> {\n>   public string Name { get; set; }\n>   public Dog(string name) { Name = name; }\n>   public void Bark() => Console.WriteLine($"{Name} says woof");\n> }\n> var d = new Dog("Rex");\n> d.Bark();', 'Members are private unless you say public.', 'A class inherits from another with a colon.', '> class Puppy : Dog { }'],
      pairs: [['{ get; set; }', 'an auto-property'], ['new', 'creates an object'], ['public', 'visible everywhere'], ['private', 'visible inside the class only'], ['class B : A', 'B inherits from A']],
      sn: [
        { c: 'class Box { public int W { get; set; } = 3; }\n// then:\nvar b = new Box();\nConsole.WriteLine(b.W);', o: '3', w: ['0', 'W', 'Box'] },
        { c: 'class P { public int X; public P(int x) { X = x; } }\n// then:\nConsole.WriteLine(new P(7).X);', o: '7', w: ['0', 'X', 'null'] },
        { c: 'class C { public int N = 1; public void Inc() { N++; } }\n// then:\nvar c = new C();\nc.Inc();\nConsole.WriteLine(c.N);', o: '2', w: ['1', '3', '0'] },
        { c: 'class A { public virtual string Hi() => "A"; }\nclass B : A { public override string Hi() => "B"; }\n// then:\nA a = new B();\nConsole.WriteLine(a.Hi());', o: 'B', w: ['A', 'AB', 'Error'] },
        { s: 'Declare a public string property called Name', c: 'public string Name { get; set; }' },
        { s: 'Create a new Dog and store it in d', c: 'var d = new Dog();' }
      ],
      bl: [
        { c: 'public int Age { ___; set; }', a: 'get', w: ['read', 'out', 'value'] },
        { c: 'class Puppy ___ Dog { }', a: ':', w: ['extends', 'inherits', '<-'] },
        { c: 'public ___ string Speak() => "Woof";   // replaces the base version', a: 'override', w: ['virtual', 'new method', 'replace'] }
      ],
      q: [
        { q: 'What is the default access level of a class member?', a: 'private', w: ['public', 'protected', 'internal'] },
        { q: 'What must a base method be for a subclass to override it?', a: 'virtual (or abstract)', w: ['static', 'private', 'const'] },
        { q: 'What is a property?', a: 'A member that reads or writes a value via get and set', w: ['A kind of loop', 'A static constant', 'A namespace'] }
      ],
      tf: [['A constructor has the same name as its class.', true], ['C# supports inheriting from several classes at once.', false, 'One base class, but many interfaces.'], ['{ get; } with no set makes a read-only property.', true]],
      bug: [{ l: ['class Cat', '{', '  string Name { get; set; }', '}', '// elsewhere: new Cat().Name = "Tom";'], b: 2, y: 'Name is private by default, so other code cannot set it. Mark it public.' }]
    }
  ]
});

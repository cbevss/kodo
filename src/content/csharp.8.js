'use strict';
K.section('csharp', {
  t: 'Quality', d: 'Read error messages, debug with a method, write tests, refactor safely and use the .NET build tools.',
  units: [
    { t: 'Reading error messages', d: 'Turn scary red text into a clear next step.', lessons: [
      { t: 'Compiler errors', s: [
        { k: 'The compiler talks to you', x: ['Before your program runs, the compiler checks it. If something is wrong it stops and prints an error with a file, a line, a column, a code and a message.', 'Here the error is on line 1, column 24, and the code CS1002 means a semicolon is missing.'], c: 'Console.WriteLine("hi")\nint x = 5;', o: 'Program.cs(1,24): error CS1002: ; expected' },
        { q: 'In Program.cs(1,24), what does 24 tell you?', a: 'The column on that line', w: ['The line number', 'The error code', 'How many errors there are'], y: 'The first number is the line and the second is the column.' },
        { q: 'What does error CS1002 mean?', a: 'A semicolon is missing', w: ['A name is unknown', 'A type is wrong', 'A method has no return'], y: 'CS1002 reads "; expected".' },
        { k: 'Unknown names', x: ['CS0103 means you used a name the compiler cannot find. Usually it is a typo, a wrong capital letter, or a variable made inside a block you have left.'], c: 'int total = 5;\nConsole.WriteLine(Total);', o: 'Program.cs(2,19): error CS0103: The name \'Total\' does not exist in the current context' },
        { bug: ['int score = 10;', 'score = score + 5;', 'Console.WriteLine(Score);'], a: 2, y: 'C# cares about capitals. The variable is score, not Score, so this is CS0103.' },
        { k: 'Wrong types', x: ['CS0029 means you tried to put a value of one type into a box of another, such as text into an int. Read it as: cannot turn this type into that type.'], c: 'int age = "12";', o: 'Program.cs(1,11): error CS0029: Cannot implicitly convert type \'string\' to \'int\'' },
        { q: 'Which fix makes int age = "12"; compile?', a: 'int age = 12;', w: ['int age = \'12\';', 'string age = 12;', 'int age == "12";'], y: 'Remove the quotes so the value is a number, not text.' },
        { match: [['CS1002', '; expected'], ['CS0103', 'name does not exist'], ['CS0029', 'cannot convert type']] },
        { tf: 'If there is a compiler error, the program does not run at all.', a: true, y: 'The build fails, so there is nothing to run yet.' },
        { bug: ['string name = "Ada";', 'int len = name;', 'Console.WriteLine(len);'], a: 1, y: 'A string cannot go into an int. You wanted name.Length.' },
        { type: 'error CS0103', p: 'Type the error code (with the word error) for an unknown name, like error CS1002' }
      ] },
      { t: 'More errors, and warnings', s: [
        { k: 'Not all code paths', x: ['CS0161 means a method promises to return a value, but some route through it ends without a return.', 'Here, when a is 0 or less, nothing is returned.'], c: 'int Half(int a) {\n    if (a > 0) { return a / 2; }\n}', o: 'error CS0161: \'Half(int)\': not all code paths return a value' },
        { q: 'Which change fixes the CS0161 error in Half?', a: 'Add return 0; after the if', w: ['Remove the if', 'Change int to string', 'Add a semicolon after the }'], y: 'Every route must end with a return when the method promises an int.' },
        { bug: ['string Grade(int n) {', '    if (n >= 50) { return "pass"; }', '    if (n < 50) { Console.WriteLine("fail"); }', '}'], a: 2, y: 'The second branch prints but never returns, so the method can end with no value. Return "fail" there.' },
        { k: 'Warnings are not errors', x: ['A warning still lets the program build and run, but it points at something that is probably a mistake.', 'CS0219 warns that a variable gets a value that is never used. CS0168 warns that one is declared and never used at all.'], c: 'int unused = 3;\nint z;', o: 'warning CS0219: The variable \'unused\' is assigned but its value is never used\nwarning CS0168: The variable \'z\' is declared but never used' },
        { tf: 'A program with warnings but no errors still runs.', a: true, y: 'Warnings do not stop the build, though you should read them.' },
        { q: 'What should you do about a warning?', a: 'Read it and fix the cause, since it usually hints at a real mistake', w: ['Nothing, warnings never matter', 'Delete the file', 'Restart the computer'], y: 'Warnings are cheap hints. Clearing them keeps new ones easy to spot.' },
        { k: 'Fix the first error first', x: ['One mistake can cause a pile of errors further down. A missing brace near the top may produce ten confusing errors.', 'Fix the first error in the list, build again, and see how many are left.'] },
        { q: 'You see 12 errors after a build. Where should you start?', a: 'The first error in the list', w: ['The last error', 'The one with the biggest code', 'Any error at random'], y: 'Later errors are often caused by the first one.' },
        { match: [['CS0161', 'not all code paths return a value'], ['CS0219', 'value never used'], ['warning', 'still builds'], ['error', 'build fails']] },
        { fill: 'int Half(int a) {\n    if (a > 0) { return a / 2; }\n    ___ 0;\n}', p: 'Make every path give back a value', a: 'return', w: ['break', 'int', 'print'], y: 'return 0; covers the case where a is not above 0.' },
        { build: 'if (a > 0) { return a / 2; }', p: 'Return half of a only when a is above 0' }
      ] },
      { t: 'Runtime exceptions', s: [
        { k: 'Errors while running', x: ['Some mistakes only show up when the program runs. Then an exception is thrown, and if nothing catches it the program stops with the type and message.'], c: 'int[] marks = new int[3];\nConsole.WriteLine(marks[3]);', o: 'Unhandled exception. System.IndexOutOfRangeException: Index was outside the bounds of the array.' },
        { q: 'An array has 3 items. What is the last valid index?', a: '2', w: ['3', '1', '0'], y: 'Indexes start at 0, so they are 0, 1 and 2.' },
        { out: 'var nums = new List<int>();\ntry {\n    Console.WriteLine(nums[0]);\n} catch (ArgumentOutOfRangeException) {\n    Console.WriteLine("empty");\n}', a: 'empty', w: ['0', 'Nothing', 'null'], y: 'A List throws ArgumentOutOfRangeException for a bad index, and the list is empty.' },
        { k: 'NullReferenceException', x: ['null means no object at all. Using a member such as .Length on null throws NullReferenceException with the message "Object reference not set to an instance of an object."', 'The fix is to find out why the value is null, not just to catch the exception.'], c: 'string? name = null;\ntry {\n    Console.WriteLine(name.Length);\n} catch (NullReferenceException e) {\n    Console.WriteLine(e.Message);\n}', o: 'Object reference not set to an instance of an object.' },
        { bug: ['string? city = null;', 'if (Console.ReadLine() == "y") { city = "Leeds"; }', 'Console.WriteLine(city.Length);'], a: 2, y: 'If the answer is not y, city is still null, and .Length throws NullReferenceException.' },
        { out: 'var ages = new Dictionary<string, int>();\nages["Ada"] = 9;\ntry {\n    Console.WriteLine(ages["Sam"]);\n} catch (KeyNotFoundException e) {\n    Console.WriteLine(e.Message);\n}', a: 'The given key \'Sam\' was not present in the dictionary.', w: ['0', 'Object reference not set to an instance of an object.', 'Index was outside the bounds of the array.'], y: 'Sam was never added, so the dictionary throws KeyNotFoundException.' },
        { match: [['IndexOutOfRangeException', 'array index too big or below 0'], ['NullReferenceException', 'using a member on null'], ['KeyNotFoundException', 'dictionary key missing'], ['DivideByZeroException', 'int divided by 0']] },
        { tf: 'A runtime exception can only happen if the code has a compiler warning.', a: false, y: 'Code can build with no warnings and still throw while running.' },
        { q: 'What is the best fix for a NullReferenceException?', a: 'Find why the value is null and deal with that case', w: ['Wrap everything in try and catch', 'Delete the line', 'Turn off warnings'], y: 'Catching hides the problem. Fix the cause.' },
        { build: 'Console.WriteLine(marks[marks.Length - 1]);', p: 'Print the last item of the array marks safely' }
      ] },
      { t: 'Reading a stack trace', s: [
        { k: 'The trail of calls', x: ['When an exception is not caught, .NET prints a stack trace: the chain of method calls that led there.', 'Read it from the top. The first line is the type and message. The first "at" line is where it was thrown.'], c: 'Unhandled exception. System.DivideByZeroException: Attempted to divide by zero.\n   at Shop.Split(Int32 total, Int32 people) in Program.cs:line 9\n   at Program.<Main>$(String[] args) in Program.cs:line 2' },
        { q: 'In that trace, which method threw the exception?', a: 'Shop.Split', w: ['Program.<Main>$', 'Console.WriteLine', 'DivideByZeroException'], y: 'The first "at" line is where it happened.' },
        { q: 'In that trace, which line of Program.cs called Split?', a: 'Line 2', w: ['Line 9', 'Line 1', 'Line 0'], y: 'The second "at" line is the caller, and it says line 2.' },
        { k: 'Your code and library code', x: ['Often the top lines are inside .NET itself, such as System.Int32.Parse. Skip down to the first line that names your own code. That is where to look.'], c: 'Unhandled exception. System.FormatException: The input string \'ten\' was not in a correct format.\n   at System.Number.ThrowFormatException(...)\n   at System.Int32.Parse(String s)\n   at Program.<Main>$(String[] args) in Program.cs:line 4' },
        { q: 'In that trace, where should you start looking?', a: 'Program.cs line 4', w: ['System.Number.ThrowFormatException', 'System.Int32.Parse', 'The bottom of .NET'], y: 'That is the first line in your own code. Parse was given the text "ten".' },
        { tf: 'The first "at" line in a stack trace is where the exception was thrown.', a: true, y: 'The lines below it are the callers, in order.' },
        { tf: 'A stack trace is read from the bottom up to find the thrower.', a: false, y: 'Start at the top: type, message, then where it was thrown.' },
        { match: [['first line', 'exception type and message'], ['first at line', 'where it was thrown'], ['lines below', 'the callers'], ['line 9', 'place in the file']] },
        { out: 'int Split(int total, int people) {\n    return total / people;\n}\ntry {\n    Console.WriteLine(Split(10, 0));\n} catch (DivideByZeroException e) {\n    Console.WriteLine(e.Message);\n}', a: 'Attempted to divide by zero.', w: ['0', 'Infinity', '10'], y: 'Dividing an int by 0 throws, and the catch prints the message.' },
        { type: 'at', p: 'Type the word each stack trace line after the message starts with' }
      ] }
    ] },
    { t: 'A debugging method', d: 'Find bugs on purpose, not by luck.', lessons: [
      { t: 'Four steps', s: [
        { k: 'Debugging is a method', x: ['Good programmers do not stare and hope. They follow steps: reproduce the bug, read what happened, make one guess about the cause, then test that guess.'] },
        { q: 'What is the first step when you get a bug report?', a: 'Make the bug happen again yourself', w: ['Change code at random', 'Rewrite the program', 'Ignore it until it happens twice'], y: 'If you cannot reproduce it, you cannot tell when it is fixed.' },
        { k: 'One guess at a time', x: ['Change one thing, run again, and look. If you change five things at once you will not know which one mattered.', 'When a guess is wrong, undo it before trying the next one.'] },
        { q: 'Why test only one guess at a time?', a: 'So you know which change made the difference', w: ['The compiler only allows one change', 'It is faster to type', 'Tests run only once'], y: 'Many changes at once hide the real cause.' },
        { tf: 'If a guess does not fix the bug, you should leave the change in just in case.', a: false, y: 'Undo it, or you pile up changes that may add new bugs.' },
        { out: 'int total = 0;\nfor (int i = 1; i < 4; i++) {\n    total += i;\n}\nConsole.WriteLine(total);', a: '6', w: ['10', '4', '3'], y: 'i is 1, 2, 3, so the total is 6. If you wanted 1 to 4, the bug is < instead of <=.' },
        { bug: ['int total = 0;', 'for (int i = 1; i < 5; i++) {', '    total = i;', '}', 'Console.WriteLine(total);   // want 10'], a: 2, y: 'total = i replaces the value each time. It should be total += i.' },
        { match: [['reproduce', 'make it happen again'], ['read', 'look at the message and output'], ['guess', 'one idea for the cause'], ['test', 'change one thing and run']] },
        { q: 'A bug only happens for Leo. What do you ask first?', a: 'Exactly what Leo typed or did', w: ['What computer Leo likes', 'Whether Leo can fix it', 'Nothing, guess instead'], y: 'The exact steps let you reproduce it.' },
        { build: 'for (int i = 1; i <= 4; i++)', p: 'Write a loop header where i goes from 1 to 4' }
      ] },
      { t: 'Tracing with WriteLine', s: [
        { k: 'Print to see inside', x: ['The simplest tool is printing values while the program runs. Each line shows what a variable held at that moment.', 'Put a short label on each print so you can tell them apart.'], c: 'int n = 3;\nfor (int i = 0; i < n; i++) {\n    Console.WriteLine($"i={i}");\n}', o: 'i=0\ni=1\ni=2' },
        { out: 'int x = 10;\nConsole.WriteLine($"start x={x}");\nx = x / 3;\nConsole.WriteLine($"end x={x}");', a: 'start x=10\nend x=3', w: ['start x=10\nend x=3.33', 'start x=10\nend x=4', 'end x=3'], y: 'Whole number division drops the remainder.' },
        { k: 'Find where it goes wrong', x: ['Print at a few points. The bug lives between the last print that looks right and the first one that looks wrong.'], c: 'double price = 10;\nint pct = 20;\nConsole.WriteLine($"pct/100={pct / 100}");\ndouble off = price * pct / 100;\nConsole.WriteLine($"off={off}");', o: 'pct/100=0\noff=2' },
        { q: 'Why does pct / 100 print 0 when pct is 20?', a: 'Both are ints, so the division drops the fraction', w: ['100 is too big', 'pct is a double', 'WriteLine rounds down'], y: '20 / 100 with ints is 0.' },
        { out: 'int pct = 20;\ndouble rate = pct / 100;\nConsole.WriteLine(rate);', a: '0', w: ['0.2', '20', '0.02'], y: 'The int division happens first and gives 0, then 0 is stored as a double.' },
        { fill: 'int pct = 20;\ndouble rate = pct / ___;', p: 'Make the division keep its fraction', a: '100.0', w: ['100', '(int)100', '"100"'], y: 'Dividing by a double gives a double, so rate is 0.2.' },
        { tf: 'You should remove tracing prints once the bug is fixed.', a: true, y: 'Leftover prints clutter the output for real users.' },
        { bug: ['var names = new List<string> { "Ada", "Sam" };', 'for (int i = 0; i <= names.Count; i++) {', '    Console.WriteLine(names[i]);', '}'], a: 1, y: 'i <= names.Count goes one past the end. Use i < names.Count.' },
        { out: 'var names = new List<string> { "Mia", "Zoe", "Bo" };\nfor (int i = 0; i < names.Count; i++) {\n    Console.WriteLine($"{i}:{names[i]}");\n}', a: '0:Mia\n1:Zoe\n2:Bo', w: ['1:Mia\n2:Zoe\n3:Bo', '0:Mia\n1:Zoe', 'Mia\nZoe\nBo'], y: 'The label shows each index and the name at it.' },
        { build: 'Console.WriteLine($"i={i} total={total}");', p: 'Print a labelled trace of i and total' }
      ] },
      { t: 'The debugger', s: [
        { k: 'Breakpoints', x: ['A debugger pauses your program so you can look around. A breakpoint is a red dot on a line: when the program reaches it, it stops there.', 'In Visual Studio and VS Code, click the margin or press F9 to set one, then F5 to start debugging.'] },
        { q: 'What happens when the program reaches a breakpoint?', a: 'It pauses on that line so you can look at values', w: ['It crashes', 'It skips that line', 'It restarts'], y: 'You can then inspect variables and step on.' },
        { k: 'Stepping', x: ['While paused, F10 steps over: run the current line and stop on the next. F11 steps into: if the line calls your method, go inside it.', 'F5 carries on until the next breakpoint.'] },
        { match: [['F9', 'set a breakpoint'], ['F5', 'start or carry on'], ['F10', 'step over a line'], ['F11', 'step into a method']] },
        { q: 'You are paused on a line that calls your own method Total(). How do you go inside it?', a: 'Step into with F11', w: ['Step over with F10', 'Press F9', 'Close the debugger'], y: 'Step into follows the call. Step over runs it all and stops after.' },
        { k: 'Watching values', x: ['The Locals window lists every variable in scope with its current value. A watch keeps an eye on an expression you type, such as total / count.', 'Hovering over a variable while paused also shows its value.'] },
        { tf: 'In the debugger you can see a variable\'s value without adding a WriteLine.', a: true, y: 'Locals, watches and hovering all show values.' },
        { q: 'Which window shows all variables in scope while paused?', a: 'Locals', w: ['Output', 'Terminal', 'Explorer'], y: 'Locals updates each time you step.' },
        { tf: 'Step over (F10) skips the line without running it.', a: false, y: 'It runs the whole line, including any calls, then stops on the next.' },
        { match: [['breakpoint', 'red dot where it pauses'], ['Locals', 'every variable in scope'], ['watch', 'an expression you track'], ['hover', 'a quick look at one value']] },
        { tf: 'Pressing F5 while paused carries on to the next breakpoint.', a: true, y: 'F5 starts debugging, and while paused it continues.' },
        { q: 'When is the debugger better than WriteLine tracing?', a: 'When you need to look at many values at one moment', w: ['Never', 'Only for compiler errors', 'Only in Release builds'], y: 'One pause shows everything, with no edits to your code.' }
      ] },
      { t: 'Asserts and common bugs', s: [
        { k: 'Debug.Assert', x: ['Debug.Assert(condition, message) checks something you believe is always true. If it is false in a Debug build, the program stops and shows the message.', 'It lives in System.Diagnostics, and it is left out of Release builds.'], c: 'using System.Diagnostics;\n\nint count = 3;\nDebug.Assert(count >= 0, "count went negative");\nConsole.WriteLine("ok");', o: 'ok' },
        { out: 'int lives = 2;\nlives--;\nDebug.Assert(lives >= 0, "negative lives");\nConsole.WriteLine(lives);', a: '1', w: ['negative lives', '2', 'Nothing'], y: 'The assert holds, so nothing stops and 1 is printed.' },
        { q: 'What does Debug.Assert do in a Release build?', a: 'Nothing, the call is left out', w: ['It throws every time', 'It prints the message', 'It slows the program down'], y: 'Asserts are a development check only.' },
        { k: 'Bugs you will meet often', x: ['Off by one: < where you meant <=, or starting at 1 instead of 0.', 'Whole number division: 7 / 2 is 3.', 'Changing a copy: a struct or a local copy changes, but the original does not.'] },
        { out: 'int[] a = { 4, 8, 15 };\nint sum = 0;\nfor (int i = 1; i < a.Length; i++) {\n    sum += a[i];\n}\nConsole.WriteLine(sum);', a: '23', w: ['27', '12', '4'], y: 'Starting at 1 skips a[0], so only 8 and 15 are added. That is an off by one bug.' },
        { bug: ['int[] a = { 4, 8, 15 };', 'int sum = 0;', 'for (int i = 1; i < a.Length; i++) {', '    sum += a[i];', '}'], a: 2, y: 'The loop should start at 0 to include a[0].' },
        { out: 'Console.WriteLine(7 / 2);\nConsole.WriteLine(7 / 2.0);', a: '3\n3.5', w: ['3.5\n3.5', '3\n3', '4\n3.5'], y: 'Two ints give a whole number. One double gives a fraction.' },
        { fill: 'Debug.___(total >= 0, "total is negative");', p: 'Check something you believe is always true', a: 'Assert', w: ['Check', 'Throw', 'WriteLine'], y: 'Debug.Assert takes a condition and a message.' },
        { tf: 'Debug.Assert is a good way to check user input in a finished app.', a: false, y: 'It vanishes in Release. Use real checks for input.' },
        { build: 'Debug.Assert(count >= 0, "count went negative");', p: 'Assert that count is never below 0' }
      ] }
    ] },
    { t: 'Testing with xUnit', d: 'Let code check your code, every time.', lessons: [
      { t: 'Your first test', s: [
        { k: 'Why tests?', x: ['A test is a small method that calls your code and checks the answer. Run the tests after every change and you know at once if something broke.', 'xUnit is the most used test framework for .NET.'] },
        { k: 'Making a test project', x: ['Tests live in their own project next to the main one. The test project needs a reference to the code it tests.'], c: 'dotnet new xunit -o Shop.Tests\ncd Shop.Tests\ndotnet add reference ../Shop/Shop.csproj' },
        { q: 'Which command makes a new xUnit test project?', a: 'dotnet new xunit', w: ['dotnet test new', 'dotnet add xunit', 'dotnet run xunit'], y: 'dotnet new picks a template, and xunit is one of them.' },
        { tf: 'Tests usually go in a separate project from the app.', a: true, y: 'That keeps test code out of the app you ship.' },
        { k: 'A [Fact]', x: ['A test is a public void method marked [Fact]. A label in square brackets above a method is called an attribute, and xUnit looks for this one.', 'Assert.Equal(expected, actual) fails the test if the two differ. The expected value goes first.'], c: 'public class CalcTests {\n    [Fact]\n    public void Add_TwoAndTwo_IsFour() {\n        Assert.Equal(4, Calc.Add(2, 2));\n    }\n}' },
        { q: 'In Assert.Equal(4, Calc.Add(2, 2)), which is the expected value?', a: '4', w: ['Calc.Add(2, 2)', '2', 'Both'], y: 'Expected comes first, actual second.' },
        { fill: '[___]\npublic void Add_TwoAndTwo_IsFour() {\n    Assert.Equal(4, Calc.Add(2, 2));\n}', p: 'Mark the method as a test', a: 'Fact', w: ['Test', 'Check', 'Run'], y: 'In xUnit, a single test is marked [Fact].' },
        { bug: ['[Fact]', 'public void Add_Works() {', '    Assert.Equal(Calc.Add(2, 2));', '}'], a: 2, y: 'Assert.Equal needs two values: what you expect and what you got.' },
        { match: [['[Fact]', 'marks a test'], ['Assert.Equal', 'checks two values match'], ['dotnet new xunit', 'makes a test project'], ['dotnet add reference', 'links to the code under test']] },
        { tf: 'In Assert.Equal, the actual value goes first.', a: false, y: 'Expected first, actual second, so failure messages read the right way round.' },
        { q: 'What does Assert.Equal do when the two values differ?', a: 'Fails the test', w: ['Prints a warning and passes', 'Fixes the code', 'Skips the test'], y: 'A mismatch marks the test as failed.' },
        { build: 'Assert.Equal(10, Add(4, 6));', p: 'Check that Add(4, 6) gives 10' }
      ] },
      { t: 'Running tests', s: [
        { k: 'dotnet test', x: ['dotnet test builds the projects and runs every test. At the end it prints a summary line.'], c: 'dotnet test', o: 'Passed!  - Failed:     0, Passed:     3, Skipped:     0, Total:     3, Duration: 4 ms - Shop.Tests.dll (net8.0)' },
        { q: 'In that summary, how many tests ran?', a: '3', w: ['0', '6', '1'], y: 'Total is 3, and all 3 passed.' },
        { k: 'When a test fails', x: ['A failing test names the test and shows what was expected and what came back. That tells you exactly where to look.'], c: 'Failed CalcTests.Add_TwoAndTwo_IsFour [3 ms]\n  Error Message:\n   Assert.Equal() Failure: Values differ\nExpected: 4\nActual:   5' },
        { q: 'In that failure, what did Calc.Add(2, 2) really return?', a: '5', w: ['4', '2', '0'], y: 'Actual is what your code gave back.' },
        { k: 'True and False', x: ['Assert.True(x) passes when x is true. Assert.False(x) passes when x is false. They suit checks that are yes or no.'], c: '[Fact]\npublic void Empty_Cart_Is_Empty() {\n    var cart = new Cart();\n    Assert.True(cart.IsEmpty);\n}' },
        { fill: 'var cart = new Cart();\ncart.Add("tea");\nAssert.___(cart.IsEmpty);', p: 'Check the cart is no longer empty', a: 'False', w: ['True', 'Equal', 'Null'], y: 'After adding, IsEmpty should be false.' },
        { tf: 'dotnet test only runs the test you last edited.', a: false, y: 'It runs every test in the project.' },
        { q: 'What does a summary of "Failed:     1, Passed:     4" tell you?', a: 'One test is broken and four work', w: ['The build failed', 'Every test failed', 'Tests were skipped'], y: 'Read the failure details above the summary to find which one.' },
        { match: [['Assert.True(x)', 'passes if x is true'], ['Assert.False(x)', 'passes if x is false'], ['Expected', 'the value you wanted'], ['Actual', 'the value your code gave']] },
        { tf: 'A failing Assert.Equal shows both the expected and the actual value.', a: true, y: 'Comparing the two tells you what went wrong.' },
        { bug: ['[Fact]', 'public void New_Cart_Is_Empty() {', '    var cart = new Cart();', '    Assert.False(cart.IsEmpty);', '}'], a: 3, y: 'A new cart should be empty, so the check must be Assert.True.' },
        { type: 'dotnet test', p: 'Type the command that runs all the tests' }
      ] },
      { t: 'Errors and many cases', s: [
        { k: 'Testing that code throws', x: ['Some code should throw. Assert.Throws<T> runs a lambda and passes only if it throws that exception type.', '() => acc.Withdraw(50) is a lambda with no parameters. It wraps the call so Assert.Throws can run it and watch what happens.'], c: '[Fact]\npublic void Withdraw_TooMuch_Throws() {\n    var acc = new Account(10);\n    Assert.Throws<InvalidOperationException>(() => acc.Withdraw(50));\n}' },
        { q: 'When does Assert.Throws<ArgumentException>(() => f()) pass?', a: 'When f() throws an ArgumentException', w: ['When f() returns true', 'When f() runs with no error', 'Always'], y: 'If nothing is thrown, the test fails.' },
        { k: '[Theory] and [InlineData]', x: ['A [Theory] is one test that runs once for each [InlineData] line. Each line feeds values into the method parameters.'], c: '[Theory]\n[InlineData(2, 2, 4)]\n[InlineData(0, 5, 5)]\n[InlineData(-1, 1, 0)]\npublic void Add_Works(int a, int b, int sum) {\n    Assert.Equal(sum, Calc.Add(a, b));\n}' },
        { q: 'How many test runs does that [Theory] make?', a: '3', w: ['1', '2', '6'], y: 'One run for each InlineData line.' },
        { fill: '[Theory]\n[___(3, 9)]\npublic void Square_Works(int n, int want) {\n    Assert.Equal(want, n * n);\n}', p: 'Feed the values 3 and 9 in', a: 'InlineData', w: ['Fact', 'Data', 'Values'], y: 'Each [InlineData] gives one set of arguments.' },
        { bug: ['[Theory]', '[InlineData(2, 4)]', '[InlineData(3, 9)]', 'public void Square_Works(int n) {', '    Assert.Equal(want, n * n);', '}'], a: 3, y: 'Each InlineData has two values and the body uses want, so the method needs a second parameter: int want.' },
        { match: [['[Fact]', 'one fixed test'], ['[Theory]', 'one test, many inputs'], ['[InlineData]', 'one set of inputs'], ['Assert.Throws', 'expects an exception']] },
        { tf: 'A [Theory] with no [InlineData] lines would test nothing useful.', a: true, y: 'The data lines are what make it run.' },
        { q: 'For Add_Works(int a, int b, int sum) with [InlineData(2, 2, 4)], what is sum?', a: '4', w: ['2', '0', '8'], y: 'Values fill the parameters in order: a is 2, b is 2, sum is 4.' },
        { tf: 'Assert.Throws passes when no exception is thrown.', a: false, y: 'It passes only if the expected exception is thrown.' },
        { build: '[InlineData(-1, 1, 0)]', p: 'Add a data line where a is -1, b is 1 and sum is 0' }
      ] },
      { t: 'Arrange, act, assert', s: [
        { k: 'Three parts', x: ['Most tests have three parts. Arrange: set up the objects. Act: do the one thing you are testing. Assert: check the result.'], c: '[Fact]\npublic void Add_Item_Raises_Count() {\n    // Arrange\n    var cart = new Cart();\n    // Act\n    cart.Add("tea");\n    // Assert\n    Assert.Equal(1, cart.Count);\n}' },
        { match: [['Arrange', 'set up objects'], ['Act', 'do the one thing'], ['Assert', 'check the result']] },
        { q: 'In that test, which line is the Act?', a: 'cart.Add("tea");', w: ['var cart = new Cart();', 'Assert.Equal(1, cart.Count);', '[Fact]'], y: 'Adding an item is the behaviour under test.' },
        { k: 'Good tests', x: ['Name a test after what it checks, such as Withdraw_TooMuch_Throws. Test one behaviour each. Tests must not depend on each other or on run order.'] },
        { tf: 'One test may rely on another test running first.', a: false, y: 'Tests can run in any order, so each sets up its own data.' },
        { k: 'What to test', x: ['Test the normal case, then the edges: empty lists, zero, negative numbers, the biggest allowed value, and bad input that should throw.'] },
        { q: 'You test Average(List<int>). Which edge case matters most?', a: 'An empty list', w: ['A list of 3 numbers', 'A list of positive numbers', 'A sorted list'], y: 'An empty list may divide by zero, so decide what should happen.' },
        { q: 'Which is the clearest test name?', a: 'Withdraw_MoreThanBalance_Throws', w: ['Test1', 'MyTest', 'CheckStuff'], y: 'It says what is done and what should happen.' },
        { bug: ['[Fact]', 'public void Discount_Of_Ten_Percent() {', '    var price = new Price(50);', '    price.ApplyDiscount(10);', '    Assert.Equal(50, price.Value);', '}'], a: 4, y: 'After a 10 percent discount on 50 the value should be 45, not 50.' },
        { fill: 'cart.Add("tea");\n// ___\nAssert.Equal(1, cart.Count);', p: 'Label the part that checks the result', a: 'Assert', w: ['Arrange', 'Act', 'Setup'], y: 'The check is the Assert part.' },
        { tf: 'Testing only the normal case is enough.', a: false, y: 'Edges such as empty, zero and bad input are where bugs hide.' },
        { build: 'var cart = new Cart();', p: 'Arrange: make a new empty Cart' }
      ] }
    ] },
    { t: 'Refactoring', d: 'Make code cleaner without changing what it does.', lessons: [
      { t: 'Extract a method', s: [
        { k: 'What refactoring means', x: ['Refactoring changes how code is written but not what it does. The output stays the same; the code gets easier to read and change.'] },
        { tf: 'A refactor should change the program\'s output.', a: false, y: 'Same behaviour, better code. That is the whole point.' },
        { k: 'Pull out a method', x: ['When a few lines do one clear job, move them into a method with a good name. The main code then reads like a list of steps.'], c: 'double Vat(double price) {\n    return price * 0.2;\n}\ndouble total = 50 + Vat(50);\nConsole.WriteLine(total);', o: '60' },
        { out: 'int Twice(int n) { return n * 2; }\nint a = Twice(3);\nint b = Twice(a);\nConsole.WriteLine(b);', a: '12', w: ['6', '9', '3'], y: 'Twice(3) is 6, and Twice(6) is 12.' },
        { q: 'Which lines are a good choice to extract into a method?', a: 'A few lines that do one job and appear more than once', w: ['Every single line', 'Only the first line', 'Lines that do many unrelated jobs'], y: 'One clear job gives the method a clear name.' },
        { out: 'bool IsAdult(int age) { return age >= 18; }\nConsole.WriteLine(IsAdult(17));\nConsole.WriteLine(IsAdult(18));', a: 'False\nTrue', w: ['True\nTrue', 'False\nFalse', 'True\nFalse'], y: '17 is below 18, and 18 meets it.' },
        { fill: 'double Vat(double price) {\n    ___ price * 0.2;\n}', p: 'Give the result back to the caller', a: 'return', w: ['print', 'double', 'out'], y: 'The method must return its answer.' },
        { bug: ['int Area(int w, int h) {', '    int a = w * h;', '}', 'Console.WriteLine(Area(2, 3));'], a: 1, y: 'The method works out a but never returns it. It should be return w * h;.' },
        { match: [['refactor', 'same behaviour, cleaner code'], ['extract method', 'move lines into a named method'], ['method name', 'says what the lines do']] },
        { build: 'bool IsAdult(int age) { return age >= 18; }', p: 'Write a one line method that says if age is 18 or more' }
      ] },
      { t: 'Good names and constants', s: [
        { k: 'Rename', x: ['A good name saves a comment. d tells you nothing; daysLate tells you everything.', 'Editors rename safely for you: F2 in VS Code, or Ctrl+R then Ctrl+R in Visual Studio, updates every use.'] },
        { q: 'Which is the best name for a count of unread emails?', a: 'unreadCount', w: ['x', 'n2', 'data'], y: 'It says what it holds.' },
        { tf: 'Renaming with the editor tool also updates every place the name is used.', a: true, y: 'Find and replace by hand can miss some or hit the wrong ones.' },
        { k: 'No magic numbers', x: ['A magic number is a bare value like 3 or 0.2 with no name. A const gives it one, and you change it in one place.'], c: 'const int MaxLives = 3;\nint lives = MaxLives;\nlives--;\nConsole.WriteLine($"{lives} of {MaxLives}");', o: '2 of 3' },
        { out: 'const double VatRate = 0.2;\ndouble price = 100;\nConsole.WriteLine(price * VatRate);', a: '20', w: ['0.2', '100', '120'], y: '100 times 0.2 is 20.' },
        { bug: ['const int MaxLives = 3;', 'int lives = MaxLives;', 'MaxLives = 5;', 'Console.WriteLine(lives);'], a: 2, y: 'A const cannot be changed after it is set. This is a compiler error.' },
        { fill: '___ int MaxPlayers = 4;', p: 'Make a value that can never change', a: 'const', w: ['var', 'static', 'final'], y: 'const fixes the value when the program is built.' },
        { q: 'Why is if (age >= MinAge) better than if (age >= 13)?', a: 'The name explains what 13 means and it is set in one place', w: ['It runs faster', 'Numbers are not allowed in if', 'It uses less memory'], y: 'Readers know the rule, and changing it is one edit.' },
        { match: [['magic number', 'bare value with no name'], ['const', 'named value that never changes'], ['F2 in VS Code', 'rename everywhere']] },
        { build: 'const double VatRate = 0.2;', p: 'Make a constant VatRate of 0.2' }
      ] },
      { t: 'Guard clauses', s: [
        { k: 'Deep nesting', x: ['Code with an if inside an if inside an if is hard to follow. The important line ends up far to the right.'], c: 'string Check(int age) {\n    if (age >= 0) {\n        if (age < 130) {\n            return "ok";\n        }\n    }\n    return "bad";\n}' },
        { k: 'Return early', x: ['A guard clause deals with the bad case first and returns. The main path then runs with no extra nesting.'], c: 'string Check(int age) {\n    if (age < 0) { return "bad"; }\n    if (age >= 130) { return "bad"; }\n    return "ok";\n}\nConsole.WriteLine(Check(40));\nConsole.WriteLine(Check(-1));', o: 'ok\nbad' },
        { out: 'string Check(int age) {\n    if (age < 0) { return "bad"; }\n    if (age >= 130) { return "bad"; }\n    return "ok";\n}\nConsole.WriteLine(Check(130));', a: 'bad', w: ['ok', 'Nothing', '130'], y: '130 hits the second guard.' },
        { q: 'What does a guard clause do?', a: 'Handles a bad case first and returns early', w: ['Catches every exception', 'Makes a variable const', 'Repeats a loop'], y: 'It keeps the main path flat.' },
        { out: 'int SafeDiv(int a, int b) {\n    if (b == 0) { return 0; }\n    return a / b;\n}\nConsole.WriteLine(SafeDiv(9, 0));\nConsole.WriteLine(SafeDiv(9, 3));', a: '0\n3', w: ['3\n0', 'Nothing', '0\n0'], y: 'The guard catches b of 0. Otherwise 9 / 3 is 3.' },
        { k: 'Guards that throw', x: ['In a method that cannot carry on, a guard can throw instead of return. ArgumentException is the usual choice for a bad argument.'], c: 'void SetAge(int age) {\n    if (age < 0) { throw new ArgumentException("Age cannot be negative"); }\n    Console.WriteLine($"Age set to {age}");\n}\nSetAge(12);', o: 'Age set to 12' },
        { bug: ['int SafeDiv(int a, int b) {', '    return a / b;', '    if (b == 0) { return 0; }', '}'], a: 1, y: 'The guard must come first. Here the division runs before the check and throws.' },
        { tf: 'Guard clauses usually make code less nested.', a: true, y: 'Each bad case leaves early, so the rest stays flat.' },
        { q: 'Which exception is the usual choice for a bad argument?', a: 'ArgumentException', w: ['NullReferenceException', 'IndexOutOfRangeException', 'DivideByZeroException'], y: 'It says the caller passed a value the method cannot use.' },
        { fill: 'if (age < 0) { ___ new ArgumentException("Age cannot be negative"); }', p: 'Stop the method with an exception', a: 'throw', w: ['return', 'catch', 'break'], y: 'throw raises the exception and leaves the method.' },
        { match: [['guard clause', 'leave early on bad input'], ['early return', 'skip the rest of the method'], ['ArgumentException', 'bad value passed in']] },
        { build: 'if (b == 0) { return 0; }', p: 'Return 0 early when b is 0' }
      ] },
      { t: 'Removing duplication, safely', s: [
        { k: 'Do not repeat yourself', x: ['Copied code means a fix must be made in every copy, and one is always missed. Pull the shared part into one method or one loop.'], c: 'void Greet(string name) {\n    Console.WriteLine($"Hello, {name}!");\n}\nforeach (var n in new List<string> { "Ada", "Sam" }) {\n    Greet(n);\n}', o: 'Hello, Ada!\nHello, Sam!' },
        { q: 'Why is copied code a risk?', a: 'A fix in one copy is easy to forget in the others', w: ['It will not compile', 'It runs slower every time', 'C# forbids it'], y: 'Copies drift apart and bugs hide in the one you missed.' },
        { out: 'int Score(int hits) { return hits * 10; }\nint ada = Score(3);\nint leo = Score(5);\nConsole.WriteLine(ada + leo);', a: '80', w: ['8', '30', '50'], y: '30 plus 50 is 80.' },
        { k: 'Tests make it safe', x: ['Before a refactor, make sure tests cover the code. Change it in small steps and run the tests after each one. Green tests mean the behaviour is still the same.'] },
        { tf: 'It is safest to refactor a big chunk of code in one go and then test.', a: false, y: 'Small steps with a test run after each make mistakes easy to find.' },
        { q: 'When is the best time to add tests for code you plan to refactor?', a: 'Before you start changing it', w: ['After the refactor', 'Never, refactors are safe', 'Only if it breaks'], y: 'Tests first tell you what the right behaviour is.' },
        { bug: ['Console.WriteLine("Hello, Ada!");', 'Console.WriteLine("Hello, Sam!");', 'Console.WriteLine("Helo, Mia!");'], a: 2, y: 'Copied lines drifted and one gained a typo. A Greet method would have prevented it.' },
        { match: [['duplication', 'the same code in many places'], ['small steps', 'easy to undo'], ['green tests', 'behaviour still the same']] },
        { out: 'var names = new List<string> { "Mia", "Leo" };\nforeach (var n in names) {\n    Console.WriteLine($"Hi {n}");\n}', a: 'Hi Mia\nHi Leo', w: ['Hi n\nHi n', 'Hi Mia', 'Mia\nLeo'], y: 'One loop replaces two copied lines.' },
        { build: 'foreach (var n in names) { Greet(n); }', p: 'Call Greet for every name in names' }
      ] }
    ] },
    { t: 'Build tools and code style', d: 'Build, check, tidy and ship a .NET program.', lessons: [
      { t: 'Debug and Release', s: [
        { k: 'dotnet build', x: ['dotnet build compiles your project without running it. By default it makes a Debug build in bin/Debug/net8.0.'], c: 'dotnet build', o: 'Build succeeded.\n    0 Warning(s)\n    0 Error(s)' },
        { q: 'How is dotnet build different from dotnet run?', a: 'It compiles without running the program', w: ['It runs the tests', 'It installs .NET', 'It deletes bin'], y: 'dotnet run builds and then runs. dotnet build stops after building.' },
        { k: 'Two configurations', x: ['Debug builds are easy to debug: no optimising, extra checks such as Debug.Assert. Release builds are optimised and faster, for real users.', 'Pick one with -c.'], c: 'dotnet build -c Release' },
        { match: [['Debug', 'easy to step through, asserts on'], ['Release', 'optimised for users'], ['-c Release', 'choose the Release build']] },
        { q: 'Where does a Release build of a net8.0 project go?', a: 'bin/Release/net8.0', w: ['bin/Debug/net8.0', 'obj/net8.0', 'release/'], y: 'The configuration name is part of the folder.' },
        { tf: 'Debug.Assert checks run in Release builds.', a: false, y: 'They are left out of Release.' },
        { type: 'dotnet build -c Release', p: 'Type the command for an optimised build' },
        { q: 'Which build should you time to measure real speed?', a: 'Release', w: ['Debug', 'Either, they are the same', 'Neither'], y: 'Debug is not optimised, so it can be much slower.' },
        { fill: 'dotnet build -c ___', p: 'Make an optimised build', a: 'Release', w: ['Debug', 'Fast', 'Final'], y: '-c names the configuration.' },
        { q: 'Where does a default dotnet build put a net8.0 project?', a: 'bin/Debug/net8.0', w: ['bin/Release/net8.0', 'publish/', 'src/'], y: 'Without -c, the build is Debug.' },
        { tf: 'Build succeeded with 2 warnings means the program will run.', a: true, y: 'Only errors stop a build.' }
      ] },
      { t: 'Nullable reference types', s: [
        { k: 'Null checks from the compiler', x: ['New projects have <Nullable>enable</Nullable> in the .csproj. Then string means "never null", and string? means "may be null".', 'The compiler warns when you might use a null.'], c: 'string? nick = null;\nConsole.WriteLine(nick.Length);', o: 'warning CS8602: Dereference of a possibly null reference.' },
        { q: 'What does the ? in string? mean?', a: 'The variable may hold null', w: ['The value is a question', 'The string is optional to type', 'It is a number'], y: 'string? allows null and makes the compiler check your uses.' },
        { k: 'Handling the maybe', x: ['Check for null before use, or give a fallback with ??. After an if (x != null) check, the compiler knows x is safe inside.'], c: 'string? nick = null;\nif (nick != null) {\n    Console.WriteLine(nick.Length);\n}\nConsole.WriteLine(nick ?? "no nickname");', o: 'no nickname' },
        { out: 'string? nick = "Pip";\nConsole.WriteLine(nick ?? "no nickname");', a: 'Pip', w: ['no nickname', 'null', 'Nothing'], y: 'nick is not null, so ?? keeps it.' },
        { k: 'The ! operator', x: ['Writing x! tells the compiler "trust me, this is not null" and silences the warning. It checks nothing at run time, so a wrong ! still throws.'] },
        { tf: 'Adding ! after a variable stops it from ever being null.', a: false, y: '! only hides the warning. If the value is null, you still get NullReferenceException.' },
        { bug: ['string? city = Console.ReadLine();', 'int len = city!.Length;', 'Console.WriteLine(len);'], a: 1, y: 'ReadLine can return null. The ! hides the warning instead of handling it; use city ?? "" or a null check.' },
        { match: [['string', 'never null'], ['string?', 'may be null'], ['??', 'fallback when null'], ['!', 'silence a null warning']] },
        { fill: '<Nullable>___</Nullable>', p: 'Switch on null checks in the .csproj', a: 'enable', w: ['true', 'on', 'yes'], y: 'The value is the word enable.' },
        { out: 'string? a = null;\nstring b = a ?? "Kodo";\nConsole.WriteLine(b);', a: 'Kodo', w: ['null', 'Nothing', 'a'], y: 'a is null, so ?? uses the fallback.' },
        { q: 'Which warning code means you may be using a null?', a: 'CS8602', w: ['CS0103', 'CS0029', 'CS1002'], y: 'CS8602: Dereference of a possibly null reference.' },
        { build: 'string? nick = Console.ReadLine();', p: 'Read a line into a string that may be null' }
      ] },
      { t: 'Formatting and analyzers', s: [
        { k: 'dotnet format', x: ['dotnet format tidies spacing, indents and style to match your settings, across the whole project.', 'dotnet format --verify-no-changes makes no edits and fails if anything needs tidying, which suits automatic checks.'], c: 'dotnet format\ndotnet format --verify-no-changes' },
        { q: 'Which command checks style without changing files?', a: 'dotnet format --verify-no-changes', w: ['dotnet format', 'dotnet build -c Release', 'dotnet test'], y: 'It reports problems and leaves the files alone.' },
        { k: '.editorconfig', x: ['An .editorconfig file in the project folder holds the style rules, so every editor and dotnet format agree.'], c: 'root = true\n\n[*.cs]\nindent_style = space\nindent_size = 4' },
        { q: 'In that .editorconfig, how many spaces is one indent?', a: '4', w: ['2', '8', '1'], y: 'indent_size = 4.' },
        { k: 'Analyzers and strict builds', x: ['Analyzers are extra checks that run during the build. Their messages have CA codes, such as CA1822: mark members as static.', 'In the .csproj, <TreatWarningsAsErrors>true</TreatWarningsAsErrors> turns every warning into an error, so none slip through.'], c: '<PropertyGroup>\n  <Nullable>enable</Nullable>\n  <TreatWarningsAsErrors>true</TreatWarningsAsErrors>\n</PropertyGroup>' },
        { tf: 'With TreatWarningsAsErrors on, a warning stops the build.', a: true, y: 'Every warning is treated as an error.' },
        { match: [['dotnet format', 'tidies the code'], ['.editorconfig', 'holds style rules'], ['analyzer', 'extra checks in the build'], ['TreatWarningsAsErrors', 'warnings fail the build']] },
        { q: 'Why do teams share one .editorconfig?', a: 'So everyone\'s code follows the same style', w: ['It makes code run faster', 'It is needed to compile', 'It stores passwords'], y: 'Shared rules stop style arguments and noisy diffs.' },
        { fill: '<TreatWarningsAsErrors>___</TreatWarningsAsErrors>', p: 'Make warnings fail the build', a: 'true', w: ['enable', 'yes', 'errors'], y: 'This setting takes true or false.' },
        { tf: 'dotnet format changes what your program does.', a: false, y: 'It changes layout and style only.' },
        { q: 'What does analyzer rule CA1822 suggest?', a: 'Mark a member as static', w: ['Add a semicolon', 'Rename a file', 'Delete a test'], y: 'When a method uses no instance data, it can be static.' },
        { type: 'dotnet format', p: 'Type the command that tidies the whole project' }
      ] },
      { t: 'Publishing your program', s: [
        { k: 'dotnet publish', x: ['dotnet publish gets your program ready to give to others. In .NET 8 it makes a Release build by default and puts the files in bin/Release/net8.0/publish.'], c: 'dotnet publish' },
        { q: 'Which configuration does dotnet publish use by default in .NET 8?', a: 'Release', w: ['Debug', 'Test', 'None'], y: 'Shipping code should be optimised, so Release is the default.' },
        { k: 'Two ways to ship', x: ['A framework-dependent app is small but needs .NET installed on the other computer.', 'A self-contained app carries .NET with it, so it is bigger but runs anywhere of that kind. Name the target with -r, such as win-x64 or linux-x64.'], c: 'dotnet publish -r win-x64 --self-contained' },
        { match: [['framework-dependent', 'small, needs .NET installed'], ['self-contained', 'bigger, carries .NET'], ['-r linux-x64', 'build for 64 bit Linux']] },
        { q: 'Zoe has no .NET installed. Which kind of publish should you send her?', a: 'Self-contained', w: ['Framework-dependent', 'A Debug build', 'The source code only'], y: 'Self-contained brings .NET along.' },
        { k: 'One file', x: ['Add -p:PublishSingleFile=true to bundle everything into one program file, which is easy to hand over.'], c: 'dotnet publish -r win-x64 --self-contained -p:PublishSingleFile=true' },
        { tf: 'A self-contained publish is usually smaller than a framework-dependent one.', a: false, y: 'It includes .NET itself, so it is bigger.' },
        { q: 'What does -r win-x64 choose?', a: 'The kind of computer to build for', w: ['Release mode', 'The program name', 'How many files'], y: '-r sets the runtime, here 64 bit Windows.' },
        { bug: ['dotnet new console -o Notes', 'cd Notes', 'dotnet publish -r win-x64 --self-contained', 'copy bin/Debug/net8.0/Notes.exe to Zoe'], a: 3, y: 'Published files go in bin/Release/net8.0/win-x64/publish, not the Debug folder.' },
        { fill: 'dotnet publish -r linux-x64 --___', p: 'Bring .NET along with the app', a: 'self-contained', w: ['release', 'single', 'framework'], y: '--self-contained packs the runtime in.' },
        { tf: 'A framework-dependent app needs .NET installed to run.', a: true, y: 'It relies on the .NET already on that computer.' },
        { type: 'dotnet publish', p: 'Type the command that prepares an app to share' }
      ] }
    ] }
  ]
});

'use strict';
K.section('cpp', {
  t: 'Quality', d: 'Read errors, debug, test, refactor and use the tools that keep C++ code healthy.',
  units: [
    { t: 'Reading errors', d: 'Compile, link and run-time errors, and how to read each one.', lessons: [
      { t: 'Three kinds of error', s: [
        { k: 'When things go wrong', x: ['A compile error means the compiler could not understand the code. A link error means every file compiled, but a piece is missing when they are joined.', 'A run-time error happens while the program runs: a crash or a wrong answer.'] },
        { q: 'Every file compiles, but the build stops saying a function has no body anywhere. What kind of error is it?', a: 'A link error', w: ['A compile error', 'A run-time error', 'Not an error'], y: 'Joining the compiled files failed because a piece is missing.' },
        { q: 'The program builds, then stops halfway with Segmentation fault. What kind of error is it?', a: 'A run-time error', w: ['A compile error', 'A link error', 'A warning'], y: 'It happened while the program was running.' },
        { match: [['compile error', 'the code cannot be understood'], ['link error', 'a piece is missing when files are joined'], ['run-time error', 'something goes wrong while running'], ['wrong answer', 'a bug the computer cannot spot']] },
        { k: 'Reading the line', x: ['Compile errors start with the file, the line and the column, then the message. Here g++ says line 4, column 3 of main.cpp.', 'It often suggests a fix, too.'], c: 'main.cpp:4:3: error: \'cout\' was not declared in this scope;\n did you mean \'std::cout\'?' },
        { q: 'In main.cpp:4:3: error, what is the 4?', a: 'The line number', w: ['The column', 'The number of errors', 'The error code'], y: 'File, then line, then column.' },
        { bug: ['#include <iostream>', '', 'int main() {', '  cout << "hi";', '}'], a: 3, y: 'This is the line from the card\'s error. It needs std::cout.' },
        { k: 'Fix the first error first', x: ['One mistake can cause a long list of errors after it, because the compiler gets confused. Read the first error, fix it, and build again.', 'Often the rest disappear.'] },
        { q: 'A build prints 40 errors. Where should you start?', a: 'The first error', w: ['The last error', 'The longest error', 'Any of them'], y: 'Later errors are often caused by the first one.' },
        { tf: 'A missing semicolon can cause many errors on the lines after it.', a: true, y: 'The compiler is confused until it finds its place again.' },
        { type: 'std::cout << "hi";', p: 'Write the fixed line from the bug exercise' }
      ] },
      { t: 'Common compile errors', s: [
        { k: 'Not declared', x: ['"was not declared in this scope" means the name is unknown here. Check the spelling, the std:: prefix, the #include, and that the variable exists in this block.'], c: 'main.cpp:6:16: error: \'totl\' was not declared in this scope;\n did you mean \'total\'?' },
        { bug: ['int main() {', '  int total = 0;', '  for (int i = 0; i < 3; i++) {', '    total += i;', '  }', '  std::cout << totl;', '}'], a: 5, y: 'totl is misspelt. The variable is total.' },
        { bug: ['int main() {', '  if (true) {', '    int n = 4;', '  }', '  std::cout << n;', '}'], a: 4, y: 'n only exists inside the if block.' },
        { k: 'Wrong types', x: ['"cannot convert" or "no match for" means a value has the wrong type for where it is used. Read both type names in the message.'], c: 'main.cpp:5:11: error: cannot convert \'std::string\' to \'int\'\n in initialization' },
        { bug: ['#include <string>', 'int main() {', '  std::string age = "12";', '  int years = age;', '}'], a: 3, y: 'A string cannot become an int by itself. Use std::stoi(age).' },
        { q: 'The error says no match for operator<< with a Point. What is the likely fix?', a: 'Write an operator<< for Point', w: ['Add a semicolon', 'Include <cmath>', 'Rename the variable'], y: 'C++ does not know how to print a Point until you tell it.' },
        { k: 'Missing semicolon or include', x: ['"expected \';\'" means a semicolon is missing, usually at the end of the line above. Including the wrong header gives "is not a member of std".'], c: 'main.cpp:7:10: error: \'sqrt\' is not a member of \'std\'' },
        { q: 'What is the likely fix for \'sqrt\' is not a member of \'std\'?', a: '#include <cmath>', w: ['#include <string>', 'Remove std::', 'Use std::cin'], y: 'sqrt lives in <cmath>.' },
        { match: [['was not declared', 'unknown name: spelling, std:: or scope'], ['cannot convert', 'value has the wrong type'], ['expected \';\'', 'semicolon missing'], ['is not a member of std', 'header not included']] },
        { fill: 'int years = std::___(age);', p: 'Turn the string age into an int', a: 'stoi', w: ['to_string', 'stod', 'int'], y: 'std::stoi turns text into an int.' },
        { build: 'int years = std::stoi(age);', p: 'Turn the string age into the int years' }
      ] },
      { t: 'Link errors', s: [
        { k: 'Undefined reference', x: ['A link error names a function that was declared but has no body anywhere in the files being joined. g++ calls it "undefined reference".'], c: '/usr/bin/ld: main.o: in function `main\':\nmain.cpp:(.text+0x1e): undefined reference to `area(double)\'\ncollect2: error: ld returned 1 exit status' },
        { q: 'What does undefined reference to area(double) mean?', a: 'area was declared, but its body is in no file being linked', w: ['area is misspelt in the header', 'area returned the wrong type', 'area crashed while running'], y: 'The linker looked for the body and could not find it.' },
        { k: 'Usual causes', x: ['The .cpp file with the body was not added to the build. Or the body\'s first line does not match the declaration exactly. Or a class function was written without ClassName::.'] },
        { bug: ['// shapes.h', 'double area(double r);', '// shapes.cpp', 'double area(float r) { return 3.14 * r * r; }'], a: 3, y: 'The body takes a float, so it is a different function. area(double) still has no body.' },
        { bug: ['// timer.h', 'class Timer { public: void start(); };', '// timer.cpp', 'void start() {}'], a: 3, y: 'Without Timer:: this is a separate function. Write void Timer::start() {}.' },
        { q: 'The command is g++ main.cpp -o app, and area is in shapes.cpp. Why does linking fail?', a: 'shapes.cpp was not given to g++', w: ['main.cpp is too long', 'shapes.cpp has the wrong name', '-o app is wrong'], y: 'Add it: g++ main.cpp shapes.cpp -o app.' },
        { k: 'Multiple definition', x: ['The opposite mistake: the same function has a body in two files, often because a body was written in a header included twice. The linker says "multiple definition".', 'Keep bodies in .cpp files, or mark them inline.'] },
        { tf: 'Putting a normal function body in a header used by two .cpp files can cause multiple definition errors.', a: true, y: 'Each .cpp file gets its own copy of the body.' },
        { match: [['undefined reference', 'no body found when linking'], ['multiple definition', 'two bodies found when linking'], ['missing .cpp in the build', 'a common cause of undefined reference'], ['inline', 'lets a body sit in a header']] },
        { type: 'g++ main.cpp shapes.cpp -o app', p: 'Build app from main.cpp and shapes.cpp' },
        { build: 'g++ main.cpp shapes.cpp -o app', p: 'Compile and link both files into app' }
      ] },
      { t: 'Run-time crashes', s: [
        { k: 'An exception nobody caught', x: ['If an exception is never caught, the program stops. With g++ it prints the type and the what() message.', 'This one came from v.at(5) on a vector of 3.'], c: 'terminate called after throwing an instance of \'std::out_of_range\'\n  what():  vector::_M_range_check: __n (which is 5) >= this->size() (which is 3)\nAborted (core dumped)' },
        { q: 'What does the card\'s message tell you?', a: 'Index 5 was used on a vector of size 3, and nothing caught the error', w: ['The vector was empty', 'The file could not be opened', 'The program ran out of memory'], y: 'The what() text names the index and the size.' },
        { out: 'std::vector<int> v = {1, 2, 3};\ntry {\n  v.at(5);\n} catch (const std::out_of_range& e) {\n  std::cout << "caught";\n}', a: 'caught', w: ['Nothing', 'terminate called', '3'], y: 'This time a catch handles it, so the program carries on.' },
        { k: 'Segmentation fault', x: ['A segmentation fault means the program touched memory it does not own: v[10] on a short vector, or using a null or deleted pointer.', 'There is no message saying where. Use a debugger or a sanitizer, covered next unit.'], c: 'Segmentation fault (core dumped)' },
        { bug: ['std::vector<int> v;', 'v[0] = 5;', 'std::cout << v[0];'], a: 1, y: 'v is empty, so v[0] touches memory it does not own. Use push_back.' },
        { bug: ['int* p = nullptr;', 'int n = 4;', 'std::cout << *p;'], a: 2, y: 'p points at nothing, so *p is a crash waiting to happen.' },
        { tf: 'v[10] on a vector of 3 always gives a clear error message.', a: false, y: '[] does no checking. It may crash or quietly read rubbish. at() checks.' },
        { k: 'Wrong answers', x: ['The worst bugs give no message: the program finishes and prints the wrong number. Only checking the output against what you expected finds them.', 'That is what tests are for.'] },
        { q: 'Which kind of bug is hardest to notice?', a: 'A wrong answer with no crash', w: ['A compile error', 'A segmentation fault', 'An uncaught exception'], y: 'Nothing tells you it happened.' },
        { match: [['terminate called', 'an exception nobody caught'], ['Segmentation fault', 'touched memory not owned'], ['v.at(i)', 'checks the index and throws'], ['v[i]', 'no checking at all']] },
        { build: 'std::cout << v.at(2);', p: 'Print the value at index 2 of v, with checking' }
      ] }
    ] },
    { t: 'Debugging', d: 'A calm method, printing, assert, gdb and sanitizers.', lessons: [
      { t: 'A method for bugs', s: [
        { k: 'Calm steps', x: ['1. Make the bug happen every time. 2. Find the smallest input that shows it. 3. Guess the cause. 4. Test the guess. 5. Fix it, then check the bug is gone.'] },
        { q: 'What is the first step when fixing a bug?', a: 'Make it happen every time', w: ['Rewrite the function', 'Delete the newest code', 'Ask for a new compiler'], y: 'A bug you cannot repeat cannot be checked as fixed.' },
        { q: 'Why look for the smallest input that shows the bug?', a: 'Fewer steps to follow, so the cause is easier to see', w: ['Small inputs run faster', 'The compiler prefers them', 'Big inputs cannot have bugs'], y: 'A list of 3 is easier to trace than a list of 3000.' },
        { k: 'Trace by hand', x: ['Before using tools, read the code and track each variable on paper. Many bugs are an off-by-one: a loop that runs one time too many or too few.'], c: 'int total = 0;\nfor (int i = 1; i < 5; i++) {\n  total += i;\n}\nstd::cout << total;', o: '10' },
        { out: 'int total = 0;\nfor (int i = 1; i <= 5; i++) {\n  total += i;\n}\nstd::cout << total;', a: '15', w: ['10', '14', '5'], y: '<= lets i reach 5, so 1 to 5 adds up to 15.' },
        { bug: ['// add up every value in v', 'int total = 0;', 'for (int i = 0; i <= v.size(); i++) {', '  total += v[i];', '}'], a: 2, y: '<= goes one past the end. Use i < v.size().' },
        { k: 'Change one thing', x: ['Change one thing at a time, then run again. If you change five things and it works, you do not know which one fixed it.'] },
        { tf: 'Changing many things at once makes it clear which change fixed the bug.', a: false, y: 'Change one thing, test, then the next.' },
        { match: [['repeat', 'make the bug happen every time'], ['shrink', 'find the smallest input'], ['guess and test', 'check one idea at a time'], ['off-by-one', 'a loop one step too long or short']] },
        { build: 'for (int x : v) { total += x; }', p: 'Add every value in v to total with a range-based for loop' },
        { out: 'int count = 0;\nfor (int i = 0; i < 4; i++) {\n  count++;\n}\nstd::cout << count;', a: '4', w: ['3', '5', '0'], y: 'i takes 0, 1, 2 and 3, so the loop runs four times.' }
      ] },
      { t: 'Printing and assert', s: [
        { k: 'Print to std::cerr', x: ['Quick debug prints go to std::cerr, the error stream. It is not buffered, so the text appears at once, even just before a crash.'], c: 'int x = 7;\nstd::cerr << "x is " << x << "\\n";\nstd::cout << x * 2;', o: 'x is 7\n14' },
        { out: 'int n = 3;\nfor (int i = 0; i < n; i++) {\n  std::cerr << i;\n}\nstd::cout << "!";', p: 'Both streams show on the same screen. What does this print?', a: '012!', w: ['!', '012', '0 1 2 !'], y: 'cerr and cout both reach the terminal.' },
        { q: 'Why is std::cerr good for debug prints?', a: 'Its text appears at once, even if the program then crashes', w: ['It is the only stream allowed in loops', 'It makes the program faster', 'It writes to a file by itself'], y: 'cout may hold text back; cerr does not.' },
        { k: 'assert', x: ['assert(condition), from <cassert>, stops the program at once if the condition is false, naming the file and line.', 'Use it for things that must always be true if your code is right.'], c: 'app: main.cpp:6: int main(): Assertion `age >= 0\' failed.\nAborted (core dumped)' },
        { out: 'int age = 5;\nassert(age >= 0);\nstd::cout << "ok";', a: 'ok', w: ['Nothing', 'Assertion failed', '1'], y: 'The condition is true, so assert does nothing.' },
        { fill: '___(index < v.size());', p: 'Stop the program if index is not less than v.size()', a: 'assert', w: ['throw', 'check', 'if'], y: 'assert stops the program when its condition is false.' },
        { k: 'assert is for bugs', x: ['assert is checking your own logic. It is switched off in release builds with NDEBUG, so never use it for bad user input. Throw for that instead.'] },
        { tf: 'assert is a good way to check what a user typed.', a: false, y: 'Release builds remove asserts. Check user input with if and throw or a message.' },
        { match: [['std::cerr', 'debug text that appears at once'], ['assert', 'stop if something impossible happens'], ['<cassert>', 'the header for assert'], ['NDEBUG', 'switches asserts off']] },
        { build: 'std::cerr << "x is " << x << "\\n";', p: 'Print x is, then x, then a new line, to the error stream' },
        { q: 'An assert fails. What happens?', a: 'The program stops and names the file and line', w: ['It prints a warning and carries on', 'It throws an exception you must catch', 'Nothing, asserts only run in release'], y: 'A failed assert stops the program at once.' }
      ] },
      { t: 'Using a debugger', s: [
        { k: 'gdb', x: ['A debugger runs your program step by step. Build with -g so it knows your line numbers, then start gdb with the program.'], c: 'g++ -g main.cpp -o app\ngdb ./app' },
        { q: 'Why build with -g before debugging?', a: 'It keeps line numbers and names for the debugger', w: ['It makes the program faster', 'It turns on warnings', 'It is needed for every program'], y: 'Without it gdb sees only machine code.' },
        { k: 'The main commands', x: ['break sets a stop at a function or line. run starts. next runs one line. step goes inside a function call. print shows a variable. continue runs to the next stop.'], c: '(gdb) break main.cpp:12\n(gdb) run\nBreakpoint 1, main () at main.cpp:12\n(gdb) print total\n$1 = 6\n(gdb) next' },
        { match: [['break', 'stop at this line or function'], ['next', 'run one line'], ['step', 'go inside the function call'], ['print', 'show a variable'], ['continue', 'run to the next stop']] },
        { q: 'You are on a line calling area(r) and want to see inside area. Which command?', a: 'step', w: ['next', 'print', 'break'], y: 'step goes into the call; next runs over it.' },
        { type: 'break main.cpp:12', p: 'In gdb, stop at line 12 of main.cpp' },
        { k: 'Where did it crash?', x: ['After a crash, backtrace (or bt) lists the chain of function calls that led there, newest first. Look for the first line in your own code.'], c: 'Program received signal SIGSEGV, Segmentation fault.\n0x0000555555555189 in get_last (v=...) at main.cpp:5\n(gdb) bt\n#0  get_last (v=...) at main.cpp:5\n#1  main () at main.cpp:11' },
        { q: 'In the card\'s backtrace, where did the crash happen?', a: 'In get_last, at line 5 of main.cpp', w: ['In main, at line 11', 'Inside gdb', 'At address 0'], y: 'Frame #0 is where the program stopped.' },
        { tf: 'In a backtrace, frame #0 is the function that was running when the program stopped.', a: true, y: 'Higher numbers are the callers.' },
        { build: 'g++ -g main.cpp -o app', p: 'Build app from main.cpp with debug information' },
        { q: 'You want to run one line without going inside the function it calls. Which command?', a: 'next', w: ['step', 'backtrace', 'break'], y: 'next runs the whole line, calls included.' }
      ] },
      { t: 'Sanitizers', s: [
        { k: 'Let the compiler check for you', x: ['Sanitizers add checks to your program. -fsanitize=address catches bad memory use. -fsanitize=undefined catches undefined behaviour such as int overflow.', 'They work with g++ and clang++.'], c: 'g++ -g -fsanitize=address,undefined main.cpp -o app\n./app' },
        { k: 'Reading a report', x: ['Instead of a silent crash, the program stops with a clear report and the line it happened on.'], c: '==1234==ERROR: AddressSanitizer: heap-buffer-overflow\nREAD of size 4 at 0x602000000020\n    #0 in main main.cpp:7' },
        { q: 'What does the card\'s report say happened?', a: 'Line 7 read past the end of memory it owned', w: ['The program ran too slowly', 'A file was missing', 'A header was not found'], y: 'heap-buffer-overflow means reading past the end of a block, such as a vector.' },
        { bug: ['std::vector<int> v = {1, 2, 3};', 'int sum = 0;', 'for (int i = 0; i <= 3; i++) {', '  sum += v[i];', '}'], a: 2, y: 'i reaches 3, one past the end. The address sanitizer reports this read.' },
        { q: 'Which flag catches reading past the end of a vector with []?', a: '-fsanitize=address', w: ['-O2', '-std=c++20', '-o app'], y: 'The address sanitizer watches memory use.' },
        { k: 'When to use them', x: ['Sanitizers make the program slower, so use them while developing and in tests, not in the final release.', 'Many teams build every test with them.'] },
        { tf: 'Sanitizers are usually left on in the program you ship to users.', a: false, y: 'They slow the program down. Use them in development and tests.' },
        { match: [['-fsanitize=address', 'bad memory use'], ['-fsanitize=undefined', 'undefined behaviour'], ['-g', 'line numbers in reports'], ['heap-buffer-overflow', 'read or write past the end']] },
        { fill: 'g++ -g -fsanitize=___ main.cpp -o app', p: 'Turn on the address sanitizer', a: 'address', w: ['memory', 'all', 'safe'], y: 'The flag is -fsanitize=address.' },
        { build: 'g++ -g -fsanitize=address main.cpp -o app', p: 'Build app with debug information and the address sanitizer' },
        { type: 'g++ -g -fsanitize=undefined main.cpp', p: 'Build main.cpp with debug information and the undefined behaviour sanitizer' }
      ] }
    ] },
    { t: 'Writing tests', d: 'Check your code automatically with GoogleTest and CTest.', lessons: [
      { t: 'Why test?', s: [
        { k: 'Checks that run themselves', x: ['A test is code that runs your code and checks the answer. Run the tests after every change, and you know at once if something broke.'] },
        { k: 'A test by hand', x: ['The simplest test compares a result with the answer you expect, and reports if they differ.'], c: 'int add_tax(int pence) { return pence * 120 / 100; }\n// in main\nif (add_tax(100) == 120) {\n  std::cout << "pass";\n} else {\n  std::cout << "FAIL";\n}', o: 'pass' },
        { out: 'if (add_tax(50) == 60) {\n  std::cout << "pass";\n} else {\n  std::cout << "FAIL";\n}', p: 'add_tax is the function from the card. What does this print?', a: 'pass', w: ['FAIL', '60', 'Nothing'], y: '50 times 120 over 100 is 60.' },
        { out: 'std::cout << (add_tax(10) == 11);', p: 'add_tax is the function from the card. What does this print?', a: '0', w: ['1', '12', '11'], y: 'add_tax(10) is 12, not 11.' },
        { q: 'What is the main gain of tests that run themselves?', a: 'You learn at once when a change breaks something', w: ['The program runs faster', 'You never need to read code', 'The compiler skips checks'], y: 'They catch breakages the moment they happen.' },
        { k: 'Test small pieces', x: ['Test single functions and classes, not just the whole program. That is why the work lives in functions and a library, not in main.'] },
        { tf: 'Code buried inside main is easy to test on its own.', a: false, y: 'Put it in a function or class, and the test can call it.' },
        { q: 'A test fails after you change one function. Where is the bug most likely?', a: 'In the change you just made', w: ['In the test framework', 'In the compiler', 'In main.cpp\'s includes'], y: 'It passed before the change.' },
        { match: [['test', 'code that checks other code'], ['expected value', 'the answer you know is right'], ['pass', 'the result matched'], ['fail', 'the result did not match']] },
        { build: 'if (add_tax(100) == 120) {', p: 'Start an if that checks add_tax(100) gives 120' },
        { fill: 'if (add_tax(100) ___ 120) {', p: 'Compare the result with 120', a: '==', w: ['=', '!=', '+='], y: '== compares; = would assign.' }
      ] },
      { t: 'GoogleTest', s: [
        { k: 'A test framework', x: ['GoogleTest is a widely used C++ test library. Each TEST has a group name and a test name. EXPECT_EQ checks two values are equal.'], c: '#include <gtest/gtest.h>\n#include "price.h"\n\nTEST(Price, AddsTax) {\n  EXPECT_EQ(add_tax(100), 120);\n  EXPECT_EQ(add_tax(0), 0);\n}' },
        { q: 'In TEST(Price, AddsTax), what is AddsTax?', a: 'The name of this test', w: ['The function being tested', 'The expected value', 'A header'], y: 'Price is the group, AddsTax is the test.' },
        { fill: '___(add_tax(100), 120);', p: 'Check that add_tax(100) equals 120', a: 'EXPECT_EQ', w: ['assert', 'TEST', 'CHECK'], y: 'EXPECT_EQ compares two values.' },
        { k: 'Running it', x: ['The test program prints a line per test. A failure shows both values.'], c: '[ RUN      ] Price.AddsTax\nprice_test.cpp:5: Failure\nExpected equality of these values:\n  add_tax(100)\n    Which is: 121\n  120\n[  FAILED  ] Price.AddsTax (0 ms)' },
        { q: 'In the card\'s output, what did add_tax(100) give?', a: '121', w: ['120', '100', '0'], y: 'Which is: 121 shows the real value; 120 was expected.' },
        { k: 'More checks', x: ['EXPECT_TRUE(x) and EXPECT_FALSE(x) check that x is true or false. EXPECT_THROW(code, type) checks that code throws that exception.', 'ASSERT_EQ, ASSERT_TRUE and ASSERT_FALSE work like the EXPECT_ versions, but stop this test at once if they fail.'], c: 'TEST(Account, RejectsNegative) {\n  Account a;\n  EXPECT_THROW(a.withdraw(-5), std::invalid_argument);\n  EXPECT_TRUE(a.empty());\n}' },
        { match: [['EXPECT_EQ(a, b)', 'a equals b, carry on if not'], ['ASSERT_EQ(a, b)', 'a equals b, stop this test if not'], ['EXPECT_TRUE(x)', 'x is true'], ['EXPECT_THROW(code, type)', 'code throws that exception']] },
        { q: 'v must not be empty before the test reads v[0]. Which check fits?', a: 'ASSERT_FALSE(v.empty());', w: ['EXPECT_FALSE(v.empty());', 'EXPECT_EQ(v[0], 0);', 'No check is needed'], y: 'ASSERT stops the test, so v[0] is never read on an empty vector.' },
        { bug: ['TEST(Price, AddsTax) {', '  EXPECT_EQ(add_tax(100) 120);', '}'], a: 1, y: 'The two values need a comma between them.' },
        { tf: 'EXPECT_EQ carries on running the test after a failure.', a: true, y: 'It records the failure and continues. ASSERT_EQ stops.' },
        { build: 'EXPECT_EQ(add_tax(100), 120);', p: 'Check that add_tax(100) gives 120' }
      ] },
      { t: 'Choosing test cases', s: [
        { k: 'Normal cases', x: ['Start with ordinary inputs where you know the answer, worked out by hand rather than by running the code.'] },
        { q: 'Where should the expected value in a test come from?', a: 'Worked out by hand or from a trusted source', w: ['Whatever the code prints now', 'A random number', 'The longest possible value'], y: 'Copying the current output would also copy any bug.' },
        { k: 'Edge cases', x: ['Bugs hide at the edges: an empty list, one item, zero, negative numbers, the largest value, an empty string.'], c: 'int biggest(const std::vector<int>& v) {\n  int best = 0;\n  for (int x : v) { if (x > best) { best = x; } }\n  return best;\n}\n// in main\nstd::cout << biggest({3, 9, 4});', o: '9' },
        { out: 'std::cout << biggest({-5, -2, -8});', p: 'biggest is the function from the card. What does this print?', a: '0', w: ['-2', '-8', '-5'], y: 'best starts at 0, which is bigger than every value here. That is a bug.' },
        { q: 'Which test case finds the bug in biggest?', a: 'A list of only negative numbers', w: ['{3, 9, 4}', '{1, 2, 3}', '{100}'], y: 'With all values below 0, the starting 0 wins.' },
        { bug: ['int biggest(const std::vector<int>& v) {', '  int best = 0;', '  for (int x : v) { if (x > best) { best = x; } }', '  return best;', '}'], a: 1, y: 'Start from the first value: int best = v[0]; (after checking v is not empty).' },
        { k: 'Errors are cases too', x: ['Test that bad input is refused: the function throws, or returns std::nullopt. A test for each rule you rely on.'] },
        { match: [['{}', 'empty list'], ['{7}', 'a single item'], ['{-5, -2}', 'negative numbers'], ['""', 'empty string']] },
        { tf: 'One passing test proves a function has no bugs.', a: false, y: 'Tests only check the cases you wrote. Pick them well.' },
        { fill: 'int best = v[___];', p: 'Start best from the first value of v', a: '0', w: ['1', 'v.size()', '-1'], y: 'Index 0 is the first value.' },
        { build: 'EXPECT_EQ(biggest({7}), 7);', p: 'Check that biggest of a list holding only 7 is 7' }
      ] },
      { t: 'Tests in the build', s: [
        { k: 'GoogleTest with CMake', x: ['find_package finds GoogleTest, installed with vcpkg or your system. Link the test to your library and GTest::gtest_main, which supplies main.', 'gtest_discover_tests tells CTest about every TEST.'], c: 'enable_testing()\nfind_package(GTest REQUIRED)\nadd_executable(price_test tests/price_test.cpp)\ntarget_link_libraries(price_test PRIVATE shoplib GTest::gtest_main)\ninclude(GoogleTest)\ngtest_discover_tests(price_test)' },
        { q: 'Why link GTest::gtest_main?', a: 'It supplies a main that runs every TEST', w: ['It is the program\'s real main', 'It turns on warnings', 'It is needed for vectors'], y: 'Test files do not write their own main.' },
        { fill: 'target_link_libraries(price_test PRIVATE shoplib ___)', p: 'Also link GoogleTest\'s ready-made main', a: 'GTest::gtest_main', w: ['GTest', 'main', 'gtest.h'], y: 'GTest::gtest_main brings GoogleTest and a main.' },
        { k: 'Running with CTest', x: ['After building, ctest runs every test and prints a summary.'], c: 'cmake --build build\nctest --test-dir build\n...\n100% tests passed, 0 tests failed out of 4' },
        { q: 'What does 100% tests passed, 0 tests failed out of 4 tell you?', a: 'All four tests passed', w: ['No tests ran', 'Four tests failed', 'The build failed'], y: 'Every registered test ran and passed.' },
        { type: 'ctest --test-dir build', p: 'Run every test in the build folder' },
        { k: 'Test every time', x: ['Run the tests before every commit. Many teams also run them on a server for every change pushed, called continuous integration, or CI.'] },
        { tf: 'Continuous integration runs the tests automatically for each change pushed.', a: true, y: 'Breakages are caught before they reach everyone else.' },
        { match: [['find_package(GTest REQUIRED)', 'find GoogleTest'], ['gtest_discover_tests', 'tell CTest about each TEST'], ['ctest', 'run all registered tests'], ['CI', 'tests run on a server for every change']] },
        { build: 'find_package(GTest REQUIRED)', p: 'Make CMake find GoogleTest, and stop if it is missing' },
        { q: 'Which command builds the project before running ctest?', a: 'cmake --build build', w: ['ctest --build', 'g++ build', 'gtest build'], y: 'Build first, then run the tests.' }
      ] }
    ] },
    { t: 'Refactoring', d: 'Change how code is written without changing what it does.', lessons: [
      { t: 'Extract a function', s: [
        { k: 'What refactoring is', x: ['Refactoring changes the shape of code without changing what it does. The aim is code that is easier to read and to change.', 'Have tests first, so you can prove nothing broke.'] },
        { q: 'After a refactor, what should the program\'s output be?', a: 'Exactly the same as before', w: ['Faster to print', 'Shorter', 'Different but better'], y: 'Refactoring changes the code, not the behaviour.' },
        { k: 'Give a block a name', x: ['When a few lines do one job, move them into a function with a name that says the job. The calling code then reads like a sentence.'], c: 'double average(const std::vector<int>& v) {\n  double sum = 0;\n  for (int x : v) { sum += x; }\n  return sum / v.size();\n}\n// in main\nstd::cout << average({2, 4, 9});', o: '5' },
        { out: 'std::cout << average({1, 2});', p: 'average is the function from the card. What does this print?', a: '1.5', w: ['1', '2', '3'], y: 'sum is a double, so 3 over 2 is 1.5.' },
        { out: 'std::vector<int> a = {10, 20};\nstd::vector<int> b = {3, 3, 3};\nstd::cout << average(a) + average(b);', p: 'average is the function from the card. What does this print?', a: '18', w: ['15', '39', '9'], y: '15 add 3 is 18.' },
        { q: 'Which name best fits a function that checks whether a password is long enough?', a: 'is_long_enough', w: ['check', 'f', 'do_stuff'], y: 'The name should say what it answers.' },
        { k: 'Reused at once', x: ['Once extracted, the same job can be used in many places, and a fix in one place fixes them all.'] },
        { tf: 'A bug in an extracted function needs fixing in every place that calls it.', a: false, y: 'Fix it once in the function, and every caller gets the fix.' },
        { match: [['refactor', 'change the shape, not the behaviour'], ['extract a function', 'give a block of lines a name'], ['tests', 'prove nothing broke'], ['a good name', 'says the job']] },
        { fill: 'double ___(const std::vector<int>& v) {', p: 'Name the function that works out the mean of v', a: 'average', w: ['v', 'loop', 'sum_loop2'], y: 'The name says what it gives back.' },
        { build: 'std::cout << average(v);', p: 'Print the average of v' }
      ] },
      { t: 'Names and magic numbers', s: [
        { k: 'Magic numbers', x: ['A bare number like 0.2 in the middle of code leaves readers guessing. Give it a name with constexpr. Then changing it means changing one line.'], c: 'constexpr double vat_rate = 0.2;\ndouble with_vat(double price) {\n  return price * (1 + vat_rate);\n}\n// in main\nstd::cout << with_vat(50);', o: '60' },
        { out: 'std::cout << with_vat(10) - 10;', p: 'with_vat is the function from the card. What does this print?', a: '2', w: ['10', '12', '0.2'], y: '10 with VAT is 12, take away 10 is 2.' },
        { q: 'Why replace 0.2 with vat_rate?', a: 'Readers see what it means, and it changes in one place', w: ['constexpr numbers are more exact', 'The compiler needs names', 'It makes the program smaller'], y: 'A name explains and centralises the value.' },
        { k: 'Clear names', x: ['Rename vague names like d, tmp or data to say what they hold: days_left, total_pence, scores. Functions say what they do: load_scores, not process.'] },
        { q: 'Which is the clearest name for the number of days until a deadline?', a: 'days_left', w: ['d', 'x2', 'temp'], y: 'It says exactly what it holds.' },
        { bug: ['double area(double r) {', '  return 3.14159 * r * r;', '}', 'double edge(double r) {', '  return 2 * 3.14 * r;', '}'], a: 4, y: 'Two different values of pi. A named constant would have kept them the same.' },
        { k: 'Standard constants', x: ['Since C++20, <numbers> has std::numbers::pi, so you need not type it yourself.'], c: 'std::cout << std::round(std::numbers::pi * 100);', o: '314' },
        { tf: 'constexpr means the value is fixed and known when compiling.', a: true, y: 'It cannot change while running.' },
        { match: [['magic number', 'a bare value with no name'], ['constexpr', 'a named value fixed when compiling'], ['std::numbers::pi', 'pi from <numbers>'], ['days_left', 'a clear variable name']] },
        { build: 'constexpr double vat_rate = 0.2;', p: 'Name the VAT rate 0.2 as a constant' },
        { fill: '___ double vat_rate = 0.2;', p: 'Make vat_rate a constant known when compiling', a: 'constexpr', w: ['static', 'auto', 'var'], y: 'constexpr makes a fixed value known when compiling.' }
      ] },
      { t: 'Early returns', s: [
        { k: 'Deep nesting', x: ['Ifs inside ifs inside ifs are hard to follow. Check the bad cases first and return early. The main work is then left at the top level.'], c: 'std::string grade(int score) {\n  if (score < 0) { return "invalid"; }\n  if (score >= 70) { return "pass"; }\n  return "try again";\n}\n// in main\nstd::cout << grade(80) << " " << grade(-1);', o: 'pass invalid' },
        { out: 'std::cout << grade(40);', p: 'grade is the function from the card. What does this print?', a: 'try again', w: ['pass', 'invalid', 'Nothing'], y: '40 is not below 0 and not 70 or more.' },
        { out: 'std::cout << grade(70);', p: 'grade is the function from the card. What does this print?', a: 'pass', w: ['try again', 'invalid', '70'], y: '70 >= 70 is true.' },
        { k: 'Guard clauses', x: ['A check at the top that returns or throws for a bad case is called a guard clause. After the guards, the rest of the function can trust its input.'], c: 'double safe_divide(double a, double b) {\n  if (b == 0) { throw std::invalid_argument("divide by zero"); }\n  return a / b;\n}\n// in main\nstd::cout << safe_divide(9, 2);', o: '4.5' },
        { out: 'try {\n  safe_divide(1, 0);\n} catch (const std::invalid_argument& e) {\n  std::cout << e.what();\n}', p: 'safe_divide is the function from the card. What does this print?', a: 'divide by zero', w: ['0', 'inf', 'Nothing'], y: 'The guard throws before any dividing happens.' },
        { q: 'What is a guard clause?', a: 'A check at the top that leaves early for a bad case', w: ['A try block around main', 'A comment that explains code', 'A private member'], y: 'It guards the rest of the function.' },
        { tf: 'Early returns usually make functions more deeply nested.', a: false, y: 'They remove nesting by dealing with special cases first.' },
        { bug: ['int first(const std::vector<int>& v) {', '  if (v.empty()) { return v[0]; }', '  return v[0];', '}'], a: 1, y: 'The guard reads v[0] exactly when v is empty. Throw or return a safe value there instead.' },
        { fill: 'if (b == 0) { ___ std::invalid_argument("divide by zero"); }', p: 'Refuse to divide by zero', a: 'throw', w: ['return', 'catch', 'assert'], y: 'throw sends the error out to the caller.' },
        { build: 'if (score < 0) { return "invalid"; }', p: 'Write a guard that returns invalid for a negative score' }
      ] },
      { t: 'Removing repetition', s: [
        { k: 'Do not repeat yourself', x: ['When the same lines appear in several places, a change must be made in all of them, and one is easily missed. Pull them into one function.'], c: 'void print_row(const std::string& name, int score) {\n  std::cout << name << ": " << score << "\\n";\n}\n// in main\nprint_row("Ada", 12);\nprint_row("Leo", 9);', o: 'Ada: 12\nLeo: 9' },
        { out: 'print_row("Zoe", 30);', p: 'print_row is the function from the card. What does this print?', a: 'Zoe: 30', w: ['Zoe 30', 'Zoe:30', '30: Zoe'], y: 'Name, colon, space, score.' },
        { k: 'Loops and data', x: ['Repeated lines that differ only in a value often become a loop over a list of values.'], c: 'std::vector<std::pair<std::string, int>> rows = {{"Sam", 4}, {"Mia", 7}};\nfor (const auto& [name, score] : rows) {\n  print_row(name, score);\n}', o: 'Sam: 4\nMia: 7' },
        { out: 'std::vector<std::pair<std::string, int>> rows = {{"Kodo", 1}};\nfor (const auto& [name, score] : rows) {\n  print_row(name, score + 1);\n}', p: 'print_row is the function from the first card. What does this print?', a: 'Kodo: 2', w: ['Kodo: 1', 'Kodo: 11', 'Nothing'], y: 'score + 1 is 2.' },
        { q: 'Why is repeated code risky?', a: 'A change may be made in one copy and missed in another', w: ['It runs slower', 'Compilers reject it', 'It uses more headers'], y: 'Copies drift apart over time.' },
        { k: 'Small steps', x: ['Refactor in small steps and run the tests after each one. If a test fails, the last small step is the cause, and it is easy to undo.'] },
        { tf: 'Refactoring in small steps with tests in between makes mistakes easy to find.', a: true, y: 'Only one small change could have caused a failure.' },
        { match: [['repeated lines', 'pull into a function'], ['lines that differ by a value', 'loop over a list'], ['small steps', 'easy to undo'], ['tests after each step', 'proof nothing broke']] },
        { bug: ['void show_total(int a) {', '  std::cout << "Total: " << a << "\\n";', '}', 'void show_sum(int b) {', '  std::cout << "Total: " << b << "\\n";', '}'], a: 3, y: 'show_sum repeats show_total exactly. Remove it and call show_total.' },
        { build: 'print_row("Ada", 12);', p: 'Use print_row to show Ada with 12' },
        { fill: 'for (const auto& [name, score] ___ rows) {', p: 'Loop over every pair in rows', a: ':', w: ['in', ';', '='], y: 'A range-based for uses a colon.' }
      ] }
    ] },
    { t: 'Tools of the trade', d: 'Warnings, formatting, static analysis and build types.', lessons: [
      { t: 'Compiler warnings', s: [
        { k: 'Turn warnings on', x: ['By default compilers stay quiet about many likely mistakes. -Wall and -Wextra turn on lots of useful warnings with g++ and clang++.'], c: 'g++ -std=c++20 -Wall -Wextra main.cpp -o app\nmain.cpp:4:7: warning: unused variable \'count\' [-Wunused-variable]' },
        { q: 'What do -Wall -Wextra do?', a: 'Turn on many warnings about likely mistakes', w: ['Make the program faster', 'Build every file in the folder', 'Hide all warnings'], y: 'They make the compiler point out risky code.' },
        { k: 'Common warnings', x: ['Unused variables, comparing a signed int with an unsigned size, and a function that can end without returning a value are all frequent warnings.'], c: 'main.cpp:6:21: warning: comparison of integer expressions of different signedness:\n \'int\' and \'std::vector<int>::size_type\' [-Wsign-compare]' },
        { bug: ['int sign(int x) {', '  if (x > 0) { return 1; }', '  if (x < 0) { return -1; }', '}'], a: 3, y: 'When x is 0 the function ends with no return. -Wall warns about this.' },
        { bug: ['int total(const std::vector<int>& v) {', '  int unused = 0;', '  int sum = 0;', '  for (int x : v) { sum += x; }', '  return sum;', '}'], a: 1, y: 'unused is never used. The compiler warns: unused variable.' },
        { k: 'Warnings as errors', x: ['-Werror turns every warning into an error, so nobody can ignore them. Many projects use it so the build stays clean.', 'In CMake: target_compile_options(app PRIVATE -Wall -Wextra -Werror).'] },
        { tf: '-Werror makes the build fail if there is any warning.', a: true, y: 'Warnings become errors.' },
        { fill: 'g++ -Wall -Wextra ___ main.cpp -o app', p: 'Make every warning stop the build', a: '-Werror', w: ['-Wnone', '-O2', '-g'], y: '-Werror treats warnings as errors.' },
        { match: [['-Wall', 'many common warnings'], ['-Wextra', 'even more warnings'], ['-Werror', 'warnings stop the build'], ['-Wsign-compare', 'signed and unsigned compared']] },
        { build: 'g++ -Wall -Wextra main.cpp -o app', p: 'Build app with the common warnings on' },
        { type: 'target_compile_options(app PRIVATE -Wall)', p: 'In CMake, turn on -Wall for app' }
      ] },
      { t: 'clang-format', s: [
        { k: 'One style, no arguments', x: ['clang-format rewrites the layout of your code: spaces, brackets and line breaks. The whole team gets one style, and nobody argues about it.'], c: 'clang-format -i src/main.cpp' },
        { q: 'What does clang-format change?', a: 'Only the layout, not what the code does', w: ['Variable names', 'Which functions are called', 'The compiler used'], y: 'It moves spaces and line breaks around.' },
        { k: 'The .clang-format file', x: ['A file called .clang-format at the top of the project sets the style. It can start from a known style, then change a few settings.'], c: 'BasedOnStyle: Google\nIndentWidth: 2\nColumnLimit: 100' },
        { q: 'Where does the .clang-format file usually go?', a: 'At the top of the project', w: ['In every function', 'Inside main.cpp', 'In the build folder'], y: 'clang-format looks upwards from each file for it.' },
        { k: 'Before formatting', x: ['Messy layout is hard to read, even if it works.'], c: 'int add(int a,int b){return a+b;}' },
        { k: 'After formatting', x: ['The same code after clang-format with the Google style.'], c: 'int add(int a, int b) { return a + b; }' },
        { tf: 'clang-format can change what a program prints.', a: false, y: 'It only changes layout.' },
        { q: 'What does -i do in clang-format -i main.cpp?', a: 'Changes the file in place', w: ['Shows information only', 'Ignores the file', 'Imports a style'], y: 'Without -i it prints the result instead.' },
        { match: [['clang-format', 'tidies the layout'], ['-i', 'change the file in place'], ['.clang-format', 'the style settings'], ['BasedOnStyle', 'start from a known style']] },
        { type: 'clang-format -i src/main.cpp', p: 'Format src/main.cpp in place' },
        { build: 'clang-format -i src/main.cpp', p: 'Tidy the layout of src/main.cpp, changing the file' },
        { q: 'Why do teams agree on one style with clang-format?', a: 'Code looks the same everywhere and nobody argues about layout', w: ['It makes programs faster', 'The compiler needs it', 'It finds bugs'], y: 'One style, applied by a tool, ends layout debates.' }
      ] },
      { t: 'clang-tidy', s: [
        { k: 'A second pair of eyes', x: ['clang-tidy reads your code and points out bugs, old-fashioned code and risky habits. Each warning names the check that found it.'], c: 'clang-tidy src/main.cpp -- -std=c++20\nmain.cpp:8:12: warning: use nullptr [modernize-use-nullptr]\n  int* p = NULL;\n           ^~~~\n           nullptr' },
        { q: 'In [modernize-use-nullptr], what is modernize-use-nullptr?', a: 'The name of the check that found it', w: ['A compiler flag', 'The file name', 'A header'], y: 'Each warning says which check fired.' },
        { bug: ['int* p = NULL;', 'if (p == NULL) {', '  std::cout << "empty";', '}'], a: 0, y: 'Modern C++ uses nullptr. clang-tidy suggests it for both lines; fix the first.' },
        { k: 'Choosing checks', x: ['A .clang-tidy file lists which groups of checks to run, such as bugprone-*, modernize-* and performance-*.'], c: 'Checks: \'bugprone-*,modernize-*,performance-*\'' },
        { match: [['bugprone-*', 'likely bugs'], ['modernize-*', 'old-fashioned code with a newer way'], ['performance-*', 'code that wastes time'], ['.clang-tidy', 'which checks to run']] },
        { q: 'A function takes a std::string by value but only reads it. Which group would likely warn?', a: 'performance-*', w: ['modernize-*', 'clang-format', '-Werror'], y: 'An unneeded copy wastes time; const & avoids it.' },
        { k: 'Static analysis', x: ['Tools that study code without running it are called static analysis. They catch some bugs tests miss, but they also raise false alarms, so read each warning with care.'] },
        { tf: 'clang-tidy runs your program to find bugs.', a: false, y: 'It reads the code without running it.' },
        { tf: 'Static analysis warnings are always real bugs.', a: false, y: 'Some are false alarms. Read each one and decide.' },
        { fill: 'int* p = ___;', p: 'Make p a pointer to nothing, the modern way', a: 'nullptr', w: ['NULL', '0', 'void'], y: 'nullptr is the C++ null pointer.' },
        { build: 'clang-tidy src/main.cpp', p: 'Run clang-tidy on src/main.cpp' }
      ] },
      { t: 'Build types and flags', s: [
        { k: 'Debug and release', x: ['A debug build keeps line numbers and skips optimisation, so the debugger works well. A release build is optimised to run fast.'], c: 'cmake -B build -DCMAKE_BUILD_TYPE=Debug\ncmake -B build-release -DCMAKE_BUILD_TYPE=Release' },
        { q: 'Which build type do you use while hunting a bug with gdb?', a: 'Debug', w: ['Release', 'Neither', 'Both at once'], y: 'Debug keeps the line numbers and the code close to what you wrote.' },
        { k: 'Optimisation flags', x: ['With g++ directly: -O0 means no optimisation, -O2 is a common setting for fast code. -g adds debug information. Release builds in CMake use -O3 by default.'] },
        { match: [['-O0', 'no optimisation'], ['-O2', 'common fast setting'], ['-g', 'debug information'], ['-DCMAKE_BUILD_TYPE=Release', 'an optimised CMake build']] },
        { q: 'A program is slow to run. Before measuring speed, what should you check?', a: 'That it is a release, optimised build', w: ['That it has -g', 'That warnings are off', 'That it uses clang-format'], y: 'A debug build can be many times slower.' },
        { k: 'Choosing the standard', x: ['-std=c++20 tells g++ which C++ standard to follow. In CMake, set it once for the project.'], c: 'set(CMAKE_CXX_STANDARD 20)\nset(CMAKE_CXX_STANDARD_REQUIRED ON)' },
        { bug: ['# src/main.cpp uses std::format', 'cmake_minimum_required(VERSION 3.20)', 'project(shop CXX)', 'set(CMAKE_CXX_STANDARD 11)', 'add_executable(shop src/main.cpp)'], a: 3, y: 'Standard 11 is too old for code that uses std::format or <=>. Set 20.' },
        { tf: 'A bug can appear only in the release build because optimisation changes how code runs.', a: true, y: 'Often it is undefined behaviour that the debug build happened to hide.' },
        { fill: 'set(CMAKE_CXX_STANDARD ___)', p: 'Use C++20 for the project', a: '20', w: ['c++20', '2020', '-std=20'], y: 'CMake takes just the number.' },
        { build: 'cmake -B build -DCMAKE_BUILD_TYPE=Release', p: 'Set up an optimised build in the folder build' },
        { type: 'g++ -std=c++20 -O2 main.cpp -o app', p: 'Build app with C++20 and the -O2 setting' }
      ] }
    ] }
  ]
});

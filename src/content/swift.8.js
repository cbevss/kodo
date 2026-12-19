'use strict';
K.section('swift', {
  t: 'Quality', d: 'Read error messages, debug with a method, write tests, refactor safely and use Swift\'s tools.',
  units: [
    { t: 'Reading error messages', d: 'Turn the compiler\'s messages and crash reports into fixes.', lessons: [
      { t: 'Where the problem is', s: [
        { k: 'The shape of an error', x: ['Before a program runs, the Swift compiler checks it. When it finds a problem it prints a message that starts with the file, the line and the column.', 'Read it left to right: where, then error or warning, then what is wrong.'], c: 'main.swift:3:7: error: cannot find \'scroe\' in scope\nprint(scroe)\n      ^~~~~' },
        { q: 'In main.swift:3:7, what does the 3 mean?', a: 'The line number', w: ['The column', 'The number of errors', 'The Swift version'], y: 'The numbers are line, then column.' },
        { q: 'In main.swift:3:7, what does the 7 mean?', a: 'The column, how far along the line', w: ['The line number', 'How many times it failed', 'The error code'], y: 'The second number is the column, and the ^ mark points at it.' },
        { k: 'cannot find in scope', x: ['cannot find \'x\' in scope means Swift has no name x here. Usually it is a typo, a name made inside another block, or a missing import.'], c: 'let score = 10\nprint(scroe)\n// error: cannot find \'scroe\' in scope' },
        { bug: ['let total = 5', 'let bonus = 2', 'print(totl + bonus)'], a: 2, y: 'totl is a typo for total, so Swift reports cannot find \'totl\' in scope.' },
        { q: 'The error says cannot find \'Date\' in scope. What is most likely missing?', a: 'import Foundation', w: ['A semicolon', 'A return', 'A second Date'], y: 'Date comes from Foundation, so the file must import it.' },
        { k: 'Names made inside a block', x: ['A name made inside curly brackets only exists inside them. Using it after the closing bracket gives the same error.'], c: 'if true {\n  let message = "Hi"\n}\nprint(message) // cannot find \'message\' in scope' },
        { bug: ['for n in 1...3 {', '  let doubled = n * 2', '}', 'print(doubled)'], a: 3, y: 'doubled only exists inside the loop, so it cannot be found after it.' },
        { tf: 'The first error in a list is often the one to fix first, since it can cause the others.', a: true, y: 'One mistake can confuse the compiler about later lines.' },
        { match: [['main.swift', 'the file'], ['3', 'the line'], ['7', 'the column'], ['error:', 'must be fixed before running']] },
        { build: 'print(score)', p: 'Fix print(scroe) so it prints the constant score' }
      ] },
      { t: 'Type errors', s: [
        { k: 'cannot convert value', x: ['Swift checks that every value has the type it should. cannot convert value of type \'String\' to specified type \'Int\' means text was given where a number was promised.'], c: 'let age: Int = "7"\n// error: cannot convert value of type \'String\'\n//        to specified type \'Int\'' },
        { q: 'What is the fix for let age: Int = "7"?', a: 'Write let age: Int = 7, with no quote marks', w: ['Add a semicolon', 'Write var instead of let', 'Write Int twice'], y: '"7" is text. 7 is a number.' },
        { k: 'Operators and types', x: ['binary operator \'+\' cannot be applied to operands of type \'Int\' and \'String\' means the two sides of + do not match. Convert one side first.'], c: 'let count = 3\nprint("Items: " + count) // error\nprint("Items: " + String(count)) // fine\nprint("Items: \\(count)") // also fine' },
        { bug: ['let lives = 3', 'let label = "Lives: " + lives', 'print(label)'], a: 1, y: 'A String and an Int cannot be joined with +. Use String(lives) or interpolation.' },
        { k: 'missing return', x: ['missing return in global function expected to return \'Int\' means some path through the function ends without handing back a value.'], c: 'func sign(_ n: Int) -> Int {\n  if n > 0 { return 1 }\n  if n < 0 { return -1 }\n} // error: missing return' },
        { q: 'In the card, which value of n reaches the end with no return?', a: '0', w: ['1', '-1', 'Every value'], y: '0 is neither above nor below 0, so neither if returns.' },
        { k: 'let constants', x: ['cannot assign to value: \'total\' is a \'let\' constant means you tried to change a constant. If it really must change, make it var.'], c: 'let total = 0\ntotal = 5\n// error: cannot assign to value: \'total\' is a \'let\' constant' },
        { bug: ['let count = 0', 'for _ in 1...3 {', '  count += 1', '}'], a: 2, y: 'count is a let constant, so it cannot be changed. Make it var.' },
        { match: [['cannot find in scope', 'unknown name, often a typo'], ['cannot convert value', 'wrong type given'], ['missing return', 'a path hands back nothing'], ['is a let constant', 'tried to change a constant']] },
        { q: 'The error says missing argument label \'name:\' in call. What is wrong?', a: 'The call left out the label name:', w: ['The function has no parameters', 'name is misspelt in the function', 'The call has too many brackets'], y: 'Labels from the function must be written in the call.' },
        { tf: 'A type error stops the program from being built at all.', a: true, y: 'Errors must be fixed before Swift will produce a program.' },
        { build: 'let label = "Lives: " + String(lives)', p: 'Join the text Lives: and the Int lives into label' }
      ] },
      { t: 'Optionals and warnings', s: [
        { k: 'Must be unwrapped', x: ['value of optional type \'Int?\' must be unwrapped to a value of type \'Int\' means an optional was used where a plain value is needed. Unwrap it with if let, guard let or ??.'], c: 'let n = Int("5")\nprint(n + 1)\n// error: value of optional type \'Int?\' must be\n// unwrapped to a value of type \'Int\'\nprint((n ?? 0) + 1) // fine' },
        { bug: ['let ages = ["Ada": 36]', 'let age = ages["Ada"]', 'print(age * 2)'], a: 2, y: 'A dictionary lookup gives an optional, so age must be unwrapped first.' },
        { q: 'Which line fixes print(n + 1) when n is an Int?', a: 'print((n ?? 0) + 1)', w: ['print(n + 1?)', 'print(Int(n) + 1)', 'print(n + "1")'], y: '?? gives a plain Int to add to.' },
        { k: 'Warnings', x: ['A warning does not stop the build, but it points at something odd. Two common ones: a var that never changes, and a value that is never used.'], c: 'var name = "Ada"\n// warning: variable \'name\' was never mutated;\n// consider changing to \'let\' constant\nlet x = 5\n// warning: initialization of immutable value \'x\'\n// was never used' },
        { q: 'What does a warning do to the build?', a: 'The build still works, but the warning points at something to check', w: ['It stops the build', 'It deletes the line', 'It runs the code twice'], y: 'Warnings are advice, but they often reveal real bugs.' },
        { q: 'Swift warns variable \'price\' was never mutated. What should you do?', a: 'Change var price to let price', w: ['Delete price', 'Add price += 0', 'Ignore it forever'], y: 'If it never changes, let says so clearly.' },
        { k: 'Unused results', x: ['result of call to \'sorted()\' is unused is a warning that often hides a real bug: sorted() gives a new array, and nothing kept it.'], c: 'var nums = [3, 1, 2]\nnums.sorted() // warning: result is unused\nprint(nums)   // still [3, 1, 2]' },
        { bug: ['var names = ["Sam", "Ada"]', 'names.sorted()', 'print(names[0])'], a: 1, y: 'The sorted result is thrown away. Use names.sort() or names = names.sorted().' },
        { tf: 'It is good practice to fix warnings rather than leave them.', a: true, y: 'A clean build means a new warning stands out at once.' },
        { match: [['must be unwrapped', 'an optional used as a plain value'], ['never mutated', 'var could be let'], ['never used', 'a value nobody reads'], ['result is unused', 'an answer was thrown away']] },
        { build: 'print((n ?? 0) + 1)', p: 'Print n plus 1, using 0 if n is nil' }
      ] },
      { t: 'Crashes', s: [
        { k: 'Errors while running', x: ['Some mistakes only show up when the program runs. Swift then stops the program at once, which is called a crash, and prints Fatal error with a reason.'], c: 'let nums = [1, 2, 3]\nprint(nums[3])\n// Fatal error: Index out of range' },
        { q: 'Why does nums[3] crash for an array of three items?', a: 'The indexes are 0, 1 and 2, so 3 does not exist', w: ['Arrays cannot hold 3', 'print cannot show numbers', 'The array is a let'], y: 'The last index is always count - 1.' },
        { bug: ['let names = ["Ada", "Sam"]', 'for i in 0...names.count {', '  print(names[i])', '}'], a: 1, y: '0...names.count includes 2, which is past the end. Use 0..<names.count, or loop over names directly.' },
        { k: 'Force unwrapping', x: ['An exclamation mark after an optional forces it open: n! means "I am sure there is a value". If it is nil, the program crashes.', 'Prefer if let, guard let or ??. Force unwrapping is one of the most common causes of crashes.'], c: 'let n = Int("abc")\nprint(n!)\n// Fatal error: Unexpectedly found nil while\n// unwrapping an Optional value' },
        { q: 'What does n! do when n is nil?', a: 'Crashes the program', w: ['Gives 0', 'Gives nil', 'Skips the line'], y: 'Force unwrapping nil is a fatal error.' },
        { out: 'let n = Int("42")\nprint(n! + 1)', a: '43', w: ['Optional(43)', '421', 'A crash'], y: '"42" is a number, so n holds 42 and n! opens it safely.' },
        { k: 'Reading a backtrace', x: ['After a crash, Swift lists the functions that were running, newest first. Find the first line that is your own code: that is where to look.'], c: 'Fatal error: Index out of range\n0  ... in Swift ... _assertionFailure\n1  ... in main average(of:) at main.swift:4\n2  ... in main main at main.swift:9' },
        { q: 'In the backtrace on the card, where should you look first?', a: 'main.swift line 4, in average(of:)', w: ['main.swift line 9', 'Inside the Swift library', 'The first line of the file'], y: 'The newest frame that is your own code is where the bad index was used.' },
        { match: [['Index out of range', 'an array index past the end'], ['Unexpectedly found nil', 'force unwrapped a nil'], ['Division by zero', 'divided an Int by 0'], ['backtrace', 'the functions that were running']] },
        { tf: 'A crash is found by the compiler before the program runs.', a: false, y: 'Crashes happen while the program runs. The compiler catches errors, not crashes.' },
        { build: 'print(nums[nums.count - 1])', p: 'Print the last item of nums by its index' }
      ] }
    ] },
    { t: 'A debugging method', d: 'Find bugs calmly with a method, not by guessing.', lessons: [
      { t: 'A method for bugs', s: [
        { k: 'Four steps', x: ['Guessing wastes time. A calm method works on every bug: make it happen again, find where it goes wrong, work out why, then fix it and check the fix.'], c: '1. Reproduce: make the bug happen on purpose\n2. Narrow down: find the line where it goes wrong\n3. Explain: say why it is wrong\n4. Fix and check: change it, then test again' },
        { q: 'What is the first step when a bug is reported?', a: 'Make the bug happen again on purpose', w: ['Rewrite the whole function', 'Add print everywhere', 'Delete the newest code'], y: 'If you cannot reproduce it, you cannot tell whether you fixed it.' },
        { q: 'Why say out loud, or write down, why the bug happens before fixing it?', a: 'If you cannot explain it, the fix may only hide it', w: ['Swift needs a comment', 'It makes the code faster', 'Bugs disappear when written down'], y: 'Understanding the cause stops the same bug coming back in another form.' },
        { k: 'Narrowing down', x: ['Check the data halfway through the code. If it is already wrong there, the bug is in the first half. If not, in the second. Keep halving, as in binary search.'], c: 'let raw = load()      // check here: right?\nlet clean = tidy(raw) // check here: right?\nlet total = sum(clean) // wrong answer' },
        { q: 'raw is right but clean is already wrong. Where is the bug?', a: 'In tidy', w: ['In load', 'In sum', 'In print'], y: 'The data goes wrong between raw and clean, which is tidy\'s job.' },
        { k: 'Smallest example', x: ['Cut the failing case down until removing anything more makes the bug go away. A tiny example often makes the cause obvious, and it becomes a test.'], c: '// fails: average(of: [all 500 scores])\n// fails: average(of: [3, 4])\n// fails: average(of: [])   <- smallest' },
        { q: 'The bug still happens with an empty array. What has that taught you?', a: 'The code does not handle empty input', w: ['The data file is broken', 'Swift is broken', 'The bug is random'], y: 'The smallest failing case points straight at the cause.' },
        { tf: 'After fixing a bug, you should check the fix by running the failing case again.', a: true, y: 'Only then do you know the fix works.' },
        { tf: 'Changing several things at once is the fastest way to find a bug.', a: false, y: 'Change one thing at a time, or you will not know which change mattered.' },
        { match: [['reproduce', 'make it happen again'], ['narrow down', 'find where it goes wrong'], ['explain', 'say why it is wrong'], ['fix and check', 'change it and test again']] },
        { q: 'A bug only happens sometimes. What should you do before changing any code?', a: 'Find the exact steps or input that make it happen', w: ['Rewrite the function from scratch', 'Add a try! to every call', 'Wait to see if it goes away'], y: 'A reliable way to reproduce it is the base for every later step.' }
      ] },
      { t: 'Printing and dump', s: [
        { k: 'Print with labels', x: ['A quick print shows what values really are at a point. Label each one so the output makes sense.'], c: 'let items = [3, 5]\nlet total = items.reduce(0, +)\nprint("items:", items, "total:", total)', o: 'items: [3, 5] total: 8' },
        { out: 'let name = "Mia"\nlet age = 7\nprint("name:", name, "age:", age)', a: 'name: Mia age: 7', w: ['name:Mia age:7', 'name: name age: age', 'Mia 7'], y: 'print puts a space between each value it is given.' },
        { k: 'Choosing the separator', x: ['print puts a space between values unless you give separator:. terminator: replaces the new line at the end.'], c: 'print("a", "b", "c", separator: "-")\nprint("no new line", terminator: "")\nprint("!")', o: 'a-b-c\nno new line!' },
        { out: 'print(1, 2, 3, separator: ", ")', a: '1, 2, 3', w: ['1 2 3', '1,2,3', '[1, 2, 3]'], y: 'The separator goes between the values.' },
        { out: 'print("Loading", terminator: "...")\nprint("done")', a: 'Loading...done', w: ['Loading\ndone', 'Loading...\ndone', 'Loading done'], y: 'terminator replaces the new line, so done carries on the same line.' },
        { k: 'dump', x: ['dump(value) prints a value with every property on its own line, nested values indented. It is handy for big structs. The first line names the type, with its module, here Greeter, in front.'], c: 'struct Pet { var name: String; var age: Int }\ndump(Pet(name: "Kodo", age: 3))\n// output:\n// ▿ Greeter.Pet\n//   - name: "Kodo"\n//   - age: 3' },
        { q: 'When is dump more useful than print?', a: 'For values with many or nested properties', w: ['For printing a single number', 'For removing a value', 'For writing to a file'], y: 'dump lays every property out on its own line.' },
        { k: 'Clean up after', x: ['Debug prints are temporary. Remove them once the bug is fixed, or they clutter the output and can leak private data. A test is the lasting record of the fix.'], c: 'print("DEBUG total:", total) // remove before committing' },
        { tf: 'Debug prints should usually be removed once the bug is fixed.', a: true, y: 'They clutter output and can reveal data that should stay private.' },
        { bug: ['let total = 9', 'print("total:" total)'], a: 1, y: 'Values given to print are separated by commas: print("total:", total).' },
        { build: 'print("items:", items, "total:", total)', p: 'Print items and total, each with a label' },
        { q: 'What does print put between values by default?', a: 'A single space', w: ['A comma', 'A new line', 'Nothing'], y: 'Unless separator: is given, values are separated by one space.' }
      ] },
      { t: 'assert and precondition', s: [
        { k: 'Checking your own assumptions', x: ['assert(condition, message) stops the program if the condition is false. It states something you believe is always true, and catches the moment it is not.', 'assert only runs in debug builds. Release builds skip it.'], c: 'func average(of nums: [Int]) -> Int {\n  assert(!nums.isEmpty, "average needs numbers")\n  return nums.reduce(0, +) / nums.count\n}' },
        { q: 'What does assert(!nums.isEmpty, "average needs numbers") check?', a: 'That nums is not empty', w: ['That nums is empty', 'That nums is sorted', 'That every number is positive'], y: 'The ! flips isEmpty, so the check is "not empty".' },
        { q: 'What happens to assert in a release build?', a: 'It is skipped', w: ['It stops the program every time', 'It prints a warning', 'It becomes a comment in the file'], y: 'assert is a debug only check, so it costs nothing in release.' },
        { k: 'precondition', x: ['precondition works like assert but also runs in release builds. Use it when carrying on with bad input would do real harm.', 'fatalError("message") always stops the program, for places that should be impossible.'], c: 'func withdraw(_ amount: Int) {\n  precondition(amount > 0, "amount must be positive")\n  // ...\n}' },
        { match: [['assert', 'checks only in debug builds'], ['precondition', 'checks in debug and release'], ['fatalError', 'always stops'], ['throw', 'lets the caller handle it']] },
        { q: 'A user types a bad pin. Which tool is right?', a: 'Throw an error so the program can ask again', w: ['assert', 'precondition', 'fatalError'], y: 'Bad user input is expected. Asserts are for mistakes in your own code.' },
        { k: 'Bugs versus bad input', x: ['Throw errors for things that can go wrong in normal use: missing files, bad input. Use assert and precondition for things that would mean your code has a bug.'], c: '// bad user input  -> throw an error\n// broken promise in your code -> assert or precondition' },
        { q: 'A function is only ever meant to get a sorted array from your own code. How should it check?', a: 'assert that the array is sorted', w: ['Throw an error to the user', 'Print a message and carry on', 'Do not check at all'], y: 'An unsorted array would be a bug in your own code, which is what assert is for.' },
        { bug: ['func setVolume(_ v: Int) {', '  assert(v >= 0 && v <= 10 "volume out of range")', '}'], a: 1, y: 'The condition and message need a comma between them.' },
        { tf: 'precondition still checks in a release build.', a: true, y: 'Unlike assert, precondition is kept in release builds.' },
        { build: 'assert(!nums.isEmpty, "average needs numbers")', p: 'Assert that nums is not empty, with the message average needs numbers' }
      ] },
      { t: 'The debugger', s: [
        { k: 'Pausing a program', x: ['A debugger can pause a running program at a line, called a breakpoint, and let you look at every value. Swift uses a debugger called LLDB. Xcode and VS Code put buttons on top of it.'], c: '(lldb) breakpoint set --file main.swift --line 12\n(lldb) run\nProcess stopped at main.swift:12' },
        { q: 'What is a breakpoint?', a: 'A line where the debugger pauses the program', w: ['A line that crashes on purpose', 'A comment for the compiler', 'A test that fails'], y: 'At a breakpoint you can inspect values before going on.' },
        { k: 'Looking around', x: ['While paused, v shows the local variables, and po prints any expression. bt shows the backtrace: which functions led here.'], c: '(lldb) v total\n(Int) total = 7\n(lldb) po items.count\n3\n(lldb) bt' },
        { q: 'In the card, what was the value of total at the breakpoint?', a: '7', w: ['3', 'Int', '12'], y: 'v total printed (Int) total = 7.' },
        { k: 'Stepping', x: ['n (next) runs one line. s (step) goes into a function call on that line. finish runs to the end of the current function. c (continue) runs until the next breakpoint.'], c: '(lldb) n        // next line\n(lldb) s        // into the call\n(lldb) finish   // out of this function\n(lldb) c        // carry on running' },
        { match: [['n', 'run the next line'], ['s', 'step into a call'], ['c', 'continue to the next breakpoint'], ['po', 'print an expression']] },
        { q: 'You are paused on a line that calls tidy(raw), and you want to see inside tidy. Which command?', a: 's', w: ['n', 'c', 'bt'], y: 's steps into the function call. n would run the whole call and stop after it.' },
        { q: 'Why can a debugger be better than adding prints?', a: 'You can inspect any value at the pause without changing and rebuilding the code', w: ['It fixes bugs by itself', 'It makes programs run faster', 'Prints do not work in Swift'], y: 'You can ask new questions while paused, instead of adding a print and running again.' },
        { tf: 'A breakpoint changes your source code.', a: false, y: 'It is set in the debugger, not written into the file.' },
        { fill: '(lldb) ___ items.count', p: 'Print the value of items.count while paused', a: 'po', w: ['print', 'run', 'bt'], y: 'po prints the value of an expression.' },
        { build: 'breakpoint set --file main.swift --line 12', p: 'Set a breakpoint at line 12 of main.swift in LLDB' }
      ] }
    ] },
    { t: 'Writing tests', d: 'Let code check your code, with Swift Testing and XCTest.', lessons: [
      { t: 'Why tests', s: [
        { k: 'Code that checks code', x: ['A test is a small piece of code that runs your code and checks the answer. Run all the tests after every change and you know at once if something broke.'], c: 'let basket = [Item(name: "Tea", price: 2), Item(name: "Cake", price: 3)]\n// the test checks: total(of: basket) == 5' },
        { q: 'What is the main benefit of tests?', a: 'You find out quickly if a change broke something', w: ['The program runs faster', 'Users see the tests', 'Swift needs them to compile'], y: 'Tests catch mistakes moments after you make them.' },
        { k: 'Where tests live', x: ['In a package, tests go in a test target under Tests. It imports the code being tested with @testable import, which also lets it see internal things.', 'swift test builds everything and runs every test.'], c: 'Shop/\n  Sources/Shop/Item.swift\n  Tests/ShopTests/ItemTests.swift\n\n$ swift test' },
        { q: 'What does @testable import Shop allow?', a: 'The tests can use internal things in Shop, not only public ones', w: ['It makes Shop public', 'It runs Shop', 'It deletes Shop after testing'], y: '@testable opens up internal code to the test target.' },
        { q: 'Which command runs every test in a package?', a: 'swift test', w: ['swift run', 'swift build', 'swift check'], y: 'swift test builds the tests and runs them.' },
        { k: 'Two frameworks', x: ['Swift has two test frameworks. Swift Testing is the modern one, with @Test and #expect. XCTest is the older one, still in many projects. One package can use both.'], c: 'import Testing   // Swift Testing\nimport XCTest    // XCTest' },
        { tf: 'One package can contain both Swift Testing and XCTest tests.', a: true, y: 'They can live side by side, which helps when moving old tests over.' },
        { match: [['Tests/', 'where test code lives'], ['@testable import', 'lets tests see internal code'], ['swift test', 'runs the tests'], ['Swift Testing', 'the modern test framework']] },
        { q: 'You fix a bug. What should you add?', a: 'A test that fails without the fix and passes with it', w: ['A comment saying it is fixed', 'A print statement', 'Nothing, it is fixed'], y: 'The test stops the bug from ever coming back unnoticed.' },
        { build: '@testable import Shop', p: 'Import the Shop module so tests can see its internal code' },
        { tf: 'Tests go in the Sources folder next to the code they test.', a: false, y: 'Tests live in their own test target under Tests.' }
      ] },
      { t: 'Swift Testing', s: [
        { k: '@Test and #expect', x: ['A test is a function marked @Test. Inside, #expect(condition) checks that something is true. If it is false, the test fails and says what the values were.'], c: 'import Testing\n@testable import Shop\n\n@Test func totalAddsPrices() {\n  let basket = [Item(name: "Tea", price: 2), Item(name: "Cake", price: 3)]\n  #expect(total(of: basket) == 5)\n}' },
        { q: 'What does @Test do?', a: 'Marks a function as a test for swift test to run', w: ['Runs the function straight away', 'Makes the function public', 'Hides the function'], y: 'swift test finds and runs every function marked @Test.' },
        { fill: '@Test func emptyBasket() {\n  ___(total(of: []) == 0)\n}', a: '#expect', w: ['assert', 'print', '@expect'], y: '#expect checks a condition in Swift Testing.' },
        { k: 'Reading the result', x: ['When a test passes, swift test says so. When one fails, it shows the expression and the real values. Here total gave 6 instead of 5. The output is trimmed.'], c: 'Test totalAddsPrices() passed after 0.001 seconds.\n\nTest totalAddsPrices() recorded an issue at ItemTests.swift:6:3:\nExpectation failed: (total(of: basket) → 6) == 5' },
        { q: 'In the failure on the card, what did total(of: basket) really give?', a: '6', w: ['5', '11', 'nil'], y: 'The message shows the real value, 6, next to the expected 5.' },
        { k: 'Names and grouping', x: ['A test can have a readable name in quotes. Tests can be grouped in a struct, and each @Test inside runs separately.'], c: 'struct BasketTests {\n  @Test("An empty basket costs nothing")\n  func empty() {\n    #expect(total(of: []) == 0)\n  }\n}' },
        { bug: ['import Testing', '@Test func doubles() {', '  #expect(double(4) = 8)', '}'], a: 2, y: '= stores a value. Comparing needs ==: #expect(double(4) == 8).' },
        { q: 'Why give a test a readable name in quotes?', a: 'So the report explains what failed in plain words', w: ['Swift needs one to run it', 'It makes the test pass', 'To make it private'], y: 'A good name says what behaviour broke.' },
        { tf: 'One #expect that fails makes the whole test fail.', a: true, y: 'A test passes only if every check in it passes.' },
        { build: '#expect(total(of: basket) == 5)', p: 'Check that the total of basket is 5' },
        { q: 'Which line must a Swift Testing file have at the top?', a: 'import Testing', w: ['import XCTest', 'import Foundation', '@Test import'], y: 'import Testing brings in @Test and #expect.' }
      ] },
      { t: 'More kinds of check', s: [
        { k: '#require', x: ['#require is like #expect but stops the test at once if it fails. With an optional, it unwraps it, so the rest of the test can use the value. The test function must be marked throws.'], c: '@Test func parsesNumber() throws {\n  let n = try #require(Int("42"))\n  #expect(n + 1 == 43)\n}' },
        { q: 'What does try #require(Int("42")) give if it succeeds?', a: 'The unwrapped Int 42', w: ['An optional Int', 'true', 'Nothing'], y: '#require unwraps the optional, or stops the test if it is nil.' },
        { q: 'Why is the test in the card marked throws?', a: '#require can throw to stop the test', w: ['Every test must throw', 'Int can throw', 'To make it faster'], y: 'try #require ends the test by throwing when the check fails.' },
        { k: 'Testing errors', x: ['#expect(throws:) checks that some code throws the error you expect. The code goes in a closure.'], c: '@Test func shortPin() {\n  #expect(throws: PinError.tooShort) {\n    try check(pin: "12")\n  }\n}' },
        { q: 'When does the test in the card pass?', a: 'When check(pin: "12") throws PinError.tooShort', w: ['When check hands back 12', 'When nothing is thrown', 'When any error at all is thrown'], y: 'It expects exactly that error.' },
        { k: 'Many inputs, one test', x: ['@Test(arguments:) runs the same test once for each value, so one test covers many cases.'], c: '@Test(arguments: ["1", "22", "333"])\nfunc tooShort(pin: String) {\n  #expect(throws: PinError.tooShort) {\n    try check(pin: pin)\n  }\n}' },
        { q: 'How many times does the test on the card run?', a: '3', w: ['1', '6', '0'], y: 'It runs once for each of the three arguments.' },
        { match: [['#expect', 'checks and carries on'], ['#require', 'checks and stops if it fails'], ['#expect(throws:)', 'checks an error is thrown'], ['@Test(arguments:)', 'runs once per value']] },
        { bug: ['@Test func parses() {', '  let n = try #require(Int("7"))', '  #expect(n == 7)', '}'], a: 0, y: 'try #require can throw, so the test function must be marked throws.' },
        { tf: '#require can unwrap an optional for the rest of the test.', a: true, y: 'If the value is nil, the test stops there.' },
        { build: 'let n = try #require(Int("42"))', p: 'Unwrap Int("42") with #require and store it in n' }
      ] },
      { t: 'XCTest', s: [
        { k: 'The older framework', x: ['XCTest groups tests in a class that inherits from XCTestCase. Each test is a method whose name starts with test.', 'Checks are functions such as XCTAssertEqual.'], c: 'import XCTest\n@testable import Shop\n\nfinal class ShopTests: XCTestCase {\n  func testTotal() {\n    let basket = [Item(name: "Tea", price: 2)]\n    XCTAssertEqual(total(of: basket), 2)\n  }\n}' },
        { q: 'In XCTest, how does a method become a test?', a: 'Its name starts with test', w: ['It is marked @Test', 'It is private', 'It returns Bool'], y: 'XCTest runs every method of an XCTestCase whose name starts with test.' },
        { bug: ['final class ShopTests: XCTestCase {', '  func checkTotal() {', '    XCTAssertEqual(total(of: []), 0)', '  }', '}'], a: 1, y: 'The name must start with test, such as testTotal, or XCTest will not run it.' },
        { k: 'The common checks', x: ['XCTAssertEqual(a, b) checks two values are equal. XCTAssertTrue and XCTAssertFalse check a Bool. XCTAssertNil checks for nil. XCTAssertThrowsError checks that code throws.'], c: 'XCTAssertEqual(double(4), 8)\nXCTAssertTrue(list.isEmpty)\nXCTAssertNil(Int("abc"))\nXCTAssertThrowsError(try check(pin: "1"))' },
        { match: [['XCTAssertEqual', 'two values are equal'], ['XCTAssertTrue', 'a Bool is true'], ['XCTAssertNil', 'a value is nil'], ['XCTAssertThrowsError', 'code throws']] },
        { k: 'A failure message', x: ['A failed XCTAssertEqual shows both values. Here the code gave 6 where 5 was expected.'], c: 'XCTAssertEqual failed: ("6") is not equal to ("5")' },
        { q: 'In the message on the card, which value did the code give?', a: '6', w: ['5', '11', 'Both'], y: 'XCTAssertEqual lists the first value, the one the code produced, then the expected one.' },
        { q: 'Which is the Swift Testing version of XCTAssertEqual(x, 3)?', a: '#expect(x == 3)', w: ['@Test(x == 3)', '#require(x, 3)', 'assert(x == 3)'], y: '#expect takes any condition, so == does the job.' },
        { tf: 'XCTest test classes inherit from XCTestCase.', a: true, y: 'XCTestCase gives the class the testing machinery.' },
        { fill: 'func testDouble() {\n  ___(double(4), 8)\n}', a: 'XCTAssertEqual', w: ['#expect', 'XCTAssertTrue', 'assert'], y: 'XCTAssertEqual takes two values and checks they match.' },
        { build: 'XCTAssertEqual(total(of: basket), 2)', p: 'Check with XCTest that the total of basket is 2' }
      ] },
      { t: 'Good tests', s: [
        { k: 'Arrange, act, assert', x: ['Most good tests have three parts: set up the data, run the code, check the result. Keeping them in that order makes tests easy to read.'], c: '@Test func depositAddsMoney() {\n  var acc = Account()        // arrange\n  acc.deposit(50)            // act\n  #expect(acc.balance == 50) // assert\n}' },
        { q: 'In the card, which line is the act step?', a: 'acc.deposit(50)', w: ['var acc = Account()', '#expect(acc.balance == 50)', '@Test func depositAddsMoney()'], y: 'Act runs the code being tested.' },
        { k: 'Test the edges', x: ['Bugs hide at the edges: empty lists, zero, negative numbers, the first and last item, the largest allowed value. Test those as well as a normal case.'], c: '#expect(average(of: [2, 4]) == 3)   // normal\n#expect(average(of: [5]) == 5)      // one item\n#expect(average(of: []) == 0)       // empty' },
        { q: 'You test a function that takes an age. Which test is most likely to find a bug?', a: 'An age of 0 or a negative age', w: ['An age of 30', 'An age of 31', 'The same age twice'], y: 'Edges such as 0 and negatives are where code most often breaks.' },
        { k: 'One behaviour per test', x: ['Each test should check one behaviour and have a name that says which. When it fails, you know straight away what broke.', 'Tests should not depend on each other or on the order they run in.'], c: '@Test func emptyBasketCostsNothing() { ... }\n@Test func totalAddsEveryPrice() { ... }' },
        { tf: 'A test should be able to run on its own, in any order.', a: true, y: 'Tests that depend on each other fail in confusing ways.' },
        { q: 'Which name is best for a test?', a: 'withdrawMoreThanBalanceThrows', w: ['test1', 'myTest', 'checkStuff'], y: 'The name says exactly what behaviour is being checked.' },
        { q: 'A test sends real emails each time it runs. How should it be changed?', a: 'Pass in a stand-in notifier that records messages', w: ['Run it less often', 'Delete the test', 'Send the emails to yourself'], y: 'A test double, passed in through a protocol, keeps tests fast and safe.' },
        { match: [['arrange', 'set up the data'], ['act', 'run the code'], ['assert', 'check the result'], ['edge case', 'empty, zero, first or last']] },
        { tf: 'Testing only the normal case is usually enough.', a: false, y: 'Bugs gather at the edges, so test those too.' },
        { build: '#expect(average(of: []) == 0)', p: 'Check that the average of an empty array is 0' }
      ] }
    ] },
    { t: 'Refactoring', d: 'Improve the shape of code without changing what it does.', lessons: [
      { t: 'Small safe steps', s: [
        { k: 'What refactoring is', x: ['Refactoring means changing how code is written without changing what it does. Clearer names, smaller functions, less repetition.', 'Tests are what make it safe: run them before and after each step.'], c: '// before: works, but hard to read\n// after: works the same, easy to read\n// tests pass before and after' },
        { q: 'What must stay the same when you refactor?', a: 'What the code does', w: ['The names', 'The number of lines', 'The file it is in'], y: 'Refactoring changes the shape, never the behaviour.' },
        { q: 'When is the safest time to refactor?', a: 'When tests cover the code, so you see at once if behaviour changes', w: ['Just before a release with no tests', 'While also adding a new feature in the same step', 'Only when the code is broken'], y: 'Tests confirm the behaviour has not changed.' },
        { k: 'One step at a time', x: ['Make one small change, run the tests, then the next. If a test fails, you know exactly which step broke it, and can undo just that.', 'Do not mix refactoring with new features in the same step.'], c: '1. rename t to total    -> tests pass\n2. extract a function   -> tests pass\n3. remove duplication   -> tests pass' },
        { tf: 'It is best to refactor and add a new feature in the same step.', a: false, y: 'Keep them apart, so a failing test points to one cause.' },
        { k: 'Rename well', x: ['Renaming is the simplest refactoring and often the most useful. Xcode and VS Code can rename a symbol everywhere at once, safely.'], c: 'let t = p * q   // what are these?\nlet total = price * quantity' },
        { q: 'Which name is clearest for the number of items in a basket?', a: 'itemCount', w: ['n', 'x2', 'data'], y: 'A name should say what the value means.' },
        { bug: ['func f(_ a: [Int]) -> Int {', '  return a.reduce(0, +)', '}'], a: 0, y: 'The code works, but f and a say nothing. Something like func total(of prices: [Int]) is much clearer.' },
        { match: [['refactor', 'change the shape, not the behaviour'], ['rename', 'give a clearer name'], ['tests', 'prove nothing changed'], ['small steps', 'easy to undo one']] },
        { tf: 'Refactoring should leave all tests passing.', a: true, y: 'If behaviour is unchanged, the tests still pass.' },
        { q: 'A test fails after your third refactoring step. What is the quickest way back?', a: 'Undo just the third step', w: ['Undo everything from the last week', 'Delete the failing test', 'Add a new feature to fix it'], y: 'Small steps mean only the last one can be to blame.' }
      ] },
      { t: 'Extract a function', s: [
        { k: 'Repeated code', x: ['When the same few lines appear in several places, move them into a function and call it. A fix then happens in one place, not many.'], c: 'print("== Scores ==")\nprint(String(repeating: "-", count: 12))\n// ... later\nprint("== Prices ==")\nprint(String(repeating: "-", count: 12))' },
        { k: 'After extracting', x: ['The part that changes becomes a parameter. The part that stays the same goes in the body.'], c: 'func header(_ title: String) {\n  print("== \\(title) ==")\n  print(String(repeating: "-", count: 12))\n}\nheader("Scores")', o: '== Scores ==\n------------' },
        { p: 'header is the function from the card above. What does this code print?', out: 'header("Pets")', a: '== Pets ==\n------------', w: ['== title ==\n------------', 'Pets\n------------', '== Pets =='], y: 'The title goes into the first line, then the dashes.' },
        { q: 'When extracting a function, what becomes a parameter?', a: 'The part that is different each time', w: ['The part that is the same each time', 'Every variable', 'Nothing'], y: 'What varies is passed in. What repeats stays in the body.' },
        { k: 'Long functions', x: ['A function that does several jobs can be split into smaller ones, each with a name that explains the step. The main function then reads like a list of steps.'], c: 'func report(_ marks: [Int]) {\n  let clean = removeInvalid(marks)\n  let avg = average(of: clean)\n  printSummary(avg)\n}' },
        { q: 'Why is report in the card easier to read than one long function?', a: 'Each step has a name that says what it does', w: ['It runs faster', 'It has fewer types', 'It uses no variables'], y: 'Well named functions explain the code without comments.' },
        { out: 'func bonus(for score: Int) -> Int {\n  score > 100 ? 10 : 0\n}\nprint(bonus(for: 120) + bonus(for: 50))', a: '10', w: ['20', '0', '170'], y: '120 earns 10 and 50 earns 0.' },
        { bug: ['func header(_ title: String) {', '  print("== \\(title) ==")', '}', 'header(title: "Scores")'], a: 3, y: 'The parameter has no label, so the call is header("Scores").' },
        { tf: 'Extracting a function means a fix only has to be made in one place.', a: true, y: 'Every caller uses the same code.' },
        { fill: 'func header(_ title: ___) {\n  print("== \\(title) ==")\n}', a: 'String', w: ['title', 'Int', 'print'], y: 'The title is text, so its type is String.' },
        { build: 'func header(_ title: String) {', p: 'Start a function header that takes a title string with no label' }
      ] },
      { t: 'Default values', s: [
        { k: 'A default for a parameter', x: ['A parameter can have a default value, written with = after its type. Callers can then leave it out.', 'This is a neat way to add an option to a function without changing every call.'], c: 'func greet(_ name: String, greeting: String = "Hello") {\n  print("\\(greeting), \\(name)")\n}\ngreet("Ada")\ngreet("Sam", greeting: "Hi")', o: 'Hello, Ada\nHi, Sam' },
        { p: 'greet is the function from the card above. What does this code print?', out: 'greet("Mia")', a: 'Hello, Mia', w: ['Hi, Mia', 'Mia', 'An error'], y: 'greeting is left out, so the default Hello is used.' },
        { p: 'greet is the function from the card above. What does this code print?', out: 'greet("Leo", greeting: "Welcome")', a: 'Welcome, Leo', w: ['Hello, Leo', 'Welcome Leo', 'Hello, Welcome'], y: 'A value given in the call replaces the default.' },
        { fill: 'func header(_ title: String, width: Int ___ 12) {\n  print(title)\n}', a: '=', w: [':', '==', '->'], y: 'A default value follows an equals sign.' },
        { k: 'Adding an option safely', x: ['Say header was called in fifty places and now needs an optional width. A default keeps all fifty calls working unchanged.'], c: 'func header(_ title: String, width: Int = 12) {\n  print("== \\(title) ==")\n  print(String(repeating: "-", count: width))\n}\nheader("Pets", width: 4)', o: '== Pets ==\n----' },
        { p: 'header is the function from the card above. What does this code print?', out: 'header("A", width: 2)', a: '== A ==\n--', w: ['== A ==\n------------', '== A ==', 'A\n--'], y: 'The width of 2 gives two dashes.' },
        { q: 'Why add width with a default rather than as a plain parameter?', a: 'Existing calls keep working without being changed', w: ['Defaults run faster', 'Plain parameters cannot be Ints', 'Swift needs every Int to have a default'], y: 'Calls that leave width out get the old behaviour.' },
        { bug: ['func greet(_ name: String, greeting: String = "Hello") {', '  print("\\(greeting), \\(name)")', '}', 'greet()'], a: 3, y: 'name has no default, so it must be given: greet("Ada").' },
        { tf: 'A parameter with a default value can still be given a value in the call.', a: true, y: 'The given value replaces the default.' },
        { build: 'greeting: String = "Hello"', p: 'Write a parameter greeting of type String that defaults to Hello' }
      ] },
      { t: 'Names instead of magic values', s: [
        { k: 'Magic numbers', x: ['A number with no name, such as 3 or 0.2 in the middle of code, is called a magic number. Readers must guess what it means, and changing it means finding every copy.'], c: 'if lives > 3 { lives = 3 }  // why 3?\nlet price = cost * 1.2       // why 1.2?' },
        { k: 'Constants with names', x: ['Give each such value a name. static let inside an enum with no cases is a common Swift way to group constants. The enum cannot be made into a value; it only holds the names.'], c: 'enum Rules {\n  static let maxLives = 3\n  static let startCoins = 100\n}\nvar lives = 5\nif lives > Rules.maxLives { lives = Rules.maxLives }\nprint(Rules.startCoins)', o: '100' },
        { out: 'enum Rules {\n  static let maxLives = 3\n}\nvar lives = 5\nlives = min(lives, Rules.maxLives)\nprint(lives)', a: '3', w: ['5', '8', 'maxLives'], y: 'min keeps lives at no more than 3.' },
        { q: 'Why is Rules.maxLives better than writing 3?', a: 'It says what the number means and can be changed in one place', w: ['It runs faster', 'Numbers are not allowed in if', 'It makes lives a constant'], y: 'A named constant explains itself and lives in one spot.' },
        { k: 'Enums instead of strings', x: ['Strings such as "admin" scattered through code are another kind of magic value. A typo like "admim" compiles but never matches. An enum lets Swift catch the mistake.'], c: '// before: if role == "admin" { ... }\nenum Role { case admin, member, guest }\nlet role = Role.admin\nif role == .admin { print("Welcome back") }', o: 'Welcome back' },
        { bug: ['enum Role { case admin, member }', 'let role = Role.member', 'if role == .admim {', '  print("Admin")', '}'], a: 2, y: 'admim is a typo, and with an enum Swift reports it as an error, which is the point.' },
        { q: 'Why is an enum safer than the string "admin"?', a: 'A misspelt case is a compile error, a misspelt string is not', w: ['Enums use less memory', 'Strings cannot be compared', 'Enums print in capitals'], y: 'Swift knows every case, so typos are caught at once.' },
        { tf: 'An enum with no cases can be used to group static constants.', a: true, y: 'It cannot be made into a value, so it works purely as a namespace.' },
        { fill: 'enum Rules {\n  ___ let maxLives = 3\n}', a: 'static', w: ['var', 'case', 'private'], y: 'static let belongs to the type, so it is read as Rules.maxLives.' },
        { build: 'lives = min(lives, Rules.maxLives)', p: 'Keep lives no higher than Rules.maxLives' },
        { tf: 'A magic number is a value with no name, whose meaning the reader must guess.', a: true, y: 'Naming it with a constant removes the guessing.' }
      ] },
      { t: 'Flatter code with guard', s: [
        { k: 'The pyramid', x: ['Checks inside checks push the real work far to the right. Each level is one more thing to hold in your head.'], c: 'func send(_ text: String?, to user: String?) {\n  if let text = text {\n    if let user = user {\n      if !text.isEmpty {\n        print("To \\(user): \\(text)")\n      }\n    }\n  }\n}' },
        { k: 'Guards first', x: ['Turn each check into a guard that leaves early. The happy path then runs straight down the left edge.'], c: 'func send(_ text: String?, to user: String?) {\n  guard let text, let user else { return }\n  guard !text.isEmpty else { return }\n  print("To \\(user): \\(text)")\n}' },
        { q: 'In the second card, what does guard let text mean?', a: 'Unwrap text into a constant with the same name', w: ['Make text empty', 'Check that text equals let', 'Print text'], y: 'guard let text is short for guard let text = text.' },
        { p: 'send is the function from the second card. What does this code print?', out: 'send("Hi", to: "Mia")\nsend("", to: "Sam")\nsend("Yo", to: nil)', a: 'To Mia: Hi', w: ['To Mia: Hi\nTo Sam: \nTo nil: Yo', 'To Mia: Hi\nTo Sam: ', 'Nothing'], y: 'The second call fails the isEmpty guard, and the third has no user.' },
        { q: 'Why is the guard version easier to read?', a: 'The checks come first and the main work is not nested', w: ['It has more brackets', 'guard is faster than if', 'It uses fewer types'], y: 'Leaving early keeps the main path flat.' },
        { k: 'Same for throwing code', x: ['The same shape works with errors: guard against each problem and throw, then do the work.'], c: 'func makeUser(name: String, age: Int) throws -> String {\n  guard !name.isEmpty else { throw PetError.noName }\n  guard age >= 0 else { throw PetError.badAge }\n  return "\\(name), \\(age)"\n}' },
        { p: 'makeUser is from the card above, and PetError from the unit on throwing errors. What does this code print?', out: 'print((try? makeUser(name: "Zoe", age: 9)) ?? "invalid")\nprint((try? makeUser(name: "", age: 9)) ?? "invalid")', a: 'Zoe, 9\ninvalid', w: ['invalid\ninvalid', 'Zoe, 9\nZoe, 9', 'Zoe, 9\nnoName'], y: 'The first passes both guards. The second has no name, so try? gives nil.' },
        { bug: ['func check(_ n: Int?) {', '  guard let n else {', '    print("missing")', '  }', '  print(n)', '}'], a: 3, y: 'The else block of a guard must leave, so it needs return before the closing bracket.' },
        { tf: 'Refactoring nested ifs into guards changes what the function does.', a: false, y: 'Done carefully it is pure refactoring: same behaviour, flatter shape.' },
        { build: 'guard let text, let user else { return }', p: 'Unwrap text and user, leaving the function if either is nil' },
        { q: 'What must every guard else block do?', a: 'Leave the current scope, for example with return or throw', w: ['Print a message', 'Change a variable', 'Call the function again'], y: 'That is what lets the code after a guard rely on its check.' }
      ] }
    ] },
    { t: 'Tools of the trade', d: 'Formatters, linters, build settings and documentation.', lessons: [
      { t: 'Formatting', s: [
        { k: 'A formatter', x: ['A formatter rewrites code into one consistent layout: spacing, indents, line breaks. Nobody on the team has to argue about style or fix it by hand.', 'Swift 6 toolchains include swift-format, run as swift format.'], c: '$ swift format --in-place --recursive Sources\n$ swift format lint --recursive Sources' },
        { q: 'What does a formatter change?', a: 'The layout of the code, not what it does', w: ['What the code does', 'The names of functions', 'Which tests pass'], y: 'Formatting only changes spacing, indents and line breaks.' },
        { q: 'What does swift format lint do, compared with --in-place?', a: 'Reports layout problems without changing the files', w: ['Deletes unused code', 'Runs the tests', 'Formats and then builds'], y: 'lint only reports. --in-place rewrites the files.' },
        { k: 'Before and after', x: ['Here is the kind of change a formatter makes. The behaviour is identical.'], c: '// before\nfunc add(_ a:Int,_ b:Int)->Int{return a+b}\n// after\nfunc add(_ a: Int, _ b: Int) -> Int {\n  return a + b\n}' },
        { q: 'Why run the formatter on every change?', a: 'So the whole codebase keeps one style and reviews focus on real changes', w: ['It makes code run faster', 'It finds every bug', 'Swift will not build unformatted code'], y: 'Consistent style keeps diffs small and readable.' },
        { k: 'Settings', x: ['A .swift-format file in the project sets the rules, such as indent width and line length. Everyone and every build machine then formats the same way.'], c: '{\n  "indentation": { "spaces": 2 },\n  "lineLength": 100\n}' },
        { q: 'Where do swift-format settings live?', a: 'In a .swift-format file in the project', w: ['In main.swift', 'In each function', 'In Package.resolved'], y: 'The configuration file is shared through the project.' },
        { tf: 'Formatting code can change what it prints.', a: false, y: 'A formatter only changes layout.' },
        { match: [['swift format --in-place', 'rewrites files'], ['swift format lint', 'reports only'], ['.swift-format', 'the settings file'], ['--recursive', 'every file in the folder']] },
        { tf: 'Swift 6 toolchains include swift-format.', a: true, y: 'It is run as swift format.' },
        { build: 'swift format --in-place --recursive Sources', p: 'Format every file in Sources, rewriting them in place' }
      ] },
      { t: 'Linting', s: [
        { k: 'A linter', x: ['A linter reads code and reports patterns that are often bugs or bad style, such as force unwrapping or very long functions. SwiftLint is the most widely used linter for Swift.'], c: '$ swiftlint\nPet.swift:12:20: warning: Force Unwrapping Violation:\n  Force unwrapping should be avoided (force_unwrapping)' },
        { q: 'How is a linter different from a formatter?', a: 'A linter reports risky patterns; a formatter fixes layout', w: ['They are the same tool', 'A linter runs the tests', 'A formatter finds bugs'], y: 'Formatters handle layout. Linters look for patterns that cause trouble.' },
        { q: 'In the SwiftLint output, what is force_unwrapping?', a: 'The name of the rule that was broken', w: ['The file name', 'A Swift keyword', 'The fix'], y: 'Each warning names its rule, which you can look up or configure.' },
        { k: 'Choosing rules', x: ['A .swiftlint.yml file turns rules on and off. Some rules, such as force_unwrapping, are off until you opt in.', 'swiftlint --fix corrects the rules that can be fixed safely by machine.'], c: 'opt_in_rules:\n  - force_unwrapping\ndisabled_rules:\n  - trailing_whitespace\nline_length: 120' },
        { q: 'In the file on the card, what is the longest line allowed?', a: '120 characters', w: ['100 characters', 'Unlimited', 'force_unwrapping'], y: 'line_length: 120 sets the limit.' },
        { k: 'In the build', x: ['Teams run the formatter and linter on every pull request, so problems are caught before code is merged. The compiler\'s own warnings deserve the same care.'], c: '# on every pull request\nswift format lint --recursive Sources\nswiftlint --strict\nswift test' },
        { q: 'What does swiftlint --strict do with warnings?', a: 'Treats them as errors, so the check fails', w: ['Hides them', 'Fixes them all', 'Prints them twice'], y: 'Strict mode makes any warning fail the run.' },
        { match: [['swiftlint', 'reports risky patterns'], ['swiftlint --fix', 'fixes what it safely can'], ['.swiftlint.yml', 'chooses the rules'], ['--strict', 'warnings fail the check']] },
        { tf: 'SwiftLint is a separate tool, not part of the Swift compiler.', a: true, y: 'It is installed on its own, for example with Homebrew or as a package plugin.' },
        { tf: 'A linter warning always means the code is broken.', a: false, y: 'It flags patterns that are often trouble. Sometimes the code is fine, and the rule can be switched off for that line.' },
        { build: 'swiftlint --fix', p: 'Run SwiftLint and let it fix what it safely can' }
      ] },
      { t: 'Debug and release builds', s: [
        { k: 'Two kinds of build', x: ['swift build makes a debug build: quick to compile, easy to debug, with asserts on. swift build -c release makes a release build: optimised, much faster to run, asserts off.'], c: '$ swift build              # debug\n$ swift build -c release   # release\n$ swift run -c release     # build and run optimised' },
        { q: 'Which build should you use to measure how fast your code is?', a: 'A release build', w: ['A debug build', 'Either, they run at the same speed', 'Neither, Swift cannot be timed'], y: 'Debug builds skip optimisation and can be many times slower.' },
        { q: 'Which build keeps assert checks?', a: 'A debug build', w: ['A release build', 'Both', 'Neither'], y: 'assert is removed in release builds. precondition stays.' },
        { k: 'Where the program goes', x: ['Builds are placed in the .build folder, under debug or release. That folder can be deleted at any time and is never committed.'], c: '.build/debug/Greeter\n.build/release/Greeter\n\n$ swift package clean' },
        { q: 'Should the .build folder be committed to version control?', a: 'No, it is made by the build and can be recreated', w: ['Yes, always', 'Only the release folder', 'Only on Fridays'], y: 'Build output is generated, so it stays out of the repository.' },
        { k: 'Warnings as errors', x: ['Many teams make warnings fail the build in their checks, so none slip in. Swift has a flag for this.'], c: '$ swift build -Xswiftc -warnings-as-errors' },
        { tf: 'A release build runs faster than a debug build.', a: true, y: 'Release builds are optimised.' },
        { match: [['swift build', 'debug build'], ['-c release', 'optimised build'], ['.build', 'where builds go'], ['swift package clean', 'removes build output']] },
        { tf: 'assert still runs in a release build.', a: false, y: 'Release builds skip assert. Use precondition for checks that must stay.' },
        { fill: '$ swift build -c ___', p: 'Make an optimised build', a: 'release', w: ['debug', 'fast', 'final'], y: '-c release chooses the release configuration.' },
        { build: 'swift run -c release', p: 'Build an optimised version and run it' }
      ] },
      { t: 'Documentation comments', s: [
        { k: 'Three slashes', x: ['A comment that starts with three slashes is a documentation comment. Xcode shows it when you hover over or Option-click the name, anywhere it is used.'], c: '/// Adds up the price of every item.\nfunc total(of items: [Item]) -> Int {\n  items.reduce(0) { $0 + $1.price }\n}' },
        { q: 'What makes a comment a documentation comment?', a: 'It starts with three slashes', w: ['It starts with two slashes', 'It is in capitals', 'It is inside the function'], y: '/// marks documentation that tools can show.' },
        { k: 'Parameters, returns and throws', x: ['Special lines describe each part. Write - Parameter name:, - Returns: and - Throws: in the comment.'], c: '/// Checks a four digit pin.\n/// - Parameter pin: The text the user typed.\n/// - Returns: The pin as a number.\n/// - Throws: `PinError` if the pin is not valid.\nfunc check(pin: String) throws -> Int {' },
        { q: 'Which line describes what the function hands back?', a: '- Returns:', w: ['- Parameter:', '- Throws:', '- Output:'], y: '- Returns: describes the result.' },
        { fill: '/// - ___ pin: The text the user typed.', a: 'Parameter', w: ['Returns', 'Input', 'Label'], y: '- Parameter name: describes one parameter.' },
        { k: 'What to write', x: ['Say what the function does and anything surprising, not how each line works. Good names do most of the explaining, and the comment adds what names cannot.', 'DocC can turn these comments into a documentation website.'], c: '/// Rounds half up. Negative values round towards zero.\nfunc roundPrice(_ p: Double) -> Int { ... }' },
        { q: 'Which documentation comment is most useful?', a: '/// Returns nil if the file is missing.', w: ['/// This is a function.', '/// Loops over the lines.', '/// Written on Monday.'], y: 'It tells callers something they need and cannot see from the name.' },
        { match: [['///', 'documentation comment'], ['- Parameter', 'describes one input'], ['- Returns:', 'describes the result'], ['DocC', 'builds a documentation site']] },
        { tf: 'A documentation comment is shown in Xcode wherever the function is used.', a: true, y: 'Quick Help shows it on hover or Option-click.' },
        { bug: ['// Adds up the price of every item.', 'func total(of items: [Item]) -> Int {', '  items.reduce(0) { $0 + $1.price }', '}'], a: 0, y: 'Two slashes make an ordinary comment. Use three to make documentation.' },
        { build: '/// - Returns: The pin as a number.', p: 'Write the documentation line describing what the function returns' }
      ] }
    ] }
  ]
});

'use strict';
K.section('kotlin', {
  t: 'Quality', d: 'Read errors, debug with a method, write tests, refactor safely and use the professional tools.',
  units: [
    { t: 'Reading errors', d: 'Understand what the compiler and a crashed program are telling you.', lessons: [
      { t: 'Two kinds of error', s: [
        { k: 'Before and during', x: ['Some errors are found by the compiler, before the program runs. These are compile errors, such as a misspelled name or a String where an Int is wanted.', 'Others happen while the program runs. These are exceptions, such as toInt on bad text.'], c: 'val n: Int = "5"        // compile error: wrong type\nval m = "five".toInt()  // runs, then throws' },
        { q: 'When is a compile error found?', a: 'Before the program runs', w: ['Only when that line runs', 'After the program ends', 'Only in tests'], y: 'The compiler checks the code as it turns it into a program.' },
        { q: 'Which of these is found only when the program runs?', a: '"five".toInt() throwing NumberFormatException', w: ['Calling a function that does not exist', 'Putting a String in an Int', 'A missing closing bracket'], y: 'The text could come from the user, so the compiler cannot know it is bad.' },
        { k: 'Compile errors are friends', x: ['A compile error costs seconds to fix. The same mistake found by a user could cost much more. Kotlin\'s types and null safety turn many bugs into compile errors.'], c: 'val name: String? = readlnOrNull()\nprintln(name.length)   // compile error: name might be null' },
        { tf: 'Null safety turns many crashes into compile errors.', a: true, y: 'Kotlin refuses a plain dot on a nullable value, so the mistake is caught early.' },
        { match: [['misspelled function name', 'compile error: name not found'], ['String given where Int is wanted', 'compile error: wrong type'], ['index past the end of a list', 'exception: bad index'], ['bad text passed to toInt()', 'exception: bad number text']] },
        { k: 'The IDE shows them early', x: ['IntelliJ IDEA and Android Studio check code as you type. Compile errors are underlined in red. Hover over the red line to read the message.'], c: 'printn("Hi")   // red: Unresolved reference \'printn\'' },
        { bug: ['val prices = listOf(3, 5)', 'val total: Int = prices.sum()', 'val label: Int = "Total"', 'println("$label $total")'], a: 2, y: '"Total" is a String, so it cannot go in an Int. This is a compile error.' },
        { tf: 'A program with a compile error can still run its first few lines.', a: false, y: 'Nothing runs until the code compiles.' },
        { out: 'val text = "7a"\nprintln(text.toIntOrNull() ?: "not a number")', a: 'not a number', w: ['An exception', 'null', '7'], y: 'toIntOrNull gives null instead of throwing, so ?: gives the fallback text.' },
        { build: 'val n: Int = "5".toInt()', p: 'Fix the type error: store the text "5" as an Int in n using toInt' }
      ] },
      { t: 'Compiler messages', s: [
        { k: 'Where to look', x: ['A compiler message starts with e: for error or w: for warning. Then comes the file, the line and the column, then what is wrong.'], c: 'e: Main.kt:3:13 Unresolved reference \'nme\'.' },
        { q: 'In e: Main.kt:3:13 Unresolved reference \'nme\'., which line is wrong?', a: 'Line 3', w: ['Line 13', 'Line 1', 'Every line'], y: 'The numbers after the file are the line, then the column.' },
        { q: 'What does Unresolved reference \'nme\' mean?', a: 'Kotlin cannot find anything called nme', w: ['nme is null', 'nme is the wrong type', 'nme is private'], y: 'Usually a typo, or a missing import.' },
        { k: 'Type mismatch', x: ['A type mismatch message says which type was expected and which was given. Read both: one of them is not what you thought.'], c: 'val age: Int = readln()\n// e: Main.kt:1:16 Initializer type mismatch:\n//    expected \'Int\', actual \'String\'.' },
        { q: 'For the message expected \'Int\', actual \'String\', what is a likely fix?', a: 'Turn the String into an Int, for example with toIntOrNull', w: ['Rename the variable', 'Add !! at the end', 'Make the file shorter'], y: 'The value is text where a number is wanted.' },
        { k: 'Fix the first one first', x: ['One mistake can cause many messages further down. Fix the first error, build again, and see what is left.', 'Messages about nullable types usually mean you need ?., ?: or a null check.'], c: 'e: Main.kt:4:18 Only safe (?.) or non-null asserted (!!.) calls\n   are allowed on a nullable receiver of type \'String?\'.' },
        { q: 'The message says only safe calls are allowed on a receiver of type String?. What is the best fix?', a: 'Use ?. or check for null first', w: ['Add !! everywhere', 'Delete the line', 'Change the file name'], y: 'Safe calls and null checks handle null without a crash.' },
        { match: [['e:', 'an error: it will not compile'], ['w:', 'a warning: it compiles'], ['Main.kt:3:13', 'file, line and column'], ['Unresolved reference', 'name not found']] },
        { tf: 'When there are twenty errors, start with the first one.', a: true, y: 'Later messages are often caused by the first mistake.' },
        { bug: ['import java.io.File', 'val lines = File("a.txt").readLine()', 'println(lines.size)'], a: 1, y: 'The function is readLines, so readLine gives Unresolved reference.' },
        { fill: 'val name: String? = readlnOrNull()\nprintln(name___length)', p: 'Fix the nullable error safely', a: '?.', w: ['.', '!!', '::'], y: 'A safe call is allowed on a String?.' },
        { build: 'val age = readln().toIntOrNull() ?: 0', p: 'Read age as a number safely, using 0 for bad input' }
      ] },
      { t: 'Stack traces', s: [
        { k: 'What a crash prints', x: ['An uncaught exception prints a stack trace. The first line names the exception and its message. Each line below starting with at is a function that was running, the newest first.'], c: 'Exception in thread "main" java.lang.NumberFormatException:\n  For input string: "ten"\n    at java.lang.Integer.parseInt(Integer.java)\n    at MainKt.parseAge(Main.kt:4)\n    at MainKt.main(Main.kt:9)' },
        { q: 'In this trace, what went wrong?', c: 'Exception in thread "main" java.lang.NumberFormatException:\n  For input string: "ten"', a: 'The text "ten" could not be turned into a number', w: ['main was not found', 'A file was missing', 'A list was empty'], y: 'The top line names the exception and quotes the bad text.' },
        { k: 'Find your own code', x: ['The first lines may be inside Java or a library. Read down until you reach a file you wrote. That line is where your code made the call that failed.', 'Top-level functions in Main.kt appear under the name MainKt.'], c: '    at java.lang.Integer.parseInt(Integer.java)\n    at MainKt.parseAge(Main.kt:4)    <- your code\n    at MainKt.main(Main.kt:9)' },
        { q: 'In the trace above, which line of your code called the failing function?', a: 'Main.kt line 4, in parseAge', w: ['Integer.java', 'Main.kt line 9, in main', 'The first line of Main.kt'], y: 'It is the first at line that points to your own file.' },
        { q: 'What does at MainKt.main(Main.kt:9) tell you?', a: 'main, on line 9, called parseAge', w: ['The exception started on line 9', 'Line 9 has a typo', 'main ran nine times'], y: 'Lines lower down are the callers that led to the crash.' },
        { tf: 'The newest call is at the top of a stack trace.', a: true, y: 'The trace reads from where it failed, down to where the program started.' },
        { k: 'Caused by', x: ['Sometimes one exception is wrapped in another. The trace then has a Caused by: section. The real reason is usually the last Caused by.'], c: 'Exception in thread "main" java.lang.IllegalStateException: Could not load shop\n    at MainKt.main(Main.kt:12)\nCaused by: java.io.FileNotFoundException: shop.csv' },
        { q: 'What is the real problem in that trace?', a: 'shop.csv could not be found', w: ['main is on line 12', 'The shop is closed', 'IllegalStateException is not imported'], y: 'The Caused by line names the underlying cause.' },
        { match: [['first line', 'exception type and message'], ['at ... (Main.kt:4)', 'a line of your code'], ['lower at lines', 'the callers'], ['Caused by:', 'the underlying cause']] },
        { fill: 'Exception in thread "main" java.lang.___: Index 5 out of bounds for length 3', p: 'Which exception is this?', a: 'IndexOutOfBoundsException', w: ['NumberFormatException', 'NullPointerException', 'FileNotFoundException'], y: 'An index past the end of a list throws IndexOutOfBoundsException.' },
        { build: 'println(e.message)', p: 'Print the message of the caught exception e' }
      ] },
      { t: 'Common exceptions', s: [
        { k: 'Empty lists', x: ['first(), last() and maxBy on an empty list throw NoSuchElementException. Use firstOrNull(), lastOrNull() or maxByOrNull() when the list might be empty.'], c: 'val none = listOf<Int>()\nprintln(none.firstOrNull())\nprintln(none.first())   // NoSuchElementException', o: 'null' },
        { out: 'println(listOf<String>().firstOrNull() ?: "empty")', a: 'empty', w: ['null', 'An exception', '[]'], y: 'firstOrNull gives null on an empty list, and ?: swaps in empty.' },
        { k: 'Casts', x: ['as tells Kotlin to treat a value as a type. If the value is not that type, it throws ClassCastException. as? gives null instead.'], c: 'val x: Any = "hi"\nprintln((x as? Int) ?: 0)\nprintln(x as String)', o: '0\nhi' },
        { out: 'val x: Any = 42\nprintln((x as? String) ?: "not text")', a: 'not text', w: ['42', 'null', 'An exception'], y: '42 is not a String, so as? gives null.' },
        { q: 'What does 42 as String do when the value is Any?', a: 'Throws ClassCastException', w: ['Gives "42"', 'Gives null', 'Gives 42'], y: 'as does not convert. It only asserts the type, and throws when wrong.' },
        { k: 'Changing a list while looping', x: ['Removing from a list inside a for loop over the same list usually throws ConcurrentModificationException. Use removeAll { test } or filter instead.'], c: 'val nums = mutableListOf(3, -1, 4, -2)\nnums.removeAll { it < 0 }\nprintln(nums)', o: '[3, 4]' },
        { out: 'val names = mutableListOf("Ada", "", "Sam", "")\nnames.removeAll { it.isBlank() }\nprintln(names)', a: '[Ada, Sam]', w: ['[Ada, , Sam, ]', '[, ]', 'An exception'], y: 'removeAll takes out every blank name safely.' },
        { bug: ['val nums = mutableListOf(-1, 2, 3)', 'for (n in nums) {', '    if (n < 0) nums.remove(n)', '}'], a: 2, y: 'Removing while looping over nums throws ConcurrentModificationException. Use nums.removeAll { it < 0 }.' },
        { match: [['NoSuchElementException', 'first() on an empty list'], ['ClassCastException', 'as with the wrong type'], ['ConcurrentModificationException', 'changing a list while looping it'], ['NullPointerException', '!! on null']] },
        { tf: 'as? gives null when the value is not of that type.', a: true, y: 'It is the safe form of as.' },
        { build: 'nums.removeAll { it < 0 }', p: 'Remove every negative value from the mutable list nums' }
      ] }
    ] },
    { t: 'A debugging method', d: 'Find bugs with a method instead of guessing.', lessons: [
      { t: 'Reproduce and shrink', s: [
        { k: 'First, make it happen', x: ['A bug you cannot make happen again is a bug you cannot check you fixed. Find the exact input and steps that cause it, every time.'], c: '// Bug report: "total is wrong"\n// Reproduced: basket of tea (2) and cake (3)\n// Expected 5, got 2' },
        { q: 'What is the first step in fixing a bug?', a: 'Find a way to make it happen every time', w: ['Rewrite the whole function', 'Add !! to every value', 'Restart the computer'], y: 'You need a sure way to see the bug, and later to see it gone.' },
        { k: 'Expected and actual', x: ['Write down what you expected and what actually happened. The gap between them is the bug. Vague reports such as "it does not work" hide the clue.'], c: 'fun total(prices: List<Int>): Int {\n    var t = 0\n    for (p in prices) t = p\n    return t\n}\n\nprintln(total(listOf(2, 3)))   // expected 5', o: '3' },
        { out: 'fun total(prices: List<Int>): Int {\n    var t = 0\n    for (p in prices) t = p\n    return t\n}\n\nprintln(total(listOf(4, 1, 6)))', a: '6', w: ['11', '4', '0'], y: 't = p replaces the total each time, so only the last price is kept.' },
        { bug: ['fun total(prices: List<Int>): Int {', '    var t = 0', '    for (p in prices) t = p', '    return t', '}'], a: 2, y: 't = p should be t += p, to add each price.' },
        { k: 'Shrink it', x: ['Make the failing case as small as possible. If a 500 line file breaks the parser, try half of it, then half again. A tiny failing case often points straight at the cause.'], c: '// fails: 500 lines\n// fails: first 250 lines\n// fails: one line: "tea,,2"\n// found it: two commas in a row' },
        { q: 'Why shrink a failing input?', a: 'A small case makes the cause easier to see', w: ['Small inputs run without bugs', 'The compiler needs it', 'It makes the bug disappear'], y: 'Fewer moving parts leave fewer places to look.' },
        { out: 'println("tea,,2".split(","))', a: '[tea, , 2]', w: ['[tea, 2]', '[tea,, 2]', '[tea]'], y: 'Two commas in a row make an empty piece in the middle.' },
        { tf: 'Halving the input again and again is a quick way to find which part causes a bug.', a: true, y: 'Each halving throws away half the places the bug could be.' },
        { match: [['reproduce', 'make the bug happen every time'], ['expected', 'what should happen'], ['actual', 'what really happens'], ['shrink', 'find the smallest failing case']] },
        { build: 'for (p in prices) t += p', p: 'Fix the loop so it adds every price in prices to t' }
      ] },
      { t: 'Print debugging', s: [
        { k: 'Look inside', x: ['The quickest way to see what code is doing is to print values as it runs. Print with a label, so you know which value is which.'], c: 'fun average(nums: List<Int>): Int {\n    val total = nums.sum()\n    println("DEBUG total=$total size=${nums.size}")\n    return total / nums.size\n}\n\nprintln(average(listOf(3, 4)))', o: 'DEBUG total=7 size=2\n3' },
        { out: 'fun average(nums: List<Int>): Int {\n    val total = nums.sum()\n    println("DEBUG total=$total")\n    return total / nums.size\n}\n\nprintln(average(listOf(5, 6)))', a: 'DEBUG total=11\n5', w: ['5', 'DEBUG total=11\n5.5', 'DEBUG total=$total\n5'], y: 'The debug line prints first. 11 / 2 is 5 with whole numbers.' },
        { q: 'The debug line shows total=7 size=2 but you expected 3.5. What is the bug?', a: 'Whole number division drops the .5', w: ['sum is wrong', 'size is wrong', 'println is wrong'], y: 'Both values are right, so the problem is the division.' },
        { k: 'Print inside loops', x: ['Inside a loop, print the loop variable and what changes. You will see the exact turn where things go wrong.'], c: 'var best = 0\nfor (n in listOf(-5, -2, -9)) {\n    if (n > best) best = n\n    println("n=$n best=$best")\n}' },
        { out: 'var best = 0\nfor (n in listOf(-5, -2, -9)) {\n    if (n > best) best = n\n}\nprintln(best)', a: '0', w: ['-2', '-5', '-9'], y: 'No value is bigger than 0, so best never changes. It should start with the first value.' },
        { bug: ['val nums = listOf(-5, -2, -9)', 'var best = 0', 'for (n in nums) {', '    if (n > best) best = n', '}'], a: 1, y: 'Starting at 0 is wrong for negative numbers. Start with nums[0].' },
        { k: 'Clean up', x: ['Debug prints are temporary. Remove them once the bug is fixed, or they clutter the output. Real programs use a logging library instead, which can turn messages on and off.'], c: '// remove once the bug is fixed:\nprintln("DEBUG best=$best")' },
        { tf: 'A debug line with a label is easier to read than one that prints a bare number.', a: true, y: 'The label says which value you are looking at.' },
        { tf: 'Debug println lines should be left in the finished program.', a: false, y: 'Remove them when you are done, or use a logger.' },
        { fill: 'println("DEBUG n=___")', p: 'Show the value of n in the debug line', a: '$n', w: ['n', '{n}', '%n'], y: 'A template swaps in the value of n.' },
        { build: 'println("DEBUG total=$total")', p: 'Print a debug line labelled total showing the value of total' }
      ] },
      { t: 'The debugger', s: [
        { k: 'Breakpoints', x: ['A debugger pauses a running program so you can look at every value. In IntelliJ, click in the gutter beside a line to set a breakpoint, a red dot. Then run with the Debug button instead of Run.'], c: '10  val items = loadBasket()\n11  val total = items.sumOf { it.price }   <- red dot\n12  println(total)' },
        { q: 'What happens when the program reaches a breakpoint?', a: 'It pauses there so you can look at the values', w: ['It stops for good', 'It skips that line', 'It prints the line'], y: 'The program waits until you tell it to carry on.' },
        { k: 'Stepping', x: ['While paused, step over (F8) runs the current line and pauses at the next. Step into (F7) goes inside the function the line calls. Resume (F9) runs on to the next breakpoint.', 'The Variables panel shows every value in scope.'], c: 'Step Over   F8   run this line, stop at the next\nStep Into   F7   go inside the call on this line\nResume      F9   run to the next breakpoint' },
        { match: [['breakpoint', 'where the program pauses'], ['Step Over', 'run this line, pause at the next'], ['Step Into', 'go inside the called function'], ['Resume', 'run until the next breakpoint']] },
        { q: 'You are paused on total(items) and suspect total itself. Which do you use?', a: 'Step Into', w: ['Step Over', 'Resume', 'Remove the breakpoint'], y: 'Step Into takes you inside total to watch it work.' },
        { k: 'Watches and conditions', x: ['Evaluate Expression (Alt+F8) runs any expression while paused, such as items.size. A conditional breakpoint only pauses when a condition is true, such as i == 500. Right-click the red dot to add one.', 'A watch keeps an expression on screen and shows its new value at every pause.'], c: '// conditional breakpoint inside a loop:\n// pause only when price < 0\nfor (item in items) {\n    total += item.price   // condition: item.price < 0\n}' },
        { q: 'A bug shows up on turn 900 of a 1,000 turn loop. What saves the most time?', a: 'A conditional breakpoint that pauses when the turn is 900', w: ['Pressing Step Over 900 times', 'Printing every turn and reading them all', 'Running it again and hoping'], y: 'The program runs at full speed until the condition is true.' },
        { tf: 'The debugger lets you see the values of variables without adding println lines.', a: true, y: 'The Variables panel shows them while the program is paused.' },
        { tf: 'You must press Run, not Debug, for breakpoints to pause the program.', a: false, y: 'Breakpoints only pause a program started with Debug.' },
        { q: 'When is print debugging better than the debugger?', a: 'When you want a quick record of many values over time', w: ['Never', 'When the program has a compile error', 'When the code is in a library you cannot run'], y: 'Prints give a log of every turn. The debugger is better for looking closely at one moment.' },
        { build: 'total += item.price', p: 'Add the price of item to total' }
      ] },
      { t: 'Thinking it through', s: [
        { k: 'Guess, then test the guess', x: ['Debugging is a cycle. Make a guess about the cause, called a hypothesis. Find a check that proves it right or wrong. Then guess again with what you learned.', 'Change one thing at a time, so you know which change mattered.', 'x::class.simpleName gives the name of the real type of x.'], c: '// Hypothesis: the price is read as text\n// Check: println(price::class.simpleName)\n// Result: String. Confirmed.' },
        { q: 'Why change only one thing at a time while debugging?', a: 'So you know which change fixed or broke something', w: ['Kotlin only allows one change per build', 'It runs faster', 'More changes always add bugs'], y: 'Several changes at once hide which one mattered.' },
        { out: 'val price: Any = "5"\nprintln(price::class.simpleName)', a: 'String', w: ['Int', 'Any', '5'], y: '::class.simpleName gives the name of the real type, which is String.' },
        { k: 'Check your assumptions', x: ['Most stubborn bugs hide in something you were sure of. Is the file the one you think? Is the list sorted? Is that value really not empty? Check, do not assume.', 'check() and require() can put assumptions into the code itself.'], c: 'fun median(sorted: List<Int>): Int {\n    require(sorted.isNotEmpty()) { "Empty list" }\n    check(sorted == sorted.sorted()) { "List is not sorted" }\n    return sorted[sorted.size / 2]\n}' },
        { out: 'fun median(sorted: List<Int>): Int {\n    require(sorted.isNotEmpty()) { "Empty list" }\n    return sorted[sorted.size / 2]\n}\n\nprintln(median(listOf(1, 4, 9)))', a: '4', w: ['1', '9', '14'], y: 'size / 2 is 1, and index 1 holds 4.' },
        { tf: 'isNotEmpty() is true for a list with at least one value.', a: true, y: 'It is the opposite of isEmpty().' },
        { k: 'Explain it aloud', x: ['Explaining code line by line, even to a toy duck, often reveals the bug. Saying what each line does forces you to notice what it really does. This is called rubber duck debugging.', 'If you are stuck for long, take a break or ask someone.'] },
        { q: 'What is rubber duck debugging?', a: 'Explaining the code line by line to find the bug', w: ['A debugger plugin', 'Deleting code until it works', 'Testing with random input'], y: 'Explaining slowly shows the gap between what you meant and what you wrote.' },
        { match: [['hypothesis', 'a guess about the cause'], ['assumption', 'something believed but not checked'], ['require / check', 'assumptions written into code'], ['rubber duck', 'explain the code aloud']] },
        { bug: ['fun lastItem(items: List<String>): String {', '    return items[items.size]', '}'], a: 1, y: 'The last index is size - 1. items.size is one past the end.' },
        { build: 'require(sorted.isNotEmpty()) { "Empty list" }', p: 'Require that sorted is not empty, with the message "Empty list"' }
      ] }
    ] },
    { t: 'Writing tests', d: 'Code that checks your code, run in seconds by Gradle.', lessons: [
      { t: 'Your first test', s: [
        { k: 'Why test?', x: ['A test is code that calls your code and checks the answer. Once written, it runs in a second, every time you change anything, and tells you if something broke.'], c: 'fun withTax(p: Int) = p + p / 5\n\n// a test checks: withTax(10) should be 12' },
        { q: 'What is the main benefit of automatic tests?', a: 'They catch breakages quickly every time the code changes', w: ['They make code run faster', 'They replace the compiler', 'They mean you never need to read errors'], y: 'Tests check old behaviour for you after each change.' },
        { k: 'kotlin.test', x: ['Tests live in src/test/kotlin. A test is a function marked with @Test inside a class. @Test is an annotation: a label that tells a tool what the function is for.', 'assertEquals(expected, actual) fails the test if they differ.'], c: 'import kotlin.test.Test\nimport kotlin.test.assertEquals\n\nclass PricingTest {\n    @Test\n    fun addsTax() {\n        assertEquals(12, withTax(10))\n    }\n}' },
        { q: 'In assertEquals(12, withTax(10)), what is 12?', a: 'The expected answer', w: ['The actual answer', 'The test number', 'The line number'], y: 'Expected comes first, then the actual value.' },
        { fill: 'class PricingTest {\n    ___\n    fun addsTax() {\n        assertEquals(12, withTax(10))\n    }\n}', a: '@Test', w: ['@Run', 'test', '#Test'], y: '@Test marks the function as a test.' },
        { k: 'Set up in Gradle', x: ['The build file needs the test library and a line telling Gradle to use the JUnit Platform, which runs the tests.'], c: 'dependencies {\n    testImplementation(kotlin("test"))\n}\n\ntasks.test {\n    useJUnitPlatform()\n}' },
        { tf: 'Test files go in src/main/kotlin with the program.', a: false, y: 'Tests go in src/test/kotlin.' },
        { q: 'Which passes if withTax(10) gives 12?', a: 'assertEquals(12, withTax(10))', w: ['assertEquals(10, withTax(12))', 'assertEquals(withTax(10))', 'assertEquals(12, 10)'], y: 'Expected 12, actual withTax(10).' },
        { bug: ['class MathsTest {', '    @Test', '    fun doubles() {', '        assertEquals(8, double(4)', '    }', '}'], a: 3, y: 'The closing bracket of assertEquals is missing.' },
        { match: [['@Test', 'marks a test function'], ['assertEquals', 'fails if two values differ'], ['src/test/kotlin', 'where tests live'], ['testImplementation', 'a library only tests use']] },
        { build: 'assertEquals(12, withTax(10))', p: 'Check that withTax(10) gives 12' }
      ] },
      { t: 'More assertions', s: [
        { k: 'True, false and null', x: ['assertTrue and assertFalse check a Boolean. assertNull and assertNotNull check for null. Each one fails the test when the check does not hold.'], c: 'assertTrue(isAdult(18))\nassertFalse(isAdult(12))\nassertNull("cat".toIntOrNull())\nassertNotNull("7".toIntOrNull())' },
        { q: 'Which assertion passes?', a: 'assertNull("cat".toIntOrNull())', w: ['assertNotNull("cat".toIntOrNull())', 'assertNull("7".toIntOrNull())', 'assertTrue("cat".toIntOrNull())'], y: '"cat" is not a number, so toIntOrNull gives null.' },
        { tf: 'assertFalse(5 > 3) passes.', a: false, y: '5 > 3 is true, so assertFalse fails.' },
        { k: 'Expecting an exception', x: ['assertFailsWith<SomeException> { ... } passes only if the code in the lambda throws that exception. Use it to test that bad input is refused.'], c: 'fun setAge(age: Int): Int {\n    require(age >= 0) { "Bad age" }\n    return age\n}\n\n@Test\nfun refusesNegativeAge() {\n    assertFailsWith<IllegalArgumentException> { setAge(-1) }\n}' },
        { q: 'When does assertFailsWith<IllegalArgumentException> { setAge(5) } pass?', a: 'Only if setAge(5) throws IllegalArgumentException', w: ['Always', 'Only if setAge(5) returns 5', 'Only if setAge has no require'], y: 'setAge(5) is fine and throws nothing, so this test would fail.' },
        { fill: 'assertFailsWith<___> { "abc".toInt() }', p: 'Pass when toInt throws on bad text', a: 'NumberFormatException', w: ['IllegalStateException', 'NullPointerException', 'FileNotFoundException'], y: 'toInt on bad text throws NumberFormatException.' },
        { k: 'Messages help', x: ['Each assertion can take a message, shown when it fails. A clear message saves time when the test breaks months later.'], c: 'assertEquals(3, basket.size, "basket should hold 3 items")' },
        { match: [['assertTrue(x)', 'x must be true'], ['assertNull(x)', 'x must be null'], ['assertNotNull(x)', 'x must not be null'], ['assertFailsWith<E> { }', 'the code must throw E']] },
        { out: 'fun isAdult(age: Int) = age >= 18\n\nprintln(isAdult(18))', a: 'true', w: ['false', '18', 'An error'], y: '18 >= 18 is true, so assertTrue(isAdult(18)) passes.' },
        { bug: ['@Test', 'fun emptyBasketCostsNothing() {', '    val basket = listOf<Int>()', '    assertEquals(basket.sum())', '}'], a: 3, y: 'assertEquals needs the expected value too: assertEquals(0, basket.sum()).' },
        { build: 'assertFailsWith<IllegalArgumentException> { setAge(-1) }', p: 'Check that setAge(-1) throws IllegalArgumentException' }
      ] },
      { t: 'Running tests', s: [
        { k: './gradlew test', x: ['./gradlew test compiles the code and the tests and runs every test. In IntelliJ you can also click the green arrow beside a test class or function.'], c: '$ ./gradlew test\n\nBUILD SUCCESSFUL in 4s' },
        { q: 'What does BUILD SUCCESSFUL after ./gradlew test tell you?', a: 'The code compiled and every test passed', w: ['The tests were skipped', 'Only the first test passed', 'The program was run'], y: 'A failing test makes the build fail.' },
        { k: 'Reading a failure', x: ['A failing test names the class and test, then says what was expected and what came back. Gradle also writes a full report to build/reports/tests/test/index.html.'], c: 'PricingTest > addsTax() FAILED\n    AssertionFailedError: expected: <12> but was: <11>\n\nBUILD FAILED in 4s' },
        { q: 'In that failure, what did withTax(10) actually give?', a: '11', w: ['12', '10', 'Nothing'], y: '"but was" shows the actual value.' },
        { q: 'Which test failed?', c: 'PricingTest > addsTax() FAILED', a: 'addsTax in PricingTest', w: ['Every test in PricingTest', 'A test called FAILED', 'The build file'], y: 'The class comes first, then the test function.' },
        { k: 'Red, then green', x: ['A useful habit: when you find a bug, first write a test that shows it. Watch it fail (red). Fix the code. Watch it pass (green). The test then stops the bug coming back.'], c: '1. write a test that shows the bug   -> FAILED\n2. fix the code\n3. run the tests again               -> passes' },
        { q: 'Why write the test before fixing the bug?', a: 'Seeing it fail proves the test really catches the bug', w: ['Tests cannot be written afterwards', 'It makes the fix shorter', 'Gradle requires that order'], y: 'A test that never failed might not test anything.' },
        { tf: 'A test that guards against an old bug coming back is called a regression test.', a: true, y: 'A regression is when something that worked breaks again.' },
        { out: 'fun withTax(p: Int) = p + p / 5\n\nprintln(withTax(11))', a: '13', w: ['13.2', '12', '11'], y: '11 / 5 is 2 with whole numbers, and 11 + 2 is 13.' },
        { match: [['./gradlew test', 'runs every test'], ['FAILED', 'a test did not pass'], ['expected: <12>', 'the value the test wanted'], ['but was: <11>', 'the value the code gave']] },
        { build: 'assertEquals(13, withTax(11))', p: 'Check that withTax(11) gives 13' }
      ] },
      { t: 'Good tests', s: [
        { k: 'One behaviour each', x: ['A good test checks one behaviour and is named after it. When it fails, the name alone says what broke.', 'Kotlin lets test names be sentences in backticks.'], c: '@Test\nfun `empty basket costs nothing`() {\n    assertEquals(0, total(listOf()))\n}' },
        { q: 'Which is the best test name?', a: '`refuses a negative age`', w: ['test1', 'testStuff', '`it works`'], y: 'The name says exactly which behaviour is checked.' },
        { k: 'Arrange, act, assert', x: ['Most tests have three parts. Arrange: set up the values. Act: call the code. Assert: check the result. Keep the parts in that order.'], c: '@Test\nfun `adding an item grows the basket`() {\n    val basket = Basket()                 // arrange\n    basket.add("tea")                     // act\n    assertEquals(1, basket.contents.size) // assert\n}' },
        { match: [['arrange', 'set up the values'], ['act', 'call the code under test'], ['assert', 'check the result'], ['test name', 'says which behaviour']] },
        { k: 'Edge cases', x: ['Bugs hide at the edges. Test the empty list, zero, negative numbers, one item, the biggest allowed value, and text with spaces. The normal case is the least likely to be broken.'], c: 'total(listOf())       // empty\ntotal(listOf(5))      // one item\ntotal(listOf(-3, 3))  // negatives' },
        { q: 'Which is an edge case for a function that averages a list?', a: 'An empty list', w: ['A list of three numbers', 'A list of ten numbers', 'A list of even numbers'], y: 'An empty list would divide by zero.' },
        { out: 'fun average(nums: List<Int>) = if (nums.isEmpty()) 0 else nums.sum() / nums.size\n\nprintln(average(listOf()))', a: '0', w: ['An exception', 'null', 'NaN'], y: 'The empty case is handled first, so no division by zero happens.' },
        { tf: 'Tests should not depend on each other or on the order they run in.', a: true, y: 'Each test sets up its own values, so any test can run alone.' },
        { k: 'Test the logic, fake the world', x: ['Tests should be fast and give the same result every run. Keep files, the network and the clock out of the logic, and pass in fakes in tests, as with the FakeEngine in section 7.'], c: 'class FakeStore : BookStore {\n    val saved = mutableListOf<Book>()\n    override fun all() = saved\n    override fun save(book: Book) { saved.add(book) }\n}' },
        { q: 'Why use a fake store in a test instead of a real database?', a: 'The test runs fast and gives the same result every time', w: ['Databases cannot be used from Kotlin', 'Fakes find more bugs in the database', 'Tests must not use classes'], y: 'Real outside systems are slow and can change between runs.' },
        { bug: ['@Test', 'fun `average of two numbers`() {', '    val result = average(listOf(2, 4))', '    println(result)', '}'], a: 3, y: 'Printing checks nothing. The test should assert: assertEquals(3, result).' },
        { build: 'assertEquals(0, total(listOf()))', p: 'Check that the total of an empty list is 0' }
      ] }
    ] },
    { t: 'Refactoring', d: 'Improve the shape of code without changing what it does.', lessons: [
      { t: 'What refactoring is', s: [
        { k: 'Same behaviour, better shape', x: ['Refactoring means changing how code is written without changing what it does. The goal is code that is easier to read and change.', 'Adding a feature and refactoring are different jobs. Do one at a time.'], c: '// before\nval r = if (a > b) a else b\n// after: same result, clearer\nval r = maxOf(a, b)' },
        { out: 'val a = 4\nval b = 9\nprintln(maxOf(a, b) == (if (a > b) a else b))', a: 'true', w: ['false', '9', '4'], y: 'Both give 9, so the refactor kept the behaviour.' },
        { q: 'What must stay the same during a refactor?', a: 'What the code does', w: ['The names of every variable', 'The number of lines', 'The order of the functions'], y: 'Only the shape changes, never the behaviour.' },
        { k: 'Tests first', x: ['Tests are the safety net. Run them before refactoring to see them pass, refactor in small steps, and run them after each step. If one fails, the last small step is to blame.'], c: '1. tests pass\n2. one small change\n3. tests pass again\n4. repeat' },
        { q: 'Why refactor in small steps?', a: 'If a test fails, you know which change broke it', w: ['Big changes do not compile', 'Gradle only accepts small files', 'Small steps make the program faster'], y: 'A small step is easy to check and easy to undo.' },
        { tf: 'It is fine to add new features and refactor in the same step.', a: false, y: 'Mixing them makes it hard to tell what caused a change in behaviour.' },
        { k: 'Code smells', x: ['A code smell is a sign that code could be shaped better. Common ones: long functions, copied code, unclear names, magic numbers and long lists of parameters.'], c: 'fun p(a: Int, b: Int, c: Int, d: Boolean, e: String) { /* 80 lines */ }' },
        { match: [['long function', 'split it into smaller ones'], ['copied code', 'move it into one function'], ['unclear name', 'rename it'], ['magic number', 'give it a named constant']] },
        { q: 'Which is a code smell?', a: 'The same five lines copied in three places', w: ['A function with a clear name', 'A test for an edge case', 'A data class with two properties'], y: 'Copies must all be fixed when one has a bug.' },
        { bug: ['// refactor: should give the same result', 'fun isTeen(age: Int) = age in 13..19', 'fun isTeenNew(age: Int) = age in 13 until 19'], a: 2, y: '13 until 19 leaves out 19, so the behaviour changed.' },
        { build: 'val r = maxOf(a, b)', p: 'Store the bigger of a and b in r using maxOf' }
      ] },
      { t: 'Extract and rename', s: [
        { k: 'Extract function', x: ['When part of a function does one clear job, move it into its own function with a good name. The long function becomes a list of steps you can read.', 'In IntelliJ, select the lines and press Ctrl+Alt+M, or use Refactor, Extract Function.'], c: '// before: inside a big function\nval tax = price * 20 / 100\nval total = price + tax\n// after\nfun withTax(price: Int) = price + price * 20 / 100' },
        { out: 'fun withTax(price: Int) = price + price * 20 / 100\n\nprintln(withTax(50))', a: '60', w: ['50', '10', '70'], y: '50 * 20 / 100 is 10, and 50 + 10 is 60.' },
        { q: 'What is the main gain from extracting a function?', a: 'A named step that is easier to read, reuse and test', w: ['The program uses less memory', 'The code gets longer', 'It removes the need for tests'], y: 'The name explains the job and the function can be tested alone.' },
        { k: 'Rename', x: ['A good name says what a thing is or does. Rename with Shift+F6 in IntelliJ. It changes every use across the project, which is safer than find and replace.'], c: '// before\nval d = 7\nfun calc(x: List<Int>) = x.sum()\n// after\nval daysPerWeek = 7\nfun totalPrice(prices: List<Int>) = prices.sum()' },
        { q: 'Why use the IDE rename instead of find and replace?', a: 'It changes only that name, everywhere it is used', w: ['Find and replace is not allowed', 'It renames the file too', 'It is the only way to change a name'], y: 'Find and replace might also change other words that contain the same letters.' },
        { q: 'Which name is best for a function that counts unfinished tasks?', a: 'countOpenTasks', w: ['doIt', 'c', 'taskFunction2'], y: 'It says exactly what the function gives back.' },
        { k: 'Extract variable', x: ['A complicated expression can get a name of its own. The name explains the meaning, so the reader does not have to work it out.'], c: '// before\nif (age >= 13 && age <= 19 && hasTicket) { }\n// after\nval isTeen = age in 13..19\nif (isTeen && hasTicket) { }' },
        { out: 'val age = 15\nval hasTicket = true\nval isTeen = age in 13..19\nprintln(isTeen && hasTicket)', a: 'true', w: ['false', '15', 'isTeen'], y: '15 is in 13..19 and hasTicket is true.' },
        { match: [['Extract Function', 'Ctrl+Alt+M'], ['Rename', 'Shift+F6'], ['extract variable', 'name a complicated expression'], ['good name', 'says what it is or does']] },
        { tf: 'Renaming with the IDE updates the name in other files too.', a: true, y: 'It finds every real use of that name in the project.' },
        { build: 'val isTeen = age in 13..19', p: 'Store whether age is from 13 to 19 in isTeen' }
      ] },
      { t: 'Shorter and clearer', s: [
        { k: 'Loops into list tools', x: ['Many loops build a list or a total by hand. A list tool says the same thing in one line, and the name of the tool says what is happening.'], c: '// before\nval big = mutableListOf<Int>()\nfor (n in nums) {\n    if (n > 10) big.add(n)\n}\n// after\nval big = nums.filter { it > 10 }' },
        { out: 'val nums = listOf(4, 12, 30, 9)\nprintln(nums.filter { it > 10 })', a: '[12, 30]', w: ['[4, 9]', '[30]', '2'], y: '12 and 30 are over 10.' },
        { q: 'Which line does the same as this loop?', c: 'var total = 0\nfor (item in items) {\n    total += item.price\n}', a: 'val total = items.sumOf { it.price }', w: ['val total = items.count { it.price }', 'val total = items.map { it.price }', 'val total = items.filter { it.price }'], y: 'sumOf adds up what the lambda gives for each item.' },
        { k: 'Remove duplication', x: ['When the same code appears twice with small differences, move it into one function and pass the differences as parameters. A fix then happens in one place.'], c: '// before\nprintln("== Menu ==")\nprintln("== Basket ==")\n// after\nfun header(title: String) = println("== $title ==")\nheader("Menu")\nheader("Basket")' },
        { out: 'fun header(title: String) = println("== $title ==")\n\nheader("Pets")', a: '== Pets ==', w: ['Pets', '== title ==', '==Pets=='], y: 'The title is swapped into the template, with spaces kept.' },
        { k: 'when instead of chains', x: ['A long chain of if and else if that tests the same value reads better as a when.'], c: '// before\nval name = if (d == 1) "Mon" else if (d == 2) "Tue" else "?"\n// after\nval name = when (d) {\n    1 -> "Mon"\n    2 -> "Tue"\n    else -> "?"\n}' },
        { out: 'val d = 2\nval name = when (d) {\n    1 -> "Mon"\n    2 -> "Tue"\n    else -> "?"\n}\nprintln(name)', a: 'Tue', w: ['Mon', '?', '2'], y: 'd is 2, so the second branch gives Tue.' },
        { bug: ['// refactor of: count the names longer than 3 letters', 'val n = names.filter { it.length > 3 }', 'println(n)'], a: 1, y: 'filter gives a list, not a count. Use names.count { it.length > 3 }.' },
        { tf: 'Replacing a hand-written loop with a list tool changes what the code does.', a: false, y: 'Done right, it gives the same result with less code.' },
        { fill: 'val names = pets.___ { it.name }', p: 'Replace a loop that collects every pet\'s name', a: 'map', w: ['filter', 'sumOf', 'forEach'], y: 'map turns each pet into its name.' },
        { build: 'val total = items.sumOf { it.price }', p: 'Store the total of the prices of items in total' }
      ] },
      { t: 'Numbers and parameters', s: [
        { k: 'Name the magic numbers', x: ['Replace magic numbers with named constants. Kotlin lets you write big numbers with underscores, such as 1_000_000, which is easier to read.'], c: '// before\nif (total > 50) shipping = 0\n// after\nconst val FREE_SHIPPING_FROM = 50\nif (total > FREE_SHIPPING_FROM) shipping = 0' },
        { out: 'val big = 1_000_000\nprintln(big + 1)', a: '1000001', w: ['1_000_001', '1000000', 'An error'], y: 'The underscores are only for reading. The number prints without them.' },
        { tf: '1_000 and 1000 are the same number in Kotlin.', a: true, y: 'Underscores in a number are ignored by the compiler.' },
        { k: 'Long parameter lists', x: ['A function with many parameters is hard to call correctly, especially when several have the same type. Group values that belong together into a data class.'], c: '// before\nfun ship(name: String, street: String, town: String, code: String) { }\n// after\ndata class Address(val street: String, val town: String, val code: String)\nfun ship(name: String, to: Address) { }' },
        { q: 'What is the danger of fun ship(name: String, street: String, town: String)?', a: 'A caller could swap two strings and the compiler would not notice', w: ['Strings cannot be parameters', 'It will not compile', 'It is too fast'], y: 'All three are String, so the types cannot catch a mix-up.' },
        { k: 'Named arguments help too', x: ['When a call has several values of the same type, named arguments make it clear which is which. They are an easy first step before a bigger refactor.'], c: 'ship(name = "Ada", street = "1 Hill Road", town = "Leeds")' },
        { match: [['magic number', 'named constant'], ['1_000_000', 'easier to read big number'], ['many related parameters', 'a data class'], ['same-type arguments', 'named arguments']] },
        { out: 'data class Address(val street: String, val town: String)\nfun label(name: String, to: Address) = "$name, ${to.town}"\n\nprintln(label("Mia", Address("2 Elm Way", "York")))', a: 'Mia, York', w: ['Mia, 2 Elm Way', 'York, Mia', 'Mia, Address'], y: 'to.town is York.' },
        { bug: ['const val MAX_ITEMS = 10', 'fun canAdd(count: Int) = count < MAX_ITEMS', 'fun isFull(count: Int) = count >= 10'], a: 2, y: 'isFull still uses the magic number 10. It should use MAX_ITEMS.' },
        { fill: 'fun ship(name: String, to: ___)', p: 'Take the grouped address as one parameter', a: 'Address', w: ['String', 'List<String>', 'Any'], y: 'The data class groups street, town and code.' },
        { build: 'data class Address(val street: String, val town: String)', p: 'Write a data class Address with String properties street and town' }
      ] }
    ] },
    { t: 'Tools of the trade', d: 'Conventions, formatters, linters, warnings and Gradle tasks.', lessons: [
      { t: 'Kotlin coding conventions', s: [
        { k: 'Why conventions?', x: ['Kotlin has official coding conventions. When everyone follows them, any Kotlin code looks familiar and reviews talk about ideas, not spacing.'], c: 'class ShoppingBasket            // classes: UpperCamelCase\nfun totalPrice() = 0            // functions: lowerCamelCase\nval itemCount = 3               // properties: lowerCamelCase\nconst val MAX_ITEMS = 10        // constants: UPPER_SNAKE_CASE' },
        { match: [['class ShoppingBasket', 'UpperCamelCase'], ['fun totalPrice()', 'lowerCamelCase'], ['const val MAX_ITEMS', 'UPPER_SNAKE_CASE'], ['package com.kodo.shop', 'lower case']] },
        { q: 'Which class name follows the conventions?', a: 'OrderHistory', w: ['orderHistory', 'order_history', 'ORDER_HISTORY'], y: 'Classes use UpperCamelCase.' },
        { q: 'Which function name follows the conventions?', a: 'loadOrders', w: ['LoadOrders', 'load_orders', 'LOAD_ORDERS'], y: 'Functions use lowerCamelCase.' },
        { k: 'Layout', x: ['Indent with four spaces. Put the opening curly bracket at the end of the line, not on a line of its own. Put spaces around operators such as = and +, and after a colon in a type.'], c: 'fun total(items: List<Item>): Int {\n    var sum = 0\n    for (item in items) {\n        sum += item.price\n    }\n    return sum\n}' },
        { bug: ['fun area(w: Int, h: Int): Int', '{', '    return w * h', '}'], a: 1, y: 'The opening bracket belongs at the end of the line before, not on its own line.' },
        { tf: 'The Kotlin conventions indent code with four spaces.', a: true, y: 'Four spaces per level, not tabs.' },
        { k: 'Prefer the Kotlin way', x: ['The conventions also prefer val over var, expression bodies for short functions, and string templates over joining with +.'], c: '// preferred\nval label = "Total: $total"\nfun double(n: Int) = n * 2' },
        { q: 'Which line follows the conventions best?', a: 'val msg = "Hi $name"', w: ['var msg = "Hi " + name', 'val msg = "Hi " + name + ""', 'var msg: String = "Hi " + name'], y: 'A val with a template is the idiomatic form.' },
        { fill: 'const val ___ = 3', p: 'Name a constant for the most lives a player can have', a: 'MAX_LIVES', w: ['maxLives', 'MaxLives', 'max_lives'], y: 'Constants use UPPER_SNAKE_CASE.' },
        { build: 'val label = "Total: $total"', p: 'Store the text Total: followed by the value of total in label, using a template' }
      ] },
      { t: 'Formatters and linters', s: [
        { k: 'Formatting by machine', x: ['A formatter rewrites layout for you: spaces, indents, line breaks. In IntelliJ, Reformat Code is Ctrl+Alt+L. Teams run the same formatter so nobody argues about spacing.'], c: '// before\nfun f(a:Int,b:Int)=a+b\n// after Reformat Code\nfun f(a: Int, b: Int) = a + b' },
        { q: 'What does a formatter change?', a: 'Only the layout, such as spaces and indents', w: ['What the code does', 'The names of functions', 'Which libraries are used'], y: 'Formatting never changes behaviour.' },
        { k: 'ktlint', x: ['ktlint checks code against the Kotlin conventions and can fix layout problems. It is often added to Gradle with a plugin, giving tasks such as ktlintCheck and ktlintFormat.'], c: '$ ./gradlew ktlintCheck\nMain.kt:3:1 Unexpected indentation (6) (should be 4)\n\n$ ./gradlew ktlintFormat' },
        { q: 'ktlintCheck reports Unexpected indentation. What is the quickest fix?', a: 'Run ktlintFormat or Reformat Code', w: ['Delete the file', 'Ignore it forever', 'Rename the function'], y: 'Layout problems can be fixed by the tool itself.' },
        { k: 'detekt', x: ['detekt is a linter: it looks for code smells, not just layout. It reports rules such as LongMethod, LongParameterList, MagicNumber and ComplexCondition. Run it with ./gradlew detekt.'], c: '$ ./gradlew detekt\nMagicNumber - Pricing.kt:12:21\nLongParameterList - Shipping.kt:5:9' },
        { match: [['Reformat Code', 'fixes layout in the IDE'], ['ktlint', 'checks the Kotlin conventions'], ['detekt', 'finds code smells'], ['MagicNumber', 'a number with no name']] },
        { q: 'detekt reports LongParameterList. Which refactor from the last unit fits?', a: 'Group related parameters into a data class', w: ['Add more parameters', 'Make the function private', 'Rename the file'], y: 'Fewer, grouped parameters fix the smell.' },
        { tf: 'A linter can find problems that still compile and run.', a: true, y: 'Code smells are legal code that is hard to read or change.' },
        { tf: 'Running a formatter can change what a program prints.', a: false, y: 'A formatter only changes layout.' },
        { fill: '$ ./gradlew ___', p: 'Run the code smell checker', a: 'detekt', w: ['ktlintFormat', 'run', 'clean'], y: 'The detekt task runs the detekt linter.' },
        { build: 'fun f(a: Int) = a * 2', p: 'Write the formatted version of fun f(a:Int)=a*2' }
      ] },
      { t: 'Warnings', s: [
        { k: 'w: means look again', x: ['A warning does not stop the build, but it usually points at a real mistake or dead code. Professionals keep the warning count at zero.'], c: 'w: Main.kt:5:9 Variable \'count\' is never used.\nw: Main.kt:8:16 Unnecessary safe call on a non-null\n   receiver of type \'String\'.' },
        { q: 'Variable \'count\' is never used. What might this reveal?', a: 'You meant to use count somewhere and forgot', w: ['count is null', 'count is a constant', 'The file has no main'], y: 'An unused variable often means a missing line.' },
        { k: 'Common warnings', x: ['Unnecessary safe call: ?. on a value that can never be null. Condition is always true: an if that can only go one way. Something is deprecated: it still works but will be removed, so use the suggested replacement.'], c: 'val name = "Ada"\nprintln(name?.length)   // warning: unnecessary safe call\nif (true) { }           // IDE warning: condition is always true' },
        { out: 'val name = "Ada"\nprintln(name?.length)', a: '3', w: ['null', 'An error', 'Ada'], y: 'The warning does not stop it. name is not null, so the length is 3.' },
        { match: [['never used', 'dead or forgotten code'], ['unnecessary safe call', '?. on a non-null value'], ['always true', 'an if that cannot go both ways'], ['deprecated', 'will be removed: use the replacement']] },
        { k: 'Warnings as errors', x: ['A project can tell the compiler to treat every warning as an error, so none slip through. In build.gradle.kts:'], c: 'kotlin {\n    compilerOptions {\n        allWarningsAsErrors.set(true)\n    }\n}' },
        { q: 'Why might a team turn warnings into errors?', a: 'So warnings are fixed at once instead of piling up', w: ['Errors compile faster', 'To hide the warnings', 'Warnings are not shown otherwise'], y: 'Hundreds of old warnings hide the one that matters.' },
        { tf: 'A program with warnings still compiles and runs, unless warnings are set to be errors.', a: true, y: 'w: messages do not stop the build by default.' },
        { bug: ['val price: Int = 5', 'val safe = price?.plus(1)', 'println(safe)'], a: 1, y: 'price is a plain Int, so ?. is unnecessary. Use price + 1.' },
        { fill: 'allWarningsAsErrors.set(___)', p: 'Turn every warning into an error', a: 'true', w: ['false', 'null', '0'], y: 'true makes warnings fail the build.' },
        { build: 'println(name.length)', p: 'Print the length of name, which is never null, without a safe call' }
      ] },
      { t: 'Gradle tasks', s: [
        { k: 'The tasks you use daily', x: ['build compiles the code, runs the tests and packages the program. test runs the tests. run starts the program. clean deletes the build folder so the next build starts fresh.', 'check runs the tests and any linters set up in the build.'], c: '$ ./gradlew build\n$ ./gradlew test\n$ ./gradlew run\n$ ./gradlew clean' },
        { match: [['build', 'compile, test and package'], ['test', 'run the tests'], ['run', 'start the program'], ['clean', 'delete the build folder']] },
        { q: 'Which task should pass before you share your changes?', a: 'build', w: ['clean', 'run', 'tasks'], y: 'build compiles, tests and packages, so it checks the most.' },
        { k: 'Reading a failed build', x: ['A failed build names the task that failed, such as :compileKotlin or :test. Scroll up to the first e: line or the first FAILED test to find the cause.'], c: '> Task :compileKotlin FAILED\ne: Main.kt:7:5 Unresolved reference \'pritnln\'.\n\nBUILD FAILED in 2s' },
        { q: 'In that output, what stopped the build?', a: 'A typo on line 7 of Main.kt', w: ['A failing test', 'A missing build file', 'Gradle is not installed'], y: 'compileKotlin failed with an unresolved reference: pritnln is misspelled.' },
        { q: 'Which task failed when the output shows > Task :test FAILED?', a: 'The tests: at least one did not pass', w: ['Compiling', 'Starting the program', 'Downloading Gradle'], y: 'The task name tells you which step broke.' },
        { k: 'More detail', x: ['./gradlew tasks lists every task in the project. Adding --stacktrace shows the full stack trace when Gradle itself fails, and --info shows more of what Gradle is doing.'], c: '$ ./gradlew tasks\n$ ./gradlew build --stacktrace' },
        { tf: './gradlew tasks lists the tasks you can run.', a: true, y: 'It is a quick way to discover what a project offers.' },
        { bug: ['$ ./gradlew clean', '$ ./gradlew bulid'], a: 1, y: 'The task is build. Gradle cannot find a task called bulid.' },
        { fill: '$ ./gradlew ___ build', p: 'Start from a fresh build folder, then build', a: 'clean', w: ['run', 'test', 'tasks'], y: 'clean deletes old output, then build starts fresh.' },
        { build: '$ ./gradlew build --stacktrace', p: 'Run the build task and show full stack traces' }
      ] }
    ] }
  ]
});

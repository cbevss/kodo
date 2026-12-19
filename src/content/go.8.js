'use strict';
K.section('go', {
  t: 'Quality', d: 'Read error messages, debug with a method, write tests and use Go\'s tools.',
  units: [
    { t: 'Reading error messages', d: 'Understand what the compiler and a panic are telling you.', lessons: [
      { t: 'Compile errors', s: [
        { k: 'Where and what', x: ['A compile error names the file, the line and the column, then says what is wrong. Line 7, column 2 of main.go here:'], c: './main.go:7:2: declared and not used: total' },
        { q: 'In ./main.go:7:2, what is the 7?', a: 'The line number', w: ['The column', 'The number of errors', 'The Go version'], y: 'file:line:column. 7 is the line, 2 is the column.' },
        { q: 'What does declared and not used: total ask you to do?', a: 'Use total, or remove it', w: ['Declare total again', 'Rename the file', 'Add a semicolon'], y: 'Every variable you make must be used.' },
        { k: 'Unused imports', x: ['An import you do not use is an error too. Remove the line, or use the package.'], c: './main.go:4:2: "os" imported and not used' },
        { bug: ['import (', '    "fmt"', '    "strings"', ')', 'func main() {', '    fmt.Println("hi")', '}'], a: 2, y: 'strings is imported but never used, so Go refuses to compile.' },
        { k: 'Undefined names', x: ['undefined means Go cannot find the name. Usually it is a typo, a missing import, or a lower-case name from another package.'], c: './main.go:9:5: undefined: prnt' },
        { q: 'What most likely caused undefined: prnt?', a: 'A typo in a function name', w: ['A missing semicolon', 'A slow computer', 'An unused variable'], y: 'prnt is probably print or some other name spelled wrongly.' },
        { k: 'Fix the first one first', x: ['One mistake can cause several errors further down. Fix the first error in the list, compile again, and see what is left.'] },
        { tf: 'When there are many compile errors, start with the first.', a: true, y: 'Later errors are often caused by the first one.' },
        { match: [['declared and not used', 'a variable nobody reads'], ['imported and not used', 'an import nobody uses'], ['undefined', 'a name Go cannot find'], ['main.go:7:2', 'file, line, column']] },
        { out: '// compiling this gives one error\nfunc main() {\n    count := 3\n}', p: 'Which message does Go give?', a: 'declared and not used: count', w: ['undefined: count', '"fmt" imported and not used', 'missing return'], y: 'count is made but never used.' },
        { type: './main.go:7:2', p: 'Type the location for line 7, column 2 of main.go, as Go writes it' }
      ] },
      { t: 'Type errors', s: [
        { k: 'Wrong type', x: ['cannot use ... as ... means a value of one type is where another type is needed. The message names both.'], c: 'var age int = "nine"\n// cannot use "nine" (untyped string constant)\n//     as int value in variable declaration' },
        { q: 'What does cannot use "nine" ... as int value tell you?', a: 'A string was given where an int is needed', w: ['The variable is unused', 'nine is spelled wrongly', 'The file is missing'], y: 'The message names the value and the type that was wanted.' },
        { k: 'Mismatched types', x: ['Go never mixes types in a sum on its own. Adding an int and a float64 gives invalid operation ... mismatched types. Convert one of them.'], c: 'a := 2\nb := 1.5\nfmt.Println(a + b)\n// invalid operation: a + b\n//     (mismatched types int and float64)' },
        { fill: 'a := 2\nb := 1.5\nfmt.Println(___(a) + b)', p: 'Fix the sum', a: 'float64', w: ['int', 'string', 'float'], y: 'Converting a to float64 makes both sides the same type.' },
        { out: 'a := 2\nb := 1.5\nfmt.Println(float64(a) + b)', a: '3.5', w: ['3', '2 1.5', 'invalid operation'], y: 'With both as float64, the sum works: 2 + 1.5.' },
        { k: 'missing return', x: ['A function with a result type must return on every path. If Go can reach the end without a return, it reports missing return.'], c: 'func sign(n int) string {\n    if n < 0 {\n        return "negative"\n    }\n}   // missing return' },
        { bug: ['func grade(n int) string {', '    if n >= 50 {', '        return "pass"', '    }', '}'], a: 4, y: 'The function can reach its end without returning. Add return "fail" before the last bracket.' },
        { k: 'Wrong number of arguments', x: ['Calling a function with too few or too many values gives a message that shows what you passed and what it wants.'], c: 'add(1)\n// not enough arguments in call to add\n//     have (number)\n//     want (int, int)' },
        { q: 'add takes (int, int). What does add(1, 2, 3) give?', a: 'too many arguments in call to add', w: ['It uses the first two', 'missing return', 'declared and not used'], y: 'The call must match the parameters exactly.' },
        { tf: 'Go adds an int and a float64 for you without converting.', a: false, y: 'You must convert one so both have the same type.' },
        { match: [['cannot use ... as ...', 'wrong type in a place'], ['mismatched types', 'two types in one sum'], ['missing return', 'a path with no return'], ['not enough arguments', 'too few values in a call']] },
        { build: 'total := float64(a) + b', p: 'Store in total the int a, converted to float64, plus b' }
      ] },
      { t: 'Runtime panics', s: [
        { k: 'Errors while running', x: ['Some mistakes are only found while the program runs. They cause a panic, starting panic: runtime error: and a description.'], c: 's := []int{1, 2, 3}\nfmt.Println(s[3])\n// panic: runtime error: index out of range [3] with length 3' },
        { q: 'What does index out of range [3] with length 3 mean?', a: 'The code read index 3, but only 0 to 2 exist', w: ['The slice holds 3 threes', 'The slice is nil', 'The program ran 3 times'], y: 'A slice of length 3 has indexes 0, 1 and 2.' },
        { k: 'Nil maps and nil pointers', x: ['Writing to a nil map gives: assignment to entry in nil map.', 'Using a nil pointer gives: invalid memory address or nil pointer dereference. Something that should point to a value points to nothing.'], c: 'var p *Pet\nfmt.Println(p.Name)\n// panic: runtime error: invalid memory address\n//     or nil pointer dereference' },
        { q: 'Which code causes nil pointer dereference?', a: 'var p *Pet; fmt.Println(p.Name)', w: ['p := Pet{}; fmt.Println(p.Name)', 'var s []int; fmt.Println(len(s))', 'm := map[string]int{}; m["a"] = 1'], y: 'p is a nil pointer, so there is no Pet to read Name from.' },
        { k: 'Dividing by zero', x: ['Dividing an int by a variable that is 0 panics: integer divide by zero. Check the divisor first, or return an error.'], c: 'n := 0\nfmt.Println(10 / n)\n// panic: runtime error: integer divide by zero' },
        { bug: ['func average(total, count int) int {', '    return total / count', '}', 'func main() {', '    fmt.Println(average(10, 0))', '}'], a: 4, y: 'This call passes a count of 0, so the division inside average panics. Pass a count above 0, or have average check for 0 first.' },
        { match: [['index out of range', 'reading past the end'], ['assignment to entry in nil map', 'writing to a map never made'], ['nil pointer dereference', 'using a pointer to nothing'], ['integer divide by zero', 'dividing by 0']] },
        { tf: 'All mistakes in Go are found before the program runs.', a: false, y: 'Some, such as a bad index, only show while running.' },
        { q: 'Which change prevents index out of range in s[i]?', a: 'Check i < len(s) first', w: ['Check s != nil only', 'Make i a float64', 'Use fmt.Printf'], y: 'An index is valid only if it is below the length.' },
        { fill: 'if i ___ len(s) {\n    fmt.Println(s[i])\n}', p: 'Only read s[i] when i is a valid index', a: '<', w: ['<=', '>', '=='], y: 'Indexes run from 0 to len(s) - 1, so i must be less than len(s).' },
        { build: 'if count == 0 {', p: 'Start an if that runs when count is 0' }
      ] },
      { t: 'Reading a stack trace', s: [
        { k: 'The full report', x: ['After the panic line, Go lists the functions that were running, newest first. Each has its file and line under it.'], c: 'panic: runtime error: index out of range [3] with length 3\n\ngoroutine 1 [running]:\nmain.last(...)\n    /home/ada/app/main.go:8\nmain.main()\n    /home/ada/app/main.go:13 +0x1d\nexit status 2' },
        { q: 'In the trace, which function was running when the panic happened?', a: 'main.last', w: ['main.main', 'goroutine 1', 'runtime'], y: 'The first function listed is where it happened.' },
        { q: 'Which line of main.go actually panicked?', a: '8', w: ['13', '3', '1'], y: 'main.last is at main.go:8, the top of the list.' },
        { q: 'What does main.main() at main.go:13 tell you?', a: 'main called last on line 13', w: ['The panic was on line 13', 'main.go has 13 lines', 'main ran 13 times'], y: 'Lower entries are the callers, leading back to main.' },
        { k: 'Find your own code', x: ['In bigger programs the top lines may be inside the standard library. Read down until you reach the first line in your own files. That is usually where to look.', 'exit status 2 is how go run reports a panic.'] },
        { tf: 'The function at the top of a stack trace is the one that panicked.', a: true, y: 'The list starts from where the panic happened.' },
        { q: 'What does goroutine 1 [running] refer to?', a: 'The main goroutine, which was running main', w: ['The first error', 'Line 1 of the file', 'A second program'], y: 'Every program starts with goroutine 1 running main.' },
        { k: 'Ask what was wrong, not just where', x: ['The trace shows where. Then ask why: what value made index 3 appear? Follow the value back, often one caller up.'] },
        { q: 'last(s) reads s[len(s)] and panics. What is the fix?', a: 'Read s[len(s)-1]', w: ['Read s[len(s)+1]', 'Make s bigger', 'Recover from the panic'], y: 'The last index is one less than the length.' },
        { bug: ['func last(s []int) int {', '    return s[len(s)]', '}'], a: 1, y: 'Indexes stop at len(s) - 1. s[len(s)] is always out of range.' },
        { match: [['panic: ...', 'what went wrong'], ['main.last(...)', 'where it happened'], ['main.go:13', 'file and line of a caller'], ['exit status 2', 'the program ended in a panic']] },
        { build: 'return s[len(s)-1]', p: 'Return the last value of s' }
      ] }
    ] },
    { t: 'Debugging', d: 'A calm method for finding bugs, and the tools that help.', lessons: [
      { t: 'A method', s: [
        { k: 'Make it happen again', x: ['First, find a way to make the bug happen every time. A bug you can repeat is a bug you can fix.', 'Write down the exact input and what you expected to see.'] },
        { k: 'Make it small', x: ['Shrink the problem: remove code and input until the bug only just still happens. The smaller the example, the fewer places to look.'] },
        { q: 'What is the first step in debugging?', a: 'Make the bug happen reliably', w: ['Change code until it works', 'Rewrite the program', 'Ask for a new computer'], y: 'You cannot check a fix for a bug you cannot repeat.' },
        { k: 'Guess, then check', x: ['Make one guess about the cause, then check it with one small test or print. Change one thing at a time, or you will not know what fixed it.', 'When it is fixed, add a test so it never comes back.'] },
        { q: 'You change three things and the bug goes away. What is the problem?', a: 'You do not know which change fixed it', w: ['Nothing, it works', 'Three is too few', 'Go only allows one change'], y: 'One change at a time shows which one mattered.' },
        { tf: 'Explaining the code out loud, line by line, often reveals the bug.', a: true, y: 'Saying what each line does makes wrong assumptions stand out.' },
        { q: 'A total is wrong for the input [2, 3] but right for [] and [5]. What is a good next guess?', a: 'Something goes wrong when there is more than one value', w: ['Go cannot add', 'The computer is broken', 'Slices cannot hold two values'], y: 'The smallest input that fails points at the cause.' },
        { out: 'total := 0\nfor i := 1; i < 3; i++ {\n    total += []int{2, 3, 4}[i]\n}\nfmt.Println(total)', p: 'This was meant to add all three values. What does it print?', a: '7', w: ['9', '6', '5'], y: 'i starts at 1, so the 2 at index 0 is skipped: 3 + 4.' },
        { bug: ['nums := []int{2, 3, 4}', 'total := 0', 'for i := 1; i < len(nums); i++ {', '    total += nums[i]', '}'], a: 2, y: 'The loop must start at 0 to include the first value.' },
        { match: [['reproduce', 'make it happen every time'], ['shrink', 'remove what does not matter'], ['guess and check', 'one change at a time'], ['add a test', 'keep it fixed']] },
        { build: 'total += nums[i]', p: 'Add the value of nums at index i to total' }
      ] },
      { t: 'Printing to look inside', s: [
        { k: 'More detail than %v', x: ['%+v adds field names. %#v prints the value as Go code, with types and quotes. Both show more than Println.', 'Pet here is the plain struct with Name and Age, with no String method.'], c: 'p := Pet{Name: "Kodo", Age: 3}\nfmt.Printf("%v\\n", p)\nfmt.Printf("%+v\\n", p)\nfmt.Printf("%#v\\n", p)', o: '{Kodo 3}\n{Name:Kodo Age:3}\nmain.Pet{Name:"Kodo", Age:3}' },
        { out: 'p := Pet{Name: "Rex", Age: 5}\nfmt.Printf("%+v\\n", p)', a: '{Name:Rex Age:5}', w: ['{Rex 5}', 'main.Pet{Name:"Rex", Age:5}', '{Name: Rex, Age: 5}'], y: '%+v shows each field name before its value.' },
        { out: 'fmt.Printf("%#v\\n", []int{1, 2})', a: '[]int{1, 2}', w: ['[1 2]', '[]int[1 2]', '{1, 2}'], y: '%#v writes the value the way you would type it in Go.' },
        { k: 'Hidden spaces with %q', x: ['%q prints a string inside quote marks. Stray spaces and empty strings become visible.'], c: 'name := "Ada "\nfmt.Printf("%q\\n", name)\nfmt.Printf("%q\\n", "")', o: '"Ada "\n""' },
        { out: 'fmt.Printf("%q\\n", " hi")', a: '" hi"', w: ['hi', ' hi', '"hi"'], y: '%q shows the quotes, so the leading space is easy to see.' },
        { q: 'A name check fails though the name looks right. Which verb would show a hidden space?', a: '%q', w: ['%d', '%T', '%v'], y: '%q wraps the string in quotes, showing spaces at either end.' },
        { k: 'nil or empty?', x: ['Println shows a nil slice and an empty slice the same way: []. %#v tells them apart.'], c: 'var a []int\nb := []int{}\nfmt.Printf("%#v %#v\\n", a, b)', o: '[]int(nil) []int{}' },
        { out: 'var s []string\nfmt.Printf("%#v\\n", s)', a: '[]string(nil)', w: ['[]', '[]string{}', 'nil'], y: 's was never made, so %#v shows it is nil.' },
        { match: [['%v', 'the plain value'], ['%+v', 'with field names'], ['%#v', 'as Go code'], ['%T', 'the type'], ['%q', 'a string in quotes']] },
        { tf: 'Debug prints should be removed or turned into proper logging once the bug is fixed.', a: true, y: 'Left behind, they clutter the output.' },
        { build: 'fmt.Printf("%+v\\n", p)', p: 'Print p with its field names, then a new line' }
      ] },
      { t: 'The log package', s: [
        { k: 'log.Println', x: ['The log package prints messages with the date and time in front. It writes to standard error, os.Stderr, not to standard output.'], c: 'log.Println("starting")\n// 2026/12/19 10:30:00 starting' },
        { q: 'Where does log.Println write by default?', a: 'Standard error, os.Stderr', w: ['Standard output, os.Stdout', 'A file named log.txt', 'Nowhere until you set it up'], y: 'Log messages go to standard error, kept apart from normal output.' },
        { k: 'Changing the prefix', x: ['log.SetFlags(0) removes the date and time. log.SetPrefix adds your own text in front. log.Printf works like Printf.'], c: 'log.SetFlags(0)\nlog.SetPrefix("app: ")\nlog.Printf("loaded %d items", 3)', o: 'app: loaded 3 items' },
        { out: 'log.SetFlags(0)\nlog.Println("ready")', p: 'What appears on the screen?', a: 'ready', w: ['2026/12/19 ready', 'log: ready', '"ready"'], y: 'With the flags set to 0, there is no date or time.' },
        { out: 'log.SetFlags(0)\nlog.SetPrefix("[db] ")\nlog.Println("connected")', p: 'What appears on the screen?', a: '[db] connected', w: ['connected', '[db]connected', 'db: connected'], y: 'The prefix, with its space, comes before the message.' },
        { k: 'log.Fatal', x: ['log.Fatal prints the message and ends the program with exit status 1. Deferred calls do not run.', 'Use it only in main, for errors the program cannot go on after.'], c: 'cfg, err := os.ReadFile("config.txt")\nif err != nil {\n    log.Fatal(err)\n}' },
        { tf: 'Deferred calls run when log.Fatal ends the program.', a: false, y: 'log.Fatal exits at once, skipping deferred calls.' },
        { q: 'Where should log.Fatal be used?', a: 'In main, for errors the program cannot recover from', w: ['In every function that gets an error', 'Inside tests only', 'In place of return nil'], y: 'Other functions should return their errors so the caller can decide.' },
        { fill: 'log.___(0)\nlog.Println("no date here")', a: 'SetFlags', w: ['SetPrefix', 'Fatal', 'Printf'], y: 'SetFlags(0) turns off the date and time.' },
        { bug: ['func load(name string) []byte {', '    data, err := os.ReadFile(name)', '    if err != nil {', '        log.Fatal(err)', '    }', '    return data', '}'], a: 3, y: 'A helper should return the error, not end the whole program. Leave that choice to main.' },
        { build: 'log.Printf("loaded %d items", n)', p: 'Log the message loaded, the number n, then items' }
      ] },
      { t: 'go vet and a debugger', s: [
        { k: 'go vet', x: ['go vet looks for code that compiles but is probably wrong. A common catch is a Printf gap that does not match its value.'], c: 'fmt.Printf("%d\\n", name)\n\n$ go vet ./...\n./main.go:9:2: fmt.Printf format %d has arg name\n    of wrong type string' },
        { q: 'What does go vet do?', a: 'Finds code that compiles but is likely a mistake', w: ['Runs the tests', 'Formats the code', 'Makes a binary'], y: 'vet reports suspicious code the compiler allows.' },
        { bug: ['score := 7', 'name := "Ada"', 'fmt.Printf("%s scored %s\\n", name, score)'], a: 2, y: 'score is an int, so its gap should be %d. go vet reports this.' },
        { tf: 'go test runs some go vet checks automatically.', a: true, y: 'go test runs a small set of vet checks before the tests.' },
        { k: 'A debugger', x: ['A debugger pauses a running program so you can look around. Go\'s is called Delve, and its command is dlv.', 'A breakpoint is a line where the program should pause.'], c: '$ dlv debug\n(dlv) break main.go:12\n(dlv) continue\n(dlv) print total\n6\n(dlv) next' },
        { q: 'What is a breakpoint?', a: 'A line where the program pauses in the debugger', w: ['A line that causes a panic', 'The end of the program', 'A broken test'], y: 'The program stops there so you can inspect values.' },
        { k: 'Moving through code', x: ['continue runs to the next breakpoint. next runs one line. step goes into a function call. print shows a value.', 'Most editors offer the same with buttons, using Delve underneath.'] },
        { match: [['break', 'set a pause point'], ['continue', 'run to the next pause'], ['next', 'run one line'], ['step', 'go into a call'], ['print', 'show a value']] },
        { q: 'You are paused on a line that calls total(items). Which command goes inside total?', a: 'step', w: ['next', 'continue', 'print'], y: 'next would run the whole call. step enters it.' },
        { fill: '(dlv) ___ main.go:20', p: 'Set a breakpoint on line 20', a: 'break', w: ['stop', 'pause', 'next'], y: 'break sets a breakpoint.' },
        { type: 'go vet ./...', p: 'Run go vet on every package in the module' }
      ] }
    ] },
    { t: 'Writing tests', d: 'Check your code automatically with the testing package.', lessons: [
      { t: 'A first test', s: [
        { k: 'Test files', x: ['Tests live next to the code, in files whose names end in _test.go. They use the testing package.', 'A test is a function whose name starts with Test, taking t *testing.T.'], c: '// calc_test.go\npackage calc\nimport "testing"\nfunc TestAdd(t *testing.T) {\n    if got := Add(2, 3); got != 5 {\n        t.Errorf("Add(2, 3) = %d; want 5", got)\n    }\n}' },
        { q: 'Which file name would Go treat as a test file?', a: 'calc_test.go', w: ['test_calc.go', 'calc.test.go', 'calcTest.go'], y: 'Test files end in _test.go.' },
        { q: 'Which is a valid test function heading?', a: 'func TestAdd(t *testing.T)', w: ['func testAdd(t *testing.T)', 'func TestAdd()', 'func AddTest(t testing.T)'], y: 'The name starts with Test and it takes *testing.T.' },
        { k: 'Reporting a failure', x: ['t.Errorf marks the test as failed and records a message, then the test carries on.', 'By custom, the message says what was called, what it got and what was wanted.'] },
        { fill: 'if got := Add(1, 1); got != 2 {\n    t.___("Add(1, 1) = %d; want 2", got)\n}', a: 'Errorf', w: ['Printf', 'Fatal', 'Println'], y: 't.Errorf fails the test with a message.' },
        { k: 'Running tests', x: ['go test runs every test in the package. When all pass, it prints ok, the package and the time taken.'], c: '$ go test\nok      example.com/calc    0.002s' },
        { q: 'What does ok at the start of go test output mean?', a: 'Every test in the package passed', w: ['At least one test passed', 'The code compiled', 'No tests were found'], y: 'ok means no test failed.' },
        { tf: 'A test file must be in the same folder as the code it tests.', a: true, y: 'Tests sit beside the code, in the same package folder.' },
        { bug: ['func TestDouble(t *testing.T) {', '    got := Double(4)', '    if got != 8 {', '        fmt.Println("wrong answer")', '    }', '}'], a: 3, y: 'Printing does not fail the test. Use t.Errorf.' },
        { match: [['_test.go', 'a test file'], ['TestX', 'a test function'], ['t.Errorf', 'fail with a message'], ['go test', 'run the tests']] },
        { build: 't.Errorf("got %d; want %d", got, want)', p: 'Fail the test, showing got and want' }
      ] },
      { t: 'Reading test output', s: [
        { k: 'A failure', x: ['A failing test prints --- FAIL, the test\'s name, and each message with its file and line. Then the package is marked FAIL.'], c: '--- FAIL: TestAdd (0.00s)\n    calc_test.go:8: Add(2, 3) = 6; want 5\nFAIL\nFAIL    example.com/calc    0.003s' },
        { q: 'In this output, what did Add(2, 3) return?', a: '6', w: ['5', '8', '0'], y: 'The message says Add(2, 3) = 6; want 5.' },
        { q: 'Which line of the test file reported the failure?', a: '8', w: ['2', '3', '0'], y: 'calc_test.go:8 is the line of the t.Errorf call.' },
        { k: 'More detail with -v', x: ['go test -v prints each test as it runs and passes.'], c: '$ go test -v\n=== RUN   TestAdd\n--- PASS: TestAdd (0.00s)\n=== RUN   TestSub\n--- PASS: TestSub (0.00s)\nPASS\nok      example.com/calc    0.002s' },
        { q: 'How many tests passed in the -v output?', a: '2', w: ['1', '3', '0'], y: 'TestAdd and TestSub both show PASS.' },
        { k: 'Choosing tests', x: ['-run picks tests whose names match a pattern: go test -run Sub runs only tests with Sub in the name.', 'go test ./... runs the tests of every package in the module.'] },
        { q: 'Which command runs only TestSub?', a: 'go test -run TestSub', w: ['go test TestSub', 'go run TestSub', 'go test -v'], y: '-run takes a pattern for test names.' },
        { tf: 'go test ./... runs the tests in every package of the module.', a: true, y: './... means this folder and everything below.' },
        { q: 'Why write messages as got and want?', a: 'So a failure shows at once what happened and what was expected', w: ['Go requires those words', 'It makes the test faster', 'To hide the values'], y: 'A good message saves you from opening the code.' },
        { match: [['--- FAIL', 'a test failed'], ['--- PASS', 'a test passed'], ['-v', 'show every test'], ['-run', 'pick tests by name']] },
        { type: 'go test -run TestAdd -v', p: 'Run only TestAdd, showing each test as it runs' }
      ] },
      { t: 'Table-driven tests', s: [
        { k: 'Many cases, one loop', x: ['Instead of a test for each case, write a table: a slice of cases. Each case holds the inputs and the wanted answer.', 'The struct here has no name; it is used only for this table. Values in {2, 3, 5} fill the fields in order.'], c: 'tests := []struct {\n    a, b, want int\n}{\n    {2, 3, 5},\n    {-1, 1, 0},\n    {0, 0, 0},\n}' },
        { k: 'The loop', x: ['Loop over the table and check each case. The message includes the inputs, so you know which case failed.'], c: 'for _, tc := range tests {\n    got := Add(tc.a, tc.b)\n    if got != tc.want {\n        t.Errorf("Add(%d, %d) = %d; want %d", tc.a, tc.b, got, tc.want)\n    }\n}' },
        { q: 'How many cases does the table in the card hold?', a: '3', w: ['1', '2', '5'], y: 'There are three lines of values.' },
        { q: 'In the case {-1, 1, 0}, what is want?', a: '0', w: ['-1', '1', 'Nothing'], y: 'The values fill a, b and want in order.' },
        { out: 'type sum struct{ a, b, want int }\ntests := []sum{{1, 1, 2}, {2, 2, 5}, {3, 0, 3}}\nfails := 0\nfor _, tc := range tests {\n    if tc.a+tc.b != tc.want {\n        fails++\n    }\n}\nfmt.Println(fails)', a: '1', w: ['0', '2', '3'], y: 'Only {2, 2, 5} is wrong, since 2 + 2 is 4.' },
        { k: 'Adding a case is one line', x: ['To test a new input, add one line to the table. No new code is needed. This is the most common shape of test in Go.'] },
        { fill: 'for _, tc := range ___ {\n    if got := Add(tc.a, tc.b); got != tc.want {\n        t.Errorf("got %d", got)\n    }\n}', a: 'tests', w: ['tc', 't', 'range'], y: 'The loop goes over the table, tests.' },
        { match: [['tests', 'the table of cases'], ['tc', 'one case'], ['tc.want', 'the wanted answer'], ['range tests', 'loop over every case']] },
        { tf: 'In a table-driven test, a new case usually needs a new test function.', a: false, y: 'You add one line to the table.' },
        { bug: ['for _, tc := range tests {', '    got := Add(tc.a, tc.b)', '    if got != tc.want {', '        t.Errorf("wrong")', '    }', '}'], a: 3, y: 'The message does not say which case failed or what came back. Include the inputs, got and want.' },
        { build: 'got := Add(tc.a, tc.b)', p: 'Store in got the result of Add on the case\'s a and b' }
      ] },
      { t: 'Subtests', s: [
        { k: 't.Run', x: ['t.Run runs a named subtest. Each table case gets its own name, which shows in the output and can be picked with -run.'], c: 'tests := []struct {\n    name       string\n    a, b, want int\n}{\n    {"small", 2, 3, 5},\n    {"negatives", -2, -3, -5},\n}' },
        { k: 'A subtest per case', x: ['The function given to t.Run gets its own t. A failure is reported under the test name, a slash and the case name.'], c: 'for _, tc := range tests {\n    t.Run(tc.name, func(t *testing.T) {\n        if got := Add(tc.a, tc.b); got != tc.want {\n            t.Errorf("got %d; want %d", got, tc.want)\n        }\n    })\n}' },
        { q: 'The negatives case fails. Which name appears in the output?', a: 'TestAdd/negatives', w: ['TestAdd', 'negatives/TestAdd', 'TestAdd.negatives'], y: 'Subtests are named test/case.' },
        { q: 'Which command runs only the negatives case?', a: 'go test -run TestAdd/negatives', w: ['go test negatives', 'go test -v negatives', 'go run TestAdd/negatives'], y: '-run accepts the test and subtest names with a slash.' },
        { fill: 't.___(tc.name, func(t *testing.T) {\n    // check one case\n})', a: 'Run', w: ['Test', 'Errorf', 'Case'], y: 't.Run starts a named subtest.' },
        { k: 'Errorf or Fatalf', x: ['t.Errorf records a failure and carries on. t.Fatalf records it and stops this test at once.', 'Use Fatalf when going on makes no sense, such as when setup failed or a value you need is nil.'], c: 'shop, err := NewShop("Kodo")\nif err != nil {\n    t.Fatalf("NewShop: %v", err)\n}\n// shop is safe to use from here' },
        { q: 'Why use t.Fatalf when NewShop returns an error?', a: 'The rest of the test would use a nil shop and panic', w: ['Fatalf is faster', 'Errorf cannot print errors', 'Fatalf ends every test in the package'], y: 'Stopping this test straight away avoids a confusing panic.' },
        { tf: 't.Errorf stops the test straight away.', a: false, y: 't.Errorf lets the test carry on. t.Fatalf stops it.' },
        { match: [['t.Run', 'a named subtest'], ['t.Errorf', 'fail and carry on'], ['t.Fatalf', 'fail and stop this test'], ['TestAdd/small', 'a subtest\'s full name']] },
        { bug: ['s, err := NewShop("")', 'if err != nil {', '    t.Errorf("NewShop: %v", err)', '}', 'fmt.Println(s.Name)'], a: 2, y: 'After the error the test carries on and uses a nil s. Use t.Fatalf to stop.' },
        { build: 't.Fatalf("NewShop: %v", err)', p: 'Fail and stop the test with the message NewShop: and the error' }
      ] }
    ] },
    { t: 'More about tests', d: 'Test errors, measure coverage and speed, and write examples and helpers.', lessons: [
      { t: 'Testing errors', s: [
        { k: 'The bad path matters too', x: ['Test that bad input gives an error, not just that good input works. Many bugs hide in the paths nobody tried.'], c: 'func TestDivideByZero(t *testing.T) {\n    _, err := Divide(1, 0)\n    if err == nil {\n        t.Fatal("expected an error, got nil")\n    }\n}' },
        { q: 'What does TestDivideByZero check?', a: 'That dividing by zero returns an error', w: ['That 1 / 0 is 0', 'That Divide panics', 'That Divide is fast'], y: 'It fails if err is nil.' },
        { k: 'Checking which error', x: ['If your package has named errors, check for the right one with errors.Is.'], c: 'var ErrZero = errors.New("divide by zero")\n\n_, err := Divide(1, 0)\nif !errors.Is(err, ErrZero) {\n    t.Errorf("got %v; want ErrZero", err)\n}' },
        { fill: 'if !errors.___(err, ErrZero) {\n    t.Errorf("got %v; want ErrZero", err)\n}', a: 'Is', w: ['As', 'New', 'Equal'], y: 'errors.Is checks for a particular named error.' },
        { k: 'A table with errors', x: ['A table can hold a wantErr field, so good and bad cases sit side by side.'], c: 'tests := []struct {\n    in      string\n    want    int\n    wantErr bool\n}{\n    {"12", 12, false},\n    {"x", 0, true},\n}' },
        { out: 'cases := []struct{ in string; wantErr bool }{\n    {"5", false}, {"five", true}, {"", true},\n}\nbad := 0\nfor _, c := range cases {\n    _, err := strconv.Atoi(c.in)\n    if (err != nil) != c.wantErr { bad++ }\n}\nfmt.Println(bad)', p: 'How many cases fail?', a: '0', w: ['1', '2', '3'], y: 'Atoi works on "5" and fails on "five" and "", exactly as each case expects.' },
        { q: 'What does (err != nil) != c.wantErr mean?', a: 'Whether an error happened does not match what the case expected', w: ['There was an error', 'There was no error', 'The error message is wrong'], y: 'It compares two bools: got an error, and wanted an error.' },
        { tf: 'Testing only good input is enough.', a: false, y: 'Bad input must be handled too, and tests prove it is.' },
        { bug: ['_, err := Divide(1, 0)', 'if err != nil {', '    t.Fatal("expected an error")', '}'], a: 1, y: 'The test should fail when err is nil. The condition must be err == nil.' },
        { match: [['err == nil', 'no error came back'], ['errors.Is', 'which named error'], ['wantErr', 'a table field for bad cases'], ['t.Fatal', 'stop with a message']] },
        { build: 'if !errors.Is(err, ErrZero) {', p: 'Start an if that runs when err is not ErrZero' }
      ] },
      { t: 'Coverage', s: [
        { k: 'How much code ran', x: ['go test -cover reports what share of your code\'s statements ran during the tests.'], c: '$ go test -cover\nok      example.com/calc    0.002s  coverage: 75.0% of statements' },
        { q: 'What does coverage: 75.0% of statements mean?', a: 'The tests ran three quarters of the statements', w: ['75% of the tests passed', 'The code is 75% correct', '75 tests ran'], y: 'Coverage measures which code ran, not whether it is right.' },
        { k: 'Seeing the gaps', x: ['Save the details to a file, then view them in a browser. Lines that never ran are shown in red.'], c: '$ go test -coverprofile=cover.out\n$ go tool cover -html=cover.out' },
        { q: 'Which command shows, line by line, what the tests missed?', a: 'go tool cover -html=cover.out', w: ['go test -v', 'go vet ./...', 'go build -cover'], y: 'It opens a page with untested lines in red.' },
        { k: 'What coverage does not tell you', x: ['A line can run without being checked: a test that calls a function but tests nothing gives coverage and finds no bugs.', 'Use coverage to find untested code, not as a score to chase to 100%.'] },
        { tf: '100% coverage means the code has no bugs.', a: false, y: 'Code can run in a test without its result being checked.' },
        { q: 'Coverage shows an error branch never runs. What should you do?', a: 'Add a test with input that causes that error', w: ['Delete the branch', 'Ignore it', 'Run go test twice'], y: 'Untested error paths are where bugs hide.' },
        { bug: ['func TestAdd(t *testing.T) {', '    Add(2, 3)', '}'], a: 1, y: 'The result is never checked, so this test covers Add but proves nothing.' },
        { fill: '$ go test ___', p: 'Show the coverage of the tests', a: '-cover', w: ['-v', '-run', '-html'], y: '-cover adds the coverage figure.' },
        { match: [['-cover', 'show the percentage'], ['-coverprofile', 'save the details'], ['go tool cover -html', 'see untested lines'], ['red lines', 'code no test ran']] },
        { type: 'go test -coverprofile=cover.out', p: 'Run the tests and save coverage details to cover.out' }
      ] },
      { t: 'Benchmarks', s: [
        { k: 'Measuring speed', x: ['A benchmark measures how long code takes. It is a function starting Benchmark, taking b *testing.B, in a _test.go file.', 'for b.Loop() runs the code as many times as needed for a steady measurement.'], c: 'func BenchmarkJoin(b *testing.B) {\n    parts := []string{"a", "b", "c"}\n    for b.Loop() {\n        strings.Join(parts, ",")\n    }\n}' },
        { q: 'Which is a valid benchmark heading?', a: 'func BenchmarkJoin(b *testing.B)', w: ['func TestJoin(b *testing.B)', 'func BenchJoin(t *testing.T)', 'func BenchmarkJoin()'], y: 'Benchmarks start with Benchmark and take *testing.B.' },
        { k: 'Running them', x: ['go test does not run benchmarks unless asked. -bench=. runs them all. The result shows how many times it ran and the time for each run.'], c: '$ go test -bench=.\nBenchmarkJoin-8    25000000    45.2 ns/op\nok      example.com/text    1.3s' },
        { q: 'In 45.2 ns/op, what is ns/op?', a: 'Nanoseconds for each run of the code', w: ['Number of operations', 'Seconds in total', 'Bytes used'], y: 'op is one run of the loop body. ns is a nanosecond, a billionth of a second.' },
        { q: 'Why is b.Loop() used instead of running the code once?', a: 'One run is too quick and noisy to time well', w: ['Go cannot run code once', 'It makes the code faster', 'It counts the lines'], y: 'Many runs give a steady average.' },
        { k: 'Memory too', x: ['-benchmem adds how many bytes and memory allocations each run needed. Fewer is usually faster.', 'Older code writes for i := 0; i < b.N; i++ instead of for b.Loop(). Both work.'], c: '$ go test -bench=. -benchmem\nBenchmarkJoin-8  25000000  45.2 ns/op  8 B/op  1 allocs/op' },
        { q: 'What does 1 allocs/op mean?', a: 'Each run asked for new memory once', w: ['One run happened', 'One byte was used', 'One error happened'], y: 'An allocation is a request for new memory.' },
        { tf: 'go test runs benchmarks every time, even without -bench.', a: false, y: 'Benchmarks only run with -bench.' },
        { fill: 'func BenchmarkSum(b *testing.B) {\n    for b.___() {\n        Sum(nums)\n    }\n}', a: 'Loop', w: ['N', 'Run', 'Next'], y: 'for b.Loop() repeats the code for the measurement.' },
        { match: [['-bench=.', 'run all benchmarks'], ['ns/op', 'time per run'], ['B/op', 'bytes per run'], ['allocs/op', 'allocations per run']] },
        { type: 'go test -bench=. -benchmem', p: 'Run all benchmarks, showing memory use too' }
      ] },
      { t: 'Examples and helpers', s: [
        { k: 'Example functions', x: ['A function named Example plus a name, with an // Output: comment, is both documentation and a test. go test runs it and checks the printed output.'], c: 'func ExampleAdd() {\n    fmt.Println(Add(2, 3))\n    // Output: 5\n}' },
        { q: 'When does ExampleAdd fail?', a: 'When it prints something other than 5', w: ['Never, it is only a comment', 'When Add is slow', 'When it prints anything'], y: 'go test compares the real output with the Output comment.' },
        { out: 'func ExampleShout() {\n    fmt.Println(strings.ToUpper("hi") + "!")\n    // Output: ___\n}', p: 'What should the Output comment say for this example to pass?', a: 'HI!', w: ['hi!', 'HI', 'Hi!'], y: 'ToUpper gives "HI", then "!" is added.' },
        { tf: 'Example functions also appear in the package\'s documentation.', a: true, y: 'go doc and pkg.go.dev show them, so they are checked docs.' },
        { k: 'Test helpers', x: ['Repeated checks can go in a helper. Calling t.Helper() first makes failures point at the line in the test, not inside the helper.'], c: 'func assertEqual(t *testing.T, got, want int) {\n    t.Helper()\n    if got != want {\n        t.Errorf("got %d; want %d", got, want)\n    }\n}' },
        { q: 'What does t.Helper() change?', a: 'Failures report the caller\'s line, not the helper\'s', w: ['It makes the test faster', 'It runs the test twice', 'It hides failures'], y: 'The line that matters is where the helper was called.' },
        { k: 'testdata', x: ['A folder named testdata holds files your tests read, such as sample input. The go tool ignores it when building.'], c: 'data, err := os.ReadFile("testdata/orders.csv")\nif err != nil {\n    t.Fatal(err)\n}' },
        { q: 'What is the testdata folder for?', a: 'Files that tests read, such as sample input', w: ['Test results', 'Compiled tests', 'The go.mod file'], y: 'Tests run in the package folder, so testdata/ paths just work.' },
        { fill: 'func assertEqual(t *testing.T, got, want int) {\n    t.___()\n    if got != want {\n        t.Errorf("got %d; want %d", got, want)\n    }\n}', a: 'Helper', w: ['Run', 'Fatal', 'Errorf'], y: 't.Helper() marks the function as a helper.' },
        { match: [['ExampleAdd', 'a checked example'], ['// Output:', 'the expected output'], ['t.Helper()', 'report the caller\'s line'], ['testdata', 'files for tests']] },
        { build: 'assertEqual(t, Add(2, 3), 5)', p: 'Use assertEqual to check that Add(2, 3) gives 5' }
      ] }
    ] },
    { t: 'Tools and refactoring', d: 'Format, lint, improve and build code the way Go teams do.', lessons: [
      { t: 'gofmt', s: [
        { k: 'One format for everyone', x: ['gofmt rewrites Go code into the one standard layout: tabs for indents, spaces around operators, braces in place. Almost all Go code is formatted this way.', 'No team argues about style, because the tool decides.'], c: 'func add(a int,b int)int{return a+b}\n\n// after gofmt:\nfunc add(a int, b int) int { return a + b }' },
        { q: 'What does gofmt do?', a: 'Rewrites code into the standard layout', w: ['Finds bugs', 'Runs the tests', 'Makes the code faster'], y: 'It only changes layout, never behaviour.' },
        { k: 'Running it', x: ['go fmt ./... formats every package in the module. gofmt -l lists files that are not formatted, which is handy in automatic checks.', 'Most editors run it each time you save.'], c: '$ go fmt ./...\n$ gofmt -l .\nmain.go' },
        { q: 'What does gofmt -l . print?', a: 'The names of files that need formatting', w: ['Every line of code', 'The number of errors', 'Nothing ever'], y: '-l lists files whose layout differs from gofmt\'s.' },
        { k: 'goimports', x: ['goimports does what gofmt does, and also adds missing imports and removes unused ones. Many editors use it instead of gofmt.'] },
        { q: 'Which tool would remove an unused import for you?', a: 'goimports', w: ['gofmt', 'go test', 'go vet'], y: 'goimports manages the import list as well as layout.' },
        { tf: 'gofmt can change what a program does.', a: false, y: 'It only changes spacing and layout.' },
        { tf: 'Go code uses tabs for indentation after gofmt.', a: true, y: 'gofmt indents with tabs.' },
        { q: 'Two people disagree about where braces go. What settles it in Go?', a: 'gofmt', w: ['A vote', 'The oldest file', 'go vet'], y: 'gofmt has one answer, and everyone uses it.' },
        { match: [['gofmt', 'standard layout'], ['go fmt ./...', 'format the whole module'], ['gofmt -l', 'list unformatted files'], ['goimports', 'layout and imports']] },
        { type: 'go fmt ./...', p: 'Format every package in the module' }
      ] },
      { t: 'Linters', s: [
        { k: 'Beyond the compiler', x: ['A linter reads code and points out likely mistakes and poor style. go vet is the built-in one.', 'staticcheck is a popular, stricter linter. golangci-lint runs many linters together.'], c: '$ go vet ./...\n$ staticcheck ./...\n$ golangci-lint run' },
        { q: 'What does a linter do?', a: 'Points out code that is likely wrong or unclear', w: ['Compiles the code', 'Formats the code', 'Downloads packages'], y: 'It reads code and warns, without running it.' },
        { k: 'Typical catches', x: ['Linters find errors that are never checked, code that can never run, deprecated functions, and variables that hide other variables with the same name.'] },
        { bug: ['data := []byte("hi")', 'err := os.WriteFile("out.txt", data, 0644)', 'if err != nil {', '    return err', '}', 'os.Remove("old.txt")'], a: 5, y: 'os.Remove returns an error that is ignored. Linters such as errcheck flag it.' },
        { k: 'Unreachable code', x: ['Code after a return can never run. go vet reports it.'], c: 'func f() {\n    return\n    fmt.Println("never")\n}\n// unreachable code' },
        { out: 'func f() {\n    fmt.Println("a")\n    return\n    fmt.Println("b")\n}\nfunc main() { f() }', a: 'a', w: ['a\nb', 'b', 'Nothing'], y: 'The function returns before the second print, which never runs.' },
        { q: 'Which tool runs many linters with one command?', a: 'golangci-lint', w: ['gofmt', 'go build', 'dlv'], y: 'golangci-lint bundles many linters.' },
        { tf: 'Linters run the program to find bugs.', a: false, y: 'They read the code without running it.' },
        { q: 'When is a good time to run linters?', a: 'Before every commit, and automatically on each change', w: ['Once a year', 'Only after a crash', 'Never in a team'], y: 'Running them often keeps problems small.' },
        { match: [['go vet', 'built-in checks'], ['staticcheck', 'a stricter linter'], ['golangci-lint', 'many linters at once'], ['errcheck', 'ignored errors']] },
        { type: 'staticcheck ./...', p: 'Run staticcheck on every package' }
      ] },
      { t: 'Refactoring', s: [
        { k: 'Same behaviour, better shape', x: ['Refactoring means changing the shape of code without changing what it does. Clearer names, smaller functions, less repetition.', 'Tests are what make it safe: run them before and after.'] },
        { q: 'What must stay the same during a refactor?', a: 'What the program does', w: ['The function names', 'The number of lines', 'The file names'], y: 'Only the shape changes, never the behaviour.' },
        { k: 'Extract a function', x: ['When a block of code does one clear job, move it into a function named after that job. The caller now reads like a list of steps.'], c: '// before: inside main\nsum := 0\nfor _, p := range prices {\n    sum += p\n}\n// after:\nsum := total(prices)' },
        { fill: 'func total(prices []int) int {\n    sum := 0\n    for _, p := range prices {\n        sum += p\n    }\n    return ___\n}', a: 'sum', w: ['prices', 'p', '0'], y: 'The extracted function returns what the block worked out.' },
        { k: 'Remove repetition', x: ['If the same few lines appear in three places, a fix in one is easily missed in the others. Put them in one function and call it.'], c: 'fmt.Printf("%-10s %5d\\n", "tea", 3)\nfmt.Printf("%-10s %5d\\n", "jam", 1)\n// after:\nprintRow("tea", 3)\nprintRow("jam", 1)' },
        { q: 'Why remove repeated code?', a: 'So a change or fix is made in one place', w: ['Go forbids repeats', 'To make files longer', 'To slow the program'], y: 'One copy means one place to change.' },
        { k: 'Small steps', x: ['Make one small change, run the tests, then the next. If a test fails, you know exactly which step broke it.', 'Editors can rename a name everywhere at once, safely.'] },
        { tf: 'It is safest to refactor a whole program in one big change, then test.', a: false, y: 'Small steps with tests after each one are safer.' },
        { q: 'A test fails just after you extracted a function. What should you check first?', a: 'The change you just made', w: ['Every file in the project', 'The Go version', 'The test framework'], y: 'With small steps, the cause is almost always the last change.' },
        { out: 'func total(prices []int) int {\n    sum := 0\n    for _, p := range prices {\n        sum += p\n    }\n    return sum\n}\nfunc main() { fmt.Println(total([]int{2, 5, 1})) }', a: '8', w: ['7', '251', '0'], y: 'The extracted function adds 2, 5 and 1.' },
        { match: [['extract', 'move a block into a function'], ['rename', 'give a clearer name'], ['remove repetition', 'one copy of the logic'], ['tests', 'prove nothing changed']] },
        { build: 'sum := total(prices)', p: 'Store in sum the result of calling total on prices' }
      ] },
      { t: 'The build tool', s: [
        { k: 'go build options', x: ['go build -o names the binary. go build ./... checks that every package compiles.', 'go list ./... prints every package in the module.'], c: '$ go build -o bin/shop ./cmd/shop\n$ go list ./...\nexample.com/shop/cmd/shop\nexample.com/shop/internal/store' },
        { q: 'What does go build -o bin/shop ./cmd/shop make?', a: 'A binary named shop in the bin folder', w: ['A folder called shop', 'A test file', 'A new module'], y: '-o sets the output path of the binary.' },
        { k: 'Building for other systems', x: ['Go can build for another system from yours. Set GOOS for the system and GOARCH for the processor.', 'Here a Mac laptop builds binaries for a Linux server and for Windows.'], c: '$ GOOS=linux GOARCH=amd64 go build -o shop .\n$ GOOS=windows GOARCH=amd64 go build -o shop.exe .' },
        { q: 'Which setting chooses the operating system to build for?', a: 'GOOS', w: ['GOARCH', 'GOPATH', 'GOMOD'], y: 'GOOS is the system, GOARCH the processor.' },
        { tf: 'Go can build a Linux binary on a Mac without a Linux machine.', a: true, y: 'Cross compiling is built in: set GOOS and GOARCH.' },
        { k: 'Keeping go.mod tidy', x: ['go mod tidy adds missing requirements and removes unused ones. Run it before committing.', 'go version -m shows which module versions a binary was built with.'], c: '$ go mod tidy\n$ go version -m bin/shop' },
        { k: 'Stamping a version', x: ['-ldflags "-X" sets a string variable when building, often used to stamp a version number into the binary.'], c: '// in main.go: var version = "dev"\n$ go build -ldflags "-X main.version=1.2.0" .' },
        { out: '// built with: go build -ldflags "-X main.version=1.2.0" .\nvar version = "dev"\n\nfunc main() {\n    fmt.Println("shop", version)\n}', a: 'shop 1.2.0', w: ['shop dev', 'shop main.version', 'shop'], y: 'The build flag replaces "dev" with "1.2.0".' },
        { tf: 'GOARCH chooses the processor type, such as amd64 or arm64.', a: true, y: 'GOOS picks the system and GOARCH the processor.' },
        { q: 'Which command checks that every package in the module compiles?', a: 'go build ./...', w: ['go run .', 'go mod init', 'gofmt -l .'], y: 'go build ./... compiles everything below this folder.' },
        { match: [['GOOS', 'target system'], ['GOARCH', 'target processor'], ['go mod tidy', 'tidy requirements'], ['-ldflags "-X ..."', 'set a variable at build time'], ['go list ./...', 'list packages']] },
        { type: 'GOOS=linux go build -o shop .', p: 'Build this folder for Linux into a binary named shop' }
      ] }
    ] }
  ]
});

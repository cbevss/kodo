'use strict';
K.course({
  id: 'go', name: 'Go', badge: 'Go', color: '#00a6d6', cm: 'slash',
  blurb: 'Simple, fast, and built for servers and cloud tools.',
  units: [
    {
      t: 'Hello, Go', d: 'Packages, main, and fmt.',
      tip: ['Every Go file belongs to a package. A runnable program uses package main and starts at func main.', '> package main\n>\n> import "fmt"\n>\n> func main() {\n>   fmt.Println("Hello, world!")\n> }', 'fmt.Println prints its arguments followed by a newline. No semicolons are needed.', 'Names that start with a capital letter, like Println, are exported from their package.'],
      pairs: [['fmt.Println()', 'prints a line'], ['package main', 'a runnable program'], ['import', 'brings in a package'], ['func main()', 'where the program starts'], ['go run', 'compiles and runs a file']],
      sn: [
        { s: 'Print the text Hello', c: 'fmt.Println("Hello")', o: 'Hello', w: ['"Hello"', 'Println', 'hello'] },
        { s: 'Print the sum of 3 and 6', c: 'fmt.Println(3 + 6)', o: '9', w: ['36', '3 + 6', '18'] },
        { c: 'fmt.Println("a", "b")', o: 'a b', w: ['ab', 'a,b', 'a\nb'], y: 'Println puts a space between its arguments.' },
        { c: 'fmt.Println(7 / 2)', o: '3', w: ['3.5', '4', '1'] },
        { c: 'fmt.Print("x")\nfmt.Print("y")', o: 'xy', w: ['x y', 'x then y on a new line', 'y'] },
        { c: 'fmt.Println(7 % 2)', o: '1', w: ['3', '3.5', '0'] }
      ],
      bl: [
        { c: 'fmt.___("Hi")', a: 'Println', w: ['println', 'Log', 'Write'] },
        { c: '___ "fmt"', a: 'import', w: ['include', 'using', 'require'] },
        { c: 'package ___', a: 'main', w: ['app', 'run', 'program'], s: 'Make this a runnable program' }
      ],
      q: [
        { q: 'Which package handles formatted printing?', a: 'fmt', w: ['io', 'print', 'console'] },
        { q: 'Why does Println start with a capital letter?', a: 'Capitalised names are exported', w: ['It is a class', 'All functions are capitalised', 'It is a constant'] },
        { q: 'Who created Go?', a: 'Google', w: ['Microsoft', 'Apple', 'Mozilla'] }
      ],
      tf: [['Go statements need a semicolon at the end of each line.', false], ['An unused import is a compile error in Go.', true], ['Go is a compiled language.', true]],
      bug: [{ l: ['package main', 'import "fmt"', 'func main() {', '  fmt.println("Hi")', '}'], b: 3, y: 'The function is Println with a capital P.' }]
    },
    {
      t: 'Variables and types', d: 'var, :=, and zero values.',
      tip: ['Declare with var and a type, or let Go infer the type.', '> var age int = 36\n> var name = "Ada"', 'Inside a function, := declares and assigns in one step. It is what you will use most.', '> score := 0', 'A variable declared without a value gets its zero value: 0, "" or false.', 'Constants use const and never change.'],
      pairs: [[':=', 'declare and assign'], ['var', 'declares a variable'], ['const', 'declares a constant'], ['zero value', 'the default when nothing is assigned'], ['float64', 'decimal number']],
      sn: [
        { s: 'Declare x with the value 5 using the short form', c: 'x := 5' },
        { s: 'Declare a string variable name', c: 'var name string' },
        { c: 'x := 4\nx = x + 3\nfmt.Println(x)', o: '7', w: ['43', '4', '3'] },
        { c: 'var n int\nfmt.Println(n)', o: '0', w: ['nil', 'undefined', 'Error'], y: 'The zero value of int is 0.' },
        { c: 'name := "Kodo"\nfmt.Println("Hi " + name)', o: 'Hi Kodo', w: ['Hi name', 'Hi + Kodo', 'HiKodo'] },
        { c: 'f := 7 / 2.0\nfmt.Println(f)', o: '3.5', w: ['3', '4', '3.0'] },
        { c: 'var b bool\nfmt.Println(b)', o: 'false', w: ['true', '0', 'nil'] }
      ],
      bl: [
        { c: 'count ___ 10', a: ':=', w: ['=', '==', '<-'], s: 'Declare a new variable' },
        { c: '___ Pi = 3.14159', a: 'const', w: ['final', 'let', 'static'] },
        { c: 'var price ___ = 9.99', a: 'float64', w: ['double', 'decimal', 'real'] }
      ],
      q: [
        { q: 'What is the zero value of a string?', a: '"" (an empty string)', w: ['nil', '"0"', 'undefined'] },
        { q: 'Where can := be used?', a: 'Only inside functions', w: ['Anywhere', 'Only at package level', 'Only in loops'] },
        { q: 'What happens if you declare a local variable and never use it?', a: 'The program does not compile', w: ['Nothing', 'A warning only', 'It is deleted at runtime'] }
      ],
      tf: [['x := 5 followed by x := 6 in the same scope is fine.', false, 'The second must be x = 6, since x already exists.'], ['Go infers types from values.', true], ['int and float64 mix freely in arithmetic without conversion.', false]],
      bug: [{ l: ['count := 3', 'count := count + 1', 'fmt.Println(count)'], b: 1, y: 'count already exists. Use = to assign, not :=.' }]
    },
    {
      t: 'Conditions and loops', d: 'if, switch, and the one loop: for.',
      tip: ['if needs no brackets around the condition, but the braces are required.', '> if x > 10 {\n>   fmt.Println("big")\n> } else {\n>   fmt.Println("small")\n> }', 'Go has a single loop keyword, for. It covers every style.', '> for i := 0; i < 3; i++ { }   // classic\n> for n < 10 { }               // like while\n> for { }                      // forever', 'range loops over slices, maps and strings.', '> for i, v := range nums { }'],
      pairs: [['for', 'the only loop keyword'], ['range', 'iterates over a collection'], ['switch', 'pick one of many cases'], ['&&', 'and'], ['break', 'exit the loop']],
      sn: [
        { c: 'x := 3\nif x > 5 {\n  fmt.Println("big")\n} else {\n  fmt.Println("small")\n}', o: 'small', w: ['big', 'false', '3'] },
        { c: 'for i := 0; i < 3; i++ {\n  fmt.Print(i)\n}', o: '012', w: ['123', '0123', '3'] },
        { c: 'n := 1\nfor n < 10 {\n  n *= 2\n}\nfmt.Println(n)', o: '16', w: ['8', '10', '32'] },
        { c: 't := 0\nfor _, v := range []int{2, 3, 4} {\n  t += v\n}\nfmt.Println(t)', o: '9', w: ['234', '3', '6'] },
        { s: 'Write a for loop header counting i from 0 up to 9', c: 'for i := 0; i < 10; i++ {' },
        { s: 'Start an if that checks x is greater than 10', c: 'if x > 10 {' },
        { c: 'switch 2 {\ncase 1:\n  fmt.Println("one")\ncase 2:\n  fmt.Println("two")\n}', o: 'two', w: ['one', 'one two', '2'] }
      ],
      bl: [
        { c: '___ i := 0; i < 5; i++ {\n  work()\n}', a: 'for', w: ['loop', 'while', 'repeat'] },
        { c: 'for i, v := ___ items {\n  fmt.Println(i, v)\n}', a: 'range', w: ['in', 'each', 'of'] },
        { c: 'if x > 0 {\n  up()\n} ___ {\n  down()\n}', a: 'else', w: ['otherwise', 'elif', 'then'] }
      ],
      q: [
        { q: 'How do you write a while loop in Go?', a: 'for condition { }', w: ['while condition { }', 'loop condition { }', 'until condition { }'] },
        { q: 'What does _ mean in for _, v := range xs?', a: 'Ignore that value (the index)', w: ['A private variable', 'The last element', 'An error'] },
        { q: 'Do switch cases fall through by default in Go?', a: 'No', w: ['Yes', 'Only for strings', 'Only the last case'] }
      ],
      tf: [['Go has a while keyword.', false], ['Braces are required around an if body.', true], ['for { } with no condition loops forever.', true]],
      bug: [{ l: ['x := 5', 'if (x > 3)', '{', '  fmt.Println("big")', '}'], b: 1, y: 'The opening brace must be on the same line as the if.' }]
    },
    {
      t: 'Functions and errors', d: 'Multiple return values and the error pattern.',
      tip: ['Types come after names. The return type follows the parameter list.', '> func add(a int, b int) int {\n>   return a + b\n> }', 'A function can return more than one value. By convention the last is an error.', '> func divide(a, b float64) (float64, error) {\n>   if b == 0 {\n>     return 0, errors.New("divide by zero")\n>   }\n>   return a / b, nil\n> }', 'Callers check the error straight away.', '> result, err := divide(6, 3)\n> if err != nil { return }'],
      pairs: [['func', 'declares a function'], ['error', 'the built-in error type'], ['nil', 'no value / no error'], ['(int, error)', 'two return values'], ['defer', 'run when the function returns']],
      sn: [
        { c: 'func sq(n int) int {\n  return n * n\n}\n// in main:\nfmt.Println(sq(7))', o: '49', w: ['14', '77', '7'] },
        { c: 'func pair() (int, int) {\n  return 2, 5\n}\n// in main:\na, b := pair()\nfmt.Println(a + b)', o: '7', w: ['25', '2', '10'] },
        { c: 'func main() {\n  defer fmt.Print("b")\n  fmt.Print("a")\n}', o: 'ab', w: ['ba', 'a', 'b'], y: 'The deferred call runs when main returns.' },
        { s: 'Declare a function add taking two ints and returning an int', c: 'func add(a int, b int) int {' },
        { s: 'Check whether an error occurred', c: 'if err != nil {' },
        { c: 'func f() (int, error) {\n  return 0, errors.New("bad")\n}\n// in main:\n_, err := f()\nfmt.Println(err != nil)', o: 'true', w: ['false', 'bad', 'nil'] }
      ],
      bl: [
        { c: '___ greet(name string) {\n  fmt.Println("Hi", name)\n}', a: 'func', w: ['def', 'function', 'fn'] },
        { c: 'value, ___ := strconv.Atoi("42")', a: 'err', w: ['catch', 'try', 'fail'] },
        { c: 'if err != ___ {\n  return err\n}', a: 'nil', w: ['null', 'None', '0'] }
      ],
      q: [
        { q: 'How does Go usually report a failure?', a: 'By returning an error value', w: ['By throwing an exception', 'By exiting immediately', 'By returning -1 always'] },
        { q: 'What does nil mean for an error?', a: 'Nothing went wrong', w: ['The error is unknown', 'The program crashed', 'The function was skipped'] },
        { q: 'In func add(a, b int) int, what type is a?', a: 'int', w: ['Untyped', 'any', 'float64'] }
      ],
      tf: [['A Go function can return two values.', true], ['Go uses try and catch for errors.', false], ['defer runs its call when the surrounding function returns.', true]],
      bug: [{ l: ['func half(n int) int {', '  n / 2', '}'], b: 1, y: 'The result must be returned.' }]
    },
    {
      t: 'Slices and maps', d: 'Go\'s everyday collections.',
      tip: ['A slice is a growable view over an array.', '> nums := []int{1, 2, 3}\n> nums = append(nums, 4)\n> fmt.Println(len(nums))', 'append returns the new slice, so assign the result back.', 'A map stores key-value pairs.', '> ages := map[string]int{"ada": 36}\n> ages["alan"] = 41', 'Looking up a missing key gives the zero value. The two-value form tells you whether it was there.', '> age, ok := ages["grace"]'],
      pairs: [['[]int', 'a slice of ints'], ['append()', 'adds to a slice'], ['len()', 'number of elements'], ['map[string]int', 'string keys, int values'], ['nums[1:3]', 'a sub-slice']],
      sn: [
        { c: 's := []int{5, 6, 7}\nfmt.Println(s[1])', o: '6', w: ['5', '7', '1'] },
        { c: 's := []int{1, 2}\ns = append(s, 3)\nfmt.Println(len(s))', o: '3', w: ['2', '6', '123'] },
        { c: 'm := map[string]int{"a": 1}\nm["b"] = 2\nfmt.Println(len(m))', o: '2', w: ['1', '3', 'ab'] },
        { c: 'm := map[string]int{"a": 1}\nfmt.Println(m["z"])', o: '0', w: ['nil', 'Error', '1'], y: 'A missing key gives the zero value.' },
        { c: 's := []int{1, 2, 3, 4}\nfmt.Println(s[1:3])', o: '[2 3]', w: ['[1 2 3]', '[2 3 4]', '[1 2]'] },
        { s: 'Add 9 to the slice nums', c: 'nums = append(nums, 9)' },
        { s: 'Create a slice holding 1, 2 and 3', c: 'nums := []int{1, 2, 3}' }
      ],
      bl: [
        { c: 'names := ___string{"Ada", "Alan"}', a: '[]', w: ['{}', '()', '<>'] },
        { c: 'nums = ___(nums, 5)', a: 'append', w: ['push', 'add', 'insert'] },
        { c: 'age, ___ := ages["ada"]', a: 'ok', w: ['err', 'has', 'yes'], s: 'Check whether the key exists' }
      ],
      q: [
        { q: 'Why write nums = append(nums, 4)?', a: 'append returns a new slice value', w: ['It is just style', 'append deletes the old slice', 'It makes a copy every time'] },
        { q: 'What does s[1:3] include?', a: 'Elements at index 1 and 2', w: ['Elements at index 1, 2 and 3', 'Elements at index 2 and 3', 'Only index 3'] },
        { q: 'How do you remove a key from a map?', a: 'delete(m, key)', w: ['m.remove(key)', 'm[key] = nil', 'remove(m, key)'] }
      ],
      tf: [['Slices can grow with append.', true], ['Map keys are kept in insertion order.', false, 'Map iteration order is random.'], ['len works on slices, maps and strings.', true]],
      bug: [{ l: ['nums := []int{1, 2}', 'append(nums, 3)', 'fmt.Println(nums)'], b: 1, y: 'The result of append is discarded. Assign it back to nums.' }]
    },
    {
      t: 'Structs and goroutines', d: 'Custom types and lightweight concurrency.',
      tip: ['A struct groups fields. Methods attach to a type through a receiver.', '> type Dog struct {\n>   Name string\n> }\n>\n> func (d Dog) Bark() string {\n>   return d.Name + " says woof"\n> }', 'An interface lists methods. Any type with those methods satisfies it automatically.', 'A goroutine is a function running concurrently. Start one with go. Channels pass values between goroutines.', '> ch := make(chan int)\n> go func() { ch <- 42 }()\n> fmt.Println(<-ch)'],
      pairs: [['struct', 'a group of fields'], ['receiver', 'the type a method belongs to'], ['interface', 'a set of method signatures'], ['go f()', 'starts a goroutine'], ['chan', 'a channel between goroutines']],
      sn: [
        { c: 'type P struct { X, Y int }\n// in main:\np := P{2, 3}\nfmt.Println(p.X + p.Y)', o: '5', w: ['23', '2', '6'] },
        { c: 'type C struct { N int }\nfunc (c *C) Inc() { c.N++ }\n// in main:\nc := C{1}\nc.Inc()\nfmt.Println(c.N)', o: '2', w: ['1', '0', '3'] },
        { c: 'type C struct { N int }\nfunc (c C) Inc() { c.N++ }\n// in main:\nc := C{1}\nc.Inc()\nfmt.Println(c.N)', o: '1', w: ['2', '0', '3'], y: 'A value receiver works on a copy.' },
        { c: 'ch := make(chan int)\ngo func() { ch <- 7 }()\nfmt.Println(<-ch)', o: '7', w: ['0', 'nil', 'Nothing'] },
        { s: 'Start the function work as a goroutine', c: 'go work()' },
        { s: 'Send the value 1 into the channel ch', c: 'ch <- 1' }
      ],
      bl: [
        { c: 'type User ___ {\n  Name string\n}', a: 'struct', w: ['class', 'object', 'record'] },
        { c: '___ fetch(url)   // run concurrently', a: 'go', w: ['async', 'spawn', 'run'] },
        { c: 'ch := ___(chan string)', a: 'make', w: ['new', 'create', 'chan'] }
      ],
      q: [
        { q: 'How does a type satisfy an interface in Go?', a: 'By having the required methods', w: ['By writing implements', 'By inheriting from it', 'By registering it'] },
        { q: 'What does <-ch do?', a: 'Receives a value from the channel', w: ['Sends a value to the channel', 'Closes the channel', 'Creates the channel'] },
        { q: 'When should a method use a pointer receiver?', a: 'When it needs to modify the struct', w: ['Never', 'Only for interfaces', 'Only for strings'] }
      ],
      tf: [['Go has classes and inheritance.', false, 'It has structs, methods and interfaces instead.'], ['Goroutines are cheaper than operating system threads.', true], ['Receiving from an empty unbuffered channel waits for a sender.', true]],
      bug: [{ l: ['type Counter struct { N int }', 'func (c Counter) Add() { c.N++ }', '// Add never seems to change the counter'], b: 1, y: 'A value receiver modifies a copy. Use (c *Counter).' }]
    }
  ]
});

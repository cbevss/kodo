'use strict';
K.course({
  id: 'rust', name: 'Rust', badge: 'Rs', color: '#c2410c', cm: 'slash',
  blurb: 'Speed of C with memory safety checked at compile time.',
  units: [
    {
      t: 'Hello, Rust', d: 'main, println!, and cargo.',
      tip: ['Rust programs start at fn main. println! prints a line.', '> fn main() {\n>   println!("Hello, world!");\n> }', 'The ! means println! is a macro, not a function. Use {} as a placeholder for values.', '> println!("{} + {} = {}", 2, 3, 2 + 3);', 'cargo is Rust\'s build tool. cargo new creates a project and cargo run builds and runs it.'],
      pairs: [['println!', 'prints a line'], ['fn main()', 'where the program starts'], ['{}', 'placeholder in a format string'], ['cargo run', 'build and run the project'], ['!', 'marks a macro call']],
      sn: [
        { s: 'Print the text Hello', c: 'println!("Hello");', o: 'Hello', w: ['"Hello"', 'println', 'Hello!'] },
        { s: 'Print the value of 4 plus 5', c: 'println!("{}", 4 + 5);', o: '9', w: ['{}', '45', '4 + 5'] },
        { c: 'println!("{}-{}", 1, 2);', o: '1-2', w: ['{}-{}', '-1', '12'] },
        { c: 'println!("{}", 7 / 2);', o: '3', w: ['3.5', '4', '1'] },
        { c: 'print!("a");\nprint!("b");', o: 'ab', w: ['a b', 'a then b on a new line', 'b'] },
        { c: 'println!("{}", 7 % 2);', o: '1', w: ['3', '3.5', '0'] }
      ],
      bl: [
        { c: 'println___("Hi");', a: '!', w: ['?', '.', '#'] },
        { c: '___ main() {\n  println!("Hi");\n}', a: 'fn', w: ['func', 'def', 'function'] },
        { c: 'println!("Score: ___", score);', a: '{}', w: ['%d', '$score', '[]'] }
      ],
      q: [
        { q: 'What is cargo?', a: 'Rust\'s build tool and package manager', w: ['A Rust data type', 'A kind of loop', 'The Rust compiler\'s debugger'] },
        { q: 'Why does println! end with an exclamation mark?', a: 'It is a macro', w: ['It is important', 'It can fail', 'It is unsafe'] },
        { q: 'What is the Rust compiler called?', a: 'rustc', w: ['rcc', 'rustgo', 'gcc-rust only'] }
      ],
      tf: [['Rust statements usually end with a semicolon.', true], ['Rust is an interpreted language.', false], ['println! adds a newline at the end.', true]],
      bug: [{ l: ['fn main() {', '  println("Hi");', '}'], b: 1, y: 'println is a macro and needs the !: println!("Hi").' }]
    },
    {
      t: 'Variables and mutability', d: 'let, mut, and types.',
      tip: ['Variables are immutable by default. Add mut to allow changes.', '> let x = 5;\n> let mut score = 0;\n> score += 1;', 'Rust infers types, but you can annotate them.', '> let age: u32 = 36;\n> let price: f64 = 9.99;', 'Common types: i32 (signed integer), u32 (unsigned), f64 (decimal), bool, char, and &str or String for text.', 'Shadowing lets you declare a new variable with the same name using let again.'],
      pairs: [['let', 'declares a variable'], ['mut', 'allows it to change'], ['i32', '32-bit signed integer'], ['f64', '64-bit decimal number'], ['shadowing', 'reusing a name with a new let']],
      sn: [
        { s: 'Declare an immutable x equal to 5', c: 'let x = 5;' },
        { s: 'Declare a mutable count starting at 0', c: 'let mut count = 0;' },
        { c: 'let mut x = 4;\nx += 3;\nprintln!("{}", x);', o: '7', w: ['43', '4', '3'] },
        { c: 'let x = 2;\nlet x = x * 10;\nprintln!("{}", x);', o: '20', w: ['2', '210', 'Error'], y: 'The second let shadows the first.' },
        { c: 'let f: f64 = 7.0 / 2.0;\nprintln!("{}", f);', o: '3.5', w: ['3', '4', '3.0'] },
        { c: 'let name = "Kodo";\nprintln!("Hi {}", name);', o: 'Hi Kodo', w: ['Hi {}', 'Hi name', 'HiKodo'] },
        { c: 'let t = (3, "a");\nprintln!("{}", t.0);', o: '3', w: ['a', '(3, "a")', '0'] }
      ],
      bl: [
        { c: 'let ___ total = 0;\ntotal += 5;', a: 'mut', w: ['var', 'mutable', 'change'] },
        { c: 'let age___ u32 = 30;', a: ':', w: ['=', '->', 'as'] },
        { c: '___ MAX: u32 = 100;', a: 'const', w: ['let', 'static let', 'final'], s: 'Declare a compile-time constant' }
      ],
      q: [
        { q: 'What happens if you assign to a variable declared without mut?', a: 'A compile error', w: ['It works', 'A runtime panic', 'A warning only'] },
        { q: 'Which type is a 64-bit floating point number?', a: 'f64', w: ['i64', 'float', 'double'] },
        { q: 'What does u in u32 stand for?', a: 'Unsigned (no negative values)', w: ['Unicode', 'Unique', 'Unsafe'] }
      ],
      tf: [['Variables are mutable by default in Rust.', false], ['Shadowing can change a variable\'s type.', true], ['Rust can infer most types.', true]],
      bug: [{ l: ['let count = 0;', 'count += 1;', 'println!("{}", count);'], b: 0, y: 'count is changed later, so it must be declared with let mut.' }]
    },
    {
      t: 'Control flow', d: 'if, loop, while, for, and match.',
      tip: ['Conditions need no brackets. if is an expression, so it can produce a value.', '> let size = if n > 10 { "big" } else { "small" };', 'for loops over ranges and collections.', '> for i in 0..3 { }     // 0, 1, 2\n> for i in 0..=3 { }    // 0, 1, 2, 3', 'loop repeats forever until break. match compares a value against patterns and must cover every case.', '> match n {\n>   1 => println!("one"),\n>   _ => println!("other"),\n> }'],
      pairs: [['0..3', '0, 1, 2'], ['0..=3', '0, 1, 2, 3'], ['loop', 'repeat until break'], ['match', 'pattern matching'], ['_', 'matches anything']],
      sn: [
        { c: 'let x = 7;\nif x > 5 {\n  println!("big");\n} else {\n  println!("small");\n}', o: 'big', w: ['small', 'true', '7'] },
        { c: 'for i in 0..3 {\n  print!("{}", i);\n}', o: '012', w: ['0123', '123', '3'] },
        { c: 'for i in 1..=3 {\n  print!("{}", i);\n}', o: '123', w: ['12', '0123', '3'] },
        { c: 'let n = 2;\nlet s = match n {\n  1 => "one",\n  2 => "two",\n  _ => "many",\n};\nprintln!("{}", s);', o: 'two', w: ['one', 'many', '2'] },
        { c: 'let mut n = 1;\nwhile n < 20 {\n  n *= 3;\n}\nprintln!("{}", n);', o: '27', w: ['9', '20', '81'] },
        { s: 'Loop i over 0 to 9', c: 'for i in 0..10 {' },
        { s: 'Start an if that checks x is greater than 10', c: 'if x > 10 {' }
      ],
      bl: [
        { c: 'for i ___ 0..5 {\n  work();\n}', a: 'in', w: ['of', ':', 'from'] },
        { c: '___ value {\n  0 => zero(),\n  _ => other(),\n}', a: 'match', w: ['switch', 'case', 'when'] },
        { c: 'let label = ___ n > 0 { "pos" } else { "neg" };', a: 'if', w: ['when', 'match', '?'] }
      ],
      q: [
        { q: 'What does 0..5 produce?', a: '0, 1, 2, 3, 4', w: ['0, 1, 2, 3, 4, 5', '1, 2, 3, 4, 5', '0 and 5'] },
        { q: 'What must a match expression do?', a: 'Handle every possible case', w: ['Have exactly two arms', 'Return a number', 'End with break'] },
        { q: 'How do you leave a loop { } block?', a: 'break', w: ['exit', 'return loop', 'stop'] }
      ],
      tf: [['if can be used as an expression that returns a value.', true], ['Rust needs brackets around if conditions.', false], ['_ in a match is a catch-all pattern.', true]],
      bug: [{ l: ['let n = 3;', 'match n {', '  1 => println!("one"),', '  2 => println!("two"),', '}'], b: 1, y: 'The match does not cover every value. Add a _ arm.' }]
    },
    {
      t: 'Functions', d: 'Typed parameters and expression returns.',
      tip: ['Parameters need types. The return type follows ->.', '> fn add(a: i32, b: i32) -> i32 {\n>   a + b\n> }', 'The last expression in a function is its return value. Note: no semicolon on that line.', 'Adding a semicolon turns the expression into a statement that returns nothing.', 'You can still use return for an early exit.'],
      pairs: [['fn', 'declares a function'], ['-> i32', 'return type'], ['a + b', 'last expression is returned'], ['return', 'exit early with a value'], ['()', 'the empty "unit" value']],
      sn: [
        { c: 'fn sq(n: i32) -> i32 {\n  n * n\n}\n// in main:\nprintln!("{}", sq(6));', o: '36', w: ['12', '66', '6'] },
        { c: 'fn add(a: i32, b: i32) -> i32 {\n  a + b\n}\n// in main:\nprintln!("{}", add(2, 5));', o: '7', w: ['25', '2', '10'] },
        { c: 'fn sign(n: i32) -> &\'static str {\n  if n < 0 { return "neg"; }\n  "pos"\n}\n// in main:\nprintln!("{}", sign(-4));', o: 'neg', w: ['pos', '-4', 'negpos'] },
        { s: 'Declare a function sq taking an i32 and returning an i32', c: 'fn sq(n: i32) -> i32 {' },
        { s: 'Declare a function greet with no parameters', c: 'fn greet() {' },
        { c: 'fn two() -> i32 { 2 }\n// in main:\nprintln!("{}", two() * two());', o: '4', w: ['22', '2', '0'] }
      ],
      bl: [
        { c: 'fn area(w: u32, h: u32) ___ u32 {\n  w * h\n}', a: '->', w: ['=>', ':', 'returns'] },
        { c: 'fn twice(n___ i32) -> i32 {\n  n * 2\n}', a: ':', w: ['=', '->', ' as'] },
        { c: '___ greet(name: &str) {\n  println!("Hi {}", name);\n}', a: 'fn', w: ['def', 'func', 'function'] }
      ],
      q: [
        { q: 'What does a function return if its last line is a + b with no semicolon?', a: 'The value of a + b', w: ['Nothing', 'An error', 'The unit value ()'] },
        { q: 'Are parameter types optional in Rust?', a: 'No, they are required', w: ['Yes, always inferred', 'Only for numbers', 'Only in main'] },
        { q: 'What is the return type of a function with no ->?', a: '() (unit)', w: ['i32', 'null', 'void*'] }
      ],
      tf: [['Rust functions can be defined after the code that calls them.', true], ['Adding a semicolon to the final expression changes what is returned.', true], ['fn is short for "finish".', false]],
      bug: [{ l: ['fn double(n: i32) -> i32 {', '  n * 2;', '}'], b: 1, y: 'The semicolon discards the value. Remove it so n * 2 is returned.' }]
    },
    {
      t: 'Ownership and borrowing', d: 'The idea that makes Rust Rust.',
      tip: ['Every value has one owner. When the owner goes out of scope, the value is dropped. No garbage collector needed.', 'Assigning a String to another variable moves it. The old name can no longer be used.', '> let a = String::from("hi");\n> let b = a;        // a is moved\n> // println!("{}", a);  would not compile', 'To use a value without taking ownership, borrow it with &.', '> fn len(s: &String) -> usize { s.len() }\n> len(&b);', 'You may have many shared borrows (&T) or exactly one mutable borrow (&mut T), never both at once.'],
      pairs: [['owner', 'the variable responsible for a value'], ['move', 'ownership transfers to a new variable'], ['&x', 'a shared borrow'], ['&mut x', 'a mutable borrow'], ['.clone()', 'makes a deep copy']],
      sn: [
        { c: 'let a = String::from("hi");\nlet b = a.clone();\nprintln!("{}{}", a, b);', o: 'hihi', w: ['hi', 'Error', 'ab'] },
        { c: 'fn len(s: &String) -> usize { s.len() }\n// in main:\nlet s = String::from("code");\nprintln!("{}", len(&s));', o: '4', w: ['3', '5', 'code'] },
        { c: 'fn add(v: &mut i32) { *v += 1; }\n// in main:\nlet mut n = 5;\nadd(&mut n);\nprintln!("{}", n);', o: '6', w: ['5', '1', 'Error'] },
        { c: 'let x = 5;\nlet y = x;\nprintln!("{}", x + y);', o: '10', w: ['5', 'Error', '55'], y: 'Simple types like i32 are copied, not moved.' },
        { s: 'Borrow s without taking ownership', c: 'let r = &s;' },
        { s: 'Make a deep copy of the string a', c: 'let b = a.clone();' }
      ],
      bl: [
        { c: 'let total = sum(___numbers);   // lend it, keep ownership', a: '&', w: ['*', '@', 'ref '] },
        { c: 'fn push_one(v: &___ Vec<i32>) {\n  v.push(1);\n}', a: 'mut', w: ['var', 'own', 'write'] },
        { c: 'let copy = original.___();', a: 'clone', w: ['copy_all', 'dup', 'move'] }
      ],
      q: [
        { q: 'What happens to a String after let b = a;?', a: 'a is moved and can no longer be used', w: ['a and b share it freely', 'a is copied', 'a becomes null'] },
        { q: 'How many mutable borrows of a value can exist at once?', a: 'One', w: ['Two', 'Unlimited', 'None'] },
        { q: 'What problem does ownership solve?', a: 'Memory safety without a garbage collector', w: ['Slow compile times', 'Long variable names', 'Network errors'] }
      ],
      tf: [['Rust uses a garbage collector.', false], ['A borrow lets you use a value without owning it.', true], ['You can have a mutable borrow and a shared borrow of the same value at the same time.', false]],
      bug: [{ l: ['let a = String::from("hi");', 'let b = a;', 'println!("{}", a);'], b: 2, y: 'a was moved into b, so it cannot be used any more.' }]
    },
    {
      t: 'Structs, enums and Option', d: 'Model data, and handle "nothing" safely.',
      tip: ['A struct groups named fields. impl attaches methods.', '> struct Dog { name: String }\n>\n> impl Dog {\n>   fn bark(&self) { println!("{} says woof", self.name); }\n> }', 'Rust has no null. A value that might be missing is an Option: Some(value) or None.', '> let found: Option<i32> = Some(3);', 'Operations that can fail return Result: Ok(value) or Err(error). match or if let unpacks them.', 'Vec<T> is the growable list type.', '> let mut v = vec![1, 2];\n> v.push(3);'],
      pairs: [['struct', 'a group of named fields'], ['impl', 'adds methods to a type'], ['Option<T>', 'Some(value) or None'], ['Result<T, E>', 'Ok(value) or Err(error)'], ['Vec<T>', 'a growable list']],
      sn: [
        { c: 'struct P { x: i32, y: i32 }\n// in main:\nlet p = P { x: 2, y: 3 };\nprintln!("{}", p.x + p.y);', o: '5', w: ['23', '2', '6'] },
        { c: 'let mut v = vec![1, 2];\nv.push(3);\nprintln!("{}", v.len());', o: '3', w: ['2', '6', '123'] },
        { c: 'let o: Option<i32> = None;\nprintln!("{}", o.unwrap_or(9));', o: '9', w: ['None', '0', 'Error'] },
        { c: 'let o = Some(4);\nif let Some(n) = o {\n  println!("{}", n + 1);\n}', o: '5', w: ['4', 'Some(5)', 'Nothing'] },
        { c: 'let v = vec![5, 6, 7];\nprintln!("{}", v[1]);', o: '6', w: ['5', '7', '1'] },
        { s: 'Add 9 to the vector v', c: 'v.push(9);' },
        { s: 'Create a vector holding 1, 2 and 3', c: 'let v = vec![1, 2, 3];' }
      ],
      bl: [
        { c: '___ User {\n  name: String,\n}', a: 'struct', w: ['class', 'object', 'type'] },
        { c: '___ User {\n  fn greet(&self) { }\n}', a: 'impl', w: ['methods', 'extend', 'class'] },
        { c: 'let maybe: ___<i32> = Some(1);', a: 'Option', w: ['Maybe', 'Nullable', 'Result'] }
      ],
      q: [
        { q: 'How does Rust represent a missing value?', a: 'None, inside an Option', w: ['null', 'nil', 'undefined'] },
        { q: 'What does .unwrap() do on None?', a: 'Panics (crashes the program)', w: ['Returns 0', 'Returns None', 'Does nothing'] },
        { q: 'What is &self in a method?', a: 'A borrow of the value the method is called on', w: ['A static variable', 'The module name', 'A new copy of the struct'] }
      ],
      tf: [['Rust has a null value.', false], ['A Result is either Ok or Err.', true], ['vec![1, 2, 3] creates a Vec.', true]],
      bug: [{ l: ['let v = vec![1, 2];', 'v.push(3);', 'println!("{}", v.len());'], b: 0, y: 'v is modified, so it must be declared with let mut.' }]
    }
  ]
});

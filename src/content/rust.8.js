'use strict';
K.section('rust', {
  t: 'Quality', d: 'Reading errors, debugging with a method, testing, the everyday tools and safe refactoring.',
  units: [
    { t: 'Reading compiler errors', d: 'The compiler is a helper. Learn to read what it says.', lessons: [
      { t: 'The parts of an error', s: [
        { k: 'Errors are help', x: ['Rust\'s compiler catches many mistakes before the program ever runs. Its messages are long because they try to show you the fix.', 'Read them from the top: the first error is often the cause of the rest.'] },
        { k: 'Four parts', x: ['An error has a code and a short title, the file, line and column, the line itself with markers under the problem, and often a help line with a suggested fix.'], c: 'error[E0425]: cannot find value `totl` in this scope\n --> src/main.rs:3:20\n  |\n3 |     println!("{}", totl);\n  |                    ^^^^ not found in this scope' },
        { q: 'In the example, what does src/main.rs:3:20 tell you?', c: 'error[E0425]: cannot find value `totl` in this scope\n --> src/main.rs:3:20', a: 'The file, the line 3 and the column 20', w: ['The error happened 3 times', 'The program ran for 20 seconds', 'Lines 3 to 20 are wrong'], y: 'It is file:line:column, pointing at the problem.' },
        { q: 'There are 12 errors on the screen. Which should you read first?', a: 'The first one', w: ['The last one', 'The longest one', 'Any one at random'], y: 'Later errors are often caused by the first one.' },
        { tf: 'The ^^^^ markers point at the exact part of the line that is wrong.', a: true, y: 'They sit under the problem, with a short label.' },
        { k: 'More about a code', x: ['Each error has a code such as E0425. rustc --explain E0425 prints a longer explanation with examples of the mistake and the fix.'], c: '$ rustc --explain E0425\nAn unresolved name was used.\n...' },
        { type: 'rustc --explain E0425', p: 'Type the command that explains error E0425' },
        { q: 'What is the help line in an error for?', a: 'It suggests a fix', w: ['It lists every error code', 'It opens the docs website', 'It hides the error'], y: 'Many errors end with help: and a change you could make.' },
        { match: [['error[E0425]', 'the error code'], ['--> src/main.rs:3:20', 'where it is'], ['^^^^', 'marks the problem'], ['help:', 'a suggested fix']] },
        { fill: '$ rustc ___ E0382', p: 'Ask for a longer explanation of E0382', a: '--explain', w: ['--help', 'explain', '--why'], y: 'rustc --explain followed by the code.' },
        { bug: ['let total = 10;', 'println!("{}", totl);'], a: 1, y: 'totl is a typing mistake for total, giving error E0425.' },
        { build: 'println!("{}", total);', p: 'Print the value of total' }
      ] },
      { t: 'Ownership and borrowing errors', s: [
        { k: 'E0382: used after a move', x: ['A String moved into b can no longer be used through a. The error shows where it moved, and suggests clone.'], c: 'error[E0382]: borrow of moved value: `a`\n  |     let b = a;\n  |             - value moved here\n  |     println!("{}", a);\n  |                    ^ value borrowed here after move' },
        { q: 'What causes E0382?', a: 'Using a value after it was moved somewhere else', w: ['Spelling a name wrong', 'Giving the wrong type', 'Dividing by zero'], y: 'E0382 means the value has moved and the old name is empty.' },
        { bug: ['let a = String::from("Ada");', 'let b = a;', 'println!("{} {}", a, b);'], a: 2, y: 'a was moved into b on line 2, so a cannot be used on line 3.' },
        { k: 'E0499: two mutable borrows', x: ['Only one &mut borrow may be in use at a time. Two at once gives cannot borrow `v` as mutable more than once at a time.'] },
        { q: 'Which code gives E0499?', a: 'let a = &mut v; let b = &mut v; a.push(1);', w: ['let a = &v; let b = &v;', 'let a = v.clone();', 'v.push(1); v.push(2);'], y: 'a is still used after b is made, so two &mut borrows overlap.' },
        { k: 'E0502: reading while changing', x: ['Holding a & borrow, then changing the value, then using the borrow, gives E0502. A push might move the Vec\'s memory, leaving the borrow pointing at nothing.', 'Fix it by copying the value out, or using the borrow before the change.'], c: 'let mut v = vec![1, 2];\nlet first = v[0];\nv.push(3);\nprintln!("{} {}", first, v.len());', o: '1 3' },
        { out: 'let mut v = vec![5, 6];\nlet last = v[1];\nv.push(7);\nprintln!("{} {:?}", last, v);', a: '6 [5, 6, 7]', w: ['7 [5, 6, 7]', '6 [5, 6]', 'It does not compile'], y: 'last is a copy of 6, not a borrow, so the push is fine.' },
        { bug: ['let mut v = vec![1, 2];', 'let first = &v[0];', 'v.push(3);', 'println!("{}", first);'], a: 2, y: 'The push changes v while first still borrows it. Use let first = v[0]; instead.' },
        { tf: 'Taking a copy of a number from a Vec, instead of a reference, avoids E0502.', a: true, y: 'A copy does not borrow the Vec at all.' },
        { match: [['E0382', 'used after a move'], ['E0499', 'two &mut at once'], ['E0502', '& and &mut overlap'], ['.clone()', 'a common fix for E0382']] },
        { build: 'let first = v[0];', p: 'Copy the first value of v into first, without borrowing v' }
      ] },
      { t: 'Type and name errors', s: [
        { k: 'E0308: mismatched types', x: ['E0308 means one type was expected but another was found. The message says both.'], c: 'error[E0308]: mismatched types\n  |     let n: i32 = "5";\n  |            ---   ^^^ expected `i32`, found `&str`' },
        { q: 'let n: i32 = "5"; gives E0308. What is the fix?', a: 'let n: i32 = "5".parse().unwrap();', w: ['let n: &str = 5;', 'let n = i32;', 'let n: i32 = \'5\';'], y: 'Text must be parsed into a number.' },
        { bug: ['fn double(n: i32) -> i32 {', '    n * 2', '}', 'let r = double(2.5);'], a: 3, y: 'double takes an i32, but 2.5 is a decimal: E0308.' },
        { k: 'E0599: no such method', x: ['E0599 means the type has no method of that name. Check the spelling, the type, and whether a trait must be in scope or derived.'], c: 'error[E0599]: no method named `shout` found for type `{integer}`\n  |     n.shout();\n  |       ^^^^^ method not found in `{integer}`' },
        { q: 'A struct Pet gives E0599 for .clone(). What is the most likely fix?', a: 'Add #[derive(Clone)] above struct Pet', w: ['Rename the variable', 'Add a semicolon', 'Make Pet an enum'], y: 'clone comes from the Clone trait, which Pet does not have yet.' },
        { k: 'E0425: unknown name', x: ['E0425 means a name was not found: a typing mistake, a variable used outside its block, or a missing use line.'] },
        { bug: ['if true {', '    let score = 5;', '}', 'println!("{}", score);'], a: 3, y: 'score only exists inside the if block, so it is not found here.' },
        { out: 'let mut score = 0;\nif true {\n    score = 5;\n}\nprintln!("{}", score);', a: '5', w: ['0', 'It does not compile', 'Nothing'], y: 'score is made outside the block, so it can be changed inside and used after.' },
        { match: [['E0308', 'wrong type'], ['E0599', 'no such method'], ['E0425', 'unknown name'], ['E0382', 'used after a move']] },
        { tf: 'E0599 can be caused by a type that lacks a derived trait such as Clone.', a: true, y: 'The method comes from the trait.' },
        { build: '"5".parse::<i32>().unwrap()', p: 'Turn the text "5" into an i32, panicking if it fails' }
      ] },
      { t: 'Panics and backtraces', s: [
        { k: 'Errors while running', x: ['Some mistakes only show while running, as a panic. The message says which thread, the file, line and column, and what went wrong.'], c: 'thread \'main\' (3104) panicked at src/main.rs:3:13:\nindex out of bounds: the len is 3 but the index is 10' },
        { q: 'In the panic above, what went wrong?', a: 'The code asked for index 10 of a list of 3', w: ['The file is missing', 'There were 13 threads', 'A number was too big to parse'], y: 'The message after the location names the problem.' },
        { k: 'A backtrace', x: ['Often the panic line is deep inside the standard library. Running with RUST_BACKTRACE=1 prints a backtrace: the chain of function calls that led there.', 'Read it from the top and look for the first line in your own code.'], c: '$ RUST_BACKTRACE=1 cargo run' },
        { type: 'RUST_BACKTRACE=1 cargo run', p: 'Type the command that runs the program and shows a backtrace on a panic' },
        { q: 'In a long backtrace, what are you looking for?', a: 'The first line that is in your own code', w: ['The last line', 'Lines from the standard library', 'The longest line'], y: 'That is where your code led into the problem.' },
        { k: 'Avoiding the panic', x: ['get gives an Option instead of panicking, so an out of range index can be handled.'], c: 'let v = vec![1, 2, 3];\nmatch v.get(10) {\n    Some(x) => println!("{}", x),\n    None => println!("no such item"),\n}', o: 'no such item' },
        { out: 'let v = vec![4, 5, 6];\nmatch v.get(2) {\n    Some(x) => println!("{}", x),\n    None => println!("no such item"),\n}', a: '6', w: ['5', 'no such item', 'Some(6)'], y: 'Index 2 is the third item, 6.' },
        { tf: 'A program that compiles can still panic while running.', a: true, y: 'Index errors and unwrap on None are found only while running.' },
        { bug: ['let v = vec![1, 2, 3];', 'let i = 3;', 'println!("{}", v[i]);'], a: 2, y: 'The indexes are 0, 1 and 2. v[3] panics.' },
        { match: [['panicked at src/main.rs:3:13', 'where it happened'], ['RUST_BACKTRACE=1', 'shows the chain of calls'], ['v.get(i)', 'an Option, no panic'], ['v[i]', 'panics if out of range']] },
        { build: 'let x = v.get(10);', p: 'Look up index 10 of v safely, storing the Option in x' }
      ] }
    ] },
    { t: 'A debugging method', d: 'Steps that find bugs without guessing.', lessons: [
      { t: 'Reproduce, shrink, explain', s: [
        { k: 'Make it happen again', x: ['Step one is always to reproduce the bug: find the exact input that makes it happen every time. A bug you cannot repeat cannot be checked as fixed.'] },
        { k: 'Shrink it', x: ['Next, cut the input and the code down until the bug is as small as it can be. Each cut either keeps the bug, so it was not the cause, or removes it, so it was.'] },
        { q: 'What is the first step when a bug is reported?', a: 'Find input that makes it happen every time', w: ['Rewrite the function', 'Add more features', 'Delete the tests'], y: 'Reproducing comes first, so you can tell when it is fixed.' },
        { q: 'You remove half the input and the bug is gone. What have you learnt?', a: 'The cause is in the half you removed', w: ['The bug is fixed', 'The cause is in the half you kept', 'Nothing'], y: 'Removing it removed the bug, so it held the cause.' },
        { k: 'Explain it', x: ['Before changing code, explain why the bug happens, out loud or in writing. Fixes made by guessing often hide the bug instead of removing it.'] },
        { tf: 'Changing lines at random until the bug goes away is a good method.', a: false, y: 'You may hide the bug, or add new ones, without understanding it.' },
        { out: 'fn average(v: &[i32]) -> i32 {\n    let total: i32 = v.iter().sum();\n    total / v.len() as i32\n}\nprintln!("{}", average(&[1, 2]));', a: '1', w: ['1.5', '2', '3'], y: 'Whole number division cuts 3 / 2 down to 1. That is the bug to explain.' },
        { q: 'average(&[1, 2]) gives 1, not 1.5. Why?', a: 'Whole number division drops the part after the point', w: ['sum is wrong', 'len is wrong', 'The slice is empty'], y: 'i32 / i32 gives a whole number.' },
        { match: [['reproduce', 'make it happen every time'], ['shrink', 'cut it down to the smallest case'], ['explain', 'say why it happens'], ['fix and check', 'change it, then rerun the case']] },
        { tf: 'After a fix, you should rerun the exact case that showed the bug.', a: true, y: 'That proves the fix works.' },
        { build: 'average(&[1, 2])', p: 'Call average on a slice holding 1 and 2' }
      ] },
      { t: 'dbg! and eprintln!', s: [
        { k: 'dbg!', x: ['dbg!(x) prints the file, the line, the code and its value, then hands the value back. So it can be wrapped around part of an expression.', 'It prints to stderr, the error stream, not to normal output.'], c: '[src/main.rs:3:13] a * 2 = 10' },
        { q: 'What does let y = dbg!(a * 2); store in y?', a: 'The value of a * 2', w: ['The printed text', 'Nothing', 'A reference to a'], y: 'dbg! hands its value back after printing.' },
        { k: 'Two output streams', x: ['Programs have two output streams. stdout is the normal output, where println! goes. stderr is for errors and notes, where eprintln! and dbg! go.', 'This keeps notes out of output that is saved to a file.'], c: 'let total = 12;\neprintln!("checking total");\nprintln!("{}", total);', o: '12' },
        { out: 'eprintln!("starting");\nprintln!("Hello");\neprintln!("done");', p: 'What appears on stdout, the normal output?', a: 'Hello', w: ['starting\nHello\ndone', 'starting\ndone', 'Nothing'], y: 'Only println! writes to stdout. The others go to stderr.' },
        { q: 'You run cargo run > out.txt. Which lines go into the file?', a: 'Lines from println!', w: ['Lines from eprintln!', 'Lines from dbg!', 'Every line'], y: '> saves stdout only. stderr still shows on screen.' },
        { fill: 'let y = ___(x + 1);', p: 'Print the value of x + 1 with its line, and keep it', a: 'dbg!', w: ['println!', 'eprint!', 'show!'], y: 'dbg! prints and hands the value back.' },
        { tf: 'dbg! lines should be removed before the code is finished.', a: true, y: 'They are for finding bugs, not for users.' },
        { k: 'Print the inputs', x: ['When a function gives the wrong answer, print what goes in and what comes out. The bug is between the first right value and the first wrong one.'] },
        { bug: ['let line = "7";', 'let n: i32 = line.parse().unwrap();', 'eprintln!("bad input: {}");'], a: 2, y: 'The {} has no value to fill it. Pass line after the text.' },
        { match: [['println!', 'stdout'], ['eprintln!', 'stderr'], ['dbg!', 'stderr, with file and line'], ['> out.txt', 'saves stdout']] },
        { build: 'eprintln!("bad input: {}", line);', p: 'Write a note to stderr saying bad input: followed by line' }
      ] },
      { t: 'Assertions', s: [
        { k: 'assert!', x: ['assert!(condition) panics if the condition is false. Use it to check something that must always be true. Add a message after a comma.'], c: 'let lives = 3;\nassert!(lives >= 0, "lives went negative");\nprintln!("ok");', o: 'ok' },
        { out: 'let v = vec![1, 2, 3];\nassert!(v.len() == 3);\nassert!(!v.is_empty());\nprintln!("{}", v.len());', a: '3', w: ['true', 'It panics', 'Nothing'], y: 'Both checks pass, so the program carries on.' },
        { k: 'assert_eq!', x: ['assert_eq!(a, b) panics if a and b differ, and the message shows both values: left and right.', 'assert_ne!(a, b) is the opposite: it panics if the two values are the same.'], c: 'assertion `left == right` failed\n  left: 4\n right: 5' },
        { q: 'assert_eq!(add(2, 2), 5) fails. What does it show?', a: 'left: 4 and right: 5', w: ['Only the word failed', 'The whole program', 'Nothing; it just stops'], y: 'Both values are shown, which makes the problem clear.' },
        { out: 'let a = 2 + 2;\nassert_eq!(a, 4);\nassert_ne!(a, 5);\nprintln!("fine");', a: 'fine', w: ['It panics', '4', 'Nothing'], y: 'assert_ne! checks that two values differ, and 4 differs from 5.' },
        { k: 'debug_assert!', x: ['debug_assert! works like assert!, but only in debug builds. It is left out of release builds, so it costs nothing there.', 'Use it for slow checks during development.'] },
        { tf: 'debug_assert! checks run in release builds.', a: false, y: 'They are removed by cargo build --release.' },
        { fill: '___(total, 10);', p: 'Panic unless total equals 10', a: 'assert_eq!', w: ['assert_ne!', 'dbg!', 'debug!'], y: 'assert_eq! checks two values are equal.' },
        { bug: ['let n = 5;', 'assert!(n = 5);'], a: 1, y: '= sets a value. Comparing needs ==, or use assert_eq!(n, 5).' },
        { match: [['assert!(c)', 'panics if c is false'], ['assert_eq!(a, b)', 'panics if they differ'], ['assert_ne!(a, b)', 'panics if they match'], ['debug_assert!', 'debug builds only']] },
        { build: 'assert_eq!(add(2, 2), 4);', p: 'Check that add of 2 and 2 equals 4' }
      ] },
      { t: 'Classic bugs', s: [
        { k: 'Off by one', x: ['An off by one bug runs a loop once too many or once too few. Check the first and last values: 0..5 stops at 4, and 0..=5 includes 5.'], c: 'let mut n = 0;\nfor _ in 0..5 { n += 1; }\nlet mut m = 0;\nfor _ in 0..=5 { m += 1; }\nprintln!("{} {}", n, m);', o: '5 6' },
        { out: 'let mut total = 0;\nfor i in 1..4 { total += i; }\nprintln!("{}", total);', a: '6', w: ['10', '4', '3'], y: '1..4 is 1, 2 and 3, which add to 6.' },
        { bug: ['let v = vec![1, 2, 3];', 'for i in 0..=v.len() {', '    println!("{}", v[i]);', '}'], a: 1, y: '0..=v.len() reaches index 3, one past the end. Use 0..v.len().' },
        { k: 'Whole number division', x: ['7 / 2 is 3 with whole numbers. To keep the decimal part, turn the values into f64 first with as.'], c: 'let total = 7;\nlet n = 2;\nprintln!("{} {}", total / n, total as f64 / n as f64);', o: '3 3.5' },
        { out: 'let a = 9;\nlet b = 4;\nprintln!("{} {}", a / b, a % b);', a: '2 1', w: ['2.25 1', '2 0', '3 1'], y: '9 / 4 is 2 with 1 left over.' },
        { k: 'Overflow', x: ['A u8 holds 0 to 255. 255 + 1 overflows: a debug build panics, and a release build wraps round to 0. Say which you want with checked_add, wrapping_add or saturating_add.'], c: 'let x: u8 = 255;\nprintln!("{:?}", x.checked_add(1));\nprintln!("{}", x.wrapping_add(1));\nprintln!("{}", x.saturating_add(1));', o: 'None\n0\n255' },
        { out: 'let x: u8 = 250;\nprintln!("{:?}", x.checked_add(10));\nprintln!("{}", x.saturating_add(10));', a: 'None\n255', w: ['Some(260)\n260', 'None\n4', '260\n255'], y: '260 does not fit in a u8, so checked_add gives None and saturating_add stops at 255.' },
        { q: 'Which bug is behind if age > 18 letting an 18 year old fail?', a: 'The wrong comparison: it should be >=', w: ['Overflow', 'Whole number division', 'A moved value'], y: '18 > 18 is false. >= includes 18.' },
        { tf: 'In a debug build, adding 1 to a u8 holding 255 panics.', a: true, y: 'Debug builds check for overflow.' },
        { match: [['0..5', 'stops at 4'], ['7 / 2', 'gives 3'], ['checked_add', 'None on overflow'], ['>= instead of >', 'fixes a wrong comparison']] },
        { build: 'let avg = total as f64 / n as f64;', p: 'Work out avg as a decimal by dividing total by n' }
      ] }
    ] },
    { t: 'Tests', d: 'Code that checks your code, every time.', lessons: [
      { t: 'Your first test', s: [
        { k: '#[test]', x: ['A test is a function marked #[test]. It passes if it finishes, and fails if it panics. Inside, use assert_eq! to check results.'], c: 'fn add(a: i32, b: i32) -> i32 { a + b }\n\n#[test]\nfn adds_two_numbers() {\n    assert_eq!(add(2, 3), 5);\n}' },
        { q: 'When does a test fail?', a: 'When it panics, for example from a failed assert_eq!', w: ['When it prints something', 'When it gives back 0', 'Only when it does not compile'], y: 'A test passes if it runs to the end without panicking.' },
        { k: 'cargo test', x: ['cargo test builds the project and runs every test, then sums up.'], c: 'running 2 tests\ntest tests::adds ... ok\ntest tests::bad ... FAILED\n\ntest result: FAILED. 1 passed; 1 failed; 0 ignored' },
        { type: 'cargo test', p: 'Type the command that runs every test' },
        { q: 'In the output above, how many tests passed?', a: '1', w: ['2', '0', '3'], y: 'The summary says 1 passed; 1 failed.' },
        { tf: 'Test functions run when you type cargo run.', a: false, y: 'Tests only run with cargo test.' },
        { k: 'Running only some', x: ['cargo test adds runs only tests whose name contains adds. Good test names say what they check, such as empty_cart_costs_nothing.'] },
        { q: 'Which is the best test name?', a: 'empty_cart_costs_nothing', w: ['test1', 'it_works', 'check'], y: 'The name says exactly what is being checked.' },
        { fill: '#[___]\nfn adds_two_numbers() {\n    assert_eq!(add(2, 3), 5);\n}', a: 'test', w: ['check', 'cfg', 'derive'], y: '#[test] marks a test function.' },
        { bug: ['#[test]', 'fn adds() {', '    assert_eq!(add(2, 3), 6);', '}'], a: 2, y: '2 + 3 is 5, so this test is wrong and will fail.' },
        { match: [['#[test]', 'marks a test'], ['cargo test', 'runs the tests'], ['cargo test adds', 'runs tests named with adds'], ['FAILED', 'a test panicked']] },
        { build: '#[test] fn adds() {', p: 'Mark and start a test function called adds' }
      ] },
      { t: 'The tests module', s: [
        { k: 'Keeping tests together', x: ['Tests usually live at the bottom of the same file, in a module called tests. #[cfg(test)] means: only build this when testing.', 'use super::*; brings in everything from the file above, so the tests can call it.'], c: 'pub fn double(n: i32) -> i32 { n * 2 }\n\n#[cfg(test)]\nmod tests {\n    use super::*;\n    #[test]\n    fn doubles() { assert_eq!(double(4), 8); }\n}' },
        { q: 'What does #[cfg(test)] do?', a: 'Builds the module only when running tests', w: ['Runs the module first', 'Makes the module public', 'Turns tests off'], y: 'The test code is left out of normal builds.' },
        { q: 'Why is use super::*; needed inside mod tests?', a: 'To reach the functions of the parent module', w: ['To import assert_eq!', 'To make tests run faster', 'To mark the tests'], y: 'tests is a child module, and super is its parent.' },
        { bug: ['fn triple(n: i32) -> i32 { n * 3 }', '#[cfg(test)]', 'mod tests {', '    use self::*;', '    #[test]', '    fn triples() { assert_eq!(triple(2), 6); }', '}'], a: 3, y: 'self is the tests module itself, not the code above it. To reach triple, use the parent: use super::*;' },
        { k: 'Private functions too', x: ['Because tests sit inside the same file, they can test private functions as well. No pub is needed.'] },
        { tf: 'A test in mod tests can call a private function from the same file.', a: true, y: 'A child module can see its parent\'s private items.' },
        { k: 'Many small tests', x: ['Each test should check one thing. When one fails, its name tells you what broke.'], c: '#[test]\nfn zero_doubles_to_zero() { assert_eq!(double(0), 0); }\n#[test]\nfn negative_stays_negative() { assert_eq!(double(-3), -6); }' },
        { q: 'Why write many small tests rather than one big one?', a: 'A failing name tells you exactly what broke', w: ['Small tests compile faster', 'Rust allows only one assert per test', 'Big tests cannot fail'], y: 'One check per test makes failures easy to read.' },
        { fill: '#[cfg(test)]\nmod tests {\n    use ___::*;\n}', a: 'super', w: ['crate', 'self', 'tests'], y: 'super is the parent module.' },
        { match: [['#[cfg(test)]', 'only when testing'], ['mod tests', 'where tests live'], ['use super::*;', 'reach the parent\'s items'], ['#[test]', 'one test']] },
        { build: '#[cfg(test)] mod tests {', p: 'Start a tests module that is only built when testing' }
      ] },
      { t: 'Testing failure', s: [
        { k: 'should_panic', x: ['Sometimes the right behaviour is to panic. #[should_panic] makes a test pass only if the code panics. expected checks the message contains some text.'], c: 'fn divide(a: i32, b: i32) -> i32 {\n    if b == 0 { panic!("divide by zero"); }\n    a / b\n}\n#[test]\n#[should_panic(expected = "zero")]\nfn zero_panics() { divide(1, 0); }' },
        { q: 'A #[should_panic] test runs to the end without panicking. What happens?', a: 'The test fails', w: ['The test passes', 'The test is skipped', 'cargo test stops'], y: 'It expected a panic and did not get one.' },
        { tf: '#[should_panic(expected = "zero")] passes if the panic message contains zero.', a: true, y: 'expected checks part of the message.' },
        { k: 'Testing a Result', x: ['A function that gives back a Result should be tested both ways: an Ok for good input and an Err for bad.'], c: 'fn parse_age(t: &str) -> Result<u8, String> {\n    t.parse::<u8>().map_err(|_| String::from("bad age"))\n}\n#[test]\nfn good_age() { assert_eq!(parse_age("30"), Ok(30)); }\n#[test]\nfn bad_age() { assert!(parse_age("old").is_err()); }' },
        { out: 'fn parse_age(t: &str) -> Result<u8, String> {\n    t.parse::<u8>().map_err(|_| String::from("bad age"))\n}\nprintln!("{:?}", parse_age("300"));', a: 'Err("bad age")', w: ['Ok(300)', 'Ok(44)', 'Err(300)'], y: '300 does not fit in a u8, so parsing fails.' },
        { q: 'Which pair of tests covers parse_age best?', a: 'One with good input giving Ok, one with bad input giving Err', w: ['Two with good input', 'One that calls it with no checks', 'One with should_panic'], y: 'Test both the happy path and the failure path.' },
        { k: 'Tests that use ?', x: ['A test can give back Result<(), String>. Then ? works inside it, and an Err fails the test.'], c: '#[test]\nfn reads_number() -> Result<(), String> {\n    let n = parse_age("7")?;\n    assert_eq!(n, 7);\n    Ok(())\n}' },
        { fill: '#[test]\n#[___(expected = "zero")]\nfn zero_panics() { divide(1, 0); }', a: 'should_panic', w: ['panic', 'expect_panic', 'test_panic'], y: '#[should_panic] expects the test to panic.' },
        { bug: ['#[test]', 'fn reads() -> Result<(), String> {', '    let n = parse_age("7")?;', '    assert_eq!(n, 7);', '    Ok()', '}'], a: 4, y: 'Success needs the empty value inside, so the test must end with Ok(()).' },
        { match: [['#[should_panic]', 'passes only on a panic'], ['expected = "zero"', 'checks the message'], ['.is_err()', 'true for an Err'], ['Ok(())', 'ends a Result test']] },
        { build: '#[should_panic(expected = "zero")]', p: 'Mark a test that must panic with a message containing zero' }
      ] },
      { t: 'Integration and doc tests', s: [
        { k: 'The tests folder', x: ['Files in a tests folder next to src are integration tests. Each one uses your library from outside, like a real user would, so only pub items can be reached.'], c: 'shapes/\n  src/lib.rs\n  tests/\n    area_test.rs' },
        { k: 'An integration test', x: ['An integration test file needs no mod tests and no cfg. It brings in the library with use, by its crate name.'], c: '// tests/area_test.rs\nuse shapes::area;\n\n#[test]\nfn area_of_square() {\n    assert_eq!(area(3, 3), 9);\n}' },
        { q: 'Which items can an integration test use?', a: 'Only pub items of the library', w: ['Every function, even private ones', 'Only main', 'Nothing; it cannot use the library'], y: 'It uses the library from outside, like a user.' },
        { tf: 'An integration test file needs #[cfg(test)] at the top.', a: false, y: 'Files in tests are only built by cargo test anyway.' },
        { k: 'Doc tests', x: ['Code inside a doc comment is run by cargo test too. That keeps the examples in your docs correct as the code changes.'], c: '/// ```\n/// assert_eq!(shapes::area(2, 5), 10);\n/// ```\npub fn area(w: i32, h: i32) -> i32 { w * h }' },
        { q: 'Why are doc tests useful?', a: 'They prove the examples in the docs still work', w: ['They make the docs prettier', 'They replace all other tests', 'They run faster than other tests'], y: 'An example that no longer works fails a test.' },
        { q: 'Where do integration tests go?', a: 'In a tests folder next to src', w: ['In src/main.rs', 'In Cargo.toml', 'In a folder called check'], y: 'cargo test finds them in tests.' },
        { match: [['mod tests in a file', 'unit tests, can see private items'], ['tests/ folder', 'integration tests, pub items only'], ['/// ``` code ```', 'a doc test'], ['cargo test', 'runs all three']] },
        { fill: '// tests/area_test.rs\n___ shapes::area;', a: 'use', w: ['mod', 'pub', 'crate'], y: 'The test brings in the library with use.' },
        { bug: ['// tests/area_test.rs', 'use shapes::area;', '#[test]', 'fn square() { assert_eq!(area(2, 2), 2); }'], a: 3, y: '2 x 2 is 4, so this test expects the wrong value.' },
        { build: 'assert_eq!(area(2, 3), 6);', p: 'Check that area of 2 and 3 equals 6' }
      ] },
      { t: 'What to test', s: [
        { k: 'Edges first', x: ['Bugs gather at the edges. Test empty input, one item, zero, negative numbers, the largest values, and text with spaces or no letters.'] },
        { q: 'Which input is most worth testing for a function that averages a slice?', a: 'An empty slice', w: ['A slice of 3 normal numbers only', 'A slice of 4 normal numbers', 'A slice that is already sorted'], y: 'An empty slice could divide by zero. Edges hide bugs.' },
        { k: 'Make edges safe', x: ['Often the test shows the function needs to change. Here an empty slice gives None instead of a panic.'], c: 'fn average(v: &[i32]) -> Option<f64> {\n    if v.is_empty() { return None; }\n    let total: i32 = v.iter().sum();\n    Some(total as f64 / v.len() as f64)\n}\nprintln!("{:?} {:?}", average(&[]), average(&[1, 2]));', o: 'None Some(1.5)' },
        { out: 'fn average(v: &[i32]) -> Option<f64> {\n    if v.is_empty() { return None; }\n    let total: i32 = v.iter().sum();\n    Some(total as f64 / v.len() as f64)\n}\nprintln!("{:?}", average(&[4]));', a: 'Some(4.0)', w: ['Some(4)', '4', 'None'], y: 'One value averages to itself, shown as 4.0 for an f64.' },
        { k: 'Behaviour, not insides', x: ['Test what a function promises, not how it does it. Then you can rewrite the inside and the tests still tell you if it works.', 'When you fix a bug, first add a test that shows it. It must fail, then pass after the fix.'] },
        { q: 'You find a bug. What should you write first?', a: 'A test that fails because of the bug', w: ['The fix, with no test', 'A comment about the bug', 'A new feature'], y: 'The test proves the bug, then proves the fix, and stops it coming back.' },
        { tf: 'Good tests check what a function gives back, not how it works inside.', a: true, y: 'Then the inside can change freely.' },
        { q: 'Which list covers the edges of a word counter best?', a: 'empty text, one word, extra spaces', w: ['three normal sentences', 'one long paragraph', 'the same sentence twice'], y: 'Each one is an edge where counting often goes wrong.' },
        { match: [['empty input', 'an edge'], ['a test for a bug', 'write it before the fix'], ['behaviour', 'what to test'], ['None for empty', 'a safe edge']] },
        { fill: 'fn average(v: &[i32]) -> Option<f64> {\n    if v.___() { return None; }\n    Some(v.iter().sum::<i32>() as f64 / v.len() as f64)\n}', a: 'is_empty', w: ['len', 'empty', 'clear'], y: 'is_empty is true when there are no values.' },
        { build: 'assert_eq!(average(&[]), None);', p: 'Check that the average of an empty slice is None' }
      ] }
    ] },
    { t: 'The everyday tools', d: 'Formatting, linting and a steady workflow.', lessons: [
      { t: 'cargo fmt', s: [
        { k: 'One shared style', x: ['cargo fmt rewrites your files in the standard Rust style: four space indents, spaces round operators, and long lines split up.', 'Everyone using the same style makes code easier to read and review.'], c: 'fn add(a:i32,b:i32)->i32{a+b}\n\n// after cargo fmt:\nfn add(a: i32, b: i32) -> i32 {\n    a + b\n}' },
        { type: 'cargo fmt', p: 'Type the command that formats the project' },
        { q: 'What does cargo fmt change?', a: 'Only the layout: spaces, line breaks and indents', w: ['What the code does', 'Variable names', 'The order of functions'], y: 'It never changes behaviour, only how the code looks.' },
        { k: 'Checking without changing', x: ['cargo fmt --check changes nothing. It lists the differences and fails if any file is not formatted. Projects run it on every change before merging.'] },
        { type: 'cargo fmt --check', p: 'Type the command that checks formatting without changing files' },
        { tf: 'cargo fmt can make a program give different results.', a: false, y: 'It only changes layout.' },
        { q: 'Which line is in the standard style?', a: 'let total = a + b;', w: ['let total=a+b;', 'let  total = a+b ;', 'let total =a + b;'], y: 'One space on each side of = and +, and none before the semicolon.' },
        { k: 'Settings', x: ['A rustfmt.toml file in the project can change a few settings, such as max_width. Most projects keep the defaults.'] },
        { q: 'Where would you change rustfmt settings for one project?', a: 'In a rustfmt.toml file in the project', w: ['In src/main.rs', 'In every source file', 'They cannot be changed'], y: 'rustfmt reads rustfmt.toml.' },
        { match: [['cargo fmt', 'format the files'], ['cargo fmt --check', 'only report differences'], ['rustfmt.toml', 'format settings'], ['four spaces', 'one indent level']] },
        { build: 'fn add(a: i32, b: i32) -> i32 {', p: 'Write the first line of add, formatted the standard way' }
      ] },
      { t: 'cargo clippy', s: [
        { k: 'A lint tool', x: ['cargo clippy checks your code for hundreds of common mistakes and clumsy patterns. Its warnings say what to change and link to an explanation.'], c: 'warning: unneeded `return` statement\n  |     return a + b;\n  = note: `#[warn(clippy::needless_return)]` on by default\nhelp: remove `return`' },
        { type: 'cargo clippy', p: 'Type the command that runs the lint tool' },
        { q: 'In the warning above, what is the lint called?', a: 'clippy::needless_return', w: ['unneeded', 'return a + b', 'warning'], y: 'The note names the lint.' },
        { tf: 'Clippy warnings stop the program from compiling.', a: false, y: 'They are warnings. The program still builds.' },
        { k: 'Allowing a lint', x: ['Sometimes the warning does not fit. #[allow(clippy::name)] above an item turns that one lint off for that item. Use it rarely, with a reason.'], c: '#[allow(clippy::needless_return)]\nfn add(a: i32, b: i32) -> i32 {\n    return a + b;\n}' },
        { fill: '#[___(clippy::needless_return)]\nfn add(a: i32, b: i32) -> i32 { return a + b; }', a: 'allow', w: ['deny', 'warn', 'cfg'], y: '#[allow(...)] turns a lint off for that item.' },
        { k: 'Treating warnings as errors', x: ['cargo clippy -- -D warnings makes every warning an error. Teams often run this before merging, so warnings never pile up.'] },
        { q: 'What does cargo clippy -- -D warnings do?', a: 'Fails if there are any warnings', w: ['Hides all warnings', 'Deletes the warnings file', 'Runs only the tests'], y: '-D turns warnings into errors.' },
        { match: [['cargo clippy', 'run the lints'], ['#[allow(clippy::x)]', 'turn one lint off'], ['-D warnings', 'warnings become errors'], ['help:', 'the suggested change']] },
        { bug: ['#[allow(needless_return)]', 'fn add(a: i32, b: i32) -> i32 {', '    return a + b;', '}'], a: 0, y: 'Clippy lints need the clippy:: path: #[allow(clippy::needless_return)].' },
        { build: '#[allow(clippy::needless_return)]', p: 'Turn off the needless_return lint for the next item' }
      ] },
      { t: 'What clippy often says', s: [
        { k: 'len_zero', x: ['v.len() == 0 works, but clippy says length comparison to zero, and suggests v.is_empty(). It says what you mean.'], c: 'let v: Vec<i32> = Vec::new();\nif v.is_empty() { println!("empty"); }', o: 'empty' },
        { q: 'What does clippy suggest instead of if v.len() == 0?', a: 'if v.is_empty()', w: ['if v == 0', 'if v.len() < 1', 'if !v'], y: 'is_empty says exactly what you mean.' },
        { k: 'needless_return', x: ['A return on the last line of a function is not needed. The last expression, with no semicolon, is the value given back.'], c: 'fn double(n: i32) -> i32 {\n    n * 2\n}\nprintln!("{}", double(21));', o: '42' },
        { bug: ['fn half(n: i32) -> i32 {', '    return n / 2;', '}'], a: 1, y: 'Clippy flags needless_return. Write n / 2 with no return and no semicolon.' },
        { k: 'needless_range_loop', x: ['for i in 0..v.len() that only reads v[i] is clumsy. Loop over the values with for x in &v. It is clearer and cannot go out of range.', 'Another common one, useless_vec, fires when vec! makes a fixed list that never grows. A plain array would do.'], c: 'let v = vec![3, 4];\nfor x in &v {\n    println!("{}", x);\n}', o: '3\n4' },
        { out: 'let v = vec![10, 20, 30];\nlet mut total = 0;\nfor x in &v { total += x; }\nprintln!("{}", total);', a: '60', w: ['30', '3', '102030'], y: 'The loop adds each value: 10 + 20 + 30.' },
        { q: 'Why is for x in &v better than for i in 0..v.len() with v[i]?', a: 'It is clearer and cannot index out of range', w: ['It makes v sorted', 'It changes v', 'It is the only loop that compiles'], y: 'No index means no off by one mistake.' },
        { tf: 'Clippy\'s suggestions usually make code clearer, not just shorter.', a: true, y: 'Most lints point at a plainer way to say the same thing.' },
        { match: [['len_zero', 'use is_empty()'], ['needless_return', 'drop return on the last line'], ['needless_range_loop', 'loop over values, not indexes'], ['useless_vec', 'an array would do']] },
        { fill: 'let v = vec![1, 2];\nfor x in ___v {\n    println!("{}", x);\n}', a: '&', w: ['*', '..', 'mut'], y: 'for x in &v borrows each value in turn.' },
        { build: 'for x in &v {', p: 'Start a loop over the values of v, borrowing each one' }
      ] },
      { t: 'A steady workflow', s: [
        { k: 'cargo check', x: ['cargo check finds compile errors without building the program to run. It is much faster than cargo build, so run it often while writing.'] },
        { type: 'cargo check', p: 'Type the fast command that only checks for errors' },
        { q: 'Why use cargo check while writing code?', a: 'It finds errors faster than a full build', w: ['It runs the tests', 'It formats the code', 'It publishes the crate'], y: 'It skips making the final program.' },
        { k: 'The loop', x: ['A good rhythm: write a little, cargo check, then cargo test. Before sharing, run cargo fmt and cargo clippy too.', 'Small steps mean each error points at something you just wrote.'] },
        { q: 'Which order fits a steady workflow before sharing code?', a: 'cargo fmt, cargo clippy, cargo test', w: ['cargo test only', 'cargo run, then share', 'cargo new, then share'], y: 'Format, lint, then test: each catches different problems.' },
        { tf: 'Writing a lot of code before checking it makes errors harder to find.', a: true, y: 'Small steps keep each error close to its cause.' },
        { k: 'Checks on every change', x: ['Many teams run the same commands automatically on every change, a setup called continuous integration, or CI. A change is only merged when all of them pass.'], c: 'cargo fmt --check\ncargo clippy -- -D warnings\ncargo test' },
        { q: 'What does CI do with these commands?', a: 'Runs them on every change and blocks merging if one fails', w: ['Runs them once a year', 'Deletes failing code', 'Formats the commit message'], y: 'Every change is checked the same way.' },
        { match: [['cargo check', 'fast error check'], ['cargo test', 'run the tests'], ['cargo fmt', 'standard layout'], ['cargo clippy', 'common mistakes']] },
        { fill: '$ cargo ___', p: 'Fast check for compile errors, with no build to run', a: 'check', w: ['build', 'run', 'test'], y: 'cargo check is the fastest way to see errors.' },
        { build: 'cargo clippy -- -D warnings', p: 'Run the lints, treating every warning as an error' }
      ] }
    ] },
    { t: 'Refactoring', d: 'Making code better without changing what it does.', lessons: [
      { t: 'Extract a function', s: [
        { k: 'What refactoring is', x: ['Refactoring changes how code is written without changing what it does. The goal is code that is easier to read, test and change.'] },
        { k: 'Pulling out a piece', x: ['When one part of a long function does a job of its own, move it into a function with a clear name. The long function then reads like a list of steps.'], c: 'fn total(items: &[i32]) -> i32 {\n    items.iter().sum()\n}\nfn report(items: &[i32]) {\n    println!("Total: {}", total(items));\n}\nreport(&[3, 4, 5]);', o: 'Total: 12' },
        { out: 'fn total(items: &[i32]) -> i32 {\n    items.iter().sum()\n}\nfn with_tax(items: &[i32]) -> i32 {\n    total(items) * 12 / 10\n}\nprintln!("{}", with_tax(&[5, 5]));', a: '12', w: ['10', '11', '12.0'], y: 'total is 10, and 10 * 12 / 10 is 12.' },
        { q: 'What must stay the same after a refactor?', a: 'What the program does', w: ['The number of lines', 'The function names', 'The file names'], y: 'Only the shape of the code changes.' },
        { k: 'Signs to look for', x: ['Pull out a function when code is copied in two places, when a comment explains what a block does, or when a function no longer fits on a screen.'] },
        { q: 'Which is a sign that code should be pulled into a function?', a: 'The same lines appear in two places', w: ['A function has a short name', 'A loop uses for', 'A struct has two fields'], y: 'Repeated code should live in one place.' },
        { tf: 'A comment explaining what a block does can be a hint to make the block a named function.', a: true, y: 'The function name can say what the comment said.' },
        { bug: ['fn total(items: &[i32]) -> i32 {', '    items.iter().sum();', '}'], a: 1, y: 'The semicolon makes the line a statement, so nothing is given back.' },
        { fill: 'fn total(items: &[i32]) -> ___ {\n    items.iter().sum()\n}', a: 'i32', w: ['()', '&i32', 'Vec<i32>'], y: 'The sum of i32 values is an i32.' },
        { match: [['refactor', 'change shape, not behaviour'], ['extract function', 'move a job into its own function'], ['copied code', 'a sign to extract'], ['clear name', 'says what the function does']] },
        { build: 'fn total(items: &[i32]) -> i32 {', p: 'Start a function total that borrows a slice of i32 and gives back an i32' }
      ] },
      { t: 'const and good names', s: [
        { k: 'Magic numbers', x: ['A bare number such as 3 or 0.2 in the middle of code is a magic number: no one knows what it means. Give it a name with const.', 'const names are in capital letters, and the type must be written.'], c: 'const MAX_LIVES: i32 = 3;\nconst TAX_RATE: f64 = 0.2;\nprintln!("{} {}", MAX_LIVES, 50.0 * TAX_RATE);', o: '3 10' },
        { out: 'const BONUS: i32 = 5;\nlet score = 10;\nprintln!("{}", score + BONUS * 2);', a: '20', w: ['30', '25', '15'], y: 'BONUS * 2 is 10, and 10 + 10 is 20.' },
        { bug: ['const MAX_LIVES = 3;', 'println!("{}", MAX_LIVES);'], a: 0, y: 'A const must have its type written: const MAX_LIVES: i32 = 3;' },
        { q: 'Why replace if lives > 3 with if lives > MAX_LIVES?', a: 'The name says what 3 means, and it can be changed in one place', w: ['const is faster to type', 'Numbers are not allowed in if', 'It changes the result'], y: 'A named value explains itself.' },
        { k: 'Names that explain', x: ['Good names say what a value is: total_price, not tp; is_ready, not flag. Functions are named after what they do: send_email, parse_age.'] },
        { q: 'Which is the best name for a bool saying a game is over?', a: 'is_game_over', w: ['flag', 'x', 'g'], y: 'is_ names read well in if: if is_game_over.' },
        { tf: 'Renaming a variable to a clearer name is a refactor.', a: true, y: 'It changes the shape of the code but not what it does.' },
        { k: 'Rust naming rules', x: ['Rust uses snake_case for variables and functions, CamelCase for types and traits, and SCREAMING_SNAKE_CASE for const values. The compiler warns if you break them.'] },
        { match: [['total_price', 'a variable'], ['ShoppingCart', 'a type'], ['MAX_ITEMS', 'a const'], ['send_email', 'a function']] },
        { fill: '___ MAX_LIVES: i32 = 3;', a: 'const', w: ['let', 'static mut', 'fn'], y: 'const makes a named value that never changes.' },
        { build: 'const MAX_LIVES: i32 = 3;', p: 'Make a const MAX_LIVES, an i32 set to 3' }
      ] },
      { t: 'Enums instead of flags', s: [
        { k: 'Bools that multiply', x: ['Two bools such as is_open and is_done allow four mixes, and one of them, open and done, makes no sense. Bugs hide in mixes that should not exist.'] },
        { k: 'One enum', x: ['An enum with one variant per real state allows only the states that make sense. match then makes sure every state is handled.'], c: '#[derive(Debug, PartialEq)]\nenum Status { Open, InProgress, Done }\nlet s = Status::InProgress;\nlet label = match s {\n    Status::Open => "to do",\n    Status::InProgress => "doing",\n    Status::Done => "done",\n};\nprintln!("{}", label);', o: 'doing' },
        { out: '#[derive(Debug, PartialEq)]\nenum Status { Open, InProgress, Done }\nlet tasks = vec![Status::Done, Status::Open, Status::Done];\nlet done = tasks.iter().filter(|t| **t == Status::Done).count();\nprintln!("{}", done);', a: '2', w: ['1', '3', '0'], y: 'Two of the three tasks are Done.' },
        { q: 'Why is an enum better than two bools for a task\'s state?', a: 'It only allows states that make sense', w: ['Enums use less memory', 'Bools cannot be printed', 'Enums can be added together'], y: 'No impossible mix of flags can exist.' },
        { k: 'Not strings either', x: ['Strings such as "done" can be misspelt, and the compiler cannot help. An enum variant spelt wrong is a compile error.'] },
        { q: 'A program checks if status == "Dnoe". What happens?', a: 'It compiles, and the check is silently always false', w: ['The compiler points out the typing mistake', 'It panics', 'It fixes the spelling'], y: 'Any text is allowed, so the mistake is not caught. An enum would be.' },
        { tf: 'Adding a variant to an enum makes Rust point at every match that does not handle it.', a: true, y: 'That makes changes safe.' },
        { bug: ['enum Status { Open, Done }', 'let s = Status::Open;', 'let label = match s {', '    Status::Open => "to do",', '};'], a: 2, y: 'The match does not handle Status::Done.' },
        { match: [['two bools', 'four mixes, some impossible'], ['an enum', 'only real states'], ['a string', 'typing mistakes not caught'], ['match', 'every state handled']] },
        { fill: 'enum Status { Open, Done }\nlet s = Status::___;', p: 'Make s the finished state', a: 'Done', w: ['Open', 'done', 'Finished'], y: 'The variants are Open and Done.' },
        { build: 'enum Status { Open, Done }', p: 'Declare an enum Status with variants Open and Done' }
      ] },
      { t: 'Refactoring with tests', s: [
        { k: 'Tests make it safe', x: ['Before a refactor, make sure tests cover the code. After each small change, run them. If they still pass, the behaviour is the same.'] },
        { q: 'When should you run the tests during a refactor?', a: 'After each small change', w: ['Only at the very end', 'Never; refactors do not need tests', 'Only before starting'], y: 'Small steps with tests show exactly which change broke something.' },
        { k: 'Before and after', x: ['Here the same price function is written two ways. Both give the same answers, so the same test passes for both.'], c: 'fn price_before(n: i32) -> i32 {\n    let mut total = 0;\n    for _ in 0..n { total = total + 10; }\n    return total;\n}\nfn price_after(n: i32) -> i32 { n * 10 }\nprintln!("{} {}", price_before(3), price_after(3));', o: '30 30' },
        { out: 'fn price_after(n: i32) -> i32 { n * 10 }\nlet ok = price_after(0) == 0 && price_after(4) == 40;\nprintln!("{}", ok);', a: 'true', w: ['false', '40', '0'], y: 'Both checks hold, so the new version gives the same answers.' },
        { tf: 'If a test fails after a refactor, the refactor changed what the code does.', a: true, y: 'Undo the last small step, or look closely at it.' },
        { k: 'Small steps', x: ['Do one thing at a time: rename, then test; extract, then test. Mixing a refactor with a new feature makes it hard to tell which one broke things.'] },
        { q: 'Why keep refactoring and new features in separate steps?', a: 'So a failing test points at one kind of change', w: ['Rust does not allow both', 'Features cannot be tested', 'It makes the code shorter'], y: 'When both change at once, you cannot tell which caused the failure.' },
        { bug: ['fn price_before(n: i32) -> i32 { n * 10 }', 'fn price_after(n: i32) -> i32 { n + 10 }'], a: 1, y: 'n + 10 gives different answers from n * 10, so this is not a refactor.' },
        { match: [['run tests', 'after each small step'], ['a failing test', 'behaviour changed'], ['one change at a time', 'easy to find the cause'], ['same answers', 'a correct refactor']] },
        { fill: '#[test]\nfn price_is_ten_each() {\n    ___(price_after(3), 30);\n}', a: 'assert_eq!', w: ['assert!', 'dbg!', 'println!'], y: 'assert_eq! checks the two values are the same.' },
        { build: 'assert_eq!(price(3), 30);', p: 'Check that price of 3 equals 30' }
      ] }
    ] }
  ]
});

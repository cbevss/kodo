'use strict';
K.section('rust', {
  t: 'Concurrency and performance', d: 'Threads, shared state, channels, async Rust, and making code faster by measuring first.',
  units: [
    { t: 'Threads', d: 'Running code at the same time.', lessons: [
      { t: 'Starting a thread', s: [
        { k: 'Threads', x: ['A thread is a separate line of work inside your program. Threads can run at the same time on different processor cores. Every program starts with one, the main thread.', 'std::thread::spawn starts a new thread that runs a closure.'] },
        { q: 'What does thread::spawn take?', a: 'A closure to run on the new thread', w: ['The number of threads to start', 'A file to run', 'Nothing'], y: 'The closure is the work the new thread does.' },
        { k: 'join', x: ['spawn gives back a JoinHandle. Calling join on it waits until that thread has finished. Without join, main may end first, and the whole program stops, other threads included.'], c: 'use std::thread;\nlet h = thread::spawn(|| {\n    println!("from the thread");\n});\nh.join().unwrap();\nprintln!("from main");', o: 'from the thread\nfrom main' },
        { out: 'use std::thread;\nlet h = thread::spawn(|| {\n    println!("working");\n});\nh.join().unwrap();\nprintln!("all done");', a: 'working\nall done', w: ['all done\nworking', 'all done', 'working'], y: 'join waits for the thread, so working is printed first.' },
        { q: 'What can happen if main ends before a spawned thread has finished?', a: 'The thread is stopped, and its work may never happen', w: ['main waits for it anyway', 'The program crashes with a panic', 'The thread keeps running for ever'], y: 'When main ends, the program ends. join prevents this.' },
        { k: 'Order is not fixed', x: ['Running threads take turns in an order the operating system picks. Lines printed by two threads can come out in a different order on every run.'], c: 'thread::spawn(|| println!("A"));\nprintln!("B");\n// A then B, B then A, or only B' },
        { tf: 'Without join, two threads always print their lines in the same order.', a: false, y: 'The order depends on the operating system, run by run.' },
        { k: 'join gives back the result', x: ['The closure can give back a value. join hands it over inside a Result, which is Err if the thread panicked.'], c: 'use std::thread;\nlet h = thread::spawn(|| 6 * 7);\nlet answer = h.join().unwrap();\nprintln!("{}", answer);', o: '42' },
        { out: 'use std::thread;\nlet h = thread::spawn(|| (1..=4).sum::<i32>());\nprintln!("{}", h.join().unwrap());', a: '10', w: ['4', 'Ok(10)', '1234'], y: 'The thread adds 1 to 4, and unwrap takes 10 out of the Ok.' },
        { bug: ['use std::thread;', 'let h = thread::spawn(|| 5);', 'let n: i32 = h.join();'], a: 2, y: 'join gives a Result. Write h.join().unwrap().' },
        { match: [['thread::spawn', 'start a thread'], ['join()', 'wait for it to finish'], ['JoinHandle', 'what spawn gives back'], ['main thread', 'the one every program starts with']] },
        { build: 'let h = thread::spawn(|| 6 * 7);', p: 'Start a thread that works out 6 times 7, keeping its handle in h' }
      ] },
      { t: 'move and threads', s: [
        { k: 'Threads need ownership', x: ['A spawned thread may outlive the code that started it, so its closure cannot borrow local variables. Use move to hand them over to the thread.', 'Without move, the compiler stops with E0373: the closure may outlive the current function.'], c: 'use std::thread;\nlet v = vec![1, 2, 3];\nlet h = thread::spawn(move || v.iter().sum::<i32>());\nprintln!("{}", h.join().unwrap());', o: '6' },
        { bug: ['let v = vec![1, 2, 3];', 'let h = std::thread::spawn(|| println!("{:?}", v));', 'h.join().unwrap();'], a: 1, y: 'The closure borrows v, but the thread may outlive it. Write move ||.' },
        { q: 'v is a Vec moved into a thread with move. Can main still print v afterwards?', a: 'No, v now belongs to the thread', w: ['Yes, threads only borrow', 'Yes, after join', 'Only with {:?}'], y: 'move transfers ownership into the closure.' },
        { k: 'Several threads', x: ['Keep the handles in a Vec, then join them all. Each thread gets its own copy of i through move. Joining in order gives the results in order.'], c: 'use std::thread;\nlet mut handles = Vec::new();\nfor i in 0..3 {\n    handles.push(thread::spawn(move || i * 10));\n}\nlet r: Vec<i32> = handles.into_iter().map(|h| h.join().unwrap()).collect();\nprintln!("{:?}", r);', o: '[0, 10, 20]' },
        { out: 'use std::thread;\nlet mut handles = Vec::new();\nfor i in 1..4 {\n    handles.push(thread::spawn(move || i * i));\n}\nlet r: Vec<i32> = handles.into_iter().map(|h| h.join().unwrap()).collect();\nprintln!("{:?}", r);', a: '[1, 4, 9]', w: ['[0, 1, 4]', '[9, 4, 1]', 'The order changes each run'], y: 'The results are collected in the order the handles were joined.' },
        { k: 'Clone before moving', x: ['If main still needs a value, clone it and move the clone into the thread.'], c: 'let name = String::from("Ada");\nlet n2 = name.clone();\nlet h = std::thread::spawn(move || n2.len());\nprintln!("{} {}", name, h.join().unwrap());', o: 'Ada 3' },
        { out: 'let city = String::from("Rome");\nlet c2 = city.clone();\nlet h = std::thread::spawn(move || c2.to_uppercase());\nprintln!("{} {}", city, h.join().unwrap());', a: 'Rome ROME', w: ['ROME ROME', 'Rome Rome', 'It does not compile'], y: 'The thread owns the clone, and main keeps city.' },
        { fill: 'std::thread::spawn(___ || v.len())', p: 'Give v to the thread', a: 'move', w: ['&', 'mut', 'async'], y: 'move hands v over to the thread.' },
        { tf: 'A spawned thread\'s closure may borrow local variables without move.', a: false, y: 'The thread might outlive them, so Rust refuses.' },
        { match: [['move ||', 'thread owns what it uses'], ['name.clone()', 'keep a copy for main'], ['Vec of handles', 'join many threads'], ['E0373', 'closure may outlive the function']] },
        { build: 'thread::spawn(move || v.len())', p: 'Start a thread that owns v and gives back its length' }
      ] },
      { t: 'Scoped threads', s: [
        { k: 'thread::scope', x: ['thread::scope makes threads that must finish before the scope ends. Because of that promise, they may borrow local variables, with no move and no clones.'], c: 'let v = vec![1, 2, 3, 4];\nlet (left, right) = (&v[..2], &v[2..]);\nlet (a, b) = std::thread::scope(|s| {\n    let h1 = s.spawn(|| left.iter().sum::<i32>());\n    let h2 = s.spawn(|| right.iter().sum::<i32>());\n    (h1.join().unwrap(), h2.join().unwrap())\n});\nprintln!("{} {}", a, b);', o: '3 7' },
        { q: 'Why may threads in thread::scope borrow v?', a: 'They are sure to finish before the scope ends, while v is still alive', w: ['Scoped threads copy v', 'v is moved into each thread', 'Borrowing is always allowed for threads'], y: 'The scope waits for them, so the borrow cannot dangle.' },
        { out: 'let v = vec![10, 20, 30];\nlet total = std::thread::scope(|s| {\n    let h = s.spawn(|| v.iter().sum::<i32>());\n    h.join().unwrap()\n});\nprintln!("{} {}", total, v.len());', a: '60 3', w: ['60 0', '3 60', 'It does not compile'], y: 'The thread only borrows v, so main can still use it.' },
        { k: 'Joined by themselves', x: ['Scoped threads that you do not join yourself are joined at the end of the scope. Code after thread::scope can rely on all of them being finished.'], c: 'let mut count = 0;\nstd::thread::scope(|s| {\n    s.spawn(|| count += 1);\n});\nprintln!("{}", count);', o: '1' },
        { out: 'let mut v = vec![1, 2];\nstd::thread::scope(|s| {\n    s.spawn(|| v.push(3));\n});\nprintln!("{:?}", v);', a: '[1, 2, 3]', w: ['[1, 2]', '[3]', 'The output changes each run'], y: 'The scope waits for the thread, so the push has happened.' },
        { bug: ['let mut count = 0;', 'std::thread::scope(|s| {', '    s.spawn(|| count += 1);', '    s.spawn(|| count += 1);', '});'], a: 3, y: 'Two threads cannot both hold &mut count. Shared changes need a Mutex or an atomic, coming next.' },
        { tf: 'Code after thread::scope may run before the scoped threads finish.', a: false, y: 'The scope only ends once all its threads have finished.' },
        { fill: 'std::thread::___(|s| {\n    s.spawn(|| println!("hi"));\n});', a: 'scope', w: ['spawn', 'join', 'block'], y: 'thread::scope gives the s used to spawn scoped threads.' },
        { match: [['thread::scope', 'threads that may borrow'], ['s.spawn', 'start a scoped thread'], ['end of scope', 'all its threads are joined'], ['two &mut borrows', 'not allowed across threads']] },
        { build: 'std::thread::scope(|s| {', p: 'Start a scope for scoped threads' }
      ] },
      { t: 'When threads help', s: [
        { k: 'Splitting the work', x: ['Threads speed up work that splits into independent parts, such as adding up halves of a big list, on a machine with several cores. chunks(n) splits a slice into pieces of n.'], c: 'let v = vec![1, 2, 3, 4, 5];\nfor c in v.chunks(2) {\n    println!("{:?}", c);\n}', o: '[1, 2]\n[3, 4]\n[5]' },
        { out: 'let v: Vec<i32> = (1..=7).collect();\nprintln!("{}", v.chunks(3).count());', a: '3', w: ['2', '7', '4'], y: 'The pieces are 3, 3 and 1 values long.' },
        { out: 'let v: Vec<i32> = (1..=100).collect();\nlet total: i32 = std::thread::scope(|s| {\n    let hs: Vec<_> = v.chunks(50).map(|c| s.spawn(move || c.iter().sum::<i32>())).collect();\n    hs.into_iter().map(|h| h.join().unwrap()).sum()\n});\nprintln!("{}", total);', a: '5050', w: ['1275', '3775', '100'], y: 'Two threads each add half, and the halves add up to 5050.' },
        { k: 'Threads have a cost', x: ['Starting a thread takes time and memory. For small jobs, one thread is faster than many. Thousands of threads waste memory.'] },
        { tf: 'Starting a new thread for each of a million tiny jobs makes them faster.', a: false, y: 'The cost of starting threads would swamp the tiny jobs.' },
        { q: 'Which job gains most from several threads?', a: 'Adding up a billion numbers in big chunks', w: ['Adding two numbers', 'Printing one line', 'Reading one tiny setting'], y: 'Big, independent pieces of work are where threads pay off.' },
        { k: 'Waiting is not working', x: ['Threads also let a program wait for several slow things at once, such as network replies. For very many waits, async Rust, later in this section, is usually lighter.'], c: 'let n = std::thread::available_parallelism().unwrap();\nprintln!("cores: {}", n); // differs per machine' },
        { q: 'A server must wait on 10,000 network connections at once. What is usually lighter than 10,000 threads?', a: 'Async tasks', w: ['More threads', 'One long loop with sleep', 'A bigger Vec'], y: 'Async tasks are far cheaper than threads for lots of waiting.' },
        { fill: 'for c in v.___(2) {\n    println!("{:?}", c);\n}', p: 'Visit v in pieces of two', a: 'chunks', w: ['split', 'take', 'skip'], y: 'chunks(2) gives slices of two values.' },
        { match: [['chunks(n)', 'pieces of n values'], ['available_parallelism', 'how many cores to use'], ['tiny jobs', 'one thread is faster'], ['many waits', 'async tasks']] },
        { build: 'for c in v.chunks(2) {', p: 'Loop over v in pieces of two' }
      ] }
    ] },
    { t: 'Shared state', d: 'Sharing data between threads safely.', lessons: [
      { t: 'Arc', s: [
        { k: 'Rc for threads', x: ['Arc is Rc for threads: an atomically reference counted pointer. Its count stays correct even when threads clone and drop it at the same time.'], c: 'use std::sync::Arc;\nlet data = Arc::new(vec![1, 2, 3]);\nlet d2 = Arc::clone(&data);\nlet h = std::thread::spawn(move || d2.len());\nprintln!("{} {}", h.join().unwrap(), data.len());', o: '3 3' },
        { q: 'Why use Arc rather than Rc to share between threads?', a: 'Rc\'s count is not safe to change from two threads, so Rust refuses it', w: ['Arc is faster in every case', 'Rc cannot hold a Vec', 'They are the same'], y: 'The compiler says Rc cannot be sent between threads safely.' },
        { bug: ['use std::rc::Rc;', 'let a = Rc::new(5);', 'let b = Rc::clone(&a);', 'std::thread::spawn(move || println!("{}", b));'], a: 3, y: 'Rc cannot be sent to another thread. Use Arc instead.' },
        { k: 'One clone per thread', x: ['Clone the Arc once for each thread and move the clone in. Each thread then owns a pointer to the same data.'], c: 'use std::sync::Arc;\nlet data = Arc::new(10);\nlet mut hs = Vec::new();\nfor i in 0..3 {\n    let d = Arc::clone(&data);\n    hs.push(std::thread::spawn(move || *d + i));\n}\nlet r: Vec<i32> = hs.into_iter().map(|h| h.join().unwrap()).collect();\nprintln!("{:?}", r);', o: '[10, 11, 12]' },
        { out: 'use std::sync::Arc;\nlet a = Arc::new(String::from("hi"));\nlet b = Arc::clone(&a);\nprintln!("{}", Arc::strong_count(&a));', a: '2', w: ['1', 'hi', '3'], y: 'a and b are two owners of the same String.' },
        { out: 'use std::sync::Arc;\nlet name = Arc::new(String::from("Kodo"));\nlet n2 = Arc::clone(&name);\nlet h = std::thread::spawn(move || n2.len() * 2);\nprintln!("{}", h.join().unwrap());', a: '8', w: ['4', 'KodoKodo', 'It does not compile'], y: 'Kodo has 4 letters, doubled to 8.' },
        { k: 'Read only, again', x: ['Like Rc, Arc only gives shared access. To change shared data, put a lock inside it: Arc<Mutex<T>>, the next lesson.'] },
        { tf: 'Arc lets several threads change the shared value directly.', a: false, y: 'Arc gives shared, read only access. A lock is needed to change it.' },
        { fill: 'use std::sync::___;', p: 'Bring in the thread-safe shared pointer', a: 'Arc', w: ['Rc', 'Box', 'Cell'], y: 'Arc lives in std::sync.' },
        { match: [['Arc', 'shared ownership across threads'], ['Rc', 'shared ownership in one thread'], ['Arc::clone(&a)', 'one more owner'], ['Arc<Mutex<T>>', 'shared and changeable']] },
        { build: 'let d = Arc::clone(&data);', p: 'Make d another owner of data' }
      ] },
      { t: 'Mutex', s: [
        { k: 'A lock', x: ['A Mutex, short for mutual exclusion, lets only one thread at a time reach the value inside. lock waits until no other thread holds it, then gives access.'], c: 'use std::sync::Mutex;\nlet m = Mutex::new(5);\n{\n    let mut n = m.lock().unwrap();\n    *n += 1;\n}\nprintln!("{}", *m.lock().unwrap());', o: '6' },
        { out: 'use std::sync::Mutex;\nlet m = Mutex::new(vec![1]);\nm.lock().unwrap().push(2);\nprintln!("{:?}", *m.lock().unwrap());', a: '[1, 2]', w: ['[1]', '[2]', 'Mutex([1, 2])'], y: 'The push goes through the lock into the Vec.' },
        { q: 'What does lock do if another thread holds the Mutex?', a: 'Waits until it is released', w: ['Panics at once', 'Gives back a copy', 'Skips the change'], y: 'Only one thread may hold the lock, so others wait their turn.' },
        { k: 'The guard unlocks', x: ['lock gives back a guard. The lock is released when the guard is dropped, at the end of its scope. That is RAII again: you cannot forget to unlock.', 'unwrap is there because lock fails if another thread panicked while holding it.'] },
        { tf: 'You must call an unlock method by hand after lock.', a: false, y: 'Dropping the guard releases the lock.' },
        { k: 'Arc<Mutex<T>>', x: ['To share changeable data between threads, wrap it in a Mutex for safe changes, and the Mutex in an Arc for shared ownership.'], c: 'use std::sync::{Arc, Mutex};\nlet count = Arc::new(Mutex::new(0));\nlet mut hs = Vec::new();\nfor _ in 0..4 {\n    let c = Arc::clone(&count);\n    hs.push(std::thread::spawn(move || *c.lock().unwrap() += 1));\n}\nfor h in hs { h.join().unwrap(); }\nprintln!("{}", *count.lock().unwrap());', o: '4' },
        { out: 'use std::sync::{Arc, Mutex};\nlet total = Arc::new(Mutex::new(0));\nlet mut hs = Vec::new();\nfor _ in 0..3 {\n    let t = Arc::clone(&total);\n    hs.push(std::thread::spawn(move || *t.lock().unwrap() += 5));\n}\nfor h in hs { h.join().unwrap(); }\nprintln!("{}", *total.lock().unwrap());', a: '15', w: ['5', '3', 'It changes each run'], y: 'Three threads each add 5, one at a time, and all are joined before printing.' },
        { bug: ['let count = Mutex::new(0);', 'for _ in 0..2 {', '    std::thread::spawn(move || *count.lock().unwrap() += 1);', '}'], a: 2, y: 'count moves into the first thread. Wrap it in an Arc and clone it for each thread.' },
        { fill: '*c.___().unwrap() += 1;', a: 'lock', w: ['borrow_mut', 'get', 'open'], y: 'lock gives access to the value inside a Mutex.' },
        { match: [['Mutex::new(v)', 'one thread at a time'], ['lock()', 'wait, then get access'], ['guard dropped', 'lock released'], ['Arc<Mutex<T>>', 'shared and changeable across threads']] },
        { build: '*c.lock().unwrap() += 1;', p: 'Lock c and add 1 to the number inside' }
      ] },
      { t: 'RwLock and deadlocks', s: [
        { k: 'RwLock', x: ['RwLock allows many readers at once, or one writer alone. read gives shared access and write gives exclusive access. It suits data read often and changed rarely.'], c: 'use std::sync::RwLock;\nlet cfg = RwLock::new(String::from("dark"));\n{\n    let r1 = cfg.read().unwrap();\n    let r2 = cfg.read().unwrap();\n    println!("{} {}", *r1, *r2);\n}\ncfg.write().unwrap().push_str(" mode");\nprintln!("{}", *cfg.read().unwrap());', o: 'dark dark\ndark mode' },
        { out: 'use std::sync::RwLock;\nlet w = RwLock::new(1);\n*w.write().unwrap() *= 10;\nprintln!("{}", *w.read().unwrap());', a: '10', w: ['1', '11', 'It hangs'], y: 'The write guard is dropped at the end of its line, then read sees 10.' },
        { q: 'When does an RwLock beat a Mutex?', a: 'When many threads read and few write', w: ['When every thread writes', 'When there is one thread', 'Never'], y: 'Readers can share an RwLock at the same time.' },
        { k: 'Deadlock', x: ['A deadlock is threads waiting for each other for ever. One holds lock A and waits for B, while the other holds B and waits for A. Nothing panics; the program just stops moving.'] },
        { tf: 'A deadlock always ends with a clear panic message.', a: false, y: 'The threads simply wait for ever.' },
        { k: 'Avoiding it', x: ['Take several locks in the same order everywhere. Hold each lock as briefly as you can. Never lock the same Mutex twice in one thread.'], c: 'let total: i32 = {\n    let g = m.lock().unwrap();\n    g.iter().sum()\n}; // the lock is released here' },
        { q: 'Two threads need locks A and B. Which rule prevents a deadlock?', a: 'Both always take A first, then B', w: ['Each takes them in any order', 'Use more locks', 'Lock B twice'], y: 'With one fixed order, neither can hold what the other waits for.' },
        { bug: ['let m = Mutex::new(0);', 'let a = m.lock().unwrap();', 'let b = m.lock().unwrap();'], a: 2, y: 'a still holds the lock, so locking again in the same thread hangs or panics.' },
        { fill: 'let r = cfg.___().unwrap();', p: 'Get shared read access to an RwLock', a: 'read', w: ['write', 'lock', 'borrow'], y: 'read lets many readers in at once.' },
        { match: [['read()', 'many at once'], ['write()', 'one alone'], ['deadlock', 'waiting on each other for ever'], ['same lock order', 'prevents deadlock']] },
        { build: 'let g = cfg.read().unwrap();', p: 'Get read access to cfg, stored in g' }
      ] },
      { t: 'Send, Sync and atomics', s: [
        { k: 'Send and Sync', x: ['Send means a value may be moved to another thread. Sync means it may be shared between threads by reference. Rust works these out for your types, and checks them at every spawn.'] },
        { q: 'Why does moving an Rc into a thread fail to compile?', a: 'Rc is not Send', w: ['Rc is too big', 'Threads cannot take closures', 'Rc has no clone'], y: 'The error says the trait Send is not implemented for Rc.' },
        { k: 'Fearless concurrency', x: ['A data race is two threads touching the same memory at once, with at least one writing. In safe Rust it cannot compile. Rust programmers call this fearless concurrency.'] },
        { tf: 'Safe Rust code can contain a data race.', a: false, y: 'Send, Sync and the borrow rules rule them out when compiling.' },
        { q: 'Which is a data race?', a: 'Two threads writing the same number at once with no lock', w: ['Two threads reading the same Arc', 'One thread writing through a Mutex', 'Threads sending on a channel'], y: 'Unsynchronised writes to shared memory are a data race.' },
        { k: 'Atomics', x: ['For one shared number, an atomic type such as AtomicUsize is lighter than a Mutex. fetch_add adds and gives back the old value. This Ordering is not the cmp one; SeqCst is the safest choice.'], c: 'use std::sync::atomic::{AtomicUsize, Ordering};\nlet hits = AtomicUsize::new(0);\nstd::thread::scope(|s| {\n    for _ in 0..3 {\n        s.spawn(|| hits.fetch_add(1, Ordering::SeqCst));\n    }\n});\nprintln!("{}", hits.load(Ordering::SeqCst));', o: '3' },
        { out: 'use std::sync::atomic::{AtomicUsize, Ordering};\nlet hits = AtomicUsize::new(0);\nstd::thread::scope(|s| {\n    for _ in 0..4 {\n        s.spawn(|| hits.fetch_add(2, Ordering::SeqCst));\n    }\n});\nprintln!("{}", hits.load(Ordering::SeqCst));', a: '8', w: ['4', '2', 'It changes each run'], y: 'Four threads each add 2, safely, and the scope waits for them all.' },
        { out: 'use std::sync::atomic::{AtomicUsize, Ordering};\nlet a = AtomicUsize::new(5);\nlet old = a.fetch_add(1, Ordering::SeqCst);\nprintln!("{} {}", old, a.load(Ordering::SeqCst));', a: '5 6', w: ['6 6', '5 5', '6 5'], y: 'fetch_add gives back the value before adding.' },
        { fill: 'hits.___(1, Ordering::SeqCst);', p: 'Add 1 to the atomic counter', a: 'fetch_add', w: ['add', 'push', 'load'], y: 'fetch_add adds and gives back the old value.' },
        { match: [['Send', 'may move to another thread'], ['Sync', 'may be shared by reference'], ['data race', 'unsynchronised writes'], ['AtomicUsize', 'a lock-free shared number']] },
        { build: 'hits.fetch_add(1, Ordering::SeqCst);', p: 'Safely add 1 to hits' }
      ] }
    ] },
    { t: 'Message passing', d: 'Threads that talk through channels.', lessons: [
      { t: 'Channels', s: [
        { k: 'mpsc', x: ['A channel sends values from one thread to another. mpsc::channel gives a sender and a receiver. mpsc means multiple producer, single consumer: many senders, one receiver.'], c: 'use std::sync::mpsc;\nlet (tx, rx) = mpsc::channel();\nstd::thread::spawn(move || {\n    tx.send(String::from("hello")).unwrap();\n});\nprintln!("{}", rx.recv().unwrap());', o: 'hello' },
        { q: 'In let (tx, rx) = mpsc::channel();, which part receives?', a: 'rx', w: ['tx', 'Both', 'mpsc'], y: 'tx transmits, rx receives.' },
        { out: 'use std::sync::mpsc;\nlet (tx, rx) = mpsc::channel();\nstd::thread::spawn(move || tx.send(5).unwrap());\nprintln!("{}", rx.recv().unwrap() + 1);', a: '6', w: ['5', 'Ok(5)', '51'], y: 'recv waits for the 5, and 1 is added.' },
        { k: 'recv waits', x: ['recv waits until a value arrives. It gives Err once every sender has been dropped and nothing is left. try_recv does not wait: it gives Err straight away if nothing is there.'], c: 'use std::sync::mpsc;\nlet (tx, rx) = mpsc::channel();\ntx.send(1).unwrap();\ntx.send(2).unwrap();\nprintln!("{} {}", rx.recv().unwrap(), rx.recv().unwrap());', o: '1 2' },
        { out: 'use std::sync::mpsc;\nlet (tx, rx) = mpsc::channel();\ntx.send(1).unwrap();\ndrop(tx);\nprintln!("{:?} {}", rx.recv(), rx.recv().is_err());', a: 'Ok(1) true', w: ['Ok(1) false', '1 true', 'It waits for ever'], y: 'The 1 comes out, then every sender is gone, so recv gives Err.' },
        { tf: 'recv gives back straight away when the channel is empty.', a: false, y: 'recv waits. try_recv is the one that does not.' },
        { k: 'send moves the value', x: ['send moves the value into the channel. The sending thread cannot use it afterwards, so two threads never touch the same data.'] },
        { bug: ['let (tx, rx) = mpsc::channel();', 'let msg = String::from("hi");', 'tx.send(msg).unwrap();', 'println!("{}", msg);'], a: 3, y: 'msg was moved into the channel by send.' },
        { fill: 'let (tx, rx) = mpsc::___();', a: 'channel', w: ['spawn', 'new', 'pipe'], y: 'mpsc::channel makes a sender and receiver.' },
        { match: [['tx.send(v)', 'put a value in'], ['rx.recv()', 'wait for a value'], ['rx.try_recv()', 'check without waiting'], ['all senders dropped', 'recv gives Err']] },
        { build: 'tx.send(5).unwrap();', p: 'Send 5 down the channel, panicking if it fails' }
      ] },
      { t: 'Many senders', s: [
        { k: 'Cloning the sender', x: ['Clone tx to give each thread its own sender. All of them feed the one receiver. rx.iter() takes messages until every sender is gone, and for m in rx does the same.'], c: 'let (tx, rx) = std::sync::mpsc::channel();\nfor id in 0..3 {\n    let tx = tx.clone();\n    std::thread::spawn(move || tx.send(id * 10).unwrap());\n}\ndrop(tx);\nlet mut got: Vec<i32> = rx.iter().collect();\ngot.sort();\nprintln!("{:?}", got);', o: '[0, 10, 20]' },
        { q: 'Why is drop(tx) there?', a: 'So no sender is left once the threads finish, and the loop over rx can end', w: ['To stop the threads', 'To empty the channel', 'It is not needed'], y: 'While main still holds tx, rx keeps waiting for more.' },
        { out: 'let (tx, rx) = std::sync::mpsc::channel();\nfor n in 1..=4 {\n    let tx = tx.clone();\n    std::thread::spawn(move || tx.send(n).unwrap());\n}\ndrop(tx);\nlet total: i32 = rx.iter().sum();\nprintln!("{}", total);', a: '10', w: ['4', '1', 'It waits for ever'], y: 'The four numbers arrive in some order, but their sum is always 10.' },
        { k: 'Order', x: ['Messages from one sender arrive in the order they were sent. Only the mix between different senders is unpredictable, which is why the first example sorts.'], c: 'let (tx, rx) = std::sync::mpsc::channel();\nstd::thread::spawn(move || {\n    for n in 1..=3 { tx.send(n).unwrap(); }\n});\nlet got: Vec<i32> = rx.iter().collect();\nprintln!("{:?}", got);', o: '[1, 2, 3]' },
        { out: 'let (tx, rx) = std::sync::mpsc::channel();\nstd::thread::spawn(move || {\n    tx.send("a").unwrap();\n    tx.send("b").unwrap();\n});\nfor m in rx { print!("{}", m); }', a: 'ab', w: ['ba', 'a', 'It changes each run'], y: 'One sender, so the order is kept.' },
        { tf: 'Messages from different threads always arrive in the order the threads were started.', a: false, y: 'Threads run in an unpredictable order, so their messages mix.' },
        { q: 'Three threads each send one number. Why sort the received Vec before printing it?', a: 'The arrival order changes from run to run', w: ['recv gives them backwards', 'collect needs sorted input', 'Channels only accept sorted values'], y: 'Sorting gives the same output every run.' },
        { fill: 'let tx2 = tx.___();', p: 'Make a second sender for another thread', a: 'clone', w: ['copy', 'send', 'split'], y: 'Senders can be cloned; the receiver cannot.' },
        { match: [['tx.clone()', 'another sender'], ['drop(tx)', 'let the receiver finish'], ['for m in rx', 'take until senders are gone'], ['one sender', 'order kept']] },
        { build: 'for msg in rx { println!("{}", msg); }', p: 'Print every message that arrives on rx' }
      ] },
      { t: 'A pool of workers', s: [
        { k: 'Workers', x: ['A worker pool starts a fixed number of threads once, then hands them jobs through a channel. That avoids the cost of a new thread for every job.'] },
        { q: 'Why use a fixed pool of workers instead of one thread per job?', a: 'Starting a thread for every small job costs too much', w: ['Threads can only run one job', 'Channels need exactly four threads', 'It makes the jobs run in order'], y: 'Threads are reused, so the start-up cost is paid once.' },
        { k: 'Sharing one receiver', x: ['The receiver cannot be cloned, so the workers share it as Arc<Mutex<Receiver>>. Each worker locks it, takes one job, and lets go. When every sender is gone, recv fails and the worker stops.'], c: 'let (job_tx, job_rx) = mpsc::channel::<i32>();\nlet job_rx = Arc::new(Mutex::new(job_rx));\nfor _ in 0..4 {\n    let rx = Arc::clone(&job_rx);\n    thread::spawn(move || loop {\n        let Ok(job) = rx.lock().unwrap().recv() else { break };\n        println!("did job {}", job);\n    });\n}' },
        { q: 'In the worker, when does let Ok(job) = ... else { break } leave the loop?', a: 'When recv fails because every sender is gone', w: ['After the first job', 'When a job is 0', 'Never'], y: 'No senders means no more jobs, so the worker stops.' },
        { fill: 'let job_rx = Arc::new(___::new(job_rx));', p: 'Let the workers take turns using the receiver', a: 'Mutex', w: ['Rc', 'RefCell', 'Box'], y: 'A Mutex lets one worker at a time take a job.' },
        { k: 'Results come back', x: ['Workers often send results back on a second channel. The main thread collects them, then adds them up or sorts them, because they arrive in any order.'], c: 'let (tx, rx) = std::sync::mpsc::channel();\nfor n in [2, 3, 4] {\n    let tx = tx.clone();\n    std::thread::spawn(move || tx.send(n * n).unwrap());\n}\ndrop(tx);\nlet total: i32 = rx.iter().sum();\nprintln!("{}", total);', o: '29' },
        { out: 'let (tx, rx) = std::sync::mpsc::channel();\nfor n in [1, 5] {\n    let tx = tx.clone();\n    std::thread::spawn(move || tx.send(n * 10).unwrap());\n}\ndrop(tx);\nlet mut r: Vec<i32> = rx.iter().collect();\nr.sort();\nprintln!("{:?}", r);', a: '[10, 50]', w: ['[50, 10]', '[1, 5]', '[60]'], y: 'Sorting makes the order fixed whichever thread finished first.' },
        { tf: 'Results from a worker pool arrive in the order the jobs were sent.', a: false, y: 'Workers finish at different times, so results arrive in any order.' },
        { q: 'Why can the workers not each have their own clone of the receiver?', a: 'A Receiver cannot be cloned: there is a single consumer', w: ['Clones would be too slow', 'Workers cannot use channels', 'It would sort the jobs'], y: 'mpsc means single consumer, so the one receiver is shared behind a lock.' },
        { match: [['worker pool', 'a fixed set of threads'], ['Arc<Mutex<Receiver>>', 'workers share the job queue'], ['second channel', 'results back to main'], ['else { break }', 'stop when jobs end']] },
        { build: 'rx.iter().sum::<i32>()', p: 'Add up, as an i32, every number that arrives on rx' }
      ] },
      { t: 'rayon: easy data parallelism', s: [
        { k: 'rayon', x: ['rayon is the crate most Rust programs use to spread work over every core. Change iter to par_iter, and rayon splits the work between threads for you. par_iter_mut and into_par_iter match the others.'], c: 'use rayon::prelude::*;\nlet v: Vec<u64> = (1..=1_000_000).collect();\nlet total: u64 = v.par_iter().map(|x| x * 2).sum();\nprintln!("{}", total);' },
        { q: 'What do you change to make v.iter().map(f).sum() run on every core with rayon?', a: 'iter becomes par_iter', w: ['sum becomes par_sum', 'Add thread::spawn round it', 'Nothing; it is automatic'], y: 'par_iter is the parallel version of iter.' },
        { type: 'cargo add rayon', p: 'Type the command that adds the rayon crate' },
        { k: 'Same answer, less time', x: ['For sums, counts, maps and collects, par_iter gives the same answer as iter, because rayon puts the pieces back together correctly. Only side effects such as printing come out in a mixed order.'] },
        { tf: 'par_iter().map(f).collect() keeps the items in their original order.', a: true, y: 'rayon puts the results back in order for collect.' },
        { bug: ['use rayon::prelude::*;', 'let v = vec![1, 2, 3];', 'let d: Vec<i32> = v.par_iter().map(|x| x * 2);'], a: 2, y: 'map gives an iterator, not a Vec. Add .collect().' },
        { k: 'When it pays', x: ['Splitting and joining work costs a little. It pays for big data or heavy work per item. For a few hundred cheap items, plain iter is often faster.'] },
        { q: 'Which job is worth par_iter?', a: 'Resizing ten thousand photos', w: ['Adding five numbers', 'Printing a list in order', 'Reading one setting'], y: 'Lots of heavy, independent work is where rayon shines.' },
        { fill: 'let total: u64 = v.___().map(|x| x * 2).sum();', p: 'Spread the work over every core', a: 'par_iter', w: ['iter', 'into_iter', 'chunks'], y: 'par_iter comes from rayon::prelude.' },
        { match: [['par_iter', 'parallel iter'], ['par_iter_mut', 'parallel iter_mut'], ['into_par_iter', 'parallel into_iter'], ['use rayon::prelude::*;', 'brings them in']] },
        { build: 'use rayon::prelude::*;', p: 'Bring in everything rayon\'s prelude offers' }
      ] }
    ] },
    { t: 'Async Rust', d: 'Waiting for many things at once with async and await.', lessons: [
      { t: 'Why async', s: [
        { k: 'Waiting is the slow part', x: ['A web server spends most of its time waiting: for the network, the disk, a database. A thread per connection works, but ten thousand threads use a lot of memory.'] },
        { q: 'What does a busy web server spend most of its time doing?', a: 'Waiting for the network, disk and databases', w: ['Adding numbers', 'Sorting lists', 'Printing to the screen'], y: 'The processor is mostly idle, waiting for replies.' },
        { k: 'Async', x: ['Async code lets one thread juggle many waiting tasks. When a task must wait, it steps aside, and the thread runs another task that is ready.'] },
        { tf: 'With async, one thread can look after many tasks that are waiting.', a: true, y: 'Tasks step aside while they wait.' },
        { k: 'async fn and .await', x: ['async fn makes a function that gives back a future: a value that finishes its work later. .await waits for a future to finish, letting other tasks run in the meantime.'], c: 'async fn fetch_price(item: &str) -> u32 {\n    // pretend to wait for the network\n    item.len() as u32\n}\nasync fn total() -> u32 {\n    let a = fetch_price("tea").await;\n    let b = fetch_price("cake").await;\n    a + b\n}' },
        { q: 'What does calling fetch_price("tea") give back, before any .await?', a: 'A future', w: ['A u32', 'A thread', 'A Result'], y: 'An async fn gives back a future, which .await turns into its value.' },
        { tf: '.await blocks the whole thread until the future is done.', a: false, y: 'It lets the thread run other tasks while this one waits.' },
        { fill: 'let a = fetch_price("tea").___;', p: 'Wait for the price', a: 'await', w: ['wait()', 'join()', 'get()'], y: '.await waits for a future.' },
        { bug: ['async fn price() -> u32 { 42 }', 'fn main() {', '    let p: u32 = price();', '}'], a: 2, y: 'price() gives a future, not a u32. It must be awaited inside async code.' },
        { match: [['async fn', 'gives back a future'], ['future', 'work that finishes later'], ['.await', 'wait without blocking the thread'], ['task', 'a future being run']] },
        { build: 'let a = fetch_price("tea").await;', p: 'Wait for the price of tea and store it in a' }
      ] },
      { t: 'Futures are lazy', s: [
        { k: 'Nothing happens until awaited', x: ['Calling an async fn runs none of its body. It only builds the future. The work starts when the future is awaited. Rust warns: futures do nothing unless you .await or poll them.'], c: 'async fn greet() { println!("hello"); }\nasync fn run() {\n    let f = greet(); // nothing printed yet\n    println!("before");\n    f.await; // now hello is printed\n}' },
        { q: 'When run is awaited, what does it print?', c: 'async fn greet() { println!("hello"); }\nasync fn run() {\n    let f = greet();\n    println!("before");\n    f.await;\n}', a: 'before, then hello', w: ['hello, then before', 'Only before', 'Only hello'], y: 'greet\'s body only runs at f.await.' },
        { tf: 'Calling an async fn without .await runs its body.', a: false, y: 'It only builds a future, which does nothing on its own.' },
        { bug: ['async fn save() { println!("saved"); }', 'async fn run() {', '    save();', '    println!("done");', '}'], a: 2, y: 'save() builds a future that nothing awaits, so saved is never printed. Write save().await;.' },
        { k: 'Futures are state machines', x: ['The compiler turns an async fn into a state machine: a value that remembers where it stopped. Each .await is a point where it can pause, and later carry on from.'] },
        { q: 'What is each .await in an async fn?', a: 'A point where the task can pause and later resume', w: ['A new thread', 'A full stop of the program', 'A copy of the future'], y: 'The future remembers where it was and continues from there.' },
        { k: 'async blocks', x: ['async { ... } makes a future from a block of code, as a closure makes a function. async move takes ownership of what it uses, like a move closure.'], c: 'let name = String::from("Ada");\nlet fut = async move {\n    println!("hi {}", name);\n};\n// fut.await later prints hi Ada' },
        { fill: 'let fut = async ___ { println!("{}", name); };', p: 'Make the block own name', a: 'move', w: ['mut', 'await', 'fn'], y: 'async move takes ownership, like move ||.' },
        { tf: 'An async fn is turned by the compiler into a value that remembers where it paused.', a: true, y: 'That value is the future, a state machine.' },
        { match: [['calling an async fn', 'builds a future'], ['.await', 'runs it to the end'], ['async { }', 'a future from a block'], ['async move', 'owns what it uses']] },
        { build: 'let fut = async move { work().await };', p: 'Make fut an owning async block that awaits work()' }
      ] },
      { t: 'The tokio runtime', s: [
        { k: 'A runtime runs futures', x: ['The standard library defines futures but has no runtime to run them. tokio is the runtime most Rust programs use: it schedules tasks and gives async timers, files and network sockets.'], c: '[dependencies]\ntokio = { version = "1", features = ["full"] }' },
        { q: 'Why does an async program need tokio, or another runtime?', a: 'The standard library has no runtime to run futures', w: ['async fn only works in tokio files', 'tokio makes code compile faster', 'Futures cannot be written without it'], y: 'Something must poll the futures and wake them; std leaves that to a crate.' },
        { type: 'cargo add tokio --features full', p: 'Add tokio with all its features' },
        { k: '#[tokio::main]', x: ['#[tokio::main] turns async fn main into a normal main that starts the runtime and runs your async code.'], c: '#[tokio::main]\nasync fn main() {\n    let n = total().await;\n    println!("{}", n);\n}' },
        { fill: '#[tokio::___]\nasync fn main() {\n    run().await;\n}', a: 'main', w: ['async', 'runtime', 'start'], y: '#[tokio::main] starts the runtime for main.' },
        { k: 'Use async versions inside async code', x: ['Inside async code, use the async versions: tokio::time::sleep, not std::thread::sleep, and tokio::fs, not std::fs. A blocking call stops every task sharing that thread.'], c: 'use std::time::Duration;\ntokio::time::sleep(Duration::from_millis(100)).await;' },
        { q: 'Which call is a mistake inside an async fn run by tokio?', a: 'std::thread::sleep(Duration::from_secs(1))', w: ['tokio::time::sleep(d).await', 'fetch().await', 'println!("hi")'], y: 'std::thread::sleep blocks the thread, and every task on it.' },
        { bug: ['#[tokio::main]', 'async fn main() {', '    std::thread::sleep(Duration::from_secs(1));', '    println!("done");', '}'], a: 2, y: 'This blocks the runtime thread. Use tokio::time::sleep(...).await.' },
        { tf: 'A blocking call in async code only slows down its own task.', a: false, y: 'It holds up the whole thread, and so every task sharing it.' },
        { match: [['tokio', 'the common async runtime'], ['#[tokio::main]', 'starts the runtime'], ['tokio::time::sleep', 'waits without blocking'], ['std::thread::sleep', 'blocks the thread']] },
        { build: 'tokio::time::sleep(d).await;', p: 'Wait for the Duration d without blocking the thread' }
      ] },
      { t: 'Running tasks together', s: [
        { k: 'One after another', x: ['Two .await lines in a row run one after the other. If each waits one second, the pair takes about two seconds.'], c: 'let a = fetch_price("tea").await;  // 1 second\nlet b = fetch_price("cake").await; // 1 more second' },
        { q: 'Each fetch waits one second. About how long do the two lines above take?', a: 'About two seconds', w: ['About one second', 'No time at all', 'About four seconds'], y: 'The second only starts after the first is done.' },
        { k: 'join!', x: ['tokio::join! awaits several futures at the same time and gives back all their results. Two one-second waits now take about one second.'], c: 'let (a, b) = tokio::join!(fetch_price("tea"), fetch_price("cake"));' },
        { q: 'With tokio::join! on the same two fetches, about how long does it take?', a: 'About one second', w: ['About two seconds', 'No time at all', 'It depends on the cores only'], y: 'Both waits happen at the same time.' },
        { k: 'spawn', x: ['tokio::spawn starts a task that runs on its own, like a light thread. Like thread::spawn, it usually needs async move. Awaiting its handle gives a Result with the task\'s value.'], c: 'let h = tokio::spawn(async move { 6 * 7 });\nlet answer = h.await.unwrap();' },
        { fill: 'let h = tokio::___(async move { 6 * 7 });', a: 'spawn', w: ['join!', 'run', 'main'], y: 'tokio::spawn starts a task.' },
        { bug: ['let h = tokio::spawn(async move { 6 * 7 });', 'let answer: i32 = h.await;'], a: 1, y: 'Awaiting a JoinHandle gives a Result. Add .unwrap().' },
        { k: 'Tasks are cheap', x: ['A tokio task uses far less memory than a thread, so a server can run one task per connection, even a hundred thousand of them.'] },
        { tf: 'A server can run many more tokio tasks than threads.', a: true, y: 'Tasks are small state machines, not whole threads.' },
        { q: 'A task needs a String from outside. How is it usually started?', a: 'tokio::spawn(async move { ... })', w: ['tokio::spawn(async { ... }) with a borrow', 'thread::spawn(|| ...)', 'tokio::join!(name)'], y: 'Like a thread, a spawned task may outlive the code around it, so it takes ownership with async move.' },
        { match: [['a.await; b.await;', 'one after another'], ['tokio::join!', 'several at the same time'], ['tokio::spawn', 'a task that runs on its own'], ['h.await', 'the task\'s Result']] },
        { build: 'tokio::join!(one(), two())', p: 'Await one() and two() at the same time' }
      ] }
    ] },
    { t: 'Performance', d: 'Measure first, then make it faster.', lessons: [
      { t: 'Measure first', s: [
        { k: 'Guessing is usually wrong', x: ['Programs often spend their time somewhere you would not expect. Measure before changing code for speed, and measure again after, to see whether it helped.'] },
        { q: 'A program feels slow. What is the first step?', a: 'Measure where the time goes', w: ['Rewrite the biggest function', 'Add threads everywhere', 'Remove every clone'], y: 'Without measuring, you may speed up a part that hardly matters.' },
        { k: 'Instant', x: ['Instant::now() marks a moment. elapsed gives a Duration: the time since then. {:?} prints it with units such as ms. 1_000_000 is a million; the underscores only help you read it.'], c: 'use std::time::Instant;\nlet start = Instant::now();\nlet total: u64 = (1..=1_000_000).sum();\nprintln!("{} in {:?}", total, start.elapsed());\n// 500000500000 in 1.2ms (differs each run)' },
        { out: 'println!("{}", 1_000 + 1);', a: '1001', w: ['1_001', '1000 1', '2'], y: 'The underscore is only for reading; the number is a thousand.' },
        { tf: 'The time printed by elapsed is the same on every run.', a: false, y: 'Timings change with the machine and what else is running.' },
        { bug: ['let start = Instant::now();', 'let total: u64 = (1..=1000).sum();', 'println!("{:?}", start.elapsed);'], a: 2, y: 'elapsed is a method, so it needs brackets: start.elapsed().' },
        { k: 'Time release builds', x: ['A debug build can be ten or more times slower than a release build. Timing a debug build misleads you, so always measure with --release.'] },
        { q: 'Why time cargo run --release rather than cargo run?', a: 'Debug builds are much slower and give misleading numbers', w: ['Release builds print the time', 'Debug builds cannot use Instant', 'It makes no difference'], y: 'Users run release builds, so measure those.' },
        { type: 'cargo run --release', p: 'Run the program as a fast release build' },
        { fill: 'let start = Instant::___();', p: 'Mark the current moment', a: 'now', w: ['start', 'new', 'elapsed'], y: 'Instant::now() is the moment it is called.' },
        { match: [['Instant::now()', 'mark a moment'], ['elapsed()', 'time since then'], ['--release', 'the build to measure'], ['measure again', 'check the change helped']] },
        { build: 'let start = Instant::now();', p: 'Store the current moment in start' }
      ] },
      { t: 'Benchmarks and profilers', s: [
        { k: 'Benchmarks', x: ['A benchmark runs a piece of code many times and reports a steady timing. The criterion crate is the usual choice, and cargo bench runs the benchmarks in the benches folder.', 'Each criterion file in benches also needs a [[bench]] entry in Cargo.toml with harness = false, so criterion replaces the built-in runner.'], c: 'use criterion::{criterion_group, criterion_main, Criterion};\nuse std::hint::black_box;\nfn bench(c: &mut Criterion) {\n    c.bench_function("sum 1000", |b| b.iter(|| (1..=black_box(1000u64)).sum::<u64>()));\n}\ncriterion_group!(benches, bench);\ncriterion_main!(benches);' },
        { type: 'cargo bench', p: 'Type the command that runs the benchmarks' },
        { q: 'Why run code many times in a benchmark?', a: 'One run is too short and noisy to time well', w: ['To warm the computer up', 'Rust needs it to compile', 'To use more cores'], y: 'Many runs give a steady, trustworthy number.' },
        { k: 'black_box', x: ['If a result is never used, the optimiser may skip the work, and the benchmark measures nothing. std::hint::black_box hides a value from the optimiser. It gives the value back unchanged.'], c: 'let x = std::hint::black_box(5) + 1;\nprintln!("{}", x);', o: '6' },
        { out: 'let n = std::hint::black_box(10) * 3;\nprintln!("{}", n);', a: '30', w: ['10', '13', 'black_box(30)'], y: 'black_box gives 10 back unchanged.' },
        { q: 'What problem does black_box solve?', a: 'The compiler skipping work whose result is unused', w: ['Slow compiling', 'Noisy timings', 'Missing crates'], y: 'It stops the optimiser removing the very work being timed.' },
        { k: 'Reading the result', x: ['criterion prints a range of times with its best guess in the middle. After a change, it says if things improved or regressed. Tiny changes are often just noise.'], c: 'sum 1000   time:   [412.3 ns 413.9 ns 415.6 ns]\n           change: [-2.1% -1.4% -0.6%]\n           Performance has improved.' },
        { k: 'Profilers', x: ['A profiler watches a whole program and shows where the time goes. cargo flamegraph draws a flame graph, where the widest boxes are the functions using the most time.'] },
        { q: 'In a flame graph, where should you look first?', a: 'The widest boxes', w: ['The tallest stack', 'The leftmost box', 'The brightest colour'], y: 'Width is time spent.' },
        { tf: 'A 0.5% change in a benchmark is always a real improvement.', a: false, y: 'Changes that small are often noise.' },
        { match: [['criterion', 'benchmarks'], ['black_box', 'stops work being optimised away'], ['cargo flamegraph', 'where a whole program spends time'], ['benches/', 'where benchmarks live']] },
        { build: 'let x = std::hint::black_box(5);', p: 'Hide 5 from the optimiser and store it in x' }
      ] },
      { t: 'Fewer allocations', s: [
        { k: 'Allocations cost time', x: ['Every new String, Vec or Box asks for heap memory, which takes time. In loops that run millions of times, fewer allocations often means faster code.'] },
        { q: 'Which line allocates heap memory?', a: 'let s = String::from("hi");', w: ['let n = 5;', 'let b = true;', 'let r = &n;'], y: 'A String keeps its text on the heap.' },
        { k: 'with_capacity', x: ['A Vec grows by moving to bigger memory as it fills. Vec::with_capacity(n) reserves room for n values up front, so pushing n values never moves it. capacity says how much room there is.'], c: 'let mut v = Vec::with_capacity(100);\nfor i in 0..100 { v.push(i); }\nprintln!("{} {}", v.len(), v.capacity() >= 100);', o: '100 true' },
        { out: 'let v: Vec<i32> = Vec::with_capacity(10);\nprintln!("{} {}", v.len(), v.capacity() >= 10);', a: '0 true', w: ['10 true', '0 false', '10 false'], y: 'with_capacity reserves room but adds no values.' },
        { bug: ['let v: Vec<i32> = Vec::with_capacity(3);', 'println!("{}", v[0]);'], a: 1, y: 'Capacity is room, not values. v is empty, so v[0] panics.' },
        { k: 'Reuse buffers', x: ['Instead of making a new String every loop turn, keep one and clear it. clear empties the String but keeps its memory for the next turn.'], c: 'let mut line = String::new();\nfor n in 1..=3 {\n    line.clear();\n    line.push_str("item ");\n    line.push_str(&n.to_string());\n    println!("{}", line);\n}', o: 'item 1\nitem 2\nitem 3' },
        { out: 'let mut buf = String::from("old");\nbuf.clear();\nbuf.push_str("new");\nprintln!("{} {}", buf, buf.len());', a: 'new 3', w: ['oldnew 6', 'new 6', 'old 3'], y: 'clear removed old before new was added.' },
        { tf: 'clear frees the memory of a String.', a: false, y: 'clear keeps the memory so it can be reused.' },
        { fill: 'let mut v = Vec::___(1000);', p: 'Reserve room for 1000 values up front', a: 'with_capacity', w: ['new', 'reserve_len', 'sized'], y: 'with_capacity reserves the room.' },
        { match: [['with_capacity(n)', 'room up front'], ['capacity()', 'how much room'], ['len()', 'how many values'], ['clear()', 'empty, keep the memory']] },
        { build: 'let mut v = Vec::with_capacity(100);', p: 'Make a Vec v with room for 100 values' }
      ] },
      { t: 'Borrowing instead of copying', s: [
        { k: 'Borrow, do not clone', x: ['clone makes a full copy, allocation included. If a function only reads data, take a reference: &str instead of String, &[T] instead of Vec<T>.'], c: 'fn count_long(words: &[String]) -> usize {\n    words.iter().filter(|w| w.len() > 3).count()\n}\nlet w = vec![String::from("tree"), String::from("sky")];\nprintln!("{} {}", count_long(&w), w.len());', o: '1 2' },
        { out: 'fn count_long(words: &[String]) -> usize {\n    words.iter().filter(|w| w.len() > 3).count()\n}\nlet w = vec![String::from("apple"), String::from("plum"), String::from("fig")];\nprintln!("{}", count_long(&w));', a: '2', w: ['1', '3', '0'], y: 'apple and plum have more than 3 letters.' },
        { q: 'A function only reads a list of names. What should it take?', a: '&[String]', w: ['Vec<String>', 'a clone of the Vec', 'Box<Vec<String>>'], y: 'Borrowing avoids any copy, and the caller keeps the list.' },
        { k: 'Iterators avoid temporary Vecs', x: ['Chaining adapters avoids building a Vec at each step. Collect once at the end, or not at all when sum or count will do.'], c: 'let v = vec![1, 2, 3, 4];\nlet n: i32 = v.iter().filter(|x| **x % 2 == 0).map(|x| x * 10).sum();\nprintln!("{}", n);', o: '60' },
        { out: 'let v = vec![5, 6, 7];\nlet n = v.iter().filter(|x| **x > 5).count();\nprintln!("{}", n);', a: '2', w: ['1', '3', '[6, 7]'], y: '6 and 7 pass, and count needs no Vec at all.' },
        { k: 'Moving is cheap', x: ['Moving a String or Vec copies only a small pointer, length and capacity, not the data. Give away values you no longer need instead of cloning them.'] },
        { tf: 'Moving a Vec of a million items copies the million items.', a: false, y: 'Only the small pointer, length and capacity are copied.' },
        { out: 'let a = vec![1, 2, 3];\nlet b = a;\nprintln!("{}", b.len());', a: '3', w: ['0', '6', 'It does not compile'], y: 'The Vec moved to b, which owns the same three values.' },
        { fill: 'fn shout(s: ___) -> String {\n    s.to_uppercase()\n}', p: 'Borrow the text instead of taking ownership', a: '&str', w: ['String', 'str', 'Vec<char>'], y: '&str borrows text, and &String converts to it too.' },
        { match: [['clone()', 'a full copy'], ['&[T] parameter', 'borrow a list'], ['move', 'copies only a pointer'], ['sum() or count()', 'no Vec needed']] },
        { build: 'fn count_long(words: &[String]) -> usize {', p: 'Start a function count_long that borrows a slice of Strings and gives a usize' }
      ] }
    ] }
  ]
});

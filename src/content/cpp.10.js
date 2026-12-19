'use strict';
K.section('cpp', {
  t: 'Concurrency and performance', d: 'Threads, shared state, coordinating work, measuring speed and using memory well.',
  units: [
    { t: 'Threads', d: 'Running work at the same time with std::thread and std::jthread.', lessons: [
      { t: 'A second thread', s: [
        { k: 'Doing two things at once', x: ['A thread is a separate line of work inside one program. Several threads can run at the same time, on different cores of the processor.', 'std::thread, from <thread>, starts one.'] },
        { q: 'What is a thread?', a: 'A separate line of work inside one program', w: ['A second copy of the program', 'A kind of loop', 'A file the program reads'], y: 'Threads share the program\'s memory but run side by side.' },
        { k: 'std::thread and join', x: ['std::thread t(f); starts running f on a new thread at once. t.join() waits for it to finish.', 'Here main waits before printing, so the order is fixed.'], c: 'void hello() { std::cout << "hello from a thread\\n"; }\n// in main\nstd::thread t(hello);\nt.join();\nstd::cout << "done";', o: 'hello from a thread\ndone' },
        { out: 'void work() { std::cout << "A"; }\n// in main\nstd::thread t(work);\nt.join();\nstd::cout << "B";', a: 'AB', w: ['BA', 'A', 'B'], y: 'join waits for work to print A before main prints B.' },
        { q: 'What does t.join() do?', a: 'Waits until the thread t has finished', w: ['Starts the thread t', 'Stops the thread t at once', 'Joins two threads into one'], y: 'join blocks the caller until the thread\'s function returns.' },
        { fill: 'std::thread t(hello);\nt.___();', p: 'Wait for the thread to finish', a: 'join', w: ['wait', 'stop', 'end'], y: 'join waits for the thread.' },
        { k: 'Order is not fixed', x: ['When two threads run at the same time, which prints first can change from run to run. Never rely on the order unless one thread waits for the other.', 'A std::thread must be joined before it is destroyed. If not, the program calls std::terminate and stops.'] },
        { q: 'Thread t prints A while main prints B, and t is joined only at the end. What appears?', a: 'AB or BA, and it can change between runs', w: ['Always AB', 'Always BA', 'Only A'], y: 'Nothing makes one wait for the other, so either may go first.' },
        { tf: 'A std::thread that is never joined is cleaned up safely when it goes away.', a: false, y: 'Destroying a thread that was not joined calls std::terminate.' },
        { out: 'void one() { std::cout << 1; }\nvoid two() { std::cout << 2; }\n// in main\nstd::thread a(one);\na.join();\nstd::thread b(two);\nb.join();\nstd::cout << 3;', a: '123', w: ['321', '312', '12'], y: 'Each thread is joined before the next starts, so the order is fixed.' },
        { match: [['std::thread t(f)', 'starts f on a new thread'], ['t.join()', 'waits for it to finish'], ['std::terminate', 'what happens without join'], ['<thread>', 'the header']] },
        { build: 'std::thread t(hello);', p: 'Start the function hello on a new thread t' }
      ] },
      { t: 'Passing arguments', s: [
        { k: 'Arguments for the thread', x: ['Values after the function are passed to it on the new thread. They are copied into the thread first.'], c: 'void greet(std::string name, int times) {\n  for (int i = 0; i < times; i++) { std::cout << "hi " << name << "\\n"; }\n}\n// in main\nstd::thread t(greet, "Ada", 2);\nt.join();', o: 'hi Ada\nhi Ada' },
        { out: 'void square(int x) { std::cout << x * x; }\n// in main\nstd::thread t(square, 7);\nt.join();', a: '49', w: ['7', '14', 'Nothing'], y: '7 is passed to square on the new thread.' },
        { tf: 'Arguments passed to std::thread are copied into the new thread.', a: true, y: 'The thread gets its own copies, so it does not depend on the caller\'s variables.' },
        { k: 'A lambda as the job', x: ['Often the job is a lambda written in place. Captures work as usual.'], c: 'int n = 5;\nstd::thread t([n]() { std::cout << n * 2; });\nt.join();', o: '10' },
        { out: 'std::string who = "Mia";\nstd::thread t([who]() { std::cout << "hi " << who; });\nt.join();\nstd::cout << "!";', a: 'hi Mia!', w: ['!hi Mia', 'hi Mia', 'hi who!'], y: 'join waits for the greeting, then main adds the !.' },
        { k: 'std::ref for references', x: ['Because arguments are copied, a reference parameter cannot bind to them, and the compiler refuses. Wrap the variable in std::ref to pass a real reference.', 'Join before reading the result, so the thread has finished writing.'], c: 'void fill(std::vector<int>& v) { v.push_back(42); }\n// in main\nstd::vector<int> data;\nstd::thread t(fill, std::ref(data));\nt.join();\nstd::cout << data.size();', o: '1' },
        { out: 'void add_one(int& x) { x++; }\n// in main\nint n = 9;\nstd::thread t(add_one, std::ref(n));\nt.join();\nstd::cout << n;', a: '10', w: ['9', '1', 'Nothing, it does not compile'], y: 'std::ref passes the real n, so add_one changes it.' },
        { bug: ['void add_one(int& x) { x++; }', 'int n = 9;', 'std::thread t(add_one, n);', 't.join();'], a: 2, y: 'n would be copied, and a reference cannot bind to the copy. Write std::ref(n).' },
        { fill: 'std::thread t(fill, std::___(data));', p: 'Pass data by reference to the thread', a: 'ref', w: ['move', 'copy', 'ptr'], y: 'std::ref wraps a variable so it is passed as a reference.' },
        { q: 'Why join before reading data in the card?', a: 'The thread might still be writing to it', w: ['join copies data back', 'data is empty until joined by law', 'join makes the program faster'], y: 'Reading while another thread writes is a bug.' },
        { build: 'std::thread t(greet, "Ada", 2);', p: 'Start greet on a thread t with Ada and 2' }
      ] },
      { t: 'std::jthread', s: [
        { k: 'Joining by itself', x: ['C++20 added std::jthread. Its destructor joins for you, which is RAII again. You cannot forget, even if an exception is thrown.'], c: '{\n  std::jthread t([]() { std::cout << "work "; });\n} // t joins here\nstd::cout << "after";', o: 'work after' },
        { out: '{\n  std::jthread t([]() { std::cout << "X"; });\n}\nstd::cout << "Y";', a: 'XY', w: ['YX', 'X', 'Y'], y: 't joins at the end of the block, before Y is printed.' },
        { q: 'What does std::jthread do when it is destroyed?', a: 'Joins the thread', w: ['Calls std::terminate', 'Stops the thread halfway', 'Nothing at all'], y: 'Its destructor waits for the thread, so you need no join.' },
        { k: 'Many threads', x: ['A vector of jthreads starts many workers. When the vector is destroyed, every one is joined.', 'Each worker here writes only to its own slot, so they never touch the same value.'], c: 'std::vector<int> results(4);\n{\n  std::vector<std::jthread> workers;\n  for (int i = 0; i < 4; i++) {\n    workers.emplace_back([&results, i]() { results[i] = i * i; });\n  }\n}\nfor (int r : results) { std::cout << r; }', o: '0149' },
        { out: 'std::vector<int> r(3);\n{\n  std::vector<std::jthread> ws;\n  for (int i = 0; i < 3; i++) {\n    ws.emplace_back([&r, i]() { r[i] = i + 10; });\n  }\n}\nstd::cout << r[0] + r[2];', a: '22', w: ['21', '30', '12'], y: 'r holds 10, 11 and 12 once all are joined, and 10 + 12 is 22.' },
        { q: 'Why is i captured by value in the card?', a: 'The loop changes i, so each thread needs its own copy', w: ['References cannot be captured', 'i is a constant', 'It makes the threads start in order'], y: 'A reference to i would see it change, or see it after the loop ends.' },
        { k: 'How many threads?', x: ['std::thread::hardware_concurrency() says how many threads the machine can truly run at once, often the number of cores.', 'More threads than that only take turns, so they do not make number crunching faster.'] },
        { q: 'A machine runs 8 threads at once. Will 100 threads crunching numbers be faster than 8?', a: 'No, they would only take turns', w: ['Yes, about 12 times faster', 'Yes, twice as fast', 'It cannot start more than 8'], y: 'Extra threads share the same cores and add switching costs.' },
        { tf: 'hardware_concurrency() gives the same number on every computer.', a: false, y: 'It depends on the machine\'s processor.' },
        { match: [['std::thread', 'must be joined by hand'], ['std::jthread', 'joins itself'], ['hardware_concurrency()', 'threads that can truly run at once'], ['emplace_back(lambda)', 'starts a worker in a vector']] },
        { build: 'std::jthread t(work);', p: 'Start work on a jthread t' }
      ] },
      { t: 'Splitting work', s: [
        { k: 'Divide the data', x: ['To use several cores, split the data into parts, give each thread one part, then combine the results.', 'Each thread writes to its own variable, so no two threads touch the same value.'], c: 'std::vector<int> v = {1, 2, 3, 4, 5, 6};\nint a = 0;\nint b = 0;\n{\n  std::jthread t1([&]() { a = std::accumulate(v.begin(), v.begin() + 3, 0); });\n  std::jthread t2([&]() { b = std::accumulate(v.begin() + 3, v.end(), 0); });\n}\nstd::cout << a << " " << b << " " << a + b;', o: '6 15 21' },
        { out: 'std::vector<int> v = {10, 20, 30, 40};\nint a = 0;\nint b = 0;\n{\n  std::jthread t1([&]() { a = std::accumulate(v.begin(), v.begin() + 2, 0); });\n  std::jthread t2([&]() { b = std::accumulate(v.begin() + 2, v.end(), 0); });\n}\nstd::cout << a << " " << a + b;', a: '30 100', w: ['100 30', '30 70', '70 100'], y: 'The first half adds to 30, and both halves together make 100.' },
        { q: 'Why does each thread write to its own variable?', a: 'So no two threads change the same value', w: ['Threads cannot share variables', 'It saves memory', 'accumulate needs it'], y: 'Separate results need no locking at all.' },
        { k: 'Join, then combine', x: ['Read a and b only after both threads are joined. Reading while a thread may still be writing is a bug, even if it seems to work.'] },
        { bug: ['int a = 0;', 'std::thread t([&a]() { a = 5; });', 'std::cout << a;', 't.join();'], a: 2, y: 'a is read while the thread may still be writing it. Join first, then read.' },
        { tf: 'Reading a result before joining is fine if the program happens to print the right answer.', a: false, y: 'It only worked by luck, and may fail on another run.' },
        { k: 'Is it worth it?', x: ['Starting a thread costs time, so for a small job one thread is faster. Split only big jobs, and measure, as unit 4 shows.', 'Many standard algorithms can split work for you: std::execution::par, from <execution>, asks for a parallel run.'], c: 'std::vector<int> v = {3, 1, 2};\nstd::sort(std::execution::par, v.begin(), v.end());\nfor (int x : v) { std::cout << x; }', o: '123' },
        { out: 'std::vector<int> v = {9, 4, 7};\nstd::sort(std::execution::par, v.begin(), v.end());\nstd::cout << v[0] << v[2];', a: '49', w: ['97', '94', '47'], y: 'The result is sorted as usual: 4, 7, 9.' },
        { fill: 'std::sort(std::execution::___, v.begin(), v.end());', p: 'Ask for the sort to run in parallel', a: 'par', w: ['async', 'thread', 'fast'], y: 'std::execution::par is the parallel policy.' },
        { match: [['split the data', 'one part per thread'], ['own result variable', 'no shared writes'], ['join, then read', 'results are complete'], ['std::execution::par', 'the library splits the work']] },
        { build: 'std::jthread t1(sum_first_half);', p: 'Start sum_first_half on a jthread t1' }
      ] }
    ] },
    { t: 'Shared state', d: 'Data races and the tools that prevent them: mutexes, locks and atomics.', lessons: [
      { t: 'Data races', s: [
        { k: 'Two threads, one variable', x: ['When two threads change the same variable with nothing to coordinate them, that is a data race.', 'count++ is really three steps: read, add, write. Two threads can both read 5 and both write 6, losing one update.'], c: 'int count = 0;\nauto work = [&count]() {\n  for (int i = 0; i < 100000; i++) { count++; }\n};\n{\n  std::jthread a(work);\n  std::jthread b(work);\n}\nstd::cout << count; // often less than 200000' },
        { q: 'What can the card\'s program print?', a: 'A number that can change between runs, often below 200000', w: ['Always 200000', 'Always 100000', 'Always 0'], y: 'Updates are lost when the two threads\' steps interleave.' },
        { q: 'Why can count++ lose updates?', a: 'Its read, add and write are separate steps that can interleave', w: ['++ only works on one thread', 'count is too small for 200000', 'jthread skips some loops'], y: 'Both threads can read the same old value before either writes.' },
        { k: 'Undefined behaviour', x: ['A data race is undefined behaviour: the C++ rules say nothing about what happens. It may seem to work in testing, then fail on another machine or with optimisation on.', 'ThreadSanitizer, turned on with -fsanitize=thread, reports races while you test.'] },
        { tf: 'If a racy program gives the right answer in a test, it is correct.', a: false, y: 'A race is undefined behaviour, whatever one run shows.' },
        { fill: 'g++ -g -fsanitize=___ main.cpp -o app', p: 'Build with the sanitizer that finds data races', a: 'thread', w: ['address', 'race', 'undefined'], y: '-fsanitize=thread turns on ThreadSanitizer.' },
        { k: 'What is safe', x: ['Many threads may read the same data at once, if nobody writes it. A race needs at least one writer.', 'Data that only one thread touches is always safe.'] },
        { match: [['two threads reading', 'safe'], ['one reads, one writes', 'a race: one writer is enough'], ['two threads writing', 'a race with two writers'], ['each thread its own variable', 'safe as well']] },
        { q: 'Which tool reports data races while you test?', a: 'ThreadSanitizer', w: ['AddressSanitizer', 'clang-format', 'CMake'], y: 'ThreadSanitizer, from -fsanitize=thread, watches for races.' },
        { q: 'Which of these is a data race?', a: 'One thread pushes to a vector while another reads its size', w: ['Two threads read the same const vector', 'Each thread fills its own vector', 'One thread writes, joins, then main reads'], y: 'push_back writes while size() reads, with nothing coordinating them.' },
        { build: 'g++ -fsanitize=thread main.cpp -o app', p: 'Build main.cpp into app with ThreadSanitizer' }
      ] },
      { t: 'Mutexes and locks', s: [
        { k: 'std::mutex', x: ['A mutex, from <mutex>, lets only one thread at a time into a piece of code. lock() waits until the mutex is free, then takes it. unlock() lets the next thread in.'] },
        { q: 'What does m.lock() do if another thread holds m?', a: 'Waits until it is free', w: ['Takes it from the other thread', 'Throws an exception', 'Skips the locked code'], y: 'Only one thread may hold a mutex. The others wait their turn.' },
        { k: 'std::lock_guard', x: ['Calling unlock by hand is easy to forget, especially when an exception is thrown. std::lock_guard locks in its constructor and unlocks in its destructor: RAII again.'], c: 'int count = 0;\nstd::mutex m;\nauto work = [&]() {\n  for (int i = 0; i < 100000; i++) { std::lock_guard<std::mutex> lock(m); count++; }\n};\n{ std::jthread a(work); std::jthread b(work); }\nstd::cout << count;', o: '200000' },
        { out: 'int count = 0;\nstd::mutex m;\nauto work = [&]() {\n  for (int i = 0; i < 1000; i++) { std::lock_guard<std::mutex> lock(m); count++; }\n};\n{ std::jthread a(work); std::jthread b(work); std::jthread c(work); }\nstd::cout << count;', a: '3000', w: ['1000', 'It changes from run to run', '2000'], y: 'The mutex makes each count++ safe, so no update is lost.' },
        { q: 'When does lock_guard unlock the mutex?', a: 'When it is destroyed at the end of its block', w: ['After one line', 'When the program ends', 'Never, you must call unlock'], y: 'Its destructor unlocks, however the block ends.' },
        { bug: ['std::mutex m;', 'void add(int x) {', '  m.lock();', '  if (x < 0) { return; }', '  total += x;', '  m.unlock();', '}'], a: 3, y: 'Returning here leaves m locked for ever. Use std::lock_guard so it always unlocks.' },
        { k: 'std::scoped_lock', x: ['std::scoped_lock, from C++17, does the same job with less writing, and can lock several mutexes at once.', 'Keep the locked part short: other threads wait while you hold it.'], c: 'std::scoped_lock lock(m);' },
        { fill: 'std::___ lock(m);', p: 'Lock m until the end of the block, the C++17 way', a: 'scoped_lock', w: ['mutex', 'lock', 'unique_ptr'], y: 'std::scoped_lock locks now and unlocks at the end of the block.' },
        { tf: 'Holding a lock while doing slow work, like reading a file, makes other threads wait.', a: true, y: 'Lock only around the shared data, not the slow work.' },
        { match: [['std::mutex', 'one thread at a time'], ['std::lock_guard', 'locks and unlocks by RAII'], ['std::scoped_lock', 'can lock several at once'], ['m.unlock()', 'easy to forget by hand']] },
        { build: 'std::lock_guard<std::mutex> lock(m);', p: 'Lock the mutex m until the end of the block with a lock_guard' }
      ] },
      { t: 'std::atomic', s: [
        { k: 'Atomic variables', x: ['std::atomic<int>, from <atomic>, makes each operation on it happen as one step that cannot be split. ++ on it is safe from many threads, with no mutex.'], c: 'std::atomic<int> count = 0;\nauto work = [&count]() {\n  for (int i = 0; i < 100000; i++) { count++; }\n};\n{ std::jthread a(work); std::jthread b(work); }\nstd::cout << count;', o: '200000' },
        { out: 'std::atomic<int> hits = 0;\n{\n  std::jthread a([&hits]() { hits += 5; });\n  std::jthread b([&hits]() { hits += 7; });\n}\nstd::cout << hits;', a: '12', w: ['5', '7', 'It changes from run to run'], y: 'Both additions are atomic, so both always count.' },
        { fill: 'std::___<int> count = 0;', p: 'Make a counter that is safe to change from many threads', a: 'atomic', w: ['mutex', 'thread', 'shared_ptr'], y: 'std::atomic makes each operation one step.' },
        { k: 'load, store and fetch_add', x: ['.load() reads the value and .store(x) writes it. .fetch_add(n) adds n and gives back the value from before.'], c: 'std::atomic<int> n = 10;\nint before = n.fetch_add(5);\nstd::cout << before << " " << n.load();', o: '10 15' },
        { out: 'std::atomic<int> n = 3;\nn.store(8);\nint old = n.fetch_add(2);\nstd::cout << old + n.load();', a: '18', w: ['13', '20', '10'], y: 'old is 8, then n becomes 10, and 8 + 10 is 18.' },
        { out: 'std::atomic<int> n = 1;\nn++;\nn += 10;\nstd::cout << n.load();', a: '12', w: ['11', '2', '1'], y: '1, then 2, then 12. Atomics support ++ and += like an int.' },
        { match: [['load()', 'reads the value'], ['store(x)', 'writes x'], ['fetch_add(n)', 'adds n, gives back the old value'], ['++ on an atomic', 'a safe one-step add']] },
        { k: 'Atomic or mutex?', x: ['An atomic suits a single counter or flag. When several values must change together, such as moving money between two accounts, use a mutex.', 'Two atomics changed one after the other can be seen half done.'] },
        { q: 'Two balances must always change together. What should guard them?', a: 'A mutex', w: ['An atomic for each balance', 'Nothing, ints are safe', 'A jthread'], y: 'A mutex makes the whole change happen as one, for both values.' },
        { tf: 'std::atomic<bool> is a good choice for a stop flag read by many threads.', a: true, y: 'One flag on its own is exactly what atomics are for.' },
        { build: 'int before = n.fetch_add(5);', p: 'Add 5 to the atomic n and keep the old value in before' }
      ] },
      { t: 'Deadlock', s: [
        { k: 'Waiting for ever', x: ['Thread one locks a, then waits for b. Thread two locks b, then waits for a. Each waits for the other, for ever.', 'This is a deadlock: the program freezes with no error.'], c: '// a and b are two std::mutex\nvoid one() {\n  std::lock_guard<std::mutex> x(a);\n  std::lock_guard<std::mutex> y(b);\n}\nvoid two() {\n  std::lock_guard<std::mutex> x(b);\n  std::lock_guard<std::mutex> y(a);\n}' },
        { q: 'What does a deadlocked program do?', a: 'Freezes, with the threads waiting for each other', w: ['Crashes with a clear message', 'Runs twice as slowly', 'Skips the locked code'], y: 'Nothing fails, so nothing reports an error. It just stops moving.' },
        { tf: 'A deadlock always produces an error message.', a: false, y: 'The threads simply wait for ever, silently.' },
        { k: 'Fix one: the same order', x: ['If every thread locks a before b, the circle cannot form. Agree one order for all mutexes and keep to it.', 'Also avoid calling unknown code, such as a callback, while holding a lock.'] },
        { q: 'Which change fixes the card\'s deadlock?', a: 'Make two() lock a before b', w: ['Make one() lock b twice', 'Remove the lock_guard from one()', 'Add a third mutex'], y: 'With one order everywhere, no thread can hold b while waiting for a.' },
        { tf: 'Calling unknown code, such as a callback, while holding a lock can lead to deadlock.', a: true, y: 'That code may try to take a lock you already hold, or one held by a waiting thread.' },
        { k: 'Fix two: lock both at once', x: ['std::scoped_lock lock(a, b); locks several mutexes together, in a way that avoids deadlock whatever order other code uses.'], c: 'std::mutex a, b;\nint x = 0;\n{\n  std::jthread t1([&]() { std::scoped_lock l(a, b); x += 1; });\n  std::jthread t2([&]() { std::scoped_lock l(b, a); x += 2; });\n}\nstd::cout << x;', o: '3' },
        { out: 'std::mutex a, b;\nint total = 0;\n{\n  std::jthread t1([&]() { std::scoped_lock l(a, b); total += 3; });\n  std::jthread t2([&]() { std::scoped_lock l(b, a); total += 4; });\n}\nstd::cout << total;', a: '7', w: ['3', '4', 'Nothing, it deadlocks'], y: 'scoped_lock takes both safely, even with the names swapped.' },
        { fill: 'std::___ lock(a, b);', p: 'Lock both a and b without risk of deadlock', a: 'scoped_lock', w: ['lock_guard', 'mutex', 'atomic'], y: 'scoped_lock can take several mutexes at once. lock_guard takes only one.' },
        { match: [['deadlock', 'threads waiting for each other for ever'], ['one agreed order', 'stops the circle forming'], ['scoped_lock(a, b)', 'locks both safely'], ['short locked sections', 'less waiting']] },
        { build: 'std::scoped_lock lock(a, b);', p: 'Lock the mutexes a and b together' }
      ] }
    ] },
    { t: 'Coordinating work', d: 'Futures, promises, condition variables and a producer and consumer queue.', lessons: [
      { t: 'std::async and futures', s: [
        { k: 'A result from another thread', x: ['std::async, from <future>, runs a function and gives back a std::future. f.get() waits for the function to finish and gives its result.', 'get() can be called only once.'], c: 'int slow_square(int x) { return x * x; }\n// in main\nstd::future<int> f = std::async(std::launch::async, slow_square, 7);\nstd::cout << "waiting ";\nstd::cout << f.get();', o: 'waiting 49' },
        { out: 'int add(int a, int b) { return a + b; }\n// in main\nauto f = std::async(std::launch::async, add, 2, 3);\nstd::cout << f.get() * 10;', a: '50', w: ['5', '23', '230'], y: 'get gives back 5, and main multiplies it by 10.' },
        { q: 'What does f.get() do if the work is not finished yet?', a: 'Waits until it is', w: ['Returns 0', 'Throws an exception', 'Returns an empty future'], y: 'get blocks until the result is ready.' },
        { bug: ['auto f = std::async(std::launch::async, load);', 'int a = f.get();', 'int b = f.get();'], a: 2, y: 'get() can be called only once on a std::future.' },
        { k: 'std::launch::async', x: ['std::launch::async asks for a new thread. Without it, the library may instead run the function later, inside get(). Say which you want.'] },
        { out: 'auto a = std::async(std::launch::async, []() { return 2; });\nauto b = std::async(std::launch::async, []() { return 40; });\nstd::cout << a.get() + b.get();', a: '42', w: ['240', '2', '40'], y: 'Both run at the same time, then the two results are added.' },
        { k: 'Exceptions travel too', x: ['If the function throws, the exception is stored and thrown again from get(), on the thread that asks. So try and catch go around get().'], c: 'int fail() { throw std::runtime_error("no data"); }\n// in main\nauto f = std::async(std::launch::async, fail);\ntry { f.get(); }\ncatch (const std::exception& e) { std::cout << e.what(); }', o: 'no data' },
        { tf: 'An exception thrown inside std::async is lost.', a: false, y: 'It is stored in the future and thrown again by get().' },
        { match: [['std::async', 'starts the work'], ['std::future', 'holds a result still to come'], ['get()', 'waits and gives the result'], ['std::launch::async', 'asks for a new thread']] },
        { fill: 'std::cout << f.___();', p: 'Wait for the future f and print its result', a: 'get', w: ['wait', 'value', 'join'], y: 'get waits and returns the result.' },
        { build: 'int result = f.get();', p: 'Wait for the future f and store its result in result' }
      ] },
      { t: 'std::promise', s: [
        { k: 'Setting a result by hand', x: ['A std::promise is the sending end of a future. One thread calls set_value; the thread holding the matching future gets the value. get_future() gives that future.'], c: 'std::promise<int> p;\nstd::future<int> f = p.get_future();\nstd::jthread t([&p]() { p.set_value(99); });\nstd::cout << f.get();', o: '99' },
        { out: 'std::promise<std::string> p;\nauto f = p.get_future();\nstd::jthread t([&p]() { p.set_value("ready"); });\nstd::cout << f.get() << "!";', a: 'ready!', w: ['!ready', 'ready', 'Nothing'], y: 'get waits for set_value, then the ! is added.' },
        { q: 'Which end does each thread use?', a: 'The worker sets the promise; the waiter gets from the future', w: ['Both use the promise', 'Both use the future', 'The waiter sets the promise'], y: 'The promise sends, the future receives.' },
        { out: 'std::promise<int> p;\nauto f = p.get_future();\np.set_value(5);\nstd::cout << f.get() + 1;', a: '6', w: ['5', '51', 'Nothing, it waits for ever'], y: 'The value is already set, so get returns at once.' },
        { k: 'Sending an error', x: ['set_exception sends an error instead of a value. std::current_exception(), inside a catch block, captures the exception being handled.'], c: 'std::promise<int> p;\nauto f = p.get_future();\ntry { throw std::runtime_error("broken"); }\ncatch (...) { p.set_exception(std::current_exception()); }\ntry { f.get(); }\ncatch (const std::exception& e) { std::cout << e.what(); }', o: 'broken' },
        { q: 'What does get() do when the promise holds an exception?', a: 'Throws that exception', w: ['Returns 0', 'Waits for ever', 'Returns the message as text'], y: 'The error reaches the waiting thread through get.' },
        { k: 'Which to use', x: ['Use std::async when one function computes one result. Use a promise when the value comes from somewhere else, such as a callback or the middle of a long-running thread.'] },
        { tf: 'A promise is useful when a result comes from a callback rather than a function\'s return.', a: true, y: 'You call set_value wherever the result turns up.' },
        { match: [['std::promise', 'the sending end'], ['get_future()', 'the matching receiving end'], ['set_value(x)', 'sends a value'], ['set_exception(e)', 'sends an error']] },
        { fill: 'p.___(99);', p: 'Send 99 through the promise p', a: 'set_value', w: ['get', 'push', 'send'], y: 'set_value delivers the value to the future.' },
        { build: 'auto f = p.get_future();', p: 'Get the future that matches the promise p' }
      ] },
      { t: 'Condition variables', s: [
        { k: 'Waiting for a signal', x: ['A std::condition_variable lets a thread sleep until another thread says something has changed. It is used with a mutex and the data that mutex guards.'] },
        { q: 'What is a condition variable for?', a: 'Letting a thread sleep until another says something changed', w: ['Storing a true or false value safely', 'Locking two mutexes at once', 'Timing a thread'], y: 'It avoids a waiting thread spinning in a loop.' },
        { k: 'wait and notify', x: ['cv.wait(lock, condition) sleeps until the condition is true. The other thread changes the data under the mutex, then calls cv.notify_one(). notify_all() wakes every waiter.', 'wait needs a std::unique_lock, which it can unlock while sleeping.'], c: 'std::mutex m;\nstd::condition_variable cv;\nint value = 0;\nstd::jthread t([&]() { { std::lock_guard<std::mutex> l(m); value = 7; } cv.notify_one(); });\nstd::unique_lock<std::mutex> lock(m);\ncv.wait(lock, [&]() { return value != 0; });\nstd::cout << value;', o: '7' },
        { out: 'std::mutex m;\nstd::condition_variable cv;\nint value = 0;\nstd::jthread t([&]() { { std::lock_guard<std::mutex> l(m); value = 3; } cv.notify_one(); });\nstd::unique_lock<std::mutex> lock(m);\ncv.wait(lock, [&]() { return value != 0; });\nstd::cout << value * 2;', a: '6', w: ['0', '3', 'It changes from run to run'], y: 'main sleeps until value is set to 3, then prints 6.' },
        { bug: ['std::mutex m;', 'std::condition_variable cv;', 'bool ready = false;', 'std::lock_guard<std::mutex> lock(m);', 'cv.wait(lock, [&]() { return ready; });'], a: 3, y: 'wait needs a std::unique_lock, which it can unlock while sleeping.' },
        { k: 'Why the condition', x: ['Threads can wake with no notify, called a spurious wakeup, and a notify can come before anyone waits. Checking the condition handles both, so always pass one.'] },
        { tf: 'wait without a condition is always safe.', a: false, y: 'It may wake for no reason, or sleep for ever if the notify came first.' },
        { tf: 'cv.wait unlocks the mutex while it sleeps.', a: true, y: 'Otherwise the other thread could never lock it to change the data.' },
        { match: [['condition_variable', 'sleep until told'], ['wait(lock, cond)', 'sleeps until cond is true'], ['notify_one()', 'wakes one waiter'], ['notify_all()', 'wakes every waiter']] },
        { fill: 'cv.___(lock, [&]() { return ready; });', p: 'Sleep until ready is true', a: 'wait', w: ['notify_one', 'join', 'get'], y: 'wait sleeps until the condition holds.' },
        { build: 'std::unique_lock<std::mutex> lock(m);', p: 'Lock m with a unique_lock, ready for a wait' }
      ] },
      { t: 'A producer and consumer queue', s: [
        { k: 'The pattern', x: ['One thread produces jobs and another consumes them. Between them sits a queue guarded by a mutex, with a condition variable to wake the consumer when a job arrives.'] },
        { q: 'What wakes the consumer when a job arrives?', a: 'The condition variable', w: ['The mutex', 'The queue itself', 'A timer'], y: 'push calls notify_one after adding the job.' },
        { k: 'A safe queue', x: ['push adds a job under the lock, then notifies. pop waits until the queue is not empty, then takes the front job. [this] captures the object, so the lambda can use its members.'], c: '// JobQueue: a std::queue<int> q, a mutex m and a condition_variable cv\nvoid push(int job) {\n  { std::lock_guard<std::mutex> l(m); q.push(job); } cv.notify_one();\n}\nint pop() {\n  std::unique_lock<std::mutex> l(m);\n  cv.wait(l, [this]() { return !q.empty(); });\n  int job = q.front(); q.pop(); return job;\n}' },
        { q: 'What does pop do when the queue is empty?', a: 'Waits until push adds a job', w: ['Returns 0', 'Throws an exception', 'Returns -1'], y: 'The wait condition is that the queue is not empty.' },
        { out: 'JobQueue jobs;\njobs.push(4);\njobs.push(5);\nstd::cout << jobs.pop() << jobs.pop();', p: 'JobQueue is the class from the card. What does this print?', a: '45', w: ['54', '44', '9'], y: 'A queue is first in, first out.' },
        { fill: 'cv.wait(l, [this]() { return !q.___(); });', p: 'Wait until the queue has a job', a: 'empty', w: ['size', 'front', 'full'], y: '!q.empty() is true when there is a job.' },
        { bug: ['void push(int job) {', '  q.push(job);', '  cv.notify_one();', '}'], a: 1, y: 'The queue is changed without locking m, which races with pop.' },
        { k: 'Running and stopping', x: ['The consumer loops, taking jobs. To end it, send a special job that means stop, such as -1.'], c: 'JobQueue jobs;\nstd::jthread consumer([&jobs]() {\n  int job;\n  while ((job = jobs.pop()) != -1) { std::cout << job * 10 << ";"; }\n});\nfor (int i = 1; i <= 3; i++) { jobs.push(i); }\njobs.push(-1);', o: '10;20;30;' },
        { out: 'JobQueue jobs;\nstd::jthread c([&jobs]() {\n  int job;\n  while ((job = jobs.pop()) != -1) { std::cout << job; }\n  std::cout << "end";\n});\njobs.push(7);\njobs.push(8);\njobs.push(-1);', p: 'JobQueue is the class from the card. What does this print?', a: '78end', w: ['87end', '78-1end', '78'], y: 'Jobs come out in order, and -1 ends the loop.' },
        { tf: 'Several consumer threads can share one JobQueue.', a: true, y: 'The mutex makes each pop safe, so each job goes to one consumer.' },
        { match: [['push', 'adds a job and wakes a waiter'], ['pop', 'waits for a job, then takes it'], ['-1', 'tells the consumer to stop'], ['the mutex', 'guards the queue']] },
        { build: 'jobs.push(-1);', p: 'Tell the consumer to stop' }
      ] }
    ] },
    { t: 'Measuring speed', d: 'Timing code, fair tests, profilers and benchmarks, before any optimising.', lessons: [
      { t: 'Timing with std::chrono', s: [
        { k: 'A stopwatch', x: ['std::chrono::steady_clock::now(), from <chrono>, reads a clock that only goes forward. Take the time before and after, and subtract. long long holds bigger whole numbers than int.'], c: 'auto start = std::chrono::steady_clock::now();\nlong long sum = 0;\nfor (int i = 0; i < 1000000; i++) { sum += i; }\nauto end = std::chrono::steady_clock::now();\nauto ms = std::chrono::duration_cast<std::chrono::milliseconds>(end - start);\nstd::cout << ms.count() << " ms";' },
        { q: 'Why use steady_clock for timing?', a: 'It never jumps, even if the computer\'s time is changed', w: ['It is more accurate than a watch', 'It shows the date as well', 'It makes the code faster'], y: 'A wall clock can jump back or forward. steady_clock only moves forward.' },
        { k: 'Durations', x: ['end - start is a duration. duration_cast turns it into the unit you want, such as milliseconds. .count() gives the number.', 'Going to a finer unit needs no cast, because nothing is lost.'], c: 'std::chrono::seconds s(90);\nauto m = std::chrono::duration_cast<std::chrono::minutes>(s);\nstd::chrono::milliseconds ms = s;\nstd::cout << m.count() << " " << ms.count();', o: '1 90000' },
        { out: 'std::chrono::milliseconds ms(2500);\nauto s = std::chrono::duration_cast<std::chrono::seconds>(ms);\nstd::cout << s.count();', a: '2', w: ['2.5', '3', '2500'], y: 'Casting to whole seconds drops the leftover half second.' },
        { out: 'std::chrono::minutes m(3);\nstd::chrono::seconds s = m;\nstd::cout << s.count();', a: '180', w: ['3', '0', '0.05'], y: 'Three minutes is 180 seconds, and no cast is needed.' },
        { bug: ['std::chrono::milliseconds ms(1500);', 'std::chrono::seconds s = ms;'], a: 1, y: 'Seconds cannot hold 1500 ms exactly, so C++ refuses. Use duration_cast.' },
        { k: 'One run is not enough', x: ['A single timing is noisy: other programs, caches and the processor\'s changing speed all affect it. Repeat the work many times, look at the typical time, and time only the part you care about.'] },
        { tf: 'One timing of a fast function is a reliable measure.', a: false, y: 'Noise can be bigger than the function itself. Repeat it.' },
        { match: [['steady_clock::now()', 'reads the time'], ['end - start', 'a duration'], ['duration_cast', 'changes the unit'], ['count()', 'the number in that unit']] },
        { fill: 'auto ms = std::chrono::duration_cast<std::chrono::___>(end - start);', p: 'Turn the duration into milliseconds', a: 'milliseconds', w: ['millis', 'ms', 'seconds'], y: 'std::chrono::milliseconds is the unit type.' },
        { build: 'auto start = std::chrono::steady_clock::now();', p: 'Read the steady clock into start' }
      ] },
      { t: 'Release builds and fair tests', s: [
        { k: 'Time the release build', x: ['A debug build is often ten times slower, or more, than an optimised one. Timing a debug build tells you little. Measure with -O2, or a CMake Release build.'], c: 'g++ -O2 -std=c++20 main.cpp -o app\ncmake -B build -DCMAKE_BUILD_TYPE=Release' },
        { q: 'Which build should you time?', a: 'An optimised release build', w: ['A debug build', 'A build with sanitizers', 'Any build, they are all the same speed'], y: 'That is the speed your users will see.' },
        { fill: 'cmake -B build -DCMAKE_BUILD_TYPE=___', p: 'Configure an optimised build', a: 'Release', w: ['Debug', 'Fast', 'O2'], y: 'Release turns on optimisation.' },
        { k: 'The optimiser is clever', x: ['If a result is never used, the optimiser may delete the work that made it, and the timing shows almost nothing. Use the result, for example by printing it.'], c: 'long long sum = 0;\nfor (int i = 0; i < 1000000; i++) { sum += i; }\n// without this line, the loop may be removed\nstd::cout << sum;', o: '499999500000' },
        { q: 'A timed loop shows 0 ms in a release build. What is the likely cause?', a: 'Its result was never used, so the loop was removed', w: ['The clock is broken', 'The loop ran on another thread', 'Release builds cannot be timed'], y: 'Work with no visible effect can be removed entirely.' },
        { out: 'long long sum = 0;\nfor (int i = 1; i <= 4; i++) { sum += i * i; }\nstd::cout << sum;', a: '30', w: ['10', '16', '20'], y: '1 + 4 + 9 + 16 is 30.' },
        { k: 'Fair comparisons', x: ['Compare two versions on the same machine, with the same input, built the same way. Run each several times.', 'Use realistic input sizes: an algorithm that wins on 10 items may lose on a million.'] },
        { tf: 'A version that is faster on 10 items is always faster on a million.', a: false, y: 'Big O decides big inputs. Test with sizes like the real ones.' },
        { tf: 'Timing a debug build shows how fast users will find the program.', a: false, y: 'Users run the optimised build, which can be many times faster.' },
        { match: [['-O0', 'no optimisation'], ['-O2', 'a common fast setting'], ['-g', 'debug information'], ['Release', 'the optimised CMake build']] },
        { build: 'g++ -O2 main.cpp -o app', p: 'Build main.cpp into app with optimisation level 2' }
      ] },
      { t: 'Profilers', s: [
        { k: 'Where does the time go?', x: ['A profiler watches a running program and reports which functions use the most time. Programs usually spend most of their time in a few hot spots.'] },
        { q: 'What is a hot spot?', a: 'Code where the program spends much of its time', w: ['Code with many bugs', 'A function that uses a lot of memory', 'The first line of main'], y: 'Speeding up a hot spot gives the biggest win.' },
        { k: 'perf on Linux', x: ['perf records a running program, then shows a report with the share of time in each function. Build with -g so it can name functions and lines.'], c: 'perf record -g ./app\nperf report\n\nOverhead  Command  Symbol\n  62.10%  app      [.] parse_line\n  21.35%  app      [.] count_words\n   4.02%  app      [.] malloc' },
        { q: 'From the report, which function should you speed up first?', a: 'parse_line', w: ['count_words', 'malloc', 'main'], y: 'It takes 62% of the time, the biggest share.' },
        { tf: 'Speeding up a function that takes 4% of the time can save at most 4%.', a: true, y: 'Even making it free removes only its own share.' },
        { tf: 'A profiler measures the program while it is running.', a: true, y: 'It samples what the program is doing as it works.' },
        { q: 'Why build with -g when profiling?', a: 'So the profiler can name functions and lines', w: ['It makes the program faster', 'perf refuses to run otherwise', 'It turns off the optimiser'], y: '-g adds the names and line numbers the report shows.' },
        { k: 'Other profilers', x: ['Visual Studio has a built-in CPU profiler. On macOS there is Instruments. Valgrind\'s callgrind gives very detailed counts but runs slowly. They all show the same kind of list.'] },
        { match: [['perf', 'the common Linux profiler'], ['Visual Studio profiler', 'built into the Windows IDE'], ['Instruments', 'the macOS profiler'], ['callgrind', 'detailed but slow']] },
        { fill: 'perf ___ -g ./app', p: 'Record a profile of app', a: 'record', w: ['report', 'run', 'start'], y: 'perf record runs the program and saves the samples.' },
        { build: 'perf record -g ./app', p: 'Profile ./app with perf, recording call chains' }
      ] },
      { t: 'Benchmarks', s: [
        { k: 'Google Benchmark', x: ['Google Benchmark is a library for timing small pieces of code. It repeats each one until the timing is steady. DoNotOptimize stops the optimiser removing the work.', 'BENCHMARK_MAIN() supplies main.'], c: '#include <benchmark/benchmark.h>\nstatic void BM_Sort(benchmark::State& state) {\n  for (auto _ : state) {\n    std::vector<int> v = {5, 3, 9, 1};\n    std::sort(v.begin(), v.end());\n    benchmark::DoNotOptimize(v);\n  }\n}\nBENCHMARK(BM_Sort);' },
        { q: 'What does for (auto _ : state) do?', a: 'Repeats the code as many times as the library needs', w: ['Runs the code exactly once', 'Loops over the values in v', 'Starts a thread per loop'], y: 'The library decides how many runs give a steady time.' },
        { q: 'Why call benchmark::DoNotOptimize(v)?', a: 'So the optimiser cannot remove the sorting', w: ['To turn off -O2 for the whole program', 'To print v', 'To make the sort slower on purpose'], y: 'Unused work may be deleted, as the last lesson showed.' },
        { k: 'Reading the table', x: ['Each benchmark gets a row: the time per run, the processor time per run, and how many runs were made.'], c: '-----------------------------------------------------\nBenchmark        Time             CPU   Iterations\n-----------------------------------------------------\nBM_Sort       11.2 ns         11.2 ns     62411250' },
        { q: 'How long did one sort take?', a: 'About 11.2 nanoseconds', w: ['62411250 nanoseconds', '11.2 seconds', '11.2 nanoseconds for all runs together'], y: 'Time is per run. Iterations is how many runs were made.' },
        { k: 'Measure before optimising', x: ['Guesses about where a program is slow are usually wrong. Measure first, change one thing, measure again, and keep the change only if it helped.', 'Clear code that is fast enough beats clever code nobody needed.'] },
        { q: 'Which order is right?', a: 'Measure, change one thing, measure again', w: ['Optimise everything, then measure', 'Change many things, then measure once', 'Optimise only, never measure'], y: 'Only measuring shows whether a change helped.' },
        { tf: 'You should make code faster before measuring it, to save time later.', a: false, y: 'Without measuring you may speed up code that never mattered.' },
        { match: [['BENCHMARK(f)', 'registers a benchmark'], ['the state loop', 'repeated timed runs'], ['DoNotOptimize', 'keeps the work from being removed'], ['Iterations', 'how many runs were made']] },
        { fill: 'BENCHMARK(___);', p: 'Register the sorting benchmark from the card', a: 'BM_Sort', w: ['main', 'state', 'std::sort'], y: 'BENCHMARK takes the benchmark function\'s name.' },
        { build: 'benchmark::DoNotOptimize(v);', p: 'Stop the optimiser removing the work that made v' }
      ] }
    ] },
    { t: 'Memory and speed', d: 'Spare room in vectors, fewer copies, string_view and cache-friendly data.', lessons: [
      { t: 'reserve and capacity', s: [
        { k: 'Size and capacity', x: ['A vector keeps spare room. size() is how many values it holds; capacity() is how many fit before it must grow.', 'Growing means new memory and moving every value across.'], c: 'std::vector<int> v;\nv.reserve(100);\nv.push_back(1);\nstd::cout << v.size() << " " << (v.capacity() >= 100);', o: '1 1' },
        { out: 'std::vector<int> v;\nv.reserve(50);\nstd::cout << v.size() << v.empty();', a: '01', w: ['500', '50', '10'], y: 'reserve makes room but adds no values, so the vector is still empty.' },
        { k: 'reserve', x: ['When you know how many values are coming, call reserve first. The vector then grows once, instead of many times.'], c: 'std::vector<int> squares;\nsquares.reserve(1000);\nfor (int i = 0; i < 1000; i++) { squares.push_back(i * i); }\nstd::cout << squares[10];', o: '100' },
        { tf: 'reserve(100) on an empty vector makes size() 100.', a: false, y: 'It only changes the capacity. The size stays 0.' },
        { q: 'Why call reserve before a loop of push_backs?', a: 'So the vector grows once instead of many times', w: ['So push_back can skip checks', 'So the values are sorted', 'Because push_back fails without it'], y: 'Each growth means new memory and moving every value.' },
        { k: 'reserve or resize', x: ['resize(n) changes the size: it adds or removes values. New ints are 0. reserve(n) only makes room. Strings have reserve too.'], c: 'std::vector<int> a;\na.reserve(3);\nstd::vector<int> b;\nb.resize(3);\nstd::cout << a.size() << b.size();', o: '03' },
        { out: 'std::vector<int> v = {1, 2};\nv.resize(4);\nstd::cout << v.size() << v[3];', a: '40', w: ['22', '42', '4'], y: 'resize adds two values, each 0.' },
        { bug: ['std::vector<int> v;', 'v.reserve(3);', 'v[0] = 5;', 'std::cout << v[0];'], a: 2, y: 'reserve adds no values, so v[0] does not exist. Use push_back, or resize(3) first.' },
        { match: [['size()', 'values held now'], ['capacity()', 'room before growing'], ['reserve(n)', 'makes room only'], ['resize(n)', 'changes the number of values']] },
        { fill: 'v.___(1000);', p: 'Make room for 1000 values without adding any', a: 'reserve', w: ['resize', 'capacity', 'push_back'], y: 'reserve changes only the capacity.' },
        { build: 'squares.reserve(1000);', p: 'Make room in squares for 1000 values' }
      ] },
      { t: 'Avoiding copies', s: [
        { k: 'Loops that copy', x: ['for (auto s : names) copies each string. for (const auto& s : names) reads each one where it is.', 'For anything bigger than a number, loop by const reference.'], c: 'std::vector<std::string> names = {"Ada", "Leo"};\nfor (const auto& n : names) { std::cout << n; }', o: 'AdaLeo' },
        { q: 'Which loop copies each string?', a: 'for (auto s : names)', w: ['for (const auto& s : names)', 'for (auto& s : names)', 'None of them'], y: 'Without &, each s is a new copy.' },
        { out: 'std::vector<std::string> names = {"Ada", "Leo"};\nfor (auto& n : names) { n += "!"; }\nstd::cout << names[1];', a: 'Leo!', w: ['Leo', 'Ada!', '!'], y: 'auto& is a reference into the vector, so the change sticks.' },
        { tf: 'for (auto x : v) is fine for a vector of int.', a: true, y: 'Copying an int costs nothing worth worrying about.' },
        { k: 'Moving into containers', x: ['push_back(std::move(s)) moves a string into a vector instead of copying it. Use it when you no longer need s. emplace_back builds in place.'], c: 'std::vector<std::string> lines;\nstd::string s = "a long line of text";\nlines.push_back(std::move(s));\nstd::cout << lines[0].size();', o: '19' },
        { out: 'std::vector<std::string> v;\nv.emplace_back(4, \'a\');\nv.push_back("bc");\nstd::cout << v[0] + v[1];', a: 'aaaabc', w: ['4abc', 'abc', 'aaaa bc'], y: 'emplace_back builds the string from 4 and \'a\'.' },
        { k: 'Parameters', x: ['As in section 9: take big objects by const reference to read them, by value then std::move to keep them, and return by value.'] },
        { bug: ['int total_length(std::vector<std::string> words) {', '  int n = 0;', '  for (const auto& w : words) { n += w.size(); }', '  return n;', '}'], a: 0, y: 'words is copied on every call. Take const std::vector<std::string>& words.' },
        { match: [['const auto& in a loop', 'reads without copying'], ['auto in a loop', 'a copy each time'], ['push_back(std::move(s))', 'moves s in'], ['parameter by value, then std::move', 'keeps a value cheaply']] },
        { fill: 'for (___ auto& s : names)', p: 'Read each name without copying or changing it', a: 'const', w: ['static', 'auto', 'mutable'], y: 'const auto& reads in place.' },
        { build: 'lines.push_back(std::move(s));', p: 'Move s into the vector lines' }
      ] },
      { t: 'std::string_view', s: [
        { k: 'A view of text', x: ['std::string_view, from <string_view>, points at text owned by someone else: a std::string or a string literal. Making one copies no text, only a pointer and a length.'], c: 'void greet(std::string_view name) {\n  std::cout << "Hi " << name << ". ";\n}\n// in main\ngreet("Mia");\nstd::string s = "Sam";\ngreet(s);', o: 'Hi Mia. Hi Sam. ' },
        { tf: 'Passing a std::string to a std::string_view parameter copies the text.', a: false, y: 'The view just points at the string\'s own text.' },
        { fill: 'void greet(std::___ name)', p: 'Take text to read without copying it', a: 'string_view', w: ['string', 'string&&', 'view'], y: 'std::string_view is a cheap view of text.' },
        { k: 'Cheap slices', x: ['substr on a string_view gives another view, with no copy. remove_prefix(n) and remove_suffix(n) shrink the view from either end.'], c: 'std::string_view sv = "kodo.txt";\nstd::cout << sv.substr(0, 4) << " ";\nsv.remove_suffix(4);\nsv.remove_prefix(1);\nstd::cout << sv;', o: 'kodo odo' },
        { out: 'std::string_view sv = "hello world";\nstd::cout << sv.substr(6) << sv.size();', a: 'world11', w: ['world5', 'hello11', ' world11'], y: 'substr(6) starts at w. The view itself still has 11 characters.' },
        { out: 'std::string_view sv = "  pad";\nsv.remove_prefix(2);\nstd::cout << "[" << sv << "]";', a: '[pad]', w: ['[  pad]', '[ pad]', '[pa]'], y: 'remove_prefix(2) drops the two spaces from the front.' },
        { k: 'Do not keep a view', x: ['A string_view does not own its text. If the string it points at is destroyed or changed, the view dangles.', 'Use string_view for parameters, not for members that store text.'], c: 'std::string_view bad() {\n  std::string s = "temporary";\n  return s; // s is destroyed: the view dangles\n}' },
        { bug: ['std::string_view first_three(std::string line) {', '  return std::string_view(line).substr(0, 3);', '}'], a: 0, y: 'line is a local copy, destroyed on return, so the view dangles. Take the parameter as std::string_view.' },
        { q: 'Which is the best use of std::string_view?', a: 'A parameter for a function that only reads text', w: ['A member that stores a name for later', 'The return value of a function making new text', 'A replacement for every std::string'], y: 'Views are for borrowing text briefly, not for keeping it.' },
        { match: [['std::string', 'owns its text'], ['std::string_view', 'views text owned elsewhere'], ['remove_prefix(n)', 'drops n from the front'], ['substr on a view', 'another view, no copy']] },
        { build: 'void greet(std::string_view name)', p: 'Write the first line of greet, taking a string_view name' }
      ] },
      { t: 'Cache-friendly data', s: [
        { k: 'Memory is slow, caches are fast', x: ['Reading main memory is slow compared with the processor. Small, fast caches near the processor hold recently used memory, a block at a time.', 'Values next to each other in memory come almost free once the first is read.'] },
        { q: 'Why is reading values side by side fast?', a: 'The cache loads a whole block, so neighbours are already there', w: ['The compiler skips them', 'Memory is faster at the start of a vector', 'Each value is read twice'], y: 'One trip to memory brings in many neighbouring values.' },
        { k: 'Contiguous beats scattered', x: ['A vector keeps its values side by side, so walking it is fast. A std::list, or a vector of unique_ptrs, scatters values around the heap, and each step may wait for memory.', 'Each separate heap object also costs time to allocate. Prefer a vector of values.'] },
        { q: 'Which is usually fastest to loop over?', a: 'std::vector<Point>', w: ['std::list<Point>', 'std::vector<std::unique_ptr<Point>>', 'std::map<int, Point>'], y: 'Only the vector of values keeps every Point side by side.' },
        { fill: 'std::vector<___> points;', p: 'Store Points side by side in memory', a: 'Point', w: ['std::unique_ptr<Point>', 'Point*', 'std::list<Point>'], y: 'A vector of the values themselves is contiguous.' },
        { k: 'Walk in memory order', x: ['A grid stored row by row should be walked row by row. The same sum, walked column by column, jumps through memory and can be many times slower on large grids.'], c: 'std::vector<std::vector<int>> g = {{1, 2}, {3, 4}};\nint sum = 0;\nfor (int r = 0; r < 2; r++) {      // rows outside: fast\n  for (int c = 0; c < 2; c++) { sum += g[r][c]; }\n}\nstd::cout << sum;', o: '10' },
        { out: 'std::vector<std::vector<int>> g = {{1, 2, 3}, {4, 5, 6}};\nint sum = 0;\nfor (int c = 0; c < 3; c++) {\n  for (int r = 0; r < 2; r++) { sum += g[r][c] * c; }\n}\nstd::cout << sum;', a: '25', w: ['21', '42', '0'], y: 'Column 0 adds nothing, column 1 adds 7, column 2 adds 18.' },
        { tf: 'Walking a grid column by column gives a different sum from row by row.', a: false, y: 'The answer is the same. Only the speed differs.' },
        { bug: ['for (int c = 0; c < cols; c++) {', '  for (int r = 0; r < rows; r++) {', '    sum += grid[r][c];', '  }', '}'], a: 0, y: 'Columns outside jumps through memory. Put the row loop outside for speed.' },
        { q: 'Should you rewrite code to be cache-friendly before measuring?', a: 'No, measure first: most code is already fast enough', w: ['Yes, always', 'Yes, but only in debug builds', 'Only for code with no loops'], y: 'Spend effort where a profiler shows the time goes.' },
        { match: [['cache', 'small fast memory near the processor'], ['contiguous', 'side by side in memory'], ['std::list', 'values scattered on the heap'], ['row by row', 'memory order for a grid']] },
        { build: 'std::vector<Point> points;', p: 'Make a vector that stores Points side by side' }
      ] }
    ] }
  ]
});

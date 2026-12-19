'use strict';
K.section('python', {
  t: 'Quality', d: 'Read errors calmly, debug with a method, write tests, tidy code and use the tools real teams use.',
  units: [
    { t: 'Reading tracebacks', d: 'Turn a wall of error text into the one line you need.', lessons: [
      { t: 'Parts of a traceback', s: [
        { k: 'A traceback', x: ['When an error is not caught, Python prints a traceback: the path the program took to the error.', 'Read it from the bottom up. The last line names the error and gives its message.'], c: 'Traceback (most recent call last):\n  File "shop.py", line 2, in <module>\n    total = cost + 5\n            ^^^^\nNameError: name \'cost\' is not defined' },
        { q: 'In that traceback, which line tells you what went wrong?', a: 'NameError: name \'cost\' is not defined', w: ['Traceback (most recent call last):', 'File "shop.py", line 2, in <module>', 'total = cost + 5'], y: 'The last line holds the error type and message.' },
        { q: 'Which line of shop.py failed?', a: 'Line 2', w: ['Line 5', 'The last line of the file', 'Line 1'], y: 'File "shop.py", line 2 points to it.' },
        { k: 'Each part', x: ['File gives the file name and line number. The next line shows the code on that line. in <module> means the code was at the top level, not inside a function.', 'Since Python 3.11, a row of ^ marks under the code points at the exact part that failed: here, the name cost.'], c: '  File "shop.py", line 2, in <module>\n    total = cost + 5\n            ^^^^' },
        { match: [['File "shop.py", line 2', 'where it happened'], ['total = cost + 5', 'the code on that line'], ['NameError', 'the type of error'], ['in <module>', 'top level of the file']] },
        { q: 'A traceback says in <module>. Where was the failing code?', a: 'At the top level of the file, not inside a function', w: ['Inside a class called module', 'In a module you imported', 'Inside a loop'], y: '<module> is the name for the top level of a file.' },
        { k: 'Errors you can print', x: ['Inside except you can print the message of the error with print(e). This is the same message as the last line of the traceback, without the error name.'], c: 'try:\n    int("abc")\nexcept ValueError as e:\n    print(e)', o: 'invalid literal for int() with base 10: \'abc\'' },
        { out: 'try:\n    print(10 / 0)\nexcept ZeroDivisionError as e:\n    print(e)', a: 'division by zero', w: ['ZeroDivisionError', '0', 'inf'], y: 'print(e) shows only the message.' },
        { tf: 'You should read a traceback from the top line down to find the error.', a: false, y: 'Start at the bottom: that is where the error is named.' },
        { fill: 'Traceback (most recent call ___):', a: 'last', w: ['first', 'only', 'made'], y: 'The most recent call is at the bottom.' },
        { build: 'except ValueError as e:', p: 'Start an except that catches a ValueError and names it e' }
      ] },
      { t: 'Following the calls', s: [
        { k: 'Several frames', x: ['When functions call functions, the traceback lists each call, oldest at the top. Each File line with its code is called a frame.', 'The bottom frame is where the error happened. The ones above show how the program got there. Python also prints ^ and ~ marks under some lines; they are left out here to save room.'], c: 'Traceback (most recent call last):\n  File "shop.py", line 6, in <module>\n    print(checkout(["tea"]))\n  File "shop.py", line 4, in checkout\n    return add_tax(items[0])\n  File "shop.py", line 2, in add_tax\n    return price * 1.2\nTypeError: can\'t multiply sequence by non-int of type \'float\'' },
        { q: 'In that traceback, in which function did the error happen?', a: 'add_tax', w: ['checkout', '<module>', 'print'], y: 'The bottom frame is in add_tax.' },
        { q: 'Who called add_tax?', a: 'checkout, on line 4', w: ['The top level, on line 6', 'print', 'Nobody'], y: 'The frame just above add_tax is checkout.' },
        { q: 'What is the real cause of the error?', a: 'add_tax got the string "tea" instead of a number', w: ['1.2 is a bad number', 'checkout does not exist', 'Line 6 has a typo'], y: 'items[0] is "tea", and a string cannot be multiplied by 1.2.' },
        { k: 'Where to fix it', x: ['The bottom frame shows where it broke, but the mistake can be higher up, where the bad value was made or passed. Walk up the frames and ask where each value came from.'] },
        { out: 'def add_tax(price):\n    return price * 1.2\ntry:\n    add_tax("tea")\nexcept TypeError:\n    print("bad price")', a: 'bad price', w: ['tea', 'TypeError', 'Nothing'], y: '"tea" * 1.2 raises TypeError, which is caught.' },
        { out: 'def add_tax(price):\n    return price * 2\nprint(add_tax("ab"))', a: 'abab', w: ['Error', 'ab2', 'ab'], y: 'A string times an int repeats it, so no error here.' },
        { tf: 'The bottom frame of a traceback is always where the mistake must be fixed.', a: false, y: 'It shows where it broke. The bad value may come from higher up.' },
        { match: [['top frame', 'the first call'], ['bottom frame', 'where the error happened'], ['last line', 'error type and message'], ['frame', 'one File line and its code']] },
        { bug: ['def area(w, h):', '    return w * h', '', 'size = input("Width: ")', 'print(area(size, 3))'], a: 3, y: 'input gives a string, so area repeats it. Turn it into a number with int(...).' }
      ] },
      { t: 'Common errors decoded', s: [
        { k: 'The usual suspects', x: ['A handful of errors cover most mistakes. Knowing what each means saves a lot of time.'], c: 'NameError       a name that does not exist\nTypeError       the wrong type for this action\nValueError      right type, bad value\nIndexError      a list position that is not there\nKeyError        a dictionary key that is not there\nAttributeError  no such attribute or method' },
        { match: [['NameError', 'a misspelled variable'], ['IndexError', 'nums[10] on a short list'], ['KeyError', 'a missing dictionary key'], ['AttributeError', 'a method the value does not have'], ['ValueError', 'int("abc")']] },
        { out: 'nums = [1, 2]\ntry:\n    print(nums[5])\nexcept IndexError as e:\n    print(e)', a: 'list index out of range', w: ['5', 'None', 'index 5'], y: 'That is the message an IndexError on a list gives.' },
        { out: 'try:\n    print("a" + 1)\nexcept TypeError as e:\n    print(e)', a: 'can only concatenate str (not "int") to str', w: ['a1', 'invalid literal', 'unsupported type'], y: 'A string and an int cannot be joined with +.' },
        { k: 'Code Python cannot read', x: ['A SyntaxError means Python could not read the code, so not one line runs. The ^ shows where reading went wrong. The real mistake is often just before it.', 'IndentationError is the same kind of problem, caused by the spaces at the start of a line.'], c: '  File "shop.py", line 2\n    if price > 5\n                ^\nSyntaxError: expected \':\'' },
        { q: 'Python reports SyntaxError: expected \':\' with the ^ just after if price > 5. What is the fix?', a: 'Add a colon at the end of the if line', w: ['Put price in quote marks', 'Change > to >=', 'Remove the spaces before if'], y: 'Every if line must end with a colon.' },
        { tf: 'When a file has a SyntaxError, the lines before the mistake still run.', a: false, y: 'Python reads the whole file before running it, so nothing runs.' },
        { k: 'The None error', x: ['\'NoneType\' object has no attribute ... is very common. Something gave back None when you expected a value, often a function that forgot return, or a method like sort that changes a list and gives back None.'], c: 'nums = [3, 1, 2]\nnums = nums.sort()\nprint(nums)', o: 'None' },
        { out: 'def shout(t):\n    t.upper()\ntry:\n    print(shout("hi").lower())\nexcept AttributeError as e:\n    print(e)', a: '\'NoneType\' object has no attribute \'lower\'', w: ['hi', 'HI', 'name \'lower\' is not defined'], y: 'shout has no return, so it gives back None.' },
        { q: 'You see AttributeError: \'NoneType\' object has no attribute \'append\'. What is most likely?', a: 'A variable you thought was a list is None', w: ['Lists cannot append', 'append is misspelled', 'The list is full'], y: 'Find where that variable was set to None.' },
        { out: 'try:\n    print(len(5))\nexcept TypeError as e:\n    print(e)', a: 'object of type \'int\' has no len()', w: ['1', '5', 'list index out of range'], y: 'Numbers have no length.' },
        { bug: ['names = ["Ada", "Sam"]', 'names = names.append("Mia")', 'print(len(names))'], a: 1, y: 'append gives back None, so names becomes None. Just call names.append("Mia").' },
        { tf: 'int("12") raises a ValueError.', a: false, y: '"12" is a valid number. int("abc") would raise it.' },
        { build: 'except KeyError as e:', p: 'Start an except that catches a KeyError and names it e' }
      ] },
      { t: 'Errors inside errors', s: [
        { k: 'Two tracebacks', x: ['If a new error happens inside an except block, Python shows both. Between them it prints: During handling of the above exception, another exception occurred.', 'The first is the original problem. The second is the bug in your handler.'], c: 'try:\n    age = int("ten")\nexcept ValueError:\n    print("Bad age: " + age)' },
        { q: 'Why does that handler fail too?', a: 'age was never set, because int("ten") failed', w: ['print cannot join strings', 'ValueError cannot be caught', 'except needs a name'], y: 'The assignment never happened, so age does not exist: a NameError.' },
        { k: 'raise from', x: ['raise NewError(...) from e says the new error was caused by e. The traceback then says: The above exception was the direct cause of the following exception.', 'It turns a low level error into one that makes sense to callers, while keeping the cause.'], c: 'def load_age(text):\n    try:\n        return int(text)\n    except ValueError as e:\n        raise ValueError(f"Age must be a number: {text}") from e' },
        { out: 'def load_age(text):\n    try:\n        return int(text)\n    except ValueError as e:\n        raise ValueError(f"Age must be a number: {text}") from e\ntry:\n    load_age("ten")\nexcept ValueError as e:\n    print(e)', a: 'Age must be a number: ten', w: ['invalid literal for int() with base 10: \'ten\'', 'ten', 'ValueError'], y: 'The caller catches the new error with the clearer message.' },
        { q: 'What does from e add to the traceback?', a: 'It shows the original error as the direct cause', w: ['It hides the original error', 'It retries the code', 'It changes the error type to e'], y: 'Both errors are shown, linked as cause and result.' },
        { match: [['During handling of the above exception', 'a bug inside except'], ['The above exception was the direct cause', 'raise ... from e'], ['raise', 'starts an error'], ['except', 'catches an error']] },
        { out: 'try:\n    try:\n        {}["x"]\n    except KeyError:\n        raise ValueError("missing x")\nexcept ValueError as e:\n    print(e)', a: 'missing x', w: ['\'x\'', 'KeyError', 'x'], y: 'The ValueError raised inside the handler is caught outside.' },
        { tf: 'raise ... from e throws away the original error.', a: false, y: 'It keeps it and shows it as the cause.' },
        { bug: ['try:', '    n = int(text)', 'except ValueError as e:', '    raise ValueError("Not a number") form e'], a: 3, y: 'The word is from, not form.' },
        { fill: 'except ValueError as e:\n    raise ValueError("Bad age") ___ e', a: 'from', w: ['as', 'with', 'in'], y: 'raise ... from e links the cause.' },
        { build: 'raise ValueError("Bad age") from e', p: 'Raise a ValueError saying Bad age, caused by e' }
      ] }
    ] },
    { t: 'A debugging method', d: 'Find bugs by method, not by guessing.', lessons: [
      { t: 'Reproduce and narrow', s: [
        { k: 'Make it happen again', x: ['Step one: find exact steps that make the bug happen every time. A bug you can repeat is a bug you can fix and then check.'] },
        { q: 'What is the first step in fixing a bug?', a: 'Find a way to make it happen every time', w: ['Rewrite the whole program', 'Add try and except everywhere', 'Change code until it goes away'], y: 'You can only check a fix on a bug you can repeat.' },
        { k: 'Narrow it down', x: ['Shrink the problem. Use smaller input, remove code that is not needed, and check values halfway through.', 'If the value is right halfway, the bug is later. If it is wrong, the bug is earlier. Each check halves the search.'] },
        { q: 'A 100 line function gives a wrong total. The total is right at line 50. Where is the bug?', a: 'Somewhere after line 50', w: ['Somewhere before line 50', 'On line 50 exactly', 'In a different file'], y: 'The value was still right at line 50.' },
        { q: 'A program fails on a file of 10,000 lines. What should you try?', a: 'Find the smallest piece of the file that still fails', w: ['Run it more times', 'Make the file bigger', 'Delete the file'], y: 'Small failing inputs make the cause easy to see.' },
        { k: 'Change one thing', x: ['Make one change, then run again. If you change five things and it works, you do not know which one fixed it, or what else you broke.'] },
        { tf: 'Changing several things at once makes it clear which change fixed a bug.', a: false, y: 'Change one thing at a time.' },
        { q: 'You find and fix the bug. What should you do next?', a: 'Run the steps that showed the bug and check it is gone', w: ['Delete the steps', 'Assume it is fixed', 'Start a new feature straight away'], y: 'Always check the fix with the same steps.' },
        { out: 'def average(nums):\n    total = 0\n    for n in nums:\n        total += n\n    print("half:", total)\n    return total / len(nums)\nprint(average([2, 4]))', a: 'half: 6\n3.0', w: ['half: 6\n3', '6\n3.0', '3.0'], y: 'The check prints the total, then the average 6 / 2 is 3.0.' },
        { tf: 'A smaller input that still shows the bug makes the cause easier to find.', a: true, y: 'Less code and data means fewer places to look.' },
        { match: [['reproduce', 'make the bug happen again'], ['narrow', 'shrink where it can be'], ['one change', 'know what fixed it'], ['check', 'run the steps again']] },
        { bug: ['def average(nums):', '    total = 0', '    for n in nums:', '        total += n', '    return total / len(nums) + 1'], a: 4, y: 'The + 1 is wrong. An average is just total / len(nums).' }
      ] },
      { t: 'Printing well', s: [
        { k: 'The = trick', x: ['In an f-string, a name followed by = prints the name and its value. This makes debug prints quick and clear.'], c: 'x = 5\nname = "Ada"\nprint(f"{x=}")\nprint(f"{name=}")', o: 'x=5\nname=\'Ada\'' },
        { out: 'total = 12\nprint(f"{total=}")', a: 'total=12', w: ['12', 'total', '{total=}'], y: 'The name, an equals sign, then the value.' },
        { out: 'x = 4\nprint(f"{x * 2=}")', a: 'x * 2=8', w: ['8', 'x=4', 'x * 2=x * 2'], y: 'It works for expressions too, and keeps the spaces you wrote.' },
        { k: 'Types and hidden characters', x: ['Many bugs are a value of the wrong type, or a string with a hidden space or newline. repr shows strings with quotes, and type shows the type.'], c: 'text = "5\\n"\nprint(repr(text))\nprint(type(text))', o: '\'5\\n\'\n<class \'str\'>' },
        { out: 'print(type(5))', a: '<class \'int\'>', w: ['int', '5', '<class \'str\'>'], y: 'type shows the class of the value.' },
        { out: 'word = "yes "\nprint(repr(word))', a: '\'yes \'', w: ['yes', '\'yes\'', '"yes "'], y: 'repr shows the trailing space inside the quotes.' },
        { q: 'answer == "yes" is False, but print(answer) shows yes. What should you print?', a: 'repr(answer), to spot hidden spaces or newlines', w: ['answer twice', 'len("yes")', 'type("yes")'], y: 'repr shows characters print hides.' },
        { tf: 'You should remove debug prints once the bug is fixed.', a: true, y: 'Left-over prints clutter the output.' },
        { bug: ['score = "7"', 'print(f"{score=}")', 'if score > 5:', '    print("pass")'], a: 2, y: 'score is a string, so it cannot be compared to 5. Use int(score).' },
        { fill: 'count = 3\nprint(f"{count___}")', p: 'Print count=3', a: '=', w: [':', '!', '+'], y: 'f"{count=}" prints the name and the value.' },
        { build: 'print(f"{total=}")', p: 'Print the name and value of total with the f-string trick' }
      ] },
      { t: 'The debugger', s: [
        { k: 'Pausing the program', x: ['A debugger pauses a program so you can look around. Write breakpoint() on a line. When Python reaches it, it stops and shows the (Pdb) prompt.', 'pdb is the debugger built into Python. It stops on the breakpoint() line, before the lines after it run.'], c: 'def add_tax(price, rate):\n    breakpoint()\n    return price * rate\n\nadd_tax(10, "1.2")' },
        { k: 'pdb commands', x: ['At (Pdb), type a command: p shows a value, n runs the next line, s steps into a call, c carries on, l lists the code around you, q quits.'], c: '> shop.py(2)add_tax()\n-> breakpoint()\n(Pdb) p price\n10\n(Pdb) p rate\n\'1.2\'\n(Pdb) q' },
        { q: 'In that session, what has gone wrong?', a: 'rate is the string \'1.2\', not a number', w: ['price is missing', 'pdb cannot show rate', 'breakpoint is on the wrong line'], y: 'p rate showed quotes, so it is a string.' },
        { match: [['p', 'print a value'], ['n', 'run the next line'], ['s', 'step into a call'], ['c', 'carry on running'], ['q', 'quit']] },
        { q: 'What does breakpoint() do when Python reaches it?', a: 'Pauses the program and opens the debugger', w: ['Stops the program for good', 'Prints every variable', 'Skips the next line'], y: 'You get the (Pdb) prompt.' },
        { q: 'You are at a line that calls check(order) and want to go inside check. Which command?', a: 's', w: ['n', 'c', 'q'], y: 's steps into the call. n would run it in one go.' },
        { k: 'Editors do it too', x: ['Editors such as VS Code and PyCharm have a debugger with buttons. Click beside a line number to set a breakpoint, then start debugging. The ideas are the same as pdb.'] },
        { q: 'You are paused in pdb and have lost your place. Which command shows the code around you?', a: 'l', w: ['p', 'q', 'c'], y: 'l lists the nearby lines.' },
        { tf: 'In pdb, c runs the program on until the next breakpoint or the end.', a: true, y: 'c means continue.' },
        { fill: 'def total(items):\n    ___()\n    return sum(items)', p: 'Pause here in the debugger', a: 'breakpoint', w: ['pause', 'debug', 'stop'], y: 'breakpoint() opens pdb.' },
        { build: 'breakpoint()', p: 'Pause the program here and open the debugger' }
      ] },
      { t: 'assert and logging', s: [
        { k: 'assert', x: ['assert condition, "message" checks something you believe is true. If it is False, Python raises AssertionError with the message. Use it to catch your own mistakes early.'], c: 'def average(nums):\n    assert len(nums) > 0, "nums is empty"\n    return sum(nums) / len(nums)\n\ntry:\n    average([])\nexcept AssertionError as e:\n    print(e)', o: 'nums is empty' },
        { out: 'x = 3\nassert x > 0, "x must be positive"\nprint("ok")', a: 'ok', w: ['x must be positive', 'True', 'Nothing'], y: 'x > 0 is True, so assert does nothing.' },
        { out: 'try:\n    assert 2 + 2 == 5, "maths broke"\nexcept AssertionError as e:\n    print(e)', a: 'maths broke', w: ['False', 'AssertionError', 'ok'], y: 'The check is False, so the message is raised.' },
        { q: 'Should you use assert to check what a user typed?', a: 'No, asserts can be switched off, so use if and raise', w: ['Yes, it is the best way', 'Yes, but only for numbers', 'Only inside loops'], y: 'Running python -O turns asserts off. They are for catching your own mistakes.' },
        { k: 'logging', x: ['logging is a better print for real programs. Each message has a level: debug, info, warning, error or critical. You choose which levels to show without deleting lines.'], c: 'import logging\nlogging.basicConfig(level=logging.INFO)\n\nlogging.info("Loading orders")\nlogging.warning("Stock is low")\n# INFO:root:Loading orders\n# WARNING:root:Stock is low' },
        { q: 'With level=logging.INFO, which message is hidden?', a: 'logging.debug("x is 5")', w: ['logging.info("Start")', 'logging.warning("Low")', 'logging.error("Failed")'], y: 'debug is below info, so it is not shown.' },
        { q: 'Without basicConfig, the lowest level shown is warning. What does logging.info("Hi") show?', a: 'Nothing', w: ['INFO:root:Hi', 'Hi', 'An error'], y: 'info is below warning.' },
        { match: [['debug', 'fine detail for developers'], ['info', 'normal progress'], ['warning', 'something odd but working'], ['error', 'something failed']] },
        { bug: ['def withdraw(balance, amount):', '    assert amount > 0 "amount must be positive"', '    return balance - amount'], a: 1, y: 'A comma is needed between the condition and the message.' },
        { build: 'assert len(nums) > 0, "nums is empty"', p: 'Check nums is not empty, with the message nums is empty' }
      ] }
    ] },
    { t: 'Writing tests', d: 'Code that checks your code, so you can change it without fear.', lessons: [
      { t: 'Why tests', s: [
        { k: 'A test', x: ['A test is a small function that runs your code and checks the answer with assert. If you break something later, the test fails and tells you.', 'Test names start with test_.'], c: 'def add_tax(price):\n    return price * 1.2\n\ndef test_add_tax():\n    assert add_tax(10) == 12\n\ntest_add_tax()\nprint("passed")', o: 'passed' },
        { q: 'What does a test do?', a: 'Runs your code and checks the result is what you expect', w: ['Makes your code run faster', 'Finds every possible bug', 'Writes the code for you'], y: 'It is code that checks code.' },
        { out: 'def double(n):\n    return n * 2\ndef test_double():\n    assert double(3) == 6\n    assert double(0) == 0\ntest_double()\nprint("all good")', a: 'all good', w: ['6', 'AssertionError', 'Nothing'], y: 'Both checks pass, so the print runs.' },
        { k: 'Floats and tests', x: ['0.1 + 0.2 is not exactly 0.3 in a computer. Compare floats with round, or with math.isclose, never with == on worked-out values.'], c: 'print(0.1 + 0.2 == 0.3)\nprint(round(0.1 + 0.2, 2) == 0.3)', o: 'False\nTrue' },
        { out: 'import math\nprint(math.isclose(0.1 + 0.2, 0.3))', a: 'True', w: ['False', '0.3', '0.30000000000000004'], y: 'isclose allows for the tiny float error.' },
        { q: 'Why keep tests after the code works?', a: 'They warn you if a later change breaks it', w: ['Python needs them to run', 'They make files bigger', 'They replace comments'], y: 'Tests guard the code as it changes.' },
        { k: 'What to test', x: ['Test the normal case, the edges and the errors. For a list function: a normal list, an empty list, a list of one, and bad input.'] },
        { q: 'You test a function that finds the biggest number in a list. Which is the best extra case?', a: 'A list of one number', w: ['The same list again', 'A longer normal list', 'A list in a different file'], y: 'Edge cases find the bugs normal cases miss.' },
        { tf: 'A test function name should start with test_.', a: true, y: 'Test tools find tests by that name.' },
        { bug: ['def test_area():', '    assert area(2, 3) = 6'], a: 1, y: 'Comparing needs ==. A single = is assignment.' },
        { build: 'assert add_tax(10) == 12', p: 'Check that add_tax(10) gives 12' }
      ] },
      { t: 'pytest', s: [
        { k: 'pytest', x: ['pytest is the most used test tool. Install it with pip. Put tests in files named test_something.py and run pytest. It finds and runs every test_ function.'], c: '$ python -m pip install pytest\n$ pytest\n========== test session starts ==========\ncollected 3 items\n\ntest_shop.py ...                   [100%]\n\n=========== 3 passed in 0.01s ===========' },
        { q: 'In that output, what does each dot mean?', a: 'One test passed', w: ['One test failed', 'One file was read', 'One line was run'], y: 'A dot for a pass, F for a failure.' },
        { k: 'A failure', x: ['When a test fails, pytest prints an F, then shows the assert and the values on each side, so you can see what went wrong.'], c: 'test_shop.py ..F                   [100%]\n\n    def test_tax():\n>       assert add_tax(10) == 13\nE       assert 12.0 == 13\n\nFAILED test_shop.py::test_tax - assert 12.0 == 13\n====== 1 failed, 2 passed in 0.02s ======' },
        { q: 'In that failure, what did add_tax(10) give?', a: '12.0', w: ['13', '10', 'Nothing'], y: 'The left side of assert 12.0 == 13 is the real result.' },
        { q: 'Which test failed?', a: 'test_tax in test_shop.py', w: ['All three', 'add_tax', 'The first test in the file'], y: 'FAILED test_shop.py::test_tax names it.' },
        { q: 'Which file name will pytest find tests in?', a: 'test_basket.py', w: ['basket.py', 'basket_tests.txt', 'tests.md'], y: 'pytest looks for test_*.py files.' },
        { k: 'Useful options', x: ['pytest -v lists each test by name. pytest -x stops at the first failure. pytest -k tax runs only tests with tax in their name.'] },
        { match: [['pytest', 'run all tests'], ['pytest -v', 'show each test name'], ['pytest -x', 'stop at first failure'], ['pytest -k tax', 'only tests matching tax']] },
        { tf: 'pytest needs a special assert function, not the plain assert.', a: false, y: 'pytest uses plain assert and shows the values when it fails.' },
        { fill: '$ pytest ___\n# stop at the first failing test', a: '-x', w: ['-v', '-k', '-s'], y: '-x exits on the first failure.' },
        { build: 'pytest -k tax', p: 'Run only the tests with tax in their name' }
      ] },
      { t: 'Errors and many cases', s: [
        { k: 'Testing an error', x: ['To check code raises an error, use with pytest.raises(ErrorType):. The test passes only if that error happens inside the block.'], c: 'import pytest\n\ndef test_bad_age():\n    with pytest.raises(ValueError):\n        int("ten")' },
        { q: 'When does that test fail?', a: 'If int("ten") does not raise a ValueError', w: ['If int("ten") raises a ValueError', 'Always', 'Never'], y: 'pytest.raises expects the error.' },
        { bug: ['import pytest', '', 'def test_empty():', '    with pytest.raises(ZeroDivisionError)', '        average([])'], a: 3, y: 'The with line needs a colon.' },
        { k: 'Many cases, one test', x: ['@pytest.mark.parametrize runs one test with many inputs. Give the names, then a list of tuples. Each tuple is a separate test run.'], c: 'import pytest\n\n@pytest.mark.parametrize("n, expected", [\n    (2, 4),\n    (0, 0),\n    (-3, 6),\n])\ndef test_double(n, expected):\n    assert double(n) == expected' },
        { q: 'How many test runs does that make?', a: '3', w: ['1', '2', '6'], y: 'One run for each tuple.' },
        { q: 'The run with (-3, 6) fails. What does that tell you?', a: 'Either double(-3) is wrong, or that expected value is', w: ['Every case is wrong', 'pytest is broken', 'parametrize cannot use negative numbers'], y: 'double(-3) should be -6, so this expected value is the mistake.' },
        { k: 'Testing messages', x: ['pytest.raises can check the message too with match=, a pattern that must appear in it.'], c: 'def test_message():\n    with pytest.raises(ValueError, match="positive"):\n        withdraw(-5)' },
        { match: [['pytest.raises', 'expects an error'], ['parametrize', 'one test, many inputs'], ['match=', 'checks the error message'], ['assert', 'checks a value']] },
        { tf: 'Each tuple in parametrize becomes a separate test run.', a: true, y: 'pytest reports each one on its own.' },
        { fill: 'with pytest.___(ValueError):\n    int("ten")', a: 'raises', w: ['catch', 'error', 'expect'], y: 'pytest.raises checks an error happens.' },
        { build: 'with pytest.raises(ValueError):', p: 'Start a block that expects a ValueError, using pytest' }
      ] },
      { t: 'Fixtures and good tests', s: [
        { k: 'Fixtures', x: ['A fixture makes something tests need. Mark a function with @pytest.fixture. A test that names it as a parameter gets its value, made fresh for each test.'], c: 'import pytest\n\n@pytest.fixture\ndef basket():\n    return Basket()\n\ndef test_add(basket):\n    basket.add("tea")\n    assert len(basket.items) == 1' },
        { q: 'How does test_add get the basket?', a: 'It names basket as a parameter, and pytest runs the fixture', w: ['It imports it', 'It calls basket() itself', 'It reads it from a file'], y: 'pytest matches parameter names to fixtures.' },
        { q: 'Two tests both use the basket fixture. Do they share one basket?', a: 'No, each test gets a fresh one', w: ['Yes, always', 'Only if they are in one file', 'Only the first test gets one'], y: 'Fresh values keep tests apart.' },
        { k: 'tmp_path', x: ['pytest has built-in fixtures. tmp_path gives each test its own empty folder as a Path, so file tests never touch real files.'], c: 'def test_save(tmp_path):\n    file = tmp_path / "notes.txt"\n    file.write_text("hi", encoding="utf-8")\n    assert file.read_text(encoding="utf-8") == "hi"' },
        { k: 'Arrange, act, assert', x: ['A clear test has three parts: arrange the things you need, act by calling the code, then assert the result. Each test checks one behaviour, and its name says which.'], c: 'def test_withdraw_lowers_balance():\n    account = Account(50)      # arrange\n    account.withdraw(20)       # act\n    assert account.balance == 30  # assert' },
        { match: [['arrange', 'set up what you need'], ['act', 'call the code'], ['assert', 'check the result'], ['fixture', 'makes something tests need']] },
        { q: 'Which test name is best?', a: 'test_withdraw_more_than_balance_raises', w: ['test1', 'test_stuff', 'test_account_works'], y: 'It says exactly what behaviour is checked.' },
        { q: 'Should tests depend on running in a set order?', a: 'No, each test should work on its own', w: ['Yes, alphabetical order', 'Yes, the order in the file', 'Only on Fridays'], y: 'Independent tests are easier to trust and to run alone.' },
        { tf: 'tmp_path gives a test a folder that is shared with every other test.', a: false, y: 'Each test gets its own empty folder.' },
        { fill: 'import pytest\n\n___\ndef basket():\n    return Basket()', a: '@pytest.fixture', w: ['@fixture', '@pytest.test', 'pytest.fixture:'], y: 'The decorator is @pytest.fixture.' },
        { build: 'def test_add(basket):', p: 'Start a test called test_add that uses the basket fixture' }
      ] }
    ] },
    { t: 'Refactoring', d: 'Make code cleaner without changing what it does.', lessons: [
      { t: 'What refactoring is', s: [
        { k: 'Same result, better shape', x: ['Refactoring means changing how code is written without changing what it does. The aim is code that is easier to read and change.', 'Have tests first. Run them after every small step.'] },
        { q: 'What must stay the same when you refactor?', a: 'What the code does', w: ['How the code is written', 'The names of every variable', 'The number of lines'], y: 'Only the shape changes, never the behaviour.' },
        { q: 'Why have tests before refactoring?', a: 'They show at once if you changed the behaviour by mistake', w: ['Refactoring tools need them to start', 'They make the code shorter', 'They are not needed'], y: 'Tests are the safety net.' },
        { k: 'Extract a function', x: ['When a block of code does one clear job, move it into a function with a good name. The name explains the block, and you can test and reuse it.'], c: 'def with_tax(amount):\n    return amount * 1.2\n\ndef receipt(prices):\n    total = with_tax(sum(prices))\n    return f"Total: {total:.2f}"' },
        { out: 'def with_tax(amount):\n    return amount * 1.2\ndef receipt(prices):\n    return f"Total: {with_tax(sum(prices)):.2f}"\nprint(receipt([5, 5]))', a: 'Total: 12.00', w: ['Total: 10.00', 'Total: 12.0', '12.00'], y: 'The sum is 10, with tax 12, shown to 2 places.' },
        { out: 'def receipt(prices):\n    total = sum(prices)\n    total = total * 1.2\n    return f"Total: {total:.2f}"\nprint(receipt([5, 5]))', a: 'Total: 12.00', w: ['Total: 10.00', 'Total: 12', 'Total: 12.0'], y: 'Same answer as the refactored version, which is the point.' },
        { k: 'Small steps', x: ['Refactor in small steps: rename one thing, run tests; extract one function, run tests. If a test fails, the last small step is the cause.'] },
        { tf: 'A refactor that changes a program\'s output is still a pure refactor.', a: false, y: 'Changing behaviour is a change, not a refactor.' },
        { match: [['refactor', 'better shape, same behaviour'], ['extract function', 'move a block into a named function'], ['tests', 'the safety net'], ['small steps', 'easy to find what broke']] },
        { bug: ['def area(w, h):', '    return w * h', '', 'def test_area():', '    assert area(2, 3) == 5'], a: 4, y: '2 times 3 is 6. The test itself is wrong.' },
        { build: 'return amount * 1.2', p: 'Give back amount with 20 percent added' }
      ] },
      { t: 'Guard clauses', s: [
        { k: 'Deep nesting', x: ['Code with if inside if inside if is hard to follow. The main work ends up far to the right.'], c: 'def ship(order):\n    if order:\n        if order["paid"]:\n            if order["items"]:\n                return "Shipped"\n            return "Empty"\n        return "Not paid"\n    return "No order"' },
        { k: 'Guard clauses', x: ['A guard clause deals with a bad case at the top and returns early. The main work then sits at the left, with no nesting.'], c: 'def ship(order):\n    if not order:\n        return "No order"\n    if not order["paid"]:\n        return "Not paid"\n    if not order["items"]:\n        return "Empty"\n    return "Shipped"' },
        { out: 'def ship(order):\n    if not order:\n        return "No order"\n    if not order["paid"]:\n        return "Not paid"\n    if not order["items"]:\n        return "Empty"\n    return "Shipped"\nprint(ship({"paid": True, "items": []}))', a: 'Empty', w: ['Shipped', 'Not paid', 'No order'], y: 'Paid, but the item list is empty.' },
        { out: 'def ship(order):\n    if not order:\n        return "No order"\n    if not order["paid"]:\n        return "Not paid"\n    return "Shipped"\nprint(ship({}))', a: 'No order', w: ['Not paid', 'Shipped', 'KeyError'], y: 'An empty dictionary counts as False, so the first guard returns.' },
        { q: 'What is a guard clause?', a: 'An early return that deals with a bad case first', w: ['A try block around a function', 'A comment above a function', 'An if inside a loop'], y: 'It guards the rest of the function.' },
        { q: 'Why are guard clauses easier to read?', a: 'The main work is not buried in nested ifs', w: ['They run faster', 'They use fewer variables', 'Python needs them'], y: 'Each bad case is handled and forgotten.' },
        { k: 'In loops: continue', x: ['The same idea works in loops. Skip bad items early with continue, and keep the main work unindented.'], c: 'for line in ["9", "", "4"]:\n    if not line:\n        continue\n    print(int(line) * 2)', o: '18\n8' },
        { out: 'for n in [3, -1, 2]:\n    if n < 0:\n        continue\n    print(n)', a: '3\n2', w: ['3\n-1\n2', '3', '-1'], y: 'continue skips -1.' },
        { tf: 'A guard clause returns early when a bad case is found.', a: true, y: 'That keeps the rest of the function flat.' },
        { bug: ['def greet(name):', '    if not name:', '        print("No name")', '    return f"Hi {name}"'], a: 2, y: 'The guard needs to return, or the function goes on to greet an empty name.' },
        { build: 'if not order["paid"]:', p: 'Start an if that runs when the order is not paid' }
      ] },
      { t: 'Names and constants', s: [
        { k: 'Good names', x: ['Names are the cheapest documentation. A name should say what a value means: total_price, not tp or x. Functions are named for what they do: send_email.'] },
        { q: 'Which name is clearest for a count of unread messages?', a: 'unread_count', w: ['n', 'uc', 'data'], y: 'It says exactly what the number is.' },
        { q: 'Which function name is clearest?', a: 'is_valid_email', w: ['check', 'do_it', 'email2'], y: 'It says what it does and suggests it gives back True or False.' },
        { k: 'Magic numbers', x: ['A bare number like 0.2 or 86400 in the middle of code is a magic number: the reader must guess what it means. Give it a name in capitals at the top of the file.', 'Capitals mean "this never changes". It is a constant by custom.'], c: 'VAT_RATE = 0.2\nSECONDS_PER_DAY = 86400\n\ndef with_vat(price):\n    return price * (1 + VAT_RATE)\n\nprint(with_vat(100))', o: '120.0' },
        { out: 'MAX_TRIES = 3\nfor attempt in range(1, MAX_TRIES + 1):\n    print(attempt)', a: '1\n2\n3', w: ['0\n1\n2', '1\n2\n3\n4', '3'], y: 'range(1, 4) gives 1, 2 and 3.' },
        { q: 'Why write MAX_TRIES = 3 instead of using 3 directly?', a: 'The name explains the number and there is one place to change it', w: ['Python cannot use bare numbers', 'It makes the program faster', 'Capitals are needed in loops'], y: 'Named constants explain and centralise.' },
        { k: 'Renaming safely', x: ['Editors can rename a variable everywhere it is used in one step. This is safer than find and replace, which can hit other words.'] },
        { match: [['VAT_RATE', 'a constant'], ['total_price', 'a clear variable name'], ['0.2 in the middle of code', 'a magic number'], ['is_valid', 'a yes or no function']] },
        { tf: 'Python stops you changing a name written in capitals.', a: false, y: 'Capitals are only a custom that says "do not change this".' },
        { bug: ['TAX = 0.2', 'def with_tax(price):', '    return price * (1 + 0.2)'], a: 2, y: 'The constant exists but is not used. Write (1 + TAX).' },
        { build: 'VAT_RATE = 0.2', p: 'Make a constant called VAT_RATE set to 0.2' }
      ] },
      { t: 'Removing repetition', s: [
        { k: 'Do not repeat yourself', x: ['When the same code appears in several places, a fix in one place gets missed in the others. Pull it into one function or one loop.'], c: 'print("Ada: " + str(9))\nprint("Sam: " + str(7))\nprint("Mia: " + str(8))' },
        { k: 'Data plus a loop', x: ['Often the repeated lines differ only in data. Put the data in a list or dictionary and loop over it.'], c: 'scores = {"Ada": 9, "Sam": 7, "Mia": 8}\nfor name, score in scores.items():\n    print(f"{name}: {score}")', o: 'Ada: 9\nSam: 7\nMia: 8' },
        { out: 'scores = {"Ada": 9, "Sam": 7}\nfor name, score in scores.items():\n    print(f"{name}: {score * 10}")', a: 'Ada: 90\nSam: 70', w: ['Ada: 9\nSam: 7', 'Ada: 90', 'Sam: 70\nAda: 90'], y: 'Each score is shown times 10, in insertion order.' },
        { k: 'A dictionary instead of if chains', x: ['A long if and elif chain that maps one value to another can become a dictionary lookup.'], c: 'def price(size):\n    if size == "S":\n        return 2\n    elif size == "M":\n        return 3\n    elif size == "L":\n        return 4\n\nPRICES = {"S": 2, "M": 3, "L": 4}' },
        { out: 'PRICES = {"S": 2, "M": 3, "L": 4}\nprint(PRICES.get("XL", 0))', a: '0', w: ['4', 'None', 'KeyError'], y: 'get gives the default when the key is missing.' },
        { out: 'PRICES = {"S": 2, "M": 3, "L": 4}\nprint(sum([PRICES[s] for s in ["S", "L", "L"]]))', a: '10', w: ['8', '6', '3'], y: '2 + 4 + 4 is 10.' },
        { q: 'Why is repeated code risky?', a: 'A fix made in one copy is easy to miss in the others', w: ['Python runs it slower', 'It uses too much memory', 'Python refuses to run it'], y: 'One copy means one place to fix.' },
        { q: 'Two blocks look alike now but will change for different reasons. Should you merge them?', a: 'Not always: merging things that only look alike can make code harder to change', w: ['Yes, always', 'Never merge anything', 'Only if they are in one file'], y: 'Remove real repetition, not chance likeness.' },
        { tf: 'An if and elif chain from keys to values can often become a dictionary.', a: true, y: 'A lookup is shorter and easier to extend.' },
        { bug: ['PRICES = {"S": 2, "M": 3}', 'size = "L"', 'print(PRICES[size])'], a: 2, y: '"L" is not a key, so this raises KeyError. Use PRICES.get(size, 0).' },
        { build: 'for name, score in scores.items():', p: 'Loop over the names and scores in the dictionary scores' }
      ] }
    ] },
    { t: 'The standard tools', d: 'Style rules, formatters, linters and checks that run by themselves.', lessons: [
      { t: 'PEP 8 style', s: [
        { k: 'One shared style', x: ['PEP 8 is the official style guide for Python. When everyone follows it, all Python code looks familiar.', 'Key rules: indent with 4 spaces, snake_case for functions and variables, CapWords for classes, CAPITALS for constants.'] },
        { match: [['snake_case', 'functions and variables'], ['CapWords', 'classes'], ['CAPITALS', 'constants'], ['4 spaces', 'one indent level']] },
        { q: 'Which is a PEP 8 name for a class?', a: 'ShoppingBasket', w: ['shopping_basket', 'SHOPPING_BASKET', 'shoppingbasket'], y: 'Classes use CapWords.' },
        { q: 'Which is a PEP 8 name for a function?', a: 'total_price', w: ['TotalPrice', 'totalPrice', 'TOTAL_PRICE'], y: 'Functions use snake_case.' },
        { k: 'Spaces and lines', x: ['Put spaces around = and operators: x = a + b. No space before a bracket in a call: print(x). Keep lines short, 79 characters in PEP 8, though many teams allow 88 or more.', 'Two blank lines between top level functions.'], c: 'def area(w, h):\n    return w * h\n\n\ndef perimeter(w, h):\n    return 2 * (w + h)' },
        { q: 'Which line follows PEP 8?', a: 'total = price * qty', w: ['total=price*qty', 'total= price * qty', 'total =price * qty'], y: 'Spaces around = and around *.' },
        { q: 'How many blank lines go between two top level functions?', a: '2', w: ['0', '1', '4'], y: 'PEP 8 asks for two.' },
        { k: 'Imports', x: ['Imports go at the top of the file, one per line, in three groups: the standard library, then other people\'s packages, then your own modules.'], c: 'import json\nfrom pathlib import Path\n\nimport requests\n\nfrom shop import basket' },
        { tf: 'PEP 8 says to indent with tabs.', a: false, y: 'It says 4 spaces.' },
        { bug: ['class shopping_basket:', '    def __init__(self):', '        self.items = []'], a: 0, y: 'A class name should be CapWords: ShoppingBasket.' },
        { build: 'class ShoppingBasket:', p: 'Start a class with the PEP 8 name for a shopping basket' }
      ] },
      { t: 'Formatters', s: [
        { k: 'Let a tool do it', x: ['A formatter rewrites your code into a standard style by itself, so nobody argues about spaces. Black was the first popular one. ruff format does the same job and is very fast.'], c: '$ ruff format .\n2 files reformatted, 5 files left unchanged' },
        { q: 'What does ruff format change?', a: 'The layout of the code, not what it does', w: ['What the code does', 'The names of functions', 'Which tests run'], y: 'Formatters only change spacing, quotes and line breaks.' },
        { k: 'Before and after', x: ['A formatter adds spaces, picks one kind of quote mark, and splits long lines. The program runs the same.'], c: '# before\nx=[1,2,3]\nname=\'Ada\'\n\n# after ruff format\nx = [1, 2, 3]\nname = "Ada"' },
        { q: 'After ruff format, how is name=\'Ada\' written?', a: 'name = "Ada"', w: ['name=\'Ada\'', 'NAME = "Ada"', 'name = Ada'], y: 'Spaces around =, and double quotes.' },
        { out: 'x=[1,2,3]\nprint(x)', a: '[1, 2, 3]', w: ['[1,2,3]', 'x=[1,2,3]', 'Error'], y: 'Spacing does not change what the code does.' },
        { k: 'Check without changing', x: ['ruff format --check reports files that would change but changes nothing. Teams run this in automatic checks so badly laid out code cannot slip in.'], c: '$ ruff format --check .\nWould reformat: shop/basket.py\n1 file would be reformatted, 6 files already formatted' },
        { q: 'After ruff format --check, has basket.py changed?', a: 'No, --check only reports', w: ['Yes, it was reformatted', 'It was deleted', 'Only its first line'], y: '--check leaves the files alone.' },
        { match: [['ruff format .', 'reformat every file'], ['ruff format --check .', 'report only'], ['black', 'an older popular formatter'], ['formatter', 'changes layout, not behaviour']] },
        { tf: 'A formatter can change what a program prints.', a: false, y: 'It only changes layout.' },
        { fill: '$ ruff format ___ .\nWould reformat: shop/basket.py', a: '--check', w: ['--fix', '--all', '--run'], y: '--check reports without changing anything.' },
        { build: 'ruff format --check .', p: 'Check every file in this folder is formatted, without changing any' }
      ] },
      { t: 'Linters', s: [
        { k: 'A linter', x: ['A linter reads your code and points out likely mistakes and bad habits: unused imports, names that do not exist, and more. ruff check is the most used linter today.', 'Below is the short form of its report, from --output-format concise. By default ruff also shows the code around each problem.'], c: '$ ruff check --output-format concise .\nshop.py:1:8: F401 [*] `os` imported but unused\nshop.py:9:5: F841 Local variable `total` is assigned to but never used\nFound 2 errors.\n[*] 1 fixable with the `--fix` option.' },
        { q: 'In shop.py:1:8, what is the 8?', a: 'The column on line 1', w: ['The number of errors', 'Line 8', 'The rule number'], y: 'File, line, then column.' },
        { q: 'What does F401 report here?', a: 'os is imported but never used', w: ['os is missing', 'Line 401 is wrong', 'os is misspelled'], y: 'The message says imported but unused.' },
        { k: 'Rule codes and fixes', x: ['Each problem has a code, such as F401. Look the code up to learn the rule. Problems marked [*] can be fixed for you with ruff check --fix.'] },
        { q: 'Which problem from that report can ruff fix by itself?', a: 'The unused import of os', w: ['The unused variable total', 'Both', 'Neither'], y: 'Only the line marked [*] is fixable.' },
        { k: 'Linter or formatter', x: ['A formatter changes layout. A linter finds likely bugs and risky code. Most teams use both: ruff format and ruff check.'] },
        { match: [['ruff check', 'finds likely mistakes'], ['ruff format', 'fixes layout'], ['--fix', 'apply safe fixes'], ['F401', 'an unused import']] },
        { q: 'A linter warns: Local variable `total` is assigned to but never used. What is likely?', a: 'You meant to use total, or the line is not needed', w: ['total is spelled wrong in the import', 'Python cannot make variables there', 'The file is too long'], y: 'An unused value often means a bug or dead code.' },
        { bug: ['import os', 'import json', '', 'def load(text):', '    return json.loads(text)'], a: 0, y: 'os is imported but never used, so a linter reports F401.' },
        { tf: 'ruff check --fix can fix every problem it finds.', a: false, y: 'Only problems marked [*] are fixed for you.' },
        { build: 'ruff check --fix .', p: 'Lint every file here and apply the fixes ruff can make' }
      ] },
      { t: 'Settings and automation', s: [
        { k: 'Settings in pyproject.toml', x: ['Tools read their settings from pyproject.toml, so the whole team uses the same ones. Each tool has its own [tool.name] table.'], c: '[tool.ruff]\nline-length = 88\n\n[tool.ruff.lint]\nselect = ["E", "F", "I"]\n\n[tool.pytest.ini_options]\ntestpaths = ["tests"]' },
        { q: 'In those settings, where will pytest look for tests?', a: 'The tests folder', w: ['Every folder', 'pyproject.toml', 'The ruff folder'], y: 'testpaths = ["tests"].' },
        { q: 'What does line-length = 88 set?', a: 'The longest line ruff allows', w: ['The number of files', 'The number of tests', 'How many errors to show'], y: 'Lines past 88 characters will be split or reported.' },
        { k: 'pre-commit', x: ['pre-commit runs tools such as ruff every time you make a git commit. If a check fails, the commit stops until you fix it.'], c: '$ git commit -m "Add basket"\nruff.....................................Passed\nruff-format..............................Failed\n- files were modified by this hook' },
        { q: 'In that output, why did the commit stop?', a: 'The formatter changed files, so they must be checked and added again', w: ['ruff found an unused import', 'git is broken', 'The message was too short'], y: 'ruff-format failed because it reformatted files.' },
        { k: 'CI', x: ['CI, continuous integration, runs your checks on a server for every push or pull request: linter, formatter check, type checker and tests. A red cross means something failed.'], c: '$ ruff check .\n$ ruff format --check .\n$ mypy src\n$ pytest' },
        { match: [['pyproject.toml', 'shared tool settings'], ['pre-commit', 'checks before each commit'], ['CI', 'checks on a server for each push'], ['[tool.ruff]', 'ruff\'s settings table']] },
        { q: 'Why run checks in CI if everyone runs them at home?', a: 'People forget, and CI checks every change the same way', w: ['CI makes code faster', 'Tools only work on servers', 'CI writes the tests'], y: 'Automatic checks never forget.' },
        { tf: 'pre-commit runs its checks when you make a git commit.', a: true, y: 'That is how it gets its name.' },
        { bug: ['[tool.ruff]', 'line-length = "eighty-eight"'], a: 1, y: 'line-length must be a number: 88.' },
        { fill: '[tool.___]\nline-length = 88', a: 'ruff', w: ['pytest', 'project', 'python'], y: 'ruff reads [tool.ruff].' },
        { build: 'line-length = 88', p: 'Set the longest allowed line to 88 in the settings' }
      ] }
    ] }
  ]
});

'use strict';
K.course({
  id: 'python', name: 'Python', badge: 'Py', color: '#3776ab', cm: 'hash',
  blurb: 'Friendly, readable, and everywhere: scripts, data, AI.',
  units: [
    {
      t: 'Hello, Python', d: 'Print text, write comments, do quick maths.',
      tip: ['Python runs your file from top to bottom, one line at a time. The print() function shows a value on the screen.', '> print("Hello, world!")', 'Text is called a string and lives inside quotes. Single or double quotes both work.', 'Anything after a # is a comment. Python ignores it; humans read it.', '> # this line does nothing\n> print(2 + 3)  # prints 5'],
      pairs: [['print()', 'shows a value on screen'], ['#', 'starts a comment'], ['"hi"', 'a string (text)'], ['+', 'adds or joins'], ['**', 'raises to a power']],
      sn: [
        { s: 'Print the text Hello', c: 'print("Hello")', o: 'Hello', w: ['"Hello"', 'print', 'hello'] },
        { s: 'Print the sum of 2 and 3', c: 'print(2 + 3)', o: '5', w: ['2 + 3', '23', '6'] },
        { s: 'Join two strings and print them', c: 'print("py" + "thon")', o: 'python', w: ['py thon', 'py+thon', 'Error'] },
        { c: 'print(2 ** 3)', o: '8', w: ['6', '9', '23'] },
        { c: 'print("ha" * 3)', o: 'hahaha', w: ['ha3', 'ha ha ha', 'Error'] },
        { c: 'print(7 // 2)', o: '3', w: ['3.5', '4', '1'], y: '// is floor division: it drops the remainder.' }
      ],
      bl: [
        { c: '___("Hello")', a: 'print', w: ['echo', 'say', 'printf'] },
        { c: '___ this is a comment', a: '#', w: ['//', '--', '/*'] },
        { c: 'print("Hi" ___ "!")', a: '+', w: ['&', '.', ','], s: 'Join the two strings' }
      ],
      q: [
        { q: 'Which function shows output on the screen?', a: 'print()', w: ['show()', 'echo()', 'write()'] },
        { q: 'What is "hello" in Python?', a: 'A string', w: ['A number', 'A comment', 'A function'] },
        { q: 'What does the % operator give you?', a: 'The remainder of a division', w: ['A percentage', 'A power', 'A comment'] }
      ],
      tf: [['Python ignores everything after a # on a line.', true], ['print("2 + 2") prints 4.', false, 'Inside quotes it is just text, so it prints 2 + 2.'], ['Strings can use single or double quotes.', true]],
      bug: [{ l: ['# greet the user', 'print("Hello)', 'print("Bye")'], b: 1, y: 'The string is missing its closing quote.' }]
    },
    {
      t: 'Variables and types', d: 'Store values, name them, and know their type.',
      tip: ['A variable is a name that points at a value. Create one with =.', '> name = "Ada"\n> age = 36', 'Python works out the type for you: int for whole numbers, float for decimals, str for text, bool for True or False.', 'An f-string drops variables straight into text.', '> print(f"{name} is {age}")'],
      pairs: [['int', 'whole number'], ['float', 'decimal number'], ['str', 'text'], ['bool', 'True or False'], ['=', 'assigns a value']],
      sn: [
        { s: 'Store 5 in a variable named x', c: 'x = 5' },
        { s: 'Create a variable name holding "Ada"', c: 'name = "Ada"' },
        { c: 'x = 4\nx = x + 1\nprint(x)', o: '5', w: ['4', '41', 'x + 1'] },
        { c: 'name = "Kodo"\nprint(f"Hi {name}")', o: 'Hi Kodo', w: ['Hi {name}', 'Hi name', 'f"Hi Kodo"'] },
        { c: 'print(type(3.5).__name__)', o: 'float', w: ['int', 'str', 'decimal'] },
        { s: 'Turn the string "42" into a number', c: 'n = int("42")' },
        { c: 'a = "3"\nb = "4"\nprint(a + b)', o: '34', w: ['7', '12', 'Error'], y: 'Both are strings, so + joins them.' }
      ],
      bl: [
        { c: 'age ___ 30', a: '=', w: ['==', ':', '->'] },
        { c: 'print(___"Total: {total}")', a: 'f', w: ['s', '$', '%'], s: 'Make it an f-string' },
        { c: 'price = ___("9.99")', a: 'float', w: ['int', 'str', 'bool'], s: 'Convert to a decimal number' }
      ],
      q: [
        { q: 'Which is a valid variable name?', a: 'user_name', w: ['2fast', 'user-name', 'class'] },
        { q: 'What type is the value True?', a: 'bool', w: ['str', 'int', 'truth'] },
        { q: 'What does len("code") return?', a: '4', w: ['3', '5', '"code"'] }
      ],
      tf: [['You must declare a variable\'s type before using it in Python.', false, 'Python infers the type from the value.'], ['3 and 3.0 have different types.', true], ['Variable names are case sensitive.', true]],
      bug: [{ l: ['count = 10', 'total = count * 2', 'print(Total)'], b: 2, y: 'Names are case sensitive: Total is not total.' }]
    },
    {
      t: 'Making decisions', d: 'Compare values and branch with if, elif, else.',
      tip: ['An if statement runs its block only when the condition is True. The block is the indented code after the colon.', '> if age >= 18:\n>     print("adult")\n> else:\n>     print("minor")', 'Compare with ==, !=, <, >, <=, >=. Combine with and, or, not.', 'Indentation is not decoration in Python. It is how blocks are defined.'],
      pairs: [['==', 'is equal to'], ['!=', 'is not equal to'], ['elif', 'else, but check another condition'], ['and', 'both must be True'], ['or', 'at least one is True']],
      sn: [
        { c: 'x = 7\nif x > 5:\n    print("big")\nelse:\n    print("small")', o: 'big', w: ['small', 'big small', 'True'] },
        { c: 'print(3 == 3.0)', o: 'True', w: ['False', 'Error', '3'] },
        { c: 'print(not True)', o: 'False', w: ['True', 'None', 'not True'] },
        { c: 'n = 0\nif n:\n    print("yes")\nelse:\n    print("no")', o: 'no', w: ['yes', '0', 'Error'], y: '0 counts as False in a condition.' },
        { s: 'Start an if that checks x is greater than 10', c: 'if x > 10:' },
        { c: 'print(5 > 3 and 2 > 4)', o: 'False', w: ['True', '5', 'Error'] }
      ],
      bl: [
        { c: 'if score >= 50___', a: ':', w: [';', '{', 'then'] },
        { c: 'if x < 0:\n    print("neg")\n___ x == 0:\n    print("zero")', a: 'elif', w: ['else if', 'elseif', 'or'] },
        { c: 'if a ___ b:\n    print("same")', a: '==', w: ['=', '===', 'is equal'] }
      ],
      q: [
        { q: 'How does Python know which lines belong to an if?', a: 'Indentation', w: ['Curly braces', 'Semicolons', 'The word end'] },
        { q: 'Which operator checks "not equal"?', a: '!=', w: ['<>', '=!', '~='] },
        { q: 'What does True or False evaluate to?', a: 'True', w: ['False', 'None', 'Error'] }
      ],
      tf: [['= compares two values.', false, '= assigns. == compares.'], ['An else block needs its own condition.', false], ['An empty string "" counts as False in an if.', true]],
      bug: [{ l: ['age = 20', 'if age >= 18', '    print("adult")'], b: 1, y: 'The if line needs a colon at the end.' }]
    },
    {
      t: 'Loops', d: 'Repeat work with for and while.',
      tip: ['A for loop visits each item in a sequence.', '> for i in range(3):\n>     print(i)   # 0, 1, 2', 'range(n) counts from 0 up to, but not including, n.', 'A while loop keeps going as long as its condition stays True. break leaves a loop early; continue skips to the next round.'],
      pairs: [['for', 'loop over each item'], ['while', 'loop while a condition holds'], ['range(3)', '0, 1, 2'], ['break', 'leave the loop now'], ['continue', 'skip to the next round']],
      sn: [
        { c: 'for i in range(3):\n    print(i, end=" ")', o: '0 1 2', w: ['1 2 3', '0 1 2 3', '3'] },
        { c: 'total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)', o: '6', w: ['3', '123', '0'] },
        { c: 'n = 3\nwhile n > 0:\n    n -= 1\nprint(n)', o: '0', w: ['3', '-1', '1'] },
        { s: 'Loop over the numbers 0 to 4', c: 'for i in range(5):' },
        { c: 'for c in "abc":\n    if c == "b":\n        break\n    print(c)', o: 'a', w: ['ab', 'abc', 'ac'] },
        { c: 'print(list(range(2, 5)))', o: '[2, 3, 4]', w: ['[2, 3, 4, 5]', '[2, 5]', '[3, 4]'] }
      ],
      bl: [
        { c: 'for item ___ items:\n    print(item)', a: 'in', w: ['of', 'from', ':'] },
        { c: '___ x < 10:\n    x += 1', a: 'while', w: ['for', 'loop', 'until'] },
        { c: 'for i in ___(10):\n    print(i)', a: 'range', w: ['count', 'loop', 'len'] }
      ],
      q: [
        { q: 'How many times does for i in range(4) run?', a: '4', w: ['3', '5', 'Forever'] },
        { q: 'What does continue do?', a: 'Skips to the next loop round', w: ['Ends the loop', 'Ends the program', 'Restarts the loop from 0'] },
        { q: 'What is x += 1 short for?', a: 'x = x + 1', w: ['x == x + 1', 'x = 1', 'x + 1 = x'] }
      ],
      tf: [['range(5) includes the number 5.', false, 'It stops just before 5.'], ['A while loop can run forever if its condition never becomes False.', true], ['You can loop directly over the characters of a string.', true]],
      bug: [{ l: ['i = 0', 'while i < 3:', '    print(i)'], b: 2, y: 'i never changes, so the loop never ends. It needs i += 1.' }]
    },
    {
      t: 'Functions', d: 'Package code behind a name and reuse it.',
      tip: ['Define a function with def. Parameters go in the brackets, and return hands a value back.', '> def double(n):\n>     return n * 2\n>\n> print(double(4))   # 8', 'A function without return gives back None.', 'Parameters can have default values.', '> def greet(name="friend"):\n>     print("Hi", name)'],
      pairs: [['def', 'defines a function'], ['return', 'sends a value back'], ['parameter', 'input name in the definition'], ['argument', 'value passed in a call'], ['None', 'the "nothing" value']],
      sn: [
        { c: 'def add(a, b):\n    return a + b\nprint(add(2, 5))', o: '7', w: ['25', 'a + b', 'None'] },
        { c: 'def hi(name="you"):\n    return "Hi " + name\nprint(hi())', o: 'Hi you', w: ['Hi name', 'Hi ', 'Error'] },
        { c: 'def f():\n    pass\nprint(f())', o: 'None', w: ['0', 'pass', 'Error'] },
        { s: 'Define a function named greet with no parameters', c: 'def greet():' },
        { s: 'Return x times 2', c: 'return x * 2' },
        { c: 'def sq(n):\n    return n * n\nprint(sq(3) + sq(2))', o: '13', w: ['25', '10', '94'] }
      ],
      bl: [
        { c: '___ area(w, h):\n    return w * h', a: 'def', w: ['func', 'function', 'fn'] },
        { c: 'def twice(n):\n    ___ n * 2', a: 'return', w: ['print', 'give', 'yield back'] },
        { c: 'def greet(name___"friend"):\n    print(name)', a: '=', w: [':', '==', '->'], s: 'Give name a default value' }
      ],
      q: [
        { q: 'What does a function return if it has no return statement?', a: 'None', w: ['0', 'False', 'An error'] },
        { q: 'In add(2, 3), what are 2 and 3?', a: 'Arguments', w: ['Parameters', 'Returns', 'Keywords'] },
        { q: 'Where can a variable created inside a function be used?', a: 'Only inside that function', w: ['Anywhere in the file', 'In every file', 'Only in loops'] }
      ],
      tf: [['A function must always take at least one parameter.', false], ['Code after return in the same block does not run.', true], ['You can call a function many times.', true]],
      bug: [{ l: ['def area(w, h):', '    w * h', 'print(area(2, 3))'], b: 1, y: 'The result is computed but never returned, so it prints None.' }]
    },
    {
      t: 'Lists and dictionaries', d: 'Keep many values together.',
      tip: ['A list is an ordered, changeable collection. Indexes start at 0.', '> nums = [10, 20, 30]\n> nums.append(40)\n> print(nums[0])   # 10', 'A dictionary maps keys to values.', '> ages = {"ada": 36}\n> ages["alan"] = 41', 'Negative indexes count from the end: nums[-1] is the last item.'],
      pairs: [['[1, 2]', 'a list'], ['{"a": 1}', 'a dictionary'], ['append()', 'add to the end of a list'], ['len()', 'number of items'], ['nums[-1]', 'the last item']],
      sn: [
        { c: 'a = [5, 6, 7]\nprint(a[1])', o: '6', w: ['5', '7', '[6]'] },
        { c: 'a = [1, 2]\na.append(3)\nprint(len(a))', o: '3', w: ['2', '[1, 2, 3]', '6'] },
        { c: 'd = {"x": 1, "y": 2}\nprint(d["y"])', o: '2', w: ['1', 'y', '"y"'] },
        { c: 'a = [3, 1, 2]\na.sort()\nprint(a)', o: '[1, 2, 3]', w: ['[3, 1, 2]', '[3, 2, 1]', 'None'] },
        { s: 'Add 9 to the end of the list nums', c: 'nums.append(9)' },
        { c: 'print([1, 2, 3][-1])', o: '3', w: ['1', '2', 'Error'] },
        { c: 'print([n * 2 for n in [1, 2, 3]])', o: '[2, 4, 6]', w: ['[1, 2, 3, 1, 2, 3]', '[1, 4, 9]', '12'] }
      ],
      bl: [
        { c: 'first = items[___]', a: '0', w: ['1', 'first', '-0'], s: 'Get the first item' },
        { c: 'user = {"name"___ "Ada"}', a: ':', w: ['=', '=>', ','] },
        { c: 'if "x" ___ letters:\n    print("found")', a: 'in', w: ['of', 'inside', 'has'] }
      ],
      q: [
        { q: 'What index does the first item of a list have?', a: '0', w: ['1', '-1', 'first'] },
        { q: 'How do you look up a value in a dictionary?', a: 'By its key', w: ['By its position', 'By its type', 'By its length'] },
        { q: 'Which creates an empty list?', a: '[]', w: ['{}', '()', 'list[]'] }
      ],
      tf: [['Lists can hold values of different types.', true], ['Dictionary keys must be unique.', true], ['a[3] is valid for a list with three items.', false, 'Valid indexes are 0, 1 and 2.']],
      bug: [{ l: ['nums = [1, 2, 3]', 'nums.add(4)', 'print(nums)'], b: 1, y: 'Lists use append(), not add().' }]
    }
  ]
});

'use strict';
K.course({
  id: 'ruby', name: 'Ruby', badge: 'Rb', color: '#cc342d', cm: 'hash',
  blurb: 'Designed for programmer happiness. Home of Rails.',
  units: [
    {
      t: 'Hello, Ruby', d: 'puts, print, and expressions.',
      tip: ['puts prints a value and a newline. Brackets around arguments are optional.', '> puts "Hello, world!"', 'print does the same without the newline. p shows a value the way Ruby sees it, quotes included.', 'Comments start with #. No semicolons are needed.'],
      pairs: [['puts', 'prints with a newline'], ['print', 'prints without a newline'], ['#', 'starts a comment'], ['p', 'prints the raw value'], ['**', 'raises to a power']],
      sn: [
        { s: 'Print the text Hello', c: 'puts "Hello"', o: 'Hello', w: ['"Hello"', 'puts', 'hello'] },
        { s: 'Print the sum of 2 and 6', c: 'puts 2 + 6', o: '8', w: ['26', '2 + 6', '12'] },
        { c: 'puts "ha" * 3', o: 'hahaha', w: ['ha3', 'ha ha ha', 'Error'] },
        { c: 'puts 7 / 2', o: '3', w: ['3.5', '4', '1'] },
        { c: 'puts 2 ** 5', o: '32', w: ['10', '25', '7'] },
        { c: 'print "a"\nprint "b"', o: 'ab', w: ['a b', 'a then b on a new line', 'b'] }
      ],
      bl: [
        { c: '___ "Hi"', a: 'puts', w: ['echo', 'say', 'printf!'] },
        { c: '___ this is a comment', a: '#', w: ['//', '--', '/*'] },
        { c: 'puts "Hi" ___ "!"', a: '+', w: ['.', '&', ','], s: 'Join the two strings' }
      ],
      q: [
        { q: 'What is the difference between puts and print?', a: 'puts adds a newline', w: ['print is faster', 'puts only prints numbers', 'There is none'] },
        { q: 'Who created Ruby?', a: 'Yukihiro Matsumoto', w: ['Guido van Rossum', 'Brendan Eich', 'James Gosling'] },
        { q: 'What does 7 % 2 give?', a: '1', w: ['3', '3.5', '0'] }
      ],
      tf: [['Ruby needs brackets around method arguments.', false], ['# starts a comment.', true], ['Ruby statements must end with a semicolon.', false]],
      bug: [{ l: ['# greet', 'puts "Hi', 'puts "Bye"'], b: 1, y: 'The string is missing its closing quote.' }]
    },
    {
      t: 'Variables and types', d: 'Everything is an object.',
      tip: ['Assign with =. No type declarations.', '> name = "Ada"\n> age = 36', 'Insert values into double-quoted strings with #{}.', '> puts "#{name} is #{age}"', 'Every value is an object with methods, even numbers.', '> 5.even?        # false\n> "hi".upcase    # "HI"\n> 3.7.round      # 4', 'A symbol such as :name is a lightweight, unchangeable label, often used as a hash key.'],
      pairs: [['#{x}', 'inserts x into a string'], [':name', 'a symbol'], ['nil', 'no value'], ['.class', 'tells you the type'], ['.to_i', 'converts to an integer']],
      sn: [
        { s: 'Store 5 in x', c: 'x = 5' },
        { s: 'Store "Ada" in name', c: 'name = "Ada"' },
        { c: 'x = 4\nx += 3\nputs x', o: '7', w: ['43', '4', '3'] },
        { c: 'n = "Kodo"\nputs "Hi #{n}"', o: 'Hi Kodo', w: ['Hi #{n}', 'Hi n', 'HiKodo'] },
        { c: 'puts "code".length', o: '4', w: ['3', '5', 'code'] },
        { c: 'puts "hi".upcase', o: 'HI', w: ['hi', 'Hi', 'upcase'] },
        { c: 'puts "12".to_i + 1', o: '13', w: ['121', '12', 'Error'] }
      ],
      bl: [
        { c: 'puts "Total: ___{total}"', a: '#', w: ['$', '%', '@'] },
        { c: 'count = "42".___', a: 'to_i', w: ['int', 'to_int!', 'number'], s: 'Convert to an integer' },
        { c: 'puts 3.7.___   # prints 4', a: 'round', w: ['int', 'ceil_down', 'whole'] }
      ],
      q: [
        { q: 'What is nil?', a: 'Ruby\'s "nothing" value', w: ['The number zero', 'An empty string', 'An error'] },
        { q: 'Which strings interpolate #{}?', a: 'Double-quoted strings', w: ['Single-quoted strings', 'Both', 'Neither'] },
        { q: 'What does 5.class return?', a: 'Integer', w: ['int', 'Number', 'Fixnum5'] }
      ],
      tf: [['Numbers are objects in Ruby.', true], ['You must declare a variable\'s type.', false], ['Only nil and false are falsy in Ruby.', true]],
      bug: [{ l: ['name = "Ada"', 'age = 36', "puts 'Hi #{name}'"], b: 2, y: 'Single quotes do not interpolate. Use double quotes.' }]
    },
    {
      t: 'Conditions', d: 'if, unless, and truthiness.',
      tip: ['Blocks end with the word end. No brackets or colons needed.', '> if age >= 18\n>   puts "adult"\n> elsif age >= 13\n>   puts "teen"\n> else\n>   puts "child"\n> end', 'unless is the opposite of if. Short conditions can trail the statement.', '> puts "empty" if list.empty?\n> puts "ok" unless error', 'Only nil and false are falsy. 0 and "" are truthy.'],
      pairs: [['elsif', 'check another condition'], ['unless', 'if not'], ['end', 'closes a block'], ['&&', 'and'], ['.empty?', 'a method that returns true or false']],
      sn: [
        { c: 'x = 3\nif x > 5\n  puts "big"\nelse\n  puts "small"\nend', o: 'small', w: ['big', 'false', '3'] },
        { c: 'puts "yes" if 0', o: 'yes', w: ['Nothing', '0', 'Error'], y: '0 is truthy in Ruby.' },
        { c: 'n = 12\nputs n.even? ? "even" : "odd"', o: 'even', w: ['odd', 'true', '12'] },
        { c: 'puts "go" unless false', o: 'go', w: ['Nothing', 'false', 'Error'] },
        { c: 'puts 3 == 3.0', o: 'true', w: ['false', '3', 'Error'] },
        { s: 'Print hi only when ready is true', c: 'puts "hi" if ready' }
      ],
      bl: [
        { c: 'if x < 0\n  puts "neg"\n___ x == 0\n  puts "zero"\nend', a: 'elsif', w: ['elif', 'else if', 'elseif'] },
        { c: 'if ready\n  puts "go"\n___', a: 'end', w: ['}', 'fi', 'done'] },
        { c: 'puts "closed" ___ open', a: 'unless', w: ['if not only', 'except', 'until'], s: 'Print when open is false' }
      ],
      q: [
        { q: 'Which values are falsy in Ruby?', a: 'nil and false', w: ['0 and ""', 'nil, false and 0', 'Only false'] },
        { q: 'What closes an if block?', a: 'end', w: ['}', 'endif', 'fi'] },
        { q: 'What does a method name ending in ? usually return?', a: 'true or false', w: ['A string', 'nil always', 'An array'] }
      ],
      tf: [['0 is falsy in Ruby.', false], ['unless x runs when x is falsy.', true], ['Ruby spells it elsif, not elseif.', true]],
      bug: [{ l: ['x = 5', 'if x > 3', '  puts "big"', 'puts "done"'], b: 3, y: 'The if block is never closed. It needs an end before this line.' }]
    },
    {
      t: 'Loops and blocks', d: 'times, each, and the block syntax.',
      tip: ['Rubyists rarely write for loops. They call methods that take a block.', '> 3.times { puts "hi" }\n> [1, 2, 3].each { |n| puts n }', 'A block sits in braces, or between do and end for several lines. Its parameters go between pipes.', '> names.each do |name|\n>   puts name\n> end', 'Ranges: 1..3 includes 3, 1...3 stops before it. while and until exist too.'],
      pairs: [['.times', 'repeat n times'], ['.each', 'visit every item'], ['|n|', 'a block parameter'], ['do ... end', 'a multi-line block'], ['1..3', '1, 2, 3']],
      sn: [
        { c: '3.times { print "x" }', o: 'xxx', w: ['x', '3', 'x3'] },
        { c: '[1, 2, 3].each { |n| print n }', o: '123', w: ['6', '[1, 2, 3]', '1'] },
        { c: 't = 0\n(1..4).each { |n| t += n }\nputs t', o: '10', w: ['4', '1234', '6'] },
        { c: 'n = 1\nn *= 2 while n < 10\nputs n', o: '16', w: ['8', '10', '32'] },
        { c: 'puts (1...4).to_a.length', o: '3', w: ['4', '2', '1'], y: 'Three dots exclude the end value.' },
        { s: 'Print hi five times', c: '5.times { puts "hi" }' },
        { s: 'Print every item of names', c: 'names.each { |n| puts n }' }
      ],
      bl: [
        { c: '[1, 2].___ { |n| puts n }', a: 'each', w: ['for', 'loop', 'every'] },
        { c: 'names.each do ___name___\n  puts name\nend', a: '|', w: ['(', ':', '$'] },
        { c: '4.___ { puts "again" }', a: 'times', w: ['repeat', 'loop', 'x'] }
      ],
      q: [
        { q: 'What is a block?', a: 'A chunk of code passed to a method', w: ['A kind of variable', 'A file', 'A class'] },
        { q: 'What does 1...5 include?', a: '1, 2, 3, 4', w: ['1, 2, 3, 4, 5', '2, 3, 4', '1 and 5'] },
        { q: 'What does until x do?', a: 'Loops while x is falsy', w: ['Loops while x is truthy', 'Runs once', 'Waits x seconds'] }
      ],
      tf: [['5.times runs its block five times.', true], ['Block parameters go between | characters.', true], ['{ } and do...end are both ways to write a block.', true]],
      bug: [{ l: ['[1, 2, 3].each do |n|', '  puts n', '}'], b: 2, y: 'A do block is closed with end, not }.' }]
    },
    {
      t: 'Methods', d: 'def, implicit return, and symbols.',
      tip: ['Define a method with def and close it with end.', '> def add(a, b)\n>   a + b\n> end', 'The last expression is returned automatically. return is only needed to leave early.', 'Parameters can have defaults, and can be named with keywords.', '> def greet(name = "friend")\n>   "Hi #{name}"\n> end', 'By convention, methods ending in ? return true or false, and methods ending in ! change the object in place.'],
      pairs: [['def', 'defines a method'], ['end', 'closes the method'], ['implicit return', 'the last expression is the result'], ['name?', 'a yes/no method'], ['name!', 'changes the object in place']],
      sn: [
        { c: 'def sq(n)\n  n * n\nend\nputs sq(6)', o: '36', w: ['12', '66', '6'] },
        { c: 'def hi(name = "you")\n  "Hi #{name}"\nend\nputs hi', o: 'Hi you', w: ['Hi name', 'Hi ', 'Error'] },
        { c: 'def big?(n)\n  n > 10\nend\nputs big?(3)', o: 'false', w: ['true', '3', 'nil'] },
        { c: 's = "hi"\ns.upcase!\nputs s', o: 'HI', w: ['hi', 'Hi', 'nil'] },
        { s: 'Start a method named greet', c: 'def greet' },
        { c: 'def add(a, b)\n  a + b\nend\nputs add(2, 5) * 2', o: '14', w: ['7', '12', '25'] }
      ],
      bl: [
        { c: '___ area(w, h)\n  w * h\nend', a: 'def', w: ['func', 'function', 'fn'] },
        { c: 'def twice(n)\n  n * 2\n___', a: 'end', w: ['}', 'done', 'return'] },
        { c: 'def greet(name ___ "friend")\n  puts name\nend', a: '=', w: [':', '==', '->'], s: 'Give name a default value' }
      ],
      q: [
        { q: 'What does a Ruby method return by default?', a: 'The value of its last expression', w: ['nil always', '0', 'true'] },
        { q: 'What does a ! at the end of a method name suggest?', a: 'It modifies the object in place', w: ['It is private', 'It can fail', 'It is deprecated'] },
        { q: 'Do you need brackets to call a method with no arguments?', a: 'No', w: ['Yes', 'Only in classes', 'Only for puts'] }
      ],
      tf: [['Ruby methods need an explicit return statement.', false], ['A method can have default parameter values.', true], ['Method names can end with a question mark.', true]],
      bug: [{ l: ['def half(n)', '  n / 2', 'puts half(8)'], b: 2, y: 'The method is never closed with end.' }]
    },
    {
      t: 'Arrays, hashes and classes', d: 'Collections and objects.',
      tip: ['Arrays are ordered lists. << appends.', '> nums = [1, 2]\n> nums << 3\n> nums.map { |n| n * 2 }      # [2, 4, 6]\n> nums.select { |n| n > 1 }   # [2, 3]', 'A hash maps keys to values. Symbols make tidy keys.', '> user = { name: "Ada", age: 36 }\n> puts user[:name]', 'A class defines objects. initialize is the constructor, and instance variables start with @.', '> class Dog\n>   def initialize(name)\n>     @name = name\n>   end\n> end\n> Dog.new("Rex")'],
      pairs: [['<<', 'appends to an array'], ['.map', 'transforms every item'], ['.select', 'keeps items that pass a test'], ['user[:name]', 'reads a hash value'], ['@name', 'an instance variable']],
      sn: [
        { c: 'a = [5, 6, 7]\nputs a[1]', o: '6', w: ['5', '7', '1'] },
        { c: 'a = [1, 2]\na << 3\nputs a.length', o: '3', w: ['2', '6', '123'] },
        { c: 'p [1, 2, 3].map { |n| n * 2 }', o: '[2, 4, 6]', w: ['[1, 2, 3]', '6', '[1, 4, 9]'] },
        { c: 'puts [1, 2, 3, 4].select { |n| n > 2 }.length', o: '2', w: ['4', '3', '7'] },
        { c: 'u = { name: "Ada", age: 36 }\nputs u[:name]', o: 'Ada', w: ['36', 'name', 'nil'] },
        { c: 'class Dog\n  def initialize(n)\n    @n = n\n  end\n  def name\n    @n\n  end\nend\nputs Dog.new("Rex").name', o: 'Rex', w: ['Dog', 'n', 'nil'] },
        { s: 'Append 9 to the array nums', c: 'nums << 9' }
      ],
      bl: [
        { c: 'first = items[___]', a: '0', w: ['1', 'first', '-0'] },
        { c: 'user = { name___ "Ada" }', a: ':', w: ['=', '->', ','] },
        { c: 'class Cat\n  def ___(name)\n    @name = name\n  end\nend', a: 'initialize', w: ['constructor', 'init', 'new'] }
      ],
      q: [
        { q: 'How do you create a new Dog object?', a: 'Dog.new', w: ['new Dog()', 'Dog()', 'Dog.create!'] },
        { q: 'What does a[-1] give?', a: 'The last element', w: ['An error', 'nil', 'The first element'] },
        { q: 'What does an instance variable start with?', a: '@', w: ['$', '_', 'self.'] }
      ],
      tf: [['Array indexes start at 0.', true], ['map changes the original array.', false, 'It returns a new one.'], ['Hash keys can be symbols.', true]],
      bug: [{ l: ['class Dog', '  def initialize(name)', '    name = name', '  end', 'end'], b: 2, y: 'The instance variable needs an @: @name = name.' }]
    }
  ]
});

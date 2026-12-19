'use strict';
K.section('ruby', {
  t: 'Data and algorithms', d: 'Nested data, picking the right collection, sorting, reducing, recursion and how fast code runs.',
  units: [
    { t: 'Nested data', d: 'Lists inside lists, and hashes inside lists and hashes.', lessons: [
      { t: 'Lists inside lists', s: [
        { k: 'An array of arrays', x: ['An array can hold other arrays. A grid of rows is often stored this way: one inner array per row.'], c: 'grid = [[1, 2, 3], [4, 5, 6]]\nputs grid.length\nputs grid[0].length\np grid[1]', o: '2\n3\n[4, 5, 6]' },
        { out: 'grid = [[1, 2], [3, 4], [5, 6]]\nputs grid.length', a: '3', w: ['6', '2', '1'], y: 'The outer array holds three rows.' },
        { out: 'grid = [[1, 2], [3, 4], [5, 6]]\np grid[2]', a: '[5, 6]', w: ['[3, 4]', '5', '[[5, 6]]'], y: 'Index 2 is the third row.' },
        { k: 'Two indexes', x: ['The first index picks the row. The second picks a value inside that row.'], c: 'grid = [[1, 2, 3], [4, 5, 6]]\nputs grid[1][2]\nputs grid[0][0]', o: '6\n1' },
        { out: 'grid = [[1, 2, 3], [4, 5, 6]]\nputs grid[1][0]', a: '4', w: ['2', '1', '5'], y: 'Row 1 is [4, 5, 6], and its index 0 is 4.' },
        { out: 'board = [["X", "O"], ["O", "X"]]\nputs board[0][1]', a: 'O', w: ['X', 'XO', 'nil'], y: 'Row 0 is ["X", "O"], and index 1 in it is "O".' },
        { out: 'grid = [[1, 2, 3], [4, 5, 6]]\nputs grid[-1][-1]', a: '6', w: ['1', '3', '4'], y: 'The last row, then the last value in it.' },
        { k: 'Changing one value', x: ['Pick the row and the position, then use =. Only that one value changes.'], c: 'board = [[" ", " "], [" ", " "]]\nboard[1][0] = "X"\np board', o: '[[" ", " "], ["X", " "]]' },
        { out: 'grid = [[1, 2], [3, 4]]\ngrid[0][1] = 9\np grid', a: '[[1, 9], [3, 4]]', w: ['[[9, 2], [3, 4]]', '[[1, 2], [9, 4]]', '[[1, 9], [9, 4]]'], y: 'Row 0, position 1 was the 2.' },
        { q: 'In grid[2][5], what does the 2 pick?', a: 'The row', w: ['The value in the row', 'How many rows there are', 'The column count'], y: 'The first index picks the inner array, the row.' },
        { bug: ['grid = [[1, 2], [3, 4]]', 'puts grid[1, 0]'], a: 1, y: 'Use two pairs of square brackets: grid[1][0].' },
        { build: 'board[1][0] = "X"', p: 'Put "X" in row 1, position 0 of board' }
      ] },
      { t: 'Going through a grid', s: [
        { k: 'Each row', x: ['each on a grid gives one row, an array, on each turn. join turns a row into one line of text.'], c: 'grid = [[1, 2, 3], [4, 5, 6]]\ngrid.each { |row| puts row.join(" ") }', o: '1 2 3\n4 5 6' },
        { out: 'grid = [[1, 2], [3, 4]]\ngrid.each { |row| puts row.join("-") }', a: '1-2\n3-4', w: ['1-2-3-4', '1\n2\n3\n4', '1-3\n2-4'], y: 'Each row is joined with dashes and printed on its own line.' },
        { out: 'board = [["X", "O"], ["O", "X"]]\nboard.each { |row| puts row.join }', a: 'XO\nOX', w: ['XOOX', 'X O\nO X', 'XO'], y: 'join with nothing in the brackets glues the values with no gap.' },
        { k: 'A loop inside a loop', x: ['To reach every single value, put an each inside an each. The inner loop runs all the way through for every turn of the outer one.', 'puts with nothing after it just ends the line.'], c: 'grid = [[1, 2], [3, 4]]\ngrid.each do |row|\n  row.each { |n| print n * 10, " " }\n  puts\nend', o: '10 20 \n30 40 ' },
        { out: 'grid = [[1, 2], [3, 4]]\ntotal = 0\ngrid.each do |row|\n  row.each { |n| total += n }\nend\nputs total', a: '10', w: ['4', '3', '7'], y: '1 + 2 + 3 + 4 is 10.' },
        { q: 'A grid has 3 rows of 4 values. How many times does the inner block run?', a: '12', w: ['3', '4', '7'], y: 'The inner loop runs 4 times for each of the 3 rows.' },
        { k: 'map on rows and flatten', x: ['map on a grid works row by row. flatten turns a nested array into one flat array, which is handy when you just need all the values.'], c: 'grid = [[1, 2, 3], [4, 5, 6]]\np grid.map { |row| row.sum }\np grid.flatten\nputs grid.flatten.max', o: '[6, 15]\n[1, 2, 3, 4, 5, 6]\n6' },
        { out: 'grid = [[5, 1], [2, 8]]\np grid.map { |row| row.max }', a: '[5, 8]', w: ['[8]', '[5, 1, 2, 8]', '8'], y: 'map gives one answer per row: the biggest value in each.' },
        { out: 'grid = [[5, 1], [2, 8]]\nputs grid.flatten.sum', a: '16', w: ['[6, 10]', '8', '4'], y: 'flatten gives [5, 1, 2, 8], which adds up to 16.' },
        { fill: 'p [[1, 2], [3]].___', p: 'Make this print [1, 2, 3]', a: 'flatten', w: ['join', 'sum', 'sort'], y: 'flatten removes the inner brackets.' },
        { build: 'puts row.join(" ")', p: 'Print the array row as one line, with spaces between the values' }
      ] },
      { t: 'Records', s: [
        { k: 'An array of hashes', x: ['Real data is often a list of records: one hash per person, product or order, all with the same keys.'], c: 'people = [\n  { name: "Ada", age: 9 },\n  { name: "Sam", age: 7 },\n  { name: "Mia", age: 11 }\n]\nputs people[1][:name]', o: 'Sam' },
        { out: 'puts people[2][:age]', p: 'people is the array from the card. What does this print?', a: '11', w: ['9', 'Mia', '7'], y: 'people[2] is Mia\'s hash, and its :age is 11.' },
        { out: 'puts people.length', p: 'people is the array from the card. What does this print?', a: '3', w: ['6', '2', '1'], y: 'There are three hashes in the array.' },
        { k: 'Working with records', x: ['map, select and max_by work on records just as on numbers. The block takes one hash and reads its keys.'], c: 'names = people.map { |person| person[:name] }\np names\nolder = people.select { |person| person[:age] > 8 }\nputs older.length', o: '["Ada", "Sam", "Mia"]\n2' },
        { out: 'puts people.max_by { |person| person[:age] }[:name]', p: 'people is the array from the first card. What does this print?', a: 'Mia', w: ['Ada', '11', 'Sam'], y: 'Mia has the highest age, and [:name] reads her name.' },
        { out: 'ages = people.map { |person| person[:age] }\nputs ages.sum', p: 'people is the array from the first card. What does this print?', a: '27', w: ['3', '11', '[9, 7, 11]'], y: '9 + 7 + 11 is 27.' },
        { out: 'young = people.find { |person| person[:age] < 8 }\nputs young[:name]', p: 'people is the array from the first card. What does this print?', a: 'Sam', w: ['Ada', 'Mia', '7'], y: 'Sam is the only one under 8.' },
        { q: 'Why store each person as a hash and not as an array like ["Ada", 9]?', a: 'The keys say what each value means', w: ['Hashes are always faster', 'Arrays cannot hold strings and numbers together', 'Only hashes can go inside arrays'], y: 'person[:age] is clearer than person[1].' },
        { bug: ['people = [{ name: "Ada", age: 9 }]', 'puts people[:name]'], a: 1, y: 'people is an array. Pick the record first: people[0][:name].' },
        { build: 'puts people[1][:name]', p: 'Print the name of the second person in people' }
      ] },
      { t: 'Hashes of arrays, and dig', s: [
        { k: 'A hash of arrays', x: ['A hash value can be an array. This suits grouping: one key per group, holding a list.'], c: 'teams = { red: ["Ada", "Sam"], blue: ["Mia"] }\nteams[:blue] << "Leo"\nputs teams[:red].length\np teams[:blue]', o: '2\n["Mia", "Leo"]' },
        { out: 'teams = { red: ["Ada", "Sam"], blue: ["Mia"] }\nputs teams[:red][1]', a: 'Sam', w: ['Ada', 'Mia', 'red'], y: 'teams[:red] is ["Ada", "Sam"], and index 1 is Sam.' },
        { out: 'teams = { red: ["Ada", "Sam"], blue: ["Mia"] }\nputs teams.values.flatten.length', a: '3', w: ['2', '1', '4'], y: 'values gives [["Ada", "Sam"], ["Mia"]], and flatten gives three names.' },
        { k: 'A hash inside a hash', x: ['A hash value can be another hash. Chain the square brackets to reach inside.'], c: 'user = { name: "Ada", address: { city: "Leeds", code: "LS1" } }\nputs user[:address][:city]', o: 'Leeds' },
        { out: 'user = { name: "Ada", address: { city: "Leeds", code: "LS1" } }\nputs user[:address][:code]', a: 'LS1', w: ['Leeds', 'address', 'nil'], y: 'user[:address] is the inner hash, and its :code is LS1.' },
        { k: 'dig', x: ['If a middle key is missing, chained brackets fail: user[:job] is nil, and nil[:title] raises a NoMethodError.', 'dig follows the keys one by one and gives nil as soon as one is missing.'], c: 'user = { name: "Ada", address: { city: "Leeds" } }\nputs user.dig(:address, :city)\np user.dig(:job, :title)', o: 'Leeds\nnil' },
        { out: 'order = { items: { tea: 2 } }\nputs order.dig(:items, :tea)', a: '2', w: ['nil', 'tea', 'items'], y: 'dig goes into :items, then :tea.' },
        { out: 'order = { items: { tea: 2 } }\np order.dig(:delivery, :date)', a: 'nil', w: ['An error', '2', '{}'], y: ':delivery is missing, so dig stops and gives nil.' },
        { q: 'What does user[:job][:title] do when user has no :job key?', a: 'Raises a NoMethodError, because user[:job] is nil', w: ['Gives nil', 'Gives an empty string', 'Adds the :job key'], y: 'nil has no [] method. dig avoids this.' },
        { tf: 'dig also works on arrays, taking an index at each level.', a: true, y: 'For example [[1, 2], [3, 4]].dig(1, 0) gives 3.' },
        { build: 'city = user.dig(:address, :city)', p: 'Safely read the city inside the address of user and store it in city' }
      ] }
    ] },
    { t: 'Choosing a collection', d: 'Shortcuts and tools for grouping, counting and checking collections.', lessons: [
      { t: 'The & shortcut', s: [
        { k: 'A shorter block', x: ['When a block only calls one method on each value, Ruby has a shortcut. Write & and the method name as a symbol in the brackets.'], c: 'words = ["tea", "jam"]\np words.map { |w| w.upcase }\np words.map(&:upcase)', o: '["TEA", "JAM"]\n["TEA", "JAM"]' },
        { out: 'p ["ada", "sam"].map(&:capitalize)', a: '["Ada", "Sam"]', w: ['["ADA", "SAM"]', '["ada", "sam"]', '"Ada Sam"'], y: '&:capitalize calls capitalize on every value.' },
        { out: 'p [1, 2, 3, 4].select(&:even?)', a: '[2, 4]', w: ['[1, 3]', 'true', '[1, 2, 3, 4]'], y: 'select keeps the values where even? gives true.' },
        { out: 'puts [1, 2, 3, 5].count(&:odd?)', a: '3', w: ['1', '2', '4'], y: '1, 3 and 5 are odd.' },
        { k: 'When it fits', x: ['The shortcut only works when the block is just one method call with no arguments. Anything more needs a full block.'], c: 'words.map(&:length)          # fine\nwords.map { |w| w.length + 1 }  # needs a block' },
        { q: 'Which can be written with the & shortcut?', a: 'nums.map { |n| n.to_s }', w: ['nums.map { |n| n * 2 }', 'nums.select { |n| n > 3 }', 'nums.map { |n| n.round(2) }'], y: 'Only to_s is a single method with no arguments.' },
        { tf: 'words.map(&:upcase) gives the same array as words.map { |w| w.upcase }.', a: true, y: 'The shortcut is just a shorter way to write that block.' },
        { fill: 'p ["a", "b"].map(___upcase)', a: '&:', w: [':&', '&', '|:'], y: 'An ampersand then a symbol: &:upcase.' },
        { bug: ['nums = [1, 2, 3]', 'p nums.map(&:+ 1)'], a: 1, y: 'The shortcut cannot take an argument. Use a block: nums.map { |n| n + 1 }.' },
        { build: 'loud = words.map(&:upcase)', p: 'Store every word in words in capitals in loud, using the & shortcut' }
      ] },
      { t: 'uniq and tally', s: [
        { k: 'uniq', x: ['uniq gives a new array with each value only once. The first time each value appears decides its place.'], c: 'p [3, 1, 3, 2, 1].uniq', o: '[3, 1, 2]' },
        { out: 'p ["red", "blue", "red"].uniq', a: '["red", "blue"]', w: ['["blue", "red"]', '["red"]', '["red", "blue", "red"]'], y: 'The second red is dropped, and the order of first appearance stays.' },
        { out: 'puts "a b a c b a".split.uniq.length', a: '3', w: ['6', '2', '4'], y: 'There are three different letters: a, b and c.' },
        { k: 'tally', x: ['tally counts how many times each value appears and gives back a hash of value to count. It does the Hash.new(0) loop for you.'], c: 'counts = "red blue red red".split.tally\nputs counts["red"]\nputs counts["blue"]\nputs counts.length', o: '3\n1\n2' },
        { out: 'counts = [1, 2, 2, 3, 2].tally\nputs counts[2]', a: '3', w: ['2', '1', '5'], y: 'The value 2 appears three times.' },
        { out: 'counts = ["cat", "dog", "cat"].tally\np counts["fish"]', a: 'nil', w: ['0', 'An error', '"fish"'], y: 'tally gives an ordinary hash, so a missing key gives nil.' },
        { k: 'The most common one', x: ['max_by on a hash gives the key and value pair with the biggest block answer, as a two-value array.'], c: 'counts = "b a b c b a".split.tally\np counts.max_by { |word, n| n }', o: '["b", 3]' },
        { out: 'counts = "x y y z y".split.tally\np counts.max_by { |word, n| n }', a: '["y", 3]', w: ['["x", 1]', '"y"', '3'], y: 'y appears three times, more than any other.' },
        { match: [['uniq', 'each value once'], ['tally', 'a count for each value'], ['flatten', 'one flat array']] },
        { tf: 'tally changes the array it is called on.', a: false, y: 'tally gives back a new hash and leaves the array alone.' },
        { build: 'counts = words.tally', p: 'Count how often each value appears in words and store it in counts' }
      ] },
      { t: 'group_by and partition', s: [
        { k: 'group_by', x: ['group_by puts the values into groups by the block\'s answer. It gives back a hash: each answer is a key, holding an array of the values that gave it.'], c: 'words = ["ant", "bee", "wasp", "fly"]\ngroups = words.group_by(&:length)\np groups[3]\np groups[4]\np groups.keys', o: '["ant", "bee", "fly"]\n["wasp"]\n[3, 4]' },
        { out: 'nums = [1, 2, 3, 4, 5]\ngroups = nums.group_by(&:even?)\np groups[true]', a: '[2, 4]', w: ['[1, 3, 5]', 'true', '2'], y: 'The even numbers are grouped under the key true.' },
        { out: 'words = ["apple", "avocado", "banana"]\ngroups = words.group_by { |w| w[0] }\np groups["a"]', a: '["apple", "avocado"]', w: ['["banana"]', '"apple"', '["a"]'], y: 'w[0] is the first letter, so both a words share a group.' },
        { k: 'Two names at once', x: ['Ruby can fill two names from one array: a, b = [1, 2] puts 1 in a and 2 in b.'], c: 'first, second = ["gold", "silver"]\nputs first\nputs second', o: 'gold\nsilver' },
        { out: 'x, y = [10, 20]\nputs y - x', a: '10', w: ['-10', '30', '20'], y: 'x is 10 and y is 20.' },
        { k: 'partition', x: ['partition splits a list in two: the values where the block gives true, then the rest. It gives back an array of two arrays, which two names can catch.'], c: 'evens, odds = [1, 2, 3, 4, 5].partition(&:even?)\np evens\np odds', o: '[2, 4]\n[1, 3, 5]' },
        { out: 'passed, failed = [72, 45, 90, 58].partition { |s| s >= 60 }\np failed', a: '[45, 58]', w: ['[72, 90]', '[45]', '2'], y: 'The scores below 60 end up in the second array.' },
        { q: 'How is partition different from select?', a: 'partition keeps the rejected values too, in a second array', w: ['partition sorts the values', 'partition only works on numbers', 'There is no difference'], y: 'It is like select and reject in one go.' },
        { out: 'evens, odds = [3, 4].partition(&:even?)\np odds', a: '[3]', w: ['[4]', '3', '[3, 4]'], y: 'The second array holds the values that are not even.' },
        { bug: ['words = ["ant", "bee"]', 'groups = words.group_by(&:length)', 'p groups[0]'], a: 2, y: 'The keys of groups are the lengths. Both words have length 3, so use groups[3].' },
        { build: 'evens, odds = nums.partition(&:even?)', p: 'Split nums into evens and odds with partition' }
      ] },
      { t: 'any?, all? and none?', s: [
        { k: 'Asking about every value', x: ['any? asks whether at least one value passes the test. all? asks whether every value does. none? asks whether no value does.'], c: 'scores = [72, 45, 90]\nputs scores.any? { |s| s > 80 }\nputs scores.all? { |s| s > 40 }\nputs scores.none? { |s| s > 95 }', o: 'true\ntrue\ntrue' },
        { out: 'puts [2, 4, 6].all?(&:even?)', a: 'true', w: ['false', '[2, 4, 6]', '3'], y: 'Every value is even.' },
        { out: 'puts [2, 4, 7].all?(&:even?)', a: 'false', w: ['true', '7', 'nil'], y: '7 is not even, so not all of them are.' },
        { out: 'puts [1, 3, 8].any? { |n| n > 5 }', a: 'true', w: ['false', '8', '1'], y: '8 is greater than 5.' },
        { k: 'They stop early', x: ['any? stops at the first value that passes, and all? stops at the first that fails. They do no more work than they must.', 'That makes them better than counting when you only need yes or no.'], c: 'puts [1, 2, 3].any? { |n| n == 1 }  # looks at one value' },
        { q: 'Which is the best way to ask whether any order is over 100?', a: 'orders.any? { |o| o > 100 }', w: ['orders.count { |o| o > 100 } > 0', 'orders.select { |o| o > 100 }.length > 0', 'orders.map { |o| o > 100 }'], y: 'any? says what you mean and stops at the first match.' },
        { k: 'An empty list', x: ['For an empty array, any? gives false: there is nothing that passes. all? gives true: there is nothing that fails.', 'That surprises people, so check empty? first if it matters.'], c: 'puts [].any? { |n| n > 0 }\nputs [].all? { |n| n > 0 }', o: 'false\ntrue' },
        { out: 'puts [].none? { |n| n > 0 }', a: 'true', w: ['false', 'nil', 'An error'], y: 'No value passes, because there are no values.' },
        { tf: '[].all? { |n| n > 100 } gives true.', a: true, y: 'With no values, nothing fails the test.' },
        { match: [['any?', 'at least one passes'], ['all?', 'every one passes'], ['none?', 'not one passes']] },
        { build: 'puts scores.all? { |s| s >= 50 }', p: 'Print whether every score is at least 50' }
      ] },
      { t: 'Picking the right one', s: [
        { k: 'Three main collections', x: ['An array keeps values in order and finds them by position. A hash finds values by key. A set answers one question fast: is this value in here?'], c: 'queue = ["Ada", "Sam"]          # order matters\nages = { "Ada" => 9 }             # look up by key\nseen = Set.new(["Ada"])           # in or not?' },
        { match: [['Array', 'values in order, found by position'], ['Hash', 'values found by a key'], ['Set', 'each value once, quick to check']] },
        { q: 'You need the price of a product, given its name. Which collection fits?', a: 'A hash from name to price', w: ['An array of prices', 'A set of names', 'An array of names'], y: 'A hash looks up a value by its key.' },
        { q: 'You need to remember which pages a user has visited, and check quickly. Which fits?', a: 'A Set', w: ['An array of arrays', 'A hash of arrays', 'A string'], y: 'A Set holds each page once and checks membership fast.' },
        { k: 'Keys can be strings', x: ['Hash keys do not have to be symbols. Strings and numbers work too. Write => between a key and its value when the key is not a symbol.'], c: 'ages = { "Ada" => 9, "Sam" => 7 }\nputs ages["Sam"]\nsquares = { 2 => 4, 3 => 9 }\nputs squares[3]', o: '7\n9' },
        { out: 'codes = { 1 => "one", 2 => "two" }\nputs codes[2]', a: 'two', w: ['one', '2', 'nil'], y: 'The key 2 holds "two".' },
        { out: 'ages = { "Ada" => 9 }\np ages[:Ada]', a: 'nil', w: ['9', 'An error', '"Ada"'], y: 'The key is the string "Ada", not the symbol :Ada.' },
        { k: 'Asking for the speed', x: ['include? on an array looks at the values one by one. A set or a hash jumps straight to the answer.', 'For a few values it makes no difference. For a million it matters a great deal. The last unit of this section shows why.'], c: 'names.include?("Zoe")       # checks one by one\nname_set.include?("Zoe")    # jumps straight there' },
        { tf: 'Checking whether a value is in a big Set is usually faster than checking a big array.', a: true, y: 'A set jumps straight to where the value would be.' },
        { bug: ['ages = { "Ada" => 9 }', 'puts ages[Ada]'], a: 1, y: 'The key is a string, so it needs quote marks: ages["Ada"].' },
        { build: 'ages = { "Ada" => 9, "Sam" => 7 }', p: 'Make a hash with string keys "Ada" holding 9 and "Sam" holding 7' }
      ] }
    ] },
    { t: 'Sorting and reducing', d: 'Sort in any order and boil a list down to one answer.', lessons: [
      { t: 'The spaceship', s: [
        { k: '<=>', x: ['a <=> b compares two values. It gives -1 if a comes first, 0 if they are equal, and 1 if b comes first.', 'Ruby calls it the spaceship operator, after its shape. sort uses it behind the scenes.'], c: 'puts 1 <=> 2\nputs 2 <=> 2\nputs 3 <=> 2', o: '-1\n0\n1' },
        { out: 'puts 10 <=> 4', a: '1', w: ['-1', '0', '6'], y: '10 is bigger, so it comes after 4, giving 1.' },
        { out: 'puts "apple" <=> "banana"', a: '-1', w: ['1', '0', 'true'], y: 'apple comes first in A to Z order.' },
        { out: 'puts "cat" <=> "cat"', a: '0', w: ['1', '-1', 'true'], y: 'They are equal.' },
        { k: 'sort with a block', x: ['Give sort a block with two names, a and b, that answers with <=>. Swapping them to b <=> a sorts the other way round.'], c: 'nums = [3, 1, 2]\np nums.sort { |a, b| a <=> b }\np nums.sort { |a, b| b <=> a }', o: '[1, 2, 3]\n[3, 2, 1]' },
        { out: 'p [5, 9, 1].sort { |a, b| b <=> a }', a: '[9, 5, 1]', w: ['[1, 5, 9]', '[5, 9, 1]', '[1, 9, 5]'], y: 'b <=> a sorts from biggest to smallest.' },
        { out: 'words = ["kiwi", "fig", "apple"]\np words.sort { |a, b| a.length <=> b.length }', a: '["fig", "kiwi", "apple"]', w: ['["apple", "fig", "kiwi"]', '["apple", "kiwi", "fig"]', '[3, 4, 5]'], y: 'The block compares lengths: 3, 4, 5.' },
        { q: 'What does sort need from the block?', a: '-1, 0 or 1, saying which value comes first', w: ['true or false', 'The new array', 'The index of each value'], y: 'That is exactly what <=> gives.' },
        { tf: 'sort_by { |w| w.length } and sort { |a, b| a.length <=> b.length } give the same order when no two lengths are equal.', a: true, y: 'sort_by is the shorter way to sort by one value.' },
        { fill: 'p [2, 8, 5].sort { |a, b| b ___ a }', p: 'Sort from biggest to smallest', a: '<=>', w: ['>', '==', '<'], y: 'The block must answer with <=>.' },
        { build: 'nums.sort { |a, b| b <=> a }', p: 'Sort nums from biggest to smallest with a block' }
      ] },
      { t: 'Sorting by more than one thing', s: [
        { k: 'Arrays compare in order', x: ['Arrays compare their first values. Only if those are equal do they compare the next ones.', 'So sort_by with an array sorts by the first thing, then breaks ties with the second.'], c: 'words = ["pear", "fig", "kiwi", "apple"]\np words.sort_by { |w| [w.length, w] }', o: '["fig", "kiwi", "pear", "apple"]' },
        { out: 'x = [1, "b"] <=> [1, "a"]\nputs x', a: '1', w: ['-1', '0', 'nil'], y: 'The 1s are equal, so "b" and "a" decide, and "b" comes after.' },
        { out: 'words = ["bb", "c", "aa"]\np words.sort_by { |w| [w.length, w] }', a: '["c", "aa", "bb"]', w: ['["aa", "bb", "c"]', '["c", "bb", "aa"]', '["bb", "aa", "c"]'], y: 'c is shortest. aa and bb tie on length, so A to Z decides.' },
        { k: 'Biggest first', x: ['To sort numbers from biggest to smallest with sort_by, sort by the negative. -n puts big numbers first.', 'Or sort, then reverse.'], c: 'scores = [40, 90, 65]\np scores.sort_by { |s| -s }\np scores.sort.reverse', o: '[90, 65, 40]\n[90, 65, 40]' },
        { out: 'players = [{ name: "Ada", score: 5 }, { name: "Sam", score: 9 }]\ntop = players.sort_by { |pl| -pl[:score] }\nputs top.first[:name]', a: 'Sam', w: ['Ada', '9', '-9'], y: 'Sorting by the negative score puts the highest score first.' },
        { k: 'The top few', x: ['max(n) gives the n biggest values, biggest first. min(n) gives the n smallest.', 'Methods ending in ! change the array itself: sort! sorts it in place. Without the !, you get a new array.'], c: 'nums = [4, 9, 1, 7]\np nums.max(2)\np nums.min(2)\nnums.sort!\np nums', o: '[9, 7]\n[1, 4]\n[1, 4, 7, 9]' },
        { out: 'p [3, 8, 5, 6].max(3)', a: '[8, 6, 5]', w: ['[5, 6, 8]', '8', '[3, 8, 5]'], y: 'The three biggest, biggest first.' },
        { out: 'nums = [3, 1, 2]\nnums.sort\np nums', a: '[3, 1, 2]', w: ['[1, 2, 3]', '[3, 2, 1]', 'nil'], y: 'sort gives a new array, which was thrown away. nums is unchanged.' },
        { out: 'nums = [3, 1, 2]\nnums.sort!\np nums', a: '[1, 2, 3]', w: ['[3, 1, 2]', '[3, 2, 1]', 'nil'], y: 'sort! changes nums itself.' },
        { bug: ['scores = [40, 90, 65]', 'scores.sort', 'puts scores.first'], a: 1, y: 'sort gives a new array that is thrown away. Use scores.sort! or store the result.' },
        { build: 'p scores.sort_by { |s| -s }', p: 'Print scores from biggest to smallest, using sort_by' }
      ] },
      { t: 'Boiling down with reduce', s: [
        { k: 'sum with a block', x: ['sum can take a block. It adds up the block\'s answers, so you can skip the map.'], c: 'words = ["tea", "cake"]\nputs words.sum { |w| w.length }', o: '7' },
        { out: 'items = [{ price: 2 }, { price: 5 }]\nputs items.sum { |i| i[:price] }', a: '7', w: ['2', '[2, 5]', '25'], y: '2 + 5 is 7.' },
        { k: 'reduce', x: ['reduce boils a list down to one value. It keeps a running answer, often called the accumulator. The block gets the answer so far and the next value, and gives back the new answer.', 'The argument is the starting answer.'], c: 'nums = [1, 2, 3, 4]\nputs nums.reduce(0) { |total, n| total + n }\nputs nums.reduce(1) { |product, n| product * n }', o: '10\n24' },
        { out: 'puts [2, 3, 4].reduce(1) { |product, n| product * n }', a: '24', w: ['9', '10', '1'], y: '1 times 2 times 3 times 4 is 24.' },
        { out: 'puts [5, 5].reduce(10) { |total, n| total + n }', a: '20', w: ['10', '15', '25'], y: 'The start value 10, then add 5 and 5.' },
        { out: 'puts ["a", "b", "c"].reduce("") { |text, s| text + s.upcase }', a: 'ABC', w: ['abc', 'CBA', 'A'], y: 'Each letter is added in capitals to the growing string.' },
        { k: 'Without a start', x: ['With no starting answer, reduce uses the first value as the start and begins with the second. inject is another name for reduce.'], c: 'puts [3, 7, 2].reduce { |total, n| total + n }', o: '12' },
        { q: 'In reduce(0) { |total, n| total + n }, what is total on the first turn?', a: '0', w: ['The first value', 'nil', 'The last value'], y: 'The argument is the starting answer.' },
        { bug: ['nums = [1, 2, 3]', 'total = nums.reduce(0) do |sum, n|', '  puts sum + n', 'end'], a: 2, y: 'The block must give back the new answer. puts gives nil, so the next turn breaks. Write sum + n.' },
        { tf: 'inject and reduce are the same method.', a: true, y: 'Ruby gives the method both names.' },
        { build: 'puts items.sum { |i| i[:price] }', p: 'Print the total of the :price of every item, using sum with a block' }
      ] },
      { t: 'each_with_object', s: [
        { k: 'Filling an object', x: ['each_with_object passes the same object, such as an array or hash, to every turn. You fill it, and it is given back at the end.', 'Note the order between the bars: the value first, then the object.'], c: 'doubled = [1, 2, 3].each_with_object([]) { |n, list| list << n * 2 }\np doubled', o: '[2, 4, 6]' },
        { out: 'result = [5, 6].each_with_object([]) { |n, list| list << n + 1 }\np result', a: '[6, 7]', w: ['[5, 6]', '[11]', '13'], y: 'Each n plus 1 is added to the list, and the list comes back.' },
        { k: 'Building a hash', x: ['It shines when building a hash, because you do not have to give the hash back from the block yourself.'], c: 'people = [{ name: "Ada", age: 9 }, { name: "Sam", age: 7 }]\nby_name = people.each_with_object({}) do |person, h|\n  h[person[:name]] = person[:age]\nend\nputs by_name["Sam"]', o: '7' },
        { out: 'words = ["tea", "jam"]\nlengths = words.each_with_object({}) { |w, h| h[w] = w.length }\nputs lengths["jam"]', a: '3', w: ['jam', 'nil', '6'], y: 'Each word is a key holding its length.' },
        { out: 'counts = "a b a".split.each_with_object(Hash.new(0)) { |w, h| h[w] += 1 }\nputs counts["a"]', a: '2', w: ['1', '3', 'nil'], y: 'a appears twice. This is what tally does for you.' },
        { k: 'reduce or each_with_object?', x: ['With reduce, the block must give back the accumulator every turn. With each_with_object, the object is passed along for you.', 'Use reduce for numbers and strings, and each_with_object for filling a hash or array.'], c: 'h = words.reduce({}) do |acc, w|\n  acc[w] = 1\n  acc\nend\nh = words.each_with_object({}) { |w, acc| acc[w] = 1 }' },
        { q: 'In each_with_object, which name comes first between the bars?', a: 'The value from the list', w: ['The object being filled', 'The index', 'The block'], y: 'Value first, object second: the opposite of reduce.' },
        { bug: ['words = ["a", "b"]', 'h = words.each_with_object({}) { |h, w| h[w] = 1 }', 'puts h["a"]'], a: 1, y: 'The names are the wrong way round. The value comes first: |w, h|.' },
        { match: [['reduce', 'block gives back the new answer'], ['each_with_object', 'the same object is passed each turn'], ['sum', 'adds the values or block answers']] },
        { out: 'p [1, 2].each_with_object([]) { |n, list| list.unshift(n) }', p: 'unshift adds a value to the front of an array. What does this print?', a: '[2, 1]', w: ['[1, 2]', '[]', '3'], y: '1 goes in, then 2 goes in front of it.' },
        { build: '{ |n, list| list << n * 2 }', p: 'Write the block for each_with_object([]) that adds each n doubled to list' }
      ] }
    ] },
    { t: 'Recursion', d: 'Methods that call themselves to solve smaller versions of a problem.', lessons: [
      { t: 'A method that calls itself', s: [
        { k: 'Calling itself', x: ['A method can call itself. This is called recursion. Each call deals with a smaller version of the problem.', 'The method must also know when to stop. That stopping point is the base case.'], c: 'def countdown(n)\n  return if n == 0\n  puts n\n  countdown(n - 1)\nend\ncountdown(3)', o: '3\n2\n1' },
        { out: 'def countdown(n)\n  return if n == 0\n  puts n\n  countdown(n - 1)\nend\ncountdown(2)', a: '2\n1', w: ['2\n1\n0', '1\n2', '2'], y: 'countdown(0) returns at once, so 0 is never printed.' },
        { q: 'In countdown, which line is the base case?', a: 'return if n == 0', w: ['puts n', 'countdown(n - 1)', 'def countdown(n)'], y: 'It is the line that stops the calls going on for ever.' },
        { k: 'Each call waits', x: ['When a method calls itself, the first call waits until the inner one finishes, then carries on from that point.', 'So code after the inner call runs on the way back out, in reverse order.'], c: 'def count_up(n)\n  return if n == 0\n  count_up(n - 1)\n  puts n\nend\ncount_up(3)', o: '1\n2\n3' },
        { out: 'def count_up(n)\n  return if n == 0\n  count_up(n - 1)\n  puts n\nend\ncount_up(2)', a: '1\n2', w: ['2\n1', '2', '0\n1\n2'], y: 'puts runs after the inner call returns, so the smallest prints first.' },
        { out: 'def both(n)\n  return if n == 0\n  puts n\n  both(n - 1)\n  puts n\nend\nboth(2)', a: '2\n1\n1\n2', w: ['2\n1', '1\n2\n2\n1', '2\n1\n2\n1'], y: 'Each call prints on the way in and again on the way out.' },
        { tf: 'A recursive method needs a base case, or it never stops calling itself.', a: true, y: 'The base case is where it stops.' },
        { fill: 'def countdown(n)\n  ___ if n == 0\n  puts n\n  countdown(n - 1)\nend', a: 'return', w: ['break', 'next', 'end'], y: 'return stops this call.' },
        { bug: ['def countdown(n)', '  return if n == 0', '  puts n', '  countdown(n)', 'end'], a: 3, y: 'n never gets smaller, so the base case is never reached. Call countdown(n - 1).' },
        { build: 'countdown(n - 1)', p: 'Call countdown with one less than n' }
      ] },
      { t: 'Building an answer', s: [
        { k: 'Recursion that gives back a value', x: ['A recursive method can hand back an answer built from the answer to a smaller problem.', 'The factorial of 4 is 4 times 3 times 2 times 1. That is 4 times the factorial of 3.'], c: 'def factorial(n)\n  return 1 if n <= 1\n  n * factorial(n - 1)\nend\nputs factorial(4)', o: '24' },
        { out: 'def factorial(n)\n  return 1 if n <= 1\n  n * factorial(n - 1)\nend\nputs factorial(3)', a: '6', w: ['3', '9', '24'], y: '3 times 2 times 1 is 6.' },
        { out: 'def factorial(n)\n  return 1 if n <= 1\n  n * factorial(n - 1)\nend\nputs factorial(5)', a: '120', w: ['15', '24', '25'], y: '5 times 24 is 120.' },
        { k: 'Working through a list', x: ['drop(1) gives a new array without its first value. A list method can then deal with the first value and recurse on the rest.', 'The empty list is the base case.'], c: 'def total(list)\n  return 0 if list.empty?\n  list.first + total(list.drop(1))\nend\nputs total([2, 4, 6])', o: '12' },
        { out: 'p [5, 6, 7].drop(1)', a: '[6, 7]', w: ['[5, 6]', '[5]', '6'], y: 'drop(1) leaves out the first value.' },
        { out: 'def total(list)\n  return 0 if list.empty?\n  list.first + total(list.drop(1))\nend\nputs total([10, 1])', a: '11', w: ['10', '1', '0'], y: '10 + total([1]), which is 10 + 1 + 0.' },
        { k: 'Shrinking a number', x: ['Dividing by 10 drops a number\'s last digit. That gives a smaller problem each time.'], c: 'def digits(n)\n  return 1 if n < 10\n  1 + digits(n / 10)\nend\nputs digits(4821)', o: '4' },
        { out: 'def digits(n)\n  return 1 if n < 10\n  1 + digits(n / 10)\nend\nputs digits(70)', a: '2', w: ['1', '7', '70'], y: '70 becomes 7, which is under 10. That is 1 + 1.' },
        { q: 'Why is return 0 if list.empty? the right base case for total?', a: 'The total of an empty list is 0, and every call gets closer to an empty list', w: ['Because 0 is the first index', 'So the method prints nothing', 'Because drop(1) fails on any other list'], y: 'Each call drops one value, so the list must reach empty.' },
        { bug: ['def factorial(n)', '  return 0 if n <= 1', '  n * factorial(n - 1)', 'end'], a: 1, y: 'The base case gives 0, so every answer is multiplied by 0. It should give 1.' },
        { build: 'n * factorial(n - 1)', p: 'Write the step of factorial: n times the factorial of n minus 1' }
      ] },
      { t: 'Recursion on nested data', s: [
        { k: 'Any depth', x: ['Nested arrays can go many levels deep, and you may not know how many. Recursion handles this: if a value is itself an array, call the same method on it.'], c: 'def deep_sum(x)\n  case x\n  when Array then x.sum { |item| deep_sum(item) }\n  else x\n  end\nend\nputs deep_sum([1, [2, [3, 4]], 5])', o: '15' },
        { out: 'def deep_sum(x)\n  case x\n  when Array then x.sum { |item| deep_sum(item) }\n  else x\n  end\nend\nputs deep_sum([[1, 2], [3]])', a: '6', w: ['3', '[3, 3]', '2'], y: 'Every number at every level is added: 1 + 2 + 3.' },
        { out: 'def deep_sum(x)\n  case x\n  when Array then x.sum { |item| deep_sum(item) }\n  else x\n  end\nend\nputs deep_sum(7)', a: '7', w: ['0', 'nil', 'An error'], y: '7 is not an Array, so the else part gives back 7 itself.' },
        { q: 'In deep_sum, which part is the base case?', a: 'else x, for a value that is not an array', w: ['when Array', 'x.sum', 'case x'], y: 'A plain number needs no more calls.' },
        { k: 'Counting and measuring', x: ['The same shape answers other questions. Change what the base case gives back.'], c: 'def deep_count(x)\n  case x\n  when Array then x.sum { |item| deep_count(item) }\n  else 1\n  end\nend\nputs deep_count([1, [2, 3], [[4]]])', o: '4' },
        { out: 'def deep_count(x)\n  case x\n  when Array then x.sum { |item| deep_count(item) }\n  else 1\n  end\nend\nputs deep_count([[5, 5], 5])', a: '3', w: ['15', '2', '1'], y: 'Each plain value counts as 1, and there are three.' },
        { k: 'How deep is it?', x: ['Here each array adds 1 to the deepest answer below it. || 0 covers an empty array, where max gives nil.'], c: 'def depth(x)\n  case x\n  when Array then 1 + (x.map { |i| depth(i) }.max || 0)\n  else 0\n  end\nend\nputs depth([1, [2, [3]]])', o: '3' },
        { out: 'def depth(x)\n  case x\n  when Array then 1 + (x.map { |i| depth(i) }.max || 0)\n  else 0\n  end\nend\nputs depth([[1]])', a: '2', w: ['1', '3', '0'], y: 'One array inside another: two levels.' },
        { tf: 'flatten could be written with recursion like deep_sum.', a: true, y: 'Recursion is how you deal with nesting of any depth.' },
        { fill: 'case x\nwhen ___ then x.sum { |item| deep_sum(item) }\nelse x\nend', a: 'Array', w: ['array', 'Integer', 'Hash'], y: 'A when with a class matches any value of that class.' },
        { build: 'x.sum { |item| deep_sum(item) }', p: 'Add up deep_sum of every item in x' }
      ] },
      { t: 'When recursion goes wrong', s: [
        { k: 'The stack', x: ['Each call that is still waiting takes a little memory, called a frame on the stack. When the base case is missing, frames pile up until Ruby runs out of room.', 'Ruby then raises SystemStackError: stack level too deep.'], c: 'def forever(n)\n  forever(n + 1)\nend\nforever(1)  # SystemStackError: stack level too deep' },
        { q: 'What does stack level too deep usually mean?', a: 'A recursive method never reached its base case', w: ['The array is too big to print', 'A file is missing', 'You divided by 0'], y: 'The calls piled up without ever stopping.' },
        { bug: ['def countdown(n)', '  return if n == 0', '  puts n', '  countdown(n + 1)', 'end', 'countdown(3)'], a: 3, y: 'n + 1 moves away from 0, so the base case is never reached and the stack runs out. Call countdown(n - 1).' },
        { k: 'Base cases that are never reached', x: ['A base case only helps if every call moves towards it. Checking == 0 fails if n can jump past 0 or start below it. <= 0 is safer.'], c: 'def countdown(n)\n  return if n <= 0\n  puts n\n  countdown(n - 2)\nend\ncountdown(5)', o: '5\n3\n1' },
        { out: 'def countdown(n)\n  return if n <= 0\n  puts n\n  countdown(n - 2)\nend\ncountdown(4)', a: '4\n2', w: ['4\n2\n0', '4\n3\n2\n1', '4'], y: '4, then 2, then 0 meets the base case.' },
        { q: 'countdown(5) with return if n == 0 and countdown(n - 2) would print 5, 3, 1, then what?', a: 'It goes on to -1, -3 and so on until the stack runs out', w: ['It stops after 1', 'It prints 0 and stops', 'It goes back up to 5'], y: '1 - 2 is -1, which skips past 0.' },
        { k: 'Recursion or a loop?', x: ['Anything recursion does, a loop can do, and the other way round. Recursion is clearer for nested data and splitting problems in half.', 'A loop is safer for long, flat lists, because Ruby keeps one frame per waiting call.'], c: 'def total(list)\n  sum = 0\n  list.each { |n| sum += n }\n  sum\nend' },
        { q: 'Which job suits recursion best?', a: 'Adding up numbers in arrays nested to any depth', w: ['Printing 1 to 10', 'Adding up a flat list of a million numbers', 'Reading a file line by line'], y: 'Nesting of unknown depth is where recursion shines.' },
        { tf: 'A recursive method with a correct base case can still raise SystemStackError if it recurses very deeply.', a: true, y: 'Each waiting call takes a frame, and there is only so much room.' },
        { match: [['base case', 'where the calls stop'], ['SystemStackError', 'too many waiting calls'], ['frame', 'one waiting call on the stack']] },
        { build: 'return if n <= 0', p: 'Write a base case that stops when n is 0 or below' }
      ] }
    ] },
    { t: 'How fast is it', d: 'Count the steps code takes, and choose faster ways when it matters.', lessons: [
      { t: 'Counting steps', s: [
        { k: 'Steps, not seconds', x: ['Seconds depend on the computer. A better measure is how many steps the code takes, and how that number grows as the data grows.'], c: 'steps = 0\n[4, 8, 15, 16].each { |n| steps += 1 }\nputs steps', o: '4' },
        { out: 'steps = 0\n(1..10).each { |n| steps += 1 }\nputs steps', a: '10', w: ['1', '9', '55'], y: 'One step for each of the ten numbers.' },
        { out: 'steps = 0\n[5, 9, 2, 7].each do |n|\n  steps += 1\n  break if n == 2\nend\nputs steps', a: '3', w: ['4', '2', '1'], y: 'The loop stops on the third value.' },
        { k: 'Big O', x: ['Big O describes how the steps grow. A loop that looks at each value once is O(n), said "order n": double the data, double the steps.', 'We care about the worst case: a search may get lucky, but plan for the value being last or missing.'], c: '# O(n): one pass over n values\nnames.each { |name| puts name }' },
        { q: 'A loop takes 1,000 steps for 1,000 values. Roughly how many for 2,000 values if it is O(n)?', a: '2,000', w: ['1,000', '4,000', '1,000,000'], y: 'O(n) grows in step with the data.' },
        { q: 'Why does Big O look at the worst case?', a: 'So you know the most work the code could ever do', w: ['Because the worst case always happens', 'Because the best case is always 0 steps', 'Because computers are slow'], y: 'Planning for the worst case avoids nasty surprises.' },
        { k: 'Constant time', x: ['Some jobs take the same number of steps however big the data is. That is O(1), constant time.', 'Reading an array by index is O(1): Ruby jumps straight to the position.'], c: 'scores[0]       # O(1)\nscores[999_999] # O(1), just as fast' },
        { tf: 'Reading list[500] takes about 500 times longer than reading list[1].', a: false, y: 'Reading by index is O(1). Ruby jumps straight there.' },
        { match: [['O(1)', 'the same steps whatever the size'], ['O(n)', 'steps grow in step with the data'], ['worst case', 'the most work the code could do']] },
        { fill: 'steps = 0\nlist.each { |x| steps ___ 1 }', p: 'Count one step for each value', a: '+=', w: ['=', '==', '-='], y: '+= adds 1 on each turn.' },
        { build: 'list.each { |n| steps += 1 }', p: 'Add 1 to steps for each value in list' }
      ] },
      { t: 'Arrays, hashes and sets', s: [
        { k: 'include? on an array is O(n)', x: ['An array does not know where a value is. include? checks from the front, one by one. In the worst case it checks every value.'], c: 'names = ["Ada", "Sam", "Mia", "Leo"]\nnames.include?("Leo")   # checks 4 values\nnames.include?("Zoe")   # checks all 4, then gives false' },
        { q: 'How many values does include? check to find that "Zoe" is not in an array of 1,000 names?', a: '1,000', w: ['1', '10', '500'], y: 'It has to check every one to be sure.' },
        { k: 'Hash and Set lookups are O(1)', x: ['A hash works out where a key is stored from the key itself, so it jumps straight there. A Set is built the same way.', 'So key? on a hash and include? on a set take about the same time for 10 values or 10 million.'], c: 'ages = { "Ada" => 9, "Sam" => 7 }\nages.key?("Sam")      # O(1)\nseen = Set.new(["Ada", "Sam"])\nseen.include?("Sam")  # O(1)' },
        { match: [['array[5]', 'O(1)'], ['array.include?(x)', 'O(n)'], ['hash[key]', 'O(1) on average'], ['set.include?(x)', 'O(1) on average, too']] },
        { q: 'You check 10,000 times whether a word is in a list of 50,000 banned words. What should the list be?', a: 'A Set', w: ['An array', 'A sorted array of arrays', 'A string with commas'], y: 'Each check is then O(1) and not O(n).' },
        { k: 'Turn a list into a set', x: ['to_set turns an array into a set once. That costs O(n), but every lookup after it is O(1). It pays off when you look up many times.'], c: 'require "set"\nbanned = ["spam", "junk"].to_set\nputs banned.include?("junk")', o: 'true' },
        { out: 'require "set"\nallowed = ["ada", "sam"].to_set\nputs allowed.include?("mia")', a: 'false', w: ['true', 'nil', 'mia'], y: '"mia" is not in the set.' },
        { tf: 'For a list of three values, the choice between array and set hardly matters.', a: true, y: 'Big O matters when the data is large or the work is repeated many times.' },
        { bug: ['banned = ["spam", "junk"]', 'emails.each do |e|', '  set = banned.to_set', '  puts e if set.include?(e)', 'end'], a: 2, y: 'The set is made again on every turn. Make it once, before the loop.' },
        { fill: 'require "set"\nseen = ["a", "b"].___', p: 'Turn the array into a Set', a: 'to_set', w: ['to_s', 'to_a', 'uniq'], y: 'to_set makes a Set from an array.' },
        { build: 'banned = words.to_set', p: 'Turn words into a set and store it in banned' }
      ] },
      { t: 'Loops inside loops', s: [
        { k: 'O(n squared)', x: ['A loop inside a loop over the same data runs the inner part n times for each of the n values: n times n steps. That is O(n squared), often written O(n^2).', 'Double the data and the steps grow four times.'], c: 'list = [1, 2, 3]\nsteps = 0\nlist.each do |a|\n  list.each { |b| steps += 1 }\nend\nputs steps', o: '9' },
        { out: 'list = [1, 2, 3, 4]\nsteps = 0\nlist.each do |a|\n  list.each { |b| steps += 1 }\nend\nputs steps', a: '16', w: ['4', '8', '10'], y: '4 values times 4 values is 16 steps.' },
        { q: 'An O(n^2) method takes 1 second for 1,000 values. Roughly how long for 10,000?', a: '100 seconds', w: ['10 seconds', '2 seconds', '1,000 seconds'], y: 'Ten times the data means ten times ten, a hundred times the steps.' },
        { k: 'Hidden loops', x: ['include? and count are loops. Calling one inside each makes a loop inside a loop, even though you only wrote one.'], c: 'dupes = []\nlist.each do |x|\n  dupes << x if list.count(x) > 1   # count loops too\nend' },
        { q: 'Why is calling list.count(x) inside list.each O(n^2)?', a: 'count goes through the whole list, once for every value', w: ['count is O(1)', 'each is O(n^2) by itself', 'Because count changes the list'], y: 'A hidden loop inside a loop.' },
        { k: 'The O(n) way', x: ['Remember what you have seen in a Set. One pass over the list, with an O(1) check each time.'], c: 'require "set"\nseen = Set.new\ndupes = []\n[3, 1, 3, 2, 1].each do |x|\n  dupes << x if seen.include?(x)\n  seen << x\nend\np dupes', o: '[3, 1]' },
        { out: 'require "set"\nseen = Set.new\ndupes = []\n[5, 6, 5, 5].each do |x|\n  dupes << x if seen.include?(x)\n  seen << x\nend\np dupes', a: '[5, 5]', w: ['[5]', '[5, 6]', '[]'], y: 'The second and third 5 are both repeats.' },
        { tf: 'tally is a quick way to find values that appear more than once.', a: true, y: 'tally makes the counts in one pass, then select the ones above 1.' },
        { match: [['one loop', 'O(n)'], ['a loop inside a loop', 'O(n^2)'], ['a hash lookup', 'O(1)']] },
        { bug: ['require "set"', 'seen = Set.new', 'list.each do |x|', '  puts "repeat" if seen.include?(x)', '  seen << x if seen.include?(x)', 'end'], a: 4, y: 'x is only added when it is already in seen, so seen stays empty and no repeat is found. Add every value: seen << x.' },
        { build: 'dupes << x if seen.include?(x)', p: 'Add x to dupes if seen already includes it' }
      ] },
      { t: 'Halving the problem', s: [
        { k: 'Guess the number', x: ['To guess a number from 1 to 1000, guess the middle, then keep the half it must be in. Each guess halves what is left.', 'About ten guesses always find it, because 1000 can be halved only about ten times.'], c: 'n = 1000\nsteps = 0\nwhile n > 1\n  n /= 2\n  steps += 1\nend\nputs steps', o: '9' },
        { out: 'n = 16\nsteps = 0\nwhile n > 1\n  n /= 2\n  steps += 1\nend\nputs steps', a: '4', w: ['8', '16', '3'], y: '16, 8, 4, 2, 1: four halvings.' },
        { k: 'O(log n)', x: ['Steps that grow by one each time the data doubles are O(log n). Binary search is the classic example.', 'A million sorted values need only about 20 steps.'], c: '# 1,000 values: about 10 steps\n# 1,000,000 values: about 20 steps' },
        { q: 'Binary search needs about 10 steps for 1,000 sorted values. About how many for 2,000?', a: '11', w: ['20', '2,000', '100'], y: 'Doubling the data adds just one halving.' },
        { q: 'What must be true of an array before binary search can work on it?', a: 'It must be sorted', w: ['It must hold only strings', 'It must have an even length', 'It must have no nil values'], y: 'Halving only works if you know which side the value must be on.' },
        { k: 'bsearch', x: ['bsearch does binary search on a sorted array. Its block says whether a value is big enough. It gives back the first value where the block gives true, or nil.'], c: 'nums = [1, 3, 5, 7, 9]\nputs nums.bsearch { |x| x >= 6 }\np nums.bsearch { |x| x >= 10 }', o: '7\nnil' },
        { out: 'nums = [2, 4, 6, 8]\nputs nums.bsearch { |x| x >= 4 }', a: '4', w: ['6', '2', 'true'], y: '4 is the first value that is at least 4.' },
        { out: 'nums = [10, 20, 30]\nputs nums.bsearch { |x| x >= 15 }', a: '20', w: ['10', '15', 'nil'], y: '20 is the first value that is at least 15.' },
        { match: [['O(1)', 'hash lookup'], ['O(log n)', 'binary search'], ['O(n)', 'one pass through a list'], ['O(n^2)', 'a loop inside a loop']] },
        { tf: 'bsearch gives the right answer on an unsorted array.', a: false, y: 'Binary search relies on the order. Sort first.' },
        { build: 'puts nums.bsearch { |x| x >= 6 }', p: 'Print the first value in sorted nums that is at least 6, using binary search' }
      ] },
      { t: 'Remembering answers', s: [
        { k: 'Slow Fibonacci', x: ['Each Fibonacci number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8 and so on. The recursive version is short.', 'But it works out the same answers again and again. fib(30) makes over two and a half million calls.'], c: 'def fib(n)\n  return n if n < 2\n  fib(n - 1) + fib(n - 2)\nend\nputs fib(10)', o: '55' },
        { out: 'def fib(n)\n  return n if n < 2\n  fib(n - 1) + fib(n - 2)\nend\nputs fib(6)', a: '8', w: ['6', '13', '5'], y: '0, 1, 1, 2, 3, 5, 8: fib(6) is 8.' },
        { q: 'Why is the plain recursive fib so slow?', a: 'It works out the same smaller answers many times over', w: ['Addition is slow in Ruby', 'Recursion is always slow', 'It has no base case'], y: 'fib(n - 1) and fib(n - 2) both recompute the same values below them.' },
        { k: 'Memoising', x: ['Memoising means storing each answer the first time you work it out, then reusing it. A hash is ideal: the argument is the key.'], c: 'def fib(n, memo = {})\n  return n if n < 2\n  return memo[n] if memo.key?(n)\n  memo[n] = fib(n - 1, memo) + fib(n - 2, memo)\nend\nputs fib(50)', o: '12586269025' },
        { out: 'def fib(n, memo = {})\n  return n if n < 2\n  return memo[n] if memo.key?(n)\n  memo[n] = fib(n - 1, memo) + fib(n - 2, memo)\nend\nputs fib(7)', a: '13', w: ['8', '21', '7'], y: '0, 1, 1, 2, 3, 5, 8, 13: fib(7) is 13.' },
        { q: 'What does memo[n] = ... give back as the last line of fib?', a: 'The value just stored', w: ['nil', 'The whole hash', 'true'], y: 'An assignment gives back the value assigned.' },
        { k: 'Trading memory for speed', x: ['The memo version works out each fib once, so it is O(n) instead of growing out of control. The price is memory for the hash.', 'Trading memory for speed is one of the most common moves in programming.'], c: '# plain fib(30): about 2.7 million calls\n# memo fib(30): about 60 calls' },
        { tf: 'Memoising helps most when the same inputs are worked out many times.', a: true, y: 'Stored answers are only useful if they are asked for again.' },
        { match: [['memoising', 'storing answers to reuse'], ['memo hash key', 'the argument'], ['memo hash value', 'the answer for it']] },
        { bug: ['def fib(n, memo = {})', '  return n if n < 2', '  return memo[n] if memo.key?(n)', '  memo[n] = fib(n - 1) + fib(n - 2)', 'end'], a: 3, y: 'The inner calls start with a fresh empty hash each time. Pass memo along: fib(n - 1, memo).' },
        { build: 'return memo[n] if memo.key?(n)', p: 'Give back the stored answer for n if memo already has it' }
      ] }
    ] }
  ]
});

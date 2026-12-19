'use strict';
K.section('kotlin', {
  t: 'Data and algorithms', d: 'Nested data, the right collection, sorting, searching, recursion and speed.',
  units: [
    { t: 'Nested data', d: 'Lists inside lists, maps of lists, and tools to reshape them.', lessons: [
      { t: 'Lists of lists', s: [
        { k: 'A list can hold lists', x: ['A list can hold any value, including other lists. This is called nested data.', 'Each inner list prints in its own square brackets.'], c: 'val teams = listOf(listOf("Ada", "Sam"), listOf("Mia", "Leo"))\nprintln(teams)\nprintln(teams.size)', o: '[[Ada, Sam], [Mia, Leo]]\n2' },
        { out: 'val nums = listOf(listOf(1, 2), listOf(3, 4, 5))\nprintln(nums.size)', a: '2', w: ['5', '3', '4'], y: 'The outer list holds two values, and each is a list.' },
        { out: 'val nums = listOf(listOf(1, 2), listOf(3, 4, 5))\nprintln(nums[1])', a: '[3, 4, 5]', w: ['[1, 2]', '2', '3'], y: 'Index 1 of the outer list is the second inner list.' },
        { k: 'Two indexes', x: ['The first index picks an inner list. The second index picks a value from it.'], c: 'val teams = listOf(listOf("Ada", "Sam"), listOf("Mia", "Leo"))\nprintln(teams[1][0])', o: 'Mia' },
        { out: 'val teams = listOf(listOf("Ada", "Sam"), listOf("Mia", "Leo"))\nprintln(teams[0][1])', a: 'Sam', w: ['Ada', 'Mia', 'Leo'], y: 'teams[0] is [Ada, Sam], and index 1 of that is Sam.' },
        { q: 'In teams[1][0], which index is used first?', a: '1, to pick the inner list', w: ['0, to pick the inner list', 'Both at the same time', '1, to pick the letter'], y: 'Kotlin reads left to right: teams[1] first, then [0] of that.' },
        { k: 'Loops inside loops', x: ['To visit every value, put one loop inside another. The outer loop gives each inner list, and the inner loop gives each value in it.'], c: 'val nums = listOf(listOf(1, 2), listOf(3))\nfor (row in nums) {\n    for (n in row) {\n        print(n)\n    }\n}', o: '123' },
        { out: 'val nums = listOf(listOf(4, 1), listOf(5))\nvar total = 0\nfor (row in nums) {\n    for (n in row) {\n        total += n\n    }\n}\nprintln(total)', a: '10', w: ['3', '9', '45'], y: '4 + 1 + 5 is 10.' },
        { out: 'val nums = listOf(listOf(4, 1), listOf(5))\nprintln(nums.sumOf { it.size })', a: '3', w: ['2', '10', '[2, 1]'], y: 'The inner lists have 2 and 1 values.' },
        { bug: ['val grid = listOf(listOf(1, 2), listOf(3, 4))', 'val corner = grid[1, 1]', 'println(corner)'], a: 1, y: 'Each index needs its own square brackets: grid[1][1].' },
        { tf: 'An inner list can have a different size from the others.', a: true, y: 'Each inner list is a separate list, so sizes can differ.' },
        { build: 'println(teams[1][0])', p: 'Print the first name in the second team of teams' }
      ] },
      { t: 'Grids', s: [
        { k: 'Rows and columns', x: ['A list of lists of the same size makes a grid, like a board game. The outer index is the row, from the top. The inner index is the column, from the left.'], c: 'val board = listOf(\n    listOf("X", "O", "X"),\n    listOf("O", "X", "O")\n)\nprintln(board[1][2])', o: 'O' },
        { out: 'val board = listOf(\n    listOf("X", "O", "X"),\n    listOf("O", "X", "O")\n)\nprintln(board[0][1])', a: 'O', w: ['X', 'XOX', '[O, X, O]'], y: 'Row 0 is X O X, and column 1 of it is O.' },
        { q: 'In board[row][col], what does col count?', a: 'Places from the left, starting at 0', w: ['Rows from the top', 'Places from the right', 'The number of rows'], y: 'The second index picks the column within the row.' },
        { k: 'Making a grid', x: ['List(n) { ... } makes a list of n values. The lambda gives each value, and it is the index. Nest two to make a grid.', 'MutableList works the same way and gives lists you can change.'], c: 'println(List(3) { it * 2 })\nval grid = MutableList(2) { MutableList(3) { 0 } }\ngrid[1][2] = 7\nprintln(grid)', o: '[0, 2, 4]\n[[0, 0, 0], [0, 0, 7]]' },
        { out: 'println(List(4) { it + 1 })', a: '[1, 2, 3, 4]', w: ['[0, 1, 2, 3]', '4', '[4, 4, 4, 4]'], y: 'it is 0, 1, 2 and 3, and each has 1 added.' },
        { out: 'val grid = MutableList(2) { MutableList(2) { 0 } }\ngrid[0][1] = 5\nprintln(grid)', a: '[[0, 5], [0, 0]]', w: ['[[5, 0], [0, 0]]', '[[0, 0], [5, 0]]', '[[0, 5], [0, 5]]'], y: 'Row 0, column 1 is set to 5. The other cells stay 0.' },
        { k: 'Rows of text', x: ['A grid of letters can be a list of strings. Indexing a string gives a Char, so cave[row][col] still works.'], c: 'val cave = listOf(\n    "#..",\n    ".#."\n)\nprintln(cave[1][1])\nprintln(cave.sumOf { row -> row.count { it == \'#\' } })', o: '#\n2' },
        { out: 'val cave = listOf("..#", "#..")\nprintln(cave[0][2])', a: '#', w: ['.', '..#', '0'], y: 'Row 0 is ..#, and column 2 of it is #.' },
        { fill: 'val grid = MutableList(3) { MutableList(3) { ___ } }', p: 'Make a 3 by 3 grid filled with false', a: 'false', w: ['0', 'it', 'null'], y: 'The inner lambda gives the starting value of every cell.' },
        { tf: 'In grid[2][0], the 2 picks the row.', a: true, y: 'The first index picks the inner list, which is the row.' },
        { build: 'grid[1][2] = 7', p: 'Set row 1, column 2 of grid to 7' }
      ] },
      { t: 'Maps of lists', s: [
        { k: 'A list for each key', x: ['A map value can be a list. This suits data such as the pets each person owns.'], c: 'val owners = mapOf(\n    "Ada" to listOf("cat", "dog"),\n    "Sam" to listOf("fish")\n)\nprintln(owners["Ada"])\nprintln(owners["Ada"]?.size)', o: '[cat, dog]\n2' },
        { out: 'val owners = mapOf("Ada" to listOf("cat", "dog"), "Sam" to listOf("fish"))\nprintln(owners["Sam"]?.first())', a: 'fish', w: ['[fish]', 'cat', 'null'], y: 'owners["Sam"] is [fish], and its first value is fish.' },
        { q: 'Why is ?. used after owners["Ada"]?', a: 'The key might be missing, so the lookup is nullable', w: ['Lists always need ?.', 'To change the list', 'Maps cannot hold lists otherwise'], y: 'A map lookup can give null, so its type is List<String>?.' },
        { out: 'val owners = mapOf("Ada" to listOf("cat", "dog"))\nprintln(owners["Zoe"]?.size ?: 0)', a: '0', w: ['null', '2', 'An exception'], y: 'Zoe is not a key, so ?. gives null and ?: gives 0.' },
        { k: 'getOrPut', x: ['getOrPut(key) { ... } gives the value for a key. If the key is missing, it runs the lambda, stores the result under the key, and gives that.', 'It is the usual way to add to a list in a map.'], c: 'val owners = mutableMapOf<String, MutableList<String>>()\nowners.getOrPut("Ada") { mutableListOf() }.add("cat")\nowners.getOrPut("Ada") { mutableListOf() }.add("dog")\nprintln(owners)', o: '{Ada=[cat, dog]}' },
        { out: 'val owners = mutableMapOf<String, MutableList<String>>()\nowners.getOrPut("Sam") { mutableListOf() }.add("fish")\nowners.getOrPut("Mia") { mutableListOf() }.add("cat")\nprintln(owners)', a: '{Sam=[fish], Mia=[cat]}', w: ['{Sam=[fish, cat]}', '{Mia=[cat], Sam=[fish]}', '{Sam=fish, Mia=cat}'], y: 'Each name is new, so each gets its own list, in the order they were added.' },
        { out: 'val words = listOf("ant", "bee", "ape")\nval byLetter = mutableMapOf<Char, MutableList<String>>()\nfor (w in words) {\n    byLetter.getOrPut(w[0]) { mutableListOf() }.add(w)\n}\nprintln(byLetter)', a: '{a=[ant, ape], b=[bee]}', w: ['{a=[ant], b=[bee], a=[ape]}', '{a=ant, b=bee}', '{a=[ape], b=[bee]}'], y: 'ant and ape share the key a, so they go in the same list.' },
        { tf: 'getOrPut runs its lambda every time it is called.', a: false, y: 'The lambda runs only when the key is missing.' },
        { fill: 'groups.___(key) { mutableListOf() }.add(item)', a: 'getOrPut', w: ['getOrDefault', 'put', 'find'], y: 'getOrPut makes and stores a new list the first time a key is seen.' },
        { build: 'val owners = mutableMapOf<String, MutableList<String>>()', p: 'Make an empty mutable map from String to a mutable list of String, called owners' }
      ] },
      { t: 'Reshaping data', s: [
        { k: 'flatten', x: ['flatten() turns a list of lists into one list, with the inner values in order.'], c: 'val nums = listOf(listOf(1, 2), listOf(3), listOf(4, 5))\nprintln(nums.flatten())', o: '[1, 2, 3, 4, 5]' },
        { out: 'println(listOf(listOf("a"), listOf("b", "c")).flatten())', a: '[a, b, c]', w: ['[[a], [b, c]]', '[a, [b, c]]', 'abc'], y: 'The inner lists are joined into one list.' },
        { k: 'flatMap', x: ['flatMap runs a lambda that gives a list for each value, then flattens all those lists into one. It is map and flatten in one step.'], c: 'val lines = listOf("a b", "c d e")\nprintln(lines.flatMap { it.split(" ") })', o: '[a, b, c, d, e]' },
        { out: 'val lines = listOf("hi there", "bye")\nprintln(lines.map { it.split(" ") })', a: '[[hi, there], [bye]]', w: ['[hi, there, bye]', '[hi there, bye]', '[2, 1]'], y: 'map keeps each split as its own list.' },
        { out: 'val lines = listOf("hi there", "bye")\nprintln(lines.flatMap { it.split(" ") })', a: '[hi, there, bye]', w: ['[[hi, there], [bye]]', '[hi there, bye]', '3'], y: 'flatMap joins the pieces into one list.' },
        { k: 'groupBy', x: ['groupBy sorts values into a map of lists. The lambda gives the key for each value, and values with the same key share a list.'], c: 'val words = listOf("ant", "bee", "dove", "cat")\nprintln(words.groupBy { it.length })', o: '{3=[ant, bee, cat], 4=[dove]}' },
        { out: 'val nums = listOf(1, 2, 3, 4, 5)\nprintln(nums.groupBy { it % 2 == 0 })', a: '{false=[1, 3, 5], true=[2, 4]}', w: ['{true=[2, 4], false=[1, 3, 5]}', '[[1, 3, 5], [2, 4]]', '{false=3, true=2}'], y: 'The keys appear in the order first seen, and 1 gives false first.' },
        { out: 'data class Pet(val name: String, val kind: String)\n\nval pets = listOf(Pet("Kodo", "fox"), Pet("Rex", "dog"), Pet("Ash", "fox"))\nval byKind = pets.groupBy { it.kind }\nprintln(byKind["fox"]?.map { it.name })', a: '[Kodo, Ash]', w: ['[Kodo]', '[Rex]', '2'], y: 'Kodo and Ash are both foxes.' },
        { match: [['flatten()', 'a list of lists becomes one list'], ['flatMap', 'a list for each value, joined'], ['groupBy', 'a map of lists by key'], ['getOrPut', 'get a value, or store a new one']] },
        { tf: 'groupBy gives back a map.', a: true, y: 'Its keys come from the lambda and its values are lists.' },
        { build: 'val byKind = pets.groupBy { it.kind }', p: 'Group pets by their kind and store the map in byKind' }
      ] }
    ] },
    { t: 'Choosing a collection', d: 'Sets, pairs, lookup maps, stacks and queues, and when to use each.', lessons: [
      { t: 'Sets', s: [
        { k: 'No repeats', x: ['A set holds values with no repeats. Adding a value that is already there does nothing. setOf makes one.', 'A set made with setOf keeps the order values were first added.'], c: 'val tags = setOf("red", "blue", "red")\nprintln(tags)\nprintln(tags.size)', o: '[red, blue]\n2' },
        { out: 'println(setOf(3, 1, 3, 2, 1))', a: '[3, 1, 2]', w: ['[3, 1, 3, 2, 1]', '[1, 2, 3]', '[3, 2, 1]'], y: 'Repeats are dropped and the order of first appearance is kept.' },
        { q: 'What is the main thing a set does that a list does not?', a: 'It never holds the same value twice', w: ['It keeps values sorted', 'It can hold different types', 'It cannot change size'], y: 'A set keeps one copy of each value.' },
        { k: 'Mutable sets', x: ['mutableSetOf makes a set you can change. add gives true if the value was new and false if it was already there.'], c: 'val seen = mutableSetOf("Ada")\nprintln(seen.add("Sam"))\nprintln(seen.add("Ada"))\nprintln(seen)', o: 'true\nfalse\n[Ada, Sam]' },
        { out: 'val seen = mutableSetOf<Int>()\nseen.add(4)\nseen.add(4)\nseen.add(7)\nprintln(seen.size)', a: '2', w: ['3', '1', '0'], y: 'The second 4 is not added, so the set holds 4 and 7.' },
        { out: 'val seen = mutableSetOf("cat")\nprintln(seen.add("cat"))', a: 'false', w: ['true', '[cat]', 'cat'], y: 'cat was already there, so add gives false.' },
        { k: 'Removing repeats', x: ['toSet() turns a list into a set. distinct() gives a list with the repeats removed. Both keep the order of first appearance.'], c: 'val votes = listOf("cat", "dog", "cat")\nprintln(votes.toSet())\nprintln(votes.distinct())', o: '[cat, dog]\n[cat, dog]' },
        { out: 'println(listOf(5, 5, 6, 5).distinct().size)', a: '2', w: ['4', '3', '1'], y: 'Only 5 and 6 are left.' },
        { fill: 'val unique = names.___()', p: 'Give a list of names with the repeats removed', a: 'distinct', w: ['sorted', 'flatten', 'reversed'], y: 'distinct keeps the first copy of each value.' },
        { tf: 'You can use in to ask whether a value is in a set.', a: true, y: 'in works on sets as it does on lists and ranges.' },
        { build: 'val seen = mutableSetOf<String>()', p: 'Make an empty mutable set of String called seen' }
      ] },
      { t: 'Set operations', s: [
        { k: 'union', x: ['a union b gives a set of everything in a or b. union sits between its two values, with no dot or brackets. A function that can be used like this is called infix.'], c: 'val a = setOf(1, 2, 3)\nval b = setOf(3, 4)\nprintln(a union b)', o: '[1, 2, 3, 4]' },
        { out: 'val a = setOf("tea", "jam")\nval b = setOf("jam", "pie")\nprintln(a union b)', a: '[tea, jam, pie]', w: ['[tea, jam, jam, pie]', '[jam]', '[tea, pie]'], y: 'Every value from either set, with jam only once.' },
        { k: 'intersect and subtract', x: ['a intersect b keeps only the values in both. a subtract b keeps the values of a that are not in b.'], c: 'val a = setOf(1, 2, 3)\nval b = setOf(3, 4)\nprintln(a intersect b)\nprintln(a subtract b)', o: '[3]\n[1, 2]' },
        { out: 'val ada = setOf("cats", "chess", "maths")\nval sam = setOf("chess", "maths", "golf")\nprintln(ada intersect sam)', a: '[chess, maths]', w: ['[cats, golf]', '[cats, chess, maths, golf]', '[cats]'], y: 'chess and maths are liked by both.' },
        { out: 'val ada = setOf("cats", "chess", "maths")\nval sam = setOf("chess", "maths", "golf")\nprintln(ada subtract sam)', a: '[cats]', w: ['[golf]', '[cats, golf]', '[chess, maths]'], y: 'cats is the only thing Ada likes that Sam does not.' },
        { match: [['a union b', 'in a or b'], ['a intersect b', 'in both a and b'], ['a subtract b', 'in a but not in b'], ['x in a', 'is x one of the values?']] },
        { q: 'Two classes have lists of pupils. Which finds pupils in both classes?', a: 'intersect', w: ['union', 'subtract', 'distinct'], y: 'intersect keeps values found in both.' },
        { k: 'Infix with a dot', x: ['Infix functions can also be called the normal way, with a dot and brackets. a.union(b) is the same as a union b.'], c: 'val a = setOf(1, 2)\nprintln(a.union(setOf(5)))', o: '[1, 2, 5]' },
        { tf: 'setOf(1, 2) union setOf(2, 3) has 4 values.', a: false, y: 'It is [1, 2, 3]: the 2 appears only once.' },
        { bug: ['val a = setOf(1, 2)', 'val b = setOf(2, 3)', 'println(a.intersect b)'], a: 2, y: 'Use a intersect b, or a.intersect(b). A dot with no brackets is an error.' },
        { build: 'println(a intersect b)', p: 'Print the values that are in both a and b' }
      ] },
      { t: 'Pairs and lookup maps', s: [
        { k: 'Pair', x: ['A Pair holds two values. The word to makes a Pair, which is why mapOf uses it. first and second read the two parts. A Pair prints in round brackets.'], c: 'val p = "Ada" to 9\nprintln(p)\nprintln(p.first)\nprintln(p.second)', o: '(Ada, 9)\nAda\n9' },
        { out: 'val p = Pair("tea", 2)\nprintln(p.second * 3)', a: '6', w: ['tea', '2', '222'], y: 'second is 2, and 2 * 3 is 6.' },
        { out: 'val (name, age) = "Mia" to 8\nprintln("$name: $age")', a: 'Mia: 8', w: ['(Mia, 8)', 'name: age', 'Mia to 8'], y: 'A Pair splits into two names, like a data class.' },
        { k: 'Triple and when to stop', x: ['Triple holds three values: first, second and third. For anything more, or when the values need clear names, write a data class instead.'], c: 'val t = Triple("Ada", 9, true)\nprintln(t)\nprintln(t.third)', o: '(Ada, 9, true)\ntrue' },
        { q: 'A function returns a name, an age, an email and a score. What should it return?', a: 'A data class with four named properties', w: ['A Pair', 'A Triple', 'Four separate returns'], y: 'Named properties are clearer than first, second and third.' },
        { k: 'Lists into maps', x: ['associateWith makes a map from a list: each value becomes a key, and the lambda gives its value. associateBy does the reverse: the lambda gives the key and each value stays the value.'], c: 'val words = listOf("tea", "cake")\nprintln(words.associateWith { it.length })', o: '{tea=3, cake=4}' },
        { out: 'println(listOf(2, 3).associateWith { it * it })', a: '{2=4, 3=9}', w: ['{4=2, 9=3}', '[4, 9]', '{2=2, 3=3}'], y: 'Each number is a key, and its square is the value.' },
        { out: 'data class Pet(val id: Int, val name: String)\n\nval pets = listOf(Pet(7, "Kodo"), Pet(9, "Rex"))\nval byId = pets.associateBy { it.id }\nprintln(byId[9]?.name)', a: 'Rex', w: ['Kodo', '9', 'null'], y: 'The map uses each id as a key, so byId[9] is the Rex pet.' },
        { q: 'Why build a map with associateBy instead of searching the list with find?', a: 'Looking up a key in a map is quicker than searching a long list', w: ['find does not work on objects', 'Maps use less memory', 'Lists cannot hold objects'], y: 'The last unit of this section explains why a map lookup is fast.' },
        { fill: 'val byId = pets.___ { it.id }', p: 'Make a map from each pet\'s id to the pet', a: 'associateBy', w: ['associateWith', 'groupBy', 'map'], y: 'associateBy uses the lambda for the key and keeps each pet as the value.' },
        { build: 'val p = "Ada" to 9', p: 'Make a Pair of "Ada" and 9 using to, called p' }
      ] },
      { t: 'Stacks and queues', s: [
        { k: 'A stack', x: ['A stack is like a pile of plates: you add to the top and take from the top. The last one in is the first one out.', 'ArrayDeque can be a stack. addLast puts a value on top, and removeLast takes it off and gives it back.'], c: 'val stack = ArrayDeque<String>()\nstack.addLast("a")\nstack.addLast("b")\nprintln(stack.removeLast())\nprintln(stack)', o: 'b\n[a]' },
        { out: 'val stack = ArrayDeque<Int>()\nstack.addLast(1)\nstack.addLast(2)\nstack.addLast(3)\nprintln(stack.removeLast())', a: '3', w: ['1', '2', '[1, 2]'], y: 'The last value added, 3, is the first taken off.' },
        { q: 'An undo button undoes the most recent change first. Which fits?', a: 'A stack', w: ['A queue', 'A set', 'A sorted list'], y: 'Last in, first out matches undo.' },
        { k: 'A queue', x: ['A queue is like a line at a shop: join at the back, leave from the front. The first one in is the first one out.', 'With ArrayDeque, addLast joins the back and removeFirst leaves from the front.'], c: 'val line = ArrayDeque<String>()\nline.addLast("Ada")\nline.addLast("Sam")\nprintln(line.removeFirst())\nprintln(line)', o: 'Ada\n[Sam]' },
        { out: 'val line = ArrayDeque<String>()\nline.addLast("Mia")\nline.addLast("Leo")\nline.addLast("Zoe")\nprintln(line.removeFirst())', a: 'Mia', w: ['Zoe', 'Leo', '[Leo, Zoe]'], y: 'Mia joined first, so she leaves first.' },
        { out: 'val q = ArrayDeque(listOf(1, 2, 3))\nq.removeFirst()\nq.addLast(4)\nprintln(q)', a: '[2, 3, 4]', w: ['[1, 2, 3, 4]', '[4, 2, 3]', '[1, 2, 3]'], y: '1 leaves from the front and 4 joins the back.' },
        { k: 'Which collection?', x: ['List: values in order, reached by index. Set: no repeats and fast in checks. Map: look up a value by a key. ArrayDeque: add and remove at both ends.', 'Picking the right one makes code shorter and faster.'] },
        { match: [['List', 'ordered values by index'], ['Set', 'no repeats'], ['Map', 'look up by key'], ['ArrayDeque', 'add and remove at either end']] },
        { q: 'You need to count how many times each word appears. Which collection fits best?', a: 'A Map from word to count', w: ['A Set of words', 'A queue', 'A Triple'], y: 'Each word is a key and its count is the value.' },
        { tf: 'A queue gives back values in the order they were added.', a: true, y: 'First in, first out.' },
        { build: 'val stack = ArrayDeque<Int>()', p: 'Make an empty ArrayDeque of Int called stack' }
      ] }
    ] },
    { t: 'Sorting and searching', d: 'Put values in order and find what you need.', lessons: [
      { t: 'Sorting values', s: [
        { k: 'sorted', x: ['sorted() gives a new list in order, smallest first. sortedDescending() gives largest first. The original list does not change.'], c: 'val nums = listOf(5, 2, 9, 1)\nprintln(nums.sorted())\nprintln(nums.sortedDescending())\nprintln(nums)', o: '[1, 2, 5, 9]\n[9, 5, 2, 1]\n[5, 2, 9, 1]' },
        { out: 'println(listOf(30, 10, 20).sorted())', a: '[10, 20, 30]', w: ['[30, 20, 10]', '[30, 10, 20]', '[10, 30, 20]'], y: 'sorted puts the smallest first.' },
        { out: 'val nums = listOf(4, 8, 6)\nval top = nums.sortedDescending()\nprintln(top[0])', a: '8', w: ['4', '6', '[8, 6, 4]'], y: 'Sorted largest first, index 0 is the biggest.' },
        { k: 'Sorting text', x: ['Strings sort in dictionary order, letter by letter. Every capital letter comes before every small letter, so "Zoe" comes before "ada".'], c: 'println(listOf("pear", "fig", "apple").sorted())\nprintln(listOf("ada", "Zoe").sorted())', o: '[apple, fig, pear]\n[Zoe, ada]' },
        { out: 'println(listOf("Sam", "Ada", "Mia").sorted())', a: '[Ada, Mia, Sam]', w: ['[Sam, Mia, Ada]', '[Sam, Ada, Mia]', '[Ada, Sam, Mia]'], y: 'A comes before M, and M before S.' },
        { out: 'println(listOf("bee", "Cat", "ant").sorted())', a: '[Cat, ant, bee]', w: ['[ant, bee, Cat]', '[ant, Cat, bee]', '[bee, Cat, ant]'], y: 'Capital C comes before every small letter.' },
        { k: 'reversed', x: ['reversed() gives the list back to front. It does not sort.'], c: 'println(listOf(3, 1, 2).reversed())', o: '[2, 1, 3]' },
        { q: 'What does listOf(3, 1, 2).reversed() give?', a: '[2, 1, 3]', w: ['[3, 2, 1]', '[1, 2, 3]', '[3, 1, 2]'], y: 'reversed only flips the order. It does not sort.' },
        { tf: 'nums.sorted() changes the order of nums itself.', a: false, y: 'sorted gives a new list. nums stays as it was.' },
        { fill: 'println(scores.___())', p: 'Print scores from highest to lowest', a: 'sortedDescending', w: ['sorted', 'reversed', 'distinct'], y: 'sortedDescending puts the largest first.' },
        { build: 'val ordered = nums.sorted()', p: 'Store nums sorted smallest first in ordered' }
      ] },
      { t: 'Sorting by a property', s: [
        { k: 'sortedBy', x: ['sortedBy sorts by whatever the lambda gives for each value. It works for objects, which have no natural order of their own.'], c: 'data class Pet(val name: String, val age: Int)\n\nval pets = listOf(Pet("Rex", 5), Pet("Kodo", 3))\nprintln(pets.sortedBy { it.age }.map { it.name })', o: '[Kodo, Rex]' },
        { out: 'data class Pet(val name: String, val age: Int)\n\nval pets = listOf(Pet("Rex", 5), Pet("Kodo", 3), Pet("Ash", 9))\nprintln(pets.sortedBy { it.age }.first().name)', a: 'Kodo', w: ['Rex', 'Ash', '3'], y: 'Kodo, at 3, is the youngest, so comes first.' },
        { out: 'println(listOf("kiwi", "fig", "banana").sortedBy { it.length })', a: '[fig, kiwi, banana]', w: ['[banana, fig, kiwi]', '[banana, kiwi, fig]', '[3, 4, 6]'], y: 'The lengths are 4, 3 and 6, so fig comes first.' },
        { k: 'sortedByDescending', x: ['sortedByDescending sorts by the lambda, largest first. It suits leader boards.'], c: 'data class Player(val name: String, val score: Int)\n\nval ps = listOf(Player("Ada", 7), Player("Sam", 12))\nprintln(ps.sortedByDescending { it.score }.map { it.name })', o: '[Sam, Ada]' },
        { out: 'data class Player(val name: String, val score: Int)\n\nval ps = listOf(Player("Mia", 4), Player("Leo", 9), Player("Zoe", 6))\nprintln(ps.sortedByDescending { it.score }.map { it.name })', a: '[Leo, Zoe, Mia]', w: ['[Mia, Zoe, Leo]', '[Leo, Mia, Zoe]', '[9, 6, 4]'], y: '9, then 6, then 4.' },
        { k: 'Ties keep their order', x: ['When two values give the same key, they stay in the order they had before. A sort that does this is called stable.'], c: 'val words = listOf("bb", "aa", "c")\nprintln(words.sortedBy { it.length })', o: '[c, bb, aa]' },
        { out: 'println(listOf("dog", "cat", "ox").sortedBy { it.length })', a: '[ox, dog, cat]', w: ['[ox, cat, dog]', '[dog, cat, ox]', '[cat, dog, ox]'], y: 'dog and cat tie on 3, so they keep their old order.' },
        { q: 'Why does a list of Pet objects need sortedBy rather than sorted?', a: 'Kotlin does not know which property to sort pets by', w: ['sorted only works on strings', 'Data classes cannot be sorted', 'sorted would change the pets'], y: 'The lambda says what to compare.' },
        { bug: ['data class Pet(val name: String, val age: Int)', 'val pets = listOf(Pet("Rex", 5), Pet("Kodo", 3))', 'val young = pets.sortedBy(it.age)', 'println(young)'], a: 2, y: 'The lambda goes in curly brackets: sortedBy { it.age }.' },
        { tf: 'sortedByDescending { it.score } puts the highest score first.', a: true, y: 'Descending means largest first.' },
        { build: 'val ranked = ps.sortedByDescending { it.score }', p: 'Store ps sorted by score, highest first, in ranked' }
      ] },
      { t: 'More than one rule', s: [
        { k: 'thenBy', x: ['To sort by one property and break ties with another, build a comparator. A comparator is an object that decides which of two values comes first.', 'compareBy makes one from a lambda, and thenBy adds a second rule for ties. sortedWith uses it.'], c: 'data class Pet(val name: String, val kind: String)\n\nval pets = listOf(Pet("Rex", "dog"), Pet("Ash", "cat"), Pet("Ace", "dog"))\nval order = compareBy<Pet> { it.kind }.thenBy { it.name }\nprintln(pets.sortedWith(order).map { it.name })', o: '[Ash, Ace, Rex]' },
        { out: 'data class Pet(val name: String, val kind: String)\n\nval pets = listOf(Pet("Zed", "cat"), Pet("Bo", "dog"), Pet("Al", "cat"))\nval order = compareBy<Pet> { it.kind }.thenBy { it.name }\nprintln(pets.sortedWith(order).map { it.name })', a: '[Al, Zed, Bo]', w: ['[Al, Bo, Zed]', '[Zed, Al, Bo]', '[Bo, Al, Zed]'], y: 'cats come before dogs, and Al before Zed among the cats.' },
        { q: 'When is the thenBy rule used?', a: 'Only when the first rule gives a tie', w: ['Always, before the first rule', 'Only for the last value', 'Never, unless the list is empty'], y: 'The second rule only breaks ties.' },
        { k: 'Descending in a comparator', x: ['compareByDescending and thenByDescending sort largest first. Mix them as needed.'], c: 'data class Player(val name: String, val score: Int)\n\nval ps = listOf(Player("Sam", 5), Player("Ada", 9), Player("Bo", 5))\nval order = compareByDescending<Player> { it.score }.thenBy { it.name }\nprintln(ps.sortedWith(order).map { it.name })', o: '[Ada, Bo, Sam]' },
        { out: 'data class Player(val name: String, val score: Int)\n\nval ps = listOf(Player("Mia", 3), Player("Leo", 8), Player("Ann", 3))\nval order = compareByDescending<Player> { it.score }.thenBy { it.name }\nprintln(ps.sortedWith(order).map { it.name })', a: '[Leo, Ann, Mia]', w: ['[Leo, Mia, Ann]', '[Ann, Mia, Leo]', '[Mia, Ann, Leo]'], y: 'Leo has the top score. Ann and Mia tie, so they go by name.' },
        { k: 'Sorting in place', x: ['A mutable list can sort itself. sort(), sortBy { } and sortWith(order) change the list itself and give back nothing.'], c: 'val nums = mutableListOf(3, 1, 2)\nnums.sort()\nprintln(nums)', o: '[1, 2, 3]' },
        { out: 'val names = mutableListOf("kiwi", "fig", "plum")\nnames.sortBy { it.length }\nprintln(names)', a: '[fig, kiwi, plum]', w: ['[kiwi, fig, plum]', '[fig, plum, kiwi]', '[plum, kiwi, fig]'], y: 'fig is shortest. kiwi and plum tie on 4 and keep their order.' },
        { bug: ['val nums = mutableListOf(3, 1, 2)', 'val sortedNums = nums.sort()', 'println(sortedNums[0])'], a: 1, y: 'sort() changes nums and gives back nothing. Use nums.sorted() for a new list.' },
        { match: [['sorted()', 'new list, smallest first'], ['sort()', 'sorts the mutable list itself'], ['sortedBy { }', 'new list, by a property'], ['sortedWith(order)', 'new list, by a comparator']] },
        { q: 'What is a comparator?', a: 'An object that decides which of two values comes first', w: ['A list that is already sorted', 'A function that removes repeats', 'A loop that compares every value'], y: 'sortedWith uses a comparator to put values in order.' },
        { build: 'val sortedPets = pets.sortedWith(order)', p: 'Store pets sorted with the comparator order in sortedPets' }
      ] },
      { t: 'Searching', s: [
        { k: 'The biggest and smallest', x: ['maxOrNull() and minOrNull() give the biggest and smallest value, or null for an empty list. maxByOrNull and minByOrNull do the same by a property and give the whole object.'], c: 'data class Pet(val name: String, val age: Int)\n\nval pets = listOf(Pet("Rex", 5), Pet("Kodo", 3))\nprintln(listOf(4, 9, 2).maxOrNull())\nprintln(pets.maxByOrNull { it.age }?.name)', o: '9\nRex' },
        { out: 'println(listOf(7, 3, 8).minOrNull())', a: '3', w: ['8', '7', 'null'], y: '3 is the smallest value.' },
        { out: 'println(listOf<Int>().maxOrNull() ?: 0)', a: '0', w: ['null', 'An exception', '-1'], y: 'The list is empty, so maxOrNull gives null and ?: gives 0.' },
        { out: 'data class Player(val name: String, val score: Int)\n\nval ps = listOf(Player("Mia", 4), Player("Leo", 9))\nprintln(ps.minByOrNull { it.score }?.name)', a: 'Mia', w: ['Leo', '4', 'null'], y: 'Mia has the lowest score.' },
        { k: 'Linear search', x: ['find and indexOfFirst look at each value in turn until one passes. This is called a linear search. It works on any list, sorted or not.', 'indexOfFirst gives the index of the first match, or -1.'], c: 'val nums = listOf(1, 3, 5, 7)\nprintln(nums.indexOfFirst { it > 4 })\nprintln(nums.indexOfFirst { it > 9 })', o: '2\n-1' },
        { out: 'println(listOf("ant", "bee", "cat").indexOfFirst { it.startsWith("b") })', a: '1', w: ['0', '-1', 'bee'], y: 'bee is at index 1.' },
        { k: 'Binary search', x: ['On a sorted list, binarySearch is much faster. It looks at the middle value, then throws away the half that cannot hold the target, again and again.', 'It gives the index if found, or a negative number if not.'], c: 'val nums = listOf(2, 4, 6, 8, 10)\nprintln(nums.binarySearch(8))', o: '3' },
        { out: 'val nums = listOf(1, 3, 5, 7, 9)\nprintln(nums.binarySearch(5))', a: '2', w: ['5', '3', '-1'], y: '5 is at index 2.' },
        { tf: 'binarySearch gives correct answers on a list that is not sorted.', a: false, y: 'It relies on the order to throw away half the list. Unsorted, the answer is unreliable.' },
        { q: 'binarySearch on a sorted list does not find the value. What does it give?', a: 'A negative number', w: ['0', 'null', 'The last index'], y: 'A negative result means the value is not there.' },
        { build: 'println(pets.maxByOrNull { it.age }?.name)', p: 'Print the name of the oldest pet, or null if there are none' }
      ] }
    ] },
    { t: 'Recursion', d: 'Functions that call themselves to solve problems made of smaller copies.', lessons: [
      { t: 'A function that calls itself', s: [
        { k: 'Recursion', x: ['A function may call itself. This is called recursion. Each call works on a smaller problem, until the problem is so small the answer is obvious.', 'That smallest case is the base case. It stops the calls.'], c: 'fun countdown(n: Int) {\n    if (n == 0) { println("Go"); return }\n    println(n)\n    countdown(n - 1)\n}\n\ncountdown(3)', o: '3\n2\n1\nGo' },
        { out: 'fun countdown(n: Int) {\n    if (n == 0) { println("Go"); return }\n    println(n)\n    countdown(n - 1)\n}\n\ncountdown(2)', a: '2\n1\nGo', w: ['2\n1\n0\nGo', 'Go', '2\nGo'], y: 'It prints 2, then 1, then n is 0, so it prints Go and stops.' },
        { q: 'What is the base case in countdown?', a: 'n == 0', w: ['countdown(n - 1)', 'println(n)', 'n - 1'], y: 'When n is 0, the function stops calling itself.' },
        { k: 'Without a base case', x: ['A recursive function with no base case, or one it never reaches, calls itself forever. Each call uses some memory, so soon the program stops with StackOverflowError.'], c: 'fun forever(n: Int) {\n    forever(n + 1)   // never stops\n}' },
        { tf: 'Every recursive function needs a case where it stops calling itself.', a: true, y: 'Without a base case, the calls never end.' },
        { bug: ['fun countdown(n: Int) {', '    if (n == 0) return', '    println(n)', '    countdown(n + 1)', '}'], a: 3, y: 'n + 1 moves away from 0, so the base case is never reached. It should be n - 1.' },
        { k: 'Before or after the call', x: ['Lines before the recursive call run on the way down. Lines after it run on the way back up, once the smaller calls have finished.'], c: 'fun show(n: Int) {\n    if (n == 0) return\n    show(n - 1)\n    println(n)\n}\n\nshow(3)', o: '1\n2\n3' },
        { out: 'fun show(n: Int) {\n    if (n == 0) return\n    println(n)\n    show(n - 1)\n}\n\nshow(3)', a: '3\n2\n1', w: ['1\n2\n3', '3', '0\n1\n2\n3'], y: 'The println comes before the call, so it runs on the way down.' },
        { out: 'fun stars(n: Int) {\n    if (n == 0) return\n    print("*")\n    stars(n - 1)\n}\n\nstars(4)', a: '****', w: ['*', '***', '*\n*\n*\n*'], y: 'Each call prints one star, four calls before n reaches 0.' },
        { fill: 'fun countdown(n: Int) {\n    if (n == 0) return\n    println(n)\n    countdown(___)\n}', a: 'n - 1', w: ['n', 'n + 1', '0'], y: 'Each call must move closer to the base case.' },
        { build: 'if (n == 0) return', p: 'Write the base case: leave the function when n is 0' }
      ] },
      { t: 'Recursion that returns', s: [
        { k: 'Building an answer', x: ['A recursive function can return a value. The factorial of 4 is 4 * 3 * 2 * 1. That is 4 times the factorial of 3, a smaller copy of the same problem.'], c: 'fun fact(n: Int): Int = if (n <= 1) 1 else n * fact(n - 1)\n\nprintln(fact(4))', o: '24' },
        { out: 'fun fact(n: Int): Int = if (n <= 1) 1 else n * fact(n - 1)\n\nprintln(fact(3))', a: '6', w: ['3', '9', '24'], y: '3 * 2 * 1 is 6.' },
        { out: 'fun fact(n: Int): Int = if (n <= 1) 1 else n * fact(n - 1)\n\nprintln(fact(1))', a: '1', w: ['0', '2', 'An error'], y: 'n is 1, so the base case gives 1 straight away.' },
        { k: 'The return type is required', x: ['A one-line function can usually leave out its return type. A recursive one cannot: Kotlin needs the type to check the call inside it. Leaving it out is an error.'], c: 'fun fact(n: Int) = if (n <= 1) 1 else n * fact(n - 1)   // error\nfun fact(n: Int): Int = if (n <= 1) 1 else n * fact(n - 1)   // fine' },
        { bug: ['fun power(b: Int, e: Int) = if (e == 0) 1 else b * power(b, e - 1)', 'println(power(2, 3))'], a: 0, y: 'A recursive function needs its return type: fun power(b: Int, e: Int): Int = ...' },
        { out: 'fun power(b: Int, e: Int): Int = if (e == 0) 1 else b * power(b, e - 1)\n\nprintln(power(2, 5))', a: '32', w: ['10', '25', '7'], y: '2 multiplied by itself 5 times is 32.' },
        { k: 'Recursion on a list', x: ['A list is its first value plus the rest of the list. drop(1) gives the rest. The base case is the empty list.'], c: 'fun total(nums: List<Int>): Int =\n    if (nums.isEmpty()) 0 else nums[0] + total(nums.drop(1))\n\nprintln(total(listOf(2, 4, 6)))', o: '12' },
        { out: 'fun count(nums: List<Int>): Int =\n    if (nums.isEmpty()) 0 else 1 + count(nums.drop(1))\n\nprintln(count(listOf(5, 5, 5, 5)))', a: '4', w: ['20', '5', '0'], y: 'Each call adds 1 for one value, and there are four values.' },
        { q: 'In total(nums), what does the base case return for an empty list?', a: '0', w: ['1', 'null', 'The first value'], y: 'The total of no numbers is 0.' },
        { tf: 'listOf(2, 4, 6).drop(1) gives [4, 6].', a: true, y: 'drop(1) leaves out the first value.' },
        { build: 'else n * fact(n - 1)', p: 'Write the else part of fact: n times the factorial of n minus 1' }
      ] },
      { t: 'Recursion on nested data', s: [
        { k: 'Shapes that repeat', x: ['Recursion shines when data contains smaller copies of itself. A folder holds files and other folders, which hold files and folders, and so on.'], c: 'data class Folder(\n    val name: String,\n    val files: Int,\n    val subs: List<Folder> = listOf()\n)' },
        { q: 'Why does Folder suit recursion?', a: 'A folder contains folders, which have the same shape', w: ['Folders are always small', 'It is a data class', 'It has a default value'], y: 'Each sub-folder is a smaller copy of the same problem.' },
        { k: 'Counting every file', x: ['The total is this folder\'s files plus the total of each sub-folder. A folder with no sub-folders is the base case: sumOf on an empty list gives 0.'], c: 'fun total(f: Folder): Int = f.files + f.subs.sumOf { total(it) }\n\nval pics = Folder("pics", 3)\nval docs = Folder("docs", 2, listOf(Folder("old", 4)))\nprintln(total(Folder("home", 1, listOf(pics, docs))))', o: '10' },
        { out: 'fun total(f: Folder): Int = f.files + f.subs.sumOf { total(it) }\n\nprintln(total(Folder("a", 5)))', a: '5', w: ['0', '1', 'An error'], y: 'a has no sub-folders, so its total is just its own 5 files.' },
        { out: 'fun total(f: Folder): Int = f.files + f.subs.sumOf { total(it) }\n\nval inner = Folder("b", 2)\nprintln(total(Folder("a", 1, listOf(inner, inner))))', a: '5', w: ['3', '2', '1'], y: '1 + 2 + 2 is 5.' },
        { k: 'How deep?', x: ['The depth of a folder is 1 plus the depth of its deepest sub-folder. maxOfOrNull gives the biggest value from a lambda, or null for an empty list.'], c: 'fun depth(f: Folder): Int = 1 + (f.subs.maxOfOrNull { depth(it) } ?: 0)\n\nval tree = Folder("a", 0, listOf(Folder("b", 0, listOf(Folder("c", 0)))))\nprintln(depth(tree))', o: '3' },
        { out: 'fun depth(f: Folder): Int = 1 + (f.subs.maxOfOrNull { depth(it) } ?: 0)\n\nprintln(depth(Folder("a", 9)))', a: '1', w: ['0', '9', '10'], y: 'No sub-folders, so maxOfOrNull gives null, ?: gives 0, and 1 + 0 is 1.' },
        { out: 'fun names(f: Folder): List<String> = listOf(f.name) + f.subs.flatMap { names(it) }\n\nprintln(names(Folder("a", 0, listOf(Folder("b", 0), Folder("c", 0)))))', a: '[a, b, c]', w: ['[b, c]', '[a]', '[[a], [b], [c]]'], y: 'Each folder gives its own name, then the names below it. + joins two lists.' },
        { tf: 'listOf(1) + listOf(2, 3) gives [1, 2, 3].', a: true, y: '+ on two lists gives a new list with the values of both.' },
        { fill: 'fun total(f: Folder): Int = f.files + f.subs.sumOf { ___(it) }', a: 'total', w: ['f', 'files', 'subs'], y: 'The function calls itself on each sub-folder.' },
        { build: 'f.subs.sumOf { total(it) }', p: 'Add up the total of every sub-folder of f' }
      ] },
      { t: 'Limits of recursion', s: [
        { k: 'The call stack', x: ['Each call that has not finished yet waits on the call stack. The stack has limited room. Thousands of nested calls are fine, but a very deep recursion can still throw StackOverflowError.'], c: 'fun total(n: Int): Int = if (n == 0) 0 else n + total(n - 1)\n\nprintln(total(100))   // 5050\n// total(1000000) throws StackOverflowError' },
        { q: 'Why can a correct recursive function still throw StackOverflowError?', a: 'It goes too many calls deep for the stack', w: ['Its base case is wrong', 'It returns the wrong type', 'Recursion is not allowed on big numbers'], y: 'Every waiting call takes room on the stack.' },
        { k: 'tailrec', x: ['If the recursive call is the very last thing a function does, mark it tailrec. Kotlin then turns it into a loop, so it never runs out of stack.', 'This often needs an extra parameter that carries the answer so far.'], c: 'tailrec fun total(n: Int, acc: Int = 0): Int =\n    if (n == 0) acc else total(n - 1, acc + n)\n\nprintln(total(4))', o: '10' },
        { out: 'tailrec fun total(n: Int, acc: Int = 0): Int =\n    if (n == 0) acc else total(n - 1, acc + n)\n\nprintln(total(3))', a: '6', w: ['3', '0', '10'], y: '3 + 2 + 1 is 6, carried in acc.' },
        { q: 'Which call can be tailrec?', a: 'return total(n - 1, acc + n)', w: ['return n + total(n - 1)', 'return 2 * total(n - 1)', 'return total(n - 1) + 1'], y: 'Only when nothing is left to do after the call is it the last thing.' },
        { tf: 'n + total(n - 1) is a tail call.', a: false, y: 'The addition happens after the call returns, so the call is not last.' },
        { k: 'Repeated work', x: ['Some recursions do the same work many times. fib(n) calls fib(n - 1) and fib(n - 2), which both call fib(n - 3), and so on. The number of calls explodes.', 'Storing each answer in a map the first time is called memoisation.'], c: 'val memo = mutableMapOf<Int, Int>()\nfun fib(n: Int): Int =\n    if (n < 2) n else memo.getOrPut(n) { fib(n - 1) + fib(n - 2) }\n\nprintln(fib(10))', o: '55' },
        { out: 'fun fib(n: Int): Int = if (n < 2) n else fib(n - 1) + fib(n - 2)\n\nprintln(fib(6))', a: '8', w: ['6', '13', '5'], y: 'The values go 0, 1, 1, 2, 3, 5, 8, so fib(6) is 8.' },
        { q: 'How does memoisation make fib fast?', a: 'Each fib(n) is worked out once, then read from the map', w: ['It uses tailrec', 'It skips the base case', 'It runs on two threads'], y: 'getOrPut only runs the lambda when the answer is not stored yet.' },
        { match: [['base case', 'where the calls stop'], ['StackOverflowError', 'too many calls deep'], ['tailrec', 'turns a last-call recursion into a loop'], ['memoisation', 'store answers to avoid repeat work']] },
        { build: 'total(n - 1, acc + n)', p: 'Write the tail call: total with n minus 1, and acc plus n' }
      ] }
    ] },
    { t: 'How fast is it?', d: 'Reason about how code slows down as data grows.', lessons: [
      { t: 'Counting steps', s: [
        { k: 'Growth, not seconds', x: ['Timing code depends on the computer. A better question is: when the data doubles, how much more work is there?', 'We count steps, such as how many times a loop runs, and see how that grows.'], c: 'var steps = 0\nfor (n in listOf(4, 8, 1, 9)) {\n    steps += 1\n}\nprintln(steps)', o: '4' },
        { out: 'var steps = 0\nfor (i in 1..10) {\n    steps += 1\n}\nprintln(steps)', a: '10', w: ['1', '55', '11'], y: 'The loop runs once for each number from 1 to 10.' },
        { q: 'A loop visits each value of a list once. The list doubles in size. What happens to the steps?', a: 'They double', w: ['They stay the same', 'They go up by one', 'They square'], y: 'One step per value, so twice the values means twice the steps.' },
        { k: 'Loops in loops', x: ['A loop inside a loop runs the inner loop once for every turn of the outer one. For n values each, that is n times n steps.'], c: 'var steps = 0\nfor (i in 1..3) {\n    for (j in 1..3) {\n        steps += 1\n    }\n}\nprintln(steps)', o: '9' },
        { out: 'var steps = 0\nfor (i in 1..4) {\n    for (j in 1..4) {\n        steps += 1\n    }\n}\nprintln(steps)', a: '16', w: ['8', '4', '256'], y: '4 turns of the outer loop, each with 4 inner turns.' },
        { out: 'var steps = 0\nfor (i in 1..5) {\n    steps += 1\n}\nfor (j in 1..5) {\n    steps += 1\n}\nprintln(steps)', a: '10', w: ['25', '5', '15'], y: 'These loops are one after the other, not nested, so 5 + 5.' },
        { k: 'Hidden loops', x: ['Many tools loop for you. sum, filter, map, in on a list and indexOf each look at every value. A filter inside a loop is a loop in a loop.'], c: 'for (a in list) {\n    if (a in other) { }   // in walks through other\n}' },
        { q: 'Which line loops over the whole list nums?', a: 'nums.filter { it > 3 }', w: ['nums[2]', 'nums.size', 'nums.first()'], y: 'filter has to test every value.' },
        { tf: 'list.size has to count the values one by one.', a: false, y: 'A list keeps its size, so reading it is one step.' },
        { fill: 'for (i in 1..n) {\n    for (j in 1..n) {\n        steps += 1\n    }\n}\n// steps is n ___ n', a: 'times', w: ['plus', 'minus', 'divided by'], y: 'The inner loop runs n times for each of the n outer turns.' },
        { build: 'for (j in 1..n) {', p: 'Start a loop with j going from 1 to n' }
      ] },
      { t: 'Big O', s: [
        { k: 'Big O', x: ['Big O names how work grows with the size of the data, called n. O(n) means the work grows in step with n. O(1) means the work stays the same however big n gets.', 'Say it "order n" and "order one".'], c: 'nums[5]         // O(1): one step\nnums.sum()      // O(n): every value' },
        { q: 'What does O(1) mean?', a: 'The work does not grow with the data', w: ['It takes one second', 'It runs once per value', 'It only works for one value'], y: 'O(1) is a fixed amount of work, whatever n is.' },
        { match: [['nums[3]', 'O(1)'], ['nums.sum()', 'O(n)'], ['nums.size', 'O(1), the size is stored'], ['nums.filter { it > 0 }', 'O(n), tests every value']] },
        { k: 'Constants do not count', x: ['Big O ignores fixed numbers. Two loops one after another are 2n steps, still O(n). What matters is the shape of the growth.'], c: 'for (n in nums) { }   // n steps\nfor (n in nums) { }   // n more\n// 2n steps: still O(n)' },
        { tf: 'Two separate loops over the same list are O(n).', a: true, y: '2n grows in step with n, so it is still O(n).' },
        { k: 'Lists, sets and maps', x: ['x in list checks values one by one, O(n). A set or map stores values by a hash, a number worked out from the value, and jumps straight to the right place. x in set and map[key] are O(1) on average.'], c: 'val names = listOf("Ada", "Sam", "Mia")   // in: O(n)\nval seen = names.toSet()                  // in: O(1)\nprintln("Mia" in seen)', o: 'true' },
        { q: 'You check whether a name is among 1 million names, many times. Which is faster?', a: 'A set', w: ['A list', 'A sorted list with indexOf', 'They are all the same'], y: 'in on a set is O(1) on average, while a list is O(n).' },
        { q: 'What is map[key] on average?', a: 'O(1)', w: ['O(n)', 'O(n * n)', 'It depends on the value'], y: 'A map jumps to the key by its hash.' },
        { out: 'val seen = setOf("cat", "dog")\nprintln("cow" in seen)', a: 'false', w: ['true', 'cow', 'null'], y: 'cow is not in the set.' },
        { bug: ['val banned = loadBannedList()   // 1 million names, as a List', 'for (user in users) {', '    if (user in banned) println(user)', '}'], a: 0, y: 'in on a big list is slow inside a loop. Make banned a set with toSet().' },
        { build: 'val seen = names.toSet()', p: 'Turn names into a set called seen for fast in checks' }
      ] },
      { t: 'O(n squared)', s: [
        { k: 'Nested loops', x: ['Comparing every value with every other value is a loop in a loop: O(n²), said "order n squared". Double the data and the work goes up four times.'], c: 'fun hasRepeat(nums: List<Int>): Boolean {\n    for (i in nums.indices)\n        for (j in nums.indices)\n            if (i != j && nums[i] == nums[j]) return true\n    return false\n}' },
        { q: 'An O(n²) function takes 1 second for 1,000 values. Roughly how long for 2,000?', a: '4 seconds', w: ['2 seconds', '1 second', '8 seconds'], y: 'Twice the data gives 2 times 2, four times the work.' },
        { out: 'fun hasRepeat(nums: List<Int>): Boolean {\n    for (i in nums.indices)\n        for (j in nums.indices)\n            if (i != j && nums[i] == nums[j]) return true\n    return false\n}\n\nprintln(hasRepeat(listOf(3, 7, 3)))', a: 'true', w: ['false', '3', '1'], y: 'Index 0 and index 2 both hold 3.' },
        { tf: 'A for loop with a single line in it can leave out the curly brackets.', a: true, y: 'Curly brackets are needed only when the body has more than one line.' },
        { k: 'A faster way', x: ['A set can find a repeat in one pass. Add each value. If add gives false, the value was already there. That is O(n).'], c: 'fun hasRepeat(nums: List<Int>): Boolean {\n    val seen = mutableSetOf<Int>()\n    for (n in nums) {\n        if (!seen.add(n)) return true\n    }\n    return false\n}' },
        { out: 'fun hasRepeat(nums: List<Int>): Boolean {\n    val seen = mutableSetOf<Int>()\n    for (n in nums) {\n        if (!seen.add(n)) return true\n    }\n    return false\n}\n\nprintln(hasRepeat(listOf(1, 2, 3)))', a: 'false', w: ['true', '3', 'An error'], y: 'Every add gives true, so the loop ends and false is returned.' },
        { q: 'Why is the set version O(n)?', a: 'It looks at each value once, and each add is O(1)', w: ['Sets sort the values', 'It uses recursion', 'It stops at the first value'], y: 'n values times one quick step each.' },
        { k: 'Even simpler', x: ['The standard library can answer this too. A list has a repeat when its distinct values are fewer than its values.'], c: 'fun hasRepeat(nums: List<Int>) = nums.distinct().size != nums.size' },
        { out: 'val nums = listOf(4, 5, 4)\nprintln(nums.distinct().size != nums.size)', a: 'true', w: ['false', '2', '3'], y: 'distinct gives 2 values, but the list has 3.' },
        { match: [['O(1)', 'the same work whatever the size'], ['O(n)', 'work grows in step with n'], ['O(n²)', 'double the data, four times the work'], ['loop inside a loop', 'usually O(n²)']] },
        { build: 'if (!seen.add(n)) return true', p: 'Return true if adding n to seen shows it was already there' }
      ] },
      { t: 'O(log n) and choosing', s: [
        { k: 'Halving', x: ['Binary search halves the list at each step. 1,000 values need about 10 steps, and 1,000,000 need about 20. Work that grows like this is O(log n).', 'O(log n) is very fast even for huge data.'], c: '// values  ->  binary search steps\n//     1,000  ->  about 10\n// 1,000,000  ->  about 20' },
        { q: 'Roughly how many halvings does binary search need for about 1,000,000 values?', a: 'About 20', w: ['About 1,000,000', 'About 500,000', 'About 1,000'], y: 'Halving 1,000,000 twenty times gets down to one value.' },
        { tf: 'n /= 2 is short for n = n / 2.', a: true, y: 'Like += and -=, /= updates the variable.' },
        { out: 'var n = 16\nvar steps = 0\nwhile (n > 1) {\n    n /= 2\n    steps += 1\n}\nprintln(steps)', a: '4', w: ['16', '8', '2'], y: '16, 8, 4, 2, 1: four halvings.' },
        { k: 'Sorting costs', x: ['Good sorting, such as sorted(), is O(n log n): a little more than O(n). Sorting once and then doing many binary searches can pay off. For a single search, a linear search is cheaper than sorting first.'], c: 'val sortedIds = ids.sorted()          // O(n log n), once\nsortedIds.binarySearch(42)              // O(log n) each time' },
        { q: 'You search a list only once. Is it worth sorting it first for binary search?', a: 'No, sorting costs more than one linear search', w: ['Yes, always sort first', 'Yes, binary search works on any list', 'No, sorting is not allowed on lists'], y: 'Sorting is O(n log n), more than the O(n) of one linear search.' },
        { k: 'Choosing', x: ['Clear code comes first. Think about speed when data can grow large: watch for loops inside loops, in on big lists, and repeated work.', 'Then measure. Section 10 shows how.'] },
        { match: [['O(1)', 'map lookup'], ['O(log n)', 'binary search'], ['O(n)', 'one loop over the list'], ['O(n log n)', 'sorting']] },
        { q: 'Which grows the slowest as n gets huge?', a: 'O(log n)', w: ['O(n)', 'O(n log n)', 'O(n²)'], y: 'Doubling n adds just one step to O(log n).' },
        { q: 'A page is slow. It checks each of 50,000 orders against a list of 50,000 customers with in. What is the best first fix?', a: 'Turn the customer list into a set', w: ['Buy a faster computer', 'Sort the orders', 'Use recursion'], y: 'That turns an O(n²) job into O(n).' },
        { fill: 'val sortedIds = ids.sorted()\nprintln(sortedIds.___(42))', p: 'Find 42 quickly in the sorted list', a: 'binarySearch', w: ['indexOf', 'filter', 'find'], y: 'binarySearch is O(log n) on a sorted list.' },
        { build: 'val index = sortedIds.binarySearch(42)', p: 'Store the result of a binary search for 42 in sortedIds in index' }
      ] }
    ] }
  ]
});

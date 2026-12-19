'use strict';
K.section('php', {
  t: 'Data and algorithms', d: 'Nested data, the right structure for the job, sorting, searching, recursion and speed.',
  units: [
    { t: 'Nested data', d: 'Reach into, reshape and group data that has layers.', lessons: [
      { t: 'Deep values', s: [
        { k: 'Layers of data', x: ['Real data often has layers: a list of users, where each user has a list of pets. Each extra pair of square brackets goes one layer deeper.', 'Read the brackets from left to right: first which user, then which key, then which pet.'], c: '$users = [\n    ["name" => "Ada", "pets" => ["cat", "dog"]],\n    ["name" => "Leo", "pets" => ["fish"]],\n];\necho $users[0]["pets"][1];', o: 'dog' },
        { out: '$users = [\n    ["name" => "Ada", "pets" => ["cat", "dog"]],\n    ["name" => "Leo", "pets" => ["fish"]],\n];\necho $users[1]["pets"][0];', a: 'fish', w: ['cat', 'dog', 'Leo'], y: 'Index 1 is Leo, and his first pet is fish.' },
        { out: '$users = [\n    ["name" => "Ada", "pets" => ["cat", "dog"]],\n    ["name" => "Leo", "pets" => ["fish"]],\n];\necho count($users[0]["pets"]);', a: '2', w: ['1', '3', '0'], y: 'Ada has two pets in her list.' },
        { q: 'Which line prints Ada from the $users array above?', a: 'echo $users[0]["name"];', w: ['echo $users["name"][0];', 'echo $users["Ada"];', 'echo $users[1]["name"];'], y: 'First pick the user by position, then the key name.' },
        { k: 'Safe deep reads', x: ['Reading a key that does not exist gives a warning. ?? works at any depth: if any layer is missing, you get the fallback and no warning.'], c: '$config = ["db" => ["host" => "localhost"]];\necho $config["db"]["port"] ?? 3306;', o: '3306' },
        { out: '$config = ["db" => ["host" => "localhost"]];\necho $config["db"]["host"] ?? "none";', a: 'localhost', w: ['none', 'db', '3306'], y: 'The host key exists, so its value is used.' },
        { out: '$config = ["db" => ["host" => "localhost"]];\necho $config["mail"]["host"] ?? "none";', a: 'none', w: ['localhost', 'An error', 'mail'], y: 'There is no mail key at all, so ?? gives the fallback.' },
        { k: 'Looping through layers', x: ['A foreach inside a foreach walks two layers: the outer loop visits each record, the inner loop visits a list inside it.'], c: '$users = [\n    ["name" => "Ada", "pets" => ["cat", "dog"]],\n    ["name" => "Leo", "pets" => ["fish"]],\n];\nforeach ($users as $u) {\n    foreach ($u["pets"] as $p) {\n        echo "$p ";\n    }\n}', o: 'cat dog fish ' },
        { out: '$teams = [\n    "red" => ["Ada", "Sam"],\n    "blue" => ["Mia"],\n];\nforeach ($teams as $team => $players) {\n    echo $team . ":" . count($players) . " ";\n}', a: 'red:2 blue:1 ', w: ['red:Ada blue:Mia ', 'red:1 blue:2 ', '2 1 '], y: 'For each team, its name and the number of players are printed.' },
        { tf: '?? avoids a warning even when the outer key is missing.', a: true, y: '?? checks every layer, so a missing outer key also gives the fallback.' },
        { fill: 'echo $users[0]["pets"]___ ?? "no pets";', p: 'Print the first pet of the first user, or no pets', a: '[0]', w: ['[1]', '["0"]', '->0'], y: 'One more [0] reaches the first pet in the list.' },
        { build: 'echo $users[1]["pets"][0];', p: 'Print the first pet of the user at index 1' }
      ] },
      { t: 'Pulling out a column', s: [
        { k: 'array_column', x: ['A list of records is like a table. array_column takes one column out of it: every value for one key.'], c: '$items = [\n    ["name" => "Pen", "price" => 2],\n    ["name" => "Pad", "price" => 5],\n    ["name" => "Ink", "price" => 3],\n];\necho implode(", ", array_column($items, "name"));', o: 'Pen, Pad, Ink' },
        { out: '$items = [\n    ["name" => "Pen", "price" => 2],\n    ["name" => "Pad", "price" => 5],\n    ["name" => "Ink", "price" => 3],\n];\necho implode(" ", array_column($items, "price"));', a: '2 5 3', w: ['Pen Pad Ink', '2 3 5', '10'], y: 'The price column, in the order of the records.' },
        { k: 'Combining with other tools', x: ['Once you have a column, the array tools you know work on it: array_sum, max, min, count.'], c: '// $items as before\n$prices = array_column($items, "price");\necho array_sum($prices) . " " . max($prices);', o: '10 5' },
        { out: '// $items: Pen 2, Pad 5, Ink 3\n$prices = array_column($items, "price");\necho min($prices);', a: '2', w: ['3', '5', 'Pen'], y: 'The smallest price is 2.' },
        { k: 'Keyed by another column', x: ['A third value names a column to use as the keys. The result is a lookup table, such as name to price.'], c: '// $items as before\n$prices = array_column($items, "price", "name");\necho $prices["Pad"];', o: '5' },
        { out: '// $items: Pen 2, Pad 5, Ink 3\n$prices = array_column($items, "price", "name");\necho $prices["Ink"] * 2;', a: '6', w: ['3', '10', 'InkInk'], y: 'Ink costs 3, and 3 times 2 is 6.' },
        { out: '// $items: Pen 2, Pad 5, Ink 3\n$prices = array_column($items, "price", "name");\necho implode(",", array_keys($prices));', a: 'Pen,Pad,Ink', w: ['2,5,3', '0,1,2', 'name,price'], y: 'The names became the keys.' },
        { q: 'What does array_column($rows, "email", "id") give?', a: 'A lookup from each id to its email', w: ['A list of ids', 'A list of emails in order', 'The first row'], y: 'The second value is the column of values, the third the column of keys.' },
        { match: [['array_column($r, "name")', 'every name, as a list'], ['array_column($r, "price", "name")', 'name to price'], ['array_sum', 'adds up a list'], ['max', 'the biggest value']] },
        { bug: ['$rows = [["id" => 1, "name" => "Ada"]];', '$names = array_column("name", $rows);', 'echo $names[0];'], a: 1, y: 'The array goes first, then the column: array_column($rows, "name").' },
        { build: '$names = array_column($users, "name");', p: 'Store every name from the records in $users in $names' }
      ] },
      { t: 'Grouping', s: [
        { k: 'Grouping into lists', x: ['To group records, use the group as a key and add each record to the list under it.', '$groups[$key][] = ... makes the list the first time and adds to it every time after.'], c: '$food = [\n    ["name" => "apple", "type" => "fruit"],\n    ["name" => "kale", "type" => "veg"],\n    ["name" => "pear", "type" => "fruit"],\n];\n$groups = [];\nforeach ($food as $f) {\n    $groups[$f["type"]][] = $f["name"];\n}' },
        { out: '// $groups built from $food as in the card\necho implode(" ", $groups["fruit"]);', a: 'apple pear', w: ['apple kale pear', 'kale', 'fruit'], y: 'Only apple and pear have the type fruit.' },
        { out: '// $groups built from $food as in the card\necho count($groups);', a: '2', w: ['3', '1', '0'], y: 'There are two types, fruit and veg, so two keys.' },
        { q: 'The first time $groups["veg"][] = "kale"; runs, $groups["veg"] does not exist. What happens?', a: 'PHP makes the list and puts kale in it', w: ['A fatal error', 'kale is lost', 'It must be made first with []'], y: 'Adding with [] to a missing key makes a new array there.' },
        { k: 'Counting per group', x: ['To count in place of listing, add 1 under the key. ?? 0 gives the starting count the first time.'], c: '$votes = ["red", "blue", "red", "red"];\n$counts = [];\nforeach ($votes as $v) {\n    $counts[$v] = ($counts[$v] ?? 0) + 1;\n}\necho $counts["red"];', o: '3' },
        { out: '$votes = ["red", "blue", "red", "green", "blue"];\n$counts = [];\nforeach ($votes as $v) {\n    $counts[$v] = ($counts[$v] ?? 0) + 1;\n}\necho $counts["blue"];', a: '2', w: ['1', '3', '5'], y: 'blue appears twice.' },
        { k: 'Totals per group', x: ['The same shape adds up amounts: add the amount under the key in place of 1.'], c: '$sales = [["shop" => "A", "sum" => 5], ["shop" => "B", "sum" => 2], ["shop" => "A", "sum" => 4]];\n$totals = [];\nforeach ($sales as $s) {\n    $totals[$s["shop"]] = ($totals[$s["shop"]] ?? 0) + $s["sum"];\n}\necho $totals["A"];', o: '9' },
        { out: '$sales = [["shop" => "A", "sum" => 5], ["shop" => "B", "sum" => 2], ["shop" => "B", "sum" => 6]];\n$totals = [];\nforeach ($sales as $s) {\n    $totals[$s["shop"]] = ($totals[$s["shop"]] ?? 0) + $s["sum"];\n}\necho $totals["B"];', a: '8', w: ['2', '6', '13'], y: 'Shop B has 2 and 6, which make 8.' },
        { fill: '$groups[$p["city"]]___ = $p["name"];', p: 'Add the name to the list for its city', a: '[]', w: ['[0]', '.', '+'], y: 'Empty square brackets add to the end of the list under that key.' },
        { bug: ['$counts = [];', 'foreach ($words as $w) {', '    $counts[$w] = $counts[$w] + 1;', '}'], a: 2, y: 'The first time a word is seen its key is missing, which gives a warning. Use ($counts[$w] ?? 0) + 1.' },
        { build: '$groups[$type][] = $name;', p: 'Add $name to the end of the list for $type in $groups' }
      ] },
      { t: 'Changing nested data', s: [
        { k: 'foreach works on a copy', x: ['Inside foreach, the loop variable is a copy of each value. Changing it does not change the array.'], c: '$prices = [1, 2, 3];\nforeach ($prices as $p) {\n    $p = $p * 10;\n}\necho implode(" ", $prices);', o: '1 2 3' },
        { out: '$names = ["ada", "leo"];\nforeach ($names as $n) {\n    $n = ucfirst($n);\n}\necho implode(" ", $names);', a: 'ada leo', w: ['Ada Leo', 'Ada leo', 'ada Leo'], y: '$n is a copy, so the array is unchanged.' },
        { k: 'Writing through the key', x: ['To change the array, write back to it with the key. Use the two variable form of foreach to get the key.', 'This works at any depth: $rows[$i]["price"] changes one field of one record.'], c: '$rows = [["name" => "Pen", "price" => 2], ["name" => "Pad", "price" => 5]];\nforeach ($rows as $i => $row) {\n    $rows[$i]["price"] = $row["price"] * 2;\n}\necho $rows[1]["price"];', o: '10' },
        { out: '$prices = [1, 2, 3];\nforeach ($prices as $i => $p) {\n    $prices[$i] = $p * 10;\n}\necho implode(" ", $prices);', a: '10 20 30', w: ['1 2 3', '10', '0 10 20'], y: 'Each value is written back through its key.' },
        { k: 'By reference', x: ['An & before the loop variable makes it point at the real value, not a copy. Changes then go into the array.', 'Always unset the variable after the loop. It still points at the last value, and reusing it later causes odd bugs.'], c: '$prices = [1, 2, 3];\nforeach ($prices as &$p) {\n    $p = $p * 10;\n}\nunset($p);\necho implode(" ", $prices);', o: '10 20 30' },
        { out: '$scores = [4, 5];\nforeach ($scores as &$s) {\n    $s++;\n}\nunset($s);\necho implode(" ", $scores);', a: '5 6', w: ['4 5', '5 5', '4 6'], y: 'With &, each $s++ changes the real value in the array.' },
        { q: 'Why unset($p) after foreach ($prices as &$p)?', a: '$p still points at the last value and could change it by accident', w: ['To delete the array', 'To free the loop for reuse', 'PHP needs it to finish the loop'], y: 'After the loop $p is still tied to the last slot of the array.' },
        { out: '$a = [1, 2, 3];\nforeach ($a as &$v) {}\nforeach ($a as $v) {}\necho implode(",", $a);', a: '1,2,2', w: ['1,2,3', '3,3,3', '1,1,1'], y: 'Without unset, the second loop writes each value into the last slot through $v. The last write copies 2 there.' },
        { tf: 'foreach ($list as $item) lets you change $list by changing $item.', a: false, y: 'Without &, $item is a copy.' },
        { fill: 'foreach ($rows as ___ => $row) {\n    $rows[$i]["done"] = true;\n}', a: '$i', w: ['$row', '&$i', '$key[]'], y: 'The key variable must be $i, because the body writes to $rows[$i].' },
        { build: 'foreach ($prices as &$p) {', p: 'Start a foreach over $prices where $p points at each real value' }
      ] }
    ] },
    { t: 'Choosing the right structure', d: 'Lists, lookups, sets, stacks and queues, and when a class is better than an array.', lessons: [
      { t: 'Lists or lookups', s: [
        { k: 'Two shapes', x: ['A list keeps values in order: a queue of names, the lines of a file. You find things by position.', 'A keyed array is a lookup: name to age, product code to price. You find things by key.'], c: '$queue = ["Ada", "Leo", "Mia"];          // order matters\n$ages = ["Ada" => 10, "Leo" => 12];    // look up by name' },
        { q: 'You need the price of a product from its code. Which shape fits?', a: 'A keyed array from code to price', w: ['A list of prices', 'A list of codes', 'Two separate lists'], y: 'A lookup by code is exactly what a keyed array does.' },
        { q: 'You need the order people joined a waiting list. Which shape fits?', a: 'A list', w: ['A keyed array from name to true', 'A keyed array from age to name', 'A single string'], y: 'The order matters, and a list keeps it.' },
        { k: 'Searching is slow, lookup is fast', x: ['in_array checks the values one by one until it finds a match. For a long list, that is a lot of checks.', 'isset on a key goes straight to it, however big the array. So when you will look things up often, make the thing you look for the key.'], c: '$banned = ["sam" => true, "leo" => true];\nif (isset($banned["leo"])) {\n    echo "Blocked";\n}', o: 'Blocked' },
        { out: '$banned = ["sam" => true, "leo" => true];\necho isset($banned["mia"]) ? "Blocked" : "Welcome";', a: 'Welcome', w: ['Blocked', 'mia', 'true'], y: 'There is no mia key, so isset gives false.' },
        { tf: 'isset($map[$key]) gets slower as the array grows, in the same way in_array does.', a: false, y: 'isset jumps straight to the key. in_array may have to look at every value.' },
        { out: '$stock = ["tea" => 3, "jam" => 0];\nforeach (["tea", "jam", "egg"] as $item) {\n    echo isset($stock[$item]) ? $stock[$item] : "-";\n}', a: '30-', w: ['3-', '30', '3--'], y: 'tea has 3 and jam has 0, both set. egg is missing.' },
        { match: [['list', 'order and position'], ['keyed array', 'lookup by key'], ['in_array', 'checks values one by one'], ['isset($a[$k])', 'goes straight to the key']] },
        { fill: 'if (___($prices[$code])) {\n    echo $prices[$code];\n}', p: 'Check that $code is a key in $prices', a: 'isset', w: ['in_array', 'count', 'array_sum'], y: 'isset checks that the key exists with a value that is not null.' },
        { build: 'if (isset($banned[$name])) {', p: 'Start an if that checks whether $name is a key in $banned' }
      ] },
      { t: 'Sets', s: [
        { k: 'A set of values', x: ['A set is a collection where each value appears once and order does not matter: the tags on a post, the users online.', 'PHP has no separate set type. Use a keyed array with the values as keys.'], c: '$online = [];\n$online["ada"] = true;\n$online["leo"] = true;\n$online["ada"] = true; // already there\necho count($online);', o: '2' },
        { out: '$seen = [];\nforeach (["a", "b", "a", "c", "b"] as $x) {\n    $seen[$x] = true;\n}\necho implode("", array_keys($seen));', a: 'abc', w: ['abacb', 'ab', 'cba'], y: 'Each value becomes a key once. Keys keep the order they were first added.' },
        { k: 'Flipping a list', x: ['array_flip swaps keys and values. It turns a list into a set you can check with isset.', 'Do this once, before a loop, rather than calling in_array inside it.'], c: '$allowed = array_flip(["png", "jpg", "gif"]);\necho isset($allowed["jpg"]) ? "ok" : "no";', o: 'ok' },
        { out: '$allowed = array_flip(["png", "jpg"]);\necho $allowed["jpg"];', a: '1', w: ['0', 'jpg', 'true'], y: 'jpg was at index 1, so after flipping its value is 1.' },
        { k: 'isset or array_key_exists', x: ['isset gives false when the key exists but holds null. array_key_exists only asks whether the key is there.'], c: '$a = ["x" => null];\nvar_dump(isset($a["x"]));\nvar_dump(array_key_exists("x", $a));', o: 'bool(false)\nbool(true)' },
        { out: '$prefs = ["theme" => null, "size" => 12];\necho array_key_exists("theme", $prefs) ? "yes" : "no";', a: 'yes', w: ['no', 'null', 'theme'], y: 'The key theme exists, even though its value is null.' },
        { q: 'Which call removes repeated values from a list?', a: 'array_unique', w: ['array_flip', 'array_keys', 'array_reverse'], y: 'array_unique keeps the first of each value and drops repeats.' },
        { tf: 'In a set built from keys, adding a value that is already there makes a second copy.', a: false, y: 'A key can only exist once, so it is simply set again.' },
        { match: [['array_flip', 'swaps keys and values'], ['array_key_exists', 'is the key there at all'], ['isset', 'key there and not null'], ['array_unique', 'drops repeated values']] },
        { fill: '$a = ["x" => null];\nif (___("x", $a)) {\n    echo "has x";\n}', p: 'Print has x even though the value is null', a: 'array_key_exists', w: ['isset', 'in_array', 'array_flip'], y: 'array_key_exists only asks whether the key is there, so null does not matter.' },
        { build: '$allowed = array_flip($types);', p: 'Turn the list $types into a set in $allowed' }
      ] },
      { t: 'Stacks and queues', s: [
        { k: 'A stack', x: ['A stack is last in, first out, like a pile of plates. You add to the top and take from the top.', 'In PHP, add with $stack[] = ... and take the last value off with array_pop, which also gives it back.'], c: '$stack = [];\n$stack[] = "a";\n$stack[] = "b";\necho array_pop($stack);\necho count($stack);', o: 'b1' },
        { out: '$undo = ["type A", "type B", "delete"];\necho array_pop($undo) . " | ";\necho array_pop($undo);', a: 'delete | type B', w: ['type A | type B', 'delete | delete', 'type B | delete'], y: 'array_pop takes from the end, so the newest action comes off first.' },
        { q: 'Which is a good use for a stack?', a: 'An undo history', w: ['A queue at a shop', 'A list of prices to add up', 'A set of tags'], y: 'Undo takes back the most recent action first: last in, first out.' },
        { k: 'A queue', x: ['A queue is first in, first out, like a line at a shop. Add at the end and take from the front.', 'array_shift takes the first value off and gives it back. The rest move up.'], c: '$line = ["Ada", "Leo"];\n$line[] = "Mia";\necho array_shift($line) . "\\n";\necho implode(" ", $line);', o: 'Ada\nLeo Mia' },
        { out: '$jobs = ["send", "print"];\n$jobs[] = "save";\narray_shift($jobs);\necho implode(" ", $jobs);', a: 'print save', w: ['send print', 'send print save', 'save'], y: 'save joins the end, and the first job, send, is taken off.' },
        { k: 'The front of the line', x: ['array_unshift adds to the front. array_push adds to the end, like [].', 'array_shift and array_unshift renumber every value, so on very long arrays they are slow. PHP also has SplQueue and SplStack classes built for this.'], c: '$a = [2, 3];\narray_unshift($a, 1);\narray_push($a, 4);\necho implode(" ", $a);', o: '1 2 3 4' },
        { match: [['array_pop', 'takes from the end'], ['array_shift', 'takes from the front'], ['array_push', 'adds to the end'], ['array_unshift', 'adds to the front']] },
        { out: '$s = [1];\n$s[] = 2;\n$s[] = 3;\narray_pop($s);\n$s[] = 4;\necho implode(" ", $s);', a: '1 2 4', w: ['1 2 3 4', '2 3 4', '1 4'], y: '3 is popped off, then 4 is added on top.' },
        { tf: 'A queue gives back the oldest value first.', a: true, y: 'First in, first out.' },
        { fill: '$next = ___($queue);', p: 'Take the first person off the front of $queue', a: 'array_shift', w: ['array_pop', 'array_unshift', 'array_push'], y: 'array_shift removes and gives back the first value.' },
        { build: '$last = array_pop($stack);', p: 'Take the top value off $stack and store it in $last' }
      ] },
      { t: 'Arrays or objects', s: [
        { k: 'When an array is not enough', x: ['An array accepts any key. A typo such as $user["nmae"] just makes a new key or gives a warning later.', 'A class writes down the fields once. Editors and checking tools then spot a wrong name before the code even runs.'], c: '$user = ["name" => "Ada"];\n$user["nmae"] = "Leo"; // a new key, no error\necho $user["name"];', o: 'Ada' },
        { q: 'Why did the last card still print Ada?', a: 'The typo made a new key, nmae, and left name alone', w: ['PHP fixed the typo', 'Strings cannot be changed', 'Arrays are read only'], y: 'An array accepts any key, so the mistake went into a new one.' },
        { k: 'Typed properties', x: ['A property can have a type, written before its name. A close match is turned into that type: "5" becomes the int 5. A value that cannot fit, such as "lots", is refused with a TypeError.', 'Types make a record class a clear, checked description of the data.'], c: 'class Item {\n    public string $name = "";\n    public int $qty = 0;\n}\n$i = new Item();\n$i->qty = 3;\necho $i->qty;', o: '3' },
        { out: 'class Item {\n    public string $name = "";\n    public int $qty = 0;\n}\n$i = new Item();\n$i->qty = "5";\nvar_dump($i->qty);', a: 'int(5)', w: ['string(1) "5"', 'int(0)', 'An error'], y: 'The string "5" looks like a whole number, so PHP turns it into int 5 for the typed property.' },
        { q: 'What happens with $i->qty = "lots"; when qty is an int property?', a: 'PHP throws a TypeError', w: ['qty becomes 0', 'qty becomes "lots"', 'Nothing at all'], y: '"lots" cannot become an int, so the typed property refuses it.' },
        { k: 'A record class', x: ['With promoted properties, a typed record fits in a few lines. Use arrays for quick lookups and lists, and a class when a record is passed around a lot.'], c: 'class Product {\n    public function __construct(\n        public string $name,\n        public int $price,\n    ) {}\n}\n$p = new Product("Pen", 2);\necho $p->name;', o: 'Pen' },
        { out: 'class Product {\n    public function __construct(\n        public string $name,\n        public int $price,\n    ) {}\n}\n$list = [new Product("Pen", 2), new Product("Pad", 5)];\necho $list[1]->price;', a: '5', w: ['2', 'Pad', '7'], y: 'Index 1 is the Pad object, whose price is 5.' },
        { tf: 'A comma after the last parameter, as in the card, is allowed in PHP.', a: true, y: 'A trailing comma is allowed, and it makes adding a parameter later tidier.' },
        { match: [['keyed array', 'quick lookups'], ['list', 'values in order'], ['class', 'a checked record passed around'], ['typed property', 'refuses wrong types']] },
        { fill: 'class User {\n    public ___ $email = "";\n}', p: 'Make $email a property that only holds strings', a: 'string', w: ['text', 'str', 'String()'], y: 'The type name for text is string.' },
        { build: 'public int $qty = 0;', p: 'Write a public property $qty that holds an int and starts at 0' }
      ] }
    ] },
    { t: 'Sorting', d: 'Sort by values or keys, with your own rules, and by several fields at once.', lessons: [
      { t: 'Keeping keys', s: [
        { k: 'sort forgets keys', x: ['sort puts values in order and then numbers them 0, 1, 2. On a keyed array, the names are lost.'], c: '$ages = ["Ada" => 10, "Leo" => 8];\nsort($ages);\necho implode(",", array_keys($ages));', o: '0,1' },
        { k: 'asort and arsort', x: ['asort sorts by value but keeps each key with its value. arsort does the same, biggest first.'], c: '$ages = ["Ada" => 10, "Leo" => 8, "Mia" => 12];\nasort($ages);\necho implode(",", array_keys($ages));', o: 'Leo,Ada,Mia' },
        { out: '$ages = ["Ada" => 10, "Leo" => 8, "Mia" => 12];\narsort($ages);\necho implode(",", array_keys($ages));', a: 'Mia,Ada,Leo', w: ['Leo,Ada,Mia', '0,1,2', 'Ada,Leo,Mia'], y: 'arsort puts the biggest value first and keeps the names.' },
        { out: '$scores = ["Sam" => 3, "Zoe" => 7];\narsort($scores);\nforeach ($scores as $name => $s) {\n    echo "$name ";\n}', a: 'Zoe Sam ', w: ['Sam Zoe ', '7 3 ', '0 1 '], y: 'Zoe has the higher score, so she comes first.' },
        { k: 'ksort and krsort', x: ['ksort sorts by key, a to z. krsort sorts by key, z to a. Both keep the pairs together.'], c: '$stock = ["tea" => 3, "jam" => 1, "egg" => 6];\nksort($stock);\necho implode(",", array_keys($stock));', o: 'egg,jam,tea' },
        { out: '$stock = ["tea" => 3, "jam" => 1, "egg" => 6];\nksort($stock);\necho implode(",", $stock);', a: '6,1,3', w: ['1,3,6', '3,1,6', 'egg,jam,tea'], y: 'Sorted by key the order is egg, jam, tea, so the values are 6, 1, 3.' },
        { out: '$n = ["b" => 1, "a" => 2, "c" => 3];\nkrsort($n);\necho implode("", array_keys($n));', a: 'cba', w: ['abc', 'bac', '321'], y: 'krsort sorts by key from z to a.' },
        { match: [['sort', 'values in order, keys renumbered'], ['asort', 'values in order, keys kept'], ['arsort', 'biggest value first, keys kept'], ['ksort', 'by key, a to z'], ['krsort', 'by key, z to a']] },
        { q: 'You have name => score and want a leaderboard with names. Which function?', a: 'arsort', w: ['sort', 'rsort', 'ksort'], y: 'arsort puts the highest score first and keeps each name with it.' },
        { bug: ['$prices = ["tea" => 3, "jam" => 1];', 'sort($prices);', 'foreach ($prices as $name => $p) {', '    echo "$name costs $p\\n";', '}'], a: 1, y: 'sort throws the names away, so $name would be 0 and 1. asort keeps them.' },
        { build: 'asort($ages);', p: 'Sort $ages by value, smallest first, keeping the keys' }
      ] },
      { t: 'The spaceship', s: [
        { k: 'Comparing in one go', x: ['The spaceship operator <=> compares two values and gives back a number. -1 means the left is smaller, 0 means they are equal, and 1 means the left is bigger.'], c: 'echo 1 <=> 2;\necho "\\n";\necho 5 <=> 5;\necho "\\n";\necho 9 <=> 4;', o: '-1\n0\n1' },
        { out: 'echo 10 <=> 3;', a: '1', w: ['-1', '0', '7'], y: '10 is bigger than 3, so the result is 1.' },
        { out: 'echo 2 <=> 8;', a: '-1', w: ['1', '0', '-6'], y: 'The left side is smaller, so the result is -1.' },
        { k: 'Strings too', x: ['With strings, <=> compares in alphabetical order. Capital letters come before small letters.'], c: 'echo "apple" <=> "banana";', o: '-1' },
        { out: 'echo "pear" <=> "pear";', a: '0', w: ['1', '-1', 'true'], y: 'The two strings are equal.' },
        { out: 'echo "zoe" <=> "ada";', a: '1', w: ['-1', '0', '25'], y: 'z comes after a, so the left side is bigger.' },
        { q: 'What does $a <=> $b give when $a is smaller?', a: '-1', w: ['1', '0', 'false'], y: '-1 means the left value comes first.' },
        { k: 'Turning it round', x: ['Swap the two sides and the answer flips. $b <=> $a gives 1 where $a <=> $b gives -1. This is how you sort the other way.'], c: 'echo 2 <=> 8;\necho " ";\necho 8 <=> 2;', o: '-1 1' },
        { tf: '3 <=> 7 and 7 <=> 3 give the same answer.', a: false, y: 'Swapping the sides flips -1 and 1.' },
        { match: [['-1', 'left is smaller'], ['0', 'both are equal'], ['1', 'left is bigger']] },
        { type: 'echo $a <=> $b;', p: 'Type the line that prints the result of comparing $a with $b using the spaceship operator' }
      ] },
      { t: 'Your own order', s: [
        { k: 'usort', x: ['usort sorts with a rule you write. You give it the array and a function that compares two values, $a and $b.', 'The function gives back a negative number if $a should come first, 0 if they tie, and a positive number if $b should. <=> does exactly that.'], c: '$n = [3, 1, 2];\nusort($n, fn($a, $b) => $a <=> $b);\necho implode(" ", $n);', o: '1 2 3' },
        { out: '$n = [3, 1, 2];\nusort($n, fn($a, $b) => $b <=> $a);\necho implode(" ", $n);', a: '3 2 1', w: ['1 2 3', '3 1 2', '2 1 3'], y: 'Swapping $a and $b sorts biggest first.' },
        { out: '$words = ["kiwi", "fig", "banana"];\nusort($words, fn($a, $b) => strlen($a) <=> strlen($b));\necho implode(" ", $words);', a: 'fig kiwi banana', w: ['banana fig kiwi', 'banana kiwi fig', 'kiwi fig banana'], y: 'The rule compares lengths, so the shortest word comes first.' },
        { k: 'Sorting records', x: ['With records, compare one field of each. This sorts items by price, cheapest first.'], c: '$items = [["name" => "Pad", "price" => 5], ["name" => "Pen", "price" => 2]];\nusort($items, fn($a, $b) => $a["price"] <=> $b["price"]);\necho $items[0]["name"];', o: 'Pen' },
        { out: '$people = [["name" => "Mia", "age" => 30], ["name" => "Sam", "age" => 19], ["name" => "Ada", "age" => 25]];\nusort($people, fn($a, $b) => $a["age"] <=> $b["age"]);\necho implode(" ", array_column($people, "name"));', a: 'Sam Ada Mia', w: ['Ada Mia Sam', 'Mia Ada Sam', 'Mia Sam Ada'], y: 'Sorted by age: 19, 25, 30.' },
        { out: '$people = [["name" => "Mia", "age" => 30], ["name" => "Sam", "age" => 19]];\nusort($people, fn($a, $b) => $a["name"] <=> $b["name"]);\necho $people[0]["age"];', a: '30', w: ['19', 'Mia', 'Sam'], y: 'Sorted by name, Mia comes before Sam, and Mia is 30.' },
        { k: 'Keeping keys with uasort', x: ['usort renumbers the keys, like sort. uasort does the same job but keeps the keys.'], c: '$ages = ["Ada" => 10, "Leo" => 8];\nuasort($ages, fn($a, $b) => $a <=> $b);\necho implode(",", array_keys($ages));', o: 'Leo,Ada' },
        { tf: 'usort keeps the original keys of the array.', a: false, y: 'usort renumbers from 0. uasort keeps the keys.' },
        { fill: 'usort($items, fn($a, $b) => $a["name"] ___ $b["name"]);', p: 'Sort the items by name, a to z', a: '<=>', w: ['<', '==', '=>'], y: '<=> gives the -1, 0 or 1 that usort needs.' },
        { bug: ['$scores = [4, 9, 1];', '// biggest first', 'usort($scores, fn($a, $b) => $a <=> $b);', 'echo $scores[0];'], a: 2, y: 'For biggest first, the sides must be swapped: $b <=> $a.' },
        { type: 'usort($n, fn($a, $b) => $a <=> $b);', p: 'Type the line that sorts $n smallest first with usort and an arrow function' }
      ] },
      { t: 'Several fields at once', s: [
        { k: 'Ties', x: ['Sorting by one field often leaves ties: two people the same age. A second field decides between them.', 'Two arrays of the same size compare with <=> value by value: the first values decide, and only if they are equal do the second values count.'], c: 'echo [1, "b"] <=> [1, "a"];\necho " ";\necho [1, "z"] <=> [2, "a"];', o: '1 -1' },
        { out: 'echo [3, "a"] <=> [3, "a"];', a: '0', w: ['1', '-1', '3'], y: 'Every value is equal, so the result is 0.' },
        { out: 'echo [2, "x"] <=> [5, "a"];', a: '-1', w: ['1', '0', '-3'], y: 'The first values differ, 2 is smaller, and that decides it.' },
        { k: 'Two fields in usort', x: ['Put the fields in an array in the order they matter. This sorts by age, then by name for people of the same age.'], c: '$p = [["n" => "Zoe", "age" => 9], ["n" => "Ada", "age" => 9], ["n" => "Leo", "age" => 7]];\nusort($p, fn($a, $b) => [$a["age"], $a["n"]] <=> [$b["age"], $b["n"]]);\necho implode(" ", array_column($p, "n"));', o: 'Leo Ada Zoe' },
        { out: '$p = [["n" => "Sam", "age" => 12], ["n" => "Mia", "age" => 12], ["n" => "Ada", "age" => 15]];\nusort($p, fn($a, $b) => [$a["age"], $a["n"]] <=> [$b["age"], $b["n"]]);\necho implode(" ", array_column($p, "n"));', a: 'Mia Sam Ada', w: ['Sam Mia Ada', 'Ada Mia Sam', 'Ada Sam Mia'], y: 'Age first: Mia and Sam are 12, so their names decide. Ada at 15 comes last.' },
        { k: 'Mixed directions', x: ['To sort one field high to low and another low to high, swap $a and $b for that field only.', 'Here scores go highest first, and names a to z settle ties.'], c: 'usort($rows, fn($a, $b) =>\n    [$b["score"], $a["name"]] <=> [$a["score"], $b["name"]]\n);' },
        { out: '$r = [["name" => "Leo", "score" => 5], ["name" => "Ada", "score" => 5], ["name" => "Zoe", "score" => 8]];\nusort($r, fn($a, $b) => [$b["score"], $a["name"]] <=> [$a["score"], $b["name"]]);\necho implode(" ", array_column($r, "name"));', a: 'Zoe Ada Leo', w: ['Ada Leo Zoe', 'Zoe Leo Ada', 'Leo Ada Zoe'], y: 'Highest score first puts Zoe first. Ada and Leo tie on 5, so names go a to z.' },
        { k: 'Stable sorting', x: ['Since PHP 8.0, sorting is stable: values that tie keep the order they had before. So sorting twice, by the minor field first and then the main field, also works.'] },
        { tf: 'In PHP 8, two records that tie keep their original order after usort.', a: true, y: 'PHP 8 sorting is stable.' },
        { fill: 'usort($p, fn($a, $b) => [$a["city"], $a["name"]] ___ [$b["city"], $b["name"]]);', p: 'Sort by city, then by name', a: '<=>', w: ['==', '<', '.'], y: 'Comparing the two arrays with <=> checks city first, then name.' },
        { q: 'You sort by name first, then sort the result by age. Why does that give age order with names in order within each age?', a: 'Sorting is stable, so the second sort keeps the name order for ties', w: ['The second sort undoes the first', 'PHP remembers every sort you have done', 'It does not work in PHP'], y: 'A stable sort leaves tied values in the order they already had.' },
        { build: 'usort($rows, $byScore);', p: 'Sort $rows with usort, using the compare function stored in $byScore' }
      ] }
    ] },
    { t: 'Searching and recursion', d: 'Find things quickly, and write functions that call themselves.', lessons: [
      { t: 'Searching a list', s: [
        { k: 'Linear search', x: ['The simplest search looks at each value in turn until it finds a match. This is called a linear search.', 'Returning straight away from inside the loop stops the search as soon as the value is found. -1 means not found.'], c: 'function indexOf(array $items, $target): int {\n    foreach ($items as $i => $item) {\n        if ($item === $target) {\n            return $i;\n        }\n    }\n    return -1;\n}\necho indexOf(["a", "b", "c"], "c");', o: '2' },
        { out: 'echo indexOf(["red", "green", "blue"], "green");', p: 'Using indexOf from the card, what does this print?', a: '1', w: ['2', '0', 'green'], y: 'green is at index 1.' },
        { out: 'echo indexOf([4, 8, 15], 16);', p: 'Using indexOf from the card, what does this print?', a: '-1', w: ['3', '0', '15'], y: '16 is not in the list, so the loop ends and -1 is returned.' },
        { q: 'A list has 1000 values and the target is missing. How many does indexOf check?', a: 'All 1000', w: ['1', 'About 10', 'About 500'], y: 'It must look at every value before it can say not found.' },
        { k: 'Finding a record', x: ['The same idea finds a record by one of its fields. Give back the record, or null when nothing matches.', 'A ? before a type means "this type or null". So the return type ?array says the function gives back an array or null.'], c: 'function findUser(array $users, string $name): ?array {\n    foreach ($users as $u) {\n        if ($u["name"] === $name) {\n            return $u;\n        }\n    }\n    return null;\n}' },
        { q: 'In the card, what does ?array as the return type mean?', a: 'The function gives back an array or null', w: ['The function might not return at all', 'The array is optional to pass in', 'The array has question marks in it'], y: 'A ? before a type means that type or null.' },
        { out: '$users = [["name" => "Ada", "age" => 10], ["name" => "Leo", "age" => 12]];\n$u = findUser($users, "Leo");\necho $u["age"] ?? "none";', p: 'Using findUser from the card, what does this print?', a: '12', w: ['none', '10', 'Leo'], y: 'Leo is found and his age is 12.' },
        { out: '$users = [["name" => "Ada", "age" => 10]];\n$u = findUser($users, "Mia");\necho $u["age"] ?? "none";', p: 'Using findUser from the card, what does this print?', a: 'none', w: ['10', 'Mia', 'An error'], y: 'No match, so $u is null and ?? gives none.' },
        { tf: 'A return inside a foreach stops the loop and the function.', a: true, y: 'return ends the function at once, loop and all.' },
        { bug: ['function has(array $a, $x): bool {', '    foreach ($a as $v) {', '        if ($v === $x) return true;', '        return false;', '    }', '}'], a: 3, y: 'This returns false after checking only the first value. return false belongs after the loop.' },
        { build: 'if ($item === $target) return $i;', p: 'Write a one-line if that returns $i when $item is exactly $target' }
      ] },
      { t: 'Binary search', s: [
        { k: 'Halving the search', x: ['If a list is sorted, you can do far better. Look at the middle value. If the target is bigger, it must be in the right half; if smaller, the left half.', 'Each check throws away half of what is left. This is called binary search.'], c: '// looking for 11 in a sorted list\n// [1, 3, 5, 7, 9, 11, 13]\n// middle is 7: 11 is bigger, keep the right half\n// [9, 11, 13]\n// middle is 11: found' },
        { q: 'What must be true of a list for binary search to work?', a: 'It must be sorted', w: ['It must have an even number of values', 'It must hold only strings', 'It must be short'], y: 'Halving only works because a sorted list tells you which side the target is on.' },
        { q: 'Looking for 2 in [1, 3, 5, 7, 9, 11, 13], the middle is 7. Which half is kept?', a: 'The left half', w: ['The right half', 'Both halves', 'Neither, 2 is missing'], y: '2 is smaller than 7, so it can only be to the left.' },
        { k: 'In code', x: ['$lo and $hi mark the part still in play. The middle is intdiv($lo + $hi, 2). After each check, one end moves past the middle.', 'When $lo passes $hi, nothing is left, so the target is missing.'], c: 'function find(array $a, int $t): int {\n    $lo = 0; $hi = count($a) - 1;\n    while ($lo <= $hi) {\n        $mid = intdiv($lo + $hi, 2);\n        if ($a[$mid] === $t) return $mid;\n        if ($a[$mid] < $t) $lo = $mid + 1; else $hi = $mid - 1;\n    }\n    return -1;\n}' },
        { out: 'echo find([1, 3, 5, 7, 9, 11, 13], 11);', p: 'Using find from the card, what does this print?', a: '5', w: ['11', '6', '-1'], y: '11 is at index 5 of the list.' },
        { q: 'For find([1, 3, 5, 7, 9, 11, 13], 11), which index is checked first?', a: '3', w: ['0', '5', '6'], y: '$lo is 0 and $hi is 6, so the middle is intdiv(6, 2), which is 3.' },
        { out: 'echo find([2, 4, 6, 8], 5);', p: 'Using find from the card, what does this print?', a: '-1', w: ['2', '1', '5'], y: '5 is not in the list. The ends cross and -1 is returned.' },
        { k: 'Why it matters', x: ['Each check halves what is left. 1000 sorted values need about 10 checks. A million need about 20. A linear search could need a million.'] },
        { q: 'About how many checks does binary search need for 1000 sorted values?', a: 'About 10', w: ['About 500', 'About 1000', 'About 100'], y: 'Halving 1000 about ten times leaves one value.' },
        { tf: 'Doubling the size of a sorted list adds about one check to a binary search.', a: true, y: 'One more halving covers twice as many values.' },
        { fill: '$mid = ___($lo + $hi, 2);', p: 'Find the middle index as a whole number', a: 'intdiv', w: ['round', 'count', 'max'], y: 'intdiv gives the whole number part of the division.' },
        { build: 'while ($lo <= $hi) {', p: 'Start a loop that runs while $lo is not past $hi' }
      ] },
      { t: 'Functions that call themselves', s: [
        { k: 'Recursion', x: ['A function can call itself. This is called recursion. It suits problems that contain a smaller copy of themselves.', 'Every recursive function needs a base case: a point where it stops calling itself.'], c: 'function countdown(int $n) {\n    if ($n === 0) {\n        echo "Go!";\n        return;\n    }\n    echo "$n ";\n    countdown($n - 1);\n}\ncountdown(3);', o: '3 2 1 Go!' },
        { out: 'countdown(2);', p: 'Using countdown from the card, what does this print?', a: '2 1 Go!', w: ['2 1 0 Go!', 'Go!', '2 Go!'], y: 'It prints 2, then 1, then reaches 0, the base case.' },
        { q: 'In countdown, what is the base case?', a: '$n === 0', w: ['countdown($n - 1)', 'echo "$n "', 'countdown(3)'], y: 'When $n is 0 the function stops calling itself.' },
        { k: 'Building an answer', x: ['A recursive function can return a value built from the answer to a smaller problem. 5 factorial is 5 times 4 factorial, and so on down to 1.'], c: 'function fact(int $n): int {\n    if ($n <= 1) {\n        return 1;\n    }\n    return $n * fact($n - 1);\n}\necho fact(5);', o: '120' },
        { out: 'echo fact(4);', p: 'Using fact from the card, what does this print?', a: '24', w: ['4', '10', '120'], y: '4 times 3 times 2 times 1 is 24.' },
        { out: 'function total(array $a): int {\n    if (count($a) === 0) {\n        return 0;\n    }\n    return $a[0] + total(array_slice($a, 1));\n}\necho total([2, 4, 6]);', a: '12', w: ['2', '6', '246'], y: 'Each call adds the first value to the total of the rest.' },
        { k: 'No base case', x: ['Without a base case, the function calls itself for ever. Each call uses memory, so PHP soon stops with an error about running out of stack or memory.'], c: 'function forever($n) {\n    return forever($n + 1); // never stops\n}' },
        { tf: 'A recursive function without a base case finishes when the computer is tired.', a: false, y: 'It never stops by itself, so PHP stops it with an error.' },
        { bug: ['function sumTo(int $n): int {', '    return $n + sumTo($n - 1);', '}', 'echo sumTo(3);'], a: 1, y: 'There is no base case, so it never stops. It needs if ($n === 0) return 0; first.' },
        { fill: 'function fact(int $n): int {\n    if ($n <= 1) return 1;\n    return $n * ___($n - 1);\n}', a: 'fact', w: ['$n', 'return', 'self'], y: 'The function calls itself with a smaller number.' },
        { build: 'return $n * fact($n - 1);', p: 'Write the line that returns $n times the factorial of $n - 1' }
      ] },
      { t: 'Walking a tree', s: [
        { k: 'Trees', x: ['Some data is shaped like a tree: folders inside folders, menus inside menus. You cannot know in advance how deep it goes.', 'Recursion fits: handle one layer, and call the same function on each part that is itself a tree. is_array asks whether a value is an array.'], c: '$tree = ["a.txt", ["b.txt", ["c.txt"]], "d.txt"];\nvar_dump(is_array($tree[1]));', o: 'bool(true)' },
        { out: '$tree = ["a.txt", ["b.txt", ["c.txt"]], "d.txt"];\nvar_dump(is_array($tree[2]));', a: 'bool(false)', w: ['bool(true)', 'd.txt', 'string(5) "d.txt"'], y: '$tree[2] is the string d.txt, not an array.' },
        { k: 'Counting every file', x: ['For each item: if it is an array, count what is inside it by calling the function again; if not, it is one file.'], c: 'function countFiles(array $items): int {\n    $n = 0;\n    foreach ($items as $item) {\n        $n += is_array($item) ? countFiles($item) : 1;\n    }\n    return $n;\n}\necho countFiles(["a.txt", ["b.txt", ["c.txt"]], "d.txt"]);', o: '4' },
        { out: 'echo countFiles([["x", "y"], ["z"]]);', p: 'Using countFiles from the card, what does this print?', a: '3', w: ['2', '1', '5'], y: 'The two inner lists hold x, y and z: three files.' },
        { out: 'echo countFiles([[], "a", [[["b"]]]]);', p: 'Using countFiles from the card, what does this print?', a: '2', w: ['3', '1', '5'], y: 'The empty list adds 0. Only a and b are files, however deep b is.' },
        { k: 'Flattening', x: ['The same shape can collect values. This turns a tree into one flat list.', 'Three dots before an array spread its values out: [...$out, $item] is a new array holding the values of $out, then $item.'], c: 'function flat(array $items): array {\n    $out = [];\n    foreach ($items as $item) {\n        $out = is_array($item) ? array_merge($out, flat($item)) : [...$out, $item];\n    }\n    return $out;\n}\necho implode(" ", flat([1, [2, [3]], 4]));', o: '1 2 3 4' },
        { q: 'In flat, what does [...$out, $item] make?', a: 'A new array with everything in $out and then $item', w: ['An array of two arrays', 'An error', 'Three dots and the item'], y: 'The three dots spread the values of $out into the new array.' },
        { out: 'echo count(flat([[1, 2], [[3], 4], 5]));', p: 'Using flat from the card, what does this print?', a: '5', w: ['3', '2', '4'], y: 'Flattened the list is 1 2 3 4 5: five values.' },
        { tf: 'Recursion suits a tree because each branch is a smaller tree.', a: true, y: 'The same function handles every level.' },
        { fill: '$n += ___($item) ? countFiles($item) : 1;', a: 'is_array', w: ['is_int', 'isset', 'count'], y: 'is_array decides whether to go deeper.' },
        { build: 'if (is_array($item)) {', p: 'Start an if that checks whether $item is an array' }
      ] }
    ] },
    { t: 'How fast is it?', d: 'Think about how code slows down as data grows, and how to speed it up.', lessons: [
      { t: 'Counting steps', s: [
        { k: 'Work grows with data', x: ['Code that is quick on 10 values can crawl on a million. To predict this, count the steps the code takes as the data grows.', 'A loop over every value takes one step per value.'], c: '$steps = 0;\nforeach (range(1, 8) as $n) {\n    $steps++;\n}\necho $steps;', o: '8' },
        { out: '$steps = 0;\nforeach (range(1, 20) as $n) {\n    $steps++;\n}\necho $steps;', a: '20', w: ['8', '1', '400'], y: 'One step for each of the 20 values.' },
        { q: 'A loop takes 1 second on 1000 values. Roughly how long on 2000?', a: 'About 2 seconds', w: ['About 1 second', 'About 4 seconds', 'About 1000 seconds'], y: 'Twice the values means twice the steps.' },
        { k: 'Loops inside loops', x: ['A loop inside a loop over the same data does far more work. For 10 values it takes 10 times 10 steps.'], c: '$n = 10;\n$steps = 0;\nfor ($i = 0; $i < $n; $i++) {\n    for ($j = 0; $j < $n; $j++) {\n        $steps++;\n    }\n}\necho $steps;', o: '100' },
        { out: '$n = 4;\n$steps = 0;\nfor ($i = 0; $i < $n; $i++) {\n    for ($j = 0; $j < $n; $j++) {\n        $steps++;\n    }\n}\necho $steps;', a: '16', w: ['8', '4', '12'], y: '4 rounds of the outer loop, each with 4 inner steps.' },
        { q: 'A double loop takes 1 second on 1000 values. Roughly how long on 2000?', a: 'About 4 seconds', w: ['About 2 seconds', 'About 1 second', 'About 8 seconds'], y: 'Twice the values gives twice as many rounds of twice as many steps: four times the work.' },
        { k: 'Hidden loops', x: ['Some built-in functions loop for you. in_array, array_search and array_sum each look at every value.', 'So in_array inside a foreach is a loop inside a loop, even though you only wrote one.'], c: 'foreach ($orders as $o) {\n    if (in_array($o["user"], $vips)) { // a hidden loop\n        echo "VIP order\\n";\n    }\n}' },
        { tf: 'Calling in_array inside a foreach can be as slow as a loop inside a loop.', a: true, y: 'in_array checks values one by one, so it is a loop of its own.' },
        { match: [['one loop over n values', 'n steps'], ['a loop inside a loop', 'n times n steps'], ['in_array', 'a hidden loop'], ['isset on a key', 'one step']] },
        { out: '$steps = 0;\nforeach ([1, 2, 3] as $a) {\n    foreach ([1, 2] as $b) {\n        $steps++;\n    }\n}\necho $steps;', a: '6', w: ['5', '9', '3'], y: '3 outer rounds, each with 2 inner steps.' },
        { build: 'for ($j = 0; $j < $n; $j++) {', p: 'Start a for loop where $j counts from 0 up to but not including $n' }
      ] },
      { t: 'Names for speed', s: [
        { k: 'Big O', x: ['Programmers describe growth with big O. O(n) means the work grows in step with the number of values, n.', 'It ignores small details and asks only: when the data doubles, what happens to the work?'], c: '// O(n): one loop over the data\nforeach ($items as $item) {\n    $total += $item;\n}' },
        { q: 'What does O(n) mean?', a: 'The work grows in step with the amount of data', w: ['The code runs n times faster', 'The code always takes n seconds', 'There are n lines of code'], y: 'Double the data, double the work.' },
        { k: 'Three common shapes', x: ['O(1), constant: the same work however big the data, such as isset on a key.', 'O(n), linear: one pass over the data. O(n²), quadratic: every value against every other, as in a loop inside a loop.'], c: 'isset($map[$k]);          // O(1)\nin_array($x, $list);      // O(n)\nforeach ($a as $x) {      // O(n²)\n    foreach ($a as $y) { /* ... */ }\n}' },
        { match: [['O(1)', 'the same work at any size'], ['O(n)', 'one pass over the data'], ['O(n²)', 'every value against every other']] },
        { q: 'Which is O(1)?', a: 'isset($prices["tea"])', w: ['in_array("tea", $list)', 'array_sum($prices)', 'sort($prices)'], y: 'isset jumps straight to the key, whatever the size.' },
        { q: 'Checking a list for repeats by comparing each value with every other value is which?', a: 'O(n²)', w: ['O(1)', 'O(n)', 'O(log n)'], y: 'Every value is checked against every other: a loop inside a loop.' },
        { k: 'From n² to n', x: ['Often a set turns a quadratic job into a linear one. To find a repeat, remember what you have seen in a keyed array and check it with isset.'], c: 'function hasRepeat(array $a): bool {\n    $seen = [];\n    foreach ($a as $x) {\n        if (isset($seen[$x])) return true;\n        $seen[$x] = true;\n    }\n    return false;\n}\nvar_dump(hasRepeat([3, 1, 3]));', o: 'bool(true)' },
        { out: 'var_dump(hasRepeat([5, 6, 7]));', p: 'Using hasRepeat from the card, what does this print?', a: 'bool(false)', w: ['bool(true)', 'false', '0'], y: 'No value appears twice, so the loop ends and false is returned.' },
        { q: 'Why is hasRepeat O(n) rather than O(n²)?', a: 'Each check uses isset, which is one step', w: ['It uses a for loop', 'It returns early', 'It sorts the list first'], y: 'One pass, with an O(1) check each time.' },
        { tf: 'For small arrays of a few values, the difference between O(n) and O(n²) rarely matters.', a: true, y: 'Big O matters as data grows. With five values, any approach is fast.' },
        { build: 'if (isset($seen[$x])) return true;', p: 'Return true at once if $x is already a key in $seen' }
      ] },
      { t: 'Halving and sorting', s: [
        { k: 'O(log n)', x: ['Binary search halves the work at every step. Doubling the data adds only one step. This is written O(log n), logarithmic time.', 'It grows so slowly that searching a billion sorted values takes about 30 checks.'], c: '// values  checks\n//     8    3\n//  1024    10\n// about 1 million   about 20' },
        { q: 'Which grows most slowly as data grows?', a: 'O(log n)', w: ['O(n)', 'O(n²)', 'They all grow the same'], y: 'Doubling the data adds just one step.' },
        { q: 'Binary search takes 10 checks on 1024 sorted values. About how many on 2048?', a: '11', w: ['20', '10', '2048'], y: 'One more halving covers twice the values.' },
        { k: 'The cost of sorting', x: ['Good sorting takes O(n log n): a little more than one pass. PHP sort functions work this way.', 'So sorting once and then doing many binary searches can beat doing many linear searches.'] },
        { q: 'Which of these is fastest for a huge array?', a: 'O(log n)', w: ['O(n log n)', 'O(n)', 'O(n²)'], y: 'Logarithmic time grows the slowest of these.' },
        { match: [['O(1)', 'isset on a key'], ['O(log n)', 'binary search'], ['O(n)', 'linear search'], ['O(n log n)', 'sort'], ['O(n²)', 'comparing every pair']] },
        { k: 'Picking a plan', x: ['One search in unsorted data: a linear search, O(n). Many searches by key: build a keyed array once, then isset, O(1) each. Many searches by order or range: sort once, then binary search.'] },
        { q: 'You will check thousands of codes against one big list. What is the best plan?', a: 'Flip the list into a set once, then use isset', w: ['in_array for every code', 'Sort the list before every check', 'A loop inside a loop'], y: 'Building the set once costs O(n), then each check is O(1).' },
        { tf: 'Sorting a list is O(1).', a: false, y: 'Sorting has to look at every value, and takes O(n log n).' },
        { out: '$n = 1;\n$checks = 0;\nwhile ($n < 64) {\n    $n *= 2;\n    $checks++;\n}\necho $checks;', a: '6', w: ['64', '32', '7'], y: 'Doubling from 1 reaches 64 after 6 steps, just as halving 64 reaches 1 in 6.' },
        { fill: '$lookup = ___($codes);\nforeach ($orders as $o) {\n    if (isset($lookup[$o])) echo "ok";\n}', p: 'Turn the list $codes into a set once, before the loop', a: 'array_flip', w: ['in_array', 'sort', 'array_values'], y: 'array_flip makes the codes into keys, ready for isset.' },
        { build: '$lookup = array_flip($codes);', p: 'Turn the list $codes into a set stored in $lookup' }
      ] },
      { t: 'Making slow code fast', s: [
        { k: 'Move work out of the loop', x: ['Work that gives the same answer every round can be done once, before the loop.', 'Here the set of VIPs is built once, so each check inside the loop is O(1).'], c: '$vipSet = array_flip($vips); // once\nforeach ($orders as $o) {\n    if (isset($vipSet[$o["user"]])) {\n        echo "VIP order\\n";\n    }\n}' },
        { q: 'Why build $vipSet before the loop and not inside it?', a: 'It gives the same result every round, so once is enough', w: ['array_flip only works outside loops', 'To make the loop run twice', 'Sets cannot be made inside loops'], y: 'Doing identical work every round is pure waste.' },
        { k: 'Remembering between calls', x: ['A static variable inside a function keeps its value between calls. It is set up only the first time.'], c: 'function nextId(): int {\n    static $id = 0;\n    $id++;\n    return $id;\n}\necho nextId() . nextId() . nextId();', o: '123' },
        { out: 'function tick(): int {\n    static $n = 10;\n    $n += 5;\n    return $n;\n}\ntick();\necho tick();', a: '20', w: ['15', '10', '25'], y: 'The first call makes $n 15. The second adds 5 again, giving 20.' },
        { tf: 'A static variable inside a function is reset to its starting value on every call.', a: false, y: 'It is set up once and keeps its value between calls.' },
        { k: 'Memoising', x: ['Some recursive functions solve the same small problem again and again. Storing each answer the first time, then reusing it, is called memoising.', 'This Fibonacci function would make hundreds of millions of calls for 40 without its cache. With it, about 80.'], c: 'function fib(int $n): int {\n    static $memo = [];\n    if ($n < 2) return $n;\n    if (isset($memo[$n])) return $memo[$n];\n    $memo[$n] = fib($n - 1) + fib($n - 2);\n    return $memo[$n];\n}\necho fib(10);', o: '55' },
        { out: 'echo fib(7);', p: 'Using fib from the card, what does this print?', a: '13', w: ['8', '21', '7'], y: 'The sequence runs 0, 1, 1, 2, 3, 5, 8, 13, and fib(7) is 13.' },
        { q: 'What does the line if (isset($memo[$n])) return $memo[$n]; do?', a: 'Gives back a stored answer instead of working it out again', w: ['Stops the recursion for ever', 'Deletes old answers', 'Checks the number is valid'], y: 'That reuse is what makes memoising fast.' },
        { match: [['static', 'keeps a value between calls'], ['memoising', 'storing answers to reuse'], ['array_flip before a loop', 'build a set once'], ['isset', 'an O(1) check']] },
        { bug: ['function cached(int $n): int {', '    $memo = [];', '    if (isset($memo[$n])) return $memo[$n];', '    $memo[$n] = slowWork($n);', '    return $memo[$n];', '}'], a: 1, y: 'Without static, $memo starts empty on every call, so nothing is ever reused.' },
        { build: 'static $memo = [];', p: 'Make a static variable $memo that starts as an empty array' }
      ] }
    ] }
  ]
});

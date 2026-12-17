'use strict';
K.course({
  id: 'sql', name: 'SQL', badge: 'SQL', color: '#00758f', cm: 'dash',
  ask: 'What does this query return?',
  blurb: 'Ask questions of data. Used by every serious database.',
  units: [
    {
      t: 'SELECT basics', d: 'Read rows and columns from a table.',
      tip: ['A database stores data in tables made of rows and columns. SELECT reads from them.', '> SELECT name, age FROM pets;', 'Use * to mean every column.', '> SELECT * FROM pets;', 'Our practice table pets has three rows: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2). The columns are name, kind and age.', 'SQL keywords are not case sensitive, but writing them in capitals is a common habit.'],
      pairs: [['SELECT', 'chooses columns to read'], ['FROM', 'names the table'], ['*', 'every column'], [';', 'ends a statement'], ['row', 'one record in a table']],
      sn: [
        { s: 'Read every column from pets', c: 'SELECT * FROM pets;', o: 'All 3 rows with every column', w: ['Only the first row', 'Just the column names', 'The number 3'] },
        { s: 'Read only the name column from pets', c: 'SELECT name FROM pets;', o: 'Rex, Tom, Ivy', w: ['dog, cat, cat', '3, 5, 2', 'name'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT kind FROM pets;', o: 'dog, cat, cat', w: ['dog, cat', 'Rex, Tom, Ivy', 'kind'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT DISTINCT kind FROM pets;', o: 'dog, cat', w: ['dog, cat, cat', 'cat', '2'], y: 'DISTINCT removes duplicate values.' },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT name, age FROM pets LIMIT 1;', o: 'Rex, 3', w: ['Rex, Tom, Ivy', 'Rex, dog, 3', 'Ivy, 2'] }
      ],
      bl: [
        { c: '___ name FROM pets;', a: 'SELECT', w: ['GET', 'READ', 'SHOW'] },
        { c: 'SELECT name ___ pets;', a: 'FROM', w: ['IN', 'OF', 'INTO'] },
        { c: 'SELECT ___ FROM pets;', a: '*', w: ['ALL', 'EVERYTHING', '%'], s: 'Select every column' }
      ],
      q: [
        { q: 'What is a table made of?', a: 'Rows and columns', w: ['Files and folders', 'Keys and locks', 'Loops and functions'] },
        { q: 'What does DISTINCT do?', a: 'Removes duplicate results', w: ['Sorts the results', 'Deletes duplicate rows from the table', 'Counts the rows'] },
        { q: 'What does LIMIT 5 do?', a: 'Returns at most 5 rows', w: ['Returns rows where a value is 5', 'Skips 5 rows', 'Returns 5 columns'] }
      ],
      tf: [['SELECT changes the data in a table.', false, 'It only reads.'], ['select and SELECT mean the same thing to the database.', true], ['SELECT * returns every column.', true]],
      bug: [{ l: ['SELECT name, age', 'pets', 'LIMIT 2;'], b: 1, y: 'The table name must follow the keyword FROM.' }]
    },
    {
      t: 'Filtering with WHERE', d: 'Keep only the rows you care about.',
      tip: ['WHERE filters rows with a condition.', '> SELECT name FROM pets WHERE age > 2;', 'Text values go in single quotes. Equality uses a single =.', '> SELECT * FROM pets WHERE kind = \'cat\';', 'Combine conditions with AND and OR. LIKE matches patterns, where % stands for any characters.'],
      pairs: [['WHERE', 'filters rows'], ['=', 'equals'], ['<>', 'not equal'], ['LIKE', 'matches a pattern'], ['%', 'any characters, in LIKE']],
      sn: [
        { s: 'Find the pets that are cats', c: "SELECT * FROM pets WHERE kind = 'cat';", o: 'The rows for Tom and Ivy', w: ['The row for Rex', 'All 3 rows', 'No rows'] },
        { c: "-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT name FROM pets WHERE age > 2;", o: 'Rex, Tom', w: ['Tom', 'Ivy', 'Rex, Tom, Ivy'] },
        { c: "-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT name FROM pets WHERE kind = 'cat' AND age < 3;", o: 'Ivy', w: ['Tom, Ivy', 'Tom', 'Rex, Ivy'] },
        { c: "-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT name FROM pets WHERE name LIKE 'T%';", o: 'Tom', w: ['Rex, Tom', 'Tom, Ivy', 'T'] },
        { c: "-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT name FROM pets WHERE age BETWEEN 3 AND 5;", o: 'Rex, Tom', w: ['Tom', 'Rex', 'Rex, Tom, Ivy'], y: 'BETWEEN includes both ends.' },
        { s: 'Select names where age equals 5', c: 'SELECT name FROM pets WHERE age = 5;' }
      ],
      bl: [
        { c: 'SELECT * FROM pets ___ age > 3;', a: 'WHERE', w: ['IF', 'WHEN', 'HAVING ONLY'] },
        { c: "SELECT * FROM pets WHERE kind = ___;", a: "'dog'", w: ['dog', '#dog', '[dog]'], s: 'Text needs single quotes' },
        { c: "SELECT * FROM pets WHERE name ___ 'R%';", a: 'LIKE', w: ['MATCH', '==', 'STARTS'] }
      ],
      q: [
        { q: 'Which operator means "not equal" in standard SQL?', a: '<>', w: ['=/=', '!==', 'NOT='] },
        { q: "What does LIKE '%y' match?", a: 'Text ending in y', w: ['Text starting with y', 'Exactly the text %y', 'Text containing no y'] },
        { q: 'How do you check for a missing value?', a: 'IS NULL', w: ['= NULL', '== NULL', 'EQUALS NULL'], y: 'NULL is never equal to anything, even itself.' }
      ],
      tf: [['WHERE comes after FROM.', true], ["SQL compares with == like most languages.", false, 'SQL uses a single =.'], ['AND requires both conditions to be true.', true]],
      bug: [{ l: ['SELECT name', 'FROM pets', 'WHERE kind = cat;'], b: 2, y: "The text value needs quotes: 'cat'." }]
    },
    {
      t: 'Sorting and counting', d: 'ORDER BY and aggregate functions.',
      tip: ['ORDER BY sorts the result. Add DESC for largest first.', '> SELECT name FROM pets ORDER BY age DESC;', 'Aggregate functions squash many rows into one value: COUNT, SUM, AVG, MIN, MAX.', '> SELECT COUNT(*) FROM pets;', 'AS gives a column a friendlier name in the output.'],
      pairs: [['ORDER BY', 'sorts the results'], ['DESC', 'largest first'], ['COUNT(*)', 'number of rows'], ['AVG()', 'the average'], ['AS', 'renames a column']],
      sn: [
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT name FROM pets ORDER BY age;', o: 'Ivy, Rex, Tom', w: ['Tom, Rex, Ivy', 'Rex, Tom, Ivy', 'Ivy, Tom, Rex'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT name FROM pets ORDER BY age DESC;', o: 'Tom, Rex, Ivy', w: ['Ivy, Rex, Tom', 'Rex, Tom, Ivy', 'Tom, Ivy, Rex'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT COUNT(*) FROM pets;', o: '3', w: ['10', '1', '5'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT SUM(age) FROM pets;', o: '10', w: ['3', '5', '352'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT MAX(age) FROM pets;', o: '5', w: ['Tom', '10', '2'] },
        { s: 'Sort pets by name', c: 'SELECT * FROM pets ORDER BY name;' },
        { s: 'Count the rows in pets', c: 'SELECT COUNT(*) FROM pets;' }
      ],
      bl: [
        { c: 'SELECT * FROM pets ___ BY age;', a: 'ORDER', w: ['SORT', 'GROUP', 'RANK'] },
        { c: 'SELECT * FROM pets ORDER BY age ___;', a: 'DESC', w: ['DOWN', 'REVERSE', 'HIGH'], s: 'Oldest first' },
        { c: 'SELECT ___(age) FROM pets;', a: 'AVG', w: ['MEAN', 'AVERAGE', 'MID'] }
      ],
      q: [
        { q: 'What is the default sort direction?', a: 'Ascending (smallest first)', w: ['Descending (largest first)', 'Random', 'Insertion order always'] },
        { q: 'What does COUNT(*) count?', a: 'Rows', w: ['Columns', 'Tables', 'Characters'] },
        { q: 'What does SELECT age AS years do?', a: 'Shows the age column under the name years', w: ['Converts age to a date', 'Renames the column in the table forever', 'Filters by years'] }
      ],
      tf: [['ORDER BY comes before WHERE.', false, 'The order is SELECT, FROM, WHERE, ORDER BY.'], ['MIN and MAX work on text as well as numbers.', true], ['SUM adds up the values in a column.', true]],
      bug: [{ l: ['SELECT name', 'FROM pets', 'ORDER age DESC;'], b: 2, y: 'It must be ORDER BY, not just ORDER.' }]
    },
    {
      t: 'Grouping', d: 'GROUP BY and HAVING summarise per category.',
      tip: ['GROUP BY splits rows into groups, then aggregates run once per group.', '> SELECT kind, COUNT(*)\n> FROM pets\n> GROUP BY kind;', 'That returns one row per kind: (dog, 1) and (cat, 2).', 'HAVING filters groups, after aggregation. WHERE filters rows, before it.', '> SELECT kind FROM pets\n> GROUP BY kind\n> HAVING COUNT(*) > 1;'],
      pairs: [['GROUP BY', 'makes one row per group'], ['HAVING', 'filters groups'], ['WHERE', 'filters rows before grouping'], ['aggregate', 'a function over many rows'], ['COUNT(*) > 1', 'groups with several rows']],
      sn: [
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT kind, COUNT(*) FROM pets GROUP BY kind;', o: '(dog, 1) and (cat, 2)', w: ['(dog, 3) and (cat, 7)', '3', '(dog, 1), (cat, 1), (cat, 1)'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT kind, SUM(age) FROM pets GROUP BY kind;', o: '(dog, 3) and (cat, 7)', w: ['(dog, 1) and (cat, 2)', '10', '(dog, 3) and (cat, 5)'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT kind FROM pets GROUP BY kind HAVING COUNT(*) > 1;', o: 'cat', w: ['dog', 'dog, cat', 'No rows'] },
        { c: '-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nSELECT kind, MAX(age) FROM pets GROUP BY kind;', o: '(dog, 3) and (cat, 5)', w: ['(cat, 5)', '(dog, 3) and (cat, 2)', '5'] },
        { s: 'Count pets of each kind', c: 'SELECT kind, COUNT(*) FROM pets GROUP BY kind;' }
      ],
      bl: [
        { c: 'SELECT kind, COUNT(*) FROM pets ___ BY kind;', a: 'GROUP', w: ['ORDER', 'SPLIT', 'EACH'] },
        { c: 'SELECT kind FROM pets GROUP BY kind ___ COUNT(*) > 1;', a: 'HAVING', w: ['WHERE', 'WITH', 'IF'] },
        { c: 'SELECT kind, ___(age) FROM pets GROUP BY kind;', a: 'AVG', w: ['EACH', 'GROUP', 'ALL'], s: 'Average age per kind' }
      ],
      q: [
        { q: 'When do you use HAVING instead of WHERE?', a: 'To filter on an aggregate such as COUNT', w: ['To filter text columns', 'To sort results', 'Whenever there is a join'] },
        { q: 'How many rows does GROUP BY kind return for kinds dog, cat, cat?', a: '2', w: ['3', '1', '0'] },
        { q: 'Which clause runs first?', a: 'WHERE', w: ['HAVING', 'ORDER BY', 'LIMIT'] }
      ],
      tf: [['HAVING can use aggregate functions.', true], ['GROUP BY returns one row per group.', true], ['WHERE COUNT(*) > 1 is valid SQL.', false, 'Aggregates are filtered with HAVING.']],
      bug: [{ l: ['SELECT kind, COUNT(*)', 'FROM pets', 'WHERE COUNT(*) > 1', 'GROUP BY kind;'], b: 2, y: 'Aggregates cannot appear in WHERE. Use HAVING after GROUP BY.' }]
    },
    {
      t: 'Joining tables', d: 'Combine rows from related tables.',
      tip: ['Real databases split data across tables and connect them with keys. A primary key identifies a row; a foreign key points at a row in another table.', 'Suppose owners has (id, name) and pets has owner_id. JOIN matches them up.', '> SELECT pets.name, owners.name\n> FROM pets\n> JOIN owners ON pets.owner_id = owners.id;', 'An INNER JOIN keeps only rows with a match on both sides. A LEFT JOIN keeps every row from the left table, filling gaps with NULL.'],
      pairs: [['JOIN', 'combines two tables'], ['ON', 'the matching condition'], ['primary key', 'uniquely identifies a row'], ['foreign key', 'points to another table'], ['LEFT JOIN', 'keeps all left-table rows']],
      sn: [
        { c: '-- owners: (1, Ann), (2, Bo)\n-- pets: (Rex, owner 1), (Tom, owner 1), (Ivy, owner NULL)\nSELECT COUNT(*) FROM pets JOIN owners ON pets.owner_id = owners.id;', o: '2', w: ['3', '1', '6'], y: 'Ivy has no owner, so an inner join drops her.' },
        { c: '-- owners: (1, Ann), (2, Bo)\n-- pets: (Rex, owner 1), (Tom, owner 1), (Ivy, owner NULL)\nSELECT COUNT(*) FROM pets LEFT JOIN owners ON pets.owner_id = owners.id;', o: '3', w: ['2', '5', '6'] },
        { c: '-- owners: (1, Ann), (2, Bo)\n-- pets: (Rex, owner 1), (Tom, owner 1)\nSELECT DISTINCT owners.name FROM pets JOIN owners ON pets.owner_id = owners.id;', o: 'Ann', w: ['Ann, Bo', 'Bo', 'Ann, Ann'] },
        { c: '-- owners: (1, Ann), (2, Bo)\n-- pets: (Rex, owner 1), (Tom, owner 1)\nSELECT o.name FROM owners o LEFT JOIN pets p ON p.owner_id = o.id WHERE p.name IS NULL;', o: 'Bo', w: ['Ann', 'Ann, Bo', 'No rows'], y: 'Bo has no pets, so the pet columns are NULL.' },
        { s: 'Join pets to owners on the owner id', c: 'SELECT * FROM pets JOIN owners ON pets.owner_id = owners.id;' }
      ],
      bl: [
        { c: 'SELECT * FROM pets ___ owners ON pets.owner_id = owners.id;', a: 'JOIN', w: ['WITH', 'AND', 'LINK'] },
        { c: 'SELECT * FROM pets JOIN owners ___ pets.owner_id = owners.id;', a: 'ON', w: ['WHERE', 'BY', 'USING ID'] },
        { c: 'SELECT * FROM owners ___ JOIN pets ON pets.owner_id = owners.id;', a: 'LEFT', w: ['ALL', 'FULL LEFT', 'KEEP'], s: 'Keep owners that have no pets' }
      ],
      q: [
        { q: 'What does a primary key guarantee?', a: 'Each row can be uniquely identified', w: ['Rows are sorted', 'The table is encrypted', 'Columns cannot be NULL anywhere'] },
        { q: 'Which join drops rows that have no match?', a: 'INNER JOIN', w: ['LEFT JOIN', 'FULL OUTER JOIN', 'CROSS JOIN'] },
        { q: 'In FROM pets p, what is p?', a: 'An alias for the table', w: ['A column', 'A primary key', 'A parameter'] }
      ],
      tf: [['A plain JOIN is an INNER JOIN.', true], ['A LEFT JOIN can produce NULLs in the right table\'s columns.', true], ['A foreign key must have the same column name as the key it points to.', false]],
      bug: [{ l: ['SELECT pets.name, owners.name', 'FROM pets', 'JOIN owners', 'WHERE pets.owner_id = owners.id;'], b: 3, y: 'The join condition belongs in ON, not WHERE.' }]
    },
    {
      t: 'Changing data', d: 'INSERT, UPDATE, DELETE, and CREATE TABLE.',
      tip: ['INSERT adds rows.', "> INSERT INTO pets (name, kind, age)\n> VALUES ('Mia', 'cat', 1);", 'UPDATE changes existing rows; DELETE removes them. Both need a WHERE clause, or they hit every row.', "> UPDATE pets SET age = 4 WHERE name = 'Rex';\n> DELETE FROM pets WHERE name = 'Tom';", 'CREATE TABLE defines a new table and the type of each column.', '> CREATE TABLE pets (\n>   id INTEGER PRIMARY KEY,\n>   name TEXT\n> );'],
      pairs: [['INSERT INTO', 'adds a row'], ['UPDATE ... SET', 'changes existing rows'], ['DELETE FROM', 'removes rows'], ['CREATE TABLE', 'defines a new table'], ['VALUES', 'the data to insert']],
      sn: [
        { s: 'Remove the pet named Tom', c: "DELETE FROM pets WHERE name = 'Tom';" },
        { s: 'Set every pet\'s age to 1', c: 'UPDATE pets SET age = 1;' },
        { c: "-- pets has 3 rows\nINSERT INTO pets (name, kind, age) VALUES ('Mia', 'cat', 1);\nSELECT COUNT(*) FROM pets;", o: '4', w: ['3', '1', 'Mia'] },
        { c: "-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nUPDATE pets SET age = age + 1 WHERE kind = 'cat';\nSELECT SUM(age) FROM pets;", o: '12', w: ['10', '13', '11'] },
        { c: "-- pets: (Rex, dog, 3), (Tom, cat, 5), (Ivy, cat, 2)\nDELETE FROM pets WHERE age < 3;\nSELECT COUNT(*) FROM pets;", o: '2', w: ['1', '3', '0'] },
        { c: '-- pets has 3 rows\nDELETE FROM pets;\nSELECT COUNT(*) FROM pets;', o: '0', w: ['3', 'An error', 'NULL'], y: 'With no WHERE, every row is deleted.' }
      ],
      bl: [
        { c: "INSERT ___ pets (name) VALUES ('Mia');", a: 'INTO', w: ['TO', 'IN', 'ON'] },
        { c: "UPDATE pets ___ age = 6 WHERE name = 'Tom';", a: 'SET', w: ['CHANGE', 'WITH', 'TO'] },
        { c: 'CREATE ___ owners (id INTEGER PRIMARY KEY, name TEXT);', a: 'TABLE', w: ['NEW', 'DATABASE', 'SHEET'] }
      ],
      q: [
        { q: 'What happens with UPDATE pets SET age = 0; and no WHERE?', a: 'Every row is updated', w: ['Nothing happens', 'Only the first row changes', 'The table is deleted'] },
        { q: 'Which statement removes rows?', a: 'DELETE', w: ['REMOVE', 'DROP ROW', 'ERASE'] },
        { q: 'What does DROP TABLE pets do?', a: 'Deletes the whole table and its data', w: ['Removes one row', 'Empties one column', 'Makes a backup'] }
      ],
      tf: [['INSERT adds new rows to a table.', true], ['DELETE without WHERE removes all rows.', true], ['UPDATE can only change one column at a time.', false]],
      bug: [{ l: ['INSERT INTO pets (name, kind, age)', "VALUE ('Mia', 'cat', 1);"], b: 1, y: 'The keyword is VALUES.' }]
    }
  ]
});

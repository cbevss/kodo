'use strict';
K.course({
  id: 'bash', name: 'Bash', badge: '$_', color: '#3e8e41', cm: 'hash',
  ask: 'What does this print?',
  blurb: 'Command the terminal and automate the boring parts.',
  units: [
    {
      t: 'The command line', d: 'Run commands and move around.',
      tip: ['A shell reads commands and runs them. A command is a program name followed by options and arguments.', '> ls -l Documents', 'echo prints its arguments. pwd shows the folder you are in. cd changes folder. ls lists files.', '> echo Hello\n> pwd\n> cd projects', 'Options usually start with a dash and change how a command behaves. man shows the manual for a command.'],
      pairs: [['echo', 'prints text'], ['pwd', 'shows the current folder'], ['cd', 'changes folder'], ['ls', 'lists files'], ['man', 'shows the manual']],
      sn: [
        { s: 'Print the text Hello', c: 'echo Hello', o: 'Hello', w: ['echo', '"Hello"', 'hello'] },
        { s: 'Change into the folder projects', c: 'cd projects' },
        { c: 'echo one two', o: 'one two', w: ['onetwo', 'one', 'two'] },
        { c: 'echo "a   b"', o: 'a   b', w: ['a b', 'ab', '"a   b"'], y: 'Quotes keep the spaces together.' },
        { c: 'echo a   b', o: 'a b', w: ['a   b', 'ab', 'a'], y: 'Without quotes, extra spaces just separate arguments.' },
        { s: 'List files in long format', c: 'ls -l' },
        { c: 'echo -n hi; echo there', o: 'hithere', w: ['hi there', 'hi then there on a new line', '-n hi there'], y: '-n stops echo adding a newline.' }
      ],
      bl: [
        { c: '___ Hello', a: 'echo', w: ['print', 'say', 'puts'] },
        { c: '___ /home', a: 'cd', w: ['go', 'goto', 'move'], s: 'Change to the /home folder' },
        { c: 'ls ___a', a: '-', w: ['/', '+', '\\'], s: 'Pass the option a' }
      ],
      q: [
        { q: 'What does pwd stand for?', a: 'Print working directory', w: ['Password', 'Power down', 'Previous working drive'] },
        { q: 'What does cd .. do?', a: 'Moves up one folder', w: ['Moves to the home folder', 'Deletes the folder', 'Lists hidden files'] },
        { q: 'What does ~ refer to?', a: 'Your home folder', w: ['The root folder', 'The previous command', 'A temporary file'] }
      ],
      tf: [['Commands are case sensitive.', true], ['ls deletes files.', false], ['Options usually begin with a dash.', true]],
      bug: [{ l: ['# go to the projects folder and list it', 'cd projects', 'LS -l'], b: 2, y: 'Commands are case sensitive: it is ls, not LS.' }]
    },
    {
      t: 'Files and folders', d: 'Create, copy, move, read, and delete.',
      tip: ['The core file commands are short and worth memorising.', '> mkdir notes        # make a folder\n> touch todo.txt     # make an empty file\n> cp a.txt b.txt     # copy\n> mv b.txt c.txt     # move or rename\n> rm c.txt           # delete\n> cat todo.txt       # show contents', 'rm does not use a recycle bin. Deleted means gone.', 'The * wildcard matches any characters, so *.txt means every file ending in .txt.'],
      pairs: [['mkdir', 'makes a folder'], ['cp', 'copies a file'], ['mv', 'moves or renames'], ['rm', 'deletes a file'], ['cat', 'shows a file\'s contents']],
      sn: [
        { s: 'Create a folder named notes', c: 'mkdir notes' },
        { s: 'Copy a.txt to b.txt', c: 'cp a.txt b.txt' },
        { s: 'Rename old.txt to new.txt', c: 'mv old.txt new.txt' },
        { c: 'echo hi > f.txt\ncat f.txt', o: 'hi', w: ['f.txt', 'hi > f.txt', 'Nothing'] },
        { c: 'echo a > f.txt\necho b >> f.txt\ncat f.txt', o: 'a then b on separate lines', w: ['b', 'a', 'ab on one line'], y: '>> appends instead of overwriting.' },
        { c: 'echo a > f.txt\necho b > f.txt\ncat f.txt', o: 'b', w: ['a', 'a then b on separate lines', 'ab'], y: '> overwrites the file.' },
        { c: 'touch a.txt b.txt c.md\nls *.txt', o: 'a.txt b.txt', w: ['a.txt b.txt c.md', 'c.md', '*.txt'] }
      ],
      bl: [
        { c: '___ report.txt backup.txt', a: 'cp', w: ['copy', 'dup', 'clone'], s: 'Copy the file' },
        { c: '___ old.txt', a: 'rm', w: ['del', 'erase', 'trash'], s: 'Delete the file' },
        { c: 'echo "done" ___ log.txt', a: '>>', w: ['>', '<', '|'], s: 'Append to the file' }
      ],
      q: [
        { q: 'What does rm -r folder do?', a: 'Deletes the folder and everything inside it', w: ['Renames the folder', 'Moves it to the bin', 'Reads the folder'] },
        { q: 'What does > do?', a: 'Sends output to a file, replacing its contents', w: ['Appends to a file', 'Reads from a file', 'Compares two numbers'] },
        { q: 'What does *.png match?', a: 'Every file ending in .png', w: ['A file literally named *.png', 'Every folder', 'Hidden files only'] }
      ],
      tf: [['mv can rename a file.', true], ['Files deleted with rm go to a recycle bin.', false], ['cat prints the contents of a file.', true]],
      bug: [{ l: ['mkdir backup', 'cp notes.txt', 'ls backup'], b: 1, y: 'cp needs both a source and a destination.' }]
    },
    {
      t: 'Variables and quoting', d: 'Store values and control expansion.',
      tip: ['Assign with = and no spaces around it. Read a variable with $.', '> name="Ada"\n> echo "Hi $name"', 'Double quotes expand variables. Single quotes keep everything literal.', '> echo "$name"   # Ada\n> echo \'$name\'   # $name', 'Command substitution captures a command\'s output.', '> today=$(date)', 'Arithmetic goes inside $(( )).', '> echo $((2 + 3))'],
      pairs: [['$name', 'reads a variable'], ['"..."', 'expands variables'], ["'...'", 'keeps text literal'], ['$(cmd)', 'captures command output'], ['$((1 + 2))', 'does arithmetic']],
      sn: [
        { s: 'Store Ada in the variable name', c: 'name="Ada"' },
        { c: 'n="Kodo"\necho "Hi $n"', o: 'Hi Kodo', w: ['Hi $n', 'Hi n', 'HiKodo'] },
        { c: "n=\"Kodo\"\necho 'Hi $n'", o: 'Hi $n', w: ['Hi Kodo', 'Hi n', 'Hi'] },
        { c: 'echo $((4 + 5))', o: '9', w: ['4 + 5', '45', '$((4 + 5))'] },
        { c: 'x=3\necho $((x * 2))', o: '6', w: ['x * 2', '32', '3'] },
        { c: 'who=$(echo me)\necho "it is $who"', o: 'it is me', w: ['it is $(echo me)', 'it is echo me', 'it is'] },
        { s: 'Print the value of the variable name', c: 'echo "$name"' }
      ],
      bl: [
        { c: 'count___5', a: '=', w: [' = ', ':=', '=='], s: 'Assign 5 to count' },
        { c: 'echo "Total: ___total"', a: '$', w: ['%', '@', '#'] },
        { c: 'files=___(ls)', a: '$', w: ['#', '@', '&'], s: 'Capture the output of ls' }
      ],
      q: [
        { q: 'Why does name = "Ada" fail?', a: 'Spaces around = are not allowed', w: ['Strings need single quotes', 'Variables need a $ when assigned', 'name is reserved'] },
        { q: 'What does $? hold?', a: 'The exit status of the last command', w: ['The last argument', 'The current folder', 'A random number'] },
        { q: 'What exit status means success?', a: '0', w: ['1', '-1', '200'] }
      ],
      tf: [['Single quotes prevent variable expansion.', true], ['You write $name on the left when assigning.', false], ['$(date) runs date and uses its output.', true]],
      bug: [{ l: ['#!/bin/bash', 'greeting = "Hello"', 'echo "$greeting"'], b: 1, y: 'No spaces are allowed around = in an assignment.' }]
    },
    {
      t: 'Pipes and filters', d: 'Chain small tools into big ones.',
      tip: ['A pipe sends the output of one command into the next.', '> cat names.txt | sort | uniq', 'Small filter commands do one job each: grep finds matching lines, sort orders them, uniq removes repeated neighbours, wc counts, head and tail take the start or end.', '> grep error log.txt | wc -l', '&& runs the next command only if the first succeeded. || runs it only if the first failed.'],
      pairs: [['|', 'pipes output to the next command'], ['grep', 'finds matching lines'], ['wc -l', 'counts lines'], ['sort', 'sorts lines'], ['&&', 'run next only on success']],
      sn: [
        { c: 'printf "b\\na\\nc\\n" | sort | head -n 1', o: 'a', w: ['b', 'c', 'a b c'] },
        { c: 'printf "x\\ny\\nz\\n" | wc -l', o: '3', w: ['1', 'xyz', '6'] },
        { c: 'printf "cat\\ndog\\ncow\\n" | grep c | wc -l', o: '2', w: ['3', '1', 'cat cow'] },
        { c: 'printf "a\\na\\nb\\n" | uniq | wc -l', o: '2', w: ['3', '1', 'ab'] },
        { c: 'false && echo yes\necho done', o: 'done', w: ['yes then done', 'yes', 'Nothing'], y: 'false fails, so the echo after && is skipped.' },
        { c: 'false || echo fallback', o: 'fallback', w: ['Nothing', 'false', 'false fallback'] },
        { s: 'Count the lines in log.txt that contain error', c: 'grep error log.txt | wc -l' }
      ],
      bl: [
        { c: 'cat names.txt ___ sort', a: '|', w: ['>', '&', '->'] },
        { c: '___ "TODO" notes.txt', a: 'grep', w: ['find', 'search', 'match'], s: 'Show lines containing TODO' },
        { c: 'mkdir out ___ cd out', a: '&&', w: ['||', '|', '>>'], s: 'Only cd if mkdir worked' }
      ],
      q: [
        { q: 'What does a pipe connect?', a: 'One command\'s output to the next command\'s input', w: ['Two files', 'Two terminals', 'A command and a variable'] },
        { q: 'What does head -n 5 show?', a: 'The first five lines', w: ['The last five lines', 'Five random lines', 'Lines containing 5'] },
        { q: 'Why usually sort before uniq?', a: 'uniq only removes duplicates that are next to each other', w: ['uniq is slow', 'sort removes duplicates itself', 'It is required syntax'] }
      ],
      tf: [['grep prints lines that match a pattern.', true], ['a || b runs b only when a fails.', true], ['wc -l counts words.', false, 'It counts lines; -w counts words.']],
      bug: [{ l: ['# count the .txt files', 'ls *.txt > wc -l'], b: 1, y: '> writes to a file named wc. Use a pipe: ls *.txt | wc -l.' }]
    },
    {
      t: 'Scripts and conditions', d: 'Save commands in a file and make decisions.',
      tip: ['A script is a text file of commands. The first line, the shebang, says which program runs it.', '> #!/bin/bash\n> echo "Hello from a script"', 'Make it executable with chmod +x, then run it with ./script.sh. Arguments arrive as $1, $2 and so on.', 'if tests a condition inside [[ ]] and ends with fi.', '> if [[ $count -gt 5 ]]; then\n>   echo "many"\n> else\n>   echo "few"\n> fi', 'Number comparisons use -eq, -ne, -lt, -gt, -le, -ge. Strings use == and !=.'],
      pairs: [['#!/bin/bash', 'the shebang line'], ['chmod +x', 'makes a file executable'], ['$1', 'the first argument'], ['-gt', 'greater than'], ['fi', 'ends an if']],
      sn: [
        { c: 'x=7\nif [[ $x -gt 5 ]]; then\n  echo big\nelse\n  echo small\nfi', o: 'big', w: ['small', '7', 'true'] },
        { c: 'a="hi"\nif [[ $a == "hi" ]]; then echo same; fi', o: 'same', w: ['Nothing', 'hi', 'true'] },
        { c: 'n=3\n[[ $n -lt 2 ]] && echo low || echo high', o: 'high', w: ['low', 'low high', '3'] },
        { c: '# saved as greet.sh, run as: ./greet.sh Ada\necho "Hi $1"', o: 'Hi Ada', w: ['Hi $1', 'Hi greet.sh', 'Hi'] },
        { s: 'Make run.sh executable', c: 'chmod +x run.sh' },
        { s: 'Start an if that checks n equals 0', c: 'if [[ $n -eq 0 ]]; then' },
        { c: 'if [[ -z "" ]]; then echo empty; fi', o: 'empty', w: ['Nothing', '-z', 'false'], y: '-z is true for an empty string.' }
      ],
      bl: [
        { c: 'if [[ $x -gt 0 ]]; ___\n  echo "positive"\nfi', a: 'then', w: ['do', '{', ':'] },
        { c: 'if [[ $a ___ $b ]]; then echo "equal numbers"; fi', a: '-eq', w: ['=', '-is', '==='] },
        { c: 'if [[ -f notes.txt ]]; then\n  cat notes.txt\n___', a: 'fi', w: ['end', 'done', '}'] }
      ],
      q: [
        { q: 'What does the shebang line do?', a: 'Tells the system which interpreter runs the script', w: ['Prints a banner', 'Imports libraries', 'Marks the end of the script'] },
        { q: 'What does [[ -f file ]] test?', a: 'That file exists and is a regular file', w: ['That file is empty', 'That file is a folder', 'That file is executable'] },
        { q: 'How do you run a script in the current folder?', a: './script.sh', w: ['script.sh()', 'run script.sh', '$script.sh'] }
      ],
      tf: [['An if block ends with fi.', true], ['-lt means "less than".', true], ['$0 is the first argument passed to a script.', false, '$0 is the script name; $1 is the first argument.']],
      bug: [{ l: ['#!/bin/bash', 'if [[ $1 -gt 10 ]]', '  echo "big"', 'fi'], b: 1, y: 'The if line needs ; then (or then on the next line).' }]
    },
    {
      t: 'Loops and functions', d: 'Repeat work and name it.',
      tip: ['for loops over a list of words, and ends with done.', '> for name in Ada Alan Grace; do\n>   echo "Hi $name"\n> done', 'It pairs nicely with wildcards and ranges.', '> for f in *.txt; do echo "$f"; done\n> for i in {1..3}; do echo "$i"; done', 'while repeats as long as a command succeeds.', 'A function groups commands under a name. Its arguments are $1, $2, like a script.', '> greet() {\n>   echo "Hi $1"\n> }\n> greet Ada'],
      pairs: [['for ... in', 'loops over a list'], ['do ... done', 'wraps the loop body'], ['{1..3}', '1 2 3'], ['while', 'loops while a command succeeds'], ['name() { }', 'defines a function']],
      sn: [
        { c: 'for i in 1 2 3; do\n  echo -n $i\ndone', o: '123', w: ['1 2 3', '6', '3'] },
        { c: 'for i in {1..4}; do\n  echo -n $i\ndone', o: '1234', w: ['14', '123', '{1..4}'] },
        { c: 'n=0\nwhile [[ $n -lt 3 ]]; do\n  n=$((n + 1))\ndone\necho $n', o: '3', w: ['0', '2', '4'] },
        { c: 'greet() {\n  echo "Hi $1"\n}\ngreet Ada', o: 'Hi Ada', w: ['Hi $1', 'Hi greet', 'Hi'] },
        { c: 't=0\nfor n in 2 4 6; do\n  t=$((t + n))\ndone\necho $t', o: '12', w: ['246', '6', '0'] },
        { s: 'Start a loop over every .txt file', c: 'for f in *.txt; do' },
        { s: 'Call the function greet with the argument Ada', c: 'greet Ada' }
      ],
      bl: [
        { c: 'for f in *.log; ___\n  echo "$f"\ndone', a: 'do', w: ['then', '{', ':'] },
        { c: 'for i in {1..3}; do\n  echo $i\n___', a: 'done', w: ['end', 'fi', '}'] },
        { c: 'backup___ {\n  cp "$1" "$1.bak"\n}', a: '()', w: ['[]', '<>', '::'], s: 'Define a function' }
      ],
      q: [
        { q: 'What ends a for loop in Bash?', a: 'done', w: ['end', 'fi', 'rof'] },
        { q: 'Inside a function, what is $1?', a: 'The first argument passed to the function', w: ['The function name', 'The first line', 'The return value'] },
        { q: 'What does {1..5} expand to?', a: '1 2 3 4 5', w: ['1 5', '1.5', '15'] }
      ],
      tf: [['A for loop can iterate over files matched by a wildcard.', true], ['Bash functions declare typed parameters in brackets.', false], ['while runs its body as long as its test succeeds.', true]],
      bug: [{ l: ['for name in Ada Alan; do', '  echo "Hi $name"', 'end'], b: 2, y: 'A Bash loop is closed with done, not end.' }]
    }
  ]
});

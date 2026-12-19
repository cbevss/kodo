'use strict';
K.section('bash', {
  t: 'Working like an expert', d: 'Pitfalls, reading other people\'s scripts, patterns that fit Bash, and two tools built step by step.',
  units: [
    { t: 'Pitfalls experts still hit', d: 'The mistakes that turn up in real scripts again and again.', lessons: [
      { t: 'Looping over files', s: [
        { k: 'Not $(ls)', x: ['for f in $(ls) splits the names at spaces and turns stars into file names. A file called my file.txt becomes two items. A glob gives each name whole, spaces and all.'], c: '# in this folder: my file.txt\nfor f in $(ls); do echo "[$f]"; done\nfor f in *; do echo "[$f]"; done', o: '[my]\n[file.txt]\n[my file.txt]' },
        { out: '# in this folder: big dog.txt\nfor f in *.txt; do\n  echo "<$f>"\ndone', a: '<big dog.txt>', w: ['<big>\n<dog.txt>', '<*.txt>', '<big dog>'], y: 'A glob keeps each name whole.' },
        { out: '# in this folder: big dog.txt\nfor f in $(ls); do\n  echo "<$f>"\ndone', a: '<big>\n<dog.txt>', w: ['<big dog.txt>', '<ls>', 'Nothing'], y: 'The output of ls is split at the space.' },
        { k: 'Do not parse ls', x: ['ls is made for people to read. Its output changes with names, settings and systems. To get file names, use a glob; to go into folders, use find.'], c: 'files=(*.log)\nfind . -name "*.log" -print0 | xargs -0 gzip' },
        { q: 'Why is ls | while read f a poor way to get file names?', a: 'ls output is meant for people and breaks on unusual names', w: ['ls is too slow', 'while cannot read from ls', 'ls hides .txt files'], y: 'Globs and find hand over names exactly.' },
        { k: 'Every name, safely, from find', x: ['To loop over find\'s results with any names, use -print0 with read -d \'\', which reads up to each null character.'], c: 'while IFS= read -r -d \'\' f; do\n  echo "found $f"\ndone < <(find . -name "*.tmp" -print0)' },
        { q: 'In read -d \'\', what does the empty -d do?', a: 'Makes read stop at a null character instead of a new line', w: ['Deletes the input', 'Reads nothing', 'Reads the whole file at once'], y: 'An empty delimiter means the null character, which find -print0 uses.' },
        { fill: 'for f in ___; do', p: 'Loop over the .csv files safely', a: '*.csv', w: ['$(ls *.csv)', '"$(ls)"', '`ls *.csv`'], y: 'A glob hands over each name whole.' },
        { tf: 'for f in $(ls) handles file names with spaces correctly.', a: false, y: 'The output is split at every space.' },
        { bug: ['# count the lines in each .txt file', 'for f in $(ls *.txt); do', '  wc -l < "$f"', 'done'], a: 1, y: 'Names with spaces break. Use for f in *.txt.' },
        { build: 'while IFS= read -r -d \'\' f; do', p: 'Start a loop that reads names ending in a null character into f, keeping them whole' }
      ] },
      { t: 'cd and rm', s: [
        { k: 'cd can fail', x: ['If cd fails, the script carries on in the wrong folder. Every command after it then works on the wrong files. Always write cd dir || exit, or use set -e.'], c: 'cd "$build_dir" || exit 1\nrm -f -- *.o' },
        { out: 'cd nowhere 2> /dev/null\necho "status $?"', a: 'status 1', w: ['status 0', 'Nothing', 'status 127'], y: 'cd failed, but without a check the script just goes on.' },
        { q: 'cd "$dir" fails and the next line is rm -rf ./*. What happens?', a: 'The files in the folder the script was already in are deleted', w: ['Nothing, rm sees the failure', 'Only $dir is cleared', 'Bash refuses to run rm'], y: 'Without || exit, the script runs rm in the wrong place.' },
        { k: 'An empty variable in a path', x: ['rm -rf "$dir"/* with an empty dir becomes rm -rf /*, which deletes every file it is allowed to. A misspelt name does the same. GNU rm refuses a plain rm -rf /, but not /*.', '${dir:?} stops the script if dir is empty or unset, before rm runs.'], c: 'rm -rf -- "${dir:?}"/*' },
        { q: 'What does "${dir:?}/" do when dir is empty?', a: 'Stops the script with an error instead of giving /', w: ['Gives /', 'Gives an empty path', 'Asks the user for a value'], y: ':? makes an empty value fatal.' },
        { k: 'Safer habits', x: ['Use set -u so misspelt names stop the script. Print or check the path before deleting. Prefer a known safe place, such as a folder made by mktemp -d.'], c: 'set -u\ntarget="$work/cache"\n[[ -d $target ]] || exit 1\nrm -rf -- "$target"' },
        { fill: 'rm -rf -- "${tmp___}/"', p: 'Stop the script if tmp is empty, before removing', a: ':?', w: [':-', ':+', ':='], y: ':? stops with an error when the value is empty.' },
        { tf: 'set -u alone stops rm -rf "$dir/" when dir is set but empty.', a: false, y: 'set -u only catches unset names. ${dir:?} catches empty ones too.' },
        { bug: ['cd /srv/app/cache', 'rm -rf ./*'], a: 0, y: 'If cd fails, rm runs in the current folder. Write cd /srv/app/cache || exit 1.' },
        { match: [['cd dir || exit 1', 'stop if cd fails'], ['${v:?}', 'stop if v is empty'], ['set -u', 'stop on unset names'], ['--', 'end of options']] },
        { build: 'cd -- "$dir" || exit 1', p: 'Move into the folder named in dir, stopping the script if that fails' }
      ] },
      { t: 'Pipes, cat and quotes', s: [
        { k: 'The lost counter', x: ['You met this in section 6: a while loop at the end of a pipe runs in a subshell, so its variables are lost. It is still one of the most common bugs.'], c: 'count=0\nprintf "a\\nb\\n" | while read -r l; do\n  count=$(( count + 1 ))\ndone\necho "$count"', o: '0' },
        { out: '# pets.txt holds the lines: cat, dog\nn=0\nwhile read -r p; do\n  n=$(( n + 1 ))\ndone < pets.txt\necho "$n"', a: '2', w: ['0', '1', 'Nothing'], y: 'Fed by <, the loop runs in the script itself, so n keeps its value.' },
        { k: 'Useless cat', x: ['cat file | grep x starts an extra process for nothing. grep x file, or < file, does the same. It matters most inside loops.'], c: 'grep ERROR app.log\nwhile read -r line; do echo "$line"; done < app.log' },
        { q: 'Which line does the job of cat app.log | wc -l with one program?', a: 'wc -l < app.log', w: ['wc -l | app.log', 'cat -l app.log', 'wc app.log | cat'], y: 'Redirecting the file in needs no cat.' },
        { k: 'Unquoted tests', x: ['[ $v = x ] breaks when v is empty or has spaces, with errors such as unary operator expected or too many arguments. Quote it, or use [[ ]].'], c: 'v="big dog"\n[[ $v == "big dog" ]] && echo "match"', o: 'match' },
        { out: 'v=""\n[ "$v" = "" ] && echo "empty"', a: 'empty', w: ['Nothing', 'An error', '""'], y: 'Quoted, the empty value stays as an argument and the test works.' },
        { q: 'v is "a b". What goes wrong in [ $v = x ]?', a: '[ gets too many words and reports an error', w: ['It is true', 'It is false, quietly', 'v is changed to x'], y: 'Unquoted, $v splits into a and b.' },
        { fill: 'while read -r line; do\n  echo "$line"\ndone ___ notes.txt', p: 'Feed the loop from notes.txt without a pipe', a: '<', w: ['|', '>', '<<'], y: '< feeds the file into the loop.' },
        { tf: 'cat file | grep x and grep x file give the same output.', a: true, y: 'The second just starts one program fewer.' },
        { bug: ['total=0', 'cat sizes.txt | while read -r n; do', '  total=$(( total + n ))', 'done', 'echo "$total"'], a: 1, y: 'The pipe puts the loop in a subshell, so total stays 0. Use done < sizes.txt.' },
        { build: 'done < <(grep -v "^#" settings.conf)', p: 'End a while loop that reads the lines of settings.conf not starting with #, keeping its variables' }
      ] },
      { t: 'Small traps', s: [
        { k: '> inside [ ]', x: ['Inside [ ], > is a redirect, not greater than. [ "$a" > "$b" ] makes a file named after b and is true whenever a is not empty. Use [[ ]] for text, or -gt and (( )) for numbers.'], c: 'a=5\n[ "$a" > 10 ]\nls', o: '10' },
        { out: 'a=3\nb=20\n(( a > b )) && echo "bigger" || echo "smaller"', a: 'smaller', w: ['bigger', '20', 'Nothing'], y: '(( )) compares as numbers, and 3 is smaller.' },
        { k: 'a && b || c is not if', x: ['In a && b || c, c also runs when b fails. If b can fail, write a real if.'], c: 'true && false || echo "ran c"', o: 'ran c' },
        { out: 'true && echo "yes" || echo "no"', a: 'yes', w: ['yes\nno', 'no', 'Nothing'], y: 'echo yes worked, so || has nothing to do.' },
        { q: 'When does c run in a && b || c?', a: 'When a fails, or when a works but b fails', w: ['Only when a fails', 'Only when b works', 'Never'], y: '|| looks at whatever ran just before it.' },
        { k: 'sudo and redirects', x: ['In sudo echo x > /etc/f, the redirect is done by your own shell, not by sudo, so it is not allowed. Use tee: echo x | sudo tee /etc/f, with -a to add.'], c: 'echo "nameserver 1.1.1.1" | sudo tee -a /etc/resolv.conf > /dev/null' },
        { q: 'Why does sudo echo hi > /etc/motd fail with Permission denied?', a: 'Your shell, not sudo, opens the file for the redirect', w: ['echo cannot be run with sudo', '/etc/motd does not exist', 'sudo needs -a'], y: 'sudo only applies to the command, echo, not to the >.' },
        { fill: '[[ "$name" ___ "m" ]] && echo "after m"', p: 'Test whether name sorts after m', a: '>', w: ['-gt', '=>', '>>'], y: 'Inside [[ ]], > compares text safely; in [ ] it would be a redirect.' },
        { tf: 'In [ "$a" > 5 ], > means greater than.', a: false, y: 'It is a redirect into a file called 5.' },
        { bug: ['if [ "$count" > 10 ]; then', '  echo "too many"', 'fi'], a: 0, y: '> makes a file called 10. Use [ "$count" -gt 10 ] or (( count > 10 )).' },
        { match: [['[ a > b ]', 'a redirect'], ['(( a > b ))', 'number test'], ['a && b || c', 'c may run after b fails'], ['sudo tee', 'write a file as root']] },
        { build: 'echo "$line" | sudo tee -a /etc/hosts', p: 'Add the text in line to the end of /etc/hosts as root' }
      ] }
    ] },
    { t: 'Reading scripts and portability', d: 'Understand other people\'s scripts, and know where Bash runs.', lessons: [
      { t: 'Reading a script top down', s: [
        { k: 'A plan for reading', x: ['Read the #! line and the comment at the top. Note the set line. Skim the settings, then find where the work starts: usually main "$@" or the first lines outside functions.', 'Then follow main, one function at a time.'], c: '#!/usr/bin/env bash\n# Rotates logs. Usage: rotate.sh [-n keep] dir\nset -euo pipefail\nreadonly KEEP_DEFAULT=7\nmain() { parse_args "$@"; rotate; }\nmain "$@"' },
        { q: 'Where does the work in the script above start?', a: 'At the last line, main "$@"', w: ['At the #! line', 'At readonly', 'Inside rotate, at the top'], y: 'The functions are only defined above; main "$@" runs them.' },
        { k: 'Follow the data', x: ['Ask where each value comes from, an argument, a file, a command, and where it goes. Write the answers down as you read. Unclear lines are worth testing on their own.'], c: 'keep=${1:-$KEEP_DEFAULT}\nmapfile -t old < <(ls -1t "$dir" | tail -n +"$(( keep + 1 ))")' },
        { q: 'In keep=${1:-$KEEP_DEFAULT}, where does keep come from?', a: 'The first argument, or KEEP_DEFAULT if none is given', w: ['Always KEEP_DEFAULT', 'The user is asked', 'A file called keep'], y: ':- gives the default when $1 is empty.' },
        { k: 'Run it safely', x: ['Check it without running: bash -n and ShellCheck. Then run it on copies of data, in a temporary folder, with bash -x to watch each step. Never first run a stranger\'s script on real files.'], c: 'bash -n rotate.sh\nshellcheck rotate.sh\nbash -x rotate.sh "$(mktemp -d)"' },
        { q: 'Which is the safest first step with a script you were just handed?', a: 'Read it and run bash -n and ShellCheck before running it', w: ['Run it with sudo to see what it does', 'Run it on the live server', 'Delete the set -e line'], y: 'Checks that do not run the script cost nothing.' },
        { out: 'f() { local keep=${1:-7}; echo "$keep"; }\nf\nf 3', a: '7\n3', w: ['7\n7', '\n3', '3\n3'], y: 'With no argument the default 7 is used; with one, the argument wins.' },
        { tf: 'In a script laid out with main "$@" at the end, the function definitions above it run first.', a: false, y: 'Defining a function runs nothing. Only main "$@" starts the work.' },
        { fill: 'bash ___ rotate.sh', p: 'Check rotate.sh for syntax errors without running it', a: '-n', w: ['-x', '-e', '-u'], y: '-n reads the script without running any command.' },
        { match: [['#! line', 'which shell runs it'], ['set -euo pipefail', 'strict mode'], ['main "$@"', 'where the work starts'], ['bash -x', 'watch each step']] },
        { build: 'bash -x ./rotate.sh "$(mktemp -d)" 2> trace.txt', p: 'Trace rotate.sh on a fresh temporary folder, saving the trace in trace.txt' }
      ] },
      { t: 'sh and bash', s: [
        { k: 'POSIX sh', x: ['sh is the plain shell that every Unix-like system has, defined by a standard called POSIX. On Debian and Ubuntu, sh is a small shell called dash, not Bash.', 'Running sh script.sh ignores the #! line and uses sh.'], c: 'sh backup.sh     # runs with sh\nbash backup.sh   # runs with bash\n./backup.sh      # uses the #! line' },
        { q: 'A script with #!/bin/bash works as ./tool.sh but fails as sh tool.sh. Why?', a: 'sh tool.sh runs it with sh, which lacks some Bash features', w: ['sh needs chmod +x', 'The #! line is wrong', 'sh cannot read files'], y: 'Naming the shell yourself overrides the #! line.' },
        { k: 'Bash only', x: ['Many things in this course are Bash only, called bashisms: [[ ]], arrays and maps, (( )), ${v//a/b}, ${v,,}, <( ), <<< and function name { }.', 'In a #!/bin/sh script, use [ ], case, $(( )) and printf instead.'], c: '# Bash:  [[ $a == b* ]]\n# POSIX: case $a in b*) ... ;; esac' },
        { q: 'Which of these works in plain POSIX sh?', a: 'case $x in y*) echo yes ;; esac', w: ['[[ $x == y* ]] && echo yes', 'arr=(a b c)', 'echo "${x^^}"'], y: 'case is POSIX; the others are Bash only.' },
        { k: 'When it matters', x: ['Write #!/bin/sh and POSIX only for scripts that must run anywhere, such as in small containers or installers. Otherwise, #!/bin/bash or env bash, and use Bash freely. ShellCheck warns about bashisms in sh scripts.'], c: '#!/bin/sh\nset -eu\nprintf "%s\\n" "plain sh"' },
        { tf: '$(( )) works in POSIX sh.', a: true, y: 'Arithmetic with $(( )) is part of POSIX. (( )) on its own is not.' },
        { fill: '#!/bin/sh\nif ___ "$1" = "-v" ]; then verbose=1; fi', p: 'Use the POSIX test', a: '[', w: ['[[', '((', 'test]'], y: '[ ] is the POSIX test; [[ ]] is Bash only.' },
        { out: 'sh -c \'x=abc; echo "${#x}"\'', a: '3', w: ['abc', '0', 'An error'], y: '${#x}, the length, is POSIX, so sh supports it.' },
        { bug: ['#!/bin/sh', 'files=(*.txt)', 'echo "${#files[@]}"'], a: 1, y: 'Arrays are a bashism. Under dash this line fails.' },
        { match: [['[[ ]]', 'Bash test'], ['[ ]', 'POSIX test'], ['arrays', 'Bash lists'], ['case', 'POSIX matching'], ['<<<', 'Bash here string']] },
        { build: 'shellcheck -s sh install.sh', p: 'Ask ShellCheck to check install.sh as a plain sh script, so it warns about bashisms' }
      ] },
      { t: 'The #! line and versions', s: [
        { k: '#!/usr/bin/env bash', x: ['#!/bin/bash only works where bash lives at /bin/bash. #!/usr/bin/env bash finds bash on the PATH, so it also finds a newer Bash installed elsewhere, such as by Homebrew on a Mac.'], c: '#!/usr/bin/env bash' },
        { q: 'What does #!/usr/bin/env bash do?', a: 'Runs the first bash found on the PATH', w: ['Runs bash with an empty environment', 'Always runs /bin/bash', 'Prints the environment'], y: 'env searches PATH for bash.' },
        { k: 'Old Bash on the Mac', x: ['macOS still ships Bash 3.2 at /bin/bash. It lacks maps, mapfile, ${v,,} and more. Its default shell is zsh. Install a newer Bash, or keep scripts to Bash 3 features.'], c: 'bash --version | head -n 1\n# GNU bash, version 3.2.57(1)-release' },
        { k: 'Checking the version', x: ['BASH_VERSINFO is an array: item 0 is the major version. A script that needs Bash 4 can say so at the start.'], c: 'if (( BASH_VERSINFO[0] < 4 )); then\n  echo "needs bash 4 or newer" >&2\n  exit 1\nfi' },
        { q: 'A script uses declare -A and fails on a Mac with declare: -A: invalid option. Why?', a: 'The Mac\'s /bin/bash is version 3.2, which has no maps', w: ['Macs do not allow scripts', 'declare needs sudo', '-A must be lower case'], y: 'Maps came in Bash 4.' },
        { out: 'v=(5 2 1)\n(( v[0] >= 4 )) && echo "new enough" || echo "too old"', a: 'new enough', w: ['too old', '5', 'Nothing'], y: 'Item 0 is 5, which is at least 4.' },
        { tf: 'zsh, the Mac\'s default shell, runs every Bash script unchanged.', a: false, y: 'zsh is a different shell. Run Bash scripts with bash.' },
        { fill: '(( ___[0] >= 4 )) || exit 1', p: 'Stop unless the major Bash version is at least 4', a: 'BASH_VERSINFO', w: ['BASH_VERSION', 'VERSION', 'BASH'], y: 'BASH_VERSINFO is the array; BASH_VERSION is one string.' },
        { match: [['#!/bin/bash', 'bash at a fixed place'], ['#!/usr/bin/env bash', 'first bash on PATH'], ['#!/bin/sh', 'plain POSIX shell'], ['BASH_VERSINFO', 'version as an array']] },
        { bug: ['#!/bin/sh', 'declare -A ages', 'ages[Ada]=12'], a: 0, y: 'Maps need Bash. The #! line should run bash.' },
        { build: '(( BASH_VERSINFO[0] >= 4 )) || exit 1', p: 'Stop the script unless it runs on Bash 4 or newer' }
      ] },
      { t: 'When to move on', s: [
        { k: 'What Bash is best at', x: ['Bash shines at gluing programs together: running tools, moving files, piping text, setting up and tidying. Most scripts under a hundred or so lines that do that are a good fit.'], c: 'tar czf "$out" -C "$src" . && rsync -a "$out" backup:/srv/' },
        { k: 'Signs it is time for another language', x: ['Complex data such as nested JSON, maths with decimals, many hundreds of lines, careful error handling across many steps, or speed in loops over big data. Then reach for Python, Go or similar.'], c: '# hard in Bash, easy in Python:\n# parse JSON, group by a field, average with decimals' },
        { q: 'Which task suits Bash best?', a: 'Compress last week\'s logs and copy them to another server', w: ['Work out averages with decimals from nested JSON', 'A program with a window and buttons', 'A web server answering thousands of users'], y: 'That is running and gluing existing tools.' },
        { q: 'A Bash script has grown to 800 lines with maps of maps faked by naming tricks. What is the wise move?', a: 'Rewrite the hard parts in a language with real data types', w: ['Add more naming tricks', 'Split it into eight 100-line Bash files', 'Remove set -e to make it simpler'], y: 'The language is fighting the problem, not helping.' },
        { k: 'Mixing is fine', x: ['A Bash script can call a Python one for the hard part, and the other way round. Use each language where it is strongest.'], c: 'summary=$(python3 summarise.py < data.json)\necho "$summary" | mail -s "Daily summary" team@example.com' },
        { tf: 'Bash is a good choice for sums with decimals.', a: false, y: 'Bash sums use whole numbers only. awk, bc or Python do decimals.' },
        { out: 'echo "$(( 10 / 3 ))"', a: '3', w: ['3.33', '3.3333333', '4'], y: 'Bash drops the fraction, one reason to switch for real maths.' },
        { fill: 'avg=$(___ \'BEGIN {printf "%.2f", 10 / 3}\')', p: 'Work out 10 / 3 with two decimals', a: 'awk', w: ['echo', 'expr', 'bash'], y: 'awk handles decimals.' },
        { q: 'Which sign suggests a script has outgrown Bash?', a: 'It needs nested data and maths with decimals', w: ['It calls tar and rsync', 'It is run by cron', 'It uses a trap'], y: 'Bash has no nested data types and no decimal sums.' },
        { match: [['moving and packing files', 'Bash'], ['nested JSON with sums', 'Python or similar'], ['one field from JSON', 'jq'], ['decimal maths in a pipe', 'awk']] },
        { build: 'result=$(python3 report.py < "$data")', p: 'Run report.py on the file named in data and keep its output in result' }
      ] }
    ] },
    { t: 'Patterns that fit Bash', d: 'Small building blocks that make scripts calm and predictable.', lessons: [
      { t: 'Logging with levels', s: [
        { k: 'A log function', x: ['One log function keeps every message the same shape: the level, then the text, all on stderr. Wrappers such as info and warn read well in the code.', '"${*:2}" is a slice of the arguments, like an array slice: every argument from the second on, joined by spaces.'], c: 'log() { printf "[%s] %s\\n" "$1" "${*:2}" >&2; }\ninfo() { log INFO "$@"; }\nwarn() { log WARN "$@"; }\ninfo "starting" "now"', o: '[INFO] starting now' },
        { out: 'log() { printf "[%s] %s\\n" "$1" "${*:2}" >&2; }\nlog WARN "disk" "is full"', a: '[WARN] disk is full', w: ['[WARN] disk', 'WARN disk is full', '[disk] is full'], y: '"${*:2}" joins every argument from the second on.' },
        { q: 'What is "${*:2}"?', a: 'All the arguments from the second on, joined into one text', w: ['The second argument only', 'The first two arguments', 'The number of arguments minus 2'], y: 'It is a slice of the arguments, like an array slice.' },
        { k: 'Choosing a level', x: ['A setting such as LOG_LEVEL decides which messages show. Give each level a number and print only those at or above the setting.'], c: 'declare -A RANK=([DEBUG]=0 [INFO]=1 [WARN]=2 [ERROR]=3)\nLOG_LEVEL=${LOG_LEVEL:-INFO}\nlog() {\n  (( RANK[$1] >= RANK[$LOG_LEVEL] )) || return 0\n  printf "[%s] %s\\n" "$1" "${*:2}" >&2\n}\nlog DEBUG "hidden"\nlog ERROR "shown"', o: '[ERROR] shown' },
        { out: 'declare -A RANK=([DEBUG]=0 [INFO]=1 [WARN]=2)\nLOG_LEVEL=DEBUG\nlog() {\n  (( RANK[$1] >= RANK[$LOG_LEVEL] )) || return 0\n  printf "%s\\n" "${*:2}"\n}\nlog DEBUG "a"\nlog INFO "b"', a: 'a\nb', w: ['b', 'a', 'Nothing'], y: 'At DEBUG level every message is at or above the setting.' },
        { q: 'Why does log use || return 0 when a message is skipped?', a: 'So skipping a message is not a failure that stops a set -e script', w: ['return 0 prints the message', 'Functions must return 0', 'It resets LOG_LEVEL'], y: 'A failed (( )) as the last command would make log fail.' },
        { fill: 'log() { printf "[%s] %s\\n" "$1" "${*___}" >&2; }', p: 'Join all arguments after the level', a: ':2', w: [':1', '[2]', '#2'], y: '${*:2} starts at the second argument.' },
        { tf: 'Log messages should go to stderr so they do not mix with a script\'s results.', a: true, y: 'stdout stays clean for output that other commands use.' },
        { bug: ['log() { printf "[%s] %s\\n" "$1" "${*:2}"; }', 'list_files() { log INFO "listing"; ls; }', 'count=$(list_files | wc -l)'], a: 0, y: 'The log line goes to stdout and is counted. Add >&2 to log.' },
        { build: 'LOG_LEVEL=DEBUG ./deploy.sh', p: 'Run deploy.sh with every message shown, for this run only' }
      ] },
      { t: 'Guard clauses and safe repeats', s: [
        { k: 'Guard clauses', x: ['Check what could be wrong at the top of a function and leave early. The main path then reads straight down, with no deep nesting.'], c: 'resize() {\n  local f=$1\n  [[ -f $f ]] || { warn "no file $f"; return 1; }\n  [[ $f == *.jpg ]] || return 0\n  convert "$f" -resize 50% "small_$f"\n}' },
        { out: 'check() {\n  [[ -n $1 ]] || { echo "empty"; return 1; }\n  echo "ok: $1"\n}\ncheck ""\ncheck Ada', a: 'empty\nok: Ada', w: ['ok: \nok: Ada', 'empty', 'empty\nempty'], y: 'The first call leaves at the guard; the second passes it.' },
        { k: 'Safe to run twice', x: ['A step is idempotent if running it again changes nothing more. Scripts made of such steps can be rerun after a failure. mkdir -p, rm -f and ln -sf are idempotent forms.', 'ln -s target name makes name a link that points at target. -f replaces an old link of that name instead of failing.'], c: 'mkdir -p logs\nmkdir -p logs\necho "fine"', o: 'fine' },
        { out: 'mkdir data\nmkdir data 2> /dev/null || echo "failed"\nmkdir -p data && echo "ok"', a: 'failed\nok', w: ['ok', 'failed', 'ok\nok'], y: 'Plain mkdir fails if the folder exists; mkdir -p does not.' },
        { k: 'Adding a line once', x: ['Before adding a line to a file, check it is not already there. grep -qxF matches the whole line as plain text.'], c: 'line="export EDITOR=nano"\ngrep -qxF "$line" ~/.bashrc || echo "$line" >> ~/.bashrc' },
        { out: '# conf.txt holds the lines: a=1\nline="b=2"\ngrep -qxF "$line" conf.txt || echo "$line" >> conf.txt\ngrep -qxF "$line" conf.txt || echo "$line" >> conf.txt\nwc -l < conf.txt', a: '2', w: ['3', '1', '0'], y: 'The second time, the line is found, so nothing is added.' },
        { q: 'Why make setup scripts idempotent?', a: 'So they can be run again safely, for example after a failure halfway', w: ['So they only ever run once', 'So they run faster the first time', 'Because cron requires it'], y: 'Rerunning finishes the job without doubling anything.' },
        { fill: 'ln -s___ "$target" current', p: 'Make the link current, replacing any old one', a: 'f', w: ['n', 'r', 'i'], y: 'ln -sf replaces an existing link.' },
        { tf: 'echo "x" >> file is idempotent.', a: false, y: 'Each run adds another line.' },
        { match: [['mkdir -p', 'make if missing'], ['rm -f', 'remove if there'], ['ln -sf', 'replace a link'], ['grep -qxF || echo >>', 'add a line once']] },
        { build: 'grep -qxF "$line" "$file" || echo "$line" >> "$file"', p: 'Add the text in line to the file named in file, only if that exact line is not there' }
      ] },
      { t: 'A dry-run flag', s: [
        { k: 'Show, do not do', x: ['A dry run prints what a script would do without doing it. Tools such as rsync -n and make -n have one. It makes risky scripts much safer to try.'], c: './cleanup.sh --dry-run\n# would run: rm -- old1.log\n# would run: rm -- old2.log' },
        { k: 'A run function', x: ['Send every command that changes something through one small function. In dry-run mode it prints the command; otherwise it runs it with "$@".'], c: 'DRY_RUN=1\nrun() {\n  if (( DRY_RUN )); then\n    echo "would run: $*"\n  else\n    "$@"\n  fi\n}\nrun rm -- old.log', o: 'would run: rm -- old.log' },
        { out: 'DRY_RUN=0\nrun() {\n  if (( DRY_RUN )); then echo "would run: $*"; else "$@"; fi\n}\nrun echo "hello"', a: 'hello', w: ['would run: echo hello', 'Nothing', 'echo hello'], y: 'With DRY_RUN at 0, the command really runs.' },
        { q: 'Why does run use "$@" and not $* to run the command?', a: '"$@" keeps each argument whole, so names with spaces are safe', w: ['$* is not allowed in functions', '"$@" runs it twice', 'There is no difference'], y: 'Only "$@" passes the arguments on exactly.' },
        { k: 'Only for changes', x: ['Commands that only read, such as find or ls, run as normal in a dry run, so the plan is real. Only commands that change things go through run.'], c: 'while IFS= read -r -d \'\' f; do\n  run rm -- "$f"\ndone < <(find logs -name "*.log" -mtime +30 -print0)' },
        { bug: ['for f in $(find logs -name "*.log" -mtime +30); do', '  run rm -- "$f"', 'done'], a: 0, y: 'Looping over $(find) breaks names with spaces. Use find -print0 with a read -d \'\' loop.' },
        { fill: 'while getopts "n" opt; do\n  case $opt in\n    n) DRY_RUN=___ ;;\n  esac\ndone', p: 'Turn dry-run mode on with -n', a: '1', w: ['0', 'true', '-n'], y: '(( DRY_RUN )) is true for 1.' },
        { q: 'Which commands should go through run?', a: 'Only the ones that change something, such as rm, mv and cp', w: ['Every command, find and ls included', 'Only echo', 'None, run is for tests'], y: 'Reading commands run as normal so the plan is real.' },
        { tf: 'In a dry run, commands that only read can still run.', a: true, y: 'They change nothing, and they make the plan accurate.' },
        { out: 'DRY_RUN=1\nrun() { (( DRY_RUN )) && echo "would: $*" || "$@"; }\nrun mkdir "new dir"', a: 'would: mkdir new dir', w: ['would: mkdir "new dir"', 'Nothing', 'mkdir new dir'], y: '$* joins the words with a space; the quote marks are not part of the values.' },
        { build: 'run mv -- "$f" "$archive/"', p: 'Move the file in f into the archive folder through the run function' }
      ] },
      { t: 'Config files', s: [
        { k: 'Sourcing a config', x: ['The simplest config file is Bash itself: NAME=value lines that the script sources. It is quick, but source runs any code in the file, so only do it for files you trust.'], c: '# backup.conf holds the lines: SRC=/srv/site, KEEP=7\nsource ./backup.conf\necho "$SRC keep $KEEP"', o: '/srv/site keep 7' },
        { q: 'Why can sourcing a config file be dangerous?', a: 'Every line is run as code, so a bad line can do anything', w: ['source deletes the file', 'source only reads numbers', 'Sourced values cannot have spaces'], y: 'A config file is a script when it is sourced.' },
        { k: 'Reading key=value safely', x: ['For files others may edit, read them as data. Split each line at = with IFS, skip comments and blank lines, and accept only keys you know.'], c: '# app.conf holds the lines: # settings, port=8080, mode=fast\nwhile IFS== read -r key value; do\n  case $key in\n    port) port=$value ;;\n    mode) mode=$value ;;\n  esac\ndone < app.conf\necho "$mode on $port"', o: 'fast on 8080' },
        { out: '# app.conf holds the lines: name=Ada, age=12, colour=red\nwhile IFS== read -r key value; do\n  [[ $key == name ]] && echo "$value"\ndone < app.conf', a: 'Ada', w: ['name=Ada', 'name', 'Ada\n12\nred'], y: 'IFS== splits each line at the =, and only the name line is printed.' },
        { k: 'Defaults first, file second', x: ['Set every default first, then read the file, then let options override both. Each layer only changes what it mentions.'], c: 'port=80\nmode=slow\n[[ -r app.conf ]] && read_config app.conf\nwhile getopts "p:" o; do [[ $o == p ]] && port=$OPTARG; done' },
        { out: '# app.conf holds the lines: mode=fast\nport=80\nmode=slow\nwhile IFS== read -r k v; do\n  case $k in port) port=$v ;; mode) mode=$v ;; esac\ndone < app.conf\necho "$mode $port"', a: 'fast 80', w: ['slow 80', 'fast', 'slow 8080'], y: 'The file sets mode, and port keeps its default.' },
        { fill: 'while IFS=___ read -r key value; do', p: 'Split each line at the equals sign', a: '=', w: [':', '" "', ','], y: 'IFS== sets IFS to one equals sign.' },
        { tf: 'Reading a config with while read and case runs no code from the file.', a: true, y: 'The lines are only data, matched against known keys.' },
        { bug: ['# load settings from a file any user may edit', 'source /tmp/settings.conf'], a: 1, y: 'Anyone could put commands in that file. Read it as data instead.' },
        { match: [['source file', 'quick, runs code'], ['IFS== read', 'split at ='], ['case $key', 'accept known keys'], ['defaults, file, options', 'the order of layers']] },
        { build: 'while IFS== read -r key value; do', p: 'Start a loop that reads each line as key and value, split at the =' }
      ] }
    ] },
    { t: 'Project: a log report tool', d: 'Build logreport.sh, a small tool that summarises a log file, one piece per lesson.', lessons: [
      { t: 'The skeleton', s: [
        { k: 'The goal', x: ['Over this unit you build logreport.sh. It reads a log whose lines look like 10:00 ERROR disk full: a time, a level, then a message. It prints a count per level and the most common errors.'], c: '# app.log\n10:00 INFO started\n10:01 ERROR disk full\n10:02 WARN slow reply\n10:03 ERROR disk full' },
        { k: 'Start with the frame', x: ['Begin with the template from section 7: strict mode, a die and a usage helper, and main at the bottom. Check the file argument first.'], c: 'set -euo pipefail\ndie() { echo "error: $*" >&2; exit 1; }\nusage() { echo "Usage: ${0##*/} [-n top] logfile" >&2; exit 2; }\nmain() {\n  local file=${1:-}\n  [[ -n $file ]] || usage\n  [[ -r $file ]] || die "cannot read $file"\n}\nmain "$@"' },
        { q: 'Why does usage exit with 2 and die with 1?', a: '2 says the tool was used wrongly; 1 says the work failed', w: ['2 is larger, so it is more serious', 'usage must always exit 2 in Bash', 'There is no reason'], y: 'Different codes tell the caller what kind of problem it was.' },
        { out: '# run as: bash logreport.sh /no/such.log\ndie() { echo "error: $*"; exit 1; }\nfile=${1:-}\n[[ -r $file ]] || die "cannot read $file"\necho "reading"', a: 'error: cannot read /no/such.log', w: ['reading', 'error: cannot read', 'Nothing'], y: 'The file cannot be read, so die prints and stops.' },
        { q: 'What does ${0##*/} give when the script is run as ./tools/logreport.sh?', a: 'logreport.sh', w: ['./tools/logreport.sh', './tools', 'tools/logreport.sh'], y: '##*/ cuts everything up to the last slash.' },
        { k: 'Readable is not enough', x: ['-r checks the file can be read. A folder can be readable too, so also check -f, a normal file.'], c: '[[ -f $file && -r $file ]] || die "cannot read $file"' },
        { out: '# in this folder: logs\nf=logs\n[[ -f $f && -r $f ]] && echo "ok" || echo "not a readable file"', a: 'not a readable file', w: ['ok', 'logs', 'Nothing'], y: 'logs is a folder, so -f fails.' },
        { fill: '[[ -n $file ]] || ___', p: 'Show the usage message when no file is given', a: 'usage', w: ['die', 'exit 0', 'return'], y: 'A missing argument is a usage problem.' },
        { tf: 'With set -u, local file=$1 stops the script when no argument is given.', a: true, y: '$1 is unset, so set -u stops it. ${1:-} avoids that.' },
        { bug: ['main() {', '  local file=$1', '  [[ -n $file ]] || usage', '}', 'main "$@"'], a: 1, y: 'Under set -u, $1 with no argument stops the script before usage runs. Write ${1:-}.' },
        { build: '[[ -f $file && -r $file ]] || die "cannot read $file"', p: 'Stop with a message unless file names a readable normal file' }
      ] },
      { t: 'Counting by level', s: [
        { k: 'Arrays in awk', x: ['awk has maps too, called arrays. n[$2]++ adds 1 to the count for the level in field 2. A missing key starts at 0, as with Bash maps.', 'for (k in n) loops over the keys in END.'], c: '# app.log holds the lines: 10:00 INFO started, 10:01 ERROR disk full, 10:02 ERROR disk full\nawk \'{n[$2]++} END {for (k in n) print k, n[k]}\' app.log | sort', o: 'ERROR 2\nINFO 1' },
        { out: '# app.log holds the lines: 10:00 INFO a, 10:01 WARN b, 10:02 INFO c\nawk \'{n[$2]++} END {print n["INFO"]}\' app.log', a: '2', w: ['1', 'INFO', '3'], y: 'Two lines have INFO in field 2.' },
        { q: 'Why pipe the awk output through sort?', a: 'for (k in n) gives the keys in no fixed order', w: ['awk prints in reverse', 'sort adds the counts', 'awk needs sort to finish'], y: 'Like Bash maps, awk arrays have no fixed order.' },
        { k: 'A function for it', x: ['Wrap the step in a function that takes the file. main calls it. Each function does one job, which keeps the tool easy to test.'], c: 'count_levels() {\n  awk \'{n[$2]++} END {for (k in n) print k, n[k]}\' "$1" | sort\n}\nmain() {\n  local file=${1:-}\n  # checks from the last lesson\n  count_levels "$file"\n}' },
        { out: '# app.log holds the lines: 10:00 INFO a, 10:01 WARN b, 10:02 INFO c\ncount_levels() {\n  awk \'{n[$2]++} END {for (k in n) print k, n[k]}\' "$1" | sort\n}\ncount_levels app.log', a: 'INFO 2\nWARN 1', w: ['WARN 1\nINFO 2', 'INFO 1\nWARN 1\nINFO 1', '2 INFO\n1 WARN'], y: 'Two INFO lines and one WARN, sorted by name.' },
        { k: 'Odd lines', x: ['Real logs have blank or broken lines. NF >= 3 skips any line with fewer than three fields.'], c: '# app.log holds the lines: 10:00 INFO a, , oops\nawk \'NF >= 3 {n[$2]++} END {for (k in n) print k, n[k]}\' app.log', o: 'INFO 1' },
        { fill: 'awk \'{n[$2]___} END {print n["ERROR"]}\' app.log', p: 'Count each level', a: '++', w: ['+1', '=+', '--'], y: '++ adds one to the count.' },
        { tf: 'In awk, an array key that was never set counts as 0 in a sum.', a: true, y: 'Missing values start at 0 or empty.' },
        { match: [['n[$2]++', 'count by field 2'], ['for (k in n)', 'loop over keys'], ['END', 'after the last line'], ['NF >= 3', 'skip short lines']] },
        { bug: ['count_levels() {', '  awk \'{n[$2]++} {for (k in n) print k, n[k]}\' "$1"', '}'], a: 1, y: 'Without END, the loop runs on every line and prints running counts.' },
        { build: 'awk \'NF >= 3 {n[$2]++} END {for (k in n) print k, n[k]}\' "$1"', p: 'Count each level in field 2 of the file in $1, skipping short lines' }
      ] },
      { t: 'The top errors', s: [
        { k: 'Just the messages', x: ['To rank the errors, keep only ERROR lines and only the message part. cut -d" " -f3- keeps field 3 to the end.'], c: '# app.log holds the lines: 10:00 INFO started, 10:01 ERROR disk full\nawk \'$2 == "ERROR"\' app.log | cut -d" " -f3-', o: 'disk full' },
        { out: '# app.log holds the lines: 10:01 ERROR disk full, 10:02 ERROR no network\nawk \'$2 == "ERROR"\' app.log | cut -d" " -f3-', a: 'disk full\nno network', w: ['disk\nno', '10:01 ERROR disk full\n10:02 ERROR no network', 'ERROR disk full\nERROR no network'], y: '-f3- keeps the third field and every one after it.' },
        { k: 'Rank them', x: ['Then the counting chain from section 5: sort, uniq -c, sort -rn, and head for the top few.'], c: '# app.log holds the lines: 10:01 ERROR disk full, 10:02 ERROR no network, 10:03 ERROR disk full\nawk \'$2 == "ERROR"\' app.log | cut -d" " -f3- |\n  sort | uniq -c | sort -rn | head -n 1', o: '      2 disk full' },
        { out: '# app.log holds the lines: 10:01 ERROR a, 10:02 ERROR b, 10:03 ERROR b, 10:04 INFO a\nawk \'$2 == "ERROR"\' app.log | cut -d" " -f3- |\n  sort | uniq -c | sort -rn', a: '      2 b\n      1 a', w: ['      2 a\n      2 b', '      1 a\n      2 b', 'b\na'], y: 'The INFO a is not an error, so a counts once and b twice.' },
        { k: 'As a function', x: ['top_errors takes the file and how many to show. With pipefail on, check the pipe does not fail just because there were no errors: grep would, but awk and head do not.'], c: 'top_errors() {\n  local file=$1 top=$2\n  awk \'$2 == "ERROR"\' "$file" | cut -d" " -f3- |\n    sort | uniq -c | sort -rn | head -n "$top"\n}' },
        { q: 'Why does top_errors use awk to pick ERROR lines instead of grep, under set -o pipefail?', a: 'grep fails when nothing matches, which would make the pipe fail on a clean log', w: ['grep cannot read logs', 'awk is always faster', 'grep cannot be used in pipes'], y: 'awk ends with 0 even when no line matches.' },
        { fill: 'cut -d" " -f___', p: 'Keep field 3 and everything after it', a: '3-', w: ['3', '-3', '3+'], y: 'A dash after the number means to the end of the line.' },
        { tf: 'uniq -c needs sorted input to count all the repeats together.', a: true, y: 'It only joins lines that are next to each other.' },
        { bug: ['set -euo pipefail', 'grep " ERROR " "$file" | wc -l', 'echo "done"'], a: 1, y: 'With no errors, grep fails, pipefail fails the pipe, and set -e stops the script. Use grep -c ... || true, or awk.' },
        { match: [['awk \'$2 == "ERROR"\'', 'keep error lines'], ['cut -f3-', 'keep the message'], ['uniq -c', 'count repeats'], ['head -n "$top"', 'keep the top few']] },
        { build: 'sort | uniq -c | sort -rn | head -n "$top"', p: 'Count the lines coming in, most common first, keeping the number in top' }
      ] },
      { t: 'Options', s: [
        { k: '-n for how many', x: ['getopts reads -n top. The default is 3. After the loop, shift away the options so the file is $1.'], c: 'main() {\n  local top=3 opt\n  while getopts "n:h" opt; do\n    case $opt in\n      n) top=$OPTARG ;;\n      h|*) usage ;;\n    esac\n  done\n  shift $(( OPTIND - 1 ))' },
        { out: '# run as: bash logreport.sh -n 5 app.log\ntop=3\nwhile getopts "n:" opt; do\n  case $opt in n) top=$OPTARG ;; esac\ndone\nshift $(( OPTIND - 1 ))\necho "$top $1"', a: '5 app.log', w: ['3 app.log', '5 -n', '5'], y: 'getopts sets top to 5, and shift leaves app.log as $1.' },
        { out: '# run as: bash logreport.sh app.log\ntop=3\nwhile getopts "n:" opt; do\n  case $opt in n) top=$OPTARG ;; esac\ndone\nshift $(( OPTIND - 1 ))\necho "$top $1"', a: '3 app.log', w: ['5 app.log', '3', ' app.log'], y: 'No -n was given, so the default stays.' },
        { k: 'Check the value', x: ['-n must be a whole number above 0. Check it straight after the loop, before any work starts.'], c: '[[ $top =~ ^[1-9][0-9]*$ ]] || die "-n needs a number above 0"' },
        { out: 'top=0\n[[ $top =~ ^[1-9][0-9]*$ ]] && echo "ok" || echo "bad"', a: 'bad', w: ['ok', '0', 'Nothing'], y: 'The first digit must be 1 to 9, so 0 fails.' },
        { q: 'Why does the h|*) branch call usage?', a: 'So -h and any unknown option both show how to use the tool', w: ['getopts needs a * branch to work', 'h means halt', 'To ignore unknown options quietly'], y: 'getopts sets opt to ? for unknown options, and * catches it.' },
        { fill: 'while getopts "n:h" opt; do\n  case $opt in\n    n) top=___ ;;', p: 'Keep the value given after -n', a: '$OPTARG', w: ['$2', '$opt', '$OPTIND'], y: 'getopts puts an option\'s value in OPTARG.' },
        { tf: 'In "n:h", the colon means -h takes a value.', a: false, y: 'The colon follows n, so -n takes a value; -h does not.' },
        { bug: ['while getopts "n:" opt; do', '  case $opt in n) top=$OPTARG ;; esac', 'done', 'file=$1'], a: 3, y: 'Without shift $(( OPTIND - 1 )), $1 is still -n.' },
        { build: 'shift $(( OPTIND - 1 ))', p: 'After the getopts loop, drop the options so the file is $1' }
      ] },
      { t: 'A tidy report', s: [
        { k: 'Formatting with printf', x: ['Feed the counts into a while read loop and print them in columns with printf. Use < <( ) so the loop is not in a subshell.'], c: 'while read -r level n; do\n  printf "%-6s %4d\\n" "$level" "$n"\ndone < <(count_levels "$file")' },
        { out: 'while read -r level n; do\n  printf "%-6s %4d\\n" "$level" "$n"\ndone <<< "ERROR 2"', a: 'ERROR     2', w: ['ERROR 2', 'ERROR  2', '  ERROR    2'], y: 'ERROR is padded to 6, then a space, then 2 padded to 4.' },
        { k: 'An exit status that means something', x: ['Make the tool useful in other scripts: exit 1 if the log has any errors, 0 if not. Then if ./logreport.sh app.log; then ... works.'], c: 'errors=$(awk \'$2 == "ERROR"\' "$file" | wc -l)\n(( errors == 0 ))' },
        { out: '# app.log holds the lines: 10:00 INFO a, 10:01 ERROR b\nerrors=$(awk \'$2 == "ERROR"\' app.log | wc -l)\n(( errors == 0 ))\necho "status $?"', a: 'status 1', w: ['status 0', 'status 2', '1'], y: 'There is one error, so (( errors == 0 )) fails with 1.' },
        { k: 'The whole main', x: ['main now reads the options, checks the file, prints both parts and ends with the status. Every piece was built in this unit.'], c: 'main() {\n  parse_options "$@"\n  check_file "$file"\n  echo "== Levels =="; print_levels "$file"\n  echo "== Top errors =="; top_errors "$file" "$top"\n  has_no_errors "$file"\n}\nmain "$@"' },
        { q: 'A cron job runs logreport.sh app.log || mail_admin. When is the admin mailed?', a: 'When the log has errors, or the tool itself fails', w: ['Every time', 'Only when the log is empty', 'Never'], y: 'Any non-zero status runs the part after ||.' },
        { fill: 'printf "%-6s %4d\\n" "$level" ___', p: 'Pass the count as the second value', a: '"$n"', w: ['$level', '"%d"', 'n'], y: 'Each % slot takes the next value in turn.' },
        { tf: 'The report\'s last command decides the script\'s exit status when there is no explicit exit.', a: true, y: 'A script ends with the status of its last command.' },
        { bug: ['count_levels "$file" | while read -r level n; do', '  total=$(( total + n ))', 'done', 'echo "total $total"'], a: 0, y: 'The pipe puts the loop in a subshell, so total is lost. Use done < <(count_levels "$file").' },
        { match: [['count_levels', 'count per level'], ['top_errors', 'most common errors'], ['printf "%-6s %4d"', 'neat columns'], ['(( errors == 0 ))', 'the exit status']] },
        { build: 'printf "%-6s %4d\\n" "$level" "$n"', p: 'Print the level in 6 characters on the left and the count in 4 on the right' }
      ] }
    ] },
    { t: 'Project: a backup tool, and what next', d: 'Build backup.sh step by step, then plan what to learn next.', lessons: [
      { t: 'A dated archive', s: [
        { k: 'The goal', x: ['backup.sh packs a folder into a dated archive in a backup folder, keeps only the newest few, refuses to run twice at once, and logs what it did. It is run by cron each night.'], c: '# usage: backup.sh source_dir backup_dir\n# makes backup_dir/backup-20241225-023000.tgz' },
        { k: 'A name from the time', x: ['Year first, no spaces, no colons, so the names sort in time order. Pack from inside the folder with -C, so the archive does not hold the full path.'], c: 'src=$1 dest=$2\nstamp=$(date +%Y%m%d-%H%M%S)\nout="$dest/backup-$stamp.tgz"\ntar czf "$out" -C "$src" .' },
        { out: 'stamp=$(date -d "2024-12-25 02:30:00" +%Y%m%d-%H%M%S)\necho "backup-$stamp.tgz"', a: 'backup-20241225-023000.tgz', w: ['backup-2024-12-25 02:30:00.tgz', 'backup-25122024-0230.tgz', 'backup-$stamp.tgz'], y: 'The format gives year, month and day, a dash, then hours, minutes and seconds.' },
        { q: 'Why tar -C "$src" . rather than tar czf out.tgz "$src"?', a: 'So the archive holds the files themselves, not the whole path to them', w: ['-C makes the archive smaller', 'tar cannot read full paths', 'The dot means compress'], y: 'Unpacking then puts files where you choose, not in a copy of the old path.' },
        { k: 'Write, then rename', x: ['If the tar is cut off, a half-written archive with a proper name looks like a good backup. Write to a .part name, and mv it into place only when tar succeeds. mv on the same disk is instant.'], c: 'tar czf "$out.part" -C "$src" . && mv -- "$out.part" "$out"' },
        { out: '# docs/a.txt holds the lines: hi\nmkdir bk\nout=bk/b.tgz\ntar czf "$out.part" -C docs . && mv -- "$out.part" "$out"\nls bk', a: 'b.tgz', w: ['b.tgz.part', 'b.tgz  b.tgz.part', 'a.txt'], y: 'tar worked, so the .part file was renamed to its final name.' },
        { fill: 'tar czf "$out.part" -C "$src" . ___ mv -- "$out.part" "$out"', p: 'Only rename when tar worked', a: '&&', w: ['||', ';', '|'], y: '&& runs mv only after a successful tar.' },
        { tf: 'A backup file that exists is always a complete backup.', a: false, y: 'It could have been cut off. The .part and mv pattern avoids that.' },
        { bug: ['stamp=$(date +"%F %T")', 'tar czf "$dest/backup-$stamp.tgz" -C "$src" .'], a: 0, y: 'The name gets a space and colons. Use +%Y%m%d-%H%M%S.' },
        { match: [['%Y%m%d-%H%M%S', 'sortable stamp'], ['-C "$src" .', 'pack from inside'], ['.part', 'not finished yet'], ['mv', 'instant rename']] },
        { build: 'tar czf "$out.part" -C "$src" . && mv -- "$out.part" "$out"', p: 'Pack src into out.part, then rename it to out only if that worked' }
      ] },
      { t: 'Keeping the newest few', s: [
        { k: 'List the backups', x: ['A glob lists the archives in name order, which is time order thanks to the stamp. With nullglob on, no archives gives an empty array.'], c: '# in this folder: backup-1.tgz, backup-2.tgz, backup-3.tgz\nshopt -s nullglob\nfiles=(backup-*.tgz)\necho "${#files[@]}"', o: '3' },
        { k: 'Remove all but the last N', x: ['If there are n files and we keep k, the first n - k are the oldest. An array slice gives them: "${files[@]:0:n-k}".'], c: 'files=(b1 b2 b3 b4 b5)\nkeep=2\nn=${#files[@]}\necho "${files[@]:0:n-keep}"', o: 'b1 b2 b3' },
        { out: 'files=(b1 b2 b3 b4)\nkeep=3\nn=${#files[@]}\necho "${files[@]:0:n-keep}"', a: 'b1', w: ['b2 b3 b4', 'b1 b2 b3', 'b4'], y: 'Four files, keep three, so only the oldest, b1, goes.' },
        { q: 'Why check (( n > keep )) before slicing?', a: 'If there are fewer files than keep, n - keep is below zero and the slice fails', w: ['Slices need an if', 'To make rm faster', 'Arrays cannot be empty'], y: 'A negative length is an error.' },
        { k: 'The function', x: ['prune keeps the newest k in a folder and removes the rest, through run so a dry run shows it.'], c: 'prune() {\n  local dir=$1 keep=$2 files n\n  shopt -s nullglob\n  files=("$dir"/backup-*.tgz)\n  n=${#files[@]}\n  (( n > keep )) || return 0\n  run rm -- "${files[@]:0:n-keep}"\n}' },
        { out: '# in this folder: bk/backup-1.tgz, bk/backup-2.tgz, bk/backup-3.tgz\nshopt -s nullglob\nfiles=(bk/backup-*.tgz)\nn=${#files[@]}\n(( n > 2 )) && rm -- "${files[@]:0:n-2}"\nls bk', a: 'backup-2.tgz  backup-3.tgz', w: ['backup-1.tgz', 'backup-1.tgz  backup-2.tgz', 'backup-3.tgz'], y: 'The oldest, backup-1, is removed and the newest two stay.' },
        { fill: 'run rm -- "${files[@]:0:___}"', p: 'Remove all but the newest keep files', a: 'n-keep', w: ['keep', 'n', 'keep-n'], y: 'The oldest n - keep files come first in the array.' },
        { q: 'Why turn on nullglob before files=(backup-*.tgz)?', a: 'So no matches gives an empty array, not the pattern itself', w: ['So hidden files are included', 'To sort the files by date', 'To make the glob case-blind'], y: 'Without it, the array would hold the text backup-*.tgz.' },
        { tf: 'Because the stamp is year first, a glob lists the backups oldest first.', a: true, y: 'Globs are sorted by name, and the names sort by time.' },
        { bug: ['files=(backup-*.tgz)', 'n=${#files[@]}', 'rm -- "${files[@]:0:n-7}"'], a: 2, y: 'With fewer than 7 files, n-7 is negative and the slice fails. Check (( n > 7 )) first.' },
        { build: '(( n > keep )) || return 0', p: 'Leave the function quietly if there are not more files than keep' }
      ] },
      { t: 'A lock and a trap', s: [
        { k: 'One copy at a time', x: ['Two backups at once would fight over the same files. mkdir is atomic: only one process can make a given folder, and it fails if it exists. That makes it a simple lock that works everywhere.'], c: 'mkdir lock && echo "got it"\nmkdir lock 2> /dev/null || echo "busy"', o: 'got it\nbusy' },
        { out: 'mkdir .lock 2> /dev/null && echo "first"\nmkdir .lock 2> /dev/null && echo "second" || echo "already running"', a: 'first\nalready running', w: ['first\nsecond', 'already running', 'first'], y: 'The second mkdir fails because the folder exists.' },
        { k: 'Always let go', x: ['Take the lock, then set a trap at once that removes it when the script ends, however it ends. Without the trap, a crash would leave the lock and block every later run.'], c: 'lock="$dest/.lock"\nmkdir "$lock" 2> /dev/null || die "another backup is running"\ntrap \'rm -rf -- "$lock"\' EXIT' },
        { q: 'Why set the trap straight after taking the lock, not at the end?', a: 'So the lock is removed even if a later step fails', w: ['trap only works near mkdir', 'To make mkdir atomic', 'A trap at the end would run twice'], y: 'If the script dies first, the EXIT trap still runs.' },
        { k: 'Tidying the .part file too', x: ['The cleanup function can also remove a half-written .part archive if the script stops early. One function, one trap.'], c: 'cleanup() {\n  local status=$?\n  rm -f -- "${out:-}.part"\n  rm -rf -- "$lock"\n  exit "$status"\n}\ntrap cleanup EXIT' },
        { out: 'cleanup() { echo "cleaning, status $?"; }\ntrap cleanup EXIT\nexit 3', a: 'cleaning, status 3', w: ['cleaning, status 0', 'Nothing', 'status 3'], y: 'The EXIT trap runs and $? is still the exit status.' },
        { fill: 'mkdir "$lock" 2> /dev/null || ___ "another backup is running"', p: 'Stop with an error if the lock is taken', a: 'die', w: ['echo', 'return', 'trap'], y: 'die prints the message to stderr and exits with 1.' },
        { q: 'Without a trap, what happens to the lock if the script crashes?', a: 'It stays, and every later run thinks a backup is still going', w: ['Bash removes it', 'mkdir removes it next time', 'cron removes it'], y: 'That is why the trap is set straight after taking the lock.' },
        { tf: 'If two scripts run mkdir on the same new folder at the same moment, both can succeed.', a: false, y: 'mkdir is atomic: exactly one succeeds.' },
        { bug: ['mkdir "$lock" || exit 1', 'tar czf "$out" -C "$src" .', 'trap \'rm -rf -- "$lock"\' EXIT'], a: 2, y: 'If tar fails under set -e, the trap was never set and the lock stays. Set it straight after mkdir.' },
        { build: 'trap \'rm -rf -- "$lock"\' EXIT', p: 'Remove the lock folder when the script ends, however it ends' }
      ] },
      { t: 'Logging and cron', s: [
        { k: 'A log line per step', x: ['Each run should leave a short story in the log: start, archive made and its size, old ones removed, end. Time stamps make runs easy to tell apart.', 'du -h file prints the file\'s size in a short form such as 4.0K, then a tab and the name. cut -f1 keeps only the size.'], c: 'log() { printf "%s %s\\n" "$(date +"%F %T")" "$*" >&2; }\nlog "backup of $src started"\nlog "made $out ($(du -h "$out" | cut -f1))"' },
        { q: 'Why log the archive\'s size?', a: 'A sudden drop or jump in size warns that something changed', w: ['cron needs the size', 'It makes the archive smaller', 'du checks the archive is valid'], y: 'Sizes over many nights show trends at a glance.' },
        { k: 'The crontab line', x: ['Run it at 02:30 each night with full paths, and send all output to a log. The script sets its own PATH and strict mode.'], c: '30 2 * * * /home/ada/bin/backup.sh /srv/site /backups >> /home/ada/logs/backup.log 2>&1' },
        { q: 'In the crontab line above, why are all paths full paths?', a: 'cron starts in the home folder with a short PATH, so short names may not be found', w: ['cron forbids short paths', 'Full paths run faster', 'The log needs them'], y: 'Full paths work whatever folder and PATH cron uses.' },
        { k: 'Test like cron', x: ['Before trusting the cron line, run the same command by hand with an empty environment, then check the log and list the archive.'], c: 'env -i /home/ada/bin/backup.sh /srv/site /backups\nlatest=$(printf "%s\\n" /backups/backup-*.tgz | tail -n 1)\ntar tzf "$latest" | head' },
        { q: 'What proves a backup is really good?', a: 'Restoring it somewhere and checking the files', w: ['Seeing the file in the folder', 'A big file size', 'An exit status of 0 from cron'], y: 'An untested backup is only a hope. Try a restore now and then.' },
        { out: 'log() { printf "%s %s\\n" "[$1]" "${*:2}"; }\nlog backup "made b.tgz"', a: '[backup] made b.tgz', w: ['backup made b.tgz', '[backup made b.tgz]', '[made b.tgz] backup'], y: 'The first argument is put in brackets, then the rest.' },
        { fill: '30 2 * * * /home/ada/bin/backup.sh /srv /backups >> /home/ada/backup.log ___', p: 'Send errors to the log as well', a: '2>&1', w: ['2>', '&2', '>&2'], y: '2>&1 joins stderr to the log.' },
        { tf: 'A cron job that exits with 0 every night proves the backups can be restored.', a: false, y: 'Only a test restore proves that.' },
        { match: [['log', 'time-stamped story of a run'], ['du -h', 'size of the archive'], ['env -i', 'test like cron'], ['tar tzf', 'look inside an archive']] },
        { build: 'tar xzf "$latest" -C "$(mktemp -d)"', p: 'Test a restore by unpacking the archive in latest into a fresh temporary folder' }
      ] },
      { t: 'What to build and learn next', s: [
        { k: 'You can now', x: ['Write Bash that reads input safely, processes text, handles errors and signals, runs jobs in parallel, talks to servers and the web, runs on a schedule, and can be tested and read by others.', 'That is what working scripters do every day.'], c: '#!/usr/bin/env bash\nset -euo pipefail\n# ...and everything since' },
        { k: 'Things to build', x: ['A dotfiles installer that links your settings into place, idempotent. A deploy script that builds, copies with rsync and restarts a service. A disk and log monitor run by cron that mails you on trouble.', 'Build them for real problems you have.'], c: 'ln -sf "$PWD/bashrc" ~/.bashrc\nrsync -a --delete build/ web1:/srv/app/\nssh web1 \'sudo systemctl restart app\'' },
        { q: 'Which first project best uses idempotent steps?', a: 'A dotfiles installer you can run again on any new machine', w: ['A one-off rename of ten files', 'A script that prints the date', 'A game of guess the number'], y: 'Rerunning it should change nothing the second time.' },
        { k: 'Things to learn', x: ['Keep ShellCheck and Bats in every project. Learn Git hooks, Make, Docker and CI pipelines: all lean on shell. Then a general language such as Python for the problems Bash is wrong for.', 'man bash and the GNU Bash manual answer the rest.'], c: 'shellcheck *.sh && bats tests/\nman bash' },
        { q: 'Where do CI pipelines such as GitHub Actions run most of their steps?', a: 'In a shell, often Bash', w: ['In a browser', 'In a spreadsheet', 'Only in Python'], y: 'Each run: line in a pipeline is shell code.' },
        { tf: 'ShellCheck and Bats are worth using on small scripts too.', a: true, y: 'They catch mistakes early, when they are cheap to fix.' },
        { out: 'skills=(text pipes traps jobs cron)\necho "${#skills[@]} skills, last: ${skills[-1]}"', a: '5 skills, last: cron', w: ['4 skills, last: cron', '5 skills, last: text', '5 skills, last: '], y: 'Five items, and index -1 is the last.' },
        { fill: '___ bash', p: 'Open the Bash manual page', a: 'man', w: ['help', 'info -x', 'doc'], y: 'man shows the manual page for a command.' },
        { match: [['ShellCheck', 'finds likely bugs'], ['Bats', 'runs tests'], ['man bash', 'the reference'], ['Python', 'for complex data']] },
        { bug: ['#!/usr/bin/env bash', 'set -euo pipefail', 'for f in $(ls *.log); do gzip "$f"; done'], a: 2, y: 'One last look: loop with a glob, for f in *.log, not $(ls).' },
        { build: 'shellcheck ./*.sh && bats tests/', p: 'Lint every script in this folder, then run the tests if lint passes' }
      ] }
    ] }
  ]
});

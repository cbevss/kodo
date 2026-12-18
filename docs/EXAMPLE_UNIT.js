/* The model unit: unit 1 of C#. Every unit of every course follows this pattern. See docs/AUTHORING.md.
   This file is documentation. The app does not load it. */
({ t: 'Hello, C#', d: 'Your first lines of code.', lessons: [
  { t: 'Your first line', s: [
    { k: 'What code is', x: ['Code is a list of instructions for a computer. The computer follows them one at a time, from top to bottom.', 'C# (say "C sharp") is a language for writing those instructions. People use it to make games, apps and websites.'] },
    { k: 'Showing a message', x: ['This line tells the computer to show the word Hello on the screen.', 'Showing something on the screen is called printing.'], c: 'Console.WriteLine("Hello");', o: 'Hello' },
    { q: 'What does this line do?', c: 'Console.WriteLine("Hello");', a: 'Shows Hello on the screen', w: ['Saves a file called Hello', 'Sends Hello to a printer', 'Deletes the word Hello'], y: 'Console.WriteLine shows, or prints, a message on the screen.' },
    { out: 'Console.WriteLine("Hello");', a: 'Hello', w: ['"Hello"', 'Console.WriteLine', 'Nothing'], y: 'The screen shows the message without the quote marks.' },
    { k: 'The parts of the line', x: ['Console is the screen. WriteLine means "write a line of text". The dot joins them: on the screen, write a line.', 'The message goes inside the brackets, between quote marks.', 'The semicolon at the end finishes the instruction, like a full stop finishes a sentence.'], c: 'Console.WriteLine("Good morning");', o: 'Good morning' },
    { out: 'Console.WriteLine("Good morning");', a: 'Good morning', w: ['Good', '"Good morning"', 'morning'], y: 'Everything between the quote marks is printed, spaces included.' },
    { q: 'Which part is the message that gets printed?', c: 'Console.WriteLine("Hi Ada");', a: 'Hi Ada', w: ['Console', 'WriteLine', 'The semicolon'], y: 'The message is the text between the quote marks.' },
    { fill: 'Console.___("Hello");', a: 'WriteLine', w: ['Console', 'Hello', 'Screen'], y: 'WriteLine is the instruction that writes a line of text.' },
    { fill: '___.WriteLine("Hello");', a: 'Console', w: ['WriteLine', 'Hello', 'Print'], y: 'Console is the screen. It comes first, then the dot.' },
    { q: 'What goes at the end of the instruction?', a: 'A semicolon ;', w: ['A full stop .', 'A comma ,', 'Nothing'], y: 'In C#, a semicolon finishes each instruction.' },
    { tf: 'The quote marks are printed on the screen.', a: false, y: 'The quote marks only show where the message starts and ends.' },
    { build: 'Console.WriteLine("Hello");', p: 'Print the word Hello' },
    { build: 'Console.WriteLine("Hi Ada");', p: 'Print the message Hi Ada' }
  ] },
  { t: 'More than one line', s: [
    { k: 'One instruction per line', x: ['A program can have many instructions. The computer runs the first line, then the second, and so on.', 'Each WriteLine starts a new line on the screen.'], c: 'Console.WriteLine("One");\nConsole.WriteLine("Two");', o: 'One\nTwo' },
    { out: 'Console.WriteLine("One");\nConsole.WriteLine("Two");', a: 'One\nTwo', w: ['Two\nOne', 'One Two', 'One'], y: 'The lines run from top to bottom, and each WriteLine starts a new line.' },
    { out: 'Console.WriteLine("Sam");\nConsole.WriteLine("Mia");', a: 'Sam\nMia', w: ['Mia\nSam', 'SamMia', 'Mia'], y: 'The first instruction runs first, so Sam is printed first.' },
    { q: 'Which line runs first?', c: 'Console.WriteLine("A");\nConsole.WriteLine("B");\nConsole.WriteLine("C");', a: 'The top line', w: ['The bottom line', 'The middle line', 'All three together'], y: 'The computer always starts at the top and works down.' },
    { k: 'Capital letters matter', x: ['C# treats capital and small letters as different. Console works. console does not.', 'The same goes for WriteLine: a capital W and a capital L.'], c: 'Console.WriteLine("Yes");' },
    { q: 'Which line is written correctly?', a: 'Console.WriteLine("Hi");', w: ['console.writeline("Hi");', 'Console.Writeline("Hi");', 'CONSOLE.WRITELINE("Hi");'], y: 'Console has a capital C. WriteLine has a capital W and a capital L.' },
    { bug: ['Console.WriteLine("One");', 'console.WriteLine("Two");', 'Console.WriteLine("Three");'], a: 1, y: 'console needs a capital C.' },
    { tf: 'Console.writeline works the same as Console.WriteLine.', a: false, y: 'Capital letters matter in C#, so the L must be a capital.' },
    { k: 'Forgetting the semicolon', x: ['Every instruction ends with a semicolon. If one is missing, the program does not run and C# reports an error.', 'An error is the computer telling you it could not understand a line. Everyone gets them. You read the message and fix the line.'], c: 'Console.WriteLine("Hi");' },
    { bug: ['Console.WriteLine("Hi");', 'Console.WriteLine("there")', 'Console.WriteLine("Ada");'], a: 1, y: 'The second line has no semicolon at the end.' },
    { fill: 'Console.WriteLine("Bye")___', a: ';', w: ['.', ':', ','], y: 'A semicolon finishes the instruction.' },
    { q: 'What happens if a semicolon is missing?', a: 'The program does not run and reports an error', w: ['The line is skipped', 'The computer adds it for you', 'The message prints twice'], y: 'C# cannot tell where the instruction ends, so it reports an error.' },
    { build: 'Console.WriteLine("Two");', p: 'Print the word Two' }
  ] },
  { t: 'Notes to yourself', s: [
    { k: 'Comments', x: ['A comment is a note for people reading the code. The computer ignores it.', 'A comment starts with two slashes. Everything after them on that line is the note.'], c: '// say hello\nConsole.WriteLine("Hello");', o: 'Hello' },
    { out: '// say hello\nConsole.WriteLine("Hello");', a: 'Hello', w: ['say hello', '// say hello\nHello', 'say hello\nHello'], y: 'The comment is ignored. Only the WriteLine prints.' },
    { q: 'What does the computer do with a comment?', a: 'Ignores it', w: ['Prints it', 'Reports an error', 'Runs it twice'], y: 'Comments are for people, so the computer skips them.' },
    { fill: '___ this prints a greeting', a: '//', w: ['##', '--', '""'], y: 'Two slashes start a comment in C#.' },
    { k: 'Comments at the end of a line', x: ['A comment can sit after an instruction on the same line. The instruction still runs.', 'Putting // in front of an instruction turns the whole instruction into a comment, so it does not run.'], c: 'Console.WriteLine("A"); // first\n// Console.WriteLine("B");\nConsole.WriteLine("C");', o: 'A\nC' },
    { out: 'Console.WriteLine("A"); // first\n// Console.WriteLine("B");\nConsole.WriteLine("C");', a: 'A\nC', w: ['A\nB\nC', 'A', 'A first\nC'], y: 'The middle line starts with //, so it is a comment and does not run.' },
    { out: '// Console.WriteLine("Sam");\nConsole.WriteLine("Mia");', a: 'Mia', w: ['Sam\nMia', 'Sam', 'Nothing'], y: 'The first line is a comment. Only Mia is printed.' },
    { tf: 'A line that starts with // is run by the computer.', a: false, y: 'Everything after // is a note for people.' },
    { tf: 'A comment can come after an instruction on the same line.', a: true, y: 'The instruction runs, and the rest of the line is the note.' },
    { q: 'Why do people write comments?', a: 'To explain the code to whoever reads it', w: ['To make the program faster', 'To print extra text', 'Because C# requires one on each line'], y: 'Comments help people, including you next month, understand the code.' },
    { bug: ['// greet the player', 'Console.WriteLine("Hi");', '/ say goodbye', 'Console.WriteLine("Bye");'], a: 2, y: 'A comment needs two slashes. One slash is an error.' },
    { build: 'Console.WriteLine("Hi"); // greeting', p: 'Print Hi, with the comment greeting after it' }
  ] },
  { t: 'Staying on one line', s: [
    { k: 'Write without a new line', x: ['Console.Write prints a message and stays on the same line. The next thing printed carries on right after it.', 'Console.WriteLine prints a message and then moves to a new line.'], c: 'Console.Write("Hi ");\nConsole.Write("Ada");', o: 'Hi Ada' },
    { out: 'Console.Write("Hi ");\nConsole.Write("Ada");', a: 'Hi Ada', w: ['Hi\nAda', 'HiAda', 'Ada Hi'], y: 'Write stays on the line. The space comes from inside the first message.' },
    { out: 'Console.Write("a");\nConsole.Write("b");', a: 'ab', w: ['a b', 'a\nb', 'b'], y: 'Write adds nothing of its own, so the two letters sit side by side.' },
    { q: 'What is the difference between Write and WriteLine?', a: 'WriteLine moves to a new line afterwards', w: ['Write prints in capitals', 'WriteLine prints the message twice', 'There is no difference'], y: 'Both print the message. Only WriteLine starts a new line after it.' },
    { k: 'Spaces are yours to add', x: ['The computer prints exactly what is between the quote marks. If you want a space, put one inside the quotes.'], c: 'Console.Write("Good");\nConsole.Write(" day");', o: 'Good day' },
    { out: 'Console.Write("Good");\nConsole.Write("day");', a: 'Goodday', w: ['Good day', 'Good\nday', 'day'], y: 'Neither message has a space in it, so none is printed.' },
    { fill: 'Console.___("Hi ");\nConsole.WriteLine("Sam");', p: 'Make this print Hi Sam on one line', a: 'Write', w: ['WriteLine', 'Line', 'Print'], y: 'Write keeps the next message on the same line.' },
    { out: 'Console.WriteLine("One");\nConsole.Write("Two");\nConsole.Write("Three");', a: 'One\nTwoThree', w: ['One\nTwo\nThree', 'OneTwoThree', 'One Two Three'], y: 'WriteLine ends the first line. The two Writes share the second.' },
    { tf: 'Console.Write("Hi") moves to a new line after printing.', a: false, y: 'Only WriteLine moves to a new line.' },
    { match: [['Console.WriteLine', 'prints, then starts a new line'], ['Console.Write', 'prints and stays on the line'], ['//', 'starts a comment'], [';', 'ends an instruction']] },
    { bug: ['// two words on one line', 'Console.Write("Hi ");', 'Console.Writeline("Mia");'], a: 2, y: 'WriteLine needs a capital L.' },
    { build: 'Console.Write("Hi ");', p: 'Print Hi and a space, staying on the same line' }
  ] }
] })

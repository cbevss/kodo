'use strict';
K.section('php', {
  t: 'Working like an expert', d: 'The traps experts avoid, reading other people\'s code, common patterns, and two projects built step by step.',
  units: [
    { t: 'Idioms and traps', d: 'The places where PHP surprises people, and the habits that avoid them.', lessons: [
      { t: 'Comparison traps', s: [
        { k: 'Loose == compares numbers', x: ['== converts values before comparing. When both sides are numeric strings, PHP compares them as numbers, so "1" == "01" is true and "10" == "1e1" is true.', '=== compares type and value with no conversion, which is almost always what you mean.'], c: 'var_dump("1" == "01");\nvar_dump("1" === "01");', o: 'bool(true)\nbool(false)' },
        { out: 'var_dump("10" == "1e1");', a: 'bool(true)', w: ['bool(false)', 'int(10)', 'An error'], y: 'Both are numeric strings, and 1e1 is 10.' },
        { k: 'PHP 8 made it saner', x: ['Before PHP 8, "abc" == 0 was true. Now a number compared with a non-numeric string is compared as strings, so it is false. null == false is still true.'], c: 'var_dump("abc" == 0);\nvar_dump(null == false);', o: 'bool(false)\nbool(true)' },
        { out: 'var_dump(0 == "");', a: 'bool(false)', w: ['bool(true)', 'NULL', 'int(0)'], y: 'Since PHP 8, "" is not numeric, so 0 is compared with it as the string "0".' },
        { k: 'The strpos trap', x: ['strpos gives the position of a piece of text, which can be 0, or false when it is missing. if (strpos(...)) treats a match at the start as missing. Use str_contains or str_starts_with instead.'], c: 'if (strpos("apple pie", "apple")) {\n    echo "found";\n} else {\n    echo "missing";\n}', o: 'missing' },
        { out: 'var_dump(str_contains("apple pie", "apple"));', a: 'bool(true)', w: ['int(0)', 'bool(false)', 'int(1)'], y: 'str_contains gives a plain true or false.' },
        { k: 'in_array is loose too', x: ['in_array uses == unless you pass true as the third value. Pass true every time.'], c: 'var_dump(in_array("1", [1, 2, 3]));\nvar_dump(in_array("1", [1, 2, 3], true));', o: 'bool(true)\nbool(false)' },
        { tf: 'match compares with ===.', a: true, y: 'switch uses ==, but match is strict.' },
        { bug: ['$pos = strpos($line, "#");', 'if (!$pos) {', '    echo "no comment";', '}'], a: 1, y: 'A # at position 0 counts as missing. Compare with === false.' },
        { match: [['"1" == "01"', 'true: compared as numbers'], ['"1" === "01"', 'false: the text differs'], ['"abc" == 0', 'false since PHP 8'], ['null == false', 'true: both count as false']] },
        { fill: 'if (in_array($role, ["admin", "editor"], ___)) {', p: 'Make the check strict', a: 'true', w: ['false', 'STRICT', '==='], y: 'The third value true switches to ===.' },
        { build: 'if (str_starts_with($line, "#")) {', p: 'Start an if that checks $line begins with #' }
      ] },
      { t: 'Money and floats', s: [
        { k: 'Floats are not exact', x: ['Floats store most decimals as close guesses. echo rounds them for show, which hides the error; var_dump shows the real value.'], c: 'echo 0.1 + 0.2;\necho "\\n";\nvar_dump(0.1 + 0.2);', o: '0.3\nfloat(0.30000000000000004)' },
        { out: 'var_dump(0.1 + 0.2 == 0.3);', a: 'bool(false)', w: ['bool(true)', 'float(0.3)', 'NULL'], y: 'The sum is a tiny bit more than 0.3.' },
        { k: 'Count pennies', x: ['Store money as whole pennies in an int. Ints are exact. Convert to pounds only when you show the amount.'], c: '$price = 1999; // £19.99\n$total = $price * 3;\necho sprintf("£%d.%02d", intdiv($total, 100), $total % 100);', o: '£59.97' },
        { out: '$p = 805;\necho sprintf("£%d.%02d", intdiv($p, 100), $p % 100);', a: '£8.05', w: ['£8.5', '£8.50', '£805'], y: '%02d pads the 5 pennies to 05.' },
        { out: 'echo intdiv(7, 2) . " " . 7 % 2;', a: '3 1', w: ['3.5 1', '3 0', '4 1'], y: 'intdiv drops the remainder, and % gives it.' },
        { k: 'Rounding and splitting', x: ['round rounds halves away from zero, so round(2.5) is 3. When splitting money, share the leftover pennies so nothing is lost.'], c: '$total = 1000;\n$each = intdiv($total, 3);\n$left = $total % 3;\necho "$each $each " . ($each + $left);', o: '333 333 334' },
        { k: 'bcmath', x: ['The bcmath extension does exact decimal sums on numbers written as strings. The last value is the number of decimal places to keep. It must be installed, like any extension.'], c: 'echo bcadd("0.1", "0.2", 1);\necho "\\n";\necho bcmul("19.99", "3", 2);', o: '0.3\n59.97' },
        { out: 'echo bcdiv("10", "3", 2);', a: '3.33', w: ['3.34', '3.3333333333333', '3'], y: 'bcdiv keeps two decimal places and cuts off the rest.' },
        { tf: 'A float column is a good place to store prices.', a: false, y: 'Use whole pennies in an integer, or an exact DECIMAL column.' },
        { match: [['int pennies', 'exact money'], ['intdiv', 'whole part of a division'], ['%', 'the remainder'], ['bcadd', 'exact decimal sum on strings']] },
        { fill: '$pounds = ___($pence, 100);', p: 'Get the whole pounds from $pence', a: 'intdiv', w: ['round', 'floor_div', 'bcdiv'], y: 'intdiv gives the whole number of pounds as an int.' },
        { build: '$total = $price * $quantity;', p: 'Store $price times $quantity in $total' }
      ] },
      { t: 'Multibyte strings', s: [
        { k: 'Bytes, not letters', x: ['PHP strings are bytes. In UTF-8, letters such as é take two bytes, so strlen counts bytes, not letters. The mb_ functions count letters.'], c: 'echo strlen("café") . " " . mb_strlen("café");', o: '5 4' },
        { out: 'echo mb_strlen("Zoë");', a: '3', w: ['4', '2', '6'], y: 'mb_strlen counts the three letters.' },
        { out: 'echo strlen("Zoë");', a: '4', w: ['3', '2', '6'], y: 'ë takes two bytes, so there are four bytes.' },
        { k: 'Changing case', x: ['strtoupper only changes the plain A to Z letters. mb_strtoupper changes every letter.'], c: 'echo strtoupper("café") . " " . mb_strtoupper("café");', o: 'CAFé CAFÉ' },
        { out: 'echo mb_strtoupper("zoë");', a: 'ZOË', w: ['ZOë', 'zoë', 'Zoë'], y: 'mb_strtoupper handles ë as well.' },
        { k: 'Cutting strings', x: ['substr cuts by bytes and can split a letter in half, leaving broken text. mb_substr cuts by letters.'], c: 'echo mb_substr("café", 3, 1);', o: 'é' },
        { out: 'echo mb_substr("Zoë rocks", 0, 3);', a: 'Zoë', w: ['Zo', 'Zoë ', 'oë '], y: 'Three letters from the start.' },
        { tf: 'strlen("é") is 1.', a: false, y: 'It is 2, because é takes two bytes in UTF-8.' },
        { match: [['strlen', 'counts bytes'], ['mb_strlen', 'counts letters'], ['mb_substr', 'cuts by letters'], ['mb_strtoupper', 'upper case for every letter']] },
        { fill: 'if (___($name) > 20) {\n    echo "Name too long";\n}', p: 'Count the letters in $name', a: 'mb_strlen', w: ['strlen', 'count', 'sizeof'], y: 'mb_strlen counts letters, not bytes.' },
        { build: '$short = mb_substr($title, 0, 20);', p: 'Keep the first 20 letters of $title in $short' }
      ] },
      { t: 'Habits of strong PHP code', s: [
        { k: 'Strict and typed', x: ['Put declare(strict_types=1); at the top of every file, so a wrong type is an error instead of a quiet conversion. Give every parameter, property and return a type.'], c: 'declare(strict_types=1);\n\nfunction half(int $n): int {\n    return intdiv($n, 2);\n}\necho half("8");' },
        { q: 'With strict_types on, what does half("8") do?', a: 'Throws a TypeError', w: ['Gives 4', 'Gives 0', 'Prints a notice and gives 4'], y: 'Strict types refuse the string "8" for an int.' },
        { k: 'Closed by default', x: ['Make classes final unless they are designed to be extended. Make properties readonly unless they truly change. Small, closed parts are easier to reason about.'], c: 'final class Email {\n    public function __construct(public readonly string $value) {\n        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {\n            throw new InvalidArgumentException("Bad email");\n        }\n    }\n}' },
        { q: 'Why check the email inside the constructor?', a: 'Every Email object that exists is then known to be valid', w: ['It is faster', 'Constructors must throw', 'So it can change later'], y: 'Valid on creation, and readonly, means valid for ever.' },
        { k: 'Things to avoid', x: ['Avoid the @ operator, which hides errors. Avoid global state and global variables. Avoid extract, eval and variable variables. Each makes code harder to follow and test.'] },
        { tf: '@file_get_contents($path) is a good way to handle a missing file.', a: false, y: 'It hides the reason. Check file_exists, or handle the false result clearly.' },
        { q: 'Which habit makes a class easiest to trust?', a: 'final, readonly properties, and checks in the constructor', w: ['Public properties anyone can change', 'Static methods holding global state', 'Hiding warnings with @'], y: 'The object can never be in a bad state.' },
        { match: [['strict_types', 'no quiet type changes'], ['final', 'cannot be extended'], ['readonly', 'set once'], ['@', 'hides errors: avoid']] },
        { bug: ['final class Price {', '    public function __construct(public int $pence) {}', '}', '$p = new Price(500);', '$p->pence = -1;'], a: 1, y: 'The property can be changed to nonsense. Make it readonly and check it in the constructor.' },
        { fill: '___(strict_types=1);', p: 'Turn on strict types for this file', a: 'declare', w: ['define', 'use', 'set'], y: 'declare sets strict_types.' },
        { build: 'declare(strict_types=1);', p: 'The first line of a strict PHP file, after <?php' }
      ] }
    ] },
    { t: 'Reading unfamiliar code', d: 'Find your way around a project you did not write.', lessons: [
      { t: 'Finding your way in', s: [
        { k: 'Start with composer.json', x: ['composer.json lists what the project needs: the PHP version, packages, and the autoload map from namespaces to folders. It tells you the framework before you open any code.'], c: '{\n    "require": {\n        "php": "^8.2",\n        "laravel/framework": "^11.0"\n    },\n    "autoload": {\n        "psr-4": { "App\\\\": "app/" }\n    }\n}' },
        { q: 'From that file, where does the class App\\Models\\Note live?', a: 'app/Models/Note.php', w: ['src/Note.php', 'vendor/App/Note.php', 'Models/App/Note.php'], y: 'The App namespace maps to app/, and the rest follows the folders.' },
        { q: 'Which framework does the project use?', a: 'Laravel', w: ['Symfony', 'None', 'Composer'], y: 'laravel/framework is in require.' },
        { k: 'The front door', x: ['Web apps have one entry point, usually public/index.php. Every request starts there. It loads vendor/autoload.php and hands the request to the app.'], c: '// public/index.php\nrequire __DIR__ . "/../vendor/autoload.php";\n$app = require __DIR__ . "/../bootstrap/app.php";\n$app->handleRequest(Request::capture());' },
        { q: 'Why is index.php inside public/?', a: 'Only public/ is served to the web, so the rest of the code cannot be fetched directly', w: ['PHP requires it', 'It loads faster', 'Composer puts it there'], y: 'Config and source stay out of reach of browsers.' },
        { k: 'A reading plan', x: ['Read the README. Run the tests. Find the routes, which list every URL. Pick one route and follow it all the way down. Do not try to read everything.'] },
        { q: 'You join a big project. What is a sensible first step?', a: 'Read the README and get the tests running', w: ['Read every file in alphabetical order', 'Rewrite the parts you dislike', 'Delete unused code'], y: 'A working setup and passing tests give you a safe base.' },
        { tf: 'The vendor folder holds the project\'s own code.', a: false, y: 'vendor holds packages installed by Composer.' },
        { match: [['composer.json', 'needs and autoload map'], ['public/index.php', 'where every request starts'], ['vendor/', 'installed packages'], ['README', 'how to set up and run']] },
        { fill: 'require __DIR__ . "/../vendor/___.php";', p: 'Load Composer\'s class loader', a: 'autoload', w: ['composer', 'index', 'bootstrap'], y: 'vendor/autoload.php is Composer\'s loader.' },
        { build: 'require __DIR__ . "/../vendor/autoload.php";', p: 'Load Composer\'s autoloader from one folder up' }
      ] },
      { t: 'Laravel and Symfony', s: [
        { k: 'Laravel layout', x: ['In Laravel, routes are in routes/web.php and routes/api.php. Controllers are in app/Http/Controllers and models in app/Models. Templates are in resources/views.'], c: '// routes/web.php\nRoute::get("/notes/{id}", [NoteController::class, "show"]);' },
        { q: 'A GET to /notes/7 arrives. Which method runs?', a: 'show on NoteController, with id 7', w: ['index on NoteController', 'get on Route', 'notes on NoteController'], y: 'The route maps the URL to the controller method.' },
        { k: 'Symfony layout', x: ['In Symfony, code lives in src/, with controllers in src/Controller. Routes are often attributes right on the method. Config is in config/.'], c: '// src/Controller/NoteController.php\n#[Route("/notes/{id}", methods: ["GET"])]\npublic function show(int $id): Response\n{\n    // ...\n}' },
        { q: 'Where is the route for show in Symfony?', a: 'In the #[Route] attribute above the method', w: ['In routes/web.php', 'In composer.json', 'In public/index.php'], y: 'Attributes keep the route beside the code.' },
        { k: 'Ask the tools', x: ['Both frameworks list every route for you. In Laravel run php artisan route:list. In Symfony run php bin/console debug:router.'] },
        { match: [['routes/web.php', 'Laravel routes'], ['app/Http/Controllers', 'Laravel controllers'], ['src/Controller', 'Symfony controllers'], ['php artisan route:list', 'list Laravel routes'], ['php bin/console debug:router', 'list Symfony routes']] },
        { q: 'You find a URL in the browser and want its code in a Symfony app. What do you run?', a: 'php bin/console debug:router', w: ['php artisan route:list', 'composer routes', 'php -S localhost:8000'], y: 'debug:router shows every route and its controller.' },
        { tf: 'Laravel keeps its models in app/Models.', a: true, y: 'That is where Laravel puts them by default.' },
        { fill: 'Route::get("/notes", [NoteController::class, "___"]);', p: 'Send GET /notes to the index method', a: 'index', w: ['show', 'list()', 'get'], y: 'The second item names the method.' },
        { tf: 'In Symfony, a route can be written as an attribute on the controller method.', a: true, y: 'The #[Route] attribute sits right above the method.' },
        { build: 'php artisan route:list', p: 'List every route in a Laravel app' }
      ] },
      { t: 'Tracing a request', s: [
        { k: 'Follow one thread', x: ['To understand a feature, follow one request: route, then controller, then the services and models it calls. Use your editor\'s go to definition to jump to each class.'], c: 'route  /notes/{id}\n -> NoteController::show\n -> NoteService::find\n -> NoteRepository::byId\n -> SELECT ... FROM notes' },
        { q: 'A note shows the wrong date. Where would the bug most likely be?', a: 'Somewhere along that chain, found by following it', w: ['In vendor/', 'In composer.json', 'In the README'], y: 'Follow the data from the route down to the query.' },
        { k: 'Search the code', x: ['grep finds text across files. -r searches folders and -n shows line numbers. Search for a message you see on screen to find where it comes from.'], c: 'grep -rn "Note not found" app/' },
        { q: 'The page says Note not found. What is the quickest way to find that code?', a: 'Search the project for the text Note not found', w: ['Read every controller', 'Restart the server', 'Check composer.json'], y: 'Text on screen is a great search key.' },
        { k: 'Watch it run', x: ['Reading only goes so far. Add a temporary log line, or use a debugger such as Xdebug with a breakpoint, to see the real values as a request passes through.'], c: 'error_log("show called with id " . $id);' },
        { q: 'Which tool jumps from a method call straight to that method\'s code?', a: 'Go to definition in your editor', w: ['git log', 'composer install', 'php -l'], y: 'Editors such as PhpStorm and VS Code do this in one click.' },
        { tf: 'A breakpoint pauses the program so you can look at its variables.', a: true, y: 'You can then step through line by line.' },
        { match: [['go to definition', 'jump to where a class is written'], ['grep -rn', 'search text in files'], ['error_log', 'write a line to the log'], ['breakpoint', 'pause and inspect']] },
        { fill: 'grep ___ "Note not found" app/', p: 'Search folders and show line numbers', a: '-rn', w: ['-x', '--all', '-q'], y: '-r searches folders, -n shows line numbers.' },
        { bug: ['public function show(int $id): Response', '{', '    var_dump($id); die();', '    return $this->render("note", ["note" => $this->notes->find($id)]);', '}'], a: 2, y: 'A debug line was left in. It stops every request. Remove it before committing.' },
        { build: 'error_log("show called with id " . $id);', p: 'Log a line saying show was called with $id' }
      ] },
      { t: 'Reading history with Git', s: [
        { k: 'Why is it like this?', x: ['Git remembers why code changed. git log --oneline lists commits, one per line. git log -p shows the changes in each.'], c: 'git log --oneline\n# a1b2c3d Fix rounding in totals\n# 9f8e7d6 Add VAT to invoices' },
        { k: 'Who changed this line?', x: ['git blame shows, for each line of a file, the commit that last changed it. Then git show with that commit id shows the whole change and its message.'], c: 'git blame src/Invoice.php\ngit show a1b2c3d' },
        { q: 'You find a strange line and wonder why it exists. What do you run first?', a: 'git blame on the file, then git show on the commit', w: ['git reset --hard', 'git push', 'git init'], y: 'The commit message often explains the reason.' },
        { k: 'Find when text appeared', x: ['git log -S "text" finds commits that added or removed that text. It is great for finding when a function was introduced or deleted.'], c: 'git log -S "applyDiscount" --oneline' },
        { q: 'A function vanished last month. How do you find the commit that removed it?', a: 'git log -S with its name', w: ['git blame on the file', 'git status', 'git diff'], y: 'git log -S finds commits that changed the count of that text.' },
        { match: [['git log --oneline', 'list commits briefly'], ['git log -p', 'show each change'], ['git blame', 'last change for each line'], ['git log -S', 'commits that added or removed text']] },
        { q: 'What does git log -p src/Invoice.php show?', a: 'Each commit that changed that file, with its changes', w: ['Only the newest line', 'Who is logged in', 'The file\'s size over time'], y: '-p adds the diff, and the path limits it to that file.' },
        { tf: 'git blame is about finding someone to blame.', a: false, y: 'It finds the commit, and the reason, behind a line.' },
        { tf: 'Good commit messages help future readers.', a: true, y: 'They explain why, which the code alone cannot.' },
        { fill: 'git log ___ "applyDiscount"', p: 'Find commits that added or removed applyDiscount', a: '-S', w: ['-p', '--oneline', '-n'], y: '-S searches for changes to that text.' },
        { build: 'git log --oneline', p: 'List commits, one per line' }
      ] }
    ] },
    { t: 'Patterns', d: 'Shapes of code that keep larger programs tidy.', lessons: [
      { t: 'Dependency injection', s: [
        { k: 'Pass it in', x: ['A class that creates its own database connection is hard to test and hard to change. Instead, ask for what it needs in the constructor. This is dependency injection.'], c: 'final class NoteService {\n    public function __construct(private NoteRepository $notes) {}\n    public function title(int $id): string {\n        return $this->notes->find($id)?->title ?? "Untitled";\n    }\n}' },
        { q: 'How does a test give NoteService fake notes?', a: 'It passes a fake NoteRepository to the constructor', w: ['It edits the database', 'It cannot', 'It changes NoteService\'s code'], y: 'The class uses whatever it was given.' },
        { k: 'A container', x: ['A container is a place that knows how to build each service. Frameworks have one, and it follows the PSR-11 interface with get and has. A tiny one looks like this.'], c: 'final class Container {\n    private array $makers = [];\n    public function set(string $id, Closure $maker): void {\n        $this->makers[$id] = $maker;\n    }\n    public function get(string $id): mixed {\n        return ($this->makers[$id])($this);\n    }\n}' },
        { out: '$c = new Container();\n$c->set("greeting", fn() => "Hi");\n$c->set("message", fn(Container $c) => $c->get("greeting") . " Ada");\necho $c->get("message");', p: 'Using Container from the card, what does this print?', a: 'Hi Ada', w: ['message', 'Ada', 'greeting Ada'], y: 'Building message asks the container for greeting first.' },
        { out: '$c = new Container();\n$c->set("n", fn() => 2 * 21);\necho $c->get("n");', p: 'Using the same Container, what does this print?', a: '42', w: ['n', '221', 'An error'], y: 'get calls the maker, which works out 42.' },
        { k: 'Autowiring', x: ['Framework containers read constructor types with Reflection and build each piece for you. This is called autowiring. You rarely call new for services yourself.'] },
        { tf: 'With dependency injection, a class creates its own database connection.', a: false, y: 'It is given one from outside.' },
        { match: [['dependency injection', 'pass needs into the constructor'], ['container', 'knows how to build services'], ['PSR-11', 'the shared container interface'], ['autowiring', 'building from constructor types']] },
        { bug: ['final class Mailer {', '    private PDO $db;', '    public function __construct() {', '        $this->db = new PDO("mysql:host=prod;dbname=app");', '    }', '}'], a: 3, y: 'The class builds its own connection. Ask for a PDO in the constructor instead.' },
        { fill: 'public function __construct(___ NoteRepository $notes) {}', p: 'Store the repository as a private property', a: 'private', w: ['new', 'static', 'global'], y: 'Constructor promotion with private stores it.' },
        { build: '$c->set("n", fn() => 42);', p: 'Teach container $c to make 42 for the id "n"' }
      ] },
      { t: 'Repositories and services', s: [
        { k: 'Repositories', x: ['A repository hides how things are stored. The rest of the code asks for notes, not for SQL. An interface lets you swap one store for another.'], c: 'interface NoteRepository {\n    public function find(int $id): ?Note;\n    public function save(Note $note): void;\n}' },
        { k: 'Two versions', x: ['A PdoNoteRepository talks to the database. An InMemoryNoteRepository keeps notes in an array, which makes tests fast and simple.'], c: 'final class InMemoryNoteRepository implements NoteRepository {\n    private array $notes = [];\n    public function find(int $id): ?Note {\n        return $this->notes[$id] ?? null;\n    }\n    public function save(Note $note): void {\n        $this->notes[$note->id] = $note;\n    }\n}' },
        { q: 'Why have an in-memory version at all?', a: 'Tests run fast without a database', w: ['It is safer in production', 'PDO needs it', 'It saves disk space'], y: 'Code that takes NoteRepository works with either.' },
        { out: '$repo = new InMemoryNoteRepository();\nvar_dump($repo->find(5));', p: 'Using the class from the card, what does this print?', a: 'NULL', w: ['bool(false)', 'An error', 'int(5)'], y: 'Nothing is stored at 5, so ?? null gives null.' },
        { k: 'Services', x: ['A service holds the rules of the app, such as what happens when a note is archived. It uses repositories, and controllers call it. Controllers stay thin.'], c: 'final class ArchiveNote {\n    public function __construct(private NoteRepository $notes) {}\n    public function __invoke(int $id): void {\n        $note = $this->notes->find($id) ?? throw new DomainException("No note $id");\n        $this->notes->save($note->archived());\n    }\n}' },
        { q: 'In that service, what happens when the note does not exist?', a: 'A DomainException is thrown', w: ['null is saved', 'Nothing happens', 'A new note is made'], y: 'The throw expression runs when find gives null.' },
        { tf: 'Code that asks for a NoteRepository works with both the PDO and in-memory versions.', a: true, y: 'It only relies on the interface.' },
        { tf: 'A controller should hold the business rules and the SQL.', a: false, y: 'Keep controllers thin; rules go in services and SQL in repositories.' },
        { match: [['repository', 'hides how things are stored'], ['service', 'holds the app\'s rules'], ['controller', 'turns a request into a call'], ['interface', 'lets you swap versions']] },
        { fill: 'final class PdoNoteRepository ___ NoteRepository {', a: 'implements', w: ['extends', 'uses', 'is'], y: 'A class implements an interface.' },
        { build: 'public function find(int $id): ?Note;', p: 'Declare find in an interface: takes an int id, gives a Note or null' }
      ] },
      { t: 'Strategy and factory', s: [
        { k: 'Strategy', x: ['When there are several ways to do one job, put each way in its own class behind one interface. The code using it does not care which it gets.'], c: 'interface Shipping {\n    public function cost(int $grams): int;\n}\nfinal class Flat implements Shipping {\n    public function cost(int $grams): int { return 300; }\n}\nfinal class ByWeight implements Shipping {\n    public function cost(int $grams): int { return intdiv($grams, 100) * 10; }\n}' },
        { out: 'echo (new ByWeight())->cost(1250);', p: 'Using the classes from the card, what does this print?', a: '120', w: ['125', '300', '1250'], y: 'intdiv(1250, 100) is 12, times 10 is 120.' },
        { out: 'echo (new Flat())->cost(5000);', p: 'Using the same classes, what does this print?', a: '300', w: ['500', '5000', '0'], y: 'Flat ignores the weight.' },
        { k: 'Factory', x: ['A factory decides which class to build. match with a throw expression for the default makes it short and strict.'], c: 'function shipping(string $kind): Shipping {\n    return match ($kind) {\n        "flat" => new Flat(),\n        "weight" => new ByWeight(),\n        default => throw new InvalidArgumentException("Unknown: $kind"),\n    };\n}' },
        { out: 'echo shipping("weight")->cost(450);', p: 'Using shipping from the card, what does this print?', a: '40', w: ['45', '300', '450'], y: 'It builds ByWeight: intdiv(450, 100) is 4, times 10 is 40.' },
        { out: 'try {\n    shipping("drone");\n} catch (InvalidArgumentException $e) {\n    echo $e->getMessage();\n}', p: 'Using shipping from the card, what does this print?', a: 'Unknown: drone', w: ['drone', 'UnhandledMatchError', 'Nothing'], y: 'The default arm throws with that message.' },
        { tf: 'Adding a new shipping method means changing every class that uses Shipping.', a: false, y: 'Only a new class and one new arm in the factory.' },
        { match: [['strategy', 'one interface, many ways'], ['factory', 'decides which class to build'], ['default => throw', 'refuse unknown kinds']] },
        { fill: '    default => ___ new InvalidArgumentException("Unknown"),', a: 'throw', w: ['return', 'new', 'raise'], y: 'throw works as an expression inside match.' },
        { build: '"flat" => new Flat(),', p: 'A match arm building Flat when the kind is "flat"' }
      ] },
      { t: 'Middleware', s: [
        { k: 'Layers around a handler', x: ['Middleware wraps the code that handles a request. Each layer can act before and after, or stop the request early. Logging, logins and error pages are often middleware.'], c: '$handler = fn(string $req) => "page";\n$log = fn(callable $next) => fn(string $req) => "[" . $next($req) . "]";\n$app = $log($handler);\necho $app("ada");', o: '[page]' },
        { out: '$handler = fn(string $req) => "page";\n$log = fn(callable $next) => fn(string $req) => "[" . $next($req) . "]";\n$app = $log($log($handler));\necho $app("ada");', a: '[[page]]', w: ['[page]', 'page', '[[page]'], y: 'Two log layers each add brackets.' },
        { k: 'Stopping early', x: ['A layer that does not call $next stops the request. Login checks work like this.'], c: '$auth = fn(callable $next) => fn(string $req) =>\n    $req === "guest" ? "denied" : $next($req);' },
        { out: '$handler = fn(string $req) => "page";\n$log = fn(callable $next) => fn(string $req) => "[" . $next($req) . "]";\n$auth = fn(callable $next) => fn(string $req) => $req === "guest" ? "denied" : $next($req);\n$app = $log($auth($handler));\necho $app("ada") . " " . $app("guest");', a: '[page] [denied]', w: ['[page] denied', 'page denied', '[page] [page]'], y: 'auth stops guest, but log is outside and still wraps the answer.' },
        { out: '$handler = fn(string $req) => "page";\n$log = fn(callable $next) => fn(string $req) => "[" . $next($req) . "]";\n$auth = fn(callable $next) => fn(string $req) => $req === "guest" ? "denied" : $next($req);\n$app = $auth($log($handler));\necho $app("guest");', a: 'denied', w: ['[denied]', '[page]', 'page'], y: 'Now auth is outside, so it answers before log runs.' },
        { k: 'PSR-15', x: ['Real frameworks use objects, not strings. PSR-15 is the shared interface: a middleware has process($request, $handler), and calls $handler->handle($request) to go on.'] },
        { q: 'Why does the order of middleware matter?', a: 'Outer layers run first and see what inner layers give back', w: ['It does not matter', 'PHP sorts them', 'Only the last one runs'], y: 'As the last two exercises showed.' },
        { q: 'Where should a layer that turns any crash into a clean error page go?', a: 'Outermost, so it wraps every other layer', w: ['Innermost, next to the handler', 'Anywhere, order does not matter', 'Inside the router'], y: 'Only the outer layer sees failures from all the others.' },
        { match: [['middleware', 'wraps a handler'], ['$next', 'the next layer in'], ['not calling $next', 'stop early'], ['PSR-15', 'the shared middleware interface']] },
        { fill: '$app = $log(___($handler));', p: 'Wrap the handler in auth, then log', a: '$auth', w: ['$next', '$app', 'auth'], y: 'Inner layers are applied first.' },
        { build: '$app = $log($auth($handler));', p: 'Wrap $handler in $auth, then wrap that in $log' }
      ] }
    ] },
    { t: 'Project: expense tracker', d: 'Build a small command-line expense tracker, step by step.', lessons: [
      { t: 'The model', s: [
        { k: 'The plan', x: ['We will build a tool run as php expenses.php add 8.50 food "Lunch", which can also list and total expenses. First, the objects.', 'Money is held as whole pennies, as you learned earlier.'], c: 'final class Expense {\n    public function __construct(\n        public readonly int $pence,\n        public readonly string $category,\n        public readonly string $note,\n    ) {\n        if ($pence <= 0) throw new InvalidArgumentException("Amount must be positive");\n    }\n}' },
        { q: 'Why check the amount in the constructor?', a: 'No Expense can ever exist with a zero or negative amount', w: ['To make it faster', 'readonly needs it', 'PHP requires it'], y: 'Bad data is stopped at the door.' },
        { k: 'Showing money', x: ['A small function turns pennies into pounds for display.'], c: 'function money(int $pence): string {\n    return sprintf("£%d.%02d", intdiv($pence, 100), $pence % 100);\n}\necho money(1250);', o: '£12.50' },
        { out: 'echo money(7);', p: 'Using money from the card, what does this print?', a: '£0.07', w: ['£0.7', '£7', '£7.00'], y: 'intdiv gives 0, and %02d pads 7 to 07.' },
        { k: 'A list of expenses', x: ['ExpenseList holds the expenses and answers questions about them.'], c: 'final class ExpenseList {\n    private array $items = [];\n    public function add(Expense $e): void { $this->items[] = $e; }\n    public function total(): int {\n        return array_sum(array_map(fn(Expense $e) => $e->pence, $this->items));\n    }\n}' },
        { out: '$list = new ExpenseList();\n$list->add(new Expense(850, "food", "Lunch"));\n$list->add(new Expense(1200, "travel", "Train"));\necho money($list->total());', p: 'Using the classes and money from the cards, what does this print?', a: '£20.50', w: ['£2050', '£20.5', '£8.50'], y: '850 plus 1200 is 2050 pennies.' },
        { out: '$list = new ExpenseList();\necho $list->total();', p: 'Using ExpenseList from the card, what does this print?', a: '0', w: ['An error', 'null', '£0.00'], y: 'array_sum of an empty array is 0.' },
        { k: 'Totals by category', x: ['byCategory adds up each category, starting from 0 with ??.'], c: 'public function byCategory(): array {\n    $totals = [];\n    foreach ($this->items as $e) {\n        $totals[$e->category] = ($totals[$e->category] ?? 0) + $e->pence;\n    }\n    return $totals;\n}' },
        { out: '$list = new ExpenseList();\n$list->add(new Expense(500, "food", "Tea"));\n$list->add(new Expense(300, "travel", "Bus"));\n$list->add(new Expense(250, "food", "Cake"));\necho json_encode($list->byCategory());', p: 'With byCategory added to ExpenseList, what does this print?', a: '{"food":750,"travel":300}', w: ['{"food":500,"travel":300}', '[750,300]', '{"food":250,"travel":300}'], y: 'food is 500 plus 250.' },
        { tf: 'new Expense(0, "food", "Free") makes an expense.', a: false, y: 'The constructor throws, because the amount must be positive.' },
        { fill: '$totals[$e->category] = ($totals[$e->category] ___ 0) + $e->pence;', a: '??', w: ['?:', '||', '?->'], y: '?? starts a new category at 0.' },
        { build: '$e = new Expense(850, "food", "Lunch");', p: 'Make an £8.50 food expense noted Lunch in $e' }
      ] },
      { t: 'Saving to JSON', s: [
        { k: 'To and from arrays', x: ['To save, each Expense becomes a plain array. To load, each array becomes an Expense again, which also re-checks the data.'], c: 'function toArray(Expense $e): array {\n    return ["pence" => $e->pence, "category" => $e->category, "note" => $e->note];\n}\nfunction fromArray(array $a): Expense {\n    return new Expense($a["pence"], $a["category"], $a["note"]);\n}' },
        { out: 'echo json_encode(toArray(new Expense(850, "food", "Lunch")));', p: 'Using toArray from the card, what does this print?', a: '{"pence":850,"category":"food","note":"Lunch"}', w: ['{"pence":"8.50","category":"food","note":"Lunch"}', '[850,"food","Lunch"]', '{}'], y: 'The keyed array becomes a JSON object.' },
        { out: '$e = fromArray(["pence" => 300, "category" => "travel", "note" => "Bus"]);\necho $e->category . " " . money($e->pence);', p: 'Using fromArray and money, what does this print?', a: 'travel £3.00', w: ['travel £300', 'travel £3', 'Bus £3.00'], y: 'money(300) is £3.00.' },
        { k: 'The store', x: ['A store class saves and loads the whole list. It writes to a temporary file and renames, so a crash never leaves half a file.'], c: 'final class JsonStore {\n    public function __construct(private string $path) {}\n    public function load(): array {\n        if (!file_exists($this->path)) return [];\n        $rows = json_decode(file_get_contents($this->path), true, flags: JSON_THROW_ON_ERROR);\n        return array_map(fromArray(...), $rows);\n    }\n}' },
        { q: 'What does fromArray(...) mean in that code?', a: 'A first-class callable: the function itself, passed to array_map', w: ['Call fromArray with no values', 'A spread of all rows', 'A syntax error'], y: 'The (...) form makes a closure from a named function.' },
        { k: 'Saving', x: ['save turns each expense into an array, encodes the list, and swaps the file in.'], c: 'public function save(array $expenses): void {\n    $json = json_encode(array_map(toArray(...), $expenses), JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);\n    file_put_contents($this->path . ".tmp", $json, LOCK_EX);\n    rename($this->path . ".tmp", $this->path);\n}' },
        { q: 'Someone edits the file by hand and writes "pence": -5. What happens on load?', a: 'fromArray builds an Expense, whose constructor throws', w: ['The expense loads with -5', 'The file is deleted', 'json_decode fails'], y: 'Loading goes through the same checks as creating.' },
        { tf: 'If expenses.json does not exist yet, load gives an empty array.', a: true, y: 'The file_exists check handles the first run.' },
        { match: [['toArray', 'Expense to plain array'], ['fromArray', 'plain array to Expense'], ['JSON_THROW_ON_ERROR', 'stop on broken files'], ['rename', 'swap in the new file']] },
        { fill: 'return array_map(fromArray___, $rows);', p: 'Pass fromArray as a first-class callable', a: '(...)', w: ['()', '[]', '::class'], y: '(...) turns the function into a closure.' },
        { build: '$store = new JsonStore(__DIR__ . "/expenses.json");', p: 'Make a JsonStore for expenses.json beside this script' }
      ] },
      { t: 'The command line', s: [
        { k: 'Reading the command', x: ['$argv holds the words typed after php. $argv[0] is the script name. match picks the command.'], c: '$command = $argv[1] ?? "help";\n$code = match ($command) {\n    "add" => addExpense($store, array_slice($argv, 2)),\n    "list" => listExpenses($store),\n    "total" => showTotal($store),\n    default => showHelp(),\n};\nexit($code);' },
        { q: 'For php expenses.php add 8.50 food Lunch, what is $argv[2]?', a: '"8.50"', w: ['"add"', '"food"', '8.5 as a float'], y: '$argv[0] is the script, [1] is add, [2] is 8.50, always a string.' },
        { out: '$argv = ["expenses.php", "add", "8.50", "food"];\necho count(array_slice($argv, 2));', p: 'This sets $argv by hand. What does it print?', a: '2', w: ['4', '3', '1'], y: 'array_slice from 2 keeps "8.50" and "food".' },
        { k: 'Parsing pounds', x: ['Turning "8.50" into pennies needs care. Multiplying gives a float that may be just under the true value, so round before casting.'], c: 'var_dump((int) (0.29 * 100));\nvar_dump((int) round(0.29 * 100));', o: 'int(28)\nint(29)' },
        { out: 'var_dump((int) round((float) "8.50" * 100));', a: 'int(850)', w: ['int(8)', 'float(850)', 'int(849)'], y: '8.5 times 100 is 850, rounded and cast to an int.' },
        { k: 'Errors and exit codes', x: ['Write errors to STDERR, not normal output, and exit with a non-zero code so scripts calling yours can tell it failed.'], c: 'function addExpense(JsonStore $store, array $args): int {\n    if (count($args) < 2) {\n        fwrite(STDERR, "Usage: add AMOUNT CATEGORY [NOTE]\\n");\n        return 1;\n    }\n    // build the Expense, append it, save, then\n    return 0;\n}' },
        { q: 'Why exit with 1 when the input is wrong?', a: 'Other programs and scripts can see that it failed', w: ['To print the number 1', 'PHP needs it to stop', 'To retry'], y: '0 means success; anything else means failure.' },
        { tf: 'Error messages should go to STDOUT with echo.', a: false, y: 'STDERR keeps them apart from normal output.' },
        { match: [['$argv[0]', 'the script name'], ['$argv[1]', 'the command'], ['STDERR', 'where errors go'], ['exit(1)', 'report failure']] },
        { bug: ['$pounds = (float) $args[0];', '$pence = (int) ($pounds * 100);', '$expense = new Expense($pence, $args[1], $args[2] ?? "");'], a: 1, y: 'Casting without round can lose a penny, as with 0.29. Use (int) round($pounds * 100).' },
        { fill: 'fwrite(___, "Unknown command\\n");', p: 'Write the message to the error stream', a: 'STDERR', w: ['STDOUT', 'STDIN', 'echo'], y: 'STDERR is the error stream.' },
        { build: '$pence = (int) round($pounds * 100);', p: 'Turn $pounds into whole pennies in $pence, rounding first' }
      ] },
      { t: 'Tests', s: [
        { k: 'Testing the model', x: ['PHPUnit tests check each piece. assertSame compares with ===, so the type must match too.'], c: 'final class ExpenseListTest extends TestCase {\n    public function testTotalAddsPence(): void {\n        $list = new ExpenseList();\n        $list->add(new Expense(500, "food", "Tea"));\n        $list->add(new Expense(250, "food", "Cake"));\n        $this->assertSame(750, $list->total());\n    }\n}' },
        { q: 'Would assertSame("750", $list->total()) pass?', a: 'No, because total gives the int 750, not a string', w: ['Yes, they are equal', 'Only on PHP 7', 'Yes, with a warning'], y: 'assertSame checks the type as well.' },
        { k: 'Testing failure', x: ['expectException says the next code must throw that class. Call it before the code that throws.'], c: 'public function testRejectsZero(): void {\n    $this->expectException(InvalidArgumentException::class);\n    new Expense(0, "food", "Free");\n}' },
        { bug: ['public function testRejectsNegative(): void {', '    new Expense(-5, "food", "Odd");', '    $this->expectException(InvalidArgumentException::class);', '}'], a: 1, y: 'The exception is thrown before expectException is called. Swap the two lines.' },
        { k: 'Many cases at once', x: ['A data provider feeds several cases into one test. Each row becomes the test\'s parameters. Since PHPUnit 10, mark it with the #[DataProvider] attribute.'], c: '#[DataProvider("amounts")]\npublic function testMoney(int $pence, string $shown): void {\n    $this->assertSame($shown, money($pence));\n}\npublic static function amounts(): array {\n    return [[1250, "£12.50"], [7, "£0.07"], [100, "£1.00"]];\n}' },
        { q: 'How many times does testMoney run?', a: '3', w: ['1', '2', '6'], y: 'Once for each row the provider gives.' },
        { q: 'A second test checks parsing, with rows of [typed amount, pence]. Which row matters most?', a: '["0.29", 29]', w: ['["1.00", 100]', '["10", 1000]', '["abc", 0]'], y: '0.29 is the case where casting without round loses a penny.' },
        { tf: 'Tests that use JsonStore should write to a temporary file, not the real expenses.json.', a: true, y: 'Use sys_get_temp_dir() so tests never touch real data.' },
        { match: [['assertSame', 'equal value and type'], ['expectException', 'the next code must throw'], ['#[DataProvider]', 'feed many cases'], ['sys_get_temp_dir', 'a safe place for test files']] },
        { fill: '$this->___(750, $list->total());', p: 'Check the total is exactly the int 750', a: 'assertSame', w: ['assertEquals', 'assertTrue', 'expect'], y: 'assertSame checks value and type.' },
        { build: '$this->expectException(InvalidArgumentException::class);', p: 'Say the next code must throw InvalidArgumentException' }
      ] }
    ] },
    { t: 'Project: a JSON API', d: 'Build a small notes API with plain PHP and SQLite, then decide where to go next.', lessons: [
      { t: 'The router', s: [
        { k: 'What we are building', x: ['A notes API: GET /notes lists notes, POST /notes adds one, and GET /notes/7 shows one. Everything speaks JSON. First, a router that maps a method and path to a handler.'], c: 'final class Router {\n    private array $routes = [];\n    public function add(string $method, string $path, Closure $handler): void { $this->routes["$method $path"] = $handler; }\n    public function dispatch(string $method, string $path): array {\n        $handler = $this->routes["$method $path"] ?? null;\n        return $handler ? $handler() : [404, ["error" => "Not found"]];\n    }\n}' },
        { out: '$r = new Router();\n$r->add("GET", "/ping", fn() => [200, ["ok" => true]]);\n[$status, $body] = $r->dispatch("GET", "/ping");\necho $status . " " . json_encode($body);', p: 'Using Router from the card, what does this print?', a: '200 {"ok":true}', w: ['200 {"ok":1}', '404 {"error":"Not found"}', '200 ok'], y: 'The handler gives status 200 and the body, encoded as JSON.' },
        { out: '$r = new Router();\n$r->add("GET", "/ping", fn() => [200, ["ok" => true]]);\n[$status] = $r->dispatch("POST", "/ping");\necho $status;', p: 'Using the same Router, what does this print?', a: '404', w: ['200', '405', 'An error'], y: 'Only GET /ping was added, so POST finds nothing.' },
        { k: 'Paths with ids', x: ['For /notes/7, a regular expression pulls out the id. preg_match gives 1 when it matches and fills $m with the captured parts.', 'In the pattern, # marks each end, ^ and $ mean the start and end of the text, \\d+ means one or more digits, and the brackets capture that part.'], c: 'if (preg_match("#^/notes/(\\d+)$#", "/notes/7", $m)) {\n    echo (int) $m[1];\n}', o: '7' },
        { out: 'var_dump(preg_match("#^/notes/(\\d+)$#", "/notes/abc"));', a: 'int(0)', w: ['int(1)', 'bool(false)', 'string(3) "abc"'], y: '\\d+ needs digits, so it does not match.' },
        { q: 'Why does the router return [status, body] instead of echoing?', a: 'So it can be tested without a web server', w: ['echo is slow', 'Arrays are required', 'To hide errors'], y: 'Only index.php turns the result into a real response.' },
        { tf: 'A real API might answer 405 when the path exists but the method does not.', a: true, y: '405 Method Not Allowed is more precise; our simple router just says 404.' },
        { match: [['"GET /notes"', 'the route key'], ['dispatch', 'find and run a handler'], ['preg_match', 'match a pattern and capture parts'], ['404', 'no route found']] },
        { fill: '[$status, $body] = $router->___("GET", "/notes");', a: 'dispatch', w: ['add', 'route', 'handle'], y: 'dispatch finds and runs the handler.' },
        { build: '$result = $r->dispatch("GET", "/notes");', p: 'Dispatch GET /notes on $r, keeping the answer in $result' }
      ] },
      { t: 'The repository', s: [
        { k: 'A table', x: ['The notes live in SQLite. The repository creates the table if it is missing, so the first run just works.'], c: 'final class NoteRepository {\n    public function __construct(private PDO $pdo) {\n        $pdo->exec("CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL)");\n    }\n}' },
        { k: 'Adding and finding', x: ['add inserts with a placeholder and returns the new id. find gives a row or null.', 'fetch gives false when there is no row. $a ?: $b gives $a, unless $a counts as false, when it gives $b. So ?: null turns false into null.'], c: 'public function add(string $text): int {\n    $this->pdo->prepare("INSERT INTO notes (text) VALUES (?)")->execute([$text]);\n    return (int) $this->pdo->lastInsertId();\n}\npublic function find(int $id): ?array {\n    $stmt = $this->pdo->prepare("SELECT id, text FROM notes WHERE id = ?");\n    $stmt->execute([$id]);\n    return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;\n}' },
        { out: '$repo = new NoteRepository(new PDO("sqlite::memory:"));\n$repo->add("Buy milk");\necho $repo->add("Feed cat");', p: 'Using the repository from the cards, what does this print?', a: '2', w: ['1', 'Feed cat', '"2"'], y: 'The second note gets id 2, cast to an int.' },
        { out: '$repo = new NoteRepository(new PDO("sqlite::memory:"));\n$id = $repo->add("Buy milk");\necho json_encode($repo->find($id));', p: 'Using the same repository, what does this print?', a: '{"id":1,"text":"Buy milk"}', w: ['{"id":"1","text":"Buy milk"}', '["Buy milk"]', 'null'], y: 'Since PHP 8.1, SQLite gives integer columns back as ints.' },
        { out: '$repo = new NoteRepository(new PDO("sqlite::memory:"));\nvar_dump($repo->find(99));', p: 'Using the same repository, what does this print?', a: 'NULL', w: ['bool(false)', 'array(0) {\n}', 'An error'], y: 'fetch gives false, and ?: null turns it into null.' },
        { k: 'Listing', x: ['all gives every note, newest first.'], c: 'public function all(): array {\n    return $this->pdo->query("SELECT id, text FROM notes ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);\n}' },
        { q: 'Why is query fine in all, when other methods use prepare?', a: 'No outside input goes into that SQL', w: ['query is always safe', 'prepare is slower', 'SELECT cannot be injected'], y: 'Prepare whenever a value comes from outside.' },
        { tf: 'CREATE TABLE IF NOT EXISTS fails when the table is already there.', a: false, y: 'It quietly does nothing when the table exists.' },
        { match: [['CREATE TABLE IF NOT EXISTS', 'make the table on first run'], ['?: null', 'turn false into null'], ['lastInsertId', 'the new note\'s id'], ['ORDER BY id DESC', 'newest first']] },
        { fill: 'return $stmt->fetch(PDO::FETCH_ASSOC) ___ null;', p: 'Give null instead of false when there is no row', a: '?:', w: ['??', '||', '?->'], y: '?: replaces any falsy value; ?? only replaces null.' },
        { build: '$repo = new NoteRepository(new PDO("sqlite::memory:"));', p: 'Make a NoteRepository using a new in-memory SQLite database' }
      ] },
      { t: 'Validation and errors', s: [
        { k: 'Checking a new note', x: ['Never trust the body. A validate function gives back a list of problems; an empty list means the data is fine.'], c: 'function validateNote(mixed $data): array {\n    if (!is_array($data) || !is_string($data["text"] ?? null)) {\n        return ["text" => "Text is required"];\n    }\n    $text = trim($data["text"]);\n    if ($text === "") return ["text" => "Text cannot be empty"];\n    if (mb_strlen($text) > 200) return ["text" => "Text is too long"];\n    return [];\n}' },
        { out: 'echo json_encode(validateNote(["text" => "   "]));', p: 'Using validateNote from the card, what does this print?', a: '{"text":"Text cannot be empty"}', w: ['[]', '{"text":"Text is required"}', '{"text":"   "}'], y: 'trim leaves an empty string.' },
        { out: 'echo json_encode(validateNote(["text" => 42]));', p: 'Using validateNote, what does this print?', a: '{"text":"Text is required"}', w: ['[]', '{"text":"Text cannot be empty"}', '{"text":42}'], y: '42 is not a string.' },
        { out: 'echo json_encode(validateNote(["text" => "Buy milk"]));', p: 'Using validateNote, what does this print?', a: '[]', w: ['{}', 'null', '{"text":"Buy milk"}'], y: 'No problems, so an empty array, written as [].' },
        { k: 'The right status', x: ['Broken JSON is the client\'s mistake: 400. Valid JSON with bad data: 422. A crash in our code: 500, with details only in the log, never in the response.'], c: 'try {\n    $data = json_decode($raw, true, flags: JSON_THROW_ON_ERROR);\n} catch (JsonException) {\n    return [400, ["error" => "Body must be valid JSON"]];\n}\nif ($errors = validateNote($data)) {\n    return [422, ["errors" => $errors]];\n}\nreturn [201, $repo->find($repo->add(trim($data["text"])))];' },
        { q: 'The body is {"text":""}. Which status comes back?', a: '422', w: ['400', '201', '500'], y: 'The JSON is valid, but the data fails validation.' },
        { q: 'The body is {text:hi}. Which status comes back?', a: '400', w: ['422', '201', '404'], y: 'Names must be in double quotes, so the JSON is broken.' },
        { tf: 'A 500 response should include the exception message and stack trace.', a: false, y: 'That leaks internals. Log the details and send a plain message.' },
        { match: [['400', 'broken JSON'], ['422', 'data failed checks'], ['201', 'note created'], ['500', 'our code failed']] },
        { fill: '} catch (Throwable $e) {\n    ___($e->getMessage());\n    return [500, ["error" => "Something went wrong"]];\n}', p: 'Write the real reason to the log', a: 'error_log', w: ['echo', 'print_r', 'var_dump'], y: 'error_log keeps details out of the response.' },
        { build: 'return [422, ["errors" => $errors]];', p: 'Return status 422 with the $errors list under "errors"' }
      ] },
      { t: 'Wiring it together', s: [
        { k: 'public/index.php', x: ['index.php connects everything: build the pieces, add routes, dispatch the real request, and send the answer.'], c: '$repo = new NoteRepository(new PDO("sqlite:" . __DIR__ . "/../notes.db"));\n$router = new Router();\n$router->add("GET", "/notes", fn() => [200, $repo->all()]);\n$router->add("POST", "/notes", fn() => createNote($repo, file_get_contents("php://input")));\n$path = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);\n[$status, $body] = $router->dispatch($_SERVER["REQUEST_METHOD"], $path);\nhttp_response_code($status);\nheader("Content-Type: application/json");\necho json_encode($body);' },
        { out: 'echo parse_url("/notes?page=2", PHP_URL_PATH);', a: '/notes', w: ['/notes?page=2', 'page=2', 'notes'], y: 'PHP_URL_PATH keeps only the path, without the query string.' },
        { q: 'Why use parse_url on REQUEST_URI?', a: 'REQUEST_URI includes the query string, which would stop routes matching', w: ['To check the host', 'REQUEST_URI is empty', 'To decode JSON'], y: '/notes?page=2 must still find the /notes route.' },
        { k: 'Running it', x: ['PHP\'s built-in server is enough to try it. Then call it with curl from another terminal.'], c: 'php -S localhost:8000 public/index.php\n\ncurl -X POST localhost:8000/notes -d \'{"text":"Buy milk"}\'\n# {"id":1,"text":"Buy milk"}\ncurl localhost:8000/notes\n# [{"id":1,"text":"Buy milk"}]' },
        { q: 'Is php -S suitable for a live site?', a: 'No, it is for development; use PHP-FPM behind a web server', w: ['Yes, it is the fastest', 'Yes, with OPcache', 'Only on Linux'], y: 'The built-in server handles one request at a time.' },
        { k: 'Wrap it in a safety net', x: ['Put the dispatch in try and catch Throwable, so any crash becomes a clean 500 JSON response with the details logged.'] },
        { q: 'GET /notes/abc arrives. With our routes, what status comes back?', a: '404', w: ['400', '422', '500'], y: 'The id pattern needs digits, so no route matches.' },
        { tf: 'The handlers in index.php can use $repo because arrow functions capture outside variables.', a: true, y: 'fn captures $repo by value automatically.' },
        { match: [['parse_url', 'split the path from the query'], ['$_SERVER["REQUEST_METHOD"]', 'GET or POST'], ['php://input', 'the raw body'], ['php -S', 'the built-in development server']] },
        { fill: '$path = parse_url($_SERVER["REQUEST_URI"], ___);', p: 'Keep only the path', a: 'PHP_URL_PATH', w: ['PHP_URL_QUERY', 'PATH_INFO', 'URL_PATH'], y: 'PHP_URL_PATH asks for the path part.' },
        { build: 'echo json_encode($body);', p: 'Send $body as JSON' }
      ] },
      { t: 'What next', s: [
        { k: 'You have come a long way', x: ['You have built a command-line tool and a JSON API with plain PHP, tests, a database and safe handling of input. That is the core of real PHP work.', 'Here is where to go from here.'] },
        { k: 'A framework', x: ['Laravel and Symfony give you routing, a container, database tools, validation and security already built and tested. Now that you know what they do inside, pick one and build your API again with it.'] },
        { q: 'Why rebuild the notes API in a framework?', a: 'To see how a framework solves the same problems you solved by hand', w: ['Plain PHP stops working', 'Frameworks are required for JSON', 'To avoid writing tests'], y: 'Comparing the two teaches both.' },
        { tf: 'Knowing plain PHP well makes frameworks easier to learn.', a: true, y: 'Frameworks are made of the same classes, closures and interfaces you have learned.' },
        { k: 'Deeper skills', x: ['Go further with testing, including tests that hit a real database. Learn deployment: Docker, PHP-FPM, Nginx and CI. Read the OWASP Top Ten for security.'] },
        { k: 'Keep learning in public', x: ['The PHP manual at php.net is excellent and its examples are worth reading. Read the code of packages you use. Fix a small bug in an open source project.'] },
        { q: 'Where is the official reference for every PHP function?', a: 'The PHP manual at php.net', w: ['composer.json', 'The vendor folder', 'php.ini'], y: 'Each page lists parameters, return values and examples.' },
        { q: 'You want API tests that use a real database. What is a good approach?', a: 'Give each test a fresh SQLite database in memory', w: ['Run tests against the live database', 'Skip database tests', 'Share one database file between all tests'], y: 'Fresh data each time keeps tests fast and independent.' },
        { match: [['Laravel', 'a popular full framework'], ['Symfony', 'a framework of reusable parts'], ['OWASP Top Ten', 'common security risks'], ['php.net', 'the PHP manual']] },
        { q: 'Which next project would stretch you most?', a: 'Add logins to the notes API with password_hash and sessions', w: ['Retype the expense tracker exactly', 'Read the same lesson again', 'Add more comments to the expense tracker'], y: 'It brings together security, databases and HTTP.' },
        { out: 'echo str_repeat("*", 3) . " Well done, Kodo " . str_repeat("*", 3);', a: '*** Well done, Kodo ***', w: ['* Well done, Kodo *', '***Well done, Kodo***', '3 Well done, Kodo 3'], y: 'str_repeat makes three stars on each side.' },
        { build: 'echo "Keep building";', p: 'Print Keep building' }
      ] }
    ] }
  ]
});

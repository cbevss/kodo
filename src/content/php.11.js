'use strict';
K.section('php', {
  t: 'The outside world', d: 'JSON, HTTP, databases with PDO, dates and times, and keeping input and secrets safe.',
  units: [
    { t: 'JSON', d: 'Turn PHP values into JSON text and back again.', lessons: [
      { t: 'json_encode', s: [
        { k: 'Text other programs understand', x: ['JSON is a text format for data that almost every language and web service reads. json_encode turns a PHP value into JSON text.', 'A keyed array becomes a JSON object in curly brackets. A list becomes a JSON array in square brackets.'], c: 'echo json_encode(["name" => "Ada", "age" => 36]);\necho "\\n";\necho json_encode([1, 2, 3]);', o: '{"name":"Ada","age":36}\n[1,2,3]' },
        { out: 'echo json_encode(["pet" => "cat", "legs" => 4]);', a: '{"pet":"cat","legs":4}', w: ['["cat",4]', '{pet:cat,legs:4}', '{"pet":"cat","legs":"4"}'], y: 'Keys become quoted names, and the int stays a number.' },
        { out: 'echo json_encode(["tea", "jam"]);', a: '["tea","jam"]', w: ['{"0":"tea","1":"jam"}', '[tea,jam]', 'tea,jam'], y: 'A list becomes a JSON array.' },
        { out: 'echo json_encode([true, null, 1.5]);', a: '[true,null,1.5]', w: ['[1,,1.5]', '["true","null","1.5"]', '[1,null,1.5]'], y: 'JSON has its own true, false and null.' },
        { k: 'The list trap', x: ['Only an array with keys 0, 1, 2 in order becomes a JSON array. Gaps in the keys turn it into an object. array_filter leaves gaps, so call array_values first.'], c: '$evens = array_filter([1, 2, 3, 4], fn($n) => $n % 2 === 0);\necho json_encode($evens) . " " . json_encode(array_values($evens));', o: '{"1":2,"3":4} [2,4]' },
        { out: 'echo json_encode([1 => "a", 2 => "b"]);', a: '{"1":"a","2":"b"}', w: ['["a","b"]', '[null,"a","b"]', '{"a","b"}'], y: 'The keys do not start at 0, so PHP writes an object.' },
        { k: 'Flags', x: ['A second value changes the output. JSON_PRETTY_PRINT adds new lines and four-space indents. JSON_UNESCAPED_SLASHES stops / being written as \\/. Combine flags with |.'], c: 'echo json_encode(["url" => "a/b"]);\necho "\\n";\necho json_encode(["url" => "a/b"], JSON_UNESCAPED_SLASHES);', o: '{"url":"a\\/b"}\n{"url":"a/b"}' },
        { out: 'echo json_encode(["name" => "Ada", "age" => 36], JSON_PRETTY_PRINT);', a: '{\n    "name": "Ada",\n    "age": 36\n}', w: ['{"name":"Ada","age":36}', '{\n"name":"Ada",\n"age":36\n}', '[\n    "Ada",\n    36\n]'], y: 'Pretty print puts each pair on its own line, indented by four spaces.' },
        { tf: 'json_encode([]) gives [].', a: true, y: 'An empty array is written as an empty JSON array.' },
        { match: [['json_encode', 'PHP value to JSON text'], ['JSON_PRETTY_PRINT', 'new lines and indents'], ['JSON_UNESCAPED_SLASHES', 'leave / as it is'], ['array_values', 'renumber keys from 0']] },
        { fill: 'echo json_encode($data, JSON_PRETTY_PRINT ___ JSON_UNESCAPED_SLASHES);', p: 'Use both flags together', a: '|', w: ['&', ',', '+='], y: 'Flags are combined with the | operator.' },
        { build: 'echo json_encode($user, JSON_PRETTY_PRINT);', p: 'Print $user as pretty-printed JSON' }
      ] },
      { t: 'json_decode', s: [
        { k: 'From text to arrays', x: ['json_decode reads JSON text. With true as the second value, objects become keyed arrays, which is what most code wants.'], c: '$json = \'{"name":"Ada","tags":["x","y"]}\';\n$data = json_decode($json, true);\necho $data["name"] . " " . $data["tags"][1];', o: 'Ada y' },
        { out: '$data = json_decode(\'{"pets":["cat","dog"],"count":2}\', true);\necho $data["pets"][0] . $data["count"];', a: 'cat2', w: ['dog2', 'cat', '["cat","dog"]2'], y: 'pets is a list whose first item is cat, and count is 2.' },
        { k: 'Or objects', x: ['Without true, JSON objects become objects of the class stdClass, read with ->.'], c: '$o = json_decode(\'{"city":"Leeds"}\');\necho $o->city;', o: 'Leeds' },
        { out: '$o = json_decode(\'{"user":{"name":"Mia"}}\');\necho $o->user->name;', a: 'Mia', w: ['user', 'An error', '{"name":"Mia"}'], y: 'Nested objects are read with one -> per level.' },
        { k: 'Bad JSON', x: ['By default, json_decode gives null for broken JSON, and json_last_error_msg() says why. But null is also valid JSON, so the null alone is unclear.'], c: 'var_dump(json_decode("{bad"));\necho json_last_error_msg();', o: 'NULL\nSyntax error' },
        { k: 'Throw instead', x: ['The flag JSON_THROW_ON_ERROR makes json_decode throw a JsonException instead. Flags are the fourth parameter, so pass it by name or after the depth 512.', 'Use it every time; bad input should never slip through as null.'], c: 'try {\n    json_decode("{bad", true, flags: JSON_THROW_ON_ERROR);\n} catch (JsonException $e) {\n    echo "Bad JSON: " . $e->getMessage();\n}', o: 'Bad JSON: Syntax error' },
        { out: 'try {\n    $d = json_decode(\'{"a":1}\', true, flags: JSON_THROW_ON_ERROR);\n    echo $d["a"];\n} catch (JsonException $e) {\n    echo "Bad";\n}', a: '1', w: ['Bad', 'a', '{"a":1}'], y: 'The JSON is valid, so nothing is thrown.' },
        { tf: 'Without flags, json_decode throws an exception for broken JSON.', a: false, y: 'It gives null unless you pass JSON_THROW_ON_ERROR.' },
        { q: 'Why is null alone a poor sign of bad JSON?', a: 'The text "null" is valid JSON that also decodes to null', w: ['null is never returned', 'null means the file is missing', 'null is an exception'], y: 'You cannot tell a broken input from a real null.' },
        { match: [['json_decode($j, true)', 'keyed arrays'], ['json_decode($j)', 'stdClass objects'], ['JSON_THROW_ON_ERROR', 'throw on broken JSON'], ['JsonException', 'the class that is thrown']] },
        { fill: '$data = json_decode($body, true, flags: ___);', p: 'Make bad JSON throw an exception', a: 'JSON_THROW_ON_ERROR', w: ['JSON_PRETTY_PRINT', 'JSON_ERROR', 'true'], y: 'This flag turns failures into JsonException.' },
        { build: '$data = json_decode($json, true);', p: 'Decode $json into keyed arrays in $data' }
      ] },
      { t: 'Your objects as JSON', s: [
        { k: 'Public properties only', x: ['json_encode on an object writes its public properties. Private and protected ones are left out.'], c: 'class User {\n    public string $name = "Ada";\n    private string $password = "x";\n}\necho json_encode(new User());', o: '{"name":"Ada"}' },
        { out: 'class Pet {\n    public string $name = "Rex";\n    public int $age = 3;\n    protected string $chip = "991";\n}\necho json_encode(new Pet());', a: '{"name":"Rex","age":3}', w: ['{"name":"Rex","age":3,"chip":"991"}', '{}', '["Rex",3]'], y: 'chip is protected, so it is left out.' },
        { k: 'JsonSerializable', x: ['To choose exactly what is written, implement JsonSerializable. json_encode calls jsonSerialize and encodes whatever it gives back.'], c: 'final class Money implements JsonSerializable {\n    public function __construct(private int $pence) {}\n    public function jsonSerialize(): mixed {\n        return ["pence" => $this->pence, "display" => sprintf("%.2f", $this->pence / 100)];\n    }\n}\necho json_encode(new Money(250));', o: '{"pence":250,"display":"2.50"}' },
        { out: 'echo json_encode(["price" => new Money(1999)]);', p: 'Using Money from the card, what does this print?', a: '{"price":{"pence":1999,"display":"19.99"}}', w: ['{"price":1999}', '{"price":{}}', '{"price":"19.99"}'], y: 'Objects inside arrays are encoded through their own jsonSerialize.' },
        { q: 'Why might a User class implement JsonSerializable?', a: 'To decide exactly which fields go out, and in what shape', w: ['To make json_encode faster', 'json_encode refuses other objects', 'To hide every field'], y: 'It keeps the JSON shape stable even when properties change.' },
        { k: 'Enums', x: ['A backed enum is written as its value. A pure enum, with no values, cannot be encoded: json_encode fails.'], c: 'enum Status: string {\n    case Paid = "paid";\n    case Open = "open";\n}\necho json_encode(["status" => Status::Paid]);', o: '{"status":"paid"}' },
        { out: 'echo json_encode([Status::Open, Status::Paid]);', p: 'Using Status from the card, what does this print?', a: '["open","paid"]', w: ['["Open","Paid"]', '{"Open":"open","Paid":"paid"}', '[{},{}]'], y: 'Each backed enum case is written as its value.' },
        { tf: 'json_encode writes private properties when there is no jsonSerialize.', a: false, y: 'Only public properties are written.' },
        { match: [['public property', 'written by json_encode'], ['private property', 'left out'], ['jsonSerialize()', 'chooses what is written'], ['backed enum', 'written as its value']] },
        { fill: 'final class Point implements ___ {\n    public function jsonSerialize(): mixed { return [$this->x, $this->y]; }\n}', a: 'JsonSerializable', w: ['Serializable', 'Json', 'Stringable'], y: 'JsonSerializable is the interface json_encode looks for.' },
        { build: 'public function jsonSerialize(): mixed {', p: 'Start the method json_encode calls on a JsonSerializable object' }
      ] },
      { t: 'JSON files as storage', s: [
        { k: 'Saving and loading', x: ['For small tools, a JSON file is a simple store. Encode and write to save; read and decode to load. Treat a missing file as empty.'], c: 'function load(string $path): array {\n    if (!file_exists($path)) return [];\n    return json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);\n}\nfunction save(string $path, array $data): void {\n    file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR));\n}' },
        { out: 'save("notes.json", ["a" => 1, "b" => 2]);\n$back = load("notes.json");\necho $back["b"];', p: 'Using load and save from the card, what does this print?', a: '2', w: ['1', 'b', '{"b":2}'], y: 'The data goes out as JSON and comes back as the same array.' },
        { out: 'echo count(load("missing.json"));', p: 'Using load from the card, when missing.json does not exist, what does this print?', a: '0', w: ['An error', 'null', '1'], y: 'A missing file gives an empty array.' },
        { k: 'Write safely', x: ['If the program stops halfway through a write, the file can be left broken. Writing to a temporary file and then renaming it over the old one is safe: rename swaps the file in one step.'], c: 'function save(string $path, array $data): void {\n    $tmp = $path . ".tmp";\n    file_put_contents($tmp, json_encode($data, JSON_THROW_ON_ERROR), LOCK_EX);\n    rename($tmp, $path);\n}' },
        { q: 'Why write to notes.json.tmp and then rename?', a: 'The real file is either the old version or the new one, never half written', w: ['rename is faster than writing', 'JSON files must end in .tmp', 'To keep a backup for ever'], y: 'A crash mid-write only spoils the temporary file.' },
        { k: 'Knowing the limits', x: ['A JSON file is read and written whole, and two requests writing at once can lose an update. When data grows or many people write, move to a database such as SQLite.'] },
        { tf: 'A JSON file is a good store for a busy site with many people writing at once.', a: false, y: 'Whole-file writes race with each other. A database handles that.' },
        { q: 'Which is a good fit for a JSON file?', a: 'The settings of a small command-line tool', w: ['Orders on a busy shop', 'Chat messages from thousands of users', 'Bank balances'], y: 'Small data with one writer suits a file.' },
        { match: [['file_exists', 'is there a file yet?'], ['json_encode then file_put_contents', 'save'], ['file_get_contents then json_decode', 'load'], ['rename', 'swap in the new file at once']] },
        { fill: '$data = json_decode(___($path), true);', p: 'Read the whole file at $path and decode it', a: 'file_get_contents', w: ['file_put_contents', 'fopen', 'file_exists'], y: 'file_get_contents gives the text of the file.' },
        { build: 'rename($tmp, $path);', p: 'Move the temporary file $tmp over $path in one step' }
      ] }
    ] },
    { t: 'HTTP', d: 'How the web talks, PHP as a server, and PHP calling other services.', lessons: [
      { t: 'Requests and responses', s: [
        { k: 'A request', x: ['A browser or program sends an HTTP request: a method, a path, headers, and sometimes a body. GET asks for something; POST sends new data.'], c: 'POST /notes HTTP/1.1\nHost: api.example.com\nContent-Type: application/json\n\n{"text":"Buy milk"}' },
        { q: 'In that request, what is the method?', a: 'POST', w: ['/notes', 'HTTP/1.1', 'application/json'], y: 'The method comes first on the first line.' },
        { q: 'What does the Content-Type header say?', a: 'The body is JSON', w: ['The path is /notes', 'The reply must be HTML', 'The request is secret'], y: 'Content-Type describes the body being sent.' },
        { k: 'Methods', x: ['GET reads, POST creates, PUT replaces, PATCH changes part, and DELETE removes. GET must never change data, because browsers and caches repeat it freely.'] },
        { match: [['GET', 'read'], ['POST', 'create'], ['PUT', 'replace'], ['PATCH', 'change part'], ['DELETE', 'remove']] },
        { k: 'A response', x: ['The server answers with a status code, headers and a body. 2xx means success, 3xx a redirect, 4xx a mistake by the client, 5xx a fault on the server.'], c: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{"id":7,"text":"Buy milk"}' },
        { q: 'A request asks for a note that does not exist. Which status fits?', a: '404 Not Found', w: ['200 OK', '500 Internal Server Error', '201 Created'], y: '404 means the thing asked for is not there.' },
        { q: 'The server code crashes with an exception. Which status fits?', a: '500 Internal Server Error', w: ['404 Not Found', '400 Bad Request', '200 OK'], y: '5xx codes are faults on the server.' },
        { match: [['200', 'OK'], ['201', 'created'], ['401', 'not logged in'], ['403', 'logged in but not allowed'], ['422', 'data failed validation']] },
        { tf: 'A GET request is a fine way to delete a note.', a: false, y: 'GET must be safe to repeat. Use DELETE or POST.' },
        { q: 'Which status suits a POST that sent "age": "abc" where a number was required?', a: '422 Unprocessable Content', w: ['201 Created', '500 Internal Server Error', '301 Moved Permanently'], y: 'The request was understood, but the data is not valid.' }
      ] },
      { t: 'PHP on the server', s: [
        { k: 'Reading the request', x: ['PHP fills superglobals before your code runs. $_GET holds the query string, $_POST form fields, and $_SERVER details such as the method and path. Values always arrive as strings.'], c: '// GET /search?q=tea&page=2\n$q = $_GET["q"] ?? "";\n$page = (int) ($_GET["page"] ?? 1);\n$method = $_SERVER["REQUEST_METHOD"]; // "GET"' },
        { out: '$_GET = ["page" => "2"];\necho (int) ($_GET["page"] ?? 1) + 1;', p: 'This sets $_GET by hand to act out ?page=2. What does it print?', a: '3', w: ['21', '2', '1'], y: 'The string "2" is cast to 2, then 1 is added.' },
        { out: '$_GET = [];\necho (int) ($_GET["page"] ?? 1);', p: 'This acts out a request with no query string. What does it print?', a: '1', w: ['0', 'An error', 'null'], y: '?? supplies the default 1.' },
        { k: 'Sending the response', x: ['http_response_code sets the status. header sends a header. Then echo the body. Headers must be sent before any output.'], c: 'http_response_code(404);\nheader("Content-Type: application/json");\necho json_encode(["error" => "Not found"]);' },
        { q: 'What happens if you echo text and then call header()?', a: 'PHP warns that headers were already sent, and the header is lost', w: ['The header is added at the top anyway', 'The text is deleted', 'Nothing at all'], y: 'Once output starts, the headers have gone.' },
        { k: 'JSON bodies', x: ['$_POST only understands form data. A JSON body is read raw from php://input and decoded.'], c: '$body = file_get_contents("php://input");\n$data = json_decode($body, true, flags: JSON_THROW_ON_ERROR);\n$text = $data["text"] ?? "";' },
        { q: 'A client POSTs {"text":"hi"} with Content-Type application/json. Where is it?', a: 'In php://input, not in $_POST', w: ['In $_POST["text"]', 'In $_GET', 'In $_SERVER["text"]'], y: '$_POST is only filled for form data.' },
        { tf: 'Values in $_GET always arrive as strings.', a: true, y: 'They come from the URL text, so cast or validate them.' },
        { match: [['$_GET', 'query string values'], ['$_POST', 'form fields'], ['$_SERVER["REQUEST_METHOD"]', 'GET, POST and so on'], ['php://input', 'the raw request body'], ['http_response_code', 'set the status']] },
        { bug: ['echo "Loading...";', 'header("Content-Type: application/json");', 'echo json_encode(["ok" => true]);'], a: 0, y: 'Output before header() means the header cannot be sent.' },
        { fill: '___(201);\necho json_encode(["id" => 7]);', p: 'Set the status to 201 Created', a: 'http_response_code', w: ['header', 'status', 'response'], y: 'http_response_code sets the status code.' },
        { build: 'header("Content-Type: application/json");', p: 'Send the header that says the body is JSON' }
      ] },
      { t: 'Calling web services', s: [
        { k: 'The quick way', x: ['file_get_contents can fetch a URL. For anything beyond a simple GET, give it a stream context with the method, headers, body and a timeout.'], c: '$context = stream_context_create(["http" => [\n    "method" => "POST",\n    "header" => "Content-Type: application/json",\n    "content" => json_encode(["text" => "hi"]),\n    "timeout" => 5,\n]]);\n$reply = file_get_contents("https://api.example.com/notes", false, $context);' },
        { q: 'Why set a timeout?', a: 'So a slow service cannot hang your page for ever', w: ['To make the request faster', 'Services require it', 'To retry automatically'], y: 'Without a timeout, your request waits as long as the other side does.' },
        { k: 'cURL', x: ['cURL gives full control. CURLOPT_RETURNTRANSFER makes curl_exec give the body back instead of printing it. curl_getinfo gives the status code. Since PHP 8, curl_close is no longer needed.'], c: '$ch = curl_init("https://api.example.com/notes/7");\ncurl_setopt($ch, CURLOPT_RETURNTRANSFER, true);\ncurl_setopt($ch, CURLOPT_TIMEOUT, 5);\n$body = curl_exec($ch);\n$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);' },
        { q: 'Without CURLOPT_RETURNTRANSFER, what does curl_exec do with the body?', a: 'Prints it straight out', w: ['Throws it away', 'Saves it to a file', 'Gives it back as an array'], y: 'RETURNTRANSFER asks for it as a string instead.' },
        { q: 'curl_exec gives false. What does that mean?', a: 'The transfer itself failed, for example a timeout or a bad host', w: ['The server sent 404', 'The body was empty', 'The JSON was invalid'], y: 'A 404 is still a completed transfer; false means no response at all.' },
        { k: 'Check the status', x: ['A response with status 404 or 500 is still a response. Always check the status code before trusting the body.'], c: 'if ($body === false) {\n    throw new RuntimeException(curl_error($ch));\n}\nif ($status !== 200) {\n    throw new RuntimeException("Service answered $status");\n}' },
        { tf: 'On PHP 8 you must call curl_close or the handle leaks.', a: false, y: 'Since PHP 8 the handle is an object, freed when nothing uses it.' },
        { tf: 'If curl_exec gives a string, the request succeeded.', a: false, y: 'It could be an error page. Check the status code.' },
        { match: [['curl_init', 'start a handle for a URL'], ['curl_setopt', 'set an option'], ['curl_exec', 'send the request'], ['curl_getinfo', 'details such as the status'], ['stream_context_create', 'options for file_get_contents']] },
        { fill: 'curl_setopt($ch, ___, true);', p: 'Make curl_exec give back the body as a string', a: 'CURLOPT_RETURNTRANSFER', w: ['CURLOPT_TIMEOUT', 'CURLOPT_POST', 'CURLINFO_HTTP_CODE'], y: 'RETURNTRANSFER returns the body.' },
        { build: 'curl_setopt($ch, CURLOPT_TIMEOUT, 5);', p: 'Give the cURL handle $ch a 5 second timeout' }
      ] },
      { t: 'Guzzle', s: [
        { k: 'A friendly client', x: ['Guzzle wraps HTTP in clear objects. Install it with composer require guzzlehttp/guzzle. A Client holds shared settings such as the base URL and timeout.'], c: 'use GuzzleHttp\\Client;\n\n$client = new Client(["base_uri" => "https://api.example.com/", "timeout" => 5]);\n$res = $client->get("notes/7");\necho $res->getStatusCode();\n$note = json_decode((string) $res->getBody(), true);' },
        { q: 'Why cast $res->getBody() to string?', a: 'The body is a stream object; the cast reads it as text', w: ['It is an int', 'To make it JSON', 'Guzzle needs it'], y: 'getBody gives a stream, which turns into its text when cast.' },
        { k: 'Options per request', x: ['The second value of a request holds options. json sends a JSON body with the right header. query adds a query string. headers adds headers.'], c: '$client->post("notes", ["json" => ["text" => "Buy milk"]]);\n$client->get("notes", ["query" => ["page" => 2]]);\n$client->get("me", ["headers" => ["Authorization" => "Bearer " . $token]]);' },
        { q: 'What URL does the second call request?', a: 'https://api.example.com/notes?page=2', w: ['https://api.example.com/notes/2', 'https://api.example.com/page/2', 'https://api.example.com/notes'], y: 'query becomes the query string.' },
        { fill: '$client->post("notes", ["___" => ["text" => "Hi"]]);', p: 'Send the array as a JSON body', a: 'json', w: ['body', 'query', 'form'], y: 'The json option encodes the body and sets Content-Type.' },
        { k: 'Errors and timeouts', x: ['By default Guzzle throws for 4xx and 5xx answers: ClientException and ServerException, both kinds of RequestException. A connection failure or timeout throws ConnectException.'], c: 'use GuzzleHttp\\Exception\\ClientException;\nuse GuzzleHttp\\Exception\\ConnectException;\ntry {\n    $res = $client->get("notes/999");\n} catch (ClientException $e) {\n    echo $e->getResponse()->getStatusCode(); // 404\n} catch (ConnectException $e) {\n    echo "Service unreachable";\n}' },
        { q: 'The service is down and the request times out. Which exception?', a: 'ConnectException', w: ['ClientException', 'ServerException', 'JsonException'], y: 'No response arrived at all.' },
        { q: 'The service answers 503. Which exception?', a: 'ServerException', w: ['ClientException', 'ConnectException', 'None'], y: '5xx answers throw ServerException.' },
        { tf: 'By default, Guzzle throws an exception when the answer is 404.', a: true, y: '4xx answers throw ClientException unless http_errors is set to false.' },
        { match: [['base_uri', 'the start of every URL'], ['timeout', 'give up after so many seconds'], ['ClientException', '4xx answer'], ['ServerException', '5xx answer'], ['ConnectException', 'no answer at all']] },
        { build: '$res = $client->get("notes/7");', p: 'Send a GET request for notes/7 and keep the response in $res' }
      ] }
    ] },
    { t: 'Databases with PDO', d: 'Connect, query safely, fetch rows and use transactions.', lessons: [
      { t: 'Connecting', s: [
        { k: 'PDO', x: ['PDO is PHP\'s built-in way to talk to databases such as MySQL, PostgreSQL and SQLite. You connect with a DSN: a string naming the driver and where the database is.', 'SQLite keeps a whole database in one file, or in memory, which is ideal for learning and tests.'], c: '$pdo = new PDO("sqlite::memory:");\n$pdo->exec("CREATE TABLE pets (name TEXT, age INTEGER)");\n$pdo->exec("INSERT INTO pets VALUES (\'Kodo\', 3), (\'Mia\', 5)");\necho $pdo->query("SELECT COUNT(*) FROM pets")->fetchColumn();', o: '2' },
        { q: 'In that code, which database does the DSN choose?', a: 'A SQLite database held in memory', w: ['A MySQL server', 'A file called memory', 'No database'], y: 'sqlite::memory: means SQLite, in memory.' },
        { out: '$pdo = new PDO("sqlite::memory:");\n$pdo->exec("CREATE TABLE t (n INTEGER)");\necho $pdo->exec("INSERT INTO t VALUES (1), (2), (3)");', a: '3', w: ['1', '0', 'true'], y: 'exec gives back the number of rows changed: 3 inserted.' },
        { k: 'A little SQL', x: ['INSERT INTO adds rows. SELECT reads columns, and WHERE keeps only the rows that match. ORDER BY sorts the rows, and DESC turns the order round. COUNT(*) counts the rows.'], c: 'INSERT INTO pets (name, age) VALUES (\'Leo\', 2);\nSELECT name FROM pets WHERE age > 4;\nSELECT name, age FROM pets ORDER BY age DESC;\nSELECT COUNT(*) FROM pets;' },
        { k: 'Other databases', x: ['For MySQL, the DSN names the host, database and character set, and the user and password follow. utf8mb4 is the right character set.'], c: '$pdo = new PDO(\n    "mysql:host=localhost;dbname=shop;charset=utf8mb4",\n    $user,\n    $password,\n    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC],\n);' },
        { q: 'What does PDO::ERRMODE_EXCEPTION do?', a: 'Makes a failed query throw a PDOException', w: ['Hides errors', 'Prints errors on the page', 'Retries failed queries'], y: 'It is the default since PHP 8, and worth setting anyway.' },
        { q: 'What does PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC change?', a: 'Rows come back as keyed arrays by default', w: ['Rows come back as JSON', 'Only one row is fetched', 'Columns are sorted'], y: 'FETCH_ASSOC keys each row by column name.' },
        { tf: 'The database password should be written straight into the PHP file.', a: false, y: 'Secrets belong in environment settings, covered later in this section.' },
        { match: [['DSN', 'driver and location of the database'], ['sqlite::memory:', 'a database in memory'], ['exec()', 'run a statement, get rows changed'], ['PDOException', 'thrown when a query fails']] },
        { fill: '$pdo = new PDO("___:" . __DIR__ . "/app.db");', p: 'Open the SQLite database file app.db', a: 'sqlite', w: ['mysql', 'file', 'pdo'], y: 'The DSN starts with the driver name.' },
        { build: '$pdo = new PDO("sqlite::memory:");', p: 'Connect to a new SQLite database in memory' }
      ] },
      { t: 'Prepared statements', s: [
        { k: 'Never glue input into SQL', x: ['Building SQL by joining in user input lets the input change the query itself. This is called SQL injection and is one of the most common attacks.'], c: '$email = $_GET["email"];\n$sql = "SELECT * FROM users WHERE email = \'$email\'";\n// email = \' OR \'1\'=\'1\nSELECT * FROM users WHERE email = \'\' OR \'1\'=\'1\'' },
        { q: 'What does that injected query return?', a: 'Every user, because \'1\'=\'1\' is always true', w: ['No users', 'An error only', 'The user with that odd email'], y: 'The input turned the WHERE into a condition that always passes.' },
        { k: 'Placeholders', x: ['A prepared statement sends the SQL and the values separately. The values fill ? placeholders and can never change the query.'], c: '$stmt = $pdo->prepare("SELECT name FROM pets WHERE age > ?");\n$stmt->execute([4]);\necho $stmt->fetchColumn();', o: 'Mia' },
        { out: '$stmt = $pdo->prepare("SELECT name FROM pets WHERE age < ?");\n$stmt->execute([4]);\necho $stmt->fetchColumn();', p: 'Using the pets table from the last lesson (Kodo 3, Mia 5), what does this print?', a: 'Kodo', w: ['Mia', '3', 'An error'], y: 'Only Kodo is younger than 4.' },
        { k: 'Named placeholders', x: [':name placeholders are clearer when there are several values. execute takes a keyed array.'], c: '$stmt = $pdo->prepare("INSERT INTO pets (name, age) VALUES (:name, :age)");\n$stmt->execute(["name" => "Leo", "age" => 2]);' },
        { q: 'A table or column name comes from the user. Can a placeholder hold it?', a: 'No; placeholders hold values only, so check the name against a fixed list', w: ['Yes, any part of SQL', 'Yes, with :: instead of :', 'Only in SQLite'], y: 'Names must come from a list you control.' },
        { tf: 'With placeholders, the input \' OR \'1\'=\'1 is treated as plain text.', a: true, y: 'The value is compared as a string and cannot change the query.' },
        { bug: ['$id = $_GET["id"];', '$stmt = $pdo->query("SELECT * FROM notes WHERE id = $id");', '$note = $stmt->fetch();'], a: 1, y: 'Input is glued into SQL. Use prepare with a ? placeholder and execute([$id]).' },
        { match: [['SQL injection', 'input changes the query'], ['prepare()', 'send the SQL with placeholders'], ['execute()', 'send the values'], ['?', 'a placeholder by position'], [':name', 'a placeholder by name']] },
        { fill: '$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ___");\n$stmt->execute(["email" => $email]);', a: ':email', w: ['?email', '$email', '"email"'], y: 'The named placeholder matches the key email.' },
        { build: '$stmt->execute(["name" => "Leo"]);', p: 'Run $stmt with the name Leo' }
      ] },
      { t: 'Fetching rows', s: [
        { k: 'One row or all', x: ['fetch() gives the next row, or false when there are none. fetchAll() gives every row as a list. With FETCH_ASSOC, each row is keyed by column name.'], c: '$stmt = $pdo->query("SELECT name, age FROM pets ORDER BY age");\n$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);\necho count($rows) . " " . $rows[0]["name"];', o: '2 Kodo' },
        { out: '$stmt = $pdo->query("SELECT name, age FROM pets ORDER BY age DESC");\n$row = $stmt->fetch(PDO::FETCH_ASSOC);\necho $row["name"];', p: 'With the pets Kodo, 3 and Mia, 5, what does this print?', a: 'Mia', w: ['Kodo', '5', 'Array'], y: 'Oldest first, so Mia is the first row.' },
        { out: '$stmt = $pdo->prepare("SELECT name FROM pets WHERE age > ?");\n$stmt->execute([10]);\nvar_dump($stmt->fetch());', p: 'With the same pets, what does this print?', a: 'bool(false)', w: ['NULL', 'array(0) {\n}', 'An error'], y: 'No pet is over 10, so fetch gives false.' },
        { k: 'Handy shapes', x: ['fetchColumn() gives the first column of the next row. fetchAll(PDO::FETCH_COLUMN) gives the first column of every row as a list.'], c: '$names = $pdo->query("SELECT name FROM pets ORDER BY name")->fetchAll(PDO::FETCH_COLUMN);\necho implode(", ", $names);', o: 'Kodo, Mia' },
        { k: 'New ids and changed rows', x: ['After an INSERT, lastInsertId() gives the new row\'s id, as a string. After an UPDATE or DELETE, rowCount() on the statement says how many rows changed.'], c: '$pdo->exec("CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT)");\n$stmt = $pdo->prepare("INSERT INTO notes (text) VALUES (?)");\n$stmt->execute(["Buy milk"]);\nvar_dump($pdo->lastInsertId());', o: 'string(1) "1"' },
        { out: '$stmt->execute(["Feed cat"]);\necho $pdo->lastInsertId();', p: 'Straight after the card code, what does this print?', a: '2', w: ['1', 'Feed cat', '0'], y: 'The second note gets id 2.' },
        { q: 'An UPDATE ... WHERE id = 99 matches nothing. What is rowCount()?', a: '0', w: ['1', 'false', '99'], y: 'No rows changed.' },
        { tf: 'lastInsertId() gives back an int.', a: false, y: 'It gives a string, so cast it with (int) if you need a number.' },
        { match: [['fetch()', 'the next row, or false'], ['fetchAll()', 'every row'], ['fetchColumn()', 'first column of the next row'], ['lastInsertId()', 'id of the new row'], ['rowCount()', 'rows changed']] },
        { fill: '$rows = $stmt->fetchAll(PDO::___);', p: 'Fetch every row keyed by column name', a: 'FETCH_ASSOC', w: ['FETCH_ALL', 'FETCH_KEYS', 'ASSOC'], y: 'FETCH_ASSOC keys rows by column name.' },
        { build: '$id = (int) $pdo->lastInsertId();', p: 'Store the new row\'s id as an int in $id' }
      ] },
      { t: 'Transactions', s: [
        { k: 'All or nothing', x: ['A transaction groups statements so that either all of them happen or none do. beginTransaction starts it, commit makes it permanent, and rollBack undoes everything since the start.'], c: '$pdo->beginTransaction();\n$pdo->exec("UPDATE accounts SET balance = balance - 50 WHERE id = 1");\n$pdo->exec("UPDATE accounts SET balance = balance + 50 WHERE id = 2");\n$pdo->commit();' },
        { q: 'Why put a money transfer in a transaction?', a: 'So money cannot leave one account without reaching the other', w: ['To make it faster', 'Transfers need two connections', 'To hide it from logs'], y: 'If the second update fails, the first is undone.' },
        { out: '$pdo = new PDO("sqlite::memory:");\n$pdo->exec("CREATE TABLE t (n INTEGER)");\n$pdo->beginTransaction();\n$pdo->exec("INSERT INTO t VALUES (1)");\n$pdo->rollBack();\necho $pdo->query("SELECT COUNT(*) FROM t")->fetchColumn();', a: '0', w: ['1', 'An error', 'false'], y: 'rollBack undid the insert.' },
        { out: '$pdo = new PDO("sqlite::memory:");\n$pdo->exec("CREATE TABLE t (n INTEGER)");\n$pdo->beginTransaction();\n$pdo->exec("INSERT INTO t VALUES (1), (2)");\n$pdo->commit();\necho $pdo->query("SELECT COUNT(*) FROM t")->fetchColumn();', a: '2', w: ['0', '1', '3'], y: 'commit kept both rows.' },
        { k: 'The usual shape', x: ['Wrap the work in try. On any problem, roll back and throw again, so the caller still learns what went wrong.'], c: '$pdo->beginTransaction();\ntry {\n    $orders->create($order);\n    $stock->reduce($order);\n    $pdo->commit();\n} catch (Throwable $e) {\n    $pdo->rollBack();\n    throw $e;\n}' },
        { q: 'Why throw $e again after rollBack?', a: 'So the caller still knows the work failed', w: ['rollBack needs it', 'To retry automatically', 'To print it twice'], y: 'Swallowing it would hide the failure.' },
        { tf: 'After rollBack, the changes made inside the transaction are kept.', a: false, y: 'rollBack undoes them all.' },
        { match: [['beginTransaction()', 'start grouping'], ['commit()', 'keep every change'], ['rollBack()', 'undo every change'], ['inTransaction()', 'is a transaction open?']] },
        { bug: ['$pdo->beginTransaction();', 'try {', '    $orders->create($order);', '    $pdo->commit();', '} catch (Throwable $e) {', '    $pdo->commit();', '}'], a: 5, y: 'On failure the transaction must be rolled back, not committed.' },
        { fill: '} catch (Throwable $e) {\n    $pdo->___();\n    throw $e;\n}', a: 'rollBack', w: ['commit', 'rollback_all', 'close'], y: 'rollBack undoes the partial work.' },
        { build: '$pdo->beginTransaction();', p: 'Start a transaction on $pdo' }
      ] }
    ] },
    { t: 'Dates and time', d: 'Make, format, change, compare and convert dates safely.', lessons: [
      { t: 'DateTimeImmutable', s: [
        { k: 'A date object', x: ['DateTimeImmutable holds a moment in time. Give it a date string, and format it with letters that stand for parts of the date.', 'Y is the four-digit year, m the month and d the day, both with leading zeros. H and i are the hour and minute.'], c: '$d = new DateTimeImmutable("2025-03-07 14:05");\necho $d->format("d/m/Y H:i");', o: '07/03/2025 14:05' },
        { out: '$d = new DateTimeImmutable("2025-03-07 14:05");\necho $d->format("Y-m-d");', a: '2025-03-07', w: ['07-03-2025', '2025-3-7', '2025-07-03'], y: 'Year, month and day with leading zeros.' },
        { out: '$d = new DateTimeImmutable("2025-12-25 09:30");\necho $d->format("H:i d/m");', a: '09:30 25/12', w: ['9:30 25/12', '09:30 12/25', '25/12 09:30'], y: 'H gives the hour with a leading zero.' },
        { k: 'Words and short forms', x: ['j is the day without a leading zero and F the full month name. l is the full day name, D the short one. S adds st, nd, rd or th.'], c: '$d = new DateTimeImmutable("2025-03-07");\necho $d->format("l j F Y");', o: 'Friday 7 March 2025' },
        { out: '$d = new DateTimeImmutable("2025-03-07");\necho $d->format("D jS M");', a: 'Fri 7th Mar', w: ['Friday 7th March', 'Fri 07th Mar', 'Fri 7 Mar'], y: 'D and M are the short names, and S adds th.' },
        { out: '$d = new DateTimeImmutable("2025-01-01");\necho $d->format("l");', a: 'Wednesday', w: ['Monday', 'Wed', 'Thursday'], y: '1 January 2025 was a Wednesday, and l gives the full name.' },
        { k: 'Now', x: ['new DateTimeImmutable() with nothing inside means now, so its output changes every time. Code that uses now is hard to test; pass the time in instead.'], c: 'function greeting(DateTimeImmutable $now): string {\n    return (int) $now->format("H") < 12 ? "Good morning" : "Good afternoon";\n}' },
        { out: 'echo greeting(new DateTimeImmutable("2025-03-07 08:15"));', p: 'Using greeting from the card, what does this print?', a: 'Good morning', w: ['Good afternoon', '08', 'An error'], y: 'The hour is 8, which is before 12.' },
        { match: [['Y', '2025'], ['m', '03'], ['j', '7'], ['F', 'March'], ['l', 'Friday']] },
        { fill: 'echo $d->format("___/m/Y");', p: 'Print the day with a leading zero, like 07/03/2025', a: 'd', w: ['j', 'D', 'day'], y: 'd is the day with a leading zero.' },
        { build: '$d = new DateTimeImmutable("2025-03-07");', p: 'Make a date object for 7 March 2025 in $d' }
      ] },
      { t: 'Changing dates', s: [
        { k: 'modify', x: ['modify moves a date with words such as +1 day or next monday. Because the object is immutable, modify gives back a new date and leaves the original alone.'], c: '$d = new DateTimeImmutable("2025-03-07");\n$next = $d->modify("+1 day");\necho $d->format("j") . " " . $next->format("j");', o: '7 8' },
        { out: '$d = new DateTimeImmutable("2025-03-07");\necho $d->modify("next monday")->format("D j");', a: 'Mon 10', w: ['Mon 7', 'Mon 14', 'Fri 10'], y: '7 March is a Friday, so the next Monday is the 10th.' },
        { out: '$d = new DateTimeImmutable("2025-03-07");\n$d->modify("+1 week");\necho $d->format("j");', a: '7', w: ['14', '8', 'An error'], y: 'The new date was thrown away. $d itself never changes.' },
        { k: 'DateInterval', x: ['A DateInterval is a length of time written like P10D: P starts it, then numbers with Y, M, D. A T starts the time part, as in PT2H. add and sub use it.'], c: '$d = new DateTimeImmutable("2025-03-07");\necho $d->add(new DateInterval("P10D"))->format("Y-m-d");', o: '2025-03-17' },
        { out: '$d = new DateTimeImmutable("2025-03-07");\necho $d->sub(new DateInterval("P1M"))->format("Y-m-d");', a: '2025-02-07', w: ['2025-03-06', '2025-02-28', '2024-03-07'], y: 'P1M is one month, taken away.' },
        { k: 'The month trap', x: ['Adding a month keeps the day number and rolls over if the month is short. 31 January plus one month is 31 February, which PHP turns into 3 March in 2025.', 'Use "last day of next month" when you mean the month end.'], c: '$d = new DateTimeImmutable("2025-01-31");\necho $d->modify("+1 month")->format("Y-m-d");', o: '2025-03-03' },
        { out: '$d = new DateTimeImmutable("2025-01-15");\necho $d->modify("last day of next month")->format("Y-m-d");', a: '2025-02-28', w: ['2025-02-15', '2025-03-03', '2025-02-29'], y: 'February 2025 has 28 days.' },
        { tf: 'With DateTimeImmutable, modify changes the object it is called on.', a: false, y: 'It gives back a new object. The old mutable DateTime class did change itself, a common source of bugs.' },
        { match: [['P10D', '10 days'], ['P1M', 'one month'], ['PT2H', 'two hours'], ['P1Y2M', 'one year and two months']] },
        { fill: '$later = $d->add(new DateInterval("___"));', p: 'Add three days', a: 'P3D', w: ['3D', 'PT3D', 'P3'], y: 'P starts the interval, then 3D.' },
        { build: '$next = $d->modify("+1 day");', p: 'Store the day after $d in $next' }
      ] },
      { t: 'Differences and comparisons', s: [
        { k: 'diff', x: ['diff gives a DateInterval between two dates. ->days is the total number of days. ->y, ->m and ->d are the years, months and days left after counting whole larger units.'], c: '$a = new DateTimeImmutable("2025-01-01");\n$b = new DateTimeImmutable("2025-03-01");\necho $a->diff($b)->days;', o: '59' },
        { out: '$a = new DateTimeImmutable("2025-01-10");\n$b = new DateTimeImmutable("2025-03-05");\n$gap = $a->diff($b);\necho $gap->m . " month, " . $gap->d . " days";', a: '1 month, 23 days', w: ['2 months, 5 days', '1 month, 25 days', '0 month, 54 days'], y: '10 January to 10 February is a month; then 23 days to 5 March.' },
        { out: '$a = new DateTimeImmutable("2025-01-10");\n$b = new DateTimeImmutable("2025-03-05");\necho $a->diff($b)->format("%a days");', a: '54 days', w: ['53 days', '55 days', '23 days'], y: '%a is the total number of days: 21 + 28 + 5.' },
        { k: 'Ages', x: ['->y gives whole years, which is how ages are worked out. It only counts a year once the birthday has passed.'], c: 'function age(DateTimeImmutable $born, DateTimeImmutable $today): int {\n    return $born->diff($today)->y;\n}' },
        { out: 'echo age(new DateTimeImmutable("2015-01-20"), new DateTimeImmutable("2025-01-19"));', p: 'Using age from the card, what does this print?', a: '9', w: ['10', '11', '0'], y: 'The tenth birthday is one day away.' },
        { k: 'Comparing', x: ['Date objects compare with < and >. == is true when they are the same moment.'], c: '$a = new DateTimeImmutable("2025-03-01");\n$b = new DateTimeImmutable("2025-04-01");\nvar_dump($a < $b);', o: 'bool(true)' },
        { out: '$due = new DateTimeImmutable("2025-03-10");\n$paid = new DateTimeImmutable("2025-03-12");\necho $paid > $due ? "late" : "on time";', a: 'late', w: ['on time', 'An error', '2'], y: 'The 12th is after the 10th.' },
        { tf: '->days gives the total number of days, even across months.', a: true, y: 'It counts every day between the two dates.' },
        { match: [['->days', 'total days'], ['->y', 'whole years'], ['%a', 'total days in format'], ['$a < $b', '$a is earlier']] },
        { fill: '$years = $born->diff($today)->___;', p: 'Get whole years', a: 'y', w: ['years', 'days', 'Y'], y: '->y holds the whole years.' },
        { build: 'echo $a->diff($b)->days;', p: 'Print the total number of days between $a and $b' }
      ] },
      { t: 'Time zones', s: [
        { k: 'Same moment, different clocks', x: ['One moment shows different times around the world. A DateTimeZone names a zone such as Europe/London. setTimezone gives the same moment shown in another zone.'], c: '$utc = new DateTimeImmutable("2025-07-01 12:00", new DateTimeZone("UTC"));\necho $utc->setTimezone(new DateTimeZone("Europe/London"))->format("H:i");', o: '13:00' },
        { out: '$utc = new DateTimeImmutable("2025-07-01 12:00", new DateTimeZone("UTC"));\necho $utc->setTimezone(new DateTimeZone("Asia/Tokyo"))->format("H:i");', a: '21:00', w: ['12:00', '03:00', '20:00'], y: 'Tokyo is 9 hours ahead of UTC.' },
        { out: '$utc = new DateTimeImmutable("2025-01-15 12:00", new DateTimeZone("UTC"));\necho $utc->setTimezone(new DateTimeZone("Europe/London"))->format("H:i");', a: '12:00', w: ['13:00', '11:00', '00:00'], y: 'In January, London uses GMT, which matches UTC. Summer time adds an hour.' },
        { k: 'Store in UTC', x: ['Store times in UTC, in the database and in logs. Turn them into the user\'s zone only when showing them. That way summer time changes never confuse your data.', 'Use zone names, not fixed offsets like +01:00, because offsets change with the seasons.'] },
        { q: 'A user in New York books for 09:00 local time. What should the database hold?', a: 'The same moment in UTC', w: ['09:00 with no zone', 'The server\'s local time', 'The text 9am New York'], y: 'UTC is the one clock everyone can convert from.' },
        { tf: 'Europe/London is always one hour ahead of UTC.', a: false, y: 'Only in summer. In winter it matches UTC.' },
        { k: 'Formats with zones', x: ['P shows the offset, such as +01:00, and T a short name such as BST. c gives the full ISO 8601 form used in JSON APIs.'], c: '$d = new DateTimeImmutable("2025-07-01 12:00", new DateTimeZone("UTC"));\necho $d->format("c");', o: '2025-07-01T12:00:00+00:00' },
        { out: '$d = new DateTimeImmutable("2025-07-01 12:00", new DateTimeZone("UTC"));\necho $d->setTimezone(new DateTimeZone("Europe/London"))->format("H:i P");', a: '13:00 +01:00', w: ['12:00 +00:00', '13:00 +00:00', '12:00 +01:00'], y: 'London summer time is UTC plus one hour.' },
        { match: [['UTC', 'the zone to store in'], ['Europe/London', 'a zone name'], ['P', 'the offset, like +01:00'], ['c', 'the full ISO 8601 form']] },
        { fill: '$local = $utc->setTimezone(new ___("Europe/Paris"));', a: 'DateTimeZone', w: ['TimeZone', 'Zone', 'DateTime'], y: 'Zones are DateTimeZone objects.' },
        { build: '$d = $d->setTimezone(new DateTimeZone("UTC"));', p: 'Turn $d into the same moment in UTC' }
      ] }
    ] },
    { t: 'Input and secrets', d: 'Validate input, escape output, store passwords and protect secrets and sessions.', lessons: [
      { t: 'Validating input', s: [
        { k: 'Never trust input', x: ['Anything from outside, such as forms, query strings, JSON bodies, cookies and headers, can hold anything at all. Check it before using it.', 'filter_var checks a value. It gives back the value in the right type, or false.'], c: 'var_dump(filter_var("42", FILTER_VALIDATE_INT));\nvar_dump(filter_var("4.2", FILTER_VALIDATE_INT));', o: 'int(42)\nbool(false)' },
        { out: 'var_dump(filter_var("abc", FILTER_VALIDATE_INT));', a: 'bool(false)', w: ['int(0)', 'NULL', 'string(3) "abc"'], y: 'abc is not a whole number, so the check fails.' },
        { out: 'var_dump(filter_var("ada@example.com", FILTER_VALIDATE_EMAIL));', a: 'string(15) "ada@example.com"', w: ['bool(true)', 'int(15)', 'bool(false)'], y: 'A valid email comes back as the same string.' },
        { out: 'var_dump(filter_var("ada.example.com", FILTER_VALIDATE_EMAIL));', a: 'bool(false)', w: ['string(15) "ada.example.com"', 'bool(true)', 'NULL'], y: 'There is no @, so it is not an email.' },
        { k: 'Ranges', x: ['Options narrow the check. min_range and max_range set limits for whole numbers.'], c: '$opts = ["options" => ["min_range" => 1, "max_range" => 120]];\nvar_dump(filter_var("150", FILTER_VALIDATE_INT, $opts));', o: 'bool(false)' },
        { out: '$opts = ["options" => ["min_range" => 1, "max_range" => 120]];\nvar_dump(filter_var("30", FILTER_VALIDATE_INT, $opts));', a: 'int(30)', w: ['bool(true)', 'string(2) "30"', 'bool(false)'], y: '30 is inside the range and comes back as an int.' },
        { k: 'The zero trap', x: ['"0" is a valid int, and filter_var gives back 0. if (!$value) would wrongly treat it as a failure, so compare with === false.'], c: '$qty = filter_var("0", FILTER_VALIDATE_INT);\necho $qty === false ? "invalid" : "ok: $qty";', o: 'ok: 0' },
        { bug: ['$page = filter_var($_GET["page"] ?? "", FILTER_VALIDATE_INT);', 'if (!$page) {', '    exit("Bad page");', '}'], a: 1, y: 'Page 0 would be refused. Check $page === false instead.' },
        { k: 'Validate, then keep it tight', x: ['Validating rejects bad input; prefer it to sanitising, which quietly changes input. For choices, check against a list you control. FILTER_SANITIZE_STRING is deprecated: do not use it.'], c: '$sort = $_GET["sort"] ?? "name";\nif (!in_array($sort, ["name", "price", "date"], true)) {\n    $sort = "name";\n}' },
        { match: [['FILTER_VALIDATE_INT', 'a whole number or false'], ['FILTER_VALIDATE_EMAIL', 'an email or false'], ['min_range', 'smallest allowed number'], ['allow list', 'only values you chose']] },
        { fill: 'if ($age ___ false) {\n    exit("Please give a whole number");\n}', a: '===', w: ['==', '=', '!=='], y: '=== false does not mistake 0 for a failure.' },
        { build: '$age = filter_var($input, FILTER_VALIDATE_INT);', p: 'Check $input is a whole number, storing the result in $age' }
      ] },
      { t: 'Escaping output', s: [
        { k: 'Cross-site scripting', x: ['If text from users goes into a page as it is, a user can add their own HTML or script tags. The script then runs in other visitors\' browsers. This is called cross-site scripting, or XSS.'], c: '$comment = "<script>stealCookies()</script>";\necho "<p>$comment</p>"; // the script runs for every reader' },
        { q: 'Who is harmed when a stored comment holds a script tag?', a: 'Every visitor who views the comment', w: ['Only the person who wrote it', 'Nobody, browsers ignore it', 'Only the server'], y: 'The script runs in each reader\'s browser.' },
        { k: 'htmlspecialchars', x: ['htmlspecialchars turns the characters that mean something in HTML into safe codes: < becomes &lt;, > &gt;, & &amp;, " &quot; and \' &#039;. The browser then shows them as text.'], c: 'echo htmlspecialchars("<b>Hi</b>");', o: '&lt;b&gt;Hi&lt;/b&gt;' },
        { out: 'echo htmlspecialchars("Salt & Pepper");', a: 'Salt &amp; Pepper', w: ['Salt & Pepper', 'Salt and Pepper', 'Salt &lt; Pepper'], y: '& becomes &amp;.' },
        { out: 'echo htmlspecialchars(\'Say "hi"\');', a: 'Say &quot;hi&quot;', w: ['Say "hi"', 'Say hi', 'Say &#039;hi&#039;'], y: 'Double quotes become &quot;.' },
        { k: 'Escape late, for the right place', x: ['Store what the user typed, and escape when you output it, for the place it goes: htmlspecialchars for HTML, json_encode for JavaScript, urlencode for a URL part.', 'Template engines such as Twig and Blade escape for you by default.'], c: 'function e(string $s): string {\n    return htmlspecialchars($s, ENT_QUOTES, "UTF-8");\n}\necho "<p>" . e($comment) . "</p>";' },
        { tf: 'It is best to escape text once, before saving it in the database.', a: false, y: 'Escape on output, because the right escaping depends on where the text goes.' },
        { match: [['<', '&lt;'], ['>', '&gt;'], ['&', '&amp;'], ['"', '&quot;']] },
        { bug: ['$name = $_GET["name"] ?? "guest";', 'echo "<h1>Hello, " . $name . "</h1>";'], a: 1, y: 'The name is printed into HTML without htmlspecialchars, which allows XSS.' },
        { fill: 'echo "<p>" . ___($comment) . "</p>";', p: 'Make the comment safe to show in HTML', a: 'htmlspecialchars', w: ['strip_tags', 'trim', 'json_encode'], y: 'htmlspecialchars turns HTML characters into safe codes.' },
        { build: 'echo htmlspecialchars($comment);', p: 'Print $comment safely inside HTML' }
      ] },
      { t: 'Passwords', s: [
        { k: 'Never store a password', x: ['Store a hash of each password: a scrambled form that cannot be turned back. password_hash makes one, with a random salt, using a slow algorithm built for passwords.'], c: '$hash = password_hash("secret", PASSWORD_DEFAULT);\n// something like $2y$12$Qx... (60 characters)' },
        { q: 'Why does password_hash use a slow algorithm?', a: 'So guessing millions of passwords against a stolen hash takes far too long', w: ['To save disk space', 'Slow is easier to write', 'So logging in feels secure'], y: 'Each guess costs real time for an attacker.' },
        { out: 'var_dump(password_hash("a", PASSWORD_DEFAULT) === password_hash("a", PASSWORD_DEFAULT));', a: 'bool(false)', w: ['bool(true)', 'NULL', 'string(1) "a"'], y: 'Each hash has its own random salt, so the two differ.' },
        { k: 'Checking a login', x: ['password_verify takes the typed password and the stored hash, and says whether they match. Never compare hashes yourself.'], c: 'var_dump(password_verify("secret", password_hash("secret", PASSWORD_DEFAULT)));', o: 'bool(true)' },
        { out: '$hash = password_hash("tiger", PASSWORD_DEFAULT);\nvar_dump(password_verify("Tiger", $hash));', a: 'bool(false)', w: ['bool(true)', 'NULL', 'int(0)'], y: 'Passwords are case sensitive, so Tiger does not match tiger.' },
        { k: 'Upgrading hashes', x: ['As computers get faster, PHP raises the default cost. password_needs_rehash says whether a stored hash uses old settings; after a good login, hash again and save.'], c: 'if (password_verify($typed, $user->hash)) {\n    if (password_needs_rehash($user->hash, PASSWORD_DEFAULT)) {\n        $users->saveHash($user, password_hash($typed, PASSWORD_DEFAULT));\n    }\n}' },
        { q: 'Why rehash only after a successful login?', a: 'That is the only time you have the plain password to hash again', w: ['Rehashing logs the user out', 'It is faster then', 'The database is locked otherwise'], y: 'The hash cannot be turned back into the password.' },
        { tf: 'md5 or sha1 is fine for storing passwords.', a: false, y: 'They are fast, so stolen hashes are guessed quickly. Use password_hash.' },
        { match: [['password_hash', 'make a salted hash'], ['password_verify', 'check a typed password'], ['password_needs_rehash', 'is the hash out of date?'], ['PASSWORD_DEFAULT', 'PHP\'s current best algorithm']] },
        { fill: 'if (___($typed, $user->hash)) {\n    // logged in\n}', a: 'password_verify', w: ['password_hash', 'hash_equals', 'md5'], y: 'password_verify compares a password with its hash.' },
        { build: '$hash = password_hash($password, PASSWORD_DEFAULT);', p: 'Hash $password with the default algorithm into $hash' }
      ] },
      { t: 'Keeping secrets', s: [
        { k: 'Secrets out of the code', x: ['Database passwords and API keys must never be written in code or committed to Git. Anyone who sees the repository would see them.', 'Read them from environment variables instead, with getenv or $_ENV.'], c: '$dsn = getenv("DB_DSN");\n$password = getenv("DB_PASSWORD");\n$pdo = new PDO($dsn, getenv("DB_USER"), $password);' },
        { q: 'Why not write the API key in config.php and commit it?', a: 'Everyone with access to the repository, now or later, can read it', w: ['PHP cannot read it there', 'It would be slower', 'Git refuses keys'], y: 'Git history keeps it even after you delete it.' },
        { k: '.env files', x: ['In development, secrets often live in a .env file that a package such as vlucas/phpdotenv loads into the environment. .env is listed in .gitignore; a .env.example with blank values is committed instead.'], c: '# .env  (never committed)\nDB_DSN="mysql:host=localhost;dbname=shop"\nDB_PASSWORD="s3cret-dev-only"\n\n# .gitignore\n.env' },
        { q: 'What goes in .env.example?', a: 'The same names with blank or dummy values', w: ['The real secrets', 'Nothing; it is always empty', 'The PHP code that reads them'], y: 'It shows newcomers which settings they need.' },
        { tf: 'A secret committed by mistake is safe once you delete it in the next commit.', a: false, y: 'It stays in Git history. Change the secret straight away.' },
        { k: 'Comparing secrets', x: ['Compare secrets such as tokens with hash_equals, not ===. It takes the same time whether the strings differ early or late, so an attacker cannot learn the secret from timings.'], c: 'if (!hash_equals($expectedToken, $givenToken)) {\n    http_response_code(403);\n    exit;\n}' },
        { q: 'Why hash_equals instead of === for tokens?', a: 'Its timing does not reveal how much of the token was right', w: ['It is shorter to type', '=== does not work on strings', 'It hashes the token first'], y: '=== can stop at the first wrong character, which leaks timing.' },
        { match: [['getenv("DB_PASSWORD")', 'read a secret from the environment'], ['.env', 'local secrets, never committed'], ['.env.example', 'names only, committed'], ['hash_equals', 'compare secrets safely']] },
        { bug: ['$pdo = new PDO(', '    getenv("DB_DSN"),', '    getenv("DB_USER"),', '    "hunter2",', ');'], a: 3, y: 'The password is written in the code. Read it with getenv like the others.' },
        { fill: '$key = ___("PAYMENT_API_KEY");', p: 'Read the API key from the environment', a: 'getenv', w: ['ini_get', 'define', 'env_read'], y: 'getenv reads an environment variable.' },
        { build: '$password = getenv("DB_PASSWORD");', p: 'Read the DB_PASSWORD environment variable into $password' }
      ] },
      { t: 'Sessions and CSRF', s: [
        { k: 'Sessions', x: ['HTTP forgets each visitor between requests. session_start gives the visitor a session id in a cookie, and $_SESSION holds data stored on the server under that id.'], c: 'session_start();\n$_SESSION["user_id"] = 7;\n// on a later request\nsession_start();\n$userId = $_SESSION["user_id"] ?? null;' },
        { q: 'Where does the data in $_SESSION live?', a: 'On the server; the browser only holds the session id', w: ['In the browser cookie', 'In the URL', 'In the HTML'], y: 'Only the id travels with each request.' },
        { k: 'Protecting the session', x: ['Call session_regenerate_id(true) right after login, so an id someone saw before cannot be used. Set the cookie flags: secure, httponly and samesite.'], c: 'session_set_cookie_params([\n    "secure" => true,\n    "httponly" => true,\n    "samesite" => "Lax",\n]);\nsession_start();\n// after a successful login\nsession_regenerate_id(true);' },
        { match: [['secure', 'cookie only sent over HTTPS'], ['httponly', 'JavaScript cannot read the cookie'], ['samesite', 'limits sending the cookie from other sites'], ['session_regenerate_id', 'new id after login']] },
        { q: 'Why give the session a new id after login?', a: 'So an id an attacker learned before login becomes useless', w: ['To log the user out', 'Ids expire every request', 'To make cookies smaller'], y: 'This blocks session fixation attacks.' },
        { k: 'CSRF tokens', x: ['Another site could make a visitor\'s browser POST to your site, cookies and all. This is cross-site request forgery, or CSRF.', 'The fix: put a random token in each form and the session, and refuse posts where they do not match.', 'random_bytes(32) gives 32 secure random bytes, and bin2hex writes each byte as two characters from 0 to 9 and a to f. ??= stores a value only when the variable is null or missing.'], c: '$_SESSION["csrf"] ??= bin2hex(random_bytes(32));\n// in the form\necho \'<input type="hidden" name="csrf" value="\' . $_SESSION["csrf"] . \'">\';\n// when the form is posted\nif (!hash_equals($_SESSION["csrf"], $_POST["csrf"] ?? "")) {\n    http_response_code(403);\n    exit;\n}' },
        { out: 'echo strlen(bin2hex(random_bytes(32)));', a: '64', w: ['32', '16', '128'], y: 'bin2hex writes each of the 32 bytes as two characters.' },
        { q: 'Why can another site not simply copy the token into its own form?', a: 'It cannot read pages from your site, so it never learns the token', w: ['Tokens are encrypted', 'Browsers block all forms', 'The token changes every second'], y: 'Browsers stop other sites reading your pages.' },
        { tf: 'random_bytes is suitable for making security tokens.', a: true, y: 'It uses a cryptographically secure source of randomness.' },
        { fill: '$_SESSION["csrf"] ??= bin2hex(___(32));', a: 'random_bytes', w: ['rand', 'mt_rand', 'uniqid'], y: 'Only random_bytes is secure enough for tokens.' },
        { build: 'session_regenerate_id(true);', p: 'Give the session a fresh id and delete the old one' }
      ] }
    ] }
  ]
});

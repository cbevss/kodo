'use strict';
K.section('cpp', {
  t: 'The outside world', d: 'JSON, web services, databases, command line tools, time, input checks and secrets.',
  units: [
    { t: 'JSON', d: 'Reading and writing JSON with the nlohmann::json library.', lessons: [
      { t: 'JSON and nlohmann::json', s: [
        { k: 'What JSON is', x: ['JSON is a text format for data, used by almost every web service and many config files. Objects hold named values in curly brackets. Arrays hold lists in square brackets.', 'Values are text in double quotes, numbers, true, false or null.'], c: '{\n  "name": "Ada",\n  "age": 36,\n  "pets": ["Leo", "Zoe"],\n  "admin": false\n}' },
        { q: 'In the card\'s JSON, what kind of value is "pets"?', a: 'An array', w: ['An object', 'A string', 'A number'], y: 'Square brackets hold an array, a list of values.' },
        { tf: 'In JSON, text values go in single quotes.', a: false, y: 'JSON text always uses double quotes.' },
        { k: 'The nlohmann::json library', x: ['C++ has no JSON in its standard library. nlohmann::json is the most widely used library for it, installed with vcpkg as nlohmann-json. A short name is usual: using json = nlohmann::json;', 'json::parse turns text into a json value.'], c: '#include <nlohmann/json.hpp>\nusing json = nlohmann::json;\n// in main\njson j = json::parse("{\\"name\\": \\"Ada\\", \\"age\\": 36}");\nstd::cout << j["name"].get<std::string>() << " " << j["age"].get<int>();', o: 'Ada 36' },
        { q: 'What does json::parse do?', a: 'Turns JSON text into a json value you can read', w: ['Writes a json value as text', 'Checks a file exists', 'Downloads JSON from the web'], y: 'Parsing reads text and builds the data it describes.' },
        { fill: 'using json = nlohmann::___;', p: 'Give the library\'s type a short name', a: 'json', w: ['parse', 'object', 'JSON'], y: 'The type is nlohmann::json, all lower case.' },
        { k: 'Raw string literals', x: ['Escaping every quote with \\" is painful. A raw string literal, R"( then the text then )", keeps everything inside exactly as typed, quotes included.'], c: 'std::string text = R"({"name": "Mia", "age": 9})";\njson j = json::parse(text);\nstd::cout << j["age"].get<int>() * 2;', o: '18' },
        { out: 'json j = json::parse(R"({"city": "Leeds", "rain": 12})");\nstd::cout << j["city"].get<std::string>() << j["rain"].get<int>();', a: 'Leeds12', w: ['"Leeds"12', 'city rain', 'Leeds 12'], y: 'get<std::string>() gives the text without quotes, and nothing is printed between.' },
        { match: [['{ }', 'an object of named values'], ['[ ]', 'an array'], ['json::parse', 'text to json'], ['R"( )"', 'a raw string literal']] },
        { tf: 'JSON support is part of the C++ standard library.', a: false, y: 'It is not. nlohmann::json is a separate library you add with vcpkg.' },
        { build: 'json j = json::parse(text);', p: 'Parse the JSON in text into j' }
      ] },
      { t: 'Reading fields', s: [
        { k: 'get<T>()', x: ['j["name"] is itself a json value. Printing it shows JSON, quotes and all. .get<T>() turns it into a normal C++ type.'], c: 'json j = json::parse(R"({"name": "Ada"})");\nstd::cout << j["name"] << " " << j["name"].get<std::string>();', o: '"Ada" Ada' },
        { out: 'json j = json::parse(R"({"pet": "Leo"})");\nstd::cout << j["pet"];', a: '"Leo"', w: ['Leo', 'pet', '{"pet": "Leo"}'], y: 'Printing a json value prints it as JSON, so text keeps its quotes.' },
        { fill: 'int age = j["age"].get<___>();', p: 'Read age as a whole number', a: 'int', w: ['json', 'std::string', 'auto'], y: 'get<int>() gives a plain int.' },
        { k: 'Missing keys', x: ['j.at("key") throws json::out_of_range if the key is missing. j.contains("key") asks first. j.value("key", fallback) gives the value, or the fallback when it is missing.'], c: 'json j = json::parse(R"({"name": "Ada"})");\nstd::cout << j.contains("age") << " " << j.value("city", "none");', o: '0 none' },
        { out: 'json j = json::parse(R"({"name": "Sam", "age": 7})");\nstd::cout << j.contains("age") << j.value("age", 0);', a: '17', w: ['10', '07', '7'], y: 'age is there, so contains gives 1 and value gives 7.' },
        { q: 'Which is safest for an optional "city" field with a default?', a: 'j.value("city", "unknown")', w: ['j["city"].get<std::string>()', 'j.at("city")', 'j.city'], y: 'value never throws for a missing key; it gives the fallback.' },
        { k: 'Arrays', x: ['An array works like a vector: size(), [i] and a range for loop.'], c: 'json j = json::parse(R"({"pets": ["Leo", "Zoe", "Sam"]})");\nfor (const auto& p : j["pets"]) {\n  std::cout << p.get<std::string>() << ";";\n}\nstd::cout << j["pets"].size();', o: 'Leo;Zoe;Sam;3' },
        { out: 'json j = json::parse(R"({"scores": [4, 9, 2]})");\nint total = 0;\nfor (const auto& s : j["scores"]) { total += s.get<int>(); }\nstd::cout << total;', a: '15', w: ['492', '3', '9'], y: '4 + 9 + 2 is 15.' },
        { match: [['j["k"]', 'the json value at k'], ['.get<int>()', 'as a C++ int'], ['j.at("k")', 'throws if k is missing'], ['j.value("k", d)', 'd if k is missing']] },
        { tf: 'j.value("city", "none") throws when city is missing.', a: false, y: 'value gives the fallback instead of throwing.' },
        { build: 'int age = j.value("age", 0);', p: 'Read age from j into an int, or 0 if it is missing' }
      ] },
      { t: 'Building JSON', s: [
        { k: 'Setting fields', x: ['Assigning to j["key"] adds the field. dump() turns the json into compact text. Object keys come out sorted by name.'], c: 'json j;\nj["name"] = "Kodo";\nj["age"] = 3;\nstd::cout << j.dump();', o: '{"age":3,"name":"Kodo"}' },
        { out: 'json j;\nj["b"] = 2;\nj["a"] = true;\nstd::cout << j.dump();', a: '{"a":true,"b":2}', w: ['{"b":2,"a":true}', '{"a":1,"b":2}', '{a:true,b:2}'], y: 'Keys are printed in sorted order, and true stays true.' },
        { q: 'What does j.dump() give?', a: 'The json as a line of text', w: ['A json value read from text', 'The number of fields', 'A file on disk'], y: 'dump is the opposite of parse.' },
        { k: 'Arrays and nesting', x: ['A list in curly brackets of plain values becomes an array. push_back adds to an array. A json value can hold other json values.'], c: 'json j;\nj["pets"] = {"Leo", "Zoe"};\nj["pets"].push_back("Sam");\nj["owner"]["name"] = "Mia";\nstd::cout << j.dump();', o: '{"owner":{"name":"Mia"},"pets":["Leo","Zoe","Sam"]}' },
        { out: 'json j = json::array();\nj.push_back(1);\nj.push_back("two");\nstd::cout << j.dump() << j.size();', a: '[1,"two"]2', w: ['[1,two]2', '{1,"two"}2', '[1,"two"]1'], y: 'An array prints in square brackets, with text in quotes.' },
        { k: 'Pretty printing', x: ['dump(2) adds new lines and indents by 2 spaces. Use it for files people read; use dump() for sending data.'], c: 'json j;\nj["x"] = 1;\nj["y"] = 2;\nstd::cout << j.dump(2);', o: '{\n  "x": 1,\n  "y": 2\n}' },
        { k: 'Your own types', x: ['NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(Type, members...) teaches the library to turn your struct into json and back.'], c: 'struct Pet { std::string name; int age; };\nNLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(Pet, name, age)\n// in main\njson j = Pet{"Leo", 4};\nPet p = j.get<Pet>();\nstd::cout << j.dump() << " " << p.name;', o: '{"age":4,"name":"Leo"} Leo' },
        { tf: 'With the macro from the card, j.get<Pet>() builds a Pet from json.', a: true, y: 'The macro writes both directions for you.' },
        { match: [['dump()', 'compact text'], ['dump(2)', 'indented text'], ['push_back', 'adds to an array'], ['NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE', 'json for your struct']] },
        { fill: 'std::cout << j.___(2);', p: 'Print j indented by 2 spaces', a: 'dump', w: ['parse', 'print', 'get'], y: 'dump(2) gives indented text.' },
        { q: 'In what order does dump() print an object\'s keys by default?', a: 'Sorted by name', w: ['The order they were added', 'A random order', 'Longest first'], y: 'As the first card showed, age came before name.' },
        { build: 'j["pets"].push_back("Sam");', p: 'Add Sam to the pets array in j' }
      ] },
      { t: 'Bad input', s: [
        { k: 'Parse errors', x: ['Text from outside can be broken. json::parse throws json::parse_error, which says where it went wrong. Catch it where you can tell the user.'], c: 'try {\n  json j = json::parse("{bad}");\n} catch (const json::parse_error& e) {\n  std::cout << "bad JSON\\n" << e.what();\n}\n// bad JSON\n// [json.exception.parse_error.101] parse error at line 1, column 2: ...' },
        { q: 'What does json::parse do with broken text?', a: 'Throws json::parse_error', w: ['Returns an empty object', 'Returns null quietly', 'Crashes the computer'], y: 'It throws, so the error cannot be missed.' },
        { k: 'Checking first', x: ['json::accept(text) returns true or false without throwing. Use it when broken text is normal and you just want to skip it.'], c: 'std::cout << json::accept("[1, 2]") << json::accept("[1, 2");', o: '10' },
        { out: 'std::cout << json::accept(R"({"a": 1})") << json::accept("{a: 1}");', a: '10', w: ['11', '01', '00'], y: 'The second has a key without quotes, which is not valid JSON.' },
        { k: 'Wrong types', x: ['A field can exist but hold the wrong kind of value. get<int>() on text throws json::type_error. Both errors derive from json::exception, which derives from std::exception.'], c: 'json j = json::parse(R"({"age": "ten"})");\ntry { int a = j["age"].get<int>(); }\ncatch (const json::type_error& e) { std::cout << e.what(); }\n// [json.exception.type_error.302] type must be number, but is string' },
        { q: 'Which exception does get<int>() throw when the field holds text?', a: 'json::type_error', w: ['json::parse_error', 'std::out_of_range', 'None, it returns 0'], y: 'The text parsed fine. The value just has the wrong type.' },
        { bug: ['try {', '  json j = json::parse(text);', '} catch (const json::type_error& e) {', '  std::cerr << "bad JSON";', '}'], a: 2, y: 'Broken text throws json::parse_error, not type_error, so this catch misses it.' },
        { tf: 'catch (const std::exception& e) also catches json::parse_error.', a: true, y: 'The library\'s exceptions all derive from std::exception.' },
        { match: [['json::parse_error', 'the text is not valid JSON'], ['json::type_error', 'a value has the wrong type'], ['json::out_of_range', 'at found no such key'], ['json::accept', 'checks without throwing']] },
        { fill: 'catch (const json::___& e)', p: 'Catch broken JSON text', a: 'parse_error', w: ['type_error', 'bad_json', 'syntax'], y: 'parse throws json::parse_error.' },
        { build: 'if (!json::accept(text)) { return; }', p: 'Leave the function if text is not valid JSON' }
      ] }
    ] },
    { t: 'HTTP and web services', d: 'Requests, responses and status codes, and calling an API with cpr.', lessons: [
      { t: 'Requests and responses', s: [
        { k: 'How the web talks', x: ['A program asks a server for something with an HTTP request. The server answers with a response. A web service, or API, is a server that answers with data, usually JSON, instead of pages.'] },
        { q: 'What does a web API usually send back?', a: 'Data, usually as JSON', w: ['Compiled C++ code', 'Only web pages', 'Nothing, it only receives'], y: 'An API is built for programs, so it sends data.' },
        { k: 'The parts of a request', x: ['A request has a method, a URL, headers and sometimes a body. GET asks for data. POST sends new data. PUT replaces and DELETE removes.', 'Headers are name and value pairs, such as the type of the body.'], c: 'GET /pets?species=fox HTTP/1.1\nHost: api.example.com\nAccept: application/json' },
        { match: [['GET', 'ask for data'], ['POST', 'send new data'], ['PUT', 'replace data'], ['DELETE', 'remove data']] },
        { q: 'In the card, what is ?species=fox?', a: 'A query parameter in the URL', w: ['A header', 'The body', 'The method'], y: 'After ? come name=value pairs that refine the request.' },
        { k: 'The parts of a response', x: ['A response starts with a status code saying how it went, then headers, then the body.'], c: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[{"id": 1, "name": "Kodo"}]' },
        { q: 'In the card\'s response, what is 200?', a: 'The status code', w: ['The size of the body', 'The pet\'s id', 'The port number'], y: 'The first line gives the status code and its name.' },
        { tf: 'The Content-Type header says what kind of data the body holds.', a: true, y: 'application/json means the body is JSON.' },
        { fill: '___ /pets HTTP/1.1', p: 'Ask the server for the list of pets', a: 'GET', w: ['POST', 'DELETE', 'PUT'], y: 'GET asks for data.' },
        { q: 'Which part of a request carries the data a POST sends?', a: 'The body', w: ['The method', 'The status code', 'The Host header'], y: 'The body holds the data. Headers describe it.' },
        { type: 'Content-Type: application/json', p: 'Write the header saying the body is JSON' }
      ] },
      { t: 'Status codes', s: [
        { k: 'Families of codes', x: ['The first digit tells the family. 2xx: it worked. 3xx: look elsewhere. 4xx: the request was wrong, the caller\'s fault. 5xx: the server failed.'] },
        { q: 'A response has status 503. Whose problem is it?', a: 'The server\'s', w: ['The caller\'s', 'Nobody\'s, it worked', 'The network cable\'s'], y: '5xx codes mean the server failed.' },
        { tf: 'Every 4xx code means the server is broken.', a: false, y: '4xx means the request itself was wrong.' },
        { k: 'Codes you will meet', x: ['200 OK. 201 Created, after a POST. 204 No Content. 301 Moved. 400 Bad Request. 401 Unauthorized: who are you? 403 Forbidden: not allowed. 404 Not Found. 429 Too Many Requests. 500 Internal Server Error.'] },
        { match: [['200', 'OK'], ['201', 'created'], ['404', 'not found'], ['429', 'too many requests'], ['500', 'server error']] },
        { q: 'You sent no login token and got a status code. Which is most likely?', a: '401', w: ['200', '404', '503'], y: '401 means the server does not know who you are.' },
        { q: 'A POST that made a new pet most likely returns which code?', a: '201', w: ['200', '204', '301'], y: '201 Created says something new was made.' },
        { k: 'Checking in code', x: ['Never assume a request worked. Check the code before reading the body.'], c: 'bool ok(int status) { return status >= 200 && status < 300; }\n// in main\nstd::cout << ok(200) << ok(204) << ok(404);', o: '110' },
        { out: 'std::cout << ok(201) << ok(500) << ok(301);', p: 'ok is the function from the card. What does this print?', a: '100', w: ['101', '111', '010'], y: 'Only 201 is in the 2xx range.' },
        { fill: 'return status >= 200 && status < ___;', p: 'Accept every 2xx code', a: '300', w: ['299', '201', '400'], y: 'Codes 200 to 299 are the success family.' },
        { build: 'if (status == 404) { return std::nullopt; }', p: 'Return no value when the status is 404' }
      ] },
      { t: 'Calling an API with cpr', s: [
        { k: 'The cpr library', x: ['cpr is a popular C++ HTTP library built on curl, installed with vcpkg as cpr. cpr::Get sends a GET request and gives back a cpr::Response.'], c: '#include <cpr/cpr.h>\n// in main\ncpr::Response r = cpr::Get(cpr::Url{"https://api.example.com/pets"});\nstd::cout << r.status_code << "\\n" << r.text;\n// 200\n// [{"id": 1, "name": "Kodo"}]' },
        { q: 'Where is the body of the response?', a: 'r.text', w: ['r.status_code', 'r.url', 'r.body_code'], y: 'text holds the body as a string.' },
        { fill: 'cpr::Response r = cpr::___(cpr::Url{url});', p: 'Send a GET request', a: 'Get', w: ['Post', 'Fetch', 'Request'], y: 'cpr::Get sends a GET request.' },
        { k: 'Parameters and headers', x: ['cpr::Parameters adds query parameters, encoding them safely. cpr::Header adds headers. Pass them as extra arguments in any order.'], c: 'auto r = cpr::Get(cpr::Url{"https://api.example.com/pets"},\n  cpr::Parameters{{"species", "fox"}},\n  cpr::Header{{"Accept", "application/json"}});' },
        { q: 'Why use cpr::Parameters instead of gluing ?species= onto the URL by hand?', a: 'It encodes special characters safely', w: ['It makes the request faster', 'Hand-written URLs are not allowed', 'It sends a POST instead'], y: 'Spaces and symbols in values must be encoded. cpr does it for you.' },
        { k: 'Sending data and parsing the answer', x: ['cpr::Post sends a body. Send JSON with dump() and a Content-Type header. Parse the answer with json::parse after checking the status.'], c: 'json pet = {{"name", "Sam"}};\nauto r = cpr::Post(cpr::Url{"https://api.example.com/pets"},\n  cpr::Body{pet.dump()},\n  cpr::Header{{"Content-Type", "application/json"}});\nif (r.status_code == 201) {\n  json made = json::parse(r.text);\n  std::cout << made["id"];\n}' },
        { bug: ['auto r = cpr::Get(cpr::Url{url});', 'json j = json::parse(r.text);', 'if (r.status_code != 200) { return; }'], a: 1, y: 'The body is parsed before the status is checked. An error page may not be JSON. Check first.' },
        { tf: 'cpr::Body{pet.dump()} sends the json as text in the request body.', a: true, y: 'dump turns it into text, and Body sends that text.' },
        { match: [['cpr::Get', 'sends a GET'], ['cpr::Post', 'sends a POST'], ['cpr::Parameters', 'query parameters'], ['cpr::Header', 'headers'], ['r.status_code', 'how it went']] },
        { q: 'Which header tells the server the body is JSON?', a: 'Content-Type: application/json', w: ['Accept: text/html', 'Host: api.example.com', 'Status: 200'], y: 'Content-Type describes the body being sent.' },
        { build: 'json data = json::parse(r.text);', p: 'Parse the body of the response r into data' }
      ] },
      { t: 'Timeouts and failures', s: [
        { k: 'Networks fail', x: ['A server can be slow, down or unreachable. Without a time limit a request can hang for a long time. cpr::Timeout sets one, in milliseconds.'], c: 'auto r = cpr::Get(cpr::Url{"https://api.example.com/pets"},\n  cpr::Timeout{5000});' },
        { q: 'What does cpr::Timeout{5000} mean?', a: 'Give up after 5 seconds', w: ['Wait 5 seconds before sending', 'Retry 5000 times', 'Send 5000 bytes at most'], y: 'The value is in milliseconds, and 5000 ms is 5 seconds.' },
        { k: 'No response at all', x: ['If no response arrived, because of a timeout or no network, status_code is 0 and r.error.message explains. That is different from a 4xx or 5xx, where the server did answer.'], c: 'if (r.status_code == 0) {\n  std::cerr << "network error: " << r.error.message << "\\n";\n} else if (r.status_code >= 400) {\n  std::cerr << "server said " << r.status_code << "\\n";\n}' },
        { q: 'status_code is 0. What happened?', a: 'No response arrived at all', w: ['The server said OK', 'The body was empty', 'The page was not found'], y: 'Real HTTP codes start at 100. 0 means no answer came.' },
        { tf: 'A 500 response means the request never reached the server.', a: false, y: 'The server answered, to say it failed. That is not a network error.' },
        { k: 'Retrying with care', x: ['A failed request can be tried again, but only for errors that might pass: timeouts, 429 and 5xx. Wait longer between each try, such as 1, 2, then 4 seconds, called backoff.', 'Never retry a 400 or 404: it will fail the same way.'] },
        { q: 'Which response is worth retrying?', a: '503 Service Unavailable', w: ['404 Not Found', '400 Bad Request', '401 Unauthorized'], y: 'A busy or restarting server may answer next time. The others will not change.' },
        { out: 'int wait = 1;\nfor (int attempt = 1; attempt <= 4; attempt++) {\n  std::cout << wait << ";";\n  wait *= 2;\n}', a: '1;2;4;8;', w: ['1;2;3;4;', '2;4;8;16;', '1;1;1;1;'], y: 'The wait doubles after each try: that is backoff.' },
        { match: [['cpr::Timeout', 'a time limit'], ['status_code 0', 'no response arrived'], ['r.error.message', 'what went wrong'], ['backoff', 'longer waits between tries']] },
        { fill: 'auto r = cpr::Get(cpr::Url{url}, cpr::___{3000});', p: 'Give up after 3 seconds', a: 'Timeout', w: ['Wait', 'Delay', 'Limit'], y: 'cpr::Timeout sets the time limit.' },
        { build: 'if (r.status_code == 0) { return false; }', p: 'Return false when no response arrived' }
      ] }
    ] },
    { t: 'Databases', d: 'Storing data in SQLite from C++, safely and quickly.', lessons: [
      { t: 'SQLite and SQL', s: [
        { k: 'A database in a file', x: ['A database stores data in tables, like spreadsheets with fixed columns, and finds it fast. SQLite keeps a whole database in one file, with no server. It is in phones, browsers and countless apps.'] },
        { q: 'Where does SQLite keep its database?', a: 'In a single file', w: ['On a separate server', 'Only in memory', 'In the cloud'], y: 'That makes it easy to ship inside any program.' },
        { k: 'SQL: tables and rows', x: ['Databases are given commands in a language called SQL. CREATE TABLE makes a table and gives each column a type: INTEGER for whole numbers, TEXT for text. INSERT INTO adds a row: the columns, then the VALUES.', 'INTEGER PRIMARY KEY gives each row its own id, filled in by itself. Text goes in single quotes, and each command ends with ;.'], c: 'CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, age INTEGER);\nINSERT INTO pets (name, age) VALUES (\'Leo\', 4);\nINSERT INTO pets (name, age) VALUES (\'Sam\', 1);' },
        { tf: 'In SQL, a text value such as \'Leo\' goes in single quotes.', a: true, y: 'SQL text uses single quotes, unlike JSON, which uses double quotes.' },
        { k: 'SQL: reading and changing', x: ['SELECT reads columns from a table, and * means every column. WHERE keeps only the rows that match. ORDER BY sorts them. -- starts a comment.', 'UPDATE ... SET changes rows that exist, and DELETE FROM removes rows. Give both a WHERE, or they change every row.'], c: 'SELECT name FROM pets WHERE age > 2;   -- Leo\nSELECT name FROM pets ORDER BY age;    -- Sam, then Leo\nUPDATE pets SET age = 5 WHERE name = \'Leo\';\nDELETE FROM pets WHERE name = \'Sam\';' },
        { match: [['CREATE TABLE', 'makes a table'], ['INSERT', 'adds a row'], ['SELECT', 'reads rows'], ['WHERE', 'picks which rows']] },
        { q: 'After the two INSERTs, what does SELECT name FROM pets WHERE age < 3; give?', a: 'Sam', w: ['Leo', 'Leo and Sam', 'Nothing'], y: 'Only Sam, aged 1, is under 3.' },
        { q: 'Which command changes the age of a pet already in the table?', a: 'UPDATE pets SET age = 6 WHERE name = \'Sam\';', w: ['INSERT INTO pets (age) VALUES (6);', 'SELECT age = 6 FROM pets;', 'CREATE TABLE pets (age 6);'], y: 'UPDATE changes existing rows, and WHERE picks which one.' },
        { k: 'Opening from C++', x: ['SQLite\'s C library is used from C++ through <sqlite3.h>. sqlite3_open opens or creates the file. sqlite3_exec runs SQL when you need no rows back. Most calls return SQLITE_OK when they work.'], c: 'sqlite3* db = nullptr;\nif (sqlite3_open("shop.db", &db) != SQLITE_OK) {\n  std::cerr << sqlite3_errmsg(db);\n}\nsqlite3_exec(db, "CREATE TABLE IF NOT EXISTS pets (name TEXT, age INTEGER)",\n  nullptr, nullptr, nullptr);\nsqlite3_close(db);' },
        { q: 'What does sqlite3_errmsg(db) give?', a: 'A message saying what went wrong', w: ['The number of rows', 'The name of the file', 'The SQL that ran'], y: 'It explains the last error on that connection.' },
        { tf: 'Every sqlite3_open should be matched by a sqlite3_close.', a: true, y: 'Otherwise the connection leaks. Section 12 wraps it in a class with RAII.' },
        { fill: 'if (sqlite3_open("shop.db", &db) != ___)', p: 'Check the database opened', a: 'SQLITE_OK', w: ['0K', 'true', 'nullptr'], y: 'SQLITE_OK means it worked.' },
        { tf: 'sqlite3_exec suits SQL that returns no rows, such as CREATE TABLE.', a: true, y: 'Rows are read with prepared statements, in the next lessons.' },
        { build: 'SELECT name FROM pets WHERE age > 2;', p: 'Select the names of pets older than 2' }
      ] },
      { t: 'Prepared statements', s: [
        { k: 'Never glue input into SQL', x: ['Building SQL by joining in user text is dangerous. Text such as x\'; DROP TABLE pets; -- turns into extra commands. This is called SQL injection, and it is one of the most common security holes.'], c: 'std::string sql = "SELECT * FROM pets WHERE name = \'" + name + "\'";\n// if name is  x\'; DROP TABLE pets; --  the SQL now holds a second command' },
        { q: 'What is SQL injection?', a: 'Input that changes the SQL command itself', w: ['Adding rows very fast', 'A tool for writing SQL', 'A slow database query'], y: 'The input escapes from its quotes and becomes code.' },
        { k: 'Placeholders and binding', x: ['Write ? where values go, prepare the statement once, then bind the values. Values are never read as SQL, so injection cannot happen. Bind positions start at 1.'], c: 'sqlite3_stmt* stmt = nullptr;\nsqlite3_prepare_v2(db, "INSERT INTO pets (name, age) VALUES (?, ?)", -1, &stmt, nullptr);\nsqlite3_bind_text(stmt, 1, name.c_str(), -1, SQLITE_TRANSIENT);\nsqlite3_bind_int(stmt, 2, age);\nif (sqlite3_step(stmt) != SQLITE_DONE) { std::cerr << sqlite3_errmsg(db); }\nsqlite3_finalize(stmt);' },
        { q: 'Which position binds the first ? in the SQL?', a: '1', w: ['0', '-1', 'The name of the column'], y: 'Bind positions count from 1.' },
        { bug: ['sqlite3_prepare_v2(db, "INSERT INTO pets (name) VALUES (?)", -1, &stmt, nullptr);', 'sqlite3_bind_text(stmt, 0, name.c_str(), -1, SQLITE_TRANSIENT);', 'sqlite3_step(stmt);'], a: 1, y: 'The first ? is position 1, not 0.' },
        { k: 'step, reset and finalize', x: ['sqlite3_step runs the statement. SQLITE_DONE means it finished. sqlite3_reset lets you bind new values and run it again. sqlite3_finalize frees it when you are done.'] },
        { match: [['sqlite3_prepare_v2', 'compiles the SQL once'], ['sqlite3_bind_text', 'puts a value in a ?'], ['sqlite3_step', 'runs it'], ['sqlite3_finalize', 'frees the statement']] },
        { tf: 'With bound parameters, a name like Leo\'; DROP TABLE pets; -- is stored as plain text.', a: true, y: 'Bound values are data, never SQL.' },
        { fill: 'sqlite3_bind_int(stmt, 2, ___);', p: 'Bind the variable age to the second ?', a: 'age', w: ['"age"', '?', '1'], y: 'The value comes last: the variable age.' },
        { q: 'When is it fine to join user text straight into SQL?', a: 'Never: bind it instead', w: ['When the text is short', 'When it comes from a form', 'Only in SELECT'], y: 'Any text joined in can become SQL. Binding is always safe.' },
        { build: 'sqlite3_bind_int(stmt, 2, age);', p: 'Bind age to the second placeholder of stmt' }
      ] },
      { t: 'Reading rows', s: [
        { k: 'One row at a time', x: ['For a SELECT, each sqlite3_step moves to the next row and returns SQLITE_ROW. When the rows run out it returns SQLITE_DONE.'], c: 'sqlite3_prepare_v2(db, "SELECT name, age FROM pets ORDER BY age", -1, &stmt, nullptr);\nwhile (sqlite3_step(stmt) == SQLITE_ROW) {\n  // read the columns of this row\n}\nsqlite3_finalize(stmt);' },
        { q: 'What does sqlite3_step return when there is another row?', a: 'SQLITE_ROW', w: ['SQLITE_DONE', 'SQLITE_OK', 'true'], y: 'SQLITE_ROW means a row is ready to read.' },
        { k: 'Reading columns', x: ['sqlite3_column_int(stmt, i) reads a whole number. sqlite3_column_text gives text as unsigned characters, so cast it. Column numbers start at 0, unlike bind positions.', 'An empty cell, called NULL in SQL, gives back nullptr, so check before making a std::string from it.'], c: 'while (sqlite3_step(stmt) == SQLITE_ROW) {\n  auto name = reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0));\n  int age = sqlite3_column_int(stmt, 1);\n  std::cout << name << " " << age << "\\n";\n}\n// Sam 1\n// Leo 4' },
        { q: 'In SELECT name, age, which column number is age?', a: '1', w: ['0', '2', '-1'], y: 'Columns count from 0, so name is 0 and age is 1.' },
        { bug: ['while (sqlite3_step(stmt) == SQLITE_ROW) {', '  int age = sqlite3_column_int(stmt, 2);', '  total += age;', '}'], a: 1, y: 'With SELECT name, age, age is column 1. Column numbers start at 0.' },
        { k: 'Into your own types', x: ['Read each row into a struct and push it into a vector. The rest of the program then works with normal C++ values, not database calls.'], c: 'struct Pet { std::string name; int age; };\nstd::vector<Pet> pets;\nwhile (sqlite3_step(stmt) == SQLITE_ROW) {\n  pets.push_back({reinterpret_cast<const char*>(sqlite3_column_text(stmt, 0)),\n                  sqlite3_column_int(stmt, 1)});\n}' },
        { tf: 'Bind positions and column numbers both start at 0.', a: false, y: 'Binding starts at 1; columns start at 0. A classic slip.' },
        { match: [['SQLITE_ROW', 'a row is ready'], ['SQLITE_DONE', 'no more rows'], ['sqlite3_column_int', 'reads a number'], ['sqlite3_column_text', 'reads text']] },
        { fill: 'while (sqlite3_step(stmt) == ___) {', p: 'Loop while there is another row', a: 'SQLITE_ROW', w: ['SQLITE_DONE', 'SQLITE_OK', 'nullptr'], y: 'Each step that finds a row returns SQLITE_ROW.' },
        { q: 'What does sqlite3_step return when the rows run out?', a: 'SQLITE_DONE', w: ['SQLITE_ROW', 'SQLITE_OK', 'nullptr'], y: 'SQLITE_DONE means the statement has finished.' },
        { build: 'int age = sqlite3_column_int(stmt, 1);', p: 'Read column 1 of the current row as the int age' }
      ] },
      { t: 'Transactions', s: [
        { k: 'All or nothing', x: ['A transaction groups changes so they all happen or none do. Moving stock between two shops must not stop halfway. BEGIN starts one. COMMIT keeps the changes. ROLLBACK undoes them.'], c: 'BEGIN;\nUPDATE stock SET count = count - 5 WHERE shop = \'north\';\nUPDATE stock SET count = count + 5 WHERE shop = \'south\';\nCOMMIT;' },
        { q: 'The second UPDATE fails. What should the program do?', a: 'ROLLBACK, so the first change is undone too', w: ['COMMIT anyway', 'Run the first UPDATE again', 'Delete the table'], y: 'All or nothing: undo the half that worked.' },
        { match: [['BEGIN', 'starts a transaction'], ['COMMIT', 'keeps all the changes'], ['ROLLBACK', 'undoes all the changes'], ['transaction', 'all or nothing']] },
        { k: 'From C++', x: ['Run BEGIN with sqlite3_exec, do the work, then COMMIT. If anything fails, ROLLBACK. An exception in the middle must still roll back, which is a job for RAII.'], c: 'sqlite3_exec(db, "BEGIN", nullptr, nullptr, nullptr);\nbool ok = move_stock(db, "north", "south", 5);\nif (ok) { sqlite3_exec(db, "COMMIT", nullptr, nullptr, nullptr); }\nelse { sqlite3_exec(db, "ROLLBACK", nullptr, nullptr, nullptr); }' },
        { tf: 'If an exception skips the ROLLBACK line, the transaction is still left open.', a: true, y: 'That is why many wrappers roll back in a destructor unless commit was called.' },
        { k: 'Faster too', x: ['SQLite saves to disk safely at every commit. Outside a transaction each INSERT is its own commit. Wrapping 10000 inserts in one transaction can make them hundreds of times faster.'] },
        { q: 'Why are 10000 inserts much faster inside one transaction?', a: 'The work is saved to disk once, not 10000 times', w: ['SQLite skips checking the data', 'The inserts run in parallel', 'Transactions use less memory'], y: 'Each commit waits for the disk. One commit means one wait.' },
        { q: 'Which code shape fits a transaction wrapper class?', a: 'BEGIN in the constructor, ROLLBACK in the destructor unless commit() was called', w: ['COMMIT in the constructor', 'ROLLBACK in commit()', 'BEGIN in the destructor'], y: 'Then an exception always rolls back, by RAII.' },
        { fill: 'sqlite3_exec(db, "___", nullptr, nullptr, nullptr);', p: 'Start a transaction', a: 'BEGIN', w: ['COMMIT', 'START', 'OPEN'], y: 'BEGIN starts a transaction.' },
        { tf: 'COMMIT undoes the changes made since BEGIN.', a: false, y: 'COMMIT keeps them. ROLLBACK undoes them.' },
        { build: 'sqlite3_exec(db, "COMMIT", nullptr, nullptr, nullptr);', p: 'Commit the transaction on db' }
      ] }
    ] },
    { t: 'Command line tools', d: 'Arguments, flags, exit codes and files and folders with std::filesystem.', lessons: [
      { t: 'argc and argv', s: [
        { k: 'Arguments from the shell', x: ['Command line tools get their input as words after the program\'s name. main can take them: argc is how many words there are, and argv holds them.', 'argv[0] is the program\'s own name, so argc is at least 1.'], c: 'int main(int argc, char* argv[]) {\n  std::cout << argc << " " << argv[1];\n}\n// $ ./app hello\n// 2 hello' },
        { q: 'The program is run as ./app a b c. What is argc?', a: '4', w: ['3', '1', '0'], y: 'The program name counts, plus three words.' },
        { q: 'The program is run as ./app report.txt. What is argv[0]?', a: 'The program\'s name, ./app', w: ['report.txt', 'Nothing', '1'], y: 'argv[0] holds the name the program was run with.' },
        { k: 'Check before reading', x: ['Reading argv[1] when no word was given reads past the end: undefined behaviour. Check argc first, and print a usage line to std::cerr if something is missing.'], c: 'int main(int argc, char* argv[]) {\n  if (argc < 2) {\n    std::cerr << "usage: app <file>\\n";\n    return 1;\n  }\n  std::cout << "reading " << argv[1];\n}' },
        { bug: ['int main(int argc, char* argv[]) {', '  std::string file = argv[1];', '  if (argc < 2) { return 1; }', '}'], a: 1, y: 'argv[1] is read before argc is checked. Check first.' },
        { tf: 'A usage message belongs on std::cerr.', a: true, y: 'Errors and help go to the error stream, keeping std::cout for real output.' },
        { k: 'Into strings', x: ['argv holds C strings. Copy them into a vector of std::string to use them comfortably.'], c: 'int main(int argc, char* argv[]) {\n  std::vector<std::string> args(argv + 1, argv + argc);\n  for (const auto& a : args) { std::cout << "[" << a << "]"; }\n}\n// $ ./app red green\n// [red][green]' },
        { q: 'With args made as in the card, what is args.size() for ./app x y z?', a: '3', w: ['4', '2', '1'], y: 'argv + 1 skips the program\'s name.' },
        { match: [['argc', 'how many words'], ['argv[0]', 'the program\'s name'], ['argv[1]', 'the first real argument'], ['usage message', 'tells the user how to run it']] },
        { fill: 'int main(int argc, char* ___[])', p: 'Complete main so it receives the arguments', a: 'argv', w: ['args', 'argc', 'main'], y: 'By custom the array is called argv.' },
        { build: 'int main(int argc, char* argv[])', p: 'Write the first line of a main that takes arguments' }
      ] },
      { t: 'Flags and options', s: [
        { k: 'Flags', x: ['A flag switches something on, such as --verbose or -v. Loop over the arguments and compare each one.'], c: 'bool verbose = false;\nstd::vector<std::string> args = {"--verbose", "data.txt"};\nfor (const auto& a : args) {\n  if (a == "--verbose" || a == "-v") { verbose = true; }\n}\nstd::cout << verbose;', o: '1' },
        { out: 'bool quiet = false;\nstd::vector<std::string> args = {"-v", "in.txt"};\nfor (const auto& a : args) {\n  if (a == "--quiet" || a == "-q") { quiet = true; }\n}\nstd::cout << quiet;', a: '0', w: ['1', '-v', 'in.txt'], y: 'Neither --quiet nor -q was given.' },
        { k: 'Options with a value', x: ['An option such as -o out.txt takes the next word as its value. Check there is a next word before reading it. Words that are not options are often called positional arguments.', 'size_t is the whole number type that size() gives back; it is never negative. args[++i] moves i on to the next word, then reads it.'], c: 'std::vector<std::string> args = {"in.txt", "-o", "out.txt"};\nstd::string output = "result.txt";\nstd::vector<std::string> files;\nfor (size_t i = 0; i < args.size(); i++) {\n  if (args[i] == "-o" && i + 1 < args.size()) { output = args[++i]; }\n  else { files.push_back(args[i]); }\n}\nstd::cout << output << " " << files.size();', o: 'out.txt 1' },
        { out: 'std::vector<std::string> args = {"a.txt", "b.txt"};\nstd::string output = "result.txt";\nstd::vector<std::string> files;\nfor (size_t i = 0; i < args.size(); i++) {\n  if (args[i] == "-o" && i + 1 < args.size()) { output = args[++i]; }\n  else { files.push_back(args[i]); }\n}\nstd::cout << output << " " << files.size();', a: 'result.txt 2', w: ['a.txt 1', 'b.txt 1', 'result.txt 0'], y: 'No -o, so output keeps its default and both words are files.' },
        { q: 'Why check i + 1 < args.size() before reading the value of -o?', a: '-o might be the last word, with no value after it', w: ['To skip the first file', 'Because args starts at 1', 'To make -o optional'], y: 'Reading past the end of the vector is a bug.' },
        { k: 'Libraries for this', x: ['Real tools often use a library such as CLI11 or cxxopts. You list the options once, and it parses them, checks them and writes --help for you.'], c: 'CLI::App app{"Counts words"};\nstd::string file;\nbool verbose = false;\napp.add_option("file", file, "File to read")->required();\napp.add_flag("-v,--verbose", verbose, "Say more");\nCLI11_PARSE(app, argc, argv);' },
        { tf: 'A library like CLI11 can write the --help text for you.', a: true, y: 'It knows every option and its description.' },
        { match: [['--verbose', 'a flag'], ['-o out.txt', 'an option with a value'], ['in.txt', 'a positional argument'], ['CLI11', 'a library that parses arguments']] },
        { fill: 'if (a == "--verbose" ___ a == "-v")', p: 'Accept the long or the short form', a: '||', w: ['&&', '|', 'or else'], y: '|| means either one is enough.' },
        { q: 'In app -o out.txt in.txt, which word is a positional argument?', a: 'in.txt', w: ['-o', 'out.txt', 'app'], y: 'out.txt belongs to -o. in.txt stands on its own.' },
        { build: 'if (a == "-v") { verbose = true; }', p: 'Turn verbose on when a is -v' }
      ] },
      { t: 'Exit codes', s: [
        { k: 'How a program says how it went', x: ['The number main returns is the exit code. 0 means success. Anything else means failure, and tools may use different numbers for different problems.', 'EXIT_SUCCESS and EXIT_FAILURE, from <cstdlib>, name the usual two.'], c: 'int main(int argc, char* argv[]) {\n  if (argc < 2) {\n    std::cerr << "usage: app <file>\\n";\n    return EXIT_FAILURE;\n  }\n  return EXIT_SUCCESS;\n}' },
        { q: 'Which exit code means success?', a: '0', w: ['1', '-1', '200'], y: 'By long custom, 0 is success and anything else is failure.' },
        { tf: 'If main ends without a return, it returns 0.', a: true, y: 'main is special: falling off its end means success.' },
        { k: 'The shell reads it', x: ['In a shell, $? holds the last exit code. && runs the next command only if the first succeeded. Scripts and build servers rely on this.'], c: '$ ./app\nusage: app <file>\n$ echo $?\n1\n$ ./app notes.txt && echo "all good"\nall good' },
        { q: 'In ./app data.txt && echo done, when is done printed?', a: 'Only if app exits with 0', w: ['Always', 'Only if app fails', 'Before app runs'], y: '&& runs the second command only after a success.' },
        { k: 'Errors to the top', x: ['A clean pattern: do the work in functions that throw, catch in main, print the message to std::cerr, and return a failure code.'], c: 'int main(int argc, char* argv[]) {\n  try {\n    run(argc, argv);\n  } catch (const std::exception& e) {\n    std::cerr << "error: " << e.what() << "\\n";\n    return 1;\n  }\n}' },
        { bug: ['int main() {', '  try { run(); }', '  catch (const std::exception& e) {', '    std::cerr << e.what();', '    return 0;', '  }', '}'], a: 4, y: 'An error must not report success. Return a non-zero code.' },
        { match: [['0', 'success'], ['non-zero', 'failure'], ['$?', 'the last exit code in a shell'], ['&&', 'run next only on success']] },
        { fill: 'return ___;', p: 'Report failure from main by its standard name', a: 'EXIT_FAILURE', w: ['EXIT_SUCCESS', '0', 'true'], y: 'EXIT_FAILURE is the standard failure code.' },
        { tf: 'Build servers use exit codes to tell whether a step failed.', a: true, y: 'A non-zero code stops the build and marks it failed.' },
        { build: 'std::cerr << "error: " << e.what() << "\\n";', p: 'Print error: and the exception\'s message to the error stream' }
      ] },
      { t: 'std::filesystem', s: [
        { k: 'Paths', x: ['std::filesystem, from <filesystem>, works with files and folders on every system. A short name is usual: namespace fs = std::filesystem;. A fs::path knows its parts.'], c: 'namespace fs = std::filesystem;\nfs::path p = "notes/todo.txt";\nstd::cout << p.filename().string() << " " << p.stem().string()\n          << " " << p.extension().string();', o: 'todo.txt todo .txt' },
        { out: 'namespace fs = std::filesystem;\nfs::path p = "photos/cat.jpeg";\nstd::cout << p.extension().string() << p.parent_path().string();', a: '.jpegphotos', w: ['jpegphotos', '.jpeg photos', 'cat.jpegphotos'], y: 'The extension keeps its dot, and the parent is the folder.' },
        { out: 'namespace fs = std::filesystem;\nstd::cout << fs::path("a.txt");', a: '"a.txt"', w: ['a.txt', 'path', '"a"'], y: 'Printing a path itself adds quotes. Use .string() for plain text.' },
        { k: 'Joining paths', x: ['The / operator joins paths with the right separator for the system: a slash on Linux and macOS, a backslash on Windows. Never glue paths together with + by hand.'], c: 'fs::path dir = "data";\nfs::path file = dir / "pets" / "list.txt";' },
        { q: 'Why join paths with / rather than with string +?', a: 'It uses the right separator for the system', w: ['+ does not work on strings', 'It makes the file at once', 'It checks the file exists'], y: 'Windows and Linux separate folders differently. fs::path handles both.' },
        { k: 'Asking the disk', x: ['fs::exists checks a path. fs::create_directories makes a folder and any parents. fs::file_size gives a size in bytes. fs::directory_iterator lists a folder, in no fixed order.'], c: 'namespace fs = std::filesystem;\nfs::create_directories("demo/out");\nstd::ofstream("demo/out/a.txt") << "hello";\nstd::cout << fs::exists("demo/out/a.txt") << " " << fs::file_size("demo/out/a.txt");', o: '1 5' },
        { out: 'namespace fs = std::filesystem;\nfs::create_directories("demo/logs");\nstd::cout << fs::exists("demo/logs") << fs::exists("demo/nothing");', a: '10', w: ['11', '01', '00'], y: 'The first folder was just made. The second was never made.' },
        { tf: 'fs::directory_iterator lists files in alphabetical order.', a: false, y: 'The order is not fixed. Sort the names yourself if order matters.' },
        { match: [['filename()', 'the last part, with extension'], ['stem()', 'the name without extension'], ['extension()', 'the dot and ending'], ['parent_path()', 'the folder it is in']] },
        { fill: 'std::cout << p.filename().___();', p: 'Print the file name as plain text, without quotes', a: 'string', w: ['name', 'text', 'print'], y: '.string() gives a std::string, printed without quotes.' },
        { build: 'fs::path file = dir / "list.txt";', p: 'Join dir and list.txt into the path file' }
      ] }
    ] },
    { t: 'Time, validation and secrets', d: 'Clocks, durations and dates, checking input, and keeping secrets out of code.', lessons: [
      { t: 'Durations and clocks', s: [
        { k: 'Duration literals', x: ['With using namespace std::chrono_literals; you can write 2h, 30min, 15s and 250ms. Adding them gives a duration in the finer unit. In C++20, << prints a duration with its unit.'], c: 'using namespace std::chrono_literals;\nauto t = 1h + 30min;\nstd::cout << t.count() << " " << t;', o: '90 90min' },
        { out: 'using namespace std::chrono_literals;\nauto t = 2min + 30s;\nstd::cout << t.count();', a: '150', w: ['2.5', '32', '230'], y: 'Two minutes and thirty seconds is 150 seconds.' },
        { out: 'using namespace std::chrono_literals;\nauto m = std::chrono::duration_cast<std::chrono::minutes>(150s);\nstd::cout << m;', a: '2min', w: ['2.5min', '150s', '3min'], y: 'Casting to whole minutes drops the 30 seconds left over.' },
        { k: 'Two clocks', x: ['steady_clock measures how long something takes; it never jumps. system_clock tells the real date and time, which can be changed by the user or the network. Use each only for its job.'] },
        { q: 'Which clock should a timeout use?', a: 'steady_clock', w: ['system_clock', 'Either, they are the same', 'Neither, use a loop count'], y: 'If the computer\'s time changes, system_clock jumps. steady_clock does not.' },
        { q: 'Which clock gives today\'s date?', a: 'system_clock', w: ['steady_clock', 'high_resolution_clock only', 'Neither'], y: 'system_clock is tied to the real calendar time.' },
        { k: 'Durations as parameters', x: ['Take a std::chrono duration, not a bare int, for anything timed. A call such as wait_for_server(120) leaves a reader asking 120 what? With a duration the caller writes the unit, and units convert by themselves.'], c: 'void wait_for_server(std::chrono::seconds limit);\nwait_for_server(2min);   // fine: becomes 120s' },
        { tf: 'wait_for_server(2min) works when the parameter is std::chrono::seconds.', a: true, y: 'Minutes convert to seconds exactly, so no cast is needed.' },
        { match: [['2h', 'two hours'], ['30min', 'thirty minutes'], ['250ms', 'a quarter of a second'], ['steady_clock', 'for measuring time taken']] },
        { fill: 'using namespace std::___;', p: 'Allow literals such as 30min and 2h', a: 'chrono_literals', w: ['chrono', 'literals_time', 'durations'], y: 'The literals live in std::chrono_literals.' },
        { build: 'auto t = 1h + 30min;', p: 'Make t one hour and thirty minutes' }
      ] },
      { t: 'Dates', s: [
        { k: 'Calendar dates', x: ['C++20 added dates to <chrono>. year_month_day holds a date, written with / between the parts. It prints as year-month-day, the ISO format.'], c: 'using namespace std::chrono;\nyear_month_day d = 2026y / March / 14;\nstd::cout << d << " " << weekday{sys_days{d}};', o: '2026-03-14 Sat' },
        { out: 'using namespace std::chrono;\nyear_month_day d = 2026y / December / 5;\nstd::cout << d;', a: '2026-12-05', w: ['5/12/2026', '2026-12-5', '05-12-2026'], y: 'The ISO format pads month and day to two digits.' },
        { q: 'Why is the ISO format year-month-day popular in data?', a: 'It is clear worldwide and sorts in date order as text', w: ['It is shorter than other formats', 'C++ cannot print any other', 'It hides the year'], y: '2026-03-14 means the same everywhere and sorts correctly.' },
        { k: 'Date arithmetic', x: ['sys_days turns a date into a count of days, so you can add days or subtract dates. Turn the result back with year_month_day{...}. .ok() says whether a date is real.'], c: 'using namespace std::chrono;\nyear_month_day d = 2026y / March / 14;\nyear_month_day later{sys_days{d} + days{20}};\nstd::cout << later << " " << (2026y / February / 30).ok();', o: '2026-04-03 0' },
        { out: 'using namespace std::chrono;\nauto gap = sys_days{2026y / March / 10} - sys_days{2026y / March / 1};\nstd::cout << gap.count();', a: '9', w: ['10', '1', '8'], y: 'From the 1st to the 10th is 9 days.' },
        { tf: '2026y / February / 30 is a date that .ok() accepts.', a: false, y: 'February never has 30 days, so ok() is false.' },
        { k: 'Formatting and time zones', x: ['std::format takes date patterns: %d day, %m month, %Y year. Time zones, in C++20 as std::chrono::zoned_time, turn a moment into a local time. Store times in UTC and convert only for display.'], c: 'using namespace std::chrono;\nyear_month_day d = 2026y / March / 14;\nstd::cout << std::format("{:%d/%m/%Y}", d);', o: '14/03/2026' },
        { out: 'using namespace std::chrono;\nyear_month_day d = 2026y / July / 4;\nstd::cout << std::format("{:%Y.%m.%d}", d);', a: '2026.07.04', w: ['2026.7.4', '04.07.2026', '2026-07-04'], y: 'The pattern puts the year first, joined by dots, with padded parts.' },
        { match: [['year_month_day', 'a calendar date'], ['sys_days', 'a date as a count of days'], ['.ok()', 'is it a real date?'], ['%Y', 'the year in a format']] },
        { q: 'How should a program store times to avoid time zone trouble?', a: 'In UTC, turning them into local time only to show them', w: ['In the local time of the server', 'In the local time of each user', 'As text in any format'], y: 'UTC never changes with seasons or places.' },
        { build: 'year_month_day d = 2026y / March / 14;', p: 'Make the date 14 March 2026 in d' }
      ] },
      { t: 'Validating input', s: [
        { k: 'Never trust input', x: ['Anything from outside, typed, read from a file or sent over the network, may be wrong, empty, huge or hostile. Check it where it enters the program, then let the rest of the code trust it.'] },
        { q: 'Where is the best place to check input?', a: 'Where it enters the program', w: ['Deep inside every function', 'Only in the tests', 'Nowhere, trust the user'], y: 'Check once at the edge, and the inside can rely on good data.' },
        { k: 'std::from_chars', x: ['std::from_chars, from <charconv>, reads a number from text and reports how it went, without throwing. It stops at the first character that is not part of the number.', 'Check both the error code and that it read all the text. ec is std::errc() when all went well, std::errc::invalid_argument when no number was found, and std::errc::result_out_of_range when it is too big for the type.'], c: 'std::string s = "42x";\nint n = 0;\nauto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), n);\nstd::cout << n << " " << (ec == std::errc()) << " " << (ptr == s.data() + s.size());', o: '42 1 0' },
        { out: 'std::string s = "abc";\nint n = 7;\nauto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), n);\nstd::cout << n << (ec == std::errc::invalid_argument);', a: '71', w: ['01', '70', 'abc1'], y: 'No number was found, so n is left alone and the error is invalid_argument.' },
        { q: 'Why check that ptr reached the end of the text?', a: 'Otherwise 42x would be accepted as 42', w: ['ptr is the number itself', 'from_chars needs it to run', 'To find the length of the number'], y: 'ec is fine for 42x. Only ptr shows the x was left over.' },
        { k: 'Rules and ranges', x: ['A number can parse and still be wrong: an age of -3 or 900. Check ranges, lengths and allowed characters, and say clearly what was wrong.'], c: 'std::optional<int> parse_age(const std::string& s) {\n  int n = 0;\n  auto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), n);\n  if (ec != std::errc() || ptr != s.data() + s.size()) { return std::nullopt; }\n  if (n < 0 || n > 150) { return std::nullopt; }\n  return n;\n}\n// in main\nstd::cout << parse_age("36").value_or(-1) << " " << parse_age("900").value_or(-1);', o: '36 -1' },
        { out: 'std::cout << parse_age("7a").value_or(-1) << " " << parse_age("150").value_or(-1);', p: 'parse_age is the function from the card. What does this print?', a: '-1 150', w: ['7 150', '-1 -1', '7 -1'], y: '7a has a leftover letter. 150 is inside the allowed range.' },
        { bug: ['int n = 0;', 'auto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), n);', 'if (n < 0) { return std::nullopt; }', 'return n;'], a: 2, y: 'ec and ptr are never checked, so bad text becomes 0. Check them first.' },
        { match: [['std::from_chars', 'reads a number without throwing'], ['std::errc()', 'no error'], ['invalid_argument', 'no number found'], ['result_out_of_range', 'too big for the type']] },
        { tf: 'std::from_chars throws an exception when the text is not a number.', a: false, y: 'It never throws. It reports through ec instead.' },
        { build: 'if (n > 150) { return std::nullopt; }', p: 'Refuse ages above 150' }
      ] },
      { t: 'Secrets and settings', s: [
        { k: 'Secrets do not belong in code', x: ['API keys, passwords and tokens must never be written in source code. Code is copied, shared and kept in version control for ever, so a secret there is a secret leaked.', 'Version control, usually Git, saves every version of a project. Each saved version is called a commit, and old commits stay readable.'] },
        { tf: 'A secret removed from code in a later commit is safe again.', a: false, y: 'Version control keeps the old commit. Treat the secret as leaked and replace it.' },
        { k: 'Environment variables', x: ['A common way to pass a secret is an environment variable, set outside the program. std::getenv, from <cstdlib>, reads one. It returns nullptr when the variable is not set.'], c: 'const char* key = std::getenv("SHOP_API_KEY");\nif (key == nullptr) {\n  std::cerr << "SHOP_API_KEY is not set\\n";\n  return 1;\n}\nstd::string api_key = key;' },
        { q: 'What does std::getenv return for a variable that is not set?', a: 'nullptr', w: ['An empty string', '0 as text', 'It throws an exception'], y: 'Always check for nullptr before using the result.' },
        { bug: ['const char* key = std::getenv("API_KEY");', 'std::string api_key = key;', 'if (api_key.empty()) { return 1; }'], a: 1, y: 'If API_KEY is not set, key is nullptr, and making a string from it is undefined behaviour. Check for nullptr first.' },
        { k: 'Keeping secrets safe', x: ['Keep local secrets in a .env file listed in .gitignore, the file that tells Git which files never to save, or in a proper secret store. Never print or log a secret, not even in an error message.', 'Settings that are not secret, such as a port or a folder, can live in a config file in the project.'] },
        { q: 'An API call fails. What should the log line contain?', a: 'The status code and which call failed, but not the key', w: ['The full API key', 'The first half of the key', 'The key, encoded in base64'], y: 'Logs are read by many people and kept a long time.' },
        { match: [['API key', 'a secret: keep it out of code'], ['std::getenv', 'reads an environment variable'], ['.gitignore', 'keeps files out of version control'], ['config file', 'settings that are not secret']] },
        { fill: 'const char* key = std::___("SHOP_API_KEY");', p: 'Read the SHOP_API_KEY environment variable', a: 'getenv', w: ['getkey', 'environ', 'secret'], y: 'std::getenv reads an environment variable.' },
        { tf: 'A port number for the server is a fine thing to keep in a config file in the project.', a: true, y: 'It is a setting, not a secret.' },
        { build: 'if (key == nullptr) { return 1; }', p: 'Stop with a failure code if key was not set' }
      ] }
    ] }
  ]
});

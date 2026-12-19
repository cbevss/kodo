'use strict';
K.section('rust', {
  t: 'The outside world', d: 'JSON, HTTP, databases, command line tools, time, validation and secrets.',
  units: [
    { t: 'JSON with serde', d: 'Turning Rust values into JSON and back.', lessons: [
      { t: 'Serialize', s: [
        { k: 'JSON', x: ['JSON is the text format most web services use. Objects sit in curly brackets as "key": value pairs, lists sit in square brackets, and values are numbers, text in double quotes, true, false or null.'], c: '{"name": "Kodo", "age": 3, "tags": ["fox", "red"], "owner": null}' },
        { q: 'In the JSON above, what is "tags"?', a: 'A list of two pieces of text', w: ['An object', 'A number', 'null'], y: 'Square brackets hold a list.' },
        { k: 'serde', x: ['serde is the crate almost every Rust program uses to turn values into formats and back. Derive Serialize to turn a value into JSON. serde_json is the JSON part.'], c: '[dependencies]\nserde = { version = "1", features = ["derive"] }\nserde_json = "1"' },
        { type: 'cargo add serde --features derive', p: 'Add serde with its derive feature' },
        { k: 'to_string', x: ['serde_json::to_string gives compact JSON text, inside a Result. to_string_pretty spreads it over lines with indents, for people to read.'], c: 'use serde::Serialize;\n#[derive(Serialize)]\nstruct Pet { name: String, age: u8 }\nlet p = Pet { name: String::from("Kodo"), age: 3 };\nlet json = serde_json::to_string(&p).unwrap();\nprintln!("{}", json); // {"name":"Kodo","age":3}' },
        { q: 'What does to_string give for Pet { name: "Mia", age: 5 }?', a: '{"name":"Mia","age":5}', w: ['Pet { name: "Mia", age: 5 }', '{name: Mia, age: 5}', '["Mia", 5]'], y: 'The field names become keys in compact JSON.' },
        { fill: '#[derive(___)]\nstruct Pet { name: String, age: u8 }', p: 'Let Pet be turned into JSON', a: 'Serialize', w: ['Debug', 'Deserialize', 'Display'], y: 'Serialize writes a value out.' },
        { bug: ['struct Pet { name: String }', 'let p = Pet { name: String::from("Kodo") };', 'let json = serde_json::to_string(&p).unwrap();'], a: 0, y: 'Pet needs #[derive(Serialize)] above it.' },
        { tf: 'Field names of the struct become the keys in the JSON.', a: true, y: 'serde uses the field names unless told otherwise.' },
        { match: [['{ }', 'a JSON object'], ['[ ]', 'a JSON list'], ['to_string', 'compact JSON'], ['to_string_pretty', 'JSON for people to read']] },
        { build: 'let json = serde_json::to_string(&p)?;', p: 'Turn p into JSON text, passing any error on' }
      ] },
      { t: 'Deserialize', s: [
        { k: 'Reading JSON', x: ['Derive Deserialize, then serde_json::from_str turns JSON text into your type. Write the type you want, and serde checks every field.', 'r#"..."# is a raw string: double quotes inside it need no backslashes.'], c: 'use serde::Deserialize;\n#[derive(Deserialize, Debug)]\nstruct Pet { name: String, age: u8 }\nlet text = r#"{"name": "Kodo", "age": 3}"#;\nlet p: Pet = serde_json::from_str(text).unwrap();\nprintln!("{:?}", p); // Pet { name: "Kodo", age: 3 }' },
        { q: 'What is r#"..."# in the example?', a: 'A raw string, so the double quotes inside need no backslashes', w: ['A comment', 'A regular expression', 'A macro'], y: 'Raw strings take the text exactly as written.' },
        { fill: 'let p: Pet = serde_json::___(text)?;', p: 'Turn JSON text into a Pet', a: 'from_str', w: ['to_string', 'parse', 'read'], y: 'from_str reads JSON text into the type you name.' },
        { k: 'Bad data gives an Err', x: ['If the JSON is broken, a field is missing, or a value has the wrong type, from_str gives back an Err that says what went wrong and where.'], c: 'let r: Result<Pet, _> = serde_json::from_str(r#"{"name": "Kodo"}"#);\nif let Err(e) = r { println!("{}", e); }\n// missing field `age` at line 1 column 16' },
        { q: 'The JSON has "age": "three". What does from_str give for a Pet with age: u8?', a: 'An Err saying the type is wrong', w: ['A Pet with age 3', 'A Pet with age 0', 'A panic'], y: 'Text is not a u8, so serde refuses it.' },
        { tf: 'It is fine to unwrap from_str on JSON that came from the internet.', a: false, y: 'Outside data can be anything. Handle the Err instead.' },
        { k: 'Optional and nested fields', x: ['An Option field may be missing or null in the JSON, and becomes None. Fields can be Vecs and other structs, so whole nested documents map onto types.'], c: '#[derive(Deserialize)]\nstruct Order {\n    id: u32,\n    items: Vec<Item>,\n    note: Option<String>,\n}' },
        { q: 'The JSON for an Order has no "note" key. What is note?', a: 'None', w: ['An empty String', 'An Err', 'The text null'], y: 'A missing Option field becomes None.' },
        { bug: ['#[derive(Serialize)]', 'struct Pet { name: String }', 'let p: Pet = serde_json::from_str(r#"{"name": "Kodo"}"#)?;'], a: 0, y: 'Reading needs Deserialize, not only Serialize.' },
        { match: [['Deserialize', 'read into a type'], ['from_str', 'JSON text to a value'], ['Option<T> field', 'may be missing'], ['Vec<T> field', 'a JSON list']] },
        { build: 'let p: Pet = serde_json::from_str(text)?;', p: 'Read a Pet from the JSON in text, passing errors on' }
      ] },
      { t: 'Shaping the JSON', s: [
        { k: 'Renaming fields', x: ['JSON from other systems often uses names that are not Rust style. #[serde(rename = "...")] on a field maps one name. rename_all on the struct maps them all, such as "camelCase".'], c: '#[derive(Serialize, Deserialize)]\n#[serde(rename_all = "camelCase")]\nstruct User {\n    first_name: String,\n    #[serde(rename = "e-mail")]\n    email: String,\n}' },
        { q: 'With rename_all = "camelCase", what key does first_name use?', a: 'firstName', w: ['first_name', 'FirstName', 'first-name'], y: 'camelCase joins words and capitalises all but the first.' },
        { q: 'In the example, what key does email use?', a: 'e-mail', w: ['email', 'eMail', 'Email'], y: 'A field\'s own rename wins.' },
        { k: 'Defaults and skipping', x: ['#[serde(default)] fills a missing field with its Default value. skip_serializing_if = "Option::is_none" leaves a None field out of the JSON instead of writing null.'], c: '#[derive(Serialize, Deserialize)]\nstruct Settings {\n    #[serde(default)]\n    volume: u8,\n    #[serde(skip_serializing_if = "Option::is_none")]\n    theme: Option<String>,\n}' },
        { q: 'The JSON has no "volume". What does volume become?', a: '0', w: ['None', 'An Err', '100'], y: '#[serde(default)] uses u8\'s default, 0.' },
        { tf: 'With skip_serializing_if = "Option::is_none", a None theme is written as "theme": null.', a: false, y: 'It is left out of the JSON altogether.' },
        { k: 'Enums', x: ['Enums can be read and written too. A plain variant such as Status::Done becomes the text "Done", and rename_all = "lowercase" makes it "done".'], c: '#[derive(Serialize, Deserialize)]\n#[serde(rename_all = "lowercase")]\nenum Status { Open, Done }' },
        { fill: '#[serde(___ = "camelCase")]\nstruct User { first_name: String }', a: 'rename_all', w: ['rename', 'case', 'style'], y: 'rename_all applies to every field.' },
        { match: [['rename = "x"', 'one field\'s key'], ['rename_all = "camelCase"', 'every key'], ['default', 'missing field gets Default'], ['skip_serializing_if', 'leave a field out']] },
        { q: 'Which attribute fills a missing count field with 0?', a: '#[serde(default)]', w: ['#[serde(rename = "0")]', '#[serde(rename_all = "lowercase")]', '#[derive(Default)] alone'], y: 'default uses the type\'s Default value when the key is missing.' },
        { build: '#[serde(rename_all = "camelCase")]', p: 'Make every field use camelCase keys' }
      ] },
      { t: 'Untyped JSON', s: [
        { k: 'serde_json::Value', x: ['Sometimes you do not know the shape, or only need one value. serde_json::Value holds any JSON. Index it with ["key"] and turn parts into Rust values with as_str, as_i64 and friends, which give Options.'], c: 'let v: serde_json::Value = serde_json::from_str(r#"{"name": "Kodo", "age": 3}"#)?;\nprintln!("{:?}", v["name"].as_str()); // Some("Kodo")\nprintln!("{:?}", v["age"].as_i64());  // Some(3)\nprintln!("{:?}", v["nope"].as_str()); // None' },
        { q: 'What does v["age"].as_str() give when age is the number 3?', a: 'None', w: ['Some("3")', 'Some(3)', 'A panic'], y: 'It is a number, not text, so as_str gives None.' },
        { q: 'What does indexing a Value with a missing key give?', a: 'Null, so as_str and friends give None', w: ['A panic', 'An empty String', 'An Err'], y: 'Indexing a Value never panics; a missing key is Null.' },
        { k: 'json!', x: ['The json! macro builds a Value with JSON-like syntax, and can put Rust variables inside.'], c: 'use serde_json::json;\nlet name = "Mia";\nlet body = json!({ "name": name, "tags": ["new"] });\nprintln!("{}", body); // {"name":"Mia","tags":["new"]}' },
        { fill: 'let body = ___!({ "name": name });', a: 'json', w: ['vec', 'format', 'serde'], y: 'json! builds a serde_json::Value.' },
        { k: 'Typed when you can', x: ['Prefer typed structs for data you use a lot: the compiler then checks every field name. Use Value for quick looks, or for parts whose shape really varies.'] },
        { tf: 'Typed structs catch a misspelt field name when compiling, but Value indexing does not.', a: true, y: 'v["nmae"] just gives Null, silently.' },
        { bug: ['let v: serde_json::Value = serde_json::from_str(text)?;', 'let name: &str = v["name"].as_str();'], a: 1, y: 'as_str gives an Option<&str>. Handle the None, for example with unwrap_or("").' },
        { match: [['Value', 'any JSON'], ['v["key"]', 'look up a key'], ['as_i64()', 'Option of a number'], ['json!', 'build JSON in code']] },
        { q: 'Which is the better choice for a config file your program reads on every start?', a: 'A typed struct that derives Deserialize', w: ['serde_json::Value', 'A String searched by hand', 'json!'], y: 'Data you use a lot should be typed, so the compiler checks it.' },
        { build: 'v["name"].as_str().unwrap_or("")', p: 'Get the name text from v, or empty text if it is not there' }
      ] }
    ] },
    { t: 'HTTP', d: 'Calling web services.', lessons: [
      { t: 'Requests and responses', s: [
        { k: 'How HTTP works', x: ['A client sends a request: a method such as GET or POST, a URL, headers, and sometimes a body. The server sends back a response: a status code, headers and a body.', 'GET asks for data. POST sends new data.'] },
        { q: 'Which method sends a new order to a shop\'s server?', a: 'POST', w: ['GET', 'STATUS', 'HEAD'], y: 'POST sends data for the server to store or act on.' },
        { k: 'Status codes', x: ['The status code sums up the reply. 2xx means success, such as 200 OK and 201 Created. 4xx means the request was wrong, such as 404 Not Found. 5xx means the server failed.'], c: 'fn kind(code: u16) -> &\'static str {\n    match code {\n        200..=299 => "success",\n        400..=499 => "client error",\n        500..=599 => "server error",\n        _ => "other",\n    }\n}\nprintln!("{} {}", kind(201), kind(404));', o: 'success client error' },
        { out: 'fn kind(code: u16) -> &\'static str {\n    match code {\n        200..=299 => "success",\n        400..=499 => "client error",\n        500..=599 => "server error",\n        _ => "other",\n    }\n}\nprintln!("{}", kind(503));', a: 'server error', w: ['client error', 'success', 'other'], y: '503 is in the 500s.' },
        { q: 'A request gives 404. Whose fault is it, most likely?', a: 'The client asked for something that is not there', w: ['The server crashed', 'It worked', 'The network is slow'], y: '4xx codes are about the request.' },
        { tf: 'A 500 status means the request succeeded.', a: false, y: '5xx means the server failed.' },
        { k: 'Headers and body', x: ['Headers are name and value pairs about the message, such as Content-Type: application/json. The body is the data itself, often JSON.'], c: 'POST /orders HTTP/1.1\nHost: shop.example\nContent-Type: application/json\n\n{"item": "tea", "qty": 2}' },
        { q: 'In the request above, what is {"item": "tea", "qty": 2}?', a: 'The body', w: ['A header', 'The URL', 'The status code'], y: 'The body comes after the headers and a blank line.' },
        { match: [['GET', 'ask for data'], ['POST', 'send new data'], ['200', 'OK'], ['404', 'Not Found'], ['500', 'server failed']] },
        { fill: 'match code {\n    200..=299 => "success",\n    ___ => "client error",\n    _ => "other",\n}', a: '400..=499', w: ['500..=599', '200..=299', '400..499..'], y: 'Client errors are the 400s.' },
        { build: '400..=499 => "client error",', p: 'Write the match arm for every 4xx code' }
      ] },
      { t: 'Making requests with reqwest', s: [
        { k: 'reqwest', x: ['reqwest is the most used HTTP client crate. Its async API runs on tokio. A blocking API, behind the blocking feature, suits small scripts.'], c: '#[tokio::main]\nasync fn main() -> Result<(), reqwest::Error> {\n    let body = reqwest::get("https://example.com").await?.text().await?;\n    println!("{}", body.len());\n    Ok(())\n}' },
        { q: 'Why are there two .await calls in that line?', a: 'Sending and getting the headers is one wait; reading the body is another', w: ['It sends the request twice', 'One is for the URL, one for main', 'It is a typing mistake'], y: 'The body can arrive later than the status and headers.' },
        { fill: 'let body = reqwest::get(url).await?.___().await?;', p: 'Read the response body as text', a: 'text', w: ['json', 'body', 'read'], y: 'text reads the body into a String.' },
        { k: 'Check the status', x: ['A 404 or 500 reply is still a reply, so get does not fail for it. Check resp.status(), or call error_for_status() to turn 4xx and 5xx into an Err.'], c: 'let resp = reqwest::get(url).await?;\nif !resp.status().is_success() {\n    println!("failed: {}", resp.status());\n}\nlet resp = resp.error_for_status()?; // Err for 4xx and 5xx' },
        { tf: 'reqwest::get gives an Err when the server answers 404.', a: false, y: 'A 404 is a valid reply. Check the status, or use error_for_status.' },
        { q: 'What does error_for_status() do?', a: 'Turns a 4xx or 5xx reply into an Err', w: ['Prints the status', 'Retries the request', 'Ignores the body'], y: 'Then ? can pass the failure on.' },
        { k: 'Blocking for scripts', x: ['With the blocking feature, reqwest::blocking::get works without async. Do not use it inside async code, where it would block the runtime.'], c: 'let body = reqwest::blocking::get(url)?.text()?;' },
        { bug: ['#[tokio::main]', 'async fn main() -> Result<(), reqwest::Error> {', '    let body = reqwest::get("https://example.com")?.text()?;', '    Ok(())', '}'], a: 2, y: 'The async API gives futures: each step needs .await before ?.' },
        { match: [['reqwest::get', 'async GET'], ['.text()', 'body as a String'], ['.status()', 'the status code'], ['blocking::get', 'GET without async']] },
        { tf: 'reqwest\'s async get needs an async runtime such as tokio.', a: true, y: 'Futures do nothing until a runtime drives them.' },
        { build: 'let resp = reqwest::get(url).await?;', p: 'Send a GET request to url and wait for the response' }
      ] },
      { t: 'JSON APIs', s: [
        { k: 'Reading JSON replies', x: ['With reqwest\'s json feature, .json::<T>() reads the body straight into a type that derives Deserialize.'], c: '#[derive(Deserialize)]\nstruct Weather { city: String, temp: f64 }\nlet w: Weather = reqwest::get("https://api.example.com/weather?city=Oslo")\n    .await?\n    .json()\n    .await?;' },
        { q: 'What must Weather have for .json() to read it?', a: '#[derive(Deserialize)]', w: ['#[derive(Serialize)]', 'impl Display', 'A new function'], y: 'json uses serde to read the body.' },
        { k: 'A Client', x: ['For more than one request, make one reqwest::Client and reuse it: it keeps connections open. post(url).json(&body) sends a body as JSON.'], c: 'let client = reqwest::Client::new();\nlet order = NewOrder { item: String::from("tea"), qty: 2 };\nlet resp = client.post("https://shop.example/orders")\n    .json(&order)\n    .send()\n    .await?;' },
        { fill: 'let resp = client.post(url).___(&order).send().await?;', p: 'Send order as a JSON body', a: 'json', w: ['text', 'body_json', 'serde'], y: '.json(&order) serialises the body and sets the header.' },
        { q: 'Why reuse one Client for many requests?', a: 'It keeps connections open and saves work', w: ['A Client can only send once', 'It makes requests run in order', 'It is required by HTTP'], y: 'Opening a new connection each time is slow.' },
        { k: 'Authentication', x: ['Many APIs want a key. bearer_auth(token) adds the usual Authorization header. Never write the token in the code itself; read it from the environment, as this section shows later.'], c: 'let resp = client.get(url)\n    .bearer_auth(&token)\n    .send()\n    .await?;' },
        { tf: 'Writing an API token straight into the source code is fine if the repository is private.', a: false, y: 'Code gets shared and copied. Keep secrets out of it.' },
        { bug: ['#[derive(Serialize)]', 'struct Weather { city: String, temp: f64 }', 'let w: Weather = reqwest::get(url).await?.json().await?;'], a: 0, y: 'Reading JSON into Weather needs Deserialize.' },
        { match: [['.json::<T>()', 'body into a type'], ['.json(&body)', 'send a JSON body'], ['Client::new()', 'reuse for many requests'], ['bearer_auth', 'adds a token header']] },
        { q: 'What does .json(&order) do to the request?', a: 'Turns order into JSON for the body and sets the Content-Type header', w: ['Reads the reply as JSON', 'Checks the status', 'Adds a token'], y: 'It needs order to derive Serialize.' },
        { build: 'let client = reqwest::Client::new();', p: 'Make a reusable reqwest client' }
      ] },
      { t: 'Timeouts and retries', s: [
        { k: 'Always set a timeout', x: ['A server may never answer. Without a timeout, your program waits for ever. Build the client with a timeout so a slow request fails with an Err instead.'], c: 'use std::time::Duration;\nlet client = reqwest::Client::builder()\n    .timeout(Duration::from_secs(10))\n    .build()?;' },
        { q: 'What happens to a request that takes longer than the timeout?', a: 'It gives back an Err', w: ['It waits for ever', 'It panics', 'It retries for ever'], y: 'The timeout turns a stuck request into an error you can handle.' },
        { tf: 'A client with no timeout can hang for ever on a stuck server.', a: true, y: 'That is why the timeout matters.' },
        { k: 'Retry with backoff', x: ['Network errors and 5xx replies are often brief. Retry a few times, waiting longer each time: 100 ms, 200 ms, 400 ms. Doubling the wait is called exponential backoff.'], c: 'for attempt in 0..4 {\n    let wait = 100 * 2u64.pow(attempt);\n    println!("{} ms", wait);\n}', o: '100 ms\n200 ms\n400 ms\n800 ms' },
        { out: 'for attempt in 0..3 {\n    let wait = 50 * 2u64.pow(attempt);\n    print!("{} ", wait);\n}', a: '50 100 200 ', w: ['50 100 150 ', '100 200 400 ', '50 50 50 '], y: 'The wait doubles each time from 50.' },
        { q: 'Which reply should usually not be retried?', a: '400 Bad Request', w: ['503 Service Unavailable', 'A timeout', 'A dropped connection'], y: 'A bad request will be just as bad next time.' },
        { k: 'Handle every outcome', x: ['A real call can fail in many ways: no network, a timeout, a 4xx or 5xx reply, or a body that is not the JSON you expected. Turn each into a clear error for the user.'] },
        { q: 'The reply is 200 but the body is not valid JSON. Where does that show up?', a: 'As an Err from .json()', w: ['As a 500 status', 'It cannot happen', 'As a timeout'], y: 'Reading the body into a type can fail even after a 200.' },
        { fill: 'let client = reqwest::Client::builder()\n    .___(Duration::from_secs(10))\n    .build()?;', a: 'timeout', w: ['wait', 'sleep', 'limit'], y: 'timeout sets the longest a request may take.' },
        { match: [['timeout', 'stop waiting after a while'], ['backoff', 'wait longer before each retry'], ['5xx', 'often worth retrying'], ['4xx', 'fix the request instead']] },
        { build: 'let wait = 100 * 2u64.pow(attempt);', p: 'Work out a wait that doubles with each attempt, starting at 100' }
      ] }
    ] },
    { t: 'Databases', d: 'Storing data in SQLite from Rust, safely.', lessons: [
      { t: 'Tables and SQL', s: [
        { k: 'A database', x: ['A database keeps data safely on disk and answers questions about it. SQLite is a small database stored in one file, ideal for apps and tools. You talk to it in SQL.'] },
        { q: 'Where does a SQLite database live?', a: 'In a single file', w: ['On a separate server only', 'In the Rust compiler', 'In Cargo.toml'], y: 'SQLite needs no server; the file is the database.' },
        { k: 'Tables', x: ['Data lives in tables: rows of the same shape, with named columns. CREATE TABLE makes one. INTEGER PRIMARY KEY gives each row a unique id.'], c: 'CREATE TABLE pets (\n    id INTEGER PRIMARY KEY,\n    name TEXT NOT NULL,\n    age INTEGER\n);' },
        { q: 'In the pets table, what does NOT NULL on name mean?', a: 'Every row must have a name', w: ['The name may be empty only', 'The name cannot change', 'Names must be unique'], y: 'NOT NULL forbids a missing value.' },
        { k: 'Adding and asking', x: ['INSERT adds a row. SELECT asks for rows; WHERE keeps only those that match, and ORDER BY sorts them.'], c: 'INSERT INTO pets (name, age) VALUES (\'Kodo\', 3);\nSELECT name, age FROM pets WHERE age > 2 ORDER BY name;' },
        { q: 'Which statement lists pets older than 5?', a: 'SELECT name FROM pets WHERE age > 5;', w: ['INSERT INTO pets WHERE age > 5;', 'SELECT name FROM pets ORDER BY 5;', 'CREATE TABLE pets WHERE age > 5;'], y: 'SELECT with WHERE filters the rows.' },
        { tf: 'INSERT adds a new row to a table.', a: true, y: 'INSERT INTO table (columns) VALUES (...) adds one row.' },
        { bug: ['CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT);', 'INSERT INTO pets (name) VALUES (\'Kodo\');', 'SELECT name FROM pet;'], a: 2, y: 'The table is called pets, not pet.' },
        { match: [['CREATE TABLE', 'make a table'], ['INSERT', 'add a row'], ['SELECT', 'read rows'], ['WHERE', 'keep matching rows'], ['ORDER BY', 'sort the rows']] },
        { fill: 'SELECT name FROM pets ___ age > 2;', a: 'WHERE', w: ['IF', 'ORDER BY', 'WHEN'], y: 'WHERE filters rows.' },
        { build: 'SELECT name FROM pets WHERE age > 2;', p: 'Ask for the names of pets older than 2' }
      ] },
      { t: 'rusqlite', s: [
        { k: 'Opening a database', x: ['rusqlite is the common crate for SQLite. Connection::open opens a file, creating it if needed. open_in_memory makes a throwaway database, handy for tests.'], c: 'use rusqlite::{Connection, params};\nlet conn = Connection::open("pets.db")?;\nconn.execute(\n    "CREATE TABLE IF NOT EXISTS pets (id INTEGER PRIMARY KEY, name TEXT NOT NULL, age INTEGER)",\n    [],\n)?;' },
        { q: 'Which call suits a test that needs a fresh database each time?', a: 'Connection::open_in_memory()', w: ['Connection::open("pets.db")', 'Connection::new()', 'File::create("pets.db")'], y: 'An in-memory database is gone when the test ends.' },
        { k: 'execute with params!', x: ['execute runs a statement that gives back no rows. The values go in separately, with params!, to fill ?1, ?2 and so on. It gives back how many rows changed.'], c: 'let n = conn.execute(\n    "INSERT INTO pets (name, age) VALUES (?1, ?2)",\n    params!["Kodo", 3],\n)?;\n// n is 1: one row added' },
        { fill: 'conn.execute("INSERT INTO pets (name) VALUES (?1)", ___!["Mia"])?;', a: 'params', w: ['vec', 'args', 'format'], y: 'params! passes the values for ?1, ?2 and so on.' },
        { q: 'What does ?2 stand for in the SQL?', a: 'The second value in params!', w: ['Two rows', 'An optional column', 'The second table'], y: 'Placeholders are numbered from 1.' },
        { k: 'Reading one row', x: ['query_row runs a SELECT that should give exactly one row, and a closure takes the columns out by position with row.get.'], c: 'let age: i32 = conn.query_row(\n    "SELECT age FROM pets WHERE name = ?1",\n    params!["Kodo"],\n    |row| row.get(0),\n)?;' },
        { q: 'In |row| row.get(0), what is 0?', a: 'The first column of the SELECT', w: ['The first row', 'The id', 'The number of rows'], y: 'row.get takes a column position, starting at 0.' },
        { tf: 'execute is used for INSERT, UPDATE and DELETE.', a: true, y: 'Statements that give back no rows use execute.' },
        { bug: ['let conn = Connection::open("pets.db")?;', 'conn.execute("INSERT INTO pets (name, age) VALUES (?1, ?2)", params!["Kodo"])?;'], a: 1, y: 'There are two placeholders but only one value.' },
        { match: [['Connection::open', 'open a database file'], ['execute', 'run, no rows back'], ['query_row', 'one row back'], ['params!', 'values for ?1, ?2']] },
        { build: 'let conn = Connection::open("pets.db")?;', p: 'Open the database file pets.db' }
      ] },
      { t: 'Parameters, never string building', s: [
        { k: 'SQL injection', x: ['Building SQL by pasting user text into it is dangerous. Text containing a quote can end the string early and add commands of its own. This is called SQL injection.'], c: 'let name = "x\'; DROP TABLE pets; --";\nlet sql = format!("SELECT * FROM pets WHERE name = \'{}\'", name);\nprintln!("{}", sql);', o: 'SELECT * FROM pets WHERE name = \'x\'; DROP TABLE pets; --\'' },
        { q: 'What would the SQL above do if it ran?', a: 'Delete the whole pets table', w: ['Find a pet called x', 'Nothing at all', 'Add a pet'], y: 'The quote ends the name, and DROP TABLE runs as a second command.' },
        { out: 'let name = "Mia";\nlet sql = format!("SELECT * FROM pets WHERE name = \'{}\'", name);\nprintln!("{}", sql);', a: 'SELECT * FROM pets WHERE name = \'Mia\'', w: ['SELECT * FROM pets WHERE name = {}', 'SELECT * FROM pets WHERE name = Mia', 'SELECT * FROM pets'], y: 'format! pastes the text in. Safe here, but only by luck.' },
        { k: 'Placeholders are safe', x: ['With ?1 and params!, the value is sent apart from the SQL. The database treats it only as data, so quotes in it can never become commands.'], c: 'conn.execute("DELETE FROM pets WHERE name = ?1", params![name])?;' },
        { tf: 'With ?1 placeholders, a name containing a quote can still run extra SQL.', a: false, y: 'The value is never read as SQL.' },
        { bug: ['let name = read_name()?;', 'let sql = format!("DELETE FROM pets WHERE name = \'{}\'", name);', 'conn.execute(&sql, [])?;'], a: 1, y: 'Never paste user text into SQL. Use ?1 and params![name].' },
        { k: 'The rule', x: ['Use placeholders for every value, from anywhere. Only table and column names written by you belong in the SQL text itself.'] },
        { q: 'Which is safe?', a: 'conn.execute("DELETE FROM pets WHERE id = ?1", params![id])', w: ['conn.execute(&format!("DELETE FROM pets WHERE id = {}", id), [])', 'conn.execute(&("DELETE FROM pets WHERE id = ".to_string() + &id), [])', 'All three are the same'], y: 'Only the placeholder keeps the value apart from the SQL.' },
        { fill: 'conn.execute("DELETE FROM pets WHERE name = ___", params![name])?;', a: '?1', w: ['{}', '\'name\'', '$name'], y: '?1 is filled by the first value in params!.' },
        { match: [['format! into SQL', 'injection risk'], ['?1', 'a placeholder'], ['params![name]', 'value sent as data'], ['DROP TABLE', 'what an attacker might add']] },
        { build: 'conn.execute("DELETE FROM pets WHERE id = ?1", params![id])?;', p: 'Delete the pet with this id, safely' }
      ] },
      { t: 'Queries and transactions', s: [
        { k: 'Many rows', x: ['prepare makes a statement once. query_map runs it and turns each row into a value with a closure. Collecting gives a Result of a Vec.'], c: 'let mut stmt = conn.prepare("SELECT name, age FROM pets ORDER BY name")?;\nlet pets: Vec<Pet> = stmt\n    .query_map([], |row| Ok(Pet { name: row.get(0)?, age: row.get(1)? }))?\n    .collect::<Result<_, _>>()?;' },
        { q: 'Why collect into a Result?', a: 'Any row can fail to convert, and the first error is kept', w: ['query_map gives a Vec already', 'To sort the rows', 'Rows are always Ok'], y: 'Collecting Results stops at the first Err, as you saw with iterators.' },
        { k: 'Transactions', x: ['A transaction groups changes so they all happen or none do. If anything fails before commit, the changes are undone, so the data is never left half done.', 'transaction borrows the connection mutably, so open it with let mut conn.'], c: 'let tx = conn.transaction()?;\ntx.execute("UPDATE accounts SET coins = coins - 5 WHERE id = ?1", params![1])?;\ntx.execute("UPDATE accounts SET coins = coins + 5 WHERE id = ?1", params![2])?;\ntx.commit()?;' },
        { q: 'The second UPDATE fails, so commit never runs. What happens to the first?', a: 'It is undone when the transaction is dropped', w: ['It stays, and 5 coins vanish', 'The database is deleted', 'It is retried'], y: 'An uncommitted transaction is rolled back. That is RAII at work.' },
        { tf: 'Without a transaction, a crash between two related updates can leave the data half changed.', a: true, y: 'That is exactly what transactions prevent.' },
        { fill: 'let tx = conn.transaction()?;\ntx.execute(sql, params![1])?;\ntx.___()?;', a: 'commit', w: ['save', 'close', 'end'], y: 'commit makes the changes permanent.' },
        { k: 'Other choices', x: ['sqlx is a popular async crate for SQLite, Postgres and MySQL. Its query! macro checks your SQL against the real database while compiling. Both crates use placeholders the same way.'] },
        { q: 'What does sqlx\'s query! macro check?', a: 'The SQL against the real database, while compiling', w: ['Only the spelling of Rust names', 'Nothing until it runs', 'The speed of the query'], y: 'A misspelt column becomes a compile error.' },
        { match: [['prepare', 'make a statement once'], ['query_map', 'each row into a value'], ['transaction', 'all or nothing'], ['commit', 'make it permanent'], ['sqlx', 'async, checked SQL']] },
        { tf: 'Changes made in a transaction are permanent only after commit.', a: true, y: 'Without commit, they are rolled back.' },
        { build: 'let tx = conn.transaction()?;', p: 'Start a transaction on conn' }
      ] }
    ] },
    { t: 'Command line tools', d: 'Arguments, exit codes and pipes.', lessons: [
      { t: 'Arguments', s: [
        { k: 'std::env::args', x: ['std::env::args gives the words on the command line, as Strings. The first is always the program itself, so skip it to get the real arguments. nth(1) gives just the first real one, as an Option.'], c: '// run as: greet Ada Sam\nlet args: Vec<String> = std::env::args().skip(1).collect();\nfor a in &args {\n    println!("Hi {}", a);\n}\n// Hi Ada\n// Hi Sam' },
        { out: '// run with no arguments\nprintln!("{}", std::env::args().count());', a: '1', w: ['0', 'None', '2'], y: 'The program\'s own name is always there.' },
        { out: '// run with no arguments\nlet args: Vec<String> = std::env::args().skip(1).collect();\nprintln!("{} {}", args.len(), args.is_empty());', a: '0 true', w: ['1 false', '0 false', '1 true'], y: 'After skipping the name, nothing is left.' },
        { q: 'Run as tool add milk, what is std::env::args().nth(1)?', a: 'Some("add")', w: ['Some("tool")', 'Some("milk")', 'None'], y: 'nth(0) is the program, so nth(1) is add.' },
        { k: 'Checking them', x: ['Arguments are text from a person, so check them. A missing or bad argument should print how to use the tool and stop with an error, not panic.', 'std::process::exit(2) stops the program at once with exit code 2.'], c: 'let Some(name) = std::env::args().nth(1) else {\n    eprintln!("usage: greet <name>");\n    std::process::exit(2);\n};' },
        { q: 'Where should the usage message go?', a: 'stderr, with eprintln!', w: ['stdout, with println!', 'A file', 'Nowhere'], y: 'It is an error message, not normal output.' },
        { bug: ['let args: Vec<String> = std::env::args().collect();', 'let name = &args[0];', 'println!("Hi {}", name);'], a: 1, y: 'args[0] is the program\'s name. The first real argument is args[1].' },
        { tf: 'std::env::args gives each argument as a String.', a: true, y: 'They are text; parse them for numbers.' },
        { fill: 'let args: Vec<String> = std::env::args().___(1).collect();', p: 'Leave out the program\'s own name', a: 'skip', w: ['take', 'nth', 'rev'], y: 'skip(1) passes over the first item.' },
        { match: [['args()', 'the words typed'], ['nth(0)', 'the program'], ['skip(1)', 'only real arguments'], ['eprintln!', 'usage message']] },
        { build: 'std::env::args().nth(1)', p: 'Get the first real argument, as an Option' }
      ] },
      { t: 'clap', s: [
        { k: 'clap derive', x: ['Real tools use the clap crate. Describe the arguments as a struct and derive Parser. clap reads them, checks types, and writes --help for you.', 'A plain field is a required argument. #[arg(short, long)] makes an option, -c or --count, and default_value_t gives its value when it is left out.'], c: 'use clap::Parser;\n#[derive(Parser)]\n/// Greets people\nstruct Args {\n    name: String,\n    #[arg(short, long, default_value_t = 1)]\n    count: u8,\n}\nlet args = Args::parse();' },
        { q: 'With the struct above, what does the program need to be given?', a: 'A name, and optionally -c or --count', w: ['Only --count', 'Nothing at all', 'A file name'], y: 'name has no default, count does.' },
        { type: 'cargo add clap --features derive', p: 'Add clap with its derive feature' },
        { k: 'What you get for free', x: ['Running greet --help prints your doc comment, Greets people, then usage built from the struct, as below. A missing argument, or text where a number is needed, prints a clear error and exits for you.'], c: 'Usage: greet [OPTIONS] <NAME>\n\nArguments:\n  <NAME>\n\nOptions:\n  -c, --count <COUNT>  [default: 1]\n  -h, --help           Print help' },
        { q: 'A user runs greet Ada --count lots. What happens?', a: 'clap prints an error that lots is not a valid number, and exits', w: ['count becomes 0', 'The program panics', 'count becomes 1'], y: 'clap checks the type for you.' },
        { fill: '#[derive(___)]\nstruct Args { name: String }', a: 'Parser', w: ['Debug', 'Args', 'Clap'], y: 'Parser is the derive that reads arguments.' },
        { k: 'Subcommands', x: ['Tools like git have subcommands: git add, git commit. In clap, make an enum of them, derive Subcommand, and match on it.'], c: '#[derive(Subcommand)]\nenum Command {\n    Add { item: String },\n    List,\n}' },
        { tf: 'clap writes the --help text for you.', a: true, y: 'It is built from the struct and its doc comments.' },
        { match: [['#[derive(Parser)]', 'arguments as a struct'], ['#[arg(short, long)]', 'adds -c and --count'], ['default_value_t', 'value when not given'], ['#[derive(Subcommand)]', 'add, list and so on']] },
        { q: 'What does #[arg(short, long)] on a count field give the user?', a: 'Both -c and --count', w: ['Only --count', 'Only -c', 'A required argument called count'], y: 'short makes -c from the first letter; long makes --count.' },
        { build: 'let args = Args::parse();', p: 'Read the command line into args' }
      ] },
      { t: 'Exit codes', s: [
        { k: 'Saying how it went', x: ['A program ends with an exit code: 0 for success, anything else for failure. Scripts and other programs check it. main returning Err gives 1, and a panic gives 101.'] },
        { q: 'What exit code means success?', a: '0', w: ['1', '101', '-1'], y: 'Zero means all is well.' },
        { k: 'ExitCode', x: ['main can return std::process::ExitCode to choose the code. ExitCode::SUCCESS is 0, and ExitCode::from(2) gives 2.'], c: 'use std::process::ExitCode;\nfn main() -> ExitCode {\n    if std::env::args().count() < 2 {\n        eprintln!("usage: greet <name>");\n        return ExitCode::from(2);\n    }\n    ExitCode::SUCCESS\n}' },
        { q: 'In the example, run with no name, what exit code does it give?', a: '2', w: ['0', '1', '101'], y: 'There is only one argument, the program name, so it returns 2.' },
        { fill: 'fn main() -> ExitCode {\n    ExitCode::___\n}', p: 'End with success', a: 'SUCCESS', w: ['OK', 'ZERO', 'DONE'], y: 'ExitCode::SUCCESS is 0.' },
        { k: 'process::exit', x: ['std::process::exit(code) stops at once, anywhere. Drop does not run for values still alive, so buffers may not be written. Prefer returning from main when you can.'] },
        { tf: 'std::process::exit runs Drop for every live value first.', a: false, y: 'It stops immediately, skipping cleanup.' },
        { q: 'Why prefer returning an ExitCode from main over process::exit deep in the code?', a: 'Returning lets every value be dropped and cleaned up', w: ['process::exit cannot set a code', 'ExitCode is faster', 'They behave the same'], y: 'Cleanup such as flushing output still happens.' },
        { bug: ['fn main() -> ExitCode {', '    if failed() {', '        return 2;', '    }', '    ExitCode::SUCCESS', '}'], a: 2, y: 'main returns an ExitCode, not a number. Write ExitCode::from(2).' },
        { match: [['0', 'success'], ['1', 'main returned Err'], ['101', 'a panic'], ['ExitCode::from(2)', 'your own failure code']] },
        { build: 'return ExitCode::from(2);', p: 'End main with exit code 2' }
      ] },
      { t: 'Pipes and output', s: [
        { k: 'Tools that work together', x: ['Command line tools are often joined with pipes: one tool\'s stdout becomes the next one\'s stdin. Write results to stdout and messages to stderr, so pipes carry only data.'], c: '$ cat names.txt | greet-all | sort' },
        { q: 'In a | b, where does a\'s stdout go?', a: 'Into b\'s stdin', w: ['To the screen', 'Into a file', 'Into b\'s stderr'], y: 'The pipe connects them.' },
        { k: 'Reading stdin line by line', x: ['std::io::stdin().lines() gives each line typed or piped in, as a Result<String>. The loop ends when the input ends.'], c: 'use std::io;\nfor line in io::stdin().lines() {\n    let line = line?;\n    println!("{}", line.to_uppercase());\n}' },
        { q: 'Why is each line a Result?', a: 'Reading input can fail, for example on text that is not valid UTF-8', w: ['Lines may be empty', 'To count the lines', 'It is not a Result'], y: 'Every read can fail, so Rust makes you decide.' },
        { k: 'Fast output with writeln!', x: ['println! locks stdout for every line. For lots of output, lock it once and write with writeln!, which gives a Result. Bring in std::io::Write for it.'], c: 'use std::io::Write;\nlet mut out = std::io::stdout().lock();\nwriteln!(out, "a").unwrap();\nwriteln!(out, "b").unwrap();', o: 'a\nb' },
        { out: 'use std::io::Write;\nlet mut out = std::io::stdout().lock();\nfor n in 1..=3 {\n    writeln!(out, "line {}", n).unwrap();\n}', a: 'line 1\nline 2\nline 3', w: ['line 3', 'line 1 line 2 line 3', 'Nothing'], y: 'writeln! writes each line to the locked stdout.' },
        { out: 'use std::io::Write;\nlet mut out = std::io::stdout().lock();\nwrite!(out, "x").unwrap();\nwrite!(out, "y").unwrap();', a: 'xy', w: ['x\ny', 'x y', 'Nothing'], y: 'write! adds no new line.' },
        { bug: ['let mut out = std::io::stdout().lock();', 'writeln!(out, "hi").unwrap();'], a: 1, y: 'writeln! on stdout needs use std::io::Write; in scope.' },
        { tf: 'Error messages should go to stdout so they flow down the pipe.', a: false, y: 'stderr keeps them out of the data.' },
        { match: [['stdin', 'data coming in'], ['stdout', 'results going out'], ['stderr', 'messages for people'], ['|', 'joins two tools']] },
        { build: 'std::io::stdout().lock()', p: 'Lock stdout once, for fast output' }
      ] }
    ] },
    { t: 'Time, validation and secrets', d: 'Durations and dates, checking input with types, and keeping secrets safe.', lessons: [
      { t: 'Duration and Instant', s: [
        { k: 'Duration', x: ['std::time::Duration is a length of time. Make one with from_secs or from_millis, and read it back with as_secs or as_millis. {:?} prints it with units.'], c: 'use std::time::Duration;\nlet d = Duration::from_millis(1500);\nprintln!("{:?} {} {}", d, d.as_secs(), d.as_millis());', o: '1.5s 1 1500' },
        { out: 'use std::time::Duration;\nlet d = Duration::from_secs(90);\nprintln!("{:?} {}", d, d.as_millis());', a: '90s 90000', w: ['1.5m 90000', '90 90', '90s 9000'], y: '90 seconds is 90,000 milliseconds.' },
        { out: 'use std::time::Duration;\nlet d = Duration::from_millis(2500);\nprintln!("{}", d.as_secs());', a: '2', w: ['2.5', '3', '2500'], y: 'as_secs gives whole seconds and drops the rest.' },
        { k: 'Adding durations', x: ['Durations can be added and compared. A timeout is often built up from parts.'], c: 'use std::time::Duration;\nlet total = Duration::from_secs(1) + Duration::from_millis(250);\nprintln!("{:?} {}", total, total > Duration::from_secs(1));', o: '1.25s true' },
        { out: 'use std::time::Duration;\nlet t = Duration::from_millis(400) * 3;\nprintln!("{:?}", t);', a: '1.2s', w: ['1200', '1.2', '400ms'], y: '400 ms three times is 1.2 seconds.' },
        { k: 'Instant for measuring', x: ['Instant is a moment on a clock that never goes backwards, so it is right for timing. It is not a date: it cannot be shown as a time of day.'], c: 'let start = std::time::Instant::now();\nslow_work();\nlet took = start.elapsed(); // a Duration' },
        { q: 'You need to show the time of day an order was placed. Is Instant right?', a: 'No, Instant is only for measuring how long things take', w: ['Yes, print it with {:?}', 'Yes, after as_secs', 'Only in release builds'], y: 'Dates and times of day need a date type, coming next.' },
        { fill: 'let d = Duration::___(1500);', p: 'A Duration of 1500 milliseconds', a: 'from_millis', w: ['from_secs', 'millis', 'new'], y: 'from_millis takes milliseconds.' },
        { match: [['Duration', 'a length of time'], ['Instant', 'a moment for timing'], ['as_millis()', 'length in milliseconds'], ['elapsed()', 'time since an Instant']] },
        { q: 'Which suits timing how long a request took?', a: 'Instant::now() and then elapsed()', w: ['A chrono date', 'Duration::from_secs(0)', 'Counting loop turns'], y: 'Instant is a clock that never goes backwards.' },
        { build: 'let d = Duration::from_secs(90);', p: 'Make d a Duration of 90 seconds' }
      ] },
      { t: 'Dates with chrono', s: [
        { k: 'chrono', x: ['The standard library has no calendar dates. The chrono crate is the usual choice (jiff and time are others). Utc::now() is now in UTC; NaiveDate is a date with no time zone.'], c: 'use chrono::{NaiveDate, Utc};\nlet now = Utc::now();\nlet d = NaiveDate::from_ymd_opt(2026, 3, 1).unwrap();\nprintln!("{}", d); // 2026-03-01' },
        { q: 'Why does from_ymd_opt give an Option?', a: 'The date might not exist, such as 30 February', w: ['Dates are always optional', 'The year might be negative', 'To save memory'], y: 'Bad dates give None instead of panicking.' },
        { k: 'Formatting and parsing', x: ['format writes a date using codes: %Y year, %m month, %d day, %H hour, %M minute. parse_from_str reads text with the same codes and gives a Result.'], c: 'let d = NaiveDate::from_ymd_opt(2026, 3, 1).unwrap();\nprintln!("{}", d.format("%d/%m/%Y")); // 01/03/2026\nlet p = NaiveDate::parse_from_str("2026-12-25", "%Y-%m-%d")?;' },
        { q: 'What does d.format("%Y-%m-%d") print for 5 July 2026?', a: '2026-07-05', w: ['05-07-2026', '2026-7-5', '07/05/2026'], y: 'Year, month, day, with zeros in front.' },
        { fill: 'println!("{}", d.format("%d/%m/___"));', p: 'Print the date as day/month/year', a: '%Y', w: ['%y%y', 'YYYY', '%year'], y: '%Y is the four-digit year.' },
        { k: 'Store UTC', x: ['Store and compare times in UTC. Turn them into a local time zone only when showing them to a person. Mixing zones is a classic source of bugs, twice a year at clock changes.'] },
        { tf: 'Saving times in each user\'s local time zone makes comparing them easy.', a: false, y: 'Store UTC; convert only for display.' },
        { bug: ['let d = NaiveDate::from_ymd_opt(2026, 2, 30);', 'println!("{}", d.unwrap());'], a: 1, y: '30 February does not exist, so d is None and unwrap panics.' },
        { match: [['Utc::now()', 'the time now, in UTC'], ['NaiveDate', 'a date without a zone'], ['%m', 'month with two digits'], ['parse_from_str', 'read a date from text']] },
        { q: 'Which reads the text 2026-12-25 into a date?', a: 'NaiveDate::parse_from_str(text, "%Y-%m-%d")', w: ['NaiveDate::from_ymd_opt(text)', 'text.parse::<Duration>()', 'Utc::now(text)'], y: 'parse_from_str uses the same codes as format.' },
        { build: 'let d = NaiveDate::from_ymd_opt(2026, 3, 1);', p: 'Make the date 1 March 2026, as an Option' }
      ] },
      { t: 'Validating with types', s: [
        { k: 'Check once, at the edge', x: ['Input from outside should be checked once, where it enters. Then turn it into a type that can only hold valid values, so the rest of the code never checks again.'] },
        { q: 'Where is the best place to check that an email address looks valid?', a: 'Once, where the text enters the program', w: ['In every function that uses it', 'Only in the database', 'Nowhere'], y: 'After that, the type proves it was checked.' },
        { k: 'A newtype with a private field', x: ['Wrap the value in a struct with a private field, in its own module. The only way in is a function that checks, so every Email that exists is valid.', 'Ranges help with numbers: (0..=130).contains(&n) is true when n is from 0 to 130.'], c: 'mod mail {\n    pub struct Email(String);\n    impl Email {\n        pub fn parse(s: &str) -> Result<Email, String> {\n            if s.contains(\'@\') && !s.starts_with(\'@\') { Ok(Email(s.to_string())) } else { Err(format!("bad email: {}", s)) }\n        }\n        pub fn as_str(&self) -> &str { &self.0 }\n    }\n}' },
        { q: 'Why is the field of Email private?', a: 'So nobody can make an Email without going through parse', w: ['To make it faster', 'Because tuple fields must be private', 'So it cannot be printed'], y: 'The check cannot be skipped.' },
        { out: 'struct Email(String);\nfn parse(s: &str) -> Result<Email, String> {\n    if s.contains(\'@\') { Ok(Email(s.to_string())) } else { Err(format!("bad email: {}", s)) }\n}\nmatch parse("ada.example.com") {\n    Ok(e) => println!("ok {}", e.0),\n    Err(m) => println!("{}", m),\n}', a: 'bad email: ada.example.com', w: ['ok ada.example.com', 'bad email', 'It panics'], y: 'There is no @, so parse gives the Err.' },
        { out: 'struct Age(u8);\nfn age(n: i32) -> Option<Age> {\n    if (0..=130).contains(&n) { Some(Age(n as u8)) } else { None }\n}\nprintln!("{} {}", age(30).is_some(), age(200).is_some());', a: 'true false', w: ['true true', 'false false', 'false true'], y: '200 is outside 0 to 130.' },
        { k: 'Types say what is checked', x: ['fn send(to: &Email) cannot be called with unchecked text. A whole family of bugs, forgetting to check, disappears. This idea is often called parse, don\'t validate.'] },
        { tf: 'fn send(to: &Email) can be given any &str.', a: false, y: 'It needs an Email, which only parse can make.' },
        { bug: ['mod mail { pub struct Email(String); }', 'let e = mail::Email(String::from("not an email"));'], a: 1, y: 'The field is private, so Email cannot be built outside its module. Use the checking function.' },
        { fill: 'if (0..=130).___(&n) { Some(Age(n as u8)) } else { None }', a: 'contains', w: ['has', 'in', 'within'], y: 'A range has contains.' },
        { match: [['check at the edge', 'once, where input enters'], ['private field', 'no way round the check'], ['Email type', 'proof it was checked'], ['parse, don\'t validate', 'turn checked input into a type']] },
        { build: 'Ok(Email(s.to_string()))', p: 'Give back s as a checked Email, inside Ok' }
      ] },
      { t: 'Secrets', s: [
        { k: 'Secrets stay out of code', x: ['Passwords, API keys and tokens are secrets. Never write them in source code: code is copied, shared and kept in history for ever. Read them from the environment when the program starts.'] },
        { q: 'Where should an API key come from?', a: 'An environment variable or a secrets store', w: ['A const in main.rs', 'A comment in the code', 'Cargo.toml'], y: 'Then the code can be shared without the key.' },
        { k: 'std::env::var', x: ['std::env::var("NAME") reads an environment variable, giving a Result. Err means it is not set, so stop with a clear message rather than carry on without it.'], c: 'let missing = std::env::var("KODO_SURELY_NOT_SET_42");\nprintln!("{}", missing.is_err());', o: 'true' },
        { out: 'match std::env::var("KODO_SURELY_NOT_SET_42") {\n    Ok(_) => println!("found"),\n    Err(_) => println!("set KODO_SURELY_NOT_SET_42 first"),\n}', a: 'set KODO_SURELY_NOT_SET_42 first', w: ['found', 'Nothing', 'It panics'], y: 'The variable is not set, so var gives Err.' },
        { fill: 'let key = std::env::___("API_KEY")?;', a: 'var', w: ['get', 'args', 'secret'], y: 'env::var reads an environment variable.' },
        { k: 'Never print secrets', x: ['Logs and error messages are read by many people. Give a secret type its own Debug that hides the value, so a stray {:?} cannot leak it.'], c: 'use std::fmt;\nstruct ApiKey(String);\nimpl fmt::Debug for ApiKey {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "ApiKey(***)")\n    }\n}\nlet k = ApiKey(String::from("sk-12345"));\nprintln!("{:?}", k);', o: 'ApiKey(***)' },
        { out: 'use std::fmt;\nstruct Password(String);\nimpl fmt::Debug for Password {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "Password(hidden)")\n    }\n}\nprintln!("{:?}", Password(String::from("hunter2")));', a: 'Password(hidden)', w: ['Password("hunter2")', 'hunter2', 'Password(***)'], y: 'The hand-written Debug never shows the text.' },
        { k: '.env files', x: ['In development, secrets often sit in a .env file that a crate such as dotenvy loads. Add .env to .gitignore, the file listing what git must leave out, so it is never committed.'] },
        { tf: 'A .env file holding real keys should be committed so the team has it.', a: false, y: 'Share secrets through a secrets store, never through git.' },
        { match: [['env::var', 'read a setting from outside'], ['.gitignore', 'keeps .env out of git'], ['custom Debug', 'hides a secret in logs'], ['hard-coded key', 'leaks with the code']] },
        { q: 'A program needs DATABASE_URL but it is not set. What should it do?', a: 'Stop at the start with a clear message saying to set it', w: ['Use a made-up address', 'Carry on and fail later', 'Print every environment variable'], y: 'Failing early and clearly saves a lot of searching.' },
        { build: 'let key = std::env::var("API_KEY")?;', p: 'Read API_KEY from the environment, passing any error on' }
      ] }
    ] }
  ]
});

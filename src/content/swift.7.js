'use strict';
K.section('swift', {
  t: 'Designing bigger code', d: 'Classes, protocols, extensions, generics and composition, and how a project is laid out.',
  units: [
    { t: 'Classes', d: 'Types that are shared rather than copied.', lessons: [
      { t: 'Making a class', s: [
        { k: 'class', x: ['A class looks a lot like a struct: properties and methods inside curly brackets. Write class instead of struct.', 'One difference shows straight away: a method that changes a property does not need mutating.'], c: 'class Counter {\n  var count = 0\n  func add() {\n    count += 1\n  }\n}\nlet c = Counter()\nc.add()\nprint(c.count)', o: '1' },
        { out: 'class Counter {\n  var count = 0\n  func add() { count += 1 }\n}\nlet c = Counter()\nc.add()\nc.add()\nprint(c.count)', a: '2', w: ['1', '0', 'An error, c is a let'], y: 'Each call adds 1. A class made with let can still change its properties.' },
        { fill: '___ Counter {\n  var count = 0\n}', a: 'class', w: ['struct', 'enum', 'func'], y: 'class starts a new class.' },
        { q: 'In a class, what does a method that changes a property need?', a: 'Nothing extra, just func', w: ['mutating before func', 'var before func', 'The class must be final'], y: 'Only struct and enum methods need mutating.' },
        { k: 'let does not lock a class', x: ['With a struct, let locks every property. With a class, let only means the name always points at the same object. The object\'s var properties can still change.', 'A value made from a class is called an object, or an instance.'], c: 'let c = Counter()\nc.count = 10 // fine\nc = Counter() // error' },
        { bug: ['class Counter {', '  var count = 0', '}', 'let c = Counter()', 'c.count = 5', 'c = Counter()'], a: 5, y: 'c is a let, so it cannot be pointed at a new object. Changing c.count is fine.' },
        { tf: 'An object made with let can still have its var properties changed.', a: true, y: 'let fixes which object the name points to, not what is inside it.' },
        { k: 'No automatic initialiser', x: ['A struct gets a free initialiser that takes every property. A class does not. If a property has no starting value, the class must write its own init, which the next lesson shows.'], c: 'class Pet {\n  var name: String // error: no starting value and no init\n}' },
        { q: 'Why does this class not compile?', c: 'class Pet {\n  var name: String\n}', a: 'name has no starting value and there is no init', w: ['Classes cannot hold strings', 'name must be a let', 'Classes need a method'], y: 'Every property must get a value, either a starting value or one set in init.' },
        { out: 'class Lamp {\n  var on = false\n  func flip() {\n    on = !on\n  }\n}\nlet lamp = Lamp()\nlamp.flip()\nprint(lamp.on)', a: 'true', w: ['false', 'An error', 'on'], y: 'flip turns false into true.' },
        { build: 'class Counter {', p: 'Start a class called Counter' }
      ] },
      { t: 'init and self', s: [
        { k: 'Writing init', x: ['init is a special method that sets up a new object. It runs when you write Pet(name: "Kodo").', 'Inside init, self.name means the property, and name on its own means the parameter.'], c: 'class Pet {\n  var name: String\n  init(name: String) {\n    self.name = name\n  }\n}\nlet pet = Pet(name: "Kodo")\nprint(pet.name)', o: 'Kodo' },
        { q: 'Inside init, what does self.name mean?', a: 'The property of the object being made', w: ['The parameter passed in', 'The name of the class', 'A new variable'], y: 'self is the object itself, so self.name is its property.' },
        { fill: 'init(name: String) {\n  ___.name = name\n}', a: 'self', w: ['this', 'Pet', 'init'], y: 'self.name is the property. name alone is the parameter.' },
        { out: 'class Pet {\n  var name: String\n  var age: Int\n  init(name: String, age: Int) {\n    self.name = name\n    self.age = age\n  }\n}\nprint(Pet(name: "Mia", age: 4).age)', a: '4', w: ['Mia', '0', 'An error'], y: 'init stores 4 in the age property.' },
        { k: 'Doing work in init', x: ['init can do more than copy values. It can check them or work out other properties.', 'The ternary operator a ? b : c is a short if. It gives b when a is true, and c when a is false.'], c: 'class Player {\n  var name: String\n  var lives: Int\n  init(name: String, hard: Bool) {\n    self.name = name\n    lives = hard ? 1 : 3\n  }\n}' },
        { q: 'What does hard ? 1 : 3 mean?', a: 'If hard is true use 1, otherwise use 3', w: ['Multiply hard by 1 and 3', 'Ask the user to pick 1 or 3', 'Always 3'], y: 'The ternary operator a ? b : c picks b when a is true and c when it is false. It is a short if.' },
        { p: 'Player is the class from the card above. What does this code print?', out: 'let p = Player(name: "Sam", hard: true)\nprint(p.lives)', a: '1', w: ['3', 'true', '13'], y: 'hard is true, so lives is set to 1.' },
        { out: 'let score = 72\nprint(score >= 50 ? "Pass" : "Fail")', a: 'Pass', w: ['Fail', 'true', '72'], y: '72 is at least 50, so the first choice is used.' },
        { k: 'Structs can have init too', x: ['A struct can write its own init as well, for example to tidy its input. Then the free one is replaced.'], c: 'struct Tag {\n  var text: String\n  init(_ raw: String) {\n    text = raw.lowercased()\n  }\n}\nprint(Tag("SALE").text)', o: 'sale' },
        { p: 'Tag is the struct from the card above. What does this code print?', out: 'let t = Tag("New")\nprint(t.text.count)', a: '3', w: ['New', 'new', '0'], y: 'The text is stored as new, which has 3 characters.' },
        { bug: ['class Pet {', '  var name: String', '  init(name: String) {', '    name = name', '  }', '}'], a: 3, y: 'name = name only touches the parameter. It must be self.name = name.' },
        { build: 'self.name = name', p: 'Store the parameter name in the property name' }
      ] },
      { t: 'Shared, not copied', s: [
        { k: 'Two names, one object', x: ['Copying a struct makes a separate value. Copying a class gives a second name for the same object. Change it through one name and the other sees it too.', 'Programmers say structs are value types and classes are reference types.'], c: 'class Counter {\n  var count = 0\n}\nlet a = Counter()\nlet b = a\nb.count = 5\nprint(a.count)', o: '5' },
        { out: 'class Box {\n  var item = "pen"\n}\nlet a = Box()\nlet b = a\nb.item = "cup"\nprint(a.item)', a: 'cup', w: ['pen', 'An error', 'item'], y: 'a and b point to the same Box, so the change shows through a.' },
        { out: 'struct Box {\n  var item = "pen"\n}\nlet a = Box()\nvar b = a\nb.item = "cup"\nprint(a.item)', a: 'pen', w: ['cup', 'An error', 'item'], y: 'Box is a struct here, so b is a separate copy.' },
        { q: 'Which kind of type is shared when copied?', a: 'A class', w: ['A struct', 'An enum', 'An Int'], y: 'Classes are reference types. Structs, enums and the basic types are value types.' },
        { k: 'Passing an object to a function', x: ['A function given an object can change it, and the caller sees the change. A function given a struct gets its own copy.'], c: 'class Wallet {\n  var coins = 0\n}\nfunc reward(_ w: Wallet) {\n  w.coins += 10\n}\nlet w = Wallet()\nreward(w)\nprint(w.coins)', o: '10' },
        { p: 'Wallet and reward are from the card above. What does this code print?', out: 'let w = Wallet()\nreward(w)\nreward(w)\nprint(w.coins)', a: '20', w: ['10', '0', 'An error'], y: 'Both calls change the same wallet.' },
        { k: 'The same object?', x: ['=== asks whether two names point to the very same object. == asks whether two values are equal, which is a different question.'], c: 'let a = Counter()\nlet b = a\nlet c = Counter()\nprint(a === b)\nprint(a === c)', o: 'true\nfalse' },
        { p: 'Counter is the class from the first card. What does this code print?', out: 'let x = Counter()\nlet y = Counter()\nlet z = y\nprint(x === y)\nprint(y === z)', a: 'false\ntrue', w: ['true\ntrue', 'false\nfalse', 'true\nfalse'], y: 'x and y are two separate objects. z is another name for y.' },
        { match: [['struct', 'value type, copied'], ['class', 'reference type, shared'], ['===', 'the same object'], ['==', 'equal values']] },
        { tf: 'Changing a class object inside a function changes it for the caller too.', a: true, y: 'The function works on the same shared object.' },
        { build: 'print(a === b)', p: 'Print whether a and b are the very same object' }
      ] },
      { t: 'Struct or class?', s: [
        { k: 'Start with a struct', x: ['Most Swift code uses structs. Copies cannot change behind your back, so code is easier to follow.', 'Reach for a class when one thing really must be shared, such as a single connection to a game server that many parts of the app use.'], c: 'struct Score { var points: Int }   // a value\nclass GameServer { var online = 0 }  // one shared thing' },
        { q: 'What is the usual first choice for a new type in Swift?', a: 'A struct', w: ['A class', 'A global variable', 'A tuple'], y: 'Structs are simpler and safer, so they are the default.' },
        { q: 'Which is a good reason to choose a class?', a: 'Many parts of the program must share and change one object', w: ['The type has a String property', 'The type has methods', 'The type is small'], y: 'Sharing one object is exactly what reference types are for.' },
        { k: 'Surprises with sharing', x: ['Sharing can surprise you. Here a list of players holds the same object twice, so one change shows up in two places.'], c: 'class Player { var score = 0 }\nlet p = Player()\nlet team = [p, p]\nteam[0].score = 7\nprint(team[1].score)', o: '7' },
        { out: 'class Player { var score = 0 }\nlet p = Player()\nlet q = Player()\nlet team = [p, q]\nteam[0].score = 7\nprint(team[1].score)', a: '0', w: ['7', 'An error', '14'], y: 'p and q are two separate objects, so q is unchanged.' },
        { out: 'struct Player { var score = 0 }\nlet p = Player()\nvar team = [p, p]\nteam[0].score = 7\nprint(team[1].score)', a: '0', w: ['7', 'An error', '14'], y: 'With a struct each item in the array is its own copy.' },
        { k: 'Classes have their own extras', x: ['Classes can do two things structs cannot: one class can build on another, called inheritance, and a class can run code when it is destroyed, in deinit.', 'The next unit covers inheritance.'], c: 'class Door {\n  deinit { print("Door removed") }\n}' },
        { tf: 'A struct can inherit from another struct.', a: false, y: 'Only classes have inheritance.' },
        { match: [['shared game server', 'class'], ['a score value', 'struct'], ['a fixed set of choices', 'enum'], ['a quick pair of values', 'tuple']] },
        { bug: ['struct Settings { var volume = 5 }', 'let settings = Settings()', 'settings.volume = 8'], a: 2, y: 'settings is a let struct, so its properties cannot change. Use var, or a class if it must be shared.' },
        { build: 'struct Score { var points: Int }', p: 'Make a struct called Score with one Int property, points' }
      ] }
    ] },
    { t: 'Inheritance', d: 'Build one class on top of another, and know when not to.', lessons: [
      { t: 'Subclasses', s: [
        { k: 'Building on a class', x: ['A class can inherit from another: it gets all of its properties and methods for free. Write a colon and the parent class after the name.', 'The new class is a subclass. The one it builds on is the superclass.'], c: 'class Animal {\n  var name: String\n  init(name: String) { self.name = name }\n  func describe() -> String { "\\(name) the animal" }\n}\nclass Dog: Animal {\n  var tricks = 0\n}' },
        { q: 'In class Dog: Animal, which is the superclass?', a: 'Animal', w: ['Dog', 'Both', 'Neither'], y: 'Dog builds on Animal, so Animal is the superclass.' },
        { p: 'Animal and Dog are from the card above. What does this code print?', out: 'let d = Dog(name: "Kodo")\nprint(d.describe())', a: 'Kodo the animal', w: ['Kodo the dog', 'An error', 'Kodo'], y: 'Dog inherits init and describe from Animal.' },
        { p: 'Animal and Dog are from the card above. What does this code print?', out: 'let d = Dog(name: "Rex")\nd.tricks += 2\nprint("\\(d.name) knows \\(d.tricks)")', a: 'Rex knows 2', w: ['Rex knows 0', 'An error', 'name knows tricks'], y: 'Dog has name from Animal and its own tricks property.' },
        { fill: 'class Cat___ Animal {\n  var lives = 9\n}', a: ':', w: ['->', '=', 'extends'], y: 'A colon after the class name names the superclass.' },
        { k: 'Only one parent', x: ['A Swift class can have only one superclass. A subclass can have subclasses of its own, making a chain.'], c: 'class Animal { }\nclass Dog: Animal { }\nclass Puppy: Dog { }' },
        { tf: 'A Swift class can inherit from two classes at once.', a: false, y: 'Each class has at most one superclass.' },
        { q: 'With class Puppy: Dog and class Dog: Animal, what does Puppy get?', a: 'Everything from Dog and from Animal', w: ['Only what Dog adds', 'Only what Animal has', 'Nothing until it writes init'], y: 'Inheritance passes down the whole chain.' },
        { bug: ['class Animal {', '  var name = ""', '}', 'class Dog: Animal, Pet {', '  var tricks = 0', '}'], a: 3, y: 'If Pet is a class too, this asks for two superclasses, which Swift does not allow.' },
        { build: 'class Dog: Animal {', p: 'Start a class Dog that inherits from Animal' }
      ] },
      { t: 'override and super', s: [
        { k: 'Replacing a method', x: ['A subclass can replace a method it inherits. It must write override in front, so nobody replaces one by accident.'], c: 'class Animal {\n  func sound() -> String { "..." }\n}\nclass Dog: Animal {\n  override func sound() -> String { "Woof" }\n}\nprint(Dog().sound())\nprint(Animal().sound())', o: 'Woof\n...' },
        { out: 'class Animal {\n  func sound() -> String { "..." }\n}\nclass Cat: Animal {\n  override func sound() -> String { "Meow" }\n}\nprint(Cat().sound())', a: 'Meow', w: ['...', 'Meow...', 'An error'], y: 'Cat replaces sound with its own version.' },
        { bug: ['class Animal {', '  func sound() -> String { "..." }', '}', 'class Cow: Animal {', '  func sound() -> String { "Moo" }', '}'], a: 4, y: 'Replacing an inherited method needs override: override func sound().' },
        { fill: 'class Duck: Animal {\n  ___ func sound() -> String { "Quack" }\n}', a: 'override', w: ['mutating', 'super', 'final'], y: 'override says this replaces the inherited method.' },
        { k: 'Calling the original', x: ['Inside an override, super.method() runs the superclass version. Use it to add to the original rather than replace it all.'], c: 'class Animal {\n  func describe() -> String { "An animal" }\n}\nclass Dog: Animal {\n  override func describe() -> String {\n    super.describe() + " that barks"\n  }\n}\nprint(Dog().describe())', o: 'An animal that barks' },
        { out: 'class Shape {\n  func info() -> String { "Shape" }\n}\nclass Circle: Shape {\n  override func info() -> String { "Round " + super.info() }\n}\nprint(Circle().info())', a: 'Round Shape', w: ['Shape', 'Round', 'Shape Round'], y: 'super.info() gives Shape, and Round is added in front.' },
        { q: 'What does super refer to inside a subclass?', a: 'The superclass version of things', w: ['The subclass itself', 'The biggest object in the program', 'A copy of the object'], y: 'super reaches the parent\'s methods.' },
        { k: 'The right version is chosen', x: ['An array of Animal can hold Dogs and Cats. Calling sound runs each object\'s own version, whatever the array\'s type says.'], c: 'let zoo: [Animal] = [Dog(), Cat(), Animal()]\nfor a in zoo {\n  print(a.sound())\n}', o: 'Woof\nMeow\n...' },
        { p: 'Animal, Dog and Cat are from the cards above. What does this code print?', out: 'let pets: [Animal] = [Cat(), Cat(), Dog()]\nprint(pets.map { $0.sound() })', a: '["Meow", "Meow", "Woof"]', w: ['["...", "...", "..."]', '["Woof", "Meow", "Meow"]', '["Meow", "Woof"]'], y: 'Each object uses its own sound, even in an array of Animal.' },
        { tf: 'Calling a method on an [Animal] item always runs the Animal version.', a: false, y: 'Swift runs the version that belongs to the real object.' },
        { build: 'override func sound() -> String { "Woof" }', p: 'Replace sound so it hands back Woof' }
      ] },
      { t: 'Checking the type', s: [
        { k: 'is', x: ['is asks whether a value is of a certain type. A Dog is also an Animal, because it inherits from it.'], c: 'let a: Animal = Dog()\nprint(a is Dog)\nprint(a is Cat)\nprint(a is Animal)', o: 'true\nfalse\ntrue' },
        { p: 'Animal, Dog and Cat are from the last lesson. What does this code print?', out: 'let a: Animal = Cat()\nprint(a is Dog)', a: 'false', w: ['true', 'Cat', 'An error'], y: 'a holds a Cat, not a Dog.' },
        { p: 'Animal, Dog and Cat are from the last lesson. What does this code print?', out: 'let zoo: [Animal] = [Dog(), Cat(), Dog()]\nprint(zoo.filter { $0 is Dog }.count)', a: '2', w: ['3', '1', '0'], y: 'Two of the three are dogs.' },
        { k: 'as? to get the subclass', x: ['as? tries to treat a value as a more specific type. It gives an optional: the value if it fits, nil if not. Use it with if let.'], c: 'class Dog: Animal {\n  func fetch() -> String { "Fetching" }\n}\nlet a: Animal = Dog()\nif let d = a as? Dog {\n  print(d.fetch())\n}', o: 'Fetching' },
        { q: 'Why can a.fetch() not be called directly when a is an Animal?', a: 'Swift only knows a is an Animal, and Animal has no fetch', w: ['fetch is private', 'Dogs cannot fetch', 'a must be a let'], y: 'The type you declared decides which methods you may call. as? lets you check for more.' },
        { k: 'Any', x: ['Any is a type that can hold any value at all. It is handy at edges, such as data from outside, but you lose Swift\'s checks, so you need as? to get values back out.'], c: 'let box: Any = 42\nif let n = box as? Int {\n  print(n + 1)\n}', o: '43' },
        { out: 'let things: [Any] = [1, "two", 3]\nvar total = 0\nfor t in things {\n  if let n = t as? Int {\n    total += n\n  }\n}\nprint(total)', a: '4', w: ['6', '13', '0'], y: 'Only 1 and 3 are Ints. "two" is skipped.' },
        { tf: 'as? Dog gives nil if the value is not a Dog.', a: true, y: 'as? is a safe check, so it gives an optional.' },
        { bug: ['let a: Animal = Dog()', 'let d = a as? Dog', 'print(d.fetch())'], a: 2, y: 'd is an optional Dog. Unwrap it first with if let, or use d?.fetch().' },
        { match: [['is', 'checks a type, gives a Bool'], ['as?', 'tries a type, gives an optional'], ['Any', 'can hold any value'], ['super', 'the parent version']] },
        { build: 'if let d = a as? Dog {', p: 'Start an if let that treats a as a Dog if it is one' }
      ] },
      { t: 'final, and when not to inherit', s: [
        { k: 'final', x: ['final before class means no one may subclass it. final before a method means no subclass may override it.', 'Marking classes final unless you plan for subclasses is a good habit. It is clearer, and Swift can make calls faster.'], c: 'final class Wallet {\n  var coins = 0\n}\nclass BigWallet: Wallet { } // error' },
        { bug: ['final class Settings {', '  var volume = 5', '}', 'class LoudSettings: Settings {', '  var boost = 2', '}'], a: 3, y: 'Settings is final, so nothing can inherit from it.' },
        { q: 'What does final class mean?', a: 'The class cannot be subclassed', w: ['The class cannot change its properties', 'It is the last class in the file', 'Only one object can be made'], y: 'final stops inheritance from that class.' },
        { k: 'The trouble with deep chains', x: ['Long inheritance chains get hard to change: a fix in a superclass can break every subclass. And a struct cannot inherit at all.', 'Swift code often shares behaviour another way, with protocols, which work for structs, enums and classes alike. That is the next unit.'], c: '// Animal -> Pet -> Dog -> Puppy -> ShowPuppy\n// one change at the top affects them all' },
        { q: 'Why does Swift code often prefer protocols to inheritance?', a: 'Protocols work with structs and enums too, and avoid fragile chains', w: ['Inheritance is not allowed in Swift', 'Protocols run faster in every case', 'Classes cannot have methods'], y: 'Protocols share behaviour without tying types into a chain.' },
        { k: 'Is it really a kind of?', x: ['Inheritance fits when the subclass truly is a kind of the superclass, in every way. A Square is not a good subclass of a Rectangle if changing the width alone must also work.'], c: 'class Rectangle {\n  var width = 1, height = 1\n}\n// A square must keep width == height,\n// so setting width alone would break it' },
        { q: 'When does inheritance fit best?', a: 'When the subclass truly is a kind of the superclass in every way', w: ['Whenever two classes share one property', 'Whenever you want to save typing', 'For every struct'], y: 'If the subclass would break the parent\'s promises, inheritance is the wrong tool.' },
        { tf: 'Marking a class final when you do not plan subclasses is a good habit.', a: true, y: 'It states your intent and lets Swift call methods faster.' },
        { fill: '___ class Wallet {\n  var coins = 0\n}', p: 'Stop anyone subclassing Wallet', a: 'final', w: ['private', 'static', 'let'], y: 'final class cannot be subclassed.' },
        { q: 'Which kind of type can use inheritance?', a: 'Only classes', w: ['Structs and classes', 'Enums only', 'Every type'], y: 'Structs and enums cannot inherit. Protocols give them shared behaviour instead.' },
        { build: 'final class Wallet {', p: 'Start a class Wallet that cannot be subclassed' }
      ] }
    ] },
    { t: 'Protocols and extensions', d: 'Describe what a type can do, and add to types you already have.', lessons: [
      { t: 'Protocols', s: [
        { k: 'A list of promises', x: ['A protocol lists what a type must provide, without saying how. Any struct, class or enum can conform by providing everything on the list.'], c: 'protocol Shape {\n  var area: Int { get }\n  func name() -> String\n}' },
        { q: 'What does a protocol describe?', a: 'What a type must provide, not how', w: ['How to store values on disk', 'A list of objects', 'A kind of loop'], y: 'A protocol is a list of requirements.' },
        { q: 'In the protocol, what does { get } after area mean?', a: 'A conforming type must let area be read', w: ['area is a method', 'area can never change', 'area must be private'], y: '{ get } asks for a readable property. A stored or calculated one will do.' },
        { k: 'Conforming', x: ['Write the protocol after a colon, as with Error. Then provide each requirement. Error was a protocol all along.'], c: 'struct Square: Shape {\n  var side: Int\n  var area: Int { side * side }\n  func name() -> String { "Square" }\n}\nlet s = Square(side: 3)\nprint("\\(s.name()) \\(s.area)")', o: 'Square 9' },
        { out: 'protocol Shape {\n  var area: Int { get }\n}\nstruct Rect: Shape {\n  var w: Int\n  var h: Int\n  var area: Int { w * h }\n}\nprint(Rect(w: 2, h: 5).area)', a: '10', w: ['7', '25', 'An error'], y: 'Rect provides area as w times h.' },
        { bug: ['protocol Shape {', '  var area: Int { get }', '  func name() -> String', '}', 'struct Dot: Shape {', '  var area: Int { 0 }', '}'], a: 4, y: 'Dot does not provide name(), so it does not conform to Shape.' },
        { k: 'More than one', x: ['A type can conform to several protocols, separated by commas. A class lists its superclass first.'], c: 'protocol Named { var name: String { get } }\nprotocol Aged { var age: Int { get } }\nstruct Pet: Named, Aged {\n  var name: String\n  var age: Int\n}' },
        { tf: 'A struct can conform to more than one protocol.', a: true, y: 'List them after the colon with commas.' },
        { fill: 'struct Pet: Named___ Aged {\n  var name: String\n  var age: Int\n}', a: ',', w: [':', '&', ';'], y: 'Commas separate the protocols.' },
        { match: [['protocol', 'a list of requirements'], ['conform', 'provide every requirement'], ['{ get }', 'must be readable'], ['Error', 'a protocol you already used']] },
        { build: 'struct Square: Shape {', p: 'Start a struct Square that conforms to Shape' }
      ] },
      { t: 'Protocols as types', s: [
        { k: 'Any shape will do', x: ['A protocol can be used as a type. any Shape means "some value of a type that conforms to Shape". An array of any Shape can hold squares and rectangles together.'], c: 'let shapes: [any Shape] = [Square(side: 2), Rect(w: 1, h: 3)]\nvar total = 0\nfor s in shapes {\n  total += s.area\n}\nprint(total)', o: '7' },
        { p: 'Square has area side times side and Rect has area w times h. What does this code print?', out: 'let shapes: [any Shape] = [Square(side: 3), Rect(w: 2, h: 2)]\nprint(shapes.map { $0.area })', a: '[9, 4]', w: ['[6, 4]', '13', '[3, 2]'], y: 'Each shape works out its own area.' },
        { q: 'What does [any Shape] hold?', a: 'Values of any type that conforms to Shape', w: ['Only Squares', 'Only the protocol itself', 'Any value at all, like Any'], y: 'Every item must conform to Shape, but the types can differ.' },
        { k: 'Functions that take a protocol', x: ['A parameter of type any Shape accepts every conforming type. The function can only use what the protocol promises.'], c: 'func report(_ s: any Shape) {\n  print("Area: \\(s.area)")\n}\nreport(Square(side: 4))\nreport(Rect(w: 2, h: 3))', o: 'Area: 16\nArea: 6' },
        { p: 'report, Square and Rect are from the cards above. What does this code print?', out: 'report(Rect(w: 5, h: 1))', a: 'Area: 5', w: ['Area: 6', 'Area: 25', 'An error'], y: '5 times 1 is 5.' },
        { bug: ['func report(_ s: any Shape) {', '  print(s.area)', '  print(s.side)', '}'], a: 2, y: 'Shape does not promise side, so the function cannot use it.' },
        { k: 'some instead of any', x: ['func report(_ s: some Shape) also accepts any conforming type, but each call uses one exact type that Swift knows in advance. It is a little faster and is often preferred for parameters.', 'Use any when one collection must mix different types.'], c: 'func report(_ s: some Shape) {\n  print("Area: \\(s.area)")\n}' },
        { q: 'You need one array holding both Squares and Rects. Which do you write?', a: '[any Shape]', w: ['[some Shape]', '[Square]', '[Shape.Type]'], y: 'Mixing different types in one collection needs any.' },
        { tf: 'A function taking any Shape can use every property of a Square.', a: false, y: 'It can only use what the Shape protocol promises.' },
        { q: 'Inside report, which properties of s can be used?', a: 'Only those the Shape protocol promises', w: ['Every property of every shape', 'None at all', 'Only side'], y: 'The function only knows s conforms to Shape.' },
        { build: 'let shapes: [any Shape] = []', p: 'Make an empty array called shapes that can hold any Shape' }
      ] },
      { t: 'Extensions', s: [
        { k: 'Adding to a type', x: ['An extension adds methods and calculated properties to a type that already exists, even one you did not write, such as Int or String.'], c: 'extension Int {\n  var squared: Int { self * self }\n}\nprint(4.squared)', o: '16' },
        { out: 'extension Int {\n  var squared: Int { self * self }\n}\nprint(7.squared)', a: '49', w: ['14', '7', 'An error'], y: 'self is 7, and 7 times 7 is 49.' },
        { q: 'Inside extension Int, what is self?', a: 'The Int the property is used on', w: ['The Int type itself', 'Always 0', 'The extension'], y: 'In 4.squared, self is 4.' },
        { out: 'extension String {\n  func shout() -> String {\n    uppercased() + "!"\n  }\n}\nprint("hi".shout())', a: 'HI!', w: ['hi!', 'HI', 'hi'], y: 'shout makes capitals and adds an exclamation mark.' },
        { k: 'Organising your own types', x: ['Extensions also split a long type into parts. Many Swift files put the main properties in the type and group methods in extensions below it.'], c: 'struct Pet {\n  var name: String\n}\nextension Pet {\n  func greet() -> String { "Hi, I am \\(name)" }\n}\nprint(Pet(name: "Kodo").greet())', o: 'Hi, I am Kodo' },
        { p: 'Pet and its extension are from the card above. What does this code print?', out: 'print(Pet(name: "Zoe").greet())', a: 'Hi, I am Zoe', w: ['Hi, I am name', 'Zoe', 'An error'], y: 'The extension method can use the name property.' },
        { k: 'Conforming in an extension', x: ['An extension can make a type conform to a protocol. This keeps each protocol\'s code together.'], c: 'protocol Named { var title: String { get } }\nstruct Book { var name: String }\nextension Book: Named {\n  var title: String { "Book: \\(name)" }\n}\nprint(Book(name: "Maps").title)', o: 'Book: Maps' },
        { bug: ['extension Int {', '  var count = 0', '}'], a: 1, y: 'Extensions cannot add stored properties, only calculated ones and methods.' },
        { tf: 'You can extend types you did not write, such as String.', a: true, y: 'Extensions work on any type, including the standard library\'s.' },
        { fill: '___ Int {\n  var doubled: Int { self * 2 }\n}', a: 'extension', w: ['struct', 'protocol', 'class'], y: 'extension adds to an existing type.' },
        { build: 'extension Book: Named {', p: 'Start an extension that makes Book conform to Named' }
      ] },
      { t: 'Default implementations', s: [
        { k: 'Behaviour for free', x: ['An extension on a protocol can provide a method for every conforming type. Types get it without writing it.'], c: 'protocol Shape {\n  var area: Int { get }\n}\nextension Shape {\n  func describe() -> String { "Area \\(area)" }\n}\nstruct Square: Shape { var side: Int; var area: Int { side * side } }\nprint(Square(side: 5).describe())', o: 'Area 25' },
        { p: 'Shape, its extension and Square are from the card above. What does this code print?', out: 'print(Square(side: 2).describe())', a: 'Area 4', w: ['Area 2', 'Square', 'An error'], y: 'Square gets describe from the protocol extension, and its area is 4.' },
        { q: 'Why is a default implementation useful?', a: 'Every conforming type gets the method without writing it', w: ['It makes the protocol private', 'It stops types conforming', 'It replaces the need for properties'], y: 'Write it once on the protocol and all conforming types share it.' },
        { k: 'Overriding the default', x: ['A conforming type can write its own version when it needs to. If the method is also listed in the protocol, Swift uses the type\'s own version even through any Shape.'], c: 'protocol Greeter {\n  func hello() -> String\n}\nextension Greeter {\n  func hello() -> String { "Hello" }\n}\nstruct Friendly: Greeter { }\nstruct Pirate: Greeter { func hello() -> String { "Ahoy" } }\nprint(Friendly().hello(), Pirate().hello())', o: 'Hello Ahoy' },
        { p: 'Greeter, Friendly and Pirate are from the card above. What does this code print?', out: 'let crew: [any Greeter] = [Pirate(), Friendly(), Pirate()]\nprint(crew.map { $0.hello() })', a: '["Ahoy", "Hello", "Ahoy"]', w: ['["Hello", "Hello", "Hello"]', '["Ahoy", "Ahoy", "Ahoy"]', '["Ahoy", "Hello"]'], y: 'Pirate uses its own version and Friendly uses the default.' },
        { k: 'Building on requirements', x: ['A default can use the protocol\'s own requirements. Here every Named type gets a greeting built from its name.'], c: 'protocol Named { var name: String { get } }\nextension Named {\n  var greeting: String { "Hi \\(name)" }\n}\nstruct Robot: Named { var name: String }\nprint(Robot(name: "Kodo").greeting)', o: 'Hi Kodo' },
        { p: 'Named, its extension and Robot are from the card above. What does this code print?', out: 'print(Robot(name: "Mia").greeting.count)', a: '6', w: ['3', '7', 'Hi Mia'], y: 'Hi Mia has 6 characters, counting the space.' },
        { tf: 'A protocol extension can provide methods to every conforming type.', a: true, y: 'This is how Swift shares behaviour without inheritance.' },
        { bug: ['protocol Shape { var area: Int { get } }', 'extension Shape {', '  func describe() -> String { "Area \\(area)" }', '}', 'struct Dot: Shape { }'], a: 4, y: 'Dot still has to provide area, which has no default.' },
        { match: [['protocol', 'lists requirements'], ['extension Shape', 'adds defaults for Shape'], ['any Shape', 'a value of some conforming type'], ['Friendly: Greeter', 'conforms to Greeter']] },
        { build: 'extension Shape {', p: 'Start an extension that adds to every Shape' }
      ] }
    ] },
    { t: 'Generics and standard protocols', d: 'Write code that works for many types, and use Swift\'s own protocols.', lessons: [
      { t: 'Generic functions', s: [
        { k: 'One function, many types', x: ['A generic function works with any type. A placeholder name in angle brackets, often T, stands for whatever type the caller uses.'], c: 'func twice<T>(_ value: T) -> [T] {\n  [value, value]\n}\nprint(twice(5))\nprint(twice("hi"))', o: '[5, 5]\n["hi", "hi"]' },
        { out: 'func twice<T>(_ value: T) -> [T] {\n  [value, value]\n}\nprint(twice(true))', a: '[true, true]', w: ['true', '[true]', 'An error'], y: 'T becomes Bool for this call.' },
        { q: 'In func twice<T>, what is T?', a: 'A placeholder for whatever type is passed in', w: ['A type called T that you must write', 'Always Int', 'The number of times'], y: 'T is filled in by Swift at each call.' },
        { k: 'T stays the same', x: ['Within one call, T is one type. If two parameters are both T, they must have the same type.'], c: 'func pair<T>(_ a: T, _ b: T) -> [T] {\n  [a, b]\n}\nprint(pair(1, 2))\n// pair(1, "two") is an error' },
        { bug: ['func pair<T>(_ a: T, _ b: T) -> [T] {', '  [a, b]', '}', 'let p = pair(3, "three")'], a: 3, y: 'Both values must be the same type T, but 3 is an Int and "three" is a String.' },
        { k: 'You have used generics already', x: ['Array, Dictionary, Set and Optional are all generic. [Int] is short for Array<Int>, and Int? is short for Optional<Int>.'], c: 'let a: Array<Int> = [1, 2]\nlet b: Optional<String> = "hi"\nprint(a.count)\nprint(b ?? "")', o: '2\nhi' },
        { q: 'What is [String] short for?', a: 'Array<String>', w: ['Set<String>', 'String?', 'Dictionary<String>'], y: 'The square bracket form is short for the generic Array type.' },
        { out: 'func lastOf<T>(_ items: [T]) -> T? {\n  items.last\n}\nprint(lastOf(["a", "b", "c"]) ?? "none")', a: 'c', w: ['a', 'none', '["c"]'], y: 'T is String here, and the last item is c.' },
        { tf: 'A generic function must be written again for each type.', a: false, y: 'One generic function works for every type.' },
        { fill: 'func twice___(_ value: T) -> [T] {\n  [value, value]\n}', a: '<T>', w: ['(T)', '[T]', '{T}'], y: 'The placeholder goes in angle brackets after the name.' },
        { build: 'func twice<T>(_ value: T)', p: 'Write the start of a generic function twice that takes one value of type T' }
      ] },
      { t: 'Constraints', s: [
        { k: 'Only types that can be compared', x: ['Some code needs more than "any type". To use > the type must be Comparable. Write the protocol after the placeholder: <T: Comparable>.'], c: 'func largest<T: Comparable>(_ a: T, _ b: T) -> T {\n  a > b ? a : b\n}\nprint(largest(3, 9))\nprint(largest("Mia", "Ada"))', o: '9\nMia' },
        { out: 'func largest<T: Comparable>(_ a: T, _ b: T) -> T {\n  a > b ? a : b\n}\nprint(largest(2.5, 1.5))', a: '2.5', w: ['1.5', '4.0', 'An error'], y: 'Double is Comparable, and 2.5 is the larger.' },
        { q: 'Why is <T: Comparable> needed in largest?', a: 'So Swift knows > works on T', w: ['To make it faster', 'So T can be printed', 'Every generic needs it'], y: 'Without the constraint, Swift cannot be sure T supports >.' },
        { bug: ['func largest<T>(_ a: T, _ b: T) -> T {', '  a > b ? a : b', '}'], a: 1, y: 'T has no constraint, so > cannot be used. Write <T: Comparable>.' },
        { k: 'Equatable', x: ['Equatable means a type supports ==. Int, String, Double and Bool are all Equatable and Comparable.'], c: 'func count<T: Equatable>(_ x: T, in items: [T]) -> Int {\n  items.filter { $0 == x }.count\n}\nprint(count("a", in: ["a", "b", "a"]))', o: '2' },
        { p: 'count(_:in:) is the function from the card above. What does this code print?', out: 'print(count(3, in: [1, 3, 3, 3, 2]))', a: '3', w: ['1', '4', '5'], y: 'There are three 3s.' },
        { k: 'Constraints on extensions', x: ['An extension can apply only when the items meet a constraint. This one adds a total to arrays of Ints, but not to arrays of strings.'], c: 'extension Array where Element == Int {\n  var total: Int { reduce(0, +) }\n}\nprint([4, 5, 6].total)', o: '15' },
        { out: 'extension Array where Element == Int {\n  var total: Int { reduce(0, +) }\n}\nprint([10, 20].total)', a: '30', w: ['1020', '2', 'An error'], y: 'total adds the items: 10 + 20.' },
        { match: [['T', 'a placeholder type'], ['T: Comparable', 'T must support < and >'], ['T: Equatable', 'T must support =='], ['where Element == Int', 'only for arrays of Int']] },
        { tf: 'String is Comparable, so largest works on strings.', a: true, y: 'Strings can be compared with < and >.' },
        { build: 'extension Array where Element == Int {', p: 'Start an extension that only applies to arrays of Int' }
      ] },
      { t: 'A generic type', s: [
        { k: 'A stack', x: ['Types can be generic too. A stack is a pile: you push items on top and pop them off the top. Element is the placeholder for the item type.'], c: 'struct Stack<Element> {\n  private var items: [Element] = []\n  mutating func push(_ item: Element) { items.append(item) }\n  mutating func pop() -> Element? { items.popLast() }\n  var count: Int { items.count }\n}' },
        { q: 'Why does pop() give Element? instead of plain Element?', a: 'The stack might be empty', w: ['Every generic must be optional', 'Element is always a String', 'push might fail'], y: 'popLast gives nil when there is nothing left.' },
        { p: 'Stack is the struct from the card above. What does this code print?', out: 'var s = Stack<Int>()\ns.push(1)\ns.push(2)\ns.push(3)\nprint(s.pop() ?? 0)\nprint(s.count)', a: '3\n2', w: ['1\n2', '3\n3', '1\n3'], y: 'The last item pushed, 3, comes off first, leaving 2 items.' },
        { p: 'Stack is the struct from the card above. What does this code print?', out: 'var s = Stack<String>()\ns.push("a")\ns.push("b")\n_ = s.pop()\nprint(s.pop() ?? "empty")\nprint(s.pop() ?? "empty")', a: 'a\nempty', w: ['b\na', 'a\nb', 'b\nempty'], y: 'b comes off first, then a, then the stack is empty.' },
        { k: 'Choosing the type', x: ['Write the type in angle brackets when you make one: Stack<Int>(), Stack<String>(). Once chosen, only that type can go in.'], c: 'var words = Stack<String>()\nwords.push("hi")\nwords.push(5) // error: 5 is not a String' },
        { bug: ['var s = Stack<Int>()', 's.push(4)', 's.push("five")'], a: 2, y: 'This stack holds Ints, so a String cannot be pushed.' },
        { q: 'A stack gives back the last item put in first. What is this order called?', a: 'Last in, first out', w: ['First in, first out', 'Sorted order', 'Random order'], y: 'The newest item is always on top.' },
        { k: 'Where stacks are used', x: ['Undo in an editor is a stack: each change is pushed, and undo pops the most recent. Checking that brackets match is another classic use.'], c: 'var undo = Stack<String>()\nundo.push("typed hi")\nundo.push("deleted o")\nprint(undo.pop() ?? "nothing")', o: 'deleted o' },
        { tf: 'Stack<Int> and Stack<String> are made from the same generic code.', a: true, y: 'One generic type serves every element type.' },
        { fill: 'struct Stack<___> {\n  private var items: [Element] = []\n}', a: 'Element', w: ['T', 'Int', 'Stack'], y: 'The placeholder in the angle brackets is used inside as Element.' },
        { build: 'var s = Stack<Int>()', p: 'Make an empty stack of Ints called s that can change' }
      ] },
      { t: 'Swift\'s own protocols', s: [
        { k: 'Equatable for free', x: ['Add : Equatable to a struct whose properties are all Equatable, and Swift writes == for you.'], c: 'struct Point: Equatable {\n  var x: Int\n  var y: Int\n}\nprint(Point(x: 1, y: 2) == Point(x: 1, y: 2))\nprint(Point(x: 1, y: 2) == Point(x: 2, y: 1))', o: 'true\nfalse' },
        { out: 'struct Point: Equatable {\n  var x: Int\n  var y: Int\n}\nlet a = Point(x: 3, y: 3)\nprint(a == Point(x: 3, y: 4))', a: 'false', w: ['true', 'An error', '3'], y: 'The y values differ, so the points are not equal.' },
        { k: 'Hashable', x: ['Hashable is what a type needs to go in a Set or be a dictionary key. Like Equatable, Swift writes it for you when every property is Hashable.'], c: 'struct Point: Hashable {\n  var x: Int\n  var y: Int\n}\nlet visited = Set([Point(x: 0, y: 0), Point(x: 0, y: 0), Point(x: 1, y: 0)])\nprint(visited.count)', o: '2' },
        { q: 'Which protocol must a type conform to before it can be a dictionary key?', a: 'Hashable', w: ['Comparable', 'Error', 'CustomStringConvertible'], y: 'Dictionaries and sets need Hashable keys and items.' },
        { k: 'Comparable and static', x: ['Comparable needs a < function. It belongs to the type rather than to one value, so it is marked static. Then sorted() and max() just work.'], c: 'struct Level: Comparable {\n  var number: Int\n  static func < (a: Level, b: Level) -> Bool {\n    a.number < b.number\n  }\n}\nlet levels = [Level(number: 3), Level(number: 1)]\nprint(levels.sorted().map { $0.number })', o: '[1, 3]' },
        { p: 'Level is the struct from the card above. What does this code print?', out: 'let levels = [Level(number: 4), Level(number: 9), Level(number: 2)]\nprint(levels.max()?.number ?? 0)', a: '9', w: ['4', '2', '0'], y: 'max uses the < that Level provides.' },
        { k: 'Choosing how it prints', x: ['CustomStringConvertible asks for one property, description. print uses it, and so does string interpolation.'], c: 'struct Point: CustomStringConvertible {\n  var x: Int\n  var y: Int\n  var description: String { "(\\(x), \\(y))" }\n}\nprint(Point(x: 2, y: 5))', o: '(2, 5)' },
        { p: 'Point is the struct from the card above. What does this code print?', out: 'let p = Point(x: 7, y: 0)\nprint("At \\(p)")', a: 'At (7, 0)', w: ['At Point(x: 7, y: 0)', 'At p', 'At 7, 0'], y: 'Interpolation uses description too.' },
        { match: [['Equatable', 'supports =='], ['Hashable', 'can go in a Set'], ['Comparable', 'supports <, so it can be sorted'], ['CustomStringConvertible', 'chooses how it prints']] },
        { bug: ['struct Level: Comparable {', '  var number: Int', '  func < (a: Level, b: Level) -> Bool {', '    a.number < b.number', '  }', '}'], a: 2, y: 'The < function belongs to the type, so it must be static func <.' },
        { tf: 'Swift can write == for a struct whose properties are all Equatable.', a: true, y: 'Adding : Equatable is enough. Swift compares every property.' },
        { build: 'struct Point: Equatable {', p: 'Start a struct Point that Swift can compare with ==' }
      ] }
    ] },
    { t: 'Composition and project layout', d: 'Build types from other types, depend on protocols, and lay out a package.', lessons: [
      { t: 'Has a, not is a', s: [
        { k: 'Building from parts', x: ['Instead of inheriting, a type can hold other types as properties. A car is not a kind of engine. It has an engine. This is called composition.'], c: 'struct Engine { var power: Int }\nstruct Wheels { var count: Int }\nstruct Car {\n  var engine: Engine\n  var wheels: Wheels\n}\nlet car = Car(engine: Engine(power: 90), wheels: Wheels(count: 4))\nprint(car.engine.power)', o: '90' },
        { p: 'Engine, Wheels and Car are from the card above. What does this code print?', out: 'var car = Car(engine: Engine(power: 60), wheels: Wheels(count: 4))\ncar.engine.power += 20\nprint(car.engine.power)', a: '80', w: ['60', '20', '4'], y: 'The engine inside the car is changed from 60 to 80.' },
        { q: 'Which relationship suits composition?', a: 'A game has a scoreboard', w: ['A dog is an animal', 'A square is a shape', 'A puppy is a dog'], y: 'Has a means a part. Is a describes a kind.' },
        { k: 'Swapping parts', x: ['Parts can be swapped without touching the type that holds them. Inheritance fixes the parent forever, but a property can hold a different part at any time.'], c: 'var car = Car(engine: Engine(power: 90), wheels: Wheels(count: 4))\ncar.engine = Engine(power: 150)\nprint(car.engine.power)', o: '150' },
        { tf: 'Composition means a type holds other types as properties.', a: true, y: 'The type is built from parts.' },
        { k: 'Small types, clear jobs', x: ['Each part does one job and can be tested alone. The type that holds them just coordinates.'], c: 'struct Scoreboard {\n  private(set) var points = 0\n  mutating func add(_ n: Int) { points += n }\n}\nstruct Game {\n  var board = Scoreboard()\n  mutating func goal() { board.add(3) }\n}' },
        { p: 'Scoreboard and Game are from the card above. What does this code print?', out: 'var game = Game()\ngame.goal()\ngame.goal()\nprint(game.board.points)', a: '6', w: ['3', '2', '0'], y: 'Each goal adds 3 through the scoreboard.' },
        { bug: ['var game = Game()', 'game.goal()', 'game.board.points = 100'], a: 2, y: 'points is private(set), so only Scoreboard can change it.' },
        { match: [['is a', 'inheritance'], ['has a', 'composition'], ['Car holds an Engine', 'a part inside'], ['Dog: Animal', 'a kind of Animal']] },
        { q: 'Why is a part in a property easier to change than a superclass?', a: 'A property can hold a different part at any time', w: ['Properties are always private', 'Superclasses cannot have methods', 'Parts cannot be structs'], y: 'The superclass is fixed when the class is written. A part can be swapped.' },
        { build: 'car.engine = Engine(power: 150)', p: 'Give car a new engine with power 150' }
      ] },
      { t: 'Depending on protocols', s: [
        { k: 'Asking for a job, not a type', x: ['A type can hold a protocol instead of a concrete type. It then works with anything that does the job. This is called dependency injection: the part is passed in from outside.'], c: 'protocol Notifier { func send(_ message: String) }\nstruct PrintNotifier: Notifier {\n  func send(_ message: String) { print("Sent: \\(message)") }\n}\nstruct Shop {\n  let notifier: any Notifier\n  func order(_ item: String) { notifier.send("Order for \\(item)") }\n}\nShop(notifier: PrintNotifier()).order("tea")', o: 'Sent: Order for tea' },
        { p: 'Notifier, PrintNotifier and Shop are from the card above. What does this code print?', out: 'let shop = Shop(notifier: PrintNotifier())\nshop.order("cake")', a: 'Sent: Order for cake', w: ['Order for cake', 'Sent: cake', 'Nothing'], y: 'Shop builds the message and PrintNotifier prints it.' },
        { q: 'Why does Shop hold any Notifier rather than PrintNotifier?', a: 'So any notifier, such as email or a test one, can be passed in', w: ['PrintNotifier is private', 'It is faster', 'Structs cannot hold structs'], y: 'Depending on the protocol keeps Shop free of one fixed choice.' },
        { k: 'A test double', x: ['In a test you do not want real emails. Pass in a stand-in that just records what it was asked to send. It is a class so its record can change inside send.'], c: 'final class SpyNotifier: Notifier {\n  var sent: [String] = []\n  func send(_ message: String) { sent.append(message) }\n}\nlet spy = SpyNotifier()\nShop(notifier: spy).order("jam")\nprint(spy.sent)', o: '["Order for jam"]' },
        { p: 'SpyNotifier and Shop are from the cards above. What does this code print?', out: 'let spy = SpyNotifier()\nlet shop = Shop(notifier: spy)\nshop.order("tea")\nshop.order("pie")\nprint(spy.sent.count)', a: '2', w: ['1', '0', '["tea", "pie"]'], y: 'Two orders were sent, and the spy recorded both.' },
        { q: 'Why is SpyNotifier a class?', a: 'So the shop and the test share the same record of messages', w: ['Protocols only work with classes', 'Structs cannot have arrays', 'To make it final'], y: 'The test keeps a reference to the same spy the shop uses, and reads what was sent.' },
        { tf: 'Dependency injection means passing a part in from outside instead of making it inside.', a: true, y: 'The caller decides which part to use.' },
        { bug: ['struct Shop {', '  let notifier = PrintNotifier()', '  func order(_ item: String) {', '    notifier.send(item)', '  }', '}'], a: 1, y: 'The shop makes its own PrintNotifier, so a test cannot swap it. Take any Notifier as a property and pass it in.' },
        { fill: 'struct Shop {\n  let notifier: ___ Notifier\n}', a: 'any', w: ['some', 'class', 'is'], y: 'A stored property that holds any conforming type uses any.' },
        { build: 'let notifier: any Notifier', p: 'Declare a property notifier that can hold any Notifier' }
      ] },
      { t: 'Keeping types tidy', s: [
        { k: 'One job each', x: ['A type that does many jobs becomes hard to change. If you describe a type and need the word "and" several times, split it.'], c: '// Too much:\n// struct App: loads files AND talks to the server\n//   AND formats prices AND draws the screen' },
        { q: 'A type loads files, formats prices and sends email. What should you do?', a: 'Split it into smaller types with one job each', w: ['Add more methods to it', 'Make it a class', 'Make every property private'], y: 'Small focused types are easier to understand, test and change.' },
        { k: 'Grouping with extensions', x: ['Inside one file, use extensions to group related methods, and // MARK: comments to label the groups. Xcode shows these labels in its menus.'], c: 'struct Basket {\n  var items: [String] = []\n}\n// MARK: - Changing\nextension Basket {\n  mutating func add(_ item: String) { items.append(item) }\n}\n// MARK: - Reading\nextension Basket { var isEmpty: Bool { items.isEmpty } }' },
        { q: 'What is // MARK: - Changing for?', a: 'A label that groups the code below it, shown in Xcode', w: ['A command that runs the code', 'A test', 'A required part of extensions'], y: 'It is a comment with a special meaning for the editor.' },
        { p: 'Basket and its extensions are from the card above. What does this code print?', out: 'var b = Basket()\nb.add("tea")\nprint(b.isEmpty)', a: 'false', w: ['true', 'tea', '1'], y: 'One item was added, so the basket is not empty.' },
        { k: 'Private helpers', x: ['Small helper methods used only inside a type should be private. Callers then see a short, clear list of what the type offers.'], c: 'struct Price {\n  var pence: Int\n  var text: String { "£" + pounds + "." + rest }\n  private var pounds: String { String(pence / 100) }\n  private var rest: String { pence % 100 < 10 ? "0\\(pence % 100)" : "\\(pence % 100)" }\n}\nprint(Price(pence: 1205).text)', o: '£12.05' },
        { p: 'Price is the struct from the card above. What does this code print?', out: 'print(Price(pence: 350).text)', a: '£3.50', w: ['£3.5', '£350', '£35.0'], y: '350 pence is 3 pounds and 50 pence.' },
        { bug: ['let p = Price(pence: 99)', 'print(p.text)', 'print(p.pounds)'], a: 2, y: 'pounds is a private helper, so it cannot be used outside Price.' },
        { tf: 'Making helpers private makes a type easier to use correctly.', a: true, y: 'Callers only see the parts meant for them.' },
        { q: 'Which methods of a type should usually be private?', a: 'Helpers used only inside the type', w: ['Every method', 'Methods that hand back a value', 'Methods with parameters'], y: 'Keep the public face of a type small and clear.' },
        { build: '// MARK: - Reading', p: 'Write a MARK comment labelling a group called Reading' }
      ] },
      { t: 'Laying out a package', s: [
        { k: 'Library and program', x: ['A tidy package keeps most code in a library target and a small program target that uses it. Tests check the library.', 'Each target is a folder: code under Sources, tests under Tests.'], c: 'Todo/\n  Package.swift\n  Sources/\n    TodoCore/     (the library: models and logic)\n    todo/         (the program: main.swift)\n  Tests/\n    TodoCoreTests/' },
        { q: 'In the layout on the card, where does the logic for tasks live?', a: 'Sources/TodoCore', w: ['Sources/todo', 'Tests/TodoCoreTests', 'Package.swift'], y: 'The library target holds the models and logic.' },
        { q: 'Why keep the program target small?', a: 'So the logic lives in a library that tests and other programs can use', w: ['Programs cannot hold structs', 'Swift limits programs to one file', 'To make it run faster'], y: 'Logic in a library can be tested and reused.' },
        { k: 'Targets in Package.swift', x: ['Each folder is listed as a target. dependencies says which targets one uses.'], c: 'targets: [\n  .target(name: "TodoCore"),\n  .executableTarget(name: "todo", dependencies: ["TodoCore"]),\n  .testTarget(name: "TodoCoreTests", dependencies: ["TodoCore"])\n]' },
        { match: [['.target', 'a library'], ['.executableTarget', 'a runnable program'], ['.testTarget', 'tests'], ['dependencies', 'which targets it uses']] },
        { k: 'public across modules', x: ['Each target is a module, so main.swift must import TodoCore. Only public things can be seen across modules.', 'A public struct\'s free initialiser is not public, so write a public init too.'], c: 'public struct TodoItem {\n  public var title: String\n  public init(title: String) {\n    self.title = title\n  }\n}' },
        { bug: ['// in Sources/TodoCore/TodoItem.swift', 'public struct TodoItem {', '  public var title: String', '}', '// in Sources/todo/main.swift', 'let t = TodoItem(title: "Shop")'], a: 5, y: 'The free initialiser is internal, so main.swift cannot use it. TodoItem needs a public init, and main.swift needs import TodoCore.' },
        { q: 'Why does the card write public init?', a: 'The automatic initialiser is not public, so other modules cannot use it', w: ['init must always be written by hand', 'public structs cannot have properties', 'To make TodoItem a class'], y: 'Code in another module needs a public way to make a TodoItem.' },
        { tf: 'Code in Sources/todo can use TodoCore types without import.', a: false, y: 'They are different modules, so main.swift needs import TodoCore.' },
        { fill: '___ struct TodoItem {\n  public var title: String\n}', p: 'Let other modules use TodoItem', a: 'public', w: ['private', 'internal', 'open'], y: 'public makes the type visible to other modules.' },
        { build: '.target(name: "TodoCore")', p: 'List a library target called TodoCore' }
      ] }
    ] }
  ]
});

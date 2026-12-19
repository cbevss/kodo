'use strict';
K.section('cpp', {
  t: 'Designing bigger code', d: 'Classes in depth, operators, inheritance, templates, composition and the layout of a real project.',
  units: [
    { t: 'Classes in depth', d: 'Initialiser lists, several constructors, static members and classes across two files.', lessons: [
      { t: 'Initialiser lists', s: [
        { k: 'Member initialiser list', x: ['A constructor can fill its members before its body runs: a colon after the round brackets, then each member with its value in brackets. This is a member initialiser list.', 'It is the usual modern way to write constructors.'], c: 'class Pet {\n  std::string name;\n  int age;\npublic:\n  Pet(std::string n, int a) : name(n), age(a) {}\n  std::string info() const { return name + " " + std::to_string(age); }\n};\n// in main\nstd::cout << Pet("Kodo", 3).info();', o: 'Kodo 3' },
        { out: 'std::cout << Pet("Rex", 5).info();', p: 'Pet is the class from the card. What does this print?', a: 'Rex 5', w: ['Rex5', 'Kodo 3', '5 Rex'], y: 'name gets Rex and age gets 5, and info puts a space between them.' },
        { out: 'Pet p("Mia", 2);\nstd::cout << p.info();', p: 'Pet is the class from the card. What does this print?', a: 'Mia 2', w: ['Mia', '2 Mia', 'Kodo 3'], y: 'The initialiser list fills name and age from the two values.' },
        { fill: 'Pet(std::string n, int a) ___ name(n), age(a) {}', p: 'Start the member initialiser list', a: ':', w: [';', '::', '='], y: 'A single colon starts the list.' },
        { q: 'In the card, what does {} at the end of the constructor mean?', a: 'The body is empty, because the list did all the work', w: ['The object is empty', 'The constructor returns nothing useful', 'The members are set to 0'], y: 'Everything happened in the list, so the body has nothing left to do.' },
        { k: 'const members', x: ['A const member never changes after the object is made. It must be set in the initialiser list, because by the time the body runs it is too late.'], c: 'class Account {\n  const int id;\npublic:\n  Account(int i) : id(i) {}\n  int get_id() const { return id; }\n};\n// in main\nAccount a(42);\nstd::cout << a.get_id();', o: '42' },
        { bug: ['class Badge {', '  const int level;', 'public:', '  Badge(int l) { level = l; }', '};'], a: 3, y: 'A const member cannot be set in the body. Write Badge(int l) : level(l) {}.' },
        { tf: 'A const member can be given its value in the constructor body.', a: false, y: 'It must be set in the initialiser list.' },
        { k: 'Default member values', x: ['A member can have a value where it is written, such as int lives = 3;. A constructor that does not set it in its list keeps that value.'], c: 'class Player {\n  std::string name;\n  int lives = 3;\npublic:\n  Player(std::string n) : name(n) {}\n  int get_lives() const { return lives; }\n};\n// in main\nstd::cout << Player("Zoe").get_lives();', o: '3' },
        { q: 'Player("Sam") is made with the class from the card. What is its lives?', a: '3', w: ['0', 'Nothing yet', 'Whatever was in memory'], y: 'The constructor leaves lives alone, so it keeps its default of 3.' },
        { build: 'Pet(std::string n) : name(n) {}', p: 'Write a Pet constructor that sets name from n in an initialiser list' }
      ] },
      { t: 'Several constructors', s: [
        { k: 'More than one way to make it', x: ['A class can have several constructors with different parameters, like overloaded functions. C++ picks the one that matches the values given.'], c: 'class Timer {\n  int seconds;\npublic:\n  Timer() : seconds(60) {}\n  Timer(int s) : seconds(s) {}\n  int get() const { return seconds; }\n};\n// in main\nstd::cout << Timer().get() << " " << Timer(90).get();', o: '60 90' },
        { out: 'std::cout << Timer(5).get();', p: 'Timer is the class from the card. What does this print?', a: '5', w: ['60', '65', '0'], y: 'One value is given, so Timer(int s) runs.' },
        { q: 'Which Timer constructor runs for Timer t; with nothing after the name?', a: 'Timer()', w: ['Timer(int s)', 'Both, one after the other', 'Neither, so it is an error'], y: 'No values are given, so the constructor with no parameters runs.' },
        { k: 'The default constructor', x: ['A constructor with no parameters is the default constructor. Once a class has any other constructor, C++ stops making a default one for you.', 'Write Score() = default; to keep one that uses the default member values.'], c: 'class Score {\n  int points = 0;\npublic:\n  Score() = default;\n  Score(int p) : points(p) {}\n  int get() const { return points; }\n};\n// in main\nstd::cout << Score().get() + Score(7).get();', o: '7' },
        { out: 'Score a;\nScore b(4);\nstd::cout << a.get() << b.get();', p: 'Score is the class from the card. What does this print?', a: '04', w: ['44', '4', '40'], y: 'a uses the default constructor, so points stays 0.' },
        { bug: ['class Box {', '  int w;', 'public:', '  Box(int a) : w(a) {}', '};', '// in main', 'Box b;'], a: 6, y: 'Box only has a constructor that takes an int, so Box b; with no value is an error.' },
        { tf: 'Score() = default; gives a default constructor that keeps the default member values.', a: true, y: 'The compiler writes it, and points starts at its default, 0.' },
        { k: 'Curly brackets', x: ['Objects can also be made with curly brackets: Score s{7};. This works for almost every type. For a vector, curly brackets list the values, as section 6 showed.', 'It also refuses narrowing, such as squeezing 2.5 into an int, so mistakes show up as errors.'], c: 'Score s{7};\nstd::cout << s.get();', o: '7' },
        { tf: 'int n{2.5}; compiles and stores 2.', a: false, y: 'Curly brackets refuse to lose the .5, so it is an error.' },
        { match: [['Timer()', 'the default constructor'], ['Timer(int s)', 'a constructor taking one int'], ['= default', 'let the compiler write it'], ['Score s{7};', 'make an object with curly brackets']] },
        { build: 'Score() = default;', p: 'Ask the compiler to write the default constructor for Score' }
      ] },
      { t: 'Static members', s: [
        { k: 'Shared by every object', x: ['A static member belongs to the class itself, not to each object. All objects share the one copy.', 'inline static int count = 0; gives it a starting value inside the class.'], c: 'class Pet {\npublic:\n  inline static int count = 0;\n  Pet() { count++; }\n};\n// in main\nPet a;\nPet b;\nstd::cout << Pet::count;', o: '2' },
        { out: 'Pet a;\nPet b;\nPet c;\nstd::cout << Pet::count;', p: 'Pet is the class from the card, and no other Pets have been made. What does this print?', a: '3', w: ['1', '0', '2'], y: 'Each constructor adds 1 to the one shared count.' },
        { q: 'How many copies of a static member are there?', a: 'One, shared by every object', w: ['One per object', 'None until one is made', 'Two'], y: 'It belongs to the class, not to each object.' },
        { k: 'Static functions', x: ['A static member function is called on the class: ClassName::function(). It has no object, so it can only use static members.'], c: 'class Temp {\npublic:\n  static double to_f(double c) { return c * 9 / 5 + 32; }\n};\n// in main\nstd::cout << Temp::to_f(100);', o: '212' },
        { out: 'std::cout << Temp::to_f(0);', p: 'Temp is the class from the card. What does this print?', a: '32', w: ['0', '212', '-32'], y: '0 x 9 / 5 is 0, and add 32 gives 32.' },
        { fill: 'std::cout << Temp___to_f(20);', p: 'Call the static function to_f of Temp', a: '::', w: ['.', '->', ':'], y: 'Static members are reached through the class name and ::.' },
        { bug: ['class Shop {', '  int stock = 4;', 'public:', '  static int get() { return stock; }', '};'], a: 3, y: 'A static function has no object, so it cannot use the ordinary member stock.' },
        { k: 'Constants of the class', x: ['static constexpr makes a constant that belongs to the class. constexpr means its value is known when compiling.'], c: 'class Team {\npublic:\n  static constexpr int max_size = 5;\n};\n// in main\nstd::cout << Team::max_size * 2;', o: '10' },
        { tf: 'A static member function can be called without making any object.', a: true, y: 'It belongs to the class, so Temp::to_f(100) needs no Temp.' },
        { match: [['static member', 'one copy shared by all objects'], ['static function', 'called on the class, with no object'], ['static constexpr', 'a constant of the class'], ['Pet::count', 'reach a static member']] },
        { build: 'std::cout << Pet::count;', p: 'Print the static member count of Pet' }
      ] },
      { t: 'A class across two files', s: [
        { k: 'The class in the header', x: ['In a real project a class is split in two. The header holds the class, with the first line of each member function.', 'The bodies go in the .cpp file.'], c: '// counter.h\n#pragma once\nclass Counter {\n  int n = 0;\npublic:\n  void add();\n  int get() const;\n};' },
        { q: 'Where does the line void add(); go?', a: 'Inside the class in counter.h', w: ['In main.cpp', 'Below main', 'Nowhere, it is not needed'], y: 'The header lists what the class offers.' },
        { k: 'Bodies in the .cpp file', x: ['In the .cpp file, each body is written with the class name and :: in front, so C++ knows which class it belongs to.', 'const is written again on functions that promised it.'], c: '// counter.cpp\n#include "counter.h"\n\nvoid Counter::add() { n++; }\nint Counter::get() const { return n; }' },
        { fill: 'void ___::add() { n++; }', p: 'Write the body of Counter\'s add in counter.cpp', a: 'Counter', w: ['counter', 'class', 'this'], y: 'The class name and :: say whose add this is.' },
        { bug: ['#include "counter.h"', 'void add() { n++; }', 'int Counter::get() const { return n; }'], a: 1, y: 'Without Counter:: this is a new, separate function, and it has no n.' },
        { tf: 'In counter.cpp, get must be written int Counter::get() const, with const again.', a: true, y: 'The const is part of the function, so it appears in both places.' },
        { k: 'this', x: ['Inside a member function, this points at the object the function was called on. this->name is the member name.', 'It helps when a parameter has the same name as a member.'], c: 'class Pet {\n  std::string name;\npublic:\n  void set_name(std::string name) { this->name = name; }\n  std::string get() const { return name; }\n};\n// in main\nPet p; p.set_name("Kodo");\nstd::cout << p.get();', o: 'Kodo' },
        { out: 'Pet p;\np.set_name("Leo");\np.set_name("Zoe");\nstd::cout << p.get();', p: 'Pet is the class from the card. What does this print?', a: 'Zoe', w: ['Leo', 'LeoZoe', 'Kodo'], y: 'The second call replaces the name.' },
        { q: 'What is this inside a member function?', a: 'A pointer to the object the function was called on', w: ['The class itself', 'A copy of the object', 'The first parameter'], y: 'this->x reaches the member x of that object.' },
        { match: [['counter.h', 'the class and its member declarations'], ['counter.cpp', 'the bodies of the member functions'], ['Counter::add', 'the add that belongs to Counter'], ['this->n', 'the member n of this object']] },
        { build: 'void Counter::add() { n++; }', p: 'Write the body of Counter\'s add, which adds 1 to n' }
      ] }
    ] },
    { t: 'Value types and operators', d: 'Give your own types +, <<, == and <, and understand copies.', lessons: [
      { t: 'Your own +', s: [
        { k: 'Operators for your types', x: ['C++ lets you say what + means for your own type: write a function called operator+.', 'Here two Money values add up to a new Money.'], c: 'struct Money {\n  int pence;\n};\nMoney operator+(Money a, Money b) {\n  return Money{a.pence + b.pence};\n}\n// in main\nMoney t = Money{150} + Money{75};\nstd::cout << t.pence;', o: '225' },
        { out: 'Money a{10};\nMoney b{5};\nstd::cout << (a + b + b).pence;', p: 'Money and its + are from the card. What does this print?', a: '20', w: ['15', '105', '10'], y: '10 add 5 add 5 is 20.' },
        { fill: 'Money ___(Money a, Money b) {', p: 'Start the function that gives Money a +', a: 'operator+', w: ['plus', 'add+', '+operator'], y: 'The function is named operator followed by the symbol.' },
        { q: 'What does Money{150} + Money{75} call?', a: 'The function operator+', w: ['A built-in + for structs', 'Money\'s constructor twice and nothing else', 'std::accumulate'], y: 'C++ turns a + b into operator+(a, b).' },
        { k: 'Other operators', x: ['The same works for -, * and the others. Make them do what a reader expects: + should add, not print or delete things.'], c: 'struct Vec { int x; int y; };\nVec operator*(Vec v, int k) {\n  return Vec{v.x * k, v.y * k};\n}\n// in main\nVec v = Vec{2, 3} * 4;\nstd::cout << v.x << "," << v.y;', o: '8,12' },
        { out: 'Vec v = Vec{1, 5} * 3;\nstd::cout << v.y - v.x;', p: 'Vec and its * are from the card. What does this print?', a: '12', w: ['4', '15', '3'], y: 'v is {3, 15}, and 15 take away 3 is 12.' },
        { tf: 'It is a good idea for operator+ to print a message instead of adding.', a: false, y: 'Readers expect + to add. Surprising operators cause bugs.' },
        { k: '+= as a member', x: ['Operators that change the object, such as +=, are usually member functions. They return *this, the object itself, by reference.'], c: 'struct Money {\n  int pence;\n  Money& operator+=(Money other) { pence += other.pence; return *this; }\n};\n// in main\nMoney m{100};\nm += Money{20};\nstd::cout << m.pence;', o: '120' },
        { out: 'Money m{5};\nm += Money{5};\nm += Money{10};\nstd::cout << m.pence;', p: 'Money with += is from the card. What does this print?', a: '20', w: ['10', '15', '5'], y: '5, then 10, then 20.' },
        { bug: ['struct Money {', '  int pence;', '  Money& operator+=(Money other) { pence += other.pence; return other; }', '};'], a: 2, y: '+= should return the changed object, *this, not the other value.' },
        { build: 'Money t = a + b;', p: 'Store a plus b in a new Money called t' }
      ] },
      { t: 'Printing with <<', s: [
        { k: 'operator<<', x: ['std::cout << p works for your type once you write operator<<. It takes the stream by reference, writes to it, and returns it.'], c: 'struct Point { int x; int y; };\nstd::ostream& operator<<(std::ostream& out, const Point& p) {\n  return out << "(" << p.x << ", " << p.y << ")";\n}\n// in main\nPoint p{3, 4};\nstd::cout << p << "\\n";', o: '(3, 4)' },
        { out: 'std::cout << Point{0, -1};', p: 'Point and its << are from the card. What does this print?', a: '(0, -1)', w: ['0, -1', '(0,-1)', 'Point'], y: 'operator<< writes the brackets and the comma with a space.' },
        { out: 'std::cout << Point{1, 2} << Point{5, 6};', p: 'Point and its << are from the card. What does this print?', a: '(1, 2)(5, 6)', w: ['(1, 2) (5, 6)', '(1, 2)\n(5, 6)', '(5, 6)(1, 2)'], y: 'Nothing is printed between the two points.' },
        { k: 'Works with any stream', x: ['Because it takes std::ostream&, the same operator writes to files and string streams as well as std::cout.'], c: 'std::ostringstream s;\ns << Point{7, 8};\nstd::cout << s.str();', o: '(7, 8)' },
        { tf: 'The operator<< from the card can also write a Point to a std::ofstream.', a: true, y: 'File streams are output streams too.' },
        { k: 'Why return the stream?', x: ['std::cout << a << b runs as (std::cout << a) << b. Each << must give back the stream, so the next << has something to write to.'] },
        { q: 'Why does operator<< return the stream?', a: 'So that more << can follow on the same line', w: ['So the point can be changed', 'Because every function must return something', 'To close the stream'], y: 'The next << writes to whatever the last one returned.' },
        { bug: ['std::ostream& operator<<(std::ostream& out, const Point& p) {', '  out << p.x << "," << p.y;', '  return p;', '}'], a: 2, y: 'It must return the stream, out, not the point.' },
        { fill: 'std::ostream& operator<<(std::ostream& out, const Point& ___)', p: 'Take the point as a const reference called p', a: 'p', w: ['out', 'Point', '&p'], y: 'The second parameter is the value being printed.' },
        { tf: 'operator<< for Point is a member function of std::cout.', a: false, y: 'It is a free function that takes the stream as its first parameter.' },
        { type: 'std::cout << p;', p: 'Print the point p with its operator<<' },
        { build: 'std::cout << p << "\\n";', p: 'Print the point p, then a new line' }
      ] },
      { t: 'Comparing objects', s: [
        { k: '== for your type', x: ['== can be written like +. Since C++20 the compiler can write it for you: = default compares every member, in order.', 'Once == exists, != works too.'], c: 'struct Point {\n  int x;\n  int y;\n  bool operator==(const Point&) const = default;\n};\n// in main\nstd::cout << (Point{1, 2} == Point{1, 2});\nstd::cout << (Point{1, 2} == Point{2, 1});', o: '10' },
        { out: 'std::cout << (Point{1, 2} != Point{1, 3});', p: 'Point is the struct from the card. What does this print?', a: '1', w: ['0', '2', 'false'], y: 'The y values differ, so != is true.' },
        { tf: 'Without an operator==, two Point values cannot be compared with ==.', a: true, y: 'C++ does not compare structs unless you ask for it.' },
        { q: 'What does bool operator==(const Point&) const = default; compare?', a: 'Every member, in the order they are written', w: ['Only the first member', 'Where the two objects live in memory', 'Nothing, it always gives true'], y: 'A defaulted == checks each member in turn.' },
        { k: 'Ordering with <=>', x: ['auto operator<=>(const Version&) const = default; gives a type <, >, <= and >=, and == too. Members are compared in order, like pairs. It needs #include <compare>.', 'The operator <=> is nicknamed the spaceship.'], c: 'struct Version {\n  int major;\n  int minor;\n  auto operator<=>(const Version&) const = default;\n};\n// in main\nstd::cout << (Version{1, 9} < Version{2, 0});', o: '1' },
        { out: 'std::cout << (Version{2, 1} > Version{2, 0});', p: 'Version is the struct from the card. What does this print?', a: '1', w: ['0', '2', '21'], y: 'The majors are equal, so the minors decide: 1 is greater than 0.' },
        { out: 'std::vector<Version> v = {{2, 0}, {1, 5}, {1, 2}};\nstd::sort(v.begin(), v.end());\nstd::cout << v[0].major << v[0].minor;', p: 'Version is the struct from the card. What does this print?', a: '12', w: ['15', '20', '25'], y: 'std::sort uses <, so 1.2 comes first.' },
        { match: [['= default on ==', 'compare every member for equality'], ['<=>', 'the spaceship: gives <, >, <= and >='], ['!=', 'comes free once == exists'], ['<compare>', 'the header for <=>']] },
        { bug: ['struct Pet { std::string name; int age; };', '// in main', 'Pet a{"Rex", 3};', 'Pet b{"Rex", 3};', 'std::cout << (a == b);'], a: 4, y: 'Pet has no operator==. Add bool operator==(const Pet&) const = default;' },
        { build: 'bool operator==(const Point&) const = default;', p: 'Ask the compiler to write == for Point' }
      ] },
      { t: 'Copies of objects', s: [
        { k: 'Copying is the default', x: ['Pet b = a; copies every member of a into b. Afterwards they are separate: changing b leaves a alone.'], c: 'struct Pet { std::string name; int age; };\n// in main\nPet a{"Kodo", 3};\nPet b = a;\nb.age = 9;\nstd::cout << a.age << b.age;', o: '39' },
        { out: 'Pet a{"Rex", 2};\nPet b = a;\nb.name = "Max";\nstd::cout << a.name;', p: 'Pet is the struct from the card. What does this print?', a: 'Rex', w: ['Max', 'RexMax', 'Nothing'], y: 'b is a copy, so changing it does not change a.' },
        { out: 'std::vector<int> v = {1, 2};\nstd::vector<int> w = v;\nw.push_back(3);\nstd::cout << v.size() << w.size();', a: '23', w: ['33', '22', '32'], y: 'Copying a vector copies all its values. Only w grows.' },
        { out: 'Pet a{"Rex", 2};\nPet& r = a;\nr.age = 5;\nstd::cout << a.age;', p: 'Pet is the struct from the card. What does this print?', a: '5', w: ['2', '7', '25'], y: 'r is a reference, not a copy, so it changes a.' },
        { k: 'Copies in function calls', x: ['Passing by value copies the object, as in section 4. For big objects that costs time, so take const T& when you only read.', 'Returning a local object is cheap: the compiler moves it out or builds it in place.'] },
        { q: 'A function only reads a large vector. How should it take it?', a: 'As a const reference', w: ['By value', 'As a plain reference', 'As a global variable'], y: 'const & avoids the copy and promises no changes.' },
        { tf: 'Returning a big vector from a function always copies every value.', a: false, y: 'Modern C++ moves it out or builds it in place, which is cheap.' },
        { k: 'Value types', x: ['A value type acts like an int: copies are independent, and equal values compare equal. Money, Point and Version are value types.', 'Prefer value types for small data. They are simple to reason about.'] },
        { q: 'Which of these acts as a value type?', a: 'A Point with == that compares x and y', w: ['A class that prints a message when copied', 'A reference to a Point', 'A pointer to a Point'], y: 'Copies are independent and equal points compare equal.' },
        { match: [['Pet b = a;', 'b is an independent copy'], ['Pet& r = a;', 'r is another name for a'], ['const Pet& p', 'read without copying'], ['return p;', 'cheap: moved out or built in place']] },
        { fill: 'Pet b = ___;', p: 'Make b a copy of a', a: 'a', w: ['&a', '*a', 'a&'], y: 'Plain = with an object copies it.' },
        { build: 'Pet b = a;', p: 'Make a new Pet b as a copy of a' }
      ] }
    ] },
    { t: 'Inheritance and polymorphism', d: 'Build classes on others, override virtual functions and use many types through one interface.', lessons: [
      { t: 'A class built on another', s: [
        { k: 'Inheritance', x: ['A class can build on another. class Dog : public Animal makes Dog get everything public in Animal, and add its own members.', 'Animal is the base class and Dog is the derived class.'], c: 'class Animal {\npublic:\n  std::string name;\n  void eat() const { std::cout << name << " eats\\n"; }\n};\nclass Dog : public Animal {\npublic:\n  void bark() const { std::cout << name << " barks\\n"; }\n};' },
        { out: 'Dog d;\nd.name = "Rex";\nd.eat();\nd.bark();', p: 'Animal and Dog are the classes from the card. What does this print?', a: 'Rex eats\nRex barks', w: ['Rex barks', 'Rex barks\nRex eats', 'eats\nbarks'], y: 'Dog gets eat and name from Animal, and adds bark.' },
        { q: 'In class Dog : public Animal, which is the base class?', a: 'Animal', w: ['Dog', 'public', 'Both'], y: 'The class after the colon is the base.' },
        { tf: 'Inheritance should describe an "is a kind of" link: a Dog is a kind of Animal.', a: true, y: 'If the sentence sounds wrong, inheritance is the wrong tool.' },
        { k: 'protected', x: ['private members of the base cannot be used in a derived class. protected members can: they stay hidden from outside code but are open to derived classes.'], c: 'class Shape {\nprotected:\n  int sides = 0;\n};\nclass Square : public Shape {\npublic:\n  Square() { sides = 4; }\n  int get() const { return sides; }\n};' },
        { out: 'std::cout << Square().get();', p: 'Shape and Square are the classes from the card. What does this print?', a: '4', w: ['0', 'Nothing, it is an error', '40'], y: 'Square may change the protected member sides, and sets it to 4.' },
        { bug: ['class Shape {', '  int sides = 0;', '};', 'class Square : public Shape {', 'public:', '  Square() { sides = 4; }', '};'], a: 5, y: 'sides is private in Shape, so Square cannot use it. Make it protected.' },
        { k: 'Calling the base constructor', x: ['A derived constructor calls the base constructor first, in its initialiser list.'], c: 'class Animal {\npublic:\n  std::string name;\n  Animal(std::string n) : name(n) {}\n};\nclass Cat : public Animal {\npublic:\n  Cat(std::string n) : Animal(n) {}\n};' },
        { out: 'Cat c("Mia");\nstd::cout << c.name;', p: 'Animal and Cat are the classes from the card. What does this print?', a: 'Mia', w: ['Cat', 'Animal', 'Nothing'], y: 'Cat passes Mia on to Animal\'s constructor, which sets name.' },
        { fill: 'Cat(std::string n) : ___(n) {}', p: 'Pass n on to the base class constructor', a: 'Animal', w: ['Cat', 'base', 'name'], y: 'The base class is named in the initialiser list.' },
        { match: [['base class', 'the class built on'], ['derived class', 'the class that builds on it'], ['protected', 'hidden from outside, open to derived classes'], [': public Animal', 'inherit from Animal']] },
        { build: 'class Dog : public Animal {', p: 'Start a class Dog that inherits publicly from Animal' }
      ] },
      { t: 'Virtual functions', s: [
        { k: 'The same call, different behaviour', x: ['Mark a base function virtual, and a derived class can override it. A call through a base reference then runs the derived version.', 'Write override in the derived class. struct keeps the code short: everything in it is public, and struct Dog : Animal inherits publicly.'], c: 'struct Animal {\n  virtual std::string sound() const { return "..."; }\n};\nstruct Dog : Animal {\n  std::string sound() const override { return "Woof"; }\n};\nvoid speak(const Animal& a) { std::cout << a.sound(); }\n// in main\nspeak(Dog());', o: 'Woof' },
        { out: 'speak(Animal());', p: 'Animal, Dog and speak are from the card. What does this print?', a: '...', w: ['Woof', 'Nothing', 'Animal'], y: 'A plain Animal runs its own sound.' },
        { out: 'struct Cat : Animal {\n  std::string sound() const override { return "Meow"; }\n};\n// in main\nspeak(Cat());\nspeak(Dog());', p: 'Animal, Dog and speak are from the card. What does this print?', a: 'MeowWoof', w: ['......', 'WoofMeow', 'Meow...'], y: 'Each object runs its own override of sound.' },
        { q: 'speak takes const Animal&. Why does speak(Dog()) print Woof?', a: 'sound is virtual, so the real type of the object decides', w: ['Dog is copied into an Animal', 'speak checks for dogs by name', 'Woof is the default sound'], y: 'Virtual calls look at the object, not at the type of the reference.' },
        { k: 'Without virtual', x: ['If the base function is not virtual, a call through a base reference always runs the base version. Only virtual lets the object\'s real type decide.'], c: 'struct Base {\n  std::string name() const { return "Base"; }\n};\nstruct Child : Base {\n  std::string name() const { return "Child"; }\n};\nvoid show(const Base& b) { std::cout << b.name(); }\n// in main\nshow(Child());', o: 'Base' },
        { out: 'Child c;\nstd::cout << c.name();', p: 'Base and Child are the structs from the card. What does this print?', a: 'Child', w: ['Base', 'BaseChild', 'Nothing'], y: 'Called on a Child directly, the Child version runs.' },
        { tf: 'Without virtual, a call through a Base& runs the derived version.', a: false, y: 'Without virtual, the type of the reference decides.' },
        { k: 'override catches mistakes', x: ['If the derived function\'s name, parameters or const differ from the base, override makes the compiler report an error. Without it you would quietly get a new, unrelated function.'] },
        { bug: ['struct Animal {', '  virtual std::string sound() const { return "..."; }', '};', 'struct Dog : Animal {', '  std::string sound() override { return "Woof"; }', '};'], a: 4, y: 'The base sound is const but this one is not, so it overrides nothing. override reports it.' },
        { match: [['virtual', 'lets derived classes replace the function'], ['override', 'checks a function really replaces one'], ['const Animal& a', 'can refer to any kind of Animal'], ['a.sound()', 'runs the version of the real object']] },
        { build: 'std::string sound() const override {', p: 'Start a sound function that overrides the virtual one in the base' }
      ] },
      { t: 'Abstract classes', s: [
        { k: 'Pure virtual functions', x: ['= 0 after a virtual function means "no body here: every derived class must write one". It is called pure virtual.', 'A class with one is abstract: you cannot make an object of it. The ~Shape line is explained next lesson.'], c: 'struct Shape {\n  virtual double area() const = 0;\n  virtual ~Shape() = default;\n};\nstruct Square : Shape {\n  double side;\n  Square(double s) : side(s) {}\n  double area() const override { return side * side; }\n};' },
        { out: 'Square sq(3);\nstd::cout << sq.area();', p: 'Shape and Square are from the card. What does this print?', a: '9', w: ['3', '6', '0'], y: '3 times 3 is 9.' },
        { q: 'What does = 0 after a virtual function mean?', a: 'It has no body here, and derived classes must write one', w: ['It returns 0', 'It is never called', 'It starts at 0 and counts up'], y: 'It is a pure virtual function.' },
        { fill: 'virtual double area() const = ___;', p: 'Make area pure virtual', a: '0', w: ['default', 'null', 'none'], y: '= 0 marks a pure virtual function.' },
        { bug: ['struct Shape {', '  virtual double area() const = 0;', '};', '// in main', 'Shape s;'], a: 4, y: 'Shape is abstract, so no Shape object can be made.' },
        { k: 'An interface', x: ['A class with only pure virtual functions is an interface: a promise of what an object can do. Code written for Shape works with any shape, even ones written later.'], c: 'struct Rect : Shape {\n  double w;\n  double h;\n  Rect(double a, double b) : w(a), h(b) {}\n  double area() const override { return w * h; }\n};\nvoid print_area(const Shape& s) { std::cout << s.area() << "\\n"; }\n// in main\nprint_area(Rect(2, 5));', o: '10' },
        { out: 'print_area(Square(4));\nprint_area(Rect(1, 3));', p: 'Square, Rect and print_area are from the cards. What does this print?', a: '16\n3', w: ['4\n3', '16\n4', '16 3'], y: 'print_area works with any Shape, and each one works out its own area.' },
        { q: 'Square forgets to write area. What happens?', a: 'Square is abstract too, so no Square can be made', w: ['area returns 0', 'Shape\'s area runs', 'The program crashes when area is called'], y: 'A class stays abstract until every pure virtual function has a body.' },
        { tf: 'print_area can be used with a shape class written after print_area.', a: true, y: 'It only needs the Shape interface.' },
        { build: 'virtual double area() const = 0;', p: 'Declare a pure virtual area that returns a double and is const' }
      ] },
      { t: 'Many shapes in one vector', s: [
        { k: 'std::unique_ptr', x: ['A vector of Shape cannot hold Squares and Rects, which differ in size. Instead, store owning pointers to them.', 'std::unique_ptr, from <memory>, owns an object and deletes it by itself. std::make_unique makes one. s->area() calls area on the object s points at.'], c: 'std::vector<std::unique_ptr<Shape>> shapes;\nshapes.push_back(std::make_unique<Square>(2));\nshapes.push_back(std::make_unique<Rect>(1, 3));\nfor (const auto& s : shapes) {\n  std::cout << s->area() << "\\n";\n}', o: '4\n3' },
        { out: 'std::vector<std::unique_ptr<Shape>> shapes;\nshapes.push_back(std::make_unique<Rect>(2, 2));\nshapes.push_back(std::make_unique<Square>(3));\ndouble total = 0;\nfor (const auto& s : shapes) {\n  total += s->area();\n}\nstd::cout << total;', p: 'Shape, Square and Rect are from the last lesson. What does this print?', a: '13', w: ['9', '4', '7'], y: '4 add 9 is 13.' },
        { q: 'What does std::unique_ptr do when it goes away?', a: 'Deletes the object it owns', w: ['Copies the object', 'Nothing, you must delete it', 'Prints the object'], y: 'It owns the object and cleans it up by itself.' },
        { fill: 'auto p = std::___<Square>(5);', p: 'Make a unique_ptr that owns a new Square of side 5', a: 'make_unique', w: ['unique_ptr', 'new', 'make_shared_ptr'], y: 'std::make_unique makes the object and the pointer together.' },
        { k: 'Virtual destructors', x: ['When a unique_ptr<Shape> deletes a Square, it calls the destructor through Shape. Unless that destructor is virtual, the Square part is not cleaned up properly.', 'So a base class used this way has virtual ~Shape() = default;.'] },
        { q: 'Why does Shape have virtual ~Shape() = default;?', a: 'So deleting through a Shape pointer cleans up the whole derived object', w: ['To stop Shape being copied', 'To make Shape abstract', 'To print a message when deleted'], y: 'A destructor is a function too, and it must be virtual to reach the derived class.' },
        { tf: 'A base class used through pointers should have a virtual destructor.', a: true, y: 'Otherwise deleting through the base pointer does not clean up properly.' },
        { k: 'One loop, many kinds', x: ['This is polymorphism: one piece of code working with many types. Adding a new shape means writing a new class, with no change to the loops that use shapes.'] },
        { match: [['std::unique_ptr<Shape>', 'owns one shape'], ['std::make_unique<Rect>(1, 3)', 'makes a Rect and its owner'], ['s->area()', 'call area on the object s points at'], ['virtual ~Shape()', 'cleans up derived objects properly']] },
        { bug: ['std::vector<Shape> shapes;', 'shapes.push_back(Square(2));'], a: 0, y: 'Shape is abstract and shapes differ in size. Store std::unique_ptr<Shape> instead.' },
        { build: 'auto p = std::make_unique<Square>(2);', p: 'Make p own a new Square of side 2' }
      ] }
    ] },
    { t: 'Templates and composition', d: 'Write code once for many types, and build classes from parts.', lessons: [
      { t: 'Function templates', s: [
        { k: 'One function, many types', x: ['A template writes a function once for any type. template <typename T> says T stands for a type that is filled in when the function is used.'], c: 'template <typename T>\nT bigger(T a, T b) {\n  if (a > b) { return a; }\n  return b;\n}\n// in main\nstd::cout << bigger(3, 8) << " " << bigger(std::string("ab"), std::string("b"));', o: '8 b' },
        { out: 'std::cout << bigger(2.5, 1.5);', p: 'bigger is the template from the card. What does this print?', a: '2.5', w: ['1.5', '2', '4'], y: 'T is double here, and 2.5 is bigger.' },
        { out: 'std::cout << bigger(\'a\', \'z\');', p: 'bigger is the template from the card. What does this print?', a: 'z', w: ['a', '122', 'az'], y: 'T is char, and z comes after a.' },
        { q: 'What does T stand for in template <typename T>?', a: 'A type, filled in when the function is used', w: ['A value of any type', 'The word Template', 'A text value'], y: 'T is a placeholder for a type.' },
        { k: 'How T is worked out', x: ['C++ works out T from the arguments: bigger(3, 8) makes T an int. If the two arguments differ, as in bigger(3, 2.5), it cannot choose and reports an error.', 'You can name T yourself: bigger<double>(3, 2.5).'], c: 'std::cout << bigger<double>(3, 2.5);', o: '3' },
        { tf: 'bigger(3, 2.5) compiles, and T becomes double.', a: false, y: 'One argument says int and the other says double, so C++ cannot choose.' },
        { fill: 'std::cout << bigger<___>(4, 2.5);', p: 'Make T a double', a: 'double', w: ['int', 'T', 'auto'], y: 'The type goes in angle brackets after the name.' },
        { k: 'Templates and containers', x: ['T can be used inside other types too. This adds up a vector of any number type. T total{} starts at zero for numbers, and empty for strings.'], c: 'template <typename T>\nT sum(const std::vector<T>& v) {\n  T total{};\n  for (const T& x : v) { total += x; }\n  return total;\n}\n// in main\nstd::cout << sum(std::vector<double>{1.5, 2});', o: '3.5' },
        { out: 'std::cout << sum(std::vector<int>{4, 5, 6});', p: 'sum is the template from the card. What does this print?', a: '15', w: ['456', '6', '0'], y: 'T is int, and 4 add 5 add 6 is 15.' },
        { out: 'std::cout << sum(std::vector<std::string>{"a", "b"});', p: 'sum is the template from the card. What does this print?', a: 'ab', w: ['ba', '2', 'Nothing'], y: 'For strings, += joins them, starting from empty text.' },
        { build: 'template <typename T>', p: 'Start a template with one type called T' }
      ] },
      { t: 'Class templates', s: [
        { k: 'A class for any type', x: ['Classes can be templates too. std::vector is one: vector is the template, and in std::vector<int>, int fills in its T.'], c: 'template <typename T>\nclass Box {\n  T item;\npublic:\n  Box(T i) : item(i) {}\n  T get() const { return item; }\n};\n// in main\nstd::cout << Box<int>(5).get() << Box<std::string>("hi").get();', o: '5hi' },
        { out: 'Box<double> b(2.5);\nstd::cout << b.get() * 2;', p: 'Box is the template from the card. What does this print?', a: '5', w: ['2.5', '4', '2.52.5'], y: 'b holds the double 2.5, and twice that is 5.' },
        { fill: 'Box<___> b(\'x\');', p: 'Make a Box that holds a char', a: 'char', w: ['T', 'std::string', 'int'], y: 'The type to fill in for T goes in the angle brackets.' },
        { q: 'In std::vector<int>, what is int?', a: 'The type that fills in the template\'s T', w: ['The size of the vector', 'The first value', 'The name of the vector'], y: 'vector is a class template.' },
        { k: 'Letting C++ work out T', x: ['Since C++17 the type can often be worked out from the constructor: Box b(7); makes a Box<int>.'], c: 'Box b(7);\nstd::cout << b.get() * 2;', o: '14' },
        { tf: 'Box b(7); makes a Box<int>.', a: true, y: '7 is an int, so T is worked out as int.' },
        { k: 'A container of your own', x: ['Templates let you build your own containers on top of the standard ones. This stack keeps its values in a vector.'], c: 'template <typename T>\nclass Stack {\n  std::vector<T> items;\npublic:\n  void push(const T& x) { items.push_back(x); }\n  T pop() { T x = items.back(); items.pop_back(); return x; }\n  bool empty() const { return items.empty(); }\n};' },
        { out: 'Stack<int> s;\ns.push(1);\ns.push(2);\nint a = s.pop();\nint b = s.pop();\nstd::cout << a << b;', p: 'Stack is the template from the card. What does this print?', a: '21', w: ['12', '22', '11'], y: 'The last value pushed comes out first.' },
        { out: 'Stack<std::string> s;\ns.push("hi");\ns.pop();\nstd::cout << s.empty();', p: 'Stack is the template from the card. What does this print?', a: '1', w: ['0', 'hi', 'true'], y: 'The only value was popped, so the stack is empty.' },
        { bug: ['template <typename T>', 'class Box {', '  T item;', '};', '// in main', 'Box<> b;'], a: 5, y: 'Nothing says what T is. Write Box<int> b; or give a value to work it out from.' },
        { build: 'Box<int> b(5);', p: 'Make a Box of int called b holding 5' }
      ] },
      { t: 'Has-a: composition', s: [
        { k: 'Building from parts', x: ['Composition means a class holds other objects as members. A Car has an Engine; it is not a kind of Engine.', 'Ask "is it a kind of?" for inheritance and "does it have a?" for composition.'], c: 'class Engine {\npublic:\n  int power = 100;\n};\nclass Car {\n  Engine engine;\npublic:\n  int power() const { return engine.power; }\n};' },
        { out: 'Car c;\nstd::cout << c.power();', p: 'Engine and Car are the classes from the card. What does this print?', a: '100', w: ['0', 'Nothing, it is an error', 'Engine'], y: 'The Car asks its engine for its power.' },
        { q: 'A Car and its Engine: which link fits?', a: 'Has a: the Car holds an Engine member', w: ['Is a: Car inherits from Engine', 'Neither', 'Engine inherits from Car'], y: 'A car is not a kind of engine. It has one.' },
        { q: 'A Dog and an Animal: which link fits?', a: 'Is a: Dog inherits from Animal', w: ['Has a: Dog holds an Animal member', 'Neither', 'Animal inherits from Dog'], y: 'A dog is a kind of animal.' },
        { k: 'Passing the work on', x: ['The outer class passes work to its parts. This is called delegation. Each part stays small and can be tested on its own.'], c: 'class Inventory {\n  std::vector<std::string> items;\npublic:\n  void add(const std::string& s) { items.push_back(s); }\n  int count() const { return items.size(); }\n};\nstruct Player { Inventory bag; };' },
        { out: 'Player p;\np.bag.add("sword");\np.bag.add("map");\nstd::cout << p.bag.count();', p: 'Inventory and Player are the classes from the card. What does this print?', a: '2', w: ['0', '1', 'swordmap'], y: 'Two items were added to the player\'s bag.' },
        { tf: 'An Inventory class can be tested on its own, without any Player.', a: true, y: 'That is one of the gains of building from parts.' },
        { k: 'Prefer composition', x: ['Inheritance ties a derived class tightly to its base. Composition is looser: a part can be swapped or changed without touching the rest.', 'Many experienced programmers reach for composition first.'] },
        { q: 'Why do many experts prefer composition to inheritance?', a: 'Parts can be changed or swapped without touching the rest', w: ['Composition is always faster', 'Inheritance is no longer allowed', 'Composition needs no classes'], y: 'Looser links make change easier.' },
        { match: [['is a', 'inheritance'], ['has a', 'composition'], ['delegation', 'passing work on to a part'], ['p.bag.add("map")', 'reaching a part\'s function']] },
        { build: 'class Car { Engine engine; };', p: 'Write a class Car that holds an Engine called engine' }
      ] },
      { t: 'Choosing a design', s: [
        { k: 'Three tools', x: ['Templates: the same code for many types, chosen when compiling. Virtual functions: many types behind one interface, chosen while running. Composition: a thing built from parts.'] },
        { match: [['templates', 'same code for many types, chosen when compiling'], ['virtual functions', 'many types behind one interface, chosen while running'], ['composition', 'a thing built from parts']] },
        { q: 'Which tool fits a function that finds the biggest value in a vector of any number type?', a: 'A template', w: ['Inheritance', 'A virtual function', 'A static member'], y: 'The type is known when compiling, and the code is the same for each.' },
        { k: 'Templates or virtual?', x: ['If the type is known when compiling, as in a sum over a vector<int>, a template is simplest and fastest.', 'If kinds of object are mixed while the program runs, as in a drawing of many shapes, use virtual functions.'] },
        { q: 'A drawing app keeps a list of circles, squares and lines the user drew. Which tool fits?', a: 'A base class with virtual functions', w: ['A template on the shape type', 'One big struct with every member', 'A std::set of strings'], y: 'The kinds are mixed in one list at run time.' },
        { q: 'A Game has a Board, a list of Players and a Dice. Which tool fits?', a: 'Composition: Game holds them as members', w: ['Game inherits from Board, Player and Dice', 'A template on Game', 'Static members only'], y: 'A game is not a kind of board. It has one.' },
        { tf: 'A template is chosen while the program runs.', a: false, y: 'Templates are filled in when compiling.' },
        { k: 'Keep it simple', x: ['Do not build class trees for their own sake. A plain struct and a few functions is often the clearest design.', 'Add structure when the code asks for it: repeated code, mixed types, or parts that need testing alone.'] },
        { q: 'You need to store a name and a score. What is the simplest good design?', a: 'A plain struct with two members', w: ['A base class with a virtual name', 'A template class', 'Two global variables'], y: 'Simple data wants a simple type.' },
        { tf: 'Deep inheritance trees make code easier to change.', a: false, y: 'They tie many classes together, so a change in one ripples to the others.' },
        { build: 'std::vector<std::unique_ptr<Shape>> shapes;', p: 'Make an empty vector of owning pointers to Shape' }
      ] }
    ] },
    { t: 'Laying out a project', d: 'enum class, folders, CMake targets and clear interfaces between parts.', lessons: [
      { t: 'enum class', s: [
        { k: 'A fixed set of choices', x: ['enum class lists the only values a type can have. Each value is written with the type name and ::.'], c: 'enum class Colour { Red, Green, Blue };\n// in main\nColour c = Colour::Green;\nif (c == Colour::Green) {\n  std::cout << "go";\n}', o: 'go' },
        { fill: 'Colour c = Colour___Blue;', p: 'Set c to Blue', a: '::', w: ['.', ':', '->'], y: 'enum class values are reached through the type name and ::.' },
        { out: 'enum class Size { Small, Large };\n// in main\nSize s = Size::Large;\nswitch (s) {\n  case Size::Small: std::cout << "S"; break;\n  case Size::Large: std::cout << "L"; break;\n}', a: 'L', w: ['S', 'SL', 'Large'], y: 's is Large, so the second case runs.' },
        { bug: ['enum class Colour { Red, Green, Blue };', '// in main', 'Colour c = Green;'], a: 2, y: 'An enum class value needs its type name: Colour::Green.' },
        { k: 'Not a number', x: ['An enum class value is not an int, so it cannot be mixed up with numbers by accident. static_cast<int> gives its number. The values count from 0.'], c: 'enum class Day { Mon, Tue, Wed };\n// in main\nstd::cout << static_cast<int>(Day::Wed);', o: '2' },
        { out: 'std::cout << static_cast<int>(Colour::Red);', p: 'Colour is the enum class from the first card. What does this print?', a: '0', w: ['1', 'Red', 'Colour::Red'], y: 'The first value is 0.' },
        { tf: 'std::cout << Colour::Red; prints the word Red.', a: false, y: 'An enum class cannot be printed directly. Convert it, or write a function that turns it into text.' },
        { k: 'Better than words', x: ['Using an enum class instead of strings such as "green" means a typing mistake is a compile error, not a silent bug.'] },
        { q: 'Why use an enum class instead of the strings "red", "green" and "blue"?', a: 'A misspelt value is caught by the compiler', w: ['Strings cannot be compared', 'It prints the colour name for you', 'Enums use no memory'], y: '"gren" is a valid string, but Colour::Gren is an error.' },
        { match: [['enum class Colour', 'a type with a fixed set of values'], ['Colour::Red', 'one of those values'], ['static_cast<int>(c)', 'the number of the value'], ['the first value', 'is number 0']] },
        { build: 'Colour c = Colour::Red;', p: 'Make a Colour called c set to Red' }
      ] },
      { t: 'A project\'s folders', s: [
        { k: 'A common layout', x: ['Most C++ projects look much alike. Headers others may include go in include/, source files in src/ and tests in tests/. CMakeLists.txt sits at the top.'], c: 'shop/\n  CMakeLists.txt\n  include/shop/cart.h\n  src/cart.cpp\n  src/main.cpp\n  tests/cart_test.cpp\n  README.md' },
        { q: 'In this layout, where does cart.cpp go?', a: 'src/', w: ['include/', 'tests/', 'The top folder'], y: 'Source files go in src/.' },
        { q: 'Where does the test for the cart go?', a: 'tests/', w: ['src/', 'include/', 'Inside main.cpp'], y: 'Tests are kept apart from the program\'s code.' },
        { tf: 'CMakeLists.txt sits at the top of the project.', a: true, y: 'CMake starts reading from there.' },
        { k: 'One class, two files', x: ['Give each main class its own header and source file with a matching name: cart.h and cart.cpp. Then anyone can guess where Cart lives.'] },
        { q: 'Where would you expect to find the class Receipt?', a: 'In receipt.h and receipt.cpp', w: ['In main.cpp', 'In cart.h', 'In CMakeLists.txt'], y: 'Matching names make code easy to find.' },
        { k: 'Include paths', x: ['With the header at include/shop/cart.h, code writes #include "shop/cart.h". The extra folder name avoids clashes with another library\'s cart.h.'] },
        { fill: '#include "___/cart.h"', p: 'Include the cart header from include/shop/cart.h', a: 'shop', w: ['include', 'src', 'include/shop'], y: 'include/ is on the search path, so the path starts at shop.' },
        { q: 'Why does the header sit in include/shop/ rather than straight in include/?', a: 'So #include "shop/cart.h" cannot clash with another cart.h', w: ['CMake cannot read include/', 'Headers must be two folders deep', 'It makes compiling faster'], y: 'The project name in the path keeps the include unique.' },
        { match: [['src/', 'source files'], ['include/', 'headers others may include'], ['tests/', 'test programs'], ['README.md', 'a note on what the project is and how to build it']] },
        { build: 'add_executable(shop src/main.cpp)', p: 'Make the program shop from src/main.cpp' },
        { type: '#include "shop/cart.h"', p: 'Include the cart header from the shop folder' }
      ] },
      { t: 'CMake for a real project', s: [
        { k: 'A library target', x: ['add_library makes a library from source files. Keep most code in a library, so that both the program and the tests can use it.'], c: 'add_library(shoplib src/cart.cpp src/price.cpp)\ntarget_include_directories(shoplib PUBLIC include)\n\nadd_executable(shop src/main.cpp)\ntarget_link_libraries(shop PRIVATE shoplib)' },
        { q: 'Why put most of the code in a library such as shoplib?', a: 'Both the program and the tests can use it', w: ['Libraries run faster than programs', 'CMake cannot build programs with many files', 'It hides the code from the compiler'], y: 'One library, used by several programs.' },
        { fill: '___(shoplib src/cart.cpp src/price.cpp)', p: 'Make a library called shoplib', a: 'add_library', w: ['add_executable', 'target_link_libraries', 'project'], y: 'add_library makes a library target.' },
        { q: 'What does target_link_libraries(shop PRIVATE shoplib) do?', a: 'Links the shoplib library into the program shop', w: ['Makes shoplib private to the internet', 'Copies main.cpp into shoplib', 'Deletes shoplib after building'], y: 'The program uses the library\'s code.' },
        { k: 'PUBLIC and PRIVATE', x: ['PUBLIC on target_include_directories means shoplib uses include/, and so does anything that links shoplib. PRIVATE means only the target itself uses it.'] },
        { q: 'Why is include marked PUBLIC for shoplib?', a: 'Code that links shoplib needs its headers too', w: ['So anyone online can read them', 'Because headers must always be public', 'So the tests are skipped'], y: 'main.cpp includes shoplib\'s headers, so it needs that folder.' },
        { tf: 'PRIVATE means only that target itself uses the setting.', a: true, y: 'It is not passed on to targets that link it.' },
        { k: 'Adding tests', x: ['A test program links the same library. enable_testing() and add_test register it, so that the ctest command can run it. Section 8 covers tests.'], c: 'enable_testing()\nadd_executable(cart_test tests/cart_test.cpp)\ntarget_link_libraries(cart_test PRIVATE shoplib)\nadd_test(NAME cart_test COMMAND cart_test)' },
        { q: 'Which command runs the tests registered with add_test?', a: 'ctest', w: ['cmake -B build', 'add_library', 'g++ -c'], y: 'ctest runs every registered test.' },
        { match: [['add_library', 'make a library'], ['add_executable', 'make a program'], ['target_include_directories', 'where a target\'s headers are'], ['add_test', 'register a test for ctest']] },
        { build: 'add_library(shoplib src/cart.cpp)', p: 'Make a library called shoplib from src/cart.cpp' }
      ] },
      { t: 'Clear interfaces', s: [
        { k: 'A small main', x: ['main should read like a summary: set things up, call a few functions, report. The real work lives in functions and classes that can be tested.'], c: 'int main() {\n  Cart cart = load_cart("cart.txt");\n  print_receipt(cart);\n  return 0;\n}' },
        { q: 'Why keep main small?', a: 'Work in separate functions and classes can be tested and reused', w: ['main may only have five lines', 'Small mains compile to smaller programs', 'Other functions cannot be called from main'], y: 'Code inside main can only be checked by running the whole program.' },
        { tf: 'It is good practice to put the whole program in main.', a: false, y: 'Split the work into functions and classes, and let main call them.' },
        { k: 'Hiding helpers', x: ['Functions used only inside one .cpp file go in an unnamed namespace. Other files cannot see them, so they cannot clash or be misused.'], c: 'namespace {\n  int pence(double pounds) {\n    return static_cast<int>(std::round(pounds * 100));\n  }\n}\n// in main\nstd::cout << pence(2.5);', o: '250' },
        { out: 'std::cout << pence(1.99);', p: 'pence is the function from the card. What does this print?', a: '199', w: ['198', '1.99', '200'], y: '1.99 times 100 rounds to 199.' },
        { q: 'Who can call a function in an unnamed namespace?', a: 'Only code in the same .cpp file', w: ['Every file in the project', 'Only main', 'Nobody'], y: 'An unnamed namespace keeps names private to its file.' },
        { fill: '___ {\n  int helper() { return 1; }\n}', p: 'Hide helper inside this .cpp file', a: 'namespace', w: ['private', 'static class', 'hidden'], y: 'namespace with no name keeps it in this file.' },
        { k: 'A good public interface', x: ['A header is a promise to other code. Keep it small: only what others need, with clear names and const where nothing changes.', 'Everything else stays private in the class or in the .cpp file.'] },
        { q: 'A helper function is only used inside cart.cpp. Where should it go?', a: 'In an unnamed namespace in cart.cpp', w: ['In cart.h', 'In main.cpp', 'In every .cpp file'], y: 'Others do not need it, so keep it out of the header.' },
        { match: [['header', 'the promise to other code'], ['unnamed namespace', 'helpers private to one .cpp file'], ['const member function', 'promises not to change the object'], ['small main', 'reads like a summary']] },
        { build: 'std::cout << pence(2.5);', p: 'Print the result of pence for 2.5' }
      ] }
    ] }
  ]
});

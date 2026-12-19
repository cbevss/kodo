'use strict';
K.section('ruby', {
  t: 'Designing bigger code', d: 'Model things with classes and modules, share behaviour without copying, and lay out a real project.',
  units: [
    { t: 'Class design', d: 'self, class methods, private methods and comparing objects.', lessons: [
      { t: 'self', s: [
        { k: 'The current object', x: ['Inside a method, self is the object the method was called on. When you write rex.speak, self inside speak is rex.'], c: 'class Dog\n  def name\n    "Rex"\n  end\n  def intro\n    "I am #{self.name}"\n  end\nend\nputs Dog.new.intro', o: 'I am Rex' },
        { q: 'When ada.greet runs, what is self inside greet?', a: 'The object in ada', w: ['The class', 'The method greet', 'nil'], y: 'self is the object the method was called on.' },
        { tf: 'self means the same object in every method of a program.', a: false, y: 'self is whichever object the current method was called on.' },
        { k: 'self can be left out', x: ['To call another method on the same object, self. is usually left out. name on its own calls the name method.'], c: 'class Dog\n  def name\n    "rex"\n  end\n  def shout\n    name.upcase\n  end\nend\nputs Dog.new.shout', o: 'REX' },
        { out: 'class Cat\n  def name\n    "Tom"\n  end\n  def tag\n    "#{name}!"\n  end\nend\nputs Cat.new.tag', a: 'Tom!', w: ['name!', '@name!', '!'], y: 'name calls the name method on the same object.' },
        { k: 'When self is needed', x: ['Assigning is different. score = 5 inside a method makes a new local variable. To call the score= method from attr_accessor, you must write self.score = 5.'], c: 'class Player\n  attr_accessor :score\n  def initialize\n    @score = 0\n  end\n  def win\n    self.score += 10\n  end\nend' },
        { out: 'pl = Player.new\npl.win\npl.win\nputs pl.score', p: 'Player is the class from the card. What does this print?', a: '20', w: ['10', '0', 'An error'], y: 'Each win adds 10 through self.score.' },
        { bug: ['class Player', '  attr_accessor :score', '  def reset', '    score = 0', '  end', 'end'], a: 3, y: 'score = 0 makes a local variable and leaves @score alone. Write self.score = 0.' },
        { tf: 'Inside a method, name = "Max" calls the name= method from attr_accessor.', a: false, y: 'It makes a local variable. Use self.name = "Max".' },
        { fill: 'def level_up\n  ___.level += 1\nend', a: 'self', w: ['@', 'this', 'it'], y: 'self.level calls the accessor on the current object.' },
        { build: 'self.score += 10', p: 'Add 10 to score through the accessor of the current object' }
      ] },
      { t: 'Class methods', s: [
        { k: 'A method on the class', x: ['def self.name inside a class makes a class method. You call it on the class itself, not on an object. new is a class method too.'], c: 'class Temperature\n  def self.freezing\n    0\n  end\nend\nputs Temperature.freezing', o: '0' },
        { out: 'class Dice\n  def self.sides\n    6\n  end\nend\nputs Dice.sides * 2', a: '12', w: ['6', 'An error', 'sides'], y: 'Dice.sides gives 6.' },
        { q: 'How do you call a class method called origin on a class called Point?', a: 'Point.origin', w: ['Point.new.origin', 'origin(Point)', 'Point::new'], y: 'Class methods are called on the class.' },
        { k: 'One-line methods', x: ['A method whose whole body is one expression can be written on one line: def name = expression. It means the same as the three-line form.', 'From here on, short methods are often written this way.'], c: 'def double(n) = n * 2\nputs double(21)', o: '42' },
        { out: 'def shout(word) = word.upcase + "!"\nputs shout("hey")', a: 'HEY!', w: ['hey!', 'HEY', 'shout'], y: 'The method gives back the expression after =.' },
        { k: 'Factory methods', x: ['A common class method builds an object a special way. Inside it, new means the class\'s own new.'], c: 'class Point\n  attr_reader :x, :y\n  def initialize(x, y)\n    @x = x\n    @y = y\n  end\n  def self.origin = new(0, 0)\nend' },
        { out: 'pt = Point.origin\nputs pt.x + pt.y', p: 'Point is the class from the card. What does this print?', a: '0', w: ['00', 'nil', 'An error'], y: 'origin makes a Point with x 0 and y 0.' },
        { out: 'class Point\n  def self.parse(text)\n    x, y = text.split(",")\n    new(x.to_i, y.to_i)\n  end\nend\npt = Point.parse("7,2")\nputs pt.x * pt.y', p: 'Point is the class from the card, with a parse method added. What does this print?', a: '14', w: ['72', '9', '5'], y: 'parse gives x 7 and y 2, and 7 times 2 is 14.' },
        { tf: 'Point.origin.origin works, because origin is a class method.', a: false, y: 'Point.origin gives a Point object, and objects do not have the class method origin.' },
        { bug: ['class Dice', '  def sides', '    6', '  end', 'end', 'puts Dice.sides'], a: 1, y: 'Without self., sides is for objects. Write def self.sides to call it on the class.' },
        { build: 'def self.origin = new(0, 0)', p: 'Write a one-line class method origin that makes a new object with 0 and 0' }
      ] },
      { t: 'Private methods', s: [
        { k: 'private', x: ['Methods written after the word private can only be called from inside the class. They are helpers for the class\'s own work.', 'Calling one from outside raises a NoMethodError.'], c: 'class Order\n  def total = 50 + tax\n\n  private\n\n  def tax = 5\nend\nputs Order.new.total', o: '55' },
        { out: 'class Order\n  def total = 20 + tax\n  private\n  def tax = 2\nend\nputs Order.new.total', a: '22', w: ['20', '2', 'An error'], y: 'total may call the private tax from inside the class.' },
        { q: 'What happens with Order.new.tax from outside the class?', a: 'A NoMethodError, because tax is private', w: ['It gives 5', 'It gives nil', 'It prints a warning and gives 5'], y: 'Private methods can only be called from inside the class.' },
        { k: 'Why make methods private?', x: ['The public methods are a promise to the rest of the program. Private ones are details you can change freely later, because nothing outside depends on them.', 'Keep the public part small.'], c: '# public: total  (others rely on it)\n# private: tax    (free to change)' },
        { q: 'Why is a small public part a good design?', a: 'Fewer things outside depend on the class, so it is easier to change', w: ['Private methods run faster', 'Ruby limits classes to three public methods', 'Public methods cannot use @ variables'], y: 'Everything public is something other code may rely on.' },
        { tf: 'A public method can call a private method of the same object.', a: true, y: 'That is exactly what private methods are for.' },
        { k: 'Everything after private', x: ['private affects every def below it in the class. Put the public methods first and the private ones at the bottom.'], c: 'class Account\n  def report = "Balance: #{money}"\n  private\n  def money = "10.00"\n  def secret = "1234"\nend\nputs Account.new.report', o: 'Balance: 10.00' },
        { q: 'In the Account card, which methods are private?', a: 'money and secret', w: ['Only money', 'report', 'All three'], y: 'Every def after private is private.' },
        { bug: ['class Order', '  private', '  def total = 10', 'end', 'puts Order.new.total'], a: 1, y: 'total is below private, so it cannot be called from outside. Move it above private.' },
        { fill: 'class Shop\n  def open? = hours_left > 0\n  ___\n  def hours_left = 3\nend', p: 'Hide hours_left from code outside the class', a: 'private', w: ['hidden', 'protect', 'end'], y: 'Methods after private are for the class itself.' },
        { match: [['public method', 'part of the promise to other code'], ['private method', 'a helper used only inside'], ['self', 'the current object']] }
      ] },
      { t: 'Comparing and showing objects', s: [
        { k: 'Two objects, same values', x: ['By default, == on your own objects asks whether they are the very same object. Two separate objects with equal values are not ==.'], c: 'class Coin\n  attr_reader :value\n  def initialize(value)\n    @value = value\n  end\nend\nputs Coin.new(5) == Coin.new(5)', o: 'false' },
        { q: 'Why does Coin.new(5) == Coin.new(5) give false?', a: 'They are two different objects, and the default == checks for the same object', w: ['5 is not equal to 5', 'Coins cannot be compared', 'new gives nil'], y: 'Until you define ==, it compares identity.' },
        { out: 'c = Coin.new(5)\nputs c == c', p: 'Coin is the class from the card. What does this print?', a: 'true', w: ['false', '5', 'An error'], y: 'c is the very same object as itself.' },
        { k: 'Defining ==', x: ['Define a method called == that takes the other object and says what equal means for your class.'], c: 'class Coin\n  attr_reader :value\n  def initialize(value)\n    @value = value\n  end\n  def ==(other)\n    other.class == Coin && value == other.value\n  end\nend' },
        { out: 'puts Coin.new(5) == Coin.new(5)\nputs Coin.new(5) == Coin.new(2)', p: 'Coin is the class from the card above. What does this print?', a: 'true\nfalse', w: ['false\nfalse', 'true\ntrue', 'false\ntrue'], y: 'Now == compares the values.' },
        { out: 'puts Coin.new(5) == 5', p: 'Coin is the class from the second card. What does this print?', a: 'false', w: ['true', 'An error', '5'], y: '5 is not a Coin, so && stops at once and gives false, with no error.' },
        { k: 'inspect', x: ['p uses a method called inspect, and puts uses to_s. Define inspect to make p and irb show something useful.'], c: 'class Coin\n  def initialize(value)\n    @value = value\n  end\n  def inspect = "#<Coin #{@value}p>"\nend\np Coin.new(20)', o: '#<Coin 20p>' },
        { out: 'class Tag\n  def initialize(t)\n    @t = t\n  end\n  def inspect = "Tag(#{@t})"\nend\np [Tag.new("a"), Tag.new("b")]', a: '[Tag(a), Tag(b)]', w: ['["a", "b"]', 'Tag(a)\nTag(b)', '[Tag, Tag]'], y: 'p on an array calls inspect on each value inside it.' },
        { match: [['to_s', 'used by puts and slots'], ['inspect', 'used by p'], ['==', 'decides what equal means']] },
        { bug: ['class Coin', '  attr_reader :value', '  def ==(other)', '    value = other.value', '  end', 'end'], a: 3, y: 'One = stores a value. To compare, use ==: value == other.value.' },
        { build: 'def ==(other)', p: 'Start a method that defines what == means' }
      ] }
    ] },
    { t: 'Inheritance in depth', d: 'super, checking classes, and duck typing.', lessons: [
      { t: 'super in initialize', s: [
        { k: 'A parent that sets things up', x: ['Here Animal\'s initialize stores a name. A child class that needs more set-up must still let Animal do its part.'], c: 'class Animal\n  attr_reader :name\n  def initialize(name)\n    @name = name\n  end\nend' },
        { k: 'Calling the parent', x: ['super calls the method with the same name in the parent class. In initialize, it lets the parent set up its part, then the child adds its own.'], c: 'class Dog < Animal\n  attr_reader :breed\n  def initialize(name, breed)\n    super(name)\n    @breed = breed\n  end\nend' },
        { out: 'rex = Dog.new("Rex", "pug")\nputs "#{rex.name} the #{rex.breed}"', p: 'Animal and Dog are the classes from the cards. What does this print?', a: 'Rex the pug', w: [' the pug', 'Rex the ', 'name the breed'], y: 'super(name) let Animal set @name, then Dog set @breed.' },
        { q: 'In Dog\'s initialize, what does super(name) do?', a: 'Runs Animal\'s initialize with name', w: ['Makes a new Animal object', 'Skips Animal\'s initialize', 'Calls Dog\'s initialize again'], y: 'super calls the parent\'s method of the same name.' },
        { k: 'Forgetting super', x: ['If the child\'s initialize does not call super, the parent\'s initialize never runs, and its @ variables stay nil.'], c: 'class Cat < Animal\n  def initialize(name)\n    @lives = 9\n  end\nend\np Cat.new("Tom").name', o: 'nil' },
        { out: 'class Cow < Animal\n  def initialize(name)\n    super(name)\n    @spots = 4\n  end\nend\nputs Cow.new("Daisy").name', p: 'Animal is the class from the first card. What does this print?', a: 'Daisy', w: ['nil', '4', 'An error'], y: 'super(name) runs Animal\'s initialize, which stores the name.' },
        { tf: 'A child\'s initialize always runs the parent\'s initialize too, even without super.', a: false, y: 'Only super runs the parent version.' },
        { tf: 'A child class with no initialize of its own uses the parent\'s initialize.', a: true, y: 'Methods the child does not define come from the parent, initialize included.' },
        { bug: ['class Bird < Animal', '  def initialize(name, wings)', '    @wings = wings', '    super(wings)', '  end', 'end'], a: 3, y: 'Animal wants the name, not the wings: super(name).' },
        { fill: 'class Puppy < Dog\n  def initialize(name)\n    ___(name, "mixed")\n  end\nend', a: 'super', w: ['parent', 'self', 'new'], y: 'super calls Dog\'s initialize with both values.' },
        { build: 'super(name)', p: 'Call the parent\'s version of this method with name' }
      ] },
      { t: 'super in other methods', s: [
        { k: 'Adding to the parent\'s answer', x: ['super works in any method. It runs the parent\'s version and gives back its answer, so the child can build on it.'], c: 'class Animal\n  def describe = "an animal"\nend\nclass Dog < Animal\n  def describe = super + " that barks"\nend\nputs Dog.new.describe', o: 'an animal that barks' },
        { out: 'class Cat < Animal\n  def describe = "a cat, " + super\nend\nputs Cat.new.describe', p: 'Animal is the class from the card. What does this print?', a: 'a cat, an animal', w: ['an animal, a cat', 'a cat, ', 'a cat, super'], y: 'super gives "an animal", which is joined after "a cat, ".' },
        { out: 'class Fish < Animal\n  def describe = super.upcase\nend\nputs Fish.new.describe', p: 'Animal is the class from the card. What does this print?', a: 'AN ANIMAL', w: ['an animal', 'SUPER', 'An error'], y: 'super gives "an animal", and upcase turns it into capitals.' },
        { k: 'super with no brackets', x: ['super with no brackets passes on every argument the current method got. super() with empty brackets passes none.'], c: 'class Base\n  def greet(name) = "Hi #{name}"\nend\nclass Loud < Base\n  def greet(name) = super.upcase\nend\nputs Loud.new.greet("ada")', o: 'HI ADA' },
        { out: 'class Polite < Base\n  def greet(name) = super + ", welcome"\nend\nputs Polite.new.greet("Sam")', p: 'Base is the class from the card. What does this print?', a: 'Hi Sam, welcome', w: ['Hi , welcome', 'Sam, welcome', 'An error'], y: 'Bare super passes name on, so Base gives "Hi Sam".' },
        { q: 'What is the difference between super and super()?', a: 'super passes on the same arguments, super() passes none', w: ['There is no difference', 'super() is faster', 'super only works in initialize'], y: 'The empty brackets mean no arguments at all.' },
        { k: 'A common mistake', x: ['If the child takes more arguments than the parent, bare super passes them all, and the parent raises an ArgumentError about the number of arguments. Pass just what the parent needs.'], c: 'class Dog < Animal\n  def initialize(name, breed)\n    super(name)    # right: Animal takes one\n    @breed = breed\n  end\nend' },
        { bug: ['class Dog < Animal', '  def initialize(name, breed)', '    super', '    @breed = breed', '  end', 'end'], a: 2, y: 'Bare super passes both arguments, but Animal takes one. Use super(name).' },
        { tf: 'super gives back the value of the parent\'s method.', a: true, y: 'That lets the child add to the parent\'s answer.' },
        { fill: 'def describe = ___ + " that swims"', p: 'Build on the parent\'s describe', a: 'super', w: ['self', 'parent', 'describe'], y: 'super gives the parent\'s answer.' },
        { build: 'def describe = super + " that barks"', p: 'Write a one-line describe that adds " that barks" to the parent\'s answer' }
      ] },
      { t: 'Checking classes', s: [
        { k: 'is_a?', x: ['is_a? asks whether an object belongs to a class or to any class above it. A Dog is an Animal too.'], c: 'class Animal\nend\nclass Dog < Animal\nend\nrex = Dog.new\nputs rex.is_a?(Dog)\nputs rex.is_a?(Animal)', o: 'true\ntrue' },
        { out: 'puts Animal.new.is_a?(Dog)', p: 'Animal and Dog are the classes from the card. What does this print?', a: 'false', w: ['true', 'nil', 'An error'], y: 'An Animal is not necessarily a Dog.' },
        { out: 'puts 5.is_a?(Integer)\nputs 5.is_a?(Numeric)', a: 'true\ntrue', w: ['true\nfalse', 'false\ntrue', 'false\nfalse'], y: 'Integer is built on Numeric, so 5 is both.' },
        { k: 'instance_of? and superclass', x: ['instance_of? only says yes for the exact class. superclass gives a class\'s parent.'], c: 'rex = Dog.new\nputs rex.instance_of?(Animal)\nputs Dog.superclass\nputs Animal.superclass', o: 'false\nAnimal\nObject' },
        { out: 'puts Dog.new.instance_of?(Dog)', p: 'Animal and Dog are the classes from the first card. What does this print?', a: 'true', w: ['false', 'Dog', 'Animal'], y: 'The object was made by Dog.new.' },
        { out: 'puts 5.instance_of?(Numeric)', a: 'false', w: ['true', 'Integer', 'nil'], y: '5 is an Integer. instance_of? does not count parent classes.' },
        { k: 'ancestors', x: ['ancestors lists the class and everything above it, in the order Ruby looks for a method. It looks in the class first, then its parent, and so on up.'], c: 'p Dog.ancestors.first(3)', o: '[Dog, Animal, Object]' },
        { q: 'rex.speak is called, but Dog has no speak method. Where does Ruby look next?', a: 'In Animal, the next class in ancestors', w: ['Nowhere, it raises an error at once', 'In every class in the program', 'In the String class'], y: 'Ruby walks up the ancestors until it finds the method.' },
        { tf: 'Every class you write is built on Object, even with no < in its definition.', a: true, y: 'That is why every object has methods such as to_s and nil?.' },
        { match: [['is_a?', 'this class or any above it'], ['instance_of?', 'exactly this class'], ['superclass', 'the parent class'], ['ancestors', 'the order Ruby looks for methods']] },
        { build: 'puts rex.is_a?(Animal)', p: 'Print whether rex is an Animal or a child of Animal' }
      ] },
      { t: 'Duck typing', s: [
        { k: 'If it quacks', x: ['Ruby does not care what class an object is, only whether it has the method you call. If it walks like a duck and quacks like a duck, treat it as a duck.', 'This is called duck typing.'], c: 'class Duck\n  def speak = "Quack"\nend\nclass Robot\n  def speak = "Beep"\nend\n[Duck.new, Robot.new].each { |x| puts x.speak }', o: 'Quack\nBeep' },
        { q: 'Duck and Robot share no parent class except Object. Why does the loop work?', a: 'Both objects have a speak method', w: ['Robot is secretly a Duck', 'Ruby turns them into strings', 'each only works on one class'], y: 'Only the method matters, not the class.' },
        { out: 'class Cow\n  def speak = "Moo"\nend\n[Cow.new, Cow.new].each { |x| print x.speak }', a: 'MooMoo', w: ['Moo', 'Moo\nMoo', 'Moo Moo'], y: 'print keeps both on one line with no gap.' },
        { k: 'respond_to?', x: ['respond_to? asks whether an object has a method, given as a symbol. Use it when you really must check before calling.'], c: 'puts "hi".respond_to?(:upcase)\nputs 5.respond_to?(:upcase)', o: 'true\nfalse' },
        { out: 'puts [1, 2].respond_to?(:each)', a: 'true', w: ['false', '[1, 2]', 'each'], y: 'Arrays have an each method.' },
        { out: 'puts nil.respond_to?(:length)', a: 'false', w: ['true', '0', 'nil'], y: 'nil has no length method.' },
        { k: 'Accept anything that fits', x: ['Write methods that ask for an ability, not a class. A method that calls write works with a file, a string buffer, or a test fake.'], c: 'def save(report, out)\n  out.write(report)\nend' },
        { q: 'Which is the more Ruby-like way to write a method that saves to anything with a write method?', a: 'Just call write and let any object with write be passed in', w: ['Check is_a?(File) and refuse everything else', 'Turn the object into a string first', 'Write a separate method for every class'], y: 'Duck typing keeps the method open to any object that fits.' },
        { tf: 'Ruby checks the class of an argument before running a method.', a: false, y: 'Ruby only finds out when a method is called on it.' },
        { bug: ['class Cat', '  def speak = "Miaow"', 'end', 'class Fish', 'end', '[Cat.new, Fish.new].each { |x| puts x.speak }'], a: 5, y: 'Fish has no speak method, so the loop raises a NoMethodError on the fish.' },
        { build: 'puts x.respond_to?(:speak)', p: 'Print whether x has a speak method' }
      ] }
    ] },
    { t: 'Modules as mixins', d: 'Share methods between classes that are not related.', lessons: [
      { t: 'include', s: [
        { k: 'Sharing methods', x: ['A module can hold ordinary methods, without self. Writing include and the module name inside a class adds those methods to its objects. This is called a mixin.'], c: 'module Greeter\n  def greet = "Hi, I am #{name}"\nend\nclass Person\n  include Greeter\n  def name = "Ada"\nend\nputs Person.new.greet', o: 'Hi, I am Ada' },
        { out: 'class Robot\n  include Greeter\n  def name = "K-9"\nend\nputs Robot.new.greet', p: 'Greeter is the module from the card. What does this print?', a: 'Hi, I am K-9', w: ['Hi, I am Ada', 'Hi, I am name', 'An error'], y: 'greet calls name on the Robot, which gives K-9.' },
        { q: 'What does the Greeter module expect from any class that includes it?', a: 'A name method', w: ['An initialize method', 'A parent class called Greeter', 'Nothing at all'], y: 'greet calls name, so the class must provide it.' },
        { k: 'Why a mixin?', x: ['A class has only one parent, but can include many modules. Mixins share behaviour between classes that are not the same kind of thing, such as a Person and a Robot.'], c: 'class Robot < Machine\n  include Greeter\n  include Trackable\nend' },
        { tf: 'A class can include more than one module.', a: true, y: 'It can include as many as it needs, but has only one parent class.' },
        { q: 'A Bird and a Plane should both get a fly method. They are not the same kind of thing. What fits best?', a: 'A Flyable module included in both', w: ['Make Plane a child of Bird', 'Copy fly into both classes', 'Make both children of String'], y: 'A mixin shares behaviour without pretending they are related.' },
        { k: 'Mixins in ancestors', x: ['An included module goes into the ancestors list, right after the class. So the class\'s own methods win over the module\'s.'], c: 'p Person.ancestors.first(2)\nputs Person.include?(Greeter)', o: '[Person, Greeter]\ntrue' },
        { out: 'class Person\n  def greet = "Hello"\nend\nputs Person.new.greet', p: 'Person is the class from the first card, now with its own greet. What does this print?', a: 'Hello', w: ['Hi, I am Ada', 'Hello\nHi, I am Ada', 'An error'], y: 'The class comes before the module in ancestors, so its own greet wins.' },
        { bug: ['module Swimmer', '  def swim = "Splash"', 'end', 'class Duck', '  extends Swimmer', 'end'], a: 4, y: 'Ruby uses include to mix a module into a class.' },
        { fill: 'class Person\n  ___ Greeter\nend', a: 'include', w: ['require', 'extends', 'import'], y: 'include mixes the module\'s methods into the class.' },
        { build: 'puts Person.include?(Greeter)', p: 'Print whether Person includes the Greeter module' }
      ] },
      { t: 'Comparable', s: [
        { k: 'One method, many gifts', x: ['Comparable is a module built into Ruby. Include it and define <=>, and your objects get <, >, ==, between? and clamp for free. sort, min and max work too.'], c: 'class Money\n  include Comparable\n  attr_reader :pence\n  def initialize(pence)\n    @pence = pence\n  end\n  def <=>(other) = pence <=> other.pence\nend\nputs Money.new(50) < Money.new(80)', o: 'true' },
        { out: 'puts Money.new(90) > Money.new(80)', p: 'Money is the class from the card. What does this print?', a: 'true', w: ['false', '1', 'An error'], y: '90 pence is more than 80 pence.' },
        { out: 'puts Money.new(5) == Money.new(5)', p: 'Money is the class from the card. What does this print?', a: 'true', w: ['false', '0', 'An error'], y: 'Comparable makes == use <=>, which gives 0 here.' },
        { k: 'Sorting for free', x: ['Because <=> is defined, sort, min and max work on arrays of these objects.'], c: 'coins = [Money.new(20), Money.new(5), Money.new(50)]\nputs coins.max.pence\np coins.sort.map(&:pence)', o: '50\n[5, 20, 50]' },
        { out: 'coins = [Money.new(20), Money.new(5), Money.new(50)]\nputs coins.min.pence', p: 'Money is the class from the first card. What does this print?', a: '5', w: ['20', '50', '75'], y: 'min uses <=> to find the smallest.' },
        { out: 'puts Money.new(30).between?(Money.new(10), Money.new(40))', p: 'Money is the class from the first card. What does this print?', a: 'true', w: ['false', '30', 'nil'], y: '30 is between 10 and 40.' },
        { q: 'What must a class define to use Comparable?', a: '<=>', w: ['==', '<', 'each'], y: 'Comparable builds every other comparison from <=>.' },
        { tf: 'Integer includes Comparable, which is why 5.between?(1, 10) works.', a: true, y: 'Numbers and strings both include Comparable.' },
        { bug: ['class Money', '  include Comparable', '  attr_reader :pence', '  def <=>(other) = pence == other.pence', 'end'], a: 3, y: '<=> must give -1, 0 or 1. Use pence <=> other.pence.' },
        { build: 'def <=>(other) = pence <=> other.pence', p: 'Define <=> on one line, comparing pence with the other\'s pence' }
      ] },
      { t: 'Enumerable', s: [
        { k: 'Give it each', x: ['Enumerable is the module behind map, select, sort, count, include? and dozens more. Include it and define each, and your class gets them all.'], c: 'class Playlist\n  include Enumerable\n  def initialize(*songs)\n    @songs = songs\n  end\n  def each\n    @songs.each { |s| yield s }\n  end\nend' },
        { q: 'What is the one method a class must define to use Enumerable?', a: 'each', w: ['map', '<=>', 'initialize'], y: 'Every Enumerable method is built on each.' },
        { k: 'Any number of arguments', x: ['A * before a parameter, as in *songs, gathers all the arguments into one array.'], c: 'def list(*items)\n  p items\nend\nlist("a", "b", "c")', o: '["a", "b", "c"]' },
        { out: 'def count_all(*nums) = nums.length\nputs count_all(4, 5, 6, 7)', a: '4', w: ['1', '22', '7'], y: '*nums gathers all four arguments into an array.' },
        { out: 'mix = Playlist.new("Jazz", "Pop", "Rap")\np mix.map(&:upcase)', p: 'Playlist is the class from the first card. What does this print?', a: '["JAZZ", "POP", "RAP"]', w: ['["Jazz", "Pop", "Rap"]', 'JAZZ\nPOP\nRAP', 'An error'], y: 'Enumerable gave Playlist a map method built on each.' },
        { out: 'mix = Playlist.new("Jazz", "Pop", "Rap")\nputs mix.include?("Pop")\nputs mix.count', p: 'Playlist is the class from the first card. What does this print?', a: 'true\n3', w: ['false\n3', 'true\n1', 'Pop\n3'], y: 'include? and count both come from Enumerable.' },
        { out: 'mix = Playlist.new("Jazz", "Pop", "Rap")\np mix.max_by(&:length)', p: 'Playlist is the class from the first card. What does this print?', a: '"Jazz"', w: ['"Rap"', '4', '["Jazz"]'], y: 'Jazz is the longest name.' },
        { out: 'mix = Playlist.new("Jazz", "Pop")\np mix.select { |s| s.length > 3 }', p: 'Playlist is the class from the first card. What does this print?', a: '["Jazz"]', w: ['"Jazz"', '["Pop"]', 'Jazz'], y: 'select gives back an array of the matching songs.' },
        { tf: 'Enumerable\'s map gives back an array, even for your own class.', a: true, y: 'Enumerable collects the answers into a new array.' },
        { fill: 'def each\n  @songs.each { |s| ___ s }\nend', a: 'yield', w: ['return', 'puts', 'super'], y: 'each hands every song to the block with yield.' },
        { build: 'def list(*items)', p: 'Start a method list that gathers any number of arguments into items' }
      ] },
      { t: 'extend and choosing', s: [
        { k: 'extend', x: ['include adds a module\'s methods to the objects of a class. extend adds them to the class itself, as class methods.'], c: 'module Describable\n  def describe = "I am the #{name} class"\nend\nclass Dog\n  extend Describable\nend\nputs Dog.describe', o: 'I am the Dog class' },
        { out: 'class Cat\n  extend Describable\nend\nputs Cat.describe', p: 'Describable is the module from the card. What does this print?', a: 'I am the Cat class', w: ['I am the Dog class', 'I am the name class', 'An error'], y: 'Inside the class method, name is the class\'s own name.' },
        { q: 'With extend Describable, where can describe be called?', a: 'On the class, as Dog.describe', w: ['On each object, as Dog.new.describe', 'Only inside the module', 'Nowhere until you call include too'], y: 'extend makes class methods.' },
        { match: [['include', 'methods for every object of the class'], ['extend', 'methods for the class itself'], ['<', 'a parent class']] },
        { k: 'Parent class or module?', x: ['Use a parent class when the child truly is a kind of the parent: a Dog is an Animal.', 'Use a module when you are sharing an ability that many unrelated classes can have, such as being comparable or printable.'], c: 'class Dog < Animal        # is a kind of\n  include Comparable      # has an ability\nend' },
        { q: 'Car and Boat both need a fuel_left method. Which is the better design?', a: 'Both could inherit from a Vehicle class, since both are vehicles', w: ['Make Boat a child of Car', 'Put fuel_left in String', 'Copy the method into both'], y: 'They are both genuinely a kind of vehicle.' },
        { q: 'Invoice and Report both need a to_pdf method. Which is the better design?', a: 'A PdfExportable module included in both', w: ['Make Report a child of Invoice', 'A Pdf parent class for both', 'Copy the method into both'], y: 'Exporting is an ability, not what they are.' },
        { k: 'Watch for clashes', x: ['If two included modules define the same method, the one included last wins, because it sits nearer the class in ancestors. Keep module method names specific.'], c: 'class Thing\n  include A   # defines hi\n  include B   # also defines hi: this one wins\nend' },
        { q: 'In the Thing card, which hi does Thing.new.hi use?', a: 'The one from B', w: ['The one from A', 'Both, one after the other', 'Neither, it raises an error'], y: 'B was included last, so it comes first in ancestors after Thing.' },
        { tf: 'If a class and an included module define the same method, the class\'s own one is used.', a: true, y: 'The class comes first in ancestors, before its modules.' },
        { build: 'puts Dog.describe', p: 'Print the answer of the class method describe on Dog' }
      ] }
    ] },
    { t: 'Composition and value objects', d: 'Build objects out of other objects, and make small values that cannot change.', lessons: [
      { t: 'Has a, not is a', s: [
        { k: 'Composition', x: ['Often an object should have another object, not be one. A car has an engine. It is not a kind of engine.', 'Keeping one object inside another and calling its methods is called composition.'], c: 'class Engine\n  def start = "Vroom"\nend\nclass Car\n  def initialize\n    @engine = Engine.new\n  end\n  def start = @engine.start\nend' },
        { out: 'puts Car.new.start', p: 'Engine and Car are the classes from the card. What does this print?', a: 'Vroom', w: ['start', 'Engine', 'An error'], y: 'Car hands the job of starting to its engine.' },
        { q: 'Which relationship fits a Library and its Books?', a: 'A Library has many Books', w: ['A Library is a Book', 'A Book is a Library', 'They should be one class'], y: 'A library holds books, so composition fits.' },
        { k: 'Passing the part in', x: ['Even better, let the code that makes the car choose the engine. Pass it to new. Now any object with a start method will do.'], c: 'class Car\n  def initialize(engine)\n    @engine = engine\n  end\n  def start = @engine.start\nend\nputs Car.new(Engine.new).start', o: 'Vroom' },
        { out: 'class Electric\n  def start = "Hum"\nend\nputs Car.new(Electric.new).start', p: 'Car is the class from the second card. What does this print?', a: 'Hum', w: ['Vroom', 'Electric', 'An error'], y: 'The car calls start on whatever engine it was given.' },
        { q: 'Why is passing the engine into new handy for testing?', a: 'A test can pass in a simple fake engine', w: ['It makes the car faster', 'Tests cannot make objects otherwise', 'It stops the engine changing'], y: 'Any object with start can stand in for a real engine.' },
        { k: 'Delegating', x: ['When Car\'s start just passes the job to the engine, that is delegating. Each class does one job well and hands other jobs on.'], c: 'class Order\n  def initialize(items)\n    @items = items\n  end\n  def total = @items.sum(&:price)\n  def count = @items.length\nend' },
        { q: 'In the Order card, who does the work of counting?', a: 'The @items array, through its length method', w: ['Order works it out itself with a loop', 'Ruby counts every object made', 'The price method'], y: 'Order delegates counting to the array it holds.' },
        { tf: 'Composition lets you swap a part without changing the class that uses it.', a: true, y: 'Pass a different object with the same methods.' },
        { bug: ['class Car', '  def initialize(engine)', '    @engine = engine', '  end', '  def start = engine.start', 'end'], a: 4, y: 'engine was a parameter of initialize and is gone. Use @engine.start.' },
        { fill: 'class Car\n  def initialize(engine)\n    ___ = engine\n  end\nend', a: '@engine', w: ['engine', 'self', ':engine'], y: 'Store it in an instance variable so other methods can use it.' },
        { build: 'puts Car.new(Electric.new).start', p: 'Make a Car with an Electric engine, start it and print the result' }
      ] },
      { t: 'Struct', s: [
        { k: 'A class in one line', x: ['Struct.new builds a simple class with readers, writers, initialize and == already done. It suits small objects that are mostly data.'], c: 'Point = Struct.new(:x, :y)\npt = Point.new(3, 4)\nputs pt.x\npt.y = 10\np pt', o: '3\n#<struct Point x=3, y=10>' },
        { out: 'Point = Struct.new(:x, :y)\npt = Point.new(1, 2)\nputs pt.x + pt.y', a: '3', w: ['12', '1', 'An error'], y: 'Struct made x and y readers.' },
        { out: 'Point = Struct.new(:x, :y)\nputs Point.new(1, 2) == Point.new(1, 2)', a: 'true', w: ['false', 'nil', 'An error'], y: 'Structs compare their values, unlike a plain class.' },
        { k: 'Keywords', x: ['With keyword_init: true, new takes named values, which is clearer when there are several.'], c: 'Pet = Struct.new(:name, :age, keyword_init: true)\nkodo = Pet.new(name: "Kodo", age: 3)\nputs kodo.name', o: 'Kodo' },
        { out: 'Pet = Struct.new(:name, :age, keyword_init: true)\nzoe = Pet.new(age: 2, name: "Zoe")\nputs "#{zoe.name} is #{zoe.age}"', a: 'Zoe is 2', w: ['2 is Zoe', 'name is age', 'An error'], y: 'Each value goes to the keyword it is named with.' },
        { k: 'Adding methods', x: ['Give Struct.new a block to add your own methods.'], c: 'Point = Struct.new(:x, :y) do\n  def distance_from_zero = x.abs + y.abs\nend\nputs Point.new(-3, 4).distance_from_zero', o: '7' },
        { out: 'Point = Struct.new(:x, :y) do\n  def flip = Point.new(y, x)\nend\np Point.new(1, 2).flip', a: '#<struct Point x=2, y=1>', w: ['#<struct Point x=1, y=2>', '[2, 1]', 'An error'], y: 'flip makes a new Point with x and y swapped.' },
        { tf: 'A Struct object\'s values can be changed with writers such as pt.x = 5.', a: true, y: 'Struct makes writers as well as readers.' },
        { q: 'When is a Struct a good choice?', a: 'For a small object that is mostly a few named values', w: ['For a class with many private methods', 'Only for numbers', 'When values must never change'], y: 'Struct saves writing readers, writers, initialize and ==.' },
        { bug: ['Point = Struct.new(:x, :y)', 'pt = Point.new(1, 2)', 'puts pt.z'], a: 2, y: 'The Struct only has x and y.' },
        { build: 'Point = Struct.new(:x, :y)', p: 'Make a Struct class called Point with x and y' }
      ] },
      { t: 'Data', s: [
        { k: 'Values that never change', x: ['Data.define builds a class like Struct, but its objects cannot be changed after they are made. There are readers but no writers.', 'Such objects are called value objects. Money, dates and points suit them well.'], c: 'Point = Data.define(:x, :y)\npt = Point.new(x: 3, y: 4)\nputs pt.x\np pt', o: '3\n#<data Point x=3, y=4>' },
        { out: 'Size = Data.define(:w, :h)\ns = Size.new(w: 2, h: 5)\nputs s.w * s.h', a: '10', w: ['7', '25', 'An error'], y: 'Data gives readers for w and h.' },
        { out: 'Size = Data.define(:w, :h)\nputs Size.new(w: 1, h: 1) == Size.new(w: 1, h: 1)', a: 'true', w: ['false', 'nil', '1'], y: 'Data objects compare their values.' },
        { q: 'What happens with pt.x = 9 on a Data object?', a: 'A NoMethodError, because Data has no writers', w: ['x becomes 9', 'A new point is made', 'Nothing happens at all'], y: 'Data objects cannot be changed.' },
        { k: 'with', x: ['To get a changed value, with makes a new object with some values replaced. The old one stays as it was.'], c: 'Point = Data.define(:x, :y)\na = Point.new(x: 1, y: 2)\nb = a.with(y: 9)\np a\np b', o: '#<data Point x=1, y=2>\n#<data Point x=1, y=9>' },
        { out: 'Point = Data.define(:x, :y)\na = Point.new(x: 1, y: 2)\nb = a.with(x: 5)\nputs a.x', a: '1', w: ['5', 'nil', 'An error'], y: 'with makes a new object. a is unchanged.' },
        { out: 'Point = Data.define(:x, :y)\na = Point.new(x: 1, y: 2)\nputs a.with(x: 5).x', a: '5', w: ['1', '2', 'nil'], y: 'The new object has x set to 5.' },
        { k: 'Why not change values?', x: ['When a value cannot change, it is safe to share. No other part of the program can alter it behind your back, so bugs are easier to find.'], c: 'start = Point.new(x: 0, y: 0)\nplayer_a = start\nplayer_b = start   # safe: nobody can move start' },
        { tf: 'Data objects are a good fit for money amounts.', a: true, y: 'An amount should never change once made. You make a new one instead.' },
        { match: [['Struct', 'quick class with readers and writers'], ['Data', 'quick class that cannot change'], ['with', 'a copy with some values replaced']] },
        { build: 'b = a.with(y: 9)', p: 'Make a copy of a with y set to 9 and store it in b' }
      ] },
      { t: 'Freezing and identity', s: [
        { k: 'freeze', x: ['Any object can be frozen with freeze. After that, trying to change it raises a FrozenError. frozen? asks whether it is frozen.'], c: 'days = ["mon", "tue"].freeze\nputs days.frozen?\nbegin\n  days << "wed"\nrescue FrozenError\n  puts "Cannot change it"\nend', o: 'true\nCannot change it' },
        { out: 'list = [1, 2]\nputs list.frozen?', a: 'false', w: ['true', 'nil', '[1, 2]'], y: 'list was never frozen.' },
        { out: 'list = [1, 2].freeze\nbegin\n  list << 3\nrescue => e\n  puts e.class\nend', a: 'FrozenError', w: ['NoMethodError', 'ArgumentError', '[1, 2, 3]'], y: 'Changing a frozen object raises FrozenError.' },
        { k: 'Constants are often frozen', x: ['A constant only stops you giving the name a new value. The object inside can still change, so constants holding arrays or hashes are usually frozen.'], c: 'COLOURS = ["red", "blue"].freeze' },
        { q: 'Why freeze an array stored in a constant?', a: 'A constant name cannot be reused, but the array inside could still be changed', w: ['Frozen arrays print faster', 'Constants must always be frozen or Ruby fails', 'To make the array sorted'], y: 'freeze protects the contents too.' },
        { k: 'dup', x: ['dup makes a copy that is not frozen. Change the copy and the original stays the same.'], c: 'base = ["tea"].freeze\nmine = base.dup\nmine << "jam"\np mine\np base', o: '["tea", "jam"]\n["tea"]' },
        { out: 'a = ["x"]\nb = a.dup\nb << "y"\nputs a.length', a: '1', w: ['2', '0', 'An error'], y: 'b is a copy, so adding to it leaves a alone.' },
        { out: 'a = ["x"]\nb = a\nb << "y"\nputs a.length', a: '2', w: ['1', '0', 'An error'], y: 'b = a gives a second name for the same array, so a sees the change.' },
        { k: 'Same value or same object?', x: ['== asks whether two values are equal. equal? asks whether they are the very same object.'], c: 'a = [1, 2]\nb = [1, 2]\nputs a == b\nputs a.equal?(b)\nputs a.equal?(a)', o: 'true\nfalse\ntrue' },
        { out: 'a = "hi"\nb = a\nputs a.equal?(b)', a: 'true', w: ['false', 'hi', 'nil'], y: 'b is another name for the same object.' },
        { tf: 'dup gives back a frozen copy when the original is frozen.', a: false, y: 'dup makes a copy that is not frozen, so you can change it.' },
        { match: [['freeze', 'stop an object changing'], ['dup', 'an unfrozen copy'], ['equal?', 'the very same object'], ['==', 'equal values']] },
        { build: 'COLOURS = ["red", "blue"].freeze', p: 'Make a frozen constant COLOURS holding "red" and "blue"' }
      ] }
    ] },
    { t: 'Types and project layout', d: 'How Ruby deals with types, and how real Ruby projects are arranged.', lessons: [
      { t: 'Dynamic typing', s: [
        { k: 'Values have types, names do not', x: ['In Ruby, a variable can hold any kind of value, and can hold a different kind later. The value knows its class. The name does not care.', 'This is called dynamic typing.'], c: 'x = 5\nputs x.class\nx = "five"\nputs x.class', o: 'Integer\nString' },
        { out: 'x = [1]\nx = x.length\nputs x.class', a: 'Integer', w: ['Array', 'String', 'An error'], y: 'x now holds the number 1.' },
        { fill: 'x = 3.5\nputs x.___', p: 'Make this print Float', a: 'class', w: ['type', 'kind', 'to_s'], y: 'class gives the class of the value.' },
        { k: 'Errors at run time', x: ['Ruby only finds a type mistake when the line runs. A wrong call in a rarely used branch can hide for months.', 'That is why Ruby developers rely heavily on tests.'], c: 'def label(price)\n  return "Free" if price == 0\n  "Price: " + price   # TypeError, but only when price is not 0\nend' },
        { q: 'For the label method in the card, when does Ruby report the TypeError?', a: 'Only when label is called with a price that is not 0', w: ['When the file is loaded', 'Never', 'Every time label is called'], y: 'The broken line only runs for non-zero prices.' },
        { q: 'What is the most common type of error in real Ruby programs?', a: 'Calling a method on nil', w: ['Dividing by 0', 'A missing end', 'A frozen string'], y: 'Missing values turn up as nil, which has very few methods.' },
        { k: 'Guarding at the edges', x: ['Check types where data comes in, such as user input or files. Inside the program, trust your own values and let duck typing work.'], c: 'def set_age(value)\n  @age = Integer(value)   # raises at once on bad input\nend' },
        { tf: 'Good Ruby code checks the class of every argument in every method.', a: false, y: 'Check at the edges, where outside data enters. Inside, rely on duck typing and tests.' },
        { bug: ['def total(prices)', '  sum = 0', '  prices.each { |p| sum += p }', '  sum', 'end', 'puts total(["2", "3"])'], a: 5, y: 'The prices are strings, so sum += p raises a TypeError. Pass numbers: total([2, 3]).' },
        { match: [['dynamic typing', 'names can hold any kind of value'], ['TypeError', 'a value of the wrong kind'], ['Integer()', 'a strict check at the edge']] },
        { build: 'def label(price) = "Price: #{price}"', p: 'Write a one-line label method that puts price in a slot, so any kind of value works' }
      ] },
      { t: 'Type signatures', s: [
        { k: 'RBS', x: ['Ruby has an official way to write down types: RBS files. They live in a sig folder and describe each method\'s arguments and answer.', 'Your Ruby code stays the same. The types sit beside it.'], c: '# sig/ledger.rbs\nclass Ledger\n  def add: (Integer amount) -> void\n  def total: () -> Integer\n  def find: (String name) -> Entry?\nend' },
        { q: 'In the RBS, what does -> Integer after total mean?', a: 'total gives back an Integer', w: ['total takes an Integer', 'total prints an Integer', 'total must be called with no Integer'], y: 'The type after -> is the answer.' },
        { q: 'In the RBS, what does the ? in Entry? mean?', a: 'It may give back an Entry or nil', w: ['It is a method that answers true or false', 'Entry is optional to write', 'The method may raise an error'], y: 'A ? after a type means it can also be nil.' },
        { q: 'In the RBS, what does add take?', a: 'One Integer, called amount', w: ['Nothing', 'A String', 'Any number of values'], y: 'The brackets list the arguments and their types.' },
        { k: 'Type checkers', x: ['A type checker reads the code and the signatures and reports mistakes before the program runs. Steep checks RBS files. Sorbet is another checker with its own signature style.'], c: '$ bundle exec steep check\nlib/ledger.rb:12:4: [error] Cannot pass a value of type `::String`\n  as an argument of type `::Integer`\n\n# Sorbet style, inside the Ruby file:\nsig { params(amount: Integer).void }' },
        { q: 'What does a type checker such as Steep add?', a: 'It finds some type mistakes before the code runs', w: ['It makes Ruby run faster', 'It replaces the need for any tests', 'It turns Ruby into a different language'], y: 'Type mistakes show up without running the code. Tests are still needed for behaviour.' },
        { k: 'Should you use them?', x: ['Many Ruby projects use no type checker at all and rely on tests. Large codebases often add one for safety.', 'Either way, you will meet signatures in gems and at work, so learn to read them.'], c: '# sig/point.rbs\nclass Point\n  attr_reader x: Integer\n  attr_reader y: Integer\n  def initialize: (Integer x, Integer y) -> void\nend' },
        { q: 'This is a line of RBS. How many arguments does add take?', c: 'def add: (Integer a, Integer b) -> Integer', a: '2', w: ['1', '3', 'Any number'], y: 'The brackets list two Integer arguments.' },
        { match: [['RBS', 'Ruby\'s official signature files'], ['Steep', 'checks code against RBS'], ['Sorbet', 'a checker with sig blocks'], ['-> void', 'the answer is not used']] },
        { tf: 'Adding RBS files changes how your Ruby code runs.', a: false, y: 'They are only read by tools. The program runs the same.' },
        { fill: '# sig/shop.rbs\nclass Shop\n  def open?: () ___ bool\nend', a: '->', w: ['=>', ':', '='], y: 'The arrow points to the type of the answer.' }
      ] },
      { t: 'Project layout', s: [
        { k: 'The usual folders', x: ['Ruby projects share a layout, so anyone can find their way around. Code lives in lib, runnable scripts in bin, and tests in test or spec.'], c: 'budget/\n  bin/budget\n  lib/budget.rb\n  lib/budget/ledger.rb\n  test/ledger_test.rb\n  Gemfile\n  Rakefile\n  README.md' },
        { match: [['lib/', 'the main code'], ['bin/', 'scripts you run'], ['test/', 'the tests'], ['README.md', 'how to use the project']] },
        { q: 'In the card, where does the code for the Ledger class live?', a: 'lib/budget/ledger.rb', w: ['bin/budget', 'test/ledger_test.rb', 'Gemfile'], y: 'Main code lives under lib.' },
        { k: 'File names match classes', x: ['Each class gets its own file. The file name is the class name in snake_case: small letters with underscores.', 'Classes inside a module live in a folder named after the module.'], c: '# ShoppingCart        -> shopping_cart.rb\n# Budget::Ledger      -> lib/budget/ledger.rb\n# Budget::LineItem    -> lib/budget/line_item.rb' },
        { q: 'Which file should hold the class OrderHistory?', a: 'order_history.rb', w: ['OrderHistory.rb', 'orderhistory.rb', 'order-history.rb'], y: 'snake_case: small letters with an underscore between words.' },
        { q: 'Where should the class Budget::Report live?', a: 'lib/budget/report.rb', w: ['lib/report.rb', 'lib/Budget/Report.rb', 'bin/budget/report.rb'], y: 'The module Budget becomes the folder budget.' },
        { k: 'Namespacing the project', x: ['Put every class of a project inside one module named after it. This stops clashes with gems and with Ruby itself.'], c: '# lib/budget/ledger.rb\nmodule Budget\n  class Ledger\n  end\nend' },
        { tf: 'Each class usually has its own file in a Ruby project.', a: true, y: 'Small files with one class each are easy to find and change.' },
        { q: 'A gem defines a top-level class called Report, and so does your app. What prevents the clash?', a: 'Putting your class inside a module, as Budget::Report', w: ['Giving the file a longer name', 'Loading your file first', 'Nothing can prevent it'], y: 'A module gives your names their own space.' },
        { bug: ['# lib/budget/ledger.rb', 'module budget', '  class Ledger', '  end', 'end'], a: 1, y: 'A module name is a constant, so it needs a capital: module Budget.' },
        { fill: '# class SaveFile lives in ___', a: 'save_file.rb', w: ['SaveFile.rb', 'savefile.rb', 'save-file.rb'], y: 'The file name is the class name in snake_case.' }
      ] },
      { t: 'Wiring it together', s: [
        { k: 'One file loads the rest', x: ['lib/budget.rb is the entry point. It loads every other file of the project with require_relative, so users need only one line.'], c: '# lib/budget.rb\nrequire_relative "budget/entry"\nrequire_relative "budget/ledger"\n\nmodule Budget\n  VERSION = "0.1.0"\nend' },
        { q: 'A test file wants the whole Budget project. What should it load?', a: 'The entry point lib/budget.rb', w: ['Every file in lib one by one', 'Only the Gemfile', 'Nothing, Ruby finds it'], y: 'The entry point loads everything else.' },
        { out: 'require_relative "lib/budget"\nputs Budget::VERSION', p: 'lib/budget.rb is the file from the card. What does this print?', a: '0.1.0', w: ['VERSION', 'Budget', 'nil'], y: 'Two colons reach the VERSION constant inside the Budget module.' },
        { k: 'The bin script', x: ['A script in bin starts with a line saying to run it with Ruby. It loads the project and calls into it. The script stays tiny.'], c: '#!/usr/bin/env ruby\n# bin/budget\nrequire_relative "../lib/budget"\n\nBudget::CLI.new(ARGV).run' },
        { q: 'In bin/budget, why does the path start with ../?', a: 'It goes up from bin to the project folder, then into lib', w: ['It means the internet', 'It loads the file twice', 'Ruby needs ../ before every path'], y: '.. means the folder above.' },
        { tf: 'The bin script should hold most of the program\'s logic.', a: false, y: 'Keep it tiny. The logic belongs in lib, where tests can reach it.' },
        { k: 'Generators and autoloading', x: ['bundle gem name makes this whole layout for you. Rails and other big projects use Zeitwerk, which loads files by their names so you rarely write require at all.'], c: '$ bundle gem budget\n      create  budget/Gemfile\n      create  budget/lib/budget.rb\n      create  budget/lib/budget/version.rb\n      create  budget/budget.gemspec' },
        { q: 'Why can Zeitwerk load Budget::Ledger without a require line?', a: 'The file name follows the class name, so it knows where to look', w: ['It loads every file on the computer', 'It downloads the class', 'It guesses at random'], y: 'This is why the naming rules matter.' },
        { match: [['lib/budget.rb', 'the entry point'], ['bin/budget', 'the runnable command'], ['bundle gem', 'creates a project layout'], ['Zeitwerk', 'loads files by name']] },
        { bug: ['#!/usr/bin/env ruby', '# bin/budget', 'require_relative "lib/budget"', 'Budget::CLI.new(ARGV).run'], a: 2, y: 'The script is inside bin, so it must go up first: "../lib/budget".' },
        { build: 'Budget::CLI.new(ARGV).run', p: 'Make a Budget::CLI with the command line arguments and run it' }
      ] }
    ] }
  ]
});

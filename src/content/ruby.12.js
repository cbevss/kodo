'use strict';
K.section('ruby', {
  t: 'Working like an expert', d: 'Idioms, traps, reading real code, design patterns, and two projects built step by step.',
  units: [
    { t: 'Idioms and pitfalls', d: 'The short forms experts use, and the traps that catch everyone once.', lessons: [
      { t: 'Safe navigation and ||=', s: [
        { k: 'Safe navigation', x: ['a&.b calls b only if a is not nil. If a is nil, the whole thing is nil, with no NoMethodError. It shortens a check that would otherwise need an if.'], c: 'user = nil\np user&.name\nname = "ada"\np name&.upcase', o: 'nil\n"ADA"' },
        { out: 'pet = nil\nlen = pet&.length\np len', a: 'nil', w: ['0', 'An error', 'Nothing'], y: 'pet is nil, so length is never called and len is nil.' },
        { q: 'When is &. the wrong tool?', a: 'When nil there is a bug that should fail loudly', w: ['When the value is a string', 'Always, it is slow', 'Inside a method'], y: 'Hiding a nil you never expected just moves the bug.' },
        { k: '||=', x: ['x ||= value sets x only if x is nil or false. It is the usual way to give a default or to compute something once and keep it.'], c: 'name = nil\nname ||= "guest"\nname ||= "other"\nputs name', o: 'guest' },
        { out: 'count = 0\ncount ||= 10\nputs count', a: '0', w: ['10', 'nil', '1'], y: '0 is neither nil nor false, so ||= leaves it alone.' },
        { k: 'The false trap', x: ['Because ||= also replaces false, it cannot remember a false answer. A cached check that is false runs again every time. When false is a real answer, check defined?(@admin), which asks whether @admin has been set at all.'], c: 'def admin?\n  @admin ||= slow_admin_check   # runs every time if false\nend' },
        { out: 'flag = false\nflag ||= true\np flag', a: 'true', w: ['false', 'nil', 'An error'], y: 'false counts as missing for ||=.' },
        { tf: '@total ||= compute is a common way to compute a value once and reuse it.', a: true, y: 'This is memoising, as long as the answer is not nil or false.' },
        { bug: ['def enabled?', '  @enabled ||= Settings.lookup(:enabled)', 'end'], a: 1, y: 'If the setting is false, ||= looks it up again every call. Check defined?(@enabled) first instead.' },
        { match: [['a&.b', 'call b unless a is nil'], ['x ||= y', 'set x if it is nil or false'], ['memoising', 'compute once, then reuse']] },
        { fill: 'city = user___address&.city', p: 'Do not fail if user is nil', a: '&.', w: ['.', '?.', '||'], y: '&. skips the call on nil.' },
        { build: '@rates ||= load_rates', p: 'Load the rates only the first time, keeping them in @rates' }
      ] },
      { t: 'then, tap and chains', s: [
        { k: 'then', x: ['then passes the object to a block and gives back the block\'s answer. It lets a value flow through steps from left to right.'], c: 'puts 5.then { |n| n * 2 }\nputs "  Ada ".then { |s| s.strip.upcase }', o: '10\nADA' },
        { out: 'puts 3.then { |n| n + 1 }.then { |n| n * 10 }', a: '40', w: ['31', '13', '30'], y: '3 plus 1 is 4, then 4 times 10.' },
        { k: 'tap', x: ['tap passes the object to a block but gives back the object itself, whatever the block returns. It is handy for a quick look in the middle of a chain.'], c: 'x = [3, 1, 2].sort.tap { |a| puts a.first }\nputs x.last', o: '1\n3' },
        { out: 'r = "kodo".tap { |s| puts s.length }\nputs r', a: '4\nkodo', w: ['4\n4', 'kodo\n4', '4'], y: 'tap gives back the string itself.' },
        { q: 'What is the difference between then and tap?', a: 'then gives back the block\'s answer, tap gives back the object', w: ['They are the same', 'tap gives back the block\'s answer, then gives back the object', 'then only works on numbers'], y: 'tap is for a side step, then is for a change.' },
        { k: 'Readable chains', x: ['Long chains are clear when each step does one thing. Put each step on its own line, starting with a dot. Break a chain into named variables when it stops being obvious.'], c: 'top = orders\n  .select(&:paid?)\n  .sort_by(&:total)\n  .last(3)' },
        { tf: 'A chain that starts each line with a dot is valid Ruby.', a: true, y: 'Ruby sees the dot and joins the lines.' },
        { out: 'words = ["kodo", "ada", "zoe", "mia"]\nshort = words\n  .select { |w| w.length == 3 }\n  .map(&:upcase)\n  .join(" ")\nputs short', a: 'ADA ZOE MIA', w: ['KODO ADA ZOE MIA', 'ada zoe mia', 'KODO'], y: 'kodo has 4 letters, so it is left out.' },
        { match: [['then', 'gives back the block\'s answer'], ['tap', 'gives back the object itself'], ['a leading dot', 'carries on the chain']] },
        { fill: 'list.sort.___ { |a| p a }.uniq', p: 'Print the sorted list in the middle of the chain without changing it', a: 'tap', w: ['then', 'each', 'map'], y: 'tap passes the list on unchanged.' },
        { build: 'puts 5.then { |n| n * 2 }', p: 'Print 5 passed through a block that doubles it, using then' }
      ] },
      { t: 'Shared defaults', s: [
        { k: 'One shared object', x: ['Hash.new([]) uses the very same array as the default for every missing key. Changing it with << changes the default for everyone, and stores nothing in the hash.'], c: 'h = Hash.new([])\nh[:a] << 1\np h[:b]\np h.keys', o: '[1]\n[]' },
        { out: 'h = Hash.new([])\nh[:x] << "tea"\np h[:y]', a: '["tea"]', w: ['[]', 'nil', '["tea", "tea"]'], y: 'h[:y] is the same shared array that got "tea".' },
        { k: 'The block form', x: ['Hash.new { |hash, key| hash[key] = [] } makes a new array for each missing key and stores it. This is the form to use for lists.'], c: 'h = Hash.new { |hash, key| hash[key] = [] }\nh[:a] << 1\np h[:a]\np h.key?(:a)', o: '[1]\ntrue' },
        { out: 'h = Hash.new { |hash, key| hash[key] = [] }\nh[:a] << 1\nh[:b] << 2\np h[:a]', a: '[1]', w: ['[1, 2]', '[]', '[2]'], y: 'Each key got its own new array.' },
        { tf: 'Hash.new(0) is safe for counting.', a: true, y: 'Numbers cannot be changed in place; += makes a new number and stores it.' },
        { k: 'Arrays too', x: ['Array.new(3, []) fills every slot with the same array. Array.new(3) { [] } runs the block for each slot, so each gets its own.'], c: 'a = Array.new(2, [])\na[0] << 1\np a\nb = Array.new(2) { [] }\nb[0] << 1\np b', o: '[[1], [1]]\n[[1], []]' },
        { out: 'grid = Array.new(2, [])\ngrid[1] << "x"\np grid', a: '[["x"], ["x"]]', w: ['[[], ["x"]]', '[["x"], []]', '[[], []]'], y: 'Both slots are the same array.' },
        { bug: ['groups = Hash.new([])', 'pets.each do |pet|', '  groups[pet.kind] << pet.name', 'end'], a: 0, y: 'Hash.new([]) shares one array and stores no keys. Use Hash.new { |h, k| h[k] = [] }.' },
        { q: 'Why is Hash.new(0) fine but Hash.new([]) a trap?', a: 'Numbers are never changed in place, but << changes the shared array', w: ['0 is frozen and [] is not allowed', 'Hash.new([]) raises an error', 'There is no difference'], y: 'counts[k] += 1 stores a new number.' },
        { match: [['Hash.new([])', 'one shared default array'], ['Hash.new { |h, k| h[k] = [] }', 'a new array per key'], ['Array.new(2) { [] }', 'a new array per slot']] },
        { fill: 'rows = Array.new(3) ___', p: 'Give each of the 3 slots its own empty array', a: '{ [] }', w: ['([])', '[]', '{ nil }'], y: 'The block runs once per slot.' },
        { build: 'counts = Hash.new(0)', p: 'Make a counts hash that starts any missing key at 0' }
      ] },
      { t: 'Numbers and truth', s: [
        { k: 'Integer division', x: ['Dividing two integers gives an integer, rounding down, towards minus infinity. fdiv, or a float on either side, gives the exact answer.'], c: 'puts 7 / 2\nputs(-7 / 2)\nputs 7.fdiv(2)\nputs 7 / 2.0', o: '3\n-4\n3.5\n3.5' },
        { out: 'puts 9 / 4\nputs 9 % 4', a: '2\n1', w: ['2.25\n1', '2\n0', '3\n1'], y: '9 divided by 4 is 2, remainder 1.' },
        { out: 'scores = [3, 4]\nputs scores.sum / scores.size', a: '3', w: ['3.5', '4', '7'], y: 'Integer division rounds 3.5 down to 3.' },
        { k: 'Floats are approximate', x: ['Floats store most decimals only nearly. 0.1 + 0.2 is not exactly 0.3. For money, count whole pence as integers, or use BigDecimal.'], c: 'puts 0.1 + 0.2\np 0.1 + 0.2 == 0.3', o: '0.30000000000000004\nfalse' },
        { tf: 'Storing prices as whole pence in integers avoids float rounding errors.', a: true, y: 'Integers are exact.' },
        { k: 'Only nil and false', x: ['In Ruby only nil and false count as false. Programmers call them falsy, and every other value truthy. 0, an empty string and an empty array are all truthy, unlike some other languages.'], c: 'zero = 0\nblank = ""\nputs "yes" if zero\nputs "yes too" if blank', o: 'yes\nyes too' },
        { out: 'list = []\nif list\n  puts "truthy"\nelse\n  puts "falsy"\nend', a: 'truthy', w: ['falsy', 'nil', 'An error'], y: 'An empty array is truthy. Use empty? to test for empty.' },
        { k: 'Two more traps', x: ['if x = 5 assigns rather than compares, and is always true; Ruby warns about it. each gives back the collection, not the block\'s answers: use map for those.'], c: 'r = [1, 2].each { |n| n * 10 }\np r', o: '[1, 2]' },
        { bug: ['level = 3', 'if level = 10', '  puts "max level"', 'end'], a: 1, y: '= assigns 10, which is truthy. Compare with ==.' },
        { q: 'You want the doubled numbers back. Why is each the wrong method?', a: 'each gives back the original collection, not the block\'s answers', w: ['each cannot take a block', 'each only works on hashes', 'each gives back nil'], y: 'map collects the answers.' },
        { match: [['7 / 2', '3'], ['7.fdiv(2)', '3.5'], ['-7 / 2', '-4'], ['7 % 2', '1']] },
        { build: 'average = total.fdiv(count)', p: 'Store the exact average of total over count, as a float' }
      ] }
    ] },
    { t: 'Reading other people\'s code', d: 'Find out what any method does and where it lives, and find your way round a gem.', lessons: [
      { t: 'Documentation', s: [
        { k: 'ri', x: ['ri shows Ruby\'s documentation in the terminal. ri Array#each_slice shows that method. The same docs are online at docs.ruby-lang.org.'], c: '$ ri Array#each_slice\n$ ri String#center\n$ ri Enumerable' },
        { q: 'What does ri Array#sum show?', a: 'The documentation for the sum method of Array', w: ['The source code of your app', 'Every array in your program', 'The result of summing an array'], y: 'ri is Ruby\'s documentation reader.' },
        { k: '# and .', x: ['In docs, Array#sum is an instance method, called on an array. Array.new or File.read, with a dot or ::, is a class method, called on the class itself.'] },
        { q: 'In the docs, what does File.read mean?', a: 'read is a class method, called on File itself', w: ['read is called on a file object', 'read is a constant', 'read is private'], y: 'A dot means class method; # means instance method.' },
        { tf: 'Array#map means map is called on an array object.', a: true, y: '# marks an instance method.' },
        { k: 'Ask the object', x: ['irb can answer many questions directly: methods lists what an object can do, and respond_to? checks one name. grep narrows a long list.'], c: 'p "kodo".methods.grep(/case/).sort\n# a list such as [:casecmp, :casecmp?, :downcase, ...]' },
        { out: 'p 5.respond_to?(:even?)\np "5".respond_to?(:even?)', a: 'true\nfalse', w: ['true\ntrue', 'false\nfalse', 'false\ntrue'], y: 'Integers have even?, strings do not.' },
        { out: 'p [3, 1].methods.include?(:sort)', a: 'true', w: ['false', '[1, 3]', 'nil'], y: 'Arrays can sort.' },
        { match: [['ri', 'docs in the terminal'], ['Array#sum', 'an instance method'], ['File.read', 'a class method'], ['methods', 'what an object can do']] },
        { fill: '$ ___ String#ljust', p: 'Show the docs for String#ljust in the terminal', a: 'ri', w: ['irb', 'gem', 'rake'], y: 'ri reads the documentation.' },
        { build: 'p "kodo".respond_to?(:upcase)', p: 'Check whether the string "kodo" has an upcase method' }
      ] },
      { t: 'Where methods live', s: [
        { k: 'owner', x: ['method(:name) gives a Method object. owner says which class or module defines it, which tells you where to look it up.'], c: 'p [1].method(:map).owner\np [1].method(:each_slice).owner\np 5.method(:between?).owner', o: 'Array\nEnumerable\nComparable' },
        { out: 'p method(:puts).owner', a: 'Kernel', w: ['Object', 'IO', 'main'], y: 'puts comes from the Kernel module.' },
        { out: 'p "a".method(:upcase).owner', a: 'String', w: ['Kernel', 'Object', 'Comparable'], y: 'String defines upcase itself.' },
        { k: 'source_location', x: ['source_location gives the file and line where a method is written in Ruby. For methods built into Ruby in C it gives nil.'], c: 'def greet = "hi"\np method(:greet).source_location   # starts with "app.rb", 1\np "".method(:upcase).source_location   # nil' },
        { q: 'Why can source_location be nil?', a: 'The method is written in C inside Ruby itself', w: ['The method does not exist', 'The file was deleted', 'It is always nil'], y: 'There is no Ruby file to point to.' },
        { k: 'ancestors again', x: ['ancestors lists where Ruby looks for a method, in order. When a gem adds behaviour through a module, it shows up here.'], c: 'p Integer.ancestors.include?(Comparable)', o: 'true' },
        { tf: 'owner can tell you that a method on your object really comes from a module it includes.', a: true, y: 'For example Enumerable or Comparable.' },
        { out: 'module Loud\n  def shout = "HEY"\nend\nclass Pet\n  include Loud\nend\np Pet.new.method(:shout).owner', a: 'Loud', w: ['Pet', 'Object', 'Kernel'], y: 'shout is defined in the Loud module.' },
        { match: [['owner', 'which class or module defines it'], ['source_location', 'file and line'], ['nil location', 'written in C'], ['ancestors', 'the lookup order']] },
        { fill: 'p order.method(:total).___', p: 'Find the file and line that define total', a: 'source_location', w: ['owner', 'location', 'file'], y: 'source_location gives the file and line.' },
        { build: 'p [1].method(:map).owner', p: 'Print which class defines map for an array' }
      ] },
      { t: 'Finding your way round a gem', s: [
        { k: 'Open it up', x: ['Gems are just Ruby files. bundle open name opens a gem from your Gemfile in your editor; gem contents name lists its files. Reading them is often quicker than searching the web.'], c: '$ bundle open faraday\n$ gem contents faraday | head' },
        { k: 'Where to start', x: ['Start with the README and the lib folder: lib/name.rb usually loads everything else. Then read the tests, which show how each part is meant to be used.'], c: 'faraday/\n  README.md\n  lib/faraday.rb        <- start here\n  lib/faraday/...\n  spec/                 <- usage examples' },
        { q: 'Why read a gem\'s tests early?', a: 'They show how each part is meant to be used', w: ['Tests are shorter than the README', 'The tests contain the real code', 'They make the gem faster'], y: 'Tests are working examples.' },
        { q: 'Which file usually loads the rest of a gem called pets?', a: 'lib/pets.rb', w: ['Gemfile', 'Rakefile', 'spec/pets_spec.rb'], y: 'The main file has the gem\'s name.' },
        { k: 'Follow one path', x: ['Do not try to read the whole gem. Pick one method you call, find it with grep or your editor, and follow the calls it makes. Use p or a debugger if you need to see values.'], c: '$ grep -rn "def get" lib/' },
        { tf: 'To understand a gem, you must read every file before using it.', a: false, y: 'Follow the one path you care about.' },
        { q: 'You need to know what a gem method does with nil. What is a good first step?', a: 'Find the method in the gem\'s source and read it', w: ['Guess', 'Rewrite the gem', 'Delete the Gemfile.lock'], y: 'The code is the final answer.' },
        { tf: 'Editing a gem\'s files inside your installed gems is a good way to fix a bug for good.', a: false, y: 'Changes vanish on reinstall. Fork it, or send a fix upstream.' },
        { match: [['bundle open', 'open a gem in your editor'], ['lib/name.rb', 'the gem\'s main file'], ['spec or test', 'examples of use'], ['grep -rn', 'find text in files']] },
        { fill: '$ bundle ___ rack', p: 'Open the rack gem\'s source in your editor', a: 'open', w: ['show', 'read', 'edit'], y: 'bundle open uses your EDITOR setting.' },
        { build: 'p Faraday.method(:new).source_location', p: 'Print where Faraday.new is defined' }
      ] },
      { t: 'Contributing', s: [
        { k: 'Open source', x: ['Most Ruby gems are open source, usually on GitHub. Anyone can report a problem in an issue, or suggest a change in a pull request.'] },
        { k: 'A good bug report', x: ['Give the Ruby and gem versions, the smallest code that shows the problem, what you expected, and what happened instead. A short script others can run is gold.'], c: '# Ruby 3.4, pets_gem 2.1.0\nrequire "pets_gem"\np PetsGem.age("3")   # expected 3, got nil' },
        { q: 'What makes a bug report most useful?', a: 'The smallest code that shows the problem, with versions', w: ['A long description of your whole app', 'A screenshot of the error only', 'Asking if anyone else has a bug'], y: 'Maintainers can run it and see.' },
        { k: 'A good pull request', x: ['Read the contributing guide first. Keep the change small and on one topic, follow the project\'s style, add a test that fails without the fix, and run the existing tests.'] },
        { tf: 'A pull request should include a test that would fail without the fix.', a: true, y: 'It proves the fix and stops the bug coming back.' },
        { q: 'Why keep a pull request small and on one topic?', a: 'It is easier to review and more likely to be accepted', w: ['GitHub limits pull requests to 10 lines', 'Big changes cannot be merged', 'Small changes need no tests'], y: 'Reviewers have limited time.' },
        { q: 'Before starting a big change to a gem, what is wise?', a: 'Open an issue to check the maintainers want it', w: ['Rewrite it quietly and send it', 'Fork it and never tell anyone', 'Change the licence'], y: 'It saves wasted work on both sides.' },
        { match: [['issue', 'report a problem or idea'], ['pull request', 'suggest a change'], ['CONTRIBUTING file', 'the project\'s rules for changes'], ['minimal example', 'smallest code that shows the bug']] },
        { tf: 'Being polite and patient with maintainers matters, since most work for free.', a: true, y: 'Open source runs on goodwill.' },
        { fill: 'p PetsGem::___\n# show which version of the gem is loaded', a: 'VERSION', w: ['version', 'RELEASE', 'Ver'], y: 'Most gems define a VERSION constant.' },
        { build: 'p PetsGem::VERSION, RUBY_VERSION', p: 'Print the gem version and the Ruby version, for a bug report' }
      ] }
    ] },
    { t: 'Design patterns in Ruby', d: 'Classic patterns, written the light Ruby way with blocks, lambdas and modules.', lessons: [
      { t: 'Strategy', s: [
        { k: 'Swap the how', x: ['The strategy pattern keeps several ways of doing one job behind the same shape, so the caller can pick one. In Ruby, a hash of lambdas is often all you need.'], c: 'SHIPPING = {\n  standard: ->(kg) { 300 },\n  express: ->(kg) { 500 + kg * 10 }\n}\nputs SHIPPING[:express].call(2)', o: '520' },
        { out: 'PRICE = {\n  child: ->(base) { base / 2 },\n  adult: ->(base) { base }\n}\nputs PRICE[:child].call(800)', a: '400', w: ['800', '1200', '0'], y: 'The child rule halves the base.' },
        { out: 'ROUND = { up: :ceil, down: :floor }\nputs 2.5.public_send(ROUND[:down])', a: '2', w: ['3', '2.5', 'floor'], y: 'The hash picks floor, which gives 2.' },
        { k: 'Strategy objects', x: ['When each way needs several methods or its own data, use small classes with the same method name. Duck typing means they need no shared parent.'], c: 'class Standard\n  def cost(kg) = 300\nend\nclass Express\n  def cost(kg) = 500 + kg * 10\nend\norder_cost = ->(kg, ship) { ship.cost(kg) }\nputs order_cost.call(1, Express.new)', o: '510' },
        { q: 'In the card, what do Standard and Express need in common?', a: 'A cost method that takes the weight', w: ['A shared parent class', 'The same constant', 'Nothing at all'], y: 'Duck typing: same method, any class.' },
        { k: 'Blocks are strategies too', x: ['sort_by, max_by and group_by take a strategy as a block. Passing behaviour in a block is the strategy pattern built into the language.'], c: 'pets.sort_by(&:age)\npets.sort_by { |p| [-p.age, p.name] }' },
        { tf: 'A hash of lambdas can replace a long case statement that picks a calculation.', a: true, y: 'Adding a new way means adding one entry.' },
        { bug: ['RATES = { low: ->(x) { x * 1 }, high: ->(x) { x * 2 } }', 'puts RATES[:hihg].call(10)'], a: 1, y: 'The key is misspelt, so RATES[:hihg] is nil and call fails. RATES.fetch(:high) would raise a clearer KeyError.' },
        { match: [['strategy', 'interchangeable ways to do one job'], ['hash of lambdas', 'a light strategy table'], ['duck typing', 'same method, any class']] },
        { fill: 'puts SHIPPING.___(:express).call(2)', p: 'Raise a clear error if the key is missing', a: 'fetch', w: ['dig', 'get', 'find'], y: 'fetch raises KeyError for a missing key.' },
        { build: 'cost = SHIPPING.fetch(:express).call(2)', p: 'Look up the express rule safely and call it with 2' }
      ] },
      { t: 'Observer', s: [
        { k: 'Tell whoever is listening', x: ['The observer pattern lets an object announce events without knowing who cares. Listeners register blocks; the object calls them all when something happens.'], c: 'class Button\n  def initialize\n    @handlers = []\n  end\n\n  def on_click(&block) = @handlers << block\n  def click = @handlers.each(&:call)\nend' },
        { out: 'class Button\n  def initialize; @handlers = []; end\n  def on_click(&block) = @handlers << block\n  def click = @handlers.each(&:call)\nend\nb = Button.new\nb.on_click { puts "saved" }\nb.on_click { puts "logged" }\nb.click', a: 'saved\nlogged', w: ['logged\nsaved', 'saved', 'Nothing'], y: 'Handlers run in the order they were added.' },
        { q: 'Why does the Button not need to know about saving or logging?', a: 'It just calls whatever blocks were registered', w: ['It reads a config file', 'Ruby guesses the handlers', 'It calls every method in the program'], y: 'That keeps the two sides separate.' },
        { k: 'Passing details', x: ['Handlers usually get details of the event as arguments. call passes them on to each block.'], c: 'class Shop\n  def initialize; @on_sale = []; end\n  def on_sale(&b) = @on_sale << b\n  def sell(item) = @on_sale.each { |h| h.call(item) }\nend' },
        { out: 'handlers = []\nhandlers << ->(n) { puts "email #{n}" }\nhandlers << ->(n) { puts "log #{n}" }\nhandlers.each { |h| h.call("Ada") }', a: 'email Ada\nlog Ada', w: ['log Ada\nemail Ada', 'email Ada', 'Ada\nAda'], y: 'Each handler gets "Ada" in turn.' },
        { k: 'Callbacks in Rails', x: ['Rails uses the same idea: after_save and similar hooks run code around events. Handy, but a chain of hidden callbacks can make code hard to follow, so keep them few and simple.'], c: 'class Order < ApplicationRecord\n  after_create :send_receipt\nend' },
        { tf: 'Too many hidden callbacks can make it hard to see what saving an object really does.', a: true, y: 'Effects happen far from the line that caused them.' },
        { match: [['observer', 'announce events to listeners'], ['handler', 'a block run on an event'], ['after_create', 'a Rails callback']] },
        { fill: '@handlers.each { |h| h.___(event) }', a: 'call', w: ['yield', 'run', 'send'], y: 'call runs a stored block or lambda.' },
        { q: 'In the Shop card, what does each handler receive?', a: 'The item that was sold', w: ['The Shop object', 'Nothing', 'The list of handlers'], y: 'sell passes item to each call.' },
        { build: 'b.on_click { puts "saved" }', p: 'Register a click handler on b that prints saved' }
      ] },
      { t: 'Delegation', s: [
        { k: 'Pass it on', x: ['Delegation means an object hands some method calls on to another object it holds. It is a light way to reuse behaviour without inheritance.'], c: 'class Basket\n  def initialize(items)\n    @items = items\n  end\n\n  def size = @items.size\n  def first = @items.first\nend' },
        { k: 'Forwardable', x: ['require "forwardable", extend Forwardable, then def_delegators writes those pass-on methods for you.'], c: 'require "forwardable"\nclass Basket\n  extend Forwardable\n  def_delegators :@items, :size, :first, :each\n  def initialize(items)\n    @items = items\n  end\nend' },
        { out: 'require "forwardable"\nclass Basket\n  extend Forwardable\n  def_delegators :@items, :size, :first\n  def initialize(items); @items = items; end\nend\nb = Basket.new(["tea", "cake"])\nputs b.size\nputs b.first', a: '2\ntea', w: ['2\ncake', 'tea\n2', 'An error'], y: 'size and first are passed to the array.' },
        { q: 'Why delegate rather than make Basket a subclass of Array?', a: 'Basket shows only the methods it chooses, not all of Array\'s', w: ['Subclassing Array is not allowed', 'Delegation is always faster', 'Arrays cannot hold strings'], y: 'A small, clear surface is easier to keep correct.' },
        { k: 'SimpleDelegator', x: ['require "delegate" gives SimpleDelegator, which passes every method on to the wrapped object. Override only what you want to change, and call super for the original.'], c: 'require "delegate"\nclass LoudPet < SimpleDelegator\n  def name = super.upcase\nend\npet = Struct.new(:name, :age).new("rex", 3)\nloud = LoudPet.new(pet)\nputs loud.name\nputs loud.age', o: 'REX\n3' },
        { q: 'In the card, where does loud.age come from?', a: 'It is passed on to the wrapped pet', w: ['LoudPet defines it', 'It is always 3', 'Struct adds it to LoudPet'], y: 'SimpleDelegator forwards anything it does not define.' },
        { tf: 'A decorator built with SimpleDelegator changes the wrapped object itself.', a: false, y: 'The original is unchanged; the wrapper adds behaviour on top.' },
        { match: [['delegation', 'hand calls to a held object'], ['def_delegators', 'write pass-on methods'], ['SimpleDelegator', 'forward everything by default'], ['decorator', 'a wrapper that adds behaviour']] },
        { fill: 'def_delegators :@items, :size, :___', p: 'Also pass each on to the items', a: 'each', w: ['@each', '"each"', 'each!'], y: 'Method names are given as symbols.' },
        { bug: ['require "forwardable"', 'class Team', '  def_delegators :@people, :size', '  def initialize(p); @people = p; end', 'end'], a: 2, y: 'def_delegators only exists after extend Forwardable inside the class.' },
        { build: 'def_delegators :@items, :size, :first', p: 'Pass size and first on to @items' }
      ] },
      { t: 'Factories and null objects', s: [
        { k: 'Factory methods', x: ['A factory method picks and builds the right class, so callers do not need to know which. A class method named for or build is the usual Ruby style.'], c: 'class Shape\n  def self.for(kind)\n    case kind\n    when :square then Square.new\n    when :circle then Circle.new\n    else raise ArgumentError, "unknown shape #{kind}"\n    end\n  end\nend' },
        { out: 'class Cat; def sound = "meow"; end\nclass Dog; def sound = "woof"; end\nPETS = { cat: Cat, dog: Dog }\ndef pet_for(kind) = PETS.fetch(kind).new\nputs pet_for(:dog).sound', a: 'woof', w: ['meow', 'Dog', 'An error'], y: 'The hash picks the Dog class, which is then built.' },
        { q: 'What does a factory method save the caller from?', a: 'Knowing which class to build', w: ['Writing any code', 'Handling errors', 'Using classes at all'], y: 'The choice lives in one place.' },
        { k: 'Null object', x: ['Instead of returning nil and checking for it everywhere, return an object with the same methods and harmless answers. This is the null object pattern.'], c: 'class Guest\n  def name = "Guest"\n  def admin? = false\nend\n\ndef current_user = logged_in_user || Guest.new' },
        { out: 'class Guest\n  def name = "Guest"\nend\nuser = nil\nshown = user || Guest.new\nputs shown.name', a: 'Guest', w: ['nil', 'An error', 'Guest.new'], y: 'user is nil, so a Guest is used.' },
        { q: 'What does a null object remove from the rest of the code?', a: 'Repeated nil checks', w: ['All classes', 'Error handling for files', 'The need for tests'], y: 'Callers just call name or admin?.' },
        { k: 'Patterns are tools', x: ['Patterns are names for shapes that keep turning up. Use one when it makes code simpler, not to tick a box. In Ruby, blocks, modules and duck typing often make a pattern tiny.'] },
        { tf: 'Every class should use at least one design pattern.', a: false, y: 'Use a pattern only when it simplifies.' },
        { match: [['factory', 'picks and builds the right class'], ['null object', 'stands in for nil'], ['strategy', 'swappable behaviour'], ['observer', 'listeners for events']] },
        { fill: 'def self.___(kind) = KINDS.fetch(kind).new', p: 'Name the factory method in the usual Ruby style', a: 'for', w: ['make!', 'new', 'initialize'], y: 'Shape.for(:circle) reads naturally.' },
        { build: 'user = current_user || Guest.new', p: 'Use a Guest when current_user is nil' }
      ] }
    ] },
    { t: 'Project: expense tracker', d: 'Build a small but real tool: a model, a ledger, saving to JSON, a command line and tests.', lessons: [
      { t: 'The Expense model', s: [
        { k: 'The plan', x: ['We will build a command line expense tracker. Step one is the data: each expense has a title, an amount and a category.', 'Data.define gives a small immutable value class with keyword or positional new.'], c: 'Expense = Data.define(:title, :pence, :category)\nlunch = Expense.new(title: "Lunch", pence: 850, category: "food")\nputs lunch.title', o: 'Lunch' },
        { k: 'Money as pence', x: ['Store money as whole pence in an Integer, never as a Float: 8.50 is 850. Only turn it into pounds and pence when showing it.'], c: 'def money(p) = format("%d.%02d", p / 100, p % 100)\nputs money(850)\nputs money(1205)', o: '8.50\n12.05' },
        { out: 'def money(p) = format("%d.%02d", p / 100, p % 100)\nputs money(7)', a: '0.07', w: ['0.7', '7.00', '0.70'], y: '7 / 100 is 0, and %02d pads 7 to 07.' },
        { out: 'Expense = Data.define(:title, :pence, :category)\ne = Expense.new("Bus", 300, "travel")\nputs e.pence + 50', a: '350', w: ['300', '3.5', 'An error'], y: 'Positional new works too, in member order.' },
        { q: 'Why store 8.50 as 850?', a: 'Integers are exact, floats are not', w: ['It uses less memory', 'Data.define needs integers', 'JSON cannot hold decimals'], y: 'Pennies never get lost to rounding.' },
        { k: 'Changing a value', x: ['Data objects cannot be changed. with makes a copy with some fields changed, leaving the original alone.'], c: 'dearer = lunch.with(pence: 900)\nputs lunch.pence\nputs dearer.pence', o: '850\n900' },
        { out: 'Expense = Data.define(:title, :pence, :category)\na = Expense.new("Tea", 250, "food")\nb = a.with(title: "Coffee")\nputs a.title\nputs b.title', a: 'Tea\nCoffee', w: ['Coffee\nCoffee', 'Tea\nTea', 'An error'], y: 'with makes a new object; a is unchanged.' },
        { tf: 'Two Expense objects with the same fields are ==.', a: true, y: 'Data objects compare by value.' },
        { match: [['Data.define', 'a small immutable value class'], ['pence', 'money as a whole number'], ['with', 'a copy with changes']] },
        { fill: 'Expense = ___(:title, :pence, :category)', a: 'Data.define', w: ['Struct.new', 'Class.new', 'Hash.new'], y: 'Data.define makes an immutable value class.' },
        { build: 'dearer = lunch.with(pence: 900)', p: 'Make a copy of lunch costing 900 pence' }
      ] },
      { t: 'The Ledger', s: [
        { k: 'A collection class', x: ['A Ledger holds the expenses. Including Enumerable and writing each gives it map, select, sum, group_by and more for free.'], c: 'class Ledger\n  include Enumerable\n  def initialize(items = [])\n    @items = items\n  end\n  def add(expense) = @items << expense\n  def each(&block) = @items.each(&block)\nend' },
        { out: 'Expense = Data.define(:title, :pence, :category)\nclass Ledger\n  include Enumerable\n  def initialize(items); @items = items; end\n  def each(&b) = @items.each(&b)\nend\nl = Ledger.new([Expense.new("Tea", 250, "food"), Expense.new("Bus", 300, "travel")])\nputs l.sum(&:pence)\nputs l.map(&:title).join(", ")', a: '550\nTea, Bus', w: ['550\nBus, Tea', '250300\nTea, Bus', 'An error'], y: 'Enumerable builds sum and map on top of each.' },
        { q: 'Which single method must Ledger define to get map, select and sum?', a: 'each', w: ['map', 'to_a', 'size'], y: 'Enumerable builds everything on each.' },
        { k: 'Totals by category', x: ['group_by sorts the expenses into lists by category. Then sum each list.'], c: 'def by_category\n  group_by(&:category).map { |cat, list| [cat, list.sum(&:pence)] }\nend' },
        { out: 'items = [["food", 250], ["travel", 300], ["food", 600]]\ngroups = items.group_by(&:first)\ngroups.each { |cat, list| puts "#{cat}: #{list.sum(&:last)}" }', a: 'food: 850\ntravel: 300', w: ['food: 250\ntravel: 300', 'travel: 300\nfood: 850', 'food: 850'], y: 'group_by keeps the order keys first appear: food, then travel.' },
        { k: 'Small, tested methods', x: ['Give the ledger small methods with clear names: total, by_category, biggest. Each is easy to test on its own.'], c: 'def total = sum(&:pence)\ndef biggest = max_by(&:pence)' },
        { out: 'prices = [250, 900, 300]\nputs prices.max_by { |p| p }\nputs prices.sum', a: '900\n1450', w: ['300\n1450', '900\n1150', '250\n1450'], y: '250 plus 900 plus 300 is 1450.' },
        { tf: 'Ledger needs its own select method to filter expenses.', a: false, y: 'Enumerable gives it select once each exists.' },
        { bug: ['class Ledger', '  include Enumerable', '  def initialize; @items = []; end', '  def each(&block) = @items.each', 'end'], a: 3, y: 'each must pass the block on: @items.each(&block). Without it nothing is yielded to map or sum.' },
        { match: [['include Enumerable', 'map, select, sum and more'], ['each', 'the one method Enumerable needs'], ['group_by', 'lists by category'], ['max_by', 'the biggest by a rule']] },
        { fill: 'def total = ___(&:pence)', a: 'sum', w: ['add', 'count', 'reduce!'], y: 'sum adds the pence of every expense.' },
        { build: 'def each(&block) = @items.each(&block)', p: 'Write an each that passes the block to @items' }
      ] },
      { t: 'Saving to JSON', s: [
        { k: 'To JSON', x: ['to_h turns a Data object into a hash. Map every expense to a hash and generate JSON from the list.'], c: 'require "json"\nExpense = Data.define(:title, :pence, :category)\nlunch = Expense.new("Lunch", 850, "food")\nputs JSON.generate([lunch.to_h])', o: '[{"title":"Lunch","pence":850,"category":"food"}]' },
        { out: 'require "json"\nExpense = Data.define(:title, :pence, :category)\ne = Expense.new("Bus", 300, "travel")\nputs JSON.generate(e.to_h)', a: '{"title":"Bus","pence":300,"category":"travel"}', w: ['{title: "Bus", pence: 300, category: "travel"}', '["Bus",300,"travel"]', '{"title":"Bus","pence":"300","category":"travel"}'], y: 'to_h keeps the member order, and numbers stay numbers.' },
        { k: 'And back', x: ['Parse with symbolize_names: true, then double splat each hash into new. Keyword arguments match the member names.'], c: 'rows = JSON.parse(text, symbolize_names: true)\nexpenses = rows.map { |h| Expense.new(**h) }' },
        { out: 'require "json"\nExpense = Data.define(:title, :pence, :category)\na = Expense.new("Tea", 250, "food")\ntext = JSON.generate(a.to_h)\nb = Expense.new(**JSON.parse(text, symbolize_names: true))\nputs a == b', a: 'true', w: ['false', 'nil', 'An error'], y: 'The round trip gives an equal value object.' },
        { q: 'Why is symbolize_names: true needed before Expense.new(**h)?', a: 'Keyword arguments need symbol keys', w: ['JSON cannot hold strings', 'It makes parsing faster', 'Data.define needs frozen hashes'], y: 'String keys cannot be splatted as keywords.' },
        { k: 'Saving safely', x: ['Write to a new file, then rename it over the old one. If the program crashes half way, the old file is still whole. Treat a missing file as an empty ledger.'], c: 'def save(path, ledger)\n  File.write("#{path}.tmp", JSON.pretty_generate(ledger.map(&:to_h)))\n  File.rename("#{path}.tmp", path)\nend\n\ndef load(path)\n  return Ledger.new unless File.exist?(path)\n  # parse as above\nend' },
        { q: 'Why write to a .tmp file first?', a: 'A crash half way leaves the old file whole', w: ['JSON needs a .tmp file', 'It makes the file smaller', 'rename is required by Ruby'], y: 'The swap happens in one step.' },
        { tf: 'If expenses.json does not exist yet, load should start with an empty ledger.', a: true, y: 'The first run has no file.' },
        { match: [['to_h', 'value object into a hash'], ['**h', 'hash into keyword arguments'], ['File.rename', 'swap the new file in'], ['File.exist?', 'check before reading']] },
        { fill: 'expenses = rows.map { |h| Expense.new(___h) }', a: '**', w: ['*', '&', '@'], y: 'The double splat turns the hash into keywords.' },
        { build: 'back = Expense.new(**h)', p: 'Build an Expense called back from the keys and values in h' }
      ] },
      { t: 'Command line and tests', s: [
        { k: 'Commands', x: ['The tool takes a command word first: add or report. shift takes it off the front of ARGV, leaving its arguments.'], c: 'command = ARGV.shift\ncase command\nwhen "add" then add_expense(ARGV)\nwhen "report" then print_report\nelse abort("Usage: spend add TITLE PENCE CATEGORY | report")\nend' },
        { out: 'args = ["add", "Tea", "250", "food"]\ncommand = args.shift\nputs command\np args', a: 'add\n["Tea", "250", "food"]', w: ['Tea\n["add", "250", "food"]', 'add\n["add", "Tea", "250", "food"]', 'food\n["add", "Tea", "250"]'], y: 'shift removes and gives back the first item.' },
        { k: 'Check the input', x: ['Arguments arrive as strings. Check the amount with Integer and give a clear error rather than storing nonsense.'], c: 'def add_expense(args)\n  title, pence, category = args\n  amount = Integer(pence, exception: false)\n  abort("PENCE must be a whole number") unless amount\n  # build, add, save\nend' },
        { out: 'title, pence, category = ["Tea", "2x", "food"]\namount = Integer(pence, exception: false)\nputs amount || "bad amount"', a: 'bad amount', w: ['2', 'Tea', 'An error'], y: '"2x" is not a whole number, so amount is nil and || picks the message.' },
        { k: 'Tests', x: ['Test the ledger directly with Minitest, not through the command line. Fast, focused tests on the core logic catch most bugs.'], c: 'require "minitest/autorun"\nrequire_relative "../lib/ledger"\n\nclass LedgerTest < Minitest::Test\n  def test_total\n    l = Ledger.new([Expense.new("Tea", 250, "food"), Expense.new("Bus", 300, "travel")])\n    assert_equal 550, l.total\n  end\nend' },
        { q: 'Why test Ledger directly rather than running the whole command line?', a: 'It is faster and points straight at the broken logic', w: ['Minitest cannot run scripts', 'The command line has no bugs', 'Ledger is private'], y: 'Small tests give precise failures.' },
        { tf: 'assert_equal takes the expected value first, then the actual one.', a: true, y: 'assert_equal 550, l.total.' },
        { match: [['ARGV.shift', 'take the command word'], ['Integer(x, exception: false)', 'check the amount'], ['abort', 'stop with a message'], ['assert_equal', 'compare expected and actual']] },
        { q: 'What should the tool do for an unknown command?', a: 'Print usage to stderr and exit with a failure code', w: ['Do nothing and exit 0', 'Crash with a backtrace', 'Treat it as add'], y: 'abort does both.' },
        { fill: 'command = ARGV.___', p: 'Take the command word off the front of ARGV', a: 'shift', w: ['pop', 'first!', 'take'], y: 'shift removes the first item.' },
        { build: 'assert_equal 550, l.total', p: 'Assert that the ledger l totals 550' }
      ] }
    ] },
    { t: 'Project: text adventure', d: 'Rooms, a command parser with pattern matching, game state, saving, and where to go next.', lessons: [
      { t: 'Rooms as data', s: [
        { k: 'A world in a hash', x: ['Our game is a set of rooms. Each has a description and exits leading to other rooms. Keeping the world as data means new rooms need no new code.'], c: 'ROOMS = {\n  hall: { desc: "A dusty hall.", exits: { north: :library } },\n  library: { desc: "Shelves of old books.", exits: { south: :hall, east: :garden } },\n  garden: { desc: "A quiet garden.", exits: { west: :library } }\n}.freeze' },
        { out: 'ROOMS = { hall: { desc: "A dusty hall.", exits: { north: :library } } }\nputs ROOMS[:hall][:desc]', a: 'A dusty hall.', w: ['hall', 'nil', 'An error'], y: 'Two lookups reach the description.' },
        { out: 'ROOMS = { hall: { exits: { north: :library, east: :yard } } }\np ROOMS.dig(:hall, :exits, :north)', a: ':library', w: ['library', '"library"', 'nil'], y: 'p shows a symbol with its colon.' },
        { out: 'EXITS = { north: :library, east: :yard }\nputs "Exits: #{EXITS.keys.join(", ")}"', a: 'Exits: north, east', w: ['Exits: library, yard', 'Exits: [:north, :east]', 'Exits: north east'], y: 'keys gives the directions; join makes them text.' },
        { k: 'Moving', x: ['To move, look up the exit in the current room. If there is none, stay put.'], c: 'EXITS = { hall: { north: :library }, library: { south: :hall } }\ndef move(room, dir) = EXITS[room][dir] || room\np move(:hall, :north)\np move(:hall, :east)', o: ':library\n:hall' },
        { out: 'EXITS = { hall: { north: :library }, library: { south: :hall } }\ndef move(room, dir) = EXITS[room][dir] || room\nroom = move(:hall, :north)\nroom = move(room, :south)\np room', a: ':hall', w: [':library', 'nil', ':south'], y: 'North to the library, then south back to the hall.' },
        { q: 'Why keep the rooms as data rather than a method per room?', a: 'New rooms can be added without new code', w: ['Hashes are faster than methods', 'Methods cannot return text', 'Symbols must live in hashes'], y: 'The game logic stays the same size.' },
        { tf: 'In the card, ROOMS is frozen, so the game cannot add a room by mistake.', a: true, y: 'Changing a frozen hash raises FrozenError.' },
        { match: [['ROOMS', 'the world as data'], ['exits', 'where each direction leads'], ['dig', 'reach into nested hashes']] },
        { fill: 'next_room = ROOMS.___(room, :exits, dir)', a: 'dig', w: ['fetch', 'find', 'path'], y: 'dig follows the keys, giving nil if any is missing.' },
        { build: 'room = EXITS[room][dir] || room', p: 'Move room by dir through EXITS, staying put if there is no exit' }
      ] },
      { t: 'Parsing commands', s: [
        { k: 'Words into commands', x: ['The player types text such as go north. Clean it with strip and downcase, split it into words, and match the words with case and in.'], c: 'def parse(line)\n  case line.strip.downcase.split\n  in ["go", dir] then [:go, dir.to_sym]\n  in ["look"] then [:look]\n  in ["take", *words] then [:take, words.join(" ")]\n  in [] then [:nothing]\n  else [:unknown]\n  end\nend' },
        { out: 'def parse(line)\n  case line.strip.downcase.split\n  in ["go", dir] then [:go, dir.to_sym]\n  else [:unknown]\n  end\nend\np parse("  Go North ")', a: '[:go, :north]', w: ['[:go, "north"]', '[:unknown]', '["go", "north"]'], y: 'Cleaned to ["go", "north"], then dir becomes a symbol.' },
        { out: 'def parse(line)\n  case line.split\n  in ["take", *words] then [:take, words.join(" ")]\n  else [:unknown]\n  end\nend\np parse("take old map")', a: '[:take, "old map"]', w: ['[:take, "old"]', '[:take, ["old", "map"]]', '[:unknown]'], y: '*words collects the rest, then join makes one string.' },
        { out: 'def parse(line)\n  case line.split\n  in ["go", dir] then [:go, dir.to_sym]\n  else [:unknown]\n  end\nend\np parse("go")', a: '[:unknown]', w: ['[:go, nil]', '[:go]', 'An error'], y: '["go"] has one word, so ["go", dir] does not match.' },
        { k: 'Short forms', x: ['Players like shortcuts. Add patterns with | to accept several words for one command.'], c: 'in ["n" | "north"] then [:go, :north]\nin ["l" | "look"] then [:look]\nin ["q" | "quit"] then [:quit]' },
        { out: 'def parse(line)\n  case line.split\n  in ["l" | "look"] then :look\n  else :unknown\n  end\nend\np parse("l")', a: ':look', w: [':unknown', '"l"', 'nil'], y: '| accepts either word.' },
        { q: 'Why return [:go, :north] rather than printing straight away?', a: 'Parsing stays separate from acting, so each is easy to test', w: ['puts is not allowed in case', 'Arrays print faster', 'Symbols cannot be printed'], y: 'A parser that returns data can be tested with no game running.' },
        { tf: 'An empty line splits into [], which the in [] pattern matches.', a: true, y: 'split on blank text gives an empty array.' },
        { match: [['split', 'text into words'], ['["go", dir]', 'go and exactly one more word'], ['*words', 'all the remaining words'], ['"n" | "north"', 'either word']] },
        { fill: 'in ["take", ___words] then [:take, words.join(" ")]', a: '*', w: ['**', '&', '...'], y: 'A splat collects the rest of the array.' },
        { build: 'case line.strip.downcase.split', p: 'Start a case on the cleaned, lower case words of line' }
      ] },
      { t: 'The Game object', s: [
        { k: 'State in one place', x: ['A Game object holds the current room and the inventory, and has one method per command. The loop just reads, parses and calls.'], c: 'class Game\n  attr_reader :room, :inventory\n\n  def initialize(rooms, room: :hall)\n    @rooms = rooms\n    @room = room\n    @inventory = []\n  end\nend' },
        { k: 'One method per command', x: ['Each command method changes the state and gives back the text to show. Returning text, rather than printing, keeps the methods easy to test.'], c: 'def go(dir)\n  nxt = @rooms.dig(@room, :exits, dir)\n  return "You can\'t go that way." unless nxt\n  @room = nxt\n  @rooms[@room][:desc]\nend' },
        { out: 'class Bag\n  attr_reader :items\n  def initialize; @items = []; end\n  def take(thing) = (@items << thing; "Taken: #{thing}")\nend\nbag = Bag.new\nputs bag.take("lamp")\nputs bag.items.size', a: 'Taken: lamp\n1', w: ['lamp\n1', 'Taken: lamp\n0', '["lamp"]\n1'], y: 'take adds the item and gives back the message.' },
        { q: 'Why do the command methods return text instead of calling puts?', a: 'Tests can check the text without capturing output', w: ['puts does not work in classes', 'Returning is faster', 'Strings cannot be printed in methods'], y: 'The loop does the printing.' },
        { k: 'The loop', x: ['The main loop prints a prompt, reads a line, parses it and dispatches. gets gives nil at the end of input, which ends the game too.'], c: 'loop do\n  print "> "\n  line = gets or break\n  case parse(line)\n  in [:go, dir] then puts game.go(dir)\n  in [:quit] then break\n  in _ then puts "Pardon?"\n  end\nend' },
        { q: 'In the loop card, what does gets or break do at the end of input?', a: 'gets gives nil, so the loop breaks', w: ['It waits for ever', 'It raises an error', 'It restarts the game'], y: 'or runs break when the left side is nil.' },
        { tf: 'in _ matches anything, so it catches every command not handled above.', a: true, y: '_ is a pattern that matches any value.' },
        { out: 'cmd = [:dance]\nmsg = case cmd\n      in [:go, dir] then "going #{dir}"\n      in _ then "Pardon?"\n      end\nputs msg', a: 'Pardon?', w: ['going dance', 'nil', 'An error'], y: '[:dance] does not match [:go, dir], so _ catches it.' },
        { bug: ['def go(dir)', '  nxt = @rooms.dig(@room, :exits, dir)', '  @room = nxt', '  @rooms[@room][:desc]', 'end'], a: 2, y: 'With no exit, nxt is nil, and @room becomes nil, so the next line fails. Return early unless nxt.' },
        { match: [['Game', 'holds room and inventory'], ['command method', 'changes state, returns text'], ['the loop', 'read, parse, dispatch, print'], ['in _', 'anything else']] },
        { build: 'return "You can\'t go that way." unless nxt', p: 'Return a refusal message when there is no next room' }
      ] },
      { t: 'Saving and what next', s: [
        { k: 'Saving the game', x: ['Save the room and inventory as JSON. Symbols become strings in JSON, so turn the room back into a symbol when loading.'], c: 'require "json"\nputs JSON.generate({ room: :library, items: ["lamp"] })', o: '{"room":"library","items":["lamp"]}' },
        { out: 'require "json"\ntext = JSON.generate({ room: :garden })\ndata = JSON.parse(text)\np data["room"].to_sym', a: ':garden', w: ['"garden"', 'garden', 'nil'], y: 'The symbol was saved as a string, and to_sym turns it back.' },
        { q: 'Why call to_sym when loading the room?', a: 'JSON stores symbols as strings, and the rooms hash uses symbol keys', w: ['to_sym checks the file', 'JSON cannot store text', 'Symbols are faster to print'], y: 'Otherwise "garden" would not find :garden.' },
        { k: 'Where to go next', x: ['You now know Ruby from first puts to real projects. Next, pick a direction: web apps, tools, or going deeper into the language.'] },
        { k: 'Paths', x: ['Rails is the full web framework behind many big sites. Sinatra and Roda are small and good for learning HTTP. Hanami is a newer full framework. Read the Ruby docs, a good gem\'s source, and keep writing tests.'] },
        { match: [['Rails', 'a full web framework'], ['Sinatra', 'a small web library'], ['Hanami', 'a newer full framework'], ['RSpec or Minitest', 'testing your code']] },
        { q: 'You want to build a database-backed web app quickly. Which is the usual Ruby choice?', a: 'Rails', w: ['Sinatra alone', 'Thor', 'Rake'], y: 'Rails comes with models, views, routing and more.' },
        { tf: 'Reading the source of well-known gems is a good way to improve.', a: true, y: 'You see how experienced Rubyists solve real problems.' },
        { q: 'What is the best way to keep improving after a course?', a: 'Build real projects and read other people\'s code', w: ['Re-read the same notes', 'Memorise every method', 'Avoid tests until later'], y: 'Practice on real problems is what sticks.' },
        { fill: 'room = data["room"].___', p: 'Turn the saved room back into a symbol', a: 'to_sym', w: ['to_s', 'intern!', 'sym'], y: 'to_sym turns a string into a symbol.' },
        { build: 'File.write("save.json", JSON.generate(state))', p: 'Write state to save.json as JSON' }
      ] }
    ] }
  ]
});

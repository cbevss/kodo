'use strict';
K.course({
  id: 'htmlcss', name: 'HTML & CSS', badge: '</>', color: '#e44d26', cm: 'html',
  ask: 'What does this produce?',
  blurb: 'Build and style web pages from the first tag up.',
  units: [
    {
      t: 'Your first tags', d: 'Elements, headings, paragraphs.',
      tip: ['HTML describes the structure of a page with elements. Most elements have an opening tag, some content, and a closing tag.', '> <p>Hello, web!</p>', 'Headings run from <h1> (most important) to <h6>. Paragraphs use <p>.', 'A few elements are empty and have no closing tag, like <br> for a line break and <hr> for a divider.'],
      pairs: [['<h1>', 'the main heading'], ['<p>', 'a paragraph'], ['<br>', 'a line break'], ['</p>', 'a closing tag'], ['<strong>', 'important (bold) text']],
      sn: [
        { s: 'Write a paragraph that says Hello', c: '<p>Hello</p>', o: 'A paragraph reading Hello', w: ['A heading reading Hello', 'A link reading Hello', 'Nothing visible'] },
        { s: 'Write a main heading that says News', c: '<h1>News</h1>', o: 'A large top-level heading: News', w: ['A small caption: News', 'A paragraph: News', 'A button: News'] },
        { c: '<p>Wash <strong>now</strong></p>', o: 'Wash now, with "now" in bold', w: ['Wash now, with "now" in italics', 'Two separate paragraphs', 'Wash now, with "now" underlined'] },
        { c: '<p>One<br>Two</p>', o: 'One and Two on separate lines', w: ['OneTwo on a single line', 'Two paragraphs with a gap', 'One, then a horizontal rule, then Two'] },
        { s: 'Make the word hi emphasised', c: '<em>hi</em>', o: 'hi in italics', w: ['hi in bold', 'hi as a heading', 'hi in a box'] }
      ],
      bl: [
        { c: '<h1>Title<___h1>', a: '/', w: ['\\', '!', '-'] },
        { c: '<___>A paragraph of text.</p>', a: 'p', w: ['para', 'text', 'h1'] },
        { c: '<h___>Smallest heading</h6>', a: '6', w: ['1', '7', '0'] }
      ],
      q: [
        { q: 'What does HTML stand for?', a: 'HyperText Markup Language', w: ['HighText Machine Language', 'Hyperlink Text Mode Language', 'Home Tool Markup Language'] },
        { q: 'Which heading is the most important?', a: '<h1>', w: ['<h6>', '<head>', '<header>'] },
        { q: 'Which element has no closing tag?', a: '<br>', w: ['<p>', '<h1>', '<strong>'] }
      ],
      tf: [['A closing tag starts with </.', true], ['<h6> is larger than <h1> by default.', false], ['HTML is a programming language with loops and variables.', false, 'It is a markup language: it describes structure.']],
      bug: [{ l: ['<h1>Welcome</h1>', '<p>First paragraph.', '<p>Second paragraph.</p>', '<h2>More</h1>'], b: 3, y: 'An <h2> must be closed with </h2>, not </h1>.' }]
    },
    {
      t: 'Links, images and lists', d: 'Attributes give elements extra information.',
      tip: ['Attributes sit inside the opening tag as name="value".', '> <a href="https://example.com">Visit</a>', 'Images need a source and a text alternative for screen readers.', '> <img src="cat.png" alt="A sleepy cat">', 'Lists come in two kinds: <ul> for bullets, <ol> for numbers. Each item is an <li>.'],
      pairs: [['<a>', 'a link'], ['href', 'where a link goes'], ['<img>', 'an image'], ['alt', 'text describing an image'], ['<li>', 'a list item']],
      sn: [
        { s: 'Link the word Home to index.html', c: '<a href="index.html">Home</a>', o: 'A link labelled Home', w: ['An image named Home', 'A button that submits', 'A heading labelled Home'] },
        { s: 'Show the image logo.png with alt text Logo', c: '<img src="logo.png" alt="Logo">', o: 'The image logo.png', w: ['A link to logo.png', 'The text logo.png', 'A download of logo.png'] },
        { c: '<ul>\n  <li>Tea</li>\n  <li>Milk</li>\n</ul>', o: 'A bulleted list with two items', w: ['A numbered list with two items', 'A table with two rows', 'Two headings'] },
        { c: '<ol>\n  <li>Mix</li>\n  <li>Bake</li>\n</ol>', o: 'A numbered list: 1. Mix 2. Bake', w: ['A bulleted list: Mix, Bake', 'One line: Mix Bake', 'Two links'] },
        { c: '<a href="a.html" target="_blank">Go</a>', o: 'A link that opens in a new tab', w: ['A link that downloads a file', 'A link that is disabled', 'A link that opens a popup alert'] }
      ],
      bl: [
        { c: '<a ___="about.html">About</a>', a: 'href', w: ['src', 'link', 'to'] },
        { c: '<img ___="cat.png" alt="Cat">', a: 'src', w: ['href', 'file', 'url'] },
        { c: '<ul>\n  <___>Apples</li>\n</ul>', a: 'li', w: ['item', 'ul', 'p'] }
      ],
      q: [
        { q: 'Why does an image need alt text?', a: 'For screen readers and when the image fails to load', w: ['To make it load faster', 'To set its size', 'To add a border'] },
        { q: 'Which element makes a numbered list?', a: '<ol>', w: ['<ul>', '<nl>', '<list>'] },
        { q: 'Where do attributes go?', a: 'In the opening tag', w: ['In the closing tag', 'Between the tags', 'In a separate file'] }
      ],
      tf: [['<img> needs a closing </img> tag.', false], ['An <li> belongs inside a <ul> or <ol>.', true], ['The href attribute holds a link\'s destination.', true]],
      bug: [{ l: ['<ul>', '  <li>Home</li>', '  <a href="about.html">About<a>', '</ul>'], b: 2, y: 'The link is never closed: the second tag should be </a>.' }]
    },
    {
      t: 'Page structure and forms', d: 'The skeleton of a document, plus inputs.',
      tip: ['Every page shares the same skeleton. <head> holds information about the page; <body> holds what people see.', '> <!DOCTYPE html>\n> <html>\n>   <head><title>My page</title></head>\n>   <body>...</body>\n> </html>', 'Semantic elements such as <header>, <nav>, <main> and <footer> say what a region is for.', 'Forms collect input. A <label> names a field, an <input> receives it, a <button> sends it.'],
      pairs: [['<head>', 'information about the page'], ['<body>', 'the visible content'], ['<title>', 'text shown on the browser tab'], ['<nav>', 'navigation links'], ['<input>', 'a form field']],
      sn: [
        { s: 'Set the tab title to Shop', c: '<title>Shop</title>', o: 'The browser tab reads Shop', w: ['A heading on the page reads Shop', 'A link reads Shop', 'A button reads Shop'] },
        { s: 'Add a text input with the name city', c: '<input type="text" name="city">', o: 'A single-line text box', w: ['A checkbox', 'A dropdown list', 'A multi-line text area'] },
        { c: '<input type="checkbox" checked>', o: 'A ticked checkbox', w: ['An empty checkbox', 'A radio button', 'A text box reading checked'] },
        { c: '<button type="submit">Send</button>', o: 'A button labelled Send', w: ['A link labelled Send', 'A text box containing Send', 'A heading labelled Send'] },
        { c: '<input type="password">', o: 'A text box that hides what you type', w: ['A text box that encrypts the page', 'A locked, read-only box', 'A box that only accepts numbers'] }
      ],
      bl: [
        { c: '<!DOCTYPE ___>', a: 'html', w: ['web', 'page', 'xml'] },
        { c: '<input type="___" name="email">', a: 'email', w: ['mail', 'address', 'at'] },
        { c: '<___ for="name">Your name</label>', a: 'label', w: ['title', 'caption', 'name'] }
      ],
      q: [
        { q: 'Which element contains everything visible on the page?', a: '<body>', w: ['<head>', '<html-view>', '<main-page>'] },
        { q: 'What is <main> for?', a: 'The main content of the page', w: ['The main menu', 'The page title', 'Loading the main script'] },
        { q: 'What connects a <label> to its input?', a: 'The for attribute matching the input id', w: ['Being the same colour', 'The class attribute', 'The href attribute'] }
      ],
      tf: [['<title> content appears inside the page body.', false], ['Semantic elements help screen readers and search engines.', true], ['A <div> has no meaning of its own.', true]],
      bug: [{ l: ['<html>', '  <body>', '    <title>Home</title>', '    <h1>Welcome</h1>', '  </body>', '</html>'], b: 2, y: '<title> belongs inside <head>, not <body>.' }]
    },
    {
      t: 'CSS basics', d: 'Selectors, properties, and colours.',
      tip: ['CSS styles HTML. A rule has a selector and a block of property: value pairs.', '> p {\n>   color: navy;\n>   font-size: 18px;\n> }', 'Select by element name (p), by class (.card) or by id (#menu).', 'Classes are reusable; an id should appear once per page.', '> <p class="card">...</p>'],
      pairs: [['p { }', 'selects every paragraph'], ['.card', 'selects a class'], ['#menu', 'selects an id'], ['color', 'text colour'], ['background-color', 'fill behind the element']],
      sn: [
        { s: 'Make the text colour red', c: 'color: red;' },
        { s: 'Set the font size to 20 pixels', c: 'font-size: 20px;' },
        { c: 'h1 { color: blue; }', o: 'Every h1 has blue text', w: ['Every h1 has a blue background', 'Only the first h1 is blue', 'Elements with class h1 are blue'] },
        { c: '.note { background-color: yellow; }', o: 'Elements with class "note" get a yellow background', w: ['The element with id "note" gets yellow text', 'Every <note> tag turns yellow', 'All paragraphs turn yellow'] },
        { c: '#top { text-align: center; }', o: 'The element with id "top" is centred', w: ['Every element with class "top" is centred', 'The top of the page is hidden', 'All headings are centred'] },
        { c: 'p { font-weight: bold; }', o: 'All paragraph text becomes bold', w: ['All paragraph text becomes italic', 'Paragraphs get a thick border', 'Paragraphs become wider'] }
      ],
      bl: [
        { c: '___card { padding: 10px; }', a: '.', w: ['#', '@', '*'], s: 'Select the class card' },
        { c: 'p { color___ green; }', a: ':', w: ['=', '->', ' '] },
        { c: 'h1 { ___: 32px; }', a: 'font-size', w: ['text-size', 'size', 'font-height'] }
      ],
      q: [
        { q: 'What does CSS stand for?', a: 'Cascading Style Sheets', w: ['Computer Style Syntax', 'Creative Styling System', 'Colour and Shape Sheets'] },
        { q: 'Which selector targets class="btn"?', a: '.btn', w: ['#btn', 'btn', '*btn'] },
        { q: 'Which is a valid colour value?', a: '#ff8800', w: ['#gg8800', 'ff8800px', 'colour(orange)'] }
      ],
      tf: [['Each declaration ends with a semicolon.', true], ['An id selector starts with a dot.', false], ['The same class can be used on many elements.', true]],
      bug: [{ l: ['.title {', '  color: red', '  font-size: 24px;', '}'], b: 1, y: 'The first declaration is missing its semicolon.' }]
    },
    {
      t: 'The box model', d: 'Margin, border, padding, and size.',
      tip: ['Every element is a box. From the inside out: content, padding, border, margin.', '> .card {\n>   padding: 16px;\n>   border: 2px solid gray;\n>   margin: 24px;\n> }', 'Padding is space inside the border. Margin is space outside it.', 'box-sizing: border-box makes width include padding and border, which is far easier to reason about.'],
      pairs: [['padding', 'space inside the border'], ['margin', 'space outside the border'], ['border', 'the line around the box'], ['width', 'how wide the box is'], ['border-radius', 'rounded corners']],
      sn: [
        { s: 'Add 10 pixels of space inside the box', c: 'padding: 10px;' },
        { s: 'Add a 1 pixel solid black border', c: 'border: 1px solid black;' },
        { c: '.box { margin: 0 auto; width: 300px; }', o: 'A 300px box centred horizontally', w: ['A 300px box stuck to the right', 'A box with no width', 'A box centred vertically'] },
        { c: '.pic { border-radius: 50%; }', o: 'The element becomes a circle or oval', w: ['The element shrinks to half size', 'The element becomes half transparent', 'The border becomes dashed'] },
        { c: '.a { padding: 10px 20px; }', o: '10px top and bottom, 20px left and right', w: ['10px left and right, 20px top and bottom', '10px on every side, 20px wide', '30px on every side'] },
        { c: '.gone { display: none; }', o: 'The element is removed from the page layout', w: ['The element is invisible but keeps its space', 'The element loses its border', 'The element is deleted from the HTML file'] }
      ],
      bl: [
        { c: '.card { ___: 20px; }', a: 'margin', w: ['padding', 'gap-out', 'spacing'], s: 'Add space outside the border' },
        { c: '* { box-sizing: ___; }', a: 'border-box', w: ['content-box-all', 'full', 'inside'] },
        { c: '.btn { border-___: 8px; }', a: 'radius', w: ['round', 'curve', 'corner'] }
      ],
      q: [
        { q: 'Which is furthest from the content?', a: 'Margin', w: ['Padding', 'Border', 'Width'] },
        { q: 'A background colour fills...', a: 'The content and padding area', w: ['The margin too', 'Only the text', 'Only the border'] },
        { q: 'What does margin: 0 auto do to a block with a width?', a: 'Centres it horizontally', w: ['Centres it vertically', 'Removes its width', 'Hides it'] }
      ],
      tf: [['Padding is inside the border.', true], ['Margins have a background colour.', false, 'Margins are always transparent.'], ['border: 2px solid red sets width, style and colour at once.', true]],
      bug: [{ l: ['.card {', '  padding: 12;', '  border: 1px solid gray;', '}'], b: 1, y: 'Lengths need a unit, such as 12px.' }]
    },
    {
      t: 'Flexbox and responsive design', d: 'Lay things out and adapt to any screen.',
      tip: ['display: flex lays children out in a row and gives you easy alignment.', '> .row {\n>   display: flex;\n>   justify-content: space-between;\n>   align-items: center;\n>   gap: 12px;\n> }', 'justify-content works along the main axis; align-items works across it.', 'A media query applies styles only at certain screen sizes.', '> @media (max-width: 600px) {\n>   .row { flex-direction: column; }\n> }'],
      pairs: [['display: flex', 'turns on flexbox'], ['justify-content', 'aligns along the main axis'], ['align-items', 'aligns across the main axis'], ['gap', 'space between items'], ['@media', 'styles for certain screen sizes']],
      sn: [
        { s: 'Turn an element into a flex container', c: 'display: flex;' },
        { s: 'Put 16 pixels between flex items', c: 'gap: 16px;' },
        { c: '.nav { display: flex; justify-content: center; }', o: 'Children sit in a row, centred horizontally', w: ['Children stack in a column', 'Children are hidden', 'Children stretch to full height only'] },
        { c: '.col { display: flex; flex-direction: column; }', o: 'Children stack top to bottom', w: ['Children sit left to right', 'Children overlap each other', 'Children wrap onto two rows'] },
        { c: '@media (max-width: 600px) { .side { display: none; } }', o: '.side is hidden on screens 600px wide or less', w: ['.side is hidden on screens wider than 600px', '.side is always hidden', '.side becomes 600px wide'] },
        { c: '.item { flex: 1; }', o: 'The item grows to share the free space', w: ['The item is exactly 1px wide', 'The item appears first', 'The item cannot shrink or grow'] }
      ],
      bl: [
        { c: '.row { display: ___; }', a: 'flex', w: ['row', 'inline-row', 'line'] },
        { c: '.row { ___-content: space-between; }', a: 'justify', w: ['align', 'flex', 'main'] },
        { c: '___ (max-width: 800px) {\n  .menu { display: none; }\n}', a: '@media', w: ['@screen', '#media', '@if'] }
      ],
      q: [
        { q: 'What is the default flex-direction?', a: 'row', w: ['column', 'grid', 'stack'] },
        { q: 'Which property centres items across the main axis?', a: 'align-items', w: ['justify-content', 'text-align', 'float'] },
        { q: 'What does "responsive design" mean?', a: 'Layouts that adapt to different screen sizes', w: ['Pages that load quickly', 'Pages that reply to messages', 'Buttons that animate'] }
      ],
      tf: [['Flex properties like gap go on the container.', true], ['Media queries can change styles based on screen width.', true], ['With flex-direction: column, justify-content works horizontally.', false, 'The main axis becomes vertical.']],
      bug: [{ l: ['.row {', '  display: flexbox;', '  gap: 8px;', '}'], b: 1, y: 'The value is flex, not flexbox.' }]
    }
  ]
});

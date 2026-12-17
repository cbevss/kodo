'use strict';
/* Tiny generic syntax highlighter. Good enough for short teaching snippets. */
(function (K) {
  const KW = new Set(('abstract and as async await bool boolean break case catch char class const continue def default defer ' +
    'del do double echo elif else elsif end enum export extends false False final finally float fn for foreach from func fun ' +
    'function go guard if impl implements import in include inline int interface is let long loop match mut namespace new nil ' +
    'None not null nullptr or package pass private protected pub public puts raise readonly require return self static string ' +
    'struct super switch then this throw throws trait true True try type typeof unless until use using val var void when where ' +
    'while with yield SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE JOIN LEFT RIGHT INNER ON GROUP BY ORDER ' +
    'HAVING LIMIT AS AND OR NOT NULL DISTINCT COUNT SUM AVG MIN MAX DESC ASC PRIMARY KEY INTEGER TEXT LIKE IN IS fi done esac local')
    .split(' '));

  const comment = { hash: '#[^\\n]*', slash: '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/', dash: '--[^\\n]*', html: '<!--[\\s\\S]*?-->|\\/\\*[\\s\\S]*?\\*\\/' };

  K.hl = (code, style) => {
    const parts = [];
    if (comment[style]) parts.push('(' + comment[style] + ')'); else parts.push('(\\u0000)');
    parts.push('("(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'|`[^`]*`)');
    parts.push('(\\b\\d+(?:\\.\\d+)?\\b)');
    parts.push('([A-Za-z_$][\\w$]*)');
    const re = new RegExp(parts.join('|'), 'g');
    let out = ''; let last = 0; let m;
    const src = String(code);
    while ((m = re.exec(src))) {
      out += K.h(src.slice(last, m.index));
      const t = m[0];
      if (m[1] !== undefined) out += '<span class="t-c">' + K.h(t) + '</span>';
      else if (m[2] !== undefined) out += '<span class="t-s">' + K.h(t) + '</span>';
      else if (m[3] !== undefined) out += '<span class="t-n">' + K.h(t) + '</span>';
      else if (KW.has(t)) out += '<span class="t-k">' + K.h(t) + '</span>';
      else if (src[m.index + t.length] === '(') out += '<span class="t-f">' + K.h(t) + '</span>';
      else out += K.h(t);
      last = m.index + t.length;
    }
    return out + K.h(src.slice(last));
  };

  K.codeBlock = (code, style, cls) => '<pre class="code ' + (cls || '') + '"><code>' + K.hl(code, style) + '</code></pre>';
})((typeof window !== "undefined" ? window : globalThis).K);

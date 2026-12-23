/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 15:05:01.669244
+ Revised: 	2026/12/23 15:05:01.669244
*/

// Turns the lines of one license section into document markup. license-parser.js finds the sections.

var BULLET = /^\s*-\s+/;
var LETTER = /^\s*[a-z]\)\s+/;

function isBulletLine(l) { return /^\s*-\s+\S/.test(l); }
function isLetterLine(l) { return /^\s*[a-z]\)\s+\S/.test(l); }
function joinLines(lines) { return lines.join(' ').replace(/\s+/g, ' ').trim(); }

function append(parent, tag, className, text) {
  var el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  parent.appendChild(el);
  return el;
}

function splitParagraphs(lines) {
  var out = [], cur = [];
  lines.forEach(function (l) {
    if (l.trim() !== '') { cur.push(l); return; }
    if (cur.length) out.push(cur);
    cur = [];
  });
  if (cur.length) out.push(cur);
  return out;
}

function dedent(str) {
  var lines = str.split('\n');
  var indents = lines
    .filter(function (l) { return l.trim() !== ''; })
    .map(function (l) { return /^[ \t]*/.exec(l)[0].length; });
  var min = indents.length ? Math.min.apply(null, indents) : 0;
  return lines.map(function (l) { return l.slice(min); }).join('\n').replace(/\s+$/, '');
}

function looksLikeTemplate(lines) {
  if (lines.length < 2) {
    var only = lines[0];
    return /<[^>]+>/.test(only) && only.indexOf('/') !== -1 && !/[.!?]\s*$/.test(only.trim());
  }
  var aligned = lines.filter(function (l) { return /^\s*\S+\s{2,}\S/.test(l) && !/[.!?]$/.test(l.trim()); }).length;
  var paths = lines.filter(function (l) { return l.indexOf('/') !== -1 && /<[^>]+>/.test(l); }).length;
  return (aligned >= 2 && aligned >= lines.length * 0.6) || paths >= 2;
}

// Wraps a short "Lead-in phrase:" at the start of a paragraph in <strong>,
// when the source uses that convention. Purely cosmetic; harmless no-op
// for text that doesn't match (e.g. CJK translations without this pattern).
function appendProse(target, lines) {
  var text = joinLines(lines);
  var m = /^([A-Z][A-Za-z0-9'’\-\s]{2,60}:)\s(.*)$/.exec(text);
  var p = append(target, 'p', 'lic-p', m ? '' : text);
  if (!m) return;
  append(p, 'strong', 'lic-lead', m[1]);
  p.appendChild(document.createTextNode(' ' + m[2]));
}

// Items go into the list left open by the previous paragraph when it is of
// the same kind. A line without a marker continues the item before it.
function appendItems(lines, place) {
  var bullets = isBulletLine(lines[0]);
  var tag = bullets ? 'ul' : 'ol';
  var isMarker = bullets ? isBulletLine : isLetterLine;
  var items = [];
  lines.forEach(function (l) {
    if (isMarker(l)) items.push([l.replace(bullets ? BULLET : LETTER, '')]);
    else items[items.length - 1].push(l);
  });
  if (!place.list || place.list.localName !== tag) place.list = append(place.target, tag, 'lic-' + tag);
  items.forEach(function (item) {
    var li = document.createElement('li');
    li.textContent = joinLines(item);
    place.list.appendChild(li);
  });
}

// A paragraph may open with prose and turn into a bullet or lettered list
// partway through (the source doesn't always put a blank line before a list),
// so the first marker is searched for anywhere in it.
function renderParagraph(para, place) {
  var start = para.findIndex(function (l) { return isBulletLine(l) || isLetterLine(l); });
  if (start !== 0) place.list = null;
  if (start === -1) {
    if (looksLikeTemplate(para)) appendTemplate(place.target, para.join('\n'));
    else appendProse(place.target, para);
    return;
  }
  if (start > 0) appendProse(place.target, para.slice(0, start));
  appendItems(para.slice(start), place);
}

function appendTemplate(target, raw) { append(target, 'pre', 'lic-tmpl', dedent(raw)); }

// Starts a clause ("18. TITLE") or a defined term ('"Term"') when the line is
// one, and returns the element its text goes into.
function openBlock(line, wrap) {
  var clause = /^(\d+[a-z]?)\.\s+(\S.*)$/.exec(line);
  if (clause) {
    var clauseEl = append(wrap, 'div', 'lic-clause');
    var head = append(clauseEl, 'div', 'lic-clause-head');
    append(head, 'span', 'lic-num', clause[1] + '.');
    append(head, 'span', 'lic-clause-title', clause[2]);
    return append(clauseEl, 'div', 'lic-clause-body');
  }
  if (!/^"([^"]+)"$/.test(line.trim())) return null;
  var termEl = append(wrap, 'div', 'lic-term-block');
  append(termEl, 'p', 'lic-term', line.trim());
  return append(termEl, 'div', 'lic-term-body');
}

export function renderSection(lines, boxes) {
  var wrap = document.createElement('div');
  var place = { target: wrap, list: null };
  splitParagraphs(lines).forEach(function (para) {
    // Matched untrimmed: the spaces around the token are part of it.
    var box = /^ BOX(\d+) $/.exec(para[0]);
    if (box && para.length === 1) {
      place.list = null;
      appendTemplate(place.target, boxes[+box[1]]);
      return;
    }
    var body = openBlock(para[0], wrap);
    if (body) place = { target: body, list: null };
    var rest = body ? para.slice(1) : para;
    if (rest.length) renderParagraph(rest, place);
  });
  return wrap;
}

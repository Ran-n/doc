/*
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/12/23 14:48:45.655497
+ Revised: 	2026/12/23 15:05:02.036856
*/

// Reads a license text and builds its page markup; license-render.js draws each section.
//
// The license text itself lives outside this file, one plain-text file per
// version+language under license-text/ (e.g. license-text/pbl-v2.0.es.txt),
// fetched on demand and turned into styled document markup at render time
// instead of a monospace dump. The parser relies only on formatting
// conventions that every translation preserves exactly:
//   - a section header is a title line wrapped by two lines made solely of
//     ─ (light box-drawing) characters
//   - a clause header is a line starting with "<number>. " or "<number><letter>. "
//     (e.g. "18. " or "21a. "), title text follows on the same line
//   - a defined term is a line that is nothing but "<term text in quotes>"
//   - a bullet item line starts with "- "; a lettered item starts with "a) "
//   - literal file/field-format specimens (paths, ballot/vote field lists)
//     are detected heuristically and kept verbatim in a monospace panel
//   - a block bounded by ━ (heavy box-drawing) lines is always kept verbatim
// Field names, file extensions, and path segments inside those specimens
// are never translated — only the surrounding prose is.

import { renderSection } from './license-render.js';

function isHeavy(l) { return /^\s*━{5,}\s*$/.test(l); }

// The index of the border that closes the template opened at `start`.
// Shape: heavy border, title line, heavy border (frames the box's title), then
// arbitrary content — which may itself contain light ─ dividers as
// sub-headings — up to the final heavy border that closes the whole template.
function closingBorder(lines, start) {
  var k = start + 2;
  if (k < lines.length && isHeavy(lines[k])) k++;
  while (k < lines.length && !isHeavy(lines[k])) k++;
  return Math.min(k, lines.length - 1);
}

// Takes the heavy-box (━) template regions out as opaque tokens, so blank
// lines inside them don't get treated as paragraph breaks.
function extractBoxes(rawLines) {
  var boxes = [], lines = [];
  for (var k = 0; k < rawLines.length; k++) {
    if (!isHeavy(rawLines[k])) { lines.push(rawLines[k]); continue; }
    var end = closingBorder(rawLines, k);
    lines.push(' BOX' + boxes.length + ' ');
    boxes.push(rawLines.slice(k, end + 1).join('\n'));
    k = end;
  }
  return { boxes: boxes, lines: lines };
}

function appendText(parent, tag, className, text) {
  var el = document.createElement(tag);
  el.className = className;
  el.textContent = text.trim();
  parent.appendChild(el);
}

export function parseLicenseText(text) {
  var parts = extractBoxes(text.replace(/\r\n/g, '\n').split('\n'));
  var lines = parts.lines;
  var dividers = [];
  lines.forEach(function (l, i) { if (/^─{5,}$/.test(l.trim())) dividers.push(i); });

  // A fragment, not another .lic-doc box: the card's own .lic-doc already
  // pads the text, and a second one doubled the indent.
  var container = document.createDocumentFragment();
  var copyright = lines.slice(0, dividers[0]).find(function (l) { return l.indexOf('Copyright') === 0; });
  if (copyright) appendText(container, 'p', 'lic-byline', copyright);

  // Dividers come in pairs around a title line; the section's content runs
  // from the closing one to the next pair.
  for (var s = 0; s < dividers.length; s += 2) {
    appendText(container, 'h3', 'lic-h3', lines[dividers[s] + 1] || '');
    container.appendChild(renderSection(lines.slice(dividers[s] + 3, dividers[s + 2]), parts.boxes));
  }
  return container;
}

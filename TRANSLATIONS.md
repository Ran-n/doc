<!--
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/08/04 18:26:57.404232
+ Revised: 	2026/12/23 16:24:44.041702
-->

# License translation backlog

Tracks which `docs/license-text/pbl-<version>.<lang>.txt` files exist and which are
still missing. Missing files are not an error — the page automatically falls back to
the English text for any language/version combination that isn't present, with no
"translated" notice shown in that case. This file exists so it's easy to see at a
glance what's still outstanding.

Language codes match the site's language picker: `gl, en, es, pt, fr, de, zh, ja`.

## PBL v2.1 (current — `pbl-v2.1.<lang>.txt`)

| Lang | File | Status |
|------|------|--------|
| en | `pbl-v2.1.en.txt` | done (canonical) |
| gl | `pbl-v2.1.gl.txt` | **missing** |
| es | `pbl-v2.1.es.txt` | **missing** |
| pt | `pbl-v2.1.pt.txt` | **missing** |
| fr | `pbl-v2.1.fr.txt` | **missing** |
| de | `pbl-v2.1.de.txt` | **missing** |
| zh | `pbl-v2.1.zh.txt` | **missing** |
| ja | `pbl-v2.1.ja.txt` | **missing** |

None of the v2.1 translations exist yet. v2.1 is the long one (~2,300 lines of
governance, voting and forking clauses), so each language is best done a section at a
time rather than in one go.

## PBL v2.0 (superseded — `pbl-v2.0.<lang>.txt`)

Only the English text exists. No translations are planned: v2.1 replaced it, and translating both would double the work.

## PBL v1.0 (superseded — `pbl-v1.0.<lang>.txt`)

| Lang | File | Status |
|------|------|--------|
| en | `pbl-v1.0.en.txt` | done (canonical) |
| gl | `pbl-v1.0.gl.txt` | done |
| es | `pbl-v1.0.es.txt` | done |
| pt | `pbl-v1.0.pt.txt` | done |
| fr | `pbl-v1.0.fr.txt` | done |
| de | `pbl-v1.0.de.txt` | done |
| zh | `pbl-v1.0.zh.txt` | **missing** |
| ja | `pbl-v1.0.ja.txt` | done |

v1.0 is short (~80 lines). Only Chinese (`zh`) is still missing.

## Adding a translation

1. Translate `pbl-v2.1.en.txt` (or `pbl-v1.0.en.txt`) into the target language,
   preserving every structural convention documented in the parser comments in
   `docs/js/license-parser.js`: section dividers,
   `N.`/`Na.` clause numbering, `"Term"`-alone-on-a-line definitions, `- ` bullets,
   `a) ` lettered items, and all literal file-format field names/paths/extensions
   left untranslated.
2. Save it as `docs/license-text/pbl-<version>.<lang>.txt`.
3. Add the language code to that version's list in `TRANSLATIONS` in
   `docs/js/editions.js`. The page only asks for the files that
   list names, so a missing translation never shows up as a failed request; a file
   that isn't listed is never shown.

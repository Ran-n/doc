<!--
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/06/18 12:58:21.424229
+ Revised: 	2026/12/24 09:39:42.742165
-->

# TODO

The planned work. Each item is self-contained: reading it alone is enough to
implement it fully, without asking anything. Work top to bottom unless an item
says otherwise. Ideas not planned yet live in `BACKLOG.md`.

| To do | Backlog |
|:-----:|:-------:|
| **1** | **0** |

Next item number: 8

## Index

- [6. Translate PBL v2.1](#6-translate-pbl-v21)

## Adding an item

- Write for someone who has never seen the conversation: what happens today,
  what should happen instead, and why each non-obvious decision was made.
- Be concrete: real file paths, names, sizes, colours, keys. No open "maybe";
  if the implementer must choose, say how to choose and how to check.
- Use the template below. Implementation is a numbered list of steps in the
  order to do them; Done when is a checklist.
- Number it with "Next item number" above, then increase that number.
- File order is priority: the first item is the next one to do.
- Numbers ascend in file order. Deleting leaves a gap; when adding at the top
  or moving an item breaks the order, renumber every item in file order (from
  the lowest number in use) and update every reference to them.
- Keep the Index in file order: one `- [<n>. title](#anchor)` line per item;
  update it whenever an item is added, retitled, moved or deleted.
- Keep the count table above the Index equal to the items here and in
  `BACKLOG.md`, in both files; update it whenever an item is added, deleted,
  promoted or parked.
- Screenshots go in `docs/todo/<n>-<slug>.png`, linked from the item.
- Split anything bigger than one sitting into items that ship alone.

## Implementing an item

1. Read the whole item and every file it names; check `git status` first.
2. If the code has drifted from the item, adapt and note it; if the item
   contradicts a newer decision, ask before building.
3. Do the Implementation steps in order.
4. Write the listed tests, plus any others the change needs.
5. Lint, format, update file headers and run the tests for what changed; run the
   full suite once at the end, on the final code. Fix until clean.
6. For visible changes, run the app and check it in the states the item names.
7. Update the listed docs; write the changelog line when committing.
8. Tick every Done when line, with evidence.
9. Delete the item, its Index line and its screenshots; add follow-up work as
   new items here and do them in the same run (`BACKLOG.md` only for a
   genuinely unplanned new idea, never for follow-ups).

## Template

```markdown
## <n>. <short imperative title>

**Why:** what happens today and what is wrong with it.
**Goal:** the result, as the user will see it.

### Behaviour
- One bullet per case, edge cases included.

### Out of scope
- What this item deliberately doesn't change.

### Implementation
1. `<path>`: what changes and why.

### Tests
- `<test file>`: each case and what it proves.

### Docs
- `<doc file>`: what to change. Changelog: "<line>".

### Done when
- [ ] Checkable result.
```

---

## 6. Translate PBL v2.1

**Why:** the license page speaks eight languages, but v2.1 exists only in English, so everyone else reads the English
text. Every project ships in Galician and English, so Galician comes first.
**Goal:** a visitor reads v2.1 in their language, with the notice that the English text is the binding one (clause 47).

### Behaviour
- Order: gl, es, pt, fr, de, zh, ja. Each language ships alone, complete; a half-translated text is never published.
- "View original" and the courtesy notice appear by themselves for a language that has a text.

### Out of scope
- v2.0 and older editions.

### Implementation
1. Translate `docs/license-text/pbl-v2.1.en.txt` following "Adding a translation" in `TRANSLATIONS.md`, a section at
   a time. Keep one word for each defined term through the whole text. Galician follows the RAG norm.
2. Compare it with the English text clause by clause: same clauses, items, numbers, percentages and periods.
3. Save it as `docs/license-text/pbl-v2.1.<lang>.txt` and add the code to `docs/js/editions.js`.

### Tests
- `tests/test_texts.py` already checks the clause numbers and the list of texts. Add one check that every translation has
  the same clauses, letters included, and the same file names and percentages as the English text.

### Docs
- `TRANSLATIONS.md`: mark the language as done. Changelog: "PBL v2.1 in <language>".

### Done when
- [ ] All seven translations are on the page, in both themes, on a phone width too.

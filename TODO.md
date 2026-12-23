<!--
+ Authors: 	Ran# <ran.hash@proton.me>
+ Created: 	2026/06/18 12:58:21.424229
+ Revised: 	2026/12/23 15:05:02.392604
-->

# TODO

The planned work. Each item is self-contained: reading it alone is enough to
implement it fully, without asking anything. Work top to bottom unless an item
says otherwise. Ideas not planned yet live in `BACKLOG.md`.

| To do | Backlog |
|:-----:|:-------:|
| **1** | **0** |

Next item number: 6

## Index

- [5. Put PBL v2.1 in force](#5-put-pbl-v21-in-force)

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

## 5. Put PBL v2.1 in force

**Why:** the owner is reviewing a draft of PBL v2.1. It is kept outside this repo until it is approved, so
nobody mistakes it for the license in force, which is v2.0. **Start only once the owner has approved the text.**
**Goal:** v2.1 is the current license here and on the license page, and v2.0 is an earlier edition that stays readable.

### Behaviour
- Decisions the owner made on 2026-12-23, which the approved text must keep:
  - **Public votes (clause 20a):** votes are secret unless the owners get 7 days to object first. Each answer is a
    clearsigned OK or OBJECT file in `governance/consents/`. Silence accepts, a late objection has no effect, and one
    objection keeps the vote secret. A declared absence doesn't extend the 7 days or block the vote. No category of
    vote is exempt, and urgency doesn't skip the step.
  - **Floors (clause 7a):** a floor goes down only with its holder's own signed agreement, on top of the vote.
  - **Contributions (clause 31a):** contributors keep the copyright in their code and give the Founder a permanent
    license to use, relicense and sell it.
- Projects released under v2.0 stay under v2.0 until each one upgrades by itself (clause 30).
- The page shows v2.1 as current and v2.0 and v1.0 as earlier editions, in all eight languages of the page.
- A language without a translation of v2.1 shows the English text, as today.

### Out of scope
- Upgrading other projects to v2.1: each one does it in its own repo.

### Implementation
1. Voto (its own repo) must first support the v2.1 formats: the commitment text of clause 21b, the consent files of
   clause 20a, and the tally file named after the voter. Until it does, v2.1 has no working tool for secret votes.
2. `LICENSE`: replace it with the approved text, without its DRAFT line. Copy it to `licenses/pbl_v2.1.md` and
   `docs/license-text/pbl-v2.1.en.txt`. `licenses/pbl_v2.0.md` stays as it is.
3. `docs/js/editions.js`: add `'pbl-v2.1': ['en']`. `docs/js/license-cards.js`: point the first record of `CARDS`
   at `pbl-v2.1`, and add a record for v2.0 like v1.0's.
4. `docs/index.html`: the version pill, the dates, and an archive entry for v2.0 linking `licenses/pbl_v2.0.md`.
5. `docs/js/strings.js`: in all eight languages, the date in force, "Earlier editions (2)", and the title and date
   of v2.0.
6. `CONTRIBUTORS`: "Governed by the PayBack License (PBL) v2.1", and the legend line for `[x%]` from clause 18.
7. Translate v2.1 into Galician first, then the other languages, following `TRANSLATIONS.md`.

### Tests
- `tests/test_texts.py`: already fails while the copies, the translation list or the version in the docs disagree.
- `tests/test_page.py`: the last clause becomes 51, `7a.`, `13a.`, `20a.` and `31a.` are shown, and the v2.0 card opens.

### Docs
- `README.md`, `CONTRIBUTING.md`, `TRANSLATIONS.md`: name v2.1, and list v2.0 as archived. CONTRIBUTING's License
  section explains in a sentence what clause 31a grants.
- Changelog: "PBL v2.1 is the current license; v2.0 moved to the earlier editions".

### Done when
- [ ] The owner approved the text.
- [ ] `bash scripts/ci.sh` passes.
- [ ] The page shows v2.1, v2.0 and v1.0 on GitHub, GitLab and Codeberg Pages.

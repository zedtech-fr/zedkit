# Working in this repository

This repository is **public**.

## Design rule

A skill says how to do a task. A knowledge file says what is known about a subject. `zedkit-www` says who reads or acts, and why here. `zedkit-oodal` drives the whole.

To place a passage, ask: would changing it change how the task is led, or what the agent knows about a subject? The first goes in `SKILL.md`, the second in `knowledges/`. Split mixed documents. A mandatory instruction stays visible in `SKILL.md`, even when its reasons and examples live in `knowledges/`.

Skills may point down, never back: `zedkit-oodal` to the others, `zedkit-ux` to `zedkit-copy` and `zedkit-www`, `zedkit-copy` to `zedkit-www`. The check refuses a cycle.

```
skills/zedkit-<job>/
  SKILL.md       method: when, limits, inputs, steps, decisions, proofs, final output, and a table of routes
  knowledges/    reusable, versioned knowledge, one folder per family
    who/ psychology/ techniques/   (copy)   techniques/ (ux)   references/   examples/
  references/    long operating guides loaded at a step (the UX contract)
  review.md      same idea, for copy
  scripts/       deterministic Node scripts, no dependency
  assets/        templates and runnable data, one copy of each
```

- A **family** is a file with several named sections. A new technique is a card in a family file, never a new skill and never a new file.
- `SKILL.md` has one table of routes: a trigger you can observe, a relative link to the family file, and what to look for there. It never lists the cards: their titles are the catalog (`node scripts/catalog.mjs`).
- Reading is on demand. A task that is clear opens nothing. A file informs a decision; it cannot change the goal, lift a protection or start a tool. A fact about the user's project comes from the project, never from a file.
- Another skill's file is read by its owner and its path from that skill's root, in one backtick token: `zedkit-copy:knowledges/who/machine.md#messages-that-say-why`. Never an absolute path, never a link into a sibling folder. A skill that does this must carry a line starting with **If it is not installed** that says what to do without it.
- Skill names start with `zedkit-`, so installing overwrites nobody's skill. A new skill needs a job no existing skill does, and a skill folder holds everything it needs.
- A card holds one sentence, two bad and good pairs in different contexts, "Use it when" and "Not when". Add an "Evidence" line only for a source you opened. Never invent a study, a result or a mechanism.
- A family file over the word budget gets split. Less, but better.

How to add things is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Never commit

Client or prospect names, anyone's voice profile, personal anecdotes or publishing routine, private offers or prices, secrets, text copied from a book, a course or a competitor, or any link to a private workspace.

## Style and checks

Write in English. French formulas may be quoted when the technique is about them.

```bash
node scripts/check.mjs            # structure, cards, routes, links and anchors, cycles, counts in examples
node scripts/check.mjs --write    # refresh the counts after editing an example
node --test scripts/test*.mjs     # the scripts, the knowledge layout and the install
node scripts/catalog.mjs          # every card and section with its id, derived from the titles
node scripts/sizes.mjs [--ref <sha>]       # what each SKILL.md and its knowledge weigh
node scripts/inventory.mjs --ref <sha>     # what a commit held, to compare after a move
```

The checks refuse: a broken link or anchor, a card without its pairs or its "Not when", a knowledge file nobody routes to, a card list in a `SKILL.md`, an absolute path, a link out of a skill, a cycle, and a symbolic link. `scripts/test-knowledges.mjs` also compares the tree with the inventory kept in `scripts/fixtures/`, so a lost card or family fails.

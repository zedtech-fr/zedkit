# Working in this repository

This repository is **public**.

## Design rule

A skill says what the agent can do. A technique says how. `zedkit-www` says who reads or acts, and why here. `zedkit-oodal` drives the whole.

Skills may point down, never back: `zedkit-oodal` to the others, `zedkit-ux` to `zedkit-copy` and `zedkit-www`, `zedkit-copy` to `zedkit-www`. The check refuses a cycle.

```
skills/zedkit-<job>/
  SKILL.md       entry: routes to one file
  who/           one file per kind of reader
  psychology/    motives, emotions, the journey: why a human reads on
  techniques/    one file per family, one "##" card per technique
  examples/      whole texts or journeys, before and after
  references/    facts to look up
  scripts/       Node, no dependency
```

- For a human, the order is: reader, need and motive, state on arrival, emotion wanted, then the technique.
- A new technique is a card in a family file, never a new skill.
- Skill names start with `zedkit-`, so installing overwrites nobody's skill.
- A new skill needs a job no existing skill does. A skill folder holds everything it needs.
- A card holds one sentence, two bad and good pairs in different contexts, "Use it when" and "Not when". Add an "Evidence" line only for a source you opened.
- List its name in the `SKILL.md` table. A family file over the word budget gets split.
- Less, but better.

## Never commit

Client or prospect names, anyone's voice profile, personal anecdotes or publishing routine, private offers or prices, secrets, or text copied from a book, a course or a competitor.

## Style and checks

Write in English. French formulas may be quoted when the technique is about them.

```bash
node scripts/check.mjs            # cards, index, links, counts in examples
node scripts/check.mjs --write    # refresh the counts after editing an example
node --test scripts/test.mjs scripts/test-ux.mjs   # the scripts
```

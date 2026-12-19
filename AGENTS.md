# Working in this repository

This repository is **public**.

## Design rule

A skill says how to do a task. A knowledge file says what is known about a subject. `zedkit-www` says who reads or acts, and why here. `zedkit-oodal` is the entry point and drives the whole: it settles the intent, then runs nested loops that inherit one goal card, and the parent answers for the result.

To place a passage, ask: would changing it change how the task is led, or what the agent knows about a subject? The first goes in `SKILL.md`, the second in `knowledges/`. Split mixed documents. A mandatory instruction stays visible in `SKILL.md`, even when its reasons and examples live in `knowledges/`.

Skills may point down, never back: `zedkit-oodal` to the others, `zedkit-ux` to `zedkit-copy` and `zedkit-www`, `zedkit-copy` to `zedkit-www`. `zedkit-find` is optional and a leaf: the others may call it, it names no other skill and starts none. The check refuses a cycle. A description may name `zedkit-oodal` in plain text, without backticks, so an ambiguous request is sent to the entry point: that is a trigger, not a dependency, and a leaf skill still asks its own one missing question when used alone.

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

- Find: `skills/zedkit-find/scripts/find.mjs` searches `knowledges/`, `review.md` and `references/` of the recognised `zedkit-*` folders next to it, in memory, with no write, no network and no dependency. A section's id is `<skill>:<path from its root>#<anchor>`, the same as in the reads above. Never put a real id in backticks inside `zedkit-find`: it would read as a dependency. A card's alias line is optional and sits alone under its title: `<!-- aliases: one; two -->`.
- The relevance sets live in `evals/find/`, never under `skills/`. Held-out families are for scoring only: change the engine from tuning results, and write new held-out families when the old ones have been used.
- Distribution: `VERSION` is the one version. `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` (the repository root is the plugin), `.cursor-plugin/plugin.json` (the repository root is the Cursor plugin too: it names no path, `skills/` is found by folder) and `distribution/chatgpt/plugin.json` must carry it; `scripts/check.mjs` refuses a drift. The packages are built from `skills/` by `scripts/build.mjs` and never edited by hand: nothing private goes in `skills/`, `assets/` or those manifests, because it ships. `dist/` is never committed. A step for a client we cannot try here (ChatGPT, the Claude app, Codex, Cursor) is written from that client's own documentation and says so. The MCP server is out of scope until it is its own change.

How to add things is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Never commit

Client or prospect names, anyone's voice profile, personal anecdotes or publishing routine, private offers or prices, secrets, text copied from a book, a course or a competitor, or any link to a private workspace.

## Style and checks

Write in English. French formulas may be quoted when the technique is about them.

```bash
npm ci               # once: the only dependency is `yaml`, development only (the skills and the installer need none)
npm run check        # skills, routes, links and anchors, manifests, cycles. Authoring guidance and stale counts only warn
npm test             # the scripts, the installer, the packages, find
npm run build        # the three ZIP packages and the install page into dist/
node scripts/check.mjs --write   # refresh the generated counts (README inventory, example tables)
node scripts/catalog.mjs         # every card and section with its id, derived from the titles
node scripts/eval-find.mjs [--split tune|held]                  # evaluation: relevance of find, run by hand
node scripts/grade-reply.mjs --scenario <id> --file reply.txt   # evaluation: grade a real reply against a QA scenario
node scripts/eval-routing.mjs [--json]                          # evaluation: how routing drifted since the briefs were frozen
node scripts/eval-routing.mjs --freeze [--force]                # set that reference; --force replaces one, between stacks only
```

Three kinds of check, never mixed. **Tests** (`npm test`, blocking) say the software works: the installer, the packages, the scripts, a reference that resolves. **Evaluations** (`evals/`, by hand) say whether an assistant behaves well with the skills; no test freezes the wording of an instruction, because matching a sentence proves nothing about a model. **Real effect** on visitors needs observation and is not measured here.

The checks refuse what the runtime needs: a broken link or anchor, a knowledge file nobody can reach, an absolute path, a link out of a skill, a cycle between skills, a symbolic link, invalid front matter (parsed with `yaml`), a manifest that disagrees with `VERSION`. They only warn about authoring guidance: the shape of a card (two pairs, "Use it when", "Not when"), a missing title.

README, TRY.md and `docs/` are free text: no test reads their wording. Only their local links must resolve.

# zedkit

**Give your AI a way to decide what to do, when to do it, and why.**

An open-source toolkit for AI-assisted work. One skill is the entry point: it asks what the work is for, then keeps it on its goal. One picks the technique. Two put them to work: on writing, and on what a user can do in a product.

**Copywriting and user journeys are the first applications.**

## Before and after

An invented bike shop, rewritten with the kit.

<!-- demo -->
**Before**

> **Welcome to CycleCare, your unique bike repair partner since 2009**
>
> We are passionate about cycling and our team offers an exceptional service for all your needs.
>
> Do not hesitate to contact us, follow our page and visit our website.

**After**

> **Your brakes, quiet by tonight**
>
> You know that squeal at every red light.
>
> Drop your bike at 8. Ride it home at 6.
>
> You get the price before we touch a screw.
>
> Book your drop-off.

| Measure | Before | After |
|---|---|---|
| egometer | 2 you / 5 I-we | 5 you / 1 I-we |
| title | 10 words | 5 words |
| words a sentence | 14.5 | 6 |
| syllables for 100 words | 152 | 123 |
| hype or empty words | unique, exceptional | none |
| filler | none | none |
<!-- /demo -->

See also [a cold email](skills/zedkit-copy/knowledges/examples/cold-email.md) and [the top of a landing page](skills/zedkit-copy/knowledges/examples/landing.md).

## The skills

| Skill | Does |
|---|---|
| [zedkit-oodal](skills/zedkit-oodal/SKILL.md) | the entry point: asks what the work is for, then runs it in nested loops, with proof |
| [zedkit-www](skills/zedkit-www/SKILL.md) | asks who reads or acts, then what, when, why |
| [zedkit-copy](skills/zedkit-copy/SKILL.md) | writes, rewrites and reviews what gets read |
| [zedkit-ux](skills/zedkit-ux/SKILL.md) | designs and reviews what a user can do, from arrival to leaving and coming back |
| [zedkit-find](skills/zedkit-find/SKILL.md) | optional: finds the right passage of the other four from a problem in your own words |

## Start with ZedKit

Call ZedKit, with or without a request. `zedkit-oodal` asks only what would change the result, and never turns into a form.

| You send | ZedKit does |
|---|---|
| "@ZedKit" | asks what to work on, with a short menu |
| "@ZedKit https://shop.example" | asks what to work on about that site |
| "Analyse the guest buying journey of shop.example." | asks one question if the answers would give different deliverables: understand the buyers' difficulties, prepare recommendations for the team, or spot an opportunity |
| "Analyse the mobile guest checkout of shop.example up to payment: the five main frictions, with recommendations for their technical team." | starts |

Once the intent is clear it writes a goal card (who asked, who will read the result, what is in scope, what proves success), then runs one loop per kind of work, such as user experience or copy. Each loop gets its own goal and the lines of the card that bear on it. With sub-agents they can run apart; without, one after another, and the result is never presented as an independent review. Either way the main loop checks the result against the card before saying it is done. The scenarios that guard this are in [scripts/fixtures/oodal-qa](scripts/fixtures/oodal-qa/README.md).

Copy asks who reads first: a [human](skills/zedkit-copy/knowledges/who/human.md), an [AI agent](skills/zedkit-copy/knowledges/who/agent.md), a [search engine](skills/zedkit-copy/knowledges/who/search.md) or a [machine](skills/zedkit-copy/knowledges/who/machine.md). For a human, it then asks why they would read on. What moves them: [motives](skills/zedkit-copy/knowledges/psychology/motives.md). What they should feel: [emotions](skills/zedkit-copy/knowledges/psychology/emotions.md). How that changes from the first line to the action: the [journey](skills/zedkit-copy/knowledges/psychology/journey.md). The technique comes last.

It works at three depths: quick for a title, standard for a text, deep for a campaign. The [skill](skills/zedkit-copy/SKILL.md) routes to the right family of techniques, and the [basics](skills/zedkit-copy/knowledges/techniques/basics.md) show what to count.

## Method here, knowledge there

Each skill separates three things:

| Where | Holds |
|---|---|
| `SKILL.md` | the method: when to use it, the steps, the limits, the proof, the final answer, and a short table of routes |
| `knowledges/` | what is known about a subject: techniques, examples, limits, evidence. Read on demand |
| `scripts/`, `assets/` | the checks that run, and the templates and data they use |

A skill opens a knowledge file only when a decision is still open, and then the one family that fits. The same file answers a direct question without starting the skill's method. What it says is knowledge: a fact about your project comes from your project.

| The request | What happens |
|---|---|
| "Fix the typo in this title." | nothing is opened: the fix is made |
| "Write the commit message for this diff." | `zedkit-copy` opens [who/machine.md](skills/zedkit-copy/knowledges/who/machine.md#messages-that-say-why), and follows the repository's own format |
| "When should a form not be pre-filled?" | `zedkit-ux` answers from [control.md](skills/zedkit-ux/knowledges/techniques/control.md); no contract is started |
| "Build a CSV import and write its confirmation labels." | `zedkit-ux` for the journey, with [control.md](skills/zedkit-ux/knowledges/techniques/control.md) for suggestion against confirmation; `zedkit-copy` for the words; one final report |

A skill reads another skill's file by its owner and path, such as `zedkit-copy:knowledges/who/machine.md`, without running that skill. If the owner is not installed, it says what it could not read. To add a card or a family, see [CONTRIBUTING.md](CONTRIBUTING.md). To list every card with its id: `node scripts/catalog.mjs`.

## Find a passage from a problem

You may not know the term, the file or the skill that owns it. The optional [zedkit-find](skills/zedkit-find/SKILL.md) searches the knowledge of the other skills from your own words. It says why it proposes a passage, what its limits are and where it comes from. It is local and offline: no model, no key, no network, no dependency, and it keeps no query.

Before: someone writes "the table is empty after a filter". The route tables say "empty state". Nothing links the two, and they open the wrong file or none.

After:

```bash
node skills/zedkit-find/scripts/find.mjs search --query "Le tableau est vide après un filtre" --also "empty results after filtering" --limit 3
node skills/zedkit-find/scripts/find.mjs show --id "zedkit-ux:knowledges/techniques/start.md#name-the-empty-state"
```

The first call returns the card "Name the empty state" with the words that matched, its id and its lines. The second reads it with its "Not when" and its evidence. A match means the passage is related to your words. It is not proof that it is true, nor a fact about your project.

| Situation | What happens |
|---|---|
| nothing missing, a simple correction | no search |
| a file, an id or a family is known | the passage is opened directly by its route |
| the need is in your words, the source unknown, or it crosses skills | the search runs, scoped to one skill as soon as it is known |
| you ask for references | `/zedkit-find` returns the passages with their limits and sources, and starts nothing else |
| the words tell nothing apart, or two readings clash | it answers `no_match` or `ambiguous`, and the agent asks |

Without Node or without `zedkit-find`, the route tables of each skill still work. To enrich the knowledge, add a card to a family file: it is found at the next call, with no change to any `SKILL.md`. An optional line under its title, `<!-- aliases: état vide; tableau vide -->`, helps a French request meet an English card. To measure the search: `node scripts/eval-find.mjs --split tune|held|dev` (the retained method against titles only and full text; it counts apart a target in the first one or three, the same with status `ok`, false ambiguities, real ambiguities found, abstentions and off-topic answers, and an agent that asks once in French then once with a rewording) and `node scripts/bench-find.mjs` (cost). Search is a local lexical match, not a model: a French request finds less than an English one, `ambiguous` is a weak signal, and the families are written by the people who wrote the corpus, with no real user log. A relevant passage is not proof that it is true.

## User journeys

`zedkit-ux` works before building and again before calling a feature done. It asks what the person wants to finish, what the product can spare them, how they keep control, and how they leave and come back.

Before: a new import screen shows 30% progress on arrival, ticks three steps at once, and says "Saved" before the server answers. The unit tests are green.

After: only "File imported" is ticked. Two column matches are marked "Suggested" until the person confirms them. "Saved at 14:02" appears once it is true, and a refused save keeps the work. See [the quote import](skills/zedkit-ux/knowledges/examples/quote-import.md).

Which skill, at which depth:

| The work | Use | Proof |
|---|---|---|
| a low-risk wording fix | zedkit-copy | the reread |
| a small, reversible adjustment on one screen | zedkit-ux, quick | one targeted proof in the PR |
| a visible feature | zedkit-ux, standard | a review contract |
| several steps, payment, loss, permissions, anything irreversible | zedkit-ux, deep | a contract, a named human review, an exercised error path |

A one-word confirmation that triggers something irreversible is deep.

Each standard or deep feature gets a review contract: eight checks, each with its evidence. A script derives the verdict and never says "validated":

```bash
node zedkit/skills/zedkit-ux/scripts/check-review.mjs review.plan.json                    # while planning: PLAN OK
node zedkit/skills/zedkit-ux/scripts/check-review.mjs --require-delivery review.json      # before shipping
```

| What | Who enforces it |
|---|---|
| a contract for every change to visible behaviour | your project's rule, in its agent instructions (below) |
| the contract is complete, coherent, proven, and every change since the plan is recorded | the script, in CI with `--require-delivery`: exit 1 invalid, 2 blocked, 3 unverified |
| the evidence is true | a person, who opens each reference |

Paste this into your project's `AGENTS.md` or `CLAUDE.md`:

```markdown
## User journeys
Before building a change to what users see or can do, use the zedkit-ux skill.
Quick (small, reversible, one screen): one targeted proof in the PR.
Standard and deep: commit a plan contract (PLAN OK), keep it, and before
shipping complete a delivery contract that points to it with plan_file, then run
`node path/to/zedkit-ux/scripts/check-review.mjs --require-delivery <contract>.json`.
Only READY FOR REVIEW may ship; a person then opens each reference.
Anything irreversible is deep. Internal changes with no visible effect, and
low-risk wording fixes, are exempt.
```

Ask directly: "Use zedkit-ux to plan the CSV import." Or through the loop: `/zedkit-oodal Build the CSV import`. The loop opens zedkit-ux before building and runs its review at the end. A report looks like this:

```
UX · CSV import · standard
First value: a preview from their own file, prices checked
Removed: the column-mapping step for known columns · Added: suggested matches, editable
Checks: entry pass · value pass · progress pass · control pass · recovery fail · ...
Verdict (script): BLOCKED, recovery: a timeout duplicates the draft
Field effect: unmeasured
Next proof: five people prepare a quote with a wrong match, and resume after a break
```

Installing a skill does not make every assistant load it: the project rule is what makes it a step.

## Install

Pick your assistant. Every way below is built from the same `skills/` folder and the same `VERSION`.

| Assistant | How |
|---|---|
| Claude Code | `/plugin marketplace add zedtech-fr/zedkit`, then `/plugin install zedkit@zedkit`. Skills appear as `/zedkit:zedkit-copy` and so on |
| Claude app | download `ZedKit-Claude-<version>.zip` from the [latest release](https://github.com/zedtech-fr/zedkit/releases/latest), then Customize, Plugins, upload |
| ChatGPT | download `ZedKit-ChatGPT-<version>.zip`, then add it as a plugin ZIP in ChatGPT on the web, where that option exists |
| Codex | `node scripts/install.mjs --target codex` (copies into `~/.agents/skills`), or unzip `ZedKit-Skills-<version>.zip` there |
| any agent that reads folders with a `SKILL.md` | `node scripts/install.mjs --dir <its skills folder>`, or unzip `ZedKit-Skills-<version>.zip` into it |

From a clone, with Node 18 or later:

```bash
git clone https://github.com/zedtech-fr/zedkit.git
node zedkit/scripts/install.mjs                       # Claude Code skills folder, ~/.claude/skills
node zedkit/scripts/install.mjs --target codex        # ~/.agents/skills
node zedkit/scripts/install.mjs --target codex --project   # ./.agents/skills in the current folder
node zedkit/scripts/install.mjs --only zedkit-copy,zedkit-find --dry-run
```

The installer never overwrites: if a skill folder is already there, it stops and installs nothing. `--dry-run` says what it would do. Each skill works alone: one that reads another skill's file says what it does when that skill is not installed.

Check a download with the `.sha256` file published next to it, in one folder with the package: `shasum -a 256 -c ZedKit-Claude-<version>.zip.sha256` (same for `ChatGPT` and `Skills`). `SHA256SUMS` checks all three at once and reports FAILED for a package that is not in the folder. A sum shows the file arrived intact, not who published it.

**An earlier preview is installed.** Previews had four skills and the number 0.1.0; this version has five and is 0.2.0. Do not unpack over them: the installer refuses to overwrite, and a folder you edited would mix versions. Move the old ones aside, install, count five, and keep the backup until you are sure:

```bash
mkdir -p ~/zedkit-backup
mv ~/.claude/skills/zedkit-* ~/zedkit-backup/       # ~/.agents/skills for Codex
node scripts/install.mjs                            # add --target codex for Codex
ls -d ~/.claude/skills/zedkit-* | wc -l             # 5
```

To go back: `mkdir -p ~/zedkit-removed`, move the new `zedkit-*` folders there, and move `~/zedkit-backup/zedkit-*` back. Compare an edited skill with `diff -r` before you drop the backup. For a plugin imported in ChatGPT or the Claude app, the [install page](scripts/lib/site.mjs) says what each client's help describes: update in place where it exists, otherwise a new import and removing the old plugin.

**What a release publishes.** Pushing a tag such as `v0.2.0` runs `.github/workflows/release.yml`: it tests, builds, and publishes the three ZIP files, one `.sha256` for each, and `SHA256SUMS` on a GitHub Release. The same workflow builds the install page into `dist/site/` as a check and does not publish it: putting that page online is a manual step. The Claude Code command `/plugin marketplace add zedtech-fr/zedkit` reads the `main` branch, so it installs this version only after it is merged there; before that, from a clone, use `/plugin marketplace add ./zedkit`. Nothing on this page claims a live URL or a tested client: no release exists until a tag is pushed, and the ChatGPT and Claude app imports have not been tried with these packages.

The packages are built, not hand-made: `node scripts/build-plugins.mjs` writes them to `dist/`, the same bytes every time for the same sources and Node. `node scripts/build-site.mjs` builds the static [install page](https://github.com/zedtech-fr/zedkit/tree/main/scripts/lib/site.mjs) (English and French, no script, no tracker). The release steps are in [CONTRIBUTING.md](CONTRIBUTING.md).

Installing a skill does not make every assistant use it: say its name, or add a rule to your project.

Then paste a title and ask: "Use zedkit-copy to improve this." Or type `/zedkit-oodal` and your goal.

Count any draft, in English or French:

```bash
node zedkit/skills/zedkit-copy/scripts/measure.mjs draft.md
```

## What is not proven

Most techniques are craft rules. A few cite research. None has been measured with this kit on real readers or users. The examples are invented, and no product result is shown.

## Licence

MIT.

# Advanced usage: the tools, run by hand

You do not need any of this to use ZedKit through an assistant. These are the small scripts shipped inside the skills, so a technical reader can run them directly, read their code, and see exactly what they do. They need Node 18 or later and no dependency. Paths are from the root of a clone.

| Script | What it does | What it does not do |
|---|---|---|
| [measure.mjs](../skills/zedkit-copy/scripts/measure.mjs) | counts the basics of a draft, English or French: you versus I-we, words a sentence, title length, readability, hype and filler words | predict how a text will perform |
| [analyse.mjs](../skills/zedkit-copy/scripts/analyse.mjs) | the counts behind `measure.mjs`, importable by checks and tests | run on its own |
| [ab-verdict.mjs](../skills/zedkit-copy/scripts/ab-verdict.mjs) | reads results you already have from two variants (how many saw each, how many acted) and estimates the gap and its uncertainty | run a test, collect traffic or simulate readers |
| [check-review.mjs](../skills/zedkit-ux/scripts/check-review.mjs) | checks a UX review contract for structure and logic and derives its verdict | tell whether the evidence is true, or whether people can really use the result |
| [find.mjs](../skills/zedkit-find/scripts/find.mjs) | searches the knowledge files of the installed skills for the passage that fits your words | understand a request: it is a local word match |

## Count a draft

```bash
node skills/zedkit-copy/scripts/measure.mjs draft.md            # add --lang fr, --sentences or --json
```

These are indicators. Syllables are counted by rule of thumb: trust trends and outliers, not decimals. A good count is not a good text. See the [CycleCare example](examples/cyclecare.md).

## Read an A/B result

```bash
node skills/zedkit-copy/scripts/ab-verdict.mjs 1200 18 1180 31   # shown A, actions A, shown B, actions B
```

Four whole numbers describe independent groups in a test you ran elsewhere. Add `--planned N` only for a sample size per variant recorded before launch. Missing or unmet plans produce a descriptive read only. [Check the decision and guardrails](../skills/zedkit-copy/knowledges/references/measurement.md) separately.

## Check a UX review contract

```bash
node skills/zedkit-ux/scripts/check-review.mjs skills/zedkit-ux/assets/quote-import.plan.json                      # a plan: PLAN OK
node skills/zedkit-ux/scripts/check-review.mjs --require-delivery skills/zedkit-ux/assets/quote-import.ready.json   # before shipping: READY FOR REVIEW
```

Exit codes: 0 PLAN OK or READY FOR REVIEW, 1 invalid, 2 blocked, 3 unverified. A passing contract shows the checklist is complete and coherent. It does not show that real people can use the feature. The contract and its examples are described in [architecture.md](architecture.md#user-journeys).

## Find a passage from a problem

You may not know the term, the file or the skill that owns it. The optional [zedkit-find](../skills/zedkit-find/SKILL.md) searches the knowledge of the other skills from your own words. It says why it proposes a passage, what its limits are and where it comes from. It is local and offline: no model, no key, no network, no dependency, and it keeps no query.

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

Without Node or without `zedkit-find`, the route tables of each skill still work. To enrich the knowledge, add a card to a family file: it is found at the next call, with no change to any `SKILL.md`. An optional line under its title, `<!-- aliases: état vide; tableau vide -->`, helps a French request meet an English card.

## Call a skill by name

Where a client lists skills by name, you can call one directly: "Use zedkit-copy to improve this", "Use zedkit-ux to plan the CSV import", `/zedkit-oodal` followed by your goal. Which syntax works depends on the client; see "How to call it in your assistant" in the [README](../README.md#what-to-ask).

## Read the knowledge without an assistant

The knowledge is plain Markdown. Open any file under `skills/*/knowledges/`, or list every card with its id:

```bash
node scripts/catalog.mjs
```

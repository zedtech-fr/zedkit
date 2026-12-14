---
name: zedkit-copy
description: Write, rewrite and review anything that will be read - by a person, an AI agent, a search engine or a machine. Titles, openings, ads, emails, pages, articles, instructions, commit messages, in English or French. Use for any request to write or improve a text, including "just the title" or "write the commit message". Not for writing or fixing code itself.
---

# Copy

**When**: something will be read, and it must work.
**When not**: legal wording, a problem in the offer rather than the words, or the steps of a flow: settle the steps first, then come back for their words.
**Why**: a text is written for someone. Without knowing who, no rule is right.

## How far to go

Pick by what is at stake. The person can force one: "quick", "standard" or "deep".

| Depth | For | Do | Proof |
|---|---|---|---|
| quick | a title, a sentence, a small fix | one card at most, no loop, no panel | reread: facts true, promise kept |
| standard | write, rewrite or analyse a text | the targeting line, choose with `zedkit-www`, then count | the count and the checklist |
| deep | a campaign, a sales page, a comparison | the full journey, several variants, loop until the proof holds | persona review against the journey, then real numbers |

At every depth: no invented fact, and nothing in [limits](references/limits.md) crossed.

## 1. Who reads

Name the main reader; it wins a conflict. A public page often has a second one.

| Who | They need | Open |
|---|---|---|
| a human | a reason to stop, trust and act | [who/human.md](who/human.md), then steps 2 and 3 |
| an AI agent | when to use it, reasons, a definition of done | [who/agent.md](who/agent.md) |
| a search engine | one question answered, clearly, on an indexable page | [who/search.md](who/search.md) |
| a machine: code comments, commit messages, config, data | a contract followed | [who/machine.md](who/machine.md), always for a commit message |

## 2. Why a human would read on

The order: **reader → need and motive → state on arrival → emotion wanted → technique.** Pick the technique last.

| Settle | Open |
|---|---|
| what they need, what moves them, what they fear | [motives](psychology/motives.md) |
| what they should feel, passage by passage | [journey](psychology/journey.md) |

## 3. What you want from a human

Open one file.

| You want to | File | Techniques |
|---|---|---|
| count the basics | [basics](techniques/basics.md) | Egometer · Words per sentence · Syllables per word · Title length · Many titles · Mask test · Doubt words · Empty words · Read aloud |
| know them | [human](who/human.md) | One reader · Awareness level · Desire or fear · Ask why · Benefit, not feature · Their words |
| stop them | [hook](techniques/hook.md) | Plain promise · Title formulas · Qualify the reader · Curiosity gap · Scene first · Striking fact · Unexpected confession · Conclusion first · Preview zone |
| order it | [structure](techniques/structure.md) | Pick a frame · The reader's questions · One idea · Objections |
| keep them | [hold](techniques/hold.md) | Open loop · Chained loops · Pattern break · Subheads that tell · Curiosity bullets · Bridge lines · Remove the snags |
| make them feel one thing | [emotions](psychology/emotions.md) | Curiosity · Surprise · Amusement · Recognition · Worry · Frustration · Indignation · Relief · Trust · Desire · Pride · Belonging · Hope |
| make them see | [imagine](techniques/imagine.md) | Show the emotion · You know that moment · Picture the after · It is like · One universe · Contrast · Leave a blank |
| bring them to agree | [persuade](techniques/persuade.md) | Presupposition · Presupposing question · No easy "no" · Benefit in the question · Pace, then lead · Because · Reframe · Anchor · Loss framing · Warn off · Say who it is not for · Shared enemy |
| be believed | [believe](techniques/believe.md) | Fact, not adjective · Show it working · Real voice · Name the mechanism · Owned mistake · Admit a limit · Who answers for it · Same everywhere |
| make the offer | [offer](techniques/offer.md) | Value beside price · Clear levels · Take the risk · Real deadline · Small first step · Gift |
| get the action | [act](techniques/act.md) | One action · Link is the action · Reassure first · Easy to answer · Callback and takeaway · Postscript · Invite their story · Follow up with something new |
| fix the sentences | [style](techniques/style.md) | Imperative or infinitive · Short and concrete · Say it straight · Rhythm · Punchline · Return of a word · Your spoken voice · Cut pass |

A card with no **Evidence** line is a craft rule, not tested by us.

## 4. Ship

| Need | Open |
|---|---|
| prove it: persona review, real people, real numbers | [review.md](review.md) |
| channel lengths and shapes | [references/formats.md](references/formats.md) |
| what never to do, legal floor | [references/limits.md](references/limits.md) |
| write in someone's voice | [references/brand.md](references/brand.md) |

At standard and deep depth, count a text people will read: `node <skill folder>/scripts/measure.mjs draft.md`.

See whole texts rewritten, with the cards used: [ad](examples/ad.md) · [cold email](examples/cold-email.md) · [landing opening](examples/landing.md).

**Facts.** In working notes, tag each item **fact** (given or checked, with its source) or **assumption**. The text ready to send holds facts only. A personal line that needs a fact you lack is left out, or you ask for that one fact.

Give the text first. At quick depth, add one line. Otherwise say in a few lines who it is for, the targeting line, the techniques used, the proof done and the facts still missing. Write in the reader's language.

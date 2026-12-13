# Review: prove it before it ships

The proof depends on who reads, and on the depth chosen in `SKILL.md`: the panel is for deep work.

| Who | Proof before sending | Proof after |
|---|---|---|
| human | persona review below (deep), else the checklist | replies, clicks, orders |
| agent | a fresh agent, no context, one task: does it do the right thing? | the task succeeds in real use |
| search engine | the target question is answered; the page is not blocked | impressions and clicks in Search Console |
| machine | parser, schema, build, tests | it runs in production |

## Persona review

Readers who match the real ones meet the text where they would meet it, and say what they do and think.

**1. Frame.** One question to decide, one to three variants, and the one expected action. Name the context: the middle of a Facebook feed on a phone, an inbox, an offer page, an ad library.

**2. Size the panel** by what is at stake.

| Stakes | Readers |
|---|---|
| a post, a message | 5 |
| a paid ad, an offer page | 15 to 30 |
| a launch, a large spend | 50 to 100 |

**3. Build it** from the product, price, channel and audience. Each reader gets a card: who, where and when, mood, what they want, what they distrust. Always include the typical buyer, someone indifferent who is scrolling past, a sceptic, and someone just outside the target. Mark guesses as guesses.

**4. Each reader alone**, without knowing who wrote which variant, in a fresh sub-agent when you can. Without sub-agents, take one reader at a time. Read the variants in a new order for each, and write that verdict before the next reader. Say that one model played every reader, and that the readers will agree more than real people do. Deliver the text anyway, with that limit stated. This never replaces a human review of a product journey.

| Moment | They say |
|---|---|
| 0 to 0.5 s | what the eye catches |
| 0.5 to 2 s | stop or scroll, and the first feeling |
| reading | what they expect, feel and doubt, passage by passage |
| drop | the exact word where they leave |
| action | would they click or reply, and what stops them |
| a minute later | the word or picture that stays, or nothing |

Harsh by default: a stop counts only if they can name the word that stopped them. Ask what they do, never for a mark out of ten.

**5. Compare with the journey.** If a [journey](psychology/journey.md) was planned, put what each reader felt beside what was wanted, passage by passage. The first gap is the first fix.

**6. Sum up.** Count stops, full reads and actions per variant; group the drops and objections. Report counts, never percentages: this is a simulation, not a market.

**7. Fix** the main drop or objection with real facts only, and run again the readers it lost. Twice at most.

**8. Note the prediction**, then check it against real results. Keep that log private.

## Real people and real numbers

Five to ten people from the audience see one variant for five seconds, then answer: what was it about, what stayed, what would you do?

Once sent, change one thing at a time and count the action:

```bash
node <skill folder>/scripts/ab-verdict.mjs SHOWN_A ACTIONS_A SHOWN_B ACTIONS_B
```

## Before you ship

- [ ] Every number, name, delay and result comes from the facts given; otherwise mark `[to confirm]`.
- [ ] The title's promise is kept by the text.
- [ ] One action.
- [ ] Nothing in `references/limits.md` is crossed.
- [ ] Standard and deep: `node <skill folder>/scripts/measure.mjs draft.md` (see [basics](techniques/basics.md)). A count is a warning light, not a judge.

---
name: zedkit-ux
description: Design, review and accept what a user can actually do in a product, from the state they arrive in to the result, a mistake, leaving and coming back. Use before building any change to visible behaviour (a screen, a flow, an import, onboarding, settings, payment, AI suggestions), even when the request only says build or add a feature, and again before calling it done. Not for internal changes with no visible effect, nor for rewording one sentence.
---

# UX: what the user can do, and the proof

**When**: a change alters what someone sees, does or gets.
**When not**: an internal change with no visible effect. A low-risk wording fix: that is `zedkit-copy`.
**Why**: code can compile while a person stays stuck on a screen that tells them something false.

Flow first, words second: settle the steps here, then write their text with `zedkit-copy`. Record each important choice with `zedkit-www`.

## Depth

Pick by what is at stake. The person can force one, but changing depth never removes a protection.

| Depth | For | Do | Proof |
|---|---|---|---|
| quick | a small, reversible adjustment on one screen | the task, the change, one risk, one targeted proof, in the PR | no contract file |
| standard | a visible feature | the journey, its fallback states, the contract, a verdict | [contract](references/contract.md) checked by the script |
| deep | several steps, payment, possible loss, permissions, sensitive automation | compare options, test the failure branches, plan a test with real people | contract, a named human review, an error path |

A one-word confirmation button can trigger something irreversible: that is deep.

## Before building: five questions

1. What does the person want to finish or understand, and what have they already done?
2. What effort can the product spare them on arrival? What first result can they get, check and keep?
3. Which action of their own gives them control of the result? What if they refuse, get it wrong, stop or come back?
4. When it is done, can they close the product calmly? If the task repeats, what event in their life justifies coming back?
5. What must we observe to accept the journey, and what observation would prove us wrong?

## Method

| Step | Do |
|---|---|
| Observe | The entry state, today's task, what is done, obligations, the data and where it comes from. Tag each item: observed, said, inferred, assumed or unknown. Look at a deep-link arrival and an expert user when it changes the decision. |
| Orient | Name the exact obstacle: effort, missing information, trust, ability, desire or the wrong moment. Remove, move or make optional before adding anything. Do not create a need. A plain journey that works can be excellent. |
| Decide | Write the success criterion and its proof before building. One record per important decision, below. |
| Act | Write each transition as: state, gesture, system response, observable result, other outcome. Build with the project's own tools. Test the real journey, not only the component. |
| Learn | Compare the intent with what was observed. A simulated reaction finds friction; a click does not measure relief. Misread need: back to Orient. Wrong approach: Decide. Faulty execution: Act. |

## Decision record

```
Who / goal   the user in a concrete situation, and the outcome they want
State        what is already true, observed or inferred
Feel         likely state to wanted state, if it matters (a hypothesis)
What         the intervention, a removal, or nothing
When         the exact state, trigger or transition
Why here     an observable fact, and why this beats the alternative
Risk / exit  what can go wrong, and how the user keeps control
Proof        expected behaviour, a counterexample, the evidence to collect
```

## Techniques

Open one file. Each starts with a case where removing a step is the best answer.

| Problem | File | Techniques |
|---|---|---|
| the first screen | [start](techniques/start.md) | Start from something real · Name the empty state · Mark the example · Show what is already done · Ask when it is needed |
| knowing where they are | [progress](techniques/progress.md) | Real milestones · Say what happened · Explain the score |
| keeping control | [control](techniques/control.md) | Their words, less on screen · Recommended, reversible default · Make it theirs · Suggestion is not decision · Clear way out |
| errors, leaving, coming back | [recover](techniques/recover.md) | Error at the field · Safe to repeat · Stop cleanly · Come back for a reason · Critical path for everyone |

## Prove it

| Moment | Do |
|---|---|
| before building | fill the plan in the [contract](references/contract.md); the script must say `PLAN OK` |
| after building | add what was observed, with references, and `plan_file`; before shipping run it with `--require-delivery` |
| after release | measure separately: [measure](references/measure.md). Without data, write "unmeasured" |

```bash
node <skill folder>/scripts/check-review.mjs review.plan.json                      # PLAN OK
node <skill folder>/scripts/check-review.mjs --require-delivery review.json        # before shipping
```

`READY FOR REVIEW` means a person must now open each reference: the script's verdict is not a human review. Never write "UX validated".

See it done: [quote import](examples/quote-import.md), [booking change on a phone](examples/booking-change.md), [a complete fictional contract](examples/quote-import.ready.json).

## Report

```
UX · <task> · <depth>
First value: <event, and how we know it succeeded>
Removed: <...> · Added: <...>
Checks: entry pass · value pass · progress unknown · ...
Verdict (script): <verdict>, and the checks in cause
Field effect: unmeasured
Next proof: <the observation that would change the decision>
```

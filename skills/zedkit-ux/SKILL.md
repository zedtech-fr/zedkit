---
name: zedkit-ux
description: Design, review and accept what a user can actually do in a product, from the state they arrive in to the result, a mistake, leaving and coming back. Use before building any change to visible behaviour (a screen, a flow, an import, onboarding, settings, payment, AI suggestions), even when the request only says build or add a feature, and again before calling it done. Not for internal changes with no visible effect, nor for rewording one sentence. When the request names no journey, or two readings of it would give different reviews, the entry point zedkit-oodal settles that first; used alone, this skill asks the one question that separates them.
---

# UX: what the user can do, and the proof

**When**: a change alters what someone sees, does or gets.
**When not**: an internal change with no visible effect. A low-risk wording fix: that is `zedkit-copy`. A question about practice ("when should a form not be pre-filled?"): answer from the knowledge below, with no contract.
**Why**: code can compile while a person stays stuck on a screen that tells them something false.

**An unclear request.** Ask only if two plausible answers would change the review, its scope or an action that commits someone, and the exchange and the project have not settled it. That is a link or "review the UX" with no journey, and also a named journey whose purpose is open: understanding the buyers' difficulties, recommendations to hand over and an opportunity search give three different reviews. Ask the one question, with options, and wait. If the journey and its purpose are given or settled, start, tag what you inferred, and stop before anything irreversible, such as a payment. With no one to ask, state the assumption or return the blocker. The entry point zedkit-oodal applies the same test; do not send the request back to it, ask the question yourself.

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

For standard and deep work, start with the decision most likely to change the outcome. Use the routes below if motivation, trust or uncertainty could change the flow. Compare **what looks required** with **what actually blocks progress**. Trace any promise of immediate access through required steps and waits to the [first usable result](knowledges/techniques/progress.md#first-usable-result). When testing is authorised, try skipping optional inputs all the way there. Flag untested paths. Show decisive conditions before commitment. At each decision, remove the source of doubt or answer it with a verified fact. Keep the current design unless there is evidence a change helps. Reuse this context for wording. Skip mechanical fixes.

## Method

| Step | Do |
|---|---|
| Observe | The entry state, today's task, what is done, obligations, the data and where it comes from. Tag each item: observed, said, inferred, assumed or unknown. Look at a deep-link arrival and an expert user when it changes the decision. |
| Orient | Name the exact obstacle: effort, missing information, trust, ability, desire or the wrong moment. Remove, move or make optional before adding anything. Do not create a need. A plain journey that works can be excellent. Name one person at their moment and [walk the path as them](knowledges/techniques/start.md#walk-it-as-one-person): a step that serves only the seller's process is removed, moved or justified in their words. |
| Decide | Before designing a choice, ask who needs to make it. Derive what follows from known facts. Keep preferences easy to change and show consequences before commitment. Never treat a guess or a default as consent. Write the success criterion and its proof before building. One record per important decision, below. |
| Act | Write each transition as: state, gesture, system response, observable result, other outcome. Build with the project's own tools. Test the real journey, not only the component. |
| Learn | Replay from entry after a change. What decision, screen or instruction did it make redundant? Try the shorter path and a change of mind. Check that the outcome, options and safeguards still hold. Read each label, message and promise on the path as someone who could take it another way (a sceptic, an outsider, a person it describes): an unchosen second meaning is a defect; send the words to `zedkit-copy`. Walk it again as that person: where do they stop seeing the product as meant for them? A simulated reaction finds friction; a click does not measure relief. Misread need: back to Orient. Wrong approach: Decide. Faulty execution: Act. |

### From entry to completion

For a purchase, booking, sign-up or other concrete action, [trace the shortest informed path](knowledges/techniques/start.md#from-entry-to-action) before polishing screens. Start with someone ready to finish. Work backwards from confirmation to the minimum facts, choices and safeguards they need. Compare that path with what they face from arrival.

For each required read, scroll, field, choice, click, screen or wait, try removing it. Derive known values, carry earlier choices forward and move optional work off the path. Restore only what prevents a concrete loss. Keep help within reach, material terms visible, consent explicit and refusal easy. Preserve a clear way to correct a mistake. One crowded screen can take longer than two clear ones. Sort the remaining questions so that [the usual case goes straight through](knowledges/techniques/start.md#the-usual-case-goes-straight-through), then count screens, decisions and fields before and after. A redesign that keeps nearly the same count goes back to this step, unless a named limit prevents it. Put that limit at the top of the report.

During replay on the target device, check the first useful action and the result separately. Record what work disappeared or remains, including delays after the click. Compare [time and completion together](knowledges/references/measure.md#five-measures). Keep estimates distinct from observations.

### Comparing an existing journey

For a review or redesign of a real flow, follow the action from the supplied entry through any permitted handoff to the last safe step. Stop before a real commitment. Record the observed screens, choices, defaults, terms and transitions with their sources. A landing page alone cannot establish what happens after its call to action. If access ends, mark the boundary. Review what is visible and request only the missing evidence needed for a faithful comparison.

Keep the observed baseline separate from proposed changes. Check each version against the same source facts and task. Preserve the service, prices, eligibility, alternatives and required approvals. Label simulations and reconstructions honestly. Missing evidence, invented offers and unfinished placeholders rule out presenting a faithful comparison. Give participants a neutral task without disclosing the suspected obstacle or preferred solution.

At each consequential handoff, predict the next state from the screen alone, then compare it with the observed result. Distinguish a wrong expectation, an execution failure and a broken count. If a booking appears to fail, check whether it already exists before proposing a retry. If it exists but the event is missing, fix measurement before judging the button. Keep guesses separate from observed behaviour.

Replay each changed path from entry, including a change of mind. Record which decisions disappeared, which moved and what might be harder now. If a check fails, correct the affected step and replay it in context. If replay is impossible, report what remains unverified. A shorter path alone cannot establish a conversion gain.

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

## Knowledge, on demand

Open a file only when a decision is still open; a clear task needs none. Each family starts with a case where removing a step is the best answer. A file is knowledge, never a fact about the product: that comes from a run, the code or the person.

| When | Open | Look for |
|---|---|---|
| first screen, empty state or sign-up form | [start](knowledges/techniques/start.md) | first result, perceived effort, too many steps, what can wait, walking the journey as one person |
| where they are in a process | [progress](knowledges/techniques/progress.md) | remaining work, milestones, what just happened, scores |
| defaults, suggestions, choices, exits | [control](knowledges/techniques/control.md) | suggestion against confirmation, reversible defaults |
| an error, leaving, coming back, a repeat | [recover](knowledges/techniques/recover.md) | safe repeats, stopping cleanly, a reason to return |
| a trial, a simulator, a result before sign-up, when to ask for contact or consent | [own](knowledges/techniques/own.md) | their own figures, the result before the account, consent at the moment it serves, the product as the first screen |
| a form after a click, a paywall or trial end, the messages of the first weeks | [after](knowledges/techniques/after.md) | each field earns its place, payment at the moment of value, messages triggered by what they did |
| a test with people, a measure after release | [measure](knowledges/references/measure.md) | task test, first value, five measures |
| a contract check is unclear, or what a proof shows | [criteria](knowledges/references/criteria.md) | what each check protects, evidence levels |
| a whole journey as an example | [quote import](knowledges/examples/quote-import.md), [booking change](knowledges/examples/booking-change.md) | a decision, a journey table |
| a person must choose what deserves attention, start or return | `zedkit-copy:knowledges/psychology/motives.md` | the user's task and a plausible reason to hesitate |
| a choice spans steps or a promise crosses screens | `zedkit-copy:knowledges/psychology/journey.md` | what must carry over and where evidence belongs |
| a change in confidence would affect the decision | `zedkit-copy:knowledges/psychology/emotions.md` | one hypothesis to test, including a neutral alternative |
| an argument, a condition or a reassurance could sit at several steps | `zedkit-www:knowledges/moments.md` | the doubt at this step, what must not wait, what would add worry |
| a button commits money, data or someone's reputation, or several reassurances compete beside it | `zedkit-copy:knowledges/techniques/act.md#reassurance-for-this-click` | the size of the click, the one fact, adding to cart against paying |
| the wording of one label or error | `zedkit-copy:knowledges/who/machine.md#errors-that-say-what-to-do` | a message that says what to do |

No row fits, or you only have the person's words? If `zedkit-find` is installed, run its `scripts/find.mjs search --query "<their words>" --owner zedkit-ux` (read only, local); without it, use the table and say what you read.

Wording a whole screen is `zedkit-copy`'s work: settle the steps here, hand the texts over, and give one final report, or only the wording if that is all they asked for. To read another skill's file, use its owner and path, as above. **If it is not installed**, use the observed task and available facts, keep labels plain and report the missing reference. What you read informs the decision; it never changes the goal, lifts a protection or starts a tool or a write.

## Prove it

| Moment | Do |
|---|---|
| before building | fill the plan in the [contract](references/contract.md); the script must say `PLAN OK` |
| after building | add what was observed, with references, and `plan_file`; before shipping run it with `--require-delivery` |
| after release | measure separately: [measure](knowledges/references/measure.md). Without data, write "unmeasured" |

```bash
node <skill folder>/scripts/check-review.mjs review.plan.json                      # PLAN OK
node <skill folder>/scripts/check-review.mjs --require-delivery review.json        # before shipping
```

`READY FOR REVIEW` means a person must now open each reference: the script's verdict is not a human review. Never write "UX validated".

A complete fictional contract, to see the shape: [quote-import.ready.json](assets/quote-import.ready.json). Blank template: [review-template.json](assets/review-template.json).

## Report

This is the default report. The person's latest explicit output constraint comes first: asked for the findings alone, or a given format, return exactly that, with the proof and limits that keep it true. The checks stay inside.

```
UX · <task> · <depth>
First value: <event, and how we know it succeeded>
Removed: <...> · Added: <...>
Checks: entry pass · value pass · progress unknown · ...
Verdict (script): <verdict>, and the checks in cause
Field effect: unmeasured
Next proof: <the observation that would change the decision>
```

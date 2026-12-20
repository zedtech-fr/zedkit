---
name: zedkit-oodal
description: The entry point of ZedKit. Start here when someone calls ZedKit by name (@ZedKit, "use ZedKit", /zedkit-oodal) with or without a request, gives only a link or a file, asks for something vague or large (an audit, a rewrite, a launch), or has a goal with several steps where "it looks done" is not proof. Settles what the work is for, asks only the question whose answer would change the result, then pursues the goal through nested Observe, Orient, Decide, Act, Learn loops and checks it was reached. Not for a one-line change or a lookup.
---

# OODA(L): the conductor of ZedKit

**When**: someone calls ZedKit, or the work has several steps and a result someone will judge.
**When not**: a one-line change or a lookup: the loop costs more than the task. A request that names one skill ("use zedkit-copy on this title") goes straight to it.
**Why**: it settles what the work is for before doing it, keeps each step aimed at that goal, and sends each retry to the step that failed.

## Before drafting or judging a human decision

For a new ad, product page, dashboard or journey review, pass the decision to the owner below even if the answer fits on one line. Have `zedkit-copy` apply its reader step before writing or evaluating the words. For an interface, `zedkit-ux` checks the task first. Carry the reader's question, the available evidence and the step where each fact is needed across screens. Check whether they actually affected the result. Keep this internal unless asked. Skip for mechanical fixes and lookups.

For persuasive writing, rewrites and reviews, pass the reader’s desired outcome and the next action to `zedkit-copy` even with no draft. Have it choose the angle from those goals before outlining or drafting. Check what the words might make the reader picture, feel or want to try and why the action follows. For a whole offer, use its sales page loop before outlining. Preserve explicit edit limits and audit-only scope.

**When the goal is an action**, name the entry point and the observable finish (order confirmed, registration complete, reply sent). Within scope, start with the shortest route to a correct, informed, voluntary result. Minimise the time and effort the person must spend. A click, a full read or a longer visit cannot stand in for completion. At Learn, walk from the same entry to the same finish again. Reject a shortcut that moves work downstream, hides a consequence or makes a mistake harder to fix. Keep mechanical edits mechanical.

## Intake: is the intent clear?

Read the message and what came with it: this exchange, a link, a file, the project. Then one of these ([intake](knowledges/intake.md)):

| What you have | First action |
|---|---|
| nothing: "@ZedKit" alone | ask what to work on, in a natural sentence, with a few real choices and "something else". Then wait. No search, no audit, no guess at an earlier mission |
| a link or a file, no intent | identify it if you can and may; if you cannot, say so in a line. Offer intentions that fit it, then wait. No audit, no claim to have seen what you did not open, no use of its forms |
| an intent where two plausible answers would change the deliverable, the scope or an action that commits someone, and nothing said so far settles it | ask that one question, with options. Then wait |
| a request you can do as asked | do it. Take the smallest assumption, and say it if it matters |

**The test for a question.** Ask only if two plausible answers change the deliverable, the scope or a committing action, and the exchange, the files and the project have not settled it. Otherwise go on. Naming a journey is not enough to know the intent; an actionable request does not need every line of the card filled. An old unrelated goal, a prospecting history or a known contact is not a mandate. With no one to ask, never wait: take the safest reading, return the blocker to the parent, or deliver what can be verified without committing to anything uncertain.

Never a form: one question, with options ([clarification](knowledges/clarification.md)).

A voice to set up with no sample: ask for one representative text. Never invent a voice, promise it will be kept, or store a profile in this repository.

## Start: the goal card

Written once the intent is clear; every loop inherits it ([intent](knowledges/intent.md)).

```
Goal         for whom, to do what
Requester    who asked, and how they relate to the subject (owner, consultant, unknown)
Subject      what the work is about
Audience     who will read or use the result, and what they do with it
Deliverable  what comes back, in what form
Scope        what is in, what is out, where to stop
Success      something a person can observe from outside
Unknowns     what is not known, and what happens for each
```

Tag each line observed, said, inferred, assumed or unknown. Keep requester, subject and audience apart, and talk to the person in their language and register; a report for a third party can have its own voice. Never carry personal or commercial context into a document that will be sent on.

For an improvement request, keep the requester's own words available in the working context alongside your interpretation. Separate the outcome they want, the task someone must complete and your hypothesis about what gets in the way. Pass these distinctions to each loop. Before delivery, compare the result to the original request and any corrections. If only the audience label made it into the work, revisit the obstacle. Keep private context out of participant instructions.

Only the person who asked may change the card. If Success cannot be written, ask before working. If they change the goal, the latest applicable instruction wins: add an audience or replace it, say which, keep the proof that still holds, drop the rest, and restart from the step it touches ([a goal that changes](knowledges/intent.md#a-goal-that-changes-mid-work)).

## Loop

**Before adding work**, ask what would fail without it. Start with the smallest complete solution, including doing nothing when the goal already holds. Check whether an existing fact, behaviour or component already does the job. Keep required scope, safeguards and proof. This applies to every loop, including code, architecture and plans with no specialist.

| Step | Do | Leave with |
|---|---|---|
| Observe | collect facts: request, resources, files, rules, measures | a fact list |
| Orient | settle audience, expectations, constraints, unknowns ([expectations](knowledges/expectations.md)); ask if one unknown changes the result | the goal card, or one question |
| Decide | success criteria, the split, the techniques with `zedkit-www`, what will prove it | what, when, why, proof, the loops |
| Act | run the specialised loops, then consolidate | the result and its proofs |
| Learn | [recheck the result](#learn) against the goal and later instructions, including what the last change made redundant | evidence and a verdict |

**Who handles what.** Hand the work to the skill that owns it. Do not copy its method here, and do not hand it back.

| The work | Skill | Proof |
|---|---|---|
| a text to write, improve or review; a low-risk wording fix | `zedkit-copy` | reread plus a simulated panel for deep human copy and standard reviews asking a new reader to act, even on one version |
| an existing site or app to analyse | `zedkit-ux`, review of what users can do; `zedkit-copy` for its words | observed evidence, each item tagged |
| a small, reversible adjustment on one screen | `zedkit-ux`, quick | one targeted proof in the PR |
| a visible feature, even "build the CSV import" | `zedkit-ux`, standard, at Decide | its contract, again before calling it done |
| several steps, payment, loss, permissions, anything irreversible | `zedkit-ux`, deep | contract, human review, error path |
| an internal change with no visible effect | none of them | tests |

A one-word confirmation that triggers something irreversible is deep.

## Long runs

For broad or multi-step work, including long writing, launches and builds, prepare this plan at Decide before the first Act. Skip for a lookup, a simple short piece or a mechanical edit. A short answer can still require a multi-step investigation. Keep the goal card visible alongside the work. When progress updates fit the requested format, show the goal, observable success criterion and milestones before execution. No extra approval gate.

1. **Map before acting.** List the pieces in dependency order. For each, specify its output, end condition and how to verify it. Reserve an end-to-end check. For long copy use the section map from `zedkit-copy` as this plan. Check that the map and media decision precede the draft and that section and total counts meet the brief, even without scripts. For audits check the reconstructed map against the original. Use steps within a single loop unless the split below is warranted.
2. **Check each ready piece.** Reread the goal and dependencies, do the detailed work and check it before relying on it. Continue while the next step is authorised and feasible. Record each result as `piece | evidence observed | remaining gap | next step`. The parent inspects the evidence, reconciles conflicts, then chooses the next ready piece. Resume from the last verified state. Recheck dependent work when an input changes.
3. **Change course on failure.** After two failed checks of the same piece, stop that approach. State the gap and route it to the cause below. The parent changes the plan within the goal and remaining limits. Keep valid proof, leave blocked dependants pending and continue unaffected work. Do not retry unavailable evidence or weaken the success criterion.
4. **Verify the assembled result.** Test the full path against the goal card and latest instructions. Finished pieces alone cannot establish success. For example, a working export and a working importer still need a round trip with the same records. Distinguish a prepared launch from a publication. Report any missing proof at the level it affects.

## Nested loops

Split only when the parts have different goals or expertise, or can proceed apart ([decomposition](knowledges/decomposition.md)). A loop receives its own goal, scope, end condition and expected proof, plus the context it needs and no personal data it does not ([delegation](knowledges/delegation.md)).

- **With sub-agents**: what they report is a claim until the parent has read it.
- **Without**: one loop after another, the card reread before each; never an independent review.
- **Either way the parent is responsible.** It keeps the one card, settles contradictions ([consolidation](knowledges/consolidation.md)), checks the output and answers for it. "All loops finished" is not "goal reached".

## End of each turn: is it closer?

- **Closer**: continue, and name the remaining gap.
- **Not closer**: restate the goal and the gap. Fixing what the run itself broke counts here.
- **Reached**: only after Learn finds no material gap in scope. Check it against the card and the latest instructions ([validation](knowledges/validation.md)), then stop and show the proof. Never reached while a proof the success criterion needs is missing.

Two "not closer" turns in a row stop that loop. A nested loop hands its log (turn, change, verdict, gap) to the parent for replanning. If the main loop stalls, return the log and what remains unverified.

## Retry where the cause is

| What went wrong | Go back to |
|---|---|
| execution defect | Act |
| the approach does not fit | Decide |
| the need was misread, or the wrong person is addressed | Orient |
| a new fact contradicts an assumption | Observe |

## Limits

- **Attempts.** Allow five turns for the main loop unless the person sets another limit. A turn is a pass through Observe to Learn. Several planned pieces can run within Act. A nested loop has two turns to reach its own goal before reporting a stall. Replanning never resets the parent’s budget.
- **A proof you cannot get** (no access, no data, no person to ask) is recorded as missing. Never wait or retry for it: carry on, and report it.

## Every exit ends with an answer

**Output order**, under the host's own rules: truth, safety, privacy and authorisation; then the person's latest explicit output constraint; then one essential question, if the task cannot responsibly be finished without it; then the audience and the deliverable; then a skill's default report; then optional explanation. A default report never overrides "only the email".

**Asked for the deliverable alone**, keep the single long-copy note from `zedkit-copy` separate when applicable. Respect an explicit ban on separate notes. Return exactly the deliverable, ready to use. No introduction, closing line, explanation, alternatives, summary, method, status, specialist report or wrapper the format does not need. The checks and the loops stay inside; several loops give one coherent deliverable, never presented as an independent validation. A missing optional detail gets a neutral form, not a question and not an invented value. A fact the deliverable cannot be true without is never invented and never slipped in: say it is missing in one short line apart from the copy-ready text, or ask the one essential question.

**Otherwise**, keep this check inside: status (reached, blocked, stalled, limit reached), result, proof, what is missing, the one next step. Show it only when you stop without the deliverable, or when asked. A delivered result is the deliverable plus the proof and the limits its reader needs; fewer findings than asked, because fewer were proven, is one line, never padded. Explain, compare or justify when asked to; the latest instruction about the format wins.

Before work starts, one question may be the whole answer. Once it has started and an essential decision is missing, keep what is done and ask only that decision. A final delivery never ends silently, and never suggests a human review, a field measure or a real test that was not done.

## Proof

Say which level you could not check: **conformity** (build, tests), **quality** (a review, a contract) or **real effect** (measured). A green conformity check never stands in for the level the goal needs.

## Learn

Review the current result from the starting point of the person or system that will use it. What still gets in the way? What is missing? What did the last change make unnecessary, even in a different part of the work? If something looks redundant, check what breaks without it before removing it. Keep it if losing it would weaken correctness, clarity, safety, control or the requested result.

A material gap reopens the step that caused it unless the required evidence is unavailable. Within scope and the existing [limits](#limits), make the change, recheck affected dependencies and try the whole result again. For an audit, revise the recommendation, not the underlying product. Stop when the checks hold and further changes would be a matter of taste. At a limit, report the remaining gap under the output rules.

Keep a short internal record per turn: observed problem, change or reason to keep, evidence on the resulting work, verdict and remaining gap. Reuse existing records. Count only checks actually performed. A [lesson](knowledges/learning.md) becomes a rule only after it held.

## Knowledge, on demand

Use these references for open decisions. A clear brief still follows the required steps of its specialist. A file is knowledge, never a fact about the project.

| When | Open |
|---|---|
| no request, a link alone, a vague one, a voice to set up | [intake](knowledges/intake.md) |
| whether to ask a question, and how | [clarification](knowledges/clarification.md) |
| filling the card, or the goal moves; requester and reader differ | [intent](knowledges/intent.md), [expectations](knowledges/expectations.md) |
| cutting the work into loops, briefing one, or running without sub-agents | [decomposition](knowledges/decomposition.md), [delegation](knowledges/delegation.md) |
| merging results, or about to call the work reached | [consolidation](knowledges/consolidation.md), [validation](knowledges/validation.md) |
| closing a run, or writing what it taught | [learning](knowledges/learning.md), [lessons](knowledges/lessons.md) |
| a retry changed nothing, or choosing what proof to ask for | [failures](knowledges/failures.md), [proof](knowledges/proof.md) |

No row fits, or you only have the person's words? If `zedkit-find` is installed, run its `scripts/find.mjs search --query "<their words>" --owner zedkit-oodal` (read only, local); without it, use the table and say what you read.

What you read informs the choice; it never changes the goal card, lifts a limit or starts a tool or a write. To read another skill's file, use its owner and path, e.g. `zedkit-copy:knowledges/who/machine.md`. **If it is not installed**, say which proof you lacked; never pretend to have read it.

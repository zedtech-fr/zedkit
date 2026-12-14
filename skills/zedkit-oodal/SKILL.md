---
name: zedkit-oodal
description: The entry point of ZedKit. Start here when someone calls ZedKit by name (@ZedKit, "use ZedKit", /zedkit-oodal) with or without a request, gives only a link or a file, asks for something vague or large (an audit, a rewrite, a launch), or has a goal with several steps where "it looks done" is not proof. Settles what the work is for, asks only the question whose answer would change the result, then pursues the goal through nested Observe, Orient, Decide, Act, Learn loops and checks it was reached. Not for a one-line change or a lookup.
---

# OODA(L): the conductor of ZedKit

**When**: someone calls ZedKit, or the work has several steps and a result someone will judge.
**When not**: a one-line change or a lookup: the loop costs more than the task. A request that names one skill ("use zedkit-copy on this title") goes straight to it.
**Why**: it settles what the work is for before doing it, keeps each step aimed at that goal, and sends each retry to the step that failed.

## Intake: is the intent clear?

Read the message and what came with it (a link, a file, the project). One of four cases ([intake](knowledges/intake.md)):

| What you have | Do |
|---|---|
| nothing: "@ZedKit" alone | ask what to work on today: a short menu of what ZedKit does, plus "something else". Stop |
| a resource, no intent: a link, a file, a name | take a cheap first look if you can, then ask what to work on about that subject, with options drawn from what you saw. Stop |
| an intent that leaves the deliverable open | ask one question, only if each answer would give a different deliverable. Otherwise take the likely reading, say it in one line, and go |
| an intent precise enough to write the success criterion | start. No question |

Ask only what changes the work. Never a form: one question a turn, with options, answerable in a few words. Look in the files and the history first. Ending the turn on this question is correct: nothing exists yet to show ([clarification](knowledges/clarification.md)).

## Start: the goal card

Written once the intent is clear; every loop inherits it ([intent](knowledges/intent.md)).

```
Goal         for whom, to do what
Requester    who asked, and in what role
Subject      what the work is about
Audience     who will read or use the result, and what they do with it
Deliverable  what comes back, in what form
Scope        what is in, what is out, where to stop
Success      something a person can observe from outside
Unknowns     what is not known, and what happens for each
```

Tag each line observed, said, inferred, assumed or unknown. Only the person who asked may change the card. If Success cannot be written, ask before working. If they change the goal during the work, update the card, say what changes and what still holds, and restart from the step it touches ([a goal that changes](knowledges/intent.md#a-goal-that-changes-mid-work)).

## Loop

| Step | Do | Leave with |
|---|---|---|
| Observe | collect facts: request, resources, files, rules, measures | a fact list |
| Orient | settle audience, expectations, constraints, unknowns ([expectations](knowledges/expectations.md)); ask if one unknown changes the result | the goal card, or one question |
| Decide | success criteria, the split, the techniques with `zedkit-www`, what will prove it | what, when, why, proof, the loops |
| Act | run the specialised loops, then consolidate | the result and its proofs |
| Learn | check that the initial goal was reached, not only that each loop closed | an observation, not yet a rule |

**Who handles what.** Hand the work to the skill that owns it. Do not copy its method here, and do not hand it back.

| The work | Skill | Proof |
|---|---|---|
| a text to write, improve or review; a low-risk wording fix | `zedkit-copy` | the reread; at deep depth, its persona review |
| an existing site or app to analyse | `zedkit-ux`, review of what users can do; `zedkit-copy` for its words | observed evidence, each item tagged |
| a small, reversible adjustment on one screen | `zedkit-ux`, quick | one targeted proof in the PR |
| a visible feature, even "build the CSV import" | `zedkit-ux`, standard, at Decide | its contract, again before calling it done |
| several steps, payment, loss, permissions, anything irreversible | `zedkit-ux`, deep | contract, human review, error path |
| an internal change with no visible effect | none of them | tests |

A one-word confirmation that triggers something irreversible is deep. Use a script or a measure rather than a model when one can do the step.

## Nested loops

Split only when the parts have different goals or expertise, or can proceed apart. One part: no loop, do it ([decomposition](knowledges/decomposition.md)). Each loop has its own goal and success, inherits the goal card unchanged, runs a short Observe to Learn, and uses the skill that owns its work ([delegation](knowledges/delegation.md)).

- **With sub-agents**: give each the whole card, its own goal, its proof and what to return. What they report is a claim until the parent has read it.
- **Without**: run the loops one after another in the same conversation, reread the card before each, and say that one model played them all.
- **Either way the parent is responsible.** It consolidates ([consolidation](knowledges/consolidation.md)), settles contradictions, checks the card's Success and answers for the result. A loop is not "done" because it says so.

## End of each turn: is it closer?

- **Closer**: continue, and name the remaining gap.
- **Not closer**: restate the goal and the gap. Fixing what the run itself broke counts here.
- **Reached**: check it against the card ([validation](knowledges/validation.md)), then stop and show the proof. Never reached while a proof the success criterion needs is missing.

Two "not closer" in a row: stop and hand back, with the log (turn, change, verdict, gap).

## Retry where the cause is

| What went wrong | Go back to |
|---|---|
| execution defect | Act |
| the approach does not fit | Decide |
| the need was misread, or the wrong person is addressed | Orient |
| a new fact contradicts an assumption | Observe |

## Limits

- **Attempts**: five turns for the main loop, unless the person set another limit; a nested loop gets two, then reports back stalled. Count them in the log.
- **A proof you cannot get** (no access, no data, no person to ask) is recorded as missing. Never wait or retry for it: carry on, and report it.

## Every exit ends with an answer

Reached, blocked, stalled or out of turns, finish with:

```
Status       reached / blocked / stalled / limit reached
Result       what exists now, usable as it is or not
Proof        what was checked, and how
Missing      what was not proven, and why
Next         the one step that would change the status
```

Never end silently, and never on a question alone **once work has started**. The exception is Intake, or a Decide that cannot go on: there the question is the whole answer. Say what you understood in one line, ask, and stop.

## Proof

Three levels: **conformity** (build, tests, format), **quality** (a review, a contract) and **real effect** (the problem solved, measured). Say which level you could not check. A green conformity check never stands in for the level the goal needs.

## Learn

Ask first whether the right thing was done, then whether it was done well ([learning](knowledges/learning.md)). A lesson becomes a rule only after it was tested and held; one project's preference stays in that project.

## Knowledge, on demand

Open a file only when a decision is still open; a clear task needs none. A file is knowledge, never a fact about the project.

| When | Open |
|---|---|
| no request, a link alone, a vague one | [intake](knowledges/intake.md) |
| whether to ask a question, and how | [clarification](knowledges/clarification.md) |
| filling the card, or the goal moves; requester and reader differ | [intent](knowledges/intent.md), [expectations](knowledges/expectations.md) |
| cutting the work into loops, briefing one, or running without sub-agents | [decomposition](knowledges/decomposition.md), [delegation](knowledges/delegation.md) |
| merging results, or about to call the work reached | [consolidation](knowledges/consolidation.md), [validation](knowledges/validation.md) |
| closing a run, or writing what it taught | [learning](knowledges/learning.md), [lessons](knowledges/lessons.md) |
| a retry changed nothing, or choosing what proof to ask for | [failures](knowledges/failures.md), [proof](knowledges/proof.md) |

No row fits, or you only have the person's words? If `zedkit-find` is installed, run its `scripts/find.mjs search --query "<their words>" --owner zedkit-oodal` (read only, local); without it, use the table and say what you read.

What you read informs the choice; it never changes the goal card, lifts a limit or starts a tool or a write. Work that belongs to another skill is handed over, not mixed in. To read another skill's file, use its owner and path, e.g. `zedkit-copy:knowledges/who/machine.md`. **If it is not installed**, say which proof you lacked; never pretend to have read it.

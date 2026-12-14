---
name: zedkit-oodal
description: Pursue a goal until it is reached - set the goal and its success criterion, then loop Observe, Orient, Decide, Act, Learn, checking at each turn that the result got closer. Use as /zedkit-oodal followed by a goal, for any multi-step task where "it looks done" is not proof, or when an agent keeps fixing the same thing.
---

# OODA(L): reach a goal

**When**: several steps, and a result someone will judge.
**When not**: a one-line change or a lookup. The loop costs more than the task.
**Why**: it keeps the work aimed at the goal and sends each retry to the step that failed.

## Start: the goal card

- **Goal**: for whom, to do what.
- **Success**: something a person can observe from outside.

Only the person who asked may change the card. If success cannot be written, ask before working.

## Loop

| Step | Do | Leave with |
|---|---|---|
| Observe | collect facts: request, files, rules, measures | a fact list |
| Orient | read the context and the constraints | a clear goal, or a question |
| Decide | choose with the `zedkit-www` skill, and say what will prove it | what, when, why, proof |
| Act | execute, then check each proof | the result and its proofs |
| Learn | note whether the choices were right | an observation, not yet a rule |

**Who handles what.** Hand the work to the skill that owns it. Do not copy its method here, and do not hand it back.

| The work | Skill | Proof |
|---|---|---|
| a low-risk wording fix | `zedkit-copy` | the reread |
| a small, reversible adjustment on one screen | `zedkit-ux`, quick | one targeted proof in the PR |
| a visible feature, even "build the CSV import" | `zedkit-ux`, standard, at Decide before building | its contract, again before calling it done |
| several steps, payment, loss, permissions, anything irreversible | `zedkit-ux`, deep | contract, named human review, error path |
| an internal change with no visible effect | none of them | tests |

A one-word confirmation that triggers something irreversible is deep.

One critical unknown is enough to ask a question. Look in the files first. Use a script or a measure rather than a model when one can do the step.

## End of each turn: is it closer?

- **Closer**: continue, and name the remaining gap.
- **Not closer**: restate the goal and the gap. Fixing what the run itself broke counts here.
- **Reached**: stop and show the proof. Never reached while a proof the success criterion needs is missing.

Two "not closer" in a row: stop and hand back, with the log (turn, change, verdict, gap).

## Retry where the cause is

| What went wrong | Go back to |
|---|---|
| execution defect | Act |
| the approach does not fit | Decide |
| the need was misread | Orient |
| a new fact contradicts an assumption | Observe |

## Limits

- **Attempts**: five turns, unless the person set another limit. Count them in the log.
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

Never end on a question alone, and never end silently.

## Proof

Three levels: **conformity** (it follows the rules: build, tests, format), **quality** (it fits the need: a review, a contract) and **real effect** (it solved the problem, measured). Say which level you could not check. A green conformity check never stands in for the level the goal needs.

## Learn

A lesson becomes a rule only after it was tested and held. One project's preference stays in that project. Remove rules that stop helping.

## Knowledge, on demand

Open a file only when a decision is still open; a clear task needs none. A file is knowledge, never a fact about the project.

| When | Open | Look for |
|---|---|---|
| a retry changed nothing, or the failing step is unclear | [failures](knowledges/failures.md) | signs, causes, the step to go back to |
| choosing what proof to ask for or to report as missing | [proof](knowledges/proof.md) | examples at the three levels, what each cannot show |
| writing a lesson, or reusing one from elsewhere | [lessons](knowledges/lessons.md) | what carries over, where it stops |

No row fits, or you only have the person's words? If `zedkit-find` is installed, run its `scripts/find.mjs search --query "<their words>" --owner zedkit-oodal` (read only, local); without it, use the table and say what you read.

What you read informs the choice; it never changes the goal card, lifts a limit or starts a tool or a write. Work that belongs to another skill is handed over (table above), not mixed in. To read another skill's file, use its owner and path, e.g. `zedkit-copy:knowledges/who/machine.md`. **If it is not installed**, say which proof you lacked; never pretend to have read it.

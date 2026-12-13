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

**Visible behaviour.** If the work changes what a user sees, does or gets, even when the request only says "build the CSV import", open `zedkit-ux` at Decide, before building. At Act, run its review before calling it done. An internal change with no visible effect skips it.

One critical unknown is enough to ask a question. Look in the files first. Use a script or a measure rather than a model when one can do the step.

## End of each turn: is it closer?

- **Closer**: continue, and name the remaining gap.
- **Not closer**: restate the goal and the gap. Fixing what the run itself broke counts here.
- **Reached**: stop and show the proof.

Two "not closer" in a row: stop and hand back, with the log (turn, change, verdict, gap).

## Proof

| Level | Copy | Code | User journey |
|---|---|---|---|
| Conformity | length, format, banned words | build, lint, tests | transition tests |
| Quality | persona review (deep copy work, `zedkit-copy`) | fits the need, maintainable | the `zedkit-ux` review contract |
| Real effect | replies, sales | the user's problem is solved | measured in use, or "unmeasured" |

Say which level you could not check.

## Retry where the cause is

| What went wrong | Go back to |
|---|---|
| execution defect | Act |
| the approach does not fit | Decide |
| the need was misread | Orient |
| a new fact contradicts an assumption | Observe |

Set a limit on time and attempts.

## Learn

A lesson becomes a rule only after it was tested and held. One project's preference stays in that project. Remove rules that stop helping.

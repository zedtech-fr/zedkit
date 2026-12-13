# Criteria and proof: what the contract asks, and why

The contract's fields, statuses and verdicts are in [the contract](../../references/contract.md). This file explains what each check protects and what proof can and cannot show. The examples are invented.

## The eight checks

Each check catches a different false green. A pass on one says nothing about the others.

### Entry
<!-- aliases: entrée; premier contact -->
**Asks.** Do they know what to do, starting from the state they really arrive in?
**A false green:** tested from a fresh account only, while most people arrive from a link or with data already there.
**Evidence that counts:** a run from each real arrival state, deep link included.

### Value
**Asks.** Do they get the result with only the requests it needs?
**A false green:** "the import works", but it needs five fields nobody has to hand.
**Evidence that counts:** a run that reaches the first value with the data a person really has.

### Progress
**Asks.** Does the screen show what is true, what is unknown and what is left?
**A false green:** three steps ticked at once, or "Saved" shown before the server answers.
**Evidence that counts:** a run that watches the screen during the wait, including a slow connection.

### Control
**Asks.** Can they correct, refuse, leave, see the consequences and keep the upper hand?
**A false green:** a suggestion counted as validated, or a refusal that takes three screens.
**Evidence that counts:** a run where the person corrects a suggestion and the correction survives a recalculation.

### Recovery
<!-- aliases: reprise après erreur; récupération; erreur ou répétition -->
**Asks.** Does an error or a repeated action keep their work and avoid doing it twice?
**A false green:** the happy path passes, but a timeout duplicates the draft.
**Evidence that counts:** a test that repeats the action and one that loses the answer.

### Continuity
<!-- aliases: continuité; fermer et rouvrir -->
**Asks.** Do closing and resuming do exactly what was announced?
**A false green:** "Draft saved" appears, and reopening shows the previous version.
**Evidence that counts:** close, reopen, and compare what is there with what was announced.

### Access
<!-- aliases: accessibilité; mode d'accès -->
**Asks.** Does the critical path, fallback included, work with the access modes it needs?
**A false green:** the main button works with a mouse; the fallback path needs one.
**Evidence that counts:** a run of the critical path with the keyboard and with the other modes the audience uses.

### Return
**Asks.** If the need comes back, does returning give a real advantage, under their control?
**A false green:** a reminder to come back, for a task people do once.
**Evidence that counts:** the event in their life that justifies the return; for a one-off task, an `na` with its reason.

## Why `na` needs a reason

A check that does not apply is still a line, so nobody can drop a check silently. It carries a reason and no evidence, because evidence on a check that does not apply proves nothing. Four checks always apply to a human journey: entry, value, control and access.

## Three levels of proof

| Level | Accepted evidence | What it does not show |
|---|---|---|
| behaviour | `test`: a transition, the data and what is rendered; a reproduced failure or resumption | that anyone understands what to do next |
| journey | `run` on the target surfaces, failure branches included; `review` by a named role; `observation` of representative people | how a population behaves |
| effect | `field`: a defined population and period, a protocol, its limits | nothing before release: write "unmeasured" |

`simulation` and `expert` evidence help find problems. On their own they never make a pass.

## Why the verdict is derived

A declared verdict can be wrong without anyone lying: a line says "pass" because the unit tests pass, and nobody looked at the screen. The script ignores what the file declares and derives the verdict from the evidence, so a false green shows as `UNVERIFIED`. See [a false green](../../assets/quote-import.false-green.json).

## What the script cannot see

It reads the file, not the product. A reference can point to a test that proves nothing, and an observation can be wrong. So a person opens each reference and reproduces at least one promise themselves. `READY FOR REVIEW` is not a human review, and "UX validated" is never written.

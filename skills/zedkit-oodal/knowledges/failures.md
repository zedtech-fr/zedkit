# Failures: why a loop does not close

Patterns seen when a goal does not get reached. They help you read your own log. Whether one applies here is a fact to find in the log, not something this file can tell you.

## Same fix, same failure
<!-- aliases: stuck; loop; repeated attempts; boucle; bloqué; même correction -->

**Sign.** Two turns in a row touch the same place and the verdict does not move.

**Cause.** The retry went back to Act, but the fault is upstream: the approach does not fit, the need was misread, or an assumption is false.

**Do.** Name the cause (see "Telling the causes apart") and go back to that step, not to Act.

**Example.** A test keeps failing after three patches. Reading it shows it checks a behaviour nobody asked for: the need was misread, so go back to Orient.

**Limit.** A first failure is usually an execution slip. Going back to Orient after one failed run costs more than one more try in Act.

## Telling the causes apart
<!-- aliases: distinguer les causes; diagnostic d'un échec; cause de l'échec -->

The step to go back to is in the retry table of `SKILL.md`. These are the signs that point to each cause.

| Cause | A sign in the log |
|---|---|
| execution defect | the plan held, one step was done wrong |
| the approach does not fit | the work is correct but the proof does not move |
| the need was misread | the person's words and the result describe two different things |
| a new fact contradicts an assumption | a file, a measure or an answer says otherwise |

## Green, but not the goal
<!-- aliases: tests pass; false green; faux vert; tout passe -->

**Sign.** Every check passes and nobody can say the person's problem is solved.

**Cause.** The checks that ran are conformity checks; the success criterion needs quality or real effect.

**Do.** Name the level that ran and the level that did not. Record the missing proof; do not call the goal reached.

**Example.** The code compiles and the tests pass, but nobody tested resuming after an interruption. The answer is not "ready": status blocked or limit reached, with "resumption untested" under Missing and the test to run under Next.

## The goal that moved
<!-- aliases: objectif qui bouge; cible déplacée; succès redéfini -->

**Sign.** The success sentence in turn 4 differs from the one in turn 1, and it is easier to meet.

**Cause.** The criterion was bent to fit the result. Only the person who asked may change the goal card.

**Do.** Restore the original criterion, show the gap, and ask if a change is wanted.

## A retry for a proof you cannot get
<!-- aliases: demande d'accès répétée; réessayer en vain -->

**Sign.** The same access request, data pull or question is repeated.

**Cause.** The proof depends on something outside the run: no access, no data, nobody to ask.

**Do.** Record it as missing, carry on with what can be proven, and report it in the final answer.

## Fixing what the run broke
<!-- aliases: régression; effet de bord -->

**Sign.** A turn ends with the same number of failing checks as it started with, but different ones.

**Cause.** The change broke something that worked.

**Do.** Count the turn as not closer. Two in a row means stop and hand back, with the log.

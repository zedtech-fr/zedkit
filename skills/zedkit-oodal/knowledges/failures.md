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

## A limit rules out the answer
<!-- aliases: l'outil empêche; le format empêche; consigne qui bloque; tool limit -->

**Sign.** The result barely moved, and the notes hold a sentence such as "not possible here", "the format does not allow it" or "kept because the tool cannot".

**Cause.** A tool, a format, a brief or an instruction rules out the good answer. The work was done well inside a box nobody questioned.

**Do.** Before Act, list what the tool, the format and the brief forbid, and ask whether the goal survives it. If it does not, lift the limit when it is yours to lift, or put it in the first sentence of the report: "This cannot get shorter while the form asks one question per page." A limit left in the notes reaches nobody.

**Example.** A form tool shows one question per page. Three rewrites go from nine pages to eight. The fault is the tool, found in one line of the notes; with several questions per page, the same writer needs two.

## The case is fixed, the cause is not
<!-- aliases: corriger la cause; cause racine; rustine; correctif ponctuel; root cause; one-off fix -->

**Sign.** The example that failed now passes, and the fix names that example.

**Cause.** The symptom was repaired. What let it happen is still there: a missing rule, a missing check, or a person who was not told.

**Do.** Ask three questions. What allowed it? Which check should have caught it? Where else can it happen? Fix the first, add the second, then try a case nobody used to write the fix. If only the original example improves, start again.

**Limit.** One failure can be bad luck. Look for the second case before writing a rule for everyone.

## The gain came from somewhere else
<!-- aliases: attribution; comparaison faussée; contexte partagé; étanche; isolation des contextes; témoin; sans méthode; control run; contaminated comparison -->

**Sign.** Every version improves at once, including the ones you did not touch.

**Cause.** Something shared changed: the tool, the brief, the model, or information that reached all of them. Separate agents are not sealed by being separate: they can inherit memory, project notes, installed skills or the conversation.

**Do.** Change one thing at a time. Run the same task with no method at all, twice or more, and compare with that. Read the whole request each writer received, not the part you wrote. Credit the method only with what is left once the control is taken away.

**Example.** After a new release, two rival methods both cut a form from nine pages to two. The version with no method does nearly as well: the new form tool did most of it.

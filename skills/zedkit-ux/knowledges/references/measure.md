# Measure: with real people, then in use

Nothing here gives a universal threshold. Fix the population, the window, the baseline and the decision rule before the test. If the volume or the method cannot conclude, keep the doubt.

## A task test
<!-- aliases: usabilité; séance d'observation -->

Give a neutral task without saying how to do it, and include a trap. One person explains, another observes.

> Prepare a quote with this file. Check that the amounts suit you. You have to stop halfway. Come back and find your work.

The file holds one column that the product will match wrongly. Note the help needed, whether the result is exact, the hesitations, any lost work, and what they think was saved.

## First value
<!-- aliases: première valeur; premier résultat obtenu; moment de valeur; activation -->

Define it as an event with a success condition. For a quote import: a usable preview after the needed data was checked. An open screen is not first value.

## Five measures
<!-- aliases: metrics; KPI; indicators; mesurer; indicateurs; activation; après la mise en production -->

| Measure | Counted as |
|---|---|
| activation | eligible people or journeys that reach first value in the window, over eligible entries, with the same unit and stated exclusions |
| effort | time to first value, as a distribution, for those who get there, plus failures, abandons, re-entries, corrections and help requests |
| resumption | among interrupted eligible tasks, those resumed without loss and finished; a new visit is not a resumption |
| useful return | among activated people with the time and a reason to repeat the task, those who get a second real result in a cycle that fits the need; not for one-off services |
| guardrails | final errors, false validations, refusals made hard, accidental cancellations, complaints, reminders switched off |

For a transaction, measure from the same entry to confirmed completion, including load, waiting and retries. Compare the median and 90th percentile of completion times alongside the fraction of eligible starts completed, errors and abandonments. If slower users drop out, the median can improve while fewer succeed. Without timing data, report observable work removed and leave elapsed time unmeasured.

A rise in sign-ups never hides a worse guardrail.

Measure only what is justified: no document contents, tokens, raw personal fields or hidden identifiers. Keep a manual path without individual tracking.

*Evidence: [Rodden, Hutchinson and Fu (2010), HEART](https://research.google/pubs/pub36299/): go from goals to signals to metrics, normalise raw counts, and combine metrics with research. A short-term gain can cost users over time.*

## Activation by cohort
<!-- aliases: cohortes; activation par cohorte; rétention; les gens s'inscrivent et ne reviennent pas; cohort analysis; signup cohort -->

Read activation and return by the week people arrived, never as one average across everyone. A cohort is the people who entered in the same week, followed for the same number of days.

```txt
Arrived      | entered | reached first value by day 7 | second real result by day 30
week of 3 Mar | 120     | 54 (45%)                     | 22 of 54
week of 10 Mar| 96      | 31 (32%)                     | 9 of 31  ← the week the form gained a field
```

Compare cohorts of the same age only. Check who actually saw each version. A weekly average can include people who never saw the change. Small cohorts move a lot by chance: say how many people each holds before reading a gap. The table above is fictional.

**When the average reverses the story.** In two fictional weeks with equal follow-up, mobile activation rises from 10/200 to 48/800 (5% to 6%). Desktop rises from 120/800 to 32/200 (15% to 16%). Overall activation falls from 130/1,000 to 80/1,000. With the original device mix, week two would read 20% × 6% + 80% × 16% = 14%. Keep the real 8% in the report. The mix explains the reversal. Neither comparison proves a design effect. Check acquisition sources and comparable exposure before rewriting the page.

## A hypothesis you can lose
<!-- aliases: hypothèse réfutable; critère d'échec -->

Write it so that a result can prove it wrong.

```
Variants   A: the person maps every column. B: they review explicit suggestions and fix the wrong ones.
Same       features, test data, ambiguous cases included
Observe    time to a correct preview, correct previews without help, silent errors
Decide     B is better only if silent errors do not rise
Give up    pre-filling ambiguous fields if the risk is too high
```

Faster confirmations with more silent errors disprove "a better experience". This is a protocol. It has no results yet.

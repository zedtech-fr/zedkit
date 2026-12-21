# Measure what was sent, decided before looking

A real test of copy or of a page is written down before it starts: what it should change, by how much, how many people it needs, what must not get worse, and what will be done with each outcome. Read the result once, at the planned size, in words that do not claim more than one test shows. Real exposures and actions only; a figure from simulated readers is never a result here. Examples are fictional.

## Write the test before it starts
<!-- aliases: plan de test; protocole de test A/B; hypothèse de test; préparer un test A/B; test plan; pre-registration; pré-enregistrer -->

```txt
Change:      [the one thing that differs between A and B]
Hypothesis:  [B gets more of the primary action because…]
Primary:     [one action, counted the same way for both]
Worth it at: [the smallest gap that would change what you do, e.g. 1.5% → 2%]
Size:        [exposures per variant, computed from the line above]
Duration:    [whole weeks, enough to reach the size]
Guardrails:  [what must not get worse: refunds, unsubscribes, complaints, support requests]
Decide:      B wins → [action] · no gap → [action] · B loses or a guardrail breaks → [action]
```

Write it, date it, and keep it where the result will be read. A plan written after the result is a story, not a test.

## Size it before launch
<!-- aliases: taille d'échantillon; combien de visiteurs pour un test; nombre de visiteurs nécessaire; sample size; puissance statistique -->

Compute the exposures per variant from today's rate and the smallest gap worth acting on, before any traffic is sent:

```bash
node <skill folder>/scripts/ab-verdict.mjs --plan 1.5 2
```

If the traffic cannot reach that size in a reasonable time, test a bigger change, measure an action that happens more often, or decide without a test and say so. A test that cannot reach its size is stated as unable to conclude before it starts.

## Guardrails
<!-- aliases: garde-fous; métrique de garde-fou; indicateurs à surveiller; guardrail metrics -->

A win on the primary action that breaks a guardrail is not a win. Choose two or three guardrails that would reveal a cost the primary action hides: more orders but more refunds, more sign-ups but more unsubscribes, more replies but more complaints. Write their limit in the plan. They are the only thing checked before the planned size, and only for harm.

## Do not peek and stop
<!-- aliases: peeking; résultat intermédiaire d'un A/B; stopper un A/B trop tôt; early stopping; stop an A/B test early -->

Read the result once, when each variant has reached the planned size. Stopping the first time a gap looks significant makes chance look like proof: checked often enough, two identical variants will "win" at some point. Give the planned size to the script so an early look says so:

```bash
node <skill folder>/scripts/ab-verdict.mjs 1000 30 1000 52 --planned 2500
```

Without `--planned`, the script describes the data only. It cannot verify when you set the target. Count each independently assigned person once, with the same follow-up window. Repeated votes from the same person, paired ratings of A and B or picking the best of many comparisons need a different analysis.

Changing the size, the primary action or the end date during the test is a new test, written down as such.

## Say what one test shows
<!-- aliases: interpréter un test A/B; lire un résultat de test; p-value; significatif; verdict d'un test; résultat non concluant; inconclusive -->

Check allocation, eligibility, the full outcome window, the minimum useful effect and the guardrails before acting. The script estimates the absolute gap with a 95% Newcombe interval using Wilson limits. It tests equal rates separately with Fisher’s exact test or a two-sided z-test. These methods can disagree near the threshold. Report the uncertainty and follow the plan.

- ❌ "Proven: questions in subject lines increase opens by 73%."
- ✅ "B is at 5.2% against 3.0% for A (gap +2.2 points, 95% interval +0.46 to +3.99). Only 1,000 per group of the planned 2,500. Check for harm and keep the original stopping rule."
- ❌ "No difference: the subject line does not matter."
- ✅ "Inconclusive: 380 sends per variant, far below the 2,500 planned. No conclusion."

Give the rates, the interval of the gap and the size, never the relative lift alone. If the plan is incomplete, report what is missing. Replicate on another audience or period before generalising. Keep [dated proof](brand.md#dated-proof) with its scope.

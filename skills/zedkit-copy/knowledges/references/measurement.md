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

Changing the size, the primary action or the end date during the test is a new test, written down as such.

## Say what one test shows
<!-- aliases: interpréter un test A/B; lire un résultat de test; p-value; significatif; verdict d'un test; résultat non concluant; inconclusive -->

One test with p below 0.05 shows a gap unlikely under equal variants, in that audience, that period, for that change. It does not prove a law.

- ❌ "Proven: questions in subject lines increase opens by 73%."
- ✅ "B won this test (5.2% against 3.0%, gap 0.5 to 3.9 points, p = 0.017). Next: repeat it on the next send."
- ❌ "No difference: the subject line does not matter."
- ✅ "Inconclusive: 380 sends per variant, far below the 2,500 planned. No conclusion."

Give the rates, the interval of the gap and the size, never the relative lift alone. A small sample is stated as inconclusive, whatever its p-value. A result becomes a rule only after it holds again on another audience or period, and it goes into the [dated proof](brand.md#dated-proof) with its scope.

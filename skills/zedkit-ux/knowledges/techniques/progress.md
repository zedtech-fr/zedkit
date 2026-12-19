# Progress: show what is true

**Remove first.** A one-step task needs no progress bar. A long task that can be shortened needs fewer steps, not a better bar.

## First usable result
<!-- aliases: promesse du bouton; étapes restantes; accès immédiat; résultat après inscription; instant access; signup steps; button promise -->
Name what the next click delivers and make any remaining work or wait clear before the person starts.

- ❌ "Open your first report" on the account form when connecting a data source is still required.
- ✅ "Create your account, then connect a data source to see your first report." Button on the account form: "Create account".
- ❌ "Download captions" starts transcription. The download appears on this page when processing finishes.
- ✅ "Start transcription". "You can download the captions here once they're ready."

**Use it when** signing up or starting a job could be mistaken for getting the result. **Not when** the promised result is already available. Optional setup can wait.

## Real milestones
<!-- aliases: progress bar; steps; barre de progression; étapes -->
Mark only what is done; name the remaining steps when the total is uncertain.

- ❌ 30% on arrival, to motivate.
- ✅ "File imported" ticked; "Check columns" and "Preview" still to do.
- ❌ A bar that moves at a steady pace whatever happens.
- ✅ "Checking 240 lines: 180 done."

**Use it when** the task has several steps or a wait. **Not when** it fits on one screen.

*Evidence: [Nunes and Drèze (2006)](https://econpapers.repec.org/RePEc:oup:jconrs:v:32:y:2006:i:4:p:504-512): an eight-step loyalty card shown as ten steps with two already done raised completion. That head start was artificial; here, only real progress may be shown.*

## Say what happened
<!-- aliases: saved; confirmation; enregistré; sauvegarde; message de succès; réponse du serveur -->
After each action, say whether it is done, running, partly done, saved locally or failed, and what comes next.

- ❌ "Saved!" before the server answered.
- ✅ "Saving…" then "Saved at 14:02", or "Not saved. Retry."
- ❌ A spinner that never ends after a timeout.
- ✅ "Still working after 30 s. Keep waiting, or cancel."

**Use it when** an action takes time or can fail. **Not when** the result is instant and visible on screen.

*Evidence: [WCAG 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG21/Understanding/status-messages): results, waits, progress and errors are announced by assistive technology without moving focus.*

## Explain the score
<!-- aliases: expliquer la note; note sur 100; score incompréhensible; contester un score; indicateur opaque -->
A score shows what it is made of, and the person can contest or correct it.

- ❌ "Risk: 72/100. Upgrade to see why."
- ✅ "72: three late payments last quarter. Wrong? Mark one as paid."
- ❌ "Your profile is 40% complete", to push an upgrade.
- ✅ "Add a phone number to receive text reminders."

**Use it when** a number drives a decision. **Not when** you cannot say how it is computed: then do not show it.

## A score that tells cases apart
<!-- aliases: score vérifiable; score identique pour tout le monde; même note pour tous; méthode de calcul; barème; verifiable score; scorecard -->
Build a score from observations the person can check, show the evidence beside each, and give the method in one click.

- ❌ Every visitor gets 47/100 and the same three tips.
- ✅ "You answered no to 'delivery fee shown before the cart'. That is 2 points of 12 on checkout. How it is computed."
- ❌ A question that does not apply counts as a zero.
- ✅ "No ads: this pillar is left out, and the score is out of 24 instead of 36."
- ❌ "Your shop scores 31: below the market."
- ✅ "Your shop scores 31 on these twelve checks. We have no market average yet."

Rule for the denominator: "not applicable" leaves the maximum; "I don't know" stays in it and scores zero. Scores with different denominators are not comparable: show the coverage beside the score. Twelve checks worth 3 points each, two not applicable, one "I don't know": "21 of 30; 9 of 10 applicable checks answered". A high score on few answers cannot pass for a full one. Run two very different cases before launch: if they score alike, the score measures the form, not the case. "Not applicable" and "I don't know" are different answers.

**Use it when** a questionnaire, audit or tool returns a number. **Not when** you lack the observations to justify it, or a simulated or invented average would stand in for a real benchmark.

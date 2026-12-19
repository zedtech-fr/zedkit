# Cold email: reaching the inbox, honestly, and reading the results

Words only work if the message arrives, and a campaign only teaches something if its results are read for what they are. This covers the sending setup, the honesty floor that is also a deliverability floor, which replies to count, and how to read small samples. Provider rules change: each one here carries the date it was checked. Not legal advice. Examples are fictional.

## Before the first send
<!-- aliases: délivrabilité; mails en spam; arriver en boîte de réception; domaine secondaire; SPF; DKIM; DMARC; authentification email; deliverability; emails going to spam -->

- **A secondary domain for prospecting**, close to the main one and clearly the same sender (a variant of the brand name, with a site that redirects to the main one), so a reputation problem cannot reach the domain that carries invoices and customer mail. It is not a disguise: the sender, the company and the address stay real.
- **Authentication, aligned**: SPF and DKIM set up for the sending domain, and a DMARC record published; the domain in the From line matches the one that is authenticated. The largest mailbox provider has required SPF, DKIM and a DMARC record of at least `p=none` from senders of more than 5,000 messages a day to its users since 1 February 2024, and asks every sender for SPF or DKIM (published sender guidelines, checked 2026-12-19). Set all three at any volume.
- **A slow start**: a new domain or mailbox sends a few messages a day and grows over weeks; a sudden volume reads as abuse.
- **A clean list**: addresses checked before sending, bounces removed at once, nobody added twice.
- **Watch complaints**: the same provider asks to keep the spam-complaint rate under 0.1% and never to reach 0.3% (checked 2026-12-19). A rising rate stops the campaign before the next send.

## Honest by construction
<!-- aliases: objet de mail trompeur; faux Re:; origine de l'adresse; désinscription dès le premier mail; prospection B2B légale; honest cold email -->

The rules that protect the reader also keep the domain alive: a message that feels like a trick gets reported.

- **The subject says what the message is.** No fake "Re:" or "Fwd:", no invented prior conversation, no subject that hides a sales message.
- **Where the address came from**, in one line: their site, a professional directory, an event.
- **A way out from the first message**: a plain line ("Reply 'no' and I will not write again") or a link, honoured at once and kept on a do-not-contact list. Marketing messages sent in volume also carry one-click unsubscribe in their headers.
- **In France and the EU, B2B**: the message relates to the person's job, the sender is identified, the opt-out works from the first message; consumers generally need prior consent ([legal floor](limits.md#legal-floor)).
- **No tracking pixel** unless the reader's consent covers it; read replies and clicks instead ([legal floor](limits.md#legal-floor)).

## Count positive replies
<!-- aliases: taux de réponse; réponses positives; combien de réponses; mesurer une campagne de prospection; reply rate; positive reply rate -->

Classify every reply before counting:

| Class | Example | Counts as |
|---|---|---|
| Positive | "Yes, send it." / "Can we talk Thursday?" | the result |
| Question | "What does it cost?" | engaged; answer it, count it apart |
| Not now | "Try again in March." | neither; note the date |
| No / remove me | "Not interested." | a refusal; never written to again |
| Automatic | out-of-office, bounce | excluded from the base |

The rate that decides is positive replies divided by messages delivered, not all replies divided by sent. Opens are not counted: privacy protections in mail clients open messages on their own, so an open rate no longer says who read. A campaign with many replies and many refusals is not a success.

## Small samples
<!-- aliases: test sur une campagne de prospection; quelle variante a gagné; échantillon trop petit; résultat non concluant prospection; cold email test; inconclusive -->

Cold campaigns are small: a few hundred messages give a few dozen replies at most, and a few positive ones. Read them for what they are.

- Plan the test before sending ([measurement](measurement.md#write-the-test-before-it-starts)): one change between variants, the primary count (positive replies), the size per variant.
- Use the script with the planned size: `node <skill folder>/scripts/ab-verdict.mjs DELIVERED_A POSITIVE_A DELIVERED_B POSITIVE_B --planned N`.
- Below that size, the result is stated as inconclusive, whatever the gap looks like.

- ❌ "Variant B won: 14 replies against 9."
- ✅ "B: 6 positive replies of 190 delivered; A: 4 of 195. Inconclusive at this size; a gap this size needs about 3,200 per variant."
- ❌ Changing the subject, the opening and the offer between A and B.
- ✅ Changing the subject only, and saying the conclusion holds for that change alone.

A pattern seen across several small campaigns, each read honestly, is worth more than one campaign read as a verdict.

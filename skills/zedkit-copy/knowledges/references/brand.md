# Write for someone, in someone's voice

Every example here is fictional: quotes, dates and figures are invented to show the shape.

The brand context is private: keep it in the person's own project, never in a public repository, and never in this kit. A copy task reads the parts it needs when the context exists (Copy, §2); none invents it when it does not.

```
brand/
  voice.md       register, sentence habits, what they never do (one example per rule)
  words.md       preferred words, words to question
  reader.md      the reader it is for, and the one it is not for
  objections.md  what stops a purchase, and the passage that answers it
  verbatim.md    the customers' exact words, with source, date and permission
  proof.md       each proof with its date, source, scope and when to check it again
  facts.md       offers, prices, conditions, permissions
  examples/      texts they liked, and two they did not
```

A line with no source is a hypothesis and is marked as one. A fact about the project comes from the project, never from this file.

## Where it lives
<!-- aliases: dossier brand; où ranger le contexte de marque; garder privé; gitignore; brand folder -->

In the person's project, in a folder their tools can read and nobody else can. If the project is a repository that is or may become public, add `brand/` to its `.gitignore` before the first file is written, and check the list of staged files before each commit (`git status`): a brand file in that list is removed before committing. Personal data in it follows the person's own retention rule.

## The voice
<!-- aliases: profil de voix; ton de voix; charte éditoriale; voice profile; tone of voice -->

Build it from five to ten texts they like and two they dislike. Ask only what the texts cannot show: what they will never promise, what must not be published. Record corrections; a correction made twice becomes a rule. Without a profile, write plainly and invent no biography or opinion.

## The reader it is for
<!-- aliases: client idéal; cible; persona; ICP; profil client idéal; à qui je vends; ideal customer; target reader -->

Describe one reader by what can be observed, not by demographics alone. Each line carries where it comes from.

```txt
Situation:   [what they run or do, at what size]                  source: [calls, orders, a form]
Trigger:     [the event that makes them look for a solution now]  source:
Job:         [what they want to have done, in their words]        source:
Tried:       [what they already tried, and why it fell short]     source:
Decides:     [who decides, who pays, who uses]                    source:
Reads:       [where they read, when, on what screen]              source:
```

A reader drawn from one conversation is marked "one case". Two readers who would need different first lines are two profiles: pick the one this piece is for.

## The reader it is not for
<!-- aliases: anti-persona; anti persona; qui n'est pas la cible; mauvais clients; mauvaise cible; disqualifier; who it is not for -->

Name who should not buy, and why, so the copy can say it ([say who it is not for](../techniques/persuade.md#say-who-it-is-not-for)).

```txt
Not for:  [situation]   because: [what would go wrong for them]   seen in: [a refund, a call, a churned account]
```

An exclusion is a service to that reader, never a pose. If nobody would be turned away, leave this section empty rather than inventing one.

## Objections
<!-- aliases: objections clients; freins à l'achat; ce qui bloque l'achat; doutes des clients; objection handling -->

One row per objection actually heard, with where it is answered and with what.

```txt
Objection (their words) | Heard in, date | Answered where | With what evidence | Still open?
"I don't have time to set it up." | call, 2026-03-04 | offer page, block 2 | setup measured at 20 minutes | no
```

An objection nobody voiced is a guess: test it before giving it a paragraph. An objection the offer cannot answer goes to the person, not into clever wording.

## Verbatim bank
<!-- aliases: verbatims; banque de verbatims; mots des clients; phrases exactes des clients; citations clients; voice of customer; customer quotes -->

The customers' exact words, kept apart from paraphrase, each with what may be done with it.

```txt
"Exact words"                         | Source            | Date       | Permission
"I send quotes the same evening now." | review, public    | 2026-02-11 | may be quoted with first name
"My problem was the button."          | support email     | 2026-03-02 | internal only: wording inspiration
```

Permission levels: may be quoted with name; may be quoted anonymously; internal only (to learn their vocabulary, never shown). A phrase moves up a level only with a dated agreement.

Words from support emails, calls or private messages are anonymised before they are kept: no name, address, order number or detail that identifies the person. Keep each line only as long as it serves; review the bank at least once a year and delete what no longer does. When someone withdraws an agreement, the phrase goes back to internal only the same day, and it is removed from every published page that quotes it.

## Dated proof
<!-- aliases: preuves datées; date des preuves; preuve périmée; vieux chiffres; proof freshness; dated evidence -->

Each proof carries the date it was true, its source, its scope and when to check it again.

```txt
Claim                         | True on    | Source             | Scope                   | Recheck by
"412 bikes serviced"          | 2025       | workshop ledger    | one shop, calendar year | 2026-01
"Setup takes 20 minutes"      | 2026-03-01 | 5 timed setups     | shops under 200 SKUs    | next release
```

In the copy, say the scope and the date when the reader would assume more ("in 2025, in our shop"). A proof past its recheck date is checked again before it is reused, or removed. A figure from simulated readers is never a proof here.

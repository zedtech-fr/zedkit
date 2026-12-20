# Panels: what counts as proof, and how much

Reference for the review in [review.md](../../review.md), which holds the steps.

## Proof by reader
<!-- aliases: preuve par lecteur; types de relecteurs -->

| Who | Proof before sending | Proof after |
|---|---|---|
| human | checklist plus simulation for deep copy and standard reviews asking new readers to act | replies, clicks, orders |
| agent | a fresh agent, no context, one task: does it do the right thing? | the task succeeds in real use |
| search engine | the target question is answered; the page is not blocked | impressions and clicks in Search Console |
| machine | parser, schema, build, tests | it runs in production |

## Panel sizes
<!-- aliases: taille du panel; combien de relecteurs; nombre de testeurs -->

Choose by the stakes of the original, including for audits. These are simulation targets. Give precedence to the highest applicable stakes.

| Stakes | Readers |
|---|---|
| a post, a message or other small request | 5 |
| a paid ad, an offer page | 15 to 30 |
| a launch, a large spend | 50 to 100 |

## Simulated readers for a single ad
<!-- aliases: panel d'audit; audit par panel; une seule version -->
One original ad, message or landing page is enough. Present it unchanged in its reading context. Mark unavailable visuals or destination pages unknown.

A targeted retest has its own denominator. Suppose 5 of 15 simulated readers left before the offer. If those 5 return and 3 would now click, the comparison is 0 of 5 versus 3 of 5, assuming none originally clicked. The other 10 reactions to the revision remain unknown.

## What each reader reports
<!-- aliases: retours des relecteurs -->

These are prompts for imagined reactions. No eye movements, elapsed time or recall have been measured.

| Moment | They say |
|---|---|
| 0 to 0.5 s | what the eye catches |
| 0.5 to 2 s | stop or scroll, and the first feeling |
| persuasive copy, before prompting for details | a scene, feeling or urge to try, what appeals or repels, the words behind it, or nothing |
| recognition, after the above | who they picture and what is theirs, or nobody; recorded apart from desire and intent |
| the other reading | any second meaning, image or judgement the words allow, who would take it and the cue behind it, or none |
| reading | expectations and doubts at each passage, any change from the previous emotion, the cue and motive involved |
| drop | the passage, missing detail or other cue where they leave, if identifiable |
| action | would they click or reply, and what stops them |
| a minute later | the word or picture that stays, or nothing |

## Choose by a blind read
<!-- aliases: choisir par le test; sélection à l'aveugle; plusieurs candidats; quel angle gagne; pick the winner; candidate selection -->

When three to five candidates rest on different reasons to care, readers choose, not the writer.

1. Strip every label. Shuffle the order. Include the original when one exists.
2. Use fresh readers who see nothing but the texts and the question the real reader will face (click, reply, book).
3. At least half the readers are the person the text is for, at the moment they would read it. The others (a sceptic, a careful reader) do not pick the winner: they flag a false, unsafe or second reading, and one such flag removes a candidate.
4. Each reader says what the first line alone is about, picks one text and points to the words that did it.
5. Deliver the text the target readers pick. On a tie with the original, the original stays. Keep the runner-up's best words only if they rest on a fact.

Report it as it is: simulated, the count of readers, the picks as counts. The pick is a selection aid. When real votes exist for earlier texts, compare them with what the simulated readers chose and say where they disagreed; where they disagree, the real votes win.

## Real people before sending
<!-- aliases: faire relire; tester avant d'envoyer -->

Five to ten people from the audience see one variant for five seconds, then answer: what was it about, what stayed, what would you do?

## What a simulated panel cannot show
<!-- aliases: panel simulé; limites des personas; relecteur artificiel -->

Simulated readers suggest possible friction. They agree with each other more than real people do, and a count of them is not a market. Report counts, never percentages, and label any figure from them as simulated. A simulated review never replaces a human review of a product journey.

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
One original ad, message or landing page is enough. Set the [panel size](#panel-sizes) from that original. Present it unchanged in its reading context. Mark unavailable visuals or destination pages unknown.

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

Use this for candidate selection. Respect the requested scope and panel size.

1. Freeze eligible texts. Include the exact original when supplied. If unsafe or unsupported, keep it only as a labelled baseline in private notes. Never shorten it to equalise lengths.
2. Hide provenance. Rotate order across fresh readers. Give everyone the same neutral situation and decision. Disclose shared context and simulations. Never call them independent blind evidence.
3. At least half the panel must represent the intended audience. Only their choices count. Investigate flags from any reader. Record the first choice, including “none”, **before** asking for explanations, interpretations or scores. Lock it before any reveal. Keep missing responses separate.
4. Still blind, ask what they expect to get and what happens next. Ask which words led them there. For a commitment, ask what they would owe and when. Compare with verified facts. Record uncertainty separately from a contradiction. To test unaided comprehension without clues from competing texts, give separate fresh readers one version each.
5. Keep the vote intact. Check a reported mismatch against the actual words and terms. A substantiated material misreading or unsafe promise blocks that version from shipping. If it led or tied for first, report the preference and the failure. Withhold the release decision. Fix within scope and retest with fresh readers. Never redistribute votes or promote the runner-up by default. If “none” leads or ties for first, revisit the obstacle. On a safe tie, keep a strong tied original or use the clearest supported answer. Label this an editorial decision. Deliver a clear eligible leader unchanged. An edit creates a new candidate.

**Example.** Of 12 target readers, 8 pick B, 3 pick A and 1 chooses neither. Five of B’s voters expect a £10 payment today. Checkout takes £120 upfront for the year. B led on preference. Hold release, make the annual charge visible at the decision and retest. The vote alone cannot tell us why B led or how many would buy.

Report target counts separately from other feedback when the format allows. Real votes on the same task and texts take precedence. For a performance comparison, use fresh readers outside selection and the same intact baseline. Selection votes cannot establish a lift.

## Real people before sending
<!-- aliases: faire relire; tester avant d'envoyer -->

Five to ten people from the audience see one variant for five seconds, then answer: what was it about, what stayed, what would you do?

## What a simulated panel cannot show
<!-- aliases: panel simulé; limites des personas; relecteur artificiel -->

Simulated readers suggest possible friction. They agree with each other more than real people do, and a count of them is not a market. Report counts, never percentages, and label any figure from them as simulated. A simulated review never replaces a human review of a product journey.

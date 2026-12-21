# Intent: the goal card, line by line

The card is what every loop draws on. It is short on purpose. A line you cannot complete is not a reason to invent it: write unknown. An actionable request does not wait for all eight lines: start with the unknowns tagged, and ask only for the one that changes the work.

## The eight lines
<!-- aliases: goal card; fiche d'objectif -->

| Line | Ask yourself | Typical tag |
|---|---|---|
| Goal | for whom, to do what? | said or inferred |
| Requester | who is asking, in what role, and how do they relate to the subject (owner, consultant, employee, unknown)? | said |
| Subject | what is the work about: a site, a text, a product, a team? | said |
| Audience | who will read or use the output, and what will they do with it? | inferred, often |
| Deliverable | what comes back: a list, a text, a plan, a review, code? In what form and size? | said or inferred |
| Scope | what is in, what is out, where to stop (a device, a journey, a date)? | said or assumed |
| Success | what could a person observe from outside to say it worked? | inferred, then confirmed |
| Unknowns | what do we not know, and what happens for each? | unknown |

Tags: **observed** (you saw it), **said** (the person said it), **inferred** (you read it from context), **assumed** (you chose it, and it could be wrong), **unknown**.

## A worked example
<!-- aliases: example goal card; exemple de fiche -->

```yaml
goal: find the frictions of the guest checkout
requester: external consultant
subject: shop.example
audience: the shop's e-commerce team
deliverable: prioritised recommendations
scope:
  device: mobile
  journey: guest checkout
  stop_before: payment
success:
  - frictions reproducible by someone else
  - observable evidence for each
  - recommendations the team can act on
  - hypotheses marked as hypotheses
unknowns:
  - real conversion data
  - the team's technical constraints
```

The fields are the contract; the format is yours. Keep the card in the conversation or the working file, where each loop can read it.

## Success must be observable
<!-- aliases: success criterion; critère de réussite -->

"A good analysis" is not a criterion. "Each friction can be reproduced by following these steps" is: someone else can check it. If you cannot write Success after reading the request, ask one question (see [clarification](clarification.md)); do not start with a vague one.

## A goal that changes mid-work
<!-- aliases: goal change; changement d'objectif; changed their mind -->

**Sign.** The person says "actually, ...", adds an aim or an audience, withdraws something, or corrects who it is for.

**Do.**

1. Say what changes, in one line, and whether it **adds** to what was there or **replaces** it. "And their director" adds an audience; "not the team, the director" replaces it. If it cannot be told, that is the one question.
2. Update the card. Only the person who asked may do it, and they just did. The latest instruction that applies wins over an earlier one.
3. A withdrawn permission is withdrawn everywhere: no loop keeps acting on it.
4. Keep the proof that still holds. Mark outputs the change made obsolete and drop them; stop branches that are now off topic; tell every loop already started.
5. Go back to the step the change touches: a new audience goes back to Orient; a new scope to Decide.

**Example.** The audience was "the shop's team", and the person adds "and I will present it to their director". The deliverable now needs a one-page summary. Orient again, keep the findings and their evidence, add the summary to the plan.

**Limit.** A reply to a question is not a change of goal: it fills the card. A change that makes Success easier to reach, made by anyone but the person, is a drift: see [failures](failures.md#the-goal-that-moved).

## Same request, different route
<!-- aliases: écart entre demande et objectif; challenger la demande; choisir les domaines pertinents; route by goal; audit the gap -->

The same brief can describe the requested output or a guess about how to get a result. The success condition tells them apart.

**“Get more people to vote.”** For research, the finish might be valid blind ballots from eligible readers. For acquisition, it might be first comparisons created by new participants within a week. Follow unique eligible invitees through vote, receipt and first creation. If ballots arrive but nobody sees the invitation to create, inspect the receipt before rewriting the invite. Test a separate optional invitation after the vote is locked. Protect vote completion and anonymity. Count creators per eligible invitee over the full week, with receipt views as a diagnostic only.

**“Rewrite the booking button.”** A first-time visitor chooses a service and reaches an empty calendar. Check actual availability against what the calendar shows. No inventory calls for a capacity decision. Missing available slots call for a build fix and a check after deployment. If slots are visible but people expect a charge just to view them, check the label and the next screen together. For a wording-only brief, deliver the supported wording and flag the remaining constraint. Only confirmed first bookings answer the larger question.

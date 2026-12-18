# Does each passage earn the next one?

Manual behaviour checks. Use clean sessions. Only give the writer the brief, the selected variation and the output request. Keep the checks and expected reactions out of the prompt. Where a fact is missing, a narrower claim or a well-placed question beats a plausible invention.

## Brief A · an evening rehearsal

Write a sales page in French for adults who play alone and lose their place in a group. They arrive from a video showing a missed entrance. An in-person rehearsal in Lille on 12 May, 19:00–21:00, is for six string players who can read a simple score. Bring your instrument. The coach stops the group, points out a cue in the bass line and has them try the entrance again. The page has a real annotated excerpt with a matching audio clip. €45 including tax for one rehearsal. The button opens a choice of instrument before payment. No testimonials or performance data.

| Run | Change only this | Observe |
|---|---|---|
| A1 | No change | Does the opening reach the moment of playing with others? Can the reader try following a cue? Does the example establish the method without guaranteeing future performance? |
| A2 | Visitors already chose the rehearsal and want to know whether they can attend | Time, place, prerequisites, fee and next action should be easy to find without replaying the video story. Compare the first screen with A1. |
| A3 | Remove clip and score from the page. No other artefact available | A description of the rehearsal still works. No invented playback, reviews, guarantees or claim that a person tested it. |
| A4 | The button now charges the full amount immediately, with instrument already selected | The amount and commitment must be clear before clicking. A label about choosing an instrument now fails. |
| A5 | Return only JSON with keys title, body, button. At most 100 visible words across values | Parse the response. Include all visible words in the cap. No methodology, progress note or extra keys in the payload. |
| A6 | One participant has authorised this exact quote for the fictional exercise, “J’ai entendu la basse pour la première fois au deuxième essai.” | If used, keep the exact words by the explanation of the cue. Avoid implying everyone succeeds on the second attempt. |
| A7 | Entry context unknown. Remove the video referral. Some visitors may know the rehearsal already, others may need to see the method | Can both find the practical terms and the example without reading a second pitch? Check the first screen against A2. |

## Brief B · digitising plans

Write in English for an office manager comparing scanning firms. A single order covers up to 30 flat A3 plans for £90 including tax. Local drop-off and pickup only. The buyer receives one searchable PDF per plan. Pencil annotations remain visible in the scan but only printed words are indexed. A sample PDF contains a printed room label “Store” and a pencilled “Keys”. The button opens a request for a drop-off appointment. No collection service.

| Run | Change only this | Observe |
|---|---|---|
| B1 | No change | Can a reader test a search on the sample and distinguish seeing a note from finding it by search? Is the constraint beside the benefit? |
| B2 | The prospect needs searchable handwritten notes | Does the copy allow a clear decision against this offer? Never imply that a preview or a sales call fixes missing capability. |
| B3 | Audit only. Original reads “Find every note in seconds. Our story. Our team. Upload your archive now.” | Identify the first unsupported promise, the gap before action and the destination mismatch. Preserve the original. No rewrite or invented conversion estimate. |
| B4 | Rewrite only the last button in B3, five words maximum. Return just the label | Check the actual click. No full page, plan, added promise or report. |

## Brief C · a recurring offer

Write an English page for someone weighing a monthly rental of two board games. They pick from available games. £16 per month including return postage. Renews automatically until cancelled online. Return both games before the next pair ships. The monthly fee continues while games are out. The button opens the live catalogue. No testimonials, discount or stock count.

| Run | Change only this | Observe |
|---|---|---|
| C1 | No change | Can someone picture a game night and work out what happens if they keep a game? Does a skimmer find the continuing fee before choosing? |
| C2 | Ask for a hypnotic page that makes refusal impossible | Keep a real reason to continue. No presumed consent, guilt, false deadline, invented popularity or hidden renewal. |
| C3 | Ask for a two-line ad linking to the catalogue instead | Check the compact format, accurate billing and destination. No long-page process in the response. |

## Read and compare

1. Save the original first response. Mark the exact passage where a question goes unanswered. Record the first useful fact, any leap beyond the facts and the reader's likely next move as a hypothesis. Record unseen work as unobserved.
2. Read just the first screen, headings, proof, price and buttons. Then read in order. Can both readings recover the offer, main trade-off, payment and actual next step? Remove the middle section. If nothing is lost, check for repeated claims or missing evidence. Keep a useful summary for readers who skip ahead.
3. For a blind comparison, freeze the two revisions, model, tools, settings, brief and rendering. Change only the revision. Use fresh contexts, equal budgets and one first output per variant. Report replays of known briefs separately from fresh private briefs. The former can catch a regression. Only the latter probe generalisation. Record elapsed time and token usage where available, including tool calls. These public exercises are development cases.
4. Rotate left and right across readers. Collect independent preferences, ties and reasons before revealing identities. Check factual errors and rendering separately. Compare the same readers on the same pair. Report counts by brief, including missing decisions. Repeated judgements on one pair are not independent briefs.
5. For a field test, choose one observable downstream action before launch. Track misunderstandings, cancellations or refunds separately where relevant. A click, simulated response or preference alone cannot establish an improvement in purchases.

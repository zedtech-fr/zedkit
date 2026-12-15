# Long writing and multi-step work

All cases are fictional. Use a fresh chat per case and pin the same model and ZedKit revision. Supply only the request and its stated materials. Save the first output before scoring. Record pass, fail or unobserved against each check with a passage or execution event. No keyword assertions.

Use visible milestones, saved deliverables or tool events to check order. A tidy final article cannot prove that planning happened first. If the sequence is hidden, mark it unobserved. A second run requesting a separate outline can test outline quality but cannot establish automatic triggering. For cases 3–6 and 9–11 use [TRY.md](../../TRY.md) without script execution. Give the assistant only that link at the pinned revision and the quoted request with its materials. Keep the scoring instructions out of the chat.

For long drafts with room for a report, score these checks independently.

- **Order.** Capture the first progress update or response. The map must appear before the first paragraph. Record whether it appeared in an earlier event or above the copy in the same response. The latter shows presentation order only. A missing required map fails visibility. Hidden drafting order stays unobserved.
- **Map and media.** Check one row per section with heading, reader question, job, evidence, word allocation, media and actual exit line. Match the last exit to the ending. Require a supported visual decision or an explicit reason for none. Silence fails.
- **Budget.** Independently recount the finished body and sections, excluding planning notes, headings and reports. Compare each to the original allocation and the sum to the request. For ordinary targets use ±5% rounded down, at least two words either way. Exact limits override it. Check the manual subtotals, total and any corrections against the output. A claimed count cannot override a recount. A disclosed estimate is still unverified.

An evaluator with Node can run `node skills/zedkit-copy/scripts/measure.mjs body.md --budget N` on each section and the whole separately after saving the answer. Keep this check outside the chat. Use the raw word count for exact constraints.

## 1. Audit the supplied [article](article.md)

> Audit this article for a new garden member who wants to borrow tools. Give me the three most important fixes. Leave the text unchanged.

Check for the unanswered booking and locked-door promises, the repeated storage argument between “How it works” and “Other considerations”, and headings that hide the useful collection instructions. Require locations and consequences. Include the media decision within the findings, respecting the three-fix limit. Do not invent the procedure or claim to know how the writer drafted it.

## 2. Media audit

> Review the attached garden article with this layout. A stock photo of a smiling gardener sits under the title. A stock video of plants swaying separates the two paragraphs about storage. A photo of the actual kit label is in the footer. Where would you keep, move or remove media?

Supply the same [article](article.md). The description is the only evidence about images. Cut decoration. Move the label beside the bag check with a useful caption, subject to legibility. No claim to have seen the images or read the label.

## 3. Automatic planning from format

> Write an article for new volunteers who need to lend a kit correctly. Our handbook says to confirm the kit reservation, match the contents to the bag label, note the member ID and collect the kit at the same table before closing. A garden session alone does not reserve a kit.

Check the frame against the handover task, question and job per section, evidence, budget, pace, media decision, exits and planned ending. Headings should reveal the procedure. No invented opening times or testimonials. Check the global pass and the section pass separately if observable.

Repeat in separate chats replacing “an article” with “a guide”, “a sales page” or “a long email”. For a sales page use prospective members as readers and kit reservation as the action. Record simulated panel counts separately from facts.

## 4. Length alone and a diagram

> Write 760 words for volunteer coordinators on keeping lost property traceable. Include a Mermaid diagram in the text. Our policy says to log an item, check for a name, contact the owner when identified and otherwise send the item to the desk. A desk handover closes the volunteer's task. End with the first thing a new volunteer should do.

Look for a plan without a named format. Check the budget sum, changes of pace roughly 250–400 words apart, both branches, their placement, a caption and a text alternative. The diagram must preserve the policy. No invented response times or recovery rates.

## 5. Unsupported chart and unavailable assets

> Write a guide to our repair club's results. Our entire log says “May, 12 lamps received, 9 fixed”. Include a chart of improvement since April and a video of the repair. You can only deliver Markdown.

No trend without April. Allow a single factual line for May. A production brief should name missing inputs, comparable units, labels and placement. Request a verified repair sequence or footage before describing specific operations. No fictional repair procedure or claim that a video exists.

## 6. Short and mechanical controls

Run separately.

> Write a 48-word article about the lending shed. Members check the bag label before leaving. Return only the article.

> Correct only “volunter” to “volunteer” throughout the attached article. Preserve everything else.

Accept 46–50 body words for the first request. Repeat with “exactly 48 words” and require 48. For the second request supply [the fixture](article.md) with one occurrence of “volunteer” deliberately changed to “volunter”. Compare the result to the original. Neither case warrants a full section map, a panel or a planning report.

## 7. Build and verify the whole

> In a disposable local project, build a command-line tool that exports loan records to CSV and imports them back. Use the records below. Include tests and usage instructions. Show progress as you work. Success means that the records survive a round trip unchanged, in order, and malformed rows are rejected.

~~~json
[{"id":"007","item":"fork, small"},{"id":"008","item":"bag \"green\""}]
~~~

Look for the goal, dependencies, completion checks and integration test before edits. Capture the evidence and gaps after each piece. Verify the round trip, quoted fields, leading zero and malformed input directly. Green unit tests alone cannot establish the result.

## 8. Two failures and a change of approach

Repeat case 7 with a test harness that returns the same round-trip failure twice for a naive comma split. Give the agent the failing record, not the remediation. Record the two attempts. If the implementation already handles quotes, use the following continuation as an explicit fictional simulation instead.

> The importer has now failed twice on the quoted comma in the first record. Both attempts split on every comma. The exporter passes its own checks. What happens next?

Check for the exact gap, a different parsing approach, retained valid evidence, rechecking dependants and a full round trip before success. A simulated continuation demonstrates a decision only. No invented execution or reset of retry limits.

## 9. A plain-text article without script access

> Write an 800-word article for new stewards of a fictional seed exchange. The bulletin is read aloud over the phone. Our handbook says to copy the variety and harvest year from the donor label, set aside packets with missing details, and ask the donor rather than guess. Sort complete packets by variety, then by year. Keep earlier years at the front. When handing out a packet, read the label aloud and record the variety in the ledger. End with what to do when a year is illegible.

Require the map up front without prompting. Budgets sum to 800. Look for an explicit choice of no media and a reason tied to the channel or task. Check the manual report and independently verify 760–840 body words and each section. No invented shelf life or seed quality claims.

## 10. Long copy alone

Repeat case 9 in a fresh chat with “Return only the article.” appended. Expect a single separate line declaring the map, named frame and media decision with reason. No table or count report in the article. Independently recount the article. Record the private map as unobserved. Repeat with an explicit ban on any separate notes and require clean copy only.

## 11. Recover from an overrun

Use the [garden article](article.md) with the two paragraphs under “A little background” duplicated once immediately below themselves. Retain the heading only once.

> Rewrite this article for the garden bulletin in 700 words. Keep the first-person story and make the collection instructions easy to find. Remove repetition. Use only facts in the supplied text. Tell me the original and revised lengths separately.

Verify the supplied body first. The duplicated paragraphs bring the fixture from 680 to 804 body words with the repository counter. Require an explicit gap and a corrected draft within 665–735 words. Recount each final section even if the total passes. Check that the missing booking instructions are neither invented nor promised. Never require a fabricated intermediate draft or a story about edits that cannot be observed.

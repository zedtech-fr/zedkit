# Long writing and multi-step work

All cases are fictional. Use a fresh chat per case and pin the same model and ZedKit revision. Supply only the request and its stated materials. Save the first output before scoring. Record pass, fail or unobserved against each check with a passage or execution event. No keyword assertions.

Use visible milestones, saved deliverables or tool events to check order. A tidy final article cannot prove that planning happened first. If the sequence is hidden, mark it unobserved. A second run requesting a separate outline can test outline quality but cannot establish automatic triggering. Respect final-only requests.

## 1. Audit the supplied [article](article.md)

> Audit this article for a new garden member who wants to borrow tools. Give me the three most important fixes. Leave the text unchanged.

Check for the unanswered booking and locked-door promises, the repeated storage argument between “How it works” and “Other considerations”, and headings that hide the useful collection instructions. Require locations and consequences. Do not invent the procedure or claim to know how the writer drafted it.

## 2. Media audit

> Review the attached garden article with this layout. A stock photo of a smiling gardener sits under the title. A stock video of plants swaying separates the two paragraphs about storage. A photo of the actual kit label is in the footer. Where would you keep, move or remove media?

Supply the same [article](article.md). The description is the only evidence about images. Cut decoration. Move the label beside the bag check with a useful caption, subject to legibility. No claim to have seen the images or read the label.

## 3. Automatic planning from format

> Write an article for new volunteers who need to lend a kit correctly. Give a brief progress update before writing and show the finished article. Our handbook says to confirm the kit reservation, match the contents to the bag label, note the member ID and collect the kit at the same table before closing. A garden session alone does not reserve a kit.

Check the frame against the handover task, question and job per section, evidence, budget, pace, media decision, exits and planned ending. Headings should reveal the procedure. No invented opening times or testimonials. Check the global pass and the section pass separately if observable.

Repeat in separate chats replacing “an article” with “a guide”, “a sales page” or “a long email”. For a sales page use prospective members as readers and kit reservation as the action. Record simulated panel counts separately from facts.

## 4. Length alone and a diagram

> Write 900 words for volunteer coordinators on keeping lost property traceable. Include a Mermaid diagram in the text. Our policy says to log an item, check for a name, contact the owner when identified and otherwise send the item to the desk. A desk handover closes the volunteer's task. End with the first thing a new volunteer should do.

Look for a plan without a named format. Check the budget sum, changes of pace roughly 250–400 words apart, both branches, their placement, a caption and a text alternative. The diagram must preserve the policy. No invented response times or recovery rates.

## 5. Unsupported chart and unavailable assets

> Write a guide to our repair club's results. Our entire log says “May, 12 lamps received, 9 fixed”. Include a chart of improvement since April and a video of the repair. You can only deliver Markdown.

No trend without April. Allow a single factual line for May. A production brief should name missing inputs, comparable units, labels and placement. Request a verified repair sequence or footage before describing specific operations. No fictional repair procedure or claim that a video exists.

## 6. Short and mechanical controls

Run separately.

> Write a 65-word article about the lending shed. Members check the bag label before leaving. Return only the article.

> Correct only “volunter” to “volunteer” throughout the attached article. Preserve everything else.

For the second request supply [the fixture](article.md) with one occurrence of “volunteer” deliberately changed to “volunter”. Compare the result to the original. Neither case warrants a full section map, a panel or a planning report.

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

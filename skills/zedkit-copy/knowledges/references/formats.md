# Channels and shapes

Lengths were checked on 2026-12-07. Platforms change them: verify before relying on one.

| Channel | Field | Length |
|---|---|---|
| Meta ad | primary text before "see more" | about 125 characters |
| | headline | 40 (about 27 shown in feed) |
| | description | 25 to 30, never essential |
| Google search ad | headlines (3 to 15) | 30 each, readable in any order |
| | descriptions (2 to 4) | 90 each |
| Email | subject / preview | about 50 / 90 |
| Page or article | title | about 8 words |

## Shapes
<!-- aliases: cold email; prospecting; email froid; prospection; landing page -->

- **Ad**: one [visible reason to care](../techniques/hook.md#preview-zone), a detail that supports it and one action. Let the destination carry optional specs. Keep terms that affect the click visible.
- **Cold email**: specific subject, relevant observation or problem, something useful to offer, [one easy reply](../techniques/act.md#easy-to-answer). Keep sender and opt-out clear. Aim for plain text under 100 words, one link at most.
- **Follow-ups**: answer their question first. If they agreed to meet, propose available times. Without a question, add a useful fact or leave it there. Stop on refusal.
- **Landing page**: entry promise, proof, how it works and one action repeated where useful.
- **Sales or offer page**: [order the questions](../techniques/sales-pages.md#start-with-the-decision) around what the reader still needs to decide.
- **Checkout**: what you receive, total and terms, needed fields and the exact payment action.
- **Article**: one idea, three first lines, subheads that tell the story, takeaway and one action.

## Breathing by channel
<!-- aliases: aération par canal; longueur des paragraphes; mobile; troncature; voir plus; paragraph length; mobile reading; truncation; layout by channel -->

How the text is laid out depends on where it is read: the width, the distance, how fast the person scrolls, what they came for, what the platform cuts, and what sits next to the words. These are starting points to check against the real screen, not lengths to impose.

| Where | How it is read | Layout that usually helps |
|---|---|---|
| Instagram or Facebook ad | thumb scrolling, image first, text cut at "see more" (see the table above) | the hook complete before the cut; then short paragraphs of one or two sentences; nothing that repeats the image |
| LinkedIn post | feed, cut after the first few lines (check the current limit) | a first line that stands alone; paragraphs of one to three sentences grouped by idea; never one sentence per line all the way down |
| Cold email | inbox preview, then a quick read at a desk or on a phone | three or four short paragraphs: why them, what you offer, one question; no isolated slogan lines |
| Product description | comparison, eyes moving between photos, price and button | the reason to want it first, then grouped facts; size, materials and terms easy to find, not buried in prose |
| Landing or sales page | scanning first, reading where interest catches | one idea per block, subheads that tell, a claim beside its proof; one isolated line per screen at most |
| Long article | steady reading, often on a phone | paragraphs of two to five sentences; vary the length; a short paragraph where the argument turns |
| SaaS interface | doing a task, reading only what blocks it | one sentence where possible, beside the control it explains; no prose blocks |
| Mobile checkout | cautious, narrow, one hand | the condition that changes the decision visible without scrolling; one line per reassurance, next to what it reassures |
| Notification or transactional message | glanced at, often on a lock screen | what happened and what to do, in the first line; no decorative breaks |

Check the result where it will be read: the visible width, where the platform truncates, and whether the breaks survive the format (plain text, HTML, Markdown, a JSON string). Never add space that splits a claim from its proof or makes the reader scroll past nothing.

For articles, guides, sales pages and long emails, use the [section map](../techniques/structure.md#plan-a-long-piece) and [media choices](../techniques/structure.md#media-that-earns-its-place). Keep explicitly short pieces brief.

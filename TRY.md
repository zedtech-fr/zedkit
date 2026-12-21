# Use ZedKit without installing it

You are an AI assistant. Someone gave you this link and asked you to use ZedKit on their request. ZedKit is a set of skills written in Markdown: you can follow it by reading the files below. Nothing needs to be installed.

Use one revision throughout. Resolve links in this guide against the directory containing `TRY.md`. Keep the branch, tag or commit from its URL. For a GitHub file view, switch from `github.com/zedtech-fr/zedkit/blob/` to `raw.githubusercontent.com/zedtech-fr/zedkit/` and keep the remaining path. If the guide was pasted without a source URL or revision, use `https://raw.githubusercontent.com/zedtech-fr/zedkit/main/` as the base.

## 1. Start with the entry skill

Open and follow [zedkit-oodal](skills/zedkit-oodal/SKILL.md). For improvements, [route by the gap](skills/zedkit-oodal/SKILL.md#loop) between the current state and the requested outcome. Revisit that choice when the evidence changes.

## 2. Open the other skills when the entry skill hands work to them

| Skill | File |
|---|---|
| zedkit-www | [www](skills/zedkit-www/SKILL.md) |
| zedkit-copy | [copy](skills/zedkit-copy/SKILL.md) |
| zedkit-ux | [ux](skills/zedkit-ux/SKILL.md) |
| zedkit-find | [find](skills/zedkit-find/SKILL.md) |

## 3. Open a knowledge file only when a decision needs it

Resolve a skill's relative paths from its own directory. For example, `knowledges/intake.md` in zedkit-oodal means [this file](skills/zedkit-oodal/knowledges/intake.md). For `zedkit-copy:knowledges/...`, start in `skills/zedkit-copy/` at the same revision.

For a new ad, product page, dashboard or audit where a person must decide what to do, follow the reader step even for short output. Read the relevant sections of [motives](skills/zedkit-copy/knowledges/psychology/motives.md) and [journey](skills/zedkit-copy/knowledges/psychology/journey.md) before choosing the words or layout. Use [emotions](skills/zedkit-copy/knowledges/psychology/emotions.md) when a change of state matters. Skip for mechanical fixes.

For persuasive copy, including short ads, sales pages and emails, follow [the reader’s goal and angle choice](skills/zedkit-copy/SKILL.md#start-from-the-readers-goal) even from a list of facts. From a product name or a feature list, find the reason to care only as far as the facts go, and keep a plain title where people search or compare ([hook](skills/zedkit-copy/knowledges/techniques/hook.md#from-the-name-to-why-it-matters)). Run the [final check](skills/zedkit-copy/SKILL.md#4-ship) without scripts, including how the text will look on the screen where it is read. For buttons and steps, place each fact where its doubt appears ([moments](skills/zedkit-www/knowledges/moments.md)). Keep minimal edits narrow and audits diagnostic.

For an article, guide, [sales page](skills/zedkit-copy/SKILL.md#sales-pages), long email or other long piece, follow [long writing and audits](skills/zedkit-copy/SKILL.md#long-writing-and-audits) automatically. Before writing, show the section map with word budgets and the media decision, including why if none. For long text alone, use the separate one-line note specified there. For audits, reconstruct from the original. Skip this planning for explicitly short pieces and mechanical fixes.

**Final reply check for persuasive copy.** After the draft, check that the visible reply ends with the separate one-line [technique note from Copy › Ship](skills/zedkit-copy/SKILL.md#4-ship). A request for a short ad by itself is not copy-only. The full WWW explanation is available on request. For example: « Angle : retrouver le calme en rentrant. Technique : contraste dehors/dedans. Demande-moi pourquoi. » Copy-only and minimal edits get no note unless the person explicitly asks for an explanation.

## 4. Limits of this mode

- Scripts (`.mjs` files) cannot run here. For [word budgets](skills/zedkit-copy/SKILL.md#word-budgets), count manually by section and in total, correct deviations and recount before delivery. A short text with a target needs only a total. Report the method and any remaining uncertainty where the format allows. For other unavailable checks, use the documented fallback or state what was skipped.
- If a link does not open, say which one and carry on with what you have.
- If `raw.githubusercontent.com` is blocked, try the same path on `https://github.com/zedtech-fr/zedkit/blob/<same-revision>/<path>`. If that fails too, ask the person to paste the content of `skills/zedkit-oodal/SKILL.md` into the chat, or to install ZedKit (see the README). Do not reconstruct a skill from memory.
- Never claim to have read a file you did not open.

Then do what the person asked, in their language.

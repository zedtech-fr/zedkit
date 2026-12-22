# What is checked, and what is not

ZedKit separates three levels of verification. Almost everything automated here sits on the first, a little on the second, and nothing on the third.

| Level | Question | What exists today |
|---|---|---|
| Compliance | Was the requested work done? | structure checks, link and anchor checks, the UX review contract script, the scenarios below |
| Quality | Are the choices relevant and defensible? | a person reading the result; cards that say when not to use a technique |
| Real effect | Did user behavior change? | nothing: no measurement with real readers or users has been made with this kit |

## What is not proven

Most techniques are craft rules. A few cite research. None has been measured with this kit on real readers or users. The examples are invented, and no product result is shown. A passage that is relevant to a request is not proof that it is true.

## One sealed comparison

On 21 December 2026, an invented garage booking journey of eight screens was given to the same model with a neutral request, two runs per condition. Each run was a direct model call holding one method and the task, with the whole request stored.

| Condition | Screens | Required taps |
|---|---|---|
| no method | 3 and 3 | 6 and 6 |
| another published method | 3 and 3 | 6 and 6 |
| ZedKit 0.6.11 | 3 and 3 | 6 and 6 |
| ZedKit 0.6.12 | 2 and 2 | 5 and 5 |

The model alone did most of the shortening. The card added in 0.6.12 removed one more screen, at the price of a longer first one. One task, two runs, no real user: whether two screens book more than three is unknown.

The same journey was then given with a screen that allows one question per page and no total, to see whether the limit reaches the owner. Two runs each.

| Condition | Screens | Limit stated in the message |
|---|---|---|
| ZedKit 0.6.11 | 7 and 7 | no, no |
| ZedKit 0.6.13 | 5 and 5 | first line, first line |

## What the bold says

On 22 December 2026, two invented pieces (the top of a restaurant planning page, a pottery workshop email) went through the same sealed setup, with three drafts, one version and one reread. We read the results ourselves: no real reader, one or two runs each.

| Condition | Bold read alone, email | Page title |
|---|---|---|
| ZedKit 0.6.13 | « que vous avez fabriqué. Jeudi 19 h ou samedi 10 h. 45 € » | copy it from one week to the next in one gesture |
| ZedKit 0.6.14 | « Venez même si vous n'avez jamais fait de poterie. Choisissez le jour qui vous va. » | stop rebuilding your schedule from scratch every week (both runs) |

One weak spot remains: in both page runs the last list line is still a function with a verb in front (« Exportez les heures pour la paie »).

## The automated checks

```bash
npm ci            # once: the only dependency is `yaml`, development only
npm run check     # skills, routes, links and anchors, manifests, cycles; authoring guidance only warns
npm test          # the scripts, the installer, the packages, find
npm run build     # the three ZIP packages and the install page into dist/
```

The checks refuse a broken link or anchor, a knowledge file nobody routes to, an absolute path, a cycle between skills, a symbolic link, invalid front matter, and a manifest that disagrees with `VERSION`. They say nothing about wording: no test reads the READMEs, and none freezes a sentence of a skill. Matching an instruction proves nothing about what a model does with it.

## Quality scenarios and search relevance

Run by hand, never in CI:

```bash
node scripts/eval-find.mjs --split tune|held|dev   # relevance of find against titles only and full text
node scripts/grade-reply.mjs --scenario <id> --file reply.txt   # grade a real reply against a QA scenario that has an executable check
```

The scenarios that guard the entry point are in [evals/oodal-qa](../evals/oodal-qa/README.md): a person plays them in a real client. Copy behaviour has its own manual tables in `evals/`; reasons to care, the moment of each argument, layout and reassurance near a button are in [copy-timing-rhythm](../evals/copy-timing-rhythm.md).

## Limits of the search

`eval-find.mjs` compares the retained method with titles only and full text. It counts apart a target in the first one or three results, the same with status `ok`, false ambiguities, real ambiguities found, abstentions and off-topic answers, and an agent that asks once in French then once with a rewording. Search is a local lexical match, not a model: a French request finds less than an English one, `ambiguous` is a weak signal, and the families are written by the people who wrote the corpus, with no real user log.

## Structural QA is not client behavior

The UX contract shows a review was done in an orderly way. The text counts show what a text contains. Neither tells you why a visitor left or whether a change helped: that needs observing, asking and measuring.

## Sales pages

The [design notes and sources](sales-pages.md) explain the proposed sequence. The [manual cases](../evals/copy-sales-pages.md) vary the entry point, available evidence and action separately. Keep the assessment of the words apart from the rendering and from measured behaviour.

# What is checked, and what is not

ZedKit separates three levels of verification. Almost everything automated here sits on the first, a little on the second, and nothing on the third.

| Level | Question | What exists today |
|---|---|---|
| Compliance | Was the requested work done? | structure checks, link and anchor checks, the UX review contract script, the scenarios below |
| Quality | Are the choices relevant and defensible? | a person reading the result; cards that say when not to use a technique |
| Real effect | Did user behavior change? | nothing: no measurement with real readers or users has been made with this kit |

## What is not proven

Most techniques are craft rules. A few cite research. None has been measured with this kit on real readers or users. The examples are invented, and no product result is shown. A passage that is relevant to a request is not proof that it is true.

## The automated checks

```bash
npm ci                            # once: the only dependency is `yaml`, for the strict front matter check (development only)
node scripts/check.mjs            # structure, cards, routes, links and anchors, cycles, counts in examples, the READMEs
node scripts/check.mjs --write    # refresh the generated counts and the README inventory
node --test scripts/test*.mjs     # the scripts, the knowledge layout, the documents and the install
node scripts/build-plugins.mjs [--check]   # the ZIP packages into dist/
node scripts/build-site.mjs                # the static install page into dist/site/
node scripts/validate-skills-yaml.mjs --dist dist --require-dist   # a real YAML parser on every SKILL.md, in the sources and in the packages
```

The checks refuse a broken link or anchor, a card without its pairs or its "Not when", a knowledge file nobody routes to, an absolute path, a cycle between skills, and a symbolic link. They also refuse a stale inventory in the READMEs, a missing language link, and a public description that differs between the READMEs, the manifests and the install page.

## Quality scenarios and search relevance

```bash
node scripts/eval-find.mjs --split tune|held|dev   # relevance of find against titles only and full text
node scripts/bench-find.mjs                        # what a search costs, real and synthetic corpus
node scripts/grade-reply.mjs --scenario <id> --file reply.txt   # grade a real reply against a QA scenario that has an executable check
node scripts/sizes.mjs [--ref <sha>]               # what each SKILL.md and its knowledge weigh
node scripts/inventory.mjs --ref <sha>             # what a commit held, to compare after a move
```

The scenarios that guard the entry point are in [scripts/fixtures/oodal-qa](../scripts/fixtures/oodal-qa/README.md): a person runs them by hand.

## Limits of the search

`eval-find.mjs` compares the retained method with titles only and full text. It counts apart a target in the first one or three results, the same with status `ok`, false ambiguities, real ambiguities found, abstentions and off-topic answers, and an agent that asks once in French then once with a rewording. Search is a local lexical match, not a model: a French request finds less than an English one, `ambiguous` is a weak signal, and the families are written by the people who wrote the corpus, with no real user log.

## Structural QA is not client behavior

The UX contract shows a review was done in an orderly way. The text counts show what a text contains. Neither tells you why a visitor left or whether a change helped: that needs observing, asking and measuring.

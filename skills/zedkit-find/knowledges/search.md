# Searching the knowledge

Notes on how the search behaves, so you can phrase it well and read the answer fairly. They are about searching only.

## Phrase the search

The search matches the words of the passages, with a little stemming (plural, `-ing`, `-ed`). It does not understand meaning.

- Give the situation and the object: "a button stays disabled after the form is sent", not "it looks bad".
- Keep rare words. A word found in many sections says nothing; a request made only of such words returns nothing.
- Negations and filler words are ignored on purpose: "not urgent" and "urgent" search the same words. Read the passage's own "Not when" to see the limit.
- Name the owner with `--owner` once you know which skill the need belongs to.

## Refine once

A reformulation is one short sentence with other words for the same need. Keep the original terms and constraints, and add the words the corpus probably uses.

```
--query "Le bouton reste grisé après l'envoi" --also "button stays disabled after submitting"
```

One reformulation is enough. If it finds nothing fitting, the knowledge may not hold the answer: say so.

## French and English

The passages are written in English. A French request matches only through words they share (technical terms, cognates) and through the few aliases written next to some passages. Nothing is translated for you. An English reformulation from the agent that is already working closes most of the gap; keep the French original too.

Aliases are optional lines such as `<!-- aliases: état vide; tableau vide -->` under a passage's title. They are not a second, translated bank.

## Read the result

| Status | Meaning | Do |
|---|---|---|
| ok | at least one passage matches the distinctive words | read it, with its limits |
| ambiguous | the best passages come from different owners and match different words | ask which one is meant |
| no_match | no passage matches the distinctive words | say what was searched; do not guess |

The `why` line shows the words that matched and where. A match in "a counter-example only" is weak: the word appears only in a "❌" line.

## What relevance does not mean

- A passage that ranks first is the closest to your words, not the most true.
- A technique that fits your words may still be wrong for your case: read its "Not when".
- A passage cannot show what happens in someone's project. Check that in the project or ask the person.
- The best passage can be the one that talks you out of the idea: a request to add a fake countdown correctly finds the rule against it.

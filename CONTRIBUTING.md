# Contributing

Read [AGENTS.md](AGENTS.md) first: it holds the rules. This page shows the two common changes.

## Add a card to an existing family

1. Pick the family file that fits, for example `skills/zedkit-ux/knowledges/techniques/control.md`.
2. Add a `##` section: one sentence, two `- ❌` / `- ✅` pairs in different contexts, then `**Use it when** ... **Not when** ...`. Add an `*Evidence: ...*` line only for a source you opened.
3. Run `node scripts/check.mjs`. You do not touch any `SKILL.md`: the title is the catalog, and the card gets an id such as `zedkit-ux:knowledges/techniques/control.md#clear-way-out`.
4. Run `node --test scripts/test*.mjs`.

## Add a family

A family is a file of related cards or sections. It needs a new route.

1. Create `skills/<skill>/knowledges/<folder>/<family>.md`. One `#` title, then `##` sections. Files in `techniques/` and `who/` must hold cards. Anywhere else, put `<!-- cards -->` under the title if the file holds cards; otherwise write plain sections.
2. Add one row to the table in that skill's `SKILL.md`: when you would open it (something observable), a relative link to the file, and what you look for.
3. Run the checks. A knowledge file without a route, or that no link reaches, fails.

## Enrich a family so it can be found

Nothing to register: the finder reads the titles and the text of every section. To help a request that uses other words:

1. Write the card with the words a person would use, in the sentence and the examples.
2. Optional: one line under its title, `<!-- aliases: état vide; tableau vide -->`, for words the card cannot carry (another language, a synonym). Keep it to a few, only where a request would miss the card.
3. `node scripts/catalog.mjs` lists the id it will have. `node skills/zedkit-find/scripts/find.mjs search --query "<a request>"` should return it.
4. Add a need to `scripts/fixtures/find-eval/needs.json` if you can say what a good answer is. A tuning family can guide a change to the engine; a held-out family cannot.

## Move or rename

Moving a family is allowed if nothing is lost. Run `node scripts/inventory.mjs --ref <sha>` on the parent, compare, and update `scripts/fixtures/` with the reason. Keep script paths: other projects call them.

## Assets and examples

Templates and runnable data go in `skills/<skill>/assets/`, one copy each. When you move one, update its consumers (`scripts/test-ux.mjs`, the guides that link to it) and the paths in the README.

## Release

1. Change `VERSION` and the same number in `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` (`metadata.version`) and `distribution/chatgpt/plugin.json`. `node scripts/check.mjs` tells you if one is missed.
2. Run the checks and tests, then `node scripts/build-plugins.mjs` and look at `dist/`.
3. Merge to `main`, then tag that commit and push the tag: `git tag v0.1.0 && git push origin v0.1.0`.
4. The `release` workflow checks that the tag equals `VERSION`, runs the checks and tests again, builds the packages and publishes them with `SHA256SUMS` on a GitHub Release.
5. Publish `dist/site/` where the install page lives. That step is not automated.

Never put a secret, a client name, a voice profile or a private link in `skills/`, `assets/` or a manifest: they ship in every package.

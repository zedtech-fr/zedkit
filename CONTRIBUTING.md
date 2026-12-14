# Contributing

Read [AGENTS.md](AGENTS.md) first: it holds the rules. Then `npm ci` once, and `npm run check` before you push.

## Edit the READMEs or the docs

Edit the Markdown. Nothing tests the wording, the headings or their order. Only local links must resolve (`npm run check` says which do not). `README.md` and `README.fr.md` are adapted, not translated, and evolve on their own. The counts line between the `zedkit:inventory` markers is generated: `node scripts/check.mjs --write` refreshes it, and a stale one only warns.

## Add a card to an existing family

1. Pick the family file that fits, for example `skills/zedkit-ux/knowledges/techniques/control.md`.
2. Add a `##` section: one sentence, two `- ❌` / `- ✅` pairs in different contexts, then `**Use it when** ... **Not when** ...`. Add an `*Evidence: ...*` line only for a source you opened. If the shape is off, the check warns.
3. Run `npm run check`. You touch no `SKILL.md` and no JavaScript: the title is the catalog, and the card gets an id such as `zedkit-ux:knowledges/techniques/control.md#clear-way-out`.

## Add a family

A family is a file of related cards or sections.

1. Create `skills/<skill>/knowledges/<folder>/<family>.md`: one `#` title, then `##` sections. In `techniques/` and `who/` the sections are cards. Elsewhere, put `<!-- cards -->` under the title if the file holds cards.
2. Add one row to the table in that skill's `SKILL.md`: when you would open it (something observable), a relative link to the file, and what you look for.
3. Run `npm run check`. A file no link reaches fails.

## Help a card be found

Nothing to register: the finder reads the titles and the text of every section. Write the card with the words a person would use. For words the card cannot carry (another language, a synonym), add one line under its title: `<!-- aliases: état vide; tableau vide -->`. Try `node skills/zedkit-find/scripts/find.mjs search --query "<a request>"`. To measure, add a need to `evals/find/needs.json`; held-out families are for scoring only.

## Assets and examples

Templates and runnable data go in `skills/<skill>/assets/`, one copy each. When you move one, `npm run check` and `npm test` show what still points at it.

## Release

1. Change `VERSION` and the same number in `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` (`metadata.version`), `.cursor-plugin/plugin.json` and `distribution/chatgpt/plugin.json`. `npm run check` tells you if one is missed. A package that has already circulated under a number keeps it: never reuse a number for different content.
2. `npm run check`, `npm test`, `npm run build`, and look at `dist/`.
3. Merge to `main`, then tag that commit and push the tag: `git tag v0.2.0 && git push origin v0.2.0`.
4. The `release` workflow checks the tag equals `VERSION`, runs the same three commands and publishes a GitHub Release: the three ZIP files, one `<package>.sha256` each, and `SHA256SUMS`. It builds the install page too and does not publish it: putting `dist/site/` online is a manual step, after the release exists (its links point at it).
5. The Claude Code command `/plugin marketplace add zedtech-fr/zedkit` follows `main`. Try it, and the imports in ChatGPT and the Claude app, from the published release before you announce a client as tested.

Never put a secret, a client name, a voice profile or a private link in `skills/`, `assets/` or a manifest: they ship in every package.

## The logo

`assets/zedtech.svg` is the ZedTech mark, copied unchanged from the zedtech.fr website source (`apps/web/public/icon.svg`). It belongs to ZedTech. This repository does not say whether the MIT licence extends to the mark or whether it is reserved: decide and write it here before publishing. It ships in the ChatGPT package as its icon.

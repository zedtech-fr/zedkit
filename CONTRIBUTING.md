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

## Move or rename

Moving a family is allowed if nothing is lost. Run `node scripts/inventory.mjs --ref <sha>` on the parent, compare, and update `scripts/fixtures/` with the reason. Keep script paths: other projects call them.

## Assets and examples

Templates and runnable data go in `skills/<skill>/assets/`, one copy each. When you move one, update its consumers (`scripts/test-ux.mjs`, the guides that link to it) and the paths in the README.

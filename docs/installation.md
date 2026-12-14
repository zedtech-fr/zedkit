# Installing ZedKit

The [README](../README.md) gives the short path for each assistant. This page holds the rest: every way in, the installer, checking a download, updating, removing and what to do when something does not show up.

Every package below is built from the same `skills/` folder and the same `VERSION`. No release has been published yet, so a download link on the [install page](../scripts/lib/site.mjs) works once the matching release exists. Until then, install from source.

## Which way

| You use | Way | Needs a release? |
|---|---|---|
| Claude Code | `/plugin marketplace add zedtech-fr/zedkit`, then `/plugin install zedkit@zedkit`. Skills appear as `/zedkit:zedkit-copy` and so on | no: it reads the `main` branch |
| Claude Code, from a clone | `/plugin marketplace add ./zedkit`, then `/plugin install zedkit@zedkit` | no |
| Claude app | download `ZedKit-Claude-<version>.zip` from the [latest release](https://github.com/zedtech-fr/zedkit/releases/latest), then Customize, Plugins, upload | yes |
| ChatGPT | download `ZedKit-ChatGPT-<version>.zip`, then add it as a plugin ZIP in ChatGPT on the web, where that option exists | yes |
| Codex | `node scripts/install.mjs --target codex` (copies into `~/.agents/skills`), or unzip `ZedKit-Skills-<version>.zip` there | no for the script |
| Cursor | `node scripts/install.mjs --target cursor` (`~/.cursor/skills`), `--target cursor --project` (`.cursor/skills`), or unzip `ZedKit-Skills-<version>.zip` into one of them | no for the script |
| any agent that reads folders with a `SKILL.md` | `node scripts/install.mjs --dir <its skills folder>`, or unzip `ZedKit-Skills-<version>.zip` into it | no for the script |

A plugin ZIP you import by hand is a copy. It does not follow later releases: to update it, import the new package (see below).

Nothing here is an official listing. The client steps for ChatGPT, the Claude app, Codex and Cursor follow each product's own help pages and were not tried with these packages.

## From a clone

Needs Node 18 or later. The skills themselves are Markdown; Node is only for the installer and for the small scripts.

```bash
git clone https://github.com/zedtech-fr/zedkit.git
node zedkit/scripts/install.mjs                       # Claude Code skills folder, ~/.claude/skills
node zedkit/scripts/install.mjs --target codex        # ~/.agents/skills
node zedkit/scripts/install.mjs --target codex --project   # ./.agents/skills in the current folder
node zedkit/scripts/install.mjs --only zedkit-copy,zedkit-find --dry-run
```

The installer never overwrites: if a skill folder is already there, it stops and installs nothing. `--dry-run` says what it would do. Each skill works alone: one that reads another skill's file says what it does when that skill is not installed.

## Cursor

Cursor's documentation (<https://cursor.com/docs/skills>) lists these skill folders: `.agents/skills/` and `.cursor/skills/` for a project, `~/.agents/skills/` and `~/.cursor/skills/` for you. It also reads `.claude/skills` and `.codex/skills`. So the installer's three targets all land somewhere Cursor looks: `--target cursor` (`~/.cursor/skills`), `--target codex` (`~/.agents/skills`) and the default `--target claude` (`~/.claude/skills`, read by Cursor for compatibility).

- **Discovery.** Cursor discovers skills when it starts and decides from each skill's `description` when one applies. They are listed under Customize, Skills.
- **Invocation.** Type `/` in the Agent chat and search the skill name, for example `/zedkit-oodal`. A skill invoked this way attaches to one message.
- **The generic Skills ZIP.** `ZedKit-Skills-<version>.zip` unpacks to `zedkit-*` folders, each with its `SKILL.md`: unzip it into `~/.cursor/skills` and the layout is the one Cursor describes. The tests unpack it and check each skill's name against its folder name and that it has a description, the two requirements Cursor documents.
- **Native plugin.** Cursor documents two plugin formats. The repository root is a Cursor plugin through `.cursor-plugin/plugin.json`, which names no path: Cursor finds `skills/` by folder, so the skills exist once and nothing is copied. The ChatGPT package is also an Agent Plugins package (a root `plugin.json` over the same skills), a format Cursor says it loads. To try either locally, Cursor's reference describes `~/.cursor/plugins/local/<name>`.
- **Not done.** Nothing has been submitted to Cursor's marketplace (it reviews plugins one by one, and submission is a maintainer decision). The logo is left out of the Cursor manifest until its licence is decided (see CONTRIBUTING). None of these Cursor steps has been run in Cursor; they follow its documentation.

## Check a download

Use the `.sha256` file published next to a package, in one folder with it: `shasum -a 256 -c ZedKit-Claude-<version>.zip.sha256` (same for `ChatGPT` and `Skills`). `SHA256SUMS` checks all three at once and reports FAILED for a package that is not in the folder. A sum shows the file arrived intact, not who published it.

## An earlier preview is installed

Previews had four skills and the number 0.1.0. Do not unpack over them: the installer refuses to overwrite, and a folder you edited would mix versions. Move the old ones aside, install, count five, and keep the backup until you are sure:

```bash
mkdir -p ~/zedkit-backup
mv ~/.claude/skills/zedkit-* ~/zedkit-backup/       # ~/.agents/skills for Codex
node scripts/install.mjs                            # add --target codex for Codex
ls -d ~/.claude/skills/zedkit-* | wc -l             # 5
```

To go back: `mkdir -p ~/zedkit-removed`, move the new `zedkit-*` folders there, and move `~/zedkit-backup/zedkit-*` back. Compare an edited skill with `diff -r` before you drop the backup. For a plugin imported in ChatGPT or the Claude app, the [install page](../scripts/lib/site.mjs) says what each client's help describes: update in place where it exists, otherwise a new import and removing the old plugin.

## Update and remove

- Skills folders: move the `zedkit-*` folders aside, pull the new version, install again. To remove, delete the `zedkit-*` folders.
- Claude Code plugin: manage it from the `/plugin` menu of Claude Code; it follows `main`. These steps were not rewritten here: they are Claude Code's own.
- Imported ZIP (ChatGPT, Claude app): not synchronized. Import the new package and remove the old plugin from the client.

## Troubleshooting

- **The skills are installed and the assistant does not use them.** Installing a skill does not make every assistant load it. Say its name, or add a rule to your project.
- **Only some skills show up.** Count the folders: there should be five `zedkit-*`. A folder from the four-skill preview may be hiding the new ones; see the section above.
- **The `/plugin marketplace add` command gives an older version.** It reads the `main` branch of the repository, so it is only as current as `main`. From a clone, use `/plugin marketplace add ./zedkit`.
- **The scripts do not run.** They need Node 18 or later and no dependency. The skills' Markdown works without them.

## What a release publishes

Pushing a tag such as `v0.2.1` runs `.github/workflows/release.yml`: it tests, builds, and publishes the three ZIP files, one `.sha256` for each, and `SHA256SUMS` on a GitHub Release. The same workflow builds the install page into `dist/site/` as a check and does not publish it: putting that page online is a manual step. The Claude Code command reads the `main` branch, so it installs a version only after it is merged there. No release exists until a tag is pushed, and the ChatGPT and Claude app imports have not been tried with these packages.

The packages are built, not hand-made: `node scripts/build-plugins.mjs` writes them to `dist/`, the same bytes every time for the same sources and Node. `node scripts/build-site.mjs` builds the static [install page](../scripts/lib/site.mjs) (English and French, no script, no tracker). The release steps are in [CONTRIBUTING.md](../CONTRIBUTING.md).

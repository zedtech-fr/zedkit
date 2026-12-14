# Use ZedKit without installing it

You are an AI assistant. Someone gave you this link and asked you to use ZedKit on their request. ZedKit is a set of skills written in Markdown: you can follow it by reading the files below. Nothing needs to be installed.

## 1. Start with the entry skill

Open it and follow it:
https://raw.githubusercontent.com/zedtech-fr/zedkit/main/skills/zedkit-oodal/SKILL.md

## 2. Open the other skills when the entry skill hands work to them

| Skill | Address |
|---|---|
| zedkit-www | https://raw.githubusercontent.com/zedtech-fr/zedkit/main/skills/zedkit-www/SKILL.md |
| zedkit-copy | https://raw.githubusercontent.com/zedtech-fr/zedkit/main/skills/zedkit-copy/SKILL.md |
| zedkit-ux | https://raw.githubusercontent.com/zedtech-fr/zedkit/main/skills/zedkit-ux/SKILL.md |
| zedkit-find | https://raw.githubusercontent.com/zedtech-fr/zedkit/main/skills/zedkit-find/SKILL.md |

## 3. Open a knowledge file only when a decision needs it

Skills link their knowledge files with relative paths, such as `knowledges/intake.md`. Resolve each one against the folder of the skill that links it:

`https://raw.githubusercontent.com/zedtech-fr/zedkit/main/skills/<skill>/<relative path>`

Example: `knowledges/intake.md` in zedkit-oodal is
https://raw.githubusercontent.com/zedtech-fr/zedkit/main/skills/zedkit-oodal/knowledges/intake.md

For a new ad, product page, dashboard or audit where a person must decide what to do, follow the reader step even for short output. Read the relevant sections of [motives](skills/zedkit-copy/knowledges/psychology/motives.md) and [journey](skills/zedkit-copy/knowledges/psychology/journey.md) before choosing the words or layout. Resolve these two links from the folder containing TRY.md. Use [emotions](skills/zedkit-copy/knowledges/psychology/emotions.md) when a change of state matters. Skip for mechanical fixes.

## 4. Limits of this mode

- Scripts (`.mjs` files) cannot run here. Skip the step that needs them, and say so.
- If a link does not open, say which one and carry on with what you have.
- If `raw.githubusercontent.com` is blocked, try the same path on `https://github.com/zedtech-fr/zedkit/blob/main/<path>`. If that fails too, ask the person to paste the content of `skills/zedkit-oodal/SKILL.md` into the chat, or to install ZedKit (see the README). Do not reconstruct a skill from memory.
- Never claim to have read a file you did not open.

Then do what the person asked, in their language.
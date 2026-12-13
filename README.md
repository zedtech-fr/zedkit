# zedkit

**Give your AI a way to decide what to do, when to do it, and why.**

An open-source toolkit for AI-assisted work. One skill keeps the work on its goal. One picks the technique. One puts both to work on writing.

**Copywriting is the first application.**

## Before and after

An invented bike shop, rewritten with the kit.

<!-- demo -->
**Before**

> **Welcome to CycleCare, your unique bike repair partner since 2009**
>
> We are passionate about cycling and our team offers an exceptional service for all your needs.
>
> Do not hesitate to contact us, follow our page and visit our website.

**After**

> **Your brakes, quiet by tonight**
>
> You know that squeal at every red light.
>
> Drop your bike at 8. Ride it home at 6.
>
> You get the price before we touch a screw.
>
> Book your drop-off.

| Measure | Before | After |
|---|---|---|
| egometer | 2 you / 5 I-we | 5 you / 1 I-we |
| title | 10 words | 5 words |
| words a sentence | 14.5 | 6 |
| syllables for 100 words | 152 | 123 |
| hype or empty words | unique, exceptional | none |
| filler | none | none |
<!-- /demo -->

See also [a cold email](skills/zedkit-copy/examples/cold-email.md) and [the top of a landing page](skills/zedkit-copy/examples/landing.md).

## The three skills

| Skill | Does |
|---|---|
| [zedkit-oodal](skills/zedkit-oodal/SKILL.md) | keeps the work on its goal, with proof |
| [zedkit-www](skills/zedkit-www/SKILL.md) | asks who reads, then what, when, why |
| [zedkit-copy](skills/zedkit-copy/SKILL.md) | writes, rewrites and reviews what gets read |

Copy asks who reads first: a [human](skills/zedkit-copy/who/human.md), an [AI agent](skills/zedkit-copy/who/agent.md), a [search engine](skills/zedkit-copy/who/search.md) or a [machine](skills/zedkit-copy/who/machine.md). For a human, it then asks why they would read on. What moves them: [motives](skills/zedkit-copy/psychology/motives.md). What they should feel: [emotions](skills/zedkit-copy/psychology/emotions.md). How that changes from the first line to the action: the [journey](skills/zedkit-copy/psychology/journey.md). The technique comes last.

It works at three depths: quick for a title, standard for a text, deep for a campaign. The [skill](skills/zedkit-copy/SKILL.md) lists every technique by name, and the [basics](skills/zedkit-copy/techniques/basics.md) show what to count.

## Install

For Claude Code, with Node 18 or later:

```bash
git clone https://github.com/zedtech-fr/zedkit.git
node zedkit/scripts/install.mjs
```

It copies three folders into `~/.claude/skills`. It stops if one is already there, so nothing gets overwritten. Give another folder as an argument if you need one.

Then paste a title and ask: "Use zedkit-copy to improve this." Or type `/zedkit-oodal` and your goal.

Count any draft, in English or French:

```bash
node zedkit/skills/zedkit-copy/scripts/measure.mjs draft.md
```

## What is not proven

Most techniques are craft rules. A few cite research. None has been measured with this kit on real readers. The examples are invented.

## Licence

MIT.

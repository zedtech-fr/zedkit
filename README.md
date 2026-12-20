# ZedKit

[English](README.md) · [Français](README.fr.md)

**You want the 9 am class. The booking page asks if that’s off-peak.**

How would you know?

You could write a better explanation. Or show **9 am · €30** and **2 pm · €40**. The site already knows the answer.

ZedKit helps your AI assistant write an email, simplify a booking flow or review a technical decision. Before rewriting a question, it checks whether anyone still needs to ask it.

[Try it on your project](#get-started) · [Compare the two booking flows](#examples)

<!-- zedkit:inventory:start -->
5 skills · 61 knowledge files · 201 practical cards · 808 examples and counterexamples · 5 small scripts
<!-- zedkit:inventory:end -->

For shop owners, freelancers and developers who work with AI.\
Claude, Claude Code, ChatGPT, Codex, Cursor · Open source, MIT license

[What to ask](#what-to-ask) · [What's inside](#whats-inside) · [What ZedKit cannot know](#what-zedkit-cannot-know) · [Contributing](#contributing)

## Get started

**No install needed.** Paste this into an assistant that can read web pages. Replace the example with your own request.

```text
Read https://raw.githubusercontent.com/zedtech-fr/zedkit/main/TRY.md and use ZedKit.

My customer must pick a rate to see available times. Each time has just one rate.
They can book one or two seats. They must approve the total.
Simplify the flow and check what happens if they change the time.
```

**Install it.** In Claude Code, Codex or Cursor, copy this line:

```
Install the skills from https://github.com/zedtech-fr/zedkit: clone the repository, run node scripts/install.mjs --help and pick the target for your tool.
```

<details>
<summary>Other ways to install</summary>

You need Node.js 18.17 or later. The installer never overwrites anything: if a skill with the same name is already there, it stops.

| Assistant | From source | From a release |
|---|---|---|
| Claude Code (plugin) | `/plugin marketplace add zedtech-fr/zedkit`, then `/plugin install zedkit@zedkit` | not needed |
| Claude | in a clone, `node scripts/build.mjs` writes `dist/ZedKit-Claude-<version>.zip`; upload it in Customize, Plugins | download the same ZIP from the [releases page](https://github.com/zedtech-fr/zedkit/releases) |
| ChatGPT | in a clone, `node scripts/build.mjs` writes `dist/ZedKit-ChatGPT-<version>.zip`; add it as a plugin ZIP in ChatGPT on the web, where that option exists | download the same ZIP |
| Codex | `node scripts/install.mjs --target codex` copies the skills into `~/.agents/skills` | unzip `ZedKit-Skills-<version>.zip` there |
| Cursor | `node scripts/install.mjs --target cursor` (`~/.cursor/skills`), or add `--project` for this project only | unzip `ZedKit-Skills-<version>.zip` into `~/.cursor/skills` |
| Other skill-based agents | `node scripts/install.mjs --dir <its skills folder>` | unzip `ZedKit-Skills-<version>.zip` into it |

```bash
git clone https://github.com/zedtech-fr/zedkit.git
node zedkit/scripts/install.mjs                       # ~/.claude/skills
node zedkit/scripts/install.mjs --target codex        # ~/.agents/skills
node zedkit/scripts/install.mjs --only zedkit-copy,zedkit-find --dry-run
```

- The Claude Code plugin reads the `main` branch of this repository. It is not an official directory or an endorsed listing.
- A ZIP imported by hand is a copy: it does not update itself.
- Releases and their ZIP files: [GitHub Releases](https://github.com/zedtech-fr/zedkit/releases).
- Cursor also reads `~/.agents/skills`, so a Codex install shows up there too. The repository includes a Cursor plugin manifest (`.cursor-plugin/plugin.json`), not submitted to any marketplace.

Updating, removing, fixing a missing skill: [docs/installation.md](docs/installation.md).

</details>

<a id="example"></a>

## Examples

### One seat on Saturday at 9 am. What would you click?

| A · Choose a rate | B · Choose a time |
| --- | --- |
| Off-peak · €30 | **9 am · €30** |
| Standard · €40 | **2 pm · €40** |

In A, you have to try a rate to find out which time it covers. In B, you pick a time and the price follows.

**[View the demo file](examples/booking.html)**, then download it and open it in a browser. Try both paths. Then switch to two seats and change the time before confirming. The total should change from €60 to €80.

<details>
<summary>What does a second pass catch?</summary>

Once the rate choice goes, its explanation can go too. With one seat as the default, the seat selector can sit beside the times. Keep the final confirmation because changing the time can change the total.

If two rates at the same time carry different rights, such as a refundable and a non-refundable ticket, the customer still needs to choose.

</details>

Both flows were written for this fictional workshop to illustrate the method. No payment is taken and no data is sent.

### Which ad would you click?

Two fresh ChatGPT conversations got the same brief, only one with ZedKit. The replies below are translated from French.

A fictional pottery studio offers a Saturday class for beginners. The link opens a calendar.

**A**

> Feel like making something with your hands? Discover pottery in a beginner class for adults every Saturday from 10 am to noon. Shape your own bowl, firing included on site. €38 all in. Pick up your creation two weeks later!
>
> Book your date
>
> **See dates**

**B**

> Want to make your first bowl? Shape it by hand at our workshop for adult beginners this Saturday, from 10 am to noon. We’ll fire it on site after class. Pick it up two weeks later. €38 all in.
>
> **See dates**

<details>
<summary>Which ad used ZedKit?</summary>

**B.** It leads with the bowl and explains when firing happens. A says “every Saturday”, a schedule the brief never promised.

[Read the brief and original replies](examples/ad.md) · [Explore reader motives](skills/zedkit-copy/knowledges/psychology/motives.md)

</details>

[Compare two product pages](examples/product.md) · [See the original experiments and their limits](examples/README.md)

### After the first draft

ZedKit asks the assistant to walk through the result from the beginning. One change can make an explanation, a screen or a layer of code redundant. If a material problem remains, the assistant returns to its cause and checks the whole result again.

To see what actually got checked, ask for a change, the reason and the evidence. [How the loop works and when it stops](docs/architecture.md#what-changed-after-the-first-pass).

## What to ask

Describe the task the way you would to a colleague. You don't need to pick a skill.

| You are... | You could ask |
|---|---|
| A shop owner | @ZedKit Improve this product page. My visitors come from Instagram, on their phone. Don't touch the prices or product names. |
| A freelancer | @ZedKit Rewrite this ad and keep the brand's tone. Tell me what you changed and why. |
| A developer | @ZedKit Here are the specs for my next feature. What did I forget from the user's side? |

Start short: ZedKit will ask if a question matters. To shape the answer, say so in your own words: "Give me only the final text", "Review this without rewriting it", "Give me three alternatives", "Challenge my assumptions".

You can give it a problem, a text, a spec or a user journey. A screenshot or a web address only works if your assistant can read images or browse.

<details>
<summary>How to call it in your assistant</summary>

`@ZedKit` is shorthand. The entry point is a skill called `zedkit-oodal`, and each client has its own syntax:

| Client | How to call it |
|---|---|
| Claude Code | `/zedkit:zedkit-oodal` (plugin) or `/zedkit-oodal` (skills folder) |
| Claude | type `/` or use the `+` button |
| ChatGPT | type `@` and select the skill |
| Codex | type `$`, or run `/skills` |
| Cursor | type `/` in the Agent chat and search `zedkit-oodal` |

If your assistant doesn't pick it up from your request, call ZedKit by name.

</details>

## What's inside

- 🧠 **[A few fundamentals of user psychology](skills/zedkit-copy/knowledges/psychology)**: what makes someone start, carry on, hesitate or give up. Motivation, attention, trust, perceived risk, ethical limits.
- 🧭 **[A few fundamentals of user experience](skills/zedkit-ux/knowledges)**: the steps between an intention and getting it done. First use, cognitive load, errors, resuming, accessibility.
- ✍️ **[A few fundamentals of copywriting](skills/zedkit-copy/knowledges/techniques)**: headlines, structure, readability, arguments, offers, calls to action, brand voice, error messages.

Who reads, and what they need before any technique: [who](skills/zedkit-copy/knowledges/who) and [zedkit-www](skills/zedkit-www/knowledges).

Most of it is practical cards: one technique, two examples, two counterexamples, when to use it and when to leave it alone. Knowing when to skip a technique matters as much as the technique.

A card is not a scientific finding. Most come from practice, a few cite research, and the examples are invented. I only add a source I have actually opened.

### The skills

| Skill | What it does |
|---|---|
| [zedkit-oodal](skills/zedkit-oodal/SKILL.md) | the entry point: sets the goal, checks the result and reopens the step responsible for a gap |
| [zedkit-www](skills/zedkit-www/SKILL.md) | asks who reads or acts, then what, when and why |
| [zedkit-copy](skills/zedkit-copy/SKILL.md) | writes, rewrites and reviews what gets read |
| [zedkit-ux](skills/zedkit-ux/SKILL.md) | designs and reviews what a user can do, from arrival to coming back |
| [zedkit-find](skills/zedkit-find/SKILL.md) | optional: finds the right passage from a problem in your own words |

They are plain Markdown files. You can read all of it without installing anything.

### For developers

Five small Node.js scripts, no dependencies, shipped inside the skills:

| Tool | What it does | What it doesn't do |
|---|---|---|
| [measure.mjs](skills/zedkit-copy/scripts/measure.mjs) | counts a draft: you versus I/we, sentence length, readability, hype and filler words | predict performance |
| [analyse.mjs](skills/zedkit-copy/scripts/analyse.mjs) | the counting logic behind `measure.mjs` | — |
| [ab-verdict.mjs](skills/zedkit-copy/scripts/ab-verdict.mjs) | tells you whether an A/B test you ran elsewhere has enough data to call a winner | run a test |
| [check-review.mjs](skills/zedkit-ux/scripts/check-review.mjs) | checks that a UX review contract is complete and coherent | prove the interface is usable |
| [find.mjs](skills/zedkit-find/scripts/find.mjs) | searches the knowledge files from your words, locally | understand meaning: it is word matching, not an LLM |

```bash
node zedkit/skills/zedkit-find/scripts/find.mjs search --query "the table is empty after a filter" --limit 3
node zedkit/skills/zedkit-copy/scripts/measure.mjs draft.md
```

The root `scripts/` folder is the repository's own tooling (tests, checks, build). It is not packaged.

Going further:

- the OODA(L) and WWW methods: [docs/architecture.md](docs/architecture.md)
- each tool, its limits and a command to run: [docs/tools.md](docs/tools.md)
- evaluation: [docs/evaluation.md](docs/evaluation.md)
- a worked example with numbers: [CycleCare, an invented bike shop](docs/examples/cyclecare.md)

## What ZedKit cannot know

Why did your customer abandon their cart yesterday at 10:37 pm?

I have no idea. Neither does your AI.

To see it, you need a measurement tool, not skills. [Microsoft Clarity](https://clarity.microsoft.com) (free) or [PostHog](https://posthog.com) (open source, with a free tier) record sessions and show **where** your visitors get stuck. **Why** they get stuck usually stays a hypothesis.

In Europe, you will need your visitors' consent first: without it, Clarity only works in part.

Your AI can then spot an inconsistency, identify a possible obstacle, put forward a hypothesis and suggest a way to test it.

To know the real effect of a change, you will still have to observe, ask and measure.

## Contributing

A technique missing? A counterexample you disagree with? A result of yours that contradicts a card?

Contributions are welcome, even if you don't write a line of code. Every project should benefit from what was learned on the previous ones. Mine and yours.

[Open an issue](https://github.com/zedtech-fr/zedkit/issues) · [Contributing guide](CONTRIBUTING.md)

## License

[MIT](LICENSE)
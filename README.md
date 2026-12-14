# ZedKit

[English](README.md) · [Français](README.fr.md)

**Help your AI understand what makes people take action.**

*Your AI knows your business, your brand, your code.*\
*And even what you had for lunch.*

*But does it know what's happening on the other side of the screen?*

ZedKit is an open-source collection of skills, knowledge and tools that brings user psychology, UX and copywriting to AI assistants.

<!-- zedkit:inventory:start -->
5 skills · 47 knowledge files · 132 practical cards · 528 examples and counterexamples · 5 small scripts
<!-- zedkit:inventory:end -->

[Why](#why-zedkit) · [Installation](#installation) · [Usage](#usage) · [Knowledge](#knowledge) · [How it works](#how-it-works) · [What ZedKit cannot know](#what-zedkit-cannot-know) · [Contributing](#contributing)

## Why ZedKit?

On your product page, you wrote "Ships within 48 hours."

On the other side of the screen, someone is wondering: "Will I have it by Saturday?"

You gave an accurate piece of information.\
They still don't have their answer.

You said when the parcel leaves. They want to know when it arrives.

That kind of detail is what I care about with ZedKit. (The situation is invented, to show the kind of detail I mean. It is not a customer case and it does not come with a measured result.)

These days you can build an app, set up an online shop or write an ad campaign in a few hours. You can also spend those few hours building something nobody will use.

So, before your next prompt:

- What will catch your visitor's attention?
- What are they actually trying to get done?
- What might make them hesitate?
- What will make them want to carry on?
- And once they have left, why would they come back?

ZedKit gives your AI methods and knowledge to approach these questions, work them into what it produces, and point out what is still left to check.

## Installation

Pick your assistant. ZedKit is Markdown instructions, plus a few small scripts. The Markdown is what skill-based assistants read. The scripts need a Node.js environment (Node 18 or later) and are optional.

No release has been published yet, so there is nothing to download today. Every row below has a way that works from source, and the release column says what will be available once a release exists.

| Assistant | From source, today | From a release, once published |
|---|---|---|
| Claude Code | `/plugin marketplace add zedtech-fr/zedkit`, then `/plugin install zedkit@zedkit` | not needed |
| Claude | in a clone, `node scripts/build-plugins.mjs` writes `dist/ZedKit-Claude-<version>.zip`; upload it in Customize, Plugins | download the same ZIP from the [releases page](https://github.com/zedtech-fr/zedkit/releases) |
| ChatGPT | in a clone, `node scripts/build-plugins.mjs` writes `dist/ZedKit-ChatGPT-<version>.zip`; add it as a plugin ZIP in ChatGPT on the web, where that option exists | download the same ZIP from the releases page |
| Codex | `node scripts/install.mjs --target codex`, which copies the skills into `~/.agents/skills` | unzip `ZedKit-Skills-<version>.zip` there |
| Cursor | `node scripts/install.mjs --target cursor` (all projects, `~/.cursor/skills`), or add `--project` for this project only (`.cursor/skills`) | unzip `ZedKit-Skills-<version>.zip` into `~/.cursor/skills` |
| Other skill-based agents | `node scripts/install.mjs --dir <its skills folder>` | unzip `ZedKit-Skills-<version>.zip` into it |

From a clone:

```bash
git clone https://github.com/zedtech-fr/zedkit.git
node zedkit/scripts/install.mjs                       # Claude Code skills folder, ~/.claude/skills
node zedkit/scripts/install.mjs --target codex        # ~/.agents/skills
node zedkit/scripts/install.mjs --only zedkit-copy,zedkit-find --dry-run
```

To install only some skills, use `--only` as above. The installer never overwrites: if a skill folder is already there, it stops and installs nothing.

- The `/plugin marketplace add` command reads the `main` branch of this repository. It is not an official directory or an endorsed listing.
- Cursor also reads `~/.agents/skills`, so a Codex install is visible to Cursor too. The repository carries a native Cursor plugin manifest, `.cursor-plugin/plugin.json`, over the same `skills/` folder. It has not been submitted to any marketplace, and I have not loaded it in Cursor.
- A plugin ZIP you import by hand is a copy. It does not update by itself.
- I wrote the steps for Claude, ChatGPT and Codex from each product's own help pages. I have not tried these packages in those clients yet.

Updating, removing, checking a download and fixing a missing skill: [docs/installation.md](docs/installation.md).

## Usage

You can describe the task as you would to a colleague. You do not need to choose a skill first, or know what a skill is.

### Getting started

Installing a skill does not make every assistant use it. Say what you want, and if it does not react, call ZedKit by name. The syntax depends on the client:

| Client | How to call it | Source |
|---|---|---|
| Claude Code | `/zedkit:zedkit-oodal` followed by your request when installed as a plugin, `/zedkit-oodal` when installed in the skills folder | this repository's installer and plugin |
| Claude | type `/` or use the `+` button to list the skills of your plugins | Claude help center, untested here |
| ChatGPT | type `@` and select the skill | OpenAI help, untested here |
| Codex | type `$` and select it, or run `/skills` | Codex documentation, untested here |
| Cursor | type `/` in the Agent chat and search `zedkit-oodal`; installed skills are listed under Customize, Skills | Cursor documentation, untested here |

Whatever the client, the entry point is a skill named `zedkit-oodal`. The examples below write `@ZedKit`, and your client may expect a different form.

### What can I give it?

| You give | What to expect |
|---|---|
| A problem in your own words | ZedKit works from your description and may ask one question |
| A piece of text, a draft, a document | it reads and reviews what you paste or attach |
| A product specification | it reads it, then looks at it from the user's side |
| A user journey, described or listed step by step | it reviews the steps you give it |
| A screenshot | it can only look at it if your assistant can read images |
| A website address | it can only open it if your assistant can browse. Otherwise, paste the text or describe the page |

ZedKit is instructions and knowledge. What it can read, open or see is decided by the assistant that runs it, not by ZedKit. It has no access to your analytics, your customers or your accounts unless you give the assistant that access yourself.

### What can I ask?

| I want to... | What I can ask |
|---|---|
| Improve a product page | @ZedKit What would make a visitor hesitate on this product page? Here is the text. |
| Review a checkout | @ZedKit Review my checkout on mobile. What could discourage a first-time buyer? |
| Design a new feature | @ZedKit Here are the specs for my next feature. What did I forget from the user's side? |
| Rewrite an advertisement | @ZedKit Rewrite this ad and keep my brand's tone. Tell me what you changed and why. |
| Improve an article | @ZedKit Where might my reader drop off in this article? |
| Understand a psychological principle | @ZedKit When can a progress bar discourage a user? |
| Review an existing interface | @ZedKit Review this screen from the point of view of someone who has never seen it. |
| Get only the final text | @ZedKit Rewrite this title. Give me only the final text. |

### How much context?

Start short. You can add detail afterwards.

> @ZedKit Improve this product page.

It works, and ZedKit may ask what the page is for. With more context the answer gets more specific:

> @ZedKit Improve this product page for my handmade soap shop. Visitors are mostly first-time buyers coming from Instagram on their phone. I want more of them to add to cart. Don't change the prices or the product names.

ZedKit asks a question only when the answer would change the result, for instance when "review my checkout" could mean looking for what discourages buyers or preparing a report for a developer. Otherwise it goes ahead and says what it assumed.

### What happens next?

Behind the scenes, ZedKit tries to:

1. Understand what the work is for.
2. Ask a question only if it needs to.
3. Pick the relevant knowledge and method.
4. Do the work you asked for.
5. Check the result against your request.
6. Tell you its assumptions and what it could not verify.

You do not have to understand or choose any of the internal methods (OODA(L), WWW) or skills (copy, UX, find).

### Controlling the output

Say it in your own words:

- "Give me only the final text."
- "Explain every change."
- "Keep my writing style."
- "Challenge my assumptions."
- "Review this without rewriting it."
- "Give me three alternatives."
- "Focus only on the checkout."
- "Do not modify anything yet."

### Advanced usage

For technical readers: call one skill directly (`zedkit-copy`, `zedkit-ux`, `zedkit-find`) where your client lists skills by name; read the [knowledge](skills) as plain files, with no assistant; search it from the command line; count a draft; read an A/B result you already have; check a UX review contract.

```bash
node zedkit/skills/zedkit-find/scripts/find.mjs search --query "the table is empty after a filter" --limit 3
node zedkit/skills/zedkit-copy/scripts/measure.mjs draft.md
```

Each tool, its limits and a command you can run: [docs/tools.md](docs/tools.md). A worked example with its numbers: [CycleCare, an invented bike shop](docs/examples/cyclecare.md).

## Knowledge

ZedKit grows gradually around three complementary disciplines. Most of it is professional practice, a few cards cite research, and the examples are invented. I only add an evidence line to a card for a source I have opened.

### 🧠 A few fundamentals of user psychology

Understanding what motivates someone to start, carry on, hesitate or give up.

- Needs, motivations and obstacles
- Attention and curiosity
- Emotions and the reading journey
- Trust and perceived risk
- Persuasion and decision mechanisms
- Ethical limits

[Explore the psychology knowledge](skills/zedkit-copy/knowledges/psychology)

### 🧭 A few fundamentals of user experience

Designing the steps between an intention and its completion.

- Discovery and first use
- Cognitive load and understanding
- Progress and feedback
- Autonomy and control
- Errors, interruptions and resuming
- Accessibility and measuring the experience

[Explore the UX knowledge](skills/zedkit-ux/knowledges)

### ✍️ A few fundamentals of copywriting

Choosing words for the person who will read them, the context, and what they are trying to do.

- Headlines and hooks
- Structure and rhythm
- Readability and clarity
- Argument and credibility
- Building offers
- Calls to action
- Brand voice and identity
- Microcopy and error messages

[Explore the writing techniques](skills/zedkit-copy/knowledges/techniques)

Who the reader is, and what they need before the technique, is in [who](skills/zedkit-copy/knowledges/who) and in [zedkit-www](skills/zedkit-www/knowledges).

---

This knowledge is open to read, with or without an AI. If you know a subject better than I do, your contributions are welcome.

### What is a card?

Most of the knowledge is written as practical cards: one technique, two examples and two counterexamples in different contexts, when to use it, and when not to. Knowing when to leave a technique alone matters as much as the technique. The counts above are not an estimate: they are counted from the files each time the README is refreshed. Not every knowledge file is made of cards, and a card is not a scientific finding.

## How it works

I separated what the AI should know, what it should know how to do, and what it can check.

### Skills: methods

What to do, when, how to approach a task, and how to judge the result. You never have to select one. They are plain Markdown.

| Skill | What it does |
|---|---|
| [zedkit-oodal](skills/zedkit-oodal/SKILL.md) | the entry point: asks what the work is for, runs it in steps, checks the result |
| [zedkit-www](skills/zedkit-www/SKILL.md) | asks who reads or acts, then what, when and why |
| [zedkit-copy](skills/zedkit-copy/SKILL.md) | writes, rewrites and reviews what gets read |
| [zedkit-ux](skills/zedkit-ux/SKILL.md) | designs and reviews what a user can do, from arrival to leaving and coming back |
| [zedkit-find](skills/zedkit-find/SKILL.md) | optional: finds the right passage of the others from a problem in your own words |

OODA(L) and WWW are working methods inside `zedkit-oodal` and `zedkit-www`. They are described for contributors in [docs/architecture.md](docs/architecture.md); using ZedKit does not require them.

### Knowledge: what is known about a subject

The `knowledges/` folders hold what is known about a subject, apart from the method. It can be consulted on its own and reused across different tasks. The idea is progressive: the host reads a short description of each skill, opens the full instructions when the task matches, and opens a knowledge file only when a decision needs it. I cannot promise that every host does exactly this. And since it is Markdown, you can read all of it without installing an assistant.

### Tools: checks that run

Small scripts shipped inside the skills, in plain Node.js with no dependency.

| Tool | What it does |
|---|---|
| [measure.mjs](skills/zedkit-copy/scripts/measure.mjs) | counts a draft: you versus I-we, sentence length, readability, hype and filler words. These are indicators, not a prediction of performance |
| [analyse.mjs](skills/zedkit-copy/scripts/analyse.mjs) | the counting logic behind `measure.mjs` |
| [ab-verdict.mjs](skills/zedkit-copy/scripts/ab-verdict.mjs) | reads the results of an A/B test you ran elsewhere and says whether they are enough to call a gap. It does not run a test |
| [check-review.mjs](skills/zedkit-ux/scripts/check-review.mjs) | checks that a UX review contract is complete and coherent. It does not show that the interface is usable |
| [find.mjs](skills/zedkit-find/scripts/find.mjs) | searches the knowledge files from your words, locally. It is a word match, not an LLM, an embedding service or a research agent |

These are the tools that ship in the packages. The `scripts/` folder at the root of the repository is development tooling (checks, tests, the build): it is not packaged. More in [docs/architecture.md](docs/architecture.md) and [docs/evaluation.md](docs/evaluation.md).

## What ZedKit cannot know

Why did your customer abandon their cart yesterday at 10:37 pm?

I have no idea. Neither does your AI.

It can spot an inconsistency, identify a possible obstacle, put forward a hypothesis and suggest a way to test it.

To know the real effect of a change, you will still have to observe, ask and measure.

| Level | Question |
|---|---|
| Compliance | Was the requested work done? |
| Quality | Are the choices relevant and defensible? |
| Real effect | Did user behavior change? |

ZedKit's checks mostly sit on the first level. Its effect on real readers or users has not been measured, and following a method does not guarantee a business result. The search is a local word match: a request in French finds less than one in English. The examples are invented. Details: [docs/evaluation.md](docs/evaluation.md).

## Contributing

A technique missing? A counterexample you find debatable? A reference worth adding? A result of yours that contradicts a recommendation in this repository?

Contributions are welcome, even if you don't write a line of code.

Every new project should be able to benefit from what was learned on the previous ones. Mine and yours.

[Open an issue](https://github.com/zedtech-fr/zedkit/issues) · [Contributing guide](CONTRIBUTING.md)

## License

[MIT](LICENSE)

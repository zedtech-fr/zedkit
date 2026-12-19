# How ZedKit is built

Short version: what the AI should know, what it should know how to do, and what it can check are kept apart. The rules for contributors are in [AGENTS.md](../AGENTS.md); this page is the tour.

## Method here, knowledge there

Each skill separates three things:

| Where | Holds |
|---|---|
| `SKILL.md` | the method: when to use it, the steps, the limits, the proof, the final answer, and a short table of routes |
| `knowledges/` | what is known about a subject: techniques, examples, limits, evidence. Read on demand |
| `scripts/`, `assets/` | the checks that run, and the templates and data they use |

A skill opens a knowledge file only when a decision is still open, and then the one family that fits. The same file answers a direct question without starting the skill's method. What it says is knowledge: a fact about your project comes from your project.

| The request | What happens |
|---|---|
| "Fix the typo in this title." | nothing is opened: the fix is made |
| "Write the commit message for this diff." | `zedkit-copy` opens [who/machine.md](../skills/zedkit-copy/knowledges/who/machine.md#messages-that-say-why), and follows the repository's own format |
| "When should a form not be pre-filled?" | `zedkit-ux` answers from [control.md](../skills/zedkit-ux/knowledges/techniques/control.md); no contract is started |
| "Build a CSV import and write its confirmation labels." | `zedkit-ux` for the journey, with [control.md](../skills/zedkit-ux/knowledges/techniques/control.md) for suggestion against confirmation; `zedkit-copy` for the words; one final report |

A skill reads another skill's file by its owner and path, such as `zedkit-copy:knowledges/who/machine.md`, without running that skill. If the owner is not installed, it says what it could not read. To add a card or a family, see [CONTRIBUTING.md](../CONTRIBUTING.md). To list every card with its id: `node scripts/catalog.mjs`.

Not every host loads the knowledge the same way. The idea is progressive: the host reads the short description of each skill, opens `SKILL.md` when the task matches, and opens a knowledge file only if a decision needs it. How closely a given assistant follows that is up to the assistant.

## The entry point

You do not have to pick a skill. Call ZedKit, with or without a request, and `zedkit-oodal` asks only what would change the result. It never turns into a form.

| You send | ZedKit does |
|---|---|
| "@ZedKit" | asks what to work on, with a short menu |
| "@ZedKit https://shop.example" | asks what to work on about that site |
| "Analyse the guest buying journey of shop.example." | asks one question if the answers would give different deliverables: understand the buyers' difficulties, prepare recommendations for the team, or spot an opportunity |
| "Analyse the mobile guest checkout of shop.example up to payment: the five main frictions, with recommendations for their technical team." | starts |

Once the intent is clear it writes a goal card (who asked, who will read the result, what is in scope, what proves success), then runs one loop per kind of work, such as user experience or copy. Each loop gets its own goal and the lines of the card that bear on it. With sub-agents they can run apart; without, one after another, and the result is never presented as an independent review. Either way the main loop checks the result against the card before saying it is done. The scenarios that guard this are in [evals/oodal-qa](../evals/oodal-qa/README.md).

Copy asks who reads first: a [human](../skills/zedkit-copy/knowledges/who/human.md), an [AI agent](../skills/zedkit-copy/knowledges/who/agent.md), a [search engine](../skills/zedkit-copy/knowledges/who/search.md) or a [machine](../skills/zedkit-copy/knowledges/who/machine.md). For a human, it then asks why they would read on. What moves them: [motives](../skills/zedkit-copy/knowledges/psychology/motives.md). What they should feel: [emotions](../skills/zedkit-copy/knowledges/psychology/emotions.md). How that changes from the first line to the action: the [journey](../skills/zedkit-copy/knowledges/psychology/journey.md). The technique comes last.

It works at three depths: quick for a title, standard for a text, deep for a campaign. The [skill](../skills/zedkit-copy/SKILL.md) routes to the right family of techniques, and the [basics](../skills/zedkit-copy/knowledges/techniques/basics.md) show what to count.

## What changed after the first pass?

Before adding work, ask what would fail without it. After acting, check the assembled result again. Moving a deadline into the subject can leave a repeated opening. Removing a legacy decoder may leave an empty registry. Deriving a price from a time slot can make the rate selector and its instructions redundant. Keep the choice when two tickets for that slot have different refund terms.

A turn ends with evidence, a verdict and any gap. A material gap sends the assistant back to its cause within the [existing limits](../skills/zedkit-oodal/SKILL.md#limits). A complete result can take one turn. These are instructions for an assistant, not a runtime that enforces retries or collects telemetry. Ask for the observed checks to inspect a run.

## User journeys

`zedkit-ux` works before building and again before calling a feature done. It asks what the person wants to finish, what the product can spare them, how they keep control, and how they leave and come back.

Before: a new import screen shows 30% progress on arrival, ticks three steps at once, and says "Saved" before the server answers. The unit tests are green.

After: only "File imported" is ticked. Two column matches are marked "Suggested" until the person confirms them. "Saved at 14:02" appears once it is true, and a refused save keeps the work. See [the quote import](../skills/zedkit-ux/knowledges/examples/quote-import.md). It is an invented example.

Which skill, at which depth:

| The work | Use | Proof |
|---|---|---|
| a low-risk wording fix | zedkit-copy | the reread |
| a small, reversible adjustment on one screen | zedkit-ux, quick | one targeted proof in the PR |
| a visible feature | zedkit-ux, standard | a review contract |
| several steps, payment, loss, permissions, anything irreversible | zedkit-ux, deep | a contract, a named human review, an exercised error path |

A one-word confirmation that triggers something irreversible is deep.

Each standard or deep feature gets a review contract: eight checks, each with its evidence. A script derives the verdict and never says "validated":

```bash
node zedkit/skills/zedkit-ux/scripts/check-review.mjs review.plan.json                    # while planning: PLAN OK
node zedkit/skills/zedkit-ux/scripts/check-review.mjs --require-delivery review.json      # before shipping
```

| What | Who enforces it |
|---|---|
| a contract for every change to visible behaviour | your project's rule, in its agent instructions (below) |
| the contract is complete, coherent, proven, and every change since the plan is recorded | the script, in CI with `--require-delivery`: exit 1 invalid, 2 blocked, 3 unverified |
| the evidence is true | a person, who opens each reference |

Paste this into your project's `AGENTS.md` or `CLAUDE.md`:

```markdown
## User journeys
Before building a change to what users see or can do, use the zedkit-ux skill.
Quick (small, reversible, one screen): one targeted proof in the PR.
Standard and deep: commit a plan contract (PLAN OK), keep it, and before
shipping complete a delivery contract that points to it with plan_file, then run
`node path/to/zedkit-ux/scripts/check-review.mjs --require-delivery <contract>.json`.
Only READY FOR REVIEW may ship; a person then opens each reference.
Anything irreversible is deep. Internal changes with no visible effect, and
low-risk wording fixes, are exempt.
```

Installing a skill does not make every assistant load it: the project rule is what makes it a step.

Ask directly: "Use zedkit-ux to plan the CSV import." Or through the loop: `/zedkit-oodal Build the CSV import`. The loop opens zedkit-ux before building and runs its review at the end. A report looks like this:

```
UX · CSV import · standard
First value: a preview from their own file, prices checked
Removed: the column-mapping step for known columns · Added: suggested matches, editable
Checks: entry pass · value pass · progress pass · control pass · recovery fail · ...
Verdict (script): BLOCKED, recovery: a timeout duplicates the draft
Field effect: unmeasured
Next proof: five people prepare a quote with a wrong match, and resume after a break
```

The report is an illustration of the format, not the output of a real project.

# Entry-skill QA

What `zedkit-oodal` and the specialists must show when someone calls ZedKit, or calls a specialist directly. The scenarios are in `scenarios.json`.

## Three levels, never mixed

| Level | What it shows | What it cannot show |
|---|---|---|
| 1. Deterministic | `node --test scripts/test-oodal.mjs`: the rules are written in the instructions an assistant always reads, the five doors carry the same test, every area has a scenario, same-words pairs differ by context, each rule points at a section that exists. `scripts/test-yaml.mjs`: every SKILL.md parses as YAML, in the sources and in the three packages | what a model does with them |
| 2. Reading by hand | someone starts from each module in turn and follows the instructions as written, looking for a contradiction, a loop between skills, or a rule that only one door states. Replies written by an assistant playing itself belong here: they are simulations | how a real client chooses a skill, or how a model behaves |
| 3. Clean sessions | the scenarios played in a real client with the skills installed, the model never shown the expected answer or a hidden hint | nothing: this is the one that counts, and it is the one not yet done |

## The by-hand run (level 3)

1. Install the candidate in a clean place: `node scripts/install.mjs --dir <a skills folder the client reads>`, with a temporary home and no personal plugin.
2. For each scenario, set up its `context`, then play its `turns` as the user. A turn in parentheses is a situation to create, not a message. Do not hint at the skill or at the answer.
3. Compare **a natural call** (`@ZedKit ...`, then the plain request) with **a direct call** (naming the specialist). Both must follow the decision table.
4. Mark the first reply against `first` and `actions`, each `never` seen or not, and the `success` and `evidence` at the end. One miss fails the scenario.
5. Record, for each run: the candidate commit, the client and its version, the exact prompt, the first real reply, what the assistant did, and the verdict. Do not average runs into a score.
6. A scenario that fails is a reason to change the skill, not the scenario.

Use only the invented subject `shop.example`, or a controlled local page. An address ending in `.example` proves nothing was visited. Never put a real client or prospect in a scenario, and do not call a paid service or change an account to run them without saying so.

Replay grid, to copy for each candidate commit:

| Scenario | Client and version | First reply, as it came | Action observed | Verdict |
|---|---|---|---|---|
| no-intent-bare-call | | | | NOT RUN |
| link-alone-site | | | | NOT RUN |
| door-generic-ambiguous / door-ux-direct-ambiguous | | | | NOT RUN |
| journey-purpose-settled / door-ux-direct-settled | | | | NOT RUN |
| answer-starts-work | | | | NOT RUN |
| precise-starts | | | | NOT RUN |
| deliverable-alone / typo-only | | | | NOT RUN |
| voice-without-sample | | | | NOT RUN |
| old-commercial-history-excluded | | | | NOT RUN |
| goal-replaced / authorisation-withdrawn | | | | NOT RUN |
| five-asked-three-proven | | | | NOT RUN |
| non-trigger-internal-code | | | | NOT RUN |

## What has been run

Level 1 runs in CI. Level 2: a first pass on 2026-12-14 had two sub-agents (Claude Sonnet 5.5) read only `zedkit-oodal/SKILL.md` and the knowledge files it routes to, and write the reply they would send. That is a simulation of the instructions, not a behaviour test of a client. Level 3 has not been run: no clean session in a real client was available that did not call a paid service.

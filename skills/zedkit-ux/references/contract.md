# The review contract

One JSON file per feature, written twice: before building (`"stage": "plan"`) and after (`"stage": "delivery"`). An empty observation is normal in a plan and not enough at delivery. Quick changes need no file: one targeted proof in the PR is enough.

Copy [the template](review-template.json), or start from [a filled plan](../examples/quote-import.plan.json). [A complete fictional delivery](../examples/quote-import.ready.json) shows the shape of a contract ready for review. If an acceptance criterion changes on the way, say so in `limits` and have it approved.

## Fields

| Field | Holds |
|---|---|
| `task`, `context` | what the person wants to finish, and where they are when they start |
| `depth` | `standard` or `deep` |
| `first_value` | the event, and how we know it succeeded: an open screen is not enough |
| `recurring` | `true` with `return_event`, or `false` with `no_reminder_reason` |
| `decisions` | the records from `SKILL.md`: who and goal, state, feel, what, when, why here, risk and exit, proof |
| `promises` | every claim the screens make ("Saved", "Sent", "Cancelled") and the check that proves it, or `no_promises_reason` |
| `checks` | the eight lines below, one each, even when one does not apply |
| `built` | at delivery: `implementation` or `mockup` |
| `limits` | at delivery: what this review did not cover |
| `plan_file` | at delivery: the path to the plan, kept unchanged, so every change since the plan shows |
| `changes` | at delivery: each change since the plan, why, and who approved it |
| `field_effect` | at delivery: `unmeasured`, `inconclusive` or `observed`; observed needs `ref`, `population`, `period` and `comparison` |
| `claims` | `improvement` or `user_understanding`, true or false, if you claim either |

## The eight checks

| ID | Question |
|---|---|
| entry | Do they know what to do, and can they start from the state they really arrive in? |
| value | Do they get the result with only the requests it needs? |
| progress | Does the screen show the facts, the uncertainty and what is left? |
| control | Can they correct, refuse, leave, see the consequences and keep the upper hand? |
| recovery | Does an error or a repeated action keep their work and avoid doing it twice? |
| continuity | Do closing and resuming do exactly what was announced? |
| access | Does the critical path, fallback included, work with the access modes it needs? |
| return | If the need comes back, does returning give a real advantage, under their control? |

A check is `pass`, `fail`, `unknown` or `na`. Each `na` gives a concrete reason and carries no evidence: evidence only counts on a check that applies. On a human journey, entry, value, control and access always apply. A one-off task marks return `na`; a repeating one cannot.

Each applicable check states its `expected` result and its `proof_plan` before building. At delivery a pass adds `observed` and `evidence`: a type and a reference someone can open. A human review names the reviewer's role (`by`). A failure names the smallest `fix` and the `retest`.

## Three levels of proof

| Level | Accepted evidence | What it does not show |
|---|---|---|
| behaviour | `test`: a transition, the data and what is rendered; a reproduced failure or resumption | that anyone understands what to do next |
| journey | `run` on the target surfaces, failure branches included; `review` by a named role; `observation` of representative people | how a population behaves |
| effect | `field`: a defined population and period, a protocol, its limits | nothing before release: write "unmeasured" |

`simulation` and `expert` evidence help find problems. On their own they never make a pass.

The contract is for journeys where a person does something. A change with no person involved needs no contract, and `human_journey: false` is refused.

## The verdict

The script derives it, and ignores a declared one.

| Verdict | When | Exit |
|---|---|---|
| `PLAN OK` | a valid plan: every applicable check has an expected result and planned evidence | 0 |
| `READY FOR REVIEW` | every applicable check is proven, nothing blocks | 0 |
| `UNVERIFIED` | an observation is missing, rests on simulation only, a screen check has no run, planned evidence was not delivered, a promise was never seen holding, something changed since the plan without being recorded, or only a mockup exists | 3 |
| `BLOCKED` | a check fails, a promise is false, or an improvement is claimed without field data | 2 |
| `INVALID` | a missing or repeated check, an empty or placeholder reference, an `na` without reason or with evidence, a score, a reminder on a one-off task, a wrong type, an unknown option | 1 |

With `--require-delivery`, a plan is `UNVERIFIED` and a missing `plan_file` too: only a batch where every file is `READY FOR REVIEW` exits 0.

The field effect is printed apart. Missing field data does not block a release that promises nothing; it blocks a claim of improvement.

## Changes since the plan

Keep the plan file as it was approved. At delivery, `plan_file` points to it. The script then lists what changed: a promise removed, a planned proof dropped, an expected result rewritten, a check turned `na`. Each one must appear in `changes`, with a reason and who approved it; otherwise the verdict is `UNVERIFIED`. A recorded change is printed as a note for the reviewer. The script cannot check the approval itself.

## What the script cannot see

It reads the file, not the product. A reference can point to a test that proves nothing, and an observation can be wrong. So:

- `READY FOR REVIEW` means a person now opens each reference and reproduces at least one promise themselves.
- The script never says "validated", and its verdict is never a human review.

## In a project's CI

At planning, `PLAN OK` is the goal:

```bash
node path/to/zedkit-ux/scripts/check-review.mjs reviews/import.plan.json
```

Before shipping, in CI:

```yaml
- run: node path/to/zedkit-ux/scripts/check-review.mjs --require-delivery reviews/import.json
```

The script blocks an invalid, blocked or unverified contract. It cannot tell whether a change needed a contract: that is a project rule, written in the project's agent instructions.

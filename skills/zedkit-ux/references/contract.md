# The review contract

One JSON file per feature, written twice: before building (`"stage": "plan"`) and after (`"stage": "delivery"`). An empty observation is normal in a plan and not enough at delivery. Quick changes need no file: one targeted proof in the PR is enough.

Copy [the template](../assets/review-template.json), or start from [a filled plan](../assets/quote-import.plan.json). [A complete fictional delivery](../assets/quote-import.ready.json) shows the shape of a contract ready for review. If an acceptance criterion changes on the way, say so in `limits` and have it approved.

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
| `changes` | at delivery: each change since the plan: `target` (the exact key the script prints), `change`, `reason`, `approved_by` |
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

## Evidence

Accepted types: `test`, `run`, `review`, `observation`, `field`. `simulation` and `expert` help find problems and never make a pass on their own. A check that someone must see on a screen (entry, progress, control, continuity) needs a `run`, a `review` or an `observation`. What each level shows, and what it does not, is in [criteria](../knowledges/references/criteria.md#three-levels-of-proof).

The contract is for journeys where a person does something. A change with no person involved needs no contract, and `human_journey: false` is refused.

## The verdict

The script derives it, and ignores a declared one.

| Verdict | When | Exit |
|---|---|---|
| `PLAN OK` | a valid plan: every applicable check has an expected result and planned evidence | 0 |
| `READY FOR REVIEW` | every applicable check is proven, nothing blocks | 0 |
| `UNVERIFIED` | an observation is missing, rests on simulation only, a screen check has no run, planned evidence was not delivered, a promise was never seen holding, something changed since the plan without being recorded precisely, a deep plan lacks its deep proofs, or only a mockup exists | 3 |
| `BLOCKED` | a check fails, a promise is false, or an improvement is claimed without field data | 2 |
| `INVALID` | a missing or repeated check, a plan that is missing, unreadable or invalid, an empty or placeholder reference, an `na` without reason or with evidence, a score, a reminder on a one-off task, a wrong type, an unknown option | 1 |

With `--require-delivery`, a plan is `UNVERIFIED` and a missing `plan_file` too: only a batch where every file is `READY FOR REVIEW` exits 0.

The field effect is printed apart. Missing field data does not block a release that promises nothing; it blocks a claim of improvement.

## Changes since the plan

Keep the plan file as it was approved. At delivery, `plan_file` points to it, relative to the delivery file. The script first reads that plan with the same rules as any plan: a missing file, invalid JSON, a wrong type or a plan that is itself `INVALID` makes the delivery `INVALID`, with the reason.

It then lists what the delivery says differently from the plan:

| Change | `target` to write |
|---|---|
| a promise removed | `promise:<says>` |
| a promise moved to another check, text unchanged | `promise-check:<says>` |
| a check turned `na` | `check:<id>:na` |
| a planned proof dropped | `check:<id>:proof:<type>` |
| an expected result rewritten | `check:<id>:expected` |
| the first value's event or success rewritten | `first_value.event`, `first_value.success` |
| `recurring` changed | `recurring` |
| a deep plan delivered at another depth | `depth` |

Each one must appear in `changes`, with `target`, `change`, `reason` and `approved_by`; otherwise the verdict is `UNVERIFIED`. One entry covers one change: an entry that names several, or an unrelated approval, covers none. An older entry without `target` still counts when its `change` text names every term of a single change (the check id and the dropped proof type, for instance); the new kinds (first value, moved promise, depth, recurring) need `target`. A recorded change is printed as a note: the change is declared, the approval is declared, and the script checked neither who approved nor whether they did.

A plan that was `deep` keeps its deep requirements at delivery whatever the delivery says: a named human review, and an error path exercised by a test or a run. Lowering the depth is a change to record, and it never replaces those proofs.

## What the script cannot see

It reads the file, not the product. `READY FOR REVIEW` means a person now opens each reference and reproduces at least one promise themselves. The script never says "validated", and its verdict is never a human review. Why: [criteria](../knowledges/references/criteria.md#what-the-script-cannot-see).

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

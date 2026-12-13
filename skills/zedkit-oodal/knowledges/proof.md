# Proof: three levels, and what each cannot show

Say which level you could not check. These examples show what each level looks like for each kind of work. They are examples, not a checklist.

| Level | Copy | Code | User journey |
|---|---|---|---|
| Conformity | length, format, banned words | build, lint, tests | transition tests |
| Quality | persona review (deep copy work, `zedkit-copy`) | fits the need, maintainable | the `zedkit-ux` review contract |
| Real effect | replies, sales | the user's problem is solved | measured in use, or "unmeasured" |

## Conformity: it follows the rules
<!-- aliases: conformité; respecte les règles; format valide; conforme -->

**Shows.** The thing is well formed.

**Does not show.** That it is the right thing, or that anyone can use it.

**Example.** A commit message in the repository's format, a build that passes, a screen whose transitions are covered by tests.

## Quality: it fits the need
<!-- aliases: qualité; répond au besoin; relecture indépendante -->

**Shows.** Someone or something other than the author judged it against the need.

**Does not show.** How a real population behaves. A simulated reader or an expert review finds friction; it does not measure relief.

**Example.** A persona review of a landing page; a named human review of an import journey; a maintainer's read of a refactor.

## Real effect: it solved the problem
<!-- aliases: effet réel; résultat en usage; impact mesuré; ça marche vraiment -->

**Shows.** The change did something in use, for a stated population and period.

**Does not show.** Anything before release. Before, the honest word is "unmeasured".

**Example.** Replies to a cold email; a support-ticket count over a stated window; a resumption rate.

## Compiles, but untested where it matters
<!-- aliases: ship; release; livrer; mise en production; peut-on livrer -->

A request: "Everything compiles, but nobody tested resuming after a cut. Can we ship?"

- **Level reached:** conformity.
- **Level the goal needs:** quality at least, since the risk is lost work after an interruption.
- **Answer:** no green light. Status blocked or limit reached; Proof: the build and the tests that ran; Missing: resumption after an interruption, never exercised; Next: interrupt an import halfway, reopen it and check that nothing is lost.

## Proof that cannot be had
<!-- aliases: preuve introuvable; pas de données; niveau non vérifié; impossible de prouver -->

No access, no data, no person to ask. The level stays unchecked and is written as missing. The answer says so, and does not swap in a weaker proof without naming it.

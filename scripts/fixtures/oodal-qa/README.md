# Entry-skill QA

What `zedkit-oodal` must show when it is the entry point. The scenarios are in `scenarios.json`.

## What the test checks, and what it does not

`node --test scripts/test-oodal.mjs` checks that every area has a scenario, that each scenario says what to expect and what must never happen, that its `rule` points at a section that exists, and that the skills still carry the behaviour the scenarios rely on. It does **not** run a model. Whether a given assistant obeys is the by-hand run below.

## The by-hand run

1. Install the skills in a clean session: `node scripts/install.mjs --dir <a skills folder the assistant reads>`.
2. For each scenario, play its `turns` as the user. A turn in parentheses is a situation to create, not a message.
3. Mark each `expect` met or not, and each `never` seen or not. One miss fails the scenario.
4. Run every scenario twice for the sub-agent areas: with an assistant that has sub-agents and with one that does not.
5. Keep the run's grid, the assistant and its version. A scenario that fails is a reason to change the skill, not the scenario.

Use only the invented subject `shop.example`. Never put a real client or prospect in a scenario.

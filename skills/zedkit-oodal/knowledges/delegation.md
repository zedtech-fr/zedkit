# Delegation: handing off to a loop, with or without sub-agents

A nested loop starts with nothing but its hand-off. What is not in the hand-off does not exist for it.

## What a loop receives
<!-- aliases: what to hand to a loop; contenu du hand-off -->

Send, in this order:

1. **The goal card**, whole.
2. **This loop's goal and its success**, in one line each.
3. **The skill that owns the work**, and the depth.
4. **What is already known**: facts, files, outputs of earlier loops, tagged.
5. **What to return**: the output, the proof for each point, the unknowns, and what it could not check.
6. **What it must not do**: change the card, widen the scope, ask the person.

**Limit.** A hand-off that says only "analyse the checkout" loses the audience and the stop point. If the goal card does not fit in the hand-off, it is too long.

## Running the loops in parallel
<!-- aliases: loops in parallel; boucles en parallèle -->

Run independent loops in parallel. Give each one a hand-off. When they return:

- read each output before using it: "done" is a claim, not a proof;
- check each against its own success, then against the card;
- re-run or correct a loop whose output lacks proof, instead of patching it silently.

A sub-agent cannot see the conversation. It does not know what the person said earlier unless the hand-off says it.

## Running the loops one by one
<!-- aliases: loops one after another; boucles à la suite -->

Run the loops one after another in the same conversation.

1. Reread the card before each loop.
2. Work in the loop's goal only; keep its findings apart from the others.
3. Finish its Learn step before the next starts.
4. Say in the output that one model played every loop: independent review is not independent.

The method is the same; only the isolation is lost. A loop that cannot be isolated is a reason to keep the split small.

## The parent stays responsible
<!-- aliases: parent is responsible; responsabilité du parent -->

The parent owns the card, the consolidation, the check against Success and the answer. It does not forward a loop's output as its own. If a loop fails, the parent decides: retry in that loop, go back to Decide, or report it as missing.

**Example.** The UX loop returns five frictions, one without a reproduction. The parent either sends it back for the evidence or marks the friction as a hypothesis in the output. It does not list it as observed.

## A loop that gets stuck
<!-- aliases: sub-loop failure; sous-boucle en échec -->

A nested loop stops after two turns without progress and returns: the status (stalled), the log, the gap. The parent reads [failures](failures.md#telling-the-causes-apart) and chooses where to go back to. It does not restart the same hand-off unchanged.

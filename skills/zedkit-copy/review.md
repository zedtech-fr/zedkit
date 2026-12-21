# Review: check copy before it ships

Use the [proof for the audience](knowledges/references/panels.md#proof-by-reader). Simulate readers for deep human copy and standard audits or reviews of copy asking a new reader to act. Skip quick and mechanical work.

## Persona review
<!-- aliases: relecture par persona -->

**1. Frame the decision.** Identify the question, expected action and actual reading context. Distinguish the place you found an ad from the feed where someone sees it. In an [audit](knowledges/references/panels.md#simulated-readers-for-a-single-ad), review the unchanged original first. One version suffices. For a comparison use two or three supplied or requested variants.

**2. Choose the [panel size](knowledges/references/panels.md#panel-sizes)** by stakes before collecting reactions. Report planned and completed profiles. Mark partial runs and never extrapolate. If none ran, give a direct review and disclose the missing panel.

**3. Set up profiles.** Use the product, price, channel and audience. Give each profile an ID, situation, aim, doubts and starting emotion. Before showing the copy, choose one plausible primary motive from the [seven-motive grid](knowledges/psychology/motives.md#motives) or mark it unclear. Describe it in ordinary language, such as saving effort or taking pride in a job well done. Vary motives where the offer supports them. Never force all seven or treat the grid as a psychological diagnosis. Include a typical buyer, an indifferent passer-by, a sceptic, someone just outside the target and, whenever the copy names people, an origin, handwork or a group, one reader who reads against it (the ethical or hostile reading) and one who belongs to the group named. Mark assumptions. Keep IDs, starting emotions and primary motives fixed across versions and retests.

**4. Collect separate responses.** Give each reader the same available material without authorship, expected verdict or other reactions. Where authorised and supported, use fresh sub-agents in parallel batches of up to ten, within host limits. Otherwise simulate one reader at a time and record each response before the next. Disclose shared models or context. Never claim independence or blind testing without it. Rotate presentation order only for comparisons.

For comparisons, [lock the choice first](knowledges/references/panels.md#choose-by-a-blind-read). Keep the prompts below for the follow-up, before revealing identities. A diagnostic review of one version needs no vote.

For each profile and version record [these moments](knowledges/references/panels.md#what-each-reader-reports). For an action, distinguish leaving to act from abandoning. A reader who skips the story to order has found the next step. Do not rank versions by full reads or infer a completed order from intent. Count an attention stop only with a specific cue. Record an exit separately. Allow a missing fact or no identifiable word. For persuasive copy, ask before suggesting any interpretation: “What comes to mind, if anything? How does it leave you feeling, if anything? What would you want to do next, if anything, and why?” Record the cue or absence of one. Only then ask, as a separate prompt: “What else could this be taken to mean, and by whom?” Record “none” as a full answer. Never probe for a second reading the reader did not produce, and flag in the report any second reading that appears only after this prompt. Then ask, as a third prompt: “Who do you picture here, and is any of it yours?” Record the person pictured and any part the reader owns, or “nobody”, which is a full answer. If a scene comes up, ask where the reader is in it. A feeling or an urge to start can stand on its own. Keep recognition (who they picture, what is theirs), desire for the outcome and intent to act separate, in the notes and in the summary. A reader can see the scene and still walk away. Never ask for a score.

**5. Check the [journey](knowledges/psychology/journey.md).** Compare expected and simulated reactions passage by passage. Link any simulated [emotional shift](knowledges/psychology/emotions.md) to a cue and the motive it touches. Allow no shift or insufficient information. Keep the intended emotion out of the reader brief. Separate visible defects from inferred reasons. A repeated objection suggests a testable hypothesis.

For persuasive work, distinguish a missing reason to care from an unanswered objection. Include cases where the image is clear but irrelevant or off-putting. An urge to try without a mental picture can be enough. A clear answer may also be sufficient. If the premise fails across versions, apply the [creative check](SKILL.md#4-ship) within the existing retest limit. An audit alone stops at diagnosis.

**6. Summarise.** Label the panel simulated. For each version report the number of completed readers, attention stops, full reads and intended actions. Count each profile once per measure. Rank exits and objections by distinct profiles per issue, with passage, reason and affected segment. Objection groups may overlap.

For each version, break down completed profiles by primary motive, including unclear. Count each ID in one group only. Within each group report how many found their motive supported, frustrated, mixed or unresolved, then separately how many would act. Give the group size beside each count. Cite the passage behind a split even if totals tie. Never extrapolate from a small simulated group. Preserve minority reasons for acting and flag serious factual issues regardless of frequency. Never turn simulated remarks into customer quotes.

**7. Respect the scope.** End an audit with findings unless edits were requested. When rewriting, address the main issue with verified facts and rerun the affected profiles, at most twice. This paired diagnostic cannot validate blind preference. Use fresh readers for a new selection. Compare the same action for the same IDs before and after. Rerun everyone before comparing full totals, including lost actions. See the [paired example](knowledges/references/panels.md#simulated-readers-for-a-single-ad).

**8. State what to verify** with real readers or observed actions. Keep any private notes separate from the deliverable.

## Real people and real numbers
<!-- aliases: test A/B; résultats réels -->

Use only real exposure and action counts in the script below. Once sent, change one thing at a time and count the action; the protocol with five to ten people is in [panels](knowledges/references/panels.md#real-people-before-sending). Write the test and its size before it starts, and read it once at that size: [measurement](knowledges/references/measurement.md).

```bash
node <skill folder>/scripts/ab-verdict.mjs --plan RATE_A_PERCENT RATE_B_PERCENT            # before: size per variant
node <skill folder>/scripts/ab-verdict.mjs SHOWN_A ACTIONS_A SHOWN_B ACTIONS_B --planned N  # after: check the gap against the plan
```

## Before you ship
<!-- aliases: avant de publier; dernière vérification; prêt à publier -->

- [ ] Every number, name, delay and result comes from the facts given; otherwise mark `[to confirm]`.
- [ ] The text delivers on the title. In a scene, the right person does each part.
- [ ] One clear action when needed. The next step and any remaining work match the promise. Flag unverified paths.
- [ ] Nothing in [limits](knowledges/references/limits.md) is crossed.
- [ ] Check [word budgets](SKILL.md#word-budgets) after edits, manually if necessary. At standard and deep depth use [readability measures](knowledges/techniques/basics.md) as guidance when available.

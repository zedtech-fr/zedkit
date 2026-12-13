#!/usr/bin/env node
// Measure how well find.mjs retrieves knowledge from a described problem, against two plainer methods,
// on the same corpus and the same needs (scripts/fixtures/find-eval/).
//   node scripts/eval-find.mjs [--split tune|held|dev|all] [--json] [--failures]
// Titles only and full text use the same words and the same sections. They have no abstention rule: any match is a result.
// Ranking (top1, top3) and the decision the agent acts on (the same, with status ok) are counted apart, as are false
// ambiguities, real ambiguities found, abstentions and off-topic answers. The counting lives in scripts/lib/find-eval.mjs.
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SPLITS, evaluate } from "./lib/find-eval.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const split = args.includes("--split") ? args[args.indexOf("--split") + 1] : "all";
if (!SPLITS.includes(split)) {
  console.error("Usage: node scripts/eval-find.mjs [--split tune|held|dev|all] [--json] [--failures]");
  process.exit(1);
}

const result = evaluate(ROOT, split);

if (flag("--json")) {
  console.log(JSON.stringify({ ...result, failures: flag("--failures") ? result.failures : undefined }, null, 2));
} else {
  const pad = (s, n) => String(s).padEnd(n);
  const of = (a, b) => `${a}/${b}`;
  console.log(`split: ${split}   sections: ${result.sections}   families: ${result.needs}`);
  console.log("top1/top3: a target is first / in the first three.  ok: and the status is ok.  false amb: a clear need flagged ambiguous.");
  console.log("amb found: a real ambiguity flagged.  abstained: off-topic requests that got no result.  retry: second try used.\n");
  console.log(`${pad("engine", 22)}${pad("mode", 24)}${pad("needs", 6)}${pad("top1", 6)}${pad("top3", 6)}${pad("top1 ok", 8)}${pad("top3 ok", 8)}${pad("no_match", 9)}${pad("false amb", 10)}${pad("amb found", 10)}${pad("abstained", 10)}retry`);
  for (const r of result.report)
    console.log(
      `${pad(r.engine, 22)}${pad(r.mode, 24)}${pad(r.needs, 6)}${pad(r.top1, 6)}${pad(r.top3, 6)}${pad(r.top1Ok, 8)}${pad(r.top3Ok, 8)}${pad(r.noMatch, 9)}${pad(r.falseAmbiguous, 10)}${pad(of(r.ambiguousFlagged, r.ambiguous), 10)}${pad(of(r.offtopic - r.offtopicAnswered, r.offtopic), 10)}${r.retried || ""}`,
    );
  console.log("\nThe \"FR + rewording always\" mode hands every request a prepared English rewording. It is not a capability of the tool.");
  console.log("The \"FR, then one rewording\" mode retries once when the first answer matches fewer than two of the person's words or nothing:");
  console.log("a mechanical stand-in for the judgement an assistant makes, never looking at the target.");
  if (flag("--failures")) {
    console.log("\nfailures (retained)");
    for (const f of result.failures.filter((x) => x.engine === "retained")) console.log(`  ${f.mode} ${f.family}: ${f.why} [${f.status}]  ${f.got.join(" | ")}`);
  }
}

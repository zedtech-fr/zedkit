#!/usr/bin/env node
// Measure how well find.mjs retrieves knowledge from a described problem, against two plainer methods,
// on the same corpus and the same needs (scripts/fixtures/find-eval/needs.json).
//   node scripts/eval-find.mjs [--split tune|held|all] [--json] [--failures]
// Titles only and full text use the same words and the same sections. They have no abstention rule: any match is a result.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndex, search, tokenize } from "../skills/zedkit-find/scripts/find.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const split = args.includes("--split") ? args[args.indexOf("--split") + 1] : "all";
if (!["tune", "held", "all"].includes(split)) {
  console.error("Usage: node scripts/eval-find.mjs [--split tune|held|all] [--json] [--failures]");
  process.exit(1);
}

const needs = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/find-eval/needs.json"), "utf8")).families;
const index = buildIndex(join(ROOT, "skills"));
const bare = buildIndex(join(ROOT, "skills"), { aliases: false });

// ---- The two plainer methods: one BM25 over a chosen set of fields, no rules --------------------------------

function bm25(fields) {
  const docs = index.docs.map((d) => ({ d, toks: fields.flatMap((f) => d.f[f]) }));
  const df = new Map();
  for (const x of docs) for (const t of new Set(x.toks)) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = docs.reduce((n, x) => n + x.toks.length, 0) / docs.length;
  return ({ query, also = "", limit = 3 }) => {
    const terms = [...new Set([...tokenize(query), ...tokenize(also)])];
    const scored = [];
    for (const { d, toks } of docs) {
      let s = 0;
      for (const t of terms) {
        const tf = toks.filter((x) => x === t).length;
        if (!tf) continue;
        const n = df.get(t);
        s += Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)) * ((tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * toks.length) / avg)));
      }
      if (s > 0) scored.push({ d, s });
    }
    scored.sort((a, b) => b.s - a.s || a.d.id.localeCompare(b.d.id));
    return { status: scored.length ? "ok" : "no_match", results: scored.slice(0, limit).map(({ d }) => ({ id: d.id })) };
  };
}

const engines = {
  "titles only": bm25(["title"]),
  "full text": bm25(["title", "parents", "text", "bad"]),
  "retained, no aliases": ({ query, also, limit }) => search(bare, { query, also, limit }),
  "retained": ({ query, also, limit }) => search(index, { query, also, limit }),
};

// ---- Scoring ---------------------------------------------------------------------------------------------------

const hit = (result, targets) =>
  targets.some((t) => (t.startsWith("file:") ? result.id.split("#")[0] === t.slice(5) : result.id === t));

const modes = [
  ["FR raw", (f) => ({ query: f.fr }), "fr"],
  ["EN raw", (f) => ({ query: f.en }), "en"],
  ["FR + agent rewording", (f) => ({ query: f.fr, also: f.also }), "fr"],
];

const report = [];
const failures = [];
for (const [name, run] of Object.entries(engines)) {
  for (const [mode, build] of modes) {
    const row = { engine: name, mode, needs: 0, top1: 0, top3: 0, missed: 0, offtopic: 0, offtopicWithResults: 0, ambiguous: 0, ambiguousFlagged: 0, ambiguousNoMatch: 0 };
    for (const f of needs) {
      if (split !== "all" && f.split !== split) continue;
      const out = run({ ...build(f), limit: 3 });
      if (f.kind === "offtopic") {
        row.offtopic += 1;
        if (out.results.length) {
          row.offtopicWithResults += 1;
          failures.push({ engine: name, mode, family: f.family, why: "results for an off-topic request", got: out.results.map((r) => r.id) });
        }
      } else if (f.kind === "ambiguous") {
        row.ambiguous += 1;
        if (out.status === "ambiguous") row.ambiguousFlagged += 1;
        else if (out.status === "no_match") row.ambiguousNoMatch += 1;
        else failures.push({ engine: name, mode, family: f.family, why: "ambiguous request answered as if clear", got: out.results.map((r) => r.id) });
      } else {
        row.needs += 1;
        const ranks = out.results.map((r) => hit(r, f.targets));
        if (ranks[0]) row.top1 += 1;
        if (ranks.some(Boolean)) row.top3 += 1;
        if (out.status === "no_match") row.missed += 1;
        if (!ranks.some(Boolean)) failures.push({ engine: name, mode, family: f.family, why: out.status === "no_match" ? "abstained" : "no target in the first three", got: out.results.map((r) => r.id) });
      }
    }
    report.push(row);
  }
}

if (flag("--json")) {
  console.log(JSON.stringify({ split, sections: index.docs.length, report, failures: flag("--failures") ? failures : undefined }, null, 2));
} else {
  console.log(`split: ${split}   sections: ${index.docs.length}   need families scored with a target; off-topic and ambiguous reported apart\n`);
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${pad("engine", 22)}${pad("mode", 22)}${pad("needs", 6)}${pad("top1", 6)}${pad("top3", 6)}${pad("no_match", 9)}${pad("offtopic results", 17)}${pad("ambiguous flagged", 18)}ambiguous no_match`);
  for (const r of report)
    console.log(`${pad(r.engine, 22)}${pad(r.mode, 22)}${pad(r.needs, 6)}${pad(r.top1, 6)}${pad(r.top3, 6)}${pad(r.missed, 9)}${pad(`${r.offtopicWithResults}/${r.offtopic}`, 17)}${pad(`${r.ambiguousFlagged}/${r.ambiguous}`, 18)}${r.ambiguousNoMatch}/${r.ambiguous}`);
  if (flag("--failures")) {
    console.log("\nfailures");
    for (const f of failures.filter((x) => x.engine === "retained")) console.log(`  ${f.mode} ${f.family}: ${f.why}  ${f.got.join(" | ")}`);
  }
}

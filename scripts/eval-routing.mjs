#!/usr/bin/env node
// Watch routing dilution while knowledge is added: the same briefs, the first three ids find returns now, against the
// three frozen when the stack began (evals/routing/briefs.json). An evaluation, run by hand: it never blocks.
//   node scripts/eval-routing.mjs            report the drift
//   node scripts/eval-routing.mjs --json     the same, as JSON
//   node scripts/eval-routing.mjs --freeze   write the current answers as the reference; refused if a reference exists
//   node scripts/eval-routing.mjs --freeze --force   replace an existing reference (between stacks only)
// "kept": the frozen first answer is still in the first three. "pushed out": it left the first three.
// "status": ok, ambiguous or no_match changed. "new": ids that entered the first three. A new id is not a fault:
// it may be the better answer. The report says what moved; a person decides whether it should have.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndex, search } from "../skills/zedkit-find/scripts/find.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "evals/routing/briefs.json");
const args = process.argv.slice(2);
const KNOWN = new Set(["--json", "--freeze", "--force"]);
const unknown = args.filter((a) => !KNOWN.has(a));
if (unknown.length || (args.includes("--force") && !args.includes("--freeze"))) {
  console.error(`Unknown or misplaced argument: ${unknown.join(" ") || "--force without --freeze"}`);
  console.error("Usage: node scripts/eval-routing.mjs [--json] | --freeze [--force]");
  process.exit(2);
}
const data = JSON.parse(readFileSync(FILE, "utf8"));
const index = buildIndex(join(ROOT, "skills"));

const answer = (q) => {
  const r = search(index, { query: q });
  return { status: r.status, top3: r.results.slice(0, 3).map((x) => x.id) };
};

if (args.includes("--freeze")) {
  if (data.frozen_at && !args.includes("--force")) {
    console.error(`A reference already exists (${data.frozen_at}). Refreeze only between stacks, with --freeze --force.`);
    process.exit(3);
  }
  for (const b of data.briefs) b.frozen = answer(b.query);
  data.frozen_at = `${index.docs.length} sections`;
  writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`frozen ${data.briefs.length} briefs on ${data.frozen_at}`);
  process.exit(0);
}

const rows = data.briefs.map((b) => {
  const now = answer(b.query);
  const was = b.frozen ?? { status: "unfrozen", top3: [] };
  const first = was.top3[0];
  return {
    id: b.id,
    kind: b.kind,
    kept: first ? now.top3.includes(first) : null,
    rank: first ? now.top3.indexOf(first) + 1 || null : null,
    status: was.status === now.status ? null : `${was.status} -> ${now.status}`,
    entered: now.top3.filter((x) => !was.top3.includes(x)),
    now: now.top3,
  };
});
const briefs = rows.filter((r) => r.kind === "brief");
const summary = {
  sections: index.docs.length,
  frozen_at: data.frozen_at,
  briefs: briefs.length,
  kept_first: briefs.filter((r) => r.kept).length,
  pushed_out: briefs.filter((r) => r.kept === false).map((r) => r.id),
  status_changed: rows.filter((r) => r.status).map((r) => `${r.id} ${r.status}`),
  controls_with_new_entries: rows.filter((r) => r.kind === "control" && r.entered.length).map((r) => r.id),
};

if (args.includes("--json")) console.log(JSON.stringify({ summary, rows }, null, 2));
else {
  console.log(`sections now: ${summary.sections}   frozen on: ${summary.frozen_at}`);
  console.log(`briefs whose frozen first answer is still in the first three: ${summary.kept_first}/${summary.briefs}`);
  console.log(`pushed out: ${summary.pushed_out.join(", ") || "none"}`);
  console.log(`status changed: ${summary.status_changed.join("; ") || "none"}`);
  console.log(`controls that now pull a new id: ${summary.controls_with_new_entries.join(", ") || "none"}\n`);
  for (const r of rows)
    if (r.kept === false || r.status || r.entered.length)
      console.log(`${r.id} (${r.kind})${r.rank ? ` frozen first now #${r.rank}` : r.kept === false ? " frozen first gone" : ""}${r.status ? ` [${r.status}]` : ""}\n   new: ${r.entered.join(", ") || "-"}`);
}

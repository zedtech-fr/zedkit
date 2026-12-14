#!/usr/bin/env node
// List every section of every knowledge file, derived from the titles. Nothing to maintain by hand.
// It is for finding a card by name; the skills do not load it.
//   node scripts/catalog.mjs [--skill zedkit-copy] [--json]
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateSkills } from "./lib/skills.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const only = args.includes("--skill") ? args[args.indexOf("--skill") + 1] : null;
const unknown = args.filter((a, i) => !["--json", "--skill"].includes(a) && args[i - 1] !== "--skill");
if (unknown.length || (args.includes("--skill") && !only)) {
  console.error("Usage: node scripts/catalog.mjs [--skill <name>] [--json]");
  process.exit(1);
}

const { catalog, skills } = validateSkills(join(ROOT, "skills"));
if (only && !skills.includes(only)) {
  console.error(`No skill named ${only}. Skills: ${skills.join(", ")}`);
  process.exit(1);
}
const rows = catalog.filter((r) => !only || r.owner === only);
if (args.includes("--json")) console.log(JSON.stringify(rows, null, 2));
else {
  let last = "";
  for (const r of rows) {
    if (r.path !== `${last}`) console.log(`\n${r.owner}/${r.path}`);
    last = r.path;
    console.log(`  ${r.title}  ->  ${r.id}`);
  }
}

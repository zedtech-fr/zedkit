#!/usr/bin/env node
// Grade a reply (read from a file or from standard input) against the checks of one QA scenario.
//   node scripts/grade-reply.mjs --scenario typo-only [--file reply.txt]
// Exit 0 when the reply passes every check, 1 when it does not, 2 on a usage error (unknown scenario, a scenario with no
// executable check). It reads the text only: it does not say whether an assistant followed the skills.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { grade } from "./lib/qa-grade.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const known = new Set(["--scenario", "--file"]);
const given = new Map();
for (let i = 0; i < args.length; i += 2) {
  if (!known.has(args[i]) || args[i + 1] === undefined || args[i + 1].startsWith("--")) {
    console.error("Usage: node scripts/grade-reply.mjs --scenario <id> [--file reply.txt]");
    process.exit(2);
  }
  given.set(args[i], args[i + 1]);
}
const id = given.get("--scenario");
const file = given.get("--file");
if (!id) {
  console.error("Usage: node scripts/grade-reply.mjs --scenario <id> [--file reply.txt]");
  process.exit(2);
}
const qa = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/oodal-qa/scenarios.json"), "utf8"));
const scenario = qa.scenarios.find((s) => s.id === id);
if (!scenario) {
  console.error(`No scenario named ${id}.`);
  process.exit(2);
}
if (!scenario.checks) {
  console.error(`${id} has no executable check: judge it by hand against its expect and never lines.`);
  process.exit(2);
}
const reply = file ? readFileSync(file, "utf8") : readFileSync(0, "utf8");
const { ok, failures } = grade(reply, scenario.checks);
console.log(ok ? `PASS ${id}` : `FAIL ${id}`);
failures.forEach((f) => console.log(`  - ${f}`));
process.exit(ok ? 0 : 1);

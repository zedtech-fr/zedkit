#!/usr/bin/env node
// What a skill costs to load: the entry file, and what sits behind it. Bytes and words, not tokens.
//   node scripts/sizes.mjs                  this tree
//   node scripts/sizes.mjs --ref <sha>      a commit, to compare with
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inventory } from "./lib/inventory.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const ref = args.includes("--ref") ? args[args.indexOf("--ref") + 1] : null;
if ((args.length && !ref) || (ref && args.length !== 2)) {
  console.error("Usage: node scripts/sizes.mjs [--ref <git ref>]");
  process.exit(1);
}
let root = ROOT;
let tmp = null;
if (ref) {
  tmp = mkdtempSync(join(tmpdir(), "zedkit-sizes-"));
  execFileSync("tar", ["-x", "-C", tmp], { input: execFileSync("git", ["-C", ROOT, "archive", ref, "skills"], { maxBuffer: 1 << 28 }) });
  root = tmp;
}
try {
  const files = inventory(root);
  const per = {};
  for (const [rel, f] of Object.entries(files)) {
    const s = (per[f.skill] ??= { entryBytes: 0, entryWords: 0, otherBytes: 0, otherWords: 0 });
    const entry = rel.endsWith("/SKILL.md");
    s[entry ? "entryBytes" : "otherBytes"] += f.bytes;
    s[entry ? "entryWords" : "otherWords"] += f.words;
  }
  console.log(`${ref ?? "working tree"}\nskill            SKILL.md bytes  words   behind it bytes  words`);
  for (const [skill, s] of Object.entries(per))
    console.log(`${skill.padEnd(16)} ${String(s.entryBytes).padStart(14)} ${String(s.entryWords).padStart(6)} ${String(s.otherBytes).padStart(16)} ${String(s.otherWords).padStart(6)}`);
} finally {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
}

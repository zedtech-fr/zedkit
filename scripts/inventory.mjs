#!/usr/bin/env node
// Print what the skills hold, as JSON, for this tree or for any git ref (the parent of a change).
//   node scripts/inventory.mjs                 this tree
//   node scripts/inventory.mjs --ref <sha>     a commit, without checking it out
//   node scripts/inventory.mjs --summary       counts only
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inventory, isCardFile } from "./lib/inventory.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const ref = args.includes("--ref") ? args[args.indexOf("--ref") + 1] : null;
if (args.includes("--ref") && !ref) {
  console.error("Usage: node scripts/inventory.mjs [--ref <git ref>] [--summary]");
  process.exit(1);
}

let root = ROOT;
let tmp = null;
if (ref) {
  tmp = mkdtempSync(join(tmpdir(), "zedkit-inventory-"));
  const tar = execFileSync("git", ["-C", ROOT, "archive", ref, "skills"], { maxBuffer: 1 << 28 });
  execFileSync("tar", ["-x", "-C", tmp], { input: tar });
  root = tmp;
}
try {
  const files = inventory(root);
  if (!args.includes("--summary")) console.log(JSON.stringify({ ref: ref ?? "working tree", files }, null, 2));
  else {
    const per = {};
    for (const [rel, f] of Object.entries(files)) {
      const s = (per[f.skill] ??= { files: 0, cards: 0, words: 0 });
      s.files += 1;
      s.words += f.words;
      if (isCardFile(rel)) s.cards += f.headings.filter(([level]) => level === 2).length;
    }
    console.log(JSON.stringify(per, null, 2));
  }
} finally {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
}

#!/usr/bin/env node
// Build the plugin packages and the static install page into dist/: the same bytes every time for the same sources and Node.
//   node scripts/build.mjs [--out dist] [--check]
// Next to each package it writes <package>.sha256 (that package alone) and one SHA256SUMS for all of them. The install page
// goes to <out>/site/. --check builds the packages twice in memory, compares, and writes nothing.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildAll, consistency, sumFileFor, sumsFor, versionOf } from "./lib/dist.mjs";
import { render } from "./lib/site.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const outIndex = args.indexOf("--out");
const out = resolve(ROOT, outIndex >= 0 ? args[outIndex + 1] ?? "" : "dist");
const known = args.filter((a, i) => !["--check", "--out"].includes(a) && args[i - 1] !== "--out");
if (known.length || (outIndex >= 0 && !args[outIndex + 1])) {
  console.error("Usage: node scripts/build.mjs [--out dist] [--check]");
  process.exit(2);
}
const problems = consistency(ROOT);
if (problems.length) {
  problems.forEach((p) => console.error(p));
  process.exit(1);
}
const first = buildAll(ROOT);
if (check) {
  if (sumsFor(first) !== sumsFor(buildAll(ROOT))) {
    console.error("The build is not deterministic.");
    process.exit(1);
  }
  console.log(`${versionOf(ROOT)}: ${first.length} packages, identical on a second build`);
  process.exit(0);
}
mkdirSync(out, { recursive: true });
for (const b of first) {
  writeFileSync(join(out, b.fileName), b.zip);
  writeFileSync(join(out, `${b.fileName}.sha256`), sumFileFor(b));
}
writeFileSync(join(out, "SHA256SUMS"), sumsFor(first));
for (const b of first) console.log(`${b.fileName}  ${b.size} bytes  ${b.entries.length} files  sha256 ${b.sha256.slice(0, 12)}…`);
for (const [lang, path] of [["en", "install"], ["fr", "fr/install"]]) {
  mkdirSync(join(out, "site", path), { recursive: true });
  writeFileSync(join(out, "site", path, "index.html"), render(ROOT, lang));
  console.log(join(out, "site", path, "index.html"));
}

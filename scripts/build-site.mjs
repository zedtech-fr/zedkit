#!/usr/bin/env node
// Build the static install page into dist/site/ (install/index.html and fr/install/index.html).
// It needs no server and no network. Publishing it is a separate step.
//   node scripts/build-site.mjs [--out dist/site]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { consistency } from "./lib/dist.mjs";
import { render } from "./lib/site.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const i = args.indexOf("--out");
if (args.some((a, k) => a !== "--out" && args[k - 1] !== "--out") || (i >= 0 && !args[i + 1])) {
  console.error("Usage: node scripts/build-site.mjs [--out dist/site]");
  process.exit(2);
}
const out = resolve(ROOT, i >= 0 ? args[i + 1] : "dist/site");
const problems = consistency(ROOT);
if (problems.length) {
  problems.forEach((p) => console.error(p));
  process.exit(1);
}
for (const [lang, path] of [["en", "install"], ["fr", "fr/install"]]) {
  mkdirSync(join(out, path), { recursive: true });
  writeFileSync(join(out, path, "index.html"), render(ROOT, lang));
  console.log(`${join(out, path, "index.html")}`);
}

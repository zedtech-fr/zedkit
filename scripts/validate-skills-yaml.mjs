#!/usr/bin/env node
// The strict check of every SKILL.md front matter, with a real YAML parser, on the sources and on the built packages.
//   node scripts/validate-skills-yaml.mjs [--dist <folder>] [--require-dist]
//   npm run validate:yaml            builds into dist/ and checks the bytes it just wrote
// Needs `npm ci` once (development dependency `yaml`, pinned and locked). Never skipped: without it, it fails and says so.
// Exit 0 valid, 1 a problem found, 2 usage, 3 the parser is not installed.
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MissingParser, loadYaml, validateStrict } from "./lib/strict-skills.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const at = args.indexOf("--dist");
const dist = at >= 0 ? resolve(args[at + 1] ?? "") : null;
const requireDist = args.includes("--require-dist");
const known = args.filter((a, i) => !["--dist", "--require-dist"].includes(a) && args[i - 1] !== "--dist");
if (known.length || (at >= 0 && !args[at + 1]) || (requireDist && !dist)) {
  console.error("Usage: node scripts/validate-skills-yaml.mjs [--dist <folder>] [--require-dist]");
  process.exit(2);
}
let YAML;
try {
  YAML = await loadYaml();
} catch (e) {
  if (!(e instanceof MissingParser)) throw e;
  console.error(e.message);
  process.exit(3);
}
const { errors, notes } = validateStrict(YAML, { root: ROOT, dist, requireDist });
notes.forEach((n) => console.log(n));
errors.forEach((e) => console.log(`ERROR ${e}`));
console.log(errors.length ? `${errors.length} errors: nothing may be published` : "front matter valid in the sources and in every package checked");
process.exit(errors.length ? 1 : 0);

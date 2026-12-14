#!/usr/bin/env node
// Check skills, knowledge files, the routes to them, the manifests, and the links of the documents.
//   node scripts/check.mjs [--write]
// Counts shown in the README inventory and in the examples are generated: when stale they are a warning, never an error,
// and --write refreshes them. Nothing is rewritten without --write.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { analyse } from "../skills/zedkit-copy/scripts/analyse.mjs";
import { consistency } from "./lib/dist.mjs";
import { validateSkills } from "./lib/skills.mjs";
import { facts } from "./lib/facts.mjs";
import { READMES, linkErrors, withInventory } from "./lib/docs.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rel = (path) => relative(ROOT, path).replaceAll("\\", "/");
const result = validateSkills(join(ROOT, "skills"));
const errors = [...result.errors.map((e) => `skills/${e}`)];
const warnings = result.warnings.map((w) => `skills/${w}`);
const { skills, cards } = result;
errors.push(...consistency(ROOT));

// The public documents: every link and anchor must resolve.
errors.push(...linkErrors(ROOT));

// Counts shown in the examples and the README come from the texts beside them.
const WRITE = process.argv.includes("--write");
const EXAMPLES = join(ROOT, "skills", "zedkit-copy", "knowledges", "examples");

const section = (text, title) => text.split(`\n## ${title}\n`)[1]?.split("\n## ")[0].trim() ?? "";
const unquote = (quote) => quote.replace(/^> ?/gm, "");
const ego = ({ egometer }) => `${egometer.all.you} you / ${egometer.all.us} I-we`;
const list = (items) => items.join(", ") || "none";

function counts(before, after) {
  const [a, b] = [before, after].map((quote) => analyse(unquote(quote), "en"));
  const rows = [
    ["egometer", ego(a), ego(b)],
    ["title", `${a.title.words} words`, `${b.title.words} words`],
    ["words a sentence", a.wordsPerSentence, b.wordsPerSentence],
    ["syllables for 100 words", a.syllablesPer100Words, b.syllablesPer100Words],
    ["hype or empty words", list(a.hype), list(b.hype)],
    ["filler", list(a.filler), list(b.filler)],
  ];
  return ["| Measure | Before | After |", "|---|---|---|", ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
}

function refresh(path, next) {
  if (readFileSync(path, "utf8") === next) return;
  if (WRITE) writeFileSync(path, next);
  else warnings.push(`${rel(path)}: stale counts, run node scripts/check.mjs --write`);
}

for (const name of readdirSync(EXAMPLES)) {
  const path = join(EXAMPLES, name);
  const text = readFileSync(path, "utf8");
  if (!text.includes("\n## What the count says\n")) continue; // only an example with this section gets a generated table
  const table = counts(section(text, "❌ Before"), section(text, "✅ After"));
  refresh(path, text.replace(/(\n## What the count says\n\n)[\s\S]*?(\n\n## )/, (_, head, tail) => head + table + tail));
}

const ad = readFileSync(join(EXAMPLES, "ad.md"), "utf8");
const [before, after] = [section(ad, "❌ Before"), section(ad, "✅ After")];
const demo = `**Before**\n\n${before}\n\n**After**\n\n${after}\n\n${counts(before, after)}`;
const cyclecare = join(ROOT, "docs", "examples", "cyclecare.md");
const DEMO = /(<!-- demo -->\n)[\s\S]*?(<!-- \/demo -->)/;
const front = readFileSync(cyclecare, "utf8");
if (DEMO.test(front)) refresh(cyclecare, front.replace(DEMO, (_, head, tail) => `${head}${demo}\n${tail}`));

// The inventory of each README is counted from the files, never typed.
const counted = facts(ROOT);
for (const [lang, name] of Object.entries(READMES)) {
  const path = join(ROOT, name);
  if (!existsSync(path)) continue;
  const text = readFileSync(path, "utf8");
  const next = withInventory(text, lang, counted);
  if (next !== null) refresh(path, next);
}

warnings.forEach((w) => console.log(`warning: ${w}`));
errors.forEach((e) => console.log(e));
console.log(`${skills.length} skills, ${cards} cards, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);

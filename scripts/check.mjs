#!/usr/bin/env node
// Check skills, knowledge files, the routes to them, links, anchors and the counts shown in examples. No dependency.
//   node scripts/check.mjs [--write]     (--write refreshes the counts)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { analyse } from "../skills/zedkit-copy/scripts/analyse.mjs";
import { consistency } from "./lib/dist.mjs";
import { validateSkills } from "./lib/skills.mjs";
import { facts } from "./lib/facts.mjs";
import { READMES, docErrors, linkErrors, withInventory } from "./lib/docs.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rel = (path) => relative(ROOT, path).replaceAll("\\", "/");
const result = validateSkills(join(ROOT, "skills"));
const errors = [...result.errors.map((e) => `skills/${e}`)];
const { skills, cards } = result;
errors.push(...consistency(ROOT));

// The public documents (both READMEs, docs/, AGENTS.md, CONTRIBUTING.md): every link and anchor must resolve.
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
  else errors.push(`${rel(path)}: stale counts, run node scripts/check.mjs --write`);
}

for (const name of readdirSync(EXAMPLES)) {
  const path = join(EXAMPLES, name);
  const text = readFileSync(path, "utf8");
  const table = counts(section(text, "❌ Before"), section(text, "✅ After"));
  if (!text.includes("\n## What the count says\n")) errors.push(`${rel(path)}: no "What the count says" section`);
  refresh(path, text.replace(/(\n## What the count says\n\n)[\s\S]*?(\n\n## )/, (_, head, tail) => head + table + tail));
}

const ad = readFileSync(join(EXAMPLES, "ad.md"), "utf8");
const [before, after] = [section(ad, "❌ Before"), section(ad, "✅ After")];
const demo = `**Before**\n\n${before}\n\n**After**\n\n${after}\n\n${counts(before, after)}`;
const cyclecare = join(ROOT, "docs", "examples", "cyclecare.md");
const DEMO = /(<!-- demo -->\n)[\s\S]*?(<!-- \/demo -->)/;
const front = readFileSync(cyclecare, "utf8");
if (!DEMO.test(front)) errors.push("docs/examples/cyclecare.md: the demo markers are missing");
refresh(cyclecare, front.replace(DEMO, (_, head, tail) => `${head}${demo}\n${tail}`));

// The inventory of each README is counted from the files, never typed.
// Counts from a corpus that already fails a check are not worth comparing: the failure above says what to fix first.
const counted = facts(ROOT);
for (const [lang, name] of Object.entries(READMES)) {
  if (errors.length) break;
  const path = join(ROOT, name);
  if (!existsSync(path)) continue;
  const text = readFileSync(path, "utf8");
  const next = withInventory(text, lang, counted);
  if (next !== null) refresh(path, next);
}

// Both READMEs: sections, language links, tagline, install commands, skills listed, docs linked.
errors.push(...docErrors(ROOT, skills));

errors.forEach((e) => console.log(e));
console.log(`${skills.length} skills, ${cards} cards, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);

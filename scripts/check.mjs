#!/usr/bin/env node
// Check skills, knowledge files, the routes to them, links, anchors and the counts shown in examples. No dependency.
//   node scripts/check.mjs [--write]     (--write refreshes the counts)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { analyse } from "../skills/zedkit-copy/scripts/analyse.mjs";
import { headings, links } from "./lib/md.mjs";
import { consistency } from "./lib/dist.mjs";
import { validateSkills } from "./lib/skills.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rel = (path) => relative(ROOT, path).replaceAll("\\", "/");
const result = validateSkills(join(ROOT, "skills"));
const errors = [...result.errors.map((e) => `skills/${e}`)];
const { skills, cards } = result;
errors.push(...consistency(ROOT));

// The repo's own documents: every link and anchor must resolve.
for (const name of ["README.md", "AGENTS.md", "CONTRIBUTING.md"]) {
  const path = join(ROOT, name);
  if (!existsSync(path)) continue;
  const text = readFileSync(path, "utf8");
  for (const link of links(text)) {
    if (/^(https?:|mailto:)/.test(link.target)) continue;
    const target = link.path ? resolve(dirname(path), link.path) : path;
    if (!existsSync(target)) {
      errors.push(`${name}:${link.line}: broken link ${link.target}`);
      continue;
    }
    if (link.hash && target.endsWith(".md") && !headings(readFileSync(target, "utf8")).some((h) => h.anchor === link.hash))
      errors.push(`${name}:${link.line}: no heading for anchor #${link.hash} in ${rel(target)}`);
  }
}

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
const readme = join(ROOT, "README.md");
const DEMO = /(<!-- demo -->\n)[\s\S]*?(<!-- \/demo -->)/;
const front = readFileSync(readme, "utf8");
if (!DEMO.test(front)) errors.push("README.md: the demo markers are missing");
refresh(readme, front.replace(DEMO, (_, head, tail) => `${head}${demo}\n${tail}`));

// Every skill is in the README.
const listing = readFileSync(join(ROOT, "README.md"), "utf8");
for (const skill of skills) if (!listing.includes(`(skills/${skill}/SKILL.md)`)) errors.push(`README.md: ${skill} is not listed`);

errors.forEach((e) => console.log(e));
console.log(`${skills.length} skills, ${cards} cards, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);

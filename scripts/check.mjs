#!/usr/bin/env node
// Check skills, technique cards, the index, links and the counts shown in examples. No dependency.
//   node scripts/check.mjs [--write]     (--write refreshes the counts)
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { analyse } from "../skills/zedkit-copy/scripts/analyse.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MAX_WORDS = 1400; // past this, split the family
const MUST_HAVE = ["**Use it when**", "**Not when**"];
const PAIRS = 2; // two bad and good examples a card, in different contexts

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    if (name === ".git" || name === "node_modules") return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const errors = [];
const rel = (path) => relative(ROOT, path).replaceAll("\\", "/");
const docs = new Map(walk(ROOT).filter((p) => p.endsWith(".md")).map((p) => [p, readFileSync(p, "utf8")]));
const skills = readdirSync(join(ROOT, "skills"));
let cards = 0;

for (const [path, text] of docs) {
  for (const [, link] of text.matchAll(/\]\(([^)\s#]+)\)/g)) {
    if (!link.startsWith("http") && !existsSync(resolve(dirname(path), link)))
      errors.push(`${rel(path)}: broken link ${link}`);
  }
}

for (const skill of skills) {
  const dir = join(ROOT, "skills", skill);
  const index = docs.get(join(dir, "SKILL.md")) ?? "";
  const head = index.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const meta = Object.fromEntries(head.split("\n").map((l) => [l.split(": ")[0], l.slice(l.indexOf(": ") + 2)]));
  if (!skill.startsWith("zedkit-")) errors.push(`${skill}: the name must start with zedkit-, so it overwrites nobody's skill`);
  if (meta.name !== skill) errors.push(`${skill}/SKILL.md: name must match the folder`);
  if (!meta.description || meta.description.length > 1024 || /[<>]/.test(meta.description))
    errors.push(`${skill}/SKILL.md: description is required, 1024 characters at most, no angle brackets`);

  const known = new Set();
  for (const [path, text] of docs) {
    const file = rel(path).match(new RegExp(`^skills/${skill}/((techniques|who)/[^/]+\\.md|psychology/emotions\\.md)$`))?.[1];
    if (!file) continue;
    if (text.split(/\s+/).length > MAX_WORDS) errors.push(`${rel(path)}: over ${MAX_WORDS} words, split it`);
    const titles = [];
    for (const card of text.split(/^## /m).slice(1)) {
      const title = card.split("\n")[0];
      titles.push(title);
      cards += 1;
      known.add(title);
      for (const mark of ["- ❌ ", "- ✅ "])
        if (card.split(mark).length - 1 < PAIRS) errors.push(`${rel(path)}: "${title}" needs ${PAIRS} lines "${mark}"`);
      for (const part of MUST_HAVE)
        if (!card.includes(part)) errors.push(`${rel(path)}: "${title}" misses ${part.trim()}`);
    }
    // Families picked by name must match the index, both ways.
    const row = index.split("\n").find((l) => l.startsWith("|") && l.includes(`](${file})`) && l.includes(" · "));
    if (!row) {
      if (!file.startsWith("who/")) errors.push(`${rel(path)}: not listed in SKILL.md`);
      continue;
    }
    const listed = row.split("|").at(-2).split(" · ").map((s) => s.trim());
    for (const t of titles) if (!listed.includes(t)) errors.push(`SKILL.md: "${t}" (${file}) is not listed`);
    for (const t of listed) if (!titles.includes(t)) errors.push(`SKILL.md: "${t}" has no card in ${file}`);
  }

  // Examples cite cards by name.
  for (const [path, text] of docs) {
    if (!rel(path).startsWith(`skills/${skill}/examples/`)) continue;
    for (const [, name] of text.matchAll(/\| \[([^\]]+)\]\(\.\.\/(?:techniques|who)\/[^)]+\) \|$/gm))
      if (!known.has(name)) errors.push(`${rel(path)}: no card named "${name}"`);
  }
}

// Counts shown in the examples and the README come from the texts beside them.
const WRITE = process.argv.includes("--write");
const EXAMPLES = join(ROOT, "skills", "zedkit-copy", "examples");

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

// Every skill is in the README, and skills point down, never back.
const listing = readFileSync(join(ROOT, "README.md"), "utf8");
const edges = new Map();
for (const skill of skills) {
  if (!listing.includes(`(skills/${skill}/SKILL.md)`)) errors.push(`README.md: ${skill} is not listed`);
  const text = [...docs].filter(([path]) => rel(path).startsWith(`skills/${skill}/`)).map(([, t]) => t).join("\n");
  edges.set(skill, skills.filter((other) => other !== skill && text.includes(`\`${other}\``)));
}
const visit = (skill, path) => {
  if (path.includes(skill)) return errors.push(`skills point at each other: ${[...path.slice(path.indexOf(skill)), skill].join(" -> ")}`);
  for (const next of edges.get(skill)) visit(next, [...path, skill]);
};
for (const skill of skills) visit(skill, []);

errors.forEach((e) => console.log(e));
console.log(`${skills.length} skills, ${cards} cards, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);

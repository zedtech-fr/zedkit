#!/usr/bin/env node
// Counts the basics of a Markdown or plain-text draft, English or French.
//   node measure.mjs draft.md [--lang en|fr] [--sentences] [--json] [--budget N]   (reads stdin if no file)
// --budget checks one section or the assembled body against a soft word target. Exit 2 if outside.
// Egometer, words and syllables per sentence, title length, readability, doubt words, hype, filler.
// Score: Flesch (English), Kandel and Moles (French). Over 70 easy, 60-70 fine, under 50 hard.
// Syllables are counted by rule of thumb: trust trends and outliers, not decimals.
import { readFileSync } from "node:fs";
import { analyse, MAX_GAP, MAX_PARAGRAPH, MAX_SENTENCE } from "./analyse.mjs";

function report(r, everySentence) {
  const list = (title, items) => (items.length ? [`\n## ${title}`, ...items.map((i) => `- ${i}`)] : []);
  const ego = ({ you, us }) => `${you} you / ${us} I-we${us > you ? " (about the writer)" : ""}`;
  const table = () => [
    "\n## Sentence by sentence",
    "| words | syllables | sentence |",
    "|---|---|---|",
    ...r.perSentence.map((s) => `| ${s.words}${s.words > MAX_SENTENCE ? " (cut)" : ""} | ${s.syllables} | ${s.text.slice(0, 70).replaceAll("|", "/")} |`),
  ];
  return [
    `# ${r.lang.toUpperCase()}: readability ${r.score}, ${r.band}`,
    ...(r.budget ? [`- Word target: ${r.budget.target} (allowed ${r.budget.min}–${r.budget.max}), ${r.budget.ok ? "within budget" : "revise"}`] : []),
    `- Egometer: ${ego(r.egometer.all)}; title and first lines: ${ego(r.egometer.opening)}`,
    ...(r.title ? [`- Title: ${r.title.words} word${r.title.words > 1 ? "s" : ""}${r.title.words > 8 ? " (over 8)" : ""}`] : []),
    `- ${r.words} words, ${r.sentences} sentences, about ${r.readingMinutes} min`,
    `- ${r.wordsPerSentence} words a sentence, ${r.syllablesPer100Words} syllables for 100 words`,
    ...(everySentence || r.sentences <= 15 ? table() : list(`Sentences over ${MAX_SENTENCE} words`, r.longSentences)),
    ...list(`Paragraphs over ${MAX_PARAGRAPH} words`, r.longParagraphs),
    ...list(`Stretches over ${MAX_GAP} words without a heading`, r.headingGaps),
    ...list("Ellipses (two at most)", r.ellipses > 2 ? [r.ellipses] : []),
    ...list("Doubt words", r.doubt),
    ...list("Hype or empty words (keep only with a proof)", r.hype),
    ...list("Filler", r.filler),
    ...list("Jargon to explain at first use", r.jargon),
  ].join("\n");
}

const args = process.argv.slice(2);
const json = args.includes("--json");
const at = args.indexOf("--lang");
const lang = at >= 0 ? args[at + 1] : undefined;
const budgetAt = args.indexOf("--budget");
const file = args.find((x, i) => !x.startsWith("--") && !["--lang", "--budget"].includes(args[i - 1]));
try {
  if (lang && !["en", "fr"].includes(lang)) throw new Error("--lang is en or fr");
  let target;
  if (budgetAt >= 0) {
    const value = args[budgetAt + 1];
    target = Number(value);
    if (args.lastIndexOf("--budget") !== budgetAt || !/^\d+$/.test(value) || !Number.isSafeInteger(target) || target < 1)
      throw new Error("--budget needs one positive whole word count");
  }
  const r = analyse(readFileSync(file ?? 0, "utf8"), lang);
  if (target !== undefined) {
    const allowance = Math.max(2, Math.floor(target / 20));
    const min = Math.max(1, target - allowance);
    const max = target + allowance;
    r.budget = { target, min, max, ok: r.words >= min && r.words <= max };
    if (!r.budget.ok) process.exitCode = 2;
  }
  console.log(json ? JSON.stringify(r, null, 2) : report(r, args.includes("--sentences")));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

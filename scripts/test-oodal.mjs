// Run with: node --test scripts/test-oodal.mjs
// The entry skill: the intake, the nested loops and the parent's responsibility are written where they must be,
// the other skills defer to it without depending on it, and the QA scenarios are covered and anchored.
// It does not run a model: scripts/fixtures/oodal-qa/README.md says how the scenarios are played.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { headings } from "./lib/md.mjs";
import { validateSkills } from "./lib/skills.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const read = (rel) => readFileSync(join(SKILLS, rel), "utf8");
const qa = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/oodal-qa/scenarios.json"), "utf8"));
const oodal = read("zedkit-oodal/SKILL.md");
const section = (text, title) => text.split(new RegExp(`^## ${title.replace(/[()?]/g, "\\$&")}\\s*$`, "m"))[1]?.split(/^## /m)[0] ?? "";

const KNOWLEDGES = ["intake", "intent", "clarification", "expectations", "decomposition", "delegation", "consolidation", "validation", "learning"];

test("the entry skill is routed to every knowledge file it needs, and stays light", () => {
  for (const name of KNOWLEDGES) assert.ok(oodal.includes(`](knowledges/${name}.md`), `${name} is not routed from SKILL.md`);
  assert.ok(oodal.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length <= 1400, "SKILL.md grew past 1400 words: move detail into knowledges/");
  assert.deepEqual(validateSkills(SKILLS).errors, []);
});

test("the description lets the entry skill be chosen from the name, a link alone or a vague request", () => {
  const description = oodal.match(/^description: (.*)$/m)[1];
  assert.ok(description.length <= 1024);
  for (const trigger of ["@ZedKit", "link", "vague", "several steps"]) assert.ok(description.includes(trigger), `description misses "${trigger}"`);
});

test("intake names the four cases and ends on the question only there", () => {
  const intake = section(oodal, "Intake: is the intent clear?");
  assert.equal([...intake.matchAll(/^\| (?!What you have|---)/gm)].length, 4);
  for (const part of ["@ZedKit", "link", "one question", "No question"]) assert.ok(intake.includes(part), part);
  assert.ok(intake.includes("Ending the turn on this question is correct"));
  const exit = section(oodal, "Every exit ends with an answer");
  assert.ok(!/Never end on a question alone, and never end silently\./.test(exit), "the old absolute rule is back");
  assert.match(exit, /once work has started/);
  assert.match(exit, /Intake/);
});

test("the intake knowledge holds the menu, the four cases and a counter-example", () => {
  const intake = read("zedkit-oodal/knowledges/intake.md");
  for (const title of ["No request at all", "A resource and no intent", "An intent that is partly there", "An intent that is precise"])
    assert.ok(headings(intake).some((h) => h.title === title), title);
  assert.match(intake, /Counter-example/);
});

test("the goal card carries requester, audience and unknowns, and only the person may change it", () => {
  const card = section(oodal, "Start: the goal card");
  for (const field of ["Requester", "Audience", "Deliverable", "Scope", "Success", "Unknowns"]) assert.ok(card.includes(field), field);
  assert.match(card, /Only the person who asked may change the card/);
  assert.match(card, /restart from the step it touches/);
});

test("nested loops inherit the card, run with or without sub-agents, and the parent answers", () => {
  const nested = section(oodal, "Nested loops");
  for (const part of ["inherits the goal card unchanged", "With sub-agents", "Without", "one model played them all", "the parent is responsible"])
    assert.ok(nested.toLowerCase().includes(part.toLowerCase()), part);
  assert.match(read("zedkit-oodal/knowledges/delegation.md"), /The goal card\*\*, whole/);
  assert.match(oodal, /Learn \| check that the initial goal was reached/);
});

test("the other skills defer to the entry skill in their description, without depending on it", () => {
  for (const name of ["zedkit-copy", "zedkit-ux", "zedkit-www"]) {
    const text = read(`${name}/SKILL.md`);
    const description = text.match(/^description: (.*)$/m)[1];
    assert.ok(description.includes("zedkit-oodal"), `${name}: description does not name the entry point`);
    assert.ok(!text.includes("`zedkit-oodal`"), `${name}: a backticked name is a dependency, and skills never point back up`);
  }
  for (const name of ["zedkit-copy", "zedkit-ux"]) assert.match(read(`${name}/SKILL.md`), /\*\*An unclear request\.\*\*/);
  assert.match(read("zedkit-find/SKILL.md"), /the goal itself is unclear/);
});

test("the QA covers every area, and every scenario says what to expect and what never happens", () => {
  const seen = new Map();
  for (const s of qa.scenarios) {
    assert.ok(s.id && s.turns?.length && s.expect?.length && s.never?.length, `${s.id}: incomplete`);
    assert.ok(qa.areas.includes(s.area), `${s.id}: unknown area ${s.area}`);
    seen.set(s.area, (seen.get(s.area) ?? 0) + 1);
  }
  assert.equal(new Set(qa.scenarios.map((s) => s.id)).size, qa.scenarios.length, "duplicate id");
  for (const area of qa.areas) assert.ok(seen.get(area) >= 1, `no scenario for ${area}`);
  for (const area of ["no-intent", "link-alone", "ambiguous", "precise"]) assert.ok(seen.get(area) >= 1);
});

test("every QA rule points at a section that exists, and the QA names no real subject", () => {
  for (const s of qa.scenarios) {
    const [, owner, path, anchor] = s.rule.match(/^(zedkit-[a-z]+):([^#]+)#(.+)$/) ?? [];
    assert.ok(owner, `${s.id}: rule ${s.rule} is not owner:path#anchor`);
    assert.ok(headings(read(`${owner}/${path}`)).some((h) => h.anchor === anchor), `${s.id}: no heading for ${s.rule}`);
  }
  const everything = JSON.stringify(qa);
  for (const url of everything.match(/https?:\/\/[^\s"')]+/g) ?? []) assert.match(url, /^https?:\/\/shop\.example(\/|$)/, `${url}: use the invented subject`);
});

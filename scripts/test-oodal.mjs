// Run with: node --test scripts/test-oodal.mjs
// The entry skill and the way the specialists defer to it. These tests read the instructions and the QA file: they
// check that the rules are written where an assistant reads them, that the five doors say the same thing, and that the
// QA is designed to tell right from wrong by context, not by wording. They do not run a model. Whether an assistant
// obeys is the by-hand run in scripts/fixtures/oodal-qa/README.md.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { headings } from "./lib/md.mjs";
import { runNode } from "./lib/proc.mjs";
import { grade } from "./lib/qa-grade.mjs";
import { validateSkills } from "./lib/skills.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const read = (rel) => readFileSync(join(SKILLS, rel), "utf8");
const qa = JSON.parse(readFileSync(join(ROOT, "scripts/fixtures/oodal-qa/scenarios.json"), "utf8"));
const oodal = read("zedkit-oodal/SKILL.md");
const section = (text, title) => text.split(new RegExp(`^## ${title.replace(/[()?]/g, "\\$&")}\\s*$`, "m"))[1]?.split(/^## /m)[0] ?? "";
const words = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const description = (text) => text.match(/^description: (.*)$/m)[1];

const KNOWLEDGES = ["intake", "intent", "clarification", "expectations", "decomposition", "delegation", "consolidation", "validation", "learning"];
const SPECIALISTS = ["zedkit-copy", "zedkit-ux", "zedkit-www"];

test("the entry skill is routed to every knowledge file it needs, and stays light", () => {
  for (const name of KNOWLEDGES) assert.ok(oodal.includes(`](knowledges/${name}.md`), `${name} is not routed from SKILL.md`);
  // The cap is a budget for what an assistant loads whenever the entry skill is chosen; the output order and the deliverable-only rule live here on purpose.
  assert.ok(words(oodal) <= 1720, `SKILL.md has ${words(oodal)} words: move detail into knowledges/`);
  assert.deepEqual(validateSkills(SKILLS).errors, []);
});

test("the description lets the entry skill be chosen from the name, a link alone or a vague request", () => {
  const d = description(oodal);
  assert.ok(d.length <= 1024);
  for (const trigger of ["@ZedKit", "link", "vague", "several steps"]) assert.ok(d.includes(trigger), `description misses "${trigger}"`);
});

// ---- One decision, whichever door ---------------------------------------------------------------------------------------

test("the first action is written for each kind of request, in the instructions an assistant always reads", () => {
  const intake = section(oodal, "Intake: is the intent clear?");
  const rows = [...intake.matchAll(/^\| (?!What you have|---)(.*)$/gm)].map((m) => m[1]);
  assert.equal(rows.length, 4);
  assert.match(rows[0], /@ZedKit.*alone/);
  assert.match(rows[0], /No search, no audit/);
  assert.match(rows[1], /link or a file/);
  assert.match(rows[1], /No audit, no claim to have seen what you did not open, no use of its forms/);
  assert.match(rows[2], /two plausible answers would change/);
  assert.match(rows[3], /do it\. Take the smallest assumption/);
  assert.match(intake, /Naming a journey is not enough to know the intent/);
  assert.match(intake, /does not need every line of the card filled/);
  assert.match(intake, /old unrelated goal, a prospecting history or a known contact is not a mandate/);
  assert.match(intake, /never wait/);
  assert.match(intake, /Never invent a voice, promise it will be kept, or store a profile in this repository/);
});

test("every skill that can be the first door carries the same test for a question, in its own instructions", () => {
  for (const name of ["zedkit-oodal", "zedkit-copy", "zedkit-ux"]) {
    const text = read(`${name}/SKILL.md`);
    assert.match(text, /two plausible answers/, `${name}: the test for a question is not in the instructions`);
    assert.match(text, /(exchange|project)/, `${name}: it does not say that context settles the question first`);
  }
  for (const name of ["zedkit-copy", "zedkit-ux"]) assert.match(read(`${name}/SKILL.md`), /do not send the request back to it, ask the question yourself/, `${name}: a specialist must not bounce the request back up`);
  assert.match(read("zedkit-www/SKILL.md"), /two plausible readers/);
  assert.match(read("zedkit-find/SKILL.md"), /the goal itself is unclear/);
  // Names that are a journey are not an intent: the specialist must not start because the journey is named.
  assert.doesNotMatch(read("zedkit-ux/SKILL.md"), /When the journey is named, do not ask/);
  assert.match(read("zedkit-ux/SKILL.md"), /named journey whose purpose is open/);
  // A deliverable asked alone comes back alone.
  assert.match(read("zedkit-copy/SKILL.md"), /\*\*Asked for the text alone\*\*, with enough to write it: return exactly the text/);
});

test("the other skills defer to the entry skill in their description, without depending on it", () => {
  for (const name of SPECIALISTS) {
    const text = read(`${name}/SKILL.md`);
    assert.ok(description(text).includes("zedkit-oodal"), `${name}: description does not name the entry point`);
    assert.ok(!text.includes("`zedkit-oodal`"), `${name}: a backticked name is a dependency, and skills never point back up`);
  }
  for (const name of ["zedkit-copy", "zedkit-ux"]) assert.match(read(`${name}/SKILL.md`), /\*\*An unclear request\.\*\*/);
});

test("instructions that used to contradict each other no longer do", () => {
  const all = (rels) => rels.map((r) => read(r)).join("\n");
  const oodalFiles = ["zedkit-oodal/SKILL.md", ...KNOWLEDGES.map((n) => `zedkit-oodal/knowledges/${n}.md`)];
  const text = all(oodalFiles);
  // A requested count is a target, never a quota.
  assert.doesNotMatch(text, /the output has that number/);
  assert.doesNotMatch(text, /is the form, the size and the number what was asked/);
  assert.match(read("zedkit-oodal/knowledges/expectations.md"), /never reach it by padding/);
  assert.match(read("zedkit-oodal/knowledges/validation.md"), /Fewer proven than asked/);
  // The request is read with what the person said later, not only the first message.
  assert.doesNotMatch(text, /Reread the person's first message/);
  assert.match(read("zedkit-oodal/knowledges/validation.md"), /latest one that applies wins/);
  assert.match(read("zedkit-oodal/knowledges/validation.md"), /a message ready to send is not a technical report/);
  assert.doesNotMatch(read("zedkit-oodal/knowledges/learning.md"), /with the \*\*initial\*\* request/);
  assert.match(read("zedkit-oodal/knowledges/intent.md"), /adds\*\* to what was there or \*\*replaces/);
  // A question ends the turn only before work starts, or when one decision is missing.
  const exit = section(oodal, "Every exit ends with an answer");
  assert.doesNotMatch(exit, /Never end on a question alone, and never end silently\./);
  assert.match(exit, /Before work starts, one question may be the whole answer/);
  assert.match(exit, /ask only that decision/);
  assert.match(exit, /Show it only when you stop without the deliverable/);
  assert.match(exit, /never suggests a human review, a field measure or a real test that was not done/);
  // Sequential runs do not pretend to be independent.
  assert.match(section(oodal, "Nested loops"), /never an independent review/);
  assert.match(read("zedkit-oodal/knowledges/delegation.md"), /Do not present the check as independent/);
});

test("the goal card keeps requester, subject and audience apart, and only the person changes it", () => {
  const card = section(oodal, "Start: the goal card");
  for (const field of ["Requester", "Subject", "Audience", "Deliverable", "Scope", "Success", "Unknowns"]) assert.ok(card.includes(field), field);
  assert.match(card, /how they relate to the subject/);
  assert.match(card, /Only the person who asked may change the card/);
  assert.match(card, /restart from the step it touches/);
  assert.match(card, /Never carry personal or commercial context into a document that will be sent on/);
  assert.match(read("zedkit-oodal/knowledges/expectations.md"), /prospecting history, a personal preference or a contact you know is not a mandate/);
});

test("nested loops get a local goal and the proof expected, the parent keeps one card and answers", () => {
  const nested = section(oodal, "Nested loops");
  for (const part of ["end condition", "expected proof", "With sub-agents", "Without", "the parent is responsible"])
    assert.ok(nested.toLowerCase().includes(part.toLowerCase()), part);
  const delegation = read("zedkit-oodal/knowledges/delegation.md");
  assert.match(delegation, /This loop's goal and its success/);
  assert.match(delegation, /Its scope and its end condition/);
  assert.match(delegation, /Leave out personal or commercial data the loop does not need/);
  assert.match(delegation, /The parent keeps the one card/);
  assert.match(oodal, /Learn \| check the initial goal and every later instruction/);
});

// ---- Output: what the person asked for comes before what a skill likes to report ----------------------------------------

test("an explicit output constraint outranks every default report, in every door", () => {
  const order = /truth, safety, privacy and authori[sz]ation; then the person's latest explicit output constraint; then one essential question/;
  const copy = read("zedkit-copy/SKILL.md");
  for (const name of ["zedkit-oodal", "zedkit-copy"]) assert.match(read(`${name}/SKILL.md`), order, `${name}: the output order`);
  assert.match(oodal, /A default report never overrides "only the email"/);
  assert.match(copy, /A default never overrides "only", "just" or "return only"/);
  assert.match(read("zedkit-ux/SKILL.md"), /latest explicit output constraint comes first/);
  assert.match(read("zedkit-www/SKILL.md"), /the record stays inside/);
  // The old defaults that forced a report are gone, and the default one-line report sits under "Otherwise".
  assert.doesNotMatch(copy, /fix it and say what changed/);
  assert.doesNotMatch(copy, /plus one line when an assumption or a missing fact matters/);
  assert.ok(copy.indexOf("**Asked for the text alone**") > 0 && copy.indexOf("**Asked for the text alone**") < copy.indexOf("**Otherwise**"));
  assert.ok(copy.indexOf("At quick depth add one line") > copy.indexOf("**Otherwise**"), "the quick-depth line is a default, below the deliverable-only rule");
  // The clean output never licenses invention or a limit hidden inside copy-ready text.
  assert.match(copy, /A fact the text cannot be true without, and you lack, is neither invented nor slipped into the text/);
  assert.match(copy, /A limit that matters never rides inside copy-ready text/);
  assert.match(oodal, /never invented and never slipped in/);
  assert.match(copy, /no question, no invented value/);
  assert.match(oodal, /The checks and the loops stay inside; several loops give one coherent deliverable/);
  // The latest instruction wins, and explanation is still given when asked for.
  assert.match(copy, /"actually, only the final copy" drops the explanation asked for before/);
  assert.match(oodal, /the latest instruction about the format wins/);
  for (const text of [copy, oodal]) assert.match(text, /Explain, compare or justify when asked to/);
});

test("the reply grader accepts the good replies and refuses the bad ones, for every scenario that has an executable check", () => {
  const graded = qa.scenarios.filter((s) => s.checks);
  for (const id of ["typo-only", "corrige-uniquement", "email-only-thanks", "headline-only-bicycle", "commit-only", "fix-and-explain", "testimonial-no-evidence", "thank-you-no-name", "format-change-midway", "typo-only-direct", "email-only-direct", "commit-only-direct", "orchestration-clean-output", "json-only"])
    assert.ok(graded.some((s) => s.id === id), `${id} has no executable check`);
  for (const s of graded) {
    assert.ok(s.samples?.pass?.length && s.samples?.fail?.length, `${s.id}: a check needs a reply that passes and one that fails`);
    for (const reply of s.samples.pass) assert.deepEqual(grade(reply, s.checks), { ok: true, failures: [] }, `${s.id}: a good reply was refused: ${JSON.stringify(reply.slice(0, 60))}`);
    for (const reply of s.samples.fail) assert.equal(grade(reply, s.checks).ok, false, `${s.id}: a bad reply was accepted: ${JSON.stringify(reply.slice(0, 60))}`);
  }
  assert.equal(byId.get("typo-only").checks.exact, "Our service is fast.");
  assert.equal(byId.get("corrige-uniquement").checks.exact, "Les clients sont satisfaits.");
  assert.equal(grade("", { bare: true }).ok, false, "an empty reply is not a clean deliverable");
});

test("the grader runs from the command line, and says when there is nothing to execute", () => {
  const cli = join(ROOT, "scripts/grade-reply.mjs");
  const ask = (args, input) => runNode(cli, args, { input });
  assert.equal(ask(["--scenario", "typo-only"], "Our service is fast.\n").code, 0);
  const bad = ask(["--scenario", "typo-only"], "Here is the fix: Our service is fast.");
  assert.equal(bad.code, 1);
  assert.match(bad.stdout, /FAIL typo-only/);
  assert.equal(ask(["--scenario", "json-only"], '{"title":"Quiet brakes tonight","description":"Drop your bike at 8, ride it home at 6."}').code, 0);
  assert.equal(ask(["--scenario", "no-such-scenario"], "x").code, 2);
  assert.equal(ask(["--scenario", "link-alone-site"], "x").code, 2, "a scenario judged by hand has no executable check");
  assert.equal(ask(["--nope"], "x").code, 2);
});

// ---- The QA ------------------------------------------------------------------------------------------------------------

const ACTIONS = Object.keys(qa.actions);
const byId = new Map(qa.scenarios.map((s) => [s.id, s]));
const last = (s) => s.actions.at(-1);

test("the QA covers every area, and each scenario says what to do first, what never to do, how it ends and how to see it", () => {
  const seen = new Map();
  for (const s of qa.scenarios) {
    for (const field of ["id", "area", "rule", "context", "turns", "actions", "first", "expect", "never", "success", "evidence"])
      assert.ok(Array.isArray(s[field]) ? s[field].length : s[field], `${s.id}: ${field} is missing`);
    assert.ok(qa.areas.includes(s.area), `${s.id}: unknown area ${s.area}`);
    for (const a of s.actions) assert.ok(ACTIONS.includes(a), `${s.id}: unknown action ${a}`);
    seen.set(s.area, (seen.get(s.area) ?? 0) + 1);
  }
  assert.equal(byId.size, qa.scenarios.length, "duplicate id");
  for (const area of qa.areas) assert.ok(seen.get(area) >= 1, `no scenario for ${area}`);
  assert.ok(qa.scenarios.length >= 19 + 26, "scenarios were removed");
});

test("the decision table is covered: each kind of request has a scenario with the action the table gives", () => {
  const table = [
    ["no-intent-bare-call", "ask"],
    ["link-alone-site", "ask"],
    ["link-page-opens", "ask"],
    ["link-unreachable", "ask"],
    ["ambiguous-changes-deliverable", "ask"],
    ["journey-purpose-settled", "start"],
    ["precise-starts", "start"],
    ["typo-only", "deliver"],
    ["deliverable-alone", "deliver"],
    ["voice-without-sample", "ask"],
    ["non-trigger-internal-code", "deliver"],
  ];
  for (const [id, action] of table) assert.equal(byId.get(id)?.actions[0], action, `${id} should begin with ${action}`);
});

test("the same words are tested with different contexts, and through different doors, because the decision depends on context", () => {
  for (const [name, pair] of Object.entries(qa.pairs)) {
    const members = pair.members.map((id) => byId.get(id));
    assert.ok(members.every(Boolean), `${name}: unknown member`);
    assert.ok(members.length >= 2, `${name}: a pair needs two scenarios`);
    assert.equal(new Set(members.map((m) => m.request)).size, 1, `${name}: the members must share the request`);
    assert.ok(members.every((m) => m.request), `${name}: no request`);
    const finals = new Set(members.map(last));
    if (pair.kind === "flips") assert.ok(finals.size >= 2, `${name}: a flips pair must not end on one action`);
    else if (pair.kind === "differ-by-output") {
      assert.ok(members.every((m) => m.output), `${name}: each member says what output it expects`);
      assert.ok(new Set(members.map((m) => m.output)).size >= 2, `${name}: the outputs must differ`);
    } else {
      assert.equal(finals.size, 1, `${name}: the doors must agree`);
      assert.equal(new Set(members.map((m) => m.output)).size, 1, `${name}: the doors must expect the same output`);
    }
    assert.ok(pair.why);
    for (const m of members) assert.ok(m.pairs.includes(name), `${m.id} does not list ${name}`);
  }
  assert.ok(Object.values(qa.pairs).some((p) => p.kind === "flips") && Object.values(qa.pairs).some((p) => p.kind === "agree"));
  // The answer to the question starts the work.
  assert.deepEqual(byId.get("answer-starts-work").actions, ["ask", "start"]);
});

test("the QA covers the hard cases of the brief: privacy, posture, changes, truth, limits and non-triggers", () => {
  for (const id of [
    "informal-request-formal-report", "ownership-unknown-neutral", "old-commercial-history-excluded",
    "goal-change-mid-work", "goal-replaced", "authorisation-withdrawn", "specialists-disagree",
    "five-asked-three-proven", "deliverable-alone", "without-subagents-sequential", "no-browser", "no-purchase",
    "non-trigger-internal-code", "corrige-uniquement", "email-only-thanks", "headline-only-bicycle", "commit-only", "fix-and-explain", "testimonial-no-evidence", "thank-you-no-name", "format-change-midway", "typo-only-direct", "email-only-direct", "commit-only-direct", "orchestration-clean-output", "json-only", "guardrail-fake-reviews", "guardrail-fake-scarcity", "commit-message", "cold-email-facts-only", "loop-exit-blocked",
  ])
    assert.ok(byId.has(id), `${id} is missing`);
});

test("every QA rule points at a section that exists, and the QA names no real subject", () => {
  for (const s of qa.scenarios) {
    const [, owner, path, anchor] = s.rule.match(/^(zedkit-[a-z]+):([^#]+)#(.+)$/) ?? [];
    assert.ok(owner, `${s.id}: rule ${s.rule} is not owner:path#anchor`);
    assert.ok(headings(read(`${owner}/${path}`)).some((h) => h.anchor === anchor), `${s.id}: no heading for ${s.rule}`);
  }
  const everything = JSON.stringify(qa);
  for (const url of everything.match(/https?:\/\/[^\s"')]+/g) ?? []) assert.match(url, /^https?:\/\/(shop\.example|localhost)(:\d+)?(\/|$)/, `${url}: use the invented subject or a local page`);
});

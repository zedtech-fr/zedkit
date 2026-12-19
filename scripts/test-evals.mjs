// Run with: node --test scripts/test-evals.mjs
// The evaluation scenarios in evals/oodal-qa are DATA for a person (or a model run on purpose) to play. These tests check
// that the data is well formed and that the reply grader works. They say nothing about what an assistant does with the
// skills: whether wording in a SKILL.md makes a model behave is only learned by playing the scenarios (evals/oodal-qa/README.md).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { headings } from "./lib/md.mjs";
import { runNode } from "./lib/proc.mjs";
import { grade } from "./lib/qa-grade.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const qa = JSON.parse(readFileSync(join(ROOT, "evals/oodal-qa/scenarios.json"), "utf8"));
const byId = new Map(qa.scenarios.map((s) => [s.id, s]));

test("each scenario is complete, uses a known area and action, and has a unique id", () => {
  for (const s of qa.scenarios) {
    for (const field of ["id", "area", "rule", "context", "turns", "actions", "first", "expect", "never", "success", "evidence"])
      assert.ok(Array.isArray(s[field]) ? s[field].length : s[field], `${s.id}: ${field} is missing`);
    assert.ok(qa.areas.includes(s.area), `${s.id}: unknown area ${s.area}`);
    for (const a of s.actions) assert.ok(a in qa.actions, `${s.id}: unknown action ${a}`);
  }
  assert.equal(byId.size, qa.scenarios.length, "duplicate id");
});

test("each scenario's rule points at a section that exists, and only the invented subject or a local page is named", () => {
  for (const s of qa.scenarios) {
    const [, owner, path, anchor] = s.rule.match(/^(zedkit-[a-z]+):([^#]+)#(.+)$/) ?? [];
    assert.ok(owner, `${s.id}: rule ${s.rule} is not owner:path#anchor`);
    assert.ok(headings(readFileSync(join(ROOT, "skills", owner, path), "utf8")).some((h) => h.anchor === anchor), `${s.id}: no heading for ${s.rule}`);
  }
  for (const url of JSON.stringify(qa).match(/https?:\/\/[^\s"')]+/g) ?? []) assert.match(url, /^https?:\/\/(shop\.example|localhost)(:\d+)?(\/|$)/, `${url}: use the invented subject or a local page`);
});

test("scenarios that share a request are listed as a pair on both sides", () => {
  for (const [name, pair] of Object.entries(qa.pairs)) {
    const members = pair.members.map((id) => byId.get(id));
    assert.ok(members.every(Boolean) && members.length >= 2, `${name}: unknown or too few members`);
    assert.equal(new Set(members.map((m) => m.request)).size, 1, `${name}: the members must share the request`);
    for (const m of members) assert.ok(m.pairs.includes(name), `${m.id} does not list ${name}`);
  }
});

test("the reply grader accepts the sample replies written to pass and refuses those written to fail", () => {
  const graded = qa.scenarios.filter((s) => s.checks);
  assert.ok(graded.length);
  for (const s of graded) {
    assert.ok(s.samples?.pass?.length && s.samples?.fail?.length, `${s.id}: a check needs a reply that passes and one that fails`);
    for (const reply of s.samples.pass) assert.deepEqual(grade(reply, s.checks), { ok: true, failures: [] }, `${s.id}: a good reply was refused: ${JSON.stringify(reply.slice(0, 60))}`);
    for (const reply of s.samples.fail) assert.equal(grade(reply, s.checks).ok, false, `${s.id}: a bad reply was accepted: ${JSON.stringify(reply.slice(0, 60))}`);
  }
  assert.equal(grade("", { bare: true }).ok, false, "an empty reply is not a clean deliverable");
});

test("the grader command line passes, fails, and says when there is nothing to execute", () => {
  const cli = join(ROOT, "scripts/grade-reply.mjs");
  const ask = (args, input) => runNode(cli, args, { input });
  assert.equal(ask(["--scenario", "typo-only"], "Our service is fast.\n").code, 0);
  const bad = ask(["--scenario", "typo-only"], "Here is the fix: Our service is fast.");
  assert.equal(bad.code, 1);
  assert.match(bad.stdout, /FAIL typo-only/);
  assert.equal(ask(["--scenario", "no-such-scenario"], "x").code, 2);
  assert.equal(ask(["--scenario", "link-alone-site"], "x").code, 2, "a scenario judged by hand has no executable check");
  assert.equal(ask(["--nope"], "x").code, 2);
});

test("the routing briefs are well formed, frozen, and every frozen id still resolves", async () => {
  const { buildIndex } = await import("../skills/zedkit-find/scripts/find.mjs");
  const routing = JSON.parse(readFileSync(join(ROOT, "evals/routing/briefs.json"), "utf8"));
  const ids = new Set(buildIndex(join(ROOT, "skills")).docs.map((d) => d.id));
  const seen = new Set();
  assert.ok(routing.frozen_at, "the briefs were frozen");
  for (const b of routing.briefs) {
    assert.ok(!seen.has(b.id), `duplicate ${b.id}`);
    seen.add(b.id);
    assert.ok(["brief", "control"].includes(b.kind) && b.query && b.frozen, `${b.id}: incomplete`);
    for (const id of b.frozen.top3) assert.ok(ids.has(id), `${b.id}: ${id} no longer resolves; fix the rename or refreeze between stacks`);
  }
});

test("the routing report runs, says what moved in the shape the PRs quote, and guards its reference", () => {
  const script = join(ROOT, "scripts/eval-routing.mjs");
  const out = runNode(script, ["--json"]);
  assert.equal(out.code, 0, out.out);
  const { summary, rows } = JSON.parse(out.out);
  assert.ok(Number.isInteger(summary.briefs) && summary.briefs > 0, "briefs counted");
  assert.ok(Number.isInteger(summary.kept_first) && summary.kept_first <= summary.briefs, "kept first counted");
  for (const key of ["pushed_out", "status_changed", "controls_with_new_entries"]) assert.ok(Array.isArray(summary[key]), `${key} listed`);
  assert.ok(rows.every((r) => "kept" in r && Array.isArray(r.entered) && Array.isArray(r.now)), "each row says what moved");
  const before = readFileSync(join(ROOT, "evals/routing/briefs.json"), "utf8");
  assert.equal(runNode(script, ["--freeze"]).code, 3, "an existing reference is not overwritten without --force");
  assert.equal(runNode(script, ["--frezee"]).code, 2, "an unknown argument is refused");
  assert.equal(runNode(script, ["--force"]).code, 2, "--force alone is refused");
  assert.equal(readFileSync(join(ROOT, "evals/routing/briefs.json"), "utf8"), before, "the reference is untouched");
});

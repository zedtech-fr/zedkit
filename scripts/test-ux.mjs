// Run with: node --test scripts/test-ux.mjs
// Synthetic contracts that test the checker only. None of them is evidence about a product.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { CHECKS, review } from "../skills/zedkit-ux/scripts/check-review.mjs";

const UX = join(dirname(fileURLToPath(import.meta.url)), "../skills/zedkit-ux");
const load = (name) => JSON.parse(readFileSync(join(UX, "examples", name), "utf8"));
const plan = () => load("quote-import.plan.json");

// A delivery where every planned proof was collected: the only way to READY FOR REVIEW.
function proven() {
  const r = plan();
  Object.assign(r, { stage: "delivery", built: "implementation", limits: "Tested on desktop Chrome and Firefox only.", field_effect: { status: "unmeasured" } });
  for (const c of r.checks) {
    c.status = "pass";
    c.observed = `Seen on the staging build: ${c.id} behaved as described in the scenario notes.`;
    c.evidence = c.proof_plan.map((type) => ({ type, ref: `qa/import/${c.id}-${type}.md`, ...(type === "review" ? { by: "accessibility reviewer" } : {}) }));
  }
  for (const p of r.promises) p.observed = "Closed the tab, reopened it on another laptop, the text and the data matched.";
  return r;
}
const where = (out) => out.issues.map((i) => `${i.level} ${i.where}`);

test("the plan example is a valid plan", () => {
  assert.equal(review(plan()).verdict, "PLAN OK");
});

test("a fully proven delivery is only ready for review", () => {
  const out = review(proven());
  assert.equal(out.verdict, "READY FOR REVIEW", where(out).join("; "));
  assert.equal(out.field_effect, "unmeasured");
});

test("the false-green example is not a green light", () => {
  const out = review(load("quote-import.false-green.json"));
  assert.equal(out.verdict, "UNVERIFIED");
  assert.equal(out.declared, "READY FOR REVIEW");
  for (const id of ["entry", "progress", "control", "continuity"]) assert.ok(where(out).includes(`UNVERIFIED ${id}`), id);
});

test("removing a required check invalidates the contract", () => {
  const r = proven();
  r.checks = r.checks.filter((c) => c.id !== "recovery");
  assert.equal(review(r).verdict, "INVALID");
});

test("a repeated check invalidates the contract", () => {
  const r = proven();
  r.checks.push({ ...r.checks[0] });
  assert.equal(review(r).verdict, "INVALID");
});

test("simulation dressed as proof is not proof", () => {
  const r = proven();
  const value = r.checks.find((c) => c.id === "value");
  value.proof_plan = ["simulation"];
  value.evidence = [{ type: "simulation", ref: "personas/run-3.md" }];
  assert.equal(review(r).verdict, "UNVERIFIED");
});

test("refusing a check needs a reason, and some checks cannot be refused", () => {
  const r = proven();
  Object.assign(r.checks.find((c) => c.id === "recovery"), { status: "na", reason: "" });
  assert.equal(review(r).verdict, "INVALID");
  const s = proven();
  Object.assign(s.checks.find((c) => c.id === "value"), { status: "na", reason: "The value is obvious to everyone here." });
  assert.equal(review(s).verdict, "INVALID");
});

test("an empty or placeholder reference is refused", () => {
  for (const ref of ["", "TODO", "...", "n/a"]) {
    const r = proven();
    r.checks[0].evidence[0].ref = ref;
    assert.equal(review(r).verdict, "INVALID", JSON.stringify(ref));
  }
});

test("a one-off task cannot pass a return check", () => {
  const r = proven();
  Object.assign(r, { recurring: false, no_reminder_reason: "People change a booking once, then leave." });
  delete r.return_event;
  assert.equal(review(r).verdict, "INVALID");
  Object.assign(r.checks.find((c) => c.id === "return"), { status: "na", reason: "One-off change, the usual reminder already exists." });
  assert.equal(review(r).verdict, "READY FOR REVIEW");
});

test("unknown field effect does not block, a claimed improvement does", () => {
  const r = proven();
  assert.equal(review(r).verdict, "READY FOR REVIEW");
  r.claims = { improvement: true };
  assert.equal(review(r).verdict, "BLOCKED");
});

test("a failure blocks and must name its fix", () => {
  const r = proven();
  Object.assign(r.checks.find((c) => c.id === "recovery"), { status: "fail" });
  assert.equal(review(r).verdict, "INVALID");
  Object.assign(r.checks.find((c) => c.id === "recovery"), { fix: "Lock the button after the first tap.", retest: "Double tap on a slow connection, count the drafts." });
  assert.equal(review(r).verdict, "BLOCKED");
});

test("a declared verdict is ignored", () => {
  const r = proven();
  r.checks.find((c) => c.id === "access").status = "unknown";
  r.verdict = "READY FOR REVIEW";
  const out = review(r);
  assert.equal(out.verdict, "UNVERIFIED");
  assert.equal(out.declared, "READY FOR REVIEW");
});

test("tests alone do not prove what a screen says", () => {
  const r = proven();
  const progress = r.checks.find((c) => c.id === "progress");
  progress.proof_plan = ["test"];
  progress.evidence = [{ type: "test", ref: "tests/progress.test.js" }];
  assert.ok(where(review(r)).includes("UNVERIFIED progress"));
});

test("a promise must be listed and seen holding", () => {
  const r = proven();
  delete r.promises;
  assert.equal(review(r).verdict, "INVALID");
  const s = proven();
  delete s.promises[1].observed;
  assert.equal(review(s).verdict, "UNVERIFIED");
});

test("copying expected into observed is not an observation", () => {
  const r = proven();
  const c = r.checks.find((x) => x.id === "value");
  c.observed = c.expected;
  assert.equal(review(r).verdict, "UNVERIFIED");
});

test("deep work needs a named human review and an exercised error path", () => {
  const r = proven();
  r.depth = "deep";
  for (const c of r.checks) c.evidence = c.evidence.filter((e) => e.type !== "review");
  r.checks.find((c) => c.id === "access").proof_plan = ["run"];
  assert.equal(review(r).verdict, "UNVERIFIED");
});

test("a mockup is never a validated implementation", () => {
  const r = proven();
  r.built = "mockup";
  assert.equal(review(r).verdict, "UNVERIFIED");
});

test("scores and plans that already pass are refused", () => {
  const r = proven();
  r.score = 92;
  assert.equal(review(r).verdict, "INVALID");
  const p = plan();
  p.checks[0].status = "pass";
  assert.equal(review(p).verdict, "INVALID");
});

test("the command line exits with the worst verdict", () => {
  const run = (...files) => {
    try {
      execFileSync(process.execPath, [join(UX, "scripts/check-review.mjs"), ...files], { stdio: "pipe" });
      return 0;
    } catch (error) {
      return error.status;
    }
  };
  const ex = (name) => join(UX, "examples", name);
  assert.equal(run(ex("quote-import.plan.json")), 0);
  assert.equal(run(ex("quote-import.false-green.json")), 3);
  assert.equal(run(ex("quote-import.plan.json"), ex("quote-import.false-green.json")), 3);
  assert.equal(run(join(UX, "references/review-template.json")), 1);
  assert.equal(CHECKS.length, 8);
});

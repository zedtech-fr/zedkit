// Run with: node --test scripts/test-ux.mjs
// Synthetic contracts that test the checker only. None of them is evidence about a product.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { CHECKS, review } from "../skills/zedkit-ux/scripts/check-review.mjs";

const UX = join(dirname(fileURLToPath(import.meta.url)), "../skills/zedkit-ux");
const load = (name) => JSON.parse(readFileSync(join(UX, "assets", name), "utf8"));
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
  Object.assign(r.checks.find((c) => c.id === "return"), { status: "na", reason: "One-off change, the usual reminder already exists.", evidence: [] });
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

test("the ready example is ready, and only for review", () => {
  const ready = load("quote-import.ready.json");
  const out = review(ready, { plan: plan(), requireDelivery: true });
  assert.equal(out.verdict, "READY FOR REVIEW", where(out).join("; "));
});

test("evidence on a check that does not apply satisfies nothing", () => {
  const r = proven();
  r.depth = "deep";
  for (const c of r.checks) c.evidence = c.evidence.filter((e) => e.type !== "review");
  r.checks.find((c) => c.id === "access").proof_plan = ["run"];
  Object.assign(r, { recurring: false, no_reminder_reason: "People import a supplier file once per job." });
  Object.assign(r.checks.find((c) => c.id === "return"), {
    status: "na",
    reason: "One import per job, nothing to come back to.",
    evidence: [{ type: "review", by: "lead designer", ref: "" }],
  });
  const out = review(r);
  assert.equal(out.verdict, "INVALID");
  r.checks.find((c) => c.id === "return").evidence = [];
  assert.ok(where(review(r)).includes("UNVERIFIED depth"), "deep still needs a referenced human review on an applicable check");
});

test("a contract with no person in it cannot be ready", () => {
  const r = proven();
  r.human_journey = false;
  for (const c of r.checks) Object.assign(c, { status: "na", reason: "Not a human journey at all.", evidence: [] });
  r.promises = [];
  r.no_promises_reason = "Nothing is shown to anyone here.";
  assert.equal(review(r).verdict, "INVALID");
});

test("a claimed improvement needs real field data", () => {
  const r = proven();
  r.claims = { improvement: true };
  r.field_effect = { status: "observed", note: "It went up, we think." };
  assert.equal(review(r).verdict, "INVALID");
  r.field_effect = { status: "observed", note: "Week 1 to 4.", ref: "data/import-activation.csv", population: "new accounts that uploaded a file", period: "2027-01-04 to 2027-01-31", comparison: "the four weeks before release, same channels" };
  assert.equal(review(r).verdict, "READY FOR REVIEW");
  r.claims = { improvement: "yes" };
  assert.equal(review(r).verdict, "INVALID");
  r.claims = { improvement: false };
  r.field_effect = { status: "unmeasured" };
  assert.equal(review(r).verdict, "READY FOR REVIEW");
});

test("what the plan promised and the delivery dropped is visible", () => {
  const r = proven();
  r.promises = r.promises.slice(0, 1);
  r.checks.find((c) => c.id === "access").proof_plan = ["run"];
  const out = review(r, { plan: plan() });
  assert.equal(out.verdict, "UNVERIFIED");
  assert.ok(out.issues.some((i) => i.message.includes('"Draft saved" removed')));
  r.changes = [
    { change: "Removed the promise Draft saved: drafts are no longer kept.", reason: "Guests asked for nothing to be stored.", approved_by: "product owner" },
    { change: "access no longer needs a separate review.", reason: "Covered by the run on the same day.", approved_by: "accessibility lead" },
  ];
  r.checks.find((c) => c.id === "continuity").status = "na";
  r.checks.find((c) => c.id === "continuity").reason = "Nothing is kept between visits any more.";
  r.checks.find((c) => c.id === "continuity").evidence = [];
  r.changes.push({ change: "continuity is now na.", reason: "Nothing is kept.", approved_by: "product owner" });
  const after = review(r, { plan: plan() });
  assert.ok(after.issues.some((i) => i.level === "NOTE"));
  assert.ok(!after.issues.some((i) => i.where === "changes" && i.level !== "NOTE"), where(after).join("; "));
});

test("the command line: modes, options, batches and links", () => {
  const dir = mkdtempSync(join(tmpdir(), "zedkit-ux-"));
  const script = join(UX, "scripts/check-review.mjs");
  const run = (target, ...args) => {
    try {
      return { code: 0, out: execFileSync(process.execPath, [target, ...args], { encoding: "utf8", stdio: "pipe" }) };
    } catch (error) {
      return { code: error.status, out: String(error.stdout) };
    }
  };
  const ex = (name) => join(UX, "assets", name);
  const template = join(UX, "assets/review-template.json");
  assert.equal(run(script, ex("quote-import.plan.json")).code, 0);
  assert.equal(run(script, "--require-delivery", ex("quote-import.plan.json")).code, 3);
  assert.equal(run(script, "--require-delivery", ex("quote-import.ready.json"), ex("quote-import.plan.json")).code, 3);
  assert.equal(run(script, "--require-delivery", ex("quote-import.ready.json")).code, 0);
  assert.equal(run(script, "--require-dellivery", ex("quote-import.ready.json")).code, 1);
  assert.equal(run(script).code, 1);
  const link = join(dir, "check-review.mjs");
  symlinkSync(script, link);
  for (const file of [ex("quote-import.false-green.json"), template, ex("quote-import.ready.json")]) {
    const direct = run(script, file);
    const linked = run(link, file);
    assert.deepEqual(linked, direct, file);
  }
  assert.equal(run(link, ex("quote-import.false-green.json")).code, 3);
  assert.equal(run(link, template).code, 1);
  writeFileSync(join(dir, "broken.json"), "{");
  assert.equal(run(script, join(dir, "broken.json")).code, 1);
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
  const ex = (name) => join(UX, "assets", name);
  assert.equal(run(ex("quote-import.plan.json")), 0);
  assert.equal(run(ex("quote-import.false-green.json")), 3);
  assert.equal(run(ex("quote-import.plan.json"), ex("quote-import.false-green.json")), 3);
  assert.equal(run(join(UX, "assets/review-template.json")), 1);
  assert.equal(run(ex("quote-import.ready.json")), 0);
  assert.equal(CHECKS.length, 8);
});

// ---- Delivery against its plan: no silent weakening -------------------------------------------------------------
// Each case copies the two examples to a temp dir, changes one thing, and runs the real command from another cwd.
const SCRIPT = join(UX, "scripts/check-review.mjs");
function cli(files, { json = false, cwd = tmpdir(), strict = true } = {}) {
  const args = [SCRIPT, ...(strict ? ["--require-delivery"] : []), ...(json ? ["--json"] : []), ...files];
  try {
    return { code: 0, out: execFileSync(process.execPath, args, { encoding: "utf8", stdio: "pipe", cwd }) };
  } catch (error) {
    return { code: error.status, out: String(error.stdout), err: String(error.stderr) };
  }
}
function pair(mutatePlan = () => {}, mutateReady = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), "zedkit-ux-pair-"));
  const p = load("quote-import.plan.json");
  const d = load("quote-import.ready.json");
  mutatePlan(p);
  mutateReady(d);
  writeFileSync(join(dir, "quote-import.plan.json"), JSON.stringify(p));
  writeFileSync(join(dir, "ready.json"), JSON.stringify(d));
  return { dir, ready: join(dir, "ready.json"), plan: join(dir, "quote-import.plan.json") };
}
const messages = (res) => JSON.parse(res.out)[0].issues.map((i) => `${i.level} ${i.where}: ${i.message}`).join("\n");

test("the untouched examples stay ready, from any cwd, in text and JSON", () => {
  const { ready } = pair();
  assert.equal(cli([ready]).code, 0);
  const res = cli([ready], { json: true });
  assert.equal(res.code, 0);
  assert.equal(JSON.parse(res.out)[0].verdict, "READY FOR REVIEW");
});

test("a plan reduced to its stage cannot be a baseline", () => {
  const { ready, plan } = pair((p) => { for (const k of Object.keys(p)) if (k !== "stage") delete p[k]; });
  assert.equal(cli([plan], { strict: false }).code, 1, "alone it is invalid");
  const res = cli([ready], { json: true });
  assert.equal(res.code, 1);
  assert.match(messages(res), /INVALID plan_file: the linked plan is not a valid plan/);
});

test("a missing, unreadable, malformed or mistyped plan is an INVALID file, never a crash", () => {
  const dir = mkdtempSync(join(tmpdir(), "zedkit-ux-bad-plan-"));
  const ready = (plan_file) => {
    const d = load("quote-import.ready.json");
    d.plan_file = plan_file;
    const f = join(dir, `ready-${Math.random().toString(36).slice(2)}.json`);
    writeFileSync(f, JSON.stringify(d));
    return f;
  };
  writeFileSync(join(dir, "broken.plan.json"), "{");
  writeFileSync(join(dir, "array.plan.json"), "[]");
  writeFileSync(join(dir, "null.plan.json"), "null");
  writeFileSync(join(dir, "delivery.plan.json"), JSON.stringify(load("quote-import.ready.json")));
  for (const target of ["missing.json", "broken.plan.json", "array.plan.json", "null.plan.json", "delivery.plan.json", 12, "", ["x"]]) {
    const res = cli([ready(target)], { json: true });
    assert.equal(res.code, 1, String(target));
    assert.doesNotMatch(res.err ?? "", /at |Error:/, "no raw stack");
    assert.match(messages(res), /INVALID plan_file/, String(target));
  }
});

test("a deep plan cannot be delivered as standard and skip its protections", () => {
  const { ready } = pair((p) => { p.depth = "deep"; }, (d) => {
    const access = d.checks.find((c) => c.id === "access");
    access.proof_plan = ["run"];
    access.evidence = access.evidence.filter((e) => e.type === "run");
    const recovery = d.checks.find((c) => c.id === "recovery");
    recovery.evidence = recovery.evidence.filter((e) => e.type === "test");
    recovery.proof_plan = ["test"];
  });
  const res = cli([ready], { json: true });
  assert.equal(res.code, 3);
  const text = messages(res);
  assert.match(text, /UNVERIFIED changes: depth lowered from deep to standard/);
  assert.match(text, /UNVERIFIED depth: the plan was deep and the delivery says otherwise; deep: a human review/);
  // A plan that was deep keeps its error path: marking recovery na is refused, not negotiated.
  const na = pair((p) => { p.depth = "deep"; }, (d) => {
    const r = d.checks.find((c) => c.id === "recovery");
    Object.assign(r, { status: "na", reason: "Nothing can fail in this flow at all.", evidence: [] });
  });
  assert.match(messages(cli([na.ready], { json: true })), /INVALID recovery: the plan was deep/);
});

test("a justification line never replaces the deep proofs", () => {
  const { ready } = pair(
    (p) => { p.depth = "deep"; },
    (d) => {
      d.changes = [{ target: "depth", change: "Delivered as standard depth.", reason: "The change is small.", approved_by: "product owner" }];
      d.checks.find((c) => c.id === "access").evidence = d.checks.find((c) => c.id === "access").evidence.filter((e) => e.type !== "review");
      d.checks.find((c) => c.id === "access").proof_plan = ["run"];
    },
  );
  const out = messages(cli([ready], { json: true }));
  assert.match(out, /NOTE changes: depth lowered/, "the change is declared");
  assert.match(out, /UNVERIFIED depth: .*a human review/, "but the human review is still required");
});

test("a deep plan with its deep proofs and a deep delivery stays ready", () => {
  const { ready } = pair((p) => { p.depth = "deep"; }, (d) => { d.depth = "deep"; });
  assert.equal(cli([ready]).code, 0);
});

test("rewriting the first-value success or event is a change to record", () => {
  for (const key of ["success", "event"]) {
    const { ready } = pair(undefined, (d) => { d.first_value[key] = "The invoice was sent successfully to the customer."; });
    const res = cli([ready], { json: true });
    assert.equal(res.code, 3, key);
    assert.match(messages(res), new RegExp(`UNVERIFIED changes: first value ${key} rewritten.*first_value\\.${key}`), key);
  }
});

test("moving a promise to another check, text unchanged, is a change to record", () => {
  const { ready } = pair(undefined, (d) => { d.promises[0].check = "entry"; });
  const res = cli([ready], { json: true });
  assert.equal(res.code, 3);
  assert.match(messages(res), /UNVERIFIED changes: promise "File imported\. Review two suggested matches\." moved from progress to entry/);
});

test("the four silent passes together exit non-zero and name each change", () => {
  const { ready } = pair(
    (p) => { p.depth = "deep"; },
    (d) => {
      d.first_value.success = "The invoice was sent.";
      d.promises[0].check = "entry";
    },
  );
  const text = messages(cli([ready], { json: true }));
  for (const needle of ["depth lowered", "first value success rewritten", "moved from progress to entry"]) assert.ok(text.includes(needle), needle);
});

test("a targeted entry covers exactly its change and says the approval is not checked", () => {
  const { ready } = pair(undefined, (d) => {
    d.first_value.success = "The invoice was sent.";
    d.changes = [{ target: "first_value.success", change: "The success criterion now concerns the invoice.", reason: "The scope moved.", approved_by: "product owner" }];
  });
  const res = cli([ready], { json: true });
  assert.equal(res.code, 0);
  assert.match(messages(res), /NOTE changes: first value success rewritten; declared in changes\[0\], approval declared by product owner \(not checked by this script\)/);
});

test("an unrelated approval does not cover a removal", () => {
  const { ready } = pair(undefined, (d) => {
    d.promises = d.promises.slice(0, 1);
    d.changes = [{ change: "Access to the staging server was granted.", reason: "Needed for the run.", approved_by: "tech lead" }];
  });
  const res = cli([ready], { json: true });
  assert.equal(res.code, 3);
  assert.match(messages(res), /UNVERIFIED changes: promise "Draft saved" removed/);
});

test("an approval that only mentions the check id does not cover a dropped proof", () => {
  const { ready } = pair(undefined, (d) => {
    d.checks.find((c) => c.id === "access").proof_plan = ["run"];
    d.changes = [{ change: "Access to the staging server was granted.", reason: "Needed for the run.", approved_by: "tech lead" }];
  });
  const res = cli([ready], { json: true });
  assert.equal(res.code, 3);
  assert.match(messages(res), /UNVERIFIED changes: access dropped planned review evidence/);
});

test("one generic approval cannot cover several removals", () => {
  const { ready } = pair(undefined, (d) => {
    d.promises = [];
    d.no_promises_reason = "The screens promise nothing now.";
    d.checks.find((c) => c.id === "access").proof_plan = ["run"];
    d.changes = [{ change: "Draft saved, File imported. Review two suggested matches. and the access review were removed.", reason: "Simplified.", approved_by: "product owner" }];
  });
  const out = messages(cli([ready], { json: true }));
  assert.match(out, /UNVERIFIED changes: .*removed/);
  assert.doesNotMatch(out, /NOTE changes: promise/, "an entry naming several changes approves none of them");
});

test("an older free-text entry still covers the single change it names", () => {
  const { ready } = pair(undefined, (d) => {
    d.promises = d.promises.slice(0, 1);
    d.changes = [{ change: "Removed the promise Draft saved: drafts are no longer kept.", reason: "Guests asked for nothing to be stored.", approved_by: "product owner" }];
  });
  assert.equal(cli([ready]).code, 0);
});

test("a targeted entry that matches nothing covers nothing, and says so", () => {
  const { ready } = pair(undefined, (d) => {
    d.promises = d.promises.slice(0, 1);
    d.changes = [{ target: "promise:Something else", change: "Removed another promise.", reason: "It is no longer needed.", approved_by: "product owner" }];
  });
  const out = messages(cli([ready], { json: true }));
  assert.match(out, /UNVERIFIED changes: promise "Draft saved" removed/);
  assert.match(out, /NOTE changes\[0\]: target "promise:something else" matches nothing/);
});

test("a malformed change entry is invalid, not approving", () => {
  const { ready } = pair(undefined, (d) => {
    d.promises = d.promises.slice(0, 1);
    d.changes = [{ target: "promise:Draft saved", change: "ok", approved_by: "" }, "text", null, { target: 4 }];
  });
  const res = cli([ready], { json: true });
  assert.equal(res.code, 1);
});

test("the command never throws on mistyped plans and deliveries", () => {
  const junk = ["x", 3, null, [], {}, { stage: "plan" }];
  for (const field of ["promises", "checks", "changes", "first_value", "depth", "recurring"]) {
    for (const value of junk) {
      const p = pair((plan) => { plan[field] = value; }, (d) => { d[field] = value; });
      const res = cli([p.ready], { json: true });
      assert.ok(res.code >= 1 || res.code === 0, `${field}=${JSON.stringify(value)}`);
      assert.doesNotThrow(() => JSON.parse(res.out), `${field}=${JSON.stringify(value)}`);
      assert.doesNotMatch(res.err ?? "", /TypeError|at /, `${field}=${JSON.stringify(value)}`);
    }
  }
  for (const value of junk) assert.doesNotThrow(() => review(value, { plan: value }));
});

test("a batch mixes ready and weakened deliveries and exits with the worst", () => {
  const good = pair();
  const weak = pair(undefined, (d) => { d.promises[0].check = "entry"; });
  const res = cli([good.ready, weak.ready], { json: true });
  const [a, b] = JSON.parse(res.out);
  assert.equal(a.verdict, "READY FOR REVIEW");
  assert.equal(b.verdict, "UNVERIFIED");
  assert.equal(res.code, 3);
});

test("the plan is read relative to the delivery file, from another cwd, and the verdict keeps its meaning", () => {
  const { dir, ready } = pair();
  const res = cli([ready], { cwd: dir });
  assert.equal(res.code, 0);
  assert.match(res.out, /READY FOR REVIEW/);
  assert.match(res.out, /not "UX validated"/);
  assert.match(res.out, /It is not a human review/);
  assert.equal(JSON.parse(cli([ready], { json: true }).out)[0].field_effect, "unmeasured");
});

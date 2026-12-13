#!/usr/bin/env node
// Check a UX review contract and derive its verdict. Never trusts a declared verdict. No dependency.
//   node check-review.mjs review.json [more.json ...] [--json] [--require-delivery]
// Exit codes: 0 PLAN OK or READY FOR REVIEW · 1 INVALID or bad usage · 2 BLOCKED · 3 UNVERIFIED (the worst file wins).
// A delivery that points to its plan (plan_file) is compared with it: the plan must itself be valid, and nothing it
// promised may be weakened without a matching entry in changes[].
// --require-delivery: for CI before shipping. A plan is not enough; only a batch where every file is READY FOR REVIEW exits 0.
// It checks the structure and the logic of the evidence. It cannot tell whether the evidence is true:
// a person must open every reference.
import { readFileSync, realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const CHECKS = ["entry", "value", "progress", "control", "recovery", "continuity", "access", "return"];
const HUMAN_ALWAYS = ["entry", "value", "control", "access"]; // never "na" on a human journey
const ON_SCREEN = ["entry", "progress", "control", "continuity"]; // someone must look at the real screen
const STATUSES = ["pass", "fail", "unknown", "na"];
const TYPES = ["test", "run", "review", "observation", "field", "simulation", "expert"];
const HINTS = ["simulation", "expert"]; // useful to find problems, never proof on their own
const JOURNEY = ["run", "review", "observation"];
const EFFECTS = ["unmeasured", "inconclusive", "observed"];
const PLACEHOLDER = /^(todo|tbd|tba|fixme|wip|x+|\.+|…|-+|n\/?a|none|null|nil|\?+|lorem.*|placeholder|to fill|to do)$/i;
const LEVELS = { INVALID: 3, BLOCKED: 2, UNVERIFIED: 1 };
export const EXIT = { "PLAN OK": 0, "READY FOR REVIEW": 0, INVALID: 1, BLOCKED: 2, UNVERIFIED: 3 };

const filled = (x) => typeof x === "string" && x.trim() !== "" && !PLACEHOLDER.test(x.trim());
const sentence = (x) => filled(x) && x.trim().split(/\s+/).length >= 3;
const hasScore = (x) =>
  x && typeof x === "object" && Object.entries(x).some(([k, v]) => /score|grade|rating/i.test(k) || hasScore(v));

export function review(r, { plan = null, planError = null, requireDelivery = false } = {}) {
  const issues = [];
  const add = (level, where, message) => issues.push({ level, where, message });
  const bad = (where, message) => add("INVALID", where, message);

  if (!r || typeof r !== "object" || Array.isArray(r)) return finish([{ level: "INVALID", where: "file", message: "not a JSON object" }], r);
  if (r.zedkit_review !== 1) bad("file", 'set "zedkit_review": 1');
  if (!["plan", "delivery"].includes(r.stage)) bad("stage", 'is "plan" or "delivery"');
  if (r.depth === "quick") bad("depth", "a quick change needs no contract: one targeted proof in the PR is enough");
  else if (!["standard", "deep"].includes(r.depth)) bad("depth", 'is "standard" or "deep"');
  if (hasScore(r)) bad("file", "no score: each check has its own evidence, a total would hide a failure");
  for (const key of ["task", "context"]) if (!sentence(r[key])) bad(key, "describe it in a sentence");
  if (!sentence(r.first_value?.event) || !sentence(r.first_value?.success))
    bad("first_value", "name the event and how we know it succeeded (an open screen is not enough)");
  if (typeof r.recurring !== "boolean") bad("recurring", "true or false");
  if (r.claims !== undefined) {
    if (!r.claims || typeof r.claims !== "object" || Array.isArray(r.claims)) bad("claims", "an object");
    else for (const [k, v] of Object.entries(r.claims))
      if (!["improvement", "user_understanding"].includes(k) || typeof v !== "boolean") bad(`claims.${k}`, "only improvement and user_understanding, each true or false");
  }
  if (r.changes !== undefined && !Array.isArray(r.changes)) bad("changes", "a list");
  if (r.recurring === true && !sentence(r.return_event)) bad("return_event", "name the event in their life that justifies coming back");
  if (r.recurring === false && !sentence(r.no_reminder_reason)) bad("no_reminder_reason", "say why no reminder is sent");
  if (r.human_journey === false)
    bad("human_journey", "zedkit-ux reviews what a person can do; a change with no person involved needs no contract");
  const human = true; // entry, value, control and access always apply
  // The depth the plan chose is a floor: a delivery may ask for more, never for less.
  const deep = r.depth === "deep" ? "deep" : r.stage === "delivery" && plan && typeof plan === "object" && plan.depth === "deep" ? "plan" : null;
  // What the screens claim ("Saved", "Imported", "Cancelled") is listed up front, so nobody can drop it later.
  const promises = Array.isArray(r.promises) ? r.promises : null;
  if (!promises || (!promises.length && !sentence(r.no_promises_reason)))
    bad("promises", "quote what the screens tell the user (saved, sent, cancelled...), or give no_promises_reason");
  for (const [i, p] of (promises ?? []).entries())
    if (!filled(p?.says) || !CHECKS.includes(p?.check)) bad(`promises[${i}]`, `quote what the screen says and the check that proves it (${CHECKS.join(", ")})`);

  const decisions = Array.isArray(r.decisions) ? r.decisions : [];
  if (!decisions.length) bad("decisions", "record at least one decision");
  decisions.forEach((d, i) => {
    for (const key of ["who_goal", "state", "what", "when", "why_here", "risk_exit", "proof"])
      if (!filled(d?.[key])) bad(`decisions[${i}].${key}`, "is empty");
  });

  // The fixed set of checks: one line each, even when it does not apply.
  const checks = Array.isArray(r.checks) ? r.checks : [];
  const ids = checks.map((c) => c?.id);
  for (const id of CHECKS) if (!ids.includes(id)) bad(id, "missing: keep the line, mark it na with a reason if it does not apply");
  for (const id of new Set(ids)) {
    if (!CHECKS.includes(id)) bad(String(id), `unknown check, expected one of ${CHECKS.join(", ")}`);
    else if (ids.filter((x) => x === id).length > 1) bad(id, "appears twice");
  }

  const delivery = r.stage === "delivery";
  const byId = new Map(checks.filter((c) => CHECKS.includes(c?.id)).map((c) => [c.id, c]));
  for (const [id, c] of byId) {
    if (!STATUSES.includes(c.status)) { bad(id, `status is ${STATUSES.join(", ")}`); continue; }
    if (c.status === "na") {
      if (!sentence(c.reason)) bad(id, "na needs a concrete reason");
      if (Array.isArray(c.evidence) && c.evidence.length) bad(id, "evidence on a check that does not apply proves nothing: move it to the check it supports");
      if (human && HUMAN_ALWAYS.includes(id)) bad(id, "always applies to a human journey");
      if (id === "recovery" && deep) bad(id, deep === "plan" ? "the plan was deep: the error path always applies, test it" : "always applies at deep depth: test the error path");
      if (id === "return" && r.recurring === true) bad(id, "the task repeats: say how the return helps");
      continue;
    }
    if (id === "return" && r.recurring === false) bad(id, "one-off task: mark return na; a reminder here would only pull people back");
    if (!sentence(c.expected)) bad(id, "write the expected result before building");
    const plan = Array.isArray(c.proof_plan) ? c.proof_plan : [];
    if (!plan.length || plan.some((t) => !TYPES.includes(t))) bad(id, `proof_plan lists the evidence to collect: ${TYPES.join(", ")}`);
    if (!delivery) {
      if (c.status !== "unknown") bad(id, "a plan cannot pass or fail yet: status is unknown until observed");
      continue;
    }

    const evidence = Array.isArray(c.evidence) ? c.evidence : [];
    for (const [i, e] of evidence.entries()) {
      if (!TYPES.includes(e?.type)) bad(`${id}.evidence[${i}]`, `type is ${TYPES.join(", ")}`);
      if (!filled(e?.ref)) bad(`${id}.evidence[${i}]`, "needs a reference someone can open");
      if (e?.type === "review" && !filled(e?.by)) bad(`${id}.evidence[${i}]`, "a human review names the reviewer's role");
    }
    if (c.status === "fail") {
      if (!sentence(c.fix) || !sentence(c.retest)) bad(id, "a failure names the smallest fix and the retest");
      else add("BLOCKED", id, `fails. Fix: ${c.fix}. Retest: ${c.retest}`);
      continue;
    }
    if (c.status === "unknown") { add("UNVERIFIED", id, "not observed yet"); continue; }

    // pass
    if (!sentence(c.observed)) bad(id, "pass needs what was actually observed");
    else if (c.observed.trim().toLowerCase() === String(c.expected).trim().toLowerCase())
      add("UNVERIFIED", id, "observed repeats expected word for word: say what you saw");
    if (!evidence.length) { bad(id, "pass needs evidence"); continue; }
    const types = evidence.map((e) => e?.type);
    if (types.every((t) => HINTS.includes(t))) add("UNVERIFIED", id, "only simulation or expert opinion: they find problems, they do not prove behaviour");
    if (ON_SCREEN.includes(id) && r.built !== "mockup" && !types.some((t) => JOURNEY.includes(t)))
      add("UNVERIFIED", id, "tests alone do not show what the screen says: run the journey on the target surface");
    for (const t of plan) if (!types.includes(t)) add("UNVERIFIED", id, `planned ${t} evidence was not delivered`);
  }

  if (delivery) {
    if (!["implementation", "mockup"].includes(r.built)) bad("built", '"implementation" or "mockup"');
    if (r.built === "mockup") add("UNVERIFIED", "built", "a mockup supports a design decision, never an implementation");
    if (!sentence(r.limits)) bad("limits", "say what this review did not cover");
    // Only evidence on applicable checks that pass can satisfy a requirement.
    const all = [...byId.values()].filter((c) => c.status === "pass").flatMap((c) => (Array.isArray(c.evidence) ? c.evidence : []));
    if (deep) {
      const from = deep === "plan" ? "the plan was deep and the delivery says otherwise; " : "";
      if (!all.some((e) => e?.type === "review" && filled(e?.by) && filled(e?.ref)))
        add("UNVERIFIED", "depth", `${from}deep: a human review, with its reference and the reviewer's role, on a check that applies`);
      const rec = byId.get("recovery");
      if (rec?.status === "pass" && !(rec.evidence ?? []).some((e) => ["test", "run"].includes(e?.type)))
        add("UNVERIFIED", "recovery", `${from}deep: the error path must be exercised, by a test or a run`);
    }
    // Every promise the screens make must have been seen holding, on the real journey.
    for (const [i, p] of (promises ?? []).entries()) {
      const c = byId.get(p?.check);
      if (!filled(p?.says) || !c) continue; // reported above
      if (!sentence(p.observed)) { add("UNVERIFIED", `promises[${i}]`, `"${p.says}": say how you saw it hold (closed, reopened, another device...)`); continue; }
      if (c.status === "fail") add("BLOCKED", `promises[${i}]`, `"${p.says}" is not true: ${p.check} fails`);
      else if (c.status !== "pass" || !(c.evidence ?? []).some((e) => ["run", "observation"].includes(e?.type)))
        add("UNVERIFIED", `promises[${i}]`, `"${p.says}" was never seen holding in a run`);
    }
    const field = r.field_effect;
    const effect = field?.status;
    if (!field || typeof field !== "object" || Array.isArray(field)) bad("field_effect", `an object with a status: ${EFFECTS.join(", ")}`);
    else if (!EFFECTS.includes(effect)) bad("field_effect", `status is ${EFFECTS.join(", ")}`);
    const measured = ["ref", "population", "period", "comparison"].filter((k) => !filled(field?.[k]));
    if (effect === "observed" && measured.length) bad("field_effect", `observed needs ${measured.join(", ")}`);
    if (r.claims?.improvement === true && (effect !== "observed" || measured.length))
      add("BLOCKED", "claims", "an improvement is claimed without field data (reference, population, period, comparison): remove the claim or measure it");
    if (r.claims?.user_understanding === true && !all.some((e) => e?.type === "observation"))
      add("UNVERIFIED", "claims", "understanding by users is claimed: only observing representative people shows it");
  }
  if (requireDelivery && r.stage !== "delivery") add("UNVERIFIED", "stage", "a plan is not a delivery: complete the contract before shipping");
  if (delivery) compare(r, plan, planError, requireDelivery, add, bad);
  return finish(issues, r);
}

// What the plan promised and the delivery dropped must be visible, recorded and approved.
// Three separate things are told apart: a change the script found, an approval the file declares, and a check the script ran.
// The script only ever does the first and the third; it prints the second without verifying it.
const norm = (x) => (typeof x === "string" ? x.trim().replace(/\s+/g, " ") : "");
const list = (x) => (Array.isArray(x) ? x : []);
const escape = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (text, term) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(norm(term))}($|[^\\p{L}\\p{N}])`, "iu").test(norm(text));

function compare(r, plan, planError, requireDelivery, add, bad) {
  if (planError) return bad("plan_file", planError);
  if (!plan) {
    if (requireDelivery) add("UNVERIFIED", "plan_file", "keep the plan and point to it with plan_file, so changes since the plan can be reviewed");
    return;
  }
  // The plan is read with the same rules as any plan. A plan that cannot stand alone cannot be a baseline.
  if (typeof plan !== "object" || Array.isArray(plan)) return bad("plan_file", "the linked plan is not a JSON object");
  if (plan.stage !== "plan") return bad("plan_file", "does not point to a plan-stage contract");
  const own = review(plan);
  if (own.verdict !== "PLAN OK") {
    const first = own.issues.slice(0, 3).map((i) => `${i.where}: ${i.message}`).join("; ");
    return bad("plan_file", `the linked plan is not a valid plan (${own.issues.length} issue${own.issues.length === 1 ? "" : "s"}: ${first})`);
  }

  const changes = list(r.changes);
  const entries = changes.map((c, i) => {
    const ok = sentence(c?.change) && sentence(c?.reason) && filled(c?.approved_by);
    if (!ok) bad(`changes[${i}]`, "each change gives what changed, why, and who approved it");
    if (c?.target !== undefined && !filled(c.target)) bad(`changes[${i}].target`, "a string naming what changed, as printed by the script");
    return { i, ok, by: c?.approved_by, target: filled(c?.target) ? norm(c.target).toLowerCase() : null, text: typeof c?.change === "string" ? c.change : "" };
  });

  // Everything the plan fixed that the delivery now says differently. key: the exact target to write in changes[].target.
  // terms: the words an older, untargeted entry must all contain (only for the kinds that existed before targets).
  const found = [];
  const drift = (key, what, terms) => found.push({ key, what, terms });
  const planDepth = plan.depth;
  if (planDepth === "deep" && r.depth !== "deep") drift("depth", `depth lowered from deep to ${r.depth}; the deep requirements still apply`);
  if (plan.recurring !== r.recurring) drift("recurring", `recurring changed from ${plan.recurring} to ${r.recurring}`);
  for (const k of ["event", "success"])
    if (norm(plan.first_value?.[k]) !== norm(r.first_value?.[k])) drift(`first_value.${k}`, `first value ${k} rewritten`);

  const nowPromises = list(r.promises);
  for (const p of list(plan.promises)) {
    const same = nowPromises.filter((q) => norm(q?.says) === norm(p?.says));
    if (!same.length) drift(`promise:${norm(p.says)}`, `promise "${p.says}" removed`, [p.says]);
    else if (!same.some((q) => q?.check === p?.check))
      drift(`promise-check:${norm(p.says)}`, `promise "${p.says}" moved from ${p.check} to ${same.map((q) => q?.check).join(", ")}`);
  }
  const now = new Map(list(r.checks).map((c) => [c?.id, c]));
  for (const c of list(plan.checks)) {
    const d = now.get(c?.id);
    if (!d || c.status === "na") continue;
    if (d.status === "na") drift(`check:${c.id}:na`, `${c.id} became na`, [c.id, "na"]);
    for (const t of list(c.proof_plan).filter((t) => !list(d.proof_plan).includes(t)))
      drift(`check:${c.id}:proof:${t}`, `${c.id} dropped planned ${t} evidence`, [c.id, t]);
    if (norm(c.expected) !== norm(d.expected)) drift(`check:${c.id}:expected`, `${c.id} expected result rewritten`, [c.id, "expected"]);
  }

  // One approval covers one change. A targeted entry matches the exact key. An older free-text entry matches only when it
  // names every term of the change, and is refused when it could cover several or when several could cover it.
  const covers = (e, f) => (e.target !== null ? e.target === f.key.toLowerCase() : !!f.terms && f.terms.every((t) => has(e.text, t)));
  const used = new Set();
  for (const f of found) {
    const cands = entries.filter((e) => e.ok && covers(e, f));
    const exact = cands.length > 0 && cands.every((e) => e.target !== null);
    const sole = cands.length === 1 && (cands[0].target !== null || found.filter((g) => covers(cands[0], g)).length === 1);
    if (exact || sole) {
      cands.forEach((e) => used.add(e.i));
      add("NOTE", "changes", `${f.what}; declared in changes[${cands[0].i}], approval declared by ${cands[0].by} (not checked by this script)`);
    } else if (cands.length) add("UNVERIFIED", "changes", `${f.what}, and ${cands.length === 1 ? "the matching entry also covers other changes" : "several entries could cover it"}: give each its own entry with "target": "${f.key}"`);
    else add("UNVERIFIED", "changes", `${f.what} since the plan, and not recorded in changes (write "target": "${f.key}")`);
  }
  for (const e of entries) if (e.ok && e.target !== null && !found.some((f) => f.key.toLowerCase() === e.target)) add("NOTE", `changes[${e.i}]`, `target "${e.target}" matches nothing the script compares; it covers nothing`);
}

function finish(issues, r) {
  const worst = issues.reduce((w, i) => (LEVELS[i.level] > (LEVELS[w] ?? 0) ? i.level : w), null);
  const verdict = worst ?? (r?.stage === "plan" ? "PLAN OK" : "READY FOR REVIEW");
  const declared = typeof r?.verdict === "string" ? r.verdict : null;
  return {
    verdict,
    exit: EXIT[verdict],
    declared: declared && declared !== verdict ? declared : null,
    field_effect: r?.stage === "delivery" ? r?.field_effect?.status ?? null : null,
    issues,
  };
}

function print(file, out) {
  const lines = [`${file}`, `  verdict: ${out.verdict}${out.declared ? ` (declared "${out.declared}", ignored)` : ""}`];
  if (out.field_effect) lines.push(`  field effect: ${out.field_effect}`);
  for (const i of out.issues) lines.push(`  - ${i.level} ${i.where}: ${i.message}`);
  lines.push("  This verdict comes from a script. It is not a human review.");
  if (out.verdict === "PLAN OK") lines.push("  Every check has its expected result and planned evidence. Add observations before delivery.");
  if (out.verdict === "READY FOR REVIEW") lines.push("  A person must now open each reference. This is not \"UX validated\".");
  return lines.join("\n");
}

const same = (a, b) => {
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return false;
  }
};

// Run as a command, also through a symbolic link.
if (process.argv[1] && same(process.argv[1], fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const OPTIONS = ["--json", "--require-delivery"];
  const unknown = args.filter((a) => a.startsWith("-") && !OPTIONS.includes(a));
  const files = args.filter((a) => !a.startsWith("-"));
  if (unknown.length || !files.length) {
    console.error(`${unknown.length ? `Unknown option: ${unknown.join(", ")}\n` : ""}Usage: node check-review.mjs review.json [more.json ...] [--json] [--require-delivery]`);
    process.exit(1);
  }
  const requireDelivery = args.includes("--require-delivery");
  const results = files.map((file) => {
    try {
      const r = JSON.parse(readFileSync(file, "utf8"));
      let plan = null;
      let planError = null;
      if (r?.plan_file !== undefined && (typeof r.plan_file !== "string" || !r.plan_file.trim())) planError = "plan_file is a path to the plan, as a string";
      else if (typeof r?.plan_file === "string") {
        const path = resolve(dirname(file), r.plan_file);
        try {
          plan = JSON.parse(readFileSync(path, "utf8"));
          if (!plan || typeof plan !== "object" || Array.isArray(plan)) planError = `the linked plan ${r.plan_file} is not a JSON object`;
        } catch (error) {
          planError = `the linked plan ${r.plan_file} cannot be used: ${error instanceof SyntaxError ? `not valid JSON (${error.message})` : error.message}`;
        }
      }
      return { file, ...review(r, { plan, planError, requireDelivery }) };
    } catch (error) {
      const message = error instanceof SyntaxError ? `not valid JSON (${error.message})` : error instanceof Error && "code" in error ? error.message : `the file has an unexpected shape (${error?.message ?? error})`;
      return { file, ...finish([{ level: "INVALID", where: "file", message }], null) };
    }
  });
  const worst = results.reduce((w, x) => ((LEVELS[x.verdict] ?? 0) > (LEVELS[w.verdict] ?? 0) ? x : w));
  console.log(args.includes("--json") ? JSON.stringify(results, null, 2) : results.map((x) => print(x.file, x)).join("\n\n"));
  process.exit(worst.exit);
}

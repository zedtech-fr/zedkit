// The one place that counts the evaluation of find.mjs. The text report, the JSON report and the tests all call it,
// so they cannot disagree.
//
// Needs live in scripts/fixtures/find-eval/needs.json (splits tune and held) and needs-dev.json (split dev).
// Held families are read only to score, never to choose a word, an alias or a coefficient.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildIndex, search, tokenize } from "../../skills/zedkit-find/scripts/find.mjs";

export const SPLITS = ["tune", "held", "dev", "all"];
const FIXTURES = "scripts/fixtures/find-eval";

export function loadNeeds(root, split = "all") {
  const read = (name) => JSON.parse(readFileSync(join(root, FIXTURES, name), "utf8")).families;
  const all = [...read("needs.json"), ...read("needs-dev.json")];
  return split === "all" ? all.filter((f) => f.split !== "dev") : all.filter((f) => f.split === split);
}

/** A result is right when its id is a target, or lives in a target file ("file:<owner>:<path>"). */
export const hit = (result, targets) =>
  (targets ?? []).some((t) => (t.startsWith("file:") ? result.id.split("#")[0] === t.slice(5) : result.id === t));

// ---- The two plainer methods: one BM25 over a chosen set of fields, no rules ---------------------------------

function bm25(index, fields) {
  const docs = index.docs.map((d) => ({ d, toks: fields.flatMap((f) => d.f[f]) }));
  const df = new Map();
  for (const x of docs) for (const t of new Set(x.toks)) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = docs.reduce((n, x) => n + x.toks.length, 0) / docs.length;
  return ({ query, also = "", limit = 3 }) => {
    const terms = [...new Set([...tokenize(query), ...tokenize(also)])];
    const scored = [];
    for (const { d, toks } of docs) {
      let s = 0;
      for (const t of terms) {
        const tf = toks.filter((x) => x === t).length;
        if (!tf) continue;
        const n = df.get(t);
        s += Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)) * ((tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * toks.length) / avg)));
      }
      if (s > 0) scored.push({ d, s });
    }
    scored.sort((a, b) => b.s - a.s || a.d.id.localeCompare(b.d.id));
    return { status: scored.length ? "ok" : "no_match", results: scored.slice(0, limit).map(({ d }) => ({ id: d.id })) };
  };
}

export function engines(root) {
  const skills = join(root, "skills");
  const index = buildIndex(skills);
  const bare = buildIndex(skills, { aliases: false });
  return {
    index,
    list: {
      "titles only": bm25(index, ["title"]),
      "full text": bm25(index, ["title", "parents", "text", "bad"]),
      "retained, no aliases": ({ query, also, limit }) => search(bare, { query, also, limit }),
      retained: ({ query, also, limit }) => search(index, { query, also, limit }),
    },
  };
}

// ---- The ways of asking ---------------------------------------------------------------------------------------

/**
 * When does a first answer not fit? Decided from the answer alone, never from the target: nothing was found, or the best
 * passage matches fewer than two of the person's distinct words. This stands in for the judgement an assistant makes when
 * it reads the first result; it is an approximation and is reported as one.
 */
export function fits(out) {
  if (out.status === "no_match" || !out.results.length) return false;
  const matched = out.results[0].matched;
  if (!matched) return true; // a plain method keeps no matched words: only an empty answer is a misfit
  return new Set(matched.map((m) => m.term)).size >= Math.min(2, out.query_terms?.length ?? 2);
}

export const MODES = [
  { name: "FR raw", tries: (f) => [{ query: f.fr }] },
  { name: "EN raw", tries: (f) => [{ query: f.en }] },
  { name: "FR + rewording always", tries: (f) => [{ query: f.fr, also: f.also }] },
  // The real protocol: ask in their words; if that does not fit, one more try with a rewording; never more.
  { name: "FR, then one rewording", tries: (f) => [{ query: f.fr }, { query: f.fr, also: f.also }], adaptive: true },
];

function ask(run, mode, f) {
  const [first, second] = mode.tries(f);
  const out = run({ ...first, limit: 3 });
  if (!mode.adaptive || fits(out)) return { out, retried: false };
  return { out: run({ ...second, limit: 3 }), retried: true };
}

// ---- Counting --------------------------------------------------------------------------------------------------

/**
 * One row per engine and mode.
 *   needs               clear needs scored (kinds need and trap)
 *   top1, top3          a target is first / in the first three, whatever the status
 *   top1Ok, top3Ok      the same, and the status is ok: the agent is not asked a question first
 *   noMatch             clear needs that got no_match
 *   falseAmbiguous      clear needs answered "ambiguous"
 *   offtopic            off-topic requests; offtopicAnswered: they got results; abstained = offtopic - offtopicAnswered
 *   ambiguous           requests meant to be ambiguous; ambiguousFlagged: status ambiguous; ambiguousNoMatch: abstained;
 *                       ambiguousAnswered: answered as if clear
 *   retried             requests that used a second try (adaptive mode only)
 */
export function evaluate(root, split = "all") {
  const { index, list } = engines(root);
  const needs = loadNeeds(root, split);
  const report = [];
  const failures = [];
  for (const [engine, run] of Object.entries(list)) {
    for (const mode of MODES) {
      const row = { engine, mode: mode.name, needs: 0, top1: 0, top3: 0, top1Ok: 0, top3Ok: 0, noMatch: 0, falseAmbiguous: 0, offtopic: 0, offtopicAnswered: 0, ambiguous: 0, ambiguousFlagged: 0, ambiguousNoMatch: 0, ambiguousAnswered: 0, retried: 0 };
      for (const f of needs) {
        const { out, retried } = ask(run, mode, f);
        if (retried) row.retried += 1;
        const fail = (why) => failures.push({ engine, mode: mode.name, family: f.family, why, status: out.status, got: out.results.map((r) => r.id) });
        if (f.kind === "offtopic") {
          row.offtopic += 1;
          if (out.results.length) {
            row.offtopicAnswered += 1;
            fail("results for an off-topic request");
          }
        } else if (f.kind === "ambiguous") {
          row.ambiguous += 1;
          if (out.status === "ambiguous") row.ambiguousFlagged += 1;
          else if (out.status === "no_match") row.ambiguousNoMatch += 1;
          else {
            row.ambiguousAnswered += 1;
            fail("ambiguous request answered as if clear");
          }
        } else {
          row.needs += 1;
          const ranks = out.results.map((r) => hit(r, f.targets));
          const ok = out.status === "ok";
          if (ranks[0]) row.top1 += 1;
          if (ranks[0] && ok) row.top1Ok += 1;
          if (ranks.some(Boolean)) row.top3 += 1;
          if (ranks.some(Boolean) && ok) row.top3Ok += 1;
          if (out.status === "no_match") row.noMatch += 1;
          if (out.status === "ambiguous") row.falseAmbiguous += 1;
          if (!ranks.some(Boolean)) fail(out.status === "no_match" ? "abstained" : "no target in the first three");
          else if (!ok) fail("target found, but the status asks a question first");
        }
      }
      report.push(row);
    }
  }
  return { split, sections: index.docs.length, needs: needs.length, report, failures };
}

export const rowOf = (result, engine, mode) => result.report.find((r) => r.engine === engine && r.mode === mode);

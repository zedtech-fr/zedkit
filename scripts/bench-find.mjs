#!/usr/bin/env node
// What a search costs: on the real corpus, then on synthetic copies that multiply it. The synthetic ones are
// the same four skills renamed zedkit-<letters>, built in a temporary folder and labelled as such.
//   node scripts/bench-find.mjs [--copies 1,5,20,50] [--runs 7]
// It reports bytes read locally, bytes returned, and wall time of a cold process. It does not count tokens.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndex } from "../skills/zedkit-find/scripts/find.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const copies = opt("--copies", "1,5,20,50").split(",").map(Number);
const runs = Number(opt("--runs", "7"));
if (copies.some((n) => !Number.isInteger(n) || n < 1) || !Number.isInteger(runs) || runs < 3) {
  console.error("Usage: node scripts/bench-find.mjs [--copies 1,5,20,50] [--runs 7]");
  process.exit(1);
}

const names = (n) => {
  const out = [];
  for (let i = 0; out.length < n; i += 1) {
    let s = "";
    for (let k = i; ; k = Math.floor(k / 26) - 1) {
      s = String.fromCharCode(97 + (k % 26)) + s;
      if (k < 26) break;
    }
    out.push(s);
  }
  return out;
};

/** A skills folder with k copies of the four knowledge skills, plus find. k = 1 is the real corpus. */
function build(k) {
  const base = mkdtempSync(join(tmpdir(), `zedkit-bench-synthetic-${k}-`));
  const skills = join(base, "skills");
  mkdirSync(skills);
  cpSync(join(ROOT, "skills/zedkit-find"), join(skills, "zedkit-find"), { recursive: true });
  const real = readdirSync(join(ROOT, "skills")).filter((n) => n !== "zedkit-find");
  if (k === 1) for (const n of real) cpSync(join(ROOT, "skills", n), join(skills, n), { recursive: true });
  else {
    const suffixes = names(k * real.length);
    let i = 0;
    for (let c = 0; c < k; c += 1)
      for (const n of real) {
        const name = `zedkit-${suffixes[i++]}`;
        const dest = join(skills, name);
        cpSync(join(ROOT, "skills", n), dest, { recursive: true });
        const entry = join(dest, "SKILL.md");
        writeFileSync(entry, readFileSync(entry, "utf8").replace(/^name: .*$/m, `name: ${name}`));
      }
  }
  return { base, skills, find: join(skills, "zedkit-find/scripts/find.mjs") };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const time = (script, argv) => {
  const t = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [script, ...argv], { encoding: "utf8", cwd: tmpdir(), maxBuffer: 1 << 26 });
  return { ms: Number(process.hrtime.bigint() - t) / 1e6, out: r.stdout, code: r.status };
};
const startup = median(Array.from({ length: runs }, () => time("-e", [""]).ms));

console.log(`node ${process.version}, ${runs} cold runs each, median. Startup of an empty node process: ${startup.toFixed(0)} ms.\n`);
console.log("copies  corpus     indexed files  sections  read (KB)  search (ms)  minus startup  JSON out (B)  text out (B)  show (ms)");
for (const k of copies) {
  const sb = build(k);
  try {
    const index = buildIndex(sb.skills);
    const files = new Set(index.docs.map((d) => `${d.owner}/${d.path}`));
    let bytes = 0;
    for (const f of files) bytes += statSync(join(sb.skills, f)).size;
    const query = ["search", "--query", "empty results after filtering", "--also", "no results after a filter"];
    const samples = Array.from({ length: runs }, () => time(sb.find, [...query, "--json"]).ms);
    const json = time(sb.find, [...query, "--json"]);
    const text = time(sb.find, query);
    const id = JSON.parse(json.out).results[0]?.id ?? "zedkit-ux:knowledges/techniques/start.md#name-the-empty-state";
    const shown = Array.from({ length: runs }, () => time(sb.find, ["show", "--id", id, "--json"]).ms);
    const before = JSON.stringify([...files].map((f) => statSync(join(sb.skills, f)).mtimeMs));
    time(sb.find, [...query, "--json"]);
    const unchanged = before === JSON.stringify([...files].map((f) => statSync(join(sb.skills, f)).mtimeMs));
    const label = k === 1 ? "real" : "synthetic";
    console.log(
      `${String(k).padEnd(7)} ${label.padEnd(11)}${String(files.size).padEnd(15)}${String(index.docs.length).padEnd(10)}${(bytes / 1024).toFixed(0).padEnd(11)}${median(samples).toFixed(0).padEnd(13)}${(median(samples) - startup).toFixed(0).padEnd(15)}${String(Buffer.byteLength(json.out)).padEnd(14)}${String(Buffer.byteLength(text.out)).padEnd(14)}${median(shown).toFixed(0)}${unchanged ? "" : "  (INPUT CHANGED)"}`,
    );
    if (k !== 1 && json.code !== 0) console.log("  search failed");
  } finally {
    rmSync(sb.base, { recursive: true, force: true });
  }
}
const entry = ["zedkit-oodal", "zedkit-www", "zedkit-copy", "zedkit-ux"].reduce((n, s) => n + statSync(join(ROOT, "skills", s, "SKILL.md")).size, 0);
console.log(`\nThe four SKILL.md files weigh ${entry} bytes in every row: the corpus grows, the instructions loaded each time do not.`);

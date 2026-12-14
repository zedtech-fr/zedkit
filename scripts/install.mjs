#!/usr/bin/env node
// Copy the skills into an assistant's skills folder. Never overwrites, never deletes.
//   node scripts/install.mjs [folder]                       default: ~/.claude/skills (Claude Code)
//   node scripts/install.mjs --target claude|codex|cursor   codex: ~/.agents/skills, cursor: ~/.cursor/skills
//   node scripts/install.mjs --target codex --project       ./.agents/skills (or ./.claude/skills) in the current folder
//   node scripts/install.mjs --dir <folder>                 any agent that reads folders with a SKILL.md
//   node scripts/install.mjs --only zedkit-copy,zedkit-find a subset
//   node scripts/install.mjs --dry-run                      say what would happen, change nothing
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HELP = `Usage: node scripts/install.mjs [folder] [--target claude|codex|cursor] [--project] [--dir <folder>] [--only a,b] [--dry-run]

  claude  ~/.claude/skills      (Claude Code; with --project: ./.claude/skills)
  codex   ~/.agents/skills      (Codex; with --project: ./.agents/skills)
  cursor  ~/.cursor/skills      (Cursor; with --project: ./.cursor/skills)
  --dir   any folder, for another agent that reads skill folders
Nothing is overwritten: if a skill folder is already there, nothing is installed.`;

const source = resolve(dirname(fileURLToPath(import.meta.url)), "../skills");
const TARGETS = {
  claude: [() => join(homedir(), ".claude", "skills"), () => join(process.cwd(), ".claude", "skills")],
  codex: [() => join(homedir(), ".agents", "skills"), () => join(process.cwd(), ".agents", "skills")],
  cursor: [() => join(homedir(), ".cursor", "skills"), () => join(process.cwd(), ".cursor", "skills")],
};
TARGETS.agents = TARGETS.codex;

function parse(argv) {
  const o = { project: false, dry: false };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith("--")) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === "--help" || a === "-h") o.help = true;
    else if (a === "--project") o.project = true;
    else if (a === "--dry-run") o.dry = true;
    else if (a === "--target") o.target = next();
    else if (a === "--dir") o.dir = next();
    else if (a === "--only") o.only = next();
    else if (a.startsWith("--")) throw new Error(`unknown option ${a}`);
    else positional.push(a);
  }
  if (positional.length > 1) throw new Error("one folder at most");
  if (positional[0]) o.dir = o.dir ?? positional[0];
  return o;
}

let o;
try {
  o = parse(process.argv.slice(2));
  if (o.help) {
    console.log(HELP);
    process.exit(0);
  }
  if (o.target && !TARGETS[o.target]) throw new Error(`unknown target ${o.target}: use claude, codex, cursor or --dir`);
  if (o.dir && (o.target || o.project)) throw new Error("a folder replaces --target and --project: give one or the other");
} catch (e) {
  console.error(`${e.message}\n${HELP}`);
  process.exit(2);
}

const all = readdirSync(source).filter((n) => statSync(join(source, n)).isDirectory()).sort();
const wanted = o.only !== undefined ? o.only.split(",").map((s) => s.trim()).filter(Boolean) : all;
const unknown = wanted.filter((n) => !all.includes(n));
if (unknown.length || !wanted.length) {
  console.error(`Unknown skill: ${unknown.join(", ") || "(none given)"}. Available: ${all.join(", ")}.`);
  process.exit(2);
}
const names = all.filter((n) => wanted.includes(n));
const target = resolve(o.dir ?? TARGETS[o.target ?? "claude"][o.project ? 1 : 0]());
const taken = names.filter((name) => existsSync(join(target, name)));

if (taken.length) {
  console.error(`Nothing installed. Already in ${target}: ${taken.join(", ")}.`);
  console.error("Move those folders away, then run this again.");
  process.exit(1);
}
if (o.dry) {
  console.log(`Would install in ${target}: ${names.join(", ")}. Nothing was changed.`);
  process.exit(0);
}
mkdirSync(target, { recursive: true });
for (const name of names) cpSync(join(source, name), join(target, name), { recursive: true, force: false, errorOnExist: true });
console.log(`Installed in ${target}: ${names.join(", ")}`);
if (o.target === "codex" || o.target === "agents") console.log("If a skill does not appear in Codex, restart it.");
if (o.target === "cursor") console.log("Cursor lists skills under Customize, Skills, and runs one when you type / and its name. If none appears, restart Cursor.");

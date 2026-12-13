#!/usr/bin/env node
// Copy the skills into an assistant's skills folder. Never overwrites, never deletes.
//   node scripts/install.mjs [folder]        (default: ~/.claude/skills)
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = resolve(dirname(fileURLToPath(import.meta.url)), "../skills");
const target = resolve(process.argv[2] ?? join(homedir(), ".claude", "skills"));
const names = readdirSync(source);
const taken = names.filter((name) => existsSync(join(target, name)));

if (taken.length) {
  console.error(`Nothing installed. Already in ${target}: ${taken.join(", ")}.`);
  console.error("Move those folders away, then run this again.");
  process.exit(1);
}
mkdirSync(target, { recursive: true });
for (const name of names) cpSync(join(source, name), join(target, name), { recursive: true, force: false, errorOnExist: true });
console.log(`Installed in ${target}: ${names.join(", ")}`);

// Run with: node --test scripts/test.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { analyse } from "../skills/zedkit-copy/scripts/analyse.mjs";

const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), "../skills/zedkit-copy/scripts");
const ego = (text, lang) => analyse(text, lang).egometer.all;

test("a title counts the same as heading, bold, plain or quoted", () => {
  const plain = (title) => `${title}\n\nYou know that squeal. Drop your bike at 8.`;
  const quoted = "> **Quiet brakes tonight**\n>\n> You know that squeal. Drop your bike at 8.";
  const forms = [plain("# Quiet brakes tonight"), plain("**Quiet brakes tonight**"), plain("Quiet brakes tonight"), quoted];
  const [first, ...others] = forms.map((text) => analyse(text));
  assert.equal(first.title.words, 3);
  for (const other of others) assert.deepEqual(other, first);
});

test("French pronouns are found after a hyphen", () => {
  assert.deepEqual(ego("Voulez-vous travailler avec moi ?"), { you: 1, us: 1 });
  assert.deepEqual(ego("Dites-le-moi.", "fr"), { you: 0, us: 1 });
  assert.deepEqual(ego("Qu'avez-vous prévu ? J'ai une idée pour vous.", "fr"), { you: 2, us: 1 });
});

test("words that only look like pronouns are ignored", () => {
  assert.deepEqual(ego("Un rendez-vous à J-5, sur un t-shirt de 2 m.", "fr"), { you: 0, us: 0 });
  assert.deepEqual(ego("We ordered a ton of flour.", "en"), { you: 0, us: 1 });
});

test("a title alone can be counted", () => {
  const result = analyse("# Discover our unique solution");
  assert.equal(result.lang, "en");
  assert.equal(result.egometer.opening.us, 1);
  assert.deepEqual(result.hype, ["unique"]);
});

test("ab-verdict keeps its answers", () => {
  const run = (...n) => execFileSync(process.execPath, [join(SCRIPTS, "ab-verdict.mjs"), ...n], { encoding: "utf8" });
  assert.match(run("1200", "18", "1180", "31"), /p = 0\.053 \(z-test\)[\s\S]*about 2494 exposures/);
  assert.match(run("1000", "30", "1000", "52"), /p = 0\.017 \(Fisher exact\)[\s\S]*B wins/);
});
